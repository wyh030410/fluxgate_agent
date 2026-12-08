import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/anthropic-sampling");
const entry = path.join(generated, "entry.ts");
const output = path.join(generated, "anthropic-sampling.mjs");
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
    `export { buildTextFetch } from "${src}/agents/index";`,
    `export { fetchWithReasoningFallback } from "${src}/services/quick";`
  ].join("\n"));
  await build({ entryPoints: [entry], bundle: true, platform: "node", format: "esm", outfile: output, target: "node22", external: ["better-sqlite3", "sharp", "@img/*", "electron", "dotenv"], banner: { js: banner }, logLevel: "silent" });
  loaded = await import(`${pathToFileURL(output).href}?${Date.now()}`);
  return loaded;
}

test.after(async () => rm(generated, { recursive: true, force: true }));

test("pipeline and quick Anthropic sends remove sampling controls", async () => {
  const { buildTextFetch, fetchWithReasoningFallback } = await load();
  const pipelineBodies = [];
  const pipelineFetch = async (_url, init) => {
    pipelineBodies.push(JSON.parse(init.body));
    return new Response("{}", { status: 200 });
  };
  const pipeline = buildTextFetch("anthropic", "https://gateway.invalid/v1", 0.7, pipelineFetch, { effort: "medium", model: "claude-sonnet-4", configId: 1, meta: {} });
  await pipeline("https://gateway.invalid/v1/messages", {
    method: "POST",
    body: JSON.stringify({ model: "claude-sonnet-4", max_tokens: 4096, temperature: 0.7, top_p: 0.9, top_k: 5, messages: [{ role: "user", content: "hello" }] })
  });
  const quickBodies = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_url, init) => {
    quickBodies.push(JSON.parse(init.body));
    return new Response("{}", { status: 200 });
  };
  try {
    await fetchWithReasoningFallback({
      provider: "anthropic",
      endpoint: "https://gateway.invalid/v1/messages",
      headers: {},
      body: { model: "claude-sonnet-4", max_tokens: 4096, temperature: 0.7, top_p: 0.9, top_k: 5, thinking: { type: "enabled", budget_tokens: 1024 }, messages: [{ role: "user", content: "hello" }] },
      plan: { injectedReasoning: false },
      configKey: "test",
      model: "claude-sonnet-4",
      baseMaxTokens: 4096,
      baseTemperature: 0.7,
      signal: undefined,
      isPlatform: false
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
  for (const body of [...pipelineBodies, ...quickBodies]) {
    assert.equal(body.temperature, undefined);
    assert.equal(body.top_p, undefined);
    assert.equal(body.top_k, undefined, "top_k is absent with thinking");
  }
});
