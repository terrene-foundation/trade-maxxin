# Framework Mapping: The Classical Quant Layer onto Kailash ML

**Domain:** ML-quant-layer | **Authored:** 2026-06-25 | **Status:** Draft for `/analyze` phase

**Grounds:** `01-analysis/00-scoping.md` (LOCKED) + research files
`01-analysis/01-research/10-classical-quant-layer.md` and `05-backtesting-simulation.md`.

**What this file does.** It maps every classical-quant concern (feature stores, signal models,
regime detection, drift monitoring + retraining, portfolio optimization, calibration,
explainability) onto the Kailash ML framework's actual engine surface — showing what kailash-ml
provides today vs. what must be built, and where raw `sklearn` / `torch` / `lightgbm` would be
tempting and how the framework-first directive (`CLAUDE.md` §1) keeps us off it.

---

## 0. Evidence Posture — Read This First

Per the project's evidence-first discipline (`.claude/rules/evidence-first-claims.md`,
`.claude/rules/verify-claims-before-write.md`), I am explicit about the provenance of every
API claim below, because **`kailash-ml` is not installed in this analysis environment** (a live
`python -c "import kailash_ml"` returned `ModuleNotFoundError` at authoring time, 2026-06-25).
I therefore could not import-verify symbols against a wheel. The provenance tiers used in this
document:

- **[DOCUMENTED]** — the engine, method, or pattern appears in the kailash-ml specialist's
  documented architecture surface (engine list, method signatures, security rules, extras). This
  is the authoritative API description available to this session. Treated as the spec; NOT
  re-verified against an installed package.
- **[INFERENCE]** — my domain reasoning about how a documented capability composes with the
  classical-quant requirements. Labelled as inference, never asserted as fact.
- **[GAP]** — a capability the classical layer needs that the documented kailash-ml surface does
  **not** expose. These are the load-bearing findings of this mapping.
- **[BRIEF-INVENTED — DOES NOT EXIST]** — a node/class name the research file
  `10-classical-quant-layer.md` wrote in illustrative code that does **not** appear in the
  documented kailash-ml surface. Flagged so no downstream session implements against a phantom
  citation (`.claude/rules/spec-accuracy.md` MUST-1).

A `/implement`-phase prerequisite (recorded in §13) is to `pip install kailash-ml` and run an
import-execution sweep that converts every **[DOCUMENTED]** claim here into a verified one before
any code is written against it.

---

## 1. The Documented kailash-ml Surface (What We Are Mapping Onto)

This is the engine inventory the mapping draws on, from the kailash-ml specialist's architecture
description. **[DOCUMENTED]** unless marked. All engines are **polars-native** (accept and return
`polars.DataFrame`); conversion to numpy / pandas / LightGBM `Dataset` happens **only** in
`interop.py` at framework boundaries — this is the single most important property for the quant
layer, because financial feature pipelines are exactly where silent pandas conversions inject
look-ahead and dtype bugs.

| Engine (priority) | Purpose relevant to trade-maxxin |
|---|---|
| `feature_store.py` (P0) | polars-native feature store, `ConnectionManager`-backed, point-in-time queries via window functions; ALL SQL isolated in `_feature_sql.py` |
| `model_registry.py` (P0) | `staging → shadow → production → archived` lifecycle; artifact store abstraction |
| `training_pipeline.py` (P0) | sklearn / lightgbm / Lightning training, `FeatureSchema`-driven; `.train()`, `.calibrate()` |
| `inference_server.py` (P0) | REST inference via kailash-nexus; caching, batch; validates input against model feature signature |
| `drift_monitor.py` (P0) | KS / chi2 / PSI / jensen_shannon drift; scheduled monitoring; `set_reference_data()`, `check_drift()` |
| `experiment_tracker.py` (P0) | MLflow-compatible run tracking; nested runs; `create()` factory; auto-logging from `TrainingPipeline` |
| `hyperparameter_search.py` (P1) | grid / random / bayesian / successive_halving |
| `automl_engine.py` (P1) | agent-infused AutoML; LLM guardrails; cost tracking; double opt-in |
| `ensemble.py` (P1) | blend / stack / bag / boost |
| `preprocessing.py` (P1) | auto-setup, normalize, impute, SMOTE, multicollinearity removal, cardinality guard |
| `model_explainer.py` (P1) | SHAP global / local / dependence; plotly; requires `[explain]` |
| `data_explorer.py` (P1) | async profiling, alerts, HTML reports, ydata-profiling parity |
| `feature_engineer.py` (P2) | auto-generation, selection, ranking |
| `model_visualizer.py` (P2) | EDA (`histogram`, `scatter`, `box_plot`) + post-training diagnostics |
| `rl/` (extra `[rl]`) | `RLTrainer` (Stable-Baselines3), `EnvironmentRegistry`, `PolicyRegistry` (Gymnasium) |
| `interop.py` | SOLE conversion point polars ↔ sklearn / lgb / arrow / pandas / hf |
| `bridge/` | `OnnxBridge` (ONNX export) |
| `compat/` | `MlflowFormatReader/Writer` |
| 6 Kaizen agents (extra `[agents]`) | DataScientist, FeatureEngineer, ModelSelector, ExperimentInterpreter, DriftAnalyst, RetrainingDecision |

Model-class allowlist **[DOCUMENTED]**: `validate_model_class()` restricts dynamic imports to
`sklearn.`, `lightgbm.`, `xgboost.`, `catboost.`, `kailash_ml.`, `torch.`, `lightning.`. **This
allowlist is the single most consequential fact for the quant layer** — see §11.

---

## 2. The Critical Correction: Phantom Node Names in the Research File

Research file `10-classical-quant-layer.md` §12.3 contains an illustrative workflow using these
node names:

```python
workflow.add_node("FeatureEngineeringNode", "features", {...})
workflow.add_node("HMMRegimeNode", "regime", {...})
workflow.add_node("LightGBMInferenceNode", "signal", {...})
workflow.add_node("HRPOptimizationNode", "weights", {...})
```

