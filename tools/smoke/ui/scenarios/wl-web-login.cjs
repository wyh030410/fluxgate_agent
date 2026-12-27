// Signing in through the website: the browser is opened with a request, the page's answer connects the app, the window
// closes by itself and the app comes to the front; errors, "use a key" and back, cancelling, and the question whose
// sessions these are. The first time the browser opens without another click. Before that: the start screen.
// The page itself is tested in fluxgate-server; here its answer is made the same way. No browser is started.
const { webcrypto } = require("node:crypto");
const path = require("node:path");
const { ipcMain } = require("electron");
const { D, dialogOpen, goTo, logoutFromMenu, mockKeys, openLoginDialog, seen, splashGone, status, submitKey } = require("./lib.cjs");

const T = (id) => `[data-testid="${id}"]`;
const enc = (bytes) => Buffer.from(bytes).toString("base64url");
async function answer(link, content) {
  const { subtle } = webcrypto, q = new URLSearchParams(new URL(link).hash.slice(1)), salt = Buffer.from(q.get("s"), "base64url"), curve = { name: "ECDH", namedCurve: "P-256" };
  const theirs = await subtle.importKey("raw", Buffer.from(q.get("k"), "base64url"), curve, false, []);
  const mine = await subtle.generateKey(curve, false, ["deriveBits"]);
  const shared = await subtle.importKey("raw", await subtle.deriveBits({ name: "ECDH", public: theirs }, mine.privateKey, 256), "HKDF", false, ["deriveKey"]);
  const key = await subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt, info: Buffer.from("fluxgate-login-1") }, shared, { name: "AES-GCM", length: 256 }, false, ["encrypt"]);
  const iv = webcrypto.getRandomValues(new Uint8Array(12));
  const data = Buffer.from(await subtle.encrypt({ name: "AES-GCM", iv, additionalData: salt }, key, Buffer.from(JSON.stringify(content))));
  const r = await fetch(`http://127.0.0.1:${q.get("p")}/login?s=${q.get("s")}&e=${enc(await subtle.exportKey("raw", mine.publicKey))}&d=${enc(Buffer.concat([iv, data]))}`, { redirect: "manual" });
  return r.headers.get("location")?.split("#")[1];
}

