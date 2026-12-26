// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { canonicalizeLocalPath } from "../../workbench/canonical-path";
import { normalizeWorkspacePath } from "../../workbench/contracts/workspace";
import { WorkbenchError } from "../../workbench/errors";
import { LocalWorkspace } from "../../workbench/workspace/local";

import { createHash as createHash34 } from "node:crypto";
import path105 from "node:path";
import { Hono } from "hono";

/* ---- */



var MAX_TEXT_BYTES = 2 * 1024 * 1024, LIST_LIMIT2 = 1e3, ID_MAX = 200;
function sessionRootId(absolutePath, platform2 = process.platform) {
  let resolved = path105.resolve(absolutePath), key = platform2 === "win32" ? resolved.toLowerCase() : resolved;
  return `dir-${createHash34("sha256").update(key).digest("hex").slice(0, 12)}`;
}
function createSessionFileResolver(opts) {
  let openWorkspace = opts.openWorkspace ?? ((root2) => LocalWorkspace.open(root2)), platform2 = opts.platform ?? process.platform, opener = (root2, kind) => async () => {
    try {
      return await openWorkspace(root2);
    } catch (err) {
      throw err instanceof WorkbenchError ? err : kind === "cwd" ? new WorkbenchError("SESSION_LOAD_FAILED", "working folder is missing or cannot be read", { hint: "cwd_missing" }) : new WorkbenchError("WORKSPACE_IO_ERROR", "additional folder is missing or cannot be read", { hint: "root_missing" });
    }
  };
  return async (accountId, sessionId2) => {
    let session = await opts.getSession(accountId, sessionId2);
    if (!session.cwd) throw new WorkbenchError("SESSION_LOAD_FAILED", "session has no working folder", { hint: "cwd_missing" });
    if (session.runnerKind === "ssh") {
      let environmentId = session.sshEnvironmentId, open2 = opts.openRemoteWorkspace;
      if (!open2 || !environmentId) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "SSH workspace unavailable");
      return { sessionId: sessionId2, projectId: session.projectId, archived: !!session.archivedAt, roots: [
        { id: "cwd", kind: "cwd", path: session.cwd, readOnly: !0, open: () => open2(accountId, environmentId) }
      ] };
    }
    let cwd = path105.resolve(session.cwd), roots = [{ id: "cwd", kind: "cwd", path: cwd, readOnly: session.runnerKind === "wsl", open: opener(cwd, "cwd") }], seen = /* @__PURE__ */ new Set([sessionRootId(cwd, platform2)]);
    for (let dir of session.additionalDirectories ?? []) {
      if (typeof dir != "string" || !dir || !path105.isAbsolute(dir)) continue;
      let id = sessionRootId(dir, platform2);
      if (seen.has(id)) continue;
      seen.add(id);
      let absolute = path105.resolve(dir);
      roots.push({ id, kind: "additional", path: absolute, readOnly: session.runnerKind === "wsl" || !opts.additionalDirectoriesWritable, open: opener(absolute, "additional") });
    }
    return { sessionId: sessionId2, projectId: session.projectId, archived: !!session.archivedAt, roots };
  };
}
function filesRoutes(deps) {
  let app36 = new Hono();
  async function scope(sessionId2, projectId) {
    if (typeof sessionId2 != "string" || !sessionId2 || sessionId2.length > ID_MAX) throw new WorkbenchError("INVALID_COMMAND", "sessionId is required");
    let resolved = await deps.sessionFiles(deps.accountId(), sessionId2);
    if (projectId != null && projectId !== "" && projectId !== resolved.projectId)
      throw new WorkbenchError("SESSION_NOT_FOUND", "session not found in this project");
    return resolved;
  }
  function rootOf(resolved, rootId) {
    let id = rootId == null || rootId === "" ? "cwd" : rootId, root2 = typeof id == "string" ? resolved.roots.find((r) => r.id === id) : void 0;
    if (!root2) throw new WorkbenchError("WORKSPACE_PATH_OUTSIDE", "folder is not part of this session", { hint: "unknown_root" });
    return root2;
  }
  async function readOnlyReason(resolved, root2, filePath) {
    return resolved.archived ? "archived" : root2.readOnly && root2.kind === "cwd" ? "outside" : isProtectedFile(filePath) || isProtectedFile(realRelativePath(root2.path, filePath)) ? "protected" : root2.readOnly ? "outside" : null;
  }
  async function target(c10) {
    let resolved = await scope(c10.req.query("sessionId"), c10.req.query("projectId")), root2 = rootOf(resolved, c10.req.query("root")), filePath = normalizeWorkspacePath(c10.req.query("path") ?? "");
    return { resolved, root: root2, filePath, workspace: await root2.open() };
  }
  return app36.get("/roots", async (c10) => {
    try {
      let resolved = await scope(c10.req.query("sessionId"), c10.req.query("projectId"));
      return c10.json({ ok: !0, data: {
        sessionId: resolved.sessionId,
        projectId: resolved.projectId,
        archived: resolved.archived,
        roots: resolved.roots.map((r) => ({ id: r.id, kind: r.kind, path: r.path, readOnly: resolved.archived || r.readOnly }))
      } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/list", async (c10) => {
    try {
      let { root: root2, filePath, workspace } = await target(c10), listed = await workspace.list(filePath, { recursive: !1, limit: LIST_LIMIT2 + 1 }), entries = listed.slice(0, LIST_LIMIT2).filter((e10) => e10.type === "file" || e10.type === "dir").sort((a, b) => a.type === b.type ? a.name.localeCompare(b.name) : a.type === "dir" ? -1 : 1).map((e10) => ({ path: e10.path, name: e10.name, type: e10.type, size: e10.size, mtimeMs: e10.mtimeMs }));
      return c10.json({ ok: !0, data: { root: root2.id, path: filePath, entries, truncated: listed.length > LIST_LIMIT2 } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/probe", async (c10) => {
    try {
      let { root: root2, filePath, workspace } = await target(c10), entry2 = await workspace.stat(filePath);
      return c10.json({ ok: !0, data: { root: root2.id, path: filePath, exists: entry2?.type === "file", size: entry2?.size ?? 0, mtimeMs: entry2?.mtimeMs ?? 0 } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/read", async (c10) => {
    try {
      let { resolved, root: root2, filePath, workspace } = await target(c10), entry2 = await workspace.stat(filePath);
      if (!entry2) return notFound4(c10);
      if (entry2.type !== "file") throw new WorkbenchError("INVALID_COMMAND", "only regular files can be opened in the editor", { hint: "not_a_file" });
      if (entry2.size > MAX_TEXT_BYTES) throw tooLarge();
      let data;
      try {
        data = await workspace.read(filePath, { maxBytes: MAX_TEXT_BYTES, encoding: "base64" });
      } catch (err) {
        if (!await workspace.stat(filePath).catch(() => null)) return notFound4(c10);
        throw err;
      }
      if (data.truncated || data.size > MAX_TEXT_BYTES) throw tooLarge();
      let bytes = Buffer.from(data.content, "base64");
      if (bytes.includes(0)) throw new WorkbenchError("INVALID_COMMAND", "binary files cannot be opened in the text editor", { hint: "binary" });
      let content;
      try {
        content = new TextDecoder("utf-8", { fatal: !0 }).decode(bytes);
      } catch {
        throw new WorkbenchError("INVALID_COMMAND", "file is not valid UTF-8 text and cannot be opened in the text editor", { hint: "not_utf8" });
      }
      let reason = await readOnlyReason(resolved, root2, filePath);
      return c10.json({ ok: !0, data: {
        root: root2.id,
        path: filePath,
        content,
        // The decoder drops it; who saves the text gives it back.
        bom: bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf,
        sha256: data.sha256,
        mtimeMs: data.mtimeMs,
        size: data.size,
        readOnly: reason !== null,
        readOnlyReason: reason
      } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.put("/write", async (c10) => {
    try {
      let body6;
      try {
        body6 = await c10.req.json();
      } catch {
        throw new WorkbenchError("INVALID_COMMAND", "request body must be JSON");
      }
      if (!body6 || typeof body6 != "object" || typeof body6.path != "string" || typeof body6.content != "string" || body6.expectedSha256 !== null && typeof body6.expectedSha256 != "string" || body6.root !== void 0 && typeof body6.root != "string")
        throw new WorkbenchError("INVALID_COMMAND", "sessionId, path, content and expectedSha256 are required");
      let resolved = await scope(body6.sessionId, body6.projectId), root2 = rootOf(resolved, body6.root), filePath = normalizeWorkspacePath(body6.path);
      if (!filePath) throw new WorkbenchError("INVALID_COMMAND", "path is required");
      let reason = await readOnlyReason(resolved, root2, filePath);
      if (reason) throw new WorkbenchError("FORBIDDEN", "this file is read-only in the workbench", { hint: `read_only_${reason}` });
      let text = (body6.bom === !0 && !body6.content.startsWith("\uFEFF") ? "\uFEFF" : "") + body6.content, bytes = Buffer.from(text, "utf8");
      if (bytes.length > MAX_TEXT_BYTES) throw tooLarge();
      if (bytes.includes(0)) throw new WorkbenchError("INVALID_COMMAND", "binary content cannot be saved from the text editor", { hint: "binary" });
      let expectedSha256 = body6.expectedSha256, workspace = await root2.open(), result2;
      try {
        result2 = await workspace.write(filePath, text, { expectedSha256, createDirs: expectedSha256 === null });
      } catch (err) {
        if (err instanceof WorkbenchError && err.hint === "conflict") return c10.json({ ok: !1, error: err.toBody() }, 409);
        throw err;
      }
      await deps.saved?.(deps.accountId(), path105.join(root2.path, filePath), resolved.sessionId);
      return c10.json({ ok: !0, data: { root: root2.id, path: filePath, sha256: result2.sha256, mtimeMs: result2.mtimeMs, size: result2.size } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36;
}
function tooLarge() {
  return new WorkbenchError("INVALID_COMMAND", "file is larger than 2 MB; open it in an external editor", { hint: "too_large" });
}
function notFound4(c10) {
  let err = new WorkbenchError("WORKSPACE_IO_ERROR", "file does not exist", { hint: "not_found" });
  return c10.json({ ok: !1, error: err.toBody() }, 404);
}
function realRelativePath(rootPath, filePath) {
  try {
    let realRoot = canonicalizeLocalPath(path105.resolve(rootPath)), real2 = canonicalizeLocalPath(path105.resolve(rootPath, ...filePath.split("/").filter(Boolean))), rel = path105.relative(realRoot, real2);
    return !rel || rel === ".." || rel.startsWith(`..${path105.sep}`) || path105.isAbsolute(rel) ? ".mcp.json" : rel.split(path105.sep).join("/");
  } catch {
    return ".mcp.json";
  }
}
function isProtectedFile(filePath) {
  let normalized = filePath.replace(/\\/g, "/").toLowerCase();
  return normalized === ".mcp.json" || normalized.endsWith("/.mcp.json") || /(^|\/)\.claude\/settings(?:\.local)?\.json$/.test(normalized);
}

export { ID_MAX, LIST_LIMIT2, MAX_TEXT_BYTES, createSessionFileResolver, filesRoutes, isProtectedFile, notFound4, realRelativePath, sessionRootId, tooLarge };
