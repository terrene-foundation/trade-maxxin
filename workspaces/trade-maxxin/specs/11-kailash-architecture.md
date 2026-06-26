# Spec 11 — Kailash Architecture: Framework Map · Build Sequence · Import-Sweep Gate (C3)

**Domain:** the build architecture — the eight-layer system, the per-layer Kailash framework
binding, the C3 framework import-execution verification sweep (the GO/NO-GO first shard), the named
genuine must-builds, and the phased build sequence. This is the authority `/todos` decomposes into
waves and shards; it does NOT re-describe each domain (the sibling specs do — `01-data-spine.md`,
`02-instrument-execution.md`, `03-strategies.md`, `04-agent-desk.md`, `05-evolve-loop.md`,
`06a/06b`, `07-risk-gate.md`, `08-autonomy-ladder.md`, `09-governance-compliance.md`). It owns the
*cross-cutting* concerns those specs share: which framework owns what, what must be built vs used
as-is, and in what order it ships.

**Authority:** `01-analysis/00-scoping.md` (LOCKED D1–D4) + `02-plans/00-decisions-ratified.md`
(ratified D-RT1…D-RT4, SINGLE-OPERATOR, still-binding C3/C5/C6/C8/C9/C10). Consolidates
`01-analysis/03-synthesis/03-architecture-vision.md` + the five framework mappings
(`02-framework-mapping/01`–`05`). Per `spec-accuracy.md` MUST-1, every framework-surface citation
here is tagged by verification state and gated behind C3; no phantom citation is authoritative.

---

## §1. The Eight-Layer System + Per-Layer Framework Owner

The desk is eight layers, top (information) to bottom (learning loop), with a hard deterministic
gate between the agent plane (L3) and execution (L5). Each layer names its Kailash owner. The one
load-bearing invariant: the line between **L3 (LLM agent desk)** and **L4 (PACT gate)** is a hard
wall — the LLM plane emits a typed `OrderIntent`, never calls an exchange, never computes a risk
number, never transitions the risk state machine upward; it receives a frozen `GovernanceContext`
so it structurally cannot widen its own envelope. Every order crosses `verify_action()`, which both
decides AND emits the audit anchor.

| #  | Layer                         | Owns                                                            | LLM/Classical            | Kailash owner                                       |
| -- | ----------------------------- | -------------------------------------------------------------- | ------------------------ | --------------------------------------------------- |
| L1 | Ingestion                     | Normalize info → `instrument_id`; bitemporal-stamp every datum | Neither (plumbing)       | Core SDK (triggers) → DataFlow (store)              |
| L2 | Feature / Signal              | Engineer features; train+serve GBDT signals; regime; calibrate | Classical                | ML (engines) + DataFlow (point-in-time features)    |
| L3 | LLM Agent Desk                | Read info, form+critique theses, classify regime, allocate     | LLM                      | Kaizen (agents/RAG/memory) + Core SDK (workflow)    |
| L4 | Decision + Deterministic Gate | thesis→sized `OrderIntent`; non-bypassable gate; audit anchor  | Classical gate; LLM props| PACT (`verify_action`) + ML (sizing/risk math)      |
| L5 | Execution                     | Route `OrderIntent` to venue adapter; idempotency, recon, SOR  | Classical                | Core SDK (router) + venue adapters                  |
| L6 | Learning / Evolve Loop        | Ideate→backtest(leakage-free)→critique→evolve; drift→retrain   | LLM (Track A) + Classical| Kaizen (evolve) + ML (retrain) + NautilusTrader     |
| L7 | HITL / UX                     | Dashboard, "discuss with me", approval queue, live P&L, LP     | Neither (channel)        | Nexus (API/CLI/MCP + websocket)                     |
| L8 | Governance / Audit            | Autonomy ladder, immutable audit, RBAC, surveillance, filings  | Classical                | PACT (envelopes/audit/clearance)                    |

