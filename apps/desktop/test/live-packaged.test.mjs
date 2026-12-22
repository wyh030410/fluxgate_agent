// tools/smoke/ui/packaged/live-packaged.mjs loads nothing before it knows that its checkout is the reviewed commit,
// unchanged. Run in small repositories of its own, whose approval.mjs leaves a trace when it is imported. No app is
// started: it stops at the consent, or the repository has a stand-in for run.mjs.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const packaged = path.resolve(import.meta.dirname, "../../../tools/smoke/ui/packaged");
const gen = path.join(import.meta.dirname, ".generated");
fs.mkdirSync(gen, { recursive: true });
const root = fs.mkdtempSync(path.join(gen, "live-packaged-"));
test.after(() => fs.rmSync(root, { recursive: true, force: true }));
const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/i.test(k)));
const git = (dir, ...args) => {
  const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", "-c", "commit.gpgsign=false", "-c", "core.autocrlf=false", "-C", dir, ...args], { env, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
};
let n = 0;
function checkout() {
  const dir = path.join(root, `repo-${++n}`), to = path.join(dir, "tools/smoke/ui/packaged"), trace = path.join(root, `imported-${n}`);
  fs.mkdirSync(to, { recursive: true });
  fs.copyFileSync(path.join(packaged, "live-packaged.mjs"), path.join(to, "live-packaged.mjs"));
  fs.writeFileSync(path.join(to, "approval.mjs"), `import fs from "node:fs";\nfs.writeFileSync(${JSON.stringify(trace)}, "");\nexport const approvalProblem = () => "no consent (test)";\n`);
  git(dir, "init", "-q");
  git(dir, "add", "-A");
  git(dir, "commit", "-qm", "one");
  return { dir, trace, approval: path.join(to, "approval.mjs"), commit: git(dir, "rev-parse", "HEAD") };
}
const run = (dir, args, extra = {}) => spawnSync(process.execPath, [path.join(dir, "tools/smoke/ui/packaged/live-packaged.mjs"), path.join(root, "copy"), path.join(root, "profile"), ...args], { cwd: root, env: { ...env, ...extra }, encoding: "utf8", timeout: 60_000 });

test("the reviewed commit without changes gets as far as the consent", () => {
  const c = checkout();
  for (const args of [[], ["--harness", c.dir]]) {
    const r = run(c.dir, ["--commit", c.commit, ...args]);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /^refusing to start: no consent \(test\)/);
  }
  assert.ok(fs.existsSync(c.trace), "approval.mjs of the checkout was imported (the trace works)");
});

test("the commit and the consent are in the run's log before the app is started, the key is not", () => {
  const c = checkout(), key = `sk-${"made-up-".repeat(4)}`, keyFile = path.join(root, "key.txt"), profile = path.join(root, "live-profile"), log = path.join(`${profile}-run`, "live-packaged.log");
  const consent = "owner=2026-12-22 coco=msg_000000000000"; // the tests' made-up id, refused by every real run
  fs.writeFileSync(keyFile, `api_key=${key}\n`);
  fs.writeFileSync(c.approval, "export const approvalProblem = () => null;\n");
  for (const f of ["tools/smoke/find-key.mjs", "tools/smoke/ui/paths.mjs"]) fs.copyFileSync(path.resolve(packaged, "../../../..", f), path.join(c.dir, f));
  // Instead of an app: shows the log as it is at that moment, and prints the key.
  fs.writeFileSync(path.join(c.dir, "tools/smoke/ui/run.mjs"), `import fs from "node:fs";\nconsole.log("log at start: " + fs.readFileSync(${JSON.stringify(log)}, "utf8"));\nconsole.log(${JSON.stringify(key)});\nfs.mkdirSync(${JSON.stringify(profile)});\nfs.writeFileSync(${JSON.stringify(path.join(profile, "x"))}, "");\n`);
  git(c.dir, "add", "-A");
  git(c.dir, "commit", "-qm", "stand-ins");
  const commit = git(c.dir, "rev-parse", "HEAD");
  const start = (to) => spawnSync(process.execPath, [path.join(c.dir, "tools/smoke/ui/packaged/live-packaged.mjs"), path.join(root, "copy"), to, "--commit", commit, "--key-file", keyFile, "--approved", consent], { cwd: root, env: { ...env, FLUXGATE_UI_ALLOWED_ROOT: root }, encoding: "utf8", timeout: 60_000 });
  const line = `checkout: ${commit}, no local changes; approved: ${consent}`;
  const r = start(profile);
  const text = fs.readFileSync(log, "utf8");
  assert.match(text, /^\d{4}-\d\d-\d\dT[\d:.]+Z checkout: .*\n$/, "one line with its time");
  assert.ok(text.endsWith(` ${line}\n`), text);
  assert.ok(r.stdout.includes(`log at start: ${text}`), `written before the start\n${r.stdout}${r.stderr}`);
  assert.ok(!text.includes(key.slice(3, 17)) && !r.stdout.includes(key), "no key in the log or the output");
  // Added to what is there, not in its place.
  fs.rmSync(profile, { recursive: true });
  start(profile);
  assert.equal(fs.readFileSync(log, "utf8").split("\n").filter((l) => l.endsWith(line)).length, 2);
  // A place where run.mjs would refuse to write gets no log either.
  const outside = path.join(gen, `outside-${process.pid}`), refused = start(outside);
  assert.equal(refused.status, 2, refused.stdout + refused.stderr);
  assert.match(refused.stderr, /refusing to start: the profile .* is not a directory below the scratch root/);
  assert.equal(fs.existsSync(`${outside}-run`), false);
});

