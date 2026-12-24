// Sign-in to an MCP server (MCP authorization: RFC 9728 and RFC 8414 discovery, RFC 7591 registration, PKCE, loopback
// callback). The app keeps the tokens itself, sealed; the engine only ever gets a ready Authorization header, because
// its own sign-in writes them in clear into its config folder. No token, code or secret goes into an error or a log.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { createServer, type Server } from "node:http";
import * as errors from "../../errors";
import { isLoopbackHost3 } from "./validate";

export type OAuthErrorCode =
  | "not_needed" | "unsupported" | "network" | "insecure_endpoint" | "resource_mismatch" | "pkce_unsupported"
  | "client_id_required" | "registration_failed" | "callback_port" | "denied" | "failed" | "timeout" | "own_authorization" | "secret_store" | "cancelled";

/** What is kept (sealed) for one server. `url` binds it to the address it was given for. */
export interface OAuthGrant {
  url: string;
  issuer: string;
  tokenEndpoint: string;
  revocationEndpoint: string | null;
  resource: string;
  client: OAuthClient;
  accessToken: string;
  refreshToken: string | null;
  /** Milliseconds; null = the server did not say. */
  expiresAt: number | null;
  /** When to fetch new tokens: a minute before the end, or a quarter of a short life. */
  renewAt: number | null;
}
export interface OAuthClient {
  id: string;
  secret: string | null;
  method: "none" | "client_secret_post" | "client_secret_basic";
  /** Typed by the user (kept after signing out), not registered by the app. */
  typed: boolean;
  port: number | null;
}
interface Discovery {
  issuer: string;
  authorizationEndpoint: string;
  tokenEndpoint: string;
  registrationEndpoint: string | null;
  revocationEndpoint: string | null;
  authMethods: string[] | null;
  issRequired: boolean;
  resource: string;
  scope: string | null;
}

export class OAuthFailure extends Error {
  constructor(readonly code: OAuthErrorCode, message = "MCP sign-in failed") {
    super(message);
  }
}
export const oauthError = (err: unknown): Error & { hint: string } => {
  const code = err instanceof OAuthFailure ? err.code : "failed";
  return new (errors.WorkbenchError as any)("INVALID_COMMAND", `MCP sign-in: ${code}`, { hint: `mcp_oauth_${code}` });
};

const REQUEST_MS = 15_000, FLOW_MS = 10 * 60_000, BODY_MAX = 256 * 1024;
const text = (v: unknown): string | null => (typeof v === "string" && v.length > 0 && v.length <= 8192 ? v : null);
const strings = (v: unknown): string[] | null => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : null);
const bare = (url: string): string => url.replace(/\/+$/, "");

