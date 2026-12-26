// The app is closed while a session works; after the next start the work goes on when the session is opened.
const path = require("node:path");
const { chooseNoFolder, gwRequests, loginFromWelcome, seen, send, skipTour } = require("./lib.cjs");

module.exports = async (ui) => {
  const shot = async (name) => { for (let i = 0; i < 2; i++) await ui.screenshot(path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, name)), await ui.sleep(250); };
  const sessions = async () => (await ui.api("/api/v1/workbench/sessions")).body.data;
  if (process.env.FLUXGATE_UI_PHASE === "1") {
    await loginFromWelcome(ui, "A");
    await chooseNoFolder(ui);
    await send(ui, "write the long report");
    for (let i = 0; i < 120 && !(await gwRequests()).some((r) => r.kind === "main"); i++) await ui.sleep(500);
    const [session] = await sessions();
    ui.check("the session is working when the app is closed", ["running", "starting"].includes(session?.live?.state), session?.live);
    ui.pick.button = 1; // "停止并退出"
    ui.quit = true;
    return;
  }
  await ui.waitFor(seen('[data-testid^="workbench-session-"]'), { timeout: 40000 });
  await ui.sleep(1500);
  const [session] = await sessions();
  ui.check("after the start it is idle, not failed", session?.live?.state === "idle", session?.live);
  ui.check("nothing runs before the session is opened", !(await gwRequests()).some((r) => r.kind === "main"));
  await ui.click(`[data-testid="workbench-session-${session.id}"]`);
  await skipTour(ui);
  const answered = await ui.waitFor(`document.body.innerText.includes("MOCK-REPLY")`, { timeout: 60000, every: 300 }).catch(() => false);
  await ui.sleep(1200);
  await shot("rq-resumed.png");
  ui.check("opened, it goes on by itself and answers", answered, await ui.js(`document.querySelector('[data-testid="workbench-transcript"]')?.innerText`));
  const text = await ui.js(`document.querySelector('[data-testid="workbench-transcript"]').innerText`);
  ui.check("a line says that it goes on after the restart", text.includes("重启后继续"), text);
  ui.check("the app's own words to the engine are not shown", !/interrupted_by_quit|The app was closed/.test(text), text);
};
