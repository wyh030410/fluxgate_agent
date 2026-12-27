// What the user can do after an error, and the line about a low balance: the buttons of the error card, Retry sends the
// failed message once, when the balance line shows, how often the balance is read, and the words in both languages.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { balanceNotice, LOW_BALANCE_USD, spaced } from "../../frontend/src/shared/lib/lowBalance.js";

const src = path.resolve("../frontend/src");
const locale = (name) => JSON.parse(fs.readFileSync(path.join(src, `locales/parts/${name}.json`), "utf8"));
let dir, lib;
test.before(async () => {
  fs.mkdirSync("test/.generated", { recursive: true });
  dir = fs.mkdtempSync(path.resolve("test/.generated/error-recovery-"));
  const stubs = {
    "shared/lib/uiMode.js": "export const useWorkbenchHost = () => ({ accountId: { value: 'a' } });",
    "shared/lib/desktopStatus.js": "export const useDesktopStatus = () => globalThis.__status;",
    "vendor/reka-ui.js": "export const toast2 = { success() {}, info() {}, error() {} };",
    "workbench/lib/folderSetup.js": "export const useFolderSetup = () => ({ state: { names: null }, dispose() {}, reload() {}, load() {} });",
    "workbench/lib/rewind.js": "export const useRewind = () => ({});"
  };
  await build({
    stdin: { contents: `export { errorActions, failedMessage } from "@/workbench/lib/errorActions.js"; export { fn_compact } from "@/workbench/lib/sideSession.js"; export { reactive, ref, nextTick } from "vue";`, resolveDir: path.resolve("../frontend") },
    outfile: path.join(dir, "lib.mjs"), bundle: true, format: "esm", platform: "neutral", mainFields: ["module", "main"], conditions: ["import"], logLevel: "error", loader: { ".vue": "empty" },
    define: { "process.env.NODE_ENV": '"production"' },
    plugins: [{
      name: "page", setup(b) {
        b.onResolve({ filter: /^@\// }, (a) => ({ path: path.join(src, a.path.slice(2)) }));
        b.onLoad({ filter: /\.js$/ }, (a) => { const key = path.relative(src, a.path).replaceAll("\\", "/"); return stubs[key] ? { contents: stubs[key], resolveDir: src } : undefined; });
      }
    }]
  });
  globalThis.window ??= globalThis;
  globalThis.__status = { loggedIn: { value: true } };
  globalThis.__NUXT__ = { config: { app: { baseURL: "/" }, public: {} } };
  lib = await import(pathToFileURL(path.join(dir, "lib.mjs")).href);
});
test.after(() => fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

test("the buttons of an error card", () => {
  const of = (code, retryable = false) => lib.errorActions({ code, retryable });
  assert.deepEqual(of("NETWORK_ERROR", true), ["retry", "network_settings"]);
  assert.deepEqual(of("INSUFFICIENT_BALANCE"), ["recharge", "retry"]);
  assert.deepEqual(of("SUBSCRIPTION_EXHAUSTED"), ["recharge", "open_billing"]);
  assert.deepEqual([of("UPSTREAM_ERROR", true), of("UPSTREAM_ERROR"), of("AUTH_INVALID"), of("GATEWAY_FORBIDDEN"), of("ENGINE_BINARY_MISSING")], [["retry"], [], ["relogin"], ["contact_support"], ["reinstall"]]);
  assert.deepEqual([of("CONVERSATION_RECORD_MISSING"), of("GIT_UNAVAILABLE"), of("SOMETHING_ELSE", true)], [[], [], []]);
  for (const lang of ["zh", "en"]) for (const code of ["NETWORK_ERROR", "INSUFFICIENT_BALANCE", "SUBSCRIPTION_EXHAUSTED", "GATEWAY_FORBIDDEN", "ENGINE_BINARY_MISSING"]) {
    for (const action of of(code, true)) assert.ok(locale(`workbench-chat.${lang}`).workbenchChat.recovery[action], `${lang} ${action}`);
  }
});

const user = (id, text, more = {}) => ({ type: "user", id, text, attachments: [], mentions: [], ...more });
const error = (id, code = "INSUFFICIENT_BALANCE") => ({ type: "error", id, code, message: "", hint: null, retryable: false, scope: "turn" });

test("an error belongs to the message before it, until another one went out", () => {
  const first = user("u1", "one"), items = [first, error("e1")];
  assert.equal(lib.failedMessage(items, "e1"), first);
  assert.equal(lib.failedMessage([...items, user("u2", "two")], "e1"), null);
  assert.equal(lib.failedMessage([error("e1")], "e1"), null);
  assert.equal(lib.failedMessage([user("u1", ""), error("e1")], "e1"), null);
  assert.equal(lib.failedMessage(null, "e1"), null);
});

/** One conversation of the page on a fake backend that answers when told to. */
function conversation(items) {
  const { reactive, ref } = lib, sent = [], opened = [], answers = [], draft = reactive({ text: "", attachments: [] });
  const view = reactive({ id: "s", projectId: "p", title: "", state: "idle", transcript: items, pendingApprovals: [], queue: [], activity: [], tasks: [], engine: { sessionId: "x", slashCommands: [], skills: [], agents: [] } });
  const runtime = {
    accountId: ref("a"), sessions: ref([]), projects: ref([]), api: {}, sessionState: () => ref({ status: "ready", view, error: null }), retrySession() {}, subscribe: () => () => {}, onEvent: () => () => {},
    command: (c) => (sent.push(c), new Promise((done) => answers.push(done)))
  };
  const hooks = { openSettings: (...a) => opened.push(a), openLink: (a) => opened.push([a]) };
  const page = lib.fn_compact("s", { runtime, shell: { draftOf: () => draft }, t: (k) => k, te: () => false, hooks });
  return { page, view, draft, sent, opened, answer: async (value) => { answers.shift()(value); await new Promise((r) => setTimeout(r, 5)); } };
}

test("Retry sends the failed message with its files once, also when it is clicked again before the message shows up", async (t) => {
  const failed = user("u1", "look at this", { attachments: [{ attachmentId: "f1" }], mentions: [{ path: "a.txt", kind: "file" }] });
  const c = conversation([user("u0", "before"), failed, error("e1")]), card = c.view.transcript[2];
  t.after(() => c.page.dispose?.());
  c.draft.text = "something new";
  assert.equal(c.page.retryState(card), "ready");
  c.page.recover(card, "retry"), c.page.recover(card, "retry");
  assert.equal(c.page.retryState(card), "busy");
  await c.answer({ ok: true });
  c.page.recover(card, "retry"), c.page.turnAction("rerun");
  assert.deepEqual(c.sent, [{ type: "message.send", sessionId: "s", text: "look at this", attachmentIds: ["f1"], mentions: [{ path: "a.txt" }] }]);
  assert.equal(c.draft.text, "something new");
  c.view.transcript.push(user("u2", "look at this"));
  assert.equal(c.page.retryState(card), "gone");
  // The second try fails too: its own card sends it again.
  const next = error("e2");
  c.view.transcript.push(next);
  assert.deepEqual([c.page.retryState(card), c.page.retryState(next)], ["gone", "ready"]);
});

test("Retry is off while a turn runs, and on again when the message did not go out", async (t) => {
  const c = conversation([user("u1", "one"), error("e1", "NETWORK_ERROR")]), card = c.view.transcript[1];
  t.after(() => c.page.dispose?.());
  c.view.state = "running";
  assert.equal(c.page.retryState(card), "busy");
  c.page.recover(card, "retry");
  assert.equal(c.sent.length, 0);
  c.view.state = "idle";
  c.page.recover(card, "retry");
  await c.answer({ ok: false, error: { code: "NETWORK_ERROR", message: "no" } });
  assert.deepEqual([c.sent.length, c.page.retryState(card)], [1, "ready"]);
});

test("after a rewind to it, the message that Retry has sent before can be sent again, once", async (t) => {
  for (const again of [(c, card) => c.page.recover(card, "retry"), (c) => c.page.turnAction("rerun")]) {
    const c = conversation([user("u1", "one"), error("e1")]), card = c.view.transcript[1];
    t.after(() => c.page.dispose?.());
    again(c, card);
    await c.answer({ ok: true });
    assert.equal(c.page.retryState(card), "busy");
    c.view.transcript.push(user("u2", "one"));
    await lib.nextTick();
    c.view.transcript.pop();
    await lib.nextTick();
    assert.equal(c.page.retryState(card), "ready");
    again(c, card), again(c, card);
    assert.equal(c.sent.length, 2);
  }
});

test("a command that is sent again leaves no guard behind when no new message comes of it", async (t) => {
  const refused = { ok: false, error: { code: "NETWORK_ERROR", message: "no" } };
  const commands = [["/code-review", "review.run"], ["/deep-review", "deep_review.prepare"], ["!git status", "shell.run"]];
  for (const [text, type] of commands) for (const result of [refused, { ok: true }]) {
    for (const again of [(c, card) => c.page.recover(card, "retry"), (c) => c.page.turnAction("rerun")]) {
      const c = conversation([user("u1", text), error("e1", "NETWORK_ERROR")]), card = c.view.transcript[1], label = `${text} ${result.ok}`;
      t.after(() => c.page.dispose?.());
      again(c, card), again(c, card);
      await new Promise((r) => setTimeout(r, 5));
      again(c, card);
      assert.deepEqual([c.sent.map((x) => x.type), c.page.retryState(card)], [[type], "busy"], label);
      await c.answer(result);
      assert.equal(c.page.retryState(card), "ready", label);
      again(c, card), again(c, card);
      assert.deepEqual(c.sent.map((x) => x.type), [type, type], label);
    }
  }
});

test("a review that is sent again gets only what the user typed, not the file list of the first time", async (t) => {
  const c = conversation([user("u1", "/code-review the tests\n请对当前本地工作区改动执行本地代码审查\n" + "- `a/file.js` (modified, +1 -1)\n".repeat(100)), error("e1", "NETWORK_ERROR")]);
  t.after(() => c.page.dispose?.());
  c.page.recover(c.view.transcript[1], "retry");
  await new Promise((r) => setTimeout(r, 5));
  assert.deepEqual(c.sent.map((x) => [x.type, x.args]), [["review.run", "the tests"]]);
});

test("the sign-in state is read again when an answer fails because of it, once for each failure", async (t) => {
  let reads = 0;
  globalThis.__status.refreshStatus = () => reads++;
  const c = conversation([user("u1", "one")]), add = async (item) => { c.view.transcript.push(item); await lib.nextTick(); return reads; };
  t.after(() => c.page.dispose?.());
  assert.equal(await add(error("e1", "NETWORK_ERROR")), 0);
  assert.equal(await add(error("e2", "AUTH_INVALID")), 1);
  assert.equal(await add(user("u2", "two")), 1);
  assert.equal(await add(error("e3", "AUTH_INVALID")), 2);
});

test("where the other buttons lead", (t) => {
  const c = conversation([user("u1", "one"), error("e1")]), card = c.view.transcript[1], calls = [];
  t.after(() => c.page.dispose?.());
  Object.assign(globalThis.__status, { showSupport: () => calls.push("support"), startLogin: () => calls.push("login") });
  for (const action of ["network_settings", "reinstall", "contact_support", "relogin"]) c.page.recover(card, action);
  assert.deepEqual(c.opened, [["wb-desktop", "wb-network-proxy-row"], ["https://fluxgate.tech/#client"]]);
  assert.deepEqual(calls, ["support", "login"]);
});

test("the balance line: below $2 until closed for a day, at zero always, never when unknown", () => {
  const now = 1e12, hour = 3600e3;
  assert.equal(LOW_BALANCE_USD, 2);
  for (const unknown of [null, undefined, NaN, "1"]) assert.equal(balanceNotice(unknown, 0, now), null);
  assert.deepEqual([2, 1.99, 0.01, 0, -0.3].map((b) => balanceNotice(b, 0, now)), [null, "low", "low", "empty", "empty"]);
  assert.deepEqual([balanceNotice(1, now - 23 * hour, now), balanceNotice(1, now - 24 * hour, now), balanceNotice(0, now, now)], [null, "low", "empty"]);
});

test("the balance is read once a minute at most, and the last wish is not lost", () => {
  let now = 0, runs = 0;
  const timers = [], pass = (ms) => { now += ms; for (const x of timers.splice(0)) x.at <= now ? x.fn() : timers.push(x); };
  const balance = spaced(() => runs++, 60000, { now: () => now, later: (fn, ms) => timers.push({ fn, at: now + ms }) });
  balance.ask(), balance.ask(), balance.ask();
  assert.deepEqual([runs, timers.length], [1, 1]);
  pass(59999);
  assert.equal(runs, 1);
  pass(1);
  assert.deepEqual([runs, timers.length], [2, 0]);
  pass(30000), balance.note(), balance.ask(), pass(59999);
  assert.equal(runs, 2);
  pass(1);
  assert.equal(runs, 3);
});

test("the errors people meet most are said in plain words", () => {
  const codes = ["UPSTREAM_ERROR", "UPSTREAM_OVERLOADED", "RATE_LIMITED", "CONTEXT_TOO_LONG", "ENGINE_START_FAILED", "ENGINE_CRASHED", "ATTACHMENT_UNSUPPORTED"];
  for (const lang of ["zh", "en"]) for (const code of codes) {
    const { title, reason, next, nextRetry } = locale(`workbench-chat.${lang}`).workbenchChat.errors[code];
    for (const text of [title, reason, next, nextRetry ?? next]) {
      assert.ok(text, `${lang} ${code}`);
      assert.doesNotMatch(text, /上游|引擎|速率|upstream|engine|rate limit/i, `${lang} ${code}`);
    }
    // A button is named only where the card has it; `next` also stands where there are no buttons.
    assert.doesNotMatch(next, /[「"]/, `${lang} ${code}`);
    if (nextRetry) {
      assert.ok(nextRetry.includes(locale(`workbench-chat.${lang}`).workbenchChat.recovery.retry), `${lang} ${code}`);
      assert.ok(lib.errorActions({ code, retryable: true }).includes("retry"), code);
    }
    // The reason stands after "title: ".
    if (lang === "en" && !reason.startsWith("Claude")) assert.match(reason, /^[a-z]/, code);
  }
});

test("the words", () => {
  const zh = locale("workbench-chat.zh").workbenchChat, account = locale("account.zh").account, e = zh.errors.CONVERSATION_RECORD_MISSING;
  assert.equal(`${e.reason}。${e.next}。`, "这个对话的记录已经不在，不能接着聊。内容还可以查看，请新建会话。");
  assert.ok(!Object.values(zh.recovery).includes("网络诊断"));
  assert.deepEqual([account.sessionExpired.title, account.sessionExpired.desc, account.sessionExpired.relogin], ["需要重新登录", "登录已失效。点「重新登录」，再点「在浏览器中登录」，在网页上点「允许」就好，本机的会话都还在。", "重新登录"]);
  assert.equal(locale("workbench-settings.zh").wbSettings.billing.openWebsite, "充值（联系开发者微信）");
  const keys = (o, at = "") => Object.entries(o).flatMap(([k, v]) => v && typeof v === "object" ? keys(v, `${at}${k}.`) : [at + k]).sort();
  for (const part of ["account", "workbench-chat", "workbench-session", "workbench-settings", "workbench-perm", "workbench-approval", "workbench-collab"]) assert.deepEqual(keys(locale(`${part}.zh`)), keys(locale(`${part}.en`)), part);
});
