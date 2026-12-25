// Sessions as the official app has them: written titles, work going on after a restart, terminal sessions continued
// here, search in what was said, and schedules (missed runs, manual tasks, the model's own tools).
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
  dir = await mkdtemp(path.resolve("test/.generated/sessions-parity-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/sessions-parity-entry.ts" });
  mod = await import(pathToFileURL(file).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const A = "fluxgate:a";
const quiet = { info() {}, warn() {}, error() {} };
const until = async (check, ms = 5000) => {
  for (const end = Date.now() + ms; ; await new Promise((r) => setTimeout(r, 10))) {
    const value = await check();
    if (value) return value;
    if (Date.now() > end) assert.fail("timed out waiting");
  }
};
function workbench({ db = new Database(":memory:"), hooks = {} } = {}) {
  mod.initWorkbenchSchema(db);
  const runner = new mod.FakeRunner(), store = new mod.SqliteWorkbenchStore(db);
  const service = new mod.SessionService({
    store, runners: { fake: runner }, defaultRunnerKind: "fake", strictEvents: true, logger: quiet, hooks,
    auth: { resolve: async () => ({ authMode: "workbench_key", env: {}, apiKey: null }), defaultAuthMode: async () => "workbench_key" }
  });
  const folder = path.join(dir, randomUUID());
  fs.mkdirSync(folder);
  let n = 0;
  const command = async (type, fields = {}) => {
    const result = await service.dispatch(A, { v: 1, type, commandId: randomUUID(), clientId: `t${++n}`, clientKind: "desktop", ...fields });
    assert.ok(result.ok, JSON.stringify(result.error));
    return result.data;
  };
  const project = async (rootPath = folder) => (await command("project.create", { rootPath })).projectId;
  const session = async (fields = {}) => (await command("session.create", { projectId: await project(), ...fields })).sessionId;
  const say = (sessionId, text) => command("message.send", { sessionId, text });
  const events = (sessionId, ...kinds) => store.listEvents(A, sessionId, { limit: 20000, ...(kinds.length ? { kinds } : {}) });
  const done = (sessionId, count = 1) => until(() => events(sessionId, "turn.completed").length >= count && !service.getSession(A, sessionId).live?.busy);
  return { db, runner, store, service, folder, command, project, session, say, events, done };
}

test("an idle engine that cannot take a new deny rule gets no other message", async () => {
  const w = workbench(), engines = [], start = w.runner.start.bind(w.runner);
  w.runner.start = async (spec) => {
    const s = await start(spec), send = s.send.bind(s), engine = { rules: spec.denyRules ?? [], got: 0 };
    s.setRestrictiveRules = async () => { throw new Error("out of reach"); };
    s.send = async (m) => { engine.got++; return send(m); };
    return engines.push(engine), s;
  };
  const id = await w.session();
  await w.say(id, "one");
  await w.done(id);
  await w.service.applyUserRule({ accountId: A, projectId: null, rule: "Read(./secret.txt)", behavior: "deny" });
  await w.say(id, "two");
  await w.done(id, 2);
  assert.deepEqual(engines.map((e) => e.got), [1, 1]);
});

// ── titles ──────────────────────────────────────────────────────────────────
test("a title is written after the first turn, once, and never over the user's own name", async () => {
  const w = workbench(), asked = [];
  let answer = async () => '"Fix the login page."\n';
  const titler = mod.createAutoTitler({ service: w.service, enabled: () => true, ask: (q) => (asked.push(q.text), answer(q)) });
  const one = await w.session();
  await w.say(one, "please look at the login page, it is broken");
  await w.done(one), await titler.settled();
  assert.equal(w.service.getSession(A, one).title, "Fix the login page");
  assert.equal(w.service.getSession(A, one).titleSource, "auto");
  assert.deepEqual(asked, ["please look at the login page, it is broken"]);
  await w.say(one, "and the footer");
  await w.done(one, 2), await titler.settled();
  assert.equal(asked.length, 1, "asked once per session");

  const named = await w.session();
  answer = async () => { await w.command("session.rename", { sessionId: named, title: "Mine" }); return "Theirs"; };
  await w.say(named, "something");
  await w.done(named), await titler.settled();
  assert.equal(w.service.getSession(A, named).title, "Mine", "renamed while the title was being written");

  const failed = await w.session();
  answer = async () => { throw new Error("502"); };
  await w.say(failed, "keep this line");
  await w.done(failed), await titler.settled();
  assert.equal(w.service.getSession(A, failed).title, "keep this line");
  titler.stop();
});

test("titles switched off ask nothing; an unusable answer is dropped", async () => {
  const w = workbench();
  let asked = 0;
  const titler = mod.createAutoTitler({ service: w.service, enabled: () => false, ask: async () => (asked++, "x") });
  const id = await w.session();
  await w.say(id, "first line");
  await w.done(id), await titler.settled();
  assert.equal(asked, 0);
  assert.equal(mod.cleanTitle("Title: `Tidy up`"), "Tidy up");
  assert.equal(mod.cleanTitle("x".repeat(200)), "");
  assert.equal(mod.smallModelOf([{ id: "claude-opus-5" }, { id: "claude-haiku-4-5" }]), "claude-haiku-4-5");
  const options = mod.titleEngineOptions({ tools: ["Bash"], mcpServers: { a: {} }, settingSources: ["project"], env: { K: "1" } });
  assert.deepEqual([options.tools, options.mcpServers, options.settingSources, options.persistSession, options.env], [[], {}, [], false, { K: "1" }]);
});

test("after /clear the new conversation gets its own title, also after a restart", async () => {
  const w = workbench(), asked = [], start = () => mod.createAutoTitler({ service: w.service, enabled: () => true, ask: async ({ text }) => (asked.push(text), `Written ${asked.length}`) });
  let titler = start();
  const id = await w.session(), live = w.service.live.get(id), title = () => w.service.getSession(A, id).title;
  const clear = () => {
    const position = { engineSessionId: randomUUID(), engineVersion: null, source: null };
    w.service.emit(live, "conversation.reset", { resetId: randomUUID(), action: "clear", messageId: null, trigger: "clear", files: null, engine: position, previous: position, previousTitle: title() });
    w.service.updateRecord(live, { title: "" });
  };
  await w.say(id, "alpha topic"), await w.done(id), await titler.settled();
  assert.equal(title(), "Written 1");
  clear();
  await w.say(id, "bravo topic"), await w.done(id, 2), await titler.settled();
  assert.deepEqual([title(), asked], ["Written 2", ["alpha topic", "bravo topic"]]);
  clear(), titler.stop(), titler = start();
  await w.say(id, "charlie topic"), await w.done(id, 3), await titler.settled();
  assert.deepEqual([title(), asked.at(-1)], ["Written 3", "charlie topic"]);
  titler.stop();
});

test("an accepted plan names the session", async () => {
  const w = workbench(), asked = [];
  const titler = mod.createAutoTitler({ service: w.service, enabled: () => true, ask: async ({ text }) => (asked.push(text), "The plan") });
  const id = await w.session({ permissionMode: "plan" });
  await w.say(id, "make a plan");
  const request = await until(() => w.events(id, "permission.requested")[0]);
  assert.equal(request.payload.kind, "plan");
  await w.command("permission.respond", { sessionId: id, requestId: request.payload.requestId, decision: "allow", scope: "once" });
  await until(() => asked.length), await titler.settled();
  assert.equal(w.service.getSession(A, id).title, "The plan");
  assert.equal(asked[0], request.payload.input.plan);
  titler.stop();
});

// ── worktree default ────────────────────────────────────────────────────────
test("a new session works in the folder itself unless a worktree is asked for", () => {
  assert.equal(mod.WORKBENCH_SETTINGS["worktree.enabledByDefault"].default, false);
  assert.equal(mod.WORKBENCH_SETTINGS["sessionTitles.enabled"].default, true);
});

// ── quit and crash ──────────────────────────────────────────────────────────
test("a turn cut off by quitting goes on when the session is opened again", async () => {
  const w = workbench(), id = await w.session();
  await w.say(id, "slow work");
  await until(() => w.events(id, "turn.started").length);
  await w.service.shutdown();
  const again = workbench({ db: w.db });
  again.service.recover();
  const cut = w.events(id, "turn.completed").at(-1);
  assert.equal(cut?.payload.stopReason, "interrupted");
  assert.equal(w.events(id, "error").length, 0, "quitting is not a crash");
  assert.equal(again.service.getSession(A, id).live.state, "idle");
  again.service.markOpened(A, id);
  await until(() => w.events(id, "turn.completed").length === 2);
  assert.equal(again.runner.specs[0].engineSession.mode, "resume");
  assert.equal(w.events(id, "message.user").length, 1, "what the app tells the engine is not shown as the user's words");
  again.service.markOpened(A, id);
  await new Promise((r) => setTimeout(r, 100));
  assert.equal(w.events(id, "turn.completed").length, 2, "only once");
  await again.service.shutdown();
});

test("the repair of a pull request keeps the mode of a session that never asks", async () => {
  for (const [mode, want] of [["dontAsk", "dontAsk"], ["plan", "plan"], ["default", "default"], ["acceptEdits", "acceptEdits"]]) {
    const w = workbench(), id = await w.session();
    w.store.updateSession(A, id, { permissionMode: mode });
    const again = workbench({ db: w.db });
    await again.service.triggerAutomation(A, id, "repair");
    assert.equal(again.runner.specs.at(-1).permissionMode, want);
    await again.service.shutdown();
  }
});

test("a crash closes the turn as an error and starts nothing by itself", async () => {
  const w = workbench(), id = await w.session();
  await w.say(id, "slow work");
  await until(() => w.events(id, "turn.started").length);
  const again = workbench({ db: w.db });
  again.service.recover();
  assert.equal(w.events(id, "turn.completed").at(-1).payload.errorCode, "ENGINE_CRASHED");
  again.service.markOpened(A, id);
  await new Promise((r) => setTimeout(r, 100));
  assert.equal(again.runner.specs.length, 0);
  await w.service.shutdown();
});

// ── terminal sessions ───────────────────────────────────────────────────────
const line = (o) => JSON.stringify(o);
function transcript(configDir, cwd, id, { title = "foo bar", extra = [] } = {}) {
  const hash = cwd.replace(/[^a-zA-Z0-9]/g, "-"), folder = path.join(configDir, "projects", hash), base = { cwd, sessionId: id, gitBranch: "feature/login", version: "2.1.0", isSidechain: false };
  const ids = Array.from({ length: 8 }, () => randomUUID()), at = (m) => `2026-01-02T03:0${m}:00.000Z`;
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, `${id}.jsonl`), [
    line({ type: "queue-operation", operation: "enqueue", timestamp: at(0), sessionId: id }),
    line({ ...base, type: "user", uuid: ids[0], parentUuid: null, isMeta: true, timestamp: at(0), message: { role: "user", content: "<local-command-caveat>Caveat</local-command-caveat>" } }),
    line({ ...base, type: "user", uuid: ids[1], parentUuid: ids[0], timestamp: at(1), message: { role: "user", content: "where is the zebra handler" } }),
    line({ ...base, type: "assistant", uuid: ids[2], parentUuid: ids[1], timestamp: at(1), message: { id: "msg_1", role: "assistant", model: "claude-opus-5", content: [{ type: "text", text: "Looking." }], usage: { input_tokens: 1, output_tokens: 1 } } }),
    // Two tools at once: the second hangs off the first, and so does the first one's result.
    line({ ...base, type: "assistant", uuid: ids[3], parentUuid: ids[2], timestamp: at(1), message: { id: "msg_1", role: "assistant", model: "claude-opus-5", content: [{ type: "tool_use", id: "toolu_a", name: "Read", input: { file_path: "a.ts" } }] } }),
    line({ ...base, type: "assistant", uuid: ids[4], parentUuid: ids[3], timestamp: at(1), message: { id: "msg_1", role: "assistant", model: "claude-opus-5", content: [{ type: "tool_use", id: "toolu_b", name: "Read", input: { file_path: "b.ts" } }] } }),
    line({ ...base, type: "user", uuid: ids[5], parentUuid: ids[3], timestamp: at(2), message: { role: "user", content: [{ type: "tool_result", tool_use_id: "toolu_a", content: "contents of a" }] } }),
    line({ ...base, type: "user", uuid: ids[6], parentUuid: ids[4], timestamp: at(2), message: { role: "user", content: [{ type: "tool_result", tool_use_id: "toolu_b", content: "contents of b" }] } }),
    line({ ...base, type: "assistant", uuid: ids[7], parentUuid: ids[6], timestamp: at(3), message: { id: "msg_2", role: "assistant", model: "claude-opus-5", content: [{ type: "text", text: "It is in b.ts, the quokka module." }] } }),
    ...extra.map((e) => line({ ...base, timestamp: at(4), ...e })),
    ...(title ? [line({ type: "custom-title", customTitle: "old name", sessionId: id }), line({ type: "custom-title", customTitle: title, sessionId: id })] : [])
  ].join("\n") + "\n");
  return { hash, ids };
}

