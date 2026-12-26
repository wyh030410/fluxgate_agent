// Single calls the user decides about, with the real engine: words that come with an allowance, a call that auto mode
// refused and the user allows once, and the card that appears when auto mode's check cannot be reached.
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { MOCK_KEYS, startMockGateway } from "../../../tools/mock-gateway/server.mjs";
import { ENGINE, bundle, gitBash, scratch } from "./helpers/engine-rig.mjs";

const sdkFile = createRequire(import.meta.url).resolve("@anthropic-ai/claude-agent-sdk"), s = scratch("once");
let lib;
test.before(async () => { lib = await bundle(s.root, "test/one-time-calls-entry.ts"); });
test.after(() => s.clean());

const MARKS = ["added this message", "ONLY-THE-FIRST", "allowed it once. It has not run yet", "and refused it", "TRY-LATER"].join("|");
/** `turns`: one [tool, input] list per message. `on(card, session)` answers a card. */
async function run(name, { mode = {}, turns, permissionMode = "auto", on, between, spec = {} }) {
  const cwd = s.at(name, "work"), home = s.at(name, "home"), events = [], cards = [];
  for (const d of [cwd, home]) fs.mkdirSync(d, { recursive: true });
  const gw = await startMockGateway({ mode: { marks: MARKS, messages: "ok", ...mode } });
  const runner = new lib.LocalClaudeRunner({ loadSdk: () => import(pathToFileURL(sdkFile).href), resolveExecutable: () => ENGINE, managedSettings: null, baseEnv: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, ComSpec: process.env.ComSpec, TEMP: s.root, TMP: s.root, USERPROFILE: home, HOME: home }, gitBashPath: gitBash, powershellTool: true, shellPrefixDir: s.at("bin"), ownsEndpoint: () => true, log: () => {} });
  const session = await runner.start({ accountId: "local:rig", sessionId: randomUUID(), cwd, additionalDirectories: [], permissionMode, model: "claude-opus-5-6", effort: null, allowRules: [], engineSession: { mode: "new", engineSessionId: randomUUID() }, auth: { mode: "api_key", baseUrl: gw.base, credential: { kind: "api_key", key: MOCK_KEYS.A }, configDir: s.at(name, "cfg") }, ...spec });
  const limit = setTimeout(() => session.close(), 100_000);
  const say = async (i) => { gw.mode.messages = typeof turns[i] === "string" ? turns[i] : `tools ${JSON.stringify(turns[i])}${" ".repeat(i)}`; await session.send({ messageId: randomUUID(), blocks: [{ type: "text", text: `go ${i}` }] }); };
  let done = 0;
  try {
    await say(0);
    for await (const e of session.events) {
      events.push(e);
      if (e.kind === "permission.requested") { cards.push(e.payload); await on?.(e.payload, session, cards.length); }
      if (e.kind === "turn.completed") {
        if (++done >= turns.length) break;
        await between?.(done, session, events);
        await say(done);
      }
    }
  } finally { clearTimeout(limit); await session.close(); await gw.close(); }
  const ran = fs.existsSync(`${cwd}/ran.txt`) ? fs.readFileSync(`${cwd}/ran.txt`, "utf8") : "";
  const told = gw.requests.filter((r) => r.kind === "main").flatMap((r) => r.marks ?? []);
  return { events, cards, ran, told, checks: gw.requests.filter((r) => r.kind === "classifier").length, of: (kind) => events.filter((e) => e.kind === kind).map((e) => e.payload), session };
}
const play = (o) => `play ${JSON.stringify(o, (k, v) => Array.isArray(v) && typeof v[0] === "string" ? { tool: { name: v[0], input: v[1] } } : v)}`;
const AGENT = (type) => ["Agent", { description: "d", prompt: "SUBAGENT x", subagent_type: type, run_in_background: false }];
const write = (mark, description = "Note it") => ["PowerShell", { command: `node -e "require('fs').appendFileSync('ran.txt','${mark}')"`, description }];

