# Strategy Taxonomy — trade-maxxin

**Research file** | Authored: 2026-06-25 | Status: Draft for `/analyze` phase

Grounds: `01-analysis/00-scoping.md` (LOCKED). All strategy selections and AI-role assignments
flow from the locked vision: LLMs own the fuzzy/unstructured/strategic layer; classical AI owns
the numeric/fast/disciplined layer. Neither substitutes for the other.

---

## 0. How to Read This Document

This taxonomy maps the full strategy space across **3 horizons × 4 asset classes**. Each strategy
family covers:

- **What it does** — the core alpha thesis
- **Classical AI role** — signal extraction, sizing, execution (fast, numeric, disciplined)
- **LLM role** — context, veto, hypothesis, narrative, regime (fuzzy, unstructured, strategic)
- **LLM benefit rating** — how much LLM augmentation shifts the edge vs. pure-classical
- **Data needs** — what feeds the strategy
- **Risk/return profile** — expected characteristics
- **Capital efficiency** — leverage, margin, position sizing dynamics
- **Investor type served** — which persona this strategy resonates with

The **meta-allocator agent** (Section 4) sits above all families and is where LLM reasoning
is most structurally load-bearing.

---

## 1. Horizon 1 — Intraday Systematic (Minutes to Hours)

**Scope clarification (from locked scoping D3):** This is NOT true HFT or market-making.
Latency target is seconds-to-minutes, not microseconds. Crypto and FX are the primary
theaters (24/7 liquidity, leverage, no market-hours gaps). Equities and ETFs play a
secondary intraday role where warranted.

The LLM role at this horizon is **veto and context**, not signal generation. The clock speed
of intraday decision-making is incompatible with LLM inference latency at the per-trade
level. LLMs operate at the session/regime level: set the context at day-open, flag
macro/news events that warrant halting or scaling, veto systematic trades when the
environment reads as anomalous.

---

### 1.1 Momentum / Trend-Continuation (Intraday)

**Alpha thesis:** Prices exhibit short-horizon autocorrelation — a move in progress tends to
continue for a period before exhausting. Intraday momentum in crypto is particularly
pronounced due to retail-driven momentum chasing and liquidation cascades that amplify
directional moves.

**Classical AI role (PRIMARY):**
- Signal generation: rate-of-change, MACD, volume-weighted price momentum, order-flow
  imbalance, tape reading signals
- Entry timing: breakout confirmation with volume, momentum threshold filters
- Position sizing: volatility-adjusted (ATR-based), Kelly-derived
- Exit: time-based decay, stop-loss, momentum exhaustion reversal signal
- Execution: TWAP/VWAP slicing to minimize impact

**LLM role (SECONDARY — veto + context):**
- Morning regime assessment: "Is today's macro backdrop consistent with trend-continuation
  working? (e.g., risk-on, no scheduled high-impact events in the next 2h)"
- News veto: flag if a breaking story makes the current momentum signal suspect
  (e.g., BTC pumping into a regulatory announcement — fade the pump, not follow it)
- Regime label: bull-trending / choppy / event-driven — used to scale exposure, not pick trades

**LLM benefit rating:** LOW-MEDIUM. The classical signal is the edge; LLM adds value primarily
by avoiding the worst regime mistakes. Research (MetaPS, 2025) shows LLMs can adaptively
concentrate on momentum in favorable regimes while deprioritizing it in chop, improving
risk-adjusted returns. But the marginal contribution is risk reduction, not alpha generation.

**Asset class fit:**
- Crypto (PRIMARY) — 24/7, high volatility, liquidation cascades amplify momentum
- FX (PRIMARY) — trend-following well-established in FX; intraday momentum especially in
  London/NY crossover sessions
- Equities (SECONDARY) — open-to-close momentum, gap strategies; more competitive
- ETFs (TERTIARY) — intraday ETF momentum meaningful only for leveraged/inverse ETFs

**Data needs:** 1m/5m OHLCV, order book depth, trade tape, funding rates (crypto),
open interest (crypto/FX futures), volume profiles

**Risk/return profile:** High Sharpe in trending regimes, sharp drawdowns in choppy/reversing
regimes. Typical live Sharpe 0.8–1.5 net of costs. Positive skew in crypto (liquidation cascade
events produce outsized wins). Negative skew in equities (gap reversals).

**Capital efficiency:** High. Leverage available (crypto 5–20×, FX 10–50×). Position turnover
is multiple times per session — capital recycled rapidly.

**Investor type served:** Active traders comfortable with daily P&L swings; crypto-native
audience; systematic quant audience.

---

### 1.2 Mean Reversion / Short-Term Reversal (Intraday)

**Alpha thesis:** After a sharp move, prices tend to revert. In liquid markets, temporary
imbalances — large market orders, stop-hunt runs, liquidation cascades that overshoot —
create predictable reversion setups. The edge is in identifying overshoot conditions, not
in following the move.

**Classical AI role (PRIMARY):**
- Signal generation: Z-score of price vs. rolling mean, RSI extremes, Bollinger Band
  breaches, funding rate extremes (crypto), spread widening vs. fair value
- Entry filter: confirm overshoot via volume spike + order flow reversal
- Position sizing: mean-reversion signals are typically smaller positions than momentum
  (risk of "catching falling knives")
- Risk: tight stops above/below the overshoot extreme; time-based exits if mean-reversion
  does not materialize within N minutes

**LLM role (SECONDARY — context and regime gating):**
- Regime check: mean reversion works poorly in strong directional regimes; LLM assesses
  whether the "sharp move" is a genuine overshoot or the start of a new trend
- News triage: is the move news-driven (trending continuation) or noise-driven (reversion likely)?
- Interaction with on-chain data (crypto): is a liquidation cascade still unfolding, or has it
  exhausted? LLM synthesizes qualitative signals.

**LLM benefit rating:** MEDIUM. The classical signal is well-understood and competitive. The LLM
"trending vs. overshoot" judgment is the genuinely hard call that separates a losing mean-reversion
trade from a winning one. This is a productive LLM use-case: a fuzzy qualitative judgment that
is structural to the strategy's success.

