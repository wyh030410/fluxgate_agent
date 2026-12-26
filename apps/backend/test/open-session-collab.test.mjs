// The collaboration settings of an open session are the saved ones, not those from when it was opened.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import Database from "better-sqlite3";
import { buildBackend } from "./helpers/backend-process.mjs";

let mod, dir;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = fs.realpathSync.native(await mkdtemp(path.resolve("test/.generated/open-collab-")));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/sessions-parity-entry.ts" });
  mod = await import(pathToFileURL(file).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

test("a member added while the session is open is in the session", async () => {
  const db = new Database(":memory:"), A = "fluxgate:a";
  mod.initWorkbenchSchema(db);
  const store = new mod.SqliteWorkbenchStore(db);
  const service = new mod.SessionService({ store, runners: { fake: new mod.FakeRunner() }, defaultRunnerKind: "fake", strictEvents: true, logger: { info() {}, warn() {}, error() {} }, hooks: {}, auth: { resolve: async () => ({ authMode: "workbench_key", env: {}, apiKey: null }), defaultAuthMode: async () => "workbench_key" } });
  const ok = async (type, fields) => { const r = await service.dispatch(A, { v: 1, type, commandId: randomUUID(), clientId: "t", clientKind: "desktop", ...fields }); assert.ok(r.ok, JSON.stringify(r.error)); return r.data; };
  const rootPath = path.join(dir, "shop");
  fs.mkdirSync(rootPath);
  const { projectId } = await ok("project.create", { rootPath }), { sessionId } = await ok("session.create", { projectId });
  await ok("message.send", { sessionId, text: "hello" });
  const live = service.live.get(sessionId);
  for (let i = 0; i < 200 && live.state !== "idle"; i++) await new Promise((r) => setTimeout(r, 10));
  const member = (id, role) => ({ id, role, model: "claude-sonnet-4-5", channelId: null, permission: "read_only", name: null, identity: null });
  const team = { enabled: false, leader: { model: null, channelId: null, effort: null, name: null, identity: null }, members: [member("worker-1", "worker"), member("worker-2", "worker")], autoGrantCeiling: "edit_worktree", discussionRounds: 2 };
  assert.ok(service.live.has(sessionId), "the session is open");
  store.updateSession(A, sessionId, { collabConfig: team });
  assert.deepEqual(service.getSession(A, sessionId).collabConfig?.members.map((m) => m.id), ["worker-1", "worker-2"]);
  assert.deepEqual(service.listSessions(A).find((s) => s.id === sessionId).collabConfig?.members.length, 2);
  db.close();
});
