// tools/smoke/ui/packaged/live-packaged.mjs loads nothing before it knows that its checkout is the reviewed commit,
// unchanged. Run in small repositories of its own, whose approval.mjs leaves a trace when it is imported; it never
// gets past the consent, so nothing is started.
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
