# T1 — Markets, Instruments & Execution

**Track goal:** Take the learner from zero finance knowledge to fluent command of the four
asset classes, how markets actually work under the hood, how orders execute and fill, and how
trade-maxxin's unified instrument/order/fill/position abstraction fits on top of real
brokers and exchanges. By the end you can wire a paper-trading connection, place and track a
simulated order, and explain every domain object the execution layer uses.

**Prerequisites:** None for market concepts. For build exercises: Python 3.11+, a free
Alpaca paper account, a free OANDA practice account, a Bybit testnet account, `pip install
ccxt alpaca-py v20`. Familiarity with Python dataclasses is helpful but not required.

**Fast-track minimum:** Modules 1 → 2 → 3 → 5 → Capstone (skip 4, 6, 7).
Complete in ~12–15 hours. You will be able to build and understand the core execution layer.

**Full deep-dive set:** All 7 modules + Capstone. ~28–38 hours. You will understand every
nuance that affects live trading, fund-path architecture, and advanced execution.

---

## Module 1 — The Four Asset Classes: What You Are Actually Trading

**Leverage rank: 1 (highest). Fast-track: YES.**

### Learning objectives

After this module you can:
- Describe what you literally own or hold in each of the four classes
- Explain the key structural difference between a crypto perpetual, an FX spot position, an
  equity share, and an ETF unit
- Name the primary risk dimension unique to each class
- Choose the right class for a given strategy horizon

### Core concepts (the 20% that carries 80%)

**Crypto spot vs perpetuals.** Spot = you own the actual token (BTC, ETH). Perpetual futures
= you hold a leveraged contract that tracks price but never expires. The cost of holding a
perp is the *funding rate* — paid every 8 hours between longs and shorts based on how far
the perp price drifts from spot. Positive funding = longs pay shorts (market overheated long).
Negative funding = shorts pay longs (market overheated short). Funding is both a cost and a
signal.

**FX.** You are never buying a currency — you are exchanging one for another. EUR/USD means
"buy EUR, sell USD." P&L accrues from the exchange rate move. Holding overnight earns or
costs the *swap* (carry): the interest rate differential between the two currencies. High-yield
currency long + low-yield currency short = positive carry. This is structurally different
from all other classes — there is no "price" to go up, only a rate to move.

**Equities.** You own a fractional share of a company. P&L = price change × quantity. Corp
events (splits, dividends) adjust cost basis. Short selling requires *borrowing* shares at a
*borrow rate* — an ongoing cost to maintain the short.

**ETFs.** Exchange-traded funds that bundle underlying assets — but they trade like a single
stock. One ETF = one order = exposure to dozens of underlying instruments. The strategic
value: GLD gives you gold exposure, IBIT gives you Bitcoin exposure, TLT gives you long-
duration Treasury exposure — all via the same equities API, same session hours, same T+1
settlement, zero specialist infrastructure per underlying theme.

**The 24/7 vs session split.** Crypto trades continuously. FX trades Sunday 5 pm ET to
Friday 5 pm ET (24/5). Equities and ETFs trade 9:30 am–4 pm ET weekdays. This determines
which classes carry which strategies: intraday systematic → crypto or FX (always open),
ETF rotation → daytime only.

**PDT rule elimination (June 4, 2026).** The SEC eliminated the Pattern Day Trader rule.
There is no longer a $25,000 minimum for intraday US equity trading. Intraday equity
strategies are now open to any account size.

**T+1 settlement.** Since May 2024, US equities and ETFs settle the next business day.
Cash is not available until T+1. Buying and selling from a cash account before settlement
creates a "free riding" violation. Use a margin account.

### Primary readings

- `workspaces/trade-maxxin/01-analysis/01-research/11-asset-class-engines.md` — §1–§5
  (the core tension, crypto engine, FX engine, equities, ETFs). The definitive internal
  reference.
- `workspaces/trade-maxxin/01-analysis/00-scoping.md` — D2 and D3 (why multi-asset,
  why multi-horizon). Read first to lock in context.
- **External (verified):** "Investopedia — Perpetual Futures" and "What is a Currency Pair"
  — free, concise, reliable for definitional grounding.
- **External (verified):** Alpaca Markets blog "What Is an ETF" — plain-language, 5 min read.

### Build exercise

Write a Python script that defines the `AssetClass` enum and a minimal `Instrument`
dataclass matching the canonical shape from `11-asset-class-engines.md` §6.1 — covering
all four classes. Instantiate one example per class:
- `CRYPTO::BTC-USDT-PERP@BYBIT`
- `FX::EUR/USD@OANDA`
- `EQUITY::AAPL@NASDAQ`
- `ETF::IBIT@NASDAQ`

Print the instrument ID for each using the `asset_class::symbol@venue` convention. This is
the first piece of the real trade-maxxin domain model.

### Mastery check

Answer these without looking at notes:
1. Why does a crypto perp need a `funding_accrued` field on the position but a spot BTC
   position does not?
2. You hold EUR/USD long for 3 days. The EUR interest rate is 3%, USD is 5%. Are you paying
   or receiving swap? Why?
3. What is the structural reason ETFs are described as "the expansion lever" in the scoping
   document?
4. You want to run an intraday strategy at 2 am ET. Which asset classes can you trade?

**Time estimate:** Fast: 2.5 h. Deep: 4 h (includes reading all ETF coverage detail in §5
of 11-asset-class-engines.md and researching current crypto-spot ETF AUM figures).

---

## Module 2 — Market Microstructure: How Prices Form and Orders Fill

