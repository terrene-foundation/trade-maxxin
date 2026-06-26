# DECISION — Codified the /analyze output-completeness gate (user-flows miss)

Date: 2026-06-26. Phase: /codify. Trigger: founder caught that `/analyze` was declared complete
with the COMPULSORY `03-user-flows/` output empty.

## What happened

`/analyze` lists `03-user-flows/` as a required output (command lines 15 + 66; the red-team step
says "Analysis, user flows must flow into plans"). I built research → synthesis → specs → red team
and declared the phase complete WITHOUT producing user-flows. Root cause: I tracked the
deliverables I chose to build rather than the command's full compulsory output set, and there was
NO completion-gate verifying every required tree is populated.

## What I codified (single-operator repo; not a new rule, so no trust-posture wiring; not on the
self-referential-codify firing allowlist, so the multi-agent gate did not fire)

1. **`.claude/commands/analyze.md`** — added an "Output-Completeness Gate (MUST)" section: a
   mechanical `find`-based check that EVERY compulsory tree (`01-analysis/`, `02-plans/`,
   `03-user-flows/`, `specs/`) is populated before declaring complete; BLOCK on any empty tree;
   user-flows called out as co-equal with research + a hard precondition of `/todos`. Command
   stays at 143 lines (< 150 cap, cc-artifacts Rule 3).
2. **Memory** `feedback-analyze-output-completeness.md` (+ `MEMORY.md` index) — loaded every
   session so the discipline is inherited even when the command isn't in context. Generalized:
   for ANY multi-output phase, verify the full declared output set, not a self-selected subset.

## The deeper lesson (DISCOVERY embedded)

A "phase-complete" claim must be checked against the COMMAND'S declared outputs, not the agent's
mental list of what it built. The user's framing — user-flows (who/needs/how/happiness) is the
most important thing BEFORE features — is now encoded structurally. Fix in flight: the
`trade-maxxin-user-flows` workflow is building `03-user-flows/` (6 persona journeys + IA/AI-UX +
flow→spec traceability). Links [[feedback-analyze-output-completeness]].