**[BRIEF-INVENTED — DOES NOT EXIST]** None of `FeatureEngineeringNode`, `HMMRegimeNode`,
`LightGBMInferenceNode`, or `HRPOptimizationNode` appear in the documented kailash-ml surface.
kailash-ml exposes **engine classes** (`FeatureStore`, `TrainingPipeline`, `DriftMonitor`,
`ModelRegistry`, etc.) with **async methods**, not string-addressed Core-SDK workflow nodes of
those names. The research file's snippet is a conceptual sketch, not a buildable citation.

**Why this matters and how it changes the architecture** **[INFERENCE]**: the integration shape
is *engine-method-calls wrapped in Core-SDK nodes you author*, not *pre-built quant nodes you
`add_node()`*. trade-maxxin will compose kailash-ml engines (`FeatureStore.ingest`,
`TrainingPipeline.train`, `DriftMonitor.check_drift`) inside Core-SDK workflow nodes the desk
defines. The desk owns the thin node wrappers; kailash-ml owns the ML engine logic underneath.
Recording this now prevents a downstream session from `add_node("HRPOptimizationNode", ...)` and
hitting an unregistered-node error at `/implement`.

This correction is carried into the engine plan below: every row says "call engine method X
inside a desk-authored Core-SDK node," never "use pre-built node Y."

---

## 3. Feature Stores for Multi-Asset Market Data

### 3.1 What maps cleanly

The classical layer's feature engineering (research §3 — momentum, volatility, volume,
cross-asset, event-binary, microstructure features across crypto / FX / equities / ETFs) maps
onto **`FeatureStore`** **[DOCUMENTED]**:

```python
from kailash.db.connection import ConnectionManager
from kailash_ml import FeatureStore

conn = ConnectionManager("postgresql://...")   # DataFlow-grade backing store
await conn.initialize()
fs = FeatureStore(conn, table_prefix="kml_feat_")
await fs.initialize()
await fs.ingest("crypto_momentum_features", schema, df)   # df is pl.DataFrame
```

**The three properties that make this the right home** **[DOCUMENTED + INFERENCE]**:

1. **`ConnectionManager`-backed, not Express.** The kailash-ml docs state FeatureStore uses
   `ConnectionManager` specifically because it needs *point-in-time queries with window
   functions* that Express cannot express. This is **exactly** the requirement research
   `05-backtesting-simulation.md` §7.1 calls the structural defense against look-ahead — the
   `as_of_date` temporal filter. The feature store and the backtest's point-in-time discipline
   are the same mechanism. **[INFERENCE]** This is the strongest single alignment in the entire
   mapping: the documented reason FeatureStore exists is the documented reason the backtest needs
   it.

2. **polars-native end to end.** Research §3.3 names point-in-time integrity as "the single most
   common source of backtest leakage." A pandas round-trip is where `forward-fill` and index
   misalignment silently inject future data. Because FeatureStore is polars-native and conversions
   are quarantined to `interop.py`, the feature pipeline never accidentally pandas-fills.

3. **All SQL in `_feature_sql.py`, identifier validation, type allowlist.** **[DOCUMENTED]** The
   security model (`_validate_sql_type()` allowlist, `_validate_identifier()`, `_table_prefix`
   regex) means the multi-asset universe queries (research §2.2 survivorship-bias-free universe
   filtering: "which instruments existed as of date X?") are parameterized by construction. This
   is the fund-grade-by-construction property D1 demands.

### 3.2 Multi-asset separation under one feature store

Scoping D2 requires **strong separation between asset-class engines under one seamless UX**. The
feature store maps this with **`table_prefix`** namespacing **[DOCUMENTED]** — one
`FeatureStore` instance per asset-class engine (`kml_feat_crypto_`, `kml_feat_fx_`,
`kml_feat_equity_`, `kml_feat_etf_`), or one shared store with asset-class as a `FeatureField`.

**Recommendation [INFERENCE]:** one `FeatureStore` per asset class, distinct `table_prefix`.

- **Pros:** clean isolation (a crypto schema change cannot break the equity store); per-asset
  retention and access policy; matches the "strong separation between asset-class engines" mandate
  directly; the productization path (D1 multi-tenant) layers tenant-prefixing on top cleanly.
- **Cons (stated honestly):** cross-asset features (research §3.1 — VIX as a crypto risk-off
  signal, DXY as an FX regime feature, gold/oil ratio) now span two stores and require a join the
  feature store does not orchestrate for you; you write that join as a Core-SDK node reading both
  stores. A single shared store would make cross-asset features a same-table read.
- **Why the pick despite the con:** the cross-asset join surface is small and explicit (a handful
  of named macro features), whereas an accidental cross-asset schema coupling in a shared store is
  a silent, wide failure surface. Isolation wins; the join is a known, bounded cost.

### 3.3 Gaps in the feature-store mapping

