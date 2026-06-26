# Execution Venues & Brokerage Integration

**Domain:** Execution — order routing, OMS/EMS, broker adapters, reliability  
**Scope:** Multi-asset (crypto · FX · equities · ETFs), paper-trading first, graduated-autonomy ladder  
**Date:** 2026-06-25  
**Status:** Research complete — feeds architecture and `/todos`

---

## 1. Framing: What Execution Means for Trade-Maxxin

The locked scoping (00-scoping.md) establishes three demands that execution infrastructure must simultaneously satisfy:

1. **Multi-asset, multi-horizon.** Crypto (24/7, intraday/swing/position), FX (24/5 plus weekend gaps), equities/ETFs (market hours, T+1 settlement, PDT rules). Each asset class has radically different session logic, margin models, and settlement mechanics.
2. **Graduated autonomy.** Paper → HITL approval → bounded live → fund/RIA. The execution layer must support all four rungs without rewiring adapters — a position approved by the human in HITL mode and a position opened by the meta-allocator in bounded-autonomy mode hit the same adapter interface.
3. **Fund/RIA path from day one.** Immutable audit trail on every order, fill, rejection, and cancellation. Trade surveillance hooks. Idempotency so retries never double-fill.

The AI philosophy is equally constraining: **LLM agents own the "what to trade and why" layer; classical execution owns the "how to get filled at best price" layer.** The execution abstraction is the boundary between those two planes. LLM agents emit structured `OrderIntent` objects; the execution layer converts them to venue-specific wire calls and returns `Fill` events the agent uses for portfolio accounting.

---

## 2. Venue Landscape — Asset Class by Asset Class

### 2.1 Crypto

**Binance (Global)**  
The highest liquidity CEX for spot and perpetuals (USDⓈ-M and COIN-M futures). WebSocket API streams order book deltas, execution reports, and user data with a 3-minute ping/pong keepalive. REST rate limits: weight-based system, 429 on breach → 418 ban for repeat offenders (bans scale from 2 minutes to 3 days). Spot and futures are separate API surfaces with separate weight pools. **US persons are blocked on Binance global.** Binance.US covers spot on ~150 assets but has no derivatives and is restricted in NY, TX, FL and several other states. Inferred risk for a US-based personal account: use Binance via CCXT in paper/backtest; route live US crypto to Coinbase or Kraken.

**Coinbase Advanced Trade API**  
Official Python SDK (`coinbase-advanced-py`) with REST + WebSocket. Covers spot on 400+ pairs, International Exchange (INTX) for institutional-grade derivatives outside the US. Order types: market, limit, stop limit, bracket. Coinbase is the cleanest compliant on-ramp for US persons trading crypto spot. Rate limits are endpoint-specific; the SDK handles auth and retry. INTX extends to perpetuals and futures for non-US jurisdictions — relevant once the fund/RIA path opens internationally.

**Kraken**  
Spot + margin (up to 5x on selected pairs) + Kraken Futures (separate product). Python SDK: `python-kraken-sdk` (community-maintained, actively updated as of April 2026). WebSocket v2 (faster than v1, v2 is current). REST for account management. Futures order types include `lmt`, `mkt`, `stp`, `take_profit`, `trailing_stop`, `ioc`, `fok`, `post` — full execution-quality control. Cross margin default at 10x on futures. Strong EU/UK regulatory posture under MiCA. Good fit for European entity or for non-US regulated path.

**Bybit**  
V5 Unified Account collapses Spot, USDT Perpetuals, USDC Perpetuals, Inverse Perpetuals, Options, and USDC Futures into one margin pool and one API surface. Python SDK: `pybit` (official, Python 3.9+). This is structurally attractive for a multi-asset desk — one account, one margin pool, one WebSocket feed. V5 API is stable (CCXT certified). Taker/maker fee structure is volume-tiered.

**Hyperliquid**  
The leading on-chain perpetuals DEX by volume in 2026. All state lives on its own L1 (HyperEVM). API endpoint: `POST https://api.hyperliquid.xyz/info` with typed request bodies. Order types: market, limit, stop, scale, TWAP. Execution controls: GTC, IOC, post-only, reduce-only, TP/SL. Fee structure (verified): perp taker 0.0450%, perp maker 0.0150%; volume tiers compress fees starting at $5M 14-day rolling volume (taker drops to 0.040%, maker to rebate at top tier). Spot taker 0.070%, spot maker 0.040%. Notable: no counterparty risk from exchange custodianship — all positions are on-chain. Risk: smart-contract risk, on-chain gas costs, DEX-specific liquidation mechanics. CCXT certified for Hyperliquid. For the autonomy ladder, non-custodial execution is attractive long-term but adds operational complexity.

