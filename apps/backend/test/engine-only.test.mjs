// Owner decision: every model request goes through the built-in Claude Code. The older features that asked a
// model themselves answer 410, write nothing and send nothing; what they made for a drama stays readable.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { MOCK_KEYS, startMockGateway } from "../../../tools/mock-gateway/server.mjs";
import { buildBackend, cleanups, startBackend } from "./helpers/backend-process.mjs";
import { bundle, waitFor } from "./helpers/integration.mjs";

const Database = createRequire(import.meta.url)("better-sqlite3");

let dir;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/engine-only-"));
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const REFUSED = [
  "/quick/sessions/1/chat", "/quick/polish", "/assistant/threads/1/chat", "/agent/script_rewriter/chat", "/dramas/1/text-jobs",
  "/text-jobs/1/resume", "/dramas/1/global-revision", "/dramas/1/global-revision/1/apply", "/dramas/1/plan/run", "/episodes/1/storyboard-plans/ai/run", "/episodes/1/extract",
  "/episodes/1/generate-video-prompts", "/pipeline/episodes/1/review", "/characters/1/generate-prompt", "/scenes/1/generate-prompt",
  "/props/1/generate-prompt", "/director/shots/1/polish", "/ai-configs/test"
];

test("the route list covers the direct model endpoints only", async () => {
  const m = await import(pathToFileURL(await bundle("src/services/engine-only.ts", dir)).href);
  for (const p of REFUSED) {
    assert.equal(m.isDirectModelRoute("POST", `/api/v1${p}`), true, p);
    assert.equal(m.isDirectModelRoute("POST", `/api/v1${p}/`), true, `${p}/`);
    assert.equal(m.isDirectModelRoute("GET", `/api/v1${p}`), false, `GET ${p}`);
  }
  for (const p of ["/text-jobs/1/cancel", "/workbench/sessions/1/messages", "/quick/sessions/1/export", "/dramas/1", "/integration/connect"])
    assert.equal(m.isDirectModelRoute("POST", `/api/v1${p}`), false, p);
  assert.throws(() => m.assertDirectModelCall(), (e) => e.status === 410 && e.reason === "DIRECT_MODEL_DISABLED");
});

test("a profile with old content: nothing is sent, chats are not listed, dramas stay readable", { timeout: 180_000 }, async (t) => {
  const defer = cleanups(t);
  const gateway = await startMockGateway();
  defer(() => gateway.close());
  const dataDir = path.join(dir, "data");
  await mkdir(dataDir);
  const file = path.join(dir, "backend.mjs");
  await buildBackend(file);
  const start = () => startBackend({ file, dataDir, site: gateway.base, secretKey: "ab".repeat(32) });
  let run = await start();
  defer(() => run.stop());
  const db = new Database(path.join(dataDir, "studio.sqlite3"));
  defer(() => db.close());

  const session = (title, kind) => Number(db.prepare("INSERT INTO quick_sessions (title, kind, created_at, updated_at) VALUES (?, ?, 'x', 'x')").run(title, kind).lastInsertRowid);
  const message = (id, kind, content, status) => db.prepare("INSERT INTO quick_messages (session_id, role, kind, content, status, created_at, updated_at) VALUES (?, 'assistant', ?, ?, ?, 'x', 'x')").run(id, kind, content, status);
  const text = session("text", "chat"), mixed = session("mixed", "chat"), image = session("image", "image");
  for (const content of ["half a reply", ""]) message(text, "text", content, "streaming");
  message(mixed, "image", "", "done");
  const drama = Number(db.prepare("INSERT INTO dramas (title, status, created_at, updated_at) VALUES ('old drama', 'draft', 'x', 'x')").run().lastInsertRowid);
  const episode = Number(db.prepare("INSERT INTO episodes (drama_id, episode_number, title, content, script_content, status, created_at, updated_at) VALUES (?, 1, 'e', 'source', 'old script', 'draft', 'x', 'x')").run(drama).lastInsertRowid);
  const jobs = ["running", "interrupted"].map((status) => {
    const id = Number(db.prepare("INSERT INTO text_jobs (drama_id, type, status, created_at, updated_at) VALUES (?, 'rewrite', ?, 'x', 'x')").run(drama, status).lastInsertRowid);
    db.prepare("INSERT INTO text_job_items (job_id, episode_id, status) VALUES (?, ?, ?)").run(id, episode, status);
    return id;
  });
  await run.stop();
  run = await start();

  await t.test("a reply that the app's end cut off is settled", async () => {
    const rows = () => db.prepare("SELECT content, status FROM quick_messages WHERE session_id = ? ORDER BY id").all(text);
    await waitFor("the start looks at them", () => rows().every((r) => r.status !== "streaming"));
    assert.deepEqual(rows(), ["half a reply", ""].map((content) => ({ content, status: "failed" })));
  });

  await t.test("a script task that was cut off is closed and blocks nothing", async () => {
    for (const id of jobs) {
      assert.equal(db.prepare("SELECT status FROM text_jobs WHERE id = ?").get(id).status, "cancelled");
      assert.equal(db.prepare("SELECT status FROM text_job_items WHERE job_id = ?").get(id).status, "cancelled");
    }
    await run.api("PUT", `/episodes/${episode}/script`, { script_content: "edited by hand" });
    assert.equal(db.prepare("SELECT script_content AS s FROM episodes WHERE id = ?").get(episode).s, "edited by hand");
  });

  await t.test("text chats are kept but not listed", async () => {
    assert.deepEqual((await run.api("GET", "/quick/sessions")).map((s) => s.id).sort(), [mixed, image].sort());
    assert.equal(db.prepare("SELECT deleted_at AS d FROM quick_sessions WHERE id = ?").get(text).d, null);
  });

  await t.test("every direct endpoint answers 410, writes nothing and asks no model", async () => {
    assert.deepEqual(await run.api("POST", "/integration/connect", { key: MOCK_KEYS.A }), { ok: true });
    const tables = ["quick_messages", "assistant_messages", "text_jobs", "text_job_items"];
    const counts = () => tables.map((n) => db.prepare(`SELECT count(*) AS n FROM ${n}`).get().n);
    const before = counts();
    for (const p of REFUSED) {
      const res = await run.fetch(p, { method: "POST", body: JSON.stringify({ text: "hello", type: "rewrite" }) });
      assert.deepEqual([res.status, (await res.json()).reason], [410, "DIRECT_MODEL_DISABLED"], p);
    }
    assert.deepEqual(counts(), before);
    assert.equal(gateway.requests.some((r) => /messages|completions|responses/.test(r.path)), false);
    assert.equal((await run.api("GET", `/dramas/${drama}`)).title, "old drama");
  });
});
