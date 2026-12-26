// Skills and sub-agents written in the settings, which skills count in a running session, a sub-agent called by its
// name while workflows are off, hooks that do not run, and the instruction files of a session.
const fs = require("node:fs");
const path = require("node:path");
const { gw, gwRequests, loginFromWelcome, seen, send, skipTour } = require("./lib.cjs");
const id = (name) => `[data-testid="${name}"]`, INPUT = id("workbench-composer-input"), MENU = id("workbench-slash-menu");

module.exports = async (ui) => {
  const out = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, cwd = path.join(process.env.FLUXGATE_STUDIO_USER_DATA, "projects", "garden"), bare = path.join(process.env.FLUXGATE_STUDIO_USER_DATA, "projects", "bare");
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(out, name)); await ui.sleep(300); } };
  fs.mkdirSync(cwd, { recursive: true });
  fs.mkdirSync(bare, { recursive: true });
  fs.writeFileSync(path.join(cwd, "CLAUDE.md"), "MARK_OLD\n");
  fs.writeFileSync(path.join(bare, "a.txt"), "a");
  fs.mkdirSync(process.env.CLAUDE_CONFIG_DIR, { recursive: true });
  fs.writeFileSync(path.join(process.env.CLAUDE_CONFIG_DIR, "settings.json"), JSON.stringify({ hooks: { Stop: [{ hooks: [{ type: "http", url: "http://127.0.0.1/x" }, { type: "mcp_tool", server: "notes", tool: "list" }] }], WorktreeCreate: [{ hooks: [{ type: "command", command: "echo made" }] }], Notification: [{ hooks: [{ type: "command", command: "true" }] }] } }));
  await gw({ record: "1", marks: "MARK_OLD|MARK_NEW|MARK_SKILL|MARK_BODY one|MARK_BODY two|MARK_BODY three|MARK_AGENT|MARK_PROMPT" });
  const mains = async () => (await gwRequests()).filter((r) => r.kind === "main"), last = async () => (await mains()).at(-1);
  const idle = () => ui.waitFor(`!document.querySelector('${id("workbench-composer-stop")}')`, { timeout: 60000 });
  const say = async (text) => { const n = (await mains()).length; await send(ui, text); for (let i = 0; i < 150 && (await mains()).length === n; i++) await ui.sleep(200); await ui.sleep(700); await idle(); return last(); };
  const typed = async (text) => { await ui.click(INPUT); await ui.press("A", { modifiers: ["control"] }); await ui.press("Backspace"); if (text) await ui.type(text); await ui.sleep(600); };
  const slash = async (text) => { await typed(text); const menu = await ui.js(`document.querySelector('${MENU}')?.innerText ?? ""`); await ui.press("Escape"); await typed(""); return menu; };
  const tab = async (label) => {
    await ui.js(`(() => { for (const e of document.querySelectorAll('[data-sk]')) e.removeAttribute("data-sk"); [...document.querySelectorAll('${id("settings-pane-wb-plugins")} [role="tab"]')].find((e) => ${label}.test(e.innerText.trim())).setAttribute("data-sk", ""); })()`);
    await ui.click("[data-sk]");
    await ui.sleep(700);
  };
  const settings = async (label) => {
    await ui.click(id("sidebar-account-btn"));
    await ui.sleep(900);
    await ui.click(id("account-menu-settings"));
    await ui.click(id("settings-tab-wb-plugins"));
    await tab(label);
  };
  const closeSettings = async () => { await ui.press("Escape"); await ui.sleep(700); };
  const fill = async (field, text) => { await ui.click(id(`wb-library-${field}`)); await ui.press("A", { modifiers: ["control"] }); await ui.press("Backspace"); await ui.type(text); };
  const row = (name) => `[data-library-item="${name}"]`;
  const draftIn = async (folder) => {
    if (await ui.js(seen(id("shell-mode-code")))) await ui.click(id("shell-mode-code"));
    ui.pickFolder(folder);
    await ui.click(id("workbench-draft-folder"));
    await ui.click(id("workbench-draft-choose-folder"));
    await ui.sleep(800);
  };
  const sessions = async () => { const list = (await ui.api("/api/v1/workbench/sessions")).body?.data; return Array.isArray(list) ? list : list?.sessions ?? list?.items ?? []; };
  const SKILLS = "/^(技能|Skills)$/", AGENTS = "/^(代理|Agents)$/", HOOKS = "/^(钩子|Hooks)$/";

  await loginFromWelcome(ui, "A");
  await skipTour(ui);

  // A personal skill.
  await settings(SKILLS);
  await ui.waitFor(seen(id("wb-library-skill")), { timeout: 10000 });
  await shot("sk-1-empty.png");
  await ui.click(id("wb-library-new"));
  await ui.waitFor(seen(id("wb-library-form")), { timeout: 5000 });
  await fill("name", "Tidy Notes");
  ui.check("a name with capitals and spaces is refused at once", await ui.js(`document.querySelector('${id("wb-library-save")}').disabled && /小写字母|lowercase/i.test(document.querySelector('${id("wb-library-form")}').innerText)`));
  await fill("name", "tidy-notes");
  await fill("description", "MARK_SKILL: puts notes in order");
  await fill("body", "MARK_BODY $ARGUMENTS");
  await shot("sk-2-editor.png");
  await ui.click(id("wb-library-save"));
  await ui.waitFor(seen(row("tidy-notes")), { timeout: 10000 });
  ui.check("the new skill is listed as a personal one", await ui.js(`!!document.querySelector('[data-library-group="personal"] ${row("tidy-notes")}')`));
  await shot("sk-3-list.png");
  await ui.click(id("wb-library-new"));
  await ui.waitFor(seen(id("wb-library-form")), { timeout: 5000 });
  await fill("name", "tidy-notes");
  await fill("description", "x");
  await fill("body", "x");
  await ui.click(id("wb-library-save"));
  await ui.waitFor(seen(id("wb-library-problem")), { timeout: 5000 });
  ui.check("a second one of that name is refused with a reason", /同名|already/.test(await ui.js(`document.querySelector('${id("wb-library-problem")}').innerText`)));
  await ui.press("Escape");
  await ui.click(id("confirm-dialog-confirm")); // what was typed is not saved: discard it
  await ui.sleep(500);

  // A sub-agent.
  await tab(AGENTS);
  await ui.waitFor(seen(id("wb-library-agent")), { timeout: 10000 });
  await ui.click(id("wb-library-new"));
  await ui.waitFor(seen(id("wb-library-form")), { timeout: 5000 });
  await fill("name", "fact-finder");
  await fill("description", "MARK_AGENT looks things up");
  await fill("body", "MARK_PROMPT You look things up.");
  await fill("tools", "Read, Grep");
  await shot("sk-4-agent-editor.png");
  await ui.click(id("wb-library-save"));
  await ui.waitFor(seen(row("fact-finder")), { timeout: 10000 });
  await shot("sk-5-agents.png");
  await closeSettings();

  // Workflows off: the sub-agent still works, by its name.
  await ui.api("/api/v1/workbench/commands", { method: "POST", body: JSON.stringify({ v: 1, clientId: "sk", clientKind: "desktop", commandId: "5b0f6e1c-0000-4000-8000-000000000001", type: "settings.set", scope: "account", key: "workflows.dynamic", value: false }) });
  await draftIn(cwd);
  ui.check("the new skill is in the / menu before the first message", (await slash("/tidy")).includes("tidy-notes"));
  await typed("@fact");
  await ui.sleep(600);
  const mention = await ui.js(`[...document.querySelectorAll('[role="option"], [data-mention-kind]')].map((e) => e.innerText).join("\\n")`);
  ui.check("the new agent is offered after @", mention.includes("fact-finder"), mention);
  await shot("sk-6-mention.png");
  // Chosen from the menu it would run the whole session (ag-session-agent.cjs); written out it is asked in the message.
  await ui.press("Escape");
  await typed("@agent-fact-finder ");
  await ui.sleep(300);
  const before = await ui.js(`(document.querySelector('${INPUT}').value ?? document.querySelector('${INPUT}').innerText)`);
  await gw({ messages: `play ${JSON.stringify({ main: [{ tool: { name: "Agent", input: { subagent_type: "fact-finder", description: "look", prompt: "SUBAGENT find it" } } }, { text: "MAIN-DONE" }], agent: [{ text: "AGENT-DONE" }] })}` });
  await ui.type("find it");
  await ui.press("Enter");
  await ui.waitFor(`document.body.innerText.includes("MAIN-DONE")`, { timeout: 90000, every: 300 });
  let all = await mains();
  ui.check("the mention names the agent in the message", /fact-finder/.test(before) && all.some((r) => /fact-finder/.test(r.userText ?? "")), { before, texts: all.map((r) => r.userText) });
  ui.check("the sub-agent ran with its own system prompt, workflows off", all.some((r) => r.marks.includes("MARK_PROMPT")), all.map((r) => r.marks));
  ui.check("skill, agent and CLAUDE.md reach the model", ["MARK_SKILL", "MARK_AGENT", "MARK_OLD"].every((m) => all[0].marks.includes(m)), all[0].marks);
  await gw({ messages: "ok" });
  await idle();
  const sessionId = (await sessions())[0].id;
  const engineStarts = async () => (await ui.api(`/api/v1/workbench/sessions/${sessionId}/events?limit=2000`)).body.data.events.filter((e) => e.kind === "engine.exited").length;
  let r = await say("/tidy-notes one");
  ui.check("the skill runs by its name", r.marks.includes("MARK_BODY one"), r);

  const menu = await slash("/docx");
  ui.check("the / menu describes a shipped skill in the language of the app", /docx/.test(menu) && /Word 文档/.test(menu) && !/Use this skill/.test(menu), menu);

  // Off and on again while the session's engine keeps running.
  const exits = await engineStarts();
  await settings(SKILLS);
  await ui.waitFor(seen('[data-library-group="builtin"]'), { timeout: 15000 });
  await shot("sk-19-closed-group.png");
  await ui.js(`document.querySelector('${id("wb-library-builtin")}').scrollIntoView({ block: "center" })`);
  await ui.sleep(300);
  await ui.click(id("wb-library-builtin"));
  await ui.waitFor(seen('[data-library-group="builtin"] [data-library-item]'), { timeout: 5000 });
  const builtin = await ui.js(`document.querySelector('[data-library-group="builtin"]').innerText`);
  ui.check("skills that come with Claude Code are listed, without those that do not work here", /\/simplify/.test(builtin) && !/\/loop\b|\/design/.test(builtin), builtin);
  const bundled = await ui.js(`document.querySelector('[data-library-group="bundled"]')?.innerText ?? ""`);
  ui.check("the five document skills that come with the app are listed", ["/docx", "/pdf", "/pptx", "/xlsx", "/skill-creator"].every((n) => bundled.includes(n)) && /Word/.test(bundled) && !/desc\./.test(bundled), bundled);
  await ui.js(`document.querySelector('[data-library-group="bundled"]').scrollIntoView({ block: "center" })`);
  await shot("sk-20-bundled.png");
  const choose = async (name, value) => {
    await ui.click(`${row(name)} ${id("wb-library-visibility")}`);
    await ui.sleep(500);
    if (value === 4) {
      const options = await ui.js(`[...document.querySelectorAll('${id("wb-library-visibility-menu")} [role="option"]')].map((e) => e.innerText.split("\\n").filter(Boolean).length)`);
      ui.check("every choice says what it does", options.length === 4 && options.every((n) => n === 2), options);
      const cut = await ui.js(`[...document.querySelectorAll(".wb-select-item-description")].filter((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right > e.getBoundingClientRect().right + 1 || e.getBoundingClientRect().right > e.closest(".wb-select-popup").getBoundingClientRect().right; }).map((e) => e.innerText)`);
      ui.check("and none of that is cut off", !cut.length, cut);
      await shot("sk-7-visibility.png");
    }
    await ui.js(`document.querySelectorAll('${id("wb-library-visibility-menu")} [role="option"]')[${value - 1}].setAttribute("data-sk-opt", "")`);
    await ui.click("[data-sk-opt]");
    await ui.sleep(1800);
  };
  await choose("tidy-notes", 4);
  ui.check("it is stored as off", /关闭|Off/.test(await ui.js(`document.querySelector('${row("tidy-notes")} ${id("wb-library-visibility")}').innerText`)));
  await shot("sk-8-off.png");
  await closeSettings();
  ui.check("the running session's / menu no longer has it", !(await slash("/tidy")).includes("tidy-notes"));
  await send(ui, "/tidy-notes two");
  await ui.sleep(3500);
  ui.check("and its text is not sent any more", !(await mains()).some((x) => x.marks.includes("MARK_BODY two")));
  const page = await ui.js("document.body.innerText");
  ui.check("the reply says in the interface's language that the skill is off", /技能“tidy-notes”已关闭/.test(page) && !/skillOverrides/.test(page), page.slice(-600));
  await shot("sk-9-off-reply.png");
  await ui.click(id("workbench-open-skills"));
  ui.check("its button opens the skills of the settings", await ui.waitFor(seen(row("tidy-notes")), { timeout: 8000 }).then(() => true, () => false));
  await closeSettings();
  await settings(SKILLS);
  await choose("tidy-notes", 1);
  await closeSettings();
  await idle();
  r = await say("/tidy-notes three");
  ui.check("switched on again it runs", r.marks.includes("MARK_BODY three"), r);
  ui.check("the engine was not restarted for it", (await engineStarts()) === exits, { exits, now: await engineStarts() });

  // Instruction files: listed in the details, opened in the files panel, a change reaches the model.
  await typed("/memory");
  await ui.press("Enter");
  await ui.waitFor(`!!document.querySelector('[role="dialog"] [data-memory-file="CLAUDE.md"]')`, { timeout: 15000 });
  await shot("sk-9-memory.png");
  await ui.press("Escape");
  await ui.sleep(600);
  const details = async () => {
    if (!(await ui.js(seen('[data-detail-toggle="instructions"]')))) {
      await ui.js(`[...document.querySelectorAll('button')].find((e) => /^(显示详情|Show details)$/.test(e.getAttribute("aria-label") ?? ""))?.setAttribute("data-sk-details", "")`);
      await ui.click("[data-sk-details]");
      await ui.sleep(700);
    }
    if ((await ui.js(`document.querySelector('[data-detail-toggle="instructions"]').getAttribute("aria-expanded")`)) === "false") await ui.click('[data-detail-toggle="instructions"]');
    await ui.sleep(500);
  };
  await details();
  await shot("sk-10-rail.png");
  await ui.click('[data-detail-toggle="memory"]');
  ui.check("记忆 in the details opens the memory of the project", await ui.waitFor(`!!document.querySelector('[role="dialog"] [data-memory-file="CLAUDE.md"]')`, { timeout: 8000 }).then(() => true, () => false));
  await ui.press("Escape");
  await ui.sleep(600);
  ui.check("no /init offer where there is a CLAUDE.md", !(await ui.js(seen(id("wb-memory-init")))));
  await ui.click('[data-detail-instructions] [data-memory-file="CLAUDE.md"]');
  await ui.waitFor(`[...document.querySelectorAll('.cm-content')].some((e) => e.innerText.includes("MARK_OLD"))`, { timeout: 15000 });
  await ui.sleep(500);
  await ui.click(".cm-content");
  await ui.press("End", { modifiers: ["control"] });
  await ui.type("MARK_NEW");
  await ui.press("S", { modifiers: ["control"] });
  for (let i = 0; i < 40 && !/MARK_NEW/.test(fs.readFileSync(path.join(cwd, "CLAUDE.md"), "utf8")); i++) await ui.sleep(250);
  await shot("sk-11-editor.png");
  ui.check("the change is saved in the file", /MARK_OLD[\s\S]*MARK_NEW/.test(fs.readFileSync(path.join(cwd, "CLAUDE.md"), "utf8")));
  r = await say("after the change");
  ui.check("the next message has the new text", r.marks.includes("MARK_NEW"), r);

  // Create with Claude: a new session with a prepared request.
  await settings(SKILLS);
  await ui.click(id("wb-library-with-claude"));
  await ui.waitFor(`/SKILL\\.md/.test(document.querySelector('${INPUT}')?.value ?? document.querySelector('${INPUT}')?.innerText ?? "")`, { timeout: 10000 });
  await ui.sleep(800);
  const folder = await ui.js(`(document.querySelector('${id("workbench-draft-folder")}').value || document.querySelector('${id("workbench-draft-folder")}').innerText)`);
  ui.check("the settings closed and the project is chosen", !(await ui.js(seen(id("settings-pane-wb-plugins")))) && /garden/.test(folder), folder);
  await shot("sk-12-with-claude.png");
  await typed("");

  // A folder without instructions: /init from the details.
  await draftIn(bare);
  await say("hello there");
  await ui.waitFor(`/hello there/.test(document.querySelector('.wb-session')?.innerText ?? "")`, { timeout: 15000 });
  await details();
  await ui.waitFor(seen(id("wb-memory-init")), { timeout: 10000 });
  await shot("sk-13-init.png");
  const n = (await mains()).length;
  await ui.click(id("wb-memory-init"));
  for (let i = 0; i < 100 && (await mains()).length === n; i++) await ui.sleep(200);
  ui.check("the button sends /init", (await mains()).length > n && /CLAUDE\.md/.test((await last()).userText ?? ""), (await last()).userText);
  await idle();

  // Hooks that do not run, from the user's own (scratch) Claude folder.
  const scan = (await ui.api("/api/v1/workbench/skills/scan", { method: "POST", body: JSON.stringify({ home: true }) })).body.data.scan;
  const imported = await ui.api("/api/v1/workbench/commands", { method: "POST", body: JSON.stringify({ v: 1, clientId: "sk", clientKind: "desktop", commandId: "5b0f6e1c-0000-4000-8000-000000000002", type: "skill.import", request: { home: true, scope: "user", confirmedHookIds: scan.hooks.map((h) => h.id) } }) });
  ui.check("the import took the command hooks", imported.body?.ok === true, imported.body);
  await settings(HOOKS);
  await ui.waitFor(seen(id("wb-hooks-skipped")), { timeout: 10000 });
  const text = (sel) => ui.js(`[...document.querySelectorAll('${id(sel)}')].map((e) => e.innerText.replace(/\\s+/g, " "))`);
  const skipped = await text("wb-hooks-skipped"), active = await text("wb-hooks-row");
  ui.check("hooks of other types and events are named with the reason", skipped.length === 2 && skipped.some((t) => /WorktreeCreate/.test(t) && /工作树由工作台|worktrees itself/.test(t)) && skipped.some((t) => /Stop/.test(t) && /MCP/.test(t)), skipped);
  ui.check("those that run are not among them", active.length === 2 && active.some((t) => /Notification/.test(t)) && active.some((t) => /Stop/.test(t) && /127\.0\.0\.1/.test(t)), active);
  await shot("sk-14-hooks.png");

  // A skill in the project's folder: written there, used only after the folder is trusted.
  await tab(SKILLS);
  await ui.click(id("wb-library-new"));
  await ui.waitFor(seen(id("wb-library-form")), { timeout: 5000 });
  await ui.click(id("wb-library-scope"));
  await ui.sleep(400);
  await ui.js(`[...document.querySelectorAll('[role="option"]')].find((e) => /项目|Project/.test(e.innerText)).setAttribute("data-sk-scope", "")`);
  await ui.click("[data-sk-scope]");
  await ui.sleep(300);
  await fill("name", "water-plants");
  await fill("description", "Waters the plants: when it is dry");
  await fill("body", "Water them.");
  await shot("sk-16-project-editor.png");
  await ui.click(id("wb-library-save"));
  await ui.waitFor(seen(`[data-library-group="project"] ${row("water-plants")}`), { timeout: 10000 });
  const file = path.join(bare, ".claude", "skills", "water-plants", "SKILL.md");
  ui.check("the project's skill is a file in its folder", fs.existsSync(file) && /name: water-plants/.test(fs.readFileSync(file, "utf8")) && /Water them\./.test(fs.readFileSync(file, "utf8")));
  ui.check("the page says that the folder is not trusted yet", /信任|trust/i.test(await ui.js(`document.querySelector('[data-library-group="project"]').innerText`)));
  await shot("sk-17-project.png");
  await closeSettings();
  ui.check("not in the / menu before that", !(await slash("/water")).includes("water-plants"));
  await shot("sk-18-trust.png");
  // One line in a session, until it is read.
  if (await ui.js(seen(id("workbench-folder-trust-review")))) await ui.click(id("workbench-folder-trust-review"));
  await ui.click(id("workbench-folder-trust-accept"));
  await ui.sleep(1500);
  ui.check("in the / menu after the folder is trusted", (await slash("/water")).includes("water-plants"));
  await settings(SKILLS);

  // Delete.
  await tab(AGENTS);
  await ui.click(`${row("fact-finder")} ${id("wb-library-remove")}`);
  await ui.sleep(600);
  await shot("sk-15-delete.png");
  await ui.js(`[...document.querySelectorAll('[role="dialog"] button, [role="alertdialog"] button')].filter((e) => e.getClientRects().length && /^(删除|Delete)$/.test(e.innerText.trim())).at(-1).setAttribute("data-sk-del", "")`);
  await ui.click("[data-sk-del]");
  await ui.waitFor(`!document.querySelector('${row("fact-finder")}')`, { timeout: 10000 });
  ui.check("the agent is gone", true);
  ui.check("no raw text key on the screen", !/wbLibrary\.|wbMemoryFiles\.|workbench\.ext\./.test(await ui.js("document.body.innerText")));
};