test("the list of terminal sessions shows names and where they left off", () => {
  const home = path.join(dir, "cli-a"), named = randomUUID(), plain = randomUUID(), empty = randomUUID();
  const { hash } = transcript(home, path.join(dir, "repo-a"), named);
  transcript(home, path.join(dir, "repo-b"), plain, { title: null });
  fs.writeFileSync(path.join(home, "projects", hash, `${empty}.jsonl`), line({ type: "mode", mode: "normal", sessionId: empty }) + "\n");
  const scanner = new mod.CliSessionScanner(home), all = scanner.scan();
  assert.equal(all.length, 2, "a file without a conversation is not listed");
  const found = all.find((s) => s.sessionId === named);
  assert.equal(found.title, "foo bar", "the last given name wins");
  assert.deepEqual(found.preview, ["Looking.", "It is in b.ts, the quokka module."]);
  assert.equal(all.find((s) => s.sessionId === plain).title, "where is the zebra handler", "else what was asked first");
  assert.deepEqual(scanner.scan({ query: "FOO" }).map((s) => s.sessionId), [named]);
  assert.deepEqual(scanner.scan({ query: "repo-b" }).map((s) => s.sessionId), [plain]);
  assert.equal(scanner.scan({ query: "feature/login" }).length, 2);
});

