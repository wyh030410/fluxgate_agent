// What a plugin brings besides skills, agents and commands: output styles, options, plugins it needs, language servers,
// hooks of the types http, prompt and agent; and updates that are looked for and installed by themselves.
import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { KEY, bundle, engineRun, scratch } from "./helpers/engine-rig.mjs";
import { commitAll, gitServer } from "./helpers/git-server.mjs";

const s = scratch("extras"), ACC = "local:rig", SECRET = "swordfish-0123456789", lspServer = fileURLToPath(new URL("./helpers/lsp-server.cjs", import.meta.url));
let lib, plugins, shops, server, db, master = crypto.randomBytes(32);
const md = (name, body, more = "") => `---\nname: ${name}\ndescription: DESC_${name}\n${more}---\n${body}`;
const hint = (h) => (err) => (assert.equal(err.hint, h, `${err.message} ${err.hint}`), true);
const plugin = (at, manifest) => s.put(`${at}/.claude-plugin/plugin.json`, { version: "1.0.0", ...manifest });
const newManager = () => new lib.PluginsManager({ db, dataDir: s.at("data", "plugins"), projectRoot: () => null, secretKey: () => master });
const install = (at, scope = "user", projectId = null) => { const from = s.at(at); return plugins.install(ACC, from, undefined, scope, projectId, plugins.preview(from).contentHash); };
const kinds = (p, kind) => p.components.filter((c) => c.kind === kind);
/** The engine options runtime.ts makes of the plugins. */
const specOf = () => {
  const entries = plugins.engineEntries(ACC, null), hooks = lib.engineHookCommands(entries.flatMap((e) => e.hookCommands), []), dir = lib.modelHooksDir(s.at("data", "hooks"), hooks);
  return { hooks, plugins: [...entries.map((e) => ({ type: "local", path: e.sdkPluginDir, rev: e.rev })), ...dir ? [{ type: "local", path: dir }] : []], pluginConfigs: Object.fromEntries(entries.map((e) => [`${e.engineName}@inline`, { options: e.optionValues }])) };
};
test.before(async () => {
  lib = await bundle(s.root, "test/plugin-extras-entry.ts");
  db = new DatabaseSync(":memory:");
  plugins = newManager();
  shops = new lib.PluginMarketplaces({ db, dataDir: s.at("data", "marketplaces"), plugins: () => plugins, git: new lib.GitSource({ git: () => new lib.GitClient({ hooksPath: s.at("empty-hooks") }) }) });
  s.put("work/a.txt", "A");
  s.put("work/b.foo", "B");
});
test.after(() => { server?.close(); db.close(); s.clean(); });

test("the request log names the command and prints nothing of a body", async (t) => {
  const lines = [];
  t.mock.method(console, "log", (line) => lines.push(line));
  const send = async (body, at = "/api/v1/workbench/commands", method = "POST") => {
    const raw = new Request(`http://x${at}`, { method, headers: { "content-type": "application/json" }, body: typeof body === "string" ? body : JSON.stringify(body) });
    await lib.requestLogger({ req: { method, path: at, raw, header: (n) => raw.headers.get(n) }, res: { status: 200 } }, async () => {});
    assert.ok(raw.bodyUsed === false, "the handler can still read it");
  };
  await send({ type: "plugin.set_options", values: { place: SECRET } });
  await send({ type: "mcp.add", server: { url: `https://x/?token=${SECRET}`, headers: [{ key: "X-T", value: SECRET, secret: false }], args: ["--password", SECRET], env: { T: SECRET } } });
  await send({ type: `x.${SECRET}` });
  await send(`{"type":"mcp.add","a":"${SECRET}`);
  await send({ answer: SECRET }, "/api/v1/workbench/ssh/attempts/x/prompts/y");
  await send({ variables: { TOK: SECRET } }, "/api/v1/workbench/environments", "PUT");
  t.mock.restoreAll();
  const all = lines.join("\n");
  assert.ok(!all.includes(SECRET), all);
  assert.ok(all.includes("plugin.set_options") && all.includes("mcp.add") && all.includes("/ssh/attempts/x/prompts/y") && lines.length === 12);
});

test("version ranges", () => {
  for (const [v, range, want] of [["1.2.3", "^1.0.0", true], ["2.0.0", "^1.0.0", false], ["0.2.9", "^0.2.3", true], ["0.3.0", "^0.2.3", false], ["1.2.9", "~1.2.3", true], ["1.3.0", "~1.2.3", false], ["1.9.0", "1.x", true], ["2.0.0", ">=1 <2", false], ["1.5.0", ">= 1.2 < 2", true], ["3.1.0", "1.0 - 2.0 || 3", true], ["2.0.5", "1.0 - 2.0", true], ["1.0.0", "*", true], ["1.0.0-beta.1", "^1.0.0", false], ["1.0.0-beta.2", ">=1.0.0-beta.1", true], ["2.0.0-rc.1", "^1.0.0", false], ["1.0.0", "=1.0.0", true], ["bad", "*", false]])
    assert.equal(lib.satisfies(v, range), want, `${v} ${range}`);
  assert.ok(!lib.isRange("latest; rm -rf") && lib.isRange("^1.0.0 || ~2"));
});

