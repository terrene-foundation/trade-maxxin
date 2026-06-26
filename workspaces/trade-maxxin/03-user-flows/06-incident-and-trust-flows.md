# Flow 06 — Incident & Trust Flows: When Things Go Wrong

**File:** `03-user-flows/06-incident-and-trust-flows.md`
**Theme:** The flows that make or break trust under stress. Transparency + failing SAFE + being able to reconstruct any decision. These are the trust spine.
**Designated specs:** `specs/07-risk-gate.md` · `specs/09-governance-compliance.md` · `specs/06b-llm-leakage-control.md`
**Primary persona v1:** The Founder (single-operator, personal capital, Rung 2/3 on the autonomy ladder).
**Phase-2+ notes:** Steps marked `[Phase-2+]` are designed-for but not required for the v1 single-operator build.

---

## Personas in These Flows

| Persona | Why they appear in incident flows |
|---|---|
| **Founder (v1 primary)** | Single-operator; also the supervisor of record (C9-1). Needs to understand exactly what happened, WHY it happened, and what the system did about it without their input. |
| **Persona B — Quant** `[Phase-2+]` | Needs full execution transparency; will dig into signal values; loss of audit access = immediate churn. |
| **Persona C — Swing trader** `[Phase-2+]` | "No surprise trades" is the line. A breaker trip that is explained well builds trust; one that is silent or cryptic destroys it permanently. |
| **Persona D — Macro / Fundamentals** `[Phase-2+]` | Deep long-form reasoning transparency required; source attribution is a non-negotiable. |
| **Persona F — Fund LP** `[Phase-2+]` | Compliance and fund-path investors require an immutable, audited record. Audit failure = fund path is blocked. |

---

## Flow 1 — Drawdown Circuit-Breaker Trips

### WHO + JOB-TO-BE-DONE + TRIGGER

**Who:** Founder (v1), personal capital, at Rung 3 (bounded autonomy) or Rung 2 (HITL).
**Job-to-be-done:** Understand instantly what happened, confirm the system is containing the damage, and decide whether to resume or hold.
**Trigger:** The portfolio's rolling drawdown from NAV peak crosses one of the automatic thresholds (5%, 10%, 15%, 20% for multi-asset; tightened to 3%, 7%, 12%, 18% for crypto-only strategies). The gate transitions the breaker state machine: `NORMAL → CAUTIOUS`, `CAUTIOUS → RESTRICTED`, or `RESTRICTED → HALTED`.

### HAPPY PATH — numbered steps

**Step 1 — The alert lands (< 5s after trigger)**

The user receives a Nexus HITL notification. Content the user sees:

> "Circuit breaker tripped — desk moved to RESTRICTED.
> Drawdown from peak: 11.4% (threshold: 10%). Trigger: intraday crypto + FX combined drawdown.
> New orders: BLOCKED. Existing leveraged positions: protected by venue-native stops already on the exchange.
> Action needed: review, then resume or hold."

**WHAT MAKES THEM HAPPY — Moment 1:** The alert is not a raw error. It tells them the number that crossed the line, which line, and what the system already did. No guessing.

