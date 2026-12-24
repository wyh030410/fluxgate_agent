// The first chat of a new profile opens no tour and the help menu offers none; the built-in browser opens from the
// toolbar of a chat without a folder.
const path = require("node:path");
const { chooseNoFolder, loginFromWelcome, seen, send } = require("./lib.cjs");

module.exports = async (ui) => {
  const shot = (name) => ui.screenshot(path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, name));
  await loginFromWelcome(ui, "A");
  await chooseNoFolder(ui);
  await shot("t1-new-chat.png");
  await send(ui, "first");
  await ui.waitFor(`document.body.innerText.includes("MOCK-REPLY")`, { timeout: 60000, every: 500 });
  await ui.sleep(3000);
  ui.check("no tour after the first turn", !(await ui.js(`!!document.querySelector('.wb-tour-root, [data-testid^="workbench-tour"]')`)));
  await ui.click('[data-testid="sidebar-account-btn"]');
  await ui.click('[data-testid="account-menu-help"]');
  await ui.waitFor(seen('[data-testid="account-menu-wb-help-troubleshoot"]'), { timeout: 5000 });
  ui.check("the help menu offers no tour", !(await ui.js(`!!document.querySelector('[data-testid="account-menu-wb-tour"]')`)));
  await ui.press("Escape");
  await ui.press("Escape");
  await ui.sleep(400);
  await shot("t1-chat.png");
  await ui.click('[data-panel-open="browser"]');
  ui.check("the browser panel opens", await ui.waitFor(seen('[data-panel-host="browser"]'), { timeout: 8000 }).catch(() => false));
  await ui.sleep(1000);
  await shot("t1-browser.png"); // the first capture of a hidden window can still show the frame before
  await shot("t1-browser.png");
};
