// Shared steps for hidden UI scenarios (tools/smoke/ui). Synthetic keys on the loopback mock only.
const control = async (path) => {
  const base = process.env.FLUXGATE_UI_GATEWAY;
  if (!base) throw new Error("scenario needs run.mjs --gateway");
  return (await fetch(`${base}/__mock/${path}`)).json();
};
const gw = (mode) => control(`mode?${new URLSearchParams(mode)}`);
/** The website disabled (code) or re-enabled ("") the key of `user`. */
const setKey = (user, code) => control(`key?${new URLSearchParams({ user, code })}`);
const gwRequests = () => control("requests");
const mockKeys = async () => (await import("../../../mock-gateway/server.mjs")).MOCK_KEYS;
const status = (ui) => ui.api("/api/v1/integration/status").then((r) => r.body?.data ?? r.body);
const D = (id) => `[data-testid="personal-key-${id}"]`;
const seen = (selector) => `!!document.querySelector(${JSON.stringify(selector)})?.getClientRects().length`;

async function splashGone(ui) {
  await ui.waitFor(`!document.querySelector('[data-testid="startup-splash-overlay"]')`, { timeout: 30000 });
  await ui.sleep(400);
}
const dialogOpen = (ui) => ui.js(seen(D("dialog")));
const dialogError = (ui) => ui.js(`document.querySelector('${D("error")}')?.textContent || null`);
/** Paste `text` into the open dialog and press Enter. */
/** The sign-in window offers the browser first; pasting a key is behind a link. The prebuilt interface has the key only. */
async function useKey(ui) {
  await ui.waitFor(seen(D("dialog")), { timeout: 15000 });
  if (!(await ui.js(seen(D("input")))) && await ui.js(seen('[data-testid="web-login"]'))) await ui.click(D("other-way"));
}
async function submitKey(ui, text) {
  await useKey(ui);
  await ui.waitFor(seen(D("input")), { timeout: 15000 });
  await ui.click(D("input"));
  await ui.js(`document.querySelector('${D("input")}').select()`);
  if (text) await ui.type(text, { gap: 1 });
  await ui.press("Enter");
}
/**
 * Complete the open dialog with the mock key of `user`. When the app asks whose key it is, `as` answers: an
 * account id, or "new". Returns the account id.
 */
