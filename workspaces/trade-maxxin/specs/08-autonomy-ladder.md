---
domain: autonomy-ladder
version: 0.1.0
authority: workspaces/trade-maxxin/01-analysis/00-scoping.md § D4
         workspaces/trade-maxxin/02-plans/00-decisions-ratified.md
sources:
  - workspaces/trade-maxxin/01-analysis/01-research/07-risk-autonomy-safety.md §§4,7
  - workspaces/trade-maxxin/01-analysis/02-framework-mapping/05-pact-governance.md
  - workspaces/trade-maxxin/01-analysis/01-research/08-regulatory-compliance.md §§4,5
last_updated: 2026-06-25
---

# Spec 08 — Autonomy Ladder: Graduated, CI-Aware, Pre-Committed Gates

## §1 Domain Ontology

The autonomy ladder is a **trust-state machine**, not a progress bar. Each rung is a distinct legal and operational regime with its own PACT posture, enforcement mode, and clearance ceiling. Moving up is a formal state transition gated by pre-committed criteria. Moving down is automatic on any threshold breach.

The ladder is the primary answer to D4 ("extend to D, as fast as possible"): speed is maximized by making each rung's gate criteria explicit, objective, and non-negotiable — so time is spent accumulating evidence, not debating thresholds.

Five rungs are defined. Rung 4 (Fund/RIA) is out of scope until Rung 3 is sustained for ≥12 months and regulatory/legal work is complete.

**Rung identifiers:**

| Rung | Name               | Capital at Risk | PACT Posture         |
|------|--------------------|-----------------|----------------------|
| 0    | Backtest/Sim       | None            | PSEUDO / SHADOW      |
| 1    | Live Paper         | None            | TOOL / SHADOW        |
| 2    | HITL Live          | Yes (small)     | SUPERVISED / ENFORCE |
| 3    | Bounded Autonomy   | Yes (full env)  | DELEGATING / ENFORCE |
| 4    | Fund/RIA           | Out of scope    | —                    |

---

## §2 C5-PRECOMMIT — Pre-Committed, Time-Locked Thresholds

**Named constraint: C5-PRECOMMIT**

The single founder is simultaneously owner, approver, and beneficiary. Without a structural lock, the founder can relax thresholds after seeing results. This section defines the mechanism that prevents that.

### 2.1 Pre-Commitment Mechanism

All numeric gate thresholds in §3 are written into a **signed gate manifest** (`workspaces/trade-maxxin/02-plans/gate-manifest.toml`) before any evidence for that transition is collected. The gate manifest is:

- Signed with the operator's Ed25519 private key at the time of writing
- Committed to `main` before the observation window opens
- Time-locked: no field may be changed until `time_lock_expires_at` has passed

The GovernanceEngine verifies the gate manifest signature on every promotion attempt. A promotion attempt against an unsigned or modified manifest is rejected.

### 2.2 Time-Lock Duration

| Transition     | Observation Window | Time-Lock Duration |
|----------------|--------------------|--------------------|
| Rung 0 → Rung 1 | ≥12 months backtest | Locked at Rung 0 entry |
| Rung 1 → Rung 2 | ≥3 months live paper | Locked before live paper begins |
| Rung 2 → Rung 3 | ≥6 months HITL live | Locked before HITL capital deployment |
| Rung 3 → Rung 4 | ≥12 months bounded autonomy | Locked before Rung 3 entry |

The time-lock duration equals the observation window. A gate manifest written at day 0 of an observation window cannot be revised until that window closes — even if interim results look favorable.

### 2.3 Violation Detection

A pre-commit violation is any of:
- Gate manifest modified after `time_lock_expires_at` without starting a new observation window
- Threshold revision committed to `main` after `observation_window_start`
- GovernanceEngine promotion attempt without valid manifest signature

All three are audited in `TieredAuditDispatcher` with severity `CRITICAL`. The engine halts the promotion attempt and requires explicit human action to resume (not LLM-initiated).

---

## §3 Canonical Rung Specification

**All thresholds in this section are the STRICTEST reconciliation across all source documents. No threshold may be relaxed without opening a new pre-committed observation window.**

### Rung 0 → Rung 1 Entry Criteria

