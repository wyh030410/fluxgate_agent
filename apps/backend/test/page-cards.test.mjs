// The card of a website Claude opened: which pages get a picture, how small it is, that it stays out of what the model,
// the log and an export get, and that it goes with its session. The browser is a fake; the engine is the real one.
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import Database from "better-sqlite3";
import sharp from "sharp";
import { buildBackend } from "./helpers/backend-process.mjs";
import { startEngineGateway } from "./helpers/engine-gateway.mjs";
import { pageCardEntries, pageCards, tabOfPage } from "../../frontend/src/workbench/lib/pageCards.js";

const A = "fluxgate:a", SESSION = "11111111-1111-4111-8111-111111111111", NEWS = "https://news.example/results?q=3";
const require = createRequire(import.meta.url);
let mod, dir, shot;
test.before(async () => {
  fs.mkdirSync("test/.generated", { recursive: true });
  dir = fs.mkdtempSync(path.resolve("test/.generated/page-cards-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/page-cards-entry.ts" });
  mod = await import(pathToFileURL(file).href);
  shot = await sharp({ create: { width: 1200, height: 900, channels: 3, background: "#fff" } }).jpeg().toBuffer();
});
test.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }));
const until = async (done) => { for (let i = 0; i < 200 && !done(); i++) await new Promise((r) => setTimeout(r, 10)); };

/** The tools on a fake page. `state`: fields, frames, shot (a buffer, "hang" or "fail"), lands (where it ends up). */
function setup({ allowed = ["news.example"], answers = [], ...state } = {}) {
  const cards = [], log = [], asked = [], sent = [], listeners = {};
  let url = null, epoch = 0;
  const cdp = {
    closed: false, on: (name, fn) => ((listeners[name] ??= []).push(fn), () => {}), onClose() {}, close: async () => {},
    send: async (method, p) => {
      sent.push(method);
      if (method === "Page.getFrameTree") return { frameTree: { frame: { id: "main", url }, childFrames: (state.frames ?? []).map((u) => ({ frame: { id: u, url: u } })) } };
      if (method === "Page.createIsolatedWorld") return { executionContextId: 1 };
      if (method === "Page.captureScreenshot") {
        if (state.shot === "hang") return new Promise(() => {});
        if (state.shot === "fail") throw new Error(`no frame of ${url}`);
        state.during?.(api);
        return { data: (state.shot ?? shot).toString("base64") };
      }
      if (method !== "Runtime.evaluate") return {};
      const s = p.expression;
      const value = /partly/.test(s) ? { fields: state.fields ?? [], partly: !!state.partly } : /document\.fonts/.test(s) ? !state.restless : /clientWidth \/ innerWidth/.test(s) ? state.share ?? 1 : { url, title: state.title ?? "Third quarter results", ready: "complete" };
      return { result: { value } };
    }
  };
  const go = (to) => { url = state.lands ?? to, epoch++; for (const fn of listeners["Page.frameNavigated"] ?? []) fn({ frame: { id: "main", url } }); return { tabId: "t1", url }; };
  const api = { go, state };
  const browser = { open: async (_s, to) => go(to), navigate: async (_s, _t, to) => go(to), activeTab: async () => url ? { tabId: "t1", url } : null, tabs: async () => ({ tabs: [], activeTabId: "t1" }), tab: async () => {}, attach: async () => cdp };
  const toolkit = new mod.PreviewToolkit({
    manager: {}, browser, log: (line) => log.push(line), pageOpened: (_ctx, card, picture) => cards.push({ ...card, picture }),
    browserGate: mod.createBrowserToolGate({ store: { isApproved: (_a, site) => allowed.includes(site), approve: () => true, touch() {} } }),
    approvals: { permissionMode: () => "default", request: async (_c, req) => (asked.push(req), answers.shift() ?? { decision: "deny", message: null }) }
  });
  toolkit.automation.opts = { loadTimeoutMs: 200, settleMs: 1 };
  Object.assign(toolkit.cards.times, { settle: 20, quiet: 80, shot: 150, nextTool: 400 });
  const ctx = { accountId: A, sessionId: SESSION, root: dir, authorizedDirs: [] }, tools = toolkit.handlers(ctx);
  return { ...api, cards, log, asked, sent, toolkit, tools, open: async (to = NEWS, wait = true) => { const r = await tools.preview_navigate({ url: to }, { toolUseId: "toolu_1" }); wait && await until(() => cards.length); return r; } };
}

