# Spec 02 — Instrument & Execution: Unified Abstraction + Adapters

**Domain:** Instrument model, execution adapters, OMS, smart routing, reliability contracts
**Authority:** `00-scoping.md` D1–D4 (LOCKED) · `02-plans/00-decisions-ratified.md` D-RT3, C6
**Source research:** `01-research/06-execution-brokerage.md` · `01-research/11-asset-class-engines.md` · `01-analysis/02-framework-mapping/04-nexus-api-ux.md`
**Status:** Authoritative — feeds `/todos`. Split at 300 lines not yet required.

---

## 1. Domain Purpose

This spec owns the boundary between the strategy/agent layer and live venues. It defines:

1. The **unified domain model** — canonical Python types every agent, strategy, risk engine, and UX component speaks.
2. The **per-asset-class adapters** — thin, stateful translators between the common model and venue wire protocols.
3. The **execution router** — the Kailash Core SDK workflow that dispatches `OrderIntent` to the right adapter, enforces pre-trade risk gates (D-RT3), and returns `Fill` events.
4. The **reliability contracts** — idempotency, partial fill tracking, reconciliation, and disconnect recovery.
5. **C6 (NAMED + TESTABLE)** — the counterparty/SPOF and capital-cap constraints (see §9).

The LLM-first philosophy boundary is enforced here: **LLM agents emit `OrderIntent`; the execution layer handles "how to get filled."** No reasoning, classification, or routing logic lives inside adapters or the execution router.

---

## 2. Unified Domain Model

All types are Python dataclasses persisted via **Kailash DataFlow** (zero raw SQL). Every strategy, agent, and risk component speaks these types exclusively. Adapters translate to/from them at the venue boundary.

### 2.1 Instrument

```python
@dataclass
class Instrument:
    id: str                       # canonical: "CRYPTO::BTC-USDT-PERP@BYBIT"
    symbol: str                   # normalized: "BTC-USDT-PERP"
    asset_class: AssetClass       # CRYPTO | FX | EQUITY | ETF
    instrument_type: InstrumentType  # SPOT | PERP | FUTURE | CURRENCY_PAIR | EQUITY | ETF
    venue: str                    # "bybit", "oanda", "alpaca", "ibkr"
    base_currency: str
    quote_currency: str
    price_precision: int
    size_precision: int
    price_increment: Decimal
    size_increment: Decimal
    multiplier: Decimal           # 1 for spot; contract size for futures
    margin_init: Decimal
    margin_maint: Decimal
    maker_fee: Decimal
    taker_fee: Decimal
    settlement_currency: str
    settlement_days: int          # 0 = crypto/FX swap; 1 = T+1 equities; 2 = FX spot
    class_metadata: CryptoMetadata | FxMetadata | EquityMetadata | EtfMetadata
```

**Instrument ID convention** (`asset_class::symbol@venue`): `CRYPTO::BTC-USDT-PERP@BYBIT`, `FX::EUR/USD@OANDA`, `EQUITY::AAPL@NASDAQ`, `ETF::IBIT@NASDAQ`. Makes asset class and venue explicit in all logs, audit trails, and portfolio accounting.

**Per-class metadata** (lives in `class_metadata`):
- `CryptoMetadata`: `funding_interval_hours`, `is_perp: bool`, `on_chain: bool`
- `FxMetadata`: `pip_value`, `swap_long`, `swap_short`, `margin_rate`
- `EquityMetadata`: `next_earnings_date`, `short_borrow_available: bool`, `borrow_rate`
- `EtfMetadata`: `nav_ticker`, `underlying_composition_url`

### 2.2 OrderIntent

```python
@dataclass
class OrderIntent:
    client_order_id: str          # UUID — the idempotency key (§7.1)
    instrument_id: str            # canonical Instrument.id
    side: OrderSide               # BUY | SELL | SELL_SHORT
    order_type: OrderType         # MARKET | LIMIT | STOP | STOP_LIMIT | BRACKET | OCO | TRAILING_STOP
    quantity: Decimal
    limit_price: Optional[Decimal]
    stop_price: Optional[Decimal]
    time_in_force: TimeInForce    # GTC | DAY | IOC | FOK | POST_ONLY | REDUCE_ONLY
    take_profit: Optional[Decimal]
    stop_loss: Optional[Decimal]
    reduce_only: bool             # perp-specific
    post_only: bool               # maker-only (fee reduction)
    strategy_id: str              # traceability to originating strategy
    autonomy_level: AutonomyLevel # PAPER | HITL | BOUNDED | AUTONOMOUS
    llm_reasoning: str            # LLM reasoning summary, stored immutably for audit
    meta: dict                    # arbitrary strategy-layer annotations
```