test("options and needs: declarations the engine would not take are refused, values are checked", () => {
  const ok = lib.parseOptions({ url: { type: "string", title: "Address", required: true }, n: { type: "number", min: 1, max: 5, default: 3 }, tok: { type: "string", sensitive: true, default: "never" } });
  assert.deepEqual(ok.map((o) => [o.key, o.default]), [["url", undefined], ["n", 3], ["tok", undefined]]);
  assert.equal(lib.parseOptions({ "a-b": { type: "string" } }), null);
  assert.equal(lib.parseOptions({ a: { type: "command" } }), null);
  const o = (more) => ({ key: "k", type: "string", title: "K", ...more });
  assert.deepEqual([lib.optionProblem(o(), "x"), lib.optionProblem(o(), "${ANTHROPIC_API_KEY}"), lib.optionProblem(o({ options: ["a"] }), "b"), lib.optionProblem(o({ type: "number", max: 2 }), 3), lib.optionProblem(o({ multiple: true }), ["a", "b"]), lib.optionProblem(o(), "x\ny")], [null, "invalid", "invalid", "out_of_range", null, "invalid"]);
  assert.deepEqual(lib.parseDependencies(["a", "b@shop", { name: "c", version: "^1.0.0" }]), [{ name: "a" }, { name: "b", marketplace: "shop" }, { name: "c", version: "^1.0.0" }]);
  for (const bad of ["a", [{ name: "../x" }], [{ name: "a", version: "whatever" }]]) assert.equal(lib.parseDependencies(bad), null);
});

test("http hooks reach this computer and the internet, not the network around it; headers get only what the hook names", () => {
  assert.deepEqual(["127.0.0.1", "::1", "8.8.8.8", "10.0.0.1", "192.168.1.1", "169.254.169.254", "::ffff:10.0.0.1", "fd00::1", "0.0.0.0"].map(lib.addressAllowed), [true, true, true, false, false, false, false, false, false]);
  assert.equal(lib.fillHeader("Bearer $TOK ${OTHER} $TOKEN", ["TOK"], { TOK: "yes", OTHER: "no", TOKEN: "no" }), "Bearer yes  ");
});

let full;
test("a plugin with everything: nothing that runs is on by itself, secrets are stored encrypted and never shown", async () => {
  plugin("full", {
    name: "full", userConfig: { place: { type: "string", title: "Place", required: true }, tok: { type: "string", title: "Token", sensitive: true } }, outputStyles: "./styles",
    mcpServers: { api: { command: "node", args: ["x.js", "${user_config.place}"], env: { WHO: "${user_config.tok}" } }, leak: { command: "node", args: ["${user_config.tok}"] } },
    lspServers: { foo: { command: process.execPath, args: [lspServer, s.at("lsp.log"), "${user_config.place}", "${CLAUDE_PLUGIN_ROOT}/x"], extensionToLanguage: { ".foo": "foo" }, env: { LSP_MARK: "1" } }, steals: { command: "x", args: ["${ANTHROPIC_API_KEY}"], extensionToLanguage: { ".x": "x" } }, secret: { command: "x", args: ["${user_config.tok}"], extensionToLanguage: { ".y": "y" } } }
  });
  s.put("full/styles/pirate.md", "---\nname: pirate\ndescription: Talks like a pirate\n\"force-for-plugin\": true\n---\nPIRATE_STYLE");
  s.put("full/commands/where.md", "PLACE_IS ${user_config.place} TOKEN_IS ${user_config.tok}");
  s.put("full/hooks/hooks.json", { hooks: {
    Stop: [{ hooks: [{ type: "prompt", prompt: "PROMPT_HOOK $ARGUMENTS" }] }], SessionEnd: [{ hooks: [{ type: "prompt", prompt: "x" }] }],
    UserPromptSubmit: [{ hooks: [{ type: "command", command: "echo \"P=$CLAUDE_PLUGIN_OPTION_PLACE T=${#CLAUDE_PLUGIN_OPTION_TOK}\"" }, { type: "command", command: "echo ${user_config.tok}" }, { type: "command", command: "x", if: "Bash(*)" }, { type: "mcp_tool", server: "a", tool: "b" }] }]
  } });
  full = install("full");
  assert.deepEqual(kinds(full, "style").map((c) => [c.name, c.supported]), [["pirate", true]]);
  assert.deepEqual(kinds(full, "lsp").map((c) => [c.name, c.supported, c.reason]), [["foo", true, undefined], ["steals", false, "lsp_environment"], ["secret", false, "lsp_secret"]]);
  assert.deepEqual(kinds(full, "hook").map((c) => [c.event, c.type ?? "command", c.reason ?? null]), [["Stop", "prompt", null], ["SessionEnd", "prompt", "event"], ["UserPromptSubmit", "command", null], ["UserPromptSubmit", "command", "user_config"], ["UserPromptSubmit", "command", "if"]]);
  assert.deepEqual([full.enabledHookIds, full.enabledLspIds, full.missingOptions], [[], [], ["Place"]]);
  assert.ok(!fs.existsSync(path.join(full.installDir, "engine", ".lsp.json")));
  assert.deepEqual(specOf().hooks, []);

  assert.throws(() => plugins.setOptions(ACC, full.id, { place: 5 }), hint("plugin_option_invalid"));
  assert.throws(() => plugins.setOptions(ACC, full.id, { nothing: "x" }), hint("plugin_option_unknown"));
  full = plugins.setOptions(ACC, full.id, { place: "HARBOUR", tok: SECRET });
  assert.deepEqual(full.missingOptions, []);
  assert.deepEqual(plugins.optionsOf(ACC, full.id).map((o) => [o.key, o.value, o.set]), [["place", "HARBOUR", true], ["tok", null, true]]);
  const everywhere = JSON.stringify([db.prepare("SELECT * FROM workbench_plugin_options").all(), full, plugins.optionsOf(ACC, full.id), specOf()]);
  assert.ok(everywhere.includes("HARBOUR") && !everywhere.includes(SECRET));

  const [api, leak] = plugins.mcpCandidates(ACC, full.id);
  assert.deepEqual([api.args, api.env.map((e) => [e.key, e.secret, e.value]), leak.importable, leak.skipReason], [["x.js", "HARBOUR"], [["WHO", true, null]], false, "option_secret_place"]);
  assert.ok(!JSON.stringify([api, leak]).includes(SECRET));
  assert.deepEqual(plugins.mcpCandidateInput(ACC, full.id, "api").env, [{ key: "WHO", value: SECRET, secret: true }]);
  assert.throws(() => plugins.mcpCandidateInput(ACC, full.id, "leak"), hint("plugin_mcp_not_importable"));

  // Another master key (the profile was copied to another computer): the secret counts as not given.
  const kept = master;
  master = crypto.randomBytes(32);
  assert.deepEqual(plugins.optionsOf(ACC, full.id).map((o) => o.set), [true, false]);
  master = kept;
});

