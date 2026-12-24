// Deny and ask rules hold in every engine, whatever they come from (Settings, an import, the project folder), however the
// engine starts (new session, restart, side question, deep review, automation, WSL, SSH) and whatever changes while it runs.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { generateKeyPairSync, randomBytes, randomUUID, sign } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
import { MOCK_KEYS, startMockGateway } from "../../../tools/mock-gateway/server.mjs";
import { buildBackend, cleanups, startBackend } from "./helpers/backend-process.mjs";

fs.mkdirSync("test/.generated", { recursive: true });
const dir = fs.mkdtempSync(path.resolve("test/.generated/restrictions-"));
let m;
test.before(async () => {
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/restrictions-entry.ts" });
  m = await import(pathToFileURL(file).href);
});
test.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }));

const put = (file, value) => { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, typeof value === "string" ? value : JSON.stringify(value)); return file; };
/** An SDK without an engine: keeps the permissions of the start and of every change. */
function stubSdk(apply = async () => {}) {
  const starts = [], changes = [];
  const query = ({ options }) => {
    let end;
    const ended = new Promise((r) => { end = r; });
    starts.push(options);
    return { async *[Symbol.asyncIterator]() { await ended; }, applyFlagSettings: async (s) => { changes.push(s.permissions); await apply(s); }, interrupt: async () => {}, close: end, return: async () => (end(), {}) };
  };
  return { starts, changes, sdk: { query } };
}
const spec = (cwd, more = {}) => ({ accountId: "local:t", sessionId: randomUUID(), cwd, additionalDirectories: [], permissionMode: "default", model: "claude-sonnet-5", effort: null, allowRules: [], engineSession: { mode: "new", engineSessionId: randomUUID() }, auth: { mode: "api_key", baseUrl: "http://127.0.0.1:9", credential: { kind: "api_key", key: "k" }, configDir: path.join(dir, "engine") }, ...more });
const runnerOf = (Runner, stub, more = {}) => new Runner({ loadSdk: async () => stub.sdk, resolveExecutable: () => ({ path: process.execPath }), managedSettings: null, stopGuard: false, baseEnv: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot }, ownsEndpoint: () => true, closeGraceMs: 50, log: () => {}, ...more });

test("one list from all sources; no start without a project; live changes reach every engine", async () => {
  const user = { askRules: ["Bash(a:*)"], denyRules: ["Read(x)"] }, imported = { askRules: [], denyRules: ["Read(x)", "Read(y)"] };
  const r = new m.EngineRestrictions([() => user, () => imported]), started = [], closed = [];
  const runner = (session = {}) => r.guard({ kind: "k", capabilities: () => ({}), start: async (s) => (started.push(s), { given: null, async setRestrictiveRules(v) { this.given = v; }, async close() { closed.push(s.sessionId); }, ...session }) });
  await assert.rejects(runner().start({ accountId: "a", sessionId: "1" }), /project/);
  const one = await runner().start({ accountId: "a", sessionId: "1", projectId: null, denyRules: [] });
  assert.deepEqual([started[0].denyRules, started[0].askRules, "projectId" in started[0]], [["Read(x)", "Read(y)"], ["Bash(a:*)"], false]);
  await runner({ setRestrictiveRules: async () => { throw new Error("no"); } }).start({ accountId: "a", sessionId: "2", projectId: null });
  const other = await runner().start({ accountId: "b", sessionId: "3", projectId: null });
  user.denyRules = ["Read(z)"];
  await r.apply("a");
  assert.deepEqual(one.given, { ask: ["Bash(a:*)"], deny: ["Read(z)", "Read(x)", "Read(y)"] });
  assert.equal(other.given, null);
  assert.deepEqual(closed, ["2"], "an engine that cannot take the rules ends");
  // Added while the engine was starting.
  const late = await r.guard({ kind: "k", capabilities: () => ({}), start: async () => { user.denyRules = ["Read(late)"]; return { async setRestrictiveRules(v) { this.given = v; }, async close() {} }; } }).start({ accountId: "a", sessionId: "4", projectId: null });
  assert.ok(late.given.deny.includes("Read(late)"));
  // A source that cannot be read stops the start.
  const broken = new m.EngineRestrictions([() => { throw new Error("unreadable"); }]);
  await assert.rejects(broken.guard({ kind: "k", start: async () => assert.fail("started") }).start({ accountId: "a", sessionId: "5", projectId: null }), /unreadable/);
});

