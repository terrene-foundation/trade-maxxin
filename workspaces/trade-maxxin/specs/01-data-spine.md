# Data Spine — Point-in-Time Store & Ingestion

**Domain:** the bitemporal point-in-time market-data store and its ingestion pipelines — the
leakage-free spine the entire USP rests on. Every as-of decision-time read in the system resolves
here. **Authority:** `01-analysis/00-scoping.md` (LOCKED D1–D4) + `02-plans/00-decisions-ratified.md`
(D-RT1..4, C-constraints). **Substrate:** Kailash DataFlow (canonical store) + Core SDK (ingest
orchestration) + `ConnectionManager` (the one sanctioned raw-SQL seam).

This spec describes WHAT the data spine is and does. It is the single source of domain truth for
point-in-time storage, the as-of read contract, the bitemporal schema, ingestion, caching, and the
hot-store seam. Sibling specs own the asset-class engines, ML/quant layer, backtesting harness,
governance, and execution; this spec owns the data layer they all read from.

---

## 1. The As-Of Read Contract (THE load-bearing invariant)

The single most important property of the entire desk. Stated as a hard contract, not a guideline:

> **For any read parameterized by a decision-time `as_of` timestamp, the result MUST NOT contain
> any row whose effective knowledge-time is after `as_of`.** No fact we did not yet know at `as_of`
> is ever visible to a read taken at `as_of`.

"Effective knowledge-time" = `transaction_time` (§2). A read at `as_of` returns, per logical key, the
latest row satisfying BOTH `valid_time <= as_of` AND `transaction_time <= as_of`. This excludes:

1. **Future facts** — `valid_time > as_of` (the event has not happened yet).
2. **Retroactively-revised facts** — a restatement / vendor correction / late-arriving adjustment
   whose `transaction_time > as_of`, even though its `valid_time <= as_of`. The read at `as_of` sees
   the ORIGINAL value we held then, never the later correction.

These two exclusions are the structural defense against the four classical lookahead vectors
(`01-research/05` §2.1) AND against LLM-hindsight leakage Vector 2/3 (`05` §5.3) — the news/document
RAG temporal filter (§5.3 of this spec) IS this same contract applied to the document store.

**Error taxonomy for the read path:**

| Condition | Behavior |
| --- | --- |
| `as_of` is `None` / not supplied on a decision-time read | RAISE `AsOfRequiredError` — a decision-time read with no `as_of` is BLOCKED; there is no "latest" default. |
| `as_of` in the future (`> now()`) | RAISE `AsOfInFutureError` — naming `as_of` and `now()`; a future as-of is a caller bug, never silently clamped. |
| No row satisfies the predicate for a key | return empty for that key (a genuine "we knew nothing then") — NOT an error, NOT a fallback to the nearest row. |
| Read served from cache on an as-of-sensitive table | BLOCKED at the type level — see §6; the as-of read path bypasses the row cache. |

A read that silently drops `as_of`, clamps a future `as_of`, or falls back to the nearest-available
row is the leakage failure mode this contract exists to prevent. All three are BLOCKED.

---

## 2. Bitemporal Schema

Two timestamp axes on EVERY historical fact table (`01-research/02` §12.3, `05` §2.1):

- **`valid_time: datetime`** — when the fact was true in the world (bar close time, earnings release
  date, fiscal-period end, on-chain metric block time, news wire-publish time).
- **`transaction_time: datetime`** — when WE learned it (ingestion / wire-receipt time, including
  processing latency). This is the knowledge boundary the as-of contract keys on. Also called
  `as_of_time` in the research; this spec standardizes on `transaction_time`.

**Append-only discipline (binding).** A correction / restatement is NEVER an in-place update. It is a
NEW row with the same logical key, a later `transaction_time`, and a new `id`. Nothing is ever
overwritten. This is what makes "what did we know at `as_of`?" reconstructible — the knowledge
timeline is the full row history per key. `soft_delete` (DataFlow `FeatureFlag.SOFT_DELETE`)
complements this for logical deletes; a hard in-place mutation of a fact row is BLOCKED.

