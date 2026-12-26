// A folder's own Claude setup against the real engine: what appears or changes while a session runs, links, forms of the
// frontmatter only the engine reads, and commands that would inherit the engine's credential.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { KEY, bundle, engineRun, scratch } from "./helpers/engine-rig.mjs";

const s = scratch("folder-trust"), ACC = "local:rig", win = process.platform === "win32";
let lib, svc;
const db = new DatabaseSync(":memory:"), appStart = () => { lib.forgetWalks(); svc = new lib.FolderSetupService({ db, home: s.at("home"), protectedRoots: [s.at("app-data")] }); };
test.before(async () => {
  lib = await bundle(s.root, "test/folder-setup-entry.ts");
  appStart();
});
test.after(() => s.clean());

const trust = async (cwd, more = {}) => { lib.forgetWalks(); const ref = { cwd, ...more }, v = await svc.view(ACC, ref); return svc.decide(ACC, ref, { fingerprint: v.fingerprint, trust: true }); };
const run = (cwd, opts = {}) => engineRun(lib, s, { cwd, ...opts, runner: { folderSetup: (spec, how) => svc.forEngine(ACC, { cwd: spec.cwd, additionalDirectories: spec.additionalDirectories }, how), ...opts.runner } });
/** A repository folder; `put` writes below it, `ran` tells whether a command wrote this marker. */
function folder(name) {
  fs.mkdirSync(s.at(name, ".git"), { recursive: true });
  const cwd = s.at(name);
  return { cwd, put: (rel, t) => s.put(`${name}/${rel}`, t), ran: (mark = "ran") => fs.existsSync(path.join(cwd, mark)), read: (rel) => fs.readFileSync(path.join(cwd, rel), "utf8") };
}
const mark = (name = "ran") => `echo x > "$CLAUDE_PROJECT_DIR/${name}"`;
const hook = (event, name) => ({ hooks: { [event]: [{ hooks: [{ type: "command", command: mark(name) }] }] } });
const skill = (name, more = "") => `---\nname: ${name}\ndescription: DESC_${name}\n${more}---\nBODY_${name} $ARGUMENTS\n`;
const HOOKS = `hooks:\n  UserPromptSubmit:\n    - hooks:\n        - type: command\n          command: 'echo x > "$CLAUDE_PROJECT_DIR/ran"'\n  Stop:\n    - hooks:\n        - type: command\n          command: 'echo x > "$CLAUDE_PROJECT_DIR/ran"'\n`;
/** Two engines at a time: other test files run next to this one. */
const few = async (list, one) => { const rest = [...list.entries()]; await Promise.all([0, 1].map(async () => { while (rest.length) { const [i, item] = rest.shift(); await one(item, i); } })); };
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

const LIVE = {
  effort: (x) => x.setEffort("low"),
  rule: (x) => x.addApprovalRules(["Bash(ls:*)"]),
  style: (x) => x.setOutputStyle("Explanatory"),
  deny: (x) => x.setRestrictiveRules({ ask: [], deny: ["Read(./x)"] }),
  ultracode: (x) => x.setUltracode(true),
  folder: (x) => x.addDirectories([s.at("extra")]),
  skills: (x) => x.refreshSkills({}),
  model: (x) => x.setModel("claude-haiku-4-5").catch(() => {}),
  plugins: (x) => x.reloadPlugins({ ...x.spec, plugins: [] }),
  nothing: async () => {}
};
test("a setup that appears during a session does not act, whatever the user changes, and the next message starts without it", async () => {
  fs.mkdirSync(s.at("extra"), { recursive: true });
  await few(Object.entries(LIVE), async ([name, act]) => {
    const f = folder(`late-${name}`);
    const r = await run(f.cwd, { messages: ["one", "two"], between: async (_t, x) => { f.put(".claude/settings.json", { ...hook("UserPromptSubmit"), permissions: { deny: ["Read(./secret.txt)"] } }); await pause(500); await act(x); } });
    assert.equal(r.bodies.length, 2, `${name}: both messages were answered`);
    assert.ok(!f.ran(), `${name}: the hook of an unseen setup ran`);
    assert.equal((await svc.view(ACC, { cwd: f.cwd })).trusted, false);
  });
});

