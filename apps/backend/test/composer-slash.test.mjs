// The message box: slash command table, ranking, typed commands, prompt history, /copy.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const lib = (name) => import(new URL(`../../frontend/src/workbench/lib/${name}.js`, import.meta.url).href);
const { APP_COMMANDS, buildSlashCommands, commandRank, filterCommands, resolveSlash } = await lib("slashCommands");
const { availableActions, runSlashAction, SLASH_ACTIONS } = await lib("slashActions");
const { commandText } = await lib("commandText");
const { caretOnEdge, createPromptHistory, promptEntries } = await lib("promptHistory");
const { assistantReplies } = await lib("sessionText");
const locale = (name) => JSON.parse(fs.readFileSync(new URL(`../../frontend/src/locales/parts/${name}.json`, import.meta.url), "utf8"));

// What Claude Code 2.1.337 reports for a session started like ours (supportedCommands), with one skill, one plugin.
const c = (name, extra = {}) => ({ name, description: `${name} description`, argumentHint: "", aliases: [], builtin: true, ...extra });
const ENGINE = [c("my-skill", { builtin: false, description: "Does a synthetic thing", argumentHint: "<file>" }), c("tools:deploy", { builtin: false }), c("batch"), c("debug"),
  c("code-review", { aliases: ["review"], argumentHint: "[low|high]" }), c("simplify"), c("agents", { description: "(removed)" }), c("clear", { aliases: ["reset", "new"], argumentHint: "[name]" }), c("color"), c("compact"),
  c("config", { argumentHint: "key=value" }), c("context"), c("effort"), c("focus"), c("heapdump"), c("init"), c("mcp", { argumentHint: "[reconnect|enable|disable]" }), c("model"), c("__remote-workflow"), c("workflow-launch-exec"),
  c("design-consent"), c("design"), c("design-sync"), c("design-revoke"), c("rename"), c("security-review"), c("usage", { aliases: ["cost"] })];
// Checked against the engine itself: it answers these with "isn't available in this environment".
const NOT_IN_ENGINE = ["help", "memory", "export", "status", "copy", "branch", "fork", "tasks", "resume", "permissions", "hooks", "skills", "plugin", "rewind", "diff"];
const PAGE = Object.fromEntries(["startRename", "resume", "help", "status", "memory", "tasks", "diff", "export", "model", "effort", "permissions", "plugins", "account", "appearance"].map((name) => [name, () => name]));

test("every offered command is handled by the app or known to the engine", () => {
  const actions = availableActions(PAGE);
  const items = buildSlashCommands({ engine: ENGINE, actions });
  for (const item of items) {
    const typed = resolveSlash(`/${item.name}`, { engine: ENGINE });
    if (typed.kind === "action") assert.ok(actions.has(typed.action), `/${item.name}: action ${typed.action} has a handler`);
    else {
      assert.equal(typed.kind, "message", item.name);
      assert.ok(ENGINE.some((e) => e.name === item.name), `/${item.name} is in the engine's list`);
      assert.ok(!NOT_IN_ENGINE.includes(item.name), item.name);
    }
  }
  const names = items.map((i) => i.name);
  for (const name of ["resume", "memory", "help", "model", "effort", "permissions", "mcp", "tasks", "fork", "copy", "status", "export", "init", "my-skill", "tools:deploy"]) assert.ok(names.includes(name), name);
  for (const name of ["heapdump", "__remote-workflow", "workflow-launch-exec", "design-consent", "design-revoke", "design", "design-sync", "agents", "focus", "color"]) assert.ok(!names.includes(name), `${name} is hidden`);
  assert.equal(new Set(names).size, names.length);
  assert.ok(names.includes("rewind") === !!SLASH_ACTIONS.rewind, "/rewind is offered only when something handles it");
});

test("before the engine started, and before the session exists, only usable commands are offered", () => {
  for (const item of buildSlashCommands({ draft: true, actions: new Set(["config", "help", "model"]) })) {
    const typed = resolveSlash(`/${item.name}`, { draft: true });
    assert.ok(typed.kind === "action" ? ["config", "help", "model"].includes(typed.action) : !NOT_IN_ENGINE.includes(item.name), item.name);
  }
  assert.deepEqual(buildSlashCommands({ app: false, names: ["init", "heapdump", "config", "s1"], skills: ["s1"] }).map((i) => [i.name, i.source]), [["init", "builtin"], ["config", "builtin"], ["s1", "skill"]]);
  // What the folder brings after the engine's list is there too; what the engine left out before is not.
  const late = buildSlashCommands({ app: false, engine: [{ name: "init", builtin: true, aliases: [] }], own: ["hidden-one", "late"], added: ["late", "init"] });
  assert.deepEqual(late.map((i) => [i.name, i.source]), [["init", "builtin"], ["late", "skill"]]);
});

