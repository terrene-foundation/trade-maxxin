# Flow→Plan Gaps — The `/todos` Feed

The features the user-flows surfaced that the specs do not yet fully own. **This is the point of
doing user-flows before `/todos`:** these are validated against real journeys, not invented. `/todos`
MUST consume this union (per-flow marker formats vary; this file is the canonical roll-up).

Legend: **[V1]** feeds Phase-0/1 (founder, single-operator) · **[P2+]** designed-for, do-NOT-foreclose
(the v1 obligation is to keep the architecture from blocking it, not to build it).

## V1 — feeds Phase-0/1 (build for the founder)

### Onboarding & data (Flow 02)
- **[V1] C3 import-sweep as a runnable script** — the framework-verification GO/NO-GO (`specs/11 §C3`) must be an actual first-Phase-0 deliverable, not prose.
- **[V1] Classical-signal data-warmup/seed** before the first thesis — HMM + momentum need history; a cold first-run store yields no signal.
- **[V1] Testnet-aware fill polling + visible progress indicator** — Bybit-testnet >5s fills feel broken without it.
- **[V1] OANDA-practice "pending" account state** — let onboarding proceed on Bybit+Alpaca while FX is pending.

### The discuss-with-me loop (Flow 03)
- **[V1] Conversational multi-turn "discuss" contract** (proposed `specs/04 §9.5`) — honors LLM-first: no dispatch table; the discuss channel NEVER issues an order.
- **[V1] MODIFY re-validation round-trip** (proposed `§9.2a`) — user edit → re-dispose → re-display → confirm; a hard-limit breach is REJECTED, not silently clamped.
- **[V1] Outcome-review card read-path** (proposed `§9.6`) — the write exists (post-trade reflection); the user-facing read surface is unspecified.
- **[V1] `key_supports` source-expansion drill-down** — `evidence_refs` field + a Nexus expansion handler for source attribution.

### Narration & track-record surfaces (Flows 01/03/04/06)
- **[V1] Plain-language risk/drawdown narration** (G4) — translate `pnl_attribution` / `portfolio_risk` DATA into the "discuss with me" explanation layer (founder's own drawdowns first).
- **[V1] AI-hypothesis track-record scoreboard** (G5) — GT-Score scores hypotheses internally; surface the visible "AI's hit-rate on YOUR watchlist" (founder's own scoreboard).
- **[V1] Thesis-journal + AI-memory user surface** (G3) — a read surface on top of the C10 belief store (founder's memory; multi-user journal is P2+).

### Autonomy & evolution (Flows 04/05)
- **[V1] OQS display granularity** — a rolling 30-trade out-of-sample-quality curve for early gate-warning.
- **[V1] D-RT1 multi-model A/B shadow-mode** — a new model starts its post-cutoff clock while the old model still serves live capital.
- **[V1] Explicit envelope-widening ceremony** — the permitted governance action is named but unspecified.
- **[V1] C5 drawdown inter-rung persistence** — does CAUTIOUS/RESTRICTED at gate-eval BLOCK the rung gate or merely pause it?
- **[V1] User direction-preference injection** into the StrategyIdeator context (no `user_direction_preferences` field today).
- **[V1] Expedited PostMortem timing** after a live failure — the LLM node exists; the trigger/timing is unspecified.
- **[V1] Macro/alt data feeds beyond price** (G6) — yield curves / PMI / inflation / central-bank schedules, point-in-time (extends `specs/01`); v1-relevant IF the founder runs macro theses.

### Incident & trust UX (Flow 06)
- **[V1] Kill switch reachable from a mobile / minimal interface** — the personal-emergency scenario.
- **[V1] Plain-dollar "max loss if this venue fails entirely"** on the connectivity-loss alert — a % is less actionable when anxious.
- **[V1] Visual P&L peak-to-breach timeline** on the breaker alert — data exists; rendering unspecified.
- **[V1] Natural-language audit query** ("all AAPL trades where the gate modified size") — data in DataFlow; the query surface is unspecified.
- **[V1] Plain-language translation of risk attributions** (e.g. "Shapley-DCLR 38%") for the v1 UI.

## P2+ / Phase-4 — do NOT foreclose (architecture-only in v1)

- **[P2+] Onboarding / persona self-select + feature-gating surface** (G1) — no spec owns it; v1 stubs it with the founder's all-modes entry.
- **[P2+] Per-persona, technically-enforced UX isolation** (G2) — the DataFlow multi-tenant + PACT policy layer rendering features per risk profile (D2 "separation with seamless UX").
- **[P2+] Multi-user thesis-journal product** on the C10 belief store (G3).
- **[P2+] Multi-persona packet density/content scoping** (Flow 03) — scoping hooks must not be foreclosed.
- **[P2+/Phase-4] Investor-reporting + custody-reconciliation LP portal** (G7) — PDF/web reports, K-1s, risk dashboard, mandate-as-PACT-constraints. v1 obligation: the audit-trail schema must not foreclose it.
- **[Phase-4] CRISIS / low-frequency-regime forward-paper coverage** + minimum forward-window length — a fund-path fiduciary concern.

## Cross-cutting note for `/todos`
The recurring v1 theme is a **narration / explanation layer**: the desk already produces the DATA
(risk verdicts, P&L attribution, agent reasoning, GT-Score, audit trail); what's repeatedly missing is
the user-facing surface that turns that data into the plain-language, interrogable "discuss with me"
experience the personas actually want. That layer (Nexus + the agent-desk read-paths) is a strong
candidate Phase-0/1 milestone, because nearly every persona's happy-moment depends on it.