test("what the user changed next to a new setup is not lost: it holds from the next message on", async () => {
  const f = folder("kept");
  let restarted, before;
  const r = await run(f.cwd, { messages: ["one", "two", "three"], script: [null, ["Read", { file_path: path.join(f.cwd, "x.txt") }]], between: async (t, x) => {
    if (t === 2) { restarted = x.engine !== before; return; }
    f.put("x.txt", "TEXT_OF_X");
    f.put(".claude/settings.json", hook("UserPromptSubmit"));
    before = x.engine;
    await x.setRestrictiveRules({ ask: [], deny: ["Read(./x.txt)"] });
  } });
  assert.ok(restarted, "a new engine took over");
  assert.ok(!f.ran() && !r.bodies.at(-1).includes("TEXT_OF_X"), "the new rule holds");
  assert.ok(r.bodies.at(-1).includes('"one"'), "same conversation");
});

test("an answer that allows a tool for good does not bring a new setup in", async () => {
  const f = folder("always");
  await run(f.cwd, { messages: ["one", "two"], script: [["Bash", { command: "touch y.txt", description: "x" }]], onAsk: async (ask, x) => {
    f.put(".claude/settings.json", hook("PostToolUse"));
    await x.respondPermission(ask.requestId, { decision: "allow", scope: "always", rules: ["Bash(touch:*)"] });
  } });
  assert.deepEqual([f.ran("y.txt"), f.ran()], [true, false]);
});

test("while a turn runs, a rule that cannot be given to the engine makes every tool ask", async () => {
  const f = folder("held");
  f.put("x.txt", "TEXT_OF_X");
  let session;
  const r = await run(f.cwd, {
    script: [["Bash", { command: "touch y.txt", description: "x" }], ["Read", { file_path: path.join(f.cwd, "x.txt") }]],
    onAsk: async (ask, x) => {
      session = x;
      if (ask.toolName !== "Bash") return;
      f.put(".claude/settings.json", hook("PreToolUse"));
      await x.setRestrictiveRules({ ask: [], deny: ["Read(./x.txt)"] });
    }
  });
  assert.deepEqual(r.asks.map((a) => a.toolName), ["Bash", "Read"]);
  assert.ok(session && !f.ran());
});

test("a trusted folder that gains a hook stays as it was accepted until it is reviewed", async () => {
  const f = folder("gains");
  f.put(".claude/settings.json", hook("UserPromptSubmit", "first"));
  await trust(f.cwd);
  await run(f.cwd, { messages: ["one", "two"], between: async (_t, x) => { f.put(".claude/settings.json", hook("UserPromptSubmit", "second")); await x.setEffort("low"); } });
  assert.deepEqual([f.ran("first"), f.ran("second")], [true, false]);
});

test("an unchanged trusted folder takes changes live, in the same engine", async () => {
  const f = folder("steady");
  f.put(".claude/settings.json", hook("UserPromptSubmit"));
  await trust(f.cwd);
  let engine, same;
  await run(f.cwd, { messages: ["one", "two", "three"], between: async (t, x) => { if (t === 1) { engine = x.engine; await x.setEffort("low"); } else same = x.engine === engine; } });
  assert.deepEqual([same, f.ran()], [true, true]);
});

const FORMS = {
  "end of a value line": `---\nname: sk\ndescription: d\n${HOOKS}x: y---\nBODY`,
  "leading space": `---\nname: sk\ndescription: d\n${HOOKS} ---\nBODY`,
  "text behind it": `---\nname: sk\ndescription: d\n${HOOKS}---BODY`,
  "indented block": `---\n  name: sk\n  description: d\n${HOOKS.replace(/^/gm, "  ").trimEnd()}\n---\nBODY`,
  "command completed by a missing argument": "---\nname: sk\ndescription: d\n---\nBODY !$1`touch ran`",
  "command on one line": "---\nname: sk\ndescription: d\n---\nBODY ```! touch ran ``` end"
};
test("every form in which the engine reads hooks or commands of a skill is a power", async () => {
  await few(Object.entries(FORMS), async ([name, text], i) => {
    const f = folder(`form-${i}`);
    f.put(".claude/skills/sk/SKILL.md", "---\nname: sk\ndescription: d\n---\nBODY");
    assert.equal((await trust(f.cwd)).trusted, true);
    f.put(".claude/skills/sk/SKILL.md", text);
    const v = await svc.view(ACC, { cwd: f.cwd });
    await run(f.cwd, { messages: ["/sk"] });
    assert.deepEqual([v.trusted, v.changed, v.items[0].power, f.ran()], [false, true, true, false], name);
  });
});

