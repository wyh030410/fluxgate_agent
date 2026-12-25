// What the user typed, asked for or has to read stays: the title of a session next to the panel buttons, text in dialogs
// that are closed by accident, requests that fail, names of places without a folder, dates in the interface's language.
const fs = require("node:fs");
const path = require("node:path");
const { firstTurn, loginFromWelcome, seen, skipTour } = require("./lib.cjs");
const { command, projectSession } = require("./project.cjs");
const T = (id) => `[data-testid="${id}"]`;

module.exports = async (ui) => {
  const profile = process.env.FLUXGATE_STUDIO_USER_DATA, out = `${profile}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(out, `dl-${name}.png`)); await ui.sleep(300); } };
  const text = (sel) => ui.js(`[...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => e.getClientRects().length).map((e) => e.innerText).join("\\n")`);
  const until = (what, timeout = 8000) => ui.waitFor(what, { timeout }).then(() => true, () => false);
  const size = async (w, h = 860) => { ui.win().setContentSize(w, h); await until(`innerWidth === ${w}`, 5000); await ui.sleep(600); };
  /** Clicks the element that a page expression finds. */
  const clickOn = async (find) => {
    await ui.js(`(() => { document.querySelectorAll("[data-dl]").forEach((e) => e.removeAttribute("data-dl")); const e = ${find}; e.setAttribute("data-dl", ""); e.scrollIntoView({ block: "nearest" }); return true; })()`);
    await ui.sleep(200);
    await ui.click("[data-dl]");
  };
  const typeIn = async (sel, words) => { await ui.click(sel); await ui.press("A", { modifiers: ["control"] }); await ui.press("Backspace"); await ui.type(words); };
  /** One part of the story; what goes wrong in it does not hide the others. */
  const part = async (name, run) => {
    try { await run(); } catch (e) { ui.check(`${name}: ran to its end`, false, String(e?.message ?? e)); await shot(`error-${name}`).catch(() => {}); }
    await fail(null).catch(() => {});
  };
  /** Requests ("METHOD address body") that match do not get through, as when the backend restarts. */
  const fail = (pattern) => ui.js(`(() => {
    if (!window.__dlFetch) { const real = window.__dlFetch = window.fetch; window.fetch = (u, o) => window.__dlFail && new RegExp(window.__dlFail).test([o?.method ?? "GET", u?.url ?? u, typeof o?.body === "string" ? o.body : ""].join(" ")) ? Promise.reject(new TypeError("Failed to fetch")) : real(u, o); }
    window.__dlFail = ${JSON.stringify(pattern)};
    return true;
  })()`);
  const DIALOG = T("settings-dialog"), ASK = T("confirm-dialog"), KEEP = T("confirm-dialog-cancel"), LEAVE = T("confirm-dialog-confirm");
  const settings = async (tab) => {
    if (!(await ui.js(seen(DIALOG)))) {
      await ui.click(T("sidebar-account-btn"));
      await ui.sleep(900);
      await ui.click(T("account-menu-settings"));
      await ui.waitFor(seen(DIALOG), { timeout: 8000 });
    }
    await ui.click(T(`settings-tab-${tab}`));
    await ui.sleep(900);
  };
  const closeSettings = async () => { await ui.click(T("settings-dialog-close")); await until(`!document.querySelector('${DIALOG}')`); await ui.sleep(400); };
  const language = async (lang) => {
    await settings("general");
    await clickOn(`document.querySelector('${T(`settings-ui-lang-${lang}`)}')`);
    await ui.sleep(700);
    await closeSettings();
  };
  const tab = async (words) => { await clickOn(`[...document.querySelectorAll('${T("settings-pane-wb-plugins")} [role="tab"]')].find((e) => ${words}.test(e.innerText.trim()))`); await ui.sleep(900); };
  const beside = () => ui.clickAt(8, 300);

  await loginFromWelcome(ui, "A");
  await skipTour(ui);
  await firstTurn(ui, "Please tidy up the quarterly numbers for me");
  await ui.sleep(1000);

  // ── the title next to the panel buttons
  const header = () => ui.js(`(() => {
    const box = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right)]; };
    const name = document.querySelector('${T("workbench-title-name")}') ?? document.querySelector('${T("workbench-title-input")}'), arrow = document.querySelector('${T("workbench-title-trigger")}');
    const buttons = [...document.querySelectorAll(".wb-topbar__toolbar button, [data-panels-open] button")].filter((e) => e.getClientRects().length).map(box);
    const end = box(arrow ?? name)[1], r = (arrow ?? name).getBoundingClientRect(), at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { name: box(name), arrow: arrow && box(arrow), buttons, clear: buttons.length >= 2 && !!document.querySelector('[data-panels-open] button') && end <= Math.min(...buttons.map((b) => b[0])) && (!arrow || box(name)[1] <= box(arrow)[0] + 1), free: !!at && (arrow ?? name).contains(at), width: name.getBoundingClientRect().width };
  })()`);
  await part("title", async () => {
    for (const lang of ["zh", "en"]) {
      if (lang === "en") await language("en");
      for (const w of [1400, 1100, 900]) {
        await size(w);
        const h = await header();
        ui.check(`title, ${lang}, ${w} px: name and arrow end before the panel buttons`, h.clear && h.free && h.width > 60, h);
        await shot(`title-${w}-${lang}`);
      }
    }
    await ui.click(T("workbench-title-name"));
    await ui.waitFor(seen(T("workbench-title-input")), { timeout: 4000 });
    const h = await header();
    ui.check("the field for a new title does not cover the buttons either", h.clear, h);
    await shot("title-rename-900-en");
    await ui.press("Escape");
    await ui.sleep(300);
  });

  // ── the menu of the settings, in English
  await part("menu", async () => {
    await settings("wb-plugins");
    for (const w of [1400, 1100, 900]) {
      await size(w);
      const cut = await ui.js(`[...document.querySelectorAll(".wb-sd-nav-label")].filter((e) => { const r = document.createRange(); r.selectNodeContents(e); const t = r.getBoundingClientRect(), b = e.getBoundingClientRect(); return b.height && (t.top < b.top - 0.5 || t.bottom > b.bottom + 0.5); }).map((e) => e.innerText)`);
      ui.check(`settings menu, en, ${w} px: no letter is cut off`, !cut.length && (await ui.js(`document.querySelectorAll(".wb-sd-nav-label").length`)) > 5, cut);
      await shot(`menu-${w}-en`);
    }
  });

  // ── a long text and an accidental Escape
  await part("skill", async () => {
    await settings("wb-plugins");
    await tab("/^(技能|Skills)$/");
    const open = async () => { await ui.click(T("wb-library-new")); await ui.waitFor(seen(T("wb-library-form")), { timeout: 5000 }); await ui.sleep(300); };
    const body = () => ui.js(`(() => { const e = document.querySelector('${T("wb-library-body")}'); return e ? (e.matches("textarea") ? e : e.querySelector("textarea")).value : null; })()`);
    await open();
    await ui.press("Escape");
    ui.check("an untouched form closes without a question", await until(`!document.querySelector('${T("wb-library-form")}')`, 3000) && !(await ui.js(seen(ASK))));
    await open();
    await ui.click(T("wb-library-body"));
    await ui.type("twenty lines of instructions");
    await ui.press("Escape");
    ui.check("Escape asks before the text is lost", await until(seen(ASK), 3000));
    for (const w of [1400, 1100, 900]) { await size(w); await shot(`skill-ask-${w}-en`); }
    await ui.click(KEEP);
    await ui.sleep(400);
    ui.check("'keep editing' has the text as it was", (await body()) === "twenty lines of instructions" && !(await ui.js(seen(ASK))), await body());
    await beside();
    ui.check("a click beside the form asks too", await until(seen(ASK), 3000));
    await ui.press("Escape");
    ui.check("Escape in the question goes back to the form", await until(`!document.querySelector('${ASK}')`, 3000) && (await body()) === "twenty lines of instructions", await body());
    await beside();
    await until(seen(ASK), 3000);
    await ui.click(LEAVE);
    ui.check("'discard' closes it, and only it", await until(`!document.querySelector('${T("wb-library-form")}')`, 3000) && await ui.js(seen(DIALOG)));
    await open();
    ui.check("the next form is empty", (await body()) === "", await body());
    await ui.press("Escape");
    await ui.sleep(400);
  });

  // ── MCP servers in a chat without a folder
  const row = (name) => `[...document.querySelectorAll(".wb-mcp-section .wb-mcp-row")].find((e) => e.querySelector(".wb-mcp-name")?.innerText === "${name}")`;
  await part("mcp", async () => {
    await tab("/^MCP/");
    const add = () => clickOn(`[...document.querySelectorAll('.wb-mcp-section .wb-mcp-head-actions button')].at(-1)`);
    await add();
    await ui.waitFor(seen("#wb-mcp-name"), { timeout: 8000 });
    await ui.sleep(300);
    const scopes = () => ui.js(`[...document.querySelectorAll('.wb-mcp-form [role="radio"]')].filter((e) => /project|folder|项目|文件夹/i.test(e.innerText)).map((e) => ({ text: e.innerText.trim(), on: e.getAttribute("aria-checked") === "true" }))`);
    const s = await scopes();
    ui.check("without a folder a server is for all projects, and the other choice names the chats", s.length === 2 && s[0].text === "All projects" && s[0].on && s[1].text === "Chats without a folder", s);
    await shot("mcp-form-en");
    await ui.click("#wb-mcp-name");
    await ui.type("notes");
    await ui.click("#wb-mcp-command");
    await ui.type("node");
    await ui.press("Escape");
    ui.check("the form of a server asks as well", await until(seen(ASK), 3000));
    await ui.click(KEEP);
    await ui.sleep(300);
    await clickOn(`[...document.querySelectorAll('.wb-mcp-form [role="radio"]')].filter((e) => /project|folder/i.test(e.innerText)).at(-1)`);
    await ui.click("#wb-mcp-name");
    await ui.press("Enter");
    await ui.waitFor(`!!(${row("notes")})`, { timeout: 15000 });
    ui.check("such a server is listed under the chats without a folder", /Chats without a folder/.test(await text(".wb-mcp-group-label")) && !/This project/.test(await text(".wb-mcp-group-label")), await text(".wb-mcp-group-label"));
    await ui.sleep(1500);
    for (const w of [1400, 1100, 900]) { await size(w); await shot(`mcp-list-${w}-en`); }
    const remove = async () => { await clickOn(`${row("notes")}.querySelector('button[aria-label="Remove"], button[aria-label^="Remove"]')`); await ui.click(LEAVE); await until(`!document.querySelector('${ASK}')`, 5000); await ui.sleep(300); };
    await fail("mcp\\.set_enabled");
    await clickOn(`${row("notes")}.querySelector('[role="switch"]')`);
    ui.check("a switch that did not work says so", await until(`/Could not complete/.test(${row("notes")}?.innerText ?? "")`, 4000), await text(".wb-mcp-section"));
    await fail("mcp\\.remove");
    await remove();
    ui.check("a server that could not be removed says so", await until(`/Could not complete/.test(${row("notes")}?.innerText ?? "")`, 4000), await text(".wb-mcp-section"));
    await shot("mcp-remove-failed-en");
    await fail(null);
    await remove();
    ui.check("the second try removes it", await until(`!(${row("notes")})`, 5000));
  });

  // ── the marketplaces cannot be loaded
  await part("plugins", async () => {
    const shop = path.join(out, "team-shop"), put = (rel, value) => { const f = path.join(shop, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(value)); };
    put(".claude-plugin/marketplace.json", { name: "team-shop", owner: { name: "Team" }, plugins: [{ name: "greeter", source: "./greeter", description: "Greets everyone" }] });
    put("greeter/.claude-plugin/plugin.json", { name: "greeter", version: "1.0.0", description: "Greets everyone" });
    fs.mkdirSync(path.join(shop, "greeter/commands"), { recursive: true });
    fs.writeFileSync(path.join(shop, "greeter/commands/hello.md"), "Say hello");
    ui.pickFolder(shop);
    const picked = await ui.js("window.studioDesktop.workbench.pickFolder()");
    await command(ui, "plugin.marketplace_add", { folderHandle: picked.folderHandle });
    await closeSettings();
    await fail("GET \\S*/plugins/marketplaces");
    await settings("wb-plugins");
    await tab("/^(插件|Plugins)$/");
    const panel = await text(T("wb-markets"));
    ui.check("a list that could not be loaded is not called empty", /Failed to load/.test(panel) && /Retry/.test(panel) && !/No marketplaces/.test(panel), panel);
    await ui.click(T("wb-plugins-browse"));
    await ui.sleep(500);
    const browser = await text(T("wb-plugin-browser"));
    ui.check("the browser says the same, with a way to try again", /Failed to load/.test(browser) && !/Add a plugin marketplace first/.test(browser), browser);
    for (const w of [1400, 1100, 900]) { await size(w); await shot(`browser-failed-${w}-en`); }
    await fail(null);
    await ui.click(T("wb-browser-retry"));
    ui.check("trying again lists the plugins", await until(seen('[data-plugin="greeter"]'), 5000));
    await ui.click(`[data-plugin="greeter"] ${T("wb-browser-view")}`);
    await ui.click(T("wb-browser-install"));
    await ui.waitFor(seen(T("wb-plugin-row")), { timeout: 15000 });
    await ui.press("Escape");
    await ui.sleep(500);
    const remove = async () => { await clickOn(`document.querySelector('${T("wb-plugin-row")} button[aria-label^="Remove"]')`); await ui.click(LEAVE); await until(`!document.querySelector('${ASK}')`, 5000); await ui.sleep(300); };
    await fail("plugin\\.uninstall");
    await remove();
    ui.check("a plugin that could not be removed says so", await until(`/did not work/.test(document.querySelector('${T("wb-plugin-row")}')?.innerText ?? "")`, 4000), await text(T("wb-plugin-row")));
    await shot("plugin-remove-failed-en");
    await fail(null);
    await remove();
    ui.check("the second try removes the plugin", await until(`!document.querySelector('${T("wb-plugin-row")}')`, 5000));
  });
  if (await ui.js(seen(DIALOG))) await closeSettings().catch(() => {});

  // ── scheduled tasks
  await part("schedules", async () => {
    const { projectId } = await projectSession(ui, path.join(out, "shop"), { "a.txt": "one\n" });
    await command(ui, "schedule.create", { input: { name: "Morning check", description: "", task: "look", projectId, timezone: "Asia/Shanghai", permissionMode: "default", worktree: false, model: null, effort: null, kind: "cron", scheduleSpec: "0 9 * * *" } });
    const [task] = [(await ui.api("/api/v1/workbench/schedules")).body.data].flatMap((d) => (Array.isArray(d) ? d : d.schedules ?? d.items));
    for (const lang of ["en", "zh"]) {
      if (lang === "zh") await language("zh");
      await ui.click(T("workbench-sidebar-schedules"));
      await ui.waitFor(seen(".sched-row-info"), { timeout: 10000 });
      const want = await ui.js(`new Date(${JSON.stringify(task.nextRunAt)}).toLocaleString(${JSON.stringify(lang === "zh" ? "zh-CN" : "en")}, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })`);
      const list = await text("[data-schedules-dialog]");
      ui.check(`the next run is written in the language of the interface, ${lang}`, list.includes(want), { want, list });
      for (const w of [1400, 1100, 900]) { await size(w); await shot(`schedules-${w}-${lang}`); }
      if (lang === "en") { await ui.press("Escape"); await until(`!document.querySelector("[data-schedules-dialog]")`); }
    }
    await fail("/schedules/[^/]+/runs");
    await ui.click(".sched-row-info");
    ui.check("a history that could not be loaded is not called empty", await until(`!!document.querySelector('[data-schedules-dialog] .wb-alert')`, 4000) && !(await ui.js(seen(".run-history"))), await text("[data-schedules-dialog]"));
    await fail(null);
    await clickOn(`[...document.querySelectorAll("[data-schedules-dialog] button")].find((b) => b.textContent.trim() === "新建任务")`);
    await ui.waitFor(seen(T("sched-form")));
    await ui.press("Escape");
    ui.check("an untouched task form goes back to the list", await until(`!document.querySelector('${T("sched-form")}')`, 3000) && !(await ui.js(seen(ASK))));
    await clickOn(`[...document.querySelectorAll("[data-schedules-dialog] button")].find((b) => b.textContent.trim() === "新建任务")`);
    await typeIn(T("sched-name"), "Evening check");
    await ui.press("Escape");
    ui.check("a filled-in one asks first", await until(seen(ASK), 3000));
    await shot("schedule-ask-900-zh");
    await ui.click(KEEP);
    await beside();
    ui.check("also for a click beside it", await until(seen(ASK), 3000) && (await ui.js(`document.querySelector('${T("sched-name")}').value`)) === "Evening check");
    await ui.click(LEAVE);
    ui.check("then it closes", await until(`!document.querySelector("[data-schedules-dialog]")`, 3000));
  });

  // ── the settings of a project
  await part("project", async () => {
    await size(1400); // a note of the finished reply covers the field in a narrow window
    await ui.click(T("workbench-composer-input"));
    await ui.type("/memory");
    await ui.press("Enter");
    await ui.waitFor(seen("[data-instructions]"), { timeout: 10000 });
    await ui.sleep(500);
    await ui.click("[data-instructions]");
    await ui.type("always answer in rhymes");
    await ui.press("Escape");
    ui.check("instructions of a project are not lost to an Escape", await until(seen(ASK), 3000));
    await size(900);
    await shot("project-ask-900-zh");
    await ui.click(LEAVE);
    await until(`!document.querySelector("[data-instructions]")`);
    // A computer reached with SSH.
    await size(1400);
    await ui.click(T("workbench-composer-input"));
    await ui.type("/memory");
    await ui.press("Enter");
    await ui.click('[data-project-tab="environment"]');
    await ui.click("[data-ssh-environment-new]");
    await ui.click("[data-ssh-flow] input");
    await ui.type("build.example.invalid");
    await ui.press("Escape");
    ui.check("the address of a computer is not lost either", await until(seen(ASK), 3000));
    await shot("ssh-ask-1400-zh");
    await ui.click(KEEP);
    ui.check("and is still there", (await ui.js(`document.querySelector("[data-ssh-flow] input").value`)) === "build.example.invalid");
    await ui.press("Escape");
    await ui.click(LEAVE);
    ui.check("only the SSH form closes", await until(`!document.querySelector("[data-ssh-flow]")`, 3000) && await ui.js(seen("[data-ssh-environment-new]")));
    await ui.press("Escape");
    await until(`!document.querySelector("[data-ssh-environment-new]")`);
  });

  // ── a server of the project's .mcp.json
  await part("project-file", async () => {
    fs.writeFileSync(path.join(out, "shop", ".mcp.json"), JSON.stringify({ mcpServers: { team: { command: "node", args: ["none.js"] } } }));
    await settings("wb-plugins");
    await tab("/^MCP/");
    const entry = `[...document.querySelectorAll(".wb-mcp-section .wb-mcp-row")].find((e) => e.querySelector(".wb-mcp-name")?.innerText === "team")`;
    await ui.waitFor(`!!(${entry})`, { timeout: 8000 });
    await fail("mcp\\.project_decide");
    await clickOn(`[...${entry}.querySelectorAll("button")].find((b) => b.textContent.trim() === "不允许")`);
    ui.check("a decision that did not get through says so", await until(`/操作没有完成/.test(${entry}?.innerText ?? "")`, 4000), await ui.js(`${entry}?.innerText`));
    for (const w of [1100, 900]) { await size(w); await shot(`project-server-${w}-zh`); }
    await fail(null);
    await closeSettings();
  });
  ui.check("no raw text key on the screen", !/workbench\.ext\.|workbenchPlugins\.|wbLibrary\.|unsaved\./.test(await ui.js("document.body.innerText")));
};
