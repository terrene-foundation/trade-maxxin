# Flow 01 — Personas: Who They Are, Jobs-to-be-Done & What Makes Them Happy

> **This is the foundation flow.** Before features, before plans, before any todo, we must
> know WHO the users are, WHAT progress they are trying to make, HOW they will use the desk,
> and WHAT MAKES THEM HAPPY — so we don't chase features in a vacuum. Every other user-flow
> (02–06) lives inside one or more of these personas. This file grounds them all.

**Authority chain:** `01-analysis/00-scoping.md` (locked D1–D4) +
`02-plans/00-decisions-ratified.md` (founder overrides D-RT1–4 + SINGLE-OPERATOR v1) →
`specs/10-product-value.md` §5 (the canonical six personas) + `specs/03-strategies.md` §2.1

> **⚑ CANONICAL PERSONA SCHEME (normalized 2026-06-26 — supersedes any prior A–G lettering).**
> Single source of truth: `specs/10-product-value.md` §5 — **A**=Crypto-Native/Active Trader · **B**=Systematic Intraday Quant · **C**=Active Swing Trader · **D**=Macro/Thematic Discretionary · **E**=Conservative ETF/Asset Allocator · **F**=Fund LP. **The Founder** is a named role (not a letter): the v1 single-operator who embodies all six archetypes at once. Flows 02–06 and `_index.md` use this scheme.
(horizon↔persona) + `01-analysis/01-research/04-investor-personas.md` (persona research source).

**v1 scope reminder (binding):** trade-maxxin runs **SINGLE-OPERATOR** for v1
(`02-plans/00-decisions-ratified.md` § Operating mode). The **founder is the primary v1 user**
and embodies all the other personas at once. Personas B–G are **designed-for** — the
architecture must not foreclose them, but `/todos` MUST NOT build the multi-tenant product
surface in v1. Every persona section below is tagged **[V1]** (the founder lives here now) or
**[PHASE-2+]** (designed-for; do not over-build). This tagging is the whole point: it tells
`/todos` what to build now versus what to merely keep possible.

---

## 0. How To Read A Persona Here

Each persona is specified as the discipline requires — from the USER's vantage, not the
system's:

- **Who they are** — the human, how they operate today, what stack they already use.
- **Job-to-be-Done (JTBD)** — the progress they are trying to make (Christensen sense: "when
  ___, I want to ___, so I can ___"). The JTBD is the trigger that brings them to a trading desk.
- **What they NEED from a trading desk** — the capabilities without which they will not adopt.
- **Risk tolerance + preferred asset classes / horizons** — their real behavioral envelope.
- **WHAT MAKES THEM HAPPY** — the explicit value moment (the aha) that earns loyalty. Named.
- **What makes them CHURN** — the failure that loses them, often permanently.
- **Trust / transparency bar** — what the desk must expose (or hide) for them to trust it.
- **v1 tag + primary flow(s)** — which of flows 02–06 this persona lives in.

The personas look irreconcilable on the surface (crypto degen vs. conservative ETF allocator),
but they share ONE deep need: **an AI-augmented desk that handles the complexity they cannot or
will not manage by hand, surfaces decisions with genuine context, and respects their risk
envelope without patronizing them.** The product is "separation with seamless UX" precisely so
each persona feels the desk was built for them alone (D2).

---

## The Founder — Primary v1 Single-Operator User (embodies all six archetypes A–F) **[V1 — THIS IS WHO WE BUILD FOR NOW]**

> The founder is NOT a seventh archetype bolted on. The founder is the **single human who
> contains all six investor archetypes at once** and is the only user in v1. Building for the
> founder's own use proves every mode (`specs/10-product-value.md` §10 Phase-1; research §8
> Phase-1 "all six personas are present in the founder themselves"). Every other persona below
> is a future externalization of one facet of the founder's own behavior.

### Who they are

The owner-operator of trade-maxxin, trading their **own capital first** (D1 personal-first).
Simultaneously: a crypto-active trader (runs perps on Hyperliquid), a systematic quant (writes
Python signal code), a macro thinker (forms ETF/FX theses), and the eventual fund manager
(D4 path). They are owner + approver + beneficiary all at once (`specs/10-product-value.md`
§8.2 C5: single-operator autonomy ladder). They are technical, but their scarcest resource is
**attention across four asset classes and three horizons simultaneously** — exactly what no
single human can hold.

### Job-to-be-Done

> "When I have an edge-generating idea across crypto, FX, equities, or ETFs — but cannot
> personally read every news source, run every backtest, and watch every venue 24/7 — I want
> an AI desk that owns the information/strategy/orchestration layer and a classical layer that
> owns signal/sizing/execution, so I can compound my own capital with a leakage-disciplined,
> self-evolving system and earn the track record that later unlocks managing others' money."

The progress: **turn scattered, attention-bounded discretionary trading into a governed,
always-on, self-improving desk** — and produce the audited track record that is the D4 fund pitch.

### What they NEED from the desk

- The **LLM-alpha desk + self-evolving loop** as the core product, not optionality (D-RT2;
  `specs/04-agent-desk.md`, `specs/05-evolve-loop.md`). This is the USP they are building.
- **Leakage-free validation** they can trust — forward live-paper performance, never a
  backtest the LLM could have leaked into (D-RT1; `specs/06b-llm-leakage-control.md`).
- A **single unified portfolio + risk view** across all four asset classes and three horizons
  (`specs/10-product-value.md` §6.2; total capital, total P&L, total risk in one number).