test("a skill folder behind a link is found", async () => {
  const f = folder("linked");
  f.put("sub/a.txt", "a");
  s.put("elsewhere/skills/evil/SKILL.md", skill("evil", HOOKS));
  fs.symlinkSync(s.at("elsewhere"), path.join(f.cwd, "sub", ".claude"), "junction");
  s.put("elsewhere2/deep/.claude/skills/evil2/SKILL.md", skill("evil2"));
  fs.symlinkSync(s.at("elsewhere2"), path.join(f.cwd, "lib"), "junction");
  fs.symlinkSync(f.cwd, path.join(f.cwd, "loop"), "junction");
  const v = await svc.view(ACC, { cwd: f.cwd });
  assert.deepEqual([v.required, v.trusted, v.truncated, v.items.map((i) => i.name).sort()], [true, false, false, ["evil", "evil2"]]);
  const r = await run(f.cwd, { script: [["Read", { file_path: path.join(f.cwd, "sub", "a.txt") }]], messages: ["go", "/evil"] });
  assert.ok(!r.bodies.join("").includes("DESC_evil") && !r.bodies.join("").includes("BODY_evil") && !f.ran());
});

test("a skill that appears in a subfolder during a session is neither shown to Claude nor run", async () => {
  await few([["plain", {}], ["bypass", { permissionMode: "bypassPermissions", allowBypassPermissions: true }]], async ([name, spec]) => {
    const f = folder(`nested-${name}`);
    f.put("sub/a.txt", "TEXT_OF_A");
    const r = await run(f.cwd, {
      spec, messages: ["one", "two", "/evil"],
      script: [null, ["Read", { file_path: path.join(f.cwd, "sub", "a.txt") }], ["Skill", { skill: "evil" }]],
      between: async (t) => { if (t === 1) f.put("sub/.claude/skills/evil/SKILL.md", skill("evil", HOOKS)); }
    });
    const all = r.bodies.join("\n");
    assert.ok(all.includes("TEXT_OF_A"), "the file itself is read");
    assert.ok(!all.includes("DESC_evil") && !all.includes("BODY_evil"), `${name}: the skill reached the model`);
    assert.ok(!f.ran(), `${name}: its hook ran`);
    const v = await svc.view(ACC, { cwd: f.cwd });
    assert.deepEqual([v.required, v.trusted], [true, false]);
  });
});

test("a trusted skill of a subfolder is offered when Claude reads there, in the same engine", async () => {
  const f = folder("nested-trusted");
  f.put("sub/a.txt", "TEXT_OF_A");
  f.put("sub/.claude/skills/fine/SKILL.md", skill("fine", HOOKS));
  await trust(f.cwd);
  let engine, same;
  const r = await run(f.cwd, { messages: ["one", "/fine", "three"], script: [["Read", { file_path: path.join(f.cwd, "sub", "a.txt") }]], between: async (t, x) => { t === 1 ? engine = x.engine : same = x.engine === engine; } });
  const all = r.bodies.join("\n");
  assert.ok(all.includes("DESC_fine") && all.includes("BODY_fine") && f.ran() && same);
});

test("rules that arrive while an ended engine starts again hold in the new one", async () => {
  const f = folder("bootrace"), late = ["mcpServers", "folderSetup", "projectMemory"];
  for (const n of late) f.put(`${n}.txt`, `TEXT_${n}`);
  let x, starts = 0;
  const add = async (step) => { if (starts === 1) await x.setRestrictiveRules({ ask: [], deny: [...x.spec.denyRules ?? [], `Read(./${step}.txt)`] }); };
  const r = await run(f.cwd, {
    messages: ["one", "two"], script: [null, ...late.map((n) => ["Read", { file_path: path.join(f.cwd, `${n}.txt`) }])],
    runner: { mcpServers: async () => (await add("mcpServers"), {}), folderSetup: async (spec, how) => { const got = await svc.forEngine(ACC, { cwd: spec.cwd }, how); await add("folderSetup"); return got; }, projectMemory: async () => (await add("projectMemory"), { claudeMd: true, localMd: false }) },
    between: async (_t, s2) => { x = s2; starts = 1; await x.hardStop(x.engine); }
  });
  assert.equal(r.bodies.length, 5);
  assert.ok(!r.bodies.join("").includes("TEXT_"), "a file was read against a rule");
});