**CCXT (the abstraction layer over all of the above)**  
`ccxt` (Python, MIT license, PyPI) unifies 100+ exchanges behind one API. Certified exchanges (fully tested, production-grade): Binance, Bybit, KuCoin, OKX, Hyperliquid, Gate, MEXC, BitMEX, Crypto.com, HTX, WOO X, and others. Core unified methods: `create_order`, `cancel_order`, `fetch_order`, `fetch_orders`, `fetch_open_orders`, `fetch_closed_orders`, `fetch_balance`, `fetch_ticker`, `fetch_order_book`, `watch_*` (CCXT Pro, async WebSocket). CCXT Pro adds async WebSocket streams for real-time data. Exchange-specific params can be passed through `params={}` for features not in the unified surface (e.g., Hyperliquid TWAP).

**Verified capability (2026):** CCXT is the right primary abstraction for the crypto execution layer. Build crypto adapters on top of CCXT rather than individual exchange SDKs — this reduces maintenance surface and exchange-specific bugs.

### 2.2 FX

**OANDA fxTrade REST v20**  
Developer portal: `developer.oanda.com`. Python: `pip install v20` (official OANDA bindings). Paper account endpoint: `https://api-fxpractice.oanda.com`. Live: `https://api-fxtrade.oanda.com`. Auth via personal access token. Key endpoints: pricing stream (WebSocket-like server-sent events), `POST /accounts/{id}/orders`, `GET /accounts/{id}/trades`, `GET /accounts/{id}/positions`. Supported order types: market, limit, stop, market-if-touched, take-profit, stop-loss, trailing-stop-loss. OANDA provides 70+ FX pairs and CFDs on commodities/indices. Regulated in the US (NFA), EU, UK, AU. Margin: up to 50:1 on major FX pairs (US accounts capped by CFTC/NFA). No settlement lag — FX positions roll at daily swap rates (cost/credit based on interest rate differentials). **Strongly recommended for FX first leg** given: clean REST API, paper account, US regulatory coverage, Python SDK.

**Interactive Brokers (IBKR) — FX**  
IBKR offers competitive FX through its Ideal Pro system (interbank) and retail FX conversion. FX pairs settle T+2 (spot FX convention). Margin: varies by pair, typically 2%–5% (50:1 to 20:1). The TWS API (Python: `ibapi`, or the community-preferred `ib_insync` async wrapper) handles FX via `Contract(secType='CASH', symbol='EUR', currency='USD', exchange='IDEALPRO')`. Rate limits: 50 messages/second on TWS API. Max 20 active orders per contract/side/account. IBKR is the institutional-grade choice for FX once the desk grows, particularly for access to real interbank rates and portfolio margin across asset classes.

**Choice for trade-maxxin:** OANDA for FX paper and early live (clean API, instant account setup, no TWS dependency). IBKR as the long-term FX + equities venue for portfolio-margin efficiency.

### 2.3 Equities and ETFs

**Alpaca**  
Commission-free US stocks and ETFs (11,000+ instruments). REST + WebSocket. Paper trading: free, real-time simulation, identical API to live (different base URL `https://paper-api.alpaca.markets`). Order types (verified from docs): market, limit, stop, stop-limit, trailing-stop, bracket (TP/SL attached to entry), OCO, OTO. Fractional shares from $1. Margin: 4x intraday, 2x overnight. Extended hours: pre-market 4am–9:30am ET, after-hours 4pm–8pm ET. Processing latency: 1.5ms. Uptime: 99.9%. Rate limits: not published but enforced; back off on 429. Python SDK: `alpaca-trade-api` (legacy) and the newer `alpaca-py`. **Alpaca is the canonical paper-trading-first choice for US equities/ETFs.** No account minimum, immediate setup, sandbox is production-equivalent.

Alpaca also launched an MCP Server (`alpacahq/alpaca-mcp-server`) enabling direct natural-language trading commands from LLM tools — this aligns well with the Kaizen-based agent desk.

