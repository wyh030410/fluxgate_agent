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
  gateway = await startEngineGateway({ reply: (prompt, body) => body.tools?.length && body.model === MODEL && JSON.stringify(body.messages).includes("FLAGGED") ? { refusal: "PARTIAL" } : null });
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

test("only the known dialog is shown", () => {
  assert.equal(modelSwitchInput({ dialogKind: "other", payload: { originalModel: "a", fallbackModel: "b" } }), null);
  assert.equal(modelSwitchInput({ dialogKind: "refusal_fallback_prompt", payload: { originalModel: "a" } }), null);
  assert.deepEqual([modelSwitchResult({ behavior: "allow" }).result, modelSwitchResult({ behavior: "deny" }).result, modelSwitchResult({ behavior: "deny", interrupt: true }).behavior], ["retry_fallback", "edit_prompt", "cancelled"]);
});
