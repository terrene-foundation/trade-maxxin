# 00 — trade-maxxin WAVE PLAN (master index)

**Project:** trade-maxxin — an 8-layer, AI-native multi-asset trading desk on the Kailash Python SDK.
**v1:** SINGLE-OPERATOR (the founder). **Near-term value:** Phase-0 crypto paper MVP first.
**This is the `/todos` artifact** — planning only. No code is written here; this is the sharded, spec-cited,
wave-tagged todo ledger the `/implement` phase executes against.

> **✅ APPROVED 2026-06-26** by jack@terrene.foundation (founder). Plan ratified; Decision 1 = OVERRIDE (macro
> feeds → W1a, no deferment); Decision 2 = RATIFIED as recommended (four-adapter v1, Hyperliquid Phase-2).
> `/todos` complete. Next phase: `/wrapup` (founder directive), then `/implement` drains W0 (C3 GO/NO-GO) first.

> **Build authority:** `specs/11-kailash-architecture.md` (§1 8-layer map · §2 C3 import-sweep · §3 phantom
> reconciliation · §4.1 must-build ledger · §5 C-constraints · §6 the 7 open forks · §7 the 5-phase sequence).
> Domain truth: `specs/_index.md`. V1 feature gaps: `03-user-flows/_flow-gaps-for-todos.md`. Ratified decisions:
> `02-plans/00-decisions-ratified.md`. UI/UX plan: `02-plans/01-uiux-design-build-plan.md`.

## Wave files

| File                           | Waves                                                                  | Status                     |
| ------------------------------ | ---------------------------------------------------------------------- | -------------------------- |
| `00-WAVE-PLAN.md` (this file)  | master index                                                           | —                          |
| (W0–W3 domain files)           | W0 Foundation · W1 backend MVP · W2 UI+narration · W3 multi-asset+HITL | **[V1] DETAILED**          |
| `W4-evolve-autonomy.md`        | W4 evolve loop + bounded autonomy (Rung 3) + UI Wave 5                 | **[V1] DETAILED**          |
| `W5-productize-provisional.md` | W5 productize / multi-tenant                                           | **[PHASE-2+] PROVISIONAL** |
| `W6-fund-provisional.md`       | W6 fund/RIA (Rung 4)                                                   | **[PHASE-2+] PROVISIONAL** |

---

## 1. Wave taxonomy (value-ranked)

W0–W4 = the founder's v1 (Phase 0–2), DETAILED + fully sharded. W5–W6 = designed-for, PROVISIONAL
(milestone-grained, re-shard at their inter-wave gate).

- **W0 — Foundation & GO/NO-GO (BLOCKING).** Resolve the 7 open forks (§6) → pin versions → the C3
  import-execution sweep (§2, runnable script, emits the [VERIFIED]/[REFUTED] receipt) → project skeleton →
  design-token file + anti-slop lint (UI Wave 0). **Nothing in W1+ starts until C3 = GO.**
- **W1 — Phase-0 backend MVP (crypto paper, Rung 0→1).** Leakage-free spine + classical engine + one crypto
  adapter + agent desk core + the gate in SHADOW. Riskiest + highest-value wave.
- **W2 — Phase-0 UI + narration / "discuss with me" layer (UI Wave 1+2).** Nexus HITL contract + web Decision
  Packet + Discuss channel + evidence drill-down + plain-language narration read-paths.
- **W3 — Phase-1 multi-asset + HITL live (Rung 2) + UI Wave 3–4.** FX(OANDA) + equities/ETF(Alpaca) adapters,
  meta-allocator + Black-Litterman, full HITL live loop, autonomy ladder Rung 2, unified Book + trust/governance UI.
- **W4 — Phase-2 evolve loop + bounded autonomy (Rung 3) + UI Wave 5.** Full L6 (Track-A LLM ideate→critique→
  backtest→memory + Track-B drift→retrain→shadow→promote), CPCV/DSR/PBO, capital throttle, Rung 3, Evolve UI.