**Asset class fit:**
- Crypto (PRIMARY) — funding rate extremes, liquidation cascades create frequent clean
  mean-reversion setups. On-chain perp data is now a leading indicator for CEX liquidation
  cascades (verified 2026 market data: $386M BTC liquidated in single session, May 2026)
- FX (PRIMARY) — intraday FX mean reversion (Asian session ranges, London breakout fades)
- Equities (PRIMARY) — intraday reversal after gap-open; opening-auction dislocations
- ETFs (SECONDARY) — NAV arbitrage creates natural mean-reversion in ETF prices vs. NAV

**Data needs:** Tick data, order book, funding rates (crypto), open interest changes, liquidation
heatmaps (crypto — tools: Glassnode, CryptoQuant, Coinglass), ETF premium/discount to NAV

**Risk/return profile:** Moderate Sharpe (0.6–1.2), negative skew (occasional large losses when
reversion thesis is wrong and a trend develops). Requires robust stop management.

**Capital efficiency:** Moderate. Positions held minutes to hours. Leverage used but conservatively
vs. momentum strategies.

**Investor type served:** Systematic traders with risk management discipline; less appealing
to trend-follower persona.

---

### 1.3 Statistical Arbitrage / Pairs Trading (Intraday)

**Alpha thesis:** Related instruments are cointegrated or correlated. Temporary divergences
from historical spread relationships represent predictable mean-reversion opportunities.
In crypto, cross-exchange price differences, BTC-ETH-altcoin spread relationships, and
perpetual vs. spot basis are classic stat-arb theaters.

**Classical AI role (PRIMARY):**
- Cointegration analysis: Engle-Granger, Johansen tests; rolling Kalman filter for dynamic
  hedge ratio estimation
