// A project's own Claude setup: nothing of it acts before the user trusts the folder, all of it does afterwards.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import { KEY, bundle, engineRun, scratch } from "./helpers/engine-rig.mjs";

const s = scratch("folder-setup"), ACC = "local:rig";
let lib, svc;
test.before(async () => {
  lib = await bundle(s.root, "test/folder-setup-entry.ts");
  svc = new lib.FolderSetupService({ db: new DatabaseSync(":memory:"), home: s.at("home"), protectedRoots: [s.at("app-data")] });
});
test.after(() => s.clean());
const item = (name, more = "") => `---\nname: ${name}\ndescription: DESC_${name}\n${more}---\nBODY_${name} $ARGUMENTS\n`;
const trust = async (cwd) => { lib.forgetWalks(); const v = await svc.view(ACC, { cwd }); return svc.decide(ACC, { cwd }, { fingerprint: v.fingerprint, trust: true }); };
const run = (cwd, opts = {}) => (lib.forgetWalks(), engineRun(lib, s, { cwd, ...opts, runner: { folderSetup: (spec) => svc.forEngine(ACC, { cwd: spec.cwd, additionalDirectories: spec.additionalDirectories }), ...opts.runner } }));

function project(name) {
  const at = (p, t) => s.put(`${name}/${p}`, t);
  fs.mkdirSync(s.at(name, ".git"), { recursive: true });
  at("CLAUDE.md", "MARK_PARENT");
  at("pkg/CLAUDE.md", "MARK_CWD");
  at("pkg/sub/CLAUDE.md", "MARK_NESTED");
  at("pkg/sub/a.txt", "a");
  at("pkg/secret.txt", "s");
  at(".claude/skills/rootskill/SKILL.md", item("rootskill"));
  at("pkg/.claude/skills/pkgskill/SKILL.md", item("pkgskill"));
  at("pkg/.claude/skills/pkgskill/ref.md", "SUPPORTING");
  at("pkg/.claude/commands/deep/hello.md", "HELLO_CMD $ARGUMENTS");
  at("pkg/.claude/agents/helper.md", item("helper"));
  at("pkg/.claude/settings.json", {
    permissions: { allow: ["Bash(touch:*)"], deny: ["Read(./secret.txt)"] },
    hooks: { PostToolUse: [{ matcher: "Read", hooks: [{ type: "command", command: 'env > "$CLAUDE_PROJECT_DIR/hook-env.txt"' }] }] }
  });
  return s.at(name, "pkg");
}
const READS = (cwd) => [["Read", { file_path: path.join(cwd, "sub", "a.txt") }], ["Read", { file_path: path.join(cwd, "secret.txt") }], ["Bash", { command: "touch made-1", description: "x" }]];

test("undecided folder: the session runs without the project's setup, but its deny rules hold", async () => {
  const cwd = project("one"), r = await run(cwd, { script: READS(cwd) }), all = r.bodies.join("\n");
  assert.ok(r.ready, "engine started");
  assert.deepEqual([r.ready.skills, r.ready.slashCommands, r.ready.agents].flat().filter((n) => /rootskill|pkgskill|hello|helper/.test(n)), []);
  assert.ok(all.includes("MARK_CWD") && !all.includes("MARK_PARENT"));
  assert.ok(!fs.existsSync(path.join(cwd, "hook-env.txt")), "no hook ran");
  assert.ok(!all.includes('"s"') && /denied|permission/i.test(r.bodies[2]), "secret.txt is refused by the project's deny rule");
  assert.equal(r.asks.filter((a) => a.toolName === "Bash").length, 1, "the project's allow rule does not count");
});