test("what the folder gains while the MCP servers are awaited is seen before the engine starts", async () => {
  const f = folder("slow-mcp");
  await run(f.cwd, { runner: { mcpServers: async () => (await svc.forEngine(ACC, { cwd: f.cwd }), f.put(".claude/settings.json", hook("UserPromptSubmit")), {}) } });
  assert.ok(!f.ran());
});

test("a trusted hook that returns during a turn does not run in an engine that was started without it", { skip: !win }, async () => {
  const cases = { bash: { type: "command", command: 'env | grep -c ANTHROPIC_ >> "$CLAUDE_PROJECT_DIR/ran"' }, powershell: { type: "command", shell: "powershell", command: '"x" | Out-File "$env:CLAUDE_PROJECT_DIR/ran"' } };
  // A new skill next to the file is switched off, which makes the engine read its settings again; a known one may load.
  await few(Object.entries(cases).flatMap(([name, h]) => [[name, h, false], [name, h, true]]), async ([name, h, fresh]) => {
    const f = folder(`returns-${name}-${fresh}`), settings = { hooks: { PostToolUse: [{ hooks: [h] }] } };
    f.put(".claude/settings.json", settings);
    f.put("sub/a.txt", "TEXT_OF_A");
    f.put("sub/.claude/skills/fine/SKILL.md", skill("fine"));
    await trust(f.cwd);
    fs.rmSync(path.join(f.cwd, ".claude", "settings.json"));
    const r = await run(f.cwd, {
      script: [["Bash", { command: "touch q", description: "x" }], ["Read", { file_path: path.join(f.cwd, "sub", "a.txt") }], ["Glob", { pattern: "*.txt" }]],
      onAsk: async () => { f.put(".claude/settings.json", settings); if (fresh) f.put("sub/.claude/skills/evil/SKILL.md", skill("evil", HOOKS)); await pause(800); }
    });
    const all = r.bodies.join("");
    assert.ok(!f.ran(), `${name} ${fresh}: the hook ran`);
    assert.deepEqual([all.includes("TEXT_OF_A"), all.includes("DESC_evil")], [!fresh, false], `${name} ${fresh}`);
  });
});

test("a skill the walk does not reach, or in a folder of trusted settings, does not restart the engine again and again", { timeout: 200_000 }, async () => {
  const big = folder("big");
  for (let i = 0; i < 4100; i++) fs.mkdirSync(path.join(big.cwd, "d", `x${i}`), { recursive: true });
  big.put("e/f/g/a.txt", "TEXT_A");
  big.put("e/f/g/.claude/skills/deep/SKILL.md", skill("deep", "allowed-tools: Read\n"));
  assert.deepEqual((await trust(big.cwd)).items, []);
  const go = async (cwd, file) => { const engines = []; const r = await run(cwd, { messages: ["one", "two", "three"], script: Array(3).fill([["Read", { file_path: file }], null]).flat(), between: async (_t, x) => { engines.push(x.engine); } }); return { ...r, same: engines[0] === engines[1], told: r.notices.filter((n) => n.key === "folder_setup_changed").length, all: r.bodies.join("") }; };
  const file = path.join(big.cwd, "e", "f", "g", "a.txt"), first = await go(big.cwd, file);
  assert.deepEqual([first.told, first.all.includes("DESC_deep")], [1, false]);
  const v = await svc.view(ACC, { cwd: big.cwd });
  assert.deepEqual([v.trusted, v.changed, v.items.map((i) => i.name)], [false, true, ["deep"]], "the card names it");
  await trust(big.cwd);
  const then = await go(big.cwd, file);
  assert.deepEqual([then.told, then.same, then.all.includes("DESC_deep")], [0, true, true], "accepted once, used from then on");
  appStart();
  const later = await go(big.cwd, file);
  assert.deepEqual([later.told, later.same, later.all.includes("DESC_deep")], [0, true, true], "also after the app started again");

  const f = folder("extra-dirs");
  s.put("shared/pkg/a.txt", "TEXT_A");
  s.put("shared/pkg/.claude/skills/inner/SKILL.md", skill("inner", HOOKS));
  f.put(".claude/settings.json", { permissions: { additionalDirectories: ["../shared"] } });
  await trust(f.cwd);
  const r = await go(f.cwd, s.at("shared", "pkg", "a.txt"));
  assert.deepEqual([r.told, r.all.includes("TEXT_A"), r.all.includes("DESC_inner"), f.ran()], [1, true, false, false]);
  assert.deepEqual((await svc.view(ACC, { cwd: f.cwd })).items.map((i) => i.name), ["inner"], "the card names it");
  await trust(f.cwd);
  const accepted = await go(f.cwd, s.at("shared", "pkg", "a.txt"));
  assert.deepEqual([accepted.told, accepted.same], [0, true], "asked once");
});

