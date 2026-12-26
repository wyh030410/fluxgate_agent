#!/usr/bin/env node
// Loopback mock of the sub2api gateway (contracts/gateway-api.json) for tests, hidden UI runs
// (tools/smoke/ui) and the packaged-app QA run (tools/package-mac/qa). Synthetic keys, no secrets.
//
//   node tools/mock-gateway/server.mjs [--port 17634] [--log <file.jsonl>] [--reply <text>]
//
// Wire format of sub2api v0.2.26:
//   entry errors (key, user, billing)   {"code":"INVALID_API_KEY","message":"..."}
//   relay errors on /v1/messages        {"type":"error","error":{"type":"model_not_found","message":"..."}}
//   /api/v1/*                           {"code":0,"message":"success","data":{...}}
//
// Control, in process: gateway.mode, gateway.keys, gateway.hold(path); over HTTP: GET /__mock/mode?k=v,
// GET /__mock/key?user=A&code=API_KEY_DISABLED (empty code: works again), GET /__mock/requests.
// Mode "search" = ok (default) | ignored | error-frame | <status>: what a web search request gets.
// Mode messages "refuse <model>": that model's safety check stops every answer of a conversation, other models answer.
// Mode "marks" = "ONE|TWO": every model request is recorded with those of the words its body contains.
// Requests are recorded without bodies; the key appears as its user name or "unknown". With mode record=1 the last
// user turn is kept too: its text without the engine's reminders (`userText`) and its block types (`blocks`).
import fs from "node:fs";
import { createServer } from "node:http";

export const MOCK_KEYS = {
  A: "sk-mock-user-a-000000000000000000000000000a1",
  A2: "sk-mock-user-a-000000000000000000000000000a2", // a second key of the same person
  B: "sk-mock-user-b-000000000000000000000000000b1",
  // Recognisable, so that tests can search files and output for it (key-secrecy.test.mjs, UI scenario key-canary).
  CANARY: "sk-CANARY7f3a91c2-DO-NOT-STORE-IN-CLEAR-5b8e6d40"
};
export const MOCK_MODELS = [
  { id: "claude-sonnet-4-5", type: "model", display_name: "Claude Sonnet 4.5", created_at: "2025-09-29T00:00:00Z" },
  { id: "claude-haiku-4-5", type: "model", display_name: "Claude Haiku 4.5", created_at: "2025-10-01T00:00:00Z" }
];
/** What a full catalog looks like (mode models=many): several models of a family. */
export const MOCK_MANY_MODELS = [...[["opus-5-6", "Opus 5.6"], ["opus-5-5", "Opus 5.5"], ["fable-5-2", "Fable 5.2"], ["sonnet-5-6", "Sonnet 5.6"], ["haiku-5-5", "Haiku 5.5"]]
  .map(([id, name]) => ({ id: `claude-${id}`, type: "model", display_name: `Claude ${name}`, created_at: "2026-10-01T00:00:00Z" })), ...MOCK_MODELS];
const ENTRY_STATUS = { API_KEY_EXPIRED: 403, INSUFFICIENT_BALANCE: 403, ACCESS_DENIED: 403, API_KEY_QUOTA_EXHAUSTED: 429 };

const day = (back) => new Date(Date.now() - back * 86_400_000).toISOString().slice(0, 10);
/** GET /v1/usage of a balance key; amounts in USD. */
export const mockUsage = (balance = 12.5) => ({
  mode: "unrestricted",
  isValid: true,
  planName: "钱包余额",
  remaining: balance,
  unit: "USD",
  balance,
  usage: {
    today: { requests: 3, input_tokens: 1200, output_tokens: 340, cache_creation_tokens: 0, cache_read_tokens: 0, total_tokens: 1540, cost: 0.02, actual_cost: 0.0125 },
    total: { requests: 40, input_tokens: 50_000, output_tokens: 9000, cache_creation_tokens: 0, cache_read_tokens: 0, total_tokens: 59_000, cost: 1.4, actual_cost: 1.25 }
  },
  daily_usage: [2, 1, 0].map((back) => ({ date: day(back), requests: 3 - back, input_tokens: 1000, output_tokens: 300, total_tokens: 1300, cost: 0.02, actual_cost: 0.01 * (3 - back) })),
  model_stats: [{ model: "claude-sonnet-4-5", requests: 6, input_tokens: 3000, output_tokens: 900, total_tokens: 3900, cost: 0.1, actual_cost: 0.06 }]
});

