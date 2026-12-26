// The app ends an idle engine for many reasons and starts it again in the same conversation. What runs in it or is open
// in it must survive: a /goal, and commands in the background. With the real engine and a model on 127.0.0.1.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import Database from "better-sqlite3";
import { ENGINE, KEY, bundle, gitBash, model, scratch } from "./helpers/engine-rig.mjs";

const A = "local:rig", sdkFile = createRequire(import.meta.url).resolve("@anthropic-ai/claude-agent-sdk"), s = scratch("engine-restart"), lib = await bundle(s.root, "test/engine-restart-entry.ts"), open = [];
test.after(async () => {
  for (const close of open.reverse()) await close();
  s.clean();
});
const real = { skip: !fs.existsSync(ENGINE) && "needs the Windows engine", timeout: 240_000 };
const until = async (what, check, ms = 60_000) => {
  for (const end = Date.now() + ms; ; await new Promise((r) => setTimeout(r, 25))) {
    const value = await check();
    if (value) return value;
    if (Date.now() > end) assert.fail(`timed out waiting: ${what}`);
  }
};
const GOAL_CHECK = /stopping condition been satisfied/;

async function workbench() {
  const home = s.at("home"), dir = s.at(randomUUID()), folder = path.join(dir, "project"), checks = { verdicts: [], asked: 0 }, script = [];
  for (const d of [home, folder]) fs.mkdirSync(d, { recursive: true });
  const srv = await model(script, (body) => {
    if (!GOAL_CHECK.test(body)) return null;
    checks.asked++;
    return checks.verdicts.shift() ?? '{"ok": true, "reason": "fine"}';
  });
  const db = new Database(path.join(dir, "app.db")), base = { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, ComSpec: process.env.ComSpec, TEMP: s.root, TMP: s.root, USERPROFILE: home, HOME: home };
  lib.initWorkbenchSchema(db);
  const store = new lib.SqliteWorkbenchStore(db), logs = [], note = (...a) => logs.push(a.join(" "));
  const local = new lib.LocalClaudeRunner({ loadSdk: () => import(pathToFileURL(sdkFile).href), resolveExecutable: () => ENGINE, baseEnv: base, gitBashPath: gitBash, shellPrefixDir: s.at("bin"), ownsEndpoint: (url) => url.startsWith(srv.base), log: note });
  const runner = lib.wrapRunner(local, { engineOptions: () => ({ disallowedTools: [], outputStyle: null }), observe: () => ({ onEvent() {}, onEnd() {}, onUserMessage() {}, onPermissionAnswer() {} }), log: note });
  const start = () => new lib.SessionService({
    store, runners: { "local-claude": runner }, defaultRunnerKind: "local-claude", strictEvents: true, logger: { info() {}, warn: note, error: note },
    auth: { resolve: async () => ({ mode: "api_key", baseUrl: srv.base, credential: { kind: "api_key", key: KEY }, configDir: path.join(dir, "engine") }), defaultAuthMode: async () => "workbench_key", configDirFor: () => path.join(dir, "engine") }
  });
  const w = { service: start(), db, srv, store, runner, auth: async () => ({ mode: "api_key", baseUrl: srv.base, credential: { kind: "api_key", key: KEY }, configDir: path.join(dir, "engine") }), folder, checks, script, logs };
  open.push(async () => { await w.service.shutdown(); srv.close(); db.close(); });
  w.appRestart = async () => { await w.service.shutdown(); w.service = start(); };
  w.command = async (type, fields) => { const r = await w.service.dispatch(A, { v: 1, type, commandId: randomUUID(), clientId: "t", clientKind: "desktop", ...fields }); assert.ok(r.ok, JSON.stringify(r.error)); return r.data; };
  w.id = (await w.command("session.create", { projectId: (await w.command("project.create", { rootPath: folder })).projectId, model: "claude-sonnet-4-5" })).sessionId;
  w.live = (id = w.id) => w.service.live.get(id);
  w.events = (kinds, id = w.id) => store.listEvents(A, id, { limit: 20000, kinds });
  w.pid = (id = w.id) => w.live(id)?.runner?.diagnostics().pid ?? null;
  w.goals = (id) => w.events(["goal.updated"], id).map((e) => e.payload.goal && [e.payload.goal.condition, e.payload.goal.iterations]);
  w.still = async () => { for (let calm = 0; calm < 10;) { await new Promise((r) => setTimeout(r, 30)); const { busy, state } = w.live() ?? { state: "idle" }; calm = !busy && (state === "idle" || state === "error") ? calm + 1 : 0; } };
  w.stop = async () => { await w.command("turn.interrupt", { sessionId: w.id }); await w.still(); };
  w.say = async (text, id = w.id) => {
    const before = w.events(["turn.completed"], id).length;
    await w.command("message.send", { sessionId: id, text });
    await until(`the turn of "${text}" ends ${logs.slice(-3)}`, () => w.events(["turn.completed"], id).length > before && !w.service.getSession(A, id).live.busy);
  };
  w.save = async (text) => { const f = path.join(folder, "CLAUDE.md"); fs.writeFileSync(f, text); await w.service.instructionsSaved(A, f); };
  /** Sets a goal and stops while it is open. */
  w.openGoal = async (text = "the tests pass") => {
    w.checks.verdicts = Array(200).fill('{"ok": false, "reason": "two still fail"}');
    await w.command("message.send", { sessionId: w.id, text: `/goal ${text}` });
    await until("the goal was checked", () => w.goals().some((g) => g?.[1] > 0));
    await w.stop();
    assert.equal(w.goals().at(-1)?.[0], text);
  };
  return w;
}

