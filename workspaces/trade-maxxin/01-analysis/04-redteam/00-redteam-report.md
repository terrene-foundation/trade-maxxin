# Red-Team Report — trade-maxxin /analyze

Date: 2026-06-25. Source: `trade-maxxin-analyze` workflow, Phase 4 (4 adversarial
reviewers over the 21 analysis files). Findings live only in the workflow result;
this report persists them and records dispositions.

## Overall verdict

The analysis set is **unusually rigorous and self-critical** — it pre-registers
most objections (the "Profit Mirage", 0/19 live-trading, evolve-loop noise risk,
leakage irreducibility). All four reviewers PASS/APPROVE the body of work as a
foundation. **But** they surface residual risks that must become **release-blocking
design constraints** before any live capital, and a clutch of decisions that need
the user's steer. Nothing here stops progress to specs/`/todos`; it sharpens it.

| Lens | Verdict |
|---|---|
| Edge skeptic (value-auditor) | **Conditional value-add with overstated moats** |
| Failure / blow-up risk (analyst) | **Strong analysis, 3 critical residual blow-up risks** |
| Brief & scoping traceability (analyst) | **Approve with 2 minor gaps** |
| Consistency & framework-first (reviewer) | **Pass with minor findings** |

---

## The one message all four converge on

> **The real, defensible edge is the boring discipline — leakage-free
> point-in-time backtesting, realistic costs, the LLM-out-of-the-numeric-lane
> wall, and post-cutoff validation — NOT the LLM-alpha / self-evolving / breadth /
> network moats the value story leads with.** 18/19 academic systems get the
> discipline wrong; being among the few who get it right is the only claim
> grounded in evidence today. Everything LLM-magical is upside *optionality*,
> explicitly unproven, and must be gated behind a forward, post-cutoff,
> live-paper number before it earns a dollar of risk.

---

## RELEASE-BLOCKING design constraints (carry into /todos as hard gates)

These are not "nice to have." Each is a condition under which the system loses
money or blows up. They become explicit gates in the plan.

> **⚑ FOUNDER RATIFICATION (2026-06-25) on C1 — `02-plans/00-decisions-ratified.md` D-RT1:**
> the "descope the LLM-strategist if marginal live Sharpe < 0.1" kill-criterion is **REJECTED**.
> The LLM-alpha + self-evolving loop is the CORE product, built at all costs — NOT gated behind
> classical-first. The **engineering half of C1 is RETAINED and non-negotiable**: the LLM earns
> ladder rungs only on forward live-paper performance (never a leakable backtest), and model
> upgrades restart its post-cutoff clock. Build the LLM; discipline how we trust it.

### C1 — The LLM layer is UNFALSIFIABLE on historical data → gate it on forward live paper only
LLM hindsight leakage is "structurally irreducible" pre-cutoff (parametric memory;
prompt-based temporal guidance cuts it only 25–30%). This **collides** with the
autonomy ladder, whose gates ("live Sharpe ≥0.8 over ≥6mo") are *quantitatively
unmeetable* for any LLM-touched strategy on honest post-cutoff data (a 0.8 point
estimate over 3–6 months has a 95% CI spanning ~−0.3 to +1.9). **And every model
upgrade resets the cutoff**, collapsing the validity window — the LLM layer is
*permanently* in a low-evidence regime.
- **Constraint:** ship the **classical strategy ALONE first**; add the LLM overlay
  only if the *post-freeze, forward, live* marginal delta is positive and
  statistically separable. If the LLM's marginal live Sharpe over pure-classical is
  **< 0.1**, the LLM-strategist layer is **descoped to a context/veto + "discuss
  with me" UX tool** — it does NOT sit in the decision path. ← *the falsifiable
  kill-criterion the whole project lives or dies on.*
- On every model-version bump: auto-demote every LLM-dependent strategy one rung
  and restart its post-cutoff clock (a PACT structural invariant, not a checklist).
- Random-cutoff / no-news control as a **continuous CI gate**, not a one-time test.

### C2 — Position-sizing ruin under correlation→1
Kelly fed by overfit/leaked edge + 3× gross leverage + per-class caps (crypto 50%
+ FX 40% + equities 60%) that **sum to 150% of NAV and become ONE correlated bet**
in stress. The "unwind over 24–48h at 30% DD" is a *fiction* in a liquidation
cascade (the venue liquidates in minutes).
- **Constraint:** default **quarter-Kelly or lower**, capped as an explicit
  function of *live-track-record length* (not backtest). **Venue-native
  bracket/stop on every leveraged position** (the exit must not depend on the
  system being alive or the market orderly). A **stress-correlation cap** (size so
  ρ=0.9-across-everything keeps the 1-day loss inside the daily circuit breaker) as
  a **binding pre-trade gate**, not an advisory metric. Per-venue exposure low
  enough that total loss of any single venue (FTX-class) is survivable.