test("a website gets a card with a small picture of its top, and the model gets the words only", async () => {
  const a = setup(), r = await a.open();
  assert.deepEqual(r.content.map((c) => c.type), ["text"]);
  assert.equal(r.content[0].text, `Now at ${NEWS} ("Third quarter results").`);
  assert.equal(a.cards.length, 1);
  const { picture, ...card } = a.cards[0], size = await sharp(picture).metadata();
  assert.deepEqual(card, { toolUseId: "toolu_1", url: NEWS, title: "Third quarter results" });
  assert.deepEqual([size.format, size.width, size.height], ["webp", 1000, 364]);
  assert.deepEqual(a.log, []);
  // The scroll bar at the side is cut off.
  const barred = await sharp({ create: { width: 900, height: 900, channels: 3, background: "#fff" } }).extend({ right: 15, background: "#000" }).png().toBuffer(), b = setup({ shot: barred, share: 900 / 915 });
  await b.open();
  assert.ok((await sharp(b.cards[0].picture).stats()).channels.every((c) => c.min > 250), "no scroll bar in the picture");
});

test("the answer of the tool does not wait for the picture; the next tool waits a moment at most", async () => {
  const slow = setup({ shot: "hang" });
  await slow.open(NEWS, false);
  assert.equal(slow.cards.length, 0, "answered before the card");
  await until(() => slow.cards.length);
  assert.deepEqual([slow.cards.length, slow.cards[0].picture, slow.cards[0].title], [1, null, "Third quarter results"]);
  // A page that never stands still: another tool hurries the picture, so that it shows the page as Claude opened it.
  const busy = setup({ restless: true });
  busy.toolkit.cards.times.quiet = 60_000;
  await busy.open(NEWS, false);
  const t0 = Date.now();
  await busy.tools.preview_console({}, {});
  assert.ok(busy.cards[0]?.picture && Date.now() - t0 < 2000);
});

test("no picture: signing in, paying, a page that was not wholly looked at, a failure, a page that changed", async () => {
  for (const [why, state] of Object.entries({
    password: { fields: [{ type: "password" }] }, card: { fields: [{ type: "text", autocomplete: "section-a cc-number" }] }, code: { fields: [{ type: "text", autocomplete: "one-time-code" }] }, words: { fields: [{ type: "tel", placeholder: "银行卡号" }] },
    checkout: { lands: "https://news.example/checkout" }, frame: { frames: ["https://js.stripe.com/v3/elements-inner-card-1.html#x"] }, login: { frames: ["https://login.other.example/box"] },
    sms: { fields: [{ type: "tel", placeholder: "请输入手机号" }, { type: "text", placeholder: "请输入短信验证码" }] }, "sign-in address": { lands: "https://news.example/user/login?next=1" },
    partly: { partly: true }, failed: { shot: "fail" }, broken: { shot: Buffer.from("no picture") },
    "a form that came up": { during: (api) => { api.state.fields = [{ type: "password" }]; } }, "another page": { during: (api) => { api.go(NEWS); } }
  })) {
    const a = setup(state);
    await a.open();
    assert.deepEqual([a.cards.length, a.cards[0]?.picture], [1, null], why);
    assert.ok(!a.log.join().includes("news.example"), `${why}: the log names no page: ${a.log}`);
  }
  assert.equal(mod.pageIsSensitive({ url: NEWS, frameUrls: ["https://www.youtube.com/embed/x", "https://ads.example/display/pay-less", "https://news.example/blog/design-inspiration"], fields: [{ type: "search", name: "q" }, { type: "email", name: "newsletter" }] }), false);
  const by = (url, name) => mod.pageIsSensitive({ url, fields: name ? [{ type: "text", name }] : [] });
  for (const url of ["https://accounts.google.com/v3/signin/identifier", "https://passport.site.example/x", "https://site.example/#/login", "https://site.example/Login.aspx?a=1", "https://site.example/app?x=1#!/sign-in"]) assert.ok(by(url), url);
  for (const url of ["https://news.example/2026/sign-in-with-apple-explained", "https://news.example/login-problems.html", "https://docs.example/guide?from=/login", "https://docs.example/guide#login", "https://news.example/authors/x"]) assert.ok(!by(url), url);
  for (const name of ["smsCode", "verify_code", "login-otp", "vcode"]) assert.ok(by(NEWS, name), name);
  for (const name of ["postcode", "promo-code", "coupon", "q"]) assert.ok(!by(NEWS, name), name);
});

