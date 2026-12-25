// Balance and usage come from GET /v1/usage and are shown in US dollars; the single requests are on the
// website (<site>/usage). Voice input is not offered.
const { goTo, gw, gwRequests, loginFromWelcome, skipTour } = require("./lib.cjs");

module.exports = async (ui) => {
  const text = (id) => ui.js(`document.querySelector('[data-testid="${id}"]')?.innerText ?? null`);
  await loginFromWelcome(ui, "A");
  await skipTour(ui);
  await ui.click('[data-testid="sidebar-account-btn"]');
  await ui.waitFor(`/\\d/.test(document.querySelector('[data-testid="account-menu-balance"]')?.innerText ?? "")`, { timeout: 10000 }).catch(() => {});
  await ui.sleep(400); // the menu is put in its place after it opens
  const menu = await text("account-menu-balance");
  ui.check("account menu: balance $12.50", /\$12\.50/.test(menu ?? ""), menu);
  // Money added or spent since then: opening the menu asks again.
  await ui.press("Escape");
  await ui.sleep(300);
  await gw({ balance: "110.70871104" });
  await ui.click('[data-testid="sidebar-account-btn"]');
  const later = await ui.waitFor(`(document.querySelector('[data-testid="account-menu-balance"]')?.innerText ?? "").includes("$110.71")`, { timeout: 8000 }).catch(() => false);
  ui.check("account menu: opened again it shows the new balance", later, await text("account-menu-balance"));
  await ui.click('[data-testid="account-menu-usage"]');
  const own = await ui.waitFor(`/\\$110\\.71/.test(document.querySelector('[data-testid="settings-dialog"]')?.innerText ?? "") && document.querySelector('[data-testid="settings-dialog"]').innerText`, { timeout: 10000 }).catch(() => null);
  ui.check("使用情况: the same amount in the same form", !!own);
  await ui.click('[data-testid="usage-open-website"]');
  await ui.sleep(400);
  // Refused in this harness (the main process knows the loopback mock as its site), so the address is shown.
  const url = await ui.js(`document.querySelector('[data-testid="site-open-url"]')?.textContent ?? null`);
  ui.check("使用情况: the single requests are on <site>/usage", url === "https://fluxgate.tech/usage", url);
  await ui.click('[data-testid="site-open-close"]');
  await ui.sleep(500);
  ui.check("closing that address leaves the settings open", await ui.js(`!document.querySelector('[data-testid="site-open-url"]') && !!document.querySelector('[data-testid="settings-dialog"]')`));
  await ui.js(`document.querySelector('[data-testid="settings-tab-wb-billing"]').click()`);
  const billing = await ui.waitFor(`(document.querySelector('[data-testid="wb-billing-balance-value"]')?.innerText.match(/.*\\d.*/) ?? [])[0]`, { timeout: 10000 }).catch(() => null);
  ui.check("账单: the same", /\$110\.71/.test(billing ?? ""), billing);
  // The account route has spending by day and model as well.
  await ui.press("Escape");
  await goTo(ui, "/account");
  await ui.waitFor(`/\\d/.test(document.querySelector('[data-testid="account-balance-value"]')?.innerText ?? "") && !!document.querySelector('[data-testid="account-models-table"]')`, { timeout: 10000 });
  const page = await text("settings-pane-usage");
  ui.check("usage page: the same", (await text("account-balance-value")) === "$110.71", await text("account-balance-value"));
  ui.check("usage page: spending in dollars, no yuan sign", /\$0\.01/.test(await text("account-range-today")) && !page.includes("¥"), page);
  ui.check("usage page: spending by model", (await text("account-models-table")).includes("claude-sonnet-4-5"));
  ui.check("usage page: links to the website's list", await ui.js(`!!document.querySelector('[data-testid="account-open-usage-page"]')`));
  ui.check("read from GET /v1/usage", (await gwRequests()).some((r) => r.path === "/v1/usage" && r.user === "A"));
  ui.check("no voice input", (await ui.js(`[...document.querySelectorAll("button,[role=button]")].filter((e) => /语音|麦克风|voice|microphone/i.test((e.getAttribute("aria-label") || "") + (e.title || "") + (e.dataset.testid || "") + e.textContent)).length`)) === 0);
};