- Signal: Z-score of spread vs. rolling mean/std; entry on extreme Z, exit at convergence
- Execution: simultaneous leg execution is critical; latency management for cross-exchange arb
- Risk: spread can blow out; correlated drawdowns during market stress
- ML enhancement: deep learning for pairs selection (LSTM-based cointegration prediction;
  research verified: "Deep learning-based pairs trading: real-time forecasting of co-integrated
  cryptocurrency pairs," Frontiers 2026)

**LLM role (SECONDARY — structural change detection):**
- Regime invalidation: "Has the cointegration relationship fundamentally changed?" —
  e.g., a regulatory event affecting one leg, a depegging event in stablecoins, a
  fork or protocol change in one crypto that breaks the historical relationship
- Narrative monitoring: monitor news for events that could cause permanent rather than
  temporary divergence (fundamental break vs. technical noise)
- Cross-asset pairs: LLM can suggest novel pairs to test based on business logic
  (e.g., "COIN and BTC should move together because Coinbase revenue is crypto-correlated")

**LLM benefit rating:** MEDIUM. Classical stat-arb is a well-solved problem at the signal level.
LLM adds value for structural change detection (knowing WHEN to stop trading a pair)
and for expanding the pairs universe beyond purely statistical screens.

**Asset class fit:**
- Crypto (PRIMARY) — cross-exchange arb, perp/spot basis, BTC/ETH ratio, L1/L2 correlations
- Equities (PRIMARY) — sector ETF vs. constituent, ADR vs. underlying, merger arb
- FX (SECONDARY) — triangular arb (G10 currencies), carry spread pairs
- ETFs (PRIMARY) — ETF/NAV arb; leveraged ETF decay vs. underlying

**Data needs:** Cross-venue tick data, order book depth on both legs, funding rates,
borrow rates, transaction cost models

**Risk/return profile:** Low Sharpe on individual pairs (0.5–1.0) but highly diversifiable
across many pairs — portfolio Sharpe can reach 1.5–2.5 with 20+ uncorrelated pairs.
Risk: correlation collapse during crises; leg execution risk.

**Capital efficiency:** HIGH — market-neutral design means limited directional exposure.
Capital tied up in margin on both legs. Net capital usage is spread-driven.

**Investor type served:** Institutional/quant audience; less retail-friendly; fund-grade
strategy that scales well.

---

### 1.4 Breakout Strategies (Intraday)

**Alpha thesis:** Price consolidation periods (tight ranges, accumulation phases) resolve
into directional moves when resistance/support breaks. The breakout signals a transition
from noise to trend and represents a high-probability entry for the initial impulse.

**Classical AI role (PRIMARY):**
- Range detection: rolling ATR, Bollinger width, volatility compression signals
- Level identification: support/resistance via volume profile, prior high/low, pivot points,
  round numbers (especially relevant in crypto)
- Confirmation: volume surge on break, order flow shift, momentum confirmation
- Entry: breakout entry with initial stop below/above the range
- ML signal enhancement: neural nets trained on historical range/breakout patterns

**LLM role (SECONDARY — news catalyst identification):**
- Pre-breakout catalyst check: is there a scheduled catalyst (FOMC, CPI, earnings) that
  could cause the breakout? If so, the breakout is news-driven and requires different
  position sizing / stop placement
- Post-breakout narrative: LLM reads news to assess whether the breakout is fundamentally
  supported or a false break (e.g., fake news pump in crypto)
- Cross-asset context: is a USD breakout consistent with macro (treasury yields, risk
  sentiment) or anomalous?

**LLM benefit rating:** LOW-MEDIUM. Classical breakout signals are mature. LLM primarily
improves the "false break" filter — a contextual judgment that classical signals alone struggle with.

**Asset class fit:**
- Crypto (PRIMARY) — Bitcoin round-number levels ($100K, $120K) and historical support/resistance
  are extraordinarily well-defined; breakouts are volatile and tradeable
- FX (PRIMARY) — London session breakout of Asian range is a classic systematic strategy
- Equities (SECONDARY) — opening range breakouts, earnings-day continuation
- ETFs (SECONDARY) — sector ETF breakouts as macro rotation signals

**Data needs:** Intraday OHLCV, volume profile, order book, news feed with real-time
parsing, economic calendar

**Risk/return profile:** High win rate on initial move but requires disciplined exits.
Drawdown risk from false breakouts. Positive expected value in trending markets.

**Capital efficiency:** Moderate-high. Leverage on the breakout entry; stops close.

**Investor type served:** Active traders; systematic breakout traders; well-known to
retail crypto and FX audiences.

---

## 2. Horizon 2 — Event/News-Driven Swing (Hours to Days)

**This is the LLM sweet spot.** The locked scoping explicitly designates this horizon as
where LLMs add the most structural edge: "read information → form thesis → classical
confirms/sizes/executes." The pace (hours to days) is compatible with LLM inference.
The alpha source (unstructured text, narrative, qualitative catalyst assessment) is exactly
where classical AI is weakest.

Research validates this directly:
- LLM-enhanced momentum on S&P 500 delivers higher Sharpe/Sortino (arxiv:2510.26228, 2025)
- Finetuned LLMs (LLaMA2, FinGPT) outperform traditional NLP in sentiment-based portfolios
- Ensemble models (DeBERTa + RoBERTa + FinBERT) achieve ~80% accuracy in financial sentiment
  classification (MDPI, 2025)
- LLM agents process Q&A segments of earnings calls and assess executive transparency/defensiveness
  as a signal (Frontiers AI, 2025)

The key constraint: **LLMs do not predict prices.** The LLM reads, forms a thesis,
identifies likely catalyst direction and magnitude, and then hands off to classical AI for
signal confirmation, sizing, and execution. The LLM's output is a structured hypothesis:
"Catalyst X in asset Y should produce directional move Z, confidence C, timeframe T."

---

### 2.1 Earnings / Corporate Events (Equities, Equity ETFs)

**Alpha thesis:** Earnings reports, guidance updates, analyst day events, and management
changes create systematic price moves. The market's reaction depends on whether the
actual result versus consensus expectations, and whether management tone signals
confidence or caution about forward guidance. Skilled interpretation of the qualitative
signals in earnings calls delivers alpha beyond just beat/miss on EPS.

**LLM role (PRIMARY):**
- Pre-earnings: read analyst estimates, prior quarter transcript, sector context;
  generate a "surprise probability distribution" thesis
- Real-time earnings call parsing: read transcript as it drops; flag guidance language,
  management hedging, analyst Q&A tone, compared to prior quarters
- Q&A analysis: management defensiveness about specific metrics is a leading indicator
  of future disappointment (this is a verified LLM use-case: Frontiers AI 2025)
- Cross-reference: is the guidance consistent with what industry peers have said?
  (LLM reads multiple transcripts simultaneously)
- Output: structured thesis — direction, confidence, suggested holding period

**Classical AI role (SECONDARY — sizing and execution):**
- Options pricing model: assess IV crush risk post-announcement; compute risk/reward
- Historical pattern model: how has this stock historically moved on beats/misses?
- Position sizing: Kelly-fraction based on thesis confidence and historical distribution
- Execution: spread management around announcement; avoid market-open illiquidity

**LLM benefit rating:** HIGH. This is a domain where human analysts spend enormous time
(reading transcripts, comparing guidance language) and where LLMs demonstrably compress
that cycle to seconds while processing more data. The qualitative layer IS the alpha.

**Asset class fit:**
- Equities (PRIMARY) — direct earnings catalyst
- Equity ETFs (SECONDARY) — sector ETF impact when a large-cap weight reports
- Crypto (TERTIARY) — protocol governance announcements, VC funding announcements
  share this structure; not "earnings" per se but analogous catalyst structure

**Data needs:** Earnings transcripts (SEC EDGAR, Refinitiv, Bloomberg), consensus estimates,
prior quarter transcripts, options chain for IV surface, sector peer reports

**Risk/return profile:** Event-driven; high variance per trade. Expected value positive
when LLM thesis quality is high. Holding period: 1–5 days around the event.
Risk: gap risk if the event is after-hours; liquidity risk in small-caps.

**Capital efficiency:** Moderate. Concentrated position around event; released quickly.
Options overlays improve capital efficiency.

**Investor type served:** Active equity traders; hedge fund event-driven style; more
sophisticated investor persona.

---

### 2.2 Macro Surprise / Economic Data Events (FX, Bond ETFs, Macro ETFs)

**Alpha thesis:** Scheduled macro releases (CPI, NFP, FOMC, GDP, PMI) and unscheduled
policy announcements (central bank emergency actions, geopolitical events) create
systematic directional moves in FX rates, rates-sensitive ETFs, and risk assets.
The move magnitude depends on the surprise vs. consensus and on how the market is
positioned going in.

**LLM role (PRIMARY):**
- Pre-release synthesis: read prior release revision history, current consensus positioning
  (COT data + analyst survey), recent central bank communications; generate a "reaction
  function" — "if CPI comes in at X vs. consensus Y, market should move Z because..."
- Post-release interpretation (critical — within seconds of release): parse the release
  for nuances beyond the headline number (core vs. headline, revisions, breakdown by
  category); LLM synthesizes "this is hawkish/dovish even though headline beat"
- Central bank communication: FOMC minutes, Fed chair press conferences, ECB statements —
  LLM parses tone, identifies hawk/dove language drift, compares to prior statements
- Geopolitical event: LLM reads geopolitical news and maps to asset class impact
  (e.g., energy ETFs, defense ETFs, safe haven FX)

**Classical AI role (SECONDARY):**
- Positioning model: use COT data and options positioning to assess how "crowded" the
  consensus trade is; a crowded trade reverses more violently on surprise
- Reaction function model: historical data on how each currency pair moves on each
  data release type; expected move calculator
- Volatility/event sizing: reduce position size into binary events; scale up post-release
- Execution: execution in first-second post-release requires speed; LLM thesis is set
  PRE-release, execution is classical

**LLM benefit rating:** HIGH for pre-release thesis and post-release interpretation.
The "reaction function" reasoning (connecting the data to market implications through
the current policy context) is a paradigmatically LLM task — it requires reading,
context, and causal reasoning, not just pattern matching.

**Asset class fit:**
- FX (PRIMARY) — most directly impacted by macro data; all G10 pairs move on US data
- Bond ETFs (PRIMARY) — TLT, IEF react directly to rates expectations
- Commodity ETFs (SECONDARY) — oil ETFs on inventory data; gold on real rates changes
- Crypto (SECONDARY) — BTC/ETH increasingly macro-correlated; risk-on/off behavior
- Equities (SECONDARY) — sector rotation effects (banks on rates; consumer on CPI)

**Data needs:** Economic calendar, consensus estimates (Bloomberg, Refinitiv), COT data,
options skew/IV, central bank communication archives, real-time news feed

**Risk/return profile:** Short holding period (hours to 2 days). High conviction, sharp
moves. Risk is the "sell the news" dynamic and revision risk. Gap risk on binary events.

**Capital efficiency:** Moderate-high. Capital tied up briefly around event; FX leverage
amplifies small moves.

**Investor type served:** Macro-aware traders; FX-focused audience; institutional overlay
strategies; ETF macro rotators.

---

### 2.3 Sentiment Shift / Narrative Momentum (All Asset Classes)

**Alpha thesis:** Markets move on narratives that build gradually through media, social
media, analyst coverage, and institutional flows. The early detection of a narrative shift —
before it is fully priced — is a repeatable alpha source. This is distinct from reactive
event trading; the signal here is the emergence of a new consensus story.

**LLM role (PRIMARY):**
- Multi-source narrative synthesis: simultaneously read financial news, X/Twitter financial
  accounts, Reddit (r/wallstreetbets, r/investing), Telegram crypto channels, analyst
  notes, institutional research; identify emerging themes
- Narrative momentum: track how quickly a narrative is spreading across sources;
  "Bitcoin institutional adoption" narrative in late 2024 is a clear example
- Contrarian detection: identify when a narrative is "fully priced" and consensus is
  too crowded — set up for a sentiment reversal
- Sentiment polarity: LLM outputs structured sentiment scores per asset/sector,
  not just keyword frequency (FinGPT and finetuned LLaMA2 verified to outperform
  traditional NLP; ensemble DeBERTa+RoBERTa+FinBERT ~80% accuracy)

**Classical AI role (SECONDARY):**
- Sentiment factor model: convert LLM sentiment scores into a quantitative signal;
  backtest the signal against returns
- Momentum confirmation: does the price action confirm the narrative? Avoid
  "narrative without price" traps
- Crowding detection: monitor option skew, short interest, fund flow data for
  over-extension signals

**LLM benefit rating:** VERY HIGH. This is the strategy family most uniquely enabled
by LLMs. Classical NLP (VADER, FinBERT) does sentiment at the document level but
misses cross-source narrative construction, context, and satire/irony. LLMs handle
all of these. Research (arxiv:2507.09739, 2025) confirms LLM sentiment signals provide
non-redundant information beyond classical technical factors.

**Asset class fit:**
- Crypto (PRIMARY) — crypto narratives are rapid, social-media-driven, highly predictable
  in structure (BTC halving narrative, L2 summer, AI token narrative)
- Equities (PRIMARY) — sector rotation narratives (AI, clean energy, defense);
  meme stocks as extreme version
- ETFs (PRIMARY) — thematic ETF inflows/outflows track narratives; ETF flow data itself
  is a signal (iShares 2026 research: thematic ETF flows as leading indicators)
- FX (SECONDARY) — currency narratives (USD dominance, JPY carry unwind)

**Data needs:** Real-time news API (Reuters, Bloomberg), X/Twitter API, Reddit API,
Telegram monitoring, analyst reports, ETF flow data (Bloomberg, ETF.com), fund
positioning data (13F filings, COT)

**Risk/return profile:** Holding period hours to 5 days. Positive expected value
but high variance; narrative can reverse suddenly. Sharpe 0.8–1.5 in research
environments. Best during trend-inflection points.

**Capital efficiency:** Moderate. Multiple positions across assets expressing the
same narrative = diversified narrative bet.

**Investor type served:** All investor types — the narrative lens is accessible;
the systematic execution is quant-grade.

---

### 2.4 On-Chain Events / Protocol Catalysts (Crypto)

**Alpha thesis:** Crypto markets are uniquely transparent: all on-chain activity is
publicly observable. Large wallet movements, protocol upgrades, governance votes,
DEX liquidity changes, and staking/unstaking events are predictable catalysts that
move prices. This is an asset-class-specific strategy with no equity/FX analog.

**LLM role (PRIMARY):**
- On-chain event interpretation: "A large wallet just moved 10,000 BTC from cold storage
  to an exchange. What does this signal?" — LLM interprets in context (is this OTC deal,
  miner sell, exchange migration?)