test("a running engine keeps all restrictions and the trusted project's folders through every change", async () => {
  const cwd = path.join(dir, "live"), shared = path.join(dir, "shared"), more = path.join(dir, "more");
  for (const d of [cwd, shared, more]) fs.mkdirSync(d, { recursive: true });
  let hold = null;
  const stub = stubSdk(() => hold);
  const folder = { sources: ["project"], restrict: { deny: ["Read(folder)"], ask: [] }, allow: ["Bash(f:*)"], directories: [shared], hooks: false, settings: {}, notice: null };
  const s = await runnerOf(m.LocalClaudeRunner, stub, { folderSetup: () => folder }).start(spec(cwd, { denyRules: ["Read(user)"], askRules: ["Bash(ask:*)"] }));
  try {
    assert.deepEqual(stub.starts[0].settings.permissions.additionalDirectories, [shared]);
    await s.addDirectories([more]);
    assert.deepEqual(stub.changes.at(-1).additionalDirectories, [more, shared]);
    assert.deepEqual(s.spec.additionalDirectories, [more], "they do not become folders of the session");
    await s.addDirectories([]);
    assert.deepEqual(stub.changes.at(-1).additionalDirectories, [shared]);
    // Three changes at once: the last one sent holds all of them.
    let release;
    hold = new Promise((r) => { release = r; });
    const all = [s.setRestrictiveRules({ ask: [], deny: ["Read(user)", "Read(new)"] }), s.addDirectories([more]), s.addApprovalRules(["Bash(ok:*)"])];
    release();
    await Promise.all(all);
    const last = stub.changes.at(-1);
    assert.deepEqual([last.deny, last.ask, last.allow, last.additionalDirectories, last.blockWritesOutsideWorkingDirectories], [["Read(folder)", "Read(user)", "Read(new)"], [], ["Bash(f:*)", "Bash(ok:*)"], [more, shared], true]);
    // A change the engine refuses is undone; the rules stay in the next one.
    hold = Promise.reject(new Error("refused"));
    await assert.rejects(s.addDirectories([]), /refused/);
    hold = null;
    await s.addApprovalRules(["Bash(b:*)"]);
    assert.deepEqual([stub.changes.at(-1).additionalDirectories, stub.changes.at(-1).deny], [[more, shared], last.deny]);
  } finally { await s.close(); }
});

test("the folder's own deny rules hold in automation, without project memory, and when its setup cannot be read", async () => {
  const cwd = path.join(dir, "auto"), svc = new m.FolderSetupService({ db: new DatabaseSync(":memory:"), home: path.join(dir, "home") });
  put(path.join(cwd, ".claude", "settings.json"), { permissions: { allow: ["Bash(x:*)"], deny: ["Read(./s.txt)", "Read(/t.txt)"] } });
  const view = await svc.view("local:t", { cwd });
  await svc.decide("local:t", { cwd }, { fingerprint: view.fingerprint, trust: true });
  const folderSetup = (s, opts) => svc.forEngine(s.accountId, { cwd: s.cwd }, opts), deny = m.restrictionsOnly(cwd).restrict.deny;
  assert.equal(deny.length, 2);
  for (const [what, more, opts] of [["automation", { automation: { maxPermissionMode: "acceptEdits" } }, { folderSetup }], ["no memory", { projectMemory: { claudeMd: false, localMd: false } }, { folderSetup }], ["unreadable", {}, { folderSetup: async () => { throw new Error("x"); } }]]) {
    const stub = stubSdk(), s = await runnerOf(m.LocalClaudeRunner, stub, opts).start(spec(cwd, more));
    await s.close();
    const { permissions } = stub.starts[0].settings;
    assert.deepEqual([permissions.deny, permissions.allow], [deny, undefined], what);
  }
});

