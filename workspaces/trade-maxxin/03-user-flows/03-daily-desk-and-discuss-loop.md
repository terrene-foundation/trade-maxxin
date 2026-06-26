# User Flow 03 — The Daily Desk Loop: "Discuss With Me" HITL

> **What this is.** A step-by-step journey from the USER's vantage through the core
> loop that the whole product exists to deliver: the agent desk proposes a trade with
> its thesis + conviction + the risk gate's verdict → the user INTERROGATES it →
> APPROVES / REJECTS / MODIFIES → execution → outcome review next session.
>
> **Authority:** `01-analysis/00-scoping.md` (D1–D4) · `02-plans/00-decisions-ratified.md`
> (D-RT1–4, SINGLE-OPERATOR) · `specs/10-product-value.md` (USP / personas).
> **Specs exercised:** `specs/04-agent-desk.md` (desk) · `specs/07-risk-gate.md` (gate) ·
> `specs/08-autonomy-ladder.md` (HITL rung) · `specs/02-instrument-execution.md` (execution).
>
> **Phase note.** v1 is single-operator: the founder IS the primary v1 user, and the
> founder embodies all six personas (`specs/10-product-value.md` §10). This flow is
> written for **Rung 2 (HITL Live)** — `HITL_REQUIRED`, every trade approved by a human
> (`specs/08 §1`). The "discuss with me" loop is the v1 daily reality. Multi-tenant
> personas are designed-for; steps that only matter once others' capital is managed are
> marked **[Phase-2+]**.

---

## WHO + Job-to-be-done + Trigger

**WHO.** The **founder, operating as the Active Swing Trader (Persona C)** —
`specs/10-product-value.md` §5.3. Persona C is the canonical HITL-default persona: "the
AI suggested; you approved; you traded" (research `04-investor-personas.md` §3.6,
human-first framing). The founder is also Persona D (Macro) and Persona B (Quant) on
other days; this flow is the swing/event horizon where the LLM is the PRIMARY reasoner
(`specs/04 §4.3`) and the "discuss with me" channel is most valuable
(`04-investor-personas.md` §3.8).

**JOB-TO-BE-DONE.** *"Help me find the trade I'd have missed, show me why it's a good
idea AND what could go wrong, let me poke holes in it, and only act when I say go — so I
stay in control, learn from the desk, and never get surprised by a trade I didn't
approve."* (Persona C goals + churn triggers: surprise autonomous trades destroy trust
permanently — `04-investor-personas.md` §3.6/§3.7.)

**TRIGGER.** The founder opens the daily desk session (the start-of-day check-in, or a
push notification that a catalyst fired on a watchlist instrument). Persona C checks
markets 2–4× daily and wants the desk to have done the legwork
(`04-investor-personas.md` §3.1).

---

## THE HAPPY PATH

### Step 1 — The desk surfaces a proposal (the user did nothing yet; the desk worked overnight)

**User does:** Opens the desk. Sees a single, ranked **decision packet** waiting — not a
wall of alerts.

**User sees:** One proposal at the top of the queue, plain-language, in the shape of
`specs/04 §9.2` HITL Decision Packet:

```
PROPOSAL — NVDA (equity, swing)                    conviction ●●●●○  (0.72)
Direction: LONG     Size: 1.8% of NAV ($X)     Horizon: 3–5 days

Thesis (why now):
  NVDA reports Thursday after close. Consensus EPS $5.12. 3 of 5 named
  supply-chain partners beat last week; channel data points to a beat.
  Implied vol (32%) is rich vs the 8-quarter realized earnings move (21%) —
  the options market may be overpricing the downside.

What the desk likes (key supports):
  • Supply-chain confirmation (3/5 partners beat) — sourced, see detail
  • Regime: macro analyst tags "risk-on, semis leadership intact"
  • Quant signal: momentum + earnings-drift both aligned LONG

What could go wrong (key risks):
  • A guidance miss on data-center margin (the market's real worry)
  • Broad risk-off into the print would swamp the idiosyncratic edge

Risk gate verdict: PASS (downsized from 2.4% → 1.8% by stress-correlation cap)
Quant alignment: CONFIRMS (classical signal agrees with the LLM thesis)
Debate: 2 rounds — bull prevailed; bear's margin-miss risk retained above

         [ APPROVE ]   [ REJECT ]   [ MODIFY ]   [ DEFER ]
         [ 💬 Discuss with me ]
```

