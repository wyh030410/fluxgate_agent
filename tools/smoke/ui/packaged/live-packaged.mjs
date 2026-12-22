// Runs a prepared qa package hidden against an isolated sub2api on this computer (http://127.0.0.1:18091) with a
// test key, then searches everything it wrote for that key. The first packaged run is one without a key, not this.
//   node <checkout>/tools/smoke/ui/packaged/live-packaged.mjs <prepared copy> <new profile dir> --commit <40 hex>
//        --key-file <file with a line api_key=…> --approved "owner=<YYYY-MM-DD> coco=<message id>"
// <checkout>: a clean checkout of the reviewed commit, which --commit names in full. Everything this script loads or
// starts is in the checkout it is in itself: there is no way to name another one (--harness is accepted only if it is
// this one). The commit and the consent are written to <profile>-run/live-packaged.log before the app is started.
// Checked before any other file is imported, so only Node's own modules may be imported up here.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SITE = "http://127.0.0.1:18091";
const root = path.resolve(import.meta.dirname, "../../../..");
const [copy, profile] = process.argv.slice(2);
const opt = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] ?? "" : ""; };
const stop = (why) => { console.error(`refusing to start: ${why}`); process.exit(2); };
const real = (p) => { const r = fs.realpathSync.native(p); return process.platform === "win32" ? r.toLowerCase() : r; };

/** Why this checkout is not exactly `commit`, or null. */
function checkoutProblem(commit) {
  if (!/^[0-9a-f]{40}$/.test(commit)) return "--commit <full id of the reviewed commit> is required";
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/i.test(k))); // no other repository or index
  const git = (...args) => {
    const r = spawnSync("git", ["--no-optional-locks", "-c", "core.fsmonitor=false", "-C", root, ...args], { env, encoding: "utf8", maxBuffer: 1 << 26 });
    return r.status === 0 ? r.stdout : null;
  };
  const top = git("rev-parse", "--show-toplevel")?.trim();
  if (!top || real(top) !== real(root)) return `${root} is not a git checkout`;
  const head = git("rev-parse", "HEAD")?.trim();
  if (head !== commit) return `${root} is at ${head ?? "no commit"}, not at ${commit}`;
  const changes = git("status", "--porcelain", "--untracked-files=all");
  if (changes !== "") return `${root} has local changes: ${changes?.trim().split("\n").slice(0, 5).join("; ") ?? "git status failed"}`;
  // Files git was told not to look at (assume-unchanged, skip-worktree) are missing from the status.
  const unwatched = git("ls-files", "-v")?.split("\n").filter((l) => l && !l.startsWith("H "));
  if (!unwatched || unwatched.length) return `${root} has files that git does not check: ${unwatched?.slice(0, 5).join("; ") ?? "git ls-files failed"}`;
  return null;
}

const harness = opt("--harness");
if (harness && (!fs.existsSync(harness) || real(harness) !== real(root))) stop(`--harness ${harness} is not the checkout this script is in (${root})`);
const checkout = checkoutProblem(opt("--commit"));
if (checkout) stop(checkout);

const load = (file) => import(pathToFileURL(path.join(root, file)).href);
const { approvalProblem } = await load("tools/smoke/ui/packaged/approval.mjs");
const approved = opt("--approved");
const approval = approvalProblem(approved);
if (approval) stop(approval);
if (!copy || !profile || copy.startsWith("--") || profile.startsWith("--") || fs.existsSync(profile)) stop("needs a prepared copy and a profile directory that does not exist yet");
const { containsKey, searchKey } = await load("tools/smoke/find-key.mjs");
const keyFile = path.resolve(opt("--key-file") || stop("--key-file is required"));
const key = /^api_key=(.+)$/m.exec(fs.readFileSync(keyFile, "utf8"))?.[1].trim() || stop("--key-file has no line api_key=…");

// Evidence of what was started and why, in the directory of the run's other logs. The same rule for paths as run.mjs.
const { assertScratchPath } = await load("tools/smoke/ui/paths.mjs");
let runDir;
try { runDir = assertScratchPath(`${assertScratchPath(profile, "the profile")}-run`, "the log directory"); } catch (e) { console.error(e.message); process.exit(2); }
const evidence = `checkout: ${opt("--commit")}, no local changes; approved: ${approved}`;
fs.mkdirSync(runDir, { recursive: true });
fs.appendFileSync(path.join(runDir, "live-packaged.log"), `${new Date().toISOString()} ${evidence}\n`);
console.log(evidence);

const r = spawnSync(process.execPath, [path.join(root, "tools/smoke/ui/run.mjs"), "--packaged", path.resolve(copy), "--approved", approved, "--user-data", path.resolve(profile), "--timeout", "200", "--scenario", path.join(root, "tools/smoke/ui/scenarios/live-isolated.cjs")], { cwd: root, encoding: "utf8", env: { ...process.env, FLUXGATE_SITE_ORIGIN: SITE, FLUXGATE_UI_KEY_FILE: keyFile } });
const out = `${r.stdout}${r.stderr}`;
console.log(out.replaceAll(key, "<KEY>"));
console.log(`exit ${r.status}`);
let files = 0;
const hits = [];
for (const dir of [profile, `${profile}-run`]) if (fs.existsSync(dir)) { const f = await searchKey(dir, key); files += f.files; hits.push(...f.hits); }
const printed = containsKey(Buffer.from(out), key);
console.log(`key search: ${files} files, ${hits.length} with the key ${hits.join(", ")}; in the output: ${printed}`);
process.exit(r.status === 0 && !hits.length && !printed && files ? 0 : 1);