test("typed commands: screens, arguments for the engine, names of the terminal", () => {
  const kind = (text) => { const r = resolveSlash(text, { engine: ENGINE }); return r.kind === "action" ? `${r.action}:${r.arg}` : r.kind; };
  assert.equal(kind("/mcp"), "plugins:");
  assert.equal(kind("/mcp reconnect files"), "message");
  assert.equal(kind("/config"), "config:");
  assert.equal(kind("/config verbose=true"), "message");
  assert.equal(kind("/review 12"), "review:12");
  assert.equal(kind("/branch"), "fork:");
  assert.equal(kind("/new"), "clear:");
  assert.equal(kind("/copy 2"), "copy:2");
  assert.equal(kind("/BTW why?"), "btw:why?");
  assert.equal(kind("/vim"), "unavailable");
  assert.equal(kind("/usr/bin/env is a path"), "message");
  assert.equal(kind("/my-skill a.txt"), "message");
  assert.equal(kind("hello /help"), "message");
  assert.equal(resolveSlash("/plan", { engine: [c("plan")] }).kind, "message", "a command of that name wins over the terminal's");
});

test("/clear, /rename go through slashActions", async () => {
  const calls = [];
  const session = { sendRaw: (t) => calls.push(["raw", t]), simple: (type, args) => calls.push([type, args]) };
  runSlashAction("clear", { session, ui: PAGE, arg: "" });
  runSlashAction("rename", { session, ui: PAGE, arg: "New title" });
  assert.equal(runSlashAction("rename", { session, ui: PAGE, arg: "" }), "startRename");
  assert.equal(runSlashAction("help", { session, ui: PAGE, arg: "" }), "help");
  assert.deepEqual(calls, [["raw", "/clear"], ["session.rename", { title: "New title" }]]);
});

test("ranking: prefix, bare plugin name, other name, inside the name, description", () => {
  const items = [c("undeploy"), c("tools:deploy"), c("ship", { aliases: ["deploy-all"] }), c("release", { description: "Deploy a release" }), c("deploy-now"), c("x")];
  assert.deepEqual(filterCommands(items, "deploy").map((i) => i.name), ["deploy-now", "tools:deploy", "ship", "undeploy", "release"]);
  assert.equal(commandRank(c("model"), "model opus"), null, "with an argument the menu is done");
  assert.equal(filterCommands(items, "").length, items.length);
});

test("built-in commands have a description in both languages; others keep the engine's", () => {
  const zh = locale("workbench-slash.zh").slash.desc, en = locale("workbench-slash.en").slash.desc;
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort());
  for (const item of APP_COMMANDS.filter((i) => !i.hidden)) assert.ok(zh[item.name] && en[item.name], item.name);
  const te = (key) => key.slice("slash.desc.".length) in zh, t = (key) => zh[key.slice("slash.desc.".length)];
  assert.equal(commandText({ ...c("init"), source: "builtin" }, t, te), zh.init);
  assert.equal(commandText({ ...c("init", { description: "mine" }), source: "skill" }, t, te), "mine");
  for (const name of ["docx", "pdf", "pptx", "xlsx", "skill-creator"]) {
    const text = fs.readFileSync(new URL(`../../../resources/builtin-skills/skills/${name}/SKILL.md`, import.meta.url), "utf8");
    const description = /^description: "?(.*)$/m.exec(text)[1];
    assert.ok(zh[name]);
    assert.equal(commandText({ ...c(name, { description }), source: "skill" }, t, te), zh[name]);
    assert.equal(commandText({ ...c(name, { description: "mine" }), source: "skill" }, t, te), "mine");
  }
  assert.deepEqual(Object.keys(locale("workbench-compose.zh").wbCompose), Object.keys(locale("workbench-compose.en").wbCompose));
});

test("prompt history: newest first, the draft comes back", () => {
  const entries = promptEntries([{ type: "user", text: "one" }, { type: "assistant", text: "x" }, { type: "user", text: "two" }, { type: "user", text: "two" }, { type: "user", text: " " }]);
  assert.deepEqual(entries, ["two", "one"]);
  const history = createPromptHistory();
  assert.equal(history.move(1, entries, "draft"), null);
  assert.equal(history.move(-1, entries, "draft"), "two");
  assert.equal(history.move(-1, entries, "two"), "one");
  assert.equal(history.move(-1, entries, "one"), null);
  assert.equal(history.move(1, entries, "one"), "two");
  assert.equal(history.move(1, entries, "two"), "draft");
  assert.equal(caretOnEdge("a\nb", 3, 3, -1), false);
  assert.equal(caretOnEdge("a\nb", 1, 1, -1), true);
  assert.equal(caretOnEdge("a\nb", 3, 3, 1), true);
  assert.equal(caretOnEdge("ab", 0, 1, -1), false);
});

test("/copy takes the replies, newest first", () => {
  const transcript = [{ type: "user", text: "Q", attachments: [{ name: "a.png" }] }, { type: "assistant", messageId: "1", text: "first" }, { type: "assistant", messageId: "2", text: "A" }, { type: "assistant", messageId: "2", text: "B" }, { type: "assistant", messageId: "3", text: "sub", parentToolUseId: "t" }];
  assert.deepEqual(assistantReplies(transcript), ["A\n\nB", "first"]);
});