- **[GAP] Point-in-time *as-of join across update cadences*.** Research `05` §7.1 requires
  "as-of joins across multiple datasets with different update cadences — price (continuous),
  fundamentals (quarterly), news (irregular)." The documented FeatureStore does point-in-time
  *queries* with window functions; whether it exposes a multi-cadence *as-of join* primitive is
  **not stated** in the documented surface. **Disposition (framework-first):** this is a
  **DataFlow** concern, not a kailash-ml gap — DataFlow's documented temporal-join capability
  (research `05` §7.1) owns multi-cadence as-of joins; the feature store consumes the
  already-joined frame. Route the as-of join to **dataflow-specialist**; do NOT build a custom
  temporal-join in the ML layer. (`framework-first.md`: "Data pipelines, ETL, fabric, feature
  stores → DataFlow (+ ML)".)

- **[GAP] Streaming / online feature updates for intraday.** Research §4.3 wants 5-minute
  online feature updates (River). The documented FeatureStore is a batch `ingest`/query store;
  no streaming-append-with-windowed-recompute primitive is documented. See §5.4 (online learning)
  for the disposition — this is a real gap requiring a custom streaming engine alongside, not
  inside, the batch feature store.

---

## 4. Signal Models (Gradient Boosting, Sequence, Ensembles)

### 4.1 Gradient boosting — the workhorse, maps directly

Research §4.1 makes LightGBM / XGBoost / CatBoost the primary signal models. This is the
**cleanest** mapping in the document, because the model-class allowlist **[DOCUMENTED]** is
`sklearn.`, `lightgbm.`, `xgboost.`, `catboost.`, `torch.`, `lightning.` — *every* model
research §4 recommends is allowlisted.

```python
from kailash_ml import TrainingPipeline, ModelRegistry
from kailash_ml.types import FeatureSchema, FeatureField

schema = FeatureSchema(
    name="crypto_momentum_5d",
    features=[FeatureField(name="ret_5d_z", dtype="float"),
              FeatureField(name="rsi_14", dtype="float"),
              FeatureField(name="funding_rate_z", dtype="float")],
    target=FeatureField(name="fwd_ret_5d", dtype="float"),
)
pipeline = TrainingPipeline(feature_store=fs, model_registry=registry,
                            experiment_tracker=tracker)   # auto-logs
result = await pipeline.train(
    schema=schema,
    model_spec=ModelSpec(model_class="lightgbm.LGBMRegressor"),
    eval_spec=EvalSpec(metrics=["..."]),
)
```

**[DOCUMENTED]** `TrainingPipeline` is `FeatureSchema`-driven, supports sklearn/lightgbm/Lightning,
auto-logs to `ExperimentTracker` when one is passed, and writes to `ModelRegistry`. **[INFERENCE]**
This composes the research §4 training loop with zero raw lightgbm — `model_class` strings flow
through `validate_model_class()`.

**Target-construction nuance [GAP + INFERENCE].** Research §4.1 prefers **Information Coefficient
(rank correlation / Spearman IC)** as the training objective over MSE, and **risk-adjusted
forward return** as the target. The documented `EvalSpec(metrics=[...])` surface lists classification
metrics (accuracy, f1); whether it ships a **Spearman-IC metric** or supports a **custom IC
objective** is **not stated**. **Disposition:** custom IC is a first-class quant requirement, so
this is a real **[GAP]**. Resolve framework-first by (a) checking at `/implement` whether
`EvalSpec` accepts a custom callable metric, and if not, (b) contributing an `ic_spearman` metric
upstream to kailash-ml (this is a BUILD-style SDK improvement per `framework-first.md` — fix the
framework, do not post-process IC outside it). Do NOT compute IC in a raw-sklearn sidecar.

### 4.2 Regime-conditional models

Research §4.1 wants **separate models per regime**, with the regime label coming from the
HMM/clustering layer or the LLM. **[INFERENCE]** This maps to *N* registered models in
`ModelRegistry` (one per regime), with a desk-authored Core-SDK selector node reading the regime
label (from the regime engine or the LLM's typed payload, research §2.2) and routing to the
matching production model via `ModelRegistry`. The registry's `staging → shadow → production`
lifecycle **[DOCUMENTED]** is the right primitive: a freshly retrained regime model lands in
`shadow` and is promoted to `production` only after the proven-edge gate (research `05` §4) clears.

### 4.3 Ensembles and the meta-allocator

Research §13.3 + scoping D3's **meta-allocator** compounds many small uncorrelated edges. The
**`ensemble.py`** engine (blend / stack / bag / boost) **[DOCUMENTED]** maps the *signal-combination*
half of this. **[INFERENCE]** But note the boundary: the *capital-allocation* half of the
meta-allocator (HRP/Black-Litterman across strategy sleeves — research §8) is portfolio
optimization, NOT model ensembling. `ensemble.py` combines model *predictions*; it does not size
*capital across strategies*. Keep these distinct (see §7 for the portfolio-optimization gap).

### 4.4 Sequence models and online learning

- **Sequence models (LSTM / Transformer / xLSTM, research §4.2):** `torch.` and `lightning.` are
  allowlisted **[DOCUMENTED]**, and `TrainingPipeline` supports Lightning, so the *complementary*
  sequence models research §4.2 scopes (intraday order-book dynamics) map onto the `[dl]` extra
  (PyTorch, Lightning). Research §4.2's own verdict — gradient boosting primary, sequence models
  complementary — keeps this a small surface.

- **[GAP] Online learning (River), research §4.3.** River is **not** in the documented model-class
  allowlist (`sklearn / lightgbm / xgboost / catboost / kailash_ml / torch / lightning`) and no
  streaming-model engine is documented. Research §14 open-question 3 asks this directly: "Does
  Kailash ML wrap River?" **Honest answer from the documented surface: no evidence it does.**
  **Disposition [INFERENCE / recommendation]:** the intraday online detector (research §4.3, §5.2
  ADWIN/DDM) is a **custom streaming engine** that runs *alongside* kailash-ml, not inside it. Two
  framework-first options:
  1. Wrap River models as a class under the `kailash_ml.` allowlist prefix (the allowlist
     explicitly permits `kailash_ml.`), contributing a streaming-model engine upstream — the
     clean long-term answer.
  2. Run River in a Core-SDK async workflow node as a near-framework streaming pipeline,
     feeding its output (a current microstructure-state scalar) back as a *feature* into the
     batch FeatureStore.
  **Recommendation: option 2 for v1, option 1 as the productization-path upstream contribution.**
  - **Pros of (2):** ships now; River stays a clearly-bounded streaming sidecar; its output is
    just another feature, so the batch signal model never knows River exists.
  - **Cons of (2):** River's drift detectors (ADWIN/DDM) then live outside `DriftMonitor`,
    creating two drift surfaces (see §6.3) — a real seam to manage.
  - **Why (2) first:** the locked vision says "move fast"; a custom upstream streaming engine is a
    multi-session BUILD contribution that should not gate v1. Record (1) as the value-anchored
    follow-up for the productization path.

---

## 5. Regime Detection (HMM, Changepoint, Clustering)

### 5.1 The hard mapping question

Research §5 wants HMM (`hmmlearn`), changepoint (`ruptures`, `bayesian_changepoint_detection`),
and clustering (k-means / GMM) regime detection. Map against the allowlist **[DOCUMENTED]**:

- **GMM / k-means clustering:** `sklearn.mixture.GaussianMixture`, `sklearn.cluster.KMeans` are
  **allowlisted** (`sklearn.` prefix). ✅ Clustering-based regime detection (research §5.3) maps
  directly through `TrainingPipeline` with `model_class="sklearn.mixture.GaussianMixture"`.
- **HMM (`hmmlearn`):** **[GAP]** `hmmlearn` is **NOT** in the documented allowlist. `hmmlearn`
  is sklearn-*compatible* (sklearn-style API) but it is a separate package — `validate_model_class()`
  would reject `hmmlearn.hmm.GaussianHMM` because the prefix is not `sklearn.`.
- **Changepoint (`ruptures`):** **[GAP]** not allowlisted; it is an offline algorithm, not a
  fitted model class, so it does not fit the `ModelSpec(model_class=...)` shape at all.

### 5.2 Disposition for the regime-detection gaps

This is the **single largest [GAP] cluster** in the mapping, and the framework-first answer is
nuanced — do NOT just `import hmmlearn` in a raw sidecar (that is the BLOCKED pattern). Options:

1. **Wrap `hmmlearn` / `ruptures` under the `kailash_ml.` prefix.** The allowlist permits
   `kailash_ml.` — so a `kailash_ml.regime.GaussianHMMWrapper` contributed upstream (or a
   `kailash_ml`-namespaced local extension) is allowlist-legal and routes through
   `TrainingPipeline` / `ModelRegistry` cleanly. **This is the framework-first-correct answer**
   (`zero-tolerance.md` Rule 4: this is a BUILD repo posture — extend the framework, do not
   work around it). It is a BUILD-style contribution to kailash-ml, routed via **ml-specialist**.
2. **Author a Core-SDK "RegimeNode" that calls `hmmlearn` inside a workflow node** the desk owns.
   `hmmlearn` is then a desk dependency, the regime label is a workflow output, and the model
   class is never passed through `validate_model_class()` (it is a node, not a registered model).
   This sidesteps the allowlist legitimately because the allowlist guards *dynamic model-class
   imports*, not *node dependencies*.

**Recommendation: option 2 for the regime engine in v1; option 1 (`kailash_ml.regime.*` upstream
wrapper) for the productization path.**

- **Pros of (2):** ships immediately; HMM/changepoint are genuinely *not* the
  `TrainingPipeline.train()` shape (HMM regime inference is `predict_proba`-per-bar, changepoint is
  a one-shot offline scan), so forcing them into the registered-model lifecycle is awkward; a
  RegimeNode is the natural Core-SDK home.
- **Cons of (2):** HMM/changepoint models then live outside `ModelRegistry`, so their versioning
  and the proven-edge gate (research `05` §4) must be wired manually for them — they do not inherit
  the `staging → shadow → production` lifecycle for free.
- **Why the split:** the regime engine is on the intraday critical path (move fast → ship the
  node); the registry-lifecycle integration is a fund-grade nicety the productization path earns.
  Record option 1 as the value-anchored upstream follow-up.

**[INFERENCE] The LLM ↔ regime handoff is a Kaizen + Nexus concern, not a kailash-ml one.**
Research §5.4's HMM-vs-LLM regime conflict resolution (the HITL prompt "HMM says risk-on, LLM says
risk-off — override?") routes through **Kaizen** (the LLM regime agent) and **Nexus** (HITL
channel). kailash-ml's job ends at producing the numeric HMM regime probability; the conflict
arbitration is above the classical layer. Do not build LLM reasoning into the regime engine
(`agent-reasoning.md`: LLM does the reasoning, classical produces the number).

---

## 6. Drift Monitoring + Retraining

### 6.1 Drift detection maps directly — strongest P0 alignment after the feature store

Research §10.2 names KS test, PSI, and (via River) ADWIN/DDM. The documented **`DriftMonitor`**
ships **KS / chi2 / PSI / jensen_shannon** with scheduled monitoring **[DOCUMENTED]**:

```python
from kailash_ml import DriftMonitor
monitor = DriftMonitor(conn)
await monitor.initialize()
await monitor.set_reference_data("crypto_momentum_v1", reference_df)
report = await monitor.check_drift("crypto_momentum_v1", current_df)
# report.overall_drift, report.feature_results, report.recommendations
```

**[INFERENCE]** Research §10.2's "statistical tests on feature distributions" (KS, PSI thresholds
PSI<0.1 stable / 0.1–0.2 monitor / >0.2 investigate) map **one-to-one** onto the documented
`DriftMonitor` test suite. PSI specifically — the credit-risk standard research §10.2 calls out —
is in the documented detector list. This is a direct, no-gap mapping for *covariate* drift.