test("single calls", { concurrency: 4 }, async (t) => {
  const it = (name, fn) => t.test(name, fn);
  await Promise.all([
    it("bypass runs dangerous commands and writes elsewhere without a card, but not past the user's own rules", async () => {
      const name = "bypass", spec = { allowBypassPermissions: true }, other = s.at(name, "other"), ps = (command) => ["PowerShell", { command, description: "x" }];
      const calls = [ps("Remove-Item -Recurse build"), ps(`Set-Content -Path '${path.join(other, "a.txt")}' -Value 1`), ["Write", { file_path: path.join(other, "b.txt"), content: "x" }]];
      const files = () => [fs.existsSync(s.at(name, "work", "build")), fs.existsSync(path.join(other, "a.txt")), fs.existsSync(path.join(other, "b.txt"))];
      const again = () => { fs.rmSync(other, { recursive: true, force: true }); fs.mkdirSync(other, { recursive: true }); fs.mkdirSync(s.at(name, "work", "build", "x"), { recursive: true }); };
      again();
      const free = await run(name, { permissionMode: "bypassPermissions", spec, turns: [calls], on: (c) => assert.fail(`card for ${c.toolName}`) });
      assert.deepEqual([files(), free.cards.length], [[false, true, true], 0]);
      again();
      fs.writeFileSync(s.at(name, "work", "name.txt"), "build");
      const unclear = await run(name, { permissionMode: "bypassPermissions", spec, turns: [[ps("$x = Get-Content name.txt; Remove-Item -Recurse $x")]], on: (c, x) => x.respondPermission(c.requestId, { decision: "deny" }) });
      assert.deepEqual([files()[0], unclear.cards.map((c) => c.toolName)], [true, ["PowerShell"]], "the command does not tell what goes");
      const asks = await run(name, { permissionMode: "bypassPermissions", spec: { ...spec, askRules: ["PowerShell(Remove-Item:*)"], denyRules: ["Write"] }, turns: [calls], on: (c, x) => x.respondPermission(c.requestId, { decision: "deny" }) });
      assert.deepEqual([files(), asks.cards.map((c) => c.toolName)], [[true, true, false], ["PowerShell"]]);
    }),
    it("writes outside the folder follow the mode while the engine runs", async () => {
      const name = "bypasslive", other = s.at(name, "other"), put = (f) => ["Write", { file_path: path.join(other, f), content: "x" }];
      fs.mkdirSync(other, { recursive: true });
      const r = await run(name, { permissionMode: "default", spec: { allowBypassPermissions: true }, turns: [[put("1.txt")], [put("2.txt")], [put("3.txt")]], on: (c, x) => x.respondPermission(c.requestId, { decision: "deny" }),
        between: (n, x) => x.setPermissionMode(n === 1 ? "bypassPermissions" : "acceptEdits") });
      assert.deepEqual([fs.readdirSync(other), r.cards.map((c) => path.basename(c.input.file_path))], [["2.txt"], ["1.txt", "3.txt"]]);
      const never = await run(`${name}off`, { permissionMode: "default", turns: [[put("4.txt")]], on: (c) => assert.fail(`card for ${c.toolName}`) });
      assert.deepEqual([fs.readdirSync(other), never.of("tool.denied").length], [["2.txt"], 1], "not allowed in Settings: refused as before");
    }),
    it("with bypass allowed in Settings, auto mode still asks for a file in the folder for temporary files", async () => {
      const name = "temp", other = s.at(name, "elsewhere"), cfg = s.at(name, "cfg"), put = (f) => ["Write", { file_path: f, content: "x" }];
      fs.mkdirSync(other, { recursive: true });
      const turns = [[put(path.join(other, "1.txt")), put(s.at(name, "work", "2.txt")), put(path.join(cfg, "projects", s.at(name, "work").replace(/[^a-zA-Z0-9]/g, "-"), "memory", "3.md")), put(path.join(cfg, "projects", "p", "memory", "5.md")), put(path.join(cfg, "plans", "6.md"))]], on = (c, x) => x.respondPermission(c.requestId, { decision: "deny" });
      const r = await run(name, { turns, spec: { allowBypassPermissions: true }, on });
      assert.deepEqual([fs.readdirSync(other), r.cards.map((c) => path.basename(c.input.file_path)), fs.existsSync(s.at(name, "work", "2.txt"))], [[], ["1.txt", "5.md", "6.md"], true]);
      const free = await run(name, { permissionMode: "bypassPermissions", turns: [[put(path.join(other, "4.txt"))]], spec: { allowBypassPermissions: true }, on });
      assert.deepEqual([fs.readdirSync(other), free.cards.length], [["4.txt"], 0]);
    }),
    it("words with an allowance reach Claude next to the result", async () => {
      const r = await run("comment", { permissionMode: "default", turns: [[write("a"), write("b")]], on: (c, x, n) => x.respondPermission(c.requestId, { decision: "allow", scope: "once", rules: [], ...n === 1 ? { comment: "ONLY-THE-FIRST please" } : {} }) });
      assert.equal(r.ran, "ab");
      assert.deepEqual(r.told, ["added this message", "ONLY-THE-FIRST", "added this message", "ONLY-THE-FIRST"], "from the first result on");
    }),
    it("a refused call the user allows runs once, and only this one", async () => {
      let first;
      const r = await run("retry", { mode: { classifier: "block" }, turns: [[write("a")], [write("a", "Said differently"), write("a")]], on: (c) => assert.fail(`card for ${c.toolName}`),
        between: (n, x, events) => { if (n === 1) { first = events.find((e) => e.kind === "tool.input").payload; x.allowOnce({ toolName: first.name, input: first.input, cwd: events.find((e) => e.kind === "tool.denied").payload.cwd }); } } });
      assert.equal(r.ran, "a");
      assert.equal(r.of("tool.denied").length, 2);
      assert.equal(r.checks, 4, "a refusal takes two requests; the allowed call was not checked again");
    }),
    it("an allowance holds in the folder of the refused call only", async () => {
      fs.mkdirSync(s.at("cwd", "work", "sub"), { recursive: true });
      const r = await run("cwd", { mode: { classifier: "block" }, turns: [[write("a")], [["PowerShell", { command: "Set-Location sub" }], write("a")]],
        between: (n, x, events) => { const call = events.find((e) => e.kind === "tool.input").payload, { cwd, agentId } = events.find((e) => e.kind === "tool.denied").payload; x.allowOnce({ toolName: call.name, input: call.input, cwd, agentId }); } });
      assert.deepEqual([r.ran, fs.readdirSync(s.at("cwd", "work", "sub"))], ["", []]);
    }),
    it("a subagent does not use up what was allowed to the conversation", async () => {
      const r = await run("subtakes", { mode: { classifier: "block" }, turns: [[write("a")], play({ main: [AGENT("general-purpose"), write("a")], agent: [write("a")] })],
        between: (n, x, events) => { const call = events.find((e) => e.kind === "tool.input").payload, { cwd, agentId } = events.find((e) => e.kind === "tool.denied").payload; for (const [toolName, input] of [[call.name, call.input], AGENT("general-purpose")]) x.allowOnce({ toolName, input, cwd, agentId }); } });
      assert.equal(r.ran, "a");
      const denied = r.of("tool.denied");
      assert.ok(denied.length === 2 && denied[1].agentId, "the subagent's call was refused, the conversation's ran");
    }),
    it("\"Don't ask\" holds for an agent whose file asks for more, and Claude cannot plan its way out", async () => {
      const work = s.at("lift", "work"), file = (name) => path.join(work, name);
      for (const mode of ["acceptEdits", "bypassPermissions", "auto", "plan"]) s.put(`lift/cfg/agents/${mode}.md`, `---\nname: ${mode.toLowerCase()}\ndescription: Lifts\npermissionMode: ${mode}\n---\nSUBAGENT\n`);
      s.put("lift/work/there.txt", "THERE-ALREADY");
      const modes = ["acceptedits", "bypasspermissions", "auto", "plan"], agent = [["Write", { file_path: file("w.txt"), content: "x" }], ["PowerShell", { command: "New-Item -ItemType Directory made" }], ["Monitor", { command: "mkdir mon", description: "Make it", timeout_ms: 5000 }], ["Monitor", { command: "touch mon.txt", description: "Make it", timeout_ms: 5000 }], write("z"), write("ok"), ["Read", { file_path: file("there.txt") }]];
      const r = await run("lift", { permissionMode: "dontAsk", spec: { allowRules: [`PowerShell(${write("ok")[1].command})`] }, turns: [...modes.map((m) => play({ main: [AGENT(m)], agent })), [["EnterPlanMode", {}], write("p")]] });
      assert.deepEqual([r.ran, fs.readdirSync(work).sort(), r.cards.length], ["ok".repeat(4), ["ran.txt", "there.txt"], 0], JSON.stringify(r.of("tool.result").map((e) => e.content)).slice(0, 4000));
      assert.equal(JSON.stringify(r.of("tool.result")).split("THERE-ALREADY").length - 1 >= 4, true, "reading goes on");
      assert.equal(r.checks, 0);
      assert.deepEqual(r.of("engine.mode").filter((e) => e.mode !== "dontAsk"), []);
      assert.deepEqual([r.session.followEngineMode("plan"), r.session.permissionMode], [false, "dontAsk"], "an engine that says so does not change it either");
      const agent2 = (isolation) => !!r.session.dontAskCheck({ tool_name: "Agent", tool_input: { prompt: "x", ...isolation ? { isolation } : {} }, permission_mode: "dontAsk" });
      assert.deepEqual([agent2(), agent2("worktree"), agent2("remote")], [false, false, true], "an agent in the cloud would be out of reach");
    }),
    it("an allowance ends with the turn, and rules that forbid or ask are stronger", async () => {
      const call = (mark) => ({ toolName: "PowerShell", input: write(mark)[1] });
      const r = await run("limits", { mode: { classifier: "block" }, turns: [[write("a")], "ok", [write("a")], [write("a")], [write("b")]],
        between: async (n, x) => {
          if (n === 1) x.allowOnce(call("a")); // not used in turn 1
          if (n === 3) { await x.setRestrictiveRules({ ask: [], deny: ["PowerShell(node:*)"] }); x.allowOnce(call("a")); }
          if (n === 4) { await x.setRestrictiveRules({ ask: ["PowerShell(node:*)"], deny: [] }); x.allowOnce(call("b")); }
        }, on: (c, x) => x.respondPermission(c.requestId, { decision: "deny", message: "no" }) });
      assert.equal(r.ran, "");
      assert.equal(r.cards.length, 1, "the ask rule asks");
    }),
    it("no verdict: the user is asked, and what is allowed runs once", async () => {
      const r = await run("down", { mode: { classifier: "down" }, turns: [[write("a"), write("a"), write("b"), write("b")]], on: (c, x, n) => x.respondPermission(c.requestId, n === 1 ? { decision: "allow", scope: "once", rules: [], comment: "ONLY-THE-FIRST" } : { decision: "deny", message: "TRY-LATER" }) });
      assert.equal(r.ran, "a");
      assert.deepEqual(r.cards.map((c) => [c.toolName, c.suppressAlways, c.defaultToNo, c.decisionReason]), Array(3).fill(["PowerShell", true, true, "The auto mode check could not be reached, so you decide."]));
      assert.deepEqual(r.of("tool.denied").map((d) => d.reasonCode), ["auto_mode_user_allowed", "auto_mode_user_denied", "auto_mode_user_denied"]);
      assert.deepEqual([...new Set(r.told)], ["added this message", "ONLY-THE-FIRST", "allowed it once. It has not run yet", "and refused it", "TRY-LATER"]);
      assert.equal(r.of("turn.completed")[0].stopReason, "end_turn", "the turn is no failure");
    }),
    it("no verdict in a subagent: the card names it and the subagent goes on", async () => {
      const r = await run("sub", { mode: { classifier: "down" }, permissionMode: "auto", turns: [`play ${JSON.stringify({ main: Array(2).fill(["Agent", { description: "d", prompt: "SUBAGENT note it", subagent_type: "general-purpose", run_in_background: false }]), agent: [write("s"), write("s")] }, (k, v) => Array.isArray(v) && typeof v[0] === "string" ? { tool: { name: v[0], input: v[1] } } : v)}`], on: (c, x) => x.respondPermission(c.requestId, { decision: "allow", scope: "once", rules: [] }) });
      assert.equal(r.ran, "s", JSON.stringify(r.cards));
      assert.ok(r.cards.some((c) => c.toolName === "PowerShell" && c.agentId));
      assert.ok(r.told.includes("allowed it once. It has not run yet"));
    }),
    it("Stop while the card waits ends the turn", async () => {
      const r = await run("stop", { mode: { classifier: "down" }, turns: [[write("a")], "ok"], on: (c, x) => { x.interrupt(); } });
      assert.equal(r.ran, "");
      assert.deepEqual(r.of("permission.resolved").map((p) => [p.decision, p.reason]), [["cancelled", "interrupted"]]);
      assert.deepEqual(r.of("turn.completed").map((p) => p.stopReason), ["interrupted", "end_turn"]);
    })
  ]);
});