| Criterion | Threshold |
|-----------|-----------|
| Backtest duration | ≥ 12 calendar months |
| Walk-forward validation | Passed (out-of-sample within ±20% of in-sample Sharpe) |
| Backtest Sharpe (annualized, point estimate) | ≥ 0.5 |
| Max drawdown (backtest) | ≤ 20% |
| Leakage audit | Zero lookahead violations detected |
| PACT posture gate | PSEUDO → TOOL (requires signed envelope bump) |

### Rung 1 → Rung 2 Entry Criteria

| Criterion | Threshold |
|-----------|-----------|
| Live paper duration | ≥ 3 calendar months (forward from live paper start) |
| Live paper Sharpe — CI lower bound | ≥ 0.7 (see §4 for CI method) |
| Live paper max drawdown | ≤ 15% (equity curve, paper NAV) |
| Systematic risk violations during paper | Zero |
| LLM post-cutoff clock | ≥ 3 months on current model version (see §6) |
| Human review | Explicit written approval: LLM reasoning quality confirmed |
| PACT posture gate | TOOL → SUPERVISED; enforcement mode: ENFORCE |

### Rung 2 → Rung 3 Entry Criteria

| Criterion | Threshold |
|-----------|-----------|
| HITL live duration | ≥ 6 calendar months |
| Live Sharpe — CI lower bound | ≥ 0.8 (see §4) |
| Override Quality Score | ≥ 0.0 (human-overridden trades not better; see §5) |
| Max realized drawdown | ≤ 12% (live NAV) |
| Hard-limit violations reaching execution | Zero |
| LLM post-cutoff clock | ≥ 6 months on current model version (see §6) |
| Explicit human decision | Required; cannot be automated |
| PACT posture gate | SUPERVISED → DELEGATING |

### Rung 3 Operational Constraints (Bounded Autonomy)

The envelope in §8.3 defines the operational boundary. The following are hard ceilings that the GovernanceEngine enforces in ENFORCE mode; no LLM action can widen them:

| Parameter | Value |
|-----------|-------|
| Max single trade size | ≤ 2% NAV |
| Max daily gross exposure delta | ≤ 10% NAV |
| Permitted strategies | Enumerated in signed envelope |
| Permitted venues | Enumerated in signed envelope |
| Daily trade count limit | ≤ 50 (across all strategies) |
| HITL required above size | $10,000 (or equivalent) per trade |

---

## §4 C5-SHARPE-CI — CI-Aware Sharpe Gating

**Named constraint: C5-SHARPE-CI**

Point-estimate Sharpe is misleading at short track-record lengths (3 months = ~63 trading days). The gate metric is the **80% confidence interval lower bound** of the annualized Sharpe ratio, computed via the standard error formula for IID returns:

```
SE(SR) = sqrt((1 + 0.5 * SR^2) / T)
CI_lower = SR_point - z_0.80 * SE(SR)
         = SR_point - 1.282 * SE(SR)
```

where T is the number of trading days in the observation window.

### 4.1 Minimum Observation Window for CI Validity

CI gating is meaningless on very short windows. The minimum window before a CI-based promotion attempt is valid:

| Rung transition | Minimum T (trading days) | Minimum calendar months |
|-----------------|--------------------------|------------------------|
| Rung 1 → Rung 2 | 63 | 3 |
| Rung 2 → Rung 3 | 126 | 6 |

The CI lower bound tightens as T grows. An early attempt (T < minimum) is rejected by the GovernanceEngine regardless of the point estimate.

### 4.2 What Is NOT Used as a Gate Metric

- Sharpe point estimate alone — BLOCKED (passes at 3 months with SR=1.2 when CI_lower may be 0.4)
- Sharpe computed on backtest data for Rung 1 → Rung 2 gate — BLOCKED
- Annualized return alone — BLOCKED
- Win rate — BLOCKED

---

## §5 C5-OVERRIDE-QUALITY — Override Quality Metric

**Named constraint: C5-OVERRIDE-QUALITY**

The original Rung 2 → Rung 3 gate used human approval rate ≥ 70% as a promotion criterion. This metric is gameable: the founder-approver can inflate the rate by rubber-stamping, or deflate it by systematically overriding to stay at Rung 2 longer. Both behaviors distort the signal. The replacement metric measures whether human overrides added value.

### 5.1 Override Quality Score (OQS) Definition

For every trade the LLM proposed during the HITL window that the human overrode (rejected or modified):

- Collect the LLM-proposed trade P&L (mark-to-market at close, same holding period as the LLM intended)
- Collect the human-substitute action P&L (the trade the human did instead, or zero if no substitute)

