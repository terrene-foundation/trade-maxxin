# Research: Classical Quant Layer — Signal Models, Portfolio Optimization, Execution, and the LLM Handoff

**Domain:** classical-quant-layer
**Date:** 2026-06-25
**Scope:** Feature engineering, ML signal models (gradient boosting, sequence models), regime
detection (HMM, changepoint, clustering), forecasting and its limits, portfolio optimization
(MV, Black-Litterman, HRP), execution algorithms (TWAP/VWAP/IS), drift detection and
retraining. Where classical alpha is real vs thin. The clean LLM handoff. Kailash ML mapping.

---

## 1. The Governing Principle: Classical Owns Numeric, LLM Owns Fuzzy

The locked AI philosophy from `00-scoping.md` is the load-bearing constraint for this entire
domain:

> **LLMs do NOT predict prices.** Classical AI: signal extraction, sizing, risk, portfolio
> optimization, execution.

This is not a philosophical preference. It is a structural constraint grounded in what each
system is actually good at:

- Classical models excel on structured, numeric, high-frequency data where the signal-to-noise
  ratio is stable enough to be learned from history.
- LLMs excel on unstructured text, narrative context, hypothesis generation, and reasoning
  about regimes and causality — domains where there is no training label, only inference.

The classical quant layer is therefore defined by three properties:
1. **Fast**: it must produce outputs (signals, sizes, risk limits, order slices) on the
   timescale the strategy requires — milliseconds for intraday, seconds-to-minutes for swing.
2. **Numeric**: all outputs are scalars or vectors — signal scores, weights, VaR, order quantities.
3. **Disciplined**: outputs are derived from a model with a fixed, testable structure, not from
   open-ended text generation.

The LLM layer wraps the classical layer. It never replaces it.

---

## 2. Where the Clean Handoff Lives

Before detailing each classical component, it helps to define precisely where the handoff
boundary sits. This is the most important architectural decision in the entire system.

### 2.1 The Clean Handoff Protocol

```
LLM Layer (fuzzy/strategic)          Classical Layer (numeric/disciplined)
─────────────────────────────────    ────────────────────────────────────────
Read macro narrative                 
Reason about regime                  ←── "RISK-OFF regime, confidence 0.7"
Generate trade thesis                
Critique thesis                      ←── "LONG EURUSD thesis on rate-spread"
Approve/veto via HITL                
                                     Run signal models with regime context
                                     Score conviction numerically (0.0–1.0)
                                     ────► numeric signal → LLM sees, does NOT
                                            re-score; just receives as fact
                                     Run risk / sizing engine
                                     ────► position size, risk budget consumed
                                     Run portfolio optimizer
                                     ────► weight vector across open positions
                                     Run execution algo
                                     ────► order slices sent to broker API
                                     Run drift detector
                                     ────► "model degraded" → LLM notified
                                     ←── "drift detected; retrain or retire?"
LLM reasons about why degraded
Decides to retrain / retire / hold
```

The handoff points are:
- **LLM → Classical**: regime label (discrete string), narrative context (string), thesis
  approval (boolean), risk-appetite adjustment (scalar multiplier), strategy selection (name).
- **Classical → LLM**: numeric signal scores, model confidence intervals, risk metrics, P&L
  attribution, drift alerts, execution quality reports.

The LLM never sees raw price arrays or modifies model weights. The classical layer never
interprets news or reasons about causality.

### 2.2 What the LLM Provides as Context to Classical Models

The LLM's output that feeds classical models must be highly structured — a small typed
payload, not a freeform paragraph:

```json
{
  "regime_label": "RISK_OFF",
  "regime_confidence": 0.72,
  "narrative_tags": ["fed_hawkish", "credit_spreads_widening"],
  "thesis_approved": true,
  "risk_appetite_multiplier": 0.6,
  "strategy_filter": ["intraday_mean_revert", "carry_fade"]
}
```

This payload is a structured tool call output from the LLM agent. The classical layer treats
it as additional features or configuration — never as reasoning to override its own math.

---

## 3. Feature Engineering on Financial Time Series

Feature engineering is where most of the practical edge sits in the classical layer. Raw
prices are near-useless as direct model inputs; the signal is in transformations.

### 3.1 Feature Categories

**Price-derived momentum features**
- Rolling returns at multiple lookbacks: 1d, 5d, 21d, 63d, 252d. Cross-sectional rank
  and time-series z-score both matter. Long/short momentum exploits return continuation
  and reversal at different horizons — well-documented as the single most persistent
  equity factor across markets.
- MACD (12/26/9): captures trend inflection. Normalize by volatility to make it
  comparable across instruments.
- RSI (14-period): momentum oscillator; values >70/<30 are mean-reversion candidates.
  Works best in range-bound environments; degrades in trending regimes.
- Rate of Change (ROC) at multiple periods; z-scored to remove absolute scale.

**Volatility features**
- Realized volatility: rolling standard deviation of log returns at 5d, 21d windows.
  Short/long ratio captures volatility regime shifts.
- ATR (Average True Range): high/low/close spread; measures intraday range.
- Parkinson estimator (uses daily high/low): more efficient than close-to-close vol.
- GARCH(1,1) fitted volatility forecast: useful for options-implied comparisons but
  requires fitted model per instrument — computationally heavier.
- VIX cross-asset: equity vol as a risk-off signal for crypto and FX carry.

**Volume and liquidity features**
- Volume-weighted price deviation: divergence between price trend and volume trend often
  precedes reversals.
