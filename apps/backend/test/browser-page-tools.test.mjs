// The preview tools for keys, scrolling, page size, waiting, requests, dragging, tabs and scripts: what the site gate
// makes of each, and what reaches the page. The browser is a fake behind the real bridge between app and backend.
import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildBackend } from "./helpers/backend-process.mjs";

const ACCOUNT = "fluxgate:a", SESSION = "11111111-1111-4111-8111-111111111111", SHOP = "https://shop.example/cart", LOCAL = "http://localhost:5173/";
let mod, dir;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/page-tools-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/panes-entry.ts" });
  mod = await import(pathToFileURL(file).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

/** A page that answers the scripts of the tools with `state` and remembers the input it got. */
class FakePage extends EventEmitter {
  constructor(url, state) {
    super();
    this.mainFrame = { framesInSubtree: (state.otherFrames ?? []).map((url) => ({ url, parent: {} })), frames: (state.inFrames ?? []).map((v) => ({ executeJavaScript: async () => v && JSON.stringify(v) })) };
    this.url = url; this.state = state; this.sent = []; this.once = () => this;
    const debug = (this.debugger = new EventEmitter());
    debug.isAttached = () => !!debug.on2; debug.attach = () => { debug.on2 = true; }; debug.detach = () => { debug.on2 = false; };
    debug.sendCommand = async (method, params) => this.answer(method, params);
  }
  isDestroyed() { return false; }
  event(method, params) { this.debugger.emit("message", {}, method, params); }
  answer(method, p) {
    if (method === "Page.getFrameTree") return { frameTree: { frame: { id: "main", url: this.url }, childFrames: (this.state.frames ?? []).map((url) => ({ frame: { id: url, url } })) } };
    if (method === "Page.createIsolatedWorld") return { executionContextId: 7 };
    if (method === "Page.captureScreenshot" && this.state.shot) return this.sent.push([method, p]), { data: this.state.shot };
    if (method === "Page.getLayoutMetrics" && this.state.metrics) return this.state.metrics;
    if (method === "Network.getResponseBody") return { body: this.state.body ?? "" };
    if (method !== "Runtime.evaluate") return this.sent.push([method, p]), {};
    const s = p.expression;
    if (/fieldOf/.test(s) && p.returnByValue === false) return { result: { objectId: "field-1" } };
    const value = p.replMode ? (this.sent.push(["script", s]), this.state.result)
      : /const query = norm/.test(s) ? { url: this.url, ...this.state.found ?? { total: 0, list: [] } }
      : /no_field/.test(s) ? this.state.field ?? { error: "no_field", desc: 'button "Go"' }
      : /el\.files\]\.map\(\(f\) => f\.name\) : null/.test(s) ? this.state.held ?? []
      : /left: scrollX/.test(s) ? { width: 1000, height: 800, left: 0, top: this.state.top ?? 0 }
      : /r\.el\.scrollIntoView/.test(s) ? { x: 100, y: 200, width: 60, height: 30, desc: 'button "Go"' }
      : /labels: all/.test(s) ? { labels: this.state.labels ?? [], fields: this.state.fields ?? [], texts: this.state.texts ?? [], forms: this.state.forms ?? [] }
      : /activeElement/.test(s) ? this.state.focus ?? { target: null, desc: null, frame: null }
      : /error: 'apart'/.test(s) ? { from: { x: 1, y: 1 }, to: { x: 50, y: 90 }, target: { tag: "li", text: "one | two" }, desc: 'listitem "one"', toDesc: 'listitem "two"', covered: null, frame: this.state.frame ?? null }
      : /scrollingElement/.test(s) ? { x: 5, y: 5, width: 100, height: 500, desc: 'button "Menu"', frame: this.state.frame ?? null, box: "page", at: { left: 0, top: this.sent.some(([m, q]) => m.startsWith("Input") && q.type === "mouseWheel") ? 400 : 0, maxLeft: 0, maxTop: 900 } }
      : /innerWidth, h:/.test(s) ? { url: this.url, w: 375, h: 812 }
      : { url: this.url, title: "T", ready: "complete", text: this.state.text ?? "" };
    return { result: { type: typeof value, value } };
  }
}
const allow = (scope) => ({ decision: "allow", scope });
function setup(t, { url = SHOP, answers = [], access = () => ({ directories: [], deny: [] }), mode = "default", pane = {}, resizePng, ...state } = {}) {
  const page = new FakePage(url, state), tabs = [{ tabId: "t1", url, title: "Cart" }], calls = [], cards = [], sizes = [], saved = new Set();
  let active = "t1";
  const app = mod.createPreviewAutomationHost({ resizePng, pane: {
    open: (_, u) => (calls.push(["open", u]), active = `t${tabs.length + 1}`, tabs.push({ tabId: active, url: u, title: "" }), { ok: true, tab: tabs.at(-1) }),
    list: () => ({ ok: true, tabs, activeTabId: active }), navigate: (_, id, u) => (calls.push(["navigate", id, u]), page.url = u, { ok: true, tab: tabs[0] }),
    command: (_, id, op) => (calls.push([op, id]), { ok: true }), webContentsOf: () => page, isShown: () => true,
    emulate: async (_s, _t, size) => (sizes.push(size), { ok: true }), ...pane
  } });
  // The two ends of the parent port.
  const child = new EventEmitter(), port = new EventEmitter();
  child.postMessage = (m) => setImmediate(() => port.emit("message", { data: structuredClone(m) }));
  port.postMessage = (m) => setImmediate(() => child.emit("message", structuredClone(m)));
  app.attach(child);
  const toolkit = new mod.PreviewToolkit({
    readAccess: access, manager: {}, browser: mod.createParentPortBrowserHost(port), browserGate: mod.createBrowserToolGate({ store: { isApproved: (_, s) => saved.has(s), approve: (_, s) => !!saved.add(s), touch() {} } }),
    approvals: { permissionMode: () => mode, request: async (_, req) => (cards.push(req), answers.shift() ?? { decision: "deny", message: null }) }
  });
  toolkit.automation.opts = { settleMs: 1, loadTimeoutMs: 50 };
  t.after(async () => { await toolkit.automation.dispose(); toolkit.projectFiles.dispose(); });
  const handlers = toolkit.handlers({ accountId: ACCOUNT, sessionId: SESSION, root: dir, authorizedDirs: [] });
  return { page, tabs, calls, cards, sizes, saved, toolkit, input: () => page.sent.filter(([m]) => m.startsWith("Input.") || m === "script"), run: async (name, args = {}, call) => { const r = await handlers[name](args, call); return { error: !!r.isError, text: r.content.map((c) => c.text).join("\n") }; } };
}

