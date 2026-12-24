// MCP servers as the official app has them: sign-in, changes without a restart, forms, resources, prompts and rules of
// one tool. The real engine runs against servers on 127.0.0.1 (tools/mock-mcp).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { createRequire } from "node:module";
import Database from "better-sqlite3";
import { ENGINE, KEY, bundle, gitBash, model, scratch } from "./helpers/engine-rig.mjs";
import { startOAuthMcp } from "../../../tools/mock-mcp/oauth-server.mjs";

const A = "local:rig", STDIO = path.resolve("../../tools/mock-mcp/stdio.mjs"), sdkFile = createRequire(import.meta.url).resolve("@anthropic-ai/claude-agent-sdk");
const s = scratch("mcp-live"), lib = await bundle(s.root, "test/mcp-live-entry.ts"), open = [];
test.after(async () => {
  for (const close of open.reverse()) await close();
  s.clean();
});
const until = async (what, check, ms = 20000) => {
  for (const end = Date.now() + ms; ; await new Promise((r) => setTimeout(r, 25))) {
    const value = await check();
    if (value) return value;
    if (Date.now() > end) assert.fail(`timed out waiting: ${typeof what === "function" ? what() : what}`);
  }
};
/** A workbench with the real engine. `script` holds the tool calls the "model" makes, one for each request. */
async function workbench(script = []) {
  const home = s.at("home"), dir = s.at(randomUUID()), folder = path.join(dir, "project"), logs = [], raw = [];
  fs.mkdirSync(home, { recursive: true });
  fs.mkdirSync(folder, { recursive: true });
  const srv = await model(script), db = new Database(path.join(dir, "app.db"));
  const base = { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, ComSpec: process.env.ComSpec, TEMP: s.root, TMP: s.root, USERPROFILE: home, HOME: home };
  lib.initWorkbenchSchema(db);
  const log = (line) => logs.push(line), store = new lib.SqliteWorkbenchStore(db);
  let service;
  const mcp = lib.createMcpService({ db, dataDir: path.join(dir, "mcp"), secretKey: () => Buffer.alloc(32, 7), projectRoot: (_a, id) => service.getProject(A, id).rootPath, baseEnv: base, log });
  const userMcp = lib.mcpRunnerOption(mcp, { projectOf: (_a, id) => service.getSession(A, id).projectId, log });
  const local = new lib.LocalClaudeRunner({ loadSdk: () => import(pathToFileURL(sdkFile).href), resolveExecutable: () => ENGINE, baseEnv: base, gitBashPath: gitBash, shellPrefixDir: s.at("bin"), ownsEndpoint: (url) => url.startsWith(srv.base), log, mcpServers: userMcp });
  // The settings layer stands between the service and the runner in the app, too.
  const runner = lib.wrapRunner(local, { engineOptions: () => ({ disallowedTools: [], outputStyle: null }), observe: () => ({ onEvent() {}, onEnd() {}, onUserMessage() {}, onPermissionAnswer() {} }), log });
  service = new lib.SessionService({
    store, runners: { "local-claude": runner }, defaultRunnerKind: "local-claude", strictEvents: true, logger: { info() {}, warn: (...a) => logs.push(a.join(" ")), error: (...a) => logs.push(a.join(" ")) },
    hooks: { domainCommands: lib.createDomainCommandHandler({ mcp: () => mcp }), approvals: { add: (accountId, cmd) => rules.add(accountId, cmd) }, mcpStatus: (r, servers) => mcp.noteStatus(A, r.projectId, servers), mcpResources: (r, text) => mcp.readMentions(A, r.projectId, text) },
    auth: { resolve: async () => ({ mode: "api_key", baseUrl: srv.base, credential: { kind: "api_key", key: KEY }, configDir: path.join(dir, "engine") }), defaultAuthMode: async () => "workbench_key" }
  });
  const rules = new lib.ApprovalRulesService({ store: { ...["getProject", "listProjects", "listApprovalRules", "addApprovalRule"].reduce((o, k) => ({ ...o, [k]: store[k].bind(store) }), {}), restrictiveRules: () => store.restrictiveRules }, applyRules: (ctx) => service.applyUserRule(ctx), logger: { warn: (...a) => logs.push(a.join(" ")) } });
  mcp.onChange = (accountId, reason) => service.syncMcpServers(accountId, reason);
  service.subscribeAll?.((e) => raw.push(e));
  open.push(async () => { await service.shutdown?.(); srv.close(); db.close(); });
  let n = 0;
  const send = (type, fields = {}) => service.dispatch(A, { v: 1, type, commandId: randomUUID(), clientId: `t${++n}`, clientKind: "desktop", ...fields });
  const command = async (type, fields) => { const r = await send(type, fields); assert.ok(r.ok, JSON.stringify(r.error)); return r.data; };
  const projectId = (await command("project.create", { rootPath: folder })).projectId, id = (await command("session.create", { projectId, model: "claude-sonnet-4-5" })).sessionId;
  const events = (...kinds) => store.listEvents(A, id, { limit: 20000, kinds });
  const live = () => service.live.get(id);
  const idle = () => until("the turn ends", () => !service.getSession(A, id).live.busy && !live().mcpSync);
  const say = async (text, answer) => {
    const before = events("turn.completed").length;
    await command("message.send", { sessionId: id, text });
    if (answer) {
      const asked = await until(() => `a question after "${text}": ${JSON.stringify(events().slice(-4)).slice(0, 2500)} ${logs.slice(-5)}`, () => live().pending.size && [...live().pending][0]);
      await answer({ requestId: asked[0], ...asked[1] });
    }
    await until(() => `a finished turn after "${text}": ${JSON.stringify(events().slice(-6)).slice(0, 1500)}`, () => events("turn.completed").length > before);
    await idle();
  };
  const respond = (requestId, fields) => send("permission.respond", { sessionId: id, requestId, ...fields.decision === "allow" ? { scope: "once" } : {}, ...fields });
  const status = async (name) => (await live().runner.mcpStatus())?.find((x) => x.name === name)?.status;
  const settled = (name, wanted) => until(`${name} is ${wanted}`, async () => (await status(name)) === wanted);
  const results = () => events("tool.result").map((e) => JSON.stringify(e.payload));
  const last = () => JSON.parse(srv.bodies.at(-1));
  const pid = () => live().runner.diagnostics().pid;
  return { live, dir, db, srv, mcp, service, folder, projectId, id, command, send, events, say, respond, status, settled, results, last, pid, logs, raw, script };
}
const stdio = (log, name = "std") => ({ name, transport: "stdio", command: process.execPath, args: [STDIO], env: log ? [{ key: "MOCK_MCP_LOG", value: log, secret: false }] : [] });
const toolNames = (body) => body.tools.map((t) => t.name);
/** What the user does in the browser: opens the address and follows it back. */
const browse = (url) => fetch(url, { redirect: "follow" });
const text = (e) => JSON.stringify(e);

