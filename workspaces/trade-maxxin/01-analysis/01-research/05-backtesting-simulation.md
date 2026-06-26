# Backtesting & Simulation — trade-maxxin

**Research file** | Authored: 2026-06-25 | Status: Draft for `/analyze` phase

Grounds: `01-analysis/00-scoping.md` (LOCKED). The graduated-autonomy ladder (D4) depends
entirely on demonstrating proven edge before risking capital — this domain is the gate through
which every strategy must pass before live deployment.

**Criticality:** D4 is explicit: "each rung is earned by proven edge." Backtesting is not
infrastructure — it is the epistemological foundation of the entire system. A leaky backtesting
regime means every "proven" strategy is an artifact, not an edge.

---

## 0. The Fundamental Problem Statement

Backtesting is the discipline of asking: **would this strategy have worked in the past, given
only the information that was available at each moment in the past?**

That "given only" clause contains four interacting failure modes, each of which inflates
apparent performance:

1. **Lookahead bias** — the strategy uses data it could not have had at decision time
2. **Survivorship bias** — the universe of instruments is filtered to only those that survived
3. **Overfitting** — the strategy is optimized against the historical sample and does not
   generalize
4. **Transaction cost unrealism** — costs/slippage/impact are ignored or undermodeled

For trade-maxxin, a fifth failure mode is uniquely severe and must be treated as a first-class
concern:

5. **LLM hindsight leakage** — the LLM agent has absorbed post-hoc explanations of historical
   market events during pretraining, making its "analysis" of past periods contaminated by
   knowledge of outcomes

Each failure mode is addressed in dedicated sections below. The research then maps to the
Kailash substrate and defines the "proven edge" gate that must be cleared before any strategy
is authorized for live execution.

---

## 1. Engine Landscape — What Exists in 2026

The choice of backtesting engine is not cosmetic. The engine determines: fidelity of market
simulation, ability to handle multi-asset portfolios, ease of connecting to live trading, and
the severity of latent lookahead opportunities in the framework itself.

### 1.1 NautilusTrader

**Type:** Event-driven, Rust-native, production-grade. Python is the strategy control plane.

**What makes it distinctive:**
- Single codebase for backtesting and live trading — no "paper trading adapter" gap. The same
  `Strategy` class runs in backtesting, paper, and live modes with no code changes.
- Nanosecond-resolution timestamps. All data is stored and processed at `ts_event` /
  `ts_init` granularity. The framework enforces that strategies cannot access data with a
  `ts_init` in the future relative to the current simulation clock.
- True order book simulation at every data granularity: L3 (market-by-order), L2
  (market-by-price), L1 (quote ticks), trade ticks, and OHLCV bars. Critically, historical
  order book data is treated as **immutable** — fills do not modify the underlying book
  snapshot, sidestepping a common source of lookahead in simulators that mutate book state.
- Queue position tracking: when `queue_position=True`, the engine simulates where your limit
  order sits in the queue at each price level and decrements based on trade ticks, giving
  a realistic fill probability rather than immediate fill on touch.
- Perpetual futures funding settlement from `FundingRateUpdate` data — directly relevant for
  crypto strategies.
- June 2026: blockchain adapter added for BSC, Base, UniswapV3, PancakeSwapV3, Aerodrome
  Slipstream. DeFi data is now a first-class variant in the backtesting engine.
- Multi-asset, multi-venue: run a crypto strategy on Binance and an FX strategy on an ECN
  simultaneously in the same backtest with correct cross-venue position netting.

**Limitation:** No queue simulation within a price level (only total consumption at that level).
Fill probability on limit orders at the touch uses a `prob_fill_on_limit` heuristic. With
OHLCV bar data only, the high-low intraday ordering is unknown — `bar_adaptive_high_low_ordering`
improves accuracy to ~75-85% but is not a substitute for tick data.

**Verdict for trade-maxxin:** The primary backtesting engine. Aligns with the production
path — strategies live-trade using the same engine, eliminating the research-to-production gap.
Rust performance core means multi-asset simulations at scale are feasible.

