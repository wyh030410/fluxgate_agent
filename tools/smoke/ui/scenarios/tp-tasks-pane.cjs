// The tasks panel: what a background command prints appears by itself, stop ends it, a subagent's conversation is
// readable there; a running command and a running subagent go to the background with a button; the Ultracode switch.
const path = require("node:path");
const { chooseNoFolder, goTo, gw, loginFromWelcome, seen, send, skipTour } = require("./lib.cjs");
const { command, projectSession } = require("./project.cjs");

const T = (id) => `[data-testid="${id}"]`;
const play = (steps) => gw({ messages: `play ${JSON.stringify(steps)}` });
module.exports = async (ui) => {
  const RUN = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(RUN, name)); await ui.sleep(300); } };
  const text = (selector) => ui.js(`document.querySelector(${JSON.stringify(selector)})?.innerText.replace(/\\s+/g, " ").trim() ?? null`);
  const wait = (expression, timeout = 20000) => ui.waitFor(expression, { timeout, every: 200 }).catch(() => false);
  const idle = () => wait(`!document.querySelector('${T("workbench-interrupt")}, [data-testid="workbench-composer-stop"]')`, 30000);
  const ticks = (name, n) => ({ command: `for i in $(seq 1 ${n}); do echo ${name}-$i; sleep 1; done`, description: `Count ${name}` });

  await loginFromWelcome(ui, "A");
  const { sessionId } = await projectSession(ui, path.join(RUN, "shop"), { "a.txt": "one\n" }, "acceptEdits");
  await command(ui, "settings.set", { scope: "account", key: "permissions.allowBypass", value: true });
  await command(ui, "session.set_permission_mode", { sessionId, mode: "bypassPermissions", bypassConfirmed: true });

  // A background command with its output
  // Before the first message of a new session
  await goTo(ui, "/workbench");
  await chooseNoFolder(ui);
  await ui.sleep(500);
  const effortMenu = async () => { await ui.click(T("workbench-model-trigger")); await ui.click(T("workbench-effort-trigger")); await ui.sleep(500); };
  await effortMenu();
  await ui.click(T("workbench-ultracode"));
  await ui.sleep(300);
  await ui.press("Escape");
  await ui.press("Escape");
  await play({ main: [{ text: "Started with it." }] });
  await send(ui, "a new one");
  ui.check("a new session starts with Ultracode", await wait(`document.body.innerText.includes("Started with it.")`, 60000) && await wait(`document.querySelector('${T("workbench-model-trigger")}').innerText.includes("Ultracode")`, 5000), await text(T("workbench-model-trigger")));
  const newest = (await ui.api("/api/v1/workbench/sessions")).body.data;
  ui.check("it is stored on that session only", JSON.stringify(newest).split('"ultracode":true').length === 2);
  await goTo(ui, `/workbench/${sessionId}`);
  await ui.sleep(800);

  await play({ main: [{ tool: { name: "Bash", input: { ...ticks("tick", 60), run_in_background: true } } }, { text: "It runs beside us." }] });
  await send(ui, "count in the background");
  await wait(`document.body.innerText.includes("It runs beside us.")`, 60000);
  await skipTour(ui);
  await ui.click("[data-tasks-panel]");
  ui.check("the tasks panel opens", await wait(seen(T("workbench-tasks-pane"))));
  const output = `document.querySelector('${T("workbench-tasks-output")}')?.innerText ?? ""`;
  ui.check("the output of the running command is there", await wait(`(${output}).includes("tick-1")`), await ui.js(output));
  const last = () => ui.js(`Math.max(0, ...[...(${output}).matchAll(/tick-(\\d+)/g)].map((m) => +m[1]))`);
  const before = await last();
  await ui.sleep(5000);
  const after = await last();
  ui.check("new lines appear without a click", after >= before + 3, { before, after });
  await shot("tp-1-output.png");
  // Going back or summarizing ends it, and the dialog says so.
  await ui.click(T("workbench-rewind-button"));
  ui.check("the rewind dialog names the running task", await wait(`document.querySelector('${T("workbench-rewind-background")}')?.innerText.includes("改动对话会停止 1 个后台任务")`, 30000), await text(T("workbench-rewind-dialog")));
  await shot("tp-1-rewind.png");
  await ui.press("Escape");
  await wait(`!document.querySelector('${T("workbench-rewind-dialog")}')`);
  await ui.js(`document.querySelector('${T("workbench-tasks-pane")} [data-task-stop]')?.setAttribute("data-t", "stop")`);
  await ui.click('[data-t="stop"]');
  await ui.click(`${T("workbench-tasks-pane")} [data-task-confirm-stop]`);
  ui.check("stop ends it", await wait(`!/运行中/.test(document.querySelector('[data-task-detail-status]')?.innerText ?? "运行中")`), await text("[data-task-detail-status]"));
  const stopped = await last();
  await ui.sleep(3000);
  ui.check("and nothing more is printed", (await last()) <= stopped + 1, [stopped, await last()]);
  await shot("tp-2-stopped.png");
  await idle();

  // A subagent and its conversation, then moved to the background with the button
  await play({
    main: [{ tool: { name: "Agent", input: { description: "Look at the shop", prompt: "SUBAGENT read a.txt", subagent_type: "general-purpose", run_in_background: false } } }, { text: "The subagent goes on." }],
    agent: [{ text: "I will **read** the file.", tool: { name: "Read", input: { file_path: path.join(RUN, "shop", "a.txt") } } }, { wait: 12, text: "The file says one." }]
  });
  await send(ui, "ask a subagent");
  const inPane = `document.querySelector('${T("workbench-tasks-pane")}')?.innerText ?? ""`;
  await wait(`(${inPane}).includes("Look at the shop")`, 30000);
  await ui.js(`[...document.querySelectorAll('${T("workbench-tasks-pane")} [data-task-row], ${T("workbench-tasks-pane")} button')].find((e) => e.innerText.includes("Look at the shop"))?.setAttribute("data-t", "agent")`);
  await ui.click('[data-t="agent"]').catch(() => {});
  ui.check("the subagent's messages are shown, formatted", await wait(`!!document.querySelector('[data-task-conversation] strong') && document.querySelector('[data-task-conversation]').innerText.includes("I will read the file.")`), await text("[data-task-conversation]"));
  await shot("tp-3-subagent.png");
  const button = T("workbench-tool-background");
  ui.check("after some seconds it can go to the background", await wait(seen(button), 10000));
  await shot("tp-4-button.png");
  await ui.click(button);
  ui.check("the turn goes on without the subagent", await wait(`document.body.innerText.includes("The subagent goes on.")`, 10000));
  ui.check("the button is gone", await wait(`!${seen(button)}`, 5000));
  ui.check("the subagent works on and ends by itself", await wait(`document.querySelector('[data-task-conversation]')?.innerText.includes("The file says one.") && /已完成/.test(document.querySelector('[data-task-detail-status]')?.innerText)`, 30000), await text("[data-task-detail-status]"));
  await idle();

  // A long command: the button moves it to the tasks
  await play({ main: [{ tool: { name: "Bash", input: ticks("slow", 40) } }, { text: "The command goes on." }] });
  await send(ui, "count slowly");
  await wait(seen(button), 30000);
  await shot("tp-5-command.png");
  await ui.click(button);
  ui.check("the turn goes on without the command", await wait(`document.body.innerText.includes("The command goes on.")`, 15000));
  await wait(`(${inPane}).includes("Count slow")`);
  await ui.js(`[...document.querySelectorAll('${T("workbench-tasks-pane")} button')].find((e) => e.innerText.includes("Count slow"))?.setAttribute("data-t", "slow")`);
  await ui.click('[data-t="slow"]').catch(() => {});
  ui.check("it is a task with its output", await wait(`(${output}).includes("slow-")`), await text(T("workbench-tasks-pane")));
  await shot("tp-6-moved.png");
  await ui.js(`document.querySelector('${T("workbench-tasks-pane")} [data-task-stop]')?.setAttribute("data-t", "stop2")`);
  await ui.click('[data-t="stop2"]');
  await ui.click(`${T("workbench-tasks-pane")} [data-task-confirm-stop]`);
  ui.check("and can be stopped there", await wait(`!/运行中/.test(document.querySelector('[data-task-detail-status]')?.innerText ?? "运行中")`), await text("[data-task-detail-status]"));

  // Ultracode
  await play({ main: [{ text: "Done with it." }] });
  await effortMenu();
  ui.check("the effort menu offers Ultracode, off", (await ui.js(`document.querySelector('${T("workbench-ultracode")}')?.getAttribute("aria-checked")`)) === "false");
  await ui.click(T("workbench-ultracode"));
  ui.check("it turns on", await wait(`document.querySelector('${T("workbench-model-trigger")}').innerText.includes("Ultracode")`), await text(T("workbench-model-trigger")));
  if (!(await ui.js(seen(T("workbench-ultracode"))))) await effortMenu();
  await shot("tp-7-ultracode.png");
  await ui.click(T("workbench-effort-option-high"));
  await ui.sleep(700);
  ui.check("another effort leaves it on", (await text(T("workbench-model-trigger"))).includes("Ultracode"), await text(T("workbench-model-trigger")));
  await ui.press("Escape");
  await send(ui, "use it");
  await wait(`document.body.innerText.includes("Done with it.")`, 40000);
  const session = (await ui.api(`/api/v1/workbench/sessions/${sessionId}`)).body.data;
  ui.check("the session keeps it", (session.session ?? session).ultracode === true);
  await ui.press("Escape");
  await shot("tp-8-end.png");
};
