// create_document: names, what Claude may write without a question, what it hears of the user's changes, and the text while
// it is written. The engine is the real one.
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import Database from "better-sqlite3";
import { ENGINE, KEY, bundle, gitBash, model, scratch } from "./helpers/engine-rig.mjs";

const s = scratch("documents");
fs.mkdirSync("test/.generated", { recursive: true });
const built = fs.mkdtempSync(path.resolve("test/.generated/documents-")), lib = await bundle(built, "test/documents-entry.ts"), open = [], A = "local:rig";
const sdkFile = createRequire(import.meta.url).resolve("@anthropic-ai/claude-agent-sdk"), sdk = await import(pathToFileURL(sdkFile).href);
test.after(async () => { for (const end of open.reverse()) await end(); s.clean(); fs.rmSync(built, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); });
const real = { skip: !fs.existsSync(ENGINE) && "needs the Windows engine", timeout: 90_000 };
const until = async (what, done) => { for (let i = 0; i < 1500; i++) { if (await done()) return; await new Promise((r) => setTimeout(r, 20)); } throw new Error(`timeout: ${what}`); };
const CREATE = "mcp__fluxgate_files__create_document";

async function workbench(rules = {}) {
  const home = s.at("home"), dir = s.at(randomUUID()), folder = path.join(dir, "project"), script = [], logs = [], note = (...a) => logs.push(a.join(" "));
  for (const d of [home, folder]) fs.mkdirSync(d, { recursive: true });
  const srv = await model(script), db = new Database(path.join(dir, "app.db")), w = { folder, script, logs, srv };
  lib.initWorkbenchSchema(db);
  const store = new lib.SqliteWorkbenchStore(db), base = { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, ComSpec: process.env.ComSpec, TEMP: s.root, TMP: s.root, USERPROFILE: home, HOME: home };
  const host = ({ accountId, sessionId, cwd }) => ({ cwd, readAccess: () => ({ directories: [], deny: [] }), planMode: () => w.service.permissionModeOf({ accountId, sessionId }) === "plan", createDocument: (input, id) => w.service.documents.create(accountId, sessionId, cwd, input, id), shown() {} });
  const local = new lib.LocalClaudeRunner({
    loadSdk: async () => sdk, resolveExecutable: () => ENGINE, baseEnv: base, gitBashPath: gitBash, shellPrefixDir: s.at("bin"), ownsEndpoint: (url) => url.startsWith(srv.base), log: note,
    documents: { has: (...a) => w.service.documents.has(...a), decide: (...a) => w.service.documents.decide(...a) },
    mcpServers: async (spec) => ({ [lib.FILES_MCP_SERVER]: lib.createFilesMcpServer(sdk, host(spec)) }), allowedTools: () => lib.FILES_AUTO_ALLOWED_TOOLS
  });
  const inner = lib.wrapRunner(local, { engineOptions: () => ({ disallowedTools: [], outputStyle: null }), observe: () => ({ onEvent() {}, onEnd() {}, onUserMessage() {}, onPermissionAnswer() {} }), log: note });
  const runner = { kind: inner.kind, capabilities: () => inner.capabilities(), start: (spec) => inner.start({ ...spec, ...rules }) };
  const start = () => new lib.SessionService({
    store, runners: { "local-claude": runner }, defaultRunnerKind: "local-claude", strictEvents: true, logger: { info() {}, warn: note, error: note },
    auth: { resolve: async () => ({ mode: "api_key", baseUrl: srv.base, credential: { kind: "api_key", key: KEY }, configDir: path.join(dir, "engine") }), defaultAuthMode: async () => "workbench_key", configDirFor: () => path.join(dir, "engine") }
  });
  w.service = start();
  open.push(async () => { await w.service.shutdown(); srv.close(); db.close(); });
  w.appRestart = async () => { await w.service.shutdown(); w.service = start(); };
  w.command = async (type, fields) => { const r = await w.service.dispatch(A, { v: 1, type, commandId: randomUUID(), clientId: "t", clientKind: "desktop", ...fields }); assert.ok(r.ok, JSON.stringify(r.error)); return r.data; };
  w.id = (await w.command("session.create", { projectId: (await w.command("project.create", { rootPath: folder })).projectId, model: "claude-sonnet-4-5" })).sessionId;
  w.events = (...kinds) => store.listEvents(A, w.id, { limit: 20000, kinds });
  /** One turn; a question to the user is answered with no and counted. */
  w.say = async (text, ...calls) => {
    const before = w.events("turn.completed").length, asked = w.events("permission.requested").length, seen = new Set();
    script.length = 0; script.push(...Array(srv.bodies.length).fill(null)); script.push(...calls);
    await w.command("message.send", { sessionId: w.id, text });
    await until(`the turn of "${text}" ends: ${logs.slice(-3)}`, async () => {
      for (const e of w.events("permission.requested").slice(asked)) if (!seen.has(e.id)) seen.add(e.id), await w.command("permission.respond", { sessionId: w.id, requestId: e.payload.requestId, decision: "deny", scope: "once" }).catch(() => {});
      return w.events("turn.completed").length > before && !w.service.getSession(A, w.id).live.busy;
    });
    return { asked: seen.size, results: w.events("tool.result").slice(-calls.length).map((e) => [e.payload.isError, e.payload.content]), request: srv.bodies.at(-1) };
  };
  w.save = async (file, text) => { fs.writeFileSync(file, text); await w.service.instructionsSaved(A, file, w.id); };
  w.edited = () => w.events("file.edited").map((e) => e.payload.seen);
  return w;
}

