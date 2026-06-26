# W0 — Foundation & GO/NO-GO (BLOCKING)

**Wave status:** `[V1]` — the founder's Phase-0 prerequisite. NOTHING in W1+ starts until C3 = GO.

## First-class sub-waves (F6 wave-loop declaration)

W0 is one value-ranked milestone-group decomposed into three first-class wave-gate sub-waves. Each lettered sub-wave carries a cumulative load-bearing-invariant count in its header and a stated inter-wave G-gate that fires at its boundary before the next sub-wave launches.

| Sub-wave | Scope | Cumulative load-bearing invariants | Harness-backed? | Bound | Status |
| -------- | ----- | ---------------------------------- | --------------- | ----- | ------ |
| **W0a** | Fork resolution (7 GATEs, parallel-eligible) | ≈18 (3+2+3+2+2+2+3 — each fork independent) | no | ≤30–50 (parallel, each independent) — within | within |
| **W0b** | C3 import-execution sweep + AST doc-fence sweep | ≈12 (6 symbol-probe + 6 doc-fence) | yes (runnable probe script) | ≤30–50 — within | within |
| **W0c** | Project skeleton + UI Wave 0 | ≈17 (code-side 8, UI-side 9) | partial | code ≤30–50 / UI ≤10 — UI side (W0-11..15) inv≈9 ✓ within ≤10 | within |

**Inter-wave gates:**
- **G(W0a→W0b)** — all 7 fork GATEs have landed a durable fork-resolution receipt (journal entry + pinned version) per F8; C3 cannot run until every fork pins a version.
- **G(W0b→W0c)** — the C3 sweep emits a `[VERIFIED]`/`[REFUTED]` receipt and the verdict is **GO** (every load-bearing "use-as-is" symbol imports + resolves + signature-matches). A NO-GO re-baselines the must-build ledger and re-runs to GO before W0c.
- **G(W0→W1) = C3 = GO receipt** — W0-08 + W0-09 green. **No W1+ todo across any domain is mergeable before this receipt shows GO** (F8). This is the single inter-wave gate the synthesizer treats as the implicit dependency of every W1+ todo; it is NOT duplicated per-todo.

**Cross-domain hand-forwards (synthesizer must wire):** three W0a fork GATEs hand named contracts forward — Fork 3 → the locked Black-Litterman view-payload contract (W1/W3 risk-gate + meta-allocator BUILD todos); Fork 7 (C8) → the as-of-read-resolves-only-against-DataFlow grep-test (W1 data-spine + every `/redteam` round); Fork 6 → the provenance(DataFlow)/audit(PACT AuditChain) split (W1 governance + W3/W4 audit todos). The W0c skeleton's pinned `pyproject.toml` is the single pin source all domains reference — no domain re-pins.

---

## W0a — Fork resolution (§6 items 1–7; each a decide+pin GATE, parallel-eligible)

### [W0-01] [V1] GATE — Fork 1: pin DataFlow version target (Fabric-line vs verified 1.2.0)
- **Spec:** `specs/11 §6 item 1` (DataFlow version fork), `§3` (DataFlow Fabric/Derived/Retention/Events/Provenance ABSENT in 1.2.0), `§4.2` (multi-tenancy VERIFIED in 1.2.0) · **Value-anchor:** Resolves the single largest must-build-vs-use-as-is swing — whether Fabric/Events/Provenance are framework-provided or 5 net-new Core-SDK builds; the founder's Phase-0 timeline depends on which.
- **Invariants (3):** (1) the chosen version is pinned in `pyproject.toml`, never floated; (2) the decision is made against a LIVE `pip index`/changelog probe, NOT the skill-doc assumption; (3) the refuted option-branch is DELETED from the spec same-shard (no split-state framing per `spec-accuracy.md` Rule 2).
- **Depends on:** none (W0 first pass)
- **Scope:** Run `pip index versions dataflow` (live), inspect the changelog for any Fabric-capable line; if a stable Fabric line exists, pin Option A and reclassify the 5 capabilities as framework-provided; else pin verified `1.2.0` (Option B — the §6 recommendation default) and mark the 5 absent capabilities must-build on Core SDK. Record the chosen pin + the refuted-branch deletion.
- **Done when:** `pyproject.toml` carries an exact `dataflow==X.Y.Z` pin; a journal line records the live-probe result + which option was refuted; spec §3/§6 amended to drop the dead branch.

