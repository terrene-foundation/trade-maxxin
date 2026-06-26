# Investor Personas — trade-maxxin
## Research File: trade-maxxin Domain 04

**Date:** 2026-06-25 | **Status:** Complete | **Researcher:** investor-personas agent

---

## Research Method

- Domain knowledge applied for structural/behavioral analysis of investor archetypes.
- Live web searches run 2026-06-25 to verify current UX expectations, platform features,
  churn data, regulatory developments, and product benchmarks. All factual claims tagged
  as verified (V) or inferred (I).
- Sources: The Block 2026 DeFi Outlook (V); Finance Magnates AI-overload/churn research (V);
  Lollypop Design 2026 trading app UX guide (V); NerdWallet robo-advisor rankings (V);
  v-comply hedge fund compliance 2026 (V); FinanceMagnates prediction-market churn data (V);
  CPattern churn statistics (V); multiple secondary sources cited inline.

---

## 0. Framing: Why Personas Matter for trade-maxxin

The locked scoping decision D2 states: **"do not alienate any investor type"** — and lists crypto,
FX, equities, and ETFs as mandatory asset classes with strong separation but seamless UX. This is
not just a product aspiration; it is the platform's core scalability thesis. Each investor type
brings different capital pools, different referral networks, and different paths to productization.

The tension to resolve: investor archetypes that look irreconcilable on the surface (crypto degen
vs. conservative ETF allocator) actually share a deeper common need — an AI-augmented platform
that handles the complexity they cannot or do not want to manage manually, surfaces decisions with
genuine context, and respects their risk envelope without patronizing them.

This file defines six investor personas. For each it specifies:

1. **Profile** — who this person is, how they operate today
2. **Goals** — what "winning" looks like for them
3. **Risk tolerance** — their real, behavioral risk appetite (not stated preferences)
4. **Primary asset classes and horizons**
5. **UX needs** — what the interface must do for them to stay
6. **Trust and transparency requirements** — what the platform must expose or hide
7. **Churn triggers** — why they leave
8. **trade-maxxin design implications** — what the locked architecture must deliver for this persona

---

## 1. Persona A — The Crypto-Native / Degen

### 1.1 Profile

This is the earliest-adopter, highest-volatility investor type. In 2026, crypto-natives span a wide
spectrum — from pure memecoins and on-chain token launches (the classic "degen") to sophisticated
on-chain traders active in perpetual DEXs, yield strategies, and cross-chain arbitrage. The Block's
2026 DeFi Outlook confirms that DEX-to-CEX perpetual futures ratio tripled from 6.3% to 18.7% in
2025, indicating these traders are increasingly executing directly on-chain with institutional-grade
tooling (V). They track wallet analytics, on-chain flows, and narrative cycles obsessively. They
live in Telegram, Discord, and X.

Key behavioral markers (2026):
- Perpetual DEXs have displaced spot trading as their primary venue (V — The Block)
- Multi-protocol simultaneity: active on Morpho, Aave, Pendle, and Hyperliquid in the same session
- Fee-sensitivity is extreme; Lighter's zero-fee model generated outsized volume capture (V)
- Airdrop-hunting is a parallel revenue stream woven into their execution patterns
- Narrative-cycle awareness is their primary edge — they ride "AI agents," "tokenized RWAs,"
  and "perp ecosystem" narratives rather than fundamental analysis

### 1.2 Goals

- Maximum asymmetric return: 10x–100x on high-conviction early-stage calls
- Systematic edge on narrative timing — be early on the next cycle narrative before the crowd
- Yield optimization across DeFi protocols as a non-directional income layer
- Execution superiority: best entry price, lowest fees, fastest fills
- Autonomy: execute fast without seeking approval; hate multi-step friction

### 1.3 Risk Tolerance

**Extreme.** Behavioral risk tolerance — not stated — is near-total: they accept total loss on
individual positions as a cost of doing business. Capital sizing is their risk management: they
size individual degen plays as a small fraction of a diversified (for them) crypto portfolio.
Portfolio-level concentration risk is high; they are NOT diversified across asset classes by
default. The platform must respect this without moralizing.

### 1.4 Primary Asset Classes and Horizons

- **Crypto (DOMINANT):** Perpetual futures, spot altcoins, DeFi positions, governance tokens.
  24/7 trading, high leverage, narrative-driven entries/exits.
- **Intraday to swing (PRIMARY horizon):** Most trades resolve in hours to a few days. Some
  DeFi yield positions are longer-dated but passive.
- **FX (SECONDARY, latent):** A crypto-native who graduates to leverage trading often moves
  into FX as a structurally cleaner perpetual futures market. This is the expansion path.
- **Equities/ETFs (TERTIARY):** Generally uninterested unless a macro event directly bridges
  (e.g., MicroStrategy as a proxy, AI infra ETFs as a thematic). ETF exposure is likely only
  via crypto-adjacent thematic ETFs.

### 1.5 UX Needs

- **Speed-first UI:** Sub-second order confirmation, minimal confirmation friction for small
  positions. Every extra click costs money in fast-moving markets.
- **Narrative intelligence layer:** An LLM that tracks emerging crypto narratives, identifies
  inflection points ("AI agent token season starting"), and surfaces early movers before consensus
  forms. This is the platform's highest-value LLM contribution for this persona.
- **Multi-chain / multi-venue integration:** They operate across CEXs (Binance, Bybit, OKX) and
  DEXs. The platform must aggregate, not replace, their existing infrastructure.
- **On-chain analytics integration:** Wallet tracker feeds, whale alert data, token flow
  analysis should pipe into the LLM context layer.
- **Portfolio view without judgment:** Their allocation is unconventional. The platform must
  display it neutrally, not flag "excessive concentration" with moral weight.
- **Terminal-style density option:** They prefer information-dense layouts. Clean UI is a
  signal that a platform is designed for retail newcomers, which alienates them.

### 1.6 Trust and Transparency Requirements

- **Low institutional trust:** They are skeptical of platforms that impose rules on them.
  Trust is earned through execution quality and tool power, not through "safety features."
