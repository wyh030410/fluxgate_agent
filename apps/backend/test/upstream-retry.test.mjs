import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/upstream-retry");
const output = path.join(generated, "upstream-retry.mjs");

async function helper() {
  await mkdir(generated, { recursive: true });
  await build({ entryPoints: ["src/integration/upstream-retry.ts"], bundle: true, platform: "node", format: "esm", outfile: output, target: "node20" });
  return import(`${pathToFileURL(output).href}?${Date.now()}`);
}

test.after(async () => rm(generated, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

test("retries using Retry-After seconds and HTTP dates", async () => {
  const { retryUpstream } = await helper();
  const waits = [];
  let calls = 0;
  const seconds = await retryUpstream(() => Promise.resolve(++calls === 1 ? new Response("", { status: 429, headers: { "retry-after": "2" } }) : new Response("ok")), { sleep: async (ms) => waits.push(ms) });
  assert.equal(seconds.status, 200);
  assert.deepEqual(waits, [2000]);
  calls = 0;
  const now = Date.parse("2030-01-01T00:00:00Z");
  await retryUpstream(() => Promise.resolve(++calls === 1 ? new Response("", { status: 503, headers: { "retry-after": "Tue, 01 Jan 2030 00:00:03 GMT" } }) : new Response("ok")), { now: () => now, sleep: async (ms) => waits.push(ms) });
  assert.equal(waits.at(-1), 3000);
});

test("does not wait when Retry-After exceeds sixty seconds", async () => {
  const { retryUpstream } = await helper();
  let calls = 0;
  const response = await retryUpstream(() => {
    calls++;
    return Promise.resolve(new Response("busy", { status: 429, headers: { "retry-after": "61" } }));
  }, { sleep: async () => assert.fail("must not sleep") });
  assert.equal(response.status, 429);
  assert.equal(calls, 1);
});

test("stops after three retries and skips non-retryable responses", async () => {
  const { retryUpstream } = await helper();
  let calls = 0;
  const response = await retryUpstream(() => {
    calls++;
    return Promise.resolve(new Response("", { status: 503 }));
  }, { random: () => 0, sleep: async () => {} });
  assert.equal(response.status, 503);
  assert.equal(calls, 4);
  calls = 0;
  const forbidden = await retryUpstream(() => {
    calls++;
    return Promise.resolve(new Response("", { status: 409 }));
  }, { sleep: async () => assert.fail("must not sleep") });
  assert.equal(forbidden.status, 409);
  assert.equal(calls, 1);
});

test("aborting during backoff cancels the retry wait", async () => {
  const { retryUpstream } = await helper();
  const controller = new AbortController();
  let waiting;
  const result = retryUpstream(() => Promise.resolve(new Response("", { status: 503 })), {
    signal: controller.signal,
    sleep: (_ms, signal) => new Promise((_resolve, reject) => {
      waiting = true;
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    })
  });
  while (!waiting) await new Promise((resolve) => setImmediate(resolve));
  const reason = new Error("stop retrying");
  controller.abort(reason);
  await assert.rejects(result, reason);
});
