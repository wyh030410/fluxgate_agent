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
  await gw({ user, authorize: "ok", token: "ok" });
  await ui.waitFor(`!!document.querySelector('[data-testid="splash-login-btn"]')`, { timeout: 30000 });
  await ui.click('[data-testid="splash-login-btn"]');
  await ui.waitFor(`fetch("/api/v1/integration/status", { headers: { "X-Studio-Token": window.studioDesktop?.apiToken || "" } }).then((r) => r.json()).then((b) => JSON.stringify(b).includes('"logged_in":true') || JSON.stringify(b).includes('"loggedIn":true'))`, { timeout: 25000, every: 500 });
  await splashGone(ui);
}
module.exports = { gw, gwRequests, status, splashGone, offlineEnter, loginFromWelcome };
