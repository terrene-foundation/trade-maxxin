# Flow 04 — Autonomy Graduation: Earning the Ladder

**Type:** User Journey Flow
**Personas:** A (Crypto-Native), B (Systematic Quant), C (Swing Trader), E (Conservative Allocator) — rungs 0–3 (personal capital only)
**Personas — Phase-2+ only:** F (Fund LP) — rung 4 onward
**Specs exercised:** `08-autonomy-ladder.md` (C5 gate criteria, D-RT1, rungs), `06b-llm-leakage-control.md` (D-RT1 forward-live-paper, leakage vectors), `09-governance-compliance.md` (GovernanceEngine, audit chain, CFTC C9, error taxonomy)
**Status:** Phase-1 (rungs 0–3); rung 4 / Persona F → Phase-2+

---

## The Journey in Plain Language

The desk starts in silent observation mode. It watches markets, generates trade ideas, and runs them against every risk rule — but nothing touches real money until the founder says so. Graduating to the next rung is not a setting the founder flips. It is a gate the data earns. The system holds the bar even when the founder wants to rush. That is the design.

---

## Rung 0 — The Desk Runs on Paper (Backtest / Simulation)

### What the founder does

- Connects market data sources (crypto-first per D-RT4).
- Configures the backtest window — minimum 12 months of historical data.
- Sets up the Kaizen evolve loop: the desk generates hypotheses, selects strategies, runs them through the DataFlow bitemporal store.
- Watches the desk work. Nothing routes to an exchange. No capital is at risk.

### What the founder sees

- Backtest P&L curves, Sharpe ratios, drawdown traces — all from historical data only.
- Leakage audit dashboard: the Shapley-DCLR score confirms the LLM's signals come from pre-cutoff knowledge only (V1–V5 leakage vectors sealed per `06b-llm-leakage-control.md`).
- PACT posture: **PSEUDO / SHADOW**. GovernanceEngine runs its full decision logic and emits audit records — but the enforcement switch is SHADOW, so it never blocks an order. The founder can see what the governance engine *would* have said.

### The gate the desk must earn (C5: Rung 0 → 1)

The system computes these continuously. The founder cannot manually declare them met.

| Criterion | Threshold |
|-----------|-----------|
| Backtest window | ≥ 12 months |
| Sharpe (CI lower bound, 80% CI) | ≥ 0.5 |
| Maximum drawdown | ≤ 20% |
| Leakage (Shapley-DCLR) | < 0.3 (zero leakage) |

When all four are met, the system signs a **C5-PRECOMMIT manifest** (Ed25519 signature, 90-day expiry). This manifest is the founder's invitation to advance. The founder must still explicitly authorize the rung advance — the system cannot self-advance.

### The happy moment

The first complete backtest cycle finishes. The CI-lower Sharpe clears 0.5. The gate manifest is signed and displayed: "Gate 0→1 criteria met. You may advance to Live Paper when ready." The desk has earned its first invitation. Nothing was rushed. The data did the work.

---

## Rung 1 — Live Paper (Simulated Execution on Real Markets)

### What the founder does

- Authorizes the rung advance (explicit human action required — the system cannot self-advance).
- The desk now proposes real trades against live market data. Orders route to a paper account. P&L is real-time. Capital is not at risk.
- The **D-RT1 clock starts here**: the post-cutoff forward-live-paper timer begins for the current LLM model version. Per `06b-llm-leakage-control.md`, every model version bump resets this clock to zero.

### What the founder sees

- Live paper P&L updating in real time.
- The desk operating against live prices, news excluded (no-news control is a continuous CI gate).
- A clock: "LLM post-cutoff: X months." This shows how long the current LLM version has been running on live-only data it could not have seen during training.
- PACT posture transitions from SHADOW to **ENFORCE** at this rung. GovernanceEngine verdicts are now live — `auto_approved`, `flagged`, `held`, `blocked` are real dispositions.

### Edge case: Model version bump