test("a transcript becomes the conversation: abandoned branches and the engine's notes stay out", () => {
  const home = path.join(dir, "cli-b"), id = randomUUID(), cwd = path.join(dir, "repo-c");
  const { hash, ids } = transcript(home, cwd, id);
  const file = path.join(home, "projects", hash, `${id}.jsonl`), leaf = randomUUID();
  fs.appendFileSync(file, [
    line({ type: "user", uuid: randomUUID(), parentUuid: ids[7], timestamp: "2026-01-02T03:05:00.000Z", message: { role: "user", content: "abandoned question" } }),
    line({ type: "user", uuid: leaf, parentUuid: ids[7], timestamp: "2026-01-02T03:06:00.000Z", message: { role: "user", content: "<command-name>/review</command-name>\n<command-args>src</command-args>" } })
  ].join("\n") + "\n{\"type\":\"assistant\",\"cut");
  const { events, partial } = mod.transcriptEvents(file);
  assert.equal(partial, false);
  assert.deepEqual(events.map((e) => e.kind), ["message.user", "turn.started", "assistant.message", "tool.started", "tool.input", "tool.started", "tool.input", "tool.result", "tool.result", "assistant.message", "turn.completed", "message.user", "turn.started", "turn.completed"]);
  assert.deepEqual(events.filter((e) => e.kind === "message.user").map((e) => e.payload.text), ["where is the zebra handler", "/review src"]);
  assert.equal(events[0].ts, "2026-01-02T03:01:00.000Z");
  assert.deepEqual([mod.userText("a <system-reminder>x</system-reminder>b"), mod.userText("<local-command-stdout>out</local-command-stdout>")], ["a b", ""]);
  const short = mod.transcriptEvents(file, { eventsMax: 5 });
  assert.deepEqual([short.partial, short.events[0].payload.text], [true, "/review src"]);
});

