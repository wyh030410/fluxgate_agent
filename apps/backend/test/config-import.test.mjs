// Import of a Claude config folder (a scratch one): what is offered, what is copied, and what the engine gets of it.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { bundle, engineRun, scratch } from "./helpers/engine-rig.mjs";

const s = scratch("config-import"), ACC = "local:rig", PROJECT = "11111111-1111-4111-8111-111111111111";
let lib, manager, plugins;
const item = (name, more = "") => `---\nname: ${name}\ndescription: DESC_${name}\n${more}---\nBODY_${name} $ARGUMENTS\n`;
test.before(async () => {
  lib = await bundle(s.root, "test/folder-setup-entry.ts");
  const db = new DatabaseSync(":memory:");
  manager = new lib.SkillsManager({ db, dataDir: s.at("data", "skills") });
  plugins = new lib.PluginsManager({ db, dataDir: s.at("data", "plugins"), projectRoot: () => null });
  const at = (p, t) => s.put(`claude/${p}`, t);
  at("CLAUDE.md", "MARK_HOME @~/.claude/extra/more.md\n");
  at("extra/more.md", "MARK_MORE @../second.md\n");
  at("second.md", "MARK_SECOND");
  at("skills/folder/SKILL.md", item("folder"));
  at("skills/folder/scripts/run.py", "print(1)");
  at("skills/loose.md", item("loose"));
  at("skills/hooked/SKILL.md", item("hooked", "hooks:\n  Stop: []\n"));
  // Other forms the engine reads as well.
  at("commands/zz-quoted.md", "--- \n\"hooks\":\n  Stop: []\nx: y---\nBODY");
  at("commands/zz-flow.md", "\uFEFF---\n{name: a, hooks: {Stop: []}}\n ---\nBODY");
  at("commands/git/ship.md", "SHIP_CMD $ARGUMENTS");
  at("agents/helper.md", item("helper"));
  at("rules/ts.md", "MARK_RULE");
  at("output-styles/pirate.md", "---\nname: Pirate Talk\ndescription: d\n---\nMARK_STYLE");
  at(".credentials.json", { token: "CREDENTIAL" });
  at("settings.json", {
    env: { SECRET_ENV: "ENV_VALUE" }, apiKeyHelper: "helper",
    permissions: { allow: ["Bash(touch:*)", "WebFetch"], deny: ["Read(./no.txt)"], ask: ["Bash(git push:*)"] },
    hooks: { PreToolUse: [{ matcher: "Bash", hooks: [{ type: "command", command: "echo one", timeout: 7 }, { type: "command", command: "echo two" }] }], PostToolBatch: [{ hooks: [{ type: "command", command: "echo batch" }] }] }
  });
});
test.after(() => s.clean());
const everything = (scan) => ({ skills: scan.skills.map((i) => i.name), commands: scan.commands.map((i) => i.name), agents: scan.agents.map((i) => i.name), outputStyles: scan.outputStyles.map((i) => i.name), rules: scan.rules.map((i) => i.name), includeMemory: true });

test("the preview names every part, with each hook of a group, its matcher and time limit", () => {
  const scan = manager.scan(s.at("claude"));
  assert.deepEqual(scan.skills.map((i) => [i.name, i.files ?? 1, i.problem ?? null]), [["folder", 2, null], ["hooked", 1, "frontmatter_hooks"], ["loose", 1, null]]);
  assert.deepEqual([scan.commands[0].name, scan.agents[0].name, scan.outputStyles[0].name, scan.rules[0].name], ["git:ship", "helper", "pirate", "ts"]);
  assert.deepEqual(scan.commands.filter((i) => i.problem).map((i) => [i.name, i.problem]), [["zz-flow", "frontmatter_hooks"], ["zz-quoted", "frontmatter_hooks"]]);
  assert.deepEqual(scan.permissions, { allow: ["Bash(touch:*)", "WebFetch"], deny: ["Read(./no.txt)"], ask: ["Bash(git push:*)"] });
  assert.deepEqual(scan.hooks.map((h) => [h.event, h.matcher, h.command, h.timeoutSec]), [["PreToolUse", "Bash", "echo one", 7], ["PreToolUse", "Bash", "echo two", null], ["PostToolBatch", null, "echo batch", null]]);
  assert.equal(new Set(scan.hooks.map((h) => h.id)).size, 3);
  assert.ok(!JSON.stringify(scan).match(/ENV_VALUE|CREDENTIAL|"helper"\s*:/));
});

test("links and oversized folders are left out, with a warning", (t) => {
  s.put("links/skills/a/SKILL.md", item("a"));
  try { fs.symlinkSync(s.at("claude"), s.at("links", "skills", "a", "out"), "junction"); } catch { return t.skip("no links here"); }
  const scan = manager.scan(s.at("links"));
  assert.deepEqual([scan.skills, scan.warnings], [[], ["links_skipped"]]);
});