### [W0-02] [V1] GATE — Fork 2: install `kaizen-agents` alongside `kailash-kaizen`
- **Spec:** `specs/11 §6 item 2` (kaizen-agents fork), `§3` (`Pipeline` lives in `kaizen_agents.patterns.pipeline`, not `kaizen.orchestration`), `§4.2` (`Delegate`/`GovernedSupervisor` are `[PKG: kaizen-agents]`) · **Value-anchor:** The desk's autonomous tool loop + budget governance (`Delegate`/`GovernedSupervisor`) is framework-provided only if this installs — without it the desk hand-rolls the agent loop, the exact framework-first anti-pattern the founder's USP (LLM-alpha) must avoid.
- **Invariants (2):** (1) decision recorded as YES per the §6 recommendation unless the live probe refutes the package's existence; (2) if YES, `kaizen-agents` is added to `pyproject.toml` as a second pinned wheel.
- **Depends on:** none (W0 first pass)
- **Scope:** Confirm `kaizen-agents` resolves on the index; pin it alongside `kailash-kaizen`. The con (two packages to version-pin) is accepted per §6. Record the decision + pin.
- **Done when:** `pyproject.toml` carries pinned `kailash-kaizen==X.Y.Z` AND `kaizen-agents==X.Y.Z`; journal records the YES decision with rationale.

### [W0-03] [V1] GATE — Fork 3: portfolio-opt build-vs-extend (desk node v1) + lock BL view payload
- **Spec:** `specs/11 §6 item 3` (portfolio-opt fork), `§4.1` (Portfolio optimization = LARGEST single must-build; PyPortfolioOpt/Riskfolio-Lib wrap, polars-native boundary, Black-Litterman view payload locked early) · **Value-anchor:** Locks the LLM→classical handoff shape (the typed Black-Litterman view payload) that must stay stable across node→upstream-engine graduation — the founder's meta-allocator (D-RT3 quarter-Kelly + stress-correlation cap) is built on it.
- **Invariants (3):** (1) decision = Option A (desk-local `PortfolioOptimizationNode` v1 now, `kailash_ml.portfolio.*` upstream later) per §6 recommendation; (2) the Black-Litterman view payload contract (typed JSON, DataFlow→portfolio node) is NAMED as a locked early-artifact; (3) the `interop.py` polars-boundary discipline is recorded as the review burden Option A carries.
- **Depends on:** none (W0 first pass)
- **Scope:** Record the build-vs-extend decision (A now, B as productization follow-up). Name the view-payload as a W1-locked contract. Do NOT build the node here — this todo only decides+records; the BUILD todo lives in W1 (`07-risk-gate.md` / `03-strategies.md`).
- **Done when:** journal records Option A + the named view-payload contract + the polars-boundary review obligation; a W1 BUILD-todo reference exists for the node itself.

