// What the engine and the app keep of a conversation on the disk: transcripts stay until the session is deleted, and
// then they go, with the attachments. With the real built-in Claude Code against a model server on 127.0.0.1.
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildBackend } from "./helpers/backend-process.mjs";
import { A, engineApp, until } from "./helpers/engine-app.mjs";
import { gitBash } from "./helpers/engine-rig.mjs";
import { startEngineGateway } from "./helpers/engine-gateway.mjs";

let mod, dir, gateway;
test.before(async () => {
  fs.mkdirSync("test/.generated", { recursive: true });
  dir = fs.realpathSync.native(fs.mkdtempSync(path.resolve("test/.generated/leftovers-")));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/session-leftovers-entry.ts" });
  mod = await import(pathToFileURL(file).href);
  gateway = await startEngineGateway();
});
test.after(async () => { await gateway.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); });

const app = (t, more) => engineApp(t, { mod, dir, gateway, ...more });
const put = (file, text = "x") => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); return file; };
const say = async (a, id, text) => {
  const before = a.turns(id), sent = gateway.requests.length;
  await a.run("message.send", { sessionId: id, text });
  await until("the end of the turn", () => a.turns(id) > before && a.svc.getSession(A, id).state !== "running");
  return gateway.requests.slice(sent).map((r) => r.text).join("\n");
};
/** Everything in the config folder that carries the id of an engine session. */
const kept = (root, id) => fs.readdirSync(root, { recursive: true }).map(String).filter((f) => path.basename(f).startsWith(id));
const engineOf = (a, id) => a.svc.getSession(A, id).engineSessionId;

/** An engine that stays up until its clean-up ran; returns whether a transcript of 31 days ago is still there. */
async function afterCleanup(t, sdkOptions) {
  const a = await app(t, { wrap: (runner) => {
    runner.opts.projectMemory = () => ({ claudeMd: false, localMd: true });
    runner.opts.loadSdk = async () => { const sdk = await import("@anthropic-ai/claude-agent-sdk"); return { ...sdk, query: (p) => sdk.query({ ...p, options: sdkOptions(p.options) }) }; };
    return runner;
  } });
  put(path.join(a.cwd, ".claude", "settings.local.json"), JSON.stringify({ cleanupPeriodDays: 1 }));
  put(path.join(a.configDir, "settings.json"), JSON.stringify({ cleanupPeriodDays: 1 }));
  const old = put(path.join(a.configDir, "projects", "old-project", `${randomUUID()}.jsonl`), `${JSON.stringify({ type: "user", uuid: randomUUID(), parentUuid: null, message: { role: "user", content: "old" } })}\n`), then = new Date(Date.now() - 31 * 86_400_000);
  fs.utimesSync(old, then, then);
  await say(a, await a.create(), "hello");
  await until("the clean-up of the engine", () => fs.existsSync(path.join(a.configDir, ".last-cleanup")), 40_000);
  return fs.existsSync(old);
}
test("the engine keeps a transcript of 31 days ago, whatever the settings files say", async (t) => {
  assert.equal(await afterCleanup(t, (options) => options), true);
});
test("without the period of the app the engine deletes it", async (t) => {
  assert.equal(await afterCleanup(t, ({ settings: { cleanupPeriodDays: _days, ...settings }, ...options }) => ({ ...options, settings })), false);
});