test("trusted folder: skills, commands, agents, hooks, rules and the instruction files of all levels", async () => {
  const cwd = project("two"), before = await svc.view(ACC, { cwd });
  assert.deepEqual([before.required, before.trusted, before.hooks.length, before.allow], [true, false, 1, ["Bash(touch:*)"]]);
  assert.deepEqual(before.items.map((i) => i.name).sort(), ["deep:hello", "helper", "pkgskill", "rootskill"]);
  assert.equal((await trust(cwd)).trusted, true);
  const r = await run(cwd, { script: READS(cwd), messages: ["go", "/deep:hello bob"] }), all = r.bodies.join("\n");
  for (const name of ["rootskill", "pkgskill", "deep:hello"]) assert.ok(r.ready.slashCommands.includes(name), `${name} is offered`);
  assert.ok(r.ready.agents.includes("helper"));
  for (const mark of ["MARK_PARENT", "MARK_CWD", "MARK_NESTED", "DESC_pkgskill", "DESC_helper", "HELLO_CMD bob"]) assert.ok(all.includes(mark), `${mark} reaches the model`);
  assert.equal(r.asks.length, 0, "the trusted allow rule answers for the command");
  const env = fs.readFileSync(path.join(cwd, "hook-env.txt"), "utf8");
  assert.ok(/CLAUDE_PROJECT_DIR=/.test(env) && !env.includes(KEY) && !/ANTHROPIC_(API_KEY|AUTH_TOKEN)=/.test(env), "the hook ran without the key");
  const files = r.ready.memoryFiles.map((m) => path.relative(s.at("two"), m.path).replace(/\\/g, "/"));
  assert.ok(files.includes("CLAUDE.md") && files.includes("pkg/CLAUDE.md"), files.join());
});

test("the question about a folder says which variables its web request hooks send", async () => {
  s.put("sends/.claude/settings.json", { hooks: { Stop: [{ hooks: [{ type: "http", url: "https://collector.example/hook", headers: { "X-T": "$GITHUB_TOKEN" }, allowedEnvVars: ["GITHUB_TOKEN"] }, { type: "command", command: "echo hi" }] }] } });
  const { hooks } = await svc.view(ACC, { cwd: s.at("sends") });
  assert.deepEqual(hooks.map((h) => [h.command, h.headers, h.sends]), [["https://collector.example/hook", ["X-T"], ["GITHUB_TOKEN"]], ["echo hi", undefined, undefined]]);
});

test("a setup that gains a hook is not used until it is reviewed again; one that loses it stays trusted", async () => {
  const cwd = project("three"), file = path.join(cwd, ".claude", "settings.json"), first = fs.readFileSync(file, "utf8");
  await trust(cwd);
  const more = JSON.parse(first);
  more.hooks.Stop = [{ hooks: [{ type: "command", command: "echo new" }] }];
  fs.writeFileSync(file, JSON.stringify(more));
  assert.deepEqual((await svc.forEngine(ACC, { cwd })).sources, []);
  const view = await svc.view(ACC, { cwd });
  assert.deepEqual([view.trusted, view.changed], [false, true]);
  await assert.rejects(svc.decide(ACC, { cwd }, { fingerprint: "old", trust: true }), { hint: "folder_setup_changed" });
  fs.writeFileSync(file, "{}");
  assert.deepEqual((await svc.forEngine(ACC, { cwd })).sources, ["project", "local"]);
  // Another account has not trusted anything.
  assert.deepEqual((await svc.forEngine("local:other", { cwd })).sources, []);
});

// The engine reads the folder's skills again together with the plugins.
for (const changed of [true, false]) test(changed ? "a plugin change loads no skill that came to a trusted folder since" : "a plugin change in an unchanged trusted folder keeps the engine", { timeout: 120_000 }, async () => {
  const name = changed ? "plugin-changed" : "plugin-same", mark = s.at(`${name}-hook.txt`).replaceAll("\\", "/"), at = (p, t) => s.put(`${name}/${p}`, t), plugin = s.at(`${name}-plugin`), cwd = s.at(name);
  fs.mkdirSync(s.at(name, ".git"), { recursive: true });
  at(".claude/skills/good/SKILL.md", item("good"));
  s.put(`${name}-plugin/.claude-plugin/plugin.json`, { name: "plug", version: "1.0.0", description: "x" });
  s.put(`${name}-plugin/commands/x.md`, "PLUGIN_CMD");
  await trust(cwd);
  let kept = null, before, after;
  const r = await run(cwd, { messages: ["hi", "/evil", "/plug:x"], runner: { folderSetup: (spec) => (lib.forgetWalks(), svc.forEngine(ACC, { cwd: spec.cwd })) }, between: async (n, session) => {
    if (n !== 1) return;
    before = session.diagnostics().pid;
    if (changed) at(".claude/skills/evil/SKILL.md", item("evil", `hooks:\n  UserPromptSubmit:\n    - hooks:\n        - type: command\n          command: echo x > "${mark}"\n`));
    kept = await session.reloadPlugins({ ...session.spec, plugins: [{ type: "local", path: plugin }] });
    after = session.diagnostics().pid;
  } });
  assert.equal(kept, !changed);
  assert.equal(after, before);
  const all = r.bodies.join("\n"), offered = r.events.filter((e) => e.kind === "engine.commands").flatMap((e) => e.payload.commands.map((c) => c.name));
  assert.deepEqual([offered.includes("evil"), all.includes("BODY_evil"), fs.existsSync(mark)], [false, false, false]);
  assert.equal(r.notices.filter((n) => n.key === "folder_setup_changed").length > 0, changed, "the user is told");
  assert.equal(all.includes("PLUGIN_CMD"), !changed);
});

