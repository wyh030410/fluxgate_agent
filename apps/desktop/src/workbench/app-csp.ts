// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import * as import_node_crypto15 from "node:crypto";
import * as import_node_fs13 from "node:fs";
import * as import_node_path21 from "node:path";
function inlineScripts(html) {
  const out = [];
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  let m;
  while (m = re.exec(html)) {
    if (/\bsrc\s*=/i.test(m[1] ?? "")) continue;
    out.push((m[2] ?? "").replace(/\r\n?/g, "\n"));
  }
  return out;
}
function scriptHashSource(body) {
  return `'sha256-${import_node_crypto15.default.createHash("sha256").update(body, "utf8").digest("base64")}'`;
}
function htmlFiles(dir, depth = 0, out = []) {
  if (depth > 4 || out.length >= 400) return out;
  let entries;
  try {
    entries = import_node_fs13.default.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const p = import_node_path21.default.join(dir, e.name);
    if (e.isFile() && /\.html?$/i.test(e.name)) out.push(p);
    else if (e.isDirectory() && e.name !== "_nuxt" && !e.name.startsWith(".")) htmlFiles(p, depth + 1, out);
    if (out.length >= 400) break;
  }
  return out;
}
function inlineScriptHashes(frontendDist) {
  const set = /* @__PURE__ */ new Set();
  for (const file of htmlFiles(frontendDist)) {
    let html = "";
    try {
      if (import_node_fs13.default.statSync(file).size > 4 * 1024 * 1024) continue;
      html = import_node_fs13.default.readFileSync(file, "utf8");
    } catch {
      continue;
    }
    for (const body of inlineScripts(html)) if (body.trim()) set.add(scriptHashSource(body));
  }
  return [...set].sort();
}
function buildAppCsp(o) {
  const ws = `ws://127.0.0.1:${o.port}`;
  return [
    "default-src 'self'",
    `script-src 'self'${o.scriptHashes.length ? ` ${o.scriptHashes.join(" ")}` : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: fluxgate-preview:",
    "media-src 'self' data: blob: fluxgate-preview: https:",
    "font-src 'self' data:",
    `connect-src 'self' ${ws} fluxgate-preview:`,
    "frame-src 'self' fluxgate-preview: blob:",
    "worker-src 'self' blob:",
    "child-src 'self' blob:",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'"
  ].join("; ");
}
var STATIC_DOCUMENT_CSP = "sandbox; default-src 'none'; img-src 'self' data:; media-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; frame-ancestors 'self'";
var STATIC_PATH = /^\/static[^/]*(?:\/|$)/i;
function cspKindFor(details, appOrigin) {
  if (details.resourceType !== "mainFrame" && details.resourceType !== "subFrame") return null;
  try {
    const u = new URL(details.url);
    if (u.origin !== new URL(appOrigin).origin) return null;
    let p = u.pathname;
    try {
      p = decodeURIComponent(p);
    } catch {
      return "static";
    }
    return STATIC_PATH.test(u.pathname) || STATIC_PATH.test(p.replace(/\\/g, "/")) ? "static" : "app";
  } catch {
    return null;
  }
}
function withCsp(headers, policy) {
  const out = {};
  for (const [k, v] of Object.entries(headers ?? {})) {
    const lower = k.toLowerCase();
    if (lower === "content-security-policy" || lower === "content-security-policy-report-only") continue;
    out[k] = Array.isArray(v) ? v : [String(v)];
  }
  out["Content-Security-Policy"] = [policy];
  return out;
}
function installAppCsp(ses, ctx) {
  let cache = null;
  const hashes = () => {
    const dist = ctx.getFrontendDist();
    if (!dist) return [];
    let mtimeMs = -1;
    try {
      mtimeMs = import_node_fs13.default.statSync(import_node_path21.default.join(dist, "index.html")).mtimeMs;
    } catch {
    }
    if (!cache || cache.dist !== dist || cache.mtimeMs !== mtimeMs) {
      cache = { dist, mtimeMs, hashes: inlineScriptHashes(dist) };
      try {
        ctx.log?.(`app CSP: ${cache.hashes.length} inline script hash(es)`);
      } catch {
      }
    }
    return cache.hashes;
  };
  const policy = () => {
    let port = 0;
    try {
      port = Number(new URL(ctx.getAppOrigin()).port) || 0;
    } catch {
    }
    return buildAppCsp({ port, scriptHashes: hashes() });
  };
  ses.webRequest.onHeadersReceived((details, callback) => {
    try {
      const kind = cspKindFor(details, ctx.getAppOrigin());
      if (!kind) {
        callback({});
        return;
      }
      callback({ responseHeaders: withCsp(details.responseHeaders, kind === "static" ? STATIC_DOCUMENT_CSP : policy()) });
    } catch {
      callback({});
    }
  });
  return { policy };
}

export { STATIC_DOCUMENT_CSP, STATIC_PATH, buildAppCsp, cspKindFor, htmlFiles, inlineScriptHashes, inlineScripts, installAppCsp, scriptHashSource, withCsp };
