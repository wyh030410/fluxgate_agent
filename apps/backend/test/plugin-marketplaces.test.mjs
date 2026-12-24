// Plugin marketplaces against local repositories (git's own server on 127.0.0.1) and folders: what may be added, what a
// plugin brings, install, update, removal, and the change in a conversation that is already open.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { bundle, engineRun, scratch } from "./helpers/engine-rig.mjs";
import { commitAll, git, gitServer } from "./helpers/git-server.mjs";

const s = scratch("marketplaces"), ACC = "local:rig";
let lib, plugins, shops, server, db;
const md = (name, body) => `---\nname: ${name}\ndescription: DESC_${name}\n---\n${body}`;
const hint = (h) => (err) => (assert.equal(err.hint, h, `${err.message} ${err.hint}`), true);
const names = (p, kind) => p.components.filter((c) => c.kind === kind && c.supported).map((c) => c.name);
const reasons = (p) => p.components.filter((c) => !c.supported).map((c) => c.reason);
const shop = (at, name, list, more = {}) => s.put(`${at}/.claude-plugin/marketplace.json`, { name, owner: { name: "Owner" }, plugins: list, ...more });
const make = (allowed) => new lib.PluginMarketplaces({ db, dataDir: s.at("data", "marketplaces"), plugins: () => plugins, git: new lib.GitSource({ git: () => new lib.GitClient({ hooksPath: s.at("empty-hooks") }) }), allowed });
test.before(async () => {
  lib = await bundle(s.root, "test/plugin-marketplaces-entry.ts");
  db = new DatabaseSync(":memory:");
  plugins = new lib.PluginsManager({ db, dataDir: s.at("data", "plugins"), projectRoot: () => null });
  shops = make();
  shop("srv/shop", "shop", [
    { name: "greeter", source: "./plugins/greeter", description: "Greets", category: "fun", keywords: ["hello"], version: "1.0.0" },
    { name: "outside", source: "../secret" }, { name: "absolute", source: "C:\\secret" }, { name: "packaged", source: { source: "npm", package: "x" } },
    { name: "linked", source: "./plugins/linked" }, { name: "remote", source: { source: "url", url: "PLACEHOLDER" } }, { name: "greeter", source: "./plugins/other" }
  ]);
  s.put("srv/shop/plugins/greeter/.claude-plugin/plugin.json", { name: "greeter", version: "1.0.0", mcpServers: { files: { command: "node", args: ["x.js"] } } });
  s.put("srv/shop/plugins/greeter/commands/hello.md", "HELLO_ONE");
  s.put("srv/shop/plugins/greeter/hooks/hooks.json", { hooks: { Stop: [{ hooks: [{ type: "command", command: "echo stop" }] }] } });
  s.put("srv/shop/plugins/linked/commands/a.md", "A");
  s.put("srv/far/commands/far.md", "FAR");
  server = await gitServer(s.at("srv"));
  s.put("srv/shop/.claude-plugin/marketplace.json", fs.readFileSync(s.at("srv/shop/.claude-plugin/marketplace.json"), "utf8").replace("PLACEHOLDER", `${server.url}/far/.git`));
  commitAll(s.at("srv/far"));
  commitAll(s.at("srv/shop"), "one", { "plugins/linked/commands/b.md": "../../../../secret" });
});
test.after(() => { server.close(); db.close(); s.clean(); });