**Interactive Brokers (IBKR) — Equities/ETFs**  
Global access: 150+ exchanges, 33 countries. Instrument coverage: stocks, ETFs, options, futures, FX, bonds, crypto. Portfolio margin available (complex strategies can run at lower margin than Reg T). TWS API: `ibapi` (official) or `ib_insync` (async, recommended). FIX API available for institutions requiring high-speed, direct-connectivity order routing. Rate limit: 50 messages/sec (TWS API). Historical data: max 50 simultaneous requests, max 60 requests per 10 minutes. **IBKR is the right long-term broker** for cross-asset portfolio margin (holds equities, ETFs, FX, options in one account), international expansion, and the fund/RIA path (prime brokerage relationships, institutional reporting).

**Tradier**  
US equities + options API. Commission: $3.49/month flat for unlimited equity + options trades (no per-share or per-contract fees). Sandbox available. Python wrappers: `uvatradier`, `lumiwealth-tradier`. Useful for options strategies once that surface is activated. Not the primary recommendation given Alpaca's zero-cost entry and broader ETF coverage.

**Recommendation for trade-maxxin:**
- **Paper phase:** Alpaca for equities/ETFs (free, clean API, instant)
- **Live phase v1:** Alpaca (if US-only, sub-$25k account, or simple ETF rotation)
- **Live phase v2 / fund path:** IBKR (portfolio margin, global access, FIX, prime brokerage)

---

## 3. Unified Execution Abstraction

### 3.1 Design Principle

The execution layer must be opaque to the strategy layer. A mean-reversion strategy on BTC/USDT and an ETF rotation strategy on SPY/QQQ must both express themselves as `OrderIntent` → receive `Fill` → update portfolio — without knowing which venue, SDK, or wire protocol is underneath.

This is not merely clean engineering — it is the **autonomy ladder enabler.** When human approval is required (HITL rung), the same `OrderIntent` object is surfaced to the human via Nexus before being routed. When bounded autonomy is active, the same object routes directly. The abstraction makes the approval gate a middleware concern, not a strategy concern.

### 3.2 Core Domain Model

```python
# Instrument — the normalized identifier across all asset classes
@dataclass
class Instrument:
    symbol: str          # normalized: "BTC/USDT", "EUR/USD", "AAPL", "SPY"
    asset_class: AssetClass  # CRYPTO | FX | EQUITY | ETF
    venue: str           # "binance", "oanda", "alpaca", "ibkr"
    base_currency: str   # "BTC", "EUR", "USD", "USD"
    quote_currency: str  # "USDT", "USD", "USD", "USD"
    lot_size: Decimal    # minimum tradeable quantity
    tick_size: Decimal   # minimum price increment
    margin_required: Optional[Decimal]  # None for cash accounts
    settlement_days: int # 0 (crypto/FX swap), 1 (T+1 equities 2024+), 2 (FX spot)
    trading_hours: TradingHours  # schedule aware

# OrderIntent — what the strategy layer emits
@dataclass
class OrderIntent:
    client_order_id: str   # UUID, idempotency key
    instrument: Instrument
    side: Side             # BUY | SELL | SELL_SHORT
    order_type: OrderType  # MARKET | LIMIT | STOP | STOP_LIMIT | BRACKET | OCO
    quantity: Decimal
    limit_price: Optional[Decimal]
    stop_price: Optional[Decimal]
    time_in_force: TIF     # GTC | DAY | IOC | FOK | POST_ONLY | REDUCE_ONLY
    take_profit: Optional[Decimal]
    stop_loss: Optional[Decimal]
    strategy_id: str       # for attribution and audit
    autonomy_level: AutonomyLevel  # PAPER | HITL | BOUNDED | AUTONOMOUS
    notes: str             # LLM reasoning summary, stored for audit

# Fill — what the execution layer returns
@dataclass
class Fill:
    fill_id: str
    client_order_id: str   # links back to OrderIntent
    venue_order_id: str    # exchange-assigned
    instrument: Instrument
    side: Side
    filled_quantity: Decimal
    remaining_quantity: Decimal
    avg_fill_price: Decimal
    commission: Decimal
    commission_currency: str
    status: OrderStatus    # PENDING | OPEN | PARTIAL | FILLED | CANCELLED | REJECTED
    fill_time: datetime
    venue: str
    raw_venue_response: dict  # full venue payload, never discarded

# Position — maintained by the OMS
@dataclass
class Position:
    instrument: Instrument
    quantity: Decimal        # positive = long, negative = short
    avg_entry_price: Decimal
    unrealized_pnl: Decimal
    realized_pnl: Decimal
    margin_used: Decimal
    liquidation_price: Optional[Decimal]
    opened_at: datetime
    last_updated: datetime
```