test("/resume continues a terminal session in its folder with its messages; again it opens the same one", async () => {
  const home = path.join(dir, "cli-c"), engine = path.join(dir, "engine-c"), id = randomUUID();
  const cli = new mod.CliImportService({ cliConfigDir: home, engineConfigDir: () => engine, sessions: (account, sessionId) => {
    const s = w.service.getSession(account, sessionId);
    return { accountId: s.accountId, cwd: s.cwd, authMode: s.authMode, archived: false };
  } });
  const w = workbench({ hooks: { modelCatalog: async () => ["claude-sonnet-4-5", "claude-opus-5"].map((id) => ({ id, label: id, available: true })), domainCommands: {
    run: async () => ({}),
    cliDescribe: (hash, sid) => cli.describe(hash, sid),
    cliHistory: (account, authMode, cmd) => cli.history(account, authMode, cmd.projectHash, cmd.cliSessionId),
    cliImport: async (account, cmd) => ({ engineSessionId: (await cli.importCli(account, cmd)).engineSessionId })
  } } });
  const { hash } = transcript(home, w.folder, id);
  const { sessionId, existing } = await w.command("session.resume_cli", { cliSessionId: id, projectHash: hash });
  assert.equal(existing, false);
  const session = w.service.getSession(A, sessionId);
  assert.equal(session.title, "foo bar");
  assert.equal(path.resolve(session.cwd).toLowerCase(), path.resolve(w.folder).toLowerCase());
  assert.equal(session.engineSessionId, id);
  assert.equal(session.model, "claude-opus-5", "the model it used");
  assert.equal(await w.service.startModel(A, "claude-gone"), "claude-sonnet-4-5", "else one that is offered");
  assert.equal(w.events(sessionId, "message.user")[0].payload.text, "where is the zebra handler");
  assert.deepEqual(w.events(sessionId, "tool.result").map((e) => e.payload.content), ["contents of a", "contents of b"]);
  assert.equal(w.events(sessionId, "notification").at(-1).payload.key, "cli_imported");
  const seqs = w.events(sessionId).map((e) => e.seq);
  assert.deepEqual(seqs, [...new Set(seqs)].sort((a, b) => a - b));
  assert.ok(fs.existsSync(path.join(engine, "projects", hash, `${id}.jsonl`)));
  await w.say(sessionId, "go on");
  await w.done(sessionId, 2);
  assert.deepEqual(w.runner.specs.map((s) => s.engineSession), [{ mode: "resume", engineSessionId: id }]);
  assert.deepEqual(await w.command("session.resume_cli", { cliSessionId: id, projectHash: hash }), { sessionId, existing: true });

  const gone = randomUUID(), other = transcript(home, path.join(dir, "no-such-folder"), gone);
  const before = w.service.listSessions(A).length;
  const refused = await w.service.dispatch(A, { v: 1, type: "session.resume_cli", commandId: randomUUID(), clientId: "t", clientKind: "desktop", cliSessionId: gone, projectHash: other.hash });
  assert.equal(refused.error.hint, "cli_folder_missing");
  assert.equal(w.service.listSessions(A).length, before, "nothing is left behind");

  // ── search
  const hits = w.service.searchMessages(A, "QUOKKA module");
  assert.deepEqual(hits.map((h) => [h.sessionId, h.archived]), [[sessionId, false]]);
  assert.match(hits[0].snippet, /quokka module/);
  assert.equal(hits[0].messageId, w.events(sessionId, "assistant.message").find((e) => /quokka/.test(e.payload.text)).payload.messageId);
  assert.deepEqual(w.service.searchMessages(A, "q"), []);
  assert.deepEqual(w.service.searchMessages(A, "messageId"), [], "field names of the stored text are no hits");
  await w.command("session.archive", { sessionId });
  assert.equal(w.service.searchMessages(A, "quokka")[0].archived, true);
  assert.equal(w.service.searchMessages(A, "foo bar")[0].sessionId, sessionId, "an archived session is found by its name too");
  assert.deepEqual(w.service.searchMessages("fluxgate:b", "quokka"), [], "another account sees nothing");
});

