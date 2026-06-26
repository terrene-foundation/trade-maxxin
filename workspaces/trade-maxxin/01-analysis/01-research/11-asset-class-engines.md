# Asset-Class Engines — Per-Class Design & Separation-with-Seamless-UX

**Domain:** D2 — Asset-class engine design, common abstraction, per-class adapters  
**Scope:** Crypto · FX · Equities · ETFs — the expansion lever argument, calendar/settlement quirks, unified UX  
**Date:** 2026-06-25  
**Status:** Research complete — feeds architecture and `/todos`

---

## 1. The Core Tension: Separation vs. Seamlessness

The locked scoping (D2) names both requirements simultaneously:
> "Strong separation between asset-class engines, single seamless UX — a crypto-native and a conservative ETF allocator both feel at home; neither is alienated."

These two requirements pull in opposite directions. Asset classes differ in almost every dimension that matters operationally: settlement timing, margin conventions, session calendars, instrument lifecycle, data schemas, counterparty risk profile, and regulatory surface. Collapsing all of that into one naïve unified model produces a leaky abstraction that gets everything slightly wrong. Building four completely separate silos produces a system where capital cannot flow across classes, the meta-allocator has no common language, and a user switching from a crypto view to an ETF view encounters a completely different UX paradigm.

The resolution is a **two-layer architecture**:

1. **Common abstraction layer** — a small set of canonical types (`Instrument`, `Quote`, `Bar`, `Position`, `OrderIntent`, `Fill`, `MarketCalendar`) that every agent, strategy, risk system, and UX component speaks in. The types are designed to accommodate all four classes without losing class-specific information.
2. **Per-class adapter layer** — thin, stateful adapters that translate between the common abstraction and each venue's wire protocol, enforcing class-specific invariants (funding-rate accounting for perps, swap-cost accounting for FX, settlement-date tracking for equities) without exposing those details to the strategy layer.

NautilusTrader (Rust-native, Python-exposed, production-grade open-source trading engine, latest release 1.227.0 May 2026) has worked through this problem carefully. Its instrument model defines 19 instrument types across the class hierarchy: `Equity`, `CurrencyPair`, `CryptoPerpetual`, `CryptoFuture`, `FuturesContract`, `OptionContract`, and more, all implementing a common `Instrument` trait. The key fields are universal: `price_precision`, `size_precision`, `price_increment`, `size_increment`, `multiplier`, `margin_init`, `margin_maint`, `maker_fee`, `taker_fee`, `min_quantity`, `max_quantity`. This is a validated existence proof that a common instrument model that handles all four classes is achievable and production-tested.

For trade-maxxin, this is the reference point for the common abstraction. The adapters are then the site of all asset-class specificity.

---

## 2. Crypto Engine — 24/7, Spot vs. Perps, Funding, On-Chain

### 2.1 What Makes Crypto Structurally Unique

Crypto trades 24 hours a day, 7 days a week, 365 days a year — no market open, no close, no overnight gap in the traditional sense. This has deep implications:

- **Intraday strategies run around the clock.** There is no "pre-market" or "after-hours"; signal generation and position management must be continuous or explicitly time-gated.
- **Perpetual futures (perps) are the primary leverage instrument**, not dated futures. They never expire. Instead, they use a **funding rate mechanism** — every 8 hours, longs pay shorts (or vice versa) based on the difference between the perp price and the spot index. This is both a cost and a signal. A persistently positive funding rate (longs paying shorts) signals crowded long positioning and overheated sentiment. A negative funding rate signals the opposite. Funding is verified data available from Binance (`GET /fapi/v1/fundingRate`), Bybit, OKX, Hyperliquid, and aggregated by CoinGlass — all accessible in 2026.
- **Spot vs. perp basis** (the spread between spot and perp price) is another signal with strategy implications: basis arbitrage, hedged carry, and funding-rate arbitrage are real strategies.
- **On-chain data adds a layer that no other asset class has.** Bitcoin holder behavior (Glassnode: MVRV ratio, SOPR, NUPLl, exchange net flows, miner selling), smart money wallet flows (Nansen: 500M+ labeled addresses on Ethereum and EVM chains), DeFi TVL and protocol revenue (DeFiLlama: free, real-time), liquidation heatmaps and open interest (CoinGlass: free) are not available for equities or FX. This is a genuine information asymmetry that the LLM context layer can exploit.
- **Exchange and counterparty risk is real.** FTX collapsed in 2022 with billions in user funds. Counterparty risk management — capping exposure per venue, preferring self-custodial or on-chain settlement where possible, monitoring exchange solvency signals — must be a first-class concern in the crypto engine.

