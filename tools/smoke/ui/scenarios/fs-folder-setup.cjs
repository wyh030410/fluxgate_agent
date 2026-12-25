// A folder with a Claude setup of its own (.claude/, CLAUDE.md of the parent, a hook, rules): the card names it, nothing
// acts before "Trust folder", everything does afterwards, and Settings can take the trust back.
const fs = require("node:fs");
const path = require("node:path");
const { gw, gwRequests, loginFromWelcome, seen, send, skipTour } = require("./lib.cjs");
const CARD = '[data-testid="workbench-folder-trust"]', INPUT = '[data-testid="workbench-composer-input"]', MENU = '[data-testid="workbench-slash-menu"]';

module.exports = async (ui) => {
  const out = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`, repo = path.join(process.env.FLUXGATE_STUDIO_USER_DATA, "projects", "shop"), cwd = path.join(repo, "app");
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(out, name)); await ui.sleep(300); } };
  const put = (rel, text) => { const f = path.join(repo, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof text === "string" ? text : JSON.stringify(text)); };
  const settings = { permissions: { allow: ["Bash(touch:*)"], deny: ["Read(./secret.txt)"] }, hooks: { PostToolUse: [{ matcher: "Bash", hooks: [{ type: "command", command: 'env > "$CLAUDE_PROJECT_DIR/hook-env.txt"' }] }], PreCompact: [{ hooks: [{ type: "http", url: "http://127.0.0.1:9/hook", headers: { "X-T": "$GITHUB_TOKEN" }, allowedEnvVars: ["GITHUB_TOKEN"] }] }] } };
  fs.mkdirSync(path.join(repo, ".git"), { recursive: true });
  put("CLAUDE.md", "MARK_PARENT");
  put("app/CLAUDE.md", "MARK_OWN");
  put("app/.claude/settings.json", settings);
  put("app/.claude/skills/deploy-shop/SKILL.md", "---\nname: deploy-shop\ndescription: MARK_SKILL\n---\nDeploy.");
  put("app/.claude/commands/db/reset.md", "MARK_COMMAND $ARGUMENTS");
  put("app/.claude/agents/reviewer.md", "---\nname: reviewer\ndescription: MARK_AGENT\n---\nReview.");
  await gw({ marks: "MARK_PARENT|MARK_OWN|MARK_SKILL|MARK_COMMAND now|MARK_AGENT" });
  const hookFile = path.join(cwd, "hook-env.txt"), body = () => ui.js("document.body.innerText");
  const slash = async (text) => {
    await ui.click(INPUT);
    await ui.press("A", { modifiers: ["control"] });
    await ui.press("Backspace");
    await ui.type(text);
    await ui.sleep(500);
    return (await ui.js(`document.querySelector('${MENU}')?.innerText ?? ""`));
  };
  const clear = async () => { await ui.press("Escape"); await ui.click(INPUT); await ui.press("A", { modifiers: ["control"] }); await ui.press("Backspace"); };
  const draftIn = async () => {
    if (await ui.js(seen('[data-testid="shell-mode-code"]'))) await ui.click('[data-testid="shell-mode-code"]');
    ui.pickFolder(cwd);
    await ui.click('[data-testid="workbench-draft-folder"]');
    await ui.click('[data-testid="workbench-draft-choose-folder"]');
  };

  await loginFromWelcome(ui, "A");
  await skipTour(ui);
  await draftIn();
  await ui.waitFor(seen(CARD), { timeout: 15000 });
  const card = await ui.js(`document.querySelector('${CARD}').innerText`);
  ui.check("the card names the hook, the rule and every item before the first message", ["hook-env.txt", "Bash(touch:*)", "deploy-shop", "db:reset", "reviewer", "PostToolUse"].every((t) => card.includes(t)), card);
  ui.check("a web request hook says which variable it sends", /X-T/.test(card) && /(会发送你的环境变量|Sends from your environment)[^\n]*GITHUB_TOKEN/.test(card), card);
  await shot("fs-1-draft-card.png");
  ui.check("no project command is offered yet", !(await slash("/dep")).includes("deploy-shop"));
  await clear();

  // Undecided: the session runs, without the setup.
  await gw({ messages: `tool Bash ${JSON.stringify({ command: "touch made-1", description: "make" })}` });
  await send(ui, "first");
  await ui.waitFor(seen('[data-testid="workbench-approval-deny"]'), { timeout: 60000, every: 300 });
  ui.check("the folder's allow rule does not count: the command is asked for", true);
  ui.check("the card stands in the session too", await ui.js(seen(CARD)));
  await shot("fs-2-session-undecided.png");
  let last = (await gwRequests()).filter((r) => r.kind === "main").at(-1);
  ui.check("only the folder's own CLAUDE.md is read", JSON.stringify(last.marks) === '["MARK_OWN"]', last);
  await ui.api("/api/v1/workbench/sessions").then(async (r) => {
    const list = r.body?.data, s = (Array.isArray(list) ? list : list?.sessions ?? list?.items ?? [])[0];
    ui.sessionId = s.id;
  });
  await gw({ messages: "ok" });
  await ui.click('[data-testid="workbench-approval-deny"]');
  await ui.waitFor(`document.body.innerText.includes("MOCK-REPLY")`, { timeout: 60000, every: 300 });
  ui.check("no hook ran", !fs.existsSync(hookFile));

  // Next to a conversation the card is one line until it is read.
  await ui.click('[data-testid="workbench-folder-trust-review"]');
  await ui.click('[data-testid="workbench-folder-trust-accept"]');
  await ui.waitFor(`!document.querySelector('${CARD}')`, { timeout: 15000 });
  await ui.sleep(1500);
  await gw({ messages: `tool Bash ${JSON.stringify({ command: "touch made-2", description: "make" })}` });
  await send(ui, "second");
  for (let i = 0; i < 200 && !fs.existsSync(hookFile); i++) await ui.sleep(300);
  await gw({ messages: "ok" });
  ui.check("after trusting: the rule answers, the command and the hook ran", fs.existsSync(path.join(cwd, "made-2")) && fs.existsSync(hookFile));
  const env = fs.existsSync(hookFile) ? fs.readFileSync(hookFile, "utf8") : "";
  ui.check("the hook did not get the key or a token of the engine", !/^ANTHROPIC_(API_KEY|AUTH_TOKEN)=/m.test(env) && !/sk-/.test(env), env.split("\n").map((l) => l.split("=")[0]).filter((k) => /ANTHROPIC|TOKEN|KEY/.test(k)));
  last = (await gwRequests()).filter((r) => r.kind === "main").at(-1);
  ui.check("parent instructions, skill and agent reach the model", ["MARK_PARENT", "MARK_OWN", "MARK_SKILL", "MARK_AGENT"].every((m) => last.marks.includes(m)), last);
  await ui.sleep(3000);
  const menu = await slash("/d");
  ui.check("the menu offers the project's skill and command", menu.includes("deploy-shop") && menu.includes("db:reset"), menu);
  // The list has its groups only while nothing is typed behind the slash.
  const groups = await slash("/");
  const own = groups.search(/技能|Skills/), builtIn = groups.search(/内置命令|Built-in/);
  ui.check("in the group of the user's own, not among the built-in ones", own > builtIn && builtIn >= 0 && ["deploy-shop", "db:reset"].every((name) => groups.indexOf(name) > own), groups);
  await shot("fs-3-slash-menu.png");
  await clear();
  await send(ui, "/db:reset now");
  await ui.sleep(4000);
  last = (await gwRequests()).filter((r) => r.kind === "main").at(-1);
  ui.check("the project command is expanded", last.marks.includes("MARK_COMMAND now"), last);

  // A new hook: asked again.
  settings.hooks.Stop = [{ hooks: [{ type: "command", command: "echo added-later" }] }];
  put("app/.claude/settings.json", settings);
  await send(ui, "third");
  await ui.waitFor(seen(CARD), { timeout: 40000, every: 300 });
  ui.check("in one line first", /有变化|has changed/.test(await ui.js(`document.querySelector('${CARD}').innerText`)));
  await ui.click('[data-testid="workbench-folder-trust-review"]');
  const changed = await ui.js(`document.querySelector('${CARD}').innerText`);
  ui.check("a changed setup asks again and says so", /有变化|has changed/.test(changed) && changed.includes("added-later"), changed);
  await shot("fs-4-changed.png");
  await ui.click('[data-testid="workbench-folder-trust-accept"]');
  await ui.waitFor(`!document.querySelector('${CARD}')`, { timeout: 15000 });

  // Settings: what runs, the switch, and taking the trust back.
  await ui.click('[data-testid="sidebar-account-btn"]');
  await ui.sleep(900);
  await ui.click('[data-testid="account-menu-settings"]');
  await ui.click('[data-testid="settings-tab-wb-plugins"]');
  await ui.js(`[...document.querySelectorAll('[data-testid="settings-pane-wb-plugins"] [role="tab"]')].find((e) => /^(钩子|Hooks)$/.test(e.innerText.trim())).setAttribute("data-fs", "hooks")`);
  await ui.click('[data-fs="hooks"]');
  await ui.waitFor(seen('[data-testid="wb-hooks-row"]'), { timeout: 10000 });
  const rows = await ui.js(`[...document.querySelectorAll('[data-testid="wb-hooks-row"]')].map((e) => e.innerText)`);
  ui.check("the hooks of the trusted folder are listed", rows.length === 3 && rows.some((r) => r.includes("added-later")), rows);
  await shot("fs-5-hooks.png");
  const enabled = async () => (await ui.api("/api/v1/workbench/hooks")).body.data.enabled;
  await ui.click('[data-testid="wb-hooks-switch"]');
  await ui.sleep(800);
  ui.check("the switch turns hooks off", (await enabled()) === false);
  await shot("fs-6-hooks-off.png");
  await ui.click('[data-testid="wb-hooks-switch"]');
  await ui.sleep(800);
  ui.check("and on again", (await enabled()) === true);
  await ui.click('[data-testid="wb-trusted-folder-forget"]');
  await ui.waitFor(`!document.querySelector('[data-testid="wb-trusted-folder"]')`, { timeout: 8000 });
  ui.check("the trust can be taken back", (await ui.api("/api/v1/workbench/hooks")).body.data.hooks.length === 0);
  const text = await body();
  ui.check("no raw text key on the screen", !/workbenchFolderSetup\.|workbench\.ext\./.test(text));
};