```
OQS = mean(P&L_human_substitute - P&L_llm_proposed)
        across all override events in the observation window
```

A positive OQS means human overrides beat the LLM. A negative OQS means the LLM would have done better. A zero or negative OQS is the promotion gate: if human overrides are not adding value, the HITL step has become a tax.

### 5.2 Minimum Sample Size

OQS is noise at low sample counts. The promotion gate requires:

- Minimum 30 override events in the HITL observation window
- If fewer than 30 overrides occurred, the OQS gate is SKIPPED and the promotion requires explicit human attestation that the LLM proposal acceptance rate was not due to rubber-stamping (written attestation, stored in audit record)

### 5.3 What OQS Does Not Measure

OQS measures override value, not strategy quality. A high OQS with a negative Sharpe CI lower bound does not unlock promotion. Both gates must pass independently.

---

## §6 D-RT1 — LLM Post-Cutoff Demotion Invariant

**Named constraint: D-RT1 (ratified in 00-decisions-ratified.md)**

LLMs cannot have foreknowledge of post-cutoff market data. A model trained before period P cannot have learned from P. Therefore backtest performance during P is not evidence of LLM generalization — it is evidence of LLM memorization risk.

**The invariant:** The LLM component of a strategy earns autonomy rungs only on forward live-paper performance that begins AFTER the model's training cutoff. Every model-version bump restarts the post-cutoff clock.

### 6.1 Model Version Tracking

Each strategy configuration carries:

```toml
[strategy.llm_component]
model_id         = "claude-opus-4-5"           # exact version string
model_cutoff     = "2025-04-01"                # documented training cutoff
live_paper_start = "2026-01-15T00:00:00Z"      # timestamp post-cutoff forward clock starts
post_cutoff_days = 191                         # computed: live_paper_start - model_cutoff
```

The GovernanceEngine validates that `live_paper_start` is strictly after `model_cutoff` before accepting any rung-promotion attempt for this strategy.

### 6.2 Model Version Bump Protocol

When the LLM component is upgraded to a new model version:

1. `model_id` and `model_cutoff` are updated in the strategy config
2. `live_paper_start` is reset to the upgrade timestamp
3. The strategy's rung is demoted to Rung 1 (live paper, SHADOW mode)
4. The promotion clock restarts from zero; prior rung evidence is voided for this strategy
5. The prior rung evidence is preserved in the audit record (for regulatory retention, not for re-use)

### 6.3 What Does Not Restart the Clock

- Classical ML signal model updates (feature store changes, retraining on new data): clock does NOT restart; the LLM component is unchanged
- Risk engine parameter recalibration: clock does NOT restart
- Execution adapter changes: clock does NOT restart

Only the LLM component version is covered by D-RT1. The distinction must be documented in the strategy config: which component was bumped.

---

## §7 C5-DRAWDOWN — Canonical Drawdown Circuit Breakers

**Named constraint: C5-DRAWDOWN**

Multiple source documents contained overlapping drawdown threshold sets. This section is the single canonical authority. All other threshold sets are superseded.

### 7.1 Portfolio-Level Drawdown State Machine

| State           | Trigger                     | Permitted Actions |
|-----------------|-----------------------------|-------------------|
| NORMAL          | Drawdown < 5%               | Full strategy set within envelope |
| CAUTIOUS        | 5% ≤ Drawdown < 10%         | Reduce gross exposure by 25%; no new position initiation |
| RESTRICTED      | 10% ≤ Drawdown < 15%        | Close-only; no new positions; alert human |
| HALTED          | Drawdown ≥ 15%              | All execution suspended; N3 plan suspended |
| RESUME_PENDING  | Manual human action required | Human clears condition; engine resumes CAUTIOUS |

State transitions NORMAL → CAUTIOUS → RESTRICTED → HALTED are automatic (triggered by `SuspensionTrigger.BUDGET`). Transitions in the reverse direction (toward NORMAL) require human action; the LLM cannot self-resume.

### 7.2 Crypto-Specific Tighter Thresholds

Crypto exhibits higher volatility and thinner liquidity at stress. Crypto sub-portfolio uses tighter state machine thresholds:

| State        | Crypto Trigger              |
|--------------|-----------------------------|
| NORMAL       | Drawdown < 3%               |
| CAUTIOUS     | 3% ≤ Drawdown < 7%          |
| RESTRICTED   | 7% ≤ Drawdown < 12%         |
| HALTED       | Drawdown ≥ 12%              |

