---
flow_id: 07
title: "Information Architecture & AI-Interaction Patterns — The Presentational Layer"
version: 1.0.0
authority: 01-analysis/00-scoping.md (D1–D4) + 02-plans/00-decisions-ratified.md (D-RT1–4, SINGLE-OPERATOR)
ratified: 2026-06-26
scope: v1-single-operator (founder); multi-tenant personas designed-for, marked [PHASE-2+]
designated_specs:
  - specs/04-agent-desk.md
  - specs/08-autonomy-ladder.md
  - specs/10-product-value.md
  - specs/01-data-spine.md (C8 — the read authority that makes the unified view honest)
  - specs/02-instrument-execution.md (the unified instrument/order/fill model + Nexus channels)
  - specs/07-risk-gate.md (the verdict the trust surface renders)
  - specs/09-governance-compliance.md (the audit trail the trust surface exposes)
grounds_flows: [01-personas, 02-onboarding, 03-daily-desk-discuss, 04-autonomy-graduation, 05-strategy-evolve, 06-incident-trust]
---

# Flow 07 — Information Architecture & AI-Interaction Patterns

> **What this is.** NOT a visual mockup. This is the **presentational-layer specification** the
> personas (Flow 01) and journeys (Flows 02–06) imply: how screen space is divided, how the
> agent desk is interrogated, how the human approves/rejects, how confidence + the risk-gate
> verdict + the audit trail + leakage/decay warnings are surfaced, and how the autonomy ladder
> is controlled — across web + CLI + MCP. It is an **IA + interaction contract**, grounded in
> enterprise-SaaS UX principles and AI-UX trust patterns.
>
> **Why it exists.** Flows 02–06 each describe what the user does and sees at each step. This
> file is the **cross-cutting layer underneath all of them** — the navigation, the panel layout,
> the "discuss with me" turn model, the disclosure patterns — so the journeys are coherent rather
> than six independently-designed screens. When a journey says "the user sees a decision packet,"
> THIS file defines what a decision packet IS as a presentational component, how it renders, and
> how it behaves across channels.
>
> **AI-UX classification (drives the pattern set).** trade-maxxin is **Analytical + Agentic** at
> its core (it reads information, forms cited theses, then acts within a governed envelope) with
> a **Conversational** surface ("discuss with me") layered on. Per the agent-brief AI-UX pattern
> table, that mandates: **Citations · Stream-of-thought · Action Plan · Controls (stop/pause/
> resume) · Verification gates · Cost/risk estimates** (Analytical+Agentic), plus **Open input ·
> Follow-ups · Memory** (Conversational). The **trust level is CRITICAL** (finance, real capital,
> fund-path): that forces **Citations · Verification · Disclosure · Caveat · Audit** as
> non-negotiable. Every IA decision below is downstream of this classification.
>
> **Authority & phase.** v1 is **SINGLE-OPERATOR**: the founder is the only user and embodies all
> personas (`specs/10 §10` Phase-1). Multi-tenant persona-scoped rendering is **[PHASE-2+]** —
> the IA must not foreclose it but `/todos` MUST NOT build it. Every section tags **[V1]** vs
> **[PHASE-2+]**.

---

## PART A — TOP-DOWN IA ANALYSIS (highest level → lowest)

Per enterprise-design discipline, the IA is specified top-down: **frame/layout → feature
communication → component effectiveness → visual details**. Visual details (color, type, motion)
are deliberately last and minimal — the load-bearing decisions are L1–L3.

### A1 — Frame / Layout: How screen space is divided

The desk is a **single-operator command surface for a busy professional managing four asset
classes × three horizons simultaneously** (Persona A's scarcest resource is attention —
`03-user-flows/01 §Persona A`). The frame must put **decisions and the unified book first**, with
chrome subordinate. The content-first 70/30 principle applies: the decision/portfolio content
gets the space; navigation + status get the margin.

