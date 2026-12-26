// /clear, rewind, their undo, forks and the export: the service with the real built-in Claude Code against a model
// server on 127.0.0.1. What counts is what the engine sends to the model afterwards, also after a restart.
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
import { visibleHistory as visibleInUi } from "../../frontend/src/shared/lib/conversationHistory.js";

const A = "fluxgate:a", KEY = `sk-ant-${"canary0123456789".repeat(2)}`;
const require = createRequire(import.meta.url);
const enginePath = require.resolve(`@anthropic-ai/claude-agent-sdk-${process.platform}-${process.arch}/claude${process.platform === "win32" ? ".exe" : ""}`);
let mod, dir, gateway;
test.before(async () => {
  fs.mkdirSync("test/.generated", { recursive: true });
  dir = fs.mkdtempSync(path.resolve("test/.generated/rewind-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/conversation-rewind-entry.ts" });
  mod = await import(pathToFileURL(file).href);
  // /compact asks for a <summary>: which prompts it covers and what it was told come back in it.
  gateway = await startEngineGateway({ reply: (prompt) => /tool.*summary/is.test(prompt) && prompt.includes("<summary>") ? `<analysis>thinking</analysis>\n<summary>\nFOLDED ${prompt.includes("SLOWSUM") ? "SLOWSUM" : ""}\n\nsecond line\n</summary>` : null });
});
test.after(async () => { await gateway.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); });

/** One app: a database, a config folder and a project folder; restart() starts the service again on the same data. */
async function app(t) {
  const root = fs.mkdtempSync(path.join(dir, "app-")), cwd = path.join(root, "project"), configDir = path.join(root, "config"), db = new Database(path.join(root, "db.sqlite3"));
  fs.mkdirSync(cwd), fs.mkdirSync(configDir);
  mod.initWorkbenchSchema(db);
  const log = [], logger = { info() {}, warn: (...a) => log.push(a), error: (...a) => log.push(a), log() {} };
  const self = { root, cwd, configDir, db, log, svc: null };
  self.start = () => {
    const runner = new mod.LocalClaudeRunner({ loadSdk: () => import("@anthropic-ai/claude-agent-sdk"), managedSettings: null, resolveExecutable: () => ({ path: enginePath, source: "node_modules" }), log() {}, projectMemory: () => ({ claudeMd: false, localMd: false }), packaged: false });
    self.svc = new mod.SessionService({
      store: new mod.SqliteWorkbenchStore(db), runners: { "local-claude": runner }, defaultRunnerKind: "local-claude", logger, strictEvents: true,
      auth: { configDirFor: () => configDir, resolve: async () => ({ mode: "anthropic_key", baseUrl: gateway.url, credential: { kind: "api_key", key: KEY }, configDir, smallModel: null }) }
    });
  };
  self.stop = async () => { for (const [id, live] of self.svc.live) if (live.runner) await self.svc.closeProjectEngine(A, id); };
  self.restart = async () => { await self.stop(); self.start(); };
  self.raw = (type, fields) => self.svc.dispatch(A, { v: 1, commandId: randomUUID(), clientId: randomUUID(), clientKind: "desktop", type, ...fields });
  self.run = async (type, fields) => { const r = await self.raw(type, fields); assert.ok(r.ok, JSON.stringify(r.error)); return r.data; };
  self.events = (id) => self.svc.listEvents(A, id, 0, 5000);
  self.visible = (id) => mod.visibleHistory(self.events(id));
  self.prompts = (id) => self.visible(id).filter((e) => e.kind === "message.user").map((e) => e.payload.text);
  /** Sends a prompt, waits for the end of the turn; returns the message id and what the model was sent. */
  self.say = async (id, text) => {
    const sent = gateway.requests.length, seq = self.events(id).at(-1).seq;
    await self.run("message.send", { sessionId: id, text });
    for (let i = 0; i < 600 && !self.events(id).some((e) => e.seq > seq && e.kind === "turn.completed"); i++) await new Promise((r) => setTimeout(r, 50));
    const now = self.events(id).filter((e) => e.seq > seq), end = now.find((e) => e.kind === "turn.completed");
    assert.ok(end && end.payload.stopReason !== "error", JSON.stringify(now.map((e) => [e.kind, e.payload.message])));
    return { messageId: now.find((e) => e.kind === "message.user").payload.messageId, context: gateway.requests.slice(sent).map((r) => r.text).join("\n") };
  };
  self.start();
  t.after(async () => { await self.stop(); db.close(); });
  self.session = (await self.run("session.create", { projectId: (await self.run("project.create", { rootPath: cwd })).projectId, permissionMode: "acceptEdits", model: "claude-opus-5-6" })).sessionId;
  return self;
}
const has = (context, ...words) => words.map((w) => context.includes(w));

