# Governance & Compliance — Audit Trail, RBAC, Fund Path

**Domain:** governance, compliance-as-data, RBAC, autonomy-ladder enforcement, trade surveillance,
investor reporting, and the graduated regulatory path from own capital to fund.
**Authority:** `01-analysis/00-scoping.md` (LOCKED D1–D4) + `02-plans/00-decisions-ratified.md`
(D-RT1..4, C5, C9, all still-binding red-team constraints).
**Substrate:** Kailash PACT (mandatory — custom RBAC/authz BLOCKED per `rules/framework-first.md`).
**Sibling specs:** `01-data-spine.md` (point-in-time store, long-horizon retention); `04-agent-desk.md`
(Kaizen agent architecture); `02-instrument-execution.md` (execution adapters that the gate fronts).

This spec describes WHAT the governance layer is and does. Plans, todos, and regulatory-change
monitoring belong in `workspaces/trade-maxxin/`; this spec is the domain truth for contracts,
data shapes, numeric limits, error taxonomy, and testable invariants.

---

## 1. Foundational Design Principle: Compliance-as-Data

Every governance obligation is a **first-class queryable data record**, derived from the same
operational stores the trading engines use. There is no separate "compliance copy" of any data.

Five load-bearing properties — derived from `01-research/08-regulatory-compliance.md §8` and
encoded as testable invariants:

1. **Every decision is a persisted, queryable record.** "Why did the system buy instrument X at
   time T?" must be answerable in seconds from the data layer alone.
2. **Compliance state is derived from the same data as operations.** Position limits check against
   live DataFlow position rows. Autonomy level is a PACT-managed configuration queried at each
   decision node. No shadow database.
3. **Regulatory transitions are version-controlled.** Rung advancements, investor onboardings,
   rule changes — each is a signed PACT governance event, queryable at any historical point.
4. **Surveillance is embedded in execution, not post-trade.** Pre-trade checks run in-line in
   the PACT gate and cannot be bypassed. A blocked order generates a compliance anchor before
   the execution adapter is ever called.
5. **Reports are generated programmatically from source data.** Manual spreadsheet assembly is
   BLOCKED as a compliance-grade process.

---

## 2. The Deterministic Gate — `GovernanceEngine.verify_action()`

**The single most load-bearing architectural fact:** the fail-closed gate between every
`OrderIntent` and every execution adapter is `GovernanceEngine.verify_action()`. This call
simultaneously *decides* the verdict AND *emits an immutable audit anchor*. Gate and audit
record are the same object; they cannot drift.

**Gate contract:** every `OrderIntent` produced by any desk agent (meta-allocator, swing agent,
intraday strategy) MUST traverse `verify_action()` before the execution adapter is invoked. No
bypass path exists; no agent receives the `GovernanceEngine` directly.

**Verdict taxonomy** (maps 1:1 to risk-gate outcomes from `02-framework-mapping/05-pact-governance.md §2`):

| PACT verdict | Execution behavior | Regulatory meaning |
|---|---|---|
| `auto_approved` | proceeds to adapter | within-envelope autonomous order |
| `flagged` | proceeds; warning anchored | anomaly logged; may trigger post-trade review |
| `held` | `GovernanceHeldError` raised; routed to Nexus HITL | human decision required |
| `blocked` | `GovernanceBlockedError` raised; not sent | hard limit or manipulation pattern hit |

**NaN/Inf invariant (C-TESTABLE-1):** `context["cost"]` and all numeric fields passed to
`verify_action()` are validated with `math.isfinite()`. A `float('nan')` in the cost field
would silently bypass every financial comparison; PACT rejects it with a typed error before
evaluation. Tests MUST verify that a NaN-cost `OrderIntent` produces a typed rejection, not a
silent `auto_approved`.

**Frozen-context invariant (C-TESTABLE-2):** LLM desk agents receive `engine.get_context(...)`
→ `GovernanceContext(frozen=True)`, never the `GovernanceEngine` itself. Any attempt by an agent
to modify its own posture or envelope (`ctx.posture = AUTONOMOUS`) raises `FrozenInstanceError`.
Tests MUST verify that a frozen context raises on any mutation attempt.

---