test("names of documents", () => {
  for (const [title, name] of [["第三季度 财报：总结", "第三季度 财报：总结"], ["a/b\\c: d?", "a b c d"], ["..", "document"], ["  ...x.. ", "x"], ["CON", "document CON"], ["Claude", "document Claude"], ["x".repeat(200), "x".repeat(80)]]) assert.equal(lib.documentName(title), name);
  assert.deepEqual(["../../up.md", "sub/CLAUDE.md", ".env.md", "notes.markdown", "agents.md"].map((f) => lib.documentName("t", f)), ["up", "document CLAUDE", "env", "notes", "document agents"]);
});

test("the text of a Write, cut at every place", () => {
  const text = 'Line "one"\n\\ two \u{1F600} 中文 sk-ant-secret_0123.x end', want = (f) => f.endsWith(".md");
  for (const input of [{ file_path: "C:\\w\\a.md", content: text }, { content: text, file_path: "C:\\w\\a.md" }, { extra: { content: "no", list: ["content", { file_path: "no" }] }, content: text, file_path: "C:\\w\\a.md" }]) {
    for (const json of [JSON.stringify(input), JSON.stringify(input, null, 2).replace("\u{1F600}", "\\ud83d\\ude00")]) for (let cut = 1; cut < json.length; cut++) {
      const w = new lib.PartialWrite("t", want), parts = [w.push(json.slice(0, cut)), w.push(json.slice(cut)), w.end()].filter(Boolean);
      assert.equal(parts.map((p) => p.text).join(""), text);
      parts.reduce((at, p) => (assert.equal(p.offset, at), at + p.text.length), 0);
      assert.ok(parts.some((p) => p.text.includes("sk-ant-secret_0123.x")), "a key is never in two pieces");
    }
  }
  // Blanked as in the event: the next piece goes on where the shown text ends.
  const key = "sk-ant-abcdefghijklmnopqrstuvwxyz", w = new lib.PartialWrite("t", want, (t) => t.replaceAll(key, "***")), json = JSON.stringify({ file_path: "a.md", content: `one ${key} two three four` });
  const parts = [...json].map((c) => w.push(c)).concat(w.end()).filter(Boolean);
  assert.equal(parts.reduce((shown, p) => (assert.equal(p.offset, shown.length), shown + p.text), ""), "one *** two three four");
  const other = new lib.PartialWrite("t", want);
  assert.deepEqual([other.push(JSON.stringify({ file_path: "a.ts", content: "x y" })), other.end()], [null, null]);
});

