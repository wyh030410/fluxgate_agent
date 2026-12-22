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
//   5. shell edits (shell-edits.json, owner decisions after r3):
//      - update check: a build without an update channel answers "cannot tell automatically" with an
//        "打开官网" action (toast and Settings > About) that asks the main process to open the fixed
//        official page (studio:update-open-download-page; the page passes no URL);
//      - the "生图/视频/短剧" mode buttons are gone: the header / rail code-create switch is not
//        rendered and the new menu has no "new drama". The sidebar / rail entry into the create area
//        becomes "历史作品", shown only for profiles with past create-mode work (media-retired.js
//        section 4 + media-retired.css), so existing dramas and image/video/chat sessions stay
//        reachable; a new profile never sees it;
//      - every top-up / purchase / plans entry calls window.__fluxgateContactDeveloper()
//        (/contact-developer.js, loaded by every shell): a dismissible "请联系开发者 微信：wyh17808353591"
//        dialog; no purchase page is opened and no payment request is made.
//
// Usage: node tools/media-retire/patch-frontend.mjs [--check] [--dir <prebuilt dir>]
//   --check          exit 1 if any edit is missing or a file differs from its pinned hash (used by the
//                    backend test suite); writes nothing.
//   --update-hashes  after a deliberate change to the edits: re-pin before/after sha256 (patched-hashes.json).
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import personalKeyEdits from "./personal-key-edits.mjs";

const repo = path.resolve(import.meta.dirname, "..", "..");
const argv = process.argv.slice(2);
const check = argv.includes("--check");
const dirArg = argv.indexOf("--dir");
const prebuilt = path.resolve(dirArg >= 0 ? argv[dirArg + 1] : path.join(repo, "apps/frontend/prebuilt"));

const SHIM = '<link rel="stylesheet" href="/media-retired.css">\n<script src="/media-retired.js"></script>\n';
const CONTACT = '<script src="/contact-developer.js"></script>\n';
const PERSONAL_KEY = '<script src="/personal-key.js"></script>\n';
const ENTRY_CSS = '<link rel="stylesheet" href="/_nuxt/entry';

// [file (relative to _nuxt), description, original, patched, occurrences (default 1)]; an original of
// { from, until } is the text from `from` up to the first `until` after it (personal-key-edits.mjs).
const EDITS = [
  // 0. the personal API key: paste dialog, USD amounts, sub2api data and links (first: it replaces whole
  //    parts of the bundle that the lists below no longer touch)
  ...personalKeyEdits,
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
  ...JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "page-edits.json"), "utf8")),
  // 5. shell edits: update check link, mode buttons, top-up entries
  ...JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "shell-edits.json"), "utf8")),
  // 6. sign-in / sign-out entries (auth-edits.json): Settings > 账户 "退出登录" (Fluxgate) uses the
  //    same full sign-out as the account menu; the workbench error card "登录" / "重新登录" start
  //    the sign-in instead of opening Settings > 默认值与权限.
  ...JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "auth-edits.json"), "utf8")),
  // 7. next-prompt suggestions (suggestion-edits.json): off unless the account turned them on; the
  //    toggle (Settings > 默认值与权限 > 输入建议) says each suggestion is an extra model request.
  ...JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "suggestion-edits.json"), "utf8")),
  // 8. site (site-edits.json): the official site is https://fluxgate.tech; voice endpoint and support texts.
  ...JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "site-edits.json"), "utf8")),
  // 9. small defect fixes (fix-edits.json): greeting by local time.
  ...JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "fix-edits.json"), "utf8")),
  // 11. QA 0.6.4 phase-1 defects (qa064-edits.json): D-1 no new director / drama / media project from
  //    历史作品 (filter "+", new menu, create dialogs), and the other D-n fixes listed in that file.
  ...JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "qa064-edits.json"), "utf8")),
  // 12. a quick-chat reply that broke off shows the reason below its text (stream-error-edits.json).
  ...JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "stream-error-edits.json"), "utf8")),
  // 13. Settings > 通用 > Git 工具 (git-tool-edits.json): "重新检测" instead of a download; the app offers no tool downloads.
  ...JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "git-tool-edits.json"), "utf8"))
];
// Domains that must never appear in the shipped SPA (fluxgate.com is not this project's site; the
// desktop open-external allowlist rejects it, which left buttons dead in r3).
const FORBIDDEN = ["fluxgate.com"];
// The desktop bridge's tool downloads (Git, ffmpeg: a manifest, then an executable) must not be reachable from any
// page. The app's own update is separate: without an update channel it asks for nothing (docs/UPDATES.md).
const FORBIDDEN_CALLS = ["downloadTool", "cancelDownload", "onToolDownloadProgress", "git-win-x64", "ffmpeg-win-x64", "studio:download-tool"];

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

for (const f of ["media-retired.css", "media-retired.js", "contact-developer.js", "personal-key.js"]) {
  if (!fs.existsSync(path.join(prebuilt, f))) problems.push(`${f} missing`);
}

