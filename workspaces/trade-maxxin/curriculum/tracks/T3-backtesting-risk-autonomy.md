# Track T3 — Backtesting, Risk & the Autonomy Ladder

**The "not-losing-money" track. Gates every later live-trading rung.**

---

## Track Overview

This track teaches the three disciplines that separate a system with genuine, proven edge from
one that merely looks good on paper:

1. **Leakage-free backtesting** — rigorous historical validation that cannot be fooled by
   hindsight, including the novel challenge of LLM agents that have absorbed outcome knowledge
   during pretraining.
2. **Risk management** — the deterministic classical-AI layer that sits between every LLM
   proposal and actual execution, enforcing hard limits that no agent can override.
3. **The graduated-autonomy ladder** — how trust in a system is earned incrementally, rung by
   rung, with objective criteria at every gate.

No strategy reaches live capital without clearing all three.

---

## Prerequisites

Before starting this track you need:

- **Python fluency** — comfortable reading and writing Python classes, decorators, async code.
- **Basic statistics** — mean, variance, standard deviation, correlation, p-values. High-school
  level is fine; graduate-level is not required at the start.
- **Pandas / NumPy basics** — loading data frames, slicing, rolling windows.
- **Git basics** — branch, commit, push, PR.
- **T1 (Foundation)** — or equivalent: you understand the trade-maxxin architecture, what
  Kailash Core SDK does, and how LLM agents and classical AI are split across two planes.

You do NOT need prior quant finance experience. This track builds that knowledge from the
ground up, in the specific context of building trade-maxxin.

---

## Module Map

| # | Module | Track tag | Est. (fast) | Est. (deep) |
|---|--------|-----------|-------------|-------------|
| M1 | The Five Bias Categories | FAST-TRACK CORE | 3 h | 6 h |
| M2 | Engine Landscape — NautilusTrader & Friends | FAST-TRACK CORE | 3 h | 6 h |
| M3 | Walk-Forward Validation & CPCV | FAST-TRACK CORE | 4 h | 8 h |
| M4 | LLM Hindsight Leakage — the Novel Problem | FAST-TRACK CORE | 3 h | 7 h |
| M5 | Transaction Costs & Slippage Modeling | FAST-TRACK CORE | 2 h | 5 h |
| M6 | The Two-Plane Architecture: Risk Gate Design | FAST-TRACK CORE | 4 h | 8 h |
| M7 | Position Sizing: Kelly, Vol-Targeting, Risk Parity | FAST-TRACK CORE | 4 h | 8 h |
| M8 | Portfolio Risk: VaR, CVaR, Drawdown, Circuit Breakers | FAST-TRACK CORE | 3 h | 7 h |
| M9 | Kill Switches — Architecture & Testing | FAST-TRACK CORE | 2 h | 5 h |
| M10 | The Proven-Edge Gate: Paper to Live Ladder | FAST-TRACK CORE | 3 h | 6 h |
| M11 | PACT Governance — Autonomy Envelopes | DEEP SET | 3 h | 8 h |
| M12 | Monte Carlo Robustness Testing | DEEP SET | 3 h | 7 h |
| M13 | Asset-Class-Specific Risk (Crypto / FX / Equities / ETFs) | DEEP SET | 4 h | 9 h |
| M14 | Post-Trade Monitoring & Strategy Decay Detection | DEEP SET | 3 h | 7 h |
| — | **Track Capstone** | — | 8 h | 16 h |

**Fast-track minimum (M1–M10 + Capstone):** ~39 h → approximately 1 focused week.
**Full deep set (all modules + Capstone):** ~95 h → 2–3 weeks.

---

## Modules

---

### M1 — The Five Bias Categories

**Leverage rank: 1** (if you understand only one module, make it this one)

#### Learning Objectives

After this module you can:
- Name and define the five bias categories that inflate apparent backtest performance.
- Recognize each bias in a strategy description or code snippet before running any test.
- Apply the prevention protocol for each bias at the data and framework level.
- Explain why LLM hindsight leakage is qualitatively different from the classic four and
  requires a separate mitigation approach (covered in depth in M4).

#### Core Concepts (the 20%)

1. **Lookahead bias** — using data not available at decision time. Two forms: data-level
   (using tomorrow's close to generate today's signal) and framework-level (bar timestamps
   that silently make the close available at bar open). Prevention: every data feed carries
   two timestamps — `ts_event` (when the market event happened) and `ts_init` (when the
   system first received it). Strategies may only act on `ts_init`-ordered data.

2. **Survivorship bias** — testing only on instruments that survived. Crypto: ~58% of ever-
   listed tokens are dead; a strategy that ignores them overstates returns by 200–400%.
   Equities: testing on the current S&P 500 composition ignores past deletions. Prevention:
   point-in-time universe construction using `as_of_date` temporal filters on every universe
   query.

3. **Overfitting / multiple testing** — the best of 200 tested parameter combinations looks
   good by chance. The Deflated Sharpe Ratio (DSR) and Probability of Backtest Overfitting
   (PBO) quantify this mathematically. Prevention: pre-register hypotheses before seeing data;
   limit free parameters; use CPCV (covered in M3).

4. **Transaction cost unrealism** — ignoring commissions, bid-ask spreads, and market impact.
   Slippage alone can account for 40% of expected returns in leveraged strategies. Prevention:
   asset-class-specific cost models (covered in M5).

5. **LLM hindsight leakage** — LLMs absorbed post-hoc explanations of historical events
   during pretraining. When asked to analyze "the BTC rally of November 2021," the model
   already knows the outcome. Prevention: see M4. Introduced here so you know it exists.

#### Primary Readings

- `workspaces/trade-maxxin/01-analysis/01-research/05-backtesting-simulation.md` —
  sections 0, 1.1–1.6, 2.1–2.4, 2.5 (read all of section 2 carefully)
- `workspaces/trade-maxxin/01-analysis/01-research/07-risk-autonomy-safety.md` —
  section 1 (framing) and 7.1 Rung 0 (how backtesting gates the ladder)
- **External — read in full:**
  - Bailey & López de Prado, "The Deflated Sharpe Ratio" (free PDF):
    https://www.davidhbailey.com/dhbpapers/deflated-sharpe.pdf
    Focus: pages 1–8 (the key formulas and intuition). Skip the appendices on first pass.
  - "Traditional Backtesting Is Outdated — Use CPCV Instead" (InsightBig blog):
    https://www.insightbig.com/post/traditional-backtesting-is-outdated-use-cpcv-instead
    (~15 min read; builds intuition for M3)

#### Hands-On Build Exercise

**Bias Audit of a Naive Backtest**

Write a simple momentum strategy in pandas (buy the top 3 assets by 20-day return, hold 1
week, rebalance). Run it on crypto data from CoinGecko (use only tokens listed in the top 200
today). Compute the Sharpe ratio.

Then:
1. Add survivorship-bias correction: pull a historical universe that includes delisted tokens.
   Observe how the Sharpe changes.
2. Find one explicit lookahead bug in your own code (hint: are you using `shift(1)` before
   taking a signal?). Fix it. Observe how the Sharpe changes.
3. Write a comment block at the top of the file listing all five bias categories and whether
   each has been addressed in your implementation.

This is not a trade-maxxin production component — it is a learning exercise. But the lessons
you learn debugging it are the exact discipline you will apply in M2–M5 when building the
real backtesting pipeline.

**Expected outcome:** A markdown note with your bias audit, showing measured Sharpe before
and after each fix. The gap between the naive and corrected versions is the lesson.

#### Mastery Check

**Active recall tasks (do not peek at the readings; answer from memory):**

1. You receive a dataset of crypto price history from 2018 to today. The dataset contains
   only tokens currently trading. Name the bias this creates and estimate its directional
   effect on Sharpe ratio.

