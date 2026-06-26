# trade-maxxin — START HERE: The Master Time-Optimal Learning Path

**For:** Jack Hong (founder, Terrene Foundation). **Authored:** 2026-06-25.
**What this is:** the single document you open first. It weaves the six curriculum tracks
into ONE ordered path so you become an expert in trade-maxxin in the shortest human time
possible — by **building the system as you learn it.**

> One-line vision (locked, from `01-analysis/00-scoping.md`): *trade-maxxin is a multi-asset
> (crypto · FX · equities · ETFs), multi-horizon (intraday · swing · position) AI trading desk
> where **LLM agents own the information/strategy/orchestration layer** and **classical AI owns
> the signal/risk/execution layer**, governed by a **graduated-autonomy safety ladder** —
> personal-first, but platform- and fund-grade by construction, built on the Kailash Python SDK.*

---

## 0. How to read this document

1. **Read §1 (the one big idea) and §2 (the map).** 20 minutes. They orient everything.
2. **Pick a route in §4** — FAST TRACK (operational fluency) or DEEP TRACK (true expert).
3. **Follow the week-by-week schedule in §5 / §6** for your route.
4. **At each milestone gate (§7), prove you can DO the thing** before moving on.
5. If your weekly hours change, jump to §8 ("if you only have N hours/week").

The six tracks live in `workspaces/trade-maxxin/curriculum/tracks/`:

| Track | Title | What it makes you able to do |
|-------|-------|------------------------------|
| **T1** | Markets, Instruments & Execution | Wire paper-trading connections; understand every domain object |
| **T2** | Trading Strategies & Quant Foundations | Build real momentum/mean-reversion/regime signals |
| **T3** | Backtesting, Risk & the Autonomy Ladder | Prove edge without fooling yourself; build the risk gate |
| **T4** | AI Agent Engineering | Build the LLM agent desk: debate, memory, EVOLVE loop |
| **T5** | Kailash SDK Mastery | Build every layer on the actual Kailash substrate |
| **T6** | Regulation, Product & Platform | Know why it's valuable + what it takes to reach a fund |

---

## 1. The ONE idea that makes everything else make sense

Before any module, internalise the **two-plane partnership**. It is the spine of all six tracks:

- **LLMs do NOT predict prices.** They read information at scale, form & critique theses,
  reason about regimes/narratives, orchestrate the desk, and **evolve** strategies.
- **Classical AI owns the numbers:** signal extraction, sizing, risk limits, portfolio
  optimisation, execution. Deterministic. Non-bypassable.
- **The boundary is a typed payload**, not a blurry handoff. The LLM emits structured intents
  (regime label, thesis, conviction, BL views); the classical layer disposes (sizes, gates,
  routes, executes). The LLM **never** calls an exchange API directly.

Every track teaches one face of this same prism. T1 = the objects that cross the boundary.
T2 = the classical side. T3 = the gate that sits ON the boundary. T4 = the LLM side. T5 = how
you build both in Kailash. T6 = why the partnership is the defensible product and what it takes
to scale it to a fund. **If you ever feel lost, return to this paragraph.**

---

## 2. The dependency graph and the critical path

### 2.1 Hard prerequisites (you cannot skip these arrows)