**System did (behind the scenes, no user action):** The swing decision workflow ran
(`specs/04 §8`): information agents (`news_ingest`, `fundamentals`, `macro`,
`market_data`) wrote to the `SharedMemoryPool`; `swing_thesis_bull` and
`swing_thesis_bear` argued (separate model instances, `specs/04 §4.3`);
`swing_debate_facilitator` ran ≤3 debate rounds and produced a `ThesisRecord`
(`specs/04 §5` — direction + conviction + key_risks + key_supports + reasoning_trace, **no
price_target**); `risk_officer` reasoned about portfolio fit (LLM); `position_sizer`
computed the exact size (classical, quarter-Kelly — `specs/04 §4.5`); and the **risk gate
`dispose()` ran** (`specs/07 §2`), returning `HITL_REQUIRED` because the current rung is
Rung 2 (`specs/08 §8.1` — SUPERVISED/ENFORCE, "HITL_REQUIRED above size; blocks on
REJECT"). The size shown (1.8%) is the gate's `MODIFY`-downsized number — the
stress-correlation cap (`specs/07 §5.3`) clipped the raw 2.4% because adding correlated
semis exposure under a ρ≈0.9 stress would push the stressed 1-day loss toward the daily
breaker.

> **★ WHAT MAKES THEM HAPPY (the aha):** *"It found the trade I'd have half-noticed, did
> the reading I don't have time for, AND it already shows me the downside and the size —
> not just a green arrow."* The desk caught the supply-chain confirmation across five
> partners (Persona C cannot read that fast — `04-investor-personas.md` §3.5, the LLM
> sweet spot), and it shows conviction AND risks AND the gate's verdict in one packet.
> Decision quality rises; decision time falls (the **Augment** axis, `specs/10 §2.2`).

**SPEC MAPPING:** packet shape → `specs/04 §9.2`; ThesisRecord handoff → `specs/04 §5`;
LLM-first thesis (no price target) → `specs/04 §2` C-LLM-FIRST-3; sizing →
`specs/04 §4.5` + `specs/07 §5.1`; gate verdict + downsize → `specs/07 §2`/`§5.3`;
HITL rung disposition → `specs/08 §3` (Rung 2 entry) + `§8.1`.

---

### Step 2 — The user interrogates the desk (the "discuss with me" back-and-forth)

This is the load-bearing beat — the requirement the whole product is named for. The user
does not just approve or reject; the user **talks to the desk** through the conversational
channel (Nexus, `specs/02 §12` — HITL channel; `specs/10 §2.2` "the user approves,
overrides, or discusses").

**User does:** Taps **💬 Discuss with me** and types the way they'd ask a sharp analyst.
The actual dialogue shape:

```
USER:  Why this and not waiting until after the print? I hate buying into earnings.

DESK:  Fair — that's the bear's exact objection, and it's why the gate downsized
       us to 1.8%. Two reasons the desk still proposes entering before:
       (1) the edge IS the pre-print mispricing — implied vol at 32% looks rich
       vs the 21% realized earnings move; if you wait for the print, that edge
       is gone. (2) The position is sized so that a full gap-down to the
       historical worst earnings move stays inside your daily loss limit.
       If you'd rather only act on confirmed post-print direction, I can flip
       this to a DEFER-until-after-earnings plan — smaller edge, much lower
       gap risk. Want me to show that version?

USER:  What does the macro analyst think? I don't want to be long semis into a
       risk-off tape.

DESK:  Macro tags the current regime "risk-on, semis leadership intact" as of
       this morning's read — sourced from the rate-path + credit-spread panel.
       The honest caveat: that read is 6 hours old and there's CPI Friday. The
       bear thesis flagged exactly this — a broad risk-off would swamp the
       idiosyncratic NVDA edge. That's risk #2 in the packet. It's the single
       biggest reason this is 1.8% and not larger.

USER:  Show me the supply-chain evidence. Which partners, and how reliable?

DESK:  [expands key_supports → sourced detail]
       • Partner A: Q-beat, raised data-center guide  (transcript, 4 days ago)
       • Partner B: Q-beat on networking silicon       (8-K, 3 days ago)
       • Partner C: in-line, soft commentary on China  (transcript, 2 days ago)
       3 of 5 beat; C is the soft data point. The desk weighted A+B higher
       because they're upstream of NVDA's data-center line specifically.
```

**User sees:** Each answer is plain-language, cites its source (Persona C wants reasoning
they can validate, not deep technical detail — `04-investor-personas.md` §3.6), names the
honest uncertainty ("that read is 6 hours old"), and ties back to WHY the size and the
gate verdict are what they are. When the user asks "what does the macro analyst think,"
the desk surfaces the actual cross-agent state — `macro` wrote a regime tag to the
`SharedMemoryPool`, and the desk reads it back by tag (`specs/04 §6.3`).

**System did:** Each user turn is an LLM reasoning call against the same `ThesisRecord` +
the shared memory pool — **no if/else routing on the user's question** (`specs/04 §2`
C-LLM-FIRST-1/2; the desk does not keyword-match "macro" → a canned macro paragraph; the
LLM reasons over the question and the desk's state). The desk can pull the bear's retained
objections (debate output, `specs/04 §5` `key_risks`), expand sourced supports
(`specs/04 §7.1` chunk metadata carries source + date), and offer the alternative DEFER
plan — all without re-running the trade or touching an exchange (`specs/04 §2`
C-LLM-FIRST-5: the LLM never issues an order).

> **★ WHAT MAKES THEM HAPPY (three distinct moments):**
> 1. **Feeling in control** — the user is steering. The desk answers, offers
>    alternatives, but waits. "The AI suggested; you approved; you traded"
>    (`04-investor-personas.md` §3.6). No trade happens while they're still asking.
> 2. **Learning from the desk** — the user walks away understanding the implied-vol
>    edge and why size is capped, not just *that* the desk said long. The desk teaches.
> 3. **The desk caught something they'd miss** — the cross-partner supply-chain read AND
>    the desk's own honest flag that the macro read is stale and CPI is Friday. The desk
>    argues *against itself* (the retained bear thesis) — exactly the "honest uncertainty
>    over false confidence" Persona D/C value (`04-investor-personas.md` §4.6/§3.6).

**SPEC MAPPING:** conversational channel → `specs/02 §12` (Nexus HITL) + `specs/10 §2.2`;
LLM-reasons-over-question, no dispatch table → `specs/04 §2` C-LLM-FIRST-1/2 +
`rules/agent-reasoning.md`; cross-agent macro state read → `specs/04 §6.3`
(`SharedMemoryPool.read_relevant`); sourced supports → `specs/04 §7.1`; bear-retained risk
→ `specs/04 §5` (debate output).

---

### Step 3 — The user decides: APPROVE / REJECT / MODIFY (the human is the gate)

Three sub-paths. The user always lands on one. This is the structural human gate
(`specs/08 §8.2` verdict levels; `rules/autonomous-execution.md` — structural gate, human
required).

#### 3a — APPROVE (the happy-path exit)

**User does:** Satisfied by the discussion, taps **APPROVE**.

**User sees:** A confirmation — instrument, direction, **1.8% / $X**, the venue-native
stop that will be attached, and "submitting now." Then a live fill update.

**System did:** The HITL gate records the approval as a PACT audit event
(`specs/04 §12` — every gate outcome logged; `specs/08 §10.2` — the trade is tagged
`autonomy_rung: 2` at execution). `execution_prep` (classical, no LLM — `specs/04 §4.6`)
translates the approved `ThesisRecord` into an `OrderIntent` (`specs/02 §2.2`) carrying
`autonomy_level=HITL`, the `client_order_id` idempotency key, and — because this is a
swing/event trade — a **BRACKET** with the stop attached at entry (`specs/02 §5`
strategy-horizon map). The execution router runs the D-RT3 pre-trade gate one final time
(`specs/02 §8` — binding) and submits to the Alpaca adapter (`specs/02 §4.3`). The fill is
persisted to DataFlow (`specs/02 §10` C8) before it's surfaced, and pushed to the user via
the Nexus websocket (`specs/02 §6` step 6).

> **★ WHAT MAKES THEM HAPPY:** *No surprise.* The trade that executes is exactly the
> trade they approved, at the size they saw, with the stop they were promised — on the
> venue, surviving even if the system dies (`specs/07 §5.2`). The single most permanent
> churn trigger for Persona C — an unexplained autonomous trade — structurally cannot
> happen here (`04-investor-personas.md` §3.7).

#### 3b — MODIFY (the user disagrees on size/shape, not on the idea)

**User does:** *"Good idea but half the size, and I want a tighter stop."* Taps **MODIFY**,
adjusts size to 0.9% and the stop level.

**User sees:** The desk re-runs the gate on the modified intent and shows the new verdict
before anything is sent. If the tighter stop or smaller size still passes → confirm. If
the user tries to size *up* past a hard limit, the gate **REJECTs the modification** and
says so plainly (see 3c).

**System did:** The modified `OrderIntent` goes back through `dispose()` (`specs/07 §2`).
**Critical invariant:** the user can only ever *downsize within* the envelope or tighten
risk — they cannot widen a compiled hard limit by typing a bigger number (`specs/07 §4` —
hard limits are human-only-override via a signed envelope, never via a trade ticket;
`specs/07 §1` THE INVARIANT). A MODIFY that downsizes always re-validates; a MODIFY that
breaches a cap is rejected with the failing gate named.

> **★ WHAT MAKES THEM HAPPY:** The user shapes the trade to their own conviction and risk
> appetite, and the desk *re-checks its work* on the modified version rather than blindly
> executing. Control + a safety net.

#### 3c — REJECT (the user overrides the desk)

**User does:** *"No — I'm not buying semis into CPI Friday. Pass."* Taps **REJECT**.

**User sees:** Acknowledged, nothing executes, and the desk **logs the rejection and the
user's reason** for the outcome-review loop.

**System did:** The `held` verdict resolves to no order; the rejection + the LLM's original
proposal + the user's stated reason are written to the audit trail (`specs/04 §12`;
`specs/08 §5.1` — the override is captured for the **Override Quality Score**). This is not
wasted: at the autonomy-ladder level, the desk is silently measuring whether the user's
overrides *beat* the LLM over time (`specs/08 §5` OQS) — the evidence that decides whether
HITL is adding value or has become a tax.

> **★ WHAT MAKES THEM HAPPY:** The user said no and the desk *respected it instantly,
> without arguing or nagging.* Trust is earned by the desk being a tool that obeys, not a
> guardian that moralizes (`04-investor-personas.md` §1.6 trust-through-obedience; Persona
> C wants "human-first framing").

**SPEC MAPPING:** verdict → action map → `specs/08 §8.2`; human-only hard-limit override →
`specs/07 §1`/`§4`; OrderIntent + bracket + idempotency → `specs/02 §2.2`/`§5`/`§7.1`;
execution path → `specs/02 §6`; audit of every outcome → `specs/04 §12` + `specs/08 §10.2`;
override capture for OQS → `specs/08 §5`.

---

### Step 4 — Outcome review next session (the loop closes; the desk learns)

**User does:** Opens the next day's (or the trade's close) session. Before any new
proposals, sees a short **outcome review** of yesterday's approved NVDA trade.

