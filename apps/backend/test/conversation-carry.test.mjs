// What a conversation keeps when its engine ends (idle, restart) or it goes on under another engine session (summary,
// rewind, fork): Claude's task list, the summary itself, and what the user is told about work that ends. With the real
// built-in Claude Code against a model server on 127.0.0.1.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildBackend } from "./helpers/backend-process.mjs";
import { A, engineApp, until } from "./helpers/engine-app.mjs";
import { startEngineGateway } from "./helpers/engine-gateway.mjs";
import { visibleHistory as visibleInUi } from "../../frontend/src/shared/lib/conversationHistory.js";

let mod, dir, gateway, tool = null;
test.before(async () => {
  fs.mkdirSync("test/.generated", { recursive: true });
  dir = fs.mkdtempSync(path.resolve("test/.generated/carry-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/conversation-carry-entry.ts" });
  mod = await import(pathToFileURL(file).href);
  gateway = await startEngineGateway({ reply: (p) => {
    if (/tool.*summary/is.test(p) && p.includes("<summary>")) return "<analysis>x</analysis>\n<summary>\nFOLDED\n</summary>";
    if (!p.includes("USETOOL") || p.includes("<tool_result>") || !tool) return null;
    const call = tool;
    return tool = null, call;
  } });
});
test.after(async () => { await gateway.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); });

