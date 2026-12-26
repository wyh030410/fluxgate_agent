// The card of a website Claude opened: picture, title and state in the conversation, above the folded tool calls; the
// panel comes up while the page loads and the cursor stays in the message box. Phase 2: after a new start of the app.
const fs = require("node:fs");
const path = require("node:path");
const { webContents } = require("electron");
const { goTo, gw, gwRequests, loginFromWelcome, seen, send, splashGone, chooseNoFolder } = require("./lib.cjs");
const { PREVIEW, command, projectSession } = require("./project.cjs");

const NEWS = "https://newsroom.example/press/third-quarter", TITLE = "Northwind Announces Financial Results for Third Quarter Fiscal 2027 <b>and more</b>";
const page = (title, body) => `<!doctype html><title>${title.replace(/</g, "&lt;")}</title><style>body{margin:0;font:17px/1.5 Arial,sans-serif;color:#111;background:#fff}header{background:#5b2a86;color:#fff;padding:18px 28px;font-size:26px;font-weight:700}nav{background:#222;color:#eee;padding:12px 28px}main{padding:26px 28px}h1{font-size:32px;line-height:1.2;margin:0 0 12px}</style><header>Northwind Newsroom</header><nav>Press Release</nav><main>${body}</main>`;
const PAGES = {
  "newsroom.example": page(TITLE, `<h1>Northwind Announces Financial Results for Third Quarter Fiscal 2027</h1><p>November 17, 2026</p><p>${"Revenue rose in all regions. ".repeat(40)}</p>`),
  "accounts.example": page("Sign in", `<h1>Sign in</h1><form><input name="user"><input type="password"></form>`)
};
const T = (id) => `[data-testid="web-page-card${id ? `-${id}` : ""}"]`;

