# LLM Hindsight-Leakage Control — The Moat-Enabler (D-RT1)

**Domain:** the most critical and novel control in the validation regime — preventing LLM parametric
hindsight from contaminating any judgment about a strategy's edge. This is §6 (and the §10 leakage
red-flag framing) of the validation domain, split out because it is the highest-churn, most
self-contained, and most consequential surface. **Authority:** `01-analysis/00-scoping.md` (LOCKED
D1–D4) + `02-plans/00-decisions-ratified.md` (**D-RT1** verbatim, **D-RT2** moat framing, C5/C10).
**Sibling:** `06a-validation-pipeline.md` owns the engine, level stack, costs, Monte Carlo, gate,
audit fields, and C4 anchor. Read `06a` first for the pipeline this control plugs into.

**Why this is THE critical section.** This control is the engineering half of D-RT1 (the
non-negotiable retained from the red team) and the moat-enabler of D-RT2 (our LLM-alpha is defensible
precisely because we validate it leakage-free while 18/19 competitors ship a backtest mirage). Every
clause here is a binding, testable gate so `/redteam` can verify the code matches.

---

## 1. The Problem (why it is irreducible)

Pretrained LLMs contain post-hoc knowledge of historical market events. Asked "what drove the BTC
rally in Nov 2021?", the model does not reason from contemporaneous data — it recalls thousands of
retrospective articles written AFTER the outcome. This operates through **parametric memory**, not
verbatim memorization, making it impossible to fully eliminate from a pretrained model
(`01-research/05` §5.1). Research evidence ("Profit Mirage", arXiv:2510.07920): LLM trading systems
reporting double/triple-digit backtest returns collapse to statistically-zero returns when tested on
dates strictly after the model's knowledge cutoff.

**Prompt-based guidance is INSUFFICIENT and BLOCKED as a sole defense.** Telling the LLM "pretend it
is March 2020, you do not know the future" reduces decision-critical leakage by only 25–30%; LLMs
cannot reliably self-assess the temporal validity of their own knowledge (`01-research/05` §5.2). Any
control that relies on instructing the LLM to ignore its own memory is BLOCKED as a standalone defense.

---

## 2. The Forward-Live-Paper Requirement (the absolute rule)

> **No LLM strategy can clear the proven-edge gate on ANY backtest. An LLM strategy earns
> autonomy-ladder rungs ONLY on forward, live-paper performance accrued strictly after the model's
> knowledge cutoff + buffer.**

This is D-RT1 verbatim. A backtest — however clean its DSR/PBO (`06a` §3) — is NEVER sufficient
evidence for an LLM component, because the leakage is irreducible from a pretrained model. The
classical layer earns rungs on backtest + paper (full history is valid for classical signals); the
LLM layer earns rungs on forward live-paper only. The two are benchmarked SEPARATELY (§6).

**Model-version clock reset (binding).** Every LLM model-version upgrade (new training cutoff, new
fine-tune) shifts the knowledge boundary and **restarts each LLM strategy's post-cutoff clock** from
zero. Forward-live-paper track record accrued under the prior version does NOT carry forward to the
new version. The serving/validation system records model version + cutoff as a parameter of every run
(`06a` §7); a run mixing pre- and post-cutoff periods for an LLM component is a **build-time
disqualification, not a warning**.

---

## 3. Point-in-Time + Frozen-Knowledge Evaluation (binding protocol)

For ANY LLM component evaluated in historical simulation (a diagnostic — never a gate-clearing
result):

1. **Knowledge boundary.** Record the knowledge cutoff of every LLM model used. Establish a **6-month
   post-cutoff buffer** (financial commentary about an event takes months to propagate into training
   corpora). Example: a model with an April-2024 cutoff has a valid LLM-evaluation start of
   **November 2024**. No LLM-component evaluation on pre-buffer data is valid.
2. **Component separation.** Classical signals (momentum, vol, order-flow) → evaluate on full history.
   LLM-driven signals (news sentiment, hypothesis generation, regime classification) → evaluate on
   post-cutoff-plus-buffer periods ONLY.
3. **Programmatic point-in-time RAG (NOT an LLM instruction).** Every RAG retrieval during historical
   simulation MUST filter by `document.transaction_time < current_sim_as_of`, enforced at the
   retrieval layer against the DataFlow `NewsItem.transaction_time` column (`01-data-spine.md` §5) —
   the as-of read contract applied to the document store. The filter is programmatic; the LLM cannot
   self-police (`01-research/05` §7.3). Every retrieved document is logged with its publication
   timestamp for audit.
4. **Claim-extraction audit + Shapley-DCLR (C10).** When LLM agents produce rationales during
   evaluation, extract and timestamp each claim. Apply the leakage taxonomy ("All Leaks Count",
   arXiv:2602.17234): outcome claims (A4) and consequential claims (A5) are AUTO-flagged as
   always-leaked; temporally verifiable claims (A1–A3) require external verification. Compute the
   **Shapley-weighted Decision-Critical Leakage Rate (Shapley-DCLR)** — not "how many claims leaked"
   but "how much of the decision-driving reasoning derives from leaked information." **Flag any
   evaluation period with Shapley-DCLR > 0.3 as contaminated.** The claim corpus is the
   evidence-tagged deep-memory belief audit C10 requires (`01-research/05` §7.5).
5. **Freeze-and-compare.** Run the same backtest twice — once with the LLM instructed to reason only
   from provided contemporaneous data, once unconstrained. A material performance delta IS the
   leakage contribution (a diagnostic measurement of contamination magnitude, NOT a gate pass).

---

## 4. The Random-Cutoff / No-News Control as a CONTINUOUS CI GATE (NAMED + TESTABLE, C5)