**Cross-cutting spine (touches L2/L3/L4/L6):** the point-in-time data spine (DataFlow bitemporal).
Every as-of read resolves there — the C8 seam (`§5` below) binds this. **Align is DEFERRED**
(Phases 0–4 out of scope per ratified decisions + architecture-vision §11.9): no decision-path
component requires a custom-tuned model. In-scope trigger only: a *proven, measured, post-cutoff-validated*
need to fine-tune a narrow model — at which point Align gets its own mapping. Until then, no Align build.

**Framework-first boundary (per `framework-first.md` + `zero-tolerance.md` Rule 4):** raw
`lightgbm`/`scipy.ks`/`shap`/pandas/`optuna` BLOCKED → route through ML engines. Raw `hmmlearn`/
`ruptures`/River/`PyPortfolioOpt` BLOCKED as bare imports in desk strategy code → wrap under the
`kailash_ml.` allowlist prefix or a bounded Core SDK node. Raw FastAPI/Flask/websocket/JWT BLOCKED
→ Nexus. Raw RBAC/audit-table/autonomy-config BLOCKED → PACT. Raw SQL BLOCKED **except** the one
sanctioned `ConnectionManager` temporal-read module (`§4.1`, the keystone). LLM-first per
`agent-reasoning.md`: no `if/else` intent routing, keyword matching, regex, or dispatch tables in
any agent decision path — the only conditionals are structural (autonomy enum, numeric guards,
output formatting).

---

## §2. C3 — Framework Import-Execution Verification Sweep (NAMED · TESTABLE · GO/NO-GO FIRST SHARD)

**This is the FIRST `/implement` shard. NO other shard starts until C3 passes.** It is a
GO/NO-GO gate, not a task. Rationale (architecture-vision §0, §10 risk 3): ML and PACT were NOT
installed at analysis time; DataFlow carried a critical version skew. Multiple "framework-provided"
capabilities may shift to "must-build" once the pinned wheels are probed. The sweep converts every
`[DOCUMENTED]`/`[SKILL-DOC]` claim into `[VERIFIED]` or refutes it, then re-baselines the build
ledger BEFORE any timeline is drawn.

### §2.1 The sweep procedure (testable steps, in order)

1. **Pin every version** (resolve the open forks in `§6` FIRST): `kailash`, `kailash-kaizen`,
   `kaizen-agents`, `dataflow`, `kailash-nexus`, `kailash-ml`, `kailash-pact`. Pin in
   `pyproject.toml`; do NOT float.
2. **`pip install`** each pinned wheel into the project venv — including the two NOT installed at
   analysis time: `kailash-ml[all]` and `kailash-pact`.
3. **Import-probe every `[DOCUMENTED]`/`[SKILL-DOC]` symbol** named in the five mappings + the
   sibling specs. For each: `import` the symbol; for engine methods, probe the signature; for
   registered Core-SDK nodes, confirm the string name resolves in the `kailash` registry. Use the
   per-repo `tools/check_doc_api_examples.py`-style AST sweep (`spec-accuracy.md` MUST-7) over every
   doc/spec code fence — import / method-existence / ctor-kwarg / method-kwarg / cross-fence.
4. **Reconcile the phantom-API citations** (`§3` — assert each named phantom resolves against NO
   surface; assert each named real surface DOES resolve).
5. **Re-baseline the build ledger** (`§4`): for every refuted `[SKILL-DOC]` capability, move it from
   "framework-provided" to "must-build" and amend the affected spec SAME-SHARD (`specs-authority.md`
   Rule 5). Delete the refuted option-branch (e.g. DataFlow Option A vs B — `§6` item 1).
6. **Emit a verification record** — a journal entry + the durable receipt (the commit SHA) listing
   every probed symbol with its `[VERIFIED]`/`[REFUTED]` verdict per `verify-claims-before-write.md`
   MUST-1. An errored/empty probe is ZERO evidence, never a pass (`evidence-first-claims.md` MUST-3).

### §2.2 GO/NO-GO criteria (the gate's pass condition)