### 3.3 Adapter Interface

Each venue implements one adapter class:

```python
class ExecutionAdapter(ABC):
    """Base contract for all broker/exchange adapters."""

    @abstractmethod
    async def submit_order(self, intent: OrderIntent) -> Fill:
        """Idempotent: same client_order_id must not produce duplicate fills."""

    @abstractmethod
    async def cancel_order(self, client_order_id: str) -> bool:
        """Cancel by client_order_id; return True if cancelled, False if already terminal."""

    @abstractmethod
    async def get_order_status(self, client_order_id: str) -> Fill:
        """Fetch current state; used for reconciliation after disconnect."""

    @abstractmethod
    async def get_positions(self) -> list[Position]:
        """Full position snapshot from venue — source of truth for reconciliation."""

    @abstractmethod
    async def get_balance(self) -> dict[str, Decimal]:
        """Available and total balances by currency."""

    @abstractmethod
    async def stream_fills(self) -> AsyncIterator[Fill]:
        """Real-time fill stream via WebSocket. Must handle reconnect internally."""

    @property
    @abstractmethod
    def supported_order_types(self) -> set[OrderType]:
        """Capabilities declared — the router uses this to validate before submit."""
```

Concrete implementations:

| Adapter class | Venue | Underlying SDK |
|---|---|---|
| `CCXTCryptoAdapter` | Binance, Bybit, Kraken, Coinbase (spot), OKX, Hyperliquid | `ccxt` / `ccxt.pro` |
| `HyperliquidAdapter` | Hyperliquid (perps native) | Direct REST + WS (CCXT wraps it but native gives TWAP/scale access) |
| `OANDAAdapter` | OANDA FX | `v20` Python bindings |
| `AlpacaAdapter` | US equities, ETFs | `alpaca-py` |
| `IBKRAdapter` | Global equities, FX, ETFs, options | `ib_insync` (async wrapper over `ibapi`) |

### 3.4 The Execution Router

The router sits above the adapters:

```
OrderIntent
    │
    ├─ autonomy_level check → if HITL: route to Nexus HITL channel, await approval
    │
    ├─ instrument.asset_class → select adapter
    │
    ├─ validate order_type ∈ adapter.supported_order_types
    │
    ├─ pre-flight risk check (position limits, max order size, drawdown gate)
    │
    ├─ submit_order(intent) → Fill (with retry / idempotency logic)
    │
    └─ emit Fill to OMS → update Position → emit to PACT audit log
```

The router is a Kailash Core SDK workflow node:

```python
# Kailash Core SDK wiring
workflow.add_node("PythonCodeNode", "execution_router", {
    "code": """
import asyncio
from trade_maxxin.execution.router import ExecutionRouter

router = ExecutionRouter(adapters=adapters, risk_engine=risk_engine)
result = asyncio.run(router.route(order_intent))
outputs = {"fill": result}
"""
})
```

---

## 4. Order Types — Mapping Across Asset Classes

Different venues support different order type vocabularies. The router maps the unified type to venue-native equivalents:

| Unified type | Crypto (CCXT) | FX (OANDA) | Equities (Alpaca) | IBKR |
|---|---|---|---|---|
| MARKET | `market` | `MARKET` | `market` | `MKT` |
| LIMIT | `limit` | `LIMIT` | `limit` | `LMT` |
| STOP | `stop` | `STOP` | `stop` | `STP` |
| STOP_LIMIT | `stop_limit` | `STOP_LIMIT` | `stop_limit` | `STPLMT` |
| BRACKET | via TP+SL params | `MARKET`+`TAKE_PROFIT`+`STOP_LOSS` | `bracket` | `BKT` |
| OCO | exchange-specific | N/A | `oco` | `OCA` |
| TRAILING_STOP | `trailing_stop_market` | `TRAILING_STOP_LOSS` | `trailing_stop` | `TRAIL` |
| POST_ONLY | `limit`+`postOnly=True` | N/A | limit+`extended_hours` | `LMT`+`tif=PostOnly` |

**Intraday systematic strategies** primarily use MARKET and LIMIT. **Swing/event strategies** benefit from BRACKET orders to lock TP/SL at entry. **Position/thematic strategies** use LIMIT for patient entry and GTC for holds.

---

## 5. Smart Order Routing (SOR) Principles

