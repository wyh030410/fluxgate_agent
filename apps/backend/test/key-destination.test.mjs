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

/** Every way the app sends a model request with the key. */
const senders = {
  "quick chat": async (m) => {
    const config = await m.getTextConfig();
    const res = await m.fetchWithReasoningFallback({ isPlatform: true, provider: "anthropic", endpoint: `${config.baseUrl}/v1/messages`, headers: { "x-api-key": config.apiKey, "content-type": "application/json" }, body: { model: config.model, messages: [] }, plan: {}, apiKey: config.apiKey });
    await res.text();
  },
  "quick chat, second try without reasoning": async (m, gateway) => {
    const config = await m.getTextConfig();
    gateway.mode.messages = "400-thinking-then-" + gateway.mode.messages;
    const res = await m.fetchWithReasoningFallback({ isPlatform: true, provider: "anthropic", endpoint: `${config.baseUrl}/v1/messages`, headers: { "x-api-key": config.apiKey, "content-type": "application/json" }, body: { model: config.model, messages: [], thinking: { type: "enabled" } }, plan: { injectedReasoning: true }, configKey: "k", model: config.model, baseMaxTokens: 100, baseTemperature: null, apiKey: config.apiKey });
    await res.text();
  },
  "copilot": async (m) => {
    const channel = m.resolveChannel(null);
    await m.callUpstream(channel, { headers: { "content-type": "application/json" }, body: { model: channel.model, stream: true, messages: [{ role: "user", content: "x" }] }, effort: "off" }, new AbortController().signal);
  },
  "agents and pipeline": async (m) => {
    const config = await m.getTextConfig();
    await m.createTextModel(config, config.model).doGenerate({ prompt: [{ role: "user", content: [{ type: "text", text: "x" }] }] });
  },
  "workbench status judge": async (m) => {
    let failure = null;
    const judge = m.createMessagesStatusJudge({ log: (line) => { failure = line; } });
    await judge({ auth: { baseUrl: m.AUTH_ENDPOINTS.fluxgate, credential: { kind: "bearer", token: m.currentKey() } }, userText: "x", finalText: "y" });
    if (failure) throw new Error(failure);
  }
};

test("a redirect of the gateway is refused; the key does not reach the other origin", { timeout: 120_000 }, async (t) => {
  const gateway = await startMockGateway();
  t.after(() => gateway.close());
  const other = await otherOrigin(t);
  const { m } = await loadIntegration(t, gateway, { entry: "test/key-requests-entry.ts", full: true });
  assert.deepEqual(await m.connectWithKey(MOCK_KEYS.A), { ok: true });
  for (const [name, send] of Object.entries(senders)) {
    gateway.mode.messages = "ok";
    const before = gateway.requests.length;
    await send(m, gateway);
    assert.ok(gateway.requests.length > before, `${name}: works without a redirect`);
    // Copilot and the agents retry with pauses of seconds; one status is enough for them.
    for (const status of name.startsWith("quick chat") ? [307, 308, 302] : [307]) {
      gateway.mode.messages = `${status} ${other.origin}/v1/messages`;
      const sent = gateway.requests.length;
      await assert.rejects(send(m, gateway), undefined, `${name}: ${status} fails`);
      assert.ok(gateway.requests.length > sent, `${name}: the gateway was asked`);
    }
  }
  assert.deepEqual(other.seen, []);
});

test("an address of another site in the database is not used: requests with the key go to the current site", { timeout: 120_000 }, async (t) => {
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
  for (const [name, send] of Object.entries(senders)) {
    gateway.mode.messages = "ok";
    const before = gateway.requests.filter((r) => r.path === "/v1/messages" && r.user === "A").length;
    await send(again, gateway);
    assert.ok(gateway.requests.filter((r) => r.path === "/v1/messages" && r.user === "A").length > before, `${name}: sent to the current site`);
  }
  assert.equal((await again.getConfigById(rows[0].id)).baseUrl, gateway.base);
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