test("/resume finds its session after /clear and rewinds, and opens anew once that session was deleted", async () => {
  const home = path.join(dir, "cli-d"), engine = path.join(dir, "engine-d"), id = randomUUID();
  const cli = new mod.CliImportService({ cliConfigDir: home, engineConfigDir: () => engine, sessions: (account, sessionId) => {
    const s = w.service.getSession(account, sessionId);
    return { accountId: s.accountId, cwd: s.cwd, authMode: s.authMode, archived: false };
  } });
  const w = workbench({ hooks: { domainCommands: mod.createDomainCommandHandler({ cliImport: () => cli, configDirFor: () => engine }) } });
  const { hash } = transcript(home, w.folder, id), resume = () => w.command("session.resume_cli", { cliSessionId: id, projectHash: hash });
  const { sessionId } = await resume(), other = await w.session();
  // As /clear and a rewind do it: the session moves to another engine session, twice.
  for (const action of ["clear", "rewind"]) {
    const live = w.service.live.get(sessionId), next = randomUUID(), at = (engineSessionId) => ({ engineSessionId, engineVersion: "x", source: null });
    w.service.emit(live, "conversation.reset", { resetId: randomUUID(), action, messageId: null, trigger: null, files: null, engine: at(next), previous: at(live.record.engineSessionId), previousTitle: null });
    w.service.updateRecord(live, { engineSessionId: next });
    assert.deepEqual(await resume(), { sessionId, existing: true }, action);
  }
  assert.equal(w.service.sessionOfEngine("fluxgate:b", id), undefined, "another account's sessions do not count");
  await w.command("session.delete", { sessionId });
  const again = await resume();
  assert.equal(again.existing, false);
  assert.ok(![sessionId, other].includes(again.sessionId));
  assert.equal(w.events(again.sessionId, "message.user")[0].payload.text, "where is the zebra handler");
  assert.deepEqual(await resume(), { sessionId: again.sessionId, existing: true });
});

