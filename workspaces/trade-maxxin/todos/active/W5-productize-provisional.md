# W5 — Phase-3 productize / multi-tenant  **[PHASE-2+] [PROVISIONAL]**

> **Wave taxonomy:** W5 is **designed-for, PROVISIONAL** — milestone-grained, value-anchored, NOT over-sharded.
> It re-shards at the **W4→W5 inter-wave gate** (after the holistic redteam W4-22 is green). These are
> milestone units, not implementation shards; each re-shards into capacity-fit BUILD/WIRE todos at its gate.
> The v1 schema is already multi-tenant-ready (every `@db.model` carries `multi_tenant=True` from W0/W1), so W5
> is the ENFORCEMENT + per-persona-scoping + 5th-adapter milestone, not a schema migration.

## Sub-wave / gate note (F6)

W5 is one PROVISIONAL milestone-group. It does NOT declare lettered sub-waves yet — it re-evaluates its
invariant budget + sharding at the **W4→W5 gate**. The gate that admits W5:

- **G(W4→W5)** = holistic post-multi-wave redteam (W4-22) green across the union of merged W1–W4 PRs.
- **G(W5→W6)** = multi-tenant ENFORCE green (W5-01) — the gate that admits the W6 fund/RIA milestone-group.

Estimated re-shard budget at gate: harness-backed (DataFlow tenant-isolation tests + Nexus auth round-trips fire
live) → ≤30–50 invariants per re-sharded unit; per-persona UX render-scope config is a UI sub-wave → ≤10.

---

## W5 milestones

