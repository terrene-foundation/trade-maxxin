# W6 — Phase-4 fund/RIA (Rung 4)  **[PHASE-2+] [PROVISIONAL]**

> **Wave taxonomy:** W6 is **designed-for, PROVISIONAL** — milestone-grained, value-anchored, NOT over-sharded.
> It re-shards at the **W5→W6 inter-wave gate** (after multi-tenant ENFORCE W5-01 is green). These are
> milestone units (compliance layer, retention warehouse, KYC/AML + LP portal + filings, enterprise auth) that
> re-shard into capacity-fit BUILD/WIRE todos at the gate. The v1 obligation for all of W6 is **non-foreclosure
> (flow-gap G7)**: the v1 audit schema + governance surfaces must NOT block these from landing later — and they
> do not (audit-by-default, 8-field anchors, tiered dispatcher, multi-tenant-ready schema were all built in W1).

## Sub-wave / gate note (F6)

W6 is one PROVISIONAL milestone-group; it declares no lettered sub-waves yet — it re-evaluates its invariant
budget + sharding at the **W5→W6 gate**. The gate that admits W6:

- **G(W5→W6)** = multi-tenant ENFORCE green (W5-01). Compliance/KYC/LP isolation all sit on tenant isolation.

Estimated re-shard budget at gate: harness-backed (DataFlow warehouse retention tests + PACT surveillance
verdicts + Nexus enterprise-auth round-trips fire live) → ≤30–50 invariants per re-sharded unit.

---

## W6 milestones

### [W6-01] [PHASE-2+] BUILD — In-line + post-trade trade surveillance (C-TESTABLE-4)
- **Spec:** `specs/09 §9`, `§1` (principle 4) · **Value-anchor:** surveillance embedded in execution (not bolted on post-trade) is the fund-path manipulation-detection requirement; the v1 obligation (G7) is only that the audit schema must not foreclose it — and the v1 in-line surveillance WIRE (W1-86, SHADOW) already proved the seam. This milestone flips it to ENFORCE + adds the post-trade sweep.
- **Invariants (~4):** (1) the ML layer computes detection scores, PACT enforces verdicts (no ML-in-PACT, no PACT-in-ML — the framework split holds); (2) a `wash_trade_score` above threshold → `blocked` BEFORE the execution adapter; (3) the blocking anchor is emitted before execution (blocks are audited, never silently dropped); (4) a `critical` observation routes to the Nexus N5 ObservationSink → HITL.
- **Depends on:** W1-80 (PACT AuditChain spine), W1-86 (in-line surveillance WIRE, SHADOW); cross-domain → L2 ML surveillance scorers (synthesizer wires the score producers).
- **Scope (milestone — re-shards at the W5→W6 gate):** Pre-trade in-line detection (spoofing/layering, momentum-ignition, wash, marking-the-close) flowing scores into `verify_action()` context (flip SHADOW→ENFORCE); a daily post-trade sweep workflow over the prior day's DataFlow trade population producing compliance anchors + critical-severity escalations. Re-shards into in-line-ENFORCE BUILD + post-trade-sweep BUILD at the gate.
- **Done when:** C-TESTABLE-4 (a)/(b)/(c) pass — an over-threshold wash score blocks the order, the blocking anchor is emitted before the adapter, and a critical observation emits a real N5 escalation (real ML score at the boundary, zero mock).

### [W6-02] [PHASE-2+] WIRE — 7-year DataFlow audit-warehouse retention backing the durable sinks
- **Spec:** `specs/09 §6.3`, `specs/08 §10.3` · **Value-anchor:** 7-year queryable retention (5-yr regulatory floor + 2-yr buffer) including SHADOW-mode records is the fund-enabler — the PACT chain is the live working set, DataFlow is the queryable long-horizon warehouse. The v1 `TieredAuditDispatcher` (W1-84) already routes by severity to durable sinks (SQLite stub for the warehouse half); this milestone replaces the stub with the real DataFlow warehouse.
- **Invariants (~3):** (1) the `blocked_sink` / `held_sink` are backed by DataFlow append-only tables (replaces the W1-84 SQLite stub); (2) archived data is query-accessible across the retention window (not write-once-read-never); (3) SHADOW-mode Rung-0/1 anchors are retained on the same schedule as live (regulatory retention includes SHADOW records).
- **Depends on:** W1-84 (TieredAuditDispatcher severity routing — this WIRE replaces its SQLite stub).
- **Scope (milestone — re-shards at the W5→W6 gate):** Back the durable / held / blocked sinks with DataFlow long-horizon append-only tables; verify query-accessibility across the retention window; zero mock left (real warehouse rows). Re-shards into a warehouse-schema BUILD + a retention-query TEST at the gate.
- **Done when:** a SHADOW-mode anchor and a live `blocked` anchor are both queryable from the DataFlow warehouse 7 years out (simulated-clock test); real data flows end-to-end (the W1-84 SQLite stub is fully replaced); zero mock.

