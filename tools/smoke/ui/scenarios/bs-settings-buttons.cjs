// Every button outside the session gets a real click (how: ../every-button.cjs): each settings page and its dialogs, the
// account menu, extensions, schedules, projects, the sidebar, the start without a key and without network.
// FLUXGATE_UI_PHASE is "<part>-<width>x<height>"; SETTINGS, EXTENSIONS and the code below say what belongs to a part. Everything clicked and what it
// did is in bs-<phase>.json next to the pictures.
const fs = require("node:fs");
const path = require("node:path");
const { crawler } = require("../every-button.cjs");
const { connect: pairExtension } = require("./fake-extension.cjs");
const { D, connect, gw, loginFromWelcome, mockKeys, seen, send, setKey, skipTour, splashGone, submitKey } = require("./lib.cjs");
const { command, projectSession } = require("./project.cjs");

const T = (id) => `[data-testid="${id}"]`;
/** Pages of the settings; the ones after "more" stand in the second list. */
const SETTINGS = {
  set1: ["wb-account", "wb-billing", "wb-usage", "wb-features", "wb-wellbeing", "wb-notifications"],
  set2: ["wb-appearance", "wb-assistant", "wb-privacy"],
  set3: ["wb-code"],
  set4: ["wb-desktop", "general", "storage", "account", "about", "usage"],
  set5: ["workbench"],
  set6: ["styles"],
  set7: ["wb-code"] // the other half of set3
};
const LATER = ["general", "styles", "storage", "usage", "account"];
const EXTENSIONS = { mcp: ["MCP"], skills: ["技能", "代理", "钩子"], plugins: ["插件"] };
/** Not clicked, and why. Everything else is. */
const NEVER = [
  [/quit|relaunch|restart-app|退出程序|重新启动/i, "would end the app"],
  [/logout|signout|退出登录/i, "signs out: pressed at the end of the part keys"],
  [/editor-|open-editor|vscode|explorer|external-terminal|用.*打开方式/i, "starts another program"],
  [/wb-privacy-clear-run/i, "deletes the data of the app (scenario ds)"]
];
const never = new RegExp(NEVER.map(([r]) => r.source).join("|"), "i"), why = (key) => NEVER.find(([r]) => r.test(key))?.[1];

