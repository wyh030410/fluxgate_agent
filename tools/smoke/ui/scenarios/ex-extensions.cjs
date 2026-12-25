// What a plugin brings besides skills and commands: settings it asks for, a plugin it needs, an output style, a language
// server, a hook that asks the model; updates found and installed by themselves; the list of known MCP servers; the
// advanced settings. At three widths and in both languages.
const fs = require("node:fs");
const path = require("node:path");
const { firstTurn, gw, gwRequests, loginFromWelcome, seen, send, skipTour } = require("./lib.cjs");
const T = (id) => `[data-testid="${id}"]`, SECRET = "swordfish-0123456789";

module.exports = async (ui) => {
  const profile = process.env.FLUXGATE_STUDIO_USER_DATA, out = `${profile}-run`, root = `${profile}-shops`;
  if (!/fluxgate-tmp/i.test(root)) throw new Error("needs a scratch folder");
  const started = Date.now();
  if (process.env.FLUXGATE_UI_PHASE !== "2") fs.rmSync(root, { recursive: true, force: true });
  const { commitAll, gitServer } = await import("../../../../apps/backend/test/helpers/git-server.mjs");
  const put = (rel, text) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof text === "string" ? text : JSON.stringify(text)); };
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(out, `ex-${name}.png`)); await ui.sleep(300); } };
  const text = (sel) => ui.js(`[...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => e.getClientRects().length).map((e) => e.innerText).join("\\n")`);
  const until = (what, timeout = 8000) => ui.waitFor(what, { timeout }).then(() => true, () => false);
  const size = async (w, h = 860) => { ui.win().setContentSize(w, h); await until(`innerWidth === ${w}`, 5000); await ui.sleep(600); };
  const fits = () => ui.js(`(() => { const d = document.querySelector('${T("settings-dialog")}'), r = d.getBoundingClientRect(); return [...d.querySelectorAll("button, input, textarea")].filter((e) => e.getClientRects().length).every((e) => { const b = e.getBoundingClientRect(); return b.right <= r.right + 1 && b.left >= r.left - 1; }); })()`);
  const widths = async (name, sel) => {
    for (const w of [1400, 1100, 900]) {
      await size(w);
      if (sel) await ui.js(`document.querySelector(${JSON.stringify(sel)}).scrollIntoView({ block: "center" })`);
      await shot(`${name}-${w}`);
      ui.check(`${name} at ${w}: nothing runs out of the dialog`, await fits());
    }
    await size(1400);
  };
  const clickOn = async (find) => {
    await ui.js(`(() => { document.querySelectorAll("[data-ex]").forEach((e) => e.removeAttribute("data-ex")); const e = ${find}; e.setAttribute("data-ex", ""); e.scrollIntoView({ block: "center" }); return true; })()`);
    await ui.sleep(250);
    await ui.click("[data-ex]");
  };
  const DIALOG = T("settings-dialog"), row = (name) => `[...document.querySelectorAll('${T("wb-plugin-row")}')].find((e) => e.querySelector(".wb-mcp-name")?.innerText === "${name}")`;
  const settings = async (tab) => {
    if (!(await ui.js(seen(DIALOG)))) {
      await ui.click(T("sidebar-account-btn"));
      await ui.sleep(900);
      await ui.click(T("account-menu-settings"));
      await ui.waitFor(seen(DIALOG), { timeout: 8000 });
    }
    await ui.click(T(`settings-tab-${tab}`));
    await ui.sleep(900);
  };
  const closeSettings = async () => { await ui.click(T("settings-dialog-close")); await until(`!document.querySelector('${DIALOG}')`); await ui.sleep(400); };
  const tab = async (words) => { await clickOn(`[...document.querySelectorAll('${T("settings-pane-wb-plugins")} [role="tab"]')].find((e) => ${words}.test(e.innerText.trim()))`); await ui.sleep(900); };
  const plugins = async () => (await ui.api("/api/v1/workbench/plugins")).body.data.plugins;
  const mains = async () => (await gwRequests()).filter((r) => r.kind === "main");
  const main = async (message) => {
    const n = (await mains()).length;
    await send(ui, message);
    for (let i = 0; i < 100; i++) { const r = await mains(); if (r.length > n) { await ui.sleep(1500); return r[n]; } await ui.sleep(300); }
    throw new Error(`no request for ${message}`);
  };

  // ── after a restart, with the marketplace out of reach
  if (process.env.FLUXGATE_UI_PHASE === "2") {
    const KEPT = ["PLACE_IS Hamburg", "MARK_PIRATE", "Klingon"], has = (r) => KEPT.every((w) => r.marks.includes(w));
    await gw({ marks: KEPT.join("|") });
    await ui.waitFor(seen('[data-testid^="workbench-session-"]'), { timeout: 40000 });
    await ui.sleep(1500);
    await ui.click('[data-testid^="workbench-session-"]');
    await skipTour(ui);
    const first = await main("/kit:where");
    ui.check("after a restart the conversation keeps setting, style and language", has(first), first.marks);
    await ui.click(T("workbench-sidebar-new"));
    await ui.sleep(900);
    const n = (await mains()).length;
    await firstTurn(ui, "/kit:where");
    const second = (await mains())[n];
    ui.check("a second conversation starts with them", has(second), second.marks);
    const kit = (await plugins()).find((p) => p.name === "kit");
    ui.check("the plugin is as it was", kit.enabled && kit.missingOptions.length === 0, kit);
    await ui.sleep(12000); // three looks
    await settings("wb-plugins");
    await tab("/^(插件|Plugins)/");
    ui.check("a marketplace out of reach takes nothing away and shows no error window", (await plugins()).length === 2 && !(await ui.js(`!!document.querySelector(".toast-error")`)));
    await shot("18-after-restart");
    return;
  }

  const kit = (version, more = {}) => ({ name: "kit", version, description: "Notes from the harbour", dependencies: [{ name: "base", version: "^1.0.0" }],
    userConfig: { place: { type: "string", title: "Harbour", description: "Where the notes come from.", required: true }, count: { type: "number", title: "Notes per day", min: 1, max: 9, default: 3 }, tok: { type: "string", title: "Access token", sensitive: true } },
    mcpServers: { "kit-files": { command: "node", args: ["server.js", "${user_config.place}"] } },
    lspServers: { "kit-lang": { command: "kit-language-server", args: ["--stdio"], extensionToLanguage: { ".kit": "kit" } } }, ...more });
  put("shop/.claude-plugin/marketplace.json", { name: "harbour", owner: { name: "Team" }, plugins: [{ name: "kit", source: "./kit" }, { name: "base", source: "./base" }, { name: "lonely", source: "./lonely" }] });
  put("shop/kit/.claude-plugin/plugin.json", kit("1.0.0"));
  put("shop/kit/commands/where.md", "PLACE_IS ${user_config.place}");
  put("shop/kit/output-styles/pirate.md", "---\nname: pirate\ndescription: Talks like a pirate\n---\nMARK_PIRATE");
  put("shop/kit/hooks/hooks.json", { hooks: { Stop: [{ hooks: [{ type: "prompt", prompt: "Is the work finished? $ARGUMENTS" }, { type: "mcp_tool", server: "kit-files", tool: "save" }] }], PreCompact: [{ hooks: [{ type: "http", url: "http://127.0.0.1:9/hook", headers: { "X-T": "$GITHUB_TOKEN" }, allowedEnvVars: ["GITHUB_TOKEN"] }] }] } });
  put("shop/base/.claude-plugin/plugin.json", { name: "base", version: "1.2.0" });
  put("shop/base/commands/base.md", "MARK_BASE");
  put("shop/lonely/.claude-plugin/plugin.json", { name: "lonely", version: "1.0.0", dependencies: ["nowhere"] });
  commitAll(path.join(root, "shop"));
  const server = await gitServer(root);

  await gw({ marks: "PLACE_IS Hamburg|MARK_PIRATE|Klingon|MARK_TWO|MARK_NOT_YET" });
  await loginFromWelcome(ui, "A");
  await skipTour(ui);
  await firstTurn(ui, "hello");

  // ── a plugin with settings and a plugin it needs
  await settings("wb-plugins");
  await tab("/^插件/");
  await ui.click(T("wb-market-add"));
  await ui.waitFor(seen(T("wb-market-source")));
  await ui.click(T("wb-market-source"));
  await ui.type(`${server.url}/shop/.git`);
  await ui.click(T("wb-market-confirm"));
  await ui.waitFor(seen(T("wb-market-row")), { timeout: 30000 });
  await ui.sleep(600);
  await ui.click(T("wb-plugins-browse"));
  await ui.click(`[data-plugin="lonely"] ${T("wb-browser-view")}`);
  await ui.waitFor(seen(T("wb-plugin-needs")), { timeout: 20000 });
  ui.check("a plugin whose needs cannot be met says so and cannot be installed", /nowhere/.test(await text(T("wb-plugin-needs"))) && (await ui.js(`document.querySelector('${T("wb-browser-install")}').disabled`)) && await ui.js(seen(T("wb-browser-stuck"))));
  await ui.click(T("wb-browser-back"));
  await ui.click(`[data-plugin="kit"] ${T("wb-browser-view")}`);
  await ui.waitFor(seen(T("wb-plugin-needs")), { timeout: 20000 });
  await ui.sleep(500);
  const shown = await text(T("wb-plugin-preview"));
  ui.check("the preview names style, language server, model question, settings and the plugin that comes along", ["pirate", "kit-language-server --stdio", "询问模型", "Is the work finished", "Access token", "加密保存", "base", "会一起安装"].every((w) => shown.includes(w)), shown);
  ui.check("and what the web request hook sends", /X-T/.test(shown) && /会发送你的环境变量[^\n]*GITHUB_TOKEN/.test(shown), shown);
  ui.check("and why one hook will not run", /不会征求你的同意/.test(shown), shown);
  for (const w of [1400, 1100, 900]) {
    await size(w);
    await ui.js(`document.querySelector('${T("wb-plugin-needs")}').scrollIntoView({ block: "center" })`);
    await shot(`1-preview-${w}`);
  }
  await size(1400);
  ui.check("the button says that two are installed", /2 个插件/.test(await text(T("wb-browser-install"))));
  await ui.click(T("wb-browser-install"));
  await ui.waitFor(seen(T("wb-plugin-options")), { timeout: 20000 });
  await ui.waitFor(seen("#wb-plugin-option-place"), { timeout: 8000 });
  await ui.sleep(500);
  await shot("2-options");
  ui.check("what runs is off after installing", (await plugins()).every((p) => !p.enabledHookIds.length && !p.enabledLspIds.length));
  await ui.click("#wb-plugin-option-count");
  await ui.press("A", { modifiers: ["control"] });
  await ui.type("50");
  await ui.click("#wb-plugin-option-place");
  await ui.type("Hamburg");
  await ui.click("#wb-plugin-option-tok");
  await ui.type(SECRET);
  await ui.click(T("wb-plugin-options-save"));
  ui.check("a number out of range is explained at its field", await until(`/超出允许的范围/.test(document.querySelector('${T("wb-plugin-options")}').innerText)`), await text(T("wb-plugin-options")));
  await widths("3-options-error");
  await ui.click("#wb-plugin-option-count");
  await ui.press("A", { modifiers: ["control"] });
  await ui.type("5");
  await ui.click(T("wb-plugin-options-save"));
  await ui.waitFor(`!document.querySelector('${T("wb-plugin-options")}')`, { timeout: 8000 });
  if (await ui.js(seen(T("wb-plugin-browser")))) { await ui.press("Escape"); await ui.sleep(600); }
  await ui.waitFor(`!!(${row("kit")})`, { timeout: 8000 });
  ui.check("both plugins are there and nothing is missing", (await plugins()).map((p) => p.name).sort().join() === "base,kit" && !(await ui.js(seen(".wb-plugins-missing"))));
  await clickOn(`${row("kit")}.querySelector('${T("wb-plugin-options-open")}')`);
  await ui.waitFor(seen("#wb-plugin-option-tok"));
  await ui.sleep(400);
  ui.check("the secret does not come back, only that it is there", await ui.js(`(() => { const e = document.querySelector("#wb-plugin-option-tok"); return e.value === "" && /已保存/.test(e.placeholder) && document.querySelector("#wb-plugin-option-place").value === "Hamburg"; })()`));
  await shot("4-options-again");
  await ui.press("Escape");
  await ui.waitFor(`!document.querySelector('${T("wb-plugin-options")}')`, { timeout: 5000 });
  // The server of the plugin, with the setting filled in.
  await clickOn(`${row("kit")}.querySelector("summary")`);
  await ui.waitFor(`/kit-files/.test(${row("kit")}.querySelector(".wb-plugins-candidates")?.innerText ?? "")`, { timeout: 8000 });
  await clickOn(`${row("kit")}.querySelector(".wb-plugins-candidates button")`);
  ui.check("its MCP server can be added from there", await until(`!/kit-files/.test(${row("kit")}.querySelector(".wb-plugins-candidates").innerText)`), await text(T("wb-plugin-row")));
  ui.check("the page says where it went", await until(`/已添加/.test(${row("kit")}.innerText)`));
  ui.check("with the value of the setting", JSON.stringify((await ui.api("/api/v1/workbench/mcp/servers")).body.data.servers.find((s) => s.name === "kit-kit-files")?.args) === JSON.stringify(["server.js", "Hamburg"]), (await ui.api("/api/v1/workbench/mcp/servers")).body.data.servers);
  // The language server is a program that this computer does not have.
  await clickOn(`${row("kit")}.querySelector('${T("wb-plugin-lsp")}')`);
  ui.check("a language server whose program is missing says which one", await until(seen(T("wb-plugin-no-program"))) && /kit-language-server/.test(await text(T("wb-plugin-no-program"))));
  await clickOn(`[...${row("kit")}.querySelectorAll(".wb-plugins-hooks button")].find((e) => e.innerText.trim() === "Stop")`);
  await ui.sleep(800);
  ui.check("the hook that asks the model is on", (await plugins()).find((p) => p.name === "kit").enabledHookIds.length === 1);
  ui.check("next to its switch stands what the web request hook sends", await ui.js(`/PreCompact[^]*GITHUB_TOKEN/.test(${row("kit")}.innerText)`), await text(T("wb-plugin-row")));
  await widths("5-plugins", T("wb-plugin-row"));
  await clickOn(`${row("base")}.querySelector('[role="switch"]')`);
  ui.check("without the plugin it needs it says that it is not in use", await until(`/未生效.*base/.test(${row("kit")}.innerText)`), await text(T("wb-plugin-row")));
  await shot("6-needs-off");
  await clickOn(`${row("base")}.querySelector('[role="switch"]')`);
  ui.check("and is back with it", await until(`!/未生效/.test(${row("kit")}.innerText)`));
  await tab("/^钩子/");
  await ui.sleep(500);
  ui.check("the hooks page has the model question among those that run", /询问模型/.test(await text(T("wb-hooks-row"))) && /Is the work finished/.test(await text(T("wb-hooks-row"))), await text(T("wb-hooks-row")));
  ui.check("and the MCP tool among those that do not, with the reason", /不经询问/.test(await text(T("wb-hooks-skipped"))), await text(T("wb-hooks-skipped")));
  await widths("7-hooks");

  // ── the output style and the advanced settings
  await settings("wb-code");
  await ui.js(`document.querySelector('${T("wb-code-output-style-row")}').scrollIntoView({ block: "center" })`);
  await ui.click(T("wb-code-output-style-select"));
  await ui.sleep(500);
  await shot("8-style");
  await clickOn(`[...document.querySelectorAll('[role="option"]')].find((e) => /kit:pirate/.test(e.innerText))`);
  await ui.sleep(500);
  const INPUT = T("wb-advanced-input"), write = async (words) => { await ui.js(`document.querySelector('${INPUT}').scrollIntoView({ block: "center" })`); await ui.click(INPUT); await ui.press("A", { modifiers: ["control"] }); await ui.press("Backspace"); await ui.type(words); await ui.click(T("wb-advanced-save")); };
  await write('{"env": {"A": "b"}, "apiKeyHelper": "x", "hooks": {}, "bashOutputMaxChars": 5, "colour": 1}');
  await ui.waitFor(seen(T("wb-advanced-problems")), { timeout: 8000 });
  const refused = await text(T("wb-advanced-problems"));
  ui.check("what is refused is named with the reason, and nothing is saved", ["env", "发往的地址", "apiKeyHelper", "密钥", "hooks", "运行程序", "4000", "colour", "无法识别"].every((w) => refused.includes(w)) && (await ui.api("/api/v1/workbench/settings-behaviors/advanced")).body.data.text === "", refused);
  await widths("9-advanced-refused", T("wb-advanced-problems"));
  await write('{"language": ');
  ui.check("text that is no JSON is explained", await until(seen(T("wb-advanced-error"))) && /JSON/.test(await text(T("wb-advanced-error"))));
  await write('{"language": "Klingon"}');
  ui.check("a harmless one is saved", await until(seen(T("wb-advanced-saved"))));
  await clickOn(`document.querySelector('${T("wb-advanced-keys")} summary')`);
  await ui.sleep(300);
  await widths("10-advanced", T("wb-advanced"));
  await closeSettings();
  // A style is for new conversations; an open one takes it with the command.
  await send(ui, "/output-style kit:pirate");
  await ui.sleep(1500);
  const r = await main("/kit:where");
  ui.check("the open conversation has setting, style and language with its next message", ["PLACE_IS Hamburg", "MARK_PIRATE", "Klingon"].every((w) => r.marks.includes(w)), r.marks);

  // ── updates
  put("shop/kit/commands/where.md", "PLACE_IS ${user_config.place} MARK_NOT_YET");
  put("shop/base/commands/base.md", "MARK_BASE MARK_TWO");
  commitAll(path.join(root, "shop"));
  const now = async (name) => (await plugins()).find((p) => p.name === name);
  const wait = async (name, ok) => { for (let i = 0; i < 80; i++) { if (ok(await now(name))) return true; await ui.sleep(500); } return false; };
  ui.check("the update is found without a click, and not installed", await wait("kit", (p) => p.update?.available) && await wait("base", (p) => p.update?.available));
  await settings("wb-plugins");
  await tab("/^插件/");
  ui.check("the page shows it", await until(seen(T("wb-plugin-has-update"))));
  await clickOn(`document.querySelector('${T("wb-market-auto")}')`);
  ui.check("where the user allowed it, the next look installs it", await wait("base", (p) => p.update?.updatedAt), (await now("base")).update);
  ui.check("a plugin with servers and hooks waits for the user, also when only a text changed", (await now("kit")).update?.available === true && !(await now("kit")).update.updatedAt, (await now("kit")).update);
  await closeSettings();
  await settings("wb-plugins");
  await tab("/^插件/");
  ui.check("the page says that it was updated by itself", await until(`${row("base")}?.querySelector('${T("wb-plugin-self-updated")}') && !${row("base")}.querySelector('${T("wb-plugin-has-update")}') && !!${row("kit")}.querySelector('${T("wb-plugin-has-update")}')`));
  await widths("11-updated", T("wb-markets"));
  await closeSettings();
  ui.check("the open conversation has the new text", (await main("/base:base")).marks.includes("MARK_TWO") && !(await main("/kit:where")).marks.includes("MARK_NOT_YET"));

  // ── known MCP servers
  await settings("wb-plugins");
  await tab("/^MCP/");
  await ui.click(T("wb-mcp-catalog-open"));
  await ui.waitFor(seen(T("wb-mcp-catalog")));
  await ui.sleep(400);
  for (const w of [1400, 1100, 900]) { await size(w); await shot(`12-catalog-${w}`); }
  await size(1400);
  await ui.click(`[data-server="notion"] ${T("wb-mcp-catalog-pick")}`);
  await ui.waitFor(seen("#wb-mcp-name"), { timeout: 8000 });
  await ui.sleep(400);
  ui.check("picking one opens the usual form, filled in", await ui.js(`document.querySelector("#wb-mcp-name").value === "notion" && [...document.querySelectorAll(".wb-mcp-form input")].some((e) => e.value === "https://mcp.notion.com/mcp")`));
  await shot("13-form");
  ui.check("and adds nothing", !(await ui.api("/api/v1/workbench/mcp/servers")).body.data.servers.some((s) => s.name === "notion"));
  await ui.press("Escape");
  ui.check("it closes without a question", await until(`!document.querySelector("#wb-mcp-name")`, 4000));
  await ui.click(T("wb-mcp-catalog-open"));
  await clickOn(`document.querySelector('[data-server="playwright"] ${T("wb-mcp-catalog-pick")}')`);
  await ui.waitFor(seen("#wb-mcp-name"), { timeout: 8000 });
  await ui.click("#wb-mcp-name");
  await ui.press("Enter");
  ui.check("saved, it is a server like any other and waits for its package", await until(`/playwright/.test(document.querySelector(".wb-mcp-section").innerText)`) && (await ui.api("/api/v1/workbench/mcp/servers")).body.data.servers.find((s) => s.name === "playwright")?.state === "install_required");

  // ── English
  await settings("general");
  await clickOn(`document.querySelector('${T("settings-ui-lang-en")}')`);
  await ui.sleep(700);
  await closeSettings();
  await settings("wb-plugins");
  await tab("/^MCP/");
  await ui.click(T("wb-mcp-catalog-open"));
  await ui.sleep(700);
  await shot("14-catalog-en");
  await ui.press("Escape");
  await ui.sleep(400);
  await tab("/^Plugins/");
  await shot("15-plugins-en");
  await tab("/^Hooks/");
  await shot("16-hooks-en");
  await settings("wb-code");
  await ui.js(`document.querySelector('${T("wb-advanced")}').scrollIntoView({ block: "center" })`);
  await shot("17-advanced-en");
  ui.check("no raw text key on the screen", !/workbenchPlugins\.|workbenchAdvanced\.|workbenchMcp\.|workbench\.ext\./.test(await ui.js("document.body.innerText")));
  const log = fs.readdirSync(out).filter((f) => /\.(log|txt|jsonl?)$/.test(f) && fs.statSync(path.join(out, f)).mtimeMs > started).filter((f) => fs.readFileSync(path.join(out, f), "utf8").includes(SECRET));
  ui.check("the secret is in no log", log.length === 0, log);
  server.close();
};