### [W6-03] [PHASE-2+] BUILD — KYC/AML data architecture + investor-grade reporting + LP-portal subapp + filing-data
- **Spec:** `specs/09 §11.3`, `§11.4`, `§11.5`, `§12` · **Value-anchor:** the fund-path (Rung-4) compliance layer — KYC/AML, NAV/attribution/risk reporting, custody reconciliation, an LP portal, and Form 13H/PF/13F/SAR/MAS filing data. The v1 obligation (G7, P2+/Phase-4) is non-foreclosure; the multi-tenant-ready schema + PACT clearance compartments make this an additive layer, not a rework.
- **Invariants (~4):** (1) KYC/PII classified `SECRET`+ with a `kyc-investor` compartment (only compartment-holders read, every read anchored); (2) reports are generated programmatically from DataFlow + PACT (manual assembly BLOCKED); (3) a custody-reconciliation discrepancy → `critical` compliance anchor + N5; (4) the filing-data aggregations are supported by the existing audit/warehouse schema (no schema rework).
- **Depends on:** W1-80 (PACT AuditChain spine), W6-02 (7-year warehouse retention).
- **Scope (milestone — re-shards at the W5→W6 gate):** The §11.3 KYC/AML DataFlow schema, §11.4 programmatic NAV/attribution/risk/fee reports, §11.5 daily custody reconciliation, the LP-portal Nexus subapp, and the §12 filing-data aggregations. Designed multi-tenant-ready from the Phase-0 schema. Re-shards into KYC-schema BUILD + reporting BUILD + reconciliation BUILD + LP-portal-subapp BUILD at the gate.
- **Done when:** an investor onboarding row is `SECRET` / `kyc-investor`-gated with anchored reads; a NAV+attribution report is generated programmatically from source data (no manual assembly); a custody discrepancy triggers a critical anchor + N5; filing-data aggregations resolve against the existing schema.

### [W6-04] [PHASE-2+] GATE — Nexus enterprise auth + compartment-gated KYC reads
- **Spec:** `specs/09 §11.3`, `specs/03` · **Value-anchor:** the fund/RIA path needs enterprise-grade auth + the `kyc-investor` clearance compartment so investor PII reads are compartment-gated and anchored — the SECRET-tier access boundary the LP portal + KYC architecture sit behind. Built on the ONE Nexus auth boundary (extended, not replaced).
- **Invariants (~3):** (1) Nexus enterprise auth (still the single Nexus auth boundary — no raw auth surface); (2) every KYC/investor-PII read requires the `kyc-investor` compartment AND emits an anchored audit read-record; (3) a non-compartment-holder read is blocked + anchored.
- **Depends on:** W6-03 (KYC/AML + LP portal — the compartment gates its reads).
- **Scope (milestone — re-shards at the W5→W6 gate):** Wire Nexus enterprise auth + the `kyc-investor` clearance compartment so investor-PII reads are compartment-gated and anchored. Re-shards into an enterprise-auth WIRE + a compartment-gate TEST at the gate.
- **Done when:** an investor-PII read by a compartment-holder succeeds and emits an anchored read-record; a non-holder read is blocked and anchored; the auth path is the single Nexus boundary (no raw auth surface introduced).

---

**Cross-domain dependency note for the synthesizer:** W6 is GATED by W5-01 (multi-tenant ENFORCE) — compliance / KYC / LP isolation all sit on tenant isolation. W6-01 (surveillance) consumes L2 ML detection scorers and flips the v1 SHADOW seam (W1-86) to ENFORCE. W6-02 (retention) replaces the v1 `TieredAuditDispatcher` SQLite stub (W1-84) with the DataFlow warehouse. W6-03 (KYC/LP/filings) + W6-04 (enterprise auth) are additive on the v1 PACT clearance + multi-tenant-ready schema — the v1 non-foreclosure obligation (G7) is what made them landable without rework. None of W6 is v1 scope; all are [PHASE-2+] and re-shard at the W5→W6 gate.