### 6.2 The drift-type gap: covariate vs. performance drift

**[GAP]** Research §10.2 calls **performance-based drift "the most reliable"** — rolling
**Information Coefficient** decay (63-day rolling IC below threshold), drawdown-based triggers,
**CUSUM** control charts on cumulative P&L. The documented `DriftMonitor` is a *feature-distribution*
(covariate) drift engine — KS/chi2/PSI/JS all compare *input distributions*, not *signal
performance*. There is no documented rolling-IC, drawdown-trigger, or CUSUM primitive.

**Disposition [INFERENCE / recommendation]:** performance-drift is a custom monitor the desk
builds, but it should be built to **complement** `DriftMonitor`, not replace it:

- Covariate drift (feature distribution shifted) → `DriftMonitor` (KS/PSI). ✅ Use as-is.
- Performance drift (rolling IC / drawdown / CUSUM) → a desk-authored **Core-SDK scheduled
  monitor node** that reads realized returns vs. predictions from DataFlow and computes
  rolling-IC / CUSUM. This is genuinely new logic (it needs realized P&L, which is a trading
  concern DataFlow owns, not an ML-input concern).
- **Framework-first check:** before building, confirm at `/implement` whether `DriftMonitor`
  accepts a custom drift statistic (it ships JS divergence, suggesting a pluggable-statistic
  shape). If it does, contribute `rolling_ic` as a custom statistic **upstream** rather than as a
  desk sidecar. **Recommendation:** attempt the upstream-statistic path first; fall back to the
  scheduled-node sidecar only if `DriftMonitor` is closed to custom statistics. Do NOT compute IC
  decay in a raw-pandas script.

### 6.3 The two-drift-surface seam (from §4.4)

If River runs as an intraday online sidecar (§4.4), its ADWIN/DDM detectors are a **second** drift
surface alongside `DriftMonitor`. **[INFERENCE]** Manage this explicitly: River detects *intraday
streaming* concept drift (fast, online); `DriftMonitor` detects *batch covariate* drift (daily,
distributional). They answer different questions at different cadences. The seam is acceptable
**if** both feed one alert router (research §10.3 step 1: "notify LLM meta-allocator"). Record the
unification (River drift events emitted into the same alert channel `DriftMonitor` uses) as a
v1 acceptance criterion so the desk never has two silent drift dashboards.