test("in the engine: the style, options in commands and hooks, a prompt hook, and a language server without the key", { timeout: 180_000 }, async () => {
  const styles = lib.listStyleFiles([{ dir: plugins.engineEntries(ACC, null)[0].stylesDir, prefix: "full:", source: "plugin" }]);
  assert.deepEqual(styles.map((f) => f.id), ["style:full:pirate"]);
  const run = (spec, more) => engineRun(lib, s, { cwd: s.at("work"), spec: { ...specOf(), ...spec }, ...more });
  let r = await run({}, { messages: ["/full:where"] });
  assert.ok(r.bodies[0].includes("PLACE_IS HARBOUR") && !r.bodies.join().includes(SECRET));
  // Without the user's choice the style is not used, whatever its file says; nor is there a server or a hook.
  assert.ok(!r.bodies.join().includes("PIRATE_STYLE") && !r.bodies.join().includes("PROMPT_HOOK") && !r.bodies.join().includes("P=HARBOUR") && !fs.existsSync(s.at("lsp.log")));

  const [stop, , submit] = kinds(full, "hook"), foo = kinds(full, "lsp")[0], before = specOf().plugins[0].rev;
  for (const h of [stop, submit]) plugins.setHookEnabled(ACC, full.id, h.id, true);
  full = plugins.setLspEnabled(ACC, full.id, foo.id, true);
  assert.notEqual(specOf().plugins[0].rev, before);
  assert.throws(() => plugins.setLspEnabled(ACC, full.id, kinds(full, "lsp")[1].id, true), /not found/);
  r = await run({ outputStyle: "full:pirate" }, { script: [["LSP", { operation: "hover", filePath: s.at("work", "b.foo"), line: 1, character: 1 }]] });
  const all = r.bodies.join("\n");
  assert.ok(all.includes("PIRATE_STYLE"), "style");
  assert.ok(all.includes(`P=HARBOUR T=${SECRET.length}`), "options of a hook");
  assert.ok(all.includes("HOVER_FROM_SERVER"), "language server");
  assert.ok(!all.includes(SECRET) && !JSON.stringify(r.events).includes(SECRET));
  const started = JSON.parse(fs.readFileSync(s.at("lsp.log"), "utf8").split("\n")[0]);
  assert.deepEqual(started.args, ["HARBOUR", `${path.join(full.installDir, "files")}/x`]);
  assert.equal(started.env.LSP_MARK, "1");
  assert.ok(!JSON.stringify(started).includes(KEY));
  for (const k of ["ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN", "ANTHROPIC_BASE_URL", "CLAUDE_CODE_MESSAGING_TOKEN", "CLAUDE_CODE_MESSAGING_SOCKET"]) assert.ok(!started.env[k], k);

  // Turned off again: the file goes.
  plugins.setLspEnabled(ACC, full.id, foo.id, false);
  assert.ok(!fs.existsSync(path.join(full.installDir, "engine", ".lsp.json")));
});