test("each tool is offered and has its class at the site gate", () => {
  const kinds = Object.fromEntries(mod.PAGE_TOOL_NAMES.map((n) => [n, mod.classifyBrowserAction(`mcp__fluxgate_preview__${n}`, {}).kind]));
  assert.deepEqual(kinds, { preview_scroll: "read", preview_press_key: "write", preview_hover: "read", preview_drag: "write", preview_resize: "read", preview_wait: "read", preview_network: "read", preview_tabs: "read", preview_eval: "write", preview_find: "read", preview_zoom: "read", preview_upload: "write" });
  for (const n of mod.PAGE_TOOL_NAMES) assert.ok(mod.PREVIEW_TOOL_NAMES.includes(n) && mod.PREVIEW_AUTO_ALLOWED.includes(n), n);
});

const ACTS = [["preview_press_key", { key: "Enter" }, "key_page"], ["preview_drag", { fromSelector: "#a", toSelector: "#b" }, "drag"], ["preview_eval", { script: "document.title" }, "script"], ["preview_click", { selector: "button", button: "right" }, null]];
const LOOKS = [["preview_scroll", { direction: "down" }, "scroll"], ["preview_hover", { selector: "button" }, "hover"], ["preview_resize", { preset: "mobile" }, "resize"], ["preview_wait", { seconds: 0.1 }, "wait"], ["preview_network", {}, "network"], ["preview_find", { query: "cart" }, "find"], ["preview_zoom", { selector: "button" }, "zoom"]];

test("on an external site acting is asked for every time; a refusal does nothing; bypass goes on without", async (t) => {
  for (const [name, args] of ACTS.slice(0, 3)) {
    const b = setup(t, { mode: "bypassPermissions", result: "x" }), r = await b.run(name, args);
    assert.deepEqual([r.error, b.cards.length, b.input().length > 0], [false, 0, true], `${name}: ${r.text}`);
  }
  for (const mode of ["default", "auto"]) for (const [name, args, step] of ACTS.slice(0, 3)) {
    const b = setup(t, { mode, result: "x" });
    b.saved.add("shop.example");
    assert.equal((await b.run(name, args)).error, true, name);
    assert.deepEqual([b.cards.length, b.cards[0].siteReason, b.cards[0].siteScopes, b.cards[0].allowAlways, b.cards[0].input.step.kind], [1, "external_write", ["once"], false, step], `${name} ${mode}`);
    assert.equal(b.input().length, 0, `${name}: nothing reached the page`);
  }
});