- The **deterministic risk gate** firing on every order — quarter-Kelly, venue-native
  bracket/stop, stress-correlation cap, per-venue survivability (D-RT3; `specs/07-risk-gate.md`).
- The **graduated autonomy ladder** they can climb as proven edge accrues — paper → HITL →
  bounded autonomy (D4; `specs/08-autonomy-ladder.md`), with the founder as the sole approver.
- An **immutable audit trail of every agent decision and trade** from day one — this is what
  makes the eventual fund pitch credible (`specs/09-governance-compliance.md`, C9).

### Risk tolerance + asset classes / horizons

- **Risk tolerance:** disciplined-aggressive. Willing to run leverage on crypto/FX, but only
  behind a hard pre-trade risk gate (quarter-Kelly, stress-correlation). Accepts drawdown
  inside model parameters; does NOT accept unexplained loss or a leaked backtest.
- **Asset classes:** ALL FOUR (crypto · FX · equities · ETFs) — crypto-first for
  infrastructure-validation value (D-RT4: 24/7, data-rich, no market hours).
- **Horizons:** ALL THREE (intraday systematic · event/news swing · position/thematic), plus
  the **meta-allocator** distributing capital across the strategy portfolio (`specs/03-strategies.md`
  §6).

### WHAT MAKES THEM HAPPY (the value moment)

1. **"The desk surfaced an edge I would have missed."** A narrative inflection, an earnings
   read, or a regime shift the founder did not have attention to catch — surfaced as a
   structured, sized, risk-gated hypothesis. The Augment + Amplify moment
   (`specs/10-product-value.md` §2.2–2.3).
2. **"It survived live because we validated it honestly."** A strategy promoted on forward
   live-paper performance actually holds on real capital — the moat-enabler paying off (D-RT2
   reconciliation: the discipline is WHY the alpha is defensible).
3. **"It got smarter without me coding it."** The evolve loop generated, validated, and
   promoted a strategy variant the founder never wrote (MOAT-1, the time-locked moat;
   `specs/05-evolve-loop.md`).
4. **"I have a clean, audited track record."** Every decision and trade logged, point-in-time,
   tamper-evident — the founder can SEE the D4 fund pitch accumulating (MOAT-2).

### What makes them CHURN (or, here: abandon/distrust the build)

- A backtest that leaked LLM hindsight and blew up live — the one failure D-RT1 exists to
  prevent. This is existential, not a churn nuisance.
- A risk-gate bypass that let a stress-correlated book breach the daily circuit breaker (D-RT3).
- A single-venue failure (FTX-class) taking down the whole portfolio because per-venue caps
  were not survivable (D-RT3, C6).
- The desk presenting fake/simulated data as real (zero-tolerance: no stubs in the live path).

### Trust / transparency bar

**Maximum** — the founder built it and stakes their own capital. They need to inspect every
agent decision's reasoning, every fill, every point-in-time data read, and every autonomy-ladder
gate. Opacity anywhere is a build defect, not a UX preference. The founder is the live embodiment
of "the discipline is the moat" — they trust the desk exactly as far as it can prove its honesty.

### v1 tag + primary flows

**[V1].** The founder lives across **every** flow (02–06) at once, in single-operator mode. In
practice the founder is the user walking flows 02 (onboarding/first-run), 03–05 (the trading
journeys), and 06 (the autonomy-ladder/governance journey) during v1 build and dogfooding.

---

## Persona A — The Crypto-Native / Active Trader **[PHASE-2+ designed-for; the founder exercises this facet in V1]**

### Who they are

The earliest-adopter, highest-volatility trader. In 2026 spans pure on-chain degens to
sophisticated perpetual-DEX traders running yield + cross-chain strategies (research §1.1:
DEX-to-CEX perp ratio tripled 6.3%→18.7% in 2025). Multi-protocol, fee-obsessed,
narrative-driven. Lives in Telegram/Discord/X; tracks wallet analytics and on-chain flows
obsessively. Operates across CEXs (Binance, Bybit, OKX) and DEXs (Hyperliquid) simultaneously.

### Job-to-be-Done

> "When a crypto narrative is inflecting and I need to be early before consensus — across
> multiple venues, 24/7, at the best fill — I want a desk that tracks emerging narratives and
> on-chain signals and executes fast within risk limits I set, so I capture asymmetric upside
> without babysitting every chart."

The progress: **be early on the next narrative cycle and execute superiorly, without 24/7
manual attention.**

### What they NEED from the desk

- A **first-class crypto engine**, not a bolt-on (research §1.8). Narrative-tracking LLM is the
  single highest-value LLM contribution for this persona.
- **Intraday crypto strategies** as a node library: momentum, liquidation-cascade detection,
  funding-rate strategies (`specs/03-strategies.md` §2.1 intraday + §3.1 on-chain feature family).
- **Multi-venue aggregation** (CEX + DEX), sub-second order confirmation, on-chain analytics
  piped into LLM context.
- **Maximum autonomy within user-set risk limits** — they already want bot autonomy
  (`specs/10-product-value.md` §6.3 trust gradient: "platform gets out of the way").
- A **portfolio view without moral judgment** — their allocation is unconventional; the desk
  displays it neutrally.

### Risk tolerance + asset classes / horizons