2. A backtest uses OHLCV daily bars. The signal is computed as `close.rolling(20).mean()`.
   The strategy buys at the close of the signal bar. Name the lookahead bias and describe
   the exact moment the future is being used.

3. A researcher tests 500 combinations of two parameters and reports the best result.
   The reported Sharpe is 1.8. Should you trust this? What statistical concept quantifies
   how much to discount it?

4. A strategy on equities ignores commissions because "we use Alpaca and it's zero-commission."
   Name two cost components that still apply even with zero commissions.

#### Time Estimate

- **Fast (read + exercise + mastery check):** 3 hours
- **Deep (all readings in full + DSR paper worked examples + extended backtest exercise):**
  6 hours

---

### M2 — Engine Landscape: NautilusTrader and Friends

**Leverage rank: 2**

#### Learning Objectives

After this module you can:
- Choose the right backtesting engine for a given strategy type and signal horizon.
- Set up a minimal NautilusTrader backtest for a single-asset strategy.
- Explain why NautilusTrader uses `ts_event` / `ts_init` dual timestamps and how this
  prevents framework-level lookahead.
- Understand where VectorBT Pro, LEAN, and `bt` fit in the research pipeline.

#### Core Concepts (the 20%)

1. **Event-driven vs. vectorized** — event-driven engines (NautilusTrader, LEAN, Zipline)
   simulate one event at a time in time order, exactly as live trading occurs. Vectorized
   engines (VectorBT Pro) operate on entire arrays simultaneously — far faster for parameter
   sweeps but require discipline to avoid silently using future values. The research pipeline
   uses both: VectorBT for discovery, NautilusTrader for validation.

2. **The single-codebase advantage** — NautilusTrader runs the same `Strategy` class in
   backtest mode and live mode. There is no "paper trading adapter" gap where bugs live.
   This is the most important architectural property for moving from research to production.

3. **NautilusTrader's lookahead prevention** — the engine enforces that strategies cannot
   access data with `ts_init` in the future relative to the simulation clock. Bar timestamps
   must represent bar close time, not bar open time. This is enforced by the framework, not
   by developer discipline.

4. **The five-engine matrix** — NautilusTrader (primary, crypto/FX intraday, high fidelity),
   VectorBT Pro (signal discovery, parameter sweep), LEAN (equity/ETF/futures, fundamental),
   Zipline-Reloaded (US equity factor research), `bt` (meta-allocator, ETF basket allocation).

5. **Order book fidelity levels** — L1 (quote ticks), L2 (market-by-price), L3
   (market-by-order). For intraday crypto strategies, L2 or better is necessary to get
   realistic fill modeling. With OHLCV bar data only, fill uncertainty is ~15–25%.

#### Primary Readings

- `workspaces/trade-maxxin/01-analysis/01-research/05-backtesting-simulation.md` —
  sections 1.1–1.6 (full engine landscape) and 7.1–7.2 (Kailash substrate mapping)
- **External — read in full:**
  - NautilusTrader Backtesting documentation:
    https://nautilustrader.io/docs/latest/concepts/backtesting/
    Focus: "Data," "Engine," "Strategies" sections. (~45 min)
  - NautilusTrader GitHub README + quickstart example:
    https://github.com/nautechsystems/nautilus_trader
    Run the quickstart notebook locally if possible. (~1 h including setup)
- **Skim (reference when needed):**
  - VectorBT PRO performance features: https://vectorbt.pro/features/performance/
  - LEAN Engine overview: https://www.lean.io/

#### Hands-On Build Exercise

**Minimal NautilusTrader Backtest**

Set up NautilusTrader (`pip install nautilus_trader`). Using the example strategies in the
NautilusTrader documentation as a starting point, implement a simple EMA-crossover strategy
on Bitcoin/USD hourly data:

1. Download 6 months of BTC/USDT hourly data from Binance (use the NautilusTrader data
   catalog or the Binance public data endpoint).
2. Run a backtest with the EMA-crossover strategy. Use `CommissionModel` to apply realistic
   Binance taker fees (0.10%).
3. Print the backtest statistics: total return, Sharpe, max drawdown, number of trades.
4. Examine the fill log: look at a few fills and verify that they use the bar close price,
   not an intrabar price.

This exercise builds the muscle memory for using NautilusTrader. You will use this
infrastructure in the Capstone.

#### Mastery Check

1. Describe in one paragraph why NautilusTrader's dual-timestamp system (`ts_event` /
   `ts_init`) prevents lookahead bias at the framework level, rather than relying on the
   strategy author to be careful.

2. A researcher wants to test a strategy across 5,000 parameter combinations. Which engine
   is correct for this step, and why is NautilusTrader wrong for this step?

3. You are building a thematic ETF rotation strategy. Which engine from the matrix is best
   suited? Why?

4. In a NautilusTrader backtest, you are using daily OHLCV bars. On what day/time is a
   bar with the label "2024-03-01" available to your strategy, and what does this imply for
   when you can trade on it?

#### Time Estimate

- **Fast:** 3 hours
- **Deep (full NautilusTrader setup, run two different strategy types, read source on
  timestamp handling):** 6 hours

---

### M3 — Walk-Forward Validation & Combinatorial Purged CV

**Leverage rank: 3**

#### Learning Objectives

After this module you can:
- Implement walk-forward validation on a time series correctly.
- Explain the difference between walk-forward and combinatorial purged cross-validation (CPCV).
- Compute the Probability of Backtest Overfitting (PBO) and understand what a PBO > 0.25
  means.
- Apply the five-level validation stack used in trade-maxxin.

#### Core Concepts (the 20%)

1. **Walk-forward validation (WFV)** — split time into sequential in-sample (IS) windows for
   optimization and out-of-sample (OOS) windows for evaluation. Roll forward and repeat.
   Industry standard. Limitation: evaluates only one historical path, giving a high-variance
   estimate of true OOS performance.

2. **Purging and embargo** — when using ML/statistical models, the labels for observations
   near the IS/OOS boundary overlap temporally. Purging removes training observations whose
   label horizon overlaps the test period. Embargo removes observations immediately after the
   test period. Without these, even WFV has subtle lookahead for any model with multi-period
   returns.

3. **Combinatorial Purged Cross-Validation (CPCV)** — generates multiple combinations of
   training and test sets from sequential data blocks. Produces N simulated "paths" rather
   than one. PBO and DSR computed from the distribution of these paths. Lower PBO than WFV
   alone. This is the gold standard for strategy validation.

4. **The five-level validation stack for trade-maxxin:**
   - Level 1: VectorBT Pro parameter sweep (triage)
   - Level 2: Walk-forward on NautilusTrader (event-driven, realistic costs)
   - Level 3: CPCV on NautilusTrader (PBO, DSR computation)
   - Level 4: Monte Carlo stress testing (covered in M12)
   - Level 5: Paper trading on live infrastructure (covered in M10)

5. **Gate criteria:** DSR > 1.0, PBO < 0.25, Monte Carlo 5th-percentile Sharpe > 0.5.
   A strategy that does not meet all three is rejected before paper trading.

#### Primary Readings

- `workspaces/trade-maxxin/01-analysis/01-research/05-backtesting-simulation.md` —
  section 2.3 (overfitting and CPCV) and section 4 (the proven-edge gate)
- **External — read in full:**
  - "Purged Cross-Validation" (Wikipedia — solid technical overview):
    https://en.wikipedia.org/wiki/Purged_cross-validation
  - Bailey & López de Prado, "The Deflated Sharpe Ratio" (if not read in M1):
    https://www.davidhbailey.com/dhbpapers/deflated-sharpe.pdf
  - "CPCV vs. Traditional Backtesting" (InsightBig):
    https://www.insightbig.com/post/traditional-backtesting-is-outdated-use-cpcv-instead
