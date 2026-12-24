// QA 0.6.4 D-12: in this build (update channel disabled) Settings > 关于更新 no longer describes automatic
// updates (manifest + sha256 + package swap, silent installer) next to "未启用自动更新".
const { loginFromWelcome } = require("./lib.cjs");

module.exports = async (ui) => {
  const pane = () => ui.js(`document.querySelector('[data-testid="settings-pane-about"]')?.innerText ?? ""`);
  await loginFromWelcome(ui, "A");
  for (let i = 0; i < 3 && !(await ui.js(`!!document.querySelector('[data-testid="settings-tab-about"]')?.getClientRects().length`)); i++) {
    await ui.click('[data-testid="sidebar-account-btn"]');
    await ui.click('[data-testid="account-menu-settings"]').catch(() => {});
    await ui.sleep(800);
  }
  await ui.click('[data-testid="settings-tab-about"]');
  await ui.sleep(800);
  let t = await pane();
  ui.check("关于更新 says in-app updates are not enabled and points to the official site", t.includes("本版本未启用应用内更新") && t.includes("https://fluxgate.tech/"), t.slice(0, 200));
  ui.check("no description of automatic updates", !/自动换包重启|静默安装|发布清单|sha256/.test(t), t.slice(0, 400));
  await ui.click('[data-testid="settings-about-check-update"]');
  await ui.sleep(1500);
  t = await pane();
  ui.check("after 检查更新: 未启用自动更新 with 打开官网, still no contradiction", t.includes("未启用自动更新") && t.includes("打开官网") && !/自动换包重启|静默安装/.test(t), t.slice(0, 400));
  ui.check("version shown", t.includes(`v${require("../../../../apps/desktop/package.json").version}`));
};