**Leverage rank: 2. Fast-track: YES.**

### Learning objectives

After this module you can:
- Read and interpret a Level 2 order book
- Explain bid-ask spread, market impact, slippage, and why they matter for strategy P&L
- Define maker vs taker and calculate the fee difference on a concrete trade
- Explain funding rate mechanics for crypto perps and swap roll for FX
- Describe what happens when your order is partially filled

### Core concepts (the 20% that carries 80%)

**The order book.** At any moment, the exchange maintains two lists: *bids* (buyers and
the maximum they'll pay) and *asks* (sellers and the minimum they'll accept). The difference
between the best ask and best bid is the *spread*. When you submit a market order, you cross
the spread and trade with whoever is already resting on the other side. You are a *taker*.
When you submit a limit order that rests on the book and waits, you are a *maker*.

**Maker vs taker fees.** This is the most directly actionable microstructure concept for
strategy design. On Hyperliquid perps: taker 0.045%, maker 0.015%. On a $10,000 trade,
taker round-trip cost = $9.00; maker round-trip cost = $3.00. For intraday crypto strategies
that trade frequently, the fee difference compounds dramatically. Practical implication:
post-only limit orders (maker) are the first cost-reduction lever for high-frequency
intraday strategies. Post-only orders cancel instead of crossing — they guarantee maker
status but may not fill if the market moves away.

**Slippage.** For orders larger than the best bid/ask quantity, you will partially exhaust
that level and fill the remainder at worse prices. A $100k market buy of BTC on a thin
venue will push your average fill price above the quoted ask. This is *market impact*.
For trade-maxxin, the risk engine must estimate slippage before routing large orders.

**Partial fills.** A limit order may fill in multiple tranches across time as the market
touches your price level. The OMS must accumulate fills into a weighted-average fill price:
`avg = sum(qty_i × price_i) / sum(qty_i)`. The position is only *done* when
`remaining_quantity == 0`.

**Funding rate mechanics (crypto perps).** Every 8 hours, a cash transfer happens between
all open longs and all open shorts. If the perp trades at a premium to spot (longs are
overextended), longs pay shorts. The rate is expressed as an annualized percentage. A
+0.1%/8h funding rate = ~109% APY cost to stay long. At high funding rates, long-side
carry strategies become unprofitable. CoinGlass aggregates funding rates across exchanges
for free.

**FX swap roll.** At 5 pm ET each day, FX positions that have been held through the close
are rolled to the next value date. The broker credits or debits a *swap* — the overnight
interest rate differential. The OANDA API returns `swap_long` and `swap_short` per pair.
For EUR/USD with a 2% US/EU differential, the daily swap debit on a long EUR/USD position
is approximately 0.0055% of notional.

**Session-based liquidity patterns (FX).** Spreads are tightest during the London-New York
overlap (8 am–12 pm ET). The Asian session has thin liquidity on EUR/USD; spreads widen
2–4x. This timing asymmetry is directly relevant to execution quality.

### Primary readings

- `workspaces/trade-maxxin/01-analysis/01-research/06-execution-brokerage.md` — §4 (order
  types), §5 (smart order routing), §6 (fees and maker-taker economics), §8 (partial fills,
  idempotency).
- `workspaces/trade-maxxin/01-analysis/01-research/11-asset-class-engines.md` — §2.1
  (funding rate), §3.1 (FX session patterns), §3.2 (FX instrument quirks).
- **External (verified):** Hyperliquid fee schedule at
  `hyperliquid.gitbook.io/hyperliquid-docs/trading/fees` — bookmark this; it is the
  ground-truth reference for the most cost-competitive perp venue.
- **External (verified):** Binance rate limit documentation at
  `developers.binance.com/docs/binance-spot-api-docs/websocket-api/rate-limits` — understand
  the weight system before building against Binance.

### Build exercise

Using the CCXT library in sandbox/testnet mode, fetch the current order book for BTC/USDT
on Bybit. Print the top 5 bids and asks. Calculate the mid-price and spread in basis points.
Then fetch the current funding rate for BTC/USDT-PERP on Bybit using `ccxt.bybit().fetch_funding_rate("BTC/USDT:USDT")`.

```python
import ccxt

exchange = ccxt.bybit({"options": {"defaultType": "swap"}})
ob = exchange.fetch_order_book("BTC/USDT:USDT", limit=5)
best_bid = ob["bids"][0][0]
best_ask = ob["asks"][0][0]
mid = (best_bid + best_ask) / 2
spread_bps = (best_ask - best_bid) / mid * 10_000
print(f"Mid: {mid:.2f}  Spread: {spread_bps:.2f} bps")

fr = exchange.fetch_funding_rate("BTC/USDT:USDT")
print(f"Funding rate: {fr['fundingRate']:.6f}  Next at: {fr['fundingDatetime']}")
```

Extend this: calculate how much a $10,000 long BTC position would owe in the next 8-hour
funding cycle at the current rate.

### Mastery check

1. You place a post-only limit sell at $50,000 on BTC. The market is currently at $49,990
   bid / $50,010 ask. Will your order fill immediately? What if the market moves to
   $50,000 bid / $50,020 ask?
2. The current BTC/USDT-PERP funding rate is +0.15%/8h. You hold a $50,000 long position.
   How much do you pay in the next funding window?
3. You want to sell $200,000 of a thinly-traded altcoin. Why is a market order dangerous?
   What order type should you use instead?
4. Why do FX spreads on EUR/USD widen at 3 am ET but tighten at 10 am ET?