- **Skim (reference):**
  - mlfinlab Python library (López de Prado's implementation):
    https://github.com/hudson-and-thames/mlfinlab
    Focus: the `cross_validation` module. Read the docstrings and one usage example.

#### Hands-On Build Exercise

**Walk-Forward Validator on the M2 EMA Strategy**

Take the NautilusTrader EMA-crossover backtest from M2 and implement a walk-forward
evaluation wrapper:

1. Split your 6-month dataset into IS windows of 3 months and OOS windows of 1 month.
   Walk forward in 1-month steps.
2. For each IS window, optimize the two EMA periods (short: 5–30, long: 20–100) using
   VectorBT Pro (vectorized sweep). Record the best parameters and their IS Sharpe.
3. Apply those parameters to the OOS window using NautilusTrader. Record the OOS Sharpe.
4. Plot IS Sharpe vs. OOS Sharpe across all windows. If the OOS Sharpe is dramatically lower
   than IS Sharpe, you have documented overfitting in your own strategy.
5. Compute the PBO using the simple formula from the CPCV paper: what fraction of OOS paths
   rank below the performance of the random strategy? Report this number.

**Expected outcome:** A table of IS/OOS Sharpes per window, a scatter plot, and a PBO value.
The exercise demonstrates overfitting in a concrete, personal way that reading alone cannot.

#### Mastery Check

1. Explain in plain English what "purging" removes from a training set and why it is needed
   even when using walk-forward validation.

2. A strategy has PBO = 0.41. What does this mean in practical terms? Should you promote it
   to paper trading?

3. Walk-forward and CPCV both address overfitting. Name one thing CPCV does that walk-forward
   does not, and explain why it matters.

4. Your walk-forward shows IS Sharpe = 1.9 across all windows, OOS Sharpe = 0.4. The PBO is
   0.18 (below the 0.25 threshold). Does the strategy pass the gate? Justify your answer
   considering all the criteria.

#### Time Estimate

- **Fast:** 4 hours
- **Deep (implement CPCV from scratch on top of NautilusTrader, compute DSR, read the full
  López de Prado CPCV paper):** 8 hours

---

### M4 — LLM Hindsight Leakage: The Novel Problem

**Leverage rank: 4** (unique to AI trading systems; no classical quant literature covers this)

#### Learning Objectives

After this module you can:
- Explain why an LLM that "reasons" about a historical period is not doing causal analysis —
  it is pattern-matching against known outcomes.
- Identify the five leakage vectors for LLM agents in backtesting.
- Apply the frozen-knowledge evaluation protocol to a backtest that includes LLM components.
- Separate classical signal backtesting (valid on full history) from LLM component validation
  (only valid on post-knowledge-cutoff data).

#### Core Concepts (the 20%)

1. **The "Profit Mirage" finding** — LLM-based trading systems report double- or triple-digit
   annual returns in backtests. When tested on dates strictly after the model's knowledge
   cutoff, returns collapse to statistically zero. The model has learned outcomes, not causal
   relationships. (Verified research: arxiv:2510.07920)

2. **Parametric vs. verbatim leakage** — leakage does not require the model to quote a news
   headline from 2021. It operates through the model's weights (parametric memory), not
   verbatim recall. This makes it impossible to fully eliminate from pretrained models.
   Prompt-based temporal guidance ("pretend it is March 2020") reduces leakage by only
   25–30%. External verification reduces it by 75–99%.

3. **The five leakage vectors:**
   - Vector 1: Training data contamination (structural; irreducible before cutoff)
   - Vector 2: Non-point-in-time news ingestion (fixable with wire-receipt timestamps)
   - Vector 3: Post-hoc financial commentary in RAG (fixable with temporal document filters)
   - Vector 4: Index/factor reconstitution leakage (fixable with point-in-time constituent data)
   - Vector 5: Financial event outcome recall (irreducible before cutoff)

4. **The knowledge boundary rule** — add 6 months to the model's training cutoff to get the
   earliest valid backtesting date. Example: Claude 3.5 cutoff April 2024 → valid backtest
   start October 2024. All backtests of LLM components must use post-cutoff data only.

5. **The critical architectural split** — classical signals (price momentum, volatility,
   order flow) may be tested on the full historical record. LLM-driven signals (news
   sentiment, regime classification, hypothesis generation) must be tested only on
   post-knowledge-cutoff periods. The two are combined in live trading but validated
   separately.

6. **Shapley-DCLR** — Decision-Critical Leakage Rate weighted by Shapley values. Measures
   not just whether claims are leaked but how much of the decision-driving reasoning is
   contaminated. A backtest period where Shapley-DCLR > 0.3 is flagged as potentially
   contaminated. (Verified research: arxiv:2602.17234)

#### Primary Readings

- `workspaces/trade-maxxin/01-analysis/01-research/05-backtesting-simulation.md` —
  section 5 (all subsections — this is the most important section in the file for
  LLM-native trading systems)
- **External — read in full:**
  - "Profit Mirage" paper abstract + sections 1, 2, 4:
    https://arxiv.org/abs/2510.07920
    (~30 min; focus on the experimental setup and results table)
  - "All Leaks Count, Some Count More" (key sections):
    https://arxiv.org/html/2602.17234v1
    Read the introduction and the taxonomy sections. (~30 min)
- **Optional deep reading:**
  - "Look-Ahead Bias Standardized Benchmark" (arxiv:2601.13770):
    https://arxiv.org/pdf/2601.13770
    Read sections 1 and 3 if you want a systematic benchmark framework.

#### Hands-On Build Exercise

**Leakage Boundary Test**

This exercise has two parts, designed to make the leakage problem viscerally concrete.

**Part A: Catch the model knowing the future.** Using a Claude API call (or any accessible
LLM), ask the model to analyze the market conditions around three historical events:
1. Bitcoin halving of May 2020
2. COVID market crash of March 2020
3. FTX collapse of November 2022

Record the model's "analysis" of each event. Identify specific statements that could only be
made with knowledge of the outcome (e.g., "Bitcoin rose 400% in the following year"). These
are leakage artifacts.

**Part B: Implement a temporal document filter.** In a mock RAG pipeline, build a retrieval
function that accepts a `sim_date` parameter and filters retrieved documents to those
published before `sim_date`. This is the programmatic defense against Vector 3 leakage. The
filter must be enforced in code, not as a prompt instruction to the LLM.

**Expected outcome:** A documented list of leakage artifacts from Part A (makes the problem
tangible), and a working temporal filter function in Python from Part B.

#### Mastery Check

1. Explain in plain language why telling an LLM "pretend you don't know what happened after
   March 2020" is not an effective defense against hindsight leakage.

2. A classical momentum signal based on 60-day price returns can be backtested on data from
   2010 to today. An LLM sentiment signal trained on Claude 3.7 (knowledge cutoff
   December 2024) needs to be backtested. State the earliest valid date for the LLM
   backtest, with your reasoning.

3. You have a backtest where the LLM agent produces rationales for its trades. You extract
   the claims and categorize them. You find that 40% are "outcome claims" (explicitly stating
   the direction prices moved after the signal). What is the Shapley-DCLR concern here, and
   what should you do with this backtest?

4. In the trade-maxxin architecture, where in the pipeline is the temporal document filter
   enforced — at the LLM prompt level or at the retrieval layer? Why?

#### Time Estimate

- **Fast:** 3 hours
- **Deep (read both papers in full, implement a claim-extraction pipeline, test the temporal
  filter on real news data):** 7 hours

---

### M5 — Transaction Costs & Slippage Modeling

**Leverage rank: 5**

#### Learning Objectives

After this module you can:
- Model realistic transaction costs for crypto, FX, equities, and ETFs.
- Implement a `FillModel` in NautilusTrader using the square-root market impact formula.
- Explain why slippage can account for 40% of expected returns in leveraged strategies.
- Apply the asset-class-specific cost table from the trade-maxxin research.

#### Core Concepts (the 20%)

1. **The three cost components** — commissions/fees (exchange maker/taker rates), bid-ask
   spread (the half-spread is the minimum cost of any market order), and market impact (your
   own order moves the price against you). Each is distinct and must be modeled separately.

2. **Market impact matters at scale** — the Almgren-Chriss square-root impact formula:
   `impact = σ × sqrt(Q / ADV)` where σ is realized volatility, Q is order quantity, ADV is
   average daily volume. A $10,000 order against a $1M ADV instrument has about 3× the impact
   per dollar as a $1,000 order. Impact grows with size but not linearly.

3. **Spreads are not fixed** — they widen in low-liquidity periods (Sunday UTC for crypto,
   pre-market for equities, news events for FX) and narrow in high-volume periods. A fixed
   0.1% slippage assumption is wrong by construction. Model spread as time-varying.

4. **Crypto perpetual funding cost** — perpetual contracts pay/receive funding every 8 hours.
   During strong trends, funding rates reach 0.3% per 8 hours (over 100% annualized). A
   backtest of a long-crypto strategy that ignores funding rates dramatically overstates
   returns during trending markets.

5. **Asset-class cost table (trade-maxxin baseline):**

   | Asset | Commission | Spread | Impact Model |
   |---|---|---|---|
   | Crypto (Binance) | 0.04% maker / 0.10% taker | 0.01–0.1% | Sqrt of order/ADV × vol |
   | FX (spot/CFD) | 0.5–2 pips embedded | Bid-ask embedded | Linear for retail size |
   | Equities | $0–0.005/share | 0.02–0.1% | Almgren-Chriss for >0.5% ADV |
   | ETFs | $0 commission | 0.01–0.05% | Minimal for large ETFs |

#### Primary Readings

- `workspaces/trade-maxxin/01-analysis/01-research/05-backtesting-simulation.md` —
  section 2.4 (transaction cost, slippage, and market impact modeling) and section 1.1
  (NautilusTrader `CommissionModel` and `FillModel` override section)
- **External — read in full:**
  - "Backtesting Series: Transaction Cost Modelling" (BSIC):
    https://bsic.it/backtesting-series-episode-5-transaction-cost-modelling/
    (~20 min; excellent on the mechanics of slippage modeling)
  - "Realistic Backtesting Methodology" (Hyper-Quant):
    https://www.hyper-quant.tech/research/realistic-backtesting-methodology
    (~20 min; focus on the crypto-specific considerations)

#### Hands-On Build Exercise

**Upgrade the M2/M3 Backtest with Realistic Costs**

Return to the NautilusTrader EMA-crossover strategy from M2. It currently uses only the
commission model. Add:

1. A time-varying spread model: use wider spreads during low-liquidity hours (00:00–04:00 UTC
   for crypto) and tighter spreads during peak hours.
2. A market impact component using the square-root formula. Assume your strategy trades 0.5%
   of Binance BTC/USDT ADV per order.
3. For any crypto perpetual signals, add a funding rate cost (download historical funding
   rates from Binance and apply them as a daily cost to open positions).

Report the revised Sharpe and drawdown. Compare to the unrealistic (low-cost) version from M2.
Quantify the total performance drag from each cost component.

#### Mastery Check

1. A backtest uses a fixed slippage of 0.05% per trade. The strategy trades 5 times per day
   on average. Name two specific market conditions when actual slippage would be significantly
   higher than 0.05%.

2. Your strategy trades $50,000 of BTC/USDT. Binance BTC/USDT ADV is approximately
   $2 billion. What is the estimated market impact using the square-root formula, assuming
   daily realized volatility is 2%? Show your calculation.

3. A backtest of a BTC perpetual long strategy shows 45% annual return using only exchange
   fees as costs. Funding rates averaged 0.08% per 8 hours during the test period. What is
   the approximate annualized funding cost drag, and what does the corrected return estimate
   become?

#### Time Estimate

- **Fast:** 2 hours
- **Deep (implement Almgren-Chriss impact model from scratch, calibrate parameters to
  historical data, run sensitivity analysis on cost assumptions):** 5 hours

---

### M6 — The Two-Plane Architecture: Risk Gate Design

**Leverage rank: 6** (the most important architecture decision in the whole system)

#### Learning Objectives

After this module you can:
- Describe the exact boundary between the LLM reasoning plane and the deterministic risk
  plane.
- Name the ten hard-coded risk invariants that no LLM can override.
- Implement the gateway pattern: structured `OrderIntent` → deterministic risk engine →
  PASS / REJECT / MODIFY / HITL_REQUIRED.
- Explain the empirical evidence for why non-bypassable execution-layer risk gates work.

#### Core Concepts (the 20%)

1. **The fundamental split** — LLMs propose; classical AI disposes. The LLM layer generates
   structured `OrderIntent` objects. The risk engine evaluates them deterministically. The LLM
   never calls an exchange API directly. This is the most important architectural principle in
   the system.

2. **The ten hard-coded invariants** — single-position size cap, single-asset concentration,
   daily loss limit, drawdown circuit breaker, notional cap per order, leverage ceiling,
   correlation cap, asset class cap, venue/counterparty cap, order rate limiter. These are
   compiled constants requiring explicit human action to change — not LLM reasoning.

3. **Why non-bypassable gates work empirically** — the Survivability-Aware Execution (SAE)
   framework (arxiv:2603.10092) placed a deterministic enforcement wrapper between strategy
   engine and exchange on Binance BTCUSDT/ETHUSDT. Maximum drawdown dropped from 46.4% to
   3.2% (93.1% improvement). CVaR99 shrank by 97.5%. This is the empirical case for the
   architecture.

4. **The risk engine as a pure function** — `check(OrderIntent, PortfolioState, RiskParams)
   → (verdict, reason)`. No LLM calls. No side effects except audit logging. Sub-10ms
   execution. This property is what makes the gate trustworthy.

5. **The nine-stage gateway pipeline** — schema validation → position sizing gate → portfolio
   risk gate → concentration/exposure caps → pre-trade checks → path-based compliance →
   circuit breaker state check → autonomy rung check → immutable audit log write.

#### Primary Readings

- `workspaces/trade-maxxin/01-analysis/01-research/07-risk-autonomy-safety.md` —
  sections 2 (the two-plane architecture), 5 (pre-trade checks), and 8.1–8.4 (implementation
  blueprint). This is the most important reading in the track.
- `workspaces/trade-maxxin/01-analysis/00-scoping.md` — D4 decision and the AI philosophy
  section ("LLMs do not predict prices")
- **External — read abstract + sections 1–3:**
  - "Survivability-Aware Agentic Crypto Trading" (arxiv:2603.10092):
    https://arxiv.org/abs/2603.10092
    (~30 min; focus on the SAE framework description and the empirical results table)
  - "Runtime Governance for AI Agents: Policies on Paths" (arxiv:2603.16586):
    https://arxiv.org/abs/2603.16586
    (~20 min; focus on the path-based compliance concept, section 3)

#### Hands-On Build Exercise

**Implement a Hard Pre-Trade Risk Gate**

This is a real trade-maxxin component. Implement the `RiskEngine` as a pure Python class:

```python
class RiskEngine:
    def __init__(self, risk_params: RiskParams):
        ...

    def check(
        self,
        order_intent: OrderIntent,
        portfolio_state: PortfolioState,
    ) -> RiskVerdict:  # PASS | REJECT | MODIFY | HITL_REQUIRED
        ...
```

Implement at minimum these gates:
1. Single-position size cap (hard reject if position after fill > 10% NAV)
2. Daily loss limit (hard reject if daily P&L already < -3% NAV)
3. Leverage ceiling (hard reject if gross leverage after fill > 3× NAV)
4. Pre-trade size sanity (reject if order notional is 0 or negative)

Write unit tests for each gate: one test that passes cleanly, one that triggers REJECT, and
one that tests the boundary exactly. Tests must not use mocks for the RiskEngine itself — it
is a pure function and needs no mocking.

**Expected outcome:** A working `RiskEngine` class with four gates and twelve unit tests
(all passing). This code will be integrated into the Capstone.

#### Mastery Check

1. An LLM agent generates a high-confidence trade thesis. The thesis argues that the current
   opportunity is exceptional and justifies a 25% NAV position in a single crypto perpetual.
   The risk engine's hard limit is 10% NAV. What happens, and who (or what) can change the
   limit?

2. The SAE paper showed a 93.1% reduction in maximum drawdown from adding a deterministic
   risk gate. What does this tell us about the relative contribution of LLM strategy quality
   vs. risk gate design to the overall performance of an AI trading system?

3. Why must the risk engine be a pure function (no LLM calls, no side effects except
   logging)? Name two things that would break if it called an LLM internally.

4. A trade passes the risk gate and reaches the HITL stage. The human approves it. Two hours
   later the position loses 2.5% NAV in a single session. Who (or what) should trigger the
   next action, and what is that action?

#### Time Estimate

- **Fast:** 4 hours
- **Deep (implement all nine gateway stages, add the path-based compliance layer, wire into
  the NautilusTrader pipeline from M2, add the audit log):** 8 hours

---

### M7 — Position Sizing: Kelly, Volatility Targeting, Risk Parity

**Leverage rank: 7**

#### Learning Objectives

After this module you can:
- Apply the Kelly Criterion and explain why full Kelly is never used in practice.
- Implement a half-Kelly position sizer with volatility-adjusted scaling.
- Compute risk parity weights for a multi-strategy portfolio.
- Wire position sizing into the trade-maxxin risk engine from M6.

#### Core Concepts (the 20%)

1. **The Kelly formula** — `f* = (μ - r_f) / σ²` in continuous time. Full Kelly maximizes
   long-run geometric growth but produces severe drawdowns (a 50% drawdown is mathematically
   certain given enough time). In practice, always use fractional Kelly.

2. **Half Kelly is the standard** — retains ~75% of maximum growth rate while halving
   variance. This is the starting fraction for most professional quantitative funds. Quarter
   Kelly for high-uncertainty strategies (short backtests, new signal, uncertain regime).

3. **The five-step sizing protocol:**
   1. Quantify expected excess return (from walk-forward backtest, bias-corrected)
   2. Quantify uncertainty (realized vol, estimation uncertainty, tail risk, regime)
   3. Compute per-position and portfolio Kelly
   4. Apply fractional multiplier (start at half; adjust for conviction and data quality)
   5. Clip for hard limits (the risk gate always has final say)

4. **Volatility targeting** — scale position size inversely with realized volatility to
   maintain a constant risk contribution: `size = (target_vol / realized_vol) × base_size`.
   Produces automatic deleveraging during volatile regimes. Bridgewater's risk parity
   approach uses this; their All Weather Fund returned +20.4% in 2025 with roughly half
   the drawdown of equity-only approaches.

5. **Risk parity for multi-strategy** — the meta-allocator does not allocate equal capital
   to each strategy; it equalizes risk contribution. Higher-volatility strategies receive
   less capital. Hierarchical Risk Parity (HRP) via Riskfolio-Lib handles non-Gaussian
   correlated strategy returns.

#### Primary Readings

- `workspaces/trade-maxxin/01-analysis/01-research/07-risk-autonomy-safety.md` —
  sections 3.1–3.4 (position sizing in full)
- **External — read sections 1–4:**
  - Atlas Peak Research, "The Kelly Criterion in Financial Markets" (2025):
    Search for the PDF or use this summary:
    https://arxiv.org/search/?searchtype=all&query=Kelly+criterion+portfolio+2025
    Focus on the five-step protocol, friction-adjusted Kelly, and the half-Kelly standard.
    (~45 min)
  - Riskfolio-Lib documentation (HRP section):
    https://riskfolio-lib.readthedocs.io/en/latest/hcportfolio.html
    Read the HRP overview and the first code example. (~20 min)

#### Hands-On Build Exercise

**Add a Kelly Position Sizer to the Risk Engine**

Extend the `RiskEngine` from M6 with a `PositionSizer` component:

```python
class PositionSizer:
    def __init__(
        self,
        kelly_fraction: float = 0.5,       # half Kelly default
        vol_target_annual: float = 0.15,   # 15% portfolio vol target
        ewma_lambda: float = 0.94,
    ):
        ...

    def compute_size(
        self,
        expected_edge: float,     # μ - r_f, from backtest estimate
        realized_vol: float,      # annualized, from EWMA
        portfolio_nav: float,
    ) -> float:
        ...  # returns position size in dollars
```

1. Implement the Kelly formula with the half-Kelly fraction and the vol-target scaling.
2. Wire the `PositionSizer` output into the risk gate: the gate uses Kelly size as its
   starting point, then clips to the hard position cap if Kelly exceeds it.
3. Write three test scenarios: (a) a high-edge, low-vol signal producing a large Kelly
   fraction, (b) a low-edge, high-vol signal producing a tiny Kelly fraction, (c) a Kelly
   output that exceeds the hard cap and gets clipped.

#### Mastery Check

1. A strategy has an estimated edge of 12% annual excess return and annualized volatility of
   25%. What is the full Kelly fraction? What is the half-Kelly fraction? What position size
   does half-Kelly recommend on a $100,000 portfolio?

2. Volatility targeting automatically reduces position size in volatile regimes. Why is this
   a desirable property for a multi-asset trading system that includes crypto?

3. You have three strategies with the following annualized volatilities: Strategy A = 8%,
   Strategy B = 30%, Strategy C = 15%. In a simple risk parity allocation, which strategy
   receives the largest capital allocation, and approximately what fraction of total capital?

4. You are computing Kelly fractions from a 6-month backtest of an LLM-driven strategy (post
   knowledge cutoff). The estimated edge is 18% annual. Should you use full Kelly, half
   Kelly, or quarter Kelly, and why? Consider both the edge estimation uncertainty and the
   short backtest period.

#### Time Estimate

- **Fast:** 4 hours
- **Deep (implement HRP via Riskfolio-Lib, calibrate Kelly fractions against historical
  drawdown distributions, add regime-conditional vol targeting):** 8 hours

---

### M8 — Portfolio Risk: VaR, CVaR, Drawdown, Circuit Breakers

**Leverage rank: 8**

#### Learning Objectives

After this module you can:
- Compute historical VaR and CVaR for a multi-asset portfolio.
- Design and implement the five-level drawdown circuit breaker state machine.
- Explain why CVaR is superior to VaR for fat-tailed assets like crypto.
- Wire portfolio-level risk metrics into real-time monitoring.

#### Core Concepts (the 20%)

1. **VaR vs. CVaR** — VaR(95%) is the loss not exceeded in 95% of days. CVaR(95%) is the
   average loss given you are in the worst 5% of days. CVaR always exceeds VaR. For fat-
   tailed assets (crypto, leveraged funds), VaR systematically understates tail risk.
   CVaR is the correct metric for portfolio-level risk in trade-maxxin.

2. **The drawdown state machine** — five states: NORMAL → CAUTIOUS → RESTRICTED → HALTED
   → RESUME_PENDING. Transitions are triggered by drawdown thresholds (5%, 10%, 15%, 20%,
   30% from NAV peak). LLM agents can read the state but cannot transition upward. Only
   human action or condition-gated time-decay resumes trading.

3. **The drawdown ladder (trade-maxxin defaults):**
   - 5% from peak: reduce new position sizing by 25%, alert
   - 10% from peak: reduce new position sizing by 50%, HITL required for any new trade > 1% NAV
   - 15% from peak: no new positions, work down open risk
   - 20% from peak: full trading halt, human decision required to resume
   - 30% from peak: all positions unwound over 24–48h, system goes to cash

4. **Separate daily loss circuit breakers** — triggered by intraday loss, not peak-to-trough
   drawdown. More reactive. The 2% intraday loss trigger fires before the 5% peak-to-trough
   drawdown trigger in most normal cases.

5. **Concentration and exposure caps** — per-instrument (10% NAV personal phase), per-
   asset-class (50% NAV for crypto personal phase), per-direction (max gross leverage 3×).
   These are not just risk metrics — they are hard stops enforced by the risk engine.

#### Primary Readings

- `workspaces/trade-maxxin/01-analysis/01-research/07-risk-autonomy-safety.md` —
  sections 4 (portfolio-level risk in full), 6 (kill switches and circuit breakers)
- **External — read sections 1–3:**
  - "Survivability-Aware Agentic Crypto Trading" (arxiv:2603.10092) — review the CVaR
    results table; this is the empirical validation of the circuit breaker approach.
  - Riskfolio-Lib CVaR documentation:
    https://riskfolio-lib.readthedocs.io/en/latest/portfolio.html
    Focus on CVaR and Maximum Drawdown objective sections. (~20 min)

#### Hands-On Build Exercise

**Implement the Drawdown State Machine**

Build the `CircuitBreakerState` component as a durable state machine:

```python
class CircuitBreakerState(Enum):
    NORMAL = "NORMAL"
    CAUTIOUS = "CAUTIOUS"
    RESTRICTED = "RESTRICTED"
    HALTED = "HALTED"
    RESUME_PENDING = "RESUME_PENDING"

class CircuitBreaker:
    def __init__(self, thresholds: DrawdownThresholds):
        self._state = CircuitBreakerState.NORMAL
        self._peak_nav = None
        ...

    def update(self, current_nav: float, intraday_pnl: float) -> CircuitBreakerState:
        # compute drawdown from peak, evaluate thresholds, transition state
        ...

    def can_trade_new_positions(self) -> bool:
        ...

    def human_resume(self) -> None:
        # transitions HALTED → RESUME_PENDING; RESUME_PENDING → NORMAL
        ...
```

State must be serializable (the breaker survives process restarts in the halted state).
Write five scenario tests: clean day (stays NORMAL), 6% drawdown (goes CAUTIOUS), 16%
drawdown (goes RESTRICTED then HALTED), process restart while HALTED (resumes in HALTED
state), human resume sequence.

**Expected outcome:** A working `CircuitBreaker` with five passing scenario tests.

#### Mastery Check

1. A portfolio holds equal positions in four assets. In March 2020, all four dropped
   simultaneously by 25% or more. VaR computed from the prior 2 years (with lower inter-
   asset correlation) would have underestimated the true tail risk. What does this imply for
   the correlation assumption in portfolio risk models during market stress?

2. The CVaR(99%) for your portfolio is $8,000 on a $200,000 portfolio (4% NAV). Is this
   within the trade-maxxin suggested limit for the personal phase? (Refer to the limits table
   in the primary reading.)

3. Your circuit breaker is in RESTRICTED state (15% drawdown). The LLM meta-allocator
   generates a highly convincing trade thesis. What can and cannot happen?

4. The circuit breaker state must survive a process crash and restart in HALTED state.
   What does this mean for how the state is stored? Why is an in-memory variable alone
   insufficient?

#### Time Estimate

- **Fast:** 3 hours
- **Deep (compute historical CVaR on real portfolio data using Riskfolio-Lib, add real-time
  monitoring of all metrics, full state machine with DataFlow persistence):** 7 hours

---

### M9 — Kill Switches: Architecture and Testing

**Leverage rank: 9**

#### Learning Objectives

After this module you can:
- Design and implement a kill switch hierarchy (strategy, asset class, portfolio, nuclear).
- Explain why a kill switch that has never been tested under production conditions is not a
  kill switch.
- Handle the connectivity-loss and stale-data failure modes safely.
- Implement kill switch state using in-memory storage (with async DataFlow sync) to survive
  the scenarios where you need it most.

#### Core Concepts (the 20%)

1. **The kill switch hierarchy** — four levels: strategy kill (single strategy, Sharpe/
   drawdown breach), asset class kill (all crypto or all FX), portfolio kill (all positions,
   drawdown breach or connectivity loss), nuclear kill (cancel all open orders immediately,
   no new orders, loud alert). Each level has a defined trigger and a defined action.

2. **The five requirements** — executes in < 5 seconds from trigger to effect, operable from
   the HITL interface (human can hit it manually), durable across process crashes (restarts
   in halted state), auditable (trigger reason + timestamp + operator identity logged),
   testable in paper mode without touching live positions.

3. **In-memory state with async DataFlow sync** — kill switch state must be in-memory so it
   executes without a database round-trip. Sync to DataFlow happens after the halt action,
   not before. If DataFlow is experiencing latency, the kill switch still fires.

4. **Connectivity-loss handling** — if the exchange WebSocket drops, the safe action is to
   halt new orders and attempt reconnection. If reconnection fails within T minutes, escalate
   to portfolio kill. Never assume the exchange is fine when you cannot hear it.

5. **Cancel-all semantics** — the nuclear kill must use the exchange's cancel-all endpoint
   (e.g., Binance `DELETE /fapi/v1/allOpenOrders`) rather than iterating per-order. Per-
   order cancellation is too slow under market stress, and the exchange may be overwhelmed
   during the events that trigger nuclear kills.

#### Primary Readings

- `workspaces/trade-maxxin/01-analysis/01-research/07-risk-autonomy-safety.md` —
  section 6 (kill switches and circuit breakers, all subsections), section 11.5 (kill switch
  reliability under stress — why reliability is hardest when most needed)
- **External — skim for the industry standard:**
  - FRM/GARP: "Algorithmic Trading Risks and Controls" — search for this article for the
    industry-standard kill switch taxonomy and latency requirements. (~20 min)

#### Hands-On Build Exercise

**Implement and Test the Nuclear Kill Switch**

Implement the kill switch as a separate module from the circuit breaker (circuit breakers
respond to gradual drawdown; the nuclear kill is an emergency override):

```python
class KillSwitch:
    def __init__(self, execution_adapter, audit_log):
        self._state = KillSwitchState.OPERATIONAL
        ...

    def nuclear(self, trigger_reason: str, operator_id: str) -> KillSwitchResult:
        # 1. Set state to HALTED (in memory, instant)
        # 2. Cancel all open orders (via exchange cancel-all endpoint, or mock in paper mode)
        # 3. Log to audit trail (async, non-blocking on the halt)
        # 4. Emit loud alert via Nexus notification channel
        ...

    def is_trading_permitted(self) -> bool:
        ...
```

Write tests that verify:
1. The kill switch fires and records the trigger within 5 seconds (mock the exchange adapter
   to make it fast).
2. After a simulated process crash and restart, `is_trading_permitted()` returns False.
3. The cancel-all is called exactly once, not per-order.
4. The audit log entry contains the trigger reason, timestamp, and operator ID.

#### Mastery Check

1. A kill switch stores its state only in a Python variable. The process crashes at 2:47am
   during a market dislocation. The process restarts automatically. What happens, and why
   is this dangerous?

2. The nuclear kill must execute in < 5 seconds. Why does this requirement imply that the
   kill switch must NOT call a database before acting?

3. You test the kill switch in a staging environment but not under production conditions
   (real exchange connections under real market stress). Why is this insufficient?

4. The circuit breaker halts new trading at 20% drawdown. The nuclear kill immediately
   cancels all open orders. In what scenario would you use the nuclear kill rather than
   letting the circuit breaker handle the situation?

#### Time Estimate

- **Fast:** 2 hours
- **Deep (implement the full kill switch hierarchy, wire connectivity monitoring with
  automatic escalation, test under simulated connectivity failures):** 5 hours

---

### M10 — The Proven-Edge Gate: Paper to Live Ladder

**Leverage rank: 10**

#### Learning Objectives

After this module you can:
- Apply the five-rung ladder (backtest → paper → HITL → bounded autonomy → fund/RIA) to
  a real strategy.
- State the exact gate criteria for each rung transition.
- Explain why paper trading is not a formality and describe the six gap types it exposes.
- Design the Nexus HITL approval workflow for a Rung 2 strategy.

#### Core Concepts (the 20%)

1. **The five rungs (D4 operationalized):**
   - Rung 0: Hypothesis + locked data
   - Rung 1: In-sample development (VectorBT), DSR > 1.0, PBO < 0.25
   - Rung 2: OOS validation (NautilusTrader), Sharpe > 0.8, Monte Carlo pass
   - Rung 3: Paper trading (live infrastructure, simulated fills), ≥ 3 months / 200 trades
   - Rung 4: Bounded live (small capital, hard daily loss limit 2% of deployed)
   - Rung 5: Full position / meta-allocator integration

2. **Why paper trading is not a formality** — six gap types only paper trading exposes:
   fill timing slippage (signal at T, fill at T+2Δ), partial fills, exchange API
   unreliability (rate limits, downtime during volatility), crypto funding rate dynamics
   at live rates, price impact of concurrent positions, and infrastructure failure modes.
   A backtest cannot surface any of these.

3. **The HITL approval design** — timeout = auto-reject (not auto-approve). Three options:
   APPROVE, MODIFY, REJECT. The approval payload must include the full LLM thesis, not just
   trade parameters. Approval rate of 100% signals rubber-stamping; approval rate < 70%
   signals poor LLM quality. Both are problems.

4. **PACT governance for rung transitions** — each rung promotion requires explicit human
   action recorded immutably. PACT's monotonic-tightening property ensures the autonomy
   envelope cannot widen automatically; only explicit human decisions expand scope.

5. **The Rung 3 → Rung 4 criteria (minimum viable):** paper Sharpe ≥ 0.7, max paper
   drawdown within threshold, no systematic risk engine violations, human review of key
   decisions confirms LLM reasoning quality.

#### Primary Readings

- `workspaces/trade-maxxin/01-analysis/01-research/05-backtesting-simulation.md` —
  sections 4 (the proven-edge gate), 4.2 (why paper trading is not optional)
- `workspaces/trade-maxxin/01-analysis/01-research/07-risk-autonomy-safety.md` —
  section 7 (the graduated-autonomy safety ladder in full), 8.2 (the HITL channel via Nexus),
  8.3 (logging and audit trail)
- `workspaces/trade-maxxin/01-analysis/00-scoping.md` — D4 decision (re-read now with full
  context from M1–M9)
- **External — skim the relevant governance framework:**
  - EU AI Act Article 14 (human oversight requirements for high-risk AI in financial
    services): https://artificialintelligenceact.eu/article/14/
    (~15 min; this is the regulatory framing for HITL requirements)

#### Hands-On Build Exercise

**Design the HITL Approval Workflow**

Using the Nexus Kailash framework (`kailash-nexus`), design — and stub out — the HITL
approval node for a Rung 2 strategy. Do not build the full Nexus integration (that is for
the Todos/Implement phase), but write:

1. A `HITLApprovalRequest` dataclass with all required fields (thesis, size_pct_nav,
   entry_level, stop_loss, expected_edge, regime_context, confidence_score, expiry_time).
2. A `HITLApprovalResult` dataclass (APPROVED / REJECTED / MODIFIED / TIMED_OUT).
3. A stub `HITLApprovalNode` that serializes the request, simulates a 15-minute timeout,
   and returns TIMED_OUT (the safe default). Document in the code why timeout = reject
   (not approve) is the correct safe default.
4. A paper-trading performance report template: define the fields you would collect over
   3 months of paper trading to evaluate the Rung 3 → Rung 4 gate criteria. Minimum fields:
   Sharpe (annualized from paper trades), max drawdown, slippage delta (actual vs. modeled),
   infrastructure failure count, approval rate.

**Expected outcome:** Three well-documented Python data structures and a performance report
template. This design work will feed directly into the Capstone and the Implement phase.

#### Mastery Check

1. A strategy passes DSR > 1.0 and PBO < 0.25 from in-sample development. Why is this
   insufficient to proceed to live trading, even small-size live trading?

2. Your paper trading approval rate is 95% (you approve almost everything the LLM proposes).
   Is this a good signal about the LLM's quality? What does it more likely indicate?

3. A strategy is operating at Rung 3 (bounded autonomy). The meta-allocator agent generates
   a trade thesis that would require a 2% NAV position — above the 1% NAV auto-approve
   threshold defined in the autonomy envelope. What happens?

4. Why must PACT's autonomy envelope be monotonically tightening by default (the system can
   auto-reduce limits but not auto-expand them)? Give a specific scenario where auto-expansion
   would be dangerous.