### 6.4 Retraining: drift → assess → retrain is a workflow, not a kailash-ml feature

Research §10.3's retraining ladder (drift → reduce size 50% → LLM assesses → retrain-or-retire
with HITL gate) is a **multi-framework workflow [INFERENCE]**:

| Step | Framework |
|---|---|
| Drift detected | **kailash-ml** `DriftMonitor.check_drift` (covariate) + desk node (performance) |
| Reduce position 50% | desk risk node (Core SDK) |
| LLM assesses expected-vs-anomalous | **Kaizen** `RetrainingDecisionAgent` (`[agents]` extra — DOCUMENTED) |
| Retrain on expanded window | **kailash-ml** `TrainingPipeline.train` → `shadow` in `ModelRegistry` |
| Validate on held-out recent | **kailash-ml** + proven-edge gate (research `05` §4) |
| HITL approval (steps 3–4) | **Nexus** HITL channel + **PACT** autonomy gate |
| Promote shadow → production | **kailash-ml** `ModelRegistry` lifecycle transition |

**[DOCUMENTED]** The `RetrainingDecisionAgent` is one of the 6 Kaizen agents (tools:
`get_prediction_accuracy`, `trigger_retraining`), and it follows the LLM-first rule — `tools.py`
provides dumb data endpoints, the LLM does all reasoning. This is the *exact* shape research §10.3
step 2 specifies ("the LLM or human decides; never retrain blindly"). The
**`AgentGuardrailMixin`** (cost budget, human approval gate `auto_approve=False`, audit trail,
baseline comparison, confidence scores) **[DOCUMENTED]** is the same governance research `05` §7.5
demands from PACT — the retraining decision is auditable by construction.

---

## 7. Portfolio Optimization — The Largest Structural Gap

### 7.1 The gap

Research §8 + §13.3 want Mean-Variance (Markowitz), **Black-Litterman** (the natural LLM-view
handoff, §8.2), **Hierarchical Risk Parity** (the default meta-allocator, §8.3), **Kelly /
fractional Kelly** sizing (§8.4), and **Ledoit-Wolf / factor-model covariance** (§8.5). Named
libraries: `PyPortfolioOpt`, `Riskfolio-Lib`, `cvxpy`, `bt`.

**[GAP]** The documented kailash-ml surface has **no portfolio-optimization engine.** There is no
`PortfolioOptimizer`, no HRP, no Black-Litterman, no Kelly primitive. `ensemble.py` combines model
predictions (§4.3), not capital weights. The research file `10` §12.2 *guesses* "Portfolio
optimization → ML (optimization nodes) **or** Core SDK (custom workflow)" — but no ML optimization
node is documented, so the honest reading is: **Core SDK custom workflow, calling a portfolio
library.**

**Note the phantom citation again:** research §12.3's `HRPOptimizationNode` **[BRIEF-INVENTED —
DOES NOT EXIST]**. Do not implement against it.

### 7.2 Disposition — the one place a near-raw library is correct, and how to stay framework-first

Portfolio optimization is where "raw library would be tempting" is **most acute**, because
`PyPortfolioOpt` / `Riskfolio-Lib` / `cvxpy` are mature, correct, and have no kailash-ml
equivalent. The framework-first directive does **not** mean reimplementing HRP in-house — it means
*not bypassing a Kailash framework that already does the job*. **No Kailash framework does
portfolio optimization**, so wrapping `PyPortfolioOpt` is legitimate. The discipline is *how* you
wrap it:

**Recommendation [INFERENCE]:** build a `kailash_ml.portfolio.*` engine (allowlist-legal under the
`kailash_ml.` prefix) that wraps `PyPortfolioOpt` / `Riskfolio-Lib`, polars-native at the
boundary (conversion in the `interop.py` style), contributed upstream to kailash-ml — and consume
it from desk Core-SDK nodes. v1 may start as a desk-local Core-SDK `PortfolioOptimizationNode`
wrapping the library directly, then graduate to the upstream engine.

- **Pros:** the optimizer becomes a first-class polars-native kailash-ml engine the productization
  path reuses; Black-Litterman view integration (the LLM handoff, §7.3 below) gets a documented
  home; the desk does not reimplement convex optimization (that would itself violate framework-first
  by rolling raw math).
- **Cons (honest):** it is net-new engine work — the largest build item in this mapping; until the
  upstream engine lands, v1 carries a desk-local node that is "near-raw `PyPortfolioOpt`" and must
  be reviewed for the polars-boundary discipline so it does not pandas-leak.
- **Why this and not raw `PyPortfolioOpt` everywhere:** an un-wrapped library scattered across desk
  code is the "we'll migrate later" debt `framework-first.md` warns about; a single wrapped engine
  is the migration target from day one.

**Decision to surface to the user [recommendation-quality]:** portfolio optimization is a genuine
build-vs-extend fork. Option A — desk-local node wrapping `PyPortfolioOpt` (fast, ships v1,
carries the polars-boundary review burden). Option B — contribute a `kailash_ml.portfolio` engine
upstream first (clean, reusable, multi-session BUILD work that delays v1). **Recommend A now, B as
the value-anchored productization follow-up** — the locked vision says move fast on own capital
first, and a desk-local wrapper proven in v1 is the spec for the upstream engine.

### 7.3 The Black-Litterman LLM handoff — preserve the clean interface