test("anything else is refused before a file of the checkout is imported", () => {
  const other = checkout();
  const cases = {
    "no commit": [() => [], /--commit .* is required/],
    "a short commit": [(c) => ["--commit", c.commit.slice(0, 7)], /--commit .* is required/],
    "another commit": [() => ["--commit", "0".repeat(40)], /not at 0{40}/],
    "a commit after the reviewed one": [(c) => { fs.appendFileSync(c.approval, "//\n"); git(c.dir, "commit", "-qam", "two"); return ["--commit", c.commit]; }, /is at [0-9a-f]{40}, not at/],
    "a changed file": [(c) => { fs.appendFileSync(c.approval, "//\n"); return ["--commit", c.commit]; }, /has local changes: .*approval\.mjs/],
    "a new file": [(c) => { fs.writeFileSync(path.join(c.dir, "new.mjs"), ""); return ["--commit", c.commit]; }, /has local changes: .*new\.mjs/],
    "a changed file hidden from git": [(c) => { git(c.dir, "update-index", "--assume-unchanged", "tools/smoke/ui/packaged/approval.mjs"); fs.appendFileSync(c.approval, "//\n"); return ["--commit", c.commit]; }, /files that git does not check: h .*approval\.mjs/],
    "a skipped file": [(c) => { git(c.dir, "update-index", "--skip-worktree", "tools/smoke/ui/packaged/approval.mjs"); fs.appendFileSync(c.approval, "//\n"); return ["--commit", c.commit]; }, /files that git does not check: S .*approval\.mjs/],
    "another directory as --harness": [(c) => ["--commit", c.commit, "--harness", other.dir], /is not the checkout this script is in/],
    "no repository of its own": [(c) => { fs.renameSync(path.join(c.dir, ".git"), path.join(root, `git-${n}`)); return ["--commit", c.commit]; }, /is not a git checkout/],
    "GIT_DIR of a clean repository": [(c) => { fs.appendFileSync(c.approval, "//\n"); return ["--commit", other.commit]; }, /is at|has local changes/, () => ({ GIT_DIR: path.join(other.dir, ".git"), GIT_WORK_TREE: other.dir })]
  };
  for (const [name, [change, expected, extra]] of Object.entries(cases)) {
    const c = checkout();
    const r = run(c.dir, change(c), extra?.());
    assert.equal(r.status, 2, `${name}: ${r.stdout}${r.stderr}`);
    assert.match(r.stderr, expected, name);
    assert.equal(fs.existsSync(c.trace), false, `${name}: nothing was imported`);
  }
  assert.equal(fs.existsSync(other.trace), false);
});

test("only Node's own modules are imported before the check", () => {
  const source = fs.readFileSync(path.join(packaged, "live-packaged.mjs"), "utf8");
  for (const [, from] of source.matchAll(/^import .* from "([^"]+)"/gm)) assert.match(from, /^node:/);
  assert.ok(source.indexOf("if (checkout) stop(checkout);") < source.indexOf("await load("));
});
