// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { hostSecret } from "../host-secrets";

import { timingSafeEqual } from "node:crypto";
import { cors } from "hono/cors";
function securityOptionsFromEnv(env2, port3) {
  let token = hostSecret("FLUXGATE_STUDIO_API_TOKEN", env2)?.trim() || null;
  return { port: port3, token, desktop: env2.FLUXGATE_STUDIO_DESKTOP === "1" };
}
function isGuarded(opts) {
  return !!opts.token || !!opts.desktop;
}
function reject(c10, status2, reason, message) {
  return console.warn(`[security] ${status2} ${reason} ${c10.req.method} ${c10.req.path}`), c10.json({ code: status2, message, reason }, status2);
}
function requestHost(c10) {
  let header5 = c10.req.header("host");
  if (header5) return header5.trim().toLowerCase();
  try {
    return new URL(c10.req.url).host.toLowerCase();
  } catch {
    return "";
  }
}
function tokenMatches(given, expected) {
  if (!given) return !1;
  let a = Buffer.from(given, "utf8"), b = Buffer.from(expected, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}
function hasRequestBody(c10) {
  if (c10.req.header("transfer-encoding")) return !0;
  let len = c10.req.header("content-length");
  return len !== void 0 ? Number(len) > 0 : c10.req.raw.body !== null;
}
function mediaType(c10) {
  return (c10.req.header("content-type") || "").split(";")[0].trim().toLowerCase();
}
function localGuard(opts) {
  let allowedHosts = /* @__PURE__ */ new Set([`127.0.0.1:${opts.port}`, `localhost:${opts.port}`]), token = opts.token || null;
  return async (c10, next) => {
    let host = requestHost(c10);
    if (!allowedHosts.has(host))
      return reject(c10, 403, "forbidden_host", "Host \u4E0D\u88AB\u5141\u8BB8 / Host not allowed");
    let origin = c10.req.header("origin");
    if (origin !== void 0 && origin.trim().toLowerCase() !== `http://${host}`)
      return reject(c10, 403, "forbidden_origin", "\u8DE8\u7AD9\u8BF7\u6C42\u88AB\u62D2\u7EDD / Cross-origin request rejected");
    let path107 = c10.req.path;
    if (!(path107 === "/api" || path107.startsWith("/api/"))) return next();
    if (token && path107 !== HEALTH_PATH && !tokenMatches(c10.req.header(STUDIO_TOKEN_HEADER), token))
      return reject(c10, 401, "unauthorized", "\u672A\u6388\u6743\u7684\u8BF7\u6C42 / Unauthorized");
    if (BODY_METHODS.has(c10.req.method) && hasRequestBody(c10)) {
      let type = mediaType(c10), multipartOk = type === "multipart/form-data" && MULTIPART_ROUTES.some((re6) => re6.test(path107));
      if (type !== "application/json" && !multipartOk)
        return reject(c10, 415, "unsupported_media_type", "\u8BF7\u6C42\u4F53\u5FC5\u987B\u662F application/json / Request body must be application/json");
    }
    return next();
  };
}
function installSecurity(app36, opts) {
  if (!isGuarded(opts)) {
    app36.use("*", cors({ origin: DEV_CORS_ORIGINS, credentials: !0 }));
    return;
  }
  opts.token || console.warn("[security] \u684C\u9762\u6A21\u5F0F\u672A\u6536\u5230 FLUXGATE_STUDIO_API_TOKEN\uFF1A\u4ECD\u505A Host / Origin / Content-Type \u68C0\u67E5\uFF0C\u4F46\u4E0D\u6821\u9A8C\u53E3\u4EE4"), app36.use("*", localGuard(opts));
}
let STUDIO_TOKEN_HEADER, HEALTH_PATH, DEV_CORS_ORIGINS, MULTIPART_ROUTES, BODY_METHODS;


    STUDIO_TOKEN_HEADER = "X-Studio-Token", HEALTH_PATH = "/api/v1/health", DEV_CORS_ORIGINS = ["http://localhost:3013", "http://localhost:5679"], MULTIPART_ROUTES = [
      /^\/api\/v1\/upload\/(image|video|audio)$/,
      /^\/api\/v1\/characters\/\d+\/voice$/,
      /^\/api\/v1\/episodes\/\d+\/script\/upload$/,
      /^\/api\/v1\/covers\/\d+\/compose$/,
      /^\/api\/v1\/my-assets$/,
      // Round 8: 本地素材上传
      /^\/api\/v1\/workbench\/attachments$/
      // AI 工作台附件上传（ARCH §9.1，W1-WORKSPACE）
    ], BODY_METHODS = /* @__PURE__ */ new Set(["POST", "PUT", "PATCH", "DELETE"]);

export { BODY_METHODS, DEV_CORS_ORIGINS, HEALTH_PATH, MULTIPART_ROUTES, STUDIO_TOKEN_HEADER, hasRequestBody, installSecurity, isGuarded, localGuard, mediaType, reject, requestHost, securityOptionsFromEnv, tokenMatches };
