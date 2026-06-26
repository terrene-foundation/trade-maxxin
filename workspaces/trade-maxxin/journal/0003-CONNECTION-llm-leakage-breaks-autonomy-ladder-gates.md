# CONNECTION — LLM hindsight leakage breaks the ladder gates → validate forward, don't descope

Date: 2026-06-25. Phase: /analyze. Source: failure-risk red team (CRITICAL) + founder ratification.

## The non-obvious connection

Two locked design choices collide in a way no single research file caught:

1. **LLM hindsight leakage is "structurally irreducible"** for pre-cutoff periods (it operates
   through the model's parametric memory; prompt-based temporal guidance cuts it only 25–30%).
2. **The autonomy ladder (D4) gates real capital on "live Sharpe ≥0.8 over ≥6 months"** and the
   evolve loop promotes on walk-forward OOS Sharpe.

**The collision:** for any LLM-touched strategy the statistically-valid OOS window is only the
months since the model's cutoff — a Sharpe on 3–6 months has a 95% CI so wide it cannot tell 0.8
from 0.0. **Every model-version bump resets the cutoff**, collapsing the window — the LLM layer is
permanently in a low-evidence regime on *backtest* data. And the evolve loop's GT-Score measures
generalization on the *same* contaminated backtest, so it can't catch leaked-outcome "improvement."

## How to apply (founder disposition — REVISED from the red-team's "descope")

The red team's mitigation was "descope the LLM if its marginal edge < 0.1." **The founder
overrode this: the LLM-alpha + self-evolving loop is the core USP, built at all costs — NOT gated
behind classical-first.** So the engineering response is to **change how we earn trust, not
whether we build the LLM**:

- Treat the LLM contribution as **unfalsifiable on historical data**: earn ladder rungs on
  **forward, prospective, live-paper** performance after the strategy is frozen — never on a
  backtest. (This is the validation discipline, applied to the LLM, not a reason to cut it.)
- On every model upgrade, auto-demote each LLM-dependent strategy one rung and restart its
  post-cutoff clock (a PACT structural invariant).
- The evolve loop runs continuously; its promotions are gated by the same forward-live discipline
  + regime-stratified performance, so "improvement" is measured on un-leaked ground.

The LLM is the product; leakage-free forward validation is how we make it real. Links
[[0001-DISCOVERY-real-edge-is-discipline-not-llm-alpha]]; see
`01-analysis/04-redteam/00-redteam-report.md` C1 and `02-plans/00-decisions-ratified.md`.