Research §8.2 + §11.1 specify the cleanest LLM → classical handoff: the LLM's thesis becomes a
**Black-Litterman view** (`views={"EURUSD": 0.015}`, `view_confidences={"EURUSD": 0.60}`).
**[INFERENCE]** This is a *typed-payload* handoff (research §2.2's structured JSON), persisted to
**DataFlow**, read by the portfolio node. The LLM never touches the optimizer math; it emits a
view vector + confidence; the classical BL optimizer produces weights. This handoff shape is
identical whether the optimizer is a desk node or an upstream engine — so the interface is stable
across the A→B graduation in §7.2. Lock the *interface* (typed BL-view payload in DataFlow) now;
let the *implementation* (desk node vs. engine) graduate later.

---

## 8. Calibration, Explainability, Experiment Tracking — Direct Wins

These three map cleanly and are worth calling out because they satisfy fund-grade D1/D4
requirements with documented engines:

- **Calibration [DOCUMENTED].** `TrainingPipeline.calibrate(model_name, method="isotonic", cv=5)`
  (Platt / isotonic via `CalibratedClassifierCV`). **[INFERENCE]** Research §6.3's "small
  consistent edges" demands *calibrated* probabilities — a signal model's `predict_proba` must be
  honest before it feeds Kelly sizing (a miscalibrated 0.6 that is really 0.5 over-bets). Calibrate
  every directional signal model before it reaches the sizing layer. Direct mapping, no gap.

- **Explainability [DOCUMENTED].** `ModelExplainer` (SHAP global/local/dependence, plotly,
  `[explain]` extra). Research §4.1 names SHAP as "critical for understanding why a signal fires
  and for regulatory/audit purposes." **[INFERENCE]** This is a fund-grade D4 requirement — SHAP
  explanations of every production signal feed the PACT audit trail and the Nexus "discuss with
  me" channel (the human asks "why did the model fire long EURUSD?" and gets a SHAP attribution,
  not a hand-wave). Direct mapping.

- **Experiment tracking [DOCUMENTED].** `ExperimentTracker` (MLflow-compatible, nested runs,
  `create()` factory, auto-logging from `TrainingPipeline`). **[INFERENCE]** Research `05` §2.3's
  multiple-testing / overfitting discipline (DSR, PBO — "if a researcher tests 200 parameter
  combinations and reports the best...") requires *recording every trial* to compute the Deflated
  Sharpe Ratio's trial count. Nested runs (parent sweep, child trials) are the exact shape: the
  parent run is the hyperparameter sweep, each child is a tested parameterization, and the trial
  count feeds DSR. This is a strong, non-obvious alignment — the DSR's "number of trials" is
  literally the experiment tracker's child-run count.

- **Hyperparameter search [DOCUMENTED].** `hyperparameter_search.py` (grid / random / bayesian /
  successive_halving). Maps research `05`'s Level-1 VectorBT parameter sweep's *model-side*
  equivalent. **[INFERENCE / boundary note]:** the *strategy* parameter sweep (lookback windows,
  signal thresholds) is a **backtest-engine** concern (VectorBT Pro, research `05` §1.2), NOT a
  kailash-ml hyperparameter search. kailash-ml's HP search tunes *model* hyperparameters
  (LightGBM `num_leaves`, learning rate); VectorBT sweeps *strategy* parameters. Keep the two
  search surfaces distinct — they tune different things at different layers.

---

## 9. Backtesting — Where kailash-ml STOPS (the critical boundary)

This is the most important boundary in the whole mapping, and it is easy to get wrong.

**[INFERENCE]** Research `05` is emphatic: the backtesting engine is **NautilusTrader** (primary,
event-driven, same-code-to-live), **VectorBT Pro** (signal discovery), **LEAN** (equity/ETF
fundamental). **kailash-ml is NOT a backtesting engine and must not be made into one.** kailash-ml
trains/serves/monitors *models*; NautilusTrader simulates *markets and fills*. The CPCV / DSR / PBO
validation stack (research `05` §2.3) and Monte Carlo stress (research `05` §3) run **inside the
backtest engine**, orchestrated by **Core SDK** workflows (research `05` §7.2), not inside
kailash-ml.

**The clean division [INFERENCE]:**

- kailash-ml: feature store, signal model training, calibration, drift monitoring, model registry,
  explainability, experiment tracking (DSR trial counting).
- NautilusTrader / VectorBT / LEAN: market simulation, fill modeling, walk-forward / CPCV paths,
  transaction-cost models, the proven-edge ladder rungs.
- Core SDK: orchestrates the validation pipeline across both (research `05` §7.2's
  `VectorBTSweep → NautilusBacktest → MonteCarloStress → PromotionGate` workflow — note those are
  *desk-authored* nodes wrapping the backtest engines, not kailash-ml nodes).

**[GAP — but not a kailash-ml gap]** There is no kailash-ml ↔ NautilusTrader integration documented
(nor should there be — they are different layers). The integration is: kailash-ml `ModelRegistry`
serves a production model; the NautilusTrader `Strategy` calls `InferenceServer`
**[DOCUMENTED — REST via Nexus]** to get a signal score per bar; NautilusTrader handles the fill.
**[INFERENCE]** `InferenceServer`'s documented input-signature validation (missing features raise
`ValueError` with the specific missing columns) is the right guard here — it catches a
NautilusTrader strategy passing the wrong feature set before a bad fill happens.

**The trap to avoid [INFERENCE]:** do NOT let LLM hindsight leakage (research `05` §5) contaminate
the *model* training. kailash-ml trains on DataFlow-sourced point-in-time features; the leakage
defense (frozen-knowledge eval, post-cutoff-only LLM validation) is a **Kaizen + DataFlow**
discipline at the data and agent layer, above the classical model. The classical signal model
itself, trained on numeric point-in-time features, has the *ordinary* leakage surface (look-ahead
in features) that the FeatureStore point-in-time guarantee handles — NOT the parametric-memory
leakage that only afflicts LLM components.

---

## 10. The RL Module — Execution Optimization (Bounded)

Research §4.4 + §9.5 scope RL narrowly: **execution optimization** (adaptive slicing beyond
TWAP/VWAP, reward = implementation shortfall) and learned position sizing — explicitly **Phase 2**,
with TWAP/VWAP/IS covering the immediate need. RL end-to-end "learn to trade" is rejected.

**[DOCUMENTED]** kailash-ml ships an `rl/` module (`[rl]` extra: Stable-Baselines3, Gymnasium) —
`RLTrainer`, `EnvironmentRegistry`, `PolicyRegistry` (PPO/SAC/etc.). **[INFERENCE]** This maps the
research §4.4 "where RL works" cases: an execution environment (Gymnasium env modeling the order
book + impact) with a PPO/SAC policy trained to minimize implementation shortfall. The
`EnvironmentRegistry`/`PolicyRegistry` shape is exactly the bounded, registered-policy discipline
research §4.4 wants (a *tractable reward signal*, not raw-price end-to-end).

