---
name: analyze-output-completeness
description: "/analyze MUST produce ALL compulsory output trees (incl. 03-user-flows) before declaring complete or advancing to /todos; enforced structurally by a PreToolUse hook."
scope: path-scoped
paths:
  - "workspaces/**"
  - ".claude/commands/analyze.md"
  - ".claude/commands/todos.md"
---

# /analyze Output-Completeness — Verify The Full Declared Output Set

`/analyze` has FOUR compulsory output trees, not just the ones an agent chooses to build. A phase
"complete" claim MUST be checked against the COMMAND'S declared outputs, never the agent's mental
list of what it built. The originating failure: `/analyze` was declared complete with
`03-user-flows/` empty — even though the command named it twice — because no gate verified the full
set.

## MUST Rules

### 1. All Compulsory Output Trees MUST Be Populated Before "complete" Or `/todos`

Before declaring `/analyze` complete OR advancing to `/todos` / `/implement`, the active workspace
MUST have ≥1 non-`.gitkeep` `.md` in EACH compulsory tree:

- `01-analysis/` — research + synthesis + red-team
- `02-plans/` — plan / ratified decisions
- **`03-user-flows/` — WHO the users are, WHAT they need, HOW they use it, WHAT makes them happy.
  MUST exist and MUST precede `/todos`.** Feature planning without validated user-flows is a
  wild-goose chase. (Co-equal with research, not a last/optional step.)
- `specs/` with `_index.md` — domain truth (per `rules/specs-authority.md`). Checked at BOTH
  `workspaces/<project>/specs/` AND repo-root `specs/` — the corpus is ambiguous about which; either
  populated location satisfies the gate.

Declaring complete or advancing with any tree empty is BLOCKED.

### 2. The Check Is Mechanical, Not A Self-Attestation

Self-policing prose ("I'll remember user-flows") is the failure class, not the fix — the command
already named user-flows and it was still skipped. Verification MUST be a mechanical
file-existence check (the `find` battery in `.claude/commands/analyze.md` § Output-Completeness
Gate) AND is enforced structurally by `.claude/hooks/analyze-completeness-guard.js`, which denies a
`/todos`/`/implement` Skill invocation when the active workspace has started analysis yet leaves a
compulsory tree empty.

## MUST NOT

- Declare `/analyze` complete by checking only the trees you chose to build.

**Why:** Tracking a self-selected subset is exactly how `03-user-flows/` shipped empty under a
"complete" banner. The defense is verifying the command's FULL declared output set.

- Advance to `/todos` with `03-user-flows/` empty.

**Why:** Plans built without user-flows chase features no user validated — the user's own framing:
the most important thing to establish BEFORE features.

## Trust Posture Wiring

- **Severity:** `block` at the PreToolUse(Skill) hook (`analyze-completeness-guard.js` — a structural
  file-existence check emits `permissionDecision: deny`, per `hook-output-discipline.md` MUST-2
  structural-signal→block); `halt-and-report` at the reviewer / cc-architect gate.
- **Grace period:** 7 days from rule landing (2026-06-26 → 2026-07-03).
- **Cumulative posture impact:** same-class violations (advancing/declaring complete with a
  compulsory tree empty) contribute per `rules/trust-posture.md` MUST-4 (3× same-rule in 30d → drop
  1 posture).
- **Regression-within-grace:** a same-class violation within grace fires the generic
  `regression_within_grace` emergency trigger per `rules/trust-posture.md` MUST-4 (1× = drop 1
  posture). No custom trigger key (avoids editing the self-referential `trust-posture.md`).
- **Receipt requirement:** SessionStart `[ack: analyze-output-completeness]` IFF
  `posture.json::pending_verification` includes this rule_id. (Single-operator note: the
  `pending_verification` append via `state-io.js` was not performed this session — the posture
  write-path is guarded; the wiring is documented here for when the posture tooling runs.)
- **Detection mechanism:** Phase 1 (live) — the PreToolUse hook
  `.claude/hooks/analyze-completeness-guard.js` (structural deny on `/todos`/`/implement`) +
  the `.claude/commands/analyze.md` Output-Completeness Gate (mechanical `find` battery) +
  committed fixtures at `.claude/audit-fixtures/analyze-completeness-guard/` (7-case runner, all
  green). Phase 2 (future) — a Stop-event advisory backstop.
- **Violation scope:** MUST-1 (all trees populated before complete/advance) — structural hook deny;
  MUST-2 (mechanical, not self-attested) — gate-review.
- **Origin:** See § Origin.

## Origin

2026-06-26 — founder caught `/analyze` declared complete with the compulsory `03-user-flows/` empty
("who the users are … is the most important before we end up in a wild goose chase around
features"), then challenged whether the first (prose-only) fix was durable across future
workspaces. Root cause: tracking self-selected deliverables with no completion-gate, plus
prose-self-policing in the very document that already failed. Fix is the structural stack: the
workspace-generic PreToolUse hook (enforcement) + command gate + fixtures + this rule + a session
memory. Receipt: `workspaces/trade-maxxin/journal/0005-DECISION-analyze-completeness-structural-gate.md`.
