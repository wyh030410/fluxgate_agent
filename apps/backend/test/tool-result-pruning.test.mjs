import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/tool-result-pruning");
const output = path.join(generated, "tool-result-pruning.mjs");

async function helper() {
  await mkdir(generated, { recursive: true });
  await build({ entryPoints: ["src/services/copilot/tool-result-pruning.ts"], bundle: true, platform: "node", format: "esm", outfile: output, target: "node20" });
  return import(`${pathToFileURL(output).href}?${Date.now()}`);
}

test.after(async () => rm(generated, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

test("prunes historical oversized tool results without changing fresh results or other blocks", async () => {
  const { TOOL_RESULT_HISTORY_LIMIT, TOOL_RESULT_HISTORY_PREFIX, pruneToolResults } = await helper();
  const historical = "a".repeat(TOOL_RESULT_HISTORY_LIMIT + 25);
  const fresh = "b".repeat(TOOL_RESULT_HISTORY_LIMIT + 25);
  const thinking = { type: "thinking", thinking: "private", signature: "signed" };
  const messages = [
    { role: "assistant", content: [{ type: "tool_use", id: "old-call", name: "read", input: {} }, thinking] },
    { role: "user", content: [{ type: "tool_result", tool_use_id: "old-call", content: historical, is_error: true }] },
    { role: "assistant", content: [{ type: "tool_use", id: "new-call", name: "read", input: {} }] },
    { role: "user", content: [{ type: "tool_result", tool_use_id: "new-call", content: fresh, is_error: false }] }
  ];
  const request = pruneToolResults(messages);
  const oldResult = request[1].content[0];
  assert.equal(oldResult.tool_use_id, "old-call");
  assert.equal(oldResult.is_error, true);
  assert.equal(oldResult.content, `${historical.slice(0, TOOL_RESULT_HISTORY_PREFIX)}\n[trimmed 4525 chars; call the tool again if you need the full output]`);
  assert.equal(request[0].content[1], thinking, "thinking blocks and signatures are retained");
  assert.equal(request[3].content[0].content, fresh, "the most recent user tool result is fresh");
  assert.equal(messages[1].content[0].content, historical, "stored/request source data is never mutated");
});

test("can prune every message when preparing stored history", async () => {
  const { TOOL_RESULT_HISTORY_LIMIT, pruneToolResults } = await helper();
  const oversized = "x".repeat(TOOL_RESULT_HISTORY_LIMIT + 1);
  const [message] = pruneToolResults([{ role: "user", content: [{ type: "tool_result", tool_use_id: "old", content: oversized }] }], false);
  assert.notEqual(message.content[0].content, oversized);
});
