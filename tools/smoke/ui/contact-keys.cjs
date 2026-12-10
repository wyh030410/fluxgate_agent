// Electron script (hidden window, no network): real key / mouse event sequences against
// apps/frontend/prebuilt/contact-developer.js on a fixture page with the app's trigger shapes.
// Usage: node_modules/electron/dist/electron.exe tools/smoke/ui/contact-keys.cjs
"use strict";
const { app, BrowserWindow } = require("electron");
const path = require("node:path");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TEXT = "请联系开发者 微信：wyh17808353591";
const results = [];
const check = (name, pass, detail) => results.push({ name, pass: !!pass, detail });

app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false, width: 900, height: 700, webPreferences: { sandbox: true, contextIsolation: true, backgroundThrottling: false } });
  win.webContents.session.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !/^(file|devtools|data):/.test(d.url) }));
  await win.loadFile(path.join(__dirname, "fixtures", "contact-developer.html"));
  const wc = win.webContents;
  wc.focus();
  const js = (c) => wc.executeJavaScript(c, true);
  const press = async (keyCode) => {
    wc.sendInputEvent({ type: "keyDown", keyCode });
    await sleep(15);
    const ch = keyCode === "Enter" ? "\r" : keyCode === "Space" ? " " : null;
    if (ch) { wc.sendInputEvent({ type: "char", keyCode: ch }); await sleep(15); }
    wc.sendInputEvent({ type: "keyUp", keyCode });
    await sleep(80);
  };
  const click = async (sel) => {
    const r = await js(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })()`);
    wc.sendInputEvent({ type: "mouseDown", x: r.x, y: r.y, button: "left", clickCount: 1 });
    await sleep(30);
    wc.sendInputEvent({ type: "mouseUp", x: r.x, y: r.y, button: "left", clickCount: 1 });
    await sleep(120);
  };
  const state = () => js(`(() => { const d = document.querySelector('[data-testid="contact-developer-dialog"]'); return { open: !!d, text: d ? d.querySelector("p").textContent : null, focus: document.activeElement && (document.activeElement.id || document.activeElement.dataset.testid || document.activeElement.tagName), settings: !!document.getElementById("settings"), settingsCloses: window.settingsCloses }; })()`);
  const focus = (sel) => js(`document.querySelector(${JSON.stringify(sel)}).focus()`);
  const reset = async () => { await js(`window.__fluxgateContactDeveloper.close(); document.getElementById("settings")?.remove(); document.body.style.pointerEvents = ""; window.settingsCloses = 0;`); await sleep(50); };

  for (const [name, sel] of [["plain button", "#plain"], ["menu item (selects on keydown)", "#menuitem"], ["menu item (keydown, no preventDefault)", "#menuitem-nopd"]]) {
    for (const key of ["Enter", "Space"]) {
      await reset();
      await focus(sel);
      await press(key);
      await sleep(200);
      let s = await state();
      check(`${name}: ${key} opens the dialog and it stays open`, s.open && s.text === TEXT, s);
      check(`${name}: ${key} leaves focus on 关闭`, s.focus === "contact-developer-close", s.focus);
      await press("Enter");
      s = await state();
      check(`${name}: Enter on 关闭 closes it`, !s.open, s);
      await sleep(100);
      s = await state();
      check(`${name}: closing with Enter does not reopen it`, !s.open, s);
      await focus(sel); await press(key); await sleep(150);
      await press("Space");
      s = await state();
      check(`${name}: Space on 关闭 closes it`, !s.open, s);
      await focus(sel); await press(key); await sleep(150);
      await press("Escape");
      s = await state();
      check(`${name}: Escape closes it`, !s.open, s);
    }
    await reset();
    await click(sel);
    let s = await state();
    check(`${name}: mouse click opens it with the owner's text`, s.open && s.text === TEXT, s);
    await click('[data-testid="contact-developer-close"]');
    s = await state();
    check(`${name}: mouse click on 关闭 closes it`, !s.open, s);
  }

  // Closing with Enter returns focus to the menu trigger; the rest of that key press stays in the dialog.
  await reset();
  await js(`window.accountOpens = 0; document.getElementById("account").setAttribute("aria-expanded", "true"); document.getElementById("menuitem-nopd").focus()`);
  await press("Enter");
  await sleep(150);
  await js(`document.getElementById("account").setAttribute("aria-expanded", "false")`);
  let r = await state();
  check("from a menu: Enter opens the dialog", r.open, r);
  await press("Enter");
  r = await state();
  const reopened = await js("window.accountOpens");
  check("from a menu: Enter on 关闭 closes it, focus returns to the menu trigger", !r.open && r.focus === "account", r);
  check("from a menu: that Enter does not reopen the menu", reopened === 0, reopened);

  // D-3: opened from inside a settings-like modal; a backdrop click closes only the dialog.
  await reset();
  await click("#open-settings");
  await focus("#buy");
  await press("Enter");
  await sleep(150);
  let s = await state();
  check("in settings: Enter on 购买订阅 opens the dialog", s.open && s.settings, s);
  await js(`window.__contactBackdropPoint = true`);
  wc.sendInputEvent({ type: "mouseDown", x: 10, y: 10, button: "left", clickCount: 1 });
  await sleep(30);
  wc.sendInputEvent({ type: "mouseUp", x: 10, y: 10, button: "left", clickCount: 1 });
  await sleep(150);
  s = await state();
  check("in settings: a backdrop click closes only the dialog", !s.open && s.settings && s.settingsCloses === 0, s);
  await press("Escape");
  s = await state();
  check("in settings: the next Escape closes settings", !s.settings, s);
  await reset();
  await click("#open-settings");
  await click("#buy");
  await press("Escape");
  s = await state();
  check("in settings: Escape closes only the dialog", !s.open && s.settings && s.settingsCloses === 0, s);

  let ok = true;
  for (const r of results) { ok = ok && r.pass; console.log(`${r.pass ? "ok  " : "FAIL"} ${r.name}${r.pass ? "" : ` -- ${JSON.stringify(r.detail)}`}`); }
  console.log(ok ? "contact-developer keys: all passed" : "contact-developer keys: FAILED");
  app.exit(ok ? 0 : 1);
});