test("every kind of engine start has the long period, over what a folder brings", async () => {
  const seen = async (spec = {}, change = (options) => options) => {
    let options;
    const runner = new mod.LocalClaudeRunner({ managedSettings: null, packaged: false, log() {}, resolveExecutable: () => ({ path: process.execPath, source: "env" }), folderSetup: () => ({ sources: ["project"], hooks: false, settings: { cleanupPeriodDays: 1 }, restrict: { deny: [], ask: [] }, allow: [], directories: [], skills: [], unlisted: false, notice: null }), loadSdk: async () => ({ query: (p) => { options = change(p.options); throw new Error("seen"); } }) });
    const configDir = fs.mkdtempSync(path.join(dir, "config-"));
    const start = async () => { const s = await runner.start({ accountId: A, sessionId: randomUUID(), cwd: dir, additionalDirectories: [], permissionMode: "default", model: "claude-opus-5-6", effort: null, allowRules: [], engineSession: { mode: "new", engineSessionId: randomUUID() }, auth: { mode: "anthropic_key", baseUrl: gateway.url, credential: { kind: "api_key", key: "sk-ant-test" }, configDir }, ...spec }); await s.send({ messageId: randomUUID(), blocks: [{ type: "text", text: "x" }] }); };
    await start().catch(() => {});
    assert.ok(options, "the engine was started");
    return options.settings.cleanupPeriodDays;
  };
  assert.equal(await seen(), 3650);
  assert.equal(await seen({ automation: { maxPermissionMode: "acceptEdits", allowPush: false } }), 3650);
  assert.equal(await seen({}, mod.titleEngineOptions), 3650);
  assert.equal(await seen({}, (o) => mod.wslQueryOptions({ ...o, env: {} }, {}, {})), 3650);
});

test("a transcript that is gone is said once, with a code of its own; also for a fork", async (t) => {
  const a = await app(t), id = await a.create();
  await say(a, id, "ALPHA");
  const from = a.events(id).findLast((e) => e.kind === "message.user").payload.messageId;
  const { sessionId: fork } = await a.run("session.fork", { sessionId: id, fromMessageId: from });
  await a.close();
  mod.removeEngineSession(a.configDir, engineOf(a, id));
  for (const s of [id, fork]) {
    const seq = a.events(s).at(-1).seq;
    await say(a, s, "BRAVO");
    await until("the end of the engine", () => a.events(s).some((e) => e.seq > seq && e.kind === "engine.exited"));
    const now = a.events(s).filter((e) => e.seq > seq), errors = now.filter((e) => e.kind === "error").map((e) => e.payload);
    assert.deepEqual(errors.map((e) => [e.code, e.retryable, e.scope]), [["CONVERSATION_RECORD_MISSING", false, "turn"]]);
    assert.equal(now.find((e) => e.kind === "turn.completed").payload.errorCode, "CONVERSATION_RECORD_MISSING");
    assert.equal(a.svc.getSession(A, s).lastErrorCode, "CONVERSATION_RECORD_MISSING");
  }
  assert.equal(mod.mapEngineError({ text: "API Error: 400 No conversation found with session ID: x" }).code, "TURN_FAILED", "words of a model server are not the engine's");
});

test("SSH: the older helper's failed turn and crash become the same code", () => {
  const link = { connected: true, hello: { features: [] }, register() {}, unregister() {} }, out = [];
  const session = new mod.RemoteSshSession({ o: { link, hostLabel: "h" }, sessions: new Set() }, { accountId: "a", sessionId: "s" }, { engineSession: { engineSessionId: "e" } }, null);
  session.phase = "live", session.events = { push: (e) => out.push(e) };
  const detail = `No conversation found with session ID: ${randomUUID()}`, turn = { kind: "turn.completed", payload: { stopReason: "error", errorCode: "TURN_FAILED" } };
  [{ kind: "error", payload: { code: "TURN_FAILED", detail, scope: "turn" } }, turn, { kind: "error", payload: { code: "ENGINE_CRASHED", detail: `Claude Code returned an error result: ${detail}`, scope: "engine" } }, turn].forEach((e, i) => session.onEvent(i + 1, e));
  assert.deepEqual(out.map((e) => e.payload.code ?? e.payload.errorCode), ["CONVERSATION_RECORD_MISSING", "CONVERSATION_RECORD_MISSING", "TURN_FAILED"]);
});

