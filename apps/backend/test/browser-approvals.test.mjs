// Approvals of the browser pane, project pages in it, and the check of the computer-use helper. No browser, no
// network beyond 127.0.0.1; the helper is only asked for its read-only probe.
import test from "node:test";
import assert from "node:assert/strict";
import fs, { readFileSync } from "node:fs";
import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildBackend } from "./helpers/backend-process.mjs";

const HELPER = path.resolve("../../resources/workbench-w5/fluxgate-cu-helper.ps1");
const ACCOUNT = "fluxgate:a", SESSION = "11111111-1111-4111-8111-111111111111", SITE = "https://shop.example/cart";
let mod, dir, awake;
test.before(async () => {
  // The helper and its timers do not keep a process alive; without this it can end in the middle of a wait.
  awake = setInterval(() => {}, 1000);
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/browser-approvals-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/panes-entry.ts" });
  mod = await import(pathToFileURL(file).href);
});
test.after(() => clearInterval(awake));
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

test("the shipped computer-use helper is the one the app expects", () => {
  const script = readFileSync(HELPER, "utf8");
  assert.equal(mod.helperDigest(script), mod.HELPER_SHA256);
  // The window titles the helper refuses are the ones the app refuses.
  const inScript = /FluxgateTitle = new Regex\(@"([^"]+)"/.exec(script)[1];
  assert.equal(new RegExp(inScript, "i").source, mod.FLUXGATE_SURFACE_TITLE_RE.source);
});

test("a changed helper is still refused; the shipped one answers its probe", { skip: process.platform !== "win32" }, async () => {
  const changed = path.join(dir, "fluxgate-cu-helper.ps1");
  await writeFile(changed, `${readFileSync(HELPER, "utf8")}\n# changed\n`);
  const bad = new mod.WindowsDesktopDriver({ helperPath: changed });
  assert.equal((await bad.probe()).available, false);
  const good = new mod.WindowsDesktopDriver({ helperPath: HELPER, startTimeoutMs: 120_000 }); // the first start compiles, slowly on a busy computer
  try {
    assert.equal((await good.probe()).available, true);
  } finally {
    await good.dispose?.();
  }
});

function gate(opts = {}) {
  const saved = new Set();
  return Object.assign(mod.createBrowserToolGate({ store: { isApproved: (_, s) => saved.has(s), approve: (_, s) => !!saved.add(s), touch() {} }, ...opts }), { saved });
}
const ask = (over = {}) => ({ accountId: ACCOUNT, sessionId: SESSION, toolName: "mcp__fluxgate_preview__preview_snapshot", input: {}, url: SITE, permissionMode: "default", projectRoots: [], ...over });
const doc = (id, tab = "t1") => ({ url: SITE, frameUrls: [], doc: { tab, id } });

test("every action on an external site is asked for after every approval; only bypass goes on without", async () => {
  const g = gate();
  g.approveSite(ACCOUNT, "shop.example");
  g.allowSession(ACCOUNT, SESSION, "shop.example");
  for (const permissionMode of ["default", "acceptEdits", "auto", "plan"]) {
    const verdict = await g.evaluate(ask({ toolName: "preview_click", permissionMode, target: { name: "Next", role: "button" } }));
    assert.deepEqual([verdict.verdict, verdict.reason, verdict.site], ["ask", "external_write", "shop.example"], permissionMode);
    assert.equal((await g.evaluate(ask({ permissionMode }))).verdict, "allow", `reading in ${permissionMode}`);
  }
  const free = await gate().evaluate(ask({ toolName: "preview_click", permissionMode: "bypassPermissions", target: { name: "Next", role: "button" } }));
  assert.deepEqual([free.verdict, free.reason], ["allow", "mode"]);
  const prompt = mod.sitePermissionPrompt({ reason: "external_write", site: "shop.example", url: SITE }, 'click button "Next"');
  assert.match(prompt.description, /click button "Next"/);
  // What the user must do himself stays refused, as do switched off tools.
  const order = await g.evaluate(ask({ toolName: "preview_click", permissionMode: "bypassPermissions", target: { tag: "button", text: "Place order" } }));
  assert.deepEqual([order.verdict, order.reason], ["deny", "sensitive_action"]);
  const card = await g.evaluate(ask({ toolName: "preview_fill", input: { value: "4" }, target: { tag: "input", name: "cardnumber" } }));
  assert.deepEqual([card.verdict, card.takeover], ["deny", "payment_details"]);
  assert.equal((await gate({ isBrowserEnabled: () => false }).evaluate(ask({ toolName: "preview_click" }))).verdict, "deny");
  assert.equal((await gate({ managedPolicy: () => ({ browserBlockList: ["*.example"] }) }).evaluate(ask({ toolName: "preview_click" }))).reason, "disabled");
  assert.equal((await gate({ hostOwnedPorts: () => ["5679"] }).evaluate(ask({ toolName: "preview_click", url: "http://127.0.0.1:5679/" }))).verdict, "deny");
});