test("Claude opens a document and writes it without a question; anything else asks", real, async () => {
  const w = await workbench(), file = path.join(w.folder, "Plan.md");
  fs.writeFileSync(file, "an older one");
  const doc = path.join(w.folder, "Plan-2.md");
  let r = await w.say("write", [CREATE, { title: "Plan" }], ["Write", { file_path: doc, content: "# Plan\n\nOne.\n" }], ["Edit", { file_path: doc, old_string: "One.", new_string: "Two." }]);
  assert.deepEqual([r.asked, r.results.map((x) => x[0])], [0, [false, false, false]], JSON.stringify(r.results));
  assert.match(r.results[0][1], /Document opened: .*Plan-2\.md/);
  assert.deepEqual([fs.readFileSync(doc, "utf8"), fs.readFileSync(file, "utf8")], ["# Plan\n\nTwo.\n", "an older one"]);
  const shown = w.events("file.shown");
  assert.deepEqual([shown.length, shown[0].payload.as, shown[0].payload.title, shown[0].payload.files[0].path], [1, "document", "Plan", doc]);
  const ring = w.service.live.get(w.id).ring.filter((e) => e.kind === "tool.writing").map((e) => e.payload.text).join("");
  assert.equal(ring, "# Plan\n\nOne.\n", "the text came while it was written");
  r = await w.say("other", ["Write", { file_path: path.join(w.folder, "other.md"), content: "x" }]);
  assert.deepEqual([r.asked, fs.existsSync(path.join(w.folder, "other.md"))], [1, false], "another file asks");
  await w.command("session.set_permission_mode", { sessionId: w.id, mode: "plan" });
  r = await w.say("plan", [CREATE, { title: "Second" }]);
  assert.ok(r.results[0][0] && /plan mode/.test(r.results[0][1]), r.results[0][1]);
  assert.equal(w.events("file.shown").length, 1);
});

test("a deny rule and an ask rule of the user win", real, async () => {
  for (const [rules, asked] of [[{ denyRules: ["Edit(**)"] }, 0], [{ denyRules: ["Edit"] }, 1], [{ askRules: ["Write"] }, 1]]) {
    const w = await workbench(rules), doc = path.join(w.folder, "Plan.md");
    const r = await w.say("write", [CREATE, { title: "Plan" }], ["Write", { file_path: doc, content: "x" }]);
    assert.deepEqual([r.asked, r.results[1]?.[0], fs.existsSync(doc)], [asked, true, false], JSON.stringify([rules, r.results]));
  }
});

test("a rule of the project folder counts as well", real, async () => {
  for (const kind of ["ask", "deny"]) {
    const w = await workbench(), doc = path.join(w.folder, "Plan.md");
    fs.mkdirSync(path.join(w.folder, ".claude"));
    fs.writeFileSync(path.join(w.folder, ".claude", "settings.json"), JSON.stringify({ permissions: { [kind]: ["Edit"] } }));
    const r = await w.say("write", [CREATE, { title: "Plan" }], ["Write", { file_path: doc, content: "x" }]);
    assert.deepEqual([r.asked, fs.existsSync(doc)], [1, false], JSON.stringify([kind, r.results]));
  }
});

