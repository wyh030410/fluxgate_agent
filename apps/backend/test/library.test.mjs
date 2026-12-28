// Skills and sub-agents written in the app, which skills count, and what the workflow switch leaves alone.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { DatabaseSync } from "node:sqlite";
import { pathToFileURL } from "node:url";
import { bundle, engineRun, scratch } from "./helpers/engine-rig.mjs";

const s = scratch("library"), ACC = "local:rig";
let lib, manager;
test.before(async () => {
  lib = await bundle(s.root, "test/folder-setup-entry.ts");
  manager = new lib.SkillsManager({ db: new DatabaseSync(":memory:"), dataDir: s.at("data", "skills") });
});
test.after(() => s.clean());
const personal = () => ({ base: s.at("data"), root: manager.libraryDir(ACC) });
const skill = (name, more = {}) => ({ name, description: `DESC_${name}: "quoted" # not a comment`, body: `BODY_${name} $ARGUMENTS`, ...more });
const hint = (h) => (err) => err.hint === h;

test("a written file reads back as it was, and lines the form does not show survive an edit", () => {
  const file = s.put("p1/.claude/agents/checker.md", "---\nname: Real Name\ncolor: blue\ndescription: >\n  first line\n  second line\ntools:\n  - Read\n  - Grep\nhooks:\n  Stop:\n    - hooks: []\n---\n\nOLD\n");
  const at = lib.projectRoot(s.at("p1")), old = lib.readLibraryItem(at, "agent", "checker");
  assert.deepEqual(old, { name: "checker", description: "first line second line", tools: "Read, Grep", model: null, body: "OLD" });
  lib.saveLibraryItem(at, "agent", { ...old, description: "Says: yes", model: "haiku", body: "NEW\n\n---\nx" }, true);
  const text = fs.readFileSync(file, "utf8");
  assert.ok(/^name: Real Name$/m.test(text) && /^color: blue$/m.test(text) && /^hooks:\n  Stop:\n    - hooks: \[\]$/m.test(text), text);
  assert.deepEqual(lib.readLibraryItem(at, "agent", "checker"), { name: "checker", description: "Says: yes", tools: "Read, Grep", model: "haiku", body: "NEW\n\n---\nx" });
});

test("names cannot leave the folder, nothing is overwritten by a new one, links are refused", (t) => {
  const at = personal();
  for (const name of ["../x", "a/b", "A", "con", "", "a..b", "-a"]) assert.throws(() => lib.saveLibraryItem(at, "skill", skill(name), false), hint("library_name"), name);
  lib.saveLibraryItem(at, "skill", skill("first"), false);
  assert.throws(() => lib.saveLibraryItem(at, "skill", skill("first"), false), hint("library_exists"));
  assert.throws(() => lib.saveLibraryItem(at, "skill", skill("missing"), true), hint("library_missing"));
  assert.throws(() => lib.saveLibraryItem(at, "skill", skill("empty", { description: " " }), false), hint("library_description"));
  fs.mkdirSync(s.at("outside", "skills"), { recursive: true });
  fs.mkdirSync(s.at("p2"), { recursive: true });
  try { fs.symlinkSync(s.at("outside"), s.at("p2", ".claude"), "junction"); } catch { return t.skip("no links here"); }
  assert.throws(() => lib.saveLibraryItem(lib.projectRoot(s.at("p2")), "skill", skill("leak"), false), hint("library_link"));
  assert.deepEqual(fs.readdirSync(s.at("outside", "skills")), []);
});

test("personal skills and sub-agents are account-wide and come before an import of the same name", () => {
  lib.saveLibraryItem(personal(), "agent", { name: "scout", description: "looks around", body: "SCOUT" }, false);
  s.put("home/skills/first/SKILL.md", "---\nname: first\ndescription: IMPORTED\n---\nx");
  manager.import(ACC, { sourceDir: s.at("home"), scope: "user", skills: ["first"] });
  const { account } = manager.forSession(ACC, null), config = s.at("sync");
  assert.deepEqual([account[0].id, account[0].skills, account[0].agents, account.length], ["library", ["first"], ["scout"], 2]);
  lib.syncEngineConfig(config, account);
  assert.ok(fs.readFileSync(path.join(config, "skills/first/SKILL.md"), "utf8").includes("DESC_first") && fs.existsSync(path.join(config, "agents/scout.md")));
  lib.removeLibraryItem(personal(), "agent", "scout");
  lib.syncEngineConfig(config, manager.forSession(ACC, null).account);
  assert.ok(!fs.existsSync(path.join(config, "agents/scout.md")));
  assert.equal(manager.forSession("local:other", null).account.length, 0);
});