test("sign-in: a tool is called, an ended token is renewed, a revoked one asks to sign in again", async () => {
  const o = await startOAuthMcp();
  open.push(o.close);
  const w = await workbench();
  const { server } = await w.command("mcp.add", { server: { name: "oa", transport: "http", url: o.url } });
  const tested = await w.command("mcp.test", { serverId: server.id });
  assert.deepEqual([tested.server.state, tested.server.auth.state], ["failed", "required"]);
  await w.say("hi");
  assert.equal(await w.status("oa"), "needs-auth");
  const pid = w.pid();

  const { authorizeUrl } = await w.command("mcp.oauth_start", { serverId: server.id });
  const q = new URL(authorizeUrl).searchParams;
  assert.deepEqual([q.get("code_challenge_method"), q.get("resource"), /^http:\/\/127\.0\.0\.1:\d+\/callback$/.test(q.get("redirect_uri"))], ["S256", o.url, true]);
  assert.equal(w.mcp.get(A, server.id).auth.state, "signing_in");
  // Another page that calls the address without our state neither ends nor completes the sign-in.
  assert.equal((await fetch(`${q.get("redirect_uri")}?code=x&state=guess`)).status, 400);
  assert.equal(w.mcp.get(A, server.id).auth.state, "signing_in");
  const page = await browse(authorizeUrl);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Signed in/);
  await until("signed in", () => w.mcp.get(A, server.id).auth.state === "signed_in");
  await w.settled("oa", "connected");
  await until("tested", () => w.mcp.get(A, server.id).state === "connected");

  w.script.push(...Array(w.srv.bodies.length).fill(null), ["mcp__oa__echo", { text: "one" }]);
  const call = async (word) => {
    w.script.length = w.srv.bodies.length;
    w.script.push(["mcp__oa__echo", { text: word }]);
    await w.say(word, ({ requestId }) => w.respond(requestId, { decision: "allow" }));
    return w.results().at(-1);
  };
  assert.match(await call("one"), /MARK_ECHO one/);
  o.expire();
  assert.doesNotMatch(await call("two"), /MARK_ECHO two/); // Refused in the middle of the turn ...
  await w.settled("oa", "connected"); // ... and renewed by the time it is over.
  assert.equal(o.count.refreshed, 1);
  assert.match(await call("three"), /MARK_ECHO three/);
  assert.equal(o.count.reused, 0);

  o.revoke();
  await call("four");
  await until("asks again", () => w.mcp.get(A, server.id).auth.state === "required");
  assert.equal(w.pid(), pid, "one engine throughout");

  await browse((await w.command("mcp.oauth_start", { serverId: server.id })).authorizeUrl);
  await w.settled("oa", "connected");
  await w.command("mcp.oauth_sign_out", { serverId: server.id });
  await until("told the server", () => o.count.revoked >= 2);
  await w.settled("oa", "needs-auth");

  // No token or client answer anywhere: files (database, engine folder, transcripts), logs, events.
  w.db.pragma("wal_checkpoint(TRUNCATE)");
  assert.ok(o.issued.length >= 6);
  const files = fs.readdirSync(w.dir, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => path.join(f.parentPath, f.name));
  assert.ok(files.length > 3);
  for (const f of files) assert.ok(!/[ar]t-CANARY-/.test(fs.readFileSync(f, "latin1")), `a token in ${f}`);
  for (const [what, value] of Object.entries({ logs: w.logs, events: w.raw, view: w.mcp.list(A), serverLog: w.mcp.logs(A, server.id) })) assert.ok(!/[ar]t-CANARY-/.test(text(value)), `a token in ${what}`);
});

