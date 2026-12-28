// The tabs in the top row with many web pages: each page keeps a name, the open one is whole and can be closed, what is left
// out is in the list. Then the keys of the browser on such a tab, the panel commands of the search, the two icons at the end
// of the conversation, a terminal too many, the line beside the panels, and the details beside the panels after a restart.
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { arrangePanel, goTo, laidOut, loginFromWelcome, openPanel, seen, send, skipTour } = require("./lib.cjs");
const { command, projectSession } = require("./project.cjs");

const TITLES = ["Fluxgate 管理后台 - 用户列表与订阅设置页面标题特别长", "登录 - Fluxgate", "API 密钥 - Fluxgate", "兑换码 - Fluxgate", "Orders page", "Very long English page title that never ends"];
const OPEN = "[data-page-tab][aria-selected=true]";

module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, wc = ui.win().webContents;
  const wait = (what, timeout = 8000) => ui.waitFor(what, { timeout, every: 150 }).then(() => true, () => false);
  const settle = async (w) => { await wait(`Math.abs(innerWidth - ${w}) < 4`, 5000); await laidOut(ui); await ui.sleep(800); };
  const size = async (w, h = 900) => { wc.setZoomFactor(1); ui.win().setContentSize(w, h); await settle(w); };
  /** Wider than the screen: with a smaller app. */
  const large = async (w, h) => { const { width } = require("electron").screen.getPrimaryDisplay().workAreaSize, zoom = process.platform === "darwin" ? 1 : Math.min(1, width / w); wc.setZoomFactor(zoom); ui.win().setContentSize(Math.round(w * zoom), Math.round(h * zoom)); await settle(w); };
  const picture = async () => { await wc.capturePage(); await ui.sleep(300); return wc.capturePage(); };
  const shot = async (name) => fs.writeFileSync(path.join(RUN, name), (await picture()).toPNG());
  const pages = () => ui.js(`[...document.querySelectorAll("[data-page-tab]")].map((e) => e.dataset.pageTab)`);
  const openPage = () => ui.js(`document.querySelector("${OPEN}")?.dataset.pageTab ?? null`);
  /** What is wrong with the rows of tabs. */
  const row = () => ui.js(`(() => {
    const bad = [], box = (e) => e.getBoundingClientRect(), tabs = [], listed = ${seen("[data-panel-all-tabs] button")};
    for (const bar of document.querySelectorAll(".wb-tabbar")) {
      const list = bar.querySelector('.wb-pane-tabs [role="tablist"]'), l = box(list), wraps = [...list.querySelectorAll(".wb-tabs__tab-wrap")], open = list.querySelector('[aria-selected="true"]');
      let left = 0;
      for (const wrap of wraps) {
        const e = wrap.querySelector('[role="tab"]'), r = box(e), label = e.querySelector(".wb-tabs__label"), text = e.textContent.trim(), inside = r.left >= l.left - 1 && r.right <= l.right + 1;
        if (!inside) { left++; if (r.right > l.left + 1 && r.left < l.right - 1) bad.push(text + " is cut in two"); if (e === open) bad.push("the open tab is out of sight"); continue; }
        tabs.push([text.slice(0, 12), Math.round(r.width)]);
        const short = label.scrollWidth > label.clientWidth + 1;
        if (e.hasAttribute("data-page-tab") && box(label).width < 24) bad.push(text + " has no name");
        if (e.hasAttribute("data-page-tab") && getComputedStyle(label).textOverflow !== "ellipsis") bad.push("no ellipsis");
        if (box(label).width > 2 && box(label).height < parseFloat(getComputedStyle(label).fontSize) * 1.4) bad.push("the letters are cut below");
        if (short && !listed) bad.push(text + " is short and in no list");
        if (e === open) { const x = wrap.querySelector(".wb-tabs__close"), c = x && box(x); if (!c?.width || !x.contains(document.elementFromPoint(c.left + c.width / 2, c.top + c.height / 2))) bad.push("no cross on the open tab"); }
      }
      if (left && !listed) bad.push("tabs in no list");
      const add = bar.querySelector(".wb-pane-new"), end = box(bar.querySelector(".wb-pane-actions")).left - box(add).right;
      if (left && !bar.classList.contains("has-tools-row") && end > 96 + 40) bad.push("empty room for another tab: " + Math.round(end));
    }
    return { bad, tabs };
  })()`);

  const server = http.createServer((q, r) => r.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(`<!doctype html><title>${TITLES[Number(q.url.slice(2)) || 0]}</title><h1>${q.url}</h1>`));
  let loads = 0;
  server.on("request", (q) => { if (/^\/p/.test(q.url)) loads++; });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    await size(1440);
    await loginFromWelcome(ui);
    // Widths dragged in the layout of an earlier version say nothing about this one.
    await ui.js(`["pane", "panel"].forEach((n) => localStorage.setItem("fluxgate-agent:workbench-" + n + "-width", "900"))`);
    const { projectId, sessionId } = await projectSession(ui, path.join(RUN, "shop"), { "a.js": "1\n" });
    await skipTour(ui, 3000);
    await send(ui, "hello");
    await wait(`document.body.innerText.includes("MOCK-REPLY")`, 60000);
    await skipTour(ui);

    // The search opens a panel, and closes the one in use.
    const search = async (id) => { await ui.press("k", { modifiers: ["control"] }); await wait(seen('[data-testid="workbench-search-input"]'), 5000); await ui.sleep(300); await ui.js(`document.querySelector('[data-testid="workbench-search-action-${id}"]').scrollIntoView({ block: "center" })`); await ui.sleep(200); await ui.click(`[data-testid="workbench-search-action-${id}"]`); await ui.sleep(900); };
    for (const [id, panel] of [["toggle-files", "files"], ["toggle-diff", "diff"], ["toggle-terminal", "terminal"]]) {
      await search(id);
      ui.check(`the search opens a panel: ${panel}`, await wait(`${seen("[data-panel-area]")} && document.querySelector('[data-pane-heading][data-panel-tab]')?.dataset.panelTab === "${panel}"`, 4000));
    }
    await search("toggle-files"); await search("toggle-files");
    ui.check("and closes the one in use", !(await ui.js(`!!document.querySelector('[data-panel-tab="files"]')`)));

    // As many terminals as there can be: "+" says so.
    const more = async () => { await ui.click("[data-panel-add] button"); await wait(seen('[data-menu-entry="new:terminal"]'), 3000); await ui.sleep(150); return ui.js(`(() => { const e = document.querySelector('[data-menu-entry="new:terminal"]'); return { off: e.getAttribute("aria-disabled") === "true" || e.hasAttribute("data-disabled"), text: e.innerText.trim() }; })()`); };
    let entry = null, made = 0;
    for (; made < 24; made++) { entry = await more(); if (entry.off) break; await ui.click('[data-menu-entry="new:terminal"]'); await ui.sleep(500); }
    await shot("tr-terminals.png");
    ui.check('with too many terminals "+" says why there is no other', made > 0 && entry.off && /最多/.test(entry.text), { made, entry });
    await ui.press("Escape"); await ui.sleep(300);

    await openPanel(ui, "browser");
    ui.check("a width of an earlier version is not used", await ui.js(`document.querySelector("[data-panel-area]").getBoundingClientRect().width < 720`));
    for (let i = 0; i < TITLES.length; i++) {
      if (i) { await ui.click("[data-panel-add] button"); await wait(seen('[data-menu-entry="new:browser"]'), 3000); await ui.sleep(150); await ui.click('[data-menu-entry="new:browser"]'); await ui.sleep(600); }
      await wait(seen(".wb-browser__address"));
      await ui.click(".wb-browser__address");
      await ui.type(`${base}/p${i}`, { gap: 2 });
      await ui.press("Enter");
      await wait(`document.querySelector("${OPEN}")?.textContent.includes(${JSON.stringify(TITLES[i].slice(0, 5))})`, 9000);
    }
    const ids = await pages();
    ui.check("all pages are open", ids.length === TITLES.length, ids);
    // The cross of a page and of a terminal: 24 x 24 px to hit, and beside it the click is for the tab.
    const cross = (selector) => ui.js(`(() => { const x = document.querySelector('${selector}'); if (!x) return null; const r = x.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, on = (dx, dy) => x.contains(document.elementFromPoint(cx + dx, cy + dy)); return { size: [r.width, r.height], hit: [[-11.5, 0], [11.5, 0], [0, -11.5], [0, 11.5], [-11, -11], [11, 11]].map(([a, b]) => on(a, b)), tab: !on(-14, 0) && !!document.elementFromPoint(cx - 14, cy)?.closest('[role="tab"], .wbt-tab') }; })()`);
    const page = await cross(".wb-pane-tabs .wb-tabs__tab-wrap.is-active .wb-tabs__close");
    ui.check("the cross of a page is large enough to hit and leaves the tab its own clicks", !!page && page.hit.filter(Boolean).length >= 5 && page.hit.slice(0, 4).every(Boolean) && page.tab, page);

    const each = async (where) => {
      const widths = {};
      for (const id of ids) {
        // One that is left out is chosen in the list.
        const there = await ui.js(`(() => { const e = document.querySelector('[data-page-tab="${id}"]'), r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); })()`);
        if (there) await ui.click(`[data-page-tab="${id}"]`);
        else { await ui.click("[data-panel-all-tabs] button"); await wait(seen(`[data-menu-entry="browser:${id}"]`), 3000); await ui.sleep(150); await ui.click(`[data-menu-entry="browser:${id}"]`); }
        await wait(`document.querySelector("${OPEN}")?.dataset.pageTab === "${id}"`, 5000);
        await ui.sleep(500);
        const m = await row();
        ui.check(`${where}: the row with page ${ids.indexOf(id) + 1} open`, !m.bad.length, m);
        widths[id] = await ui.js(`Math.round(document.querySelector("${OPEN}").getBoundingClientRect().width)`);
      }
      await shot(`tr-${where.replace(/\W+/g, "-")}.png`);
      return widths;
    };
    for (const w of [1707, 1440]) { await size(w); await each(`one column ${w}`); }
    await size(1707);
    await ui.sleep(300);
    await size(1440);
    ui.check("a smaller window keeps the open tab in sight", !(await row()).bad.length, await row());
    // The conversation as wide as it can be.
    await ui.js(`document.querySelector("[data-panel-resizer]").focus()`);
    await ui.press("Home");
    await ui.sleep(700);
    await each("narrowest");
    await ui.js(`document.querySelector("[data-panel-resizer]").dispatchEvent(new MouseEvent("dblclick", { bubbles: true }))`);
    await ui.sleep(500);
    await openPanel(ui, "files");
    await ui.sleep(500);
    await arrangePanel(ui, "files", "right");
    await ui.sleep(900);
    for (const w of [1707, 1440]) {
      await size(w);
      const widths = await each(`two columns ${w}`), long = Object.values(widths).filter((_, i) => i !== 1 && i !== 4);
      ui.check(`two columns ${w}: the open tab does not shrink from click to click`, Math.max(...long) - Math.min(...long) <= 40, widths);
    }
    await arrangePanel(ui, "files", "close");
    await ui.sleep(700);

    // The keys of the browser work on the tab of a page as in the page.
    await ui.js(`document.querySelector("${OPEN}").focus()`);
    const from = await openPage();
    await ui.press("Tab", { modifiers: ["control"] });
    ui.check("Ctrl+Tab on a tab opens the next page", await wait(`document.querySelector("${OPEN}")?.dataset.pageTab !== "${from}"`, 4000));
    await ui.sleep(300);
    ui.check("and the focus goes with it", await ui.js(`document.activeElement?.matches("${OPEN}")`));
    const count = loads;
    await ui.press("F5");
    for (let i = 0; i < 30 && loads === count; i++) await ui.sleep(100);
    ui.check("F5 on a tab loads the page again", loads > count, { count, loads });
    await ui.js(`document.querySelector("${OPEN}").focus()`);
    await ui.press("l", { modifiers: ["control"] });
    ui.check("Ctrl+L on a tab goes to the address", await wait(`document.activeElement?.matches(".wb-browser__address")`, 3000));

    // One line from the top of the window to its bottom.
    await openPanel(ui, "diff");
    await ui.sleep(700);
    const image = await picture(), data = image.toBitmap(), { width, height } = image.getSize(), k = width / 1440,
      x = await ui.js(`document.querySelector(".wb-pane-ground").getBoundingClientRect().left`), at = (px, py) => [...data.subarray((py * width + px) * 4, (py * width + px) * 4 + 3)].reverse();
    // The grip in the middle stands beside it.
    const line = [0.03, 0.12, 0.25, 0.75, 0.9, 0.99].map((y) => { const py = Math.round(height * y), px = Math.round((x + 0.5) * k - 0.5); return [at(px, py), at(px - 6, py)]; });
    ui.check("a line parts the conversation from the panels, from top to bottom", line.every(([on, beside]) => on[0] - beside[0] > 12), line);

    // Eight terminals take a long time to draw when their session is shown again; they are not what is looked at here.
    await openPanel(ui, "terminal");
    await ui.sleep(500);
    await arrangePanel(ui, "terminal", "close");
    await ui.sleep(700);
    // The icons at the end of the conversation keep their places.
    const icons = () => ui.js(`["[data-details-toggle]", '[data-testid="workbench-notifications-bell"]'].map((s) => Math.round(document.querySelector(s).getBoundingClientRect().left))`);
    const first = await icons(), other = await command(ui, "session.create", { projectId, permissionMode: "acceptEdits", title: "Second", worktree: { mode: "project_dir" } });
    await goTo(ui, `/workbench/${other.sessionId ?? other.session?.id ?? other.id}`);
    await ui.sleep(1500);
    await goTo(ui, `/workbench/${sessionId}`);
    await wait(`${seen("[data-details-toggle]")} && ${seen("[data-panel-area]")}`);
    await ui.sleep(1000);
    const again = await icons();
    ui.check("details and bell stay where they are after another session", first[0] < first[1] && first.every((v, i) => v === again[i]), { first, again });

    // The details beside the panels are still there after a new start.
    await large(2560, 1300);
    await ui.js(`document.querySelector("[data-details-toggle]").click()`);
    const both = `${seen(".wb-rail")} && ${seen("[data-panel-area]")}`;
    ui.check("the details stand beside the panels", await wait(both, 4000));
    await ui.sleep(300);
    await ui.js(`(setTimeout(() => location.reload(), 50), true)`);
    await ui.sleep(1500);
    ui.check("also after the app was loaded again", await wait(both, 20000));
    await shot("tr-details-again.png");

    // Without a session the search offers no panels.
    await size(1440);
    await goTo(ui, "/workbench");
    await ui.sleep(1200);
    await ui.press("k", { modifiers: ["control"] });
    await wait(seen('[data-testid="workbench-search-input"]'), 5000);
    await ui.sleep(300);
    ui.check("no panels are offered where there is no session", await ui.js(`!!document.querySelector('[data-testid^="workbench-search-action-"]') && !document.querySelector('[data-testid^="workbench-search-action-toggle"]')`));
  } finally {
    server.closeAllConnections?.();
    server.close();
  }
};
