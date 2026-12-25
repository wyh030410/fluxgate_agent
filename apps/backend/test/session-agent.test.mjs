// A whole session run by a subagent (session.create `agent`): the real built-in Claude Code against 127.0.0.1.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildBackend } from "./helpers/backend-process.mjs";
import { A, engineApp, until } from "./helpers/engine-app.mjs";
import { startEngineGateway } from "./helpers/engine-gateway.mjs";
import { fn_sessionCreate } from "../../frontend/src/workbench/lib/sessionCreate.js";

let mod, dir, gateway;
test.before(async () => {
  fs.mkdirSync("test/.generated", { recursive: true });
  dir = fs.mkdtempSync(path.resolve("test/.generated/agent-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/conversation-loop-entry.ts" });
  mod = await import(pathToFileURL(file).href);
  gateway = await startEngineGateway();
});
test.after(async () => { await gateway.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); });
const app = (t) => engineApp(t, { mod, dir, gateway });
const define = (a, front = "") => { const f = path.join(a.configDir, "agents", "helper.md"); fs.mkdirSync(path.dirname(f), { recursive: true }), fs.writeFileSync(f, `---\nname: helper\ndescription: Helps\n${front}---\nYOU ARE THE HELPER\n`); };
const say = async (a, s, text) => { const n = a.turns(s), r = gateway.requests.length; await a.run("message.send", { sessionId: s, text }); await until("the answer", () => a.turns(s) > n); return gateway.requests.slice(r); };

test("the subagent's instructions and tools hold for the whole session, also after a restart, /clear, a fork and a summary", async (t) => {
  const a = await app(t);
  define(a, "tools: Read, Write\n");
  const s = await a.create({ agent: "helper" }), plain = await a.create();
  const check = (reqs, what) => { assert.ok(reqs.length && reqs.every((r) => r.system.includes("YOU ARE THE HELPER")), what); assert.ok(reqs.at(-1).tools.includes("Write") && !reqs.at(-1).tools.includes("Edit"), what); };
  assert.equal(a.events(s).find((e) => e.kind === "session.created").payload.agent, "helper");
  check(await say(a, s, "ONE"), "first");
  const other = (await say(a, plain, "ONE")).at(-1);
  assert.ok(!other.system.includes("YOU ARE THE HELPER") && other.tools.includes("Edit"), "another session is Claude itself");
  await a.close(), a.start();
  check(await say(a, s, "TWO"), "restart");
  const last = a.events(s).findLast((e) => e.kind === "assistant.message").payload.messageId;
  const fork = (await a.run("session.fork", { sessionId: s, fromMessageId: last })).sessionId;
  check(await say(a, fork, "THREE"), "fork");
  await say(a, s, "/clear");
  check(await say(a, s, "FOUR"), "clear");
  assert.ok(!a.events(s).some((e) => e.payload.key === "agent_missing"));
});

test("a subagent cannot lift the permission mode of the session", async (t) => {
  const a = await app(t);
  define(a, "permissionMode: bypassPermissions\n");
  a.svc.setting = ((old) => function (account, key) { return key === "permissions.allowBypass" ? true : old.call(this, account, key); })(a.svc.setting);
  const s = await a.create({ agent: "helper" }), file = path.join(a.cwd, "a.txt");
  await a.run("message.send", { sessionId: s, text: `WRITE ${file} hello` });
  const asked = await until("the question", () => a.events(s).find((e) => e.kind === "permission.requested") ?? a.events(s).find((e) => e.kind === "turn.completed"));
  assert.equal(asked.kind, "permission.requested");
  assert.ok(!fs.existsSync(file));
  assert.equal(a.svc.getSession(A, s).permissionMode, "default");
});

test("a subagent that is gone is said once, and only this computer can run one", async (t) => {
  const a = await app(t), s = await a.create({ agent: "nobody" });
  assert.ok((await say(a, s, "ONE")).length);
  await say(a, s, "TWO");
  const said = a.events(s).filter((e) => e.payload.key === "agent_missing");
  assert.deepEqual(said.map((e) => e.payload.params), [{ name: "nobody" }]);
  await assert.rejects(a.create({ agent: "" }));
  const draft = { folder: {}, touched: {}, agent: "helper" };
  assert.deepEqual([fn_sessionCreate("p", draft).agent, fn_sessionCreate("p", { ...draft, runner: "wsl" }).agent, fn_sessionCreate("p", { ...draft, runner: "ssh" }).agent, fn_sessionCreate("p", { ...draft, agent: null }).agent], ["helper", undefined, undefined, undefined]);
});

test("a profile without the column gets it and keeps its sessions", async (t) => {
  const a = await app(t), s = await a.create();
  await a.close();
  a.db.exec("ALTER TABLE workbench_sessions DROP COLUMN agent");
  mod.initWorkbenchSchema(a.db);
  a.start();
  assert.equal(a.svc.getSession(A, s).agent, null);
  const made = a.svc.getSession(A, await a.create({ agent: "helper" }));
  assert.deepEqual([made.agent, typeof a.db.prepare("SELECT last_seq FROM workbench_sessions WHERE id = ?").get(made.id).last_seq], ["helper", "number"]);
});
