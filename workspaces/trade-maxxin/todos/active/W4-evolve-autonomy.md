# W4 — Phase-2 evolve loop + bounded autonomy (Rung 3) + UI Wave 5 **[V1]**

> **Wave taxonomy:** W4 is the founder's v1 evolve milestone-group (Phase 2). It is DETAILED + fully sharded.
> Every W4 todo implicitly depends on **W0 C3=GO** (architecture domain owns that gate — not re-emitted per-todo)
> and on the merged W1–W3 spine. The lettered sub-waves below are the wave-gate units (F6).

## Sub-wave declaration (F6 — wave-loop.md MUST-1)

Each first-class sub-wave with its cumulative load-bearing-invariant count, harness-backing, and bound check.
UI render sub-waves lacking a live eval harness cap at ≤10 invariants/pair; harness-backed logic sub-waves cap at ≤30–50.

```
W4a (Track-A ideate→critique→fitness)   | inv≈24 | harness:y (fitness/critic eval loop fires) | bound:≤30-50 — within
W4b (Track-B drift/retrain + promotion + fences) | inv≈43 | harness:y (Tier-2 regression fires) | bound:≤30-50 — within
W4c (Evolve/Outcome UI + holistic redteam) | UI≤10/render-pair · redteam harness:y | harness:mixed | bound:UI≤10 / test≤30-50 — within
```

**Inter-wave gates (G1–G5 fire at each boundary before the next sub-wave launches):**

- **G(W3→W4a)** = ladder Rung-2 ENFORCE (W3-12) green + the C6/C8 binding suites (W3-24/W3-25) green. No W4a todo launches until the Phase-1 ladder is load-bearing.
- **G(W4a→W4b)** = the Track-A loop exists end-to-end (StrategyIdeator→Critic→GT-Score→GeneticOptimization) so the Track-B fences and the C-EVO1 anti-conflation lint are meaningful.
- **G(W4b→W4c)** = the promotion-through-HITL gate (W4-09) + the C-EVO fences (W4-13/W4-14) merged, so the Evolve/Outcome UI renders against real gated data and the holistic redteam scopes the full merged union.
- **G(W4→W5)** = holistic post-multi-wave redteam (W4-22) green across the union of all merged W1–W4 PRs. This is the value-ranked milestone gate before any PROVISIONAL W5 work re-shards.

---

## W4a — Track-A ideate → critique → fitness (the USP generative core)

### [W4-01] [V1] BUILD — StrategyIdeator (IterativeLLMAgentNode) with user_direction_preferences

- **Spec:** `specs/05 §3 stage 1`, `§3.1` (hypothesis payload) · flow-gap "[V1] user direction-preference injection" · **Value-anchor:** D-RT2 — Track A (LLM hypothesis evolution) is THE differentiator; the StrategyIdeator is its generative core, steered by the founder's direction preferences without being ordered.
- **Invariants (5):** (1) `IterativeLLMAgentNode`/Delegate reasoning over deep+intermediate memory + current regime + last-N attempts; (2) emits a hypothesis payload (hypothesis_type / factor_statement / expected_regime / failure_modes / testability / expiry / param_budget≤20) — NOT code; (3) NO `price_target` output (inherits §5.3); (4) `user_direction_preferences` is an input context field injected into reasoning, never a dispatch rule; (5) no pre-classification of memory before `self.run()` (specs/05 §9).
- **Depends on:** W1-36 (Three-tier memory), W1-45 (C10 evidence-tagged beliefs), W1-35 (Outcome-embargo retrieval), W1-15 (user_direction_preferences field).
- **Scope:** The StrategyIdeator hypothesis-generation agent with the `user_direction_preferences` context field. Reasons over embargoed memory. Emits a hypothesis, not code. ≤500 LOC load-bearing.
- **Done when:** the ideator emits a schema-valid hypothesis payload from memory+regime context; `user_direction_preferences` measurably shapes the hypothesis (a/b context test); redteam confirms no `price_target` and no pre-`self.run()` memory classification; the hypothesis is consumed downstream by the critic.

### [W4-02] [V1] BUILD — HypothesisCritic (adversarial second LLM instance)

- **Spec:** `specs/05 §3 stage 2`, `specs/04 §4.7` (hypothesis_critic) · **Value-anchor:** D-RT2 — adversarial critique before any compute is spent is the overfit-defense front line; a second independent reasoner challenges the ideator before the population search burns cycles.
- **Invariants (3):** (1) `LLMAgentNode`, a SEPARATE adversarial instance with independent reasoning from the ideator; (2) outputs `approved`(bool) + `flaw_list` via LLM reasoning, no keyword/`if "momentum" in …` branch; (3) runs BEFORE any backtest compute.
- **Depends on:** W4-01 (StrategyIdeator).
- **Scope:** The adversarial critic signature taking a hypothesis payload and emitting approve/flaws. Distinct model instance. ≤300 LOC.
- **Done when:** the critic returns `approved`+`flaw_list` for a hypothesis; it is a distinct instance from the ideator (separate config); the approval is an LLM OutputField (redteam grep: no content-conditional branch); a rejected hypothesis does not advance to backtest.

