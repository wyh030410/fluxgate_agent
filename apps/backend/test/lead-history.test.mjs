// The project lead and the session tools read the conversation as the user sees it: not what was rewound or cleared.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildBackend } from "./helpers/backend-process.mjs";

let mod, dir;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/lead-history-"));
  await writeFile(path.join(dir, "entry.ts"), 'export { ProjectLeadService } from "../../../src/workbench/orchestrator/lead"; export { OrchestratorService } from "../../../src/workbench/orchestrator/service";');
  const file = path.join(dir, "entry.mjs");
  await buildBackend(file, { entry: path.join(dir, "entry.ts") });
  mod = await import(pathToFileURL(file).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

let seq = 0;
const at = (kind, payload, turnId = null) => ({ id: `e${++seq}`, seq, kind, payload, turnId, ts: new Date(1e12 + seq * 1000).toISOString() });
const turn = (n, ask, answer) => [
  at("message.user", { messageId: `m${n}`, text: ask, blocks: [] }, `t${n}`), at("turn.started", { userMessageId: `m${n}` }, `t${n}`),
  at("assistant.message", { messageId: `a${n}`, blockIndex: 0, text: answer, parentToolUseId: null }, `t${n}`), at("turn.completed", { outcome: "success", durationMs: 1000 }, `t${n}`)
];
const reset = (action, messageId = null) => at("conversation.reset", { resetId: `r${++seq}`, action, messageId, trigger: null });

test("the overview shows the reply that is still there; the search does not find the rest", () => {
  const events = [...turn(1, "first question", "the heron answer"), ...turn(2, "second question", "the walrus answer"), reset("rewind", "m2")];
  const session = { id: "s", accountId: "a", title: "t", cwd: "c", projectId: "p", archivedAt: null, updatedAt: events.at(-1).ts, createdAt: events[0].ts, live: { state: "idle", pendingApprovals: [] } };
  const status = (list) => JSON.stringify(mod.ProjectLeadService.prototype.statusOf.call({ sessions: { listEvents: () => list }, roleOf: () => ({ resolved: null }) }, "a", session));
  assert.match(status(events), /heron/);
  assert.doesNotMatch(status(events), /walrus/);
  assert.doesNotMatch(status([...events, reset("clear")]), /heron/);

  const search = (query) => mod.OrchestratorService.prototype.searchSessions.call({ sessions: { listSessions: () => [session], listEvents: () => events }, readScope: () => () => true }, { accountId: "a", sessionId: "me" }, query).length;
  assert.deepEqual([search("heron"), search("walrus")], [1, 0]);
});