### 2.2 Spot vs. Perps — Separate Position Semantics

Spot positions are straightforward: you own the underlying asset. Perp positions carry a financing cost (the funding payment) that accrues continuously. The position model must distinguish:

- `SpotPosition`: holds `asset`, `quantity`, `avg_cost_basis`, `unrealized_pnl`
- `PerpPosition`: additionally holds `funding_accrued`, `liquidation_price`, `margin_used`, `mark_price`, `leverage`

This distinction matters for P&L attribution (funding drag can dominate returns in a sideways market), risk (liquidation distance), and the meta-allocator's capital accounting.

### 2.3 Venue Landscape (Verified, 2026)

**CCXT** (Python, MIT, PyPI) is the primary abstraction — it unifies 100+ exchanges behind one API. Certified exchanges include Binance, Bybit, OKX, Hyperliquid, KuCoin, and Gate. The unified interface covers `create_order`, `cancel_order`, `fetch_balance`, `fetch_order_book`, and the `watch_*` family for async WebSocket streams (CCXT Pro). CCXT is the correct foundation for crypto adapters; building directly on exchange-specific SDKs adds maintenance surface without meaningful benefit.

**Venue selection for trade-maxxin:**
- **Coinbase Advanced Trade** — US-regulatory-safe spot (400+ pairs), Python SDK (`coinbase-advanced-py`). Primary US spot venue.
- **Bybit V5 Unified Account** — collapses Spot, USDT Perps, USDC Perps, Options into one margin pool and one API (`pybit` SDK, official). Structurally attractive for multi-product strategies.
- **Kraken** — Spot + margin + Kraken Futures; strong EU regulatory posture under MiCA; WebSocket v2; `python-kraken-sdk` (actively maintained April 2026).
- **Hyperliquid** — leading on-chain perps DEX. No counterparty custody risk. Full order types including TWAP. Taker 0.045%, maker 0.015% (verified from public fee schedule). CCXT-certified. Adds operational complexity (on-chain gas, HyperEVM-specific mechanics) but is the frontier for non-custodial trading.

**US persons note:** Binance Global is blocked for US persons; Binance.US covers spot only on ~150 pairs with no derivatives and state-level restrictions (NY, TX, FL). Route US live crypto to Coinbase or Kraken.

### 2.4 Crypto-Specific Adapter Responsibilities

The crypto adapter must handle:
1. **WebSocket keepalive** — Binance requires 3-minute ping/pong; Bybit has its own heartbeat cadence.
2. **Rate-limit management** — Binance uses a weight-based system (429 → 418 ban scaling to 3 days for repeat offenders). Adapter must track weight and back off.
3. **Funding rate ingestion** — pull every 8 hours from the exchange API and credit/debit to the position's `funding_accrued` field.
4. **Liquidation price monitoring** — recompute on every mark price tick; alert the risk engine when position approaches `liq_distance_threshold`.
5. **On-chain data normalization** — pull from Glassnode (paid), CoinGlass (free), Nansen (paid), DeFiLlama (free) and normalize into the common `AlternativeDataEvent` type the LLM context layer consumes.

---

## 3. FX Engine — Macro-Driven, Carry, Leverage, Sessions, Central Banks

### 3.1 What Makes FX Structurally Unique

FX is the largest and most liquid market in the world by daily volume (~$7.5 trillion/day). It trades 24/5 — Sunday 5pm ET (Sydney open) through Friday 5pm ET (New York close) — with a weekend gap between Friday close and Sunday open. Key structural features:

- **Pip-level pricing, high leverage.** Retail FX brokers offer leverage up to 50:1 on major pairs (US accounts, CFTC/NFA regulated). Professional/institutional leverage goes higher. This means small moves produce outsized P&L.
- **Carry trade as a structural return source.** Long a high-yielding currency (e.g., AUD, NZD, MXN, BRL), short a low-yielding funding currency (JPY, CHF, EUR in low-rate environments). The daily swap credit or debit is the carry component. This is not a signal — it is a return component that accrues structurally. In 2026, with differentiated central bank cycles, popular pairs include AUD/JPY, NZD/JPY, MXN/JPY. The LLM context layer reads central bank communications to assess regime shifts.
- **Session-based volatility patterns.** Four major sessions (Sydney/Tokyo/London/New York) overlap in ways that produce repeatable intraday volatility patterns. The London-New York overlap (8am–12pm ET) is the highest-liquidity window for major pairs. The LLM context layer is aware of these session transitions for timing signals.
- **Macro event calendar is the primary risk vector.** Non-Farm Payrolls, CPI, central bank meeting decisions (FOMC, ECB, BOJ, BOE), GDP — each release can move a major pair 50–200+ pips in seconds. The FX engine must have a high-quality economic calendar with impact ratings. Verified 2026 options: FXStreet Economic Calendar API (`docs.fxstreet.com/api/calendar/`) covering ~4,000 macro events; TradingEconomics Calendar; FXMacroData (real-time macro data API for FX and quant research, provides point-in-time CPI, NFP, GDP, central-bank rates, and release calendars with backtest-safe point-in-time semantics).
- **No central exchange.** FX is OTC (over-the-counter). Execution goes through a broker/dealer or ECN at the broker's quoted spread. There is no centralized order book; order book depth is broker-specific. This means best-execution monitoring and slippage tracking are broker-aware, not market-wide.
- **Positions roll at daily swap rates.** Holding a position past 5pm ET results in a swap credit or debit that reflects the interest rate differential. The adapter must track these daily rollovers in the position's `carry_accrued` field — the FX analog to crypto's `funding_accrued`.

### 3.2 Key FX Instrument Quirks for the Adapter

A `CurrencyPair` instrument has specific fields the common model must accommodate:
- `base_currency` / `quote_currency` (e.g., EUR/USD: base EUR, quote USD)
- `pip_value` (fourth decimal place for most pairs; second for JPY pairs)
- `swap_long` / `swap_short` (daily roll rates, fetched from broker)
- `session_schedules` (when the pair is in its primary session)
- `margin_rate` (regulatory cap: 2% for majors at US retail brokers)

The `Position` for FX must track:
- `carry_accrued` (cumulative swap credits/debits)
- `entry_rate`, `exit_rate`, `avg_rate`
- The P&L calculation formula differs from equity P&L: for EUR/USD, P&L is in USD directly; for EUR/GBP, P&L must be converted from GBP to the account base currency.

### 3.3 Venue Selection

**OANDA fxTrade REST v20** — recommended for FX paper and early live. Regulated in the US (NFA), EU, UK, AU. Paper endpoint (`api-fxpractice.oanda.com`) is production-equivalent. Python SDK: `pip install v20` (official). Covers 70+ FX pairs and CFDs. Order types include trailing stop-loss. Immediate account setup, no account minimum for paper.

**Interactive Brokers (IBKR)** — the institutional-grade long-term FX venue. Ideal Pro system gives near-interbank rates. The `ib_insync` async Python wrapper is the community standard for the TWS API. FX pairs via `Contract(secType='CASH', symbol='EUR', currency='USD', exchange='IDEALPRO')`. IBKR is the right venue when the desk needs portfolio margin across FX, equities, and ETFs simultaneously.

### 3.4 FX Adapter Responsibilities

1. **Session calendar management** — know which session is active (Sydney/Tokyo/London/NY), surface session transitions to the strategy layer.
2. **Economic calendar integration** — before each trade, check if a high-impact event is within `N` minutes; surface this to the risk engine as a `PreEventHold` signal.
3. **Daily swap roll accounting** — post-5pm, debit/credit `carry_accrued` on all open positions.
4. **Spread tracking** — record entry spread for each fill; wide spreads during off-peak hours or around events are a cost the position model must track.
5. **Cross-rate P&L conversion** — convert all position P&L to account base currency (usually USD) using live cross rates.

---

## 4. Equities Engine — Fundamentals, Earnings, Market Hours, PDT/Settlement

### 4.1 What Makes Equities Structurally Unique

Equities have the most institutional history, the deepest fundamental data infrastructure, and the most regulatory friction for intraday traders. Key structural features:

- **Market hours: NYSE/NASDAQ 9:30am–4:00pm ET.** Pre-market 4:00–9:30am ET, after-hours 4:00–8:00pm ET — both with reduced liquidity, wider spreads, and order type restrictions (typically limit orders only). The equities engine must enforce session-aware order routing.
- **PDT rule eliminated June 4, 2026.** The SEC approved FINRA's elimination of the Pattern Day Trader designation and the $25,000 minimum equity requirement (effective June 4, 2026). A new risk-based intraday margin system replaces it: brokers maintain equity commensurate with market exposure dynamically. The minimum to hold a margin account stays at $2,000. This is a major change — intraday equity strategies are now accessible from personal accounts of any size without the account-size gate. The equities engine no longer needs to count round-trip trades and enforce PDT limits.
- **T+1 settlement.** Since May 2024, US equities settle one business day after trade date (T+1). Cash freed on T+1; the position model must track unsettled vs. settled cash separately to prevent free-riding violations.
- **Earnings events.** Quarterly earnings announcements drive the largest single-day moves for individual stocks. The equities engine must integrate an earnings calendar and flag positions in names with upcoming earnings. This is a core LLM context-layer use case: read the earnings call transcript, 10-Q, analyst estimates, and form a fundamental view.
- **Fundamental data depth.** Equities have balance sheets, income statements, cash flows, P/E, EV/EBITDA, analyst consensus, short interest, insider transactions — a data universe unavailable for crypto or FX. The LLM research agent's strongest domain.
- **Short selling mechanics.** Short selling requires locating shares (borrow availability), incurs a borrow rate, and has uptick-rule constraints. The position model must track `borrow_rate_accrued` for short positions, and the adapter must check borrow availability before routing a short order.

### 4.2 Venue for Equities

**Alpaca** — the canonical paper-trading-first choice for US equities and ETFs. No account minimum; paper trading API is identical to live (different base URL `https://paper-api.alpaca.markets`). Order types: market, limit, stop, stop-limit, trailing-stop, bracket (TP/SL), OCO, OTO. Fractional shares from $1. Extended-hours orders supported. Python SDKs: `alpaca-py` (current) and `alpaca-trade-api` (legacy). Processing latency: ~1.5ms (verified from Alpaca documentation).

**Interactive Brokers** — the institutional endpoint. Smart order routing across all major US venues. Portfolio margin for complex multi-leg positions. Options access. Futures. The natural upgrade path from Alpaca as capital under management grows.

### 4.3 Equities Adapter Responsibilities

1. **Session enforcement** — block market orders outside regular hours; route extended-hours orders as limit-only.
2. **Settlement tracking** — maintain `settled_cash` vs. `pending_settlement` distinction; enforce T+1 accounting.
3. **Corporate action handling** — stock splits, dividends, spinoffs affect position quantities and cost basis. The adapter must subscribe to corporate action feeds and adjust positions.
4. **Earnings calendar integration** — flag positions in names within `N` days of earnings; surface `EarningsRisk` events to the risk engine.
5. **Borrow availability** — before a short order is sent, check borrow availability via the broker API; reject or flag as hard-to-borrow if unavailable.
6. **Intraday margin** — under the new (post-June 2026) intraday margin framework, track dynamically maintained margin commensurate with open exposure rather than a hard 4:1 buying-power rule.

---

## 5. ETFs — The Expansion Lever

### 5.1 Why ETFs Are the Strategic Cornerstone of Multi-Asset Coverage

ETFs deserve separate treatment not just as an asset class but as an *architectural strategy*. They are the answer to: "How do we get exposure to commodities, bond markets, global macro themes, sector rotations, and factor premia without building dedicated engines for each?" The answer is: ETFs already bundle all of that into standard exchange-traded instruments that behave exactly like equities.

**One ETF engine = access to:**

| Coverage Category | Example Tickers | What It Unlocks |
|---|---|---|
| US sector rotation | XLK (tech), XLF (financials), XLE (energy), XLV (health), XLP (staples) | Macro/cyclical plays without single-stock risk |
| Global macro / country | EEM (EM), EWJ (Japan), FXI (China), EWZ (Brazil) | FX regime plays in equity wrapper |
| Factor premia | MTUM (momentum), VLUE (value), QUAL (quality), SIZE (small cap) | Systematic factor rotation |
| Fixed income | TLT (long treasuries), HYG (high yield), LQD (IG corporate), BND (total bond) | Duration/credit plays; macro hedging |
| Commodities | GLD (gold), SLV (silver), USO (crude oil), PDBC (diversified commodities) | Real asset exposure, inflation hedge |
| Crypto spot | IBIT (Bitcoin, BlackRock, ~$67B AUM), FBTC (Fidelity Bitcoin), ETHA (Ethereum, BlackRock) | Regulated crypto exposure during US market hours without on-chain mechanics |
| Thematic | BLOK (blockchain equities), BOTZ (robotics/AI), ARKK (innovation), ICLN (clean energy) | Narrative/thematic plays aligned with LLM research |
| Volatility | UVXY (2x short-term VIX), SVXY (inverse VIX), VIXY (VIX) | Volatility positioning as a macro signal hedge |

