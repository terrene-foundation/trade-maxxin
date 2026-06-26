# DECISION — Cross-repo authorized: file COC-artifact issue to esperie-enterprise/loom

cross-repo-authorized: esperie-enterprise/loom

Date: 2026-06-26. Phase: /codify follow-up.
Requester: jack@terrene.foundation (founder, this session — genuine user turn).

## Authorization (repo-scope-discipline § User-Authorized Exception — all 5 conditions)

1. **User-initiated** — the founder asked, in-session.
2. **Explicit + specific** — names target repo (`esperie-enterprise/loom`) AND the exact bounded
   action (file the drafted COC-artifact issue).
3. **Confirmed** — agent restated action + target; user confirmed "approved" + named the exact loom repo.
4. **Journaled before acting** — THIS entry, landed BEFORE any `gh` command against loom.
5. **Scoped exactly** — ONLY the one issue below, ONLY against `esperie-enterprise/loom`.

## Verbatim instruction

> "for the coc artifacts work you have done, please file these issues to loom"
> → (on confirmation) "approved, loom is the esperie-enterprise/loom version"

## Bounded action

File ONE GitHub issue against `esperie-enterprise/loom` proposing the **/analyze
output-completeness gate** COC-artifact improvement authored + walk-tested this session (command
gate + PreToolUse hook + rule + audit fixtures). Body scrubbed per `upstream-issue-hygiene.md`
MUST-2: no downstream project name, no `workspaces/...` paths, no finding tags, no session timestamps.

## Routing note (disclosed to user; user overrode)

This repo is a `coc-project` downstream consumer (`.claude/VERSION`). `artifact-flow.md`'s canonical
path is up to the USE-template `kailash-coc-claude-py` (which originates a /codify proposal to loom);
filing directly on loom may bypass Gate-1 review. The user was informed and explicitly chose loom —
proceeding under the user's envelope authority.

## Outcome (filed)

Filed 2026-06-26: **esperie-enterprise/loom#675** —
https://github.com/esperie-enterprise/loom/issues/675 (target verified reachable: private repo,
access confirmed as `esperie`). Scope honored: one issue, loom only, scrubbed body.

## NOT authorized (out of scope)

The optional `agent-reasoning.md` Rule-5 phantom-import issue is NOT filed — it requires a separate
confirmation + a verify-against-wheel step first.