### [W4-03] [V1] BUILD — GT-Score fitness function (significance-gated, not raw Sharpe)

- **Spec:** `specs/05 §5.1` (C-EVO9), `specs/04 §10.3`, `specs/11 §4.1` (GT-Score named must-build) · **Value-anchor:** D-RT2 moat — raw Sharpe noise-fits and ships a backtest mirage; GT-Score `(μ·ln(z)·r²)/σ_d` is the significance-gated fitness that makes evolved strategies defensible rather than luck-converged.
- **Invariants (4):** (1) fitness = GT-Score `(μ·ln(z)·r²)/σ_d`, NOT raw Sharpe; (2) the optimization config asserts `fitness_fn == "gt_score"` (a `sharpe` wiring is a finding, C-EVO9); (3) the significance threshold is a calibrated config constant (specs/04 §15 item 4 — not a hardcoded default); (4) the four components (μ / ln(z) / r² / σ_d) are each computed from the forward-window returns series, fed to the installed `GeneticOptimizationStrategy`.
- **Depends on:** none structurally beyond C3 (uses installed `GeneticOptimizationStrategy`).
- **Scope:** The custom GT-Score fitness implementation per §5.1 fed to `GeneticOptimizationStrategy`. Threshold config-exposed. ≤500 LOC; this is a named must-build (specs/11 §4.1).
- **Done when:** GT-Score computes the four-component formula on a returns series; the optimization config asserts `fitness_fn=="gt_score"` and a `sharpe` config fails the gate (C-EVO9 test); the significance threshold is a calibratable config value, not a literal.

### [W4-04] [V1] BUILD — GeneticOptimizationStrategy wiring (GT-Score-fed, LLM-as-mutation-guide)

- **Spec:** `specs/05 §8` (population / MAP-Elites mutation), `§3 stage 3` (StrategyCoder param-budget) · **Value-anchor:** D-RT2 — the population search is how Track A explores the hypothesis space; GT-Score keeps it from converging on luck and the EVOLVE-BLOCK guard keeps the LLM from mutating the harness it is graded against.
- **Invariants (4):** (1) the installed `GeneticOptimizationStrategy` is fed the GT-Score fitness (not Sharpe); (2) the LLM acts as mutation GUIDE only (never the fitness evaluator); (3) the StrategyCoder rejects candidates exceeding 20 named params (C-EVO2, §5.4); (4) the StrategyCoder mutates only the parameter surface (C-EVO4 EVOLVE-BLOCK — never the harness / fitness / data path).
- **Depends on:** W4-03 (GT-Score fitness), W4-02 (HypothesisCritic).
- **Scope:** Wire GT-Score into `GeneticOptimizationStrategy` + the StrategyCoder param-budget + the EVOLVE-BLOCK mutation guard. The coder is deterministic; the LLM guides mutation. ≤500 LOC.
- **Done when:** the strategy runs a population scored by GT-Score; a >20-param candidate is rejected (C-EVO2 test); a mutation touching the backtest/fitness/data path is hard-rejected (C-EVO4 test); the LLM guides mutation without evaluating fitness (structural check).

### [W4-04a] [V1] BUILD — Population-level multiple-testing correction (FDR/Bonferroni, C-EVO11)

- **Spec:** `specs/05 §5.3` (C-EVO11 population multiple-testing correction) · **Value-anchor:** D-RT2 — the GA explores thousands of candidates; without a family-wise correction across the population, the best-of-N looks significant by chance and a pure-noise survivor inherits capital.
- **Invariants (4):** (1) an FDR (Benjamini-Hochberg) or Bonferroni correction is applied across the GA candidate population's significance scores; (2) the trial count is sourced from `ExperimentTracker` child-runs (the nested-run count IS the trial count), never hand-set; (3) the correction is DISTINCT from per-candidate DSR deflation (W3-27) — it operates over the population, not one strategy's trial history; (4) deterministic — no LLM in the correction path.
- **Depends on:** W4-04 (GeneticOptimizationStrategy wiring), W4-03 (GT-Score).
- **Scope:** Apply a population-level FDR/Bonferroni correction over the GA candidate set, trial count from ExperimentTracker child-runs, gating which survivors are promotion-eligible. Deterministic statistic via the ML allowlist. ≤300 LOC.
- **Done when:** a population of pure-noise candidates yields zero corrected-significant survivors (C-EVO11 test); the trial count equals the ExperimentTracker child-run count; a genuinely-significant candidate survives; no LLM in the path.

### [W4-05] [V1] BUILD — Backtest aggregates-only tool guard (ToolValidationFunc, C-EVO3)