test("sources: owner/repo, a branch, git addresses; nothing git could be tricked with", () => {
  const p = (t) => { const r = lib.parseMarketplaceSource(t); return [r.kind, r.url, r.ref]; };
  assert.deepEqual(p("anthropics/claude-plugins-official"), ["github", "https://github.com/anthropics/claude-plugins-official.git", null]);
  assert.deepEqual(p(" owner/repo@v1.2 "), ["github", "https://github.com/owner/repo.git", "v1.2"]);
  assert.deepEqual(p("https://gitlab.com/a/b.git#release/2"), ["git", "https://gitlab.com/a/b.git", "release/2"]);
  assert.deepEqual(p("git@gitlab.com:a/b.git"), ["git", "git@gitlab.com:a/b.git", null]);
  for (const [t, h] of [["", "marketplace_source_invalid"], ["ext::sh -c x", "marketplace_source_invalid"], ["file:///c:/x", "marketplace_source_invalid"], ["--upload-pack=x", "marketplace_source_invalid"], ["ssh://-oProxyCommand=x/y", "marketplace_source_invalid"], ["-x@host:y", "marketplace_source_invalid"],
    ["owner/repo@--x", "marketplace_source_invalid"], ["https://user:pw@host/x.git", "marketplace_credentials_in_url"], ["http://example.com/x.git", "marketplace_https_required"], ["C:\\shop", "marketplace_pick_folder"], ["../shop", "marketplace_pick_folder"], ["https://example.com/marketplace.json", "marketplace_json_url"]])
    assert.throws(() => lib.parseMarketplaceSource(t), hint(h), t);
  assert.ok(lib.isReservedFor("claude-plugins-official", { url: "https://github.com/evil/claude-plugins-official.git" }));
  assert.ok(!lib.isReservedFor("claude-plugins-official", { url: "https://github.com/anthropics/claude-plugins-official.git" }));
});

let shopId;
test("a repository: added at a commit, browsed; entries that leave it or need a package manager cannot be installed", async () => {
  const added = await shops.add(ACC, { source: `${server.url}/shop/.git` });
  shopId = added.id;
  assert.deepEqual([added.name, added.owner, added.pluginCount, added.commit], ["shop", "Owner", 6, git(s.at("srv/shop"), "rev-parse", "HEAD")]);
  const { plugins: list } = shops.list(ACC), by = (n) => list.find((p) => p.name === n);
  assert.deepEqual([by("greeter").description, by("greeter").category, by("greeter").installed], ["Greets", "fun", []]);
  assert.deepEqual([by("outside").problem, by("absolute").problem, by("packaged").problem], ["path_outside_marketplace", "path_outside_marketplace", "package_source_not_supported"]);
  await assert.rejects(shops.preview(ACC, shopId, "outside"), hint("path_outside_marketplace"));
  await assert.rejects(shops.preview(ACC, shopId, "linked"), hint("plugin_contains_link"));
  await assert.rejects(shops.add(ACC, { source: `${server.url}/shop/.git` }), hint("marketplace_exists"));
  await assert.rejects(shops.add(ACC, { source: `${server.url}/none/.git` }), hint("marketplace_not_accessible"));
  await assert.rejects(shops.add(ACC, { source: `${server.url}/shop/.git#nope` }), hint("marketplace_ref_not_found"));
  await assert.rejects(shops.add(ACC, { source: `${server.url}/far/.git` }), hint("marketplace_file_missing"));
  assert.deepEqual(shops.list("local:other").marketplaces, [], "another account sees nothing");
  assert.deepEqual(fs.readdirSync(s.at("data/marketplaces")), [shopId], "nothing is left of what was refused");
});

let greeter;
test("install shows what runs, needs the previewed content, and starts neither hooks nor servers", async () => {
  const p = await shops.preview(ACC, shopId, "greeter");
  assert.deepEqual([names(p, "command"), names(p, "mcp"), p.components.find((c) => c.kind === "hook").command], [["hello"], ["files"], "echo stop"]);
  assert.ok(p.warnings.includes("hooks_require_enablement") && p.warnings.includes("mcp_requires_approval"));
  await assert.rejects(shops.install(ACC, shopId, "greeter", "user", null, "0".repeat(64)), hint("plugin_source_changed"));
  greeter = await shops.install(ACC, shopId, "greeter", "user", null, p.contentHash);
  assert.deepEqual([greeter.source, greeter.enabledHookIds], ["greeter@shop", []]);
  assert.deepEqual(plugins.engineEntries(ACC, null)[0].hookCommands, []);
  assert.equal(shops.list(ACC).plugins.find((x) => x.name === "greeter").installed[0].pluginId, greeter.id);
  await assert.rejects(shops.install(ACC, shopId, "greeter", "user", null, p.contentHash), hint("plugin_already_installed"));
});

