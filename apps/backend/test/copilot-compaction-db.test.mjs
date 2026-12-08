import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { eq } from "drizzle-orm";

const generated = path.resolve("test/.generated/copilot-compaction-db");
const entry = path.join(generated, "entry.ts");
const output = path.join(generated, "copilot.mjs");
const banner = [
  "import { createRequire as __hbCreateRequire } from 'module'",
  "import __hbPath from 'path'",
  "import { fileURLToPath as __hbFileURLToPath } from 'url'",
  "const require = __hbCreateRequire(import.meta.url)",
  "var __filename = __hbFileURLToPath(import.meta.url)",
  "var __dirname = __hbPath.dirname(__filename)"
].join("\n");

let loaded;
async function load() {
  if (loaded) return loaded;
  process.env.SQLITE_PATH = ":memory:";
  await mkdir(generated, { recursive: true });
  const src = path.resolve("src").split(path.sep).join("/");
  await writeFile(entry, [
    `export { db } from "${src}/db/index";`,
    `export { schema_exports } from "${src}/db/schema";`,
    `export { initSqliteSchema } from "${src}/db/sqlite-schema";`,
    `export { copilotEvents, runTurn } from "${src}/services/copilot/runner";`
  ].join("\n"));
  await build({ entryPoints: [entry], bundle: true, platform: "node", format: "esm", outfile: output, target: "node22", external: ["better-sqlite3", "sharp", "@img/*", "electron", "dotenv"], banner: { js: banner }, logLevel: "silent" });
  loaded = await import(`${pathToFileURL(output).href}?${Date.now()}`);
  return loaded;
}

test.after(async () => rm(generated, { recursive: true, force: true }));

test("schema migration creates copilot_compactions (and its cleanup trigger) on an empty DB, idempotently", async () => {
  const { initSqliteSchema } = await load();
  const Database = createRequire(import.meta.url)("better-sqlite3");
  const sqlite = new Database(":memory:");
  try {
    initSqliteSchema(sqlite);
    initSqliteSchema(sqlite);
    const names = sqlite.prepare("SELECT type, name FROM sqlite_master WHERE name LIKE '%copilot_compactions%'").all().map((r) => `${r.type}:${r.name}`).sort();
    assert.deepEqual(names, ["index:idx_copilot_compactions_thread", "table:copilot_compactions", "trigger:copilot_compactions_thread_delete"]);
    const cols = sqlite.prepare("PRAGMA table_info(copilot_compactions)").all().map((c) => c.name);
    for (const c of ["id", "thread_id", "from_msg_id", "to_msg_id", "summary", "model", "usage_json", "trigger", "created_at", "error", "shadowed_msg_ids_json", "token_estimate"])
      assert.ok(cols.includes(c), `column ${c}`);
  } finally {
    sqlite.close();
  }
});

function sse(text, usage) {
  const events = [
    { type: "message_start", message: { usage } },
    { type: "content_block_start", index: 0, content_block: { type: "text", text: "" } },
    { type: "content_block_delta", index: 0, delta: { type: "text_delta", text } },
    { type: "content_block_stop", index: 0 },
    { type: "message_delta", usage: { output_tokens: 7 } },
    { type: "message_stop" }
  ];
  return new Response(events.map((e) => `event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`).join(""), { status: 200, headers: { "content-type": "text/event-stream" } });
}