#### Time Estimate

- **Fast:** 3 hours
- **Deep (implement the full paper trading monitoring dashboard, wire into Nexus for
  real-time alerts, design the full Rung 1–5 transition record schema for PACT):** 6 hours

---

## Deep Set Modules (beyond the fast-track minimum)

The following four modules are required for production deployment but can be started after
the fast-track modules are complete and the Capstone is underway.

---

### M11 — PACT Governance: Autonomy Envelopes (Deep Set)

**Prerequisites:** M6, M10

Study: `workspaces/trade-maxxin/01-analysis/02-framework-mapping/05-pact-governance.md`
(when available) and the Kailash PACT SDK documentation (`kailash-pact`).

Key topics: operating envelopes and monotonic tightening, clearance levels per agent
(market-data-agent vs. meta-allocator vs. execution-adapter), D/T/R accountability grammar
(Decision / Trigger / Reasoning logged per agent action), path-based compliance for insider
trading and wash sale detection, PACT for the fund/RIA path.

Build: Implement a PACT `Envelope` for the meta-allocator at Rung 3, with clearance levels
that prevent any single agent from having end-to-end clearance from thesis generation to
order execution.

**Estimated time:** 3 h fast / 8 h deep

---

### M12 — Monte Carlo Robustness Testing (Deep Set)