`client_order_id` is generated at creation and never changes. The execution layer uses it as the idempotency key for all retry logic.

### 2.3 Fill

```python
@dataclass
class Fill:
    fill_id: str
    client_order_id: str          # links back to OrderIntent
    venue_order_id: str           # exchange-assigned ID
    instrument_id: str
    side: OrderSide
    filled_quantity: Decimal
    remaining_quantity: Decimal
    avg_fill_price: Decimal
    commission: Decimal
    commission_currency: str
    status: OrderStatus           # PENDING | OPEN | PARTIAL | FILLED | CANCELLED | REJECTED
    fill_time: datetime           # UTC, nanosecond precision
    venue: str
    raw_venue_response: dict      # full venue payload — never discarded (fund/RIA audit requirement)
```

### 2.4 Position

```python
@dataclass
class Position:
    instrument_id: str
    side: PositionSide            # LONG | SHORT | FLAT
    quantity: Decimal             # positive = long, negative = short
    avg_entry_price: Decimal
    unrealized_pnl: Decimal       # in settlement_currency
    realized_pnl: Decimal
    financing_accrued: Decimal    # funding (crypto perp), carry (FX), borrow (equity short)
    margin_used: Decimal
    liquidation_price: Optional[Decimal]
    opened_at: datetime
    last_updated: datetime
    valid_from: datetime          # point-in-time: append-only, never overwrite
    valid_to: Optional[datetime]
    class_fields: CryptoPerpFields | FxFields | EquityFields
```

`valid_from`/`valid_to` gives bitemporal history so any historical portfolio snapshot is reconstructable — required for fund/RIA accounting.

### 2.5 Account

```python
@dataclass
class Account:
    account_id: str
    venue: str
    balances: dict[str, Decimal]  # currency -> total
    available: dict[str, Decimal] # currency -> available (excludes margin in use)
    margin_used: Decimal
    equity: Decimal               # total portfolio value in base currency
    as_of: datetime
```

### 2.6 MarketCalendar

```python
class MarketCalendar:
    asset_class: AssetClass
    venue: str
    def is_open(self, ts: datetime) -> bool: ...
    def next_open(self, ts: datetime) -> datetime: ...
    def next_close(self, ts: datetime) -> datetime: ...
    sessions: list[TradingSession]     # FX: Sydney/Tokyo/London/NY + overlaps
    upcoming_events: list[CalendarEvent]  # earnings, macro releases, CB meetings
```

| Class | Open | Close | Weekend | Key events |
|---|---|---|---|---|
| Crypto | Never (24/7) | Never | Open | Funding rate every 8h |
| FX | Sun 5pm ET | Fri 5pm ET | Closed (gap risk) | Macro calendar (high-impact) |
| Equities | 9:30am ET M–F | 4pm ET | Closed | Earnings, corporate actions |
| ETFs | 9:30am ET M–F | 4pm ET | Closed | Same as equities |

---

## 3. Adapter Contract

Every venue implements `AssetClassAdapter`:

```python
class AssetClassAdapter(ABC):
    async def submit_order(self, intent: OrderIntent) -> Fill: ...
    async def cancel_order(self, client_order_id: str) -> bool: ...
    async def get_order_status(self, client_order_id: str) -> Fill: ...
    async def get_positions(self) -> list[Position]: ...
    async def get_balance(self) -> Account: ...
    async def stream_fills(self) -> AsyncIterator[Fill]: ...
    async def get_instrument(self, instrument_id: str) -> Instrument: ...
    async def get_calendar(self) -> MarketCalendar: ...
    async def get_financing_cost(self, position: Position, as_of: datetime) -> Decimal: ...
    @property
    def supported_order_types(self) -> set[OrderType]: ...
    @property
    def environment(self) -> Environment: ...  # PAPER | LIVE
```

`submit_order` is idempotent: same `client_order_id` must never produce duplicate fills (§7.1). Adapters run as Kailash Core SDK `PythonCodeNode` instances within the execution workflow.

### 3.1 Adapter Registry