module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, note = path.join(process.env.FLUXGATE_STUDIO_USER_DATA, "wc-session.txt");
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, name)); await ui.sleep(300); } };
  const size = async (w, h) => { ui.win().setContentSize(w, h); await ui.waitFor(`innerWidth === ${w}`, { timeout: 5000 }).catch(() => {}); await ui.sleep(700); };
  const panes = () => webContents.getAllWebContents().filter((w) => !w.isDestroyed() && w !== ui.win().webContents && !w.getURL().includes("/workbench") && /^(https?|about):/.test(w.getURL()));
  const text = (id, n = 0) => ui.js(`document.querySelectorAll('${T(id)}')[${n}]?.innerText.trim() ?? null`);
  const count = (id = "") => ui.js(`document.querySelectorAll('${T(id)}').length`);
  const panel = () => ui.js(`document.querySelector('[data-panel-tab][data-pane-heading]')?.dataset.panelTab ?? null`);
  const until = (code, timeout = 20000) => ui.waitFor(code, { timeout }).catch(() => false);
  const mock = (session) => session.protocol.handle("https", (req) => new Response(PAGES[new URL(req.url).hostname] ?? "", { headers: { "content-type": "text/html; charset=utf-8" } }));
  const look = async (name) => { await ui.js(`document.querySelector('${T()}')?.scrollIntoView({ block: "center" })`); await ui.sleep(600); await shot(name); };
  const drawn = `document.querySelector('${T("picture")}')?.naturalWidth > 300`;

  if (process.env.FLUXGATE_UI_PHASE === "2") {
    await splashGone(ui);
    await goTo(ui, `/workbench/${fs.readFileSync(note, "utf8")}`);
    ui.check("after a new start of the app the cards are there with the picture", await until(drawn) && (await count()) === 2, await count());
    await ui.sleep(1500);
    ui.check("the same title, and it says that the panel does not have the page now", (await text("title")) === TITLE && /newsroom\.example，已不在浏览器面板中/.test(await text("where")), await text("where"));
    await look("wc-7-restart.png");
    return;
  }

  await loginFromWelcome(ui, "A");
  // Not into the clipboard of this computer.
  await ui.js(`Object.defineProperty(navigator.clipboard, "writeText", { value: async (t) => { window.__copied = t; } }), true`);
  const { sessionId, projectId } = await projectSession(ui, path.join(RUN, "shop"), { "index.html": "<!doctype html><title>Mine</title><h1>Mine</h1>", "a.txt": "a", "b.txt": "b" }, "default");
  fs.writeFileSync(note, sessionId);
  await command(ui, "settings.set", { scope: "account", key: "permissions.allowBypass", value: true });
  await command(ui, "session.set_permission_mode", { sessionId, mode: "bypassPermissions", bypassConfirmed: true });
  let turn = 0;
  /** One turn of the model: steps of tools and texts; ends with its own last words. */
  const play = async (steps, during) => {
    const end = `END-${++turn}`;
    await gw({ messages: `play ${JSON.stringify({ main: [...steps, { text: `The figures are from the announcement. ${end}` }] })}` });
    await send(ui, `question ${turn}`);
    const ended = until(`document.body.innerText.includes("${end}")`, 60000);
    await during?.();
    const ok = await ended;
    await ui.sleep(900);
    return ok;
  };
  const nav = (url, more = {}) => ({ ...more, tool: { name: `${PREVIEW}preview_navigate`, input: { url } } });
  const readFile = (f) => ({ tool: { name: "Read", input: { file_path: path.join(RUN, "shop", f) } } });

  ui.check("a page of the project opens as before", await play([nav("index.html")]) && (await panel()) === "browser" && (await count()) === 0, await count());
  mock(panes().find((w) => w.getTitle() === "Mine").session);
  await ui.click('[data-panel-close], [data-pane-close]').catch(() => {});
  await ui.sleep(500);

  let revealed = null;
  const done = await play([
    { text: "I will use the figures that the company published.", ...readFile("a.txt") }, nav(NEWS), { tool: { name: "Bash", input: { command: "echo one" } } }, { tool: { name: "Glob", input: { pattern: "*.txt" } } }, readFile("b.txt"), { tool: { name: `${PREVIEW}preview_list`, input: {} } }, { ...nav(NEWS), wait: 3 }
  ], async () => {
    await until(`document.querySelector('[data-panel-tab][data-pane-heading]')?.dataset.panelTab === "browser"`, 30000);
    revealed = await ui.js(`document.activeElement?.dataset.testid ?? document.activeElement?.tagName`);
    await ui.type("draft");
  });
  ui.check("the turn ended", done);
  ui.check("the panel came up by itself and the cursor stayed in the message box", revealed === "workbench-composer-input" && await ui.js(`(document.querySelector('[data-testid="workbench-composer-input"]').value ?? document.querySelector('[data-testid="workbench-composer-input"]').innerText).includes("draft")`), revealed);
  await ui.js(`(() => { const e = document.querySelector('[data-testid="workbench-composer-input"]'); e.focus(); e.select?.(); })()`);
  await ui.press("Backspace");
  ui.check("opened twice in one turn: one card, with a picture", (await count()) === 1 && await until(drawn), await count());
  ui.check("title as text and the state", (await text("title")) === TITLE && (await text("where")) === "newsroom.example，已在浏览器面板中打开", [await text("title"), await text("where")]);
  const order = await ui.js(`(() => { const c = document.querySelector('${T()}'), g = [...document.querySelectorAll('[data-testid="workbench-tool-group"]')].at(-1), said = [...document.querySelectorAll('[data-testid="workbench-transcript"] li')].find((l) => l.innerText.includes("I will use")); return { outside: !c.closest('[data-testid="workbench-tool-group"]'), above: !!(c.compareDocumentPosition(g) & 4), below: !!(said.compareDocumentPosition(c) & 4), width: Math.round(c.getBoundingClientRect().width), text: Math.round(said.getBoundingClientRect().width), group: g.innerText }; })()`);
  ui.check("between Claude's words and the folded tool calls, as wide as the text", order.outside && order.above && order.below && Math.abs(order.width - order.text) < 2, order);
  ui.check("the folded line names the kinds and the rest", /读取了 2 个文件/.test(order.group) && /已运行 1 个命令/.test(order.group) && /以及另外 \d+ 项操作/.test(order.group), order.group);
  ui.check("every control is at least 32 px high", await ui.js(`[...document.querySelectorAll('${T()} button')].every((b) => b.getBoundingClientRect().height >= 32)`));
  const events = JSON.stringify((await ui.api(`/api/v1/workbench/sessions/${sessionId}/events?limit=500`)).body?.data?.events.filter((e) => e.kind === "page.opened")), id = /"attachmentId":"([^"]+)"/.exec(events)?.[1];
  // The app window adds its token to every request, so the one without is sent from here.
  const file = await ui.js(`[location.origin + "/api/v1/workbench/attachments/${id}", window.studioDesktop.apiToken]`);
  const got = [];
  for (const headers of [{}, { "X-Studio-Token": file[1] }]) await fetch(file[0], { headers }).then(async (r) => got.push([r.status, r.headers.get("content-type"), (await r.arrayBuffer()).byteLength]));
  ui.check("the picture is small and served to the app only", got[0][0] === 401 && got[1][0] === 200 && got[1][1] === "image/webp" && got[1][2] < 150000, got);
  const asked = await gwRequests();
  ui.check("nothing of the picture went to the model", !JSON.stringify(asked).includes(id));
  await look("wc-1-card.png");
  await size(1500, 900);
  await look("wc-2-wide.png");

  // The user closes the tab.
  const tab = `[...document.querySelectorAll('[data-panel-host="browser"] button')].find((b) => /关闭/.test(b.getAttribute("aria-label") ?? "") && /标签/.test(b.getAttribute("aria-label")))`;
  for (let i = 0; i < 4 && await ui.js(`!!(${tab})`); i++) { await ui.js(`(${tab}).click()`); await ui.sleep(500); }
  for (const w of panes()) w.isDestroyed() || w.getURL().startsWith("https://newsroom") && w.close();
  ui.check("closed: the card says so", await until(`document.querySelector('${T("where")}').innerText === "newsroom.example，已不在浏览器面板中"`, 8000), await text("where"));
  await look("wc-3-closed.png");
  await ui.click(T("open"));
  // The tab has the address before the page has come.
  for (let i = 0; i < 40 && !panes().some((w) => w.getURL() === NEWS); i++) await ui.sleep(250);
  ui.check("Open shows the page again, without a question", await until(`document.querySelector('${T("where")}').innerText.includes("已在浏览器面板中打开")`, 10000) && panes().some((w) => w.getURL() === NEWS) && (await panel()) === "browser" && !(await ui.js(seen('[data-testid="workbench-site-once"]'))), [await text("where"), await panel(), webContents.getAllWebContents().map((w) => w.getURL())]);
  const tabs = panes().filter((w) => w.getURL() === NEWS).length;
  await ui.sleep(500);
  await ui.click(T("open"));
  await ui.sleep(1200);
  ui.check("again: the tab that is there, no second one", panes().filter((w) => w.getURL() === NEWS).length === tabs, tabs);

  await ui.js(`document.querySelector('${T("more")}').focus()`);
  await ui.press("Enter");
  ui.check("the menu opens by keyboard", await until(seen(T("copy")), 4000));
  await ui.sleep(400);
  ui.check("its entries are at least 32 px high", await ui.js(`[...document.querySelectorAll('.wb-page-card-menu [data-slot="menu-item"]')].every((b) => b.getBoundingClientRect().height >= 32)`));
  await shot("wc-4-menu.png");
  const before = ui.opened.length;
  await ui.click(T("external"));
  await ui.sleep(800);
  ui.check("open in the system browser", ui.opened.length === before + 1 && JSON.stringify(ui.opened.at(-1)).includes(NEWS), ui.opened);
  await ui.click(T("more"));
  await ui.click(T("copy"));
  // The closed menu gives the focus back to its button, which must be over before the next message is typed.
  await until(`!document.querySelector('${T("copy")}') && document.activeElement?.matches('${T("more")}')`, 5000);
  await ui.sleep(500);
  const copied = await ui.js("window.__copied");
  ui.check("copy the link", copied === NEWS, copied);

  await play([nav("https://accounts.example/login", { text: "This page wants a sign-in." })]);
  ui.check("a page with a password field has a card without a picture", (await count()) === 2 && (await ui.js(`document.querySelectorAll('${T()}')[1].querySelector('img') === null`)), await count());
  await ui.js(`document.querySelectorAll('${T()}')[1].scrollIntoView({ block: "center" })`);
  await ui.sleep(700);
  await shot("wc-5-no-picture.png");
  await size(900, 640);
  await look("wc-6-900x640.png");
  ui.check("nothing is cut off at 900 x 640", await ui.js(`(() => { const c = document.querySelector('${T()}'), r = c.getBoundingClientRect(), b = c.querySelector('${T("more")}').getBoundingClientRect(); return b.right <= r.right && r.right <= innerWidth && c.querySelector('${T("title")}').getBoundingClientRect().width > 80; })()`));
  await size(1400, 860);
  await command(ui, "settings.set", { scope: "account", key: "permissions.allowBypass", value: true }).catch(() => {});

  // Why a page does not open is said in words that help.
  const browser = (enabled) => ui.js(`window.studioDesktop.workbenchBrowser.setSettings({ enabled: ${enabled} })`);
  await browser(false);
  await ui.sleep(800);
  await ui.js(`document.querySelector('${T()}').scrollIntoView({ block: "center" })`);
  await ui.click(T("open"));
  ui.check("the browser is switched off: the card says that, not \"try again\"", await until(`document.body.innerText.includes("内置浏览器已在设置中关闭") && !document.body.innerText.includes("没能打开")`, 5000));
  await shot("wc-10-browser-off.png");
  await browser(true);
  await ui.sleep(800);

  // English, by the settings.
  await ui.click('[data-testid="sidebar-account-btn"]');
  await ui.waitFor(seen('[data-testid="account-menu-settings"]'));
  await ui.sleep(500);
  await ui.click('[data-testid="account-menu-settings"]');
  await ui.waitFor(seen('[data-testid="settings-tab-general"]'));
  await ui.click('[data-testid="settings-tab-general"]');
  await ui.sleep(600);
  const lang = async (l) => { await ui.js(`document.querySelector('[data-testid="settings-ui-lang-${l}"]').scrollIntoView({ block: "center" })`); await ui.click(`[data-testid="settings-ui-lang-${l}"]`); await ui.sleep(800); };
  await lang("en");
  const en = await ui.js(`[document.querySelector('${T("open")}').innerText.trim(), document.querySelector('${T("where")}').innerText, [...document.querySelectorAll('[data-testid="workbench-tool-group"]')].at(-1).innerText]`);
  ui.check("in English", en[0] === "Open" && /newsroom\.example, (open|closed) in browser$/.test(en[1]) && /and \d+ more action/.test(en[2]), en);
  await ui.click('[data-testid="settings-dialog-close"]');
  await ui.sleep(700);
  await look("wc-8-english.png");
  await ui.click('[data-testid="sidebar-account-btn"]');
  await ui.sleep(500);
  await ui.click('[data-testid="account-menu-settings"]');
  await ui.waitFor(seen('[data-testid="settings-tab-general"]'));
  await ui.click('[data-testid="settings-tab-general"]');
  await ui.sleep(600);
  await lang("zh");
  await ui.click('[data-testid="settings-dialog-close"]');
  await ui.sleep(500);

  // A chat without a folder has the same tools.
  await goTo(ui, "/workbench");
  await ui.sleep(1200);
  await chooseNoFolder(ui);
  await gw({ messages: `play ${JSON.stringify({ main: [nav(NEWS), { text: "END-CHAT" }] })}` });
  await send(ui, "chat question");
  const site = await until(`${seen('[data-testid="workbench-site-once"]')} && "asked" || document.body.innerText.includes("END-CHAT") && "done"`, 60000);
  if (site === "asked") await ui.click('[data-testid="workbench-site-once"]');
  ui.check("a chat without a folder: the site is asked for, then its card", site === "asked" && await until(`document.body.innerText.includes("END-CHAT") && ${drawn}`, 30000), [site, await count()]);
  await shot("wc-9-chat.png");

  // A session that a lead started, in the panel beside it.
  const lead = (await command(ui, "session.create", { projectId, permissionMode: "acceptEdits", title: "Lead", worktree: { mode: "project_dir" } })).sessionId;
  await command(ui, "session.set_role", { sessionId: lead, role: "lead" });
  await goTo(ui, `/workbench/${lead}`);
  await ui.waitFor(`!!document.querySelector('[data-testid="workbench-composer-input"]')`, { timeout: 20000 });
  await gw({ messages: `play ${JSON.stringify({ main: [{ tool: { name: "mcp__fluxgate_sessions__start_session", input: { title: "Research", prompt: "SUBAGENT look it up", worktree: "project_dir" } } }, { text: "END-LEAD" }], agent: [{ text: "I will open the source.", ...nav(NEWS) }, { text: "END-SIDE" }] })}` });
  await send(ui, "lead question");
  // The panel goes to a new side session by itself.
  ui.check("the lead has a side session", await until(`document.querySelector('[data-side-view], [data-side-row]')`, 40000));
  if (!(await until(`document.querySelector('[data-side-view]')`, 5000))) await ui.click("[data-side-row]");
  const S = (id = "") => `[data-side-view] ${T(id)}`;
  const siteAsked = await until(`${seen('[data-side-view] [data-testid="workbench-site-once"]')} && "asked" || document.querySelector('${S()}') && "card"`, 40000);
  if (siteAsked === "asked") await ui.click('[data-side-view] [data-testid="workbench-site-once"]');
  // Its page is in a tab that was never on the screen, and Chromium draws none of those: the card has the drawn picture.
  ui.check("beside its lead a side session asks for the site and shows the card", siteAsked === "asked" && await until(`document.querySelector('${S("title")}')?.innerText === ${JSON.stringify(TITLE)}`, 30000), [siteAsked, await ui.js(`document.querySelector('[data-side-view]')?.innerText`)]);
  ui.check("nothing of it is cut off there", await ui.js(`(() => { const c = document.querySelector('${S()}'), r = c.getBoundingClientRect(), v = c.closest('[data-side-view]').getBoundingClientRect(), b = c.querySelector('${T("more")}').getBoundingClientRect(); return r.right <= v.right && b.right <= r.right && c.querySelector('${T("title")}').getBoundingClientRect().width > 80; })()`));
  await ui.sleep(1000);
  await shot("wc-11-side.png");
  await ui.js(`window.studioDesktop.workbenchBrowser.setSettings({ openLinksIn: "builtin" })`);
  await ui.sleep(500);
  const sideTabs = panes().filter((w) => w.getURL() === NEWS).length;
  await ui.click(S("open"));
  for (let i = 0; i < 40 && panes().filter((w) => w.getURL() === NEWS).length <= sideTabs; i++) await ui.sleep(250);
  ui.check("Open there shows the page in the panel beside the lead", panes().filter((w) => w.getURL() === NEWS).length === sideTabs + 1 && (await panel()) === "browser", [sideTabs, await panel()]);
  await shot("wc-12-side-open.png");
  const main = (await gwRequests()).filter((r) => r.kind === "main").length;
  ui.check("the model was asked", main > 5);
};