**Prerequisites:** M1, M3

Study: `workspaces/trade-maxxin/01-analysis/01-research/05-backtesting-simulation.md` —
section 3 (Monte Carlo simulation in full).

Key topics: trade resampling (bootstrap with replacement), block bootstrap (preserving
autocorrelation), parameter perturbation (±5–15% from optimal), noise injection and timing
randomization, regime-aware Monte Carlo (mixing regime blocks), pass criteria (5,000 paths,
5th-percentile Sharpe > 0.5, ruin probability < 1%).

Build: Implement a `MonteCarloValidator` that takes a NautilusTrader trade log and runs
5,000 bootstrap paths. Compute the P5 Sharpe, P5 max drawdown, and ruin probability.
Apply it to the M3 walk-forward strategy.

**Estimated time:** 3 h fast / 7 h deep

---

### M13 — Asset-Class-Specific Risk (Deep Set)

**Prerequisites:** M6, M7, M8

Study: `workspaces/trade-maxxin/01-analysis/01-research/07-risk-autonomy-safety.md` —
section 9 (crypto, FX, equities/ETFs), section 11 (open questions).

Key topics: crypto perpetual funding rate dynamics and liquidation cascade risk, FX weekend
gap risk and central bank event risk, PDT rule for US equity accounts < $25k, T+1 settlement
and unsettled cash accounting, ETF premium/discount monitoring, earnings calendar integration
for single-stock positions, venue concentration risk (max 30% on any single crypto exchange).