## 3. The Graduated Autonomy Ladder (C5 — NAMED, TESTABLE)

**Ratified binding (D4 + D-RT1):** the autonomy ladder advances on forward live-paper performance
only, never on backtest. A model-version upgrade restarts the post-cutoff clock. This spec codifies
the PACT expression of the ladder.

Each rung is a combination of `TrustPostureLevel` + `ConstraintEnvelopeConfig` + `EnforcementMode`:

| Rung | Name | PACT posture | Enforcement mode | Order flow |
|---|---|---|---|---|
| 0 | Backtest | `PSEUDO` / `TOOL` | `SHADOW` | gate runs and logs, never blocks |
| 1 | Paper (live data) | `SUPERVISED` | `SHADOW` → `ENFORCE` at transition | gate runs; no blocking pending transition |
| 2 | HITL live capital | `SUPERVISED` | `ENFORCE` | every order `held`; `requires_approval_above_usd ≈ 0` |
| 3 | Bounded autonomy | `DELEGATING` | `ENFORCE` | auto-execute within envelope; outside → `held` |
| 4 | Fund / RIA | `DELEGATING` / `AUTONOMOUS` per strategy | `ENFORCE` | as Rung 3 + full per-tenant compliance |

**Rung-advancement gate (C5 — TESTABLE):** Advancing from any rung to the next requires an explicit
human authorization event: a `sign_envelope(env, private_key, signed_by=<founder_address>)`
Ed25519 signature with a 90-day expiry, stored as a PACT governance anchor. The system CANNOT
self-advance. Tests MUST verify: (a) a rung-3 envelope is rejected if the signature is absent or
expired; (b) a Rung-1 → Rung-3 skip (bypassing Rung 2) raises a typed error.

**`SHADOW` mode discipline:** In Rungs 0 and 1, `EnforcementMode.SHADOW` runs the full gate logic
and emits all audit anchors but never raises `GovernanceBlockedError`. This produces the calibration
data for envelope sizing (how often would live limits have bound?) without halting paper runs.
`DISABLED` mode requires an env-var guard (`PACT_ALLOW_DISABLED_MODE=true`) and MUST NOT be used
in any trading run, paper or live.

**Monotonic-tightening invariant (C-TESTABLE-3):** Envelopes can auto-tighten (e.g., drawdown
response). They cannot auto-widen. `RoleEnvelope.validate_tightening(parent, child)` raises
`MonotonicTighteningError` if `child` is wider on any of the 7 checked dimensions (financial limits,
clearance, operational actions, max delegation depth, temporal hours/blackouts, data-access paths,
communication channels). Tests MUST verify that a drawdown-response envelope narrowing passes
validation and that any attempted widening raises.

---

## 4. Bounded-Autonomy Envelope — Rung-3 Numeric Limits

The operating envelope at Rung 3 is the human's trust expression, expressed as a
`ConstraintEnvelopeConfig`. Mandatory fields and limits:

**Financial constraints (`FinancialConstraintConfig`):**
- `max_spend_usd`: 1% of NAV per trade (initial; human may sign a wider envelope)
- `requires_approval_above_usd`: 0.5% of NAV → triggers `held` verdict
- All values stored as USD-denominated floats; NaN/Inf rejected at gate (C-TESTABLE-1)

**Operational constraints (`OperationalConstraintConfig`):**
- `allowed_actions`: `["read", "analyze", "propose", "submit_order"]`
- `blocked_actions`: `["widen_envelope", "approve_own_order"]` — structurally forbidden, not
  convention
- `max_actions_per_day`: 20 per strategy role (intraday crypto); configurable per strategy

**Leverage / stress-correlation constraint (D-RT3 — TESTABLE):** The stress-correlation
pre-trade gate (size so ρ≈0.9-across-everything keeps 1-day loss inside the daily circuit
breaker) runs as a classical ML computation whose numeric result flows into
`context["stress_loss_usd"]`; the PACT gate enforces the limit. A trade that would breach the
stress-correlation cap produces a `blocked` verdict. Tests MUST verify that an order exceeding
the stress cap is blocked, not flagged.

