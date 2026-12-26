// Limits of a session and how they are told. Phase 1: a folder outside the project joins the session from the card of a
// read, a refused write offers to add its folder, the command check speaks the language of the interface, a long folder
// name on the start page, auto-verify in the running session, and the first close to the tray. Phase 2 (profile
// changed by seed-limits.mjs): recalled memories, and an SSH session with its own permission modes.
const fs = require("node:fs");
const path = require("node:path");
const { goTo, loginFromWelcome, seen, skipTour } = require("./lib.cjs");
const { PREVIEW, command, projectSession } = require("./project.cjs");

module.exports = async (ui) => {
  const { T, CARD, CARD_EL, ask, cardText, idle, shot, text, told, until } = require("./permissions-lib.cjs")(ui);
  const base = path.join(process.env.FLUXGATE_STUDIO_USER_DATA, "projects"), sibling = path.join(base, "shared-docs"), target = path.join(base, "exports");
  const sessions = async () => (await ui.api("/api/v1/workbench/sessions")).body.data;
  const modes = async (where = "") => {
    await ui.click(`${where}${T("workbench-permission-mode-trigger")}`);
    await ui.waitFor(seen(T("workbench-permission-mode-default")), { timeout: 5000 });
    await ui.sleep(500);
    return ui.js(`[...document.querySelectorAll('[data-testid^="workbench-permission-mode-"]')].filter((e) => /-(auto|default|acceptEdits|plan|bypassPermissions)$/.test(e.dataset.testid) && (e.getAttribute("aria-disabled") !== "true" && !e.hasAttribute("data-disabled"))).map((e) => e.dataset.testid.split("-").pop())`);
  };

  if (process.env.FLUXGATE_UI_PHASE === "2") {
    await ui.waitFor(seen('[data-testid^="workbench-session-"]'), { timeout: 40000 });
    const list = await sessions(), local = list.find((s) => s.title === "Order cards"), ssh = list.find((s) => s.title === "Remote work");
    await command(ui, "project.memory.write", { projectId: local.projectId, name: "build.md", text: "Build with pnpm build, never npm." }).catch(async () => {
      const { randomUUID } = require("node:crypto");
      const r = await ui.api("/api/v1/workbench/lead/commands", { method: "POST", body: JSON.stringify({ v: 1, clientId: "ui-scenario", clientKind: "desktop", commandId: randomUUID(), type: "project.memory.write", projectId: local.projectId, name: "build.md", text: "Build with pnpm build, never npm." }) });
      if (!r.body?.ok) throw new Error(`memory: ${JSON.stringify(r.body)}`);
    });
    // EO-26: the row opens to the memories, each to its text.
    await goTo(ui, `/workbench/${local.id}`);
    await skipTour(ui);
    ui.check("recalled memories are one line", await until(seen(T("workbench-memory-recall")), 15000) && /用到了 3 条记忆/.test(await text(T("workbench-memory-recall"))), await text(T("workbench-memory-recall")));
    await ui.click(T("workbench-memory-recall-toggle"));
    await ui.waitFor(`document.querySelectorAll('${T("workbench-memory-recall-file")}').length === 3`, { timeout: 5000 });
    const names = await ui.js(`[...document.querySelectorAll('${T("workbench-memory-recall-file")}')].map((e) => e.innerText)`);
    ui.check("it opens to their names", names.join() === "build.md,gone.md,记忆摘要", names);
    const open = async (n) => {
      const li = `${T("workbench-memory-recall")} li:nth-child(${n})`, scroll = () => ui.js(`document.querySelector('${li}').scrollIntoView({ block: "center" })`);
      await scroll(), await ui.sleep(300), await ui.click(`${li} button`), await ui.sleep(900), await scroll(), await ui.sleep(300);
      return text(T("workbench-memory-recall-text")); };
    const first = await open(1);
    await shot("lm-memory.png");
    ui.check("a file shows its text", first === "Build with pnpm build, never npm.", first);
    ui.check("a deleted one says so", /打不开/.test(await open(2)));
    ui.check("a summary shows its words", /prefers short answers/.test(await open(3)));

    // perm-33: the menu of an SSH session offers what such a session takes, a local one more.
    const here = await modes();
    await ui.press("Escape");
    await goTo(ui, `/workbench/${ssh.id}`);
    await ui.sleep(2500);
    const there = await modes();
    await shot("lm-ssh-modes.png");
    ui.check("an SSH session offers only its own modes", there.join() === "default,acceptEdits,plan", { here, there });
    ui.check("a local session still offers the way to skip the prompts", here.join() === "default,acceptEdits,plan,bypassPermissions", here);
    await ui.press("Escape");
    const info = (await ui.api("/api/v1/workbench/info")).body.data.runnerModes;
    ui.check("the modes come by kind of session", info.ssh.length === 3 && info.wsl.length === 3 && info["local-claude"].length === 5, info);

    // Leftover: the search does not find what was cleared.
    const find = async (word) => {
      await ui.press("K", { modifiers: ["control"] });
      await ui.waitFor(seen(T("workbench-search-palette")), { timeout: 5000 });
      await ui.type(word);
      await ui.sleep(1500);
      const found = await text(T("workbench-search-palette"));
      await shot(`lm-search-${word.replace(" ", "-")}.png`);
      await ui.press("Escape");
      await ui.press("Escape");
      await ui.sleep(400);
      return found;
    };
    const said = await find("list them");
    ui.check("the search finds a message of the conversation", /Order cards/.test(said), said);
    await goTo(ui, `/workbench/${local.id}`);
    await ui.sleep(1500);
    await ui.click(T("workbench-composer-input"));
    await ui.type("/clear");
    await ui.sleep(600);
    await ui.press("Enter");
    await ui.waitFor(seen('[data-testid="workbench-conversation-reset"][data-action="clear"]'), { timeout: 20000 });
    await ui.sleep(800);
    ui.check("nothing of the conversation is left, refused tools included", !/已拒绝|preview_list|查看开发服务器/.test(await text(T("workbench-transcript"))), await text(T("workbench-transcript")));
    const cleared = await find("list them");
    ui.check("cleared, it is not found any more", !/Order cards/.test(cleared), cleared);
    return;
  }

  await loginFromWelcome(ui, "A");
  await skipTour(ui);
  const name = "customer-portal-frontend-2026";
  for (const dir of [sibling, target, path.join(base, name)]) fs.mkdirSync(dir, { recursive: true });
  for (const n of ["a", "b", "c"]) fs.writeFileSync(path.join(sibling, `${n}.txt`), `CONTENT_${n}`);

  // Leftover: the folder field shows a longer name in full.
  if (await ui.js(seen('[data-testid="shell-mode-code"]'))) await ui.click('[data-testid="shell-mode-code"]');
  await ui.sleep(500);
  await shot("lm-folder-none.png");
  ui.pickFolder(path.join(base, name));
  await ui.click(T("workbench-draft-folder"));
  await ui.click(T("workbench-draft-choose-folder"));
  await ui.sleep(1500);
  const field = await ui.js(`(() => { const e = document.querySelector('.wb-draft__folder-wrap input'); return { value: e.value, whole: e.scrollWidth <= e.clientWidth, width: e.clientWidth }; })()`);
  await shot("lm-folder-field.png");
  ui.check("the folder field shows the whole name", field.value === name && field.whole, field);
  // A WSL session takes fewer permission modes: the choice on the start page follows.
  await ui.click(T("workbench-draft-runner"));
  await ui.sleep(400);
  const wsl = await ui.js(`[...document.querySelectorAll('[data-testid="workbench-draft-runner-menu"] [role="option"]')].findIndex((e) => /WSL/.test(e.innerText)) + 1`);
  if (wsl) {
    await ui.js(`[...document.querySelectorAll('[data-testid="workbench-draft-runner-menu"] [role="option"]')][${wsl - 1}].setAttribute("data-scenario", "wsl")`);
    await ui.click('[data-scenario="wsl"]');
    await ui.sleep(600);
    const wslModes = await modes();
    await shot("lm-wsl-modes.png");
    ui.check("a new WSL session offers only its own modes", wslModes.join() === "default,acceptEdits,plan", wslModes);
    await ui.press("Escape");
  } else ui.check("the start page offers WSL", false);

  const { projectId, sessionId } = await projectSession(ui, path.join(base, "shop"), { "README.md": "shop" }, "default");
  await command(ui, "session.create", { projectId, title: "Remote work", worktree: { mode: "project_dir" } });
  const folders = async () => (await sessions()).find((s) => s.id === sessionId).additionalDirectories.filter((f) => f.startsWith(base)); // without the project's memory and library

  // perm-26: the card of a read outside offers its folder.
  await ask("read it", [["Read", { file_path: path.join(sibling, "a.txt") }], ["Read", { file_path: path.join(sibling, "b.txt") }]]);
  await until(CARD);
  await skipTour(ui);
  await ui.sleep(600);
  await shot("lm-read-card.png");
  const card = await cardText();
  ui.check("the card of a read outside offers the folder", await ui.js(seen(T("workbench-approval-allow-folder"))), card);
  ui.check("its reason is in the language of the interface", /读取工作区外的内容/.test(card) && !/Needs a separate|outside the workspace/i.test(card), card);
  await ui.click(T("workbench-approval-allow-folder"));
  await ui.waitFor(seen(T("workbench-approval-folder")), { timeout: 5000 });
  await ui.sleep(400);
  await shot("lm-folder-confirm.png");
  ui.check("the question names the folder", (await text(T("workbench-approval-folder"))).trim() === sibling, await text(T("workbench-approval-folder")));
  await ui.click(T("workbench-approval-confirm-accept"));
  ui.check("the file is read", await told("CONTENT_a", 20000));
  ui.check("the next file of the folder is read without a card", await told("CONTENT_b", 20000) && !(await ui.js(CARD)));
  ui.check("the folder is part of the session", (await folders()).join() === sibling, await folders());
  await idle();

  // perm-26: a write outside is refused; its folder can be added and the write asked for again.
  const file = path.join(target, "orders.csv");
  await ask("export it", [["Write", { file_path: file, content: "id" }]]);
  ui.check("a refused write says so and offers the folder", await until(seen(T("workbench-outside-write")), 30000));
  await idle();
  await shot("lm-write-refused.png");
  ui.check("nothing was written", !fs.existsSync(file));
  ui.pickFolder(target);
  await ui.click(`${T("workbench-outside-write")} button`);
  ui.check("the notice goes once the folder is there", await until(`!document.querySelector('${T("workbench-outside-write")}')`, 10000));
  ui.check("both folders are part of the session", (await folders()).join() === [sibling, target].join(), await folders());
  await ask("again", [["Write", { file_path: file, content: "id" }]]);
  await until(CARD);
  await ui.click(T("workbench-approval-allow-once"));
  for (let i = 0; i < 40 && !fs.existsSync(file); i++) await ui.sleep(250);
  ui.check("the write now asks like any other and works", fs.existsSync(file));
  await idle();

  // Leftover: the reason of the command check.
  await ask("clean up", [["PowerShell", { command: "Remove-Item -Recurse -Force dist; git reset --hard", description: "clean" }]]);
  await until(CARD);
  await ui.sleep(500);
  await shot("lm-guard-reason.png");
  const reason = await text(T("workbench-approval-reason"));
  ui.check("the command check gives its reasons in Chinese", /递归删除文件夹/.test(reason) && /git reset --hard 会丢弃改动/.test(reason) && !/[A-Z][a-z]+ [a-z]+ [a-z]+/.test(reason), reason);
  await ui.click(T("workbench-approval-deny"));
  await idle();

  // panes/auto-verify: the switch counts for the running engine.
  await ask("list the servers", [[`${PREVIEW}preview_list`, {}]]);
  if (await until(CARD, 4000)) await ui.click(T("workbench-approval-allow-once"));
  ui.check("the model hears that auto-verify is on", await told("Auto-verify is on for this project", 20000));
  await idle();
  const off = await ui.api("/api/v1/workbench/preview-servers/auto-verify", { method: "POST", body: JSON.stringify({ sessionId, enabled: false }) });
  await ask("list them again", [[`${PREVIEW}preview_list`, {}]]);
  if (await until(CARD, 4000)) await ui.click(T("workbench-approval-allow-once"));
  ui.check("switched off, the next call says so in the same session", await told("Auto-verify is off for this project", 20000), off.body);
  await idle();

  // win-01: the first close says that the app goes on in the tray; the icon brings the window back.
  const win = ui.windows().find((w) => /127\.0\.0\.1/.test(w.webContents.getURL()));
  ui.pick.notifications = true;
  const hints = () => ui.notifications.filter((n) => /仍在运行/.test(n.title));
  const before = ui.shellUi.filter((s) => s === "tray").length;
  win.close();
  await ui.sleep(800);
  ui.check("closing the window tells once that the app still runs", hints().length === 1 && /托盘/.test(hints()[0].body), ui.notifications);
  ui.check("there is an icon to come back with", ui.trays.length === before + 1 && ui.trays.at(-1).menu.items[0].label === "打开", ui.trays.length);
  const shown = () => ui.shellUi.filter((s) => s === "window.show").length, count = shown();
  ui.trays.at(-1).menu.items[0].click();
  await ui.sleep(500);
  ui.check("Open in its menu brings the window back", shown() === count + 1, shown());
  win.close();
  await ui.sleep(800);
  ui.check("the second close says nothing", hints().length === 1, ui.notifications);
  ui.trays.at(-1).handlers.click[0]();
  await ui.sleep(300);
  ui.check("a click on the icon brings it back too", shown() === count + 2, shown());
};
