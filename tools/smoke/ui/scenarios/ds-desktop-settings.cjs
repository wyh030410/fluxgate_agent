// Settings > Desktop: updates of a build without a feed, the system-wide shortcut (played by the harness, nothing is
// registered on this computer), the certificates of a company network made for this run, and /context after a restart.
const fs = require("node:fs");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const { firstTurn, goTo, loginFromWelcome, seen, send } = require("./lib.cjs");

const T = (id) => `[data-testid="${id}"]`;
const profile = process.env.FLUXGATE_STUDIO_USER_DATA, run = `${profile}-run`;
const openssl = ["D:/Git/mingw64/bin/openssl.exe", "C:/Program Files/Git/mingw64/bin/openssl.exe", "openssl"].find((f) => spawnSync(f, ["version"], { windowsHide: true }).status === 0);
const PASSWORD = "scenario pass phrase";

module.exports = async (ui) => {
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(run, `ds-${name}.png`)); await ui.sleep(300); } };
  const width = async (w) => { ui.win().setContentSize(w, 860); await ui.sleep(700); };
  const setting = async (key) => (await ui.api("/api/v1/workbench/settings")).body?.data?.machine?.[key];
  const text = (id) => ui.js(`document.querySelector('${T(id)}')?.innerText ?? null`);
  const center = async (id) => { await ui.js(`document.querySelector('${T(id)}').scrollIntoView({ block: "center" })`); await ui.sleep(400); };
  const openDesktop = async () => {
    for (let i = 0; i < 4 && !(await ui.js(seen(T("settings-dialog")))); i++) {
      if (!(await ui.js(seen(T("account-menu-settings"))))) await ui.click(T("sidebar-account-btn"));
      await ui.sleep(800);
      await ui.click(T("account-menu-settings")).catch(() => {});
      await ui.waitFor(seen(T("settings-dialog")), { timeout: 3000 }).catch(() => {});
    }
    await ui.click(T("settings-tab-wb-desktop"));
    await ui.waitFor(seen(T("wb-network-authority-row")));
  };
  const context = async () => {
    await send(ui, "/context");
    return ui.waitFor(`[...document.querySelectorAll('[data-context-report][aria-busy=false]')].at(-1)?.innerText`, { timeout: 40000 }).catch(() => null);
  };

  if (process.env.FLUXGATE_UI_PHASE === "2") {
    // ── after a restart ──
    await ui.waitFor(seen(T("sidebar-account-btn")), { timeout: 60000 });
    ui.check("the shortcut is registered again at start", await (async () => { for (let i = 0; i < 50 && !ui.shortcuts.held.has("Ctrl+Shift+K"); i++) await ui.sleep(200); return ui.shortcuts.held.has("Ctrl+Shift+K"); })(), ui.shortcuts.log);
    const id = fs.readFileSync(path.join(run, "ds-session"), "utf8");
    await goTo(ui, `/workbench/${id}`);
    await ui.waitFor(seen(T("workbench-composer-input")));
    const card = await context();
    ui.check("/context after a restart is a new report, not an earlier one", !!card && /引擎报告|Engine report/.test(card) && !/上次|Earlier/.test(card), card);
    await shot("context-after-restart");
    // The shortcut from inside a session.
    ui.shortcuts.press("Ctrl+Shift+K");
    ui.check("the shortcut leaves the session for a new one", !!(await ui.waitFor(`${seen(T("workbench-new-session-draft"))} && document.activeElement?.matches('${T("workbench-composer-input")}')`).catch(() => false)));
    await openDesktop();
    ui.check("the authority is still in use", /Example Corp Root CA/.test(await text("wb-network-authority-line")), await text("wb-network-authority-line"));
    ui.check("so is the client certificate with its password", /laptop/.test(await text("wb-network-client-line")), await text("wb-network-client-line"));
    await center("wb-network-authority-row");
    await ui.click(T("wb-network-authority-remove"));
    await ui.click(T("wb-network-client-remove"));
    await ui.waitFor(`!document.querySelector('${T("wb-network-client-remove")}') && !document.querySelector('${T("wb-network-authority-remove")}')`);
    ui.check("removed: no copy is left", !fs.readdirSync(profile, { recursive: true }).some((f) => String(f).endsWith("company-ca.pem")));
    await center("wb-desktop-shortcut-row");
    await ui.click(T("wb-desktop-shortcut-toggle"));
    await ui.sleep(700);
    ui.check("switched off: given back", ui.shortcuts.held.size === 0 && (await setting("desktop.globalShortcut")) === null, ui.shortcuts.log);
    return;
  }

  await loginFromWelcome(ui, "A");
  await ui.waitFor(seen(T("workbench-composer-input")));
  await firstTurn(ui, "hello");
  fs.writeFileSync(path.join(run, "ds-session"), (await ui.js("location.pathname + location.hash")).match(/[0-9a-f-]{36}/)[0]);

  // ── updates ──
  ui.check("nothing is registered before the user asks for it", ui.shortcuts.log.length === 0, ui.shortcuts.log);
  await width(1400);
  await openDesktop();
  await shot("top-1400");
  await center("wb-desktop-update-manual-row");
  ui.check("no switch that promises updates", !(await ui.js(seen(T("wb-desktop-auto-update-toggle")))) && /\d+\.\d+\.\d+/.test(await text("wb-desktop-update-manual-row")), await text("wb-desktop-update-manual-row"));
  await shot("updates-1400");

  // ── the shortcut ──
  await center("wb-desktop-shortcut-row");
  ui.shortcuts.taken.add("Ctrl+Alt+Space");
  await ui.click(T("wb-desktop-shortcut-toggle"));
  await ui.waitFor(`/占用|Another program/.test(document.querySelector('${T("wb-desktop-shortcut-line")}').innerText)`);
  ui.check("a combination of another program is said to be taken", ui.shortcuts.held.size === 0);
  await shot("shortcut-taken-1400");
  await ui.click(T("wb-desktop-shortcut-keys"));
  await ui.sleep(300);
  await shot("shortcut-recording-1400");
  const line = () => text("wb-desktop-shortcut-line");
  await ui.press("K", { modifiers: ["control"] });
  ui.check("one modifier key is not enough", /至少两个|at least two/.test(await line()), await line());
  await ui.press("D", { modifiers: ["control", "shift"] });
  ui.check("a combination of the app itself is refused", /别的用途|already uses/.test(await line()), await line());
  await ui.press("Escape");
  ui.check("Esc ends the recording, not the settings", (await ui.js(seen(T("settings-dialog")))) && (await setting("desktop.globalShortcut")) === "Ctrl+Alt+Space");
  await ui.click(T("wb-desktop-shortcut-keys"));
  await ui.press("K", { modifiers: ["control", "shift"] });
  await ui.sleep(700);
  ui.check("the new combination is saved and works", (await setting("desktop.globalShortcut")) === "Ctrl+Shift+K" && ui.shortcuts.held.has("Ctrl+Shift+K") && ui.shortcuts.held.size === 1, ui.shortcuts.log);
  for (const w of [1100, 900]) { await width(w); await center("wb-desktop-shortcut-row"); await shot(`shortcut-${w}`); }
  // From the settings, and again from the home page with text already typed.
  const draftReady = `!document.querySelector('${T("settings-dialog")}') && ${seen(T("workbench-new-session-draft"))} && document.activeElement?.matches('${T("workbench-composer-input")}')`;
  ui.shortcuts.press("Ctrl+Shift+K");
  ui.check("pressed: the settings close and a new session waits for text", !!(await ui.waitFor(draftReady).catch(() => false)));
  await ui.type("half a thought");
  ui.shortcuts.press("Ctrl+Shift+K");
  await ui.sleep(800);
  ui.check("pressed again: the text typed so far stays", /half a thought/.test(await ui.js(`(() => { const e = document.querySelector('${T("workbench-composer-input")}'); return e.value ?? e.innerText; })()`)) && !!(await ui.js(draftReady)));
  await shot("shortcut-pressed-900");
  for (let i = 0; i < 14; i++) await ui.press("Backspace");

  // ── certificates ──
  const dir = path.join(run, "certificates"), at = (n) => path.join(dir, n);
  fs.mkdirSync(dir, { recursive: true });
  const ssl = (...args) => { const r = spawnSync(openssl, args, { cwd: dir, encoding: "utf8", windowsHide: true, env: { ...process.env, MSYS_NO_PATHCONV: "1" } }); if (r.status !== 0) throw new Error(r.stderr); };
  fs.writeFileSync(at("c.cnf"), "[req]\ndistinguished_name=dn\nprompt=no\nx509_extensions=ca\n[dn]\nCN=Example Corp Root CA\n[ca]\nbasicConstraints=critical,CA:TRUE\n");
  ssl("req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "300", "-keyout", "ca.key", "-out", "example-corp-root.pem", "-config", "c.cnf");
  ssl("req", "-new", "-newkey", "rsa:2048", "-nodes", "-subj", "/CN=laptop-0815.example.test", "-keyout", "laptop.key", "-out", "laptop.csr", "-config", "c.cnf");
  ssl("x509", "-req", "-in", "laptop.csr", "-CA", "example-corp-root.pem", "-CAkey", "ca.key", "-CAcreateserial", "-days", "300", "-out", "laptop.pem");
  ssl("pkcs8", "-topk8", "-in", "laptop.key", "-out", "laptop-locked.key", "-passout", `pass:${PASSWORD}`);
  await width(1400);
  await openDesktop();
  await center("wb-network-authority-row");
  ui.pick.path = at("laptop.pem");
  await ui.click(T("wb-network-authority-choose"));
  await ui.waitFor(seen(T("wb-network-authority-error")));
  ui.check("a file that is not an authority is refused in words", /IT/.test(await text("wb-network-authority-error")), await text("wb-network-authority-error"));
  await shot("certificate-refused-1400");
  ui.pick.path = at("example-corp-root.pem");
  await ui.click(T("wb-network-authority-choose"));
  await ui.waitFor(`/Example Corp Root CA/.test(document.querySelector('${T("wb-network-authority-line")}').innerText)`);
  // Two dialogs: the certificate, then its key.
  ui.pickFolder(at("laptop.pem"));
  ui.pick.path = at("laptop-locked.key");
  await ui.click(T("wb-network-client-choose"));
  await ui.waitFor(seen(T("wb-network-client-password-row")));
  await ui.click(T("wb-network-client-password"));
  await ui.type("wrong");
  await ui.press("Enter");
  await ui.waitFor(seen(T("wb-network-client-error")));
  await shot("client-password-1400");
  await ui.js(`document.querySelector('${T("wb-network-client-password")}').select()`);
  await ui.type(PASSWORD);
  await ui.press("Enter");
  await ui.waitFor(`/laptop-0815/.test(document.querySelector('${T("wb-network-client-line")}').innerText)`);
  ui.pick.path = null;
  ui.check("the password field is gone and the row says what is not covered", !(await ui.js(seen(T("wb-network-client-password-row")))) && /Claude/.test(await text("wb-network-client-line")), await text("wb-network-client-line"));
  for (const w of [1400, 1100, 900]) { await width(w); await center("wb-network-client-row"); await shot(`certificates-${w}`); }
  const holds = fs.readdirSync(profile, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).filter((f) => { try { return fs.readFileSync(path.join(f.parentPath, f.name)).includes(PASSWORD); } catch { return false; } });
  ui.check("no file of the profile holds the password in clear", holds.length === 0, holds.map((f) => f.name));
};
