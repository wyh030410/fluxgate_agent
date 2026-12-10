// QA f783566 F4 in the app (real engine, loopback mock): a relayed upstream 401 (top-level
// "type":"error" envelope) keeps the workbench key and the sign-in and shows an upstream error, not the
// "重新登录" card.
const { gw, gwRequests, loginFromWelcome, status } = require("./lib.cjs");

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

  await gw({ messages: "401-relay" });
  const keysBefore = await count((r) => r.path === "/api/v1/desktop/workbench/keys");
  const msgsBefore = await count((r) => r.path === "/v1/messages");
  const t0 = Date.now();
  await ui.click('[data-testid="workbench-composer-input"]');
  await ui.type("second");
  await ui.press("Enter");
  const card = await ui.waitFor(`(() => { const c = document.querySelector('[data-testid="workbench-error-card"]'); return c && c.innerText; })()`, { timeout: 60000, every: 500 }).catch(() => null);
  const secs = (Date.now() - t0) / 1000;
  ui.check(`an error card shows within ${secs.toFixed(1)} s (no 3-minute retry loop)`, !!card && secs < 30, card && card.slice(0, 200));
  ui.check("it is not the sign-in card (no 重新登录, no AUTH_INVALID)", !!card && !card.includes("重新登录") && !card.includes("AUTH_INVALID"), card && card.slice(0, 200));
  const keysAfter = await count((r) => r.path === "/api/v1/desktop/workbench/keys");
  ui.check("the workbench key was not replaced", keysAfter === keysBefore, { keysBefore, keysAfter });
  ui.check("one model request, not retried", (await count((r) => r.path === "/v1/messages")) - msgsBefore === 1);
  ui.check("still signed in", (await status(ui)).logged_in === true);
};