Build: Add asset-class-specific pre-trade checks to the M6 `RiskEngine`: crypto funding rate
check, FX weekend gap warning, PDT rule counter for equities.

**Estimated time:** 4 h fast / 9 h deep

---

### M14 — Post-Trade Monitoring & Strategy Decay Detection (Deep Set)

**Prerequisites:** M3, M6, M8

Study: `workspaces/trade-maxxin/01-analysis/01-research/05-backtesting-simulation.md` —
section 6 (ongoing monitoring), `07-risk-autonomy-safety.md` — section 5.2 (post-trade
risk monitoring).

Key topics: rolling Sharpe decay detection (alert at 50% of backtest Sharpe on a 20-trade
window), regime change detection (HMM change-point detection or LLM narrative classification),
fill quality monitoring (distribution of actual fills vs. mid-quote at signal time), portfolio
correlation drift (strategies that were uncorrelated in backtesting can correlate during
live market stress).

Build: Implement a `StrategyMonitor` that tracks rolling Sharpe, fill quality, and
correlation for three simulated strategies. Add alerts when any metric crosses thresholds.

**Estimated time:** 3 h fast / 7 h deep

---

## Track Capstone

### Leakage-Free Backtest with Walk-Forward Validation + Hard Pre-Trade Risk Gate

