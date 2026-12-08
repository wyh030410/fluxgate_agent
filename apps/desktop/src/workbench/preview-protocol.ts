// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { canonicalizeLocalPath, isInsidePath, samePath } from "./canonical-path";
import { isWorkbenchSender } from "./folders";

import * as import_node_crypto8 from "node:crypto";
import * as import_node_fs7 from "node:fs";
import * as import_promises5 from "node:fs/promises";
import * as import_node_path10 from "node:path";
import * as import_node_stream from "node:stream";
/* ---- */
var WORKBENCH_PREVIEW_SCHEME = "fluxgate-preview";
var OPEN_WORKBENCH_PREVIEW = "studio:workbench:preview-open";
var READ_WORKBENCH_PREVIEW = "studio:workbench:preview-read";
var REVOKE_WORKBENCH_PREVIEW = "studio:workbench:preview-revoke";
var PREVIEW_HANDLE_TTL_MS = 30 * 60 * 1e3;
var PREVIEW_READ_MAX_BYTES = 64 * 1024 * 1024;
var HTML_EXTENSIONS = /* @__PURE__ */ new Set([".html", ".htm"]);
var PDF_EXTENSIONS = /* @__PURE__ */ new Set([".pdf"]);
var IMAGE_EXTENSIONS = /* @__PURE__ */ new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".svg",
  ".bmp",
  ".ico",
  ".avif"
]);
var VIDEO_EXTENSIONS = /* @__PURE__ */ new Set([
  ".mp4",
  ".webm",
  ".ogg",
  ".ogv",
  ".mov",
  ".m4v"
]);
var HTML_SUBRESOURCE_EXTENSIONS = /* @__PURE__ */ new Set([
  ...HTML_EXTENSIONS,
  ...PDF_EXTENSIONS,
  ...IMAGE_EXTENSIONS,
  ...VIDEO_EXTENSIONS,
  ".css",
  ".js",
  ".mjs",
  ".cjs",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".eot",
  ".mp3",
  ".wav"
]);
var MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".cjs": "text/javascript; charset=utf-8",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml; charset=utf-8",
  ".bmp": "image/bmp",
  ".ico": "image/x-icon",
  ".avif": "image/avif",
  ".mp4": "video/mp4",
  ".m4v": "video/mp4",
  ".webm": "video/webm",
  ".ogg": "video/ogg",
  ".ogv": "video/ogg",
  ".mov": "video/quicktime",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".otf": "font/otf",
  ".eot": "application/vnd.ms-fontobject"
};
var PATHS_CASE_INSENSITIVE = process.platform === "win32";
function classifyPreviewExtension(extInput) {
  const ext = extInput.toLowerCase();
  const mimeType = MIME_TYPES[ext] ?? "application/octet-stream";
  if (HTML_EXTENSIONS.has(ext)) return { kind: "html", mimeType };
  if (PDF_EXTENSIONS.has(ext)) return { kind: "pdf", mimeType };
  if (IMAGE_EXTENSIONS.has(ext)) return { kind: "image", mimeType };
  if (VIDEO_EXTENSIONS.has(ext)) return { kind: "video", mimeType };
  return null;
}
function previewPathsEqual(a, b, caseInsensitive = PATHS_CASE_INSENSITIVE) {
  const normA = import_node_path10.default.resolve(a);
  const normB = import_node_path10.default.resolve(b);
  return caseInsensitive ? normA.toLowerCase() === normB.toLowerCase() : normA === normB;
}
function previewPathInsideRoot(root, candidate, caseInsensitive = PATHS_CASE_INSENSITIVE) {
  const normRoot = import_node_path10.default.resolve(root);
  const normCandidate = import_node_path10.default.resolve(candidate);
  if (previewPathsEqual(normCandidate, normRoot, caseInsensitive)) return true;
  const rootWithSep = normRoot.endsWith(import_node_path10.default.sep) ? normRoot : normRoot + import_node_path10.default.sep;
  return caseInsensitive ? normCandidate.toLowerCase().startsWith(rootWithSep.toLowerCase()) : normCandidate.startsWith(rootWithSep);
}
function isBlockedPreviewRelativePath(relPath) {
  const normalized = relPath.replace(/\\/g, "/").replace(/^\/+/, "").toLowerCase();
  if (!normalized) return true;
  const segments = normalized.split("/").filter(Boolean);
  if (segments.some((seg) => seg === ".git" || seg === ".claude" || seg === ".env" || seg.startsWith(".env."))) {
    return true;
  }
  const base = segments[segments.length - 1] ?? "";
  if (base === ".mcp.json" || base.endsWith(".map")) {
    return true;
  }
  return false;
}
function isBlockedPreviewRealPath(realRoot, realTarget) {
  let root;
  let target;
  try {
    root = canonicalizeLocalPath(realRoot);
    target = canonicalizeLocalPath(realTarget);
  } catch {
    return true;
  }
  if (!isInsidePath(root, target) || samePath(root, target)) return true;
  return isBlockedPreviewRelativePath(import_node_path10.default.relative(root, target));
}
function resolvePreviewCandidatePath(workspaceRoot, targetPath, caseInsensitive = PATHS_CASE_INSENSITIVE) {
  if (typeof workspaceRoot !== "string" || typeof targetPath !== "string") {
    return { ok: false, error: "INVALID_ARGUMENT" };
  }
  const trimmedRoot = workspaceRoot.trim();
  const trimmedTarget = targetPath.trim();
  if (!trimmedRoot || !trimmedTarget) {
    return { ok: false, error: "INVALID_ARGUMENT" };
  }
  if (trimmedRoot.includes("\0") || trimmedTarget.includes("\0") || /[\x00-\x1f]/.test(trimmedRoot) || /[\x00-\x1f]/.test(trimmedTarget)) {
    return { ok: false, error: "WORKSPACE_PATH_OUTSIDE" };
  }
  if (/^(?:\\\\|\/\/)/.test(trimmedRoot) || /^(?:\\\\|\/\/)/.test(trimmedTarget)) {
    return { ok: false, error: "WORKSPACE_PATH_OUTSIDE" };
  }
  const rootResolved = import_node_path10.default.resolve(trimmedRoot);
  const isAbsTarget = import_node_path10.default.isAbsolute(trimmedTarget) || /^[A-Za-z]:[\\/]/.test(trimmedTarget);
  if (!isAbsTarget) {
    const rawSegments = trimmedTarget.split(/[/\\]+/).filter((s) => s.length > 0 && s !== ".");
    if (rawSegments.length === 0) {
      return { ok: false, error: "INVALID_ARGUMENT" };
    }
    if (rawSegments.includes("..") || rawSegments.some((s) => s.includes(":"))) {
      return { ok: false, error: "WORKSPACE_PATH_OUTSIDE" };
    }
    const absolutePath2 = import_node_path10.default.resolve(rootResolved, ...rawSegments);
    if (!previewPathInsideRoot(rootResolved, absolutePath2, caseInsensitive) || previewPathsEqual(rootResolved, absolutePath2, caseInsensitive)) {
      return { ok: false, error: "WORKSPACE_PATH_OUTSIDE" };
    }
    const relativePath2 = rawSegments.join("/");
    if (isBlockedPreviewRelativePath(relativePath2)) {
      return { ok: false, error: "FORBIDDEN" };
    }
    return { ok: true, relativePath: relativePath2, absolutePath: absolutePath2 };
  }
  const rawParts = trimmedTarget.split(/[/\\]+/).filter(Boolean);
  if (rawParts.includes("..")) {
    return { ok: false, error: "WORKSPACE_PATH_OUTSIDE" };
  }
  const absolutePath = import_node_path10.default.resolve(trimmedTarget);
  if (!previewPathInsideRoot(rootResolved, absolutePath, caseInsensitive) || previewPathsEqual(rootResolved, absolutePath, caseInsensitive)) {
    return { ok: false, error: "WORKSPACE_PATH_OUTSIDE" };
  }
  const relNative = import_node_path10.default.relative(rootResolved, absolutePath);
  const relSegments = relNative.split(/[/\\]+/).filter((s) => s.length > 0 && s !== ".");
  if (relSegments.length === 0 || relSegments.includes("..") || import_node_path10.default.isAbsolute(relNative)) {
    return { ok: false, error: "WORKSPACE_PATH_OUTSIDE" };
  }
  const relativePath = relSegments.join("/");
  if (isBlockedPreviewRelativePath(relativePath)) {
    return { ok: false, error: "FORBIDDEN" };
  }
  return { ok: true, relativePath, absolutePath };
}
function buildPreviewUrl(handleId, relativePath) {
  if (!/^[0-9a-f]{48}$/.test(handleId)) {
    throw new Error("Invalid preview handleId");
  }
  const cleaned = relativePath.replace(/\\/g, "/").replace(/^\/+/, "");
  const encodedSegments = cleaned.split("/").filter(Boolean).map((seg) => encodeURIComponent(seg));
  return `${WORKBENCH_PREVIEW_SCHEME}://${handleId}/${encodedSegments.join("/")}`;
}
function parseRangeHeader(header, size) {
  if (!header) return null;
  const match = /^bytes=(.*)$/i.exec(header.trim());
  if (!match) return null;
  const spec = match[1].trim();
  if (!spec || spec.includes(",")) return null;
  const parts = /^(\d*)-(\d*)$/.exec(spec);
  if (!parts) return null;
  const [, rawStart, rawEnd] = parts;
  if (!rawStart && !rawEnd) return null;
  if (size <= 0) return "unsatisfiable";
  let start;
  let end;
  if (!rawStart) {
    const suffixLength = Number(rawEnd);
    if (!Number.isFinite(suffixLength) || suffixLength <= 0) return "unsatisfiable";
    start = Math.max(0, size - suffixLength);
    end = size - 1;
  } else {
    start = Number(rawStart);
    if (!Number.isFinite(start) || start >= size) return "unsatisfiable";
    end = rawEnd ? Math.min(Number(rawEnd), size - 1) : size - 1;
    if (!Number.isFinite(end) || end < start) return "unsatisfiable";
  }
  return { start, end };
}
function ensureUtf8HtmlResponse(absolutePath, response, options = {}) {
  if (!HTML_EXTENSIONS.has(import_node_path10.default.extname(absolutePath).toLowerCase())) {
    return response;
  }
  const headers = new Headers(response.headers);
  headers.set("Content-Type", "text/html; charset=utf-8");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Cache-Control", "no-store");
  if (options.disableScripts) {
    headers.set(
      "Content-Security-Policy",
      "sandbox; default-src 'none'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; media-src 'self' data: blob:;"
    );
  } else if (options.remoteRestricted) {
    headers.set(
      "Content-Security-Policy",
      "sandbox allow-scripts; default-src 'none'; script-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self' data:; media-src 'self' data: blob:;"
    );
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}
function createPreviewHandleStore(options = {}) {
  const now = options.now ?? Date.now;
  const ttlMs = options.ttlMs ?? PREVIEW_HANDLE_TTL_MS;
  const handles = /* @__PURE__ */ new Map();
  const allowedRootsByAccount = /* @__PURE__ */ new Map();
  function addWorkspaceRoot(accountId, rootPath) {
    if (!accountId || !rootPath) return;
    let set = allowedRootsByAccount.get(accountId);
    if (!set) {
      set = /* @__PURE__ */ new Set();
      allowedRootsByAccount.set(accountId, set);
    }
    set.add(import_node_path10.default.resolve(rootPath));
  }
  function removeWorkspaceRoot(accountId, rootPath) {
    const set = allowedRootsByAccount.get(accountId);
    if (!set) return;
    const target = import_node_path10.default.resolve(rootPath);
    for (const existing of [...set]) {
      if (previewPathsEqual(existing, target)) {
        set.delete(existing);
      }
    }
    for (const [id, record] of handles) {
      if (record.accountId === accountId && previewPathsEqual(record.workspaceRoot, target)) {
        handles.delete(id);
      }
    }
  }
  function clearWorkspaceRoots(accountId) {
    if (accountId) {
      allowedRootsByAccount.delete(accountId);
      for (const [id, record] of handles) {
        if (record.accountId === accountId) handles.delete(id);
      }
    } else {
      allowedRootsByAccount.clear();
      handles.clear();
    }
  }
  async function checkRootAuthorized(accountId, rootResolved, sessionId) {
    const set = allowedRootsByAccount.get(accountId);
    if (set) {
      for (const allowed of set) {
        if (previewPathsEqual(allowed, rootResolved)) return true;
      }
    }
    if (options.isWorkspaceAuthorized) {
      return Boolean(await options.isWorkspaceAuthorized(accountId, rootResolved, sessionId));
    }
    return false;
  }
  function pruneExpired() {
    const current2 = now();
    for (const [id, rec] of handles) {
      if (current2 > rec.expiresAt) {
        handles.delete(id);
      }
    }
  }
  async function issue(accountId, req) {
    pruneExpired();
    if (typeof accountId !== "string" || !accountId || accountId.length > 256) {
      return { ok: false, error: "FORBIDDEN" };
    }
    if (!req || typeof req !== "object") {
      return { ok: false, error: "INVALID_ARGUMENT" };
    }
    const candidate = resolvePreviewCandidatePath(req.workspaceRoot, req.targetPath);
    if (!candidate.ok) {
      return candidate;
    }
    const rootResolved = import_node_path10.default.resolve(req.workspaceRoot);
    const authorized = await checkRootAuthorized(accountId, rootResolved, req.sessionId);
    if (!authorized) {
      return { ok: false, error: "FORBIDDEN" };
    }
    const ext = import_node_path10.default.extname(candidate.absolutePath).toLowerCase();
    const classified = classifyPreviewExtension(ext);
    if (!classified) {
      return { ok: false, error: "UNSUPPORTED_TYPE" };
    }
    let realWorkspaceRoot;
    try {
      realWorkspaceRoot = await (0, import_promises5.realpath)(rootResolved);
    } catch {
      return { ok: false, error: "FORBIDDEN" };
    }
    try {
      await (0, import_promises5.lstat)(candidate.absolutePath);
    } catch (err) {
      const code = err.code;
      if (code === "ENOENT" || code === "ENOTDIR") return { ok: false, error: "NOT_FOUND" };
      if (code === "EACCES" || code === "EPERM") return { ok: false, error: "PERMISSION_DENIED" };
      return { ok: false, error: "IO_ERROR" };
    }
    let entryRealPath;
    try {
      entryRealPath = await (0, import_promises5.realpath)(candidate.absolutePath);
    } catch (err) {
      const code = err.code;
      if (code === "ENOENT" || code === "ENOTDIR") return { ok: false, error: "NOT_FOUND" };
      if (code === "EACCES" || code === "EPERM") return { ok: false, error: "PERMISSION_DENIED" };
      return { ok: false, error: "IO_ERROR" };
    }
    if (!previewPathInsideRoot(realWorkspaceRoot, entryRealPath) || previewPathsEqual(realWorkspaceRoot, entryRealPath)) {
      return { ok: false, error: "WORKSPACE_PATH_OUTSIDE" };
    }
    if (isBlockedPreviewRealPath(realWorkspaceRoot, entryRealPath)) {
      return { ok: false, error: "FORBIDDEN" };
    }
    let st;
    try {
      st = await (0, import_promises5.stat)(entryRealPath);
      if (!st.isFile()) {
        return { ok: false, error: "NOT_A_FILE" };
      }
      await (0, import_promises5.access)(entryRealPath, import_node_fs7.constants.R_OK);
    } catch (err) {
      const code = err.code;
      if (code === "ENOENT" || code === "ENOTDIR") return { ok: false, error: "NOT_FOUND" };
      if (code === "EACCES" || code === "EPERM") return { ok: false, error: "PERMISSION_DENIED" };
      return { ok: false, error: "IO_ERROR" };
    }
    const handleId = (0, import_node_crypto8.randomBytes)(24).toString("hex");
    const issuedAt = now();
    const expiresAt = issuedAt + ttlMs;
    const allowSubresources = req.allowSubresources ?? classified.kind === "html";
    const record = {
      handleId,
      accountId,
      sessionId: req.sessionId ?? null,
      projectId: req.projectId ?? null,
      workspaceRoot: rootResolved,
      realWorkspaceRoot,
      entryRelPath: candidate.relativePath,
      entryRealPath,
      kind: classified.kind,
      mimeType: classified.mimeType,
      size: st.size,
      mtimeMs: st.mtimeMs,
      issuedAt,
      expiresAt,
      allowSubresources,
      remoteRestricted: Boolean(req.remoteRestricted),
      disableScripts: Boolean(req.disableScripts)
    };
    handles.set(handleId, record);
    return {
      ok: true,
      handleId,
      url: buildPreviewUrl(handleId, candidate.relativePath),
      kind: classified.kind,
      mimeType: classified.mimeType,
      fileName: import_node_path10.default.posix.basename(candidate.relativePath),
      relativePath: candidate.relativePath,
      size: st.size,
      mtimeMs: st.mtimeMs,
      expiresAt
    };
  }
  function getHandle(handleId, expectedAccountId) {
    pruneExpired();
    if (typeof handleId !== "string" || !/^[0-9a-f]{48}$/.test(handleId)) return null;
    const record = handles.get(handleId);
    if (!record) return null;
    if (expectedAccountId !== void 0 && record.accountId !== expectedAccountId) return null;
    return record;
  }
  function revoke(handleId, expectedAccountId) {
    if (typeof handleId !== "string") return false;
    const record = handles.get(handleId);
    if (!record) return false;
    if (expectedAccountId !== void 0 && record.accountId !== expectedAccountId) return false;
    return handles.delete(handleId);
  }
  function revokeBySession(sessionId) {
    let removed = 0;
    for (const [id, rec] of handles) {
      if (rec.sessionId === sessionId) {
        handles.delete(id);
        removed++;
      }
    }
    return removed;
  }
  async function readHandleBytes(accountId, req) {
    if (!req || typeof req !== "object" || typeof req.handleId !== "string") {
      return { ok: false, error: "INVALID_ARGUMENT" };
    }
    const record = getHandle(req.handleId, accountId);
    if (!record) {
      return { ok: false, error: "NOT_FOUND" };
    }
    if (!await checkRootAuthorized(record.accountId, record.workspaceRoot, record.sessionId)) {
      return { ok: false, error: "FORBIDDEN" };
    }
    let realRoot;
    let realTarget;
    try {
      realRoot = await (0, import_promises5.realpath)(record.workspaceRoot);
      realTarget = await (0, import_promises5.realpath)(import_node_path10.default.resolve(record.workspaceRoot, ...record.entryRelPath.split("/")));
    } catch (err) {
      const code = err.code;
      if (code === "ENOENT" || code === "ENOTDIR") return { ok: false, error: "NOT_FOUND" };
      if (code === "EACCES" || code === "EPERM") return { ok: false, error: "PERMISSION_DENIED" };
      return { ok: false, error: "IO_ERROR" };
    }
    if (!previewPathInsideRoot(realRoot, realTarget) || previewPathsEqual(realRoot, realTarget)) {
      return { ok: false, error: "WORKSPACE_PATH_OUTSIDE" };
    }
    if (isBlockedPreviewRealPath(realRoot, realTarget)) {
      return { ok: false, error: "FORBIDDEN" };
    }
    try {
      const st = await (0, import_promises5.stat)(realTarget);
      if (!st.isFile()) return { ok: false, error: "NOT_A_FILE" };
      if (st.size > PREVIEW_READ_MAX_BYTES && req.length === void 0) {
        return { ok: false, error: "TOO_LARGE" };
      }
      const buf = await (0, import_promises5.readFile)(realTarget);
      const offset = Math.max(0, Math.min(req.offset ?? 0, buf.length));
      const maxLen = Math.min(req.length ?? buf.length - offset, PREVIEW_READ_MAX_BYTES);
      const slice = buf.subarray(offset, offset + maxLen);
      return {
        ok: true,
        data: new Uint8Array(slice.buffer, slice.byteOffset, slice.byteLength),
        size: buf.length,
        mimeType: record.mimeType,
        eof: offset + slice.byteLength >= buf.length
      };
    } catch (err) {
      const code = err.code;
      if (code === "ENOENT") return { ok: false, error: "NOT_FOUND" };
      if (code === "EACCES" || code === "EPERM") return { ok: false, error: "PERMISSION_DENIED" };
      return { ok: false, error: "IO_ERROR" };
    }
  }
  function hasForbiddenTokenInUrl(rawUrl, parsed) {
    const forbiddenTokens = options.getForbiddenTokens ? [...options.getForbiddenTokens()] : [];
    for (const token of forbiddenTokens) {
      if (token && token.length >= 8 && rawUrl.includes(token)) {
        return true;
      }
    }
    for (const key of parsed.searchParams.keys()) {
      if (/^(?:token|api[_-]?token|studio[_-]?token|x-studio-token|auth|secret|key)$/i.test(key)) {
        return true;
      }
    }
    return false;
  }
  async function handleRequest(request3) {
    try {
      const method = (request3.method || "GET").toUpperCase();
      if (method !== "GET" && method !== "HEAD") {
        return new Response("Method not allowed", { status: 405 });
      }
      let url;
      try {
        url = new URL(request3.url);
      } catch {
        return new Response("Bad request", { status: 400 });
      }
      if (url.protocol !== `${WORKBENCH_PREVIEW_SCHEME}:`) {
        return new Response("Bad request", { status: 400 });
      }
      if (url.username || url.password) {
        return new Response("Credentials in preview URL are forbidden", { status: 400 });
      }
      if (hasForbiddenTokenInUrl(request3.url, url)) {
        return new Response("Token in preview URL is forbidden", { status: 403 });
      }
      const handleId = url.host.toLowerCase();
      const record = getHandle(handleId);
      if (!record) {
        return new Response("Not found", { status: 404 });
      }
      if (!await checkRootAuthorized(record.accountId, record.workspaceRoot, record.sessionId)) {
        return new Response("Forbidden", { status: 403 });
      }
      const rawPathname = url.pathname.replace(/^\/+/, "");
      let requestedRelPath;
      if (!rawPathname) {
        requestedRelPath = record.entryRelPath;
      } else {
        const rawSegments = rawPathname.split("/").filter(Boolean);
        const decodedSegments = [];
        for (const seg of rawSegments) {
          let decoded;
          try {
            decoded = decodeURIComponent(seg);
          } catch {
            return new Response("Bad request", { status: 400 });
          }
          if (!decoded || decoded === "." || decoded === ".." || decoded.includes("/") || decoded.includes("\\") || decoded.includes("\0")) {
            return new Response("Forbidden", { status: 403 });
          }
          decodedSegments.push(decoded);
        }
        requestedRelPath = decodedSegments.join("/");
      }
      if (!record.allowSubresources && requestedRelPath !== record.entryRelPath) {
        return new Response("Forbidden", { status: 403 });
      }
      if (isBlockedPreviewRelativePath(requestedRelPath)) {
        return new Response("Forbidden", { status: 403 });
      }
      const candidate = resolvePreviewCandidatePath(record.workspaceRoot, requestedRelPath);
      if (!candidate.ok) {
        return new Response("Forbidden", { status: 403 });
      }
      const ext = import_node_path10.default.extname(candidate.absolutePath).toLowerCase();
      if (!HTML_SUBRESOURCE_EXTENSIONS.has(ext)) {
        return new Response("Forbidden", { status: 403 });
      }
      let realRoot;
      try {
        realRoot = await (0, import_promises5.realpath)(record.workspaceRoot);
      } catch {
        return new Response("Forbidden", { status: 403 });
      }
      let realTarget;
      try {
        realTarget = await (0, import_promises5.realpath)(candidate.absolutePath);
      } catch (err) {
        const code = err.code;
        if (code === "ENOENT" || code === "ENOTDIR") return new Response("Not found", { status: 404 });
        if (code === "EACCES" || code === "EPERM") return new Response("Forbidden", { status: 403 });
        return new Response("Internal error", { status: 500 });
      }
      if (!previewPathInsideRoot(realRoot, realTarget) || previewPathsEqual(realRoot, realTarget)) {
        return new Response("Forbidden", { status: 403 });
      }
      if (isBlockedPreviewRealPath(realRoot, realTarget)) {
        return new Response("Forbidden", { status: 403 });
      }
      let st;
      try {
        st = await (0, import_promises5.stat)(realTarget);
        if (!st.isFile()) return new Response("Forbidden", { status: 403 });
        await (0, import_promises5.access)(realTarget, import_node_fs7.constants.R_OK);
      } catch (err) {
        const code = err.code;
        if (code === "ENOENT" || code === "ENOTDIR") return new Response("Not found", { status: 404 });
        if (code === "EACCES" || code === "EPERM") return new Response("Forbidden", { status: 403 });
        return new Response("Internal error", { status: 500 });
      }
      const contentType = MIME_TYPES[ext] ?? "application/octet-stream";
      const rangeHeader = request3.headers.get("range");
      const range = parseRangeHeader(rangeHeader, st.size);
      if (range === "unsatisfiable") {
        return new Response(null, {
          status: 416,
          headers: {
            "Content-Range": `bytes */${st.size}`,
            "Accept-Ranges": "bytes",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff"
          }
        });
      }
      if (range) {
        const { start, end } = range;
        const body2 = method === "HEAD" ? null : import_node_stream.Readable.toWeb((0, import_node_fs7.createReadStream)(realTarget, { start, end }));
        return new Response(body2, {
          status: 206,
          headers: {
            "Content-Type": contentType,
            "Content-Length": String(end - start + 1),
            "Content-Range": `bytes ${start}-${end}/${st.size}`,
            "Accept-Ranges": "bytes",
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff"
          }
        });
      }
      const body = method === "HEAD" || st.size === 0 ? null : import_node_stream.Readable.toWeb((0, import_node_fs7.createReadStream)(realTarget));
      const baseResponse = new Response(body, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Content-Length": String(st.size),
          "Accept-Ranges": "bytes",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff"
        }
      });
      return ensureUtf8HtmlResponse(realTarget, baseResponse, {
        remoteRestricted: record.remoteRestricted,
        disableScripts: record.disableScripts
      });
    } catch {
      return new Response("Internal error", { status: 500 });
    }
  }
  return {
    addWorkspaceRoot,
    removeWorkspaceRoot,
    clearWorkspaceRoots,
    issue,
    getHandle,
    revoke,
    revokeBySession,
    readHandleBytes,
    handleRequest
  };
}
function registerPreviewSchemeAsPrivileged(protocolMod) {
  protocolMod.registerSchemesAsPrivileged([
    {
      scheme: WORKBENCH_PREVIEW_SCHEME,
      privileges: {
        standard: true,
        secure: true,
        supportFetchAPI: true,
        bypassCSP: false,
        corsEnabled: true,
        stream: true,
        codeCache: true
      }
    }
  ]);
}
function registerPreviewProtocol(ctx) {
  let disposed = false;
  const sessionsWithHandler = /* @__PURE__ */ new WeakSet();
  const trusted = (event) => {
    try {
      return ctx.verifySender ? ctx.verifySender(event) : isWorkbenchSender(event, ctx);
    } catch {
      return false;
    }
  };
  if (ctx.protocol) {
    const alreadyHandled = typeof ctx.protocol.isProtocolHandled === "function" ? ctx.protocol.isProtocolHandled(WORKBENCH_PREVIEW_SCHEME) : false;
    if (!alreadyHandled) {
      ctx.protocol.handle(WORKBENCH_PREVIEW_SCHEME, (req) => ctx.store.handleRequest(req));
    }
  }
  ctx.ipcMain.handle(OPEN_WORKBENCH_PREVIEW, async (event, ...args) => {
    if (disposed || !trusted(event)) return { ok: false, error: "FORBIDDEN" };
    if (args.length !== 1 || !args[0] || typeof args[0] !== "object" || Array.isArray(args[0])) {
      return { ok: false, error: "INVALID_ARGUMENT" };
    }
    try {
      const accountId = await ctx.getAccountId();
      if (disposed || !trusted(event) || typeof accountId !== "string" || !accountId || accountId.length > 256) {
        return { ok: false, error: "FORBIDDEN" };
      }
      const req = args[0];
      const result = await ctx.store.issue(accountId, req);
      const accountAfter = await ctx.getAccountId();
      if (disposed || !trusted(event) || accountId !== accountAfter) {
        if (result.ok) ctx.store.revoke(result.handleId);
        return { ok: false, error: "FORBIDDEN" };
      }
      return result;
    } catch {
      return { ok: false, error: "IO_ERROR" };
    }
  });
  ctx.ipcMain.handle(READ_WORKBENCH_PREVIEW, async (event, ...args) => {
    if (disposed || !trusted(event)) return { ok: false, error: "FORBIDDEN" };
    if (args.length !== 1 || !args[0] || typeof args[0] !== "object" || Array.isArray(args[0])) {
      return { ok: false, error: "INVALID_ARGUMENT" };
    }
    try {
      const accountId = await ctx.getAccountId();
      if (disposed || !trusted(event) || typeof accountId !== "string" || !accountId || accountId.length > 256) {
        return { ok: false, error: "FORBIDDEN" };
      }
      const req = args[0];
      const result = await ctx.store.readHandleBytes(accountId, req);
      const accountAfter = await ctx.getAccountId();
      if (disposed || !trusted(event) || accountId !== accountAfter) {
        return { ok: false, error: "FORBIDDEN" };
      }
      return result;
    } catch {
      return { ok: false, error: "IO_ERROR" };
    }
  });
  ctx.ipcMain.handle(REVOKE_WORKBENCH_PREVIEW, async (event, ...args) => {
    if (disposed || !trusted(event)) return { ok: false, error: "FORBIDDEN" };
    if (args.length !== 1 || typeof args[0] !== "string" || !args[0]) {
      return { ok: false, error: "INVALID_ARGUMENT" };
    }
    try {
      const accountId = await ctx.getAccountId();
      if (disposed || !trusted(event) || typeof accountId !== "string" || !accountId) {
        return { ok: false, error: "FORBIDDEN" };
      }
      const removed = ctx.store.revoke(args[0], accountId);
      return { ok: removed };
    } catch {
      return { ok: false, error: "IO_ERROR" };
    }
  });
  return () => {
    disposed = true;
    ctx.ipcMain.removeHandler(OPEN_WORKBENCH_PREVIEW);
    ctx.ipcMain.removeHandler(READ_WORKBENCH_PREVIEW);
    ctx.ipcMain.removeHandler(REVOKE_WORKBENCH_PREVIEW);
    if (ctx.protocol && typeof ctx.protocol.unhandle === "function") {
      try {
        ctx.protocol.unhandle(WORKBENCH_PREVIEW_SCHEME);
      } catch {
      }
    }
    ctx.store.clearWorkspaceRoots();
    void sessionsWithHandler;
  };
}

export { HTML_EXTENSIONS, HTML_SUBRESOURCE_EXTENSIONS, IMAGE_EXTENSIONS, MIME_TYPES, OPEN_WORKBENCH_PREVIEW, PATHS_CASE_INSENSITIVE, PDF_EXTENSIONS, PREVIEW_HANDLE_TTL_MS, PREVIEW_READ_MAX_BYTES, READ_WORKBENCH_PREVIEW, REVOKE_WORKBENCH_PREVIEW, VIDEO_EXTENSIONS, WORKBENCH_PREVIEW_SCHEME, buildPreviewUrl, classifyPreviewExtension, createPreviewHandleStore, ensureUtf8HtmlResponse, isBlockedPreviewRealPath, isBlockedPreviewRelativePath, parseRangeHeader, previewPathInsideRoot, previewPathsEqual, registerPreviewProtocol, registerPreviewSchemeAsPrivileged, resolvePreviewCandidatePath };