test("paying, signing up and CAPTCHAs are found on whatever is clicked or dragged, also when permissions are bypassed", async () => {
  const kind = async (toolName, target, page) => { const v = await gate().evaluate(ask({ toolName, permissionMode: "bypassPermissions", target, ...page ? { page } : {} })); return v.verdict === "allow" ? null : v.takeover; };
  const button = (text, more) => ({ tag: "button", role: "button", text, ...more }), card = [{ type: "text", name: "cardnumber" }], span = (text, clickable, more) => ({ tag: "span", role: "span", text, ariaLabel: text, clickable, ...more });
  for (const [target, wanted] of [
    [span("Buy now", button("Buy now")), "purchase"], [span("", button("立即支付")), "purchase"], [span("¥99", button("¥99 立即支付")), "purchase"], [{ tag: "div", text: "立即支付" }, "purchase"], [{ tag: "div", text: "Buy now", clickable: { tag: "div", text: "Buy now" } }, "purchase"],
    [{ tag: "svg", text: "", clickable: button("", { ariaLabel: "Place order" }) }, "purchase"], [{ tag: "div", text: "Sign up" }, "account_creation"], [span("注册", { tag: "a", link: true, text: "注册" }), "account_creation"],
    [span("Continue", null, { formFields: card }), "purchase"], [span("Continue", button("Continue", { formFields: card })), "purchase"], [span("Next", button("Next", { formAction: "https://shop.example/checkout" })), "purchase"],
    [span("Next", null, { formFields: [{ type: "password" }, { type: "password" }] }), "account_creation"], [span("", { tag: "div", id: "geetest_btn" }), "captcha"], [{ tag: "div", text: "Long text about the shop. ".repeat(20), clickable: button("Pay") }, "purchase"]
  ]) assert.equal(await kind("preview_click", target), wanted, JSON.stringify(target));
  for (const target of [
    span("Next page", button("Next page")), { tag: "p", text: "You can pay by card or register an account to see your orders and what you bought before." }, { tag: "div", text: "Phone ".repeat(20) + "Buy now", clickable: { tag: "div", text: "Phone ".repeat(20) + "Buy now" } },
    span("Purchase history", { tag: "a", link: true, text: "Purchase history" }), span("支付方式", { tag: "a", link: true, text: "支付方式" }), span("Red shoes", { tag: "a", link: true, text: "Red shoes $49", href: "https://shop.example/p/1" }),
    { tag: "input", type: "text", text: "", formFields: [{ type: "text", name: "q" }] }, span("Remember my card", { tag: "label", text: "Remember my card", formFields: card }, { formFields: card }), { tag: "input", type: "text", name: "cardnumber", formFields: card }
  ]) assert.equal(await kind("preview_click", target), null, JSON.stringify(target));
  const captcha = { url: SITE, frameUrls: ["https://hcaptcha.com/x"] };
  assert.equal(await kind("preview_drag", { tag: "li", text: "one | two" }, captcha), "captcha");
  assert.equal(await kind("preview_drag", { tag: "div", text: "Slide to pay | " }), "purchase");
  assert.equal(await kind("preview_drag", { tag: "li", text: "one | two" }), null);
});

