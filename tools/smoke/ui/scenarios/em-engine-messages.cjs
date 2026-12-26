// What Claude Code reports next to the reply, with the real engine against the mock: readable thinking, the plan mode
// it enters itself, a retry with its countdown, another model answering, a compaction, a goal, a subagent's
// conversation, the length of a turn, and the settings that belong to it.
const path = require("node:path");
const { firstTurn, gw, gwRequests, loginFromWelcome, seen, send } = require("./lib.cjs");

module.exports = async (ui) => {
  const T = (id) => `[data-testid="${id}"]`;
  // The first capture of a hidden window can still show the frame before.
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(`${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, name)); await ui.sleep(300); } };
  const play = (steps) => gw({ messages: `play ${JSON.stringify(steps)}` });
  const has = (text) => `document.querySelector('main')?.innerText.includes(${JSON.stringify(text)}) || document.body.innerText.includes(${JSON.stringify(text)})`;
  const sees = (text, timeout = 30000) => ui.waitFor(has(text), { timeout }).catch(() => false);
  const idle = () => ui.waitFor(`!${seen(T("workbench-transcript-running"))}`, { timeout: 40000 }).catch(() => false);
  const mode = () => ui.js(`document.querySelector('${T("workbench-permission-mode-label")}')?.innerText`);
  const openSettings = async () => {
    await ui.click(T("workbench-permission-mode-trigger"));
    await ui.click(T("workbench-permission-mode-bypassPermissions"));
    await ui.waitFor(seen(T("settings-dialog")), { timeout: 8000 });
    await ui.click(T("settings-tab-wb-code"));
    await ui.sleep(700);
  };

  await loginFromWelcome(ui, "A");
  await firstTurn(ui);
  await idle();

  // Settings: a fallback model, progress summaries off.
  await openSettings();
  await ui.js(`[...document.querySelectorAll('${T("settings-main")} button')].find((e) => e.innerText.trim() === "思考").setAttribute("data-em-view", "")`);
  await ui.click("[data-em-view]");
  await ui.js(`document.querySelector('${T("wb-code-fallback-row")}').scrollIntoView({ block: "center" })`);
  await ui.sleep(300);
  ui.check("progress summaries are off by default", (await ui.js(`document.querySelector('${T("wb-code-agent-summaries-toggle")}').getAttribute("aria-checked")`)) === "false");
  await ui.click(T("wb-code-fallback-1"));
  await ui.sleep(400);
  await shot("em-fallback-menu.png");
  const picked = await ui.js(`(() => { const o = [...document.querySelectorAll('[role="option"]')].find((e) => /Opus 5\\.6/.test(e.innerText)); o?.setAttribute("data-em-pick", ""); return !!o; })()`);
  if (picked) await ui.click("[data-em-pick]");
  await ui.sleep(700);
  await shot("em-settings.png");
  ui.check("a fallback model can be chosen, and a second picker follows", picked && await ui.js(seen(T("wb-code-fallback-2"))));
  await ui.press("Escape");
  await ui.waitFor(`!document.querySelector('${T("settings-dialog")}')`, { timeout: 5000 });
  await ui.sleep(400);

  // Thinking text, and the length of the turn.
  await play({ main: [{ wait: 4, thinking: "First I compare the two files.", text: "They are equal." }] });
  await send(ui, "compare");
  ui.check("the answer arrives", await sees("They are equal."));
  await idle();
  await ui.click(`${T("workbench-thinking")} button`);
  ui.check("the thinking can be read", await sees("First I compare the two files.", 5000));
  const asked = (await gwRequests()).filter((r) => r.kind === "main").at(-1);
  ui.check("the request asks for readable thinking", asked?.thinking?.display === "summarized", asked?.thinking);
  const worked = await ui.js(`document.querySelector('${T("workbench-turn-line")}')?.innerText`);
  ui.check("a finished turn says how long it took", /^用时 \d+ 秒$/.test(worked ?? ""), worked);
  await shot("em-thinking.png");

  // A retry with a countdown, then the other model.
  await play({ main: [{ status: 529 }, { status: 529 }, { status: 529 }, { status: 529 }, { text: "Answer after the wait." }] });
  await send(ui, "again");
  const retry = await ui.waitFor(`/模型繁忙，正在重试（\\d+\\/\\d+）/.test(document.querySelector('${T("workbench-transcript-running")}')?.innerText ?? "") && document.querySelector('${T("workbench-transcript-running")}').innerText`, { timeout: 30000 }).catch(() => null);
  ui.check("a retry names its cause, count and wait", /秒后|马上/.test(retry ?? ""), retry);
  await shot("em-retry.png");
  ui.check("the answer comes in the end", await sees("Answer after the wait.", 60000));
  ui.check("a notice names the model that answered", await sees("Opus 5.6 回答", 5000), await ui.js(`[...document.querySelectorAll('.wb-msg.is-notice')].map((e) => e.innerText)`));
  await idle();
  ui.check("nothing is left of the retry", !(await ui.js(has("正在重试"))));
  await shot("em-fallback.png");

  // A subagent: its row, its conversation.
  await play({
    main: [{ tool: { name: "Agent", input: { description: "Look around", prompt: "SUBAGENT look at the files", subagent_type: "Explore", run_in_background: false } } }, { text: "The subagent is done." }],
    agent: [{ text: "I search first.", tool: { name: "Glob", input: { pattern: "*.md" } } }, { wait: 6, text: "Nothing found." }]
  });
  await send(ui, "use a subagent");
  const activity = await ui.waitFor(`document.querySelector('${T("workbench-tool-activity")}')?.innerText`, { timeout: 30000 }).catch(() => null);
  ui.check("the card of a running subagent says what it does", !!activity, activity);
  await shot("em-agent-running.png");
  await sees("The subagent is done.");
  await idle();
  ui.check("its text stays out of the main conversation", !(await ui.js(has("I search first."))));
  await ui.js(`(() => { const c = [...document.querySelectorAll('${T("workbench-tool-card")}')].filter((e) => /Look around/.test(e.innerText)).at(-1); c?.querySelector("button")?.setAttribute("data-em-agent", ""); })()`);
  await ui.click("[data-em-agent]");
  await ui.sleep(400);
  await shot("em-agent-card.png");
  await ui.click(T("workbench-tool-open-agent"));
  await ui.waitFor(seen(T("workbench-subagent-dialog")), { timeout: 5000 });
  await ui.sleep(700);
  const dialog = await ui.js(`document.querySelector('${T("workbench-subagent-dialog")}').innerText`);
  ui.check("its conversation has the task, the text and the result", ["SUBAGENT look at the files", "I search first.", "Nothing found."].every((x) => dialog.includes(x)), dialog);
  await shot("em-agent.png");
  await ui.press("Escape");
  await ui.waitFor(`!document.querySelector('${T("workbench-subagent-dialog")}')`, { timeout: 5000 });

  // The engine enters plan mode by itself; the composer follows.
  const before = await mode();
  await play({ main: [{ tool: { name: "EnterPlanMode", input: {} } }, { text: "Planning now." }] });
  await send(ui, "plan it");
  await ui.waitFor(`${seen('[data-testid^="workbench-approval"]')} || (${has("Planning now.")})`, { timeout: 30000 }).catch(() => {});
  if (await ui.js(seen('[data-testid^="workbench-approval"]'))) { await shot("em-plan-ask.png"); await ui.js(`[...document.querySelectorAll('[data-testid^="workbench-approval-allow"], [data-testid^="workbench-approval-once"]')][0]?.setAttribute("data-em-allow", "")`); await ui.click("[data-em-allow]"); }
  await sees("Planning now.");
  await idle();
  ui.check("the composer shows the plan mode the engine entered", (await mode()) !== before && /计划|规划|Plan/.test(await mode()), { before, after: await mode() });
  await shot("em-plan.png");

  // A goal: shown while the engine works towards it.
  await play({ main: [{ text: "One step." }, { wait: 5, text: "Second step." }], goal: [{ text: '{"ok": false, "reason": "two tests still fail"}' }, { text: '{"ok": true, "reason": "done"}' }] });
  await send(ui, "/goal all tests pass");
  const chip = await ui.waitFor(`/已检查 1 次/.test(document.querySelector('${T("workbench-goal")}')?.innerText ?? "") && document.querySelector('${T("workbench-goal")}').innerText`, { timeout: 30000 }).catch(() => null);
  ui.check("the goal and its checks are shown", /all tests pass/.test(chip ?? ""), chip ?? await ui.js(`document.querySelector('${T("workbench-goal")}')?.innerText ?? null`));
  await shot("em-goal.png");
  await sees("Second step.");
  await idle();
  ui.check("a goal that is met goes away", await ui.waitFor(`!document.querySelector('${T("workbench-goal")}')`, { timeout: 8000 }).catch(() => false));

  // The engine goes on with an open goal after it started anew: the chip stays, and can still end it.
  await play({ main: [], goal: Array(60).fill({ wait: 1, text: '{"ok": false, "reason": "two tests still fail"}' }) });
  await send(ui, "/goal the build is green");
  const goalText = `document.querySelector('${T("workbench-goal")}')?.innerText ?? ""`;
  await ui.waitFor(`/已检查 \\d+ 次/.test(${goalText})`, { timeout: 30000 }).catch(() => {});
  await ui.click(T("workbench-composer-stop"));
  await ui.waitFor(`!document.querySelector('${T("workbench-composer-stop")}')`, { timeout: 20000 });
  await idle();
  const sessions = (await ui.api("/api/v1/workbench/sessions")).body, mine = (sessions.data?.sessions ?? sessions.data ?? sessions.sessions ?? [])[0];
  const restarted = await ui.api("/api/v1/workbench/commands", { method: "POST", body: JSON.stringify({ v: 1, commandId: crypto.randomUUID(), clientId: "em", clientKind: "desktop", type: "session.restart_engine", sessionId: mine?.id }) });
  await ui.sleep(1500);
  ui.check("an open goal is still shown when its engine ended", restarted.body?.data?.restarted === true && /the build is green/.test(await ui.js(goalText)), { restarted: restarted.body, goal: await ui.js(goalText) });
  await shot("em-goal-engine-ended.png");
  const count = async () => Number(/已检查 (\d+) 次/.exec(await ui.js(goalText))?.[1] ?? 0), had = await count();
  await send(ui, "what is 1+1");
  for (let i = 0; i < 60 && await count() <= had; i++) await ui.sleep(300);
  ui.check("the new engine goes on with it, and its checks are counted on", await count() > had, { had, now: await count() });
  await shot("em-goal-again.png");
  await ui.click(T("workbench-composer-stop"));
  await ui.waitFor(`!document.querySelector('${T("workbench-composer-stop")}')`, { timeout: 20000 });
  await idle();
  await ui.click(T("workbench-goal-clear"));
  ui.check("and the user can end it", await ui.waitFor(`!document.querySelector('${T("workbench-goal")}')`, { timeout: 15000 }).catch(() => false));
  await idle();

  // Compaction leaves a row.
  await play({ main: [], goal: [] });
  await send(ui, "/compact");
  ui.check("a compaction says what it saved", await ui.waitFor(`[...document.querySelectorAll('.wb-msg.is-notice')].some((e) => /上下文已压缩：.+ → .+ tokens/.test(e.innerText))`, { timeout: 40000 }).catch(() => false), await ui.js(`[...document.querySelectorAll('.wb-msg.is-notice')].map((e) => e.innerText)`));
  await idle();
  await shot("em-compact.png");
};
