// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { WorkbenchError } from "../../workbench/errors";
import { Hono } from "hono";

function diffRoutes(deps) {
  let app36 = new Hono();
  return app36.get("/sessions/:sessionId/diff", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), contextLines = c10.req.query("context") ? Number(c10.req.query("context")) : void 0, data = await deps.diff().getSessionDiff(accountId, sessionId2, { contextLines });
      return c10.json({ ok: !0, data });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/sessions/:sessionId/diff/stats", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), data = await deps.diff().getDiffStats(accountId, sessionId2);
      return c10.json({ ok: !0, data });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/sessions/:sessionId/diff/file", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), filePath = c10.req.query("path") ?? "", data = await deps.diff().getFileDiff(accountId, sessionId2, filePath);
      return c10.json({ ok: !0, data });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/sessions/:sessionId/diff/comments", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), comments = await deps.diff().listComments(accountId, sessionId2);
      return c10.json({ ok: !0, data: { comments } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/sessions/:sessionId/diff/comments", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), body6 = await c10.req.json(), comment = await deps.diff().addComment(accountId, sessionId2, {
        filePath: String(body6.filePath ?? ""),
        side: body6.side === "old" ? "old" : "new",
        lineNumber: Number(body6.lineNumber),
        diffVersion: typeof body6.diffVersion == "string" ? body6.diffVersion : void 0,
        lineContent: typeof body6.lineContent == "string" ? body6.lineContent : void 0,
        hunkHeader: typeof body6.hunkHeader == "string" ? body6.hunkHeader : null,
        text: String(body6.text ?? "")
      });
      return c10.json({ ok: !0, data: { comment } }, 201);
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.patch("/sessions/:sessionId/diff/comments/:commentId", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), commentId = c10.req.param("commentId"), body6 = await c10.req.json();
      if (body6.lineNumber !== void 0) {
        let comment2 = await deps.diff().relocateComment(accountId, sessionId2, commentId, {
          lineNumber: Number(body6.lineNumber),
          side: body6.side === "old" || body6.side === "new" ? body6.side : void 0,
          diffVersion: typeof body6.diffVersion == "string" ? body6.diffVersion : void 0,
          lineContent: typeof body6.lineContent == "string" ? body6.lineContent : void 0,
          text: typeof body6.text == "string" ? body6.text : void 0
        });
        return c10.json({ ok: !0, data: { comment: comment2 } });
      }
      if (typeof body6.text != "string")
        throw new WorkbenchError("INVALID_COMMAND", "expected text or lineNumber to update comment");
      let comment = await deps.diff().updateComment(accountId, sessionId2, commentId, { text: body6.text });
      return c10.json({ ok: !0, data: { comment } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.delete("/sessions/:sessionId/diff/comments/:commentId", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), commentId = c10.req.param("commentId");
      return await deps.diff().deleteComment(accountId, sessionId2, commentId), c10.json({ ok: !0, data: {} });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/sessions/:sessionId/diff/comments/submit", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), body6 = await c10.req.json().catch(() => ({})), submitted = await deps.diff().submitComments(accountId, {
        sessionId: sessionId2,
        commandId: typeof body6.commandId == "string" ? body6.commandId : void 0,
        clientId: typeof body6.clientId == "string" ? body6.clientId : void 0,
        clientKind: typeof body6.clientKind == "string" ? body6.clientKind : void 0,
        comments: Array.isArray(body6.comments) ? body6.comments : void 0,
        commentIds: Array.isArray(body6.commentIds) ? body6.commentIds : void 0
      });
      return c10.json({
        ok: !0,
        data: {
          ...submitted.data,
          comments: submitted.submittedComments,
          promptText: submitted.promptText
        }
      });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36;
}

export { diffRoutes };