**User sees:**

```
OUTCOME — NVDA LONG (approved 3 days ago, closed today)        +1.4% on the position
Thesis was: pre-print IV mispricing + supply-chain beat.
What happened: beat on EPS, in-line guide; stock +6% post-print, you exited
               into strength at the bracket take-profit.
What the desk got right: the supply-chain read and the IV richness.
What to watch: the margin-miss risk the bear flagged did NOT bite this time —
               don't over-update on one win.
```

**System did:** `post_trade_reflection` (LLM, `specs/04 §4.6`) read the closed outcome and
wrote an **episodic memory entry** — thesis accuracy, signal alignment, the regime that
prevailed, outcome PnL — stamped with an **embargo** (`available_from = trade_close +
embargo_k`, `specs/04 §6.2` C-EMBARGO) so the outcome cannot leak backward into a
backtest. Over many such entries, the **strategy evolution loop** (`specs/04 §10`) RAG-mines
the episodic history to propose strategy improvements — but any evolved strategy must itself
pass through `HITL_REQUIRED` (`specs/04 §9.4`) and earn its rungs on forward live-paper
performance (D-RT1, `specs/08 §6`).

> **★ WHAT MAKES THEM HAPPY:** *The desk remembers, and it's honest about luck.* The user
> sees the loop close — their approved trade, the thesis, the outcome, and a calibration
> note ("don't over-update on one win"). The desk's **Amplify/Memory** axis is visible:
> it's compounding institutional knowledge across sessions (`specs/10 §2.3`), and the user
> is learning to be a better decision-maker alongside it. This is the moat the user can
> *feel* (`specs/10 §3` MOAT-1).