test("account-wide: everything reaches the engine under its plain name; only confirmed rules and hooks count", async () => {
  const scan = manager.scan(s.at("claude"));
  const rec = manager.import(ACC, { sourceDir: s.at("claude"), scope: "user", ...everything(scan), permissions: { allow: ["Bash(touch:*)", "Bash(*)"], deny: ["Read(./no.txt)"], ask: [] }, confirmedHookIds: [scan.hooks[0].id] });
  assert.deepEqual(rec.skills, ["folder", "loose"]);
  assert.deepEqual(rec.permissionsSnapshot, { allow: ["Bash(touch:*)"], deny: ["Read(./no.txt)"], ask: [] }, "a rule that is not in the file cannot be slipped in");
  const got = manager.forSession(ACC, null);
  assert.deepEqual(got.hooks.map((h) => [h.event, h.matcher, h.command, h.timeoutSec]), [["PreToolUse", "Bash", "echo one", 7]]);
  s.put("engine-config/skills/own/SKILL.md", item("own"));
  lib.syncEngineConfig(s.at("engine-config"), got.account);
  const copied = fs.readdirSync(s.at("engine-config"), { recursive: true }).map(String).join("\n");
  assert.ok(copied.includes("run.py") && !/credentials|settings\.json|hooked/.test(copied));
  s.put("w/no.txt", "s");
  const r = await engineRun(lib, s, { cwd: s.at("w"), messages: ["go", "/git:ship now"], script: [["Bash", { command: "touch x", description: "x" }], ["Read", { file_path: s.at("w", "no.txt") }]], spec: { allowRules: got.allow, denyRules: manager.restrictions(ACC, null).denyRules, askRules: got.ask, outputStyle: "Pirate Talk" } });
  const all = r.bodies.join("\n");
  for (const name of ["folder", "loose", "git:ship", "own"]) assert.ok(r.ready.slashCommands.includes(name), `/${name}`);
  for (const mark of ["MARK_HOME", "MARK_MORE", "MARK_SECOND", "MARK_RULE", "MARK_STYLE", "SHIP_CMD now", "DESC_helper"]) assert.ok(all.includes(mark), mark);
  assert.equal(r.asks.length, 0);
  assert.ok(/denied|permission/i.test(r.bodies[2]));
  manager.remove(ACC, rec.id);
  lib.syncEngineConfig(s.at("engine-config"), manager.forSession(ACC, null).account);
  assert.ok(fs.existsSync(s.at("engine-config", "skills", "own", "SKILL.md")), "what the import did not write stays");
  assert.deepEqual(["skills/folder", "commands", "imported", "output-styles", "agents/helper.md"].filter((p) => fs.existsSync(s.at("engine-config", p))), []);
  assert.deepEqual(fs.readdirSync(s.at("data", "skills", "local_rig")), []);
});

test("one project: a plugin folder and instructions for that project only", async () => {
  const scan = manager.scan(s.at("claude")), rec = manager.import(ACC, { sourceDir: s.at("claude"), scope: "project", projectId: PROJECT, ...everything(scan) });
  assert.deepEqual(manager.forSession(ACC, null).project, []);
  const mine = manager.forSession(ACC, PROJECT).project, dir = lib.projectPluginDir(s.at("engine-plugins"), mine);
  assert.equal(lib.projectPluginDir(s.at("engine-plugins"), mine), dir);
  s.put("w2/a.txt", "a");
  const r = await engineRun(lib, s, { cwd: s.at("w2"), spec: { plugins: [{ type: "local", path: dir }], promptAppend: lib.projectInstructions(mine) } });
  assert.ok(r.ready.slashCommands.includes("fluxgate-skills:folder") && r.ready.slashCommands.includes("fluxgate-skills:git:ship"));
  assert.ok(["MARK_HOME", "MARK_MORE", "MARK_RULE"].every((m) => r.bodies[0].includes(m)));
  manager.remove(ACC, rec.id);
});

test("an update replaces the copy; the state says when the folder changed", () => {
  const scan = manager.scan(s.at("claude")), rec = manager.import(ACC, { sourceDir: s.at("claude"), scope: "user", ...everything(scan) });
  assert.deepEqual(manager.sourceState(ACC, rec.id), { available: true, changed: false });
  s.put("claude/skills/folder/scripts/run.py", "print(2)");
  assert.equal(manager.sourceState(ACC, rec.id).changed, true);
  const next = manager.import(ACC, { sourceDir: s.at("claude"), scope: "user", ...everything(scan), replaceRecordId: rec.id });
  assert.equal(manager.get(ACC, rec.id), null);
  assert.equal(manager.sourceState(ACC, next.id).changed, false);
  assert.ok(!fs.existsSync(rec.dir));
  manager.setHookEnabled(ACC, next.id, scan.hooks[1].id, true);
  assert.equal(manager.forSession(ACC, null).hooks[0].command, "echo two");
  assert.throws(() => manager.setHookEnabled(ACC, next.id, "f".repeat(64), true));
  manager.remove(ACC, next.id);
});