test("a deleted session takes its transcripts along, but not one a fork still starts from", async (t) => {
  const a = await app(t), id = await a.create(), other = await a.create();
  await say(a, id, "ALPHA");
  await say(a, other, "OTHER");
  const first = engineOf(a, id);
  await say(a, id, "/clear");
  await say(a, id, "BRAVO");
  const second = engineOf(a, id), from = a.events(id).findLast((e) => e.kind === "message.user").payload.messageId;
  put(path.join(a.configDir, "file-history", second, "f@v1")), put(path.join(a.configDir, "tasks", second, "1.json")), put(path.join(a.configDir, "projects", "elsewhere", second, "subagents", "agent.jsonl"));
  const { sessionId: fork } = await a.run("session.fork", { sessionId: id, fromMessageId: from });
  await a.close();
  await a.run("session.delete", { sessionId: id });
  assert.equal(kept(a.configDir, first).length > 0, true, "a session stays whole");
  assert.equal(kept(a.configDir, second).length, 4, "the fork has not started yet");
  assert.match(await say(a, fork, "CHARLIE"), /BRAVO/);
  const third = engineOf(a, fork);
  assert.equal(kept(a.configDir, third).some((f) => f.endsWith(".jsonl")), true);
  await a.run("session.delete", { sessionId: fork });
  assert.deepEqual([first, second, third].flatMap((e) => kept(a.configDir, e)), []);
  assert.equal(kept(a.configDir, engineOf(a, other)).length > 0, true, "the other conversation is untouched");
  assert.match(await say(a, other, "MORE"), /OTHER/);
});

const forkOf = async (a, id) => (await a.run("session.fork", { sessionId: id, fromMessageId: a.events(id).findLast((e) => e.kind === "assistant.message").payload.messageId })).sessionId;

test("a large tool result stays until the last fork is deleted, also when the session in between goes first", async (t) => {
  const own = await startEngineGateway({ reply: (prompt) => /BIG/.test(prompt) && !prompt.includes("<tool_result>") ? { name: "Bash", input: { command: "cat big.txt", description: "x" } } : null });
  t.after(() => own.close());
  const a = await engineApp(t, { mod, dir, gateway: own, wrap: (runner) => { runner.opts.gitBashPath = gitBash; return runner; } });
  put(path.join(a.cwd, "big.txt"), "line of text\n".repeat(20_000));
  const id = await a.create();
  await say(a, id, "BIG");
  const parent = engineOf(a, id), big = () => kept(a.configDir, parent).filter((f) => f.endsWith(".jsonl")).length && fs.readdirSync(a.configDir, { recursive: true }).map(String).filter((f) => f.includes(parent) && f.includes("tool-results") && f.endsWith(".txt")).length;
  assert.equal(big(), 1);
  const middle = await forkOf(a, id);
  await say(a, middle, "ONE");
  const last = await forkOf(a, middle), sibling = await forkOf(a, id);
  await say(a, last, "TWO");
  assert.equal(own.requests.at(-1).text.includes(parent), true, "the fork names the file of the first session");
  await a.close();
  const between = engineOf(a, middle), end = engineOf(a, last);
  await a.run("session.delete", { sessionId: sibling });
  await a.run("session.delete", { sessionId: middle });
  await a.run("session.delete", { sessionId: id });
  assert.equal(big(), 1);
  assert.equal(kept(a.configDir, between).length > 0, true);
  await a.run("session.delete", { sessionId: last });
  assert.deepEqual([parent, between, end].flatMap((e) => kept(a.configDir, e)), []);
  assert.equal(a.db.prepare("SELECT COUNT(*) AS n FROM workbench_deleted_sessions").get().n, 0);
});

test("a session in between that was deleted by an earlier version does not break the chain, whatever number of forks it has", async (t) => {
  const a = await app(t), store = new mod.SqliteWorkbenchStore(a.db), first = await a.create(), other = await a.create();
  await say(a, first, "ALPHA"), await say(a, other, "OTHER");
  const id = await forkOf(a, first);
  await say(a, id, "BRAVO");
  const middle = await forkOf(a, id);
  await say(a, middle, "CHARLIE");
  const one = await forkOf(a, middle), two = await forkOf(a, middle);
  await say(a, one, "DELTA"), await say(a, two, "ECHO");
  const further = await forkOf(a, one);
  await say(a, further, "FOXTROT");
  await a.close();
  const [oldest, parent, ofOne, ofTwo, ofFurther, ofOther] = [first, id, one, two, further, other].map((s) => engineOf(a, s)), there = () => [oldest, parent, ofOne, ofTwo, ofFurther].map((e) => kept(a.configDir, e).length > 0);
  // As it was done before: the records only.
  store.deleteSession(A, middle), a.svc.live.delete(middle);
  await a.run("session.delete", { sessionId: other });
  assert.deepEqual(kept(a.configDir, ofOther), [], "nothing goes on from this one");
  await a.run("session.delete", { sessionId: first });
  await a.run("session.delete", { sessionId: id });
  assert.deepEqual(there(), [true, true, true, true, true]);
  await a.run("session.delete", { sessionId: two });
  assert.deepEqual(there(), [true, true, true, false, true]);
  await a.run("session.delete", { sessionId: one });
  assert.deepEqual(there(), [true, true, true, false, true], "the fork of the fork is left");
  await a.run("session.delete", { sessionId: further });
  assert.deepEqual(there(), [false, false, false, false, false]);
  assert.deepEqual(store.deletedSessions(), []);
});