**The persistent frame (web, [V1]):**

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  TOP BAR:  trade-maxxin   │  ◉ Autonomy: Rung 2 (HITL)  │  ● Risk: NORMAL  │ ⏻ KILL │  ← global status + the two
│            ───────────────┴─────────────────────────────┴──────────────────┴───────    always-reachable controls
├────────────┬─────────────────────────────────────────────────────────────────┤
│            │                                                                   │
│  LEFT NAV  │   MAIN CONTENT REGION  (70% — the work)                          │
│  (rail,    │   ┌─────────────────────────────────────────────────────────┐    │
│   icons +  │   │  Context-dependent: Decision Queue / Portfolio / Audit / │    │
│   labels)  │   │  Evolve / Autonomy-Ladder / Discuss panel                │    │
│            │   └─────────────────────────────────────────────────────────┘    │
│  • Desk    │                                                                   │
│  • Book    │                                                                   │
│  • Discuss │                                                                   │
│  • Evolve  │                                                                   │
│  • Autonomy│                                                                   │
│  • Audit   │                                                                   │
│            ├───────────────────────────────────────────────────────────────────┤
│            │  RIGHT CONTEXT PANEL (30% — "discuss with me" / detail drill-down)  │
│            │  Collapsible. Holds the conversational channel + sourced-evidence   │
│            │  expansion. Slides in when a packet bullet is drilled.              │
└────────────┴───────────────────────────────────────────────────────────────────┘
```

**Why this frame:**

- **The top bar carries the three globally-true facts** the user must never lose sight of:
  current **autonomy rung** (`specs/08 §1` — the trust-state machine), current **risk-breaker
  state** (`specs/07 §6` — NORMAL/CAUTIOUS/RESTRICTED/HALTED), and the **always-reachable KILL
  switch** (`03-user-flows/06 Flow-3` — "It is accessible from the primary dashboard. It is not
  buried."). These three are persistent because every journey depends on them being one glance /
  one click away.
- **The main region is decision-and-book-first**, not chrome-first. The default landing is the
  **Decision Queue** (a single ranked packet, not an alert firehose — `03-user-flows/03 Step 1`:
  "One proposal at the top of the queue, not a wall of alerts").
- **The right context panel IS the "discuss with me" home** (`03-user-flows/03 Step 2`). It is
  collapsible so the decision packet has full width when the user is just reading, and slides in
  when the user interrogates or drills a sourced bullet. This co-locates the question and the
  answer with the proposal under discussion — the user never loses the packet to ask about it.

**[PHASE-2+] per-persona frame scoping.** The SAME frame renders for every persona; only the
**content density and which nav items appear** change, gated by the persona's risk profile
(`specs/10 §6.1` UX-layer separation; `03-user-flows/01 FLOW-GAP-2`). Persona F (conservative
ETF) never sees the Evolve or the perp-density crypto surface; Persona B (quant) sees an
execution-attribution-dense Book. **v1 ships the founder's all-modes frame; the per-mode render
contract is [PHASE-2+]** (`03-user-flows/03 FLOW-GAP-5`). The IA decision that matters now: the
nav + panel set is **data-driven by a render-scope config**, not hard-coded, so Phase-2 scoping
is a config addition, not a rebuild.

### A2 — Feature Communication: discoverability + action hierarchy

The hierarchy of actions, top-right-primary down to text-tertiary, maps to the trust gradient
(`specs/10 §6.3`):

| Tier | Visual treatment | Actions | Grounding |
|---|---|---|---|
| **Primary** (the decision) | Large, filled, top-right of the packet | `APPROVE` · `REJECT` · `MODIFY` · `DEFER` | `specs/04 §9.2` packet options; `specs/08 §8.2` verdict→action map |
| **Primary (safety)** | Persistent, distinct color, top bar | `KILL` (→ kill-level menu) | `specs/07 §7.1`; `03-user-flows/06 Flow-3` |
| **Secondary** (interrogate) | Outlined, below the packet | `💬 Discuss with me` · `Show evidence` | `03-user-flows/03 Step 2`; `specs/02 §12` Nexus HITL channel |
| **Tertiary** (navigate / inspect) | Text + icon, left rail | Book · Evolve · Autonomy · Audit | the journeys' panels |

**Discoverability discipline:** the decision is always where the eye lands (one ranked packet,
primary actions top-right). The KILL switch is **always visible, never buried** — a CRITICAL-trust
requirement; an emergency control the user cannot find is a control they do not have. The
"discuss with me" affordance is on every packet, because interrogation is the **named core loop**
(`03-user-flows/03` — the product is "named for" it).

### A3 — Component Effectiveness: do the widgets serve their purpose? (states handled)

Every load-bearing component must handle **loading / empty / error / stale / blocked** states —
the journeys repeatedly turn on these. The canonical components are specified in PART B. The
state-handling contract (PART E) is where component effectiveness is proven: a Decision Packet
that renders cleanly on the happy path but has no "low-conviction / no-trade" state would fail
Persona C/D (`03-user-flows/03 E2`); a Portfolio view with no "data stale" state would mislead
(`03-user-flows/02 Step 3`).

### A4 — Visual details (last, minimal, anti-slop)

Deliberately deferred and constrained. The risk-state and conviction encodings (PART D) carry
semantic meaning and so ARE specified; everything else (exact palette, type scale, motion) is
left to implementation under one rule: **no AI-slop fingerprints** — no purple-to-blue gradients,
no `rounded-2xl`-everywhere, no `shadow-lg` on every card, no uniform `transition-all 300ms`. The
desk is an instrument for a professional, not a landing page. Density is a feature, not a defect
(Persona B/A want terminal-style density — `03-user-flows/01 Persona B/C`).

---

## PART B — THE CANONICAL COMPONENTS (the presentational vocabulary)

These are the reusable components every journey composes. Specifying them once here is the design
system: a journey that says "the user sees a proposal" means **B1 Decision Packet** in its swing
variant; "the user sees an audit record" means **B5 Audit Anchor**. This is the consistency
guarantee (same action = same component = same location across flows).

### B1 — The Decision Packet (the atom of HITL)

The single most-rendered component. It is the presentational form of the `ThesisRecord`
(`specs/04 §5`) + the risk-gate `RiskVerdict` (`specs/07 §2`), rendered as the HITL Decision
Packet (`specs/04 §9.2`). **Canonical anatomy** (the order is load-bearing — see Part D for why):

1. **Header** — instrument · asset-class · horizon · **conviction meter** (0.0–1.0, see D2).
2. **Direction + size + horizon line** — `LONG · 1.8% of NAV ($X) · 3–5 days`. The size is the
   **gate-disposed** number (post-clip), never the LLM's raw ask (`specs/04 §9.2`; `specs/07 §5.3`).
3. **Thesis (why now)** — plain-language, the LLM `reasoning_trace` distilled. **No price target**
   (`specs/04 §2` C-LLM-FIRST-3 — the component literally has no price-target field to render).
4. **What the desk likes (key_supports)** — each bullet is **drill-expandable to its source**
   (Part B4; `03-user-flows/03 Step 2` partner-by-partner evidence with source + date).
5. **What could go wrong (key_risks)** — the retained bear objections, surfaced equally with the
   supports (Part D3 — symmetry is a trust requirement, not a layout choice).
6. **Risk-gate verdict row** — `PASS (downsized 2.4% → 1.8% by stress-correlation cap)` (Part C).
7. **Quant alignment row** — `CONFIRMS` / `DISAGREES` (the classical signal as data, not veto).
8. **Debate row** — `2 rounds — bull prevailed; bear's margin-miss risk retained`.
9. **Action row** — `[APPROVE] [REJECT] [MODIFY] [DEFER]` + `[💬 Discuss with me]`.