**Venue-native bracket/stop invariant (D-RT3 — TESTABLE):** Every leveraged position MUST
carry a venue-native bracket/stop order submitted as part of the same execution unit. The
execution adapter enforces this; the PACT gate checks for `has_bracket_stop: true` in the
`OrderIntent` context for any leveraged instrument. Missing bracket/stop on a leveraged order
→ `blocked` verdict. Tests MUST verify this path.

**Quarter-Kelly size cap (D-RT3):** Kelly fraction computation is a classical ML output;
the resulting `max_size_pct_nav` flows into the PACT envelope at strategy-setup time and is
re-validated at each order. The current live-track-record length acts as a cap multiplier: no
strategy earns more than `0.25 × kelly_fraction × (live_months / 12)` until 12 months of
live-paper track record. Configuration is a PACT-managed signed envelope field.

---

## 5. CFTC Regulation 166.3 Minimums (C9 — NAMED, TESTABLE)

**Binding constraint (C9):** Own-account bounded autonomy (Rung 3) MUST NOT be activated without
the following documented minimums in place, even with zero external investors. Activation before
satisfying C9 is an envelope-advancement failure.

**C9-1: Named supervisor of record.** A human role address in the desk's D/T/R org chart
(`D1-R1` — the founder role) is designated the "automated system supervisor" and bound to the
human's Nexus authenticated identity. This mapping MUST be recorded as a PACT governance anchor
before Rung 3 is activated. Test: verify that Rung-3 envelope signing requires `signed_by` to
resolve to a role with supervisor designation.

**C9-2: Written automated-system procedures.** A versioned document describing the system's
trading logic, risk parameters, and oversight mechanisms is stored in DataFlow as an immutable,
timestamped record. Version and hash are referenced in the Rung-3 envelope. Test: verify that
Rung-3 envelope activation fails if the `procedures_doc_hash` field is absent or references a
document not found in the DataFlow store.

**C9-3: Pre-deployment testing documentation.** Every strategy promoted to Rung 3 MUST have a
PACT governance anchor referencing its leakage-free validation results (pointing to the
validation pipeline in `specs/06a-validation-pipeline.md`). The anchor carries the
`live_paper_start_date`, the `model_version`, and the forward-performance metric. Test: verify
that a strategy without a promotion anchor is blocked from Rung-3 execution.

**C9-4: Explainability — "why did the system trade X at T?"** Every trade decision at Rung 3
MUST produce a `decision_rationale` field in the audit anchor, populated from the desk agent's
reasoning output (the thesis + signal values). The PACT gate rejects an `OrderIntent` that
carries no `decision_rationale`. Test: verify that a `submit_order` action with an empty or
absent `decision_rationale` in `context` produces a `blocked` verdict.

---

## 6. The Immutable Audit Trail — `AuditChain`

**Regulatory basis:** SEC (audit trail completeness, 2026 examination priorities), CFTC
(Reg 166.3 supervisory records, December 2024 explainability advisory), MAS (SFA 04-N02
record-keeping). All three converge on the same requirement. Reference:
`01-research/08-regulatory-compliance.md §5.1` and `§13 Decision 2`.

**Implementation:** `AuditChain(chain_id="trade-maxxin-governance")` wired into the
`GovernanceEngine`. Every call to `verify_action()`, `grant_clearance()`, `set_role_envelope()`,
`suspend_plan()`, and `create_bridge()` emits an `AuditAnchor` automatically. There is no
opt-in; audit is the default.

**Anchor schema (per anchor):**
- `anchor_id`: UUID
- `sequence`: strictly monotonic integer
- `content_hash`: SHA-256 of the anchor content
- `previous_hash`: SHA-256 of the prior anchor (the chain link)
- `is_sealed`: bool
- `metadata`: dict carrying the trade-decision fields (see §6.1 below)

**Tamper-evidence check:** `chain.verify_chain_integrity()` returns `(True, [])` if the chain
is intact, or `(False, ["Anchor N: content hash mismatch"])` if any anchor has been tampered.
This check MUST run on startup and as part of the daily surveillance sweep.

### 6.1 Required Audit Fields Per Trade Decision

Every `submit_order` anchor's `metadata` MUST contain all eight fields required by regulators
(`01-research/08-regulatory-compliance.md §5.1`):