### [W5-01] [PHASE-2+] BUILD — DataFlow `multi_tenant` ENFORCE + TenantContextSwitch wiring
- **Spec:** `specs/01 §8` (multi-tenancy, schema-ready day one), `specs/02 §2` (models carry `multi_tenant=True`), `specs/09` (per-tenant audit isolation) · **Value-anchor:** Phase-3 productization — the per-tenant isolation that was schema-ready from day one (D1: "config not migration") is flipped to ENFORCE; this is what lets the desk serve more than the founder without a rebuild. The honest framing: the schema cost was paid in v1, so this milestone is enforcement + verification, not a data-model rewrite.
- **Invariants (~4):** (1) `TenantContextSwitch` + `QueryInterceptor` enforce row-scoping on every generated bulk/list node read+write; (2) the sanctioned `ConnectionManager`/`_market_sql.py` as-of read carries `tenant_id` in its predicate (ConnectionManager bypasses `QueryInterceptor`, so tenant scoping is the implementer's responsibility — the v1 keystone already stamps it); (3) a write-as-tenant-A / read-as-tenant-B returns `TenantIsolationError` / empty across BOTH the generated-node path AND the keystone path; (4) SHADOW-mode and live audit anchors are tenant-scoped (no cross-tenant audit leakage).
- **Depends on:** W4-22 (holistic redteam green — the W4→W5 gate); the v1 multi-tenant-ready schema (W0/W1 models).
- **Scope (milestone — re-shards at the W4→W5 gate):** Flip `multi_tenant` from schema-present to ENFORCE across the generated-node path + the keystone read path; verify isolation end-to-end incl. the ConnectionManager-bypass `tenant_id` path; tenant-scope the audit anchors. Re-shards into per-table BUILD + an isolation-regression TEST at the gate.
- **Done when:** a cross-tenant read is blocked on both the generated-node path and the keystone as-of path (real DataFlow, zero mock); audit anchors are tenant-scoped; the v1 single-operator path is unchanged (founder = one tenant); the multi-tenant ENFORCE regression is green (this is the G(W5→W6) gate).

### [W5-02] [PHASE-2+] BUILD — Nexus `saas_app` auth + per-persona UX isolation + render-scope config
- **Spec:** `specs/03` (personas), `specs/uiux §7` (all-modes data-driven by render-scope config; scoping itself NOT built in v1) · **Value-anchor:** Phase-3 — per-persona scoping is a CONFIG ADDITION because the v1 UI was built all-modes data-driven by a render-scope config (the founder sees every mode; a persona sees its scoped subset). This milestone adds the SaaS auth boundary + activates the render-scope config that v1 already reads from — not a UI rebuild.
- **Invariants (~3):** (1) Nexus `saas_app` auth replaces the single-operator JWT boundary with per-tenant/per-persona sessions (still the ONE Nexus auth boundary — no raw FastAPI/JWT); (2) per-persona UX isolation is driven entirely by the render-scope config the v1 SPA already consumes (no per-persona component forks); (3) a persona session renders only its authorized screens/modes — the founder all-modes path is one render-scope value among several.
- **Depends on:** W5-01 (multi_tenant ENFORCE — per-persona scoping requires tenant isolation underneath).
- **Scope (milestone — re-shards at the W4→W5 gate):** Wire Nexus `saas_app` per-persona auth + activate the render-scope config that gates which screens/modes a persona sees. Re-shards into an auth BUILD + per-persona render-scope WIRE (≤10 invariants UI sub-wave) at the gate.
- **Done when:** a per-persona session authenticates via the Nexus `saas_app` boundary and renders only its scoped screens/modes from the render-scope config (zero per-persona component fork); the founder all-modes render-scope is unchanged; no raw auth surface exists.

### [W5-03] [PHASE-2+] BUILD — Hyperliquid adapter (Phase-2 5th adapter, deferred from v1) **(F5)**
- **Spec:** `specs/02 §3.1` (FIVE adapters named: Crypto, Hyperliquid, FX, Equity, ETF), `§4` · **Value-anchor:** specs/02 §3.1 names five adapters; the v1 split (F5) is FOUR — Crypto/Bybit-testnet (W1), FX/OANDA-practice (W3), Equity/Alpaca (W3), ETF/Alpaca (W3). Hyperliquid is the deferred 5th (perp-DEX venue), pulled in at Phase-2 once the four-adapter abstraction is proven by the C6/C8 suites. Adding it is a config + adapter-implementation addition under the proven `AssetClassAdapter` ABC, not an abstraction change.
- **Invariants (~3):** (1) implements the SAME `AssetClassAdapter` ABC unchanged (zero router change to add it — the C6 abstraction proven across four v1 adapters holds for the fifth); (2) reuses the idempotent submission wrapper + the Nexus webhook receiver unchanged; (3) perp-DEX-specific mechanics (on-chain settlement, funding) are encapsulated inside the adapter, never leaked into router/strategy code.
- **Depends on:** W1-12 (AssetClassAdapter ABC + AdapterRegistry), W1-26 (idempotent submission wrapper); cross-domain → the four-adapter C6/C8 suites (W3-24/W3-25) green (proves the abstraction before the 5th plugs in).
- **Scope (milestone — re-shards at the W4→W5 gate):** Implement the Hyperliquid `AssetClassAdapter` (submit/cancel/status/positions/balance/calendar) + perp-DEX financing, plugged into the registry. Re-shards into an adapter BUILD + a live WIRE (vs Hyperliquid testnet) at the gate. **If the founder overrides F5 to pull Hyperliquid into v1, this milestone moves to W3a and the C6/C8 suites W3-24/W3-25 enumerate FIVE adapters.**
- **Done when:** a Hyperliquid order routes through the unchanged registry/router path; the idempotency wrapper + webhook receiver are reused with zero changes; perp-DEX mechanics stay inside the adapter; the C6 registry-swap parity property holds with the 5th adapter added.

---

**Cross-domain dependency note for the synthesizer:** W5 is GATED by W4-22 (holistic redteam) — no W5 milestone re-shards or merges before that gate is green. W5-01 (multi_tenant ENFORCE) is the foundation for W5-02 (per-persona scoping) and is itself the G(W5→W6) gate that admits the W6 fund/RIA milestone-group. W5-03 (Hyperliquid) reuses the v1 execution spine (ABC + idempotency wrapper + webhook receiver) unchanged and is GATED by the four-adapter C6/C8 suites proving the abstraction first; it is the sole F5-deferred adapter and moves to W3 only on an explicit founder override (see 00-WAVE-PLAN.md Founder-gate decision 2).