### C3 — The safety-critical gate must be correct AND fast, on an unverified framework surface
The deterministic risk gate (NaN/Inf, sizing, VaR/CVaR, surveillance, breaker
state, audit anchor) must be **fail-closed at sub-10ms with no DB in the hot
path** — maximal correctness AND maximal speed, the two hardest properties to hold
together. In-memory breaker state **forks from** the durable audit truth → a
halted system can silently resume on restart. **And `kailash_ml` + `kailash_pact`
were NOT installed at analysis time**; DataFlow 1.2.0 lacks Fabric/Derived/
Retention/Events/Provenance the mappings assumed; several Kaizen APIs are phantom
(`kaizen.orchestration` absent — independently confirmed).
- **Constraint:** the **framework import-execution verification sweep is the FIRST
  shard and a GO/NO-GO gate** — no live-capital rung is reachable until PACT
  `verify_action()`, DataFlow point-in-time reads, and the AuditChain are *proven
  to exist at pinned versions with Tier-2 tests*. Breaker/kill state must be
  **crash-durable (recover to HALTED, never NORMAL)** with a regression test that
  kills the process mid-trade. Point-in-time is a **BUILD obligation, not a
  framework freebie** (DataFlow 1.2.0 does not enforce it).

### C4 — Purge academic performance numbers from anything that sets expectations
Headline figures (TradingAgents Sharpe 5.6–8.2 on 3 hand-picked US tech stocks;
MadEvolve +15× on a *single* BTCUSD series) are overfit/survivorship/leakage
artifacts cited *next to* their own caveats. The **honest expectation** is
IC 0.05–0.10, single-strategy **gross Sharpe 0.8–1.5** (net 0.5–1.0), compounded
across uncorrelated strategies.
- **Constraint:** the honest band is the **single quoted planning anchor**. Cited
  papers prove the *pattern is buildable*, never that it is *profitable*. Write
  "expected disappointment" into the plan: the first live year likely shows small
  or zero edge; the ladder MUST hold capital flat through it, not escalate.

### C5 — The autonomy ladder is gameable / internally contradictory
The "approval-rate 70–99%" gate measures the *human's* behavior and **rewards
rubber-stamping**. Drawdown ladders and paper-trade minimums **conflict across
files** (07 vs 03-arch vs 12). The single founder is **owner + approver +
beneficiary** and can simply lower the bar under the "move fast" mandate.
- **Constraint:** gate on the **lower confidence bound** of live Sharpe (CI-aware),
  not the point estimate. Replace approval-rate with a metric the human can't game
  (were human-overridden trades actually worse?). **Reconcile to ONE canonical,
  strictest** drawdown/paper-trade spec. **Pre-committed, time-locked thresholds**
  frozen before the evidence is seen (governance analogue of the in-code hard
  limits) so the same human can't relax them.

### C6 — Counterparty / key-API / key-person single points of failure
X/Twitter pricing already restructured (Feb 2026); free data tiers assumed
permanent; Hyperliquid/DEX carries smart-contract **total-loss** risk; the single
founder is the only HITL + kill-switch operator.
- **Constraint:** abstract **every data source** behind adapters (vendor cutoff =
  config change) with tested failover per signal class; numeric on-exchange capital
  cap + cold storage for the rest; **defer DEX live** or punitive risk-weight it; a
  **dead-man's-switch** that de-risks the book if the sole human is unreachable.

### C7 — Regime decay / crowding — the slow blow-up the backtest can't see
Crypto carry/funding alpha is decaying (Sharpe 6.45 full-sample → negative in
2025); the evolve loop bred in a trending regime concentrates the book in the
dominant regime **right before it shifts**. Diversification evaporates at ρ→1.
- **Constraint:** frame **crypto-first as INFRASTRUCTURE-validation** (data
  richness, no market hours), explicitly *separate* from "crypto is where the money
  is." **Regime-stratified performance as a hard promotion gate** (positive in each
  major regime, not just on average). Cap evolve-loop regime concentration; wire
  alpha-decay monitoring to **auto-derisk**, not just alert.

