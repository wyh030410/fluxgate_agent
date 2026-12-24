// Pull requests of sessions: watched again after a start, taken over from the chat, repaired, merged and archived.
// gh is replaced by answers; no network.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import Database from "better-sqlite3";
import { buildBackend } from "./helpers/backend-process.mjs";

let mod, dir;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/pull-requests-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/panes-entry.ts" });
  mod = await import(pathToFileURL(file).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const A = "fluxgate:a", B = "fluxgate:b", url = (n) => `https://github.com/acme/shop/pull/${n}`;
const S = "11111111-1111-4111-8111-111111111111", S2 = "22222222-2222-4222-8222-222222222222";
const until = async (what) => { for (let i = 0; i < 200 && !what(); i++) await new Promise((r) => setTimeout(r, 10)); assert.ok(what()); };

function setup(t, over = {}) {
  const db = over.db ?? new Database(":memory:"), w = { db, events: [], calls: [], archived: [], repairs: [], active: A, archiveAll: false, busy: false, state: "idle", kind: "local-claude", me: "me", prs: {}, checks: [], comments: { pulls: [], issues: [], reviews: [] }, fail: null, ...over };
  mod.initPrSchema(db);
  class Gh extends mod.ProcessGhClient {
    async run(args) {
      w.calls.push(args);
      if (w.fail) throw new mod.GhError("gh failed", w.fail, "");
      const json = (v) => ({ stdout: JSON.stringify(v), stderr: "" });
      if (args[0] === "api" && args.includes("user")) return { stdout: `${w.me}\n`, stderr: "" };
      if (args[0] === "api") {
        const kind = /\/(pulls|issues)\//.exec(args.join(" "))[1];
        return { stdout: w.comments[kind].map((c) => JSON.stringify(c)).join("\n"), stderr: "" };
      }
      if (args[1] === "checks") return json(w.checks.map((c) => ({ link: "", state: c.bucket.toUpperCase(), ...c })));
      if (args.includes("reviews")) return json({ reviews: w.comments.reviews });
      if (args[1] === "merge") return { stdout: "", stderr: "" };
      const n = Number(args[2].split("/").pop());
      return json({ url: url(n), number: n, title: `PR ${n}`, state: "OPEN", headRefName: `feat/${n}`, baseRefName: "main", isDraft: false, autoMergeRequest: null, author: { login: "me" }, ...w.prs[n] });
    }
  }
  const make = () => {
    const service = new mod.PrService({
      db, gh: new Gh(), pollIntervalMs: over.poll ?? 1e6, activeAccountId: () => w.active, autoArchiveDefault: () => w.archiveAll,
      sessions: { getSession: () => ({ cwd: dir, runnerKind: w.kind, state: w.state }) },
      triggerAutoFix: async (_, id, message) => { if (w.busy) throw new Error("busy"); w.repairs.push(message); },
      autoArchive: async (_, id) => { w.archived.push(id); w.state = "archived"; },
      onPrEvent: (account, e) => w.events.push(`${account} ${e.kind}`)
    });
    t.after(() => service.dispose());
    return service;
  };
  return Object.assign(w, { make });
}

test("open pull requests are watched again after a start and after a change of account", async (t) => {
  const w = setup(t, { poll: 20 }), first = w.make();
  await first.adopt(A, S, url(7));
  first.dispose();
  w.events.length = 0;
  const second = w.make();
  assert.equal(second.getPr(A, S).prNumber, 7);
  second.startResuming();
  await until(() => w.events.includes(`${A} pr.ci_status`));
  w.active = B;
  await new Promise((r) => setTimeout(r, 80));
  const calls = w.calls.length;
  await new Promise((r) => setTimeout(r, 80));
  assert.equal(w.calls.length, calls, "nothing is asked for an account that is not in use");
  w.active = A;
  await until(() => w.calls.length > calls);
});

test("a pull request opened in the chat is managed like one made with the button", async (t) => {
  const w = setup(t), service = w.make();
  const seen = new mod.SessionPrs({ db: w.db, getPr: async (u) => { const n = Number(u.split("/").pop()); return { number: n, title: `PR ${n}`, state: w.prs[n]?.state ?? "OPEN" }; }, accountId: () => A, onOpen: (...a) => service.adopt(...a) });
  t.after(() => seen.dispose?.());
  let n = 0;
  seen.now = () => new Date(1e12 + ++n * 1000).toISOString();
  seen.record(A, S, url(7));
  seen.record(A, S, url(8));
  await seen.refreshSession(A, S);
  const record = service.getPr(A, S);
  assert.deepEqual([record.prNumber, record.headBranch, record.baseBranch, record.autoFix, record.ciStatus], [8, "feat/8", "main", false, "unknown"], "the newest open one");
  assert.equal(w.events.filter((e) => e.endsWith("pr.created")).length, 1);
  await seen.refreshSession(A, S);
  assert.equal(w.events.filter((e) => e.endsWith("pr.created")).length, 1, "only once");
  // One the user set something for stays while it is open.
  service.setAutoFix(A, S, true, []);
  seen.record(A, S, url(9));
  await seen.refreshSession(A, S);
  assert.equal(service.getPr(A, S).prNumber, 8);
  w.prs[8] = { state: "CLOSED" };
  await service.refreshCiStatus(A, S);
  await seen.refreshSession(A, S);
  assert.deepEqual([service.getPr(A, S).prNumber, service.getPr(A, S).autoFix], [9, false]);
  assert.equal(await service.adopt(A, S2, "javascript:alert(1)"), null);
  assert.equal(await service.adopt(B, S2, url(3)), null, "not for an account that is not in use");
});

test("sessions are archived after a merge by their own switch or the account's setting", async (t) => {
  for (const [name, own, all, expected] of [["neither", false, false, 0], ["own switch", true, false, 1], ["setting", false, true, 1]]) {
    const w = setup(t), service = w.make();
    await service.adopt(A, S, url(7));
    if (own) service.setAutoArchive(A, S, true);
    w.archiveAll = all;
    assert.equal(service.getPr(A, S).autoArchiveDefault, all);
    w.prs[7] = { state: "MERGED" };
    await service.refreshCiStatus(A, S);
    assert.equal(w.archived.length, expected, name);
  }
  const w = setup(t, { archiveAll: true }), service = w.make();
  await service.adopt(A, S, url(7));
  w.prs[7] = { state: "MERGED" };
  w.state = "running";
  await service.refreshCiStatus(A, S);
  assert.equal(w.archived.length, 0, "not during a turn");
  w.state = "idle";
  service.resumePolling();
  await until(() => w.archived.length === 1);
});

test("a repair the session did not take is asked for again", async (t) => {
  const w = setup(t), service = w.make();
  await service.adopt(A, S, url(7));
  w.checks = [{ name: "ci", bucket: "fail", link: "https://github.com/acme/shop/actions/runs/1" }];
  await service.refreshCiStatus(A, S);
  assert.equal(w.repairs.length, 0, "off by default");
  service.setAutoFix(A, S, true, ["Rev"]);
  w.busy = true;
  await service.refreshCiStatus(A, S);
  assert.deepEqual(service.getPr(A, S).fixedCheckIds, []);
  w.busy = false;
  await service.refreshCiStatus(A, S);
  await service.refreshCiStatus(A, S);
  assert.equal(w.repairs.length, 1, "once it was taken, never again for this run");
  assert.match(w.repairs[0], /push/i);
});

test("comments on lines start a repair only for allowed people, together and after a busy time", async (t) => {
  const w = setup(t), service = w.make();
  await service.adopt(A, S, url(7));
  service.setAutoFix(A, S, true, ["rev"]);
  const at = new Date(Date.now() + 1000).toISOString();
  const comment = (id, login, type = "User", over = {}) => ({ id, body: `text ${id}`, path: "src/a.ts", line: 3, author_association: "MEMBER", created_at: at, user: { login, type }, ...over });
  w.comments.pulls = [comment(1, "rev"), comment(2, "stranger"), comment(3, "rev", "Bot"), comment(4, "rev", "User", { created_at: "2001-01-01T00:00:00Z" })];
  w.comments.issues = [comment(5, "rev", "User", { path: null, line: null })];
  w.busy = true;
  await service.refreshReviewComments(A, S);
  assert.deepEqual(service.getPr(A, S).processedCommentIds, []);
  w.busy = false;
  await service.refreshReviewComments(A, S);
  assert.equal(w.repairs.length, 1);
  assert.match(w.repairs[0], /text 1/);
  assert.match(w.repairs[0], /src\/a\.ts/);
  assert.match(w.repairs[0], /text 5/);
  assert.doesNotMatch(w.repairs[0], /text [234]/);
  await service.refreshReviewComments(A, S);
  assert.equal(w.repairs.length, 1);
  assert.equal(w.events.filter((e) => e.endsWith("pr.review_comment")).length, 2, "each comment is shown once");
  assert.ok(w.calls.some((c) => c[0] === "api" && c.includes("repos/acme/shop/pulls/7/comments")));
  // GitHub away: nothing is skipped.
  w.comments.pulls.push(comment(6, "rev"));
  w.fail = "network_error";
  await service.refreshReviewComments(A, S);
  w.fail = null;
  await service.refreshReviewComments(A, S);
  assert.match(w.repairs[1], /text 6/);
});

test("merge when ready can be turned off, here or on the website", async (t) => {
  const w = setup(t), service = w.make();
  await service.adopt(A, S, url(7));
  assert.equal((await service.enableMergeWhenReady(A, S, "squash")).mergeWhenReady, true);
  assert.equal((await service.disableMergeWhenReady(A, S)).mergeWhenReady, false);
  assert.deepEqual(w.calls.at(-1), ["pr", "merge", url(7), "--disable-auto"]);
  await service.enableMergeWhenReady(A, S, "squash");
  await service.refreshCiStatus(A, S);
  assert.equal(service.getPr(A, S).mergeWhenReady, false, "GitHub says it is off");
});

test("in SSH and WSL sessions merge when ready is only for the user's own pull requests", async (t) => {
  for (const kind of ["ssh", "wsl"]) {
    const w = setup(t, { kind }), service = w.make();
    await service.adopt(A, S, url(7));
    assert.equal((await service.enableMergeWhenReady(A, S, "squash")).mergeWhenReady, true, kind);
    w.prs[7] = { author: { login: "someone" } };
    await assert.rejects(service.enableMergeWhenReady(A, S, "squash"), (e) => e.reason === "gh_ssh_unsupported");
  }
});
