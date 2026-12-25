// Thinking off or with a budget, for the models that let the user choose: what the real built-in Claude Code then sends.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildBackend } from "./helpers/backend-process.mjs";
import { A, engineApp, until } from "./helpers/engine-app.mjs";
import { startEngineGateway } from "./helpers/engine-gateway.mjs";
import { canSwitchThinking, thinkingChoices } from "../../frontend/src/workbench/lib/thinkingChoices.js";

const DECLINES = "claude-opus-5-5";
// The engine has Bash, or PowerShell on a Windows computer where it finds no Git.
const WAIT = (tools) => tools.some((x) => x.name === "PowerShell") ? ["PowerShell", "Start-Sleep 5; 'DONE'"] : ["Bash", "sleep 5; git config --file done.txt a.b c"];
let mod, dir, gateway, check;
const IDS = ["claude-sonnet-4-20250514", "claude-sonnet-4-5-20250929", "claude-haiku-4-5", "claude-opus-4-5", "claude-opus-4-6", "claude-sonnet-4-6", "claude-opus-4-7", "claude-opus-4-8", "claude-sonnet-5", "claude-opus-5"];
const ALWAYS = ["claude-opus-5-5", "claude-sonnet-5-5", "claude-haiku-5-5", "claude-fable-5", "claude-opus-4-1", "claude-3-7-sonnet-20250219", "claude-something-9"];
test.before(async () => {
  fs.mkdirSync("test/.generated", { recursive: true });
  dir = fs.mkdtempSync(path.resolve("test/.generated/think-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/session-thinking-entry.ts" });
  mod = await import(pathToFileURL(file).href);
  // Opus 5 declines what is FLAGGED: the engine goes on with Opus 4.8, for which "off" means something else.
  gateway = await startEngineGateway({ reply: (prompt, body) => prompt.includes("BACKGROUND") && !prompt.includes("<tool_result>") ? { name: WAIT(body.tools ?? [])[0], input: { command: WAIT(body.tools ?? [])[1], run_in_background: true, description: "wait" } }
    : body.tools?.length && JSON.stringify(body.messages).includes("FLAGGED") && body.model === DECLINES ? { refusal: "PARTIAL" } : null });
  // As in a packaged app: no reviews at all.
  const list = [...IDS, ...ALWAYS].map((id) => ({ id, label: id, efforts: ["low", "medium", "high"], isDefault: id === "claude-opus-4-6" }));
  const catalog = mod.createReviewedModelCatalog({ directory: async () => list, reviews: async () => [], runner: () => ({ efforts: [], vision: true, pdf: true, auto: true }) });
  check = mod.thinkingCheck(catalog.list), check.list = catalog.list;
});
test.after(async () => { await gateway.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); });

async function app(t) {
  const wrap = (runner, self) => mod.withSessionExtras(runner, async (spec) => ({ engineEnv: await mod.thinkingEnvFor(check, self.svc.getSession(A, spec.sessionId)) ?? undefined }));
  const a = await engineApp(t, { mod, dir, gateway, wrap }), start = a.start;
  a.svc.hooks.thinking = check;
  a.start = () => { start(), a.svc.hooks.thinking = check; };
  a.say = async (s, text = "hi") => { const n = a.turns(s); await a.run("message.send", { sessionId: s, text }); await until("the answer", () => a.turns(s) > n); return gateway.requests.at(-1).thinking; };
  return a;
}

test("the list of models is the engine's: off is really off, a budget is kept, the others are not offered", async (t) => {
  const a = await app(t);
  for (const model of IDS) {
    const s = await a.create({ model, thinking: { mode: "off" } });
    assert.deepEqual(await a.say(s), { type: "disabled" }, model);
    await a.close();
  }
  const s = await a.create({ model: "claude-sonnet-4-5-20250929", thinking: { mode: "budget", budgetTokens: 4000 } });
  assert.equal((await a.say(s)).budget_tokens, 4000);
  const models = await check.list({ runnerKind: "local-claude", authMode: "fluxgate" });
  for (const m of models) assert.equal(canSwitchThinking(m), IDS.includes(m.id), m.id);
  for (const m of await check.list({ runnerKind: "ssh", authMode: "fluxgate" })) assert.equal(canSwitchThinking(m), false);
  for (const model of ALWAYS) await assert.rejects(a.create({ model, thinking: { mode: "off" } }), model);
  await assert.rejects(a.create({ model: "claude-opus-4-6", thinking: { mode: "budget", budgetTokens: 4000 } }), "no budget where thinking is adaptive");
  await assert.rejects(a.create({ model: "claude-haiku-4-5", thinking: { mode: "budget", budgetTokens: 32000 } }));
  assert.deepEqual(thinkingChoices(models.find((m) => m.id === "claude-haiku-4-5"), { mode: "budget", budgetTokens: 5000 }), ["default", "off", "4000", "5000", "10000", "20000", "31999"]);
  assert.deepEqual([thinkingChoices(models.find((m) => m.id === "claude-opus-4-6")), thinkingChoices(models.find((m) => m.id === "claude-opus-5-5"))], [["default", "off"], ["default"]]);
});