**Engine-timestamp separation (DataFlow gotcha DF-104, `02-framework-mapping/03` §4.2).** DataFlow
auto-manages `created_at`/`updated_at` and auto-strips manual sets. Therefore `valid_time` and
`transaction_time` MUST be distinct USER columns — they MUST NOT overload `created_at`/`updated_at`.
Conflating them lets the engine silently fight the bitemporal write.

**Canonical fact-table shape** (per `01-research/02` §12.2, `03` §3.1/§4.1):

```python
@db.model
class Fundamental:                  # representative bitemporal fact table
    id: str                         # DataFlow PK MUST be named exactly `id` (gotcha)
    instrument_id: str              # canonical key (§4); separate indexed column, NOT the PK
    metric: str                     # "eps_q", "revenue", "mvrv", ...
    value: Decimal                  # Decimal ALWAYS for price/currency/precision — never float
    valid_time: datetime            # when true in the world
    transaction_time: datetime      # when we learned it (knowledge boundary)
    source: str                     # vendor provenance (§7): "EDGAR", "finnhub", "tiingo"
    __dataflow__ = {"multi_tenant": True}   # productize-later isolation (§8)
```

Per-domain fact tables sharing this bitemporal shape: `Bar` (OHLCV; `ts_event` = bar CLOSE time,
never open — `05` §2.1), `Tick`, `OnChainMetric`, `NewsItem` (text store; `published_at` = valid,
`transaction_time` = embargo-able receipt), `Funding` (perp funding), `XbrlFact` (equity
fundamentals), `EconomicEvent` (calendar). Every one carries `valid_time` + `transaction_time` +
`source` + `instrument_id` + `id`.

**Indexing the hot path (`03` §4.3).** The dominant read is the point-in-time window keyed on
`(instrument_id, valid_time, transaction_time)`; bar scans key on `(instrument_id, ts_event)`. The
composite index on the bitemporal key MUST exist — without it the point-in-time read table-scans and
the backtest is unusably slow at tick scale. Create via `ConnectionManager.create_index` or a
migration; whether `__dataflow__` index declarations auto-create it is an `/implement`-time
verification (the gotcha is real on `1.2.0`). PostgreSQL is mandatory for production; SQLite is the
dev tier only.

---

## 3. The Point-in-Time Read Seam — Sanctioned Raw SQL (C8-adjacent keystone)

**[GAP — keystone must-build].** DataFlow's Express API and generated `*ListNode` filters are
key/value + Mongo-style operators (`$gt`, `$lt`, `$in`). The as-of read needs a WINDOW FUNCTION
(`ROW_NUMBER() OVER (PARTITION BY ... ORDER BY valid_time DESC, transaction_time DESC)` filtered to
rank 1), which Express CANNOT express (`03` §3.2; corroborated by the kailash-ml `FeatureStore`,
which reads through `ConnectionManager` for exactly this reason). On the installed
`dataflow==1.2.0` wheel there is no point-in-time surface — this read is the keystone the data spine
must build.

**Sanctioned exception (framework-first compliant).** `framework-first.md` + `zero-tolerance.md`
Rule 4 BLOCK raw SQL that DUPLICATES framework functionality. The window-function temporal read is
the documented exception — DataFlow's own ML integration ships this SQL through
`kailash.db.connection.ConnectionManager` ([VERIFIED] importable, `kailash==2.1.0`). The data spine
adopts the identical pattern. This is NOT a raw-SQL violation; hand-rolled SQLAlchemy / Django ORM /
psycopg in strategy code IS (BLOCKED).

**The discipline (binding, all four conditions):**

1. **One module only.** ALL raw temporal SQL lives in EXACTLY ONE auditable module
   (`_market_sql.py`). The audit surface is one file. SQL anywhere else is BLOCKED.
2. **Parameterized always.** `?` placeholders only (ConnectionManager translates per dialect — `$1`
   Postgres, `%s` MySQL). f-string / string-concat SQL is BLOCKED (`security.md` Parameterized
   Queries — injection + bypass).