- Protocol upgrade analysis: LLM reads EIP proposals, protocol documentation, governance
  forum discussions; assesses impact on tokenomics, security, and adoption
- Governance vote analysis: DAO governance proposals directly affect protocol parameters;
  LLM reads proposal text and community discussion to forecast vote outcome and price impact
- Cross-protocol correlation: LLM identifies when a protocol event in one ecosystem
  (e.g., Ethereum L1 upgrade) has knock-on effects on L2 tokens, DeFi protocols, etc.

**Classical AI role (SECONDARY):**
- On-chain signal extraction: whale transaction detection (Glassnode, CryptoQuant),
  exchange inflow/outflow tracking, liquidation heatmaps (Coinglass), funding rate monitoring
- Historical pattern: how has this token historically responded to this event type?
- Sizing: volatility-adjusted position sizing; event magnitude uncertainty requires
  smaller initial position

**LLM benefit rating:** VERY HIGH. The on-chain data is structured (classical AI handles it)
but the INTERPRETATION of what the data means requires context, protocol knowledge, and
reasoning — paradigmatically LLM territory. No other strategy family has this unique
combination of structured on-chain data + rich unstructured protocol documentation.

**Asset class fit:**
- Crypto (EXCLUSIVE) — no analog in other asset classes

**Data needs:** On-chain data providers (Glassnode, Nansen, Dune Analytics, CryptoQuant),
protocol documentation, governance forums (Snapshot, Tally), DeFi protocol dashboards,
exchange inflow/outflow data, liquidation data (Coinglass, Hypertacker for Hyperliquid)