/** A conversation from the terminal in one session, forked; then deleted and continued again in another one. */
async function continuedTwice(t) {
  const a = await app(t), id = await a.create();
  await say(a, id, "ALPHA");
  const engine = engineOf(a, id), fork = await forkOf(a, id);
  await a.close();
  await a.run("session.delete", { sessionId: id });
  const again = await a.create();
  a.svc.updateRecord(a.svc.live.get(again), { engineSessionId: engine, engineVersion: "cli-import" });
  return { a, engine, fork, again };
}
test("an engine session that two sessions have stays while one of them is left", async (t) => {
  const { a, engine, fork, again } = await continuedTwice(t);
  await a.run("session.delete", { sessionId: fork });
  assert.match(await say(a, again, "BRAVO"), /ALPHA/);
  // It is also one that this session can go back to.
  await say(a, again, "/clear");
  await a.close();
  await a.run("session.delete", { sessionId: await a.create() });
  assert.equal(kept(a.configDir, engine).length > 0, true);
  await a.run("session.delete", { sessionId: again });
  assert.deepEqual(kept(a.configDir, engine), []);
});
test("an engine session that two sessions had stays while a fork of one of them is left", async (t) => {
  const { a, engine, fork, again } = await continuedTwice(t);
  await a.run("session.delete", { sessionId: again });
  assert.match(await say(a, fork, "BRAVO"), /ALPHA/);
  await a.close();
  await a.run("session.delete", { sessionId: fork });
  assert.deepEqual(kept(a.configDir, engine), []);
});

test("nothing is removed when the deleted session could not be noted", async (t) => {
  const a = await app(t), id = await a.create(), store = a.svc.store, note = store.noteDeletedSession;
  await say(a, id, "ALPHA");
  const parent = engineOf(a, id), middle = await forkOf(a, id), last = await forkOf(a, middle);
  await a.close();
  await a.run("session.delete", { sessionId: id });
  store.noteDeletedSession = () => { throw Object.assign(new Error("no"), { code: "SQLITE_FULL" }); };
  await a.run("session.delete", { sessionId: middle });
  store.noteDeletedSession = note;
  assert.equal(kept(a.configDir, parent).length > 0, true);
  await a.run("session.delete", { sessionId: await a.create() });
  assert.match(await say(a, last, "BRAVO"), /ALPHA/);
  await a.close();
  await a.run("session.delete", { sessionId: last });
  assert.deepEqual(kept(a.configDir, parent), []);
});

test("what a missing session had stays for the fork of its fork, also when another session had it too", async (t) => {
  const a = await app(t), store = new mod.SqliteWorkbenchStore(a.db), id = await a.create();
  await say(a, id, "ALPHA");
  const engine = engineOf(a, id), fork = await forkOf(a, id);
  await say(a, fork, "BRAVO");
  const last = await forkOf(a, fork);
  await say(a, last, "CHARLIE");
  await a.close();
  store.deleteSession(A, id), a.svc.live.delete(id);
  await a.run("session.delete", { sessionId: await a.create() });
  const again = await a.create();
  a.svc.updateRecord(a.svc.live.get(again), { engineSessionId: engine, engineVersion: "cli-import" });
  await a.run("session.delete", { sessionId: fork });
  await a.run("session.delete", { sessionId: again });
  assert.equal(kept(a.configDir, engine).length > 0, true);
  await a.run("session.delete", { sessionId: last });
  assert.deepEqual(kept(a.configDir, engine), []);
});

