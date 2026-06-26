# T6 — Regulation, Product & Platform

**Track:** Regulation, Product & Platform
**Learner:** Jack Hong (founder, Terrene Foundation, Singapore)
**Goal:** Become fluent in WHY trade-maxxin is valuable, WHAT it takes to scale to a fund, and HOW to build the compliance and product architecture that makes both possible.
**Estimated time:** 8–11 hours fast-track / 18–26 hours deep mastery

---

## Prerequisites

Before starting this track:

- Read `workspaces/trade-maxxin/01-analysis/00-scoping.md` (15 min) — the locked vision is the foundation every module builds on. Decisions D1–D4 are referenced throughout.
- Basic familiarity with what trade-maxxin is (the one-line vision and the four locked decisions). No prior compliance, product management, or regulatory knowledge assumed.

This track deliberately does NOT require prior trading knowledge. Regulatory and product thinking is independent of whether you can price an option.

---

## Track Architecture

Six modules in leverage order. The first three modules are the fast-track minimum — they cover the 20% that governs 80% of every architecture, product, and business decision you will make. The last three are deep-mastery modules for when the fund path becomes real.

```
MODULE 1  — The Regulatory Ladder (FAST TRACK)
MODULE 2  — Singapore/MAS + The Non-Negotiable Architecture (FAST TRACK)
MODULE 3  — Investor Personas + Product Surface (FAST TRACK)
MODULE 4  — Value, USP, and the Platform Model (DEEP)
MODULE 5  — Compliance-as-Data: Building the Audit Schema (DEEP)
MODULE 6  — The Fund Path: KYC, Custody, and Investor Reporting (DEEP)

CAPSTONE   — From Own Capital to Fund: The Full Compliance Journey
```

Fast-track minimum: Modules 1–3. Estimated total: 4–5.5 hours.
Deep mastery: All six modules + Capstone. Estimated total: 18–26 hours.

---

## Module 1 — The Regulatory Ladder: What You Need (and Don't Need) Now

**Leverage rank:** #1. This module determines every compliance decision in every other module. Do this first.

### (a) Learning Objectives

After this module you can:
- Explain the four regulatory rungs (A → D) and which rung trade-maxxin is on today
- State precisely what is NOT required at Rung A (own capital) and why
- Identify the exact trigger events that move you to Rung C (first external investor) and Rung D (full registration)
- Map US (SEC/CFTC), Singapore (MAS), and EU (MiCA) frameworks to the ladder
- Explain why the RFMC regime is gone and what replaced it

### (b) Core Concepts — The Leverage 20%

**1. The "own capital" safe harbor is real and broad.**
An individual or entity trading only their own capital is NOT an investment adviser (US), NOT a fund manager requiring CMS licence (Singapore), and NOT a CASP (EU). This is not a grey area. It is the explicit carve-out that makes Rung A viable.

**2. The trigger event is binary and sudden.**
The moment you accept capital from even one external investor, everything changes. There is no "soft entry" into fund management. The regulatory transition is a cliff, not a slope. This is why D1 ("architect for Rung D, execute at Rung A") is non-negotiable.

**3. Three parallel regulatory tracks exist simultaneously.**
- Advisers Act (SEC) governs the manager relationship with investors
- CFTC/NFA governs commodity interests (FX futures, crypto derivatives)
- MAS governs Singapore-incorporated entities

All three apply to trade-maxxin simultaneously. The CLARITY Act (pending Senate vote as of June 2026) will likely settle the BTC/ETH jurisdiction question in CFTC's favor.

**4. Singapore's RFMC regime is gone.**
MAS stopped accepting new RFMC applications on 1 January 2024 and formally repealed the regime on 1 August 2024. The path for external capital is now CMS licence (full). Timeline: 6–12 months. This lead time means the architecture must be ready before the business decision is made.

**5. The SEC has made AI an examination priority.**
The SEC's 2026 Examination Priorities explicitly name AI audit trails, human oversight documentation, AI inventory, and pre-deployment evaluation. These are not future concerns — they are the standard against which you will be judged when you register.

**6. The AML rule is delayed, not dead.**
FinCEN's AML rule for investment advisers was delayed to January 1, 2028. The data model for KYC must be built now regardless. Retrofitting KYC data collection after the first investor arrives is structurally very difficult.

### (c) Primary Readings

**Knowledge base (read these):**
- `workspaces/trade-maxxin/01-analysis/01-research/08-regulatory-compliance.md` — Sections 1, 2, 3 (the US, SG, EU frameworks) and Section 5 (what must be architected now). This is the primary source. Read all of §2 and §3 carefully — the detail matters.

