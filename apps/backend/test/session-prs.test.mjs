// The pull requests listed per session (sidebar badges): found in the chat's `gh pr create` calls, several per
// session, state read back from GitHub. gh itself is replaced; nothing here reaches the network.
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
  dir = await mkdtemp(path.resolve("test/.generated/session-prs-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/session-prs-entry.ts" });
  mod = await import(pathToFileURL(file).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const A = "fluxgate:a", B = "fluxgate:b", S1 = "11111111-1111-4111-8111-111111111111", S2 = "22222222-2222-4222-8222-222222222222";
const url = (n) => `https://github.com/acme/shop/pull/${n}`;
const settle = () => new Promise((r) => setTimeout(r, 20));

function setup(t, { answers = {}, db = new Database(":memory:"), now } = {}) {
  const asked = [];
  const prs = new mod.SessionPrs({ db, now, accountId: () => A, intervalMs: 3_600_000, getPr: async (u) => {
    asked.push(u);
    if (answers[u] instanceof Error) throw answers[u];
    return answers[u] ?? null;
  } });
  t.after(() => prs.dispose());
  let id = 0;
  const run = async (command, content, { name = "Bash", isError = false, sessionId = S1 } = {}) => {
    const toolUseId = `toolu_${++id}`;
    prs.observe({ accountId: A, sessionId, kind: "tool.input", payload: { toolUseId, name, input: { command } } });
    prs.observe({ accountId: A, sessionId, kind: "tool.result", payload: { toolUseId, isError, content } });
    await settle();
  };
  return { prs, run, asked, answers, db };
}

test("only complete https pull request addresses count", () => {
  assert.deepEqual(mod.pullRequestUrl(`${url(7)}/?x=1#y`), { url: url(7), number: 7 });
  for (const bad of ["", "nothing", "http://github.com/a/b/pull/1", "https://u:p@github.com/a/b/pull/1", "https://github.com/a/b/issues/1", "https://github.com/a/b/pull/0", "https://github.com/a/b/pull/1/files", "javascript:alert(1)"])
    assert.equal(mod.pullRequestUrl(bad), null, bad);
  assert.deepEqual(mod.createdPullRequests(`Creating pull request\r\n\r\n${url(1)}\r\nsee ${url(2)}\n${url(1)}`), [{ url: url(1), number: 1 }]);
});

test("a session collects every pull request opened in its chat, and their state", async (t) => {
  const { prs, run, answers } = setup(t, { answers: { [url(1)]: { title: "One", state: "OPEN" } } });
  await run('git push && gh pr create --title "One" --body x', `remote: ok\n${url(1)}\n`);
  await run("gh.exe pr create --fill", url(2), { name: "PowerShell" });
  assert.deepEqual(prs.list(A), { [S1]: [{ url: url(1), number: 1, title: "One", state: "open" }, { url: url(2), number: 2, title: "", state: "open" }] });
  answers[url(1)] = { title: "One", state: "MERGED" };
  await run("gh pr merge 1 --merge", "merged");
  assert.deepEqual(prs.list(A)[S1].map((p) => p.state), ["merged", "open"]);
  assert.deepEqual(prs.list(B), {}, "another account sees nothing");
});

test("pull requests that are only mentioned are ignored", async (t) => {
  const { prs, run } = setup(t);
  await run("gh pr view 3", url(3));
  await run("cat notes.txt", url(3));
  await run("gh pr create --fill", url(3), { name: "Read" });
  await run("gh pr create --fill", `Warning: see ${url(3)} for help`);
  assert.deepEqual(prs.list(A), {});
});

test("refresh asks about open ones only and keeps the last state when GitHub does not answer", async (t) => {
  const { prs, asked, answers } = setup(t, { answers: { [url(1)]: { title: "", state: "CLOSED" }, [url(2)]: new Error("offline") } });
  for (const n of [1, 2, 3]) prs.record(A, S1, url(n), `T${n}`);
  prs.record(B, S2, url(4));
  await Promise.all([prs.refresh(), prs.refresh()]);
  assert.deepEqual(asked.sort(), [url(1), url(2), url(3)], "one round, current account only");
  assert.deepEqual(prs.list(A)[S1].map((p) => [p.title, p.state]), [["T1", "closed"], ["T2", "open"], ["T3", "open"]]);
  asked.length = 0;
  answers[url(2)] = { title: "New", state: "MERGED" };
  await prs.refresh();
  assert.deepEqual(asked.sort(), [url(2), url(3)]);
  assert.equal(prs.list(A)[S1][1].title, "New");
});

test("a pull request reopened on the website is noticed within the hour", async (t) => {
  let clock = Date.parse("2026-01-01T00:00:00Z");
  const { prs, answers, asked } = setup(t, { now: () => new Date(clock).toISOString(), answers: { [url(1)]: { title: "", state: "CLOSED" } } });
  prs.record(A, S1, url(1));
  await prs.refresh();
  answers[url(1)] = { title: "", state: "OPEN" };
  clock += 1_800_000;
  await prs.refresh();
  assert.equal(asked.length, 1);
  clock += 1_900_000;
  await prs.refresh();
  assert.equal(prs.list(A)[S1][0].state, "open");
});

test("the list survives a restart, takes over panel pull requests and goes with the session", async (t) => {
  const { prs, db } = setup(t);
  prs.record(A, S1, url(1));
  db.prepare(`INSERT INTO workbench_pr_items (id, account_id, session_id, pr_url, pr_number, title, head_branch, base_branch, pr_state, created_at, updated_at)
    VALUES ('x', ?, ?, ?, 9, 'Panel', 'h', 'main', 'merged', '2026-01-01', '2026-01-01')`).run(A, S2, url(9));
  const again = setup(t, { db }).prs;
  assert.deepEqual(again.list(A), { [S1]: [{ url: url(1), number: 1, title: "", state: "open" }], [S2]: [{ url: url(9), number: 9, title: "Panel", state: "merged" }] });
  const observer = mod.createWave5SessionObserver({ computer: () => null, scheduler: () => null, pullRequests: () => null, sessionPrs: () => again });
  observer({ accountId: A, sessionId: S1, kind: "session.state", payload: { state: "archived" } });
  assert.ok(again.list(A)[S1], "archiving keeps it");
  observer({ accountId: A, sessionId: S1, kind: "session.deleted", payload: {} });
  assert.deepEqual(Object.keys(again.list(A)), [S2]);
});

test("the list route answers for the current account", async (t) => {
  const { prs } = setup(t);
  prs.record(A, S1, url(1), "One");
  const app = mod.pullRequestRoutes({ accountId: () => A, sessionPrs: () => prs, prService: () => ({ getPr: () => null }) });
  const body = await (await app.request("/pull-requests")).json();
  assert.deepEqual(body, { ok: true, data: { sessions: { [S1]: [{ url: url(1), number: 1, title: "One", state: "open" }] } } });
  assert.deepEqual(await (await app.request(`/pull-requests/${S1}`)).json(), { ok: true, data: null });
});