/** https, or a plain address on this computer when the MCP server itself runs here. */
function safe(url: string | null, server: URL): string {
  let u: URL;
  try {
    u = new URL(url ?? "");
  } catch {
    throw new OAuthFailure("unsupported");
  }
  if (u.username || u.password || u.hash) throw new OAuthFailure("insecure_endpoint");
  if (u.protocol !== "https:" && !(u.protocol === "http:" && isLoopbackHost3(u.hostname) && isLoopbackHost3(server.hostname))) throw new OAuthFailure("insecure_endpoint");
  return u.href;
}
async function call(url: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(url, { ...init, redirect: "manual", signal: AbortSignal.timeout(REQUEST_MS) });
  } catch {
    throw new OAuthFailure("network");
  }
}
async function json(res: Response): Promise<Record<string, unknown> | null> {
  try {
    const raw = await res.text(), value = raw.length > BODY_MAX ? null : JSON.parse(raw);
    return value && typeof value === "object" && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}
async function document(url: string): Promise<Record<string, unknown> | null> {
  const res = await call(url, { headers: { accept: "application/json" } });
  if (res.ok) return json(res);
  await res.body?.cancel().catch(() => {});
  return null;
}
export function challengeParam(header: string | null, name: string): string | null {
  const m = new RegExp(`(?:^|[\\s,])${name}=(?:"([^"]*)"|([^\\s,]+))`, "i").exec(header ?? "");
  return m ? text(m[1] ?? m[2]) : null;
}
/** The resource the metadata names must be the server's address or a parent path of it. */
function resourceCovers(resource: string, server: URL): boolean {
  try {
    const r = new URL(resource), dir = (p: string) => (p.endsWith("/") ? p : `${p}/`);
    return r.origin === server.origin && dir(server.pathname).startsWith(dir(r.pathname));
  } catch {
    return false;
  }
}

/** Where to sign in for this server: asks the server, then its authorization server. */
export async function discover(serverUrl: string): Promise<Discovery> {
  const server = new URL(serverUrl), tail = server.pathname === "/" ? "" : bare(server.pathname);
  const probe = await call(serverUrl, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "fluxgate-agent", version: "1" } } })
  });
  await probe.body?.cancel().catch(() => {});
  if (probe.ok) throw new OAuthFailure("not_needed");
  const challenge = probe.headers.get("www-authenticate"), named = challengeParam(challenge, "resource_metadata");
  let meta: Record<string, unknown> | null = null;
  for (const url of [...(named ? [safe(named, server)] : []), `${server.origin}/.well-known/oauth-protected-resource${tail}`, `${server.origin}/.well-known/oauth-protected-resource`])
    if ((meta = await document(url))) break;
  const resource = text(meta?.resource) ?? serverUrl;
  if (!resourceCovers(resource, server)) throw new OAuthFailure("resource_mismatch");
  // Servers of the first MCP version name no authorization server: it is their own origin.
  const listed = strings(meta?.authorization_servers)?.[0] ?? null, issuer = safe(listed ?? server.origin, server), at = new URL(issuer), path = at.pathname === "/" ? "" : bare(at.pathname);
  let auth: Record<string, unknown> | null = null;
  for (const url of [`${at.origin}/.well-known/oauth-authorization-server${path}`, `${at.origin}/.well-known/openid-configuration${path}`, ...(path ? [`${at.origin}${path}/.well-known/openid-configuration`] : [])])
    if ((auth = await document(url))) break;
  if (!auth && listed) throw new OAuthFailure("unsupported");
  if (!auth && !probe.headers.has("www-authenticate") && probe.status !== 401) throw new OAuthFailure("unsupported");
  if (auth && listed && bare(text(auth.issuer) ?? "") !== bare(listed)) throw new OAuthFailure("resource_mismatch");
  auth ??= { authorization_endpoint: `${server.origin}/authorize`, token_endpoint: `${server.origin}/token`, registration_endpoint: `${server.origin}/register` };
  const pkce = strings(auth.code_challenge_methods_supported);
  if (pkce && !pkce.includes("S256")) throw new OAuthFailure("pkce_unsupported");
  const optional = (v: unknown) => (text(v) ? safe(text(v), server) : null);
  const wanted = challengeParam(challenge, "scope")?.split(" ") ?? strings(meta?.scopes_supported) ?? [];
  if (wanted.length && strings(auth.scopes_supported)?.includes("offline_access") && !wanted.includes("offline_access")) wanted.push("offline_access");
  return {
    issuer: text(auth.issuer) ?? bare(issuer),
    authorizationEndpoint: safe(text(auth.authorization_endpoint), server),
    tokenEndpoint: safe(text(auth.token_endpoint), server),
    registrationEndpoint: optional(auth.registration_endpoint),
    revocationEndpoint: optional(auth.revocation_endpoint),
    authMethods: strings(auth.token_endpoint_auth_methods_supported),
    issRequired: auth.authorization_response_iss_parameter_supported === true,
    resource,
    scope: wanted.join(" ") || null
  };
}