test("what was rewound or cleared is not found any more, and is again after the undo", async () => {
  const w = workbench(), sessionId = await w.session();
  await w.say(sessionId, "about the walrus"), await w.done(sessionId);
  await w.say(sessionId, "about the penguin"), await w.done(sessionId, 2);
  const found = (q) => w.service.searchMessages(A, q).length, first = () => w.service.firstUserMessages(A).get(sessionId);
  assert.deepEqual([found("walrus"), found("penguin"), first()], [1, 1, "about the walrus"]);
  const live = w.service.live.get(sessionId), prompts = w.events(sessionId, "message.user"), position = { engineSessionId: randomUUID(), engineVersion: null, source: null };
  const reset = (action, resetId, messageId = null) => w.service.emit(live, "conversation.reset", { resetId, action, messageId, trigger: null, files: null, engine: position, previous: position, previousTitle: null });
  const one = randomUUID(), two = randomUUID();
  reset("rewind", one, prompts[1].payload.messageId);
  assert.deepEqual([found("walrus"), found("penguin"), first()], [1, 0, "about the walrus"], "after a rewind to the second message");
  reset("undo", one);
  assert.deepEqual([found("walrus"), found("penguin")], [1, 1], "after its undo");
  reset("clear", two);
  assert.deepEqual([found("walrus"), found("penguin"), first()], [0, 0, undefined], "after /clear");
  await w.say(sessionId, "about the heron"), await w.done(sessionId, 3);
  assert.deepEqual([found("walrus"), found("heron"), first()], [0, 1, "about the heron"]);
});