**Verified:** [NautilusTrader GitHub](https://github.com/nautechsystems/nautilus_trader) |
[Backtesting docs](https://nautilustrader.io/docs/latest/concepts/backtesting/)

---

### 1.2 VectorBT Pro

**Type:** Vectorized (Numba-compiled), array-based, parameter grid optimization.

**What makes it distinctive:**
- Not event-driven — simulates entire time series as array operations. Trades off simulation
  fidelity for throughput: millions of parameter combinations testable in minutes via Numba JIT.
- Ray backend integration for cloud-scale hyperparameter search across cluster nodes.
- Portfolio optimization, pattern recognition, and 100+ analysis modules built in.
- The right tool for the **strategy discovery / signal research** phase: sweep across
  thresholds, lookback windows, and indicator combinations before committing to a single
  parameterization.

**Limitation:** The vectorized approach has inherent lookahead risk if signal construction is
not disciplined — Numba-compiled vectorized ops can silently use future values if array slicing
is careless. Not suitable as the final "truth" backtest, but invaluable for first-pass signal
triage.

**Verdict for trade-maxxin:** Research and signal-discovery tool. Use VectorBT Pro for initial
parameter sweeps; graduate surviving signals to NautilusTrader for event-driven fidelity testing.

**Verified:** [VectorBT PRO](https://vectorbt.pro/) |
[Performance features](https://vectorbt.pro/features/performance/)

---

### 1.3 QuantConnect LEAN

**Type:** Event-driven, C#/Python hybrid, cloud-native with on-premise option.

**What makes it distinctive:**
- 9 asset classes in a single unified portfolio model: equities, options, futures, futures
  options, index options, forex, crypto, CFDs, and indexes.
- 40+ data sources preformatted, point-in-time, and ready. Built-in survivorship-bias-free
  US equity datasets.
- Parameter sensitivity heatmaps: run thousands of full backtests across a parameter grid on
  scalable cloud compute, visualize sensitivity to avoid fragile parameterizations.
- Large live brokerage ecosystem: Interactive Brokers, Alpaca, Zerodha, Binance, Coinbase, etc.
- Multi-asset backtesting on portfolios of thousands of securities with realistic margin modeling.

**Limitation:** C#-native core means some Python integrations are via bridge, adding latency
relative to native Python frameworks. The cloud-first model has data and compute costs. Less
suitable for pure crypto intraday where tick-level fidelity is critical.

**Verdict for trade-maxxin:** Strong for equity/ETF/futures multi-asset portfolios and for
strategies requiring fundamental data (earnings, balance sheet). Use alongside NautilusTrader
for cross-asset coverage of equities/ETFs that LEAN handles well.

**Verified:** [LEAN Engine](https://www.lean.io/) |
[QuantConnect platform](https://www.quantconnect.com/)

---

### 1.4 Zipline-Reloaded

**Type:** Event-driven, equity-focused, research lineage.

**Current status:** Actively maintained by Stefan Jansen (author of "Machine Learning for
Algorithmic Trading"). Python >=3.10. Latest release July 2025. Survives as the primary
open-source equity research backtester in the Python ML community.

**What makes it distinctive:**
- Pipeline API: clean point-in-time signal construction that prevents lookahead by design —
  Pipeline evaluates factors at the market close of the prior period, accessible only the next
  morning.
- Native integration with Alphalens (factor analysis) and Pyfolio (portfolio analytics).
- Strong for US equity universe screening and systematic factor research.

**Limitation:** Primarily US equities. Crypto and FX require significant custom work. Less
performant than NautilusTrader or VectorBT for multi-asset/high-frequency scenarios.

**Verdict for trade-maxxin:** Useful for equities factor research (systematic long/short,
sector rotation) where the Pipeline API's built-in lookahead protection is valuable.

---

### 1.5 `bt` (Flexible Backtester)

**Type:** Tree-based portfolio construction and rebalancing engine.

**Niche:** ETF basket strategies, factor sleeves, systematic rotation, risk-parity allocation.
The `bt` library models strategy as a tree of nodes (select, weigh, allocate), making it
ideal for position-sizing and allocation problems rather than signal-entry timing.

**Verdict for trade-maxxin:** Use for the meta-allocator layer — allocating capital across
strategy sleeves — rather than for individual signal backtesting.

---

### 1.6 Engine Selection Matrix

| Engine | Best For | Fidelity | Speed | Multi-Asset | Live Path |
|---|---|---|---|---|---|
| NautilusTrader | Primary backtest, crypto/FX intraday | High (L3 OB) | High (Rust) | Yes | Yes (same code) |
| VectorBT Pro | Signal discovery, parameter sweep | Lower (vectorized) | Very High | Limited | No |
| LEAN | Equity/ETF/futures, fundamental data | High | Medium | Yes (9 classes) | Yes |
| Zipline-Reloaded | US equity factor research | Medium | Medium | No | Limited |
| bt | Portfolio allocation / meta-allocator | Low-Medium | High | Yes | No |

---

## 2. The Five Bias Categories — Deep Treatment

### 2.1 Lookahead Bias

**Definition:** A strategy uses data that was not available at the moment of decision.

**Sources in practice:**

*Data-level lookahead:*
- Using today's closing price to generate a signal, then filling the trade at today's close
  (the close is unknown until the bar closes — you cannot act on it at the close)
- Using point-in-time unavailable accounting data: earnings reported post-market, restatements,
  index reconstitutions announced after market close, S&P 500 inclusions applied retroactively
- Using bid-ask data timestamped at publication rather than first-availability (news vendors
  often timestamp when the story was published to their website, not when it hit the wire)
- Forward-filling NaN values with the next available observation

*Framework-level lookahead (subtle):*
- Bar timestamp misalignment: if an OHLCV bar's timestamp marks the bar open but the
  framework evaluates it at bar-open, the close price appears "immediately" — NautilusTrader's
  requirement that `ts_init` must represent the close time of the bar explicitly guards this
- Vectorized signal construction where `shift(1)` is missing: `pd.Series.rolling().mean()`
  evaluated without proper lagging uses the current period in the window
- Walk-forward optimization that uses future periods to select the best in-sample window

*API-level lookahead:*
- Calling `.resample('1D').last()` on tick data creates daily bars aligned at midnight but
  backtesting against a "day" that ends at midnight uses the last tick of the day — if
  trades execute against the midnight bar open, the actual trade could have been the midnight
  close

**Prevention protocol:**
1. Every data feed must carry two timestamps: `ts_event` (when the market event occurred) and
   `ts_init` (when the system first received it, including ingestion/processing latency)
2. Strategies subscribe only to `ts_init`-ordered data; they never access `ts_event` directly
3. Bar data: timestamp at bar close, never bar open
4. News/alternative data: timestamp at wire-receipt, add explicit embargo windows
5. Framework: use only NautilusTrader's event-driven architecture where the engine clock is
   the single source of truth

---

### 2.2 Survivorship Bias

**Definition:** Testing only on instruments that exist at the time of research, ignoring those
that were delisted, bankrupt, merged, or failed.

**Magnitude by asset class (verified empirical estimates):**

*Crypto:* Of ~24,000 tokens listed on CoinMarketCap since 2013, over 14,000 (~58%) have been
classified as dead. A strategy appearing to turn $10,000 into $280,000 might realistically
return $68,000 — approximately 200-400% return inflation. Dead tokens are not random: they
are systematically the worst performers. A cross-sectional momentum strategy that ranks today's
universe retroactively will exclude the worst losers from the loss side, massively inflating
apparent Sharpe.

*Equities:* Studies on emerging market small-caps (India's NIFTY Smallcap 250, 2016-2025)
show survivor-only backtesting overstates annual returns by ~4.94 percentage points and Sharpe
ratios by ~0.097 — more modest than crypto but material in aggregate.

*ETFs:* ETF closures are common (especially niche thematic ETFs). A thematic rotation strategy
that back-tests only surviving ETF tickers ignores the fact that the worst-performing ETFs
were closed, reducing the apparent failure rate of thematic strategies.

**Prevention protocol:**
1. **Crypto:** Use CoinMarketCap API's `status=active,inactive,untracked` parameter to retrieve
   all-ever-listed tokens. Retain delisted tokens in the universe until their final trading date.
   Filter the universe at each historical time step to include only tokens that were listed as
   of that date — do not include tokens that listed later.
2. **Equities:** Use point-in-time index constituents. For S&P 500 backtesting: use historical
   constituent lists (Compustat or SIX Financial for US, Refinitiv for international) — the
   current index is NOT a valid historical universe.
3. **ETFs:** Source historical ETF lists from providers that track fund launches and closures
   (ETFdb, Bloomberg). Apply constituent lists temporally.
4. **DataFlow enforcement:** In the Kailash DataFlow layer, universe queries must be
   parameterized by a `as_of_date` column — no query against an instrument universe is
   valid without a temporal filter. See Section 7 (Kailash mapping).

---

### 2.3 Overfitting and the Multiple Testing Problem

**The core problem:** If a researcher tests 200 parameter combinations and reports the best,
the probability of finding a spuriously profitable combination by chance is high — even if
the underlying strategy has no real edge. Bailey and López de Prado formalized this via
the Deflated Sharpe Ratio (DSR) and the Probability of Backtest Overfitting (PBO).

**The DSR:** Corrects the Sharpe Ratio for (a) the number of trials conducted during strategy
development (selection bias under multiple testing) and (b) non-normally distributed returns.
A strategy that shows a raw Sharpe of 1.5 but was selected from 100 tested variants may have
a DSR near zero — the Sharpe is entirely explained by the selection process.

**The PBO:** Uses the combinatorial purged cross-validation (CPCV) framework (De Prado 2018)
to estimate the probability that the selected strategy is a product of overfitting. A PBO > 0.5
means the strategy is more likely overfit than genuinely profitable out-of-sample.

**Walk-Forward Validation vs. CPCV:**

*Walk-forward (WF):* Split the time series into sequential in-sample (IS) and out-of-sample
(OOS) windows. Re-optimize on IS, evaluate on OOS, roll forward. Industry standard because
it preserves temporal ordering and mimics deployment. Problem: evaluates performance on a
single historical path, leading to high variance in the OOS estimate.

*Combinatorial Purged CV (CPCV):* Generates multiple combinations of training and test sets
from sequential data blocks, applying purging (remove training observations whose label
horizon overlaps the test period) and embargo (remove observations immediately after the test
period). Produces multiple backtest "paths," each simulating a plausible market scenario.
Recent analysis confirms CPCV produces lower PBO and superior DSR test statistics compared to
walk-forward, K-Fold, and purged K-Fold alternatives.

**Recommended validation stack for trade-maxxin:**

```
Level 1 — VectorBT Pro parameter sweep
  → Triage: eliminate clearly unprofitable parameterizations
  → Flag the best N survivors for deeper testing

Level 2 — Walk-Forward on NautilusTrader
  → Event-driven, realistic costs
  → Minimum 3 OOS windows; OOS must be contiguous, not cherry-picked

Level 3 — CPCV on NautilusTrader
  → Apply purging and embargo
  → Compute PBO, DSR
  → Reject if PBO > 0.25 or DSR < 1.0

Level 4 — Monte Carlo stress testing
  → See Section 3

Level 5 — Paper trading on live infrastructure
  → See Section 4
```

**Anti-overfitting disciplines:**
- Limit free parameters: prefer 2-3 parameters over 10. Each free parameter consumes in-sample
  degrees of freedom.
- Use the simplest model that explains the signal: a linear rule beat by a neural net only
  if the net survives hold-out. The net costs much more in degrees of freedom.
- Pre-register hypotheses: state what the signal tests before seeing the data. Post-hoc
  rationalization of profitable parameter combinations is the origin of most overfitting.
- Separate discovery, development, and final validation datasets: the final OOS period must
  never be touched during development. If it is ever looked at, it becomes contaminated.

---

### 2.4 Transaction Cost, Slippage, and Market Impact Modeling

**Why this matters more than it sounds:** Slippage can account for up to 40% of expected
returns in leveraged strategies. The difference between a 15% annual return and 9% annual
return is often entirely explained by realistic vs. optimistic cost modeling.

**Component breakdown:**

*Commissions/fees:*
- Exchange fees: maker/taker model (crypto) or flat per-share/per-contract (equities/futures)
- Brokerage commissions: near-zero for retail equities (Alpaca, IBKR Pro zero-commission),
  material for options and futures
- FX conversion costs: relevant when holding positions in non-base-currency instruments

*Bid-ask spread:*
- The half-spread is the minimum cost of a market order
- Spreads are not fixed: they widen in low-liquidity periods (off-hours crypto, pre-market
  equities, news events) and narrow in high-volume periods
- A fixed 0.1% slippage assumption is incorrect and systematically understates costs for
  smaller, less-liquid assets

*Market impact:*
- Your own order moves the market against you, especially for large orders relative to
  available liquidity
- For intraday strategies: temporary (linear in participation rate) and permanent (square-root
  model from Almgren-Chriss)
- For crypto: impact is asymmetric between exchanges; a large sell on a smaller exchange
  moves the price more than the same sell on Binance

*Execution timing slippage:*
- The price at signal generation vs. the price at order receipt vs. the fill price are all
  different. Each gap consumes edge.
- For intraday crypto at 1-minute frequency: assume 1-2 ticks of additional slippage per
  trade on top of the half-spread as a minimum conservative floor.

**Realistic cost model for trade-maxxin (by asset class):**

| Asset | Commission | Spread | Impact Model |
|---|---|---|---|
| Crypto (Binance) | 0.04% maker / 0.10% taker | 0.01-0.1% (varies) | Sqrt of order/ADV × volatility |
| FX (spot/CFD) | 0.5-2 pips spread | Bid-ask embedded | Linear for retail size |
| Equities | $0-0.005/share | 0.02-0.1% | Almgren-Chriss for >0.5% ADV |
| ETFs | $0 commission | 0.01-0.05% | Minimal for large ETFs |
| Futures | $0.5-2/contract | Tick size | Linear participation |

**NautilusTrader cost model:**
- `CommissionModel` per venue with maker/taker rates
- `SlippageModel` parameterized by spread and order size
- For advanced impact: implement `FillModel` override using the square-root market impact
  formula: `impact = σ × sqrt(Q/ADV)` where σ is realized volatility, Q is order quantity,
  ADV is average daily volume

---

### 2.5 Data Snooping and the "Galaxy-Brained" Strategy

A subtle form of overfitting specific to LLM-assisted strategy development: the LLM helps
craft a hypothesis that sounds intellectually coherent, but is actually a post-hoc
rationalization of a pattern found in the data. The narrative makes the strategy seem
"discovered" when it was actually "data-mined."

**Guard against this by:**
- Requiring that every strategy hypothesis be stated as a falsifiable claim *before* examining
  the in-sample data
- Using the classical signal discovery framework: literature basis → theoretical mechanism →
  empirical test (NOT: observed pattern → theoretical rationalization → test)
- Treating the LLM as a hypothesis generator that must be challenged by classical statistical
  testing — not as an authority on whether the pattern is real

---

## 3. Monte Carlo Simulation — Robustness Testing

After a strategy survives walk-forward and CPCV, Monte Carlo simulation stress-tests the
performance distribution under synthetic scenarios, answering: "If the historical path had
been slightly different, would this strategy still work?"

### 3.1 Monte Carlo Methods

**Trade resampling (bootstrap with replacement):**
- Draw N trades from the historical trade log with replacement, generating a synthetic
  equity curve. Repeat 1,000-10,000 times.
- Output: distribution of ending wealth, maximum drawdown, Sharpe, and ruin probability.
- Preserves the marginal distribution of individual trade P&Ls but breaks their autocorrelation.

**Block bootstrap:**
- Draw blocks of consecutive trades (block length 5-20 trades) with replacement.
- Preserves short-term autocorrelation and volatility clustering within blocks.
- More appropriate than IID bootstrap when trades exhibit clustering (e.g., trend strategies
  during strong trending periods have correlated wins).

**Parameter perturbation:**
- Perturb the strategy's key parameters by ±5-15% from the optimal and re-run.
- A robust strategy produces similar Sharpe across a neighborhood of parameters. A fragile
  strategy has a sharp peak in the optimization landscape — it will not survive in live trading
  where parameters drift.

**Noise injection / timing randomization:**
- Shift entry and exit timing by ±1-3 bars randomly.
- A strategy robust to entry timing imprecision is much more likely to survive in live trading
  where exact fills are uncertain.

**Regime-aware Monte Carlo (2025-2026 practice):**
- Segment historical data by market regime (trend, mean-reversion, high-vol, low-vol).
- Draw synthetic paths that mix regime blocks in random order.
- Ensures the strategy is not accidentally calibrated to a specific regime sequence.

**2026 industry standard:** Minimum 1,000 paths for statistical stability; 5,000-10,000 for
reporting. A strategy whose 5th-percentile equity curve is still above the risk-free rate is
considered Monte Carlo robust.

### 3.2 Monte Carlo Pass Criteria for trade-maxxin

Before a strategy is promoted to paper trading:

```
Required Monte Carlo outputs (minimum 5,000 paths):
  - 5th-percentile Sharpe Ratio > 0.5
  - 5th-percentile Maximum Drawdown < position-tier drawdown limit
  - Probability of ruin (total loss > 30%) < 0.01
  - 50th-percentile Sharpe matches walk-forward estimate (no structural bias)
  - Sharpe stable across ±10% parameter perturbation (|ΔSHARPE| < 0.3)
```

---

## 4. The Proven Edge Gate — Paper Trading to Live Ladder

This section operationalizes D4: "each rung is earned by proven edge."

### 4.1 The Ladder

```
Rung 0: Hypothesis
  → Strategy hypothesis stated, mechanism explained, null hypothesis defined
  → In-sample dataset locked; no peeking

Rung 1: In-Sample Development (IS)
  → VectorBT Pro parameter sweep on IS data only
  → Walk-forward cross-validation within IS
  → DSR computed; PBO computed
  → Gate: DSR > 1.0, PBO < 0.25

Rung 2: Out-of-Sample Validation (OOS)
  → NautilusTrader event-driven backtest on hold-out OOS period
  → Realistic cost model applied
  → Monte Carlo robustness (5,000 paths)
  → Gate: OOS Sharpe > 0.8, Max Drawdown < threshold, Monte Carlo 5th-%ile criteria pass
  → The OOS period is never revisited after this point

Rung 3: Paper Trading (Live Infrastructure)
  → Strategy runs on live market data, no real capital
  → All execution infrastructure is live: order routing, risk checks, position tracking
  → Monitor: real vs. simulated fill quality (slippage delta), latency budget,
    signal-to-execution lag, any infrastructure failure modes
  → Minimum duration: 3 months or 200 completed trades, whichever is longer
  → Gate: Live Sharpe (annualized from paper trades) > 0.5, slippage within 20% of
    backtest cost model assumptions, zero infrastructure failures causing missed signals

Rung 4: Bounded Live (Small Size)
  → Capital deployed: minimum viable size (e.g., $5,000-$25,000)
  → Hard daily loss limit: 2% of deployed capital
  → Hard position limit: no single position > 20% of deployed capital
  → Performance review at 90 days: must show live vs. paper parity within 15% Sharpe delta
  → Gate: 90-day live Sharpe > 0.6, drawdown within 110% of backtest max drawdown

Rung 5: Full Position / Meta-Allocator Integration
  → Strategy receives meta-allocator capital based on Sharpe / correlation contribution
  → PACT governance: autonomy ladder, daily limit override by human required above threshold
  → Ongoing monitoring: Sharpe decay detection, regime change alerts (see Section 6)
```

### 4.2 Why Paper Trading Is Not Optional

The most dangerous gap in quant trading is the **simulation-to-live performance gap**. Even
after a clean OOS backtest, live trading introduces:

1. **Fill timing slippage:** The signal fires at T, the order arrives at the exchange at T+Δ
   (network latency), and fills at T+2Δ (matching engine latency). The backtest assumed
   T-fill.
2. **Partial fills:** Large orders against thin order books fill partially, then the remaining
   quantity sits as a live order while the price moves.
3. **Exchange API unreliability:** Rate limits, order rejections, partial acknowledgment
   windows. In crypto: exchange downtime during high-volatility periods — exactly when the
   strategy wants to trade.
4. **Funding rate dynamics (crypto perps):** Funding rates during strong trends can be 0.3%
   per 8 hours (100%+ annualized). Backtests not explicitly modeling point-in-time funding
   rates dramatically overstate long perpetual returns.
5. **Price impact of concurrent positions:** When the meta-allocator runs 10 strategies
   simultaneously, some strategies will be trading correlated instruments simultaneously —
   price impact aggregates in a way individual strategy backtests cannot capture.

**Paper trading must run on the same infrastructure as live trading.** Connecting to the same
exchange WebSocket feeds, using the same order management system, and simulating fills against
live order books (rather than against historical reconstructed books) catches these gaps.

NautilusTrader's paper trading mode maintains this property — the strategy code is unchanged,
only the `TradingNode` configuration switches from `BacktestNode` to live paper mode.

---

## 5. The LLM Hindsight Leakage Problem

This section addresses the most critical and novel backtesting challenge for trade-maxxin.

### 5.1 The Problem Defined

**Pretrained LLMs contain post-hoc knowledge of historical market events.**

When a strategy asks a GPT-4-class model to analyze "what drove the Bitcoin rally in November
2021?" the model does not reason from contemporaneous data — it has absorbed thousands of
retrospective articles explaining why BTC rose (ETF anticipation narratives, leverage cascade
mechanics, Grayscale dynamics, etc.). These explanations were written after the fact and
reflect the market outcome.

This creates a fundamental problem: **if the LLM agent is asked to make a trading decision
about a historical period, it can "infer" the outcome from its training data, even when
constrained to use only contemporaneous information.**

This is not mere data leakage — it operates through the LLM's parametric memory rather than
verbatim verbatim memorization, making it very difficult to detect and essentially impossible
to fully eliminate from pretrained models.

### 5.2 The Research Evidence

**"Profit Mirage" (2025):** Representative LLM-based financial trading systems report
double- or triple-digit annualized returns in backtests spanning U.S., Hong Kong, and A-share
markets. When tested on dates strictly after the model's knowledge cutoff, returns collapse
to statistically zero. The culprit: LLMs trained on web-scale corpora containing post-hoc
explanations of price movements have learned that prices already moved, not why they move.

[Verified: arxiv.org/abs/2510.07920 — "Profit Mirage: Revisiting Information Leakage in
LLM-based Financial Agents"]

**"All Leaks Count, Some Count More" (2026):** Northwestern University / Bridgewater AIA Labs
research identifies three types of temporal claims in LLM trading rationales:
- **Outcome claims (A4):** Directly state the prediction target — always leaked
- **Consequential claims (A5):** Reference post-event developments — always leaked
- **Temporally verifiable claims (A1-A3):** Require external verification to determine
  knowability date — sometimes leaked

The key insight: leaked claims vary in their decision-critical influence. A leaked peripheral
claim may have low Shapley value (low effect on the prediction), while a leaked core claim
may have high Shapley value. The Shapley-weighted Decision-Critical Leakage Rate (Shapley-DCLR)
is the meaningful metric: not "how many claims are leaked" but "how much of the
decision-driving reasoning derives from leaked information."

**Prompt-based temporal guidance is insufficient:** Telling the LLM "pretend it is March 2020
and you do not know what happened after" does not prevent leakage. LLMs cannot reliably
self-assess the temporal validity of their own knowledge. The 2026 research shows
prompt-based guidance reduces decision-critical leakage by only 25-30%, while the TimeSPEC
framework (external verification of every claim) reduces it by 75-99%.

[Verified: arxiv.org/html/2602.17234v1 — "All Leaks Count, Some Count More"]

### 5.3 Taxonomy of Leakage Vectors for LLM Agents

**Vector 1: Training data contamination**
The LLM's weights contain direct knowledge of what happened. Effect: the model can make
accurate-seeming predictions about periods before its knowledge cutoff even with no
contemporaneous data. This is structural and irreducible.

**Mitigation:** Test only on periods strictly after the model's knowledge cutoff (+ 6 months
buffer for lagged financial commentary absorption). For a model with a cutoff of December 2024,
no backtesting on pre-January 2025 data is valid for LLM components.

**Vector 2: Non-point-in-time news ingestion**
Historical news datasets often include retroactive corrections, updated sentiment scores
recalculated with knowledge of outcomes, or documents that were timestamped at publication
but actually reference earlier events.

**Mitigation:** News must be retrieved via point-in-time-correct pipelines. Embed the
publication timestamp AND the wire-receipt timestamp in the database. For backtesting, apply
the wire-receipt timestamp with an explicit ingestion-lag buffer (typically 5-30 minutes
depending on the news source).

**Vector 3: Post-hoc financial commentary absorption**
Earnings call transcripts, analyst reports, and market commentary describing why prices moved
are post-hoc by construction. If these appear in the LLM's training data or in the RAG
context used during backtesting, they carry leakage.

**Mitigation:** In RAG pipelines used during historical simulation, filter retrieved documents
by strict temporal cutoff: retrieve only documents published before the decision timestamp.
Use document creation date (as recorded in the document store's metadata), not retrieval date.

**Vector 4: Index/factor reconstitution leakage**
LLMs know which companies are in the S&P 500, which sectors are represented, and which ETFs
hold which positions. For a backtest of a strategy that trades based on "the current S&P 500
composition," the LLM knows the future membership.

**Mitigation:** Use point-in-time index constituent databases. Never ask the LLM to recall
index compositions for historical periods — always feed contemporaneous constituent lists
from the DataFlow layer.

**Vector 5: Financial event outcome recall**
"Should I go long Bitcoin before the halving in May 2020?" — the LLM knows the Bitcoin price
rose 400%+ in the year following the May 2020 halving. Any backtesting of halvings, major
Fed decisions, earnings surprises, or regulatory announcements against periods pre-knowledge-cutoff
will be contaminated.

**Mitigation:** Cannot be fully mitigated for pre-cutoff periods. Must test on post-cutoff data only.

### 5.4 The Frozen-Knowledge Evaluation Protocol

For trade-maxxin, the following protocol enforces point-in-time integrity for LLM components:

```
1. DEFINE THE KNOWLEDGE BOUNDARY
   - Record the knowledge cutoff date of every LLM model used
   - Establish a 6-month post-cutoff buffer (financial commentary about events takes
     months to fully propagate into training corpora)
   - Example: GPT-4o knowledge cutoff April 2024 → valid backtest start: November 2024

2. SEPARATE LLM-COMPONENT TESTING FROM CLASSICAL-COMPONENT TESTING
   - Classical signals (price momentum, volatility, order flow): test on full history
   - LLM-driven signals (news sentiment, hypothesis generation, regime classification):
     test only on post-cutoff periods

3. ENFORCE POINT-IN-TIME RAG
   - Every RAG retrieval during historical simulation must filter by document_date < current_sim_date
   - Use DataFlow's temporal filter (as_of_date parameter) for all document store queries
   - Log every document retrieved with its publication timestamp for audit

4. IMPLEMENT THE CLAIM EXTRACTION AUDIT
   - When LLM agents produce rationales during backtesting, extract and timestamp each claim
   - Apply the leakage taxonomy: outcome claims and consequential claims are automatically flagged
   - Compute Shapley-DCLR for each decision period
   - Flag any backtest period where Shapley-DCLR > 0.3 as potentially contaminated

5. TEST AGAINST RANDOM-KNOWLEDGE-CUTOFF CONTROL
   - Take the same LLM agent and test it on random dates where it should have "no advantage"
     (random dates before any significant event, no news, flat market)
   - If the agent performs above chance on these control dates, the model has residual
     leakage through its parametric memory

6. FREEZE-AND-COMPARE EVALUATION
   - Run the same backtest with the LLM component's system prompt instructed to reason only
     from provided contemporaneous data (freezing its knowledge)
   - Run again without the freeze constraint
   - If performance differs materially, the delta is the leakage contribution
```

### 5.5 The Practical Implication for trade-maxxin Architecture

The LLM hindsight leakage problem has a direct architectural implication: **LLM agents cannot
have their performance validated on historical periods before their knowledge cutoff.** This
means:

1. **The LLM component of every strategy must be treated as a "new system" from the model's
   knowledge cutoff.** Historical performance figures mixing pre- and post-cutoff periods are
   invalid.

2. **LLM-driven strategies need shorter backtests but stronger live validation.** A 6-month
   live paper trading period on a post-cutoff LLM strategy is more meaningful than 5 years
   of contaminated historical simulation.

3. **Classical signals and LLM overlays must be benchmarked separately.** The classical signal
   has a valid multi-year backtest. The LLM's contribution (veto, sizing, regime classification)
   is validated on the shorter post-cutoff window.

4. **Model version control matters.** When the LLM is upgraded (new training cutoff, new
   fine-tuning), the knowledge boundary shifts. The backtesting engine must record model
   version and cutoff date as a parameter of every strategy run.

---

## 6. Ongoing Monitoring — After the Backtest

A strategy that passed backtesting and paper trading can still decay in live trading. Monitoring
must detect decay before it consumes capital.

### 6.1 Sharpe Decay Detection

Track rolling Sharpe (20-trade window) against the backtest Sharpe. Flag when rolling Sharpe
drops to 50% of backtest Sharpe. Possible causes: regime change, signal crowding, market
microstructure shift, or strategy specification error that was masked in the backtest.

**Response:** Reduce position size by 50%. Alert human-in-the-loop. Do not terminate
automatically unless daily loss limit is triggered.

### 6.2 Market Regime Change Detection

LLM agents should perform ongoing regime classification (trend/mean-reversion/crisis/range).
Strategies are calibrated to specific regime types. When the regime shifts (HMM change-point
detection on returns, or LLM narrative classification of regime), the classical signal
calibration may be stale.

**Response:** Suspend strategies that are regime-specific until recalibration completes.
Activate regime-appropriate strategies from the meta-allocator's portfolio.

### 6.3 Fill Quality Monitoring

Track the distribution of fill prices vs. mid-quote at signal time. Maintain a rolling median
slippage per venue per instrument per order type. Alert if slippage exceeds 150% of backtest
model assumption.

**Response:** If slippage has structurally increased (not just volatility-driven), the effective
cost model has changed. Revalidate the strategy's expected net-of-cost return.

### 6.4 Correlation Drift

Track the realized correlation of returns across strategy portfolio. Strategies that were
uncorrelated in backtesting may become correlated in live trading (e.g., multiple strategies
all long crypto momentum during a bull market, correlated drawdown during a crash).

**Response:** Meta-allocator should track portfolio-level correlation in real time and reduce
exposure to correlated strategy clusters when correlation spikes above threshold (e.g., 0.7).

---

## 7. Kailash Substrate Mapping

### 7.1 DataFlow — Point-in-Time Enforcement

DataFlow is the mandatory layer for all data access in backtesting. Its multi-tenancy model
and temporal join capabilities are directly applicable to preventing lookahead.

**Point-in-time query pattern:**
Every query against market data, fundamentals, or news must include an `as_of_date` parameter.
The DataFlow layer enforces that no query returns data with an effective date after `as_of_date`.

This applies to:
- Universe construction: "which instruments existed as of date X?"
- Fundamentals: "what was the earnings data as of date X?" (excludes restatements published after X)
- Index constituents: "which stocks were in the S&P 500 as of date X?"
- News corpus: "what documents were published before date X?"

DataFlow's temporal join capability enables "as-of" joins across multiple datasets with
different update cadences — critical for combining price data (continuous) with fundamental
data (quarterly) and news (irregular) without lookahead.

**Multi-tenancy:** The same DataFlow models support personal backtesting (single user), and
the architecture is already fund-grade for multi-tenant use when productizing. Strategy
performance isolation, per-user universe definitions, and per-portfolio capital accounting
are all first-class DataFlow concerns.

### 7.2 Core SDK — Backtesting Workflow Orchestration

The Kailash Core SDK's workflow engine orchestrates the multi-phase validation pipeline:

```python
# Inference (not code to ship): the validation pipeline as a Core SDK workflow

# Phase 1: Signal Discovery
workflow.add_node("VectorBTSweep", "param_sweep", {
    "strategy_class": "MomentumStrategy",
    "param_grid": {...},
    "data_source": "historical_bars"
})

# Phase 2: Walk-Forward + CPCV
workflow.add_node("NautilusBacktest", "walk_forward", {
    "n_splits": 10,
    "purge_gap": "5d",
    "embargo_gap": "2d"
})

# Phase 3: Monte Carlo
workflow.add_node("MonteCarloStress", "mc_stress", {
    "n_paths": 5000,
    "method": "block_bootstrap"
})

# Phase 4: Gate Check
workflow.add_node("PromotionGate", "promotion_gate", {
    "min_dsr": 1.0,
    "max_pbo": 0.25,
    "mc_5th_percentile_sharpe": 0.5
})
```

Each stage is a Kailash node; the workflow is composable and reusable across strategies.

### 7.3 Kaizen — LLM Agent Backtesting Discipline

Kaizen agents operating in historical simulation mode must:
- Receive only DataFlow-sourced contemporaneous data (no parametric recall)
- Log every retrieval with source timestamp for audit
- Tag every response with the model version and knowledge cutoff date
- Support claim extraction for Shapley-DCLR audit (Section 5.4)

The Kaizen RAG pipeline must implement temporal document filtering as a hard constraint at
the retrieval layer, not as an instruction to the LLM. LLMs cannot self-police; the retrieval
filter must be programmatic.

### 7.4 Nexus — HITL Approval at Every Ladder Rung

PACT governs the graduated-autonomy ladder. Nexus provides the human-in-the-loop channel
for gate approvals. At each rung transition:

- Rung 1 → 2: Backtest results posted to HITL channel; human reviews DSR/PBO/Sharpe; approves/rejects
- Rung 2 → 3: OOS summary posted; human authorizes paper trading
- Rung 3 → 4: Paper trading report with fill quality analysis; human sets initial capital limit
- Rung 4 → 5: 90-day live report; human approves meta-allocator integration

The Nexus "discuss with me" channel supports the human asking questions about the backtest
results before approving — the LLM orchestrator answers questions from the backtest data,
not from memory.

### 7.5 PACT — Autonomy Boundary Governance

PACT is the governance layer for the autonomy ladder itself. It records:
- Which strategies are authorized for which rung of autonomy
- What the hard position and loss limits are per strategy
- Who approved each ladder promotion and when
- The audit trail required for the eventual fund/RIA path (D4's compliance requirement)

This is not an afterthought — PACT's immutable audit trail of every strategy authorization
is what makes the "manage others' capital" endpoint of D4 legally viable.

---

## 8. Open Questions and Research Gaps

The following questions require further investigation or are outstanding gaps as of 2026-06-25:

1. **Frozen-knowledge evaluation tooling:** The TimeSPEC architecture (claim verification via
   external search) is described in the research literature but has no production-ready open-source
   implementation as of this writing. Build vs. buy decision needed at `/implement` phase.
   [Inference — no verified production tool found; marked as gap]

2. **Crypto delisted-token data sources:** CoinMarketCap API provides "dead" token lists but
   historical price data for delisted tokens is often incomplete or unavailable below certain
   market cap thresholds. Alternative: Kaiko, CoinAPI for institutional-grade survivorship-free
   crypto data. Pricing verification needed.
   [Inference — data availability for micro-cap delisted tokens unconfirmed; verify at data acquisition phase]

3. **Multi-strategy impact aggregation:** When 10+ strategies run simultaneously in the
   meta-allocator, their individual backtests understate portfolio-level market impact. A
   combined portfolio backtest is needed but requires significant additional infrastructure.
   [Inference — magnitude of impact aggregation effect at trade-maxxin's initial scale is unknown; likely small at personal-account scale but must be modeled as AUM grows]

4. **LLM model versioning and cutoff tracking:** When Anthropic releases a new model version,
   the knowledge cutoff shifts. The backtesting system must track which model version was
   used for each strategy run and flag when model upgrades may invalidate prior validation
   results. Implementation pattern for this is not yet defined.
   [Inference — architectural requirement identified; implementation needed at `/implement` phase]

5. **Regime-aware Monte Carlo library:** Most open-source Monte Carlo tools use IID bootstrap
   without regime awareness. The regime-aware variant (2025-2026 practice from StrategyQuant)
   may require a custom implementation on top of NautilusTrader.
   [Inference — no verified open-source Python implementation found; likely a custom build]

---

## 9. Key Conclusions

1. **NautilusTrader is the primary backtesting engine** — event-driven, Rust-native, same code
   path to live, nanosecond resolution. VectorBT Pro for parameter discovery; LEAN for
   equity/ETF fundamental strategies.

2. **The five bias categories must be systematically blocked at the framework level**, not
   addressed by developer discipline. DataFlow's `as_of_date` temporal enforcement is the
   structural defense against lookahead at the data layer. NautilusTrader's `ts_init`-ordered
   event clock enforces it at the simulation layer.

3. **CPCV + DSR + PBO is the validation standard**, not walk-forward alone. Minimum: DSR > 1.0,
   PBO < 0.25, Monte Carlo 5th-percentile Sharpe > 0.5.

4. **LLM hindsight leakage is a first-class problem** that invalidates any LLM-strategy backtest
   on pre-knowledge-cutoff periods. The practical response: test classical signals on full
   history; test LLM contribution on post-cutoff periods only; use claim extraction and
   Shapley-DCLR to quantify contamination in any post-cutoff test.

5. **Paper trading is not a formality** — it is where the backtest-to-live gap is measured and
   where infrastructure failure modes surface. Minimum 3 months / 200 trades before any real
   capital is deployed.

6. **The proven-edge gate is the enforcement mechanism for D4's graduated autonomy.** No
   strategy skips rungs. Every rung has objective measurable criteria. PACT records every
   promotion for audit.

---

## Sources

**Frameworks:**
- [NautilusTrader GitHub](https://github.com/nautechsystems/nautilus_trader)
- [NautilusTrader Backtesting Documentation](https://nautilustrader.io/docs/latest/concepts/backtesting/)
- [VectorBT PRO](https://vectorbt.pro/)
- [VectorBT PRO Performance Features](https://vectorbt.pro/features/performance/)
- [QuantConnect LEAN Engine](https://www.lean.io/)
- [Zipline-Reloaded (Stefan Jansen)](https://github.com/stefan-jansen/zipline-reloaded)

**LLM Leakage Research:**
- [Profit Mirage: Revisiting Information Leakage in LLM-based Financial Agents (arXiv:2510.07920)](https://arxiv.org/abs/2510.07920)
- [All Leaks Count, Some Count More: Interpretable Temporal Contamination Detection (arXiv:2602.17234)](https://arxiv.org/html/2602.17234v1)
- [Look-Ahead Bias Standardized Benchmark (arXiv:2601.13770)](https://arxiv.org/pdf/2601.13770)
- [Agentic Trading: When LLM Agents Meet Financial Markets (arXiv:2605.19337)](https://arxiv.org/html/2605.19337v1)

**Validation Methodology:**
- [Purged Cross-Validation — Wikipedia](https://en.wikipedia.org/wiki/Purged_cross-validation)
- [CPCV vs. Traditional Backtesting — InsightBig](https://www.insightbig.com/post/traditional-backtesting-is-outdated-use-cpcv-instead)
- [Backtest Overfitting Comparison — ScienceDirect](https://www.sciencedirect.com/science/article/abs/pii/S0950705124011110)
- [The Deflated Sharpe Ratio — Bailey & López de Prado](https://www.davidhbailey.com/dhbpapers/deflated-sharpe.pdf)

**Survivorship Bias:**
- [Survivorship Bias in Crypto Backtesting — StratBase.ai](https://stratbase.ai/en/blog/survivorship-bias-crypto)
- [CoinAPI Blog: Eliminating Survivorship Bias in Crypto](https://www.coinapi.io/blog/how-to-eliminate-survivorship-bias-in-crypto-backtesting)

**Transaction Costs:**
- [Backtesting Series: Transaction Cost Modelling — BSIC](https://bsic.it/backtesting-series-episode-5-transaction-cost-modelling/)
- [Realistic Backtesting Methodology — Hyper-Quant](https://www.hyper-quant.tech/research/realistic-backtesting-methodology)
