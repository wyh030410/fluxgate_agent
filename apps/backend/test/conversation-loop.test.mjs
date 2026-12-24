// /loop: the service with the real built-in Claude Code against a model server on 127.0.0.1. A minute is short here.
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import Database from "better-sqlite3";
import { buildBackend } from "./helpers/backend-process.mjs";
import { startEngineGateway } from "./helpers/engine-gateway.mjs";
import { canLoop, parseLoop, wantsStop } from "../../frontend/src/workbench/lib/loop.js";

const A = "fluxgate:a", KEY = `sk-ant-${"canary0123456789".repeat(2)}`, MINUTE = 1500, PACE = "mcp__fluxgate_schedules__set_loop_pace";
const require = createRequire(import.meta.url);
const enginePath = require.resolve(`@anthropic-ai/claude-agent-sdk-${process.platform}-${process.arch}/claude${process.platform === "win32" ? ".exe" : ""}`);
let mod, dir, gateway, pace = [], status = 200;
test.before(async () => {
  fs.mkdirSync("test/.generated", { recursive: true });
  dir = fs.mkdtempSync(path.resolve("test/.generated/loop-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/conversation-loop-entry.ts" });
  mod = await import(pathToFileURL(file).href);
  gateway = await startEngineGateway({ status: () => status, reply: (prompt) => prompt.includes("PACED") && !prompt.includes("<tool_result>") && pace.length ? { name: PACE, input: pace.shift() } : null });
});
test.after(async () => { await gateway.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); });

const until = async (what, check, ms = 30000) => { for (const end = Date.now() + ms; Date.now() < end; await new Promise((r) => setTimeout(r, 40))) { const v = check(); if (v) return v; } assert.fail(`timeout: ${what}`); };
async function app(t) {
  const root = fs.mkdtempSync(path.join(dir, "app-")), cwd = path.join(root, "project"), configDir = path.join(root, "config"), db = new Database(path.join(root, "db.sqlite3"));
  fs.mkdirSync(cwd), fs.mkdirSync(configDir), mod.initWorkbenchSchema(db);
  const logger = { info() {}, warn(...a) { process.env.LOOP_LOG && console.log(...a); }, error() {}, log() {} }, self = { db };
  self.start = () => {
    const runner = new mod.LocalClaudeRunner({
      loadSdk: () => import("@anthropic-ai/claude-agent-sdk"), managedSettings: null, resolveExecutable: () => ({ path: enginePath, source: "node_modules" }), log() {}, projectMemory: () => ({ claudeMd: false, localMd: false }), packaged: false,
      mcpServers: async (spec) => ({ fluxgate_schedules: mod.createSchedulerMcpServer(await import("@anthropic-ai/claude-agent-sdk"), null, { accountId: A, projectId: () => null, loopPace: (a) => self.svc.loops.pace(A, spec.sessionId, a) }) }),
      allowedTools: () => mod.SCHED_AUTO_ALLOWED_TOOLS
    });
    self.svc = new mod.SessionService({
      store: new mod.SqliteWorkbenchStore(db), runners: { "local-claude": runner }, defaultRunnerKind: "local-claude", logger, strictEvents: true, loopTimes: { minuteMs: MINUTE, retryMs: 100 },
      auth: { configDirFor: () => configDir, resolve: async () => ({ mode: "anthropic_key", baseUrl: gateway.url, credential: { kind: "api_key", key: KEY }, configDir, smallModel: null }) }
    });
  };
  self.run = async (type, fields) => { const r = await self.svc.dispatch(A, { v: 1, commandId: randomUUID(), clientId: randomUUID(), clientKind: "desktop", type, ...fields }); if (!r.ok) throw Object.assign(new Error(JSON.stringify(r.error)), r.error); return r.data; };
  self.events = (id) => self.svc.listEvents(A, id, 0, 5000);
  self.prompts = (id) => self.events(id).filter((e) => e.kind === "message.user").map((e) => e.payload.text);
  self.loops = (id) => self.events(id).filter((e) => e.kind === "loop.updated").map((e) => e.payload);
  self.turns = (id) => self.events(id).filter((e) => e.kind === "turn.completed").length;
  self.create = async () => (await self.run("session.create", { projectId: self.project ??= (await self.run("project.create", { rootPath: cwd })).projectId, permissionMode: "default", model: "claude-opus-5-6" })).sessionId;
  self.close = async () => { for (const [id, live] of self.svc.live) if (live.runner) await self.svc.closeProjectEngine(A, id); };
  self.start();
  t.after(async () => { self.svc.loops.stopAll(); await self.close(); db.close(); });
  return self;
}