**Time estimate:** Fast: 2 h. Deep: 3.5 h (includes deep reading on order book dynamics
and Level 2 data for signal extraction, which connects to the classical quant layer).

---

## Module 3 — The Unified Abstraction: Instrument, OrderIntent, Fill, Position

**Leverage rank: 3. Fast-track: YES.**

### Learning objectives

After this module you can:
- Explain why a common abstraction is necessary for a multi-asset desk
- Read and extend the canonical `Instrument`, `OrderIntent`, `Fill`, and `Position`
  dataclasses from the trade-maxxin KB
- Describe the `AssetClassAdapter` interface contract and why all strategy code talks
  only to adapters
- Implement the instrument ID convention (`asset_class::symbol@venue`) and explain why
  it matters for audit trails

### Core concepts (the 20% that carries 80%)

**The two-layer architecture.** The strategy layer (LLM agents, classical signal models,
the meta-allocator) speaks only canonical types. The adapter layer speaks exchange APIs.
This separation is what makes it possible to run the same strategy against BTC perps on
Bybit and SPY ETF on Alpaca without rewriting any strategy code.

**Why the `class_metadata` escape hatch matters.** The common `Position` type has a
`financing_accrued` field that covers funding (crypto), carry/swap (FX), and borrow rate
(equity short) uniformly. But a strategy that needs the liquidation price of a crypto perp
reaches into `class_fields.CryptoPerpFields`. This design keeps 80% of strategy code
asset-class-agnostic while giving specialists access to class-specific detail.

**`OrderIntent` is the boundary object.** The LLM agent produces an `OrderIntent`. The
execution router consumes it. The agent never calls `exchange.create_order()` directly.
The `autonomy_level` field on `OrderIntent` controls whether the order is surfaced to a
human for HITL approval before routing. The `strategy_id` field creates the attribution
chain for the audit trail.

**Idempotency via `client_order_id`.** A UUID generated at `OrderIntent` creation is the
idempotency key. On timeout (did the order reach the venue?), the adapter queries by
`client_order_id` before retrying. This prevents double-fills — which in a live system
means doubling an unintended position size.

**The `MarketCalendar` as a first-class type.** The meta-allocator queries
`MarketCalendar.is_open(ts)` before routing any order. This single call abstracts over
the 24/7 crypto schedule, the 24/5 FX schedule, and the 9:30–4:00 equity session.
Without it, every strategy would need to know session logic explicitly.

### Primary readings

- `workspaces/trade-maxxin/01-analysis/01-research/06-execution-brokerage.md` — §3 (full
  unified abstraction, domain model, adapter interface, execution router). The most
  important section for building trade-maxxin.
- `workspaces/trade-maxxin/01-analysis/01-research/11-asset-class-engines.md` — §6
  (canonical types), §7 (adapter pattern per class).
- **External (verified):** NautilusTrader documentation at `nautilustrader.io/docs/latest/`
  — specifically the Instrument and Order sections. NautilusTrader is the production-grade
  open-source reference implementation of exactly this abstraction. Reading it after the
  KB gives you a validated existence proof that this design works at scale.

### Build exercise

Implement the core domain model in Python. Create a file `trade_maxxin/domain/models.py`
with:

1. `AssetClass` enum (`CRYPTO`, `FX`, `EQUITY`, `ETF`)
2. `InstrumentType` enum (`SPOT`, `PERP`, `CURRENCY_PAIR`, `ETF_SHARE`, `EQUITY_SHARE`)
3. `Side` enum (`BUY`, `SELL`)
4. `OrderType` enum (`MARKET`, `LIMIT`, `STOP`, `BRACKET`, `OCO`)
5. `TimeInForce` enum (`GTC`, `DAY`, `IOC`, `FOK`, `POST_ONLY`)
6. `AutonomyLevel` enum (`PAPER`, `HITL`, `BOUNDED`, `AUTONOMOUS`)
7. `Instrument` dataclass matching §6.1 of `11-asset-class-engines.md`
8. `OrderIntent` dataclass matching §3.2 of `06-execution-brokerage.md`
9. `Fill` dataclass matching §3.2
10. A function `make_instrument_id(asset_class, symbol, venue) -> str` that returns
    the `asset_class::symbol@venue` format

Write a unit test that constructs an `OrderIntent` for a BTC/USDT-PERP limit buy on Bybit
with `autonomy_level=PAPER` and verifies the `client_order_id` is a valid UUID.

### Mastery check

1. You are writing a momentum strategy. It generates signals for crypto, FX, and ETFs.
   The core signal logic is identical across classes. How does the two-layer architecture
   let you write this logic once?
2. An `OrderIntent` arrives with `autonomy_level=HITL`. Trace the path through the
   execution router until the order is filled.
3. A network timeout occurs while submitting an order to Bybit. You do not know if the
   order reached the exchange. Describe the idempotency recovery procedure.
4. Why does the `Position` model have a `financing_accrued` field rather than separate
   `funding_accrued`, `carry_accrued`, and `borrow_rate_accrued` fields for the strategy
   layer?

**Time estimate:** Fast: 2 h. Deep: 4 h (includes implementing the full dataclass set with
Pydantic validation and a complete test suite).

---

## Module 4 — Brokerage & Exchange APIs: Wire-Level Reality

**Leverage rank: 4. Fast-track: NO (deep set only).**

### Learning objectives

After this module you can:
- Authenticate and place a paper order via the Alpaca, OANDA, and CCXT APIs
- Read and interpret rate limit documentation and write back-off logic
- Handle WebSocket reconnection correctly
- Translate a unified `OrderType` to the venue-native order type for each broker
- Describe the custody and counterparty risks specific to each venue