test("nothing is removed while a session is missing in the middle of a chain", async (t) => {
  const a = await app(t), store = a.svc.store, note = store.noteDeletedSession, first = await a.create();
  await say(a, first, "ALPHA");
  const engine = engineOf(a, first), second = await forkOf(a, first), third = await forkOf(a, second), last = await forkOf(a, third);
  await a.close();
  await a.run("session.delete", { sessionId: third });
  store.noteDeletedSession = () => { throw Object.assign(new Error("no"), { code: "SQLITE_FULL" }); };
  await a.run("session.delete", { sessionId: second });
  store.noteDeletedSession = note;
  await a.run("session.delete", { sessionId: first });
  assert.equal(kept(a.configDir, engine).length > 0, true);
  await a.run("session.delete", { sessionId: last });
  assert.deepEqual(kept(a.configDir, engine), []);
});

test("files that could not be removed go with the next deletion", async (t) => {
  const a = await app(t), id = await a.create(), other = await a.create(), auth = a.svc.auth, where = auth.configDirFor;
  await say(a, id, "ALPHA");
  await a.close();
  const engine = engineOf(a, id);
  auth.configDirFor = () => { throw Object.assign(new Error("no"), { code: "EBUSY" }); };
  await a.run("session.delete", { sessionId: id });
  assert.equal(kept(a.configDir, engine).length > 0, true);
  assert.equal(a.log.flat().includes("EBUSY"), true);
  auth.configDirFor = where;
  await a.run("session.delete", { sessionId: other });
  assert.deepEqual(kept(a.configDir, engine), []);
});

// A stand-in for wsl.exe: one distribution, whose shell is the one of this computer with a home folder made here.
const shell = process.platform === "win32" ? gitBash : "/bin/sh";
const posix = (p) => process.platform === "win32" ? p.replaceAll("\\", "/").replace(/^([A-Z]):/i, (_m, d) => `/${d.toLowerCase()}`) : p;
function distribution(root) {
  const home = path.join(root, "home"), file = put(path.join(root, "wsl.mjs"), `import { spawnSync } from "node:child_process";
const args = process.argv.slice(2);
if (args[0] === "--list") console.log("  NAME STATE VERSION\\n* Test Running 2");
else process.exit(spawnSync(${JSON.stringify(shell)}, args.slice(args.indexOf("--exec") + 2), { stdio: "inherit", env: { ...process.env, HOME: ${JSON.stringify(posix(home))} } }).status ?? 1);
`);
  fs.mkdirSync(home, { recursive: true });
  return { home, runner: mod.createWslRunner({ wslExecutable: { file: process.execPath, prefixArgs: [file] }, cacheDir: root }) };
}

test("WSL: the same files go inside the distribution, by the same rules", { skip: !shell && "no POSIX shell here" }, async () => {
  const root = fs.mkdtempSync(path.join(dir, "wsl-")), { home, runner } = distribution(root), id = randomUUID(), outside = path.join(root, "outside");
  const config = path.join(home, ".fluxgate", "claude-config", "fluxgate-a", "fluxgate"), link = (to, at) => { fs.mkdirSync(path.dirname(at), { recursive: true }); fs.symlinkSync(to, at, "junction"); };
  const files = () => [put(path.join(config, "projects", "-home-x y", `${id}.jsonl`)), put(path.join(config, "projects", "-home-x y", id, "tool-results", "a.txt")), put(path.join(config, "tasks", id, "1.json")), put(path.join(config, "session-env", id, "e.sh"))];
  const mine = files(), theirs = [put(path.join(config, "projects", "-home-x y", `${randomUUID()}.jsonl`)), put(path.join(outside, "p", `${id}.jsonl`)), put(path.join(outside, "h", id, "f")), put(path.join(outside, "deep", "keep"))];
  link(path.join(outside, "p"), path.join(config, "projects", "linked")), link(path.join(outside, "h"), path.join(config, "file-history")), link(path.join(outside, "deep"), path.join(config, "projects", "-home-x y", id, "deep"));
  const there = (list) => list.map((f) => fs.existsSync(f));
  await runner.removeEngineSessions(A, ["..", "*", `../${id}`, ""]);
  await runner.removeEngineSessions("fluxgate:b", [id]);
  assert.deepEqual(there(mine), [true, true, true, true]);
  await runner.removeEngineSessions(A, [id]);
  assert.deepEqual([there(mine), there(theirs)], [[false, false, false, false], [true, true, true, true]]);
  // A config folder that is a link to the user's own.
  const user = put(path.join(home, ".claude", "projects", "p", `${id}.jsonl`));
  link(path.join(home, ".claude"), path.join(home, ".fluxgate", "claude-config", "fluxgate-c", "fluxgate"));
  await runner.removeEngineSessions("fluxgate:c", [id]);
  assert.equal(fs.existsSync(user), true);
  assert.throws(() => mod.removeEngineSessionsScript([".claude"], [id])), assert.throws(() => mod.removeEngineSessionsScript([".fluxgate/../.claude"], [id]));
  assert.throws(() => mod.removedCount("FLUXGATE_READY\nFLUXGATE_REMOVED=1\n"), { hint: "engine_files_left" }, "one file could not be removed");
});