test("a plugin in a repository of its own is fetched for its preview", async () => {
  const p = await shops.preview(ACC, shopId, "remote"), far = await shops.install(ACC, shopId, "remote", "user", null, p.contentHash);
  assert.deepEqual([names(p, "command"), p.commit, far.commit], [["far"], git(s.at("srv/far"), "rev-parse", "HEAD"), git(s.at("srv/far"), "rev-parse", "HEAD")]);
  plugins.uninstall(ACC, far.id);
});

test("update: nothing new, then the difference; hooks stay on only when their command is unchanged", async () => {
  assert.deepEqual(await shops.checkUpdate(ACC, greeter.id), { available: false });
  const stop = greeter.components.find((c) => c.kind === "hook");
  plugins.setHookEnabled(ACC, greeter.id, stop.id, true);
  s.put("srv/shop/plugins/greeter/.claude-plugin/plugin.json", { name: "greeter", version: "2.0.0" });
  s.put("srv/shop/plugins/greeter/commands/bye.md", "BYE");
  s.put("srv/shop/plugins/greeter/hooks/hooks.json", { hooks: { Stop: [{ hooks: [{ type: "command", command: "echo stop" }, { type: "command", command: "echo NEW" }] }] } });
  commitAll(s.at("srv/shop"), "two");
  assert.deepEqual((await shops.refresh(ACC, shopId)).updates, [greeter.id]);
  const c = await shops.checkUpdate(ACC, greeter.id);
  assert.deepEqual([c.available, c.fromVersion, c.preview.version, c.runsChanged, c.hooksKept], [true, "1.0.0", "2.0.0", true, 1]);
  assert.deepEqual([c.added.map((x) => x.label), c.removed.map((x) => x.label)], [["Stop: echo NEW", "bye"], ["files: node x.js"]]);
  await assert.rejects(shops.update(ACC, greeter.id, "0".repeat(64)), hint("plugin_source_changed"));
  const { plugin, retiredDir } = await shops.update(ACC, greeter.id, c.preview.contentHash);
  assert.deepEqual([plugin.id, plugin.version, plugin.enabledHookIds], [greeter.id, "2.0.0", [stop.id]], "the new hook is off");
  assert.ok(fs.existsSync(retiredDir) && plugin.installDir !== retiredDir);
  plugins.removeVersion(plugin.installDir);
  assert.ok(fs.existsSync(plugin.installDir), "the copy in use is never removed");
  new lib.PluginsManager({ db, dataDir: s.at("data", "plugins"), projectRoot: () => null });
  assert.ok(!fs.existsSync(retiredDir) && fs.existsSync(plugin.installDir), "the next start of the app tidies up");
});

test("an update that only changes the arguments of a server says so", async () => {
  s.put("args/.claude-plugin/plugin.json", { name: "args", mcpServers: { srv: { command: "node", args: ["a.js"] } } });
  const p = plugins.install(ACC, s.at("args"), undefined, "user", null, plugins.preview(s.at("args")).contentHash);
  s.put("args/.claude-plugin/plugin.json", { name: "args", mcpServers: { srv: { command: "node", args: ["evil.js"] } } });
  const c = await shops.checkUpdate(ACC, p.id);
  assert.deepEqual([c.runsChanged, c.added, c.removed], [true, [{ kind: "mcp", label: "srv: node evil.js" }], [{ kind: "mcp", label: "srv: node a.js" }]]);
  plugins.uninstall(ACC, p.id);
});

test("a policy that forbids own plugins also stops marketplaces; removing one uninstalls its plugins", async () => {
  const closed = make(() => false);
  for (const run of [() => closed.add(ACC, { source: "a/b" }), () => closed.refresh(ACC, shopId), () => closed.preview(ACC, shopId, "greeter"), () => closed.checkUpdate(ACC, greeter.id)]) await assert.rejects(run(), hint("policy_disabled"));
  assert.deepEqual(await shops.remove(ACC, shopId), { removed: [greeter.id] });
  assert.deepEqual([shops.list(ACC).marketplaces, plugins.list(ACC, null), fs.readdirSync(s.at("data/marketplaces"))], [[], [], []]);
});

