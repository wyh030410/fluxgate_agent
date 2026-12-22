// The personal key must not be stored or printed in clear by the desktop app or the engine. Connects with a
// canary key, has a conversation with the real engine, meets errors, reconnects and crashes the page; all.mjs
// then searches the profile, the logs and any crash dump for the key.
const { D, connect, errorCard, firstTurn, gw, gwRequests, loginFromWelcome, mockKeys, openLoginDialog, send, setKey, submitKey } = require("./lib.cjs");

module.exports = async (ui) => {
  const { CANARY } = await mockKeys();
  await loginFromWelcome(ui, "CANARY");
  await firstTurn(ui, "canary conversation");
  ui.check("the conversation used the canary key", (await gwRequests()).some((r) => r.path === "/v1/messages" && r.user === "CANARY"));
  await gw({ messages: "404-model" });
  await send(ui, "model gone");
  ui.check("an engine error was shown", !!(await errorCard(ui)));
  await gw({ messages: "ok" });
  await setKey("CANARY", "API_KEY_DISABLED");
  await ui.api("/api/v1/integration/overview?fresh=1");
  await ui.js(`window.dispatchEvent(new Event("focus"))`);
  await openLoginDialog(ui);
  await submitKey(ui, CANARY);
  await ui.waitFor(`document.querySelector('${D("error")}')?.textContent`, { timeout: 15000 });
  await setKey("CANARY", "");
  await connect(ui, "CANARY");
  const inPage = await ui.js(`JSON.stringify([document.documentElement.outerHTML, { ...localStorage }, { ...sessionStorage }, location.href])`);
  ui.check("nothing of it is left in the page or its storage", !inPage.includes(CANARY.slice(3, 17)));
  // A crash of the page: would leave a dump if the app kept any.
  const w = ui.win();
  const gone = new Promise((resolve) => { w.webContents.once("render-process-gone", (_e, d) => resolve(d.reason)); setTimeout(() => resolve(null), 10000); });
  w.webContents.forcefullyCrashRenderer();
  ui.check("the page process was crashed", !!(await gone));
  await ui.sleep(3000);
};