The crypto-spot ETFs (IBIT, FBTC, ETHA) deserve special attention. As of June 2026: US spot Bitcoin ETFs hold approximately $81B in assets and 1.28M BTC. IBIT alone holds ~$67B. These ETFs trade on Nasdaq/NYSE during standard market hours (9:30am–4pm ET), giving regulated exposure to crypto price action without 24/7 operational burden, on-chain mechanics, or exchange counterparty risk. For position/thematic strategies (days–months horizon), IBIT is often the right Bitcoin instrument rather than direct perp or spot. The ETF engine handles them identically to any other equity ETF.

**Verified 2026 ETF market context:**
- US thematic ETF AUM: ~$256B total, with AI and crypto leading inflows.
- Bond ETFs: $150B in US inflows through Q1 2026 (50% higher than Q1 2025), signaling institutional shift to fixed income wrappers.
- Altcoin ETFs expanding: 92+ crypto ETFs pending SEC approval (Solana: 8 applications, XRP: 7); spot Solana ETFs with ~$880M cumulative inflows and spot XRP ETFs with ~$1B already.

**The ETF expansion lever in plain terms:** Instead of building a commodities engine (futures delivery mechanics, roll costs, storage) or a bond engine (duration math, yield curve, coupon accounting), trade GLD and TLT. Instead of building a separate crypto portfolio for regulated long-term holders, trade IBIT. Instead of building country-specific equity engines, trade EWJ or EWZ. The ETF engine gives 80% of the coverage for 10% of the engineering cost.

### 5.2 ETF-Specific Adapter Considerations

ETFs trade as equities — same session hours, same settlement (T+1), same order types, same PDT framework (now eliminated). The ETF adapter is therefore a thin extension of the equities adapter with two additions:

1. **NAV premium/discount tracking.** ETFs can trade at a premium or discount to their net asset value (NAV). For large-cap liquid ETFs (IBIT, SPY, QQQ) this spread is typically sub-0.1%. For thinly-traded thematic ETFs, premiums can reach 1–3%. The adapter must track premium/discount and surface it as a cost signal to the strategy layer.
2. **Underlying composition awareness.** The LLM research agent may want to reason about what the ETF holds (e.g., "XLK is overweight MSFT and AAPL — if I have a bearish MSFT thesis, does my XLK position hedge it or compound it?"). The adapter can pull ETF holdings from iShares/SSGA/Vanguard APIs or from ETFdb.com for LLM context enrichment.

### 5.3 ETFs and the Meta-Allocator

Because ETFs cover so many themes, the meta-allocator has access to a rich palette for expressing macro views cheaply:
- **Risk-on / risk-off regime:** rotate from TLT → QQQ
- **Sector momentum:** overweight XLK + XLV, underweight XLP + XLU
- **Crypto allocation via regulated wrapper:** size IBIT position for crypto beta without on-chain operations
- **Factor tilt:** add MTUM in bull markets, QUAL in bear markets, VLUE in value regimes

All of this is addressable through one ETF engine instance. This is why the scoping document specifically calls out ETFs as "the cheap lever to add equity/sector/macro/commodity/thematic/bond/crypto-spot exposure via simple instruments."

---

## 6. Common Abstraction Design

### 6.1 Canonical Types

The following types span all four asset classes. Every agent, strategy, risk system, and UX component speaks these types exclusively. Adapters translate to/from these types at the boundary.

