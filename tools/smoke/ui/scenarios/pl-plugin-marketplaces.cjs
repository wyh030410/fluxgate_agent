// Plugin marketplaces: added from a local repository (git's own server on 127.0.0.1) and from a folder, browsed, installed
// after a look at what the plugin runs, updated, removed. The conversation that is open has the commands at once.
const fs = require("node:fs");
const path = require("node:path");
const { firstTurn, gw, gwRequests, loginFromWelcome, seen, send, skipTour } = require("./lib.cjs");
const { command } = require("./project.cjs");
const T = (id) => `[data-testid="${id}"]`, INPUT = T("workbench-composer-input");

module.exports = async (ui) => {
  const profile = process.env.FLUXGATE_STUDIO_USER_DATA, out = `${profile}-run`, root = `${profile}-shops`;
  if (!/fluxgate-tmp/i.test(root)) throw new Error("needs a scratch folder");
  fs.rmSync(root, { recursive: true, force: true });
  const { commitAll, gitServer } = await import("../../../../apps/backend/test/helpers/git-server.mjs");
  const put = (rel, text) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof text === "string" ? text : JSON.stringify(text)); };
  const shot = async (name) => { for (let i = 0; i < 2; i++) { await ui.screenshot(path.join(out, `pl-${name}.png`)); await ui.sleep(300); } };
  const text = (sel) => ui.js(`[...document.querySelectorAll(${JSON.stringify(sel)})].filter((e) => e.getClientRects().length).map((e) => e.innerText).join("\\n")`);
  const mains = async () => (await gwRequests()).filter((r) => r.kind === "main");
  const commandsOf = async (typed) => {
    await ui.click(INPUT);
    await ui.type(typed);
    await ui.sleep(700);
    const menu = await text(T("workbench-slash-menu"));
    await ui.press("A", { modifiers: ["control"] });
    await ui.press("Backspace");
    await ui.sleep(200);
    return menu;
  };
  const main = async (message) => {
    const n = (await mains()).length;
    await send(ui, message);
    for (let i = 0; i < 100; i++) { const r = await mains(); if (r.length > n) { await ui.sleep(1500); return r.at(-1); } await ui.sleep(300); }
    throw new Error(`no request for ${message}`);
  };
  const openPlugins = async (item) => {
    await ui.click(T("workbench-composer-add"));
    await ui.click(T("workbench-add-plugins"));
    await ui.click(T(item));
  };

  // The shop: commands from a path of their own, a hook, an MCP server; a second plugin that cannot be installed.
  put("shop/.claude-plugin/marketplace.json", { name: "team-shop", owner: { name: "Team" }, plugins: [
    { name: "greeter", source: "./plugins/greeter", description: "Greets everyone on the team by name", category: "productivity", author: { name: "Team" } },
    { name: "packaged", source: { source: "npm", package: "x" }, description: "Comes from a package manager" },
    ...Array.from({ length: 70 }, (_, i) => ({ name: `sample-${i + 1}`, source: "./plugins/greeter", description: `Sample number ${i + 1}` }))
  ] });
  put("shop/plugins/greeter/.claude-plugin/plugin.json", { name: "greeter", version: "1.0.0", description: "Greets everyone on the team by name", commands: ["./actions/hello.md"], mcpServers: { "team-files": { command: "node", args: ["server.js"] } } });
  put("shop/plugins/greeter/actions/hello.md", "---\ndescription: Says hello\n---\nMARK_HELLO $ARGUMENTS");
  put("shop/plugins/greeter/hooks/hooks.json", { hooks: { PostToolUse: [{ matcher: "Write|Edit", hooks: [{ type: "command", command: "bash ${CLAUDE_PLUGIN_ROOT}/hooks/format.sh" }] }] } });
  commitAll(path.join(root, "shop"));
  put("folder-shop/.claude-plugin/marketplace.json", { name: "folder-shop", plugins: [{ name: "local-notes", source: "./notes" }] });
  put("folder-shop/notes/skills/notes/SKILL.md", "---\nname: notes\ndescription: Takes notes\n---\nMARK_NOTES");
  const server = await gitServer(root), url = `${server.url}/shop/.git`;
  ui.check("nothing is fetched before the user asks", server.requests.length === 0);

  await gw({ marks: "MARK_HELLO bob|MARK_BYE|MARK_NOTES" });
  await loginFromWelcome(ui, "A");
  await skipTour(ui);
  await firstTurn(ui, "hello");

  await openPlugins("workbench-browse-plugins");
  await ui.waitFor(seen(T("wb-plugin-browser")), { timeout: 10000 });
  await ui.sleep(500);
  await shot("1-browser-empty");
  await ui.click(T("wb-browser-add-market"));
  await ui.waitFor(seen(T("wb-market-source")));
  await ui.click(T("wb-market-source"));
  await ui.type("http://example.com/shop.git");
  await ui.press("Enter");
  await ui.waitFor(seen(T("wb-market-error")), { timeout: 8000 });
  await shot("2-add-error");
  ui.check("an unusable address is explained", /https/.test(await text(T("wb-market-error"))), await text(T("wb-market-error")));
  await ui.click(T("wb-market-source"));
  await ui.press("A", { modifiers: ["control"] });
  await ui.type(url);
  await ui.click(T("wb-market-confirm"));
  await ui.waitFor(seen(T("wb-browser-row")), { timeout: 30000 });
  await ui.sleep(500);
  await shot("3-list");
  ui.check("the marketplace is listed page by page", (await ui.js(`document.querySelectorAll('${T("wb-browser-row")}').length`)) === 60 && /team-shop/.test(await text(T("wb-browser-row"))));
  ui.check("a plugin that cannot be installed says why", /npm/.test(await text('[data-plugin="packaged"]')) && !(await ui.js(seen(`[data-plugin="packaged"] ${T("wb-browser-view")}`))));
  await ui.click(T("wb-browser-search"));
  await ui.type("team greets");
  await ui.sleep(300);
  ui.check("the search finds words of name and description", (await ui.js(`[...document.querySelectorAll('${T("wb-browser-row")}')].map((e) => e.dataset.plugin).join()`)) === "greeter");
  await ui.click(`[data-plugin="greeter"] ${T("wb-browser-view")}`);
  await ui.waitFor(seen(T("wb-plugin-preview")), { timeout: 20000 });
  await ui.sleep(500);
  const shown = await text(T("wb-plugin-preview"));
  await shot("4-preview");
  ui.check("the preview names hook, server and command before anything is installed", ["PostToolUse", "format.sh", "team-files", "hello", "team-shop"].every((w) => shown.includes(w)) && /运行代码/.test(shown), shown);
  ui.check("looking installs nothing", (await ui.api("/api/v1/workbench/plugins")).body.data.plugins.length === 0);
  await ui.click(T("wb-browser-install"));
  await ui.waitFor(`/已安装/.test(document.querySelector('[data-plugin="greeter"]')?.innerText ?? "")`, { timeout: 15000 });
  await ui.sleep(400);
  await shot("5-installed");
  await ui.press("Escape");
  await ui.sleep(500);
  await shot("6-section");
  ui.check("hooks of a new plugin are off", (await ui.api("/api/v1/workbench/plugins")).body.data.plugins[0].enabledHookIds.length === 0);
  await ui.press("Escape");
  await ui.sleep(600);
  let menu = await commandsOf("/greeter");
  ui.check("the open conversation has the command without a message in between", /greeter:hello/.test(menu) && (await mains()).length === 1, menu);
  ui.check("the command is expanded", (await main("/greeter:hello bob")).marks.includes("MARK_HELLO bob"));

  // Version 2: another command and another hook.
  put("shop/plugins/greeter/.claude-plugin/plugin.json", { name: "greeter", version: "2.0.0", commands: ["./actions/hello.md", "./actions/bye.md"], mcpServers: { "team-files": { command: "node", args: ["server.js"] } } });
  put("shop/plugins/greeter/actions/bye.md", "MARK_BYE");
  put("shop/plugins/greeter/hooks/hooks.json", { hooks: { PostToolUse: [{ matcher: "Write|Edit", hooks: [{ type: "command", command: "bash ${CLAUDE_PLUGIN_ROOT}/hooks/format.sh" }] }], Stop: [{ hooks: [{ type: "command", command: "echo finished" }] }] } });
  commitAll(path.join(root, "shop"));
  const before = server.requests.length;
  await openPlugins("workbench-manage-plugins");
  await ui.waitFor(seen(T("wb-market-row")), { timeout: 10000 });
  await ui.sleep(1500);
  ui.check("opening the page fetches nothing", server.requests.length === before);
  await ui.click(T("wb-market-refresh"));
  await ui.waitFor(seen(T("wb-plugin-has-update")), { timeout: 30000 });
  await ui.sleep(300);
  await shot("7-has-update");
  await ui.click(T("wb-plugin-check"));
  await ui.waitFor(seen(T("wb-plugin-update-diff")), { timeout: 30000 });
  await ui.sleep(500);
  await shot("8-update");
  const diff = await text(T("wb-plugin-update"));
  ui.check("the update shows what is new and that hooks changed", ["1.0.0", "2.0.0", "echo finished", "bye"].every((w) => diff.includes(w)) && /改动了钩子/.test(diff), diff);
  await ui.click(T("wb-plugin-update-confirm"));
  await ui.waitFor(`!document.querySelector('${T("wb-plugin-update")}') && /2\\.0\\.0/.test(document.querySelector('${T("wb-plugin-row")}').innerText)`, { timeout: 15000 });
  await ui.click(T("wb-plugin-check"));
  await ui.waitFor(`/最新/.test(document.querySelector('${T("wb-plugin-note")}')?.innerText ?? "")`, { timeout: 30000 });
  ui.check("no update is left", !(await ui.js(seen(T("wb-plugin-has-update")))));

  // A folder.
  await ui.click(T("wb-market-add"));
  ui.pickFolder(path.join(root, "folder-shop"));
  await ui.click(T("wb-market-folder"));
  await ui.sleep(500);
  await shot("9-add-folder");
  await ui.click(T("wb-market-confirm"));
  await ui.waitFor(`document.querySelectorAll('${T("wb-market-row")}').length === 2`, { timeout: 10000 });
  await ui.click(T("wb-plugins-browse"));
  await ui.waitFor(seen('[data-plugin="local-notes"]'), { timeout: 10000 });
  await ui.sleep(400);
  await shot("10-two-markets");
  await ui.click(`[data-plugin="local-notes"] ${T("wb-browser-view")}`);
  await ui.click(T("wb-browser-install"));
  await ui.waitFor(`/已安装/.test(document.querySelector('[data-plugin="local-notes"]')?.innerText ?? "")`, { timeout: 15000 });
  await ui.press("Escape");
  await ui.sleep(500);
  await ui.js(`document.querySelector('${T("wb-markets")}').scrollIntoView({ block: "end" })`);
  await shot("11-markets");
  await ui.press("Escape");
  await ui.sleep(600);
  menu = await commandsOf("/bye");
  ui.check("the updated command is there at once", /greeter:bye/.test(menu), menu);
  ui.check("and works in the same conversation", (await main("/greeter:bye")).marks.includes("MARK_BYE"));
  ui.check("a plugin without a manifest works too", (await main("/local-notes:notes")).marks.includes("MARK_NOTES"));

  // Version 3, with a hook that the user turned on.
  const greeter = (await ui.api("/api/v1/workbench/plugins")).body.data.plugins.find((p) => p.name === "greeter");
  await command(ui, "plugin.set_hook_enabled", { pluginId: greeter.id, hookId: greeter.components.find((c) => c.kind === "hook").id, enabled: true });
  put("shop/plugins/greeter/.claude-plugin/plugin.json", { name: "greeter", version: "3.0.0", commands: ["./actions/hello.md", "./actions/bye.md"], mcpServers: { "team-files": { command: "node", args: ["server.js"] } } });
  commitAll(path.join(root, "shop"));
  await openPlugins("workbench-manage-plugins");
  await ui.waitFor(seen(T("wb-market-row")), { timeout: 10000 });
  await ui.js(`[...document.querySelectorAll('${T("wb-market-row")}')].find((e) => /team-shop/.test(e.innerText)).querySelector('${T("wb-market-refresh")}').setAttribute("data-pl", "refresh")`);
  await ui.js(`document.querySelector('[data-pl="refresh"]').scrollIntoView({ block: "center" })`);
  await ui.click('[data-pl="refresh"]');
  await ui.waitFor(seen(T("wb-plugin-has-update")), { timeout: 30000 });
  await ui.js(`[...document.querySelectorAll('${T("wb-plugin-row")}')].find((e) => /greeter/.test(e.innerText)).querySelector('${T("wb-plugin-check")}').setAttribute("data-pl", "check")`);
  await ui.js(`document.querySelector('[data-pl="check"]').scrollIntoView({ block: "center" })`);
  await ui.click('[data-pl="check"]');
  await ui.waitFor(seen(T("wb-plugin-update-diff")), { timeout: 30000 });
  await ui.sleep(500);
  await shot("12-update-hook-on");
  const kept = await text(T("wb-plugin-update"));
  ui.check("a hook that is on stays on, and nothing on the page says otherwise", /1 个钩子会保持开启/.test(kept) && !/包含钩子组件/.test(kept), kept);
  await ui.press("Escape");
  await ui.waitFor(`!document.querySelector('${T("wb-plugin-update")}')`);
  await ui.js(`[...document.querySelectorAll('${T("wb-market-row")}')].find((e) => /team-shop/.test(e.innerText)).querySelector('${T("wb-market-remove")}').setAttribute("data-pl", "remove")`);
  await ui.js(`document.querySelector('[data-pl="remove"]').scrollIntoView({ block: "center" })`);
  await ui.click('[data-pl="remove"]');
  await ui.sleep(500);
  await shot("12-remove");
  await ui.js(`[...document.querySelectorAll('[role="dialog"] button, [role="alertdialog"] button')].filter((e) => e.getClientRects().length && e.innerText.trim() === "移除").at(-1).setAttribute("data-pl", "yes")`);
  await ui.click('[data-pl="yes"]');
  await ui.waitFor(`document.querySelectorAll('${T("wb-market-row")}').length === 1`, { timeout: 10000 });
  ui.check("its plugin went with it, the other one stays", (await ui.api("/api/v1/workbench/plugins")).body.data.plugins.map((p) => p.name).join() === "local-notes");
  ui.check("the user's folder is untouched", fs.existsSync(path.join(root, "folder-shop/notes/skills/notes/SKILL.md")));
  server.close();
};
