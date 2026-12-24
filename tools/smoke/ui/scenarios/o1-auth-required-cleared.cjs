// QA f783566 O1: a signed-out draft session (send refused: 需要登录 / AUTH_REQUIRED) is adopted when B
// signs in from its card; the composer's "需要登录 (AUTH_REQUIRED)" line does not stay.
const { chooseNoFolder, connect, loginFromWelcome, logoutFromMenu, skipTour } = require("./lib.cjs");

module.exports = async (ui) => {
  const composerError = () => ui.js(`document.querySelector('#workbench-composer .wb-composer__error, [data-testid="workbench-composer"] .wb-composer__error')?.textContent ?? null`);
  await loginFromWelcome(ui, "A");
  await logoutFromMenu(ui);
  await ui.sleep(1000);
  await chooseNoFolder(ui); // without a folder the Code mode does not send
  await ui.click('[data-testid="workbench-composer-input"]');
  await ui.type("written while signed out");
  await ui.press("Enter");
  await ui.waitFor(`document.body.innerText.includes("需要登录")`, { timeout: 15000 });
  const before = await composerError();
  ui.check("signed out: the send is refused with AUTH_REQUIRED", /AUTH_REQUIRED/.test(before || ""), before);
  const session = await ui.js("location.pathname");
  await skipTour(ui, 3000);
  // A hidden window paints once a second: until the row is painted it has a placeholder height, and the button still moves.
  await ui.waitFor(`[...document.querySelectorAll('[data-testid="workbench-transcript"] li')].every((e) => e.innerText.trim())`, { timeout: 8000 });
  await ui.click('[data-testid="workbench-error-recover"]'); // the card's 登录
  await connect(ui, "B", "new");
  await ui.sleep(2500);
  ui.check("B signed in and still in the adopted session", (await ui.js("location.pathname")) === session, await ui.js("location.pathname"));
  const after = await composerError();
  ui.check("the composer no longer shows 需要登录 (AUTH_REQUIRED)", !after || !/AUTH_REQUIRED/.test(after), after);
  ui.check("the typed text was kept in the session", (await ui.js(`document.body.innerText.includes("written while signed out")`)) === true);
};