test("a rewind and a fork: what Claude no longer knows it is told again; a file that is gone can be written anew", real, async () => {
  const w = await workbench(), doc = path.join(w.folder, "Plan.md"), at = (id) => w.service.documents.of(A, id).get(doc.toLowerCase());
  await w.say("write", [CREATE, { title: "Plan" }], ["Write", { file_path: doc, content: "One.\n" }]);
  await w.save(doc, "Mine.\n");
  await w.say("read", ["Read", { file_path: doc }]);
  assert.deepEqual([w.edited(), at(w.id).unseen], [[false, true], false]);
  const [first, second] = w.events("message.user").map((e) => e.payload.messageId), reply = w.events("assistant.message").filter((e) => e.seq < w.events("message.user")[1].seq).at(-1).payload.messageId;
  const fork = (await w.command("session.fork", { sessionId: w.id, fromMessageId: reply })).sessionId;
  assert.equal(at(fork).unseen, true, "the fork ends before the user's change");
  assert.deepEqual(w.service.listEvents(A, fork, 0, 5000).filter((e) => e.kind === "file.edited").map((e) => e.payload.seen), [false], "and does not say that Claude has read it");
  await w.command("session.rewind", { sessionId: w.id, messageId: second, scope: "conversation" });
  assert.equal(at(w.id).unseen, true, "the Read is no longer in the conversation");
  assert.ok(first && w.service.documents.note(A, w.id));
  // Edited after the rewind: still unknown to Claude when the rewind is undone and its Read counts again.
  await w.save(doc, "Mine, later.\n");
  const { resetId } = w.events("conversation.reset").at(-1).payload;
  await w.command("conversation.restore", { sessionId: w.id, resetId });
  assert.equal(at(w.id).unseen, true, "the later edit is not forgotten");
  fs.rmSync(doc);
  const r = await w.say("anew", ["Write", { file_path: doc, content: "New.\n" }]);
  assert.deepEqual([r.results[0][0], fs.readFileSync(doc, "utf8"), at(w.id).unseen], [false, "New.\n", false], JSON.stringify(r.results));
});

test("Claude hears once that the user changed the document, must read it before a new text, also after a restart", real, async () => {
  const w = await workbench(), doc = path.join(w.folder, "Plan.md"), told = (r) => r.request.split("The user edited ").length - 1;
  await w.say("write", [CREATE, { title: "Plan" }], ["Write", { file_path: doc, content: "# Plan\n\nOne.\n" }]);
  await w.save(doc, "# Plan\n\nOne, by the user.\n"), await w.save(doc, "# Plan\n\nMine.\n");
  assert.deepEqual(w.edited(), [false], "one event for many saves");
  let r = await w.say("again", ["Write", { file_path: doc, content: "all new" }]);
  assert.equal(told(r), 1);
  assert.ok(r.results[0][0] && /The user changed this document/.test(r.results[0][1]), r.results[0][1]);
  assert.equal(fs.readFileSync(doc, "utf8"), "# Plan\n\nMine.\n");
  await w.appRestart();
  r = await w.say("after a restart", ["Read", { file_path: doc, limit: 1 }], ["Write", { file_path: doc, content: "all new" }]);
  assert.ok(told(r) >= 2 && r.results[1][0], "a part is not the whole");
  r = await w.say("read", ["Read", { file_path: doc }], ["Write", { file_path: doc, content: "# Plan\n\nMine and yours.\n" }]);
  assert.deepEqual([r.asked, r.results.map((x) => x[0]), w.edited()], [0, [false, false], [false, true]], JSON.stringify(r.results));
  const count = told(r);
  assert.equal(told(await w.say("next")), count, "nothing new to tell");
});

test("line ends and the mark at the beginning of a file survive the editor", async () => {
  const root = s.at("routes"), file = path.join(root, "a.md"), saved = [];
  fs.mkdirSync(root);
  const app = lib.filesRoutes({ accountId: () => A, sessionFiles: lib.createSessionFileResolver({ getSession: () => ({ cwd: root, projectId: "p", runnerKind: "local-claude", archivedAt: null }) }), saved: (...a) => saved.push(a) });
  fs.writeFileSync(file, "\uFEFFone\r\ntwo\r\n");
  const got = (await (await app.request("/read?sessionId=x&path=a.md")).json()).data;
  assert.deepEqual([got.content, got.bom], ["one\r\ntwo\r\n", true]);
  const put = (body) => app.request("/write", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ sessionId: "x", path: "a.md", ...body }) });
  assert.equal((await put({ content: "one!\r\ntwo\r\n", bom: true, expectedSha256: got.sha256 })).status, 200);
  assert.equal(fs.readFileSync(file, "utf8"), "\uFEFFone!\r\ntwo\r\n");
  assert.deepEqual([saved[0][0], saved[0][2]], [A, "x"]);
  assert.equal((await put({ content: "late", expectedSha256: got.sha256 })).status, 409);
});
