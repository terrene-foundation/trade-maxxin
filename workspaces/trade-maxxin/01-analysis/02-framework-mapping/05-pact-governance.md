# Framework Mapping 05 — PACT: Governance / Autonomy / Compliance Layer

**Date:** 2026-06-25 | **Status:** Complete | **Framework:** Kailash PACT (`pip install kailash-pact`)
**Maps:** the graduated-autonomy LADDER as trust envelopes + posture ceilings, RBAC for multi-tenant + fund
roles, the IMMUTABLE AUDIT TRAIL of every agent decision and trade, compliance-as-data, trade-surveillance hooks,
and the hard deterministic gate between agent decision and execution — onto Kailash PACT.
**Authority:** grounded in `00-scoping.md` (LOCKED D1–D4), `01-research/07-risk-autonomy-safety.md`,
`01-research/08-regulatory-compliance.md`. Every PACT API citation is grounded in `.claude/skills/29-pact/`
(source files cited inline) — no phantom citations per `rules/spec-accuracy.md`.

---

## 0. The one rule that governs this layer, and the Nexus/PACT split

The **Framework-First** directive (`CLAUDE.md` §1, `rules/framework-first.md`) is absolute: governance, RBAC, policy,
access control, envelopes, audit → **PACT**. **Custom RBAC, hand-rolled authorization, a bespoke audit-log table, or a
DIY "autonomy level" config object is BLOCKED.** The compliance research (`08 §13` Decision 2) reaches the same
conclusion independently: *"The PACT coordination-log pattern (append-only JSONL, cryptographically chained, signed
records) is the correct primitive. This must be the single source of truth for all decision audit — not application
logs, not database rows that can be updated."*

There is a clean division of labour with the Nexus mapping (`02-framework-mapping/04-nexus-api-ux.md`):

> **Nexus owns *authentication*** (who are you — login, sessions, JWT middleware).
> **PACT owns *authorization*** (what are you allowed to do — the autonomy ladder, RBAC-as-policy, the deterministic
> gate, knowledge clearance, audit). `rules/framework-first.md` § "Auth split" states this verbatim.

In trade-maxxin terms: Nexus authenticates the founder (and later, each LP/investor and each tenant). PACT decides
whether *this* agent, at *this* autonomy rung, may emit *this* `OrderIntent` — and records that decision immutably.

**The single most important architectural fact this mapping establishes:** the deterministic risk gate that
`07 §2.3` calls "The Gateway Pattern" and the immutable audit trail that `08 §5.1` calls a non-negotiable is **the
same object** — the PACT `GovernanceEngine`. One call, `engine.verify_action(...)`, both *decides* (PASS / FLAG /
HOLD / BLOCK) and *emits an audit anchor*. The gate and the record are not two systems to keep in sync; they are one
fail-closed, audit-by-default function.

---

## 1. The PACT surface used by this mapping (verified components)

All read from `.claude/skills/29-pact/`; source files cited so every claim grep-resolves against the SDK.