**Boundary [INFERENCE]:** the RL *environment* — the market/impact simulator the policy trains
against — overlaps NautilusTrader's fill simulation. **Recommendation:** train the execution RL
policy against a NautilusTrader-derived environment (research `05` says NautilusTrader has true
order-book + queue-position + impact modeling), wrapping it as a Gymnasium env for
`kailash_ml.rl`. Do not build a second impact simulator inside the RL env. **This keeps RL Phase 2
and execution-scoped per the lock — flag any RL scope creep toward signal generation as
out-of-scope (LLMs/classical-signals own signals; RL owns execution only).**

---

## 11. Where Raw sklearn / torch / lightgbm Would Be Tempting — and the Framework-First Defense

The locked directive (`CLAUDE.md` §1, `framework-first.md`) BLOCKS raw training/inference/drift
loops. The model-class allowlist **[DOCUMENTED]** (`sklearn / lightgbm / xgboost / catboost /
kailash_ml / torch / lightning`) is the structural enforcement — but it has *holes* the quant layer
will be tempted to fill with raw code. Enumerated, with the disciplined alternative:

| Temptation (raw library) | Why tempting | Framework-first defense |
|---|---|---|
| Raw `lightgbm.train()` for the signal model | "I know lightgbm, the pipeline is overhead" | BLOCKED. `lightgbm.` is allowlisted — route through `TrainingPipeline(model_spec=ModelSpec(model_class="lightgbm.LGBMRegressor"))`. You get registry + auto-logging + calibration for free. |
| Raw `hmmlearn` for regime detection | Not allowlisted, "easiest to just import it" | Wrap as a Core-SDK RegimeNode (§5.2 option 2) OR `kailash_ml.regime.*` upstream (option 1). Never a bare `import hmmlearn` in desk signal code. |
| Raw `PyPortfolioOpt` for HRP/BL | No kailash-ml optimizer exists | LEGITIMATE to wrap (no Kailash framework does this) — but wrap as `kailash_ml.portfolio.*` / a single desk node with polars-boundary discipline, NOT scattered raw calls (§7.2). |
| Raw `scipy.stats.ks_2samp` for drift | "one function, why an engine" | BLOCKED. `DriftMonitor` ships KS/PSI. Use it. |
| Raw `sklearn` SHAP / `shap` directly | "shap is its own library" | Use `ModelExplainer` (`[explain]` extra) — it wraps SHAP polars-natively. |
| Raw pandas for feature engineering | "everyone uses pandas for time series" | BLOCKED — the deepest trap. kailash-ml is polars-native; a pandas round-trip is where look-ahead/forward-fill leakage enters (research §3.3, `05` §2.1). Stay in polars; conversions only in `interop.py`. |
| Raw `optuna` / `hyperopt` for tuning | "the standard tuners" | `hyperparameter_search.py` ships bayesian + successive_halving. Use it for *model* HP; VectorBT for *strategy* params (§8 boundary). |
| Raw IC / Spearman computation in a sidecar | EvalSpec may not ship IC | Contribute `ic_spearman` upstream to `EvalSpec` (§4.1) — fix the framework, do not post-process (`zero-tolerance.md` Rule 4). |
| Raw River online learning | Not allowlisted | Core-SDK streaming node feeding features back (§4.4 option 2), `kailash_ml.streaming.*` upstream later. |
| Raw `ruptures` changepoint | Not allowlisted, offline algo | Core-SDK node (§5.2) — it is a one-shot scan, not a registered model. |

**The single rule that prevents all of these [INFERENCE]:** every numeric/ML operation either (a)
routes through a documented kailash-ml engine, or (b) if no engine exists, is wrapped under the
`kailash_ml.` allowlist prefix as an upstream contribution / a single bounded Core-SDK node — never
a bare third-party import in desk strategy code. The allowlist's inclusion of `kailash_ml.` is the
designed extension point: the framework anticipates that you will need models it does not ship, and
gives you a legal namespace to add them.

---

## 12. Consolidated Maps-Well vs. Gaps Table

### Maps well onto documented kailash-ml (use as-is)

| Concern | Engine | Provenance |
|---|---|---|
| Multi-asset point-in-time feature store | `FeatureStore` (ConnectionManager, polars-native) | DOCUMENTED |
| Gradient-boosting signal models (LGBM/XGB/CatBoost) | `TrainingPipeline` + allowlist | DOCUMENTED |
| Sequence models (intraday, complementary) | `TrainingPipeline` (Lightning, `[dl]`) | DOCUMENTED |
| Clustering regime detection (GMM/k-means) | `TrainingPipeline` (`sklearn.` allowlisted) | DOCUMENTED |
| Signal-prediction ensembling | `ensemble.py` | DOCUMENTED |
| Covariate drift (KS/PSI/chi2/JS) | `DriftMonitor` | DOCUMENTED |
| Probability calibration (pre-sizing) | `TrainingPipeline.calibrate` | DOCUMENTED |
| SHAP explainability (audit/HITL) | `ModelExplainer` (`[explain]`) | DOCUMENTED |
| Experiment tracking + DSR trial counting | `ExperimentTracker` (nested runs) | DOCUMENTED |
| Model HP tuning | `hyperparameter_search.py` | DOCUMENTED |
| Model lifecycle (shadow/production for proven-edge gate) | `ModelRegistry` | DOCUMENTED |
| Model serving to backtest/live | `InferenceServer` (REST/Nexus, sig validation) | DOCUMENTED |
| Retraining decision (LLM-first, guardrails) | Kaizen `RetrainingDecisionAgent` + `AgentGuardrailMixin` (`[agents]`) | DOCUMENTED |
| Execution RL (Phase 2, bounded) | `rl/` (`[rl]`) | DOCUMENTED |
| Data profiling / EDA | `DataExplorer`, `ModelVisualizer` | DOCUMENTED |

### Gaps requiring custom build or upstream contribution