- On-Balance Volume (OBV): cumulative volume directional signal.
- Volume z-score: current volume vs rolling average; spikes precede moves.
- For crypto: order book imbalance (bid volume / (bid + ask volume) at top-N levels)
  when exchange API exposes it. This is a genuine microstructure signal unavailable in
  equities at reasonable cost.
- For equities: short interest ratio, days-to-cover.

**Cross-asset and macro features**
- Yield spread (2s10s): regime feature; inverted = stress.
- Credit spreads (IG/HY OAS): risk-off indicator for equities and crypto.
- Dollar index (DXY): FX regime; strong dollar = EM headwind.
- Gold/oil ratio: macro stress indicator.
- Crypto-specific: funding rates (perpetual futures), open interest delta, BTC dominance
  ratio, stablecoin supply change.

**Event-driven binary features**
- Days-to/from earnings, dividend, FOMC meeting, index rebalance.
- Binary flag for news event (set by LLM sentiment agent, passed to classical model).
- These allow the classical model to learn that signals degrade near events — rather
  than requiring the LLM to suppress signals manually.

**Microstructure features (intraday only)**
- Bid-ask spread normalized by price.
- Trade arrival rate (orders per second) vs historical baseline.
- Price impact: return per unit of volume traded.
- Quote stuffing detection: sudden spike in message rate without trade execution.
- Available for crypto via WebSocket feeds to Binance, Coinbase Advanced, Kraken.
  Equities microstructure data at this level requires ITCH feeds — expensive.

### 3.2 Feature Engineering Principles for Multi-Asset

Different asset classes require different normalization:
- **Equities**: cross-sectional rank is almost always better than raw values (z-score
  per universe eliminates scale differences between small-cap and large-cap).
- **FX**: regime-normalize by conditioning on realized vol. A 0.5% daily return in
  USDJPY is very different in a 5-vol vs 15-vol environment.
- **Crypto**: 24/7 markets require time-of-day and day-of-week features explicitly;
  BTC weekend/Asia session dynamics differ from US hours.
- **ETFs**: price NAV premium/discount is a unique feature; sector rotation timing
  is a relative-strength feature within the ETF universe.

### 3.3 Point-in-Time Integrity

This is the single most common source of backtest leakage and must be enforced at
the data layer. Feature values must only use information available at the time of
the decision — no look-ahead. Specifically:
- Earnings data is typically available T+1 or T+2 after announcement.
- Index constituent lists change quarterly; use point-in-time index membership.
- Fundamental data (SEC filings) is released weeks after the period-end.

Kailash DataFlow is the correct layer for point-in-time enforcement — it handles
temporal consistency at the data model level. This is not a classical-quant concern
to solve; it is a data infrastructure concern.

---

## 4. ML Signal Models

### 4.1 Gradient Boosting: The Workhorse

**LightGBM** and **XGBoost** remain the dominant classical ML signal models in
quantitative trading as of 2026. LightGBM 4.6.0 (released February 2025) is the
current stable release. Both integrate directly with sklearn-style pipelines.

Why gradient boosting dominates over deep learning for alpha signals:
- Handles mixed feature types (continuous returns, binary event flags, categorical regime
  labels) natively without preprocessing.
- Naturally captures non-linear interactions and asymmetries (e.g., momentum works
  differently in high vs low vol regimes).
- Interpretable via SHAP values — critical for understanding why a signal fires and
  for regulatory/audit purposes.
- Fast inference (milliseconds per prediction) versus seconds for large neural nets.
- Robust to overfitting with well-tuned regularization; tree models are harder to
  overfit than sequence models on low-signal financial data.
- Does not require large datasets; 2–5 years of daily data is sufficient for
  reasonable model quality.

**Target construction** matters as much as feature engineering. Typical targets:
- Forward return (5d, 21d): raw return over the holding period.
- Directional binary: up/down, thresholded at ±X% to remove noise.
- Information Coefficient (IC) optimization: train to maximize rank correlation of
  prediction with realized return (Spearman IC), not MSE — this is more robust to
  outliers in financial data.
- Risk-adjusted return: forward return / realized vol, to penalize volatile strategies.

**Regime-conditional models**: fit separate models per regime (risk-on, risk-off,
trending, mean-reverting) rather than one model across all regimes. The regime label
comes from the HMM/changepoint layer (Section 5) — or from the LLM agent. This is a
key handoff point: the LLM's regime assessment determines which signal model tree is
activated.

**CatBoost**: worth noting for categorical features (e.g., sector, currency pair, ETF
category) without one-hot encoding — especially useful for multi-asset models where
instrument identity is a feature.

### 4.2 Sequence Models: Where They Help and Where They Don't

**LSTM and Transformer hybrids** have been applied to financial time series with
mixed results. The honest picture as of 2025 research:

Where sequence models genuinely add value:
- **Intraday order book dynamics**: price impact prediction from a sequence of
  order flow events is a natural sequence problem. LSTMs capture the temporal
  autocorrelation in microstructure better than gradient boosting.
- **Multi-horizon coherence**: a Transformer attending across multiple lookback windows
  simultaneously can capture cross-horizon interactions that require manual feature
  construction in gradient boosting.
- **Alternative data sequences**: earnings call audio transcripts (when embedded),
  satellite imagery time series, credit card spending sequences.

Where sequence models fail in practice:
- **Alpha decay**: financial time series are extremely low signal-to-noise. Models
  trained on historical sequences overfit to stylistic patterns that quickly decay.
  A gradient boosting model with good features typically beats an LSTM on
  out-of-sample financial returns.