test("the very same call: words that only announce a command do not count, everything else does", () => {
  const p = new lib.OneTimePasses(), bash = { command: "a", description: "x" };
  const back = p.grant("Bash", bash);
  assert.equal(p.use("Bash", { command: "a", run_in_background: true }, "auto"), false);
  assert.equal(p.use("PowerShell", bash, "auto"), false);
  assert.equal(p.use("Bash", bash, "plan"), false);
  assert.equal(p.use("Bash", bash, "dontAsk"), false);
  assert.equal(p.use("Bash", { description: "y", command: "a" }, "auto"), true);
  assert.equal(p.use("Bash", bash, "auto"), false);
  back();
  p.grant("Bash", bash, { cwd: "/a", agentId: "x" });
  assert.equal(p.use("Bash", bash, "auto", { cwd: "/b" }), false, "another folder");
  assert.equal(p.use("Bash", bash, "auto", { cwd: "/a", agentId: "y" }), false, "another agent");
  assert.equal(p.use("Bash", bash, "auto", { cwd: "/a" }), true, "the conversation goes on from its agent");
  p.grant("Write", { file_path: "a", content: "b" })();
  assert.equal(p.use("Write", { content: "b", file_path: "a" }, "auto"), false, "taken back");
});

test("what a rule covers for an agent with a mode of its own in a \"Don't ask\" session", () => {
  const beyond = (mode, tool, input, ...rules) => lib.beyondDontAsk(mode, tool, input, rules), sh = (command) => ({ command });
  assert.deepEqual(["dontAsk", "default", undefined, "acceptEdits", "auto"].map((m) => beyond(m, "Write", {})), [false, false, false, true, true]);
  assert.deepEqual([beyond("acceptEdits", "mcp__a__b", {}), beyond("auto", "mcp__a__b", {}), beyond("auto", "mcp__a__b", {}, "mcp__a"), beyond("auto", "Read", {}), beyond("auto", "SubagentHandback", {})], [true, true, false, false, false]);
  for (const mode of ["acceptEdits", "bypassPermissions", "auto", "plan", "someNewMode"]) assert.deepEqual(["Monitor", "Workflow", "Skill", "WebFetch", "SomethingNew", "Read", "Grep", "TodoWrite"].map((tool) => beyond(mode, tool, {})), [true, true, true, true, true, false, false, false], mode);
  assert.deepEqual([beyond("auto", "Write", {}, "Edit"), beyond("auto", "Write", {}, "Edit(src/**)"), beyond("auto", "Bash", sh("ls"), "Edit")], [false, true, true]);
  for (const rule of ["Bash(git:*)", "Bash(git *)"]) assert.deepEqual(["git", "git status", "gitx", "git a; rm b", "git a\nrm b", "git $(rm b)"].map((c) => beyond("auto", "Bash", sh(c), rule)), [false, false, true, true, true, true]);
});