**Risk/return profile:** Event-driven; variable holding period. On-chain catalysts can
produce 10–30% moves in altcoins within hours. Risk: misinterpretation; whale
transaction intent is ambiguous. Liquidity risk in smaller tokens.

**Capital efficiency:** Variable. Large positions in liquid BTC/ETH for major events;
smaller positions in altcoin protocol plays.

**Investor type served:** Crypto-native audience; DeFi-familiar traders; not suitable
for conservative/institutional personas without substantial education.

---

## 3. Horizon 3 — Position / Thematic (Days to Months)

**This is the LLM research domain.** At this horizon, the alpha source is thesis quality —
understanding the world better than the market consensus, identifying structural changes
before they are priced, and correctly reasoning about regime, macro, and thematic narratives
over extended periods. Classical AI provides the portfolio construction, risk management,
and position management discipline. LLM agents drive the research and thesis generation.

---

### 3.1 Trend Following / CTA-Style (All Asset Classes)

**Alpha thesis:** Asset prices trend over multi-week to multi-month periods. Systematic
trend-following (the CTA model) exploits this by going long assets in uptrends and short
(or flat) assets in downtrends, diversified across many markets. The strategy is well-proven
over decades but experiences periods of poor performance in choppy, non-trending markets.

**Classical AI role (PRIMARY):**
- Signal generation: multi-timeframe moving average crossovers, time-series momentum
  (12-1 month returns), risk-parity-weighted trend signals
- Portfolio construction: equal-risk-contribution across markets; correlation-aware
  diversification; Bayesian approach to regime-conditional weights (Quantica Capital
  approach: 60-market matrix of 3,600 coefficients verified 2025)
- Risk management: maximum drawdown constraints, volatility scaling, correlation monitoring
- Execution: patient TWAP execution over days/weeks; minimal market impact

**LLM role (SECONDARY — regime classification and trend thesis validation):**
- Regime classification: "Are we in a macro environment where trend-following should work
  (persistent directional moves driven by policy or structural shifts) or a choppy
  environment where mean-reversion dominates?"
- Trend thesis: for each significant open position, LLM generates a narrative explaining
  WHY the trend should continue; this is used for conviction calibration and position
  sizing, not signal generation
- CTA stress test: "What events could cause the trend to reverse suddenly? What is the
  expected magnitude of the reversal?"
- 2025 context: CTAs underperformed in 2025's tariff-driven choppy environment;
  LLM regime detection could have flagged the policy uncertainty as a trend-killer earlier

**LLM benefit rating:** MEDIUM. CTA is a well-codified classical strategy. LLM adds
genuine value in regime classification (knowing WHEN to run CTA full-speed vs. reduce
exposure) and in per-position thesis validation. Research (HedgeNordic 2026, Bayesian
CTA replication arxiv:2507.15876) confirms the value of regime-adaptive CTA overlays.

**Asset class fit:**
- All asset classes (UNIVERSAL) — the core virtue of CTA is diversification across
  uncorrelated trend signals
- ETFs (EXCELLENT FIT) — ETFs are the cheapest instruments for CTA-style sector/
  macro rotation: SPY, QQQ, TLT, GLD, UNG, XLE, EEM
- Crypto (GOOD FIT) — crypto exhibits strong multi-week trends; BTC 2024-2025 bull trend
  is a canonical CTA opportunity
- FX (GOOD FIT) — FX trend following is the original CTA strategy
- Equities (MODERATE FIT) — individual stock trend following requires liquidity management;
  ETF-based is preferred

**Data needs:** Daily/weekly OHLCV across 50+ instruments, volatility surfaces, COT
positioning data, macro regime indicators (yield curve, credit spreads, USD index)

**Risk/return profile:** Long-term Sharpe 0.5–0.8 per decade; strong diversification
benefit with equities (negative correlation in crisis). Max drawdowns can be 20–30%
in extended choppy periods. The strategy is a long-term allocator, not a trader.

**Capital efficiency:** Moderate. Futures-based CTA is capital-efficient via margin;
ETF-based requires full notional.

**Investor type served:** Conservative long-term allocators; institutional overlay;
investors wanting equity diversification; appeals to the "proven quant" persona.

---

### 3.2 Macro Thematic / Factor Investing (ETFs, Equities)

**Alpha thesis:** Structural economic forces create persistent factor premiums and
thematic investment opportunities that play out over weeks to months. Factor investing
(value, quality, momentum, low-vol, size) and thematic investing (AI infrastructure,
clean energy, geopolitical defense, reshoring) both depend on correctly identifying
which regime or theme is dominant.

**LLM role (PRIMARY):**
- Macro regime research: LLM reads central bank communications, economic research,
  geopolitical news, academic macro papers; synthesizes a structured view of the current
  macro regime (inflationary/deflationary, growth/contraction, tight/easy financial conditions)
- Thematic identification: which structural themes are at early-cycle vs. late-cycle?
  AI infrastructure ETFs gathered $58.7B in 2025 flows — is this early or late cycle?
  LLM reads industry reports, patent filings, earnings transcripts to assess maturity
- Factor rotation: academic research shows factors perform differently across economic cycles
  (momentum in expansion, quality in slowdown); LLM maps the macro regime to factor
  exposure recommendations
- Hypothesis critique: multi-agent debate structure — one LLM argues the bull case,
  another the bear case, synthesizer produces the final thesis (TradingAgents framework
  architecture validated: 23-27% returns vs 6-17% rule-based baselines in 3-month test)

**Classical AI role (SECONDARY):**
- Factor model: systematic factor exposure calculation (Barra-style or custom)
- ETF selection: screen ETF universe for pure-play factor/thematic exposure, tracking
  error, AUM, liquidity, expense ratio