test("a site that may not be read: no picture and no title; a refused or local page: no card", async () => {
  // A page that sends on to another site: the user allowed only the first.
  const a = setup({ lands: "https://other.example/x" });
  await a.open();
  assert.deepEqual(a.cards, [{ toolUseId: "toolu_1", url: "https://other.example/x", title: null, picture: null }]);
  assert.ok(!a.sent.includes("Page.captureScreenshot"));
  const once = setup({ allowed: [], answers: [{ decision: "allow", scope: "once" }] });
  await once.open();
  assert.ok(once.asked.length === 1 && once.cards[0].picture, "allowed once is enough for the page that was opened");
  const denied = setup({ allowed: [] });
  assert.ok((await denied.open(NEWS, false)).isError);
  const local = setup();
  await local.open("http://localhost:5173/", false);
  await new Promise((r) => setTimeout(r, 150));
  assert.deepEqual([denied.cards, local.cards], [[], []]);
});

test("a new tab with an address has a card too; a closed session gets none", async () => {
  const a = setup();
  await a.tools.preview_tabs({ op: "new", url: NEWS }, { toolUseId: "toolu_2" });
  await until(() => a.cards.length);
  assert.deepEqual(a.cards.map((c) => [c.toolUseId, c.url]), [["toolu_2", NEWS]]);
  const gone = setup();
  await gone.open(NEWS, false);
  gone.toolkit.cards.drop(SESSION);
  await new Promise((r) => setTimeout(r, 200));
  assert.deepEqual(gone.cards, []);
});

test("a picture of noise is made small, a tiny one is left out", async () => {
  const raw = Buffer.alloc(2400 * 1600 * 3);
  for (let i = 0, x = 1; i < raw.length; i++) x = (x * 1103515245 + 12345) & 0x7fffffff, raw[i] = x >> 16;
  const small = await mod.cardPicture(await sharp(raw, { raw: { width: 2400, height: 1600, channels: 3 } }).png({ compressionLevel: 1 }).toBuffer());
  assert.ok(!small || small.length <= mod.MAX_BYTES, `${small?.length}`);
  assert.equal(mod.MAX_BYTES < 150_000, true);
  assert.equal(await mod.cardPicture(await sharp({ create: { width: 20, height: 10, channels: 3, background: "red" } }).png().toBuffer()), null);
});

test("the store: a page picture is read by the card, never sent as an attachment, and goes with its session", async () => {
  const storageDir = path.join(dir, "store"), store = new mod.WorkbenchAttachmentService({ storageDir, sessionBelongsToAccount: () => true }), picture = await mod.cardPicture(shot);
  const page = store.storeToolImage(A, SESSION, picture, "page"), other = store.storeToolImage(A, randomUUID(), picture, "page"), read = store.storeToolImage(A, SESSION, picture);
  assert.deepEqual((await store.readImage(A, page.attachmentId)).data, picture);
  await assert.rejects(store.resolve(A, SESSION, [page.attachmentId]), (e) => e.code === "ATTACHMENT_NOT_FOUND");
  store.removeOfSessions(A, [SESSION], [], () => new Map());
  await assert.rejects(store.readImage(A, page.attachmentId), (e) => e.code === "ATTACHMENT_NOT_FOUND");
  assert.ok(!fs.readdirSync(path.join(storageDir, Buffer.from(A).toString("hex"))).some((f) => f.startsWith(page.attachmentId)));
  await assert.rejects(store.readImage(A, read.attachmentId), (e) => e.code === "ATTACHMENT_NOT_FOUND");
  assert.ok(await store.readImage(A, other.attachmentId), "only what belongs to this session");
});