**SPEC MAPPING:** reflection write → `specs/04 §4.6`; outcome embargo → `specs/04 §6.2`;
evolve loop → `specs/04 §10` + `specs/08 §6`; HITL-required for evolved strategies →
`specs/04 §9.4`; memory/amplify value → `specs/10 §2.3`/`§3`.

---

## EDGE / FAILURE PATHS (how trust is preserved when things go wrong)

### E1 — The user disagrees with the desk (and the desk is graceful about it)

Covered in 3c. The key trust-preserving behavior: the desk **does not re-litigate**. It
logs the override + reason and moves on. It will not re-surface the same rejected idea the
next session as if the user hadn't spoken (Persona C alert-fatigue / nag churn trigger,
`04-investor-personas.md` §3.7). The disagreement is *data* (OQS, `specs/08 §5`), not a
debate to win.

### E2 — The desk's confidence is low (it says so, loudly)

**What goes wrong:** The bull/bear debate does NOT converge, or conviction lands low
(e.g. 0.35), or the quant signal *contradicts* the LLM thesis.

**What the user sees:** The packet leads with the uncertainty, not a buried caveat:

```
LOW-CONVICTION FLAG — MSFT (swing)               conviction ●●○○○ (0.34)
The desk is split. Bull and bear did not converge after 3 rounds.
Quant signal DISAGREES with the LLM thesis (momentum says flat).
Recommendation: NO trade today — watch, don't act. Here's what would
raise conviction: a confirmed break above $X on volume, or a clean
macro read post-CPI.
```