### Core concepts (the 20% that carries 80%)

**CCXT as the crypto abstraction layer.** CCXT unifies 100+ exchanges. Certified exchanges
(production-grade): Binance, Bybit, OKX, Coinbase, Kraken, Hyperliquid. The unified method
surface covers everything in the `ExecutionAdapter` interface: `create_order`, `cancel_order`,
`fetch_order`, `fetch_balance`, `watch_*` (CCXT Pro, async WebSocket). Exchange-specific
parameters pass through `params={}`. CCXT is the right foundation — do not build per-exchange
adapters from scratch.

**Alpaca: the equities/ETF paper trading standard.** Free paper account, real-time simulation,
identical API to live (different base URL only). Python SDK: `alpaca-py`. The paper environment
at `paper-api.alpaca.markets` is the first place any equity/ETF strategy runs. Fractional
shares, bracket orders, OCO — all supported in paper mode.

**OANDA: the FX paper trading standard.** Practice account at `api-fxpractice.oanda.com`,
live at `api-fxtrade.oanda.com`. Auth: personal access token. Python: `pip install v20`.
Supports trailing stop-loss, take-profit/stop-loss attached orders, and server-sent event
(SSE) streaming for prices — the FX equivalent of WebSocket.

**Rate limits are not optional.** Binance uses a *weight* system — each endpoint costs
weight units; 429 triggers a temporary ban; repeated violations escalate to 418 bans of
2 minutes to 3 days. Adapters must track consumed weight and back off before hitting the
limit. CCXT Pro handles some of this automatically, but the adapter layer must implement
exponential backoff with jitter for reconnects.

**WebSocket reconnection lifecycle.** On disconnect: (1) detect via ping timeout or OS-level
socket error; (2) exponential backoff (start 1 s, cap at 60 s, add jitter); (3) on
reconnect, fetch REST snapshot of open orders and positions to fill the gap; (4) reconcile
against OMS state; (5) resume streaming. After 5 consecutive failures, emit `VenueUnreachable`
and alert via the Nexus HITL channel.

**Order type translation matrix.** A unified `BRACKET` order maps to: Bybit `stop_market`
+ `take_profit`, Alpaca `bracket`, OANDA `MARKET` + `TAKE_PROFIT` + `STOP_LOSS`,
IBKR `BKT`. The execution router handles this translation. See the table in
`06-execution-brokerage.md` §4.

**Custody risk (crypto).** FTX collapsed in 2022 taking billions of user funds. Mitigations:
cap per-venue exposure, prefer Coinbase for US compliance, monitor exchange solvency signals
(proof-of-reserves, withdrawal delays), consider Hyperliquid (on-chain, no exchange
counterparty) for position/thematic crypto when the operational complexity is acceptable.

### Primary readings

- `workspaces/trade-maxxin/01-analysis/01-research/06-execution-brokerage.md` — §2 (venue
  landscape per asset class), §7 (margin, leverage, custody), §8 (reliability — idempotency,
  partial fills, reconciliation), §9 (paper trading strategy), §11 (NautilusTrader reference).
- `workspaces/trade-maxxin/01-analysis/01-research/02-information-sources.md` — §1.1
  (exchange WebSocket feeds, latency, normalization challenges).
- **External (verified):** CCXT documentation at `docs.ccxt.com` — unified API reference,
  exchange-specific params guide, CCXT Pro (async WebSocket).
- **External (verified):** Alpaca paper trading docs at `docs.alpaca.markets/us/docs/paper-trading`.
- **External (verified):** OANDA REST v20 developer portal at `developer.oanda.com/rest-live-v20/introduction/`.
- **External (verified):** Bybit V5 API introduction at `bybit-exchange.github.io/docs/v5/intro`.

### Build exercise

Wire three paper trading connections — one per asset class covered:

**Crypto (Bybit testnet):**
```python
import ccxt
exchange = ccxt.bybit({
    "apiKey": "YOUR_TESTNET_KEY",
    "secret": "YOUR_TESTNET_SECRET",
    "options": {"defaultType": "swap"},
    "sandbox": True,
})
order = exchange.create_order("BTC/USDT:USDT", "limit", "buy",
                              0.001, 60000, {"postOnly": True})
print(order["id"], order["status"])
```

**FX (OANDA practice):**
```python
import v20
ctx = v20.Context("api-fxpractice.oanda.com", token="YOUR_PRACTICE_TOKEN")
resp = ctx.order.create("YOUR_ACCOUNT_ID", order={
    "type": "LIMIT",
    "instrument": "EUR_USD",
    "units": "1000",
    "price": "1.0800",
    "timeInForce": "GTC",
})
print(resp.body["orderCreateTransaction"])
```

**Equities/ETFs (Alpaca paper):**
```python
from alpaca.trading.client import TradingClient
from alpaca.trading.requests import LimitOrderRequest
from alpaca.trading.enums import OrderSide, TimeInForce

client = TradingClient("YOUR_PAPER_KEY", "YOUR_PAPER_SECRET", paper=True)
req = LimitOrderRequest(symbol="SPY", qty=1, side=OrderSide.BUY,
                        time_in_force=TimeInForce.GTC, limit_price=500.00)
order = client.submit_order(req)
print(order.id, order.status)
```

For each: place the order, poll for status, then cancel it. Verify the cancel confirms.

### Mastery check