- **W5 — Phase-3 productize / multi-tenant [PROVISIONAL].** DataFlow multi_tenant ENFORCE, Nexus saas_app auth,
  per-persona UX isolation + render-scope config.
- **W6 — Phase-4 fund/RIA (Rung 4) [PROVISIONAL].** Compliance layer, KYC/AML, in-line surveillance, LP portal,
  reporting/filings, Nexus enterprise auth.

---

## 2. Wave declaration (F6 — wave-loop.md MUST-1)

Each first-class sub-wave with cumulative load-bearing-invariant count, harness-backing, and bound check.
The numbered W0–W6 are the value-ranked milestone-groups; the lettered sub-waves are the wave-gate units.
Bound: harness-backed logic ≤30–50; UI sub-waves lacking a live eval harness ≤10 (split finer if over).

```
W0a (forks)             | inv≈18 (3+2+3+2+2+2+3)         | harness:n            | bound:≤30-50 (each fork independent, parallel) — within
W0b (C3 sweep)          | inv≈12 (6+6)                   | harness:y (runnable probe script) | bound:≤30-50 — within
W0c (skeleton + UI0)    | code-side inv≈8 / UI-side inv≈9 | harness:partial     | bound: code≤30-50 / UI≤10 (W0-11..15 inv≈9 ✓) — within
W1a (spine + handoff)   | inv≈40 (data-spine 27 + model 12 + handoff 8) | harness:y (live pytest loop) | bound:≤30-50 — within
W1b (engine + desk + bt)| inv≈48                         | harness:y (Tier-2 regression fires) | bound:≤30-50 — within
W1c (risk + audit)      | inv≈45                         | harness:y (<10ms bench + regression) | bound:≤30-50 — within
W2 (UI 1+2)             | inv≈9 per render-pair          | harness:n (render) / y (contract test) | bound:≤10 UI — split finer if any pair >10 ✓
W3a (adapters)          | inv≈30                         | harness:y (testnet/paper round-trips) | bound:≤30-50 — within
W3b (ladder)            | inv≈40                         | harness:y (integration suite) | bound:≤30-50 — within
W3c (Book + gov UI + suites) | UI≤10/pair · suites harness:y | harness:mixed | bound: UI≤10 / suite≤30-50 — within
W4a (Track-A)           | inv≈20                         | harness:y (fitness/critic eval) | bound:≤30-50 — within
W4b (Track-B + fences)  | inv≈35                         | harness:y (regression) | bound:≤30-50 — within
W4c (Evolve UI + redteam)| UI≤10/pair · redteam harness:y | harness:mixed | bound: UI≤10 / test≤30-50 — within
W5 [PROVISIONAL]        | re-shards at gate              | harness:tbd         | bound: re-evaluated at W4→W5 gate
W6 [PROVISIONAL]        | re-shards at gate              | harness:tbd         | bound: re-evaluated at W5→W6 gate
```

**Inter-wave G1–G5 gates (fire at each boundary before the next sub-wave launches):**

- **G(W0→W1) = C3 = GO receipt** (W0-08 + W0-09) — no W1+ todo merges before GO.
- **G(W1a→W1b)** = spine #1 test (W1-87) + C8 seam (W1-88) green.
- **G(W1→W2)** = dispose contract + audit anchor live.
- **G(W2→W3)** = LiveFeed latency receipt (W3-28).
- **G(W3→W4)** = ladder Rung-2 ENFORCE (W3-12) + C6/C8 suites green.
- **G(W4→W5)** = holistic redteam (W4-22) green across the union of merged W1–W4 PRs.
- **G(W5→W6)** = multi-tenant ENFORCE green (W5-01).

---

## 3. Coverage checklist

### specs/11 §4.1 must-build ledger

- C3 import-sweep script → **W0-08, W0-09** (+ domain slices W1-01, W1-16, W1-49, W1-62)
- Point-in-time keystone (`_market_sql.py` + ConnectionManager) → **W1-04, W1-06**
- Per-source normalization → **W1-07**
- Content-hash idempotent re-ingest → **W1-08**
- HMM regime node → **W1-21**
- Portfolio optimization (LARGEST) → **W3-06, W3-07**
- Sub-10ms risk gate → **W1-78, W1-85**
- NautilusTrader backtest node → **W1-52, W1-53**
- Outcome-embargo memory (highest-priority custom) → **W1-34, W1-35**
- GT-Score fitness → **W4-03**
- Performance-drift monitor → **W4-12**
- Monte Carlo robustness (§5 [GAP]) → **W4-11**