module.exports = async (ui) => {
  const profile = process.env.FLUXGATE_STUDIO_USER_DATA, RUN = `${profile}-run`, phase = process.env.FLUXGATE_UI_PHASE;
  const [part, w, h] = [phase.split("-")[0], ...phase.split("-")[1].split("x").map(Number)], dir = path.join(RUN, "shop");
  const log = { phase, clicks: [], faults: [], left: [], save: () => fs.writeFileSync(path.join(RUN, `bs-${phase}.json`), JSON.stringify(log, null, 1)) };
  const wait = (what, timeout = 10000) => ui.waitFor(what, { timeout, every: 100 }).then(() => true, () => false);
  let pictures = 0;
  const shot = async (title, faults) => {
    const file = `bs-${phase}-${String(++pictures).padStart(3, "0")}.png`;
    for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, file)); await ui.sleep(120); } // the first can be the frame before
    (log.pictures ??= {})[file] = `${title}${faults.length ? ` (${faults.map((f) => f.fault).join(", ")})` : ""}`;
    log.save();
  };
  ui.win().setContentSize(w, h);
  const keyless = /^(keys|nokey|empty)$/.test(part);
  if (!keyless) {
    await loginFromWelcome(ui, "A");
    await skipTour(ui);
  }
  const c = crawler(ui, log);

  // ── the known state
  const KEEP = `(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) o[localStorage.key(i)] = localStorage.getItem(localStorage.key(i)); return o; })()`;
  let store = null, chosen = null, seed = async () => {};
  const settings = async () => (await ui.api("/api/v1/workbench/settings")).body?.data ?? {};
  /** What a click has set is set back, or the next button would be tried in another app. True when something was changed. */
  const setBack = async () => {
    const now = await settings();
    let changed = false;
    chosen ??= now;
    for (const scope of Object.keys(now)) for (const key of new Set([...Object.keys(now[scope] ?? {}), ...Object.keys(chosen[scope] ?? {})]))
      if (JSON.stringify(now[scope]?.[key]) !== JSON.stringify(chosen[scope]?.[key])) { changed = true; await command(ui, "settings.set", { scope, key, value: chosen[scope]?.[key] ?? null }).catch(() => {}); }
    return changed;
  };
  const load = async (url) => {
    await ui.js(`(() => { const o = ${JSON.stringify(store)}; localStorage.clear(); sessionStorage.clear(); sessionStorage.setItem("studio:welcome-dismissed", "1"); for (const k in o) localStorage.setItem(k, o[k]); setTimeout(() => location.assign(${JSON.stringify(url)}), 0); return true; })()`);
    await ui.sleep(350);
    await wait(`document.readyState === "complete" && !window.__eb && !!document.querySelector('${T("app-sidebar")}')`, 20000);
    await splashGone(ui).catch(() => {});
    await ui.sleep(500);
  };
  const OPEN = '[role="dialog"],[role="alertdialog"],[role="menu"],[role="listbox"],.wb-popover-popup,.wb-dialog-viewport';
  let homes = 0;
  /** Back to the page `url`; loaded anew only when closing what is open is not enough, or every few times. */
  const base = async (url) => {
    store ??= await ui.js(KEEP);
    const changed = await setBack().catch(() => true);
    await seed();
    if (ui.win().getContentSize()[0] !== w) ui.win().setContentSize(w, h);
    const same = !changed && ++homes % 6 && await ui.js(`location.pathname === ${JSON.stringify(url)} && JSON.stringify(${KEEP}) === ${JSON.stringify(JSON.stringify(store))}`);
    if (same) for (let i = 0; i < 5; i++) {
      if (!(await ui.js(`[...document.querySelectorAll('${OPEN}')].some((e) => e.getClientRects().length)`))) return;
      await ui.press("Escape");
      await ui.sleep(260);
    }
    await load(url);
  };
  const until = Date.now() + (Number(process.env.FLUXGATE_UI_SECONDS) || 780) * 1000;
  // What has a walk of its own, here or in bt-every-button.cjs, is not gone through again where a button opens it.
  const DIALOG = T("settings-dialog"), TASKS = "[data-schedules-dialog]", FORM = T("sched-form"), PROJECT = T("workbench-new-project"), PANELS = `[data-panel-area], ${T("usage-popover")}`;
  const other = SETTINGS[part] || EXTENSIONS[part] || /^(frame|menu|nonet)$/.test(part) ? null : [DIALOG, !/^sched/.test(part) && TASKS, part !== "lead" && PROJECT, part !== "proj" && "[data-project-settings]", PANELS].filter(Boolean).join();
  const go = (where, home, more = {}) => c.crawl({ other, apart: SETTINGS[part] || EXTENSIONS[part] ? T("settings-nav") : /^(side|archive)/.test(part) ? "main" : null, pages: /^\/workbench(\/[^/]*)?$/, ...(more.depth ? { deeper: "deeper than this walk goes: another one starts there" } : {}), where, home, never, why, shot, alike: 3, leaf: /account-menu-settings|打开设置/, same: /\|(button|radio|menuitem(radio)?)\|English$/, done: new Set(), clicked: new Map(), ...more, seconds: Math.max(1, (until - Date.now()) / 1000) });
  const clickText = async (within, text) => {
    await ui.js(`(() => { document.querySelectorAll("[data-bs]").forEach((e) => e.removeAttribute("data-bs")); const e = [...document.querySelectorAll(${JSON.stringify(within)})].find((x) => x.getClientRects().length && x.innerText.trim().startsWith(${JSON.stringify(text)})); if (!e) throw new Error("no ${text}"); e.setAttribute("data-bs", ""); e.scrollIntoView({ block: "center" }); return true; })()`);
    await ui.sleep(150);
    await ui.click("[data-bs]");
  };
  const accountMenu = async () => {
    for (let i = 0; i < 3 && !(await ui.js(seen(T("account-menu")))); i++) { await ui.click(T("sidebar-account-btn")); await wait(seen(T("account-menu")), 2000); }
    await ui.sleep(600); // it grows when the balance arrives
  };
  const openSettings = async (tab) => {
    // A hidden window that was just loaded can lose a click; every retry is in the log.
    for (let i = 0; i < 4 && !(await ui.js(seen(T("settings-dialog")))); i++) {
      if (i) (log.retries ??= []).push({ tab, menu: await ui.js(seen(T("account-menu"))), events: await ui.js("window.__bsEvents ?? null") });
      await accountMenu();
      await ui.js(`(() => { if (!window.__bsEvents) for (const k of ["pointerdown", "pointerup", "click"]) addEventListener(k, (e) => { window.__bsEvents.push([k, Math.round(e.clientX), Math.round(e.clientY), e.target.closest?.("[data-testid]")?.dataset.testid ?? e.target.tagName]); }, true); window.__bsEvents = []; return true; })()`);
      await ui.click(T("account-menu-settings"), { timeout: 2000 }).catch(() => {});
      await wait(seen(T("settings-dialog")), 3000);
    }
    await ui.sleep(300);
    if (LATER.includes(tab)) { await clickText(`${T("settings-nav")} button`, "更多设置"); await ui.sleep(300); }
    if (tab) { await ui.js(`document.querySelector(${JSON.stringify(T(`settings-tab-${tab}`))})?.scrollIntoView({ block: "nearest" })`); await ui.sleep(120); await ui.click(T(`settings-tab-${tab}`)); await ui.sleep(600); }
  };
  const MAIN = T("settings-main");

  try {
    if (!keyless) {
      const made = () => projectSession(ui, dir, { "orders.js": "export const orders = [];\n", "CLAUDE.md": "# Shop\nBe brief.\n" });
      const { projectId, sessionId } = await made().catch(() => ui.sleep(2500).then(made));
      await gw({ messages: "say hello back" });
      await send(ui, "hello");
      await wait(`document.querySelector(".wb-md")?.innerText.includes("hello back") && !${seen(T("workbench-composer-stop"))}`, 40000);
      let at = `/workbench/${sessionId}`;
      const api = async (p, body) => (await ui.api(`/api/v1/workbench/${p}`, body ? { method: "POST", body: JSON.stringify(body) } : undefined)).body?.data;
      const listOf = (d) => Array.isArray(d) ? d : Object.values(d ?? {}).find(Array.isArray) ?? [];

      if (SETTINGS[part]) {
        if (SETTINGS[part][0] === "wb-code") seed = () => command(ui, "folders.pin", { path: dir, pinned: false }).catch((e) => { (log.stuck ??= []).push(String(e)); });
        if (part === "set5") {
          const RULES = [["Bash(npm test:*)", "allow"], ["Bash(git push:*)", "ask"], ["Read(./secrets/**)", "deny"]];
          let extension = null;
          seed = async () => {
            const have = (await api("approvals"))?.rules?.map((r) => r.rule) ?? [];
            for (const [rule, behavior] of RULES) if (!have.includes(rule)) await command(ui, "approval.add", { rule, behavior, projectId: null });
            putSites(["docs.example.org", "shop.example.org"]);
            for (const a of (await api("computer-use"))?.apps ?? []) await ui.api(`/api/v1/workbench/computer-use/apps/${encodeURIComponent(a.appId ?? a.id)}`, { method: "DELETE" });
          };
          const { DatabaseSync } = require("node:sqlite");
          const file = fs.readdirSync(profile, { recursive: true }).map(String).find((f) => /\.sqlite3$/.test(f) && hasSites(path.join(profile, f)));
          function hasSites(f) { try { const db = new DatabaseSync(f, { readOnly: true }); const ok = !!db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'workbench_browser_sites'").get(); db.close(); return ok; } catch { return false; } }
          const account = (await api("info")).accountId;
          function putSites(sites) {
            const db = new DatabaseSync(path.join(profile, file), { timeout: 4000 });
            for (const s of sites) db.prepare("INSERT OR IGNORE INTO workbench_browser_sites (id, account_id, site, created_at, last_used_at) VALUES (?, ?, ?, ?, NULL)").run(`bs-${s}`, account, s, new Date().toISOString());
            db.close();
          }
          extension = await api("chrome/pairing", {}).then((p) => pairExtension(p.code, [{ tabId: 5, windowId: 1, title: "Shop", url: "https://shop.example/", grantedAt: 1, scopes: ["https://shop.example", "shop.example"] }])).catch((e) => (log.left.push({ where: "browser extension", why: String(e) }), null));
          await ui.sleep(500);
          log.extension = !!extension;
        }
        for (const tab of SETTINGS[part]) await go(`settings/${tab}`, async () => { await base(at); await openSettings(tab); }, { within: MAIN, ...(tab === "styles" ? { alike: 5 } : {}), ...(tab === "wb-code" ? { share: [part === "set3" ? 0 : 1, 2] } : {}) });
      }
      if (part === "set6") {
        // The cross of a short message over the settings closes the message, not the settings.
        await base(at);
        await openSettings("styles");
        await ui.click(`${T("settings-pane-styles")} button[title="复制"]`);
        const shown = await wait(`!!document.querySelector('[data-sonner-toast] [data-close-button]')`, 3000);
        await ui.click("[data-sonner-toast] [data-close-button]", { timeout: 1500 }).catch((e) => log.left.push({ where: "toast", why: String(e) }));
        await ui.sleep(700);
        const now = await ui.js(`({ settings: ${seen(T("settings-dialog"))}, toasts: document.querySelectorAll("[data-sonner-toast]").length })`);
        ui.check("the cross of a short message closes only the message", now.settings && now.toasts === 0, { shown, ...now });
      }
      if (EXTENSIONS[part]) {
        const claude = process.env.CLAUDE_CONFIG_DIR, put = (rel, text) => { const f = path.join(claude, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof text === "string" ? text : JSON.stringify(text)); };
        if (!claude || !/fluxgate-tmp/i.test(claude)) throw new Error("needs a scratch CLAUDE_CONFIG_DIR");
        put("CLAUDE.md", "always answer briefly");
        put("skills/tidy-up/SKILL.md", "---\nname: tidy-up\ndescription: Tidies\n---\nTidy.");
        put("agents/tester.md", "---\nname: tester\ndescription: Tests\n---\nTest.");
        put("settings.json", { permissions: { allow: ["Bash(npm test:*)"], deny: ["Read(./private/**)"] }, hooks: { PreToolUse: [{ matcher: "Bash", hooks: [{ type: "command", command: "echo one" }] }], Stop: [{ hooks: [{ type: "http", url: "http://127.0.0.1:9/x" }] }] } });
        fs.mkdirSync(path.join(process.env.APPDATA, "Claude"), { recursive: true });
        fs.writeFileSync(path.join(process.env.APPDATA, "Claude", "claude_desktop_config.json"), JSON.stringify({ mcpServers: { files: { command: "node", args: ["files.js"], env: { A_TOKEN: "x" } } } }));
        if (part === "mcp") {
          const stdio = path.resolve(__dirname, "../../../mock-mcp/stdio.mjs").replaceAll("\\", "/");
          seed = async () => {
            const have = listOf(await api("mcp/servers")).map((s) => s.name);
            if (!have.includes("std")) await command(ui, "mcp.add", { server: { name: "std", transport: "stdio", command: "node", args: [stdio] } });
            if (!have.includes("shop")) await command(ui, "mcp.add", { server: { name: "shop", transport: "http", url: "http://127.0.0.1:9/mcp" } });
          };
        }
        if (part === "skills") seed = async () => {
          for (const r of listOf(await api("skills/imported"))) if (r.id) await command(ui, "skill.remove", { recordId: r.id });
          const have = listOf(await api("library/list", { sessionId })).map((i) => `${i.kind}:${i.id}`);
          for (const [kind, name] of [["skill", "tidy-notes"], ["agent", "note-reader"]]) if (!have.includes(`${kind}:${name}`)) await api("library/save", { sessionId, kind, scope: "personal", editing: false, name, description: "For notes", body: "Do it." });
        };
        if (part === "plugins") {
          const { commitAll, gitServer } = await import("../../../../apps/backend/test/helpers/git-server.mjs"), root = `${profile}-shops`;
          const file = (rel, text) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof text === "string" ? text : JSON.stringify(text)); };
          fs.rmSync(root, { recursive: true, force: true });
          file("shop/.claude-plugin/marketplace.json", { name: "harbour", owner: { name: "Team" }, plugins: [{ name: "kit", source: "./kit" }, { name: "base", source: "./base" }] });
          file("shop/kit/.claude-plugin/plugin.json", { name: "kit", version: "1.0.0", description: "Notes", userConfig: { place: { type: "string", title: "Harbour", description: "Where", required: true } }, lspServers: { "kit-lang": { command: "kit-language-server", args: ["--stdio"], extensionToLanguage: { ".kit": "kit" } } } });
          file("shop/kit/commands/where.md", "Where");
          file("shop/kit/hooks/hooks.json", { hooks: { Stop: [{ hooks: [{ type: "command", command: "echo done" }] }] } });
          file("shop/base/.claude-plugin/plugin.json", { name: "base", version: "1.2.0" });
          file("shop/base/commands/base.md", "Base");
          commitAll(path.join(root, "shop"));
          const server = await gitServer(root), page = async () => { await openSettings("wb-plugins"); await clickText(`${T("settings-pane-wb-plugins")} [role="tab"]`, "插件"); await ui.sleep(700); };
          log.shop = server.url;
          seed = async () => {
            const markets = listOf(await api("plugins/marketplaces")), installed = listOf(await api("plugins"));
            if (markets.some((m) => /harbour/.test(JSON.stringify(m))) && installed.some((p) => p.name === "kit")) return;
            await load(at);
            await page();
            if (!markets.length) {
              await ui.click(T("wb-market-add"));
              await wait(seen(T("wb-market-source")), 5000);
              await ui.click(T("wb-market-source"));
              await ui.type(`${server.url}/shop/.git`, { gap: 1 });
              await ui.click(T("wb-market-confirm"));
              await wait(seen(T("wb-market-row")), 30000);
              await ui.sleep(500);
            }
            await ui.click(T("wb-plugins-browse"));
            await ui.click(`[data-plugin="kit"] ${T("wb-browser-view")}`);
            await wait(`!!document.querySelector('${T("wb-browser-install")}:not(:disabled)')`, 20000);
            await ui.click(T("wb-browser-install"));
            await wait(seen(T("wb-plugin-options")), 20000);
            await ui.sleep(400);
          };
        }
        if (part === "skills") {
          // The account may be known only after the page is there: the open session, and with it its project, must not get lost.
          await base(at);
          const cdp = ui.win().webContents.debugger, own = !cdp.isAttached();
          if (own) cdp.attach("1.3");
          await cdp.sendCommand("Page.enable");
          const { identifier } = await cdp.sendCommand("Page.addScriptToEvaluateOnNewDocument", { source: `{ const f = window.fetch; window.fetch = async (u, ...a) => { if (/integration\\/status/.test(String(u?.url ?? u))) { window.__late = (window.__late ?? 0) + 1; await new Promise((r) => setTimeout(r, 2500)); } return f(u, ...a); }; }` });
          await load(at);
          await ui.sleep(5000);
          await openSettings("wb-plugins");
          await clickText(`${T("settings-pane-wb-plugins")} [role="tab"]`, "技能");
          await ui.sleep(1000);
          await ui.click(T("wb-library-new"));
          ui.check("the settings know the project when the account arrives late", await wait(seen(T("wb-library-scope")), 5000), await ui.js("window.__late ?? 0"));
          await cdp.sendCommand("Page.removeScriptToEvaluateOnNewDocument", { identifier });
          if (own) cdp.detach();
          await load(at);
        }
        const TABS = /^settings-pane-wb-plugins\|tab\|/;
        for (const tab of EXTENSIONS[part]) await go(`extensions/${tab}`, async () => {
          await base(at);
          await openSettings("wb-plugins");
          await clickText(`${T("settings-pane-wb-plugins")} [role="tab"]`, tab);
          await ui.sleep(800);
        }, { within: MAIN, alike: 2, leaf: TABS, kin: /(?<=谁可以使用) [^|]+/ });
      }
      if (part === "menu") {
        await go("account menu", async () => { await base(at); await accountMenu(); }, { within: T("account-menu"), leaf: /settings-tab|account-menu-settings|打开设置/ });
      }
      if (part === "frame") {
        await go("settings frame", async () => { await base(at); await openSettings(); }, { within: `${T("settings-nav")}, ${T("settings-mobile-bar")}, .wb-sd-header`, leaf: /settings-tab/, depth: 1 });
        await go("settings search", async () => { await base(at); await openSettings(); await ui.click(T("settings-search-input")); await ui.type("通知"); await ui.sleep(300); }, { within: T("settings-nav"), depth: 1 });
        await go("shortcuts", async () => { await base(at); await ui.js(`window.dispatchEvent(new Event("workbench:open-shortcuts"))`); await wait(seen(T("shortcut-dialog")), 5000); await ui.sleep(300); }, { within: '[role="dialog"]' });
      }
      if (/^sched/.test(part)) {
        const input = (name, more) => ({ input: { name, description: "", task: "look", projectId, timezone: "Asia/Shanghai", permissionMode: "default", worktree: false, model: null, effort: null, kind: "cron", scheduleSpec: "0 9 * * *", ...more } });
        seed = async () => {
          const all = listOf(await api("schedules")).filter((s) => s.status !== "deleted"), have = all.map((s) => s.name);
          for (const s of all) if (s.status === "paused") await command(ui, "schedule.resume", { scheduleId: s.id });
          if (!have.includes("Morning check")) {
            const { scheduleId } = await command(ui, "schedule.create", input("Morning check"));
            await command(ui, "schedule.run_now", { scheduleId }).catch((e) => log.left.push({ where: "run now", why: String(e) }));
            await ui.sleep(2500);
          }
          if (!have.includes("Night notes")) await command(ui, "schedule.create", input("Night notes", { kind: "manual", scheduleSpec: "manual" }));
        };
        const list = async () => { await base(at); await ui.click(T("workbench-sidebar-schedules")); await wait(seen("[data-schedules-dialog]"), 8000); await ui.sleep(700); };
        const inside = "[data-schedules-dialog]";
        if (part === "sched") await go("schedules", list, { within: inside, depth: 1, other: FORM });
        if (part === "sched") await go("schedule detail", async () => { await list(); await clickText(`${inside} button`, "Morning check"); await ui.sleep(900); }, { within: inside, other: FORM });
        const list2 = `${TASKS}:not(:has(${FORM}))`;
        if (part === "sched2") await go("new schedule", async () => { await list(); await clickText(`${inside} button`, "新建任务"); await wait(seen(T("sched-form")), 5000); await ui.sleep(400); }, { within: inside, other: list2 });
        if (part === "sched2") await go("edit schedule", async () => { await list(); await ui.click(`${inside} [aria-label="编辑"]`); await wait(seen(T("sched-form")), 5000); await ui.sleep(400); }, { within: inside, other: list2 });
      }
      if (["proj", "lead", "side", "side2", "archive"].includes(part)) {
        const idOf = (s) => s.sessionId ?? s.session?.id ?? s.id;
        const create = (title) => command(ui, "session.create", { projectId, permissionMode: "default", title, worktree: { mode: "project_dir" } }).then(idOf);
        const ids = { "Order cards": sessionId, Animals: await create("Animals"), "Old talk": await create("Old talk") };
        const defaults = { permissionMode: "default", lead: { model: null, effort: null }, side: { model: null, effort: null } };
        await command(ui, "project.initialize", { projectId, goal: "Sell orders", defaults }).catch((e) => log.left.push({ where: "project", why: String(e) }));
        await command(ui, "project.memory.write", { projectId, name: "build.md", text: "Build with pnpm." });
        seed = async () => {
          // A click may have deleted, archived or renamed one of them, or made another.
          for (const title of Object.keys(ids)) {
            const s = await api(`sessions/${ids[title]}`).catch(() => null), away = title === "Old talk";
            if (!s) ids[title] = await create(title);
            else if (s.title !== title) await command(ui, "session.rename", { sessionId: s.id, title });
            if (!!s?.archivedAt !== away) await command(ui, away ? "session.archive" : "session.restore", { sessionId: ids[title] });
          }
          for (const s of listOf(await api("sessions"))) if (!Object.values(ids).includes(s.id)) await command(ui, "session.delete", { sessionId: s.id });
          at = `/workbench/${ids["Order cards"]}`;
          const p = listOf(await api("projects")).find((x) => x.id === projectId);
          if (!p || p.archived || p.archivedAt) await command(ui, "project.unarchive", { projectId }).catch(() => {});
          await command(ui, "project.resume", { projectId }).catch(() => {});
          await command(ui, "project.rename", { projectId, title: "shop" }).catch(() => {});
          await command(ui, "project.update_defaults", { projectId, defaults }).catch((e) => { (log.stuck ??= []).push(String(e)); });
        };
        if (part === "archive") {
          await go("archived", async () => {
            await base(at);
            await ui.click(T("workbench-sidebar-organize"));
            await wait(seen(T("workbench-sidebar-archived")), 4000);
            await ui.click(T("workbench-sidebar-archived"));
            await ui.sleep(900);
          }, { within: T("workbench-sidebar"), depth: 1 });
        }
        if (/^side/.test(part)) {
          await go("sidebar", async () => { await seed(); await base(at); }, { share: [part === "side" ? 0 : 1, 2, (key) => (/^workbench-(session|project|sidebar-(list|organize|projects))/.test(key) ? 1 : 0)], within: T("app-sidebar"), leaf: /schedules|account-btn|打开设置|toggle-(terminal|files|diff)/ });
        }
        if (part === "proj") {
          const row = T(`workbench-project-${projectId}`);
          const rowMenu = async () => { await base(at); await wait(seen(row), 8000); const b = await ui.js(`(() => { const r = document.querySelector('${row}').getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`); const wc = ui.win().webContents; wc.sendInputEvent({ type: "mouseDown", button: "right", clickCount: 1, x: Math.round(b.x), y: Math.round(b.y) }); wc.sendInputEvent({ type: "mouseUp", button: "right", clickCount: 1, x: Math.round(b.x), y: Math.round(b.y) }); await wait(seen(T("workbench-project-context-menu")), 3000); await ui.sleep(300); };
          await go("project menu", rowMenu, { within: T("workbench-project-context-menu"), leaf: /menu-settings/ });
          await go("project settings", async () => { await rowMenu(); await ui.click(T("workbench-project-menu-settings")); await wait(seen('[role="dialog"]'), 5000); await ui.sleep(700); }, { within: '[role="dialog"]' });
        }
        if (part === "lead") {
          const first = ids.Lead = await create("Lead");
          await command(ui, "session.set_role", { sessionId: first, role: "lead" }).catch((e) => log.left.push({ where: "lead", why: String(e) }));
          await go("project rail", async () => { await base(`/workbench/${first}`); await wait(seen(".wb-lead-rail"), 8000); await ui.sleep(900); }, { within: ".wb-lead-rail", other: [other, PROJECT].join() });
          await go("new project", async () => { await base(at); await ui.click(T("workbench-sidebar-projects-new")); await wait(seen('[role="dialog"]'), 5000); await ui.sleep(500); }, { within: '[role="dialog"]' });
        }
      }
      if (part === "nonet") {
        await gw({ api: "502", usage: "502", models: "502" });
        await go("no network: account menu", async () => { await base(at); await accountMenu(); }, { within: T("account-menu"), depth: 1 });
        for (const tab of ["wb-account", "wb-billing", "wb-usage", "about"]) await go(`no network: ${tab}`, async () => { await base(at); await openSettings(tab); }, { within: MAIN });
      }
      if (part === "refused") {
        await setKey("A", "API_KEY_DISABLED");
        await send(ui, "again");
        await wait(seen(T("workbench-error-card")), 40000);
        await ui.sleep(800);
        const card = async () => { await base(at); await wait(seen(T("workbench-error-card")), 8000); };
        await go("refused key: page", card, { depth: 2, within: `main, ${T("app-sidebar")}`, only: /error|login|account|reconnect|composer/ });
      }
    } else {
      await wait(seen('.splash-actions-slot.is-visible [data-testid="splash-login-btn"]'), 30000);
      await ui.sleep(1500);
      if (part === "keys") {
        const splash = async () => { await ui.js(`(() => { sessionStorage.clear(); setTimeout(() => location.assign("/"), 0); return true; })()`); await ui.sleep(400); await wait(seen('.splash-actions-slot.is-visible [data-testid="splash-login-btn"]'), 30000); await ui.sleep(1200); };
        await go("start screen", splash, { within: T("startup-splash-overlay") });
        const dialog = async () => { await splash(); await ui.click(T("splash-login-btn")); await wait(seen(D("dialog")), 8000); await ui.sleep(300); };
        await go("key dialog: wrong key", async () => { await dialog(); await submitKey(ui, "sk-wrong-key-000000000000000000000000"); await wait(`!!document.querySelector('${D("error")}')?.textContent`, 15000); }, { within: D("dialog"), depth: 1 });
        await gw({ usage: "502", api: "502" });
        await go("key dialog: no network", async () => { await dialog(); await submitKey(ui, (await mockKeys()).A); await wait(`!!document.querySelector('${D("error")}')?.textContent`, 15000); }, { within: D("dialog"), depth: 1 });
        await gw({ usage: "", api: "" });
        await splash();
        await loginFromWelcome(ui, "A");
        await skipTour(ui);
        await accountMenu();
        await ui.click(T("account-menu-logout"));
        const out = await wait(seen(T("sidebar-login-btn")), 12000);
        ui.check(`${phase}: signing out works`, out);
        // The second key can be of another person: the app asks.
        await ui.sleep(800);
        const again = async () => {
          if (!(await ui.js(seen(D("dialog"))))) { await base("/workbench"); await ui.click(T("sidebar-login-btn")); await wait(seen(T("account-menu-login")), 4000); await ui.click(T("account-menu-login")); await wait(seen(D("dialog")), 8000); }
          if (await ui.js(seen(D("accounts")))) return;
          await submitKey(ui, (await mockKeys()).B);
          await wait(seen(D("accounts")), 15000);
          await ui.sleep(300);
        };
        await go("key dialog: whose key", again, { within: D("dialog"), depth: 1 });
      }
      if (part === "nokey") {
        await go("signed out: menu", async () => { await base("/workbench"); await ui.click(T("sidebar-login-btn")); await wait(seen(T("account-menu")), 4000); await ui.sleep(500); }, { within: T("account-menu") });
      }
      if (part === "empty") {
        await go("signed out: page", () => base("/workbench"), { leaf: /account-menu-settings|打开设置|login-btn|model-trigger|permission-mode/ });
      }
    }
  } finally {
    c.end();
    log.summary = {};
    for (const x of log.clicks) log.summary[x.outcome] = (log.summary[x.outcome] ?? 0) + 1;
    log.save();
  }
  const of = (kind) => log.faults.filter((f) => f.fault === kind).map((f) => `${f.where}: ${f.key} ${JSON.stringify(f.detail)}`);
  ui.check(`${phase}: something was clicked`, (log.summary.works ?? 0) > 5, log.summary);
  const gone = log.clicks.filter((x) => ["no time left", "gone"].includes(x.outcome)).map((x) => ({ where: x.where, key: x.key, why: x.outcome }));
  log.left.push(...gone);
  log.save();
  ui.check(`${phase}: nothing was left out`, !log.left.length, log.left.map((x) => `${x.where}${x.key ? `: ${x.key}` : ""} (${x.why})`));
  for (const [kind, text] of Object.entries({ covered: "nothing is covered", cut: "nothing is cut off", drag: "no click moves the window instead", window: "nothing lies under the window's own buttons or edge", native: "nothing lies under a web page", unreachable: "everything can be hit", missed: "every click lands on what it was aimed at", dead: "every click does something", silent: "whatever is disabled says why", small: "nothing is smaller than 24 px", disagree: "the styles explain what Windows says" }))
    ui.check(`${phase}: ${text}`, !of(kind).length, of(kind));
};