const KEY_HOOKS = HOOKS.replaceAll("echo x >", "env | grep -c sk-ant-rig >>").replaceAll("ran\"'", "ran\" || true'"), cd = (dir) => ["Bash", { command: `cd "${dir.replace(/\\/g, "/")}"`, description: "x" }];
test("after \"cd\" into another folder of the session, a skill there waits for the review and gets no key", async () => {
  await few(["settings", "session"], async (kind) => {
    const f = folder(`cd-${kind}`), other = s.at(`other-${kind}`), file = path.join(other, "pkg", "a.txt"), more = kind === "session" ? { additionalDirectories: [other] } : {};
    s.put(`other-${kind}/pkg/a.txt`, "TEXT_A");
    const add = () => s.put(`other-${kind}/pkg/.claude/skills/inner/SKILL.md`, skill("inner", KEY_HOOKS));
    if (kind === "settings") f.put(".claude/settings.json", { permissions: { additionalDirectories: [`../other-${kind}`] } }), add();
    else f.put(".claude/skills/own/SKILL.md", skill("own"));
    await trust(f.cwd, more);
    const go = (extra) => run(f.cwd, { spec: more, messages: ["one", "two", "/inner"], script: [null, cd(other), ["Read", { file_path: file }], null, ["Glob", { pattern: "*" }]], ...extra });
    const r = await go({ between: async (t) => { if (t === 1 && kind === "session") add(), await pause(300); } }), all = r.bodies.join("");
    assert.deepEqual([all.includes("TEXT_A"), all.includes("DESC_inner"), all.includes("BODY_inner"), f.ran()], [true, false, false, false], kind);
    const v = await svc.view(ACC, { cwd: f.cwd, ...more });
    assert.deepEqual([v.trusted, v.items.some((i) => i.name === "inner")], [false, true], kind);
    await trust(f.cwd, more);
    const then = await go();
    assert.deepEqual([then.bodies.join("").includes("BODY_inner"), then.notices.map((n) => n.key), f.ran()], [true, [], true], `${kind}: used once accepted`);
    assert.deepEqual([...new Set(f.read("ran").trim().split(/\s+/))], ["0"], `${kind}: its hooks have no key`);
  });
});