test("sessions in WSL and over SSH: files are asked for where they are, and noted until they are gone", async (t) => {
  const asked = [], hooks = { engineFilesElsewhere: async (row) => { asked.push(row); if (hooks.fails) throw Object.assign(new Error("no"), { hint: "ssh_not_connected" }); } };
  const a = await app(t, { hooks }), noted = () => a.db.prepare("SELECT COUNT(*) AS n FROM workbench_deleted_sessions").get().n;
  const make = async (kind, started = true) => { const id = await a.create(); a.db.prepare("UPDATE workbench_sessions SET runner_kind = ?, engine_version = ?, ssh_environment_id = ? WHERE id = ?").run(kind, started ? "1" : null, kind === "ssh" ? "env" : null, id); return [id, engineOf(a, id)]; };
  const [wsl, wslEngine] = await make("wsl"), [ssh, sshEngine] = await make("ssh"), [never] = await make("wsl", false);
  await a.run("session.delete", { sessionId: never });
  assert.deepEqual([asked.length, noted()], [0, 0], "a conversation that never started has no files");
  await a.run("session.delete", { sessionId: wsl });
  await until("the record of it", () => !noted());
  assert.deepEqual([asked[0].runnerKind, asked[0].ownerId, asked[0].engineIds], ["wsl", A, [wslEngine]]);
  hooks.fails = true;
  await a.run("session.delete", { sessionId: ssh });
  await until("the log", () => a.log.flat().includes("ssh_not_connected"));
  assert.deepEqual([asked[1].sshEnvironmentId, asked[1].engineIds, noted()], ["env", [sshEngine], 1]);
  hooks.fails = false;
  await a.run("session.delete", { sessionId: await a.create() });
  await until("the second try", () => !noted());
  assert.equal(asked.length, 3);
});

test("the engine host for SSH has the long period too, and a version that replaces the earlier one", () => {
  const host = fs.readFileSync("../remote-host/host.mjs", "utf8"), version = /HELPER_VERSION = "([\d.]+)"/;
  const settings = /\n {10}settings: \{\r?\n {12}env: engineEnvPins\(auth\),[\s\S]*?\n {10}\},/.exec(host)[0];
  assert.match(settings, /\n {12}cleanupPeriodDays: 3650,/);
  assert.equal(version.exec(host)[1], version.exec(fs.readFileSync("src/workbench/ssh/remote/protocol.ts", "utf8"))[1]);
  assert.notEqual(version.exec(host)[1], "1.2.5");
});