- **GO** ⟺ every load-bearing symbol the build ledger (`§4`) marks "use as-is" imports clean AND
  resolves AND its probed signature matches the spec citation.
- **NO-GO** if any load-bearing "use-as-is" symbol is absent/phantom/signature-mismatched: the
  capability is re-classified must-build, the ledger + spec amended, the timeline re-baselined
  same-shard, THEN re-run C3 to GO.
- An SDK defect found during the sweep (e.g. the Kaizen RAG package-root import friction, `§3`) is a
  GitHub issue + deep-dive fix per `zero-tolerance.md` Rule 4 — never a workaround. `kaizen.nodes.rag.__init__`
  raising on import is named upstream-fix, not route-around.

---

## §3. Phantom-API Reconciliation (the citations C3 MUST refute)

The mappings' import-probes corrected several phantom citations the research files carried. C3
asserts each phantom resolves against NO surface, and each replacement resolves. Building against a
phantom is BLOCKED (`spec-accuracy.md` MUST-1; `zero-tolerance.md` Rule 6).

| Phantom citation (DO NOT build against) | Reality (the real surface) |
| --------------------------------------- | -------------------------- |
| `from kaizen.orchestration.pipeline import Pipeline` | **No `kaizen.orchestration` module** in kailash-kaizen 2.3.0. `Pipeline` lives in the separate `kaizen-agents` package (`kaizen_agents.patterns.pipeline`) — install decision in `§6` item 2. |
| `workflow.add_node("KaizenAgent", ...)` | **No `"KaizenAgent"` registered node.** Use `LLMAgentNode` / `IterativeLLMAgentNode` / A2A nodes, or a custom `@register_node()` `BaseAgent` wrapper. |
| `NexusHITLGate` / `HITLNode` workflow nodes | **Not registered.** HITL = `HumanInLoopStrategy` + `ask_user_question` + Nexus delivery (handler pair + proposal record). |
| `FeatureEngineeringNode`, `HMMRegimeNode`, `LightGBMInferenceNode`, `HRPOptimizationNode` | **BRIEF-INVENTED — exist on NO kailash-ml surface.** Real shape: engine-method-calls (`FeatureStore.ingest`, `TrainingPipeline.train`, `DriftMonitor.check_drift`) wrapped in desk-authored Core-SDK nodes. |
| DataFlow 1.2.0 Fabric Engine / Derived Models / Retention / Events / Provenance | **ABSENT in installed `dataflow==1.2.0`** (`import dataflow.core.events`/`.provenance` → `ModuleNotFoundError`; `hasattr(DataFlow,'audit')` → `False`). The skill docs describe a different release line. `§6` item 1 is the version fork. |

**Real APIs confirmed importable at analysis time (kailash-kaizen 2.3.0 / dataflow 1.2.0 / kailash
2.1.0):** `BaseAgent`/`Signature`/`InputField`/`OutputField`, `SharedMemoryPool`, the memory tiers,
`SingleShot`/`MultiCycle`/`HumanInLoopStrategy`, A2A nodes, `GeneticOptimizationStrategy`/
`BayesianOptimizationStrategy`/`LearningEngine`/`FeedbackSystem`, `WorkflowBuilder`/`LocalRuntime`,
DataFlow `@db.model` + 11 generated nodes/model + Express + multi-tenancy + `ConnectionManager`.
**ML + PACT were NOT installed** — every ML/PACT citation is `[DOCUMENTED]`/`[SKILL-DOC]` until C3.

---

## §4. The Build Ledger — Use-As-Is vs Must-Build (re-baselined by C3)

The honest division (architecture-vision §8): the frameworks supply the entire agent + orchestration
+ memory + RAG + HITL + tool + evolution + governance + data substrate out of the box; we build only
the **trading-domain leakage-prevention discipline** + the **financial-correctness guardrails**.

### §4.1 The named genuine must-builds (each a FIRST-CLASS SHARD)