| Adapter | Asset class | Paper venue | Live v1 venue | Underlying SDK |
|---|---|---|---|---|
| `CryptoAdapter` | CRYPTO | Bybit testnet / CCXT sandbox | Coinbase (US spot) + Bybit (perps) | `ccxt` / `ccxt.pro` |
| `HyperliquidAdapter` | CRYPTO (perps, on-chain) | Hyperliquid testnet | Bybit first; Hyperliquid Phase 2 | Direct REST + CCXT |
| `FxAdapter` | FX | OANDA practice (`api-fxpractice.oanda.com`) | OANDA live | `v20` Python SDK |
| `EquityAdapter` | EQUITY | Alpaca paper (`paper-api.alpaca.markets`) | Alpaca live | `alpaca-py` |
| `EtfAdapter` | ETF | Alpaca paper | Alpaca live | `alpaca-py` (extends EquityAdapter) |
| `IbkrAdapter` | FX + EQUITY + ETF (Phase 2) | IBKR Gateway paper | IBKR live | `ib_insync` |

**Paper vs live is an `environment` flag**, not separate adapter classes. The same adapter code runs both modes; only the base URL and API key differ. This enforces research-to-live parity.

---

## 4. Per-Asset-Class Adapter Specifics

### 4.1 Crypto Adapter (CCXT-backed)

- Uses CCXT Pro for async WebSocket market data streams.
- Abstracts: Coinbase Advanced Trade (US spot), Bybit V5 Unified Account (perps + options), Kraken (EU-regulated spot/futures), Hyperliquid (on-chain perps via CCXT).
- `get_financing_cost()` returns accumulated funding payments from the position's `funding_accrued` field.
- WebSocket keepalive: Binance requires 3-minute ping/pong; Bybit has its own heartbeat cadence — managed inside the adapter.
- Rate limit management: Binance weight-based system (429 → 418 ban scaling to 3 days); adapter tracks weight and backs off before exceeding.
- Funding rate ingestion: pulls every 8 hours from exchange API; credits/debits `financing_accrued`.
- Liquidation price monitoring: recomputes on every mark-price tick; alerts risk engine when `liq_distance < threshold`.
- **US-person routing**: Binance Global is blocked; route US live crypto to Coinbase (spot) or Kraken.

### 4.2 FX Adapter (OANDA → IBKR)

- OANDA for paper and early live via `v20` SDK; IBKR (`ib_insync`) as institutional upgrade.
- `get_financing_cost()` returns carry accrued from daily swap rolls (post-5pm ET debit/credit to `financing_accrued`).
- `get_calendar()` returns FX session schedule (Sydney/Tokyo/London/New York overlaps) plus economic calendar from FXStreet (`docs.fxstreet.com/api/calendar/`) or FXMacroData API.
- Pre-event position cap: surfaces a `PreEventHold` signal when a high-impact macro release is within `N` minutes; risk engine uses this for position sizing.
- Cross-rate P&L conversion: all position P&L converted to account base currency (USD) using live cross rates.
- Spread tracking: records live spread at each fill; wide spreads in off-hours are a cost signal.

### 4.3 Equity Adapter (Alpaca → IBKR)

- Alpaca (`alpaca-py`) for paper and early live; identical API surface, different base URL.
- Session enforcement: blocks market orders outside regular hours; extended-hours orders route as limit-only.
- Settlement tracking: maintains `settled_cash` vs `pending_settlement` distinction; T+1 accounting enforced.
- **PDT rule eliminated June 4, 2026** (SEC/FINRA): no PDT round-trip counting required. New intraday margin framework is dynamic; adapter verifies Alpaca's implementation status before relying on it for live intraday strategies.
- Corporate action handling: subscribes to corporate action feeds for splits/dividends/spinoffs; adjusts position quantities and cost basis.
- Short selling: checks borrow availability before routing a short order; rejects or flags as hard-to-borrow.
- Earnings calendar integration: flags positions within `N` days of earnings; surfaces `EarningsRisk` event to risk engine.

### 4.4 ETF Adapter (extends EquityAdapter)

- Thin extension — ETFs settle T+1, trade 9:30am–4pm ET, use the same order types as equities.
- `get_nav_premium_discount(etf_id)` — polls NAV from fund provider (iShares/SSGA/Vanguard APIs or ETFdb.com).
- `get_holdings(etf_id)` — pulls composition for LLM context enrichment (e.g., XLK/MSFT concentration).
- **Crypto-spot ETFs** (IBIT, FBTC, ETHA) handled identically to any other equity ETF — no on-chain mechanics, no 24/7 operational burden; position/thematic strategies prefer these for regulated crypto exposure.
- NAV premium/discount tracked as a cost signal; strategies must not treat ETF price as equivalent to NAV during stress.