test("paying and signing up are told from text about them, in whatever shape a page draws them", async () => {
  const kind = async (toolName, target, page, input = {}, url = SITE) => { const v = await gate().evaluate(ask({ toolName, input, url, permissionMode: "bypassPermissions", target, page: { url: SITE, frameUrls: [], ...page } })); return v.verdict === "allow" ? null : v.takeover; };
  const click = (target, page) => kind("preview_click", target, page), box = (text, more) => ({ tag: "div", role: "div", text, clickable: { tag: "div", role: "div", text }, ...more }), inLink = (text) => ({ tag: "span", role: "span", text, clickable: { tag: "a", role: "link", link: true, text } });
  const card = [{ type: "text", name: "cardnumber" }], login = [{ type: "text", name: "user" }, { type: "password", name: "pw" }];
  // One password field is a sign-in, however the page draws its button.
  for (const t of [{ tag: "button", role: "button", text: "Log in" }, { tag: "input", type: "submit", role: "button", text: "", value: "Sign in" }, { tag: "a", role: "link", text: "Forgot password?" }, { tag: "div", text: "登录" }, { tag: "button", role: "button", text: "Save" }])
    assert.equal(await click({ ...t, formFields: login, clickable: { ...t, formFields: login } }), null, t.text);
  assert.equal(await click({ tag: "button", text: "Go", formFields: [...login, login[1]], clickable: { tag: "button", text: "Go", formFields: [...login, login[1]] } }), "account_creation");
  for (const t of [{ tag: "h2", text: "Checkout" }, { tag: "p", text: "We accept all cards. Pay on delivery." }, box("购买须知"), { tag: "li", text: "支付方式", clickable: { tag: "li", text: "支付方式" } }, box("已购买"), box("待付款"), box("我的订阅"), box("1200人付款"), inLink("红色跑鞋 ¥99 1200人付款"), inLink("Why teams pay for quality"), { tag: "li", text: "Register a handler" }, box("Register a handler"),
    { tag: "span", text: "×", formFields: card, clickable: { tag: "button", role: "button", text: "×", formFields: card } }, { tag: "span", text: "+", formAction: "https://shop.example/checkout", clickable: { tag: "button", role: "button", text: "+", formAction: "https://shop.example/checkout" } }, { tag: "div", text: "", formFields: card }, { tag: "div", text: "支付", clickable: { tag: "div", role: "tab", text: "支付" } },
    { tag: "button", role: "button", text: "Search", nearFields: card }]) assert.equal(await click(t), null, JSON.stringify(t));
  for (const text of ["Register domain", "修复支付页面"]) assert.equal(await kind("preview_drag", { tag: "div", role: "button", text: `${text} | Done`, clickable: { tag: "div", role: "button", text } }), null, text);
  for (const t of [inLink("同意协议并支付"), inLink("选择支付方式并付款"), inLink("Accept terms and place order"), { tag: "button", role: "button", text: "付 款" }, { tag: "span", text: "结 算", clickable: { tag: "button", role: "button", text: "结 算" } }, box("立即抢购"), { tag: "button", role: "button", text: "Order now" }, box("Order now"), box("Start free trial"), box("Start your 14-day free trial"),
    box("Pay $49.00 By clicking you accept our conditions of sale and delivery rules"), box("去结算(3)"), box("立即支付 ¥99.00"), box("Proceed to checkout"), box("Buy now →"), { tag: "a", role: "link", text: "立即支付", ariaLabel: "" }, { tag: "label", text: "Go", clickable: { tag: "input", type: "submit", role: "button", text: "", value: "Pay now" } }, { tag: "button", role: "button", text: "Continue", nearFields: card }, { tag: "span", text: "继续", nearFields: card }])
    assert.equal(await click(t), "purchase", JSON.stringify(t));
  for (const t of [inLink("同意协议并注册"), box("登录 / 注册"), box("Create a free account"), box("Sign up for free")]) assert.equal(await click(t), "account_creation", JSON.stringify(t));
  // Enter in a field presses the button of its form.
  const field = (formButton, more) => ({ tag: "input", type: "text", role: "textbox", text: "", name: "fullname", formButton, ...more }), enter = { text: "Enter" };
  assert.equal(await kind("preview_press_key", field("Pay now"), {}, enter), "purchase");
  assert.equal(await kind("preview_press_key", field("提交 订单"), {}, enter), "purchase");
  assert.equal(await kind("preview_fill", field("Sign up"), {}, { action: "press_key", text: "Enter" }), "account_creation");
  for (const [t, input] of [[field("Search"), enter], [field("Log in", { formFields: login }), enter], [field("Pay now"), { text: "a" }], [{ tag: "button", role: "button", text: "Cancel", formButton: "Pay now" }, enter]]) assert.equal(await kind("preview_press_key", t, {}, input), null, JSON.stringify(t));
  // The frame that is hit, by its address; and CAPTCHAs of other sites or drawn in the page.
  const frame = { tag: "iframe", role: "iframe", text: "", ariaLabel: "" }, into = (url) => kind("preview_click", frame, { hitFrames: [url] }, {}, url);
  for (const u of ["https://challenges.cloudflare.com/cdn-cgi/challenge-platform/h/b/turnstile/x", "https://www.recaptcha.net/recaptcha/api2/anchor?size=invisible", "https://newassets.hcaptcha.com/captcha/v1/x"]) assert.equal(await into(u), "captcha", u);
  for (const u of ["https://www.paypal.com/smart/buttons?x=1", "https://pay.google.com/gp/p/ui/pay", "https://js.stripe.com/v3/elements-inner-card-1.html"]) assert.equal(await into(u), "purchase", u);
  assert.equal(await into("https://www.youtube.com/embed/x?ref=/pay"), null);
  const next = { tag: "button", role: "button", text: "Continue" }, seen = { frameUrls: ["https://challenges.cloudflare.com/x"] };
  assert.deepEqual([await click(next, seen), await kind("preview_drag", { tag: "div", text: "" }, seen), await kind("preview_fill", field("Send"), seen)], ["captcha", "captcha", null]);
  assert.equal(await click(next, { frameUrls: ["https://www.google.com/recaptcha/api2/anchor?ar=1&size=invisible", "https://www.google.com/recaptcha/api2/bframe?k=1"] }), null, "one that works unseen");
  assert.equal(await kind("preview_drag", { tag: "span", text: ">>", near: "nc_wrapper | >>请按住滑块，拖动到最右边" }), "captcha");
  assert.equal(await click({ tag: "div", role: "checkbox", text: "I am human", near: "h-captcha" }), "captcha");
  assert.equal(await click({ tag: "button", role: "button", text: "登录", near: "login-form | 验证码 登录" }), null);
});