### [W0-04] [V1] GATE — Fork 4: regime-engine lifecycle (Core-SDK RegimeNode v1)
- **Spec:** `specs/11 §6 item 4` (regime-engine fork), `§4.1` (HMM regime node — `hmmlearn` NOT in kailash-ml allowlist; Core-SDK `RegimeNode` v1 → `kailash_ml.regime.*` upstream; `ruptures`/River siblings MED) · **Value-anchor:** The classical regime signal feeds both the intraday strategies and the LLM session-level regime read; deciding node-v1-now ships the founder's Phase-0 signal fast vs delaying for upstream registry lifecycle.
- **Invariants (2):** (1) decision = Core-SDK `RegimeNode` v1 now (manual proven-edge-gate wiring), upstream later, per §6 recommendation; (2) `hmmlearn` is confirmed BLOCKED as a bare desk import — wrapped only under the node or the `kailash_ml.` allowlist prefix.
- **Depends on:** none (W0 first pass)
- **Scope:** Record the node-v1 decision + the allowlist-prefix constraint. The BUILD todo for the node lives in W1 (`03-strategies.md` / `02-instrument-execution.md` regime layer).
- **Done when:** journal records the node-v1 decision + the `hmmlearn`-via-allowlist constraint; a W1 BUILD-todo reference exists.

### [W0-05] [V1] GATE — Fork 5: Nexus event-broadcast fan-out probe (ws vs SSE fallback)
- **Spec:** `specs/11 §6 item 5` (event-broadcast maturity fork), `§4.2` (Nexus event-broadcast = verify-at-build; SSE/polling fallback over `app.get_events()`) · **Value-anchor:** The founder's live-P&L + approval-queue UX (W2/W3) depends on push fan-out; confirming it at C3 (handler code is identical either way, low redesign risk) is the #1 thing to de-risk before the UI waves rely on it.
- **Invariants (2):** (1) the websocket fan-out is verified by a Tier-2 probe (ws client + DataFlow write + assert receipt within a latency budget), NOT assumed; (2) if the build only logs, the SSE/polling-over-`get_events()` fallback path is recorded as the decision.
- **Depends on:** W0-01 (DataFlow pin — the probe writes to a DataFlow table); Fork 2 not required
- **Scope:** This fork's verification is folded into the C3 sweep's Tier-2 probe surface; this GATE todo records the decision criterion + the fallback path so the C3 script knows what to assert. The actual probe runs inside the C3 sweep todo (W0-08).
- **Done when:** journal records the fan-out-vs-fallback decision criterion; the C3 sweep todo's probe list includes the websocket-fan-out assertion.

### [W0-06] [V1] GATE — Fork 6: provenance(DataFlow)/audit(PACT AuditChain) split
- **Spec:** `specs/11 §6 item 6` (provenance/audit split fork), `§4.2` (PACT `AuditChain` SHA-256 tamper-evident), `specs/01` (provenance), `specs/09` (audit) · **Value-anchor:** Prevents duplicating the audit surface — data-source provenance and immutable decision/trade audit are two distinct stores; the founder's fund-grade-from-day-one audit trail (Phase-4 readiness) depends on the split being clean, not doubled.
- **Invariants (2):** (1) decision = data-source provenance as DataFlow columns; immutable decision/trade audit on PACT `AuditChain`; (2) confirmed NO duplication between the two.
- **Depends on:** W0-01 (DataFlow pin); C3 PACT install (the AuditChain surface is `[SKILL-DOC]` until C3 probes it)
- **Scope:** Record the provenance-vs-audit split decision. The PACT `AuditChain` half is provisional until C3 confirms the surface imports; flag that dependency.
- **Done when:** journal records the split + the no-duplication confirmation; the dependency on C3's PACT probe is noted.