// ── schedules ───────────────────────────────────────────────────────────────
class Clock {
  constructor(iso) { this.t = Date.parse(iso); this.timers = new Set(); }
  now() { return new Date(this.t); }
  setTimeout(run, ms) { const timer = { at: this.t + ms, run }; this.timers.add(timer); return () => this.timers.delete(timer); }
  /** Sleeps like a computer: the time jumps and what is due fires once afterwards. */
  async jump(ms) {
    this.t += ms;
    for (const timer of [...this.timers]) if (timer.at <= this.t) this.timers.delete(timer), timer.run();
    await new Promise((r) => setTimeout(r, 20));
  }
}
const DAY = 864e5;
function scheduler(iso, { db = new Database(":memory:"), catchUp = true, clock = new Clock(iso) } = {}) {
  const started = [], events = [], archived = [];
  const s = new mod.SchedulerService({
    db, clock, catchUp, activeAccountId: () => A, validateConfig: () => null, archiveSession: async (account, id) => void archived.push(id),
    createSession: async (input) => (started.push(input), { sessionId: randomUUID() }), onEvent: (account, kind, payload) => events.push({ kind, payload })
  });
  return { s, db, clock, started, events, archived };
}
const daily = { name: "Daily", task: "check", kind: "daily", scheduleSpec: "0 9", timezone: "UTC", projectId: randomUUID() };

test("after three days off a daily task runs once, for its latest time, and says it is a catch-up", async () => {
  const first = scheduler("2026-03-01T08:00:00Z"), task = await first.s.create(A, daily);
  const later = scheduler(null, { db: first.db, clock: new Clock("2026-03-04T12:00:00Z") });
  await later.s.startup();
  assert.equal(later.started.length, 1);
  assert.equal(later.events.filter((e) => e.kind === "schedule.run.started" && e.payload.catchUp).length, 1);
  assert.equal(later.s.getSchedule?.(A, task.id)?.nextRunAt ?? later.s.listSchedules(A)[0].nextRunAt, "2026-03-05T09:00:00.000Z");
  later.s.shutdown();
});

test("the same after sleep; on time is no catch-up; switched off it is only noted", async () => {
  const { s, clock, started, events } = scheduler("2026-03-01T08:59:00Z");
  const task = await s.create(A, daily);
  await s.startup();
  await clock.jump(60_000);
  assert.deepEqual([started.length, events.find((e) => e.kind === "schedule.run.started").payload.catchUp], [1, undefined]);
  s.onSessionFinished(s.listRuns(A, task.id)[0].sessionId, "completed");
  await clock.jump(3 * DAY);
  assert.equal(started.length, 2);
  s.onSessionFinished(s.listRuns(A, task.id)[0].sessionId, "completed");
  await s.update(A, task.id, { catchUp: false });
  await clock.jump(2 * DAY);
  assert.equal(started.length, 2);
  assert.match(s.listRuns(A, task.id).find((r) => r.status === "missed").note, /^Catch-up disabled/);
  s.shutdown();
});

test("a time missed by more than a week is left alone", async () => {
  const first = scheduler("2026-03-01T08:00:00Z");
  await first.s.create(A, { ...daily, kind: "cron", scheduleSpec: "0 9 1 * *" });
  const later = scheduler(null, { db: first.db, clock: new Clock("2026-03-09T12:00:00Z") });
  await later.s.startup();
  assert.equal(later.started.length, 0);
  assert.equal(later.s.listSchedules(A)[0].nextRunAt, "2026-04-01T09:00:00.000Z");
  later.s.shutdown();
});

test("a task months away does not fire at once; a manual task never by itself", async () => {
  const { s, clock, started } = scheduler("2026-03-01T08:00:00Z");
  await s.create(A, { ...daily, kind: "once", scheduleSpec: "2026-06-01T09:00" });
  const manual = await s.create(A, { ...daily, kind: "manual", scheduleSpec: "manual", description: "by hand", worktree: true });
  await s.startup();
  for (const timer of clock.timers) assert.ok(timer.at - clock.t <= 2 ** 31 - 1);
  await clock.jump(DAY);
  assert.equal(started.length, 0);
  assert.deepEqual([manual.nextRunAt, manual.description, manual.worktree], [null, "by hand", true]);
  await s.runNow(A, manual.id);
  assert.deepEqual([started[0].worktree, started[0].name], [true, "Daily"]);
  const sessionId = s.listRuns(A, manual.id)[0].sessionId;
  await s.resume(A, (await s.pause(A, manual.id)).id);
  s.shutdown();
  return sessionId;
});

