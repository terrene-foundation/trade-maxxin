# DECISION — Cross-repo authorized: file COC-artifact issue to the USE template

cross-repo-authorized: terrene-foundation/kailash-coc-claude-py

Date: 2026-06-26. Phase: /todos → /wrapup transition.
Requester: jack@terrene.foundation (founder, this session — genuine user turn).

## Authorization (repo-scope-discipline § User-Authorized Exception — all 5 conditions)

1. **User-initiated** — the founder asked, in-session ("have you filed the github issue to upstream use
   template?"), then approved the drafted filing ("approved, /wrapup").
2. **Explicit + specific** — names the target repo (the USE template `kailash-coc-claude-py`) AND the exact
   bounded action (file the one drafted COC-artifact issue). The owner `terrene-foundation` was resolved
   deterministically from this repo's own `.claude/VERSION::upstream.template_repo`
   (`terrene-foundation/kailash-coc-claude-py`) — not positional guessing (cross-repo.md MUST-1).
3. **Confirmed** — agent restated the action + the drafted scrubbed body + the target template; user confirmed
   "approved". Target reachability verified live BEFORE acting: `gh repo view
   terrene-foundation/kailash-coc-claude-py` → exists, public, viewerPermission ADMIN (verify-resource-existence
   MUST-1/2).
4. **Journaled before acting** — THIS entry, landed BEFORE any `gh issue create` against the USE template.
5. **Scoped exactly** — ONLY the one issue below, ONLY against `terrene-foundation/kailash-coc-claude-py`.
   No incidental reads of the template's source; no second filing.

## Verbatim instruction

> "have you filed the github issue to upstream use template?"
> → (on the drafted recommendation) "approved, /wrapup"

## Routing note (canonical path — corrects the journal/0007 loom-direct route)

This repo is a `coc-project` downstream consumer (`.claude/VERSION::type`). Per `artifact-flow.md`
Downstream-Consumer Routing, a COC-artifact improvement routes UP to the USE template it pulled from
(`terrene-foundation/kailash-coc-claude-py`), which originates a `/codify` proposal into loom Gate-1. The prior
session (journal/0007) filed the SAME improvement DIRECTLY to `esperie-enterprise/loom#675` under an explicit
founder override of this canonical route; this filing puts it on the correct USE-template path. The new issue
cross-references loom#675 for traceability (loom is the ecosystem distributor, NOT a downstream consumer — the
reference is not a disclosure leak).

## Bounded action + scrubbed body (upstream-issue-hygiene MUST-2/3)

File ONE GitHub issue against `terrene-foundation/kailash-coc-claude-py` proposing the **/analyze
output-completeness structural gate** COC-artifact improvement. Body carries NO downstream project name, NO
`workspaces/...` paths, NO finding tags, NO session timestamps — only the SDK/COC-artifact surface:

- **Problem:** `/analyze` can be declared complete with a compulsory output tree (e.g. user-flows) empty,
  because nothing verifies the command's full declared output set — only the trees the agent chose to build.
- **Fix:** a structural completion gate — a PreToolUse hook denying `/todos`/`/implement` when any compulsory
  `/analyze` output tree is empty, plus a command-level `find` gate, a rule, and audit fixtures.
- **Acceptance:** advancing past `/analyze` with an empty compulsory tree is blocked; fixtures exercise each tree.
- **Related:** `esperie-enterprise/loom#675` (same improvement, filed direct-to-loom; this is the canonical
  USE-template route).

## Outcome (filed)

Filed 2026-06-26: **terrene-foundation/kailash-coc-claude-py#93** —
https://github.com/terrene-foundation/kailash-coc-claude-py/issues/93. Scope honored: one issue, the USE
template only, scrubbed body (no consumer name / paths / finding tags), cross-references loom#675. Target
reachability + ADMIN permission verified live before filing.
