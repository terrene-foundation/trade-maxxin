# Framework Mapping: The Data Platform onto Kailash DataFlow

**Domain:** dataflow-data-platform | **Authored:** 2026-06-25 | **Status:** Draft for `/analyze` phase

**Grounds:** `01-analysis/00-scoping.md` (LOCKED) + research files
`01-analysis/01-research/02-information-sources.md` and `05-backtesting-simulation.md`.

**What this file does.** It maps the trade-maxxin data platform — point-in-time / bitemporal
market-data storage, the multi-asset time-series schema, multi-tenancy (productize-later),
the information-source ingestion stores, caching, and bulk ingest — onto the **Kailash DataFlow**
framework. It states, with import-verified evidence, what DataFlow provides today, what it does
NOT, and the precise DataFlow-native way to build each piece. Raw SQL / SQLAlchemy / Django ORM
are BLOCKED by `CLAUDE.md` §1 and `framework-first.md`; the load-bearing finding of this file is
the ONE place raw SQL is unavoidable (point-in-time temporal joins) and the DataFlow-blessed
escape hatch (`ConnectionManager` + a single audited SQL module) that keeps us compliant.

---

## 0. Evidence Posture — Read This First

Per the project's evidence-first discipline (`.claude/rules/evidence-first-claims.md`,
`.claude/rules/verify-claims-before-write.md`), every API claim below is one of:

- **[VERIFIED]** — import-checked against the **installed wheel** in this environment at authoring
  time. `python -c "import dataflow; dataflow.__version__"` → **`1.2.0`**; `import kailash` →
  **`2.1.0`**. Where a symbol is named [VERIFIED], a same-session `import`/`dir()`/`inspect`
  command resolved it. These are facts.
- **[SKILL-DOC]** — the capability appears in the `.claude/skills/02-dataflow/` documentation set
  but is **NOT present in the installed `dataflow==1.2.0` wheel** (the skill files describe a
  different DataFlow release line — see §1.1). Treated as a roadmap/other-version surface, NOT as
  a fact about what we can call today. Flagged so no downstream session implements against it
  without first pinning the version that ships it.
- **[INFERENCE]** — my domain reasoning about how a capability composes with the data-platform
  requirements. Labelled as inference, never asserted as fact.
- **[GAP]** — a capability the data platform needs that the installed DataFlow surface does not
  expose. These are the load-bearing findings of this mapping.

