// Every button of the main screens gets a real click: does it react, does Windows let the click through, does anything
// cover it (how that is found out: ../every-button.cjs). FLUXGATE_UI_PHASE is "<part><run>-<width>x<height>";
// the runs of a part share the buttons of its first screen (or its panels, cards) among them (../every-button-parts.cjs).
// Before each screen the sessions are what they were at the start, so that every screen can be opened again; whatever was
// left out, because of the time or because it could not be opened again, fails the run.
// Everything clicked and what it did is in eb-<phase>.json next to the pictures.
const fs = require("node:fs");
const { execFileSync } = require("node:child_process");
const http = require("node:http");
const path = require("node:path");
const { crawler } = require("../every-button.cjs");
const RUNS = require("../every-button-parts.cjs");
const { goTo, gw, loginFromWelcome, openPanel, seen, send, skipTour, splashGone } = require("./lib.cjs");
const { command, projectSession } = require("./project.cjs");

const T = (id) => `[data-testid="${id}"]`;
/** Not clicked, and why. Everything else is. */
const NEVER = [
  [/quit|relaunch|restart-app|退出程序|重新启动/i, "would end the app"],
  [/logout|退出登录|account-remove|forget-account/i, "signs out: scenarios d5, f1, k1"],
  [/editor-|open-editor|vscode|cursor|explorer|external-terminal|在编辑器|用.*打开方式/i, "starts another program"],
  [/computer-use-(start|test|grant)/i, "operates the computer"],
  [/storage-(clear|move|migrate)|clear-data|删除全部|清除所有/i, "deletes or moves the data of the app"]
];
/** There only while an answer runs: pressed in sz-summarize, cm-composer-send, cm-composer-restart, tp-tasks-pane. */
const BRIEF = /workbench-(summarize-stop|composer-(steer|stop)|tool-background)\|/;
/** Opens the settings of the project, which have a run of their own: "project settings" in the part proj of bs-settings-buttons.cjs. */
const MEMORY = /^workbench-session\|button\|记忆$/;
const never = new RegExp(NEVER.map(([r]) => r.source).join("|"), "i"), why = (key) => NEVER.find(([r]) => r.test(key))?.[1];

