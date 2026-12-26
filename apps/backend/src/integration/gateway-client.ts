// Requests to the sub2api gateway made with the user's personal API key, and the classification of
// the gateway's own "entry" errors (the key check in front of every /v1 route).
import { FLUXGATE_SITE_ORIGIN } from "../workbench/contracts/site-urls";
import { RoutedHttpAgent, RoutedHttpsAgent, isDirect, routeTo } from "../utils/outbound-proxy";
import { certificatesVersion } from "../utils/own-certificates";
import http from "node:http";
import https from "node:https";
import { getStudioClientHeaders } from "./client-identity";

const REQUEST_TIMEOUT_MS = 3e4;

/**
 * Entry errors of sub2api that concern the key itself, with the HTTP status each is sent with. The body
 * is `{"code":"<CODE>","message":"…"}`; relayed model errors are `{"type":"error","error":{…}}` and
 * never match.
 */
const KEY_ENTRY_ERRORS: Readonly<Record<string, number>> = {
  INVALID_API_KEY: 401,
  API_KEY_REQUIRED: 401,
  API_KEY_DISABLED: 401,
  USER_NOT_FOUND: 401,
  USER_INACTIVE: 401,
  API_KEY_EXPIRED: 403
};

/** The entry error code of a gateway answer, or null when it is anything else. */
function keyEntryError(status: number, body: unknown): string | null {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const { code, message, type, error } = body as Record<string, unknown>;
  if (typeof code !== "string" || typeof message !== "string" || type !== undefined || error !== undefined) return null;
  return Object.hasOwn(KEY_ENTRY_ERRORS, code) && KEY_ENTRY_ERRORS[code] === status ? code : null;
}

/**
 * Whether an entry error means the stored key can no longer be used. API_KEY_REQUIRED only says that no
 * key arrived (for example a proxy removed the header): it proves nothing about the key.
 */
function isKeyDead(code: string | null): code is string {
  return code !== null && code !== "API_KEY_REQUIRED";
}

export interface GatewayResponse {
  status: number;
  ok: boolean;
  body: any;
  /** Set when the gateway refused the key at its entry. */
  entryError: string | null;
}

const MAX_ANSWER_BYTES = 32 * 1024 * 1024;
/** The same request through the proxy of this computer, or with the certificates of its network. */
function getThroughProxy(url: URL, headers: Record<string, string>, signal: AbortSignal): Promise<{ status: number; text: string }> {
  return new Promise((resolve, reject) => {
    const secure = url.protocol === "https:";
    const agent = new (secure ? RoutedHttpsAgent : RoutedHttpAgent)();
    const req = (secure ? https : http).request(url, { headers: { ...headers, "accept-encoding": "identity" }, agent, signal }, (res) => {
      const status = res.statusCode ?? 0;
      if (status >= 300 && status < 400) return void req.destroy(new Error("redirect refused"));
      const chunks: Buffer[] = [];
      let size = 0;
      res.on("data", (c: Buffer) => ((size += c.length) > MAX_ANSWER_BYTES ? req.destroy(new Error("answer too large")) : chunks.push(c)));
      res.on("error", reject);
      res.on("end", () => resolve({ status, text: Buffer.concat(chunks).toString("utf8") }));
    });
    req.on("error", reject).end();
  });
}

/** GET a JSON answer. Throws on a network failure or timeout. Redirects are refused: they would carry the key along. */
async function gatewayGet(path: string, opts: { key?: string; timeoutMs?: number } = {}): Promise<GatewayResponse> {
  const url = new URL(`${FLUXGATE_SITE_ORIGIN}${path}`);
  const headers = { Accept: "application/json", ...getStudioClientHeaders(), ...(opts.key ? { Authorization: `Bearer ${opts.key}` } : {}) };
  const signal = AbortSignal.timeout(opts.timeoutMs ?? REQUEST_TIMEOUT_MS);
  // With own certificates also when direct: fetch shows none of ours, and it resumes a TLS session after the authority
  // that made it valid was removed.
  if (certificatesVersion() || !isDirect(routeTo(url.hostname, "gateway"))) {
    const { status, text } = await getThroughProxy(url, headers, signal);
    let body: any = null;
    try {
      body = JSON.parse(text);
    } catch {}
    return { status, ok: status >= 200 && status < 300, body, entryError: keyEntryError(status, body) };
  }
  const res = await fetch(url, { headers, redirect: "error", signal });
  let body: any = null;
  try {
    body = await res.json();
  } catch {}
  return { status: res.status, ok: res.ok, body, entryError: keyEntryError(res.status, body) };
}

export { KEY_ENTRY_ERRORS, gatewayGet, isKeyDead, keyEntryError };
