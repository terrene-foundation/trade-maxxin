# 0009 — DECISION: /todos plan — 195 todos, value-ranked + wave-sequenced (AT APPROVAL GATE)

**Date:** 2026-06-26 · **Phase:** 02-todos · **Status:** awaiting founder structural-approval gate (not yet complete)

## What was produced

The full trade-maxxin project decomposed into **195 todos** across 8 files in `todos/active/`, value-ranked and
wave-sequenced. Built by a 9-domain-specialist workflow (foundation/C3, data-spine, execution, strategy,
agent-desk+evolve, validation+leakage, risk-gate, autonomy+governance, UI/UX) → assembler → per-wave file
writers → **two adversarial red-team passes**.

| File | Todos | Scope |
| ---- | ----- | ----- |
| `00-WAVE-PLAN.md` | (index) | wave taxonomy · wave-declaration (invariant counts) · coverage checklist · top-3 · founder-gate decisions |
| `W0-foundation.md` | 16 | forks → C3 GO/NO-GO → skeleton → design tokens (BLOCKING) |
| `W1-phase0-backend.md` | 89 | Phase-0 crypto-paper backend MVP (leakage-free spine + classical engine + 1 adapter + desk + gate SHADOW) |
| `W2-phase0-ui-narration.md` | 18 | Nexus HITL contract + web Decision Packet + Discuss + narration |
| `W3-multiasset-hitl.md` | 40 | Phase-1 multi-asset + HITL live (Rung 2) + Book/trust UI |
| `W4-evolve-autonomy.md` | 25 | Phase-2 evolve loop + bounded autonomy (Rung 3) + Evolve UI |
| `W5-productize-provisional.md` | 3 | Phase-3 multi-tenant [PROVISIONAL] |
| `W6-fund-provisional.md` | 4 | Phase-4 fund/RIA [PROVISIONAL] |

## Discipline applied

- **C3 import-sweep is the GO/NO-GO first shard** (W0-08/09); no W1+ todo merges before C3=GO.
- **Build/Wire separated** (every data-consuming/producing component has both); **capacity-budget sharded**
  (≤500 LOC / ≤5–10 invariants each); **framework-first + LLM-first** enforced.
- **Wave-loop declaration:** lettered sub-waves (W1a/b/c, W3a/b/c, W4a/b/c) are first-class wave-gate units with
  declared cumulative-invariant counts within bound-B; inter-wave G1–G5 gates fire at each boundary.

## Red-team fixes applied (two passes)

F1 build/wire splits (5 UI todos) · F2 C6+C8+ladder mega-test sharded into W3-24/25/26 (ladder walk Rung 0→2;
Rung 2→3 in W4) · F3 added C-EVO13 RL-fence (W4-14) + confirmed C-EVO12 action (W3-22) · F4 promoted the
propose/approve/MODIFY Nexus backend handler (W2-01) · F5 adapter reconciliation (4 v1, Hyperliquid Phase-2) ·
F6 wave-loop declaration · F7 macro-feeds as a ratifiable recommendation · F8 W0 fork-receipts before C3.
**Pass-2 residuals fixed:** added W4-04a (C-EVO11 population FDR/Bonferroni), W4-09a (C-EVO8 capital throttle),
W4-12a (drift-monitor → real-data WIRE); added numeric IDs to all W2/W3 headers (deps resolve); removed the
W2-06 forward-dep on the W3-12 ENFORCE switch (it needs `dispose()` in SHADOW); W1-87/88 W1a-exit-gate note.

## Two open founder-gate decisions (ratify/override)

1. **Macro/alt feeds timing** — RECOMMEND defer to W3 (Phase-0 is crypto-only, D-RT4; no Phase-0 macro consumer).
   OVERRIDE → W1a if the founder runs macro theses from day one.
2. **Adapter v1/Phase-2 split** — RECOMMEND v1 = 4 adapters (Crypto/Bybit, FX/OANDA, Equity+ETF/Alpaca);
   Hyperliquid → Phase-2. OVERRIDE → pull Hyperliquid into W3.

Coverage checklist (`00-WAVE-PLAN.md §3`) maps every specs/11 §4.1 must-build, C-constraint (C3/C5/C6/C8/C9/C10
+ C-EVO1/7/8/10/11/12/13), V1 flow-gap, and UI screen to ≥1 todo — none uncovered.

**Next:** founder ratifies the plan + the two decisions → `/todos` complete → `/implement` drains W0 first.