| Field | Source | Regulatory anchor |
|---|---|---|
| `triggering_input` | market data state + signal values at `as_of` (DataFlow ref) | SEC audit trail |
| `decision_rationale` | desk agent thesis + confidence (Kaizen output) | CFTC explainability |
| `classical_signals` | ML-layer outputs (momentum, mean-reversion, risk metrics) | CFTC audit |
| `proposed_action` | instrument, side, size, conditions (from `OrderIntent`) | SEC/CFTC |
| `approval_event` | HITL anchor ref or bounded-auth envelope hash | SEC human oversight |
| `execution_confirmation` | order ID, fill price, timestamp, venue (post-fill anchor) | all three |
| `post_trade_attribution` | P&L contribution, risk contribution, strategy tag | investor reporting |
| `override_rationale` | present only if verdict was `flagged`/`held` then modified | all three |

Missing any of these fields in the anchor metadata is a gate violation. Tests MUST verify that
an `OrderIntent` missing `decision_rationale` or `triggering_input` in context is blocked.

### 6.2 Tiered Durability

PACT's `TieredAuditDispatcher` routes anchors by verdict severity:
- `auto_approved` → in-memory sink (fast path; flushed to DataFlow on close)
- `flagged` / `held` → SQLite-backed durable sink
- `blocked` → replicated sink backed by DataFlow long-horizon store (highest durability)

`blocked` anchors are what regulators ask about during examinations. They receive the most
durable storage tier.

### 6.3 Retention — PACT Chain + DataFlow Warehouse

PACT's `AuditChain` is bounded (`max_anchors=10_000` default). Long-horizon retention (7 years,
per `01-research/08-regulatory-compliance.md §10`) is DataFlow's responsibility. The N4
`TieredAuditDispatcher`'s `blocked_sink` and `held_sink` MUST be backed by DataFlow append-only
tables. The PACT chain provides tamper-evidence and the live working set; DataFlow provides the
7-year queryable warehouse. These are complementary, not redundant.

**Retention requirement:** minimum 7 years queryable (5-year regulatory floor + 2-year
dispute buffer). Archived data MUST be query-accessible, not write-once-read-never. Deletion
is controlled (GDPR right-to-erasure is balanced against financial record retention; GDPR has
a carve-out for regulatory obligations).

---

## 7. RBAC via D/T/R Addressing

Custom RBAC is BLOCKED. All role-based access control flows through PACT's positional D/T/R
(Department/Team/Role) org chart.

**Desk org chart (initial — single operator):**

```
D1-R1                       Desk, Chief / Founder role (signed autonomy-widening authority)
├── D1-R1-D2-R1             Crypto engine
│   └── D1-R1-D2-R1-T1-R1  Intraday crypto strategy
├── D1-R1-D3-R1             FX engine
├── D1-R1-D4-R1             Equities / ETF engine
├── D1-R1-D5-R1             Meta-allocator
├── D1-R1-D6-R1             Risk engine (deterministic, not a Kaizen agent)
└── D1-R1-D7-R1             Compliance / surveillance role (AML Officer binding)
```

At fund stage, each managed account / fund cell receives its own role subtree with its own
envelope; an agent acting for tenant A structurally cannot act on tenant B's capital.

**Accountability chain:** `Address("D1-R1-D2-R1-T1-R1").accountability_chain` returns
`[D1-R1, D1-R1-D2-R1, D1-R1-D2-R1-T1-R1]` — the literal chain of accountable parties. This
is the mechanistic answer to the CFTC's "designated supervisory contact" requirement (C9-1) and
the SEC's "human oversight documentation" examination focus. The chain is derivable from any
audit anchor's `role_address` field.

**Strong-separation invariant (D2 — TESTABLE):** sibling engine roles (D2, D3, D4) are not
prefix-related. The 5-step PACT containment check structurally prevents the crypto engine role
from accessing FX engine knowledge without an explicit `KnowledgeSharePolicy` or `PactBridge`.
Tests MUST verify that a role action from D2's subtree is denied access to D3's knowledge items.

**Role ↔ named-human binding:** D/T/R gives positional accountability, not human identity.
Nexus auth (login/JWT/session) binds the current authenticated human to the role they hold.
PACT + Nexus compose; neither hand-rolls the other's domain.