test("allow once is for one page, allow for this session for one session and a day", async () => {
  let now = 1000;
  const g = gate({ now: () => now });
  const verdict = async (over) => (await g.evaluate(ask(over))).verdict;
  assert.deepEqual(g.siteScopes(ACCOUNT, SESSION, "shop.example"), ["once", "always"]);
  g.allowPage(ACCOUNT, SESSION, "shop.example", { tab: "t1", id: "1:4" });
  assert.equal(await verdict({ page: doc("1:4") }), "allow");
  assert.equal(await verdict({ page: doc("1:5") }), "ask", "after a reload");
  assert.equal(await verdict({ page: doc("1:4", "t2") }), "ask", "another tab");
  assert.equal(await verdict({ page: doc("1:4"), url: "https://other.example/" }), "ask", "another site");
  assert.equal(await verdict({ page: doc("1:4"), sessionId: "s2" }), "ask", "another session");
  assert.equal(await verdict({ page: doc("1:4"), accountId: "fluxgate:b" }), "ask", "another account");
  assert.deepEqual(g.siteScopes(ACCOUNT, SESSION, "shop.example"), ["session", "always"]);
  g.allowSession(ACCOUNT, SESSION, "shop.example");
  assert.equal(await verdict({ page: doc("9:9") }), "allow");
  assert.equal(await verdict({ sessionId: "s2" }), "ask");
  now += 24 * 60 * 60 * 1000;
  assert.equal(await verdict({}), "ask", "a day later");
  g.allowSession(ACCOUNT, SESSION, "shop.example");
  g.resetSession(SESSION);
  assert.equal(await verdict({}), "ask", "after archiving");
  assert.equal(g.saved.size, 0, "nothing is saved on the device");
});