**What the user does:** Typically agrees and skips it — and *trusts the desk more* for not
manufacturing a trade. Persona C/D: "AI that projects certainty on genuinely uncertain
outcomes destroys trust" (`04-investor-personas.md` §4.6); precision-over-recall on alerts
is existential (`04-investor-personas.md` §3.8, §10.4 — a 40% hit rate churns faster than no
AI at all).

**How trust is preserved:** The desk's willingness to say "no trade, here's what I'd need to
see" is the precision-over-recall philosophy made visible. The `swing_signal_validator`
contradiction (`specs/04 §4.3` — the LLM contextualizes but does not override the classical
signal) is surfaced honestly rather than hidden.

**SPEC MAPPING:** debate non-convergence → `specs/04 §4.3` (`ConvergenceDetectorNode`,
max 3 rounds); conviction field → `specs/04 §5`; quant disagreement surfaced →
`specs/04 §4.3`/`§9.2` (quant alignment row).

### E3 — A proposal is REJECTED by the risk gate (the desk wanted it; the gate said no)

**What goes wrong:** The LLM desk forms a high-conviction thesis, but `dispose()` returns
**REJECT** — e.g. the trade would breach the crypto asset-class cap, or it's a leveraged
perp with no stop, or the stress-correlation check can't fit any positive size, or the
breaker is HALTED.

**What the user sees:** A *transparent* block — the desk does not silently drop the idea:

```
BLOCKED BY RISK GATE — SOL-PERP (crypto, swing)
The desk liked this (conviction 0.68), but the risk gate rejected it.
Reason: adding this would push crypto exposure to 54% — over your 50%
crypto cap. Failing gate: asset_class_cap.
Your options: close some existing crypto first, or skip. The desk will
NOT size around the cap.
```

