// The "电脑操控" switch of the Code page counts at once: a conversation that is already open gets the tools with its next
// message, without a restart, and the model is told where the switch is while it is off. Fake desktop only.
const path = require("node:path");
const { firstTurn, gw, gwRequests, loginFromWelcome, seen, send } = require("./lib.cjs");

module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const state = async () => (await ui.api("/api/v1/workbench/computer-use")).body?.data;
  // In a conversation that goes on, the engine announces new tools in the messages and leaves its list as it was.
  const TOOLS = ["list_windows", "screenshot", "open_application", "mouse", "keyboard"].map((t) => `mcp__fluxgate-computer__${t}`), HINT = "do not say it is impossible";
  const desk = (r) => (r?.marks ?? []).filter((t) => TOOLS.includes(t));
  const last = async () => (await gwRequests()).filter((r) => r.kind === "main").at(-1);
  const say = async (text) => { const n = (await gwRequests()).filter((r) => r.kind === "main").length; await send(ui, text); for (let i = 0; i < 200 && (await gwRequests()).filter((r) => r.kind === "main").length === n; i++) await ui.sleep(200); await ui.sleep(1500); return last(); };
  const flip = async () => {
    for (let i = 0; i < 3 && !(await ui.js(`!!document.querySelector('[data-testid="settings-tab-wb-code"]')?.getClientRects().length`)); i++) {
      await ui.click('[data-testid="sidebar-account-btn"]');
      await ui.click('[data-testid="account-menu-settings"]').catch(() => {});
      await ui.sleep(800);
    }
    await ui.click('[data-testid="settings-tab-wb-code"]');
    await ui.waitFor(`!!document.querySelector('[data-testid="wb-code-computer-control-toggle"]')?.getClientRects().length`, { timeout: 8000 });
    await ui.js(`document.querySelector('[data-testid="wb-code-computer-control-toggle"]').scrollIntoView({ block: "center" })`);
    await ui.click('[data-testid="wb-code-computer-control-toggle"]');
    await ui.sleep(1500);
    await ui.screenshot(path.join(RUN, "cu-switch.png"));
    await ui.press("Escape");
    await ui.waitFor(`!document.querySelector('[data-testid="wb-code-computer-control-toggle"]')?.getClientRects().length`, { timeout: 8000 });
  };
  await loginFromWelcome(ui, "A");
  await gw({ messages: "ok", marks: [...TOOLS, HINT].join("|") });
  await firstTurn(ui);
  const before = await last();
  ui.check("off: no tools, and the model is told where the switch is", desk(before).length === 0 && before.marks.includes(HINT) && (await state()).settings.enabled === false, before.marks);
  await flip();
  const on = await state();
  ui.check("the switch starts computer use at once", on.settings.enabled && on.toolsAvailable, on);
  const next = await say("second");
  ui.check("the open conversation has the tools with its next message", desk(next).length === TOOLS.length, next?.marks);
  await flip();
  const off = await state();
  ui.check("and off again", !off.settings.enabled && !off.toolsAvailable, off.settings);
  // What was announced stays in the conversation, but a call is refused and says where the switch is.
  await gw({ messages: `tools ${JSON.stringify([["mcp__fluxgate-computer__list_windows", {}]])}` });
  await send(ui, "third");
  let told = null;
  for (let i = 0; i < 100 && !told; i++) { told = (await gwRequests()).find((r) => r.kind === "main" && r.toolResult)?.told; if (await ui.js(seen('[data-testid="workbench-approval-allow-once"]'))) await ui.click('[data-testid="workbench-approval-allow-once"]').catch(() => {}); await ui.sleep(200); }
  ui.check("a call is refused then", /turned off|No such tool/.test(told ?? ""), told);
};
