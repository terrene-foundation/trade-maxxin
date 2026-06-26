# Audit fixtures — `analyze-completeness-guard.js`

Per `rules/cc-artifacts.md` Rule 9: one fixture per scope-restriction predicate the hook relies on.
Run `bash run.sh` (rebuilds case dirs, since git can't track the empty `03-user-flows/` an empty
case needs). Exits non-zero on any mismatch.

| Case            | Workspace state                                             | Skill             | Predicate exercised                              | Expect   |
| --------------- | ----------------------------------------------------------- | ----------------- | ------------------------------------------------ | -------- |
| `blockcase`     | 01-analysis + specs present; 02-plans + 03-user-flows EMPTY | todos             | started ∧ missing → deny                         | **DENY** |
| `ufmissing`     | all trees but 03-user-flows                                 | todos / implement | the exact original miss; both advance verbs gate | **DENY** |
| `passcase`      | all four populated (workspace-relative specs)               | todos             | complete → allow                                 | ALLOW    |
| `specsrootcase` | specs at REPO-ROOT, other three present                     | todos             | dual-location specs (workspace OR root)          | ALLOW    |
| `freshcase`     | brand-new empty workspace                                   | todos             | not-started → allow (don't block pre-analysis)   | ALLOW    |
| `passcase`      | all four                                                    | ws                | non-advance skill → allow (no false-fire)        | ALLOW    |

Fail-open invariant: any error / timeout / unreadable state → ALLOW (the hook never breaks a
session). The gate fires ONLY on the positive detection above.