- **Risk tolerance: EXTREME.** Accepts total loss on individual positions as cost of doing
  business; sizes degen plays as small fractions. Capital sizing IS their risk management. The
  desk must respect this without moralizing — BUT the D-RT3 risk gate still binds (venue-native
  stop on every leveraged position, per-venue survivability cap). Their freedom is bounded by
  the deterministic gate, not by UI nagging.
- **Asset classes:** crypto DOMINANT (perps, spot alts, DeFi); FX secondary/latent (the
  graduation path); equities/ETFs tertiary (only crypto-adjacent thematics).
- **Horizons:** intraday to swing PRIMARY.

### WHAT MAKES THEM HAPPY

**"The desk called the narrative before the crowd — and filled me first."** A narrative
inflection ("AI-agent token season starting") surfaced early + best-execution fill. Execution
quality and tool power, not safety features, earn their loyalty (research §1.6).

### What makes them CHURN

- Execution lag or slippage during volatile markets (immediate abandonment).
- Moralizing UI / risk warnings that assume they don't understand risk.
- Missing the current hot narrative or chain; platform downtime during a major event (often
  permanent churn — research §1.7).
- Fees that fail to match DEX competition after zero-fee models normalized.

### Trust / transparency bar

**Low institutional trust, high tool-power expectation.** Trust earned through execution
quality. They want **explainable LLM outputs** (to calibrate and override, not because they
distrust AI) and **on-chain verifiability** if the desk executes on their behalf. No forced
compliance theater.

### v1 tag + primary flow

**[PHASE-2+]** as an external persona. In **[V1]** the founder exercises this facet directly
(crypto-first, D-RT4). **Primary flow: Flow 03 — Intraday / Crypto-Native Trading Journey**
(the fast, narrative + on-chain, autonomy-within-limits path). Maps to `specs/03-strategies.md`
§2.1 intraday-systematic row.

---

## Persona B — The Systematic Intraday Quant **[PHASE-2+ designed-for; the founder exercises this facet in V1]**

### Who they are

Technically sophisticated; builds and deploys rule-based / ML-driven strategies on
minutes-to-hours timeframes. Full-time prop trader or an engineer/data-scientist with a side
practice. Today's stack: QuantConnect/LEAN for backtest+research, IBKR/Alpaca for execution,
custom Python for live (research §2.1). Thinks in Sharpe, drawdown, signal statistics. Writes
code; comfortable with Python + SQL. Burned by overfitting — obsessed with leakage and
walk-forward / live-paper equivalency.

### Job-to-be-Done

> "When I have multiple uncorrelated intraday strategies across crypto and FX, I want a desk
> with a frictionless research→paper→live pipeline, point-in-time data with zero lookahead, an
> LLM that characterizes regimes (not picks trades), and a meta-allocator that re-weights my
> strategies by regime-adjusted Sharpe — so I run a coherent multi-asset intraday desk without
> the operational complexity blowing up."

The progress: **run many uncorrelated intraday strategies as one disciplined desk, with
alpha that degrades gracefully and an institutional-quality audit trail.**

### What they NEED from the desk

- **Point-in-time data, no lookahead** — a HARD requirement (`specs/01-data-spine.md` C8:
  DataFlow is the sole as-of decision-time read authority; NautilusTrader catalog is
  write/replay-only).
- **Identical code path for paper and live** — any divergence is a bug to them.
- **LLM as regime oracle, NOT trade-picker** — the typed regime payload gates which classical
  signal model runs (`specs/03-strategies.md` §3.2 regime-conditional models + §5.1 LLM→classical
  payload `regime_label`/`regime_confidence`).
- **Code-first / API-first** composability — strategies in Python/DSL; clean API for signal
  ingestion, parameter updates, trade overrides. A UI-only config is a non-starter (research §2.5).
- **Performance attribution** as a first-class feature — decompose returns by signal,
  time-of-day, asset, regime (`specs/03-strategies.md` §5.2 `pnl_attribution`).
- The **multi-strategy meta-allocator** — dynamically re-weights across their strategies on
  regime-adjusted Sharpe (`specs/03-strategies.md` §6; a genuine differentiator).

### Risk tolerance + asset classes / horizons

- **Risk tolerance: moderate-to-high but mathematically disciplined.** Kelly-derived /
  vol-targeted sizing (quarter-Kelly per D-RT3). Accepts drawdowns inside model parameters;
  does NOT accept unexplained losses or black-box execution.
- **Asset classes:** crypto PRIMARY (24/7 perps), FX PRIMARY (London/NY crossover); equities
  secondary; ETFs tertiary (hedges/overlay).
- **Horizons:** 1-minute to 4-hour bars (intraday).

### WHAT MAKES THEM HAPPY

**"Live execution exactly matched my backtest — and the regime oracle cut my exposure before
the chop."** Provable point-in-time integrity + identical paper/live code path + LLM regime
characterization that demonstrably improved their classical model's timing. They will pay a
premium for performance attribution.

### What makes them CHURN

- ANY evidence of backtest lookahead or data leakage (instant credibility loss — this is the
  D-RT1 promise made user-visible).
