# Spec 07 — Risk Gate: Deterministic Disposer · Sizing · Circuit Breakers · Kill Switches

**Domain:** the single deterministic safety-critical gate between every agent decision and execution —
sizing, VaR/CVaR, stress-correlation, surveillance, circuit-breaker state, audit anchor — in ONE
fail-closed call; the circuit-breaker/kill state machine; the dead-man's-switch.
**Authority:** `01-analysis/00-scoping.md` (LOCKED D1–D4) · `02-plans/00-decisions-ratified.md`
(SINGLE-OPERATOR, D-RT3, C3, C6, C8, C9).
**Source research:** `01-research/07-risk-autonomy-safety.md` · `01-research/10-classical-quant-layer.md` ·
`02-framework-mapping/05-pact-governance.md`.
**Substrate:** Kailash Core SDK (deterministic node + in-memory state machine) + PACT
(`GovernanceEngine.verify_action` = the gate AND the audit anchor, one object) + DataFlow (durable
state, point-in-time audit). The gate does **NOT** use Kaizen (`07 §10`).
**Status:** Authoritative — feeds `/todos`. Owns the `RiskEngine` contract that
`specs/02-instrument-execution.md` §8/§9 calls into.

---

## 1. Domain Purpose & The Load-Bearing Invariant

This spec owns **the disposer**: the deterministic function every `OrderIntent` (Spec 02 §2.2) traverses
between the agent/strategy layer and any execution adapter. It is the architectural contract between the
fuzzy/strategic plane (LLM agents, Spec 04) and the numeric/disciplined plane.

> **THE INVARIANT (`07 §2`): an LLM output CANNOT override a hard limit.** No confidence score, no
> well-reasoned thesis, no envelope-widening request from any agent moves a compiled hard limit. The gate
> is a pure deterministic function; the LLM proposal is an INPUT to it, never embedded within it.