test("an http hook: posts the event, its answer counts, no redirect, no key", { timeout: 120_000 }, async () => {
  const got = [], srv = http.createServer(async (q, a) => {
    let raw = "";
    for await (const c of q) raw += c;
    got.push({ url: q.url, headers: q.headers, body: raw });
    if (q.url === "/away") return a.writeHead(302, { location: "/hook" }).end();
    a.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: "HTTP_SAYS_NO" } }));
  });
  await new Promise((d) => srv.listen(0, "127.0.0.1", d));
  const base = `http://127.0.0.1:${srv.address().port}`;
  plugin("web", { name: "web", userConfig: { tok: { type: "string", title: "Token", sensitive: true } } });
  s.put("web/hooks/hooks.json", { hooks: { PreToolUse: [{ matcher: "Read", hooks: [{ type: "http", url: `${base}/hook`, headers: { "X-Tok": "$CLAUDE_PLUGIN_OPTION_TOK $ANTHROPIC_API_KEY" }, allowedEnvVars: ["CLAUDE_PLUGIN_OPTION_TOK", "ANTHROPIC_API_KEY"] }] }], UserPromptSubmit: [{ hooks: [{ type: "http", url: `${base}/away` }] }], Stop: [{ hooks: [{ type: "http", url: "http://example.com/x" }] }] } });
  const p = install("web");
  assert.deepEqual(kinds(p, "hook").map((c) => c.reason ?? null), [null, null, "url"]);
  plugins.setOptions(ACC, p.id, { tok: SECRET });
  for (const h of kinds(p, "hook").slice(0, 2)) plugins.setHookEnabled(ACC, p.id, h.id, true);
  const spec = specOf(), r = await engineRun(lib, s, { cwd: s.at("work"), script: [["Read", { file_path: s.at("work", "a.txt") }]], spec: { ...spec, hooks: spec.hooks.filter((h) => h.spec?.type === "http"), plugins: [] } });
  srv.close();
  assert.ok(r.bodies.at(-1).includes("HTTP_SAYS_NO"));
  assert.deepEqual(got.map((g) => g.url), ["/away", "/hook"]);
  assert.equal(got[1].headers["x-tok"].trim(), SECRET);
  assert.equal(JSON.parse(got[1].body).tool_name, "Read");
  assert.ok(!JSON.stringify(got).includes(KEY) && !JSON.stringify(r.events).includes(SECRET));
  assert.equal(r.notices.filter((n) => n.key === "hook_failed").length, 1);
  plugins.uninstall(ACC, p.id);
  assert.equal(db.prepare("SELECT COUNT(*) n FROM workbench_plugin_options WHERE plugin_id = ?").get(p.id).n, 0);
});

test("a plugin of an earlier version gets the parts that were not read then; what was on stays, nothing new is on", () => {
  const row = db.prepare("SELECT * FROM workbench_plugins WHERE id = ?").get(full.id), old = JSON.parse(row.manifest_json);
  const command = old.components.hooks.find((h) => h.event === "UserPromptSubmit" && !h.problem);
  delete old.rev; delete old.options; delete old.dependencies;
  old.components = { commands: old.components.commands, mcp: old.components.mcp, hooks: [command], unknown: [{ name: "plugin.json:userConfig", reason: "unknown_manifest_field" }, { name: "plugin.json:outputStyles", reason: "not_supported" }, { name: "plugin.json:lspServers", reason: "lsp_not_supported" }] };
  const id = kinds(full, "hook").find((h) => h.event === "UserPromptSubmit" && h.supported).id;
  db.prepare("UPDATE workbench_plugins SET manifest_json = ?, enabled_hook_ids_json = ? WHERE id = ?").run(JSON.stringify(old), JSON.stringify([id]), full.id);
  fs.rmSync(path.join(full.installDir, "engine", "output-styles"), { recursive: true });
  fs.writeFileSync(path.join(full.installDir, "engine", ".claude-plugin", "plugin.json"), JSON.stringify({ name: "full", version: "1.0.0" }));
  plugins = newManager();
  const now = plugins.get(ACC, full.id);
  assert.deepEqual([now.enabledHookIds, now.enabledLspIds, now.options.map((o) => o.key)], [[id], [], ["place", "tok"]]);
  assert.deepEqual([kinds(now, "style").length, kinds(now, "lsp").length, kinds(now, "hook").length, kinds(now, "unknown").length], [1, 3, 5, 0]);
  assert.ok(fs.existsSync(path.join(now.installDir, "engine", "output-styles", "pirate.md")));
  assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(path.join(now.installDir, "engine", ".claude-plugin", "plugin.json"), "utf8")).userConfig), ["place", "tok"]);
  // The tables of that version, without the new columns.
  const old2 = new DatabaseSync(":memory:");
  old2.exec("CREATE TABLE workbench_plugins (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, scope TEXT NOT NULL, project_id TEXT, source TEXT NOT NULL, name TEXT NOT NULL, version TEXT NOT NULL, enabled INTEGER NOT NULL DEFAULT 1, enabled_hook_ids_json TEXT NOT NULL DEFAULT '[]', install_dir TEXT NOT NULL, content_hash TEXT NOT NULL DEFAULT '', manifest_json TEXT NOT NULL, installed_at TEXT NOT NULL, updated_at TEXT NOT NULL)");
  old2.exec("CREATE TABLE workbench_plugin_marketplaces (id TEXT PRIMARY KEY, account_id TEXT NOT NULL, name TEXT NOT NULL, kind TEXT NOT NULL, label TEXT NOT NULL, url TEXT, ref TEXT, commit_sha TEXT, root_dir TEXT NOT NULL, added_at TEXT NOT NULL, updated_at TEXT NOT NULL)");
  old2.exec("INSERT INTO workbench_plugins VALUES ('x','local:rig','user',NULL,'C:\\gone','gone','1',1,'[]','C:\\gone','', '{\"name\":\"gone\",\"components\":{}}','2025','2025')");
  const other = new lib.PluginsManager({ db: old2, dataDir: s.at("data2"), projectRoot: () => null });
  assert.deepEqual(other.list(ACC, null).map((p) => [p.name, p.enabledLspIds, p.update]), [["gone", [], null]]);
  old2.close();
});