1. Explain the difference between `sandbox=True` in CCXT and using a Bybit testnet API key.
2. Binance returns a 429 on your order submission. Describe exactly what your adapter does
   next. What is different if it returns a 418?
3. Your WebSocket connection to OANDA drops at midnight. You have 3 open FX orders. Walk
   through the reconciliation procedure on reconnect.
4. You need to place a bracket order (entry + TP + SL) on Bybit. Write the CCXT call with
   the correct params dict.

**Time estimate:** Fast: N/A. Deep: 5 h (includes debugging auth, handling rate limits,
and implementing the reconnect/reconciliation loop in a runnable script).

---

## Module 5 — Sessions, Calendars, Settlement & Margin

**Leverage rank: 5. Fast-track: YES.**

### Learning objectives

After this module you can:
- Implement a `MarketCalendar.is_open(ts)` check for all four asset classes
- Describe T+1 settlement and its implications for capital efficiency
- Explain PDT elimination and what changed for intraday equity strategies
- Calculate margin requirements and liquidation price for a crypto perp position
- Explain why FX positions accumulate daily swap costs even when the market is flat

### Core concepts (the 20% that carries 80%)

**Session calendar table.** This table drives a large fraction of execution logic:

| Class | Opens | Closes | Weekend | Key events |
|-------|-------|--------|---------|------------|
| Crypto | Never | Never | Open | Funding every 8h |
| FX | Sun 5 pm ET | Fri 5 pm ET | Closed (gap risk) | High-impact macro releases |
| Equities | 9:30 am ET | 4 pm ET | Closed | Earnings, corporate actions |
| ETFs | 9:30 am ET | 4 pm ET | Closed | Same as equities |

The `MarketCalendar` object is queried by the meta-allocator and risk engine before every
order is routed. "Is the market open?" is not a simple boolean — it must be implemented
correctly per class.

**FX weekend gap risk.** FX closes Friday 5 pm ET. News events (geopolitical, central bank
emergency actions) can move rates substantially over the weekend. A EUR/USD long held into
Friday close may gap against you Monday morning. The FX adapter must surface "approaching
weekend close" as a risk signal.

**T+1 settlement.** When you buy SPY on Monday, cash settles Tuesday. Until Tuesday, the
cash is "unsettled." Buying from a cash account and selling before settlement is a "free
riding" violation. In a margin account this is fine. The position model must track
`settled_cash` vs `pending_settlement` separately.

**PDT rule — eliminated June 4, 2026.** The old rule required $25,000 to make 4+ round-
trip intraday equity trades in 5 days. It is gone. The equities adapter no longer needs
to count day trades. Verify Alpaca's implementation status before relying on this for
live trading — broker implementation timelines vary.

**Crypto perp liquidation price.** With 10x leverage on a $10,000 position (10 BTC at
$1,000), your margin is $1,000. The liquidation price is the price at which your margin
is consumed by the unrealized loss plus maintenance margin. On Bybit: approximate
liquidation price for a 10x long = `entry_price × (1 - 1/leverage + maintenance_margin_rate)`.
At 10x, a ~9% adverse move wipes the position. The risk engine must compute and monitor
this continuously.

**Extended hours (equities).** Pre-market 4 am–9:30 am ET, after-hours 4 pm–8 pm ET.
Limit orders only during extended hours. Spreads widen significantly. The equities
adapter must enforce limit-only during extended hours and flag the wider spread as a cost.

### Primary readings

- `workspaces/trade-maxxin/01-analysis/01-research/11-asset-class-engines.md` — §6.3
  (MarketCalendar), §2.1 (24/7 crypto), §3.1 (FX sessions + macro calendar), §4.1
  (equities session, PDT elimination, T+1), §5 (ETF session behavior).
- `workspaces/trade-maxxin/01-analysis/01-research/06-execution-brokerage.md` — §7
  (margin, leverage, custody per class).
- **External (verified):** `pandas_market_calendars` Python library — implements NYSE,
  NASDAQ, and other exchange calendars. Install: `pip install pandas-market-calendars`.
  Production-grade session schedule used by quantitative research firms.
- **External (inference):** FXStreet Economic Calendar API — macro event schedule for FX
  high-impact events. Verify pricing at `docs.fxstreet.com/api/calendar/`.

### Build exercise

Implement a `MarketCalendar` class in Python:

```python
from datetime import datetime, timezone
from zoneinfo import ZoneInfo
from enum import Enum

class AssetClass(Enum):
    CRYPTO = "CRYPTO"
    FX = "FX"
    EQUITY = "EQUITY"
    ETF = "ETF"

ET = ZoneInfo("America/New_York")

class MarketCalendar:
    def is_open(self, asset_class: AssetClass, ts: datetime) -> bool:
        # CRYPTO: always True
        # FX: Sunday 5pm ET to Friday 5pm ET
        # EQUITY/ETF: Mon-Fri 9:30am-4pm ET, no major US holidays
        ...

    def minutes_to_close(self, asset_class: AssetClass, ts: datetime) -> float | None:
        # Returns None if market is closed, minutes to close otherwise
        ...
```

Test it against a set of known open/closed timestamps for each class including:
- 3 am ET Monday (crypto open, equity closed, FX open)
- 9:25 am ET Tuesday (crypto open, equity pre-market, FX open)
- Saturday 10 am ET (crypto open, FX closed, equity closed)
- Friday 4:55 pm ET (crypto open, FX closes in 5 minutes)

### Mastery check

1. You hold a 10x leveraged BTC long at entry price $50,000. At what BTC price does your
   position get liquidated? (Assume 0.5% maintenance margin rate.)
