// Answers in the user's own words: what to change in a plan, and a typed message for a waiting question.
const { firstTurn, loginFromWelcome, seen } = require("./lib.cjs");

module.exports = async (ui) => {
  const { T, ask, idle, mode, setMode, shot, text, told, until } = require("./permissions-lib.cjs")(ui);
  await loginFromWelcome(ui, "A");
  await firstTurn(ui);
  await setMode("plan");
  const planned = await mode();
  const plan = () => ask("plan it", [["ExitPlanMode", { plan: "# Plan\n\n1. Read the notes\n2. Write the page" }]]);

  // perm-03
  await plan();
  ui.check("the plan card opens", await until(seen(T("workbench-prompt-secondary"))));
  await ui.click(T("workbench-composer-input"));
  await ui.type("add a test step");
  await ui.click(T("workbench-prompt-secondary"));
  await until(seen(T("workbench-plan-feedback-input")), 5000);
  await ui.sleep(300);
  await shot("pa-plan-feedback.png");
  await ui.click(T("workbench-plan-feedback-draft"));
  await ui.sleep(200);
  ui.check("the text of the message box can be taken over", await ui.js(`document.querySelector('${T("workbench-plan-feedback-input")}').value`) === "add a test step");
  await ui.type(", please");
  await ui.click(T("workbench-plan-feedback-send"));
  ui.check("the model is told the feedback", await told("User feedback: add a test step, please"));
  await idle();
  ui.check("the session stays in the plan mode", await mode() === planned, await mode());
  await ui.click(T("workbench-composer-input"));
  await ui.press("a", { modifiers: ["control"] });
  await ui.press("Backspace");

  await plan();
  await until(seen(T("workbench-prompt-secondary")));
  await ui.sleep(400);
  await ui.click(T("workbench-prompt-secondary"));
  await until(seen(T("workbench-plan-feedback-skip")), 5000);
  await ui.click(T("workbench-plan-feedback-skip"));
  ui.check("feedback can be skipped", await until(`!(${seen(T("workbench-plan-feedback"))})`, 10000));
  await idle();
  ui.check("the card keeps the feedback that was sent", (await ui.js("document.body.innerText")).includes("add a test step, please"));
  await setMode("default");

  // perm-30
  await ask("ask me", [["AskUserQuestion", { questions: [{ question: "Which color?", header: "Color", multiSelect: false, options: [{ label: "Red", description: "warm" }, { label: "Blue", description: "cold" }] }] }]]);
  await until(`document.body.innerText.includes("Which color?")`);
  await ui.sleep(600);
  await shot("pa-question.png");
  await ui.click(T("workbench-composer-input"));
  await ui.type("a dark green one");
  await ui.press("Enter");
  ui.check("the question is answered with the typed words", await told("The user responded: a dark green one"));
  await idle();
  await shot("pa-answered.png");
  ui.check("the card shows the typed answer", (await text(T("workbench-question-response"))) === "a dark green one", await ui.js("document.body.innerText.slice(-600)"));
  ui.check("the message box is empty again", await ui.js(`(document.querySelector('${T("workbench-composer-input")}').value ?? document.querySelector('${T("workbench-composer-input")}').innerText).trim()`) === "");
};