### [W0-07] [V1] GATE — Fork 7: C8 hot-store seam write-routing + reconciliation
- **Spec:** `specs/11 §6 item 7` (C8 hot-store seam fork), `§5 C8` (DataFlow canonical = ONLY as-of source; Nautilus catalog write/replay-only), `specs/01` (owns C8) · **Value-anchor:** This is the leakage-spine keystone decision — if any as-of decision-time read resolves against the Nautilus nanosecond catalog instead of DataFlow canonical, the point-in-time spine leaks and everything downstream is an artifact (the founder's #1 Tier-2-tested invariant).
- **Invariants (3):** (1) any as-of decision-time read resolves ONLY against DataFlow canonical (via `_market_sql.py`/`ConnectionManager`), NEVER the Nautilus catalog; (2) which writes flow to DataFlow vs the Nautilus catalog is decided + recorded; (3) how the two reconcile for the as-of read is specified.
- **Depends on:** W0-01 (DataFlow pin)
- **Scope:** Decide the write-routing (canonical store vs simulation-hot catalog) and the reconciliation rule for the as-of read. This binds C8; the grep-able test (as-of read path resolves only against `_market_sql.py`/ConnectionManager over DataFlow tables) is recorded for `/redteam`.
- **Done when:** journal + `specs/01-data-spine.md` record the write-routing decision + reconciliation rule; the C8 grep-test assertion is named for `/redteam`.

---

## W0b — The C3 GO/NO-GO sweep (the GATE that blocks all of W1+)

### [W0-08] [V1] GATE — C3 import-execution sweep — symbol/signature probe **[FIRST SHARD — GO/NO-GO]**
- **Spec:** `specs/11 §2` (the sweep procedure §2.1 steps 1–6 + §2.2 GO/NO-GO criteria), `§3` (phantom reconciliation), `§4` (ledger re-baseline); flow-gap "[V1] C3 import-sweep as a runnable script" · **Value-anchor:** The founder's explicit flow-gap demand — the framework-verification GO/NO-GO must be an ACTUAL runnable first-Phase-0 deliverable, not prose; nothing in W1+ is real until this proves the pinned wheels import clean.
- **Invariants (6):** (1) versions pinned (all 7 forks resolved) BEFORE the script runs; (2) `pip install` includes the two NOT-installed-at-analysis wheels: `kailash-ml[all]` + `kailash-pact`; (3) every `[DOCUMENTED]`/`[SKILL-DOC]` symbol in §4.2 import-probes clean AND its signature matches the spec citation; (4) the 5 phantom citations (§3) each resolve against NO surface, AND each named real replacement DOES resolve; (5) every refuted `[SKILL-DOC]` capability is moved framework-provided→must-build in §4 AND the spec amended SAME-SHARD (`specs-authority.md` Rule 5); (6) an errored/empty probe is ZERO evidence, never a pass (`evidence-first-claims.md` MUST-3).
- **Depends on:** ALL 7 fork GATEs W0-01..W0-07 (versions must be pinned first)
- **Scope:** A runnable Python script that (a) reads pinned wheels from `pyproject.toml`, (b) `pip install`s them incl. `kailash-ml[all]`+`kailash-pact`, (c) import-probes every §4.2 symbol + confirms Core-SDK string node-names resolve in the registry + probes engine-method signatures, (d) asserts each §3 phantom resolves against nothing + each replacement resolves, (e) emits the `[VERIFIED]`/`[REFUTED]` verdict table. The per-domain probe slices (W1-01 data-spine, W1-16 strategy, W1-49 validation, W1-62 risk) contribute their symbols into THIS single sweep script — they are not separate sweeps. The AST doc-fence sweep is split into the sibling W0-09 to keep this shard within budget.
- **Done when:** the script runs and emits a durable receipt (journal entry + commit SHA) listing every probed symbol with `[VERIFIED]`/`[REFUTED]`; GO ⟺ every load-bearing "use-as-is" symbol imports+resolves+signature-matches; any NO-GO re-classifies the capability must-build, amends ledger+spec same-shard, then re-runs to GO. **No W1+ todo merges before this receipt shows GO.**

### [W0-09] [V1] GATE — C3 AST doc-fence sweep over all spec/doc code fences
- **Spec:** `specs/11 §2.1` (the doc-fence step of the sweep), `spec-accuracy.md §7` (`tools/check_doc_api_examples.py`-style: import/method-existence/ctor-kwarg/method-kwarg/cross-fence verification) · **Value-anchor:** Every code fence in the specs is a claim about the framework surface; an unverified fence is a phantom API waiting to mislead the founder's first W1 build — the doc-fence sweep verifies every fence resolves against the pinned wheels.
- **Invariants (6):** (1) every spec/doc code fence is parsed (`ast.parse()`), not regex-scanned; (2) each import in a fence resolves on the pinned wheel; (3) each method call in a fence resolves to a real method (existence); (4) each constructor kwarg in a fence matches the real ctor signature; (5) each method kwarg matches the real method signature; (6) an errored/empty fence-probe is ZERO evidence, never a pass (`evidence-first-claims.md` MUST-3) — the fence is marked UNKNOWN and the sweep does not reach GO.
- **Depends on:** W0-08 (the symbol/signature probe must establish the import surface first)
- **Scope:** The AST doc-fence sweep as the second half of the C3 GO/NO-GO: walk every spec/doc code fence, `ast.parse()` it, and verify import/method-existence/ctor-kwarg/method-kwarg/cross-fence against the pinned wheels. Emit per-fence verdicts into the same C3 receipt. ~500 LOC of load-bearing probe logic combined with W0-08; this sibling keeps the doc-fence half within budget.
- **Done when:** every spec/doc code fence carries a `[VERIFIED]`/`[REFUTED]`/UNKNOWN verdict in the C3 receipt; GO requires zero REFUTED fences on a load-bearing surface; any REFUTED fence amends the spec same-shard then re-runs; the combined W0-08+W0-09 receipt verdict is the **C3 = GO** gate for all of W1+.

---

## W0c — Project skeleton + env wiring + UI Wave 0

### [W0-10] [V1] INFRA — Project skeleton: src/ 8-layer + apps/web Vite + pyproject pins + .env
- **Spec:** `specs/11 §1` (8-layer src layout owner map), `02-plans/01-uiux-design-build-plan.md §D1` (Vite SPA), `env-models.md` (.env single source of truth) · **Value-anchor:** The structural ground every later wave builds on; the founder's "fund-grade architecture from day one" (D1) requires the src/ layout + multi-tenant-ready skeleton present at Phase 0 even though v1 is single-user.
- **Invariants (4):** (1) `pyproject.toml` carries ALL pinned wheels from the 7 forks (single source of pins); (2) `.env` is the ONLY source of API keys + model names — no hardcoded model strings (`env-models.md`); (3) `apps/web` is a Vite SPA scaffold per ratified D1 (dark-only, lightweight-charts, TanStack deferred to UI waves); (4) src/ layout mirrors the 8-layer ownership map (L1–L8 module homes).
- **Depends on:** W0-08 (C3 = GO — the pinned wheels must verify before the skeleton commits them). The structure-only portion is INDEPENDENT and MAY scaffold in parallel with C3; the pin-finalization portion depends on C3 = GO.
- **Scope:** Create `src/` with the 8-layer module skeleton, `apps/web` Vite scaffold (per D1), `pyproject.toml` with pinned wheels + dev extras, `.env` wiring loaded by root `conftest.py`. No business logic — structure + config only. This is boilerplate (scales ~5× further than load-bearing logic) so the full skeleton fits one todo.
- **Done when:** `src/` + `apps/web` exist with the layered layout; `pyproject.toml` installs clean in a fresh venv; `.env`/`.env.example` carry every key the C3 wheels need; root `conftest.py` auto-loads `.env`; `npm install && npm run dev` boots the empty Vite SPA.

### [W0-11] [V1] INFRA — Vite/React19/TS-strict/Tailwind-v4 SPA scaffold under apps/web
- **Spec:** `01-uiux §2.1` (Vite SPA, D1), `§2.2` (TS strict, Tailwind v4), `§2.3` (Radix + shadcn-as-source), `§2.5` (TanStack Query), `specs/11 §1` (apps/web layout) · **Value-anchor:** D1 RATIFIED — one auth boundary, one backend, a static SPA the Nexus origin serves; the founder's daily-use instrument boots fast with no second server runtime.
- **Invariants (4):** (1) TS strict, zero `any`; (2) route-level code-split (Audit/Evolve/charting lazy); (3) served same-origin as Nexus API/ws; (4) no Next.js/SSR runtime.
- **Depends on:** W0-10 (the apps/web directory must exist in the skeleton)
- **Scope:** Scaffold `apps/web/` with Vite + React 19 + TS-strict + Tailwind v4 + TanStack Router/Query + Radix primitives + shadcn copied-as-source (delete default `rounded-2xl`/`shadow` on paste). Wire `.env` for the Nexus origin URL. No business components yet.
- **Done when:** `npm run build` exits 0; TS strict passes with zero `any`; an empty app-shell route renders served from the Nexus origin; lazy-route splitting verified in the bundle.

### [W0-12] [V1] BUILD — Design-token file (tokens.json + Tailwind @theme) semantic-only
- **Spec:** `01-uiux §1.1` (ink ramp + semantic colors), `§1.2` (type scale), `§1.3` (spacing/density), `§1.6` (elevation/icons), `§1.7` ([V1] token set), `§5.3A` · **Value-anchor:** D4 anti-slop — color carries exactly one meaning (risk/conviction/direction/verdict/warning); the chrome recedes so the decision is what the eye lands on (founder's stated density-as-feature need).
- **Invariants (6):** (1) `ink.*` 12-step ramp is the ONLY chrome color; (2) semantic tokens = risk-5state/dir/verdict/conviction/warn/accent only; (3) no gradient/`shadow-lg`/`rounded-2xl`/decorative-accent token exists; (4) empty conviction pip pinned `ink.400`; (5) exactly one shadow value (elev.2); (6) theme-keyed + density-tier-keyed so light/per-persona are config additions (not built).
- **Depends on:** W0-11 (apps/web scaffold must exist)
- **Scope:** Author `tokens.json` + Tailwind v4 `@theme` encoding the full §1.1–1.7 [V1] set: ink ramp, risk-breaker 5-state, dir/verdict/conviction/warn, single `accent.primary`, the neutral `ink.300` attribution rule, two type families (Inter configured + forced `tnum`; IBM Plex Mono), modular type scale, 4px spacing, 3-level elevation, 4 motion moments.
- **Done when:** every token resolves; a greyscale render of a sample swatch set loses zero load-bearing distinction (label+shape present); no banned token (gradient/shadow-lg/rounded-2xl/brand-purple) exists in the theme config.

### [W0-13] [V1] GATE — Anti-slop lint rule (ban hexes/gradient/shadow-lg/rounded-Nxl) CI
- **Spec:** `01-uiux §2.2` (lint enforcement), `§5.3A` (design-time defense), `§4.7` (anti-slop guard) · **Value-anchor:** D4 — "the mitigation only works if the lint is mechanical, not aspirational"; protects the founder's instrument-grade aesthetic from Tailwind-default slop reflex across every later component.
- **Invariants (3):** (1) flags any arbitrary color hex in a component file; (2) flags gradient/`shadow-lg`/`rounded-[3-9]xl`/`transition-all` utilities; (3) runs in CI (blocks merge), not advisory-only. No `Math.random()`/`MOCK_*`/synthetic-display constants in UI per `zero-tolerance.md` Rule 2 (frontend mock IS a stub).
- **Depends on:** W0-11 (Vite scaffold), W0-12 (design-token file)
- **Scope:** Add an ESLint (or Tailwind-plugin) rule banning arbitrary hexes and the named slop utilities in `apps/web/**/*.tsx`. Wire to the CI lint step. The discipline lives in the one reviewable rule + theme config, not in component files.
- **Done when:** a fixture component using `bg-gradient-to-r` / `shadow-lg` / `#ff00ff` / `rounded-3xl` fails lint; a token-only component passes; CI runs the rule.

### [W0-14] [V1] BUILD — DecisionPacket TS type (no price_target, REJECT needs failing_gate)
- **Spec:** `01-uiux §2.8` (one typed contract), `§7` Wave 1 (hand-authored TS type), `04-nexus-api-ux §9.2` (packet), `07-risk-gate §2` (verdict), `09 §6.1` (anchor) · **Value-anchor:** D-RT honesty-as-structure — the type makes a `price_target` field literally unrenderable and a `REJECT`-without-`failing_gate` a type error; the founder's trust bar enforced by the type system, not by copy.
- **Invariants (5):** (1) no `price_target` field anywhere; (2) `RiskVerdict` REJECT requires `failing_gate` (union makes bare-REJECT a type error); (3) `key_supports[]`/`key_risks[]` equal-weight with `evidence_refs[]` per bullet; (4) gate-disposed size only (post-clip, no raw LLM ask); (5) each field carries a source-layer tag (LLM/computed/deterministic).
- **Depends on:** W0-11 (Vite scaffold)
- **Scope:** Hand-author the `DecisionPacket` TypeScript type carrying header (instrument/asset-class/horizon/conviction), disposed size, thesis, symmetric supports/risks with `evidence_refs`, `RiskVerdict` row, quant-alignment row, debate row, source-tags. NO codegen (that is PHASE-2+). This is the type only — the contract test is W0-15.
- **Done when:** the type compiles; attempting to construct a packet with `price_target` or a bare `REJECT` is a TS compile error; supports/risks are structurally symmetric (same shape).

### [W0-15] [V1] TEST — DecisionPacket contract test (handler dict-keys ≡ TS type) at CI
- **Spec:** `01-uiux §2.8` ("asserted against the Nexus handler return shape via a contract test"), `§7` Wave 1 · **Value-anchor:** D-RT — guarantees the rendered packet can never silently drift from what the backend actually returns; a dropped disclosure field (citation/verdict/warning) fails CI, not the founder's trust.
- **Invariants (3):** (1) asserts the handler return dict-keys exactly match the TS type's keys; (2) runs at CI; (3) a key added/removed on either side fails the test.
- **Depends on:** W0-14 (DecisionPacket TS type); W2-01 (the `propose_trade`/`approve_proposal` handler return shape — the cross-wave interlock per F4)
- **Scope:** Write a CI-gated test that imports the Nexus `propose_trade` handler's return shape and asserts its key set is congruent with the `DecisionPacket` TS type's key set (snapshot the handler's declared output schema and diff against the type). Tier-2: exercise against the real handler, not a fixture.
- **Done when:** the test runs at CI and fails on a deliberate key-mismatch fixture; passes against the real handler return shape (real data, zero mock).

### [W0-16] [V1] INFRA — Classical-signal data-warmup/seed harness (bitemporal BTC/ETH)
- **Spec:** `specs/01` (point-in-time store), `specs/03` (HMM + momentum need history), flow-gap "[V1] Classical-signal data-warmup/seed before the first thesis" · **Value-anchor:** A cold first-run store yields no signal — HMM regimes + momentum need warmup history; without seeding, the founder's very first thesis produces nothing and the desk looks broken on day one.
- **Invariants (2):** (1) the seed writes go through DataFlow bulk nodes (no raw-SQL writes — only the sanctioned temporal READ drops to ConnectionManager); (2) seeded data is bitemporally stamped so the as-of read contract holds from the first datum.
- **Depends on:** W0-08 (C3 = GO), W0-10 (INFRA skeleton), W0-01 (DataFlow pin), W0-07 (C8 seam)
- **Scope:** A harness that seeds the point-in-time store with enough crypto (BTC/ETH) history to warm HMM + momentum before the first signal. Structure + wiring of the seed path; the actual ingestion adapter is a W1 BUILD todo (W1-09). This is the WIRE half — real seed data flows into DataFlow, zero mock.
- **Done when:** running the seed harness lands bitemporally-stamped BTC/ETH history in the DataFlow canonical store; an as-of read at a past `sim_date` returns only data with `transaction_time < sim_date` (leakage check); zero mock/synthetic rows.
