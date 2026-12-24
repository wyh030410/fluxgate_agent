// Engines of sessions nobody uses end after a while (idle-engines.ts), and only those: not one on screen, at work,
// waiting for an answer, or with a background task or a goal. The next message goes on with the whole conversation.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import Database from "better-sqlite3";
import { buildBackend } from "./helpers/backend-process.mjs";
import { startEngineGateway } from "./helpers/engine-gateway.mjs";
import { ENGINE, bundle, scratch } from "./helpers/engine-rig.mjs";

let mod, dir;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/idle-engines-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/sessions-parity-entry.ts" });
  mod = await import(pathToFileURL(file).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const A = "fluxgate:a", MIN = 60_000;
const quiet = { info() {}, warn() {}, error() {} };
async function rig() {
  const db = new Database(":memory:");
  mod.initWorkbenchSchema(db);
  const runner = new mod.FakeRunner(), store = new mod.SqliteWorkbenchStore(db);
  const service = new mod.SessionService({ store, runners: { fake: runner }, defaultRunnerKind: "fake", strictEvents: true, logger: quiet, hooks: {}, auth: { resolve: async () => ({ authMode: "workbench_key", env: {}, apiKey: null }), defaultAuthMode: async () => "workbench_key" } });
  let clock = 0, used = false;
  const idle = new mod.IdleEngines({ service: () => service, now: () => clock, inUse: () => used });
  const command = async (type, fields = {}) => {
    const r = await service.dispatch(A, { v: 1, type, commandId: randomUUID(), clientId: "t", clientKind: "desktop", ...fields });
    assert.ok(r.ok, JSON.stringify(r.error));
    return r.data;
  };
  const rootPath = path.join(dir, randomUUID());
  fs.mkdirSync(rootPath);
  const { projectId } = await command("project.create", { rootPath });
  const { sessionId } = await command("session.create", { projectId });
  const say = async (text) => {
    await command("message.send", { sessionId, text });
    for (let i = 0; service.getSession(A, sessionId).live.state !== "idle"; i++) { assert.ok(i < 300); await new Promise((r) => setTimeout(r, 10)); }
  };
  await say("one");
  return { service, sessionId, say, command, idle, runner, live: () => service.live.get(sessionId), pass: async (min) => { clock += min * MIN; return idle.check(); }, use: (v) => { used = v; } };
}

test("an idle engine ends after 15 minutes, and the next message goes on where it was", async () => {
  const w = await rig();
  assert.deepEqual(await w.pass(0), []);
  assert.deepEqual(await w.pass(14), []);
  assert.deepEqual(await w.pass(1), [w.sessionId]);
  assert.equal(w.service.getSession(A, w.sessionId).live.engineAlive, false);
  assert.equal(w.service.getSession(A, w.sessionId).live.state, "idle", "the session itself looks as before");
  await w.say("continue");
  assert.equal(w.runner.sessions.length, 2);
  assert.equal(w.runner.specs[1].engineSession.mode, "resume");
  assert.equal(w.runner.sessions[1].history.length, 2, "the conversation is there");
});

test("an engine that is still needed stays", async () => {
  const w = await rig(), fake = w.runner.sessions[0];
  await w.pass(0);
  const cases = {
    "on screen": () => w.service.subscribe(A, w.sessionId, 0, () => {}),
    "a background task": () => (fake.hold = "tasks", () => { fake.hold = null; }),
    "a goal": () => (fake.hold = "goal", () => { fake.hold = null; }),
    "a side question": () => (w.use(true), () => w.use(false)),
    "an open approval": () => (w.live().pending.set("r", {}), () => w.live().pending.delete("r")),
    "a waiting message": () => (w.live().queue.push({}), () => w.live().queue.pop()),
    "a running turn": () => (w.live().busy = true, () => { w.live().busy = false; })
  };
  for (const [name, hold] of Object.entries(cases)) {
    const release = hold();
    assert.deepEqual(await w.pass(100), [], name);
    release();
    assert.deepEqual(await w.pass(14), [], `${name}: the time starts when it is over`);
  }
  // Local MCP servers may keep a state (a browser): the engine stays longer.
  fake.hold = "servers";
  await w.pass(0);
  assert.deepEqual(await w.pass(44), []);
  assert.deepEqual(await w.pass(2), [w.sessionId]);
});

test("an engine that cannot say what it does is left alone; work in between starts the time again", async () => {
  const w = await rig();
  w.runner.sessions[0].idleHold = undefined;
  await w.pass(0);
  assert.deepEqual(await w.pass(500), []);
  delete w.runner.sessions[0].idleHold;
  await w.pass(10);
  await w.say("two");
  assert.deepEqual(await w.pass(14), []);
  assert.deepEqual(await w.pass(14), []);
  assert.deepEqual(await w.pass(1), [w.sessionId]);
});

test("the real engine says when it still works, and is empty-handed after a turn", { skip: !fs.existsSync(ENGINE), timeout: 90_000 }, async (t) => {
  const s = scratch("idle"), gateway = await startEngineGateway();
  t.after(async () => { await gateway.close(); s.clean(); });
  const entry = s.put("entry.ts", `export { LocalClaudeRunner } from ${JSON.stringify(path.resolve("src/workbench/runners/local-claude.ts"))};`);
  const lib = await bundle(s.root, entry), { engineRun } = await import("./helpers/engine-rig.mjs");
  fs.mkdirSync(s.at("project"));
  const seen = [];
  await engineRun(lib, s, { cwd: s.at("project"), messages: ["hi", "again"], between: async (_n, session) => {
    seen.push(session.idleHold());
    session.pending.set("x", { resolve() {} });
    seen.push(session.idleHold());
    session.pending.delete("x");
    session.engine.mapper.goal = { condition: "c" };
    seen.push(session.idleHold());
    session.engine.mapper.goal = null;
    session.engine.mapper.liveTasks.add("t");
    seen.push(session.idleHold());
    session.engine.mapper.liveTasks.delete("t");
  } });
  assert.deepEqual(seen, [null, "busy", "goal", "tasks"]);
});
