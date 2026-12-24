// Computer use: opening an app and zooming, with the fake desktop driver. No window of the computer is looked at, no
// app is started; the real helper's part is in apps/backend/test/computer-use-tools.test.mjs.
const path = require("node:path");
const { firstTurn, gw, gwRequests, loginFromWelcome, seen, send } = require("./lib.cjs");

const T = (id) => `[data-testid="${id}"]`;
module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, name)); await ui.sleep(300); } };
  await loginFromWelcome(ui, "A");
  const on = (await ui.api("/api/v1/workbench/computer-use/settings", { method: "PATCH", body: JSON.stringify({ enabled: true }) })).body;
  const running = (await ui.api("/api/v1/workbench/computer-use/apps/running")).body?.data;
  const names = (Array.isArray(running) ? running : running?.apps ?? []).map((a) => a.exePath);
  // Anything else would be the owner's real desktop: stop before the first tool call.
  if (names.length !== 2 || !names.every((n) => /\\(notepad|chrome)\.exe$/.test(n))) throw new Error(`the fake desktop is not in use (${names.length} apps)`);
  ui.check("computer use is on, with the fake desktop", on?.ok === true, on);
  await firstTurn(ui);
  const indicator = [];
  /** One tool call; answers the engine's own card and the app's access prompt. */
  const call = async (tool, args, access = "workbench-cu-allow", picture) => {
    const before = (await gwRequests()).length;
    let prompt = null;
    await gw({ messages: `tools ${JSON.stringify([[`mcp__fluxgate-computer__${tool}`, args]])}` });
    await send(ui, `${tool} ${Object.values(args)[0]}`);
    for (let i = 0; i < 300; i++) {
      const told = (await gwRequests()).slice(before).find((r) => r.kind === "main" && r.toolResult);
      if (told) { await ui.sleep(800); return { prompt, told: told.told }; }
      const line = await ui.js(`document.querySelector('${T("workbench-cu-indicator")} .cu-main')?.textContent ?? null`);
      if (line && indicator.at(-1) !== line) { indicator.push(line); if (/打开/.test(line)) await shot("ca-2-opening.png"); }
      if (!prompt && await ui.js(seen(T("workbench-cu-access")))) {
        prompt = await ui.js(`document.querySelector('${T("workbench-cu-access")}').innerText`);
        if (picture) await shot(picture);
        await ui.click(T(access));
      } else if (await ui.js(seen(T("workbench-approval-deny")))) {
        if (!(await ui.js(seen(T("workbench-approval-allow-once"))))) await ui.click(T("workbench-approval-always-more")).catch(() => {});
        await ui.click(T("workbench-approval-allow-once")).catch(() => {});
      }
      await ui.sleep(100);
    }
    throw new Error(`the call did not end: ${tool}`);
  };
  const refused = await call("open_application", { app: "calculator" }, "workbench-cu-deny");
  ui.check("a refusal opens nothing", /denied access/.test(refused.told), refused);
  const opened = await call("open_application", { app: "calculator" }, "workbench-cu-allow", "ca-1-access.png");
  ui.check("the user is asked about the program behind the name", /calculator\.exe/.test(opened.prompt ?? "") && /Example Corp/.test(opened.prompt), opened.prompt);
  ui.check("the app is opened and its window is given back", /opened/.test(opened.told) && /1003/.test(opened.told), opened.told);
  ui.check("the screen says which app is opened", indicator.some((l) => /正在打开「calculator」/.test(l)), indicator);
  const early = await call("zoom", { window_id: "1003", region: [0, 0, 100, 50] });
  ui.check("zoom needs a screenshot first", /Take a screenshot/.test(early.told), early.told);
  await call("screenshot", { window_id: "1003" });
  const zoomed = await call("zoom", { window_id: "1003", region: [0, 0, 100, 50] });
  ui.check("zoom gives a picture without asking again", zoomed.prompt === null && /enlarged/.test(zoomed.told) && /image/.test(zoomed.told), zoomed.told.slice(0, 600));
  const path_ = await call("open_application", { app: "C:\\Windows\\System32\\cmd.exe" });
  ui.check("a path opens nothing", /No app with this name/.test(path_.told) && path_.prompt === null, path_);
  await gw({ messages: "ok" });
  await shot("ca-3-transcript.png");
};