test("looking needs the site's approval once; on a local page nothing is asked", async (t) => {
  for (const [name, args, step] of LOOKS) {
    const no = setup(t, {});
    assert.equal((await no.run(name, args)).error, true, name);
    assert.deepEqual([no.cards[0].siteReason, no.cards[0].input.step.kind, no.input().length, no.sizes.length], ["unapproved_site", step, 0, 0], name);
    const yes = setup(t, { answers: [allow("once")], shot: "PIC" });
    assert.equal((await yes.run(name, args)).error, false, name);
    assert.equal((await yes.run(name, args)).error, false, name);
    assert.equal(yes.cards.length, 1, name);
  }
  for (const [name, args] of [...LOOKS, ...ACTS.slice(0, 3)]) {
    const b = setup(t, { url: LOCAL, result: 3, shot: "PIC" });
    const r = await b.run(name, args);
    assert.deepEqual([r.error, b.cards.length], [false, 0], `${name}: ${r.text}`);
  }
});

test("keys go to the page as the user would press them; the clipboard stays the user's", async (t) => {
  const b = setup(t, { url: LOCAL, focus: { target: { tag: "input" }, desc: 'textbox "Search"', frame: null } });
  assert.match((await b.run("preview_press_key", { key: "ctrl+a", repeat: 2 })).text, /Pressed Ctrl\+a × 2 on textbox "Search"/);
  assert.deepEqual(b.input().map(([, p]) => [p.type, p.key, p.modifiers]), [["rawKeyDown", "a", 2], ["keyUp", "a", 2], ["rawKeyDown", "a", 2], ["keyUp", "a", 2]]);
  assert.deepEqual([mod.parseKey("Enter").text, mod.parseKey("shift+a").text, mod.parseKey("+").code, mod.parseKey("ctrl++").key, mod.parseKey("F5").keyCode], ["\r", "A", "Equal", "+", 116]);
  const before = b.input().length;
  for (const key of ["ctrl+v", "ctrl+C", "meta+x", "shift+Insert", "shift+Delete", "ctrl+shift+v", "meta+r", "hyper+a", "Bogus"]) assert.equal((await b.run("preview_press_key", { key })).error, true, key);
  assert.equal(b.input().length, before);
  // Enter and Space on a button are clicks: buying stays with the user.
  for (const key of ["Enter", "Space"]) {
    const shop = setup(t, { mode: "bypassPermissions", focus: { target: { tag: "button", text: "Place order" }, desc: 'button "Place order"', frame: null } });
    assert.match((await shop.run("preview_press_key", { key })).text, /buying something/);
    assert.deepEqual([shop.cards.length, shop.input().length], [0, 0], key);
  }
});

test("a key is dropped when the focus moved while the user was asked", async (t) => {
  const b = setup(t, { focus: { target: { tag: "input" }, desc: 'textbox "A"', frame: null } });
  b.cards.push = (card) => { b.page.state.focus = { target: { tag: "input" }, desc: 'textbox "B"', frame: null }; return Array.prototype.push.call(b.cards, card); };
  b.toolkit.opts.approvals.request = async (_, req) => (b.cards.push(req), allow("once"));
  const r = await b.run("preview_press_key", { key: "x" });
  assert.deepEqual([r.error, b.input().length], [true, 0], r.text);
});

test("scrolling uses the wheel and says where the page is", async (t) => {
  const b = setup(t, { url: LOCAL });
  assert.match((await b.run("preview_scroll", { direction: "down", amount: 400 })).text, /Scrolled down\. Page at 400 of 900 px/);
  assert.ok(b.input().some(([, p]) => p.type === "mouseWheel" && p.deltaY === 400));
  assert.equal((await b.run("preview_scroll", {})).error, true);
});

test("a hover over an embedded frame is judged by the frame's site", async (t) => {
  const b = setup(t, { url: LOCAL, frame: { tag: "iframe", src: "https://ads.example/x", href: null, sameOrigin: false }, frames: ["https://ads.example/x"] });
  assert.equal((await b.run("preview_hover", { selector: "iframe" })).error, true);
  assert.deepEqual([b.cards[0].site, b.input().length], ["ads.example", 0]);
  assert.match((await b.run("preview_drag", { fromSelector: "#a", toSelector: "#b" })).text, /embedded frame/);
});