```
Instrument
├── id: InstrumentId (asset_class::symbol@venue)
├── asset_class: AssetClass  # CRYPTO | FX | EQUITY | ETF
├── instrument_type: InstrumentType  # SPOT | PERP | FUTURE | OPTION | CURRENCY_PAIR
├── price_precision: int
├── size_precision: int
├── price_increment: Decimal
├── size_increment: Decimal
├── multiplier: Decimal  # 1 for spot; contract size for futures
├── margin_init: Decimal
├── margin_maint: Decimal
├── maker_fee: Decimal
├── taker_fee: Decimal
├── settlement_currency: Currency
├── class_metadata: CryptoMetadata | FxMetadata | EquityMetadata | EtfMetadata
    # Per-class metadata lives here (funding interval, pip value, earnings date, nav_ticker)

Quote
├── instrument_id: InstrumentId
├── ts: datetime (UTC, nanosecond precision)
├── bid: Decimal
├── ask: Decimal
├── bid_size: Decimal
├── ask_size: Decimal

Bar
├── instrument_id: InstrumentId
├── bar_type: BarType  # resolution (1m, 5m, 1h, 1d) + aggregation (time, tick, volume)
├── ts_open, ts_close: datetime
├── open, high, low, close, volume: Decimal

Position
├── instrument_id: InstrumentId
├── side: PositionSide  # LONG | SHORT | FLAT
├── quantity: Decimal
├── avg_entry_price: Decimal
├── unrealized_pnl: Decimal  # in settlement_currency
├── realized_pnl: Decimal
├── financing_accrued: Decimal  # funding (crypto perp), carry (FX), borrow (equity short)
├── opened_at: datetime
├── class_fields: CryptoPerpFields | FxFields | EquityFields  # leverage, liq_price, etc.

OrderIntent
├── instrument_id: InstrumentId
├── side: OrderSide  # BUY | SELL
├── order_type: OrderType  # MARKET | LIMIT | STOP | BRACKET | OCO
├── quantity: Decimal
├── limit_price: Decimal | None
├── stop_price: Decimal | None
├── time_in_force: TimeInForce  # GTC | IOC | FOK | DAY
├── reduce_only: bool  # perp-specific
├── post_only: bool  # maker-only
├── strategy_id: str  # traceability to originating strategy
├── meta: dict  # arbitrary strategy-layer annotations for audit trail

Fill
├── order_id: str
├── instrument_id: InstrumentId
├── ts: datetime
├── side: OrderSide
├── quantity: Decimal
├── price: Decimal
├── fee: Decimal
├── fee_currency: Currency
├── venue: str

MarketCalendar
├── asset_class: AssetClass
├── venue: str
├── is_open(ts: datetime) -> bool
├── next_open(ts: datetime) -> datetime
├── next_close(ts: datetime) -> datetime
├── sessions: List[TradingSession]  # for FX: Sydney/Tokyo/London/NY with overlap windows
├── upcoming_events: List[CalendarEvent]  # earnings, macro releases, central bank meetings
```

The `class_metadata` and `class_fields` fields are the escape hatches that keep the common types clean without collapsing per-class specifics. Strategy code that only needs `quantity`, `unrealized_pnl`, and `financing_accrued` works identically across all four classes. Strategy code that needs the funding interval or liquidation price reaches into `class_fields`.

### 6.2 The Instrument ID Convention

`asset_class::symbol@venue` is the canonical instrument ID format:
- `CRYPTO::BTC-USDT-PERP@BYBIT`
- `FX::EUR/USD@OANDA`
- `EQUITY::AAPL@NASDAQ`
- `ETF::IBIT@NASDAQ`
- `ETF::GLD@NYSE_ARCA`
- `CRYPTO::BTC/USDT@COINBASE`

This format makes asset class and venue explicit at the type level, preventing cross-class confusion in logs, audit trails, and the meta-allocator's portfolio accounting.

### 6.3 The MarketCalendar as a First-Class Object

The `MarketCalendar` is the single most important integration point between asset-class engines and the strategy/risk layer. Different classes have radically different calendar semantics:

| | Open | Close | Weekend | Events |
|---|---|---|---|---|
| Crypto | Never (24/7) | Never | Open | Funding rate every 8h |
| FX | Sunday 5pm ET | Friday 5pm ET | Closed (gap risk) | Macro calendar (high impact) |
| Equities | 9:30am ET (M–F) | 4pm ET | Closed | Earnings, corporate actions |
| ETFs | 9:30am ET (M–F) | 4pm ET | Closed | Same as equities |

The meta-allocator consults `MarketCalendar.is_open()` before routing any order. The risk engine consults `MarketCalendar.upcoming_events()` before sizing positions (e.g., halve position size within 30 minutes of a high-impact macro event).

---

## 7. The Adapter Pattern — Per-Class Implementation

