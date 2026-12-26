// "Ask before switching models": the switch in the settings, the card when a model declines a message, and both answers;
// a side question and a summary, which cannot ask, stay with the model and say so.
const path = require("node:path");
const { firstTurn, gw, gwRequests, loginFromWelcome, seen, send } = require("./lib.cjs");
const { command } = require("./project.cjs");

const T = (id) => `[data-testid="${id}"]`, CARD = '.wb-approval-host[data-kind="elicitation"]';

module.exports = async (ui) => {
  const run = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.sleep(400); await ui.screenshot(path.join(run, `ms-${name}.png`)); } };
  const size = async (w) => { ui.win().setContentSize(w, 860); await ui.waitFor(`innerWidth === ${w}`, { timeout: 5000 }); await ui.sleep(500); };
  const sees = (text) => ui.waitFor(`document.body.innerText.includes(${JSON.stringify(text)})`, { timeout: 30000 }).catch(() => false);
  const idle = () => ui.waitFor(`!document.querySelector('${T("workbench-transcript-running")}')`, { timeout: 30000 });

  await loginFromWelcome(ui, "A");
  await firstTurn(ui, "ALPHA one");
  // The settings are reached as in "em": the mode that is switched off there leads to them.
  await ui.click(T("workbench-permission-mode-trigger"));
  await ui.click(T("workbench-permission-mode-bypassPermissions"));
  await ui.waitFor(seen(T("settings-dialog")), { timeout: 8000 });
  await ui.click(T("settings-tab-wb-code"));
  const VIEW = `[...document.querySelectorAll('${T("settings-main")} button')].find((e) => e.innerText.trim() === "思考")`;
  await ui.waitFor(`!!${VIEW}`, { timeout: 20000 });
  await ui.js(`${VIEW}.setAttribute("data-ms-view", "")`);
  await ui.click("[data-ms-view]");
  await ui.waitFor(seen(T("wb-code-ask-switch-row")), { timeout: 20000 });
  await ui.js(`document.querySelector('${T("wb-code-ask-switch-row")}').scrollIntoView({ block: "center" })`);
  await ui.click(T("wb-code-ask-switch-toggle"));
  await ui.sleep(600);
  await shot("setting");
  ui.check("the switch is on", ((await ui.api("/api/v1/workbench/settings")).body?.data?.account ?? {})["models.askBeforeSwitch"] === true, "account setting");

  await ui.press("Escape");
  await ui.sleep(500);
  const data = (await ui.api("/api/v1/workbench/sessions")).body?.data, s = (Array.isArray(data) ? data : data.sessions ?? data.items)[0];
  await command(ui, "session.set_model", { sessionId: s.id, model: "claude-opus-5-5" });
  await gw({ messages: "refuse claude-opus-5-5" });
  await send(ui, "BRAVO two");
  await ui.waitFor(seen(CARD), { timeout: 30000 });
  const text = () => ui.js(`document.querySelector('${CARD}')?.textContent ?? ""`);
  ui.check("the card names both models", /Opus 5\.5[\s\S]*Opus 4\.8/.test(await text()), await text());
  for (const w of [1400, 1100, 900]) { await size(w); await shot(`card-${w}`); }
  await size(1400);
  const before = (await gwRequests()).filter((r) => r.kind === "main").length;
  await ui.click(`${CARD} [data-action="stay"]`);
  await idle();
  ui.check("staying sends nothing and says what to do", (await sees("没有换模型")) && (await gwRequests()).filter((r) => r.kind === "main").length === before);
  await shot("stayed");
  const others = async () => (await gwRequests()).filter((r) => r.model === "claude-opus-4-8").length;
  await send(ui, "/btw what is this?");
  const SIDE = T("workbench-side-panel"), panel = () => ui.js(`document.querySelector('${SIDE}')?.innerText ?? ""`);
  await ui.waitFor(`/Opus 5\\.5 拒绝了/.test(document.querySelector('${SIDE}')?.innerText ?? "")`, { timeout: 60000 });
  await ui.waitFor(`!document.querySelector('${SIDE} .wb-side__running')`, { timeout: 30000 });
  ui.check("a side question is not handed to another model, and the panel says why", (await others()) === 0 && (await ui.js(`document.querySelectorAll('${T("workbench-side-assistant")}').length`)) === 1, await panel());
  await shot("side");
  await ui.click(T("workbench-side-close"));
  await ui.waitFor(`!document.querySelector('${SIDE}')`, { timeout: 5000 });
  await ui.js(`[...document.querySelectorAll('${T("workbench-message-user")}')][0].setAttribute("data-ms", "1"), document.querySelector('[data-ms]').scrollIntoView({ block: "center" })`), await ui.sleep(1500);
  await ui.click(`[data-ms] ${T("workbench-rewind-button")}`);
  await ui.waitFor(seen(T("workbench-summarize-from")), { timeout: 30000 });
  await ui.click(T("workbench-summarize-from"));
  await ui.waitFor(seen(T("workbench-summarize-start")), { timeout: 5000 });
  await ui.click(T("workbench-summarize-start"));
  ui.check("a declined summary changes nothing and says what to do", (await sees("模型拒绝写这段总结")) && (await others()) === 0 && (await sees("BRAVO two")), await others());
  await shot("summary");
  await ui.press("Escape");
  await ui.waitFor(`!document.querySelector('${T("workbench-rewind-dialog")}')`, { timeout: 5000 });
  await send(ui, "CHARLIE three");
  await ui.waitFor(seen(`${CARD} [data-action="switch"]`), { timeout: 30000 });
  await ui.sleep(1500); // the conversation scrolls to the card
  await ui.click(`${CARD} [data-action="switch"]`);
  await idle();
  ui.check("after the switch the other model answers", (await gwRequests()).filter((r) => r.kind === "main").at(-1).model === "claude-opus-4-8", (await gwRequests()).at(-1).model);
  const label = () => ui.js(`document.querySelector('${T("workbench-model-label")}').innerText`);
  ui.check("the message box names the model that answers", (await label()) === "Opus 4.8", await label());
  await shot("switched");
};