3. **Identifier-validated.** Table/column identifiers interpolated into SQL MUST validate against
   `[a-zA-Z_][a-zA-Z0-9_]*` before use.
4. **Shared instance.** ONE `ConnectionManager` per process, shared across DataFlow, the FeatureStore,
   and the ModelRegistry — to avoid pool exhaustion (`03` §1.2/§13).

```python
# _market_sql.py — the ONLY place raw temporal SQL exists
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

**Write/read split (binding).** The sanctioned bypass is READ-ONLY and TEMPORAL-ONLY. ALL writes
(ingest, correction-appends) go through DataFlow's generated bulk nodes (§5) so validation,
multi-tenancy interception, and audit fire. Only the as-of window read uses `ConnectionManager`.

---

## 4. Multi-Asset Canonical Schema

D2 demands "strong separation between asset-class engines under ONE seamless UX" via a common
abstraction with per-class adapters. The data layer realizes this as: ONE instrument dimension +
shared fact-row shapes keyed on `instrument_id`, with asset-class-specific ADAPTER tables for the
class-unique facts (`01-research/11` §6, `03` §4).

**Canonical instrument key.** `instrument_id` is the join key in every table. Format per the
asset-class-engines spec (`11` §6.2): `asset_class::symbol@venue` (e.g. `CRYPTO::BTC-USDT-PERP@BYBIT`,
`FX::EUR/USD@OANDA`, `ETF::IBIT@NASDAQ`). The data spine stores this as an indexed `instrument_id`
column; the DataFlow PK remains the separate `id` field. **All ingest normalizes to `instrument_id`
BEFORE storage — no raw exchange-specific symbols (`BTCUSD` vs `BTC-USDT` vs `XBT/USD`) ever land in
the persistent layer** (`02` §12.2). Normalization is a first-class ingest-node responsibility.

**Separation strategy:** shared `Bar`/`Tick` row shape keyed by `instrument_id` gives the seamless UX
(a crypto bar and an equity bar are the same row → one query path); `asset_class` on `Instrument` +
adapter tables (`Funding` for perps, `XbrlFact` for equity fundamentals, `NavPremium` for ETFs) give
the strong separation. The common abstraction is the row shape; the adapters are EXTRA tables, never
divergent `Bar` variants. DataFlow is "not an ORM" — cross-asset joins are application-level
(`ConnectionManager` or a Core SDK workflow), never DB foreign keys.

---

## 5. Ingestion Architecture

Four pipeline types (`01-research/02` §12.1), each with a different ingest TRIGGER (upstream of
DataFlow, in Core SDK or Kaizen) writing to the SAME DataFlow canonical store. The store is the
post-normalization target; raw-symbol → `instrument_id` mapping happens in the ingest node before the
write.

| Pipeline type | Sources | Trigger (upstream of DataFlow) | DataFlow write |
| --- | --- | --- | --- |
| **Streaming** (ms–s) | crypto/FX exchange WS, equities SIP, news WS | Core SDK streaming node (persistent WS) | `*BulkCreateNode` micro-batches (~1k ticks/write) |
| **Polling** (1min–1day) | EDGAR, FRED, GDELT, RSS, calendars | Core SDK scheduled workflow node | `*BulkUpsertNode` (idempotent re-poll) |
| **Bulk-historical** (one-time + periodic) | Dukascopy, TrueFX, Databento history | Core SDK batch download node | `*BulkCreateNode` (`use_copy=True` on PG) |
| **On-demand** (query-triggered) | Dune, Nansen (pay-per-call), EDGAR search | Kaizen LLM agent tool call (MCP) | `*BulkUpsertNode` on result persist |

**Bulk node contracts** ([VERIFIED] all four generated per model on `1.2.0`):

- `*BulkCreateNode` — high-volume ingest; `batch_size` 1000–5000, `error_strategy="continue"`,
  `max_errors` high, `use_copy=True` for the PG COPY fast path, `conflict_resolution="skip"`.
- `*BulkUpsertNode` — the idempotent re-ingest primitive; conflict column is `id`, each record MUST
  include `id`.
- `*BulkUpdateNode` — in-place corrections (RARE under append-only; mostly late volume/flag fixes).
- Express has `bulk_create`/`bulk_delete` only; for `bulk_update`/`bulk_upsert` use the generated
  nodes in a `WorkflowBuilder`, NOT Express.

**Idempotent re-ingest (dedup).** `id` is a deterministic content hash of
`(instrument_id, valid_time, source)`. A re-poll of the SAME fact upserts in place (same `id`); a
REVISED fact (different value, same logical key) gets a different `transaction_time` and a NEW `id` →
appended as a correction row (§2). This is the structural dedup-vs-correction discriminator.

**Scheduled rollups (bars → features).** Aggregating ticks/bars into derived feature tables (VWAP,
realized-vol windows) is a scheduled Core SDK workflow → `ConnectionManager` window/agg SQL (or the
kailash-ml `FeatureStore.compute`) → `*BulkUpsertNode` into a `Feature` model. (DataFlow Derived
Models are absent in `1.2.0` — see C3 §9.) Uses the SAME shared `ConnectionManager`.

### 5.1 News/Document RAG Temporal Filter (the leakage seam for the LLM layer)

The `NewsItem.transaction_time` column IS the LLM-hindsight-leakage defense (`05` §5.3 Vector 2/3,
§5.4 step 3). During historical simulation, the Kaizen RAG pipeline retrieves ONLY documents whose
`transaction_time < current_sim_date`. **This filter runs against the DataFlow column,
programmatically, at the retrieval layer — NEVER as an instruction to the LLM** (LLMs cannot
self-police temporal validity; prompt-based temporal guidance cuts leakage only 25–30%). The as-of
contract (§1) applied to the document store IS this filter; the same store, the same invariant.

---

## 6. Caching

- **Express model-scoped cache** ([VERIFIED] `warm_schema_cache`/`clear_cache`/`get_cache_stats` +
  `cache_enabled`/`cache_ttl` ctor flags) — for hot SLOWLY-CHANGING dimension reads only: the
  `Instrument` dimension and `UniverseMembership`.
- **BINDING SAFETY RULE — never cache as-of-sensitive fact reads.** Caching a bitemporal fact table
  is DANGEROUS for point-in-time correctness: a cached row served PAST an `as_of` boundary
  reintroduces leakage — the exact failure the §1 contract exists to prevent. The point-in-time read
  path (§3, `ConnectionManager`) MUST bypass the row cache. Cache ONLY dimension tables that do not
  participate in an as-of decision read. This is the §1 contract's caching corollary; violating it is
  a leakage bug, not a performance choice.
- **Read replicas** (`FeatureFlag.READ_REPLICAS`, write/read `read_url` split) — backtests are
  read-heavy (replay years of ticks); replicas let backtest reads not contend with live ingest
  writes. Scaling-tier action; the replica read MUST still honor the as-of contract (replicas serve
  committed rows, so the bitemporal predicate holds unchanged).

---

## 7. Provenance & Survivorship-Free Universe

**Field/row provenance (data-source).** Every fact row carries `source: str` (vendor) and
`transaction_time` (when known); optionally `confidence: Decimal`. This covers the data-provenance
need (which vendor, when) on the `1.2.0` floor. DataFlow's richer `Provenance[T]` module is absent in
`1.2.0` (C3 §9). The IMMUTABLE decision/trade audit trail (D4 fund-path) lives in PACT, NOT
duplicated here — the data spine carries data-source provenance columns only; the cross-framework
split is owned by the governance spec. This evidence-tagging of stored facts is the data-layer half
of C10 (deep-memory beliefs evidence-tagged): every belief-input datum is `source`+`transaction_time`
attributable.

**Survivorship-free universe (`05` §2.2 — crypto ~58% dead tokens; equities point-in-time index
constituents).** A membership table with validity intervals:

```python
@db.model
class UniverseMembership:
    id: str
    instrument_id: str
    listed_at: datetime           # first tradable date
    delisted_at: datetime = None  # None = still listed; set on delist by APPENDING a new row
    index_name: str = ""          # "SP500", "crypto-top100"
    __dataflow__ = {"multi_tenant": True}