```
                         ┌──────────────────────────────────────────────┐
                         │  T5·M1  Core SDK  (the substrate everything    │
                         │         runs on — runtime, WorkflowBuilder)    │
                         └───────────────┬──────────────────────────────┘
                                         │ (build-substrate for ALL builds)
        ┌────────────────────────────────┼─────────────────────────────────┐
        ▼                                ▼                                  ▼
  ┌───────────┐                    ┌───────────┐                     ┌───────────┐
  │ T1 domain │   the objects      │ T5·M3     │  the data spine     │ T2 quant  │
  │ model     │──────────────────▶ │ DataFlow  │ ◀───────────────────│ signals   │
  │ (M1–M3)   │  Instrument/Order/ │ (as_of    │  point-in-time      │ (M1–M6)   │
  └─────┬─────┘  Fill/Position      │  store)   │  feature reads      └─────┬─────┘
        │                          └─────┬─────┘                           │
        │                                │                                 │
        ▼                                ▼                                 ▼
  ┌─────────────────────────────────────────────────────────────────────────────┐
  │  T3  Backtesting + Risk Gate + Autonomy Ladder                                │
  │  (leakage-free validation is the EPISTEMOLOGICAL GATE — nothing reaches       │
  │   live capital without it; the risk gate is the SAFETY GATE on the boundary)  │
  └───────────────┬────────────────────────────────────────────┬─────────────────┘
                  │ proven-edge discipline                      │ risk plane
                  ▼                                             ▼
            ┌───────────────────────────────┐         ┌──────────────────────┐
            │ T4  AI Agent Engineering       │         │ T5·M6 PACT governance │
            │ (LLM desk + EVOLVE loop;       │◀───────▶│ (autonomy envelopes,  │
            │  needs T3·M4 outcome-embargo)  │ HITL    │  audit, ladder)       │
            └───────────────┬───────────────┘         └──────────┬───────────┘
                            │ T5·M2 Kaizen = how you build agents │
                            ▼                                     ▼
                  ┌──────────────────────────────────────────────────────┐
                  │ T5·M5 Nexus (API + "discuss with me" HITL channel)    │
                  │ T6 Regulation/Product/Platform (why + fund path)      │
                  └──────────────────────────────────────────────────────┘
```

### 2.2 The critical path (the longest dependency chain — this sets minimum calendar time)

```
T5·M1 Core SDK  →  T1·M3 domain model  →  T5·M3 DataFlow (as_of)  →  T2·M5 signal model
   →  T3·M3 walk-forward + T3·M4 LLM-leakage  →  T3·M6 risk gate  →  T5·M2 Kaizen agents
   →  T4·M4 single analyst  →  T4·M5 debate  →  T5·M6 PACT + T5·M5 Nexus  →  integrated desk
```

Everything else (T6 regulation/product, T2 deep modules, T3 deep modules, T4 deep modules)
hangs OFF this spine and can be scheduled flexibly around it. **The critical path is what you
optimise; the rest is slack you fill by available hours.**

### 2.3 The three "gate" concepts that re-appear across tracks (learn the word once)

- **`as_of` / point-in-time integrity** — the *same* leakage-prevention idea appears as
  DataFlow `as_of` (T5·M3), FeatureStore `ConnectionManager` (T5·M4), `ts_event`/`ts_init`
  (T3·M2), and outcome-embargo `available_from` (T4·M7). One concept, four surfaces.
- **The autonomy ladder** — appears as D4 in scoping, the 5-rung proven-edge ladder (T3·M10),
  the 4-level HITL ladder (T4·M11), and the PACT envelope rungs (T5·M6, T6). One ladder,
  described from four angles. **They are the same ladder.** Don't learn it four times — learn
  it once in T3·M10 and recognise it everywhere else.
- **The two-plane risk gate** — T3·M6 (risk engine as pure function) IS the deterministic
  disposer the §1 idea promises. T4 builds the proposer; T3·M6 builds the disposer.

### 2.4 The single highest-leverage ordering of modules across all tracks

If you internalise nothing else about sequencing, internalise this ordered list. It is the
critical path expanded to module grain, with each module's "why now":

1. **T5·M1 Core SDK** — nothing runs without the runtime + WorkflowBuilder. (build substrate)
2. **T1·M1–M3** — the four asset classes, microstructure, and the **unified domain model**
   (`Instrument`/`OrderIntent`/`Fill`/`Position`). T1·M3 is the highest-leverage hour in T1.
3. **T5·M3 DataFlow** — the `as_of` data spine; T1's objects need a place to live.
4. **T2·M1–M2** — the strategy map + time-series/returns vocabulary. (the language)
5. **T2·M3–M6** — momentum, mean-reversion, the LightGBM signal, regime detection. (real alpha)
6. **T3·M1–M5** — the five biases, engines, walk-forward/CPCV, **LLM hindsight leakage**,
   cost modelling. This is the discipline that makes step 5 honest.
