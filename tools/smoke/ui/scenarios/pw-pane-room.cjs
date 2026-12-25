// Every panel at four window sizes (and with the app zoomed): wide enough, nothing cut, nothing covered, the web page
// exactly in its place. Then the start page of the browser, page sizes, icons of the tabs, and that the details come back.
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { nativeImage, webContents } = require("electron");
const { goTo, gw, laidOut, loginFromWelcome, openPanel, seen, send, skipTour } = require("./lib.cjs");
const { projectSession, toolMode } = require("./project.cjs");

const T = (id) => `[data-testid="${id}"]`;
const SIZES = [[1440, 900], [1280, 720], [1100, 700], [900, 640]];
const PANELS = ["browser", "terminal", "diff", "files", "plan", "tasks", "preview"];
const ICON = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/iZk9HQAAAABJRU5ErkJggg==";
const PAGE = `<!doctype html><meta name="viewport" content="width=device-width"><title>Little shop</title><link rel="icon" href="/icon.png">
<style>body{font:16px sans-serif;margin:0;background:#fff;color:#222}header{background:#335;color:#fff;padding:18px 24px;display:flex;justify-content:space-between}main{padding:24px;display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px}article{border:1px solid #ccd;border-radius:10px;padding:16px}</style>
<header><b>Little shop</b><span id=end>Basket</span></header><main>${["Tea", "Cups", "Kettle", "Honey", "Spoons", "Trays"].map((n) => `<article><h3>${n}</h3><p>In stock</p></article>`).join("")}</main>`;