test("page sizes: presets, own sizes and the colour scheme", async (t) => {
  const b = setup(t, { url: LOCAL });
  await b.run("preview_resize", { preset: "mobile", colorScheme: "dark" });
  await b.run("preview_resize", { width: 1000, height: 700 });
  await b.run("preview_resize", { preset: "desktop" });
  assert.deepEqual(b.sizes, [{ width: 375, height: 812, mobile: true }, { width: 1000, height: 700, mobile: false }, null]);
  assert.ok(b.page.sent.some(([m, p]) => m === "Emulation.setEmulatedMedia" && p.features[0].value === "dark"));
  for (const bad of [{}, { width: 400 }, { preset: "mobile", width: 400, height: 400 }]) assert.equal((await b.run("preview_resize", bad)).error, true);
  // The app checks again what the backend sends.
  const cdp = await b.toolkit.opts.browser.attach(SESSION, "t1");
  await assert.rejects(cdp.emulate({ size: { width: 1, height: 1, mobile: false } }), /not a valid page size/);
  await assert.rejects(cdp.send("Emulation.setDeviceMetricsOverride", {}), /not allowed/);
  await assert.rejects(cdp.send("Network.getCookies", {}), /not allowed/);
});

test("a page drawn smaller than its size is pictured at its size, without a clip", async (t) => {
  const steps = [], clip = { x: 0, y: 0, width: 1600, height: 1000, scale: 0.5 };
  let drawn = 0.25;
  const b = setup(t, { shot: "RAW", resizePng: (...a) => (steps.push(a), "SMALL"), pane: { drawnScale: () => drawn, atFullSize: async (_, run) => { steps.push("full"); const r = await run(); steps.push("fit"); return r; } } });
  const cdp = await b.toolkit.opts.browser.attach(SESSION, "t1"), take = (params) => cdp.send("Page.captureScreenshot", { format: "png", ...params });
  assert.deepEqual([await take({ clip }), steps.splice(0)], [{ data: "SMALL" }, ["full", "fit", ["RAW", 800, 500]]]);
  assert.deepEqual([await take({}), steps.splice(0)], [{ data: "RAW" }, ["full", "fit"]]);
  assert.ok(b.page.sent.every(([, p]) => !p?.clip));
  // A part of the page is cut out of the full picture, also when the page is scrolled.
  b.page.state.metrics = { cssVisualViewport: { pageX: 0, pageY: 300, clientWidth: 1600, clientHeight: 1000 } };
  assert.deepEqual([await take({ clip: { x: 400, y: 800, width: 160, height: 100, scale: 4 } }), steps.splice(0)], [{ data: "SMALL" }, ["full", "fit", ["RAW", 640, 400, { x: 0.25, y: 0.5, width: 0.1, height: 0.1 }]]]);
  drawn = 1;
  assert.deepEqual([await take({ clip }), steps], [{ data: "RAW" }, []]);
  assert.deepEqual(b.page.sent.at(-1)[1].clip, clip);
});

test("a wide page that is scrolled is pictured where it is", async (t) => {
  const b = setup(t, { url: LOCAL, shot: "PIC", metrics: { cssVisualViewport: { pageX: 0, pageY: 900, clientWidth: 2800, clientHeight: 1000 } } });
  await b.run("preview_screenshot");
  assert.deepEqual(b.page.sent.at(-1)[1].clip, { x: 0, y: 900, width: 2800, height: 1000, scale: 0.5 });
});

test("waiting ends with the text, reports when it does not come, and stops with the turn", async (t) => {
  const b = setup(t, { url: LOCAL, text: "Loading" });
  setTimeout(() => { b.page.state.text = "Orders"; }, 300);
  assert.match((await b.run("preview_wait", { text: "Orders", textGone: "Loading", seconds: 5 })).text, /It happened after/);
  const late = await b.run("preview_wait", { text: "Never", seconds: 0.3 });
  assert.deepEqual([late.error, /did not happen/.test(late.text)], [true, true]);
  const stop = new AbortController();
  setTimeout(() => stop.abort(), 100);
  assert.match((await b.run("preview_wait", { text: "Never", seconds: 30 }, { signal: stop.signal })).text, /stopped/);
});