7. **T3·M6–M10** — the risk gate, sizing, circuit breakers, kill switch, the proven-edge ladder.
8. **T5·M2 Kaizen** — now you know what the agents must DO; learn how to build them.
9. **T4·M1–M6** — LLM-first principle, agent anatomy, dumb tools, single analyst, debate, memory.
10. **T4·M7–M10** — outcome embargo, the EVOLVE loop, GT-Score, postmortem self-critique. (the
    differentiator: how the system genuinely improves)
11. **T5·M6 PACT + T5·M5 Nexus** — governance envelopes + the API/HITL channel.
12. **T6** — regulation, personas, USP, the fund path. (can be read in parallel any time; see §3)

---

## 3. T6 is the exception — read it in parallel, not in sequence

T6 (Regulation, Product & Platform) has **no code prerequisites** and does not block any build.
It answers *why* trade-maxxin is valuable and *what* the fund path demands. Treat it as
**bedtime reading that runs alongside the build track**:

- **Read T6·M1–M3 (the fast-track three) in your first week**, in the evenings — they shape
  *what* you build (the audit schema, the six personas, the non-negotiables that cannot be
  retrofitted). T6·M2's compliance-as-data lesson directly informs how you design DataFlow
  schemas in T5·M3, so reading it early pays for itself.
- **Read T6·M4–M6 + Capstone when the fund path becomes real** — they are deep-mastery and
  do not gate any technical milestone.

This parallelism is *why* the master path is shorter than the sum of the tracks: ~9 h of T6
fast-track overlaps "build" weeks instead of adding to them.

---

## 3.5 THE SHORTEST PATH — the Minimum Spine (~75 h) ⭐

> *You asked for the **shortest time possible**. This is the literal answer.* There are now
> **three** tiers, not two: **MINIMUM SPINE** (can build & reason — fastest), **FAST TRACK**
> (operational fluency + breadth), **DEEP TRACK** (true expert). The Spine is the §2.2 critical
> path and nothing else: one signal, not three; T1 collapsed to the domain model; T6 to the
> regulatory ladder only.

### Day 0 — Environment Setup (do this BEFORE Week 1; budget 4–6 h, not zero)
The per-module time estimates assume your tools already work. They don't yet. Front-load the tax:

1. **Accounts** (signup + API keys + paper funding): Alpaca paper, OANDA practice, Bybit testnet.
2. **Installs** into one venv with a pinned `requirements.txt`: `ccxt`, `alpaca-py`, `v20`,
   `pandas numpy scipy scikit-learn lightgbm hmmlearn`, the Kailash stack (`kailash`,
   `kailash-dataflow`, `kailash-kaizen` **+ the separate `kaizen-agents` package**), and
   **NautilusTrader last** (`pip install nautilus_trader` — needs a Rust toolchain; budget 1–3 h).
3. **Verify-install-surface (the single highest-ROI 30 minutes in the whole curriculum).** The
   tracks cite specific Kaizen/DataFlow/PACT class names and signatures sourced from framework
   *mappings* that carry `[DOCUMENTED]`-not-`[VERIFIED]` markers and version-skew warnings. Some
   will not import as written. Write `verify_surface.py` that imports each cited symbol, prints
   the **actual** `BaseAgent` signature, the **actual** registered node strings, the **actual**
   `HumanInLoopStrategy` params — and treat any mismatch as ground truth. This converts hours of
   scattered `ImportError`/`AttributeError` debugging into one upfront reconciliation. *(Red-team
   MEDIUM: phantom-API risk.)*

### The blueprint you check your work against
Before you build the integrated desk, read **`01-analysis/03-synthesis/03-architecture-vision.md`**
— the 631-line end-to-end blueprint (eight-layer model · agent-decision flow · per-layer Kailash
mapping with a build ledger · the phased build sequence · the riskiest-assumptions register). Its
**§8 (framework-mapping-per-layer)** and **§9 (phased build sequence)** are literally the order the
capstones execute; its **§3 architecture diagram** and **§4 decision flow** are what you check your
integrated desk against. *(Red-team HIGH coverage gap: this was the one KB file the curriculum
never cited — it is the spine of every integration capstone. Read it at the start of the Spine and
again before G4.)*

