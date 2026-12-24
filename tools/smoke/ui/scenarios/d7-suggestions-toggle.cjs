// QA 0.6.4 D-7: in the Settings dialog (embedded), 默认值与权限 shows the 输入建议 toggle with an
// explanation that says it makes an extra billed request; the Code tab's copy of the same setting
// uses the same name and text. Clicking the toggle changes suggestions.enabled.
const { loginFromWelcome } = require("./lib.cjs");

module.exports = async (ui) => {
  const setting = async () => (await ui.api("/api/v1/workbench/settings")).body?.data?.account?.["suggestions.enabled"] ?? null;
  await loginFromWelcome(ui, "A");
  for (let i = 0; i < 3 && !(await ui.js(`!!document.querySelector('[data-testid="settings-tab-workbench"]')?.getClientRects().length`)); i++) {
    await ui.click('[data-testid="sidebar-account-btn"]');
    await ui.click('[data-testid="account-menu-settings"]').catch(() => {});
    await ui.sleep(800);
  }
  const tab = await ui.js(`(() => { const t = [...document.querySelectorAll('[data-testid^="settings-tab-"]')].find((e) => e.textContent.includes("默认值与权限")); return t ? t.dataset.testid : null; })()`);
  ui.check("Settings has a 默认值与权限 tab", !!tab, tab);
  await ui.click(`[data-testid="${tab}"]`);
  await ui.waitFor(`!!document.querySelector('[data-testid="workbench-suggestions-enabled"]')?.getClientRects().length`, { timeout: 8000 }).catch(() => {});
  const shown = await ui.js(`(() => { const t = document.querySelector('[data-testid="workbench-suggestions-enabled"]'); const h = document.querySelector('[data-testid="workbench-suggestions-hint"]'); return { toggle: !!t && t.getClientRects().length > 0, label: t?.getAttribute("aria-label"), hint: h?.textContent ?? null }; })()`);
  ui.check("默认值与权限 shows the 输入建议 toggle", shown.toggle && shown.label === "输入建议", shown);
  ui.check("its explanation says each turn makes an extra billed model request, off by default, not while summaries are on", /额外调用一次模型/.test(shown.hint || "") && /计费/.test(shown.hint || "") && /默认关闭/.test(shown.hint || "") && /摘要和后续步骤/.test(shown.hint || ""), shown.hint);
  // Below the fold: scroll to it first, as a person would.
  await ui.js(`document.querySelector('[data-testid="workbench-suggestions-enabled"]').scrollIntoView({ block: "center" })`);
  const before = await setting();
  await ui.click('[data-testid="workbench-suggestions-enabled"]');
  await ui.sleep(800);
  const after = await setting();
  ui.check("clicking it turns suggestions on", before !== true && after === true, { before, after });
  await ui.click('[data-testid="workbench-suggestions-enabled"]');
  await ui.sleep(800);
  ui.check("and off again", (await setting()) === false);
  await ui.click('[data-testid="settings-tab-wb-code"]');
  await ui.waitFor(`!!document.querySelector('[data-testid="wb-code-suggestions-row"]')`, { timeout: 8000 });
  const code = await ui.js(`document.querySelector('[data-testid="wb-code-suggestions-row"]').textContent`);
  ui.check("Code tab: the same setting is called 输入建议 with the same explanation", code.includes("输入建议") && !code.includes("提示词建议") && code.includes("额外调用一次模型") && !code.includes("会略增用量"), code);
};