async function register(d: Discovery, redirect: string): Promise<OAuthClient> {
  if (!d.registrationEndpoint) throw new OAuthFailure("client_id_required");
  const method = !d.authMethods || d.authMethods.includes("none") ? "none" : d.authMethods.includes("client_secret_post") ? "client_secret_post" : "client_secret_basic";
  const res = await call(d.registrationEndpoint, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({ client_name: "Fluxgate Agent", redirect_uris: [redirect], grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], token_endpoint_auth_method: method, ...(d.scope ? { scope: d.scope } : {}) })
  });
  const body = await json(res), id = text(body?.client_id), secret = text(body?.client_secret);
  if (!res.ok || !id) throw new OAuthFailure("registration_failed");
  const given = text(body?.token_endpoint_auth_method);
  return { id, secret, method: !secret ? "none" : given === "client_secret_basic" || given === "client_secret_post" ? given : method === "none" ? "client_secret_post" : method, typed: false, port: null };
}
async function form(url: string, client: OAuthClient, fields: Record<string, string>): Promise<{ ok: boolean; body: Record<string, unknown> | null }> {
  const params = new URLSearchParams(fields), headers: Record<string, string> = { accept: "application/json", "content-type": "application/x-www-form-urlencoded" };
  if (client.secret && client.method === "client_secret_basic") headers.authorization = `Basic ${Buffer.from(`${encodeURIComponent(client.id)}:${encodeURIComponent(client.secret)}`).toString("base64")}`;
  else {
    params.set("client_id", client.id);
    if (client.secret) params.set("client_secret", client.secret);
  }
  const res = await call(url, { method: "POST", headers, body: params.toString() });
  return { ok: res.ok, body: await json(res) };
}
/** A header value can hold only visible characters; anything else is no token. */
const token = (v: unknown): string | null => (text(v) && /^[\x21-\x7e]+$/.test(v as string) ? (v as string) : null);
function granted(body: Record<string, unknown> | null): Pick<OAuthGrant, "accessToken" | "refreshToken" | "expiresAt" | "renewAt"> {
  const accessToken = token(body?.access_token), kind = text(body?.token_type), life = Number(body?.expires_in) * 1000, known = Number.isFinite(life) && life > 0, now = Date.now();
  if (!accessToken || (kind && kind.toLowerCase() !== "bearer")) throw new OAuthFailure("failed");
  return { accessToken, refreshToken: token(body?.refresh_token), expiresAt: known ? now + life : null, renewAt: known ? now + life - Math.min(60_000, life / 4) : null };
}

/** New tokens for old ones. null = the server no longer accepts this sign-in; a network problem throws. */
export async function refreshGrant(grant: OAuthGrant): Promise<OAuthGrant | null> {
  if (!grant.refreshToken) return null;
  const { ok, body } = await form(grant.tokenEndpoint, grant.client, { grant_type: "refresh_token", refresh_token: grant.refreshToken, resource: grant.resource });
  if (!ok) {
    if (["invalid_grant", "invalid_client", "unauthorized_client"].includes(text(body?.error) ?? "")) return null;
    throw new OAuthFailure("network");
  }
  const next = granted(body);
  return { ...grant, ...next, refreshToken: next.refreshToken ?? grant.refreshToken };
}
/** Tells the server that the tokens are not used any more; best effort. */
export async function revokeGrant(grant: OAuthGrant): Promise<void> {
  if (!grant.revocationEndpoint) return;
  for (const [value, hint] of [[grant.refreshToken, "refresh_token"], [grant.accessToken, "access_token"]] as const)
    if (value) await form(grant.revocationEndpoint, grant.client, { token: value, token_type_hint: hint }).catch(() => {});
}

const PAGE = {
  zh: { ok: ["已登录", "可以关闭此页面，回到 Fluxgate Agent。"], bad: ["登录未完成", "请回到 Fluxgate Agent 重试。"] },
  en: { ok: ["Signed in", "You can close this page and return to Fluxgate Agent."], bad: ["Sign-in was not completed", "Return to Fluxgate Agent and try again."] }
};
const page = (lang: "zh" | "en", ok: boolean): string => {
  const [title, body] = PAGE[lang][ok ? "ok" : "bad"];
  return `<!doctype html><html lang="${lang}"><meta charset="utf-8"><title>${title}</title><style>body{background:#161616;color:#eee;font:15px/1.6 system-ui,sans-serif;display:grid;place-items:center;height:100vh;margin:0;text-align:center}h1{font-size:20px;margin:0 0 8px}p{color:#aaa;margin:0}</style><div><h1>${title}</h1><p>${body}</p></div></html>`;
};
const same = (a: string, b: string): boolean => {
  const x = createHash("sha256").update(a).digest(), y = createHash("sha256").update(b).digest();
  return timingSafeEqual(x, y);
};