---

## 8. Knowledge Clearance and the MNPI Information Barrier

**Regulatory basis:** insider trading risk (`01-research/08-regulatory-compliance.md §11`);
the post-Rung-3 front-running risk when managing external capital.

**POSTURE_CEILING coupling (TESTABLE):** Effective clearance = `min(role.max_clearance,
POSTURE_CEILING[posture])`. A paper-trading agent (Rung 0/1) is capped at `CONFIDENTIAL`
regardless of its standing clearance. The canonical ceiling map:
`PSEUDO→PUBLIC, TOOL→RESTRICTED, SUPERVISED→CONFIDENTIAL, DELEGATING→SECRET,
AUTONOMOUS→TOP_SECRET`. Tests MUST verify that a `SUPERVISED`-posture agent cannot access a
`SECRET`-classified knowledge item even if its role's max clearance is `SECRET`.

**MNPI barrier (TESTABLE):** A flagged MNPI feed is classified as a `KnowledgeItem` with a
high `ConfidentialityLevel` and a dedicated compartment (e.g. `frozenset({"mnpi-issuer-X"})`).
Strategy agent roles deliberately do NOT hold that compartment; the 5-step access enforcement
denies them at step 3 and anchors the denial. An agent that has been denied MNPI access for an
instrument MUST NOT be permitted to submit an order in that instrument for `T_blackout` hours
(configurable; default 24h). The trading block is enforced by the PACT gate via a plan-level
suspension (N3). Tests MUST verify: (a) MNPI-compartment denial anchors correctly; (b) a
subsequent `submit_order` for the barriered instrument is blocked during the blackout window.

**Pre-retrieval filter (N1):** For LLM desk agents whose RAG pipeline may surface MNPI
documents, `KnowledgeFilter.filter_before_retrieval()` runs before any document is returned
to the agent. The filter decision is logged. This prevents the agent from "seeing" the MNPI
content even before the order-submission gate would block the trade.

---

## 9. Trade Surveillance Hooks (C-TESTABLE-4)

**Regulatory basis:** SEC/CFTC manipulation-pattern detection requirements;
`01-research/08-regulatory-compliance.md §5.4` and §11.

**Architecture:** the ML layer computes detection scores; PACT enforces the resulting verdicts
and logs every check. The ML computation is NOT embedded in PACT; the PACT gate is NOT
embedded in the ML layer. Classical pattern detection is the ML layer's job
(`02-framework-mapping/05-pact-governance.md §8 gap 3`).

**Detection targets (pre-trade, in-line):** spoofing / layering, momentum ignition, wash
trading, marking the close. Each produces a score flowing into `context` on `verify_action()`.
A score above the relevant threshold produces a `blocked` or `held` verdict — not a post-trade
flag. This satisfies principle 4 of compliance-as-data (§1): surveillance is embedded in
execution and cannot be bypassed.

**Post-trade surveillance sweep:** a daily scheduled workflow (Core SDK) runs detection
across the prior day's trade population in DataFlow. Findings produce PACT compliance anchors
and, if critical severity, N5 `ObservationSink` escalations routed to Nexus HITL.

**Surveillance audit trail:** every surveillance run, every alert generated, every human
disposition of an alert is anchored in the PACT chain. The audit trail of surveillance
activity is itself a regulatory deliverable.

**C-TESTABLE-4:** Tests MUST verify: (a) an `OrderIntent` whose context carries a
`wash_trade_score` above threshold produces a `blocked` verdict; (b) the blocking anchor
is emitted before the execution adapter is invoked; (c) a `critical` N5 observation is
emitted for the blocked verdict.

---

## 10. MCP Tool Governance — "Discuss With the Desk"

The Nexus MCP surface (the "discuss with me" channel from `00-scoping.md`) is governed by
`McpGovernanceEnforcer`. Default-deny policy: any MCP tool not explicitly registered in
`McpGovernanceConfig.tool_policies` is BLOCKED.