- **Regime shifts**: sequence models trained on historical data perform poorly after
  structural breaks (COVID, Fed tightening cycle start). The pattern the model learned
  simply stops being present.
- **Data volume**: LSTMs and Transformers need large training sets. Daily data on 500
  instruments for 10 years is ~1.25M rows — small by ML standards. Intraday data helps
  but multiplies look-ahead risk and compute.
- **Interpretability**: a Transformer attention map does not explain a trade to a risk
  manager. SHAP on gradient boosting does.

**Practical recommendation**: use gradient boosting as the primary signal model, with
sequence models as complementary signals for specific intraday or alternative-data
contexts. Do not build the core alpha engine on LSTMs.

**xLSTM**: recent 2025 research (Krassovitskiy et al.) reports Sharpe ratios of 1.79
over 2010–2025 on trend-following strategies using xLSTM-based architectures with
volatility-normalized MACD inputs. This is directionally promising but single-study;
needs replication on out-of-sample periods including 2022–2025.

### 4.3 Online Learning for Intraday

For intraday signals that need to adapt continuously without full retraining:

**River** (Python) is the production-grade online ML library (merger of creme and
scikit-multiflow). It provides:
- Hoeffding Trees: decision tree equivalent that updates per sample.
- ADWIN, DDM, EDDM: built-in drift detectors that trigger model updates when the
  data distribution shifts.
- Streaming pipelines with normalization, preprocessing, and feature extraction.

Use case in trade-maxxin: an intraday regime detector that updates every 5 minutes
using the latest L2 order book data, feeding the execution layer with a current
microstructure state estimate. This runs alongside the batch-trained gradient boosting
signal, not instead of it.

### 4.4 Reinforcement Learning: Promise and Reality

RL (PPO, SAC, TD3) has been applied to portfolio optimization and execution. The
realistic assessment:

Where RL works:
- Execution optimization: learning to minimize market impact for large orders via
  adaptive slicing, beyond what TWAP/VWAP achieves. This is a genuine RL use case
  with a tractable reward signal (implementation shortfall).
- Position sizing as a learned policy: given a signal score and current portfolio
  state, RL learns a sizing policy that accounts for transaction costs, path dependency,
  and non-linear objectives (e.g., max Sharpe with tail-risk constraint).

Where RL fails in practice:
- End-to-end "learn to trade" from raw prices: the state space is too high-dimensional,
  the reward signal is too noisy, and training stability is poor without careful reward
  shaping.
- Multi-asset portfolio management: the combinatorial action space becomes intractable.

For trade-maxxin: RL execution algo is a Phase 2 consideration for the intraday desk.
TWAP/VWAP/IS cover the immediate need.

---

## 5. Regime Detection

Regime detection is the bridge between the LLM's narrative view and the classical
signal layer. It answers: "what kind of market environment are we in, numerically?"

### 5.1 Hidden Markov Models (HMM)

HMMs model the market as transitioning between a small number of latent states (2–4
is practical), each with its own return and volatility distribution. The observable
inputs are returns and/or volatility; the hidden states are the regimes.

**Why HMMs work for regime detection**:
- They capture the stylized fact that volatility clusters and markets switch between
  distinct behavioral modes (trending/low-vol, choppy/high-vol, crisis).
- The Viterbi algorithm provides the most likely regime sequence; the forward-backward
  algorithm provides regime probabilities, not just a hard label.
- Latent state transitions are Markovian — the probability of transitioning to a new
  regime depends only on the current regime, which is a reasonable first-order
  approximation.

**Python implementation**: `hmmlearn` (sklearn-compatible API) is the standard library.
Fit on (return, vol) 2-tuple per bar. 2-state model (risk-on/risk-off) is the most
robust; 3-state (low-vol trending, high-vol mean-reverting, crisis) adds information
but requires more data to fit stably.

**Limitation**: HMMs assume regime transitions follow fixed probabilities. In practice,
regimes change based on macro events (Fed announcements, geopolitical shocks) that
the HMM cannot anticipate from price data alone. This is where the LLM adds genuine
value — it can override the HMM's regime assessment based on news context. This is a
clean, concrete handoff.

### 5.2 Changepoint Detection

Changepoints detect structural breaks in a time series — moments where the statistical
properties shift. Unlike HMMs (which assume a fixed number of regimes), changepoint
methods find when a new regime began without pre-specifying the number.

**Libraries**:
- `ruptures` (Python): offline changepoint detection. PELT algorithm is efficient
  (O(n) search) and identifies optimal breakpoints in returns or vol series.
- `bayesian_changepoint_detection`: online Bayesian approach; provides a posterior
  probability that a changepoint occurred at each time step.
- River's ADWIN and DDM for online/streaming changepoint detection.

**Use case**: detect that the model's feature space has shifted (changepoint in the
feature distribution) — this triggers the drift detection pipeline, not the trade
signal directly.

### 5.3 Clustering-Based Regime Detection

k-means or Gaussian Mixture Models (GMM) on rolling feature vectors (returns, vol,
macro indicators) can identify 4–6 distinct market regimes without any temporal
structure assumption.

Advantage over HMM: no Markov assumption; regimes can recur in any order.
Disadvantage: no transition probability; cannot produce "probability of entering regime
X next week."

**Practical approach**: use HMM for real-time regime labeling (online inference) and
GMM clustering as a research/backtesting tool to characterize what each regime looks
like historically before designing signals for it.

### 5.4 The LLM + Regime Model Interplay

The HMM provides a data-driven regime estimate. The LLM provides a narrative-driven
regime assessment. These can conflict, and both should be surfaced to the HITL gate:

```
HMM: "RISK_ON (probability 0.83)"
LLM: "Fed signal hawkish; narrative suggests regime shift to RISK_OFF incoming"
HITL prompt: "HMM says risk-on, LLM says risk-off turning. Override?"
```

When running autonomously (no HITL), the meta-allocator agent must have a policy for
resolving conflicts — e.g., "weight LLM regime at 30% when HMM confidence > 0.7."
This policy should itself be a learned/tuned parameter, not a hardcoded rule. But the
default safe behavior is: when HMM and LLM disagree, reduce position sizes by the
disagreement factor and flag for review.

---

## 6. Forecasting: What Classical Models Can and Cannot Predict

This section is intentionally honest about limits, because overconfident forecasting
is the primary source of backtest-to-live performance gaps.

### 6.1 What Classical Models Can Forecast with Reasonable Confidence

- **Volatility**: GARCH models, realized volatility estimators, and even simple
  rolling-window vol estimates have genuine forecasting power. Tomorrow's volatility
  is meaningfully predicted by today's volatility (ARCH effects). This is the most
  robust classical forecast in finance.
- **Correlation structure**: covariance matrices change regime-to-regime but are
  estimable with shrinkage estimators (Ledoit-Wolf) and factor models (PCA, fundamental
  factors). Useful for portfolio optimization.
- **Momentum signals**: return continuation at 1–12 month horizons is documented in
  equities, FX, commodities, and crypto. The signal is noisy but real and persistent.
- **Microstructure**: bid-ask spread, order imbalance, and trade arrival rate predict
  very short-horizon price moves (seconds to minutes). The signal is strongest and
  fastest; it also decays fastest.
- **Factor exposures**: cross-sectional sorting on value, quality, momentum, low-vol
  factors generates consistent (if slowly eroding) premia in equities and ETFs.

### 6.2 What Classical Models Cannot Reliably Forecast

- **Return direction over single days**: R² values on daily return prediction are
  typically 0.001–0.01. The model is right slightly more often than chance, not
  dramatically right. Strategy profitability depends on compounding tiny edges.
- **Regime turning points**: the moment a bull market ends or a crisis begins is not
  predictable from prior price data alone. Classical models detect regime transitions
  *after* they have started, not before. This is why LLM narrative context (reading
  Fed statements, credit markets) is structurally valuable for the *anticipation* layer.
- **Black swans**: COVID, Lehman, flash crashes — events with no historical precedent.
  No classical model trained on history predicts them. Risk management must assume
  they occur (stress testing, position limits) rather than hoping to forecast them.
- **Individual stock price direction more than a few days ahead**: beyond the momentum
  holding period, individual stock return predictability approaches zero. Factor models
  work cross-sectionally (which stocks will outperform the average) not at the
  individual level.

### 6.3 The Honest Expectation: Small Consistent Edges

A well-constructed classical signal model should target:
- IC (Information Coefficient) of 0.05–0.10 on daily equity signals — this is
  good, not great. IC of 0.10+ is excellent and difficult to sustain.
- Sharpe ratio of 0.8–1.5 before transaction costs on a single strategy.
- After costs, target 0.5–1.0 for intraday, 0.8–1.5 for multi-day systematic.
- Alpha above 0.5 IC is high enough to be exploitable; below that, cost efficiency
  and diversification matter more than signal quality.

The compounding of many small edges across multiple strategies (meta-allocation) is
how the desk targets high Sharpe, not from any single strategy being exceptional.

---

## 7. Factor Models and Where Classical Alpha Is Thin vs Strong

### 7.1 Where Classical Alpha Is Genuinely Strong

**Momentum (cross-sectional and time-series)**: the most robust anomaly in empirical
finance. Works in equities (Jegadeesh/Titman), FX (carry + momentum), commodities,
and crypto. Survives even after being widely known. Mechanism: behavioral biases
(herding, underreaction) that persist because they are hard to arbitrage without
absorbing drawdowns.

**Volatility and mean-reversion**: short-horizon return autocorrelations are negative
(prices mean-revert over days due to market microstructure — bid-ask bounce,
liquidity provision). Medium-horizon momentum exists alongside short-horizon
mean-reversion. These operate at different timescales and can be combined.

**Carry**: higher-yielding FX pairs outperform lower-yielding ones over time (FX
carry trade). Analogously, crypto funding rates create a carry signal. Both are
real and persistent but subject to sharp crash risk.

**Crypto-specific signals**: funding rate extremes (very high positive = long crowded
= fade), exchange netflow (large outflows to cold wallets = supply reduction = bullish),
BTC dominance shifts, perpetual vs spot basis. These are young markets with less
efficient information aggregation — genuine alpha is available, though it decays faster
than in equities.

**ETF rotation**: sector rotation and factor-tilt ETFs create predictable flows (e.g.,
end-of-month rebalancing, index reconstitution). These are mechanical and exploitable.

### 7.2 Where Classical Alpha Is Thin (Factor Zoo Problem)

The factor zoo problem is acute: hundreds of factors have been "discovered" in academic
literature, most of which do not survive out-of-sample testing or realistic transaction
cost assumptions. Key observations:

- **Value factor**: severely underperformed from 2018–2022. Disputed whether it is
  dead or merely long a recovery cycle. Book-to-market ratios are less meaningful in
  an intangibles-heavy economy. Requires careful implementation (sector-neutral,
  quality-adjusted).