test("deleting a task archives its sessions; an older database gets the new columns", async () => {
  const db = new Database(":memory:"), one = scheduler("2026-03-01T08:00:00Z", { db });
  const task = await one.s.create(A, daily);
  await one.s.runNow(A, task.id);
  const { sessionId } = one.s.listRuns(A, task.id)[0];
  await one.s.delete(A, task.id);
  assert.deepEqual(one.archived, [sessionId]);
  db.exec("ALTER TABLE workbench_scheduler_schedules DROP COLUMN description; ALTER TABLE workbench_scheduler_schedules DROP COLUMN worktree; DROP TABLE workbench_scheduler_rules");
  const two = scheduler("2026-03-01T08:00:00Z", { db }), again = await two.s.create(A, daily);
  assert.deepEqual([again.description, again.worktree, two.s.listRules(A, again.id)], ["", false, []]);
});

test("the model can list, create, change, pause and run tasks; only looking is allowed without a question", async () => {
  const { s, started } = scheduler("2026-03-01T08:00:00Z"), projectId = randomUUID(), caller = { accountId: A, projectId: () => projectId };
  const call = async (name, args) => { const r = await mod.callSchedTool(s, caller, name, args); return { error: r.isError, value: r.isError ? r.content[0].text : JSON.parse(r.content[0].text) }; };
  assert.deepEqual(mod.SCHED_AUTO_ALLOWED_TOOLS, ["mcp__fluxgate_schedules__list_scheduled_tasks", "mcp__fluxgate_schedules__set_loop_pace"]);
  assert.deepEqual(mod.SCHED_TOOLS.filter((t) => t.readOnly).map((t) => t.name), ["list_scheduled_tasks", "set_loop_pace"]);
  const made = await call("create_scheduled_task", { name: "Tests", prompt: "run the tests", kind: "cron", schedule: "0 9 * * 1-5", timezone: "UTC" });
  assert.equal(made.value.next_run, "2026-03-02T09:00:00.000Z");
  assert.equal(s.listSchedules(A)[0].projectId, projectId);
  assert.equal((await call("update_scheduled_task", { id: made.value.id, prompt: "run them all" })).value.prompt, "run them all");
  assert.equal((await call("pause_scheduled_task", { id: made.value.id, paused: true })).value.status, "paused");
  assert.equal((await call("run_scheduled_task", { id: made.value.id })).value.status, "running");
  assert.equal(started.length, 1);
  assert.equal((await call("list_scheduled_tasks", {})).value.length, 1);
  assert.ok((await call("create_scheduled_task", { name: "x", prompt: "y", kind: "daily" })).error);
  assert.ok((await call("create_scheduled_task", { name: "x", prompt: "y", kind: "manual", permission_mode: "bypassPermissions" })).error, "unattended runs without questions are the user's choice");

  // From a "Don't ask" session: only tasks that run like it.
  caller.permissionMode = () => "dontAsk";
  for (const permission_mode of [undefined, "plan", "acceptEdits"]) assert.equal((await call("create_scheduled_task", { name: "x", prompt: "y", kind: "manual", permission_mode })).value.permission_mode, "dontAsk");
  const own = (await call("create_scheduled_task", { name: "own", prompt: "y", kind: "daily", schedule: "0 9" })).value;
  assert.deepEqual(Object.values((await call("update_scheduled_task", { id: own.id, prompt: "z", permission_mode: "plan" })).value).filter((v) => ["z", "plan", "dontAsk"].includes(v)), ["z", "dontAsk"]);
  assert.equal((await call("run_scheduled_task", { id: own.id })).value.status, "running");
  assert.equal(started.at(-1).permissionMode, "dontAsk");
  await call("pause_scheduled_task", { id: made.value.id, paused: true });
  const count = started.length;
  for (const [name, args] of [["update_scheduled_task", { prompt: "mine now" }], ["update_scheduled_task", { permission_mode: "plan" }], ["pause_scheduled_task", { paused: false }], ["run_scheduled_task", {}]]) assert.match((await call(name, { id: made.value.id, ...args })).value, /only the user/, name);
  assert.deepEqual([started.length, s.getSchedule(A, made.value.id).task, s.getSchedule(A, made.value.id).status], [count, "run them all", "paused"]);
});