### The Minimum Spine — the ~75 h critical path, module by module
Each step's prerequisite is the step before it. **Stop here and you can build & reason about the
whole system** — you just won't have breadth (multiple signals, deep risk, the EVOLVE loop, the fund path).

| # | Module(s) | Why it's on the spine | ~h |
|---|-----------|------------------------|----|
| 0 | **Day 0 setup + read `03-architecture-vision.md`** | tools work; you have the blueprint | 5–6 |
| 1 | **T5·M1 Core SDK** | nothing runs without the runtime + WorkflowBuilder | 8–12 |
| 2 | **T1·M3 domain model** | `Instrument`/`OrderIntent`/`Fill`/`Position` — the objects everything moves | 2–3 |
| 3 | **T5·M3 DataFlow `as_of`** | the point-in-time spine; T1's objects need a leakage-safe home | 4–6 |
| 4 | **T2·M2 + T2·M5** | returns vocabulary + **one** LightGBM signal (one signal teaches the pattern) | 8–10 |
| 5 | **T3·M1 + M3 + M4 + M6** | five biases · walk-forward · **LLM hindsight leakage** · the deterministic risk gate | 14–16 |
| 6 | **T5·M2 Kaizen + T4·M1–M5** | how to build agents · LLM-first · dumb tools · single analyst · debate | 12–15 |
| 7 | **T5·M6 PACT + T5·M5 Nexus** | autonomy envelopes + the "discuss with me" HITL channel | 10–12 |
| 8 | **T6·M1 regulatory ladder only** | the one piece of T6 that shapes the audit schema | 2.5 |
| — | **Integration: wire steps 2–7 into one desk** (check against `03-architecture-vision.md` §4) | the payoff | 6–8 |
| | **MINIMUM SPINE TOTAL** | **can build & reason** | **~72–90 h** |

**What the Spine deliberately SKIPS** (add later as breadth): T2·M3/M4 (momentum + pairs — one
signal already taught the pattern), T1·M1/M2 (asset-class detail — reasoning, not building),
T3·M2/M5/M7–M10 (engines/costs/sizing/ladder depth), all of T4·M6–M11 (memory + the EVOLVE loop),
and T6·M2–M6 (personas/USP/fund path — founder knowledge that gates no code).

---

## 4. The three routes — pick one

| | **FAST TRACK** | **DEEP TRACK** |
|---|---|---|
| **Goal** | Operational fluency: you can **build and discuss** the whole system, end to end | True expert: you can **extend and defend every decision** |
| **You can…** | wire the desk, build a signal, run a leakage-free backtest, stand up the agent debate, govern it with PACT, explain the regulatory position | …all that, PLUS: build the EVOLVE loop, design the audit schema for a fund, defend cost/risk/leakage choices to a skeptic, brief a compliance lawyer, pitch an LP |
| **Module set** | Each track's **fast-track minimum** + its capstone | **All modules** in all six tracks + all capstones |
| **Total study hours** | **~115–140 h** | **~340–420 h** |
| **Calendar (full-time, ~40 h/wk)** | **~3–4 weeks** | **~9–11 weeks** |
| **Calendar (part-time, ~15 h/wk)** | **~8–9 weeks** | **~22–28 weeks** |