module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, dir = path.join(RUN, "shop"), wc = ui.win().webContents;
  const wait = (what, timeout = 10000) => ui.waitFor(what, { timeout, every: 150 }).then(() => true, () => false);
  const size = async (w, h) => { ui.win().setContentSize(w, h); await wait(`Math.abs(innerWidth * ${wc.getZoomFactor()} - ${w}) < 2`, 5000); await laidOut(ui); await ui.sleep(800); };
  /** The sizes above, and the large ones: a window can hardly be larger than the screen, so there the app is made smaller. */
  const LARGE = [[1707, 1019], [2560, 1392]];
  const large = async (w, h) => {
    const { workAreaSize: screen } = require("electron").screen.getPrimaryDisplay(), zoom = Math.min(1, screen.width / w, (screen.height - 40) / h);
    wc.setZoomFactor(zoom);
    ui.win().setContentSize(Math.round(w * zoom), Math.round(h * zoom));
    await wait(`Math.abs(innerWidth - ${w}) < 4`, 5000); await laidOut(ui); await ui.sleep(800);
  };
  /** The top row of the window: what stands there can be clicked (Windows swallows clicks where the window can be moved),
      is large enough and keeps clear of the buttons of the window. */
  const topRow = () => ui.js(`(() => {
    const bad = [], regions = [], name = (e) => e.getAttribute("aria-label") || e.textContent.trim().slice(0, 20) || e.className;
    for (const e of document.querySelectorAll("*")) { const how = getComputedStyle(e).getPropertyValue("-webkit-app-region") || getComputedStyle(e).getPropertyValue("app-region"); if (how !== "drag" && how !== "no-drag") continue; const r = e.getBoundingClientRect(); if (r.width && r.height && r.top < 49) regions.push([how, r]); }
    const moves = (x, y) => { let last = null; for (const [how, r] of regions) if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) last = how; return last === "drag"; };
    const buttons = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--titlebar-controls-w")) || 0, side = document.querySelector(".wb-layout").getBoundingClientRect().left;
    let n = 0;
    for (const e of document.querySelectorAll('button, a[href], input, [role="tab"], [data-panel-resizer], [data-panel-split]')) {
      const r = e.getBoundingClientRect(), list = e.closest('.wb-pane-tabs [role="tablist"]')?.getBoundingClientRect();
      if (!r.width || !r.height || r.top >= 48 || e.closest("[inert], .wb-main") || !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) continue;
      if (list && (r.right <= list.left + 1 || r.left >= list.right - 1)) continue;
      n++;
      const y = (Math.max(0, r.top) + Math.min(48, r.bottom)) / 2;
      for (const x of [r.left + 2, (r.left + r.right) / 2, r.right - 2]) if (moves(x, y)) { bad.push(name(e) + " moves the window"); break; }
      if (r.right > innerWidth - buttons + .5) bad.push(name(e) + " lies under the buttons of the window");
      if (e.matches("[data-panel-resizer], [data-panel-split]") || r.left < side) continue;
      const least = e.matches(".wb-tabs__close") ? 24 : 32;
      if (r.height < least - .5 || r.width < least - .5) bad.push(name(e) + " is small " + [r.width, r.height]);
      const at = document.elementFromPoint((r.left + r.right) / 2, y);
      if (!e.contains(at)) bad.push(name(e) + " is covered by " + (at?.className ?? "nothing"));
    }
    if (!moves(innerWidth - buttons / 2, 24) && buttons) bad.push("nothing to take hold of the window by");
    const bars = [...document.querySelectorAll(".wb-tabbar")].map((e) => Math.round(e.getBoundingClientRect().top));
    return { bad, n, buttons, bars, drags: regions.some(([how]) => how === "drag") };
  })()`);
  const topIsFree = async (where) => { const t = await topRow(); ui.check(`${where}: everything in the top row can be clicked`, !t.bad.length && t.n > 4 && t.drags && t.buttons > 100, t); return t; };
  const views = () => ui.win().contentView.children.filter((v) => v.webContents && v.webContents !== wc && v.webContents.getURL().startsWith("http"));
  /** The window with the web page in its place: the page is a view of its own, which a picture of the window does not hold. */
  const shot = async (name) => {
    await wc.capturePage(); await ui.sleep(250);
    const image = await wc.capturePage(), view = views()[0];
    if (!view || image.isEmpty()) return fs.writeFileSync(path.join(RUN, name), image.toPNG());
    let page = null;
    // Right after a change of size the hidden window may have nothing to take a picture of yet.
    for (let i = 0; i < 8 && (!page || page.isEmpty()); i++) { page = await Promise.race([view.webContents.capturePage().catch(() => null), ui.sleep(3000)]); if (!page || page.isEmpty()) await ui.sleep(300); }
    if (!page || page.isEmpty()) report.push(`${name}: no picture of the page itself`);
    const all = image.toBitmap(), { width, height } = image.getSize(), k = width / ui.win().getContentSize()[0], raw = (img) => ({ data: img.toBitmap(), ...img.getSize() });
    const out = raw(image), b = view.getBounds();
    if (page && !page.isEmpty()) {
      const w = Math.round(b.width * out.width / ui.win().getContentSize()[0]), h = Math.round(b.height * out.width / ui.win().getContentSize()[0]), p = raw(page.resize({ width: w, height: h })), x0 = Math.round(b.x * k), y0 = Math.round(b.y * k), full = p.data.length / 4 / p.width;
      for (let y = 0; y < Math.min(full, height - y0); y++) p.data.copy(all, ((y + y0) * width + x0) * 4, y * p.width * 4, (y * p.width + Math.min(p.width, width - x0)) * 4);
    }
    fs.writeFileSync(path.join(RUN, name), nativeImage.createFromBitmap(all, { width, height }).toPNG());
  };
  const shown = (panel) => ui.js(`document.querySelector('[data-pane-heading][data-panel-tab]')?.dataset.panelTab === ${JSON.stringify(panel)} && ${seen("[data-panel-area]")}`);
  const open = async (panel) => {
    await openPanel(ui, panel);
    if (!(await wait(`document.querySelector('[data-pane-heading][data-panel-tab]')?.dataset.panelTab === ${JSON.stringify(panel)}`, 8000))) throw new Error(`${panel} did not open`);
    await wait(`!document.querySelector('[role="menu"]')`, 3000);
    await ui.sleep(700);
  };
  const newPage = async () => { await ui.click("[data-panel-add] button"); await wait(seen('[data-menu-entry="new:browser"]'), 3000); await ui.click('[data-menu-entry="new:browser"]'); };
  /** A narrower window puts the panels away; that may take a moment. */
  const ready = async (panel) => { for (let i = 0; i < 3; i++) { if (!(await shown(panel))) await open(panel); await ui.sleep(400); if (await shown(panel)) return; } };
  /** What is wrong with the open panel: a list of words, empty when all is well. */
  const measure = () => ui.js(`(() => {
    const bad = [], box = (e) => e.getBoundingClientRect(), n = Math.round, name = (e) => e.dataset?.testid || e.getAttribute("aria-label") || String(e.className?.baseVal ?? e.className).split(" ")[0] || e.tagName;
    const area = document.querySelector("[data-panel-area]"), a = box(area), tab = document.querySelector("[data-pane-heading][data-panel-tab]"), body = document.querySelector('[role="tabpanel"]:not([aria-hidden])[data-panel-instance]');
    const drawer = !!area.closest("[data-drawer-sheet], .wb-sheet-drawer-host");
    if (a.left < 0 || a.top < 0 || a.right > innerWidth + 1 || a.bottom > innerHeight + 1) bad.push("the panel leaves the window");
    if (document.documentElement.scrollWidth > innerWidth) bad.push("the window scrolls sideways");
    if (!drawer && a.width < 550) bad.push("only " + n(a.width) + " px wide");
    const main = box(document.querySelector(".wb-main"));
    if (!drawer && main.width < 359.5) bad.push("the conversation has " + n(main.width));
    const label = tab.querySelector(".wb-tabs__label") ?? tab, t = box(tab), list = box(tab.closest('[role="tablist"]'));
    if (t.left < list.left - 1 || t.right > list.right + 1 || label.scrollWidth > label.clientWidth + 1) bad.push("the tab of the panel is cut");
    // The names may make room, the icons of the other panels do not.
    if (a.width > 500) for (const e of document.querySelectorAll('.wb-pane-tabs [role="tab"]')) { const r = box(e), l = box(e.closest('[role="tablist"]')); if ((r.left < l.left - 1 || r.right > l.right + 1) && !document.querySelector("[data-panel-all-tabs] button")?.getClientRects().length) bad.push("the icon of a panel is cut and no list has it: " + e.dataset.panelTab); }
    const scrolls = (e) => { for (let p = e.parentElement; p && p !== area; p = p.parentElement) { const s = getComputedStyle(p); if (/auto|scroll/.test(s.overflowX + s.overflowY) && (p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1)) { const b = box(p), r = box(e); if (r.left < b.left || r.right > b.right || r.top < b.top || r.bottom > b.bottom) return true; } } return false; };
    for (const e of area.querySelectorAll('button, input, textarea, [role="tab"], [role="menuitem"], a[href], select')) {
      const r = box(e);
      if (!r.width || !r.height || e.closest("[inert]") || !e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) || e.classList.contains("xterm-helper-textarea") || scrolls(e)) continue;
      if (r.left < a.left - .5 || r.right > a.right + .5 || r.top < a.top - .5 || r.bottom > a.bottom + .5) { bad.push(name(e) + " sticks out " + [r.left - a.left, a.right - r.right, a.bottom - r.bottom].map(n)); continue; }
      const row = e.closest('.wb-pane-tabs [role="tablist"]'), seenIn = row && box(row);
      if (row && (r.right <= seenIn.left + 1 || r.left >= seenIn.right - 1)) continue; // the list of all tabs has it, see above
      const at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (!at || !(e.contains(at) || at.contains(e) || e.closest("label")?.contains(at))) bad.push(name(e) + " is covered by " + (at ? name(at) : "nothing"));
    }
    for (const e of [body, ...body.querySelectorAll("*")]) if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth && /auto|scroll/.test(getComputedStyle(e).overflowX) && !e.closest("pre, .xterm, .cm-editor, [data-scrolls-sideways], .wb-diff-body")) bad.push(name(e) + " scrolls sideways " + [e.scrollWidth, e.clientWidth]);
    for (const e of body.querySelectorAll(".wb-empty__title, .wb-empty__description, h2, h3, p")) if (e.checkVisibility() && (box(e).right > a.right + .5 || box(e).left < a.left - .5)) bad.push("text is cut: " + e.textContent.trim().slice(0, 30));
    for (const e of document.querySelectorAll(".wb-notice, [data-sonner-toast]")) { const r = box(e); if (r.width && r.left < a.right && r.right > a.left && r.top < a.bottom && r.bottom > a.top) bad.push("a notice lies on the panel"); }
    // Nor on anything else that can be used: the buttons of a waiting plan, of a message, the message box.
    const notice = document.querySelector(".wb-notice");
    if (notice) { const r = box(notice); if (r.right > innerWidth || r.bottom > innerHeight || notice.scrollWidth > notice.clientWidth + 1) bad.push("the notice is cut"); }
    for (const e of document.querySelectorAll('.wb-main button, .wb-main input, .wb-main textarea, .wb-main [contenteditable="true"], .wb-notice button')) {
      const r = box(e);
      let clip = innerHeight, from = 0;
      for (let p = e.parentElement; p; p = p.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowY)) { clip = Math.min(clip, box(p).bottom); from = Math.max(from, box(p).top); }
      const y = r.top + r.height / 2;
      if (!r.width || y < from || y > clip) continue;
      const at = document.elementFromPoint(r.left + r.width / 2, y), over = at?.closest(".wb-notice");
      if (e.closest(".wb-notice") ? !e.contains(at) : over) bad.push(name(e) + (e.closest(".wb-notice") ? " of the notice is covered" : " is under the notice"));
    }
    // Easy to hit and all alike: 32 px and an icon of 18, crosses and the button in the address field 24.
    for (const e of area.querySelectorAll('.wb-tabbar button, .wb-browser__bar button, .wb-files-toolbar .wb-files-icon, .wb-diff-file-bar button, .wb-preview-toolbar button')) {
      const r = box(e), small = e.matches('.wb-tabs__close, .wbt-tab-close, .wb-input-group__icon-btn'), least = small ? 24 : 32, icon = e.querySelector("svg");
      if (!r.width || !e.checkVisibility({ checkVisibilityCSS: true }) || e.matches(".wb-diff-total-stats")) continue;
      if (r.height < least - .5 || r.width < least - .5) bad.push(name(e) + " is small: " + [r.width, r.height].map(n));
      if (!small && icon && !icon.matches('.wb-browser-tab-icon') && Math.abs(box(icon).width - 18) > .6) bad.push(name(e) + " has an icon of " + box(icon).width);
      if (parseFloat(getComputedStyle(e).fontSize) < 12 && e.textContent.trim()) bad.push(name(e) + " has small text");
    }
    const tools = document.querySelector(".has-tools-row > .wb-pane-tools");
    if (tools && ![...tools.querySelectorAll("button")].some((e) => box(e).width)) bad.push("an empty row for tools");
    const bar = [...document.querySelectorAll(".wb-tabbar")].filter((e) => e.closest("[data-panel-group]") ? e.closest("[data-panel-group]").querySelector('[data-panel-tab="' + body.dataset.panelInstance.split(":").at(-1) + '"]') : true).at(-1);
    if (Math.abs(box(bar).bottom - box(body).top) > 1) bad.push("the bar and the panel do not meet " + [box(bar).bottom, box(body).top]);
    const strip = document.querySelector("[data-panel-resizer]");
    if (strip) { const s = box(strip), card = box(document.querySelector(".wb-card")); if (s.width < 12 || s.left < main.right - .5 || s.right > card.left + .5) bad.push("the strip to drag lies on something " + [s.left, s.right, main.right, card.left].map(n)); }
    return { bad, pane: n(a.width), chat: n(main.width), layout: n(box(document.querySelector(".wb-layout")).width), rail: ${seen(".wb-rail")}, drawer, notice: !!notice };
  })()`);
  /** The native view of the page against its place in the panel, in the pixels of the window. */
  const pageFits = async () => {
    const zoom = wc.getZoomFactor(), s = await ui.js(`(() => { const e = document.querySelector(".wb-browser-surface"); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; })()`);
    const view = views()[0]?.getBounds(), [w, h] = ui.win().getContentSize();
    if (!s || !view) return { ok: false, s, view };
    const p = s.map((v) => v * zoom);
    return { ok: view.x >= p[0] - 1.5 && view.y >= p[1] - 1.5 && view.x + view.width <= p[2] + 1.5 && view.y + view.height <= p[3] + 1.5 && view.x + view.width <= w && view.y + view.height <= h && view.width > 60, place: p.map(Math.round), view, zoom, screen: require("electron").screen.getPrimaryDisplay().scaleFactor };
  };
  const report = [];
  let noticed = 0;
  const verdict = (where, m) => { report.push(`${where}: pane ${m.pane}, chat ${m.chat}, layout ${m.layout}${m.rail ? ", rail" : ""}${m.drawer ? ", drawer" : ""} ${m.bad.join(" | ")}`); ui.check(`${where}: whole, nothing covered`, !m.bad.length, m); };

  const server = http.createServer((q, r) => q.url === "/icon.png" ? r.writeHead(200, { "content-type": "image/png" }).end(Buffer.from(ICON, "base64")) : q.url === "/slow" ? setTimeout(() => r.writeHead(200, { "content-type": "text/html" }).end("<title>Slow</title>late"), 4000) : r.writeHead(200, { "content-type": "text/html" }).end(PAGE));
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${server.address().port}/`;
  try {
    await size(...SIZES[0]);
    await loginFromWelcome(ui, "A");
    await projectSession(ui, dir, { "orders.js": "export const orders = [];\n", "index.html": "<h1>Shop</h1>\n", "src/cards.js": "export const a = 1;\n" });
    await gw(toolMode("Write", { file_path: path.join(dir, "cards.js"), content: "export const card = (o) => o.id;\n" }));
    await send(ui, "make the cards");
    await wait(`document.body.innerText.includes("MOCK-REPLY")`, 60000);
    await gw({ messages: "say Your page is ready: [the page](index.html)" });
    await send(ui, "show the page");
    await wait(`[...document.querySelectorAll(".wb-md a")].some((a) => a.textContent === "the page")`, 40000);
    await gw({ messages: "ok" });
    await skipTour(ui);

    for (const panel of PANELS) {
      await size(...SIZES[0]);
      if (panel === "plan") {
        // Like the real model: the plan goes into the plan file, then the plan mode is left.
        const { command } = require("./project.cjs"), id = await ui.js("location.pathname.split('/').pop()"), replies = await ui.js(`document.body.innerText.split("MOCK-REPLY").length`);
        await command(ui, "session.set_permission_mode", { sessionId: id, mode: "plan" });
        await gw(toolMode("Write", { file_path: "PLAN-FILE", content: "# Order cards\n\nShow each order as a card.\n\n1. Read `orders.js`\n2. Add a card for each order\n" }));
        await send(ui, "write a plan");
        await wait(`document.body.innerText.split("MOCK-REPLY").length > ${replies}`, 40000);
        await ui.sleep(800);
        await gw(toolMode("ExitPlanMode", {}));
        await send(ui, "show the plan");
        await wait(`!!document.querySelector('.wb-plan-card')`, 40000);
        await gw({ messages: "ok" });
      }
      if (panel === "preview") { await ui.js(`[...document.querySelectorAll(".wb-md a")].find((a) => a.textContent === "the page").setAttribute("data-pw", "")`); await ui.js(`document.querySelector("[data-pw]").scrollIntoView({ block: "center" })`); await ui.click("[data-pw]"); await ui.sleep(1500); }
      else await open(panel);
      if (panel === "browser") { await shot("pw-browser-start.png"); }
      for (const [w, h] of SIZES) {
        await size(w, h);
        await ready(panel);
        const m = await measure();
        noticed += m.notice;
        verdict(`${panel} ${w}x${h}`, m);
        await shot(`pw-${panel}-${w}.png`);
        if (panel === "browser" || panel === "diff") {
          const t = await topIsFree(`${panel} ${w}x${h}`), side = m.layout;
          if (!m.drawer) ui.check(`${panel} ${w}x${h}: the tabs stand in the top row`, t.bars[0] === 0, t.bars);
          if (!m.drawer) ui.check(`${panel} ${w}x${h}: the conversation keeps its room`, m.chat >= Math.min(519, side - 561) && m.pane + m.chat >= side - 1 && m.pane + m.chat <= side + 1, m);
        }
      }
      if (panel === "browser" || panel === "diff") {
        for (const [w, h] of LARGE) {
          await large(w, h);
          const m = await measure(), share = m.pane / m.layout, where = `${panel} ${w}x${h}`;
          verdict(where, m);
          ui.check(`${where}: the conversation has a third, but not less than 520`, m.chat >= 519 && Math.abs(m.pane - Math.min(m.layout * 2 / 3, m.layout - 520)) <= 3 && (w < 2000 || Math.abs(share - 2 / 3) < 0.005), { ...m, share });
          await topIsFree(where);
          await shot(`pw-${panel}-${w}.png`);
        }
        wc.setZoomFactor(1);
      }
    }
    ui.check("a notice stood there all the while", noticed > 20, noticed);
    // With the plan and its buttons in sight.
    for (const [w, h] of SIZES) {
      await size(w, h);
      await ready("tasks");
      await ui.js(`(() => { let p = document.querySelector(".wb-plan-card"); while (p && !(/auto|scroll/.test(getComputedStyle(p).overflowY) && p.scrollHeight > p.clientHeight + 1 && !p.closest(".wb-plan-card"))) p = p.parentElement; if (p) p.scrollTop = p.scrollHeight; })()`);
      await ui.sleep(600);
      const m = await measure();
      verdict(`the plan waits ${w}x${h}`, m);
      const free = await ui.js(`[...document.querySelectorAll('.wb-plan-card [data-testid^="workbench-prompt-"]')].map((e) => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); })`);
      if (!m.drawer) ui.check(`its buttons can be clicked at ${w}x${h}`, free.length > 1 && free.every(Boolean), free);
      await shot(`pw-plan-waits-${w}.png`);
    }
    // A page, also with the app zoomed.
    await size(...SIZES[0]);
    await open("browser");
    await ui.click(".wb-browser__address");
    await ui.type(url);
    await ui.press("Enter");
    for (let i = 0; i < 60 && !views().length; i++) await ui.sleep(200);
    await wait(`!!document.querySelector('${T("browser-tab-icon")}')?.naturalWidth`, 20000);
    await ui.sleep(1200);
    for (const zoom of [1, 1.25, 0.8]) for (const [w, h] of SIZES) {
      wc.setZoomFactor(zoom);
      await size(w, h);
      await ready("browser");
      await ui.sleep(300);
      const where = `the page at ${w}x${h}${zoom === 1 ? "" : `, zoom ${zoom}`}`, since = Date.now();
      let fit = await pageFits();
      // The page follows its place a moment later: a notice that moves above the message box makes the drawer lower.
      while (!fit.ok && Date.now() - since < 2000) { await ui.sleep(100); fit = await pageFits(); }
      fit.after = Date.now() - since;
      report.push(`${where}: ${JSON.stringify(fit)}`);
      ui.check(`${where} is in its place`, fit.ok, fit);
      const m = await measure();
      if (zoom === 1) verdict(where, m);
      await shot(`pw-page-${w}-${zoom}.png`);
    }
    wc.setZoomFactor(1);
    await size(...SIZES[0]);
    await ready("browser");
    for (const [w, h] of LARGE) { await large(w, h); verdict(`the page at ${w}x${h}`, await measure()); ui.check(`the page at ${w}x${h} is in its place`, (await pageFits()).ok); await topIsFree(`the page at ${w}x${h}`); await shot(`pw-page-${w}.png`); }
    wc.setZoomFactor(1);
    await size(...SIZES[0]);
    // What has no room in the row is in its list.
    ui.check("a list of all tabs stands beside those that do not fit", await ui.js(seen("[data-panel-all-tabs] button")));
    await ui.click("[data-panel-all-tabs] button"); await wait(seen('[data-menu-entry="tasks"]'), 3000); await shot("pw-all-tabs.png");
    await ui.click('[data-menu-entry="tasks"]');
    ui.check("and leads to them", await wait(`document.querySelector('[data-pane-heading][data-panel-tab]')?.dataset.panelTab === "tasks"`, 4000));
    await ui.sleep(500);
    await ready("browser");
    ui.check("the tab shows the icon and the title of the page", await wait(`!!document.querySelector('${T("browser-tab-icon")}')?.naturalWidth && document.querySelector('[data-page-tab][data-pane-heading]')?.textContent.includes("Little shop")`));

    // The strip between conversation and panels, with real input events: also from its outer pixels and over the web page.
    const strip = () => ui.js(`(() => { const r = document.querySelector("[data-panel-resizer]").getBoundingClientRect(), p = document.querySelector("[data-panel-area]").getBoundingClientRect(), e = document.querySelector("[data-panel-resizer]"); return { left: r.left, right: r.right, y: r.top + r.height / 2, pane: Math.round(p.width), now: Number(e.getAttribute("aria-valuenow")), most: Number(e.getAttribute("aria-valuemax")), saved: localStorage.getItem("fluxgate-agent:workbench-panes-width") }; })()`);
    const mouse = (type, x, y, more = {}) => wc.sendInputEvent({ type, x: Math.round(x), y: Math.round(y), button: "left", clickCount: 1, ...more });
    const pull = async (x, y, by) => {
      mouse("mouseMove", x, y); mouse("mouseDown", x, y);
      for (let i = 1; i <= 8; i++) { mouse("mouseMove", x + by * i / 8, y, { modifiers: ["leftButtonDown"] }); await ui.sleep(40); }
      const during = await strip();
      return { during, letGo: async () => { mouse("mouseUp", x + by, y); await ui.sleep(400); return strip(); } };
    };
    await ui.js(`document.querySelector("[data-panel-resizer]").dispatchEvent(new MouseEvent("dblclick", { bubbles: true }))`);
    await ui.sleep(300);
    const start = await strip();
    const grip = await ui.js(`(() => { const s = getComputedStyle(document.querySelector("[data-panel-resizer] .wb-grip"), "::after"); return [Number(s.opacity), parseFloat(s.height), parseFloat(s.width)]; })()`);
    ui.check("the strip has a grip that is always there", grip[0] >= 0.5 && grip[1] >= 24 && grip[2] >= 3, grip);
    for (const [edge, x] of [["left", start.left + 1], ["right", start.right - 2]]) {
      const p = await pull(x, start.y, -100), at = await p.letGo();
      ui.check(`the strip can be taken by its ${edge} edge`, Math.abs(at.pane - start.pane - 100) <= 2 && Number(at.saved) === at.pane, { start, at });
      await ui.sleep(600);
      const over = views()[0].getBounds(), q = await pull(at.left + 4, at.y, 160);
      if (edge === "left") await shot("pw-dragging-1440.png");
      await ui.sleep(500);
      ui.check(`no hint while dragging (${edge})`, !(await ui.js(`!!document.querySelector(".wb-tooltip-popup")`)));
      const back = await q.letGo();
      ui.check(`dragging goes on over the web page (${edge})`, at.left + 164 > over.x + 60 && Math.abs(back.pane - at.pane + 160) <= 2 && !(await ui.js(`document.querySelector(".wb-workspace").classList.contains("resizing")`)), { over, at, during: q.during, back });
      await ui.sleep(600);
      const fit = await pageFits();
      ui.check("the page follows the new width", fit.ok, fit);
      const now = await strip(), y = now.y, m = (now.left + now.right) / 2;
      for (const clickCount of [1, 2]) { mouse("mouseDown", m, y, { clickCount }); mouse("mouseUp", m, y, { clickCount }); await ui.sleep(60); }
      await ui.sleep(300);
      const reset = await strip();
      ui.check("a double click brings the usual width back", reset.pane === start.pane && reset.saved === null, { start, reset });
    }
    // A hidden window tells the page of the pointer about once a second: leaving and coming back must not become one move.
    mouse("mouseMove", start.left - 200, start.y); await ui.sleep(2500);
    mouse("mouseMove", start.left + 7, start.y); await ui.sleep(60); mouse("mouseMove", start.left + 8, start.y);
    ui.check("the strip says what it can do", await wait(`[...document.querySelectorAll('.wb-tooltip-popup')].some((e) => e.textContent.includes("双击恢复默认"))`, 4000));
    await shot("pw-strip-hover-1440.png");
    mouse("mouseMove", start.left - 200, start.y);
    // Large and back.
    for (const chosen of [null, 480]) {
      if (chosen) { const s = await strip(); await (await pull(s.left + 6, s.y, s.pane - chosen)).letGo(); }
      const before = await strip();
      await ui.click('[data-panels-wide="enlarge"]'); await ui.sleep(500);
      const large = await strip();
      ui.check(`one click makes the panels as wide as they can be${chosen ? ", also from a chosen width" : ""}`, large.pane === large.most && large.pane > before.pane + 40 && large.saved === before.saved, { before, large });
      await ui.sleep(400);
      ui.check("the page in the large panel is in its place", (await pageFits()).ok);
      verdict("the large panel", await measure());
      await shot(`pw-large-${chosen ?? "usual"}-1440.png`);
      await ui.click('[data-panels-wide="back"]'); await ui.sleep(500);
      const again = await strip();
      ui.check("and one click brings the width from before back", again.pane === before.pane && again.saved === before.saved, { before, again });
    }
    await ui.js(`document.querySelector("[data-panel-resizer]").focus()`);
    const k = await strip();
    await ui.press("Left"); await ui.sleep(200);
    ui.check("the arrow keys still change the width", (await strip()).pane === k.pane + 16, [k, await strip()]);
    await ui.js(`document.querySelector("[data-panel-resizer]").dispatchEvent(new MouseEvent("dblclick", { bubbles: true }))`);
    await ui.sleep(500);

    // Two and three cards: the strips between them are as easy to take.
    const put = async (panel, entry) => { await ui.click(`[data-panel-arrange="${panel}"] button`); await wait(seen(`[data-menu-entry="${entry}"]`), 3000); await ui.click(`[data-menu-entry="${entry}"]`); await ui.sleep(700); };
    await put("browser", "down");
    verdict("two cards 1440x900", await measure());
    await shot("pw-cards-1440.png");
    const line = () => ui.js(`(() => { const r = document.querySelector("[data-panel-split]").getBoundingClientRect(); return { x: r.left + r.width / 2, top: r.top, bottom: r.bottom, cards: [...document.querySelectorAll(".wb-card")].map((e) => { const c = e.getBoundingClientRect(); return [Math.round(c.top), Math.round(c.bottom)]; }) }; })()`);
    const l1 = await line();
    ui.check("the strip between two cards lies on neither", l1.bottom - l1.top >= 12 && l1.cards[0][1] <= l1.top + 1 && l1.cards[1][0] >= l1.bottom - 1, l1);
    for (const y of [l1.top + 1, l1.bottom - 2]) {
      const a = await line(), at = y - l1.top + a.top;
      mouse("mouseMove", a.x, at); mouse("mouseDown", a.x, at);
      for (let i = 1; i <= 6; i++) { mouse("mouseMove", a.x, at + 10 * i, { modifiers: ["leftButtonDown"] }); await ui.sleep(40); }
      mouse("mouseUp", a.x, at + 60); await ui.sleep(400);
      const b = await line();
      ui.check("it can be dragged from its edge, over the web page", Math.abs(b.top - a.top - 60) <= 2, { a, b });
      for (const clickCount of [1, 2]) { mouse("mouseDown", b.x, b.top + 6, { clickCount }); mouse("mouseUp", b.x, b.top + 6, { clickCount }); await ui.sleep(60); }
      await ui.sleep(300);
      const c = await line();
      ui.check("a double click makes both alike", Math.abs((c.cards[0][1] - c.cards[0][0]) - (c.cards[1][1] - c.cards[1][0])) <= 12, c);
    }
    for (const [w, h] of [SIZES[1], SIZES[3]]) { await size(w, h); await ready("browser"); verdict(`cards ${w}x${h}`, await measure()); await shot(`pw-cards-${w}.png`); }
    await size(...SIZES[0]); await ready("browser");
    await put("browser", "up").catch(() => {});
    // Back into one card.
    const many = await ui.js(`document.querySelectorAll("[data-panel-group]").length`);
    if (many > 1) { const [from, to] = await ui.js(`['[data-panel-tab="browser"]', '[data-panel-group]:not(:has([data-panel-tab="browser"])) [data-panel-tab]'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; })`); mouse("mouseMove", ...from); mouse("mouseDown", ...from); for (let i = 1; i <= 8; i++) { mouse("mouseMove", from[0] + (to[0] - from[0]) * i / 8, from[1] + (to[1] - from[1]) * i / 8, { modifiers: ["leftButtonDown"] }); await ui.sleep(40); } mouse("mouseUp", ...to); await ui.sleep(600); }
    ui.check("a panel dragged by its tab joins the others", await ui.js(`document.querySelectorAll("[data-panel-group]").length`) === 1);

    // Page sizes: the page gets that width and is made smaller until it fits.
    const inPage = (code) => views()[0].webContents.executeJavaScript(code);
    for (const [w, h] of [SIZES[0], SIZES[3]]) {
      await size(w, h);
      await ready("browser");
      for (const [id, width] of [["phone", 390], ["tablet", 820], ["desktop", 1280]]) {
        await ui.click(`[data-page-size="${id}"]`);
        await wait(`document.querySelector('[data-page-size="${id}"]')?.getAttribute("aria-pressed") === "true"`, 4000);
        await ui.sleep(900);
        const fit = await pageFits(), inner = await inPage("innerWidth");
        ui.check(`a page as wide as a ${id} is whole at ${w}x${h}`, fit.ok && Math.abs(inner - width) <= 2, { ...fit, inner });
        verdict(`page size ${id} ${w}x${h}`, await measure());
        await shot(`pw-size-${id}-${w}.png`);
      }
      // Another page keeps the size.
      if (w === SIZES[0][0]) {
        await inPage("location.href = '/again'");
        await ui.sleep(1200);
        ui.check("the size stays on the next page", Math.abs(await inPage("innerWidth") - 1280) <= 2, await inPage("innerWidth"));
      }
      await ui.click('[data-page-size="fit"]');
      await ui.sleep(900);
      const fit = await pageFits();
      ui.check(`the page fills the panel again at ${w}x${h}`, fit.ok && Math.abs(await inPage("innerWidth") - (fit.place[2] - fit.place[0])) <= 3, { ...fit, inner: await inPage("innerWidth") });
    }
    await size(...SIZES[0]);
    await ready("browser");

    // A page that takes its time, a server that is not there, and the pages seen before.
    const visit = async (to) => { await ui.click(".wb-browser__address"); await ui.js(`document.querySelector(".wb-browser__address").select()`); await ui.type(to); await ui.press("Enter"); };
    await visit(`${url}slow`);
    ui.check("a loading page shows its progress", await wait(seen(T("browser-progress")), 3000));
    await wait(`!document.querySelector('${T("browser-progress")}')`, 9000);
    await visit("http://localhost:1/");
    await wait(seen(T("browser-problem")), 8000);
    // Port 1 is one that Chromium never opens; a port nobody listens on answers with a refusal.
    ui.check("a page that does not open says so and can be tried again", await ui.js(seen(T("browser-retry"))));
    await ui.sleep(500);
    await shot("pw-failed.png");
    const free = await new Promise((done) => { const s = http.createServer().listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => done(port)); }); });
    await visit(`http://127.0.0.1:${free}/`);
    ui.check("where no server runs yet the browser says that", await wait(seen('[data-problem="noServer"]'), 12000));
    await ui.sleep(500);
    await shot("pw-no-server.png");
    await visit(url);
    await wait(seen(".wb-browser-surface"), 8000);
    // A crash while the page is still being opened is only a detour: it opens in the next process.
    const opened = () => { const wc = views()[0]?.webContents; return !!wc && !wc.isLoading() && wc.getURL() === url; };
    for (let i = 0; i < 60 && !opened(); i++) await ui.sleep(150);
    ui.check("the page is there before it crashes", opened(), views()[0]?.webContents.getURL());
    views()[0]?.webContents.forcefullyCrashRenderer();
    ui.check("a page that crashed says so", await wait(seen('[data-problem="crashed"]'), 8000));
    await ui.sleep(500);
    await shot("pw-crashed.png");
    await ui.click(T("browser-retry"));
    ui.check("and opens again", await wait(`!document.querySelector("[data-problem]") && ${seen(".wb-browser-surface")}`, 8000));
    await visit(`http://127.0.0.1:${free}/`);
    await wait(seen('[data-problem="noServer"]'), 12000);
    await newPage();
    ui.check("a new tab offers the pages seen before", await wait(`[...document.querySelectorAll('${T("browser-start-recent")}')].some((e) => e.textContent.includes("Little shop"))`, 6000));
    ui.check("the address field of the new tab has the focus", await wait(`document.activeElement?.matches(".wb-start .wb-browser__address")`, 3000));
    for (const [w, h] of SIZES) {
      await size(w, h);
      await ready("browser");
      verdict(`start page ${w}x${h}`, await measure());
      await shot(`pw-start-${w}.png`);
    }
    await size(...SIZES[0]);
    await ui.click(T("browser-start-recent"));
    ui.check("a page seen before opens again", await wait(seen(".wb-browser-surface"), 6000));

    // The menu leads to the list of allowed sites itself.
    await ui.click(".wb-browser-menu-anchor button");
    await wait(seen('[role="menuitem"]'), 3000);
    await ui.js(`[...document.querySelectorAll('[role="menuitem"]')].find((e) => /允许的网站/.test(e.textContent)).setAttribute("data-pw-sites", "")`);
    await ui.click("[data-pw-sites]");
    const list = '[data-testid="settings-dialog"] [data-group="sites"]';
    ui.check("'Allowed sites' shows the list of sites", await wait(`(() => { const e = document.querySelector('${list}'), r = e?.getBoundingClientRect(); if (!r?.height || r.top < 0 || r.bottom > innerHeight) return false; return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + 10)); })()`, 10000));
    await ui.sleep(700);
    await shot("pw-sites.png");
    await ui.click(T("settings-dialog-close"));
    await ui.sleep(700);

    // The details make way for the panels, come back after them, and can take their turn.
    const rail = () => ui.js(seen(".wb-rail")), toggle = async () => { await ui.click("[data-details-toggle]"); await ui.sleep(500); };
    ui.check("the details make way for the panel", !(await rail()));
    await ui.click("[data-panels-hide]");
    await wait(seen("[data-panels-open] button"), 4000);
    await topIsFree("without panels");
    await ui.click("[data-panels-open] button"); await wait(seen('[data-menu-entry="terminal"]'), 3000);
    const offers = await ui.js(`[...document.querySelectorAll("[data-menu-entry]")].map((e) => e.dataset.menuEntry)`);
    ui.check("one button with a name opens every panel", ["terminal", "diff", "browser", "files", "plan", "tasks"].every((id) => offers.includes(id)) && await ui.js(`document.querySelector("[data-panels-open]").textContent.includes("面板")`), offers);
    await shot("pw-closed-menu.png");
    await ui.press("Escape"); await ui.sleep(300);
    ui.check("the details come back when the panels are gone", await wait(seen(".wb-rail"), 4000));
    await open("browser");
    await toggle();
    ui.check("the details asked for take the turn of the panels", (await rail()) && !(await ui.js(seen("[data-panel-area]"))));
    await toggle();
    ui.check("the details can be closed", !(await rail()));
    await open("browser");
    await ui.click("[data-panels-hide]");
    await ui.sleep(600);
    ui.check("details closed by hand stay closed", !(await rail()));
    await toggle();
    ui.check("and open again when asked for", await rail());

    await large(...LARGE[1]);
    if (!(await ui.js(seen("[data-panel-area]")))) { await ui.js(`document.querySelector("[data-panels-open] button").focus()`); await ui.press("Enter"); await wait(seen('[data-menu-entry="again"]'), 3000); await ui.js(`document.querySelector('[data-menu-entry="again"]').click()`); await ui.sleep(700); }
    // There is room for the details as well when they are asked for.
    await ui.js(`document.querySelector("[data-details-toggle]").click()`); await ui.sleep(700);
    const both = await measure();
    ui.check("in a wide window the details stand between the conversation and the panels", both.rail && await ui.js(`(() => { const r = (s) => document.querySelector(s).getBoundingClientRect(); return r(".wb-rail").left >= r(".wb-main").right - 1 && r(".wb-rail").right <= r(".wb-card").left + 1 && r("[data-panel-area]").right >= innerWidth - 1; })()`), both);
    await topIsFree("with the details");
    await shot("pw-details-2560.png");
    await ui.js(`document.querySelector("[data-details-toggle]").click()`); await ui.sleep(500);
    wc.setZoomFactor(1);
    await size(...SIZES[0]);

    // The other language.
    await ui.js(`(localStorage.setItem("fluxgate-agent:locale", "en"), setTimeout(() => location.reload(), 50), true)`);
    await ui.sleep(1500);
    ui.check("the app speaks English", await wait(`document.body.innerText.includes("New project") && ${seen(".wb-composer")}`, 20000));
    await ui.sleep(1500);
    for (const panel of ["terminal", "tasks", "browser"]) for (const [w, h] of [SIZES[0], SIZES[2], SIZES[3]]) {
      await size(w, h);
      await ready(panel);
      if (panel === "browser" && await ui.js(`!${seen(".wb-start")}`)) { await newPage(); await ui.sleep(600); }
      verdict(`${panel} ${w}x${h}, English`, await measure());
      await shot(`pw-en-${panel}-${w}.png`);
    }
    await visit(`http://127.0.0.1:${free}/`);
    ui.check("the missing server is named in English, too", await wait(`document.querySelector('[data-problem="noServer"]')?.innerText.includes("No server at")`, 12000));
    await shot("pw-en-no-server.png");
  } finally {
    fs.writeFileSync(path.join(RUN, "pw-report.txt"), report.join("\n"));
    server.closeAllConnections?.();
    server.close();
  }
};