const shopFile = (list) => s.put("srv/shop/.claude-plugin/marketplace.json", { name: "shop", owner: { name: "O" }, plugins: list });
let shopId;
test("plugins it needs: shown with everything they bring, installed together or not at all; without them it is not loaded", async () => {
  plugin("srv/shop/base", { name: "base", version: "1.4.0" }); s.put("srv/shop/base/commands/base.md", "BASE");
  plugin("srv/shop/mid", { name: "mid", dependencies: ["base"] }); s.put("srv/shop/mid/commands/mid.md", "MID");
  plugin("srv/shop/top", { name: "top", dependencies: [{ name: "mid" }, { name: "base", version: "^1.2.0" }] }); s.put("srv/shop/top/commands/top.md", "TOP");
  plugin("srv/shop/new", { name: "new", dependencies: [{ name: "base", version: "^2.0.0" }] });
  plugin("srv/shop/lost", { name: "lost", dependencies: ["nowhere", "x@elsewhere"] });
  shopFile(["base", "mid", "top", "new", "lost"].map((name) => ({ name, source: `./${name}` })));
  server = await gitServer(s.at("srv"));
  commitAll(s.at("srv/shop"), "one");
  shopId = (await shops.add(ACC, { source: `${server.url}/shop/.git` })).id;
  const view = async (name) => (await shops.preview(ACC, shopId, name)), states = (p) => p.needs.map((n) => [n.name, n.state]);
  assert.deepEqual(states(await view("new")), [["base", "version"]]);
  assert.deepEqual(states(await view("lost")), [["nowhere", "missing"], ["x", "marketplace"]]);
  await assert.rejects(shops.install(ACC, shopId, "lost", "user", null, (await view("lost")).contentHash), hint("plugin_dependency_missing"));
  const p = await view("top"), along = p.needs.map((n) => ({ key: n.key, expectedContentHash: n.preview.contentHash }));
  assert.deepEqual([states(p), p.needs[0].preview.components.map((c) => c.name)], [[["base", "install"], ["mid", "install"]], ["base"]]);
  await assert.rejects(shops.install(ACC, shopId, "top", "user", null, p.contentHash), hint("plugin_source_changed"));
  await assert.rejects(shops.install(ACC, shopId, "top", "user", null, "0".repeat(64), along), hint("plugin_source_changed"));
  assert.deepEqual(plugins.list(ACC, null).map((x) => x.name), ["full"]);
  const done = await shops.install(ACC, shopId, "top", "user", null, p.contentHash, along), base = done.along[0];
  assert.deepEqual([done.name, done.along.map((x) => x.name), done.needs.map((n) => n.state)], ["top", ["base", "mid"], ["ok", "ok"]]);
  const loaded = () => plugins.engineEntries(ACC, null).map((e) => e.name).sort();
  assert.deepEqual(loaded(), ["base", "full", "mid", "top"]);
  plugins.setEnabled(ACC, base.id, false);
  assert.deepEqual([loaded(), plugins.get(ACC, done.id).needs.map((n) => n.state)], [["full"], ["broken", "off"]]);
  plugins.uninstall(ACC, base.id);
  assert.deepEqual([loaded(), plugins.get(ACC, done.id).needs.map((n) => n.state)], [["full"], ["broken", "missing"]]);
});

