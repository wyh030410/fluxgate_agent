// WebSearch behind a gateway that cannot do it: one clear answer instead of retries without end, a wrong cause or an
// empty result that looks like a search. Against the mock gateway; the real engine is in the UI scenario "ws".
import test from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { MOCK_KEYS, startMockGateway } from "../../../tools/mock-gateway/server.mjs";
import { bundle } from "./helpers/integration.mjs";

let mod, dir;
test.before(async () => {
  await mkdir("test/.generated", { recursive: true });
  dir = await mkdtemp(path.resolve("test/.generated/web-search-"));
  mod = await import(pathToFileURL(await bundle("test/web-search-entry.ts", dir)).href);
});
test.after(() => rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 }));

const SEARCH = { model: "claude-sonnet-4-5", max_tokens: 100, stream: true, messages: [{ role: "user", content: "Perform a web search for the query: x" }], tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 8 }], tool_choice: { type: "tool", name: "web_search" } };
async function setup(t, search) {
  const gateway = await startMockGateway({ mode: { search } }), logs = [];
  const proxy = mod.createKeyProxy({ packaged: false, modes: ["fluxgate"], log: (l) => logs.push(l), onKeyRefused: async () => false, resolveCredential: async () => ({ baseUrl: gateway.base, credential: { kind: "bearer", token: MOCK_KEYS.A } }) });
  t.after(async () => { await proxy.close(); await gateway.close(); });
  const { lease, token } = await proxy.issue({ sessionId: "11111111-1111-4111-8111-111111111111", accountId: `fluxgate:${"a".repeat(32)}`, mode: "fluxgate" });
  const post = async (body) => {
    const r = await fetch(`${lease.baseUrl}/v1/messages`, { method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" }, body: JSON.stringify(body) });
    return { status: r.status, retry: r.headers.get("x-should-retry"), text: await r.text() };
  };
  return { gateway, logs, post };
}

for (const how of ["400", "404", "501", "ignored", "error-frame"]) test(`a gateway without web search (${how}): one final answer that says so`, async (t) => {
  const s = await setup(t, how), retries = how === "501" ? 2 : 0;
  for (let i = 0; i < retries; i++) assert.equal((await s.post(SEARCH)).status, 501);
  const r = await s.post(SEARCH), { error } = JSON.parse(r.text);
  assert.deepEqual([r.status, r.retry, error.type], [400, "false", "invalid_request_error"]);
  assert.match(error.message, /^The gateway did not run the web search \(.+\)\. Do not call WebSearch again/);
  assert.doesNotMatch(r.text + s.logs.join("\n"), /sk-mock/, "the key is not in it");
  assert.match(s.logs.join("\n"), /web search (refused|ignored)/);
});

test("a short outage is retried, a longer one ends after the third answer; a search that works clears it", async (t) => {
  const s = await setup(t, "503");
  assert.deepEqual([(await s.post(SEARCH)).status, (await s.post(SEARCH)).status, (await s.post(SEARCH)).status], [503, 503, 400]);
  assert.equal((await s.post(SEARCH)).status, 400, "the engine's second try, without streaming");
  s.gateway.mode.search = "ok";
  assert.equal((await s.post(SEARCH)).status, 200);
  s.gateway.mode.search = "503";
  assert.deepEqual([(await s.post(SEARCH)).status, (await s.post(SEARCH)).status, (await s.post(SEARCH)).status], [503, 503, 400]);
});

test("a search that works, a rate limit, a refused key and every other request are passed on as they are", async (t) => {
  const s = await setup(t, "ok");
  const r = await s.post(SEARCH);
  assert.equal(r.status, 200);
  assert.match(r.text, /^event: message_start[\s\S]+web_search_tool_result[\s\S]+result\.example[\s\S]+event: message_stop/);
  s.gateway.mode.search = "429";
  assert.equal((await s.post(SEARCH)).status, 429);
  s.gateway.mode.search = "400";
  const plain = { ...SEARCH, tools: [{ name: "Read", input_schema: {} }], tool_choice: undefined };
  assert.equal((await s.post(plain)).status, 200);
  assert.equal((await s.post({ ...plain, messages: [{ role: "user", content: "web_search_20250305 ".repeat(9000) }] })).status, 200, "a long request");
  s.gateway.keys.get(MOCK_KEYS.A).code = "INSUFFICIENT_BALANCE";
  assert.match((await s.post(SEARCH)).text, /INSUFFICIENT_BALANCE/);
  s.gateway.keys.get(MOCK_KEYS.A).code = "INVALID_API_KEY";
  assert.deepEqual([(await s.post(SEARCH)).status], [401]);
});

test("the user is told once a turn; a search that worked or that the user denied says nothing", () => {
  const map = (calls) => {
    const mapper = new mod.SdkEventMapper({ authMode: "fluxgate" }), out = [];
    for (const [i, [name, isError, text, result]] of calls.entries()) {
      out.push(...mapper.map({ type: "assistant", uuid: `00000000-0000-4000-8000-00000000000${i}`, message: { id: `m${i}`, role: "assistant", content: [{ type: "tool_use", id: `t${i}`, name, input: {} }] }, parent_tool_use_id: null }));
      out.push(...mapper.map({ type: "user", message: { role: "user", content: [{ type: "tool_result", tool_use_id: `t${i}`, is_error: isError, content: text }] }, parent_tool_use_id: null, tool_use_result: result }));
    }
    return out.filter((e) => e.kind === "notification").map((e) => e.payload.key);
  };
  const refused = ["WebSearch", true, "API Error: 400 The gateway did not run the web search (HTTP 400: x)."];
  assert.deepEqual(map([refused, refused]), ["web_search_unavailable"]);
  assert.deepEqual(map([["WebSearch", false, "I cannot search", { searchCount: 0, results: ["I cannot search"] }]]), ["web_search_unavailable"]);
  assert.deepEqual(map([["WebSearch", false, "Web search error: unavailable", { searchCount: 1, results: [] }]]), ["web_search_unavailable"]);
  assert.deepEqual(map([["WebSearch", false, "Links: []", { searchCount: 1, results: [{}] }], ["WebSearch", true, "The user doesn't want to proceed with this tool use."], ["Bash", true, "API Error: 400 The gateway did not run the web search"]]), []);
});
