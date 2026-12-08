// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { approvalsCommandHttpStatus } from "../../workbench/approvals/commands";
import { assertSessionId } from "../../workbench/approvals/pending";
import { isUuid } from "../../workbench/contracts/common";
import { makeErrorBody } from "../../workbench/contracts/errors";
import { WorkbenchError } from "../../workbench/errors";
import { Hono } from "hono";

function approvalsRoutes(deps) {
  let app36 = new Hono();
  return app36.get("/approvals", (c10) => {
    try {
      let projectId = c10.req.query("projectId") || null;
      if (projectId !== null && !isUuid(projectId)) throw new WorkbenchError("INVALID_COMMAND", "projectId must be a UUID", { hint: "project_id" });
      let accountId = deps.accountId();
      return c10.json({ ok: !0, data: { rules: deps.approvals().rules.list(accountId, { projectId }), sites: deps.sites?.().list(accountId) ?? [] } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/approvals/pending", async (c10) => {
    try {
      let sessionId2 = c10.req.query("sessionId");
      return assertSessionId(sessionId2), c10.json({ ok: !0, data: { requests: await deps.approvals().pending.list(deps.accountId(), sessionId2) } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/approvals/commands", async (c10) => {
    let body6;
    try {
      body6 = await c10.req.json();
    } catch {
      return c10.json({ ok: !1, commandId: null, type: null, error: makeErrorBody("INVALID_COMMAND", "body must be JSON") }, 400);
    }
    let result2 = await deps.approvals().commands.dispatch(deps.accountId(), body6);
    return c10.json(result2, approvalsCommandHttpStatus(result2));
  }), app36;
}

export { approvalsRoutes };