test("sign-in: what does not fit is refused, and says why", async () => {
  const o = await startOAuthMcp(), w = await workbench();
  open.push(o.close);
  const { server } = await w.command("mcp.add", { server: { name: "oa", transport: "http", url: o.url } }), serverId = server.id;
  const start = async (fields = {}) => { const r = await w.send("mcp.oauth_start", { serverId, ...fields }); return r; };
  const auth = () => w.mcp.get(A, serverId).auth;
  for (const [set, hint] of [[{ pkce: "plain" }, "pkce_unsupported"], [{ resource: "https://other.example/mcp" }, "resource_mismatch"], [{ registration: "0" }, "client_id_required"]]) {
    Object.assign(o.set, set);
    assert.equal((await start()).error?.hint, `mcp_oauth_${hint}`);
    assert.equal(auth().error, hint);
    for (const key of Object.keys(set)) delete o.set[key];
  }
  // A typed client id needs no registration, and is offered again next time.
  o.set.registration = "0";
  await browse((await start({ oauthClientId: "typed-client" })).data.authorizeUrl);
  await until("signed in", () => auth().state === "signed_in");
  assert.equal(auth().clientId, "typed-client");
  assert.equal(o.count.registered, 0);
  await w.command("mcp.oauth_sign_out", { serverId });
  assert.equal(auth().clientId, "typed-client");
  delete o.set.registration;

  o.set.deny = "1";
  await browse((await start({ oauthClientId: null })).data.authorizeUrl);
  await until("denied", () => auth().error === "denied");
  delete o.set.deny;
  // An answer that names another issuer is not used, and no code goes to anybody.
  const before = o.count.exchanged;
  o.set.iss = "https://other.example";
  await browse((await start()).data.authorizeUrl);
  await until("wrong issuer", () => auth().error === "failed");
  assert.equal(o.count.exchanged, before);
  delete o.set.iss;
  // Cancelled: the address no longer listens.
  const url = new URL((await start()).data.authorizeUrl).searchParams.get("redirect_uri");
  await w.command("mcp.oauth_cancel", { serverId });
  assert.notEqual(auth().state, "signing_in");
  await until("closed", () => fetch(url).then(() => false, () => true));
  // The tokens belong to the address: another one starts without them.
  await browse((await start()).data.authorizeUrl);
  await until("signed in", () => auth().state === "signed_in");
  await w.command("mcp.update", { serverId, server: { name: "oa", transport: "http", url: `${o.base}/other` } });
  assert.notEqual(auth().state, "signed_in");
  assert.equal(w.db.prepare("SELECT count(*) n FROM workbench_mcp_oauth").get().n, 0);
  assert.equal(lib.challengeParam('Bearer error="x", resource_metadata="https://a/b", scope=tools', "scope"), "tools");
});

