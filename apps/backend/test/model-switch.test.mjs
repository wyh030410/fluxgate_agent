// "Ask before switching models": the real built-in Claude Code asks when a model declines a message, the user answers.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildBackend } from "./helpers/backend-process.mjs";
import { A, engineApp, until } from "./helpers/engine-app.mjs";
import { startEngineGateway } from "./helpers/engine-gateway.mjs";
import { modelSwitchInput, modelSwitchResult } from "../src/workbench/runners/model-switch.ts";

const MODEL = "claude-opus-5-5";
let mod, dir, gateway;
test.before(async () => {
  fs.mkdirSync("test/.generated", { recursive: true });
  dir = fs.mkdtempSync(path.resolve("test/.generated/switch-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/conversation-loop-entry.ts" });
  mod = await import(pathToFileURL(file).href);
  gateway = await startEngineGateway({ reply: (prompt, body) => body.tools?.length && body.model === MODEL && JSON.stringify(body.messages).includes("FLAGGED") ? { refusal: "PARTIAL" } : prompt.includes("<summary>") ? "<summary>\nFOLDED\n</summary>" : null });
});
test.after(async () => { await gateway.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); });

const kinds = (a, s, kind) => a.events(s).filter((e) => e.kind === kind).map((e) => e.payload);
async function flagged(a, ask = true) {
  await a.run("settings.set", { scope: "account", key: "models.askBeforeSwitch", value: ask });
  const s = await a.create({ model: MODEL });
  await a.run("message.send", { sessionId: s, text: "FLAGGED hello" });
  return { s, card: ask ? await until("the card", () => kinds(a, s, "permission.requested")[0]) : null };
}

test("switch: the other model answers and stays; the setting off: it happens by itself", async (t) => {
  const a = await engineApp(t, { mod, dir, gateway }), { s, card } = await flagged(a);
  assert.deepEqual([card.kind, card.input.mode, card.input.from], ["elicitation", "model_switch", MODEL]);
  await until("the wait", () => a.svc.getSession(A, s).state === "waiting_approval");
  await a.run("permission.respond", { sessionId: s, requestId: card.requestId, decision: "allow", scope: "once", answers: {} });
  await until("the answer", () => a.turns(s) === 1);
  assert.equal(kinds(a, s, "turn.completed")[0].stopReason, "end_turn");
  assert.equal(gateway.requests.at(-1).model, card.input.to);
  await until("the model of the session", () => a.svc.getSession(A, s).model === card.input.to);
  const auto = await flagged(a, false);
  await until("the answer", () => a.turns(auto.s) === 1);
  assert.equal(kinds(a, auto.s, "permission.requested").length, 0);
  assert.ok(kinds(a, auto.s, "notification").some((n) => n.key === "refusal_fallback"));
});

test("a model the list does not name: the session says it answers, goes on with it after a new start and in a fork", async (t) => {
  const offered = [MODEL, "claude-sonnet-5"].map((id) => ({ id, label: id, available: true, efforts: [] }));
  const a = await engineApp(t, { mod, dir, gateway, hooks: { modelCatalog: async () => offered } }), { s } = await flagged(a, false);
  await until("the answer", () => a.turns(s) === 1);
  const to = kinds(a, s, "notification").find((n) => n.key === "refusal_fallback").params.to;
  assert.ok(!offered.some((m) => m.id === to));
  await until("the model of the session", () => a.svc.getSession(A, s).model === to);
  assert.deepEqual(kinds(a, s, "session.config").filter((c) => c.field === "model").map((c) => [c.value, c.previous]), [[to, MODEL]]);
  await a.close();
  await a.run("message.send", { sessionId: s, text: "again" });
  await until("the next answer", () => a.turns(s) === 2);
  assert.deepEqual([kinds(a, s, "turn.completed")[1].stopReason, gateway.requests.at(-1).model], ["end_turn", to]);
  const fork = (await a.run("session.fork", { sessionId: s, fromMessageId: kinds(a, s, "assistant.message").at(-1).messageId })).sessionId;
  await a.run("message.send", { sessionId: fork, text: "in the fork" });
  await until("the answer in the fork", () => a.turns(fork) === 1);
  assert.equal(gateway.requests.at(-1).model, to);
  // Also when the first conversation has gone back to another model since.
  const later = (await a.run("session.fork", { sessionId: s, fromMessageId: kinds(a, s, "assistant.message").at(-1).messageId })).sessionId;
  await a.run("session.set_model", { sessionId: s, model: "claude-sonnet-5" });
  await a.run("message.send", { sessionId: later, text: "in the second fork" });
  await until("the answer in the second fork", () => a.turns(later) === 1);
  assert.equal(gateway.requests.at(-1).model, to);
  // The user cannot choose it, and a model only the user chose is refused when it is gone.
  await assert.rejects(a.run("session.set_model", { sessionId: s, model: to }), { hint: "model_unknown" });
  const own = await a.create({ model: "claude-sonnet-5" });
  offered.pop();
  await assert.rejects(a.run("message.send", { sessionId: own, text: "hello" }), { hint: "model_unknown" });
});

