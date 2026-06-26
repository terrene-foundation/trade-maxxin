# T2 — Trading Strategies & Quant Foundations

**Track:** T2 — Trading Strategies & Quant Foundations
**For:** Jack Hong (founder, trade-maxxin)
**Authored:** 2026-06-25
**Prerequisites:** T1 basics (Python fluency, basic statistics: mean, variance, correlation; familiarity with pandas/numpy; understands what a time series is)
**Fast-track minimum:** Modules 1–6 (marked FT)
**Deep mastery set:** All 10 modules + Capstone
**Estimated time (fast-track):** 30–40 human hours over 5–7 days
**Estimated time (deep mastery):** 70–90 human hours over 2–3 weeks
**Primary KB files:** `workspaces/trade-maxxin/01-analysis/01-research/03-strategy-taxonomy.md`, `workspaces/trade-maxxin/01-analysis/01-research/10-classical-quant-layer.md`

---

## Orientation: What This Track Teaches

trade-maxxin is a **multi-asset, multi-horizon desk where LLMs own the fuzzy/strategic layer and classical AI owns the numeric/fast/disciplined layer**. This track teaches you to inhabit both sides of that boundary — knowing which strategies exist, how classical signals work, when LLMs add genuine edge versus noise, and how to wire them together. You will implement a real momentum signal, a real mean-reversion signal, and a simple portfolio allocation in Kailash ML by the end.

The track is **pareto-ordered**: the 20% of quant knowledge that delivers 80% of the insight for trade-maxxin is covered first and marked fast-track (FT). The remaining 80% — necessary for production-grade implementation — follows and is marked deep (D).

The honest caveat: classical alpha is **thin in most places**. Modules teach you where the edge is real, where it is crowded, and where it is an illusion. Overconfidence here is the #1 cause of losing money.

---

## Module 1 — The Strategy Landscape: 3 Horizons × 4 Asset Classes [FT]

**Leverage rank: 1 of 10** — The map you use for everything else.

### Learning Objectives
After this module you can:
- Name and explain all 12 strategy families in trade-maxxin across 3 horizons
- State the LLM benefit rating (LOW to VERY HIGH) for each and explain why
- Correctly assign a new strategy idea to its horizon and asset class
- Distinguish the "LLM sweet spot" (event/swing) from the "classical engine" (intraday)

### Core Concepts (the 20%)
1. **Three horizons:** intraday systematic (minutes–hours), event/swing (hours–days), position/thematic (days–months). Each has a fundamentally different signal type, latency requirement, and LLM role.
2. **Four asset classes:** crypto (24/7, high volatility, liquidation cascades), FX (24/5, macro-driven, carry premium), equities (earnings-driven, factor premia), ETFs (cheap multi-asset lever; rotation vehicle).
3. **The critical split:** LLMs do NOT predict prices. At intraday, LLM = veto and context (session-level, not trade-level). At swing, LLM = primary thesis generator. At position, LLM = macro research engine.
4. **The meta-allocator:** the highest-leverage LLM component — distributes capital across all strategies based on regime. Everything below it serves it.
5. **LLM benefit spectrum:** LOW-MEDIUM (intraday momentum/breakout) → MEDIUM (stat-arb, mean reversion) → HIGH (earnings, macro events) → VERY HIGH (sentiment/narrative, on-chain, macro thematic) → HIGHEST (meta-allocator).

### Primary Readings
- `workspaces/trade-maxxin/01-analysis/01-research/03-strategy-taxonomy.md` — read all sections; **Table at §5 is the single most important reference page**
- `workspaces/trade-maxxin/01-analysis/00-scoping.md` — D3 and the AI philosophy (locked)
- External: TradingAgents paper (arXiv:2412.20138, abstract + §3 architecture) — 30 min read; shows how a multi-agent trading desk structures itself in practice

### Hands-On Build Exercise
Create a file `workspaces/trade-maxxin/strategy-map.md`. For each of the 12 strategy families, write 3 sentences: (1) the alpha thesis in plain language, (2) who does the work — LLM or classical — and why, (3) which asset class is primary and why. Do this from memory after reading, then check against `03-strategy-taxonomy.md`. The gaps are your understanding gaps.

### Mastery Check
1. Without looking at the taxonomy: name all 4 intraday strategy families and state which is most LLM-augmentable and why.
2. A colleague proposes building a "crypto earnings play." Classify it (which horizon? which §?) and explain why it maps to §2.4 (on-chain events / protocol catalysts) rather than §2.1 (earnings).
3. Why does the meta-allocator have the HIGHEST LLM benefit rating when it doesn't pick individual trades?
4. Name 2 strategy families where classical AI alone is nearly sufficient and LLM adds only marginal risk-reduction value.

**Time:** Fast: 4 hours. Deep: 6 hours (read the TradingAgents paper fully + paper trade 3 strategies on paper for 3 days).

---

## Module 2 — Time Series & Returns: The Language of Markets [FT]

**Leverage rank: 2 of 10** — Everything quantitative is built on this vocabulary.

### Learning Objectives
After this module you can:
- Compute log returns and simple returns and explain when to use each
- Calculate rolling volatility, Sharpe ratio, and maximum drawdown from a return series
- Explain autocorrelation and why it matters for momentum vs. mean-reversion
- Identify the difference between stationarity and non-stationarity and why it matters