test("a side question that is closed while its engine starts leaves no copy, also when the app ends", async (t) => {
  const a = await app(t), id = await a.create();
  await say(a, id, "ALPHA");
  const store = new mod.SqliteWorkbenchStore(a.db), at = a.events(id).findLast((e) => e.kind === "assistant.message").payload.messageId;
  for (const end of ["close", "shutdown"]) for (const step of ["before", "after"]) {
    let reached, go;
    const waiting = new Promise((r) => { reached = r; }), gate = new Promise((r) => { go = r; }), inner = a.svc.runners["local-claude"], ran = [];
    const runner = { kind: inner.kind, capabilities: () => inner.capabilities(), start: async (spec) => {
      if (step === "before") reached(), await gate;
      const rs = await inner.start(spec), send = rs.send.bind(rs);
      // "/goal clear" is on its way: the engine writes the copy now.
      rs.send = async (m) => { ran.push(m.blocks[0].text); await send(m); reached(); };
      return rs;
    } };
    const side = mod.createSideQuestionService({ store, runners: { "local-claude": runner }, auth: a.svc.auth, defaultRunnerKind: "local-claude" });
    const { sideId } = await side.open(A, id, at, "q"), copy = side.sessions.get(sideId).runnerMeta.engineSessionId;
    const sent = side.send(A, sideId, "what?").then(() => null, (err) => err);
    await waiting;
    const ended = end === "close" ? side.close(A, sideId) : side.shutdown();
    if (step === "before") { assert.equal(await Promise.race([ended.then(() => "ended"), new Promise((r) => setTimeout(r, 100, "waits"))]), "waits"); go(); }
    await ended;
    assert.ok(await sent, "the question was not sent");
    assert.deepEqual(kept(a.configDir, copy), [], `${end} ${step}`);
    assert.deepEqual(ran, step === "before" ? [] : ["/goal clear"]);
  }
});

test("a side question of an SSH session is refused and leaves no note", async (t) => {
  const a = await app(t), id = await a.create();
  await say(a, id, "ALPHA");
  a.db.prepare("UPDATE workbench_sessions SET runner_kind = 'ssh', ssh_environment_id = 'env' WHERE id = ?").run(id);
  const store = new mod.SqliteWorkbenchStore(a.db), side = mod.createSideQuestionService({ store, runners: { ssh: { kind: "ssh", start: () => assert.fail("started") } }, auth: a.svc.auth, defaultRunnerKind: "local-claude", engineFilesElsewhere: () => assert.fail("asked for files") });
  const { sideId } = await side.open(A, id, a.events(id).findLast((e) => e.kind === "assistant.message").payload.messageId, "q");
  await assert.rejects(side.send(A, sideId, "what?"), { code: "CAPABILITY_UNAVAILABLE", hint: "side_unavailable" });
  await side.close(A, sideId);
  assert.deepEqual(store.deletedSessions(), []);
});

test("the copy a side question works on goes with it", async (t) => {
  const a = await app(t), id = await a.create();
  await say(a, id, "ALPHA");
  const store = new mod.SqliteWorkbenchStore(a.db), side = mod.createSideQuestionService({ store, runners: a.svc.runners, auth: a.svc.auth, defaultRunnerKind: "local-claude" });
  const at = a.events(id).findLast((e) => e.kind === "assistant.message").payload.messageId, { sideId } = await side.open(A, id, at, "q");
  const copy = side.sessions.get(sideId).runnerMeta.engineSessionId;
  await side.send(A, sideId, "what?");
  await until("its answer", () => side.sessions.get(sideId).state === "idle");
  assert.equal(kept(a.configDir, copy).length > 0, true);
  await side.close(A, sideId);
  assert.deepEqual(kept(a.configDir, copy), []);
  assert.equal(kept(a.configDir, engineOf(a, id)).length > 0, true);
});

test("an automation run leaves no transcript behind", async (t) => {
  const a = await app(t), auth = await a.svc.auth.resolve(), id = randomUUID();
  const run = await a.svc.runners["local-claude"].start({ accountId: A, sessionId: randomUUID(), cwd: a.cwd, additionalDirectories: [], permissionMode: "acceptEdits", model: "claude-opus-5-6", effort: null, allowRules: [], engineSession: { mode: "new", engineSessionId: id }, auth, automation: { maxPermissionMode: "acceptEdits", allowPush: false } });
  await run.send({ messageId: randomUUID(), blocks: [{ type: "text", text: "x" }] });
  for await (const e of run.events) if (e.kind === "turn.completed") break;
  assert.equal(kept(a.configDir, id).length > 0, true);
  await run.close();
  assert.deepEqual(kept(a.configDir, id), []);
});