Three properties hold simultaneously for the system's life: (1) hard guardrails an LLM cannot override;
(2) earned autonomy (Spec 06 / Spec 04 own the ladder rungs; this gate enforces the rung's envelope);
(3) a fund-grade immutable audit trail of every PASS / REJECT / MODIFY / HITL verdict from day one.

**Framework-first / LLM-first.** No raw authz, no hand-rolled audit table → PACT (`05 §0`). No raw
scipy/numpy for the risk math → Kailash ML (`10 §12`). No if/else routing in any agent decision path —
the gate is config-branching deterministic logic, the explicitly-permitted exception to
`rules/agent-reasoning.md`; it does not reason, it computes.

---

## 2. The Single-Call Contract (`dispose`)

The gate is ONE call that does everything in the hot path. Splitting it into "check sizing, then separately
check risk, then separately log" is BLOCKED — a partial-evaluation seam is exactly where a verdict and its
audit anchor drift out of sync (`05 §2`: gate and record are one fail-closed object).

```python
@dataclass(frozen=True)            # frozen: a verdict is immutable once produced
class RiskVerdict:
    decision: Literal["PASS", "REJECT", "MODIFY", "HITL_REQUIRED"]
    modified_intent: Optional[OrderIntent]   # populated iff decision == "MODIFY" (downsized only)
    failing_gate: Optional[str]              # which gate fired, for REJECT/MODIFY (taxonomy §9)
    reason: str                              # human + machine readable
    breaker_state: BreakerState              # state observed at decision time (§6)
    audit_anchor_id: str                     # PACT AuditChain anchor — ALWAYS present, even on REJECT
    evaluated_at: datetime                   # UTC, microsecond precision

class RiskEngine:
    def dispose(self, intent: OrderIntent, portfolio: PortfolioState,
                params: RiskParams) -> RiskVerdict: ...
```

`dispose` runs, IN ORDER, all of: (1) NaN/Inf + schema validation; (2) position sizing (quarter-Kelly +
vol-target + hard cap); (3) portfolio risk (VaR/CVaR/drawdown/leverage); (4) concentration/exposure +
per-venue caps; (5) stress-correlation cap; (6) surveillance / path-compliance; (7) circuit-breaker state
check; (8) autonomy-rung/envelope check; (9) immutable audit anchor write. The verdict is the most
restrictive outcome across all gates ("most restrictive wins", `05 §2`).

### 2.1 Hot-Path Performance Contract (NAMED + TESTABLE)

> **`dispose` MUST return in < 10ms (p99) and MUST make ZERO blocking database calls in the hot path.**

- All state the gate reads (`PortfolioState`, `BreakerState`, EWMA vol, rolling correlation, per-venue
  exposure) is held **in-memory**, refreshed by an async sync task from DataFlow — never fetched inside
  `dispose` (`07 §11.3`, `07 §11.5`).
- The audit anchor write is the ONLY durability action; it routes through PACT's in-memory `AuditChain`
  (hash-chain append is O(1)), with DataFlow persistence happening async via the tiered dispatcher (§8.3,
  `05 §6.3`). The hot path never blocks on disk.
- **Testable:** a benchmark harness calls `dispose` N=10⁴ times against a fixed in-memory state and asserts
  p99 < 10ms AND asserts (via a DB-call spy / no-DB-connection fixture) that zero queries were issued.

**Why no DB in the hot path:** for intraday signals a 500ms gate against a 200ms-half-life signal makes the
trade unviable (`07 §11.3`). The gate is the critical path; it must be a pure in-memory computation.

---

## 3. Fail-Closed Discipline (NAMED + TESTABLE)

The gate is **fail-closed in every dimension**. Any ambiguity, error, or missing input resolves to the
SAFE outcome (REJECT or HITL_REQUIRED), never PASS.

| Condition | Verdict | Rationale |
|---|---|---|
| `intent` or `portfolio` carries `NaN`/`Inf` in any numeric field | `REJECT` (`failing_gate="nan_inf"`) | `NaN < X` and `NaN > X` are both `False` — a NaN cost silently passes every comparison (`05 §2`, confused-deputy sizing attack). `math.isfinite()` on every numeric field BEFORE any comparison. |
| Required input absent (no `as_of` portfolio snapshot, no vol estimate, no breaker state) | `REJECT` (`failing_gate="missing_input"`) | A decision-time read with no inputs has no safe default; mirrors `01-data-spine.md` `AsOfRequiredError`. |
| Internal exception inside any sub-gate | `REJECT` (`failing_gate="internal_error"`), exception logged | No silent swallow (`rules/zero-tolerance.md` Rule 3). A gate that errors is a gate that did not pass. |
| `breaker_state == HALTED` | `REJECT` (`failing_gate="breaker_halted"`) | §6; only human/condition resumes. |
| Stale state cache (`portfolio.synced_at` older than `STATE_STALE_TTL`, default 5s) | `HITL_REQUIRED` (`failing_gate="stale_state"`) | Cannot dispose safely on stale exposure; escalate rather than guess. |

**Testable:** one regression test per row — feed the triggering input, assert the exact verdict + `failing_gate`.
A NaN-injection test (`{"cost": float("nan")}`) MUST assert `REJECT`, never `PASS`. `@pytest.mark.regression`,
financial-critical → **100% coverage** (`rules/testing.md`).

**The gate NEVER fails OPEN.** There is no "degrade to permissive on error" path. This is the structural
inverse of a naive fallback (`rules/zero-tolerance.md` Rule 3): the only fallback is to the most restrictive
verdict.

---

## 4. Hard Limits — Compiled Constants, Human-Only Override (NAMED + TESTABLE)

These are `RiskParams` values. An LLM agent observes them; it CANNOT mutate them. The only mutation paths
are (a) automatic TIGHTENING by the gate itself (drawdown response, §6), and (b) human WIDENING via a signed
PACT envelope (`05 §3.3`). Widening by any agent output is BLOCKED at the type level — agents receive a frozen
`GovernanceContext` (`05 §2`), never the engine.

| Hard limit (`RiskParams` field) | Personal-phase default | Source |
|---|---|---|
| `max_single_position_pct_nav` | 0.10 (crypto perp: 0.08; equity/ETF: 0.15) | `07 §4.3` |
| `max_asset_class_pct_nav` | crypto 0.50, FX 0.40, equities+ETF 0.60 | `07 §4.3` |
| `max_gross_leverage` | 3.0× NAV | `07 §4.4` |
| `max_net_exposure_pct_nav` | ±0.80 | `07 §4.3` |
| `max_order_notional_usd` | per-account compiled cap | `07 §2.2` |
| `daily_var95_limit_pct_nav` | ≤ 0.02 | `07 §4.1` |
| `daily_cvar99_limit_pct_nav` | ≤ 0.04 | `07 §4.1` |
| `pairwise_corr_cap` | 0.85 (unless flagged intentional pair) | `07 §4.3` |

> The Personal/Fund two-column split in `07 §4.1/§4.3` is **NOT** encoded as a split-state spec table
> (`rules/spec-accuracy.md` Rule 2). Phase-0 ships the **personal-phase** numbers ONLY, as the literal
> compiled defaults. The fund-phase numbers belong in `02-plans/` until the fund rung ships; this spec
> describes what the gate enforces TODAY.

**Testable:** for each limit, a test constructs an `OrderIntent` that breaches it by ε and asserts
`REJECT` with the matching `failing_gate`; a second test at the limit − ε asserts the limit does not fire.

---

## 5. D-RT3 Sizing & Pre-Trade Gates (NAMED + TESTABLE)

D-RT3 (ratified) is encoded as four binding sub-gates inside `dispose`. Spec 02 §8 names these methods; this
spec is their authoritative definition.

### 5.1 Quarter-Kelly, Capped By Live-Track-Record Length

```python
def compute_kelly_fraction(self, strategy_id: str) -> Decimal: ...
```

- **Base fraction = quarter-Kelly (f\*/4)**, NOT half-Kelly. The research's half-Kelly "professional standard"
  (`07 §3.1`, `10 §8.4`) is the *generic* default; D-RT3 ratifies the more conservative **quarter-Kelly** as
  the trade-maxxin default for high-uncertainty / short-track-record strategies.
- **Track-record cap.** The fraction is further capped by the strategy's live forward track-record length: a
  strategy with < `MIN_TRACK_RECORD_DAYS` of forward live-paper history (per D-RT1, never a backtest) is
  capped to a floor fraction (e.g. f\*/8 or a fixed small notional). The cap RELAXES toward f\*/4 only as
  forward live days accumulate. A model-version upgrade RESETS the track-record clock (D-RT1) → the cap
  re-tightens. The clock source is Spec 06 (validation/leakage-control); this gate READS it, never computes it.
- Kelly output is an INPUT to the gate, not the final size — §4 hard caps clip it (`07 §3.2` Step 5). Vol-target
  scalar (`size = target_vol / realized_vol × base`, EWMA λ=0.94 daily / 0.97 intraday, `07 §3.3`) multiplies
  the Kelly size before clipping. The portfolio Kelly accounts for correlation with existing positions
  (`07 §3.2` Step 3) — never per-position-standalone for a position that correlates with the book.
- **Testable:** a strategy with zero live track record returns the floor fraction; the same strategy after a
  simulated `MIN_TRACK_RECORD_DAYS` of forward history returns ≤ f\*/4; a model-version-bump event re-floors it.

### 5.2 Venue-Native Bracket/Stop On EVERY Leveraged Position (the exit-survives-death gate)

> **A leveraged `OrderIntent` MUST carry a `stop_loss` that is submitted to the venue as a venue-native
> bracket/stop order — the protective exit MUST live on the exchange, NOT in our process.**

- `dispose` REJECTS (`failing_gate="missing_venue_stop"`) any `OrderIntent` where
  `instrument_type == PERP`, OR (`asset_class == FX` with leverage), OR any position with
  `gross_leverage > 1` that lacks `stop_loss`. (Mirrors Spec 02 §8 leverage-gate row.)
- The bracket/stop is submitted venue-native (Spec 02 §5 order-type map: Bybit `stop`, Hyperliquid `bracket`,
  OANDA `STOP_LOSS`, IBKR `BKT`) so the exit fires **even if our system is dead** — process crash, network
  partition, or kill-switch must not strand a leveraged position with no stop.
- **Testable:** (a) a leveraged intent with no `stop_loss` → `REJECT`; (b) a passing leveraged intent's
  resulting venue order set MUST include a venue-native stop (assert against the adapter's submitted-order
  log, not our in-memory state — the whole point is venue-side residence).

### 5.3 Stress-Correlation Cap — BINDING Pre-Trade Gate

> **Size every new position such that, under a ρ≈0.9-across-everything stress scenario, the resulting
> 1-day portfolio loss stays INSIDE the daily circuit-breaker limit.** This is a hard pre-trade gate, not a
> monitoring metric.

```python
def stress_correlation_check(self, portfolio: PortfolioState,
                             new_intent: OrderIntent) -> bool: ...   # False => REJECT/downsize
```

- Recompute the portfolio's 1-day loss with ALL pairwise correlations forced to `STRESS_RHO` (default 0.9),
  including the proposed fill. If that stressed loss > `daily_breaker_loss_pct_nav` (§6), the gate fails:
  `dispose` returns `MODIFY` with a `modified_intent` downsized to the largest size that keeps the stressed
  loss inside the breaker, or `REJECT` if no positive size fits. The honest worst case — diversification
  fails exactly when needed (`07 §11.2`) — is priced as a binding constraint, not hoped away.
- The stress math is a Kailash ML risk node (`10 §12`); the gate consumes its scalar output.
- **Testable:** a portfolio already near the breaker under ρ=0.9 → a new correlated intent returns
  `MODIFY` (downsized) or `REJECT`; the same intent into an empty book passes. Assert the downsized
  `modified_intent.quantity` keeps the stressed 1-day loss ≤ the breaker.

### 5.4 Per-Venue Capital Cap — Survivable To Total Single-Venue Failure

```python
def venue_exposure_check(self, venue: str, new_size: Decimal) -> bool: ...   # False => REJECT
```

Encodes C6 (`02 §9.2`): exposure on any single venue survivable to FTX-class total venue failure. Caps
(personal phase): single CEX crypto spot ≤ 20% of crypto allocation; single CEX perps ≤ 30%; FX/equities at
broker SIPC-like limits. Cold-storage BTC/ETH excluded — trading capital only. **Testable:** a proposed fill
exceeding the venue cap returns `False` → `REJECT` (`failing_gate="venue_cap"`).

---

## 6. Circuit-Breaker State Machine + C3 Crash-Durability (NAMED + TESTABLE)

The breaker state is a non-bypassable state machine. Agents OBSERVE it; only the gate (downward, automatic)
or a human/condition (upward resume) transitions it.

```
NORMAL → CAUTIOUS → RESTRICTED → HALTED → RESUME_PENDING → NORMAL
```

- **Downward transitions are automatic + monotonic** (gate-driven on drawdown / daily-loss / connectivity
  triggers, `07 §4.2`): drawdown ladder 5/10/15/20% from NAV peak and daily-loss ladder 2/3/5% intraday map
  to CAUTIOUS/RESTRICTED/HALTED. Crypto-only strategies use the tightened 3/7/12/18% ladder (`07 §9.1`).
- **Upward (resume) requires human action or a configured condition** — an LLM agent CANNOT transition
  HALTED→NORMAL (`07 §4.2`). Modeled as PACT plan suspension (`05 §3.4`, N3): a suspended `plan_id` is
  BLOCKED at the gate; only engine-side `resume_plan()` (human/condition driven) clears it.

### 6.1 C3 — Crash-Durable, Recover-To-HALTED (NAMED + TESTABLE)

> **Breaker/kill state is CRASH-DURABLE. On ANY recovery from an unclean shutdown, the state machine
> recovers to `HALTED` — NEVER to `NORMAL`.** Resuming requires explicit human action after recovery.

- Every state transition is written durably (DataFlow append-only event, `07 §6.1`) BEFORE the transition is
  acted upon, so the persisted state is never behind the in-memory state. The in-memory state is authoritative
  for the < 10ms hot path (§2.1); the durable log is authoritative for recovery.
- On process start the gate reads the durable state. If the prior shutdown was unclean (no `clean-shutdown`
  marker as the last event), recovery resolves to `HALTED` regardless of the last persisted operational
  state. A clean shutdown may resume to the persisted state. This is the exact crash-recovery analogue of
  `01-data-spine.md`'s fail-closed read contract and `rules/zero-tolerance.md` Rule 3.
- **Testable (process-kill-mid-trade regression):** a regression test (`@pytest.mark.regression`) starts a
  `dispose` evaluation, SIGKILLs the process mid-transition (no clean-shutdown marker), restarts, and asserts
  `breaker_state == HALTED` AND that the next `dispose` returns `REJECT` (`failing_gate="breaker_halted"`)
  until a human resume event is applied. A clean-shutdown variant asserts recovery to the persisted state.

---

## 7. Kill Switches + C6 Human Kill + Dead-Man's-Switch (NAMED + TESTABLE)

### 7.1 Kill-Switch Taxonomy

| Level | Scope | Trigger | Action |
|---|---|---|---|
| Strategy kill | one strategy | drawdown / edge decay | halt that strategy's signals; close per policy |
| Asset-class kill | all crypto / FX / equities | asset-class drawdown / macro flag | halt new orders in class |
| Portfolio kill | all positions | full drawdown breach / connectivity loss | halt all orders; defensive mode |
| Nuclear kill | everything + cancel opens | integrity concern / manual | venue cancel-all + halt all + loud alert |

**Requirements (`07 §6.1`):** trigger→effect < 5s; human-operable from the Nexus HITL surface; crash-durable
(survives restart in halted state — §6.1); auditable (reason, timestamp, operator identity); paper-testable.

**Reliability under stress (`07 §6.2/§11.5`):** the halt action executes from in-memory state with NO external
dependency (a kill that needs a DB write while the DB is latent is useless). Durable sync happens AFTER the
halt takes effect, not before. Nuclear cancel-all uses venue-level cancel-all endpoints, not per-order iteration.

### 7.2 C6 — Human Kill + Dead-Man's-Switch (NAMED + TESTABLE)

> **C6: a human-operable kill MUST exist AND a dead-man's-switch MUST de-risk if the sole operator is
> unreachable.** (SINGLE-OPERATOR mode — the founder is owner + approver + beneficiary; there is no second
> operator to escalate to, so operator-absence MUST itself be a de-risk trigger.)

- **Human kill:** exposed on the Nexus HITL channel (Spec 04); a single operator action triggers the chosen
  kill level. Always available regardless of breaker state.
- **Dead-man's-switch:** the operator's liveness is an explicit heartbeat (HITL session activity, an
  acknowledged periodic ping, or an external check-in). If no operator liveness signal is observed within
  `DEADMAN_TTL` (configurable; e.g. a multiple of the longest expected away-window), the gate AUTO-de-risks:
  transition to RESTRICTED→HALTED, place no new orders, and — because every leveraged position already
  carries a venue-native bracket/stop (§5.2) — open risk is bounded venue-side without the system alive.
  The de-risk action is itself a durable, audited event.
- **Testable:** (a) a human kill event from the HITL surface halts within the 5s budget and is audited with
  operator identity; (b) advancing the clock past `DEADMAN_TTL` with no liveness signal drives the breaker to
  HALTED and blocks new orders; (c) a liveness signal before `DEADMAN_TTL` resets the timer and does NOT halt.

**Interaction with C9 (`02-plans` C9 → CFTC Reg 166.3-shaped minimums).** Own-account autonomy at the bounded
rung carries the supervisory-procedure minimums: the kill switch + dead-man's-switch + the immutable audit
trail (§8) ARE the supervisory controls the Reg-166.3 shape requires. The designated supervisor is the founder
(SINGLE-OPERATOR); the audit trail is the evidence.

---

## 8. PACT Mapping — Gate AND Audit Anchor Are One Object

The gate is PACT's `GovernanceEngine.verify_action()` (`05 §2`): one call both DECIDES and EMITS the audit
anchor. They are not two systems to keep in sync.

| `dispose` verdict | PACT `verdict.level` | Behavior |
|---|---|---|
| `PASS` | `auto_approved` | proceeds to adapter (Rung-3 envelope-permitted) |
| `MODIFY` | `flagged` | proceeds downsized; warning persisted |
| `HITL_REQUIRED` | `held` | `GovernanceHeldError`; routed to Nexus HITL; order NOT sent |
| `REJECT` | `blocked` | `GovernanceBlockedError`; order NOT sent; reason logged |

- **Frozen context (anti-self-modification):** agents get `engine.get_context(...)` → `GovernanceContext(frozen=True)`,
  never the engine. `ctx.posture = AUTONOMOUS` raises `FrozenInstanceError` (`05 §2`). This IS the §1 invariant
  in code: the LLM cannot widen its own envelope.
- **NaN/Inf validation** lives in PACT's financial-dimension check (`math.isfinite()` on all numeric context,
  `05 §2`); the gate MUST route every `OrderIntent` numeric field through it — no parallel un-validated cost path.
