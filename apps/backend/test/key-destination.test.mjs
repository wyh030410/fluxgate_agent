// Where the user's key may go: only to the configured site. Not to the target of a redirect, and not to an
// address left in the database by another site.
import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { MOCK_KEYS, startMockGateway } from "../../../tools/mock-gateway/server.mjs";
import { loadIntegration } from "./helpers/integration.mjs";

/** Another origin that records what arrives. */
async function otherOrigin(t) {
  const seen = [];
  const server = createServer((req, res) => { seen.push({ url: req.url, headers: req.headers }); res.end("{}"); });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  t.after(() => { server.closeAllConnections(); return new Promise((r) => server.close(r)); });
  return { origin: `http://127.0.0.1:${server.address().port}`, seen };
}

/** The older features that sent a model request with the key themselves (services/engine-only.ts). */
const senders = {
  "quick chat": async (m) => {
    const config = await m.getTextConfig();
    await m.fetchWithReasoningFallback({ isPlatform: true, provider: "anthropic", endpoint: `${config.baseUrl}/v1/messages`, headers: { "x-api-key": config.apiKey, "content-type": "application/json" }, body: { model: config.model, messages: [] }, plan: {}, apiKey: config.apiKey });
  },
  "copilot": async (m) => {
    const channel = m.resolveChannel(null);
    await m.callUpstream(channel, { headers: { "content-type": "application/json" }, body: { model: channel.model, stream: true, messages: [{ role: "user", content: "x" }] }, effort: "off" }, new AbortController().signal);
  },
  "agents and pipeline": async (m) => {
    const config = await m.getTextConfig();
    await m.createTextModel(config, config.model).doGenerate({ prompt: [{ role: "user", content: [{ type: "text", text: "x" }] }] });
  }
};

test("only Claude Code asks a model: the older senders are refused before any request", { timeout: 120_000 }, async (t) => {
  const gateway = await startMockGateway();
  t.after(() => gateway.close());
  const { m } = await loadIntegration(t, gateway, { entry: "test/key-requests-entry.ts", full: true });
  assert.deepEqual(await m.connectWithKey(MOCK_KEYS.A), { ok: true });
  const before = gateway.requests.length;
  for (const [name, send] of Object.entries(senders)) await assert.rejects(send(m), (e) => /这个功能已下线/.test(String(e?.message)), name);
  assert.equal(gateway.requests.length, before, "the gateway was not asked");
});

test("an address of another site in the database is not used: the key belongs to the current site", { timeout: 120_000 }, async (t) => {
  const gateway = await startMockGateway();
  t.after(() => gateway.close());
  const old = await otherOrigin(t);
  const { m, restart } = await loadIntegration(t, gateway, { entry: "test/key-requests-entry.ts", full: true });
  assert.deepEqual(await m.connectWithKey(MOCK_KEYS.A), { ok: true });
  m.db.update(m.schema_exports.aiServiceConfigs).set({ baseUrl: old.origin }).run();

  // As in the security review: the app starts while the model list cannot be read, so the rows stay as they are.
  gateway.mode.models = "502";
  const again = await restart();
  await again.resumeAccount();
  await again.refreshModels();
  const rows = again.db.select().from(again.schema_exports.aiServiceConfigs).all();
  assert.equal(rows.every((r) => r.baseUrl === old.origin), true, "the stored address is still the old one");
  assert.equal((await again.getConfigById(rows[0].id)).baseUrl, gateway.base);
  assert.equal((await again.getTextConfig()).baseUrl, gateway.base);
  assert.deepEqual(old.seen, [], "nothing went to the stored address");
});

test("every fetch of the backend says what to do with a redirect, or is listed here as sending no key", async () => {
  const NO_KEY = ["services/server-update.ts", "services/video-download.ts", "utils/storage.ts", "workbench/ssh/engine-install.ts", "workbench/ssh/node-install.ts"];
  const src = path.resolve("src");
  const missing = new Set();
  for (const e of await readdir(src, { recursive: true, withFileTypes: true })) {
    if (!e.isFile() || !e.name.endsWith(".ts")) continue;
    const file = path.join(e.parentPath, e.name);
    const text = await readFile(file, "utf8");
    for (const call of text.matchAll(/(?<![\w$])(?:(?:globalThis|this)\.)?(?:fetch|doFetch|fetchImpl|fetchImpl2)\(|(?:fetch(?:Impl)? \?\? fetch|baseFetch \|\| globalThis\.fetch)\)\(/g)) {
      let depth = 1, i = call.index + call[0].length;
      for (; i < text.length && depth; i++) depth += text[i] === "(" ? 1 : text[i] === ")" ? -1 : 0;
      if (!/redirect: "(error|manual)"/.test(text.slice(call.index, i))) missing.add(path.relative(src, file).split(path.sep).join("/"));
    }
  }
  assert.deepEqual([...missing].sort(), NO_KEY.sort());
});
