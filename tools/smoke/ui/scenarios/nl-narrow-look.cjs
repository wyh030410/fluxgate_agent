// Small windows and both languages: the loop chip with a long prompt, the list of refused calls, the menu and the filter
// of the session list, the panels, where the keyboard is after something closed, the name of the account, contrast.
const path = require("node:path");
const { gw, loginFromWelcome, openPanel, seen, send, skipTour } = require("./lib.cjs");
const { command, projectSession, toolMode } = require("./project.cjs");

module.exports = async (ui) => {
  const { T, CARD, ask, idle, setMode, shot, text, until } = require("./permissions-lib.cjs")(ui);
  const size = async (w) => { ui.win().setContentSize(w, 860); await ui.waitFor(`innerWidth === ${w}`, { timeout: 5000 }).catch(() => {}); await ui.sleep(700); };
  const NOTICE = ".wb-notice[data-notice]";
  const clearNotices = async () => { for (let i = 0; i < 12 && await ui.js(seen(NOTICE)); i++) { await ui.click(`${NOTICE} .icon`); await ui.sleep(250); } };
  const language = async (lang) => {
    await ui.click(T("sidebar-account-btn"));
    await ui.sleep(800);
    await ui.click(T("account-menu-settings"));
    await ui.waitFor(seen(T("settings-dialog")), { timeout: 8000 });
    await ui.click(T("settings-tab-general"));
    await ui.sleep(500);
    await ui.js(`document.querySelector('${T(`settings-ui-lang-${lang}`)}').scrollIntoView({ block: "center" })`);
    await ui.click(T(`settings-ui-lang-${lang}`));
    await ui.sleep(500);
    await ui.click(T("settings-dialog-close"));
    await ui.sleep(700);
  };
  /** Whether the mouse reaches it: true, or what is wrong. */
  const reachable = (selector) => ui.js(`(() => {
    const e = document.querySelector(${JSON.stringify(selector)}), r = e?.getBoundingClientRect();
    if (!r?.width) return "missing";
    if (r.left < 0 || r.right > innerWidth || r.bottom > innerHeight) return [r.left, r.right, r.bottom].map(Math.round).join();
    const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return e.contains(at) || \`covered by \${at?.className}\`;
  })()`);
  const focused = () => ui.js(`document.activeElement?.dataset.testid ?? document.activeElement?.tagName`);
  const enterOn = async (selector) => { await ui.js(`document.querySelector(${JSON.stringify(selector)}).focus()`); await ui.press("Enter"); };
  const showPanel = async (panel) => { await openPanel(ui, panel); await ui.sleep(700); };
  const arrange = async (panel, entry) => { await ui.click(`[data-panel-arrange="${panel}"] button`); await ui.sleep(300); await ui.click(`[data-menu-entry="${entry}"]`); await ui.sleep(700); };
  /** Contrast of a text against what is behind it, with every opacity above it. */
  const contrast = (selector) => ui.js(`(() => {
    const e = document.querySelector(${JSON.stringify(selector)}), c = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgba = (css) => { c.clearRect(0, 0, 1, 1); c.fillStyle = css; c.fillRect(0, 0, 1, 1); const d = c.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const over = (a, b, o = 1) => [0, 1, 2].map((i) => a[i] * a[3] * o + b[i] * (1 - a[3] * o));
    const light = (x) => { const [r, g, b] = x.map((v) => (v /= 255) <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
    let opacity = 1, layers = [];
    for (let p = e; p; p = p.parentElement) { const s = getComputedStyle(p); opacity *= +s.opacity; layers.push(rgba(s.backgroundColor)); }
    const back = layers.reduceRight((b, a) => over(a, b), [0, 0, 0]), a = light(over(rgba(getComputedStyle(e).color), back, opacity)), b = light(back);
    return Math.round((Math.max(a, b) + .05) / (Math.min(a, b) + .05) * 100) / 100;
  })()`);

  // ── the error of the connect dialog
  await size(1400);
  await ui.waitFor(seen(T("splash-login-btn")), { timeout: 30000 });
  await ui.click(T("splash-login-btn"));
  await ui.waitFor(seen(T("personal-key-other-way")));
  await ui.click(T("personal-key-other-way"));
  await ui.waitFor(seen(T("personal-key-submit")));
  await ui.click(T("personal-key-submit"));
  await ui.sleep(300);
  const red = await contrast(T("personal-key-error"));
  ui.check("the error in the connect dialog can be read", red >= 4.5, red);
  await ui.press("Escape");
  await ui.sleep(600);

  await loginFromWelcome(ui, "A");
  const { projectId, sessionId } = await projectSession(ui, path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, "shop"), { "a.js": "let a\n" }, "acceptEdits");
  await gw({ messages: "ok" });
  await send(ui, "hello there");
  await until(`document.body.innerText.includes("MOCK-REPLY")`);
  await idle();
  await skipTour(ui);

  // ── a loop with a long prompt
  for (const lang of ["zh", "en"]) {
    if (lang === "en") await language("en");
    await send(ui, "/loop 5m check whether the nightly build of the shop has finished and tell me in two sentences what failed and who should look at it");
    await ui.waitFor(seen(T("workbench-loop")), { timeout: 10000 });
    await idle();
    for (const where of ["1400", "1100", "900", "panels"]) {
      await size(where === "panels" ? 1400 : +where);
      if (where === "panels") { await showPanel("files"); await showPanel("browser"); await arrange("browser", "right"); }
      await clearNotices();
      const at = [await reachable(T("workbench-loop-stop")), await reachable(T("workbench-composer-input")), await reachable(T("workbench-composer-send"))];
      const fits = await ui.js(`(() => { const a = document.querySelector('${T("workbench-loop")}').getBoundingClientRect(), b = document.querySelector(".wb-main").getBoundingClientRect(); const n = document.querySelector('${T("workbench-loop-next")}'); return a.right <= b.right && a.left >= b.left && n.scrollWidth <= n.clientWidth; })()`);
      ui.check(`loop, ${lang}, ${where}: Stop, the message box and Send are in reach, the next round can be read`, fits && at.every((x) => x === true), [fits, ...at]);
      await shot(`nl-loop-${where}-${lang}.png`);
    }
    await enterOn(T("workbench-loop-stop"));
    await until(`!document.querySelector('${T("workbench-loop")}')`, 5000);
    await ui.sleep(300);
    ui.check(`loop, ${lang}: after Stop the keyboard is in the message box`, (await focused()) === "workbench-composer-input", await focused());
    const label = await ui.js(`(() => { const e = document.querySelector('${T("workbench-model-label")}'); return [e.innerText, e.scrollWidth, e.clientWidth, document.querySelector(".wb-main").clientWidth]; })()`);
    ui.check(`beside two panels, ${lang}: the name of the model is whole`, label[1] <= label[2], label);
    await shot(`nl-model-${lang}.png`);
    await arrange("browser", "minimize");
    await send(ui, "/btw how many files are there?");
    await ui.waitFor(seen(T("workbench-side-assistant")), { timeout: 30000 });
    await ui.click(T("workbench-side-minimize"));
    await until(seen('[data-pane-card="side"]'), 5000);
    await enterOn('[data-pane-card="browser"] [data-pane-card-close]');
    await until(`!document.querySelector('[data-pane-card="browser"]')`, 5000);
    await ui.sleep(300);
    ui.check(`card, ${lang}: after closing it the keyboard is on the next one`, await ui.js(`!!document.activeElement.closest('[data-pane-card="side"]')`), await focused());
    await enterOn('[data-pane-card="side"] [data-pane-card-close]');
    await until(`!document.querySelector('[data-pane-card]')`, 5000);
    await ui.sleep(300);
    ui.check(`card, ${lang}: after closing the last one it is in the message box`, (await focused()) === "workbench-composer-input", await focused());
    await arrange("files", "close");
  }
  await until(`/00a1/.test(document.querySelector('${T("sidebar-account-btn")}').innerText)`, 5000);
  const account = await text(T("sidebar-account-btn"));
  ui.check("the account has an English name", /00a1/.test(account) && !/[\u4e00-\u9fff]/.test(account), account);

  // ── a rewind that has no code to restore
  await ui.js(`document.querySelector('${T("workbench-message-user")} ${T("workbench-rewind-button")}').focus()`);
  await ui.press("Enter");
  await ui.waitFor(seen(".wb-rewind__option:disabled .wb-rewind__hint"), { timeout: 15000 });
  await ui.sleep(400);
  const reason = await contrast(".wb-rewind__option:disabled .wb-rewind__hint");
  ui.check("why a choice is off can be read", reason >= 4.5, reason);
  await shot("nl-rewind-en.png");
  await ui.press("Escape");
  await ui.sleep(500);

  // ── one changed file
  await gw(toolMode("Write", { file_path: path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, "shop", "b.js"), content: "let b\n" }));
  await send(ui, "make b");
  await until(`document.querySelectorAll('${T("workbench-message-user")}').length >= 4`);
  await idle();
  await gw({ messages: "ok" });
  await showPanel("diff");
  await until(seen(".wb-diff-files-count"), 10000);
  ui.check("one file is not '1 files'", (await text(".wb-diff-files-count")) === "1 file", await text(".wb-diff-files-count"));
  await arrange("diff", "close");

  // ── refused calls
  await clearNotices();
  await ui.click(T("workbench-model-trigger"));
  await ui.waitFor(seen(T("workbench-model-menu")), { timeout: 5000 });
  if (!(await ui.js(seen(T("workbench-model-option-claude-opus-5-6"))))) { await ui.click(T("workbench-model-more")); await ui.sleep(500); }
  await ui.click(T("workbench-model-option-claude-opus-5-6"));
  await ui.sleep(1500);
  await clearNotices();
  await setMode("auto");
  await gw({ classifier: "block" });
  const note = (file) => ["PowerShell", { command: `git config --file settings-of-the-shop/${file}.txt remote.origin.url https://example.invalid/shop.git`, description: "Note it" }];
  await ask("both", [note("two"), note("three")]);
  await until(`document.querySelectorAll('${T("workbench-denied-allow-once")}').length === 2`);
  await idle();
  for (const w of [1400, 900]) {
    await size(w);
    await clearNotices();
    const calls = await ui.js(`[...document.querySelectorAll(".wb-denied__call")].map((e) => { const c = e.querySelector("code"); return { whole: c.scrollWidth <= c.clientWidth + 1 && c.innerText.includes(".git"), name: e.querySelector("button").getAttribute("aria-label") }; })`);
    ui.check(`refused calls, ${w} px: each command is whole, each button names its own`, calls.length === 2 && calls.every((c) => c.whole) && /two\.txt/.test(calls[0].name) && /three\.txt/.test(calls[1].name), calls);
    await shot(`nl-refused-${w}-en.png`);
  }
  await gw({ classifier: "allow", messages: "ok" });

  // ── the menu of the session list, and a session that starts to wait
  await size(1400);
  await clearNotices();
  const other = (await command(ui, "session.create", { projectId, permissionMode: "default", title: "Asks in the background", worktree: { mode: "project_dir" } })).sessionId;
  await ui.sleep(1500);
  await ui.click(T("workbench-sidebar-organize"));
  await until(seen(T("workbench-filter-waiting")), 5000);
  await ui.sleep(400);
  const archived = await ui.js(`(() => { const e = document.querySelector('${T("workbench-sidebar-archived")}'), s = e.closest(".wb-menu-scroll"); return [Math.round(e.getBoundingClientRect().bottom), Math.round(s.getBoundingClientRect().bottom)]; })()`);
  ui.check("the last entry of the menu is whole", archived[0] <= archived[1], archived);
  await shot("nl-menu-en.png");
  await gw({ messages: `tools ${JSON.stringify([["PowerShell", { command: "git config --file five.txt a.b c", description: "Note it" }]])}` });
  await command(ui, "message.send", { sessionId: other, text: "ask me" });
  for (let i = 0; i < 100 && (await ui.api(`/api/v1/workbench/sessions/${other}`)).body.data.state !== "waiting_approval"; i++) await ui.sleep(200);
  await ui.click(T("workbench-filter-waiting"));
  await ui.sleep(1500);
  const list = await ui.js(`document.querySelector(".wb-side__list")?.innerText ?? ""`);
  ui.check("'Waiting for you' shows it at once", list.includes("Asks in the background"), list);
  await ui.press("Escape");
  ui.check("the open session is still the first", (await ui.js("location.pathname + location.hash")).includes(sessionId) && !(await ui.js(CARD)));
};
