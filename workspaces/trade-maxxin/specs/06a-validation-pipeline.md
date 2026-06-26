# Backtesting & Validation Pipeline — The Proven-Edge Gate

**Domain:** the validation discipline that decides whether a strategy is allowed to touch capital —
the moat-enabler (D-RT2). Event-driven simulation, walk-forward + combinatorial purged CV, realistic
cost/slippage/impact/survivorship modelling, the PBO/DSR go/no-go metrics, the audit-record contract,
and the proven-edge gate (the autonomy ladder). **Authority:** `01-analysis/00-scoping.md` (LOCKED
D1–D4) + `02-plans/00-decisions-ratified.md` (D-RT1..4, still-binding C-constraints). **Substrate:**
NautilusTrader (event-driven engine, research↔live parity) + Kailash Core SDK (validation-pipeline
orchestration) + DataFlow point-in-time store (the only as-of source).

**Entry point for the validation domain.** This file (`06a`) owns the pipeline: engine, level stack,
costs, Monte Carlo, the hot-store seam, audit fields, the proven-edge gate, the C4 anchor, the
C-constraint index, and cross-spec seams. Its sibling **`06b-llm-leakage-control.md`** owns the
critical, novel LLM hindsight-leakage control (the engineering half of D-RT1, the moat-enabler of
D-RT2) — §6 of the validation domain. Read `06b` for any LLM-component validation question.

**Why this domain is load-bearing.** D4 is explicit: "each rung is earned by proven edge." A leaky
validation regime means every "proven" strategy is an artifact, not an edge — and per D-RT2 the
leakage discipline is precisely the moat: our LLM-alpha is defensible because we validate it
leakage-free while competitors ship a backtest mirage. The discipline is the engineering half of
D-RT1; the USP is the alpha + evolve loop it protects.

---

## 1. The Bias Taxonomy — Five Failure Modes, Each Structurally Blocked

Backtesting asks: *would this strategy have worked given ONLY the information available at each past
moment?* Five failure modes inflate apparent performance. Each MUST be blocked at the framework
level, NOT by developer discipline (`01-research/05` §9.2).

| # | Bias | Structural defense | Owner |
| - | ---- | ------------------ | ----- |
| 1 | **Lookahead** — strategy uses data unavailable at decision time | The as-of read contract (`01-data-spine.md` §1) at the data layer + NautilusTrader's `ts_init`-ordered event clock at the simulation layer | data-spine + this spec |
| 2 | **Survivorship** — universe filtered to instruments that survived | As-of `UniverseMembership` filter (`01-data-spine.md` §7); dead instruments retained to final trading date | data-spine |
| 3 | **Overfitting / multiple-testing** — best-of-N selected by chance | CPCV + DSR + PBO (§3 below); pre-registered falsifiable hypotheses | this spec |
| 4 | **Transaction-cost unrealism** — costs/slippage/impact ignored | Per-asset-class cost model in the engine (§4 below) | this spec |
| 5 | **LLM hindsight leakage** — LLM parametric memory contains post-hoc outcome knowledge | Post-cutoff-only LLM validation + frozen-knowledge protocol + forward-live-paper requirement | **`06b`** |

Bias 5 is **uniquely severe and irreducible from pretrained models** — it is the reason D-RT1 exists.
It gets first-class treatment in its own file, `06b-llm-leakage-control.md`.

---

## 2. The Engine — NautilusTrader (research↔live parity)

NautilusTrader is the **primary** backtesting engine. The load-bearing property: a single codebase
runs backtest, paper, and live with no strategy-code change — eliminating the research-to-production
gap that is the largest hidden source of backtest-to-live performance decay (`01-research/05` §1.1, §4).

**Binding engine properties (NAMED + TESTABLE):**

- **`ts_init`-ordered event clock.** Strategies subscribe only to `ts_init`-ordered data; the engine
  forbids access to any event with a `ts_init` in the future relative to the simulation clock. Bar
  data MUST be timestamped at bar **close**, never open (`01-research/05` §2.1). This is the
  simulation-layer twin of the data-layer as-of contract — both MUST hold.
- **Immutable historical order book.** Fills do not mutate the underlying book snapshot, sidestepping
  the mutate-book lookahead class.
- **Catalog is write/replay-only (C8).** NautilusTrader's catalog is the simulation-hot store; it is
  NEVER the source for an as-of decision-time read. The DataFlow canonical store is the ONLY as-of
  source (`01-data-spine.md` §10, `02-instrument-execution.md` §10). Restated as a binding section in
  §6 of this spec because the validation pipeline is where the seam is most easily violated.

