// QA 0.6.4 D-11: "打开官网" always shows the address to copy; when opening fails it says so and the
// notice stays. Phase ok: run.mjs --gateway; phase fail: run.mjs --gateway --open-external fail.
// The browser is never started (openExternal is intercepted and recorded).
const { loginFromWelcome } = require("./lib.cjs");

module.exports = async (ui) => {
  const phase = process.env.FLUXGATE_UI_PHASE || "ok";
  const notice = () => ui.js(`(() => { const n = document.querySelector('[data-testid="site-open-hint"], [data-testid="site-open-failed"]'); return n ? { kind: n.dataset.testid, text: n.innerText, url: n.querySelector('[data-testid="site-open-url"]')?.textContent, copy: !!n.querySelector('[data-testid="site-open-copy"]') } : null; })()`);
  // Welcome page 打开官网.
  await ui.waitFor(`!!document.querySelector('[data-testid="splash-website-btn"]')?.getClientRects().length`, { timeout: 30000 });
  await ui.click('[data-testid="splash-website-btn"]');
  await ui.sleep(800);
  let n = await notice();
  ui.check(`welcome page 打开官网 (${phase}): a notice with https://fluxgate.tech/ to copy`, !!n && n.url === "https://fluxgate.tech/" && n.copy, n);
  // The welcome page opens the configured site, here the loopback mock, which the app's open-external
  // allowlist (https fluxgate.tech only) refuses: so it is an error in both phases in this harness.
  ui.check(`welcome page (${phase}): the refused open is reported as an error`, !!n && n.kind === "site-open-failed", n && n.kind);
  await ui.click('[data-testid="site-open-close"]');

  // Settings > 关于 打开官网 (update channel disabled in this build).
  await loginFromWelcome(ui, "A");
  for (let i = 0; i < 3 && !(await ui.js(`!!document.querySelector('[data-testid="settings-tab-about"]')?.getClientRects().length`)); i++) {
    await ui.click('[data-testid="sidebar-account-btn"]');
    await ui.click('[data-testid="account-menu-settings"]').catch(() => {});
    await ui.sleep(800);
  }
  await ui.click('[data-testid="settings-tab-about"]');
  await ui.click('[data-testid="settings-about-check-update"]'); // this build: "未启用自动更新" + 打开官网
  await ui.click('[data-testid="settings-about-open-site"]', { timeout: 20000 });
  await ui.sleep(800);
  n = await notice();
  ui.check(`关于 打开官网 (${phase}): ${phase === "ok" ? "hint" : "error"} with https://fluxgate.tech/`, !!n && n.url === "https://fluxgate.tech/" && n.kind === (phase === "ok" ? "site-open-hint" : "site-open-failed"), n);
  if (phase === "fail") {
    await ui.sleep(25000);
    ui.check("the failure notice stays until closed", !!(await notice()));
  }
  ui.check("the main process was asked to open exactly the official page", ui.opened.includes("https://fluxgate.tech/"), ui.opened);
  await ui.click('[data-testid="site-open-copy"]');
  await ui.sleep(300);
  const label = await ui.js(`document.querySelector('[data-testid="site-open-copy"]')?.textContent`);
  ui.check("复制网址 copies or selects the address", /已复制|已选中/.test(label || ""), label);
};