2. A strategy wants to open a EUR/USD position at 3:00 pm ET on a Friday. What two
   risks does the `MarketCalendar` risk check surface?
3. Before June 4, 2026, you had $15,000 in an Alpaca account and wanted to day trade
   equities. What was the constraint? What changed?
4. You buy $10,000 of SPY on Monday in a cash account. On Monday afternoon, can you sell
   it for a profit? What if it's a margin account?

**Time estimate:** Fast: 2 h. Deep: 3.5 h (includes implementing holiday calendars using
`pandas_market_calendars` and adding FX session transition events).

---

## Module 6 — Smart Order Routing, Fees, and Execution Quality

**Leverage rank: 6. Fast-track: NO (deep set only).**

### Learning objectives

After this module you can:
- Implement a simple crypto SOR that selects the best venue based on spread + fees
- Calculate Transaction Cost Analysis (TCA) metrics on a simulated fill history
- Explain why ETF NAV premium/discount matters for execution quality
- Describe IBKR SmartRouting vs Alpaca NBBO routing for equities

### Core concepts (the 20% that carries 80%)

**Smart Order Routing (SOR) for crypto.** For the same BTC/USDT pair trading on Binance,
Bybit, and Coinbase, effective cost differs: `effective_cost_bps = spread_bps + taker_fee_bps × 2`.
A SOR fetches L1 from each candidate venue in parallel, computes effective cost, and routes
to the cheapest. Venue reliability (fill rate, uptime) and regulatory eligibility (US
persons cannot use Binance global) are filters applied before cost comparison.

**For equities and ETFs, the broker does the routing.** Alpaca routes to NBBO (National
Best Bid/Offer) automatically. IBKR SmartRouting scans all US lit venues. For ETF rotation
strategies, Alpaca's routing is adequate. The execution quality question shifts from "which
venue" to "limit vs market order timing."

**ETF NAV premium/discount.** An ETF's market price can deviate from its Net Asset Value.
For liquid ETFs (SPY, QQQ, IBIT), premium/discount is typically < 0.1% — negligible.
For thinly traded thematic ETFs during stress events, premiums can reach 1–3%. The ETF
adapter tracks this and surfaces it as an execution-quality signal. A strategy buying an
ETF at a 2% premium to NAV starts with an immediate 2% unrealized loss.

**Transaction Cost Analysis (TCA).** TCA measures the difference between the price at
which you intended to trade and the price you actually achieved. Key metrics:
- *Implementation shortfall* = decision price − fill price (for a buy)
- *Slippage* = mid-price at order submission − average fill price
- *Commission* = explicit broker fees

TCA is mandatory for the fund/RIA path (best-execution demonstration). For the personal
phase, TCA is a strategy health metric: if implementation shortfall is large, the strategy
edge is being consumed by execution costs.

**Funding rate arbitrage (crypto).** When BTC spot and BTC-USDT-PERP funding rates diverge
significantly, a simple arbitrage: long spot, short perp (or vice versa). The funding
rate becomes a carry yield. This is a real strategy used by quantitative crypto funds.
Trade-maxxin's architecture supports it through the separate `SpotPosition` and
`PerpPosition` models and the common portfolio P&L view.

### Primary readings

- `workspaces/trade-maxxin/01-analysis/01-research/06-execution-brokerage.md` — §5 (SOR
  principles), §6 (fees and maker-taker economics table).
- `workspaces/trade-maxxin/01-analysis/01-research/11-asset-class-engines.md` — §5.2
  (ETF NAV premium/discount tracking).
- **External (verified):** Finestel Smart Order Routing blog (2026) at
  `finestel.com/blog/smart-order-routing/` — covers crypto SOR design at a practical level.
- **External (inference):** "Algorithmic Trading and DMA" by Barry Johnson — the canonical
  reference on TCA, market impact models, and SOR. Available on Amazon. Chapters 3–5 cover
  what you need.

### Build exercise

Implement a simple crypto SOR function:

```python
import ccxt
import asyncio

VENUES = ["binance", "bybit", "coinbase"]
FEES = {"binance": 0.001, "bybit": 0.0006, "coinbase": 0.006}  # taker rates

async def best_venue(symbol: str, side: str) -> dict:
    """Return the venue with lowest effective cost for a market order."""
    results = []
    for venue_id in VENUES:
        try:
            exchange = getattr(ccxt, venue_id)()
            ob = exchange.fetch_order_book(symbol, limit=1)
            best = ob["asks"][0] if side == "buy" else ob["bids"][0]
            price, qty = best
            spread_bps = (ob["asks"][0][0] - ob["bids"][0][0]) / price * 10_000
            fee_bps = FEES[venue_id] * 10_000
            effective = spread_bps / 2 + fee_bps
            results.append({"venue": venue_id, "price": price,
                             "effective_cost_bps": effective})
        except Exception as e:
            print(f"{venue_id}: {e}")
    return min(results, key=lambda x: x["effective_cost_bps"])

# Run:
result = asyncio.run(best_venue("BTC/USDT", "buy"))
print(result)
```

Run this at three different times of day and note how the best venue changes. Explain
the pattern you observe.

### Mastery check

1. BTC/USDT effective cost on Binance: spread 2 bps, taker 10 bps. On Bybit: spread 3 bps,
   taker 6 bps. Which venue is cheaper for a market buy? Show your calculation.
2. You notice ARKK (a thematic ETF) is trading at a 1.8% premium to NAV. You want to
   buy it to capture a momentum signal. What does the adapter's NAV-premium check surface?
   What is the break-even holding period for a 1% expected daily move?
