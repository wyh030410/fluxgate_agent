// The key is disabled on the website during a session: the turn ends with a card that leads to the key
// dialog (not to Settings), the app does not retry on its own, and with a working key the session goes on.
const { D, connect, dialogOpen, errorCard, firstTurn, gwRequests, loginFromWelcome, send, setKey, status } = require("./lib.cjs");

module.exports = async (ui) => {
  const count = async (p) => (await gwRequests()).filter((r) => r.path === p).length;
  const A = await loginFromWelcome(ui, "A");
  await firstTurn(ui);
  const session = await ui.js("location.pathname");
  await setKey("A", "API_KEY_DISABLED");
  const before = await count("/v1/messages");
  await send(ui, "second");
  const card = await errorCard(ui);
  ui.check("the card says the key no longer works", /重新连接|重新登录/.test(card ?? "") && /密钥|登录|连接/.test(card ?? ""), card);
  ui.check("one refused request, no retries", (await count("/v1/messages")) - before === 1);
  const st = await status(ui);
  ui.check("the app asks to connect again; the key is forgotten", st.logged_in === false && st.reconnect === true, st);
  const quiet = (await gwRequests()).filter((r) => r.user).length;
  await ui.sleep(5000);
  ui.check("no request with the refused key afterwards", (await gwRequests()).filter((r) => r.user).length === quiet);

  await ui.click('[data-testid="workbench-error-recover"]');
  await ui.waitFor(`!!document.querySelector('${D("dialog")}')`, { timeout: 8000 }).catch(() => {});
  ui.check("the card opens the key dialog, not Settings", (await dialogOpen(ui)) && !(await ui.js(`!!document.querySelector('[data-testid="settings-dialog"]')?.getClientRects().length`)));
  ui.check("it says that signing in is needed again", await ui.js(`!!document.querySelector('[data-testid="web-login-reconnect"]')?.getClientRects().length`));
  await setKey("A", "");
  ui.check("connected again: same account", (await connect(ui, "A")) === A);
  ui.check("still in the session", (await ui.js("location.pathname")) === session);
  await send(ui, "third");
  const went = await ui.waitFor(`(document.body.innerText.match(/MOCK-REPLY/g) || []).length >= 2`, { timeout: 60000, every: 500 }).catch(() => false);
  ui.check("and it goes on", !!went);
  ui.check("no native dialog was requested", ui.dialogs.length === 0, ui.dialogs);
};