- Portfolio construction: optimize factor exposures; manage unintended sector bets
- Rebalancing signals: momentum + mean reversion signals for entry/exit timing
- Risk monitoring: factor crowding detection; correlation matrix monitoring

**LLM benefit rating:** VERY HIGH. The core skill in macro-thematic investing is
reading the world correctly — synthesizing disparate information sources into a coherent
view. This is exactly what LLMs do best. Classical quant alone cannot generate the
thematic thesis; it can only implement one that has been formed.

**Asset class fit:**
- ETFs (PRIMARY) — ETFs are purpose-built for thematic/factor investing; low-cost,
  liquid, diversified exposure; 2025-2026 inflows confirm: $1.48T record US ETF inflows
  in 2025, thematic ETFs added $23B
- Equities (PRIMARY) — factor investing at stock level; high-alpha but requires more
  position management
- Crypto (SECONDARY) — crypto-native thematic: Layer 1 vs Layer 2, DeFi vs CeFi,
  AI tokens, real-world asset tokens — structural themes play out over months
- FX (SECONDARY) — macro regime drives currency themes (USD strength cycle,
  EM vs DM currency divergence)

**Data needs:** Macro indicators (GDP, CPI, PMI, yield curve), ETF flow data, 13F filings,
factor return data (Kenneth French library, Bloomberg BFACTOR), company financial statements,
industry reports, patent databases, academic research papers

**Risk/return profile:** Annual Sharpe 0.5–1.0 for systematic factor strategies; higher
for concentrated thematic bets. Holding period weeks to months. Drawdown risk from
regime change (factor crowding unwind, theme rotation).

**Capital efficiency:** Moderate. ETF-based strategies require full notional but are
highly liquid. Options overlays can improve capital efficiency.

**Investor type served:** Long-term investors; institutional allocators; investors who
understand macro; connects well to the "sophisticated investor" and "fund-grade" personas.

---

### 3.3 FX Carry Trade (FX, Crypto)

**Alpha thesis:** Higher-yielding currencies (or funding rates) outperform lower-yielding
ones over extended periods, compensating for risk. The FX carry trade (borrow in JPY,
invest in BRL) is one of the most extensively documented factor premiums in academic
finance. In crypto, the perpetual funding rate carry trade extracts the premium paid
by leveraged long traders to holders of the spot asset.

**Classical AI role (PRIMARY):**
- Signal: yield differential calculation, sorting currencies/cryptos by carry
- Risk model: carry drawdown during risk-off events (carry trade "unwind" is swift
  and severe); VaR, CVaR constraints
- Diversification: carry across multiple pairs reduces idiosyncratic risk; correlation
  monitoring
- Crypto carry: automated collection of funding rate payments on perpetual positions
  vs. spot hedge; Sharpe 6.45 over 2020-2025 full sample, falling to 4.06 in 2024
  and negative in 2025 (verified: arxiv crypto carry research)

**LLM role (SECONDARY — risk-off detection):**
- Risk-off early warning: carry trades unwind violently during risk-off episodes;
  LLM monitors for indicators of imminent risk aversion (credit spread widening,
  equity volatility spikes, geopolitical escalation, central bank hawkish surprises)
- Regime assessment: "Is the current environment carry-favorable (low volatility,
  positive global growth) or carry-hostile (elevated uncertainty, deleveraging risk)?"
- Crypto carry context: LLM monitors narratives around crypto deleveraging; the 2025
  crypto carry negative Sharpe reflects the elevated volatility regime — LLM could have
  flagged this regime shift earlier through monitoring on-chain leverage and funding rate
  compression signals

**LLM benefit rating:** MEDIUM. Carry is a classical, well-understood factor. LLM adds
value specifically in risk-off detection — the rare but severe drawdown scenario that
destroys carry strategies. This is a "tail risk early warning" role, high value when
it fires, low frequency.

**Asset class fit:**
- FX (PRIMARY) — the canonical home of carry; G10 and EM carry
- Crypto (PRIMARY — evolving) — funding rate carry is uniquely crypto-native; declining
  Sharpe in 2024-2025 suggests maturing market and regime sensitivity
- ETFs (SECONDARY) — bond carry (short duration vs. long duration), high-yield vs. IG

**Data needs:** Interest rate data (central bank rates, OIS curves), COT positioning
(carry crowding), VIX, credit spreads, EM volatility measures, crypto funding rate
history (Glassnode, CryptoQuant, Coinglass)

**Risk/return profile:** Positive carry income but severe drawdown risk. Historically
Sharpe 0.5–0.8 in FX. Negative skew (carry earns slowly, loses fast). Requires
stop-loss discipline.

**Capital efficiency:** Moderate-high. FX carry uses leverage; crypto carry uses
spot + perp positions.

**Investor type served:** Income-seeking investors; institutional FX desks; crypto
yield farmers (retail-to-institutional spectrum).

---

### 3.4 Pairs / Relative Value (Multi-Asset)

**Alpha thesis:** Related securities are mispriced relative to each other over
days-to-months timeframes due to flows, sentiment, or structural factors. Unlike intraday
stat-arb (speed-driven), multi-week relative value exploits mispricing that is too slow
to correct for intraday arbitrageurs but is fundamentally anchored.

**Classical AI role (PRIMARY):**
- Cointegration: long-horizon Johansen tests; regime-aware dynamic hedge ratios
- Factor neutralization: ensure the pair is hedged against common factors
  (e.g., market beta, industry beta) so the P&L reflects only the pair-specific
  mispricing
- Sizing: mean-reversion models for entry/exit Z-score thresholds; position sizing
  inversely proportional to volatility of the spread

**LLM role (SECONDARY — fundamental anchor validation):**
- Why does this pair converge? LLM validates the fundamental reason for cointegration
  (same business, same commodity input, same regulatory environment) and flags when
  that reason has changed permanently