test("a loop with an interval repeats its prompt, lets the user go first, and ends when he stops it", async (t) => {
  const a = await app(t), s = await a.create(), other = await a.create();
  await a.run("loop.start", { sessionId: s, prompt: "TICK one", everyMinutes: 1 });
  await a.run("loop.start", { sessionId: other, prompt: "TOCK two", everyMinutes: 60 });
  await until("two rounds", () => a.turns(s) >= 2);
  assert.deepEqual(a.prompts(s).slice(0, 2), ["TICK one", "TICK one"]);
  assert.ok(!gateway.requests.some((r) => r.text.includes("[/loop]")), "with an interval Claude is not asked for the pace");
  const starts = a.events(s).filter((e) => e.kind === "message.user").map((e) => Date.parse(e.ts));
  assert.ok(starts[1] - starts[0] >= MINUTE - 50, `${starts[1] - starts[0]} ms between the rounds`);
  // The user's own long message: no round until it is answered.
  await until("a pause", () => a.loops(s).at(-1).loop.nextAt);
  await a.run("message.send", { sessionId: s, text: "SLOW 4000 mine" });
  await new Promise((r) => setTimeout(r, MINUTE * 2));
  assert.equal(a.prompts(s).at(-1), "SLOW 4000 mine");
  await until("the round after it", () => a.prompts(s).at(-1) === "TICK one");
  await until("it ended", () => a.loops(s).at(-1).reason === "waiting");
  assert.deepEqual(await a.run("loop.stop", { sessionId: s }), { stopped: true });
  assert.deepEqual(a.loops(s).at(-1), { loop: null, reason: "stopped" });
  const n = a.prompts(s).length;
  await new Promise((r) => setTimeout(r, MINUTE * 2));
  assert.equal(a.prompts(s).length, n);
  assert.deepEqual([a.prompts(other).length, a.svc.loops.count(A)], [1, 1], "the loop of the other session goes on by itself");
  assert.ok(!a.events(s).some((e) => e.kind === "notification" && e.payload.key?.startsWith("loop_")), "no notice for what the user did himself");
});

test("Claude sets the pace with a tool that needs no question, and ends the loop with it", async (t) => {
  const a = await app(t), s = await a.create();
  pace = [{ delay_seconds: 1, reason: "the build is still running" }, { stop: true, reason: "the build is done" }];
  gateway.requests.length = 0;
  await a.run("loop.start", { sessionId: s, prompt: "PACED look at the build", everyMinutes: null });
  await until("the first answer", () => a.loops(s).at(-1).reason === "waiting");
  assert.equal(a.loops(s).at(-1).loop.note, "the build is still running");
  assert.ok(gateway.requests[0].text.includes("[/loop]") && gateway.requests[0].text.includes(PACE));
  assert.deepEqual([...new Set(a.prompts(s))], ["PACED look at the build"], "the interface shows only what the user wrote");
  await until("the end", () => a.loops(s).at(-1).loop === null);
  assert.equal(a.loops(s).at(-1).reason, "finished");
  const gap = a.events(s).filter((e) => e.kind === "message.user").map((e) => Date.parse(e.ts));
  assert.ok(gap[1] - gap[0] >= MINUTE, "never sooner than a minute");
  assert.ok(!a.events(s).some((e) => e.kind === "approval.requested"));
  // Without the call it ends, and outside a loop the tool does nothing.
  pace = [];
  await a.run("loop.start", { sessionId: s, prompt: "PACED once more", everyMinutes: null });
  await until("the end without a call", () => a.loops(s).at(-1).loop === null);
  assert.deepEqual([a.loops(s).at(-1).reason, a.events(s).findLast((e) => e.kind === "notification").payload.key], ["no_pace", "loop_no_pace"]);
  assert.throws(() => a.svc.loops.pace(A, s, { stop: true }), /no loop/);
});