**Variants** (same skeleton, scoped content):
- **Swing/event** (Persona C/D) — the canonical render above. **[V1]** default.
- **Low-conviction / no-trade** (Part E, E2) — leads with the uncertainty; recommends NO trade.
- **Blocked-by-gate** (Part E, E3) — the gate REJECTED what the desk wanted; names the failing gate.
- **Evolve hypothesis** (`03-user-flows/05 Step 1`) — adds `failure_modes`, `testability`, `expiry`,
  the backtest-is-filter-only banner, and the "what the desk learned from past failures" memory block.
- **[PHASE-2+] per-persona density** — macro (long-form reasoning + thesis-journal context), quant
  (execution-transparency + attribution), conservative (plain-language goal framing). Single-mode
  in v1 (`03-user-flows/03 FLOW-GAP-5`).

### B2 — The Conversational Channel ("Discuss with me")

The component that delivers the product's named core loop. Lives in the right context panel
(A1). It is a **turn-based open-input surface bound to the live `ThesisRecord` + `SharedMemoryPool`**.

- **Open input** (Conversational pattern): a free-text box — "ask the way you'd ask a sharp
  analyst" (`03-user-flows/03 Step 2`).
- **Each turn is an LLM reasoning call**, NOT a dispatch table on the user's question (`specs/04
  §2` C-LLM-FIRST-1/2; `rules/agent-reasoning.md` — the desk does not keyword-match "macro" → a
  canned paragraph). This is a HARD IA constraint: the input box routes to `self.run(...)` over
  the proposal context, never to an intent-classifier.
- **Each answer carries**: plain language, a **citation** to its source, an **honest caveat**
  ("that read is 6 hours old; CPID Friday"), and a tie-back to why the size/verdict are what they
  are (`03-user-flows/03 Step 2`).
- **Suggested follow-ups** (Conversational pattern, wayfinding): after an answer, the panel offers
  2–3 tappable follow-up chips ("Show the bear case" · "Show me the DEFER-until-after-earnings
  version" · "What does the macro analyst think?") so the user is never staring at a blank prompt.
- **The channel NEVER issues an order** (`specs/04 §2` C-LLM-FIRST-5). It can re-derive a variant
  proposal (the DEFER plan) and surface it, but acting requires the user to leave the channel and
  hit a primary action on the (possibly new) packet. This boundary is rendered explicitly: variant
  proposals returned in chat carry a "Promote to a decision packet" affordance, not an inline
  execute button.

**Memory + persistence (Conversational pattern, CRITICAL-trust).** The conversation is part of
the audit context: the user's questions and the desk's cited answers are retained for the session
and are reconstructible (`03-user-flows/06 Flow-4` — "why did the desk trade AAPL at 14:32"
includes the reasoning context). **[V1]** session-scoped; cross-session "what did we discuss about
NVDA last week" is the Persona-E thesis-journal surface, **[PHASE-2+]** (`03-user-flows/01
FLOW-GAP-3`).

### B3 — The Unified Multi-Asset Portfolio View (the Book)

The D2 requirement made presentational: **asset-class engines separate underneath, the UX
seamless on top** (`00-scoping.md D2`; `specs/10 §6`). The single hardest IA promise.

**Top-level (the seamless layer):** one number for **total capital · total P&L · total risk**,
across all four asset classes and all venues (`specs/10 §6.2`; `03-user-flows/02 Step 3`). This is
the founder's "single unified portfolio + risk view" (`03-user-flows/01 Persona A need`).

**Drill-down (the separation layer):** three (or four) **engine sections** — Crypto · FX ·
Equities/ETFs — each showing its positions, its venue, its P&L in the common base currency. The
separation is **real** (a crypto-engine fault cannot contaminate the ETF section — `specs/10
§6.1`), but the **design language is identical** across sections (same charting, same typography,
same position-row grammar — `specs/10 §6.2` "consistent design language; only content + density
change"). The user reads one book; the system runs four engines.

**The instrument-ID grammar is the seam made visible:** `asset_class::symbol@venue`
(`03-user-flows/02 Step 2` — `CRYPTO::BTC-USDT-PERP@BYBIT`, `EQUITY::AAPL@ALPACA`). Every position
row carries this, so "seamless" never means "ambiguous about which engine/venue owns this."

**States (Part E):** live · **stale** (last-known + timestamp, `03-user-flows/02 Step 3`) ·
**venue-offline** (`03-user-flows/02 Step 2` partial desk) · **breaker-restricted** (the section
shows close-only). The Book is also where the **per-venue worst-case loss** is surfaced
(`03-user-flows/06 Flow-2` — "maximum loss if Bybit is entirely lost: $X").

### B4 — The Sourced-Evidence Expansion (the Citation surface)

The mechanism that delivers **Citations** — the CRITICAL-trust + Persona-D/E non-negotiable
("source attribution on every claim" — `03-user-flows/01 Persona E`; `03-user-flows/05 HAPPY
MOMENT`). Any `key_supports[i]` or `key_risks[i]` bullet in a Decision Packet is **drill-expandable**
to the underlying sourced chunks: the claim → the specific source (transcript / 8-K / Fed minutes)
→ the date → the desk's weighting rationale (`03-user-flows/03 Step 2`:
"Partner A: Q-beat, raised data-center guide (transcript, 4 days ago)").

Backed by `specs/04 §7.1` chunk metadata (source + date carried on every RAG chunk). **The IA gap
this names** (`03-user-flows/03 FLOW-GAP-4`): the packet needs a `key_supports[i].evidence_refs`
field and a Nexus expansion handler. Flagged in PART G.

### B5 — The Audit Anchor (the immutable record surface)

The presentational form of the PACT AuditChain entry (`specs/09 §6.1` — the 8 required fields).
Rendered as a single inspectable record per decision (`03-user-flows/06 Flow-4 Step 2`):
`triggering_input · decision_rationale · classical_signals · proposed_action · approval_event ·
execution_confirmation · post_trade_attribution · override_rationale`. Two CRITICAL-trust
affordances on every anchor:

1. **Verifiability** — a "Verify chain integrity" action that runs `chain.verify_chain_integrity()`
   and shows `Chain intact — N anchors verified, zero mismatches` (or names the tampered anchor).
   "Trust me" is not the answer; the hash chain is (`03-user-flows/06 Flow-4 Step 3`).
2. **Reasoning co-location** — the `llm_reasoning` trail renders **next to the fill**, immutable,
   recorded-before-outcome-known. This is the **first-trust "aha"** of the entire product
   (`03-user-flows/02 The Aha`): "I can see WHY this decision was made, verify the gate clipped my
   size for the right reason, and the record can't be altered."

### B6 — The Autonomy-Ladder Control Surface

The presentational form of the trust-state machine (`specs/08 §1`). A **rung gauge** (0→4) showing
the current rung + the **gate progress to the next rung** (each gate criterion with its current
value vs threshold + a progress bar — `03-user-flows/04` repeatedly renders these tables). Plus the
**signed gate-manifest state** (met / not-met / signed) and the **rung-advance action** — which is
**human-only** and never auto-fires (`specs/08 §2.1`; `03-user-flows/04` — "the system cannot
self-advance"). Detailed in PART F.

### B7 — The Risk / Disclosure Banner

A persistent, plain-language status strip for the **risk-breaker state** and any **active
warning** (leakage flag, alpha-decay, dead-man's switch, stale data). It is **proactive, never
silent** (`03-user-flows/06 Flow-1 Step 1`: "the alert is not a raw error; it tells them the number
that crossed the line, which line, and what the system already did"). Detailed in PART C + D.

---

## PART C — TRUST & DISCLOSURE: surfacing confidence, the gate verdict, the audit trail, warnings

This is the CRITICAL-trust core. trade-maxxin's entire value rests on the user trusting a system
that touches real capital. The disclosure patterns below are **structural requirements**, not
cosmetic polish — each maps to a churn-trigger the journeys identified.

### C1 — Surfacing the risk-gate verdict (every packet, every block, named)

The risk gate's `dispose()` verdict (`specs/07 §2`) is rendered on **every** Decision Packet and
**every** block — never silent, always **named**:

- **PASS** → rendered with the disposition: `PASS (downsized 2.4% → 1.8% by stress-correlation cap)`.
  The user sees not just that it passed but **what the gate did** (`03-user-flows/03 Step 1`).
- **HELD / HITL_REQUIRED** → the packet is the held trade awaiting the user (Rung 2 default).
- **REJECT** → a **transparent block that names the failing gate** in plain language
  (`03-user-flows/03 E3`): `BLOCKED BY RISK GATE — adding this pushes crypto exposure to 54%, over
  your 50% cap. Failing gate: asset_class_cap. The desk will NOT size around the cap.` A bare
  REJECT with no `failing_gate` is structurally forbidden (`specs/07 §9`).

**The non-negotiable IA invariant:** the LLM's conviction is an **input** to the gate, **never an
override of it** (`specs/07 §1`). The UI must make this visible and un-circumventable — the user
**cannot type a bigger number to widen a hard limit** (`03-user-flows/03 Step 3b/3c`). A MODIFY
that downsizes re-validates and may proceed; a MODIFY that breaches a cap is REJECTED with the
failing gate named. This is the trust anchor that makes climbing the autonomy ladder safe.

### C2 — Surfacing confidence (conviction, debate, quant-agreement — honestly)

Three confidence signals render together, and **honestly** (false confidence is a Persona-C/D/E
churn trigger — `03-user-flows/01 Persona E`; `03-user-flows/03 E2`):

- **Conviction meter** (0.0–1.0, Part D2) — the LLM's `conviction` field, NEVER restyled as a
  price target.
- **Debate outcome** — rounds run, which stance prevailed, and **which losing objection was
  retained** (the desk argues against itself — `03-user-flows/03 Step 2`).
- **Quant alignment** — `CONFIRMS` or **`DISAGREES`** surfaced equally. When the quant signal
  contradicts the LLM thesis, the packet **leads with the disagreement** and recommends NO trade
  (`03-user-flows/03 E2` — the low-conviction state). This is the precision-over-recall philosophy
  made visible: the desk's willingness to say "no trade, here's what I'd need to see" is itself a
  trust-builder.

### C3 — The audit trail as a first-class, always-reachable surface

The Audit Anchor (B5) is reachable from **every** trade, **every** block, **every** rung-transition,
and **every** override. Three CRITICAL-trust properties the IA must preserve:

- **Reasoning recorded before outcome known** — the `llm_reasoning` is on the record at decision
  time, immutable; the user can verify the record predates the outcome (`03-user-flows/02 The Aha`).
- **Blocks are audited too** — a pre-trade REJECT is itself a compliance event with a full anchor
  (`03-user-flows/06 Flow-4 Edge`; `specs/09 §6.2` blocked anchors get highest durability).
- **Honest unavailability** — if the audit chain is syncing/offline, the surface says so and does
  **not fabricate** a response (`03-user-flows/06 Flow-4 Edge`: "Audit records are currently
  syncing… No query available until sync completes").

### C4 — Leakage & decay warnings (the moat made visible)

The disclosure patterns that render the **honest-Sharpe** discipline — the thing competitors don't
do (`03-user-flows/06 Flow-5`; `03-user-flows/05 Step 7`). These are **proactive, plain-language,
and pause-first**:

- **Leakage self-flag** (`03-user-flows/06 Flow-5`): when Shapley-DCLR > 0.3 or the no-news control
  trips, the desk **pauses LLM entries and notifies** — *before* placing a contaminated trade. The
  banner explains in plain language ("more than a third of what the desk thought it knew turned
  out to be information it wasn't supposed to have yet" — `03-user-flows/06 FLOW-GAP-5`), names the
  evidence (the DCLR %), and confirms the **classical layer keeps running** (no catastrophic stop).
  The control run is a **probe**, not a regex over prose (`rules/probe-driven-verification.md`); an
  **errored control run is zero evidence, never a pass** (`specs/06b §4`; the banner says
  "Leakage status: UNKNOWN. Retrying").
- **Alpha-decay warning** (`03-user-flows/05 Step 7`): when rolling Sharpe falls ≥2σ below
  baseline, the banner shows the **automatic de-risking already taken** (size reduced 50%) + the
  LLM's mechanistic assessment of WHY ("the on-chain monitoring ecosystem has grown…"). The user
  did not have to be watching the screen.
- **Model-version clock-reset disclosure** (`03-user-flows/04 Rung-1 edge`; `03-user-flows/06
  Flow-5 Step 5`): when the LLM is upgraded, the banner discloses the **post-cutoff clock reset to
  zero** and the **size cap re-tightening** to the floor fraction. This is a hard, sometimes
  frustrating disclosure ("three months of paper progress, gone from the clock") — surfaced
  honestly because the rule holds (D-RT1).

**Disclosure labeling (AI-UX trust pattern):** AI-generated content is always **attributed and
distinguishable** from system facts. The LLM `reasoning_trace` is labeled as the desk's reasoning;
classical signal values are labeled as computed; the gate verdict is labeled as deterministic. The
user always knows which layer is speaking. No anthropomorphism-without-disclosure: the desk is "the
desk," a tool that reasons and cites — not a person.

---

## PART D — VISUAL-SEMANTIC ENCODINGS (the only "visual details" specified, because they carry meaning)

### D1 — Risk-breaker state color/label (semantic, not decorative)

The breaker state machine (`specs/07 §6`; `specs/08 §7.1`) has a fixed five-state encoding that
renders identically in the top bar, the Risk banner (B7), and every Book section:

| State | Label | Meaning the user reads | Source |
|---|---|---|---|
| `NORMAL` | "Normal" | Full strategy set within envelope | `specs/08 §7.1` |
| `CAUTIOUS` | "Cautious" | Gross exposure reduced; no new initiation | `specs/08 §7.1` |
| `RESTRICTED` | "Restricted — close-only" | No new positions; human alerted | `specs/08 §7.1` |
| `HALTED` | "Halted" | All execution suspended; human action to resume | `specs/08 §7.1` |
| `RESUME_PENDING` | "Resume pending" | Awaiting the user's signed resume | `specs/08 §7.1` |

The transitions **downward are automatic** (the desk tightens itself); **upward requires the
user's signed action** (the LLM cannot self-resume — `specs/07 §6`). The UI must make the
asymmetry legible: a downward transition is a proactive alert; an upward transition is a deliberate
user ceremony (sign resume → returns to CAUTIOUS, **not** straight to NORMAL —
`03-user-flows/06 Flow-1 Step 4`).

### D2 — Conviction meter (0.0–1.0, never a price target)

A discrete 5-pip meter (`●●●●○ 0.72`) renders the LLM `conviction` field. It is **explicitly not a
price prediction** (`specs/04 §2` C-LLM-FIRST-3; `specs/04 §5` — no `price_target`). The encoding
exists so the user can calibrate trust per-proposal, and so a **low-conviction packet visibly leads
with its uncertainty** (`●●○○○ 0.34` → the no-trade state).

### D3 — Symmetric supports/risks (layout enforces honesty)

`key_supports` and `key_risks` render with **equal visual weight** — the risks are never a
collapsed footnote under the supports. This is `rules/recommendation-quality.md` MUST-3
(symmetric pros/cons) made into a layout invariant: hiding the cons of a recommendation is a
trust-destroying pattern. The packet that buries `key_risks` would fail the very personas (C, D,
E) whose trust the product depends on.

### D4 — Anti-slop constraint (the only visual prohibition)

Per the agent-brief AI-slop detector, the desk MUST NOT exhibit ≥3 fingerprints: no purple→blue
gradients, no neon accents as primary chrome, no uniform `rounded-2xl` + `shadow-lg` on every
card, no `transition-all 300ms` everywhere, no everything-centered marketing layout. The desk is a
**dense professional instrument**; the risk/conviction encodings above are the *only* place color
is allowed to carry meaning rather than decoration.

---

## PART E — COMPONENT STATES (loading / empty / error / stale / blocked / low-confidence)

Component effectiveness (A3) is proven by state coverage. Each canonical component (B1–B7) must
handle the full state set; the journeys turn on these states.

| Component | Loading | Empty | Error | Stale | Blocked / special |
|---|---|---|---|---|---|
| **B1 Decision Packet** | "Desk is working…" (stream-of-thought, see below) | "No proposals — the desk is watching" (NOT an error) | typed error + retry | n/a | **Low-conviction/no-trade** state (E2); **Blocked-by-gate** state (E3) |
| **B2 Discuss channel** | "thinking…" with the reasoning streaming | suggested-follow-up chips (never a blank prompt) | "I couldn't reach [source] — here's what I have without it" | answer cites stale source with the staleness flag | refuses to execute; offers "promote to packet" |
| **B3 Book** | skeleton rows | "No open positions" | per-venue typed error; **partial desk valid** (`02 Step 2`) | **last-known + timestamp** (`02 Step 3`) | venue-offline; breaker-restricted (close-only) |
| **B5 Audit Anchor** | "loading record…" | n/a (a decision always has an anchor) | **honest unavailability** — "syncing, no query yet" (`06 Flow-4 Edge`) | n/a | tampered → names the mismatched anchor |
| **B6 Autonomy gauge** | gate values computing | n/a | manifest-signature error → blocks promotion | n/a | gate-not-met (shows which criterion fails — `04 Rung-2 edge`) |
| **B7 Risk banner** | n/a | "Normal — nothing to report" | n/a | n/a | leakage-flag / decay / dead-man / halted (each plain-language) |

**Stream-of-thought (Analytical AI-UX pattern):** while the desk works a decision cycle
(`specs/04 §8` — fan-out → synthesis → debate → risk → size → gate), the user sees **progress, not
a spinner** — "reading news + filings… bull/bear debating (round 2 of 3)… running the risk
gate…". This makes the agent's work **visible** (the AI-UX state-visibility requirement) and earns
patience on a multi-second cycle (the `03-user-flows/02 Flow-Gap-1` testnet-latency concern is the
state-handling version of this).

**E2 — Low-conviction / no-trade state** (`03-user-flows/03 E2`): the packet **leads with the
uncertainty** — `LOW-CONVICTION FLAG — conviction 0.34. The desk is split. Quant DISAGREES.
Recommendation: NO trade today. Here's what would raise conviction: …`. Recommending *against*
acting is a first-class state, not an error.