test("/clear starts an empty conversation that survives a restart; undo and redo switch between the two", async (t) => {
  const a = await app(t), s = a.session;
  assert.deepEqual(has((await a.say(s, "ALPHA first")).context, "ALPHA"), [true]);
  assert.equal(a.svc.getSession(A, s).title, "ALPHA first");
  const before = a.svc.getSession(A, s).engineSessionId;
  await a.say(s, "/clear");
  const record = a.svc.getSession(A, s), reset = a.events(s).findLast((e) => e.kind === "conversation.reset");
  assert.notEqual(record.engineSessionId, before);
  assert.equal(record.title, "", "the automatic title of the old conversation is gone");
  assert.deepEqual([reset.payload.action, reset.payload.previous.engineSessionId, reset.payload.engine.engineSessionId], ["clear", before, record.engineSessionId]);
  assert.deepEqual(a.prompts(s), []);

  assert.deepEqual(has((await a.say(s, "BRAVO second")).context, "ALPHA", "BRAVO"), [false, true]);
  await a.restart();
  assert.deepEqual(has((await a.say(s, "CHARLIE third")).context, "ALPHA", "BRAVO", "CHARLIE"), [false, true, true]);

  await a.run("conversation.restore", { sessionId: s, resetId: reset.payload.resetId });
  assert.equal(a.svc.getSession(A, s).title, "ALPHA first");
  assert.deepEqual(a.prompts(s), ["ALPHA first"]);
  await a.restart();
  assert.deepEqual(has((await a.say(s, "DELTA fourth")).context, "ALPHA", "BRAVO", "DELTA"), [true, false, true]);

  await a.run("conversation.restore", { sessionId: s, resetId: reset.payload.resetId });
  assert.deepEqual(a.prompts(s), ["BRAVO second", "CHARLIE third"]);
  assert.deepEqual(has((await a.say(s, "ECHO fifth")).context, "ALPHA", "BRAVO", "CHARLIE", "DELTA"), [false, true, true, false]);
  assert.ok(a.events(s).some((e) => e.payload.text === "DELTA fourth"), "nothing is deleted from the log");
});

test("rewind restores files, the conversation or both; the prompt comes back and undo brings the conversation back", async (t) => {
  const a = await app(t), s = a.session, file = path.join(a.cwd, "made.txt");
  const kept = path.join(a.cwd, "kept.txt");
  const one = await a.say(s, "ALPHA first");
  const two = await a.say(s, `BRAVO WRITE ${file} mock`);
  assert.equal(fs.readFileSync(file, "utf8"), "mock");
  await a.say(s, "CHARLIE third");
  await a.restart();

  const plan = await a.run("session.rewind_preview", { sessionId: s, messageId: two.messageId });
  assert.deepEqual([plan.conversation, plan.code, plan.files, plan.insertions, plan.deletions], [true, true, ["made.txt"], 0, 1]);
  assert.ok(fs.existsSync(file), "a preview changes nothing");

  await a.run("session.rewind", { sessionId: s, messageId: two.messageId, scope: "code" });
  assert.equal(fs.existsSync(file), false);
  assert.equal(a.prompts(s).length, 3, "code only: the conversation stays");
  assert.equal(a.events(s).at(-1).payload.key, "files_rewound");

  const back = await a.run("session.rewind", { sessionId: s, messageId: two.messageId, scope: "conversation" });
  assert.equal(back.prompt.text, `BRAVO WRITE ${file} mock`);
  assert.deepEqual(a.prompts(s), ["ALPHA first"]);
  const reset = a.events(s).findLast((e) => e.kind === "conversation.reset").payload.resetId;
  // The new conversation has not run yet: a restart must not make it an empty one.
  await a.restart();
  const next = await a.say(s, `DELTA WRITE ${kept} other`);
  assert.deepEqual(has(next.context, "ALPHA", "BRAVO", "CHARLIE", "DELTA"), [true, false, false, true]);
  assert.ok(fs.existsSync(kept));

  await a.run("session.rewind", { sessionId: s, messageId: next.messageId, scope: "both" });
  assert.equal(fs.existsSync(kept), false);
  assert.deepEqual(has((await a.say(s, "ECHO fifth")).context, "ALPHA", "DELTA", "ECHO"), [true, false, true]);

  await a.run("conversation.restore", { sessionId: s, resetId: reset });
  assert.deepEqual(a.prompts(s).map((x) => x.split(" ")[0]), ["ALPHA", "BRAVO", "CHARLIE"]);
  assert.deepEqual(has((await a.say(s, "FOXTROT sixth")).context, "ALPHA", "BRAVO", "CHARLIE", "DELTA", "ECHO"), [true, true, true, false, false]);

  // Before the first prompt: an empty conversation.
  await a.run("session.rewind", { sessionId: s, messageId: one.messageId, scope: "both" });
  assert.deepEqual(a.prompts(s), []);
  assert.deepEqual(has((await a.say(s, "GOLF seventh")).context, "ALPHA", "BRAVO", "FOXTROT", "GOLF"), [false, false, false, true]);
});