module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, phase = process.env.FLUXGATE_UI_PHASE || "start-1440x900";
  const [part, sub, W, H] = phase.match(/^(\w+?)(\d*)-(\d+)x(\d+)$/).slice(1), w = Number(W), h = Number(H);
  const log = { phase, clicks: [], faults: [], left: [], save: () => fs.writeFileSync(path.join(RUN, `eb-${phase}.json`), JSON.stringify(log, null, 1)) }, dir = path.join(RUN, "shop");
  const wait = (what, timeout = 10000) => ui.waitFor(what, { timeout, every: 120 }).then(() => true, () => false);
  let pictures = 0;
  const shot = async (title, faults) => {
    const file = `eb-${phase}-${String(++pictures).padStart(3, "0")}.png`;
    for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, file)); await ui.sleep(120); } // the first can be the frame before
    (log.pictures ??= {})[file] = `${title}${faults.length ? ` (${faults.map((f) => f.fault).join(", ")})` : ""}`;
    log.save();
  };
  const server = http.createServer((_q, r) => r.writeHead(200, { "content-type": "text/html" }).end("<!doctype html><title>Little shop</title><h1>Little shop</h1><a href=/two>two</a>"));
  await new Promise((r) => server.listen(0, "127.0.0.1", r));

  ui.win().setContentSize(w, h);
  if (part !== "welcome") {
    await loginFromWelcome(ui, "A");
    await skipTour(ui);
  }
  const c = crawler(ui, log);
  try {
    let store = null, chosen = null;
    const settings = async () => (await ui.api("/api/v1/workbench/settings")).body?.data ?? {};
    /** What a click has set is set back, or the next button would be tried in another app. */
    const setBack = async () => {
      const now = await settings();
      chosen ??= now;
      for (const scope of Object.keys(now)) for (const key of new Set([...Object.keys(now[scope] ?? {}), ...Object.keys(chosen[scope] ?? {})]))
        if (JSON.stringify(now[scope]?.[key]) !== JSON.stringify(chosen[scope]?.[key])) await command(ui, "settings.set", { scope, key, value: chosen[scope]?.[key] ?? null }).catch(() => {});
    };
    /** The app as it was: the same page and the same things remembered. */
    const fresh = async (url) => {
      const keep = `(() => { const o = {}; for (let i = 0; i < localStorage.length; i++) o[localStorage.key(i)] = localStorage.getItem(localStorage.key(i)); return o; })()`;
      store ??= await ui.js(keep);
      await setBack().catch(() => {});
      await ui.js(`(() => { const o = ${JSON.stringify(store)}; localStorage.clear(); sessionStorage.clear();${part === "welcome" ? ` sessionStorage.setItem("studio:welcome-dismissed", "1");` : ""} for (const k in o) localStorage.setItem(k, o[k]); setTimeout(() => location.assign(${JSON.stringify(url)}), 0); return true; })()`);
      await ui.sleep(350);
      await wait(`document.readyState === "complete" && !window.__eb && !!document.querySelector('${T("app-sidebar")}')`, 20000);
      await splashGone(ui).catch(() => {});
      if (ui.win().getContentSize()[0] !== w) ui.win().setContentSize(w, h);
      await ui.sleep(500);
    };
    // Signed out, one button (the collapsed sidebar) leads to nearly everything: more runs do not make that one shorter.
    // The + menu of a session holds the settings for several Claudes with all their lists: twice as much as the other screens.
    const limit = part === "welcome" ? 790 : ["session", "narrow"].includes(part) ? 1290 : 690;
    const until = Date.now() + (Number(process.env.FLUXGATE_UI_SECONDS) || limit) * 1000, run = Number(sub || 1) - 1, share = [run, RUNS[part]];
    // Settings and panels have runs of their own, at 900 px in the layout of 760 too: what their buttons open is pressed there.
    // The scheduled tasks have theirs in bs-settings-buttons.cjs. The usage and the way back open from the first screen as well.
    const SETTINGS = T("settings-dialog"), PANELS = `[data-panel-area], ${T("usage-popover")}, ${T("workbench-rewind-dialog")}:not(:has(${T("workbench-summarize-stop")}))`;
    const other = part === "settings" ? null : `${SETTINGS}, [data-schedules-dialog]`, later = ["panels", "settings"].includes(part) ? null : PANELS;
    const go = (where, home, more = {}) => c.crawl({ where, home, never, why, shot, done, clicked, pages: /^\/workbench(\/[^/]*)?$/, other, later, brief: BRIEF, same: /\|menuitem(radio)?\|English$/, ...more, seconds: Math.max(1, Math.min(more.seconds ?? limit, (until - Date.now()) / 1000)) });
    const done = new Set(), clicked = new Map();
    const composer = seen(T("workbench-composer-input"));

    if (part === "welcome") {
      await wait(seen('.splash-actions-slot.is-visible [data-testid="splash-login-btn"]'), 30000);
      // The start screen comes once per start: its buttons are looked at here and clicked in w1, d2-d3 and d11.
      await ui.sleep(2500);
      const only = (i) => /splash/.test(i.key), first = await c.list();
      await shot("start screen", await c.look("start screen", { ...first, items: first.items.filter(only) }));
      await go("signed out", () => fresh("/workbench"), { share });
    }
    if (part === "start") {
      const half = RUNS.start / 2;
      for (const mode of [run < half ? "code" : "chat"]) {
        await ui.click(T(`shell-mode-${mode}`)).catch(() => {});
        await ui.sleep(800);
        store = null;
        const url = await ui.js("location.pathname");
        await go(`start, ${mode}`, async () => { await fresh(url); await wait(composer, 8000); }, { share: [run % half, half] });
      }
    }
    if (["session", "narrow", "cards", "panels", "settings"].includes(part)) {
      // Right after signing in the permission for a chosen folder can still belong to the state before.
      const made = () => projectSession(ui, dir, { "orders.js": "export const orders = [];\n", "index.html": "<h1>Shop</h1>\n", "src/cards.js": "export const a = 1;\n" });
      let { projectId, sessionId } = await made().catch(() => ui.sleep(2500).then(made)).catch(() => ui.sleep(5000).then(made)), other = null;
      const say = async (text, mode, end = "done-" + text.length) => {
        await gw({ ...mode, then: `say ${end}` });
        await send(ui, text);
        for (let i = 0; i < 80 && !(await ui.js(`[...document.querySelectorAll(".wb-md")].at(-1)?.innerText.includes(${JSON.stringify(end)}) && !${seen(T("workbench-composer-stop"))}`)); i++) {
          if (await ui.js(seen(T("workbench-approval-allow-once")))) await ui.click(T("workbench-approval-allow-once"));
          if (await ui.js(seen(T("workbench-approval-confirm-accept")))) await ui.click(T("workbench-approval-confirm-accept"));
          await ui.sleep(400);
        }
        await gw({ messages: "ok" });
      };
      const tools = (...calls) => ({ messages: `tools ${JSON.stringify(calls)}` });
      const talk = async () => {
        await say("make the cards", tools(["Read", { file_path: path.join(dir, "orders.js") }], ["Edit", { file_path: path.join(dir, "orders.js"), old_string: "[]", new_string: "[1, 2]" }], ["Write", { file_path: path.join(dir, "cards.js"), content: "export const card = (o) => o.id;\n" }], ["PowerShell", { command: "Write-Output hello", description: "Say hello" }]));
        await say("show the page", { messages: `say Ready: [the page](index.html), [docs](https://docs.example.org/a)\n\n~~~js\nlet a = 1;\n~~~\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\ndone-13` }, "done-13");
      };
      await talk();
      // ── the sessions as they were
      const idOf = (made) => made.sessionId ?? made.session?.id ?? made.id, FILES = ["orders.js", "cards.js", "index.html", "src/cards.js"];
      const create = (title, permissionMode) => command(ui, "session.create", { projectId, permissionMode, title, worktree: { mode: "project_dir" } }).then(idOf);
      const api = async (url) => (await ui.api(`/api/v1/workbench${url}`)).body?.data ?? null;
      const about = async (id) => { const s = await api(`/sessions/${id}`); return s && { s, set: JSON.stringify([s.title, s.permissionMode, s.model, s.effort]), rest: JSON.stringify([s.thinking, s.agent, s.ultracode, s.collabConfig, s.archivedAt, s.environmentId, await api(`/sessions/${id}/export`)]) }; };
      const read = () => FILES.map((f) => { try { return fs.readFileSync(path.join(dir, f), "utf8"); } catch { return null; } });
      const git = (...args) => execFileSync("git", ["-c", "core.autocrlf=false", ...args], { cwd: dir, windowsHide: true, stdio: "pipe" });
      other = await create("Animals", "default");
      const texts = read(), was = { main: await about(sessionId), other: await about(other) };
      /** What the clicks made of a session is undone; false when only a new one helps. */
      const mended = async (id, then) => {
        let now = await about(id);
        if (!now) return false;
        if (now.s.state !== "idle" || now.s.live?.busy) { await command(ui, "turn.interrupt", { sessionId: id }).catch(() => {}); await ui.sleep(600); now = await about(id); }
        if (now.s.archivedAt) { await command(ui, "session.restore", { sessionId: id }).catch(() => {}); now = await about(id); }
        if (now.set !== then.set) {
          await command(ui, "session.rename", { sessionId: id, title: then.s.title }).catch(() => {});
          await command(ui, "session.set_model", { sessionId: id, model: then.s.model, effort: then.s.effort }).catch(() => {});
          await command(ui, "session.set_permission_mode", { sessionId: id, mode: then.s.permissionMode }).catch(() => {});
          now = await about(id);
        }
        const team = then.s.collabConfig;
        if (team && JSON.stringify(now.s.collabConfig) !== JSON.stringify(team)) await command(ui, "session.set_collab_config", { sessionId: id, updateDefaults: false, config: { enabled: team.enabled, members: team.members, autoGrantCeiling: team.autoGrantCeiling, discussionRounds: team.discussionRounds, leader: { name: team.leader.name, identity: team.leader.identity } } }).then(() => about(id)).then((x) => { now = x; }).catch((e) => { (log.stuck ??= []).push(String(e)); });
        await ui.api("/api/v1/workbench/orchestrator/commands", { method: "POST", body: JSON.stringify({ clientId: "ui-scenario", clientKind: "desktop", type: "inbound.set", sessionId: id, policy: null }) });
        return now.set === then.set && now.rest === then.rest;
      };
      const mend = async (again = false) => {
        await gw({ messages: "ok" });
        // The row "memory" of the details opens the dialog of the project, with its buttons to pause and archive it.
        for (const type of ["project.unarchive", "project.resume"]) await command(ui, type, { projectId }).catch(() => {});
        await command(ui, "project.rename", { projectId, title: "shop" }).catch(() => {});
        // What was chosen in one session is what the next one starts with.
        await command(ui, "collab.defaults.reset", {}).catch(() => {});
        await command(ui, "folders.pin", { path: dir, pinned: false }).catch(() => {});
        for (const s of (await api("/sessions")) ?? []) if (![sessionId, other].includes(s.id)) await command(ui, "session.delete", { sessionId: s.id, confirmDeleteFiles: true }).catch(() => {});
        if (!(await mended(other, was.other))) { await command(ui, "session.delete", { sessionId: other }).catch(() => {}); other = await create("Animals", "default"); was.other = await about(other); }
        if (again || !(await mended(sessionId, was.main))) {
          const now = await about(sessionId);
          (log.mended ??= []).push({ at: log.clicks.at(-1)?.key, again, set: now?.set, rest: now?.rest?.slice(0, 600) });
          await command(ui, "session.delete", { sessionId }).catch(() => {});
          git("checkout", "-q", "-f", "feat/cards"); git("reset", "-q", "--hard", "main"); git("clean", "-fdq");
          sessionId = await create("Order cards", "acceptEdits");
          await fresh(`/workbench/${sessionId}`);
          await wait(composer, 15000);
          await talk();
          was.main = await about(sessionId);
        }
        FILES.forEach((f, i) => { if (texts[i] !== null && texts[i] !== read()[i]) { fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true }); fs.writeFileSync(path.join(dir, f), texts[i]); } });
      };
      const open = async (id) => {
        if (!id) { await mend(); id = sessionId; }
        await fresh(`/workbench/${id}`);
        await wait(composer, 10000);
        await wait(`!!document.querySelector(".wb-md")`, 6000);
        // A rewind that was undone leaves its line in the conversation.
        if (id === sessionId && (await ui.js(`!!document.querySelector('${T("workbench-conversation-reset")}')`))) { await mend(true); await fresh(`/workbench/${sessionId}`); await wait(composer, 10000); await wait(`!!document.querySelector(".wb-md")`, 6000); }
        await ui.sleep(500);
      };
      if (part === "session") await go("session", () => open(), { share, leaf: MEMORY });
      // Below 900 px the sidebar is a drawer over the page, header included.
      if (part === "narrow") {
        const drawer = 4;
        if (run < drawer) await go("drawer", async () => { await open(); await ui.click(T("sidebar-expand-btn")); await ui.sleep(500); }, { share: [run, drawer], apart: "main", leaf: MEMORY });
        else await go("narrow session", () => open(), { share: [run - drawer, RUNS.narrow - drawer], leaf: MEMORY });
      }
      if (part === "settings") {
        await go("settings", async () => {
          await open();
          await ui.click(T("sidebar-account-btn"));
          await ui.sleep(500);
          await ui.click(T("account-menu-settings"));
          if (!(await wait(seen(T("settings-dialog")), 8000))) {
            (log.stuck ??= []).push({ at: log.clicks.at(-1)?.key, page: await ui.js(`({ focus: document.activeElement?.outerHTML.slice(0, 200), menus: [...document.querySelectorAll('[role="menu"],[role="dialog"],[role="alertdialog"]')].map((e) => [e.outerHTML.slice(0, 160), JSON.stringify(e.getBoundingClientRect())]) })`) });
            await shot("settings did not open", []);
          }
          await ui.sleep(500);
          // Each page of the settings has runs of its own in bs-settings-buttons.cjs.
        }, { share, leaf: /^settings-tab-/ });
      }
      if (part === "panels") {
        // The menu of the panels is asked, so that a new panel is not left out.
        await open();
        // Closing a panel shows the plain session again, which the parts "session" go through.
        const skip = new Set((await c.list()).items.filter((i) => i.inside).map((i) => i.key));
        await ui.click("[data-panels-open] button");
        await wait(seen("[data-menu-entry]"), 5000);
        const panels = await ui.js(`[...document.querySelectorAll("[data-menu-entry]")].map((e) => e.dataset.menuEntry)`);
        ui.check(`${phase}: every panel of the menu has a run`, panels.length + 1 === RUNS.panels, panels);
        log.panels = panels;
        // The browser has the most buttons: two runs, one for those that lead to the other panels. Each run leaves
        // the other panels to theirs.
        const twice = panels.indexOf("browser"), panel = panels[run] ?? "browser", half = panel === "browser" ? [run === twice ? 0 : 1, 2, (key) => (/\|(打开面板或网页|关闭标签页|隐藏面板)$/.test(key) ? 0 : 1)] : null;
        await go(`panel ${panel}`, async () => {
          await open();
          await openPanel(ui, panel);
          if (!(await wait(`${seen("[data-panel-area]")} && document.querySelector("[data-pane-heading][data-panel-tab]")?.dataset.panelTab === ${JSON.stringify(panel)}`, 8000))) throw new Error(`the panel ${panel} did not open`);
          await ui.sleep(700);
          if (panel === "browser") {
            // The pages opened by the clicks before stay with the session.
            const CLOSE = `[...document.querySelectorAll("[data-panel-area] .wb-tabs__close")]`;
            for (let i = 0; i < 30 && await ui.js(`${CLOSE}.length > 1 && (${CLOSE}.at(-1).click(), true)`); i++) await ui.sleep(150);
            await ui.click(".wb-browser__address");
            await ui.type(`http://127.0.0.1:${server.address().port}/`, { gap: 1 });
            await ui.press("Enter");
            await wait(seen(".wb-browser-surface"), 8000);
            await ui.sleep(900);
          }
        }, { within: "[data-panel-area]", skip, share: half, other: `${SETTINGS}, [data-pane-heading][data-panel-tab]:not([data-panel-tab="${panel}"])` });
      }
      if (part === "cards") {
        const cards = {
          command: ["PowerShell", { command: "New-Item -ItemType File one.txt", description: "Make a file" }],
          danger: ["PowerShell", { command: `Remove-Item -Recurse -Force .\\build\n${Array.from({ length: 40 }, (_, i) => `Write-Output 'line ${i}'`).join("\n")}`, description: "Clean" }],
          web: ["WebFetch", { url: "https://docs.example.org/guide", prompt: "Read it" }],
          question: ["AskUserQuestion", { questions: [{ question: "Which color should the shop have?", header: "Color", multiSelect: false, options: [{ label: "Red", description: "Red walls" }, { label: "Green", description: "Green walls" }] }] }],
          plan: ["ExitPlanMode", { plan: "# Plan\n\n1. Read the notes\n2. Write the page" }]
        };
        // What an answered card leaves is the plain session again, which the parts "session" go through.
        await open();
        const plain = new Set((await c.list()).items.filter((i) => i.inside).map((i) => i.key));
        // So is the row of its session in the sidebar.
        const skip = { has: (key) => plain.has(key) || /^(workbench-tool-summary|usage-ring)\||^workbench-(session-@|sidebar-list)\|button\|Card /.test(key) };
        for (const [name, call] of [Object.entries(cards)[run]]) {
          const card = '.wb-approval:has([data-testid="workbench-approval-deny"]), .wb-plan-card:has(.wb-prompt-card__actions), .wb-approval-host[data-kind="question"] .wb-action-card:has([role="radio"])';
          let id = null;
          await go(`card ${name}`, async () => {
            // An answered question is asked again in a new session.
            if (id) { await open(id); if (await wait(seen(card), 2500)) { await ui.sleep(1200); if (await ui.js(seen(card))) return; } await command(ui, "turn.interrupt", { sessionId: id }).catch(() => {}); }
            // Hundreds of sessions waiting for an answer would push the one that is looked at out of sight.
            for (const s of (await api("/sessions")) ?? []) if (![sessionId, other].includes(s.id)) {
              await command(ui, "turn.interrupt", { sessionId: s.id }).catch(() => {});
              await command(ui, "session.delete", { sessionId: s.id, confirmDeleteFiles: true }).catch(() => {});
            }
            // With a rule that was saved on the card before, it would not be asked again.
            for (const r of (await api(`/approvals?projectId=${projectId}`))?.rules ?? []) await command(ui, "approval.revoke", { kind: "rule", ruleId: r.id, ...(r.projectId ? { projectId } : {}) }).catch(() => {});
            id = await create(`Card ${name}`, name === "plan" ? "plan" : "default");
            await fresh(`/workbench/${id}`);
            await wait(composer, 10000);
            await gw({ ...tools(call), then: "say fine" });
            await send(ui, "go on");
            await wait(seen(card), 30000);
            await ui.sleep(900);
          }, { within: ".wb-approval, .wb-plan-card, .wb-approval-host", skip });
        }
      }
    }
  } finally {
    c.end();
    server.closeAllConnections?.();
    server.close();
    const count = (o) => log.clicks.filter((x) => x.outcome === o).length;
    for (const x of log.clicks) if (["no time left", "gone"].includes(x.outcome)) log.left.push({ where: x.where, key: x.key, why: x.outcome });
    // Behind an open drawer or popover is fine as long as one of its kind was pressed where nothing lies over it, by this run
    // or, on the first screen, by another one of the part.
    const kind = (key) => key.replace(/\|\d+$/, ""), pressed = new Set([...log.clicks.filter((x) => !/^behind/.test(x.outcome)).map((x) => x.key), ...(log.first ?? [])].map(kind));
    for (const x of log.clicks) if (/^behind/.test(x.outcome) && !pressed.has(kind(x.key))) { pressed.add(kind(x.key)); log.left.push({ where: x.where, key: x.key, why: x.outcome }); }
    log.summary = Object.fromEntries([...new Set(log.clicks.map((x) => x.outcome))].map((o) => [o, count(o)]));
    log.save();
  }
  const of = (kind) => log.faults.filter((f) => f.fault === kind).map((f) => `${f.where}: ${f.key} ${JSON.stringify(f.detail)}`);
  ui.check(`${phase}: something was clicked`, (log.clicks.length > 0 || log.mine === 0) && (log.there ?? 0) > ({ cards: 1, panels: 2 }[part] ?? 5), { ...log.summary, there: log.there, mine: log.mine }); // a share can be small
  ui.check(`${phase}: nothing was left out`, !log.left.length, log.left.map((x) => `${x.where}${x.key ? `: ${x.key}` : ""} (${x.why})`));
  for (const [kind, text] of Object.entries({ covered: "nothing is covered", cut: "nothing is cut off", drag: "no click moves the window instead", window: "nothing lies under the window's own buttons or edge", native: "nothing lies under a web page", unreachable: "everything can be hit", missed: "every click lands on what it was aimed at", dead: "every click does something", silent: "whatever is disabled says why", small: "nothing is smaller than 24 px", disagree: "the styles explain what Windows says" }))
    ui.check(`${phase}: ${text}`, !of(kind).length, of(kind));
};