---

## 5. Order Types

Unified types map to venue-native equivalents:

| Unified | Crypto (CCXT) | FX (OANDA) | Equities (Alpaca) | IBKR |
|---|---|---|---|---|
| MARKET | `market` | `MARKET` | `market` | `MKT` |
| LIMIT | `limit` | `LIMIT` | `limit` | `LMT` |
| STOP | `stop` | `STOP` | `stop` | `STP` |
| STOP_LIMIT | `stop_limit` | `STOP_LIMIT` | `stop_limit` | `STPLMT` |
| BRACKET | TP+SL params | `MARKET`+`TAKE_PROFIT`+`STOP_LOSS` | `bracket` | `BKT` |
| OCO | exchange-specific | N/A | `oco` | `OCA` |
| TRAILING_STOP | `trailing_stop_market` | `TRAILING_STOP_LOSS` | `trailing_stop` | `TRAIL` |
| POST_ONLY | `limit`+`postOnly=True` | N/A | limit | `LMT`+`tif=PostOnly` |
| REDUCE_ONLY | `reduce_only=True` | N/A | N/A | N/A |

The router validates `order_type ∈ adapter.supported_order_types` before submission. Unsupported types return a typed error before touching the venue.

**Strategy-horizon mapping**: intraday systematic → MARKET + LIMIT; swing/event → BRACKET (TP/SL at entry); position/thematic → LIMIT with GTC for patient fills.

---

## 6. Execution Router

The router is a **Kailash Core SDK workflow** that sits above the adapters:

```
OrderIntent
  │
  ├─ 1. autonomy_level == HITL? → route to Nexus HITL channel, await approval
  │
  ├─ 2. instrument.asset_class → select adapter
  │
  ├─ 3. validate order_type ∈ adapter.supported_order_types
  │
  ├─ 4. D-RT3 pre-trade risk gate (§8) — BINDING, blocks submission if failed
  │
  ├─ 5. submit_order(intent) with idempotency (§7.1) + exponential-backoff retry
  │
  └─ 6. Fill → OMS position update (DataFlow) → PACT audit log → emit to Nexus websocket
```

Kailash Core SDK node wiring:

```python
workflow.add_node("PythonCodeNode", "execution_router", {"code": "..."})
# Nodes: OrderValidationNode → ExecutionRouterNode → FillProcessorNode
#        → PositionUpdateNode → AuditLogNode
runtime = AsyncLocalRuntime()
results, run_id = await runtime.execute_workflow_async(workflow.build(), inputs={})
```

### 6.1 Smart Order Routing (SOR)

For crypto (same pair on multiple venues), the router selects the best execution venue by:
1. Best bid/ask (fetch L1 from candidate venues in parallel)
2. Effective spread + fees: `effective_cost = spread + taker_fee × 2`
3. Slippage estimate: sample L2 depth for orders above `size_threshold`
4. Venue reliability score: rolling window of fill rate, latency, uptime
5. Regulatory constraint filter: strip venues unavailable in jurisdiction

**Crypto intraday**: prefer Bybit (unified account, low funding rates) + Coinbase (US compliance fallback).
**FX**: OANDA interbank composite sufficient for retail size (< $10M notional).
**Equities/ETFs**: Alpaca NBBO routing adequate; IBKR SmartRouting at scale.

### 6.2 Fees and Maker-Taker Economics

| Venue | Maker | Taker | Notes |
|---|---|---|---|
| Bybit USDT Perp | 0.010% | 0.060% | Negative maker at top VIP |
| Hyperliquid Perp | 0.015% | 0.045% | Tiers from $5M 14d rolling volume |
| Coinbase Advanced | 0.00%–0.40% | 0.05%–0.60% | Volume-tiered; steep at low volume |
| Kraken Spot | 0.09% | 0.26% | Drops with 30d volume |
| OANDA FX | spread only | spread only | ~1–2 pips major pairs |
| Alpaca Equities/ETFs | $0 | $0 | Commission-free; PFOF model |
| IBKR Pro Equities | ~$0.003/share | ~$0.005/share | Tiered |

**Fee implication**: intraday crypto prefers POST_ONLY (maker) to reduce cost 3x (Hyperliquid: 0.015% vs 0.045%). ETF rotation has zero commission friction. The SOR includes fee weighting in venue selection.

---

## 7. Reliability Contracts

### 7.1 Idempotency

