# 0008 — DECISION: UI/UX design+build plan ratified (pre-/todos gate cleared)

**Date:** 2026-06-26 · **Author:** jack@terrene.foundation (founder) · **Phase:** pre-`/todos`

## Decision

The founder set an explicit gate — *"Before you head into /todos, tell me your full UI/UX plan… UI/UX is critical and will determine if users use our product"* — then **approved** the resulting plan verbatim ("approved"), ratifying Decision Packet **D1–D13 as recommended, no overrides**.

The plan lives at `02-plans/01-uiux-design-build-plan.md` (Status: RATIFIED). It is the **binding UI/UX input to `/todos`**, sitting on top of (not replacing) the Flow 07 IA contract.

## What was ratified (the load-bearing picks)

- **D1 Stack:** React 19 + **Vite SPA** over the Nexus HITL contract (one backend, one auth, persistent WebSocket). Not Next.js.
- **D2 Theme:** **dark-only v1**, tokens theme-keyed so light is a Phase-2 token-map addition.
- **D3 A11y:** **WCAG 2.2 AA floor + 3 AAA carve-ups on the safety surface** (KILL target size, risk-banner contrast, no timing-gated dismissal).
- **D4 Evolve:** **minimal v1 Evolve surface** (hit-rate scoreboard + filter-only banner + read-only live-paper list).
- **D5:** `/i-audit` slop gate **from UI Wave 1**.
- **D6 Discuss:** **per-packet slide-in** (collapsed default).  · **D7 Nav:** **left rail** (collapsible).
- **D8 Charting:** **TradingView lightweight-charts**; TanStack Table/Virtual for the Book.
- **D9 Fonts:** open pair v1 (Inter configured + IBM Plex Mono, tabular figures forced).
- **D10:** variant preview defers real gate `dispose()` to Promote. · **D11:** transport-agnostic UI; **leveraged-crypto LIVE trading gated on confirmed WebSocket push**.
- **D12:** stream-of-thought shows stage+round live, debate content in the finished packet. · **D13:** keep components in app `elements/` v1; extract a package only when a 2nd consumer (LP portal) appears.

## v1 UI build-wave sequence (carried into `/todos`)

Wave 0 (framework import-sweep GO/NO-GO + design tokens + `/design`) → Wave 1 (Nexus HITL contract + web Decision Packet) → Wave 2 (Discuss + evidence drill-down) → Wave 3 (unified Book + live data layer, incl. the verify-at-build WS-latency Tier-2 test) → Wave 4 (trust/governance surfaces + minimal-mobile KILL) → Wave 5 (Outcome Review + minimal Evolve). CLI/MCP ride the same contract and follow. Each wave ends with `/i-audit`; capital-touching waves also pass `/i-harden`.

## Carry-forward correction for `/todos` (brief-accuracy)

The plan's adversarial verifiers surfaced **persona-lettering drift** in the analysis artifacts: the canonical scheme (A=Crypto · B=Quant · C=Swing · D=Macro · E=ETF · F=LP, normalized 2026-06-26 per `specs/10 §5`) is NOT yet applied in two places —
- `03-user-flows/07-information-architecture-and-ai-ux.md` **line 218** misattributes the cross-session **thesis-journal to "Persona-E"; it belongs to Persona D (Macro)** (confirmed by `03-user-flows/01` lines 400 + 669).
- `03-user-flows/01`'s persona→flow map-table + Flow 07 body still carry the **stale pre-2026-06-26 lettering** (B=Crypto…, plus a phantom "G"=Fund LP).

The ratified UI/UX plan already uses the correct scheme. **Action for `/todos`:** fix these two source files so all artifacts converge (low-risk doc correction; not a blocker).

## Verify-at-build flags inherited (not new)

- **Nexus event-broadcast maturity** (`01-analysis/02-framework-mapping/04-nexus-api-ux §4.2/§10`): real-time WebSocket fan-out is a verify-first item — Wave 3's first step pins `kailash-nexus` + runs the Tier-2 latency test; SSE/polling over `app.get_events()` is the structural fallback. The UI state contract is identical either way.
- The C3 framework **import-sweep remains the GO/NO-GO first shard** (`specs/10 §8.1`) — Wave 0, before any UI wave.

Receipt: `02-plans/01-uiux-design-build-plan.md` (RATIFIED banner + §6 ratification note).
