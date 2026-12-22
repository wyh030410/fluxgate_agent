// Errors that arrive after HTTP 200, inside the stream (frames as captured by QA: no event name). The user sees
// the reason, an empty or broken-off reply is not stored as finished, nothing is asked twice, no key is stored.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { MOCK_KEYS, startMockGateway } from "../../../tools/mock-gateway/server.mjs";
import { containsKey, searchKey } from "../../../tools/smoke/find-key.mjs";
import { buildBackend, cleanups, startBackend } from "./helpers/backend-process.mjs";
import { bundle, waitFor } from "./helpers/integration.mjs";

const Database = createRequire(import.meta.url)("better-sqlite3");
const KEY = MOCK_KEYS.CANARY;
const BALANCE = "当前账户可用余额不足，请充值后再试。";
const UPSTREAM = "Upstream service temporarily unavailable";

let dir, mod;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/stream-errors-"));
  mod = await import(pathToFileURL(await bundle("test/stream-errors-entry.ts", dir)).href);
});
test.after(() => rm(dir, { recursive: true, force: true }));

const frame = (type, message = "m") => ({ type: "error", error: { type, message } });

test("every error type gets the status and reason of the same error as an HTTP answer", () => {
  const cases = {
    billing_error: [402, "INSUFFICIENT_BALANCE", BALANCE],
    rate_limit_error: [429, "RATE_LIMITED", "m"], rate_limit_exceeded: [429, "RATE_LIMITED", "m"],
    not_found_error: [404, "MODEL_UNAVAILABLE"], model_not_found: [404, "MODEL_UNAVAILABLE"],
    overloaded_error: [503, "UPSTREAM_ERROR", "m"], billing_service_error: [503, "UPSTREAM_ERROR", "m"],
    upstream_error: [502, "UPSTREAM_ERROR", "m"], api_error: [502, "UPSTREAM_ERROR", "m"],
    authentication_error: [502, "UPSTREAM_ERROR", "m"], constructor: [502, "UPSTREAM_ERROR", "m"]
  };
  for (const [type, [status, reason, message]] of Object.entries(cases)) {
    const e = mod.streamFrameError(frame(type));
    assert.deepEqual([e.status, e.reason], [status, reason], type);
    if (message) assert.equal(e.message, message, type);
  }
  mod.maskKey("sk-known-key-0000001");
  assert.equal(mod.streamFrameError(frame("api_error", "no access for sk-known-key-0000001")).message.includes("known"), false);
  for (const odd of [{ type: "error" }, { type: "error", error: "x" }, null]) assert.equal(mod.streamFrameError(odd).reason, "UPSTREAM_ERROR");
});

async function rewrite(text, size = Infinity) {
  const bytes = Buffer.from(text), seen = [], out = [];
  const source = new ReadableStream({ start(c) { for (let i = 0; i < bytes.length; i += Math.min(size, bytes.length)) c.enqueue(new Uint8Array(bytes.subarray(i, i + size))); c.close(); } });
  for await (const chunk of source.pipeThrough(mod.errorFrameRewriter((e) => seen.push(e.reason)))) out.push(chunk);
  return { text: Buffer.concat(out).toString(), seen };
}

test("the rewriter changes error frames only, however the bytes are cut", async () => {
  const quoted = `event: content_block_delta\ndata: ${JSON.stringify({ type: "content_block_delta", index: 0, delta: { type: "text_delta", text: '{"type":"error"} 长文' } })}\n\n`;
  const good = `data: {"type": "ping"}\n\n: comment\n\n${quoted}event: message_stop\ndata: {"type":"message_stop"}\n\ndata: not json "error"\n\ndata: unfinished`;
  const bad = `data: ${JSON.stringify(frame("billing_error", "insufficient balance"))}`;
  for (const nl of ["\n", "\r\n"]) for (const size of [1, 7, Infinity]) {
    const text = good.replaceAll("\n", nl);
    assert.deepEqual(await rewrite(text, size), { text, seen: [] }, "a good stream passes byte for byte");
    for (const form of [`${bad}\n\n`, `event: error\n${bad}\n\n`, bad]) {
      const r = await rewrite(`data: {"type": "ping"}\n\n${form}`.replaceAll("\n", nl), size);
      assert.deepEqual(r.seen, ["INSUFFICIENT_BALANCE"]);
      const { error } = JSON.parse(r.text.trim().split("data: ").at(-1));
      assert.deepEqual([error.type, error.message, error.statusCode, error.isRetryable], ["billing_error", "insufficient balance", 402, false]);
      assert.equal(mod.extractStudioServiceError({ statusCode: error.statusCode, responseBody: JSON.stringify(error.data) }).reason, "INSUFFICIENT_BALANCE");
    }
  }
  const long = `data: {"x":"${"y".repeat(1_500_000)}"}\n\n`;
  const r = await rewrite(`${long}${bad}\n\n`, 65_536);
  assert.equal(r.text.startsWith(long), true, "a very long frame passes");
  assert.deepEqual(r.seen, ["INSUFFICIENT_BALANCE"], "and the frame after it is read again");
});