### C8 — Resolve the hot-store seam BEFORE Phase-0 capital
DataFlow (canonical point-in-time) vs NautilusTrader catalog (sim-hot) are "NOT
the same store" and reconciliation is **unresolved**. If the hot store can answer a
decision-time query, lookahead leaks back in *after* all the bitemporal discipline.
- **Constraint:** single owning module; **DataFlow canonical is the ONLY source for
  any as-of read**; catalog is write/replay-only. Tier-2 test that plants a
  later-transaction-time fact in the hot store and proves the as-of read can't see
  it. Any seam that lets the hot store answer a decision-time query is BLOCKED.

### C9 — Own-account autonomy triggers CFTC 166.3 BEFORE the fund path
The moment the desk goes bounded-autonomous on *own* capital, CFTC Reg 166.3
supervisory expectations (named supervisor, written procedures, pre-deployment
testing docs, explainability) plausibly already apply — *before* any external
investor. The analysis architects for the fund path but under-weights this.
- **Constraint:** stand up the 166.3-shaped minimums at Rung 3 even with zero
  external investors; ensure the "why did the system trade X at T" audit path is
  genuinely query-answerable before autonomy.

### C10 — LLM hallucinated CAUSES poison institutional memory
The evolve loop's PostMortemAgent can confabulate "this failed because regime X"
and write a wrong, low-decay lesson into deep memory that biases hypotheses for
months. The outcome-embargo defends leaked *outcomes*, not hallucinated *causes*.
- **Constraint:** every deep-memory belief tagged with queryable evidence;
  scheduled memory audit expires beliefs whose evidence doesn't hold; a lesson
  earns low-decay deep-memory status only after correctly predicting ≥N
  independent subsequent outcomes.

---

## Corrections — disposition

**Applied to the analysis now (within-budget, same-class):**
- **Align framework disposition** — was entirely absent (scoping line 104 names it
  "optional"). Added explicit out-of-scope-for-Phases-0–4 disposition with the
  trigger that brings it in scope. → `03-synthesis/03-architecture-vision.md`.
- **LLM-vs-classical evolve emphasis** — the brief is emphatic ("not the dumb
  classical ones"). Added a note that Track A (LLM evolution) is the user's named
  differentiator and Track B (classical retrain) is necessary hygiene that must
  never be positioned AS the evolve mechanism. → `01-research/12-evolve-mechanism.md`.

**To encode in specs/ (correction of record):**
- Research 05 §7.1 "DataFlow enforces no post-as_of read" is **aspirational, not
  true on 1.2.0** — point-in-time is a build obligation (ConnectionManager +
  isolated SQL module + bitemporal Tier-2 regression test).
- PDT-rule internal contradiction (03-arch/06 say "eliminated June 2026"; 07/06
  elsewhere treat <$25k PDT as binding) — **verify against the live FINRA/broker
  rule at /implement**, pick one canonical answer, reconcile every file.
- `kaizen.orchestration` / `Pipeline` import path is phantom in baseline rule
  `agent-reasoning.md` Rule 5 → correct to `kaizen_agents.patterns.pipeline`
  (out-of-scope for trade-maxxin; flagged to the rule-corpus owner).
- DataFlow version pin (Option A Fabric-line vs Option B build-on-1.2.0) and the
  ~30-agent roster sharding → /todos decisions before their dependent shards.

**Decisions — RATIFIED 2026-06-25 (`02-plans/00-decisions-ratified.md`):**
- **C1 kill-criterion → OVERRIDDEN** (D-RT1). Build LLM + classical together; keep the
  forward-live validation discipline; do NOT descope the LLM.
- **Moat-reframe → OVERRIDDEN** (D-RT2). USP leads with LLM-alpha + self-evolving (built at all
  costs); leakage-discipline is the moat-*enabler*, not a competing story.
- **C2 conservative leverage → RATIFIED** (D-RT3): quarter-Kelly, venue-native stops,
  stress-correlation cap as a binding pre-trade gate, survivable per-venue caps.
- **C7 crypto-first = infrastructure validation → RATIFIED** (D-RT4).
- C3/C5/C6/C8/C9/C10 + the C4 honest-Sharpe planning band remain binding (uncontested).

---

## Coverage confirmation (traceability lens — recorded for audit)

Every D1–D4 decision + brief capability traces to substantive coverage: "ingest
all sources" (02), "run strategies" (03), "evolve with AI" (12), "team of agents
using workflow" (09/04-nexus), "discuss with me" (04-nexus §7, VP-8), four asset
classes + ETF-lever + separation + seamless UX (11, 04-personas, 03-synth §5),
multi-horizon + meta-allocator + HFT carve-out (03-strategy, 03-synth §4),
graduated autonomy + fund-architected-now (07, 08, 05-pact), AI philosophy
(pervasive). Options correctly EXCLUDED per locked D2 (overrides the earlier
non-binding brief reading). Only the two LOW gaps above needed action.