`client_order_id` (UUID generated at `OrderIntent` creation) is the idempotency key. The adapter checks OMS state before every submission:

```
1. Check OMS: has this client_order_id been submitted?
2. If terminal (FILLED/CANCELLED): return stored Fill — do NOT re-submit.
3. If open (OPEN/PARTIAL): query venue for current status, return.
4. If absent: submit to venue with client_order_id in order metadata.
5. On timeout: query venue by client_order_id before deciding to retry.
```

Venue-specific `clientOrderId` fields: CCXT `params={'newClientOrderId': id}` (Binance), OANDA `clientRequestID`, Alpaca `client_order_id`, IBKR requires client-side UUID→int mapping.

### 7.2 Partial Fills

OMS tracks `filled_quantity` and `remaining_quantity` per order. Weighted-average fill price: `avg_price = Σ(qty_i × price_i) / Σ(qty_i)`. A `Fill` event is emitted on each partial — the strategy layer must handle incremental position updates. Order is complete when `remaining_quantity == 0` OR `status == CANCELLED` (partial fill then cancelled).

### 7.3 Disconnect Recovery and Reconciliation

On WebSocket reconnect:
1. Fetch all open orders from venue REST API.
2. Identify orders that filled or were cancelled while disconnected → emit backdated `Fill` events; update OMS status.
3. Fetch venue position snapshot; reconcile against OMS. Discrepancies → alert human via Nexus.

Reconciliation triggers:
- Every WebSocket reconnect
- Session start (orders may have filled overnight)
- Scheduled 5-minute heartbeat sanity check

### 7.4 Disconnect Handling

Exponential backoff with jitter for reconnect attempts. Max reconnect interval: 60 seconds. After 5 consecutive failures: emit `VenueUnreachable` event to meta-allocator (halts new orders to that venue) + trigger human alert via Nexus.

---

## 8. D-RT3 Pre-Trade Risk Gate (BINDING)

Every `OrderIntent` must pass all four checks before reaching an adapter. This gate is a **hard block** — not a warning.

| Check | Constraint | Implementation |
|---|---|---|
| Position sizing | Quarter-Kelly, capped by live-track-record length | `RiskEngine.compute_kelly_fraction(strategy_id)` |
| Leverage gate | Venue-native bracket/stop on EVERY leveraged position | `OrderIntent.stop_loss` required when `instrument_type == PERP` or `FX` with leverage |
| Stress-correlation cap | Size such that ρ≈0.9 scenario keeps 1-day loss inside daily circuit breaker | `RiskEngine.stress_correlation_check(portfolio, new_intent)` → `bool` |
| Per-venue capital cap | Exposure per venue survivable to total single-venue failure (FTX-class) | `RiskEngine.venue_exposure_check(venue, new_size)` → `bool` |

Failure of any check returns a typed `RiskGateRejection` with the failing check name, current exposure, and allowed limit. The `OrderIntent` is rejected before any venue call.

---

## 9. C6 — Counterparty/SPOF and Capital Cap (NAMED + TESTABLE)

**C6 is a binding constraint.** Every test suite for execution MUST include assertions on these properties.

### 9.1 Venue Abstraction (Config Change, Not Code Change)

Every venue is abstracted behind its adapter. Removing or replacing a venue is a configuration change only:
- Adapter class is registered in `AdapterRegistry` keyed by venue name.
- `ExecutionRouter` selects adapters from the registry at runtime — no venue name appears in router logic.
- **Testable**: a test that replaces `AdapterRegistry["bybit"]` with a mock adapter must produce identical router behavior.

### 9.2 On-Exchange Capital Cap

| Asset class | Venue | Max on-exchange capital |
|---|---|---|
| Crypto spot | Any single CEX (Coinbase, Bybit, Kraken) | 20% of total crypto allocation |
| Crypto perps | Any single CEX | 30% of total crypto allocation |
| FX | OANDA | 100% of FX allocation (SIPC-like protections apply) |
| Equities/ETFs | Alpaca / IBKR | 100% (SIPC insured up to $500k) |

Long-term BTC/ETH held in cold storage (hardware wallet) is excluded from the on-exchange cap. Only trading capital counts.
**Testable**: `RiskEngine.venue_exposure_check()` must return `False` when proposed fill would exceed the cap for the venue.

### 9.3 DEX (Hyperliquid) Routing Policy

