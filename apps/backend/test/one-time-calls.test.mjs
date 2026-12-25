// Single calls the user decides about, with the real engine: words that come with an allowance, a call that auto mode
// refused and the user allows once, and the card that appears when auto mode's check cannot be reached.
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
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
const write = (mark, description = "Note it") => ["PowerShell", { command: `node -e "require('fs').appendFileSync('ran.txt','${mark}')"`, description }];

test("single calls", { concurrency: 4 }, async (t) => {
  const it = (name, fn) => t.test(name, fn);
  await Promise.all([
    it("words with an allowance reach Claude next to the result", async () => {
      const r = await run("comment", { permissionMode: "default", turns: [[write("a"), write("b")]], on: (c, x, n) => x.respondPermission(c.requestId, { decision: "allow", scope: "once", rules: [], ...n === 1 ? { comment: "ONLY-THE-FIRST please" } : {} }) });
      assert.equal(r.ran, "ab");
      assert.deepEqual(r.told, ["added this message", "ONLY-THE-FIRST", "added this message", "ONLY-THE-FIRST"], "from the first result on");
    }),
    it("a refused call the user allows runs once, and only this one", async () => {
      let first;
      const r = await run("retry", { mode: { classifier: "block" }, turns: [[write("a")], [write("a", "Said differently"), write("a")]], on: (c) => assert.fail(`card for ${c.toolName}`),
        between: (n, x, events) => { if (n === 1) { first = events.find((e) => e.kind === "tool.input").payload; x.allowOnce({ toolName: first.name, input: first.input }); } } });
      assert.equal(r.ran, "a");
      assert.equal(r.of("tool.denied").length, 2);
      assert.equal(r.checks, 4, "a refusal takes two requests; the allowed call was not checked again");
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
  p.grant("Write", { file_path: "a", content: "b" })();
  assert.equal(p.use("Write", { content: "b", file_path: "a" }, "auto"), false, "taken back");
});
