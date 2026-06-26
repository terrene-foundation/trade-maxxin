---
domain: evolve-loop
version: 1.0.0
authority: 00-scoping.md + 00-decisions-ratified.md
ratified: 2026-06-25
---

# Spec 05 — Evolve Loop: Self-Evolving Strategies (THE USP core)

> Single source of domain truth for /todos. DO NOT edit without updating the
> authority files first. Every C-constraint here is a NAMED + TESTABLE gate so
> /redteam can verify code matches. Self-attesting "the loop evolves" is NOT a
> gate; the named tests below are.

Source authority: `01-analysis/01-research/12-evolve-mechanism.md` (Track A/B
split, EVOLVE-BLOCK discipline, GT-Score, FinMem memory, Oracle-Fallacy defense);
`01-analysis/02-framework-mapping/01-kaizen-agent-desk.md` §9–§13 (cyclic Core-SDK
workflow + Kaizen optimization surface, import-verified vs `kailash-kaizen 2.3.0`);
`02-ml-quant-layer.md` §6/§10 (Track-B engines, RL scope). Siblings:
`03-strategies.md` (taxonomy, typed handoff, IC bands), `01-data-spine.md` (as-of
contract, C8/C3), `02-instrument-execution.md` (D-RT3 pre-trade gate).

---

## §1 Binding Ratifications (this domain's slice)

**D-RT1 — Forward-live-paper is the ONLY promotion evidence (NAMED + TESTABLE, §4).**
Promotion of an evolved strategy to live capital is gated on FORWARD LIVE-PAPER
performance, NEVER on a backtest the LLM could have leaked. A backtest is an
internal diagnostic and a candidate FILTER only — it can REJECT but never PROMOTE.
A model-version upgrade auto-demotes each LLM strategy one autonomy rung AND
restarts its post-cutoff forward clock from zero (§4.3).

**D-RT2 — Track A is THE differentiator; build at all costs.**
Track A (LLM strategic evolution — hypothesis → backtest-filter → forward-paper →
promote; reflection/self-critique on losers) is the headline USP. Track B
(classical model retraining) is necessary hygiene and MUST NOT be positioned,
value-ranked, or sequenced AS the evolve mechanism (§2.3). Leakage discipline is
the moat-enabler, not a competing story.

**D-RT4 — Regime-stratified promotion is a HARD gate; alpha-decay AUTO-derisks.**
A candidate MUST show positive forward performance across ≥2 distinct regimes
before promotion (§4.4). Alpha-decay monitoring is automatic and reduces capital
without human action (§6).

C10 (deep-memory belief audit) is owned in full here (§7). C3 (import sweep), C5
(CI-aware ladder gates), C8 (hot-store seam) are referenced where they bind this
domain and cross-referenced to their owning specs.

---

## §2 Two Tracks — Conceptually Clean, Never Conflated

### 2.1 Track A — LLM Strategic Evolution (the USP)

LLM generates strategy HYPOTHESES (a factor + rationale + expected regime +
expiry + testability), an adversarial critic challenges them before any compute
is spent, a DETERMINISTIC backtest filters, then forward-live-paper is the sole
promoter. Postmortem self-critique on losers feeds layered memory. This is where
generative intelligence lives. Maps to a cyclic Core-SDK workflow whose REASONING
nodes are Kaizen agents and whose EVALUATION nodes carry NO LLM (§3, §5).

### 2.2 Track B — Classical Model Retraining (hygiene, not the headline)

Drift detection → retrain-decision → retrain on fresh point-in-time data →
shadow-validate → capital-throttled redeploy. This keeps signal models current as
microstructure shifts. It is the disciplined substrate BENEATH Track A. Engines
map to kailash-ml `DriftMonitor` / `TrainingPipeline` / `ModelRegistry` +
Kaizen `RetrainingDecisionAgent` (owned in `02-ml-quant-layer.md` §6; referenced
here for the loop topology only).

### 2.3 Anti-Conflation Gate (NAMED + TESTABLE — C-EVO1)