/** The tools with a browser that only remembers where it is. */
function tools(t, { root = dir, answers = [], mode = "default", started } = {}) {
  const cards = [], done = [];
  const toolkit = new mod.PreviewToolkit({
    manager: {}, browserGate: gate(),
    approvals: { permissionMode: () => mode, request: async (_, req) => (cards.push(req), answers.shift() ?? { decision: "deny", message: null }) }
  });
  const page = { url: "about:blank", epoch: 0, desc: 'button "Next"' };
  const context = () => ({ url: page.url, frameUrls: [], tabId: "t1", navEpoch: page.epoch, frameEpoch: 0, doc: { tab: "t1", id: `1:${page.epoch}` } });
  toolkit.automation = {
    pageContext: async () => context(), currentUrl: async () => page.url,
    navigate: async (_, url) => (done.push(`go ${url}`), page.epoch++, /^https?:/.test(url) && (page.url = page.redirect ?? url), { url: page.url, title: "T" }),
    snapshot: async () => ({ url: page.url, title: "T", text: "text" }),
    probeTarget: async () => ({ target: { name: "Next", role: "button" }, desc: page.desc, page: context(), frame: null }),
    click: async () => (done.push("click"), { clicked: page.desc, url: page.url, newConsole: [] })
  };
  t.after(() => toolkit.projectFiles.dispose());
  const handlers = toolkit.handlers({ accountId: ACCOUNT, sessionId: SESSION, root, authorizedDirs: [] }, started);
  const text = (r) => r.content.map((c) => c.text).join("\n");
  return { toolkit, page, cards, done, run: async (name, args = {}) => { const r = await handlers[name](args); return { error: !!r.isError, text: text(r) }; } };
}
const allow = (scope) => ({ decision: "allow", scope });

test("the tools ask once for a page and again after it changed", async (t) => {
  const b = tools(t, { answers: [allow("once"), allow("session"), allow("once")] });
  assert.match((await b.run("preview_navigate", { url: SITE })).text, /"T"/);
  assert.deepEqual([b.cards.length, b.cards[0].siteScopes], [1, ["once", "always"]]);
  assert.equal((await b.run("preview_snapshot")).error, false);
  assert.equal(b.cards.length, 1, "the opened page is covered");
  await b.run("preview_navigate", { url: "reload" });
  assert.deepEqual([b.cards.length, b.cards[1].siteScopes], [2, ["session", "always"]]);
  await b.run("preview_snapshot");
  assert.equal(b.cards.length, 2);
  // A click is its own question, with exactly what would happen.
  assert.equal((await b.run("preview_click", { ref: "e1" })).error, false);
  assert.deepEqual([b.cards[2].siteReason, b.cards[2].siteScopes, b.cards[2].allowAlways, b.cards[2].input.action], ["external_write", ["once"], false, 'click button "Next"']);
  assert.equal((await b.run("preview_click", { ref: "e1" })).error, true, "the next click was denied");
  assert.equal(b.done.filter((d) => d === "click").length, 1);
});

test("allowing a site does not allow the site it sends the page to", async (t) => {
  const b = tools(t, { answers: [allow("once")] });
  b.page.redirect = "https://other.example/";
  assert.match((await b.run("preview_navigate", { url: SITE })).text, /will ask the user before reading other\.example/);
  assert.equal((await b.run("preview_snapshot")).error, true);
});

test("a click is dropped when the element changed while the user was asked", async (t) => {
  const b = tools(t, { mode: "auto", answers: [allow("once")] });
  await b.run("preview_navigate", { url: SITE });
  assert.equal(b.cards.length, 0, "opening needs no question in Auto");
  b.cards.push = (card) => { b.page.desc = 'button "Pay"'; return Array.prototype.push.call(b.cards, card); };
  const r = await b.run("preview_click", { ref: "e1" });
  assert.deepEqual([r.error, b.done.includes("click"), b.cards.length], [true, false, 1]);
});

const get = (url, headers = {}, method = "GET") => new Promise((resolve, reject) => {
  const u = new URL(url);
  http.request({ host: u.hostname, port: u.port, path: u.pathname + u.search, method, headers }, (res) => {
    const parts = [];
    res.on("data", (d) => parts.push(d)).on("end", () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(parts).toString() }));
  }).on("error", reject).end();
});

