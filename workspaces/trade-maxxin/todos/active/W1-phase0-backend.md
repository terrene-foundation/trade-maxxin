# W1 — Phase-0 backend MVP (crypto paper, Rung 0→1)

**Wave status:** `[V1]` — the riskiest + highest-value wave. If the point-in-time spine leaks, everything downstream is an artifact.

## First-class sub-waves (F6 wave-loop declaration)

W1 is one value-ranked milestone-group decomposed into three first-class wave-gate sub-waves. Each lettered sub-wave carries a cumulative load-bearing-invariant count in its header and a stated inter-wave G-gate that fires at its boundary before the next sub-wave launches. All three are harness-backed (a live pytest / Tier-2 regression / <10ms bench loop fires during the session), so each may use up to the harness-backed bound.

| Sub-wave | Scope                                                                | Cumulative load-bearing invariants                                        | Harness-backed?                | Bound           | Status |
| -------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------ | --------------- | ------ |
| **W1a**  | Leakage spine + domain model + adapter contract + handoff schema     | ≈40 (data-spine 27 + model 12 + handoff 8 — over base, so harness-backed) | yes (live pytest loop)         | ≤30–50 — within | within |
| **W1b**  | Classical engine + crypto adapter + agent desk + validation/backtest | ≈48                                                                       | yes (Tier-2 regression fires)  | ≤30–50 — within | within |
| **W1c**  | Risk gate SHADOW + audit spine + tests                               | ≈45                                                                       | yes (<10ms bench + regression) | ≤30–50 — within | within |

**Inter-wave gates:**

- **G(W0→W1) = C3 = GO receipt** — W0-08 + W0-09 green. NO W1+ todo (any sub-wave) is mergeable before C3 = GO (F8). This is the single implicit dependency; it is NOT duplicated per-todo.
- **G(W1a→W1b)** — the spine #1 test (W1-87) + the C8 hot-store seam test (W1-88) are green. The leakage-free spine must be proven before any engine reasons over it. (W1-87/W1-88 are physically located at the W1 file tail but are the W1a-exit gate tests — they validate the W1a data-spine and constitute this boundary regardless of file position.)
- **G(W1b→W1c)** — the classical engine + agent desk + backtest engine are in place; the dispose contract (W1c) assembles their sub-gates.
- **G(W1→W2)** — the single `dispose` contract (W1-78) + the audit anchor (W1-79/W1-80) are live; the Decision-Packet-producing surface is real for the W2 UI WIRE todos.

**Founder-gate flag (F7) — ✅ RESOLVED 2026-06-26:** the founder OVERRODE the deferral ("no deferment") — W1-89 (macro/alt feeds) is a `[V1]` W1a BUILD shipping in Phase-0. Counted in the W1a invariant surface.

---

## W1a — Leakage spine + domain model + adapter contract + handoff schema

### Data spine (W1a)

### [W1-01] [V1] GATE — Data-spine C3 probe slice (ConnectionManager/bulk/multi_tenant/5-absent)

- **Spec:** `specs/01 §3, §9` (C3 table), `specs/11 §2.1, §3` · **Value-anchor:** the founder's first GO/NO-GO — if `ConnectionManager`/Express/bulk-node/multi-tenant surfaces are phantom on the pinned wheel, the whole spine is built on sand (`specs/01 §9`: "the single highest-priority data-spine deliverable").
- **Invariants (4):** (1) `kailash.db.connection.ConnectionManager` imports clean on the pinned wheel; (2) `@db.model` generates the 4 bulk nodes (`*BulkCreate/Upsert/Update/Delete`) per model; (3) `multi_tenant=True` + `TenantContextSwitch` + `QueryInterceptor` resolve; (4) the 5 ABSENT-in-1.2.0 capabilities (Fabric/Derived/Retention/Events/Provenance) are confirmed-refuted so build-paths route to Core SDK, not a phantom DataFlow surface.
- **Depends on:** W0-08 (this is the data-spine slice of the W0 C3 sweep; the architecture domain owns the umbrella C3 GATE + version pin — this contributes the data-spine symbols into the single sweep script).
- **Scope:** Contribute the data-spine symbols to the runnable C3 sweep script: import each, emit `[VERIFIED]`/`[REFUTED]`. Records the receipt that the keystone path and the bitemporal-write path are buildable on the pinned wheel.
- **Done when:** the C3 receipt lists each data-spine symbol with a live-probe verdict; `ConnectionManager` + bulk nodes + multi-tenancy = VERIFIED, or NO-GO with the must-build re-baselined.

### [W1-02] [V1] BUILD — Bitemporal fact-table models (Bar/Tick/OnChainMetric/Funding)

- **Spec:** `specs/01 §2` (bitemporal schema) · **Value-anchor:** the founder's crypto paper MVP needs OHLCV + tick + perp-funding history stored leakage-free; these are the fact tables every as-of decision reads from (Phase-0 "proves the point-in-time spine").
- **Invariants (6):** (1) PK is exactly `id`; (2) `valid_time` + `transaction_time` are distinct USER columns, NEVER overloading `created_at`/`updated_at` (DF-104); (3) `value` is `Decimal`, never float; (4) `instrument_id` is a separate indexed column, not the PK; (5) every model carries `source` + `__dataflow__ = {"multi_tenant": True}`; (6) `Bar.ts_event` = bar CLOSE time, never open.
- **Depends on:** W0-08 (C3 = GO)
- **Scope:** Define the four core crypto fact-table `@db.model` classes with the canonical bitemporal shape. No raw-symbol fields — `instrument_id` only. Pure model declarations + `__dataflow__` flags; no logic.
- **Done when:** all four models register; generated nodes (11/model) exist; a read-back confirms a written row carries both time axes as distinct columns; `multi_tenant` adds `tenant_id`.

### [W1-03] [V1] BUILD — Instrument dimension + UniverseMembership (survivorship-free)

- **Spec:** `specs/01 §4` (canonical instrument key), `§7` (survivorship-free universe) · **Value-anchor:** crypto's ~58% dead-token rate means a backtest over a survivorship-biased universe is an artifact; the founder's first thesis must see delisted tokens as visible-before-delist (D-RT4 "regime-stratified performance is a hard gate").
- **Invariants (5):** (1) `instrument_id` format `asset_class::symbol@venue`; (2) `asset_class` on `Instrument` enables the strong-separation seam; (3) `UniverseMembership` carries `listed_at` + `delisted_at` (None = still listed); (4) delist is an APPENDED row, never an in-place update; (5) both carry `multi_tenant=True`.
- **Depends on:** W0-08 (C3 = GO)
- **Scope:** Define `Instrument` (the one dimension table) + `UniverseMembership` with validity intervals. These are the slowly-changing dimensions (Express-cacheable per §6). No window-function read here — the universe as-of filter is `$lte`/`$gt` ListNode operators.
- **Done when:** both models register; a delist appends a new row (old row intact); the as-of universe filter (`listed_at <= as_of AND (delisted_at IS NULL OR delisted_at > as_of)`) returns the correct membership at two timestamps.

### [W1-04] [V1] BUILD — \_market_sql.py point-in-time KEYSTONE (sole sanctioned raw-SQL)