test("an open goal is known again after the engine, and the app, started anew", real, async () => {
  const w = await workbench();
  await w.say("hi");
  await w.openGoal();
  for (const again of [() => w.command("session.restart_engine", { sessionId: w.id }), w.appRestart]) {
    await again();
    const { seq } = w.store.lastEvent(A, w.id, ["goal.updated"]), [, count] = w.goals().at(-1), asked = w.checks.asked;
    w.checks.verdicts = ['{"ok": false, "reason": "one still fails"}', ...Array(200).fill('{"ok": false, "reason": "no"}')];
    await w.command("message.send", { sessionId: w.id, text: "what is 1+1" });
    await until("the engine checks the goal", () => w.checks.asked > asked);
    const seen = await until("the app follows it", () => { const l = w.events(["goal.updated"]).filter((e) => e.seq > seq); return l.length > 1 && l; });
    assert.deepEqual(seen.slice(0, 2).map((e) => e.payload.goal.iterations), [count, count + 1], "said at the start, counted on from there");
    assert.ok(w.events(["engine.ready"]).at(-1).seq < seen[0].seq);
    await w.stop();
    assert.equal(w.live().runner.idleHold(), "goal", "the engine is kept for it");
  }
  // Met after a restart: the app says so.
  await w.command("session.restart_engine", { sessionId: w.id });
  w.checks.verdicts = [];
  await w.say("go on");
  assert.equal(w.goals().at(-1), null);
});

test("a side question knows the conversation but does not work towards its goal", real, async () => {
  const w = await workbench();
  await w.say("first");
  await w.openGoal();
  const side = lib.createSideQuestionService({ store: w.store, runners: { "local-claude": w.runner }, defaultRunnerKind: "local-claude", auth: { resolve: w.auth } });
  open.push(() => side.shutdown());
  const { checks, srv } = w, asked = checks.asked, bodies = srv.bodies.length, seen = [];
  const { sideId } = await side.open(A, w.id, w.events(["message.user", "assistant.message"]).at(-1).payload.messageId);
  side.subscribe(A, sideId, (e) => seen.push(e));
  // Also when both are sent while the engine starts.
  await Promise.all([side.send(A, sideId, "what was that"), side.send(A, sideId, "and this")]);
  await until("it was answered", () => srv.bodies.length > bodies && !side.isAsking(A, w.id));
  await new Promise((r) => setTimeout(r, 1000));
  assert.equal(checks.asked, asked, "no check of the goal");
  assert.ok(srv.bodies.slice(bodies).every((b) => b.includes("first")) && srv.bodies.at(-1).includes("and this"));
  assert.ok(seen.some((e) => e.kind === "side.runner.assistant.message") && !JSON.stringify(seen).includes("Goal cleared"), "the clean-up is not shown");
  assert.ok(lib.openGoal(w.store, w.store.getSession(A, w.id)), "the session keeps its goal");
});

