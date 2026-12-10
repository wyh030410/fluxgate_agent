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
test.after(async () => rm(generated, { recursive: true, force: true }));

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
  assert.match(src, /promptSuggestions: this\.setting\(live\.accountId, "suggestions\.enabled"\) === !0/);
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