- **Spec:** `specs/01 §3` (sanctioned raw-SQL seam), `specs/11 §4.1` (keystone must-build) · **Value-anchor:** THE single highest-value data-spine deliverable — the window-function as-of read Express cannot express; without it there is no leakage-free decision read, and "everything downstream is an artifact" (`specs/01 §1`, the founder's #1 moat-enabler per D-RT1).
- **Invariants (5):** (1) ALL raw temporal SQL lives in this ONE module — SQL anywhere else is BLOCKED; (2) `?` placeholders only, never f-string/concat; (3) table/column identifiers validated against `[a-zA-Z_][a-zA-Z0-9_]*` before interpolation; (4) `ROW_NUMBER() OVER (PARTITION BY instrument_id[, metric] ORDER BY valid_time DESC, transaction_time DESC)` filtered to rank 1; (5) the predicate carries `tenant_id` (ConnectionManager bypasses `QueryInterceptor`, so tenant scoping is the implementer's responsibility per §8).
- **Depends on:** W1-02 (bitemporal fact-table models), W1-06 (shared ConnectionManager instance)
- **Scope:** Author the isolated `_market_sql.py` holding the parameterized `POINT_IN_TIME` window query + an identifier-validation helper. READ-ONLY and TEMPORAL-ONLY — no writes here. ~150 LOC of load-bearing SQL + validation.
- **Done when:** the module exposes one as-of read fn; `pytest` confirms it returns rank-1 per logical key; an attempt to interpolate a non-matching identifier raises; no f-string SQL anywhere (grep-clean).

### [W1-05] [V1] BUILD — Composite bitemporal index (hot-path)

- **Spec:** `specs/01 §2` (indexing the hot path) · **Value-anchor:** without the `(instrument_id, valid_time, transaction_time)` index the as-of read table-scans and the founder's backtest is "unusably slow at tick scale" — the difference between a usable MVP and a non-functional one.
- **Invariants (3):** (1) composite index on `(instrument_id, valid_time, transaction_time)` exists for every bitemporal fact table; (2) bar-scan index on `(instrument_id, ts_event)`; (3) created via `ConnectionManager.create_index` or migration — NOT assumed auto-created by `__dataflow__` (the 1.2.0 gotcha).
- **Depends on:** W1-02 (bitemporal fact-table models), W1-06 (shared ConnectionManager)
- **Scope:** An idempotent index-creation step (migration or `create_index` call) for each fact table's bitemporal + bar-scan keys. Verify at `/implement` whether `__dataflow__` index declarations auto-create; if not, this step is load-bearing.
- **Done when:** `EXPLAIN` on the as-of read shows index use, not a seq-scan; re-running the index step is a no-op.

### [W1-06] [V1] BUILD — Shared ConnectionManager + as-of read API (error taxonomy)

- **Spec:** `specs/01 §1` (as-of read contract + error taxonomy), `§3` condition 4 (shared instance) · **Value-anchor:** the founder's decision reads MUST fail LOUD on a missing/future `as_of` — a silently-dropped `as_of` or a clamp is the exact leakage bug the whole desk exists to prevent (`specs/01 §1`).
- **Invariants (5):** (1) ONE `ConnectionManager` per process, shared across DataFlow/FeatureStore/ModelRegistry (pool-exhaustion defense); (2) `as_of=None` on a decision read → `AsOfRequiredError` (no "latest" default); (3) `as_of > now()` → `AsOfInFutureError` (never silently clamped); (4) no row for a key → empty (NOT nearest-row fallback); (5) the as-of path bypasses the row cache (type-level — §6).
- **Depends on:** W1-04 (\_market_sql.py keystone)
- **Scope:** The thin Python API wrapping `_market_sql.py`: a shared `ConnectionManager` accessor + an `as_of_read(instrument_id, metric, as_of, tenant_id)` fn enforcing the error taxonomy. ~120 LOC. No caching layer touches this path.
- **Done when:** the three error conditions raise the named errors; empty-for-key returns empty not nearest; a second importer of the accessor gets the SAME `ConnectionManager` instance.

### [W1-07] [V1] BUILD — Per-source normalization → canonical instrument_id (crypto)

- **Spec:** `specs/01 §4` (normalize before storage), `§5` (ingest trigger), `specs/11 §4.1` (per-source normalization must-build) · **Value-anchor:** raw exchange symbols (`BTCUSD` vs `BTC-USDT` vs `XBT/USD`) must NEVER land persisted — the founder's one crypto venue feeds a clean canonical key so cross-asset queries are one path (D2 seamless UX).
- **Invariants (4):** (1) raw exchange symbol → `instrument_id` mapping happens in the ingest node BEFORE the DataFlow write; (2) no raw-symbol ever persists; (3) normalization is a first-class ingest-node responsibility, not an afterthought; (4) output is the canonical `asset_class::symbol@venue` form.
- **Depends on:** W1-03 (Instrument dimension), W1-02 (bitemporal fact-table models)
- **Scope:** A Core SDK ingest node mapping one crypto venue's raw symbols → `instrument_id`, sitting upstream of the DataFlow bulk write. Symbol-map table or deterministic transform. ~100 LOC.
- **Done when:** a raw-symbol tick is normalized + persisted with the canonical `instrument_id`; a read confirms zero raw symbols in storage; an unknown raw symbol surfaces an explicit gap, not a silent drop.

### [W1-08] [V1] BUILD — Content-hash idempotent re-ingest (dedup vs correction)

- **Spec:** `specs/01 §5` (idempotent re-ingest), `§2` (append-only corrections), `specs/11 §4.1` (content-hash idempotent re-ingest) · **Value-anchor:** a re-poll of the same fact must NOT duplicate, but a REVISED fact must append as a correction — this is what makes "what did we know at `as_of`?" reconstructible for the founder's first leakage test.
- **Invariants (4):** (1) `id` = deterministic content hash of `(instrument_id, valid_time, source)`; (2) same fact re-polled → upsert in place (same `id`); (3) revised fact (different value, same logical key) → different `transaction_time` + NEW `id` → appended correction; (4) a hard in-place mutation of a fact row is BLOCKED (append-only).
- **Depends on:** W1-07 (per-source normalization), W1-02 (bitemporal fact-table models)
- **Scope:** The content-hash `id` computation + the `*BulkUpsertNode` (conflict on `id`) wiring for re-poll, and the `*BulkCreateNode` correction-append path for revisions. ~120 LOC. Uses generated bulk nodes in a `WorkflowBuilder`, not Express.
- **Done when:** bulk-upsert the same batch twice → row count unchanged; a revised value for the same logical key → a NEW row with a later `transaction_time`; both rows survive (append-only).

### [W1-09] [V1] WIRE — Crypto streaming + bulk-historical ingest → live DataFlow store

- **Spec:** `specs/01 §5` (streaming + bulk-historical pipelines), flow-gap "[V1] Classical-signal data-warmup/seed" · **Value-anchor:** the founder's classical engine (HMM + momentum) needs warm history before the first thesis — "a cold first-run store yields no signal"; this wires the seed + the live tick feed so the first run has data.
- **Invariants (4):** (1) streaming uses a Core SDK persistent-WS node → `*BulkCreateNode` micro-batches (~1k ticks/write); (2) bulk-historical uses a batch-download node → `*BulkCreateNode` with `use_copy=True` on PG; (3) every write routes through DataFlow bulk nodes (validation + multi-tenancy + audit fire) — NEVER ConnectionManager; (4) `error_strategy="continue"`, high `max_errors`, `conflict_resolution="skip"`.
- **Depends on:** W1-07 (per-source normalization), W1-08 (content-hash idempotent re-ingest)
- **Scope:** Connect the real crypto venue WS + a one-time historical backfill to the normalization → bulk-write path. This is the WIRE: real venue data flows end-to-end into the store, zero mock. Classical-signal warm-up = the historical backfill leaving enough history for HMM/momentum.
- **Done when:** real crypto ticks + a historical window land in DataFlow verified by read-back; the warm-up window holds enough bars for the first HMM/momentum signal; a venue-feed gap surfaces as an explicit gap-marker (C6 failover), never a stale forward-fill.

### [W1-10] [V1] BUILD — Scheduled rollups (bars→Feature table) via ConnectionManager agg

- **Spec:** `specs/01 §5` (scheduled rollups), `§9` (Derived Models absent in 1.2.0) · **Value-anchor:** the founder's classical features (VWAP, realized-vol windows) are derived from raw bars; since DataFlow Derived Models are absent on 1.2.0, this is the must-build rollup path the feature engine reads.
- **Invariants (4):** (1) a scheduled Core SDK workflow drives the rollup (NOT `@db.derived_model` — absent); (2) window/agg SQL goes through the SAME shared `ConnectionManager` (or `FeatureStore.compute`); (3) results land via `*BulkUpsertNode` into a `Feature` model; (4) the `Feature` model carries the bitemporal shape if it participates in an as-of read.
- **Depends on:** W1-06 (shared ConnectionManager), W1-09 (crypto ingest)
- **Scope:** A `Feature` `@db.model` + a scheduled Core SDK rollup workflow computing windowed aggregates and upserting them. The agg SQL lives in the rollup workflow (read-side via ConnectionManager). ~150 LOC.
- **Done when:** a scheduled run aggregates bars into `Feature` rows verified by read-back; re-running the rollup is idempotent (upsert); the feature read honors the as-of contract if bitemporal.

### Domain model + adapter contract (W1a)

### [W1-11] [V1] BUILD — Unified instrument/order/fill/position domain model (@db.model)

- **Spec:** `specs/02 §2.1-2.6` · **Value-anchor:** every agent, strategy, risk engine, and UI component speaks ONE canonical vocabulary — the founder's "discuss with me" narration (V1 cross-cutting theme) reads these typed fields, not per-venue wire shapes.
- **Invariants (5):** (1) `Instrument.id` canonical convention `asset_class::symbol@venue`; (2) `client_order_id` is the immutable idempotency key set at creation; (3) `Position.valid_from`/`valid_to` append-only bitemporal (never overwrite); (4) all monetary fields `Decimal` not float; (5) every model declares `multi_tenant=True` from day one (D1 productize-later, config not migration).
- **Depends on:** W0-08 (C3 = GO)
- **Scope:** Declare `Instrument`, `OrderIntent`, `Fill`, `Position`, `Account` plus the enums (`AssetClass`, `OrderType`, `OrderSide`, `TimeInForce`, `OrderStatus`, `AutonomyLevel`, `Environment`) and per-class metadata dataclasses as DataFlow `@db.model` types. Pure structure + the 11 generated nodes per model; no adapter logic.
- **Done when:** all six models materialize via DataFlow; a write-then-read-back of each (per `rules/testing.md` state-persistence) returns identical `Decimal` values; `multi_tenant=True` present on every model.

### [W1-12] [V1] BUILD — AssetClassAdapter ABC + AdapterRegistry (C6 keystone)

- **Spec:** `specs/02 §3, §3.1, §9.1` · **Value-anchor:** C6 (RATIFIED D-RT3) — removing/replacing a venue must be a config change, never a code change; this is what makes "survive a single-venue FTX-class failure" structurally true.
- **Invariants (4):** (1) the 10 abstract methods + 2 abstract properties (`supported_order_types`, `environment`) define the ONLY surface strategy/router code touches; (2) `AdapterRegistry` is keyed by venue name; (3) NO venue name string appears in router logic; (4) `environment` (PAPER|LIVE) is a flag, not a subclass (research-to-live parity).
- **Depends on:** W1-11 (unified domain model)
- **Scope:** Define the `AssetClassAdapter` abstract base and the `AdapterRegistry` (register/lookup by venue name). No concrete adapter yet. This is the seam every later adapter plugs into.
- **Done when:** a test that swaps `AdapterRegistry["bybit"]` for a stub adapter produces identical router selection behavior (C6 §9.1 testable property); `supported_order_types` and `environment` are abstract and enforced.

### [W1-13] [V1] BUILD — MarketCalendar + order-type-mapping primitives (crypto)

- **Spec:** `specs/02 §2.6, §5` · **Value-anchor:** the unified order-type table is what lets the founder express one `OrderType.BRACKET` and have every venue translate it natively — without it, leverage-stop enforcement (D-RT3) cannot be venue-portable.
- **Invariants (3):** (1) the unified→venue order-type map is the single translation table; (2) an unsupported `order_type ∈ adapter.supported_order_types` is rejected with a typed error BEFORE any venue call; (3) `MarketCalendar.is_open()` is asset-class-aware (crypto 24/7, FX Sun-5pm-ET open).
- **Depends on:** W1-12 (AssetClassAdapter ABC)
- **Scope:** Build the `MarketCalendar` base (crypto = always-open first) and the unified-order-type validation helper the router calls. Structure + crypto calendar only; FX/equity calendars land with their adapters in W3.
- **Done when:** an unsupported order type returns a typed pre-venue error; the crypto calendar reports 24/7; the order-type map round-trips for every `OrderType` the crypto adapter declares.

### Handoff schema (W1a) — locked before consumers

### [W1-14] [V1] BUILD — Lock LLM↔Classical typed handoff schema (both directions, versioned)

- **Spec:** `specs/03 §5.1` (Table 11.1), `§5.2` (Table 11.2), `specs/11 §4.1` (BL view payload "MUST be locked early, stable across node→engine graduation") · **Value-anchor:** D-RT2's USP rests on LLM-alpha transferring to classical execution deterministically; locking this typed contract in W0/W1a means the node→engine graduation later does NOT re-break every consumer the founder relies on.
- **Invariants (5):** (1) `regime_label` is a closed str-enum {BULL,BEAR,RANGE,CRISIS}; (2) all floats range-bounded per spec (`regime_confidence`[0,1], `risk_appetite_mult`[0.5,2.0]); (3) `thesis_approved=False` ⇒ classical returns zero positions, no questioning; (4) `bl_views`/`bl_confidence` are `dict[str,float]` keyed by asset, validated together (every view has a confidence); (5) schema is versioned + immutable across the node→engine graduation (a version field, never silent field-shape drift).
- **Depends on:** W0-08 (C3 = GO)
- **Scope:** Define both payloads as typed dataclasses/pydantic models in a single `handoff` module — the SOLE conversion point between the LLM plane and the classical plane. No LLM-prose parsing anywhere; classical consumes the typed object only. Add a schema-version field so node→engine graduation is a compatibility check, not a rewrite.
- **Done when:** both payload types instantiate + round-trip-validate against the spec field tables; an out-of-range float or non-enum `regime_label` raises; `thesis_approved=False` provably yields zero positions in a unit test; the schema version constant exists and a conformance test pins it.

### [W1-15] [V1] BUILD — user_direction_preferences advisory field on handoff context

- **Spec:** `specs/03 §5.1` (handoff), flow-gap "[V1] User direction-preference injection into the StrategyIdeator" · **Value-anchor:** the founder wants to steer the desk ("lean long crypto", "no leverage this week") without it being an order; this validated flow-gap has no field today and the handoff schema is the right place to lock it before downstream consumers form.
- **Invariants (3):** (1) it is a typed advisory context field carried alongside the §5.1 payload, NOT an order and NOT an LLM-prose pipe; (2) the classical layer treats it as a soft preference (strategy filter / risk-appetite bias), never a hard-coded dispatch rule (LLM-first — no if/else routing on its contents in any agent path); (3) it is schema-versioned with the handoff (locked early per W0).
- **Depends on:** W1-14 (handoff schema)
- **Scope:** Add the `user_direction_preferences` typed field to the handoff context so the StrategyIdeator (W4) and the classical filter can read it. This todo BUILDS the field + its classical-side consumption (preference → `strategy_filter`/`risk_appetite_mult` bias); the agent-desk reasoning over it is the agent-desk domain (W4-01).
- **Done when:** the field exists on the versioned handoff context; the classical layer biases `strategy_filter`/`risk_appetite_mult` from it without any keyword/regex dispatch; a unit test confirms a preference shifts the classical filter while never emitting an order.

### [W1-16] [V1] TEST — Strategy-layer C3 probe slice (ml engines + hmmlearn/PyPortfolioOpt)

- **Spec:** `specs/03 §7.3` (phantom node names), `§9 C3`, `specs/11 §2` (the import-execution sweep) · **Value-anchor:** §7.3 confirms `FeatureEngineeringNode`/`HMMRegimeNode`/`LightGBMInferenceNode`/`HRPOptimizationNode` are brief-invented; the founder cannot build the classical layer until C3 proves which kailash-ml engine methods (`FeatureStore.ingest`, `TrainingPipeline.train`, `DriftMonitor.check_drift`, `InferenceServer.predict`, `ModelExplainer`) actually resolve AND that `hmmlearn`/`PyPortfolioOpt` import clean in the pinned venv.
- **Invariants (3):** (1) every cited kailash-ml engine method is probed for existence + signature, not assumed; (2) each phantom node name asserts-resolves-against-NO-surface; (3) `hmmlearn` + `PyPortfolioOpt` (the two desk-node gap libs) import clean and emit a `[VERIFIED]`/`[REFUTED]` receipt.
- **Depends on:** W0-08 (this IS part of W0 C3 = GO — the strategy-layer slice of the global sweep)
- **Scope:** Contribute the strategy-domain symbols to the single C3 sweep script (do not author a separate sweep). Probe `FeatureStore`, `TrainingPipeline`, `DriftMonitor`, `ModelRegistry`, `InferenceServer`, `ModelExplainer`/SHAP, plus bare `hmmlearn`/`PyPortfolioOpt`. Emit verdicts into the shared C3 receipt.
- **Done when:** the C3 receipt lists each strategy-layer symbol with a live-probe `[VERIFIED]`/`[REFUTED]` verdict; any `[REFUTED]` kailash-ml capability is re-classified must-build and the spec amended same-shard; classical-layer W1 todos are GO only after this passes.

---

## W1b — Classical engine + crypto adapter + agent desk + validation/backtest

### Classical engine (W1b)

### [W1-17] [V1] BUILD — Classical feature engineering via ml FeatureStore (point-in-time)

- **Spec:** `specs/03 §3.1` (feature families), `specs/11 §1` L2 (ML + DataFlow point-in-time), C8 (as-of reads from DataFlow only) · **Value-anchor:** flow-gap "[V1] Classical-signal data-warmup/seed" — HMM + momentum need history; this is the engine that turns the bitemporal store into the feature vectors the GBDT signal needs.
- **Invariants (6):** (1) ALL features computed point-in-time (no post-`as_of` data in any feature); (2) features read ONLY from the DataFlow canonical store via the keystone path, NEVER the Nautilus catalog (C8); (3) polars-native end-to-end through `FeatureStore.ingest`/`.query` — no raw lightgbm/pandas; (4) one `FeatureSchema` per horizon (intraday/swing/position) with the §3.1 family members; (5) on-chain crypto features (funding rate, exchange netflow, whale ratio) gated to crypto instruments only; (6) feature names are stable IDs (drift attribution + SHAP depend on stable naming).
- **Depends on:** W1-14 (handoff schema), W1-04 (point-in-time keystone)
- **Scope:** A desk-authored Core-SDK node wrapping `FeatureStore` that ingests the as-of feature vector per instrument/horizon. Tag the intraday crypto/FX family (momentum, volatility, volume, microstructure, on-chain) for W1; cross-asset/macro families are W3-relevant. BUILD = structure + the point-in-time discipline; the WIRE-to-real-DataFlow is W1-18.
- **Done when:** given a seeded DataFlow store, the node returns a polars feature frame whose every column resolves against `§3.1`; a leakage test (feature requested at `as_of=T` that secretly reads `T+1` data) FAILS the build; zero direct Nautilus-catalog reads (grep gate).

### [W1-18] [V1] WIRE — Feature engineering against live seeded crypto store

- **Spec:** `specs/03 §3.1`, flow-gap "[V1] Classical-signal data-warmup/seed" · **Value-anchor:** the founder's first thesis needs real warmed history; a feature node returning hardcoded vectors is the same bug as a mock UI — the GBDT would train on fiction.
- **Invariants (3):** (1) features flow from real ingested Bybit-testnet/crypto OHLCV+on-chain data, zero mock vectors; (2) the warmup/seed produces enough history for the longest-window feature (ROC-60, realized-vol) to be non-null at first thesis; (3) the as-of read resolves through the ConnectionManager keystone (C8 grep-clean).
- **Depends on:** W1-17 (feature engineering BUILD), W1-09 (crypto adapter + seeded store)
- **Scope:** Connect the feature node to the real seeded crypto store; implement the data-warmup/seed step so the first run is not cold. Verify end-to-end that a feature query at a real `as_of` returns real, fully-populated vectors.
- **Done when:** real seeded crypto data flows end-to-end into a populated feature frame, zero mock; the longest-window feature is non-null on the first post-seed thesis; the leakage + C8 grep gates stay green.

### [W1-19] [V1] BUILD — GBDT signal models via ml TrainingPipeline (regime-conditional)

- **Spec:** `specs/03 §3.2` (LightGBM/XGB/CatBoost allowlisted; SHAP required), `§8` (honest IC), `specs/11 §1` L2 · **Value-anchor:** the classical engine "prices what the LLM surfaces" (D-RT2); the intraday-systematic crypto/FX strategies are classical-led (§2.1), so the founder's first live-paper edge runs through these signal models.
- **Invariants (5):** (1) training routes through `TrainingPipeline` (LightGBM) — raw lightgbm/sklearn BLOCKED; (2) a SEPARATE signal model per regime, and the §5.1 `regime_label` gates which model runs inference (the primary LLM→classical alpha-transfer mechanism); (3) SHAP values produced for every production model (explainability + drift attribution); (4) target IC band 0.05–0.10 / honest Sharpe 0.8–1.5 is a build target encoded as a check, not a claim; (5) train/predict consume the typed handoff, never LLM prose.
- **Depends on:** W1-17 (classical feature engineering), W1-14 (handoff schema)
- **Scope:** Desk-authored node(s) calling `TrainingPipeline.train` per regime + `InferenceServer.predict` gated by `regime_label`. Emit `signal_score`[-1,1] + `model_confidence` for the classical→LLM payload. Keep this ≤500 LOC by deferring calibration + SHAP-surface to W1-20.
- **Done when:** a per-regime model trains via TrainingPipeline and predicts a `signal_score` in [-1,1]; switching `regime_label` provably switches which model serves inference; a raw-`import lightgbm` in the desk path fails the framework-first grep gate.

### [W1-20] [V1] BUILD — Signal calibration + SHAP explainability surface

- **Spec:** `specs/03 §3.2` (SHAP required for every production model), `specs/05 §C10` (evidence-tagging) · **Value-anchor:** flow "[V1] Plain-language translation of risk attributions" + G4 narration — the founder's "discuss with me" layer turns SHAP attributions into plain-language explanations; without calibration, `model_confidence` is not a trustworthy posterior for sizing.
- **Invariants (4):** (1) calibration routes through kailash-ml (`pipeline.calibrate`, isotonic/platt) — no raw sklearn `CalibratedClassifierCV`; (2) `model_confidence` is the calibrated posterior, not the raw score; (3) SHAP global + local reports produced per production model via the ML `ModelExplainer`; (4) SHAP feature names match the stable feature IDs (drift attribution depends on it).
- **Depends on:** W1-19 (GBDT signal models)
- **Scope:** Wrap kailash-ml calibration + `ModelExplainer` (requires `[explain]`) into the signal node so `model_confidence` is calibrated and a SHAP attribution dict is available for the narration layer + the classical→LLM `pnl_attribution`/drift surface. Polars-native at the boundary.
- **Done when:** `model_confidence` is the calibrated posterior (a calibration-curve test confirms vs raw); SHAP global importance + per-prediction local contributions resolve via the ML engine; feature-name parity between SHAP output and the feature schema holds.

### [W1-21] [V1] BUILD — HMM RegimeNode (Core-SDK node wrapping hmmlearn)

- **Spec:** `specs/03 §3.3` (HMM primary, hmmlearn NOT in allowlist → desk Core-SDK node), `specs/11 §4.1` ("HMM regime node" must-build), `§7.2` gap table · **Value-anchor:** D-RT1/D-RT2 — the regime label is the gate that selects which signal model runs AND the `hmm_regime` field the LLM reads back; it is the spine of the classical↔LLM regime alpha-transfer the founder's intraday edge depends on.
- **Invariants (5):** (1) wrapped as a registered Core-SDK `RegimeNode` under the `kailash_ml.` allowlist discipline (bounded node, NOT a bare `import hmmlearn` desk script); (2) offline-fit on point-in-time data only (no look-ahead in the fit window, D-RT1); (3) emits `hmm_regime` (str) + posterior into the classical→LLM `§5.2` payload; (4) the fit is reproducible (seeded, deterministic per §testing rules); (5) the node's output regime vocabulary maps cleanly onto the §5.1 `regime_label` enum so HMM-vs-LLM regime conflict is detectable (the Phase-1 conflict-policy hook).
- **Depends on:** W1-14 (handoff schema), W1-17 (classical feature engineering)
- **Scope:** Desk-authored `RegimeNode` v1 wrapping hmmlearn, fitting an HMM offline on point-in-time returns/features and emitting the detected regime + posterior. Designed for later graduation to `kailash_ml.regime.*` — keep the public surface (input frame, output `hmm_regime`+posterior) stable. ≤500 LOC: ruptures changepoint + GMM siblings are a separate W3 todo (W3-10), not here.
- **Done when:** the node fits an HMM on seeded point-in-time data and emits a deterministic `hmm_regime` + posterior into the §5.2 payload; a look-ahead fit (regime at T using T+1 data) FAILS the leakage gate; the regime vocabulary maps to the `regime_label` enum.

### [W1-22] [V1] BUILD — Performance attribution (pnl_attribution by factor)

- **Spec:** `specs/03 §5.2` (`pnl_attribution` dict by factor: momentum, vol, regime…) · **Value-anchor:** G4 "[V1] Plain-language risk/drawdown narration" — the founder's own drawdowns first; `pnl_attribution` is the DATA the narration layer translates into "why did I lose money this week."
- **Invariants (4):** (1) attribution decomposes realized P&L by factor (momentum / vol / regime / on-chain) keyed to the stable feature families; (2) emitted into the §5.2 classical→LLM payload as a typed dict; (3) attribution is computed on realized (forward) P&L only, never backtest; (4) factor keys are stable IDs the narration layer can map to plain language.
- **Depends on:** W1-19 (GBDT signal models), W1-20 (signal calibration + SHAP)
- **Scope:** A node that decomposes realized P&L into the §5.2 factor dict using the signal/SHAP factor structure. BUILD = the decomposition logic + typed output; the WIRE to the live narration read-path is owned by the W2 narration/UI domain (W2-13).
- **Done when:** given realized fills + factor exposures, the node emits a `pnl_attribution` dict whose factors are the stable feature-family IDs; attribution sums reconcile to total realized P&L within tolerance; forward-only invariant holds.

### [W1-23] [V1] TEST — Leakage-free + IC-discipline gates for classical layer

- **Spec:** `specs/03 §8.2` (IC reality discipline), `§1` D-RT1, `specs/06b` (post-cutoff/forward-paper), `§9 C4/C8` · **Value-anchor:** D-RT1 is the moat-enabler — "any metric derived from look-ahead data is a build-time disqualification." If the point-in-time spine leaks, the founder's entire edge is an artifact; these gates are the structural defense.
- **Invariants (5):** (1) IC computed on FORWARD data only — a test asserting any classical IC sourced from backtest data into an autonomy-gate decision FAILS; (2) rolling 30-day IC present in every classical→LLM payload (§5.2); (3) IC<0.03 sustained 60 forward days ⇒ "watch", not live (encoded, testable); (4) every as-of read in strategy nodes asserts a DataFlow connection — any Nautilus-catalog read is a test FAILURE (C8); (5) regime-conditional inference selects models without leaking the future regime.
- **Depends on:** W1-17, W1-19, W1-21, W1-14 (the classical BUILD todos)
- **Scope:** Tier-2 leakage + IC-discipline test suite over the classical nodes against real seeded infra. Encode the IC<0.03→watch threshold + the forward-only-IC invariant + the C8 grep gate as regression tests (`tests/regression/`, `@pytest.mark.regression`).
- **Done when:** the suite proves forward-only IC, the rolling-30d-IC payload field, the watch-threshold logic, and zero Nautilus as-of reads; a deliberately-leaky feature/regime fixture is caught (xfail-strict until the impl rejects it, then XPASS-fails).

### Crypto adapter + OMS spine (W1b)

### [W1-24] [V1] BUILD — Crypto adapter (CCXT/Bybit-testnet) core submit/cancel/status

- **Spec:** `specs/02 §4.1, §3.1, §11` · **Value-anchor:** D-RT4 — the first live infrastructure validation; the founder's first paper trade on BTC/ETH proves the whole execution spine end-to-end.
- **Invariants (5):** (1) runs as a Core-SDK `PythonCodeNode`; (2) CCXT driver imported lazily (inside methods, not module top); (3) `environment=PAPER` selects Bybit testnet base-URL only (same code as live); (4) maps unified `OrderType`→CCXT-native; (5) `submit_order` returns a `Fill` translated from the venue payload with `raw_venue_response` never discarded.
- **Depends on:** W1-12 (AssetClassAdapter ABC), W1-13 (order-type-mapping primitives)
- **Scope:** Implement `CryptoAdapter.submit_order`/`cancel_order`/`get_order_status` against CCXT (sandbox). Translation logic only — idempotency check, reconciliation, and bracket-enforcement are separate todos below.
- **Done when:** structure complete; unit-level translation of an `OrderIntent`→CCXT params and a CCXT response→`Fill` is correct for MARKET + LIMIT; `supported_order_types` declared.

### [W1-25] [V1] WIRE — Crypto adapter live vs Bybit testnet (real fills/balances/positions)

- **Spec:** `specs/02 §4.1, §11` · **Value-anchor:** "[V1] testnet-aware fill polling + visible progress" flow-gap — the founder's first real fill must actually flow, not return a hardcoded shape.
- **Invariants (4):** (1) zero mock — real CCXT sandbox round-trip; (2) `get_positions`/`get_balance` read live testnet state; (3) CCXT credentials come from `.env` (never hardcoded); (4) WebSocket keepalive (Bybit heartbeat cadence) managed inside the adapter.
- **Depends on:** W1-24 (crypto adapter core)
- **Scope:** Connect the adapter to the real Bybit-testnet endpoint via CCXT sandbox; wire `get_positions`, `get_balance`, `get_instrument`. Submit a real testnet order and read the real fill back.
- **Done when:** a real testnet MARKET order submits and its `Fill` reads back through `get_order_status`; `get_balance` returns live testnet balances; real data flows end-to-end, zero mock.

### [W1-26] [V1] BUILD — Idempotent submission + OMS state check (client_order_id)

- **Spec:** `specs/02 §7.1, §3` · **Value-anchor:** D-RT3 reliability — a retried or duplicated order must NEVER double-fill the founder's capital; this is the exactly-once guarantee under network failure.
- **Invariants (5):** (1) `client_order_id` is the idempotency key on every submission; (2) OMS-state check precedes every submit (terminal→return stored Fill, open→query venue, absent→submit, timeout→query-by-id-before-retry); (3) the venue-native `clientOrderId` field is populated in order metadata; (4) exponential-backoff retry never re-submits a known-terminal order; (5) OMS read goes through DataFlow (C8), never adapter memory.
- **Depends on:** W1-11 (unified domain model), W1-24 (crypto adapter core)
- **Scope:** Build the idempotency wrapper around `submit_order` implementing the §7.1 five-step check against OMS state in DataFlow. The wrapper is adapter-agnostic (lives above the registry).
- **Done when:** submitting the same `client_order_id` twice produces exactly one venue order and returns the stored `Fill` on the second call; a simulated timeout triggers query-by-id, not blind re-submit.

### [W1-27] [V1] BUILD — Bracket/stop enforcement on every leveraged position (D-RT3)

- **Spec:** `specs/02 §8` (leverage gate row), `§5` · **Value-anchor:** D-RT3 (RATIFIED, "approved") — venue-native bracket/stop on EVERY leveraged position is a binding pre-trade hard block; the founder's perp positions cannot exist without a stop.
- **Invariants (4):** (1) an `OrderIntent` with `instrument_type == PERP` (or leveraged FX) and no `stop_loss` is REJECTED before the adapter is touched; (2) bracket TP/SL is attached at entry as venue-native params (CCXT TP+SL); (3) the gate is a hard block, not a warning; (4) rejection returns a typed error naming the missing stop.
- **Depends on:** W1-24 (crypto adapter core), W1-13 (order-type-mapping primitives)
- **Scope:** Implement the leverage-gate check (one of the four D-RT3 pre-trade checks) and the bracket-order construction for perps. Coordinate with the risk domain, which owns the other three D-RT3 checks (sizing, stress-correlation, venue cap) in the same gate.
- **Done when:** a PERP `OrderIntent` lacking `stop_loss` is rejected pre-venue with a typed error; a valid perp order attaches venue-native TP/SL at submission.

### [W1-28] [V1] BUILD — Partial-fill tracking + reconciliation + disconnect recovery

- **Spec:** `specs/02 §7.2, §7.3, §7.4` · **Value-anchor:** OMS reliability — the founder's position state must survive WebSocket drops and overnight fills; a missed fill is a silent wrong-position bug that corrupts every downstream risk number.
- **Invariants (5):** (1) weighted-average fill price `Σ(qty·price)/Σ(qty)` per partial; (2) a `Fill` event emitted on each partial; (3) on reconnect, venue REST snapshot reconciled against OMS → backdated `Fill` events for orders filled-while-disconnected; (4) reconciliation triggers on reconnect + session-start + 5-min heartbeat; (5) discrepancies alert the human (WIREs to Nexus).
- **Depends on:** W1-26 (idempotent submission + OMS state check)
- **Scope:** Build partial-fill accumulation, the reconciliation routine (fetch open orders + position snapshot, diff against OMS), and exponential-backoff reconnect. The human-alert emission is a hook the Nexus/UI domain wires.
- **Done when:** two partials produce correct weighted-avg price and two `Fill` events; a simulated disconnect-then-reconnect emits backdated `Fill`s for orders that "filled" while down and flags any position discrepancy.

### [W1-29] [V1] BUILD — Dead-man's-switch VenueUnreachable→halt + heartbeat (C6)

- **Spec:** `specs/02 §7.4, §9.4` · **Value-anchor:** C6 (RATIFIED) — 5 consecutive reconnect failures must HALT new orders to that venue and alert the founder; this is the "key-API loss" safety the founder signed off on.
- **Invariants (3):** (1) 5 consecutive WebSocket reconnect failures emit `VenueUnreachable`; (2) that event halts `submit_order` to the affected venue; (3) the meta-allocator/risk breaker receives the signal (coordinate with the risk domain's breaker state machine → HALTED transition).
- **Depends on:** W1-28 (partial-fill tracking + reconciliation + disconnect recovery)
- **Scope:** Implement the consecutive-failure counter and `VenueUnreachable` emission + the venue-level submit halt. The HALTED circuit-breaker state machine itself is owned by the risk domain (W1-74); this todo emits the signal it consumes.
- **Done when:** injecting 5 consecutive WebSocket failure events emits `VenueUnreachable` and blocks `submit_order` to that venue (C6 §9.4 testable property); the signal is published for the risk breaker.

### [W1-30] [V1] WIRE — Testnet-aware fill-polling fallback + visible progress signal

- **Spec:** `specs/02 §7.1` (status polling), `§11`, flow-gap "[V1] testnet-aware fill polling + visible progress indicator" · **Value-anchor:** Bybit-testnet >5s fills feel broken to the founder without a progress signal.
- **Invariants (3):** (1) poll `get_order_status` on a bounded interval when no webhook/stream fill arrives; (2) emit a structured progress event (pending→partial→filled) the UI can render; (3) polling de-duplicates against webhook-ingested fills (no double-count with the webhook path).
- **Depends on:** W1-25 (crypto adapter WIRE), W2-04b (Nexus webhook receiver — the broker-fill ingest the polling path de-dups against; per the F4-promoted backend HEAD of W2)
- **Scope:** Add the polling fallback for slow testnet fills and emit the progress-state signal. The UI rendering of the progress indicator is the UI domain's; this todo emits the data it renders.
- **Done when:** a slow testnet order emits pending→filled progress events that the UI domain can subscribe to; polling and webhook ingestion of the same fill produce exactly one OMS update; real testnet data, zero mock.

### Agent desk core (W1b)

### [W1-31] [V1] BUILD — Agent base scaffolding: BaseAgent + Signature roster + LLM-first lint

- **Spec:** `specs/04 §3` (C3 imports), `§4` (roster), `§2` (C-LLM-FIRST-3 no price_target) · **Value-anchor:** D-RT2 — the agent desk IS the product; every desk agent needs the verified BaseAgent/Signature substrate before any reasoning ships.
- **Invariants (4):** (1) all agents subclass `kaizen.core.base_agent.BaseAgent`; (2) NO `add_node("KaizenAgent", …)` phantom; (3) NO `price_target`/price-prediction OutputField on any signature; (4) signatures describe reasoning, code never pre-classifies (`agent-reasoning.md` Rule 3).
- **Depends on:** W0-08 (C3 = GO)
- **Scope:** A `src/desk/agents/base.py` module establishing the desk's `BaseAgent` subclass conventions + a signature registry. No business logic — the typed scaffolding + the C-LLM-FIRST-3 lint hook (grep `price_target`/`re.match`/dispatch-dict in `src/desk/`).
- **Done when:** every roster agent stub imports clean; the redteam grep (specs/04 §2 test gate) returns zero `price_target`/`if.*in.*input`/`re.match` matches; pytest collects the stubs.

### [W1-32] [V1] BUILD — Information-layer agents (5 LLMAgentNode fetchers)

- **Spec:** `specs/04 §4.1` (news_ingest, sentiment, macro, fundamentals, market_data) · **Value-anchor:** the analysis layer reasons over what these fetch; without them the swing/intraday desks have no contemporaneous input (flow-gap classical-signal data-warmup).
- **Invariants (4):** (1) each runs as `LLMAgentNode`; (2) writes to `SharedMemoryPool` with topic tags; (3) chunks-and-fetches only — NO trade reasoning; (4) market_data reads via DataFlow nodes (not a raw exchange call, C-LLM-FIRST-5).
- **Depends on:** W1-31 (agent base scaffolding)
- **Scope:** Five `LLMAgentNode` signatures + their `SharedMemoryPool.write_to_memory(content, tags, importance)` write contract per §4.1. Structure + signatures only; live source wiring is W1-33. fundamentals/macro are crypto-inert in Phase 0 (stubbed signatures, no equity sources yet).
- **Done when:** all five instantiate; each writes a tagged record to a test `SharedMemoryPool`; analysis-layer reads-by-tag return the written content; zero trade-decision logic in any of the five.

### [W1-33] [V1] WIRE — Information-layer agents → real crypto sources + SharedMemoryPool

- **Spec:** `specs/04 §4.1, §6.3` (SharedMemoryPool API), `§7.1` (chunking) · **Value-anchor:** flow-gap "classical-signal data-warmup" — a cold store yields no signal; real news/market-data must flow before the first thesis.
- **Invariants (3):** (1) market_data flows from the real crypto adapter (CCXT/Bybit-testnet, no mock); (2) each chunk carries required metadata (§7.1: timestamp, ticker_mentions, sentiment_score); (3) SharedMemoryPool reads return the freshly-ingested data end-to-end.
- **Depends on:** W1-32 (information-layer agents BUILD), W1-25 (crypto adapter), W1-09 (DataFlow market-data ingest)
- **Scope:** Connect news_ingest/sentiment/market_data to live crypto-relevant feeds + DataFlow market-data read nodes; macro/fundamentals stay stubbed (crypto Phase 0). Zero mock data left in the three live agents.
- **Done when:** a real Bybit-testnet OHLCV pull lands in SharedMemoryPool with full metadata; a downstream read-by-tag surfaces it; integration test verifies real-data round-trip, zero mock.

### [W1-34] [V1] BUILD — Outcome-embargo memory-write wrapper (anti-leakage keystone)

- **Spec:** `specs/04 §6.2` (C-EMBARGO), `specs/05 §7.4` (C10-d oracle-fallacy), `specs/06b §3.3`, `specs/11 §4.1` (highest-priority custom memory) · **Value-anchor:** D-RT1 moat-enabler — if hindsight leaks into episodic memory, every downstream backtest/promotion is an artifact. This is THE custom memory piece.
- **Invariants (5):** (1) every episodic write stamps `available_from = trade_close_ts + embargo_k`; (2) embargo_k is config-per-horizon (24h/48h/7d, not hardcoded); (3) the stamp is programmatic (never an LLM instruction); (4) write rejects an episode missing a close timestamp; (5) wraps the Kaizen WarmMemoryTier/ColdMemoryTier write path without re-implementing it.
- **Depends on:** W1-31 (agent base scaffolding)
- **Scope:** A `src/desk/memory/embargo.py` write wrapper over the Kaizen episodic tiers. Stamps `available_from`; reads embargo_k from config. ≤500 LOC, the single load-bearing custom-memory invariant. Retrieval filter is W1-35.
- **Done when:** an episodic write with a known trade_close stamps `available_from = close + embargo_k`; a write missing the close timestamp raises a typed error; embargo_k changes via config with no code edit; pytest asserts the stamp arithmetic per horizon.

### [W1-35] [V1] BUILD — Outcome-embargo retrieval filter (point-in-time as-of read)

- **Spec:** `specs/04 §6.2`, `specs/05 §7.4` (C10-d test), `specs/06b §3.3` · **Value-anchor:** D-RT1 — point-in-time retrieval is the read-side half of the leakage defense; without it the embargo stamp is inert.
- **Invariants (4):** (1) every episodic retrieval filters `available_from <= query_timestamp` programmatically; (2) outcome-time fields are absent from a record surfaced as-of a pre-outcome time; (3) no LLM instruction gates the filter; (4) zero violations in backtest mode (specs/04 §6.2 test gate).
- **Depends on:** W1-34 (outcome-embargo memory-write wrapper)
- **Scope:** The retrieval-side filter over the embargoed tiers: `WHERE available_from <= query_timestamp`. Composes with the data-spine as-of contract (C8, the data domain owns the data point-in-time; this is the memory analogue).
- **Done when:** the C10-d test (specs/05 §7.4) passes — enroll an episode with a known outcome timestamp, query as-of a pre-outcome decision time, assert outcome fields absent; assert zero leaks across a seeded backtest window.

### [W1-36] [V1] BUILD — Three-tier+vector+graph memory architecture (FinMem tiers)

- **Spec:** `specs/04 §6.1` (tier mapping), `specs/05 §7` (layered memory) · **Value-anchor:** the three trading horizons (intraday/swing/position) each need their decay-aligned memory; the StrategyIdeator and PostMortem reason over these tiers.
- **Invariants (4):** (1) Working→HotMemoryTier, shallow/intermediate→WarmMemoryTier+VectorMemory, deep→ColdMemoryTier+VectorMemory, semantic→KnowledgeGraphMemory (verified imports, C3); (2) decay configured per tier; (3) uses installed Kaizen primitives, not re-implemented; (4) SharedMemoryPool is the cross-agent rendezvous.
- **Depends on:** W1-34, W1-35 (every episodic tier routes through the embargo wrapper)
- **Scope:** Wire the six-row tier map (§6.1) onto installed Kaizen tier primitives with per-tier decay config. Episodic tiers route writes through the embargo wrapper. Structure + config only.
- **Done when:** each tier instantiates from its installed primitive; a write to each tier round-trips a read; episodic-tier writes carry the embargo stamp; the tier-decay config is a config value, not a literal.

### [W1-37] [V1] BUILD — RAG over information sources (per-module imports)

- **Spec:** `specs/04 §7` (AgenticRAGNode, ToolAugmentedRAGNode, GraphRAGNode, RAGStrategyRouterNode), `specs/11 §3` (rag package-root friction) · **Value-anchor:** thematic/swing agents retrieve news/filings by event+asset+recency; RAG is the desk's evidence-retrieval substrate (flow-gap key_supports drill-down).
- **Invariants (4):** (1) import RAG nodes per-module (`kaizen.nodes.rag.agentic`), NOT via the package root (C3 known friction → upstream issue per zero-tolerance Rule 4, no wrapper route-around); (2) retrieval honors the point-in-time filter; (3) query routing is LLM/A2A, never a dispatch table (C-LLM-FIRST-2); (4) recency weighting differs shallow vs deep (§7.2).
- **Depends on:** W1-36 (three-tier memory), W1-35 (outcome-embargo retrieval filter)
- **Scope:** Per-module RAG node wiring + the `RAGStrategyRouterNode` LLM-routed strategy selection. File the upstream bug for the `kaizen.nodes.rag.__init__` import friction. Structure + routing; live-source ingestion is W1-38.
- **Done when:** RAG nodes import per-module clean; a query routes via LLM (no keyword map); a point-in-time retrieval test (read as-of < T does not surface a doc at transaction_time=T) passes; the upstream issue is filed with a minimal repro.

### [W1-38] [V1] WIRE — RAG retrieval → real chunked sources + point-in-time filter

- **Spec:** `specs/04 §7.1` (chunking + metadata), `specs/06b §3.3` (programmatic point-in-time RAG) · **Value-anchor:** D-RT1 — RAG over real sources is a primary leakage vector (V2/V3); the live filter must hold against real documents.
- **Invariants (3):** (1) every RAG retrieval filters `document.transaction_time < current_sim_as_of` against the real DataFlow document store; (2) each retrieved doc logged with its publication timestamp; (3) zero mock documents in the live path.
- **Depends on:** W1-37 (RAG over information sources BUILD), W1-50 (the validation/leakage point-in-time RAG substrate — the doc-store transaction_time filter the retrieval composes with)
- **Scope:** Connect RAG nodes to the real DataFlow-backed document store with the programmatic transaction_time filter wired at the retrieval layer. Chunking per §7.1. Zero mock left.
- **Done when:** a real document inserted at transaction_time=T is retrievable as-of >= T and absent as-of < T (specs/06b §8 point-in-time RAG test); retrieval logs carry publication timestamps; integration test, zero mock.

### [W1-39] [V1] BUILD — Intraday desk: regime+news-veto+context-synth (LLM veto/context only)

- **Spec:** `specs/04 §4.2` · **Value-anchor:** Phase-0 intraday crypto path (specs/11 §7) — LLM provides session-level regime + news veto; classical computes the signal. Founder's first crypto strategies.
- **Invariants (4):** (1) all three are `LLMAgentNode`; (2) they provide context+veto and do NOT generate signals (classical ML does); (3) veto output is bool+rationale via LLM reasoning, no `if "news" in …` branch; (4) context object feeds the classical signal system as a typed handoff.
- **Depends on:** W1-32 (information-layer agents), W1-36 (three-tier memory)
- **Scope:** `intraday_regime` + `intraday_news_veto` + `intraday_context_synth` signatures producing a structured context object. No signal generation. The classical signal system consumes the context (strategy/ML domain owns the signal node).
- **Done when:** the three instantiate; veto is an LLM OutputField (no keyword branch); context-synth emits a typed context object the classical layer can read; redteam grep finds zero content-conditional routing.

### [W1-40] [V1] BUILD — Swing desk: bull/bear thesis agents (separate, no price_target)

- **Spec:** `specs/04 §4.3` (swing_thesis_bull/bear), `§2` (C-LLM-FIRST-3), `§5` (ThesisRecord schema) · **Value-anchor:** D-RT2 — the bull/bear debate is the headline LLM-alpha reasoning surface; the founder's swing crypto theses.
- **Invariants (5):** (1) bull and bear are SEPARATE model instances; (2) each outputs thesis_text/key_evidence/key_risks/conviction(0–1)/thesis_expiry_hours; (3) NO price_target field; (4) conviction is not a price prediction (C-LLM-FIRST-3); (5) both `LLMAgentNode`.
- **Depends on:** W1-32 (information-layer agents), W1-36 (three-tier memory), W1-37 (RAG over information sources)
- **Scope:** Two independent `LLMAgentNode` thesis signatures (bull, bear) over the §5 schema fields. Separate instances. No debate yet — that is W1-41.
- **Done when:** both produce schema-valid theses with conviction∈[0,1]; redteam grep confirms zero price_target/entry_price/stop_loss_price OutputField; the two are distinct instances (separate config).

### [W1-41] [V1] BUILD — Debate facilitator→ConvergenceDetector→ThesisRecord (≤3 rounds)

- **Spec:** `specs/04 §4.3` (swing_debate_facilitator), `§5` (ThesisRecord), `§8` step 4 · **Value-anchor:** D-RT2 — the debate→consensus is the core USP decision artifact; produces the canonical LLM→classical handoff.
- **Invariants (5):** (1) `IterativeLLMAgentNode` with max_iterations=3 + `ConvergenceDetectorNode`; (2) output is a `ThesisRecord` (direction/conviction/key_risks/key_supports/expiry/horizon/asset_class/reasoning_trace/debate_rounds); (3) NO price_target; (4) debate_rounds=0 on the no-debate path; (5) round count is config-exposed (specs/04 §15 item 7), not hardcoded.
- **Depends on:** W1-40 (swing bull/bear thesis agents)
- **Scope:** The debate loop reading bull+bear, running ≤3 rounds via `IterativeLLMAgentNode`+`ConvergenceDetectorNode`, emitting a `ThesisRecord`. The round cap is a config constant. ≤500 LOC; the ThesisRecord struct is the load-bearing handoff contract.
- **Done when:** a bull+bear pair produces a schema-valid ThesisRecord; debate respects the configured round cap; ThesisRecord carries no price field; a no-debate path emits debate_rounds=0; classical sizing can read the struct.

### [W1-42] [V1] BUILD — LLM-first discuss handler (pure relay, no dispatch table)

- **Spec:** `specs/04 §2` (C-LLM-FIRST-1/2), flow-gap "[V1] conversational multi-turn discuss contract" (proposed §9.5) · **Value-anchor:** flow-gap — the "discuss with me" loop is the cross-cutting V1 theme; nearly every persona happy-moment depends on it. The handler must be a pure LLM relay.
- **Invariants (4):** (1) the handler is a pure relay to a Kaizen agent via `self.run()` — NO if/else intent routing, NO keyword match, NO regex, NO dispatch table (C-LLM-FIRST-1/2); (2) the discuss channel NEVER issues an order (flow-gap constraint); (3) multi-turn context threads through SharedMemoryPool/working memory; (4) reasoning is the LLM's.
- **Depends on:** W1-36 (three-tier memory), W1-32 (information-layer agents)
- **Scope:** A `src/desk/discuss/handler.py` that relays a user turn to a rich-signature Kaizen agent and returns the reasoning. Multi-turn state via memory. Zero deterministic routing. The Nexus-facing read-surface is a UI-domain WIRE (W2-09).
- **Done when:** the handler relays a turn and returns LLM reasoning; redteam grep finds zero dispatch dict / keyword / regex in the discuss path; an order-issuing call from the discuss channel is structurally impossible (no execution import); a multi-turn exchange threads prior context.

### [W1-43] [V1] BUILD — Risk-officer (LLM) + meta-allocator (A2A) reasoning — reasons-only

- **Spec:** `specs/04 §4.5` (risk_officer, meta_allocator), `§8` steps 5–6 · **Value-anchor:** D-RT3 — the risk officer reasons about trade risk in portfolio context; the meta-allocator reasons about capital across strategies. Both feed the classical sizer (which does the math).
- **Invariants (5):** (1) risk_officer is `LLMAgentNode` (reasons, outputs risk_assessment/suggested_position_limit/scenario_summary); (2) meta_allocator uses `A2ACoordinatorNode`+`LLMAgentNode` with A2A semantic routing (C-LLM-FIRST-2); (3) position_sizer is NOT in this todo (classical, risk domain); (4) risk_officer and position_sizer never collapsed (specs/04 §4.5 critical invariant); (5) meta-allocator routing is semantic, not a dispatch table.
- **Depends on:** W1-41 (ThesisRecord debate), W1-36 (three-tier memory)
- **Scope:** `risk_officer` LLM reasoning signature + `meta_allocator` A2A-routed allocation reasoning. Output is guidance/decisions the classical sizer consumes. The classical position_sizer is risk-domain — this todo produces only the LLM guidance inputs.
- **Done when:** risk_officer emits a structured risk_assessment (LLM); meta_allocator routes via A2A semantic matching (redteam grep: no keyword map); the LLM guidance is a typed input the classical sizer can read; no sizing math in either agent.

### [W1-44] [V1] BUILD — Post-trade reflection agent → embargo-stamped episodic write

- **Spec:** `specs/04 §4.6` (post_trade_reflection), `§8` step 10, `§6.2` · **Value-anchor:** D-RT1 — reflection accumulates the episodic memory the evolve loop's StrategyIdeator later reasons over; its writes MUST be embargo-stamped or the loop leaks.
- **Invariants (4):** (1) `LLMAgentNode` runs async after trade close; (2) writes an episodic entry (thesis accuracy, signal alignment, regime, outcome PnL); (3) the write routes through the embargo wrapper (`available_from = close + k`); (4) failure_type/lessons are LLM OutputFields, no `if pnl < 0` branch.
- **Depends on:** W1-34 (outcome-embargo write wrapper), W1-36 (three-tier memory)
- **Scope:** The post-close reflection signature + its embargoed episodic write. LLM classifies the outcome; the write is dumb and embargo-stamped. ≤500 LOC.
- **Done when:** a closed trade produces a reflection episode; the episode carries `available_from = close + embargo_k`; the reflection's classification is an LLM OutputField (redteam grep: no pnl-sign branch); the episode is retrievable only as-of >= available_from.

### [W1-45] [V1] BUILD — C10 evidence-tagged deep-memory beliefs + ≥N-confirmation promotion

- **Spec:** `specs/05 §7.1` (C10-a), `§7.2` (C10-b), `specs/04 §13` (C10) · **Value-anchor:** C10 — semantic-memory integrity; without evidence tags and a confirmation gate, a single coincidence becomes a durable structural belief that misleads every future thesis (flow-gap "thesis-journal + AI-memory surface").
- **Invariants (5):** (1) every deep-memory belief carries regime/dates/signal_values/source/timestamp/evidence_id (C10-a); (2) a belief enters deep memory only after `confirmation_count >= N` distinct evidence_ids (C10-b, N config default 3); (3) a write missing any tag is rejected; (4) deep-memory beliefs additionally carry source/extracted_at/confidence/last_audited (specs/04 §13); (5) the promotion path is structural, not LLM-decided content-routing.
- **Depends on:** W1-36 (three-tier memory), W1-44 (post-trade reflection)
- **Scope:** The `KnowledgeGraphMemory` belief-write wrapper enforcing the evidence-tag set + the intermediate→deep promotion gate (N confirmations). ≤500 LOC; the tag-completeness + confirmation-count are the load-bearing invariants.
- **Done when:** a deep-memory write missing any required tag raises (specs/05 §7.1 test); a belief with confirmation_count < N is rejected from deep memory (C10-b test); the N threshold is a config constant; no semantic entry lacks a source tag (specs/04 §13 test).

### [W1-46] [V1] BUILD — C10 scheduled belief audit (expiry of failing high-conf beliefs)

- **Spec:** `specs/05 §7.3` (C10-c), `specs/04 §13` (scheduled audit) · **Value-anchor:** C10 — stale high-confidence beliefs are flagged for review, not silently retained; protects the founder's AI-memory from quietly decaying into wrong durable beliefs.
- **Invariants (4):** (1) a scheduled job (default weekly / on model-version upgrade) re-tests deep beliefs; (2) a belief whose forward predictive accuracy decayed below threshold is EXPIRED (marked inactive, removed from StrategyIdeator active context), not silently dropped; (3) the postmortem agent re-examines `confidence=high` beliefs (specs/04 §13); (4) expiry is recorded (audit trail).
- **Depends on:** W1-45 (C10 evidence-tagged beliefs)
- **Scope:** A scheduled Core-SDK audit workflow re-validating deep beliefs and emitting expiry records. Cadence config-driven. ≤500 LOC.
- **Done when:** the audit fixture fires and produces a non-empty review list when seeded with a belief older than 30 days (specs/04 §13 test); a failing belief is expired with a recorded expiry record (C10-c test); an expired belief is absent from the StrategyIdeator active context.

### [W1-47] [V1] GATE — LLM-first compliance grep gate over src/desk/

- **Spec:** `specs/04 §2` (test gate), `specs/05 §9`, `agent-reasoning.md` · **Value-anchor:** the LLM-FIRST contract is the desk's defining discipline (D-RT2); a single dispatch table or price_target field violates the USP's reasoning architecture.
- **Invariants (3):** (1) zero matches for `if.*in.*input` / `re.match` / `re.search` / keyword-dispatch dicts / `price_target` OutputField across `src/desk/`; (2) permitted structural exceptions (enum branch, numeric guard, output formatting) pass; (3) the gate is CI-runnable.
- **Depends on:** W1-31..W1-46 (all W1 desk-agent BUILD todos)
- **Scope:** A committed grep/AST gate (CI check) over `src/desk/` enforcing the C-LLM-FIRST constraints. Distinguishes content-conditionals (BLOCKED) from structural ones (permitted).
- **Done when:** the gate runs in CI and passes against the merged W1 desk; a planted `price_target` field or `if "cancel" in input` fails it; the permitted-exception cases pass.

### [W1-48] [V1] TEST — Outcome-embargo + point-in-time leakage regression (Tier 2/3)

- **Spec:** `specs/04 §6.2` test gate, `specs/05 §7.4` (C10-d), `specs/06b §8` · **Value-anchor:** D-RT1 — the embargo is the moat-enabler; an untested embargo is an unverified leakage claim. This is the highest-priority test surface in the agent-desk domain.
- **Invariants (3):** (1) backtest-mode assertion that no memory read at sim-time T returns an episode with `available_from > T` (zero violations); (2) point-in-time RAG read-as-of test passes; (3) the embargo period is calibratable via config without breaking the test.
- **Depends on:** W1-34, W1-35 (outcome-embargo write+filter), W1-38 (RAG WIRE), W1-36 (three-tier memory)
- **Scope:** Tier-2/3 regression tests (real memory/store, no mock per testing.md) covering the embargo stamp arithmetic, the as-of retrieval filter, and the point-in-time RAG filter, with a planted-future-info leak that MUST be caught.
- **Done when:** a planted post-outcome episode is provably absent from a pre-outcome as-of read; the suite lives in `tests/regression/` with `@pytest.mark.regression`; a seeded leak fails the suite (probe-driven where it judges agent output, not regex).

### Validation/backtest engine (W1b)

### [W1-49] [V1] GATE — Validation/leakage C3 probe slice (Nautilus/ModelRegistry/scipy)

- **Spec:** `specs/11 §2` (C3), `§4.2` (ML/PACT C3-pending), `specs/06a §2` · **Value-anchor:** flow-gap "[V1] C3 import-sweep as a runnable script" — before any validation code is written, the NautilusTrader engine + ML `ModelRegistry`/`ExperimentTracker`/`DriftMonitor` surfaces the domain cites must be `[VERIFIED]`, not `[SKILL-DOC]`.
- **Invariants (4):** (1) every load-bearing symbol the domain cites (NautilusTrader engine import, `ModelRegistry` shadow/production states, `ExperimentTracker` nested-run API, `DriftMonitor.check_drift`) imports clean AND signature-matches; (2) an errored probe = UNKNOWN, never pass (evidence-first); (3) a refuted symbol re-classified must-build + spec amended same-shard; (4) the verdict lands in the C3 receipt.
- **Depends on:** W0-08 (this IS the W0 C3 gate — contributes the validation-domain probe rows)
- **Scope:** Add the validation/leakage symbols to the C3 import-execution sweep script: NautilusTrader event-engine + `data_mode` surface, `kailash_ml` ModelRegistry/ExperimentTracker/DriftMonitor methods, scipy KS/chi2 availability for the probe stats. Emit `[VERIFIED]`/`[REFUTED]` per symbol into the C3 journal receipt.
- **Done when:** the C3 receipt lists every validation/leakage symbol with a live-probe verdict; any `[REFUTED]` symbol is re-baselined into the must-build ledger and its spec amended in the same shard; C3 cannot reach GO with an unprobed validation symbol.

### [W1-50] [V1] BUILD — Walk-forward + purged/embargoed CPCV engine (level-stack core)

- **Spec:** `specs/06a §3` (Levels 2–3, WF + CPCV), `specs/06a §1` (bias 3) · **Value-anchor:** D-RT2 moat — the leakage-free OOS evidence is what makes a "proven" strategy real rather than an artifact; without purge+embargo every backtest path is contaminated.
- **Invariants (6):** (1) ≥3 contiguous OOS windows, never cherry-picked; (2) purge removes training obs whose label horizon overlaps the test period; (3) embargo removes obs immediately after the test period; (4) CPCV produces multiple backtest paths (not one WF estimate); (5) OOS period structurally untouchable during dev (`oos_touched_count` tracked); (6) polars-native at the boundary.
- **Depends on:** W0-08 (C3 = GO)
- **Scope:** Build the WF + Combinatorial-Purged-CV splitter as a deterministic Core-SDK node, label-horizon-aware purge + embargo windows, emitting the multi-path train/test combination set. Pure split logic — no model fitting, no LLM. polars in/out. (Note: the RAG-doc-store transaction_time extension W1-58 depends on, referenced as `W1-50ext`, is an intra-todo extension wired here, not a separate todo.)
- **Done when:** against a fixture with a known label horizon, the splitter emits the correct purged+embargoed index sets (asserted by read-back), produces ≥the expected number of CPCV paths, and `oos_touched_count` stays 0 until an explicit OOS evaluation call.

### [W1-51] [V1] BUILD — Cost/slippage/impact/funding model (per asset, regime-varying)

- **Spec:** `specs/06a §4` (cost table + binding rules) · **Value-anchor:** D-RT4 crypto-first infra validation — a backtest omitting funding/regime-varying spread overstates long-perp returns dramatically; realistic cost is the difference between a 15% and a 9% modelled return.
- **Invariants (5):** (1) fixed-flat slippage is BLOCKED (spread regime-varying, widens off-hours/news/low-vol); (2) crypto perps settle point-in-time `FundingRateUpdate` (omission disqualifies); (3) intraday crypto floors ≥1–2 ticks slippage above half-spread; (4) square-root impact `σ×sqrt(Q/ADV)` for crypto, Almgren-Chriss for equities >0.5% ADV; (5) `cost_model_version` + `funding_settled` recorded.
- **Depends on:** W1-50 (walk-forward + CPCV engine — consumes the same NautilusTrader cost-model seam)
- **Scope:** Build the NautilusTrader cost-model configuration per asset class (commission/spread/impact rows from §4), with regime-varying spread and point-in-time funding-rate settlement for crypto perps. Wrap as a desk-local cost-model component the backtest node consumes.
- **Done when:** a Tier-2 backtest with funding omitted vs settled shows the documented long-perp return delta; a fixed-flat-slippage config raises (BLOCKED); `funding_settled=true` and `cost_model_version` persist on the run record.

### [W1-52] [V1] BUILD — NautilusTrader backtest node (point_in_time, no-LLM eval, live-parity)

- **Spec:** `specs/11 §4.1` (NautilusTrader backtest node must-build), `specs/06a §2` (engine binding properties), `§6` (C8 seam) · **Value-anchor:** the event-driven truth backtest is the authority for classical-layer rung-earning; a VectorBT-only promotion is BLOCKED — only the event-clock engine gives research↔live parity.
- **Invariants (5):** (1) `ts_init`-ordered event clock — no access to any event with `ts_init` in the future of the sim clock; (2) bar data timestamped at CLOSE never open; (3) immutable historical order book (fills don't mutate the snapshot); (4) NO LLM in the eval path (deterministic node); (5) single codebase runs backtest+paper+live with no strategy-code change.
- **Depends on:** W1-51 (cost/slippage/funding model), W1-50 (walk-forward + CPCV engine)
- **Scope:** Build the deterministic Core-SDK `NautilusBacktestNode` with `data_mode=point_in_time`, wiring the CPCV split + cost model into the event-driven run. Strategy code is identical to the live path. No LLM, no agent in this node's call graph.
- **Done when:** the node runs a fixture strategy event-driven, produces per-OOS-window metrics; a Tier-2 test asserts no future-`ts_init` event is ever delivered to the strategy; an LLM call anywhere in the node's eval path fails a structural grep check.

### [W1-53] [V1] WIRE — Backtest as-of reads via DataFlow keystone NOT Nautilus catalog (C8)

- **Spec:** `specs/06a §6` (C8 hot-store seam), `specs/11 §5` (C8 test), `§6 item 7` (C8 unresolved → decide) · **Value-anchor:** D-RT2 — if a backtest resolves an as-of input from the catalog (which has no `transaction_time` knowledge-boundary), it silently reintroduces lookahead and every "proven" result is leaky.
- **Invariants (4):** (1) every as-of decision-time read in the validation pipeline resolves through `_market_sql.py`/`ConnectionManager` over DataFlow tables; (2) the NautilusTrader catalog is write/replay-only, NEVER read for an as-of decision; (3) the catalog is populated FROM the canonical store (not the decision-time truth); (4) one shared `ConnectionManager` per process (pool-exhaustion defense).
- **Depends on:** W1-52 (NautilusTrader backtest node), W1-04 (point-in-time keystone BUILD)
- **Scope:** Wire the backtest node's as-of resolver to read exclusively through the keystone's `_market_sql.py` path; route catalog use to replay/simulation-speed only. This is the C8 decision (specs/11 §6 item 7) made concrete: which writes flow to DataFlow vs catalog and how they reconcile.
- **Done when:** real bitemporal data flows end-to-end through the keystone into a backtest (zero mock); a Tier-2 catalog-isolation test asserts no catalog read participates in any as-of resolution (grep + behavioral); the as-of-leakage regression (write@T1, correct@T2 → as_of=T1 returns original) passes through the validation read path.

### [W1-54] [V1] BUILD — DSR/PBO go-no-go metrics with true-trial-count accounting

- **Spec:** `specs/06a §3` (DSR/PBO definitions + thresholds, number-of-trials accounting) · **Value-anchor:** C4 honest-Sharpe anchor — a raw Sharpe of 1.5 selected from 100 variants may have DSR near zero; the DSR is what the gate reads, never the raw Sharpe. Under-counting trials silently inflates it.
- **Invariants (5):** (1) DSR > 1.0 and PBO < 0.25 are the binding gate thresholds; (2) DSR corrects for trial-selection-bias AND non-normal returns (Bailey & López de Prado); (3) PBO computed via CPCV; (4) `trial_count` = TRUE count of ALL variants tested across Levels 1–3 (under-count BLOCKED); (5) the gate reads the metric values, not raw Sharpe.
- **Depends on:** W1-50 (walk-forward + CPCV engine)
- **Scope:** Build DSR + PBO as ML-engine-backed computations (scipy via the ML allowlist, not bare imports) consuming the CPCV path distribution and the trial count. polars/numpy at the boundary only.
- **Done when:** against a known-overfit synthetic strategy, PBO > 0.25 AND DSR ≈ 0 (the metrics flag it); against a clean strategy they pass; a trial-count-integrity test asserts the recorded `trial_count` equals the true count of variants run across Levels 1–3.

### [W1-55] [V1] BUILD — Validation run-record audit-field contract (DataFlow store)

- **Spec:** `specs/06a §7` (mandatory audit fields), `specs/06a §11` (C9) · **Value-anchor:** C9 own-account autonomy — every validation run is a recorded, auditable artifact; a run missing any LLM-leakage field for an LLM-bearing strategy CANNOT clear the gate. This is the source the eventual RIA/fund path requires.
- **Invariants (6):** (1) every field in the §7 table persists (`strategy_id`/`run_id`/`git_sha`, `model_version`/`model_cutoff_date`, `trial_count`, the go/no-go metric values, `is_window`/`oos_window`/`oos_touched_count`, `shapley_dclr`/`control_run_passed`/`control_run_executed`, cost provenance, rung/approver); (2) writes go through DataFlow bulk nodes (no raw SQL); (3) `oos_touched_count` must be 1 (untouched) at gate time; (4) an LLM-bearing run missing any leakage field is incomplete; (5) PACT owns the immutable promotion trail (referenced, not built here); (6) `multi_tenant=True` from day one (D1).
- **Depends on:** W0-08 (C3 = GO) — schema can land early
- **Scope:** Define the `@db.model` run-record schema with every §7 field, `multi_tenant=True` from day one, and the write path through DataFlow generated nodes. Decision/trade audit lives on PACT `AuditChain` (specs/11 §6 item 6 — referenced, not duplicated here).
- **Done when:** a run-record write is verified by read-back (every §7 field round-trips); a record missing an LLM-leakage field for an LLM-bearing strategy is rejected at the gate-completeness check; the provenance/audit split (DataFlow columns vs PACT chain) is wired with no duplication.

### [W1-56] [V1] BUILD — LLM forward-live-paper rule + model-version clock-reset (D-RT1)

- **Spec:** `specs/06b §2` (forward-live-paper requirement + clock reset), `specs/06a §8` (forward-only autonomy clock), `§11` (D-RT1 test) · **Value-anchor:** D-RT1 (founder: "be careful about LLM leakage into backtesting") — no LLM strategy clears the gate on ANY backtest; it earns rungs only on forward live-paper after cutoff+buffer; every model-version bump zeroes the clock.
- **Invariants (5):** (1) an LLM strategy cannot reach Rung ≥4 without a forward-live-paper record; (2) the backtest NEVER advances an LLM strategy's clock; (3) a model-version upgrade restarts the post-cutoff clock from zero (prior-version track record does NOT carry forward); (4) a run mixing pre/post-cutoff periods for an LLM component is a build-time disqualification (not a warning); (5) the serving/validation system records model version + cutoff per run.
- **Depends on:** W1-55 (validation run-record audit-field contract)
- **Scope:** Build the clock state machine keyed on `model_version`/`model_cutoff_date`: classical track record on backtest+paper (full history valid); LLM track record on forward-live-paper-only post-(cutoff+buffer); version-bump → zero the LLM clock + re-arm the §4 control as a required gate. Structural enum/numeric guards only — no LLM in this decision path.
- **Done when:** a clock-reset test asserts a model-version change zeroes the LLM strategy's forward-live-paper track record and re-arms the control gate; an attempt to advance an LLM clock via a backtest is rejected; a pre/post-cutoff mixed run is disqualified at build time.

### [W1-57] [V1] BUILD — Point-in-time/frozen-knowledge LLM eval protocol (6mo buffer)

- **Spec:** `specs/06b §3` (knowledge boundary, component separation, programmatic point-in-time RAG, freeze-and-compare), `§5` (V1–V5 vectors) · **Value-anchor:** D-RT1 — the diagnostic that measures contamination magnitude; classical signals evaluate on full history, LLM signals on post-cutoff-plus-buffer ONLY, RAG filters by `transaction_time` programmatically (the LLM cannot self-police).
- **Invariants (5):** (1) record the knowledge cutoff of every LLM model; (2) 6-month post-cutoff buffer (April-2024 cutoff → Nov-2024 valid start); (3) classical components → full history, LLM components → post-cutoff+buffer only; (4) every RAG retrieval filters `document.transaction_time < current_sim_as_of` at the retrieval layer (programmatic, not an LLM instruction); (5) freeze-and-compare delta is a diagnostic measurement, NOT a gate pass.
- **Depends on:** W1-56 (LLM forward-live-paper rule), W1-34 (outcome-embargo wrapper — provides the `available_from`/`transaction_time` filter substrate)
- **Scope:** Build the eval-window resolver (cutoff + 6-month buffer → valid LLM-eval start), the component-separation router (classical→full, LLM→post-cutoff), and the freeze-and-compare diagnostic harness. The programmatic RAG `transaction_time` filter is WIRED from the embargo substrate (W1-58), not re-built.
- **Done when:** an LLM-component eval on pre-buffer data is rejected as invalid; a classical component evaluates on full history in the same pipeline; the freeze-and-compare run reports a delta as a diagnostic (never a gate pass) on the run record.

### [W1-58] [V1] WIRE — Programmatic point-in-time RAG filter on document store (V2/V3)

- **Spec:** `specs/06b §3.3, §5` (V2/V3/V4), `specs/06b §8` (point-in-time RAG test) · **Value-anchor:** D-RT1 — retroactive corrections / post-hoc commentary in RAG are the most insidious leak; the as-of read contract applied to the document store is the structural defense.
- **Invariants (4):** (1) every retrieval during historical simulation filters `NewsItem.transaction_time < current_sim_as_of` at the retrieval layer; (2) the filter is programmatic (the LLM cannot self-police); (3) every retrieved document is logged with its publication timestamp for audit; (4) V4 — contemporaneous constituents fed from DataFlow, the LLM is NEVER asked to recall historical index membership.
- **Depends on:** W1-57 (point-in-time/frozen-knowledge eval protocol), `W1-50ext` (the CPCV doc-store transaction_time extension — an intra-todo extension of W1-50, not a separate todo), `specs/01 §5` (the DataFlow `NewsItem.transaction_time` column owned by the data-spine domain)
- **Scope:** Wire the Kaizen RAG retrieval node's filter to the DataFlow `NewsItem.transaction_time` as-of contract so historical-sim retrievals exclude post-as_of documents. Log every retrieved doc's publication timestamp. No mock document store.
- **Done when:** real news data flows end-to-end — a document inserted at `transaction_time=T` is NOT retrieved at `as_of < T` and IS retrieved at `as_of >= T` (Tier-2, read-back verified); the retrieved-doc audit log carries publication timestamps; zero mock.

### [W1-59] [V1] BUILD — Shapley-DCLR leakage probe (claim-extraction, errored=UNKNOWN)

- **Spec:** `specs/06b §3.4` (Shapley-DCLR + leakage taxonomy), `specs/06a §11` (C10), `specs/06b §8` (Shapley-DCLR threshold test) · **Value-anchor:** flow-gap "[V1] plain-language translation of Shapley-DCLR" depends on this DATA existing first — a real probe measuring how much decision-driving reasoning derives from leaked information, not a regex over rationales.
- **Invariants (5):** (1) extract + timestamp each claim from LLM rationales during eval; (2) apply the "All Leaks Count" taxonomy — outcome claims (A4) + consequential claims (A5) AUTO-flag as always-leaked, temporally-verifiable (A1–A3) require external verification; (3) compute the **Shapley-weighted** decision-critical leakage rate (decision-driving weight, not claim count); (4) flag any eval period with Shapley-DCLR > 0.3 as contaminated; (5) the verdict is a probe with a defined scoring rule — an errored/empty probe is UNKNOWN, NEVER a pass (evidence-first MUST-3); the claim corpus IS the C10 evidence-tagged deep-memory belief audit.
- **Depends on:** W1-57 (point-in-time/frozen-knowledge eval protocol), W1-55 (validation run-record audit-field contract)
- **Scope:** Build the claim-extraction + Shapley-weighting probe as a structured, schema'd verifier (NO regex/keyword scan of rationale per probe-driven-verification). Persist the claim corpus as the C10 evidence-tagged store. Record `shapley_dclr` + `control_run_executed` on the run record.
- **Done when:** against a rationale corpus with a planted leaked core claim, the probe returns Shapley-DCLR > 0.3 and flags the period contaminated; against a clean corpus it stays ≤0.3; an errored probe records `control_run_executed=false` and is treated as UNKNOWN (never a pass); the claim corpus is queryable as the C10 audit surface.

### [W1-60] [V1] BUILD — Random-cutoff/no-news control as continuous CI gate (C5)

- **Spec:** `specs/06b §4` (control protocol + CI-gate binding properties), `specs/06a §11` (C5), `specs/06b §8` (no-news control test + errored-control test) · **Value-anchor:** D-RT1 — the structural detector that LLM leakage has crept back in; if the agent performs above chance on no-news/random dates, the LLM component is disqualified from rung promotion until the leakage source is found.
- **Invariants (5):** (1) the control evaluates the agent on random dates with no advantage (no contemporaneous news, flat market, pre-any-significant-event) where it SHOULD perform at chance; (2) "above chance" is a probe-driven verdict — a structured probe scoring directional calls against a chance baseline with a significance threshold + JSON-schema answer, NOT a regex/keyword scan; (3) the control runs on EVERY model-version change AND on a scheduled cadence as a pre-committed CI gate; (4) an errored/empty control run is zero evidence, never a pass (`control_run_executed` recorded); (5) above-chance → disqualified from rung promotion.
- **Depends on:** W1-56 (LLM forward-live-paper rule — shares the version-change trigger), W1-59 (Shapley-DCLR probe — shares the probe infra)
- **Scope:** Build the no-news/random-cutoff control as a CI-committed gate: control-date selection (flat market, no-news window), the structured directional-call probe with a chance-baseline significance test + JSON-schema verdict, and the version-change + scheduled-cadence triggers. Pre-committed threshold in CI-checkable config (C5).
- **Done when:** a seeded LLM stub that leaks a known outcome trips the above-chance control (disqualified); a stub at true chance passes; an errored control run records `control_run_executed=false` and does NOT count as a pass; the gate is wired into CI and fires on a model-version change.

### [W1-61] [V1] WIRE — Rung-1 entry assessment + proven-edge gate (audit fields→ladder)

- **Spec:** `specs/06a §8` (Rung-1 entry assessment + autonomy ladder), `specs/11 §5` (C5) · **Value-anchor:** C5 pre-committed gates — even single-operator the founder is owner+approver+beneficiary; the gates are objective and machine-checked. A strategy failing any of the four Rung-1 conditions does NOT enter the ladder.
- **Invariants (5):** (1) Rung-1 entry requires ALL of — (a) falsifiable hypothesis + mechanism authored BEFORE IS data examined (Rung-0 artifact), (b) IS locked + `oos_touched_count==0`, (c) Level-1→3 produced DSR>1.0 AND PBO<0.25 with TRUE trial_count, (d) for LLM-bearing: §4 no-news control PASSED on current version AND `shapley_dclr ≤ 0.3` on every diagnostic period; (2) no strategy skips rungs; (3) regime-stratified performance is a hard promotion gate (D-RT4 — regime-failing strategy held at rung); (4) the LLM track is benchmarked SEPARATELY from classical; (5) PACT records the promotion verdict (referenced — the immutable trail is the governance domain's; this domain produces the inputs).
- **Depends on:** W1-54 (DSR/PBO metrics), W1-59 (Shapley-DCLR probe), W1-60 (no-news control gate), W1-55 (validation run-record audit-field contract)
- **Scope:** Wire the four Rung-1 conditions into a single machine-checked entry assessment reading the run-record audit fields, gating ladder entry. Regime-stratified pass is a hard gate. PACT records the promotion verdict (cross-domain seam).
- **Done when:** a strategy missing any of the four conditions is denied ladder entry (real audit fields, zero mock); a regime-failing-but-overall-passing strategy is held at its rung; the LLM and classical tracks are gated separately; the promotion verdict + inputs flow to the PACT record (cross-domain seam wired).

---

## W1c — Risk gate SHADOW + audit spine + tests

### Risk gate (W1c)

### [W1-62] [V1] INFRA — Risk ML-node allowlist registration (C3 dependency)

- **Spec:** `specs/07 §10` (framework map: "Kailash ML risk/optimization nodes"), `specs/11 §2.1` (C3 sweep), `§4.1` (sub-10ms gate must-build) · **Value-anchor:** the gate's sizing/VaR/CVaR/stress math is BLOCKED as raw scipy/numpy (specs/11 §1) — the C3 sweep must confirm the ML engine surfaces the gate consumes (`compute_kelly`, VaR/CVaR, stress-scalar) actually import, or they become must-build amendments before any W1 risk math is written.
- **Invariants (3):** (1) every risk-math symbol the gate cites resolves to a real ML-engine method or a desk-local Core-SDK node (no phantom); (2) raw `scipy`/`numpy`/`PyPortfolioOpt` never imported as a bare desk symbol; (3) refuted symbols re-classified must-build + spec amended same-shard.
- **Depends on:** W0-08 (folds into the W0 C3 sweep — this is the risk-domain slice, not a separate gate)
- **Scope:** Add the risk-math symbols (Kelly fraction, VaR/CVaR, the ρ-stress 1-day-loss scalar) to the C3 import-probe list; for each, record `[VERIFIED]`/`[REFUTED]`. For any `[REFUTED]`, flag the affected W1 todo (stress-correlation, VaR/CVaR, sizing) as carrying a Core-SDK-node must-build instead of an engine call.
- **Done when:** the C3 receipt lists every risk-math symbol with a verdict; any refuted symbol has its W1 todo annotated "build desk-local node" before W1 starts.

### [W1-63] [V1] BUILD — RiskVerdict + RiskParams + rejection taxonomy types

- **Spec:** `specs/07 §2` (`RiskVerdict` dataclass), `§4` (`RiskParams` hard-limit fields), `§9` (failing_gate taxonomy), `specs/02 §8` (`RiskGateRejection` shape) · **Value-anchor:** the frozen verdict + named-failing-gate is THE INVARIANT surface (§1): a REJECT always names the failing gate (flow-gap "natural-language audit query" depends on a typed failing_gate). The founder must always see WHICH gate fired, never a bare REJECT.
- **Invariants (4):** (1) `RiskVerdict` is `@dataclass(frozen=True)` (immutable once produced); (2) `audit_anchor_id` is ALWAYS present even on REJECT; (3) `failing_gate` is a closed enum of the 21 §9 taxonomy values; (4) `modified_intent` populated iff `decision == "MODIFY"`.
- **Depends on:** W0-08 (C3 = GO)
- **Scope:** Define `RiskVerdict`, `RiskParams` (the 8 §4 hard-limit fields with personal-phase literal defaults — NOT a Personal/Fund split table per §4 note), `BreakerState` enum, and the `failing_gate` Literal/enum (21 values). Personal-phase numbers only as compiled constants.
- **Done when:** types import; `RiskVerdict` raises `FrozenInstanceError` on mutation; every §9 taxonomy value is a valid `failing_gate`; a unit test constructs each verdict decision shape.

### [W1-64] [V1] BUILD — In-memory state-cache contract (PortfolioState/BreakerState read)

- **Spec:** `specs/07 §2.1` (in-memory, zero-DB hot path), `§11.3/§11.5` (async sync task), `specs/11 §4.1` (sub-10ms gate: risk numbers pre-computed in OrderIntent/context), `specs/01` (C8 as-of source) · **Value-anchor:** the <10ms hot path is unviable if the gate reads a DB (specs/07 §11.3: a 500ms gate against a 200ms-half-life signal makes the trade dead). All state the gate reads is held in memory, refreshed async — this is what makes intraday crypto (Phase-0) tradeable.
- **Invariants (5):** (1) `dispose` reads ONLY in-memory state (EWMA vol, rolling correlation, per-venue exposure, breaker state, `PortfolioState`); (2) zero DB connection acquired in the hot path; (3) `synced_at` timestamp present on every cached snapshot; (4) the cache is the read surface, the async task is the only writer; (5) pre-computed risk scalars live on `OrderIntent`/context, not fetched.
- **Depends on:** W1-63 (RiskVerdict + RiskParams types)
- **Scope:** Build the in-memory `PortfolioState` cache struct + the typed accessor the gate uses. Define the async sync-task INTERFACE (the task itself wires in W1-65) reading DataFlow canonical (C8) and refreshing the cache. No DB import reachable from `dispose`.
- **Done when:** a no-DB-connection test fixture can call the accessor and get state; a DB-call spy asserts zero queries from the read surface; `synced_at` is populated.

### [W1-65] [V1] WIRE — Async state-sync task → DataFlow canonical (C8)

- **Spec:** `specs/07 §11.3/§11.5` (async refresh), `§8` (DataFlow canonical = only as-of source; Nautilus catalog never read), `specs/01` (C8 seam), `specs/11 §5` C8 · **Value-anchor:** the gate's in-memory state is only safe if a real async task keeps it fresh from the canonical store — a stale cache (§3 `stale_state` row) escalates to HITL rather than guessing on stale exposure (founder protection: never dispose on stale state).
- **Invariants (4):** (1) the sync task reads ONLY DataFlow canonical (never the NautilusTrader catalog) for as-of state; (2) refresh cadence keeps `synced_at` within `STATE_STALE_TTL` (5s default) under normal operation; (3) the task runs OUT of the hot path; (4) a sync failure is observable (logged, surfaces stale-state to the gate), never silently swallowed.
- **Depends on:** W1-64 (in-memory state-cache contract)
- **Scope:** Implement the async task that reads portfolio/exposure/vol/correlation from DataFlow canonical via the spine's as-of read path and writes the in-memory cache. Wire `synced_at` stamping. Zero mock — real DataFlow read.
- **Done when:** real DataFlow state flows into the cache end-to-end (read-back verified); a Tier-2 test writes portfolio state to DataFlow, runs the task, asserts the cache reflects it; cutting the task off ages `synced_at` past TTL.

### [W1-66] [V1] BUILD — Fail-closed validation gate (NaN/Inf/missing/internal/schema)

- **Spec:** `specs/07 §3` (fail-closed table: 5 rows), `§8` (route every numeric field through PACT `math.isfinite()`), `specs/11 §5` (NaN/Inf-defended), PACT security invariant · **Value-anchor:** a `NaN` cost silently passes EVERY comparison (`NaN < X` and `NaN > X` both False) — the confused-deputy sizing attack. `math.isfinite()` on every numeric field BEFORE any comparison is the structural defense protecting the founder's capital from a malformed intent.
- **Invariants (5):** (1) every numeric field of `intent`+`portfolio` passes `math.isfinite()` BEFORE any comparison; (2) NaN/Inf → REJECT(`nan_inf`); (3) missing required input → REJECT(`missing_input`); (4) any sub-gate exception → REJECT(`internal_error`) with the exception LOGGED (no silent swallow); (5) the gate NEVER fails OPEN (no degrade-to-permissive path).
- **Depends on:** W1-63 (RiskVerdict + RiskParams types)
- **Scope:** Build the first-stage validator that runs at the head of `dispose`: finite-check + schema + required-input presence. Route through the same PACT financial-dimension check (no parallel un-validated cost path).
- **Done when:** one regression test per §3 row asserts the exact verdict + failing_gate; the NaN-injection test (`{"cost": float("nan")}`) asserts REJECT, never PASS; 100% coverage on the validator (financial-critical).

### [W1-67] [V1] BUILD — Quarter-Kelly sizing capped by live-track-record length

- **Spec:** `specs/07 §5.1` (`compute_kelly_fraction`), `§4` (hard caps clip Kelly, Step 5), `specs/02 §8` (sizing row), D-RT3, D-RT1 (forward live-paper clock) · **Value-anchor:** D-RT3 ratifies quarter-Kelly (not half) for short-track-record strategies; a strategy with < `MIN_TRACK_RECORD_DAYS` forward live-paper history is floored (f*/8) and relaxes toward f*/4 only as forward days accumulate — the structural conservatism that lets the founder trust a new strategy's size.
- **Invariants (5):** (1) base = quarter-Kelly (f\*/4); (2) fraction capped by forward live-paper track-record length (READ from Spec 06, never computed here); (3) a model-version bump RE-FLOORS the cap (D-RT1 clock reset); (4) vol-target scalar multiplies BEFORE §4 hard-cap clipping; (5) portfolio Kelly accounts for correlation with existing positions (never per-position-standalone when it correlates).
- **Depends on:** W1-63 (RiskVerdict + RiskParams types), W1-62 (ML risk-node allowlist — whether Kelly is an engine call or desk node)
- **Scope:** Implement `compute_kelly_fraction(strategy_id)` consuming the ML-engine (or desk-node) Kelly output + the track-record clock READ from Spec 06. Apply vol-target scalar then defer to §4 hard caps for clipping. Track-record clock is read-only input.
- **Done when:** a zero-track-record strategy returns the floor fraction; after simulated `MIN_TRACK_RECORD_DAYS` forward history returns ≤ f\*/4; a model-version-bump event re-floors it (3 regression cases).

### [W1-68] [V1] BUILD — Hard-limit caps (position/asset-class/leverage/VaR/CVaR/drawdown)

- **Spec:** `specs/07 §4` (the 8 hard-limit table rows + testable "breach by ε → REJECT"), `§9` (per-cap failing_gate), `specs/02 §8`, D-RT3 · **Value-anchor:** these compiled constants are the limits an LLM can OBSERVE but CANNOT mutate (THE INVARIANT, §1). They are the founder's signed envelope — no agent thesis moves them. `asset_class_cap` is distinct from `venue_cap` (founder requirement).
- **Invariants (6):** (1) each cap is a compiled `RiskParams` constant (personal-phase default); (2) VaR/CVaR/drawdown computed from in-memory state (no DB); (3) breach-by-ε → REJECT with the matching `failing_gate`; (4) at-limit−ε does NOT fire; (5) `asset_class_cap` evaluated distinctly from `venue_cap`; (6) an LLM output can never widen any cap (frozen context, type-level block).
- **Depends on:** W1-63 (RiskVerdict + RiskParams types), W1-64 (in-memory state-cache contract)
- **Scope:** Implement the §4 cap checks: single-position-%, asset-class-%, gross-leverage, net-exposure, order-notional, daily VaR95, daily CVaR99, drawdown. VaR/CVaR consume the ML risk-node scalar. Each returns the most-restrictive verdict contribution.
- **Done when:** for each of the 8 limits, a +ε breach asserts REJECT+matching failing_gate AND a −ε case asserts no-fire (16 regression cases); 100% coverage (financial-critical).

### [W1-69] [V1] BUILD — Venue-native stop gate (exit-survives-death §5.2)

- **Spec:** `specs/07 §5.2` (`missing_venue_stop`), `specs/02 §5` (order-type map), `§8` (leverage-gate row), D-RT3 · **Value-anchor:** a leveraged position with no venue-native stop can be stranded if our system dies (crash, partition, kill-switch). REJECTING leveraged intents without `stop_loss` AND asserting the stop lands venue-side is what makes the dead-man's-switch (§7.2) safe — open risk is bounded venue-side without us alive (founder peace-of-mind).
- **Invariants (4):** (1) REJECT(`missing_venue_stop`) for `instrument_type==PERP` OR (`asset_class==FX` with leverage) OR any `gross_leverage>1` lacking `stop_loss`; (2) the protective exit MUST live on the exchange, not in-process; (3) the bracket/stop maps to the venue-native order type (Spec 02 §5); (4) the gate asserts venue-side residence via the adapter's submitted-order log, not our in-memory state.
- **Depends on:** W1-63 (RiskVerdict + RiskParams types)
- **Scope:** Implement the leverage→stop-required check in `dispose`. The pass-side wiring (asserting the stop reaches the venue) is W1-70; this BUILD todo owns the in-gate REJECT logic + the leverage-detection predicate.
- **Done when:** a leveraged intent with no `stop_loss` → REJECT(`missing_venue_stop`); a non-leveraged spot intent without stop is unaffected (2 regression cases).

### [W1-70] [V1] WIRE — Venue-native stop residence verification (gate↔adapter log)

- **Spec:** `specs/07 §5.2` testable (b) — "assert against the adapter's submitted-order log, not our in-memory state", `specs/02 §5/§6` (router step 4 calls gate; adapter submits bracket) · **Value-anchor:** the whole point of §5.2 is venue-SIDE residence. A passing leveraged intent must actually result in a venue-native stop in the adapter's submitted-order set — proving the exit will fire even if we're dead (founder's worst-case bound).
- **Invariants (3):** (1) a passing leveraged intent's resulting venue order set INCLUDES a venue-native stop; (2) verification reads the real adapter submitted-order log (zero mock); (3) the bracket/stop order type matches the venue's native equivalent.
- **Depends on:** W1-69 (venue-native stop gate BUILD), W1-25 (spec-02 adapter submitted-order log)
- **Scope:** Wire the gate-pass path to the execution-router/adapter so a passing leveraged intent's bracket reaches the venue; build the Tier-2 verification reading the adapter's real submitted-order log.
- **Done when:** a real leveraged paper intent flows through gate→adapter→venue (testnet); the venue-native stop appears in the adapter's submitted-order log, asserted end-to-end, zero mock.

### [W1-71] [V1] BUILD — Stress-correlation pre-trade gate (ρ≈0.9→MODIFY/REJECT, binding)

- **Spec:** `specs/07 §5.3` (`stress_correlation_check`, `STRESS_RHO=0.9`), `§9` (`stress_correlation`), `specs/02 §8`, `specs/11 §4.1` (stress = ML risk node), D-RT3 · **Value-anchor:** D-RT3 ratifies that diversification fails exactly when needed; sizing every new position so that ρ≈0.9-across-everything keeps the 1-day loss INSIDE the daily breaker is a hard pre-trade gate, not a monitoring metric — the honest worst-case priced as a binding constraint protecting the founder from a correlated drawdown.
- **Invariants (5):** (1) recompute portfolio 1-day loss with ALL pairwise correlations forced to `STRESS_RHO`, including the proposed fill; (2) if stressed loss > `daily_breaker_loss_pct_nav` → MODIFY (downsized to largest fitting size) OR REJECT (if no positive size fits); (3) the stress scalar comes from a Kailash ML risk node (no raw scipy); (4) `modified_intent.quantity` keeps stressed 1-day loss ≤ breaker; (5) an empty book passes.
- **Depends on:** W1-63 (RiskVerdict + RiskParams types), W1-64 (in-memory state-cache contract), W1-62 (ML risk-node allowlist), W1-74 (breaker-state machine — for `daily_breaker_loss_pct_nav`)
- **Scope:** Implement `stress_correlation_check` consuming the ML stress scalar; on fail, compute the downsized `modified_intent` (binary-search to largest size inside breaker) → MODIFY, or REJECT if no positive size fits.
- **Done when:** a near-breaker (ρ=0.9) portfolio + correlated intent → MODIFY (downsized) or REJECT; the same intent into empty book passes; the downsized quantity keeps stressed 1-day loss ≤ breaker (3 regression cases).

### [W1-72] [V1] BUILD — Per-venue + asset-class exposure caps (FTX-survivability C6)

- **Spec:** `specs/07 §5.4` (`venue_exposure_check`, `venue_cap`), `specs/02 §9` (C6 caps: CEX spot ≤20%, perps ≤30%, FX/equities at broker limits; cold-storage excluded), `specs/11 §5` C6, D-RT3 · **Value-anchor:** C6 encodes "survivable to a total single-venue (FTX-class) failure" — the founder's capital on any one venue is capped so a venue going to zero doesn't end the desk. `asset_class_cap` is a DISTINCT gate from `venue_cap` (founder requirement).
- **Invariants (4):** (1) `venue_exposure_check(venue, new_size)` returns False (→REJECT(`venue_cap`)) when the proposed fill exceeds the venue cap; (2) caps are personal-phase compiled (CEX spot ≤20%, perps ≤30%); (3) cold-storage BTC/ETH excluded (trading capital only); (4) `asset_class_cap` is evaluated separately from `venue_cap` (already in §4 caps, cross-checked here).
- **Depends on:** W1-63 (RiskVerdict + RiskParams types), W1-64 (in-memory state-cache contract)
- **Scope:** Implement `venue_exposure_check` reading per-venue exposure from the in-memory cache. Cold-storage exclusion config. Returns the verdict contribution; asset-class cap interaction asserted distinct from venue cap.
- **Done when:** a proposed fill exceeding the venue cap returns False→REJECT(`venue_cap`); a fill under the venue cap but over the asset-class cap fires `asset_class_cap` distinctly (2+ regression cases).

### [W1-73] [V1] BUILD — Portfolio-level stress-correlation cap (strategy-layer D-RT3)

- **Spec:** `specs/03 §6.1` (meta-allocator imposes cross-strategy correlation caps), `§4.2.3` (stress-correlation gate, ρ≈0.9 shock, HARD block), `02-plans/00 D-RT3` · **Value-anchor:** D-RT3 "size so ρ≈0.9-across-all keeps 1-day loss inside the daily circuit breaker" — the founder's survival constraint against a correlated crash; this is the portfolio-level half (the per-order half is the execution/risk gate's W1-71).
- **Invariants (4):** (1) computes ρ across open positions / strategy clusters under a ρ≈0.9 stress scenario BEFORE allocation finalizes; (2) if the stressed 1-day P&L breach exceeds the daily circuit breaker, sizes are reduced until it doesn't — a HARD block, not advisory; (3) the cap is a deterministic numeric guard (permitted structural conditional), not LLM reasoning; (4) it composes with quarter-Kelly (both bind; the tighter wins).
- **Depends on:** W1-71 (stress-correlation pre-trade gate). **Note:** the per-order venue-native stop + per-venue survivability caps live in the execution/risk-gate domain (D-RT3 is a pre-trade gate "wired into the execution layer, not the strategy layer" per `specs/03 §4.2`); this todo is ONLY the portfolio-level stress-correlation reduction the meta-allocator/optimizer owns.
- **Scope:** A deterministic node that takes proposed weights + the open book, applies the ρ≈0.9 stress shock, and reduces sizing until the stressed 1-day loss is inside the daily breaker. Wire it as the portfolio-level gate between the optimizer and the risk gate.
- **Done when:** a fixture book that would breach the breaker under ρ≈0.9 gets sized down deterministically until it doesn't; the reduction is a hard block (not skippable); it composes correctly with the quarter-Kelly cap (tighter binds).

### [W1-74] [V1] BUILD — Circuit-breaker state machine (NORMAL→HALTED downward-monotonic)

- **Spec:** `specs/07 §6` (5-state machine, drawdown 5/10/15/20% + daily-loss 2/3/5% ladders, crypto 3/7/12/18%), `§9` (`breaker_halted`), `specs/11 §5` C6, D-RT3 · **Value-anchor:** downward transitions are automatic + monotonic on drawdown/daily-loss/connectivity — an LLM can OBSERVE but CANNOT transition HALTED→NORMAL (only human/condition resumes). This is the non-bypassable safety the founder relies on during a drawdown spiral.
- **Invariants (6):** (1) state machine `NORMAL→CAUTIOUS→RESTRICTED→HALTED→RESUME_PENDING→NORMAL`; (2) downward transitions automatic + monotonic (gate-driven on the drawdown/daily-loss ladders); (3) crypto-only strategies use the tightened 3/7/12/18% ladder; (4) `breaker_state==HALTED` → REJECT(`breaker_halted`); (5) upward (resume) requires human/condition (LLM cannot); (6) modeled as PACT plan suspension (suspended plan_id BLOCKED at gate).
- **Depends on:** W1-63 (RiskVerdict + RiskParams types), W1-64 (in-memory state-cache contract)
- **Scope:** Implement the in-memory state machine + the downward-trigger evaluation (drawdown ladder from NAV peak, daily-loss ladder intraday, crypto tightened ladder). Upward resume via engine-side `resume_plan()` only (PACT N3). Durable-write wiring is W1-75. Resume is human-signed only — no auto-upward.
- **Done when:** each drawdown/daily-loss threshold drives the correct downward transition; HALTED → REJECT(`breaker_halted`); an LLM-originated HALTED→NORMAL attempt is structurally impossible (test asserts no agent path exists).

### [W1-75] [V1] BUILD — C3 crash-durable breaker recovery (recover-to-HALTED)

- **Spec:** `specs/07 §6.1` (crash-durable, recover-to-HALTED, write-before-act), `specs/11 §5` (C3 crash-durability — distinct from the C3 import-sweep), D-RT3 · **Value-anchor:** on ANY recovery from an unclean shutdown the breaker recovers to HALTED, never NORMAL — resuming requires explicit human action. After a crash mid-trade, the founder's desk comes back SAFE, not blindly trading.
- **Invariants (5):** (1) every state transition written durably (DataFlow append-only event) BEFORE it is acted upon (persisted never behind in-memory); (2) in-memory authoritative for the <10ms hot path, durable log authoritative for recovery; (3) unclean shutdown (no `clean-shutdown` marker as last event) → recover to HALTED regardless of last persisted state; (4) clean shutdown may resume to persisted state; (5) next `dispose` after unclean recovery returns REJECT(`breaker_halted`) until a human resume.
- **Depends on:** W1-74 (circuit-breaker state machine)
- **Scope:** Implement durable write-before-act for every transition (DataFlow append-only), the `clean-shutdown` marker on clean exit, and the recover-to-HALTED-on-unclean read at process start. Hot path stays in-memory; only the transition write is durable (async-tiered).
- **Done when:** a process-kill-mid-transition regression (SIGKILL, no clean-shutdown marker) restarts → `breaker_state==HALTED` AND next `dispose` → REJECT(`breaker_halted`) until human resume; a clean-shutdown variant recovers to the persisted state.

### [W1-76] [V1] BUILD — Kill-switch taxonomy (4 levels, <5s, in-memory halt)

- **Spec:** `specs/07 §7.1` (strategy/asset-class/portfolio/nuclear), `§7` (trigger→effect <5s, in-memory, venue cancel-all), `specs/11 §5` C6, D-RT3 · **Value-anchor:** the 4-level kill is the founder's emergency brake: trigger→effect <5s, executes from in-memory state with NO external dependency (a kill needing a DB write while the DB is latent is useless). Nuclear cancel-all uses venue-level endpoints, not per-order iteration.
- **Invariants (5):** (1) four levels (strategy / asset-class / portfolio / nuclear); (2) trigger→effect <5s; (3) halt executes from in-memory state with zero external dependency; (4) durable sync happens AFTER the halt takes effect, not before; (5) nuclear cancel-all uses venue-level cancel-all endpoints (not per-order iteration); every kill is audited (reason, timestamp, operator identity).
- **Depends on:** W1-74 (circuit-breaker state machine), venue cancel-all (W1-24 adapter)
- **Scope:** Implement the 4-level kill engine: in-memory halt-first, then async durable sync, then (nuclear) venue cancel-all. Wire the audited event. Venue-native stops persist (already on-venue per §5.2).
- **Done when:** a portfolio-kill halts within 5s from in-memory state (benchmark); nuclear cancel-all calls the venue cancel-all endpoint (asserted against adapter log); each kill is audited with operator identity (4 regression cases, one per level).

### [W1-77] [V1] BUILD — Dead-man's-switch heartbeat→HALTED (C6 single-operator)

- **Spec:** `specs/07 §7.2` (C6 human kill + dead-man's-switch, `DEADMAN_TTL`), `specs/11 §5` C6, D-RT3, single-operator (founder = sole operator) · **Value-anchor:** SINGLE-OPERATOR mode: the founder is owner+approver+beneficiary with no second operator to escalate to, so operator-absence MUST itself de-risk. No liveness signal within `DEADMAN_TTL` → auto-derisk to HALTED; open risk is bounded venue-side (every leveraged position already has a venue-native stop, §5.2). This is the founder-can-walk-away guarantee.
- **Invariants (4):** (1) operator liveness is an explicit heartbeat (HITL activity / acknowledged ping / external check-in); (2) no liveness within `DEADMAN_TTL` → breaker RESTRICTED→HALTED + place no new orders; (3) the de-risk action is a durable, audited event; (4) a liveness signal before `DEADMAN_TTL` resets the timer and does NOT halt.
- **Depends on:** W1-74 (circuit-breaker state machine), W1-75 (C3 crash-durable breaker recovery)
- **Scope:** Implement the heartbeat TTL watcher driving the breaker to HALTED on liveness loss; durable audited de-risk event; timer reset on liveness. The HITL heartbeat SOURCE wiring is the cross-domain Nexus WIRE (W2-17).
- **Done when:** advancing the clock past `DEADMAN_TTL` with no liveness drives breaker→HALTED + blocks new orders; a liveness signal before TTL does NOT halt (2 regression cases).

### [W1-78] [V1] BUILD — Single dispose contract (one fail-closed call)

- **Spec:** `specs/07 §2` (`dispose` runs all 9 stages in order; most-restrictive wins), `§8` (PACT verdict mapping table), `specs/02 §8` (router calls gate), `specs/11 §4.1` (sub-10ms gate), THE INVARIANT §1 · **Value-anchor:** splitting check-sizing/check-risk/log into separate calls is BLOCKED — a partial-evaluation seam is exactly where a verdict and its audit anchor drift (specs/07 §2). ONE call that decides AND anchors is the integrity guarantee the founder's audit trail rests on.
- **Invariants (6):** (1) `dispose` runs the 9 stages IN ORDER (validation → sizing → portfolio risk → concentration/venue → stress-corr → surveillance → breaker → autonomy-envelope → audit anchor); (2) the verdict is the MOST RESTRICTIVE across all gates; (3) verdict↔audit-anchor are one object (no seam); (4) `audit_anchor_id` always present; (5) the gate is a pure deterministic function (config-branching, never LLM reasoning); (6) a partial path never returns a verdict without an anchor.
- **Depends on:** W1-66, W1-67, W1-68, W1-69, W1-71, W1-72, W1-74 (all the sub-gates)
- **Scope:** Implement `dispose(intent, portfolio, params) -> RiskVerdict` composing every sub-gate in §2 order, returning the most-restrictive outcome with the anchor in the same call. This is the assembly todo — sub-gates already built.
- **Done when:** `dispose` returns the most-restrictive verdict across mixed inputs; every non-PASS verdict carries both `failing_gate` AND `audit_anchor_id`; an end-to-end test exercises each verdict decision (PASS/MODIFY/HITL/REJECT).

### [W1-79] [V1] WIRE — dispose → PACT verify_action (gate+anchor one object, SHADOW)

- **Spec:** `specs/07 §8` (PACT mapping, frozen context, NaN/Inf in PACT financial check, audit anchor 8 fields, tiered dispatcher), `§10` (PACT framework map), `specs/11 §4.2` PACT (SHADOW/ENFORCE), `§7` Phase-0 (gate in SHADOW) · **Value-anchor:** the gate IS PACT's `verify_action()` — one call decides AND emits the SHA-256 hash-chained audit anchor with the 8 regulator fields. From day one (even SHADOW), every PASS/REJECT/MODIFY/HITL is fund-grade auditable — the moat-enabler discipline (D-RT2) made real.
- **Invariants (6):** (1) `dispose` routes through `GovernanceEngine.verify_action()` (gate+anchor one object); (2) agents receive `GovernanceContext(frozen=True)`, NEVER the engine (`ctx.posture=AUTONOMOUS` raises `FrozenInstanceError`); (3) NaN/Inf validation lives in PACT's financial-dimension check (no parallel cost path); (4) every verdict emits a SHA-256 `AuditChain` anchor with the 8 §8.3 regulator fields; (5) `blocked`/`held` route to the highest-durability tier; (6) Phase-0 runs SHADOW (record, don't block).
- **Depends on:** W1-78 (the single dispose contract), W1-80 (PACT AuditChain — W0 C3 confirmed PACT surface)
- **Scope:** Wire `dispose` onto a real `GovernanceEngine.verify_action()` call; map the 4 verdict decisions → PACT `verdict.level` (PASS→auto_approved, MODIFY→flagged, HITL→held, REJECT→blocked); emit the real `AuditChain` anchor with 8 fields; configure SHADOW for Phase-0. Real PACT, zero mock.
- **Done when:** a real `verify_action()` call produces a verdict + a real SHA-256 audit anchor (read-back verified in the AuditChain); the frozen-context anti-widening test asserts `FrozenInstanceError`; SHADOW mode records without blocking; the 8 audit fields are present and populated.

### [W1-80] [V1] BUILD — PACT AuditChain immutable tamper-evident chain

- **Spec:** `specs/09 §6`, `§6.2`, `§6.3` · **Value-anchor:** the audit chain is MOAT-2, the fund-enabler — "why did the system buy X at T?" must be answerable in seconds from day one (D2 USP / fund-grade architecture present from Phase 0 per `specs/11 §7`).
- **Invariants (5):** (1) SHA-256 `content_hash` per anchor; (2) `previous_hash` links the chain; (3) strictly-monotonic `sequence`; (4) `verify_chain_integrity()` returns `(True,[])` intact / `(False,[…])` on tamper; (5) `AuditChain(chain_id="trade-maxxin-governance")` bounded `max_anchors=10_000`.
- **Depends on:** W0-08 (C3 = GO)
- **Scope:** Instantiate PACT `AuditChain` wired into the `GovernanceEngine` so every `verify_action()` emits an `AuditAnchor` automatically (audit-by-default, no opt-in). Implement the tamper-evidence check `verify_chain_integrity()`. No DataFlow warehouse wiring yet (that is W6).
- **Done when:** a unit test mutates an anchor's content and `verify_chain_integrity()` returns `(False, ["Anchor N: content hash mismatch"])`; an intact chain returns `(True, [])`; every `verify_action()` call appends exactly one sequenced, hash-linked anchor.

### [W1-81] [V1] BUILD — 8 required audit fields per submit_order anchor (block-on-missing)

- **Spec:** `specs/09 §6.1`, `§13` (Error Taxonomy: "Missing audit field") · **Value-anchor:** CFTC explainability (C9-4) + SEC audit-trail completeness — the regulator's day-one ask; missing a field is a silent compliance hole that voids the moat ("[V1] natural-language audit query" depends on these fields existing).
- **Invariants (6):** (1) all 8 fields present in `metadata` (`triggering_input`, `decision_rationale`, `classical_signals`, `proposed_action`, `approval_event`, `execution_confirmation`, `post_trade_attribution`, `override_rationale`); (2) a `submit_order` missing `decision_rationale` OR `triggering_input` → `blocked` verdict; (3) `override_rationale` present only when verdict was `flagged`/`held`-then-modified; (4) fields populated from real sources (no placeholder dict); (5) a missing required field raises the typed "Missing audit field" → `blocked`; (6) the block-gate is structure-only here, field-sourcing is W1-82.
- **Depends on:** W1-80 (PACT AuditChain)
- **Scope:** Define the anchor `metadata` schema gate inside `verify_action()`'s emit path: validate the 8-field set before sealing the anchor; a missing required field raises the typed "Missing audit field" → `blocked`. This is structure + the block-gate only; sourcing the fields from live Kaizen/ML outputs is W1-82. (Note: the OANDA webhook-reuse extension `W1-81relay` referenced by W3-02 is an intra-todo extension of this anchor path, not a separate todo.)
- **Done when:** a test `OrderIntent` missing `decision_rationale` produces `blocked` with a typed error; a complete intent seals an anchor carrying all 8 fields verified by read-back.

### [W1-82] [V1] WIRE — Populate audit fields from live desk/ML/execution data (zero mock)

- **Spec:** `specs/09 §6.1` (Source column) · **Value-anchor:** an anchor with hardcoded fields is the same bug as a FE mock page — the founder's "discuss with me" narration (W2) reads these fields; fake fields = fake explanations.
- **Invariants (5):** (1) `triggering_input` ← real DataFlow market-state ref at `as_of`; (2) `decision_rationale`+`classical_signals` ← real Kaizen thesis + ML signal outputs; (3) `proposed_action` ← real `OrderIntent`; (4) `execution_confirmation` ← real post-fill anchor (order id/fill/venue); (5) no synthetic/placeholder value in any field.
- **Depends on:** W1-81 (the 8 required audit fields), W1-19 (L2 ML signal outputs), W1-41 (L3 Kaizen thesis output), W1-25 (L5 execution-confirmation anchor)
- **Scope:** Connect each of the 8 fields to its real producer per the §6.1 Source column. `execution_confirmation` lands as a post-fill follow-up anchor referencing the original. No DataFlow long-horizon warehouse yet (W6).
- **Done when:** a paper trade flows end-to-end and every field in the sealed anchor traces to a real upstream value (verified by reading each source row back); zero mock remains.

### [W1-83] [V1] BUILD — C9 own-account CFTC-166.3 minimums into gate/audit path

- **Spec:** `specs/09 §5` (C9-1..C9-4), `specs/08 §10`, `specs/11 §5` C9 · **Value-anchor:** C9 is the named ratified constraint (D-RT decisions "still binding"); supervision minimums must be wired into the gate/audit path NOT deferred, so own-account Rung-3 is never activatable without them — the fund-readiness invariant built day one.
- **Invariants (5):** (1) C9-4 explainability — a `submit_order` with empty/absent `decision_rationale` → `blocked` (pre-trade, in-line); (2) supervisor-of-record (`D1-R1`) designation recorded as a PACT anchor; (3) `procedures_doc_hash` references a doc present in DataFlow or Rung-3 activation fails; (4) C9-3 promotion anchor (live_paper_start_date + model_version + forward metric) required before Rung-3 execution; (5) every check is a pre-trade in-line gate decision, never post-trade.
- **Depends on:** W1-81 (the 8 required audit fields)
- **Scope:** Implement the four C9 testable assertions as gate-path checks (C9-4 fires at every rung in SHADOW; C9-1/2/3 are pre-Rung-3 activation predicates wired now, exercised at W3). Pre-trade checks run in-line in `verify_action()`; a blocked order anchors a compliance record before any execution adapter is reachable.
- **Done when:** the four §5 tests pass — empty `decision_rationale` blocks; Rung-3 envelope signing requires a supervisor-designated `signed_by`; absent/dangling `procedures_doc_hash` fails activation; a strategy without a promotion anchor is blocked from Rung-3 execution.

### [W1-84] [V1] BUILD — TieredAuditDispatcher severity routing + blocks-audited-too

- **Spec:** `specs/09 §6.2`, `specs/08 §2.3` (`CRITICAL` audit of pre-commit violations) · **Value-anchor:** `blocked` anchors are exactly what regulators ask about in examinations — they get the most durable tier; auditing the blocks (not just the passes) is the completeness property the founder's "natural-language audit query" relies on.
- **Invariants (4):** (1) `auto_approved`→in-memory sink; (2) `flagged`/`held`→SQLite durable sink; (3) `blocked`→replicated DataFlow-backed sink; (4) a `blocked` order anchors BEFORE the execution adapter is invoked (blocks are audited, never silently dropped).
- **Depends on:** W1-80 (PACT AuditChain)
- **Scope:** Route anchors by verdict severity through PACT `TieredAuditDispatcher`. SQLite + in-memory sinks now; the DataFlow replicated `blocked_sink`/`held_sink` is stubbed-to-SQLite here with the warehouse wiring deferred to W6 (the routing logic and the block-anchored-first ordering ship now).
- **Done when:** a test asserts each verdict severity lands in the correct sink, and a `blocked` verdict's anchor exists before any adapter call (assert ordering via the audit sequence).

### [W1-85] [V1] GATE — Hot-path performance contract (<10ms p99, zero-DB)

- **Spec:** `specs/07 §2.1` (NAMED+TESTABLE: <10ms p99, zero blocking DB in hot path), `specs/11 §4.1` (sub-10ms gate must-build) · **Value-anchor:** the <10ms/zero-DB contract is THE thing that makes the intraday classical Phase-0 strategies viable (specs/07 §11.3). This GATE proves the hot path never regressed into a DB call — protecting the founder's fill quality.
- **Invariants (3):** (1) `dispose` returns <10ms p99 over N=10⁴ calls against fixed in-memory state; (2) ZERO queries issued in the hot path (DB-call spy / no-DB-connection fixture); (3) the audit-anchor write routes through the in-memory `AuditChain` (O(1) hash-chain append), DataFlow persistence async-tiered.
- **Depends on:** W1-78 (the single dispose contract), W1-79 (dispose → PACT verify_action WIRE)
- **Scope:** Build the benchmark harness calling `dispose` N=10⁴ against fixed in-memory state; assert p99<10ms AND zero DB queries via a no-DB-connection fixture/spy. This is the gate that protects the must-build §4.1 contract.
- **Done when:** the benchmark asserts p99<10ms AND zero DB queries; the harness runs in CI as a regression guard; any DB call from the hot path fails the gate loudly.

### [W1-86] [V1] WIRE — In-line surveillance/path-compliance score→fail-closed (SHADOW)

- **Spec:** `specs/07 §8` (surveillance/path-compliance §8.5: MNPI barrier, wash/churn/cross-strategy, in-line non-bypassable; ML computes score, gate turns it into verdict; N5 ObservationSink→Nexus), `§9` (`surveillance_block`, `mnpi_barrier`) · **Value-anchor:** surveillance runs IN-LINE inside `dispose` (non-bypassable because the gate is). The classical ML layer computes the pattern score; the gate turns it into a fail-closed verdict + anchors it. A `critical` observation escalates to the founder via HITL — the C9 supervisory minimum made real from day one.
- **Invariants (4):** (1) MNPI barrier + wash/churn/cross-strategy detection run in-line in `dispose` (non-bypassable); (2) the ML layer computes the pattern SCORE, the gate turns the score into a fail-closed verdict (`surveillance_block`/`mnpi_barrier`); (3) a `critical` observation escalates via PACT N5 ObservationSink → Nexus HITL; (4) runs SHADOW in Phase-0 (record).
- **Depends on:** W1-78 (the single dispose contract), W1-79 (dispose → PACT verify_action WIRE), W1-62 (ML pattern-score node — W0 allowlist)
- **Scope:** Wire the in-line surveillance stage: consume the real ML pattern score, convert to `surveillance_block`/`mnpi_barrier` verdict contribution, anchor it, route `critical` to the N5 sink. SHADOW for Phase-0.
- **Done when:** a real ML pattern score flows into a fail-closed verdict; a wash-pattern fixture → `surveillance_block`; a critical observation routes to the N5 ObservationSink (asserted, zero mock at the score boundary).

### Data-spine regression + C8 seam (W1c)

### [W1-87] [V1] TEST — Bitemporal write→read invariant + data-spine regression (#1 test)

- **Spec:** `specs/01 §11` (testing discipline, all 7 tests), `§1` (the as-of contract) · **Value-anchor:** "the bitemporal point-in-time write→read invariant is the #1 Tier-2 test of the whole project" — if the spine leaks, every downstream thesis the founder forms is an artifact (D-RT1 moat-enabler).
- **Invariants (7):** (1) write at T1, correction at T2>T1: `as_of=T1` returns ORIGINAL, `as_of=T2` returns CORRECTION; (2) C8 hot-store isolation (covered by the C8 GATE, asserted here too); (3) multi-tenancy: write as A, read as B → `TenantIsolationError`/empty incl. the ConnectionManager-bypass `tenant_id` path; (4) bulk idempotency: upsert same batch twice → count unchanged; (5) universe as-of survivorship: delist at D → visible `as_of<D`, invisible `as_of>D`; (6) error taxonomy: `None`→`AsOfRequiredError`, future→`AsOfInFutureError`, empty-key→empty; (7) no-cache-on-fact-reads: a correction after a cache-warm is visible to the next as-of read.
- **Depends on:** W1-02..W1-10 (all W1 data-spine BUILD/WIRE todos), W1-88 (the C8 seam test)
- **Scope:** The mandatory Tier-2/3 regression suite — real PostgreSQL, NO mocking, every write verified with a read-back (DataFlow `UpdateNode` silently ignores unknown params → success with zero bytes written). ~7 regression tests in `tests/regression/`.
- **Done when:** all 7 tests pass on real infra; the #1 write→read invariant test is `@pytest.mark.regression`; every write is read-back-verified; no `@patch`/`MagicMock` in Tier 2/3.

### [W1-88] [V1] GATE — C8 hot-store seam test (DataFlow-only as-of; catalog write/replay)

- **Spec:** `specs/01 §10` (C8 contract + Tier-2 test), `§9.1`, `specs/11 §5` (C8 test) · **Value-anchor:** C8 is "binding and MUST be resolved before Phase-0 capital" — a decision read leaking from the hot store silently bypasses the §1 contract; this is the structural proof the founder's seam holds before any capital.
- **Invariants (4):** (1) every as-of decision read resolves ONLY via `_market_sql.py`/`ConnectionManager` over DataFlow — grep-provable; (2) the NautilusTrader catalog is write/replay-only, NEVER an as-of source; (3) a later-`transaction_time` fact planted ONLY in the hot store is structurally invisible to the as-of read; (4) the as-of read carries `tenant_id`.
- **Depends on:** W1-06 (as-of read API), W1-09 (crypto ingest)
- **Scope:** The C8 seam grep-assertion (as-of path resolves only via `_market_sql.py`, never the Nautilus catalog) + the Tier-2 test: write a fact to DataFlow at T1, plant a later (T2) fact ONLY in the Nautilus hot store, assert the `as_of=T1` read cannot see T2. Real PostgreSQL + real Nautilus catalog, NO mocking.
- **Done when:** the grep finds zero as-of reads touching the Nautilus catalog; the Tier-2 test asserts the planted hot-store fact is invisible to the DataFlow as-of read; passes on real infra.

---

## Macro feeds — founder-RATIFIED into W1a (F7 override, 2026-06-26: "no deferment")

### [W1-89] [V1] BUILD — Macro/alt point-in-time feeds (W1a) — founder overrode F7 → no deferment

- **Spec:** `specs/01 §2` (`EconomicEvent`/`Fundamental` shape), `§5` (polling pipeline), flow-gap "[V1] Macro/alt data feeds beyond price (G6)" · **Value-anchor:** the founder runs macro/position theses from day one and explicitly overrode the F7 deferral ("no deferment", 2026-06-26) — macro context (yield curves, PMI, central-bank schedules) is a [V1] Phase-0 build in W1a, point-in-time disciplined identically to price. **FOUNDER DECISION (F7): RESOLVED — OVERRIDE to W1a; macro feeds ship in Phase-0.** W3-10 (the cross-asset/macro feature family) consumes this W1a feed.
- **Invariants (4):** (1) `EconomicEvent`/`Fundamental` carry the same bitemporal shape (`valid_time` = release/fiscal-end, `transaction_time` = wire-receipt incl. embargo); (2) revisions append (a PMI/GDP restatement is a NEW row, never overwrite); (3) `source` provenance per row; (4) `multi_tenant=True`.
- **Depends on:** W1-02 (bitemporal fact-table models), W1-09 (crypto ingest — reuses the polling-pipeline pattern)
- **Scope:** A `Fundamental`/`EconomicEvent` model + a Core SDK scheduled polling workflow (FRED/calendar sources) → `*BulkUpsertNode`. The point-in-time discipline is identical to price; the embargo-able `transaction_time` is the leakage seam. ~150 LOC. Surfaced at the `/todos` founder-gate as the F7 ratify/override item.
- **Done when:** a yield-curve/PMI datum lands point-in-time; a restatement appends (original visible `as_of < restatement`); the as-of read returns the value known at `as_of`, never the later revision.

---

**Cross-domain dependency for the synthesizer to wire:** Every W1 todo implicitly depends on **C3 = GO** (W0-08/W0-09) — do NOT duplicate that edge per-todo; the C3 sweep receipt is the single inter-wave gate between W0 and W1. Key intra-W1 cross-domain seams: the **shared `ConnectionManager`** (W1-06) is reused by the ML `FeatureStore`/`ModelRegistry` (W1-17) — import the data-spine accessor, never instantiate a second; the **C8 hot-store seam** (W1-88) is co-owned by the data-spine (as-of-read assertion) and the backtest domain (W1-52/W1-53, the Nautilus catalog write/replay path); the **D-RT3 pre-trade gate** composes the execution-owned leverage/bracket check (W1-27) with the risk-owned sizing/stress/venue-cap checks (W1-67/W1-71/W1-72) into ONE `dispose` call (W1-78); the **dead-man's-switch `VenueUnreachable` signal** (W1-29) is emitted by execution and consumed by the risk breaker (W1-74); the **8-field audit WIRE** (W1-82) consumes L2 ML signals (W1-19), L3 Kaizen thesis (W1-41), L5 execution-confirmation (W1-25). The Nexus webhook receiver (W2-04b) the testnet polling fallback (W1-30) de-dups against is the F4-promoted backend HEAD of W2 — sequence it before W1-30.