test("removing an engine session follows no link and leaves the user's own folder alone", (t) => {
  const root = fs.mkdtempSync(path.join(dir, "links-")), config = path.join(root, "config"), outside = path.join(root, "outside"), id = randomUUID(), link = (to, at) => { fs.mkdirSync(path.dirname(at), { recursive: true }); fs.symlinkSync(to, at, "junction"); };
  const theirs = [put(path.join(outside, "p", `${id}.jsonl`)), put(path.join(outside, "history", id, "f")), put(path.join(outside, "deep", "keep.txt"))];
  const own = put(path.join(config, "projects", "mine", `${id}.jsonl`)), next = put(path.join(config, "projects", "mine", `${randomUUID()}.jsonl`));
  link(path.join(outside, "p"), path.join(config, "projects", "linked"));
  link(path.join(outside, "history"), path.join(config, "file-history"));
  link(path.join(outside, "deep"), path.join(config, "projects", "mine", id, "deep"));
  for (const bad of ["", "..", "*", `../${id}`]) mod.removeEngineSession(config, bad);
  assert.equal(fs.existsSync(own), true);
  mod.removeEngineSession(config, id);
  assert.deepEqual([own, path.join(config, "projects", "mine", id), next, ...theirs].map((f) => fs.existsSync(f)), [false, false, true, true, true, true]);
  mod.removeEngineSession(path.join(root, "nowhere"), id);
  // A home folder made for this test.
  const home = path.join(root, "home"), user = put(path.join(home, ".claude", "projects", "p", `${id}.jsonl`)), before = [process.env.USERPROFILE, process.env.HOME];
  t.after(() => { [process.env.USERPROFILE, process.env.HOME] = before; if (before[1] === undefined) delete process.env.HOME; if (before[0] === undefined) delete process.env.USERPROFILE; });
  process.env.USERPROFILE = process.env.HOME = home;
  assert.equal(os.homedir(), home);
  mod.removeEngineSession(path.join(home, ".claude"), id);
  assert.equal(fs.existsSync(user), true);
});

test("uploads go with their session unless a session that is left shows them; the same when a project is deleted", async (t) => {
  const a = await app(t), store = new mod.SqliteWorkbenchStore(a.db);
  const files = a.svc.attachments = new mod.WorkbenchAttachmentService({ storageDir: path.join(path.dirname(a.cwd), "attachments"), sessionBelongsToAccount: (account, id) => !!store.getSession(account, id) });
  const upload = async (session, name) => (await files.upload(A, { name, data: Buffer.from("iVBORw0KGgo=", "base64") }, session)).attachmentId, there = (id) => [files.filePath(A, id), files.metaPath(A, id)].map((f) => fs.existsSync(f)), yes = [true, true], no = [false, false];
  const id = await a.create(), other = await a.create();
  const [shared, own, unsent, loose, both, draft] = [await upload(id, "shared.png"), await upload(id, "own.png"), await upload(id, "unsent.png"), await upload(null, "loose.png"), await upload(null, "both.png"), await upload(null, "draft.png")];
  const send = (session, ...ids) => a.run("message.send", { sessionId: session, text: "look", attachmentIds: ids }).then(() => until("turn", () => !a.svc.live.get(session).busy));
  await send(id, shared, both);
  const from = a.events(id).findLast((e) => e.kind === "message.user").payload.messageId;
  const { sessionId: fork } = await a.run("session.fork", { sessionId: id, fromMessageId: from });
  await send(id, own, loose);
  await send(other, both);
  await a.run("session.delete", { sessionId: id });
  assert.deepEqual([shared, own, unsent, loose, both, draft].map(there), [yes, no, no, no, yes, yes]);
  assert.equal((await files.readImage(A, shared)).name, "shared.png", "the fork still shows it");
  await a.run("session.delete", { sessionId: fork });
  assert.deepEqual([shared, both].map(there), [no, yes], "the last session that showed it is gone");
  // The whole project.
  const engine = engineOf(a, other), theirs = await upload(other, "last.png");
  await a.close();
  new mod.OrchestratorStore(a.db), new mod.SchedulerStore(a.db);
  const settings = new mod.ProjectSettingsStore(a.db, { dataRoot: path.dirname(a.cwd) });
  new mod.ProjectOperations(settings, a.svc).erase(A, a.project);
  assert.equal(store.getSession(A, other), null);
  assert.deepEqual([both, theirs, draft].map(there), [no, no, yes]);
  assert.deepEqual(kept(a.configDir, engine), []);
});
