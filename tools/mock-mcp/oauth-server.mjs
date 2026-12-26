#!/usr/bin/env node
// Test MCP server over HTTP that wants an OAuth sign-in, and its authorization server, on 127.0.0.1 only.
//   node tools/mock-mcp/oauth-server.mjs [--port 17640]
// Discovery (RFC 9728, RFC 8414), dynamic registration, PKCE S256, refresh tokens that work once, revocation.
// GET /__mock/state (counts, no token), /__mock/expire (access tokens end now), /__mock/revoke (refresh tokens too),
// /__mock/set?k=v: deny=1 (the user says no), registration=0, pkce=plain, resource=<url>, ttl=<seconds>, state=wrong, iss=<url>.
import crypto from "node:crypto";
import { createServer } from "node:http";
import path from "node:path";
import { answer } from "./rpc.mjs";

export async function startOAuthMcp({ port = 0 } = {}) {
  const set = { ttl: "3600" }, clients = new Map(), codes = new Map(), access = new Map(), refresh = new Map(), issued = [], returned = [], holds = new Map();
  const count = { registered: 0, authorized: 0, exchanged: 0, refreshed: 0, revoked: 0, refused: 0, calls: 0, reused: 0 };
  let base = "";
  /** The next answer to this grant type (after the tokens were made) or to "register" waits: `reached`, then `release()`. */
  const hold = (grant) => {
    let reached, release;
    const at = new Promise((d) => { reached = d; }), go = new Promise((d) => { release = d; });
    holds.set(grant, () => { holds.delete(grant); reached(); return go; });
    return { reached: at, release };
  };
  const server = createServer(async (req, res) => {
    let raw = "";
    for await (const c of req) raw += c;
    const url = new URL(req.url, base), p = url.pathname;
    const json = (status, value, headers = {}) => { res.writeHead(status, { "content-type": "application/json", ...headers }); res.end(value === null ? "" : JSON.stringify(value)); };
    if (p === "/__mock/state") return json(200, { ...count, clients: [...clients.values()] });
    if (p === "/__mock/expire") { access.clear(); return json(200, {}); }
    if (p === "/__mock/revoke") { access.clear(); refresh.clear(); return json(200, {}); }
    if (p === "/__mock/set") { for (const [k, v] of url.searchParams) set[k] = v; return json(200, set); }
    if (p === "/.well-known/oauth-protected-resource/mcp") return json(200, { resource: set.resource ?? `${base}/mcp`, authorization_servers: [`${base}/auth`], scopes_supported: ["tools"] });
    if (p === "/.well-known/oauth-authorization-server/auth") return json(200, {
      issuer: `${base}/auth`, authorization_endpoint: `${base}/auth/authorize`, token_endpoint: `${base}/auth/token`, revocation_endpoint: `${base}/auth/revoke`,
      ...(set.registration === "0" ? {} : { registration_endpoint: `${base}/auth/register` }),
      response_types_supported: ["code"], grant_types_supported: ["authorization_code", "refresh_token"], code_challenge_methods_supported: [set.pkce ?? "S256"], token_endpoint_auth_methods_supported: ["none", "client_secret_post"]
    });
    if (p === "/auth/register") {
      const body = JSON.parse(raw), id = `client-${++count.registered}`;
      await holds.get("register")?.();
      clients.set(id, { id, name: body.client_name, redirects: body.redirect_uris });
      return json(201, { client_id: id, ...body });
    }
    if (p === "/auth/authorize") {
      const q = Object.fromEntries(url.searchParams), back = new URL(q.redirect_uri ?? base);
      const known = clients.get(q.client_id) ?? (q.client_id === "typed-client" ? { redirects: [q.redirect_uri] } : null);
      if (!known?.redirects.includes(q.redirect_uri) || q.code_challenge_method !== "S256" || !q.code_challenge || !q.state || q.resource !== `${base}/mcp`) { count.refused++; return json(400, { error: "invalid_request" }); }
      count.authorized++;
      if (set.deny === "1") back.searchParams.set("error", "access_denied");
      else {
        const code = crypto.randomBytes(12).toString("hex");
        codes.set(code, q);
        back.searchParams.set("code", code);
      }
      back.searchParams.set("state", set.state === "wrong" ? "someone-else" : q.state);
      if (set.iss) back.searchParams.set("iss", set.iss);
      res.writeHead(302, { location: back.href });
      return res.end();
    }
    if (p === "/auth/token") {
      const f = Object.fromEntries(new URLSearchParams(raw));
      const give = async (client) => {
        const a = `at-CANARY-${crypto.randomBytes(16).toString("hex")}`, r = `rt-CANARY-${crypto.randomBytes(16).toString("hex")}`;
        access.set(a, Date.now() + Number(set.ttl) * 1000); refresh.set(r, client); issued.push(a, r);
        await holds.get(f.grant_type)?.();
        return json(200, { access_token: a, refresh_token: r, token_type: "Bearer", expires_in: Number(set.ttl), scope: "tools" });
      };
      if (f.grant_type === "authorization_code") {
        const c = codes.get(f.code);
        codes.delete(f.code);
        if (!c || c.client_id !== f.client_id || c.redirect_uri !== f.redirect_uri || crypto.createHash("sha256").update(f.code_verifier ?? "").digest("base64url") !== c.code_challenge) { count.refused++; return json(400, { error: "invalid_grant" }); }
        count.exchanged++;
        return give(f.client_id);
      }
      if (refresh.get(f.refresh_token) !== f.client_id) { count.refused++; if (issued.includes(f.refresh_token)) count.reused++; return json(400, { error: "invalid_grant" }); }
      refresh.delete(f.refresh_token);
      count.refreshed++;
      return give(f.client_id);
    }
    if (p === "/auth/revoke") { const t = new URLSearchParams(raw).get("token"); access.delete(t); refresh.delete(t); returned.push(t); count.revoked++; return json(200, {}); }
    if (p !== "/mcp") return json(404, { error: "not_found" });
    const token = /^Bearer (.+)$/.exec(req.headers.authorization ?? "")?.[1];
    if (!(access.get(token) > Date.now())) return json(401, { error: "invalid_token" }, { "www-authenticate": `Bearer error="invalid_token", resource_metadata="${base}/.well-known/oauth-protected-resource/mcp", scope="tools"` });
    if (req.method !== "POST") return json(405, { error: "no stream" });
    const msg = JSON.parse(raw);
    if (msg.id === undefined) { res.writeHead(202); return res.end(); }
    if (msg.method === "tools/call") count.calls++;
    json(200, { jsonrpc: "2.0", id: msg.id, ...(await answer(msg, { name: "mock-oauth" })) });
  });
  await new Promise((r) => server.listen(port, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}`;
  return { base, url: `${base}/mcp`, set, count, clients, issued, returned, hold, expire: () => access.clear(), revoke: () => { access.clear(); refresh.clear(); }, close: () => { server.closeAllConnections(); return new Promise((r) => server.close(r)); } };
}

if (process.argv[1] && import.meta.filename === path.resolve(process.argv[1])) {
  const i = process.argv.indexOf("--port");
  console.log(`ready ${(await startOAuthMcp({ port: i > 0 ? Number(process.argv[i + 1]) : 17640 })).url}`);
}