**Why this matters for this domain specifically:** the data platform is the *epistemological
foundation* of the whole desk (`05-backtesting-simulation.md` §0 — "a leaky backtesting regime
means every 'proven' strategy is an artifact"). If we mis-state what DataFlow's point-in-time
layer can do, we ship lookahead bias structurally. So the version skew below is not pedantry —
it determines which leakage defenses are framework-provided vs. must-build.

---

## 1. The Installed DataFlow Surface (What We Are Mapping Onto)

### 1.1 Critical version-skew finding (load-bearing)

The installed `dataflow==1.2.0` wheel and the `.claude/skills/02-dataflow/` doc set **describe
different DataFlow release lines.** Several headline capabilities the skill docs (and the
dataflow-specialist agent brief) describe as present are **NOT importable** in the installed
package. Import-verified at authoring time:

| Capability (per skill docs) | Skill-doc symbol | Installed `dataflow==1.2.0`? | Evidence |
|---|---|---|---|
| Data Fabric Engine | `db.source()`, `@db.product()`, `db.start()`, `dataflow.fabric` | **ABSENT** | `import dataflow.fabric` → `ModuleNotFoundError`; `hasattr(DataFlow,'source')` → `False` |
| Derived Models | `@db.derived_model`, `dataflow.features.derived` | **ABSENT** | `import dataflow.features.derived` → `ModuleNotFoundError` |
| Retention engine | `db.retention`, `dataflow.features.retention` | **ABSENT** | `import dataflow.features.retention` → `ModuleNotFoundError` |
| Write events / EventBus | `db.event_bus`, `db.on_model_change`, `dataflow.core.events` | **ABSENT** | `import dataflow.core.events` → `ModuleNotFoundError` |
| Provenance[T] / audit query | `dataflow.core.provenance`, `db.audit.query` | **ABSENT** | `import dataflow.core.provenance` → `ModuleNotFoundError`; `hasattr(DataFlow,'audit')` → `False` |
| `db.express_sync`, `bulk_update`/`bulk_upsert` on Express | — | **PARTIAL** | `db.express` has `bulk_create`/`bulk_delete` but NOT `bulk_update`/`bulk_upsert`; no `express_sync` |

This **inverts** two claims in the dataflow-specialist agent brief: the brief lists the Fabric
Engine (`db.source()`/`@db.product()`/`db.start()`) as a primary engine-first surface, and lists
`existing_schema_mode` / `enable_model_persistence` among "deprecated params removed". On the
installed wheel, Fabric is **absent**, and `DataFlow.__init__` **still accepts**
`existing_schema_mode` and `enable_model_persistence` (verified in the signature). [VERIFIED]

**Disposition (recorded for `/todos`):** Before any data-platform implementation, the
orchestrator MUST decide the DataFlow version target. Two options, with the trade-off named:

- **Option A — pin the Fabric-capable line.** If a `dataflow` release ships the Fabric Engine +
  Derived Models + Retention + Events + Provenance (the skill-doc surface), pin it. *Pro:*
  external-source ingestion (§5), scheduled rollups (§6), retention (§7), and field-provenance
  (§8) become framework-provided instead of must-build. *Con:* that release/version is unverified
  in this environment — its existence and stability MUST be confirmed by a live `pip index` /
  changelog check at `/implement`, not assumed (a `[SKILL-DOC]` surface is not a fact).
- **Option B — build on `1.2.0` as installed.** *Pro:* verified-present today; models, Express,
  bulk, multi-tenancy, transactions, schema discovery all confirmed. *Con:* the five absent
  capabilities above become must-build on Core SDK (ingestion = Core SDK scheduled/streaming
  nodes writing through DataFlow bulk nodes; rollups = scheduled workflow + bulk upsert;
  retention = a periodic bulk-delete/archive workflow; events = Core SDK EventBus directly;
  provenance = explicit columns on the model).

**Recommendation:** resolve at `/todos` by pinning the version FIRST and re-running the import
sweep against it, then deleting whichever column (A or B) the pinned version refutes. Until then,
this document marks every Fabric/Derived/Retention/Events/Provenance capability **[SKILL-DOC]** and
gives the **[VERIFIED] 1.2.0-native** build path alongside, so the plan is executable under either
option. This is the `spec-accuracy.md` MUST-1 discipline applied to a framework surface: no
citation that fails `import` against the pinned wheel survives into the spec.

### 1.2 The verified-present 1.2.0 surface (the floor we can build on today)

All [VERIFIED] against `dataflow==1.2.0`:

| Capability | Surface | Verified |
|---|---|---|
| Model definition | `@db.model` on a type-hinted class | `@db.model` registers `Bar` in `db._registered_models` |
| 11 generated nodes/model | `{Model}{Verb}Node` | `BarCreateNode … BarBulkUpsertNode` all generated (11) |
| `__dataflow__` config | dict on the model class | accepted; `FeatureFlag` enum includes `MULTI_TENANT`, `SOFT_DELETE`, `AUDIT_LOGGING`, `ENCRYPTION`, `READ_REPLICAS`, `SHARDING`, `CACHING`, `INDEX_RECOMMENDATIONS`, `COMPLIANCE`, `QUERY_OPTIMIZATION` |
| Express CRUD (~23×) | `db.express.{create,read,list,count,update,delete,find_one,upsert,upsert_advanced}` | `type(db.express).__name__ == "ExpressDataFlow"` |
| Express bulk (partial) | `db.express.{bulk_create,bulk_delete}` | present; `bulk_update`/`bulk_upsert` NOT on Express (use the generated `*BulkUpdateNode`/`*BulkUpsertNode` instead) |
| Express cache | `db.express.{warm_schema_cache,clear_cache,get_cache_stats,get_performance_stats}` | present |
| Multi-tenancy | `multi_tenant=True` ctor flag + `TenantContextSwitch` + `dataflow.tenancy.QueryInterceptor` + `get_current_tenant_id()` | all importable; `db._multi_tenant_manager` present |
| Bulk nodes | `*BulkCreateNode/*BulkUpdateNode/*BulkDeleteNode/*BulkUpsertNode` | generated per model |
| Schema discovery | `db.discover_schema()`, `db.register_schema_as_models()` | present |
| Transactions | `dataflow.features.transactions` (`TransactionManager`) | importable |
| Point-in-time SQL path | `kailash.db.connection.ConnectionManager` (`execute`/`fetch`/`fetchone`/`transaction`/`create_index`) | importable from `kailash==2.1.0` |
| Auto-managed timestamps | `created_at`/`updated_at` set by the engine; manual sets auto-stripped (DF-104) | [SKILL-DOC] behavior; see §3.2 — verify against pinned wheel at `/implement` |

---

## 2. Requirement → DataFlow Mapping (the index)

| Data-platform requirement (from research) | DataFlow-native answer | Status |
|---|---|---|
| Bitemporal point-in-time storage (zero hindsight leakage) | Explicit `valid_time` + `transaction_time` columns on every model + `ConnectionManager` window-function "as-of" reads | §3 — **[GAP]** at Express layer; build via ConnectionManager |
| Multi-asset time-series schema | One canonical instrument abstraction + per-asset-class models sharing `instrument_id` | §4 — [VERIFIED] surface |
| Multi-tenancy (productize-later) | `multi_tenant=True` + `TenantContextSwitch` + `QueryInterceptor` | §9 — [VERIFIED] |
| Information-source ingestion stores | Per-source DataFlow models + bulk nodes; Core SDK ingest nodes upstream | §5 — [VERIFIED] floor; Fabric is [SKILL-DOC] |
| Caching | Express model-scoped cache + read replicas | §10 — [VERIFIED] (Express cache); replicas [SKILL-DOC]/flag |
| Bulk ingest | `*BulkCreateNode` / `*BulkUpsertNode` (1k–100k rows) | §6 — [VERIFIED] |
| Survivorship-free universe (as-of filter) | `as_of_date`-parameterized universe model + temporal filter | §3.4 — build pattern |
| Scheduled rollups (bars→features) | Derived models [SKILL-DOC] OR Core SDK scheduled workflow + bulk upsert | §6.3 |
| Retention / archive of tick history | Retention engine [SKILL-DOC] OR periodic bulk-delete/archive workflow | §7 |
| Field-level provenance (which vendor, when known) | Provenance[T] [SKILL-DOC] OR explicit `source`/`ingested_at` columns | §8 |

---

## 3. Point-In-Time / Bitemporal Storage — The Load-Bearing Requirement

`02-information-sources.md` §12.3 and `05-backtesting-simulation.md` §2.1/§7.1 are unambiguous:
**every historical table MUST be bitemporal**, with two timestamp columns, and every backtest read
MUST simulate "what did we know at `as_of`?". This is the single most important data-platform
property — it is the structural defense against lookahead bias (`05` §9.2: "DataFlow's `as_of_date`
temporal enforcement is the structural defense against lookahead at the data layer").

### 3.1 The bitemporal schema (DataFlow-native)

Two timestamp axes, named per the research (`02` §12.3):

- `valid_time` — when the fact was true in the world (the bar's event time, the earnings date).
- `transaction_time` (a.k.a. `as_of_time`) — when WE learned it (ingestion/wire-receipt time).

DataFlow-native model (`@db.model`, [VERIFIED] the decorator + node generation work for this
shape; the `valid_time`/`transaction_time` columns are ordinary user fields, NOT the engine's
`created_at`/`updated_at` — see §3.2 for why that distinction is critical):

```python
from dataflow import DataFlow
from decimal import Decimal
from datetime import datetime

db = DataFlow("postgresql://user:pass@host/trade_maxxin", auto_migrate=True)

@db.model
class Fundamental:
    id: str
    instrument_id: str          # canonical key (see §4)
    metric: str                 # e.g. "eps_q", "revenue"
    value: Decimal              # Decimal, never float (currency/precision)
    valid_time: datetime        # when the fact was true (e.g. fiscal period end / release date)
    transaction_time: datetime  # when we ingested it (knowledge boundary)
    source: str                 # vendor (EDGAR, Finnhub, Tiingo) — provenance, see §8
    __dataflow__ = {
        "multi_tenant": True,           # productize-later isolation (§9)
        # index recommendations: the hot query is (instrument_id, valid_time, transaction_time)
    }
```

The point-in-time correctness rule from `02` §12.3 (verbatim SQL there) becomes: for a given
`(instrument_id, metric)`, return the latest row whose `valid_time <= as_of` AND
`transaction_time <= as_of`. That excludes both future facts AND retroactively-revised facts
(restatements, vendor corrections) — exactly the lookahead vectors `05` §2.1 enumerates.

### 3.2 GAP — the Express/CRUD layer cannot express the point-in-time read

**This is the central gap.** DataFlow's Express API and generated `*ListNode` filters are
key/value + MongoDB-style operators (`$gt`, `$lt`, `$in` …) [VERIFIED via `dataflow-queries.md`
and `dataflow-aggregation.md`]. The point-in-time read needs a **window function**
(`ROW_NUMBER() OVER (PARTITION BY instrument_id, metric ORDER BY valid_time DESC, transaction_time DESC)`
filtered to rank 1) — which Express **cannot express**. This is not my speculation: the
`dataflow-ml-integration.md` skill states it directly — kailash-ml's `FeatureStore` "uses
DataFlow's `ConnectionManager` directly (not Express API) because point-in-time feature queries
require window-function-based temporal SQL that Express cannot express," and the aggregation
module's own skill says "joins not supported in this module." [SKILL-DOC, corroborated by the
ML-quant mapping which independently reaches the same ConnectionManager conclusion.]

**The DataFlow-blessed escape hatch (NOT a raw-SQL violation).** `framework-first.md` and
`zero-tolerance.md` Rule 4 BLOCK raw SQL *that duplicates framework functionality*. The
point-in-time temporal read is the documented exception: DataFlow's own ML integration ships its
window-function SQL through `kailash.db.connection.ConnectionManager` [VERIFIED importable], with
ALL raw SQL isolated in one auditable module (`_feature_sql.py` in kailash-ml), parameterized with
`?` placeholders (ConnectionManager translates per dialect — `$1` Postgres, `%s` MySQL), and table
identifiers validated against `[a-zA-Z_][a-zA-Z0-9_]*`. We adopt the identical pattern:

```python
# DO — point-in-time read through ConnectionManager, SQL isolated + parameterized (the DataFlow way)
# This is NOT a framework bypass: it is the same path kailash-ml's FeatureStore uses, and it is
# the ONLY DataFlow-sanctioned way to run window-function temporal SQL.
from kailash.db.connection import ConnectionManager  # [VERIFIED] kailash==2.1.0

conn = ConnectionManager("postgresql://...")          # caller owns lifecycle; share ONE per process
await conn.initialize()

# _market_sql.py — ALL raw temporal SQL lives here, nowhere else (audit surface of one)
POINT_IN_TIME = """
SELECT * FROM (
  SELECT *, ROW_NUMBER() OVER (
    PARTITION BY instrument_id, metric
    ORDER BY valid_time DESC, transaction_time DESC
  ) AS rn
  FROM fundamentals
  WHERE instrument_id = ? AND valid_time <= ? AND transaction_time <= ?
) t WHERE rn = 1
"""
rows = await conn.fetch(POINT_IN_TIME, [instrument_id, as_of, as_of])  # ? params, never f-string
```

```python
# DO NOT — hand-rolled SQLAlchemy/psycopg in strategy code, or f-string interpolation
cur.execute(f"SELECT * FROM fundamentals WHERE valid_time <= '{as_of}'")  # BLOCKED: injection + bypass
```

This single decision (ConnectionManager + a one-module SQL surface, shared with kailash-ml's
FeatureStore so the two never diverge) is the keystone of the whole data platform. It is also why
the **ML-quant mapping and this data-platform mapping converge on the same primitive** — the
FeatureStore reads through ConnectionManager; the raw market/fundamental/news tables it reads from
ARE these DataFlow models. One `ConnectionManager` instance is shared across DataFlow, the
FeatureStore, and the ModelRegistry to avoid pool exhaustion (`dataflow-ml-integration.md`).

### 3.3 Writes go through DataFlow nodes; only the temporal READ uses ConnectionManager

Crucial scoping: the bypass is **read-only and temporal-only**. All *writes* (ingest, upsert,
correction-row appends) go through DataFlow's generated bulk nodes [VERIFIED] so the framework's
validation, multi-tenancy interception, and (future) audit all fire. A correction/restatement is
NOT an in-place update — it is a **new row** with a later `transaction_time` (append-only
bitemporal discipline), written via `*BulkCreateNode`. This is what makes "what did we know at
`as_of`?" answerable: nothing is ever overwritten, so the knowledge timeline is reconstructible.
[INFERENCE — the append-only-corrections pattern is standard bitemporal practice; DataFlow's
`soft_delete` flag complements it for logical deletes.]

### 3.4 Survivorship-free universe via the same as-of filter

`05-backtesting-simulation.md` §2.2 requires the instrument universe itself be queried as-of-date
(crypto: ~58% of tokens are dead; equities: point-in-time index constituents). Modeled as a
membership table with validity intervals:

```python
@db.model
class UniverseMembership:
    id: str
    instrument_id: str
    listed_at: datetime          # first tradable date
    delisted_at: datetime = None # None = still listed; set on delist (append a new row, don't mutate)
    index_name: str = ""         # "SP500", "crypto-top100", etc.
    __dataflow__ = {"multi_tenant": True}
```

The as-of universe = rows where `listed_at <= as_of AND (delisted_at IS NULL OR delisted_at > as_of)`.
At day-1 personal scale this filter is expressible as a generated `*ListNode` with `$lte`/`$gt`
operators on the two columns [VERIFIED operator support] — no ConnectionManager needed for the
universe (no window function); only the latest-fact-per-key fundamental/price read needs the
window function. **[INFERENCE]** on the operator-only universe filter; confirm the `delisted_at IS NULL`
OR-branch is expressible in the ListNode filter DSL at `/implement` (if not, it drops to the
ConnectionManager path too — a small, bounded fallback).

---

## 4. Multi-Asset Time-Series Schema

D2 (LOCKED) demands "strong separation between asset-class engines under ONE seamless UX" and a
"common instrument/position/order/market-data abstraction with asset-class-specific adapters."
`02` §12.2 fixes the canonical key: `instrument_id` (e.g. `"BINANCE:BTC-USDT"`), used as the join
key in every table.

### 4.1 The instrument dimension + per-asset-class fact tables

DataFlow-native [VERIFIED model/node surface]:

```python
@db.model
class Instrument:                 # the canonical dimension — one row per tradable instrument
    instrument_id: str            # "BINANCE:BTC-USDT" — canonical PK-style key (named `id` per gotcha below)
    id: str                       # DataFlow REQUIRES the PK be named exactly `id`
    asset_class: str              # "crypto" | "fx" | "equity" | "etf" | "futures"
    base_symbol: str              # "BTC"
    quote_symbol: str             # "USDT"
    venue: str                    # "BINANCE"
    __dataflow__ = {"multi_tenant": True}

@db.model
class Bar:                        # OHLCV fact table — shared shape across asset classes
    id: str
    instrument_id: str            # FK-by-convention to Instrument (DataFlow is not an ORM; no FK enforcement)
    ts_event: datetime            # bar CLOSE time (never open — see §3 lookahead rule from `05` §2.1)
    transaction_time: datetime    # when ingested
    open: Decimal
    high: Decimal
    low: Decimal
    close: Decimal
    volume: int
    __dataflow__ = {"multi_tenant": True}
```

**Separation strategy [INFERENCE]:** one shared `Bar`/`Tick` shape keyed by `instrument_id` gives
the "seamless UX" (a crypto bar and an equity bar are the same row shape → one query path), while
`asset_class` on `Instrument` + asset-class-specific *adapter* tables (e.g. a `Funding` table for
perp funding rates, an `XbrlFact` table for equity fundamentals) give the "strong separation."
This honors D2 without N divergent schemas: the common abstraction is the row shape; the
adapters are extra tables, not extra `Bar` variants. DataFlow's "not an ORM" property
(`SKILL.md` line 179) means cross-asset joins are application-level (ConnectionManager or
Core SDK workflow), not DB foreign keys — acceptable, and consistent with the §3.2 read path.

### 4.2 Critical gotchas baked into the schema (from `dataflow-gotchas.md`)

- **PK MUST be named `id`.** DataFlow requires exactly `id` as the primary key. The canonical
  `instrument_id` is a *separate* indexed column, not the PK. [SKILL-DOC gotcha — verify the
  exact-`id` requirement against the pinned wheel; my 1.2.0 models registered with explicit `id`.]
- **Never set `created_at`/`updated_at` manually** — DataFlow auto-manages them and auto-strips
  manual sets (DF-104). This is why §3.1 uses `valid_time`/`transaction_time` as USER columns:
  if we tried to overload `created_at` as `transaction_time`, the engine would fight us. Keep the
  bitemporal columns distinct from the engine's audit timestamps. [SKILL-DOC — the auto-strip
  behavior; load-bearing for the schema design regardless.]
- **`Decimal` for all prices/currency, never `float`** — float loses precision (gotcha #3).
  [VERIFIED `Decimal` accepted as a field type.]
- **CreateNode uses flat fields; UpdateNode uses nested `filter`+`fields`** — relevant for the
  correction-append pattern (§3.3). [SKILL-DOC.]

### 4.3 Indexing the hot path

The dominant query is `(instrument_id, valid_time, transaction_time)` for the point-in-time read
and `(instrument_id, ts_event)` for time-range bar scans. DataFlow exposes `INDEX_RECOMMENDATIONS`
in `FeatureFlag` [VERIFIED enum member] and `ConnectionManager.create_index` [VERIFIED method]; the
composite index on the bitemporal key MUST be created (via `create_index` or a migration) — without
it, point-in-time reads table-scan and the backtest is unusably slow at tick scale. **[GAP/ACTION]**:
confirm whether `__dataflow__` index declarations auto-create the composite, or whether it must be
created explicitly via `ConnectionManager.create_index`, at `/implement`. PostgreSQL is mandatory
for production (`SKILL.md` matrix; intraday tick volume rules out SQLite for live — SQLite is the
dev tier only).

---

## 5. Information-Source Ingestion Stores

`02-information-sources.md` §12.1 classifies sources into 4 pipeline types (streaming, polling,
bulk-historical, on-demand). The storage target for ALL of them is DataFlow; the *ingest trigger*
differs by type and lives in Core SDK (streaming/scheduled nodes) or Kaizen (on-demand LLM tool
calls) UPSTREAM of DataFlow.

### 5.1 Per-source models + the normalization boundary

`02` §12.2 mandates: "All ingest pipelines MUST normalize to a canonical instrument identifier
before storage. No raw exchange-specific symbols in the persistent layer." So the DataFlow model
is the *post-normalization* store; raw-symbol→`instrument_id` mapping happens in the ingest node
before the write. Example stores:

```python
@db.model
class NewsItem:                   # Benzinga / GDELT / RSS / Finnhub news → unstructured text store
    id: str
    instrument_ids: List[str]     # cashtag/ticker tags; List[str] → JSON (or TEXT[] on PG, §5.3)
    headline: str
    body: str
    published_at: datetime        # valid_time analogue (wire publish time)
    transaction_time: datetime    # ingestion/wire-receipt time — the embargo-able timestamp (`05` §5.3 Vector 2)
    source: str                   # "benzinga" | "gdelt" | "rss:fed"
    __dataflow__ = {"multi_tenant": True}

@db.model
class OnChainMetric:              # Glassnode / Dune / Nansen numeric metrics
    id: str
    instrument_id: str
    metric: str                   # "mvrv", "sopr", "funding_rate"
    value: Decimal
    valid_time: datetime
    transaction_time: datetime
    source: str
    __dataflow__ = {"multi_tenant": True}
```

The `transaction_time` on `NewsItem` is the load-bearing column for the RAG temporal filter
(`05` §5.3 Vector 2 + §5.4 step 3): the Kaizen RAG pipeline retrieves only documents whose
`transaction_time < current_sim_date` during historical simulation — and that filter runs against
THIS DataFlow column, programmatically, not as an LLM instruction. The data platform is what makes
the LLM-hindsight-leakage defense (`05` §5) enforceable.

### 5.2 The ingest-trigger layer (NOT DataFlow's job)

| Pipeline type (`02` §12.1) | Trigger (upstream of DataFlow) | DataFlow write |
|---|---|---|
| Streaming (exchange/FX WebSocket, SIP) | Core SDK streaming node (persistent WS connection) | `*BulkCreateNode` micro-batches |
| Polling (EDGAR, FRED, GDELT, RSS) | Core SDK scheduled workflow node | `*BulkUpsertNode` (idempotent re-poll) |
| Bulk-historical (Dukascopy, TrueFX, Databento) | Core SDK batch download node | `*BulkCreateNode` (`use_copy=True` on PG) |
| On-demand (Dune, Nansen, EDGAR search) | Kaizen LLM agent tool call (MCP) | `*BulkUpsertNode` on result persist |

**[GAP / Fabric note]:** the skill-doc Fabric Engine (`db.source()` REST/File/Cloud/DB/Stream
adapters + polling + circuit breakers + webhooks + SSRF protection) would collapse the entire
"trigger" column into DataFlow config — `db.source("finnhub", RestSourceConfig(...))` with a
`poll_interval`, then `@db.product(...)` to materialize. **But Fabric is ABSENT in `1.2.0`
[VERIFIED]**. So under Option B (§1.1), the ingest-trigger layer is Core SDK + Kaizen as tabled
above; under Option A (pinned Fabric line), it becomes DataFlow-native and the trigger column
disappears. This is the single biggest A-vs-B delta for the ingestion subsystem — name it at
`/todos`.

### 5.3 Idempotent re-ingest via upsert (dedup)

Polling sources re-deliver overlapping windows; bulk-historical re-runs overlap. The dedup
primitive is `*BulkUpsertNode` (conflict column is `id`; each record MUST include `id`)
[VERIFIED node generated]. The `id` is a deterministic content hash of
`(instrument_id, valid_time, source)` so a re-poll of the same fact upserts in place rather than
duplicating — while a *revised* fact (different value, same logical key) gets a different
`transaction_time` and a NEW `id` → appended as a correction row (§3.3). [INFERENCE on the
content-hash `id` scheme; standard idempotent-ingest practice.]

---

## 6. Bulk Ingest

`02` §13 day-1 sources (exchange WebSocket, Dukascopy/TrueFX/Databento history) generate
high-volume writes; the brief mandates bulk for >100 records. [VERIFIED all four bulk nodes are
generated per model.]

- **`*BulkCreateNode`** — 10k+/sec; `batch_size` 1000–5000, `error_strategy="continue"`,
  `max_errors` set high for resilient ingest, `use_copy=True` for the PostgreSQL COPY fast path,
  `conflict_resolution="skip"`. The streaming/historical loaders use this. [SKILL-DOC params;
  node existence VERIFIED.]
- **`*BulkUpsertNode`** — the idempotent re-ingest primitive (§5.3). Each record needs `id`.
- **`*BulkUpdateNode`** — for corrections that are genuinely in-place (rare under append-only
  discipline; mostly used for late-arriving volume/flag fixes).
- Express has `bulk_create`/`bulk_delete` only [VERIFIED] — for `bulk_update`/`bulk_upsert`,
  use the generated nodes in a `WorkflowBuilder`, not Express.

### 6.1 ISO-string datetime auto-conversion

Bulk nodes auto-convert ISO-8601 strings to datetime [SKILL-DOC]. This matters because most
vendor feeds (EDGAR, FRED, exchange REST) emit ISO timestamps — they land in `valid_time` /
`transaction_time` without a manual parse step. Confirm against the pinned wheel.

### 6.2 Tier-1 → DataFlow throughput sanity

`02` §12.4's TIER-1 streaming ingest (millisecond–second) is the stress case. The architecture is
Core SDK streaming node → micro-batch buffer → `*BulkCreateNode`. The brief's "bulk for >100
records" + `batch_size` 1000–5000 means we batch ~1k ticks per write. **[GAP/RISK]:** at true
intraday crypto tick rates across multiple venues, even bulk DataFlow inserts may bottleneck;
`05` §1.1 (NautilusTrader) is the *backtesting/live-trading* engine and stores ticks at
nanosecond resolution in ITS OWN store. **[INFERENCE — load-bearing architectural seam]:**
DataFlow is the *canonical analytical/point-in-time store*; NautilusTrader's catalog is the
*simulation-hot store*. They are not the same store, and the seam (which writes flow to which,
and how they reconcile for the as-of read) is an OPEN architecture question for `/todos` — it is
NOT resolved by this mapping and MUST NOT be assumed resolved.

### 6.3 Scheduled rollups (bars → features)

Aggregating raw ticks/bars into derived feature tables (VWAP, realized-vol windows) is a scheduled
job. Two paths by version:

- **[SKILL-DOC]** Derived Models: `@db.derived_model(sources=["Bar"], refresh="scheduled", schedule="every 6h")`
  with a `compute(sources)` static method returning `list[dict]`. ABSENT in 1.2.0.
- **[VERIFIED-floor]** Core SDK scheduled workflow node → ConnectionManager window/agg SQL (or the
  kailash-ml FeatureStore.compute) → `*BulkUpsertNode` into a `Feature` model. This is the
  build-on-1.2.0 path and is the SAME ConnectionManager the FeatureStore already uses, so it does
  not add a new dependency.

---

## 7. Retention / Archival of Tick History

Tick history grows without bound; `02` §13 scaling tier adds institutional tick (Databento). The
brief and `dataflow-retention.md` describe `archive`/`delete`/`partition` policies declared in
`__dataflow__` and run via `db.retention.run()`.

**[SKILL-DOC, ABSENT in 1.2.0]** — `dataflow.features.retention` does not import; `hasattr(DataFlow,'retention')` → False.

**[VERIFIED-floor build path]:** a periodic Core SDK workflow that (a) `*BulkDeleteNode` with a
`{"transaction_time": {"$lt": cutoff}}` filter for hard delete of stale low-value ticks, or (b)
INSERT-into-archive-table + delete in one `TransactionManager` transaction for archive. PostgreSQL
range partitioning by `valid_time` month (the `partition` policy analogue) is a DDL concern done via
`ConnectionManager`/migration. Retention is NOT day-1 (personal scale doesn't hit the volume wall);
it is a scaling-tier action — but the bitemporal append-only design (§3.3) makes the table grow
fast, so retention MUST be planned before the institutional-tick tier, not after.

---

## 8. Field-Level Provenance

`05` §5.4 (claim-extraction audit) and the fund-path audit requirement (D4) want to know, per
datum, which vendor supplied it and when it became known. `dataflow-provenance-audit.md` describes
`Provenance[T]` (field-level source tracking with `SourceType`, `confidence`, `change_reason`) and
`db.audit.query()`.

**[SKILL-DOC, ABSENT in 1.2.0]** — `dataflow.core.provenance` does not import; `db.audit` absent.

**[VERIFIED-floor build path]:** explicit columns already present in the §3/§5 models —
`source: str` (vendor), `transaction_time: datetime` (when known), and optionally
`confidence: Decimal`. This covers the *data-provenance* need (which vendor, when) without the
`Provenance[T]` wrapper. The richer per-FIELD provenance + signed audit trail (vs. per-ROW) is a
fund-path requirement that maps more naturally onto **PACT** (governance/audit — see the
PACT mapping) than onto DataFlow's absent provenance module. **[INFERENCE — cross-framework seam]:**
recommend the immutable decision/trade audit trail live in PACT (D4's "immutable audit trail of
every agent decision and trade"), and DataFlow carry only data-source provenance columns. Confirm
the split at `/todos`; do not duplicate the audit trail across both.

---

## 9. Multi-Tenancy (Productize-Later)

D1 (LOCKED): personal-first execution, but "multi-tenancy-ready data model from the start." This is
where DataFlow is strongest and the version skew does NOT bite — multi-tenancy is [VERIFIED] in
1.2.0:

- `multi_tenant=True` ctor flag OR per-model `__dataflow__ = {"multi_tenant": True}` [VERIFIED flag
  + `FeatureFlag.MULTI_TENANT`]. Adds a `tenant_id` field.
- `dataflow.tenancy.QueryInterceptor` [VERIFIED importable] auto-injects tenant filtering at the
  SQL layer (the skill doc says 8 SQL execution points) — isolation is enforced below the
  application, so a strategy query CANNOT accidentally read another tenant's data.
- `TenantContextSwitch(db, tenant_id=...)` [VERIFIED importable] + `get_current_tenant_id()`
  [VERIFIED] — set tenant context once; all operations inside are scoped.
- `TenantSecurityManager` / `TenantIsolationError` [VERIFIED in `dataflow.tenancy`] — cross-tenant
  access raises, not silently leaks.

**The personal-first / productize-later payoff [INFERENCE]:** v1 runs single-tenant — the founder's
capital is one `tenant_id`. Because every model declares `multi_tenant=True` from day 1, the
productization step (SaaS, then fund managing N clients' capital) is a *configuration* change
(populate more tenant rows + wire `TenantContextSwitch` to the authenticated session), NOT a schema
migration. This is exactly the "do NOT cut platform corners just because v1 is single-user"
mandate (D1). The per-tenant universe definitions and per-portfolio capital accounting that `05`
§7.1 calls "first-class DataFlow concerns" are realized by the `tenant_id` partition. **[ACTION]:**
verify at `/implement` that `tenant_id` is auto-injected into the generated node schema (it did NOT
surface in `db._model_fields` at registration time in my 1.2.0 probe — likely injected at
DDL/migration time; confirm the column lands in the actual table, with a read-back test per
`testing.md` State Persistence Verification).

---

## 10. Caching & Read Scaling

- **Express model-scoped cache** [VERIFIED] — `db.express.warm_schema_cache()`,
  `clear_cache()`, `get_cache_stats()`, plus `cache_enabled`/`cache_ttl` ctor flags [VERIFIED in
  signature]. Good for hot reference data (the `Instrument` dimension, `UniverseMembership`) read
  repeatedly during a backtest. **CAUTION [INFERENCE — load-bearing]:** caching the bitemporal
  fact tables is DANGEROUS for point-in-time correctness — a cached row served past an `as_of`
  boundary reintroduces leakage. Cache ONLY the slowly-changing dimension tables (`Instrument`),
  NEVER the `as_of`-sensitive fact reads. The point-in-time read path (§3.2, ConnectionManager)
  MUST bypass the row cache.
- **Read replicas** — `FeatureFlag.READ_REPLICAS` [VERIFIED enum member]; `dataflow-read-replicas.md`
  describes a `read_url` write/read split [SKILL-DOC]. Backtests are read-heavy (replay years of
  ticks) — replicas let backtest reads not contend with live ingest writes. A scaling-tier action.

---

## 11. The One Place Raw SQL Is Sanctioned (and where it is BLOCKED)

To make the framework-first boundary unambiguous for `/implement`:

| Operation | Path | Compliant? |
|---|---|---|
| Single/few-record CRUD | `db.express.*` | YES — engine-first, ~23× |
| Bulk ingest (>100 rows) | `*BulkCreateNode` / `*BulkUpsertNode` | YES |
| Multi-step write workflows | `WorkflowBuilder` + generated nodes | YES |
| Grouped aggregates (COUNT/SUM/AVG GROUP BY, single table) | `dataflow.aggregation` `count_by`/`sum_by`/`aggregate` | YES [SKILL-DOC — verify present in 1.2.0] |
| **Point-in-time temporal read (window function)** | **`ConnectionManager` + one isolated `_market_sql.py`, `?`-parameterized** | YES — the documented exception, shared with kailash-ml FeatureStore |
| **Cross-asset / cross-table joins** | `ConnectionManager` (aggregation module explicitly "joins not supported") OR Core SDK workflow joining two `*ListNode` outputs | YES via ConnectionManager; per-table reads via nodes |
| Hand-rolled SQLAlchemy/Django ORM/psycopg in strategy code | — | **BLOCKED** (`zero-tolerance.md` Rule 4, `framework-first.md`) |
| f-string / concat SQL anywhere | — | **BLOCKED** (`security.md` Parameterized Queries) |

The discipline: raw SQL exists in EXACTLY ONE module (`_market_sql.py`), parameterized, identifier-
validated, shared with the FeatureStore so it never forks — every other DB touch is a DataFlow node
or Express call. This is the maximum-abstraction-layer posture `framework-first.md` mandates, with
the single sanctioned drop to ConnectionManager that DataFlow's own ML integration already blesses.

---

## 12. Testing Discipline for the Data Platform

Per `testing.md` (Tier 2/3 real infrastructure, NO mocking) and its **State Persistence
Verification** MUST (every write verified with a read-back — "DataFlow `UpdateNode` silently
ignores unknown parameter names; API returns success but zero bytes written"):

- The bitemporal write→read invariant is the #1 test: write a fact at `transaction_time=T1`, write
  a correction at `T2>T1`, then assert the `as_of=T1` read returns the ORIGINAL and the `as_of=T2`
  read returns the CORRECTION. This is the structural lookahead defense — it MUST have a Tier-2
  regression test against real PostgreSQL.
- Multi-tenancy isolation: write tenant A, read as tenant B, assert `TenantIsolationError` /
  empty — never a leak.
- Bulk idempotency: bulk-upsert the same batch twice, assert row count unchanged.
- Universe as-of: insert a token, delist it at `D`, assert it IS in the `as_of < D` universe and
  is NOT in the `as_of > D` universe (the survivorship-bias structural test, `05` §2.2).

---

## 13. Load-Bearing Findings & `/todos` Prerequisites

1. **[GAP, CRITICAL] Version skew (§1.1).** `dataflow==1.2.0` (installed) lacks Fabric Engine,
   Derived Models, Retention, Events, and Provenance — all of which the skill docs and the
   dataflow-specialist agent brief present as present. **Prerequisite:** pin the DataFlow version at
   `/todos`, re-run the import sweep against it, and delete whichever of Option A / Option B the
   pinned wheel refutes. Do NOT implement against the [SKILL-DOC] surfaces until pinned.
2. **[GAP, CRITICAL] Point-in-time read is not expressible in Express (§3.2).** The window-function
   temporal read MUST go through `ConnectionManager` + one isolated `?`-parameterized SQL module —
   the DataFlow-sanctioned path, shared with kailash-ml's FeatureStore. This is the keystone; it is
   NOT a framework-first violation.
3. **[GAP] Hot-store seam (§6.2).** DataFlow (canonical/analytical store) vs. NautilusTrader catalog
   (simulation-hot store) is an unresolved architecture seam — `/todos` must define which writes go
   where and how they reconcile for the as-of read. Not resolved here; MUST NOT be assumed.
4. **[ACTION] PK-named-`id` + `tenant_id` injection + composite index** all need `/implement`-time
   verification against the pinned wheel with read-back tests (§4.2, §4.3, §9). My 1.2.0 probe did
   not surface `tenant_id` in the registration-time field map — confirm it lands in the table.
5. **[INFERENCE/seam] Provenance/audit split (§8).** Recommend data-source provenance as DataFlow
   columns; immutable decision/trade audit trail on PACT — confirm at `/todos`, do not duplicate.
6. **[VERIFIED-strong] Multi-tenancy (§9)** is DataFlow's strongest fit for D1's productize-later
   mandate and needs no version gamble — `multi_tenant=True` + `QueryInterceptor` +
   `TenantContextSwitch` are all present in 1.2.0.

**Cross-mapping convergence:** this file and `02-ml-quant-layer.md` independently converge on
`ConnectionManager` + a single isolated SQL module as the point-in-time primitive (the FeatureStore
reads through it; the raw market/fundamental/news tables it reads ARE these DataFlow models). The
two mappings MUST share one `ConnectionManager` instance per process to avoid pool exhaustion.

---

*Mapping authored by the dataflow-data-platform researcher. Every [VERIFIED] claim was
import-checked against `dataflow==1.2.0` / `kailash==2.1.0` in this environment at authoring time;
every [SKILL-DOC] claim is flagged as NOT-present-in-the-installed-wheel and gated behind a pinned-
version re-verification at `/implement`. No phantom citation survives into the spec
(`spec-accuracy.md` MUST-1).*