**Registered MCP tools (initial):**
- `query_positions`: read-only; `max_cost=0.1`; `rate_limit=60/min`
- `query_audit_trail`: read-only; requires `CONFIDENTIAL` clearance
- `propose_trade`: max_cost=1.0; `denied_args={"bypass_risk_gate", "force"}`
- `submit_order` is **NOT registered** → blocked on the MCP surface (execution requires the
  full `GovernanceEngine` gate)

**MCP audit trail:** `McpAuditTrail` (bounded `deque(maxlen=10_000)`) logs every MCP tool
call with agent, tool, decision, and cost. Queryable by `get_by_decision("blocked")`.

---

## 11. Regulatory Path — Own Capital to Fund

### 11.1 Current State (Rung A/B — Single Operator, Own Capital)

**US:** No Investment Adviser registration required. No CPO/CTA registration (own-account
futures/FX). FinCEN AML rule delayed to 2028 — data model MUST be built now. Monitor Form
13H large-trader thresholds.

**Singapore (primary jurisdiction — Terrene Foundation):** No CMS fund management licence
required for own capital. EFM (Exempt Fund Manager / Single Family Office) status applies.
DPT service provider licence NOT required (trading through licensed PSA exchanges). AML/CFT
compliance required under MAS Notice SFA 04-N02.

**Architecture obligation regardless of current rung:** the audit trail, envelope, and
governance event log MUST exist from day one. The per-tenant DataFlow schema and PACT role
subtrees MUST be designed for multi-tenant fund use even while running single-tenant.

### 11.2 Fund Path (Rung C/D — External Investors)

**Singapore path (recommended — Terrene Foundation domicile):** CMS licence (Licensed Fund
Management Company, LFMC) — the only path for managing external capital post August 2024
(RFMC regime repealed). Timeline: 6–12 months. Requirements: minimum S$1,000,000 base
capital; minimum 2 full-time Singapore-based individuals; CEO 10-year experience (retail).
VCC (Variable Capital Company) structure for the fund vehicle; eligible for 13O/13U tax
incentives (S$20M / S$50M AUM minimums, January 2025 updates).

**US parallel path:** Exempt Reporting Adviser (ERA) when advising only private funds with
US AUM under $150M. Form ADV filing within 60 days of crossing $25M AUM. Full SEC-registered
RIA at $150M+ AUM in private funds.

**Architecture must be fund-ready before the first investor:** NAV calculation, performance
attribution, KYC/AML data model, custody reconciliation, and investor-grade reporting are
non-retrofittable. The data model MUST be complete before the CMS licence application.

### 11.3 KYC / AML Data Architecture

**DataFlow schema (investor onboarding — required at first external investor):**
- Investor identity: verified identity documents, entity structure, beneficial ownership
- Source of funds documentation (versioned records; each re-verification creates a new row)
- PEP screening results (OFAC, UN, EU sanctions lists) with screening timestamp and version
- AML risk classification: `low` / `medium` / `high`; classification event is PACT-anchored
- Ongoing monitoring: annual re-verification anchored in PACT with the role that performed it

**Access control:** KYC / PII data is classified `SECRET` (minimum) with a dedicated
`kyc-investor` compartment. Only roles holding that compartment may read. Every read is
anchored. This is the PACT realization of `01-research/08-regulatory-compliance.md §6.2`.

### 11.4 Investor-Grade Reporting

**Generated programmatically from DataFlow + PACT audit chain.** Never assembled manually.

Required outputs (fund path):
- **NAV:** daily or weekly; methodology documented and version-controlled
- **Performance attribution:** P&L decomposed by strategy, asset class, horizon, and
  LLM-layer vs. classical-layer contribution (the `post_trade_attribution` audit field, §6.1)
- **Risk reporting:** VaR, max drawdown, Sharpe/Sortino by strategy and portfolio-wide,
  gross/net exposure
- **Position transparency:** per-investor holdings, concentration limits, exposure by
  asset class
- **Fee calculations:** management + performance fee with audit-anchored trail
- **Surveillance report:** all surveillance runs, alerts, and human dispositions (§9)

### 11.5 Custody and Reconciliation

**Requirement (MiCA, SEC, MAS):** investor assets segregated from manager assets at account
level; held at regulated custodian; no co-mingling.