test("a change in an open session counts from the next message, also during a turn and after a restart", async (t) => {
  const a = await app(t), s = await a.create({ model: "claude-opus-4-6" });
  assert.equal((await a.say(s, "ONE")).type, "adaptive");
  await a.run("session.set_thinking", { sessionId: s, thinking: { mode: "off" } });
  assert.equal((await a.say(s, "TWO")).type, "disabled");
  assert.ok(gateway.requests.at(-1).text.includes("ONE"), "the conversation goes on");
  const n = a.turns(s);
  await a.run("message.send", { sessionId: s, text: "SLOW 1500 x" });
  await until("it runs", () => a.svc.getSession(A, s).state === "running");
  await a.run("session.set_thinking", { sessionId: s, thinking: { mode: "default" } });
  await until("the turn", () => a.turns(s) > n);
  await new Promise((r) => setTimeout(r, 500));
  assert.equal((await a.say(s, "THREE")).type, "adaptive");
  await a.run("session.set_thinking", { sessionId: s, thinking: { mode: "off" } });
  await a.close(), a.start();
  assert.equal((await a.say(s, "FOUR")).type, "disabled");
  // A model that always thinks: the stored choice does no harm there.
  await a.run("session.set_model", { sessionId: s, model: "claude-opus-5-5" });
  assert.equal((await a.say(s, "FIVE")).type, "adaptive");
});

test("the engine changes the model itself: one new start with the choice, not while it has work of its own", async (t) => {
  const a = await app(t), s = await a.create({ model: "claude-opus-4-6", permissionMode: "acceptEdits", thinking: { mode: "off" } });
  await a.run("session.set_model", { sessionId: s, model: DECLINES });
  await a.run("settings.set", { scope: "account", key: "models.askBeforeSwitch", value: false });
  const starts = () => a.events(s).filter((e) => e.kind === "engine.ready").length;
  assert.equal((await a.say(s, "ONE"))?.type, "adaptive", "this model always thinks");
  const said = a.say(s, "BACKGROUND"), card = await until("the card", () => a.events(s).find((e) => e.kind === "permission.requested"));
  await a.run("permission.respond", { sessionId: s, requestId: card.payload.requestId, decision: "allow", scope: "once" });
  await said;
  const running = a.svc.live.get(s).runner;
  assert.equal(running.backgroundCount(), 1);
  await a.say(s, "FLAGGED");
  await until("the other model", () => a.svc.getSession(A, s).model !== DECLINES);
  await new Promise((r) => setTimeout(r, 500));
  assert.equal(a.svc.live.get(s).runner, running, "the command in the background goes on");
  assert.equal(running.backgroundCount(), 1);
  await until("it ended by itself", () => a.events(s).some((e) => e.kind === "background.task" && e.payload.status === "completed"));
  await until("then the engine ends", () => !a.svc.live.get(s).runner);
  const n = starts();
  assert.equal((await a.say(s, "TWO"))?.type, "disabled");
  assert.equal((await a.say(s, "THREE"))?.type, "disabled");
  assert.equal(starts(), n + 1);
});

test("the choice counts again when the session comes back to a model it fits, whatever engine ran in between", async (t) => {
  const a = await app(t), model = (sessionId, id) => a.run("session.set_model", { sessionId, model: id });
  const s = await a.create({ model: "claude-opus-4-6", thinking: { mode: "off" } });
  assert.equal((await a.say(s, "ONE")).type, "disabled");
  await model(s, "claude-opus-5-5"), await a.close();
  assert.equal((await a.say(s, "TWO")).type, "adaptive");
  await model(s, "claude-opus-4-6");
  assert.equal((await a.say(s, "THREE")).type, "disabled");
  // The same while a turn runs: from the next message on.
  await model(s, "claude-opus-5-5"), await a.close();
  const n = a.turns(s);
  await a.run("message.send", { sessionId: s, text: "SLOW 1500 x" });
  await until("it runs", () => a.svc.getSession(A, s).state === "running");
  await model(s, "claude-opus-4-6");
  await until("the turn", () => a.turns(s) > n);
  await new Promise((r) => setTimeout(r, 500));
  assert.equal((await a.say(s, "FOUR")).type, "disabled");
  const b = await a.create({ model: "claude-sonnet-4-5-20250929", thinking: { mode: "budget", budgetTokens: 4000 } });
  await model(b, "claude-opus-4-6"), await a.say(b, "ONE");
  await model(b, "claude-sonnet-4-5-20250929");
  assert.equal((await a.say(b, "TWO")).budget_tokens, 4000);
  // Without a choice the engine stays.
  const c = await a.create({ model: "claude-opus-4-6" });
  await a.say(c, "ONE");
  const engine = a.svc.live.get(c).runner;
  await model(c, "claude-sonnet-4-5-20250929");
  assert.equal(a.svc.live.get(c).runner, engine);
});
