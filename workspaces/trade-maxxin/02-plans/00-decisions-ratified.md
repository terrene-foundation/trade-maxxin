# Ratified Decisions — Founder Sign-off on the Red-Team Findings

Date: 2026-06-25. Authority: jack@terrene.foundation (founder). Supersedes the red-team's
recommended dispositions where noted. This is the binding input to `specs/` and `/todos`.

---

## Operating mode — SINGLE OPERATOR (ratified)

trade-maxxin runs **single-operator** for now. The multi-operator coordination substrate
(roster, coordination-log, claims/leases, journal-slot reservation, integrity-guard,
operator-gate) is **deactivated** — the eight coordination hooks were removed from
`.claude/settings.json`. Retained single-operator guards: bash-safety
(`validate-bash-command.js`), trust-posture (`posture-gate.js` + the `posture.json` /
`violations.jsonl` / roster write-denies), framework-first enforcement, auto-format,
validation hooks. **Re-enable** multi-operator later by restoring those hook entries.

---

## D-RT1 — Ship LLM + classical TOGETHER, leakage-disciplined (OVERRIDES red-team C1)

> Founder: *"ship both but be careful about LLM leakage into backtesting. We cannot win with
> just classical strategy alone."*

- **Decision:** the LLM-alpha layer and the classical layer are built **together as the core
  product**. The red-team's "ship classical alone first; descope the LLM if marginal live Sharpe
  < 0.1" kill-criterion is **REJECTED**.
- **Retained from the red team (the engineering half, NON-negotiable):** leakage-free,
  point-in-time, post-cutoff validation discipline. The LLM earns autonomy-ladder rungs on
  **forward, live-paper** performance (never on a backtest it could have leaked), and every
  model-version bump restarts its post-cutoff clock. We don't gate *whether* we build the LLM; we
  discipline *how* we trust it. See journal/0003.

## D-RT2 — USP LEADS with LLM-alpha + self-evolving (OVERRIDES red-team moat-reframe)

> Founder: *"you are conflating honesty with value proposition/usp. LLM-alpha and self-evolving
> is what we need to build at all costs!"*

- **Decision:** the value proposition and USP **lead with LLM-generated alpha + the self-evolving
  strategy loop** — the differentiator, built at all costs. The red-team's "demote LLM-alpha to
  unproven optionality; lead with discipline" is **REJECTED as a marketing frame.**
- **Reconciliation (not a contradiction):** backtesting honesty is an *engineering discipline*,
  not the USP. The leakage discipline is the **moat-enabler**: our LLM-alpha is defensible
  precisely because we validate it leakage-free while 18/19 competitors ship a backtest mirage.
  USP = the alpha + the evolve loop; moat = it actually survives live because of the discipline.
  `01-analysis/03-synthesis/01-value-and-usp.md` is reframed to this; see journal/0001.

## D-RT3 — Conservative leverage posture (RATIFIES red-team C2)

> Founder: *"approved."*

- Default **quarter-Kelly** (capped by live-track-record length), **venue-native bracket/stop on
  every leveraged position**, **stress-correlation cap** (size so ρ≈0.9-across-everything keeps
  the 1-day loss inside the daily circuit breaker) as a **binding pre-trade gate**, per-venue
  exposure survivable to a total single-venue failure (FTX-class).

## D-RT4 — Crypto-first = INFRASTRUCTURE validation (RATIFIES red-team C7)

> Founder: *"approved."*

- Phase-0 crypto-first is chosen for **infrastructure-validation value** (data richness, 24/7, no
  market hours), explicitly **separate** from "crypto is where the money is." Regime-stratified
  performance is a hard promotion gate; alpha-decay monitoring auto-derisks.

---

## Still binding from the red team (not contested by the founder)

C3 (framework import-sweep = GO/NO-GO first shard), C5 (CI-aware, pre-committed autonomy-ladder
gates — even single-operator, the founder is owner+approver+beneficiary), C6 (counterparty /
key-API / dead-man's-switch), C8 (resolve the hot-store seam before Phase-0 capital), C9
(own-account autonomy → CFTC-166.3-shaped minimums), C10 (deep-memory beliefs evidence-tagged +
audited). C4 honest-Sharpe band (0.8–1.5 gross) stays the planning anchor — this is engineering
expectation-setting, NOT the USP, so it does not conflict with D-RT2.

## Carried scope (unchanged from `00-scoping.md`)

Multi-asset (crypto · FX · equities · ETFs) · multi-horizon (intraday · swing · position) ·
graduated autonomy → fund path · Align deferred (Phases 0–4 out-of-scope).