const words = (c) => ["ALPHA", "BRAVO", "CHARLIE", "DELTA", "FOLDED"].filter((w) => c.includes(w));
async function app(t, more) {
  const a = await engineApp(t, { mod, dir, gateway, ...more });
  a.say = async (s, text) => { const n = a.turns(s), { messageId } = await a.run("message.send", { sessionId: s, text }); await until(`the answer to ${text}`, () => a.turns(s) > n && !a.svc.live.get(s).busy); return { messageId, sent: gateway.requests.at(-1).text }; };
  a.use = async (s, name, input, text = "") => { tool = { name, input }; const r = await a.say(s, `${text} USETOOL`); return { ...r, result: a.events(s).findLast((e) => e.kind === "tool.result").payload.content }; };
  a.make = (s, subject, text) => a.use(s, "TaskCreate", { subject, description: `do ${subject}`, activeForm: `doing ${subject}` }, text);
  a.visible = (s) => { const seen = mod.visibleHistory(a.events(s)); assert.deepEqual(visibleInUi(a.events(s)), seen); return seen; };
  a.panel = (s) => (a.visible(s).findLast((e) => e.kind === "tasks.updated")?.payload.items ?? []).map((x) => `${x.id} ${x.content} ${x.status}`);
  a.list = async (s) => (await a.use(s, "TaskList", {})).result.split("\n").map((l) => l.replace(/^#(\d+) \[(\w+)\] (.*)$/, "$1 $3 $2"));
  a.rows = (s) => a.visible(s).filter((e) => ["message.user", "conversation.reset"].includes(e.kind)).map((e) => e.payload.text ?? e.payload.action);
  a.lastSaid = (s) => a.visible(s).findLast((e) => e.kind === "assistant.message").payload.messageId;
  return a;
}

test("the task list stays whole after the engine ended and after a restart of the app", async (t) => {
  const a = await app(t), s = await a.create();
  for (const n of ["build", "test", "ship"]) await a.make(s, n);
  await a.svc.closeRunner(a.svc.live.get(s));
  await a.use(s, "TaskUpdate", { taskId: "1", status: "completed" });
  assert.deepEqual(a.panel(s), ["1 build completed", "2 test pending", "3 ship pending"]);
  await a.close(), a.start();
  await a.use(s, "TaskUpdate", { taskId: "3", status: "deleted" });
  await a.make(s, "tell");
  assert.deepEqual(a.panel(s), ["1 build completed", "2 test pending", "4 tell pending"]);
  assert.deepEqual(await a.list(s), a.panel(s));
  // An update the engine refuses changes nothing in the panel.
  assert.match((await a.use(s, "TaskUpdate", { taskId: "9", status: "completed" })).result, /not found/);
  assert.deepEqual(a.panel(s), ["1 build completed", "2 test pending", "4 tell pending"]);
});

test("Claude and the panel have the same tasks after a summary, a rewind, its undo and in a fork", async (t) => {
  const a = await app(t);
  const start = async () => {
    const s = await a.create(), m = { s };
    await a.say(s, "ALPHA");
    m.one = await a.make(s, "one", "BRAVO");
    m.two = await a.make(s, "two", "CHARLIE");
    m.done = await a.use(s, "TaskUpdate", { taskId: "1", status: "completed" }, "DELTA");
    return m;
  };
  const same = async (s, want) => { assert.deepEqual(a.panel(s), want), assert.deepEqual(await a.list(s), want.length ? want : ["No tasks found"]); };
  const all = ["1 one completed", "2 two pending"];
  for (const [direction, at] of [["up_to", "one"], ["up_to", "done"], ["from", "two"], ["from", "done"]]) {
    const m = await start();
    await a.run("session.summarize", { sessionId: m.s, messageId: m[at].messageId, direction });
    await same(m.s, all);
    await a.use(m.s, "TaskUpdate", { taskId: "2", status: "completed" });
    await same(m.s, ["1 one completed", "2 two completed"]);
    await a.close();
  }
  const m = await start();
  const fork = (await a.run("session.fork", { sessionId: m.s, fromMessageId: a.lastSaid(m.s) })).sessionId;
  await a.run("session.rewind", { sessionId: m.s, messageId: m.two.messageId, scope: "conversation" });
  await same(m.s, ["1 one pending"]);
  assert.match((await a.use(m.s, "TaskGet", { taskId: "1" })).result, /do one/, "with its description");
  await a.make(m.s, "three");
  await same(m.s, ["1 one pending", "3 three pending"]);
  await a.run("conversation.restore", { sessionId: m.s, resetId: a.events(m.s).findLast((e) => e.kind === "conversation.reset").payload.resetId });
  await same(m.s, all);
  await same(fork, all);
  await a.run("session.rewind", { sessionId: m.s, messageId: m.one.messageId, scope: "conversation" });
  await same(m.s, []);
});

test("where the engine's files are out of reach, a copy starts with an empty panel, as its Claude does", async (t) => {
  let remote = false;
  const a = await app(t, { wrap: (runner) => { const own = runner.capabilities.bind(runner); runner.capabilities = () => ({ ...own(), remote }); return runner; } });
  const s = await a.create();
  await a.make(s, "one");
  const fork = (await a.run("session.fork", { sessionId: s, fromMessageId: a.lastSaid(s) })).sessionId;
  assert.deepEqual(a.panel(fork), ["1 one pending"]);
  remote = true;
  assert.deepEqual(await a.list(fork), ["No tasks found"]);
  assert.deepEqual(a.panel(fork), []);
  assert.deepEqual(a.panel(s), ["1 one pending"]);
});

test("a side question and a fork right after a summary know it, and the fork shows it", async (t) => {
  const a = await app(t), s = await a.create();
  const first = await a.say(s, "ALPHA"), two = await a.say(s, "BRAVO");
  await a.say(s, "CHARLIE");
  const side = mod.createSideQuestionService({ store: a.svc.store, runners: a.svc.runners, defaultRunnerKind: "local-claude", auth: a.svc.auth, platform: process.platform, publish(_a, _s, kind, payload) { published.push([kind, payload]); } }), published = [];
  t.after(() => side.shutdown());
  const ask = async (id) => { const n = gateway.requests.length; await mod.sideQuestionHandler(side, a.svc.store).ask(A, a.svc.getSession(A, id), { text: "SIDEQ" }); const r = await until("the side question", () => gateway.requests.slice(n).find((x) => x.text.includes("SIDEQ"))); await until("its answer", () => !side.isAsking(A, id)); return words(r.text); };
  const fork = async (id) => (await a.run("session.fork", { sessionId: id, fromMessageId: a.lastSaid(id) })).sessionId;
  await a.run("session.summarize", { sessionId: s, messageId: two.messageId, direction: "from" });
  assert.deepEqual(await ask(s), ["ALPHA", "FOLDED"]);
  const f = await fork(s);
  assert.deepEqual(a.rows(f), ["ALPHA", "summarize"]);
  // The parent goes on before the fork's first message: that is not part of the fork.
  const delta = await a.say(s, "DELTA");
  assert.deepEqual(words((await a.say(f, "next")).sent), ["ALPHA", "FOLDED"]);
  await a.close(), a.start();
  assert.deepEqual(a.rows(f), ["ALPHA", "summarize", "next"]);
  const reset = a.events(f).find((e) => e.kind === "conversation.reset").payload;
  await assert.rejects(a.run("conversation.restore", { sessionId: f, resetId: reset.resetId }), { hint: "reset_not_found" });
  assert.deepEqual([reset.summary, a.rows(await fork(f))], ["FOLDED", ["ALPHA", "summarize", "next"]]);
  // Rewound to right after the summary, it is the newest part again; a fork at an earlier message is without it.
  await a.run("session.rewind", { sessionId: s, messageId: delta.messageId, scope: "conversation" });
  assert.deepEqual(await ask(s), ["ALPHA", "FOLDED"]);
  assert.deepEqual(words((await a.say((await a.run("session.fork", { sessionId: s, fromMessageId: first.messageId })).sessionId, "next")).sent), ["ALPHA"]);
  // Nothing but a summary.
  await a.run("session.rewind", { sessionId: s, messageId: first.messageId, scope: "conversation" });
  await assert.rejects(ask(s), { hint: "empty_session" });
  const k = await a.create(), one = await a.say(k, "ALPHA");
  await a.run("session.summarize", { sessionId: k, messageId: one.messageId, direction: "from" });
  assert.deepEqual(await ask(k), ["FOLDED"]);
  // Up to: the line stands before the kept messages.
  const u = await a.create();
  await a.say(u, "ALPHA");
  const kept = await a.say(u, "BRAVO");
  await a.run("session.summarize", { sessionId: u, messageId: kept.messageId, direction: "up_to" });
  const g = await fork(u);
  assert.deepEqual([a.rows(g), words((await a.say(g, "next")).sent)], [["summarize", "BRAVO"], ["BRAVO", "FOLDED"]]);
});

test("the choices of the rewind dialog say how much background work ends", async (t) => {
  const a = await app(t), s = await a.create();
  const first = await a.say(s, "ALPHA");
  const preview = async () => (await a.run("session.rewind_preview", { sessionId: s, messageId: first.messageId })).background;
  assert.equal(await preview(), 0);
  const name = gateway.requests.at(-1).tools.find((x) => x === "Bash" || x === "PowerShell"), n = a.turns(s);
  tool = { name, input: { command: name === "Bash" ? "sleep 60" : "Start-Sleep 60", description: "wait", run_in_background: true } };
  await a.run("message.send", { sessionId: s, text: "BRAVO USETOOL" });
  await until("the end of the turn", () => { const p = [...a.svc.live.get(s).pending.keys()][0]; if (p) a.run("permission.respond", { sessionId: s, requestId: p, decision: "allow", scope: "once" }).catch(() => {}); return a.turns(s) > n && !a.svc.live.get(s).busy; });
  assert.equal(await preview(), 1);
  await a.close();
  assert.equal(await preview(), 0);
});