test("a side question at a place where the goal was still open does not work towards it either", real, async () => {
  for (const kind of ["met", "earlier", "from elsewhere"]) {
    const w = await workbench();
    let at;
    if (kind === "met") {
      w.checks.verdicts = ['{"ok": false, "reason": "x"}', '{"ok": true, "reason": "fine"}'];
      await w.say("/goal the tests pass");
    } else {
      await w.openGoal();
      at = w.events(["assistant.message"]).at(-1).payload.messageId;
      await w.say("/goal clear");
      await w.say("next");
    }
    // A conversation taken over from the terminal has no goal events.
    if (kind === "from elsewhere") w.db.prepare("DELETE FROM workbench_events WHERE session_id = ? AND kind = 'goal.updated'").run(w.id), assert.deepEqual(w.goals(), []);
    assert.equal(lib.openGoal(w.store, w.store.getSession(A, w.id)), null);
    const side = lib.createSideQuestionService({ store: w.store, runners: { "local-claude": w.runner }, defaultRunnerKind: "local-claude", auth: { resolve: w.auth } });
    open.push(() => side.shutdown());
    const { checks, srv } = w, asked = checks.asked, bodies = srv.bodies.length;
    checks.verdicts = Array(200).fill('{"ok": false, "reason": "no"}');
    const { sideId } = await side.open(A, w.id, at ?? w.events(["message.user", "assistant.message"]).at(-1).payload.messageId);
    await side.send(A, sideId, "what was that");
    await until("it was answered", () => srv.bodies.length > bodies && !side.isAsking(A, w.id));
    await new Promise((r) => setTimeout(r, 1000));
    assert.deepEqual([checks.asked - asked, srv.bodies.length - bodies], [0, 1], kind);
  }
});

test("the goal follows the conversation through rewind, undo and fork, as it does in the engine", real, async () => {
  const w = await workbench();
  await w.say("first");
  await w.say("second");
  await w.openGoal();
  const said = w.events(["message.user"]), goalOf = (id = w.id) => lib.openGoal(w.store, w.store.getSession(A, id))?.condition ?? null;
  await w.command("session.rewind", { sessionId: w.id, messageId: said[1].payload.messageId, scope: "conversation" });
  assert.equal(goalOf(), null, "from before the goal");
  const asked = w.checks.asked;
  await w.say("another way");
  assert.equal(w.checks.asked, asked, "the engine has none either");
  const { resetId } = w.events(["conversation.reset"]).at(-1).payload;
  await w.command("conversation.restore", { sessionId: w.id, resetId });
  assert.equal(goalOf(), "the tests pass", "back with the conversation");
  w.checks.verdicts = ['{"ok": false, "reason": "x"}'];
  await w.say("go on");
  assert.ok(w.checks.asked > asked, "and the engine works towards it");
  assert.equal(w.goals().at(-1), null, "until it is met");
  await w.command("conversation.restore", { sessionId: w.id, resetId });
  assert.equal(goalOf(), null, "redo");

  const v = await workbench();
  await v.say("first");
  await v.openGoal();
  const at = v.events(["message.user", "assistant.message"]), early = at.find((e) => e.kind === "assistant.message"), late = at.at(-1);
  const fork = async (e) => (await v.command("session.fork", { sessionId: v.id, fromMessageId: e.payload.messageId })).sessionId;
  const goal = (id) => lib.openGoal(v.store, v.store.getSession(A, id))?.condition ?? null;
  assert.equal(goal(await fork(early)), null);
  const copy = await fork(late), before = v.checks.asked;
  assert.equal(goal(copy), "the tests pass");
  v.checks.verdicts = [];
  await v.say("go on", copy);
  assert.ok(v.checks.asked > before, "the copy works towards it, too");
  assert.deepEqual([v.goals(copy).length, v.goals(copy).at(-1)], [2, null]);
  await v.say("/clear");
  assert.equal(goal(v.id), null, "/clear ends it");
});