test("messages before /clear cannot be rewound to, and nothing is rewound while a turn runs", async (t) => {
  const a = await app(t), s = a.session, one = await a.say(s, "ALPHA first");
  await a.say(s, "/clear");
  assert.equal((await a.raw("session.rewind", { sessionId: s, messageId: one.messageId, scope: "both" })).error.hint, "message_not_found");
  const two = await a.say(s, "BRAVO second"), live = a.svc.liveFor(A, s), resetId = a.events(s).findLast((e) => e.kind === "conversation.reset").payload.resetId;
  live.busy = true;
  for (const [type, fields] of [["session.rewind", { messageId: two.messageId, scope: "both" }], ["session.rewind_preview", { messageId: two.messageId }], ["conversation.restore", { resetId }]])
    assert.equal((await a.raw(type, { sessionId: s, ...fields })).error.code, "SESSION_BUSY", type);
  live.busy = false;
  assert.equal((await a.raw("conversation.restore", { sessionId: s, resetId: randomUUID() })).error.hint, "reset_not_found");
});

test("a fork keeps its context when the app restarts before its first message", async (t) => {
  const a = await app(t), one = await a.say(a.session, "ALPHA first");
  await a.say(a.session, "BRAVO second");
  const reply = a.events(a.session).find((e) => e.kind === "assistant.message").payload.messageId;
  const fork = (await a.run("session.fork", { sessionId: a.session, fromMessageId: reply })).sessionId;
  // The fork of a fork that has not run, and a fork from before the source was stored.
  const child = (await a.run("session.fork", { sessionId: fork, fromMessageId: one.messageId })).sessionId;
  const old = (await a.run("session.fork", { sessionId: a.session, fromMessageId: reply })).sessionId;
  const orphan = (await a.run("session.fork", { sessionId: a.session, fromMessageId: reply })).sessionId;
  for (const id of [old, orphan]) a.db.prepare("UPDATE workbench_events SET payload_json = json_remove(payload_json, '$.engineSource') WHERE session_id = ? AND kind = 'session.created'").run(id);
  await a.restart();
  for (const id of [fork, child, old]) assert.deepEqual(has((await a.say(id, "CHARLIE third")).context, "ALPHA", "BRAVO", "CHARLIE"), [true, false, true]);
  assert.deepEqual(has((await a.say(a.session, "DELTA fourth")).context, "ALPHA", "BRAVO", "CHARLIE"), [true, true, false]);

  a.db.prepare("DELETE FROM workbench_events WHERE session_id = ?").run(a.session);
  a.db.prepare("DELETE FROM workbench_sessions WHERE id = ?").run(a.session);
  await a.restart();
  const sent = gateway.requests.length, r = await a.raw("message.send", { sessionId: orphan, text: "ECHO" });
  await new Promise((resolve) => setTimeout(resolve, 500));
  assert.ok(!r.ok || a.svc.getSession(A, orphan).lastErrorCode === "SESSION_LOAD_FAILED", "says so instead of starting empty");
  assert.equal(gateway.requests.length, sent);
});

test("/rename names the session", async (t) => {
  const a = await app(t);
  await a.say(a.session, "ALPHA first");
  await a.say(a.session, "/rename Night shift");
  const record = a.svc.getSession(A, a.session);
  assert.deepEqual([record.title, record.titleSource], ["Night shift", "user"]);
  await a.say(a.session, "/clear");
  assert.equal(a.svc.getSession(A, a.session).title, "Night shift", "a name the user gave stays");
});