| PACT concept | API surface (verified) | trade-maxxin use | Source |
|---|---|---|---|
| Single decision entry point | `GovernanceEngine(org, …)`; `.verify_action(role, action, ctx)` | the deterministic gate between every `OrderIntent` and any execution adapter | `pact-governance-engine.md` (`engine.py`) |
| D/T/R addressing | `Address.parse("D1-R1-…")`; `accountability_chain`; `containment_unit` | every desk agent has a positional address; the accountability chain IS the regulator's "who is responsible" answer | `pact-dtr-addressing.md` (`addressing.py`) |
| Three-layer envelopes | `RoleEnvelope` ∩ `TaskEnvelope` → `ConstraintEnvelopeConfig` | the bounded-autonomy operating envelope; monotonic tightening = "limits can shrink automatically, only a human widens" | `pact-envelopes.md` (`envelopes.py`, `config.py`) |
| Posture ladder | `TrustPostureLevel` {PSEUDO, TOOL, SUPERVISED, DELEGATING, AUTONOMOUS} | the graduated-autonomy rungs (Rung 0→4) expressed as postures | `pact-envelopes.md`, `pact-access-enforcement.md` |
| 5-step access enforcement | `engine.check_access(role, item, posture)`; `ConfidentialityLevel`; compartments | the MNPI / information-barrier wall (`07 §8.5`); KYC-data access control (`08 §6.2`) | `pact-access-enforcement.md` (`access.py`) |
| Governed agent wrapper | `PactGovernedAgent(engine, role_address, posture)`; default-deny tools | wrap every Kaizen desk agent; the LLM gets a **frozen** context, never the engine | `pact-governed-agents.md` (`agent.py`) |
| Frozen governance context | `engine.get_context(role, posture)` → `GovernanceContext(frozen=True)` | anti-self-modification: an LLM agent cannot widen its own envelope | `pact-governed-agents.md` (`context.py`) |
| Tamper-evident audit chain | `AuditChain(chain_id)`; `.append(…)`; `.verify_chain_integrity()` | the immutable trade/decision ledger (`08 §5.1`); SHA-256 hash-chained | `pact-kaizen-integration.md` (`audit.py`) |
| Tiered audit durability | `TieredAuditDispatcher(auto_approved_sink, …, blocked_sink=replicated)` | BLOCKED verdicts (the regulator's interest) get the most durable storage | `pact-conformance-features.md` (N4, `audit.py`) |
| Monitoring observations | `ObservationSink` / `Observation` (`verdict`/`clearance_change`/…) | real-time surveillance-alert escalation feed to Nexus HITL | `pact-conformance-features.md` (N5, `observation.py`) |
| Pre-retrieval knowledge filter | `KnowledgeFilter.filter_before_retrieval(...)` → `FilterDecision` | the pre-gate that blocks an agent reading MNPI BEFORE it reaches the thesis layer | `pact-conformance-features.md` (N1, `knowledge.py`) |
| Plan re-entry / suspend | `engine.suspend_plan(...)`; `SuspensionTrigger.{BUDGET,TEMPORAL,POSTURE,ENVELOPE}` | drawdown circuit-breaker → suspend a strategy's plan; resume only on human/condition | `pact-conformance-features.md` (N3, `suspension.py`) |
| MCP tool governance | `McpGovernanceEnforcer(config)`; `McpToolPolicy`; `McpAuditTrail` | govern the "discuss with the desk" MCP tool surface (Nexus MCP channel) | `pact-mcp-governance.md` (`pact.mcp`) |
| Enforcement modes | `EnforcementMode.{ENFORCE,SHADOW,DISABLED}` | SHADOW the gate in paper-trading (calibrate envelopes), ENFORCE live | `pact-enforcement-modes.md` (`enforcement.py`) |
| Signed envelopes | `sign_envelope(env, priv, signed_by)`; `.verify(pub)` (Ed25519, 90-day expiry) | the human's envelope-widening action is cryptographically signed and dated | `pact-envelopes.md` (`envelopes.py`) |
| YAML org definition | `load_org_yaml("org.yaml")` → `LoadedOrg` | the desk's org chart (departments/teams/roles/envelopes) as versioned config | `pact-kaizen-integration.md` (`yaml_loader.py`) |

---

## 2. The deterministic gate: `verify_action()` IS the boundary between the LLM plane and execution

`07 §2.3` (the Gateway Pattern) and `07 §12` (the one-view diagram) demand a hard, non-bypassable, deterministic gate
that every `OrderIntent` traverses before any execution adapter. This is the load-bearing safety invariant of the whole
desk. PACT's `GovernanceEngine.verify_action()` is exactly that object. Per `pact-governance-engine.md`, its logic flow:

> 1. Compute effective envelope (with version hash for TOCTOU defense)
> 2. Evaluate action against envelope dimensions (operational, financial)
> 3. Multi-level verify: walk accountability chain, most restrictive wins
> 4. If `context["resource"]` is a `KnowledgeItem`, run `check_access()`
> 5. Combine verdicts (most restrictive wins)
> 6. Emit audit anchor

The verdict has exactly the four levels the risk research's pipeline needs (`pact-governance-engine.md`):
`verdict.level ∈ {"auto_approved", "flagged", "held", "blocked"}`. These map 1:1 onto the risk gate's
PASS / (PASS-with-warning) / HITL_REQUIRED / REJECT outcomes from `07 §2.3`:

| PACT verdict | `07` risk-gate outcome | Desk behavior |
|---|---|---|
| `auto_approved` | PASS | order proceeds to execution adapter (Rung 3 envelope-permitted) |
| `flagged` | PASS + warning logged | order proceeds; warning persisted; anomaly surfaced |
| `held` | HITL_REQUIRED | `GovernanceHeldError` raised, order NOT sent; routed to Nexus HITL channel |
| `blocked` | REJECT | `GovernanceBlockedError` raised, order NOT sent; rejection reason logged |

```python
# desk_risk_gate.py — the deterministic gate. NO custom RBAC, NO hand-rolled audit table.
from kailash.trust.pact.engine import GovernanceEngine
from kailash.trust.pact.config import TrustPostureLevel
from kailash.trust.pact.audit import AuditChain

# The audit chain IS the immutable ledger (08 §5.1). One object, both roles.
audit = AuditChain(chain_id="trade-maxxin-governance")
engine = GovernanceEngine(org_definition, audit_chain=audit, store_backend="sqlite",
                          store_url="/var/trade-maxxin/pact.db")

# Every OrderIntent — from the meta-allocator, a swing agent, anything — is gated here.
verdict = engine.verify_action(
    role_address="D1-R1-D2-R1-T1-R1",   # e.g. crypto-engine intraday strategy role
    action="submit_order",
    context={
        "cost": order.notional_usd,      # financial-dimension check (math.isfinite enforced)
        "task_id": strategy_plan_id,     # task-envelope narrowing for this strategy
        "posture": current_posture,      # the current autonomy rung
    },
)
# verdict.level decides; the audit anchor is ALREADY emitted (step 6). Gate and record are one.
```

**Two security invariants from the agent's own rules apply directly here and are load-bearing for a trading desk:**

1. **NaN/Inf validation (`rules/pact-governance.md` Rule 6; `pact-envelopes.md` § NaN/Inf Protection).** A `float('nan')`
   slipped into `context["cost"]` would bypass every financial comparison (`NaN < X` and `NaN > X` are both `False`),
   silently passing an unbounded order. PACT validates with `math.isfinite()` on all numeric context. For a desk where a
   malformed cost field is the difference between a $500 and a $5,000,000 order, this is not a nicety — it is the
   structural defense against a confused-deputy sizing attack. The `OrderIntent` schema's numeric fields MUST all flow
   through this validation; the desk MUST NOT add a parallel un-validated cost path.

2. **Frozen `GovernanceContext` (`rules/pact-governance.md` Rule 1; `pact-governed-agents.md`).** The LLM desk agents
   receive `engine.get_context(...)` → `GovernanceContext(frozen=True)`, **never the `GovernanceEngine` itself.** An LLM
   that could reach the engine could call `set_role_envelope()` to widen its own limits — the AI-trading nightmare. The
   frozen context closes that: `ctx.posture = AUTONOMOUS` raises `FrozenInstanceError`. This is the code-level expression
   of `07 §2.1`'s rule *"The LLM never calls an exchange API directly"* and *"LLM agents observe the [risk] state but
   cannot transition it upward."*

---

## 3. The graduated-autonomy ladder as posture + envelope + monotonic tightening

`07 §7` and `08 §5.5` define the locked ladder (D4): backtest/paper → HITL → bounded autonomy → fund/RIA. PACT
expresses each rung as a **`TrustPostureLevel`** (which sets a clearance/spend ceiling) combined with a
**`ConstraintEnvelopeConfig`** (the operating envelope), with **monotonic tightening** as the structural guarantee that
the human is the only party who can widen.

### 3.1 Rung → posture → envelope mapping

The PACT posture ladder (`pact-envelopes.md` § Default Envelopes by Posture) maps onto the autonomy rungs. Note the
canonical default `max_spend_usd` per posture — these are STARTING points the desk tightens per rung; they are not the
trade-maxxin limits (those come from `07 §4`, applied as the envelope below):

| trade-maxxin rung (`07 §7`) | PACT posture | What the agent may do unilaterally | Enforcement mode |
|---|---|---|---|
| Rung 0 — Backtest | `PSEUDO` / `TOOL` | propose `OrderIntent`s; execution simulated | `SHADOW` (gate runs, never blocks — calibrate envelopes) |
| Rung 1 — Paper (live data) | `SUPERVISED` | propose; HITL available not required | `SHADOW` → `ENFORCE` transition for the gate logic |
| Rung 2 — HITL (live capital) | `SUPERVISED` | propose; **every** order `held` for human | `ENFORCE`; envelope sets `requires_approval_above_usd` ≈ 0 |
| Rung 3 — Bounded autonomy | `DELEGATING` | auto-execute *within envelope*; outside → `held` | `ENFORCE`; envelope is the human's trust expression |
| Rung 4 — Fund / RIA | `DELEGATING`/`AUTONOMOUS` per strategy | as Rung 3 + full compliance layer active | `ENFORCE`; per-tenant envelopes |

**Why `SHADOW` mode is the right Rung-0/1 primitive** (`pact-enforcement-modes.md`): in `SHADOW` the gate *runs and
logs every verdict* but *never blocks*. This is precisely the backtest/paper requirement from `07 §7.1` Rung 0:
*"Full risk engine runs identically to live — this is the dress rehearsal."* You get the full audit trail and you
discover how often the envelope would have bound (the "LLM proposals hitting hard limits repeatedly is a signal of
miscalibrated sizing" check in `07 §7.1` Rung-1 exit) **without** risking a paper run being silently halted. The
`DISABLED` mode is fenced behind an env-var guard (`PACT_ALLOW_DISABLED_MODE=true`) — appropriate only for an
emergency and never for a trading run.

### 3.2 The operating envelope IS the bounded-autonomy parameter set

`07 §7.2` sketches an envelope with `max_trade_size_pct_nav`, `permitted_strategies`, `permitted_venues`,
`daily_trade_count_limit`, `hitl_required_above_size`. PACT's `ConstraintEnvelopeConfig` (`pact-envelopes.md`) carries
the structurally-equivalent dimensions. The mapping (the research's *conceptual* fields → PACT's *actual* fields):

```python
from kailash.trust.pact.config import (
    ConstraintEnvelopeConfig, FinancialConstraintConfig, OperationalConstraintConfig,
    TemporalConstraintConfig, ConfidentialityLevel,
)

# Rung-3 bounded-autonomy envelope for the crypto intraday strategy role.
crypto_intraday_envelope = ConstraintEnvelopeConfig(
    id="crypto-intraday-rung3",
    description="Bounded-autonomy envelope: intraday crypto, capped size + count",
    confidentiality_clearance=ConfidentialityLevel.CONFIDENTIAL,
    financial=FinancialConstraintConfig(
        max_spend_usd=order_cap_for_1pct_nav,      # 07 §7.2 max_trade_size (as USD, computed from NAV)
        requires_approval_above_usd=cap_0_5pct_nav, # 07 §7.2 hitl_required_above_size → triggers HELD
    ),
    operational=OperationalConstraintConfig(
        allowed_actions=["read", "analyze", "propose", "submit_order"],  # the strategy's permitted verbs
        blocked_actions=["widen_envelope", "approve_own_order"],         # structurally forbidden
        max_actions_per_day=20,                     # 07 §7.2 daily_trade_count_limit
    ),
    temporal=TemporalConstraintConfig(
        timezone="UTC", blackout_periods=["2026-12-25"],  # e.g. thin-liquidity blackouts (07 §9.1 weekend gaps)
    ),
)
```

**`permitted_strategies` / `permitted_venues`** from `07 §7.2` are best modelled as **D/T/R role scoping** (§4 below)
rather than as a free-text envelope field: a role that is not the FX-engine team's role structurally cannot act on FX
venues, because the envelope is attached to its D/T/R position. This is stronger than a string allowlist — it is
positional. (If a literal venue allowlist is also wanted, `data_access.read_paths` / a `KnowledgeSharePolicy` can
express venue-scoped resource access; the load-bearing control is the role attachment.)

### 3.3 Monotonic tightening — the structural guarantee that only a human widens

This is the single most important property for the autonomy ladder and `08 §8` compliance-as-data principle 3
("regulatory transitions are version-controlled"). `07 §7.1` Rung-3 and `07 §7.2` state it as a requirement:
*"Envelopes are monotonically tightening by default: the system can automatically reduce limits (e.g., in response to
drawdown) but cannot widen them. Widening requires explicit human action."*

PACT enforces this as a code-level invariant, not a convention (`pact-envelopes.md` § Monotonic Tightening Validation):

```python
from kailash.trust.pact.envelopes import RoleEnvelope, MonotonicTighteningError

# Drawdown response: the risk engine AUTO-tightens (allowed — strictly narrower)
try:
    RoleEnvelope.validate_tightening(parent_envelope=normal_env, child_envelope=drawdown_env)
    engine.set_role_envelope(drawdown_role_env)   # OK: smaller max_spend, fewer actions
except MonotonicTighteningError:
    pass  # would only fire if drawdown_env were WIDER (a bug)

# Human envelope-WIDENING is NOT a child-of-parent op — it is a NEW signed standing envelope.
# Crucially: a child envelope that tries to exceed its parent RAISES. An LLM agent proposing
# `set_role_envelope` with a wider config is rejected structurally, before any limit moves.
```

`validate_tightening` checks all 7 dimensions (financial limits, confidentiality clearance, operational
allowed_actions subset, max_delegation_depth, temporal hours/blackouts, data-access paths, communication channels) and
— critically — **treats "parent constrains a dimension, child leaves it unrestricted" as a VIOLATION** (the child is
wider). That None-handling is the defense against the subtle widening-by-omission attack.

**The human's widening action is cryptographically signed and dated** (`pact-envelopes.md` § SignedEnvelope): the
operator's envelope-expansion is a `sign_envelope(env, private_key, signed_by="D1-R1")` Ed25519 signature with a
90-day default expiry, fail-closed on any verification error. This satisfies `08 §5.5` ("Human approvals must be
timestamped and attributed to the approver's identity") and `08 §8` principle 3 with a tamper-evident, expiring,
attributable artifact — not a config-file edit nobody can audit. The 90-day expiry also enforces a healthy default:
an autonomy-widening grant that is never re-affirmed lapses closed.

### 3.4 Drawdown circuit breakers as plan suspension (N3)

`07 §4.2` defines a multi-level drawdown ladder and a state machine `NORMAL → CAUTIOUS → RESTRICTED → HALTED →
RESUME_PENDING` where *"LLM agents observe the state but cannot transition it upward."* PACT's **N3 plan re-entry /
suspension** (`pact-conformance-features.md`) is the matching primitive for the per-strategy halt:

```python
from kailash.trust.pact.suspension import SuspensionTrigger

# Drawdown breach on the intraday-crypto strategy → suspend its plan.
engine.suspend_plan(
    role_address="D1-R1-D2-R1-T1-R1",
    plan_id="intraday-crypto-2026Q3",
    trigger=SuspensionTrigger.BUDGET,             # also TEMPORAL / POSTURE / ENVELOPE
    snapshot={"drawdown_pct": 0.12, "halted_at": "..."},
)
# While suspended, verify_action(ctx={"plan_id": "intraday-crypto-2026Q3"}) returns BLOCKED —
# the LLM agent CANNOT resume it. Resume requires update_resume_condition(...) + resume_plan(...),
# the code-level expression of "human decision required to resume" (07 §4.2).
```

This gives the "LLM observes, cannot self-resume" property for free: the suspended plan_id is blocked at the gate, and
only the engine-side `resume_plan()` (driven by a human action or a condition the human configured) clears it. The
firm-wide circuit-breaker state machine itself lives in Core SDK + DataFlow (`07 §6.3`); PACT's N3 is the per-plan
authorization half of it.

---

## 4. RBAC for multi-tenant + fund roles via D/T/R addressing

`08 §9` maps RBAC ("who can approve trades; who can access investor KYC data; who can modify risk limits") onto PACT.
PACT's RBAC is **positional**, not a permission table: every agent has a Department/Team/Role address, and authority +
data visibility flow from that position. This is a better fit than flat RBAC for a desk that must (a) keep asset-class
engines strongly separated (`00-scoping.md` D2) and (b) segregate per-investor capital at the fund stage
(`08 §5.3`, §6).

### 4.1 The desk org chart as a D/T/R tree

Per `pact-dtr-addressing.md`, the grammar requires every Department or Team to be immediately followed by exactly one
Role (the accountable head). A plausible trade-maxxin org:

```
D1-R1                          Desk (D1), headed by the Chief/Founder role (R1)
├── D1-R1-D2-R1                Crypto engine (D2), headed by crypto-lead role
│   └── D1-R1-D2-R1-T1-R1      Intraday-crypto strategy team/role
├── D1-R1-D3-R1                FX engine (D3), headed by fx-lead role
├── D1-R1-D4-R1                Equities/ETF engine (D4)
├── D1-R1-D5-R1                Meta-allocator (D5) — spreads capital across engines
├── D1-R1-D6-R1                Risk engine role (deterministic; not a Kaizen agent — see §2)
└── D1-R1-D7-R1                Compliance/surveillance (D7)
```

The **strong-separation** requirement (D2) is structural here: the FX engine role `D1-R1-D3-R1` and the crypto engine
role `D1-R1-D2-R1` are siblings; neither is a prefix of the other, so by the 5-step containment check (§5) neither can
read the other's owned knowledge without an explicit `KnowledgeSharePolicy` or `PactBridge`. The "one seamless UX over
separated engines" then lives in Nexus; the *separation* is enforced in PACT.

### 4.2 The accountability chain IS the regulator's "who is responsible" answer

`08 §9` lists `D/T/R addressing` as *"Decision/Trust/Responsibility tracking — who is responsible for each agent
action."* PACT's `Address.accountability_chain` (`pact-dtr-addressing.md`) returns every R segment from root to leaf —
the literal chain of accountable parties:

```python
from kailash.trust.pact.addressing import Address
addr = Address.parse("D1-R1-D2-R1-T1-R1")          # intraday-crypto strategy
addr.accountability_chain
# [Address("D1-R1"), Address("D1-R1-D2-R1"), Address("D1-R1-D2-R1-T1-R1")]
#  Founder/Chief  →  crypto-engine lead  →  the strategy itself
```

`verify_action()` uses this chain in its step 3 (`_multi_level_verify` — walk the chain, *most restrictive wins*). The
compliance value is exactly `08 §5.1`'s requirement that every decision name a responsible party, and `08 §2.2`'s NFA
requirement of a *"Designated supervisory contact responsible for oversight"* and CFTC Reg 166.3 supervisory
procedures (`08 §12`). The chain answers it mechanically: the responsible humans for any agent action are the R-roles
above it.

> **Important honesty note (`rules/recommendation-quality.md` MUST-3):** D/T/R roles are agent/position roles, not human
> identities. PACT gives you the *positional* accountability chain. Binding a chain position to a *named human* (the
> "AML Officer", the "designated supervisor", the LP-facing manager) is done at the Nexus auth layer (who logged in /
> signed) — see §8 honest-gaps. The two compose: PACT says "the crypto-lead role is accountable"; Nexus says "the
> crypto-lead role is currently held by jack@terrene.foundation."

### 4.3 Multi-tenant fund: per-investor segregation

`08 §5.3` and §6.2 require per-investor position/P&L segregation and access control over KYC data from the moment of the
first external investor. Two complementary PACT mechanisms:

- **Per-tenant role subtrees + envelopes.** Each managed account / fund cell gets its own role subtree with its own
  envelope; an agent acting for tenant A holds a role under tenant A's subtree and structurally cannot act on tenant
  B's capital. (DataFlow holds the actual per-tenant position rows per `08 §5.3`; PACT holds the *authorization* to
  touch them.)
- **KYC-data access control via clearance + compartments** (§5). KYC/PII is a high-classification `KnowledgeItem`;
  only roles with `ConfidentialityLevel` ≥ its classification *and* the right compartment may read it, and every read
  is audited. This is `08 §6.2`'s *"PACT governs who can access KYC data and logs every access."*

---

## 5. Knowledge clearance + the information barrier (MNPI wall)

`07 §8.5` and `08 §11` require a path-aware information barrier: an agent that reads material non-public information
(MNPI) must be blocked from trading the related instruments — and front-running / insider patterns must be detectable.
PACT's **5-step access enforcement** (`pact-access-enforcement.md`) is the knowledge-clearance mechanism. The algorithm
is fail-closed (default DENY) and runs inside `verify_action()` whenever `context["resource"]` is a `KnowledgeItem`:

```
Step 1: Resolve clearance     → DENY if missing or non-ACTIVE vetting
Step 2: Classification check   → DENY if effective_clearance < item.classification
Step 3: Compartment check      → DENY if role missing item's compartments (SECRET+ only)
Step 4: Containment check      → ALLOW via one of 5 sub-paths (same-unit / downward / T-inherits-D / KSP / Bridge)
Step 5: Default deny           → DENY if no containment path found
```

**Two trading-desk uses:**

1. **The MNPI information barrier.** Classify a flagged MNPI feed as a `KnowledgeItem` with a high `ConfidentialityLevel`
   and a dedicated compartment (e.g. `frozenset({"mnpi-issuer-X"})`). The signal/thesis agents' roles deliberately do
   **not** hold that compartment, so step 3 denies them access — they cannot read MNPI, so they cannot trade on it, and
   the denial is audited (`08 §11` insider-pattern surveillance). For the stronger "read MNPI → block trading the
   related instrument for T hours" rule (`07 §8.5` path-based compliance), the **N1 `KnowledgeFilter`** pre-gate
   (`pact-conformance-features.md`) runs *before* retrieval and can deny based on the query — and a path policy in the
   risk engine sets a trading block on the related instrument once any MNPI read is logged.

2. **POSTURE_CEILING — autonomy caps clearance.** Per `pact-access-enforcement.md` § Step 2, effective clearance =
   `min(role.max_clearance, POSTURE_CEILING[posture])`. So an agent operating at a low posture (Rung 0/1) is *also*
   capped on what data it can see, regardless of its standing clearance. This couples the autonomy ladder to the
   information barrier: a paper-trading agent cannot reach SECRET-class data even if its role nominally could. The
   canonical mapping (`pact-access-enforcement.md`): PSEUDO→PUBLIC, TOOL→RESTRICTED, SUPERVISED→CONFIDENTIAL,
   DELEGATING→SECRET, AUTONOMOUS→TOP_SECRET.

`VettingStatus` (step 1) has a real FSM — `PENDING → {ACTIVE, REVOKED}`, `ACTIVE → {SUSPENDED, EXPIRED, REVOKED}`, etc.
(`pact-governance-engine.md`). For a desk, "suspend a strategy's clearance during an investigation" is
`engine.transition_clearance(role, VettingStatus.SUSPENDED)` — and access immediately fails closed at step 1.

---

## 6. The immutable audit trail of every agent decision and trade

This is the non-negotiable from `08 §5.1` (all three regulators converge on it) and `08 §13` Decision 2. PACT delivers
it as the **`AuditChain`** — a thread-safe, SHA-256 hash-chained, tamper-evident, append-only ledger
(`pact-kaizen-integration.md` § AuditChain).

### 6.1 The chain is wired into the engine — audit-by-default, not opt-in

```python
from kailash.trust.pact.audit import AuditChain
chain = AuditChain(chain_id="trade-maxxin-governance")
engine = GovernanceEngine(org_definition, audit_chain=chain,
                          store_backend="sqlite", store_url="/var/trade-maxxin/pact.db")

# EVERY verify_action(), grant_clearance(), set_role_envelope(), create_bridge() etc.
# emits an anchor automatically. No separate "remember to log" step.
verdict = engine.verify_action("D1-R1-D2-R1-T1-R1", "submit_order", {"cost": 4200.0})

# Tamper-evidence is verifiable:
is_valid, errors = chain.verify_chain_integrity()
# (True, []) or (False, ["Anchor 3: content hash mismatch (tampered?)"])
# SQLite backend additionally:
is_valid, error_msg = engine.verify_audit_integrity()
```

Each `AuditAnchor` carries `anchor_id`, `sequence`, `content_hash` (SHA-256), `previous_hash` (the chain link),
`is_sealed`, and `metadata` — and `verify_integrity()` per anchor. This is exactly `08 §5.1`'s *"Cryptographically
secured, append-only ledger / Entries hashed and chained to ensure tamper-evidence / Not deletable by application-layer
operations."*

### 6.2 What gets logged maps to the regulator's required fields

`08 §5.1` enumerates 8 fields that MUST be logged per trade decision, and `08 §5.1`'s `RiskDecisionLog` schema
(`07 §8.3`) restates them. The PACT audit anchor + the surrounding `OrderIntent`/verdict cover them:

| `08 §5.1` required field | Where it lands |
|---|---|
| 1. Triggering input (market/news/signal state) | `OrderIntent` payload + DataFlow point-in-time snapshot ref (anchor `metadata`) |
| 2. Agent reasoning (thesis, confidence) | Kaizen agent output captured in `OrderIntent`, anchored in `metadata` |
| 3. Classical signal values at decision time | ML-layer outputs in the `OrderIntent`, anchored |
| 4. Proposed action (instrument/side/size) | `action` + `context` on `verify_action`; echoed in verdict |
| 5. Human approval event / bounded-auth params | the `held`→approve cycle = a distinct anchor + Nexus HITL record + signed envelope |
| 6. Execution confirmation (order id, fill) | post-execution `verify_action`/anchor (the "PASS → execution confirmed" leg of `08 §9`) |
| 7. Post-trade attribution (P&L, risk) | post-trade observation/anchor |
| 8. Any override/modification + rationale | `flagged`/`held`→`modify` verdicts are themselves anchored |

The `PactAuditAction` vocabulary (`pact-kaizen-integration.md`) — `envelope_created`, `clearance_granted`,
`barrier_enforced`, `bridge_established`, etc. — gives the *governance-event* audit (`08 §6.4` regulatory transitions,
`08 §8` principle 3 version-controlled regulatory state) for free alongside the trade audit.

### 6.3 Tiered durability — the regulator's interest gets the most durable storage

PACT's **N4 `TieredAuditDispatcher`** (`pact-conformance-features.md`) routes anchors to different persistence tiers by
verdict severity — and this aligns perfectly with the regulatory retention requirements in `08 §10` (5–7 years):

```python
from kailash.trust.pact.audit import TieredAuditDispatcher
dispatcher = TieredAuditDispatcher(
    auto_approved_sink=memory_sink,       # routine PASS — cheap tier
    flagged_sink=sqlite_sink,
    held_sink=sqlite_sink,                # HITL events — durable
    blocked_sink=replicated_sink,         # BLOCKED/REJECT — highest durability (the regulator's interest)
)
engine = GovernanceEngine(org_definition, audit_dispatcher=dispatcher)
```

A blocked order (a hard-limit breach, an MNPI barrier hit, a manipulation-pattern catch) is exactly the event a
regulator or LP will ask about — so it gets the replicated, highest-durability tier. This is the defensive-evidence
posture `08 §5.4` calls for: *"These are not just good practices — they are the defensive evidence against regulatory
action."*

### 6.4 Retention is a DataFlow concern; the chain is the source of truth

`08 §10` requires a 7-year queryable retention window. PACT's `AuditChain` is bounded (`max_anchors=10_000` default,
oldest-10% eviction) — so for a multi-year trading desk, the **durable home of the audit record is DataFlow's
point-in-time immutable store** (the `RiskDecisionLog` table in `07 §8.3`), with the PACT chain providing the
tamper-evident hash-chaining and the live working set. This is an honest design seam, not a gap: PACT owns the
*integrity primitive* (hash chain, signed anchors, `verify_chain_integrity()`), DataFlow owns the *long-horizon
storage*. The `TieredAuditDispatcher` sinks are the bridge — a `replicated_sink` backed by DataFlow gives both. See
§8 for how to wire this without drift.