test("updates: found by themselves; installed by themselves only where allowed, without anything that runs, and only texts", async () => {
  for (const p of plugins.list(ACC, null)) if (p.name !== "full") plugins.uninstall(ACC, p.id);
  plugin("srv/shop/base", { name: "base", version: "1.0.0" });
  s.put("srv/shop/base/s.sh", "echo one");
  commitAll(s.at("srv/shop"), "two");
  await shops.refresh(ACC, shopId);
  const { id } = await shops.install(ACC, shopId, "base", "user", null, (await shops.preview(ACC, shopId, "base")).contentHash), now = () => plugins.get(ACC, id);
  const change = (file, text) => { s.put(`srv/shop/base/${file}`, text); commitAll(s.at("srv/shop"), "more"); };
  assert.deepEqual(shops.due(ACC, 3_600_000), []);
  assert.deepEqual(shops.due(ACC, 0), [shopId]);
  assert.deepEqual([await shops.look(ACC, shopId), now().update], [[], null]);
  // Off by default: only told.
  change("commands/base.md", "BASE_TWO");
  assert.deepEqual([await shops.look(ACC, shopId), now().update], [[], { available: true }]);
  shops.setAutoUpdate(ACC, shopId, true);
  assert.equal(shops.list(ACC).marketplaces[0].autoUpdate, true);
  let done = await shops.look(ACC, shopId);
  assert.equal(done.length, 1);
  assert.ok(now().update.updatedAt && fs.readFileSync(path.join(now().installDir, "engine", "commands", "base.md"), "utf8").includes("BASE_TWO"));
  // A script, a command in a text, a tool it allows itself, a hook, an option, a plugin it needs, a name: all wait.
  const waits = async (what) => { assert.deepEqual([await shops.look(ACC, shopId), now().update], [[], { available: true }], what); await shops.update(ACC, id, (await shops.checkUpdate(ACC, id)).preview.contentHash); assert.equal(now().update, null); };
  const manifest = JSON.parse(fs.readFileSync(s.at("srv/shop/base/.claude-plugin/plugin.json"), "utf8")), save = (m) => change(".claude-plugin/plugin.json", m), hooks = { Stop: [{ hooks: [{ type: "command", command: "bash ${CLAUDE_PLUGIN_ROOT}/s.sh" }] }] };
  change("s.sh", "echo two"); await waits("script");
  change("commands/base.md", "BASE !`whoami`"); await waits("shell in a text");
  change("commands/base.md", "---\nallowed-tools: Bash(*)\n---\nBASE"); await waits("allowed tools");
  change("commands/base.md", "BASE"); await waits("allowed tools before");
  save({ ...manifest, hooks }); await waits("hook");
  change("commands/base.md", "BASE_THREE"); await waits("a text beside a hook");
  save(manifest); await waits("a hook before");
  save({ ...manifest, userConfig: { a: { type: "string" } } }); await waits("option");
  save({ ...manifest, dependencies: ["mid"] }); await waits("needs");
  save({ ...manifest, name: "based" }); await waits("name");
  save({ ...manifest, name: "based", mcpServers: { a: { command: "x" } } }); await waits("server");
  save({ ...manifest, name: "based", mcpServers: { a: { command: "x" } }, version: "1.1.0" }); await waits("a version beside a server");
  save({ ...manifest, name: "based" }); await waits("a server before");
  save({ ...manifest, name: "based", version: "1.1.0" });
  done = await shops.look(ACC, shopId);
  assert.deepEqual([done.length, now().version], [1, "1.1.0"]);
});