### Core Concepts (the 20%)
1. **Log returns vs. simple returns.** Log returns are time-additive; simple returns are portfolio-additive. Use log for time-series modeling; use simple for portfolio aggregation.
2. **Volatility.** Rolling standard deviation of log returns (annualized by √252 for equities, √365 for crypto). Parkinson estimator (high-low range) is more efficient with OHLCV data. Volatility clusters (ARCH effects) — the most reliable forecast in finance.
3. **Sharpe ratio = (mean return − risk-free rate) / vol.** Annualized. The primary performance measure. Target: >0.8 before costs, >0.5 after costs is tradeable. 1.5+ is excellent.
4. **Maximum drawdown = the peak-to-trough loss.** The number risk managers actually care about. Relates to whether the strategy can survive its worst period long enough to recover.
5. **Autocorrelation.** Lag-1 autocorrelation > 0 → momentum (prices continue). Lag-1 autocorrelation < 0 → mean reversion (prices bounce). The sign and magnitude determines which strategy family applies.
6. **Stationarity.** Price series are non-stationary (no mean to revert to). Return series and spread series are (approximately) stationary — that's what you model. ADF test is the workhorse.

### Primary Readings
- `workspaces/trade-maxxin/01-analysis/01-research/10-classical-quant-layer.md` — §3 (feature engineering) and §6 (forecasting limits)
- External: Jake VanderPlas, *Python Data Science Handbook*, Chapter 3 (pandas time series) — free online; covers the mechanics you need; 2 hours
- External: Marcos Lopez de Prado, *Advances in Financial Machine Learning* (2018), Chapter 1–2 — the canonical reference on financial ML data handling; buy or library access; 3 hours for Ch 1–2 only

### Hands-On Build Exercise
Using Python + pandas, pull 2 years of daily BTC/USD OHLCV data from CoinGecko (free API) and compute:
1. Log returns series
2. 21-day rolling volatility (annualized)
3. 63-day rolling Sharpe ratio (assume 0% risk-free)
4. Maximum drawdown over the full period
5. Lag-1 autocorrelation of returns (rolling 63-day)

Plot all 5. Observe that autocorrelation flips sign across different market periods — this is regime change in action.

### Mastery Check
1. BTC returns have lag-1 autocorrelation of +0.08 over the past 63 days. Is momentum or mean-reversion more likely to work? At what autocorrelation level would you switch?
2. A strategy has Sharpe 1.2 but max drawdown 45%. Is it tradeable? What does this combination tell you about the skew of the return distribution?
3. Why do we model returns rather than prices? Give the technical reason (stationarity) and the practical reason (comparability across assets at different price levels).

**Time:** Fast: 5 hours. Deep: 8 hours (add Ch 1–2 of Lopez de Prado + implement GARCH(1,1) vol forecast using `arch` library and compare to rolling vol).

---

## Module 3 — Momentum Signals: The Most Robust Anomaly [FT]

**Leverage rank: 3 of 10** — The single most documented and persistent alpha source in all of finance.

### Learning Objectives
After this module you can:
- Implement a time-series momentum signal and a cross-sectional momentum signal
- Explain why momentum persists despite being widely known
- Calculate MACD, RSI, and rolling return-based momentum from OHLCV data
- Know when momentum will fail (choppy regimes, mean-reverting environments)
- Connect the classical momentum signal to the LLM's regime veto role

### Core Concepts (the 20%)
1. **Time-series momentum (TSMOM):** a security's own past 12-1 month return predicts the next month's return (buy if past return positive, sell if negative). Works in equities, FX, commodities, crypto. The "1" means skip last month (short-term reversal contaminates the signal in equities).
2. **Cross-sectional momentum (XS-MOM):** rank securities by recent return and go long the top decile, short the bottom decile. Works within a universe (e.g., crypto altcoins, S&P 500 stocks). Removes market-wide directionality.
3. **Why it persists:** behavioral — herding, underreaction to news, confirmation bias. Hard to arbitrage because drawdowns are severe (momentum crashes in sharp reversals). Professional investors cannot hold through them without career risk.
4. **MACD** (12/26/9 EMA): momentum oscillator. Captures trend inflection. Normalize by price volatility for cross-asset comparability.
5. **RSI** (14-period): bounded 0–100. >70 = overbought (mean-reversion candidate), <30 = oversold. Works best in range-bound environments; degrades in trending ones.
6. **The regime dependency:** momentum works in trending markets, fails in choppy markets. This is exactly where the LLM's morning regime assessment ("is today a trending or mean-reverting environment?") adds genuine risk-reduction value.

### Primary Readings
- `workspaces/trade-maxxin/01-analysis/01-research/10-classical-quant-layer.md` — §3.1 (price-derived momentum features), §4.1 (gradient boosting), §7.1 (where classical alpha is strong)
- `workspaces/trade-maxxin/01-analysis/01-research/03-strategy-taxonomy.md` — §1.1 (intraday momentum) and §3.1 (CTA/trend following)
- External: Jegadeesh & Titman (1993) "Returns to Buying Winners and Selling Losers" — the founding momentum paper; 20 min skim; freely available; establishes the anomaly
- External: Moskowitz, Ooi & Pedersen (2012) "Time Series Momentum" (Journal of Financial Economics) — free download; 30 min; extends momentum to all asset classes including FX and commodities

### Hands-On Build Exercise
**This is the first real trade-maxxin component.** Build a momentum signal node in Python:
1. Fetch 3 years of daily OHLCV for BTC, ETH, EURUSD, and SPY
2. Compute the following signals per instrument:
   - 21-day rolling return (TSMOM)
   - 63-day rolling return (medium-term TSMOM)
   - MACD(12,26,9) histogram, normalized by 21-day realized vol
   - RSI(14)
3. Combine into a composite momentum score (equal-weight the normalized signals)
4. Compute forward 5-day return as the target
5. Report the Information Coefficient (Spearman rank correlation of signal vs. forward return) for each signal and the composite
6. Plot signal vs. forward return scatter to develop intuition for what IC 0.05 looks like visually

Expected result: IC somewhere in the 0.03–0.08 range. If you see IC > 0.15, check for look-ahead bias.