```

The as-of universe = rows where `listed_at <= as_of AND (delisted_at IS NULL OR delisted_at > as_of)`.
At personal scale this is a generated `*ListNode` with `$lte`/`$gt` operators (no window function);
confirm the `delisted_at IS NULL` OR-branch is expressible in the ListNode DSL at `/implement` — if
not, it drops to the `ConnectionManager` path (small, bounded fallback). The universe filter is the
SAME as-of discipline applied to instrument lifecycle: a delisted token IS visible to a read
`as_of < delisted_at` and INVISIBLE `as_of > delisted_at`.

---

## 8. Multi-Tenancy (Productize-Later)

D1: personal-first execution, multi-tenancy-ready model from the start. DataFlow's strongest fit and
[VERIFIED] in `1.2.0` (no version gamble):

- `multi_tenant=True` ctor flag OR per-model `__dataflow__ = {"multi_tenant": True}` — adds a
  `tenant_id` field.
- `dataflow.tenancy.QueryInterceptor` auto-injects tenant filtering at the SQL layer (isolation below
  the application — a strategy query CANNOT accidentally read another tenant's data).
- `TenantContextSwitch(db, tenant_id=...)` + `get_current_tenant_id()` — set context once, all ops
  inside are scoped.
- `TenantSecurityManager` / `TenantIsolationError` — cross-tenant access RAISES, never silently leaks.

**Payoff:** v1 runs single-tenant (founder's capital = one `tenant_id`). Because every model declares
`multi_tenant=True` from day 1, productization (SaaS → fund managing N clients) is a CONFIGURATION
change (populate tenant rows + wire `TenantContextSwitch` to the authenticated session), NOT a schema
migration. The tenant-isolation seam interacts with the as-of contract: the as-of read in
`_market_sql.py` (§3) MUST carry `tenant_id` in its predicate — a `ConnectionManager` raw read does
NOT pass through `QueryInterceptor`, so tenant scoping on the bypass path is the implementer's
responsibility (an `/implement`-time invariant, tested per §10).

---

## 9. C3 — Framework Import-Verification Sweep (NAMED + TESTABLE, GO/NO-GO first shard)

**C3 is the GO/NO-GO first shard before ANY data-platform implementation.** The installed
`dataflow==1.2.0` wheel and the `.claude/skills/02-dataflow/` doc set describe DIFFERENT release lines
(`03` §1.1). Five headline capabilities the skill docs present as present are **ABSENT in 1.2.0**
([VERIFIED] via import at framework-mapping authoring time):

| Capability | Skill-doc symbol | `1.2.0`? | Consequence for the data spine |
| --- | --- | --- | --- |
| Data Fabric Engine | `db.source()`, `@db.product()`, `db.start()` | **ABSENT** | ingest-trigger layer is Core SDK + Kaizen (§5), not DataFlow-native |
| Derived Models | `@db.derived_model` | **ABSENT** | rollups are Core SDK scheduled workflow + bulk upsert (§5) |
| Retention engine | `db.retention` | **ABSENT** | retention is a periodic bulk-delete/archive workflow (§9.1) |
| Write events / EventBus | `db.event_bus`, `db.on_model_change` | **ABSENT** | use Core SDK EventBus directly |
| Provenance[T] / audit query | `dataflow.core.provenance`, `db.audit` | **ABSENT** | provenance is explicit `source`/`transaction_time` columns (§7) |

**The keystone must-build:** the point-in-time window read (§3) is NOT in `1.2.0` AT ALL — Express
cannot express it. It MUST be built via `ConnectionManager`. This is the single highest-priority
data-spine deliverable.

**C3 GATE (binding, first shard):** before any other data-spine work, the orchestrator MUST (1) pin
the DataFlow version target, (2) re-run the import sweep against the pinned wheel
(`python -c "import dataflow; ..."` for each symbol above), (3) delete whichever build path the pinned
version refutes (Option A = pin a Fabric-capable line → ingest/rollups/retention/provenance become
framework-provided; Option B = build on `1.2.0` → the five absent capabilities are must-build on Core
SDK). **No implementation proceeds against a `[SKILL-DOC]` surface until pinned and import-verified**
(`spec-accuracy.md` MUST-1 — no citation that fails `import` against the pinned wheel survives). The
sweep is a `pytest --collect`-style executable check, GO/NO-GO, recorded in the workspace journal as
the first shard's gate.

### 9.1 Retention / Archival (scaling-tier, planned before the institutional-tick tier)

Tick history grows without bound; the bitemporal append-only design (§2) makes it grow FAST. DataFlow
retention is absent in `1.2.0`; the build path is a periodic Core SDK workflow: `*BulkDeleteNode` with
a `{"transaction_time": {"$lt": cutoff}}` filter for hard delete of stale low-value ticks, OR
INSERT-into-archive-table + delete in one `TransactionManager` transaction for archive. PG range
partitioning by `valid_time` month is a DDL concern via `ConnectionManager`/migration. NOT day-1, but
MUST be planned BEFORE the institutional-tick (Databento) tier. **Retention MUST NOT delete a row
whose `transaction_time` falls inside any still-replayable backtest window** — deleting a fact a
backtest's `as_of` can reach silently re-introduces survivorship gaps; the cutoff is bounded by the
oldest active backtest `as_of`, not by wall-clock age alone.

---

## 10. C8 — The Hot-Store Seam (NAMED + TESTABLE)

**C8 is binding and MUST be resolved before Phase-0 capital.** Two stores exist, and they are NOT the
same store (`03` §6.2, §13 finding 3; `05` §1.1; `11` §8):

- **DataFlow canonical store** — the bitemporal point-in-time analytical store. THE authority for
  every as-of decision-time read (§1).
- **NautilusTrader catalog** — the simulation-hot store. Nanosecond-resolution ticks for
  backtesting/live-replay; its own `ts_event`/`ts_init` event clock.

**C8 CONTRACT (binding, both clauses):**

1. **DataFlow canonical is the ONLY source for any as-of decision-time read.** Every read that informs
   a trade/strategy/sizing/risk decision at a simulated or live `as_of` resolves through the
   `_market_sql.py` point-in-time path (§3) against DataFlow. No decision read resolves against the
   NautilusTrader catalog.
2. **The NautilusTrader catalog is WRITE/REPLAY-ONLY.** It receives tick writes for simulation and is
   replayed by the backtest/live engine through Nautilus's own `ts_init`-ordered clock. It is NEVER
   queried as an as-of decision source. Its `ts_init` future-guard is the SIMULATION-layer leakage
   defense; the DataFlow as-of contract is the DATA-layer leakage defense; both hold, neither
   substitutes for the other.

**Why the seam matters:** at true intraday crypto tick rates across multiple venues, even bulk
DataFlow inserts may bottleneck — so the hot tick path flows to the Nautilus catalog for simulation
fidelity, while the canonical bitemporal facts (the as-of authority) live in DataFlow. Conflating the
two — letting a decision read hit the hot store, or letting the catalog become an as-of source —
silently bypasses the §1 contract.

**C8 TIER-2 TEST CONTRACT (the structural proof the seam holds — `/redteam` MUST verify code matches):**

```python
@pytest.mark.regression   # Tier 2, real PostgreSQL + real Nautilus catalog, NO mocking
def test_c8_hot_store_cannot_leak_into_asof_read():
    # 1. Write a canonical fact to DataFlow at transaction_time = T1.
    # 2. Plant a LATER-transaction-time fact (T2 > T1) ONLY in the NautilusTrader hot store
    #    (write/replay store) — NOT in the DataFlow canonical store.
    # 3. Take the as-of decision-time read at as_of = T1 through _market_sql.py (the §3 path).
    # 4. ASSERT the read returns the T1 fact and CANNOT see the planted T2 fact —
    #    the hot store is structurally invisible to the as-of decision read.
