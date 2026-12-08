// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { TERMINAL_WS_PATH, TERMINAL_WS_PROTOCOL } from "../../workbench/contracts/terminal";
import { WorkbenchError } from "../../workbench/errors";
import { Hono } from "hono";

async function jsonBody6(c10) {
  let text9 = await c10.req.text();
  if (!text9.trim()) return {};
  let parsed;
  try {
    parsed = JSON.parse(text9);
  } catch {
    throw new WorkbenchError("INVALID_COMMAND", "request body must be JSON");
  }
  if (!parsed || typeof parsed != "object" || Array.isArray(parsed)) throw new WorkbenchError("INVALID_COMMAND", "request body must be an object");
  return parsed;
}
function terminalRoutes(deps) {
  let app36 = new Hono();
  return app36.get("/sessions/:sessionId", async (c10) => {
    try {
      let accountId = deps.accountId(), svc = deps.terminals(), ctx = await svc.sessions(accountId, c10.req.param("sessionId")), data = {
        terminals: svc.manager.list(accountId, ctx.sessionId),
        environment: svc.manager.environment(ctx),
        maxTerminals: svc.manager.maxTerminalsPerSession,
        archived: ctx.archived
      };
      return c10.json({ ok: !0, data });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/sessions/:sessionId/terminals", async (c10) => {
    try {
      let accountId = deps.accountId(), svc = deps.terminals(), body6 = await jsonBody6(c10), ctx = await svc.sessions(accountId, c10.req.param("sessionId")), size2 = {};
      body6.cols !== void 0 && (size2.cols = body6.cols), body6.rows !== void 0 && (size2.rows = body6.rows);
      let plan = ctx.runnerKind === "ssh" && ctx.sshEnvironmentId && !ctx.archived ? await svc.remotePlan?.(accountId, ctx.sshEnvironmentId, ctx.cwd) : void 0;
      if (plan && !plan.available) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", `remote terminal unavailable: ${plan.reason}`, { hint: `ssh_terminal_${plan.reason}` });
      let terminal = svc.manager.create(ctx, size2, plan || void 0);
      return c10.json({ ok: !0, data: { terminal } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/terminals/:terminalId/ticket", async (c10) => {
    c10.header("Cache-Control", "no-store");
    try {
      let accountId = deps.accountId(), svc = deps.terminals(), terminalId = c10.req.param("terminalId");
      svc.manager.get(accountId, terminalId);
      let issued = svc.tickets.issue({ accountId, terminalId }), data = { ticket: issued.ticket, expiresInMs: issued.expiresInMs, protocol: TERMINAL_WS_PROTOCOL, path: TERMINAL_WS_PATH };
      return c10.json({ ok: !0, data });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/terminals/:terminalId/rename", async (c10) => {
    try {
      let accountId = deps.accountId(), body6 = await jsonBody6(c10), terminal = deps.terminals().manager.rename(accountId, c10.req.param("terminalId"), body6.name ?? null);
      return c10.json({ ok: !0, data: { terminal } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/terminals/:terminalId/close", async (c10) => {
    try {
      return await deps.terminals().manager.close(deps.accountId(), c10.req.param("terminalId")), c10.json({ ok: !0, data: {} });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36;
}

export { jsonBody6, terminalRoutes };
