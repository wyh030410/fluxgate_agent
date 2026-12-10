// Mock Fluxgate gateway for hidden UI runs (tools/smoke/ui): loopback only, synthetic users, no secrets.
// Covers what a signed-in desktop session touches: the desktop authorize page (auto-continues to the
// loopback callback), token / me / keys/ensure / catalog / overview / subscriptions / usage / revoke,
// workbench keys, and a minimal Anthropic /v1/messages (streaming text).
//
// node tools/smoke/ui/gateway.mjs [port] [log.jsonl]      (prints "ready <origin>")
// Control: GET /__ui/mode?key=value   authorize=ok|slow|deny|hang (slow: continues after 6 s)  token=ok|500  me=ok|401
//          user=A|B (which synthetic account the next sign-in gets)  messages=ok|401|401-entry|401-relay
//          api=ok|502 (every /api/* answers 502, like a gateway outage)
//          refresh=ok|502 (only the refresh_token grant answers 502: a stored session cannot be restored,
//          a new sign-in still works)
// Tokens carry their synthetic user (acc-A-…, ref-A-…, wbk-A-…), so a restarted mock still accepts a
// session a previous launch stored.
// GET /__ui/requests returns the request log (method, path, kind, auth key prefix, no bodies).
import { createServer } from "node:http";
import fs from "node:fs";