- **Spec:** `specs/05 §3.2` (C-EVO3), `specs/04 §10.2 test`, `§2` (C-LLM-FIRST-4) · **Value-anchor:** D-RT1 — a raw P&L series is a surface the LLM could mine for look-ahead; the aggregates-only guard is the structural defense against re-introducing leakage through the backtest tool boundary.
- **Invariants (3):** (1) the backtest tool returns ONLY allowlisted aggregate keys (GT-Score, walk-forward Sharpe, Calmar, max-drawdown, regime-stratified breakdown); (2) a raw-series / per-trade-ledger key is a hard rejection; (3) enforced via `ToolValidationFunc` on the tool definition (not an LLM decision).
- **Depends on:** W4-03 (GT-Score fitness); cross-domain → W1-52 (the NautilusTrader backtest node; this todo guards its tool boundary for the LLM).
- **Scope:** The `ToolValidationFunc` on the backtest tool asserting the returned dict carries only allowlisted aggregate keys. The Nautilus node itself is the validation domain's build; this todo owns the tool-boundary guard. ≤300 LOC.
- **Done when:** the backtest tool returns only aggregate keys; a planted raw-series key is hard-rejected by the ToolValidationFunc (C-EVO3 test); the guard is enforced at the tool implementation, not as an LLM decision (specs/04 §10.2 test passes).

---

## W4b — Track-B drift / retrain + promotion + fences

### [W4-06] [V1] BUILD — PostMortem agent (LLM failure-type, no `if pnl < 0` branch) + expedited timing

- **Spec:** `specs/05 §3 stage 6`, `§9`, `specs/04 §4.7` (postmortem) · flow-gap "[V1] expedited PostMortem timing" · **Value-anchor:** D-RT2 — postmortem self-critique on losers feeds the layered memory the next ideation cycle reasons over; expedited timing after a live failure closes the learning loop fast instead of waiting for the scheduled sweep.
- **Invariants (4):** (1) `failure_type` is an LLM OutputField, NEVER an `if pnl < 0` branch (specs/05 §9); (2) the lesson-routing decision is the LLM's (the memory write is dumb, stage 7); (3) an expedited trigger fires the postmortem after a live failure (timing config-driven — the flow-gap); (4) the routed lesson lands in the embargo-stamped layered memory.
- **Depends on:** W1-44 (Post-trade reflection), W1-45 (C10 evidence-tagged beliefs), W1-34 (Outcome-embargo write).
- **Scope:** The postmortem failure-classification agent + the expedited-trigger timing config + the LLM-decided memory-layer routing (the write itself is dumb + embargo-stamped). ≤500 LOC.
- **Done when:** `failure_type` is an LLM OutputField (redteam grep: no pnl-sign branch); an expedited trigger fires the postmortem post-live-failure per config; the LLM decides the memory layer and the write lands embargo-stamped.

### [W4-07] [V1] BUILD — Reflection accumulation (FeedbackSystem + LearningEngine)

- **Spec:** `specs/05 §8` (reflection accumulation), `§3 stage 7` · **Value-anchor:** D-RT2 — accumulated reflection is the compounding memory that makes the loop genuinely evolve rather than restart each cycle; this is the "got smarter without me coding it" substrate.
- **Invariants (3):** (1) uses installed `FeedbackSystem` + `LearningEngine` (not re-implemented); (2) accumulation routes through the layered embargo-stamped memory; (3) the layer-routing decision is the LLM's (the write is dumb).
- **Depends on:** W4-06 (PostMortem agent), W1-36 (Three-tier memory).
- **Scope:** Wire `FeedbackSystem`/`LearningEngine` to accumulate postmortem/reflection lessons into the layered memory. ≤300 LOC.
- **Done when:** a postmortem lesson accumulates via FeedbackSystem into the correct LLM-selected memory layer; the accumulated lesson is retrievable by the next ideation cycle (as-of-respecting); installed primitives used, not re-implemented.

### [W4-08] [V1] BUILD — StrategyNarrator (human-readable evolved-strategy explanation)

- **Spec:** `specs/05 §3 stage 5` (strategy_narrator), `specs/04 §4.7`, `§9.4` (HITL review input) · **Value-anchor:** the narration theme — the HITL reviewer (the founder) reads the narrator's plain-language explanation of what the evolved strategy does vs the prior version before approving any deployment.
- **Invariants (3):** (1) `LLMAgentNode` writes a plain-language diff (evolved vs prior); (2) the explanation feeds the always-required HITL gate (specs/04 §9.4); (3) narration is read-only (issues no order).
- **Depends on:** W4-04 (GeneticOptimizationStrategy wiring).
- **Scope:** The narrator agent producing a human-readable explanation of an evolved strategy vs its prior version, formatted for the HITL review packet. ≤300 LOC.
- **Done when:** the narrator emits a plain-language explanation of a strategy diff; the explanation is present in the HITL review packet; it is read-only (no execution import).

