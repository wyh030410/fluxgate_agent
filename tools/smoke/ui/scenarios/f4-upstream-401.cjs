// Errors behind the gateway (real engine, loopback mock) are not about the user's key: a relayed upstream
// 401 and an unavailable model show their own card, keep the sign-in and are not retried for minutes.
const { errorCard, firstTurn, gw, gwRequests, loginFromWelcome, send, status } = require("./lib.cjs");

module.exports = async (ui) => {
  const messages = async () => (await gwRequests()).filter((r) => r.path === "/v1/messages").length;
  await loginFromWelcome(ui, "A");
  await firstTurn(ui);
  await gw({ messages: "401-relay" });
  const before = await messages();
  const t0 = Date.now();
  await send(ui, "second");
  const card = await errorCard(ui);
  const secs = (Date.now() - t0) / 1000;
  ui.check(`relayed 401: an error card shows within ${secs.toFixed(1)} s`, !!card && secs < 30, card);
  ui.check("relayed 401: not the sign-in card", !!card && !/重新登录|重新连接|AUTH_INVALID/.test(card), card);
  ui.check("relayed 401: one model request", (await messages()) - before === 1);
  ui.check("relayed 401: still signed in", (await status(ui)).logged_in === true);
};