test("in a conversation: the model and the export get nothing of the card; deleting the session deletes the picture", async (t) => {
  const gateway = await startEngineGateway({ reply: () => null }), root = fs.mkdtempSync(path.join(dir, "app-")), cwd = path.join(root, "project"), configDir = path.join(root, "config"), db = new Database(path.join(root, "db.sqlite3"));
  fs.mkdirSync(cwd), fs.mkdirSync(configDir), mod.initWorkbenchSchema(db);
  const engine = require.resolve(`@anthropic-ai/claude-agent-sdk-${process.platform}-${process.arch}/claude${process.platform === "win32" ? ".exe" : ""}`);
  const store = new mod.SqliteWorkbenchStore(db), attachments = new mod.WorkbenchAttachmentService({ storageDir: path.join(root, "files"), sessionBelongsToAccount: (a, s) => !!store.getSession(a, s) });
  const svc = new mod.SessionService({
    store, attachments, defaultRunnerKind: "local-claude", strictEvents: true, logger: { info() {}, warn() {}, error() {}, log() {} },
    runners: { "local-claude": new mod.LocalClaudeRunner({ loadSdk: () => import("@anthropic-ai/claude-agent-sdk"), managedSettings: null, resolveExecutable: () => ({ path: engine, source: "node_modules" }), log() {}, projectMemory: () => ({ claudeMd: false, localMd: false }), packaged: false }) },
    auth: { configDirFor: () => configDir, resolve: async () => ({ mode: "anthropic_key", baseUrl: gateway.url, credential: { kind: "api_key", key: `sk-ant-${"canary0123456789".repeat(2)}` }, configDir, smallModel: null }) }
  });
  t.after(async () => { for (const [id, live] of svc.live) if (live.runner) await svc.closeProjectEngine(A, id); db.close(); await gateway.close(); });
  const run = async (type, fields) => { const r = await svc.dispatch(A, { v: 1, commandId: randomUUID(), clientId: randomUUID(), clientKind: "desktop", type, ...fields }); assert.ok(r.ok, JSON.stringify(r.error)); return r.data; };
  const { sessionId } = await run("session.create", { projectId: (await run("project.create", { rootPath: cwd })).projectId, permissionMode: "acceptEdits", model: "claude-opus-5-6" });
  const say = async (text) => { const from = svc.listEvents(A, sessionId, 0, 5000).at(-1).seq; await run("message.send", { sessionId, text }); for (let i = 0; i < 600 && !svc.listEvents(A, sessionId, from, 5000).some((e) => e.kind === "turn.completed"); i++) await new Promise((r) => setTimeout(r, 50)); };
  await say("first");
  const image = attachments.storeToolImage(A, sessionId, await mod.cardPicture(shot), "page");
  assert.ok(svc.emitHostEvent(A, sessionId, "page.opened", { toolUseId: "toolu_1", url: "https://zebra.example/", title: "ZEBRATITLE", image }));
  // Another engine, which gets the conversation again.
  await svc.closeProjectEngine(A, sessionId);
  svc.emit(svc.liveFor(A, sessionId), "tool.started", { toolUseId: "toolu_2", name: "Read", messageId: null, parentToolUseId: null });
  await say("second");
  const sent = JSON.stringify(gateway.requests), told = [sent, mod.conversationText(svc, A, sessionId).text].join("\n");
  assert.ok(sent.includes("second") && !/zebra/i.test(told) && !told.includes(image.attachmentId));
  assert.equal(svc.listEvents(A, sessionId, 0, 5000).filter((e) => e.kind === "page.opened").length, 1, "kept for the next start of the app");
  assert.ok(JSON.stringify(svc.listEvents(A, sessionId, 0, 5000).find((e) => e.kind === "page.opened")).length < 1000, "the event has no picture in it");
  // A fork from before the pages has no card; one from the last answer has both, although one card came after that answer.
  const folder = path.join(root, "files", Buffer.from(A).toString("hex"));
  svc.emitHostEvent(A, sessionId, "page.opened", { toolUseId: "toolu_2", url: "https://late.example/", title: null, image });
  const answers = svc.listEvents(A, sessionId, 0, 5000).filter((e) => e.kind === "assistant.message"), cardsOf = (id) => svc.listEvents(A, id, 0, 5000).filter((e) => e.kind === "page.opened").map((e) => [e.payload.toolUseId, e.payload.image.attachmentId]);
  const early = await run("session.fork", { sessionId, fromMessageId: answers[0].payload.messageId }), late = await run("session.fork", { sessionId, fromMessageId: answers.at(-1).payload.messageId });
  const cards = cardsOf(late.sessionId), again = await run("session.fork", { sessionId, fromMessageId: answers.at(-1).payload.messageId });
  assert.deepEqual([cardsOf(early.sessionId), cards.map(([id]) => id)], [[], ["toolu_1", "toolu_2"]]);
  // Each conversation has its own pictures, so that deleting one takes nothing from another.
  const original = (await attachments.readImage(A, image.attachmentId)).data;
  for (const [, id] of cards) assert.ok(id !== image.attachmentId && original.equals((await attachments.readImage(A, id)).data));
  await run("session.delete", { sessionId: again.sessionId });
  assert.equal(fs.readdirSync(folder).length, 6, "one picture of the first session, two of the fork");
  await run("session.delete", { sessionId });
  for (const [, id] of cards) assert.ok(await attachments.readImage(A, id), "the fork still shows them");
  await run("session.delete", { sessionId: late.sessionId });
  assert.deepEqual(fs.readdirSync(folder), []);
});