```

This is the C8 structural test: plant a later-transaction-time fact in the hot store, assert the as-of
read cannot see it. Paired with the §1 bitemporal write→read test below, it proves both that
corrections are time-honored AND that the hot store is not an as-of source.

---

## 11. Testing Discipline (Tier 2/3, real infra, NO mocking)

Per `testing.md` (Tier 2/3 real PostgreSQL, every write verified with a read-back) and
`probe-driven-verification.md` (structural assertions keep exit-code/AST/byte checks). The data spine's
mandatory regression suite:

1. **Bitemporal write→read invariant (#1 test, the §1 contract).** Write a fact at
   `transaction_time=T1`; write a CORRECTION at `T2 > T1`; assert the `as_of=T1` read returns the
   ORIGINAL and the `as_of=T2` read returns the CORRECTION. The structural lookahead defense.
2. **C8 hot-store isolation** (§10 test contract) — plant a later-transaction-time fact in the
   Nautilus catalog; assert the DataFlow as-of read cannot see it.
3. **Multi-tenancy isolation** — write as tenant A, read as tenant B → `TenantIsolationError` / empty,
   never a leak. Includes the `ConnectionManager`-bypass path carrying `tenant_id` (§8).
4. **Bulk idempotency** — bulk-upsert the same batch twice; assert row count unchanged.
5. **Universe as-of (survivorship)** — insert a token, delist at `D`; assert it IS in the `as_of < D`
   universe and is NOT in the `as_of > D` universe.
6. **As-of error taxonomy** (§1) — `as_of=None` → `AsOfRequiredError`; future `as_of` →
   `AsOfInFutureError`; empty-for-key returns empty (not nearest-row).
7. **No-cache-on-fact-reads** (§6) — assert the as-of read path does not consult the row cache (a
   correction written after a cache-warm is visible to the next as-of read past its `transaction_time`).

State-persistence verification is mandatory throughout: DataFlow `UpdateNode` silently ignores unknown
parameter names (success returned, zero bytes written) — every write is verified with a read-back.

---

## 12. Cross-Spec Seams (owned elsewhere — referenced, not restated)

- **C6 (counterparty/key-API SPOF + dead-man's-switch)** — the data spine's relevance: per-source
  adapter FAILOVER. Each ingest pipeline (§5) MUST have a tested failover (alternate vendor / cached
  last-good / explicit gap-marker row), so a single data-vendor outage does not silently produce a
  stale or empty as-of read. The dead-man's-switch / execution-SPOF surface is owned by the execution
  + risk specs; this spec owns only the ingest-side failover contract. **A data-vendor failure MUST
  surface as an explicit gap (an empty as-of read per §1), NEVER a silently-stale forward-fill** — a
  forward-filled stale row is a leakage/over-confidence bug.
- **C9 (own-account autonomy → CFTC Reg-166.3 minimums)** — the data spine's relevance: the bitemporal
  store IS the immutable record-keeping substrate the recordkeeping minimums require; the audit-trail
  semantics are owned by the governance/PACT spec.
- **C10 (deep-memory beliefs evidence-tagged + scheduled audit)** — the data-layer half is the
  `source`+`transaction_time` evidence-tagging of every stored fact (§7); the belief-store + scheduled
  audit are owned by the LLM/memory spec.
- **ML/quant FeatureStore** — reads through the SAME `ConnectionManager` + `_market_sql.py` (§3); the
  raw market/fundamental/news tables it reads ARE these DataFlow models. Owned by the ML/quant spec;
  the shared `ConnectionManager` instance (§3 condition 4) is the binding seam.

---

## Recommended sub-split (if this file later exceeds ~300 lines)

Split candidates, each self-contained: `01a-asof-contract-and-bitemporal-schema.md` (§§1–3),
`01b-ingestion-and-caching.md` (§§5–6), `01c-hot-store-seam-C8.md` (§10) — keeping the as-of read
contract + bitemporal schema + ConnectionManager keystone together as the load-bearing core.
