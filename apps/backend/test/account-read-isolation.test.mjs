// Read paths that must show only the current account's data (Security follow-up to PR #30):
//   7. GET /local-data named every account's worktree paths and branches;
//   8. a session event stream stayed open (and kept delivering) after the account changed;
//   9. an attachment image was readable by id without checking that its session is the account's.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const Database = require("better-sqlite3");
const generated = path.resolve("test/.generated/account-read");
const A = "fluxgate:101", B = "fluxgate:202", LOCAL = "local:0123456789abcdef0123456789abcdef";
let mod;

test.before(async () => {
  await rm(generated, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  await mkdir(generated, { recursive: true });
  const outfile = path.join(generated, "account-read.mjs");
  await build({ entryPoints: ["test/account-read-entry.ts"], bundle: true, platform: "node", format: "esm", outfile, target: "node20", logLevel: "error", packages: "external" });
  mod = await import(pathToFileURL(outfile).href);
});
test.after(() => rm(generated, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

test("7. /local-data names only the current account's worktrees; others are only counted", async () => {
  const db = new Database(":memory:");
  const store = new mod.WorktreeStore(db);
  const now = new Date().toISOString();
  const row = (id, acct, p, branch, state = "active") => db.prepare(`INSERT INTO workbench_worktree_trees (id, account_id, session_id, project_id, repo_root, git_common_dir, path, cwd, location_root, location_kind, branch, base_ref, state, created_at, updated_at)
    VALUES (?, ?, ?, 'p', 'C:/repo', 'C:/repo/.git', ?, ?, 'C:/wt', 'project', ?, 'main', ?, ?, ?)`).run(id, acct, `s-${id}`, p, p, branch, state, now, now);
  row("a1", A, "C:/wt/a-secret-topic", "fluxgate/a-secret-topic");
  row("b1", B, "C:/wt/b-work", "fluxgate/b-work");
  row("b2", B, "C:/wt/b-old", "fluxgate/b-old", "removed");
  let current = B;
  const service = { store };
  const svc = mod.createLocalDataService({
    db, running: () => ({ sessions: 0, terminals: 0, previews: 0 }), stopAll: async () => {},
    worktrees: () => mod.WorktreeService.prototype.localDataTrees.call(service, current),
    signOut: async () => []
  });
  let plan = await svc.plan();
  assert.deepEqual(plan.worktrees.map((t) => [t.path, t.branch]), [["C:/wt/b-work", "fluxgate/b-work"]], "B sees only B's tree");
  assert.equal(plan.otherAccountWorktrees, 1, "A's tree is counted, not named");
  assert.ok(!JSON.stringify(plan).includes("a-secret-topic"));
  const prepared = await svc.prepare("CLEAR_LOCAL_DATA");
  assert.deepEqual(prepared.worktrees.kept.map((t) => t.path), ["C:/wt/b-work"], "the clear result names only B's trees too");
  current = LOCAL;
  plan = await svc.plan();
  assert.deepEqual(plan.worktrees, [], "a signed-out user sees no account's trees");
  assert.equal(plan.otherAccountWorktrees, 2);
});

test("8. a session event stream ends when the account changes and delivers nothing after", { timeout: 15_000 }, async () => {
  let current = A;
  const listeners = new Set();
  const service = {
    getSession: (acct, id) => { if (acct !== A || id !== "s-a") throw Object.assign(new Error("session not found"), { code: "SESSION_NOT_FOUND" }); return { id }; },
    markOpened: () => {},
    subscribe: (acct, id, after, listener) => { listeners.add(listener); return () => listeners.delete(listener); }
  };
  const app = mod.eventRoutes({ accountId: () => current, service: () => service });
  const res = await app.request("/sessions/s-a/events", { headers: { Accept: "text/event-stream" } });
  assert.equal(res.status, 200);
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let text = "";
  const readUntil = async (pred, ms) => {
    const end = Date.now() + ms;
    while (!pred(text) && Date.now() < end) {
      const r = await Promise.race([reader.read(), new Promise((resolve) => setTimeout(() => resolve({ timeout: true }), end - Date.now()))]);
      if (r.timeout) break;
      if (r.done) return true;
      text += dec.decode(r.value);
    }
    return false;
  };
  await readUntil((t) => t.includes("event: hello"), 2000);
  for (let i = 0; i < 100 && listeners.size === 0; i++) await new Promise((r) => setTimeout(r, 10));
  for (const l of listeners) l({ seq: 1, kind: "message", text: "for A" });
  await readUntil((t) => t.includes("for A"), 2000);
  assert.ok(text.includes("for A"), "A receives its events");
  current = B; // A signs out, B signs in
  for (const l of listeners) l({ seq: 2, kind: "message", text: "after the switch" });
  const ended = await readUntil(() => false, mod.ACCOUNT_CHECK_MS + 3000);
  assert.ok(ended, "the stream ended after the account changed");
  assert.ok(!text.includes("after the switch"), "nothing was delivered after the switch");
  assert.equal(listeners.size, 0, "unsubscribed");
  // without any event: a sign-out alone ends an open stream within ACCOUNT_CHECK_MS
  current = A;
  const quiet = await app.request("/sessions/s-a/events", { headers: { Accept: "text/event-stream" } });
  const qr = quiet.body.getReader();
  await qr.read(); // hello
  for (let i = 0; i < 100 && listeners.size === 0; i++) await new Promise((r) => setTimeout(r, 10));
  await new Promise((r) => setTimeout(r, 50)); // the stream is now waiting for events
  const t0 = Date.now();
  current = LOCAL;
  let done = false;
  while (!done && Date.now() - t0 < mod.ACCOUNT_CHECK_MS + 3000) done = (await qr.read()).done;
  assert.ok(done && Date.now() - t0 < mod.ACCOUNT_CHECK_MS + 1500, "ended shortly after the sign-out");
  current = B;
  // reconnecting as B finds nothing
  const again = await app.request("/sessions/s-a/events", { headers: { Accept: "text/event-stream" } });
  assert.notEqual(again.status, 200);
});

test("9. an attachment image is readable only while its session belongs to the reading account", async () => {
  const dir = path.join(generated, "attachments");
  const sessions = new Map([["s-a", A], ["s-local", LOCAL]]);
  const svc = new mod.WorkbenchAttachmentService({ storageDir: dir, sessionBelongsToAccount: (acct, sid) => sessions.get(sid) === acct });
  const png = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");
  const local = await svc.upload(LOCAL, { name: "shot.png", data: png }, "s-local");
  const unbound = await svc.upload(LOCAL, { name: "draft.png", data: png }, null);
  assert.equal((await svc.readImage(LOCAL, local.attachmentId)).mimeType, "image/png", "readable while the session is the account's");
  assert.equal((await svc.readImage(LOCAL, unbound.attachmentId)).mimeType, "image/png", "an unbound upload is the account's own");
  // the session moves to A (adoption), and a copy of the file is still in the local folder (older build)
  sessions.set("s-local", A);
  await assert.rejects(svc.readImage(LOCAL, local.attachmentId), (e) => e.code === "ATTACHMENT_NOT_FOUND", "the next signed-out user cannot read it by id");
  assert.ok(!svc.sessionIdsWithAttachments(LOCAL).has("s-local"), "nor see its session listed");
  await assert.rejects(svc.resolve(LOCAL, "s-local", [local.attachmentId]), (e) => e.code === "ATTACHMENT_NOT_FOUND");
  // a guessed id of another account's attachment is not found either (different folder)
  const a = await svc.upload(A, { name: "a.png", data: png }, "s-a");
  await assert.rejects(svc.readImage(B, a.attachmentId), (e) => e.code === "ATTACHMENT_NOT_FOUND");
  assert.equal((await svc.readImage(A, a.attachmentId)).mimeType, "image/png");
});