### [W4-09] [V1] BUILD — Promotion-through-HITL gate for evolved strategies (always required)

- **Spec:** `specs/04 §9.4`, `specs/05 §4` (forward-paper promotion), `§4.2` (rungs) · **Value-anchor:** D-RT1 — every evolved strategy MUST pass HITL_REQUIRED regardless of current autonomy level; the founder reviews original / modified / backtest-metrics / narrator before any paper deployment.
- **Invariants (4):** (1) any evolution-promoted strategy passes `HumanInLoopStrategy` + `ask_user_question` HITL regardless of autonomy level; (2) promotion cites a forward-paper track-record id, NOT a backtest metric (C-EVO5 — backtest rejects, never promotes); (3) the HITL approval lands a PACT audit record (specs/04 §9.4 test); (4) no evolution path reaches execution_prep without a logged HITL approval.
- **Depends on:** W4-08 (StrategyNarrator), W4-04 (GeneticOptimizationStrategy wiring); cross-domain → PACT autonomy ladder + audit (W3-11/W1-80), execution_prep (execution domain).
- **Scope:** The Kaizen-side HITL pause point (`HumanInLoopStrategy` + `ask_user_question`) for evolved-strategy promotion, presenting the §9.4 review packet (original / modified / metrics / narration). PACT provides the governance envelope; this todo owns the Kaizen pause + packet. ≤500 LOC.
- **Done when:** an evolved-strategy promotion invokes the HITL gate with the full review packet; a promotion record cites a forward-paper id (backtest-metric provenance in a promotion record fails, C-EVO5); no test path reaches execution_prep from the evolve loop without a logged HITL approval (specs/04 §9.4 test).

### [W4-09a] [V1] BUILD — New-strategy capital-throttle pre-trade gate (C-EVO8)

- **Spec:** `specs/05 §4.5` (C-EVO8 new-strategy capital throttle) · **Value-anchor:** D-RT2/D-RT4 — a freshly-promoted strategy has the shortest live track record and highest decay risk; it MUST enter at minimum-rung capital and earn its size, so a spurious winner cannot take large capital on day one.
- **Invariants (3):** (1) a newly-promoted strategy enters at the minimum-rung capital fraction regardless of its backtest/paper numbers; (2) a sub-N-day-live-track-record strategy sized above its rung cap fails a deterministic pre-trade gate (no LLM); (3) the throttle reads the live track-record length + the rung cap and composes into the `dispose` pre-trade path (never a post-hoc adjustment).
- **Depends on:** W4-09 (Promotion-through-HITL gate), W1-78 (`dispose`), W3-14 (rung-promotion gate).
- **Scope:** A deterministic pre-trade capital-throttle gate that caps a newly-promoted strategy at minimum-rung capital and scales with proven live track-record length; composes into the existing `dispose` gate. ≤300 LOC.
- **Done when:** a day-one promoted strategy is capped at minimum-rung capital (read-back); a request to size it above its rung cap before the track-record threshold is REJECTED with the failing gate named; the cap relaxes only as live track-record accrues (Tier-2, zero mock).

### [W4-10] [V1] BUILD — Model-version auto-demote + forward-clock reset reconciliation (C-EVO6)

- **Spec:** `specs/05 §4.3` (C-EVO6), `specs/06b §2` (clock reset) · flow-gap "[V1] D-RT1 multi-model A/B shadow" · **Value-anchor:** D-RT1 — a model-version bump shifts the knowledge boundary; the prior model's forward record must NOT transfer, or the leakage discipline silently breaks and a memorized model inherits autonomy it never earned.
- **Invariants (4):** (1) a startup + scheduled job compares each live strategy's recorded `model_version` against the active `.env` model id; (2) a mismatch with no demotion + clock-reset record is a finding; (3) the demotion is a structural config-branch on `model_version` inequality (permitted exception, NOT LLM reasoning); (4) the prior model's forward record does not transfer.
- **Depends on:** W4-09 (Promotion-through-HITL gate); cross-domain → PACT autonomy ladder (W3-11), `.env` model id (env-models.md).
- **Scope:** The reconciliation job comparing recorded vs active model_version, emitting demotion + clock-reset records on mismatch. Structural branch on version inequality. ≤500 LOC.
- **Done when:** a model_version mismatch auto-demotes one rung and resets the forward clock with an audit record (C-EVO6 test); a mismatch lacking the record is flagged a finding; the branch is config-structural (no LLM call); the prior forward record does not carry to the new version.

### [W4-11] [V1] BUILD — Monte Carlo robustness engine (block-bootstrap + regime-aware, ≥5,000 paths, custom)