test("running engine: a new skill arrives and one that is switched off leaves, without a restart", async () => {
  const config = s.at("engine-config"), cwd = s.at("work");
  fs.mkdirSync(cwd, { recursive: true });
  lib.syncEngineConfig(config, manager.forSession(ACC, null).account);
  const run = await engineRun(lib, s, {
    cwd, messages: ["one", "/late now", "/late again", "/late third"],
    async between(turn, session) {
      if (turn === 1) {
        lib.saveLibraryItem(personal(), "skill", skill("late"), false);
        lib.syncEngineConfig(config, manager.forSession(ACC, null).account);
        await session.refreshSkills({});
      }
      if (turn === 2) await session.refreshSkills({ late: "off" });
      if (turn === 3) await session.refreshSkills({});
    }
  });
  assert.equal(run.events.filter((e) => e.kind === "engine.exited").length, 0, "the engine was not restarted");
  assert.ok(run.bodies[0].includes("DESC_first") && !run.bodies[0].includes("DESC_late"), "before");
  assert.ok(run.bodies[1].includes("BODY_late now") && run.bodies[1].includes("DESC_late"), "the new skill works");
  const all = run.bodies.join("\n");
  assert.ok(!all.includes("BODY_late again"), "switched off: its text is not sent");
  assert.ok(run.bodies.at(-1).includes("BODY_late third"), "on again");
  const lists = run.events.filter((e) => e.kind === "engine.commands").map((e) => e.payload.commands.some((c) => c.name === "late"));
  assert.ok(lists.includes(true) && lists.slice(lists.indexOf(true)).includes(false), `the menu follows: ${lists}`);
});

test("an engine that starts with a skill switched off does not have it", async () => {
  const run = await engineRun(lib, s, { cwd: s.at("work"), spec: { skillOverrides: { late: "off" } } });
  assert.ok(run.bodies[0].includes("DESC_first") && !run.bodies[0].includes("DESC_late"));
  assert.ok(!run.ready.skills.includes("late"));
});

test("the workflow switch takes only the Workflow tool; sub-agents stay", async () => {
  const off = lib.engineOptionsFor({ dynamicWorkflows: false, outputStyle: { choice: "default", customText: null }, configDir: s.root });
  assert.deepEqual(off.disallowedTools, ["Workflow"]);
  assert.deepEqual(lib.engineOptionsFor({ dynamicWorkflows: true, outputStyle: { choice: "default", customText: null }, configDir: s.root }).disallowedTools, []);
  const tools = (await engineRun(lib, s, { cwd: s.at("work"), spec: { disallowedTools: off.disallowedTools } })).bodies[0], names = JSON.parse(tools).tools.map((t) => t.name);
  assert.ok(names.some((n) => n === "Agent" || n === "Task"), names.join());
  assert.ok(!names.includes("Workflow"));
});

test("skills that come with the engine are remembered, also while one is switched off", () => {
  const seen = new lib.BuiltinSkills(s.at("data", "builtin.json")), at = (kind, payload) => seen.observe({ sessionId: "s1", kind, payload });
  const cmd = (name, builtin = true) => ({ name, description: `d ${name}`, builtin });
  at("engine.ready", { engineVersion: "1", skills: ["simplify", "debug", "mine"] });
  at("engine.commands", { commands: [cmd("simplify"), cmd("debug"), cmd("compact"), cmd("mine", false)] });
  assert.deepEqual(seen.list().items.map((i) => i.name), ["debug", "simplify"]);
  at("engine.commands", { commands: [cmd("simplify")] });
  assert.deepEqual(seen.list().items.map((i) => i.name), ["debug", "simplify"]);
});

