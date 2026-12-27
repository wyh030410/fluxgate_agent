// A note sent with Allow; one refused call of auto mode allowed once; a check that cannot be reached asks; what a scheduled
// task may always do, with take-back; the session list by state, and the sessions of scheduled tasks. Phase 2: a computer
// whose policy sets "Don't ask" (all.mjs writes that policy into a scratch folder), with the profile of phase 1.
const fs = require("node:fs");
const path = require("node:path");
const { goTo, gw, loginFromWelcome, seen, send } = require("./lib.cjs");
const { command, projectSession } = require("./project.cjs");

module.exports = async (ui) => {
  const { T, CARD, ask, idle, mode, setMode, shot, text, told, until } = require("./permissions-lib.cjs")(ui);
  const dir = path.join(path.dirname(process.env.FLUXGATE_STUDIO_USER_DATA), "ap-shop"), has = (f) => fs.existsSync(path.join(dir, `${f}.txt`));
  const note = (file) => ["PowerShell", { command: `git config --file ${file}.txt a.b c`, description: "Note it" }];
  const size = async (w) => { ui.win().setContentSize(w, 860); await ui.waitFor(`innerWidth === ${w}`, { timeout: 5000 }).catch(() => {}); await ui.sleep(700); };
  /** The same view at the three widths, and whether `selector` is inside the window at each. */
  const widths = async (name, selector) => {
    const out = [];
    for (const w of [1100, 900, 1400]) {
      await size(w);
      if (!(await ui.js(`(() => { const r = document.querySelector(${JSON.stringify(selector)})?.getBoundingClientRect(); return !!r && r.width > 0 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; })()`))) out.push(w);
      await shot(`ap-${name}-${w}.png`);
    }
    ui.check(`${name}: whole at 1400, 1100 and 900 px`, !out.length, out);
  };
  const api = async (p) => (await ui.api(`/api/v1/workbench${p}`)).body.data;
  const events = async (id, kind) => (await api(`/sessions/${id}/events`)).events.filter((e) => e.kind === kind);
  const waitFor = async (what, ms = 60000) => { for (let t = 0; t < ms; t += 300) { const v = await what(); if (v) return v; await ui.sleep(300); } return null; };
  const count = (selector) => ui.js(`document.querySelectorAll(${JSON.stringify(selector)}).length`);

  if (process.env.FLUXGATE_UI_PHASE === "2") {
    await ui.waitFor(seen(T("workbench-sidebar-new")), { timeout: 30000 });
    const project = (await api("/projects")).find((p) => p.title === "shop");
    const { sessionId } = await command(ui, "session.create", { projectId: project.id, title: "By policy" });
    await goTo(ui, `/workbench/${sessionId}`);
    await until(seen(T("workbench-permission-mode-label")));
    await ui.sleep(800);
    ui.check("the policy's mode is on", /不询问|Don't ask/.test(await mode()), await mode());
    await ask("go", [note("refused"), ["Read", { file_path: path.join(dir, "a.txt") }]]);
    await waitFor(async () => (await events(sessionId, "turn.completed")).length);
    await idle();
    ui.check("not allowed beforehand: refused, nobody asked", !has("refused") && !(await events(sessionId, "permission.requested")).length && !(await ui.js(CARD)));
    await ui.click(T("workbench-permission-mode-trigger"));
    await until(seen(T("workbench-permission-mode-dontAsk")), 5000);
    await ui.sleep(300);
    const item = await text(T("workbench-permission-mode-dontAsk"));
    ui.check("the menu says what it means", /其余一律拒绝|refuses everything else/.test(item ?? ""), item);
    await widths("dontask", T("workbench-permission-mode-dontAsk"));
    return;
  }

  await size(1400);
  await loginFromWelcome(ui, "A");
  await gw({ classifier: "allow", marks: "NOTE-WITH-ALLOW" });
  const { projectId, sessionId } = await projectSession(ui, dir, { "a.txt": "a\n" }, "default");

  // perm-02
  await ask("make it", [note("one")]);
  await until(CARD);
  await ui.click(T("workbench-approval-deny-reason"));
  await until(seen(T("workbench-approval-deny-input")), 5000);
  await ui.type("NOTE-WITH-ALLOW keep the old names");
  await widths("comment", T("workbench-approval-allow-send"));
  await gw({ messages: "ok" });
  await ui.click(T("workbench-approval-allow-send"));
  await waitFor(async () => (await events(sessionId, "turn.completed")).length);
  await idle();
  const answered = (await events(sessionId, "permission.resolved"))[0]?.payload;
  ui.check("the call ran and the note went with it", has("one") && answered?.message === "NOTE-WITH-ALLOW keep the old names", answered);
  ui.check("Claude got the note", (await require("./lib.cjs").gwRequests()).some((r) => r.marks?.includes("NOTE-WITH-ALLOW")) || await told("NOTE-WITH-ALLOW", 1000));
  await ui.js(`document.querySelector('.wb-tool [aria-expanded="false"], .wb-tool button')?.click()`);
  await ui.sleep(500);
  ui.check("the conversation keeps the note", (await ui.js(`document.querySelector('${T("workbench-tool-approval-comment")}')?.textContent ?? document.body.innerText`)).includes("keep the old names"));
  await shot("ap-comment-sent.png");

  // One click on the main button, and Ctrl+Enter: each time this once, no rule.
  const rules = async () => (await api(`/approvals?projectId=${projectId}`)).rules;
  const resolved = async () => (await events(sessionId, "permission.resolved")).at(-1)?.payload;
  const before = JSON.stringify(await rules());
  for (const how of ["click", "keys"]) {
    fs.rmSync(path.join(dir, "one.txt"), { force: true });
    await ask(`the same, ${how}`, [note("one")]);
    ui.check(`${how}: allowed before, the same command asks again`, await until(CARD) && !has("one"));
    await ui.sleep(500);
    if (how === "click") {
      ui.check("the main button is the one for this time, the arrow has the rest", (await ui.js(`document.querySelector('.wb-approval-split .wb-btn').dataset.testid`)) === "workbench-approval-allow-once" && await ui.js(seen(T("workbench-approval-always-more"))) && !(await ui.js(seen(T("workbench-approval-remember")))));
      // The second half of a double click belongs to the card before this one.
      const r = await ui.rect(T("workbench-approval-allow-once")), at = { x: Math.round(r.x + r.w / 2), y: Math.round(r.y + r.h / 2), button: "left", clickCount: 2 };
      for (const type of ["mouseDown", "mouseUp"]) ui.win().webContents.sendInputEvent({ type, ...at });
      await ui.sleep(1500);
      ui.check("the second half of a double click allows nothing", !has("one") && await ui.js(seen(T("workbench-approval-allow-once"))));
      await ui.click(T("workbench-approval-allow-once"));
    } else await ui.press("Enter", { modifiers: ["control"] });
    ui.check(`${how}: it runs at once, without a second question`, !!(await waitFor(() => has("one"), 20000)) && !(await ui.js(seen(T("workbench-approval-confirm")))));
    await idle();
    const answer = await resolved();
    ui.check(`${how}: only this once, no rule is saved`, answer?.scope === "once" && JSON.stringify(await rules()) === before, { answer, before, now: await rules() });
  }

  // perm-20
  await ui.click(T("workbench-permission-mode-trigger"));
  await until(seen(T("workbench-permission-mode-auto")), 5000);
  await ui.sleep(300);
  const auto = await text(T("workbench-permission-mode-auto"));
  ui.check("auto mode says that each check costs a request", /额外产生一次计费请求|extra billed request/.test(auto ?? ""), auto);
  await widths("cost", T("workbench-permission-mode-auto"));
  await ui.press("Escape");
  await ui.sleep(400);

  // perm-21
  await ui.click(T("workbench-model-trigger"));
  await ui.waitFor(seen(T("workbench-model-menu")), { timeout: 5000 });
  if (!(await ui.js(seen(T("workbench-model-option-claude-opus-5-6"))))) { await ui.click(T("workbench-model-more")); await ui.sleep(500); }
  await ui.click(T("workbench-model-option-claude-opus-5-6"));
  await ui.sleep(1500);
  await setMode("auto");
  await gw({ classifier: "block" });
  await ask("both", [note("two"), note("three")]);
  await until(`document.querySelectorAll('${T("workbench-denied-allow-once")}').length === 2`);
  await idle();
  await widths("refused", T("workbench-denied-notice"));
  ui.check("neither ran", !has("two") && !has("three"));
  await gw({ messages: `tools ${JSON.stringify([note("two"), note("three")])} ` });
  await ui.click(T("workbench-denied-allow-once"));
  await waitFor(() => has("two"));
  // The other one is the third refusal in a row: there the engine asks by itself.
  await until(CARD);
  await ui.sleep(500);
  const third = await ui.js(`document.querySelector('.wb-approval')?.innerText`);
  ui.check("the click let exactly that call run", has("two") && !has("three") && third?.includes("three.txt"), third);
  ui.check("the question after several refusals is in the user's language", /已拦下 3 项|blocked 3 actions/.test(third ?? ""), third);
  await shot("ap-allowed-once.png");
  await ui.click(T("workbench-approval-deny"));
  await idle();
  fs.rmSync(path.join(dir, "two.txt"));
  await ask("again", [note("two")]);
  ui.check("and only once: made again it is asked about", await until(CARD) && !has("two"));
  await ui.sleep(400);
  await gw({ messages: "ok" });
  await ui.click(T("workbench-approval-deny"));
  await idle();

  // EO-30
  await gw({ classifier: "down" });
  await ask("unchecked", [note("four")]);
  ui.check("a check that cannot be reached asks", await until(CARD, 90000));
  await ui.sleep(500);
  const card = await ui.js(`document.querySelector('.wb-approval')?.innerText`);
  ui.check("the card says why", /检查|check/i.test(card ?? "") && !has("four"), card);
  await widths("unchecked", T("workbench-approval-deny"));
  // The engine lets Claude make the call again; the check is still away.
  await gw({ messages: `tools ${JSON.stringify([note("four")])}   ` });
  await ui.click(T("workbench-approval-allow-once"));
  await waitFor(() => has("four"), 30000);
  ui.check("allowed, it runs", has("four"));
  await idle();
  await gw({ classifier: "allow" });

  // sess-29 and sess-16
  const { scheduleId } = await command(ui, "schedule.create", { input: { name: "Nightly notes", task: "note", kind: "manual", scheduleSpec: "manual", timezone: "UTC", permissionMode: "default", projectId } });
  await gw({ messages: `tools ${JSON.stringify([note("five")])}  ` });
  const { runId } = await command(ui, "schedule.run_now", { scheduleId });
  const taskSession = await waitFor(async () => (await api(`/schedules/${scheduleId}/runs`)).find((r) => r.id === runId)?.sessionId);
  await waitFor(async () => (await events(taskSession, "permission.requested")).length);
  const GROUP = T("workbench-sidebar-scheduled-group");
  ui.check("sessions of tasks have their own group", await until(seen(GROUP), 15000) && (await text(GROUP)).includes("Nightly notes"), await text(GROUP));

  const menu = async (id) => { await ui.click(T("workbench-sidebar-organize")); await until(seen(T("workbench-filter-waiting")), 5000); await ui.sleep(300); if (id) { await ui.click(T(id)); await ui.sleep(600); } };
  const listed = () => ui.js(`document.querySelector('.wb-side__list')?.innerText ?? ""`);
  await menu();
  ui.check("no choice of a place while there is only one", !(await ui.js(seen(T("workbench-filter-env-all")))));
  await widths("filter-menu", T("workbench-filter-done"));
  await ui.click(T("workbench-filter-waiting"));
  await ui.sleep(600);
  await ui.press("Escape");
  await ui.sleep(300);
  let list = await listed();
  ui.check("waiting: only the session that asks", list.includes("Nightly notes") && !list.includes("Order cards"), list);
  await shot("ap-filter-waiting.png");
  await ui.click(T("workbench-filter-clear"));
  await ui.sleep(500);
  list = await listed();
  ui.check("one click shows all again", list.includes("Order cards") && !(await ui.js(seen(T("workbench-sidebar-filtered")))), list);
  await menu("workbench-filter-running");
  await ui.press("Escape");
  await ui.sleep(300);
  ui.check("nothing fits: said, with the way back", /没有符合筛选的会话|No session fits/.test(await text(T("workbench-sidebar-filtered")) ?? "") && await ui.js(seen(T("workbench-filter-clear"))));
  await widths("filter-none", T("workbench-filter-clear"));
  await ui.click(T("workbench-filter-clear"));
  await ui.sleep(600);
  await ui.click(T("workbench-sidebar-scheduled-toggle"));
  await ui.sleep(700);
  const height = () => ui.js(`document.querySelector('${GROUP}').getBoundingClientRect().height`), folded = await height();
  await shot("ap-group-folded.png");
  await ui.click(T("workbench-sidebar-scheduled-toggle"));
  await ui.sleep(700);
  ui.check("the group folds and opens", folded > 0 && await height() > folded + 20, folded);

  await goTo(ui, `/workbench/${taskSession}`);
  await until(seen(T("workbench-approval-always-more")), 15000);
  await ui.sleep(500);
  await ui.click(T("workbench-approval-always-more"));
  await until(seen(T("workbench-approval-always-allow")), 5000);
  await ui.sleep(300);
  await ui.click(T("workbench-approval-always-allow"));
  await until(seen(T("workbench-approval-confirm")), 5000);
  await ui.sleep(400);
  const scope = await text(T("workbench-approval-confirm"));
  await shot("ap-task-card.png");
  ui.check("the card says that always holds for this task", /只对这个定时任务生效|this scheduled task only/.test(scope ?? ""), scope);
  await ui.click(T("workbench-approval-confirm-accept"));
  await waitFor(() => has("five"));
  const openTask = async () => {
    await ui.click(T("workbench-sidebar-schedules"));
    await ui.waitFor(seen("[data-schedules-dialog]"), { timeout: 10000 });
    await ui.sleep(500);
    await ui.click(".sched-row-info");
    await until(seen(T("sched-rules")), 10000);
    await ui.sleep(500);
  };
  await openTask();
  ui.check("the task lists what it may always do", (await count(T("sched-rule"))) === 1 && (await text(T("sched-rule"))).includes("git config"), await text(T("sched-rules")));
  await ui.js(`document.querySelector('${T("sched-rules")}').scrollIntoView({ block: "center" })`);
  await widths("task-rules", T("sched-rule-revoke"));
  await ui.click(T("sched-rule-revoke"));
  await until(`!document.querySelector('${T("sched-rule")}')`, 8000);
  ui.check("taken back", (await count(T("sched-rule"))) === 0 && !(await api(`/schedules/${scheduleId}/rules`)).length, await text(T("sched-rules")));
  await shot("ap-task-rules-empty.png");
  await ui.press("Escape");
  await ui.sleep(500);
  await menu("workbench-filter-done");
  await ui.press("Escape");
  const stored = await ui.js(`localStorage.getItem("fluxgate.workbench.session-sidebar.v1")`);
  ui.check("the choice is kept for the next start", /"status":"done"/.test(stored ?? ""), stored);
};
