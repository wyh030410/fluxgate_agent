// Permission answers: which edits a session answer or a looser mode may cover, the rules a user can type, auto mode
// by model, what auto mode refused, the rules' API, and the line diff of the approval card.
import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { MOCK_KEYS, startMockGateway } from "../../../tools/mock-gateway/server.mjs";
import { buildBackend, cleanups, startBackend } from "./helpers/backend-process.mjs";
import { bundle } from "./helpers/integration.mjs";

let m, diff, dir;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/permissions-"));
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: "test/permissions-entry.ts" });
  m = await import(pathToFileURL(file).href);
  const { build } = await import("esbuild");
  const src = path.resolve("../frontend/src");
  await build({ entryPoints: [path.join(src, "shared/lib/lineDiff.js")], bundle: true, format: "esm", outfile: path.join(dir, "diff.mjs"), logLevel: "error", alias: { "@": src }, treeShaking: true });
  diff = await import(pathToFileURL(path.join(dir, "diff.mjs")).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const edit = { kind: "tool", toolName: "Edit", risk: "normal", sessionMode: "acceptEdits", input: { file_path: "a.txt" }, suggestions: [] };

test("a plain edit can be allowed for the session, anything else cannot", () => {
  const grant = (over = {}, session = {}) => m.sessionGrantOf({ ...edit, ...over }, { permissionMode: "default", disabledModes: [], automation: false, ...session });
  assert.equal(grant(), "acceptEdits");
  assert.equal(grant({ toolName: "Write" }), "acceptEdits");
  for (const over of [{ toolName: "Bash" }, { risk: "outside_workspace" }, { risk: "dangerous" }, { decisionReasonType: "safetyCheck" }, { sessionMode: null }, { askRule: "Edit(docs/**)" }, { suppressAlways: true }, { defaultToNo: true }, { kind: "plan" }, { site: "a.test" }, { host: "h" }])
    assert.equal(grant(over), null, JSON.stringify(over));
  assert.equal(grant({}, { permissionMode: "plan" }), null);
  assert.equal(grant({}, { disabledModes: ["acceptEdits"] }), null);
  assert.equal(grant({}, { automation: true }), null);
});

test("a looser mode answers waiting plain edits only", () => {
  for (const mode of ["acceptEdits", "auto", "bypassPermissions"]) assert.equal(m.answeredByMode(edit, mode), true, mode);
  for (const mode of ["default", "plan", "dontAsk"]) assert.equal(m.answeredByMode(edit, mode), false, mode);
  for (const over of [{ toolName: "PowerShell" }, { decisionReasonType: "safetyCheck" }, { askRule: "Edit" }, { kind: "question" }, { risk: "outside_workspace" }])
    assert.equal(m.answeredByMode({ ...edit, ...over }, "bypassPermissions"), false, JSON.stringify(over));
});

test("an engine that asks for no permanent answer gets none", () => {
  const request = { toolName: "PowerShell", risk: "normal", input: { command: "npm test" }, suggestions: [{ type: "addRules", behavior: "allow", destination: "localSettings", rules: [{ toolName: "PowerShell", ruleContent: "npm test:*" }] }] };
  assert.notEqual(m.previewAlwaysRules(request), null);
  assert.equal(m.previewAlwaysRules({ ...request, suppressAlways: true }), null);
  assert.equal(m.previewAlwaysRules({ toolName: "mcp__a__b", risk: "normal", input: {}, suggestions: [], suppressAlways: true }), null);
});

test("rules a user types", () => {
  assert.deepEqual(m.checkUserRule(" Bash(git push:*) ", "deny"), { rule: "Bash(git push:*)", toolName: "Bash" });
  assert.equal(m.checkUserRule("Bash", "ask").rule, "Bash");
  for (const rule of ["Bash", "PowerShell(*)", "Bash( :* )"]) assert.throws(() => m.checkUserRule(rule, "allow"), (e) => e.hint === "rule_too_broad" || e.details?.hint === "rule_too_broad", rule);
  for (const rule of ["", "Bash()", "Bash(a\nb)", "not a rule("]) assert.throws(() => m.checkUserRule(rule, "deny"), undefined, rule);
  assert.equal(m.askRuleFor(["PowerShell(git push:*)"], "PowerShell", { command: "git push origin" }), "PowerShell(git push:*)");
  assert.equal(m.askRuleFor(["PowerShell(git push:*)"], "PowerShell", { command: "git status" }), null);
});

test("auto mode by model, the engine's own answer first", () => {
  for (const id of ["claude-opus-4-6", "claude-opus-5-6", "claude-sonnet-4-6", "claude-sonnet-5", "claude-haiku-5-5", "claude-fable-5-2", "claude-fable-1"]) assert.equal(m.modelSupportsAutoMode(id), true, id);
  for (const id of ["claude-opus-4-5", "claude-sonnet-4-5-20250929", "claude-haiku-4-5", "claude-haiku-5", "gpt-9"]) assert.equal(m.modelSupportsAutoMode(id), false, id);
  m.noteEngineModels([{ value: "claude-haiku-5", supportsAutoMode: true }]);
  assert.equal(m.modelSupportsAutoMode("claude-haiku-5"), true);
});

test("a refusal without a card is an event of its own tool call", () => {
  const mapper = new m.SdkEventMapper();
  const denied = { type: "system", subtype: "permission_denied", tool_name: "PowerShell", tool_use_id: "toolu_1", decision_reason_type: "classifier", decision_reason_code: "auto_mode_no_check_in_session", decision_reason: "Classifier unavailable", message: "denied" };
  const [event, ...rest] = mapper.map(denied);
  assert.equal(rest.length, 0);
  assert.equal(event.kind, "tool.denied");
  assert.deepEqual(event.payload, { toolUseId: "toolu_1", toolName: "PowerShell", reasonType: "classifier", reasonCode: "auto_mode_no_check_in_session", reason: "Classifier unavailable", message: "denied", agentId: null });
  assert.equal(mapper.map({ ...denied, tool_use_id: undefined })[0].kind, "notification");
});

test("line diffs of the approval card", () => {
  const show = ({ rows }) => rows.map((r) => (r.type === "gap" ? `~${r.count}` : `${{ same: " ", add: "+", remove: "-" }[r.type]}${r.after ?? r.before ?? ""}:${r.text}`));
  const lines = Array.from({ length: 12 }, (_, i) => `l${i + 1}`);
  assert.deepEqual(show(diff.writeDiff(lines.join("\r\n"), lines.with(5, "new").join("\n"))), ["~2", " 3:l3", " 4:l4", " 5:l5", "-6:l6", "+6:new", " 7:l7", " 8:l8", " 9:l9", "~3"]);
  assert.deepEqual(show(diff.writeDiff("", "a\nb\n")), ["+1:a", "+2:b"]);
  // The second edit is placed in the text the first one leaves.
  const hunks = diff.editDiffs("a\nb\nc", [{ before: "a", after: "x\ny" }, { before: "c", after: "z" }]);
  assert.deepEqual(hunks.map(show), [["-1:a", "+1:x", "+2:y", " 3:b", " 4:c"], [" 1:x", " 2:y", " 3:b", "-4:c", "+4:z"]]);
  assert.deepEqual(show(diff.editDiffs("a\r\nb", [{ before: "b", after: "" }])[0]).slice(0, 2), [" 1:a", "-2:b"]);
  assert.deepEqual(show(diff.editDiffs(null, [{ before: "a", after: "b" }])[0]), ["-:a", "+:b"]);
});

test("adding, listing and taking back rules", { timeout: 180_000 }, async (t) => {
  const defer = cleanups(t);
  const gateway = await startMockGateway();
  defer(() => gateway.close());
  const dataDir = path.join(dir, "data");
  await mkdir(dataDir);
  const file = path.join(dir, "backend.mjs");
  await buildBackend(file);
  const run = await startBackend({ file, dataDir, site: gateway.base });
  defer(() => run.stop());
  await run.api("POST", "/integration/connect", { key: MOCK_KEYS.A });
  const clientId = randomUUID();
  const command = async (body) => (await run.fetch("/workbench/commands", { method: "POST", body: JSON.stringify({ ...body, v: 1, commandId: randomUUID(), clientId, clientKind: "desktop" }) })).json();
  const rules = async () => (await run.api("GET", "/workbench/approvals")).rules.map((r) => `${r.behavior} ${r.rule}`).sort();
  for (const [behavior, rule] of [["allow", "Bash(npm test:*)"], ["ask", "Bash(git commit:*)"], ["deny", "Bash(git push:*)"], ["deny", "Bash(git push:*)"]]) {
    const added = await command({ type: "approval.add", rule, behavior, projectId: null });
    assert.equal(added.ok, true, JSON.stringify(added));
  }
  assert.deepEqual(await rules(), ["allow Bash(npm test:*)", "ask Bash(git commit:*)", "deny Bash(git push:*)"]);
  const broad = await command({ type: "approval.add", rule: "Bash", behavior: "allow", projectId: null });
  assert.deepEqual([broad.ok, broad.error?.hint], [false, "rule_too_broad"]);
  assert.equal((await command({ type: "approval.add", rule: "Bash(x)", behavior: "deny", projectId: randomUUID() })).ok, false);
  for (const r of (await run.api("GET", "/workbench/approvals")).rules) assert.equal((await command({ type: "approval.revoke", kind: "rule", ruleId: r.id })).ok, true, r.rule);
  assert.deepEqual(await rules(), []);
});