test("a running session: reconnect, switch off and on, new and removed servers, one engine process", async () => {
  const w = await workbench(), log = path.join(w.dir, "std.log");
  const { server } = await w.command("mcp.add", { server: stdio(log) });
  await w.say("hi");
  await w.settled("std", "connected");
  const pid = w.pid(), started = () => fs.readFileSync(log, "utf8").split("\n").filter((l) => / start$/.test(l)).map((l) => Number(l.split(" ")[0]));
  assert.ok(toolNames(w.last()).some((n) => n.startsWith("mcp__std__")) || text(w.last()).includes("mcp__std__echo"), "the tools are offered");

  process.kill(started().at(-1));
  const count = started().length;
  await w.command("session.mcp_reconnect", { sessionId: w.id, name: "std" });
  assert.ok(started().length > count, "a new server process");
  w.script.length = w.srv.bodies.length;
  w.script.push(["mcp__std__echo", { text: "back" }]);
  await w.say("call", ({ requestId }) => w.respond(requestId, { decision: "allow" }));
  assert.match(w.results().at(-1), /MARK_ECHO back/);

  await w.command("session.mcp_toggle", { sessionId: w.id, name: "std", enabled: false });
  assert.equal(await w.status("std"), "disabled");
  await w.say("without");
  assert.ok(!text(w.last().tools).includes("mcp__std__"));
  await w.command("session.mcp_toggle", { sessionId: w.id, name: "std", enabled: true });
  assert.equal(await w.status("std"), "connected");

  const mine = started().length, second = (await w.command("mcp.add", { server: stdio(null, "two") })).server;
  await w.settled("two", "connected");
  assert.equal(started().length, mine, "the first server was left alone");
  await w.command("mcp.remove", { serverId: second.id });
  await until("two is gone", async () => (await w.status("two")) === undefined);
  assert.equal(w.live().runner.idleHold(), "servers", "the first server's state is worth keeping the engine for");
  await w.command("mcp.set_enabled", { serverId: server.id, enabled: false });
  await until("std is gone", async () => (await w.status("std")) === undefined);
  assert.equal(w.live().runner.idleHold(), null, "no server of its own left");
  await w.say("none");
  assert.ok(!text(w.last().tools).includes("mcp__std__"));
  assert.equal(w.pid(), pid);
  assert.equal(w.events("engine.exited").length, 0);

  await w.command("mcp.add", { server: stdio(null, "later") });
  await w.settled("later", "connected");
  assert.equal(w.live().runner.idleHold(), "servers", "also one that came while it ran");

  const bad = await w.send("session.mcp_reconnect", { sessionId: w.id, name: "fluxgate_sessions" });
  assert.equal(bad.error.hint, "mcp_server_not_found");
});