**How the FAST TRACK hours add up** (each track's own fast-track estimate, with T6 overlapped):

| Track | Fast-track scope | Hours |
|-------|------------------|-------|
| T5 | M1+M2+M3 + Capstone (the build substrate — do FIRST) | 22–32 |
| T1 | M1–M3, M5 + simplified Capstone | 12–15 |
| T2 | M1–M6 + fast Capstone | 30–40 |
| T3 | M1–M10 + Capstone | ~39 |
| T4 | M1–M6 + Capstone | ~18 |
| T6 | M1–M3 (read in parallel — overlaps the above) | 7–9 |
| **Total (T6 overlapped)** | | **~115–140 h** |

> **Why not just the literal sum?** Because (a) T6 fast-track runs in evenings alongside the
> build weeks, and (b) the four "gate" concepts in §2.3 are taught once and reused — you do not
> re-learn the autonomy ladder or `as_of` four times.
>
> **Honest-time caveat (red-team corrections applied):**
> 1. **De-duplicate T2↔T3.** Backtesting/walk-forward/cost-modelling and portfolio construction
>    (HRP/Kelly) are each taught in *both* T2 and T3. **T3 owns them**; in T2 treat M7 and the
>    NautilusTrader capstone step as a 30-min conceptual note that points at T3. This removes
>    ~18–25 h of literal re-teaching the table above does not subtract.
> 2. **Apply a build-overhead multiplier.** Build-heavy weeks run **1.3–1.5×** the reading-time
>    estimate (NautilusTrader/Rust setup, three live broker APIs, learning LightGBM/HMM/Kaizen
>    from scratch). The estimates are *new-material* time, not *first-try-works* time.
> 3. **Net honest fast-track:** **~110–150 h, ≈ 4–5 weeks full-time** (not 3.5). The Day-0 setup
>    block (§3.5) is now counted separately, not buried as zero.

**DEEP TRACK** adds every track's deep modules + deep capstones. Per-track deep totals (from each
track's own summary): T1 ~28–38 h · T2 ~70–90 h · T3 ~95 h · T4 ~55 h · T5 ~55–80 h · T6 ~18–26 h.
Net with overlap and shared-concept reuse: **~340–420 h**, ~9–11 weeks full-time.

---

## 5. FAST TRACK — week-by-week (full-time, ~40 h/week, ~3.5 weeks)

The ordering interleaves tracks so each build has its prerequisite **just in time**. Evenings =
T6 reading (no code). Every week ends at a **milestone gate** (§7) you must pass to proceed.

### Week 1 — Substrate + Domain + Data spine (≈38 h)
*Goal: a paper-trading desk that holds a position in all four asset classes and stores data
point-in-time.*

- **Days 1–2:** **T5·M1 Core SDK** (8–12 h). The `runtime.execute(workflow.build())` pattern,
  string nodes, connections, async, cycles. Build `pipeline_hello.py`. *This is the gate to
  every other build — do not move on until the acceptance test passes.*
- **Day 2–3:** **T1·M1–M2** (≈4.5 h). Four asset classes; microstructure, fees, funding.
- **Day 3–4:** **T1·M3** (2 h) — the unified domain model. **Highest-leverage hour in T1.**
  Then **T1·M5** (2 h) — `MarketCalendar`. Build the domain model + calendar.
- **Days 4–5:** **T5·M3 DataFlow** (4–6 h) — `@db.model`, the 11 nodes, **`as_of`**,
  multi-tenancy, `Nexus(auto_discovery=False)`. Build `market_data_store.py`.
- **Day 5:** **T1 simplified Capstone** (3–4 h) — wire Bybit-testnet + OANDA-practice +
  Alpaca-paper; print the unified portfolio; append to `audit.jsonl`.
- **Evenings:** **T6·M1 Regulatory Ladder** (2.5 h). *Why now: the audit-trail fields you'll
  meet again in Week 4 are introduced here.*
- **GATE 1** (§7).

### Week 2 — Classical signals + the start of leakage discipline (≈40 h)
*Goal: a real, regime-conditioned signal whose backtest you do not trust until it's walk-forward-clean.*

- **Days 1–2:** **T2·M1–M2** (9 h) — strategy map; time-series & returns vocabulary
  (log returns, vol, Sharpe, drawdown, autocorrelation, stationarity).
- **Days 2–3:** **T2·M3–M4** (11 h) — momentum (TSMOM/XS-MOM, IC) and mean-reversion/pairs
  (Z-score, cointegration). Build both signals; compute Information Coefficient.
- **Days 3–4:** **T2·M5–M6** (11 h) — the **LightGBM signal model** + **regime detection (HMM)**.
  Point-in-time integrity introduced here.
- **Day 5:** **T3·M1 (five biases) + T3·M3 (walk-forward/CPCV)** (≈7 h). Audit your own
  Week-2 signal for leakage; document the Sharpe before/after each fix.
- **Evenings:** **T6·M2 Compliance-as-Data** (2.5 h). *Why now: it shapes the audit-event
  schema and confirms the `as_of` discipline you're living in T2/T3.*
- **GATE 2** (§7).

### Week 3 — Backtesting discipline + the risk plane + the LLM desk begins (≈40 h)
*Goal: a leakage-free validated strategy passing through a non-bypassable risk gate; first agents alive.*

- **Day 1:** **T3·M2 (engines) + T3·M4 (LLM hindsight leakage) + T3·M5 (costs)** (8 h).
  T3·M4 is **unique to AI trading** — there is no classical-quant analogue; do not skim it.
- **Days 2–3:** **T3·M6–M9** (≈14 h) — the two-plane risk gate (pure function), Kelly/vol-target
  sizing, VaR/CVaR + the drawdown circuit-breaker state machine, the kill switch. **This is the
  disposer half of the §1 partnership.**
- **Day 3:** **T3·M10** (3 h) — the proven-edge paper→live ladder (learn the ladder HERE, once).
- **Days 4–5:** **T5·M2 Kaizen** (6–8 h) + **T4·M1–M3** (≈5.5 h) — agent anatomy, the LLM-first
  principle, dumb tools + RAG. Build `macro_analyst.py`; note the **verified vs phantom API**
  list (`"KaizenAgent"` does NOT exist — use `"LLMAgentNode"`).
- **Evenings:** **T6·M3 Investor Personas + Product Surface** (2–3 h).
- **GATE 3** (§7).

### Week 4 (≈3–4 days) — The agent debate, governance, and the integrated desk (≈26 h)
*Goal: a runnable swing desk: debate → risk gate → HITL → PACT-governed, end to end.*

- **Day 1:** **T4·M4 (single analyst) + T4·M5 (debate pattern)** (≈6 h). Build the bull/bear
  debate with an `IterativeLLMAgentNode` facilitator. **T4·M6 (memory)** (2 h).
- **Day 2:** **T5·M6 PACT** (6–8 h) — governance envelopes, the four-rung ladder, RBAC, audit
  records. Build `autonomy_config.py`. Then **T5·M5 Nexus** core (≈4 h) — one handler, three
  channels; the "discuss with me" HITL channel; `Nexus(auto_discovery=False)`.
- **Day 3:** **T5 Capstone + T4 Capstone** (≈8 h) — wire the integrated desk: DataFlow →
  agents (A2A) → momentum signal → Nexus proposal → PACT envelope → approval → audit record.
- **GATE 4 — FAST TRACK COMPLETE** (§7). You can now build and discuss the whole system.

---

## 6. DEEP TRACK — sprint-by-sprint (full-time, ~9–11 weeks)

The DEEP TRACK = the FAST TRACK weeks above (sprints 1–4) **executed at deep depth** (do every
module's deep-hour version and full capstone), then four more sprints adding the deep modules.

- **Sprints 1–4 (Weeks 1–5):** the FAST TRACK path at DEEP depth. Add T1·M4/M6/M7 (wire-level
  APIs, SOR/TCA, fund-grade reliability), T2 deep-hour versions (GARCH, triple-barrier labeling,
  Johansen, Kalman), and the deep capstones. Read López de Prado *Advances in Financial Machine
  Learning* chapters 1–4 + 7 alongside T2/T3.
- **Sprint 5 (Week 6):** **T3·M11–M14** — PACT autonomy envelopes (deep), Monte Carlo robustness,
  asset-class-specific risk, post-trade decay detection. + **T3 deep Capstone** (the full
  five-level validation stack incl. Monte Carlo).
- **Sprint 6 (Weeks 7–8):** **T4·M7–M11** — outcome embargo, the **EVOLVE loop** (the genuine
  differentiator — how the system improves), GT-Score anti-overfitting, the Reflexion postmortem
  loop, the HITL autonomy ladder. + **T4 deep Capstone** (full swing desk with evolution cycle).
  Read the six papers in T4's reference table (TradingAgents, FinMem, MadEvolve, GT-Score,
  Reflexion, Agentic Trading Survey).
- **Sprint 7 (Week 9):** **T5·M4 (Kailash ML deep, incl. drift) + M5/M6 deep** and **T1·M4/M6/M7
  deep** if not yet done. Harden every build to fund-grade.
- **Sprint 8 (Weeks 10–11):** **T6·M4–M6 + T6 Capstone** — value/USP/platform model,
  compliance-as-data implementation, the fund path (KYC/custody/reporting), and the full
  compliance-architecture spec. **T2/T3 deep capstones** finalised. Read López de Prado
  chapters 12 + the remaining deep papers.
- **GATE 5 — DEEP TRACK COMPLETE** (§7).

---

## 7. Milestones + gates — what you can DO, and how you prove it

A gate is **passed by demonstration, not by reading.** Each gate is a thing you build/run/explain
*without notes.* Use the trade-maxxin desk itself as a tutor where noted (§9).

| Gate | After | You can DO this | You PROVE it by |
|------|-------|-----------------|-----------------|
| **G1** | Week 1 | Run a paper desk across 4 asset classes; store data point-in-time | Capstone runs: 4 paper connections authenticate; `audit.jsonl` has 1 record/order; **the `as_of` query returns no post-cutoff bars** (the leakage test passes) |
| **G2** | Week 2 | Build a regime-conditioned signal and audit it for leakage | A LightGBM signal with **IC 0.03–0.08** (suspect anything >0.15); HMM labels regimes; you state the Sharpe **before and after** each bias fix from memory |
| **G3** | Week 3 | Validate a strategy leakage-free and gate it deterministically | Walk-forward table (IS vs OOS Sharpe) + a PBO value; a **pure-function risk engine** that REJECTs an over-limit order in a unit test; you explain LLM hindsight leakage to a skeptic |
| **G4** | Week 4 — **FAST DONE** | Run the full desk: debate → risk gate → HITL → PACT audit | The integrated test passes end-to-end (DataFlow → agents → Nexus proposal → PACT envelope blocks an over-limit trade → approval → audit record). You give the **three USP pitches** (retail / LP / co-builder) |
| **G5** | Sprint 8 — **DEEP DONE** | Extend and defend every decision | One **EVOLVE cycle** proposes + backtests a hypothesis scored by **GT-Score**; you produce a **Rung-1 gate assessment** for a strategy; you defend the **compliance architecture** to a "skeptical SEC examiner" without notes |

**The single most important gate is G3.** Leakage-free backtesting is the epistemological gate
for the *entire* autonomy ladder — D4 ("move fast to bounded autonomy") hinges on it. A strategy
that hasn't cleared G3 has *no proven edge*, and everything downstream is fiction. Spend real time
here; it is the discipline that separates a system with edge from one that merely looks good.

### Active-recall + spaced-repetition discipline (do not skip)

- **Every module ends in a mastery check.** Answer it **from memory, then verify.** The gap is
  your real understanding gap. This is deliberate practice, not reading.
- **Spaced repetition:** at the start of each week, re-answer **two** mastery-check questions from
  the *previous* week before starting new material. The autonomy ladder, `as_of`, and the
  two-plane split should be over-learned by Week 3 — they recur in every track.
- **Build-to-learn:** every module's exercise produces a real file in `workspaces/trade-maxxin/`.
  These are not toy exercises — they are the actual desk. By G4 you have built it.

---

## 8. "If you only have N hours/week" — adaptive schedule

Same ordering as §2.4; the calendar just stretches. Protect the **critical path** first; let T6
and deep modules absorb the slack.

| Hours/week | FAST TRACK (operational fluency) | DEEP TRACK (true expert) |
|------------|----------------------------------|--------------------------|
| **40 (full-time)** | ~3.5 weeks (§5) | ~9–11 weeks (§6) |
| **20** | ~7 weeks | ~18–21 weeks |
| **15** | ~8–9 weeks | ~22–28 weeks |
| **10** | ~12–14 weeks | ~34–42 weeks |
| **5 ("nights & weekends")** | ~24–28 weeks | not recommended as a single push — do FAST first, then add deep modules à la carte |

**Rules for the constrained schedule (any N):**

1. **Never break the critical-path order (§2.4).** A later build will fail without its prereq.
2. **Do whole modules, not half-modules.** Each ends in a working file + a mastery check; a
   half-done module leaves you with neither.
3. **At <15 h/week, do the fast-hour version of every module** (each module lists a "fast" and a
   "deep" time). Come back for deep hours only on modules you'll *extend*.
4. **T6 fast-track (M1–M3) is your low-energy reading** — slot it into the hours when you're too
   tired to code. It never blocks a build.
5. **If you must cut:** the safe cuts are T1·M4/M6/M7, T2·M7–M10, T3·M11–M14, T4·M7–M11, T5·M4–M6
   deep hours — i.e. everything OFF the §2.2 critical path. **Never cut T3·M1–M6** (leakage + risk
   gate) — that's the gate that protects your capital.

---

## 9. Use the desk as a tutor (the unique accelerator)

You are learning a system *by building it*, which means the system can teach you back. As soon as
each component exists, use it as a live mastery check:

- **After T4 (debate desk built):** ask the orchestrator agent to explain a concept you just
  tested yourself on; compare to your own answer. Gaps reveal what you haven't internalised.
- **After T3 (risk gate built):** ask the risk agent to critique your validation methodology — a
  well-built risk agent finds weaknesses you missed.
- **After T6·M5 (audit schema built):** ask "show me the audit trail for a hypothetical AAPL
  trade from yesterday." If it returns a structured answer, your schema is implemented correctly.
- **The leakage demo:** ask a fresh LLM to "analyse the March 2020 crash" with no data context,
  then again with only point-in-time data. The difference *is* hindsight leakage, made visceral.

The platform teaching back what you taught it is the strongest possible mastery check.

---

## 10. The few resources worth buying / bookmarking (the 20% of the 20%)

Most readings are free and cited per-module in the tracks. These three are the load-bearing ones
worth real investment, verified current as of June 2026:

- **Marcos López de Prado, *Advances in Financial Machine Learning* (Wiley, 2018).** The canonical
  text for CPCV, purging/embargo, and the Deflated Sharpe Ratio (chapters 7 + 12). Read Ch 1–4
  alongside T2; Ch 7 + 12 alongside T3. *This is the single book to own.*
- **NautilusTrader** (`pip install nautilus_trader`, v1.228+, June 2026) —
  `nautilustrader.io/docs/latest/`. The production-grade reference implementation of both the
  unified domain abstraction (T1) and **research-to-live parity with identical strategy code**
  (T3). Confirmed: strategies deploy backtest→live with no code changes.
- **The Kailash SDK skills under `.claude/skills/`** — your internal build reference: `01-core-sdk`,
  `02-dataflow`, `03-nexus`, `04-kaizen`, `29-pact`, `34-kailash-ml`. These are the ground truth
  for *how* to build each layer (and which APIs are verified vs phantom).

---

## 11. The one-paragraph summary (read this if you read nothing else)

Start with **T5·M1 (Core SDK)** — the substrate. Build the **T1 domain model** and the **T5·M3
DataFlow `as_of` store**, then layer **T2 classical signals** on top. Subject every signal to
**T3 leakage-free backtesting (the critical gate, G3)** and route it through the **T3 deterministic
risk gate** — this is the classical "disposer" half of the partnership. Then build the LLM
"proposer" half with **T5·M2 Kaizen + T4 agent engineering** (single analyst → debate → memory →,
for the deep track, the **EVOLVE loop**, the real differentiator). Govern the whole thing with
**T5·M6 PACT** and expose it through **T5·M5 Nexus**. Read **T6 (regulation/product/fund)** in the
evenings throughout. **FAST TRACK ≈ 115–140 h (~3.5 weeks full-time)** gets you to "build and
discuss the whole system"; **DEEP TRACK ≈ 340–420 h (~9–11 weeks)** gets you to "extend and defend
every decision." Prove each milestone by *doing*, use the desk you build as your tutor, and never,
ever cut the leakage-and-risk gate (T3·M1–M6) — it is the discipline that protects your capital and
the foundation the entire autonomy ladder stands on.

---

*Master path authored 2026-06-25. Synthesised from the six tracks in
`workspaces/trade-maxxin/curriculum/tracks/` and the locked scoping at
`01-analysis/00-scoping.md`. External anchors (López de Prado, NautilusTrader) verified current
June 2026; per-module resource citations live in the individual tracks.*
