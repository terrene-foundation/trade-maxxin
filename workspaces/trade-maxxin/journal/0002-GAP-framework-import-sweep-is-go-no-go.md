# GAP — The framework import-verification sweep is a GO/NO-GO before any build

Date: 2026-06-25. Phase: /analyze. Source: framework-first reviewer (live-probed install surface).

## Finding

The framework specialists **live-probed** the installed surface and found the build rests on
partly-unverified ground:

- `kailash_ml` + `kailash_pact` were **NOT installed** at analysis time — both mappings are
  `[DOCUMENTED]`, not import-verified. The self-evolving loop leans on `kailash-ml`; the
  governance/audit layer leans entirely on PACT.
- `dataflow==1.2.0` **lacks** Fabric / Derived / Retention / Events / Provenance that the skill
  docs assume → **point-in-time is a BUILD obligation, not a framework freebie** (research 05
  §7.1's "DataFlow enforces" is aspirational, refuted for 1.2.0). This matters doubly now that
  the founder has confirmed leakage-discipline is the moat-enabler — the point-in-time spine is
  load-bearing for the whole USP.
- `kaizen.orchestration` is **absent** (Pipeline lives in the separate `kaizen-agents` package) —
  a phantom citation also present in the baseline rule `agent-reasoning.md` Rule 5.

## How to apply

Make the **import-execution verification sweep the FIRST shard at `/todos` and a GO/NO-GO gate**:
pin every framework version, `pip install kailash-ml + kailash-pact`, verify every `[DOCUMENTED]`
symbol, re-baseline the build ledger BEFORE committing to any timeline. Budget the named
must-builds (the point-in-time SQL keystone, portfolio optimization = "the largest single build",
HMM regime node, outcome-embargo wrapper, GT-Score fitness, the sub-10ms risk gate) as
first-class shards. The curriculum's Day-0 `verify_surface.py` step is the learner-facing
instance of this same sweep. **Align** is deferred out-of-scope for Phases 0–4. See
`01-analysis/04-redteam/00-redteam-report.md` C3.
