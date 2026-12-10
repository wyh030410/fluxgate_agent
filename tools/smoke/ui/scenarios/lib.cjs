// Shared steps for hidden UI scenarios (tools/smoke/ui). Synthetic accounts on the loopback mock only.
const gw = async (query) => {
  const base = process.env.FLUXGATE_UI_GATEWAY;
  if (!base) throw new Error("scenario needs run.mjs --gateway");
  const r = await fetch(`${base}/__ui/mode?${new URLSearchParams(query)}`);
  return r.json();
};
const gwRequests = async () => (await fetch(`${process.env.FLUXGATE_UI_GATEWAY}/__ui/requests`)).json();
const status = (ui) => ui.api("/api/v1/integration/status").then((r) => r.body?.data ?? r.body);

async function splashGone(ui) {
  await ui.waitFor(`!document.querySelector('[data-testid="startup-splash-overlay"]')`, { timeout: 30000 });
  await ui.sleep(400);
}
async function offlineEnter(ui) {
  await ui.waitFor(`!!document.querySelector('[data-testid="splash-offline-enter-link"]')`, { timeout: 30000 });
  await ui.click('[data-testid="splash-offline-enter-link"]');
  await splashGone(ui);
}
// Welcome page "Log in" with the mock's synthetic account `user`.
async function loginFromWelcome(ui, user = "A") {
  await gw({ user, authorize: "ok", token: "ok", api: "ok" });
  await ui.waitFor(`!!document.querySelector('[data-testid="splash-login-btn"]')?.getClientRects().length`, { timeout: 30000 });
  await ui.click('[data-testid="splash-login-btn"]');
  await ui.waitFor(`fetch("/api/v1/integration/status", { headers: { "X-Studio-Token": window.studioDesktop?.apiToken || "" } }).then((r) => r.json()).then((b) => JSON.stringify(b).includes('"logged_in":true') || JSON.stringify(b).includes('"loggedIn":true'))`, { timeout: 25000, every: 500 });
  await splashGone(ui);
}
const loggedInAs = (ui, id) => `fetch("/api/v1/integration/status", { headers: { "X-Studio-Token": window.studioDesktop?.apiToken || "" } }).then((r) => r.json()).then((b) => { const d = b.data || b; return d.logged_in === true && d.account?.id === ${Number(id)}; })`;
const USER_IDS = { A: 9101, B: 9102 };
// The signed-out sidebar "登录" menu (a dialog that is still closing can take the first click).
async function openLoginMenu(ui) {
  for (let i = 0; i < 4; i++) {
    await ui.click('[data-testid="sidebar-login-btn"]');
    if (await ui.waitFor(`!!document.querySelector('[data-testid="account-menu-login"]')?.getClientRects().length`, { timeout: 2500 }).catch(() => false)) return;
    await ui.sleep(500);
  }
  throw new Error("sign-in menu did not open");
}
// In-app sign-in (sidebar "登录" -> "登录 Fluxgate Agent"), e.g. after "离线进入" or a sign-out.
async function loginInApp(ui, user = "A") {
  await gw({ user, authorize: "ok", token: "ok", api: "ok" });
  await openLoginMenu(ui);
  await ui.click('[data-testid="account-menu-login"]');
  await ui.waitFor(loggedInAs(ui, USER_IDS[user]), { timeout: 30000, every: 500 });
  await ui.sleep(500);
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
  const vis = `!!document.querySelector('[data-testid="workbench-tour-skip"]')?.getClientRects().length`;
  for (let t = 0; t < waitMs && !(await ui.js(vis)); t += 250) await ui.sleep(250);
  if (await ui.js(vis)) { await ui.click('[data-testid="workbench-tour-skip"]'); await ui.sleep(400); }
}
const workbenchAccount = async (ui) => (await ui.api("/api/v1/workbench/info")).body?.data?.accountId ?? null;
module.exports = { skipTour, gw, gwRequests, status, splashGone, offlineEnter, loginFromWelcome, loginInApp, openLoginMenu, logoutFromMenu, workbenchAccount, USER_IDS };