- Narrative that would break the pair: ongoing monitoring for catalysts that
  could make the divergence permanent (M&A, regulatory change, product disruption)
- New pair identification: LLM reads business news and identifies novel pairs where
  a fundamental linkage exists that statistical screens have not yet detected

**LLM benefit rating:** MEDIUM. Classical drives the signal; LLM adds pair validation,
regime monitoring, and universe expansion.

**Asset class fit:**
- Equities (PRIMARY) — industry peers, supplier/customer pairs, ADR vs. domestic
- ETFs (PRIMARY) — sector ETF vs. sub-sector; competing products (e.g., GLD vs. IAU)
- Crypto (PRIMARY) — BTC vs. ETH ratio; L1 ecosystem tokens; stablecoin relative value
- FX (SECONDARY) — commodity currency pairs (AUD vs. NZD, CAD vs. NOK)

**Data needs:** Long-horizon OHLCV, fundamental data (financial statements, business
descriptions), factor model exposures, corporate action feeds

**Risk/return profile:** Moderate Sharpe (0.7–1.5) at portfolio level; individual pairs
highly variable. Market-neutral; drawdown risk from pair breakdown rather than market moves.

**Capital efficiency:** HIGH — market-neutral; only spread exposure.

**Investor type served:** Quant/institutional audience; less suited for retail or
non-technical personas.

---

## 4. The Meta-Allocator Agent

**This is the highest-leverage LLM component in the entire system.** Above all strategy
families, a meta-allocator agent distributes capital across the strategy portfolio. This
is explicitly called out in the locked scoping (D3): "A meta-allocator agent distributes
capital across the strategy portfolio."

### What the Meta-Allocator Does

- **Capital allocation:** decides how much capital each strategy/horizon receives at any
  given time, based on market regime, strategy confidence, and correlation between strategies
- **Regime management:** identifies when the environment is favorable/hostile for each
  strategy class and adjusts weights accordingly (e.g., reduce intraday momentum, increase
  carry when trending; reduce carry, increase CTA when regime is unclear)
- **Risk budgeting:** ensures no single strategy or correlation cluster consumes
  disproportionate risk; monitors portfolio-level Greeks (delta, gamma in options overlays)
- **Strategy evolution:** in conjunction with the Kaizen evolve loop, identifies strategies
  that are degrading and initiates backtesting of alternatives

### LLM Role in Meta-Allocation (PRIMARY)

The meta-allocator is where the LLM operates at the HIGHEST level of abstraction:
- Synthesizes across ALL information sources simultaneously (macro, news, on-chain, factor)
- Reasons about regime transitions — the hardest and most structurally important judgment
- Generates and critiques allocation hypotheses through multi-agent debate
- Produces interpretable, auditable reasoning for EVERY allocation decision (critical for
  the fund/RIA path and PACT governance requirements)
- HITL interface: presents current allocation rationale to the founder; accepts adjustments;
  evolves the allocation thesis based on feedback

### Classical AI Role in Meta-Allocation (SECONDARY)

- Portfolio optimization: given strategy weights and correlation matrix, optimize for
  target risk or Sharpe
- Risk decomposition: quantify contribution of each strategy to total portfolio risk
- Rebalancing cost model: compute transaction costs of rebalancing to new weights;
  find minimum-cost path

### Architecture Note (Kailash)

The meta-allocator maps naturally to a **Kaizen multi-agent pipeline** with:
- Specialist agents for each strategy domain (one per Section 1-3 family)
- A synthesizer/debate layer (bull/bear researchers per TradingAgents pattern)
- A portfolio optimizer node (Kailash ML)
- A HITL gate (Nexus API / "discuss with me" channel)
- An audit trail for every allocation decision (PACT + DataFlow)

---

## 5. Strategy-by-Strategy LLM Benefit Summary

| Strategy | Horizon | Asset Class Fit | LLM Benefit | Primary LLM Role |
|---|---|---|---|---|
| Momentum/Trend-Continuation | Intraday | Crypto, FX | LOW-MEDIUM | Regime veto, news filter |
| Mean Reversion | Intraday | Crypto, FX, EQ | MEDIUM | Trend vs. overshoot judgment |
| Stat-Arb / Pairs | Intraday | Crypto, EQ, ETF | MEDIUM | Structural change detection |
| Breakout | Intraday | Crypto, FX | LOW-MEDIUM | False break filter, catalyst ID |
| Earnings / Corporate Events | Swing | EQ, ETF | HIGH | Transcript parsing, thesis |
| Macro Surprise | Swing | FX, ETF, Crypto | HIGH | Reaction function reasoning |
| Sentiment Shift / Narrative | Swing | All | VERY HIGH | Cross-source narrative synthesis |
| On-Chain Events | Swing | Crypto | VERY HIGH | Protocol interpretation |
| CTA / Trend Following | Position | All | MEDIUM | Regime classification |
| Macro Thematic / Factor | Position | ETF, EQ | VERY HIGH | Macro thesis, theme research |
| FX Carry | Position | FX, Crypto | MEDIUM | Risk-off early warning |
| Pairs / Relative Value | Position | EQ, ETF, Crypto | MEDIUM | Pair validation, universe expansion |
| **Meta-Allocator** | **All** | **All** | **HIGHEST** | **Regime synthesis, capital allocation** |

---

## 6. Pure-Classical vs. LLM-Augmented: The Honest Line

### Pure-Classical Strategies (LLM adds little edge)

These strategies are best served by fast, disciplined classical AI with minimal LLM involvement:

1. **Statistical arbitrage (execution speed)** — the execution layer of intraday stat-arb
   is milliseconds-to-seconds; LLM cannot operate at this speed. The SIGNAL is classical;
   LLM only helps with pair validation, which is offline, not real-time.

2. **High-frequency data signal generation** — building tick-by-tick signals from order book
   data, trade tape, volume imbalance. This is pure classical ML (GBM, LSTM, transformers
   trained on numerical data). LLM hallucination risk makes it unsuitable for primary signals.