**E3 — Blocked-by-gate state** (`03-user-flows/03 E3`): the desk wanted the trade; the gate said
no. Renders the conviction (so the user sees the desk's view), the **named failing gate**, the
value vs limit, and the explicit "the desk will NOT size around the cap." The user's options
(rebalance and re-propose / skip) are offered; widening the cap is **not** an option.

---

## PART F — THE AUTONOMY-LADDER CONTROL SURFACE (governors)

The agentic-AI "governors" requirement (Action Plan · Controls · Verification gates · Cost/risk
estimates) is delivered by the autonomy-ladder surface (B6) + the kill switch + the gate banners.

### F1 — The rung gauge + gate progress

A 0→4 gauge (`specs/08 §1` rungs) showing the current rung, its PACT posture/enforcement
(`PSEUDO/SHADOW → TOOL/SHADOW → SUPERVISED/ENFORCE → DELEGATING/ENFORCE`), and the **gate to the
next rung** rendered as a criterion table (each row: criterion · current value · threshold ·
met?). This is the **Action Plan + Verification-gate** pattern: the user always sees what evidence
the next rung requires and how close the data is (`03-user-flows/04` renders these tables at every
rung).

**The structural IA invariants** (the surface must enforce, not just display):
- **Human-only advance.** The rung-advance button is the user's deliberate action; the system
  **cannot self-advance** (`specs/08 §2.1`; `03-user-flows/04` repeatedly). The gauge shows
  "criteria met — you may advance," never "advancing automatically."
- **The bar holds even when the user wants to rush.** When a criterion is unmet (e.g. Sharpe CI-low
  0.78 < 0.80), the surface shows the shortfall and offers **no override** (`03-user-flows/04
  Rung-2 edge`). This is the C5-PRECOMMIT mechanism made visible — the signed, time-locked manifest
  (`specs/08 §2`).
- **Downward is automatic + monotonic.** Drawdown breaches auto-tighten the envelope; a
  model-version bump auto-demotes to Rung 1 and resets the clock (`specs/08 §6.2`). The surface
  discloses these as proactive events, never silent (C4).

### F2 — The bounded-autonomy envelope editor (Rung 3)

At Rung 3 the user sets the `ConstraintEnvelopeConfig` (`specs/08 §8.3`) — max trade size, daily
trade count, daily-loss-halt, permitted strategies/venues, HITL-above-size. The editor's IA
invariant: **the user can only tighten freely; widening requires the signed-envelope ceremony**
(`specs/08 §8.4` monotonic tightening; `03-user-flows/04 Rung-3`). A widening attempt that bypasses
the ceremony surfaces a typed `MonotonicTighteningError`, rendered in plain language. **[V1]** for
the founder; **[PHASE-2+]** per-LP-mandate envelopes (`specs/08 §8` configurable per mandate).

### F3 — Controls: stop / pause / resume (the kill switch + breaker resume)

The agentic **Controls** pattern. Two surfaces:
- **KILL** (always in the top bar) → a kill-level menu (Strategy / Asset-class / Portfolio /
  Nuclear), single confirmation for a big action, **< 5s to effect**, venue-native stops remain
  active (`03-user-flows/06 Flow-3`; `specs/07 §7.1`). Audited with operator identity + timestamp.
- **Resume** (after any halt) → a deliberate **signed PACT envelope** ceremony that returns the
  system to CAUTIOUS, not NORMAL (`03-user-flows/06 Flow-1 Step 4`). The system **never
  auto-resumes** — "the kill switch means what it says" (`03-user-flows/06 Flow-3 Step 4`).

**Cost/risk estimate (agentic pattern):** before any autonomous or approved action, the surface
shows the **risk cost** — the gate-disposed size, the bracket stop that will attach, the worst-case
per-venue loss (`03-user-flows/06 Flow-2`). The user never approves blind.

---

## PART G — MULTI-CHANNEL: web + CLI + MCP (one desk, three surfaces)

D2's "seamless UX" and `specs/02 §12`'s Nexus multi-channel HITL mean the SAME desk is reachable
across three channels. The IA principle: **one underlying contract (the Decision Packet, the
verdict, the audit anchor), three renderings.** A trade approved in CLI is identical to one
approved on web; the channel is the surface, the contract is the truth.

| Channel | Primary use | What renders | Persona fit |
|---|---|---|---|
| **Web** | The full command surface (default) | Every component B1–B7, the discuss panel, the Book, the audit explorer | Founder [V1]; all personas [PHASE-2+] |
| **CLI** | Code-first / power-user / scripted | Decision packets as structured text; approve/reject/modify as commands; audit query as a subcommand | Persona B (quant — API-first, `03-user-flows/01 Persona B/C`); founder dogfooding |
| **MCP** | LLM-tool / programmatic / agent-to-agent | The desk's read surfaces exposed as MCP tools (portfolio read, audit query, propose-review); **execution is NOT on the MCP surface** | `03-user-flows/04 Rung-3` McpGovernanceEnforcer |

**The CRITICAL multi-channel governance invariant** (`03-user-flows/04 Rung-3`): `submit_order` is
**not registered on the MCP surface** — the desk cannot submit orders through a side channel. MCP
exposes reads and proposal-review; the **act-on-capital path always routes through the governed
HITL/envelope gate**, regardless of channel. The McpGovernanceEnforcer gates every MCP-surface
call. This is the structural defense against an agent (or a compromised channel) bypassing the
risk gate.

**Channel parity on disclosure:** the citations, the gate verdict, the conviction, the leakage/decay
warnings, and the audit anchor render on **all three** channels — CLI shows them as structured
text, MCP returns them as structured fields, web renders them visually. A channel that dropped the
risk verdict or the citations would be a weaker-trust surface; the CRITICAL-trust bar forbids it.

**[V1] scope:** web is the primary build; CLI is valuable for the founder-as-quant; MCP read
surfaces are designed-for. The multi-channel HITL contract (`specs/02 §12`) must not be foreclosed,
but a full three-channel UI build is **[PHASE-2+]** beyond the founder's needs. **`/todos` should
build the web surface + the Nexus HITL channel contract; CLI/MCP renderings ride the same contract
and can follow.**

---

## PART H — THE AI-UX CHECKLIST (the IA verified against the required pattern set)

The agent-brief AI-UX checklist, answered for trade-maxxin's IA:

- [x] **Wayfinding (no prompt expertise needed):** the Decision Queue surfaces a ranked proposal
  the user did not have to ask for; the Discuss channel offers suggested follow-up chips. The user
  never faces a blank canvas (`03-user-flows/03 Step 1`).
- [x] **State visibility (see what the AI is doing):** stream-of-thought during the decision cycle;
  the rung gauge + risk banner are always-on (Part E, F).
- [x] **Control (stop/modify/redirect mid-action):** KILL (4 levels) always reachable; MODIFY
  re-validates; the breaker tightens autonomously and the user resumes deliberately (Part F3).
- [x] **Trust / attribution (outputs attributed + distinguishable):** LLM reasoning labeled as the
  desk's; classical signals labeled as computed; gate verdict labeled deterministic; citations on
  every claim (Part B4, C4).
- [x] **Memory (transparent + controllable):** session-scoped discuss context [V1]; the thesis
  journal + evidence-tagged belief store is the cross-session surface [PHASE-2+] (`specs/05` C10;
  `03-user-flows/01 FLOW-GAP-3`).
- [x] **Identity (sets appropriate expectations):** the desk is "the desk" — a reasoning,
  citing tool, never a person; no photorealistic avatar, no anthropomorphism-without-disclosure
  (Part C4).
- [x] **Consent / data ownership:** single-operator owns all data [V1]; per-tenant isolation +
  data-ownership controls are [PHASE-2+] (`specs/10 §6.1`; `specs/09` audit/retention).
- [x] **Error recovery (regenerate/branch/undo):** REJECT is respected and logged, never
  re-litigated; MODIFY branches the proposal and re-validates; the Discuss channel can re-derive a
  variant (the DEFER plan) without re-running the workflow (`03-user-flows/03 Step 2, 3, E1`).

**Anti-patterns explicitly avoided:** no dead-end conversations (follow-up chips); no black-box
memory (evidence-tagged, auditable — `specs/04 §13` C10); no silent model downgrades (clock-reset
disclosure — C4); no sycophancy (the desk argues against itself, surfaces quant disagreement,
recommends NO trade — C2, E2); no compute-heavy-without-draft (backtest is filter-only / paper-mode
is the draft before capital — `03-user-flows/05`).

---

## PART I — FLOW→PLAN GAP FLAGS (where the IA needs something the specs do not yet support)

These are the presentational-layer gaps the IA surfaces — the missing features `/todos` must
decide on. Several **consolidate gaps already flagged in flows 02–06 from the journey vantage**;
here they are pinned as **IA/UX deliverables** with a proposed home. Each is tagged **[V1]** (the
founder needs it) or **[PHASE-2+]** (designed-for; do not over-build).

- **[FLOW-GAP 07-1] [V1] — The conversational "discuss with me" turn contract has no spec.**
  The product's named core loop (Part B2) is presented in `03-user-flows/03 Step 2` and flagged
  there (`03 FLOW-GAP-1`), but no spec defines the **multi-turn IA contract**: how the open-input
  box routes to an LLM reasoning call over the live `ThesisRecord` + `SharedMemoryPool` (NOT a
  dispatch table — C-LLM-FIRST-1/2), how many turns are retained, how a variant proposal ("show the
  DEFER version") is re-derived and surfaced WITHOUT the channel touching execution
  (C-LLM-FIRST-5), and how the "promote to a decision packet" affordance bridges chat → action.
  **Proposed home:** `specs/04 §9.5 Conversational HITL Turn Contract`. This is the single
  highest-value IA gap — it is the surface the whole product is named for.

- **[FLOW-GAP 07-2] [V1] — The Decision Packet needs an `evidence_refs` drill-down contract.**
  The Sourced-Evidence Expansion (Part B4) is the Citation mechanism CRITICAL-trust requires, but
  the **packet→sourced-chunk drill-down** is unspecified (consolidates `03 FLOW-GAP-4`). Needs a
  `key_supports[i].evidence_refs` / `key_risks[i].evidence_refs` field on the packet schema
  (`specs/04 §9.2`) + a Nexus expansion handler reading `specs/04 §7.1` chunk metadata.
  **Proposed home:** extend `specs/04 §9.2` + a Nexus surface in `specs/02 §12`.

- **[FLOW-GAP 07-3] [V1] — Outcome-review and leakage/decay warnings need plain-language render
  contracts (the write exists; the read does not).** Multiple journeys produce data the IA must
  render in plain language but no spec defines the **read surface**: the outcome-review card
  (`03 FLOW-GAP-3` — `post_trade_reflection` write exists, the card does not), the plain-language
  drawdown/risk narration (`01 FLOW-GAP-4`), the visual P&L-from-peak-to-breach timeline
  (`06 FLOW-GAP-1`), the plain-dollar per-venue worst-case loss (`06 FLOW-GAP-2`), and the
  plain-language Shapley-DCLR translation (`06 FLOW-GAP-5`). These are all the **same class of
  deliverable**: a Nexus read-path that translates internal metrics → plain-language disclosure.
  **Proposed home:** a `specs/02 §12` Nexus presentation-contract subsection + `specs/04 §9.6
  Outcome Review Card`. **[V1]** for the founder (explain my own drawdowns/decay); the polished
  retail render is **[PHASE-2+]**.

- **[FLOW-GAP 07-4] [V1] — The AI-hypothesis / desk track-record surface is unspecified.**
  Persona D churns if AI hypotheses are "consistently wrong" and needs a **visible win-rate /
  avg-return on surfaced ideas** (`01 FLOW-GAP-5`). The evolve loop scores hypotheses internally
  (`specs/05` GT-Score) but the user-facing "here's the desk's hit-rate on YOUR watchlist" surface
  has no spec. **[V1]** as the founder's own hypothesis scoreboard; **[PHASE-2+]** as a retail
  surface. **Proposed home:** a Nexus surface reading the evolve-loop outcome store.

- **[FLOW-GAP 07-5] [V1] — The autonomy-ladder gate-progress + envelope-widening ceremony need a
  render contract.** The rung gauge (Part F1) and the OQS trajectory want a **rolling display**
  (`04 FLOW-GAP-1` — per-trade vs rolling-window OQS for early warning), and the **envelope-widening
  ceremony** (`04 FLOW-GAP-3` — the permitted governance action) is under-specified as a UX surface.
  **Proposed home:** extend `specs/08` with a §11 presentation/ceremony contract.

- **[FLOW-GAP 07-6] [V1] — The kill switch + audit query need their minimal/mobile + NL-query
  surfaces.** The kill switch must be reachable from a **minimal/mobile** surface for the personal-
  emergency scenario (`06 FLOW-GAP-3`), and the audit query wants **natural-language search**
  ("show me all AAPL trades where the gate modified the size" — `06 FLOW-GAP-4`). Both are IA
  surfaces over data that already exists. **[V1]** for the kill-switch minimal surface (safety);
  **[PHASE-2+]** for NL audit query (power-user nicety).

- **[FLOW-GAP 07-7] [PHASE-2+] — Per-persona render-scope config (the D2 separation made
  presentational).** The frame (A1) and packet density (B1) must scope by persona risk profile
  (`01 FLOW-GAP-2`; `03 FLOW-GAP-5`; `specs/10 §6.1`). **v1 ships the founder's all-modes render;
  the per-mode scoping config is the Phase-2 product-surface spec.** The IA decision now is only
  that the nav + panel + packet-density set is **data-driven, not hard-coded** — so Phase-2 scoping
  is a config addition. `/todos` MUST NOT build multi-tenant render scoping in v1.

---

## PART J — EXIT: did the IA deliver the presentational layer the personas + flows imply?

**The job this file came to do:** specify the cross-cutting presentation + interaction layer
underneath flows 02–06 — the navigation, the panels, the "discuss with me" turn model, the trust
& disclosure patterns, the autonomy controls, the multi-channel contract — grounded in
enterprise-SaaS + AI-UX principles, as an IA + interaction spec (not a mockup).

**Delivered:**
- A **top-down IA** (frame → feature communication → component effectiveness → visual details)
  that is decision-and-book-first, with the three globally-true facts (rung · risk-state · KILL)
  persistent, grounded in Persona A's attention-scarcity and the CRITICAL-trust bar.
- A **canonical component vocabulary** (Decision Packet · Discuss channel · unified Book · Sourced
  Evidence · Audit Anchor · Autonomy gauge · Risk banner) that makes the six journeys coherent
  renderings of one design system, not six independent screens.
- The **trust & disclosure core** — gate-verdict-always-named, honest confidence, the audit trail
  as first-class, leakage/decay warnings that pause-first — each mapped to the churn-trigger it
  defends against and to a CRITICAL-trust AI-UX pattern.
- The **autonomy-ladder control surface** (governors: action plan · controls · verification gates ·
  cost/risk estimates) with the human-only-advance, monotonic-tightening, never-auto-resume
  invariants made presentational.
- The **multi-channel contract** (web + CLI + MCP, one truth three renderings) with the structural
  governance invariant that **execution is never on the MCP surface**.
- A clean **[V1] vs [PHASE-2+]** tag throughout (single-operator now; multi-tenant render scoping
  designed-for) and **seven consolidated FLOW-GAP flags** — the IA/UX deliverables `/todos` must
  decide on, each with a proposed spec home and a v1/Phase-2 tag.

**What earns a return (vs churn) at the IA level:** the user always sees WHY (citations + reasoning
+ named gate verdicts), is never surprised (HITL-gated, proactive disclosure, no silent changes),
stays in control (KILL always reachable, MODIFY re-validates, resume is deliberate), and can verify
(immutable audit, chain-integrity check). If a future screen cannot point back to a canonical
component here, or surfaces an AI output without attribution/citation, or buries a risk/cost, that
is the signal it has drifted from the trust contract this layer exists to hold — exactly what the
CRITICAL-trust classification forbids.