- **Explainable LLM outputs:** They want to know WHY the agent flagged a narrative or vetoed
  a trade. Not because they distrust AI, but because they want to calibrate and override.
- **On-chain verifiability:** If the platform holds funds or executes on their behalf, they
  expect on-chain transaction visibility. Custodial opacity is a hard blocker.
- **No forced compliance theater:** They will leave a platform that adds KYC friction without
  an obvious performance benefit. Friction is the enemy.

### 1.7 Churn Triggers

- Execution lag or slippage during volatile markets (immediate abandonment)
- Any "casino-like" dynamic that accelerates account liquidation (CPattern: 32% quit before
  10 trades when platforms overwhelm them with noise — V)
- Moralizing UI: risk warnings that assume they don't understand risk
- Missing support for the current hot narrative or chain (they leave for where the action is)
- Platform downtime during a major market event (one instance = often permanent churn)
- Fee structures that fail to match DEX competition after zero-fee models normalized

### 1.8 trade-maxxin Design Implications

- The **crypto engine must be first-class**, not bolted on. Narrative-tracking LLM is the
  primary LLM value-add for this persona, distinct from fundamental/macro reasoning.
- The **intraday systematic strategy layer** (D3 locked) maps directly to this persona's
  primary horizon. Crypto momentum, liquidation cascade detection, and funding-rate strategies
  are crypto-native intraday strategies.
- **Asset-class separation in the UX** means this persona can have a crypto-only view that
  doesn't force them to look at conservative ETF allocations.
- The **graduated autonomy ladder** (D4) maps naturally: degen traders already want bot
  autonomy. The platform gives them autonomy within configurable risk limits they set.
- Kailash Kaizen's narrative-synthesis capability is the primary technical differentiator for
  this persona vs. existing DEX aggregators.

---

## 2. Persona B — The Systematic Intraday Quant

### 2.1 Profile

A technically sophisticated trader who builds and deploys rule-based or ML-driven strategies
operating on minutes-to-hours timeframes. May be full-time ("prop trader") or part-time (a
software engineer or data scientist with a side trading practice). In 2026, this person's
primary platform in the market is QuantConnect/LEAN for backtesting and research, Interactive
Brokers or Alpaca for execution, and often custom Python infrastructure for live deployment
(V — MenthorQ, WallStreetZen platform comparisons). Their frustration with the existing
ecosystem: backtesting is good but the research-to-live pipeline has friction, there is no
LLM-assisted regime detection, and nothing provides a coherent multi-asset intraday desk.

Key behavioral markers:
- Thinks in Sharpe ratios, drawdown metrics, and signal statistics
- Writes code; comfortable with Python and SQL
- Runs multiple strategies simultaneously; needs portfolio-level position and risk view
- Obsessed with backtest leakage — they have been burned by overfitting; they want rigorous
  walk-forward and live-paper equivalency
- Reviews their own strategies' performance obsessively; they want fine-grained execution data

### 2.2 Goals

- **Alpha persistence:** Strategies that degrade gracefully rather than collapsing suddenly
- **Low friction research-to-live pipeline:** Backtest → paper → live with minimal rework
- **Regime-aware execution:** Systematically reduce exposure when regimes shift unfavorably
- **Multi-strategy diversification:** Uncorrelated strategies across crypto/FX running
  simultaneously without operational complexity blowing up
- **Institutional-quality audit trail:** They want to be able to explain every trade

### 2.3 Risk Tolerance

**Moderate to high, but highly disciplined.** They size positions mathematically (Kelly-derived or
volatility-targeted). They accept drawdowns if within model parameters. They do NOT accept
unexplained losses or black-box execution. Risk tolerance is conditional on understanding
precisely where it comes from.

### 2.4 Primary Asset Classes and Horizons

- **Crypto (PRIMARY intraday):** 24/7 market, high volatility, strong momentum/mean-reversion
  signal structure, liquid perpetuals. Intraday quants favor crypto for exactly these reasons.
- **FX (PRIMARY intraday):** London/NY crossover sessions, London fix strategies, carry
  implementations. FX has institutional-grade liquidity and low transaction costs.
- **Equities (SECONDARY):** Open-to-close momentum, gap strategies, earnings reactions.
  More crowded and more latency-sensitive than crypto/FX for retail quants.
- **ETFs (TERTIARY):** Primarily as hedges or macro overlay instruments, not primary signals.
- **Horizon:** 1-minute to 4-hour bars. Occasionally multi-day if a strategy decays into
  swing territory.

### 2.5 UX Needs

- **Code-first or code-optional:** They want to define strategies in Python or a DSL.
  A drag-and-drop interface without a code escape hatch is a non-starter.
- **Rigorous backtesting:** Point-in-time data (no lookahead), transaction cost modeling,
  slippage simulation. Anything less is not useful to them.
- **Live paper trading with identical code path:** The live execution must use the same
  signal logic as the backtest. Any divergence is a bug to them.
- **Multi-strategy portfolio view:** P&L by strategy, marginal risk contribution, turnover,
  fill quality by venue.
- **LLM as regime oracle, not trade picker:** They explicitly do NOT want LLMs picking
  entries. They want LLMs to characterize market regimes so their classical models can
  reduce/increase exposure appropriately.
- **API-first:** They will connect their own tools. The platform must expose a clean API
  for signal ingestion, parameter updates, and trade overrides.
- **Performance attribution:** They want to decompose returns by signal, time-of-day,
  asset, and market regime.

### 2.6 Trust and Transparency Requirements

- **Full execution transparency:** Every fill — venue, price, timestamp, slippage — must be
  inspectable. Execution opacity is a deal-breaker.
- **Model explainability:** If an LLM vetoes a trade, they want to see the reasoning. They
  will audit it and update their mental model accordingly.
- **Backtest integrity:** They want point-in-time data provenance. The platform must document
  what data universe was used for each backtest run.
- **No black-box risk limits:** Risk limits set by the platform must be configurable and
  understandable. Opaque exposure limits will be circumvented.