Each asset-class engine is a **DataFlow-backed adapter** (Kailash DataFlow for all persistent state: positions, fills, instrument definitions, funding history) that implements the following contract:

```
class AssetClassAdapter:
    def subscribe_quotes(instrument_id) -> AsyncIterator[Quote]
    def subscribe_bars(instrument_id, bar_type) -> AsyncIterator[Bar]
    def get_instrument(instrument_id) -> Instrument
    def get_position(instrument_id) -> Position
    def submit_order(intent: OrderIntent) -> str  # returns order_id
    def cancel_order(order_id) -> bool
    def get_fill_history(instrument_id, from_ts, to_ts) -> List[Fill]
    def get_calendar() -> MarketCalendar
    def get_financing_cost(position: Position, as_of: datetime) -> Decimal
```

The meta-allocator and all strategies speak only to `AssetClassAdapter`. They never call exchange APIs directly. The Kailash Core SDK `WorkflowBuilder` nodes wrap each adapter method as a callable node so workflow composition is natural.

### 7.1 Crypto Adapter (CCXT-backed)

- Uses CCXT Pro for async WebSocket market data.
- Abstracts across Coinbase (US spot), Bybit (perps + options), Kraken (EU-regulated), Hyperliquid (on-chain perps).
- `get_financing_cost()` returns accumulated funding payments (positive = paid by longs, negative = received by longs).
- Subscribes to on-chain data feeds (Glassnode, CoinGlass) and normalizes into `AlternativeDataEvent` objects for the LLM context layer.

### 7.2 FX Adapter (OANDA + IBKR)

- OANDA for paper and early live via `v20` SDK.
- IBKR via `ib_insync` for institutional-grade execution.
- `get_financing_cost()` returns carry accrued from daily swap rolls.
- `get_calendar()` returns FX session schedule (Sydney/Tokyo/London/NY) plus economic calendar from FXStreet or FXMacroData API.
- Enforces pre-event position caps when a high-impact macro release is imminent.

### 7.3 Equities Adapter (Alpaca → IBKR)

- Alpaca for paper and early live (identical API surface, just different base URL).
- IBKR for portfolio-margin efficiency at scale.
- `get_financing_cost()` returns borrow rate accrued on short positions.
- `get_calendar()` returns NYSE/NASDAQ session schedule plus earnings calendar.
- Post-June 2026: no PDT count tracking required. Intraday margin computed dynamically.
- Handles corporate actions (splits, dividends) via corporate action feed.

### 7.4 ETF Adapter (Alpaca → IBKR, extends Equities)

Thin extension of the equities adapter:
- Adds `get_nav_premium_discount(etf_id)` — polls NAV data from fund provider or ETFdb.
- Adds `get_holdings(etf_id)` — pulls composition for LLM context enrichment.
- No other changes: ETFs settle T+1, trade 9:30–4pm ET, use the same order types.

---

## 8. Kailash Framework Mapping

| Responsibility | Kailash Framework | Rationale |
|---|---|---|
| Persistent state (positions, fills, instruments, calendars) | **DataFlow** | Zero-config DB operations, multi-tenancy-ready, point-in-time queries for backtesting |
| Adapter workflow orchestration | **Core SDK** | `WorkflowBuilder` + nodes wrap each adapter method; runtime lifecycle management |
| LLM context layer (on-chain data, fundamentals, macro) | **Kaizen** | Agent RAG over earnings transcripts, central bank statements, on-chain signals |
| API surface for UX / HITL / Nexus gateway | **Nexus** | Unified REST/WebSocket API to the frontend; HITL approval channel |
| Autonomy ladder gating | **PACT** | Governs which strategies can act autonomously vs. require human approval |
| Classical signal models per asset class | **ML** | Scikit-learn/XGBoost/LightGBM signal extraction; no raw sklearn — ML framework |
| Audit trail (every fill, every agent decision) | **PACT** | Immutable audit for fund/RIA path |

**DataFlow is the single source of truth for all position and fill state.** No adapter maintains in-memory-only state. Every fill, every funding payment, every position update is persisted to DataFlow before being surfaced to the strategy layer. This ensures that a process restart, a network blip, or a session boundary never produces inconsistent position state.

---

## 9. Separation-with-Seamless-UX — How It Works in Practice

The "seamless UX" requirement means a user switching from their crypto portfolio view to their ETF rotation view should not feel like they entered a different application. The underlying engines are separated; the UX surface is unified.