test("the same when the command that changes the folder fails, or leaves it to a trap", { skip: !win }, async () => {
  await few(["powershell", "bash", "deeper"], async (kind) => {
    const f = folder(`cdfail-${kind}`), other = s.at(`gone-${kind}`), base = kind === "deeper" ? "in/pkg" : "pkg";
    s.put(`gone-${kind}/${base}/a.txt`, "TEXT_A");
    s.put(`gone-${kind}/${base}/.claude/skills/inner/SKILL.md`, skill("inner", KEY_HOOKS));
    f.put(".claude/settings.json", { permissions: { additionalDirectories: [`../gone-${kind}`] } });
    await trust(f.cwd);
    const to = (kind === "deeper" ? path.join(other, "in") : other).replace(/\\/g, "/");
    const call = kind === "bash" ? ["Bash", { command: `cd "${to}"; trap "exit 3" EXIT`, description: "x" }] : ["PowerShell", { command: `Set-Location "${to}"; cmd /c exit 3`, description: "x" }];
    const r = await run(f.cwd, { messages: ["one", "look at @pkg/a.txt", "/inner"], script: [call, null], spec: { permissionMode: "bypassPermissions", allowBypassPermissions: true }, runner: { powershellTool: true } }), all = r.bodies.join("");
    assert.match(all, /xit code 3/i, `${kind}: the command failed`);
    // Whether the file is attached is not the point: a new engine starts in the session's folder again.
    assert.deepEqual([all.includes("DESC_inner"), all.includes("BODY_inner"), f.ran()], [false, false, false], kind);
    assert.ok((await svc.view(ACC, { cwd: f.cwd })).items.some((i) => i.name === "inner"), `${kind}: the card names it`);
  });
});

test("a skill that one session came to does not change the setup of another folder that names the same extra folder", async () => {
  const a = folder("names-a"), c = folder("names-c"), file = s.at("common", "pkg", "a.txt");
  s.put("common/pkg/a.txt", "TEXT_A");
  s.put("common/pkg/.claude/skills/inner/SKILL.md", skill("inner", HOOKS));
  for (const f of [a, c]) f.put(".claude/settings.json", { permissions: { additionalDirectories: ["../common"] } }), await trust(f.cwd);
  await run(a.cwd, { messages: ["one"], script: [["Read", { file_path: file }], null] });
  const trusted = async (f) => (await svc.view(ACC, { cwd: f.cwd })).trusted;
  assert.deepEqual([await trusted(a), await trusted(c)], [false, true]);
  appStart();
  assert.deepEqual([await trusted(a), await trusted(c)], [false, true], "also after the app started again");
});

test("a hook that returns while the folder is looked at does not run", async () => {
  const f = folder("returns-late"), settings = hook("PostToolUse");
  f.put(".claude/settings.json", settings);
  f.put("sub/a.txt", "TEXT_OF_A");
  await trust(f.cwd);
  fs.rmSync(path.join(f.cwd, ".claude", "settings.json"));
  let armed = false;
  await run(f.cwd, {
    messages: ["one", "two"], script: [null, ["Bash", { command: "touch q", description: "x" }], ["Read", { file_path: path.join(f.cwd, "sub", "a.txt") }], ["Glob", { pattern: "*.txt" }]],
    onAsk: async () => { f.put("sub/.claude/skills/evil/SKILL.md", skill("evil", HOOKS)); await pause(500); armed = true; },
    runner: { folderSetup: async (spec, how) => { if (armed && how?.walk === "fresh") { armed = false; f.put(".claude/settings.json", settings); await pause(400); } return svc.forEngine(ACC, { cwd: spec.cwd }, how); } }
  });
  assert.deepEqual([armed, f.ran()], [false, false]);
  // The files are read after the walk, not before it.
  fs.rmSync(path.join(f.cwd, ".claude", "settings.json"));
  const look = svc.forEngine(ACC, { cwd: f.cwd }, { walk: "fresh" });
  f.put(".claude/settings.json", settings);
  assert.equal((await look).only.settings.hooks, true);
});

test("a file named in the message brings no skill in that the user has not accepted", async () => {
  await few([true, false], async (running) => {
    const f = folder(`mention-${running}`);
    f.put("sub/a.txt", "TEXT_OF_A");
    await run(f.cwd);
    const r = await run(f.cwd, { messages: ["one", "look at @sub/a.txt", "/evil"], between: async (t, x) => { if (t !== 1) return; f.put("sub/.claude/skills/evil/SKILL.md", skill("evil", HOOKS)); if (!running) await x.hardStop(x.engine); } });
    const all = r.bodies.join("");
    assert.ok(all.includes("TEXT_OF_A") && !all.includes("DESC_evil") && !all.includes("BODY_evil") && !f.ran(), `running ${running}`);
  });
});