module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, keys = await mockKeys();
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, name)); await ui.sleep(300); } };
  const wait = (expression, timeout = 10000) => ui.waitFor(expression, { timeout, every: 200 }).then(() => true, () => false);
  const text = (selector) => ui.js(`document.querySelector(${JSON.stringify(selector)})?.innerText ?? null`);
  const closed = () => wait(`!document.querySelector('${D("dialog")}')`, 25000);
  const asked = [];
  /** Every request for a new attempt that the page has sent, with its answer; the answer can be held back. */
  const watchLogins = (delay = 0) => ui.js(`(() => {
    window.__delay = ${delay};
    if (window.__logins) return true;
    const real = window.fetch;
    window.__logins = [];
    window.fetch = async (...a) => {
      const login = /\\/integration\\/login$/.test(String(a[0]?.url ?? a[0])) && window.__logins.push({}), r = await real(...a);
      if (login) { const b = await r.clone().json(); window.__logins[login - 1] = b.data ?? b; await new Promise((done) => setTimeout(done, window.__delay)); }
      return r;
    };
    return true;
  })()`);
  const logins = () => ui.js("window.__logins");
  const next = async (n) => { for (let i = 0; i < 40 && asked.length <= n; i++) await ui.sleep(150); return asked[n]; };
  let shown = 0;
  /** Press the button; the address the browser was asked to open. */
  const start = async () => { const n = asked.length; await ui.click(T("web-login-start")); return next(n); };
  const gone = (link) => answer(link, { key: keys.A, user: 7 }).then(() => false, () => true);

  // ── the start screen: one button, in the language of the app
  const splash = () => ui.waitFor(seen('.splash-actions-slot.is-visible [data-testid="splash-login-btn"]'), { timeout: 30000 });
  await splash();
  for (const [lang, label] of [["en", "Log in or sign up"], ["zh", "登录 / 注册"]]) {
    await ui.js(`(localStorage.setItem("fluxgate-agent:locale", "${lang}"), sessionStorage.clear(), setTimeout(() => location.reload(), 50), true)`);
    await ui.sleep(2500);
    await splash();
    for (const [w, h] of [[900, 640], [1440, 900]]) {
      ui.win().setContentSize(w, h);
      await wait(`innerWidth === ${w}`, 5000);
      await ui.sleep(500);
      const pill = await ui.js(`(() => {
        const all = [...document.querySelectorAll(".splash-pill-btn")], b = all[0].getBoundingClientRect(), l = all[0].querySelector(".splash-pill-label"), t = document.createRange();
        t.selectNodeContents(l);
        const r = t.getBoundingClientRect(), c = all[0].querySelector(".splash-pill-circle").getBoundingClientRect();
        return { count: all.length, signup: !!document.querySelector('[data-testid="splash-signup-btn"]'), text: l.innerText, font: getComputedStyle(l).fontFamily, body: getComputedStyle(document.body).fontFamily, width: b.width, middle: Math.abs(b.x + b.width / 2 - innerWidth / 2), clear: r.left > b.left && r.right < c.left, lines: t.getClientRects().length };
      })()`);
      ui.check(`start screen, ${lang}, ${w}x${h}: one button, centred, its text whole and not in a serif`, pill.count === 1 && !pill.signup && pill.text === label && !/(^|[ ,"])(serif|songti|simsun|georgia)/i.test(pill.font) && pill.width >= 200 && pill.middle < 1.5 && pill.clear && pill.lines === 1, pill);
      await shot(`wl-0-start-${lang}-${w}.png`);
    }
  }

  // ── nobody has connected here before: one click opens the browser
  await watchLogins(2500);
  await ui.click(T("splash-login-btn"));
  ui.check("the window offers the browser, not a key", await wait(seen(T("web-login-start"))) && !(await ui.js(seen(D("input")))) && !(await ui.js(seen(D("submit")))));
  await wait("window.__logins[0]?.url");
  await ui.click(D("other-way"));
  await wait(seen(D("input")));
  await ui.sleep(3500);
  ui.check("changing to a key before the answer is there leaves no attempt running", (await logins()).length === 1 && await gone((await logins())[0].url) && await ui.js(seen(D("input"))));
  await ui.click(D("other-way"));
  await ui.sleep(700);
  ui.check("coming back does not open the browser by itself", (await logins()).length === 1 && await text(T("web-login-start")) === "在浏览器中登录");
  await ui.click(D("cancel"));
  await closed();
  await ui.click(T("splash-login-btn"));
  await wait("window.__logins[1]?.url");
  await ui.click(D("cancel"));
  await closed();
  await ui.sleep(3500);
  ui.check("cancelling before the answer is there ends the attempt", (await logins()).length === 2 && await gone((await logins())[1].url) && !(await ui.js(seen(D("dialog")))));
  await watchLogins(0);
  await ui.click(T("splash-login-btn"));
  // The app opens https addresses of the site only, and the site of this run is a loopback mock: so the window shows the
  // address. Further down a handler stands in for the browser.
  ui.check("one click on the start screen starts it; when the browser does not open, the address is shown", await wait(`/connect\\.html#p=/.test(document.querySelector('${T("web-login-url")}')?.innerText)`) && await ui.js(seen(T("web-login-url"))));
  await ui.sleep(1500);
  ui.check("with one request", (await logins()).length === 3, (await logins()).length);
  await shot("wl-1-start.png");
  await ui.click(D("other-way"));
  ui.check("a key can still be pasted", await wait(seen(D("input"))) && await ui.js(seen(D("submit"))));
  await shot("wl-2-key.png");
  await ui.click(D("other-way"));
  ui.check("and back", await wait(seen(T("web-login-start"))));

  await ui.click(D("cancel"));
  await closed();

  // ── only a page of the app can bring its window to the front
  const show = ipcMain._invokeHandlers.get("studio:show-window"), contents = ui.win().webContents, url = contents.getURL();
  const answers = [await show({ sender: {}, senderFrame: { url } }), await show({ sender: contents, senderFrame: { url } }), await ui.js("window.studioDesktop.showWindow()")];
  ui.check("a stranger or a frame may not bring the window to the front, the page may", answers.slice(0, 2).every((a) => a?.ok === false && a.error === "FORBIDDEN") && answers[2]?.ok === true, answers);
  ipcMain.removeHandler("studio:show-window");
  ipcMain.handle("studio:show-window", () => { shown++; return { ok: true }; });
  ipcMain.removeHandler("studio:open-external");
  ipcMain.handle("studio:open-external", (_event, url) => { asked.push(url); return { ok: true }; });
  await ui.click(T("splash-login-btn"));
  let link = await next(0);
  ui.check("the browser is asked for the page of the site, with the request behind the #", /^http:\/\/127\.0\.0\.1:\d+\/connect\.html#p=\d+&k=[\w-]{87}&s=[\w-]{22}&x=\d{10}$/.test(link ?? ""), link);
  ui.check("the window says that it waits", await wait(`/允许/.test(document.querySelector('${T("web-login-note")}').innerText)`));
  await shot("wl-3-waiting.png");
  await answer(link, { key: "sk-unknown-key-000000000000", user: 7 });
  ui.check("a refused key is an error, and it can be tried again", await wait(`document.querySelector('${D("error")}').innerText.includes("重新登录")`) && await ui.js(seen(T("web-login-start"))), await text(D("error")));
  await ui.sleep(700);
  ui.check("after an error nothing starts by itself, and the browser stays in front", asked.length === 1 && shown === 0, { asked: asked.length, shown });
  const old = await start();
  link = await start();
  ui.check("opening the browser again makes a new request", old !== link && await answer(old, { key: keys.A, user: 7 }).then(() => false, () => true));
  ui.check("the page is told that it worked", (await answer(link, { key: keys.A, user: 7 })) === "done");
  ui.check("the window closes by itself and the app is signed in", await closed() && (await status(ui)).logged_in);
  ui.check("the app comes to the front, once", shown === 1, shown);
  await splashGone(ui);
  const mine = (await status(ui)).account.id;

  await logoutFromMenu(ui);
  await openLoginDialog(ui);
  const before = asked.length;
  await ui.sleep(1500);
  ui.check("with an account on this computer nothing starts by itself", asked.length === before && await text(T("web-login-start")) === "在浏览器中登录" && await ui.js(seen(T("web-login-choose-again"))));
  await shot("wl-3-known.png");
  link = await start();
  await ui.click(D("cancel"));
  ui.check("cancelling ends the attempt", await closed() && await answer(link, { key: keys.A, user: 7 }).then(() => false, () => true) && !(await status(ui)).logged_in && shown === 1);

  await openLoginDialog(ui);
  await answer(await start(), { key: keys.B, user: 8 });
  ui.check("another person signs in without a question and gets other sessions", await closed() && (await status(ui)).account.id !== mine);
  await logoutFromMenu(ui);
  await openLoginDialog(ui);
  await answer(await start(), { key: keys.A, user: 7 });
  ui.check("the first person is recognised", await closed() && (await status(ui)).account.id === mine);

  // Someone who has always pasted a key signs in with the browser for the first time.
  await logoutFromMenu(ui);
  await openLoginDialog(ui);
  shown = 0;
  await submitKey(ui, keys.CANARY);
  await wait(seen(D("accounts")), 15000);
  await ui.click(`${D("account")}[value="new"]`);
  await ui.click(D("submit"));
  await wait(seen(D("confirm")));
  await ui.click(D("submit"));
  await closed();
  const pasted = (await status(ui)).account.id;
  ui.check("a pasted key does not bring the app to the front: it is there", shown === 0, shown);
  await logoutFromMenu(ui);
  await openLoginDialog(ui);
  await answer(await start(), { key: keys.A2, user: 9 });
  ui.check("then the app asks whose sessions to use", await wait(seen(D("accounts"))) && pasted !== mine && shown === 1, shown);
  await shot("wl-4-whose.png");
  await ui.click(D("cancel"));
  ui.check("back leads to the browser button", await wait(seen(T("web-login-start"))) && !(await status(ui)).logged_in);
  await answer(await start(), { key: keys.A2, user: 9 });
  await wait(seen(D("accounts")));
  await ui.click(`${D("account")}[value="${pasted}"]`);
  await ui.click(D("submit"));
  await wait(seen(D("confirm")));
  await ui.click(D("submit"));
  ui.check("the answer counts", await closed() && (await status(ui)).account?.id === pasted);
  await logoutFromMenu(ui);
  await openLoginDialog(ui);
  await ui.click(T("web-login-choose-again"));
  await answer(await start(), { key: keys.A2, user: 9 });
  ui.check("asked again on request; only this person's entry and a new one are offered", await wait(seen(D("accounts"))) && (await ui.js(`[...document.querySelectorAll('${D("account")}')].map((e) => e.value).join()`)) === `${pasted},new`);
  await ui.click(`${D("account")}[value="new"]`);
  await ui.click(D("submit"));
  await wait(seen(D("confirm")));
  await ui.click(D("cancel"));
  await ui.click(D("cancel"));
  ui.check("back twice: signed out, nothing changed", await wait(seen(T("web-login-start"))) && !(await status(ui)).logged_in);
  await ui.click(D("cancel"));
  await closed();
  const page = await ui.js("document.documentElement.outerHTML");
  ui.check("no key in the page", Object.values(keys).every((k) => !page.includes(k)));
};
