#!/usr/bin/env bash
# Audit fixtures + runner for .claude/hooks/analyze-completeness-guard.js (cc-artifacts Rule 9).
# Rebuilds the case project-dirs each run (git does not track empty dirs like an empty
# 03-user-flows/), pipes a PreToolUse(Skill) payload through the hook, and asserts the verdict.
# Usage: bash run.sh   →   exits non-zero on any FAIL.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
HOOK="$(cd "$HERE/../../hooks" && pwd)/analyze-completeness-guard.js"
CASES="$HERE/cases"; rm -rf "$CASES"; mkdir -p "$CASES"
mk(){ mkdir -p "$(dirname "$1")"; printf 'x\n' > "$1"; }

# blockcase: analysis+specs present; 02-plans + 03-user-flows EMPTY → DENY
mk "$CASES/blockcase/workspaces/demo/01-analysis/00.md"; mk "$CASES/blockcase/workspaces/demo/specs/_index.md"
mkdir -p "$CASES/blockcase/workspaces/demo/02-plans" "$CASES/blockcase/workspaces/demo/03-user-flows"
# ufmissing: all but 03-user-flows (the exact original miss) → DENY
for d in 01-analysis 02-plans specs; do mk "$CASES/ufmissing/workspaces/demo/$d/f.md"; done
mkdir -p "$CASES/ufmissing/workspaces/demo/03-user-flows"
# passcase: all four (workspace-relative specs) → ALLOW
for d in 01-analysis 02-plans 03-user-flows specs; do mk "$CASES/passcase/workspaces/demo/$d/f.md"; done
# specsrootcase: specs at REPO ROOT + other three → ALLOW (dual-location)
for d in 01-analysis 02-plans 03-user-flows; do mk "$CASES/specsrootcase/workspaces/demo/$d/f.md"; done
mk "$CASES/specsrootcase/specs/_index.md"
# freshcase: brand-new empty workspace → ALLOW (don't block pre-analysis)
mkdir -p "$CASES/freshcase/workspaces/demo/01-analysis"

TODOS='{"tool_name":"Skill","tool_input":{"skill":"todos"}}'
IMPL='{"tool_name":"Skill","tool_input":{"skill":"implement"}}'
WS='{"tool_name":"Skill","tool_input":{"skill":"ws"}}'
verdict(){ echo "$1" | grep -q '"permissionDecision":"deny"' && echo DENY || { echo "$1" | grep -q '"continue":true' && echo ALLOW || echo "??"; }; }
P=0; F=0
check(){ out="$(printf '%s' "$2" | CLAUDE_PROJECT_DIR="$CASES/$1" node "$HOOK" 2>/dev/null)"; g="$(verdict "$out")"
  if [ "$g" = "$3" ]; then echo "  PASS  $1 ($3)"; P=$((P+1)); else echo "  FAIL  $1 expected=$3 got=$g :: $out"; F=$((F+1)); fi; }

echo "=== analyze-completeness-guard fixtures ==="
check blockcase     "$TODOS" DENY
check ufmissing     "$TODOS" DENY
check ufmissing     "$IMPL"  DENY
check passcase      "$TODOS" ALLOW
check specsrootcase "$TODOS" ALLOW
check freshcase     "$TODOS" ALLOW
check passcase      "$WS"    ALLOW
echo "=== $P passed, $F failed ==="
[ "$F" -eq 0 ]
