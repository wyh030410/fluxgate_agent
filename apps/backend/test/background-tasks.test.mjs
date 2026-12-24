// "Run in background" and Ultracode with the real engine, the panel groups, and staying awake for schedules.
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { bundle, engineRun, gitBash, scratch } from "./helpers/engine-rig.mjs";

const s = scratch("background"), lib = bundle(s.root, "test/background-tasks-entry.ts");
// Building the bundle is not part of any test's time.
test.before(() => lib);
test.after(() => s.clean());
const front = (name) => import(`../../frontend/src/workbench/lib/${name}.js`);
const windows = { skip: process.platform !== "win32" && "the rig starts the Windows engine" };

/** The runner, calling `act(session, event)` for each event while the turn is running. */
const watching = (LocalClaudeRunner, act) => ({
  LocalClaudeRunner: class {
    constructor(opts) { this.runner = new LocalClaudeRunner(opts); }
    async start(spec) {
      const session = await this.runner.start(spec);
      const events = (async function* () { for await (const e of session.events) { act(session, e); yield e; } })();
      return new Proxy(session, { get: (t, k) => k === "events" ? events : typeof t[k] === "function" ? t[k].bind(t) : t[k] });
    }
  }
});

test("a running command goes to the background by its tool id and the turn goes on", { ...windows, skip: windows.skip || (!gitBash && "needs Git Bash"), timeout: 280_000 }, async () => {
  const { LocalClaudeRunner } = await lib, dir = scratch("background-cmd");
  dir.put("w/a.txt", "x");
  // On a busy computer the engine, the shell and the answers take many times longer than usual. So no clock decides here:
  // the command runs longer than the test may, and a turn that waited for it would never end.
  let moved = null, wrong = null;
  const r = await engineRun(watching(LocalClaudeRunner, (session, e) => {
    if (e.kind !== "tool.input" || moved) return;
    moved = session.backgroundTool(e.payload.toolUseId);
    wrong = session.backgroundTool("toolu_unknown");
  }), dir, {
    cwd: dir.at("w"), limitMs: 240_000, runner: { backgroundWaitMs: 240_000 }, script: [["Bash", { command: "for i in $(seq 1 600); do echo line $i; sleep 1; done", description: "count" }]],
    spec: { permissionMode: "bypassPermissions", allowBypassPermissions: true }
  });
  assert.equal(await moved, true);
  assert.equal(await wrong, false, "another id moves nothing");
  assert.ok(r.events.some((e) => e.kind === "turn.completed"), "the turn did not wait for the command");
  assert.ok(!r.bodies.at(-1).includes("line 600"), "which still ran");
  assert.ok(r.events.some((e) => e.kind === "background.task"), "it is a task of the session");
  assert.match(r.bodies.at(-1), /running in the background|backgrounded/i, "Claude is told");
  dir.clean();
});

test("Ultracode reaches the engine at the start, and another effort keeps it on", { ...windows, timeout: 120_000 }, async () => {
  const { LocalClaudeRunner } = await lib, dir = scratch("ultracode");
  dir.put("w/a.txt", "x");
  const says = (body, state) => body.includes(state === "on" ? "Ultracode is on:" : "Ultracode is off —");
  const run = (ultracode, between) => engineRun({ LocalClaudeRunner }, dir, {
    cwd: dir.at("w"), messages: ["hi", "again"], spec: { model: "claude-opus-5-6", effort: "high", ultracode },
    between
  });
  const kept = await run(true, (_n, session) => session.setEffort("max")), ended = await run(true, (_n, session) => session.setUltracode(false)), without = await run(false);
  assert.ok(says(kept.bodies[0], "on"), "Claude is told that it is on");
  assert.ok(kept.bodies.at(-1).includes('"effort":"max"'), "with the new effort");
  assert.ok(!says(kept.bodies.at(-1), "off"), "and it was not turned off");
  assert.ok(says(ended.bodies.at(-1), "off"), "turned off, Claude is told so");
  assert.ok(!says(without.bodies.join(), "on"), "without it nothing is said");
  dir.clean();
});

test("what is sent when effort or Ultracode change", async () => {
  const { LocalClaudeSession } = await lib, sent = [];
  const session = Object.assign(Object.create(LocalClaudeSession.prototype), { spec: { ultracode: false }, engine: { exited: false, query: { applyFlagSettings: async (f) => void sent.push(f) } }, alive: () => true });
  await session.setEffort("high");
  await session.setUltracode(true);
  await session.setEffort("xhigh");
  await session.setUltracode(false);
  await session.setEffort("low");
  assert.deepEqual(sent, [{ effortLevel: "high" }, { ultracode: true }, { effortLevel: "xhigh", ultracode: true }, { ultracode: false }, { effortLevel: "low" }]);
});