### C-constraints

- **C3** (import GO/NO-GO + crash-durable) → W0-08/09 (import); W1-75 (crash-durable breaker)
- **C5** (pre-committed gates) → W1-60, W3-13, W3-14, W3-26, W4-22
- **C6** (venue-abstraction / FTX-survivability) → W1-12, W1-29, W1-72, W3-24
- **C8** (DataFlow-only as-of source) → W0-07, W1-53, W1-65, W1-88, W3-25
- **C9** (own-account supervisory minimums) → W1-83, W3-26, W4-16
- **C10** (semantic-memory integrity) → W1-45, W1-46, W1-59
- **C-EVO1** (Track-A is headline) → W4-13 · **C-EVO12** (auto-derisk LADDER ACTION) → W3-22 (action) + W4-12 (detect) + W4-12a (real-data wire) · **C-EVO13** (RL-fence) → W4-14
- **C-EVO7** (regime-stratified promotion, ≥2-regime forward positivity) → W3-26, W4-15 · **C-EVO8** (new-strategy capital throttle) → W4-09a · **C-EVO10** (regime-conditioned OOS walk-forward) → W1-50, W3-27 · **C-EVO11** (population FDR/Bonferroni multiple-testing) → W4-04a

> **Sub-wave naming note:** the lettered sub-waves (W1a/b/c, W3a/b/c, W4a/b/c) are wave-gate **grouping tags** (the inter-wave-gate units); the numbered `W#-NN` are the todos. There is no "W3-22c" todo — the F2 C6/C8/ladder shard is **W3-24 (C6) / W3-25 (C8) / W3-26 (ladder Rung 0→2)**, and W3-22 is the C-EVO12 auto-derisk ladder action.

### V1 flow-gaps

- C3 import-sweep runnable script → W0-08
- Classical-signal data-warmup/seed → W0-16, W1-09, W1-18
- Macro/alt feeds (G6) → W1-89 (W1a [V1], founder-ratified into Phase-0) + W3-10 (feature family)
- User direction-preference injection → W1-15, W4-01
- Conversational multi-turn discuss contract → W1-42, W2-08, W2-09
- Testnet-aware fill polling + visible progress → W1-30
- OANDA-practice pending account state → W3-02
- Plain-language Shapley-DCLR translation → W2-13
- Plain-language risk attributions → W1-22, W2-13
- Plain-dollar max-loss-if-venue-fails → W2-15
- Visual P&L peak-to-breach timeline → W2-16
- Kill switch reachable from mobile/minimal → W2-17, W3-38
- Thesis-journal + AI-memory surface → W1-45 (data), W4-19/20 (surface)
- Multi-model A/B shadow-mode → W2-14
- Expedited PostMortem timing → W4-06
- Explicit envelope-widening ceremony → W3-16, W3-37
- OQS display granularity (rolling-30) → W3-18
- C5 drawdown inter-rung persistence → W3-20
- Natural-language audit query → W1-81 (fields), W3-34/35 (B5 surface)
- AI-hypothesis scoreboard (G5) → W4-19, W4-20
- First-run onboarding (07-7) → W2-12

### UI screens

S1 Decision Queue → W2-07 · S2 Decision Packet/Discuss → W2-04/05/08 · S3 Unified Book → W3-30/31 ·
S4 Autonomy → W3-36/37 · S5 Audit → W3-34/35 · S6 Evolve → W4-19/20 · S7 Outcome Review → W4-17/18 ·
S8 Onboarding → W2-12 · S9 KILL → W3-38/39 · B4 Evidence drill-down → W2-10/11 · B7 Risk banner → W3-32/33.

### Flags

