import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/copilot-context");
const output = path.join(generated, "context-window.mjs");

async function helper() {
  await mkdir(generated, { recursive: true });
  await build({ entryPoints: ["src/services/copilot/context-window.ts"], bundle: true, platform: "node", format: "esm", outfile: output, target: "node20" });
  return import(`${pathToFileURL(output).href}?${Date.now()}`);
}

test.after(async () => rm(generated, { recursive: true, force: true }));

test("context window defaults to 200k and uses 1M only when the id says so", async () => {
  const { contextWindowFor } = await helper();
  assert.equal(contextWindowFor("claude-sonnet-5-5"), 200000);
  assert.equal(contextWindowFor("claude-opus-5-5"), 200000);
  assert.equal(contextWindowFor(""), 200000);
  assert.equal(contextWindowFor(null), 200000);
  assert.equal(contextWindowFor("claude-sonnet-5-5[1m]"), 1000000);
  assert.equal(contextWindowFor("claude-sonnet-5-5-1m"), 1000000);
  assert.equal(contextWindowFor("claude-1mini"), 200000, "a 1m substring inside a word does not count");
});

test("context usage = input + cache read + cache write of the latest response", async () => {
  const { contextUsageFrom } = await helper();
  assert.deepEqual(contextUsageFrom({ input_tokens: 1000, cache_read_input_tokens: 40000, cache_creation_input_tokens: 9000, output_tokens: 500 }, "claude-sonnet-5-5"), {
    used_tokens: 50000,
    context_window: 200000,
    percent: 25,
    input_tokens: 1000,
    cache_read_tokens: 40000,
    cache_creation_tokens: 9000,
    output_tokens: 500
  });
  assert.equal(contextUsageFrom({ input_tokens: 0 }, "claude-sonnet-5-5"), null);
  assert.equal(contextUsageFrom(null, "claude-sonnet-5-5"), null);
  assert.equal(contextUsageFrom({ input_tokens: 333 }, "claude-x[1m]").percent, 0);
});
