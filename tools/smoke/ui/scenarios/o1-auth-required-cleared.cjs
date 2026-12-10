// QA f783566 O1: a signed-out draft session (send refused: 需要登录 / AUTH_REQUIRED) is adopted when B
// signs in from its card; the composer's "需要登录 (AUTH_REQUIRED)" line does not stay.
const { gw, loginFromWelcome, logoutFromMenu } = require("./lib.cjs");

module.exports = async (ui) => {
  const composerError = () => ui.js(`document.querySelector('#workbench-composer .wb-composer__error, [data-testid="workbench-composer"] .wb-composer__error')?.textContent ?? null`);
  await loginFromWelcome(ui, "A");
  await logoutFromMenu(ui);
  await ui.sleep(1000);
  await ui.click('[data-testid="workbench-composer-input"]');
  await ui.type("written while signed out");
  await ui.press("Enter");
  await ui.waitFor(`document.body.innerText.includes("需要登录")`, { timeout: 15000 });
  const before = await composerError();
  ui.check("signed out: the send is refused with AUTH_REQUIRED", /AUTH_REQUIRED/.test(before || ""), before);
  const session = await ui.js("location.pathname");
  await gw({ user: "B", authorize: "ok", token: "ok" });
  for (let i = 0; i < 10 && !(await ui.js(`!!document.querySelector('[data-testid="workbench-tour-skip"]')?.getClientRects().length`)); i++) await ui.sleep(300);
  if (await ui.js(`!!document.querySelector('[data-testid="workbench-tour-skip"]')?.getClientRects().length`)) { await ui.click('[data-testid="workbench-tour-skip"]'); await ui.sleep(500); }
  await ui.click('[data-testid="workbench-error-recover"]'); // the card's 登录
  await ui.waitFor(`fetch("/api/v1/integration/status", { headers: { "X-Studio-Token": window.studioDesktop?.apiToken || "" } }).then((r) => r.json()).then((b) => (b.data || b).account?.id === 9102)`, { timeout: 30000, every: 500 });
  await ui.sleep(2500);
  ui.check("B signed in and still in the adopted session", (await ui.js("location.pathname")) === session, await ui.js("location.pathname"));
  const after = await composerError();
  ui.check("the composer no longer shows 需要登录 (AUTH_REQUIRED)", !after || !/AUTH_REQUIRED/.test(after), after);
  ui.check("the typed text was kept in the session", (await ui.js(`document.body.innerText.includes("written while signed out")`)) === true);
};
