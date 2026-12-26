// Next-prompt suggestions (0.6.4): off unless the account turned them on, and a stop never leads to
// a suggestion request. Each suggestion is one more model request on the user's key.
import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/prompt-suggestions");
async function load(entry, name) {
  await mkdir(generated, { recursive: true });
  const outfile = path.join(generated, `${name}.mjs`);
  await build({ entryPoints: [entry], bundle: true, platform: "node", format: "esm", outfile, target: "node22", packages: "external", logLevel: "error" });
  return import(`${pathToFileURL(outfile).href}?${Date.now()}`);
}
test.after(async () => rm(generated, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

test("suggestions.enabled defaults to off", async () => {
  const { WORKBENCH_SETTINGS } = await load("src/workbench/contracts/settings.ts", "settings");
  assert.equal(WORKBENCH_SETTINGS["suggestions.enabled"].default, false);
  assert.equal(WORKBENCH_SETTINGS["suggestions.enabled"].scope, "account");
});

test("upgrade: an account that never chose reads off; an explicit choice from an earlier version is kept", async () => {
  const { SessionService } = await load("src/workbench/service.ts", "service");
  const read = (stored) => SessionService.prototype.setting.call({ store: { getSetting: () => stored } }, "acct", "suggestions.enabled");
  assert.equal(read(undefined), false, "no row (r3 default, never touched) -> off");
  assert.equal(read(true), true, "explicit on (row true) -> stays on");
  assert.equal(read(false), false, "explicit off (row false) -> stays off");
});

test("the engine gets promptSuggestions only for an explicit true", async () => {
  const fs = await import("node:fs");
  const src = fs.readFileSync("src/workbench/service.ts", "utf8");
  assert.match(src, /promptSuggestions: this\.effectivePromptSuggestions\(live\.accountId\)/);
  const runner = fs.readFileSync("src/workbench/runners/local-claude.ts", "utf8");
  assert.match(runner, /promptSuggestions: this\.spec\.promptSuggestions === !0/);
});

function fakeSession(promptSuggestions) {
  const calls = { interrupt: 0, hardStop: 0, marked: 0 };
  const self = {
    engine: { exited: false, mapper: { busy: true, turnActive: true, markInterruptRequested() { calls.marked++; }, cancelRequestedTurn() { return []; } }, query: { interrupt: async () => { calls.interrupt++; } } },
    spec: { promptSuggestions },
    opts: { interruptTimeoutMs: 50 },
    stopGuard: null,
    once: { clear() {} },
    cancelPending() {},
    emit() {},
    log() {},
    hardStop: async () => { calls.hardStop++; }
  };
  return { self, calls };
}

test("a stop with suggestions on ends the engine (no turn result, so no suggestion request)", async () => {
  const { LocalClaudeSession } = await load("src/workbench/runners/local-claude.ts", "local-claude");
  const on = fakeSession(true);
  await LocalClaudeSession.prototype.interrupt.call(on.self);
  assert.deepEqual(on.calls, { interrupt: 0, hardStop: 1, marked: 1 }, "interrupt is marked (the turn ends as interrupted), the engine is ended");
  const off = fakeSession(false);
  await LocalClaudeSession.prototype.interrupt.call(off.self);
  assert.deepEqual(off.calls, { interrupt: 1, hardStop: 0, marked: 1 }, "suggestions off: graceful interrupt as before");
});

// QA 0.6.4 D-8: the window shows suggestions only when suggestions.enabled === true and
// summaries.enabled === false; the engine must not be asked for them otherwise (each one is billed).
test("the engine is asked for suggestions only when the window would show them", async () => {
  const { SessionService } = await load("src/workbench/service.ts", "service-d8");
  const eff = (sugg, summ) => SessionService.prototype.effectivePromptSuggestions.call({
    setting: (_a, key) => SessionService.prototype.setting.call({ store: { getSetting: (_s, _id, k) => (k === "suggestions.enabled" ? sugg : summ) } }, "acct", key)
  }, "acct");
  assert.equal(eff(true, false), true, "on, summaries off: shown and requested");
  assert.equal(eff(true, undefined), false, "on, summaries at their default (on): hidden, so not requested");
  assert.equal(eff(true, true), false);
  assert.equal(eff(false, false), false);
  assert.equal(eff(undefined, false), false, "never chosen: off");
  const fe = await import("node:fs");
  const front = fe.readFileSync("../../apps/frontend/prebuilt/_nuxt/CmDYLdTq.js", "utf8");
  assert.ok(front.includes('suggestionsEnabled:()=>r.settings.value?.account?.["suggestions.enabled"]===!0&&r.settings.value?.account?.["summaries.enabled"]===!1'), "the window's condition is the same");
});

// QA 0.6.4 D-9: a running session follows a changed setting (the SDK reads it once at engine start).
test("a suggestion setting change ends engines started with the other value: idle now, busy after the turn", async () => {
  const { SessionService } = await load("src/workbench/service.ts", "service-d9");
  const closed = [];
  const mk = (id, accountId, engineSuggestions, state = "idle", busy = false) => ({ id, accountId, engineSuggestions, state, busy, runner: { id }, suggestionRestart: false });
  const lives = [mk("idle-on", "a", true), mk("busy-on", "a", true, "running", true), mk("idle-off", "a", false), mk("other-acct", "b", true), { ...mk("no-engine", "a", true), runner: null }];
  let want = false;
  const self = {
    live: new Map(lives.map((l) => [l.id, l])),
    effectivePromptSuggestions: () => want,
    closeRunner: async (live) => { closed.push(live.id); live.runner = null; },
    logger: { warn() {} },
    updateRecord() {}, emit() {},
    endEngineForSuggestions: SessionService.prototype.endEngineForSuggestions,
    setState: SessionService.prototype.setState
  };
  SessionService.prototype.applySuggestionSetting.call(self, "a");
  assert.deepEqual(closed, ["idle-on"], "turned off: the idle engine that sends suggestions ends now");
  const busy = self.live.get("busy-on");
  assert.equal(busy.suggestionRestart, true, "the busy one is marked");
  busy.busy = false;
  self.setState(busy, "idle", "turn_done");
  assert.deepEqual(closed, ["idle-on", "busy-on"], "it ends as soon as its turn is over");
  assert.equal(self.live.get("other-acct").runner !== null, true, "another account's engine is untouched");
  assert.equal(self.live.get("idle-off").runner !== null, true, "an engine already without suggestions is untouched");
  // Turned on again: the engine started without suggestions ends so the next message gets them.
  want = true;
  SessionService.prototype.applySuggestionSetting.call(self, "a");
  assert.deepEqual(closed, ["idle-on", "busy-on", "idle-off"]);
});

test("settings.set and a settings sync re-apply the suggestion setting to running sessions", async () => {
  const fe = await import("node:fs");
  const src = fe.readFileSync("src/workbench/service.ts", "utf8");
  assert.match(src, /SUGGESTION_KEYS\.includes\(cmd\.key\) && this\.applySuggestionSetting\(accountId\)/);
  assert.match(src, /applied\.some\(\(k\) => SUGGESTION_KEYS\.includes\(k\)\) && this\.applySuggestionSetting\(accountId\)/);
});