test("WSL: the start and a live change carry the rules, the folder's own with its Linux path", async () => {
  const cwd = path.join(dir, "wsl"), linux = `/mnt/${cwd[0].toLowerCase()}${cwd.slice(2).replace(/\\/g, "/")}`, stub = stubSdk();
  put(path.join(cwd, ".claude", "settings.json"), { permissions: { deny: ["Read(/s.txt)"], allow: ["Bash(x:*)"] } });
  const prepared = { enginePath: "/home/u/.fluxgate/claude", facts: { home: "/home/u", network: { mode: "mirrored", hostIp: null } } };
  const runner = new m.WslClaudeRunner({ distro: { name: "D" }, host: {}, preparer: { ensure: async () => prepared, prepareConfigDir: async () => [] }, loadSdk: async () => stub.sdk, baseEnv: {}, local: { managedSettings: null, ownsEndpoint: () => true }, killAfterMs: 1, killGraceMs: 1, closeGraceMs: 10 });
  const s = await runner.start(spec(linux, { denyRules: ["Read(user)"], askRules: ["Bash(a:*)"] })), own = `Read(/${linux}/s.txt)`;
  assert.deepEqual([stub.starts[0].settings.permissions.deny, stub.starts[0].settings.permissions.ask, stub.starts[0].settings.permissions.allow], [[own, "Read(user)"], ["Bash(a:*)"], undefined]);
  await s.setRestrictiveRules({ ask: [], deny: ["Read(new)"] });
  assert.deepEqual([stub.changes.at(-1).deny, stub.changes.at(-1).ask], [[own, "Read(new)"], []]);
  await s.inner.close();
}, { skip: process.platform !== "win32" });

test("SSH: the engine host applies the rules, and an older one is refused", async () => {
  const source = fs.readFileSync("../remote-host/host.mjs", "utf8"), entry = "if (isEntry || true) {";
  assert.ok(source.includes(entry));
  const file = put(path.join(dir, "host-lib.mjs"), `${source.replace(entry, "if (false) {")}\ninit_local_claude();\nexport { LocalClaudeRunner, HELPER_FEATURES, HELPER_VERSION };\n`);
  const host = await import(pathToFileURL(file).href), cwd = path.join(dir, "ssh"), stub = stubSdk();
  put(path.join(cwd, ".claude", "settings.json"), { permissions: { deny: ["Read(./s.txt)", "Read(/t.txt)"], ask: ["Bash(f:*)"], allow: ["Bash(x:*)"] } });
  const own = m.restrictionsOnly(cwd).restrict;
  const s = await runnerOf(host.LocalClaudeRunner, stub).start(spec(cwd, { denyRules: ["Read(user)"], askRules: ["Bash(a:*)"], goal: { condition: "tests pass", iterations: 1, lastReason: null } }));
  assert.equal(s.engine.mapper.goal?.condition, "tests pass", "and knows the open goal of the conversation");
  const at = stub.starts[0].settings.permissions;
  assert.deepEqual([at.deny, at.ask, at.allow], [[...own.deny, "Read(user)"], ["Bash(f:*)", "Bash(a:*)"], undefined]);
  await s.addDirectories([dir]);
  assert.deepEqual(stub.changes.at(-1).deny, at.deny);
  await s.setRestrictiveRules({ ask: [], deny: ["Read(new)"] });
  assert.deepEqual([stub.changes.at(-1).deny, stub.changes.at(-1).ask], [[...own.deny, "Read(new)"], ["Bash(f:*)"]]);
  await s.close();
  assert.match(source, /case "setRestrictiveRules":\s+return r\(await this\.hosted\(req\.session\)\.rs\.setRestrictiveRules\(a\[0\]\)\)/);

  const rules = { denyRules: ["Read(x)"] };
  assert.throws(() => m.assertHelperAppliesRules(rules, { helper: "1.2.4", features: ["tool_policy_2"] }, "h"), { hint: "ssh_helper_rules" });
  m.assertHelperAppliesRules({}, { features: [] }, "h");
  m.assertHelperAppliesRules(rules, { features: host.HELPER_FEATURES }, "h");
  // The app's side of a running remote engine: sent when it can be, else the caller restarts the engine with them.
  const calls = [], link = { connected: true, hello: { features: host.HELPER_FEATURES }, register() {}, unregister() {}, call: async (...a) => calls.push(a) };
  const session = new m.RemoteSshSession({ o: { link, hostLabel: "h" }, sessions: new Set() }, { accountId: "a", sessionId: "s" }, { engineSession: { engineSessionId: "e" } }, null);
  session.phase = "live";
  await session.setRestrictiveRules({ ask: [], deny: ["Read(x)"] });
  assert.deepEqual(calls, [["setRestrictiveRules", "e", [{ ask: [], deny: ["Read(x)"] }]]]);
  link.connected = false;
  await assert.rejects(session.setRestrictiveRules({ ask: [], deny: ["Read(y)"] }), { hint: "ssh_helper_rules" });
  assert.deepEqual(session.spec.denyRules, ["Read(y)"], "the next start of the engine has them");
});