For crypto, where the same pair trades across Binance, Bybit, Kraken, and Coinbase, a simple SOR considers:

1. **Best bid/ask:** fetch L1 from each candidate venue in parallel
2. **Effective spread + fees:** `effective_cost = spread + taker_fee * 2` (round-trip)
3. **Slippage estimate:** for larger orders, sample L2 depth to estimate market impact
4. **Venue reliability score:** rolling window of fill rate, latency, uptime
5. **Regulatory constraint filter:** strip venues unavailable in the user's jurisdiction

For equities, Alpaca routes to the NBBO (National Best Bid/Offer) by default — SOR is handled by the broker. For IBKR, SmartRouting is available as a meta-destination (`exchange='SMART'`) that internally routes across lit venues.

**For intraday systematic crypto:** focus SOR on Binance (depth, low fees) and Bybit (unified account, low funding rates). Use Coinbase as fail-over for US compliance.

**For FX:** OANDA's interbank composite is sufficient for retail size (< $10M notional). IBKR Ideal Pro offers better pricing above that threshold.

**For ETF rotation (position/thematic):** Alpaca's NBBO routing is adequate. Limit orders at/near mid-price during market hours capture the spread.

---

## 6. Fees and Maker-Taker Economics

| Venue | Maker | Taker | Notes |
|---|---|---|---|
| Binance (spot) | 0.10% | 0.10% | BNB discount to 0.075% / 0.075% |
| Binance USDⓈ-M futures | 0.020% | 0.050% | Volume tiers reduce further |
| Bybit (spot) | 0.10% | 0.10% | VIP tiers; maker rebates at top |
| Bybit (USDT perp) | 0.010% | 0.060% | Negative maker at top VIP |
| Coinbase Advanced (spot) | 0.00%–0.40% | 0.05%–0.60% | Volume tiered; steep at low volume |
| Kraken (spot) | 0.09% | 0.26% | Fees fall with 30d volume |
| Kraken Futures | 0.020% | 0.050% | |
| Hyperliquid (perp) | 0.015% | 0.045% | Volume tiers from $5M 14d rolling |
| Hyperliquid (spot) | 0.040% | 0.070% | |
| OANDA (FX) | Spread only | Spread only | No separate commission; spread = ~1–2 pips major pairs |
| Alpaca (equities/ETFs) | $0 | $0 | Commission-free; PFOF model |
| IBKR Pro (equities) | ~$0.003/share | ~$0.005/share | Tiered; $0.0005 at high volume |
| IBKR (FX) | Spread + 0.08–0.20 bps | Same | Interbank access; very tight for size |

**Strategy implication:** For intraday crypto, post-only limit orders (maker) dramatically reduce cost — 0.015% vs 0.045% on Hyperliquid is a 3x fee reduction. For swing trades with uncertain fill time, taker costs are acceptable given the wider TP target. ETF rotation has zero commission friction; the cost is spread (typically < 1bp on SPY/QQQ).

---

## 7. Margin, Leverage, and Custody

### Crypto
- **CEX custody:** Binance, Bybit, Coinbase hold funds. **Risk:** exchange insolvency/hack. Mitigation: limit per-venue exposure, use hardware wallet for cold storage of long-term BTC/ETH, only keep trading capital on exchange.
- **DEX (Hyperliquid):** funds in smart contracts on HyperEVM. No exchange counterparty risk; smart-contract risk instead. Positions are EVM-visible and can be monitored on-chain.
- **Leverage:** Bybit USDT Perp up to 100x (BTC), 50x (ETH); Hyperliquid up to 50x (BTC). **For the personal alpha phase, leverage > 10x is a risk management decision, not a platform capability question.** The meta-allocator must enforce leverage limits.
- **Settlement:** Crypto perps have no expiry (perpetual); funding rates transfer periodically (typically every 8 hours on CEX, continuously on Hyperliquid) between longs and shorts based on premium to spot.

### FX
- **OANDA:** funds held in OANDA accounts, SIPC-like protections apply. Margin: CFTC-capped at 50:1 (major pairs), 20:1 (minor pairs) for US retail.
- **Settlement:** spot FX positions roll at 5pm ET each day; long-held positions accumulate/pay overnight swap (the "carry" cost or benefit).

