#!/usr/bin/env node
/**
 * analyze-completeness-guard.js — PreToolUse(Skill) structural gate.
 *
 * Blocks a /todos or /implement phase-advance when the ACTIVE workspace's compulsory
 * /analyze output trees are not populated — especially 03-user-flows/, which must
 * precede /todos. Workspace-generic: resolves the newest workspace dir, so it protects
 * EVERY future workspace, not a hardcoded project.
 *
 * specs/ is checked at BOTH workspaces/<ws>/specs/ AND <repo>/specs/ — the COC corpus
 * is ambiguous ("project root" vs Rule-9 "workspaces/<project>/specs/"); passing if
 * either holds content makes the gate robust to either layout.
 *
 * Severity: halt-and-report (structural file-existence check, per hook-output-discipline).
 * Fail-open: any error / timeout / missing-state → ALLOW (never breaks a session).
 * Disable: remove this hook's entry from .claude/settings.json PreToolUse.
 */
"use strict";
const fs = require("fs");
const path = require("path");

const TIMEOUT_MS = 5000;
const timeout = setTimeout(() => allow(), TIMEOUT_MS);

function allow() {
  clearTimeout(timeout);
  process.stdout.write(JSON.stringify({ continue: true }));
  process.exit(0);
}
function deny(reason) {
  clearTimeout(timeout);
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: reason,
      },
    }),
  );
  process.exit(0);
}

function countMd(dir) {
  let n = 0;
  const walk = (d) => {
    let es;
    try {
      es = fs.readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of es) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith(".md") && e.name !== ".gitkeep") n++;
    }
  };
  walk(dir);
  return n;
}

function main() {
  let raw = "";
  try {
    raw = fs.readFileSync(0, "utf8");
  } catch {
    return allow();
  }
  let input;
  try {
    input = JSON.parse(raw || "{}");
  } catch {
    return allow();
  }

  if ((input.tool_name || input.tool || "") !== "Skill") return allow();

  const ti = input.tool_input || input.toolInput || {};
  const hay =
    `${String(ti.skill || ti.name || "")} ${String(ti.args || "")}`.toLowerCase();
  const m = hay.match(/(?:^|[^a-z])(todos|implement)(?:[^a-z]|$)/);
  if (!m) return allow();
  const phase = m[1];

  const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const wsRoot = path.join(projectDir, "workspaces");

  let entries;
  try {
    entries = fs.readdirSync(wsRoot, { withFileTypes: true });
  } catch {
    return allow();
  }
  // Workspace-generic: newest dir, excluding meta-dirs (instructions, _archive, _template…)
  const dirs = entries.filter(
    (e) =>
      e.isDirectory() && e.name !== "instructions" && !e.name.startsWith("_"),
  );
  let ws = null,
    bestM = -1;
  for (const d of dirs) {
    let mm;
    try {
      mm = fs.statSync(path.join(wsRoot, d.name)).mtimeMs;
    } catch {
      continue;
    }
    if (mm > bestM) {
      bestM = mm;
      ws = d.name;
    }
  }
  if (!ws) return allow();
  const wsPath = path.join(wsRoot, ws);

  const counts = {
    "01-analysis": countMd(path.join(wsPath, "01-analysis")),
    "02-plans": countMd(path.join(wsPath, "02-plans")),
    "03-user-flows": countMd(path.join(wsPath, "03-user-flows")),
    // specs: workspace-relative OR repo-root (corpus ambiguity) — either satisfies.
    specs: Math.max(
      countMd(path.join(wsPath, "specs")),
      countMd(path.join(projectDir, "specs")),
    ),
  };

  const TREES = ["01-analysis", "02-plans", "03-user-flows", "specs"];
  // Only gate when analysis has genuinely started (don't block a brand-new empty workspace).
  const started =
    counts["01-analysis"] > 0 || counts["02-plans"] > 0 || counts["specs"] > 0;
  const missing = TREES.filter((t) => counts[t] === 0);
  if (!started || missing.length === 0) return allow();

  let msg = `/analyze output-completeness gate — advancing to /${phase} in workspace "${ws}", but these COMPULSORY /analyze outputs are EMPTY: ${missing.join(", ")}.`;
  if (missing.includes("03-user-flows")) {
    msg += `\n→ 03-user-flows/ (WHO the users are, WHAT they need, HOW they use it, WHAT makes them happy) MUST exist and MUST precede /todos — feature planning without it is a wild-goose chase.`;
  }
  msg += `\nPopulate the missing tree(s), then retry /${phase}. (Fail-open guard; disable via .claude/settings.json.)`;
  return deny(msg);
}

try {
  main();
} catch {
  allow();
}