**This is the gate that unlocks Rung 1 of the autonomy ladder for any strategy you build.**

#### Objective

Build an end-to-end, production-quality validation pipeline for a single strategy using the
components you built in M1–M10. The pipeline is not a toy example — it is the actual
validation infrastructure you will use before deploying any strategy with real capital.

#### Deliverables

**1. Strategy Implementation (M2 + M5)**

Implement a complete strategy in NautilusTrader:
- Strategy choice is yours (EMA crossover, momentum, mean-reversion, etc.)
- Must be multi-asset (at least two assets from different asset classes, e.g., BTC/USDT and
  SPY via LEAN/Alpaca integration)
- Must use the realistic cost model from M5 (commissions, spread, impact)
- Must use correct `ts_init`-ordered data with no lookahead

**2. Walk-Forward Validation (M3)**

Run the five-level validation stack on your strategy:
- Level 1: VectorBT Pro parameter sweep on in-sample data only
- Level 2: Walk-forward on NautilusTrader (minimum 3 OOS windows)
- Level 3: PBO computation
- Produce: a table of IS/OOS Sharpes, a DSR estimate, and a PBO value
- Report: does the strategy pass the gate (DSR > 1.0, PBO < 0.25)?

**3. LLM Leakage Audit (M4)**

If your strategy has any LLM component (even a simple sentiment filter):
- State the knowledge cutoff of every LLM model used
- State the earliest valid backtesting date for the LLM component
- Confirm that no LLM component is backtested on pre-cutoff data
- Document the temporal filter implementation in the RAG layer