test("a repeated command reaches the engine as a command, with and without an interval", async (t) => {
  const a = await app(t), s = await a.create(), file = path.join(a.svc.auth.configDirFor(), "commands", "look.md");
  fs.mkdirSync(path.dirname(file), { recursive: true }), fs.writeFileSync(file, "---\ndescription: look\n---\nBODYOFTHECOMMAND $ARGUMENTS\n");
  for (const everyMinutes of [60, null]) {
    gateway.requests.length = 0;
    await a.run("loop.start", { sessionId: s, prompt: "/look here", everyMinutes });
    const n = a.turns(s);
    await until("the round", () => a.turns(s) > n);
    assert.ok(gateway.requests.at(-1).text.includes("BODYOFTHECOMMAND here"), String(everyMinutes));
  }
});

test("a loop ends with the round the user stops, a changed conversation, errors, the archive, the sign-out and the app", async (t) => {
  const a = await app(t), s = await a.create();
  const start = async (prompt = "AGAIN", everyMinutes = 1) => { const n = a.turns(s); await a.run("loop.start", { sessionId: s, prompt, everyMinutes }); return n; };
  const ended = async (reason) => assert.equal((await until(reason, () => a.loops(s).at(-1).loop === null && a.loops(s).at(-1))).reason, reason);
  await start("SLOW 20000 x");
  await until("it runs", () => a.svc.getSession(A, s).state === "running");
  await a.run("turn.interrupt", { sessionId: s }), await ended("interrupted");
  await until("idle", () => a.svc.getSession(A, s).state !== "running" && a.svc.getSession(A, s).state !== "stopping");

  let n = await start();
  await until("a round", () => a.turns(s) > n && a.loops(s).at(-1).reason === "waiting");
  await a.run("message.send", { sessionId: s, text: "/clear" }), await ended("reset");

  status = 402, await start("AGAIN", 60), await ended("failed"), status = 200;
  await start("AGAIN", 60);
  await until("a round", () => a.loops(s).at(-1).reason === "waiting");
  await a.svc.closeEngines({ authMode: a.svc.live.get(s).record.authMode, accountId: A }), await ended("signed_out");

  // The app ends without a word: the loop does not come back.
  await start("AGAIN", 60);
  await until("a round", () => a.loops(s).at(-1).reason === "waiting");
  clearTimeout(a.svc.loops.loops.get(s).timer), await a.close(), a.start();
  a.svc.liveFor(A, s);
  await ended("closed");
  assert.equal(a.svc.loops.count(A), 0);

  await start("AGAIN", 60);
  await until("a round", () => a.loops(s).at(-1).reason === "waiting");
  await a.run("session.archive", { sessionId: s }), await ended("session_closed");
  await assert.rejects(start());
});

test("what may be started: at least a minute, at most a day, and a pace by Claude only on this computer", async (t) => {
  const a = await app(t), s = await a.create();
  for (const everyMinutes of [0, 0.5, -1, 1441]) await assert.rejects(a.run("loop.start", { sessionId: s, prompt: "x", everyMinutes }), String(everyMinutes));
  await assert.rejects(a.run("loop.start", { sessionId: s, prompt: "", everyMinutes: 5 }));
  a.svc.liveFor(A, s).record.runnerKind = "ssh-claude";
  await assert.rejects(a.run("loop.start", { sessionId: s, prompt: "x", everyMinutes: null }), { hint: "loop_needs_interval" });
});

test("/loop as it is typed: the interval before or after the prompt, in both languages", () => {
  const all = { "5m check the build": [5, "check the build"], "check the build every 20m": [20, "check the build"], "check every 2 hours": [120, "check"], "10s go": [1, "go"], "90s go": [2, "go"], "3d go": [1440, "go"],
    "每 5 分钟 检查构建": [5, "检查构建"], "每隔10分钟，检查": [10, "检查"], "检查构建 每 2 小时": [120, "检查构建"], "5分钟": [5, ""], "": [null, ""], "check the build": [null, "check the build"],
    "5 files are missing": [null, "5 files are missing"], "look at every test": [null, "look at every test"], "say it every minute": [1, "say it"], "5m /look x": [5, "/look x"] };
  for (const [text, [minutes, prompt]] of Object.entries(all)) assert.deepEqual(parseLoop(text), { minutes, prompt }, text);
  assert.deepEqual(["/clear", "/loop 5m x", "/model", "/compact", "/my-skill a", "check"].map(canLoop), [false, false, false, false, true, true]);
  assert.deepEqual(["stop", " Stop ", "停止", "stop the server"].map(wantsStop), [true, true, true, false]);
});