### 2.7 Churn Triggers

- Any evidence of backtest lookahead or data leakage
- Execution quality that doesn't match simulation parameters
- LLM outputs that are vague or non-actionable (they will dismiss and ignore, then leave)
- Missing asset class support (e.g., can't trade crypto perps alongside FX)
- Inadequate API programmability
- Platform downtime during trading hours (same as degen — instant credibility loss)
- Information overload without structure (a 2026 churn study confirms cognitive overload
  drives early abandonment — V, Finance Magnates)

### 2.8 trade-maxxin Design Implications

- The **classical AI layer** (ML node families in Kailash ML) is this persona's primary
  value-add. LLM is context/regime only, never the signal.
- **DataFlow's point-in-time market data architecture** is load-bearing for this persona —
  no lookahead in backtesting is a hard requirement.
- The **intraday systematic strategy node library** must be composable via Python/API.
  If it can only be configured via UI, this persona will not adopt it.
- **Performance attribution** must be a first-class feature, not a postscript. This persona
  will pay a premium for it.
- **Multi-strategy meta-allocator** is highly appealing: they already run multiple strategies
  and struggle with manual capital allocation. An agent that dynamically re-weights across
  their strategies based on regime-adjusted Sharpe is a genuine differentiator.

---

## 3. Persona C — The Active Swing Trader

### 3.1 Profile

The largest addressable retail market. This person actively manages their portfolio — not
day-trading, not buy-and-hold — with a holding period of hours to weeks. They blend technical
and fundamental analysis. They follow news flow and react to events. They are typically not
software engineers; they use platforms like TradingView, Thinkorswim (TD Ameritrade/Schwab),
and increasingly LevelFields.ai for event-driven intelligence (V — WallStreetZen, TradeAlgo
platform surveys 2026). They are time-constrained: they cannot monitor markets 24/7 but want
to act decisively when opportunity arises.

Key behavioral markers:
- Checks markets 2–4 times daily; wants push notifications for their specific triggers
- Has a watchlist of 20–50 instruments across asset classes
- News and events drive their biggest wins (earnings surprises, regulatory decisions, macro data)
- Technical analysis is their tactical execution tool; thesis is driven by narrative/event
- Emotionally engaged: wins feel great, losses are painful. Platform must help manage
  this without being patronizing.
- In 2026, increasingly aware of AI tools; open to AI suggestions if they understand the reasoning

### 3.2 Goals

- **Event-driven alpha:** Identify and position around market-moving events before consensus
- **Thesis-to-execution pipeline:** Form a view → find entry → size correctly → manage exit
- **Reduce missed opportunities:** Alert fatigue is real; they want only the signals that matter
- **Risk-to-reward discipline:** They know in theory; they want the platform to enforce it
- **Portfolio context:** Know how a new position fits into existing exposure

### 3.3 Risk Tolerance

**Medium to medium-high.** They hold concentrated positions (3–10 simultaneous trades) with
stop-loss orders, but emotional override is common. Losses larger than expected mentally reset
them. They accept single-trade losses of 2–5% but a string of losses shakes confidence.
They benefit from a HITL approval layer that adds a pause before impulsive decisions.

### 3.4 Primary Asset Classes and Horizons

- **Equities (PRIMARY):** Earnings plays, sector rotations, individual stock catalysts.
  This is their natural habitat.
- **ETFs (STRONG SECONDARY):** Sector ETFs for directional macro plays (XLF for financials,
  SMH for semis). ETFs reduce individual stock risk while maintaining sector directional view.
- **Crypto (GROWING):** They increasingly have crypto exposure. Mostly BTC/ETH at first;
  larger-cap alts when narratives are hot. Event-driven crypto (regulatory approvals,
  protocol upgrades) is directly in their wheelhouse.
- **FX (OCCASIONAL):** Major G10 pairs around macro events (Fed decisions, CPI prints).
  Not their primary domain but accessible for the sophisticated swing trader.
- **Horizon:** Hours to 2–3 weeks. Core swing: 2–5 days.

### 3.5 UX Needs

- **Event intelligence layer:** AI that reads news, SEC filings, earnings transcripts, and
  social sentiment and surfaces the 3 most actionable events for their watchlist. This is
  the LLM sweet spot (D3 confirmed) — exactly news/event-driven swing.
- **Hypothesis presentation, not just alerts:** "AAPL is reporting Thursday. Consensus is
  $1.87 EPS. 3 of 5 supply-chain suppliers beat last week. Implied vol is 18% vs 28% historic.
  LLM hypothesis: beat likely, market may be underpricing positive surprise." This is what
  they want vs. a raw news headline.
- **Clean mobile-first interface:** Most of their monitoring is on mobile. The platform must
  be genuinely excellent on mobile.
- **Watchlist-centric UX:** Everything flows from their watchlist. Not a one-size-fits-all
  dashboard.
- **HITL approval workflow:** "AI found an entry on your TSLA watchlist. Review and approve?"
  They want to stay in control but want the AI doing the legwork.
- **Integrated charting:** They will not leave their charting tool for another platform.
  Either embed TradingView-quality charts or offer a native equivalent.
- **Simplified position sizing:** "You have $50k in buying power. To maintain 2% max risk,
  max position is $1,200 with a stop at $X." They know this but forget in the heat of the moment.

### 3.6 Trust and Transparency Requirements

- **Hypothesis transparency:** They want to know why the AI generated a hypothesis. Not deep
  technical detail — plain language reasoning they can validate or reject.
- **Track record visibility:** The platform's AI-generated hypotheses should have a visible
  win rate, average return, and drawdown. If the AI is wrong a lot, they will notice and leave.
- **Human-first framing:** They are not comfortable with "the AI traded for you." They want
  "the AI suggested; you approved; you traded."
- **Audit trail for their own decisions:** They want to review past trades with the AI's
  original hypothesis to learn from outcomes.
- **No surprise trades:** Any autonomous execution must be clearly previewed and approved.
  Surprises destroy trust immediately and permanently.

### 3.7 Churn Triggers

- Signal noise: too many alerts, most of which don't lead to profit (leads to alert fatigue
  and platform dismissal)