const USERS = {
  A: { id: 9101, username: "Synthetic-A", display_name: "合成账户A", email: "synthetic-a@example.test", avatar_url: null },
  B: { id: 9102, username: "Synthetic-B", display_name: "合成账户B", email: "synthetic-b@example.test", avatar_url: null }
};
const MODELS = [{ id: "claude-sonnet-4-5", label: "Claude Sonnet 4.5", provider: "anthropic" }];
const ok = (data) => ({ success: true, message: "", data });
const err = (reason, message) => ({ success: false, reason, message });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function startUiGateway({ port = 0, logFile = null, initialMode = {} } = {}) {
  const mode = { authorize: "ok", token: "ok", me: "ok", user: "A", messages: "ok", api: "ok", refresh: "ok", ...initialMode };
  const requests = [];
  const userOf = (token) => /^(?:acc|ref|wbk)-([AB])-/.exec(String(token || ""))?.[1] || null;
  let n = 0;
  const server = createServer(async (req, res) => {
    let raw = "";
    for await (const c of req) raw += c;
    let body = null;
    try { body = raw ? JSON.parse(raw) : null; } catch { body = null; }
    const origin = `http://127.0.0.1:${server.address().port}`;
    const url = new URL(req.url, origin);
    const p = url.pathname;
    const json = (status, value, headers = {}) => { if (!res.headersSent) { res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store", ...headers }); res.end(JSON.stringify(value)); } };
    if (p === "/__ui/mode") { for (const [k, v] of url.searchParams) mode[k] = v; return json(200, mode); }
    if (p === "/__ui/requests") return json(200, requests);
    const auth = String(req.headers.authorization || req.headers["x-api-key"] || "").replace(/^Bearer\s+/i, "");
    const bearerUser = userOf(auth);
    const entry = { id: ++n, t: Date.now(), method: req.method, path: p, auth: auth ? `${auth.slice(0, 8)}…` : null, user: bearerUser };
    if (p === "/api/v1/desktop/keys/ensure" || p === "/api/v1/desktop/token") entry.detail = body?.client_kind || body?.grant_type;
    // Model requests: a next-prompt suggestion request carries "[SUGGESTION MODE" in its last user turn.
    if (p === "/v1/messages") {
      const msgs = Array.isArray(body?.messages) ? body.messages : [];
      const last = [...msgs].reverse().find((m) => m.role === "user");
      const text = !last ? "" : typeof last.content === "string" ? last.content : Array.isArray(last.content) ? last.content.filter((c) => c.type === "text").map((c) => c.text).join(" ") : "";
      entry.kind = /\[SUGGESTION MODE/i.test(text) ? "suggest" : Array.isArray(body?.tools) && body.tools.length ? "main" : "aux";
    }
    requests.push(entry);
    if (logFile) fs.appendFileSync(logFile, JSON.stringify(entry) + "\n");

    if (p === "/oauth/desktop/authorize") {
      const redirect = url.searchParams.get("redirect_uri");
      const state = url.searchParams.get("state");
      if (!redirect || !state || !/^http:\/\/127\.0\.0\.1:\d+\/callback$/.test(redirect)) { res.writeHead(400); return res.end("bad authorize request"); }
      const target = mode.authorize === "deny"
        ? `${redirect}?error=access_denied&error_description=denied&state=${encodeURIComponent(state)}`
        : `${redirect}?code=ui-code-${mode.user}-${n}&state=${encodeURIComponent(state)}`;
      const auto = mode.authorize === "hang" ? "" : `<meta http-equiv="refresh" content="${mode.authorize === "slow" ? 6 : 1};url=${target}">`;
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      return res.end(`<!doctype html><meta charset="utf-8">${auto}<title>mock consent</title><p>mock gateway (${mode.authorize})</p><a href="${target}">continue</a>`);
    }
    if (p.startsWith("/api/") && mode.api === "502") return json(502, err("UPSTREAM", "mock outage"));
    if (p === "/api/v1/desktop/token") {
      if (mode.token === "500") return json(500, err("INTERNAL", "mock 500"));
      if (body?.grant_type === "refresh_token" && mode.refresh === "502") return json(502, err("UPSTREAM", "mock outage"));
      let who = null;
      if (body?.grant_type === "authorization_code") who = /^ui-code-([AB])-/.exec(String(body.code || ""))?.[1] || null;
      else if (body?.grant_type === "refresh_token") who = userOf(body.refresh_token);
      if (!who) return json(400, { ...err("DESKTOP_GRANT_INVALID", "invalid_grant"), error: "invalid_grant" });
      const access = `acc-${who}-${n}`, refresh = `ref-${who}-${n}`;
      return json(200, ok({ access_token: access, refresh_token: refresh, token_type: "Bearer", expires_in: 3600, access_expires_at: new Date(Date.now() + 3600e3).toISOString(), session_expires_at: new Date(Date.now() + 30 * 86400e3).toISOString(), user: USERS[who] }));
    }
    if (p.startsWith("/api/v1/desktop/") && p !== "/api/v1/desktop/token" && !bearerUser && !p.startsWith("/api/v1/desktop/revoke")) return json(401, err("DESKTOP_SESSION_INVALID", "no session"));
    if (p === "/api/v1/desktop/me") return mode.me === "401" ? json(401, err("DESKTOP_SESSION_INVALID", "mock 401")) : json(200, ok({ user: USERS[bearerUser] }));
    if (p === "/api/v1/desktop/keys/ensure") return json(200, ok({ key: `sk-mock-${bearerUser}-claude`, key_id: `kid-${bearerUser}`, client_kind: "studio_claude" }));
    if (p === "/api/v1/desktop/studio/catalog") return json(200, ok({ version: "1", enabled: true, platform_text_enabled: true, gateway_base_url: origin, image: [], video: [], platform_text: [{ id: "claude-sonnet-4-5", protocol: "anthropic", client_kind: "studio_claude", model: "claude-sonnet-4-5" }] }));
    if (p === "/api/v1/desktop/studio/overview") return json(200, ok({ as_of: new Date().toISOString(), balance: 100 }));
    if (p === "/api/v1/desktop/subscriptions") return json(200, ok([]));
    if (p === "/api/v1/desktop/billing/fallback") return json(200, ok({ enabled: false, description: "" }));
    if (p.startsWith("/api/v1/desktop/usage/")) return json(200, ok({ items: [], total: 0 }));
    if (p === "/api/v1/desktop/revoke") return json(200, ok({ ok: true }));
    if (p === "/api/v1/desktop/workbench/keys") {
      const now = Date.now();
      const key = `wbk-${bearerUser}-${n}`;
      return json(200, ok({ key, key_id: `wkid-${n}`, expires_at: new Date(now + 12 * 3600e3).toISOString(), renew_after: new Date(now + 6 * 3600e3).toISOString(), issued_at: new Date(now).toISOString(), user_id: USERS[bearerUser].id, purpose: "model_gateway", audience: "fluxgate-gateway:workbench", group: "default", models: MODELS }));
    }
    if (p === "/api/v1/desktop/workbench/keys/renew") return json(200, ok({ expires_at: new Date(Date.now() + 12 * 3600e3).toISOString(), renew_after: new Date(Date.now() + 6 * 3600e3).toISOString() }));
    if (p === "/api/v1/desktop/workbench/keys/revoke") return json(200, ok({ ok: true }));
    if (p === "/api/v1/settings/public") return json(200, ok({}));
    if (p === "/v1/models") return json(200, { object: "list", data: MODELS.map((m) => ({ ...m, type: "model", display_name: m.label })) });
    if (p === "/v1/messages/count_tokens") return json(200, { input_tokens: 12 });
    if (p === "/v1/messages") {
      if (mode.messages === "401" || mode.messages === "401-entry") return json(401, { error: { type: "new_api_error", code: "", message: "无效的令牌 (request id: mock)" } });
      if (mode.messages === "401-relay") return json(401, { type: "error", error: { type: "authentication_error", message: "upstream rejected" } });
      const text = `MOCK-REPLY #${n}`;
      const model = body?.model || "claude-sonnet-4-5";
      const usage = { input_tokens: 12, output_tokens: 4 };
      const msg = { id: `msg_mock_${n}`, type: "message", role: "assistant", model, stop_sequence: null };
      if (!body?.stream) return json(200, { ...msg, content: [{ type: "text", text }], stop_reason: "end_turn", usage });
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache" });
      const ev = (type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ type, ...data })}\n\n`);
      ev("message_start", { message: { ...msg, content: [], stop_reason: null, usage } });
      ev("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
      ev("content_block_delta", { index: 0, delta: { type: "text_delta", text } });
      ev("content_block_stop", { index: 0 });
      ev("message_delta", { delta: { stop_reason: "end_turn", stop_sequence: null }, usage });
      ev("message_stop", {});
      return res.end();
    }
    await sleep(0);
    return json(404, err("NOT_FOUND", "not found"));
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve({ server, mode, requests, origin: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((r) => server.close(r)) })));
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` || process.argv[1]?.endsWith("gateway.mjs")) {
  const g = await startUiGateway({ port: Number(process.argv[2] || 0), logFile: process.argv[3] || null });
  console.log(`ready ${g.origin}`);
}