test("requests: only the page's own, without headers or sign-in values, and the failed ones on demand", async (t) => {
  const b = setup(t, { url: LOCAL, body: '{"error":"no"}' });
  await b.run("preview_network");
  const wire = [], on = b.toolkit.automation.pages.values().next().value;
  on.cdp.on("Network.requestWillBeSent", (p) => wire.push(p));
  const req = (id, url, type = "Fetch") => b.page.event("Network.requestWillBeSent", { requestId: id, frameId: "main", type, timestamp: 1, request: { url, method: "GET", headers: { authorization: "Bearer SECRET" }, postData: "SECRET" } });
  const res = (id, status) => { b.page.event("Network.responseReceived", { requestId: id, timestamp: 1.1, response: { status, headers: { "set-cookie": "SECRET" }, mimeType: "application/json" } }); b.page.event("Network.loadingFinished", { requestId: id, timestamp: 1.2 }); };
  req("1", `${LOCAL}ok?access_token=abc&q=1`), res("1", 200), req("2", `${LOCAL}orders`), res("2", 500), req("3", "https://api.example/x"), b.page.event("Network.loadingFailed", { requestId: "3", timestamp: 2, errorText: "net::ERR_FAILED" });
  await new Promise((r) => setTimeout(r, 30));
  assert.doesNotMatch(JSON.stringify(wire), /SECRET/);
  const all = await b.run("preview_network");
  assert.match(all.text, /\[n1\] GET 200 fetch http:\/\/localhost:5173\/ok\?access_token=REDACTED&q=1 200 ms/);
  const failed = (await b.run("preview_network", { failedOnly: true })).text;
  assert.deepEqual([/\[n2\] GET 500/.test(failed), /FAILED \(net::ERR_FAILED\).*api\.example/.test(failed), /n1/.test(failed)], [true, true, false], failed);
  assert.match((await b.run("preview_network", { requestId: "n2" })).text, /\{"error":"no"\}/);
  // Another site in the same tab: the requests of the first are not told there.
  b.page.url = "http://localhost:9999/";
  b.page.event("Page.frameNavigated", { frame: { id: "main", url: b.page.url } });
  await new Promise((r) => setTimeout(r, 30));
  assert.match((await b.run("preview_network")).text, /No requests recorded/);
  assert.equal((await b.run("preview_network", { requestId: "n2" })).error, true);
});

test("tabs: a page that may not be read shows only its site; closing one asks", async (t) => {
  const b = setup(t, { url: LOCAL });
  b.tabs.push({ tabId: "t2", url: "https://shop.example/account?id=42", title: "Ivan's account" });
  const list = (await b.run("preview_tabs", { op: "list" })).text;
  assert.match(list, /1 \(selected\): http:\/\/localhost:5173\/ "Cart"\n2: shop\.example \(not allowed yet\)/);
  assert.doesNotMatch(list, /42|Ivan/);
  assert.equal((await b.run("preview_tabs", { op: "select", tab: 2 })).error, false);
  assert.equal((await b.run("preview_tabs", { op: "close", tab: 2 })).error, true);
  assert.deepEqual([b.cards.length, b.cards[0].input.step.kind, b.calls], [1, "close_tab", [["activate", "t2"]]]);
  assert.equal((await b.run("preview_tabs", { op: "close", tab: 1 })).error, false);
  assert.equal((await b.run("preview_tabs", { op: "close", tab: 9 })).error, true);
  // A refused address leaves no empty tab.
  b.calls.length = 0;
  assert.equal((await b.run("preview_tabs", { op: "new", url: "https://shop.example/" })).error, true);
  assert.deepEqual(b.calls, [["open", "about:blank"], ["close", "t3"]]);
});