- AI hypotheses that are consistently wrong or non-actionable
- Mobile experience that is inferior to TradingView or Robinhood
- Execution that doesn't feel as responsive as their existing broker
- Missing their primary asset class (if they primarily trade equities, a crypto-heavy platform
  feels wrong)
- Lack of portfolio context (they over-concentrated without realizing it because the platform
  didn't show them)
- Unexplained autonomous actions — even a single trade they didn't approve explicitly will
  cause immediate platform abandonment

### 3.8 trade-maxxin Design Implications

- The **event/news-driven swing horizon** (D3 locked) maps perfectly to this persona. This
  is actually the platform's highest-volume retail user case by headcount.
- The **LLM hypothesis generation and HITL approval flow** (Nexus + PACT) is the primary
  product differentiator for this persona vs. TradingView + Discord alpha calls.
- **Equity and ETF coverage must be first-class** — these are this persona's home.
  Crypto is an extension, not the core.
- The **"discuss with me" capability** (Nexus conversational layer) is extremely valuable
  here: "Should I add to my NVDA position after this earnings?" is a real question they ask.
- Signal quality is existential: the platform's LLM must generate high-precision hypotheses,
  not high-volume noise. A precision-over-recall approach is the right philosophy for alerts.
- **Mobile UX is not optional** — this persona lives on mobile. A desktop-first product
  with a mobile afterthought will fail to capture them.

---

## 4. Persona D — The Macro / Thematic Discretionary Investor

### 4.1 Profile

Thinks in narratives, regimes, and structural forces. Not primarily a technical trader —
their edge is research depth and thesis formation. They follow central bank policy, geopolitics,
commodity cycles, technological disruptions, and demographic shifts. Holding periods range
from weeks to months, occasionally longer. Today they use a research-heavy stack: Bloomberg
or Koyfin for macro data (V — Koyfin verified as a 2026 platform serving this persona),
ChatGPT or Claude for synthesis, Substack/Feedly for curated research, and their broker for
execution. Their frustration: the research and execution stacks are completely disconnected.
They do synthesis in one place and trade in another; context is lost between them.

A 2026 hedge fund AI playbook (V — tommasomariaricci.com) confirms that "global macro funds
combine discretionary macro with quantitative models and are now incorporating AI and machine
learning to enhance forecasting accuracy" — this persona is the retail analog of that
institutional shift.

Key behavioral markers:
- Reads deeply: earnings transcripts, central bank minutes, commodity analyst reports,
  geopolitical research
- Thesis-formation is slow (days to weeks) but conviction is high once formed
- Portfolio turnover is low (monthly to quarterly in core positions)
- Uses ETFs as the primary execution vehicle for macro and thematic plays
- Tends toward intellectualism; wants to understand market structure, not just get a signal
- AI is viewed as a research accelerator, not a trader — they want AI to help them read
  more, not trade for them

### 4.2 Goals

- **Research leverage:** Synthesize more information faster without losing analytical depth
- **Thesis validation:** AI that stress-tests their views by finding contradicting evidence
- **Regime tracking:** Know when the macro regime has shifted enough to exit
- **Thematic portfolio construction:** Translate a macro thesis into optimal ETF/equity basket
- **Risk-adjusted sizing:** How much of their portfolio should a conviction trade be?
- **Long-duration position management:** Monitor positions over months without losing the
  original thesis context

### 4.3 Risk Tolerance

**Moderate, but concentrated.** They hold 5–15 high-conviction thematic positions. Each
position is meaningful (5–15% of portfolio). They accept 20–30% drawdowns on individual
theses if the underlying thesis hasn't changed. They are NOT risk-averse; they are
thesis-driven and will hold through volatility if their research remains intact.

### 4.4 Primary Asset Classes and Horizons

- **ETFs (DOMINANT):** The cleanest vehicle for macro and thematic exposure. Sector ETFs,
  country ETFs, commodity ETFs, factor ETFs. This is the "ETF as lever" principle from D2.
- **Equities (STRONG SECONDARY):** Individual equity exposure in high-conviction stock calls
  within a thematic basket (e.g., long ASML as a semiconductor supply-chain play within an
  AI infra thesis).
- **FX (SECONDARY):** G10 carry trades, EM currency plays, DXY overlay on global portfolios.
- **Crypto (OPPORTUNISTIC):** Bitcoin as digital gold / macro asset; Ethereum as tech
  infrastructure play. Not degen crypto. Enters at regime inflection points.
- **Horizon:** Days to months. Core position: 2–8 weeks. Structural macro: months.

### 4.5 UX Needs

- **Research interface, not a trading terminal:** Primary UX must feel like a Bloomberg for
  thinkers, not a Robinhood for clickers. Dense text, long-form synthesis output, thesis
  document storage.
- **LLM research assistant:** "Summarize the last 3 months of central bank communications and
  identify the key regime change signals." This is their primary AI use case.
- **Thesis journal:** A place to store, evolve, and audit their investment theses over time.
  The AI should be able to reference past theses and flag when new information is contradictory.
- **Thematic basket builder:** Given a thesis (e.g., "AI infrastructure buildout"), the
  platform should propose an ETF + equity basket that captures it cleanly with minimal
  overlap and factor contamination.
- **Slow-burn alert mode:** Weekly digest-style alerts about position updates, not real-time
  noise. "Here is what happened to your thesis positions this week."
- **Portfolio analytics:** Factor exposure analysis, correlation matrix, concentration risk
  by theme. They are building portfolios, not picking trades.
- **Regime dashboard:** A high-level view of current macro regime indicators (yield curve,
  credit spreads, PMI trends, inflation expectations). Kailash Kaizen agents synthesizing
  these into a regime label is a meaningful differentiator.

### 4.6 Trust and Transparency Requirements

- **Deep reasoning transparency:** They want long-form AI reasoning, not bullet-point
  summaries. They will read the AI's thesis and critique it. Surface-level outputs will be
  dismissed as shallow.
- **Source attribution:** Every AI claim must cite the source. "According to the Fed's
  March 2026 minutes, paragraph 4..." is the standard they hold AI to.
- **Thesis version history:** They want to see how their thesis evolved and what the AI
  said at each stage. This is both audit trail and learning tool.
- **Honest uncertainty:** They are sophisticated enough to value "I don't know" or
  "the signals are mixed" over false confidence. AI that projects certainty on genuinely
  uncertain outcomes destroys trust.
- **Low automation appetite:** Of all personas, this one is LEAST interested in automated
  execution. They want AI as a research partner. Automated trading is something they will
  consider eventually but is not the initial value proposition.

### 4.7 Churn Triggers

- AI research outputs that are shallow, generic, or cite obvious sources
- Platform that treats them as a trader when they see themselves as an investor
- Missing macro data feeds (yield curves, PMI, inflation data, central bank schedules)
- No thesis storage or long-term position tracking (they need institutional memory)
- Platform built for short-term traders — constant notifications, gamified streaks,
  "most popular trades today" content is actively alienating
- UX that doesn't support long-form reading and note-taking
- Research that doesn't cite sources (they will fact-check and find errors quickly)

### 4.8 trade-maxxin Design Implications

- The **position/thematic horizon** (D3 locked) and the **ETF lever** principle (D2 locked)
  were built for this persona. The research + thematic basket construction is the core product.
- **ETF and equity coverage** must be deep enough for real macro portfolio construction.
  Country ETFs, sector ETFs, factor ETFs, commodity ETFs — the full instrument universe.
- The **LLM-as-researcher capability** (Kaizen RAG over information sources) is the
  highest-value feature for this persona. The "discuss with me" (Nexus) is their primary UX.
- **DataFlow's point-in-time data** must include macro data series (CPI, PMI, yield curves,
  central bank balance sheets) not just price data. This is an explicit data pipeline requirement.
