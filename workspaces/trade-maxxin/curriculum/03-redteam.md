# Curriculum Red-Team Report

Date: 2026-06-25. Source: `trade-maxxin-curriculum` workflow, Phase 3 (2 reviewers:
shortest-path skeptic + KB-coverage completeness). Findings live only in the workflow
result; this report persists them + records dispositions.

## Verdicts

- **Shortest-path skeptic:** *Solid foundation, over-scoped for "shortest path" — revise
  before treating the stated hours as real.* Macro sequencing is correct; the leak is
  duplication + optimistic time + a buried true-minimum route.
- **KB-coverage completeness:** *20/21 KB files covered; ONE total gap* —
  `03-synthesis/03-architecture-vision.md` (the end-to-end blueprint) was cited by zero
  tracks/modules despite being the natural spine of the integration capstones. **HIGH.**

## Findings + dispositions

| # | Sev | Finding | Disposition |
|---|-----|---------|-------------|
| 1 | HIGH | **KB gap:** `03-architecture-vision.md` never cited — the blueprint the capstones execute. | **FIXED** — wired into `00-START-HERE.md` §3.5 as Day-0 orientation reading + the artifact you check the integrated desk against (re-read before G4). |
| 2 | HIGH | **Over-scoped for "shortest path":** the true ~75 h MINIMUM SPINE is buried under a ~115–140 h fast track. | **FIXED** — added §3.5 "THE SHORTEST PATH — Minimum Spine (~75 h)" as a third tier with a module-by-module critical-path table + explicit SKIP list. |
| 3 | HIGH | **T2↔T3 duplication:** backtesting/walk-forward/cost + portfolio (HRP/Kelly) taught in BOTH tracks (~18–25 h re-teaching). | **FIXED (master-path level)** — §4 honest-time caveat: T3 owns these; T2·M7 + NautilusTrader-capstone-step become a pointer. *(Track files T2/T3 unchanged; the master path is now the dedup authority.)* |
| 4 | HIGH | **Time-estimate integrity:** fast-track arithmetic inconsistent + ignores debugging/setup overhead. | **FIXED** — §4 caveat: ×1.3–1.5 build multiplier; honest fast-track ~110–150 h, ≈4–5 weeks (not 3.5); Day-0 counted separately. |
| 5 | HIGH | **T6 read-heavy, not project-based; mostly off the build-critical path.** | **FIXED (Spine level)** — Spine takes only T6·M1; §3.5 SKIP list defers T6·M2–M6 as "read when the fund path is real." |
| 6 | MED | **Phantom-API risk:** tracks cite specific Kaizen/DataFlow/PACT signatures from `[DOCUMENTED]`-not-`[VERIFIED]` mappings. | **FIXED** — §3.5 Day-0 step 3 mandates a `verify_surface.py` introspection reconciliation as the first action; treat live import as ground truth. |
| 7 | MED | **Env setup cost uncounted** (Rust toolchain, 3 broker signups, 7+ packages). | **FIXED** — §3.5 "Day 0 — Environment Setup (4–6 h)" block. |
| 8 | MED | **T2 dependency inversion:** M3 exercise forward-references M6's HMM labels. | **NOTED for track edit** — cheapest fix is a `PREREQ: M6` tag on the forward-referencing exercise sub-steps. Carry into any T2 revision. |
| 9 | LOW | **Unverified citations mixed with verified** (arxiv search URLs, inferred book/URL, 2026 paper IDs, GT-Score 98% / SAE 93.1% as fact). | **NOTED** — per-track: move `(inference)` citations to a clearly-labeled "unverified — confirm before relying" appendix; tag the two empirical figures "directional, single-source." Matches the honest-alpha tone T2 already uses. |
| 10 | LOW | **Mastery-check rigor uneven** — some are recall, the strongest are executable. | **NOTED** — where a module produces a real file, make the executable assertion the primary gate; demote recall to warm-up. |

## What changed in this session
`00-START-HERE.md` now carries: a **Minimum Spine (~75 h)** tier (the literal shortest path),
a **Day-0 setup + verify-install-surface** block, the **`03-architecture-vision.md` blueprint**
wired in as the integration spine, and the **honest-time correction** (dedup + build multiplier
→ ~110–150 h / 4–5 weeks fast). Findings 8–10 are per-track polish carried for the next revision.

## Coverage confirmation
All 12 research + 5 framework-mapping + 3 synthesis files (post-fix incl. `03-architecture-vision.md`)
are now designated readings. No track references a concept lacking KB or external backing.
`02-ml-quant-layer.md` and `04-nexus-api-ux.md` are low-citation but substantively taught in T5
(verified not gaps).
