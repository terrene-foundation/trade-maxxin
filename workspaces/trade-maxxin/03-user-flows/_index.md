# 03-user-flows/ — User Journey Manifest

WHO the users are, WHAT they need, HOW they use the desk, WHAT makes them happy — established
BEFORE `/todos` so feature planning isn't a wild-goose chase. Phases read this index, then the
relevant flow(s). Authority: `01-analysis/00-scoping.md` + `02-plans/00-decisions-ratified.md` +
`specs/`.

## Canonical persona scheme (single source of truth — `specs/10-product-value.md` §5)

| Letter | Persona | v1 status |
|--------|---------|-----------|
| **A** | Crypto-Native / Active Trader | designed-for; founder exercises facet in v1 |
| **B** | Systematic Intraday Quant | designed-for |
| **C** | Active Swing Trader | designed-for (largest retail market) |
| **D** | Macro / Thematic Discretionary | designed-for (most-direct fund on-ramp) |
| **E** | Conservative ETF / Asset Allocator | designed-for (trust anchor; Phase-4 acquisition) |
| **F** | Fund LP | designed-for (Phase-4; not a trading persona) |
| **The Founder** | named role — the v1 single-operator embodying all six archetypes | **THE v1 USER** |

Every flow uses this scheme. (Normalized 2026-06-26 — Flow 01 previously used a divergent A–G lettering.)

## Flow manifest

| File | Flow | What it covers |
|------|------|----------------|
| `01-personas-jobs-and-happiness.md` | Personas (foundation) | Each persona's jobs-to-be-done, needs, happy-moments, churn triggers; the persona→flow map. |
| `02-onboarding-first-run.md` | Onboarding & first-run | Zero → connected paper accounts → first signal → first paper trade → first trust (the audit/reasoning trail). |
| `03-daily-desk-and-discuss-loop.md` | The "discuss with me" HITL loop | Agent proposes (thesis + conviction + risk verdict) → user interrogates → approve/reject/modify → execute → review. |
| `04-autonomy-graduation-journey.md` | Autonomy graduation | Paper → HITL → bounded autonomy; what the user does/sees/controls at each rung; trust earned via CI-aware gates (C5). |
| `05-strategy-evolve-from-user.md` | The self-evolving desk (USP) | A strategy is born → reviewed → forward-validated (D-RT1) → promoted → monitored → decays → retired; how the user steers evolution. |
| `06-incident-and-trust-flows.md` | Incident & trust | Breaker trips · venue down (dead-man's-switch) · kill switch · "why did it trade X?" audit query · self-flagged leakage pause. |
| `07-information-architecture-and-ai-ux.md` | IA + AI-UX | Dashboard IA · the unified-multi-asset-but-separated view (D2) · the discuss/HITL/trust-disclosure interaction patterns. |
| `_flow-gaps-for-todos.md` | **The `/todos` feed** | Consolidated, de-duplicated list of every feature gap the flows surfaced (v1 vs Phase-2+). `/todos` consumes THIS union. |

## Reading guide / handoff notes

- **`/todos` starts at `_flow-gaps-for-todos.md`** — it is the union of every `[FLOW-GAP]` across the
  flows, grouped v1 vs Phase-2+. Consume the union (the per-flow marker formats vary; this file is canonical).
- **Two ladders, don't conflate them** (traceability MINOR): the per-strategy **VALIDATION ladder**
  (`specs/06a §8`, "V-Rung" 0–5: paper→forward→capital-eligible) is distinct from the desk-wide
  **AUTONOMY ladder** (`specs/08`, "A-Rung" 0–4: backtest→live-paper→HITL→bounded→fund). Flow 05 means
  V-Rung; Flow 04 means A-Rung. `/todos` should name them distinctly to prevent implementation conflation.
- **Persona label** for D is canonically "Macro / Thematic Discretionary" (Flow 06's "Macro/Fundamentals"
  is a label drift — read it as D).