### Equities / ETFs
- **T+1 settlement (US, since 2024):** equity purchases settle the next business day. This matters for capital efficiency — buying and selling the same day is "good faith" violation risk in a cash account. Margin accounts avoid this.
- **PDT rule:** US accounts with < $25,000 equity flagged as Pattern Day Traders if ≥ 4 intraday round-trips in 5 days. Mitigation: trade intraday via crypto/FX (no PDT), reserve equities for swing/position strategies or maintain > $25k balance.
- **Custody:** equities are SIPC-insured at US brokers (up to $500k per account). ETFs are exchange-listed; no counterparty risk beyond the broker.
- **Margin:** Reg T standard (50% initial, 25% maintenance). Portfolio margin (IBKR) allows 15%–25% for diversified portfolios — important for the position/thematic layer.

---

## 8. Reliability: Idempotency, Reconciliation, and Partial Fills

### 8.1 Idempotency

Network timeouts are not failures — they are ambiguities. The order may or may not have reached the venue. The **client_order_id** (a UUID generated at `OrderIntent` creation) is the idempotency key:

```python
async def submit_order_with_idempotency(self, intent: OrderIntent) -> Fill:
    """
    1. Check local OMS: has this client_order_id already been submitted?
    2. If yes and terminal (FILLED/CANCELLED): return stored Fill. Do not re-submit.
    3. If yes and open (OPEN/PARTIAL): query venue for current status, return.
    4. If no: submit to venue with client_order_id in order metadata.
    5. On timeout: query venue by client_order_id before deciding to retry.
    """
```

Most venues support a `clientOrderId` field at order placement. CCXT exposes this via `params={'newClientOrderId': intent.client_order_id}` (Binance) or equivalent per-exchange param. OANDA uses `clientRequestID`. Alpaca uses `client_order_id`. IBKR uses `orderId` (integer; requires client-side mapping from UUID to IBKR int).

### 8.2 Partial Fills

Orders may fill in multiple tranches (large limit orders at illiquid venues). The OMS must:

1. Track `filled_quantity` and `remaining_quantity` per order
2. Accumulate fills into weighted-average fill price: `avg_price = sum(qty_i * price_i) / sum(qty_i)`
3. Emit a `Fill` event on each partial — the strategy layer must handle position updates as partial fills arrive
4. Determine done condition: `remaining_quantity == 0` OR `status == CANCELLED` (partially filled then cancelled)

### 8.3 Reconnect and Reconciliation

WebSocket connections drop. On reconnect:

```python
async def on_reconnect(self):
    # 1. Fetch all open orders from venue REST API
    open_orders = await self.adapter.get_open_orders()

    # 2. Compare against OMS state — identify orders that:
    #    a. Filled while disconnected → emit backdated Fill events
    #    b. Were cancelled while disconnected → update status
    #    c. Are unknown to OMS → log anomaly, investigate

    # 3. Fetch position snapshot and reconcile against OMS
    venue_positions = await self.adapter.get_positions()
    oms_positions = self.oms.get_positions()
    discrepancies = reconcile(venue_positions, oms_positions)

    if discrepancies:
        await self.alert_human(discrepancies)  # always surface to human
```

Reconciliation runs:
- **On every WebSocket reconnect**
- **On session start** (orders may have filled overnight)
- **On a scheduled interval** (every 5 minutes as a heartbeat sanity check)

### 8.4 Disconnect Handling

Strategy: exponential backoff with jitter for reconnect attempts. Max reconnect interval: 60 seconds. After 5 consecutive failures, emit a `VenueUnreachable` event to the meta-allocator (which can halt new orders to that venue) and trigger a human alert via Nexus.

---

## 9. Paper Trading Strategy

Paper trading is not optional overhead — it is **the first rung of the autonomy ladder** and the only way to validate execution logic without capital risk.

| Phase | Venue paper account | What it tests |
|---|---|---|
| Crypto | Bybit Testnet or CCXT `sandbox=True` | Order submission, fill simulation, WebSocket streams |
| FX | OANDA practice account (`api-fxpractice.oanda.com`) | Real-time prices, swap roll logic, OANDA-specific order types |
| Equities/ETFs | Alpaca paper (`paper-api.alpaca.markets`) | Market hours logic, T+1 settlement simulation, PDT tracking |
| IBKR | IB Gateway paper account | Complex order types, portfolio margin math |

**Key discipline:** paper trading uses the same adapter code as live trading. The only difference is the base URL and API key. This is enforced at the `ExecutionRouter` level by injecting an `environment: Environment = PAPER | LIVE` flag, not by using separate adapter classes.

---