**Engine roles (the discovery→fidelity ladder):**

| Engine | Role | Lookahead posture |
| ------ | ---- | ----------------- |
| VectorBT Pro | Level-1 parameter-sweep / signal triage ONLY | Vectorized → silent-future-value risk; NEVER the final-truth backtest |
| NautilusTrader | Levels 2–3 event-driven truth backtest + paper + live | Event-clock enforced; the authority |
| LEAN | Equity/ETF/futures fundamental cross-check (optional) | Point-in-time datasets |

VectorBT output is a triage signal, never a promotion verdict. A strategy promoted on a VectorBT
result without an event-driven NautilusTrader re-run is BLOCKED.

---

## 3. The Validation Level Stack + Go/No-Go Metrics (NAMED + TESTABLE)

The validation pipeline is a Kailash Core SDK workflow (`01-research/05` §7.2): each level is a node;
the workflow is composable and reused across strategies. Levels run in order; a level's gate MUST
pass before the next launches.

```
Level 1 — VectorBT Pro parameter sweep        → triage only; flag best-N survivors
Level 2 — Walk-Forward on NautilusTrader       → ≥3 contiguous OOS windows, realistic costs
Level 3 — CPCV on NautilusTrader               → purge + embargo; compute PBO, DSR
Level 4 — Monte Carlo stress (≥5,000 paths)    → robustness distribution
Level 5 — Forward live-paper on live infra     → 06b §4 (the ONLY rung an LLM strategy can clear)
```

**Walk-Forward (WF):** sequential in-sample/out-of-sample windows, re-optimize on IS, evaluate on
OOS, roll forward. Minimum **3 OOS windows, contiguous, never cherry-picked**. WF alone is a
single-path estimate (high variance) — necessary but NOT sufficient.

**Combinatorial Purged CV (CPCV):** multiple train/test combinations from sequential blocks with
**purging** (remove training observations whose label horizon overlaps the test period) and
**embargo** (remove observations immediately after the test period). Produces multiple backtest
paths. CPCV is the standard, not WF alone (`01-research/05` §2.3).

**The go/no-go metrics — binding thresholds:**

| Metric | Definition | Gate |
| ------ | ---------- | ---- |
| **DSR** (Deflated Sharpe Ratio) | Sharpe corrected for number-of-trials selection bias AND non-normal returns (Bailey & López de Prado) | **DSR > 1.0** |
| **PBO** (Probability of Backtest Overfitting) | P(selected strategy is an overfitting artifact), via CPCV | **PBO < 0.25** |
| Monte Carlo 5th-%ile Sharpe | over ≥5,000 paths (block-bootstrap default) | **> 0.5** |
| Monte Carlo 5th-%ile Max Drawdown | over ≥5,000 paths | **< position-tier drawdown limit** |
| Monte Carlo P(ruin > 30% loss) | over ≥5,000 paths | **< 0.01** |
| Parameter-perturbation stability | Sharpe across ±10% parameter perturbation | **\|ΔSharpe\| < 0.3** |

**Number-of-trials accounting (binding, anti-overfitting):** the DSR's trial count MUST be the TRUE
count of parameter combinations and variants tested across Levels 1–3 — not the count of "final"
runs. Under-reporting the trial count silently inflates the DSR; the trial counter is a recorded
parameter of every strategy run (§7 audit fields). A raw Sharpe of 1.5 selected from 100 tested
variants may have a DSR near zero — the DSR is what the gate reads, never the raw Sharpe.

**Anti-data-snooping discipline (binding):** every strategy hypothesis MUST be stated as a falsifiable
claim BEFORE examining in-sample data (literature basis → mechanism → empirical test, NEVER observed
pattern → rationalization → test). The final OOS period MUST NEVER be touched during development; one
look contaminates it. The LLM is a hypothesis GENERATOR challenged by classical testing, never an
authority on whether a pattern is real (`01-research/05` §2.5).

---

## 4. Cost / Slippage / Impact / Survivorship Modelling (NAMED + TESTABLE)

Slippage can consume up to ~40% of expected returns in leveraged strategies; optimistic vs realistic
cost modelling is often the entire difference between a 15% and a 9% annual return (`01-research/05`
§2.4). Modelled in the NautilusTrader cost model, per asset class:

| Asset | Commission | Spread | Impact model |
| ----- | ---------- | ------ | ------------ |
| Crypto (Binance) | 0.04% maker / 0.10% taker | 0.01–0.1% (regime-varying) | `impact = σ × sqrt(Q/ADV)` (square-root) |
| FX (spot/CFD) | 0.5–2 pips | bid-ask embedded | linear for retail size |
| Equities | $0–0.005/share | 0.02–0.1% | Almgren-Chriss for >0.5% ADV |
| ETFs | $0 | 0.01–0.05% | minimal for large ETFs |
| Futures | $0.5–2/contract | tick size | linear participation |

**Binding cost-model rules:**

- A **fixed flat slippage** (e.g. a constant 0.1%) is BLOCKED — it systematically understates cost
  for smaller/less-liquid assets. Spread MUST be regime-varying (widens off-hours / news / low-vol).
- Crypto perpetual strategies MUST settle **point-in-time funding rates** from `FundingRateUpdate`
  data; a backtest that omits funding overstates long-perp returns dramatically (funding can reach
  0.3%/8h ≈ 100%+ annualized in strong trends).
- Intraday (1-min) crypto: assume **≥1–2 ticks additional slippage per trade** on top of the
  half-spread as a conservative floor.
- Market impact is asymmetric across venues; a large sell on a thin venue moves price more than the
  same sell on Binance (ties to C6 per-venue caps, `02-instrument-execution.md` §9).

**Survivorship (cross-reference, not restated):** the as-of `UniverseMembership` filter at the data
layer (`01-data-spine.md` §7) is the structural defense — dead instruments retained to final trading
date, universe filtered to instruments listed as-of the historical step. The validation pipeline MUST
construct every universe via that as-of filter; a backtest universe built from today's surviving
tickers is BLOCKED (crypto: ~58% of tokens are dead and are systematically the worst performers).

---

## 5. Monte Carlo Robustness (NAMED + TESTABLE)

After WF + CPCV, Monte Carlo stress-tests the performance distribution under synthetic scenarios
(`01-research/05` §3). Methods, in order of default preference:

- **Block bootstrap** (DEFAULT) — draw blocks of 5–20 consecutive trades with replacement;
  preserves short-term autocorrelation + volatility clustering. Preferred over IID resampling because
  trades cluster (trend strategies have correlated wins).
- **Regime-aware** — mix regime-segmented blocks in random order; ensures the strategy is not
  accidentally calibrated to one regime sequence (a hard promotion gate per D-RT4).
- **Parameter perturbation** — ±5–15% around the optimum; a fragile strategy has a sharp peak and
  will not survive live parameter drift.
- **Timing-noise injection** — shift entry/exit ±1–3 bars; robustness to fill imprecision.

Minimum **5,000 paths** for reporting (1,000 floor for stability). The pass criteria are the Monte
Carlo rows in §3's metric table. **[GAP, for /todos]:** no verified open-source regime-aware Monte
Carlo library was found; this is a custom build on top of NautilusTrader (`01-research/05` §8 item 5).
This gap is recorded as a `/todos` work item, NOT as a spec hedge (`spec-accuracy.md` Rule 4).

---

## 6. C8 — The Hot-Store Seam (NAMED + TESTABLE)

The validation pipeline is where the hot-store seam is most easily violated, so it is restated here
as a binding gate (owned canonically by `01-data-spine.md` §10 / `02-instrument-execution.md` §10):

> **DataFlow canonical store is the ONLY source for any as-of decision-time read. The NautilusTrader
> catalog is write/replay-only.**

- A backtest read that resolves an as-of decision input from the NautilusTrader catalog instead of the
  DataFlow as-of contract is BLOCKED — the catalog has no `transaction_time` knowledge-boundary
  semantics and would silently reintroduce lookahead.
- The catalog is populated FROM the canonical store (or from raw feeds) and replayed for simulation
  speed; it is never the decision-time truth.
- **Testable:** a Tier-2 test asserts that the validation pipeline's as-of resolver reads exclusively
  through the DataFlow as-of path (`_market_sql.py`, `01-data-spine.md` §3) and that no catalog read
  participates in an as-of decision.

---

## 7. Audit Fields — Every Strategy Run Is a Recorded Artifact (NAMED + TESTABLE)

Every validation run MUST persist a record (via DataFlow, governed by PACT for the fund-path audit
trail — C9 / D4). The record is what makes the proven-edge gate auditable and what the eventual
RIA/fund path requires. Mandatory fields:

| Field | Purpose |
| ----- | ------- |
| `strategy_id`, `run_id`, `git_sha` | identity + reproducibility |
| `model_version`, `model_cutoff_date` | LLM knowledge-boundary tracking (`06b` §2); reset trigger |
| `trial_count` | TRUE number-of-trials for the DSR (§3); under-count BLOCKED |
| `dsr`, `pbo`, `mc_5pct_sharpe`, `mc_5pct_maxdd`, `mc_p_ruin`, `param_stability` | the go/no-go metric values |
| `is_window`, `oos_window`, `oos_touched_count` | OOS contamination guard (must be 1 at gate time) |
| `shapley_dclr`, `control_run_passed`, `control_run_executed` | LLM-leakage evidence (`06b` §3.4, §4) |
| `cost_model_version`, `funding_settled` (crypto perps) | cost-realism provenance (§4) |
| `rung`, `approved_by`, `approved_at` | autonomy-ladder promotion audit (§8) |

A run missing any LLM-leakage field for an LLM-bearing strategy is incomplete and CANNOT clear the
gate. PACT owns the immutable promotion audit trail; DataFlow owns the run-record store
(`01-research/05` §7.5, cross-spec seam to the governance spec).

---

## 8. The Proven-Edge Gate — Rung-1 Entry Assessment + the Autonomy Ladder (NAMED + TESTABLE)

This operationalizes D4 ("each rung earned by proven edge"). The ladder gates are **CI-aware,
pre-committed** (C5) — even single-operator, the founder is owner + approver + beneficiary, so the
gates are objective and machine-checked, not discretionary.

```
Rung 0 — Hypothesis       falsifiable claim + mechanism stated; IS dataset locked, no peeking
Rung 1 — In-Sample (IS)   VectorBT sweep on IS only; WF within IS; DSR + PBO computed
                          GATE: DSR > 1.0  AND  PBO < 0.25
Rung 2 — Out-of-Sample    NautilusTrader event-driven OOS backtest; realistic costs; MC (5,000)
                          GATE: OOS Sharpe > 0.8  AND  MaxDD < tier limit  AND  MC 5th-%ile pass
                          (OOS period NEVER revisited after this point)
Rung 3 — Forward Paper    live infra, no capital; real routing/risk/position tracking
                          ── THE ONLY RUNG AN LLM STRATEGY CAN CLEAR (06b §2) ──
                          duration ≥ 3 months OR 200 completed trades (whichever longer)
                          GATE: live Sharpe > 0.5  AND  slippage within 20% of cost model
                                AND  zero infra failures causing missed signals
Rung 4 — Bounded Live     minimum size; daily loss ≤ 2% deployed; single position ≤ 20% deployed
                          90-day review; GATE: live Sharpe > 0.6  AND  DD ≤ 110% backtest MaxDD
                          AND  live-vs-paper Sharpe delta within 15%
Rung 5 — Full / Meta      meta-allocator capital by Sharpe/correlation contribution;
                          PACT autonomy governance; ongoing Sharpe-decay + regime monitoring
```

**The Rung-1 entry assessment (concrete definition).** A strategy ENTERS the ladder at Rung 1 only
when ALL hold:
1. A falsifiable hypothesis with a stated mechanism exists (Rung-0 artifact), authored BEFORE IS data
   was examined.
2. The IS dataset is locked and the OOS period is untouched (`oos_touched_count == 0`).
3. The Level-1→3 pipeline (§3) has run and produced `DSR > 1.0 AND PBO < 0.25` on the IS evidence,
   with the TRUE `trial_count` recorded.
4. For an LLM-bearing strategy: the `06b` §4 no-news control PASSED on the current model version, and
   `shapley_dclr ≤ 0.3` on every diagnostic evaluation period.

A strategy failing any of (1)–(4) does NOT enter the ladder. No strategy skips rungs. Every promotion
is PACT-recorded (§7). **Regime-stratified performance is a hard promotion gate (D-RT4)** — a strategy
that clears overall but fails in a specific regime is held at its current rung until recalibrated.

**Forward-only autonomy clock (D-RT1, binding):** the LLM strategy's rung-earning track record is
measured on FORWARD live-paper time only, and resets to zero on every model-version upgrade
(`06b` §2). The backtest never advances an LLM strategy's clock.

---

## 9. C4 — Honest Performance Anchor (the planning anchor, NOT the sales narrative)

The planning anchor for a single well-constructed strategy is **gross Sharpe 0.8–1.5**
(`02-plans/00-decisions-ratified.md` C4; `01-research/10` §6.3). Binding framing per D-RT2:

- This band is **build-time expectation-setting**, NOT the USP. The USP leads with LLM-alpha + the
  self-evolving loop (D-RT2); the honest band does not conflict with that — it disciplines the
  engineering, not the story.