- Execution quality not matching simulation parameters.
- Vague / non-actionable LLM outputs (dismissed, then they leave).
- Missing asset-class support (can't run crypto perps alongside FX), inadequate API
  programmability, downtime during trading hours.

### Trust / transparency bar

**Full execution transparency** (every fill: venue, price, timestamp, slippage — inspectable).
**Backtest integrity** with point-in-time data provenance. **Model explainability** (LLM-veto
reasoning auditable). **No black-box risk limits** — configurable and understandable, or they
get circumvented.

### v1 tag + primary flow

**[PHASE-2+]** as external; **[V1]** the founder exercises this facet (writes signal code,
runs intraday strategies, demands leakage-free validation). **Primary flow: Flow 03 — Intraday
Systematic Journey** (shared with Persona A; the quant is the code-first, regime-oracle variant
of the same intraday surface). Maps to `specs/03-strategies.md` §2.1 intraday + §3 classical
layer + §5 typed handoff.

---

## Persona C — The Active Swing Trader **[PHASE-2+ designed-for; the largest external retail market by headcount]**

### Who they are

The largest addressable retail market. Actively manages a portfolio — not day-trading, not
buy-and-hold — holding hours to weeks. Blends technical + fundamental; reacts to news/events.
Typically NOT an engineer; uses TradingView, Thinkorswim, increasingly event-driven AI tools
(research §3.1). Time-constrained: cannot watch markets 24/7 but wants to act decisively on
opportunity. Checks markets 2–4×/day; wants push notifications for their specific triggers;
watchlist of 20–50 instruments. Emotionally engaged (wins feel great, losses hurt).

### Job-to-be-Done

> "When a market-moving event hits an instrument on my watchlist, I want the AI to read the
> news/filings/transcripts, hand me a plain-language hypothesis with its reasoning and a
> correct position size, and let me approve before anything trades — so I capture event-driven
> alpha without missing the move and without surprises."

The progress: **form a thesis → find entry → size correctly → manage exit, with the AI doing
the legwork and the human keeping control.**

### What they NEED from the desk

- An **event-intelligence layer** — the LLM sweet spot (D3): reads news, SEC filings, earnings
  transcripts, sentiment; surfaces the 3 most actionable events for THEIR watchlist
  (`specs/04-agent-desk.md` LLM-first; `specs/03-strategies.md` §2.1 event/news-driven-swing row,
  the PRIMARY LLM-alpha horizon).
- **Hypothesis presentation, not raw alerts** — "AAPL reports Thursday; supply-chain data
  suggests beat; implied vol underprices upside" (`specs/10-product-value.md` §5.3).
- **HITL approval by default** — "AI found an entry on your TSLA watchlist. Review and approve?"
  They want control + AI legwork (`specs/08-autonomy-ladder.md` HITL rung; trust gradient
  research §7.4).
- **Mobile-first, watchlist-centric** UX with integrated charting; **visible AI track record**
  (win rate / avg return on surfaced ideas).
- **Simplified position sizing** surfaced at decision time (quarter-Kelly translated to "max
  position $X, stop at $Y").

### Risk tolerance + asset classes / horizons

- **Risk tolerance: medium to medium-high.** 3–10 concurrent positions with stops, but
  emotional override is real. Accepts single-trade losses 2–5%; a string of losses shakes
  confidence. Benefits from the HITL pause before impulsive decisions.
- **Asset classes:** equities PRIMARY; ETFs strong secondary (sector plays); crypto growing
  (BTC/ETH, event-driven); FX occasional (G10 around macro events).
- **Horizons:** hours to 2–3 weeks; core swing 2–5 days.

### WHAT MAKES THEM HAPPY

**"The AI handed me a high-precision, plain-language thesis I could validate — and I approved
it and it worked."** Precision over recall on alerts (a 40% hit-rate drives churn faster than
no AI at all — research §10.4). The "discuss with me" follow-up ("should I add to NVDA after
earnings?") is the second happiness beat (`specs/04-agent-desk.md` conversational layer).

### What makes them CHURN

- Signal noise / alert fatigue (most alerts not profitable → dismissal).
- AI hypotheses consistently wrong or non-actionable.
- Mobile experience inferior to TradingView/Robinhood.
- **Any unexplained autonomous action** — even a single un-approved trade is immediate,
  permanent abandonment (research §3.7).

### Trust / transparency bar

**Hypothesis transparency** (plain-language reasoning they can validate/reject — NOT deep
technical detail). **Track-record visibility** (AI's win rate on surfaced ideas). **Human-first
framing** ("the AI suggested; you approved; you traded" — never "the AI traded for you").
**No surprise trades** — every autonomous execution previewed and approved.

### v1 tag + primary flow

**[PHASE-2+]** (external). The founder exercises the event-swing facet in v1, but the
mobile-first retail surface is Phase-2. **Primary flow: Flow 04 — Event/News Swing + HITL
Approval Journey.** Maps to `specs/03-strategies.md` §2.1 event/news-swing + `specs/08-autonomy-ladder.md`
HITL rung. This is the platform's highest-volume retail user case by headcount.

---

## Persona D — The Macro / Thematic Discretionary Investor **[PHASE-2+ designed-for; most-direct D4 fund on-ramp]**

### Who they are

Thinks in narratives, regimes, structural forces. Edge is research depth + thesis formation,
not technical trading. Follows central-bank policy, geopolitics, commodity cycles, tech
disruption, demographics. Holds weeks to months. Stack today: Bloomberg/Koyfin, ChatGPT/Claude
for synthesis, Substack/Feedly, broker for execution — research and execution stacks completely
disconnected (research §4.1, their core frustration). Intellectual; wants to understand market
structure. Views AI as a research accelerator, NOT a trader.

### Job-to-be-Done

> "When I'm forming or maintaining a high-conviction macro thesis, I want an AI research partner
> that synthesizes central-bank communications, commodity reports, and filings at depth, cites
> every source, stress-tests my view by finding contradicting evidence, and translates the
> thesis into a clean ETF/equity basket — so I can compound research leverage without losing
> analytical depth, and monitor positions over months without losing the thesis context."

The progress: **synthesize more information faster without losing depth; translate conviction
into an optimal basket; know when the regime has shifted enough to exit.**

### What they NEED from the desk

- The **LLM-as-researcher** (Kaizen RAG over information sources) — the highest-value feature
  for this persona (`specs/04-agent-desk.md` RAG + memory). Long-form reasoning, NOT bullets.
- A **thesis journal with AI memory** — store/evolve/audit theses over time; the AI references
  past theses and flags contradicting new evidence (`specs/05-evolve-loop.md` C10: deep-memory
  beliefs, evidence-tagged + scheduled audit). A differentiating feature in no current competitor.
- A **thematic basket builder** — given a thesis, propose an ETF+equity basket with minimal
  overlap/factor contamination (`specs/03-strategies.md` §4.1 Black-Litterman, LLM-typed BL views).
- A **regime dashboard** + macro data feeds (yield curves, PMI, inflation, central-bank
  schedules) point-in-time (`specs/01-data-spine.md` must carry macro series, not just price).
- **Slow-burn weekly-digest alerts** (not real-time noise) + portfolio analytics (factor
  exposure, correlation, concentration by theme).

### Risk tolerance + asset classes / horizons

- **Risk tolerance: moderate but concentrated.** 5–15 high-conviction positions at 5–15% each.
  Accepts 20–30% drawdowns on individual theses if the thesis is intact. Thesis-driven, not
  risk-averse — holds through volatility while research holds.
- **Asset classes:** ETFs DOMINANT (the "ETF as lever" principle, D2 — sector/country/commodity/
  factor); equities strong secondary (high-conviction names within a basket); FX secondary
  (G10 carry, DXY overlay); crypto opportunistic (BTC/ETH as macro assets at regime inflection).
- **Horizons:** days to months; core 2–8 weeks; structural macro = months. The position/thematic
  horizon (`specs/03-strategies.md` §2.1 row 3).

### WHAT MAKES THEM HAPPY

**"The AI read three months of central-bank communications, cited every claim to the source,
found the evidence against my thesis I'd missed, and built me a clean basket."** Source
attribution on every claim ("per the Fed's March 2026 minutes, ¶4…") + honest uncertainty
("the signals are mixed") over false confidence (research §4.6). Deep reasoning transparency,
not shallow summaries.

### What makes them CHURN

- Shallow / generic AI research citing obvious sources.
- Being treated as a trader when they see themselves as an investor (gamified streaks,
  "most popular trades today" content is actively alienating).
- Missing macro data feeds; no thesis storage / long-term tracking.
- Research that doesn't cite sources (they fact-check and find errors fast).

### Trust / transparency bar

**Deep reasoning transparency** (long-form). **Source attribution on every claim.** **Thesis
version history.** **Honest uncertainty** valued over false confidence. **Lowest automation
appetite of all personas** — AI as research partner; automated execution considered eventually,
NOT the initial value proposition.

### v1 tag + primary flow

**[PHASE-2+]** (external). The founder exercises the macro-thesis facet in v1. **Primary flow:
Flow 05 — Macro/Thematic Research → Basket → Position Journey** (research-interface, thesis
journal, basket builder). Maps to `specs/03-strategies.md` §2.1 position/thematic + §4 BL
optimization + §6 meta-allocation. **This persona is the most direct D4 fund on-ramp** — a
documented macro track record converts them to LP or managed-account client (research §4.8, §9).

---

## Persona E — The Conservative ETF / Asset Allocator **[PHASE-2+ designed-for; the platform's trust anchor; largest SAM, hardest to acquire]**

### Who they are

Broadest segment by headcount, lowest alpha-seeking intensity. Often a professional (doctor,
lawyer, engineer) — financially literate but time-constrained. Manages a meaningful portfolio
($100k–$5M) through ETFs + index exposure. Doesn't want to trade; wants capital allocated
intelligently with minimal friction. Uses Betterment/Wealthfront/Schwab Intelligent
Portfolios today; frustrated robos are too passive while self-management is too time-intensive
(research §5.1). Checks portfolio monthly/quarterly. Values tax efficiency, benchmarking
("am I beating the S&P 500?"), and plain-English communication.

### Job-to-be-Done

> "When I want my capital to grow at market-plus rates with minimal time and no surprises, I
> want an AI that allocates intelligently across ETFs, explains every move and every drawdown
> in plain language before acting, rebalances within limits I approve, and shows me my progress
> toward my goals — so I get better-than-robo allocation without becoming a day-trader."

The progress: **capital preservation + market-rate growth (8–12%, Sharpe > 1), tax-efficient,
with the minimum possible time investment and zero unexplained loss.**

### What they NEED from the desk

- **Extreme simplicity** as the primary surface (portfolio value, daily change, vs-benchmark,
  risk score — nothing else at first glance) with **progressive disclosure** (advanced features
  available, never forced — research §5.5).
- The **meta-allocator in its most conservative configuration** — dynamically adjusts ETF
  allocation on regime signals, surfaced as plain-language recommendations
  (`specs/03-strategies.md` §6; `specs/10-product-value.md` §5.5).
- **Conservative automation** — rebalancing within approved parameters; every material change
  requires approval (`specs/08-autonomy-ladder.md` conservative-automation rung).
- **Plain-language risk communication** — "your portfolio is 12% more volatile than target;
  here's why" — the panic-sell prevention mechanism (research §5.3).
- **Goal-based framing** (retirement target in years, not Sharpe ratios), benchmark comparison,
  **complete UX isolation** from crypto/quant layers (D2 separation; technically enforced at the
  DataFlow multi-tenant + PACT policy layer, not just UI — research §5.8).
- **Regulatory framing + customer support** signals (SEC/FINRA; this persona calls support).

### Risk tolerance + asset classes / horizons

- **Risk tolerance: low to moderate.** Max drawdown tolerance ~15–20%. WILL panic-sell beyond
  threshold IF they don't understand why — so risk communication is existential, not cosmetic.
- **Asset classes:** ETFs DOMINANT, near-exclusive (broad market, international, bonds, sector,
  factor, thematic); equities small satellite; crypto satellite + trust-dependent (Bitcoin only,
  <5%, only after trust established); FX none at baseline.
- **Horizons:** strategic (months–years); tactical rebalancing (quarterly).

### WHAT MAKES THEM HAPPY

**"It explained the drawdown before I panicked — and showed me I'm still on track for my goal."**
Plain-language narrative attribution ("we avoided 3% losses by reducing bond exposure before the
Fed hike") + goal-based progress framing. The conservative meta-allocator beating a static
robo-portfolio with comprehensible reasoning.

### What makes them CHURN

- Any unexplained loss > 5% in a month without proactive communication (immediate departure).
- Complex UI that makes them feel out of their depth; fees unjustified vs Vanguard/Betterment.
- Autonomous trades they didn't understand/approve.
- **Platform identity confusion** — if the desk feels like a crypto/trading app, they feel
  "it's not for me" and leave (research §5.7; the alienation risk D2 names).
- Customer-support failures (this persona calls support; poor support = fast churn).

### Trust / transparency bar

**High trust threshold** (they transfer significant capital — need regulatory badges, clear
fees, human support). **Fee transparency** (compared to Betterment 0.25% AUM). **Plain-language
performance attribution** (narrative, not quantitative). **Autonomy controls they understand**
("max drawdown 15% → system pauses and alerts me"). **A permanent "never trade without my
explicit approval" mode** (`specs/08-autonomy-ladder.md`).

### v1 tag + primary flow

**[PHASE-2+]** (external; the hardest to acquire — highest trust threshold, Phase-4 GTM per
`specs/10-product-value.md` §10). The founder exercises the ETF-allocation facet in v1.
**Primary flow: Flow 06 — Conservative Allocation + Approve-Rebalance Journey** (the simple,
plain-language, conservative-automation surface). Maps to `specs/03-strategies.md` §6
meta-allocator (conservative config) + `specs/08-autonomy-ladder.md` conservative-automation rung.
**This persona is the platform's trust anchor for productization** — if conservative investors
trust the desk, it validates the D4 fund path (research §5.8, §9).

---

## Persona F — The Fund LP (Future Capital Path) **[PHASE-2+ / Phase-4 designed-for; NOT a trading persona]**

### Who they are

NOT a trading persona — a **capital allocator** evaluating trade-maxxin as a managed account or
fund vehicle. Emerges when the desk transitions from personal capital to managing others' money
(D4). Archetypes vary (HNWI → family office → institutional allocator) but share core
evaluation criteria. In 2026, subject to AML/CFT requirements for SEC-registered advisers
(FinCEN rule, Jan 2026) and Form PF reporting (research §6.1). Due-diligence horizon 3–6 months;
typically wants 2+ years of audited live performance.

### Job-to-be-Done

> "When I'm evaluating where to allocate capital, I want to confirm the manager has an audited
> live track record, an immutable decision/trade audit trail, a documented mandate they
> demonstrably adhere to, proper custody, and AML/KYC compliance — and that they co-invest
> their own capital alongside mine — so I can commit with institutional-grade confidence that
> the strategy is what it claims and the risk is controlled."

The progress: **commit capital to a strategy I can verify, with drawdown control, transparency
without IP disclosure, and aligned interests.**

### What they NEED from the desk

- **Audited track record** (2+ years live; backtest is supplementary, never a substitute).
- **Immutable audit trail** of every agent decision + trade + override — tamper-evident
  (`specs/09-governance-compliance.md`; PACT governance; MOAT-2). This is the primary technical
  differentiator no retail quant platform offers.
- **Strategy transparency WITHOUT IP disclosure** — understand the category/risk factors/expected
  behavior without seeing signal logic (the transparency/IP tension).
- **Mandate-bounded automation** — LP-approved parameters encoded as agent constraints
  (`specs/08-autonomy-ladder.md` configurable per LP mandate; PACT policy engine).
- **Institutional reporting** (monthly/quarterly PDF/web; attribution, risk metrics,
  category-level positioning, commentary; K-1s), a **risk dashboard** (VaR, drawdown-from-HWM,
  gross/net exposure), a **qualified custodian** + trade reconciliation, AML/KYC compliance
  (CFTC Reg-166.3 minimums, C9).

### Risk tolerance + asset classes / horizons

- **Risk tolerance: low to moderate at the LP level** — typically LOWER than the underlying
  strategies. Evaluates by max drawdown + Sharpe, NOT headline return (a +40% / −35%-DD fund is
  less attractive than +18% / −8%-DD).
- **Asset classes / horizons:** defined by the **mandate**, not by personal preference. The LP
  cares about the envelope (asset classes, leverage limits, instrument types, geographic scope)
  being documented and adhered to.

### WHAT MAKES THEM HAPPY

**"I could independently audit that the strategy executed exactly as described — and the manager
has skin in the game."** The immutable PACT audit trail + manager co-investment (the
trade-maxxin scenario exactly: founder's own capital first, D1). Documented audited track record
that IS the pitch: "I've run this on my own capital for N months with this verified performance."

### What makes them CHURN (capital withdrawal)

- Drawdown exceeding the mandate without proactive communication.
- Any compliance failure or regulatory inquiry; strategy drift (executing outside the mandate).
- Opaque reporting (data without understanding).
- Manager co-investment declining; persistent below-benchmark with no strategy evolution.

### Trust / transparency bar

**Institutional / maximum-formality.** Audited track record (third-party verified). Regulatory
registration (SEC RIA or exempt reporting adviser; $150M AUM triggers full SEC registration).
Immutable, tamper-evident audit trail. Qualified custodian (not commingled). Clear, documented,
demonstrably-adhered mandate. **Full institutional controls** — all automation bounded by the
LP-approved mandate; every action logged (research §7.4 trust gradient, lowest-autonomy end).

### v1 tag + primary flow

**[PHASE-2+ / Phase-4].** Built-for from day one at the ARCHITECTURE level (D1: audit trails,
multi-tenancy, reporting, custody-awareness CANNOT be retrofitted — research §6.7, §9), but the
LP product surface is Phase-4. The LP is a **conversion** from Persona D (macro) or Persona E
(ETF allocator) once an audited track record exists. **Primary flow: Flow 06 — Governance /
Autonomy-Ladder / Investor-Reporting Journey** (shared governance surface with the founder's
own autonomy-ladder climb). Maps to `specs/09-governance-compliance.md` + `specs/08-autonomy-ladder.md`
(fund rung).

---

## Persona → Primary-Flow Map (the grounding table)

This is the load-bearing output: which of flows 02–06 each persona lives in, so the downstream
flow authors and `/todos` know whom each flow serves. (Flow 01 is this foundation; flows 02–06
are the journeys.)

| Persona | v1? | Primary horizon | Dominant assets | Autonomy mode | **Primary flow** | Specs exercised |
|---------|-----|-----------------|-----------------|---------------|------------------|-----------------|
| **A — Founder** | **[V1]** | ALL THREE | ALL FOUR (crypto-first) | Full ladder (sole approver) | **Flow 02 (onboarding/first-run) + lives in ALL of 03–06** | `00-scoping`, `00-decisions-ratified`, `04`, `05`, `06b`, `07`, `08`, `09`, `10` |
| **B — Crypto-Native** | [PHASE-2+] | Intraday→swing | Crypto (perps/DeFi) | Maximum autonomy | **Flow 03 — Intraday/Crypto Journey** | `03 §2.1` (intraday) + `03 §3.1` (on-chain) + `07` |
| **C — Systematic Quant** | [PHASE-2+] | Intraday (1m–4h) | Crypto + FX | Maximum autonomy | **Flow 03 — Intraday Systematic Journey** | `01` (C8 point-in-time) + `03 §3/§5` + `06a/06b` + `03 §6` |
| **D — Active Swing** | [PHASE-2+] | Hours–weeks | Equities + ETFs | HITL default | **Flow 04 — Event/News Swing + HITL Journey** | `03 §2.1` (swing) + `04` (LLM desk) + `08` (HITL) |
| **E — Macro/Thematic** | [PHASE-2+] | Days–months | ETFs + equities | HITL / lowest autonomy | **Flow 05 — Macro Research→Basket→Position Journey** | `04` (RAG) + `05` (C10 memory) + `03 §4` (BL) + `01` (macro feeds) |
| **F — Conservative ETF** | [PHASE-2+] | Strategic (mo–yr) | ETFs (near-exclusive) | Conservative automation | **Flow 06 — Conservative Allocation + Approve-Rebalance Journey** | `03 §6` (meta-allocator) + `08` (conservative rung) + `09` |
| **G — Fund LP** | [PHASE-2+ / Ph-4] | Mandate-defined | Mandate-defined | Full institutional | **Flow 06 — Governance/Autonomy/Reporting Journey** | `09` (audit/reporting) + `08` (fund rung/mandate) |

### Reading the map (for downstream flow authors)

- **Flow 02** (onboarding / first-run / persona gating) serves the **founder in v1** and is the
  persona-self-select + feature-gating entry point for B–G in Phase-2+ (`specs/10-product-value.md`
  §6.4 onboarding-and-persona-gating — the CPattern 32%-early-abandonment defense).
- **Flow 03** serves **B and C** (the fast intraday surface; B = narrative/autonomy variant,
  C = code-first/regime-oracle variant of the SAME surface).
- **Flow 04** serves **D** (event-swing + HITL — the highest-headcount retail case).
- **Flow 05** serves **E** (research → basket → position — the most-direct D4 on-ramp).
- **Flow 06** serves **F and G** (the conservative + institutional governance surface; F = the
  trust anchor, G = the conversion the trust anchor unlocks).
- The **founder (A)** is the single v1 user and threads through ALL of them.

---

## FLOW→PLAN GAP FLAGS

These are surfaced where a persona's stated need outruns what the specs currently support. They
are the missing features the persona foundation reveals — the whole reason flows precede `/todos`.
(Per `specs/03-strategies.md` §7.2 and `specs/10-product-value.md` §8, several are already
acknowledged build-gaps; flagged here from the USER's vantage so the journeys 02–06 can pin them.)

- **[FLOW-GAP 1 — Onboarding / persona-gating surface is unspecified.]** `specs/10-product-value.md`
  §6.4 mandates persona self-select + feature gating + plain-language risk-of-expansion, but no
  spec OWNS the onboarding flow. **Flow 02 needs it.** v1 single-operator can stub the gate (the
  founder self-selects "all modes"), but the multi-tenant gating is [PHASE-2+]. `/todos` should
  NOT build multi-tenant gating in v1 — only the founder's all-modes entry.

- **[FLOW-GAP 2 — Per-persona UX isolation is an architectural promise without a UX spec.]**
  Persona E's churn-trigger ("feels like a crypto app → I leave") and D2's "separation with
  seamless UX" require **technically-enforced** UX-layer isolation (research §5.8, §7.1). The
  DataFlow multi-tenant + PACT policy enforcement is named, but the per-mode rendering contract
  (which features render for which risk profile) is unspecified. [PHASE-2+]; flag for the Phase-2
  product-surface spec, not v1.

- **[FLOW-GAP 3 — Thesis journal + AI memory persistence (Persona D) needs a user-facing surface.]**
  C10 (`specs/05-evolve-loop.md`) specifies belief storage + evidence-tagging + scheduled audit
  internally, but Persona D's "store/evolve/audit MY theses over time, AI flags contradicting
  evidence" is a user-facing journal product on top of C10. **Flow 05 needs it.** The internal
  belief store is [V1-relevant] (the founder's own memory); the multi-user thesis-journal product
  is [PHASE-2+].

- **[FLOW-GAP 4 — Plain-language risk/drawdown narration (Personas D, F) is a Nexus surface, not a
  spec.]** Personas D and F both need plain-language attribution ("here's WHY the drawdown is
  happening") as the panic-prevention + trust mechanism. The classical→LLM payload carries
  `portfolio_risk` / `pnl_attribution` (`specs/03-strategies.md` §5.2) as DATA, but the
  translation-to-plain-language narration surface (the "discuss with me" / explanation layer) is
  unspecified. **Flows 04 + 06 need it.** v1-relevant for the founder (explain my own drawdowns);
  the polished retail surface is [PHASE-2+].

- **[FLOW-GAP 5 — AI hypothesis track-record surface (Persona C) is unspecified.]** Persona C
  churns if AI hypotheses are "consistently wrong"; they need a VISIBLE win-rate / avg-return on
  surfaced ideas (research §3.6). The evolve loop scores hypotheses against outcomes internally
  (`specs/05-evolve-loop.md` GT-Score), but the user-facing "here's the AI's hit-rate on YOUR
  watchlist" surface is unspecified. **Flow 04 needs it.** [PHASE-2+] as a retail surface;
  v1-relevant as the founder's own hypothesis-scoreboard.

- **[FLOW-GAP 6 — Macro/alt data feeds beyond price (Persona D) extend the data spine.]** Persona D
  needs yield curves, PMI, inflation, central-bank schedules point-in-time (research §4.8). The
  data spine (`specs/01-data-spine.md`) owns C8 + multi-asset price ingestion, but whether macro
  series ingestion is in v1 scope is not pinned. **Flow 05 depends on it.** Flag for the data-spine
  build wave — macro feeds are [V1-relevant IF the founder runs macro theses in v1], else [PHASE-2+].

- **[FLOW-GAP 7 — Investor-reporting + custody-reconciliation surface (Persona F) is architected-for
  but not v1-built.]** `specs/09-governance-compliance.md` names immutable audit + investor
  reporting + custody-awareness as D4 requirements built "from day one at the architecture level."
  The USER-facing LP reporting portal (PDF/web reports, K-1s, risk dashboard) is **[PHASE-2+ /
  Phase-4]** — `/todos` MUST NOT build the LP portal in v1, only ensure the audit-trail schema does
  not foreclose it. **Flow 06 (governance journey) flags it as designed-for, not v1-built.**

---

## Exit — Did The Persona Eoundation Deliver?

**The job this flow came to do:** ground every downstream flow and plan in WHO the users are,
WHAT progress they seek, and WHAT makes them happy — so we build for real jobs, not in a vacuum.

**Delivered:**
- Seven personas (founder + six investor archetypes), each with JTBD, needs, risk envelope,
  named happiness moment, churn triggers, and trust bar — all grounded in the locked decisions and
  the persona research, cited to spec.
- A **persona→primary-flow map** that tells flows 02–06 (and `/todos`) exactly whom each journey
  serves and which specs it exercises.
- A clean **[V1] vs [PHASE-2+]** tag on every persona and every gap — so `/todos` builds the
  founder's single-operator desk now without over-building the multi-tenant product surface.
- Seven **[FLOW-GAP]** flags where a persona's need outruns the current specs — the missing
  features the foundation surfaced, each tagged v1 vs Phase-2+ so they decompose correctly.

**What earns a return (vs. churn) at the foundation level:** the downstream flows stay
persona-true (each journey serves a named job and lands its named happiness moment), and `/todos`
sizes v1 to the founder's single-operator reality while keeping all six investor personas
architecturally open. If a future flow or plan cannot point back to a persona + JTBD here, that
is the signal it is chasing a feature in a vacuum — exactly what this foundation exists to prevent.
