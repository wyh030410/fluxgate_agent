// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { ATTACHMENT_MAX_BYTES, ATTACHMENT_UPLOAD_FIELDS } from "../../workbench/contracts/attachments";
import { makeErrorBody } from "../../workbench/contracts/errors";
import { normalizeWorkspacePath } from "../../workbench/contracts/workspace";
import { WorkbenchError } from "../../workbench/errors";

import path103 from "node:path";
import { Hono } from "hono";
function workspaceTarget(roots, input2, platform2 = process.platform) {
  let P2 = platform2 === "win32" ? path103.win32 : path103.posix;
  if (!P2.isAbsolute(input2)) return { root: "cwd", path: input2 };
  let fold = (p) => platform2 === "win32" ? p.toLowerCase() : p, target = P2.resolve(input2), sorted = [...roots].sort((a, b) => b.path.length - a.path.length);
  for (let root2 of sorted) {
    let rel = P2.relative(P2.resolve(root2.path), target);
    if (rel === "" || !P2.isAbsolute(rel) && rel !== ".." && !rel.startsWith(`..${P2.sep}`) && fold(rel) !== "..")
      return rel === "" ? null : { root: root2.id, path: rel.split(P2.sep).join("/") };
  }
  return null;
}
function attachmentRoutes(deps) {
  let app36 = new Hono();
  return app36.post("/", async (c10) => {
    try {
      let body6 = await c10.req.parseBody({ all: !0 }), raw2 = body6[ATTACHMENT_UPLOAD_FIELDS.file];
      if (!raw2 || Array.isArray(raw2) || typeof raw2 == "string" || typeof raw2.arrayBuffer != "function")
        throw new WorkbenchError("INVALID_COMMAND", "multipart request must contain exactly one file");
      let sessionRaw = body6[ATTACHMENT_UPLOAD_FIELDS.sessionId];
      if (Array.isArray(sessionRaw)) throw new WorkbenchError("INVALID_COMMAND", "sessionId must be supplied once");
      let sessionId2 = typeof sessionRaw == "string" && sessionRaw ? sessionRaw : null;
      if (sessionId2)
        try {
          deps.service().getSession(deps.accountId(), sessionId2);
        } catch {
          throw new WorkbenchError("SESSION_NOT_FOUND", "session does not belong to this account");
        }
      let file4 = raw2, attachment = await deps.attachments().upload(deps.accountId(), { name: file4.name || "attachment", data: Buffer.from(await file4.arrayBuffer()) }, sessionId2);
      return c10.json({ ok: !0, attachment }, 201);
    } catch (err) {
      return err instanceof WorkbenchError ? c10.json({ ok: !1, error: err.toBody() }, err.http) : err instanceof TypeError ? c10.json({ ok: !1, error: makeErrorBody("INVALID_COMMAND", "invalid multipart request") }, 400) : errorResponse(c10, err);
    }
  }), app36.post("/workspace", async (c10) => {
    try {
      if (!deps.sessionFiles) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "workspace files are not available");
      let body6 = null;
      try {
        body6 = await c10.req.json();
      } catch {
        body6 = null;
      }
      let b = body6 && typeof body6 == "object" && !Array.isArray(body6) ? body6 : {}, sessionId2 = typeof b.sessionId == "string" && b.sessionId.length <= 200 ? b.sessionId : "", raw2 = typeof b.path == "string" && b.path.length <= 4096 ? b.path : "";
      if (!sessionId2 || !raw2 || Object.keys(b).some((k2) => k2 !== "sessionId" && k2 !== "path")) throw new WorkbenchError("INVALID_COMMAND", "sessionId and path are required");
      let scope = await deps.sessionFiles(deps.accountId(), sessionId2);
      if (scope.archived) throw new WorkbenchError("INVALID_COMMAND", "archived sessions take no new messages", { hint: "session_archived" });
      let where2 = workspaceTarget(scope.roots, raw2);
      if (!where2) throw new WorkbenchError("WORKSPACE_PATH_OUTSIDE", "file is not part of this session", { hint: "outside_session" });
      let root2 = scope.roots.find((r) => r.id === where2.root);
      if (!root2) throw new WorkbenchError("WORKSPACE_PATH_OUTSIDE", "folder is not part of this session", { hint: "unknown_root" });
      let filePath = normalizeWorkspacePath(where2.path), workspace = await root2.open(), entry2 = await workspace.stat(filePath);
      if (!entry2) return c10.json({ ok: !1, error: new WorkbenchError("WORKSPACE_IO_ERROR", "file does not exist", { hint: "not_found" }).toBody() }, 404);
      if (entry2.type !== "file") throw new WorkbenchError("INVALID_COMMAND", "only regular files can be attached", { hint: "not_a_file" });
      if (entry2.size > ATTACHMENT_MAX_BYTES) throw new WorkbenchError("ATTACHMENT_TOO_LARGE", "attachment exceeds the configured size limit");
      let data = await workspace.read(filePath, { maxBytes: ATTACHMENT_MAX_BYTES, encoding: "base64" });
      if (data.truncated || data.size > ATTACHMENT_MAX_BYTES) throw new WorkbenchError("ATTACHMENT_TOO_LARGE", "attachment exceeds the configured size limit");
      let name40 = filePath.split("/").pop() || "attachment", attachment = await deps.attachments().upload(deps.accountId(), { name: name40, data: Buffer.from(data.content, "base64") }, scope.sessionId);
      return c10.json({ ok: !0, data: { attachment } }, 201);
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/:id", async (c10) => {
    try {
      let image = await deps.attachments().readImage(deps.accountId(), c10.req.param("id"));
      return new Response(new Uint8Array(image.data), {
        status: 200,
        headers: {
          "Content-Type": image.mimeType,
          "Content-Length": String(image.data.length),
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "private, max-age=300"
        }
      });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36;
}

export { attachmentRoutes, workspaceTarget };
