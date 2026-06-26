# DECISION — Hardened the /analyze completeness gate into a STRUCTURAL defense

Date: 2026-06-26. Phase: /codify (follow-up). Trigger: founder challenged whether the prose-only
gate (journal/0004) was "really durable across future workspaces … rigorous enough." It wasn't.

## Why the prose-only gate was weak (conceded)

1. Prose self-policing in the SAME document (`analyze.md`) that already named user-flows twice and
   was still skipped — same failure class, louder.
2. No enforcement — nothing actually stopped a `/todos` advance with `03-user-flows/` empty.
3. No detector, no test fixture (cc-artifacts Rule 9).
4. Sync-clobber risk — a synced command edit can be overwritten on the next pull.

## The structural fix shipped this session

- **`.claude/hooks/analyze-completeness-guard.js`** — a PreToolUse(Skill) gate, **workspace-generic**
  (resolves the newest workspace, so it protects EVERY future workspace, not just trade-maxxin). It
  DENIES a `/todos` or `/implement` invocation when the active workspace has started analysis but a
  compulsory tree (`01-analysis`/`02-plans`/`03-user-flows`/`specs`) is empty. Fail-open on any
  error/timeout. specs/ checked at BOTH `workspaces/<ws>/specs/` and repo-root `specs/` (corpus
  ambiguity — fix surfaced by cc-architect's review of the prose gate).
- **Registered** in `.claude/settings.json` (`"matcher": "Skill"`).
- **`.claude/audit-fixtures/analyze-completeness-guard/`** — 7-case runner (`run.sh` + README),
  all green: blockcase, ufmissing (the exact original miss, todos+implement), passcase, dual-location
  specsrootcase, freshcase (brand-new workspace correctly allowed), non-advance skill.
- **`.claude/rules/analyze-output-completeness.md`** — trust-posture-wired rule documenting the
  discipline + naming the hook as the structural detection mechanism.
- Kept the `analyze.md` command gate (fixed: dual-location specs) + the session memory as
  defense-in-depth.

## Honest durability ceiling (recorded, not hidden)

Walk-tested: 7/7 standalone (the runner). In-harness enforcement uses the standard PreToolUse
`permissionDecision: deny` contract — the next real `/todos` attempt against an incomplete workspace
is the live proof. **Cross-REPO permanence still requires upstreaming** the hook+rule to the source
template via a `/codify` proposal (gated; disabled in single-operator) — locally this is durable and
enforced, but a future `/sync-from-template` could clobber it unless the change lands upstream. Flagged
so it isn't mistaken for permanent across repos. Links
[[feedback-analyze-output-completeness]]; supersedes the prose-only fix in
journal/0004-DECISION-codify-analyze-output-completeness-gate.md.