test("every hook event of the SDK runs here or is named as one that does not; commands get the engine's 10 minutes", async () => {
  const sdk = await import(pathToFileURL(createRequire(import.meta.url).resolve("@anthropic-ai/claude-agent-sdk")).href);
  assert.ok(sdk.HOOK_EVENTS.length > 25);
  const hooks = lib.hostHookCallbacks(sdk.HOOK_EVENTS.map((event, i) => ({ id: `h${i}`, event, command: "true" })), { cwd: s.root });
  assert.deepEqual(sdk.HOOK_EVENTS.filter((e) => !hooks[e]), ["WorktreeCreate", "WorktreeRemove"]);
  assert.ok(sdk.HOOK_EVENTS.every((e) => (e in hooks) === lib.KNOWN_EVENTS.has(e)), "the page uses the same list");
  assert.ok(hooks.Stop[0].timeout >= 600, "the engine waits as long as the command may take");
  assert.ok(lib.hostHookCallbacks([{ id: "x", event: "Stop", command: "true", timeoutSec: 7 }], { cwd: s.root }).Stop[0].timeout < 20);
});

test("an import names the hooks it cannot take, and why", () => {
  s.put("hooks/settings.json", { hooks: { Stop: [{ matcher: "m", hooks: [{ type: "http", url: "http://127.0.0.1/x" }, { type: "command", command: "echo a", args: ["b"] }, { type: "prompt", prompt: "key sk-ant-abcdefgh12345678" }, { type: "command", command: "echo ok" }] }] } });
  // One with a key in it is not kept.
  const scan = manager.scan(s.at("hooks"));
  assert.deepEqual(scan.skippedHooks, [{ event: "Stop", matcher: "m", kind: "args", command: "echo a" }]);
  assert.deepEqual(scan.hooks.map((h) => h.spec?.type ?? "command"), ["http", "command"]);
  assert.ok(scan.warnings.includes("hook_command_sensitive") && !JSON.stringify(scan).includes("sk-ant-"));
  assert.deepEqual(manager.import(ACC, { sourceDir: s.at("hooks"), scope: "user" }).skippedHooks.length, 1);
});

test("the skills that come with the app: complete, last in line, usable by name, honest about what the computer lacks", async () => {
  const dir = path.resolve("../../resources/builtin-skills"), own = lib.bundledRecord(dir), names = ["docx", "pdf", "pptx", "skill-creator", "xlsx"];
  assert.deepEqual([...own.skills].sort(), names);
  assert.equal(lib.bundledRecord(undefined), null);
  assert.equal(lib.bundledRecord(s.at("nothing")), null);
  for (const name of names) {
    const text = fs.readFileSync(path.join(dir, "skills", name, "SKILL.md"), "utf8"), item = lib.readLibraryItem({ base: dir, root: dir }, "skill", name);
    assert.match(fs.readFileSync(path.join(dir, "skills", name, "LICENSE.txt"), "utf8"), /Apache License\s+Version 2\.0/);
    assert.ok(item.description.length > 50 && item.description.length <= 1536, name);
    assert.ok(item.body.startsWith("## On this computer (added by Fluxgate)") && /ask before you install/.test(text), name);
  }
  // A skill of the user with the same name counts, the shipped one does not mix with it.
  const mine = { base: s.at("data"), root: manager.libraryDir("local:docs") }, config = s.at("bundled-config");
  lib.saveLibraryItem(mine, "skill", skill("pdf"), false);
  lib.syncEngineConfig(config, [...manager.forSession("local:docs", null).account, own]);
  assert.deepEqual(fs.readdirSync(path.join(config, "skills", "pdf")), ["SKILL.md"]);
  assert.match(fs.readFileSync(path.join(config, "skills", "pdf", "SKILL.md"), "utf8"), /BODY_pdf/);
  assert.ok(fs.existsSync(path.join(config, "skills/docx/scripts/office/schemas/mce/mc.xsd")));
  lib.removeLibraryItem(mine, "skill", "pdf");
  lib.syncEngineConfig(config, [...manager.forSession("local:docs", null).account, own]);
  assert.ok(fs.existsSync(path.join(config, "skills/pdf/FORMS.md")), "back to the shipped one");
  const cwd = s.at("bundled-work");
  fs.mkdirSync(cwd, { recursive: true });
  fs.cpSync(config, s.at("engine-config"), { recursive: true });
  const run = await engineRun(lib, s, { cwd, messages: ["one", "/docx a letter"] });
  assert.ok(run.bodies[0].includes("Word documents (.docx)") && !run.bodies[0].includes("On this computer (added by Fluxgate)"), "named at first, read when used");
  assert.ok(run.bodies.at(-1).includes("On this computer (added by Fluxgate)") && run.bodies.at(-1).includes("a letter"));
});