- **Monotonic tightening** (`05 §3.3`): automatic narrowing (drawdown) is allowed; widening requires a signed,
  dated Ed25519 envelope (90-day expiry, fail-closed). An agent proposing `set_role_envelope` wider raises.
- **Audit anchor (`05 §6`):** every verdict emits a SHA-256 hash-chained `AuditChain` anchor with the 8 regulator
  fields (`07 §8.3` / `05 §6.2`): triggering input, agent reasoning, classical signal values, proposed action,
  human approval event, execution confirmation, post-trade attribution, any override+rationale. `blocked`/`held`
  verdicts route to the highest-durability tier (`TieredAuditDispatcher`, `05 §6.3`).
- **Retention seam (C8-adjacent, `05 §6.4`):** the PACT `AuditChain` is the integrity primitive (bounded,
  in-memory hash chain); the durable 7-year home is DataFlow's point-in-time store — the SAME C8 seam Spec 01
  owns. **DataFlow canonical is the ONLY source for any as-of decision-time read of risk/portfolio state**
  (C8); the NautilusTrader catalog is write/replay-only and is NEVER read by `dispose`.

**Surveillance / path-compliance (`07 §8.5`, `05 §7`):** MNPI information-barrier, wash/churn/cross-strategy-
coordination detection run IN-LINE inside `dispose` (non-bypassable because the gate is). The classical ML
layer computes the pattern SCORE (`10 §12`); the gate turns the score into a fail-closed verdict and anchors it.
A `critical` observation escalates via PACT N5 `ObservationSink` → Nexus HITL.