| Must-build | Why it is net-new | Owner layer / framework seam |
| ---------- | ----------------- | ---------------------------- |
| **Point-in-time keystone** (`ConnectionManager` + one isolated `_market_sql.py`) | The window-function as-of read (`ROW_NUMBER() OVER (PARTITION BY instrument_id … ORDER BY valid_time DESC, transaction_time DESC)` rank-1) is **NOT expressible in DataFlow Express**. This is the ONE sanctioned raw-SQL module — `?`-parameterized, identifier-validated, audit-surface-of-one. NOT a framework-first violation: it is the exact path kailash-ml's `FeatureStore` uses; the two share ONE `ConnectionManager` per process (pool-exhaustion defense). All WRITES still go through DataFlow bulk nodes; only the temporal READ drops to ConnectionManager. | L2/spine — DataFlow seam. Spec `01-data-spine.md`. |
| **Portfolio optimization** (MV/Black-Litterman/HRP/Kelly) | **No Kailash engine exists** — the LARGEST single build item. Wrap `PyPortfolioOpt`/`Riskfolio-Lib` as a desk-local Core-SDK `PortfolioOptimizationNode` v1, polars-native at the boundary (`interop.py` discipline), graduating to a `kailash_ml.portfolio.*` upstream engine. The Black-Litterman view payload (typed JSON in DataFlow → portfolio node) is the LLM→classical handoff and MUST be locked early (stable across node→engine graduation). | L4 — ML seam. Spec `07-risk-gate.md`. |
| **HMM regime node** | `hmmlearn` is **not in the kailash-ml allowlist**. Core-SDK `RegimeNode` v1 → `kailash_ml.regime.*` upstream. Changepoint (`ruptures`) + River online-learning are siblings (MED). | L2 — ML seam. |
| **Outcome embargo** (look-ahead defense) | The HIGHEST-priority custom memory piece. Stamps every episodic memory entry `available_from = trade_close + k`; retrieval filters `transaction_time < sim_date` programmatically (never an LLM instruction). The structural defense against LLM hindsight leakage (D-RT1 moat-enabler). | L3/L6 — Kaizen seam. Specs `04-agent-desk.md`, `06b-llm-leakage-control.md`. |
| **GT-Score fitness** | NOT raw Sharpe — a significance-gated fitness (`ln(z)` gate + r² consistency) that resists p-hacking, fed to `GeneticOptimizationStrategy`. No promotion without positive GT-Score in ≥3 of the 4 most recent walk-forward windows. | L6 — Kaizen seam. Spec `05-evolve-loop.md`. |
| **Sub-10ms gate** | The PACT `verify_action()` gate MUST execute in <10ms with **NO DB calls in the hot path** (architecture-vision §10 risk 8). Risk numbers + surveillance scores are pre-computed inputs in the `OrderIntent`/context, never DB lookups inside the gate. The speed-tier design (fast intraday auto-approve within tight envelope; slow swing/position HITL) is the latency mitigation. | L4 — PACT hot-path budget. Spec `07-risk-gate.md`. |
| **NautilusTrader backtest node** | A deterministic Core-SDK node with `data_mode=point_in_time`; NO LLM in the eval path. Also the live-path-parity evaluation. | L6 — Core SDK seam. |
| **Performance-drift monitor** | `DriftMonitor` is **covariate-only**; rolling-IC / CUSUM / drawdown drift is a custom statistic (upstream if pluggable, else a scheduled Core-SDK sidecar). | L2 — ML seam. |
| **Per-source normalization + content-hash idempotent re-ingest** | Per-source datum → canonical `instrument_id`; content-hash `id` for idempotent re-ingest. | L1 — DataFlow seam. Spec `01-data-spine.md`. |

### §4.2 Use-as-is (framework-provided, verified or DOCUMENTED-pending-C3)