## 10. Kailash Framework Mapping

### Core SDK
The execution router runs as a Kailash **workflow** with nodes for:
- `OrderValidationNode` — risk pre-checks before submission
- `ExecutionRouterNode` — venue selection and adapter dispatch
- `FillProcessorNode` — normalize venue response → `Fill` domain object
- `PositionUpdateNode` — update OMS state
- `AuditLogNode` — append to immutable audit trail (PACT)

### DataFlow
Position state, order history, and fill records are stored via DataFlow (zero raw SQL). Point-in-time design: every position record has `valid_from`/`valid_to` so historical portfolio snapshots are always reconstructable (no overwrite, only append).

### Nexus
The HITL approval gate is a Nexus channel. When `autonomy_level == HITL`, the `OrderIntent` is surfaced as a Nexus request waiting for human response. The same channel surfaces anomalies, reconciliation discrepancies, and venue alerts.

### PACT
Every order submission, fill, cancellation, and rejection is written to the PACT audit trail with:
- Timestamp (nanosecond)
- `OrderIntent` full payload
- LLM reasoning summary (from the agent that generated the intent)
- Venue response (raw + normalized)
- Human approval record (if HITL rung)

This produces the fund/RIA-grade audit trail from day one.

### Kaizen
The meta-allocator agent (Kaizen LLM agent) emits `OrderIntent` objects. It receives `Fill` and `Position` objects back. No execution logic lives inside the agent — it only reasons about "what and why"; the execution layer handles "how." This enforces the LLM-first philosophy boundary.

---

## 11. NautilusTrader — Reference Architecture

**NautilusTrader** (`pip install nautilus_trader`) is the leading open-source production-grade trading engine that addresses this exact problem. It is worth studying as a reference implementation and potentially adopting as the execution substrate.

Supported integrations: Binance (spot + futures, Rust adapter), Bybit (V5 unified), Coinbase, Deribit, dYdX, Hyperliquid, Kraken, OKX, Interactive Brokers, Deutsche Börse.

Key design properties relevant to trade-maxxin:
- **Research-to-live parity:** identical system in backtest and live — no code changes when going from paper to live
- **Event-driven deterministic:** every fill, bar, and signal is a typed event in a message bus — trivially auditable
- **Rust core, Python surface:** performance-critical paths (order book, event dispatch) in Rust; strategies written in Python
- **Nanosecond-resolution clock:** consistent across backtest and live, enables exact replay
- **Post-only, reduce-only, OCO, OTO contingency orders** supported across venues

**Recommendation:** Evaluate NautilusTrader as the execution substrate for live phase. If adopted, the Kailash wrappers become thin orchestration shells around NautilusTrader's execution clients, rather than building adapters from scratch. The trade-maxxin execution abstraction defined in Section 3 maps cleanly onto NautilusTrader's `ExecutionClient` interface.

---

## 12. Regulatory and Compliance Considerations

### Personal Phase (Current)
- **Crypto:** US persons may not use Binance global or certain derivatives exchanges. Compliant CEXes: Coinbase, Kraken, Bybit (check current CFTC/SEC status), Alpaca Crypto.
- **FX:** OANDA (NFA-regulated, compliant for US retail). IBKR (FINRA/NFA).
- **Equities/ETFs:** Alpaca (SEC-registered, SIPC), IBKR (FINRA, SIPC).

### Fund/RIA Path (Future Architecture)
- Custody: separate custodian from execution broker (IBKR as custodian + prime broker is common)
- Reporting: every trade reportable under Form PF (private fund), Form ADV
- Best execution: must demonstrate consistent best-execution practice — SOR logs and TCA (Transaction Cost Analysis) become mandatory artifacts
- KYC/AML: built into broker onboarding; audit trail must be investor-level, not just account-level
- The PACT audit trail and Nexus HITL channel provide the foundation; investor-level multi-tenancy comes from DataFlow's multi-tenant data model

---

## 13. Open Questions for Architecture

1. **Hyperliquid live vs. CEX first:** The on-chain model is compelling (no exchange custody risk) but adds operational complexity (gas, EVM key management, on-chain liquidation). Defer Hyperliquid live to phase 2; use Bybit for intraday crypto live.

2. **IBKR TWS vs. IBKR Web API:** IBKR launched a REST-based Web API (beta 2025, production 2026) that does not require TWS/IB Gateway running locally. This removes the headless process dependency. Evaluate the Web API for live phase vs. TWS dependency.