---

## 9. Error / Rejection Taxonomy

`dispose` returns a typed `RiskVerdict`; on non-PASS, `failing_gate` is one of (each maps to a testable §3–§7
gate): `nan_inf` · `missing_input` · `internal_error` · `schema_invalid` · `position_cap` · `asset_class_cap` ·
`leverage_cap` · `net_exposure_cap` · `order_notional_cap` · `var_limit` · `cvar_limit` · `drawdown` ·
`missing_venue_stop` · `stress_correlation` · `venue_cap` · `breaker_halted` · `stale_state` ·
`surveillance_block` · `mnpi_barrier` · `envelope_violation` · `posture_ceiling`. Each carries the failing
check name, current value, and the allowed limit (Spec 02 §8 `RiskGateRejection` shape). Naming the gate that
fired is mandatory — a bare REJECT with no `failing_gate` is BLOCKED (`rules/zero-tolerance.md` Rule 3a typed
guard).

---

## 10. Framework Mapping

| Risk function | Kailash framework | Rationale |
|---|---|---|
| The `dispose` gate + audit anchor | **PACT** `GovernanceEngine.verify_action` | gate and record one fail-closed object (`05 §2`) |
| Breaker/kill state machine + crash-durable recovery | **Core SDK** in-memory state + **DataFlow** durable event log | < 10ms hot path + C3 crash recovery |
| Sizing (quarter-Kelly, vol-target), VaR/CVaR, stress-correlation | **Kailash ML** risk/optimization nodes | no raw scipy/numpy (`10 §12`) |
| Per-strategy halt (breaker → suspend) | **PACT** N3 plan suspension | LLM observes, cannot self-resume (`05 §3.4`) |
| Immutable audit trail (8 fields, tiered durability) | **PACT** `AuditChain` + **DataFlow** 7-yr store (C8) | tamper-evident integrity + long-horizon retention (`05 §6`) |
| Human kill + dead-man's-switch surface | **Nexus** HITL channel + this gate | C6 human-operable + operator-absence de-risk |
| Envelope widening (signed, dated) | **PACT** signed Ed25519 envelope | monotonic tightening; only human widens (`05 §3.3`) |