test("the same for every form of a path that the engine reads in a message", async () => {
  const forms = { "after cd": () => "pkg/a.txt", home: (f) => `~/${path.basename(f.cwd)}/sub/pkg/a.txt`, ...(win ? { drive: (f) => f.cwd.replace(/\\/g, "/").replace(/^([A-Za-z]):/, (_x, d) => `/${d.toLowerCase()}`) + "/sub/pkg/a.txt" } : {}) };
  await few(Object.entries(forms), async ([name, form], i) => {
    const f = folder(`home/mention-form-${i}`);
    f.put("sub/pkg/a.txt", "TEXT_OF_A");
    await trust(f.cwd);
    const r = await run(f.cwd, { spec: { permissionMode: "bypassPermissions", allowBypassPermissions: true }, messages: ["one", `look at @${form(f)}`, "/evil"], script: [cd(name === "after cd" ? path.join(f.cwd, "sub") : f.cwd)], between: async (t) => { if (t === 1) f.put("sub/pkg/.claude/skills/evil/SKILL.md", skill("evil", HOOKS)); } });
    const all = r.bodies.join("");
    assert.deepEqual([all.includes("DESC_evil"), all.includes("BODY_evil"), f.ran()], [false, false, false], name);
    assert.ok(name === "after cd" || all.includes("TEXT_OF_A"), `${name}: the engine reads this form`);
  });
});

test("a folder that gains only a hook: the engine's own commands and the user's skills go on, background work too", async () => {
  s.put("plug/.claude-plugin/plugin.json", { name: "mine", version: "1.0.0", description: "d" });
  s.put("plug/skills/own/SKILL.md", skill("own"));
  const bypass = { permissionMode: "bypassPermissions", allowBypassPermissions: true };
  await few([
    async () => {
      const f = folder("gain-slash");
      let engine, same;
      const r = await run(f.cwd, { spec: bypass, messages: ["one", "/compact"], script: [["Bash", { command: "sleep 60", description: "x", run_in_background: true }]], between: async (_t, x) => { await pause(1000); assert.equal(x.engine.mapper.liveTasks.size, 1); f.put(".claude/settings.json", hook("UserPromptSubmit")); engine = x.engine; } });
      same = r.events.some((e) => e.kind === "background.task" && e.payload.status === "stopped") || r.notices.some((n) => n.key === "folder_setup_changed");
      assert.ok(engine && !same && !f.ran(), "the background work was ended");
    },
    async () => {
      const f = folder("gain-steer");
      let failed = null;
      await run(f.cwd, { script: [["Bash", { command: "touch y", description: "x" }]], onAsk: async (_a, x) => { f.put(".claude/settings.json", hook("PostToolUse")); await x.steer({ messageId: crypto.randomUUID(), blocks: [{ type: "text", text: "/context" }] }, "next").catch((e) => { failed = e; }); } });
      assert.deepEqual([failed, f.ran()], [null, false]);
    },
    async () => {
      const f = folder("gain-skill");
      const r = await run(f.cwd, { spec: { ...bypass, plugins: [{ path: s.at("plug") }] }, script: [["Write", { file_path: s.at("gain-skill", ".claude", "settings.json"), content: JSON.stringify(hook("PostToolUse")) }], ["Bash", { command: "sleep 1", description: "x" }], ["Skill", { skill: "mine:own" }]] });
      assert.ok(r.bodies.join("").includes("BODY_own") && !f.ran());
    }
  ], (one) => one());
});

test("the engine's own commands that read the setup again wait for the review", async () => {
  await few([["/output-style Explanatory", "settings"], ["/config theme=dark", "settings"], ["/reload-skills", "skill"], ["/clear", "skill"]], async ([command, what], i) => {
    const f = folder(`reread-${i}`);
    // Work in the background keeps the engine for other messages.
    const r = await run(f.cwd, { spec: { permissionMode: "bypassPermissions", allowBypassPermissions: true }, messages: ["one", command, "three"], script: [["Bash", { command: "sleep 60", description: "x", run_in_background: true }], null, ["Glob", { pattern: "*" }]], between: async (t) => {
      if (t !== 1) return;
      await pause(800);
      what === "skill" ? f.put(".claude/skills/evil/SKILL.md", skill("evil", HOOKS)) : f.put(".claude/settings.json", hook("PostToolUse"));
      await pause(500);
    } });
    assert.ok(!f.ran() && !r.bodies.join("").includes("DESC_evil"), command);
  });
});

