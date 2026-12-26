// Panels beside and below each other, moved with the mouse, the menu and the keyboard; terminal, browser and side chat as
// small cards that lose nothing; narrow windows; two sessions; a new start and the arrangement of an older version.
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { webContents } = require("electron");
const { goTo, gw, laidOut, loginFromWelcome, openPanel, seen, send, skipTour } = require("./lib.cjs");
const { command, projectSession, toolMode } = require("./project.cjs");

const T = (id) => `[data-testid="${id}"]`;
const KEY = "fluxgate-agent:workbench-panes";
module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, STATE = path.join(RUN, "pg-state.json");
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, name)); await ui.sleep(300); } };
  const wait = (expression, timeout = 10000) => ui.waitFor(expression, { timeout, every: 150 }).catch(() => false);
  const wc = ui.win().webContents, mouse = (type, p, extra = {}) => wc.sendInputEvent({ type, x: Math.round(p.x), y: Math.round(p.y), button: "left", clickCount: 1, ...extra });
  const drag = async (from, to, during) => {
    mouse("mouseMove", from); mouse("mouseDown", from);
    for (let i = 1; i <= 8; i++) { mouse("mouseMove", { x: from.x + (to.x - from.x) * i / 8, y: from.y + (to.y - from.y) * i / 8 }, { modifiers: ["leftButtonDown"] }); await ui.sleep(40); }
    await during?.();
    mouse("mouseUp", to);
    await ui.sleep(500);
  };
  const box = (selector) => ui.js(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e?.getClientRects().length) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, top: r.top, bottom: r.bottom, left: r.left, right: r.right, height: r.height, width: r.width }; })()`);
  const tab = (panel) => `[data-panel-tab="${panel}"]`, body = (panel, session = "") => `[data-panel-instance="${session || current}:${panel}"]`;
  let current = "";
  const errors = [];
  wc.on("console-message", (event) => { if (event.level === "error") errors.push(String(event.message).slice(0, 300)); });
  const open = async (panel) => { await openPanel(ui, panel); if (!(await wait(seen(tab(panel)), 8000))) throw new Error(`${panel} did not open`); await ui.sleep(400); };
  const menu = async (panel, entry) => { await ui.click(`[data-panel-arrange="${panel}"] button`); await wait(seen(`[data-menu-entry="${entry}"]`), 3000); await ui.click(`[data-menu-entry="${entry}"]`); await ui.sleep(500); };
  // A button in the bar; in a narrow group it is in the menu.
  const minimize = async (panel) => { if (await ui.js(seen(`[data-panel-minimize="${panel}"]`))) await ui.click(`[data-panel-minimize="${panel}"]`); else await menu(panel, "minimize"); };
  const entries = async (panel) => { await ui.click(`[data-panel-arrange="${panel}"] button`); await ui.sleep(400); const list = await ui.js(`[...document.querySelectorAll("[data-menu-entry]")].map((e) => e.dataset.menuEntry)`); await ui.press("Escape"); await ui.sleep(300); return list; };
  const places = async (...panels) => Object.fromEntries(await Promise.all(panels.map(async (p) => [p, await box(body(p))])));
  const wide = async (w) => { ui.win().setContentSize(w, height); await ui.sleep(200); await laidOut(ui); await ui.sleep(700); };
  const height = ui.win().getContentSize()[1];
  const terminalText = () => ui.js(`document.querySelector('${body("terminal")} .xterm-rows')?.innerText ?? ""`);
  /** The bar of the terminal in a small group: its name and "+" are there; the text keeps clear of the edge. */
  const terminalFits = async (where) => {
    const v = await ui.js(`(() => {
      const r = (s) => document.querySelector(s)?.getBoundingClientRect(), list = r(".wbt-tabs"), label = document.querySelector(".wbt-tab.is-active .wbt-tab-label"), l = label?.getBoundingClientRect(), add = document.querySelector('${T("workbench-terminal-new")}'), a = add?.getBoundingClientRect();
      const pane = r('${body("terminal")} .wbt-xterm'), row = Math.max(...[...document.querySelectorAll('${body("terminal")} .xterm-rows > div')].map((e) => e.getBoundingClientRect().right));
      return { name: Math.round(Math.min(l.right, list.right) - l.left), whole: label.scrollWidth <= label.clientWidth && l.right <= list.right + 1, add: a.width > 0 && add.contains(document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2)), margin: Math.round(pane.right - row), over: Math.round(Math.max(...[...document.querySelectorAll('${body("terminal")} .xterm-rows > div')].map((e) => (e.lastElementChild?.getBoundingClientRect().right ?? 0) - e.getBoundingClientRect().right))) };
    })()`);
    ui.check(`${where}: the terminal's name and "+" are there`, v.whole && v.add, v);
    ui.check(`${where}: its last column is whole`, v.margin >= 8 && v.over <= 0, v);
  };
  const cardLine = (kind) => ui.js(`document.querySelector('[data-pane-card="${kind}"] [data-pane-card-line]')?.innerText ?? null`);

  if (process.env.FLUXGATE_UI_PHASE === "2") {
    const { sessionId } = JSON.parse(fs.readFileSync(STATE, "utf8"));
    current = sessionId;
    await ui.waitFor(`!!document.getElementById("__nuxt")?.__vue_app__ && ${seen(T("workbench-composer-input"))} && !document.querySelector('[data-testid="startup-splash-overlay"]')`, { timeout: 40000 });
    await goTo(ui, `/workbench/${sessionId}`);
    await ui.waitFor(seen(T("workbench-composer-input")), { timeout: 30000 });
    await wait(seen("[data-panel-area]"));
    await ui.sleep(1200);
    const p = await places("diff", "files");
    ui.check("after a new start the panels stand beside each other again", p.diff && p.files && (p.diff.right <= p.files.left + 1), p);
    ui.check("the minimised terminal is a card again", await ui.js(seen('[data-pane-card="terminal"]')) && !(await box(body("terminal"))));
    await shot("pg-9-restart.png");
    await ui.click('[data-pane-card="terminal"] [data-pane-card-expand]');
    ui.check("and comes back", await wait(seen(tab("terminal"))));
    // What 0.6.x kept: tabs in two groups, one divider for all sessions.
    await ui.js(`(localStorage.setItem(${JSON.stringify(KEY)}, JSON.stringify({ ${JSON.stringify(sessionId)}: { opened: ["diff", "files", "terminal"], active: "terminal", panelsVisible: true, lower: ["terminal"], shown: { upper: "files", lower: "terminal" } } })), localStorage.setItem("fluxgate-agent:workbench-panel-split", "0.700"), setTimeout(() => location.reload(), 50), true)`);
    await ui.sleep(2500);
    await ui.waitFor(seen(T("workbench-composer-input")), { timeout: 30000 });
    if (!(await wait(seen("[data-panel-area]"), 4000))) await goTo(ui, `/workbench/${sessionId}`);
    await wait(seen("[data-panel-area]"));
    await ui.sleep(1200);
    const old = await places("files", "terminal");
    ui.check("the arrangement of an older version loads", old.files && old.terminal && old.files.bottom <= old.terminal.top && Math.abs((old.files.height + 40) / (old.files.height + old.terminal.height + 80) - 0.7) < 0.02, [old, errors, await ui.js(`[location.href, localStorage.getItem(${JSON.stringify(KEY)}), document.body.innerText.slice(-300)]`), (await ui.api(`/api/v1/workbench/sessions/${sessionId}`)).status]);
    await shot("pg-10-old.png");
    return;
  }

  const server = http.createServer((q, r) => r.writeHead(200, { "content-type": "text/html" }).end(`<!doctype html><title>Orders page</title><body style="font:16px sans-serif"><h1>Orders</h1><input id=q>`));
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${server.address().port}/`;
  try {
    await wide(1400);
    await loginFromWelcome(ui, "A");
    const { projectId, sessionId } = await projectSession(ui, path.join(RUN, "shop"), { "orders.js": "export const orders = [];\n" });
    current = sessionId;
    await gw(toolMode("Write", { file_path: path.join(RUN, "shop", "cards.js"), content: "export const card = (o) => o.id;\n" }));
    await send(ui, "make the cards");
    await wait(`document.body.innerText.includes("MOCK-REPLY")`, 60000);
    await gw({ messages: "ok" });
    await skipTour(ui);
    const details = await box(".wb-rail");
    await open("diff");
    ui.check("one panel offers no moves", JSON.stringify(await entries("diff")) === '["close"]', await entries("diff"));
    await open("terminal");
    await wait(seen(`${body("terminal")} .xterm-rows`), 15000);
    await ui.sleep(1200);
    await ui.click(`${body("terminal")} .wbt-xterm`);
    await ui.type("echo kept-by-the-terminal");
    await ui.press("Enter");
    await wait(`(document.querySelector('${body("terminal")} .xterm-rows')?.innerText ?? "").split("kept-by-the-terminal").length > 2`, 15000);
    await ui.js(`document.querySelector('${body("terminal")} ${T("workbench-terminal-pane")}').__mark = "same"`);
    ui.check("the menu offers four sides and minimising", JSON.stringify(await entries("terminal")) === '["left","right","up","down","minimize","close"]', await entries("terminal"));
    await menu("terminal", "right");
    let p = await places("diff", "terminal");
    ui.check("the menu puts the terminal beside the changes", p.diff && p.terminal && p.diff.right <= p.terminal.left + 1 && Math.abs(p.diff.height - p.terminal.height) < 2 && p.diff.width >= 269, p);
    ui.check("the details made room", !!details && !(await box(".wb-rail")), details);
    ui.check("the conversation keeps its least width", (await box(".wb-main")).width >= 359, await box(".wb-main"));
    await ui.sleep(700);
    await terminalFits("beside the changes");
    await shot("pg-1-beside.png");

    // Side by side and stacked: the browser below the terminal
    await open("browser");
    await ui.waitFor(seen(".wb-browser__address"), { timeout: 10000 });
    await ui.click(".wb-browser__address");
    await ui.type(url);
    await ui.press("Enter");
    const page = () => webContents.getAllWebContents().find((w) => !w.isDestroyed() && w.getURL() === url);
    for (let i = 0; i < 100 && !page(); i++) await ui.sleep(200);
    if (!page()) throw new Error(`no page: ${webContents.getAllWebContents().map((w) => w.getURL()).join(" ")}; ${await ui.js(`document.querySelector(".wb-browser__address")?.value`)}`);
    await ui.sleep(700);
    await page().executeJavaScript(`q.value = "typed in the page"; window.kept = 7`);
    const group = await box('[data-panel-group="1:0"]'), area = await box("[data-panel-area]");
    await drag(await box(tab("browser")), { x: group.x, y: area.bottom - 40 }, async () => {
      await wait(seen("[data-panel-drop-zone]"), 3000);
      const zone = await box("[data-panel-drop-zone]");
      ui.check("while dragging, the place it will take is marked", zone && Math.abs(zone.left - group.left) < 2 && zone.top > area.top + area.height * 0.4, zone);
      await shot("pg-2-drag.png");
    });
    p = await places("diff", "terminal", "browser");
    ui.check("three panels at once", p.diff && p.terminal && p.browser && p.terminal.bottom <= p.browser.top && p.diff.right <= p.browser.left + 1, p);
    ui.check("nothing started again", (await ui.js(`document.querySelector('${body("terminal")} ${T("workbench-terminal-pane")}').__mark`)) === "same" && (await page().executeJavaScript("window.kept + q.value")) === "7typed in the page");
    await ui.sleep(600);
    await shot("pg-3-three.png");

    // Dividers
    const col = await box("[data-panel-column-split]"), before = await places("diff", "terminal");
    await drag({ x: col.left, y: area.top + 200 }, { x: col.left - 60, y: area.top + 200 });
    let after = await places("diff", "terminal");
    const rail = after.diff.width;
    ui.check("the line between the columns moves, no panel gets too small", after.diff.width >= 269 && after.diff.width < before.diff.width + 1 && Math.abs(before.diff.width + before.terminal.width - after.diff.width - after.terminal.width) < 2, { before, after });
    await ui.js(`document.querySelector("[data-panel-split]").focus()`);
    await ui.press("Up");
    const lower = await places("terminal");
    ui.check("the line between the rows moves with the keyboard", Math.abs(after.terminal.height - lower.terminal.height - 16) < 2, { after: after.terminal, lower: lower.terminal });

    // Minimise the terminal
    const said = await ui.js(`(document.querySelector('${body("terminal")} .xterm-rows')?.innerText ?? "").replace(/\\s/g, "")`);
    await minimize("terminal");
    ui.check("the terminal becomes a card", await wait(seen('[data-pane-card="terminal"]')) && !(await box(body("terminal"))));
    ui.check("the card shows what the terminal says", await wait(`((line) => line.length > 9 && ${JSON.stringify(said)}.includes(line))((document.querySelector('[data-pane-card="terminal"] [data-pane-card-line]')?.innerText ?? "").replace(/\\s/g, ""))`, 4000), { card: await cardLine("terminal"), said });
    p = await places("diff", "browser");
    ui.check("its neighbour takes the space", p.browser.height > area.height - 60, p);
    await minimize("browser");
    ui.check("the browser too, with the title of the page", await wait(`document.querySelector('[data-pane-card="browser"] [data-pane-card-line]')?.innerText.includes("Orders page")`, 4000), await cardLine("browser"));
    p = await places("diff");
    await ui.sleep(500);
    await shot("pg-4-cards.png");
    ui.check("a hidden page lies over nothing", !(await box(body("browser"))) && p.diff.height > area.height - 100, p);
    await ui.click('[data-pane-card="terminal"] [data-pane-card-expand]');
    await ui.sleep(900);
    ui.check("the terminal comes back as it was", (await ui.js(`document.querySelector('${body("terminal")} ${T("workbench-terminal-pane")}').__mark`)) === "same" && (await terminalText()).includes("kept-by-the-terminal"), await terminalText());
    await ui.click('[data-pane-card="browser"] [data-pane-card-expand]');
    await ui.sleep(900);
    p = await places("diff", "terminal", "browser");
    ui.check("both are in their old places", p.diff && p.terminal && p.browser && p.terminal.bottom <= p.browser.top && p.diff.right <= p.browser.left + 1 && !(await ui.js(seen("[data-pane-card]"))), p);
    ui.check("the page kept its state", (await page().executeJavaScript("window.kept + q.value")) === "7typed in the page");

    // Keyboard, Escape while dragging
    await ui.js(`document.querySelector('${tab("browser")}').focus()`);
    await ui.press("Left", { modifiers: ["alt"] });
    ui.check("Alt+Left moves it to the other column", await wait(`document.querySelector('${tab("browser")}').closest("[data-panel-group]").dataset.panelGroup === "0:0" && document.activeElement?.dataset.panelTab === "browser"`, 3000));
    const a = await box(tab("browser")), z = await box('[data-panel-group="1:0"]');
    mouse("mouseMove", a); mouse("mouseDown", a);
    for (let i = 1; i <= 5; i++) { mouse("mouseMove", { x: a.x + (z.x - a.x) * i / 5, y: a.y + i }, { modifiers: ["leftButtonDown"] }); await ui.sleep(40); }
    ui.check("on another tab bar it would join", await wait(seen('[data-panel-drop-zone="into"]'), 2000));
    await ui.press("Escape");
    mouse("mouseUp", z);
    await ui.sleep(300);
    ui.check("Escape leaves everything", (await ui.js(`document.querySelector('${tab("browser")}').closest("[data-panel-group]").dataset.panelGroup`)) === "0:0" && !(await ui.js(seen("[data-panel-drop]"))));

    // Side chat
    await gw({ messages: "ok" });
    await send(ui, "/btw how many orders are there?");
    await ui.waitFor(seen(T("workbench-side-panel")), { timeout: 20000 });
    await wait(seen(T("workbench-side-assistant")), 30000);
    await ui.click(T("workbench-side-input"));
    await ui.type("half a question");
    await ui.click(T("workbench-side-minimize"));
    ui.check("the side chat becomes a card with the answer", await wait(`${seen('[data-pane-card="side"]')} && !${seen(T("workbench-side-panel"))} && /MOCK-REPLY/.test(document.querySelector('[data-pane-card="side"]').innerText)`), await cardLine("side"));
    await minimize("browser");
    await ui.sleep(400);
    await shot("pg-5-side-card.png");
    await ui.click(T("workbench-composer-input"));
    await ui.press("Escape");
    await ui.sleep(300);
    ui.check("Escape does not close what is minimised", await ui.js(seen('[data-pane-card="side"]')));
    await ui.click('[data-pane-card="side"] [data-pane-card-expand]');
    ui.check("the side chat comes back with what was typed", await wait(seen(T("workbench-side-panel"))) && (await ui.js(`document.querySelector('${T("workbench-side-input")}').value`)) === "half a question" && await ui.js(seen(T("workbench-side-assistant"))));
    await ui.click(T("workbench-side-close"));
    await ui.sleep(400);
    ui.check("closing it leaves no card", !(await ui.js(seen('[data-pane-card="side"]'))));

    // Narrow windows and back
    await ui.click('[data-pane-card="browser"] [data-pane-card-close]');
    await ui.sleep(500);
    await open("files");
    await menu("files", "down");
    const three = await ui.js(`[...document.querySelectorAll("[data-panel-group]")].map((e) => [e.dataset.panelGroup, e.querySelector('[data-panel-tab]').dataset.panelTab].join())`);
    for (const w of [1100, 900]) {
      await wide(w);
      if (!(await box("[data-panel-area]"))) { await openPanel(ui, "terminal"); await ui.sleep(800); }
      const pane = await box("[data-panel-area]"), groups = await ui.js(`[...document.querySelectorAll("[data-panel-group]")].map((e) => e.dataset.panelGroup)`);
      await shot(`pg-6-${w}.png`);
      if (w === 900) {
        ui.check("900 px: a notice does not put the panels together", groups.length === 3, groups);
        for (let i = 0; i < 12 && await ui.js(seen(".wb-notice[data-notice]")); i++) { await ui.click(".wb-notice[data-notice] .wb-notice__head .icon"); await ui.sleep(250); }
        await ui.sleep(400);
        const low = Object.fromEntries(Object.entries(await places("diff", "files", "terminal")).map(([k, b]) => [k, Math.round(b?.height)]));
        ui.check("900 px: three panels below each other are high enough to read", Object.values(low).every((h) => h >= 155), low);
        await terminalFits("900 px");
        const at = await box(body("diff")), image = await wc.capturePage({ x: Math.floor(at.right) - 4, y: Math.floor(at.bottom) - 4, width: 2, height: 2 }), corner = [...image.toBitmap().subarray(0, 3)];
        ui.check("no white corner between the scrollbars", corner.every((c) => c < 90), corner);
      }
      ui.check(`${w} px: the columns stand below each other, nothing sticks out`, pane && pane.right <= w + 0.5 && pane.left >= 0 && groups.length > 0 && groups.every((g) => g.startsWith("0:")) && !(await ui.js("document.documentElement.scrollWidth > innerWidth")), { pane, groups });
    }
    await wide(1400);
    if (!(await box("[data-panel-area]"))) await openPanel(ui, "terminal");
    await ui.sleep(700);
    const again = await ui.js(`[...document.querySelectorAll("[data-panel-group]")].map((e) => [e.dataset.panelGroup, e.querySelector('[data-panel-tab]').dataset.panelTab].join())`);
    ui.check("in the wide window the columns are back", JSON.stringify(again) === JSON.stringify(three), { three, again });
    await shot("pg-7-wide.png");

    // Another session has its own arrangement
    const other = await command(ui, "session.create", { projectId, permissionMode: "default", title: "Second", worktree: { mode: "project_dir" } });
    const otherId = other.sessionId ?? other.session?.id ?? other.id;
    await minimize("terminal");
    await ui.sleep(300);
    await goTo(ui, `/workbench/${otherId}`);
    await ui.sleep(1200);
    ui.check("another session has neither panels nor cards", !(await box("[data-panel-area]")) && !(await ui.js(seen("[data-pane-card]"))));
    await shot("pg-8-other.png");
    await goTo(ui, `/workbench/${sessionId}`);
    ui.check("back in the first the card is there", await wait(seen('[data-pane-card="terminal"]')));
    await ui.click('[data-pane-card="terminal"] [data-pane-card-expand]');
    await ui.sleep(900);
    for (let i = 0; i < 20 && !(await terminalText()).trim(); i++) await ui.sleep(200); // drawn again
    ui.check("with the terminal as it was", (await terminalText()).replace(/\s/g, "").includes("kept-by-the-terminal"), await terminalText());
    // Two sessions side by side: the top row belongs to neither, so the tabs stand above their panels.
    for (const w of [1400, 2300]) {
      const { workAreaSize: screen } = require("electron").screen.getPrimaryDisplay(), zoom = Math.min(1, screen.width / w), wc = ui.win().webContents;
      wc.setZoomFactor(zoom);
      await wide(Math.round(w * zoom));
      await goTo(ui, `/workbench/${sessionId}?splitSession=${otherId}`);
      ui.check(`${w} px: two sessions side by side`, await wait(`document.querySelectorAll(".wb-split.paired .wb-session").length === 2`, 8000));
      await ui.sleep(900);
      // A hidden window draws about one frame a second, and only a frame tells the layout its new width (panels beside: from 920 px).
      ui.check(`${w} px: the layout knows its new width`, await wait(`[...document.querySelectorAll(".wb-split.paired .wb-session")].every((e) => !!e.querySelector(".narrow") === (e.getBoundingClientRect().width < 920 || !e.querySelector("[data-panels-inline]")))`, 8000));
      if (!(await box("[data-panel-area]"))) await openPanel(ui, "diff");
      await ui.sleep(900);
      const pair = await ui.js(`(() => { const covered = [...document.querySelectorAll("[data-panels-hide], [data-split-close]")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && !e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }).length, details = document.querySelectorAll("[data-details-toggle]").length, area = [...document.querySelectorAll("[data-panel-area]")].find((e) => e.getBoundingClientRect().width), own = area?.closest("[data-wb-session]") ?? document.querySelector(".wb-split"), a = area?.getBoundingClientRect(), o = own.getBoundingClientRect(); return { covered, details, openers: document.querySelectorAll("[data-panels-open]").length, top: a?.top, inside: !!a && a.left >= o.left - 1 && a.right <= o.right + 1 && a.bottom > a.top && [...area.querySelectorAll('.wb-tabbar')].every((e) => e.getBoundingClientRect().top >= 47), raised: !!document.querySelector(".wb-pane.is-top") }; })()`);
      ui.check(`${w} px: the panels stay in their session, below the top row`, pair.inside && !pair.raised && pair.openers <= 1 && pair.details === 1 && (w < 2000 || !pair.covered), pair);
      await shot(`pg-11-pair-${w}.png`);
      wc.setZoomFactor(1);
      await goTo(ui, `/workbench/${sessionId}`);
      await wide(1400);
    }
    if (!(await box("[data-panel-area]"))) { await openPanel(ui, "diff"); await ui.sleep(700); }
    // For the next start: changes and files beside each other, the terminal minimised.
    await minimize("terminal");
    await ui.sleep(300);
    await menu("files", "right");
    p = await places("diff", "files");
    fs.writeFileSync(STATE, JSON.stringify({ sessionId, places: p }));
    ui.check("ready for the new start", !!(p.diff && p.files), [p, await ui.js(`localStorage.getItem(${JSON.stringify(KEY)})`)]);
  } finally {
    server.closeAllConnections?.();
    server.close();
  }
};