test("deleting a project deletes the pictures of all its sessions, and no others", async () => {
  const root = fs.mkdtempSync(path.join(dir, "erase-")), db = new Database(path.join(root, "db.sqlite3"));
  mod.initWorkbenchSchema(db), mod.initOrchestratorSchema(db);
  const store = new mod.ProjectSettingsStore(db, { dataRoot: root }), attachments = new mod.WorkbenchAttachmentService({ storageDir: path.join(root, "files"), sessionBelongsToAccount: () => true });
  const project = (title) => store.createProject({ accountId: A, title, rootPath: path.join(root, title) }).id;
  const session = (projectId) => { const id = randomUUID(); db.prepare("INSERT INTO workbench_sessions (id, account_id, project_id, runner_kind, auth_mode, cwd, created_at, updated_at) VALUES (?, ?, ?, 'local-claude', 'x', ?, 't', 't')").run(id, A, projectId, root); return id; };
  const [gone, stays] = [project("gone"), project("stays")], picture = await mod.cardPicture(shot), keep = (id) => attachments.storeToolImage(A, id, picture, "page").attachmentId;
  const lost = [keep(session(gone)), keep(session(gone))], kept = keep(session(stays));
  new mod.ProjectOperations(store, { attachments, store, logger: console, leftoversOf: mod.SessionService.prototype.leftoversOf }).erase(A, gone);
  assert.equal(store.getProject(A, gone), null);
  for (const id of lost) await assert.rejects(attachments.readImage(A, id), (e) => e.code === "ATTACHMENT_NOT_FOUND");
  assert.deepEqual((await attachments.readImage(A, kept)).data, picture);
  assert.equal(fs.readdirSync(path.join(root, "files", Buffer.from(A).toString("hex"))).length, 2);
  db.close();
});

test("the prompt about sources is only for engines that have the browser tools", async () => {
  const input = { enabled: true, platform: "win32", model: "claude-opus-5-6", behaviors: {} }, text = mod.browserToolsPrompt();
  assert.ok(/preview_navigate/.test(text) && !mod.buildPromptAppend(input).text.includes(text));
  const started = [], start = (exposed, told) => mod.withPreviewAllowRules({ start: (spec) => started.push(spec) }, { enabled: () => exposed, promptAppend: () => told }).start({ allowRules: [], promptAppend: "own" });
  start(true, text), start(false, text), start(true, null);
  assert.deepEqual(started.map((s) => s.promptAppend), [`own\n\n${text}`, "own", "own"]);
});

test("one card for a page that is opened again before the user writes again, and its tab", () => {
  const at = (s) => `2026-01-01T00:00:0${s}Z`, page = (toolUseId, url, s) => ({ toolUseId, url, title: null, image: null, ts: at(s) });
  const view = {
    transcript: [{ type: "user", id: "u", ts: at(0) }, { type: "tool", id: "a", ts: at(1) }, { type: "tool", id: "b", ts: at(2) }, { type: "user", id: "v", ts: at(5) }, { type: "tool", id: "c", ts: at(6) }],
    openedPages: [page("a", `${NEWS}#top`, 1), page("x", "https://b.example/", 2), page("b", NEWS, 3), page("c", NEWS, 7)]
  };
  assert.deepEqual(pageCards(view).map((c) => c.toolUseId), ["x", "b", "c"]);
  assert.deepEqual(pageCards({}), []);
  const tabs = [{ tabId: "1", url: "https://news.example/results" }, { tabId: "2", url: `${NEWS}#more` }];
  assert.equal(tabOfPage(tabs, NEWS).tabId, "2");
  assert.equal(tabOfPage(tabs, "https://news.example/results?utm_source=1").tabId, "1");
  assert.equal(tabOfPage(tabs, "https://news.example/other"), null);
  assert.deepEqual(pageCardEntries(view).map((e) => [e.aboveToolId, e.createdAt]), [["x", at(2)], ["b", at(2)], ["c", at(6)]]);
  // Pages that differ only behind the "?" or in "#/…" are different pages; "#part" is a place on one.
  const wx = (mid) => ({ tabId: mid, url: `https://mp.example/s?__biz=A&mid=${mid}` });
  assert.equal(tabOfPage([wx("2")], wx("1").url), null);
  assert.equal(tabOfPage([wx("2"), wx("1")], `${wx("1").url}&utm_source=x#rd`).tabId, "1");
  assert.equal(tabOfPage([{ tabId: "1", url: "https://d.example/#/api" }], "https://d.example/#/install"), null);
  const docs = { transcript: view.transcript, openedPages: [page("a", "https://d.example/#/install", 1), page("b", "https://d.example/#/api", 2)] };
  assert.deepEqual(pageCards(docs).map((c) => c.url), ["https://d.example/#/install", "https://d.example/#/api"]);
});