Hyperliquid is deferred to Phase 2 for live trading. In Phase 1:
- Paper/backtest: Hyperliquid testnet allowed.
- Live: route to Bybit for intraday crypto perps.
- **Punitive weight in SOR**: Hyperliquid carries a `sor_weight_penalty = 0.5` in Phase 1 to suppress live routing.
- On-chain gas costs and HyperEVM-specific liquidation mechanics are Phase 2 engineering concerns.

### 9.4 Dead-Man's Switch

`VenueUnreachable` events (§7.4) halt new order submission to the affected venue after 5 consecutive reconnect failures. The meta-allocator receives this signal and must not route new orders to the venue. **Testable**: injecting 5 consecutive WebSocket failure events must result in `VenueUnreachable` emission and halt of `submit_order` to that venue.

---

## 10. C8 — Hot-Store Seam (DataFlow as Single Source of Truth)

DataFlow is the **only** source for any as-of decision-time read. No adapter maintains in-memory-only position state.

- Every fill, every funding payment, every position update is persisted to DataFlow before being surfaced to the strategy layer.
- The NautilusTrader catalog (if adopted) is write/replay-only — it never serves as the read source for live position decisions.
- Process restart, network blip, or session boundary must produce identical position state (read from DataFlow).
- **Testable**: a process restart mid-session must produce the same position snapshot as before restart when both reads go through DataFlow.

---

## 11. Paper Trading

Paper trading is the first rung of the autonomy ladder. The same adapter code runs paper and live:

| Asset class | Paper venue | API endpoint switch |
|---|---|---|
| Crypto | Bybit testnet / CCXT `sandbox=True` | `environment=PAPER` in adapter config |
| FX | OANDA practice (`api-fxpractice.oanda.com`) | Base URL only |
| Equities/ETFs | Alpaca paper (`paper-api.alpaca.markets`) | Base URL only |
| IBKR | IB Gateway paper account | Paper port (7497 vs 7496) |

The `ExecutionRouter` injects `environment` from config — no strategy-layer or agent-layer code changes when moving from paper to live.

---

## 12. Kailash Framework Mapping

| Responsibility | Framework | Constraint |
|---|---|---|
| Execution router + adapter orchestration | **Core SDK** (`WorkflowBuilder`, `PythonCodeNode`, `AsyncLocalRuntime`) | `runtime.execute(workflow.build())` — never `workflow.execute(runtime)` |
| Position, fill, instrument, calendar state | **DataFlow** | Zero raw SQL; point-in-time append-only; DataFlow is the single source of truth (C8) |
| HITL approval channel, live P&L push, inbound broker webhooks | **Nexus** | `@app.handler`, `@app.websocket`, `@app.webhook(verify="hmac-sha256")`; no raw FastAPI |
| Autonomy-ladder gating, audit trail, mandate enforcement | **PACT** | Every fill + agent decision + human approval written to PACT audit log (fund/RIA path) |
| LLM agent emitting `OrderIntent` | **Kaizen** | Agent reasons; adapter is a dumb endpoint; no if/else routing in agent decision path |
| Classical signal models, Kelly computation | **ML** | No raw sklearn; route through `kailash-ml` |

**`auto_discovery=False` is MANDATORY** when DataFlow is present in the same process as Nexus — Nexus blocks on startup otherwise.

---

## 13. NautilusTrader Evaluation

NautilusTrader (`pip install nautilus_trader`, latest 1.227.0 May 2026) is a production-grade Rust-core/Python-surface trading engine that addresses the same problem. Its instrument model validates the common abstraction approach (19 instrument types under one trait, same universal fields). Evaluation for Phase 2:

- **Adopt selectively**: use only NautilusTrader's Binance/Bybit execution clients, wrap them in Kailash nodes.
- **Or adopt fully**: Kailash wrappers become thin orchestration shells; saves significant engineering but adds external-library dependency.
- **Decision gate**: must be resolved before Phase-0 capital goes live (C8: hot-store seam must be confirmed with chosen substrate).

Until decision: build adapters as specified above. The common abstraction (§2) maps cleanly to NautilusTrader's `ExecutionClient` interface either way.

---

## 14. Out of Scope

- Options strategies (Tradier, IBKR options) — Phase 3+
- True HFT / market-making (sub-millisecond) — latency profile incompatible with LLM context layer
- Multi-account block-trading allocation (fund path) — Phase 4
- IBKR Web API (beta 2025, production 2026) vs TWS dependency — evaluate at Phase 2 IBKR adoption
- On-chain gas management for Hyperliquid live — Phase 2