**What the user does:** Sees exactly *which* hard limit fired and why, in plain language.
They can rebalance and re-propose, or skip. What they **cannot** do is tell the desk to
override the cap — the LLM's conviction is an INPUT to the gate, never an override of it
(`specs/07 §1` THE INVARIANT: "an LLM output CANNOT override a hard limit").

**How trust is preserved:** The block is *named and explained* (`specs/07 §9` — a bare
REJECT with no `failing_gate` is BLOCKED; the gate must name what fired). The user learns
the system has hard guardrails that even a confident desk can't talk its way past — which
is precisely what makes the eventual move up the autonomy ladder trustworthy. For the
conservative end of the persona spectrum **[Phase-2+]** (Persona E/F), this transparent,
non-overridable gate is the trust anchor that later supports the fund path
(`04-investor-personas.md` §6.5; `specs/10 §3` MOAT-2).

**SPEC MAPPING:** REJECT verdict + named failing gate → `specs/07 §2`/`§9`; hard-limit
human-only override → `specs/07 §4`/`§1`; fail-closed discipline → `specs/07 §3`;
leverage/stop + venue-cap + stress-correlation gates → `specs/07 §5.2`/`§5.3`/`§5.4`;
breaker-halted block → `specs/07 §6`.

### E4 — A daily-loss breaker trips mid-session (the desk de-escalates without being asked)

**What goes wrong:** During the session the portfolio crosses a daily-loss threshold (e.g.
−3% NAV intraday).

**What the user sees:** A proactive, plain-language alert — *not* a silent change:

```
RISK STATE CHANGED — RESTRICTED
Your portfolio is down 3% today. The desk has moved to close-only:
no new positions until you clear this or the session resets. This is
your pre-set 3% daily limit doing its job, not a malfunction.
```

**What the user does:** Reads the explanation, understands it's their own pre-committed
rule firing (`specs/08 §7.3` daily-loss breaker; `specs/08 §2` pre-committed thresholds),
and is reassured rather than alarmed. New proposals pause automatically.

**How trust is preserved:** The breaker is automatic and monotonic *downward* (the desk
can tighten itself) but the user must act to resume — the LLM cannot self-resume HALTED →
NORMAL (`specs/07 §6`; `specs/08 §7.1`). Conservative-persona risk-communication
discipline: explain WHY a drawdown is happening in plain language so the user holds rather
than panics (`04-investor-personas.md` §5.3).

**SPEC MAPPING:** daily-loss breaker → `specs/08 §7.3`; state machine + human-only resume →
`specs/07 §6` + `specs/08 §7.1`; pre-committed thresholds → `specs/08 §2`.

---

## THE EXIT — did the user get what they came for? Return vs churn

**Did they get their JTBD?** Yes: the desk found a trade they'd have missed, showed
conviction AND downside AND the gate's verdict, let them poke holes through "discuss with
me," obeyed their decision exactly, and never surprised them. The three happiness drivers
all fired: *in control* (Step 3, they're the gate), *learning from the desk* (Steps 2 + 4,
the desk teaches and remembers), *the desk caught what they'd miss* (Step 1, the
cross-source read; E2/E3, the desk's own honesty about uncertainty and hard limits).

**What makes them COME BACK:**
- The desk did the reading they don't have time for, every day, and surfaced a *small,
  high-precision* set of decisions — not noise (`04-investor-personas.md` §3.8).
- The "discuss with me" channel makes them a *better* decision-maker, not a passive
  button-presser — the Augment value compounds (`specs/10 §2.2`).
- The outcome-review loop shows the desk *remembers and gets smarter* — the moat they can
  feel (`specs/10 §3` MOAT-1), and the on-ramp to earning more autonomy (the OQS evidence,
  `specs/08 §5`, lets them eventually graduate to Rung 3 bounded autonomy with confidence).

**What would make them CHURN (and how this flow prevents it):**
- *A surprise autonomous trade* → structurally impossible at Rung 2; every trade is
  human-gated (Step 3) and tagged (`specs/08 §10.2`).
- *High-volume low-precision noise* → the desk surfaces ranked, debated, gate-checked
  proposals and a LOW-CONVICTION/NO-TRADE flag (E2), not an alert firehose.