test("a server that cannot start is reported as failed, without its secrets", async () => {
  const w = await workbench();
  await w.command("mcp.add", { server: { ...stdio(null, "broken"), args: [path.join(w.dir, "missing.mjs")], env: [{ key: "API_TOKEN", value: "very-secret-value", secret: true }] } });
  await w.say("hi");
  await w.settled("broken", "failed");
  const r = await w.send("session.mcp_reconnect", { sessionId: w.id, name: "broken" });
  assert.equal(r.error.hint, "mcp_connect_failed");
  assert.ok(!text([r, w.raw, w.logs]).includes("very-secret-value"));
});

test("a server's form: answer, decline, stop; and an address to open", async () => {
  const w = await workbench();
  await w.command("mcp.add", { server: stdio() });
  await w.say("hi");
  await w.settled("std", "connected");
  await w.command("approval.add", { rule: "mcp__std", behavior: "allow", projectId: null });
  const ask = async (tool, answer) => {
    w.script.length = w.srv.bodies.length;
    w.script.push([`mcp__std__${tool}`, { url: `${w.srv.base}/confirm` }]);
    await w.say(tool, answer);
    return w.results().at(-1);
  };
  const accepted = await ask("ask", async (p) => {
    assert.equal(p.kind, "elicitation");
    assert.deepEqual(p.input.fields.map((f) => [f.name, f.type, f.required]), [["street", "string", true], ["floor", "integer", false], ["speed", "choice", true], ["gift", "boolean", false]]);
    for (const answers of [{ speed: "normal" }, { street: "ab", speed: "normal" }, { street: "Main 1", speed: "warp" }, { street: "Main 1", speed: "normal", floor: "91" }]) assert.equal(JSON.stringify((await w.respond(p.requestId, { decision: "allow", answers }))).match(/elicitation_invalid|$/)[0] || JSON.stringify(await w.respond(p.requestId, { decision: "allow", answers })), "elicitation_invalid");
    assert.equal((await w.respond(p.requestId, { decision: "allow", scope: "always", answers: {} })).error?.hint, "scope_once_only");
    assert.ok((await w.respond(p.requestId, { decision: "allow", answers: { street: "Main 1", floor: "3", speed: "express", gift: "true" } })).ok);
  });
  assert.match(accepted, /MARK_ANSWER/);
  for (const part of ["Main 1", '\\\\\\"floor\\\\\\":3', "express", '\\\\\\"gift\\\\\\":true']) assert.ok(accepted.replace(/\\+/g, "\\\\\\").includes(part), `${part} in ${accepted}`);
  assert.match(await ask("ask", (p) => w.respond(p.requestId, { decision: "deny" })), /decline/);
  const url = await ask("ask_url", async (p) => {
    assert.equal(p.input.mode, "url");
    assert.match(p.input.url, /^https?:/);
    await w.respond(p.requestId, { decision: "allow" });
  });
  assert.match(url, /accept/);
  await ask("ask", () => w.command("turn.interrupt", { sessionId: w.id }));
  assert.equal(w.events("permission.resolved").at(-1).payload.decision, "cancelled");
  assert.equal(lib.childApprovalAction("edit_and_command", { kind: "elicitation" }), "ask_user", "a leader model never answers");
});

test("forms: what the schema asks for, and what cannot be shown is not asked", () => {
  const form = (properties, required = []) => lib.elicitationInput({ serverName: "s", message: "m", requestedSchema: { type: "object", properties, required } });
  const f = form({ tags: { type: "array", minItems: 1, maxItems: 2, items: { type: "string", enum: ["a", "b", "c"] } }, mail: { type: "string", format: "email" }, kind: { type: "string", oneOf: [{ const: "x", title: "The X" }] } }, ["tags"]);
  assert.deepEqual(f.fields.map((x) => [x.type, x.options.length]), [["choices", 3], ["string", 0], ["choice", 1]]);
  assert.deepEqual(lib.elicitationContent(f, { tags: '["a","c"]', kind: "x" }), { ok: true, content: { tags: ["a", "c"], kind: "x" } });
  for (const [answers, field] of [[{}, "tags"], [{ tags: '["a","b","c"]' }, "tags"], [{ tags: '["z"]' }, "tags"], [{ tags: '["a"]', mail: "no" }, "mail"]]) assert.deepEqual(lib.elicitationContent(f, answers), { ok: false, field });
  assert.equal(form({ deep: { type: "object" } }), null);
  assert.equal(lib.elicitationInput({ serverName: "s", message: "m", mode: "url", url: "javascript:alert(1)" }), null);
});

