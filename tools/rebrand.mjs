#!/usr/bin/env node
/**
 * Finishes the Trans -> Fluxgate rename across the reconstructed sources and the restored
 * prebuilt assets.  Idempotent; prints a per-rule count.  `--check` only reports residue
 * (exit 1 if any) — used to keep the tree clean after future regeneration.
 *
 * Words that merely start with "trans" (transport, transform, transcript, TRANSIENT,
 * TRANSITION, ...) are never touched: every rule requires a non-letter (or a camelCase
 * boundary) after the brand.
 *
 * Not touched on purpose: resources/licenses (third-party attribution text is kept
 * verbatim), docs that describe the original app (AGENTS.md, CLAUDE.md, docs/*), and
 * tools/reconstruct + tools/fix-imports (they read the original "Trans" bundles).
 */
import fs from "node:fs";
import path from "node:path";

const repo = path.resolve(import.meta.dirname, "..");
const CHECK = process.argv.includes("--check");
const TARGETS = [
  "apps/backend/src", "apps/backend/test", "apps/desktop/src", "apps/desktop/starting.html", "apps/desktop/scripts",
  "apps/extension", "apps/remote-host", "apps/frontend/prebuilt",
  "resources/workbench-w5", "resources/workspace-template", "tools/mock-gateway", "README.md", ".env.example"
];
const TEXT = /\.(ts|js|mjs|cjs|html|json|md|ps1|cs|css|txt|ya?ml|svg)$/i;

/** [description, regex, replacement] — order matters (specific before generic). */
const RULES = [
  ["gateway header X-Trans-Task-Id", /X-Trans-Task-Id/g, "X-Fluxgate-Task-Id"],
  ["data/runtime dir + mac bundle name (Trans|Fluxgate)DramaStudio", /(?:Trans|Fluxgate)DramaStudio/g, "FluxgateAgent"],
  ["asset/file-name prefix trans-stage-host", /(?<![A-Za-z])trans-stage-host/g, "fluxgate-stage-host"],
  ["MCP tool prefix / server name trans-browser", /(?<![A-Za-z])trans-browser/g, "fluxgate-browser"],
  ["page globals __trans*", /__trans(?=[A-Z])/g, "__fluxgate"],
  ["camelCase identifiers ...Trans<Upper>...", /(?<=[a-z_$])Trans(?=[A-Z0-9])/g, "Fluxgate"],
  ["PascalCase identifiers Trans<Upper>...", /(?<![A-Za-z0-9_$])Trans(?=[A-Z][a-z])/g, "Fluxgate"],
  ["env/regex prefix TRANS", /(?<![A-Za-z])TRANS(?![A-Za-z])/g, "FLUXGATE"],
  ["product name Trans (strings, comments, titles)", /(?<![A-Za-z])Trans(?![A-Za-z])/g, "Fluxgate"],
  ["lowercase trans tokens (ids, salts, migration keys)", /(?<![A-Za-z])trans(?![A-Za-z])/g, "fluxgate"]
];

function walk(p) {
  const full = path.join(repo, p);
  if (!fs.existsSync(full)) return [];
  if (fs.statSync(full).isFile()) return [full];
  return fs.readdirSync(full, { withFileTypes: true }).flatMap((e) =>
    e.name === "node_modules" || e.name === ".generated" ? [] : walk(path.join(p, e.name)));
}

const counts = new Map(RULES.map(([d]) => [d, 0]));
const touched = [];
for (const file of TARGETS.flatMap(walk).filter((f) => TEXT.test(f))) {
  const before = fs.readFileSync(file, "utf8");
  let text = before;
  for (const [desc, re, rep] of RULES) {
    text = text.replace(re, (...m) => { counts.set(desc, counts.get(desc) + 1); return rep; });
  }
  if (text !== before) {
    touched.push(path.relative(repo, file));
    if (!CHECK) fs.writeFileSync(file, text);
  }
}
for (const [d, n] of counts) console.log(`${String(n).padStart(5)}  ${d}`);
console.log(`${touched.length} file(s) ${CHECK ? "need rebranding" : "rebranded"}`);
if (CHECK && touched.length) { console.log(touched.join("\n")); process.exitCode = 1; }
