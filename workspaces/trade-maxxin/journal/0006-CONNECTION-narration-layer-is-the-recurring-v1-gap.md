# CONNECTION — The "narration/explanation layer" is the recurring v1 gap across personas

Date: 2026-06-26. Phase: /analyze (user-flows). Source: 03-user-flows traceability + the
consolidated `_flow-gaps-for-todos.md`.

## The non-obvious connection

Doing user-flows BEFORE /todos surfaced ~30 concrete feature gaps validated against real journeys.
Clustering them reveals a single recurring theme that no single spec owns:

**The desk already produces the DATA — risk-gate verdicts, P&L attribution, agent reasoning traces,
GT-Score hypothesis scores, the immutable audit trail. What is repeatedly MISSING is the user-facing
surface that turns that data into the plain-language, interrogable "discuss with me" experience the
personas actually want.** Specifically: plain-language drawdown narration (G4), the AI-hypothesis
scoreboard (G5), the conversational multi-turn discuss contract (Flow 03 §9.5), the outcome-review
read-path (§9.6), the natural-language audit query (Flow 06), and the plain-language risk-attribution
translation all collapse to this one layer.

## Why it matters for /todos

Nearly EVERY persona's named happy-moment depends on this layer — the Founder ("the desk surfaced an
edge I'd have missed"), the swing trader ("a thesis I could validate"), the conservative allocator
("it explained the drawdown before I panicked"). It is therefore a **strong Phase-0/1 milestone
candidate**, not a polish item: it's the surface where LLM-alpha + the self-evolving USP (D-RT2)
becomes tangible to the user. Build it on Nexus (the "discuss with me" channel) + the agent-desk
read-paths. The data plumbing exists; the explanation surface is the gap. See
`03-user-flows/_flow-gaps-for-todos.md` § Cross-cutting note. Links
[[0001-DISCOVERY-real-edge-is-discipline-not-llm-alpha]].