**External resources (verified as of June 2026):**
- [MAS CMS Licence page (official)](https://www.mas.gov.sg/regulation/capital-markets/apply-for-licensing-or-registration-of-capital-market-entities/cms-licence) — 15 min. Read the fund management tab. Skim the capital and staffing requirements — these become real when D4 triggers.
- [SEC 2026 Examination Priorities — AI section](https://www.sec.gov/about/division-offices/ocie/staff-examination-priorities) — 20 min. Read specifically the AI and compliance technology section. This is the examiner's checklist against which every architecture decision should be validated.
- [NFA/CFTC AI Regulatory Guidance — Turnkey Trading Partners summary](https://www.turnkeytradingpartners.com/cftc-and-nfa-ai-regulations/) — 10 min. Plain-language summary of Regulation 166.3 and the December 2024 AI advisory. Critical for understanding why PACT's audit trail is a regulatory deliverable, not just good engineering.

**Reference (skim, return when needed):**
- [Exempt Reporting Adviser Guide — Repool](https://repool.com/fundpedia/exempt-reporting-adviser/) — understand the ERA pathway; this is the bridge between Rung B and Rung C in the US

### (d) Hands-On Build Exercise

**Exercise: The Regulatory Decision Tree**

Create a file at `workspaces/trade-maxxin/specs/regulatory-decision-tree.md`. Write it as a decision tree with the following nodes:

1. "Is trade-maxxin managing only its own capital today?" → If YES → Rung A. If NO → go to node 2.
2. "Is AUM below $150M US / S$250M SG?" → Branch for each.
3. For each rung (A, B, C, D), list: (a) what registration is required, (b) what AML obligations exist, (c) what audit trail obligations exist, (d) what PACT capabilities map to those obligations.
4. Add a "trigger event log" section listing the five specific events that would force a rung transition.

This becomes a live spec you can update as regulations evolve and trade-maxxin advances rungs.

**Estimated time:** 45–60 min including the reading.

### (e) Mastery Check

Answer these questions from memory (no looking):

1. You accept $500,000 from a friend to invest alongside your own capital. What has just changed legally in the US? In Singapore?
2. What is the CFTC's position on your FX and crypto futures trading today (own capital)?
3. Name three things the SEC examiner will specifically ask about regarding your AI trading system.
4. The RFMC regime: what was it, why is it gone, and what replaced it?
5. Why does the FinCEN AML rule being delayed to 2028 NOT mean you can skip building the KYC data model?

If you can answer all five clearly, you have mastered Module 1.

**Estimated time — Module 1 total:**
- Fast (skim the KB file, do the exercise): 2.5 hours
- Deep (read every external source, build the decision tree carefully, research edge cases): 5 hours

---

## Module 2 — Singapore/MAS + The Non-Negotiable Architecture

**Leverage rank:** #2. This module defines the architecture decisions that must be made now, before a single line of code is written for the compliance layer.

### (a) Learning Objectives

After this module you can:
- Explain what "compliance-as-data" means and why it is architecturally superior to a bolted-on compliance system
- Map each of the five non-negotiables (audit trail, point-in-time data, segregation, surveillance, HITL architecture) to the PACT framework capabilities
- Explain the 13O/13U Singapore tax incentive schemes and their requirements
- Describe what makes an audit trail "immutable" in the regulatory sense and how PACT delivers that
- Write the spec for a compliance audit event in DataFlow

### (b) Core Concepts — The Leverage 20%

**1. "Compliance-as-data" vs. "compliance as a system."**
The anti-pattern: build the trading system, then bolt on a compliance module. Every serious fintech that has tried this has had to rebuild it. The correct approach: compliance state is derived from the same data as operations. Position limits are checked against real-time DataFlow position data. Autonomy level is a PACT-managed configuration queried at every decision node. There is no "compliance copy" of the data.

**2. Five things that cannot be retrofitted.**
These must exist from the first trade:
- **Immutable audit trail** — every agent decision, classical signal value, human approval, and execution confirmation in an append-only, cryptographically chained log (PACT)
- **Point-in-time data integrity** — every input to every decision timestamped at ingestion and immutable thereafter (DataFlow)
- **Strategy/position segregation** — every trade tagged with account, strategy, asset class bucket, and autonomy level (DataFlow multi-tenancy)
- **Pre-trade surveillance** — manipulation pattern detection runs in-line (blocking), not post-trade (DataFlow + ML layer)
- **HITL architecture** — every autonomy rung is a distinct, logged, configurable mode with human-authorized transitions (PACT + Nexus)

**3. What "immutable" means technically.**
Not "hard to change." Not "backed up." Immutable means: append-only, every entry hashed and chained to the previous entry (so deletion or modification breaks the chain), not deletable by application-layer operations, and retained for 5–7 years across all three jurisdictions. The PACT coordination-log pattern (append-only JSONL, signed records) from the COC tooling is the correct model.

**4. Surveillance is pre-trade, not post-trade.**
A compliance system that detects market manipulation after the trade has been submitted has failed. Pre-trade checks must be in-line workflow nodes in the execution path. A trade that would violate position limits or trigger a spoofing pattern must be blocked, not flagged.

**5. The 13O/13U decision is worth understanding.**
Singapore's tax incentive schemes (S$20M minimum AUM for 13O, S$50M for 13U, updated January 2025) require CMS licence or EFM status plus substantial Singapore economic substance. They are highly valuable at fund scale. Understanding the requirements now shapes entity structure decisions.

**6. Every audit trail entry has eight required fields.**
The KB file specifies exactly what must be logged for every trade decision (§5.1): triggering input, agent reasoning, classical signal values, proposed action, human approval event, execution confirmation, post-trade attribution, and any override with rationale. This is not best practice — it is the regulatory standard.

### (c) Primary Readings

**Knowledge base (read these):**
- `workspaces/trade-maxxin/01-analysis/01-research/08-regulatory-compliance.md` — Sections 5 (non-negotiables), 8 (compliance-as-data philosophy), 9 (PACT mapping), 10 (data retention), 11 (trade surveillance). These sections are the most architecturally load-bearing in the entire KB.
- `workspaces/trade-maxxin/01-analysis/02-framework-mapping/05-pact-governance.md` — (when available) the PACT framework mapping. If not yet written, substitute the Kailash PACT skill (`.claude/skills/29-pact/`).

**Kailash SDK skills (internal):**
- `.claude/skills/29-pact/` — read the PACT quick reference skill. Understand D/T/R addressing, envelopes, clearance, audit logging. These are the primitives that implement the five non-negotiables.
- `.claude/skills/02-dataflow/` — skim the DataFlow quick reference for multi-tenancy and point-in-time data patterns.

**External resources:**
- [Tamper-Evident Audit Trails for AI Agents — Kiteworks](https://www.kiteworks.com/regulatory-compliance/ai-agent-audit-trail-siem-integration/) — 15 min. The best plain-language explanation of what tamper-evident means and why SIEM integration matters. Validates the technical direction.
- [CFTC Algorithmic Trading Supervisory Requirements](https://www.turnkeytradingpartners.com/cftc-and-nfa-ai-regulations/) — already read in Module 1. Revisit §3 specifically about documentation and testing requirements.
- [AI Trade Surveillance — Trapets 2025](https://www.trapets.com/resources/blog/ai-machine-learning-trade-surveillance) — 15 min. Modern trade surveillance architecture using ML pattern detection. The CFTC/SEC expect exactly this.

### (d) Hands-On Build Exercise

**Exercise: Draft the Compliance Audit Event Schema**

Create `workspaces/trade-maxxin/specs/compliance-audit-schema.md`. Design the schema for a trade decision audit event as it would be stored in DataFlow. For each field, include:

1. Field name and type
2. Which regulatory requirement it satisfies (cite the regulator and rule)
3. Whether it is required at Rung A or only at Rung C/D
4. Which Kailash component writes it (DataFlow / PACT / ML / Nexus)

Required fields to include (from §5.1 of the KB):
- `decision_id` — unique identifier, cryptographically generated
- `timestamp_utc` — nanosecond precision
- `triggering_input` — the market data state and signal values that triggered the decision
- `agent_reasoning` — the LLM agent's thesis statement and confidence assessment (from Kaizen)
- `classical_signals` — the numerical output of the ML layer at decision time
- `proposed_action` — instrument, direction, size, conditions
- `autonomy_level` — the rung at which this decision was made (PAPER / HITL / BOUNDED_AUTONOMOUS)
- `human_approval_event` — if HITL: the human's approval timestamp and identity; if autonomous: the bounded-autonomy authorization reference
- `execution_confirmation` — order ID, fill price, venue, slippage
- `post_trade_attribution` — P&L attribution, risk contribution, strategy tag
- `surveillance_checks` — list of pre-trade checks run, each with result (PASS / BLOCK) and rule triggered if BLOCK
- `chain_hash` — hash of the previous audit entry (makes the trail tamper-evident)

Add a section explaining in plain language why each of the following is NOT acceptable as an "audit trail": application log files, database rows with UPDATE capability, a shared spreadsheet.

**Estimated time:** 60–90 min.

### (e) Mastery Check

1. Draw the data flow of a single swing trade from signal to execution, marking every point where PACT writes an audit event.
2. Explain "compliance-as-data" to a non-technical co-founder in three sentences.
3. What is the difference between a pre-trade surveillance check (blocking) and a post-trade surveillance check (advisory)? Which does the regulatory framework expect?
4. Name the eight fields that must be logged for every trade decision. Do it from memory.
5. You discover that your DataFlow instance stores market data with mutable timestamps (they can be updated). What is the regulatory and architectural problem, and how do you fix it?

**Estimated time — Module 2 total:**
- Fast: 2.5–3 hours
- Deep: 5–6 hours

---

## Module 3 — Investor Personas + Product Surface

**Leverage rank:** #3. This is the product thinking module. It teaches you to see the six distinct users trade-maxxin must serve simultaneously and why that constraint shapes every UX and architecture decision.

### (a) Learning Objectives

After this module you can:
- Name and describe all six investor personas from memory, including their primary asset classes, horizons, and churn triggers
- Explain the "separation with seamless UX" requirement as a concrete architecture constraint (not a marketing aspiration)
- Map each persona to the autonomy ladder rungs they live at
- Identify which persona is the fund path's primary seed and why
- Design the onboarding gating logic that prevents persona alienation
- Articulate the persona-to-product sequencing for the productization path (Phase 1 → Phase 4)

### (b) Core Concepts — The Leverage 20%

**1. There are six personas, not one.**
Persona A (Crypto-Native/Degen), B (Systematic Intraday Quant), C (Active Swing Trader), D (Macro/Thematic Discretionary), E (Conservative ETF Allocator), F (Fund LP). Each has radically different UX needs, trust requirements, and churn triggers. The platform must be excellent for all six simultaneously. This is the hardest product constraint in trade-maxxin.

**2. "Separation with seamless UX" is an architecture requirement, not a design choice.**
Separation means: separate asset-class engines, separate risk parameter isolation, separate UX layers, separate information flows. The conservative ETF allocator must never see a perpetual futures ladder. The crypto degen must never see an "asset allocator" mode. This is not visual design — it is gating at the data and feature layer.
Seamless means: single login, unified portfolio view at the top level, unified risk engine, consistent design language, shared LLM layer with scoped context.

**3. The feature matrix tells you what to build first.**
The KB file (§7.3) provides a feature mapping table across all six personas. Intraday signals are Critical for Persona A and B; None for D and E. HITL approval is Required for E and F; Optional for A. This table is your product backlog prioritization tool.

**4. The trust gradient determines which PACT configuration each persona needs.**
Maximum autonomy (A, B) → platform gets out of the way, user sets limits. HITL by default (C) → every AI action requires approval. Conservative automation (E) → rebalancing automated within approved parameters, everything explained in plain language. Full institutional controls (F) → all automation bounded by LP-approved mandate, independent audit trail.

**5. The Swing Trader (C) is the largest addressable retail market.**
Persona C is the highest-headcount user type. Event-driven LLM hypothesis generation + HITL approval workflow is the primary differentiator for this persona against TradingView + Discord alpha calls. This persona is the main driver of near-term product revenue.

**6. The Macro Investor (D) is the fund path's primary seed.**
Persona D converts to a fund LP naturally: their due diligence process for the fund mirrors their personal research process. "I've been using this AI research platform for 18 months; here is the verified track record; now I'd like to invest in the fund" is the conversion narrative. Building the platform for D is building the fund pipeline.

**7. Onboarding gating is existential.**
CPattern's data (cited in the KB) shows 32% of traders quit before 10 trades when platforms overwhelm them. The ETF allocator who sees a perpetual futures interface in their first session is gone permanently. Onboarding must present only the features relevant to the selected persona mode from the first session.

### (c) Primary Readings

**Knowledge base (read these):**
- `workspaces/trade-maxxin/01-analysis/01-research/04-investor-personas.md` — read all of it. This is a dense document with six persona profiles. Read each persona's "trade-maxxin Design Implications" section carefully — that section is where the architecture requirements live.
- `workspaces/trade-maxxin/01-analysis/03-synthesis/01-value-and-usp.md` — (when available). If not yet generated, substitute by reading §7 (Multi-Persona Product Surface) and §8 (Productization Path) of the investor personas file.
- `workspaces/trade-maxxin/01-analysis/03-synthesis/02-platform-and-network.md` — (when available). If not yet generated, read the platform and network effects section below in Module 4 as a preview.

**External resources:**
- [Lollypop Design: Trading App UX Guide 2026](https://www.lollypop.in/blog/trading-application-ux-design-guide/) — 20 min. Visual and interaction design patterns for financial apps. The section on progressive disclosure and persona-aware UX is directly relevant.
- [Finance Magnates: AI Overload and Churn Research](https://www.financemagnates.com/) — search "trading app churn cognitive overload 2026". 15 min. The data on 32% early churn from cognitive overload validates the persona-gating requirement.
- [NerdWallet Robo-Advisor Rankings 2026](https://www.nerdwallet.com/best/investing/robo-advisors) — 15 min. Skim the feature comparison table. This is what Persona E already uses and compares trade-maxxin against. Know your competition for that persona specifically.

### (d) Hands-On Build Exercise

**Exercise: Map Persona D to the Platform Surface**

Pick Persona D (Macro/Thematic Discretionary Investor). This persona is the fund LP seed and the most intellectually demanding user.

Create `workspaces/trade-maxxin/specs/persona-d-product-surface.md` with the following sections:

1. **UX requirements** — list the specific interface components Persona D needs (thesis journal, macro regime dashboard, long-form AI synthesis, source attribution). For each, write one sentence about which Kailash component delivers it (Kaizen for research synthesis, Nexus for the conversational interface, DataFlow for macro data storage).

2. **Feature gating** — using the feature matrix from §7.3 of the KB, list which features are ON (Primary/Critical), which are optional, and which must be completely hidden from this persona's view.

3. **Trust requirements** — write the three things Persona D checks before trusting an AI-generated research output (deep reasoning, source attribution, honest uncertainty). Write one sentence for each on how the Kaizen agent architecture must be designed to satisfy it.

4. **The fund conversion path** — write 150 words describing the specific sequence of interactions that converts Persona D from a platform user to a fund LP. What does the track record look like? What is the "ask"? What compliance infrastructure must exist before that conversation can happen?

5. **Anti-patterns to avoid** — list three specific things that would cause Persona D to immediately churn. For each, write one sentence explaining what MUST NOT be present in their UX mode.

**Estimated time:** 45–60 min.

### (e) Mastery Check

1. Name all six personas and their primary asset class without looking.
2. Explain "separation with seamless UX" to an engineer who has never thought about it before. What does it mean at the data layer? What does it mean at the UX layer?
3. A new user signs up and describes themselves as "I want to put $200k in a diversified ETF portfolio and check it monthly." Which persona are they? What features should their first session show? What must be completely hidden?
4. Which persona is most likely to become a fund LP, and what is the specific sequence that gets them there?
5. The HITL approval flow for Persona C requires: AI finds an entry, user reviews, user approves, trade executes. Map this to the Kailash component that handles each step.

**Estimated time — Module 3 total:**
- Fast: 2–3 hours
- Deep: 4–6 hours

---

## Module 4 — Value, USP, and the Platform Model

**Leverage rank:** #4. This is the strategic business thinking module. It teaches the "why it's valuable" layer: what makes trade-maxxin defensible, what the platform flywheel looks like, and how to think about network effects in a trading context.

### (a) Learning Objectives

After this module you can:
- Articulate trade-maxxin's USP in one sentence for each of three audiences: a retail trader, a potential fund LP, and a technical co-builder
- Explain the AAA (AI-Augmented Alpha) framework and how it differs from "AI trading"
- Describe the producer/consumer/partner model of a trading platform and map trade-maxxin's stakeholders to each role
- Explain which network effects apply to trade-maxxin and which do NOT (the common misconception)
- Identify the defensibility moats and rank them by durability

### (b) Core Concepts — The Leverage 20%

**1. The USP is not "AI trading" — it is the partnership architecture.**
Every major competitor is adding LLMs. The defensible USP is the specific architecture: LLM agents own the information/strategy/orchestration layer; classical AI owns the signal/risk/execution layer. This partnership — not LLM alone, not classical quant alone — is what produces durable alpha. It maps directly to the locked AI philosophy in `00-scoping.md`.

**2. The "evolve" mechanism is the competitive moat.**
A system that improves over time creates compounding value. Research file 12 (`12-evolve-mechanism.md`) describes how trade-maxxin's agent architecture genuinely improves through hypothesis scoring, postmortem analysis, and strategy evolution. This is what none of the existing platforms (QuantConnect, Alpaca, Composer) have. It is the primary source of defensibility.

**3. The three USP axes.**
- **Breadth**: multi-asset (crypto + FX + equities + ETFs), multi-horizon (intraday + swing + position), multi-persona (six distinct user types) — no competitor covers all three
- **Depth**: genuine LLM reasoning layer (not just LLM-assisted code generation), not bolted on
- **Trust**: PACT governance from day one — audit trail, autonomy ladder, compliance — an institutional-grade trust architecture that retail platforms don't have and fund platforms don't make accessible

**4. Network effects in trading are data network effects, not social network effects.**
The more trades the system makes, the better the postmortem data; the better the postmortem data, the better the evolve loop; the better the evolve loop, the better the strategies. This is a data flywheel, not a social network. It compounds within a single user's account, and at platform scale it compounds across strategy feedback from many users (if aggregated appropriately and privately).

**5. The platform model: who are the producers, consumers, and partners?**
- **Producers**: the founder's own strategies (Phase 1); eventually user-contributed strategy templates or signal feeds
- **Consumers**: the six investor personas
- **Partners**: brokers (execution layer), data vendors (information layer), custodians (asset safety layer), auditors (LP trust layer)
Managing the partner ecosystem is a significant operational and compliance responsibility that grows with each rung of the ladder.

**6. The four-phase productization sequence is a specific business strategy.**
Phase 1 (personal alpha), Phase 2 (early adopters: quants and swing traders), Phase 3 (platform scale: degens and macro investors), Phase 4 (capital management: ETF allocators and LPs). This is not arbitrary — it is sequenced by trust-building difficulty. Each phase builds the track record and infrastructure that the next phase requires.

### (c) Primary Readings

**Knowledge base (read these):**
- `workspaces/trade-maxxin/01-analysis/03-synthesis/01-value-and-usp.md` — (read when available; primary source for this module)
- `workspaces/trade-maxxin/01-analysis/03-synthesis/02-platform-and-network.md` — (read when available; primary source for platform model)
- `workspaces/trade-maxxin/01-analysis/01-research/12-evolve-mechanism.md` — read this now. The evolve mechanism is the primary USP driver.
- `workspaces/trade-maxxin/01-analysis/01-research/01-competitive-landscape.md` — skim to understand what the gaps are in every existing competitor. The USP only makes sense against what competitors don't do.

**External resources:**
- [Platform Revolution — Parker, Van Alstyne, Choudary](https://www.amazon.com/Platform-Revolution-Networked-Markets-Transforming/dp/0393354350) — Chapter 1 and Chapter 2 only (available as a preview). 45 min. The best foundational text on platform business models. The producer/consumer/partner framework comes from here. Do not read the whole book — just the first two chapters for the vocabulary.
- [a16z: The New AI Enterprise](https://a16z.com/ai-enterprise/) — 20 min. How AI-native companies build defensibility differently from SaaS companies. Trade-maxxin's defensibility moat (data flywheel + proprietary models) fits this framework. Unverified as a specific URL — search "a16z AI enterprise defensibility" for the most current version.
- [Andreessen Horowitz: AI Hedge Funds and What Makes Them Different](https://tommasomariaricci.com/blog/ai-for-hedge-funds-and-their-strategies/) — 20 min. The institutional perspective on what AI adds to a hedge fund. Validates the USP for the LP audience.

### (d) Hands-On Build Exercise

**Exercise: Write the Three USP Pitches**

Create `workspaces/trade-maxxin/specs/usp-pitch-library.md`.

Write three distinct USP pitches for trade-maxxin, each targeting a different audience:

**Pitch 1: Retail Swing Trader (Persona C) — max 100 words.**
This person uses TradingView and Discord. They've tried three AI trading tools that gave them noise. What makes trade-maxxin different? Write the pitch. Focus on: why the LLM hypothesis is better than a Discord call, why HITL approval means they stay in control, why the event-driven focus matches their workflow. Do NOT mention PACT, DataFlow, or any technical infrastructure.

**Pitch 2: Potential Fund LP (Persona F) — max 150 words.**
This person is a family office evaluating a $500k managed account allocation. What makes trade-maxxin trustworthy? Write the pitch. Focus on: audited track record (describe what that means), immutable audit trail (explain it in plain language), graduated autonomy documented at every step, Singapore CMS licensing path. Do NOT use the words "blockchain" or "AI" without immediately translating them.

**Pitch 3: Technical Co-Builder — max 150 words.**
This is an engineer or quant evaluating whether to build alongside you. What makes the architecture interesting and defensible? Write the pitch. Focus on: the LLM+classical partnership, the PACT governance layer, the evolve loop as a data flywheel, the Kailash SDK substrate. You CAN use technical terms here.

After writing all three, write a single paragraph explaining which of the three USP axes (breadth, depth, trust) is primary in each pitch and why.

**Estimated time:** 60–75 min.

### (e) Mastery Check

1. Explain the difference between "AI trading" and trade-maxxin's actual approach in two sentences.
2. What is the data network effect in trade-maxxin? Be specific about what data compounds and how.
3. Name trade-maxxin's four primary defensibility moats in order of durability.
4. Why does the four-phase productization sequence start with quants and swing traders (Phases 2 and 3) rather than conservative ETF allocators (Phase 4), even though the conservative allocators are a larger total market?
5. You are pitching a fund LP at Phase 4. They ask: "Why should I trust an AI system with my capital?" Answer in three minutes, in plain language.

**Estimated time — Module 4 total:**
- Fast: 3 hours
- Deep: 5–7 hours

---

## Module 5 — Compliance-as-Data: Building the Audit Schema

**Leverage rank:** #5. This is the implementation module for compliance. You go from understanding the concepts (Module 2) to building the actual data schema and PACT integration that delivers compliance.

### (a) Learning Objectives

After this module you can:
- Design a complete DataFlow schema for compliance audit events
- Implement the PACT audit logging pattern for a trade decision workflow
- Explain how the autonomy level configuration object works in PACT
- Write pre-trade surveillance checks as Kailash workflow nodes
- Describe what makes a compliance system auditor-ready vs. compliance-theater

### (b) Core Concepts — The Leverage 20%

**1. The autonomy level is a first-class configuration object, not a boolean.**
PACT manages the current autonomy level as a versioned, queryable object. It is not "live trading on/off." It is a policy object with: current rung (PAPER / HITL / BOUNDED_AUTONOMOUS), the parameters of the bounded autonomy envelope (position limits, drawdown limits, permitted instruments), the timestamp of the last authorized transition, and the identity of the person who authorized it. Every trade decision is tagged with the snapshot of this object at decision time.

**2. Surveillance-before-execution means "blocking nodes in the workflow."**
A Kailash workflow for trade execution has a mandatory node sequence: Signal → Pre-trade compliance check (blocking) → Human approval (if HITL) → Execution. The compliance check node must emit a BLOCK or PASS. A BLOCK terminates the workflow and writes a surveillance alert event to PACT. There is no "flag and continue."

**3. The PACT D/T/R framework maps to every compliance obligation.**
D (Decision) = the trade decision with its full audit context. T (Trust) = the autonomy level and the human authorization that confers it. R (Responsibility) = the chain of accountability from agent action to human authorization to the founder. Regulators asking "who is responsible for this trade?" get answered by the R component.

**4. Data retention is not just "keep the data." It is "keep it queryable."**
Five years of audit data stored as compressed archives that require specialist tooling to read is not compliant. The regulatory standard is: "could you reconstruct why you made this trade in the last five years within 24 hours of an examiner's request?" DataFlow must support seven-year queryable retention.

**5. The KYC data model is simpler than it sounds.**
At its core, KYC requires three tables: Investor identity (with version history for re-verification), PEP/sanctions screening results (with timestamp and screening service used), and Source of funds documentation (structured reference to documents). The complexity is in the processes around these tables, not the tables themselves.

### (c) Primary Readings

**Knowledge base:**
- `workspaces/trade-maxxin/01-analysis/01-research/08-regulatory-compliance.md` — Sections 6 (fund path compliance infrastructure) and 9 (PACT mapping table). This is a re-read with an implementation lens.
- `workspaces/trade-maxxin/01-analysis/02-framework-mapping/05-pact-governance.md` — (when available). If not yet generated, use the PACT skill: `.claude/skills/29-pact/`.
- `workspaces/trade-maxxin/01-analysis/02-framework-mapping/03-dataflow-data-platform.md` — (when available). If not yet generated, use the DataFlow skill: `.claude/skills/02-dataflow/`.

**External resources:**
- [PACT SDK Reference — Kailash Documentation](https://docs.kailash.dev/pact) — (inferred from Kailash documentation structure; verify URL). The primary implementation reference. Read the audit logging and policy enforcement sections.
- [SEC Recordkeeping Rule 204-2 Summary](https://www.sec.gov/investment/iard/204-2-overview) — 10 min. The specific records required under the Advisers Act. Cross-reference with the audit schema you built in Module 2.
- [Financial Conduct Authority: AI and Algorithmic Trading Governance](https://www.fca.org.uk/firms/algorithmic-trading) — 15 min. The FCA's framework is more detailed than the SEC's on algorithmic trading governance and often serves as a preview of where SEC rulemaking is headed.

### (d) Hands-On Build Exercise

**Exercise: Implement the HITL Approval Workflow**

In the trade-maxxin codebase (or as a specification in `workspaces/trade-maxxin/specs/hitl-workflow.md` if building hasn't started), design and partially implement a HITL approval workflow using Kailash components.

The workflow must have these nodes in sequence:
1. `SignalGeneratorNode` — receives classical ML signals, outputs trade hypothesis
2. `LLMThesisNode` — Kaizen agent that reads the hypothesis and writes a thesis (natural language reasoning, not prediction)
3. `PreTradeComplianceNode` — checks position limits, instrument permissions, and manipulation patterns; emits PASS or BLOCK to PACT
4. `HITLApprovalNode` — if PASS: sends the thesis and proposed trade to the Nexus approval channel; waits for human response; times out after configurable window
5. `ExecutionNode` — executes the trade; writes execution confirmation to PACT
6. `PostTradeAttributionNode` — computes P&L attribution and risk contribution; writes to PACT

For each node, write:
- The input/output signature
- Which Kailash component it uses
- What PACT audit event it emits (with all eight required fields populated)

Include a sequence diagram (can be ASCII art or markdown table) showing the full flow.

This exercise directly builds a piece of trade-maxxin. Keep it. You will refine it during implementation.

**Estimated time:** 90 min–2 hours.

### (e) Mastery Check

1. An SEC examiner asks: "Show me the audit trail for the AAPL trade you made on March 15th at 2:14pm." Walk through exactly how you produce that, step by step, from DataFlow.
2. What is the difference between a PACT audit event and a DataFlow record? When do you write to each?
3. Write the DataFlow schema for the `autonomy_level_snapshot` object. What fields does it need?
4. A pre-trade surveillance check detects a pattern that looks like spoofing. What happens next, step by step, in the workflow?
5. When does GDPR conflict with financial record retention obligations, and how do you resolve it?

**Estimated time — Module 5 total:**
- Fast: 3 hours
- Deep: 6–8 hours

---

## Module 6 — The Fund Path: KYC, Custody, and Investor Reporting

**Leverage rank:** #6. This module covers the infrastructure needed when the first external investor arrives. It is the deep-mastery module for the D4 transition.

### (a) Learning Objectives

After this module you can:
- Design the KYC/AML data model for an investor onboarding flow
- Explain what a qualified custodian is, why it is required, and how DataFlow reconciles against custodian records
- Describe the investor reporting stack (NAV, performance attribution, risk reporting) and how it is generated programmatically from DataFlow
- Map the Singapore VCC structure to the fund architecture
- Explain Form ADV, Form PF, and Form 13F at a level sufficient to instruct a compliance lawyer

### (b) Core Concepts — The Leverage 20%

**1. KYC happens before the money moves, not after.**
The investor onboarding process is sequential: identity verification → PEP/sanctions screening → source of funds documentation → risk classification → investment agreement → capital transfer. DataFlow must store every step with versioning. If any step fails, no capital is accepted.

**2. Qualified custody is about account structure, not just safety.**
A qualified custodian (for US purposes: a bank, broker-dealer, or registered futures commission merchant) holds investor assets separately from manager assets at the account structure level — not just as a matter of policy. This means separate account numbers, separate brokerage agreements, separate margin accounts. DataFlow's reconciliation process compares the custodian's official position statement against DataFlow's internal ledger daily.

**3. Investor reporting is generated, not assembled.**
A manual reporting process (pulling numbers from multiple systems into a spreadsheet, formatting a PDF) is not investor-grade and cannot be scaled. The investor reporting stack must be: DataFlow as the source of truth → programmatic report generation → Nexus export layer for PDF/web delivery. The report templates are designed once; the data feeds them automatically each reporting period.

**4. The Singapore VCC is the preferred fund structure.**
Variable Capital Company (VCC) is Singapore's purpose-built fund vehicle. Benefits: tax efficiency, flexible share classes, multi-fund umbrella structure, 13O/13U tax incentive eligibility, MAS regulatory clarity. The VCC requires a CMS-licensed manager. The structure decision shapes every subsequent legal and operational choice.

**5. Form ADV is the public face of the fund manager.**
Form ADV Parts 1, 2A, and 2B (for SEC-registered RIAs) describe the manager's background, investment strategies, conflicts of interest, disciplinary history, and fee structures. It is publicly searchable on the SEC's IARD system. Every claim in Form ADV must be supported by the audit trail. Inconsistency between Form ADV disclosures and actual behavior is a primary enforcement trigger.

### (c) Primary Readings

**Knowledge base:**
- `workspaces/trade-maxxin/01-analysis/01-research/08-regulatory-compliance.md` — Sections 6 (fund path infrastructure: NAV, KYC, custody, regulatory reporting) and 7 (jurisdiction matrix for fund path).
- `workspaces/trade-maxxin/01-analysis/01-research/04-investor-personas.md` — Section 6 (Persona F: Fund LP) and Section 9 (seed implications for the fund-investor path). Re-read with the fund structure lens.

**External resources:**
- [SEC Form ADV Guide — Repool](https://repool.com/fundpedia/form-adv/) — 20 min. Plain-language guide to Form ADV. Understand what Parts 1, 2A, and 2B require.
- [Singapore VCC Structure Guide — Kaplan Singapore](https://www.kaplan.com.sg/vcc-guide) or equivalent MAS guidance — 20 min. Understand the VCC as a legal structure and why it is the recommended path.
- [Hedge Fund Due Diligence Checklist — AIMA](https://www.aima.org/sound-practices/due-diligence.html) — 30 min. The Alternative Investment Management Association's due diligence questionnaire is what sophisticated LPs use when evaluating funds. Reading this tells you exactly what Persona F (the LP) is looking for. Every question on this checklist maps to something you need to build.

### (d) Hands-On Build Exercise

**Exercise: Design the Investor Onboarding Data Flow**

Create `workspaces/trade-maxxin/specs/investor-onboarding-schema.md`. Design the complete data model and process flow for onboarding the first external investor.

**DataFlow schema** for three tables:
1. `investor_identity` — fields: investor_id, entity_type (individual/company/trust), legal_name, passport_number, incorporation_country, verification_status, verification_date, verifier_id, version_number (for re-verification tracking)
2. `pep_sanctions_screening` — fields: investor_id, screen_date, screening_service (e.g., World-Check), pep_result (YES/NO/POSSIBLE), sanctions_result (CLEAR/HIT/POSSIBLE), risk_score, screened_by, next_screen_date
3. `source_of_funds` — fields: investor_id, declared_source (salary/business_proceeds/investment_returns/inheritance/other), documentation_type, documentation_reference, accepted_date, accepted_by

**Process flow** — write the six-step KYC process, for each step specifying:
- What data is collected
- Which PACT policy must be satisfied before proceeding to the next step
- What happens if a step fails (PACT event type, notification, hold on capital)

**Investor reporting spec** — list the five reports that must be generated automatically from DataFlow on a monthly basis for the first LP. For each, specify: report name, data source (which DataFlow table), generation trigger, delivery method (Nexus export), and regulatory basis.

**Estimated time:** 90 min–2 hours.

### (e) Mastery Check

1. Walk through the investor onboarding sequence for a Singapore family office wanting to invest S$2M. What happens at each step? What PACT events are written?
2. What is a qualified custodian? Why can't trade-maxxin just hold investor funds in its own brokerage account?
3. What does Form ADV Part 2A disclose, and why does every claim in it need to be supported by your audit trail?
4. The first LP asks for a monthly performance report. Describe the technical pipeline from DataFlow to the LP's inbox.
5. When does trade-maxxin need a CMS licence, and what are the minimum operational requirements (capital, staff, CEO experience) to obtain one?

**Estimated time — Module 6 total:**
- Fast: 3.5 hours
- Deep: 6–8 hours

---

## Track Capstone — From Own Capital to Fund: The Full Compliance Journey

**Do this after completing all six modules. Estimated time: 3–4 hours.**

### Objective

Build a complete, end-to-end specification for the compliance and governance architecture of trade-maxxin, covering the full journey from Rung A (today) to Rung D (fund). This is not an exercise — it is a real deliverable that will be used during the `/todos` and `/implement` phases.

### Deliverable

Create `workspaces/trade-maxxin/specs/compliance-architecture.md`. It must contain:

**Section 1: The Regulatory State Machine**
A table with columns: Rung | Trigger Event | US Obligations | Singapore Obligations | PACT Configuration Change Required | Timeline to Comply

Fill in all four rungs. For Rung A, most cells are "None" — that is the point.

**Section 2: The Non-Negotiable Architecture Checklist**
For each of the five non-negotiables from Module 2, write:
- One sentence describing what "done" looks like (observable behavior)
- The Kailash component that implements it
- The specific PACT event or DataFlow schema element that proves compliance
- The regulatory citation it satisfies

**Section 3: Persona-to-Compliance Mapping**
A table: Persona | Autonomy Rung | PACT Policy Configuration | Audit Trail Requirements | Reporting Requirements

Map all six personas. This becomes the configuration specification for PACT.

**Section 4: The Fund Readiness Checklist**
List the 15 things that must be true before trade-maxxin can accept its first external investor capital. This is your pre-D4 gate. Include: legal structure, regulatory filing, minimum track record, KYC system operational, custodial arrangement in place, investor reporting system tested, PACT audit trail verified by third party, and any others you identify from the modules.

**Section 5: Open Regulatory Risks**
Write three sentences each on: CLARITY Act (what changes if it passes), SEC AI rulemaking (what new rules are likely), FinCEN AML rule (impact if reinstated earlier than 2028). For each, describe the architectural change required if the risk materializes.

### Mastery Demonstration

When the capstone spec is complete, do the following:

1. Present the compliance architecture to yourself as if you were a skeptical SEC examiner. Ask: "Show me how this system proves it complied with Rule 206(4)-7 written compliance policies."
2. Present the fund readiness checklist to yourself as if you were a sophisticated LP. Ask: "What is the weakest item on this list, and what is your plan to strengthen it?"
3. Write one paragraph answering: "If trade-maxxin grows to $50M AUM in 3 years, what are the top three regulatory surprises that could derail the fund path, and how has the architecture mitigated each?"

The capstone is complete when you can defend the compliance architecture without referring to your notes.

---

## Time Estimates Summary

| Module | Topic | Fast-Track | Deep Mastery |
|--------|-------|-----------|--------------|
| 1 | The Regulatory Ladder | 2.5 h | 5 h |
| 2 | Singapore/MAS + Architecture | 2.5 h | 5–6 h |
| 3 | Investor Personas + Product | 2–3 h | 4–6 h |
| 4 | Value, USP, Platform Model | 3 h | 5–7 h |
| 5 | Compliance-as-Data Implementation | 3 h | 6–8 h |
| 6 | Fund Path: KYC, Custody, Reporting | 3.5 h | 6–8 h |
| Capstone | Full Compliance Journey | — | 3–4 h |
| **TOTAL** | | **8–11 h** | **18–26 h** |

**Fast-track minimum (Modules 1–3 only):** 7–8.5 hours. After this you can hold a substantive conversation about trade-maxxin's regulatory position, describe all six investor personas, and explain the product architecture at a business level.

**Deep mastery (all six + capstone):** 18–26 hours. After this you can write the compliance architecture specification, design the PACT integration, brief a compliance lawyer, pitch a fund LP, and defend every architecture decision on regulatory grounds.

---

## Highest-Leverage Modules by Learning Goal

| If your goal is... | Start with |
|---|---|
| Understand what you legally need today | Module 1 |
| Design the audit trail architecture | Module 2, then Module 5 |
| Product roadmap and user research | Module 3, then Module 4 |
| Pitch an LP | Modules 3, 4, and 6 |
| Brief a compliance lawyer | Modules 1, 2, and 6 |
| Build the PACT integration | Module 2, then Module 5 |
| Fundraising pitch deck | Modules 3, 4, and capstone |

---

## A Note on Using the Desk as a Tutor

The locked vision includes a "discuss with me" capability via Nexus. Even before that is built, you can use the trade-maxxin agents as a tutor during this curriculum:

- After Module 1: Ask the system "What is trade-maxxin's current regulatory status under the Advisers Act?" If it answers correctly, your architecture spec is good enough that the LLM can reason from it.
- After Module 3: Ask "Which persona would a user be if they said X?" Test it against corner cases.
- After Module 5: Ask "Show me the audit trail for a hypothetical AAPL trade from yesterday." If the system can produce a structured answer, the audit schema is implemented correctly.

The platform teaching back what you taught it is the strongest possible mastery check.