- **Kaizen [INSTALLED]:** `BaseAgent`+`Signature`, `LLMAgentNode`/`IterativeLLMAgentNode`, A2A
  semantic routing, `SharedMemoryPool`, 3-tier+vector+graph memory, RAG node suite,
  genetic/bayesian optimization + `FeedbackSystem`/`LearningEngine`, `HumanInLoopStrategy` +
  `ask_user_question`. `Delegate`/`GovernedSupervisor` are `[PKG: kaizen-agents]` (install — `§6`).
- **ML [DOCUMENTED, C3-pending]:** `FeatureStore`, `TrainingPipeline` (LGBM/XGB/CatBoost
  allowlisted), `DriftMonitor` (covariate), `ModelRegistry` (shadow/production proven-edge gate),
  calibration, SHAP, `ExperimentTracker` (the nested-run count IS the DSR trial count),
  `InferenceServer`.
- **DataFlow [VERIFIED 1.2.0]:** `@db.model` + 11 generated nodes/model, Express CRUD, bulk
  `*BulkCreate/Upsert` nodes, `multi_tenant=True` + `TenantContextSwitch` + `QueryInterceptor`,
  transactions, schema discovery. **Multi-tenancy is the strongest fit for D1 productize-later and
  needs NO version gamble** (present in 1.2.0).
- **Nexus [DOCUMENTED]:** one registration → API+CLI+MCP, `@app.handler`/`@app.websocket` + DataFlow
  event bridge, `@app.webhook(verify="hmac-sha256")`, `NexusAuthPlugin` basic→saas→enterprise,
  subapp mount (LP portal). **Event-broadcast maturity is verify-at-build** (`§6` item 5).
- **PACT [SKILL-DOC, C3-pending]:** `verify_action()` (gate + audit in one, fail-closed,
  NaN/Inf-defended, frozen context), envelopes + posture ladder + monotonic tightening + signed
  widening, D/T/R RBAC + accountability chain, 5-step clearance + MNPI barrier, `AuditChain`
  (SHA-256, tamper-evident), surveillance enforcement, `SHADOW`/`ENFORCE`/`DISABLED` modes.

---

## §5. Still-Binding C-Constraints That Touch This Domain (NAMED · TESTABLE)

Each is a binding red-team constraint with an architecture touchpoint here, written so `/redteam`
can verify code matches.

- **C3 — import-execution sweep = GO/NO-GO first shard.** `§2`. **Test:** the first shard's receipt
  lists every load-bearing symbol with a `[VERIFIED]` verdict from a live probe; no downstream shard
  merged before C3 GO.
- **C5 — CI-aware, pre-committed autonomy-ladder gates.** The Rung entry-gates (DSR/PBO/Sharpe at
  Rung 0; paper-Sharpe + ≥3mo/200-trades at Rung 1; live-Sharpe + approval-rate at Rung 2…) are
  encoded as committed, CI-checkable thresholds — even single-operator (the founder is
  owner+approver+beneficiary). PACT `TrustPostureLevel` × `ConstraintEnvelopeConfig`; spec
  `08-autonomy-ladder.md`. **Test:** each Rung's gate threshold exists as a committed config value a
  CI check reads; no rung-climb without it.
- **C6 — counterparty/key-API SPOF + dead-man's-switch.** Per-venue caps survivable to a total
  single-venue failure (FTX-class); a dead-man's-switch halts on key-API/heartbeat loss. L5/L8
  seam. **Test:** a per-venue exposure cap config exists and the circuit-breaker state machine has a
  heartbeat-loss → HALTED transition (spec `07-risk-gate.md` + `09-governance-compliance.md`).
- **C8 — hot-store seam: DataFlow canonical is the ONLY as-of source; NautilusTrader catalog is
  write/replay-only.** `§5` of the architecture-vision leaves WHICH writes flow where UNRESOLVED →
  `/todos` MUST decide. The binding invariant: **any as-of decision-time read resolves against the
  DataFlow canonical store; the NautilusTrader catalog (nanosecond simulation-hot ticks) is never
  read for an as-of decision.** **Test:** grep the as-of read path — it resolves only against
  `_market_sql.py`/`ConnectionManager` over DataFlow tables, never the Nautilus catalog.