test("SSH: rules added while the connection is down reach the engine before the next message", async () => {
  const make = (features, fail = false) => {
    const calls = [], notes = [], call = async (op) => { calls.push(op); if (op === "attach") return { attached: true, nonce: "n", cursor: 0, turnRunning: false, pending: [] }; if (op === "setRestrictiveRules" && fail) throw new Error("no"); if (op === "start") return { nonce: "n2" }; return {}; };
    const link = { connected: false, hello: { features }, reconnect: { retryNow() {} }, register() {}, unregister() {}, call };
    const session = new m.RemoteSshSession({ o: { link, hostLabel: "h", mapSpec: (x) => x, log: (t) => notes.push(t) }, sessions: new Set() }, { accountId: "a", sessionId: "s", auth: { mode: "api_key" } }, { engineSession: { engineSessionId: "e" } }, null);
    session.phase = "down";
    return { calls, link, session };
  };
  const up = async ({ link, session }) => { link.connected = true; await session.onLinkUp({ sessions: [] }); for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 5)); };
  const msg = { messageId: randomUUID(), blocks: [] }, rules = { ask: [], deny: ["Read(x)"] };
  const a = make(["restrictive_rules"]);
  await a.session.setRestrictiveRules(rules);
  await a.session.send(msg);
  await up(a);
  assert.deepEqual(a.calls, ["attach", "setRestrictiveRules", "send"]);
  // During a turn the caller is told that they do not hold yet.
  const b = make(["restrictive_rules"]);
  b.session.turnRunning = true;
  await assert.rejects(b.session.setRestrictiveRules(rules), { hint: "ssh_helper_rules" });
  await b.session.send(msg);
  await up(b);
  assert.deepEqual(b.calls, ["attach", "setRestrictiveRules", "send"]);
  // An engine that refuses them is replaced first.
  const c = make(["restrictive_rules"], true);
  await c.session.setRestrictiveRules(rules);
  await c.session.send(msg);
  await up(c);
  assert.deepEqual(c.calls, ["attach", "setRestrictiveRules", "close", "start", "send"]);
  // Nothing changed: nothing is sent, and an old engine host goes on.
  const d = make([]);
  await d.session.send(msg);
  await up(d);
  assert.deepEqual(d.calls, ["attach", "send"]);
});

test("a review does not answer for the user where a rule asks", async () => {
  const request = { kind: "tool", toolName: "Read", input: { file_path: path.join(dir, "a.txt") }, risk: "normal" };
  const ctx = { spec: spec(dir), guard: async () => null, options: {} };
  assert.equal((await m.decideSubagentPermission(request, ctx)).decision, "allow");
  assert.equal((await m.decideSubagentPermission({ ...request, askRule: "Read(a.txt)" }, ctx)).decision, "deny");
});