3. **Quantitative execution / smart order routing** — TWAP, VWAP, implementation shortfall
   optimization. Pure optimization; no natural language component.

4. **Risk model computation** — VaR, CVaR, factor exposure calculation. Pure numerical.
   LLM should NOT be in the loop for real-time risk numbers.

5. **Portfolio optimization** — mean-variance, Black-Litterman, risk-parity. Mathematical
   optimization; LLM provides the views (the qualitative inputs), classical solves the problem.

### Most LLM-Augmented Strategies (LLM provides structural edge)

These strategies are genuinely transformed by LLM augmentation, not just incrementally improved:

1. **Earnings call analysis** — LLM reads the full transcript including tone, hedging language,
   Q&A defensiveness. This replaces weeks of human analyst work.

2. **Cross-source narrative synthesis** — no classical NLP system can simultaneously
   synthesize news, social media, analyst notes, and earnings calls into a coherent
   narrative thesis. LLMs do this natively.

3. **On-chain event interpretation** — the raw data is on-chain (classical); the meaning
   requires protocol domain knowledge and contextual reasoning (LLM).

4. **Macro thesis generation** — connecting macro data to asset class implications through
   the current policy environment is a multi-step causal reasoning task. LLMs excel here.

5. **Meta-allocation / capital deployment decisions** — the decision to shift capital
   between strategy families requires synthesizing information from ALL domains simultaneously
   and reasoning about the interaction effects. This is the highest-level LLM task.

---

## 7. Data Architecture Requirements by Strategy Family

| Data Type | Intraday Systematic | Event Swing | Position/Thematic |
|---|---|---|---|
| Tick/Order Book | CRITICAL | Useful | Not needed |
| 1m–1h OHLCV | CRITICAL | Useful | Not needed |
| Daily/Weekly OHLCV | Useful | Needed | CRITICAL |
| Real-time News API | VETO only | CRITICAL | CRITICAL |
| Earnings Transcripts | Not needed | CRITICAL (EQ) | Important |
| Social Media / Alt Data | Veto only | CRITICAL | Important |
| On-Chain Data | CRITICAL (Crypto) | CRITICAL (Crypto) | Important (Crypto) |
| Macro/Economic Indicators | Context only | CRITICAL | CRITICAL |
| Options/IV Data | Useful | CRITICAL | Important |
| COT / Positioning Data | Not needed | Important | CRITICAL |
| Factor Return Data | Not needed | Not needed | CRITICAL |
| ETF Flow Data | Not needed | Not needed | CRITICAL |

---

## 8. Implications for Build Sequencing

The strategy taxonomy reveals a natural build order that maximizes demonstrated edge early:

**Wave 1 — Intraday Crypto/FX (prove the classical engine):**
- Momentum, mean-reversion, and breakout on BTC/ETH and major FX pairs
- LLM limited to session-level regime classification (morning briefing pattern)
- Validates the data pipeline, execution layer, and risk management

**Wave 2 — Event/Swing with LLM (prove the LLM edge):**
- Sentiment/narrative monitoring across crypto and equities
- On-chain event detection and interpretation
- Earnings catalyst plays on 5-10 S&P 500 names
- This is where the LLM-classical partnership is most demonstrably differentiated

**Wave 3 — Position/Thematic (prove the research engine):**
- ETF thematic rotation with macro thesis
- FX carry with risk-off monitoring
- CTA-style multi-asset trend following

**Wave 4 — Meta-Allocator (the full desk):**
- Kaizen multi-agent portfolio orchestration
- HITL capital allocation interface (Nexus "discuss with me")
- PACT audit trail for every allocation decision

This sequencing is consistent with the locked D4 (move fast through the autonomy ladder,
with each rung earned by proven edge) and the Kailash substrate design.

---

## 9. Verified Sources

Research cited in this document:

- MetaPS (arxiv:2606.22385) — adaptive strategy selection with LLM regime detection
- "Can LLM-based Financial Investing Strategies Outperform?" (arxiv:2505.07078) — long-run LLM vs classical comparison
- "ChatGPT in Systematic Investing" (arxiv:2510.26228) — LLM-enhanced momentum Sharpe improvement
- "Can Large Language Models Trade?" (arxiv:2504.10789) — LLM strategy adherence vs profit optimization findings
- TradingAgents framework (arxiv:2412.20138) — multi-agent desk architecture, 23-27% vs 6-17% returns
- "Enhancing Trading Performance Through Sentiment Analysis" (arxiv:2507.09739) — LLM sentiment non-redundancy
- "Large Language Models in Equity Markets" (Frontiers AI 2025) — earnings Q&A analysis
- "Generating Alpha: Hybrid AI-Driven Trading" (arxiv:2601.19504) — regime-adaptive equity strategies
- "Statistical Arbitrage Using Cointegration" (IJSRA 2026) — stat-arb risk-adjusted performance
- "Deep Learning Pairs Trading: Crypto" (Frontiers Applied Math 2026) — cointegrated crypto pairs
- CryptoTrade (ResearchGate 2025) — reflective LLM crypto trading agent
- "LLM-Powered Multi-Agent Crypto Portfolio" (arxiv:2501.00826) — multi-agent crypto systems
- iShares Thematic Investing Outlook 2026 (BlackRock) — thematic ETF flows and AI theme inflows
- ETF Trends 2026 (Venture Lab) — $1.48T 2025 US ETF inflows, thematic momentum
- HedgeNordic Systematic Strategies 2026 — CTA regime challenges, AI integration
- Bayesian CTA Replication (arxiv:2507.15876) — short/long trend factors
- KuCoin AI Agents vs LLMs 2026 — regime detection, memory frameworks in crypto AI
- Crypto carry research (arxiv:2510.14435) — Sharpe trajectory 2020-2025
- Glassnode/CoinDesk 2026 market data — BTC liquidation events, whale accumulation metrics
- FXNX "Best LLM for Forex Trading 2026" — FinGPT, LLaMA comparisons for FX
- "Adversarial News and Lost Profits" (arxiv:2601.13082) — LLM trading manipulation risks