| Gap | Severity | Disposition (framework-first) |
|---|---|---|
| Portfolio optimization (MV/BL/HRP/Kelly) | **HIGH** — no engine exists | Wrap `PyPortfolioOpt`/`Riskfolio-Lib` as desk node v1 → `kailash_ml.portfolio.*` upstream (§7.2). The largest build item. |
| HMM regime detection (`hmmlearn`) | **HIGH** — not allowlisted | Core-SDK RegimeNode v1 → `kailash_ml.regime.*` upstream (§5.2). |
| Changepoint detection (`ruptures`) | MED — not allowlisted, offline | Core-SDK node (§5.2). |
| Online learning / streaming (River) | MED — not allowlisted, no streaming engine | Core-SDK streaming node feeding features → `kailash_ml.streaming.*` upstream (§4.4). |
| Performance drift (rolling IC / CUSUM / drawdown) | **HIGH** — `DriftMonitor` is covariate-only | Custom statistic upstream if pluggable, else scheduled Core-SDK monitor node (§6.2). |
| Spearman-IC training objective / metric | MED — `EvalSpec` IC support unconfirmed | Contribute `ic_spearman` to `EvalSpec` upstream (§4.1). |
| Multi-cadence as-of join (price/fundamentals/news) | MED — feature store does PIT queries, join unconfirmed | **DataFlow** concern, not ML — route to dataflow-specialist (§3.3). |
| Two-drift-surface unification (River + DriftMonitor) | LOW — seam, not a blocker | One alert router; v1 acceptance criterion (§6.3). |

### Phantom citations to NOT implement against (from research `10` §12.3)

`FeatureEngineeringNode`, `HMMRegimeNode`, `LightGBMInferenceNode`, `HRPOptimizationNode` —
**[BRIEF-INVENTED — DOES NOT EXIST]** in the documented kailash-ml surface (§2). The real shape is
engine-method-calls wrapped in desk-authored Core-SDK nodes.

---

## 13. Risks, Open Questions, and `/implement` Prerequisites

### Risks

1. **Unverified API surface.** Every **[DOCUMENTED]** claim rests on the specialist architecture
   description, not an installed wheel (`kailash_ml` was not importable in this environment). The
   first `/implement` action MUST be `pip install kailash-ml[all]` + an import-execution sweep
   (`tools/check_doc_api_examples.py`-style, per `spec-accuracy.md` MUST-7) that converts every
   documented method signature here into a verified one. If a signature differs, this mapping is
   amended same-shard (`specs-authority.md` Rule 5).
2. **Portfolio-optimization build cost.** §7 is net-new engine work and the largest single item;
   under-scoping it risks v1 shipping signals with no disciplined sizing (the Kelly/HRP layer).
3. **Regime-engine lifecycle seam.** HMM/changepoint outside `ModelRegistry` (§5.2 option 2) means
   their proven-edge-gate wiring is manual; easy to forget, leaving a regime model promoted to
   production without the gate research `05` §4 mandates.
4. **Two drift surfaces (§6.3) + covariate-vs-performance drift (§6.2)** can produce three drift
   signals (River streaming, DriftMonitor covariate, desk performance-IC) that must converge on one
   alert router or the desk runs blind across surfaces.
5. **polars-boundary discipline in wrapped libraries.** Every wrapped raw library
   (`PyPortfolioOpt`, `hmmlearn`, River) is a pandas-leak risk at its boundary; the polars↔X
   conversion MUST follow the `interop.py` pattern or look-ahead re-enters where the framework
   guarantee ends.

### Open questions (resolve at architecture / `/implement`)

1. Does `EvalSpec` accept a **custom callable metric** (→ `ic_spearman` inline) or must IC be an
   upstream contribution? (§4.1)
2. Is `DriftMonitor` **open to custom drift statistics** (it ships JS divergence — pluggable?) so
   rolling-IC lands upstream, or is the performance-drift monitor a desk sidecar? (§6.2)
3. Does `FeatureStore` expose a **multi-cadence as-of join**, or is that fully a DataFlow temporal
   join the feature store consumes downstream of? (§3.3)
4. How many parallel signal models can one inference path serve before intraday latency suffers
   (research `10` §14 Q2)? Benchmark `InferenceServer` batch/caching at v1.
5. Confirm the **Black-Litterman view payload contract** (typed JSON in DataFlow → portfolio node,
   §7.3) — this interface must be locked early because it is stable across the desk-node →
   upstream-engine graduation.

### `/implement` prerequisites (ordered)

1. `pip install kailash-ml[all]`; import-execution sweep verifying §1 engine surface + §8/§4
   method signatures. Amend this file with verified-vs-documented deltas.
2. Confirm allowlist contents by reading `_shared.py::validate_model_class` against the installed
   wheel (this mapping's allowlist claim is the load-bearing fact for §5, §7, §11).
3. Resolve open questions 1–3 (custom IC metric, custom drift statistic, as-of join) — they decide
   how many gaps are upstream contributions vs. desk sidecars.
4. Spec the `kailash_ml.portfolio.*` interface (BL-view payload) before any optimizer code.

---

## 14. Summary

The classical quant layer maps onto Kailash ML **cleanly where the framework already ships the
engine** — the polars-native `FeatureStore` (whose ConnectionManager point-in-time design IS the
backtest look-ahead defense), `TrainingPipeline` for gradient-boosting signals (every model
research recommends is allowlisted), `DriftMonitor` for covariate drift (KS/PSI map one-to-one),
`ModelRegistry` for the proven-edge promotion lifecycle, `InferenceServer` for serving into
NautilusTrader, the Kaizen `RetrainingDecisionAgent` for the LLM-first retrain decision, and
`ExperimentTracker` whose nested-run count feeds the Deflated Sharpe Ratio. Calibration,
SHAP explainability, and HP search are direct wins satisfying fund-grade D1/D4 requirements.

The **gaps are concentrated and nameable**: portfolio optimization (no engine — the largest
build), HMM/changepoint regime detection (not allowlisted — Core-SDK nodes then upstream),
performance-drift (DriftMonitor is covariate-only), online learning (River, not allowlisted), and
a Spearman-IC metric. Each gap has a framework-first disposition that wraps the missing capability
under the `kailash_ml.` allowlist prefix or a bounded Core-SDK node — **never a bare third-party
import in desk strategy code**, which is the discipline that keeps the polars look-ahead guarantee
intact. The boundary is sharp: kailash-ml owns models (train/serve/monitor/explain);
NautilusTrader owns market simulation; Core SDK orchestrates; DataFlow owns point-in-time data;
Kaizen owns the LLM reasoning above the numeric layer. The four phantom node names in the research
file are flagged so no downstream session builds against them.
