// Auto mode: only for the models that have it; what its safety check refuses is said once above the message box, with
// the way back to asking.
const { chooseNoFolder, gw, loginFromWelcome, seen, send } = require("./lib.cjs");

module.exports = async (ui) => {
  const { T, CARD, ask, idle, mode, setMode, shot, text, until } = require("./permissions-lib.cjs")(ui);
  const model = async (id) => {
    await ui.click(T("workbench-model-trigger"));
    await ui.waitFor(seen(T("workbench-model-menu")), { timeout: 5000 });
    if (!(await ui.js(seen(T(`workbench-model-option-${id}`))))) { await ui.click(T("workbench-model-more")); await ui.sleep(500); }
    await ui.click(T(`workbench-model-option-${id}`));
    await ui.sleep(1500);
  };
  const menu = async () => {
    await ui.click(T("workbench-permission-mode-trigger"));
    await until(seen(T("workbench-permission-mode-auto")), 5000);
    await ui.sleep(300);
    return ui.js(`(() => { const e = document.querySelector('${T("workbench-permission-mode-auto")}'); return { off: e.disabled || e.getAttribute("aria-disabled") === "true" || e.hasAttribute("data-disabled"), text: e.innerText }; })()`);
  };
  await loginFromWelcome(ui, "A");
  await chooseNoFolder(ui);
  await model("claude-opus-5-6");
  await setMode("auto");
  const auto = await mode();
  ui.check("auto mode can be chosen for a new model", /自动|Auto/.test(auto), auto);
  await model("claude-sonnet-4-5");
  ui.check("a model without it puts the draft back to asking", await mode() !== auto, await mode());
  const old = await menu();
  await shot("pm-unsupported.png");
  ui.check("the menu says why it is off", old.off && /所选模型不支持|Not available for the selected model/.test(old.text), old);
  await ui.press("Escape");
  await ui.sleep(400);
  await model("claude-opus-5-6");
  await setMode("auto");

  await gw({ classifier: "block", messages: "ok" });
  await send(ui, "first");
  await until(`document.body.innerText.includes("MOCK-REPLY")`, 60000);
  await ask("push it", [["PowerShell", { command: "git push origin main", description: "Push" }], ["PowerShell", { command: "git push origin next", description: "Push" }]]);
  await until(seen(T("workbench-denied-notice")));
  await idle();
  await ui.sleep(1500);
  await shot("pm-denied.png");
  const notice = await text(T("workbench-denied-notice"));
  ui.check("one notice stands for both refusals", /2/.test(notice ?? "") && (await ui.js(`document.querySelectorAll('${T("workbench-denied-notice")}').length`)) === 1, notice);
  ui.check("nothing waits for an answer", !(await ui.js(CARD)));
  await ui.click(T("workbench-denied-manual"));
  await ui.sleep(1500);
  ui.check("one click goes back to asking", /手动|Manual/.test(await mode()) && !(await ui.js(seen(T("workbench-denied-notice")))), await mode());
  await ask("again", [["PowerShell", { command: "git push origin main", description: "Push" }]]);
  ui.check("the same command asks now", await until(CARD));
  await ui.click(T("workbench-approval-deny"));
  await idle();

  await setMode("auto");
  await model("claude-sonnet-4-5");
  ui.check("switching an open session to a model without auto mode goes back to asking", /手动|Manual/.test(await mode()), await mode());
  await shot("pm-switched.png");
};