Track B MUST NOT be presented as the evolve mechanism. **Test C-EVO1:** a
docs/spec lint asserts the USP/value sections name Track A (LLM hypothesis
evolution + reflection) as the differentiator and Track B as hygiene; any
artifact ranking Track B as the headline evolve mechanism is a finding. The
build-wave sequencer (`03-strategies.md` §2.3) MUST sequence Track A as
load-bearing; a plan that ships Track B retraining without Track A's
hypothesis→forward-paper loop is a C-EVO1 violation.

---

## §3 The Track-A Evolve Cycle — Stage Contract

One evolution cycle is a cyclic Core-SDK workflow (`WorkflowBuilder` + runtime
convergence detection on the fitness metric). Stages, their node kind, and the
LLM/deterministic boundary:

| # | Stage | Node kind | LLM? | Output contract |
|---|-------|-----------|------|-----------------|
| 1 | StrategyIdeator | `IterativeLLMAgentNode` (Kaizen) | YES | hypothesis payload (§3.1) |
| 2 | HypothesisCritic | `LLMAgentNode` (Kaizen, adversarial) | YES | approved bool + flaw list |
| 3 | StrategyCoder | deterministic Core-SDK node | NO | executable strategy, param-budget-capped |
| 4 | Backtester | deterministic Core-SDK node (NautilusTrader) | NO | aggregate fitness ONLY (§3.2) |
| 5 | OOSGate | structural Core-SDK check | NO | pass/fail on generalization ratio |
| 6 | PostMortem | `LLMAgentNode` (Kaizen) | YES | failure classification + memory update (§7) |
| 7 | MemoryUpdate | Kaizen memory-tier write | NO* | routed lesson (LLM picks layer in §6 of this stage's input) |
| 8 | ForwardPaperEnroll | PACT autonomy-ladder enroll | NO | live-paper enrollment record (§4) |

\*Stage 7 stores whatever the LLM decided; the routing DECISION is the LLM's
(stage 6 output), the WRITE is dumb. No if/else on P&L anywhere in stages 1/2/6.

### 3.1 Hypothesis Payload (StrategyIdeator → Critic → Coder)

```
Field              Type            Description
────────────────────────────────────────────────────────────────
hypothesis_type    str enum        momentum | mean-reversion | event-driven |
                                   regime-specific | correlation | carry
factor_statement   str             The factor + predicted market MECHANISM
                                   (NOT "momentum works" — a verifiable mechanism)
expected_regime    str             Regime under which it should outperform
failure_modes      list[str]       Conditions under which it is expected to fail
testability        str             How to detect it working/failing in LIVE trading
expiry             date            When to re-test or retire this hypothesis
param_budget       int             ≤20 named tunable params (C-EVO2 cap)
```

The StrategyIdeator reasons over deep + intermediate memory (§7) + current regime
(from classical layer, §5.2 of `03-strategies.md`) + the last N evolution
attempts with outcomes. It emits a hypothesis, NOT code. Price-prediction output
fields are BLOCKED (no `price_target`) — inherits `03-strategies.md` §5.3.

### 3.2 Backtest Returns AGGREGATES ONLY (NAMED + TESTABLE — C-EVO3)

The Backtester tool (stage 4) MUST return aggregate fitness metrics only —
GT-Score, walk-forward Sharpe, Calmar, max-drawdown, regime-stratified breakdown
— NEVER the raw P&L time-series or per-trade ledger. **Test C-EVO3:** a
tool-boundary validator (`ToolValidationFunc` on the backtest tool) asserts the
returned dict contains only the allowlisted aggregate keys; a raw-series key is a
hard rejection. Rationale: a raw series is a surface the LLM could mine for
look-ahead, re-introducing the leakage D-RT1 forbids. This is enforced at the
tool implementation, not as an LLM decision.

### 3.3 EVOLVE-BLOCK Mutability Discipline (NAMED + TESTABLE — C-EVO4)

Only delimited strategy-logic regions are mutable across cycles; the harness, data
loading, and PnL accounting are IMMUTABLE. Maps to Core-SDK node parameterization:
the workflow execution layer IS the immutable harness; mutable logic lives only in
the strategy node's declared parameters. **Test C-EVO4:** the StrategyCoder node
asserts every mutation diff touches only the parameter surface (the EVOLVE-BLOCK
equivalent); a mutation that edits the backtest/fitness/data-load path is a hard
rejection. This is THE structural guarantee that the LLM cannot game the fitness
function by editing the measurement.

---

## §4 D-RT1 — Forward-Live-Paper Promotion Gate (NAMED + TESTABLE — keystone)

This is the load-bearing invariant of the whole domain. A candidate's path to
live capital:

```
Hypothesis → Critic-approve → Backtest-FILTER (reject only) → OOS-gate (reject only)
  → ForwardPaperEnroll (rung 0)
  → forward live-paper, post-cutoff clock running
  → autonomy-ladder rungs earned ONLY on forward performance (§4.2)
  → live capital, capital-throttled (§4.5)
```

### 4.1 Backtest Can REJECT, Never PROMOTE (C-EVO5)

**Test C-EVO5:** the promotion record for any live-capital strategy MUST cite a
forward-paper track-record id with ≥ the configured minimum forward window; a
promotion record citing a backtest metric as its promotion evidence is a hard
gate failure at `/release` (compliance checklist, C9-adjacent). Backtest metrics
MAY appear in the REJECTION record (a candidate filtered out pre-paper) but MUST
NOT appear in any PROMOTION record. Mechanically: grep the promotion record for a
backtest-metric provenance tag → any hit = CRITICAL.

### 4.2 Autonomy Ladder — Rungs Are Forward-Only (C5-aligned)

Rungs (from `12-evolve-mechanism.md` §4.5, enforced by PACT per
`03-strategies.md` §6 and the autonomy-ladder spec):

```
rung 0  paper-only (no capital)           — entry on OOS-gate pass
rung 1  0.1% account risk                 — N forward days, positive forward GT-Score
rung 2  0.5% account risk                 — sustained forward IC ≥ band (§8 of 03)
rung 3  2% account risk                   — regime-stratified pass (D-RT4, §4.4)
rung 4  full sizing                        — HITL approval + CI-green (C5)
```

Each promotion is PACT-gated, HITL-approved, immutably audited. The forward
window per rung is a config constant; promotion requires CI-green AND the forward
track record (C5: CI-aware, pre-committed gates). **Test (C5):** autonomy
promotion call asserts (a) CI status green, (b) forward-track-record length ≥
rung threshold, (c) HITL approval record present. Any missing → promotion blocked.

### 4.3 Model-Version Upgrade Auto-Demotes + Restarts Clock (NAMED + TESTABLE — C-EVO6)

When the LLM model version backing a strategy changes (provider model id from
`.env` differs from the strategy's recorded `model_version`), the strategy is
auto-demoted ONE rung AND its post-cutoff forward clock restarts from zero — the
prior model's forward record does not transfer to the new model. **Test C-EVO6:**
a startup + scheduled reconciliation job compares each live strategy's recorded
`model_version` against the active `.env` model id; a mismatch with no
corresponding demotion + clock-reset record in the audit log is a finding. The
demotion is a structural config-branch on `model_version` inequality (permitted
exception #5 of `agent-reasoning.md`), NOT an LLM decision.

### 4.4 Regime-Stratified Promotion (NAMED + TESTABLE — C-EVO7, D-RT4)

**Test C-EVO7:** promotion to rung 3+ requires the forward-paper record to show
positive performance in ≥2 distinct regimes (regime label sourced from the
classical HMM + LLM payload, `03-strategies.md` §4/§5). A candidate with strong
average forward performance concentrated in ONE regime is blocked at rung 3 — it
is an implicit regime bet, not durable alpha. The gate reads the regime-stratified
breakdown produced by the backtester (§3.2) AND the forward-paper attribution; the
PROMOTION decision uses only the forward breakdown.

### 4.5 New-Strategy Capital Throttle (C-EVO8)

**Test C-EVO8:** every newly-promoted strategy enters at the minimum rung capital
and scales only on forward-confirmed performance; an order-generation path that
sizes a sub-N-day-forward strategy above its rung cap is a hard pre-trade gate
failure (composes with D-RT3 sizing, `02-instrument-execution.md` §8). The
multiple-testing defense: a candidate cannot promote to live unless it shows
positive GT-Score in ≥3 of the 4 most recent walk-forward windows (filter stage)
AND clears the forward gate (promotion stage).

---

## §5 Overfitting Guards — GT-Score, OOS, Multiple-Testing

### 5.1 Fitness Function Is GT-Score, NOT Raw Sharpe (NAMED + TESTABLE — C-EVO9)

The evolutionary fitness function MUST be GT-Score (or an equivalent
significance-gated objective), NOT raw Sharpe. GT-Score = (μ · ln(z) · r²) / σ_d
where μ = mean return/obs, ln(z) = significance vs benchmark, r² = return
consistency (penalizes outlier-trade reliance), σ_d = downside deviation. This is
a BUILD item — no kailash-ml GT-Score engine exists (custom fitness fed to
`GeneticOptimizationStrategy`, `01-kaizen-agent-desk.md` §9 ledger). **Test
C-EVO9:** the optimization-strategy config asserts `fitness_fn == "gt_score"` (or
the registered significance-gated id); a config wiring `fitness_fn == "sharpe"`
into the evolutionary loop is a finding. Raw Sharpe optimizes for spurious
patterns (it produces higher TRAINING returns precisely because it noise-fits).

### 5.2 Out-Of-Sample Gate — Walk-Forward + Regime-Conditioned (C-EVO10)

**Test C-EVO10:** every candidate passes walk-forward validation (train /
validate / held-out test, test window NEVER touched in development) with
regime-conditioned segmentation before reaching forward-paper enrollment. The OOS
gate threshold is a generalization-ratio config constant (test/train degradation).
A candidate optimized on validation but failing the held-out test is rejected
pre-paper. This is a REJECTION filter (§4.1), not a promotion signal.

### 5.3 Multiple-Testing Correction (C-EVO11)

When the loop generates and tests K candidates, ~K·α appear significant by chance.
**Test C-EVO11:** the population scorer applies a multiple-testing correction
(Benjamini-Hochberg FDR or Bonferroni) across the tested-candidate population
before any candidate advances to forward-paper; the GT-Score ln(z) significance
gate is the per-candidate complement. The number of tested candidates (trial
count for the correction) is sourced from the experiment-tracker child-run count
(kailash-ml `ExperimentTracker` nested runs, `02-ml-quant-layer.md` §8) — never
hand-counted.

### 5.4 Param-Budget Cap (C-EVO2)

**Test C-EVO2:** the StrategyCoder node rejects any candidate exceeding 20 named
tunable parameters (`param_budget` field, §3.1). More parameters = more overfit
surface; the cap is structural.

---

## §6 Track-B Drift → Retrain → Capital-Throttle Loop + Alpha-Decay Auto-Derisk

Topology only (engines owned in `02-ml-quant-layer.md` §6):

```
DriftMonitor (covariate, kailash-ml) + desk performance-drift node (rolling IC/CUSUM)
  → RetrainingDecisionAgent (Kaizen, LLM-first — no blind retrain)
  → TrainingPipeline.train → shadow in ModelRegistry
  → validate on held-out recent → capital-throttled redeploy
```

### 6.1 Alpha-Decay Auto-Derisk Ladder (NAMED + TESTABLE — C-EVO12, D-RT4)

Decay monitoring runs continuously on live strategies and AUTO-reduces capital
without human action:

```
stage 1  rolling-30d Sharpe declining (2σ below baseline) → reduce size 50%
stage 2  forward Sharpe negative 30 days                  → halt new positions, wind down
stage 3  forward Sharpe negative 60 days                  → retire from live, queue reanalysis
```

**Test C-EVO12:** a scheduled monitor reads each live strategy's rolling forward
Sharpe + rolling-90d IC; a strategy meeting a derisk-stage threshold with no
corresponding capital-reduction record within one monitoring cycle is a finding.
The derisk is automatic (config-branch on the metric threshold — a numeric safety
guard, permitted exception #4 of `agent-reasoning.md`), NOT an LLM or HITL
decision; the LLM/HITL is informed, not gating, for derisk-DOWN actions.

### 6.2 RL Scope Fence (C-EVO13)

RL is NOT the evolve mechanism. **Test C-EVO13:** any RL policy in the system is
scoped to execution optimization or position sizing only (bounded reward, short
horizon); an RL policy wired into strategy generation or signal direction is a
scope violation (LLMs + classical signals own alpha; RL owns execution per
`02-ml-quant-layer.md` §10). Non-stationarity makes RL unsuitable as the primary
multi-year evolution mechanism.

---

## §7 C10 — Deep-Memory Beliefs: Evidence-Tagged + Scheduled Audit (NAMED + TESTABLE)

THE memory-integrity invariant. Layered memory (FinMem) maps to Kaizen tiers:
shallow→`WarmMemoryTier`+`VectorMemory` (intraday), intermediate→same medium-decay
(swing), deep→`ColdMemoryTier`+`VectorMemory` (position), narrative graph→
`KnowledgeGraphMemory` (`01-kaizen-agent-desk.md` §5).

### 7.1 Every Belief Carries Evidence Tags (C10-a)

Every deep-memory belief node MUST carry: `regime` (regime it was formed under),
`dates` (the date range of supporting episodes), `signal_values` (the observed
signal/feature values that grounded it), `source` (episode/trade ids), `timestamp`
(formation time), `evidence_id` (link to the grounding episodes). **Test C10-a:**
the memory-write wrapper rejects any deep-memory write missing any of these
fields; a belief node on disk lacking a complete evidence tag set is a finding.

### 7.2 A Lesson Earns Deep Memory Only After ≥N Independent Confirmations (C10-b)

A postmortem lesson does NOT enter deep memory on first occurrence. It accrues in
intermediate memory and is PROMOTED to deep memory only after it has correctly
PREDICTED ≥N independent subsequent outcomes (N a config constant, default 3).
**Test C10-b:** the memory promotion path asserts a `confirmation_count ≥ N` with
N distinct `evidence_id`s before a deep-memory write; a deep belief with
`confirmation_count < N` is a finding. This is the defense against encoding a
single coincidence as a durable structural belief.

### 7.3 Scheduled Belief Audit Expires Failing Beliefs (C10-c)

A scheduled audit job (default weekly) re-tests every deep-memory belief against
current empirical evidence: a belief conditioned on regime R should predict
outperformance when R is detected; if its forward predictive accuracy has decayed
below threshold, the belief is EXPIRED (marked inactive, removed from the
StrategyIdeator's active context), not silently decayed toward zero. **Test
C10-c:** the audit job emits an expiry record for each failing belief; a deep
belief whose evidence has failed re-validation but remains active past one audit
cycle is a finding. Expiry is recorded (audit trail), never a silent drop.

### 7.4 Oracle-Fallacy Defense — Point-In-Time Memory Retrieval (C10-d)

Memory retrieval MUST be point-in-time: when a past episode is surfaced to the
LLM, only information available at that episode's decision `timestamp` is exposed
— never outcome-time analysis or post-hoc narrative. This is the memory-layer
analogue of the data-spine as-of contract (`01-data-spine.md` §1). The mechanism
is the outcome-embargo wrapper (the single most important custom memory piece per
`01-kaizen-agent-desk.md` §5/§10): every episodic entry is stamped
`available_from`, retrieval filters `available_from ≤ query_timestamp`. **Test
C10-d:** a memory-retrieval test enrolls an episode with a known
outcome-timestamp, queries as-of a pre-outcome decision time, and asserts the
outcome-time fields are absent from the surfaced record; any leak of future
information is a hard failure. Point-in-time enforcement of the DATA itself lives
at DataFlow (C8, `01-data-spine.md`); Kaizen's contribution is the embargo tag +
retrieval filter.

---

## §8 Kailash Framework Mapping (Evolve-Loop Surface)

Grounded in `01-kaizen-agent-desk.md` §9–§10 (import-verified, `kailash-kaizen
2.3.0`). Engine-method-calls wrapped in desk-authored Core-SDK nodes — NOT
pre-built nodes.

| Evolve-loop need | Kailash surface | OOTB / BUILD |
|------------------|-----------------|--------------|
| Cyclic evolution workflow | Core-SDK `WorkflowBuilder` + runtime convergence | OOTB |
| StrategyIdeator (hypothesis gen) | `IterativeLLMAgentNode` / `Delegate` over memory | OOTB |
| HypothesisCritic (adversarial) | `LLMAgentNode`, second adversarial signature | OOTB |
| Population / MAP-Elites mutation | `GeneticOptimizationStrategy` (LLM as mutation guide) | OOTB |
| Reflection accumulation | `FeedbackSystem` + `LearningEngine` | OOTB |
| Layered memory (shallow/inter/deep) | Kaizen `Warm/ColdMemoryTier` + `VectorMemory` + `KnowledgeGraphMemory` | OOTB |
| HITL gate (every promotion) | `HumanInLoopStrategy` + `BaseAgent.ask_user_question` + Nexus delivery | OOTB |
| Track-B drift/retrain | kailash-ml `DriftMonitor`/`TrainingPipeline`/`ModelRegistry` + Kaizen `RetrainingDecisionAgent` | OOTB |
| **GT-Score fitness fn** | custom fed to `GeneticOptimizationStrategy` | **BUILD** |
| **Backtest engine (NautilusTrader)** | custom deterministic Core-SDK eval node | **BUILD** |
| **Outcome-embargo wrapper** | custom memory-write stamp + retrieval filter (C10-d) | **BUILD** |
| **`run_backtest` aggregates-only guard** | `ToolValidationFunc` on backtest tool (C-EVO3) | **BUILD** |

### 8.1 Phantom Citations — DO NOT BUILD AGAINST

Per `01-kaizen-agent-desk.md` §13, these resolve against NO installed surface;
the real shape is registered nodes / `BaseAgent` wrappers:
`from kaizen.orchestration.pipeline import Pipeline` (no such module in 2.3.0 —
`Pipeline` lives in the separate `kaizen-agents` package),
`workflow.add_node("KaizenAgent", ...)` (no `"KaizenAgent"` registered node),
`NexusHITLGate` / `HITLNode` (HITL is `HumanInLoopStrategy` + `ask_user_question`).
**C3 binding (NAMED + TESTABLE):** the framework import-verification sweep
(`01-data-spine.md` §9, GO/NO-GO first shard) MUST import-verify every node-string
and engine-method this domain wires BEFORE any evolve-loop node ships; the
`kaizen.nodes.rag` package-root import friction + the `kaizen-agents` install
decision are resolved in that sweep, not assumed.

---

## §9 LLM-First Compliance (this domain)

Every decision surface in the evolve loop reasons via LLM cognition; the only
conditionals are structural (config-branch on `model_version`/regime enum, numeric
derisk safety guards, output formatting, tool-result parsing) — all permitted
exceptions of `agent-reasoning.md`. Specifically: PostMortem `failure_type` is an
LLM OutputField, NEVER an `if pnl < 0` branch; StrategyIdeator hypothesis
generation has no pre-classification of memory before `self.run()`; MemoryUpdate
layer-routing is the LLM's decision (the write is dumb). The model-version
auto-demote (§4.3) and alpha-decay derisk (§6.1) ARE config/safety branches —
permitted, NOT reasoning about input content. Custom agent loops are BLOCKED;
route to kailash-kaizen.

---

## §10 C-Constraint Testability Index (this domain)

| Constraint | Description | Test/Gate |
|-----------|-------------|-----------|
| C-EVO1 | Track A is the differentiator; B is hygiene | Docs/spec lint: USP names Track A; B-as-headline = finding |
| C-EVO2 | Param-budget cap ≤20 | StrategyCoder rejects >20 named params |
| C-EVO3 | Backtest returns aggregates only | `ToolValidationFunc`: raw-series key = hard reject |
| C-EVO4 | EVOLVE-BLOCK mutability | StrategyCoder rejects mutation of harness/fitness/data path |
| C-EVO5 | Backtest rejects, never promotes | Promotion record cites forward-paper id; backtest-metric provenance in promotion = CRITICAL |
| C-EVO6 | Model-version auto-demote + clock reset | Reconcile job: `model_version` mismatch w/o demotion record = finding |
| C-EVO7 | Regime-stratified promotion (D-RT4) | Rung-3+ requires ≥2-regime forward positivity |
| C-EVO8 | New-strategy capital throttle | Sub-N-day strategy sized above rung cap = pre-trade gate fail |
| C-EVO9 | GT-Score fitness, not raw Sharpe | Optimization config asserts `fitness_fn==gt_score`; `sharpe` = finding |
| C-EVO10 | OOS walk-forward + regime-conditioned | Held-out test failure = pre-paper rejection |
| C-EVO11 | Multiple-testing correction | FDR/Bonferroni across population; trial count from ExperimentTracker child-runs |
| C-EVO12 | Alpha-decay auto-derisk (D-RT4) | Threshold met w/o capital-reduction record in one cycle = finding |
| C-EVO13 | RL scope fence | RL in strategy/signal generation = scope violation |
| C10-a | Beliefs evidence-tagged | Deep-memory write missing regime/dates/signal_values/source/timestamp/evidence_id = finding |
| C10-b | ≥N confirmations for deep memory | Deep belief with `confirmation_count<N` = finding |
| C10-c | Scheduled belief audit + expiry | Failing belief active past one audit cycle = finding |
| C10-d | Oracle-fallacy point-in-time retrieval | Future-info leak in as-of retrieval = hard failure |
| C3 | Import-verification sweep (owned in 01 §9) | Every evolve-loop node-string/method import-verified GO/NO-GO before ship |
| C5 | CI-aware forward-only ladder gates | Promotion requires CI-green + forward track record + HITL record |
| C8 | Hot-store as-of reads (owned in 01 §10) | Evolve-loop as-of reads assert DataFlow; NautilusTrader catalog write/replay only |

---

## §11 Cross-Spec Seams (owned elsewhere — referenced, not restated)

- **Typed LLM↔classical handoff** (`bl_views`, `regime_label`, `thesis_approved`)
  — `03-strategies.md` §5. The evolve loop consumes regime context from §5.2 and
  the StrategyIdeator's hypotheses feed strategies that emit §5.1 payloads.
- **D-RT3 pre-trade sizing gate** (quarter-Kelly, bracket/stop, stress-correlation
  cap, per-venue survivability) — `02-instrument-execution.md` §8 / `03` §4.2. The
  capital-throttle (§4.5) composes with this gate; it does not re-implement it.
- **As-of read contract + C8 hot-store seam + C3 sweep** — `01-data-spine.md` §1,
  §9, §10. Point-in-time memory retrieval (§7.4) is the memory analogue; the DATA
  point-in-time enforcement is DataFlow's.
- **Track-B retraining engines + RL execution scope** — `02-ml-quant-layer.md` §6,
  §10. This spec owns the loop topology; the ML spec owns the engines.
- **Meta-allocator** (capital across the strategy portfolio) — `03-strategies.md`
  §6. The evolve loop produces strategies; the meta-allocator allocates across
  them.

---

## §12 Recommended Sub-Split (if this file later exceeds ~300 lines)

Currently ~300 lines. If the evolve domain grows (e.g. detailed live-paper
operating procedures, full MAP-Elites/island-model population mechanics, or
graph-memory schema), recommend splitting into:

- `05a-evolve-track-a.md` — §2–§5 (Track-A cycle, promotion gate, overfitting guards)
- `05b-evolve-memory.md` — §7 (C10 deep-memory belief discipline)
- `05c-evolve-trackb-decay.md` — §6 (Track-B retrain + alpha-decay derisk)