async function connect(ui, user, as = "new") {
  await submitKey(ui, (await mockKeys())[user]);
  const next = await ui.waitFor(`(!document.querySelector('${D("dialog")}') && "connected") || (${seen(D("accounts"))} && "choose") || document.querySelector('${D("error")}')?.textContent`, { timeout: 25000 });
  if (next === "choose") {
    await ui.click(`${D("account")}[value="${as}"]`);
    await ui.click(D("submit"));
    await ui.waitFor(seen(D("confirm")), { timeout: 5000 });
    await ui.click(D("submit"));
    await ui.waitFor(`!document.querySelector('${D("dialog")}')`, { timeout: 25000 });
  } else if (next !== "connected") throw new Error(`connecting failed: ${next}`);
  await ui.sleep(500);
  const s = await status(ui);
  if (!s.logged_in) throw new Error("not connected after the dialog closed");
  return s.account.id;
}
// Welcome page "Log in".
async function loginFromWelcome(ui, user = "A", as) {
  // Its buttons do nothing until the page has faded in.
  await ui.waitFor(seen('.splash-actions-slot.is-visible [data-testid="splash-login-btn"]'), { timeout: 30000 });
  await ui.click('[data-testid="splash-login-btn"]');
  const id = await connect(ui, user, as);
  await splashGone(ui);
  return id;
}
// The signed-out sidebar "登录" menu (a dialog that is still closing can take the first click).
async function openLoginDialog(ui) {
  for (let i = 0; i < 4; i++) {
    await ui.click('[data-testid="sidebar-login-btn"]');
    if (await ui.waitFor(seen('[data-testid="account-menu-login"]'), { timeout: 2500 }).catch(() => false)) {
      // It once opened at the top of the window and jumped to its button a second later: a click in between hit nothing.
      // Its opening movement may still run for a moment on a slow computer.
      let menu, button, gap;
      for (let n = 0; n < 5; n++) {
        [menu, button] = [await ui.rect('[data-testid="account-menu"]'), await ui.rect('[data-testid="sidebar-login-btn"]')];
        gap = button.y - (menu.y + menu.h);
        if (gap >= 0 && gap <= 24) break;
        await ui.sleep(100);
      }
      if (gap < 0 || gap > 24) throw new Error(`the sign-in menu is not beside its button: ${JSON.stringify({ menu, button })}`);
      await ui.click('[data-testid="account-menu-login"]');
      await ui.waitFor(seen(D("dialog")), { timeout: 10000 });
      return;
    }
    await ui.sleep(500);
  }
  throw new Error("sign-in menu did not open");
}
// In-app sign-in (sidebar "登录" -> "登录 Fluxgate Agent"), e.g. after a sign-out.
async function loginInApp(ui, user = "A", as) {
  await openLoginDialog(ui);
  return connect(ui, user, as);
}
async function logoutFromMenu(ui) {
  const out = `fetch("/api/v1/integration/status", { headers: { "X-Studio-Token": window.studioDesktop?.apiToken || "" } }).then((r) => r.json()).then((b) => (b.data || b).logged_in === false)`;
  for (let i = 0; i < 3; i++) {
    await ui.click('[data-testid="sidebar-account-btn"]');
    await ui.click('[data-testid="account-menu-logout"]').catch(() => {});
    if (await ui.waitFor(out, { timeout: 6000, every: 300 }).catch(() => false)) return;
    await ui.press("Escape");
  }
  throw new Error("sign-out did not complete");
}
// The first-run tour can cover the workbench; skip it when it is (or shortly becomes) visible.
async function skipTour(ui, waitMs = 2000) {
  const vis = seen('[data-testid="workbench-tour-skip"]');
  for (let t = 0; t < waitMs && !(await ui.js(vis)); t += 250) await ui.sleep(250);
  if (await ui.js(vis)) { await ui.click('[data-testid="workbench-tour-skip"]'); await ui.sleep(400); }
}
/** Open (or go to) a panel: with the button at the top right, or with "+" beside the tabs while others are open. */
async function openPanel(ui, panel) {
  const opener = "[data-panels-open] button", add = "[data-panel-add] button", entry = `[data-menu-entry="${panel}"]`;
  await ui.waitFor(`${seen(opener)} || ${seen(add)}`, { timeout: 8000 });
  const by = await ui.js(seen(opener)) ? opener : add;
  for (let i = 0; i < 3; i++) {
    if (ui.win().webContents.getZoomFactor() === 1) await ui.click(by);
    // The harness clicks in the pixels of an app that is not zoomed.
    else { await ui.js(`document.querySelector('${by}').focus()`); await ui.press("Enter"); }
    if (await ui.waitFor(seen(entry), { timeout: 2500 }).catch(() => false)) break;
  }
  await ui.sleep(150);
  if (ui.win().webContents.getZoomFactor() === 1) await ui.click(entry); else await ui.js(`document.querySelector('${entry}').click()`);
  await ui.waitFor(`!document.querySelector('[role="menu"]')`, { timeout: 3000 }).catch(() => {});
}
/** The menu of a panel: one of its entries; in a tight bar the same button has all of them. */
async function arrangePanel(ui, panel, entry) {
  await ui.click(`[data-panel-arrange="${panel}"] button`);
  await ui.waitFor(seen(`[data-menu-entry="${entry}"]`), { timeout: 3000 });
  await ui.sleep(100);
  await ui.click(`[data-menu-entry="${entry}"]`);
}
/** A hidden window lays the page out only now and then: wait until the panels know the new size. */
async function laidOut(ui) {
  await ui.waitFor(`(() => { const e = document.querySelector("[data-layout-width]"); return !e?.getClientRects().length || Math.abs(e.dataset.layoutWidth - e.getBoundingClientRect().width) < 2; })()`, { timeout: 6000 }).catch(() => {});
}
async function send(ui, text) {
  await ui.click('[data-testid="workbench-composer-input"]');
  await ui.type(text);
  await ui.press("Enter");
}
/** Choose "no folder" for the new session. The source interface offers it in the chat mode, the prebuilt one always. */
async function chooseNoFolder(ui) {
  if (await ui.js(seen('[data-testid="shell-mode-chat"]'))) {
    await ui.click('[data-testid="shell-mode-chat"]');
    await ui.sleep(400);
    if (!(await ui.js(seen('[data-testid="workbench-draft-folder"]')))) return; // a chat has no folder to choose
  }
  await ui.click('[data-testid="workbench-draft-folder"]');
  await ui.click('[data-testid="workbench-draft-no-folder"]');
}
/** A new session without a folder whose first turn (real engine) is answered by the mock. */
async function firstTurn(ui, text = "first") {
  await chooseNoFolder(ui);
  await send(ui, text);
  await ui.waitFor(`document.body.innerText.includes("MOCK-REPLY")`, { timeout: 60000, every: 500 });
  await skipTour(ui);
}
const errorCard = (ui, timeout = 60000) => ui.waitFor(`document.querySelector('[data-testid="workbench-error-card"]')?.innerText`, { timeout, every: 300 }).catch(() => null);
const goTo = (ui, path) => ui.js(`document.getElementById("__nuxt").__vue_app__.config.globalProperties.$router.push(${JSON.stringify(path)}).then(() => true)`);
const workbenchAccount = async (ui) => (await ui.api("/api/v1/workbench/info")).body?.data?.accountId ?? null;
module.exports = { D, arrangePanel, chooseNoFolder, connect, dialogError, dialogOpen, errorCard, firstTurn, goTo, gw, gwRequests, laidOut, loginFromWelcome, loginInApp, logoutFromMenu, mockKeys, openLoginDialog, openPanel, seen, send, setKey, skipTour, splashGone, status, submitKey, useKey, workbenchAccount };