3. The fund/RIA regulatory path requires "best execution." How does the SOR log contribute
   to demonstrating this requirement?

**Time estimate:** Fast: N/A. Deep: 4 h (includes implementing the SOR, running it live
against testnet, and calculating TCA on a set of paper fills).

---

## Module 7 — Reliability, Audit Trail, and the Fund-Grade Execution Path

**Leverage rank: 7. Fast-track: NO (deep set only).**

### Learning objectives

After this module you can:
- Describe the immutable PACT audit trail requirement and what it captures per order
- Implement the reconciliation loop (open orders, position snapshot, discrepancy detection)
- Explain the `environment: PAPER | LIVE` flag pattern and why it is enforced at the router
- Describe the fund/RIA path requirements (best execution, Form PF, investor-level
  multi-tenancy) and which parts of the architecture address each

### Core concepts (the 20% that carries 80%)

**The immutable audit trail.** The scoping document (D4) requires fund/RIA architecture from
day one. Every `OrderIntent`, every `Fill`, every cancellation, every rejection must be
written to the PACT audit log with: nanosecond timestamp, full `OrderIntent` payload, LLM
reasoning summary (from the originating agent), raw venue response, and — when applicable —
the human approval record from the HITL channel. This audit trail is not optional for the
fund path; it is the mandatory record required for Form ADV and trade surveillance.

**Paper vs live enforcement.** The paper/live split is enforced at the `ExecutionRouter`
level via an `environment: Environment` flag — not by using separate adapter classes. The
paper adapter for Alpaca routes to `paper-api.alpaca.markets`; the live adapter routes to
`api.alpaca.markets`. The same code path, the same audit trail, the same PACT logging.
This ensures that the transition from paper to live is a configuration change, not a
code change — a critical property for the graduated autonomy ladder.

**Reconciliation discipline.** Positions in the OMS (Order Management System) must
continuously match positions at the venue. Reconciliation runs: on every WebSocket
reconnect, at session start (fills while offline), and on a 5-minute heartbeat interval.
The reconciliation function compares OMS positions against `adapter.get_positions()`. Any
discrepancy alerts the human via the Nexus HITL channel. Discrepancies are never silently
reconciled by overwriting OMS state — they require human disposition.

**Multi-account routing (fund path).** When managing investor capital, a block trade (one
order for the combined position) is split across investor accounts post-fill. DataFlow's
multi-tenancy model — one position record per `tenant_id` — is the substrate. The execution
layer needs pro-rata allocation logic: if the block filled 90% of the target quantity,
each investor account receives 90% of their allocation. This is complex regulatory
territory (Form ADV allocation policies) and is architected now even though v1 is single-
account.

**IBKR vs Alpaca for the fund path.** Alpaca is the right entry point: free paper,
zero commission, instant setup. IBKR is the right endpoint: global access, portfolio
margin, FIX API for institutional throughput, prime brokerage relationships, compliance
reporting infrastructure. The adapter interface defined in Module 3 is what makes this
transition from Alpaca to IBKR a matter of implementing one new adapter, not rewriting
the strategy layer.

### Primary readings

- `workspaces/trade-maxxin/01-analysis/01-research/06-execution-brokerage.md` — §8
  (idempotency in full, partial fills, reconnect/reconciliation), §10 (Kailash PACT
  integration), §12 (regulatory and compliance considerations), §14 (recommended stack
  table).
- `workspaces/trade-maxxin/01-analysis/00-scoping.md` — D4 (autonomy ladder, fund/RIA
  path, PACT-heavy governance requirement).
- **External (verified):** NautilusTrader documentation at `nautilustrader.io/docs/latest/`
  — specifically the "Research-to-live parity" design principle and the event-driven
  fill model. This is the existence proof that paper-to-live parity is achievable.
- **External (inference):** SEC Form ADV Part 2A requirements (free at sec.gov) — this is
  the document an investment advisor files; understanding it concretely anchors the
  "fund-grade from day one" requirement.

### Build exercise

Implement a reconciliation function and a paper-order-with-audit-trail wrapper:

```python
import uuid
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Optional
import json

@dataclass
class AuditRecord:
    record_id: str = field(default_factory=lambda: str(uuid.uuid4()))
    timestamp_ns: int = field(default_factory=lambda: int(datetime.now(timezone.utc).timestamp() * 1e9))
    order_intent: dict = field(default_factory=dict)
    fill: Optional[dict] = None
    venue_raw_response: Optional[dict] = None
    llm_reasoning: str = ""
    human_approval: Optional[dict] = None

def record_to_pact_log(record: AuditRecord, log_path: str = "audit.jsonl"):
    """Append an immutable audit record to the PACT log."""
    with open(log_path, "a") as f:
        f.write(json.dumps({
            "record_id": record.record_id,
            "timestamp_ns": record.timestamp_ns,
            "order_intent": record.order_intent,
            "fill": record.fill,
            "venue_raw_response": record.venue_raw_response,
            "llm_reasoning": record.llm_reasoning,
            "human_approval": record.human_approval,
        }) + "\n")

def reconcile_positions(oms_positions: list[dict], venue_positions: list[dict]) -> list[dict]:
    """
    Compare OMS and venue positions. Return list of discrepancies.
    Each discrepancy: {symbol, oms_qty, venue_qty, delta}
    """
    venue_map = {p["symbol"]: p for p in venue_positions}
    discrepancies = []
    for oms_pos in oms_positions:
        sym = oms_pos["symbol"]
        venue_pos = venue_map.get(sym, {"qty": 0})
        delta = float(oms_pos["qty"]) - float(venue_pos.get("qty", 0))
        if abs(delta) > 1e-8:
            discrepancies.append({
                "symbol": sym,
                "oms_qty": oms_pos["qty"],
                "venue_qty": venue_pos.get("qty", 0),
                "delta": delta,
            })
    return discrepancies
```