test("stay: nothing is sent to the other model, the part of the answer goes, the conversation goes on", async (t) => {
  const a = await engineApp(t, { mod, dir, gateway }), { s, card } = await flagged(a), n = gateway.requests.length;
  await a.run("permission.respond", { sessionId: s, requestId: card.requestId, decision: "deny" });
  await until("the end", () => a.turns(s) === 1);
  assert.equal(gateway.requests.length, n);
  assert.equal(a.svc.getSession(A, s).model, MODEL);
  assert.equal(kinds(a, s, "turn.completed")[0].stopReason, "refusal");
  const shown = kinds(a, s, "assistant.message").at(-1).messageId;
  assert.deepEqual(kinds(a, s, "message.retracted").flatMap((p) => p.blocks.map((b) => b.messageId)), [shown]);
  // The setting reaches an open session too.
  await a.run("settings.set", { scope: "account", key: "models.askBeforeSwitch", value: false });
  await until("the engine ends", () => !a.svc.live.get(s).runner);
  await a.run("session.set_model", { sessionId: s, model: "claude-sonnet-5" });
  await a.run("message.send", { sessionId: s, text: "again" });
  await until("the next answer", () => a.turns(s) === 2);
  assert.equal(kinds(a, s, "turn.completed")[1].stopReason, "end_turn");
});

test("stop while it asks ends the turn and the card", async (t) => {
  const a = await engineApp(t, { mod, dir, gateway }), { s, card } = await flagged(a);
  await a.run("turn.interrupt", { sessionId: s });
  await until("the end", () => a.turns(s) === 1);
  assert.equal(kinds(a, s, "permission.resolved")[0].decision, "cancelled");
  assert.equal(a.svc.getSession(A, s).state, "idle");
  await assert.rejects(a.run("permission.respond", { sessionId: s, requestId: card.requestId, decision: "allow", scope: "once", answers: {} }));
});

test("a summary: nothing goes to the other model unless it may", async (t) => {
  const a = await engineApp(t, { mod, dir, gateway });
  await a.run("settings.set", { scope: "account", key: "models.askBeforeSwitch", value: true });
  const s = await a.create({ model: "claude-sonnet-5" });
  for (const text of ["FLAGGED one", "two"]) { const n = a.turns(s); await a.run("message.send", { sessionId: s, text }); await until("the answer", () => a.turns(s) > n); }
  await a.run("session.set_model", { sessionId: s, model: MODEL });
  const messageId = kinds(a, s, "message.user")[1].messageId, n = gateway.requests.length;
  await assert.rejects(a.run("session.summarize", { sessionId: s, messageId, direction: "from" }), { hint: "summarize_declined" });
  assert.deepEqual([...new Set(gateway.requests.slice(n).map((r) => r.model))], [MODEL]);
  assert.equal(kinds(a, s, "conversation.reset").length, 0);
  await a.run("settings.set", { scope: "account", key: "models.askBeforeSwitch", value: false });
  await a.run("session.summarize", { sessionId: s, messageId, direction: "from" });
  assert.equal(kinds(a, s, "conversation.reset").length, 1);
  assert.notEqual(gateway.requests.at(-1).model, MODEL);
});

test("a side question: another model answers only if it may, also when the setting changes in between", async (t) => {
  const a = await engineApp(t, { mod, dir, gateway }), s = await a.create({ model: "claude-sonnet-5" }), seen = [];
  await a.run("message.send", { sessionId: s, text: "FLAGGED one" });
  await until("the answer", () => a.turns(s) === 1);
  await a.run("session.set_model", { sessionId: s, model: MODEL });
  let ask = true;
  const side = mod.createSideQuestionService({ store: a.svc.store, runners: a.svc.runners, defaultRunnerKind: "local-claude", auth: a.svc.auth, askBeforeModelSwitch: () => ask, publish: (_a, _s, kind, p) => kind === "side.output" && seen.push(p) });
  t.after(() => side.shutdown());
  const { sideId } = await side.open(A, s, kinds(a, s, "assistant.message").at(-1).messageId);
  const put = async (text) => { const n = gateway.requests.length; seen.length = 0; await side.send(A, sideId, text); await until("the end", () => seen.some((p) => p.kind === "turn.completed") && !side.isAsking(A, s)); return gateway.requests.slice(n); };
  // The engine tries once more by itself and keeps the first part of the declined answer, with a line that says so.
  const left = () => { const gone = new Set(seen.filter((p) => p.kind === "message.retracted").flatMap((p) => p.payload.blocks.map((b) => b.messageId))); return seen.filter((p) => p.kind === "assistant.message" && !gone.has(p.payload.messageId)).length; };
  const notes = () => seen.filter((p) => p.kind === "notification").map((p) => [p.payload.key, p.payload.params?.from]);
  for (const round of ["what is this", "and this"]) {
    assert.deepEqual([...new Set((await put(round)).map((r) => r.model))], [MODEL]);
    assert.deepEqual([notes(), left()], [[["safeguards_retry", "Opus 5.5"], ["refusal_no_fallback", MODEL]], 1]);
  }
  ask = false;
  const other = await put("now you may");
  assert.notEqual(other.at(-1).model, MODEL);
  assert.ok(other.at(-1).text.includes("FLAGGED one") && other.at(-1).text.includes("what is this"), "the side conversation goes on");
  assert.deepEqual([notes(), left()], [[["safeguards_retry", "Opus 5.5"], ["refusal_fallback", MODEL]], 2]);
});

test("only the known dialog is shown", () => {
  assert.equal(modelSwitchInput({ dialogKind: "other", payload: { originalModel: "a", fallbackModel: "b" } }), null);
  assert.equal(modelSwitchInput({ dialogKind: "refusal_fallback_prompt", payload: { originalModel: "a" } }), null);
  assert.deepEqual([modelSwitchResult({ behavior: "allow" }).result, modelSwitchResult({ behavior: "deny" }).result, modelSwitchResult({ behavior: "deny", interrupt: true }).behavior], ["retry_fallback", "edit_prompt", "cancelled"]);
});