test("the commands are checked", async () => {
  const { parseCommand } = await lib, base = { v: 1, clientId: "c", clientKind: "desktop", commandId: randomUUID(), sessionId: randomUUID() };
  assert.equal(parseCommand({ ...base, type: "task.background", toolUseId: "toolu_1" }).ok, true);
  assert.equal(parseCommand({ ...base, type: "task.background" }).ok, false);
  assert.equal(parseCommand({ ...base, type: "session.set_ultracode", on: true }).ok, true);
  assert.equal(parseCommand({ ...base, type: "session.set_ultracode", on: "yes" }).ok, false);
});

test("an active schedule keeps the computer awake only when that is switched on", async () => {
  const { ActivityTracker, KeepAwakeMonitor, SchedulerService } = await lib;
  let on = false, enabled = true, rows = [];
  const upcoming = () => SchedulerService.prototype.upcomingCount.call({ store: { listAllSchedules: () => rows } }, "me");
  const activity = new ActivityTracker(), awake = new KeepAwakeMonitor({ activity, enabled: () => enabled, schedules: () => on ? upcoming() : 0 });
  rows = [{ accountId: "me", status: "active", nextRunAt: "2027-01-01T00:00:00Z" }];
  assert.equal(awake.state().hold, false, "off by default");
  on = true;
  assert.deepEqual((({ hold, running, reason }) => ({ hold, running, reason }))(awake.state()), { hold: true, running: 0, reason: "schedule" });
  enabled = false;
  assert.equal(awake.state().hold, true, "separate from the switch for sessions");
  activity.setTurn("me", "s", true);
  assert.equal(awake.state().reason, "schedule");
  enabled = true;
  assert.equal(awake.state().reason, "running");
  activity.setTurn("me", "s", false);
  rows = [{ accountId: "me", status: "paused", nextRunAt: "2027-01-01T00:00:00Z" }, { accountId: "me", status: "active", nextRunAt: null }, { accountId: "other", status: "active", nextRunAt: "2027-01-01T00:00:00Z" }];
  assert.deepEqual([awake.state().hold, awake.state().reason], [false, "idle"], "paused, done and other accounts' schedules do not count");
});

test("two groups of panels: move, close, and what is kept", async () => {
  const { canMove, groupOf, isShown, movePanel, settle, splitRatio } = await front("paneGroups");
  const one = { opened: ["diff"], active: "diff" }, three = { opened: ["diff", "files", "terminal"], active: "terminal" };
  assert.equal(canMove(one, "diff", "lower"), false, "the only panel stays");
  let l = movePanel(three, "terminal", "lower");
  assert.deepEqual([l.lower, l.active, l.shown], [["terminal"], "terminal", { upper: "files", lower: "terminal" }]);
  assert.ok(isShown(l, "files") && isShown(l, "terminal") && !isShown(l, "diff"));
  l = settle({ ...l, active: "diff" }, l);
  assert.deepEqual(l.shown, { upper: "diff", lower: "terminal" }, "choosing a tab leaves the other group");
  const closed = settle({ ...l, opened: ["files", "terminal"], active: "terminal" }, l);
  assert.deepEqual([closed.active, closed.shown], ["files", { upper: "files", lower: "terminal" }], "the neighbour in the same group follows");
  const joined = settle({ ...closed, opened: ["files"], active: "files" }, closed);
  assert.deepEqual([joined.lower, joined.shown], [[], null], "an empty group gives its space back");
  assert.equal(movePanel(l, "terminal", "upper").lower.length, 0);
  assert.equal(groupOf(three, "diff"), "upper");
  assert.deepEqual([splitRatio("0.05"), splitRatio("0.9"), splitRatio("x"), splitRatio(0.4)], [0.2, 0.8, 0.5, 0.4]);

  const store = new Map();
  globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => void store.set(k, String(v)) };
  const { loadPanes, savePanes } = await front("paneLayoutStore");
  savePanes("a", { opened: l.opened, active: l.active, panelsVisible: true, lower: l.lower, shown: l.shown });
  assert.deepEqual([loadPanes("a").lower, loadPanes("a").shown], [["terminal"], { upper: "diff", lower: "terminal" }]);
  savePanes("a", { opened: ["diff"], lower: [], shown: null });
  assert.equal("lower" in loadPanes("a"), false);
  delete globalThis.localStorage;
});