### 7.3 Daily Loss Circuit Breakers

Daily circuit breakers are checked intraday at each execution cycle. Breach triggers HALTED immediately, bypassing intermediate states.

| Threshold | Action |
|-----------|--------|
| Daily loss ≥ 2% NAV | CAUTIOUS override for remainder of session |
| Daily loss ≥ 3% NAV | RESTRICTED override for remainder of session |
| Daily loss ≥ 5% NAV | HALTED; N3 suspension; human action required to resume |

Crypto daily breaker: ≥ 3% → HALTED immediately (no intermediate states for daily crypto breaches).

### 7.4 Quarter-Kelly Sizing Cap (D-RT3)

Position sizing is capped at 25% of Kelly fraction, scaled by live track-record length:

```
kelly_fraction   = edge / variance          # from live track record only
size_cap         = 0.25 * kelly_fraction
track_record_cap = min(size_cap, max_size_by_days_live)
```

Where `max_size_by_days_live` = 0.5% NAV per 30 days of live track record, capped at 2% NAV (Rung 3 hard ceiling). A strategy with 60 days of live history is capped at 1% NAV regardless of Kelly.

All leveraged positions carry a venue-native bracket order (stop + limit) at placement time. Orders without bracket confirmation are rejected by the execution adapter.

---

## §8 PACT Envelope Mapping

### 8.1 Rung → Posture → Enforcement Mode

| Rung | PACT TrustPostureLevel | Enforcement Mode | GovernanceEngine.verify_action() verdict |
|------|------------------------|------------------|------------------------------------------|
| 0    | PSEUDO                 | SHADOW           | Logs verdict; never blocks               |
| 1    | TOOL                   | SHADOW           | Logs verdict; never blocks               |
| 2    | SUPERVISED             | ENFORCE          | HITL_REQUIRED above size; blocks on REJECT |
| 3    | DELEGATING             | ENFORCE          | auto_approved within envelope; blocks outside |

SHADOW mode is the correct primitive for Rungs 0 and 1: the engine accumulates verdicts and calibrates envelope parameters without halting the paper run. A paper run halted by ENFORCE mode at Rung 0/1 would contaminate the performance record. SHADOW mode does not expose live capital.

### 8.2 Verdict Levels (Rung 2+)

| Verdict         | Meaning                        | Action |
|-----------------|--------------------------------|--------|
| `auto_approved` | Within envelope, no flags      | Execute |
| `flagged`       | Within envelope, anomaly noted | Execute; log warning |
| `held`          | HITL_REQUIRED by envelope rule | Route to human; block until approved |
| `blocked`       | Hard limit violated            | Reject; log CRITICAL |

### 8.3 ConstraintEnvelopeConfig — Rung 3 Crypto Intraday (Reference)

```python
# doc-sweep: design-spec — no implementing code exists yet on main
ConstraintEnvelopeConfig(
    role_path="D1-R1/D2/intraday",
    max_trade_size_pct_nav=0.02,          # 2% NAV hard ceiling
    daily_trade_count_limit=50,
    daily_loss_halt_pct=0.03,             # 3% crypto daily halt
    permitted_strategies=["momentum-crypto", "mean-reversion-crypto"],
    permitted_venues=["binance", "coinbase"],
    hitl_required_above_usd=10_000,
    requires_approval_above_usd=0,        # Rung 2 only; Rung 3 = auto within envelope
    enforcement_mode="ENFORCE",
    posture=TrustPostureLevel.DELEGATING,
)
```

### 8.4 Monotonic Tightening Invariant

Envelopes may only be narrowed by the system automatically. Any widening requires:

1. An explicit human action (not LLM-initiated)
2. A new signed envelope (`sign_envelope(env, priv, signed_by)`, Ed25519)
3. The signed envelope committed to `main` before the GovernanceEngine applies it
4. 90-day expiry on the signature; expired signed envelopes are rejected fail-closed

`RoleEnvelope.validate_tightening()` checks all 7 envelope dimensions. A None value in a child envelope for a dimension that the parent constrains is treated as a VIOLATION (widening-by-omission attack is blocked).

### 8.5 Frozen GovernanceContext