- This persona becomes a **fund LP seed** — if trade-maxxin produces documented macro
  research with a track record, this persona converts naturally to an LP or a managed account
  client. They are the D4 fund path's most direct on-ramp.
- The **thesis journal + AI memory** is a differentiating product feature not found in any
  current competitor. It requires persistent context across sessions — a Kaizen agent memory
  architecture requirement.

---

## 5. Persona E — The Conservative ETF / Asset Allocator

### 5.1 Profile

The broadest audience segment by headcount but lowest alpha-seeking intensity. Often a
professional (doctor, lawyer, engineer) who is financially literate but time-constrained.
Manages a meaningful portfolio (often $100k–$5M) primarily through ETFs and index exposure.
Doesn't want to trade; wants their capital allocated intelligently with minimal friction.
Currently uses Betterment, Wealthfront, Schwab Intelligent Portfolios, or Fidelity Go for
the core, supplemented by their own ETF selections (V — NerdWallet robo-advisor rankings 2026).
Frustrated that robo-advisors are too passive ("it just holds VTI and rebalances") while
self-management is too time-intensive.

Key behavioral markers:
- Checks portfolio monthly, sometimes quarterly
- Deeply risk-averse to unexplained losses; will call customer support if something looks wrong
- Values tax efficiency; asks about tax-loss harvesting
- Does not want leverage, options, or crypto (at baseline; crypto may become accessible
  as a small satellite allocation once trust is established)
- Wants benchmarking: "Am I beating the S&P 500?"
- Values simplicity in communication: plain English, not financial jargon

### 5.2 Goals

- **Capital preservation + market-rate growth:** Not looking for 10x. Looking for 8–12%
  annual returns with Sharpe > 1.
- **Tax efficiency:** After-tax returns matter; they earn enough that tax drag is significant.
- **Minimum time investment:** Set a strategy, let it run, check in quarterly.
- **Macro-adjusted allocation:** "Should I shift more to international equities given dollar
  weakness?" They want AI guidance on allocation shifts, not trade signals.
- **Comprehensive view:** All accounts, all brokers, all positions in one view.

### 5.3 Risk Tolerance