test("the export has the messages in order with the tools, without secrets, and never replaces a file", async (t) => {
  const a = await app(t), s = a.session, file = path.join(a.cwd, "made.txt");
  await a.say(s, "OLD hidden"), await a.say(s, "/clear");
  await a.say(s, `ALPHA ${KEY}`), await a.say(s, `BRAVO WRITE ${file} mock`);
  const { text, fileName } = a.svc.conversationText(A, s);
  assert.match(text, /## User\s+ALPHA[\s\S]+## Claude\s+REPLY\d+[\s\S]+## User\s+BRAVO[\s\S]+\*\*Write\*\*[\s\S]+made\.txt[\s\S]+REPLY\d+/);
  assert.ok(!text.includes(KEY) && !text.includes("OLD hidden") && !fileName.includes(KEY));
  assert.deepEqual(await a.run("session.export", { sessionId: s, fileName: "talk" }), { path: "talk.md" });
  assert.equal(fs.readFileSync(path.join(a.cwd, "talk.md"), "utf8"), text);
  fs.writeFileSync(path.join(a.cwd, "mine.md"), "mine"), fs.mkdirSync(path.join(a.cwd, ".git"));
  for (const [fileName, hint] of [["mine.md", "export_exists"], ["../out.md", "export_outside"], [path.join(a.root, "out.md"), "export_outside"], [".git/config.md", "export_outside"], ["no/such/dir.md", "export_no_folder"]])
    assert.equal((await a.raw("session.export", { sessionId: s, fileName })).error.hint, hint, fileName);
  assert.equal(fs.readFileSync(path.join(a.cwd, "mine.md"), "utf8"), "mine");
});

test("the interface and the backend show the same part of the log", () => {
  const log = [];
  const add = (kind, payload = {}, turnId = null) => log.push({ id: `e${log.length}`, seq: log.length + 1, kind, turnId, payload });
  const user = (n) => add("message.user", { messageId: n }), reset = (action, resetId, more = {}) => add("conversation.reset", { action, resetId, messageId: null, trigger: null, ...more }, more.turn ?? null);
  add("session.created"), user("a"), add("assistant.message"), user("b"), add("turn.started", {}, "t"), reset("clear", "r1", { trigger: "clear", turn: "t" }), add("turn.completed", {}, "t"), add("session.state");
  user("c"), user("d"), add("session.config"), reset("rewind", "r2", { messageId: "d" }), user("e"), reset("undo", "r2"), reset("undo", "r1"), user("f"), reset("redo", "r1"), user("g");
  const seen = [];
  for (let n = 0; n <= log.length; n++) {
    const ours = mod.visibleHistory(log.slice(0, n)).map((e) => e.id);
    assert.deepEqual(visibleInUi(log.slice(0, n)).map((e) => e.id), ours);
    seen.push(log.filter((e) => e.kind === "message.user" && ours.includes(e.id)).map((e) => e.payload.messageId).join(""));
  }
  assert.deepEqual([seen[5], seen[8], seen[11], seen[12], seen[14], seen[15], seen[16], seen[18]], ["ab", "", "cd", "c", "cd", "ab", "abf", "cdg"]);
});

test("a rewind takes back that Claude has read a document, its undo brings it back", () => {
  const edited = (seen, toolUseId) => ["file.edited", { path: "a.md", seen, ...toolUseId ? { toolUseId } : {} }];
  const log = [["message.user", { messageId: "a" }], edited(false), ["message.user", { messageId: "b" }], ["tool.result", { toolUseId: "t" }], edited(true, "t"), ["conversation.reset", { action: "rewind", resetId: "r", messageId: "b", trigger: null }], ["conversation.reset", { action: "undo", resetId: "r", messageId: null, trigger: null }]].map(([kind, payload], i) => ({ id: `e${i}`, seq: i + 1, kind, turnId: null, payload }));
  for (const visible of [mod.visibleHistory, visibleInUi]) assert.deepEqual([5, 6, 7].map((n) => visible(log.slice(0, n)).filter((e) => e.kind === "file.edited").at(-1).payload.seen), [true, false, true]);
});

test("a refused tool leaves with its conversation", () => {
  const log = [["message.user", { messageId: "a" }], ["tool.started", {}], ["tool.denied", {}], ["conversation.reset", { action: "clear", resetId: "r", messageId: null, trigger: null }]].map(([kind, payload], i) => ({ id: `e${i}`, seq: i + 1, kind, turnId: null, payload }));
  for (const visible of [mod.visibleHistory, visibleInUi]) assert.deepEqual(visible(log).map((e) => e.kind), ["conversation.reset"]);
});

/** Sends `first`, then the others into the running turn, and waits until everything is answered. */
async function steered(a, first, others, prompts) {
  const s = a.session, from = gateway.requests.length;
  await a.run("message.send", { sessionId: s, text: first });
  for (let i = 0; i < 200 && gateway.requests.length === from; i++) await new Promise((r) => setTimeout(r, 25));
  for (const text of others) await a.run("message.steer", { sessionId: s, text: text.replace(/!$/, ""), priority: text.endsWith("!") ? "now" : "next" });
  const done = () => { const kinds = a.events(s).map((e) => e.kind); return kinds.filter((k) => k === "conversation.reset").length === others.filter((t) => t === "/clear").length && kinds.lastIndexOf("turn.completed") > kinds.lastIndexOf("turn.started") && gateway.requests.length - from >= prompts; };
  for (let i = 0; i < 400 && !done(); i++) await new Promise((r) => setTimeout(r, 50));
  assert.ok(done(), JSON.stringify(a.events(s).map((e) => e.kind)));
  return a.visible(s).filter((e) => ["conversation.reset", "message.user", "assistant.message"].includes(e.kind)).map((e) => e.kind === "message.user" ? e.payload.text : e.kind.split(".")[0]);
}

test("a message sent after a /clear that waits for the turn opens the new conversation", async (t) => {
  const a = await app(t), s = a.session;
  await a.say(s, "ALPHA first");
  // BRAVO is answered before the /clear, CHARLIE after it.
  assert.deepEqual(await steered(a, "SLOW 1500 work", ["BRAVO before", "/clear", "CHARLIE after"], 3), ["conversation", "CHARLIE after", "assistant"]);
  assert.deepEqual(has(gateway.requests.at(-1).text, "ALPHA", "BRAVO", "CHARLIE"), [false, false, true]);
  assert.equal(a.svc.getSession(A, s).title, "CHARLIE after");
  assert.match(a.svc.conversationText(A, s).text, /## User\s+CHARLIE after\s+## Claude\s+REPLY/);
  assert.deepEqual(visibleInUi(a.events(s)), a.visible(s));

  // It can be rewound to, and undo and redo keep it on its side.
  const charlie = a.visible(s).find((e) => e.kind === "message.user").payload.messageId, clear = a.events(s).find((e) => e.kind === "conversation.reset").payload.resetId;
  await a.run("conversation.restore", { sessionId: s, resetId: clear });
  assert.deepEqual(a.prompts(s), ["ALPHA first", "SLOW 1500 work", "BRAVO before"]);
  await a.run("conversation.restore", { sessionId: s, resetId: clear });
  assert.deepEqual(a.visible(s).filter((e) => ["conversation.reset", "message.user"].includes(e.kind)).map((e) => e.payload.text ?? e.payload.action), ["clear", "CHARLIE after"]);
  assert.equal((await a.run("session.rewind", { sessionId: s, messageId: charlie, scope: "conversation" })).prompt.text, "CHARLIE after");
  assert.deepEqual(has((await a.say(s, "DELTA next")).context, "ALPHA", "CHARLIE", "DELTA"), [false, false, true]);
});

test("a message the engine answers before a waiting /clear stays in the old conversation", async (t) => {
  const a = await app(t), file = path.join(a.cwd, "made.txt");
  // A tool result takes the message along, the command waits for the end of the turn.
  assert.deepEqual(await steered(a, `SLOW 1000 WRITE ${file} mock`, ["/clear", "CHARLIE after"], 2), ["conversation"]);
  assert.ok(gateway.requests.at(-1).text.includes("CHARLIE") && gateway.requests.at(-1).text.includes("SLOW"));
  const b = await app(t);
  assert.deepEqual(await steered(b, "SLOW 1500 work", ["/clear", "CHARLIE now!"], 2), ["conversation"]);
  const c = await app(t);
  assert.deepEqual(await steered(c, "SLOW 1500 work", ["/clear", "CHARLIE one", "/clear", "DELTA two"], 3), ["conversation", "DELTA two", "assistant"]);
});

const table = (rows) => rows.map(([kind, payload = {}, turnId = null], i) => ({ id: `e${i}`, seq: i + 1, kind, turnId, payload }));
const both = (rows) => { const log = table(rows), ours = mod.visibleHistory(log); assert.deepEqual(visibleInUi(log), ours); return ours.map((e) => e.kind + (e.payload.messageId ? `:${e.payload.messageId}` : "")); };
const CLEAR = { action: "clear", resetId: "r", messageId: "c", trigger: "clear" };

test("which messages come along over a /clear: logs of older versions, not delivered yet, sent while it runs", () => {
  const user = (messageId) => ["message.user", { messageId }, "t1"], delivered = (messageId, turn) => ["message.delivered", { messageId }, turn];
  // Older versions noted every waiting message as delivered when the next turn began.
  assert.deepEqual(both([user("a"), user("c"), user("d"), ["turn.started", { userMessageId: "c" }, "t2"], delivered("c", "t2"), delivered("d", "t2"), ["conversation.reset", CLEAR, "t2"], ["turn.completed", {}, "t2"], ["turn.started", {}, "t3"]]), ["conversation.reset", "message.user:d", "message.delivered:d", "turn.started"].map((k) => k === "conversation.reset" ? "conversation.reset:c" : k));
  assert.deepEqual(both([user("c"), user("d"), user("x"), delivered("x", "t1"), ["conversation.reset", CLEAR, "t2"], ["message.user", { messageId: "e" }, "t2"], delivered("c", "t2"), delivered("d", "t2"), ["turn.completed", {}, "t2"]]), ["conversation.reset:c", "message.user:d", "message.user:e", "message.delivered:d"]);
  assert.deepEqual(both([user("c"), user("d"), ["conversation.reset", { ...CLEAR, messageId: null }, "t2"]]), ["conversation.reset"], "a /clear without its message takes nothing along");
});

test("what the engine took back is in no reading of the conversation", async (t) => {
  assert.deepEqual(both([["assistant.message", { messageId: "a", blockIndex: 0 }], ["assistant.message", { messageId: "a", blockIndex: 1 }], ["tool.input", { toolUseId: "x" }], ["tool.result", { toolUseId: "x" }], ["message.retracted", { blocks: [{ messageId: "a", blockIndex: 1 }], toolUseIds: ["x"] }], ["assistant.message", { messageId: "b", blockIndex: 0 }]]), ["assistant.message:a", "message.retracted", "assistant.message:b"]);
  const a = await app(t), s = a.session, live = a.svc.liveFor(A, s);
  await a.say(s, "ALPHA first");
  const old = a.events(s).find((e) => e.kind === "assistant.message").payload;
  a.svc.emit(live, "tool.started", { toolUseId: "x", name: "Bash", messageId: null, parentToolUseId: null }), a.svc.emit(live, "tool.input", { toolUseId: "x", name: "Bash", input: { command: "echo gone" }, parentToolUseId: null });
  a.svc.emit(live, "message.retracted", { blocks: [{ messageId: old.messageId, blockIndex: old.blockIndex }], toolUseIds: ["x"] });
  a.svc.emit(live, "assistant.message", { ...old, messageId: randomUUID(), text: "the second answer" });
  const { text } = a.svc.conversationText(A, s);
  assert.ok(text.includes("the second answer") && !text.includes(old.text) && !text.includes("echo gone"), text);
  assert.deepEqual([a.svc.searchMessages(A, old.text).length, a.svc.searchMessages(A, "second answer").length], [0, 1]);
});

test("every kind of event is on purpose part of the conversation or state of the session", () => {
  // State outlives /clear and a rewind. A new kind belongs here, or into CONVERSATION_KINDS of both history files
  // when it makes a row of the conversation or says something about one.
  const state = `session.created file.edited session.state session.renamed session.config session.status engine.ready engine.commands engine.exited mcp.status goal.updated loop.updated queue.updated
    background.task workspace.changed diff.stats preview.server side.created side.state side.message side.output side.closed deep_review.updated remote.connection remote.attention environment.preparing
    collab.config.updated collab.call.updated collab.decisions.updated collab.permission.updated collab.usage.updated crossSession.message task.proposal session.link session.role_changed session.resolved
    session.reopened session.deleted project.changed schedule.created schedule.updated schedule.deleted schedule.run.triggered schedule.run.started schedule.run.completed schedule.run.skipped
    pr.created pr.ci_status pr.review_comment pr.closed computer_use.access computer_use.activity`.split(/\s+/);
  assert.deepEqual([...state, ...mod.CONVERSATION_KINDS].sort(), [...mod.EVENT_KIND_LIST].sort());
  for (const kind of mod.EVENT_KIND_LIST) {
    const payload = { messageId: "m", blockIndex: 0, blocks: [], toolUseIds: [] };
    assert.deepEqual(both([[kind === "conversation.reset" ? "error" : kind, payload], ["conversation.reset", { ...CLEAR, messageId: null }]]).length, state.includes(kind) ? 2 : 1, kind);
  }
});

const words = (context) => ["ALPHA", "BRAVO", "CHARLIE", "DELTA", "FOLDED"].filter((w) => context.includes(w));
const transcripts = (a) => fs.readdirSync(path.join(a.configDir, "projects")).flatMap((d) => fs.readdirSync(path.join(a.configDir, "projects", d)).filter((f) => f.endsWith(".jsonl"))).sort();

test("summarize up to here: a summary stands for the earlier part, the rest is exact, files can still go back, undo brings all back", async (t) => {
  const a = await app(t), s = a.session, file = path.join(a.cwd, "made.txt"), kept = path.join(a.cwd, "kept.txt");
  const one = await a.say(s, `ALPHA WRITE ${file} first`), two = await a.say(s, "BRAVO second"), three = await a.say(s, `CHARLIE WRITE ${kept} mock`), four = await a.say(s, "DELTA fourth");
  assert.deepEqual((await a.run("session.rewind_preview", { sessionId: s, messageId: one.messageId })).summarize, { from: true, upTo: false, reason: null });
  const old = a.svc.getSession(A, s).engineSessionId;
  await a.restart();
  const before = a.visible(s).map((e) => e.id), sent = gateway.requests.length;
  assert.deepEqual(await a.run("session.summarize", { sessionId: s, messageId: three.messageId, direction: "up_to", focus: "keep the PORT number" }), { prompt: null });
  const asked = gateway.requests.slice(sent).map((r) => r.text).join("\n");
  assert.equal(gateway.requests.length, sent + 1, "one request");
  assert.deepEqual([...words(asked).slice(0, 3), asked.includes("PORT")], ["ALPHA", "BRAVO", true], "only the earlier part is summarized");
  const reset = a.events(s).findLast((e) => e.kind === "conversation.reset").payload;
  assert.deepEqual([reset.action, reset.direction, reset.summary, reset.previous.engineSessionId], ["summarize", "up_to", "FOLDED \n\nsecond line", old]);
  assert.deepEqual(a.visible(s).filter((e) => ["conversation.reset", "message.user"].includes(e.kind)).map((e) => e.payload.text ?? e.payload.action), ["summarize", `CHARLIE WRITE ${kept} mock`, "DELTA fourth"]);
  assert.deepEqual(visibleInUi(a.events(s)), a.visible(s));

  await a.restart();
  const next = await a.say(s, "ECHO fifth");
  assert.deepEqual(words(next.context), ["CHARLIE", "DELTA", "FOLDED"]);
  assert.ok(next.context.indexOf("FOLDED") < next.context.indexOf("CHARLIE") && next.context.includes("tool_use") && !next.context.includes("Resume directly"), "in order, with the tools of the kept part");
  assert.equal(next.context.split("DELTA fourth").length, 2, "nothing twice");
  assert.ok(next.context.includes(`${old}.jsonl`), "the full transcript it points to is the one that stays");

  // The kept messages can be gone back to, also the first one, with their files.
  const plan = await a.run("session.rewind_preview", { sessionId: s, messageId: three.messageId });
  assert.deepEqual([plan.conversation, plan.code, plan.files, plan.summarize.upTo], [true, true, ["kept.txt"], false]);
  await a.run("session.rewind", { sessionId: s, messageId: three.messageId, scope: "both" });
  assert.deepEqual([fs.existsSync(kept), fs.existsSync(file)], [false, true]);
  assert.deepEqual(words((await a.say(s, "FOXTROT sixth")).context), ["FOLDED"]);
  assert.deepEqual(visibleInUi(a.events(s)), a.visible(s));

  // Undo of the summary: everything is there again, for the user and for Claude, and redo goes back to the summary.
  await a.run("conversation.restore", { sessionId: s, resetId: reset.resetId });
  assert.deepEqual(a.visible(s).filter((e) => before.includes(e.id)).map((e) => e.id), before);
  await a.restart();
  assert.deepEqual(words((await a.say(s, "GOLF seventh")).context), ["ALPHA", "BRAVO", "CHARLIE", "DELTA"]);
  await a.run("conversation.restore", { sessionId: s, resetId: reset.resetId });
  assert.deepEqual(words((await a.say(s, "HOTEL eighth")).context), ["FOLDED"]);
  assert.ok(two && four);
});

test("summarize from here: the earlier part is exact, a summary follows, and the message comes back", async (t) => {
  const a = await app(t), s = a.session, file = path.join(a.cwd, "made.txt");
  await a.say(s, `ALPHA WRITE ${file} first`);
  const two = await a.say(s, "BRAVO second");
  await a.say(s, "CHARLIE third");
  const files = transcripts(a).length;
  const { prompt } = await a.run("session.summarize", { sessionId: s, messageId: two.messageId, direction: "from" });
  assert.equal(prompt.text, "BRAVO second");
  assert.equal(transcripts(a).length, files + 1, "the working copy is gone");
  assert.deepEqual(a.visible(s).filter((e) => ["conversation.reset", "message.user"].includes(e.kind)).map((e) => e.payload.action ?? e.payload.text.slice(0, 5)), ["ALPHA", "summarize"]);
  assert.deepEqual(visibleInUi(a.events(s)), a.visible(s));
  await a.restart();
  const next = await a.say(s, "DELTA fourth");
  assert.deepEqual(words(next.context), ["ALPHA", "DELTA", "FOLDED"]);
  assert.ok(next.context.indexOf("ALPHA") < next.context.indexOf("FOLDED") && next.context.includes("tool_use"));
  // Rewound right after it and not used since, the conversation still ends with the summary; the summary can be summarized.
  await a.run("session.rewind", { sessionId: s, messageId: next.messageId, scope: "conversation" });
  assert.match(a.svc.conversationText(A, s).text, /FOLDED/);
  const resetId = a.events(s).find((e) => e.kind === "conversation.reset").payload.resetId;
  assert.deepEqual(words((await a.say(s, "ECHO fifth")).context), ["ALPHA", "FOLDED"]);
  await a.run("conversation.restore", { sessionId: s, resetId });
  assert.deepEqual(words((await a.say(s, "FOXTROT sixth")).context), ["ALPHA", "BRAVO", "CHARLIE"]);
});

test("a summary that is stopped, fails or is impossible leaves everything as it was", async (t) => {
  const a = await app(t), s = a.session, one = await a.say(s, "ALPHA first"), two = await a.say(s, "BRAVO second"), record = a.svc.getSession(A, s), files = transcripts(a), seq = a.events(s).at(-1).seq;
  const same = () => { assert.equal(a.svc.getSession(A, s).engineSessionId, record.engineSessionId), assert.deepEqual(transcripts(a), files), assert.ok(!a.events(s).some((e) => e.kind === "conversation.reset")); };
  const slow = a.raw("session.summarize", { sessionId: s, messageId: two.messageId, direction: "up_to", focus: "SLOW 20000 please" });
  for (let i = 0; i < 200 && !gateway.requests.at(-1).text.includes("SLOW 20000"); i++) await new Promise((r) => setTimeout(r, 50));
  assert.equal((await a.raw("message.send", { sessionId: s, text: "in between" })).error.code, "SESSION_BUSY");
  assert.equal((await a.run("turn.interrupt", { sessionId: s })).wasRunning, true);
  assert.equal((await slow).error.hint, "summarize_cancelled");
  same();
  assert.equal((await a.raw("session.summarize", { sessionId: s, messageId: one.messageId, direction: "up_to" })).error.hint, "summarize_nothing");
  assert.equal((await a.raw("session.summarize", { sessionId: s, messageId: randomUUID(), direction: "from" })).error.hint, "message_not_found");
  a.svc.emit(a.svc.liveFor(A, s), "goal.updated", { goal: { condition: "all green", status: "active", iterations: 0, lastReason: null } });
  assert.equal((await a.raw("session.summarize", { sessionId: s, messageId: two.messageId, direction: "from" })).error.hint, "summarize_goal");
  a.svc.emit(a.svc.liveFor(A, s), "goal.updated", { goal: null });
  // After /compact Claude has the earlier messages as a summary only.
  await a.say(s, "/compact");
  assert.deepEqual((await a.run("session.rewind_preview", { sessionId: s, messageId: two.messageId })).summarize, { from: false, upTo: false, reason: "compacted" });
  assert.ok(seq);
});

test("both readings of the log agree on summaries, whatever came before and after", () => {
  const S = (resetId, direction, messageId) => ["conversation.reset", { action: "summarize", resetId, direction, messageId, trigger: null, summary: "x" }], user = (messageId) => ["message.user", { messageId }], undo = (resetId, action = "undo") => ["conversation.reset", { action, resetId, messageId: null, trigger: null }];
  const base = [["session.created"], user("a"), ["context.usage"], user("b"), ["session.config"], user("c"), ["context.usage"]];
  assert.deepEqual(both([...base, S("s", "up_to", "b"), user("d")]), ["session.created", "conversation.reset:b", "message.user:b", "session.config", "message.user:c", "message.user:d"]);
  assert.deepEqual(both([...base, S("s", "from", "b"), user("d")]), ["session.created", "message.user:a", "context.usage", "session.config", "conversation.reset:b", "message.user:d"]);
  assert.deepEqual(both([...base, S("s", "up_to", "b"), user("d"), undo("s")]), ["session.created", "message.user:a", "context.usage", "message.user:b", "session.config", "message.user:c", "context.usage", "conversation.reset"]);
  assert.deepEqual(both([...base, S("s", "up_to", "b"), S("r", "up_to", "c"), undo("r"), user("d"), undo("r", "redo")]), ["session.created", "session.config", "conversation.reset:c", "message.user:c"]);
  assert.deepEqual(both([...base, S("s", "up_to", "b"), S("r", "from", "c"), user("d")]), ["session.created", "conversation.reset:b", "message.user:b", "session.config", "conversation.reset:c", "message.user:d"]);
  // In a fork the line is a copy: it stays where it is and has no other side.
  assert.deepEqual(both([["session.created"], S("s", "up_to", null), user("b"), S("r", "from", null), undo("s"), user("c")]), ["session.created", "conversation.reset", "message.user:b", "conversation.reset", "message.user:c"]);
});