### Mastery Check
1. You compute IC = 0.06 for your 21-day TSMOM on BTC over 3 years. Is this signal worth trading? What other information do you need before deciding?
2. Momentum performs poorly in 2025 (choppy tariff-driven markets per the research file). How would an LLM regime assessment have helped? What would the LLM have needed to read or reason about?
3. Write the difference between time-series momentum and cross-sectional momentum in 2 sentences a non-quant can understand.

**Time:** Fast: 6 hours (signal implementation + IC computation). Deep: 10 hours (add XS-MOM, compute strategy Sharpe with Kelly sizing, backtest over different regimes separately using HMM labels from Module 6).

---

## Module 4 — Mean Reversion: The Other Half of the Ledger [FT]

**Leverage rank: 4 of 10** — Mean reversion is the complement of momentum; together they cover the tradeable universe.

### Learning Objectives
After this module you can:
- Implement a Z-score based mean-reversion signal
- Explain why mean reversion and momentum coexist at different timescales
- Build a simple pairs trading setup using cointegration
- Know the critical risk: distinguishing overshoot from the start of a new trend (the LLM's most structural intraday contribution)

### Core Concepts (the 20%)
1. **Mean reversion:** short-horizon return autocorrelation is negative due to market microstructure (bid-ask bounce, liquidity provision). A price that overshoots tends to revert. The signal: Z-score = (price − rolling mean) / rolling std. Enter when Z-score is extreme (>2 or <-2).
2. **The "trending vs. overshoot" problem:** is this extreme Z-score an overshoot (mean reversion candidate) or the start of a new trend (momentum candidate)? This judgment is the single most valuable LLM contribution at the intraday level — it requires narrative context that classical signals cannot provide.
3. **Pairs trading / stat-arb:** two cointegrated instruments (they move together over time, but can temporarily diverge). Trade the spread: buy the laggard when spread diverges, sell the leader. Close when spread converges.
4. **Cointegration vs. correlation:** two assets can be highly correlated but not cointegrated (both trending up together with no mean-reverting spread). Cointegration requires the spread to be stationary. Use the Engle-Granger or Johansen test to verify.
5. **Z-score of spread:** compute the rolling mean and standard deviation of the spread (log price ratio or price difference). Enter at Z > 2 or Z < -2; exit at Z = 0.
6. **Risk:** the spread can blow out permanently (one leg gets acquired, one company defaults, one crypto protocol gets hacked). Stop-loss at Z = 3 or 3.5 is mandatory.

### Primary Readings
- `workspaces/trade-maxxin/01-analysis/01-research/10-classical-quant-layer.md` — §7.1 (mean reversion and microstructure)
- `workspaces/trade-maxxin/01-analysis/01-research/03-strategy-taxonomy.md` — §1.2 (intraday mean reversion), §1.3 (stat-arb/pairs)
- External: Ernest Chan, *Algorithmic Trading* (2013), Ch 2–3 — covers pairs trading and mean reversion with Python/MATLAB examples; widely available; 3 hours; the best practical pairs-trading textbook
- External (optional, deep): "Deep Learning-Based Pairs Trading" (Frontiers Applied Math 2026) — cited in the taxonomy; shows LSTM for cointegration prediction in crypto

### Hands-On Build Exercise
**Build a crypto pairs mean-reversion signal:**
1. Fetch 2 years of daily closing prices for BTC and ETH
2. Test for cointegration using `statsmodels.tsa.stattools.coint()`
3. Compute the hedge ratio using OLS regression (regress log(ETH) on log(BTC))
4. Compute the spread = log(ETH) − hedge_ratio × log(BTC)
5. Compute rolling Z-score of the spread (21-day window)
6. Define entry signals: long spread when Z < -2, short spread when Z > 2; exit when Z crosses 0
7. Simulate P&L (assume 5bps transaction cost per leg per trade)
8. Report Sharpe ratio and max drawdown

Expected: a tradeable signal with Sharpe 0.5–1.0 before refining, demonstrating the pairs structure works.

### Mastery Check
1. Your BTC/ETH pairs signal fires (Z-score = -2.8, suggesting ETH is cheap relative to BTC). News just broke that Ethereum has a critical security vulnerability. Should you take the trade? Why or why not — and which layer (LLM or classical) makes this call?
2. The Engle-Granger test says BTC and SOL are not cointegrated over your 2-year sample. Name 3 reasons this might be correct (they genuinely aren't) versus 3 reasons the test might be wrong.
3. What's the difference between a pairs trade entry signal (Z-score = 2) and a stop-loss exit (Z-score = 3.5) in plain language?

**Time:** Fast: 5 hours. Deep: 9 hours (add Johansen test for multi-asset cointegration, backtest over 3 pairs simultaneously, implement dynamic hedge ratio using Kalman filter via `pykalman`).

---

## Module 5 — Features, Signals, and the Gradient Boosting Workhorse [FT]

**Leverage rank: 5 of 10** — This is how classical signals become ML models in trade-maxxin.

### Learning Objectives
After this module you can:
- Engineer a full feature set for a multi-asset signal model
- Train a LightGBM model on financial features and evaluate it correctly (IC, not accuracy)
- Explain why gradient boosting dominates over deep learning for alpha signals in 2026
- Understand point-in-time integrity and why its violation destroys backtests
- Interpret SHAP values to understand which features drive a signal

### Core Concepts (the 20%)
1. **The feature zoo.** Six categories matter: (a) price-derived momentum (rolling returns, MACD, RSI, ROC), (b) volatility (realized vol, ATR, Parkinson), (c) volume/liquidity (volume z-score, OBV, order book imbalance for crypto), (d) cross-asset/macro (yield curve, credit spreads, DXY, crypto funding rates), (e) event binary flags (days-to-earnings, FOMC, index rebalance), (f) microstructure (bid-ask spread, trade arrival rate — intraday only).
2. **Point-in-time integrity.** The #1 source of backtest leakage. Earnings data arrives T+1 or T+2. Index rebalances are known only after announcement. Fundamental data arrives weeks after period-end. A feature computed with future data looks like genius and performs like random noise live.
3. **LightGBM for alpha:** handles mixed feature types natively; captures non-linear regime interactions; interpretable via SHAP; fast inference (milliseconds); robust to overfitting with regularization; no need for large datasets.
4. **Target construction:** forward return (5d, 21d) is the most common target. IC optimization (train to maximize Spearman rank correlation, not MSE) is more robust to outliers.
5. **Information Coefficient (IC):** Spearman rank correlation between signal prediction and realized forward return. Good: 0.05–0.10. Excellent: >0.10. Below 0.03 is hard to monetize after costs.
6. **SHAP values:** tell you which feature drove each prediction. Critical for understanding whether the model is learning real signals or spurious correlations in the training data.

### Primary Readings
- `workspaces/trade-maxxin/01-analysis/01-research/10-classical-quant-layer.md` — §3 (feature engineering in full), §4.1 (gradient boosting), §4.2 (why sequence models fail), §6.3 (honest expectations)
- External: Marcos Lopez de Prado, *Advances in Financial Machine Learning* (2018), Ch 3–4 (labeling, sample weights) — **essential reading** before training any financial ML model; 3 hours
- External: LightGBM documentation (`lightgbm.readthedocs.io`) — Parameter tuning guide; 1 hour; know `num_leaves`, `learning_rate`, `min_child_samples`, `lambda_l1`/`lambda_l2`
- External: SHAP library docs (`shap.readthedocs.io`) — TreeExplainer for LightGBM; 1 hour

### Hands-On Build Exercise
**Build a LightGBM signal model — the core of trade-maxxin's classical layer:**
1. Extend your feature set from Module 3: add realized vol (21d), ATR, volume z-score, yield spread (2s10s) as a macro feature, and funding rate for BTC
2. Build a time-series cross-validated training set: use `TimeSeriesSplit(n_splits=5)` to avoid look-ahead in model selection
3. Train `lightgbm.LGBMClassifier` (target: sign of 5d forward return, thresholded at ±0.5%) with parameters: `num_leaves=31, learning_rate=0.05, n_estimators=200, min_child_samples=30`
4. Compute IC on each test fold
5. Generate SHAP summary plot to identify the top 5 most important features
6. Report the rank of each original momentum feature vs. the composite model IC

Expected finding: the ensemble ML model should have higher and more stable IC than any individual momentum feature.

### Mastery Check
1. Your LightGBM model achieves IC = 0.12 on the training fold but IC = -0.02 on the test fold. What happened? Name 3 specific causes and how you would diagnose each.
2. SHAP shows that the funding rate feature has the highest mean absolute SHAP value in your BTC model. What does this tell you about the source of alpha in the BTC signal? Is this sustainable?
3. Explain point-in-time integrity to a non-technical founder in 3 sentences, using a real example from the feature set above.

**Time:** Fast: 6 hours. Deep: 12 hours (add `TripleBarrierMethod` labeling from Lopez de Prado Ch 3, implement `CombBagging` for financial sample weights, run walk-forward optimization to check IC stability over time).

---

## Module 6 — Regime Detection: Knowing What Market You're In [FT]

**Leverage rank: 6 of 10** — The bridge between classical signals and LLM context; the key to making signals regime-conditional.

### Learning Objectives
After this module you can:
- Implement a 2-state Hidden Markov Model for regime detection
- Explain how regime detection interacts with signal selection and position sizing
- Describe the LLM + HMM interplay and when they should agree/disagree
- Identify changepoints in a return series using the `ruptures` library

### Core Concepts (the 20%)
1. **Why regimes matter:** a momentum signal trained on all regimes will have lower IC than one conditioned on the regime where momentum actually works. Markets have distinct behavioral modes: low-vol trending, high-vol choppy, crisis.
2. **Hidden Markov Model (HMM):** models the market as transitioning between N latent states (2–4 is practical), each with its own return/vol distribution. The Viterbi algorithm provides the most likely regime at each timestep. Use `hmmlearn` in Python.
3. **HMM limitation:** detects regime transitions *after* they begin (5–15 bar lag). Cannot anticipate regime changes from future events (Fed announcements, geopolitical shocks). This is the structural gap the LLM fills.
4. **The HMM + LLM conflict protocol:** when HMM says risk-on but LLM says risk-off is incoming, reduce position size by the disagreement factor and surface to HITL. This is a concrete, implementable policy.
5. **Changepoint detection:** `ruptures` (PELT algorithm) finds when the statistical properties of a series shifted — useful for detecting when a model's training data is no longer valid. Different from HMM: changepoint says "something changed here"; HMM says "you are currently in state X."
6. **Regime-conditional models:** fit separate gradient boosting models per regime label. The meta-allocator determines which regime model is active. This multiplies the signal quality of Module 5's model.

### Primary Readings
- `workspaces/trade-maxxin/01-analysis/01-research/10-classical-quant-layer.md` — §5 (regime detection in full)
- `workspaces/trade-maxxin/01-analysis/01-research/03-strategy-taxonomy.md` — §3.1 (CTA regime challenges) and §4 (meta-allocator)
- External: `hmmlearn` documentation (`hmmlearn.readthedocs.io`) — GaussianHMM API; 45 min
- External: Kevin Murphy, *Probabilistic Machine Learning* (2022), §29 (HMMs) — free PDF at probml.ai; 2 hours for the relevant section; conceptual depth

### Hands-On Build Exercise
**Wire regime detection into your signal pipeline from Module 5:**
1. Fit a 2-state `GaussianHMM` on (BTC daily returns, BTC 21-day realized vol) using `hmmlearn`
2. Label each day as "regime 0" (historically: low-vol, trending) or "regime 1" (high-vol, choppy)
3. Compute the average forward 5-day return and IC of your Module 5 LightGBM signal **separately for each regime**
4. Compare signal IC in regime 0 vs. regime 1
5. Implement a simple position size multiplier: full Kelly when regime=0, half Kelly when regime=1
6. Report the improvement in Sharpe ratio from regime conditioning vs. always-full-size

Expected finding: signal IC is meaningfully higher in the trending regime; regime conditioning should improve Sharpe by 20–40%.

### Mastery Check
1. Your HMM labels a period as "risk-on" with probability 0.83. Your LLM agent just read the latest FOMC statement and assessed it as hawkish — potentially a regime shift to risk-off. How do you resolve this conflict in code? Write the policy (not code, but the decision rule).
2. What is the fundamental reason HMMs detect regimes after they begin? Does this make them useless, or still valuable?
3. You run PELT changepoint detection on your BTC model's rolling IC and find a changepoint in March 2025. What does this mean for your model? What do you do next?

**Time:** Fast: 5 hours. Deep: 9 hours (add 3-state HMM, implement Kalman filter for online state estimation, study the relationship between regime probability and optimal Kelly fraction).

---

**[FAST-TRACK COMPLETE — Modules 1–6 give you the operational foundation]**

---

## Module 7 — Portfolio Construction: Mean-Variance, Black-Litterman, HRP [D]

**Leverage rank: 7 of 10** — Determines how signals become capital allocation. The LLM-classical handoff point for the meta-allocator.

### Learning Objectives
After this module you can:
- Explain why naive mean-variance optimization is dangerous in practice
- Implement Hierarchical Risk Parity (HRP) as the default strategy allocator
- Implement Black-Litterman and show how LLM thesis views map to BL view vectors
- Compute the Kelly fraction from a signal's Sharpe and explain fractional Kelly

### Core Concepts (the 20%)
1. **Mean-Variance optimization (Markowitz):** maximize Sharpe given expected returns and covariance matrix. Theory is elegant; practice is dangerous — small errors in expected returns produce wildly concentrated portfolios. Use only when signal IC is high and stable.
2. **The estimation problem:** covariance matrices can be estimated reasonably well with Ledoit-Wolf shrinkage. Expected returns are extremely hard to estimate. This asymmetry is why robust optimizers avoid expected returns altogether.
3. **HRP (Lopez de Prado 2016):** clusters assets by correlation, allocates risk inversely to cluster variance. No expected returns needed. Robust to estimation error. The **recommended default** for the meta-allocator (allocating across strategies) and for strategy portfolios with uncertain forward returns.
4. **Black-Litterman:** blends market-equilibrium prior (CAPM-implied returns from market-cap weights) with the LLM's views (e.g., "EURUSD expected to return +1.5% over 10 days, confidence 0.60"). Produces a posterior expected return that is a principled combination. **This is the structural LLM → classical handoff for position sizing.**
5. **Kelly criterion:** optimal bet size = edge/odds = Sharpe × vol (approximately). Full Kelly is too aggressive — use 25–50% Kelly (fractional Kelly). The Kelly fraction is a number the LLM must receive as a fact, never re-derive by reasoning.
6. **Ledoit-Wolf shrinkage:** available in `sklearn.covariance.LedowarfWolfcovariance`. Always use it instead of sample covariance when the portfolio has more than 20–30 assets.

### Primary Readings
- `workspaces/trade-maxxin/01-analysis/01-research/10-classical-quant-layer.md` — §8 (portfolio optimization in full)
- External: `PyPortfolioOpt` documentation (`pyportfolioopt.readthedocs.io`) — HRP and Black-Litterman examples; 2 hours; the library you will use in trade-maxxin
- External: Lopez de Prado (2016) "Building Diversified Portfolios that Outperform Out-of-Sample" (Journal of Portfolio Management) — the HRP paper; freely available; 1 hour; read the algorithm section carefully
- External (optional, deep): Black & Litterman (1992) original paper + He & Litterman (1999) "Intuition Behind Black-Litterman Model Portfolios" — Goldman Sachs working paper, available online; 2 hours

### Hands-On Build Exercise
**Build the portfolio allocation layer for trade-maxxin:**
1. Take your 4 signal scores from Module 5 (BTC momentum, ETH/BTC pairs, SPY momentum, EURUSD momentum) as a synthetic "strategy signal" universe
2. Compute the covariance matrix of strategy daily P&L using Ledoit-Wolf shrinkage
3. Run HRP allocation using `PyPortfolioOpt`'s `HRPOpt`; compare weights to naive equal-weighting
4. Now implement a Black-Litterman overlay: assume the LLM has a view that BTC momentum is expected to return +2% over the next 21 days with 65% confidence. Encode as a BL view and compute posterior weights
5. Compare: equal-weight vs. HRP vs. BL-tilted HRP. Compute portfolio Sharpe for each.
6. Compute the Kelly fraction for the combined portfolio and apply 33% Kelly

### Mastery Check
1. Why does Black-Litterman exist? What problem does it solve that mean-variance doesn't?
2. The LLM generates a thesis: "EUR is likely to strengthen against USD by 1.2% over the next 2 weeks due to a hawkish ECB surprise, confidence 0.70." Convert this into a Black-Litterman view vector in code (show the P, Q, and Omega matrices conceptually).
3. You run HRP on your 4 strategies and find BTC momentum gets 45% allocation — far higher than you expected. What does this tell you about the covariance structure, and is this a problem?

**Time:** Deep: 8 hours (no fast-track; portfolio construction is too important to skim).

---

## Module 8 — Backtesting Discipline: Leakage-Free Testing [D]

**Leverage rank: 8 of 10** — Every strategy that isn't backtested correctly is fiction. This is the epistemological gate for the autonomy ladder.

### Learning Objectives
After this module you can:
- Identify the 5 sources of backtest inflation (including LLM hindsight leakage)
- Design a walk-forward out-of-sample test that is not "peeked at"
- Set up a basic NautilusTrader backtest for a momentum strategy
- State the minimum quality bars a strategy must pass before live deployment

### Core Concepts (the 20%)
1. **The 5 leakage sources:** (1) look-ahead bias — using future data in features, (2) survivorship bias — backtesting only on instruments that survived, (3) overfitting — optimizing parameters on the same data you test on, (4) transaction cost underestimation — ignoring slippage, (5) LLM hindsight leakage — the LLM agent "analyzing" a historical period already knows how it ended from pretraining.
2. **Walk-forward testing:** train on period T1, test on period T2 (never seen during training), move forward. Repeat for 5–10 out-of-sample periods. The out-of-sample Sharpe is the only honest Sharpe. A model that looks good in-sample but degrades out-of-sample is overfitted.
3. **The combinatorial purged k-fold (CPCV):** Lopez de Prado's approach to financial cross-validation that prevents look-ahead and accounts for the temporal autocorrelation of financial data. Prevents the leakage that standard k-fold creates on time series.
4. **NautilusTrader:** the recommended backtesting engine; same codebase for backtest and live; nanosecond timestamps; enforces ts_event/ts_init discipline; true order book simulation; critical for the research-to-production path.
5. **Transaction cost models:** crypto: 5–10 bps per round trip on major pairs. Equities: 10–15 bps. FX: 1–3 pips. If the strategy Sharpe collapses to negative after applying realistic costs, the signal is real but not tradeable at reasonable size.
6. **Minimum live deployment bar (from scoping D4):** Sharpe ≥ 1.0 out-of-sample across ≥ 3 walk-forward periods; max drawdown < 25%; IC stability (no single walk-forward period with IC < 0); realistic costs applied; LLM hindsight leakage audit passed.

### Primary Readings
- `workspaces/trade-maxxin/01-analysis/01-research/05-backtesting-simulation.md` — full read (this is a first-class research file, not supplemental)
- External: Lopez de Prado, *Advances in Financial Machine Learning* (2018), Ch 7 (cross-validation in finance) — **mandatory reading**; defines CPCV; 2 hours
- External: NautilusTrader documentation (`nautilustrader.io`) — Getting Started + Backtesting Quickstart; 2 hours; run the example before trying to adapt it

### Hands-On Build Exercise
**Run your first NautilusTrader backtest:**
1. Install NautilusTrader (`pip install nautilus_trader`)
2. Load 1 year of BTC/USD 1-hour OHLCV data as a `DataCatalog`
3. Implement a simple `Strategy` class that implements your Module 3 MACD momentum signal: go long when MACD histogram > 0 and fast EMA > slow EMA, exit when the conditions reverse
4. Run a backtest over the full period with commission = 0.05% (5bps) per trade
5. Extract: total return, Sharpe, max drawdown, number of trades, average trade duration
6. Now manually scan your strategy code for look-ahead bias: can any line of code access a future bar? Fix any you find.

### Mastery Check
1. You backtest your strategy and get Sharpe 2.1. You run the same strategy on the exact same code on paper-traded live data for 3 months and get Sharpe 0.3. Name 5 possible explanations in order of likelihood.
2. Explain LLM hindsight leakage to a colleague who is proposing to use GPT-4 to "analyze" historical market events and generate trade signals for a 2020–2025 backtest. What specifically is wrong and how would you fix it?
3. What is the minimum Sharpe you would require in an out-of-sample walk-forward backtest before committing real capital? Why? What other conditions must also hold?

**Time:** Deep: 10 hours (NautilusTrader has a learning curve; budget extra time for setup and debugging).

---

## Module 9 — The LLM-Classical Division of Labor: Where LLMs Actually Add Edge [D]

**Leverage rank: 9 of 10** — The synthesis module. Connects all classical knowledge to the AI philosophy.

### Learning Objectives
After this module you can:
- Define precisely what the LLM provides to the classical layer (the typed payload interface)
- Define precisely what the classical layer provides back to the LLM
- Identify the 5 strategy families where LLMs provide structural edge (not incremental improvement)
- Design a HITL gate for a specific trade decision

### Core Concepts (the 20%)
1. **The typed LLM → Classical payload:** regime_label (string enum), regime_confidence (float), narrative_tags (list[string]), thesis_approved (boolean), risk_appetite_multiplier (float 0–2), BL views (dict[str,float]), BL confidence (dict[str,float]). This is the entire interface — the LLM never touches price arrays or model weights.
2. **The Classical → LLM payload:** signal scores, model confidence intervals, HMM regime vs. LLM regime (for conflict detection), portfolio risk metrics (VaR, CVaR), drift alerts, IC rolling (signal health), execution quality (slippage), P&L attribution.
3. **Where LLMs provide structural (not incremental) edge:** earnings call transcript parsing (replaces weeks of analyst work), cross-source narrative synthesis (no classical NLP system can do this), on-chain event interpretation (raw data is classical; meaning is LLM), macro thesis generation (multi-step causal reasoning), meta-allocation (synthesizes ALL information simultaneously).
4. **Where LLMs add noise:** intraday price prediction ("BTC will go up"), modifying model weights based on narrative reasoning, overriding risk limits because "I believe in this trade," interpreting low IC as "the model is wrong."
5. **The HITL gate design:** present LLM thesis + classical signal score + regime conflict to the founder. Accept/reject. The gate is a Nexus API channel. The audit trail is a PACT log entry.
6. **Honest alpha assessment:** momentum and vol forecasting are real. Carry is real but decaying in crypto. Generic technical indicators as standalone signals have near-zero edge. Deep learning end-to-end price prediction is empirically weak versus gradient boosting with good features.

### Primary Readings
- `workspaces/trade-maxxin/01-analysis/01-research/10-classical-quant-layer.md` — §11 (LLM↔Classical interface, full) and §13 (honest alpha assessment)
- `workspaces/trade-maxxin/01-analysis/01-research/03-strategy-taxonomy.md` — §6 (pure-classical vs. LLM-augmented, the honest line) and §4 (meta-allocator)
- `workspaces/trade-maxxin/01-analysis/01-research/09-llm-agent-architecture.md` — §1 and §2 (the governing principle and TradingAgents framework)
- External: MetaPS paper (arXiv:2606.22385) — LLM regime detection; confirms adaptive strategy selection via LLM improves risk-adjusted returns; 30 min skim

### Hands-On Build Exercise
**Design the LLM↔Classical interface for one strategy:**
1. Pick Macro Surprise / Economic Data Events (§2.2 in taxonomy) as the target strategy
2. Write a Python dataclass or Pydantic model for the LLM → Classical payload specific to this strategy (e.g., fields: `fed_assessment`, `expected_move_direction`, `expected_move_magnitude_bps`, `confidence`, `time_sensitivity`)
3. Write a Python dataclass for the Classical → LLM payload (e.g., fields: `hmm_regime`, `historical_move_p50_bps`, `current_vol_percentile`, `positioning_data_crowded`, `signal_score`)
4. Write a 10-line spec for the HITL gate: what the founder sees, what the binary decision is, and what information is logged by PACT
5. Write 3 sentences describing what the LLM agent is NOT allowed to do in this strategy (price prediction, risk override, etc.)

### Mastery Check
1. Explain the difference between "LLM augmented" and "LLM augmentation provides structural edge" — with a specific example of each from the taxonomy.
2. A junior developer proposes: "let's have the LLM agent read the signal score of 0.73 and decide whether to enter the trade." What is wrong with this? What should the LLM do instead?
3. Design a conflict resolution policy for the following case: HMM says RISK_ON (p=0.78), but your LLM just read an emergency Fed statement and assesses RISK_OFF incoming. Write the policy in plain language (not code).

**Time:** Deep: 5 hours (mostly conceptual synthesis; build exercise is design, not implementation).

---

## Module 10 — Drift Detection, Signal Health, and the Retrain Loop [D]

**Leverage rank: 10 of 10** — Production systems degrade; this is how you detect it before it costs money.

### Learning Objectives
After this module you can:
- Implement PSI and Kolmogorov-Smirnov tests to detect feature distribution drift
- Set up a rolling IC monitor as the primary performance drift signal
- Design a retrain-or-retire decision tree with LLM and human gates
- Explain why blind retraining is dangerous and when to retire a signal instead

### Core Concepts (the 20%)
1. **Why drift is acute in finance:** 32% of production ML pipelines experience distributional shifts within 6 months (2024 Evidently AI survey). Finance is worse: markets evolve as participants trade the same signals; alpha decays structurally; macro regime changes alter all features.
2. **Feature drift (PSI):** Population Stability Index measures whether the distribution of a feature has shifted. PSI < 0.1 = stable; 0.1–0.2 = monitor; > 0.2 = investigate. Run on all features monthly.
3. **Performance drift (rolling IC):** track 63-day rolling IC per signal. If IC drops below threshold (e.g., below 0.02 for a signal historically at 0.07), flag for retraining. More reliable than feature drift because it measures actual alpha degradation.
4. **The retrain protocol (4 steps from the research file):** (1) drift detected → reduce position by 50%, notify meta-allocator, (2) LLM assesses whether expected (regime change LLM anticipated) or anomalous, (3) if expected → retrain on expanded window, validate on held-out recent data before restoring size, (4) if anomalous → reduce to paper-only until cause is diagnosed.
5. **Never retrain blindly:** a model retrained on a crisis period may overfit to that crisis and perform poorly post-recovery. The LLM must assess the context of the drift before a retrain is authorized.
6. **CUSUM:** Cumulative Sum control charts detect gradual P&L degradation before it becomes a drawdown crisis. A classical quality-control technique; detect early, not late.

### Primary Readings
- `workspaces/trade-maxxin/01-analysis/01-research/10-classical-quant-layer.md` — §10 (drift detection in full)
- `workspaces/trade-maxxin/01-analysis/01-research/12-evolve-mechanism.md` — (when available) the evolve mechanism is how trade-maxxin improves continuously
- External: Evidently AI documentation (`docs.evidentlyai.com`) — DataDrift report, ColumnDriftMetric; 1 hour; this is the library for production drift monitoring in Python
- External: River documentation (`riverml.xyz`) — ADWIN, DDM detectors; 1 hour; for streaming/online drift detection on intraday signals

### Hands-On Build Exercise
**Build a signal health monitor:**
1. Take your LightGBM BTC momentum signal from Module 5
2. Compute rolling 63-day IC month-by-month over your full 3-year backtest period
3. Plot the rolling IC time series; identify periods where it drops near zero or negative
4. Cross-reference these low-IC periods with BTC's market regime (using your HMM from Module 6) — do they correlate?
5. Implement a simple CUSUM chart on the signal's daily IC to detect gradual degradation
6. Write (in Python comments or pseudocode) the 4-step retrain decision procedure as a function `should_retrain(rolling_ic, hmm_regime, llm_assessment) -> Literal["retrain", "retire", "monitor", "full_size"]`

### Mastery Check
1. Your BTC momentum signal's rolling IC drops from 0.07 to 0.01 over 2 months. Simultaneously, the HMM enters a high-vol choppy regime. The LLM says "this looks like a post-Fed uncertainty period that should resolve in 4–6 weeks." What action do you take, step by step?
2. Why is "retrain on the most recent data" potentially dangerous? What scenario does the research file warn against?
3. You retire a signal because its IC has been negative for 3 months. 6 months later it shows IC = 0.09 again. What changed, and how would you evaluate whether to reactivate it?

**Time:** Deep: 6 hours.

---

## Track Capstone — Build Your First Mini Trading Desk [FT + D]

**This is the integration exercise that ties all 10 modules together.**

### Capstone Objective
Build a functioning minimal trading desk for BTC/USD intraday momentum with:
1. A feature pipeline (Module 2, 3, 5)
2. An HMM regime detector (Module 6)
3. A LightGBM signal model, regime-conditioned (Module 5, 6)
4. A portfolio allocation layer using HRP (Module 7)
5. A NautilusTrader backtest (Module 8)
6. A typed LLM↔Classical interface design (Module 9)
7. A rolling IC health monitor (Module 10)

The desk does NOT need a live LLM agent — the LLM's regime input can be mocked with a hand-specified JSON payload. The point is to build the classical scaffolding that the LLM agent will plug into.

### Deliverable
A Python codebase (ideally structured as a Kailash workflow) that:
- Accepts daily BTC/USD OHLCV data as input
- Produces a feature dataframe, signal score, regime label, HRP-allocated position size, and rolling IC health metric as outputs
- Includes a NautilusTrader backtest reporting Sharpe, max drawdown, and number of trades
- Has a `llm_interface.py` module defining the typed input/output payloads between the LLM and classical layers

### Capstone Mastery Check
1. Run your NautilusTrader backtest with and without regime conditioning. By how much does Sharpe improve?
2. Apply 10bps round-trip transaction cost. Does the strategy survive? If not, which signals need higher IC before this strategy is viable?
3. Inspect your rolling IC chart. Does the signal degrade in the same periods your HMM labels as "high-vol choppy"? If yes, you have discovered the fundamental regime dependency of momentum — the most important single insight in this track.
4. Hand the typed LLM interface specification to a colleague and ask: "if you were building a Kaizen agent that plugged into this, what would the agent's system prompt need to contain?" Their answer reveals whether your interface is underspecified.

**Capstone time:** 15–20 hours spread over 3–5 days.

---

## Prerequisites Summary

Before starting this track:
- Python 3.10+ with pandas, numpy, scipy, matplotlib/plotly
- Understanding of basic statistics (mean, variance, correlation, p-values)
- Ability to call a REST API and parse JSON (for market data)
- Familiarity with pandas time series operations (resample, rolling, shift)

Libraries to install before Module 1:
```
pip install pandas numpy scipy matplotlib lightgbm scikit-learn
pip install hmmlearn ruptures statsmodels
pip install PyPortfolioOpt cvxpy
pip install shap
pip install nautilus_trader  # install last; requires Rust toolchain
```

---

## Fast-Track Learning Path (30–40 hours)

Day 1–2: Module 1 (strategy map) + Module 2 (time series basics) — 9 hours
Day 3–4: Module 3 (momentum signal, build exercise) + Module 4 (mean reversion, pairs) — 11 hours
Day 5–6: Module 5 (LightGBM signal model) + Module 6 (regime detection) — 11 hours
Day 7: Capstone fast-track: wire Modules 3+5+6 into a single Python script with NautilusTrader backtest — 8 hours

At the end of 7 days, you can implement the core classical layer of trade-maxxin and understand the strategic map well enough to direct the LLM agents correctly.

---

## Deep Mastery Learning Path (70–90 hours)

Week 1: Modules 1–6 (fast-track foundation + depth exercises)
Week 2: Modules 7–10 (portfolio construction, backtesting discipline, interface design, drift)
Week 3: Full capstone + external reading (Lopez de Prado Chs 1–4 + 7; NautilusTrader deep-dive; TradingAgents paper full read)

---

## Honest Notes on Where Classical Alpha Is Thin

Several things this track teaches are real but not magic:
- **IC of 0.05** is good. It means the signal is right 52.5% of the time on average, not 70%. The money comes from compounding tiny edges at scale, not from being dramatically right.
- **Momentum in crypto** is genuine but decays as the market matures. Crypto funding rate signals were excellent in 2020–2022 and are noisier in 2025 as more capital trades them.
- **Generic RSI/MACD as standalone signals** have near-zero edge in 2026. They are features in a composite model, not standalone strategies.
- **Individual stock price direction** more than 5 days ahead is essentially unpredictable. R² values are 0.001–0.01.
- **The compounding of many small edges** (meta-allocation across 12 strategy families across 4 asset classes) is where trade-maxxin's real Sharpe lives — not from any single strategy being exceptional.

This honesty is itself a competitive advantage: systems built with calibrated expectations survive regime changes better than those built on overfit backtests.

---

## KB Files Covered by This Track

- `workspaces/trade-maxxin/01-analysis/00-scoping.md` — D2, D3, AI philosophy
- `workspaces/trade-maxxin/01-analysis/01-research/03-strategy-taxonomy.md` — PRIMARY
- `workspaces/trade-maxxin/01-analysis/01-research/10-classical-quant-layer.md` — PRIMARY
- `workspaces/trade-maxxin/01-analysis/01-research/05-backtesting-simulation.md` — Module 8
- `workspaces/trade-maxxin/01-analysis/01-research/09-llm-agent-architecture.md` — Module 9
- `workspaces/trade-maxxin/01-analysis/01-research/12-evolve-mechanism.md` — Module 10 (when available)
- Kailash ML skill (`34-kailash-ml`) — referenced for implementation; consult when building the Kailash workflow versions of the signal pipeline
