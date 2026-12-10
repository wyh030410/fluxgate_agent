// QA 0.6.4 D-4: the in-app sign-in entry (sidebar 登录 -> 登录 Fluxgate Agent) shows a refused
// authorization and a failing token endpoint, like the welcome page does, until the user closes it.
const { gw, loginFromWelcome, logoutFromMenu, loginInApp, openLoginMenu } = require("./lib.cjs");

module.exports = async (ui) => {
  const dialog = () => ui.js(`(() => { const d = document.querySelector('[data-testid="login-pending-dialog"]'); const e = document.querySelector('[data-testid="login-pending-error"]'); return { open: !!d && d.getAttribute("data-state") === "open" && d.getClientRects().length > 0, error: e ? e.textContent.trim() : null }; })()`);
  await loginFromWelcome(ui, "A");
  await logoutFromMenu(ui);

  for (const [name, mode, expect] of [["authorization refused", { authorize: "deny" }, /拒绝/], ["token endpoint 500", { authorize: "ok", token: "500" }, /没有响应|重试|失败|错误/]]) {
    await gw({ user: "A", authorize: "ok", token: "ok", ...mode });
    await openLoginMenu(ui);
    await ui.click('[data-testid="account-menu-login"]');
    let shown = null;
    try { shown = await ui.waitFor(`(() => { const e = document.querySelector('[data-testid="login-pending-error"]'); return e && e.textContent.trim(); })()`, { timeout: 15000, every: 150 }); } catch {}
    ui.check(`${name}: the sign-in dialog shows an error`, !!shown && expect.test(shown), shown);
    await ui.sleep(10000);
    const later = await dialog();
    ui.check(`${name}: still shown 10 s later`, later.open && later.error === shown, later);
    await ui.click('[data-testid="login-pending-cancel"]');
    await ui.sleep(600);
    const closed = await dialog();
    ui.check(`${name}: 取消 closes it`, !closed.open, closed);
    const st = (await ui.api("/api/v1/integration/status")).body;
    ui.check(`${name}: still signed out`, (st.data || st).logged_in === false);
  }
  await gw({ authorize: "ok", token: "ok" });
  await loginInApp(ui, "A");
  const after = await dialog();
  ui.check("a successful in-app sign-in closes the dialog", !after.open, after);
};