---

## 7. Trade surveillance, MCP governance, and compliance-as-data

### 7.1 Surveillance hooks: pre-trade barrier + post-trade observation

`08 §5.4` and §11 require pre-trade surveillance checks (spoofing/layering/wash/marking-the-close patterns) that run
*in-line and cannot be bypassed*, plus real-time alert escalation. Three PACT primitives compose for this, with the
**ML layer doing the pattern detection** (per `08 §11` and `rules/framework-first.md` — classical pattern detection is
ML's job, not PACT's) and **PACT enforcing + logging the result**:

1. **In-line pre-trade barrier.** The surveillance check is a step in the same `verify_action()` path as the financial
   gate — a manipulation-pattern hit makes the verdict `blocked` (or `held` for human review), and because the gate is
   non-bypassable (§2), the surveillance check is too. This is `08 §8` principle 4: *"Surveillance is embedded in
   execution, not post-trade… They cannot be bypassed."* The classical detector (ML) returns a score; the gate turns
   the score into a fail-closed verdict and anchors it.

2. **Real-time escalation via N5 `ObservationSink`** (`pact-conformance-features.md`). PACT emits structured monitoring
   observations (`event_type ∈ {verdict, clearance_change, bridge_event, envelope_change}`, `level ∈ {info, warn,
   critical}`) — distinct from the audit chain, non-blocking. A `critical` observation on a surveillance-triggered
   `blocked` verdict is the feed that escalates through Nexus to the HITL channel (`08 §11`: *"Alerts escalated through
   Nexus to human review"*):

   ```python
   from kailash.trust.pact.observation import ObservationSink
   class SurveillanceEscalationSink:
       def emit(self, obs):
           if obs.level == "critical":
               nexus_hitl.escalate(obs)   # to the Nexus "discuss with the desk" channel
   engine = GovernanceEngine(org_definition, observation_sink=SurveillanceEscalationSink())
   ```

3. **Every surveillance run is itself audited.** `08 §11`: *"PACT logs every surveillance run, every alert generated,
   every human disposition… This audit trail of surveillance activity is itself a regulatory deliverable."* Because the
   surveillance verdict flows through `verify_action()`, it is anchored automatically (§6.1) — including the human's
   disposition of the alert (the `held`→approve/reject cycle).

### 7.2 MCP tool governance for the "discuss with the desk" surface

The Nexus mapping exposes the desk as an MCP tool surface (the brief's literal *"discuss with me"*). An MCP surface is
a governance hole by default — `pact-mcp-governance.md`: *"MCP has zero built-in governance: any connected agent can
call any tool with any arguments."* For a trading desk, an ungoverned MCP `submit_order` tool is unacceptable. PACT's
MCP governance (`pact.mcp`) is the middleware that closes it:

```python
from pact.mcp import (McpGovernanceConfig, McpGovernanceEnforcer, McpGovernanceMiddleware,
                      McpToolPolicy, DefaultPolicy)

config = McpGovernanceConfig(
    tool_policies={
        "query_positions": McpToolPolicy(tool_name="query_positions", max_cost=0.1, rate_limit=60),
        "propose_trade":   McpToolPolicy(tool_name="propose_trade", max_cost=1.0,
                                         denied_args=frozenset({"bypass_risk_gate", "force"})),
        # submit_order is deliberately NOT registered → default-deny blocks it on the MCP surface.
    },
    # default_policy=DefaultPolicy.DENY  (the default — unregistered tools BLOCKED)
)
enforcer = McpGovernanceEnforcer(config)            # 5-step gradient, fail-closed, NaN/Inf defended
middleware = McpGovernanceMiddleware(enforcer, handler=mcp_tool_handler)
```

Three properties make this the right control (all verified in `pact-mcp-governance.md`):
- **Default-deny** — an unregistered MCP tool (e.g. a raw `submit_order` reachable from a chat client) is BLOCKED.
  The desk can let the MCP surface *propose* and *query*, while *execution* stays behind the full `GovernanceEngine`
  gate (§2). This is the "talk to the desk, but the desk still routes execution through the deterministic gate" posture.
- **`McpAuditTrail`** — bounded (`deque(maxlen=10_000)`), append-only, queryable by agent/tool/decision — every MCP
  tool call is audited (`get_by_decision("blocked")`, `get_by_agent(...)`).
- **Monotonic tightening at runtime** — `register_tool()` can only *narrow* a policy; widening raises `ValueError`. So
  a live tightening of the MCP cost limit during a volatile session is safe; an accidental widening is rejected.

### 7.3 Compliance-as-data — the architectural philosophy realized

`08 §8` defines five compliance-as-data principles. PACT realizes each as a concrete primitive (not a separate
bolted-on system):

| `08 §8` principle | PACT realization |
|---|---|
| 1. Every decision is a first-class queryable record | `AuditChain` anchors + DataFlow store; `chain.filter_by_agent/level(...)` |
| 2. Compliance state derived from the same data as operations | `verify_action()` reads live envelope + clearance from the same stores ops use; no "compliance copy" |
| 3. Regulatory transitions are version-controlled | envelope versions (`RoleEnvelope.version`), `PactAuditAction` governance anchors, signed dated envelopes (90-day expiry) |
| 4. Surveillance embedded in execution, not post-trade | the in-line gate (§7.1) — non-bypassable by construction |
| 5. Reports generated from source data, never manually assembled | the audit chain + DataFlow are the report source (`08 §6.1` investor-grade reporting) |

---

## 8. What PACT provides vs. honest gaps (and how to close them)

Per `rules/recommendation-quality.md` MUST-3 (state cons of the recommended path) and `rules/spec-accuracy.md` (no
phantom citations), an honest ledger. **Custom authorization remains BLOCKED** (`rules/framework-first.md`) — the gaps
below are *integration seams between PACT and sibling Kailash frameworks*, not invitations to hand-roll governance.

### PACT provides (verified, off-the-shelf)

- The deterministic gate (`verify_action`, fail-closed, NaN/Inf-defended, frozen-context). **§2.**
- The graduated-autonomy ladder as posture + envelope + monotonic tightening + signed widening. **§3.**
- Positional RBAC via D/T/R + the accountability chain (the regulator's "who is responsible"). **§4.**
- 5-step knowledge clearance + the MNPI information barrier + POSTURE_CEILING coupling. **§5.**
- The immutable, tamper-evident, tiered-durability audit chain — audit-by-default. **§6.**
- In-line surveillance enforcement + N5 observation escalation + MCP tool governance. **§7.**
- `SHADOW`/`ENFORCE`/`DISABLED` modes for safe rollout across the paper→live transition. **§3.1.**
- N1 pre-retrieval filter, N3 plan suspension, N4 tiered audit, N5 observations — the conformance features that map
  directly to MNPI gating, circuit-breaker suspension, retention tiering, and surveillance escalation. **§5, §6.3, §7.1.**

### Honest gaps / integration seams (each with a named close)

1. **Long-horizon audit retention (7 years).** PACT's `AuditChain` is bounded (`max_anchors=10_000`). **Close:** back
   the N4 `blocked_sink`/`held_sink` with a DataFlow-backed `replicated_sink`; PACT owns the hash-chain integrity,
   DataFlow owns the 7-year queryable store (`08 §10`). The chain is the integrity primitive; DataFlow is the warehouse.
   *This seam MUST be wired with the multi-site-kwarg discipline (`rules/security.md`) so the audit sink is not the
   "primary, deferred siblings" anti-pattern — every anchor path routes through the dispatcher.*

2. **Role ↔ named-human binding.** D/T/R gives positional accountability, not human identity. **Close:** Nexus auth
   (login/JWT/session) binds the current human to the role they hold; the AML-Officer / designated-supervisor
   (`08 §2.3`, §5.5) is "the human currently authenticated into role D1-R1-D7-R1." PACT + Nexus compose; neither
   hand-rolls the other's job (the `framework-first.md` auth split).

3. **The classical surveillance + risk MATH is NOT PACT's job.** PACT enforces and logs verdicts; it does not compute
   VaR/CVaR, Kelly sizing, or spoofing-pattern scores. **Close:** the **ML layer** (`02-ml-quant-layer.md`,
   `07 §10`) computes the numbers and returns them in the `OrderIntent`/context; PACT gates on them. `07 §10` is
   explicit: *"The risk engine does not use Kaizen… LLM output is an input to the risk engine, not embedded within it."*
   Symmetrically, the classical risk math is an input to the PACT gate, not embedded in it.

4. **Per-tenant fund segregation at scale.** PACT scopes *authorization* per-tenant role subtree; the per-investor
   *position/P&L/KYC rows* live in DataFlow's multi-tenancy (`08 §5.3`, §6.2). **Close:** one role subtree per fund
   cell + DataFlow tenant tagging; PACT's clearance/compartment checks gate access to the DataFlow KYC store.

5. **Regulatory-FILING automation (Form PF, 13H, SAR, MAS reports).** PACT supplies the audited source data; it does
   not generate the filings. **Close:** report-generation workflows (Core SDK + DataFlow, `08 §6.4`) read the audit
   chain + position store. `08 §6.4` already marks most as "defer — but data model must support it"; PACT's audit
   schema is that data model.

6. **PACT is not installed in THIS analysis repo** (verified: `pip show kailash-pact` → not found; this is a
   research/analysis workspace, not a BUILD/runtime repo). Every API citation in this document is grounded in
   `.claude/skills/29-pact/` with the SDK source file named inline; **the runtime existence check belongs in the
   `/implement` phase** (`pip install kailash-pact`, then import-verify each cited symbol per
   `rules/verify-resource-existence.md`). This is an honest scope boundary, not a phantom-citation gap — the skills
   ARE the authoritative API documentation for the surface mapped here.

---

## 9. Connecting back to the locked vision

- **D1 (personal-first, fund-grade architecture).** PACT is wired from day one even with one role and one envelope —
  the audit chain, the gate, and the posture ladder cost almost nothing at single-user scale and are structurally
  impossible to retrofit (`08 §5` non-negotiables, `08 Exec Summary`: *"the architecture must be built as if the fund
  already exists."*). The per-tenant subtree pattern (§4.3) is a config addition, not a rewrite.
- **D2 (multi-asset, separated engines, seamless UX).** Engine separation is enforced *structurally* by sibling D/T/R
  subtrees + the 5-step containment check (§4.1, §5); the seamless UX lives in Nexus. Separation in PACT, unity in Nexus.
- **D3 (multi-horizon desk + meta-allocator).** Each strategy/horizon is a role with its own envelope + posture +
  plan; the meta-allocator is its own role (`D1-R1-D5-R1`) whose `AllocationDelta` proposals are gated identically. No
  strategy can exceed its envelope; the meta-allocator cannot widen any strategy's envelope (monotonic tightening, §3.3).
- **D4 (graduated autonomy → fund/RIA).** The ladder IS the posture+envelope progression (§3.1), the human is the only
  party who can climb a rung (signed envelope widening, §3.3), the system auto-tightens on drawdown (N3 suspension,
  §3.4), and every rung from paper to fund runs the same gate + audit chain — so the fund-grade audit trail exists
  "from day one" exactly as `07 §7.1` Rung-4 and `08 §13` Decision 2 require.
- **AI philosophy (LLMs propose, classical disposes, hard gate between).** The frozen `GovernanceContext` (§2) is the
  code-level wall: the LLM desk agents reason and propose, they receive an immutable context, they never reach the
  engine or the exchange. The deterministic gate (`verify_action`) is the architectural boundary the whole safety
  thesis rests on.

**One-line summary:** PACT is the framework that makes graduated autonomy *trustworthy* — the same fail-closed,
audit-by-default `GovernanceEngine.verify_action()` call is simultaneously the deterministic gate between every agent
decision and execution (`07`) and the immutable, tamper-evident record of that decision (`08`) — with monotonic
tightening guaranteeing that only a signed human action ever widens the envelope.
