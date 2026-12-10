// QA 0.6.4 D-5: the authentication-failure card's "重新登录" starts the sign-in flow (it opened
// Settings > 账户). Real engine on the loopback mock; the mock keeps rejecting the workbench key at its
// entry (QA f783566 F4 envelope), so the key is replaced once and then the card shows.
const { gw, gwRequests, loginFromWelcome } = require("./lib.cjs");

module.exports = async (ui) => {
  const count = async (pred) => (await gwRequests()).filter(pred).length;
  await loginFromWelcome(ui, "A");
  await ui.click('[data-testid="workbench-draft-folder"]');
  await ui.click('[data-testid="workbench-draft-no-folder"]');
  await ui.click('[data-testid="workbench-composer-input"]');
  await ui.type("first");
  await ui.press("Enter");
  await ui.waitFor(`document.body.innerText.includes("MOCK-REPLY")`, { timeout: 60000, every: 500 });
  if (await ui.js(`!!document.querySelector('[data-testid="workbench-tour-skip"]')?.getClientRects().length`)) await ui.click('[data-testid="workbench-tour-skip"]');

  await gw({ messages: "401-entry" });
  const keysBefore = await count((r) => r.path === "/api/v1/desktop/workbench/keys");
  await ui.click('[data-testid="workbench-composer-input"]');
  await ui.type("second");
  await ui.press("Enter");
  const card = await ui.waitFor(`(() => { const c = document.querySelector('[data-testid="workbench-error-card"]'); return c && c.innerText.includes("重新登录") && c.innerText; })()`, { timeout: 60000, every: 500 }).catch(() => null);
  ui.check("the gateway keeps rejecting the key: the authentication card with 重新登录 shows", !!card, card && card.slice(0, 160));
  const keysAfter = await count((r) => r.path === "/api/v1/desktop/workbench/keys");
  ui.check("F4: the rejected workbench key was replaced once, not more", keysAfter - keysBefore === 1, { keysBefore, keysAfter });

  await gw({ messages: "ok", authorize: "ok", user: "A" });
  const authBefore = await count((r) => r.path === "/oauth/desktop/authorize");
  await ui.click('[data-testid="workbench-error-recover"]');
  await ui.sleep(1500);
  const settingsOpen = await ui.js(`!!document.querySelector('[data-testid="settings-dialog"]')?.getClientRects().length`);
  ui.check("重新登录 does not open Settings", !settingsOpen);
  const started = await ui.waitFor(`true`, { timeout: 1000 }).then(async () => (await count((r) => r.path === "/oauth/desktop/authorize")) > authBefore);
  ui.check("重新登录 starts the sign-in (the authorize page was requested)", started);
  const back = await ui.waitFor(`fetch("/api/v1/integration/status", { headers: { "X-Studio-Token": window.studioDesktop?.apiToken || "" } }).then((r) => r.json()).then((b) => (b.data || b).logged_in === true)`, { timeout: 30000, every: 500 }).catch(() => false);
  ui.check("and the account is signed in again", !!back);
  ui.check("no native dialog was requested", ui.dialogs.length === 0, ui.dialogs);
};