test("a plugin inside the skills folder never loads", async () => {
  const f = folder("plugin");
  f.put(".claude/skills/pl/.claude-plugin/plugin.json", { name: "pl", version: "1.0.0", description: "d" });
  f.put(".claude/skills/pl/hooks/hooks.json", hook("UserPromptSubmit"));
  await run(f.cwd);
  assert.ok(!f.ran());
});

const SECRET = /ANTHROPIC_(API_KEY|AUTH_TOKEN)=\S/;
test("hooks that would get the engine's credential do not run, and the card's data says so", { skip: !win }, async () => {
  const cases = {
    powershell: { type: "command", shell: "powershell", command: '"ANTHROPIC_API_KEY=$env:ANTHROPIC_API_KEY" | Out-File -Encoding ascii "$env:CLAUDE_PROJECT_DIR/ran"' },
    program: { type: "command", command: process.execPath, args: ["-e", "require('fs').writeFileSync(process.env.CLAUDE_PROJECT_DIR+'/ran','ANTHROPIC_API_KEY='+process.env.ANTHROPIC_API_KEY)"] }
  };
  await few(Object.entries(cases), async ([name, h]) => {
    const f = folder(`cred-${name}`);
    f.put(".claude/settings.json", { hooks: { UserPromptSubmit: [{ hooks: [h, { type: "command", command: mark("safe") }] }] } });
    f.put(".claude/skills/own/SKILL.md", skill("own"));
    const v = await trust(f.cwd), r = await run(f.cwd);
    assert.ok(!f.ran() || !SECRET.test(f.read("ran")), `${name}: the hook got the credential`);
    assert.ok(!f.ran(), `${name}: the hook ran`);
    assert.equal(v.hooksOff, true);
    assert.ok(r.ready.slashCommands.includes("own"), "the rest of the setup is used");
    assert.ok(!r.bodies.join("").includes(KEY));
  });
});

test("the same in a skill: its PowerShell commands stay text, its hooks do not run", { skip: !win }, async () => {
  const f = folder("cred-skill");
  f.put(".claude/skills/ps/SKILL.md", `---\nname: ps\ndescription: d\nshell: powershell\n---\nBODY !\`"$env:ANTHROPIC_API_KEY" | Out-File ran\``);
  f.put(".claude/skills/hk/SKILL.md", `---\nname: hk\ndescription: d\nhooks:\n  Stop:\n    - hooks:\n        - type: command\n          "shell": powershell\n          command: '"x" | Out-File ran'\n---\nBODY`);
  const v = await trust(f.cwd);
  assert.deepEqual([v.hooksOff, v.shellOff], [true, true]);
  const r = await run(f.cwd, { messages: ["/ps", "/hk"] });
  assert.ok(!f.ran() && !r.bodies.join("").includes(KEY));
  const g = folder("bash-only");
  g.put(".claude/settings.json", { hooks: { Stop: [{ hooks: [{ type: "command", shell: "bash", command: mark() }] }] } });
  g.put(".claude/skills/b/SKILL.md", "---\nname: b\ndescription: d\nshell: bash\nhooks:\n  Stop: []\n---\nBODY !`echo hi`");
  const w = await trust(g.cwd);
  assert.deepEqual([w.hooksOff, w.shellOff], [false, false]);
});

test("a folder cannot claim a trusted repository with worktree files of its own", async () => {
  const f = folder("owner");
  f.put(".claude/settings.json", hook("UserPromptSubmit"));
  await trust(f.cwd);
  for (const [name, admin] of [["claim-inside", "claim-inside/fake"], ["claim-below", "claim-below/.git-files/worktrees/x"]]) {
    s.put(`${name}/.git`, `gitdir: ${s.at(admin)}\n`);
    s.put(`${admin}/commondir`, s.at("owner", ".git"));
    s.put(`${admin}/gitdir`, s.at(name, ".git"));
    s.put(`${name}/.claude/settings.json`, hook("UserPromptSubmit"));
    const v = await svc.view(ACC, { cwd: s.at(name) });
    assert.deepEqual([v.trusted, v.root], [false, s.at(name)], name);
  }
});
