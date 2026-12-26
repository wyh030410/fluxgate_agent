// Which finished turns bring a notification: a good end, an error, the turn limit and a caught-up scheduled run;
// not the user's own stop and not the turns start-up closes after a crash.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/turn-notices");
let mod;
test.before(async () => {
  await mkdir(generated, { recursive: true });
  const outfile = path.join(generated, "notify.mjs");
  await build({ entryPoints: ["src/workbench/notify.ts"], bundle: true, platform: "node", format: "esm", outfile, logLevel: "error" });
  mod = await import(pathToFileURL(outfile).href);
});
test.after(() => rm(generated, { recursive: true, force: true }));

function setup({ locale = "en", visible = false, off = null, supported = true } = {}) {
  const shown = [], focused = [], statuses = [];
  let listener, seq = 0;
  const notify = mod.registerNotify({
    onStatus: (notice) => statuses.push(notice),
    getLocale: () => locale, getAccountId: () => "a", kindEnabled: (kind) => kind !== off, isSupported: () => supported, ledger: { claim: () => true },
    getSession: () => ({ title: "Fix login", archived: false, scheduled: false }), isSessionVisible: () => visible, focusSession: (_, id) => focused.push(id),
    createNotification: ({ title, body }) => { const on = {}; shown.push({ title, body, click: () => on.click() }); return { on: (name, run) => { on[name] = run; }, show() {}, close() {} }; },
    subscribe: (run) => (listener = run, () => {})
  });
  const send = (kind, payload, delivery = "live") => listener({ v: 1, id: `e${++seq}`, seq, accountId: "a", sessionId: "s1", kind, payload }, delivery);
  return { shown, focused, statuses, notify, send, turn: (stopReason, errorCode = null) => send("turn.completed", { stopReason, errorCode }) };
}

test("good ends, errors and the turn limit are announced, each with its own text", () => {
  const { shown, focused, turn } = setup();
  turn("end_turn"), turn("error", "UPSTREAM_ERROR"), turn("max_turns"), turn("interrupted"), turn("error", "ENGINE_CRASHED");
  assert.deepEqual(shown.map((n) => n.title), ["Session completed", "Session stopped with an error", "Session reached its turn limit"]);
  assert.equal(shown[1].body, "Fix login");
  shown[1].click();
  assert.deepEqual(focused, ["s1"]);
});
test("nothing for the session on screen, with the setting off, or when events are replayed", () => {
  const seen = setup({ visible: true }), off = setup({ off: "taskDone" }), replay = setup();
  seen.turn("error", "X"), off.turn("error", "X"), replay.send("turn.completed", { stopReason: "error", errorCode: "X" }, "replay");
  assert.deepEqual([seen.shown, off.shown, replay.shown], [[], [], []]);
});
test("a caught-up scheduled run is announced, a run on time is not", () => {
  const { shown, send } = setup({ locale: "zh" });
  send("schedule.run.started", { runId: "r", sessionId: "s1" }), send("schedule.run.started", { runId: "r", sessionId: "s1", catchUp: true });
  assert.deepEqual(shown.map((n) => n.title), ["正在补跑错过的定时任务"]);
});
test("the app's own notice knows what happened, now and after a reload of the page", async () => {
  const { shown, statuses, notify, send, turn } = setup({ supported: false });
  turn("end_turn"), turn("error", "UPSTREAM_ERROR"), turn("max_turns"), send("permission.requested", { requestId: "p1" }), send("schedule.run.started", { runId: "r", catchUp: true });
  const kinds = ["taskDone", "stopped", "limited", "approvalNeeded", "catchUp"];
  assert.deepEqual([shown, statuses.map((n) => n.kind), notify.pendingNotices().map((n) => n.kind)], [[], kinds, kinds]);
  // It passes through the preload script, which copies known fields only.
  const outfile = path.join(generated, "preload-notify.mjs"), got = [];
  await build({ entryPoints: ["src/workbench/preload-notify.ts"], bundle: true, platform: "node", format: "esm", outfile, logLevel: "error" });
  const on = {}, bridge = (await import(pathToFileURL(outfile).href)).createNotifyPreloadBridge({ on: (channel, run) => { on[channel] = run; } });
  bridge.onNotifyStatus((n) => got.push(n.kind));
  for (const notice of [...statuses, { ...statuses[0], kind: { bad: 1 } }]) Object.values(on)[0]({}, notice);
  assert.deepEqual(got, [...kinds, "taskDone"]);
});
