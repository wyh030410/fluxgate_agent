// Errors that arrive after HTTP 200, inside the stream (frames as captured by QA: no event name). They get
// the status and reason of the same error as an HTTP answer.
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { bundle } from "./helpers/integration.mjs";

const BALANCE = "当前账户可用余额不足，请充值后再试。";
const UPSTREAM = "Upstream service temporarily unavailable";

let dir, mod;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/stream-errors-"));
  mod = await import(pathToFileURL(await bundle("test/stream-errors-entry.ts", dir)).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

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