LLM agents receive `engine.get_context()` → `GovernanceContext(frozen=True)`. They never receive the engine object itself. A frozen context prevents the LLM from calling `engine.widen_envelope()`, `engine.resume_plan()`, or any state-modifying method. The LLM can read its clearance level and current state; it cannot change either.

### 8.6 NaN/Inf Protection

All numeric values in GovernanceContext (NAV, position sizes, Sharpe estimates, drawdown levels) are validated via `math.isfinite()` before use in sizing calculations. A NaN or Inf value from a data source causes a `held` verdict and triggers a `flagged` audit event. This prevents confused-deputy sizing attacks where a corrupted feed causes a strategy to size infinitely or to zero.

---

## §9 D/T/R Clearance Hierarchy

### 9.1 Desk Org Chart

```
D1-R1  (Desk/Founder — top of D/T/R tree)
├── D2  (Crypto desk)
├── D3  (FX desk)
├── D4  (Equities/ETF desk)
├── D5  (Meta-allocator — cross-desk coordination)
├── D6  (Risk engine — cross-desk enforcement)
└── D7  (Compliance/surveillance)
```

The GovernanceEngine walks the D/T/R tree from the action-requesting agent to the root. The most restrictive envelope wins. An agent operating under D2 cannot exceed the D1-R1 envelope even if the D2 envelope would allow it.

### 9.2 Agent Clearance Levels

No agent has end-to-end clearance. Clearance is scoped to the narrowest domain required:

| Agent | Clearance Scope | POSTURE_CEILING |
|-------|-----------------|-----------------|
| market-data-agent | Read market data only; no trade proposals | TOOL |
| signal-generator | Propose signals; no execution | TOOL |
| meta-allocator | Allocate across desks; no direct execution | SUPERVISED |
| risk-engine | Validate and veto; no initiation | SUPERVISED |
| execution-adapter | Execute approved orders only; no sizing | DELEGATING |

No single agent spans signal generation, allocation, risk, and execution. The GovernanceEngine enforces this at action-verify time by checking the requesting agent's declared `role_path` against the action's required clearance.

---

## §10 C9 Regulatory Shape

**Named constraint: C9 (still-binding per 00-decisions-ratified.md)**

### 10.1 CFTC Reg-166.3 Supervisory Requirement

CFTC Regulation 166.3 (Diligent Supervision) applies to AI autonomous trading systems. Compliance requires:

- A **designated supervisory contact**: a named human responsible for system supervision; contact details documented in `workspaces/trade-maxxin/02-plans/regulatory-contacts.toml`
- **Documented supervisory procedures**: written procedures for monitoring, reviewing, and overriding the system; stored in the same file
- **Supervisory review frequency**: at minimum weekly review of audit logs at Rung 2; daily review at Rung 3

### 10.2 Autonomy Level as First-Class PACT Configuration

Every trade decision is tagged with the autonomy rung at execution time. The tag is written to the `TieredAuditDispatcher` record as `autonomy_rung: int` alongside the GovernanceEngine verdict. This satisfies the regulatory requirement that autonomy level be queryable at any point in time.

Rung transitions are versioned PACT events. The transition record contains: prior rung, new rung, timestamp, signing key fingerprint, gate manifest reference, and the human actor who authorized the transition (or automated demotion trigger).

### 10.3 Audit Retention

All audit records produced by `TieredAuditDispatcher` are retained for 7 years (5-year regulatory minimum across US/SG/EU plus 2-year safety margin). This includes SHADOW-mode records from Rungs 0 and 1 — a paper trade that was audited in SHADOW mode is retained on the same schedule as a live trade.

---

## Out of scope

- Rung 4 (Fund/RIA) — regulatory and legal prerequisites not yet satisfied; this section will be authored after Rung 3 is sustained for ≥12 months
- Multi-operator coordination — single-operator mode is active; multi-operator substrate is deactivated per 00-decisions-ratified.md
- FX, equities, and ETF desk-specific envelope parameters — covered in their respective strategy specs; this spec defines the ladder mechanics that apply to all desks

---

## §11 Change log

- 2026-06-25: Initial spec authored from 00-scoping.md, 00-decisions-ratified.md, 07-risk-autonomy-safety.md, 05-pact-governance.md, 08-regulatory-compliance.md. Canonical drawdown thresholds reconciled; C5-SHARPE-CI, C5-OVERRIDE-QUALITY, C5-PRECOMMIT, C5-DRAWDOWN, D-RT1 named and specified.