None uncovered. `W1-50ext` (CPCV doc-store extension for RAG filter, W1-58 dep) and `W1-81relay` (webhook
receiver reused for OANDA, W3-02 dep) are intra-todo extensions, not separate todos — synthesizer notes them as
wiring edges. The F1 BUILD/WIRE pairs (W3-29a/b, W3-30a/b, W3-31a/b, W4-15a/b, W4-16a/b) land as the renumbered
render-only + 'zero mock' pairs in the W3/W4 files (W4-17/18 + W4-19/20 here).

---

## 4. Top-3 forest-vs-trees (what the founder is actually buying, value-ranked)

1. **The leakage-free point-in-time spine is the whole moat.** W1's bitemporal store + the `_market_sql.py`
   keystone + the C8 hot-store seam + the outcome-embargo memory are the riskiest, highest-value work: if the
   spine leaks, every downstream thesis, backtest, and "proven" rung is an artifact (D-RT1). The single most
   important test in the project is the bitemporal write→read invariant (W1-87). Everything else is downstream
   of this being correct. **This is why W1 is the riskiest wave and C8 (W1-88) gates capital.**

2. **"Discuss with me" + honesty-rendered-as-structure is the cross-cutting v1 theme.** Nearly every persona
   happy-moment depends on W2: the founder interrogating a proposal like a sharp analyst (Discuss channel), the
   Decision Packet making `price_target` literally unrenderable and a bare REJECT a type error, and the
   plain-language narration of leakage/risk/drawdown. The USP (D-RT2: LLM-alpha + self-evolving) is only worth
   anything if the founder can _trust and interrogate_ it — which is a UI + narration property, not just a
   backend one.

3. **The autonomy ladder + signed gates are what let the founder walk away.** Single-operator means the founder
   is owner + approver + beneficiary with no second operator to escalate to — so the structural guarantees
   (LLM-observes-but-cannot-mutate the envelope, signed time-locked gate manifests, the dead-man's-switch, the
   quarter-Kelly + venue-native-stop + stress-correlation-cap D-RT3 triad, and the immutable PACT audit chain
   from day one) are what convert "a clever bot" into "a fund-grade desk I can leave running." The ladder
   (W3) + the evolve loop's HITL-always promotion gate (W4-09) are the path to autonomy _without_ the leakage
   or self-promotion failure modes.

---

## 5. Founder-gate decisions (surface at the /todos approval gate)

Two ratify/override items. Per `communication.md` these are framed as ratifiable recommendations with the
trade-off named, not bare questions.

### Decision 1 — Macro/alt feeds timing (F7) — ✅ RATIFIED 2026-06-26: **OVERRIDE → W1a (no deferment)**

Founder overrode the recommendation: **macro/alt feeds ship in W1a (Phase-0), not deferred to W3.** W1-89 is now a
`[V1]` W1a BUILD; W3-10 (cross-asset/macro feature family) consumes the W1a feed. The founder runs macro/position
theses from day one. (Original recommendation was to defer to W3; founder's "no deferment" supersedes it.)

### Decision 2 — Adapter v1/Phase-2 split (F5) — ✅ RATIFIED 2026-06-26: **as recommended (four-adapter v1)**

**v1 = FOUR adapters:** Crypto/Bybit-testnet (W1-24), FX/OANDA-practice (W3-01), Equity/Alpaca (W3-03),
ETF/Alpaca (W3-05). **Hyperliquid = Phase-2, deferred to W5 (W5-03).** The C6/C8 suites (W3-24/W3-25) enumerate
exactly these four v1 adapters. Founder approved as recommended.

### Approval-gate questions (communication.md)

- Does this cover everything described in the brief? (The coverage checklist §3 maps every must-build-ledger
  item, C-constraint, V1 flow-gap, and UI screen to ≥1 todo — none uncovered.)
- Is anything here that you didn't ask for or don't want? (W5/W6 are PROVISIONAL [PHASE-2+] — designed-for, not
  built in v1; they re-shard only at their inter-wave gate.)
- Is anything missing that you expected to see? (The two founder-gate decisions above are the only open
  envelope choices; everything else is ratified or spec-grounded.)
