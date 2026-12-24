// Phase 1: a hook the user enabled fails and says so in the conversation, another adds its plain output to the
// request, a third refuses a message; a running subagent is opened from the tasks panel; the thinking section points
// to the effort setting. Phase 2, after a restart: the context report of the last run is shown without a wait.
const fs = require("node:fs");
const path = require("node:path");
const { chooseNoFolder, firstTurn, gw, gwRequests, loginFromWelcome, seen, send } = require("./lib.cjs");

module.exports = async (ui) => {
  const T = (id) => `[data-testid="${id}"]`;
  const work = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(work, name)); await ui.sleep(300); } };
  const play = (steps) => gw({ messages: `play ${JSON.stringify(steps)}` });
  const sees = (text, timeout = 30000) => ui.waitFor(`document.body.innerText.includes(${JSON.stringify(text)})`, { timeout }).catch(() => false);
  const idle = () => ui.waitFor(`!${seen(T("workbench-transcript-running"))}`, { timeout: 40000 }).catch(() => false);
  const notices = () => ui.js(`[...document.querySelectorAll('.wb-msg.is-notice')].map((e) => e.innerText)`);
  const context = async () => { // "/context" and how long its card takes
    await send(ui, "/context");
    const t = Date.now();
    const text = await ui.waitFor(`document.querySelector('[data-context-report][aria-busy=false]')?.innerText`, { timeout: 40000 }).catch(() => null);
    return { text, ms: Date.now() - t };
  };

  if (process.env.FLUXGATE_UI_PHASE === "2") {
    await ui.waitFor(`[...document.querySelectorAll('aside *, nav *')].some((e) => e.children.length === 0 && e.textContent.trim() === "ev-session")`, { timeout: 30000 });
    await ui.js(`[...document.querySelectorAll('aside *, nav *')].find((e) => e.children.length === 0 && e.textContent.trim() === "ev-session").setAttribute("data-ev-open", "")`);
    await ui.click("[data-ev-open]");
    await ui.waitFor(seen(T("workbench-composer-input")), { timeout: 15000 });
    await ui.sleep(1500);
    const again = await context();
    ui.check("after a restart the last report is shown at once", again.text && again.ms < 5000, again);
    await shot("ev-context.png");
    return;
  }

  const hooks = path.join(work, "hooks");
  fs.mkdirSync(hooks, { recursive: true });
  const hook = (command) => [{ hooks: [{ type: "command", command }] }];
  fs.writeFileSync(path.join(hooks, "settings.json"), JSON.stringify({ hooks: {
    UserPromptSubmit: hook('if grep -q BLOCKME; then echo "not this one" >&2; exit 2; fi; echo EV-PLAIN-CONTEXT'),
    Stop: hook("echo cannot reach the build server >&2; exit 1")
  } }));
  await loginFromWelcome(ui, "A");
  globalThis.__fluxgateUiFolder = hooks;
  const picked = await ui.js("window.studioDesktop.workbench.pickFolder()");
  const folderHandle = picked?.folderHandle ?? picked?.handle ?? picked?.data?.folderHandle;
  const scan = (await ui.api("/api/v1/workbench/skills/scan", { method: "POST", body: JSON.stringify({ folderHandle }) })).body?.data?.scan;
  globalThis.__fluxgateUiFolder = hooks;
  const second = await ui.js("window.studioDesktop.workbench.pickFolder()");
  const imported = await ui.api("/api/v1/workbench/skills/commands", { method: "POST", body: JSON.stringify({ v: 1, type: "skill.import", commandId: crypto.randomUUID(), request: { folderHandle: second?.folderHandle ?? second?.handle ?? second?.data?.folderHandle, scope: "user", confirmedHookIds: (scan?.hooks ?? []).map((h) => h.id) } }) });
  ui.check("the hooks are enabled", imported.body?.ok === true && scan?.hooks?.length === 2, { picked, scan, imported });

  await firstTurn(ui, "ev-session");
  await idle();
  const failed = "Stop 钩子运行失败（exit 1）";
  ui.check("a failed hook says which, how and why", await sees(failed) && (await notices()).some((n) => n.includes(failed) && n.includes("cannot reach the build server")), await notices());
  ui.check("the plain output of a hook goes to the model", (await gwRequests()).some((r) => r.kind === "main" && r.hookText), "EV-PLAIN-CONTEXT");
  await shot("ev-hook.png");
  await send(ui, "BLOCKME please");
  ui.check("a refused message says why", await sees("not this one"), await notices());
  await idle();
  await shot("ev-blocked.png");

  await play({
    main: [{ tool: { name: "Agent", input: { description: "Long look", prompt: "SUBAGENT look long", subagent_type: "Explore", run_in_background: false } } }, { text: "All done." }],
    agent: [{ text: "Still reading.", tool: { name: "Glob", input: { pattern: "*.md" } } }, { wait: 12, text: "Finished reading." }]
  });
  await send(ui, "use a subagent");
  await ui.waitFor(seen("[data-task-activity]"), { timeout: 30000 });
  ui.check("the row in the tasks panel says what it does", /\*\.md|Glob/.test(await ui.js(`document.querySelector("[data-task-activity]").innerText`)));
  await ui.click("[data-task-locate]");
  await ui.waitFor(seen(T("workbench-subagent-dialog")), { timeout: 5000 });
  const dialog = `document.querySelector('${T("workbench-subagent-dialog")}')?.innerText`;
  ui.check("the tasks panel opens the subagent's conversation while it runs", await ui.waitFor(`${dialog}?.includes("Still reading.")`, { timeout: 5000 }).catch(() => false), await ui.js(dialog));
  await shot("ev-agent-live.png");
  ui.check("it goes on in the open window", await ui.waitFor(`${dialog}?.includes("Finished reading.")`, { timeout: 30000 }).catch(() => false));
  await ui.press("Escape");
  await sees("All done.");
  await idle();

  await ui.js(`[...document.querySelectorAll('.wb-section button, .wb-rail button, aside button')].find((e) => /^环境/.test(e.innerText.trim()))?.setAttribute("data-ev-env", "")`);
  await ui.click("[data-ev-env]");
  await ui.sleep(500);
  await ui.js(`[...document.querySelectorAll('.wb-opt-sec button')][0]?.setAttribute("data-ev-thinking", "")`);
  await ui.click("[data-ev-thinking]");
  await ui.sleep(500);
  ui.check("where thinking cannot be chosen, the effort setting is named", await ui.js(seen(T("thinking-effort-hint"))) && !(await ui.js(`!!document.querySelector('[data-testid="thinking-settings"]')`)));
  await shot("ev-effort.png");

  const first = await context();
  ui.check("the running engine reports its context", !!first.text, first);
};
