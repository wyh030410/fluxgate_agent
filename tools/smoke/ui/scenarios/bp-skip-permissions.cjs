// "跳过权限确认" in a session that is already open: the menu leads to the setting, and once it is on the same session
// takes the mode and the model writes a file without a question. Phase "idle": chosen between two turns, and before that
// the same write asks. Phase "busy": chosen while a turn runs, which goes on to its end.
const fs = require("node:fs");
const path = require("node:path");
const { firstTurn, gw, loginFromWelcome, seen, send } = require("./lib.cjs");
const T = (id) => `[data-testid="${id}"]`;

const BUSY = process.env.FLUXGATE_UI_PHASE === "busy";

module.exports = async (ui) => {
  const shot = async (name) => {
    for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, name)); await ui.sleep(300); }
  };
  await loginFromWelcome(ui, "A");
  await firstTurn(ui);
  const sessions = (await ui.api("/api/v1/workbench/sessions")).body?.data;
  const session = (Array.isArray(sessions) ? sessions : sessions?.sessions ?? sessions?.items ?? [])[0];
  ui.check("the open session is listed with its folder", !!session?.cwd, sessions);
  const file = (name) => path.join(session.cwd, name);
  const label = () => ui.js(`document.querySelector('${T("workbench-permission-mode-label")}')?.innerText`);
  const card = seen('[data-testid^="workbench-approval"]');
  const openMenu = async () => {
    await ui.click(T("workbench-permission-mode-trigger"));
    await ui.waitFor(seen(T("workbench-permission-mode-bypassPermissions")), { timeout: 5000 });
    await ui.sleep(300);
  };

  // Off: choosing it opens the setting.
  await openMenu();
  await shot("bp-menu-off.png");
  await ui.click(T("workbench-permission-mode-bypassPermissions"));
  await ui.waitFor(seen(T("settings-dialog")), { timeout: 8000 });
  await ui.sleep(600);
  await ui.js(`document.querySelector('${T("workbench-allow-bypass")}').scrollIntoView({ block: "center" })`);
  await ui.sleep(300);
  await ui.click(T("workbench-allow-bypass"));
  await ui.waitFor(seen(T("workbench-bypass-setting-accept")), { timeout: 5000 });
  await ui.sleep(300);
  await ui.click(T("workbench-bypass-setting-accept"));
  await ui.sleep(800);
  await shot("bp-setting-on.png");
  await ui.press("Escape");
  await ui.waitFor(`!document.querySelector('${T("settings-dialog")}')`, { timeout: 5000 });
  await ui.sleep(400);

  if (BUSY) {
    await gw({ messages: "slow" });
    await send(ui, "take your time");
    await ui.sleep(500);
  } else {
    // The same session, still in the asking mode: a write asks.
    await gw({ messages: `write ${file("asked.txt")}` });
    await send(ui, "write it");
    const asked = await ui.waitFor(card, { timeout: 40000 }).catch(() => false);
    await shot("bp-asked.png");
    ui.check("in the asking mode a write waits for an answer", asked && !fs.existsSync(file("asked.txt")), asked);

    await gw({ messages: "ok" });
    await ui.click(T("workbench-approval-deny"));
    await ui.waitFor(`!(${card})`, { timeout: 15000 });
    await ui.sleep(2500);
  }
  await openMenu();
  await ui.click(T("workbench-permission-mode-bypassPermissions"));
  await ui.waitFor(seen(T("workbench-bypass-accept")), { timeout: 5000 });
  await ui.sleep(300);
  await ui.click(T("workbench-bypass-accept"));
  await ui.sleep(BUSY ? 5000 : 2500);
  await shot("bp-chosen.png");
  const body = await ui.js("document.body.innerText");
  ui.check("the open session takes the mode", (await label())?.includes("跳过") && !body.includes("暂不支持"), { label: await label(), refused: body.includes("暂不支持") });
  if (BUSY) ui.check("the running turn was answered to its end", (body.match(/MOCK-REPLY/g) ?? []).length === 2, body.slice(-300));
  await gw({ messages: `write ${file("skipped.txt")}` });
  await send(ui, "write it again");
  let questions = 0;
  for (let i = 0; i < 80 && !fs.existsSync(file("skipped.txt")) && !questions; i++) { questions += (await ui.js(card)) ? 1 : 0; await ui.sleep(500); }
  await ui.sleep(1500);
  await shot("bp-skipped.png");
  ui.check("the model writes the file without a question", fs.existsSync(file("skipped.txt")) && questions === 0, { questions });
  if (!BUSY) {
    // The settings show the mode of the open session next to the default for new ones, and change it there.
    const row = `${T("workbench-session-permission")} ${T("workbench-permission-mode-trigger")}`;
    const own = () => ui.js(`document.querySelector('${row}')?.innerText`);
    await openMenu();
    await ui.click(T("workbench-permission-mode-default"));
    await ui.sleep(1500);
    await ui.click(T("sidebar-account-btn"));
    await ui.sleep(500);
    await ui.click(T("account-menu-usage"));
    await ui.waitFor(seen(T("settings-dialog")), { timeout: 8000 });
    const tab = await ui.js(`[...document.querySelectorAll('[data-testid^="settings-tab-"]')].find((e) => e.textContent.includes("默认值与权限"))?.dataset.testid`);
    await ui.click(T(tab));
    await ui.waitFor(seen(row), { timeout: 8000 });
    await ui.js(`document.querySelector('${row}').scrollIntoView({ block: "center" })`);
    await ui.sleep(400);
    ui.check("settings: the open session asks", !(await own()).includes("跳过"), await own());
    await ui.click(row);
    await ui.waitFor(seen(T("workbench-permission-mode-bypassPermissions")), { timeout: 5000 });
    await ui.sleep(300);
    await ui.click(T("workbench-permission-mode-bypassPermissions"));
    await ui.waitFor(seen(T("workbench-bypass-accept")), { timeout: 5000 });
    await ui.sleep(300);
    await ui.click(T("workbench-bypass-accept"));
    await ui.sleep(1500);
    await shot("bp-setting-session.png");
    ui.check("settings: the open session is switched there", (await own()).includes("跳过"), await own());
    await ui.press("Escape");
    await ui.waitFor(`!document.querySelector('${T("settings-dialog")}')`, { timeout: 5000 });
    ui.check("the composer shows it", (await label())?.includes("跳过"), await label());
  }
  ui.check("the conversation went on in the same session", (await ui.js("document.body.innerText")).includes("write it again"));
};