**DataFlow reconciliation:** a daily scheduled workflow compares custodian statements against
DataFlow position ledger. Any discrepancy triggers a PACT compliance anchor at `critical`
severity and an N5 escalation to Nexus HITL. The reconciliation run itself is anchored.

---

## 12. Regulatory-Filing Data Requirements

The following regulatory obligations are deferred (no external investors yet), but the data
model MUST support them from the current schema:

| Obligation | Trigger | Data requirement |
|---|---|---|
| Form 13H (Large Trader) | ≥2M shares or $20M single day in NMS securities | daily trade aggregation in DataFlow; monitor thresholds |
| Form PF | ≥$1.5B hedge fund AUM | fund exposures, leverage, liquidity — DataFlow schema must carry |
| Form 13F | ≥$100M 13(f) securities | daily position store (already in DataFlow) |
| SAR filing | Suspicious transaction ≥$5,000 | PACT surveillance anchor + Nexus HITL hook; manual filing acceptable initially |
| MAS fund reporting | CMS licence | NAV + position data from DataFlow; PACT governance event log |
| CLARITY Act CPO trigger | If passed: treasury company holding digital commodity in a pool | monitor; entity-structure review if passed |

---

## 13. Error Taxonomy

All governance errors are typed, never silent:

| Error class | Trigger | Behavior |
|---|---|---|
| `GovernanceBlockedError` | `blocked` verdict | order not sent; anchor emitted; N5 critical observation |
| `GovernanceHeldError` | `held` verdict | order queued for HITL; anchor emitted; Nexus notification |
| `MonotonicTighteningError` | attempted envelope widening by non-human path | raised before any state change |
| `FrozenInstanceError` | agent attempts to mutate `GovernanceContext` | raised immediately |
| `EnvelopeVerificationError` | missing/expired signed envelope at rung advancement | Rung 3 activation blocked |
| Typed NaN/Inf rejection | `context["cost"]` or numeric field is not `math.isfinite()` | `blocked` verdict with typed error |
| Missing audit field | `decision_rationale`, `triggering_input`, or other required field absent | `blocked` verdict |

**No bare `except: pass` on governance errors.** Silent swallowing of any error in §13 is
BLOCKED per `rules/zero-tolerance.md` Rule 3.

---

## 14. C-Constraint Summary (All Named, Testable)

| Constraint | Named section | Test anchor |
|---|---|---|
| C3: framework import-verification sweep — GO/NO-GO first shard | `rules/framework-first.md`; PACT import verified before any other shard | `pip install kailash-pact`; import `GovernanceEngine`, `AuditChain`, `TrustPostureLevel` |
| C5: CI-aware pre-committed autonomy-ladder gates | §3, §3 Rung-advancement gate | test: Rung-3 activation blocked without signed envelope + C9 anchors |
| C6: counterparty / key-API / dead-man's-switch | §11.5 custody reconciliation; §9 surveillance sweep | daily reconciliation workflow; escalation chain to Nexus HITL |
| C8: hot-store seam — DataFlow is the ONLY as-of source | referenced spec `01-data-spine.md §1`; all audit anchors carry DataFlow snapshot ref | test: no direct DB query in governance layer; all reads via DataFlow API |
| C9: CFTC Reg-166.3 minimums before Rung 3 | §5 (C9-1 through C9-4) | four distinct test assertions in §5 |
| C10: deep-memory beliefs evidence-tagged + scheduled audit | desk agent reasoning captured in `decision_rationale` anchor field; scheduled post-trade attribution sweep | test: every `submit_order` anchor carries `decision_rationale`; scheduled sweep fires daily |
| D-RT3: stress-correlation cap as binding pre-trade gate | §4 leverage / stress-correlation constraint | test: order exceeding stress cap → `blocked` verdict |
| D-RT3: venue-native bracket/stop on every leveraged position | §4 bracket/stop invariant | test: leveraged `OrderIntent` without `has_bracket_stop: true` → `blocked` verdict |

---

*This file describes WHAT the governance and compliance domain is and does. For HOW it is
being built, see `workspaces/trade-maxxin/02-plans/`. This spec stays updated to reflect
shipped behavior only; gaps belong in todos, not inline here (per `rules/spec-accuracy.md`).*