The team upgrades the LLM (a new model version ships). D-RT1 fires automatically: the post-cutoff clock resets to zero. The gate clock countdown restarts regardless of how long the prior model had been running.

**The founder is frustrated.** Three months of paper progress, gone from the clock. The system is clear: no LLM serves live capital without a full forward-live-paper period completing first. The rule holds because a new model has different knowledge boundaries than the old one. The founder presses on.

### The gate the desk must earn (C5: Rung 1 → 2)

| Criterion | Threshold |
|-----------|-----------|
| Live paper duration | ≥ 3 months |
| Sharpe CI-lower (80% CI, annualized) | ≥ 0.7 |
| Maximum drawdown | ≤ 15% |
| LLM post-cutoff forward-live-paper | ≥ 3 months |

The C5 manifest is signed when all four clear. The founder authorizes the advance.

### The happy moment

Three months of live paper complete. The CI-lower Sharpe holds above 0.7. The D-RT1 clock reads 3+ months on the current model. The system surfaces: "Gate 1→2 criteria met." The desk has been running on real market data it never trained on — and still performing. The founder has a documented paper record.

---

## Rung 2 — HITL Live (Human-In-The-Loop, Real Capital)

### What the founder does

- Authorizes the rung advance.
- Every order the desk proposes now routes to the **HITL approval queue** via the Nexus HITL channel before touching the exchange.
- The founder reviews each proposed trade: sees the decision rationale (the LLM's reasoning), the classical signals (LightGBM / HMM regime output), the proposed action, and risk metrics.
- The founder approves, overrides, or rejects. Real capital moves only after explicit approval.
- Every override is logged with an override rationale. The OQS (Override Quality Score) accumulates across all override events.

### What the founder sees

A dashboard showing:
- **Proposed trade queue**: each entry surfaces `decision_rationale`, `classical_signals`, `proposed_action` from the AuditChain.
- **Post-trade attribution**: after each trade, how did it perform vs. the desk's prediction?
- **OQS tracker**: "X of 30 minimum override events logged. Current OQS: Y." OQS ≥ 0.0 means the founder's overrides added value (or at worst, broke even) against the desk's proposals.
- PACT posture: **SUPERVISED / ENFORCE**. `requires_approval_above_usd ≈ 0` — every order requires human approval.

All 8 AuditChain fields are required per trade decision:
`triggering_input` → `decision_rationale` → `classical_signals` → `proposed_action` → `approval_event` → `execution_confirmation` → `post_trade_attribution` → `override_rationale` (when applicable).

CFTC Regulation 166.3 (C9) minimums are met at this rung: named supervisor, written procedures, pre-deployment testing complete, explainability present via `decision_rationale`.

### The emotional arc

This rung is the crucible. The founder approves every trade. Some feel obvious in hindsight. Some the founder would not have taken — but the desk was right. Some the founder overrides — and regrets it later. The OQS is the honest mirror: it measures whether the human judgment added value.

Six months in, the founder has a documented track record. Not simulated. Not backtested. Real orders, real fills, real attribution. The desk has been earning trust one approval at a time.

### Edge case: Gate not met — the desk says "not ready"

The six-month mark arrives. The founder opens the gate dashboard. The CI-lower Sharpe is 0.78 — below the 0.8 threshold. Or the OQS event count is 24 — below the 30-event minimum. The gate manifest is not signed.

**The founder wants to advance anyway.** The system holds the bar. There is no override. The C5 manifest requires all criteria met simultaneously. The 90-day expiry clock on a partially-met gate means the founder cannot bank one criterion and wait — all must be in range at the same time.

The founder returns to the queue. More trades. More approvals. More data. The time-lock is not punitive; it is the minimum evidence the gate requires to mean anything.

### The gate the desk must earn (C5: Rung 2 → 3)

| Criterion | Threshold |
|-----------|-----------|
| HITL live duration | ≥ 6 months |
| Sharpe CI-lower (80% CI, annualized) | ≥ 0.8 |
| Override Quality Score (OQS) | ≥ 0.0 (≥ 30 override events required) |
| Maximum drawdown | ≤ 12% (C5-DRAWDOWN state machine: NORMAL) |
| LLM post-cutoff forward-live-paper | ≥ 6 months |

Note: crypto-specific tighter drawdown thresholds apply per `08-autonomy-ladder.md`. The C5-DRAWDOWN state machine (NORMAL → CAUTIOUS → RESTRICTED → HALTED) fires automatically based on live drawdown — if the desk is in CAUTIOUS or RESTRICTED state, the gate will not clear until drawdown recovers to NORMAL.

### The happy moment

Six months of HITL live complete. The Sharpe holds above 0.8 CI-lower. OQS is positive across 35 override events. The drawdown machine is in NORMAL state. D-RT1 reads 6+ months on the current model. The C5 manifest is signed.

The founder has something real: a documented track record of human-supervised live trading, a measurable OQS showing their own judgment quality, and a desk that has been running on data it never trained on for half a year. The graduation to bounded autonomy is earned.

---

## Rung 3 — Bounded Autonomy (The Desk Runs Within an Envelope)

### What the founder does

- Authorizes the rung advance.
- Sets the **ConstraintEnvelopeConfig** — the operational limits within which the desk may act without asking:

  ```
  max_spend_usd         = 1% NAV per trade
  requires_approval_above_usd = 0.5% NAV  (triggers held verdict)
  max_actions_per_day   = 20
  blocked_actions       = ["widen_envelope", "approve_own_order"]
  ```

- These limits are the founder's standing instruction. The desk executes within them autonomously.
- Outside the envelope (a trade exceeding 0.5% NAV), the desk surfaces a `held` verdict to the HITL queue. The founder reviews. Only trades within the envelope auto-execute.
- The founder monitors, not approves. They see a live feed of autonomous trades. They can tighten the envelope at any time. They cannot widen it without an explicit governance action.

### What the founder sees

- **Autonomous trade log**: trades the desk executed without asking, within the envelope.
- **HITL queue**: trades the desk flagged as requiring approval (above the threshold, or unusual signal confidence).
- **Drawdown monitor**: the C5-DRAWDOWN state machine. If drawdown enters CAUTIOUS, the envelope auto-tightens. If it enters RESTRICTED, autonomous trading pauses. The envelope never auto-widens — `MonotonicTighteningError` fires on any attempted widening. Only the founder can widen, as an explicit action.
- **McpGovernanceEnforcer**: any MCP-surface call from an LLM agent is gated. `submit_order` is not registered on the MCP surface — the desk cannot submit orders through a side channel.
- **GovernanceContext (frozen)**: the LLM agent receives a read-only snapshot of its operating context. It cannot widen its own envelope or self-resume from a halted state — `FrozenInstanceError` fires on any attempted mutation.

PACT posture: **DELEGATING / ENFORCE**.

### The emotional arc

The desk runs. The founder watches. The first autonomous trade executes at 2 AM while the founder is asleep. It is within the envelope. The rationale is logged. The fill is confirmed. The post-trade attribution is recorded.

This is the confidence moment the whole journey was building toward. Not reckless — earned. The founder set the envelope. The data earned the rung. The governance engine is running every trade through the same gate it always has. The difference is the founder is watching, not approving each one.

For own-capital trading in Singapore: EFM (Exempted Financial Market) status applies at this rung.

### Error taxonomy at this rung

- `GovernanceBlockedError`: action violates a hard rule (never executes).
- `GovernanceHeldError`: action exceeds the approval threshold (surfaces to HITL queue).
- `MonotonicTighteningError`: attempted envelope widening (blocked by design).
- `FrozenInstanceError`: LLM agent attempted to mutate its governance context (blocked by design).
- `EnvelopeVerificationError`: envelope config integrity check failed.

### The gate to sustain

There is no formal gate out of Rung 3 for personal capital. The founder continues operating within the envelope. If performance degrades, the C5-DRAWDOWN machine tightens automatically.

The path to Rung 4 (Fund / RIA) requires sustaining Rung 3 for at least 12 months — plus a Singapore CMS LFMC licence (6–12 month timeline, S$1M base capital, 2 full-time Singapore residents). This is Phase-2+ territory.

---

## Rung 4 — Fund / RIA (Phase-2+)

> **OUT OF SCOPE for Phase 1.** Rung 4 is unlocked only after Rung 3 sustained performance for ≥ 12 months AND the CMS LFMC licence is obtained. This section is a marker only.

**Persona F (Fund LP) enters here.** Persona F is not a trading persona — they are a capital allocator evaluating trade-maxxin as a managed account or fund vehicle. Their trust is built on the Rung 2–3 track record, the audit chain, and the governance documentation.

At Rung 4:
- All automation is bounded by a documented LP-approved mandate.
- PACT posture: DELEGATING or AUTONOMOUS per strategy, subject to LP mandate constraints.
- Institutional reporting: monthly / quarterly PDF and web dashboards for LPs.
- The Singapore CMS LFMC regulatory framework applies for external capital.

**Phase-2+ steps for Rung 4 are enumerated in the structured summary below.**

---

## Cross-Rung Emotional Arc

| Rung | Primary feeling | What makes it real |
|------|-----------------|--------------------|
| 0 — Backtest | Curiosity / validation-seeking | CI-lower Sharpe clears for the first time |
| 1 — Live paper | Building conviction | Clock counting up: real data, real time |
| 2 — HITL live | Scrutiny / trust-building | Each approval is a datapoint; OQS is the mirror |
| 3 — Bounded autonomy | Earned confidence | First autonomous trade executes without asking |
| 4 — Fund/RIA (Phase-2+) | Institutional gravity | LP capital under governance that earned its track record |

The arc is designed so the founder never takes a leap of faith. Each rung provides the evidence for the next one. The system cannot self-advance. The time-locks hold the bar even when the founder wants to rush. The graduation is visible in the data before it happens.

---

## Flow Gaps Identified

1. **OQS display granularity**: the spec defines OQS ≥ 0.0 as the gate criterion but does not specify how granularly the dashboard should display OQS trajectory over time (per-trade vs. rolling window). A rolling 30-trade OQS curve would give the founder early warning before the gate review.

2. **D-RT1 multi-model handling**: the spec mandates clock reset on model version bump, but the flow for running two model versions in parallel (A/B shadow mode) before committing to the upgrade is not specified. A shadow-mode protocol would allow the new model to begin its D-RT1 clock while the old model continues serving live capital.

3. **Envelope widening ceremony**: the spec blocks `widen_envelope` as a blocked action, but the explicit ceremony for the founder to intentionally widen the envelope (the governance action that IS permitted) is not fully specified in the flow.

4. **C5-DRAWDOWN inter-rung persistence**: the spec defines the drawdown state machine but does not clarify whether a CAUTIOUS or RESTRICTED state at gate-evaluation time blocks the gate entirely or merely pauses it (with auto-recovery when NORMAL is restored).

---

## Specs Exercised

- `08-autonomy-ladder.md`: All five rungs, C5-PRECOMMIT signed manifest, C5-SHARPE-CI formula, C5-OVERRIDE-QUALITY (OQS), C5-DRAWDOWN state machine, D-RT1, PACT envelope mapping, monotonic tightening invariant, ConstraintEnvelopeConfig
- `06b-llm-leakage-control.md`: D-RT1 forward-live-paper rule, five leakage vectors (V1–V5), Shapley-DCLR threshold, no-news control as continuous CI gate
- `09-governance-compliance.md`: GovernanceEngine.verify_action(), verdict taxonomy (auto_approved / flagged / held / blocked), GovernanceContext frozen, TieredAuditDispatcher, AuditChain 8-field requirement, CFTC C9 minimums, ConstraintEnvelopeConfig at Rung 3, error taxonomy, Singapore regulatory path (EFM at Rung 3, CMS LFMC at Rung 4)