test("the scripts of the shipped skills: what a computer without LibreOffice says", (t) => {
  const python = ["python", "python3"].find((name) => spawnSync(name, ["-c", "import openpyxl, defusedxml"], { windowsHide: true }).status === 0);
  if (!python) return t.skip("no Python with openpyxl here");
  const work = s.at("scripts"), scripts = path.resolve("../../resources/builtin-skills/skills/xlsx/scripts");
  fs.mkdirSync(work, { recursive: true });
  const run = (args) => spawnSync(python, args, { cwd: work, encoding: "utf8", windowsHide: true, env: { ...process.env, PYTHONUTF8: "1", PYTHONDONTWRITEBYTECODE: "1" } });
  assert.equal(run(["-c", "import openpyxl; w=openpyxl.Workbook(); w.active['A1']='=1+1'; w.save('t.xlsx')"]).status, 0);
  const out = run([path.join(scripts, "recalc.py"), "t.xlsx"]);
  assert.ok(!/AF_UNIX|Traceback/.test(out.stdout + out.stderr), out.stdout + out.stderr);
  assert.ok(/soffice not found/.test(out.stdout) || out.status === 0, out.stdout);
});

test("the scripts of the shipped skills on a Mac: Python 3.9 reads them, LibreOffice.app is found", (t) => {
  const python = ["python", "python3"].find((name) => spawnSync(name, ["-c", ""], { windowsHide: true }).status === 0);
  if (!python) return t.skip("no Python here");
  const skills = path.resolve("../../resources/builtin-skills/skills"), home = s.at("mac-home"), app = path.join(home, "Applications/LibreOffice.app/Contents/MacOS");
  const run = (code, args) => {
    const out = spawnSync(python, ["-c", code, ...args], { encoding: "utf8", windowsHide: true, env: { ...process.env, HOME: home, USERPROFILE: home, PYTHONUTF8: "1", PYTHONDONTWRITEBYTECODE: "1" } });
    assert.equal(out.status, 0, out.stderr);
    return out.stdout.trim();
  };
  // Without the __future__ line, "str | None" in an annotation is an error on 3.9 when the file is loaded.
  assert.equal(run(`
import ast, pathlib, sys
for file in pathlib.Path(sys.argv[1]).rglob("*.py"):
    text = file.read_text("utf-8")
    try:
        tree = ast.parse(text, feature_version=(3, 9))
    except SyntaxError as e:
        print(file, e)
        continue
    if "from __future__ import annotations" in text:
        continue
    for node in ast.walk(tree):
        for note in (getattr(node, "annotation", None), getattr(node, "returns", None)):
            if isinstance(note, ast.AST) and any(isinstance(n, ast.BitOr) for n in ast.walk(note)):
                print(file, note.lineno)
`, [skills]), "");
  fs.mkdirSync(app, { recursive: true });
  fs.writeFileSync(path.join(app, "soffice"), "", { mode: 0o755 });
  for (const name of ["docx", "pptx", "xlsx"]) {
    const [first, kept, gone] = run(`
import os, subprocess, sys, tempfile
sys.path.insert(0, sys.argv[1])
sys.platform, sys.version_info, os.environ["PATH"] = "darwin", (3, 9, 6), "nothing"
from office import soffice
print(os.environ["PATH"].split(os.pathsep)[0])
with soffice.temp_folder("fluxgate-test-") as folder:
    open(os.path.join(folder, "a"), "w").close()
    print(os.path.isdir(folder))
print(os.path.exists(folder))
`, [path.join(skills, name, "scripts")]).split(/\r?\n/);
    // A Mac that has LibreOffice in /Applications finds that one first.
    assert.ok([path.normalize(app), "/Applications/LibreOffice.app/Contents/MacOS"].includes(first), `${name}: ${first}`);
    assert.deepEqual([kept, gone], ["True", "False"], name);
  }
});
