// What the engine reports next to the reply, on its whole way: SDK message -> event -> contract -> window state.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { spawnSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/engine-messages"), FRONT = path.resolve("../frontend");
let seq = 0;
async function load(contents, options = {}) {
  fs.mkdirSync(generated, { recursive: true });
  const outfile = path.join(generated, `${++seq}.mjs`);
  await build({ stdin: { contents, resolveDir: process.cwd(), loader: "ts" }, bundle: true, platform: "node", format: "esm", outfile, target: "node22", logLevel: "error", packages: "external", ...options });
  return import(pathToFileURL(outfile).href);
}
test.after(() => fs.rmSync(generated, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const back = load(`
  export { SdkEventMapper, contextReportEvent } from "./src/workbench/runners/sdk-mapping";
  export { advancedSettingsRoutes } from "./src/routes/workbench/advanced-settings";
  export { hostHookCallbacks } from "./src/workbench/runners/host-hooks";
  export { checkEventPayload, EVENT_KINDS } from "./src/workbench/contracts/events";
  export { WORKBENCH_SETTINGS } from "./src/workbench/contracts/settings";
  export { SessionService } from "./src/workbench/service";
  export { LocalClaudeSession } from "./src/workbench/runners/local-claude";
  export { redactSecrets } from "./src/workbench/errors";
`);
const front = load(`
  export { fn_deepReviewUpdated as reduce } from "@/shared/lib/sessionReducer.js";
  export { fn_VF as newView } from "@/shared/lib/collabHost.js";
  export { const_sessionCreated2 as checks } from "@/shared/lib/eventContracts.js";
  export { fn_Sd as sideStore } from "@/workbench/lib/sideSession.js";
  export { fn_gg as rows } from "@/workbench/lib/newSessionDraft.js";
  export { fn_nh as unlisted } from "@/shared/lib/settingsText.js";
  export * from "@/workbench/lib/engineMessages.js";
  export * from "@/workbench/lib/contextUsage.js";
  export * from "@/workbench/lib/contextRows.js";
  export * from "@/workbench/lib/shownFiles.js";
`, { packages: "bundle", platform: "browser", alias: { "@": path.join(FRONT, "src") }, nodePaths: [path.join(FRONT, "node_modules")], loader: { ".vue": "empty", ".css": "empty", ".svg": "empty", ".png": "empty" },
  // Only the modules' top level touches the page.
  define: { "import.meta.glob": "noGlob" }, banner: { js: "const noGlob = () => ({}); const stub = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => \"\" : k === \"then\" ? undefined : stub), apply: () => stub, construct: () => stub }); const window = stub, document = stub, localStorage = stub, location = stub;" } });

const view = (make) => make({ sessionId: ID(2), payload: { projectId: ID(3), title: "t", model: null, runnerKind: "local", effort: null, permissionMode: "default", authMode: "anthropic_key", cwd: "C:/p", promptAdditions: { enabled: true, version: 1 } } });
const ID = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

/** Maps messages, checks each event against both contracts and applies it to a window state. */
async function run(messages, state, mapper) {
  const { SdkEventMapper, checkEventPayload, EVENT_KINDS } = await back, { reduce, checks, newView } = await front;
  state ??= view(newView);
  const log = [];
  mapper ??= new SdkEventMapper({ log: (line) => log.push(line) });
  const events = [];
  for (const m of messages) for (const e of typeof m === "function" ? m(mapper) : mapper.map(m)) {
    events.push(e);
    if (!Object.hasOwn(EVENT_KINDS, e.kind)) { assert.match(e.kind, /^engine\.(mode|model)$/, "only the two host-internal kinds have no contract"); continue; }
    const result = checkEventPayload(e.kind, e.payload);
    assert.ok(result === undefined || result === null || result.ok !== false, `${e.kind}: ${JSON.stringify(result)}`);
    const seen = checks[e.kind](e.payload, "payload");
    assert.ok(seen === undefined || seen === null || seen.ok !== false, `window contract of ${e.kind}: ${JSON.stringify(seen)}`);
    reduce(state, { id: randomUUID(), kind: e.kind, payload: e.payload, ts: "2026-01-01T00:00:00.000Z", turnId: ID(1), seq: events.length }, new Set());
  }
  return { events, state, log, mapper, kinds: events.map((e) => e.kind) };
}
const assistant = (id, uuid, content, extra = {}) => ({ type: "assistant", uuid, parent_tool_use_id: null, message: { id, model: "claude-opus-5-6", content }, ...extra });
const text = (t) => [{ type: "text", text: t }];
const notices = (state) => state.transcript.filter((i) => i.type === "notice");

/** Git Bash beside the git on PATH; the hooks run in nothing else on Windows. */
function gitBash() {
  const gits = process.platform === "win32" ? (spawnSync("where", ["git"], { encoding: "utf8" }).stdout ?? "").split(/\r?\n/).filter(Boolean) : [];
  return ["/bin/bash", "/usr/bin/bash", ...gits.flatMap((g) => ["..", "../.."].map((up) => path.join(path.dirname(g), up, "bin", "bash.exe")))].find((p) => fs.existsSync(p));
}

test("unknown and malformed messages never throw and are told once in the log", async () => {
  const { log, events } = await run([
    { type: "from_the_future", secret: "sk-ant-x" }, { type: "from_the_future" }, { type: "system", subtype: "brand_new" },
    null, 7, "x", { type: "assistant", message: { content: [null, 5, { type: "odd" }] } }, { type: "user", message: { content: [null] } }, { type: "system" }, { type: "result" }
  ]);
  assert.equal(log.filter((l) => l.includes("from_the_future")).length, 1);
  assert.ok(log.some((l) => l.includes("system/brand_new")));
  assert.ok(!log.join().includes("sk-ant-x"), "only the name is logged");
  assert.ok(Array.isArray(events));
});

test("the engine's own mode change reaches the runner and the session, never above the ceiling", async () => {
  const { SessionService, LocalClaudeSession } = await back;
  const { events } = await run([{ type: "system", subtype: "status", status: null, permissionMode: "plan" }]);
  assert.deepEqual(events, [{ kind: "engine.mode", payload: { mode: "plan" } }]);

  const follow = (mode, spec) => { const self = { permissionMode: "default", spec }; return [LocalClaudeSession.prototype.followEngineMode.call(self, mode), self.permissionMode]; };
  assert.deepEqual(follow("plan", {}), [true, "plan"]);
  assert.deepEqual(follow("bypassPermissions", {}), [false, "default"]);
  assert.deepEqual(follow("auto", { automation: true }), [false, "default"]);

  const out = [], self = { automation: new Set(), updateRecord: (l, p) => Object.assign(l.record, p), emit: (_l, kind, payload) => out.push({ kind, payload }) };
  const live = { id: "s", record: { permissionMode: "default" }, modeChanges: 0 };
  SessionService.prototype.followEngineMode.call(self, live, "plan");
  assert.equal(live.record.permissionMode, "plan");
  assert.equal(out[0].kind, "session.config");
  assert.deepEqual([out[0].payload.value, out[0].payload.previous, out[0].payload.phase], ["plan", "default", "applied"]);
  SessionService.prototype.followEngineMode.call(self, live, "plan");
  SessionService.prototype.followEngineMode.call(self, live, "nonsense");
  live.modeChanges = 1;
  SessionService.prototype.followEngineMode.call(self, live, "default");
  assert.equal(out.length, 1, "an echo, an unknown mode and a report during the user's own change say nothing");
});

test("engine notes and failed hooks are shown", async () => {
  const { state } = await run([
    { type: "system", subtype: "informational", level: "warning", content: "Blocked by hook sk-ant-api03-abcdefghijklmnopqrstuvwxyz0123456789" },
    { type: "system", subtype: "informational", level: "info", content: "internal" },
    { type: "system", subtype: "session_writes_lost", lost: ["transcript"] }
  ]);
  assert.equal(notices(state).length, 2);
  assert.match(notices(state)[0].text, /^Blocked by hook/);
  assert.ok(!notices(state)[0].text.includes("abcdefghijklmnop"), "secrets are taken out");
  assert.equal(notices(state)[1].level, "error");
});

test("the engine's line about a reply its safeguards stopped is shown in the language of the interface, in the side panel too", async () => {
  const { noticeParams, sideStore } = await front, side = sideStore();
  const { state } = await run([{ type: "system", subtype: "informational", level: "notice", content: "Opus 5.5's safeguards stopped the response above · continuing once with that noted" }]);
  assert.deepEqual(notices(state).map((n) => [n.key, n.text, noticeParams(n.params)]), [["safeguards_retry", "", { from: "Opus 5.5" }]]);
  assert.match(fs.readFileSync(path.join(FRONT, "src/workbench/lib/sideSession.js"), "utf8"), /SIDE_NOTICES = new Set\([^)]*'safeguards_retry'/, "the side panel shows it too");
  for (const lang of ["zh", "en"]) assert.match(JSON.parse(fs.readFileSync(path.join(FRONT, `src/locales/parts/workbench-messages.${lang}.json`), "utf8")).workbench.notify.safeguards_retry, /\{from\}/);
  side.handleEvents(ID(2), [{ id: "e1", kind: "side.output", sessionId: ID(2), payload: { sideId: ID(9), kind: "notification", payload: { level: "info", key: "safeguards_retry", text: "", source: "engine", params: { from: "Opus 5.5" } } } }]);
  assert.deepEqual(side.get(ID(9)).messages.map((m) => [m.role, m.key, noticeParams(m.params)]), [["notice", "safeguards_retry", { from: "Opus 5.5" }]]);
});

test("hooks: plain output is context, a failure is reported once, a start hook runs with the first message", async () => {
  const { hostHookCallbacks } = await back;
  const bash = gitBash();
  const failures = [], opts = { cwd: process.cwd(), gitBashPath: bash, baseEnv: process.env, startSource: "resume", onFailure: (f) => failures.push(f) };
  const hooks = hostHookCallbacks([
    { id: "a", event: "UserPromptSubmit", command: "echo PLAIN; echo sk-ant-api03-abcdefghijklmnopqrstuvwxyz0123456789" },
    { id: "b", event: "SessionStart", command: "echo STARTED" },
    { id: "c", event: "SessionStart", matcher: "startup|clear", command: "echo WRONG_SOURCE" },
    { id: "d", event: "SessionStart", command: "echo no >&2; exit 2" },
    { id: "e", event: "PostToolUse", command: "echo PLAIN" },
    { id: "f", event: "Stop", command: "echo broken >&2; exit 3" }
  ], opts);
  const [start, plain] = hooks.UserPromptSubmit.map((h) => h.hooks[0]);
  const first = await start({ hook_event_name: "UserPromptSubmit" });
  assert.deepEqual(first, { hookSpecificOutput: { hookEventName: "UserPromptSubmit", additionalContext: "STARTED" } }, "only the matching source, and it cannot block");
  assert.deepEqual(await start({}), {}, "once per engine");
  const context = (await plain({})).hookSpecificOutput.additionalContext;
  assert.match(context, /^PLAIN/);
  assert.ok(!context.includes("abcdefghijklmnop"));
  assert.deepEqual(await hooks.PostToolUse[0].hooks[0]({}), {}, "other events: plain output is not context");
  await hooks.Stop[0].hooks[0]({});
  await hooks.Stop[0].hooks[0]({});
  assert.deepEqual(failures.filter((f) => f.event === "Stop"), [{ event: "Stop", command: "echo broken >&2; exit 3", result: "exit 3", stderr: "broken" }]);
});

test("hooks: a command that ends without reading its input breaks nothing", async () => {
  const { hostHookCallbacks } = await back, broken = [], seen = (e) => broken.push(e.code);
  const hooks = hostHookCallbacks([{ id: "a", event: "UserPromptSubmit", command: "exec 0<&-; echo DONE" }], { cwd: process.cwd(), gitBashPath: gitBash(), baseEnv: process.env, onFailure() {} });
  process.on("uncaughtException", seen);
  try {
    // More than a pipe holds, so writing it is not over when the command ends.
    const out = await hooks.UserPromptSubmit[0].hooks[0]({ prompt: "x".repeat(4 << 20) });
    assert.match(out.hookSpecificOutput.additionalContext, /^DONE/);
    await new Promise((r) => setTimeout(r, 200));
  } finally { process.off("uncaughtException", seen); }
  assert.deepEqual(broken, []);
});

test("a compaction leaves a row with its token counts, a failed one with the reason", async () => {
  const ok = await run([
    { type: "system", subtype: "status", status: "compacting" },
    { type: "system", subtype: "status", status: null, compact_result: "success" },
    { type: "system", subtype: "compact_boundary", compact_metadata: { trigger: "auto", pre_tokens: 150000, post_tokens: 12000 } }
  ]);
  assert.deepEqual(notices(ok.state).map((n) => [n.key, n.compaction]), [["workbench.notify.compacted", { before: 150000, after: 12000 }]]);
  const running = await run([{ type: "system", subtype: "status", status: "compacting" }]);
  assert.equal(running.state.context.compaction, "running");
  const failed = await run([
    { type: "system", subtype: "status", status: "compacting" },
    { type: "system", subtype: "status", status: null, compact_result: "failed", compact_error: "too long" }
  ]);
  assert.deepEqual(notices(failed.state).map((n) => [n.key, n.level, n.text]), [["workbench.notify.compaction_failed", "warning", "too long"]]);
});

test("a refused reply is taken back and the notice names both models", async () => {
  const { modelName, noticeParams, unlisted } = await front;
  const u = randomUUID();
  const { state, events } = await run([
    assistant("m1", u, [...text("half an answer"), { type: "tool_use", id: "toolu_1", name: "Read", input: {} }]),
    { type: "system", subtype: "model_refusal_fallback", scope: "session", original_model: "claude-opus-5-6", fallback_model: "claude-sonnet-5-6", retracted_message_uuids: [u] },
    assistant("m2", randomUUID(), text("the real answer"))
  ]);
  assert.deepEqual(state.transcript.filter((i) => i.type !== "notice").map((i) => [i.type, i.text]), [["assistant", "the real answer"]]);
  assert.deepEqual(noticeParams(notices(state)[0].params), { from: "Opus 5.6", to: "Sonnet 5.6" });
  assert.ok(events.some((e) => e.kind === "engine.model" && e.payload.model === "claude-sonnet-5-6"));
  assert.equal(modelName("claude-haiku-4-5-20251001"), "Haiku 4.5");
  assert.equal(unlisted("claude-opus-4-8", [{ id: "claude-sonnet-5-6", label: "Sonnet 5.6" }]), "Opus 4.8", "also in the message box");
  const local = await run([{ type: "system", subtype: "model_refusal_fallback", scope: "local", original_model: "a", fallback_model: "b" }]);
  assert.ok(!local.events.some((e) => e.kind === "engine.model"), "a subagent's fallback leaves the session's model alone");
  const none = await run([{ type: "system", subtype: "model_refusal_no_fallback", original_model: "claude-opus-5-6", api_refusal_explanation: "why" }]);
  assert.deepEqual(notices(none.state).map((n) => [n.key, n.text]), [["refusal_no_fallback", "why"]]);
});

test("one live retry state, gone with the next sign of life", async () => {
  const { retryCause } = await front;
  const retry = (n, extra) => ({ type: "system", subtype: "api_retry", attempt: n, max_retries: 10, retry_delay_ms: 2000, error_status: 529, error: "overloaded", ...extra });
  const a = await run([retry(1), retry(2)]);
  assert.equal(a.state.transcript.length, 0, "no rows pile up");
  assert.deepEqual([a.state.retry.attempt, a.state.retry.maxRetries, a.state.retry.until - Date.parse("2026-01-01T00:00:00.000Z")], [2, 10, 2000]);
  assert.equal(retryCause(a.state.retry), "overloaded");
  await run([assistant("m", randomUUID(), text("hi"))], a.state, a.mapper);
  assert.equal(a.state.retry, undefined);
  const b = await run([retry(1, { error_status: null, error: "unknown", no_response: true })]);
  assert.equal(retryCause(b.state.retry), "noResponse");
});

test("background work is closed with the engine and when the engine no longer lists it", async () => {
  const start = (id, tool) => ({ type: "system", subtype: "task_started", task_id: id, tool_use_id: tool, description: id, subagent_type: "general-purpose", task_type: "local_agent", is_backgrounded: true });
  const list = (...ids) => ({ type: "system", subtype: "background_tasks_changed", tasks: ids.map((task_id) => ({ task_id })) });
  const { state, mapper } = await run([list("a", "b"), start("a", "t1"), start("b", "t2"), list("b")]);
  assert.deepEqual(state.subagents.map((s) => s.status), ["stopped", "running"]);
  await run([{ type: "system", subtype: "task_notification", task_id: "a", status: "completed", summary: "found it" }], state, mapper);
  assert.equal(state.subagents[0].status, "completed", "a late report corrects the assumption");
  await run([(m) => m.closeOpenTasks()], state, mapper);
  assert.equal(state.subagents[1].status, "stopped");
});

test("a subagent's conversation: prompt, text, thinking and tools, nested ones included; last tool in the row", async () => {
  const { subagentItems, agentActivity, rows } = await front;
  const child = { parent_tool_use_id: "toolu_a" };
  const { state } = await run([
    assistant("m1", randomUUID(), [{ type: "tool_use", id: "toolu_a", name: "Agent", input: { prompt: "look around", description: "Explore", subagent_type: "Explore" } }]),
    { type: "system", subtype: "task_started", task_id: "a", tool_use_id: "toolu_a", description: "Explore", subagent_type: "Explore", task_type: "local_agent" },
    assistant("c1", randomUUID(), [{ type: "thinking", thinking: "hmm" }, ...text("I look"), { type: "tool_use", id: "toolu_b", name: "Agent", input: { prompt: "deeper" } }], child),
    assistant("d1", randomUUID(), text("deep"), { parent_tool_use_id: "toolu_b" }),
    { type: "system", subtype: "task_progress", task_id: "a", description: "Explore", last_tool_name: "Glob" }
  ]);
  const items = subagentItems(state.transcript, "toolu_a");
  assert.deepEqual(items.map((i) => [i.type, i.text ?? i.id, i.parentToolUseId ?? null]), [["user", "look around", null], ["thinking", "hmm", null], ["assistant", "I look", null], ["tool", "toolu_b", null], ["assistant", "deep", "toolu_b"]]);
  assert.equal(agentActivity(state.subagents[0], (key, p) => `${key}:${p.tool}`), "workbenchMsg.agent.using:Glob");
  const shown = JSON.stringify(rows(state.transcript, "normal"));
  assert.ok(!shown.includes("I look") && !shown.includes("hmm"), "none of it spills into the main conversation");
});

test("a goal and rows made by settings do not outlive /clear", async () => {
  const init = (session_id, more) => ({ type: "system", subtype: "init", session_id, claude_code_version: "2", model: "m", ...more });
  const { SdkEventMapper } = await back, { reduce, newView } = await front, mapper = new SdkEventMapper({ engineSessionId: ID(8) });
  mapper.map(init(ID(8))), mapper.map({ type: "active_goal", session_id: ID(8), value: { condition: "tests pass", iterations: 0 } });
  mapper.setGoal({ condition: "tests pass", iterations: 0, lastReason: null }, []);
  mapper.map({ type: "conversation_reset", session_id: ID(8), trigger: "clear", user_message_uuid: ID(5) });
  assert.deepEqual(mapper.map(init(ID(9))).filter((e) => e.kind === "goal.updated").map((e) => e.payload), [{ goal: null }]);
  const state = view(newView), event = (kind, payload) => reduce(state, { id: randomUUID(), kind, payload, ts: "2026-01-01T00:00:00.000Z", turnId: null, seq: 1 }, new Set());
  event("goal.updated", { goal: { condition: "tests pass", iterations: 0, lastReason: null } });
  event("session.config", { field: "authMode", value: "workbench_key", previous: "anthropic_key", phase: "applied", commandId: null, error: null });
  assert.equal(state.transcript.length, 1);
  event("conversation.reset", { action: "clear", resetId: ID(6), files: null });
  assert.equal(state.goal, null, "also in a log without the engine's word on it");
  assert.deepEqual(state.transcript.map((i) => i.reset?.action), ["clear"]);
});

test("a waiting message is delivered when the engine names it, not when some turn begins", async () => {
  const { SdkEventMapper } = await back;
  const init = (...ids) => ({ type: "system", subtype: "init", session_id: ID(8), claude_code_version: "2", model: "m", ...(ids.length ? { user_message_uuids: ids } : {}) });
  const told = (events) => events.filter((e) => /^(turn.started|message.delivered)$/.test(e.kind)).map((e) => [e.kind, e.payload.userMessageId ?? e.payload.messageId ?? null]);
  const named = new SdkEventMapper({});
  named.markTurnRequested("user", ID(1)), named.map(init(ID(1)));
  for (const id of [ID(2), ID(3)]) named.markSteerQueued(id);
  named.map({ type: "result", subtype: "success", session_id: ID(8) });
  assert.deepEqual(told(named.map(init(ID(3)))), [["turn.started", ID(3)], ["message.delivered", ID(3)]]);
  named.map({ type: "result", subtype: "success", session_id: ID(8) });
  assert.deepEqual(told(named.map(init(ID(2)))), [["turn.started", ID(2)], ["message.delivered", ID(2)]]);
  // An engine that names nothing: as before.
  const silent = new SdkEventMapper({});
  silent.map(init());
  silent.markSteerQueued(ID(2));
  silent.map({ type: "result", subtype: "success", session_id: ID(8) });
  assert.deepEqual(told(silent.map(init())), [["turn.started", ID(2)], ["message.delivered", ID(2)]]);
});

test("goal: set, checked, cleared, met", async () => {
  const say = (t) => assistant(randomUUID(), randomUUID(), text(t), { message: { id: randomUUID(), model: "<synthetic>", content: text(t) } });
  const feedback = { type: "user", isSynthetic: true, parent_tool_use_id: null, message: { content: text("Stop hook feedback:\n[tests pass]: two still fail") } };
  const a = await run([say("Goal set: tests pass"), feedback]);
  assert.deepEqual(a.state.goal, { condition: "tests pass", iterations: 1, lastReason: "two still fail" });
  // The next engine of the conversation goes on with it: the window keeps it, and hears of it again.
  const { reduce } = await front, { SdkEventMapper } = await back;
  reduce(a.state, { id: randomUUID(), kind: "engine.exited", payload: { reason: "closed", exitCode: 0, signal: null }, ts: "2026-01-01T00:00:00.000Z", turnId: null, seq: 1 }, new Set());
  assert.equal(a.state.goal?.condition, "tests pass");
  const init = { type: "system", subtype: "init", session_id: ID(8), claude_code_version: "2", model: "m" }, kinds = (goal) => new SdkEventMapper({ goal }).map(init).map((e) => e.kind);
  assert.deepEqual(kinds(a.mapper.goal).slice(0, 2), ["engine.ready", "goal.updated"]);
  assert.ok(!kinds(null).includes("goal.updated"));
  await run([say("Goal cleared: tests pass")], a.state, a.mapper);
  assert.equal(a.state.goal, null);
  const b = await run([say("Goal set: tests pass"), { type: "result", subtype: "success", stop_reason: "end_turn" }]);
  assert.equal(b.state.goal, null, "a turn that ends by itself met its goal");
});

test("the command of a skill that is off is answered in the app's words, not the engine's", async () => {
  const say = (t, model = "<synthetic>") => assistant(randomUUID(), randomUUID(), text(t), { message: { id: randomUUID(), model, content: text(t) } });
  const off = 'Skill "tidy-notes" is disabled via skillOverrides. Remove the override from your settings to run it. If your organization set it, only an admin can remove it.';
  for (const m of [say(off), { type: "system", subtype: "local_command_output", uuid: ID(9), content: 'Skill "tidy-notes" is disabled via skillOverrides. Re-enable it in /skills.' }]) {
    const { events } = await run([m]);
    assert.deepEqual(events.filter((e) => /notification|assistant/.test(e.kind)).map((e) => [e.kind, e.payload.key, e.payload.params]), [["notification", "skill_off", { skill: "tidy-notes" }]]);
  }
  // The same words from the model are a reply.
  assert.ok((await run([say(off, "claude-x")])).kinds.includes("assistant.message"));
});

test("a finished turn has a line from three seconds on", async () => {
  const { rows } = await front;
  const turn = (durationMs) => ({ type: "turn", id: "t", turnId: "t", stopReason: "end_turn", durationMs, usage: null, ts: "" });
  assert.equal(rows([turn(800)], "normal").length, 0);
  assert.equal(rows([turn(84000)], "normal").length, 1);
});

test("fallback models: from the catalogue, not the session's own, at most three; both settings are off by default", async () => {
  const { SessionService, WORKBENCH_SETTINGS } = await back;
  assert.deepEqual([WORKBENCH_SETTINGS["defaults.fallbackModels"].default, WORKBENCH_SETTINGS["agents.progressSummaries"].default], [[], false]);
  const self = { setting: () => ["main", "gone", "b", "b", "c", "d", "e"], checkModel: async (_a, _m, _r, id) => { if (id === "gone") throw new Error("no"); } };
  assert.deepEqual(await SessionService.prototype.fallbackModels.call(self, { accountId: "a", record: { model: "main" } }), ["b", "c", "d"]);
});

test("a context report nobody can give ends the wait at once", async () => {
  const { fn_contextUsage } = await front, make = (answer) => fn_contextUsage({ send: async () => answer, timers: { set: () => 1, clear() {} } });
  const stored = { source: "engine_report", usedTokens: 5 };
  const got = await make({ seq: null, stored }).request({ sessionId: "s", destination: "popover", afterSeq: 1 });
  assert.deepEqual(got.context, { ...stored, stale: true }, "said to be the earlier one");
  await assert.rejects(make({ seq: null, stored: null }).request({ sessionId: "s", destination: "popover", afterSeq: 1 }), /engine_not_running/);
});

test("every notice of the engine has its words in both languages", () => {
  const source = fs.readFileSync("src/workbench/runners/engine-notices.ts", "utf8");
  const keys = ["hook_failed", "compacted", "compacted_plain", "compaction_failed", ...new Set([...source.matchAll(/"((?:refusal|model|session|settings)_(?:fallback|no_fallback|fallback_local|writes_lost))"/g)].map((m) => m[1]))];
  assert.ok(keys.length >= 10, keys.join());
  for (const lang of ["en", "zh"]) {
    const { workbench } = JSON.parse(fs.readFileSync(path.join(FRONT, `src/locales/parts/workbench-messages.${lang}.json`), "utf8"));
    for (const key of keys) assert.ok(workbench.notify[key], `${lang}: ${key}`);
  }
});

test("the SSH engine host carries the same mapping", async () => {
  const { engineMessages } = await import("../../../tools/remote-host/sync-engine-messages.mjs");
  const host = fs.readFileSync("../remote-host/host.mjs", "utf8").replaceAll("\r\n", "\n");
  assert.ok(host.includes(await engineMessages()), "run: node tools/remote-host/sync-engine-messages.mjs");
  assert.match(host, /extraArgs: \{ "thinking-display": "summarized" \}/);
  const block = host.slice(host.indexOf("// <engine-messages>"), host.indexOf("// </engine-messages>"));
  const { SdkEventMapper } = new Function("newUuid", "mapEngineError", "redactSecrets", "stripEngineEnv", "spawn4", `${block}; return engineMessages;`)(randomUUID, () => ({ code: "X" }), (t) => t, () => ({}), null);
  assert.deepEqual(new SdkEventMapper().map({ type: "system", subtype: "status", permissionMode: "plan" }), [{ kind: "engine.mode", payload: { mode: "plan" } }]);
});

test("recalled memories become one row with the files, distilled ones with their words", async () => {
  const file = "C:/data/projects/p/memory/build.md";
  const { state, events } = await run([
    { type: "system", subtype: "memory_recall", mode: "select", memories: [{ path: file, scope: "personal" }, { path: "https://example.test/m/1", scope: "organization", content: "org note" }] },
    { type: "system", subtype: "memory_recall", mode: "synthesize", memories: [{ path: "<synthesis:C:/data/memory>", scope: "personal", content: "Uses pnpm. sk-ant-api03-abcdefghijklmnopqrstuvwxyz0123456789" }, { path: "<synthesis:x>", scope: "personal" }] },
    { type: "system", subtype: "memory_recall", mode: "select", memories: [] },
    { type: "system", subtype: "memory_recall", memories: [null, { path: 5 }] }
  ]);
  assert.equal(events.length, 2, "nothing recalled, nothing shown");
  const [files, distilled] = notices(state);
  assert.deepEqual(files.memories, [{ path: file, scope: "personal" }, { path: "https://example.test/m/1", scope: "organization", text: "org note" }]);
  assert.equal(distilled.memories.length, 1);
  assert.equal(distilled.memories[0].path, null);
  assert.match(distilled.memories[0].text, /^Uses pnpm\./);
  assert.ok(!JSON.stringify(distilled).includes("abcdefghijklmnop"), "secrets are taken out");
});

test("the context report: rows, what they hold and the threshold reach the panel", async () => {
  const { contextReportEvent, checkEventPayload } = await back, { reduce, checks, newView, contextRows, rowLabel, notInEffect, compactsSoon, thresholds, tokenText, agoText } = await front;
  const row = (id, kind, tokens) => ({ id, kind, tokens, name: id, color: "x" });
  const report = { totalTokens: 356_000, maxTokens: 400_000, rawMaxTokens: 400_000, percentage: 89, isAutoCompactEnabled: true, autoCompactThreshold: 367_000,
    categories: [row("skills", "used", 7135), row("messages", "used", 285_000), row("free_space", "free", 10_000), row("autocompact_buffer", "buffer", 33_000), row("mcp_tools_deferred", "deferred", 268_000), row("custom_agents", "used", 0)],
    mcpTools: [{ name: "a", serverName: "one", tokens: 5, isLoaded: true }, { name: "b", serverName: "two", tokens: 9 }, { name: "c", serverName: "two", tokens: 1 }, { name: "d", serverName: "three", tokens: 7, isLoaded: false }],
    memoryFiles: [{ path: "C:/p/CLAUDE.md", type: "Project", tokens: 4521 }], skills: { skillFrontmatter: [{ name: "pdf", source: "user", tokens: 40 }] }, agents: [] };
  const { kind, payload } = contextReportEvent(report), state = view(newView);
  assert.equal(kind, "context.usage");
  const refused = checkEventPayload(kind, payload);
  assert.ok(refused == null || refused.ok === true, JSON.stringify(refused));
  assert.equal(checks[kind](payload, "payload") ?? null, null);
  assert.deepEqual(payload.groups.map((g) => [g.id, g.count, g.items.map((i) => i.name)]), [["mcp_tools", 3, ["two", "one"]], ["memory_files", 1, ["C:/p/CLAUDE.md"]], ["skills", 1, ["pdf"]], ["mcp_tools_deferred", 1, ["three"]]]);
  const apply = (k, p, ts = "2026-01-01T00:00:00.000Z") => reduce(state, { id: randomUUID(), kind: k, payload: p, ts, turnId: null, seq: 1 }, new Set());
  apply("context.compaction", { phase: "completed", trigger: "auto", preTokens: 9, postTokens: 1, error: null });
  apply(kind, payload);
  const rows = contextRows(state.context);
  assert.deepEqual([rows.used, rows.rest, rows.deferred].map((part) => part.map((r) => r.id)), [["messages", "skills"], ["autocompact_buffer", "free_space"], ["mcp_tools_deferred"]]);
  assert.equal(compactsSoon(state.context), true);
  assert.equal(compactsSoon({ ...state.context, autoCompact: false }), false);
  assert.equal(compactsSoon({ ...state.context, usedTokens: 200_000 }), false);
  assert.equal(state.context.compactedAt, "2026-01-01T00:00:00.000Z");
  assert.equal(agoText(state.context.compactedAt, "zh", Date.parse("2026-01-01T01:10:00.000Z")), "1小时前");
  assert.equal(agoText(state.context.compactedAt, "zh", Date.parse("2026-01-01T00:00:20.000Z")), null);
  // A turn reports only totals, against all the model can hold: rows, limit and threshold stay.
  apply(kind, { usedTokens: 300_000, contextWindow: 1_000_000, percent: 30, categories: [], source: "turn" });
  assert.deepEqual([state.context.contextWindow, state.context.percent, state.context.categories.length, state.context.groups.length], [400_000, 75, 6, 4]);
  const { context } = state;
  assert.equal(notInEffect({ enabled: true, window: 400_000 }, context), false);
  assert.equal(notInEffect({ enabled: true, window: null }, context), false);
  assert.equal(notInEffect({ enabled: true, window: 200_000 }, context), true);
  assert.equal(notInEffect({ enabled: true, window: 700_000 }, context), true, "raised, but the engine still has the old one");
  assert.equal(notInEffect({ enabled: true, window: 700_000 }, { ...context, modelWindow: 400_000 }), false, "the model holds no more");
  assert.equal(notInEffect({ enabled: false, window: null }, context), true);
  assert.deepEqual([state.context.compactAt, state.context.autoCompact, state.context.modelWindow], [367_000, true, 1_000_000]);
  assert.deepEqual(thresholds(200_000, null), [100_000, 200_000]);
  assert.deepEqual(thresholds(200_000, 250_000), [100_000, 200_000, 250_000]);
  assert.deepEqual([tokenText(356_000, "zh"), tokenText(7135, "zh"), tokenText(356_400, "en"), tokenText(null, "zh")], ["35.6万", "7,135", "356.4k", "--"]);
  // An older engine names neither kind nor id, and holds nothing back.
  const old = contextReportEvent({ categories: [{ name: "Messages", tokens: 5 }], totalTokens: 5, maxTokens: 100 }).payload;
  assert.equal(contextRows(old).used.length, 1);
  // As earlier versions stored it and SSH hosts send it: names only.
  const named = { categories: [["Messages", 5], ["Free space", 90], ["Autocompact buffer", 3], ["MCP tools (deferred)", 7]].map(([name, tokens]) => ({ name, tokens })) }, parts = contextRows(named);
  assert.deepEqual([parts.used.length, parts.rest.map((r) => r.id), parts.deferred.length, rowLabel({ name: "Free space" }, (k) => k)], [1, ["autocompact_buffer", "free_space"], 1, "workbench.tasks.contextRow.free_space"]);
  assert.equal(checks[kind](old, "payload") ?? null, null);
});

test("the threshold of the panel: kept with the other advanced settings, only allowed values", async () => {
  const { advancedSettingsRoutes } = await back;
  let stored = { language: "chinese" }, writes = 0;
  const app = advancedSettingsRoutes({ accountId: () => "a", service: () => ({ getSettings: () => ({ account: { "engine.advanced": stored } }), setAutoCompact: (_a, value) => { stored = value; writes++; } }) });
  const path_ = "/settings-behaviors/auto-compact", post = async (body) => (await app.request(path_, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })).json();
  assert.deepEqual((await (await app.request(path_)).json()).data, { enabled: true, window: null });
  assert.deepEqual((await post({ enabled: true, window: 200_000 })).data, { enabled: true, window: 200_000 });
  assert.deepEqual(stored, { language: "chinese", autoCompactWindow: 200_000 });
  await post({ enabled: true, window: 200_000 });
  assert.equal(writes, 1, "the same choice again ends no engine");
  await post({ enabled: false, window: null });
  assert.deepEqual(stored, { language: "chinese", autoCompactEnabled: false });
  for (const bad of [{ enabled: true, window: 5 }, { enabled: true, window: "x" }, { window: 200_000 }, null]) assert.notEqual((await post(bad)).ok, true, JSON.stringify(bad));
  await post({ enabled: true, window: null });
  assert.deepEqual(stored, { language: "chinese" });
});

test("files Claude sent: once per question, gone with their call or with /clear", async () => {
  const { checkEventPayload } = await back, { reduce, checks, newView, shownFiles, shownFileEntries, sentPaths, fileKind, sizeText } = await front, state = view(newView);
  let seq = 0;
  const event = (kind, payload) => reduce(state, { id: randomUUID(), kind, payload, ts: `2026-01-01T00:00:${String(++seq).padStart(2, "0")}.000Z`, turnId: null, seq }, new Set());
  const file = (name) => ({ path: `C:\\w\\${name}`, name, size: 1, image: null });
  const sent = (toolUseId, ...names) => {
    const payload = { toolUseId, caption: null, files: names.map(file) };
    for (const check of [checkEventPayload("file.shown", payload), checks["file.shown"](payload, "payload")]) assert.ok(check == null || check.ok !== false, JSON.stringify(check));
    event("file.shown", payload);
  };
  sent("t1", "a.pdf", "b.pdf"), sent("t2", "A.pdf");
  assert.deepEqual(shownFiles(state).map((x) => x.files.map((f) => f.name)), [["b.pdf"], ["A.pdf"]]);
  assert.deepEqual(shownFileEntries(state).map((x) => [x.aboveToolId, x.data.kind]), [["t1", "shown_files"], ["t2", "shown_files"]]);
  assert.deepEqual(sentPaths(state), ["C:\\w\\A.pdf", "C:\\w\\b.pdf"]);
  event("message.retracted", { blocks: [], toolUseIds: ["t2"] });
  assert.deepEqual(shownFiles(state).map((x) => x.files.length), [2]);
  event("conversation.reset", { action: "clear", resetId: ID(6), files: null });
  assert.deepEqual(shownFiles(state), []);
  assert.deepEqual([fileKind("a.DOCX"), fileKind("b.pdf").inFolder, fileKind("none").type], [{ type: "DOCX", inFolder: true }, false, ""]);
  assert.deepEqual([sizeText(1500, "en"), sizeText(240_000, "en"), sizeText(2_500_000, "en")], ["1.5 kB", "240 kB", "2.5 MB"]);
});
