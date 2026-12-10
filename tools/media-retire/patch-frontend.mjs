#!/usr/bin/env node
// Retires image/video media creation in the prebuilt frontend (apps/frontend/prebuilt, which is
// what the desktop app serves and packages as resources/frontend). There is no Vue source yet, so
// the change is a small set of exact, idempotent edits to the built files:
//
//   1. every HTML shell loads /media-retired.css and /media-retired.js before the app bundle
//      (hides media-only entry points, drops stored image/video auto-send hand-offs, redirects
//      media-only routes, see those files);
//   2. the module-visibility fallback lists (used before /settings/module-visibility answers)
//      only contain the text modules, so the new-item menu never flashes image/video/director;
//   3. the QuickComposer (home + quick sessions) is locked to text mode: the initial mode from a
//      session kind, a "quick:prefill" hand-off and the +menu can no longer switch it to image/video.
//      Reference images stay available as ordinary attachments in text mode;
//   4. controls on the drama, episode (assets / storyboard / video) and director pages whose only
//      job is to start or re-poll image/video generation are not rendered at all (page-edits.json):
//      material card / editor / drawer "generate image", batch image buttons, generate-all,
//      video generate / batch / new-generation / restore (re-poll) buttons, the cover-studio
//      generate button, the "new director project" button, the director shot footer, and the
//      director shot context-menu generate / regenerate / continue items (removed from the item
//      list, so no empty separators are left behind; keyboard navigation indexes the list itself).
//      A removed button becomes the comment vnode Vue uses for a false v-if, so the render tree
//      keeps its shape. Text storyboards, uploads, existing assets, merges and exports are untouched.
//
// Usage: node tools/media-retire/patch-frontend.mjs [--check] [--dir <prebuilt dir>]
//   --check  exit 1 if any edit is missing (used by the backend test suite); writes nothing.
import fs from "node:fs";
import path from "node:path";

const repo = path.resolve(import.meta.dirname, "..", "..");
const argv = process.argv.slice(2);
const check = argv.includes("--check");
const dirArg = argv.indexOf("--dir");
const prebuilt = path.resolve(dirArg >= 0 ? argv[dirArg + 1] : path.join(repo, "apps/frontend/prebuilt"));

const SHIM = '<link rel="stylesheet" href="/media-retired.css">\n<script src="/media-retired.js"></script>\n';
const ENTRY_CSS = '<link rel="stylesheet" href="/_nuxt/entry';

// [file (relative to _nuxt), description, original, patched, occurrences (default 1)]
const EDITS = [
  ["qfC2JFMx.js", "module visibility fallbacks are text-only",
    'BK=["chat","image","video","drama","director","ecom","outfit"],LS=["chat","image","video","drama"]',
    'BK=["chat","drama"],LS=["chat","drama"]'],
  ["uwUvPdsC.js", "composer starts in text mode",
    "l=d(y.initialMode);let J=!1;",
    'l=d("text");let J=!1;'],
  ["uwUvPdsC.js", "session kind cannot switch the composer to a media mode",
    "P(()=>y.initialMode,e=>{!J&&e&&e!==l.value&&(l.value=e)});",
    'P(()=>y.initialMode,e=>{!J&&e&&e!==l.value&&(l.value="text")});'],
  ["uwUvPdsC.js", "quick:prefill cannot switch the composer to a media mode",
    "t.mode&&(J=!0,l.value=t.mode)",
    't.mode&&(J=!0,l.value="text")'],
  ["uwUvPdsC.js", "+menu cannot switch the composer to a media mode",
    "function Ke(e){J=!0,l.value=e,",
    'function Ke(e){J=!0,l.value="text",'],
  // 4. page controls, [file, description, original, patched] each (exact, unique strings)
  ...JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "page-edits.json"), "utf8"))
];

const problems = [];
let changed = 0;

function htmlFiles(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== "_nuxt") out.push(...htmlFiles(full)); }
    else if (e.name.endsWith(".html")) out.push(full);
  }
  return out;
}

for (const f of ["media-retired.css", "media-retired.js"]) {
  if (!fs.existsSync(path.join(prebuilt, f))) problems.push(`${f} missing`);
}

const shells = htmlFiles(prebuilt);
if (shells.length === 0) problems.push("no HTML shells found");
for (const file of shells) {
  const rel = path.relative(prebuilt, file).split(path.sep).join("/");
  const s = fs.readFileSync(file, "utf8");
  if (s.includes('src="/media-retired.js"')) continue;
  const at = s.indexOf(ENTRY_CSS);
  if (at < 0) { problems.push(`${rel}: entry stylesheet not found, cannot inject the shim`); continue; }
  if (check) { problems.push(`${rel}: shim not injected`); continue; }
  fs.writeFileSync(file, s.slice(0, at) + SHIM + s.slice(at));
  changed++;
}

for (const [name, what, from, to, times = 1] of EDITS) {
  const file = path.join(prebuilt, "_nuxt", name);
  let s;
  try { s = fs.readFileSync(file, "utf8"); } catch { problems.push(`${name}: missing (${what})`); continue; }
  if (s.includes(to) && !s.includes(from)) continue;
  const n = s.split(from).length - 1;
  if (n !== times) { problems.push(`${name}: expected the original code ${times}x, found ${n} (${what})`); continue; }
  if (check) { problems.push(`${name}: not patched (${what})`); continue; }
  s = s.split(from).join(to);
  fs.writeFileSync(file, s);
  changed++;
}

if (problems.length) {
  console.error(`media-retire frontend: ${problems.length} problem(s)\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(check ? `media-retire frontend: ok (${shells.length} shells, ${EDITS.length} code edits)` : `media-retire frontend: ${changed} file edit(s) applied`);
