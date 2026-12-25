// The session service with the real built-in Claude Code, for tests: one database, one config folder, one project.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import Database from "better-sqlite3";

export const A = "fluxgate:a";
const KEY = `sk-ant-${"canary0123456789".repeat(2)}`, require = createRequire(import.meta.url);
const enginePath = require.resolve(`@anthropic-ai/claude-agent-sdk-${process.platform}-${process.arch}/claude${process.platform === "win32" ? ".exe" : ""}`);

export const until = async (what, check, ms = 30000) => { for (const end = Date.now() + ms; Date.now() < end; await new Promise((r) => setTimeout(r, 40))) { const v = check(); if (v) return v; } assert.fail(`timeout: ${what}`); };
export async function engineApp(t, { mod, dir, gateway, minuteMs, permissionMode = "default", hooks, wrap = (runner) => runner }) {
  const root = fs.mkdtempSync(path.join(dir, "app-")), cwd = path.join(root, "project"), configDir = path.join(root, "config"), db = new Database(path.join(root, "db.sqlite3"));
  fs.mkdirSync(cwd), fs.mkdirSync(configDir), mod.initWorkbenchSchema(db);
  const logger = { info() {}, warn(...a) { self.log.push(a); }, error(...a) { self.log.push(a); }, log() {} }, self = { log: [], db, cwd, configDir };
  self.start = () => {
    const runner = new mod.LocalClaudeRunner({
      loadSdk: () => import("@anthropic-ai/claude-agent-sdk"), managedSettings: null, resolveExecutable: () => ({ path: enginePath, source: "node_modules" }), log() {}, projectMemory: () => ({ claudeMd: false, localMd: false }), packaged: false,
      mcpServers: async (spec) => ({ fluxgate_schedules: mod.createSchedulerMcpServer(await import("@anthropic-ai/claude-agent-sdk"), null, { accountId: A, projectId: () => null, loopPace: (a) => self.svc.loops.pace(A, spec.sessionId, a) }) }),
      allowedTools: () => mod.SCHED_AUTO_ALLOWED_TOOLS
    });
    self.svc = new mod.SessionService({
      store: new mod.SqliteWorkbenchStore(db), runners: { "local-claude": wrap(runner, self) }, defaultRunnerKind: "local-claude", logger, hooks, strictEvents: true, loopTimes: { minuteMs, retryMs: 100 },
      auth: { configDirFor: () => configDir, resolve: async () => ({ mode: "anthropic_key", baseUrl: gateway.url, credential: { kind: "api_key", key: KEY }, configDir, smallModel: null }) }
    });
  };
  self.run = async (type, fields) => { const r = await self.svc.dispatch(A, { v: 1, commandId: randomUUID(), clientId: randomUUID(), clientKind: "desktop", type, ...fields }); if (!r.ok) throw Object.assign(new Error(JSON.stringify(r.error)), r.error); return r.data; };
  self.events = (id) => self.svc.listEvents(A, id, 0, 5000);
  self.prompts = (id) => self.events(id).filter((e) => e.kind === "message.user").map((e) => e.payload.text);
  self.loops = (id) => self.events(id).filter((e) => e.kind === "loop.updated").map((e) => e.payload);
  self.turns = (id) => self.events(id).filter((e) => e.kind === "turn.completed").length;
  self.create = async (more = {}) => (await self.run("session.create", { projectId: self.project ??= (await self.run("project.create", { rootPath: cwd })).projectId, permissionMode, model: "claude-opus-5-6", ...more })).sessionId;
  self.close = async () => { for (const [id, live] of self.svc.live) if (live.runner) await self.svc.closeProjectEngine(A, id); await new Promise((r) => setTimeout(r, 500)); };
  self.start();
  t.after(async () => { self.svc.loops.stopAll(); await self.close(); db.close(); });
  return self;
}