export interface SignIn {
  /** Opened in the user's browser. */
  authorizeUrl: string;
  /** Settles when the browser came back, the time ran out or the sign-in was cancelled. */
  done: Promise<OAuthGrant>;
  cancel(): void;
}
/** Starts a sign-in: listens on 127.0.0.1 for the browser's return and gives the address to open. */
export async function startSignIn(serverUrl: string, opts: { client?: { id: string; secret: string | null; port: number | null } | null; lang?: "zh" | "en"; timeoutMs?: number } = {}): Promise<SignIn> {
  const d = await discover(serverUrl), server: Server = createServer();
  await new Promise<void>((resolve, reject) => {
    server.once("error", () => reject(new OAuthFailure("callback_port")));
    server.listen(opts.client?.port ?? 0, "127.0.0.1", resolve);
  });
  const stop = () => { server.close(); setTimeout(() => server.closeAllConnections(), 500).unref(); };
  try {
    const { port } = server.address() as { port: number }, redirect = `http://127.0.0.1:${port}/callback`;
    const typed = opts.client?.id ? opts.client : null;
    const client: OAuthClient = typed
      ? { id: typed.id, secret: typed.secret, method: !typed.secret ? "none" : d.authMethods && !d.authMethods.includes("client_secret_basic") ? "client_secret_post" : "client_secret_basic", typed: true, port: typed.port }
      : await register(d, redirect);
    const state = randomBytes(24).toString("base64url"), verifier = randomBytes(48).toString("base64url"), url = new URL(d.authorizationEndpoint);
    for (const [k, v] of Object.entries({ response_type: "code", client_id: client.id, redirect_uri: redirect, code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256", state, resource: d.resource, ...(d.scope ? { scope: d.scope } : {}) })) url.searchParams.set(k, v);
    if (d.scope?.split(" ").includes("offline_access")) url.searchParams.set("prompt", "consent");
    let settle!: { ok(g: OAuthGrant): void; no(e: OAuthFailure): void }, used = false, ended = false;
    const done = new Promise<OAuthGrant>((ok, no) => { settle = { ok, no }; });
    done.catch(() => {});
    const timer = setTimeout(() => { ended = true; settle.no(new OAuthFailure("timeout")); stop(); }, opts.timeoutMs ?? FLOW_MS);
    timer.unref();
    server.on("request", (req, res) => void (async () => {
      const reply = (status: number, ok: boolean) => {
        res.writeHead(status, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer", "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'", connection: "close" });
        res.end(page(opts.lang ?? "en", ok));
      };
      const at = new URL(req.url ?? "/", redirect), q = at.searchParams;
      // Another page on this computer can call this address: without our state nothing happens and we go on waiting.
      if (req.method !== "GET" || req.headers.host !== `127.0.0.1:${port}` || at.pathname !== "/callback" || used || !same(q.get("state") ?? "", state)) return reply(400, false);
      used = true;
      try {
        const iss = q.get("iss");
        if (iss === null ? d.issRequired : bare(iss) !== bare(d.issuer)) throw new OAuthFailure("failed");
        if (q.has("error")) throw new OAuthFailure(q.get("error") === "access_denied" ? "denied" : "failed");
        const code = q.get("code");
        if (!code) throw new OAuthFailure("failed");
        const { ok, body } = await form(d.tokenEndpoint, client, { grant_type: "authorization_code", code, redirect_uri: redirect, code_verifier: verifier, resource: d.resource });
        if (!ok) throw new OAuthFailure("failed");
        const grant = { url: serverUrl, issuer: d.issuer, tokenEndpoint: d.tokenEndpoint, revocationEndpoint: d.revocationEndpoint, resource: d.resource, client, ...granted(body) };
        // Cancelled while the server was answering: nobody takes these tokens.
        if (ended) {
          void revokeGrant(grant).catch(() => {});
          throw new OAuthFailure("cancelled");
        }
        settle.ok(grant);
        reply(200, true);
      } catch (err) {
        settle.no(err instanceof OAuthFailure ? err : new OAuthFailure("failed"));
        reply(400, false);
      } finally {
        clearTimeout(timer);
        stop();
      }
    })().catch(() => {}));
    return { authorizeUrl: url.href, done, cancel: () => { ended = true; clearTimeout(timer); settle.no(new OAuthFailure("denied")); stop(); } };
  } catch (err) {
    stop();
    throw err;
  }
}