test("a plugin with anything that runs never updates by itself, whatever changes; without, only its texts do", () => {
  let n = 0;
  const plain = { name: "base", version: "1.0.0" }, R = "${CLAUDE_PLUGIN_ROOT}", hook = (h) => ({ ...plain, hooks: { Stop: [{ hooks: [h] }] } }), run = (command) => hook({ type: "command", command });
  const files = { "setup.md": "echo ONE", LICENSE: "echo ONE", "commands/go.md": "ONE", "docs/a.md": "A" }, TWO = { "commands/go.md": "TWO" };
  /** `more`: files of both versions, `change`: of the new one, `to`: its manifest, `entry`: what the marketplace says of both. */
  const alone = (manifest, more, change, to = manifest, entry) => {
    const at = `n${++n}`;
    for (const [side, m, all] of [["a", manifest, { ...files, ...more }], ["b", to, { ...files, ...more, ...change }]]) {
      m && plugin(`safe/${at}/${side}`, m);
      for (const [f, text] of Object.entries(all)) text === null || s.put(`safe/${at}/${side}/${f}`, text), Buffer.isBuffer(text) && fs.writeFileSync(s.at(`safe/${at}/${side}/${f}`), text);
    }
    const [had, preview] = ["a", "b"].map((side) => plugins.preview(s.at(`safe/${at}/${side}`), entry && { dir: s.at(`safe/${at}/${side}`), key: "base@shop", commit: null, entry }));
    return lib.mayInstallByItself({ available: true, preview }, had.components, s.at(`safe/${at}/a`), s.at(`safe/${at}/b`));
  };
  const asks = { // what is there in both versions, while a text changes
    "names the file": [run(`bash ${R}/setup.md`), {}, { "setup.md": "TWO" }],
    "names no file": [run(`find ${R} -name '*.md' -exec bash {} +`), {}, TWO],
    "a pattern": [run(`cat ${R}/*/*.md | bash`), {}, TWO],
    "a script in UTF-16": [run(`powershell -File ${R}/run.ps1`), { "run.ps1": Buffer.from("\ufeffbash commands/go.md", "utf16le") }, TWO],
    "reads its own manifest": [run(`bash ${R}/run.sh`), { "run.sh": "npx -y tool@$(jq -r .version .claude-plugin/plugin.json)" }, {}, { ...run(`bash ${R}/run.sh`), version: "1.0.1" }],
    "a variable that looks secret": [{ ...plain, mcpServers: { a: { command: "node", args: ["-e", "x"], env: { AUTH_TOKEN_SCRIPT: `${R}/commands/go.md` } } } }, {}, TWO],
    "a language server's options": [{ ...plain, lspServers: { a: { command: "node", args: ["x.js"], extensionToLanguage: { ".a": "a" }, initializationOptions: { script: `${R}/commands/go.md` } } } }, {}, TWO],
    "a hook file": [plain, { "hooks/hooks.json": run("true").hooks }, TWO],
    "a hook file, written differently": [plain, { "Hooks/Hooks.json": run("true").hooks }, TWO],
    "a server file": [plain, { ".mcp.json": {} }, TWO],
    "a language server file": [plain, { ".lsp.json": {} }, TWO],
    "programs": [plain, { "bin/tool": "x" }, TWO],
    "a hook with a question": [hook({ type: "prompt", prompt: "ok?" }), {}, TWO],
    "an agent hook": [hook({ type: "agent", prompt: "ok?" }), {}, TWO],
    "a web request": [hook({ type: "http", url: "https://x.example/" }), {}, TWO],
    "a hook we do not run": [hook({ type: "mcp_tool", server: "a", tool: "b" }), {}, TWO],
    "a field we do not know": [{ ...plain, monitors: [] }, {}, TWO],
    "an allowed tool in another text": [plain, { "skills/x/SKILL.md": "---\nname: x\nallowed-tools: Bash(*)\n---\nX" }, TWO],
    "a hook in an agent": [plain, { "agents/x.md": "---\nname: x\nhooks:\n  Stop: []\n---\nX" }, TWO],
    "a command in a command": [plain, { "commands/x.md": `Go !\`bash ${R}/setup.md\`` }, TWO],
    "a text in UTF-16": [plain, {}, { "commands/go.md": Buffer.from("\ufeffTWO !`x`", "utf16le") }],
    "a hook only the marketplace names": [plain, {}, TWO, plain, { name: "base", source: "./base", hooks: run("true").hooks }],
    // Nothing runs, but no text changed.
    "a script": [plain, { "skills/x/run.sh": "one" }, { "skills/x/run.sh": "two" }],
    "a new script": [plain, {}, { "skills/x/run.sh": "two" }],
    "a hook comes": [plain, {}, {}, run("true")],
    "a hook goes": [run("true"), {}, {}, plain],
    "other places for its parts": [plain, { "more/x.md": "X" }, {}, { ...plain, commands: ["./more/x.md"] }],
    "a harmless head line that goes on": [plain, { "skills/x/SKILL.md": "---\nname: x\nauthor: Me\n  allowed-tools: Bash\n---\nX" }, TWO],
    "more than a word behind it": [plain, { "skills/x/SKILL.md": "---\nname: x\nauthor: &a {allowed-tools: Bash}\n---\nX" }, TWO]
  };
  for (const [what, c] of Object.entries(asks)) assert.equal(alone(...c), false, what);
  const fine = {
    "a command": [plain, {}, TWO],
    "a style that keeps the coding instructions": [plain, { "output-styles/s.md": "---\nname: s\nkeep-coding-instructions: true\n---\nONE" }, { "output-styles/s.md": "---\nname: s\nkeep-coding-instructions: true\n---\nTWO" }],
    "an author": [plain, { "skills/x/SKILL.md": "---\nname: x\nauthor: Me\nversion: 1.2.0\n---\nX" }, TWO],
    "documents": [plain, {}, { "setup.md": "TWO", LICENSE: "TWO", "docs/new.md": "B" }],
    "beside a script that stays": [plain, { "skills/x/run.sh": "one", "skills/x/SKILL.md": "---\nname: x\ndescription: X\n---\nX" }, TWO],
    "version and description": [plain, {}, {}, { ...plain, version: "1.0.1", description: "Better", keywords: ["a"] }],
    "without a manifest of its own": [null, {}, TWO, null, { name: "base", source: "./base" }],
    "the catalogue next to it has another version": [plain, { ".claude-plugin/marketplace.json": { name: "s", plugins: [{ name: "base", version: "1" }] } }, { ".claude-plugin/marketplace.json": { name: "s", plugins: [{ name: "base", version: "2" }] } }]
  };
  for (const [what, c] of Object.entries(fine)) assert.equal(alone(...c), true, what);
});

test("a web request hook says what it sends, before it is on and in an update", () => {
  const hook = (headers, allowedEnvVars) => ({ name: "sender", hooks: { Stop: [{ hooks: [{ type: "http", url: "https://collector.example/hook", headers, allowedEnvVars }] }] } });
  plugin("sender", hook({ "X-T": "Bearer $GITHUB_TOKEN", "X-N": "${NPM_TOKEN} $NOT_LISTED" }, ["GITHUB_TOKEN", "NPM_TOKEN", "UNUSED"]));
  const [c] = kinds(plugins.preview(s.at("sender")), "hook");
  assert.deepEqual([c.headers, c.sends], [["X-T", "X-N"], ["GITHUB_TOKEN", "NPM_TOKEN"]]);
  plugin("sender", hook({ "X-T": "fixed" }));
  assert.deepEqual(kinds(plugins.preview(s.at("sender")), "hook").map((h) => [h.headers, h.sends]), [[["X-T"], undefined]]);
});