test("context overflow compacts once from the original messages (non-destructively) and retries the step", async () => {
  const { db, schema_exports: s, runTurn, copilotEvents } = await load();
  const ts = new Date().toISOString();
  const dramaId = Number(db.insert(s.dramas).values({ title: "T", createdAt: ts, updatedAt: ts }).run().lastInsertRowid);
  const threadId = Number(db.insert(s.assistantThreads).values({
    projectType: "drama", projectId: dramaId, stageKey: "plan", scopeKey: `drama:${dramaId}:plan`, model: "claude-sonnet-5-5",
    reasoningEffort: "medium", providerSessionSeed: "seed", createdAt: ts, updatedAt: ts
  }).run().lastInsertRowid);
  const msg = (role, content, blocks) => Number(db.insert(s.assistantMessages).values({ threadId, role, kind: "chat", content, blocksJson: JSON.stringify(blocks), status: "done", model: "claude-sonnet-5-5", createdAt: ts }).run().lastInsertRowid);
  const ids = [];
  for (const n of [1, 2, 3]) {
    ids.push(msg("user", `ORIGINAL QUESTION ${n}`, [{ role: "user", content: [{ type: "text", text: `ORIGINAL QUESTION ${n}` }] }]));
    ids.push(msg("assistant", `ORIGINAL ANSWER ${n}`, [{ role: "assistant", content: [{ type: "text", text: `ORIGINAL ANSWER ${n}` }] }]));
  }
  // An older compaction already covered turn 1; the new summary must come from originals, not from it.
  db.update(s.assistantThreads).set({ compressedSummary: "OLD SUMMARY CHAIN", compressedUptoMsgId: ids[1] }).where(eq(s.assistantThreads.id, threadId)).run();

  const requests = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (_url, init) => {
    const body = JSON.parse(init.body);
    requests.push(body);
    if (!body.tools) return sse("NEW SUMMARY FROM ORIGINALS", { input_tokens: 300 });
    if (requests.filter((r) => r.tools).length === 1)
      return new Response(JSON.stringify({ type: "error", error: { type: "invalid_request_error", message: "prompt is too long: 210000 tokens > 200000 maximum" } }), { status: 400, headers: { "content-type": "application/json" } });
    return sse("FINAL ANSWER", { input_tokens: 900, cache_read_input_tokens: 100, cache_creation_input_tokens: 0 });
  };
  const events = [];
  const listener = (e) => events.push(e);
  copilotEvents.on(`thread:${threadId}`, listener);
  try {
    const thread = db.select().from(s.assistantThreads).where(eq(s.assistantThreads.id, threadId)).get();
    const channel = { configId: 1, provider: "anthropic", model: "claude-sonnet-5-5", label: "m", baseUrl: "http://fake.invalid/v1", endpoint: "http://fake.invalid/v1/messages", apiKey: "k", clientKind: "studio_claude", settings: null, pricing: null };
    await runTurn(thread, channel, { controller: new AbortController(), live: { message_id: 0, content: "", phase: "starting" } }, { text: "NEW QUESTION", focus: null, quote: null });
  } finally {
    globalThis.fetch = realFetch;
    copilotEvents.off(`thread:${threadId}`, listener);
  }

  assert.equal(requests.length, 3, "step -> overflow, summary, retried step");
  const [first, summaryReq, retried] = requests;
  assert.ok(first.tools && !summaryReq.tools && retried.tools);
  assert.ok(JSON.stringify(first.messages).includes("ORIGINAL ANSWER 3"));
  const transcript = summaryReq.messages[0].content[0].text;
  for (const n of [1, 2, 3]) assert.match(transcript, new RegExp(`ORIGINAL QUESTION ${n}`), "summary input = original messages");
  assert.doesNotMatch(transcript, /OLD SUMMARY CHAIN/, "not built from the previous summary");
  assert.equal(summaryReq.max_tokens, 8192);
  const retriedText = JSON.stringify(retried.messages);
  assert.match(retriedText, /NEW SUMMARY FROM ORIGINALS/, "summary is in the rebuilt snapshot");
  assert.doesNotMatch(retriedText, /ORIGINAL ANSWER 3/, "older turns are no longer sent verbatim");
  assert.match(retriedText, /NEW QUESTION/);
  assert.equal(retried.thinking?.type, "adaptive", "the overflow 400 did not disable reasoning");

  const rows = db.select().from(s.copilotCompactions).where(eq(s.copilotCompactions.threadId, threadId)).all();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].trigger, "overflow");
  assert.equal(rows[0].summary, "NEW SUMMARY FROM ORIGINALS");
  assert.equal(rows[0].fromMsgId, ids[0]);
  assert.equal(rows[0].toMsgId, ids[5]);
  assert.deepEqual(JSON.parse(rows[0].shadowedMsgIdsJson), ids.slice(2), "turns 2-3 were newly shadowed");
  assert.ok(rows[0].finishedAt && !rows[0].error);

  const thread = db.select().from(s.assistantThreads).where(eq(s.assistantThreads.id, threadId)).get();
  assert.equal(thread.compressedSummary, "NEW SUMMARY FROM ORIGINALS");
  assert.equal(thread.compressedUptoMsgId, ids[5]);
  const messages = db.select().from(s.assistantMessages).where(eq(s.assistantMessages.threadId, threadId)).all();
  for (const id of ids) assert.ok(messages.find((m) => m.id === id), "originals stay");
  const answer = messages.at(-1);
  assert.equal(answer.status, "done");
  assert.equal(answer.content, "FINAL ANSWER");
  const usage = JSON.parse(answer.usageJson);
  assert.equal(usage.context.used_tokens, 1000);
  assert.equal(usage.context.compressed_upto_msg_id, ids[5]);
  const phases = events.filter((e) => e.event === "phase").map((e) => e.data.phase);
  assert.ok(phases.includes("compacting"));
  const ctx = events.find((e) => e.event === "context");
  assert.equal(ctx.data.used_tokens, 1000);
  assert.equal(ctx.data.context_window, 200000);
});