This is the structural detector that LLM leakage has crept back in, and it MUST run as a continuous
CI gate — not a one-time check (C5: CI-aware, pre-committed gates).

> **Control protocol:** take the LLM agent and evaluate it on **random dates with no advantage to be
> had** — random dates before any significant event, no news in the contemporaneous window, flat
> market. On these control dates the agent SHOULD perform at chance. **If the agent performs above
> chance on the no-news/random-cutoff control, the model has residual parametric-memory leakage and
> the LLM component is disqualified from any rung promotion until the leakage source is found.**

**CI-gate binding properties:**

- The control runs on **every** LLM model-version change AND on a scheduled cadence (the same trigger
  that resets the §2 clock), as a pre-committed gate in CI — a model upgrade cannot ship an LLM
  strategy to a higher rung without a fresh passing control run.
- "Above chance" is a **probe-driven verdict, NOT a regex/keyword scan** of the agent's rationale
  (`probe-driven-verification.md` MUST-1): a structured probe scores the agent's directional calls on
  the control set against a chance baseline with a defined significance threshold and a JSON-schema
  answer (`probe-driven-verification.md` MUST-2).
- An errored or empty control run is **zero evidence, never a pass** (`evidence-first-claims.md`
  MUST-3): the LLM-leakage status is UNKNOWN until the control genuinely ran. Convergence ("control
  clean") is claimable only when the control demonstrably executed; `control_run_executed` is a
  recorded audit field (`06a` §7).

---

## 5. The Five Leakage Vectors (mitigation table)

| Vector | Source | Mitigation |
| ------ | ------ | ---------- |
| V1 Training-data contamination | weights contain outcome knowledge | post-cutoff-only evaluation + buffer (§3.1); **structural, irreducible** |
| V2 Non-point-in-time news | retroactive corrections / recalculated sentiment | programmatic point-in-time RAG on `transaction_time` (§3.3) |
| V3 Post-hoc commentary in RAG | earnings/analyst/market commentary is post-hoc by construction | retrieval filter by document creation date < decision as_of (§3.3) |
| V4 Index/factor reconstitution | LLM knows future S&P 500 / ETF membership | feed contemporaneous constituents from DataFlow; NEVER ask the LLM to recall historical membership |
| V5 Event-outcome recall | LLM knows the halving/Fed/earnings outcome | cannot mitigate pre-cutoff → post-cutoff data only |

---

## 6. Architectural Implications (binding)

1. The LLM component of every strategy is a **"new system" from the model's knowledge cutoff**;
   historical figures mixing pre/post-cutoff are invalid for the LLM.
2. LLM strategies need **shorter backtests but stronger live validation** — a 6-month forward
   live-paper period on a post-cutoff LLM strategy outweighs 5 years of contaminated history.
3. Classical and LLM contributions are **benchmarked separately** — the classical signal has a valid
   multi-year backtest; the LLM's contribution (veto, sizing, regime classification — the typed
   handoff in `03-strategies.md` §5) is validated on the shorter post-cutoff forward window only.
4. **Model version control is mandatory** — every strategy run records model version + cutoff
   (`06a` §7).

---

## 7. Leakage Red-Flag Framing (the §10-anchor companion to C4)

Per `06a` §9 (the C4 honest-Sharpe anchor): a validation result reporting a single-strategy gross
Sharpe materially above the **0.8–1.5** band is a **leakage red flag**. For an LLM-bearing strategy it
triggers a mandatory re-audit of: the as-of contract (`01-data-spine.md` §1), the point-in-time RAG
filter (§3.3), the Shapley-DCLR (§3.4), and the no-news control (§4) — BEFORE the result is trusted.
**Suspiciously high is suspiciously leaky until proven otherwise.** This is the moat-enabler framing of
D-RT2 in operation: we treat our own too-good results as suspect by default, which is exactly why our
surviving results are defensible.

---

## 8. Testing Discipline (LLM-leakage-specific, Tier 2/3)

Per `testing.md` + `probe-driven-verification.md`:

- **No-news control test.** A seeded LLM stub that "leaks" a known outcome MUST trip the above-chance
  control; a stub at true chance MUST pass. The verdict is a **probe**, never a regex over the agent's
  rationale (`probe-driven-verification.md` MUST-1).
- **Point-in-time RAG test.** Insert a document at `transaction_time=T`; assert a simulation read at
  `as_of < T` does NOT retrieve it and a read at `as_of >= T` does (the V2/V3 structural defense,
  shared with `01-data-spine.md` §11).
- **Clock-reset test.** Assert a model-version change zeroes the LLM strategy's forward-live-paper
  track record and re-arms the §4 control as a required gate.
- **Errored-control test.** Assert an errored/empty control run is recorded as `control_run_executed
  = false` and does NOT count as a pass (`evidence-first-claims.md` MUST-3).
- **Shapley-DCLR threshold test.** Against a rationale corpus with a planted leaked core claim, assert
  Shapley-DCLR > 0.3 and the period is flagged contaminated.

---

## 9. C-Constraint Index (this file's slice — full index in `06a` §11)

| Constraint | Where | Testable assertion |
| ---------- | ----- | ------------------ |
| **D-RT1** forward-live-paper only; version-upgrade clock reset | §2 | LLM strategy cannot reach Rung ≥4 on backtest; upgrade zeroes clock |
| **D-RT2** leakage discipline is the moat-enabler | §1, §7 | leakage controls gate promotion; too-good results auto-re-audited |
| **C5** CI-aware no-news control as pre-committed gate | §4 | control runs in CI on every version change + cadence |
| **C10** deep-memory beliefs evidence-tagged + scheduled audit | §3.4, §4 | Shapley-DCLR claim-extraction audit; scheduled control cadence |
