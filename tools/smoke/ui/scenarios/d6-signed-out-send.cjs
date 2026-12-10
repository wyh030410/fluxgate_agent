// QA 0.6.4 D-6: after a sign-out the new session does not reuse the previous account's project, a send
// gets the 需要登录 card, and an open session of the previous account does not end in SESSION_NOT_FOUND.
const { loginFromWelcome, logoutFromMenu } = require("./lib.cjs");

module.exports = async (ui) => {
  const texts = (list) => ui.js(`${JSON.stringify(list)}.filter((t) => document.body.innerText.includes(t))`);
  await loginFromWelcome(ui, "A");
  // A works in a session (no folder; real engine on the mock).
  await ui.click('[data-testid="workbench-draft-folder"]');
  await ui.click('[data-testid="workbench-draft-no-folder"]');
  await ui.click('[data-testid="workbench-composer-input"]');
  await ui.type("A's message");
  await ui.press("Enter");
  await ui.waitFor(`document.body.innerText.includes("MOCK-REPLY")`, { timeout: 60000, every: 500 });
  const inSession = await ui.js("location.pathname");
  ui.check("A is in a session", /^\/workbench\/[^/]+$/.test(inSession), inSession);
  if (await ui.js(`!!document.querySelector('[data-testid="workbench-tour-skip"]')?.getClientRects().length`)) await ui.click('[data-testid="workbench-tour-skip"]');

  await logoutFromMenu(ui);
  await ui.sleep(1500);
  const path = await ui.js("location.pathname");
  ui.check("signing out leaves A's open session for the workbench home", path === "/workbench", path);
  ui.check("no 加载会话失败 / SESSION_NOT_FOUND", (await texts(["SESSION_NOT_FOUND", "加载会话失败"])).length === 0);

  await ui.click('[data-testid="workbench-composer-input"]');
  await ui.type("signed out message");
  await ui.press("Enter");
  const card = await ui.waitFor(`document.body.innerText.includes("需要登录")`, { timeout: 15000 }).catch(() => false);
  ui.check("a signed-out send shows the 需要登录 card", !!card);
  ui.check("no 找不到项目 / PROJECT_NOT_FOUND", (await texts(["PROJECT_NOT_FOUND", "找不到项目"])).length === 0);
  // The draft did not need a folder: no folder picker was asked for, so it was in 无文件夹 (the
  // previous account's project is not carried over; the label looks the same either way).
  ui.check("the signed-out draft starts in 无文件夹: no folder picker requested", ui.dialogs.length === 0, ui.dialogs);
};