- **Spec:** `specs/06a §5` (Monte Carlo methods + the [GAP] custom-build note), `specs/06a §3` (MC gate rows) · **Value-anchor:** D-RT4 — regime-aware Monte Carlo is a hard promotion gate; a strategy accidentally calibrated to one regime sequence (or with a sharp parameter peak) fails live; the §5 [GAP] note names this a custom build on NautilusTrader (no verified OSS regime-aware MC library found).
- **Invariants (6):** (1) block bootstrap (DEFAULT) draws blocks of 5–20 consecutive trades with replacement (preserves autocorrelation + vol clustering); (2) regime-aware mixes regime-segmented blocks in random order (the D-RT4 hard gate); (3) parameter perturbation ±5–15% (fragile = sharp peak); (4) timing-noise injection ±1–3 bars; (5) ≥5,000 paths for reporting (1,000 floor); (6) the gate reads MC 5th-%ile Sharpe > 0.5, 5th-%ile MaxDD < tier limit, P(ruin > 30%) < 0.01, |ΔSharpe| < 0.3.
- **Depends on:** W1-52 (NautilusTrader backtest node), W1-54 (DSR/PBO metrics — shared run-record).
- **Scope:** The Monte Carlo engine on top of the backtest node — block-bootstrap + regime-aware resampling + parameter perturbation + timing-noise, ≥5,000 paths, emitting the robustness distribution. This is the §5 [GAP] custom build. Stats via the ML allowlist, not bare scipy.
- **Done when:** the engine runs ≥5,000 paths on a fixture strategy and emits the four §3 MC gate metrics; a regime-fragile strategy fails the regime-aware 5th-%ile; a sharp-parameter-peak strategy fails the ±10% perturbation stability (|ΔSharpe| ≥ 0.3); the path-count is a verified numerical claim on the run record.

### [W4-12] [V1] BUILD — Performance-drift monitor (rolling-IC / CUSUM / drawdown, custom — DriftMonitor is covariate-only)

- **Spec:** `specs/11 §4.1` (performance-drift monitor must-build), `specs/06a §8` (alpha-decay auto-derisk, D-RT4) · **Value-anchor:** D-RT4 alpha-decay monitoring auto-derisks — `DriftMonitor` detects covariate shift but NOT performance decay; rolling-IC / CUSUM / drawdown drift is the signal that a once-proven edge is decaying and the strategy must be held / derisked.
- **Invariants (4):** (1) rolling information-coefficient, CUSUM, and drawdown drift are custom statistics (DriftMonitor is covariate-only — do NOT mis-use it for this); (2) the monitor is a scheduled Core-SDK sidecar (or upstream `kailash_ml` engine if pluggable), not in the hot path; (3) a drift breach feeds the alpha-decay auto-derisk / rung-hold; (4) reads resolve through the as-of contract (no leakage in the monitoring window).
- **Depends on:** W1-55 (Validation run-record audit-field contract — consumes the live-performance series); cross-domain → the live P&L / outcome store (execution / governance domains).
- **Scope:** The rolling-IC + CUSUM + drawdown-drift statistics as a scheduled sidecar consuming the live performance series, distinct from the covariate `DriftMonitor`. Emit a drift verdict the autonomy ladder reads for the auto-derisk / hold decision. Stats via the ML allowlist.
- **Done when:** against a synthetic decaying-IC series the monitor fires a drift verdict at the expected window; against a stable series it stays quiet; the verdict is recorded and a Tier-2 test confirms it triggers the rung-hold / auto-derisk path (cross-domain seam wired in W3-22); the monitor never runs in the gate hot path.

### [W4-12a] [V1] WIRE — Drift monitor → real live-P&L / outcome store (zero mock)

- **Spec:** `specs/11 §4.1` (performance-drift monitor), `specs/06a §8` (alpha-decay), C8 · **Value-anchor:** D-RT4 — the drift monitor is only honest if it reads the REAL live-performance series; a monitor fed synthetic data gives a false all-clear while a real edge decays.
- **Invariants (3):** (1) the rolling-IC / CUSUM / drawdown statistics consume the REAL live-performance / outcome series from the governance/outcome store, zero synthetic series; (2) reads resolve through the as-of contract (no leakage in the monitoring window, C8); (3) a real drift breach emits the verdict W3-22 reads for the auto-derisk / rung-hold action.
- **Depends on:** W4-12 (drift monitor build), W1-44 (post-trade reflection / outcome store), W1-04 (as-of read).
- **Scope:** Wire the W4-12 drift monitor's input to the real live-P&L / outcome store via the as-of contract; emit the real drift verdict into the W3-22 ladder-action seam. ≤200 LOC.
- **Done when:** the monitor computes drift over the REAL outcome series end-to-end (zero mock); a real decaying-IC live series fires the verdict and triggers the W3-22 rung-hold; reads route through the as-of contract (Tier-2).

### [W4-13] [V1] GATE — Track-A-is-the-headline anti-conflation lint (C-EVO1)