- **After costs:** target ~0.5–1.0 for intraday, ~0.8–1.5 for multi-day systematic. The desk's high
  Sharpe comes from **compounding many small uncorrelated edges across strategies** (the
  meta-allocator's job, `03-strategies.md` §6), NOT from any single strategy being exceptional.
- A validation result reporting a single-strategy gross Sharpe materially above this band is a
  **leakage red flag** — it triggers a mandatory re-audit of the as-of contract, the cost model, the
  trial count, and (for LLM strategies) the no-news control (`06b` §4) BEFORE the result is trusted.
  Suspiciously high is suspiciously leaky until proven otherwise.

---

## 10. Testing Discipline (Tier 2/3, real infra, NO mocking)

Per `testing.md` (real infrastructure for Tier 2/3, every write verified with read-back) and
`probe-driven-verification.md` (semantic verdicts are probe-driven):

- **As-of leakage regression (the #1 test).** Write a fact at `transaction_time=T1`, write a
  correction at `T2>T1`, assert the `as_of=T1` validation read returns the ORIGINAL and `as_of=T2`
  returns the CORRECTION (the structural lookahead defense, shared with `01-data-spine.md` §11).
- **Catalog-isolation test (C8).** Assert no NautilusTrader catalog read participates in an as-of
  decision-time resolution (§6).
- **DSR/PBO numeric tests.** Against a known-overfit synthetic strategy, assert PBO > 0.25 and DSR
  near zero — the metrics MUST flag a deliberately overfit input.
- **No-news control test (`06b` §4).** A seeded LLM stub that "leaks" a known outcome MUST trip the
  above-chance control; a stub at true chance MUST pass. The verdict is a **probe**, never a regex
  over the agent's rationale (`probe-driven-verification.md` MUST-1).
- **Trial-count integrity.** Assert the recorded `trial_count` equals the true count of variants run
  across Levels 1–3 (under-count silently inflates DSR).
- **Numerical claims** (test counts, path counts) in any session note are produced by a verifying
  command at write time, never hand-typed (`testing.md`).

---

## 11. C-Constraint Testability Index (so /redteam can verify code matches)

| Constraint | Where | Testable assertion |
| ---------- | ----- | ------------------ |
| **D-RT1** LLM earns rungs on forward live-paper only; version-upgrade resets clock | `06b` §2, §8 | LLM strategy cannot reach Rung ≥4 without forward live-paper record; upgrade zeroes the clock |
| **D-RT2** leakage discipline is the moat-enabler | `06b` §1/§6, §9 | the leakage controls exist and gate promotion; band is build-anchor not USP |
| **D-RT4** regime-stratified performance is a hard promotion gate; alpha-decay auto-derisks | §5, §8 | regime-aware MC required; regime-failing strategy held at rung |
| **C3** framework import-verification sweep = GO/NO-GO first shard | (owned `01-data-spine.md` §9) | the validation pipeline depends on it; referenced |
| **C4** honest gross Sharpe 0.8–1.5 planning anchor | §9 | above-band single-strategy result triggers mandatory re-audit |
| **C5** CI-aware, pre-committed autonomy-ladder gates | `06b` §4, §8 | ladder gates + no-news control run in CI; pre-committed thresholds |
| **C8** hot-store seam (DataFlow-only as-of; catalog replay-only) | §2, §6 | catalog-isolation Tier-2 test |
| **C9** own-account autonomy → CFTC-166.3-shaped minimums | §7, §8 | PACT-recorded immutable promotion + run-record audit trail |
| **C10** deep-memory beliefs evidence-tagged + scheduled audit | `06b` §3.4, §7 | Shapley-DCLR claim-extraction audit; control on a scheduled cadence |

---

## 12. Cross-Spec Seams (owned elsewhere — referenced, not restated)

- **LLM hindsight-leakage control (the §6 critical section of this domain)** → `06b-llm-leakage-control.md`.
- **As-of read contract, bitemporal schema, `_market_sql.py` seam, survivorship universe filter** →
  `01-data-spine.md` §1/§2/§3/§7. This spec consumes them; it does not redefine them.
- **Paper-trading infrastructure + D-RT3 pre-trade risk gate + C6 venue caps** →
  `02-instrument-execution.md` §11/§8/§9. Rung-3/4 run on that infra.
- **Classical signal layer, LLM↔Classical typed handoff, meta-allocator, honest IC** →
  `03-strategies.md` §3/§5/§6/§8. The validation gate evaluates the strategies that spec defines.
- **PACT autonomy governance + immutable audit trail (C9/D4)** → the governance spec. This spec
  produces the run-records and promotion verdicts PACT records.
