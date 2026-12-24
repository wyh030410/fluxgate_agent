// The support dialog names the developer's WeChat and copies it; every settings page opens with its pixel drawing
// and the pet; the sidebar has its new width.
const path = require("node:path");
const { loginFromWelcome, seen } = require("./lib.cjs");
const WECHAT = "wyh17808353591";

module.exports = async (ui) => {
  // The first capture of a hidden window can still show the frame before.
  const shot = async (name) => {
    for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, name)); await ui.sleep(300); }
  };
  await loginFromWelcome(ui, "A");
  const width = await ui.js(`Math.round(document.querySelector('[data-testid="sidebar-account-btn"]').closest("aside, nav")?.getBoundingClientRect().width ?? 0)`);
  ui.check("the sidebar is 340 wide", width === 340, width);
  // The menu grows when the balance arrives, so a click right after it opened can miss.
  const fromMenu = async (item, dialog) => {
    for (let i = 0; i < 4 && !(await ui.js(seen(dialog))); i++) {
      if (!(await ui.js(seen(item)))) await ui.click('[data-testid="sidebar-account-btn"]');
      await ui.sleep(800);
      await ui.click(item).catch(() => {});
      await ui.waitFor(seen(dialog), { timeout: 3000 }).catch(() => {});
    }
  };
  await fromMenu('[data-testid="account-menu-support"]', '[data-testid="support-dialog"]');
  await ui.sleep(500);
  const text = await ui.js(`document.querySelector('[data-testid="support-dialog"]').innerText`);
  ui.check("the support dialog names the WeChat contact", text.includes("微信") && text.includes(WECHAT), text);
  const pets = () => ui.js(`[...document.querySelectorAll(".wb-pixel-pet, .wb-pet")].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden").length`);
  ui.check("one pet on the screen with the support dialog", (await pets()) === 1, await pets());
  await shot("st-support.png");
  await ui.press("Escape");
  await ui.sleep(400);
  await fromMenu('[data-testid="account-menu-settings"]', '[data-testid="settings-dialog"]');
  const visit = async () => {
    const tabs = await ui.js(`[...document.querySelectorAll('[data-testid^="settings-tab-"]')].map((e) => e.dataset.testid)`);
    for (const tab of tabs) {
      if (!(await ui.js(seen(`[data-testid="${tab}"]`)))) continue;
      await ui.click(`[data-testid="${tab}"]`);
      await ui.sleep(500);
      const s = await ui.js(`(() => {
        const main = document.querySelector('[data-testid="settings-main"]');
        const bubble = document.querySelector('[data-testid="settings-pet-banner"] .px-bubble');
        const view = main.querySelector(".wb-scroll-area__viewport, [data-reka-scroll-area-viewport]") ?? main;
        return { icon: !!document.querySelector('[data-testid="${tab}"] svg.wb-pixel-item rect'), line: bubble?.textContent ?? "", over: view.scrollWidth - view.clientWidth };
      })()`);
      ui.check(`${tab}: drawing, a line of the pet, nothing wider than the page`, s.icon && s.line.length > 3 && !s.line.includes("petSays") && s.over <= 0, s);
    }
    return tabs;
  };
  for (const id of ["wb-appearance", "wb-notifications", "wb-code"]) {
    await ui.click(`[data-testid="settings-tab-${id}"]`);
    await ui.sleep(600);
    await shot(`st-${id}.png`);
  }
  const tabs = await visit();
  ui.check("all settings pages are listed", tabs.length >= 10, tabs);
  // 更多 comes last and opens the second list.
  const more = await visit();
  ui.check("更多 opens the other pages", more.includes("settings-tab-general") && !more.includes("settings-tab-wb-code"), more);
  await ui.click('[data-testid="settings-tab-general"]').catch(() => {});
  await ui.sleep(600);
  ui.check("one pet on the screen with Settings", (await pets()) === 1, await pets());
  await shot("st-general.png");
};