**Three design principles for the UX layer (built on Nexus):**

1. **Common vocabulary everywhere.** The UX speaks `Position`, `Fill`, `Instrument`, `P&L` — never "funding rate adjustment" vs. "carry roll" vs. "dividend credit." These are all rendered as "Financing Cost" in the position card. The user sees a number; the adapter computed it differently per class, but the label is consistent.

2. **Asset-class badge, not asset-class silo.** Every instrument card, position row, and order confirmation carries a compact asset-class badge (CRYPTO / FX / EQUITY / ETF). The badge communicates which engine is handling the position without putting that engine in a separate tab. A user with a BTC perp, EUR/USD carry position, AAPL long, and IBIT position sees all four in the same portfolio view, each badged.

3. **Class-specific detail on demand, hidden by default.** The position card for a crypto perp has a "Funding" section accessible via expand. The FX position card has a "Swap Roll" section. The equity short position card has a "Borrow" section. These are collapsed by default so the conservative ETF allocator never sees funding rate mechanics; the crypto trader can expand to full detail. The UX framework (Nexus) drives this expand/collapse from a `class_metadata.detail_sections` configuration field, not from hardcoded per-class UI branches.

---

## 10. Key Risks and Unknowns

1. **Crypto counterparty risk.** Even CCXT-certified exchanges can fail (see FTX). The crypto adapter must cap exposure per venue, monitor exchange-solvency signals (proof-of-reserves, withdrawal delays), and support rapid rebalancing to on-chain custody. This is a first-class risk management requirement, not an edge case.

2. **FX broker spread in off-hours.** OANDA's spreads widen materially in thin market hours (Sydney open, pre-London). If the strategy layer does not account for this, estimated costs in backtesting will understate real costs. The adapter must record live spread at execution time and surface it for strategy review.

3. **ETF premium/discount in stress.** During market stress (March 2020, August 2024 flash crashes), some ETFs traded at significant discounts to NAV. Strategies that treat ETF price as equivalent to NAV will be surprised. The NAV-premium tracking in the ETF adapter is a hedge against this.

4. **PDT rule change implementation lag.** The PDT rule was eliminated effective June 4, 2026. Brokers may still be updating their systems, and the new intraday margin framework has variable implementation timelines across brokers. Alpaca's implementation status should be verified before relying on the new rules for live equity intraday strategies.

5. **FX regulatory complexity for fund path.** FX trading through a retail broker (OANDA) is straightforward for personal capital. For the fund/RIA path, FX adds NFA registration requirements (Commodity Pool Operator or Commodity Trading Advisor registration) that equities do not. This is manageable but must be flagged for the compliance research (research 08).

6. **On-chain data latency.** Glassnode and Nansen data is not tick-level; it updates in minutes to hours. It is context-layer data for the LLM, not execution-layer data for intraday signals. The adapter must be explicit about this latency so the LLM agent does not treat on-chain signals as real-time execution signals.

---

## 11. Summary for Architecture

The asset-class engine design resolves to:

- **One common abstraction** (`Instrument`, `Quote`, `Bar`, `Position`, `OrderIntent`, `Fill`, `MarketCalendar`) implemented as DataFlow-persisted types.
- **Four adapters** (Crypto via CCXT, FX via OANDA/IBKR, Equities via Alpaca/IBKR, ETF as thin equities extension) each implementing the `AssetClassAdapter` contract.
- **Instrument ID convention** (`asset_class::symbol@venue`) that makes asset class and venue explicit throughout the system.
- **ETFs as the structural expansion lever** — one engine, access to crypto-spot, fixed income, commodities, factor premia, global macro themes, thematic. Covers 80% of multi-asset exposure for 10% of engineering cost.
- **Crypto-spot ETFs (IBIT, FBTC, ETHA)** as the regulated-hours, no-on-chain-mechanics path to crypto exposure for position/thematic strategies.
- **PDT elimination (June 2026)** removes the account-size constraint on US equity intraday strategies — the equities engine does not need PDT tracking.
- **UX unification via badge + expand/collapse** — single portfolio view, asset-class-badged cards, class-specific detail hidden by default.

All adapters feed the same meta-allocator, the same risk engine, the same PACT audit trail, and the same Nexus API surface. The separation is real and enforced at the adapter boundary; the seamlessness is real and enforced at the common-abstraction boundary.
