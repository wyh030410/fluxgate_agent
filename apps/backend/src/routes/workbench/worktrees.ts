// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { UUID_RE } from "../../workbench/contracts/common";
import { WorkbenchError } from "../../workbench/errors";
import { Hono } from "hono";

function uuidParam2(value, name40) {
  if (!value || !UUID_RE.test(value)) throw new WorkbenchError("INVALID_COMMAND", `${name40} must be a uuid`);
  return value;
}
function worktreeRoutes(deps) {
  let app36 = new Hono(), projectRoot2 = (accountId, projectId) => deps.service().getProject(accountId, uuidParam2(projectId, "projectId")).rootPath, session = (accountId, sessionId2) => deps.service().getSession(accountId, uuidParam2(sessionId2, "sessionId"));
  return app36.get("/worktrees/probe", async (ctx) => {
    try {
      let accountId = deps.accountId();
      return ctx.json({ ok: !0, data: await deps.worktrees().probeProject(accountId, projectRoot2(accountId, ctx.req.query("projectId"))) });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.post("/worktrees/folder-probe", async (ctx) => {
    try {
      let accountId = deps.accountId(), body6 = {};
      try {
        body6 = await ctx.req.json();
      } catch {
        throw new WorkbenchError("INVALID_COMMAND", "invalid JSON body");
      }
      if (!body6 || typeof body6 != "object" || Array.isArray(body6)) throw new WorkbenchError("INVALID_COMMAND", "invalid JSON body");
      let projectId = typeof body6.projectId == "string" && body6.projectId ? uuidParam2(body6.projectId, "projectId") : void 0, folderHandle2 = typeof body6.folderHandle == "string" && body6.folderHandle ? body6.folderHandle : void 0, rootPath = typeof body6.rootPath == "string" && body6.rootPath ? body6.rootPath : void 0;
      if (!projectId && !folderHandle2 && !rootPath) throw new WorkbenchError("INVALID_COMMAND", "projectId, folderHandle, or rootPath is required");
      let resolved = await deps.service().authorizeFolder(accountId, { projectId, folderHandle: folderHandle2, rootPath });
      return ctx.json({ ok: !0, data: await deps.worktrees().probeFolderQuick(accountId, resolved) });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.get("/worktrees/trust", async (ctx) => {
    try {
      let accountId = deps.accountId(), projectId = uuidParam2(ctx.req.query("projectId"), "projectId");
      return ctx.json({ ok: !0, data: await deps.worktrees().trustView(accountId, projectId, projectRoot2(accountId, projectId)) });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.get("/worktrees/branch-prefix-check", async (ctx) => {
    try {
      let prefix = ctx.req.query("prefix") ?? "";
      if (prefix.length > 100) throw new WorkbenchError("INVALID_COMMAND", "prefix is too long");
      return ctx.json({ ok: !0, data: await deps.worktrees().checkBranchPrefix(prefix) });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.get("/worktrees/location-check", async (ctx) => {
    try {
      let p = ctx.req.query("path") ?? "";
      if (p.length > 1e3) throw new WorkbenchError("INVALID_COMMAND", "path is too long");
      return ctx.json({ ok: !0, data: await deps.worktrees().checkLocation(p) });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.get("/worktrees", async (ctx) => {
    try {
      let accountId = deps.accountId(), projectId = uuidParam2(ctx.req.query("projectId"), "projectId");
      return deps.service().getProject(accountId, projectId), ctx.json({ ok: !0, data: await deps.worktrees().listForProject(accountId, projectId) });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.get("/worktrees/sessions/:id", async (ctx) => {
    try {
      let accountId = deps.accountId(), s = session(accountId, ctx.req.param("id"));
      return ctx.json({ ok: !0, data: await deps.worktrees().info(accountId, s.id) });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.get("/worktrees/sessions/:id/usage", async (ctx) => {
    try {
      let accountId = deps.accountId(), s = session(accountId, ctx.req.param("id"));
      return ctx.json({ ok: !0, data: await deps.worktrees().usage(accountId, s.id, { refresh: ctx.req.query("refresh") === "1" }) });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36.get("/worktrees/sessions/:id/archive-check", async (ctx) => {
    try {
      let accountId = deps.accountId(), s = session(accountId, ctx.req.param("id"));
      return ctx.json({ ok: !0, data: await deps.worktrees().archiveCheck(accountId, s.id) });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  }), app36;
}

export { uuidParam2, worktreeRoutes };
