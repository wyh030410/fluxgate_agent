// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { AUTH_ENDPOINTS } from "../contracts/auth";

import { createHash as createHash12, randomBytes as randomBytes3, timingSafeEqual as timingSafeEqual2 } from "node:crypto";
function isProxiedAuthMode(mode) {
  return mode === "fluxgate" || mode === "anthropic_key";
}
function newLeaseToken() {
  return `${LEASE_TOKEN_PREFIX}${randomBytes3(LEASE_TOKEN_BYTES).toString("base64url")}`;
}
function newLeaseId() {
  return randomBytes3(16).toString("base64url");
}
function hashToken(token) {
  return createHash12("sha256").update(token, "utf8").digest();
}
function tokenMatches2(presented, storedHash) {
  let h = hashToken(presented);
  return h.length === storedHash.length && timingSafeEqual2(h, storedHash);
}
function presentedTokens(headers) {
  let out2 = [], apiKey = headers["x-api-key"];
  apiKey !== void 0 && out2.push(...Array.isArray(apiKey) ? apiKey : [apiKey]);
  let auth = headers.authorization;
  if (auth !== void 0)
    for (let v10 of Array.isArray(auth) ? auth : [auth]) {
      let m = /^Bearer[ \t]+(\S+)[ \t]*$/i.exec(v10);
      out2.push(m ? m[1] : v10);
    }
  return out2.length > 0 ? out2 : null;
}
function splitLeaseScope(rawUrl) {
  let m = /^\/s\/([^/?#]+)(\/[^#]*)?$/.exec(rawUrl);
  return !m || !LEASE_ID_RE.test(m[1]) ? null : { leaseId: m[1], rest: m[2] ?? "/" };
}
function matchRoute(method, rest2) {
  let q10 = rest2.indexOf("?"), path107 = q10 === -1 ? rest2 : rest2.slice(0, q10), query = q10 === -1 ? "" : rest2.slice(q10 + 1), route = PROXY_ROUTES.find((r) => r.path === path107);
  if (!route || route.method !== method || q10 !== -1 && !query) return null;
  if (query)
    for (let part of query.split("&")) {
      if (!part) return null;
      let eq2 = part.indexOf("="), key = eq2 === -1 ? part : part.slice(0, eq2), value = eq2 === -1 ? "" : part.slice(eq2 + 1);
      if (!route.queryKeys.includes(key) || key === "beta" && value !== "true" || key !== "beta" && !/^[A-Za-z0-9_.:-]{1,200}$/.test(value)) return null;
    }
  return route;
}
function isLoopbackAddress(addr) {
  if (!addr) return !1;
  if (addr === "::1") return !0;
  let v44 = addr.startsWith("::ffff:") ? addr.slice(7) : addr;
  return /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(v44);
}
function isLoopbackHostHeader(host) {
  if (!host) return !1;
  let name40 = host.trim().toLowerCase();
  if (name40.startsWith("[")) {
    let end = name40.indexOf("]");
    if (end === -1) return !1;
    name40 = name40.slice(1, end);
  } else {
    let colon = name40.lastIndexOf(":");
    colon !== -1 && (name40 = name40.slice(0, colon));
  }
  return name40 === "127.0.0.1" || name40 === "localhost" || name40 === "::1";
}
function isLoopbackHttpUrl(u2) {
  return (u2.protocol === "http:" || u2.protocol === "https:") && (u2.hostname === "127.0.0.1" || u2.hostname === "localhost" || u2.hostname === "[::1]");
}
function checkUpstream(mode, baseUrl, packaged) {
  let u2;
  try {
    u2 = new URL(baseUrl);
  } catch {
    return null;
  }
  if (u2.username || u2.password || u2.search || u2.hash) return null;
  let fixed = AUTH_ENDPOINTS[mode];
  return fixed && u2.origin === fixed && (u2.pathname === "/" || u2.pathname === "") || !packaged && isLoopbackHttpUrl(u2) ? u2 : null;
}
function upstreamPath(base7, rest2) {
  return `${base7.pathname.replace(/\/+$/, "")}${rest2}`;
}
function connectionTokens(raw2) {
  let out2 = /* @__PURE__ */ new Set();
  for (let i = 0; i + 1 < raw2.length; i += 2)
    if (raw2[i].toLowerCase() === "connection")
      for (let t2 of raw2[i + 1].split(",")) t2.trim() && out2.add(t2.trim().toLowerCase());
  return out2;
}
function upstreamRequestHeaders(raw2, upstreamHost, credential) {
  let extra = connectionTokens(raw2), out2 = ["Host", upstreamHost], placed = !1, credentialPair = credential.kind === "bearer" ? ["authorization", `Bearer ${credential.token}`] : ["x-api-key", credential.key];
  for (let i = 0; i + 1 < raw2.length; i += 2) {
    let name40 = raw2[i], lower = name40.toLowerCase();
    if (CREDENTIAL_HEADERS.has(lower)) {
      placed || (out2.push(lower === credentialPair[0] ? name40 : credentialPair[0], credentialPair[1]), placed = !0);
      continue;
    }
    DROP_REQUEST_HEADERS.has(lower) || extra.has(lower) || out2.push(name40, raw2[i + 1]);
  }
  return placed || out2.push(credentialPair[0], credentialPair[1]), out2;
}
function downstreamResponseHeaders(raw2) {
  let extra = connectionTokens(raw2), out2 = [];
  for (let i = 0; i + 1 < raw2.length; i += 2) {
    let lower = raw2[i].toLowerCase();
    DROP_RESPONSE_HEADERS.has(lower) || extra.has(lower) || out2.push(raw2[i], raw2[i + 1]);
  }
  return out2;
}
function anthropicErrorBody(type, message) {
  return JSON.stringify({ type: "error", error: { type, message } });
}
let LEASE_TOKEN_PREFIX, LEASE_TOKEN_BYTES, LEASE_ID_RE, PROXY_ROUTES, DROP_REQUEST_HEADERS, CREDENTIAL_HEADERS, DROP_RESPONSE_HEADERS;

    LEASE_TOKEN_PREFIX = "wblp_", LEASE_TOKEN_BYTES = 32;
    LEASE_ID_RE = /^[A-Za-z0-9_-]{16,64}$/;
    PROXY_ROUTES = [
      { method: "POST", path: "/v1/messages", queryKeys: ["beta"] },
      { method: "POST", path: "/v1/messages/count_tokens", queryKeys: ["beta"] },
      { method: "GET", path: "/v1/models", queryKeys: ["beta", "limit", "after_id", "before_id"] }
    ];
    DROP_REQUEST_HEADERS = /* @__PURE__ */ new Set([
      "connection",
      "keep-alive",
      "proxy-connection",
      "proxy-authorization",
      "proxy-authenticate",
      "te",
      "trailer",
      "transfer-encoding",
      "upgrade",
      "expect",
      "host"
    ]), CREDENTIAL_HEADERS = /* @__PURE__ */ new Set(["authorization", "x-api-key"]), DROP_RESPONSE_HEADERS = /* @__PURE__ */ new Set([
      "connection",
      "keep-alive",
      "proxy-connection",
      "proxy-authenticate",
      "te",
      "trailer",
      "transfer-encoding",
      "upgrade"
    ]);

export { CREDENTIAL_HEADERS, DROP_REQUEST_HEADERS, DROP_RESPONSE_HEADERS, LEASE_ID_RE, LEASE_TOKEN_BYTES, LEASE_TOKEN_PREFIX, PROXY_ROUTES, anthropicErrorBody, checkUpstream, connectionTokens, downstreamResponseHeaders, hashToken, isLoopbackAddress, isLoopbackHostHeader, isLoopbackHttpUrl, isProxiedAuthMode, matchRoute, newLeaseId, newLeaseToken, presentedTokens, splitLeaseScope, tokenMatches2, upstreamPath, upstreamRequestHeaders };