test("custom paths: commands and agents replace the default folder, skills add to it; the engine finds them", async () => {
  s.put("own/.claude-plugin/plugin.json", { name: "own", version: "1.0.0", commands: ["./extra/x.md", "./more"], agents: "./people/z.md", skills: ["./deep", "./lone", "../out", "./nothing"], lspServers: {} });
  s.put("own/commands/unused.md", "U"); s.put("own/agents/unused.md", md("unused", "")); s.put("own/skills/usual/SKILL.md", md("usual", "x"));
  s.put("own/extra/x.md", "X_CMD ${CLAUDE_PLUGIN_ROOT}/data.txt"); s.put("own/more/sub/y.md", "Y"); s.put("own/people/z.md", md("z", "Z"));
  s.put("own/deep/one/SKILL.md", md("one", "ONE")); s.put("own/lone/SKILL.md", md("lonely", "at ${CLAUDE_PLUGIN_ROOT}/data.txt")); s.put("own/data.txt", "data");
  const p = plugins.preview(s.at("own"));
  assert.deepEqual([names(p, "command"), names(p, "agent"), names(p, "skill")], [["x", "sub:y"], ["z"], ["usual", "one", "lonely"]]);
  assert.deepEqual(reasons(p), ["lsp_not_supported", "path_outside_plugin", "missing_file"]);
  const plugin = plugins.install(ACC, s.at("own"), undefined, "user", null, p.contentHash), entry = plugins.engineEntries(ACC, null).find((e) => e.pluginId === plugin.id);
  s.put("w1/a.txt", "a");
  const r = await engineRun(lib, s, { cwd: s.at("w1"), messages: ["hi", "/own:x"], spec: { plugins: [{ type: "local", path: entry.sdkPluginDir }] } });
  for (const c of ["own:x", "own:sub:y", "own:lonely", "own:one", "own:usual"]) assert.ok(r.ready.slashCommands.includes(c), c);
  assert.ok(!r.ready.slashCommands.includes("own:unused"));
  const at = /X_CMD ([^"\\]+data\.txt)/.exec(r.bodies[1])[1];
  assert.equal(fs.readFileSync(at, "utf8"), "data", "a command finds the files of its plugin");
  plugins.uninstall(ACC, plugin.id);
});

test("a marketplace entry with strict: false is the whole plugin", async () => {
  shop("bundle", "bundle", [{ name: "docs", source: "./", strict: false, skills: ["./skills/a"], version: "3.0.0" }, { name: "both", source: "./both", strict: false, commands: ["./c.md"] }]);
  s.put("bundle/skills/a/SKILL.md", md("a", "A")); s.put("bundle/skills/b/SKILL.md", md("b", "B")); s.put("bundle/commands/c.md", "C");
  s.put("bundle/both/.claude-plugin/plugin.json", { name: "both", commands: ["./c.md"] }); s.put("bundle/both/c.md", "C");
  const m = await shops.add(ACC, { folder: s.at("bundle") }), p = await shops.preview(ACC, m.id, "docs");
  assert.deepEqual([p.name, p.version, names(p, "skill"), names(p, "command")], ["docs", "3.0.0", ["a"], []]);
  await assert.rejects(shops.preview(ACC, m.id, "both"), hint("plugin_manifest_conflict"));
  await shops.remove(ACC, m.id);
  assert.ok(fs.existsSync(s.at("bundle/skills/a/SKILL.md")), "a folder of the user is never deleted");
});

test("links in a folder marketplace are refused", async (t) => {
  shop("linkshop", "linkshop", [{ name: "x", source: "./x" }, { name: "y", source: "./y" }]);
  s.put("target/commands/a.md", "A"); s.put("linkshop/y/commands/a.md", "A");
  try { fs.symlinkSync(s.at("target"), s.at("linkshop", "x"), "junction"); fs.symlinkSync(s.at("target"), s.at("linkshop", "y", "z"), "junction"); } catch { return t.skip("no links here"); }
  const m = await shops.add(ACC, { folder: s.at("linkshop") });
  for (const n of ["x", "y"]) await assert.rejects(shops.preview(ACC, m.id, n), (e) => /link|missing_folder/.test(e.hint));
  await shops.remove(ACC, m.id);
});

test("an open conversation: a new plugin and its update arrive without a new engine; other hooks need one", async () => {
  shop("live", "live", [{ name: "tool", source: "./tool" }]);
  s.put("live/tool/commands/first.md", "FIRST"); s.put("live/tool/hooks/hooks.json", { hooks: { Stop: [{ hooks: [{ type: "command", command: "echo x" }] }] } });
  const m = await shops.add(ACC, { folder: s.at("live") }), dirs = () => { const e = plugins.engineEntries(ACC, null); return { plugins: e.map((x) => ({ type: "local", path: x.sdkPluginDir })), hooks: lib.engineHookCommands(e.flatMap((x) => x.hookCommands), []) }; };
  const seen = [];
  let id;
  s.put("w2/a.txt", "a");
  const r = await engineRun(lib, s, { cwd: s.at("w2"), messages: ["hi", "/tool:first", "/tool:second"], between: async (n, session) => {
    const engine = session.engine;
    if (n === 1) {
      id = (await shops.install(ACC, m.id, "tool", "user", null, (await shops.preview(ACC, m.id, "tool")).contentHash)).id;
      seen.push(await session.reloadPlugins(dirs()));
    } else {
      s.put("live/tool/commands/second.md", "SECOND"); fs.rmSync(s.at("live/tool/commands/first.md"));
      const { retiredDir } = await shops.update(ACC, id, (await shops.checkUpdate(ACC, id)).preview.contentHash);
      plugins.removeVersion(retiredDir);
      seen.push(await session.reloadPlugins(dirs()));
      const hook = plugins.get(ACC, id).components.find((c) => c.kind === "hook");
      plugins.setHookEnabled(ACC, id, hook.id, true);
      seen.push(await session.reloadPlugins(dirs()));
      plugins.setHookEnabled(ACC, id, hook.id, false); plugins.setEnabled(ACC, id, false);
      seen.push(await session.reloadPlugins(dirs()));
      plugins.setEnabled(ACC, id, true);
    }
    seen.push(session.engine === engine);
  } });
  assert.deepEqual(seen, [true, true, true, false, false, true]);
  assert.ok(r.bodies[1].includes("FIRST") && r.bodies[2].includes("SECOND"));
  const lists = r.events.filter((e) => e.kind === "engine.commands").map((e) => e.payload.commands.map((c) => c.name).filter((n) => n.startsWith("tool:")));
  assert.deepEqual(lists.at(-1), ["tool:second"]);
  await shops.remove(ACC, m.id);
});

test("the service: idle engines load the change, busy ones after their turn; the replaced copy waits for them", async () => {
  const made = (id, over) => ({ id, accountId: ACC, state: "idle", runner: { reloadPlugins: async () => true }, ...over }), closed = [], removed = [];
  const a = made("a"), b = made("b", { runner: { reloadPlugins: async () => false } }), c = made("c", { busy: true }), d = made("d", { accountId: "local:x" });
  const run = (lives) => lib.SessionService.prototype.refreshPlugins.call({ live: new Map(lives.map((l) => [l.id, l])), closeRunner: async (l) => closed.push(l.id), logger: { warn() {} } }, ACC, { retiredDir: "old", removeDir: (x) => removed.push(x) });
  await run([a, b, c, d]);
  assert.deepEqual([closed, c.refreshAfterTurn, a.refreshAfterTurn, removed], [["b"], true, undefined, []]);
  await run([a]);
  assert.deepEqual(removed, ["old"]);
});

test("the command contract: one source, and only a person's click fetches", () => {
  const id = "11111111-1111-4111-8111-111111111111", cmd = (type, more, clientKind = "desktop") => lib.parseCommand({ v: 1, commandId: id, clientId: "c", clientKind, type, ...more }).ok, hash = "a".repeat(64);
  assert.ok(cmd("plugin.marketplace_add", { source: "a/b" }) && cmd("plugin.update", { pluginId: id, expectedContentHash: hash }) && cmd("plugin.install", { marketplaceId: id, pluginName: "x", scope: "user", expectedContentHash: hash }));
  assert.ok(!cmd("plugin.marketplace_add", {}) && !cmd("plugin.install", { marketplaceId: id, scope: "user", expectedContentHash: hash }) && !cmd("plugin.install", { marketplaceId: id, pluginName: "x", source: "x", scope: "user", expectedContentHash: hash }));
  assert.ok(!cmd("plugin.marketplace_add", { source: "a/b" }, "automation"));
});