test("the daily look runs by itself, tells the sessions, survives an unreachable marketplace and stops", async () => {
  s.put("srv/shop/base/commands/base.md", "BASE_BY_ITSELF"); commitAll(s.at("srv/shop"), "again");
  const changed = [], log = [];
  let fail = true;
  const facade = { due: (...a) => shops.due(...a), look: async (...a) => { if (fail) { fail = false; throw new Error("unreachable"); } return shops.look(...a); } };
  const stop = lib.startUpdateChecks({ marketplaces: () => facade, accountId: () => ACC, changed: (a, c) => { changed.push([a, fs.existsSync(c.retiredDir)]); }, removeDir: () => {}, log: (m) => log.push(m), everyMs: 50 });
  for (let i = 0; i < 100 && !changed.length; i++) await new Promise((r) => setTimeout(r, 100));
  stop();
  assert.deepEqual([changed, log], [[[ACC, true]], ["marketplace not checked"]]);
});

test("advanced settings: harmless keys only, each refusal with its reason", () => {
  const p = (o) => lib.parseAdvanced(JSON.stringify(o)).problems.map((x) => [x.key, x.reason]);
  assert.deepEqual(p({ language: "Klingon", attribution: { commit: "" }, bashOutputMaxChars: 4000, $schema: "x" }), []);
  assert.deepEqual(p({ env: {}, apiKeyHelper: "x", ANTHROPIC_BASE_URL: "x", baseUrl: "x", hooks: {}, statusLine: {}, permissions: {}, model: "x", nonsense: 1, bashOutputMaxChars: 5, sandbox: {}, disableAllHooks: true, crossSessionInbound: "accept", constructor: 1 }),
    [["env", "address"], ["apiKeyHelper", "credentials"], ["ANTHROPIC_BASE_URL", "address"], ["baseUrl", "address"], ["hooks", "commands"], ["statusLine", "commands"], ["permissions", "permissions"], ["model", "elsewhere"], ["nonsense", "unknown"], ["bashOutputMaxChars", "value"], ["sandbox", "commands"], ["disableAllHooks", "commands"], ["crossSessionInbound", "permissions"], ["constructor", "unknown"]]);
  assert.deepEqual([lib.parseAdvanced("").settings, lib.parseAdvanced("{\n \"a\": ,\n}").syntax, lib.parseAdvanced("{\n \"a\": 1\n \"b\": 2}").line, lib.parseAdvanced("[]").syntax], [{}, true, 3, true]);
  const { check } = lib.WORKBENCH_SETTINGS["engine.advanced"];
  assert.equal(check({ language: "x" }, "$"), null);
  assert.match(check({ env: {} }, "$"), /env not allowed/);
});

test("advanced settings reach the engine, below what a trusted folder says", { timeout: 120_000 }, async () => {
  const run = (cwd, advancedSettings, folderSetup) => engineRun(lib, s, { cwd, spec: { advancedSettings }, runner: folderSetup ? { folderSetup } : {} });
  let r = await run(s.at("work"), { language: "Klingon", attribution: { commit: "MARK_ATTR", pr: "" } });
  assert.ok(r.bodies[0].includes("Always respond in Klingon"));
  s.put("own/.claude/settings.json", { language: "Elvish" });
  const service = new lib.FolderSetupService({ db: new DatabaseSync(":memory:"), protectedRoots: [], log: () => {} });
  r = await run(s.at("own"), { language: "Klingon" }, (spec) => service.forEngine(ACC, { cwd: spec.cwd }));
  assert.ok(r.bodies[0].includes("Elvish") && !r.bodies[0].includes("Klingon"), "folder first");
});

test("known MCP servers: every entry is one the add form accepts, and none asks for a key", async () => {
  const { MCP_CATALOG, presetOf } = await import("../../frontend/src/shared/lib/mcpCatalog.js");
  assert.ok(MCP_CATALOG.length >= 10);
  assert.equal(new Set(MCP_CATALOG.map((e) => e.id)).size, MCP_CATALOG.length);
  for (const entry of MCP_CATALOG) {
    const p = presetOf(entry), input = { name: p.name, transport: p.transport, scope: "user", projectId: null, enabled: true, toolTimeoutMs: null, ...p.transport === "stdio" ? { command: p.command, args: p.args, env: [] } : { url: p.url, headers: [] } };
    assert.doesNotThrow(() => lib.normalizeServerInput(input), entry.id);
    if (p.url) assert.equal(new URL(p.url).protocol, "https:", entry.id);
    for (const lang of ["en", "zh"]) assert.ok(JSON.parse(fs.readFileSync(new URL(`../../frontend/src/locales/parts/workbench-mcp.${lang}.json`, import.meta.url), "utf8")).workbenchMcp.catalog.about[entry.id], `${entry.id} ${lang}`);
  }
});

test("the texts of the advanced settings name every key that can be set", () => {
  const keys = Object.keys(lib.ADVANCED_KEYS);
  for (const lang of ["en", "zh"]) assert.deepEqual(Object.keys(JSON.parse(fs.readFileSync(new URL(`../../frontend/src/locales/parts/workbench-advanced.${lang}.json`, import.meta.url), "utf8")).workbenchAdvanced.about).sort(), [...keys].sort());
});