- **Spec:** `specs/05 §2.3` (C-EVO1), `§1` (D-RT2) · **Value-anchor:** D-RT2 — Track A (LLM hypothesis evolution) is the differentiator; Track B (classical retrain) is hygiene. A plan / doc that ranks Track B as the evolve mechanism is a USP misframe that re-anchors the whole product on the wrong axis.
- **Invariants (2):** (1) a docs/spec lint asserts the USP/value sections name Track A (LLM hypothesis evolution + reflection) as the differentiator; (2) any artifact ranking Track B retraining as the headline evolve mechanism is a finding.
- **Depends on:** W4-01 (StrategyIdeator), W4-06 (PostMortem) — the Track-A loop must exist before the lint is meaningful.
- **Scope:** A committed lint over the evolve-loop docs/specs asserting Track-A-as-headline. CI-runnable. ≤200 LOC.
- **Done when:** the lint passes against the merged W4 evolve loop; a planted Track-B-as-headline framing fails it; the lint runs in CI.

### [W4-14] [V1] GATE — RL-fence lint: no RL policy as evolve mechanism (C-EVO13) **(F3)**

- **Spec:** `specs/05 §6.2` (C-EVO13 RL scope fence) · **Value-anchor:** D-RT2 — even though RL is OUT of v1 scope, the fence is required: LLMs + classical signals own alpha; an RL policy wired into strategy generation or signal direction is a scope violation (non-stationarity makes RL unsuitable as the primary evolve mechanism). The fence prevents a future contributor silently re-positioning RL as the evolve engine.
- **Invariants (2):** (1) the lint asserts NO RL policy is positioned as the evolve mechanism — an RL policy wired into strategy generation or signal direction is a C-EVO13 scope violation / finding; (2) the fence is CI-runnable and required even though RL is out of v1 scope (RL owns execution-layer scope per `02-ml-quant-layer §10`, never alpha generation).
- **Depends on:** W4-01 (StrategyIdeator), W4-04 (GeneticOptimizationStrategy wiring).
- **Scope:** A committed lint asserting the C-EVO13 RL scope fence over the evolve-loop + signal-generation surfaces. Distinguishes a permitted execution-layer RL reference from a BLOCKED alpha-generation one. CI-runnable. ≤200 LOC.
- **Done when:** the lint passes against the merged W4 loop; a planted RL-policy-in-strategy-generation reference fails it (C-EVO13 test); the lint runs in CI. **Confirm C-EVO12's auto-derisk LADDER ACTION (not just detection) is owned by W3-22's WIRE todo** — W4-12 detects the drift; W3-22 fires the ladder action; the fence here does not absorb that wiring.

---

## W4c — Evolve / Outcome UI (UI Wave 5) + holistic redteam

### [W4-15] [V1] TEST — Evolve-loop overfitting + promotion-gate regression suite (Tier 2)

- **Spec:** `specs/05 §5` (OOS / multiple-testing), `§4.1–4.5` (promotion gates), `§3.2` (aggregates) · **Value-anchor:** D-RT1/D-RT2 — the evolve loop's defining risk is finding noise at scale (1,000 candidates → 50 spurious winners); GT-Score + OOS + promotion gates are the defenses and MUST be tested end-to-end, not asserted.
- **Invariants (4):** (1) GT-Score (not Sharpe) is asserted in the loop config (C-EVO9); (2) a backtest-metric in a promotion record fails (C-EVO5); (3) a raw-series backtest key is rejected (C-EVO3); (4) the StrategyCoder rejects >20 params (C-EVO2) and harness-path mutations (C-EVO4).
- **Depends on:** W4-01..W4-14 (all W4a/W4b BUILD + GATE todos).
- **Scope:** A Tier-2 regression suite (real evolve-loop wiring, no mock per testing.md) exercising the C-EVO promotion/overfitting gates with planted violations that MUST be caught. Lives in `tests/regression/` with `@pytest.mark.regression`. Probe-driven where it judges LLM output.
- **Done when:** each planted C-EVO violation (Sharpe-fitness, backtest-promotion, raw-series-key, >20-param, harness-mutation) fails its gate test; the suite collects and runs green on the clean path; probe-driven where it judges LLM output (not regex).

### [W4-16] [V1] TEST — Ladder Rung 2→3 walk + Rung-3 C9 minimums (W4 producers)

