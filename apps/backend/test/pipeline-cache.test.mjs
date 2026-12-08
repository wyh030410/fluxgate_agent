import test from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const generated = path.resolve("test/.generated/pipeline-cache");
const entry = path.join(generated, "entry.ts");
const output = path.join(generated, "pipeline-cache.mjs");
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
    `export { applyAnthropicCacheControl, buildTextFetch } from "${src}/agents/index";`,
    `export { extractAgentRunUsage } from "${src}/agents/run-usage";`,
    `export { countCacheControl } from "${src}/integration/platform-session";`
  ].join("\n"));
  await build({ entryPoints: [entry], bundle: true, platform: "node", format: "esm", outfile: output, target: "node22", external: ["better-sqlite3", "sharp", "@img/*", "electron", "dotenv"], banner: { js: banner }, logLevel: "silent" });
  loaded = await import(`${pathToFileURL(output).href}?${Date.now()}`);
  return loaded;
}

test.after(async () => rm(generated, { recursive: true, force: true }));

// Shape @ai-sdk/anthropic sends for a multi-step tool run (step 2: after one tool call).
function aiSdkBody() {
  return {
    model: "claude-sonnet-5-5",
    max_tokens: 4096,
    system: [{ type: "text", text: "You are the storyboard agent." }],
    tools: [
      { name: "read_episode_script", description: "read", input_schema: { type: "object" } },
      { name: "save_storyboards", description: "save", input_schema: { type: "object" } }
    ],
    messages: [
      { role: "user", content: [{ type: "text", text: "# Shared drama context" }, { type: "text", text: "# Episode 3" }] },
      { role: "assistant", content: [{ type: "tool_use", id: "t1", name: "read_episode_script", input: {} }] },
      { role: "user", content: [{ type: "tool_result", tool_use_id: "t1", content: "script text" }] }
    ],
    stream: true
  };
}

test("pipeline fetch sends system, last-tool, shared-context and moving last-message breakpoints", async () => {
  const { buildTextFetch, countCacheControl } = await load();
  const sent = [];
  const fakeFetch = async (_url, init) => {
    sent.push(JSON.parse(init.body));
    return new Response("{}", { status: 200, headers: { "content-type": "application/json" } });
  };
  const doFetch = buildTextFetch("anthropic", "https://gateway.invalid/v1", null, fakeFetch, { effort: "off", model: "claude-sonnet-5-5", configId: 1, meta: {} });
  await doFetch("https://gateway.invalid/v1/messages", { method: "POST", headers: {}, body: JSON.stringify(aiSdkBody()) });
  const body = sent[0];
  const eph = { type: "ephemeral" };
  assert.deepEqual(body.system.at(-1).cache_control, eph, "system breakpoint");
  assert.deepEqual(body.tools.at(-1).cache_control, eph, "last tool breakpoint");
  assert.equal(body.tools[0].cache_control, undefined);
  assert.deepEqual(body.messages[0].content[0].cache_control, eph, "shared-context breakpoint");
  assert.equal(body.messages[0].content[1].cache_control, undefined, "volatile episode text is after the breakpoint, unmarked");
  assert.deepEqual(body.messages.at(-1).content.at(-1).cache_control, eph, "moving breakpoint on the latest message");
  assert.equal(countCacheControl(body), 4, "never more than 4 breakpoints");
});

test("existing breakpoints count against the 4-breakpoint limit", async () => {
  const { applyAnthropicCacheControl, countCacheControl } = await load();
  const body = aiSdkBody();
  body.messages[1].content[0].cache_control = { type: "ephemeral" };
  body.messages[2].content[0].cache_control = { type: "ephemeral" };
  applyAnthropicCacheControl(body);
  assert.equal(countCacheControl(body), 4);
  assert.ok(body.system[0].cache_control && body.tools[1].cache_control, "highest-priority breakpoints are placed first");
  assert.equal(body.messages[0].content[0].cache_control, undefined, "no budget left for the shared-context breakpoint");
  const single = { system: "s", messages: [{ role: "user", content: "hello" }] };
  applyAnthropicCacheControl(single);
  assert.deepEqual(single.messages[0].content, [{ type: "text", text: "hello", cache_control: { type: "ephemeral" } }]);
  assert.equal(countCacheControl(single), 2);
});

test("run usage is read from Mastra/ai-sdk results", async () => {
  const { extractAgentRunUsage } = await load();
  assert.deepEqual(extractAgentRunUsage({
    totalUsage: { inputTokens: 1500, outputTokens: 80, inputTokenDetails: { noCacheTokens: 100, cacheReadTokens: 1200, cacheWriteTokens: 200 } },
    steps: [{}, {}]
  }), { input_tokens: 100, cache_read_input_tokens: 1200, cache_creation_input_tokens: 200, output_tokens: 80, steps: 2 });
  assert.deepEqual(extractAgentRunUsage({
    totalUsage: { inputTokens: 1500, outputTokens: 80, cachedInputTokens: 1000 },
    steps: [{ providerMetadata: { anthropic: { cacheCreationInputTokens: 300 } } }, { providerMetadata: { anthropic: { cacheCreationInputTokens: 100 } } }]
  }), { input_tokens: 100, cache_read_input_tokens: 1000, cache_creation_input_tokens: 400, output_tokens: 80, steps: 2 });
  assert.equal(extractAgentRunUsage({ text: "no usage" }), null);
});
