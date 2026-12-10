// QA 0.6.4 D-8 / D-9 with the real engine on the loopback mock: next-prompt suggestion requests
// (billed) are sent only when the window would show them, and a running session follows the toggle.
//  D-8  suggestions on + "摘要和后续步骤" on (default): the window hides suggestions -> no request.
//  D-9  turned on (summaries off) / off while the session's engine is running: takes effect for the
//       running session (its engine ends and the next message restarts it with the new option).
const { loginFromWelcome, gwRequests } = require("./lib.cjs");

module.exports = async (ui) => {
  const models = async () => (await gwRequests()).filter((r) => r.path === "/v1/messages");
  const count = async (kind) => (await models()).filter((r) => r.kind === kind).length;
  const setSetting = (key, value) => ui.js(`fetch("/api/v1/workbench/commands", { method: "POST", headers: { "Content-Type": "application/json", "X-Studio-Token": window.studioDesktop?.apiToken || "" }, body: JSON.stringify({ v: 1, commandId: crypto.randomUUID(), clientId: "ui-smoke", clientKind: "desktop", type: "settings.set", scope: "account", key: ${JSON.stringify(key)}, value: ${JSON.stringify(value)} }) }).then((r) => r.status)`);
  let turns = 0;
  const send = async (text) => {
    const before = await count("main");
    // The first-run tour bubble takes focus after the first turn: skip it.
    if (await ui.js(`!!document.querySelector('[data-testid="workbench-tour-skip"]')?.getClientRects().length`)) { await ui.click('[data-testid="workbench-tour-skip"]'); await ui.sleep(400); }
    await ui.click('[data-testid="workbench-composer-input"]');
    await ui.type(text);
    await ui.press("Enter");
    turns++;
    await ui.waitFor(`document.body.innerText.includes("MOCK-REPLY") && document.body.innerText.split("MOCK-REPLY").length > ${turns}`, { timeout: 60000, every: 500 });
    await ui.sleep(5000); // a suggestion request follows the turn result
    return (await count("main")) - before;
  };

  await loginFromWelcome(ui, "A");
  ui.check("suggestions on, 摘要和后续步骤 left at its default (on)", (await setSetting("suggestions.enabled", true)) === 200);
  await ui.click('[data-testid="workbench-draft-folder"]');
  await ui.click('[data-testid="workbench-draft-no-folder"]');
  await send("turn one");
  await send("turn two");
  await send("turn three");
  const s1 = await count("suggest");
  ui.check("D-8: no suggestion request while the window hides suggestions (3 turns)", s1 === 0, { suggest: s1, main: await count("main") });

  ui.check("turn 摘要和后续步骤 off while the session runs (suggestions now shown)", (await setSetting("summaries.enabled", false)) === 200);
  await send("turn four");
  await send("turn five");
  const s2 = await count("suggest");
  ui.check("D-9: the running session now sends suggestion requests (engine restarted with the new option)", s2 >= 1, { suggest: s2 });

  ui.check("turn suggestions off while the session runs", (await setSetting("suggestions.enabled", false)) === 200);
  const s3 = await count("suggest");
  await send("turn six");
  await send("turn seven");
  await send("turn eight");
  const s4 = await count("suggest");
  ui.check("D-9: after \"off\" the running session sends no more suggestion requests (3 turns)", s4 === s3, { before: s3, after: s4 });
  ui.check("the conversation went on in the same session", /\/workbench\//.test(await ui.js("location.pathname")));
};