- **Spec:** `specs/08 §3`, `specs/09 §5`, `specs/06a §8` · **Value-anchor:** D4 / D-RT3 — Rung 3 is the bounded-autonomy milestone; the walk from Rung 2→3 must be objective-gated end-to-end with the Rung-3 C9 supervisory minimums in place. (Per F2, the Rung 2→3 walk lives HERE, not in W3 — Rung 3 is a W4 deliverable, so a W3 test must not require W4 producers.)
- **Invariants (4):** (1) the Rung 2→3 promotion walk fires every named gate on real data (CI-Sharpe lower-bound, OQS, D-RT1 forward-clock, drawdown-persistence, signed widening); (2) the Rung-3 C9 own-account minimums (C9-1..C9-4) are satisfied before Rung-3 execution; (3) an unsigned/expired envelope or a rung-skip raises the typed error; (4) the LLM track is gated separately from classical.
- **Depends on:** W3-26 (ladder-promotion integration walk Rung 0→1→2), W4-09 (Promotion-through-HITL gate), W4-11 (Monte Carlo robustness), W1-83 (C9 own-account minimums).
- **Scope:** The Tier-2 integration suite walking Rung 2→3 against real PACT objects (no gate mocking), asserting the Rung-3 C9 minimums. Behavioral assertions, not source-grep.
- **Done when:** the suite walks Rung 2→3 with each gate firing on real data; the four Rung-3 C9 minimums pass; an unsigned-envelope / rung-skip path raises the typed error; the LLM and classical tracks are gated separately.

### [W4-17] [V1] BUILD — Outcome Review card (S7) render **(F1 split — render-only acceptance)**

- **Spec:** `specs/uiux §3-S7`, `§4.6`, `specs/03` · **Value-anchor:** founder happiness — "the desk remembers, and it's honest about luck"; symmetric calibration (a loss gets "the thesis was sound, the regime turned," a win gets "don't over-update on one win").
- **Invariants (3):** (1) renders before today's queue when a trade closed; signed result + thesis-was + what-happened + what-the-desk-got-right + what-to-watch; (2) symmetric calibration framing (win and loss both get honest framing, never blame/celebration); (3) empty = no card if nothing closed; embargo note when recorded-with-embargo. Render-only — data wired in W4-18.
- **Depends on:** W2-02 (app shell), W3-34 (B5 Audit Anchor render — the outcome card links to the full anchor).
- **Scope:** Render the S7 Outcome Review card structure from a sample typed outcome object: header / signed-result / thesis-was / what-happened / what-got-right / what-to-watch, with the symmetric calibration framing and the audit-anchor link. Render only; the post-trade-reflection read-path is W4-18.
- **Done when:** a sample outcome renders the card with symmetric framing; no card renders when nothing closed; the audit-anchor link target resolves; `/i-audit` passes for the rendered card.

### [W4-18] [V1] WIRE — Outcome card → post-trade-reflection read-path **(F1 split — 'zero mock' acceptance)**

- **Spec:** `specs/uiux §3-S7`, `specs/04 §9.6`, `specs/03` · **Value-anchor:** founder trust — the calibration is only honest if it reads the real post-trade reflection data; a fabricated "the thesis was sound" is the same bug as a mock UI.
- **Invariants (3):** (1) the card reads the real post-trade-reflection / outcome-store read-handler (zero mock); (2) symmetric calibration is derived from real reflection fields, never templated copy; (3) read-only — never an order channel.
- **Depends on:** W4-17 (Outcome Review card render), W1-44 (Post-trade reflection agent → embargo-stamped episodic write).
- **Scope:** Wire the Outcome card to the real post-trade-reflection read-path so a real closed trade renders real symmetric-calibration data. Zero mock.
- **Done when:** a real closed trade renders an outcome card with symmetric framing from real reflection data (zero mock); no card renders when nothing closed; the audit-anchor link resolves to the real anchor.

### [W4-19] [V1] BUILD — Evolve scoreboard (S6 minimal) render **(F1 split — render-only acceptance)**

- **Spec:** `specs/uiux §3-S6`, `D4`, `specs/05`, `specs/03` · **Value-anchor:** founder happiness #3 "it got smarter without me coding it" + the hit-rate-defense — the visible "desk's hit-rate on YOUR watchlist" is the defense against consistently-wrong-hypotheses churn.
- **Invariants (3):** (1) the backtest-is-a-filter-not-a-proof banner is always present (no promotion on backtest performance); the hit-rate scoreboard shows surfaced-ideas / win-rate / avg-return / precision on the founder's watchlist; (2) the live-paper hypothesis list is READ-ONLY (testability / expiry / failure-modes / what-learned / status); a leakage-flagged hypothesis renders paused, linking to S9; (3) rich hypothesis-authoring / parameter UI is PHASE-2+ (not built). Render-only — data wired in W4-20.
- **Depends on:** W2-02 (app shell), W3-32 (Risk banner render — the leakage-flag link target).
- **Scope:** Render the minimal Evolve surface: filter-banner + hit-rate scoreboard + read-only live-paper hypothesis list. No authoring UI. Render only; the GT-Score / evolve-outcome read-path is W4-20.
- **Done when:** the scoreboard structure + filter banner render from a sample object; the hypothesis list renders read-only with the S9 leakage-pause link; no authoring UI exists; `/i-audit` passes.

### [W4-20] [V1] WIRE — Evolve scoreboard → GT-Score / evolve-outcome read-path **(F1 split — 'zero mock' acceptance)**