*Spec mapping:* `07-risk-gate.md §6` (circuit-breaker state machine, downward transitions automatic + monotonic, drawdown ladder 5/10/15/20%) · `07 §7.1` (trigger→effect < 5s requirement) · `07 §7.2` C6 (human kill + dead-man's switch surface via Nexus HITL).

---

**Step 2 — User opens the desk dashboard**

They see:
- Current breaker state: `RESTRICTED` (highlighted, no new orders)
- Positions at-risk: a table showing each leveraged position, its venue-native stop, and the stop's distance from current price
- Portfolio P&L since peak, broken down by strategy and asset class
- The exact gate that fired: `failing_gate: "drawdown"` with current value (11.4%) and the allowed limit (10%)

**WHAT MAKES THEM HAPPY — Moment 2:** The venue-native stops are already there. They don't have to do anything to be protected. The loss is bounded by the bracket orders on the exchange, not by whether the system is alive.

*Spec mapping:* `07-risk-gate.md §5.2` (venue-native bracket/stop — the protective exit lives on the exchange, fires even if our system is dead) · `07 §2` (RiskVerdict carries `breaker_state`, `failing_gate`, current value, allowed limit) · `09-governance-compliance.md §6` (AuditChain anchor emitted at every verdict, including the RESTRICT event).

---

**Step 3 — User reads the reasoning trace**

A single tap or click shows the audit anchor for the drawdown event:
- Triggering input: the portfolio snapshot and signal values at the moment of breach (`triggering_input` field)
- Decision rationale: the desk agent's last thesis before the breaker fired (what it was betting on and why)
- Classical signals at breach time: momentum score, volatility, correlation matrix
- The exact PACT verdict that fired: `blocked`, `failing_gate: "drawdown"`, timestamp microsecond-precise

**WHAT MAKES THEM HAPPY — Moment 3:** They can see the decision the system was about to make AND why the gate stopped it. This is not a black box. The loss makes sense in context.

*Spec mapping:* `09-governance-compliance.md §6.1` (8 required audit fields: `triggering_input`, `decision_rationale`, `classical_signals`, `proposed_action`, `approval_event`, `execution_confirmation`, `post_trade_attribution`, `override_rationale`) · `09 §2` (GovernanceEngine — gate and audit record are one object, cannot drift) · C9-4: every Rung-3 trade decision produces a `decision_rationale` field.

---

**Step 4 — User decides: hold or resume**

Options shown:
- **Hold:** stay in RESTRICTED. Desk makes no new entries. Monitor.
- **Resume trading:** sign a PACT resume envelope (Ed25519, 90-day expiry). Breaker resets to CAUTIOUS, not NORMAL — a one-rung-at-a-time recovery.

The user taps "Resume" and signs. The desk resumes at CAUTIOUS (tighter limits than NORMAL — `max_single_position_pct_nav` automatically narrowed until a new high-water is established).

**WHAT MAKES THEM HAPPY — Moment 4:** They were in control the whole time. The system protected them, explained itself, and then waited. When they chose to resume, it came back tighter than before — not straight back to full risk.

*Spec mapping:* `07-risk-gate.md §6` (upward resume requires human action; LLM agent CANNOT transition HALTED→NORMAL) · `09 §3` Rung-advancement gate (Ed25519 signed envelope required for envelope widening) · `07 §8` PACT mapping: monotonic tightening — automatic narrowing allowed, widening requires signed envelope.

---

### EDGE / FAILURE PATHS

**Edge A — Breaker trips while user is asleep (dead-man's switch fires first)**

If no operator liveness signal is observed within `DEADMAN_TTL`, the dead-man's switch triggers BEFORE the breaker would otherwise go to HALTED. The transition to `RESTRICTED → HALTED` happens automatically. Venue-native stops handle open leveraged positions. On next login, the user sees the exact sequence of events with timestamps: breaker trip → liveness check failed → auto-de-risk. They can then resume.

*Spec mapping:* `07 §7.2` C6 — dead-man's switch: operator absence is a de-risk trigger; every leveraged position already carries a venue-native bracket/stop, so open risk is bounded venue-side without the system alive.

**Edge B — Breaker state lost in unclean shutdown (crash)**

System restarts. Breaker recovers to `HALTED` — NEVER to `NORMAL`. The next `dispose` call returns `REJECT (failing_gate: "breaker_halted")`. User must explicitly resume. The crash event is audited.

*Spec mapping:* `07-risk-gate.md §6.1` C3 — crash-durable: recover-to-HALTED. Durable log written before transition acted upon.

**EXIT:** User was alerted, understood what happened, confirmed protection was in place, and chose to resume at a tighter risk level. Trust is built, not broken. Churn risk: zero if the explanation is clear. Churn trigger: if the alert was cryptic, if the system failed to show that stops were in place, or if the user could not resume without calling someone.

[FLOW-GAP 1] The dashboard must surface the real-time P&L timeline from peak to breach in a visual format (not just a number). The spec defines the data; the UX rendering is not yet specified. Flag for `/todos`.

---

## Flow 2 — A Venue Goes Down Mid-Position (Dead-Man's Switch)

### WHO + JOB-TO-BE-DONE + TRIGGER

**Who:** Founder (v1). Has open leveraged positions on, say, Bybit. Bybit experiences a connectivity outage.
**Job-to-be-done:** Know that open positions are protected despite the system losing contact with the venue.
**Trigger:** The async state-sync task fails to receive a venue heartbeat / API response within the configured connectivity-loss window.

### HAPPY PATH — numbered steps

**Step 1 — Connectivity loss detected (passive, no user action)**

The dead-man's switch's heartbeat-check detects that liveness of the key API (Bybit) has been lost. The gate transitions:
- Per-venue cap check: exposure on Bybit was already within the cap (≤ 30% of crypto allocation for perps per D-RT3 / C6)
- New orders to Bybit: immediately BLOCKED (`failing_gate: "venue_cap"` or `"breaker_halted"` depending on state)
- Venue-native bracket/stops: already live on Bybit's infrastructure (placed at order-entry, not by our process)

**Step 2 — The user receives a notification**

> "Bybit connectivity lost. No new orders being sent to Bybit.
> Your open positions on Bybit are protected by venue-native stops already placed on the exchange — these fire even if our system or Bybit's API is down.
> Exposure on Bybit: 18% of crypto allocation (within the 30% survivable-venue-failure cap).
> Status: monitoring. No action required."

**WHAT MAKES THEM HAPPY — Moment 1:** The message says "no action required." Not "call your broker." Not "manually manage your positions." The system was designed for this.

*Spec mapping:* `07-risk-gate.md §5.2` — venue-native bracket/stop MUST survive our system being dead. `07 §5.4` — per-venue capital cap: exposure on any single venue survivable to FTX-class total venue failure. `07 §7.2` C6 — the dead-man's switch covers BOTH operator absence AND venue connectivity loss.

**Step 3 — Venue comes back (or doesn't)**

**Scenario A — Venue recovers:** Connectivity resumes. The gate re-enables new orders to Bybit. User sees: "Bybit connectivity restored. Desk resumed normal operations for Bybit instruments."

**Scenario B — Venue stays down:** System holds the RESTRICTED state for Bybit. Other venues continue operating normally. User can check the exposure summary at any time: "Your total open risk on Bybit: \$X. Maximum loss if Bybit is entirely lost: \$X (18% of crypto allocation)."

**WHAT MAKES THEM HAPPY — Moment 2:** The worst-case number is visible and bounded. It is not "total loss." This is exactly what the per-venue caps and FTX-scenario stress-testing were built for.

*Spec mapping:* `07 §5.4` — per-venue caps defined at personal phase: single CEX perps ≤ 30% of crypto allocation. Cold-storage BTC/ETH excluded from this cap.

### EDGE / FAILURE PATHS

**Edge — Both the primary venue AND the backup are down simultaneously**

The desk moves to `HALTED` (portfolio-level). No new orders anywhere. All venue-native stops are already live. User notified immediately. This is survivable because the cap discipline means no single-venue failure is fatal to the portfolio.

**EXIT:** User was protected without taking any action. They watched the system absorb an FTX-class scenario without damage beyond what the pre-set stops allowed. Trust: maximum. Churn risk: triggered only if a position was exposed beyond the venue cap (a spec violation, not a scenario failure), or if the notification was unclear about whether stops were already in place.

[FLOW-GAP 2] The notification must show the "maximum loss if this venue is entirely lost" number in plain dollar terms, not percentage terms. Percentage is less actionable when the user is anxious.

---

## Flow 3 — The User Hits the KILL SWITCH

### WHO + JOB-TO-BE-DONE + TRIGGER

**Who:** Founder (v1). Something feels wrong — market news, a personal emergency, a system behavior that looks unexpected, or simply a desire to step away.
**Job-to-be-done:** Stop everything, right now, with one action. Know it worked.
**Trigger:** User initiates from the Nexus HITL surface.

### HAPPY PATH — numbered steps

**Step 1 — User finds the kill switch**

It is accessible from the primary dashboard. It is not buried. Options shown:

| Kill level | What it does | When to use |
|---|---|---|
| Strategy kill | Halts one specific strategy's signals; closes per policy | One strategy misbehaving |
| Asset-class kill | Halts all crypto / FX / equities new orders | Macro concern for a specific asset class |
| Portfolio kill | Halts all orders; defensive mode | Full risk-off; personal emergency |
| Nuclear kill | Cancel-all on all venues + halt all + loud alert | Integrity concern; extreme event |

**Step 2 — User selects "Portfolio Kill" and confirms**

Single confirmation tap (this is a big action, one confirm is enough — not three). The system shows:

> "Portfolio kill engaged. All new orders halted. Existing venue-native stops remain active on exchanges.
> Time to effect: confirmed within 5 seconds.
> Audit record created: kill by [operator identity], [timestamp]."

**WHAT MAKES THEM HAPPY — Moment 1:** Five seconds, not "processing." And the stops are still there — the kill doesn't leave them exposed.

*Spec mapping:* `07-risk-gate.md §7.1` — trigger→effect < 5s; human-operable from Nexus HITL surface; crash-durable (survives restart in halted state); auditable (reason, timestamp, operator identity). `07 §7.1` — halt action executes from in-memory state with NO external dependency (a kill that needs a DB write while the DB is latent is useless). `09 §2` — PACT `blocked` verdict emitted; highest-durability tier storage.

**Step 3 — Confirmation screen**

The user sees:
- Current breaker state: `HALTED`
- All active orders: none (cancelled or not placed)
- All strategies: suspended
- Venue-native stops: active on each exchange (status visible per venue)
- Audit record ID for this kill event (for their own records)

**WHAT MAKES THEM HAPPY — Moment 2:** They know what the system's state is. It is not ambiguous. `HALTED` is a clear, unambiguous state. The stops being active on the exchange — visible per venue — is the proof that their open risk is bounded.

**Step 4 — Resuming**

User returns later. To resume:
1. Check the dashboard — see the state and why it halted
2. Review what the desk was doing before the kill (full audit trail available)
3. Sign a PACT resume envelope to bring the system back to CAUTIOUS
4. System does NOT auto-resume. Human explicit action only.

**WHAT MAKES THEM HAPPY — Moment 3:** The system waited. It didn't "helpfully" try to resume on its own after N minutes. The kill switch means what it says.

*Spec mapping:* `07 §7.2` C6 — C3 crash-durable: kill state survives restart in halted state. `09 §3` — upward resume requires human authorization event (Ed25519 signed envelope).

### EDGE / FAILURE PATHS

**Edge — Nuclear kill: cancel-all**

Nuclear kill uses venue-level cancel-all endpoints (not per-order iteration). If a venue's cancel-all endpoint is itself down (extreme stress), the system logs the failure and the venue-native bracket/stops are the fallback. The audit record captures the cancel-all attempt result per venue.

*Spec mapping:* `07 §7.1` — nuclear cancel-all uses venue-level cancel-all endpoints; crash-durable; auditable.

**Edge — System crashes immediately after kill is initiated**

On restart, state recovers to `HALTED` (C3 crash-durability). The kill is effective even through the crash. User sees the kill event and the crash event in the audit trail.

**EXIT:** User stopped everything, immediately. They saw confirmation, saw their exposure was bounded by venue-native stops, and know the system is waiting for them. Churn risk: triggered only if the kill took longer than expected, if the confirmation was confusing, or if the user discovered positions they didn't know they had (a data display gap, not a kill switch gap).

[FLOW-GAP 3] The kill switch should be reachable from a mobile browser / minimal interface — not just the full dashboard. For a personal emergency scenario, the user may not have their laptop.

---

## Flow 4 — Compliance/Audit Query: "Why Did the Desk Trade AAPL at 14:32?"

### WHO + JOB-TO-BE-DONE + TRIGGER

**Who (v1):** Founder, querying their own trades for their own records, tax purposes, or regulatory review (CFTC own-account minimums per C9).
**Who (Phase-2+):** `[Phase-2+]` Persona F (Fund LP) — their compliance team queries; OR an auditor from a regulatory body.
**Job-to-be-done:** Get a complete, trustworthy explanation of a specific trade decision — fast. Not "the model said so." The actual signal values, reasoning, and approval chain.
**Trigger:** A specific trade draws a question. Could be post-trade review, tax filing, a regulator's examination letter, or the user's own curiosity.

### HAPPY PATH — numbered steps

**Step 1 — User opens the trade history**

Filtered by date + instrument. They find the AAPL trade at 14:32. They tap it.

**Step 2 — The full audit anchor opens**

Everything the user sees is sourced from the immutable PACT AuditChain. Tampering is detectable (`chain.verify_chain_integrity()` — any anchor modification changes the hash chain and shows as a mismatch). The display shows:

---

**Trade record — AAPL, 2026-06-24 14:32:07.284 UTC**

*What triggered this trade:*
Market data state at 14:32: AAPL momentum score 0.73 (above 0.60 threshold), EWMA volatility 18.2% (within normal range), no correlation cap breach with existing positions. News sentiment: positive (earnings beat, 3 articles from the prior 2 hours, all post-publication dates confirmed before 14:32).

*What the desk agent reasoned:*
"Short-term momentum setup. AAPL Q3 earnings beat expectations; sentiment positive and building. Cross-asset correlation with current NVDA long position: 0.42 (well below 0.85 cap). Quarter-Kelly sizing at current live-paper track record (47 days): 0.8% NAV. Stress-correlation check: at ρ=0.9 across-the-book, 1-day loss stays inside the 2% daily breaker limit. Proposed: BUY AAPL, 0.8% NAV, bracket stop at -3.5%."

*Classical signal values at decision time:*
Momentum: 0.73 | Vol-target scalar: 1.12 | Portfolio Kelly: 0.8% NAV | VaR (95%): 1.3% NAV | Stress-loss at ρ=0.9: 1.7% NAV

*Gate verdict:*
PASS — auto-approved (Rung 3, within envelope)

*Execution:*
Fill: AAPL 83 shares @ \$192.45, 14:32:09 UTC, IBKR. Bracket stop placed: \$185.72.

*Post-trade:*
P&L attribution: +\$412 (2 hours post-entry), assigned to Equities/Momentum/Short-term strategy.

*Audit anchor:*
Chain ID: `trade-maxxin-governance` | Anchor ID: `a7f3...` | Sequence: 1,847 | Verified: chain intact

---

**WHAT MAKES THEM HAPPY — Moment 1:** Everything is in one place. The question "why did the desk trade AAPL at 14:32?" is answered in full, in plain language. Not a log dump. Not "see the model weights."

*Spec mapping:* `09-governance-compliance.md §6.1` — 8 required audit fields all present: `triggering_input` (market data state + signal values), `decision_rationale` (desk agent thesis), `classical_signals` (ML-layer outputs), `proposed_action` (instrument, side, size), `approval_event` (auto-approved, Rung 3 bounded-auth envelope hash), `execution_confirmation` (order ID, fill price, timestamp, venue), `post_trade_attribution` (P&L attribution), `override_rationale` (absent — no override). C9-4: `decision_rationale` is mandatory; absent = gate blocks the order.

**Step 3 — User queries chain integrity**

User or auditor can run (or the system runs automatically): "Is this record tampered?" System responds: "Chain intact — 2,847 anchors verified, zero mismatches." Or if tampered: "Anchor 1,612: content hash mismatch detected."

**WHAT MAKES THEM HAPPY — Moment 2:** The immutability is not just asserted. It is verifiable. "Trust me" is not the answer. The hash chain is the answer.

*Spec mapping:* `09 §6` — `chain.verify_chain_integrity()` returns `(True, [])` if intact, or `(False, ["Anchor N: content hash mismatch"])` if tampered. MUST run on startup and as part of the daily surveillance sweep.

**Step 4 — User exports for a regulator `[Phase-2+]`**

`[Phase-2+]` Fund path only. The user exports the full audit record for the queried trade as a structured PDF or JSON. The record is programmatically generated from DataFlow + PACT audit chain — not manually assembled. Contains all 8 required fields plus chain integrity proof.

*Spec mapping:* `09 §11.4` — investor-grade reporting generated programmatically from DataFlow + PACT audit chain; never assembled manually.

### EDGE / FAILURE PATHS

**Edge — User asks about a REJECTED trade (one the desk proposed but the gate blocked)**

The rejected trade also has a full audit anchor. The user sees:
- What the desk proposed
- Which gate fired (`failing_gate: "stress_correlation"` or `"drawdown"` etc.)
- The value that exceeded the limit and what the limit was
- That the order was NOT sent to the exchange

This is especially important for regulatory purposes — a pre-trade BLOCK is itself a compliance event.

*Spec mapping:* `09 §6.2` — `blocked` anchors receive highest-durability storage tier (replicated, DataFlow long-horizon). `09 §2` — `blocked` verdict: `GovernanceBlockedError` raised; anchor emitted BEFORE execution adapter is called.

**Edge — The audit chain is offline / unavailable**

"Audit records are currently syncing. Last confirmed record: [timestamp]. No query available until sync completes." This is honest. The system does NOT fabricate a response.

**EXIT:** The trade is fully explained. The user can answer any question about it — to themselves, to a counterparty, to a regulator. They didn't have to ask a developer. Churn risk: if the `decision_rationale` was vague or absent (a spec enforcement gap, not a UX gap), or if the audit record required developer access to retrieve.

[FLOW-GAP 4] The audit query interface needs natural-language search ("show me all AAPL trades where the gate modified the size") not just filter-by-date. The data exists in DataFlow; the query surface is not yet specified. Flag for `/todos`.

---

## Flow 5 — The Desk Flags Its Own Possible Leakage / Low Confidence and Pauses

### WHO + JOB-TO-BE-DONE + TRIGGER

**Who:** Founder (v1), at Rung 3. The desk is operating autonomously. The desk itself detects that its own reasoning may be contaminated or below-confidence threshold.
**Job-to-be-done:** Know that the desk caught its own problem before it cost money. Understand what the problem is. Decide whether to let it continue or intervene.
**Trigger:** One of three internal triggers fires:
- The no-news / random-cutoff CI control (running in the background) detects above-chance performance on dates where the desk should perform at chance — a leakage signal.
- The Shapley-DCLR (Decision-Critical Leakage Rate) for the current period exceeds 0.3 — more than 30% of the decision-driving reasoning derives from information that may be post-hoc.
- A model-version upgrade has restarted the LLM's post-cutoff clock, and the strategy is now under its track-record floor fraction (performance data from the old model version does NOT carry forward).

### HAPPY PATH — numbered steps

**Step 1 — The desk pauses and notifies (no trade is placed)**

Before placing any new entry, the desk sends a Nexus HITL notification:

> "Desk paused — LLM component confidence check failed.
>
> What happened: The desk detected that its recent reasoning may include knowledge it shouldn't have access to at this point in time (hindsight leakage). This means some trades may have been more informed by future events in the training data than by current signals.
>
> What this means for you: No new orders are being placed by the LLM component until the control check passes. Classical signals (momentum, volatility) continue to run normally.
>
> Evidence: Decision-Critical Leakage Rate this period: 38% (threshold: 30%).
>
> Action options: (1) Let the system self-test and resume automatically when the control passes. (2) Manually review and override."

**WHAT MAKES THEM HAPPY — Moment 1:** The desk CAUGHT THIS ITSELF. It did not place a trade on contaminated reasoning and then explain it away. The system's commitment to honest Sharpe — treating its own too-good results as suspect — is visible in action.

*Spec mapping:* `06b-llm-leakage-control.md §3.4` — Shapley-DCLR: flag any evaluation period with Shapley-DCLR > 0.3 as contaminated. `06b §4` — random-cutoff/no-news control: if the agent performs above chance on the no-news control, the LLM component is disqualified from any rung promotion until the leakage source is found. `06b §7` — leakage red-flag framing: suspiciously high is suspiciously leaky until proven otherwise.

**Step 2 — The control test runs in the background**

The no-news CI gate evaluates the desk on random dates with no information advantage (flat market, no significant events). This is a PROBE — a structured query with a defined expected-answer schema and a scoring rule. Not a regex over the desk's prose output.

If the desk performs at chance: control passes. If above chance: leakage confirmed.

*Spec mapping:* `06b §4` — CI-gate binding properties: control runs on every LLM model-version change AND on a scheduled cadence; a model upgrade cannot ship an LLM strategy to a higher rung without a fresh passing control run. The verdict is probe-driven, NOT a regex/keyword scan (`probe-driven-verification.md` MUST-1).

**Step 3 — Control passes (most likely outcome)**

> "Desk control check passed. LLM component performing at chance on the no-news control set (no evidence of residual leakage for current period). Resuming normal operation.
>
> Control run executed: confirmed. This record is in your audit trail."

**WHAT MAKES THEM HAPPY — Moment 2:** The system not only caught the concern, it resolved it and documented that it ran the test. The audit field `control_run_executed: true` is in the record. They can prove the check ran.

*Spec mapping:* `06b §4` — `control_run_executed` is a recorded audit field. An errored or empty control run is zero evidence, never a pass.

**Step 4 — OR: Control fails (leakage confirmed)**

> "LLM component DISQUALIFIED from new entries — leakage confirmed.
>
> What happened: The desk performed materially above chance on the no-news control set. This confirms residual parametric memory is influencing trading decisions.
>
> What this means: LLM-driven signals will not generate new entries until the model version is updated AND a new post-cutoff forward evaluation period begins. Classical signals (momentum, volatility, mean-reversion) are NOT affected and continue to run.
>
> No action is required from you now. The desk will notify you when LLM components are re-eligible."

**WHAT MAKES THEM HAPPY — Moment 3 (even in failure):** The system did the right thing. It caught the problem and contained it — the classical layer still runs, no catastrophic stop. This is the moat in action: other systems don't check this. This one does, and tells them about it.

*Spec mapping:* `06b §2` — forward-live-paper requirement: every LLM model-version upgrade restarts the post-cutoff clock from zero. Forward live-paper track record under the prior version does NOT carry forward. `06b §6` — architectural implication: LLM strategies need shorter backtests but stronger live validation; classical and LLM contributions are benchmarked separately.

**Step 5 — Model version upgrade triggers a track-record reset**

A new LLM model version is deployed. The desk notifies:

> "LLM model updated. Track-record clock reset.
>
> What this means: The new model has a different knowledge cutoff. Track record earned under the previous model version does NOT apply to the new version. The LLM component now starts from the floor fraction (quarter-Kelly / 8, equivalent to approximately 0.4% NAV per trade) and earns its way back toward quarter-Kelly as forward live-paper days accumulate.
>
> Classical signals are unaffected."

*Spec mapping:* `09-governance-compliance.md §4` — quarter-Kelly size cap: no strategy earns more than `0.25 × kelly_fraction × (live_months / 12)` until 12 months of live-paper track record. `06b §2` — model-version clock reset: forward live-paper track record accrued under the prior version does NOT carry forward; the cap re-tightens. `07-risk-gate.md §5.1` — track-record cap: the fraction is capped by the strategy's live forward track-record length; a model-version upgrade RESETS the clock; the cap RELAXES toward f*/4 only as forward live days accumulate.

### EDGE / FAILURE PATHS

**Edge — CI control run errors (errored run is NOT a pass)**

> "Control run: ERROR — test did not complete. LLM component remains paused. Leakage status: UNKNOWN. Retrying."

The errored run is recorded as `control_run_executed: false`. It does NOT count as a passing result. The desk stays paused.

*Spec mapping:* `06b §4` — an errored or empty control run is zero evidence, never a pass (`evidence-first-claims.md` MUST-3). Convergence claimable only when control demonstrably executed.

**Edge — Leakage detected during a period with above-normal returns**

The desk produced a Sharpe of 2.1 this month. The leakage flag fires. Notification:

> "High-performance period flagged for leakage review. Gross Sharpe 2.1 is materially above the 0.8–1.5 band for this strategy type. This triggers a mandatory re-audit of the point-in-time controls before this result is attributed to LLM alpha."

*Spec mapping:* `06b §7` — leakage red-flag framing: a single-strategy gross Sharpe materially above the 0.8–1.5 band is a leakage red flag. "Suspiciously high is suspiciously leaky until proven otherwise."

**EXIT:** The desk caught its own problem and told the user about it in plain language. The system's commitment to honest signal over flattering signal is visible. Churn risk: if the desk placed trades on contaminated reasoning WITHOUT catching it first (the risk the control gate exists to eliminate), or if the leakage flag fired but the explanation was technical and the user didn't understand what it meant.

[FLOW-GAP 5] The Shapley-DCLR explanation needs to be in plain language for the v1 user interface. "Decision-Critical Leakage Rate" and "38%" are correct but not actionable without a plain-language translation: "More than a third of what the desk thought it knew when making these decisions turned out to be information it wasn't supposed to have yet." Flag for `/todos`.

---

## Cross-Flow Happy Moments Summary

| Moment | Flow | What it delivers |
|---|---|---|
| "The system stopped itself and explained why" | 1 (Breaker) | Autonomous safety with transparency |
| "My stops are already on the exchange — I'm protected even if the system is down" | 1, 2, 3 | Venue-native bracket discipline (D-RT3 / C6) |
| "I can see exactly what the system was thinking when it made that trade" | 4 (Audit) | Immutable reasoning trace (C9) |
| "The system caught its own leakage before it cost money" | 5 (Self-flag) | Honest Sharpe + self-evolving moat (D-RT1 / D-RT2) |
| "I killed everything in 5 seconds and know it worked" | 3 (Kill switch) | Human override at every rung |
| "The worst-case loss from this venue failing is bounded and visible" | 2 (Venue down) | Per-venue caps survivable to FTX-class failure (C6) |

---

## Spec Coverage Map

| Spec | Sections exercised |
|---|---|
| `specs/07-risk-gate.md` | §2 (dispose contract), §3 (fail-closed), §4 (hard limits), §5.1 (quarter-Kelly track-record cap), §5.2 (venue-native bracket/stop), §5.3 (stress-correlation), §5.4 (per-venue cap), §6 (circuit-breaker state machine), §6.1 (C3 crash-durable), §7.1 (kill-switch taxonomy), §7.2 (C6 human kill + dead-man's switch) |
| `specs/09-governance-compliance.md` | §2 (GovernanceEngine gate + audit one object), §3 (autonomy ladder), §4 (Rung-3 envelope), §5 (C9 CFTC minimums — all four), §6 (AuditChain), §6.1 (8 required audit fields), §6.2 (tiered durability), §6.3 (7-year retention) |
| `specs/06b-llm-leakage-control.md` | §2 (forward-live-paper requirement + model-version clock reset), §3.4 (Shapley-DCLR), §4 (random-cutoff CI gate — MUST run as continuous gate), §6 (architectural implications — LLM/classical separated), §7 (leakage red-flag framing — too-good = suspicious) |

---

## Flow Gaps Surfaced

| ID | Gap | Flows | Spec status |
|---|---|---|---|
| FLOW-GAP 1 | Visual P&L timeline from peak to breach on the breaker alert dashboard | 1 | Data exists in DataFlow; UX rendering unspecified |
| FLOW-GAP 2 | Plain-dollar "maximum loss if this venue fails entirely" on connectivity-loss notification | 2 | Computation follows from per-venue cap; notification format unspecified |
| FLOW-GAP 3 | Kill switch reachable from mobile browser / minimal interface (personal emergency scenario) | 3 | Nexus HITL surface not yet designed for mobile |
| FLOW-GAP 4 | Natural-language audit query interface ("show me all AAPL trades where gate modified the size") | 4 | DataFlow holds data; query surface not yet specified |
| FLOW-GAP 5 | Plain-language translation of "Shapley-DCLR 38%" for v1 user interface | 5 | Technical metric is correct; user-facing language not yet specified |

---

## Phase-2+ Steps

The following steps in these flows are designed-for but NOT required for the v1 single-operator build:

- **Flow 4, Step 4** — structured export for external auditors / regulators (requires investor-grade reporting pipeline, `specs/09 §11.4`)
- **All flows** — multi-tenant persona support (Persona B, C, D, F audit access scoped per tenant): requires per-tenant DataFlow schema + PACT role subtrees (`specs/09 §7`)
- **Flow 1, Edge A** — dead-man's switch coordinated with a second operator or external check-in endpoint (v1 uses founder's own liveness signal only)
- **Flow 4** — regulatory filing automation (SAR, Form 13H, MAS fund reporting): triggers exist in the data model; filing workflows are deferred (`specs/09 §12`)

---

*This file is part of the compulsory `/analyze` 03-user-flows output. It feeds directly into `/todos` phase planning. Flow gaps above are the primary input for missing-feature discovery.*