- *The desk projecting false confidence* → conviction + honest risks + "the macro read is
  6h stale" + quant-disagreement are all surfaced (Steps 1–2, E2).
- *Opaque blocks* → every gate REJECT names its failing gate in plain language (E3).
- *Moralizing / nagging* → REJECT is respected instantly and not re-litigated (E1).

---

## FLOW→PLAN GAP FLAGS

These are points where the flow needs something the **specs do not yet fully support** —
surfaced here so `/todos` can decide whether to build them. None block the v1 happy path;
they are refinements the flow makes visible.

- **[FLOW-GAP 1] — Conversational "discuss with me" turn contract is under-specified.**
  `specs/04 §9.2` defines the *static* decision packet and `specs/02 §12` names the Nexus
  HITL channel, but no spec defines the **multi-turn interrogation loop** shown in Step 2:
  how a free-text user question (`"what does the macro analyst think?"`) is routed to an LLM
  reasoning call over the live `ThesisRecord` + `SharedMemoryPool`, how many turns are
  retained, and how "show me the alternative DEFER plan" re-derives a variant proposal
  WITHOUT re-running the full workflow or letting the LLM touch execution. This is the
  product's *named* core loop — it needs its own spec section (proposed: `specs/04 §9.5
  Conversational HITL Turn Contract`). **Bounds:** must honor C-LLM-FIRST-1/2 (no dispatch
  table on the user's question) and C-LLM-FIRST-5 (the discuss channel never issues an
  order).

- **[FLOW-GAP 2] — MODIFY re-validation path is implied but not specified.**
  Step 3b requires that a user-MODIFIED `OrderIntent` (changed size/stop) is re-run through
  `dispose()` and the new verdict shown *before* submission, and that a MODIFY which
  breaches a hard limit is REJECTed (not silently clamped). `specs/07 §2` defines
  `dispose()` and `specs/08 §8.2` the verdict map, but the **MODIFY round-trip from the HITL
  surface** (user edit → re-dispose → re-display → confirm) is not named in `specs/04 §9`
  or `specs/02 §6`. Proposed: an explicit `§9.2a Modify Re-Validation` beat.

- **[FLOW-GAP 3] — Outcome-review presentation is unspecified (the write exists; the read
  does not).** `specs/04 §4.6`/`§6.2` specify the `post_trade_reflection` *write* (episodic
  memory, embargo-stamped), but no spec defines the **user-facing outcome-review card** in
  Step 4 — the "what the desk got right / what to watch / don't over-update on one win"
  surface. This is a distinct read-path deliverable (Nexus presentation of a closed-trade
  reflection) and is what makes the "desk learns" value *visible* to the user. Proposed:
  `specs/04 §9.6 Outcome Review Card` + the Nexus surface in `specs/02 §12`.

- **[FLOW-GAP 4] — "What the desk likes/risks" source-expansion UX needs a contract.**
  Step 2's `[expands key_supports → sourced detail]` (partner-by-partner evidence with
  source + date) relies on `specs/04 §7.1` chunk metadata, but the **drill-down from a
  packet bullet to its underlying sourced chunks** is not specified as a HITL surface
  affordance. Persona C/D both require source attribution on AI claims
  (`04-investor-personas.md` §3.6/§4.6) — this is the mechanism that delivers it. Proposed:
  a `key_supports[i].evidence_refs` field on the packet + a Nexus expansion handler.

- **[FLOW-GAP 5] [Phase-2+] — Multi-persona packet density is single-mode today.**
  This flow renders the Persona-C swing packet. The same loop serves Persona D (Macro —
  wants long-form reasoning + thesis-journal context) and Persona B (Quant — wants
  execution-transparency + attribution), per `specs/10 §6.3` trust gradient. The
  **per-persona packet density / content scoping** (`specs/10 §6.1` UX-layer separation) is
  a designed-for, not-yet-specified surface. **Marked Phase-2+** so `/todos` does not
  over-build v1: v1 ships the single founder-as-Persona-C packet; the scoping hooks must
  not be foreclosed but need not be built (`specs/10 §10` Phase-1).
