// QA 0.6.4 D-2 / D-3 on the real app (signed in with the mock's synthetic account):
//  D-2  a focused top-up entry opened with Enter or Space shows the owner's dialog and it stays open,
//       like a mouse click; Esc / 关闭 close it; closing with Enter does not reopen the account menu.
//  D-3  opened inside Settings, a click on the backdrop closes only the dialog.
// Real key presses (keyDown, char, keyUp) and mouse clicks; no top-up page is opened, nothing is paid.
const { loginFromWelcome, gwRequests } = require("./lib.cjs");
const TEXT = "wyh17808353591";

module.exports = async (ui) => {
  const dlg = () => ui.js(`(() => { const d = document.querySelector('[data-testid="contact-developer-dialog"]'); const a = document.activeElement; return { open: !!d, text: d ? d.querySelector(".fx-contact-id").textContent : null, focus: a && (a.dataset.testid || a.tagName), menu: (() => { const m = document.querySelector('[data-testid="account-menu-recharge"]'); if (!m) return false; const r = m.getBoundingClientRect(); return r.width > 0 && getComputedStyle(m).visibility !== "hidden" && document.querySelector('[data-testid="sidebar-account-btn"]')?.getAttribute("aria-expanded") === "true"; })(), settings: !!document.querySelector('[data-testid="settings-dialog"]') }; })()`);
  const focusEntry = (sel) => ui.js(`(() => { const el = document.querySelector(${JSON.stringify(sel)}); if (!el) return false; el.focus(); return document.activeElement === el; })()`);
  const openAccountMenu = async () => {
    // The items of a menu that is closing are still in the page: go by the button's state, not by them.
    if (await ui.js(`document.querySelector('[data-testid="sidebar-account-btn"]')?.getAttribute("aria-expanded") === "true"`)) return;
    await ui.waitFor(`!document.querySelector('[data-testid="account-menu-recharge"]')`, { timeout: 5000 });
    await focusEntry('[data-testid="sidebar-account-btn"]');
    await ui.press("Enter");
    await ui.waitFor(`!!document.querySelector('[data-testid="account-menu-recharge"]')`, { timeout: 5000 });
  };

  await loginFromWelcome(ui, "A");
  ui.focus();

  // Account menu entries, reached with the keyboard (menu open, item focused), activated with Enter / Space.
  for (const [entry, key] of [["account-menu-recharge", "Enter"], ["account-menu-recharge", "Space"], ["account-menu-plans", "Enter"], ["account-menu-plans", "Space"]]) {
    await openAccountMenu();
    const focused = await focusEntry(`[data-testid="${entry}"]`);
    await ui.press(key);
    await ui.sleep(400);
    let s = await dlg();
    ui.check(`${entry}: ${key} opens the dialog with the owner's text and it stays open`, focused && s.open && s.text === TEXT, s);
    ui.check(`${entry}: ${key} leaves focus on 关闭`, s.focus === "contact-developer-close", s.focus);
    await ui.press(key === "Enter" ? "Enter" : "Escape");
    await ui.sleep(400);
    s = await dlg();
    ui.check(`${entry}: ${key === "Enter" ? "Enter on 关闭" : "Escape"} closes it and the account menu stays closed`, !s.open && !s.menu, s);
  }
  // Mouse, for comparison.
  await openAccountMenu();
  await ui.click('[data-testid="account-menu-recharge"]');
  await ui.sleep(300);
  let s = await dlg();
  ui.check("account-menu-recharge: mouse click opens the dialog", s.open && s.text === TEXT, s);
  const pets = await ui.js(`[...document.querySelectorAll(".wb-pixel-pet, .wb-pet")].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden").length`);
  ui.check("one pet on the screen with the dialog", pets === 1, pets);
  const picture = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(require("node:path").join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, name)); await ui.sleep(300); } };
  const bubble = () => ui.js(`(() => { const e = document.querySelector(".fx-contact-dialog .px-bubble"), b = e.getBoundingClientRect(), d = e.closest(".fx-contact-dialog").getBoundingClientRect(); return { text: e.textContent, inside: b.left >= d.left && b.right <= d.right && b.top >= d.top && b.bottom <= d.bottom && e.scrollWidth <= e.clientWidth }; })()`);
  let b = await bubble();
  ui.check("the bubble says what to send", b.inside && /登录邮箱.*充多少/.test(b.text), b);
  await picture("contact.png");
  await ui.press("Tab");
  s = await dlg();
  ui.check("Tab goes to 复制", s.focus === "contact-developer-copy", s.focus);
  await ui.click('[data-testid="contact-developer-copy"]');
  await ui.sleep(300);
  ui.check("复制 keeps the dialog open", (await dlg()).open);
  await ui.click('[data-testid="contact-developer-close"]');
  s = await dlg();
  ui.check("关闭 (mouse) closes it", !s.open, s);

  // Settings > 账单: "打开充值页面" with Enter / Space, then D-3 (backdrop click) inside Settings.
  for (let i = 0; i < 3 && !(await dlg()).settings; i++) {
    await openAccountMenu();
    await ui.click('[data-testid="account-menu-settings"]').catch(() => {});
    await ui.sleep(500);
  }
  await ui.click('[data-testid="settings-tab-wb-billing"]');
  await ui.waitFor(`!!document.querySelector('[data-testid="wb-billing-topup-btn"]')`, { timeout: 8000 });
  for (const key of ["Enter", "Space"]) {
    await focusEntry('[data-testid="wb-billing-topup-btn"]');
    await ui.press(key);
    await ui.sleep(400);
    s = await dlg();
    ui.check(`settings 账单 打开充值页面: ${key} opens the dialog and it stays open`, s.open && s.text === TEXT && s.settings, s);
    await ui.press("Escape");
    await ui.sleep(300);
    s = await dlg();
    ui.check(`settings: Escape closes only the dialog (${key})`, !s.open && s.settings, s);
  }
  await ui.click('[data-testid="wb-billing-topup-btn"]');
  await ui.sleep(300);
  s = await dlg();
  ui.check("settings: mouse click opens the dialog", s.open && s.settings, s);
  const [vw, vh] = await ui.js(`[innerWidth, innerHeight]`);
  await ui.clickAt(vw - 6, vh - 6); // backdrop, outside the dialog and the settings panel
  await ui.sleep(400);
  s = await dlg();
  ui.check("D-3: a backdrop click inside Settings closes only the dialog", !s.open && s.settings, s);
  await ui.click('[data-testid="wb-billing-topup-btn"]');
  await ui.sleep(300);
  await ui.clickAt(vw / 2, 12); // top edge backdrop
  await ui.sleep(400);
  s = await dlg();
  ui.check("D-3: a second backdrop click (top edge) also closes only the dialog", !s.open && s.settings, s);

  // The words follow the language of the app each time the dialog opens.
  await ui.js(`(localStorage.setItem("fluxgate-agent:locale", "en"), true)`);
  await ui.click('[data-testid="wb-billing-topup-btn"]');
  await ui.sleep(300);
  b = await bubble();
  ui.check("the same in English", b.inside && /sign-in email.*how much/.test(b.text), b);
  await picture("contact-en.png");
  await ui.press("Escape");

  // Nothing was opened or requested for a top-up.
  ui.check("no external page opened", ui.opened.length === 0, ui.opened);
  const reqs = await gwRequests();
  ui.check("no purchase / billing request reached the gateway", !reqs.some((r) => /purchase|topup|recharge|pay/i.test(r.path)), reqs.filter((r) => /purchase|topup|recharge|pay/i.test(r.path)));
};