const shells = htmlFiles(prebuilt);
if (shells.length === 0) problems.push("no HTML shells found");
for (const file of shells) {
  const rel = path.relative(prebuilt, file).split(path.sep).join("/");
  const s = fs.readFileSync(file, "utf8");
  const missing = [];
  if (!s.includes('src="/media-retired.js"')) missing.push(SHIM);
  if (!s.includes('src="/contact-developer.js"')) missing.push(CONTACT);
  if (!s.includes('src="/personal-key.js"')) missing.push(PERSONAL_KEY);
  if (!missing.length) continue;
  const at = s.indexOf(ENTRY_CSS);
  if (at < 0) { problems.push(`${rel}: entry stylesheet not found, cannot inject the shim`); continue; }
  if (check) { problems.push(`${rel}: shim not injected (${missing.map((m) => m.match(/\/[a-z-]+\.(?:js|css)/)[0]).join(", ")})`); continue; }
  fs.writeFileSync(file, s.slice(0, at) + missing.join("") + s.slice(at));
  changed++;
}

for (const [name, what, original, to, times = 1] of EDITS) {
  const file = path.join(prebuilt, "_nuxt", name);
  let s;
  try { s = fs.readFileSync(file, "utf8"); } catch { problems.push(`${name}: missing (${what})`); continue; }
  let from = original;
  if (typeof original !== "string") {
    const start = s.indexOf(original.from);
    const end = start < 0 ? -1 : s.indexOf(original.until, start);
    if (to && s.includes(to) && !s.slice(s.indexOf(to) + to.length).includes(original.from) && s.indexOf(to) <= (start < 0 ? Infinity : start)) continue;
    if (!to && start < 0) continue;
    if (end < 0) { problems.push(`${name}: range not found (${what})`); continue; }
    from = s.slice(start, end);
  }
  if (s.includes(to) && !s.includes(from)) continue;
  // An edit whose replacement keeps the original inside it (adds next to it) is done when the
  // replacement is there as often as the original was.
  if (to.includes(from) && s.split(to).length - 1 === times) continue;
  const n = s.split(from).length - 1;
  if (n !== times) { problems.push(`${name}: expected the original code ${times}x, found ${n} (${what})`); continue; }
  if (check) { problems.push(`${name}: not patched (${what})`); continue; }
  s = s.split(from).join(to);
  fs.writeFileSync(file, s);
  changed++;
}

(function scan(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { scan(full); continue; }
    if (!/\.(js|mjs|html|css|json|txt|svg)$/i.test(e.name)) continue;
    const s = fs.readFileSync(full, "utf8");
    for (const d of FORBIDDEN) if (s.includes(d)) problems.push(`${path.relative(prebuilt, full).split(path.sep).join("/")}: contains the forbidden domain ${d}`);
    if (/\.(js|mjs|html)$/i.test(e.name)) for (const d of FORBIDDEN_CALLS) if (s.includes(d)) problems.push(`${path.relative(prebuilt, full).split(path.sep).join("/")}: can request a tool download (${d})`);
  }
})(prebuilt);

// Hash pins (patched-hashes.json): every file this tool writes or ships has its sha256 before
// patching (the unpatched prebuilt at PIN_BASE; null for files this tool adds) and after patching.
// A file that matches neither was changed outside this tool and is refused, so a hand edit in the
// built SPA cannot slip into a package. After a deliberate change to the edits, re-pin with
// --update-hashes and commit patched-hashes.json with the edit.
const PIN_BASE = "e2a64b0";
const PIN_FILE = path.join(import.meta.dirname, "patched-hashes.json");
// Hashed with CRLF folded to LF: the repository stores LF, a Windows checkout (core.autocrlf) has CRLF.
const lfHash = (buf) => crypto.createHash("sha256").update(Buffer.from(buf.toString("latin1").split("\r\n").join("\n"), "latin1")).digest("hex");
const sha256 = (file) => lfHash(fs.readFileSync(file));
const pinned = [...new Set([
  ...shells.map((f) => path.relative(prebuilt, f).split(path.sep).join("/")),
  ...EDITS.map((e) => `_nuxt/${e[0]}`),
  "media-retired.css", "media-retired.js", "contact-developer.js", "personal-key.js"
])].sort();
if (dirArg < 0) {
  if (argv.includes("--update-hashes")) {
    if (!problems.length) {
      const pins = {};
      for (const rel of pinned) {
        let before = null;
        try { before = lfHash(execFileSync("git", ["show", `${PIN_BASE}:apps/frontend/prebuilt/${rel}`], { cwd: repo, maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] })); } catch { /* added by this tool */ }
        pins[rel] = { before, after: sha256(path.join(prebuilt, rel)) };
      }
      fs.writeFileSync(PIN_FILE, JSON.stringify(pins, null, 1) + "\n");
      console.log(`media-retire frontend: pinned ${pinned.length} files`);
    }
  } else {
    let pins = {};
    try { pins = JSON.parse(fs.readFileSync(PIN_FILE, "utf8")); } catch { problems.push("patched-hashes.json missing (run with --update-hashes)"); }
    for (const rel of pinned) {
      const pin = pins[rel];
      if (!pin) { problems.push(`${rel}: not pinned in patched-hashes.json (run with --update-hashes after a deliberate change)`); continue; }
      const now = sha256(path.join(prebuilt, rel));
      if (now !== pin.after) problems.push(`${rel}: sha256 ${now.slice(0, 12)} is not the pinned patched content ${pin.after.slice(0, 12)} (${now === pin.before ? "unpatched" : "changed outside the patch tool"})`);
    }
  }
}

if (problems.length) {
  console.error(`media-retire frontend: ${problems.length} problem(s)\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(check ? `media-retire frontend: ok (${shells.length} shells, ${EDITS.length} code edits)` : `media-retire frontend: ${changed} file edit(s) applied`);