- **C9 — own-account autonomy → CFTC Reg-166.3-shaped minimums.** Diligent-supervision minimums
  apply at Rung 3+ even on own capital. L8; spec `09-governance-compliance.md`. **Test:** the
  supervision-minimum checks are wired into the gate/audit path, not deferred.
- **C10 — deep-memory beliefs evidence-tagged + scheduled audit.** Every long-horizon belief in the
  deep-memory layer carries an evidence tag and is subject to a scheduled audit. L3/L6 — Kaizen
  memory seam. **Test:** memory-write entries carry an evidence-tag field; a scheduled audit
  workflow exists.

---

## §6. Open Architecture Forks (resolve at `/todos`, BEFORE C3 pins versions)

These are genuine decisions, not defaults. C3 cannot pin until they resolve; each carries a
recommendation per `recommendation-quality.md`.

1. **DataFlow version target.** Option A — pin a Fabric-capable line (Fabric/Derived/Retention/Events/
   Provenance become framework-provided) IF such a release exists and is stable (verify via live
   `pip index`/changelog at C3, NOT assumed). Option B — build on verified `1.2.0` (the five absent
   capabilities become must-build on Core SDK). **Recommend:** pin the version FIRST, re-run C3
   against it, delete whichever option the pinned wheel refutes. Until pinned, every Fabric/Derived/
   Retention/Events/Provenance capability is `[SKILL-DOC]`, NOT authoritative.
2. **Install `kaizen-agents` alongside `kailash-kaizen`?** **Recommend YES** — the desk needs both
   the low-level `BaseAgent`/node surface AND the high-level `Delegate`/`GovernedSupervisor` (tool
   loop + budget governance). Con: two packages to version-pin. Without it we hand-roll the
   autonomous tool loop — the framework-first anti-pattern.
3. **Portfolio optimization build-vs-extend.** Option A — desk-local node wrapping `PyPortfolioOpt`
   (ships Phase 0/1, carries the polars-boundary review burden). Option B — `kailash_ml.portfolio.*`
   upstream first (clean, reusable, delays v1). **Recommend A now, B as the productization follow-up.**
4. **Regime-engine lifecycle.** Core-SDK `RegimeNode` v1 (ships fast, manual proven-edge-gate
   wiring) vs `kailash_ml.regime.*` upstream (inherits registry lifecycle). **Recommend node v1,
   upstream later.**
5. **Event-broadcast maturity.** Confirm Nexus `@app.websocket on_event` fans out live (Tier-2 test:
   ws client + DataFlow write + assert receipt within a latency budget) BEFORE relying on push; SSE/
   polling over `app.get_events()` fallback if a build only logs. Handler code is identical either
   way — low redesign risk, #1 thing to confirm at C3.
6. **Provenance/audit split.** Data-source provenance as DataFlow columns; immutable decision/trade
   audit on PACT (`AuditChain`). Confirm; do NOT duplicate.
7. **C8 hot-store seam** (item C8 in `§5`) — which writes flow to DataFlow vs the Nautilus catalog,
   and how they reconcile for the as-of read. UNRESOLVED by synthesis; MUST be decided.

---

## §7. Phased Build Sequence (the wave/shard authority for `/todos`)

Maximizes demonstrated edge early; consistent with D4 (move fast, each rung earned by proven edge)
and D1 (personal-first execution, fund-grade architecture from day one). Crypto-first is
**INFRASTRUCTURE validation** (D-RT4), explicitly NOT "where the money is." **C3 is the gate before
Phase 0's first feature shard.**