test("a script is shown in full; pages for paying or signing up get none", async (t) => {
  const script = `${"/* long */ ".repeat(300)}document.title`;
  const b = setup(t, { answers: [allow("once")], result: { a: 1 } });
  const r = await b.run("preview_eval", { script });
  assert.deepEqual([r.error, b.cards[0].input.step.text, /"a": 1/.test(r.text)], [false, script, true], r.text);
  // A script that reads is kept only from a CAPTCHA; one that can press, from what the page would do.
  const act = "document.forms[0].submit()", read = "[...document.querySelectorAll('.clickable')].map((e) => e.onclick)";
  for (const [state, reads] of [[{ labels: [{ tag: "button", text: "Place order" }] }, true], [{ fields: [{ type: "text", name: "cardnumber" }] }, true], [{ fields: [{ type: "password" }, { type: "password" }] }, true], [{ forms: [{ formAction: "https://shop.example/signup", formFields: [], text: "" }] }, true], [{ frames: ["https://hcaptcha.com/x"] }, false]]) for (const script of [act, read]) {
    const s = setup(t, { mode: "bypassPermissions", answers: [allow("once")], ...state });
    const r2 = await s.run("preview_eval", { script });
    assert.deepEqual([r2.error, s.cards.length, s.input().length], [!(reads && script === read), 0, +(reads && script === read)], JSON.stringify([state, script]));
  }
  const own = setup(t, { url: "http://192.168.1.20:5173/", mode: "bypassPermissions", labels: [{ tag: "button", text: "Place order" }] });
  assert.equal((await own.run("preview_eval", { script: "document.querySelector('button').click()" })).error, false);
  // A frame of another site is no part of the debugger's tree; the app tells its address.
  const held = setup(t, { mode: "bypassPermissions", otherFrames: ["https://newassets.hcaptcha.com/captcha/v1/x"] });
  for (const [name, args] of ACTS.slice(0, 3)) assert.match((await held.run(name, args)).text, /CAPTCHA/, name);
  assert.equal(held.input().length, 0);
  // Links and boxes that pay count for a script that can press them, not for one that reads.
  for (const [script, texts, fails] of [["document.links[0].click()", ["Home", "Buy now"], true], ["document.querySelector('b')['cl' + 'ick']()", ["立即支付"], true], ["document.title", ["Buy now", "Sign up"], false], ["(function () { return 1; })", ["Buy now"], false], ["document.links[0].click()", ["Purchase history", "支付方式", "Checkout help"], false]]) {
    const s = setup(t, { mode: "bypassPermissions", texts });
    assert.equal((await s.run("preview_eval", { script })).error, fails, script);
  }
  const words = setup(t, { answers: [allow("once")] });
  assert.equal((await words.run("preview_eval", { script: `${" ".repeat(700)}[...document.links].find((a) => a.text === "Buy now").click()` })).error, true);
  assert.equal(words.input().length, 0);
});

test("a key in an embedded frame is judged by what has the focus in there, also in one of another site", async (t) => {
  const url = "https://widgets.example/box", focus = { target: { tag: "iframe", role: "iframe", text: "" }, desc: "iframe", frame: { tag: "iframe", src: url, href: null, sameOrigin: false }, box: { left: 0, top: 0, scale: 1, width: 200, height: 60 } };
  const inside = (text) => ({ url, target: { tag: "button", role: "button", text } });
  for (const [key, inFrames, fails] of [["Enter", [null, inside("Buy now")], true], ["Space", [inside("Buy now")], true], ["Enter", [inside("Next page")], false], ["a", [inside("Buy now")], false], ["Enter", [], false]]) {
    const b = setup(t, { mode: "bypassPermissions", focus, inFrames }), r = await b.run("preview_press_key", { key });
    assert.deepEqual([r.error, b.input().length > 0], [fails, !fails], `${key} ${JSON.stringify(inFrames)}: ${r.text}`);
  }
});

const PNG = (w, h) => { const b = Buffer.alloc(33); b.writeUInt32BE(0x89504e47, 0); b.writeUInt32BE(w, 16); b.writeUInt32BE(h, 20); return b.toString("base64"); };
test("zoom takes a region in pixels of the last screenshot, also on a scrolled page, and only of that picture", async (t) => {
  const b = setup(t, { url: LOCAL, shot: PNG(500, 400), top: 300 }), region = { x: 50, y: 20, width: 100, height: 40 };
  assert.match((await b.run("preview_zoom", region)).text, /take a preview_screenshot/);
  await b.run("preview_screenshot");
  assert.equal((await b.run("preview_zoom", region)).error, false);
  assert.deepEqual(b.page.sent.at(-1)[1].clip, { x: 100, y: 340, width: 200, height: 80, scale: 4 });
  b.page.state.top = 0;
  assert.match((await b.run("preview_zoom", region)).text, /scrolled or changed its size/);
  for (const bad of [{}, { x: 1, y: 2 }, { ...region, selector: "a" }]) assert.equal((await b.run("preview_zoom", bad)).error, true);
  await b.run("preview_zoom", { selector: "button" });
  assert.deepEqual(b.page.sent.at(-1)[1].clip, { x: 92, y: 192, width: 76, height: 46, scale: 4 });
});

