// The GitHub CLI client. gh is replaced by answers in the format of gh 2.92 (it refuses unknown flags and fields
// the way gh does); git is real, with a bare repository in a temporary folder as the remote. No network.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import Database from "better-sqlite3";
import { buildBackend } from "./helpers/backend-process.mjs";

let mod, dir;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/gh-client-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/gh-client-entry.ts" });
  mod = await import(pathToFileURL(file).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const PR = "https://github.com/acme/shop/pull/7";
const NOT_PUSHED = "aborted: you must first push the current branch to a remote, or use the --head flag";
const CHECK_FIELDS = ["bucket", "completedAt", "description", "event", "link", "name", "startedAt", "state", "workflow"];
const CREATE_FLAGS = ["--title", "--body", "--draft", "--base"];

/** answers: { create: [..], view, checks, defaultBranch }; a string starting with "!" is a failure's stderr. */
function client(answers = {}) {
  const calls = [];
  const creates = [...(answers.create ?? [`${PR}\n`])];
  class Fake extends mod.ProcessGhClient {
    async run(args, cwd) {
      calls.push(args);
      let out;
      if (args[0] === "--version") out = "gh version 2.92.0";
      else if (args[0] === "auth") out = "✓ Logged in to github.com";
      else if (args[0] === "repo") out = JSON.stringify({ url: "https://github.com/acme/shop", defaultBranchRef: { name: answers.defaultBranch ?? "main" } });
      else if (args[1] === "create") {
        const unknown = args.filter((a) => a.startsWith("--") && !CREATE_FLAGS.includes(a));
        out = unknown.length ? `!unknown flag: ${unknown[0]}` : creates.shift();
      } else if (args[1] === "checks") {
        const bad = args[args.indexOf("--json") + 1].split(",").find((f) => !CHECK_FIELDS.includes(f));
        out = bad ? `!Unknown JSON field: "${bad}"` : answers.checks;
      } else if (args[1] === "view") out = answers.view ?? JSON.stringify({ url: PR, number: 7, title: "Real title", state: "OPEN", headRefName: "feat/x", baseRefName: "main", isDraft: false, autoMergeRequest: null });
      if (out.startsWith("!")) throw new mod.GhError("gh failed", mod.classifyGhFailure(out.slice(1), 1), out.slice(1));
      return { stdout: out, stderr: "" };
    }
  }
  return { gh: new Fake(), calls };
}

/** A clone on `branch` with `commits` commits that the remote does not have. */
async function repo(t, { branch = "feat/x", commits = 1, remote = "origin" } = {}) {
  const root = await mkdtemp(path.join(dir, "repo-")), bare = path.join(root, "remote.git"), work = path.join(root, "work");
  const git = (cwd, ...args) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", "-c", "commit.gpgsign=false", ...args], { cwd, encoding: "utf8", stdio: "pipe" }).trim();
  git(root, "init", "-q", "--bare", "-b", "main", bare);
  git(root, "init", "-q", "-b", "main", work);
  git(work, "remote", "add", remote, bare);
  git(work, "commit", "-q", "--allow-empty", "-m", "first");
  git(work, "push", "-q", remote, "main");
  if (branch !== "main") git(work, "checkout", "-q", "-b", branch);
  for (let i = 0; i < commits; i++) git(work, "commit", "-q", "--allow-empty", "-m", `c${i}`);
  return { work, bare, git: (...a) => git(work, ...a), remoteGit: (...a) => git(bare, ...a), heads: () => git(bare, "for-each-ref", "--format=%(refname:short)", "refs/heads").split("\n") };
}
const reason = (r) => (err) => err instanceof mod.GhError && err.reason === r;

test("create reads the address gh prints and looks the rest up", async () => {
  const { gh, calls } = client();
  assert.deepEqual(await gh.createPr({ cwd: dir, title: "T", draft: true, base: "main" }), { url: PR, number: 7, title: "Real title", headBranch: "feat/x", baseBranch: "main" });
  assert.deepEqual(calls[0], ["pr", "create", "--title", "T", "--body", "", "--draft", "--base", "main"]);
});

test("a created pull request is kept when looking it up fails", async (t) => {
  const { work } = await repo(t);
  for (const view of ["!connect: timeout", "!no access"])
    assert.deepEqual(await client({ view }).gh.createPr({ cwd: work, title: "T" }), { url: PR, number: 7, title: "T", headBranch: "feat/x", baseBranch: "" });
  await assert.rejects(client({ create: ["something else"] }).gh.createPr({ cwd: work, title: "T" }), reason("unknown"));
});

test("an unpushed branch is pushed under its own name, then created", async (t) => {
  for (const remote of ["origin", "upstream"]) {
    const r = await repo(t, { remote });
    r.git("config", "branch.feat/x.remote", remote);
    r.git("config", "branch.feat/x.merge", "refs/heads/main");
    const { gh, calls } = client({ create: [`!${NOT_PUSHED}`, `${PR}\n`] });
    const main = r.remoteGit("rev-parse", "main");
    assert.equal((await gh.createPr({ cwd: r.work, title: "T" })).number, 7);
    assert.deepEqual(r.heads(), ["feat/x", "main"]);
    assert.equal(r.remoteGit("rev-parse", "feat/x"), r.git("rev-parse", "HEAD"));
    assert.equal(r.remoteGit("rev-parse", "main"), main, "main is untouched");
    assert.equal(r.git("rev-parse", "--abbrev-ref", "@{u}"), `${remote}/feat/x`);
    assert.equal(calls.filter((c) => c[1] === "create").length, 2);
  }
});

test("publishing a branch runs no hook of the repository", async (t) => {
  for (const setup of [() => ".git/hooks", (r) => (r.git("config", "core.hooksPath", ".husky"), ".husky")]) {
    const r = await repo(t), folder = path.join(r.work, setup(r));
    await mkdir(folder, { recursive: true });
    for (const name of ["pre-push", "reference-transaction"]) await writeFile(path.join(folder, name), "#!/bin/sh\necho ran >> \"$(git rev-parse --show-toplevel)/ran\"\n", { mode: 0o755 });
    const { gh } = client({ create: [`!${NOT_PUSHED}`, `${PR}\n`] });
    await gh.createPr({ cwd: r.work, title: "T" });
    assert.deepEqual(r.heads(), ["feat/x", "main"]);
    assert.equal(existsSync(path.join(r.work, "ran")), false);
  }
});

test("the main branch, the target branch and a detached head are never pushed", async (t) => {
  const tryIt = async (r, answers = {}, opts = {}) => {
    const before = r.remoteGit("for-each-ref");
    await assert.rejects(client({ create: [`!${NOT_PUSHED}`], ...answers }).gh.createPr({ cwd: r.work, title: "T", ...opts }), reason("no_work_branch"));
    assert.equal(r.remoteGit("for-each-ref"), before);
  };
  await tryIt(await repo(t, { branch: "main" }));
  await tryIt(await repo(t, { branch: "main" }), { defaultBranch: "develop" });
  await tryIt(await repo(t, { branch: "develop" }), { defaultBranch: "develop" });
  await tryIt(await repo(t, { branch: "release" }), {}, { base: "release" });
  const detached = await repo(t);
  detached.git("checkout", "-q", "--detach");
  await tryIt(detached);
});

test("nothing is pushed without new commits, or when the default branch is unknown", async (t) => {
  const r = await repo(t, { commits: 0 });
  await assert.rejects(client({ create: [`!${NOT_PUSHED}`] }).gh.createPr({ cwd: r.work, title: "T" }), reason("no_commits"));
  const other = await repo(t);
  await assert.rejects(client({ create: [`!${NOT_PUSHED}`], defaultBranch: "" }).gh.createPr({ cwd: other.work, title: "T" }), reason("unknown"));
  assert.deepEqual([r.heads(), other.heads()], [["main"], ["main"]]);
});

/** More remotes for a clone: { name: address }, each with its own bare repository behind the address. */
function addRemotes(r, remotes) {
  const bares = {};
  for (const [name, address] of Object.entries(remotes)) {
    const bare = path.join(path.dirname(r.work), `${name}.git`);
    execFileSync("git", ["clone", "-q", "--bare", r.bare, bare]);
    if (name === "origin") r.git("remote", "remove", "origin");
    r.git("remote", "add", name, address);
    r.git("config", `url.${bare.replaceAll("\\", "/")}.insteadOf`, address);
    r.git("fetch", "-q", name);
    bares[name] = () => execFileSync("git", ["for-each-ref", "--format=%(refname:short)", "refs/heads"], { cwd: bare, encoding: "utf8" }).trim().split("\n");
  }
  return bares;
}
const pushThenCreate = (r) => client({ create: [`!${NOT_PUSHED}`, PR] }).gh.createPr({ cwd: r.work, title: "T" });

test("with several remotes the branch goes to the fork, or where git is configured to push", async (t) => {
  const fork = await repo(t);
  const at = addRemotes(fork, { origin: "https://github.com/me/shop.git", upstream: "git@github.com:acme/shop.git" });
  fork.git("config", "branch.feat/x.remote", "upstream");
  fork.git("config", "branch.feat/x.merge", "refs/heads/main");
  await pushThenCreate(fork);
  assert.deepEqual([at.origin(), at.upstream()], [["feat/x", "main"], ["main"]]);
  fork.git("checkout", "-q", "-b", "feat/y");
  fork.git("config", "remote.pushDefault", "upstream");
  await pushThenCreate(fork);
  assert.deepEqual([at.origin(), at.upstream()], [["feat/x", "main"], ["feat/y", "main"]]);
});

test("nothing goes to another host or to a guessed remote", async (t) => {
  const r = await repo(t);
  const at = addRemotes(r, { origin: "https://gitlab.com/acme/shop.git", github: "https://github.com/acme/shop.git" });
  await pushThenCreate(r);
  assert.deepEqual([at.origin(), at.github()], [["main"], ["feat/x", "main"]]);
  // `gh pr checkout` of somebody else's pull request stores an address instead of a remote name.
  r.git("checkout", "-q", "-b", "theirs");
  r.git("config", "branch.theirs.remote", "https://github.com/them/shop.git");
  r.git("config", "branch.theirs.merge", "refs/heads/theirs");
  await assert.rejects(pushThenCreate(r), reason("push_failed"));
  assert.deepEqual([at.origin(), at.github()], [["main"], ["feat/x", "main"]]);
});

test("a single-branch clone remembers that the branch is pushed", async (t) => {
  const r = await repo(t);
  r.git("config", "remote.origin.fetch", "+refs/heads/main:refs/remotes/origin/main");
  await pushThenCreate(r);
  assert.equal(r.git("rev-parse", "refs/remotes/origin/feat/x"), r.git("rev-parse", "HEAD"));
});

test("a command that takes too long and a dropped connection are network problems", async (t) => {
  const { gh } = client();
  await assert.rejects(gh.exec(process.execPath, ["-e", "setTimeout(() => {}, 20000)"], dir, 200), reason("timeout"));
  const r = await repo(t), exec = gh.exec.bind(gh);
  gh.exec = (file, args, ...rest) => {
    if (!args.includes("push")) return exec(file, args, ...rest);
    throw new mod.GhError("x", "push_failed", "fatal: unable to access 'https://github.com/a/b/': Recv failure: Connection was reset");
  };
  await assert.rejects(gh.pushBranch(r.work), reason("network_error"));
});

test("a diverged remote branch is not overwritten", async (t) => {
  const r = await repo(t);
  r.git("push", "-q", "origin", "feat/x");
  const theirs = r.remoteGit("rev-parse", "feat/x");
  r.git("commit", "-q", "--amend", "--allow-empty", "-m", "rewritten");
  await assert.rejects(client({ create: [`!${NOT_PUSHED}`] }).gh.createPr({ cwd: r.work, title: "T" }), reason("push_failed"));
  assert.equal(r.remoteGit("rev-parse", "feat/x"), theirs);
});

test("checks use gh's own summary; no checks is an answer, not a failure", async () => {
  const link = "https://github.com/acme/shop/actions/runs/1/job/2";
  const rows = [["pass", "SUCCESS"], ["fail", "TIMED_OUT"], ["pending", "IN_PROGRESS"], ["skipping", "NEUTRAL"], ["cancel", "CANCELLED"]].map(([bucket, state]) => ({ name: bucket, bucket, state, link }));
  const checks = await client({ checks: JSON.stringify(rows) }).gh.getChecks(PR);
  assert.deepEqual(checks.map((c) => c.status), ["success", "failed", "pending", "skipped", "cancelled"]);
  assert.deepEqual(checks[1], { name: "fail", runId: link, status: "failed", conclusion: "TIMED_OUT", detailsUrl: link });
  assert.deepEqual(await client({ checks: "!no checks reported on the 'x' branch" }).gh.getChecks(PR), []);
  await assert.rejects(client({ checks: "!dial tcp: connect refused" }).gh.getChecks(PR), reason("network_error"));
});

test("the service stores the pull request, reads its checks and names the reason of a refusal", async (t) => {
  const r = await repo(t), account = "fluxgate:a", id = "11111111-1111-4111-8111-111111111111";
  const db = new Database(":memory:"), events = [];
  mod.initPrSchema(db);
  const make = (answers) => new mod.PrService({ db, gh: client(answers).gh, sessions: { getSession: () => ({ cwd: r.work, runnerKind: "local-claude", state: "idle" }) }, onPrEvent: (_, e) => events.push(e.kind) });
  const link = "https://github.com/acme/shop/actions/runs/1/job/2";
  const service = make({ create: [`!${NOT_PUSHED}`, PR], checks: JSON.stringify([{ name: "ci", bucket: "pass", state: "SUCCESS", link }]) });
  t.after(() => service.dispose());
  assert.equal((await service.createPr(account, id, { title: "T" })).prNumber, 7);
  const status = await service.getCiStatus(account, id);
  assert.deepEqual([status.status, status.isOffline, status.checks.length], ["success", false, 1]);
  assert.deepEqual(events, ["pr.created", "pr.ci_status"]);
  for (const [stderr, hint] of [["pull request create failed: GraphQL: No commits between main and feat/x", "gh_no_commits"], ['head branch "main" is the same as base branch "main", cannot create a pull request', "gh_no_work_branch"], ['a pull request for branch "x" into branch "main" already exists:', "gh_pr_exists"]])
    await assert.rejects(make({ create: [`!${stderr}`] }).createPr(account, id, { title: "T" }), (err) => {
      const seen = [];
      mod.prErrorResponse({ json: (body, status2) => seen.push(body.error.hint, status2) }, err);
      assert.equal(err.reason, hint);
      assert.equal(seen[0], hint);
      assert.ok(seen[1] < 600);
      return true;
    });
});