- **Phase 0 — Personal MVP (paper · crypto-only · few strategies · Rung 0→1).** Intraday classical
  strategies (momentum/mean-reversion/breakout on BTC/ETH) + the swing event/sentiment LLM path on
  the same crypto universe. LLM = session-level regime + news veto (intraday) + full bull/bear debate
  (swing). **Proves:** the data pipeline, the point-in-time spine (the #1 Tier-2 test — the bitemporal
  write→read invariant), the classical signal engine, one CCXT adapter (idempotency + reconciliation),
  the PACT gate in SHADOW mode, the LLM↔classical handoff. **Fund-grade architecture present from day
  one** (multi-tenant DataFlow flags, PACT audit chain, immutable decision log) though v1 is
  single-user. **Build-ledger priorities:** the `ConnectionManager` keystone, the outcome-embargo
  wrapper, the NautilusTrader node, one crypto adapter, GT-Score, **AND C3 (the prerequisite).**
  **Riskiest:** the point-in-time spine — if it leaks, everything downstream is an artifact.
- **Phase 1 — Multi-Asset + HITL Live (Rung 2).** Add FX (OANDA), equities+ETFs (Alpaca); all four
  adapters under the common abstraction; position/thematic desk; the meta-allocator online
  (LLM conviction → Black-Litterman views → classical optimizer); every order HELD for HITL; Nexus
  dashboard + "discuss with me" + approval queue + live-P&L websocket. **Proves:** the common
  abstraction + per-class adapters, the meta-allocator, the full HITL loop with no path skipping
  approval, unified-UX-over-separated-engines (separation in PACT/DataFlow, seamlessness in Nexus),
  first live capital with the human as backstop. **Riskiest:** LLM precision (a 40% hit rate churns
  faster than no AI) + the HMM-vs-LLM regime-conflict default policy.
- **Phase 2 — Evolve-Loop + Bounded Autonomy (Rung 3).** Full L6: Track A (LLM ideate→critique→
  backtest→postmortem→memory) + Track B (drift→retrain→shadow→promote); GT-Score, CPCV/DSR/PBO
  validation, new-strategy capital throttle; auto-execute within the human-set envelope (monotonic
  tightening + signed widening). **Proves:** the desk genuinely improves rather than curve-fits;
  bounded autonomy is safe with the gate as the only pre-execution line for in-envelope trades.
  **Riskiest:** the evolve loop finding noise at scale (1,000 candidates → 50 spurious winners → all
  fail live) — GT-Score + walk-forward + regime stratification + capital throttle are the defenses.
- **Phase 3 — Productize (Multi-Tenant).** Turn on DataFlow multi-tenancy (one `tenant_id`/user — a
  config change, not a migration, because every model declared `multi_tenant=True` from Phase 0);
  Nexus auth basic→`saas_app`; per-persona surfaces with strict UX isolation. **Proves:** the
  architecture productizes without re-architecting (the D1 thesis). **Riskiest:** alienation (a
  platform excellent for nobody) — mitigated by strict UX separation; the shared layer is
  infrastructure + data, never interface.
- **Phase 4 — Fund / RIA (Rung 4).** Full compliance layer: KYC/AML data architecture (built Phase 0,
  populated now), per-investor segregation (PACT subtree per fund cell + DataFlow tenant tagging),
  in-line trade surveillance (ML pattern + PACT verdict + audit), LP portal subapp + report
  generation, Form PF/13H/SAR/MAS filing data (the audit chain + position store ARE the source);
  Nexus auth → `enterprise`. **Proves:** the fund-grade audit trail existed from day one — every rung
  ran the same gate + audit chain. **Riskiest:** the regulatory surface — PACT governance as the
  compliance backbone from day one is the architectural answer.

---

## §8. Sub-Split Note

This file is ~270 lines — within the `specs-authority.md` Rule 8 / `§8` 300-line cap. If C3
re-baselining materially expands the build ledger (`§4`) or the open-forks register (`§6`),
recommended split: `11a-framework-map-and-ledger.md` (`§1`–`§4`) + `11b-build-sequence-and-c3.md`
(`§2`, `§5`–`§7`). Until then, keep as one file — the framework map and the build sequence are read
together by `/todos`.
