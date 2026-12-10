#!/usr/bin/env node
// Loopback-only mock Fluxgate gateway for the packaged macOS QA run (.github/workflows/package-mac.yml).
// It answers everything a signed-in desktop session needs, with the same fixtures and wire format as
// tools/mock-gateway (used by npm test), plus:
//   GET  /oauth/desktop/authorize   302 straight to the app's loopback redirect_uri with a code + state
//                                   (no account, no password: the login window just follows it)
//   POST /v1/messages               Anthropic Messages API, streaming (SSE) or not, fixed reply text
//   GET  /api/v1/desktop/usage/*, overview, support, subscriptions: small fixed answers
// Every request is appended to --log as one JSON line (method, path, a few headers, body size), so the
// QA report can show what the app sent and that nothing went elsewhere. Request bodies and tokens are
// not logged.
//
// Usage: node tools/package-mac/qa/gateway.mjs --port 17634 --log <file.jsonl> [--reply <text>]
import fs from "node:fs";
import { createServer } from "node:http";
import { desktopUser, studioCatalog, tokenPayload } from "../../mock-gateway/fixtures.mjs";

const args = process.argv.slice(2);
const opt = (name, def) => (args.includes(name) ? args[args.indexOf(name) + 1] : def);
const port = Number(opt("--port", "17634"));
const logFile = opt("--log", "");
const REPLY = opt("--reply", "FLUXGATE-MAC-QA-PONG 你好，这是模拟网关的回复。");
const MODEL = "claude-a";

const envelope = (data) => ({ success: true, message: "", data });
const errorEnvelope = (reason, message) => ({ success: false, reason, message });
let codes = 0;
let keys = 0;

function log(entry) {
  const line = JSON.stringify({ t: new Date().toISOString(), ...entry });
  if (logFile) fs.appendFileSync(logFile, line + "\n");
  console.log(line);
}

function anthropicMessage(text) {
  return {
    id: `msg_mock_${Date.now()}`,
    type: "message",
    role: "assistant",
    model: MODEL,
    content: [{ type: "text", text }],
    stop_reason: "end_turn",
    stop_sequence: null,
    usage: { input_tokens: 12, output_tokens: 9 }
  };
}

function streamAnthropic(res, text) {
  res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" });
  const ev = (event, data) => res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
  const msg = anthropicMessage("");
  ev("message_start", { type: "message_start", message: { ...msg, content: [], stop_reason: null, usage: { input_tokens: 12, output_tokens: 1 } } });
  ev("content_block_start", { type: "content_block_start", index: 0, content_block: { type: "text", text: "" } });
  const parts = text.match(/.{1,8}/gsu) ?? [text];
  for (const p of parts) ev("content_block_delta", { type: "content_block_delta", index: 0, delta: { type: "text_delta", text: p } });
  ev("content_block_stop", { type: "content_block_stop", index: 0 });
  ev("message_delta", { type: "message_delta", delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 9 } });
  ev("message_stop", { type: "message_stop" });
  res.end();
}

const server = createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  const url = new URL(req.url, "http://127.0.0.1");
  const p = url.pathname;
  let parsed = {};
  try { parsed = body ? JSON.parse(body) : {}; } catch { /* not JSON */ }
  log({
    method: req.method,
    path: p,
    host: req.headers.host,
    ua: req.headers["user-agent"]?.slice(0, 80),
    bytes: body.length,
    ...(p === "/api/v1/desktop/keys/ensure" ? { client_kind: parsed.client_kind } : {}),
    ...(p === "/api/v1/desktop/token" ? { grant_type: parsed.grant_type } : {}),
    ...(p.endsWith("/messages") ? { model: parsed.model, stream: parsed.stream === true, messages: Array.isArray(parsed.messages) ? parsed.messages.length : 0 } : {})
  });
  const json = (status, value, headers = {}) => {
    res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store", ...headers });
    res.end(JSON.stringify(value));
  };
  const ok = (data) => json(200, envelope(data));

  if (p === "/oauth/desktop/authorize") {
    const redirect = url.searchParams.get("redirect_uri") ?? "";
    let target;
    try { target = new URL(redirect); } catch { return json(400, errorEnvelope("BAD_REDIRECT", "redirect_uri")); }
    if (target.hostname !== "127.0.0.1") return json(400, errorEnvelope("BAD_REDIRECT", "redirect_uri must be loopback"));
    target.searchParams.set("code", `mock-code-${++codes}`);
    target.searchParams.set("state", url.searchParams.get("state") ?? "");
    res.writeHead(302, { location: target.href, "cache-control": "no-store" });
    return res.end();
  }
  if (p === "/api/v1/desktop/token") {
    if (parsed.grant_type === "authorization_code") return ok(tokenPayload("mock-access-1", "mock-refresh-1"));
    if (parsed.grant_type === "refresh_token") return ok(tokenPayload(`mock-access-r${Date.now()}`, `mock-refresh-r${Date.now()}`));
    return json(400, errorEnvelope("DESKTOP_GRANT_UNSUPPORTED", "grant_type"));
  }
  if (p === "/api/v1/desktop/me") return ok({ user: desktopUser() });
  if (p === "/api/v1/desktop/keys/ensure") {
    if (parsed.client_kind !== "studio_claude") return json(400, errorEnvelope("DESKTOP_CLIENT_KIND_UNSUPPORTED", "only studio_claude"));
    keys += 1;
    return ok({ key: `mock-key-studio_claude-${keys}`, key_id: `mock-id-${keys}`, client_kind: "studio_claude" });
  }
  if (p === "/api/v1/desktop/studio/catalog") return ok(studioCatalog(`http://${req.headers.host}`));
  if (p === "/api/v1/desktop/revoke") return ok({ ok: true });
  if (p === "/api/v1/desktop/workbench/keys" || p === "/api/v1/desktop/workbench/keys/renew") {
    const now = Date.now();
    return ok({
      key: `mock-wb-${now}`,
      key_id: `mock-wb-id-${now}`,
      purpose: "model_gateway",
      audience: "fluxgate-gateway:workbench",
      user_id: desktopUser().id,
      issued_at: new Date(now).toISOString(),
      expires_at: new Date(now + 12 * 3600_000).toISOString(),
      renew_after: new Date(now + 6 * 3600_000).toISOString(),
      models: [{ id: MODEL, label: "Claude A (mock)", provider: "anthropic" }]
    });
  }
  if (p === "/api/v1/desktop/workbench/keys/revoke") return ok({ ok: true });
  if (p === "/api/v1/desktop/studio/overview") return ok({ as_of: new Date().toISOString(), balance: { amount: 10, currency: "CNY" } });
  if (p === "/api/v1/settings/public") return ok({});
  if (p === "/api/v1/desktop/subscriptions") return ok({ items: [] });
  if (p === "/api/v1/desktop/support") return ok({ contacts: [] });
  if (p.startsWith("/api/v1/desktop/usage/")) {
    const kind = p.split("/").pop();
    if (kind === "summary") return ok({ total_tokens: 0, total_cost: 0, request_count: 0 });
    return ok({ items: [] });
  }
  if (p === "/api/status") return ok({ version: "mock", usd_exchange_rate: 7 });
  if (req.method === "POST" && /\/messages$/.test(p)) {
    if (parsed.stream === true) return streamAnthropic(res, REPLY);
    return json(200, anthropicMessage(REPLY));
  }
  return json(404, errorEnvelope("NOT_FOUND", "not found"));
});

server.listen(port, "127.0.0.1", () => log({ event: "listening", base: `http://127.0.0.1:${port}` }));
