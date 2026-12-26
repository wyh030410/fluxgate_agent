// A computer without safe storage (run.mjs --no-safe-storage): the key is used for this run only, the dialog says
// so, and after a restart (phase 2, same profile) it is asked for again while the local sessions are still shown.
const { D, connect, firstTurn, loginFromWelcome, openLoginDialog, seen, skipTour, splashGone, status, useKey, workbenchAccount } = require("./lib.cjs");
const storage = (ui) => ui.js(`document.querySelector('${D("storage")}')?.textContent ?? ""`);
const sessions = async (ui) => ((await ui.api("/api/v1/workbench/sessions")).body?.data?.sessions ?? (await ui.api("/api/v1/workbench/sessions")).body?.data ?? []).length;

module.exports = async (ui) => {
  if (process.env.FLUXGATE_UI_PHASE === "1") {
    await ui.waitFor(seen('[data-testid="splash-login-btn"]'), { timeout: 30000 });
    await ui.click('[data-testid="splash-login-btn"]');
    await ui.waitFor(seen('[data-testid="web-login-session"]'), { timeout: 15000 });
    ui.check("the browser sign-in says that it is needed again next time", /下次启动/.test(await ui.js(`document.querySelector('[data-testid="web-login-session"]').textContent`)));
    await useKey(ui);
    await ui.waitFor(seen(D("storage")), { timeout: 15000 });
    ui.check("the dialog says before pasting that the key is not saved and has to be pasted again next time", /不写入磁盘/.test(await storage(ui)) && /下次启动.*重新粘贴/.test(await storage(ui)), await storage(ui));
    await ui.click(D("cancel"));
    await loginFromWelcome(ui, "A");
    await firstTurn(ui);
    ui.check("works in this run", (await status(ui)).logged_in === true && (await sessions(ui)) === 1);
    return;
  }
  await ui.sleep(1500);
  const s = await status(ui);
  ui.check("after the restart: not connected, the reason is known", s.logged_in === false && s.reconnect === true && s.reconnect_reason === "not_saved", s);
  const before = await workbenchAccount(ui);
  ui.check("the local session is still there", (await sessions(ui)) === 1);
  if (await ui.js(seen('[data-testid="splash-login-btn"]'))) await ui.click('[data-testid="splash-login-btn"]');
  else await openLoginDialog(ui);
  await useKey(ui);
  await ui.waitFor(seen(D("reconnect")), { timeout: 10000 });
  ui.check("the dialog says why the key is asked for again", /没有保存在这台电脑上/.test(await ui.js(`document.querySelector('${D("reconnect")}').textContent`)));
  const id = await connect(ui, "A");
  await splashGone(ui);
  await skipTour(ui);
  ui.check("pasted again: the same account, its session", before === `fluxgate:${id}` && (await sessions(ui)) === 1, { before, id });
};