**The gate does NOT use Kaizen.** Kaizen is the LLM reasoning plane only; its output is an input to the gate
(`07 §10`). The separation is architectural, enforced by the frozen `GovernanceContext`.

---

## 11. Cross-References & Open Seams

- **Spec 01 (data-spine):** owns the C8 hot-store seam + the as-of read contract the durable audit/state store
  resolves through. `dispose` reads in-memory state only; the async sync task reads DataFlow canonical (C8).
- **Spec 02 (instrument/execution):** owns `OrderIntent`/`Fill`/`Position`, the venue-native order-type map
  (§5.2 brackets), the execution router that calls this gate (§6 step 4), and C6 venue caps (§9.2). This spec
  owns the `RiskEngine` methods spec 02 §8 cites (`compute_kelly_fraction`, `stress_correlation_check`,
  `venue_exposure_check`) + adds `dispose` as the single entry point.
- **Spec 04 / Spec 06 (agent desk / evolve + leakage):** own the autonomy-ladder rungs and the FORWARD
  live-paper track-record clock (D-RT1) this gate READS for §5.1; this gate enforces the rung's envelope but
  never advances the rung.
- **C9:** the kill + dead-man's-switch + immutable audit trail are the Reg-166.3-shaped supervisory minimums for
  own-account bounded autonomy (§7.2).

**Length note (`rules/specs-authority.md` Rule 8):** this file is ~370 lines (verified `wc -l`), over the
300-line guidance. **Recommended sub-split** at the next edit touching §5–§7: `07a-disposer-sizing.md`
(§1–§5 — the single-call contract, fail-closed discipline, hard limits, D-RT3 sizing) +
`07b-breakers-kill-switches.md` (§6–§8 — circuit-breaker C3 crash-durability, C6 kill + dead-man's-switch,
PACT mapping), with §9–§11 (taxonomy, framework map, cross-refs) staying in `07a`. The overage is justified
for the initial authoring pass: §3/§4/§5/§6/§7 are each a NAMED+TESTABLE C-constraint section whose
DO/limit-table content is load-bearing and non-decomposable mid-section; splitting now would fragment the
single `dispose` contract across two files before `/todos` has consumed it once.