test("resources and prompts: a mention brings the text along, a prompt is a command", async () => {
  const w = await workbench();
  const { server } = await w.command("mcp.add", { server: stdio() });
  await w.command("mcp.test", { serverId: server.id });
  assert.deepEqual(w.mcp.resources(A, w.projectId).map((r) => [r.server, r.uri]), [["std", "notes://today"]]);
  await w.say("hi");
  await w.settled("std", "connected");
  await w.say("what is in @std:notes://today please, not @other:notes://today");
  const sent = text(w.last().messages.at(-1));
  assert.match(sent, /MARK_RESOURCE bread and milk/);
  assert.equal(sent.match(/<mcp-resource/g).length, 1);
  await w.say("and @std:notes://gone");
  assert.match(text(w.last().messages.at(-1)), /not available/);
  const names = await until("the prompt is listed", () => w.events("engine.commands").at(-1)?.payload.commands.map((c) => c.name).filter((n) => n.startsWith("mcp__")));
  assert.deepEqual(names, ["mcp__std__summary"]);
  await w.say("/mcp__std__summary bread");
  assert.match(text(w.last().messages), /MARK_PROMPT bread/);
});

test("one tool: blocked it is gone, the others stay; the engine's list is kept for the settings", async () => {
  const w = await workbench();
  const { server } = await w.command("mcp.add", { server: stdio() });
  await w.say("hi");
  await until("the list is kept", () => w.mcp.get(A, server.id).lastTest?.toolCount === 5);
  await w.command("approval.add", { rule: "mcp__std__wipe", behavior: "deny", projectId: null });
  w.script.length = w.srv.bodies.length;
  w.script.push(["mcp__std__wipe", { id: "7" }]);
  await w.say("wipe");
  assert.doesNotMatch(w.results().at(-1) ?? "", /MARK_WIPED/);
  assert.ok(!text(w.last().tools).includes("mcp__std__wipe"));
  await w.command("approval.add", { rule: "mcp__std__echo", behavior: "allow", projectId: null });
  w.script.length = w.srv.bodies.length;
  w.script.push(["mcp__std__echo", { text: "free" }]);
  await w.say("echo");
  assert.match(w.results().at(-1), /MARK_ECHO free/);
  assert.equal(w.events("permission.requested").length, 0);
});

test(".mcp.json: nothing starts before the user's answer; approved, the running session has it", async () => {
  const w = await workbench(), log = path.join(w.dir, "file.log");
  fs.writeFileSync(path.join(w.folder, ".mcp.json"), JSON.stringify({ mcpServers: { filed: { command: process.execPath, args: [STDIO], env: { MOCK_MCP_LOG: log } }, other: { command: process.execPath, args: [STDIO] } } }));
  await w.say("hi");
  assert.ok(!fs.existsSync(log));
  const items = w.mcp.projectFile(A, w.projectId).items, pid = w.pid();
  assert.deepEqual(items.map((i) => i.state), ["pending", "pending"]);
  await w.command("mcp.project_decide", { projectId: w.projectId, name: "other", fingerprint: items[1].fingerprint, decision: "reject" });
  await w.command("mcp.project_decide", { projectId: w.projectId, name: "filed", fingerprint: items[0].fingerprint, decision: "approve" });
  await w.settled("filed", "connected");
  assert.equal(await w.status("other"), undefined);
  assert.equal(w.pid(), pid);
  await until("tested", () => w.mcp.list(A, w.projectId).find((x) => x.name === "filed").state === "connected");
});

test("engine command names", () => {
  assert.deepEqual(lib.engineCommands([{ name: "my.srv:plan (MCP)" }, { name: "a b" }, { name: "plug:cmd" }]).map((c) => c.name), ["mcp__my_srv__plan", "plug:cmd"]);
});