**Low to moderate.** Maximum drawdown tolerance is approximately 15–20%. They will panic-sell
if drawdown exceeds this threshold if they don't understand why it's happening. Risk communication
is critical: if the platform explains WHY a drawdown is occurring (e.g., "this is consistent with
a rate-rise environment; your bonds are down 8%, historical recovery time X months") they will
hold. Without explanation, they will sell at the bottom.

### 5.4 Primary Asset Classes and Horizons

- **ETFs (DOMINANT, near-exclusive):** Broad market (VTI/SPY), international (VXUS/EFA),
  bonds (BND/AGG), sector tilts (QQQ/XLF), factor tilts (MTUM/VLUE), thematic (clean energy,
  AI infrastructure, healthcare).
- **Equities (SMALL SATELLITE):** May hold 2–5 individual stocks alongside ETF core. Often
  employer stock or familiar brand names.
- **Crypto (SATELLITE, trust-dependent):** Bitcoin only, initially, as <5% satellite. Only
  after the platform has established trust through conservative performance.
- **FX (NONE at baseline):** Not directly accessed.
- **Horizon:** Strategic allocation (months to years). Tactical rebalancing (quarterly).

### 5.5 UX Needs

- **Extreme simplicity:** The primary view must be clean: portfolio value, daily change,
  performance vs. benchmark, risk score. Nothing else at first glance.
- **Progressive disclosure:** Advanced features (factor analysis, tax-loss harvesting,
  sector tilts) are available but never forced. This persona uses 20% of features deeply.
- **Plain-language AI insights:** "Your portfolio is 12% more volatile than your target.
  This is because tech stocks had a rough month. Do you want me to rebalance?"
- **Goal-based framing:** Not "your Sharpe ratio is 0.85" but "you're on track to reach
  your $2M retirement target in 12 years if current performance holds."
- **Automated rebalancing with approval:** The AI suggests a rebalance; they click approve.
  No need to understand the mechanics.
- **Benchmark comparison:** Simple line chart: "Your portfolio (blue) vs. S&P 500 (grey)."
- **No clutter from other personas:** They should never see crypto perpetual futures, FX
  leverage options, or backtest results. Complete UX isolation from the quant/degen layers.

### 5.6 Trust and Transparency Requirements

- **High trust threshold:** They transfer significant capital; they need substantial trust
  signals before doing so. Regulatory compliance badges, clear fee structures, and human
  support availability matter enormously.
- **Fee transparency:** They will compare fees to Betterment (0.25% AUM). The platform must
  justify any premium with demonstrated value.
- **Performance attribution in plain language:** "We avoided 3% losses by reducing bond
  exposure before the Fed hike." Not quantitative attribution — narrative attribution.
- **Autonomy controls they understand:** "Max drawdown limit: 15%. If portfolio falls more
  than this, the system pauses and alerts me." Simple guard rails.
- **Regulatory framing:** They want to know the platform operates within SEC/FINRA frameworks.
  If heading toward RIA territory, that registration matters to them.
- **Data security assurance:** They are not tech-savvy about security but are worried about
  it. Clear communication about security practices (not jargon) is important.

### 5.7 Churn Triggers

- Any unexplained loss greater than 5% in a month (without proactive communication they
  will leave immediately)
- Complex UI that makes them feel out of their depth
- Fees that feel unjustified vs. Vanguard or Betterment
- Autonomous trades they didn't understand or approve
- Missing their benchmark (S&P 500) over 12+ months without explanation
- Platform identity confusion: if the platform feels like a crypto/trading app, they feel
  it's "not for them" and leave
- Customer support failures: this persona calls support. If support is poor, churn is fast.

### 5.8 trade-maxxin Design Implications

- The **"seamless UX" requirement** from D2 is most critical here: this persona must feel
  the platform is conservative and institutional, not a crypto or trading platform, even
  though the platform supports all of the above.
- The **ETF-as-lever** principle (D2) was designed for this persona. ETFs are the instrument
  universe; the platform's macro allocation intelligence is the value-add over Betterment.
- The **meta-allocator agent** (D3 locked) in its most conservative configuration is the
  primary product feature: it dynamically adjusts their ETF allocation based on regime
  signals, surfaced as plain-language recommendations.
- This persona is the **platform's trust anchor** for productization: if conservative
  investors trust trade-maxxin, it validates the platform for the fund path (D4). Their
  track record of conservative capital preservation is the fund LP credibility signal.
- The **separation architecture** must be technically enforced, not just UI-level: this
  persona's data, exposure, and UX layer must be completely isolated from the crypto/quant
  layers. A risk-level configuration at account setup time determines which features render.
- **PACT governance** — the autonomy ladder at its most conservative end — is this persona's
  home. The platform must support a "never trade without my explicit approval" mode permanently.

---

## 6. Persona F — The Fund LP (Future Capital Path)

### 6.1 Profile

Not a trading persona in the active sense — a capital allocator evaluating trade-maxxin as
a managed account or fund investment vehicle. This persona emerges when the platform transitions
from personal capital to managing others' money (D4 locked). In 2026, hedge fund LPs are subject
to increasing regulatory requirements: AML/CFT programs required for all SEC-registered
investment advisers from January 2026 (V — FinCEN rule, v-comply.com), and renewed Form PF
reporting requirements (V — Federal Register, April 2026). The SEC and CFTC proposed raising
reporting thresholds in April 2026 to reduce burden on smaller advisers — a meaningful tailwind
for a sub-$1B emerging fund (V — Bloomberg, April 2026).

LP archetypes vary widely — from high-net-worth individuals to family offices to institutional
allocators — but they share core evaluation criteria:

Key behavioral markers (inference from domain knowledge — I):
- Due diligence horizon: 3–6 months before committing capital
- Track record requirement: typically 2+ years of audited live performance
- Strategy transparency: they want to understand the strategy without revealing proprietary
  signal details (the transparency/IP tension)
- Risk management focus: drawdown control, Sharpe, maximum loss limits, liquidity profile
- Regulatory posture: registered investment adviser, audited books, AML/KYC compliance
- Technology differentiation: in 2026, AI-driven strategies are a positive signal but must
  be paired with risk controls (V — AI for Hedge Funds guide, tommasomariaricci.com)

### 6.2 Goals

- **Capital preservation with institutional-grade risk control:** Not alpha maximization;
  Sharpe-weighted returns with hard drawdown limits
- **Strategy transparency without IP disclosure:** Understand the strategy category, risk
  factors, and expected behavior, without seeing the specific signal logic
- **Liquidity terms:** Know when they can redeem and on what terms
- **Regulatory compliance:** Confirm the manager is properly registered and operating within
  applicable frameworks
- **Alignment of interests:** Manager co-investing meaningful personal capital alongside LP
  capital (exactly the trade-maxxin scenario: founder's own capital first)

### 6.3 Risk Tolerance

**Low to moderate at the LP level** — typically lower than the underlying strategies. They
evaluate funds by max drawdown and Sharpe, not by headline return. A fund that returned 40%
with a -35% drawdown is less attractive than one that returned 18% with -8% drawdown to many
institutional LPs.

### 6.4 UX Needs (Reporting and Investor Portal)

- **Investor reporting portal:** Monthly/quarterly reports in PDF and web format. Standard
  institutional report format: attribution, risk metrics, positioning (at category level),
  commentary.
- **Trade surveillance capability:** LP due diligence teams want to audit that the strategy
  is being executed as described. Immutable audit trail of every agent decision and trade
  is essential (V — confirmed as a PACT requirement in D4 locked scoping).
- **Risk dashboard:** Real-time access to portfolio risk metrics. Not the trading terminal —
  the risk summary (VaR, drawdown from HWM, gross/net exposure).
- **Communication channel:** Access to the portfolio manager (founder) for questions. In the
  personal-to-fund transition, this is a direct relationship.
- **Tax reporting:** K-1s or equivalent reporting for fund LP tax obligations.

### 6.5 Trust and Transparency Requirements

- **Audited track record:** Live performance verified by a third-party auditor. Backtested
  performance is supplementary but not a substitute.
- **Regulatory registration:** SEC RIA registration or exempt reporting adviser status for
  managing LP capital. In the US, crossing $150M AUM triggers full SEC registration.
- **Immutable audit trail:** Every agent decision, trade, and override must be logged and
  tamper-evident. PACT's governance architecture is the technical answer to this requirement.
- **Custodial arrangement:** Funds held at a qualified custodian, not commingled with the
  manager's personal accounts.
- **Clear mandate definition:** The investment mandate (asset classes, leverage limits,
  instrument types, geographic scope) must be documented and demonstrably adhered to.

### 6.6 Churn Triggers (Capital Withdrawal)

- Drawdown that exceeds the mandate without proactive communication
- Any compliance failure or regulatory inquiry
- Strategy drift: executing strategies not in the stated mandate
- Opaque reporting — they receive data but can't understand what's happening
- Manager co-investment declines (if founder reduces own capital in the fund)
- Performance persistently below benchmark with no strategy evolution

### 6.7 trade-maxxin Design Implications

- The **D4 fund path requires architectural preparation from day one** — multi-tenancy
  (DataFlow), audit trails (PACT), investor reporting (Nexus PDF/web export), and
  custody-awareness (trade reconciliation layer).
- **PACT governance** is the primary technical differentiator for LP trust: immutable
  decision logs and agent-level audit trails are features no current retail quant platform
  offers. This is a genuine institutional-grade differentiator.
- The **personal-first execution sequence** (D1) is precisely right for LP credibility:
  "I've been trading my own capital with this system for 2 years with the following verified
  track record" is the strongest LP pitch. Building with LP-grade architecture while trading
  own capital is the compounding investment.
- The **graduated autonomy ladder** (D4) must be configurable per LP mandate: some LPs
  will want fully automated execution within a mandate; others will want HITL approval on
  every trade. PACT's policy engine supports both.
- The **meta-allocator agent** at LP scale manages multiple strategy sleeves, each with
  its own capital, risk limit, and mandate. This is a natural architectural extension of the
  personal meta-allocator.

---

## 7. The Multi-Persona Product Surface

### 7.1 What "Separation with Seamless UX" Actually Means

The D2 requirement is not a marketing aspiration — it is a specific product architecture
requirement. "Separation" means:

1. **Asset-class engine separation:** Each asset class (crypto, FX, equities, ETFs) has
   its own data pipeline, execution adapter, and signal generation. A bug in the crypto
   engine cannot contaminate ETF positions.

2. **Risk parameter isolation:** A crypto account configured at 10× leverage with 50%
   drawdown tolerance must not affect how ETF positions are sized or how risk limits fire.

3. **UX layer separation:** The crypto-native degen should never see an "asset allocator"
   mode. The ETF allocator should never see a perpetual futures ladder. Feature access is
   gated by a risk profile set at onboarding (configurable post-onboarding).

4. **Information flow separation:** A narrative about memecoin season should not appear in
   the macro investor's thesis journal. LLM context must be scoped to the persona's active
   mode.

"Seamless" means:

1. **Single login, single portfolio view** at the top level: total capital, total P&L,
   total risk, across all engines and all asset classes, in one number.

2. **Unified position management:** Risk exposure across the entire book is aggregated.
   Even if the degen and the ETF allocator are the same person running two "accounts," the
   platform-level risk engine sees the whole.

3. **Consistent design language:** The charting, typography, and color conventions are
   identical across personas. Only the content and density change, not the visual grammar.

4. **Shared LLM layer with scoped context:** One underlying Kaizen agent infrastructure;
   context is scoped per active mode. The LLM knows about the user's full portfolio but
   surfaces only relevant content for the current mode.

### 7.2 Onboarding and Persona Gating

The most critical UX moment for multi-persona support is onboarding. Users must:

1. Self-select a primary mode (conservative allocator / swing trader / quant / crypto-native)
2. See only the features relevant to their mode on first session
3. Be able to unlock additional modes with explicit opt-in (expanding risk envelope)
4. See the risk implications of expanding modes in plain language

The risk of NOT doing this: information overload drives early abandonment. CPattern's data
shows 32% of traders quit before 10 trades when platforms overwhelm them (V). For the
conservative ETF allocator, seeing a perpetual futures interface in their first session
is an immediate exit signal.

### 7.3 Feature Mapping Across Personas

| Feature | Degen (A) | Quant (B) | Swing (C) | Macro (D) | ETF Alloc (E) | LP (F) |
|---|---|---|---|---|---|---|
| Crypto perpetuals | Primary | Secondary | Optional | Satellite | Off by default | Mandate-defined |
| FX execution | Secondary | Primary | Occasional | Secondary | Off | Mandate-defined |
| Equity trading | Satellite | Secondary | Primary | Secondary | Satellite | Mandate-defined |
| ETF basket builder | None | None | Secondary | Primary | Primary | Mandate-defined |
| Intraday signals | Critical | Critical | Occasional | None | None | N/A |
| Event/news LLM | Critical | Secondary | Critical | Critical | Weekly digest | N/A |
| Macro regime LLM | Veto only | Context | Context | Primary | Primary | Risk reporting |
| Thesis journal | None | None | Light | Critical | None | N/A |
| Backtesting | None | Critical | Light | None | None | Audit only |
| HITL approval | Optional | Optional | Preferred | Default | Required | Required |
| Full autonomy | Desired | Desired | Optional | Never | Never | Mandate-defined |
| Reporting portal | None | None | None | None | Simple | Full institutional |
| Plain-language AI | Low | Low | High | Medium | Critical | Critical |
| Code/API access | None | Required | None | None | None | None |

### 7.4 The Trust Gradient

Different personas require different trust architectures at the platform layer:

**Maximum autonomy (Personas A and B):** The platform gets out of the way. Risk limits
are set by the user; the platform enforces them mechanically without moral judgment. These
personas want a powerful tool, not a guardian.

**HITL by default (Persona C):** Every AI-generated action requires user approval before
execution. The AI handles research and hypothesis generation; the human handles every
trade decision. Autonomy is an opt-in for experienced users.

**Conservative automation (Persona E):** Rebalancing is automated within approved
parameters. Any material allocation change requires approval. The platform explains
everything in plain language before acting.

**Full institutional controls (Persona F):** All automation is bounded by documented,
LP-approved mandate. Every action is logged. Independent audit trail. No exceptions.

The PACT governance layer (D4 locked) must support all four trust configurations in the same
underlying system. The graduation from one to another must be a configuration change, not
an architectural rebuild.

---

## 8. Productization Path (D1) — Persona Sequencing

The personal-first, productize-later architecture (D1 locked) suggests a natural persona
sequencing for productization:

**Phase 1 (personal alpha engine):** All six personas are present in the founder themselves.
The founder operates across crypto, quant strategies, macro thesis work, and ETF allocation.
Building for the founder's own use proves all six modes.

**Phase 2 (early adopter productization):** Personas B (Quant) and C (Swing Trader) are the
most natural early adopters of a new platform. Quants evaluate rigorously but give detailed
feedback. Swing traders are the largest addressable market and most willing to pay for
demonstrated signal quality.

**Phase 3 (platform scale):** Persona A (Degen) scales virally — crypto-native users share
tools aggressively in community channels when they find something that works. Persona D
(Macro) scales through professional networks and research community word-of-mouth.

**Phase 4 (capital management):** Persona E (ETF Allocator) is the largest SAM but the
hardest to acquire (requires high trust threshold). Persona F (LP) is a conversion from
either E or D once track record is established.

This sequencing means the architecture must support all six from day one, but the product
marketing and go-to-market emphasis shifts per phase.

---

## 9. Seed Implications for Fund-Investor Path (D4)

The fund/RIA path (D4) is primarily seeded by Personas D and E:

- **Persona D (Macro Discretionary):** Most likely to trust an AI-augmented macro strategy
  if the AI's research depth demonstrates genuine analytical rigor. Their LP investment
  follows from validating the platform's thesis quality over time.

- **Persona E (ETF Allocator):** The conservative allocator becomes a managed account
  client before becoming a fund LP. "Manage $500k for me" is the managed account precursor
  to "here's $2M in the fund."

- **Persona B (Quant):** A successful quant using the platform may want to co-invest in
  a quantitative strategy sleeve. This is a natural LP pathway for the quant persona.

Key requirements that seed the D4 path (must be built from day one):
1. **Audited track record infrastructure** (DataFlow point-in-time + PACT immutable logs)
2. **Investor-grade reporting** (Nexus export layer)
3. **Multi-tenant architecture** (DataFlow multi-tenancy — one tenant per LP)
4. **Custodial awareness** (trade reconciliation against custodian records)
5. **Mandate configuration** (PACT policy engine — encode LP mandate as agent constraints)

None of these can be retrofitted without architectural rework. D4 being "architected from
the start" (D1 locked) is the correct decision precisely because Persona F's trust
requirements touch every layer of the stack.

---

## 10. Key Risks and Open Questions

### 10.1 The Alienation Risk

The scoping requirement "do not alienate any investor type" is ambitious. The concrete risk:
building a platform that is neither excellent for degens (who want raw power and speed) nor
excellent for ETF allocators (who want simplicity and safety) — a compromise platform that
half-satisfies everyone. The mitigation is strict UX separation: these personas must never
share a screen or feel they are on the same product. The shared layer is infrastructure and
data, not interface.

### 10.2 The Trust Bootstrapping Problem

Conservative personas (E, F) require track record to trust the platform with real capital.
But building a track record requires operating with real capital. The resolution is D1:
the founder's own capital generates the track record while the architecture is being
validated. The personal-to-product transition has a 12–24 month runway to build the
audited track record that persona E and F require.

### 10.3 The Regulatory Expansion Trigger

The AML/CFT requirement kicking in January 2026 for SEC-registered advisers (V) means
any move toward managing LP capital triggers compliance obligations. The KYC/AML hooks
required in D4 are not optional — they are legally mandated at the point of managing
others' capital. Building PACT governance as the compliance backbone from day one is the
correct architectural decision, not premature optimization.

### 10.4 The LLM Precision Problem

Personas C (Swing) and D (Macro) both require high-precision LLM outputs. A 40% hit rate
on swing trade hypotheses will drive churn faster than no AI at all (false signal is worse
than no signal). The platform needs a robust hypothesis quality measurement and feedback loop
from day one. This is the Kaizen agent evolution loop: hypotheses are scored against outcomes
and the agent evolves its approach over time.

### 10.5 The Mobile Gap

Persona C (Swing) and Persona E (ETF Allocator) both primarily use mobile. The platform
must be genuinely excellent on mobile from launch, not a mobile afterthought. This is a
product investment that competes with Robinhood and Betterment's mobile-first native apps.

---

## 11. Summary

The six investor personas collectively define a coherent multi-persona product surface
that is internally consistent with the locked scoping decisions:

- **D1 (personal-first):** Founder embodies all six personas; personal use validates all modes
- **D2 (multi-asset):** Each persona has a natural asset class mix; ETF as lever serves D and E;
  crypto/FX serve A and B; equities serve B, C, and D
- **D3 (multi-horizon):** Intraday serves A and B; swing serves C; position/thematic serves D and E
- **D4 (autonomy ladder):** Full autonomy for A/B; HITL for C; conservative automation for E; institutional controls for F

The "separation with seamless UX" requirement resolves to: strict UX isolation per persona mode
at the feature and content layer, with a unified portfolio infrastructure, risk engine, and LLM
layer underneath. This is achievable with the Kailash stack (DataFlow for isolation, PACT for
governance, Kaizen for per-persona scoped context, Nexus for per-persona UX surfaces) but
requires that the separation be treated as a first-class architectural constraint, not a
post-implementation concern.