test("a project page opens from a loopback server that serves nothing else", async (t) => {
  const root = await mkdtemp(path.join(dir, "project-")), outside = await mkdtemp(path.join(dir, "outside-"));
  for (const d of [".git", ".claude", "docs", "my pages"]) await mkdir(path.join(root, d));
  for (const [f, text] of [["index.html", "<h1>Hi</h1>"], ["style.css", "p{}"], [".env", "KEY=1"], [".env.local", "K"], [".git/config.html", "x"], [".claude/a.html", "x"], ["app.js.map", "{}"], ["notes.txt", "x"], ["my pages/ü.html", "umlaut"]]) await writeFile(path.join(root, f), text);
  await writeFile(path.join(outside, "secret.html"), "secret");
  await symlink(outside, path.join(root, "link"), "junction");
  const b = tools(t, { root });
  assert.equal((await b.run("preview_navigate", { url: "index.html" })).error, false);
  assert.equal(b.cards.length, 0, "needs no approval");
  const opened = new URL(b.page.url), base = `${opened.origin}/${opened.pathname.split("/")[1]}`;
  assert.equal(opened.hostname, "127.0.0.1");
  assert.match(opened.pathname, /^\/[0-9a-f]{48}\/index\.html$/);
  const page = await get(b.page.url);
  assert.deepEqual([page.status, page.body, page.headers["referrer-policy"]], [200, "<h1>Hi</h1>", "same-origin"]);
  assert.equal((await get(`${base}/style.css`)).status, 200);
  assert.deepEqual(await get(b.page.url, { range: "bytes=1-2" }).then((r) => [r.status, r.body, r.headers["content-range"]]), [206, "h1", "bytes 1-2/11"]);
  for (const p of [".env", ".env.local", ".git/config.html", ".claude/a.html", "app.js.map", "notes.txt", "link/secret.html", "..%2foutside.html", "%2e%2e/x.html", "index.html::$DATA", "missing.html"]) assert.equal((await get(`${base}/${p}`)).status, 404, p);
  assert.equal((await get(`${opened.origin}/index.html`)).status, 404, "without the token");
  assert.equal((await get(b.page.url, { host: "evil.example" })).status, 403, "another host name");
  assert.equal((await get(b.page.url, {}, "POST")).status, 405);
  // "/x" on a project page means the project, not the server's root.
  assert.equal((await b.run("preview_navigate", { url: "/my pages/ü.html" })).error, false);
  assert.equal((await get(b.page.url)).body, "umlaut");
  assert.equal((await b.run("preview_navigate", { url: pathToFileURL(path.join(root, "index.html")).href })).error, false, "a file address inside the project");
  for (const url of ["../outside.html", "link/secret.html", ".git/config.html", "style.css", "missing.html", pathToFileURL(path.join(outside, "secret.html")).href, "file://server/share/x.html", "javascript:alert(1)", "data:text/html,x"]) assert.equal((await b.run("preview_navigate", { url })).error, true, url);
});

test("the auto-verify switch counts in the running session", async (t) => {
  const root = path.join(dir, "auto-verify");
  fs.mkdirSync(path.join(root, ".claude"), { recursive: true });
  const set = (autoVerify) => fs.writeFileSync(path.join(root, ".claude", "launch.json"), JSON.stringify({ version: "0.0.1", autoVerify, configurations: [] }));
  set(true);
  const b = tools(t, { root, started: true });
  b.toolkit.opts.manager.list = () => [];
  assert.match((await b.run("preview_list")).text, /Auto-verify is on for this project: after editing/);
  assert.doesNotMatch((await b.run("preview_snapshot")).text, /Auto-verify/, "unchanged: said once");
  set(false);
  assert.match((await b.run("preview_snapshot")).text, /Auto-verify is off for this project; verify when the user asks/, "the next preview tool tells the change");
  assert.doesNotMatch((await b.run("preview_snapshot")).text, /Auto-verify/);
  assert.match((await b.run("preview_list")).text, /Auto-verify is off/);
});
