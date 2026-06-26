# specs/ — trade-maxxin Domain Truth Manifest

The single source of domain truth (WHAT the system is and does). Phases read THIS index,
select the relevant file(s), and read only those — never the whole directory.

**Authority chain:** `01-analysis/00-scoping.md` (locked vision D1–D4) +
`02-plans/00-decisions-ratified.md` (founder overrides D-RT1–4 + single-operator) → these specs.
Where a spec and the red-team report (`01-analysis/04-redteam/00-redteam-report.md`) differ, the
**ratified decisions win** (the report's headers note the overrides).

| File | Domain | Description |
|------|--------|-------------|
| `01-data-spine.md` | Data | Bitemporal point-in-time market-data store; the as-of read contract (no post-as_of leakage); multi-asset ingestion + source adapters. **Owns C8** (DataFlow = sole as-of source; Nautilus catalog write/replay-only). |
| `02-instrument-execution.md` | Execution | Unified `Instrument`/`OrderIntent`/`Fill`/`Position` model + per-asset-class adapters (crypto/FX/equities/ETFs); venues, order types, OMS reliability (idempotency, reconciliation). **Owns C6** venue-abstraction + capital caps. |
| `03-strategies.md` | Strategy | Taxonomy (3 horizons × 4 asset classes); classical signal layer (features, LightGBM, HMM regimes); the typed LLM↔classical handoff; the meta-allocator. |
| `04-agent-desk.md` | Agents | The LLM multi-agent desk (USP core): roster, RAG, episodic+semantic memory, debate→consensus, tool-use. **Owns the LLM-FIRST contract** (LLM reasons; no if/else routing; never calls an exchange directly). |
| `05-evolve-loop.md` | Evolution | The self-evolving loop (lead USP, D-RT2): hypothesis→forward-live-validate→promote, reflection, GT-Score, overfitting guards. **Owns C10** deep-memory evidence-tagging + audit. |
| `06a-validation-pipeline.md` | Validation | Leakage-free backtesting: walk-forward + purged CV, cost/slippage/survivorship modelling, PBO/DSR, the proven-edge gate. *(Pairs with 06b.)* |
| `06b-llm-leakage-control.md` | Validation | LLM hindsight-leakage control: point-in-time / frozen-knowledge eval, the post-cutoff + forward-live-paper rule (**D-RT1**), the random-cutoff CI gate. *(Pairs with 06a.)* |
| `07-risk-gate.md` | Risk | The deterministic sub-10ms fail-closed disposer; sizing (quarter-Kelly), VaR/CVaR, **stress-correlation pre-trade gate (D-RT3)**, crash-durable breaker state, kill + dead-man's switches (C6). |
| `08-autonomy-ladder.md` | Autonomy | The graduated ladder (paper→HITL→bounded→fund); **CI-aware, pre-committed, time-locked gates (C5)**; PACT envelopes; the LLM post-cutoff demotion invariant. |
| `09-governance-compliance.md` | Governance | Immutable audit trail, RBAC, trade surveillance, retention, investor reporting; **CFTC Reg-166.3 own-account minimums (C9)**; the fund/RIA/MAS path. |
| `10-product-value.md` | Product | The USP (**LLM-alpha + self-evolving, D-RT2**), AAA frame, investor personas, the platform/network model (designed-for, Phase-2+). |
| `11-kailash-architecture.md` | Architecture | Per-layer Kailash framework mapping; the phased build sequence; **the C3 import-verification GO/NO-GO gate + the canonical must-build ledger (§4.1) that `/todos` decomposes into waves.** |

## Reading guide

- **`/todos` starts here:** `11-kailash-architecture.md` (phased build sequence + must-build ledger
  §4.1) is the build authority; the **C3 import-verification sweep is the FIRST shard / GO-NO-GO gate**.
- **Safety-critical pair:** `01` + `06a`/`06b` + `07` are the leakage-and-risk spine — nothing reaches
  live capital without them. The canonical must-build accounting lives in `11 §4.1` (the two inline
  `[GAP]` markers in `01 §3` and `06a §5` defer to it; migrate them to `todos/` at first post-`/implement` edit).
- **USP pair:** `04` (desk) + `05` (evolve loop) carry the D-RT2 differentiator.