test("saved instructions wait for background work and an open goal, then apply", { ...real, skip: real.skip || !gitBash && "needs Git Bash" }, async () => {
  const w = await workbench();
  fs.writeFileSync(path.join(w.folder, "CLAUDE.md"), "MARK_ONE");
  await w.say("hi");
  const pid = w.pid();
  // Saved during the turn, before the turn starts a server.
  w.script.length = w.srv.bodies.length;
  w.script.push(["Bash", { command: "for i in $(seq 1 600); do echo tick; sleep 1; done", description: "dev server", run_in_background: true }]);
  await w.command("message.send", { sessionId: w.id, text: "start the server" });
  const requestId = await until("the card", () => [...w.live().pending.keys()][0]);
  await w.save("MARK_TWO");
  await w.command("permission.respond", { sessionId: w.id, requestId, decision: "allow", scope: "once" });
  const task = await until("the server runs", () => w.events(["background.task"]).at(-1)?.payload);
  await until("the turn ends", () => !w.service.getSession(A, w.id).live.busy);
  await new Promise((r) => setTimeout(r, 1500));
  assert.deepEqual([w.pid(), w.events(["background.task"]).at(-1).payload.status, w.events(["engine.exited"]).length], [pid, "running", 0], "the server goes on");
  // It ends: the engine reports that in a turn of its own, or the next turn ends, and then nothing holds the old text.
  await w.live().runner.stopTask(task.taskId);
  await until("it stopped", () => w.events(["background.task"]).at(-1).payload.status !== "running");
  await until("nothing runs", () => !w.service.getSession(A, w.id).live.busy);
  if (w.pid() === pid) await w.say("and now");
  await until("the engine ended", () => w.pid() !== pid);
  await w.say("again");
  assert.ok(w.srv.bodies.at(-1).includes("MARK_TWO"));

  await w.openGoal();
  const held = w.pid();
  await w.save("MARK_THREE");
  assert.equal(w.pid(), held, "a goal is not interrupted");
  w.checks.verdicts = [];
  await w.say("go on");
  await until("met, so the engine ended", () => w.pid() !== held);
  await w.say("once more");
  assert.ok(w.srv.bodies.at(-1).includes("MARK_THREE"));
});