3. **NautilusTrader adoption depth:** Full adoption vs. selective use (e.g., use only NautilusTrader's Binance/Bybit execution clients, wrap them in Kailash nodes). Full adoption saves significant engineering but means the execution layer is opinionated by an external library.

4. **PDT rule and intraday equity allocation:** If live account starts below $25k, intraday strategies must route to crypto/FX only. Equity adapter must enforce day-trade counting.

5. **Multi-account routing:** For the fund path, orders route to multiple investor accounts (block trading → allocation). DataFlow multi-tenancy is the substrate, but the execution layer needs allocation logic (pro-rata, etc.).

---

## 14. Summary: Recommended Stack

| Asset class | Paper | Live v1 | Live v2 (fund) |
|---|---|---|---|
| Crypto spot | Bybit testnet / CCXT sandbox | Coinbase (US) + Bybit | Coinbase INTX + Bybit + Kraken |
| Crypto perps | Bybit testnet | Bybit USDT Perp | Bybit + Hyperliquid |
| FX | OANDA practice | OANDA live | IBKR Ideal Pro |
| Equities | Alpaca paper | Alpaca live | IBKR (prime) |
| ETFs | Alpaca paper | Alpaca live | IBKR (prime) |
| **Abstraction** | **CCXT + adapters** | **CCXT + adapters** | **NautilusTrader (evaluate)** |
| **OMS/EMS** | **Kailash Core SDK workflow** | **Kailash Core SDK workflow** | **NautilusTrader or OEMS** |
| **Audit** | **PACT** | **PACT** | **PACT + investor-level reporting** |
| **HITL** | **Nexus** | **Nexus** | **Nexus** |

---

## Sources

- [CCXT Unified Crypto Trading API — Docs](https://docs.ccxt.com/)
- [CCXT Exchange Markets (certified list)](https://docs.ccxt.com/docs/exchange-markets)
- [Hyperliquid Fees — GitBook](https://hyperliquid.gitbook.io/hyperliquid-docs/trading/fees)
- [Hyperliquid Perpetuals API — GitBook](https://hyperliquid.gitbook.io/hyperliquid-docs/for-developers/api/info-endpoint/perpetuals)
- [Alpaca Stock & ETF Trading API](https://alpaca.markets/stocks)
- [Alpaca Paper Trading Docs](https://docs.alpaca.markets/us/docs/paper-trading)
- [Alpaca MCP Server — GitHub](https://github.com/alpacahq/alpaca-mcp-server)
- [IBKR TWS API Documentation](https://www.interactivebrokers.com/campus/ibkr-api-page/twsapi-doc/)
- [IBKR Python API Tutorial 2026](https://www.quantt.co.uk/resources/interactive-brokers-api-tutorial)
- [OANDA REST v20 Developer Portal](https://developer.oanda.com/rest-live-v20/introduction/)
- [Bybit V5 API Introduction](https://bybit-exchange.github.io/docs/v5/intro)
- [pybit — Official Bybit Python SDK](https://pypi.org/project/pybit/)
- [python-kraken-sdk — GitHub](https://github.com/btschwertfeger/python-kraken-sdk)
- [Coinbase Advanced Trade API](https://docs.cdp.coinbase.com/coinbase-app/advanced-trade-apis/overview)
- [Coinbase Advanced API Python SDK — GitHub](https://github.com/coinbase/coinbase-advanced-py)
- [Tradier API Docs](https://docs.tradier.com/)
- [Binance Spot API Rate Limits](https://developers.binance.com/docs/binance-spot-api-docs/websocket-api/rate-limits)
- [NautilusTrader — Production-grade trading engine](https://nautilustrader.io/)
- [NautilusTrader Integrations Docs](https://nautilustrader.io/docs/latest/integrations/)
- [Idempotency in Order Placement — Medium 2026](https://medium.com/@gayathiri.muralitharan04/idempotency-in-order-placement-designing-systems-that-survive-reality-ba3cee77ddcb)
- [OMS vs EMS vs OEMS — TSImagine](https://tsimagine.com/insights/oms-vs-ems-vs-oems-trading-systems/)
- [Smart Order Routing Crypto — Finestel 2026](https://finestel.com/blog/smart-order-routing/)
- [Binance Restricted Countries 2026](https://www.datawallet.com/crypto/binance-restricted-countries)
- [Alpaca Review 2026 — BrokShield](https://brokshield.com/alpaca-review-2026/)