test("the app: rules from Settings, an import and the folder, in sessions, side questions and reviews", { timeout: 280_000 }, async (t) => {
  const defer = cleanups(t), gw = await startMockGateway(), file = path.join(dir, "backend.mjs"), dataDir = path.join(dir, "data"), home = path.join(dir, "userhome"), cwd = path.join(dir, "project"), config = path.join(dir, "config");
  defer(() => gw.close());
  for (const d of [dataDir, home, cwd]) fs.mkdirSync(d);
  const FILES = ["user", "import", "folder", "later"];
  for (const name of FILES) put(path.join(cwd, `${name}.txt`), `CONTENT-${name}`);
  put(path.join(cwd, "open.txt"), "CONTENT-open");
  put(path.join(cwd, ".claude", "settings.json"), { permissions: { deny: ["Read(./folder.txt)"] } });
  put(path.join(config, "settings.json"), { permissions: { deny: ["Read(**/import.txt)"], ask: ["PowerShell(git status:*)"] } });
  const git = (...a) => execFileSync("git", ["-C", cwd, "-c", "user.name=t", "-c", "user.email=t@example.invalid", ...a], { stdio: "pipe", windowsHide: true });
  git("init", "-q"); git("add", "."); git("commit", "-qm", "x");
  fs.appendFileSync(path.join(cwd, "open.txt"), "\nchanged\n");
  await buildBackend(file);
  const kp = generateKeyPairSync("ed25519"), secretKey = randomBytes(32).toString("hex"), clientId = randomUUID();
  const env = { FLUXGATE_WORKBENCH_FOLDER_PUBLIC_KEY: kp.publicKey.export({ type: "spki", format: "pem" }), FLUXGATE_WORKBENCH_ALLOW_RAW_PATHS: "1", FLUXGATE_STUDIO_PACKAGED: "0", FLUXGATE_WORKBENCH_RUNTIME_STATE: "verified", USERPROFILE: home, HOME: home, APPDATA: path.join(home, "r"), LOCALAPPDATA: path.join(home, "l"), CLAUDE_CONFIG_DIR: path.join(home, ".claude") };
  let run;
  const start = async () => { run = await startBackend({ file, dataDir, site: gw.base, secretKey, env }); };
  defer(() => run.stop());
  const handle = (accountId, rootPath) => {
    const st = fs.statSync(rootPath, { bigint: true }), now = Date.now();
    const p = Buffer.from(JSON.stringify({ v: 1, purpose: "workbench.project.create", accountId, rootPath, dev: String(st.dev), ino: String(st.ino), nonce: randomBytes(32).toString("base64url"), issuedAt: now - 1000, expiresAt: now + 300000 })).toString("base64url");
    return `${p}.${sign(null, Buffer.from(p), kp.privateKey).toString("base64url")}`;
  };
  const command = async (body) => {
    const r = await (await run.fetch("/workbench/commands", { method: "POST", body: JSON.stringify({ ...body, v: 1, commandId: randomUUID(), clientId, clientKind: "desktop" }) })).json();
    assert.ok(r.ok, JSON.stringify(r).slice(0, 500));
    return r.data;
  };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const mode = (messages) => fetch(`${gw.base}/__mock/mode?messages=${encodeURIComponent(messages)}`);
  /** What `ask` makes the model read: the files, and what it was told about each. */
  const reads = async (names, ask) => {
    const from = gw.requests.length;
    await mode(`tools ${JSON.stringify(names.map((n) => ["Read", { file_path: path.join(cwd, `${n}.txt`) }]))}`);
    await ask();
    let told = [];
    for (let i = 0; i < 160 && told.length < names.length; i++) { await sleep(250); told = gw.requests.slice(from).filter((r) => r.told?.includes("tool_result")).map((r) => r.told); }
    await sleep(500);
    await mode("ok");
    return told.join("\n");
  };
  const check = (what, told, names) => {
    assert.ok(told.includes("CONTENT-open"), `${what}: other files can be read: ${told.slice(0, 1500)}`);
    for (const n of names) assert.ok(!told.includes(`CONTENT-${n}`), `${what}: ${n}.txt was read`);
    assert.equal(told.match(/denied by your permission settings/g)?.length, names.length, `${what}: ${told.slice(0, 1500)}`);
  };
  const first = ["user", "import", "folder"], say = (sessionId, text = "read") => () => command({ type: "message.send", sessionId, text });
  const deny = (rule) => command({ type: "approval.add", rule, behavior: "deny", projectId: null });

  await start();
  await run.api("POST", "/integration/connect", { key: MOCK_KEYS.A });
  await deny("Read(**/user.txt)");
  const db = new DatabaseSync(path.join(dataDir, "studio.sqlite3"), { readOnly: true }), account = db.prepare("SELECT account_id a FROM workbench_permission_rules").get().a;
  db.close();
  const projectId = (await command({ type: "project.create", folderHandle: handle(account, cwd) })).projectId;
  await command({ type: "skill.import", request: { folderHandle: handle(account, config), scope: "user", permissions: { allow: [], deny: ["Read(**/import.txt)"], ask: ["PowerShell(git status:*)"] } } });
  const id = (await command({ type: "session.create", projectId, permissionMode: "default" })).sessionId;
  check("new session", await reads([...first, "open"], say(id)), first);
  const side = await (async () => { let sideId; const told = await reads([...first, "open"], async () => { sideId = (await command({ type: "side.ask", sessionId: id, text: "read" })).sideId; }); check("side question", told, first); return sideId; })();

  await deny("Read(**/later.txt)");
  check("a rule added later leaves the others", await reads([...FILES, "open"], say(id, "again")), FILES);
  check("and reaches an open side question", await reads([...FILES, "open"], () => command({ type: "side.ask", sessionId: id, sideId: side, text: "again" })), FILES);
  await command({ type: "session.restart_engine", sessionId: id });
  check("engine restarted", await reads([...FILES, "open"], say(id, "after the engine")), FILES);
  await run.stop();
  await start();
  check("app restarted", await reads([...FILES, "open"], say(id, "after the app")), FILES);

  // Three reviewers share the model's calls; each of these is refused to whoever makes it.
  const review = await reads([...FILES, "open"], () => command({ type: "deep_review.start", sessionId: id, confirmed: true }));
  check("deep review", review, FILES);
});