- **Spec:** `specs/uiux §3-S6`, `specs/05`, `specs/03` · **Value-anchor:** founder trust — the "got smarter" claim must read the real GT-Score hit-rate on the founder's actual watchlist; a fabricated scoreboard is a mock-data bug presented as evolution.
- **Invariants (3):** (1) the scoreboard reads the real GT-Score hit-rate read-path + the evolve-outcome store (zero mock); (2) the hypothesis list reads real live-paper status; a promotable hypothesis routes through HITL (never auto-promotes); (3) read-only — no order/authoring path.
- **Depends on:** W4-19 (Evolve scoreboard render), W4-03 (GT-Score fitness — produces the score), W4-07 (Reflection accumulation — the evolve-outcome store).
- **Scope:** Wire the scoreboard to the real GT-Score hit-rate read-path + the evolve-outcome store. Zero mock.
- **Done when:** the scoreboard shows the real desk hit-rate on the founder's watchlist (real data, zero mock); the hypothesis list reads real live-paper status; a promotable hypothesis routes through HITL not auto-promote; a leakage-flagged hypothesis renders paused with the S9 link.

### [W4-21] [V1] GATE — UI Wave 5 /i-audit slop gate

- **Spec:** `specs/uiux §5.3B`, `§5.3C` · **Value-anchor:** D5 RATIFIED — the Outcome/Evolve surfaces must inherit the same density/type/color precedent the Decision Packet set in W2; slop caught here forces re-polishing, so the wave-end gate is front-loaded insurance.
- **Invariants (2):** (1) `/i-audit` runs at UI Wave 5 merge (FAIL = 3+ fingerprints blocks the wave); (2) the §5.3C 7-point checklist incl. the greyscale check (Outcome/Evolve surfaces lose zero load-bearing meaning) is the pass/fail gate.
- **Depends on:** W4-17 (Outcome card render), W4-19 (Evolve scoreboard render).
- **Scope:** Wire `/i-audit` into the UI Wave 5 merge gate with the greyscale check as a named line item with an executing owner.
- **Done when:** the wave merge is gated on `/i-audit` (0–2 fingerprints PASS); the greyscale check passes (Outcome/Evolve surfaces survive greyscale); the Outcome/Evolve precedent is consistent with the W2 packet precedent.

### [W4-22] [V1] TEST — Holistic post-multi-wave redteam (≥3 reviewers, union of merged PRs)

- **Spec:** `rules/agents.md` (holistic post-multi-wave redteam MUST), `wave-loop.md` · **Value-anchor:** the plan ships across ≥3 sharded waves (W1/W2/W3/W4); per-shard redteams see only their own diff, so cross-shard invariant breaks (a spine-leak invariant silently relaxed three waves later) are invisible to each. This is the structural defense before the plan is declared converged.
- **Invariants (4):** (1) ≥3 parallel reviewers (reviewer + security-reviewer + closure-parity verifier) scoped to the UNION of all merged W1–W4 PRs, not the latest shard's diff; (2) every dispatched reviewer returns a ran/evidence signal — an errored/empty/timed-out return is ZERO evidence, re-run, never counted clean (evidence-first MUST-3); (3) closure-parity verifier has Bash + Read (gh pr view / pytest --collect-only / grep / ast.parse); (4) cross-shard invariant breaks (bitemporal spine leak, embargo bypass, gate-anchor drift, ladder self-promotion) are explicitly swept across the union.
- **Depends on:** W4-15, W4-16, W3-23 (autonomy-ladder suite), W1-87 (bitemporal spine regression).
- **Scope:** ONE holistic redteam round across all merged W1–W4 shards on main — parallel reviewers scoped to the union of merged PRs, with the mechanical AST/grep cross-shard invariant sweep. This is the G(W4→W5) milestone gate.
- **Done when:** ≥3 reviewers run genuinely (each returns evidence; throttled returns re-run, never counted clean); the cross-shard invariant sweep finds zero relaxed invariants across the union; the plan is declared converged only after every reviewer genuinely ran; this gate is green before any PROVISIONAL W5 work re-shards.

---

**Cross-domain dependency note for the synthesizer:** W4-09 (Promotion-HITL) + W4-10 (model-version demote) depend on the GOVERNANCE/PACT domain (autonomy ladder W3-11, immutable audit W1-80) — Kaizen owns the pause point (`HumanInLoopStrategy`+`ask_user_question`); PACT owns the governance envelope + audit anchor. W4-05 (backtest aggregates-guard) wraps the validation-domain NautilusTrader node (W1-52) at its tool boundary. W4-12 (drift monitor) DETECTS; **W3-22 fires the C-EVO12 auto-derisk LADDER ACTION** (the F3 confirmation: detection ≠ action — keep them in separate todos). W4-18/W4-20 (Outcome/Evolve WIRE) read the post-trade-reflection (W1-44) + GT-Score (W4-03) read-paths. W4-22 is the single inter-wave gate between W4 and the PROVISIONAL W5 — do not let any W5 todo merge before it is green.