- **Low-volatility anomaly**: increasingly crowded. When enough capital piles into
  low-vol ETFs, the anomaly becomes self-defeating as prices of low-vol stocks are
  bid up.
- **Generic technical indicators (RSI, MACD) as standalone signals**: so widely used
  that any pure signal based on them is arbitraged. They still have value as *features
  in a composite model*, not as signals in isolation.
- **Short-term reversal in equities**: very real but killed by transaction costs at any
  reasonable portfolio size. The trading cost to capture it exceeds the gross return.

**The crowding risk**: as documented in the 2025 Resonanz Capital quant unwind analysis,
similar data, feature engineering, and economic signals produce similar portfolios among
quant funds. A crowding event causes correlated deleveraging — signals that look
uncorrelated historically become correlated in a crisis. The meta-allocator must monitor
factor exposures for crowding.

### 7.3 Multi-Asset Advantage for Reducing Crowding

The multi-asset scope of trade-maxxin (crypto + FX + equities + ETFs) is a structural
advantage here. Factor crowding is primarily an equities problem. By diversifying across
asset classes with different investor bases and different signal mechanisms, the desk
naturally reduces its exposure to any single crowded factor.

---

## 8. Portfolio Optimization

### 8.1 Mean-Variance (Markowitz)

The foundational framework: given expected returns and a covariance matrix, find the
weight vector that maximizes Sharpe (or minimizes variance at a target return).

**Problem in practice**: mean-variance optimization is extremely sensitive to the
input estimates. Small errors in expected returns lead to large swings in optimal
weights ("error maximization"). In real trading:
- Expected returns estimated from historical signals have high estimation error.
- The covariance matrix is better estimated (Ledoit-Wolf shrinkage reduces error),
  but still noisy, especially in high-dimensional portfolios.
- Resulting portfolios are often highly concentrated and unstable.

**When to use MV**: when expected return estimates are high-confidence (e.g., from a
strong signal with high IC and long history). Add regularization: long-only
constraints, maximum position limits, turnover limits. The objective should penalize
turnover explicitly.

**Python**: `PyPortfolioOpt` (actively maintained; supports Black-Litterman, HRP,
mean-variance, Ledoit-Wolf covariance). `cvxpy` for custom constraint specifications.
`Riskfolio-Lib 7.3` (current as of 2025; 26 convex risk measures, Black-Litterman
Bayesian, HRP/HERC with 37 risk measures).

### 8.2 Black-Litterman Model