const FIELD = { target: { tag: "input", type: "file" }, desc: 'file input "Photo"', multiple: false, folder: false, disabled: false };
const gifts = (b) => b.page.sent.filter(([m]) => m === "DOM.setFileInputFiles").map(([, p]) => p);
test("files go to a page only after the user saw them and the site, on every page; bypass goes on without", async (t) => {
  await writeFile(path.join(dir, "cat.png"), "cat");
  for (const url of [LOCAL, SHOP]) {
    const b = setup(t, { url, mode: "bypassPermissions", field: FIELD }), r = await b.run("preview_upload", { selector: "#photo", files: ["cat.png"] });
    assert.deepEqual([r.error, b.cards.length, gifts(b).length], [false, 0, 1], r.text);
  }
  for (const [url, site] of [[LOCAL, "localhost:5173"], [SHOP, "shop.example"]]) for (const mode of ["default", "auto"]) {
    const no = setup(t, { url, mode, field: FIELD });
    no.saved.add("shop.example");
    assert.equal((await no.run("preview_upload", { selector: "#photo", files: ["cat.png"] })).error, true);
    const card = no.cards[0];
    assert.deepEqual([no.cards.length, card.site, card.siteReason, card.siteScopes, card.allowAlways, card.input.url, card.input.step], [1, site, "external_write", ["once"], false, url, { kind: "upload", target: FIELD.desc, files: [{ name: "cat.png", size: 3 }] }], `${url} ${mode}`);
    assert.equal(gifts(no).length, 0);
    const yes = setup(t, { url, mode, field: FIELD, answers: [allow("once")] });
    const r = await yes.run("preview_upload", { selector: "#photo", files: ["cat.png"] });
    assert.deepEqual([r.error, gifts(yes).map((p) => p.files.map((f) => path.basename(f)))], [false, [["cat.png"]]], r.text);
    // The next one is asked for again.
    await yes.run("preview_upload", { selector: "#photo", files: ["cat.png"] });
    assert.deepEqual([yes.cards.length, gifts(yes).length], [2, 1]);
  }
});

test("only files Claude may read leave the folders, whatever names them", async (t) => {
  const outside = await mkdtemp(path.resolve("test/.generated/outside-")), extra = await mkdtemp(path.resolve("test/.generated/extra-"));
  t.after(() => Promise.all([outside, extra].map((d) => rm(d, { recursive: true, force: true }))));
  await mkdir(path.join(dir, ".git"), { recursive: true }), await mkdir(path.join(dir, "private/deep"), { recursive: true });
  for (const f of [path.join(outside, "secret.txt"), path.join(extra, "ok.txt"), path.join(dir, ".env"), path.join(dir, ".git/config"), path.join(dir, "private/deep/a.txt"), path.join(dir, "cat.png")]) await writeFile(f, "x");
  await symlink(outside, path.join(dir, "link"), "junction");
  const run = async (files, access) => { const b = setup(t, { url: LOCAL, field: { ...FIELD, multiple: true }, answers: [allow("once")], access }), r = await b.run("preview_upload", { selector: "#photo", files }); return [r.error, b.cards.length, gifts(b).length, r.text]; };
  for (const f of [path.join(outside, "secret.txt"), "../" + path.basename(outside) + "/secret.txt", "link/secret.txt", ".env", ".git/config", ".GIT/config", ".env::$DATA", "\\\\server\\share\\a.txt", "missing.txt", "private"])
    assert.deepEqual((await run(["cat.png", f])).slice(0, 3), [true, 0, 0], f);
  const deny = (...rules) => () => ({ directories: [], deny: rules }), abs = dir.replace(/\\/g, "/").replace(/^([A-Za-z]):/, (_x, d) => `/${d.toLowerCase()}`);
  for (const rule of ["Read", "Read(private)", "Read(private/**)", "Read(./private/**)", "Read(/private/**)", `Read(/${abs}/private/**)`, `Read(${dir}\\private\\**)`, "Read(*.txt)", "Read(**/deep/?.txt)", "Read(private/deep/[a-c].txt)", ...process.platform === "win32" ? ["Read(PRIVATE/**)"] : []]) {
    const r = await run(["private/deep/a.txt"], deny(rule));
    assert.deepEqual([r.slice(0, 3), r[3].includes(rule)], [[true, 0, 0], true], rule);
  }
  assert.equal((await run(["private/deep/a.txt"], deny("Read(public/**)", "Read(*.md)", "Bash(rm *)", "Edit(private/**)", "Read(~/private/**)")))[0], false);
  const inExtra = path.join(extra, "ok.txt");
  assert.equal((await run([inExtra]))[0], true);
  assert.equal((await run([inExtra], () => ({ directories: [extra], deny: [] })))[0], false);
  assert.deepEqual((await run(["cat.png"], () => { throw new Error("db gone"); })).slice(0, 3), [true, 0, 0]);
});