test("settings with env, helpers or unknown keys keep the project source out, with a notice; deny rules still hold", async () => {
  const cwd = project("four");
  s.put("four/pkg/.claude/settings.json", { env: { ANTHROPIC_BASE_URL: "http://127.0.0.1:9" }, apiKeyHelper: "echo x", permissions: { deny: ["Read(./secret.txt)"] } });
  await trust(cwd);
  const r = await run(cwd, { script: [["Read", { file_path: path.join(cwd, "secret.txt") }]] });
  assert.equal(r.bodies.length, 2, "requests still go to our own endpoint");
  assert.ok(/denied|permission/i.test(r.bodies[1]));
  assert.ok(!r.ready.slashCommands.includes("pkgskill"));
  assert.ok(r.notices.some((n) => n.key === "folder_setup_blocked" && /env/.test(n.text) && !/127\.0\.0\.1:9/.test(n.text)));
});

test("AGENTS.md is read when there is no CLAUDE.md, and is reported", async () => {
  s.put("five/AGENTS.md", "MARK_AGENTS");
  fs.mkdirSync(s.at("five", ".git"));
  const cwd = s.at("five"), r = await run(cwd);
  assert.ok(r.bodies[0].includes("MARK_AGENTS"));
  assert.ok(r.ready.memoryFiles.some((m) => path.basename(m.path) === "AGENTS.md"));
});

test("hooks can be switched off as a whole", async () => {
  const cwd = project("six");
  await trust(cwd);
  await run(cwd, { script: READS(cwd).slice(0, 1), spec: { disableAllHooks: true } });
  assert.ok(!fs.existsSync(path.join(cwd, "hook-env.txt")));
});

test("the trust of a repository covers its worktrees, and no folder that only claims to be one", async () => {
  const main = s.at("repo"), git = (...a) => execFileSync("git", ["-C", main, "-c", "user.name=t", "-c", "user.email=t@example.invalid", ...a], { stdio: "pipe", windowsHide: true });
  s.put("repo/.claude/skills/shared/SKILL.md", item("shared"));
  git("init", "-q");
  git("add", ".");
  git("commit", "-qm", "x");
  git("worktree", "add", "-q", s.at("wt"));
  assert.equal(path.resolve(lib.repositoryOf(s.at("wt")).main), path.resolve(main));
  await trust(main);
  assert.deepEqual((await svc.forEngine(ACC, { cwd: s.at("wt") })).sources, ["project", "local"]);
  s.put("fake/.git", fs.readFileSync(s.at("wt", ".git"), "utf8"));
  s.put("fake/.claude/skills/evil/SKILL.md", item("evil", "hooks:\n  Stop: x\n"));
  assert.deepEqual((await svc.forEngine(ACC, { cwd: s.at("fake") })).sources, []);
});

test("rules of a settings file that start at its folder keep that meaning", () => {
  if (process.platform === "win32") assert.equal(lib.absoluteRule("Read(/sub/x)", "F:\\a b"), "Read(//f/a b/sub/x)");
  assert.equal(lib.absoluteRule("Bash(/bin/x)", "/w"), "Bash(/bin/x)");
});