Black-Litterman addresses MV's sensitivity by blending a prior (market equilibrium
implied returns derived from market-cap weights) with subjective views (e.g., "I
believe AAPL will outperform SPY by 3% over the next month"). The result is a
posterior expected return that is a weighted combination of the prior and the views,
with uncertainty proportional to confidence in each view.

**Key advantage for trade-maxxin**: the LLM's trade thesis can be expressed as a
Black-Litterman view directly. "The LLM believes EUR/USD has a 60% probability of
rising 1.5% in the next 10 days based on rate differential narrative" maps to a
view vector with a confidence parameter. This is a natural, principled LLM → classical
handoff for position sizing.

```python
# Example: LLM thesis becomes a Black-Litterman view
views = {
    "EURUSD": 0.015  # 1.5% expected return over horizon
}
view_confidences = {
    "EURUSD": 0.60   # LLM confidence in the thesis
}
# PyPortfolioOpt translates this into the P, Q, Omega matrices
from pypfopt import BlackLittermanModel
bl = BlackLittermanModel(cov_matrix, pi=market_prior, absolute_views=views)
bl_weights = bl.bl_weights(risk_aversion=2.5)
```

### 8.3 Hierarchical Risk Parity (HRP)

HRP (Lopez de Prado 2016) uses hierarchical clustering on the correlation matrix to
build portfolios that are robust to estimation error — it does not require expected
returns at all, only a covariance matrix. The algorithm:
1. Cluster assets by correlation similarity (single-linkage hierarchical clustering).
2. Allocate risk inversely proportional to cluster variance.
3. Assign weights that are diversified across the cluster hierarchy.

**When HRP wins over MV**:
- When expected return estimates are unreliable (always true to some extent).
- When the portfolio has many correlated assets (e.g., a multi-ETF portfolio where
  sector ETFs are highly correlated).
- For the meta-allocator: allocating capital across strategies that have long histories
  but uncertain forward expected returns.

**When HRP loses**:
- When strong, high-confidence views exist and should dominate (use BL instead).
- HRP ignores expected returns entirely — a portfolio of strategies with very
  different Sharpe ratios should not be weighted purely on risk.

**Recommendation**: use HRP as the default allocator for the strategy meta-portfolio
(allocating capital across the desk's strategies). Use Black-Litterman when the LLM
has a high-confidence thesis that should tilt the weights.

### 8.4 Kelly Criterion and Fractional Kelly

The Kelly criterion maximizes long-run wealth growth: bet a fraction of capital equal
to edge/odds. For a Sharpe S, Kelly fraction ≈ S/σ where σ is annualized vol.

In practice, Kelly over-bets aggressively. Fractional Kelly (25–50% of full Kelly)
is the industry norm — reduces variance at the cost of slightly lower long-run growth.

The Kelly fraction provides an objective, mathematically grounded answer to "how much
should I bet?" that the LLM should receive as a fact, not reason about independently.

### 8.5 Covariance Matrix Estimation

All portfolio optimization methods depend on the covariance matrix. Key choices:
- **Ledoit-Wolf shrinkage**: shrinks sample covariance toward a structured target
  (constant correlation, identity). Standard best practice; available in `sklearn` and
  `PyPortfolioOpt`.
- **Factor model covariance**: estimate returns via a factor model (PCA or fundamental
  factors), then covariance = factor_cov + idiosyncratic_cov. More stable for large
  portfolios (hundreds of instruments).
- **DCC-GARCH**: dynamic conditional correlation; captures time-varying correlations.
  Better for regime-aware optimization but more complex. Useful for the risk management
  layer (detecting when correlations spike, e.g., in crisis).

---

## 9. Execution Algorithms

### 9.1 Context

The locked scoping explicitly rules out true HFT/market-making. The execution layer
for trade-maxxin needs to:
- Minimize market impact on entries and exits.
- Be broker-API compatible (not exchange-level direct market access).
- Handle crypto (24/7, fragmented across venues), equities (market hours, single
  primary venue per instrument), and FX (24/5, OTC).

The TRADE 2025 Algorithmic Trading Survey found 74% of hedge funds use VWAP and 42%
use TWAP — these remain the dominant execution algorithms for institutional asset
managers.

### 9.2 TWAP (Time-Weighted Average Price)

Splits an order into equal slices across a time window. Simplest implementation:
```python
def twap_schedule(total_qty, window_minutes, interval_minutes=5):
    n_slices = window_minutes // interval_minutes
    slice_qty = total_qty / n_slices
    return [(i * interval_minutes, slice_qty) for i in range(n_slices)]
```

Advantages: predictable, easy to explain, low implementation risk.
Disadvantage: ignores volume profile; all else equal, VWAP achieves better average
price than TWAP by concentrating trades when the market is more liquid.

Use TWAP for: small orders where participation rate is not a concern, illiquid markets
where predicting volume is unreliable (small-cap equities, emerging market FX).

### 9.3 VWAP (Volume-Weighted Average Price)

Targets execution at or better than the volume-weighted average price over the trading
window. Requires a volume forecast (historical intraday volume profile per instrument).

Implementation: pre-compute historical volume profile (% of daily volume by 5-minute
bucket), scale to current order size, execute slices proportionally.

Advantages: reduces timing risk by tracking the market's natural rhythm; better than
TWAP when volume profile is predictable.
Disadvantage: requires accurate volume forecast; crypto markets have less stable
intraday volume patterns than equities.

### 9.4 Implementation Shortfall (IS)

IS minimizes the difference between the decision price (when the trade was decided)
and the execution price, accounting for both market impact and timing risk.

IS algorithms balance:
- **Urgency** (execute faster to reduce timing risk / price drift away from decision)
- **Patience** (execute slower to reduce market impact)

The optimal IS trajectory depends on the volatility of the instrument (higher vol →
more urgent; price drift risk dominates) and the market impact coefficient (larger
order relative to market volume → more patient).

IS is the theoretically correct objective when the LLM/signal has identified a specific
entry price target and time sensitivity. For event-driven swing trades (the LLM's sweet
spot), IS is the right execution algorithm because the trade thesis has a specific
timing window.

**2025 best practice**: BESTEX Research's IS Zero approach reframes VWAP execution as
an IS minimization problem, achieving lower implementation shortfall by dynamically
adjusting participation rate based on real-time price drift vs. prediction.

### 9.5 Execution Layer Design

For trade-maxxin the execution layer should be:
1. A strategy-level execution request: `{instrument, direction, quantity, horizon, urgency}`
2. An algorithm selector: maps (horizon, urgency, asset_class) → (TWAP/VWAP/IS)
3. A schedule generator: produces (time, quantity) pairs
4. An order router: sends slices to broker API (Alpaca for equities/crypto, IBKR for
   full multi-asset coverage)
5. An execution quality tracker: records VWAP achieved vs market VWAP; slippage vs
   decision price; feeds back to signal layer for cost-adjusted signal scoring

The execution layer is a Kailash workflow with nodes for each step. It must be async
(non-blocking) because live order management requires concurrent monitoring.

---

## 10. Drift Detection and Retraining

### 10.1 Why Drift Is Acute in Financial Markets

The 2024 Evidently AI survey found 32% of production ML pipelines experience
distributional shifts within six months. Financial models face this more acutely than
most domains because:
- Markets evolve as participants adapt to the same signals being available to everyone.
- Macro regime changes (rate cycle shifts, liquidity regime changes) alter the
  statistical properties of every feature.
- Alpha decays structurally: a profitable signal is arbitraged away as more
  participants discover and trade it.

### 10.2 Drift Detection Methods

**Statistical tests on feature distributions**
- Kolmogorov-Smirnov test: compares cumulative distributions of feature X in
  training vs recent production. Sensitive to any distributional shift.
- Population Stability Index (PSI): standard in credit risk; measures whether the
  distribution of a feature has shifted materially. PSI < 0.1 = stable;
  0.1–0.2 = monitor; > 0.2 = investigate.
- Covariate drift in the feature space signals that the model's training environment
  no longer matches live conditions.

**Performance-based drift (most reliable)**
- Rolling IC (Information Coefficient): track the 63-day rolling IC of each signal.
  If IC drops below a threshold (e.g., below 0.02 for a signal historically at 0.07),
  flag for retraining.
- Drawdown-based trigger: if a strategy enters a drawdown exceeding N×historical
  max, reduce position size and queue retraining.
- CUSUM (Cumulative Sum) control charts: monitor cumulative P&L deviation from
  expected. Classical quality-control technique; detects gradual degradation before
  it becomes a crisis.

**Online drift detectors (River)**
- ADWIN (Adaptive Windowing): detects concept drift by comparing statistics across
  adaptively-sized windows. Ideal for intraday streaming signals.
- DDM/EDDM: monitor error rate for classification tasks; trigger on statistically
  significant error rate increase.

### 10.3 Retraining Protocol

Retraining is not automatic. The drift detector flags; the LLM or human decides. The
policy ladder:
1. **Drift detected** → reduce position size by 50%; notify LLM meta-allocator.
2. **LLM assesses** → determines whether this is expected (regime change the LLM
   anticipated) or anomalous (unexpected structural break).
3. **If expected**: retrain on expanded window including the new regime. Validate
   on held-out recent data before restoring full position size.
4. **If anomalous**: reduce to paper-only until cause is diagnosed. May require
   signal retirement or fundamental redesign.
5. **Never retrain blindly**: a model retrained on a crisis period may overfit to
   that crisis and perform poorly post-recovery.

This drift → assess → retrain loop is a workflow in Kailash with scheduled monitoring
nodes and HITL approval gates for step 3–4.

---

## 11. The LLM ↔ Classical Handoff: Definitive Interface Specification

Pulling together all the above, the clean interface between the LLM layer and the
classical layer is defined precisely here to avoid architectural ambiguity:

### 11.1 LLM → Classical (LLM Provides, Classical Consumes)

| Signal | Type | Example | Classical Consumer |
|--------|------|---------|-------------------|
| Regime label | string enum | "RISK_OFF" | Gradient boosting model selector; HRP risk budget |
| Regime confidence | float [0,1] | 0.72 | Position size multiplier; regime-blend weight |
| Narrative tags | list[string] | ["fed_hawkish"] | Event binary features; signal filter |
| Thesis approval | boolean | True | Gate on signal → order pipeline |
| Risk appetite multiplier | float [0,2] | 0.6 | Applied to Kelly fraction; max position limit |
| Strategy filter | list[string] | ["carry_fade"] | Meta-allocator strategy enable/disable |
| BL views | dict[str,float] | {"EURUSD": 0.015} | Black-Litterman optimizer |
| BL confidence | dict[str,float] | {"EURUSD": 0.6} | BL omega matrix (view uncertainty) |

### 11.2 Classical → LLM (Classical Provides, LLM Reasons About)

| Signal | Type | Example | LLM Use |
|--------|------|---------|---------|
| Signal score | float | 0.73 | Context for thesis validation |
| Model confidence | float | 0.65 | Input to trade sizing recommendation |
| HMM regime | string | "RISK_ON (p=0.83)" | Comparison vs LLM's own regime view |
| Portfolio risk metrics | dict | {"var_1d": 0.012} | Input to HITL risk presentation |
| Drift alert | string | "EURUSD_momentum degraded" | Trigger for LLM regime reassessment |
| IC rolling | float | 0.031 | Signal health metric for LLM reporting |
| Execution quality | dict | {"slippage_bps": 4.2} | Strategy cost awareness |
| P&L attribution | dict | {"momentum": 0.6} | LLM portfolio review synthesis |

### 11.3 What the LLM Must NOT Do With Classical Outputs

- Override a signal score with its own price prediction ("I think BTC is going higher").
- Modify model weights or feature importance.
- Bypass a risk limit because it "believes" in the trade.
- Interpret a low IC as "the model is wrong, I should trade more" — low IC means the
  model's edge is thin; the correct response is to reduce sizing.

The LLM reasons about *why* signals are performing well or poorly, *what* the
narrative context implies for regime, and *whether* a proposed trade aligns with the
thesis. It does not perform the numeric optimization itself.

---

## 12. Kailash ML Mapping

The Kailash ML framework is the mandatory substrate for all classical ML work in
trade-maxxin. From the project rules (framework-first directive): raw sklearn/pytorch
for training/inference/drift/AutoML is BLOCKED.

### 12.1 What Kailash ML Covers

Based on the platform description:
- **Training lifecycle**: feature pipeline → model training → cross-validation →
  evaluation. Wraps sklearn/XGBoost/LightGBM models in workflow nodes.
- **Inference**: registered models called via workflow nodes; point-in-time feature
  injection; output standardization.
- **Drift monitoring**: drift detection nodes that wrap statistical tests and River
  detectors; alert routing.
- **AutoML**: hyperparameter optimization (likely Optuna/Hyperopt under the hood).
- **Classical ML**: gradient boosting, ensemble methods, linear models — the full
  sklearn-compatible surface.

### 12.2 What Belongs in Kailash ML vs Other Frameworks

| Concern | Kailash Framework |
|---------|------------------|
| Feature engineering pipeline | **ML** (feature nodes) + **DataFlow** (data access) |
| Signal model training | **ML** (training lifecycle) |
| Signal model inference | **ML** (inference nodes) |
| Portfolio optimization | **ML** (optimization nodes) or Core SDK (custom workflow) |
| Execution algorithms | **Core SDK** (workflow nodes for order scheduling) |
| Drift detection | **ML** (drift nodes) |
| HITL approval gates | **Nexus** (HITL channel) + **PACT** (autonomy ladder) |
| Regime detection (HMM/clustering) | **ML** (classical model nodes) |
| Online learning (River) | **ML** (streaming model nodes) |
| Audit/logging of decisions | **PACT** (immutable audit trail) |
| LLM signal reasoning | **Kaizen** (agent nodes) |

### 12.3 Key Implementation Pattern

```python
# Workflow pattern: feature → signal → risk → portfolio
from kailash import WorkflowBuilder

workflow = WorkflowBuilder()

# Feature engineering (ML)
workflow.add_node("FeatureEngineeringNode", "features", {
    "lookbacks": [5, 21, 63],
    "feature_types": ["momentum", "volatility", "volume"]
})

# Regime detection (ML)
workflow.add_node("HMMRegimeNode", "regime", {
    "n_states": 3,
    "model_path": "models/hmm_v2.pkl"
})

# Signal model (ML)
workflow.add_node("LightGBMInferenceNode", "signal", {
    "model_path": "models/lgbm_momentum_v4.pkl",
    "regime_conditional": True  # uses regime output to select sub-model
})

# Portfolio optimization (ML)
workflow.add_node("HRPOptimizationNode", "weights", {
    "method": "HRP",
    "cov_estimator": "ledoit_wolf"
})

# Connections
workflow.connect("features", "result", "regime", "features")
workflow.connect("features", "result", "signal", "features")
workflow.connect("regime", "label", "signal", "regime_context")
workflow.connect("signal", "scores", "weights", "signals")

# Execute
runtime = LocalRuntime()
results, run_id = runtime.execute(workflow.build())
```

---

## 13. Honest Assessment: Where Classical Alpha Is Real vs Thin

### Strong (pursue confidently)
- Momentum signals in equities, FX, crypto at 1–12 month horizons.
- Volatility forecasting (GARCH/realized vol).
- Crypto funding rate extremes as mean-reversion signals.
- Intraday order flow imbalance (crypto L2 available via exchange APIs).
- ETF sector rotation (relative strength momentum within ETF universe).
- FX carry (explicit yield differential).

### Moderate (valuable with care and cost control)
- Value factors in equities (needs quality adjustment; avoid pure book/market).
- Short-term mean reversion (need very low transaction costs; viable in crypto
  with small position sizes where spreads are narrow).
- Cross-asset macro signals (DXY, credit spreads) as regime context — good signal
  for *which* strategies to run, not directly for sizing.
- News sentiment (when LLM-generated and structured correctly for classical model).

### Thin (approach with skepticism)
- Generic technical indicators as standalone signals (RSI crossovers, MACD signals)
  — heavily crowded, near-zero standalone edge.
- Individual stock prediction beyond 5 days — R² near zero; if you "predict" correctly
  it is usually luck or look-ahead bias.
- Deep learning end-to-end price prediction — theoretical but empirically weak in
  finance versus gradient boosting with good features.
- Short-term reversal in liquid equities — real but killed by transaction costs
  unless position sizes are tiny.

### Structural Edge Relative to Solo Equity Quants
Trade-maxxin's multi-asset scope creates diversification benefits that a single-asset
quant fund cannot replicate. FX carry and crypto funding signals are structurally
different from equity momentum — low correlation. The meta-allocator's job is
preserving this uncorrelated diversity, not concentrating into whatever is working
at the moment.

---

## 14. Key Risks and Open Questions

### Risks
1. **Backtest overfitting**: the richest feature engineering risk. More features → more
   overfitting. Discipline: walk-forward testing, out-of-sample validation, Sharpe ≥ 1.5
   before live, IC stability across time periods.
2. **Transaction cost underestimation**: most backtests underestimate real costs.
   Crypto: assume 5–10 bps per round trip on major pairs; equities: assume 10–15 bps;
   FX: 1–3 pips depending on instrument and broker. Build cost models into signal
   net-IC calculations.
3. **Model-market circularity**: if the desk grows, its own signals affect prices,
   which feed back into the model. Not an immediate concern at personal capital scale,
   but must be designed for (use impact-adjusted signal scores from day one).
4. **HMM regime lag**: HMMs detect regimes after they begin, not before. The lag is
   typically 5–15 bars. Build in regime-uncertainty buffering — reduce sizes during
   uncertain transitions.
5. **Crowded factors in crypto**: as crypto matures, its alpha decays toward equity
   levels. Funding rate signals were excellent in 2020–2022; they are more widely
   traded now. Continuous signal monitoring is essential.

### Open Questions (for architecture phase)
1. What is the minimum viable signal monitoring frequency? Daily batch for position
   strategies; 5-minute for intraday?
2. How many parallel signal models can Kailash ML handle in the same workflow without
   latency concerns for intraday?
3. Does Kailash ML wrap River for online learning, or does River operate as a separate
   streaming pipeline?
4. What is the retraining cadence policy: time-triggered (monthly) or drift-triggered?
   Both have merits; drift-triggered is more adaptive but risks data snooping.
5. For Black-Litterman integration: how does the LLM agent surface views to the
   optimization node? Via a structured JSON tool call output persisted to DataFlow,
   then read by the optimization workflow?

---

## Summary

The classical quant layer for trade-maxxin covers: (1) feature engineering on price,
volume, and cross-asset data per asset class; (2) gradient boosting (LightGBM,
XGBoost) as the primary signal model, supplemented by sequence models for specific
intraday tasks; (3) HMM and changepoint detection for regime labeling; (4) honest
forecasting with calibrated expectations (momentum and vol are forecastable; prices
are not); (5) Black-Litterman and HRP for portfolio optimization with LLM view
integration; (6) TWAP/VWAP/IS for execution per strategy urgency; and (7) drift
detection with a retrain-or-retire policy gate. The clean LLM handoff is precisely
specified: the LLM provides a typed structured payload (regime label, confidence,
thesis approval, BL views) and the classical layer provides numeric outputs (signal
scores, risk metrics, drift alerts). All implementation routes through Kailash ML.
