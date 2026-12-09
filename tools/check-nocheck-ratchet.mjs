#!/usr/bin/env node
// Ratchet for restoring types: counts reconstructed modules that still start with `// @ts-nocheck`
// and fails if the count goes above tools/nocheck-baseline.json. Removing @ts-nocheck from a file
// lowers the count; run with --update to lock in the new, lower baseline.
// New source files should be type-checked: do not add @ts-nocheck to them.
import fs from "node:fs";
import path from "node:path";

const repo = path.resolve(import.meta.dirname, "..");
const baselineFile = path.join(repo, "tools/nocheck-baseline.json");
const roots = ["apps/backend/src", "apps/desktop/src"];
const files = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (/\.[cm]?ts$/.test(e.name) && /^\s*(?:\/\/[^\n]*\n\s*)*\/\/\s*@ts-nocheck/.test(fs.readFileSync(full, "utf8"))) files.push(full);
  }
};
roots.forEach((r) => walk(path.join(repo, r)));
const count = files.length;
if (process.argv.includes("--update")) {
  fs.writeFileSync(baselineFile, JSON.stringify({ max: count }, null, 2) + "\n");
  console.log(`nocheck ratchet: baseline set to ${count}`);
  process.exit(0);
}
const { max } = JSON.parse(fs.readFileSync(baselineFile, "utf8"));
if (count > max) {
  console.error(`nocheck ratchet: ${count} files use // @ts-nocheck, baseline allows ${max}. Type-check new modules instead of adding @ts-nocheck.`);
  process.exit(1);
}
console.log(`nocheck ratchet: ${count} @ts-nocheck files (baseline ${max})${count < max ? " - run `node tools/check-nocheck-ratchet.mjs --update` to lower the baseline" : ""}`);