test("/context after a restart: the engine comes back for the report, without asking the model or leaving a trace when it cannot", real, async () => {
  const w = await workbench(), ask = (fields = {}, id = w.id) => w.command("context.request", { sessionId: id, ...fields });
  w.srv.inputTokens = 30_000;
  await w.say(`remember the word apple`);
  assert.ok((await ask()).seq > 0);
  const before = w.events(["context.usage"]).at(-1).payload;
  await w.appRestart();
  const asked = w.srv.bodies.length, rows = () => w.events(["message.user", "assistant.message", "turn.started", "error"]).length, had = rows();
  assert.deepEqual([(await ask()).seq, w.pid()], [null, null], "a look at the ring starts nothing");
  const [one, two] = await Promise.all([ask({ start: true }), ask({ start: true })]);
  assert.ok(one.seq > 0 && two.seq > 0 && w.pid(), "one engine answers both");
  const after = w.events(["context.usage"]).at(-1).payload;
  assert.equal(after.source, "engine_report");
  assert.ok(after.categories.some((c) => /message/i.test(c.name) && c.tokens > 0), JSON.stringify([before, after]));
  assert.deepEqual(after, before, "the same picture as before the restart");
  assert.deepEqual([w.srv.bodies.length, rows(), w.service.getSession(A, w.id).live.state], [asked, had, "idle"], "no model request, nothing new in the conversation");
  await w.say("which word?");
  assert.match(w.srv.bodies.at(-1), /apple/, "the same engine goes on with the conversation");

  // A message sent while the engine starts for the report.
  await w.appRestart();
  const [report] = await Promise.all([ask({ start: true }), w.say("and now both")]);
  assert.ok(report.seq > 0 && w.srv.bodies.at(-1).includes("and now both"));
  // The same through the queue, and with a setting that changes meanwhile.
  await w.appRestart();
  const third = ask({ start: true }), ended = w.events(["turn.completed"]).length;
  await w.command("queue.add", { sessionId: w.id, text: "from the queue" });
  await third;
  await until("the queued message ran", () => w.events(["turn.completed"]).length > ended && w.srv.bodies.at(-1).includes("from the queue"));
  await w.still();
  await w.appRestart();
  const fourth = ask({ start: true });
  w.service.refreshEngines(A);
  await fourth;
  assert.equal(w.pid(), null, "an engine with the old setting is not kept");
  await w.appRestart();
  fs.renameSync(w.folder, `${w.folder}-away`);
  const shown = w.events(["error"]).length, starting = ask({ start: true });
  await w.command("message.send", { sessionId: w.id, text: "nowhere" }).catch(() => {});
  await starting;
  assert.ok(w.events(["error"]).length > shown, "the message says why it failed");
  fs.renameSync(`${w.folder}-away`, w.folder);
  await w.say("back again");

  // The folder is gone: no report, no error in the conversation, the state as before.
  await w.appRestart();
  const errors = w.events(["error"]).length;
  fs.renameSync(w.folder, `${w.folder}-away`);
  assert.equal((await ask({ start: true })).seq, null);
  assert.deepEqual([w.events(["error"]).length, w.service.getSession(A, w.id).live.state, w.pid()], [errors, "idle", null]);
  fs.renameSync(`${w.folder}-away`, w.folder);
  assert.ok((await ask({ start: true })).seq > 0);

  // A conversation without a message has no engine conversation yet; an archived one stays closed.
  const fresh = (await w.command("session.create", { projectId: w.service.getSession(A, w.id).projectId, model: "claude-sonnet-4-5" })).sessionId;
  assert.deepEqual([(await ask({ start: true }, fresh)).seq, w.pid(fresh)], [null, null]);
  await w.command("session.archive", { sessionId: w.id });
  assert.deepEqual([(await ask({ start: true })).seq, w.pid()], [null, null]);
});

test("a new compaction threshold restarts an idle engine, but never one that has work in the background", real, async () => {
  const w = await workbench();
  await w.say("hi");
  const first = w.pid();
  w.service.setAutoCompact(A, { autoCompactWindow: 200_000 });
  await until("the idle engine ended", () => w.pid() === null);
  w.script.length = w.srv.bodies.length;
  w.script.push(["Bash", { command: "for i in $(seq 1 600); do echo tick; sleep 1; done", description: "dev server", run_in_background: true }]);
  await w.command("message.send", { sessionId: w.id, text: "start it" });
  await w.command("permission.respond", { sessionId: w.id, requestId: await until("the card", () => [...w.live().pending.keys()][0]), decision: "allow", scope: "once" });
  const second = w.pid();
  assert.ok(second && second !== first);
  await until("it runs in the background", () => w.live().runner.backgroundCount() > 0);
  w.service.setAutoCompact(A, { autoCompactWindow: 100_000 });
  await w.still();
  assert.deepEqual([w.pid(), w.live().compactBehind], [second, true]);
  await w.say("and on");
  await w.still();
  assert.equal(w.pid(), second, "nor at the end of a later turn, while it runs");
  // A look at the ring must not end it either.
  await w.command("context.request", { sessionId: w.id });
  assert.equal(w.pid(), second);
  // Nothing runs any more: the next look brings the new threshold.
  await w.live().runner.stopTask(w.events(["background.task"]).at(-1).payload.taskId);
  await until("it stopped", () => w.live().runner.backgroundCount() === 0);
  await w.still();
  await w.command("context.request", { sessionId: w.id });
  assert.ok(w.pid() && w.pid() !== second, JSON.stringify([w.pid(), second, w.live().compactBehind, w.live().busy, w.live().state, w.live().runner?.turnAhead?.(), w.live().runner?.backgroundCount(), w.logs.slice(-4)]));
});
