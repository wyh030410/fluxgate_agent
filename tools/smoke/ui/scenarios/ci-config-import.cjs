// "Use my Claude Code setup": the user's own config folder (a scratch one here) is previewed, copied and used; an
// update is offered when it changes; the output style can be changed for the running session.
const fs = require("node:fs");
const path = require("node:path");
const { firstTurn, gw, gwRequests, loginFromWelcome, seen, send, skipTour } = require("./lib.cjs");
const INPUT = '[data-testid="workbench-composer-input"]';

module.exports = async (ui) => {
  const home = process.env.CLAUDE_CONFIG_DIR, out = `${process.env.FLUXGATE_STUDIO_USER_DATA}-run`;
  if (!home || !/fluxgate-tmp/i.test(home)) throw new Error("needs a scratch CLAUDE_CONFIG_DIR");
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(out, name)); await ui.sleep(300); } };
  const put = (rel, text) => { const f = path.join(home, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof text === "string" ? text : JSON.stringify(text)); };
  put("CLAUDE.md", "MARK_HOME always answer briefly");
  put("skills/tidy-up/SKILL.md", "---\nname: tidy-up\ndescription: MARK_TIDY\n---\nTidy.");
  put("skills/tidy-up/scripts/run.py", "print(1)");
  put("commands/git/ship.md", "MARK_SHIP $ARGUMENTS");
  put("agents/tester.md", "---\nname: tester\ndescription: MARK_TESTER\n---\nTest.");
  put("output-styles/pirate.md", "---\nname: Pirate\ndescription: Arr\n---\nMARK_PIRATE");
  put(".credentials.json", { token: "never" });
  put("settings.json", { env: { A: "b" }, permissions: { allow: ["Bash(npm test:*)"], deny: ["Read(./private/**)"] }, hooks: { PreToolUse: [{ matcher: "Bash", hooks: [{ type: "command", command: "echo one" }, { type: "command", command: "echo two" }] }], PreCompact: [{ hooks: [{ type: "http", url: "http://127.0.0.1:9/hook", headers: { "X-T": "$GITHUB_TOKEN" }, allowedEnvVars: ["GITHUB_TOKEN"] }] }] } });
  await gw({ marks: "MARK_HOME|MARK_TIDY|MARK_SHIP now|MARK_TESTER|MARK_PIRATE|MARK_PLUGIN now|Explanatory Style Active" });
  await loginFromWelcome(ui, "A");
  await skipTour(ui);

  const openImports = async () => {
    await ui.click('[data-testid="sidebar-account-btn"]');
    await ui.sleep(900);
    await ui.click('[data-testid="account-menu-settings"]');
    await ui.click('[data-testid="settings-tab-wb-plugins"]');
    await ui.js(`[...document.querySelectorAll('[data-testid="settings-pane-wb-plugins"] [role="tab"]')].find((e) => /^(技能|Skills)$/.test(e.innerText.trim())).setAttribute("data-ci", "skills")`);
    await ui.click('[data-ci="skills"]');
  };
  await openImports();
  await ui.waitFor(seen('[data-testid="wb-skills-home"]'), { timeout: 10000 });
  await shot("ci-1-offer.png");
  ui.check("the offer is in sight without scrolling", await ui.js(`(() => { const e = document.querySelector('[data-testid="wb-skills-home-use"]'), r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); })()`));
  await ui.click('[data-testid="wb-skills-home-use"]');
  await ui.waitFor(seen('[data-testid="wb-import-preview"]'), { timeout: 10000 });
  await ui.sleep(500);
  const preview = await ui.js(`document.querySelector('[data-testid="wb-import-preview"]').innerText`);
  ui.check("the preview shows every part", ["tidy-up", "git:ship", "tester", "pirate", "CLAUDE.md", "Bash(npm test:*)", "Read(./private/**)", "echo one", "echo two"].every((t) => preview.includes(t)) && !preview.includes("never"), preview);
  ui.check("a web request hook says which variable it sends", /会发送你的环境变量[^\n]*GITHUB_TOKEN/.test(preview), preview);
  const ticked = await ui.js(`[...document.querySelectorAll('[data-testid="wb-import-preview"] li')].map((li) => [li.innerText.replace(/\\s+/g, " ").trim(), !!li.querySelector('[aria-checked="true"], input:checked, [data-state="checked"]')])`);
  const on = (text) => ticked.find(([t]) => t.includes(text))?.[1];
  ui.check("what forbids is ticked, what allows or runs by itself is not", on("Read(./private/**)") === true && on("Bash(npm test:*)") === false && on("echo one") === false && on("tidy-up") === true, ticked);
  await shot("ci-2-preview.png");
  await ui.js(`document.querySelector('[data-testid="wb-import-hooks"]').scrollIntoView({ block: "center" })`);
  await shot("ci-3-preview-rules.png");
  await ui.click('[data-testid="wb-import-run"]');
  await ui.waitFor(seen('[data-testid="wb-skills-summary"]'), { timeout: 15000 });
  await ui.sleep(600);
  await shot("ci-4-imported.png");
  ui.check("no offer any more, no update yet", !(await ui.js(seen('[data-testid="wb-skills-home"]'))) && !(await ui.js(seen('[data-testid="wb-skills-update"]'))));
  await ui.press("Escape");
  await ui.sleep(600);

  await firstTurn(ui, "hello");
  let last = (await gwRequests()).filter((r) => r.kind === "main").at(-1);
  ui.check("instructions, skill and agent reach the model", ["MARK_HOME", "MARK_TIDY", "MARK_TESTER"].every((m) => last.marks.includes(m)), last);
  await ui.click(INPUT);
  await ui.type("/ti");
  await ui.sleep(600);
  const menu = await ui.js(`document.querySelector('[data-testid="workbench-slash-menu"]')?.innerText ?? ""`);
  ui.check("the skill has its plain name", /(^|\W)tidy-up/.test(menu) && !menu.includes("fluxgate-skills"), menu);
  await ui.press("A", { modifiers: ["control"] });
  await ui.press("Backspace");
  const main = async (text) => {
    const n = (await gwRequests()).filter((r) => r.kind === "main").length;
    await send(ui, text);
    for (let i = 0; i < 100; i++) { const r = (await gwRequests()).filter((x) => x.kind === "main"); if (r.length > n) { await ui.sleep(1500); return r.at(-1); } await ui.sleep(300); }
    throw new Error(`no request for ${text}`);
  };
  ui.check("the command in a subfolder is expanded", (await main("/git:ship now")).marks.includes("MARK_SHIP now"));

  const before = (await gwRequests()).length;
  await send(ui, "/output-style explanatory");
  await ui.waitFor(seen('[data-testid="workbench-style-notice"]'), { timeout: 8000 });
  await shot("ci-5-style.png");
  ui.check("/output-style is not sent to the model", (await gwRequests()).length === before);
  ui.check("the running session uses the new style", (await main("next")).marks.includes("Explanatory Style Active"));
  await send(ui, "/output-style nonsense");
  await ui.sleep(1000);
  const text = await ui.js("document.body.innerText");
  ui.check("an unknown style names the ones there are, files included", /Pirate/.test(text) && /Concise/.test(text));
  await shot("ci-6-style-unknown.png");
  await ui.click(INPUT);
  await ui.press("A", { modifiers: ["control"] });
  await ui.press("Backspace");
  await send(ui, "/output-style pirate");
  await ui.waitFor(`/Pirate/.test(document.querySelector('[data-testid="workbench-style-notice"]')?.innerText ?? "")`, { timeout: 8000 });
  ui.check("a style file works too", (await main("again")).marks.includes("MARK_PIRATE"));

  put("skills/second/SKILL.md", "---\nname: second\ndescription: new\n---\nx");
  await openImports();
  await ui.waitFor(seen('[data-testid="wb-skills-update"]'), { timeout: 10000 });
  await ui.js(`document.querySelector('[data-testid="wb-skills-update"]').scrollIntoView({ block: "center" })`);
  await ui.sleep(300);
  await shot("ci-7-update.png");
  await ui.click('[data-testid="wb-skills-update"]');
  await ui.click('[data-testid="wb-import-run"]');
  await ui.waitFor(`!document.querySelector('[data-testid="wb-skills-update"]')`, { timeout: 15000 });
  const records = (await ui.api("/api/v1/workbench/skills/imported")).body.data.records;
  ui.check("the update replaced the copy", records.length === 1 && records[0].skills.includes("second"), records.map((r) => r.skills));

  // A plugin with commands: listed when it is installed, and expanded by the engine.
  const plugin = path.join(path.dirname(home), "ci-plugin"), file = (rel, text) => { const f = path.join(plugin, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
  fs.rmSync(plugin, { recursive: true, force: true });
  file(".claude-plugin/plugin.json", JSON.stringify({ name: "shipper", version: "1.0.0", description: "Ships" }));
  file("commands/launch.md", "---\ndescription: d\n---\nMARK_PLUGIN $ARGUMENTS");
  const button = async (label, mark) => {
    await ui.waitFor(`(() => { const b = [...document.querySelectorAll('[role="dialog"] button, [role="dialog"] [role="tab"]')].filter((e) => e.getClientRects().length && !e.disabled && ${label}.test(e.innerText.trim())).at(-1); b?.setAttribute("data-ci", "${mark}"); return !!b; })()`, { timeout: 10000 });
    await ui.click(`[data-ci="${mark}"]`);
    await ui.sleep(500);
  };
  await ui.js(`(() => { const e = [...document.querySelectorAll('[data-testid="settings-pane-wb-plugins"] [role="tab"]')].at(-1); e.scrollIntoView({ block: "center" }); e.setAttribute("data-ci", "plugins"); })()`);
  await ui.click('[data-ci="plugins"]');
  await button("/^安装插件|^Install/", "install");
  ui.pickFolder(plugin);
  await button("/^选择文件夹|^Choose/", "choose");
  await button("/^预览|^Preview/", "preview");
  await ui.waitFor(`/launch/.test([...document.querySelectorAll('[role="dialog"]')].at(-1).innerText)`, { timeout: 10000 });
  await shot("ci-9-plugin.png");
  ui.check("the plugin's command is listed and supported", !/不支持|not supported/i.test(await ui.js(`[...document.querySelectorAll('[role="dialog"]')].at(-1).innerText`)));
  await button("/^(确认)?安装$|^Install$|^确认/", "confirm");
  await ui.sleep(1500);
  await shot("ci-10-plugin-list.png");
  await ui.press("Escape");
  await ui.sleep(600);
  ui.check("the plugin command is expanded", (await main("/shipper:launch now")).marks.includes("MARK_PLUGIN now"));
  await ui.click('[data-testid="sidebar-account-btn"]');
  await ui.sleep(900);
  await ui.click('[data-testid="account-menu-settings"]');
  await ui.click('[data-testid="settings-tab-wb-code"]');
  await ui.js(`document.querySelector('[data-testid="wb-code-output-style-row"]').scrollIntoView({ block: "center" })`);
  await ui.sleep(500);
  await shot("ci-8-settings-style.png");
  ui.check("the settings show the chosen style file", /Pirate/.test(await ui.js(`document.querySelector('[data-testid="wb-code-output-style-row"]').innerText`)));
};