// Error frames inside an answer with status 200, as captured by QA from the real gateway: no event name.
const STREAM_ERRORS = { billing_error: "insufficient balance", upstream_error: "Upstream service temporarily unavailable" };

export async function startMockGateway({ port = 0, logFile = null, reply = null, mode: initialMode = {}, usage = mockUsage } = {}) {
  // api / models / usage: "ok" | "502". messages: "ok" | "401-relay" | "404-model" | "slow" | "stream-…" | see below.
  let play = {};
  const mode = { api: "ok", models: "ok", usage: "ok", messages: "ok", ...initialMode };
  const keys = new Map(Object.entries(MOCK_KEYS).map(([user, key]) => [key, { user, code: "" }]));
  const requests = [];
  const held = new Map();
  let n = 0, tools = null, steps = [];

  const server = createServer(async (req, res) => {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    let body = null;
    try { body = raw ? JSON.parse(raw) : null; } catch { /* not JSON */ }
    const url = new URL(req.url, "http://gateway.invalid");
    const p = url.pathname;
    const json = (status, value, headers = {}) => {
      if (res.destroyed || res.headersSent) return;
      res.writeHead(status, { "content-type": "application/json", ...headers });
      res.end(JSON.stringify(value));
    };
    const entryError = (code, status = ENTRY_STATUS[code] ?? 401) => json(status, { code, message: `mock ${code}` });

    if (p === "/__mock/mode") { if (url.searchParams.has("messages")) tools = null; for (const [k, v] of url.searchParams) mode[k] = v; return json(200, mode); }
    if (p === "/__mock/requests") return json(200, requests);
    if (p === "/__mock/key") { keys.get(MOCK_KEYS[url.searchParams.get("user")]).code = url.searchParams.get("code") ?? ""; return json(200, {}); }

    const sent = String(req.headers["x-api-key"] || req.headers.authorization || "").replace(/^Bearer\s+/i, "");
    const key = keys.get(sent);
    const entry = { id: ++n, t: Date.now(), method: req.method, path: p, query: url.search, user: sent ? key?.user ?? "unknown" : null };
    if (p === "/v1/messages") {
      // A next-prompt suggestion request carries "[SUGGESTION MODE" in its last user turn.
      const last = [...(Array.isArray(body?.messages) ? body.messages : [])].reverse().find((m) => m.role === "user");
      const text = !last ? "" : typeof last.content === "string" ? last.content : (last.content ?? []).filter((c) => c.type === "text").map((c) => c.text).join(" ");
      // The request for a session title (workbench/auto-title.ts) is told by its system prompt.
      entry.kind = JSON.stringify(body?.system ?? "").includes("Write a title for a coding session.") ? "title" : /\[SUGGESTION MODE/i.test(text) ? "suggest" : /^web_search_/.test(body?.tools?.[0]?.type ?? "") ? "search" : body?.tools?.length ? "main" : "aux";
      entry.model = body?.model;
      if (body?.thinking) entry.thinking = body.thinking;
      if (entry.kind === "main") entry.tools = body.tools.map((t) => t.name);
      if (mode.marks) entry.marks = mode.marks.split("|").filter((m) => raw.includes(m));
      // Bodies are not kept; mode find=<text> records whether the request holds that text.
      if (mode.find) entry.found = raw.includes(JSON.stringify(mode.find).slice(1, -1));
      if (mode.record && last) {
        const content = typeof last.content === "string" ? [{ type: "text", text: last.content }] : last.content ?? [];
        const typed = content.filter((c) => c.type === "text").map((c) => c.text.replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, "").trim()).filter(Boolean).join("\n");
        entry.userText = (sent ? typed.replaceAll(sent, "[key]") : typed).slice(0, 40000);
        entry.blocks = content.map((c) => c.type);
      }
      entry.toolResult = Array.isArray(last?.content) && last.content.some((c) => c.type === "tool_result");
      // The safety check of auto mode, a request without tools.
      if (entry.kind === "aux" && JSON.stringify(body?.system ?? "").includes("You are a security monitor")) entry.kind = "classifier";
      // Only in "tools" mode, whose files and commands are the scenario's own: what the model was told last.
      if (mode.messages.startsWith("tools ") && entry.kind === "main") entry.told = JSON.stringify(last?.content ?? "").replaceAll(sent || "\0", "<key>").slice(0, 4000);
    }
    requests.push(entry);
    if (logFile) fs.appendFileSync(logFile, JSON.stringify(entry) + "\n");
    await held.get(p)?.promise;

    if (mode.api === "502") return json(502, { code: 502, message: "mock outage" });
    if (p === "/health") return json(200, { status: "ok" });
    if (p === "/api/v1/settings/public") return json(200, { code: 0, message: "success", data: { version: "0.2.26", contact_info: "微信 mock-support", custom_menu_items: [] } });
    if (!p.startsWith("/v1/")) return p.startsWith("/api/") ? json(404, { code: 404, message: "not found" }) : (res.writeHead(404, { "content-type": "text/plain" }), res.end("404 page not found"));

    if (!sent) return entryError("API_KEY_REQUIRED");
    if (!key) return entryError("INVALID_API_KEY");
    if (key.code) return entryError(key.code);
    if (p === "/v1/models") return mode.models === "502" ? json(502, { code: 502, message: "mock outage" }) : json(200, { object: "list", data: mode.models === "many" ? MOCK_MANY_MODELS : MOCK_MODELS });
    if (p === "/v1/usage") return mode.usage === "502" ? json(502, { code: 502, message: "mock outage" }) : json(200, mode.balance ? { ...usage(), balance: Number(mode.balance), remaining: Number(mode.balance) } : usage());
    if (p === "/v1/messages/count_tokens") return json(200, { input_tokens: 12 });
    if (p !== "/v1/messages") return json(404, { type: "error", error: { type: "not_found_error", message: "not found" } });

    // "stream-<when>-<error type>[+key]": the error arrives in the stream, after two pings ("ping"), after a part of
    // the text ("text") or after the finished text block ("block"); "+key": its message repeats the user's key.
    // "stream-cut": a part of the text, then the end without message_stop; "stream-hang": then nothing more. Not streamed: the same error as a status.
    const inStream = /^stream-(?:(ping|text|block)-(\w+)(\+key)?|cut|hang)$/.exec(mode.messages);
    // search: how the gateway takes a WebSearch request. "ok": it searches; "ignored": it answers in text as if there
    // were no such tool; "error-frame": an error in the stream; <status>: it refuses with that status.
    if (entry.kind === "search") {
      const how = mode.search ?? "ok";
      const frames = (blocks) => {
        res.writeHead(200, { "content-type": "text/event-stream" });
        const ev = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
        ev("message_start", { message: { id: `msg_mock_${n}`, type: "message", role: "assistant", model: body.model, content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 12, output_tokens: 1 } } });
        if (!blocks) return res.end(`data: ${JSON.stringify({ type: "error", error: { type: "upstream_error", message: `search tool not supported for ${sent}` } })}\n\n`);
        blocks.forEach((b, index) => {
          ev("content_block_start", { index, content_block: b.type === "text" ? { type: "text", text: "" } : b.type === "server_tool_use" ? { ...b, input: {} } : b });
          if (b.type === "text") ev("content_block_delta", { index, delta: { type: "text_delta", text: b.text } });
          if (b.type === "server_tool_use") ev("content_block_delta", { index, delta: { type: "input_json_delta", partial_json: JSON.stringify(b.input) } });
          ev("content_block_stop", { index });
        });
        ev("message_delta", { delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 9 } });
        ev("message_stop", {});
        res.end();
      };
      if (/^\d+$/.test(how)) return json(Number(how), { type: "error", error: { type: Number(how) >= 500 ? "api_error" : "invalid_request_error", message: `tools.0.type: web_search is not supported (${sent})` } });
      if (how === "error-frame") return frames(null);
      if (how === "ignored") return frames([{ type: "text", text: "I cannot search the web." }]);
      return frames([
        { type: "server_tool_use", id: `srvtoolu_mock_${n}`, name: "web_search", input: { query: "mock" } },
        { type: "web_search_tool_result", tool_use_id: `srvtoolu_mock_${n}`, content: [{ type: "web_search_result", title: "Mock result", url: "https://result.example/", encrypted_content: "bW9jaw==", page_age: null }] },
        { type: "text", text: "Found one page." }
      ]);
    }
    // "307 <url>": redirect. "400-thinking-then-<mode>": first refuse the thinking parameter, then <mode>.
    const then = /^400-thinking-then-(.*)$/.exec(mode.messages);
    if (then) { mode.messages = then[1]; return json(400, { type: "error", error: { type: "invalid_request_error", message: "thinking is not supported" } }); }
    const redirect = /^(30\d) (.+)$/.exec(mode.messages);
    if (redirect) { res.writeHead(Number(redirect[1]), { location: redirect[2] }); return res.end(); }
    if (mode.messages === "401-relay") return json(401, { type: "error", error: { type: "authentication_error", message: "upstream rejected" } });
    if (mode.messages === "404-model") return json(404, { type: "error", error: { type: "model_not_found", message: `Model "${body?.model}" is not supported by any configured account in this group` } });
    // "play <json>": { main: [step, ...], agent: [...], goal: [...] }, one step per request: { wait (seconds), status, thinking, text, tool: { name, input, chunks, delay } }; chunks: the input arrives in that many parts, `delay` ms apart.
    // "agent" answers conversations that begin with a text containing SUBAGENT, "goal" the check of a /goal. Used up: the usual reply.
    if (mode.messages.startsWith("play ") && play.source !== mode.messages) play = { source: mode.messages, ...JSON.parse(mode.messages.slice(5)) };
    const opening = JSON.stringify(body?.messages?.[0]?.content ?? "");
    const part = !mode.messages.startsWith("play ") || entry.kind === "suggest" ? null : entry.kind === "main" ? (opening.includes("SUBAGENT") ? "agent" : "main") : /stop[ -]?(hook|condition)|condition/i.test(JSON.stringify(body?.system ?? "")) ? "goal" : null;
    const step = part ? play[part]?.shift() : undefined;
    entry.thinking = body?.thinking ?? null;
    entry.hookText = JSON.stringify(body?.messages ?? "").includes("EV-PLAIN-CONTEXT"); // ev-engine-events.cjs
    if (step?.wait) await new Promise((r) => setTimeout(r, step.wait * 1000));
    if (step?.status) return json(step.status, { type: "error", error: { type: step.status === 529 ? "overloaded_error" : "api_error", message: "mock overload" } });
    // title=<text>: the answer to title requests ("": an empty one, the app keeps its own title); title=502: an outage.
    if (entry.kind === "title" && mode.title === "502") return json(502, { type: "error", error: { type: "api_error", message: "mock outage" } });
    // "slow": three seconds, "slow <n>": n seconds.
    const slow = /^slow(?: (\d+))?$/.exec(mode.messages);
    if (slow) await new Promise((r) => setTimeout(r, Number(slow[1] ?? 3) * 1000));
    // "write <absolute file>": the model asks to write that file, then answers in text once it has the result.
    const write = entry.kind === "main" && !entry.toolResult && body?.stream && /^write (.+)$/.exec(mode.messages);
    // "tool <Name> <JSON input>": the model asks for this tool, then answers in text once it has the result.
    // PLAN-FILE in the input stands for the plan file that Claude Code names in plan mode.
    const single = entry.kind === "main" && !entry.toolResult && body?.stream && /^tool (\S+) (.+)$/s.exec(mode.messages);
    const planFile = single && /[^\s"`]+[\\/]plans[\\/][\w.-]+\.md/.exec(JSON.stringify(body.messages).replace(/\\\\/g, "\\"))?.[0];
    if (planFile) single[2] = single[2].replace("PLAN-FILE", () => JSON.stringify(planFile).slice(1, -1));
    // "tools <JSON [[name, input], …]>": the model makes these calls, one an answer, then answers in text
    // (with mode `then`, e.g. "say …", in that one).
    if (mode.messages !== tools) steps = (tools = mode.messages).startsWith("tools ") ? JSON.parse(tools.slice(6)) : [];
    const call = write ? ["Write", { file_path: write[1], content: "mock" }] : single ? [single[1], JSON.parse(single[2])] : entry.kind === "main" && body?.stream ? steps.shift() : null;
    if (call && !steps.length && mode.messages.startsWith("tools ") && mode.then) mode.messages = mode.then;
    // classifier: "allow" (default) or "block": how the safety check of auto mode grades every action; "down": it cannot be reached.
    if (entry.kind === "classifier" && mode.classifier === "down") return json(503, { type: "error", error: { type: "api_error", message: "mock outage" } });
    const grade = entry.kind === "classifier" ? `<severity>${mode.classifier === "block" ? 90 : 0}</severity>` : null;
    // "context": the model answers with the prompts it was sent, so a test can see what the conversation still holds.
    const prompts = () => (body?.messages ?? []).filter((m) => m.role === "user").flatMap((m) => typeof m.content === "string" ? [m.content] : m.content.filter((c) => c.type === "text").map((c) => c.text))
      .map((t) => t.replace(/<(system-reminder|command-[a-z]+|local-command-[a-z]+)>[\s\S]*?<\/\1>/g, "").trim()).filter(Boolean);
    // summary=<text>: what a compaction gets as its summary, in every mode.
    // "say <text>": the model answers with this text (Markdown).
    const text = mode.summary && /<summary>/.test(prompts().at(-1) ?? "") ? `<analysis>mock</analysis>\n<summary>\n${mode.summary}\n</summary>` : entry.kind === "title" ? mode.title ?? "" : grade ?? step?.text ?? reply ?? (mode.messages === "context" && entry.kind === "main" ? `CONTEXT ${prompts().join(" / ")} END` : null) ?? (/^say (.+)$/s.exec(mode.messages)?.[1] || `MOCK-REPLY #${n}`);
    // input=<n>: how long the conversation is said to be, until it was compacted.
    const long = entry.kind === "main" && mode.input && !JSON.stringify(body?.messages ?? "").includes(mode.summary ?? "\0") && !/<summary>/.test(prompts().at(-1) ?? "");
    const usageOf = { input_tokens: long ? Number(mode.input) : 12, output_tokens: 9 };
    const message = { id: `msg_mock_${n}`, type: "message", role: "assistant", model: body?.model ?? MOCK_MODELS[0].id, stop_sequence: null };
    const failure = inStream?.[2] && { type: "error", error: { type: inStream[2], message: `${STREAM_ERRORS[inStream[2]] ?? `mock ${inStream[2]}`}${inStream[3] ? ` for ${sent}` : ""}` } };
    if (!body?.stream && failure) return json(inStream[2] === "billing_error" ? 403 : 503, failure);
    if (!body?.stream) return json(200, { ...message, content: [{ type: "text", text }], stop_reason: "end_turn", usage: usageOf });
    res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
    const ev = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
    if (step) {
      const blocks = [step.thinking && { type: "thinking", thinking: step.thinking }, step.text && { type: "text", text: step.text }, step.tool && { type: "tool_use", ...step.tool }].filter(Boolean);
      ev("message_start", { message: { ...message, content: [], stop_reason: null, usage: { ...usageOf, output_tokens: 1 } } });
      for (const [index, b] of blocks.entries()) {
        const input = JSON.stringify(b.input ?? {}), part = Math.ceil(input.length / (b.chunks ?? 1));
        const [start, deltas] = b.type === "thinking" ? [{ type: "thinking", thinking: "", signature: "" }, [{ type: "thinking_delta", thinking: b.thinking }, { type: "signature_delta", signature: "bW9jaw==" }]]
          : b.type === "text" ? [{ type: "text", text: "" }, [{ type: "text_delta", text: b.text }]]
            : [{ type: "tool_use", id: `toolu_mock_${n}`, name: b.name, input: {} }, Array.from({ length: Math.ceil(input.length / part) }, (_, i) => ({ type: "input_json_delta", partial_json: input.slice(i * part, (i + 1) * part) }))];
        ev("content_block_start", { index, content_block: start });
        for (const delta of deltas) {
          ev("content_block_delta", { index, delta });
          if (b.delay) await new Promise((r) => setTimeout(r, b.delay));
        }
        ev("content_block_stop", { index });
      }
      ev("message_delta", { delta: { stop_reason: step.tool ? "tool_use" : "end_turn", stop_sequence: null }, usage: { output_tokens: 9 } });
      ev("message_stop", {});
      return res.end();
    }
    if (inStream) res.write('data: {"type": "ping"}\n\ndata: {"type": "ping"}\n\n');
    const fail = () => res.end(`data: ${JSON.stringify(failure)}\n\n`);
    if (inStream?.[1] === "ping") return fail();
    ev("message_start", { message: { ...message, content: [], stop_reason: null, usage: { ...usageOf, output_tokens: 1 } } });
    if (call) {
      ev("content_block_start", { index: 0, content_block: { type: "tool_use", id: `toolu_mock_${n}`, name: call[0], input: {} } });
      ev("content_block_delta", { index: 0, delta: { type: "input_json_delta", partial_json: JSON.stringify(call[1]) } });
      ev("content_block_stop", { index: 0 });
      ev("message_delta", { delta: { stop_reason: "tool_use", stop_sequence: null }, usage: { output_tokens: 9 } });
      ev("message_stop", {});
      return res.end();
    }
    ev("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
    for (const part of text.match(/.{1,8}/gsu) ?? [text]) ev("content_block_delta", { index: 0, delta: { type: "text_delta", text: part } });
    if (inStream?.[0] === "stream-cut") return res.end();
    if (inStream?.[0] === "stream-hang") return;
    if (inStream?.[1] === "text") return fail();
    ev("content_block_stop", { index: 0 });
    if (inStream) return fail();
    const refused = entry.kind === "main" && mode.messages === `refuse ${body.model}`;
    ev("message_delta", { delta: { stop_reason: refused ? "refusal" : "end_turn", stop_sequence: null, ...refused ? { stop_details: { type: "refusal", category: "cyber", explanation: null } } : {} }, usage: { output_tokens: 9 } });
    ev("message_stop", {});
    res.end();
  });
  await new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    base,
    origin: base,
    mode,
    keys,
    requests,
    /** Requests to `path` wait (after they are recorded) until the returned function is called. */
    hold(path) {
      let release;
      const promise = new Promise((resolve) => { release = resolve; });
      held.set(path, { promise });
      return () => { held.delete(path); release(); };
    },
    close: () => {
      server.closeAllConnections();
      return new Promise((resolve) => server.close(resolve));
    }
  };
}

if (fs.existsSync(process.argv[1] ?? "") && import.meta.filename === fs.realpathSync(process.argv[1])) {
  const opt = (name, def) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : def);
  const gateway = await startMockGateway({ port: Number(opt("--port", "17634")), logFile: opt("--log", null), reply: opt("--reply", null) });
  console.log(`ready ${gateway.base}`);
}