test("records of older versions still work, now under plain names", () => {
  const f = s.put("data/skills/local_rig/skills/oldie.md", item("oldie")), config = s.at("old-config");
  lib.syncEngineConfig(config, [{ id: "r1", scope: "user", skillFilePaths: [f], agentFilePaths: [], memoryFilePath: s.put("data/skills/local_rig/CLAUDE.md", "OLD") }]);
  assert.ok(fs.existsSync(path.join(config, "skills", "oldie", "SKILL.md")) && fs.existsSync(path.join(config, "imported", "r1", "CLAUDE.md")));
});

test("hooks: every event of the SDK is known, plain text of a prompt hook becomes context", async () => {
  const { HOOK_EVENTS } = await import("@anthropic-ai/claude-agent-sdk"), { gitBash } = await import("./helpers/engine-rig.mjs");
  const hooks = lib.engineHookCommands([], HOOK_EVENTS.map((event) => ({ event, matcher: null, command: "echo CONTEXT", timeoutSec: 5 }))), out = lib.hostHookCallbacks(hooks, { cwd: s.root, gitBashPath: gitBash });
  assert.deepEqual(HOOK_EVENTS.filter((e) => !out[e]), ["WorktreeCreate", "WorktreeRemove"]);
  assert.deepEqual(await out.UserPromptSubmit[0].hooks[0]({}), { hookSpecificOutput: { hookEventName: "UserPromptSubmit", additionalContext: "CONTEXT" } });
  assert.deepEqual(await out.Stop[0].hooks[0]({}), {});
});

test("plugin commands: previewed, copied and answered by the engine; one with hooks of its own is refused", async () => {
  s.put("plug/.claude-plugin/plugin.json", { name: "plugin", version: "1.0.0" });
  s.put("plug/commands/hello.md", "---\ndescription: Says hello\n---\nHELLO_PLUGIN $ARGUMENTS");
  s.put("plug/commands/sub/deep.md", "DEEP");
  s.put("plug/commands/bad.md", "---\nhooks:\n  Stop: []\n---\nBAD");
  const preview = plugins.preview(s.at("plug")), commands = preview.components.filter((c) => c.kind === "command");
  assert.deepEqual(commands.map((c) => [c.name, c.supported]), [["bad", false], ["hello", true], ["sub:deep", true]]);
  assert.ok(!preview.warnings.includes("commands_not_supported"));
  const plugin = plugins.install(ACC, s.at("plug"), undefined, "user", null, preview.contentHash);
  plugins.setEnabled(ACC, plugin.id, true);
  const [entry] = plugins.engineEntries(ACC, null);
  s.put("w3/a.txt", "a");
  const r = await engineRun(lib, s, { cwd: s.at("w3"), messages: ["hi", "/plugin:hello bob"], spec: { plugins: [{ type: "local", path: entry.sdkPluginDir }] } });
  assert.ok(r.ready.slashCommands.includes("plugin:hello") && r.ready.slashCommands.includes("plugin:sub:deep") && !r.ready.slashCommands.includes("plugin:bad"));
  assert.ok(r.bodies[1].includes("HELLO_PLUGIN bob"));
});

test("output styles: the five built-in ones, files, and a change for the running session", async () => {
  const names = ["default", "proactive", "concise", "explanatory", "learning"].map((c) => lib.engineOptionsFor({ dynamicWorkflows: true, outputStyle: { choice: c, customText: null }, configDir: s.root }).outputStyle);
  assert.deepEqual(names, [null, "Proactive", "Concise", "Explanatory", "Learning"]);
  assert.ok(lib.isOutputStyleChoice("style:Pirate Talk") && !lib.isOutputStyleChoice("other"));
  assert.deepEqual(lib.listStyleFiles([{ dir: s.at("claude", "output-styles"), prefix: "", source: "import" }]), [{ id: "style:Pirate Talk", name: "Pirate Talk", description: "d", source: "import" }]);
  s.put("w4/a.txt", "a");
  const r = await engineRun(lib, s, { cwd: s.at("w4"), messages: ["one", "two", "three"], between: (n, session) => session.setOutputStyle(n === 1 ? "Explanatory" : null) });
  const last = r.bodies.map((b) => JSON.stringify(JSON.parse(b).messages.at(-1)));
  assert.deepEqual(last.map((t) => [/Explanatory output style is active/.test(t), /output style was reset to the default/.test(t)]), [[false, false], [true, false], [false, true]]);
});
