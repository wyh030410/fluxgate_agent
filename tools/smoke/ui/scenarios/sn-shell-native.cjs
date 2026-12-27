// The shell around the interface: right-click menu for text, zoom keys, a link that starts a session, the notice for a
// computer without Git, native texts in the chosen language, and errors of the main process while the app runs.
const fs = require("node:fs");
const path = require("node:path");
const { app, ipcMain } = require("electron");
const { firstTurn, gwRequests, loginFromWelcome, seen } = require("./lib.cjs");

const T = (id) => `[data-testid="${id}"]`;
const profile = process.env.FLUXGATE_STUDIO_USER_DATA;

module.exports = async (ui) => {
  // The app must not end in the middle of the scenario.
  const exits = [], exit = app.exit;
  app.exit = (code) => { exits.push(code ?? 0); };
  try { await scenario(ui, exits); } finally { app.exit = exit; }
};
async function scenario(ui, exits) {
  const shot = async (name) => {
    for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(`${profile}-run`, `sn-${name}.png`)); await ui.sleep(300); }
  };
  // Git is there on the computer that runs this: answer as on one without.
  let git = { source: "none", version: null, path: null, ok: false };
  const answer = (channel, fn) => { ipcMain.removeHandler(channel); ipcMain.handle(channel, fn); };
  answer("studio:git-status", () => git);
  answer("studio:reset-git", () => git);
  // The page may have asked before the answer was replaced, and it asks only once: load it again.
  // The welcome page comes once in the life of a window, so wait for it and have it again after that.
  await ui.waitFor(seen('.splash-actions-slot.is-visible [data-testid="splash-login-btn"]'), { timeout: 30000 });
  await ui.js("window.__snOld = true");
  await ui.js("sessionStorage.removeItem('studio:splash-done'); location.reload()").catch(() => {});
  await ui.waitFor("!window.__snOld && document.readyState === 'complete'", { timeout: 30000 });
  // Chromium drops mouse input in the first moments of a loaded page (measured: 16 of 40 clicks at once, none of 40 after 700 ms).
  await ui.waitFor(seen('.splash-actions-slot.is-visible [data-testid="splash-login-btn"]'), { timeout: 30000 });
  await ui.sleep(700);

  await loginFromWelcome(ui, "A");
  await ui.waitFor(seen(T("workbench-composer-input")));

  // ── no Git ──
  const NOTICE = T("workbench-git-notice"), choose = async (dir) => {
    ui.pickFolder(dir);
    await ui.click(T("workbench-draft-folder"));
    await ui.sleep(300);
    await ui.click(T("workbench-draft-choose-folder"));
    await ui.waitFor(`document.querySelector(".wb-draft__folder-wrap input")?.value.includes(${JSON.stringify(path.basename(dir))})`, { timeout: 10000 });
    await ui.sleep(1500);
  };
  const plain = path.join(profile, "projects", "plain"), repo = path.join(profile, "projects", "repo");
  for (const dir of [plain, path.join(repo, ".git", "objects"), path.join(repo, ".git", "refs", "heads")]) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(repo, ".git", "HEAD"), "ref: refs/heads/main\n");
  fs.writeFileSync(path.join(repo, ".git", "config"), "[core]\n\trepositoryformatversion = 0\n\tbare = false\n");
  await ui.sleep(1500);
  ui.check("without Git a chat says nothing about it", !(await ui.js(seen(NOTICE))));
  await ui.click(T("shell-mode-code"));
  await ui.sleep(1000);
  ui.check("nor does Code without a folder", !(await ui.js(seen(NOTICE))));
  await choose(plain);
  ui.check("nor an ordinary folder", !(await ui.js(seen(NOTICE))));
  await choose(repo);
  ui.check("a project with a Git history says so", await ui.waitFor(seen(T("workbench-git-notice")), { timeout: 10000 }).then(() => true, () => false));
  await shot("git-notice");
  await ui.click(T("workbench-git-notice-get"));
  ui.check("'Get Git' opens git-scm.com in the browser", ui.opened.some((u) => /^https:\/\/git-scm\.com\//.test(u)), ui.opened);
  git = { source: "system", version: "2.45.0", path: "C:\\Program Files\\Git\\cmd\\git.exe", ok: true, restartNeeded: true };
  await ui.click(T("workbench-git-notice-detect"));
  await ui.waitFor(seen(T("workbench-git-notice-restart")));
  await shot("git-found");
  await ui.click(T("workbench-git-notice-dismiss"));
  await ui.js("location.reload()").catch(() => {});
  await ui.sleep(1500);

  // ── right click ──
  const labels = () => ui.menus.at(-1)?.items.filter((i) => i.label).map((i) => i.label);
  await ui.waitFor(seen(T("workbench-composer-input")), { timeout: 30000 });
  await ui.sleep(1000);
  await choose(repo);
  ui.check("dismissed: the notice does not come back", !(await ui.js(seen(T("workbench-git-notice")))));
  await ui.click(T("workbench-composer-input"));
  await ui.type("hello world");
  let before = ui.menus.length;
  await ui.rightClick(T("workbench-composer-input"));
  ui.check("right click in a text field: one menu with the text actions", ui.menus.length === before + 1 && ["撤销", "剪切", "复制", "粘贴", "全选"].every((l) => labels().includes(l)), ui.menus.at(-1)?.items);
  ui.menus.at(-1).click("全选");
  await ui.sleep(200);
  await ui.type("x");
  const value = () => ui.js(`(() => { const e = document.querySelector('${T("workbench-composer-input")}'); return e.value ?? e.textContent; })()`);
  ui.check("'Select all' of the menu works on the field", (await value()).trim() === "x", await value());
  before = ui.menus.length;
  await ui.rightClick(".wb-draft__header");
  ui.check("no menu where there is no text to act on", ui.menus.length === before, ui.menus.at(-1)?.items);

  // ── zoom ──
  const zoom = () => Math.round(ui.win().webContents.getZoomFactor() * 100) / 100;
  await ui.press("=", { modifiers: ["control"] });
  await ui.sleep(400);
  const bigger = zoom();
  await shot("zoomed");
  await ui.press("-", { modifiers: ["control"] });
  await ui.press("-", { modifiers: ["control"] });
  await ui.sleep(400);
  const smaller = zoom();
  await ui.press("0", { modifiers: ["control"] });
  await ui.sleep(400);
  ui.check("Ctrl + / - / 0 zoom in, out and back", bigger > 1 && smaller < 1 && zoom() === 1, { bigger, smaller, back: zoom() });
  ui.check("the keys type nothing", (await value()).trim() === "x", await value());

  // ── a link ──
  const folder = path.join(`${profile}-run`, "link folder");
  fs.mkdirSync(folder, { recursive: true });
  const link = async (query) => {
    app.emit("second-instance", { preventDefault() {} }, ["Fluxgate Agent.exe", "--", `fluxgate://code/new?${query}`]);
    await ui.waitFor(`!!document.querySelector('[data-slot="dialog-popup"]')`, { timeout: 8000 });
    await ui.sleep(400);
  };
  const url = `folder=${encodeURIComponent(folder)}&q=${encodeURIComponent("Fix the tests\nand run them")}`;
  const requests = (await gwRequests()).length;
  // The folder field of the new session page is a combobox: its text is the value of an input.
  const folderShown = `[...document.querySelectorAll(".wb-draft__folder-wrap input")].some((e) => e.value.includes("link folder"))`;
  await link(url);
  await shot("link");
  ui.check("a link shows the folder and the message first", (await ui.js(`document.querySelector('${T("workbench-local-link")}')?.innerText ?? ""`)).includes("link folder"));
  await ui.click(T("workbench-local-link-cancel"));
  await ui.sleep(400);
  ui.check("cancel changes nothing", (await value()).trim() === "x" && !(await ui.js(`${folderShown}`)), await value());
  await link(url);
  await ui.click(T("workbench-local-link-confirm"));
  await ui.waitFor(`${folderShown}`, { timeout: 8000 });
  await ui.sleep(1000);
  await shot("link-used");
  const text = await value();
  ui.check("confirmed: the message is in the box, what was typed stays, nothing is sent", text.includes("Fix the tests") && text.includes("and run them") && text.startsWith("x"), text);
  ui.check("nothing went to the gateway", !(await gwRequests()).slice(requests).some((r) => r.path === "/v1/messages"));
  await link("folder=%5C%5Cserver%5Cshare");
  await shot("link-refused");
  ui.check("a network folder is refused", !(await ui.js(seen(T("workbench-local-link-confirm")))));
  await ui.click(T("workbench-local-link-cancel"));
  await ui.sleep(400);

  // ── a reply: copy only ──
  await ui.js(`(() => { const e = document.querySelector('${T("workbench-composer-input")}'); e.focus(); e.select?.(); return true; })()`);
  await ui.press("Backspace");
  await firstTurn(ui, "hi");
  await ui.js(`(() => { const p = [...document.querySelectorAll("p")].find((e) => e.textContent.includes("MOCK-REPLY")); p.setAttribute("data-sn", "1"); const r = document.createRange(); r.selectNodeContents(p); const s = getSelection(); s.removeAllRanges(); s.addRange(r); return true; })()`);
  before = ui.menus.length;
  const rect = await ui.js(`(() => { const r = getSelection().getRangeAt(0).getBoundingClientRect(); return { x: r.left + 10, y: r.top + r.height / 2 }; })()`);
  for (const type of ["mouseDown", "mouseUp"]) ui.win().webContents.sendInputEvent({ type, x: Math.round(rect.x), y: Math.round(rect.y), button: "right", clickCount: 1 });
  await ui.sleep(400);
  ui.check("right click on selected text of a reply offers Copy only", ui.menus.length === before + 1 && JSON.stringify(labels()) === '["复制"]', labels());

  // ── language of native texts ──
  const settings = async (tab) => {
    for (let i = 0; i < 4 && !(await ui.js(seen(T("settings-dialog")))); i++) {
      if (!(await ui.js(seen(T("account-menu-settings"))))) await ui.click(T("sidebar-account-btn"));
      await ui.sleep(800);
      await ui.click(T("account-menu-settings")).catch(() => {});
      await ui.waitFor(seen(T("settings-dialog")), { timeout: 3000 }).catch(() => {});
    }
    if (!(await ui.js(seen(T(`settings-tab-${tab}`))))) { await ui.js(`[...document.querySelectorAll('[data-testid^="settings-tab-"]')].at(-1).click()`); await ui.sleep(500); }
    await ui.click(T(`settings-tab-${tab}`));
    await ui.sleep(600);
  };
  await settings("general");
  await ui.click(T("settings-git-redetect"));
  await ui.waitFor(seen(T("settings-git-restart")), { timeout: 5000 });
  await ui.js(`document.querySelector('${T("settings-git")}').scrollIntoView({ block: "center" })`);
  await shot("settings-git");
  ui.check("after a new Git was found the settings offer a restart", true);
  await ui.js(`document.querySelector('${T("settings-ui-lang-en")}').scrollIntoView({ block: "center" })`);
  await ui.click(T("settings-ui-lang-en"));
  await ui.sleep(800);
  const saved = () => { try { return JSON.parse(fs.readFileSync(path.join(profile, "ui-locale.json"), "utf8")).locale; } catch { return null; } };
  ui.check("the main process learns and remembers the language", saved() === "en", saved());
  await ui.click(T("settings-dialog-close"));
  await ui.sleep(800);
  await shot("english");
  await ui.waitFor(seen(T("workbench-composer-input")));
  await ui.click(T("workbench-composer-input"));
  await ui.rightClick(T("workbench-composer-input"));
  await ui.sleep(400);
  ui.check("the menu is in English now", labels().includes("Select all"), labels());

  // ── errors of the main process ──
  const log = () => fs.readFileSync(path.join(profile, "logs", "startup.log"), "utf8");
  const asked = () => ui.dialogCalls.filter((d) => d.name === "showMessageBox");
  let n = asked().length;
  Promise.reject(new Error("sn-rejection"));
  await ui.sleep(500);
  ui.check("a rejection while the app runs is only logged", log().includes("sn-rejection") && asked().length === n && !exits.length && !ui.dialogs.includes("showErrorBox"), { dialogs: ui.dialogs, exits });
  setImmediate(() => { throw new Error("sn-exception"); });
  for (let t = 0; t < 40 && !(exits.length && ui.shellUi.includes("app.relaunch")); t++) await ui.sleep(500);
  const box = asked()[n]?.options;
  ui.check("an exception asks, in the language of the interface, and names the log", asked().length > n && box.buttons[0] === "Restart" && /ran into a problem/.test(box.title + box.message) && /startup\.log/.test(box.detail), box);
  ui.check("'Restart' ends the sessions and starts the app again", ui.shellUi.includes("app.relaunch") && exits.length > 0, { exits, shellUi: ui.shellUi });
}