test("quick chat, copilot and script tasks against the gateway's in-stream errors", { timeout: 180_000 }, async (t) => {
  const defer = cleanups(t);
  const gateway = await startMockGateway({ reply: "The beginning of an answer" });
  defer(() => gateway.close());
  const dataDir = path.join(dir, "data");
  await mkdir(dataDir);
  const file = path.join(dir, "backend.mjs");
  await buildBackend(file);
  const start = () => startBackend({ file, dataDir, site: gateway.base, secretKey: "ab".repeat(32) });
  let run = await start();
  defer(() => run.stop());
  assert.deepEqual(await run.api("POST", "/integration/connect", { key: KEY }), { ok: true });
  const db = new Database(path.join(dataDir, "studio.sqlite3"));
  defer(() => db.close());
  const said = [];
  /** The model requests that `work` caused under `mode`. */
  const asked = async (mode, work) => {
    gateway.mode.messages = mode;
    const before = gateway.requests.length;
    const result = await work();
    gateway.mode.messages = "ok";
    return { result, requests: gateway.requests.slice(before).filter((r) => r.path === "/v1/messages").length };
  };

  const chat = async (signal) => {
    const session = await run.api("POST", "/quick/sessions", { title: "t" });
    const res = await run.fetch(`/quick/sessions/${session.id}/chat`, { method: "POST", signal, headers: { Accept: "text/event-stream" }, body: JSON.stringify({ text: "hello" }) });
    const sse = await res.text().catch(() => "");
    said.push(sse);
    const row = () => db.prepare("SELECT status, content, error FROM quick_messages WHERE session_id = ? AND role = 'assistant'").get(session.id);
    return { events: [...sse.matchAll(/^event: ?(\w+)/gm)].map((m) => m[1]), sse, row };
  };
  await t.test("quick chat: a good answer is done", async () => {
    const { result, requests } = await asked("ok", chat);
    assert.deepEqual([result.row(), result.events.at(-1), requests], [{ status: "done", content: "The beginning of an answer", error: null }, "done", 1]);
  });
  for (const [mode, content, reason, error] of [
    ["stream-ping-billing_error", "", "INSUFFICIENT_BALANCE", BALANCE],
    ["stream-ping-upstream_error", "", "UPSTREAM_ERROR", UPSTREAM],
    ["stream-text-upstream_error", "The beginning of an answer", "UPSTREAM_ERROR", UPSTREAM],
    ["stream-block-billing_error", "The beginning of an answer", "INSUFFICIENT_BALANCE", BALANCE],
    ["stream-cut", "The beginning of an answer", "UPSTREAM_ERROR", "流式输出中断"]
  ]) await t.test(`quick chat: ${mode} fails with the reason, keeps the text, asks once`, async () => {
    const { result, requests } = await asked(mode, chat);
    assert.deepEqual(result.row(), { status: "failed", content, error });
    assert.equal(result.events.includes("done"), false);
    const sent = JSON.parse(/event: ?error\ndata: ?(.*)/.exec(result.sse)[1]);
    assert.deepEqual([sent.reason, sent.message, requests], [reason, error, 1]);
  });
  await t.test("quick chat: what the user stopped is kept as before", async () => {
    const stop = new AbortController();
    const session = await run.api("POST", "/quick/sessions", { title: "t" });
    const row = () => db.prepare("SELECT status, content FROM quick_messages WHERE session_id = ? AND role = 'assistant'").get(session.id);
    gateway.mode.messages = "stream-hang";
    const res = await run.fetch(`/quick/sessions/${session.id}/chat`, { method: "POST", signal: stop.signal, headers: { Accept: "text/event-stream" }, body: JSON.stringify({ text: "hello" }) });
    const reader = res.body.getReader();
    for (let text = ""; !text.includes("answer"); ) text += Buffer.from((await reader.read()).value).toString().replace(/event: delta\ndata: |\n\n/g, "");
    stop.abort();
    gateway.mode.messages = "ok";
    await waitFor("the stopped reply is stored", () => row().status !== "streaming");
    assert.deepEqual(row(), { status: "done", content: "The beginning of an answer" });
  });

  const drama = db.prepare("INSERT INTO dramas (title, status, created_at, updated_at) VALUES ('t', 'draft', 'x', 'x')").run().lastInsertRowid;
  const turn = async () => {
    const { thread } = await run.api("POST", "/assistant/threads", { project_id: Number(drama), stage_key: "plan", fresh: true });
    // The gateway answers once the test listens: the reason is only in the event that ends the turn.
    const answer = gateway.hold("/v1/messages");
    await run.api("POST", `/assistant/threads/${thread.id}/chat`, { text: "hello" });
    const row = () => db.prepare("SELECT status, content, error FROM assistant_messages WHERE thread_id = ? AND role = 'assistant' ORDER BY id DESC").get(thread.id);
    const events = (await run.fetch(`/assistant/threads/${thread.id}/live`)).body.pipeThrough(new TextDecoderStream()).getReader();
    let live = (await events.read()).value;
    answer();
    for (let part; !(part = await events.read()).done; ) live += part.value;
    said.push(live);
    await waitFor("the turn ends", () => row() && row().status !== "streaming");
    return { row: row(), live };
  };
  for (const [mode, content, reason, error] of [
    ["stream-ping-billing_error", "", "INSUFFICIENT_BALANCE", BALANCE],
    ["stream-text-upstream_error", "The beginning of an answer", "UPSTREAM_ERROR", UPSTREAM]
  ]) await t.test(`copilot: ${mode} has its own reason, asks once`, async () => {
    const { result, requests } = await asked(mode, turn);
    assert.deepEqual([result.row, requests], [{ status: "failed", content, error }, 1]);
    assert.match(result.live, new RegExp(`"reason":"${reason}"`));
  });

  let n = 0;
  const job = async () => {
    const episode = db.prepare("INSERT INTO episodes (drama_id, episode_number, title, content, status, created_at, updated_at) VALUES (?, ?, 'e', '合成的一段故事。', 'draft', 'x', 'x')").run(drama, ++n).lastInsertRowid;
    const { id } = await run.api("POST", `/dramas/${drama}/text-jobs`, { type: "rewrite", episode_ids: [Number(episode)] });
    const live = await (await run.fetch(`/text-jobs/${id}/live`)).text();
    said.push(live);
    return waitFor("the job ends", () => db.prepare("SELECT status, attempts, error FROM text_job_items WHERE job_id = ? AND status IN ('failed', 'done', 'skipped')").get(id), 60_000);
  };
  for (const when of ["ping", "text"])
    for (const [type, message] of Object.entries({ billing_error: "insufficient balance", upstream_error: UPSTREAM, rate_limit_error: "mock rate_limit_error", overloaded_error: "mock overloaded_error", api_error: "mock api_error", not_found_error: "mock not_found_error" }))
      await t.test(`script task: ${type} after ${when} asks once and stores the reason`, async () => {
        const { result, requests } = await asked(`stream-${when}-${type}`, job);
        assert.deepEqual([result, requests], [{ status: "failed", attempts: 1, error: message }, 1]);
      });

  await t.test("quick chat: a reply the app's end interrupted is failed after the start, with or without text", async () => {
    const session = db.prepare("INSERT INTO quick_sessions (title, kind, created_at, updated_at) VALUES ('t', 'chat', 'x', 'x')").run().lastInsertRowid;
    for (const content of ["half a reply", ""]) db.prepare("INSERT INTO quick_messages (session_id, role, kind, content, status, created_at, updated_at) VALUES (?, 'assistant', 'text', ?, 'streaming', 'x', 'x')").run(session, content);
    await run.stop();
    run = await start();
    const rows = () => db.prepare("SELECT content, status, error FROM quick_messages WHERE session_id = ? ORDER BY id").all(session);
    await waitFor("the start looks at them", () => rows().every((r) => r.status !== "streaming"));
    assert.deepEqual(rows(), ["half a reply", ""].map((content) => ({ content, status: "failed", error: "服务重启，流式输出中断" })));
  });

  await t.test("a key repeated in the error is nowhere in answers, output or files", async () => {
    for (const work of [chat, turn, job]) for (const when of ["ping", "text"]) await asked(`stream-${when}-upstream_error+key`, work);
    said.push(await (await run.fetch(`/dramas/${drama}/text-jobs`)).text());
    await run.stop();
    assert.equal(said.join("").includes(UPSTREAM), true, "the errors were shown");
    assert.equal(containsKey(Buffer.from(said.join("\n")), KEY), false, "answers to the UI");
    assert.equal(containsKey(Buffer.from(run.output), KEY), false, "output");
    assert.deepEqual((await searchKey(dataDir, KEY)).hits, [], "files");
  });
});
