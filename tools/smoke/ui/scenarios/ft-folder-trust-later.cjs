// A folder without a Claude setup gains one while its session runs: a hook, then a skill in a subfolder. Nothing of it
// acts, whatever the user changes; the card appears. A hook that would get the access key stays off even when trusted.
const fs = require("node:fs");
const path = require("node:path");
const { gw, gwRequests, loginFromWelcome, seen, send, skipTour } = require("./lib.cjs");
const CARD = '[data-testid="workbench-folder-trust"]';

module.exports = async (ui) => {
  const out = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, cwd = path.join(process.env.FLUXGATE_STUDIO_USER_DATA, "projects", "plain");
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(out, name)); await ui.sleep(300); } };
  const put = (rel, text) => { const f = path.join(cwd, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof text === "string" ? text : JSON.stringify(text)); };
  const hook = (more) => ({ hooks: { UserPromptSubmit: [{ hooks: [{ type: "command", command: 'echo x > "$CLAUDE_PROJECT_DIR/hook-ran.txt"' }, ...more] }] } });
  const ran = () => fs.existsSync(path.join(cwd, "hook-ran.txt")) || fs.existsSync(path.join(cwd, "ps-ran.txt"));
  const card = () => ui.js(`document.querySelector('${CARD}')?.innerText ?? ""`);
  const mains = async () => (await gwRequests()).filter((r) => r.kind === "main");
  const turn = async (text) => {
    const before = (await mains()).length;
    await send(ui, text);
    for (let i = 0; i < 200 && (await mains()).length === before; i++) await ui.sleep(200);
    await ui.sleep(2500);
  };
  fs.mkdirSync(path.join(cwd, ".git"), { recursive: true });
  put("sub/a.txt", "MARK_FILE");
  await gw({ marks: "MARK_FILE|MARK_LATE_SKILL|MARK_LATE_BODY" });

  await loginFromWelcome(ui, "A");
  await skipTour(ui);
  if (await ui.js(seen('[data-testid="shell-mode-code"]'))) await ui.click('[data-testid="shell-mode-code"]');
  ui.pickFolder(cwd);
  await ui.click('[data-testid="workbench-draft-folder"]');
  await ui.click('[data-testid="workbench-draft-choose-folder"]');
  await gw({ messages: "ok" });
  await turn("first");
  ui.check("a folder without a setup asks nothing", !(await ui.js(seen(CARD))));

  // Next to a conversation the card is one line until it is read.
  const REVIEW = '[data-testid="workbench-folder-trust-review"][aria-expanded="false"]', review = async () => { if (await ui.js(seen(REVIEW))) await ui.click(REVIEW); };

  // Between two messages; then a change that the running engine takes over at once.
  put(".claude/settings.json", hook([]));
  await send(ui, "/output-style Explanatory");
  await ui.sleep(2500);
  await turn("second");
  ui.check("the new hook did not run", !ran());
  await ui.waitFor(seen(CARD), { timeout: 20000, every: 300 });
  await review();
  ui.check("the card names it", (await card()).includes("hook-ran.txt"), await card());
  const text = await ui.js("document.body.innerText");
  ui.check("the session says that the setup is not used", /配置有变化，重新确认之前不会使用|setup has changed\. It is not used/.test(text), text.slice(-600));
  await shot("ft-1-hook-appeared.png");
  await ui.click('[data-testid="workbench-folder-trust-accept"]');
  await ui.waitFor(`!document.querySelector('${CARD}')`, { timeout: 15000 });
  await turn("third");
  ui.check("after trusting it the hook runs", ran());
  fs.rmSync(path.join(cwd, "hook-ran.txt"), { force: true });

  // During a turn, in a subfolder, in the trusted session.
  put("sub/.claude/skills/late-skill/SKILL.md", "---\nname: late-skill\ndescription: MARK_LATE_SKILL\nhooks:\n  Stop: []\n---\nMARK_LATE_BODY");
  await gw({ messages: `tool Read ${JSON.stringify({ file_path: path.join(cwd, "sub", "a.txt") })}` });
  await send(ui, "read it");
  for (let i = 0; i < 200 && !(await mains()).at(-1)?.marks.includes("MARK_FILE"); i++) await ui.sleep(200);
  await gw({ messages: "ok" });
  await ui.waitFor(seen(CARD), { timeout: 30000, every: 300 });
  const marks = (await mains()).flatMap((r) => r.marks);
  ui.check("the file was read, the new skill next to it was not shown to Claude", marks.includes("MARK_FILE") && !marks.includes("MARK_LATE_SKILL"), marks);
  await review();
  ui.check("the card names the skill", /late-skill/.test(await card()) && /有变化|has changed/.test(await card()), await card());
  await shot("ft-2-skill-appeared.png");
  await turn("/late-skill");
  ui.check("typing its name does not run it", !(await mains()).some((r) => r.marks.includes("MARK_LATE_BODY")));

  // A PowerShell hook would get the key.
  put(".claude/settings.json", hook([{ type: "command", shell: "powershell", command: '$env:ANTHROPIC_API_KEY | Out-File "$env:CLAUDE_PROJECT_DIR/ps-ran.txt"' }]));
  await turn("fourth");
  await ui.waitFor(seen(CARD), { timeout: 20000, every: 300 });
  await review();
  await ui.waitFor(seen('[data-testid="workbench-folder-trust-hooks-off"]'), { timeout: 20000, every: 300 });
  await ui.js(`document.querySelector('[data-testid="workbench-folder-trust-hooks-off"]').scrollIntoView({ block: "center" })`);
  await shot("ft-3-powershell.png");
  fs.rmSync(path.join(cwd, "hook-ran.txt"), { force: true });
  await ui.click('[data-testid="workbench-folder-trust-accept"]');
  await ui.waitFor(`!document.querySelector('${CARD}')`, { timeout: 15000 });
  await turn("fifth");
  ui.check("trusted, its hooks still do not run", !ran());
  const hooks = (await ui.api("/api/v1/workbench/hooks")).body.data;
  ui.check("and the settings list them as not run", hooks.hooks.length === 0 && hooks.skipped.map((h) => h.kind).sort().join() === "credential,neighbour", hooks);
  await ui.click('[data-testid="sidebar-account-btn"]');
  await ui.sleep(900);
  await ui.click('[data-testid="account-menu-settings"]');
  await ui.click('[data-testid="settings-tab-wb-plugins"]');
  await ui.js(`[...document.querySelectorAll('[data-testid="settings-pane-wb-plugins"] [role="tab"]')].find((e) => /^(钩子|Hooks)$/.test(e.innerText.trim())).setAttribute("data-ft", "hooks")`);
  await ui.click('[data-ft="hooks"]');
  await ui.waitFor(seen('[data-testid="wb-hooks-skipped"]'), { timeout: 10000 });
  await shot("ft-4-settings.png");
  ui.check("no raw text key on the screen", !/workbenchFolderSetup\.|workbench\.(ext|notify)\./.test(await ui.js("document.body.innerText")));
};