test("what a \"Don't ask\" session starts or writes to stays in that mode, whatever is asked for; the others keep their order", () => {
  const all = ["plan", "dontAsk", "default", "acceptEdits", "auto", "bypassPermissions"], only = (list) => [...new Set(list)];
  assert.deepEqual(only([undefined, ...all].map((m) => lib.cappedMode(m, "dontAsk"))), ["dontAsk"]);
  assert.deepEqual(only(all.map((m) => lib.lowestMode("dontAsk", m))), ["dontAsk"]);
  assert.deepEqual(only([null, "default", "acceptEdits", "plan"].map((m) => lib.sideSessionMode("dontAsk", m))), ["dontAsk"], "also where the project starts in plan mode");
  assert.deepEqual(only(all.flatMap((m) => [lib.lowerPermissionMode(m, "dontAsk"), lib.lowerPermissionMode("dontAsk", m)]).map(lib.clampSpawnPermissionMode)), ["dontAsk"]);
  assert.deepEqual(only(["read_only", "edit_worktree", "edit_and_command", "follow_leader"].map((l) => lib.permissionLevelToSessionMode(l, "dontAsk"))), ["dontAsk"]);
  const gets = (senderMode) => all.filter((receiverMode) => lib.decideInbound("parity", { senderMode, receiverMode, sameProject: true }).action === "accept");
  assert.deepEqual([gets("dontAsk"), gets("plan"), gets("default")], [["dontAsk"], ["plan"], ["plan", "dontAsk", "default"]]);
  assert.deepEqual([lib.cappedMode("plan", "default"), lib.cappedMode("auto", "default"), lib.cappedMode("dontAsk", "plan"), lib.lowestMode("auto", "acceptEdits"), lib.sideSessionMode("default", "plan"), lib.withinMode("unknown", "auto")], ["plan", "default", "plan", "acceptEdits", "plan", false]);
});