If your strategy is purely classical (no LLM component in the backtest):
- Document why (e.g., "the LLM overlay will be added at paper trading stage, not in the
  initial backtesting phase") and explain how you will handle the leakage problem when the
  LLM component is added.

**4. Risk Gate Integration (M6 + M7 + M8 + M9)**

Wire the `RiskEngine`, `PositionSizer`, and `CircuitBreaker` from M6/M7/M8 into the
NautilusTrader backtest:
- Every simulated order passes through the risk gate before execution
- The position sizer computes a Kelly-based size (half Kelly)
- The circuit breaker observes NAV and responds to simulated drawdowns during the backtest
- At least one risk gate rejection must occur in the backtest (if none occur, the test is
  not exercising the gate meaningfully)

**5. Ladder Gate Assessment (M10)**

Produce a "Rung 1 gate assessment" report for your strategy. This is the document you would
present to yourself (or a hypothetical risk committee) before authorizing paper trading:
- Strategy description (one paragraph)
- Backtest period, data source, universe
- Key validation results (DSR, PBO, OOS Sharpe, max drawdown)
- Cost model assumptions and sensitivity (what happens if costs are 50% higher?)
- Risk gate statistics (how many orders were rejected / modified? what triggered them?)
- LLM leakage audit result
- Recommendation: proceed to paper trading, or not? With justification.

#### Time Estimate

- **Fast (using components built in M1–M10, mostly assembly and integration):** 8 hours
- **Deep (building components from scratch, extending with M11–M14 material, adding the full
  five-level validation stack including Monte Carlo):** 16 hours

#### Pass Criteria

The Capstone is not about achieving a high Sharpe — it is about rigor. A strategy with
Sharpe 0.5 that has been subjected to this full validation pipeline is more valuable than a
strategy with Sharpe 2.0 that skipped any of the steps. The Capstone is complete when:

- The validation pipeline is end-to-end and reproducible (running it again on the same data
  produces the same results)
- The leakage audit is documented, even if the strategy has no LLM components yet
- The risk gate fires at least once during the backtest
- The Rung 1 gate assessment makes a clear, justified recommendation

---

## External Resources Reference

All resources cited in this track. Verified as of 2026-06-25 unless marked otherwise.

**Books (invest in these if going deep):**
- Marcos López de Prado, *Advances in Financial Machine Learning* (Wiley, 2018) — the
  foundational text for CPCV, purging, and the Deflated Sharpe Ratio. Read chapters 7–12
  after completing M3. [Verified: available on O'Reilly Learning and Amazon]
- Ernest Chan, *Quantitative Trading* (Wiley, 2nd ed., 2021) — clear, practical introduction
  to the quant workflow for individual traders. Read chapters 1–5 before starting M1 if you
  have no prior quant experience. [Verified: available on Amazon]
- Stefan Jansen, *Machine Learning for Algorithmic Trading* (Packt, 3rd ed., 2022) — covers
  the full pipeline from data to strategy, with a Python-first approach. Good companion to
  M3 and M4. [Verified: available on Amazon and O'Reilly]

**Papers:**
- "Profit Mirage: Revisiting Information Leakage in LLM-based Financial Agents"
  (arxiv:2510.07920) — the foundational LLM leakage paper. Required for M4.
- "All Leaks Count, Some Count More" (arxiv:2602.17234) — Shapley-DCLR framework. Required
  for M4.
- "Survivability-Aware Agentic Crypto Trading" (arxiv:2603.10092) — empirical validation
  of deterministic risk gates. Required for M6.
- "Runtime Governance for AI Agents: Policies on Paths" (arxiv:2603.16586) — path-based
  compliance framework. Required for M6 and M11.
- Bailey & López de Prado, "The Deflated Sharpe Ratio" — required for M1 and M3.

**Software:**
- NautilusTrader: https://github.com/nautechsystems/nautilus_trader (`pip install nautilus_trader`)
- VectorBT Pro: https://vectorbt.pro/ (commercial license required for production use;
  free tier available for research)
- Riskfolio-Lib 7.3+: `pip install riskfolio-lib` (open source, actively maintained)
- Kailash SDK: `pip install kailash kailash-ml kailash-pact kailash-nexus`

---

## Learning Approach: Use the Desk as a Tutor

One of the unique advantages of building trade-maxxin while learning it is that the agents
you build can serve as tutors for the material you are learning.

**Practical tactics:**

1. **After each module's mastery check**, open a conversation with the trade-maxxin
   orchestrator agent (once built) and ask it to explain the concept you just tested
   yourself on. Compare its explanation to your own answer. The gaps reveal what you
   have not yet internalized.

2. **After the Capstone gate assessment**, ask the risk agent to critique your validation
   methodology. A well-built risk agent will identify weaknesses in your analysis that
   you may have missed.

3. **For the LLM leakage audit**, ask a fresh LLM instance to analyze a specific historical
   period without providing any data context. Observe what it "knows." Then ask the same
   question after providing only point-in-time contemporaneous data. Compare the answers.
   This makes the leakage problem viscerally concrete.

4. **"Deliberate practice" sessions**: take one mastery check question per module and turn
   it into a 15-minute conversation with the agent. Push until the agent either demonstrates
   the concept correctly or reveals a gap in its reasoning. Both outcomes teach you something.