Wire this with a live Alpaca paper account: fetch your open positions from Alpaca, construct
a mock OMS state with one incorrect quantity, run `reconcile_positions`, and verify the
discrepancy is detected. Write the audit record for a test order to `audit.jsonl` and
inspect the output.

### Mastery check

1. Your WebSocket to Bybit dropped at 11:45 pm and reconnected at 12:05 am. Two orders
   filled while you were offline. Describe the full reconciliation procedure.
2. The audit log captures the LLM reasoning summary on every `OrderIntent`. Why is this
   important for the fund/RIA path, specifically?
3. You transition from Alpaca paper to Alpaca live. What is the exact code change needed
   in the execution router? What does NOT change?
4. An investor allocates $50,000 to trade-maxxin. A block order for SPY fills at 95% of
   the target. The investor's allocation was $10,000. What is their allocated filled
   quantity, and what does the position record in DataFlow look like?

**Time estimate:** Fast: N/A. Deep: 5 h (includes building the reconciliation loop against
a live paper account with real WebSocket streams).

---

## Capstone — Wire a Paper-Trading Desk Across All Four Asset Classes

**Fast-track: YES (with Modules 1–3, 5; do a simplified version). Deep: Full.**

### Goal

Build a runnable `PaperTradingDesk` that:
1. Holds one position in each of the four asset classes simultaneously
2. Prints a unified portfolio view — position, unrealized P&L, financing cost — using
   the canonical domain types
3. Runs a 30-second market calendar check loop that prints "OPEN" or "CLOSED" per class
4. Cancels all open orders cleanly on shutdown

### Concretely

- **Crypto:** Open a BTC/USDT-PERP long on Bybit testnet via CCXT (0.001 BTC, limit order)
- **FX:** Open a EUR/USD long on OANDA practice (1,000 units, limit order at 5 pips below
  current mid-price)
- **Equities:** Open a 1-share SPY limit buy on Alpaca paper at $1 below current ask
- **ETFs:** Open a 1-share IBIT limit buy on Alpaca paper at $1 below current ask

After placing orders:
1. Poll until all four are in an open or filled state (max 60 s)
2. Fetch position snapshot from each venue
3. Construct a `Position` domain object for each
4. Print a unified portfolio table using your domain model from Module 3
5. Cancel any unfilled orders
6. Write one `AuditRecord` per order to `audit.jsonl`

### Success criteria

- All four API connections authenticate successfully
- At least one order reaches `OPEN` or `PARTIAL` status
- The unified portfolio table prints instrument IDs in `asset_class::symbol@venue` format
- `audit.jsonl` has one record per submitted order
- The market calendar loop correctly identifies crypto as always open, FX and equity
  as open/closed depending on when you run it

### Stretch goals (deep-path)

- Add a `MarketCalendar` gate that refuses to route equity orders outside NYSE hours
- Implement the reconciliation check: mock an OMS state with one wrong quantity,
  detect and print the discrepancy
- Add WebSocket streaming for one venue (Bybit or Alpaca) and print fill events in
  real time

**Time estimate:** Fast (simplified, Modules 1–3, 5 only): 3–4 h.
Deep (all 7 modules, full implementation): 5–7 h.

---

## Track Summary

| Module | Topic | Fast-track | Fast h | Deep h |
|--------|-------|-----------|--------|--------|
| 1 | Four asset classes | YES | 2.5 | 4 |
| 2 | Microstructure, fees, funding | YES | 2 | 3.5 |
| 3 | Unified abstraction (domain model) | YES | 2 | 4 |
| 4 | Broker/exchange APIs, wire-level | NO | — | 5 |
| 5 | Sessions, calendars, settlement, margin | YES | 2 | 3.5 |
| 6 | SOR, TCA, execution quality | NO | — | 4 |
| 7 | Reliability, audit trail, fund path | NO | — | 5 |
| Capstone | Full paper-trading desk | YES (simplified) | 3.5 | 6 |
| **Total** | | | **~14 h** | **~35 h** |

### Key leverage insight

The highest-leverage learning in this track is **Module 3 (the unified abstraction)**.
Everything else — the asset class quirks, the API calls, the calendar logic — feeds into
or plugs onto the domain model defined there. Once you can read and write `OrderIntent`
and `Fill` fluently, you can understand every other piece of the execution layer.

### What you are building

Every build exercise in this track is a real piece of trade-maxxin. By the end of the
fast track, you have:
- The core domain model (`Instrument`, `OrderIntent`, `Fill`, `Position`) in production-
  ready Python
- A `MarketCalendar` implementation covering all four asset classes
- Three live paper-trading API connections (Bybit testnet, OANDA practice, Alpaca paper)
- A unified portfolio view across four positions
- An append-only audit log in PACT format

These are not tutorial exercises — they are the execution layer scaffold you will extend
in every subsequent build phase.

---

*Track authored: 2026-06-25. Primary KB sources: `01-analysis/01-research/06-execution-brokerage.md`,
`01-analysis/01-research/11-asset-class-engines.md`, `01-analysis/01-research/02-information-sources.md`,
`01-analysis/00-scoping.md`. External resources verified as of June 2026 unless marked (inference).*