test("nothing is given when the file, the rules, the field or the page changed while the user was asked", async (t) => {
  const file = path.join(dir, "draft.txt"), changes = {
    file: () => writeFile(file, "something else"),
    rules: (b) => { b.rules = ["Read(draft.txt)"]; },
    field: (b) => { b.page.state.field = { ...FIELD, desc: 'file input "Passport"' }; },
    page: (b) => { b.page.event("Page.frameNavigated", { frame: { id: "main", url: b.page.url } }); return new Promise((r) => setTimeout(r, 20)); }
  };
  for (const [name, change] of Object.entries(changes)) {
    await writeFile(file, "draft");
    const b = setup(t, { url: LOCAL, field: FIELD, access: () => ({ directories: [], deny: b.rules ?? [] }) });
    b.toolkit.opts.approvals.request = async () => (await change(b), allow("once"));
    const r = await b.run("preview_upload", { selector: "#photo", files: ["draft.txt"] });
    assert.deepEqual([r.error, gifts(b).length], [true, 0], `${name}: ${r.text}`);
  }
});

test("the field decides: one file, no folders, no other element; an unread site tells nothing", async (t) => {
  await writeFile(path.join(dir, "a.txt"), "a"), await writeFile(path.join(dir, "b.txt"), "b");
  const run = async (state, files = ["a.txt"]) => { const b = setup(t, { url: LOCAL, answers: [allow("once")], ...state }); return [(await b.run("preview_upload", { selector: "x", files })).text, b.cards.length]; };
  assert.deepEqual(await run({ field: FIELD }, ["a.txt", "b.txt"]), ['file input "Photo" takes one file.', 0]);
  assert.match((await run({ field: { ...FIELD, folder: true } }))[0], /whole folder/);
  assert.match((await run({}))[0], /button "Go" is no file field/);
  assert.match((await run({ url: SHOP }))[0], /^no file field was found there/);
  const b = setup(t, { url: LOCAL }), cdp = await b.toolkit.opts.browser.attach(SESSION, "t1"), ok = path.join(dir, "a.txt");
  for (const p of [{ files: [ok] }, { files: [], objectId: "o" }, { files: ["a.txt"], objectId: "o" }, { files: ["\\\\srv\\x"], objectId: "o" }, { files: [ok], nodeId: 3 }]) await assert.rejects(cdp.send("DOM.setFileInputFiles", p), /few files of this computer/, JSON.stringify(p));
});

test("a page width chosen by the user is made to fit the panel", () => {
  assert.equal(mod.parseUserSize(null), null);
  for (const bad of ["fit", "constructor", 390, {}, undefined]) assert.equal(mod.parseUserSize(bad), undefined);
  for (const id of ["phone", "tablet", "desktop"]) for (const area of [{ x: 10, y: 20, width: 540, height: 700 }, { x: 0, y: 0, width: 500, height: 200 }, { x: 0, y: 0, width: 1600, height: 900 }]) {
    const size = mod.parseUserSize(id), height = mod.userHeight(size, area), { scale, bounds } = mod.fitEmulation({ ...size, height }, area);
    assert.ok(bounds.x >= area.x && bounds.y >= area.y && bounds.x + bounds.width <= area.x + area.width + 1 && bounds.y + bounds.height <= area.y + area.height + 1, id);
    if (id === "phone") assert.ok(scale >= 0.59, String(scale));
  }
});

test("the icon of a tab: only a small picture", async () => {
  const answer = (type, bytes) => ({ fetch: async () => new Response(new Uint8Array(bytes), { headers: { "content-type": type } }) });
  assert.match(await mod.readIcon(answer("image/png", 10), "https://a.test/i.png"), /^data:image\/png;base64,/);
  assert.equal(await mod.readIcon(answer("text/html", 10), "https://a.test/i.png"), null);
  assert.equal(await mod.readIcon(answer("image/png", 60000), "https://a.test/i.png"), null);
  assert.equal(await mod.readIcon(answer("image/png", 10), "file:///c:/x.png"), null);
});
