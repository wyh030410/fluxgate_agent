// Stop at every moment of a turn, and an engine that has to start again between two turns: the session service with the
// real built-in Claude Code against a model server on 127.0.0.1.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildBackend } from "./helpers/backend-process.mjs";
import { A, engineApp, until } from "./helpers/engine-app.mjs";
import { startEngineGateway } from "./helpers/engine-gateway.mjs";

let mod, dir, gateway;
test.before(async () => {
  fs.mkdirSync("test/.generated", { recursive: true });
  dir = fs.mkdtempSync(path.resolve("test/.generated/stop-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/conversation-loop-entry.ts" });
  mod = await import(pathToFileURL(file).href);
  gateway = await startEngineGateway();
});
test.after(async () => { await gateway.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const of = (a, s, kind) => a.events(s).filter((e) => e.kind === kind).map((e) => e.payload);
/** Presses Stop `delay` ms after the session gets into `state` (-1: in that very moment). */
function stopAt(a, s, state, delay) {
  const live = a.svc.liveFor(A, s);
  return new Promise((resolve, reject) => {
    const press = () => a.run("turn.interrupt", { sessionId: s }).then(resolve, reject), seen = (e) => {
      if (e.kind !== "session.state" || e.payload.state !== state) return;
      live.listeners.delete(seen), delay < 0 ? press() : setTimeout(press, delay);
    };
    live.listeners.add(seen);
  });
}
async function idle(a, s) {
  await until("it is idle", () => !["running", "starting", "stopping"].includes(a.svc.getSession(A, s).state));
  await sleep(600); // Nothing comes after it.
  assert.deepEqual([a.svc.getSession(A, s).state, a.svc.live.get(s).busy], ["idle", false]);
}

test("Stop counts at every moment, and the turn ends once and as stopped", { concurrency: 4 }, async (t) => {
  await Promise.all([["starting", -1, false], ["starting", 0, false], ["running", -1, false], ["running", 0, false], ["running", 300, false], ["running", -1, true], ["running", 0, true], ["running", 300, true]].map(([state, delay, warm]) => t.test(`${state} ${delay} ${warm ? "warm" : "cold"}`, async (t) => {
    const a = await engineApp(t, { mod, dir, gateway }), s = await a.create(), before = warm ? ["end_turn"] : [];
    if (warm) await a.run("message.send", { sessionId: s, text: "FIRST" }), await until("the first answer", () => a.turns(s) === 1 && a.svc.getSession(A, s).state === "idle");
    const pressed = stopAt(a, s, state, delay);
    await a.run("message.send", { sessionId: s, text: "SLOW 2500 STOPPED-ONE" });
    assert.deepEqual(await pressed, { wasRunning: true });
    await idle(a, s);
    assert.deepEqual([of(a, s, "turn.completed").map((p) => p.stopReason), of(a, s, "turn.started").length, of(a, s, "error").length], [[...before, "interrupted"], before.length + 1, 0]);
    await a.run("message.send", { sessionId: s, text: "GO ON" });
    await until("the next answer", () => a.turns(s) === before.length + 2);
    assert.equal(of(a, s, "turn.completed").at(-1).stopReason, "end_turn");
    assert.ok(gateway.requests.findLast((r) => r.text.includes("GO ON") && r.text.includes("STOPPED-ONE")), "Claude knows the stopped message");
  })));
});

test("a loop ends with a Stop in the first moment of its round", async (t) => {
  const a = await engineApp(t, { mod, dir, gateway, minuteMs: 1500 }), s = await a.create();
  await a.run("message.send", { sessionId: s, text: "FIRST" });
  await until("the first answer", () => a.turns(s) === 1 && a.svc.getSession(A, s).state === "idle");
  for (const delay of [-1, 0]) {
    const pressed = stopAt(a, s, "running", delay);
    await a.run("loop.start", { sessionId: s, prompt: "SLOW 6000 x", everyMinutes: 1 });
    await pressed;
    await until("the end of the loop", () => a.loops(s).at(-1).loop === null);
    assert.equal(a.loops(s).at(-1).reason, "interrupted");
    await idle(a, s);
  }
});

test("an engine that is ended before it began the turn does not leave the session at work", async (t) => {
  // Too slow to answer the stop, and one that is ended with every stop (suggestions on).
  for (const [name, opts, settings] of [["slow", { interruptTimeoutMs: 1 }, []], ["suggestions", {}, [["suggestions.enabled", true], ["summaries.enabled", false]]]]) {
    const a = await engineApp(t, { mod, dir, gateway, wrap: (runner) => (Object.assign(runner.opts, opts), runner) }), s = await a.create();
    for (const [key, value] of settings) await a.run("settings.set", { scope: "account", key, value });
    const pressed = stopAt(a, s, "running", 0);
    await a.run("message.send", { sessionId: s, text: "SLOW 6000 x" });
    await pressed, await idle(a, s);
    assert.deepEqual(of(a, s, "turn.completed").map((p) => p.stopReason), ["interrupted"], name);
    await a.run("message.send", { sessionId: s, text: "again" });
    await until("the next answer", () => a.turns(s) === 2);
    assert.equal(of(a, s, "turn.completed")[1].stopReason, "end_turn", name + JSON.stringify(of(a, s, "error")));
  }
});

test("an engine that was ended before it wrote a word of the conversation: the next one begins it", async (t) => {
  const a = await engineApp(t, { mod, dir, gateway }), s = await a.create();
  await a.run("message.send", { sessionId: s, text: "LEFT" });
  await until("the answer", () => a.turns(s) === 1 && a.svc.getSession(A, s).state === "idle");
  const rs = a.svc.live.get(s).runner, projects = path.join(a.configDir, "projects"), file = path.join(projects, fs.readdirSync(projects, { recursive: true }).find((f) => f.endsWith(".jsonl")));
  await rs.hardStop(rs.engine);
  // What it leaves when it is ended a moment after its start.
  fs.writeFileSync(file, `${JSON.stringify({ type: "api-request-route", provider: "customEndpoint", sessionId: rs.engineSessionId })}\n`);
  await a.run("message.send", { sessionId: s, text: "again" });
  await until("the next answer", () => a.turns(s) === 2);
  assert.deepEqual([of(a, s, "turn.completed")[1].stopReason, of(a, s, "error")], ["end_turn", []]);
});

test("a message that waits for the next turn is not lost when the engine starts again in between", async (t) => {
  const a = await engineApp(t, { mod, dir, gateway }), s = await a.create();
  await a.run("message.send", { sessionId: s, text: "SLOW 1500 ONE" });
  await until("it asks the model", () => gateway.requests.at(-1)?.text.includes("SLOW 1500 ONE"));
  for (const text of ["SLOW 3000 WAITS-TWO", "WAITS-THREE"]) await a.run("message.send", { sessionId: s, text });
  a.svc.refreshEngines(A);
  const engine = a.svc.live.get(s).runner;
  await until("both were answered", () => ["WAITS-TWO", "WAITS-THREE"].every((x) => gateway.requests.at(-1).text.includes(x)));
  await idle(a, s);
  assert.notEqual(a.svc.live.get(s).runner, engine, "the new settings count");
  assert.equal(of(a, s, "error").length, 0);
});
