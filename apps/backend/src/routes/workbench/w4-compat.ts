// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { commandHttpStatus } from "../../workbench/contracts/commands";
import { newUuid } from "../../workbench/contracts/common";
import { WorkbenchError } from "../../workbench/errors";
import { Hono } from "hono";

var NPM_NAME_RE2 = /^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*$/;
function gone(c10) {
  return c10.json({
    ok: !1,
    error: { code: "INVALID_COMMAND", message: "this write moved to POST /api/v1/workbench/commands", detail: null, retryable: !1, hint: "use_commands_endpoint" }
  }, 410);
}
async function body4(c10) {
  try {
    let v10 = await c10.req.json();
    return v10 && typeof v10 == "object" && !Array.isArray(v10) ? v10 : {};
  } catch {
    return {};
  }
}
function w4CompatRoutes(deps) {
  let app36 = new Hono(), account2 = () => {
    let id = deps.accountId();
    if (!id) throw new WorkbenchError("AUTH_REQUIRED", "authentication required");
    return id;
  }, forward = (prefix) => async (c10) => {
    try {
      let raw2 = await body4(c10), type = typeof raw2.type == "string" ? raw2.type : "";
      if (!type.startsWith(prefix)) throw new WorkbenchError("INVALID_COMMAND", `only ${prefix}* commands here`);
      let command = {
        ...raw2,
        v: 1,
        type,
        commandId: typeof raw2.commandId == "string" ? raw2.commandId : newUuid(),
        clientId: typeof raw2.clientId == "string" ? raw2.clientId : "legacy-route",
        clientKind: "desktop"
      }, result2 = await deps.service().dispatch(account2(), command);
      return c10.json(result2, commandHttpStatus(result2));
    } catch (err) {
      return errorResponse(c10, err);
    }
  };
  return deps.mcp && app36.post("/mcp/commands", forward("mcp.")), deps.skills && app36.post("/skills/commands", forward("skill.")), deps.plugins && app36.post("/plugins/commands", forward("plugin.")), deps.review && (app36.post("/sessions/:sessionId/reviews/run", gone), app36.post("/sessions/:sessionId/reviews/:reviewId/findings/:findingId/dismiss", gone), app36.post("/sessions/:sessionId/reviews/:reviewId/findings/:findingId/reopen", gone), app36.post("/sessions/:sessionId/reviews/:reviewId/findings/:findingId/fix", gone), app36.post("/sessions/:sessionId/reviews/:reviewId/apply-fixes", gone)), deps.cliImport && (app36.post("/cli-sessions/:sessionId/prepare", gone), app36.post("/shell-command", gone)), deps.behaviors && (app36.post("/settings-behaviors/settings", gone), app36.post("/settings-behaviors/sessions/:id/spawned/:taskId/start", gone), app36.post("/settings-behaviors/sessions/:id/spawned/:taskId/dismiss", gone), app36.post("/settings-behaviors/folders/pin", gone), app36.post("/settings-behaviors/folders/remove", gone), app36.post("/settings-behaviors/auto-archive/run", gone)), deps.skills && (app36.get("/skills/scan", (c10) => c10.json({
    ok: !1,
    error: { code: "INVALID_COMMAND", message: "choose the folder with the folder picker", detail: null, retryable: !1, hint: "client_paths_not_accepted" }
  }, 400)), app36.post("/skills/scan", async (c10) => {
    try {
      let raw2 = await body4(c10);
      if (typeof raw2.folderHandle != "string" || !raw2.folderHandle) throw new WorkbenchError("INVALID_COMMAND", "folderHandle is required", { hint: "client_paths_not_accepted" });
      if (!deps.resolveFolder) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "folder authorization is not available", { hint: "folder_authorization_unavailable" });
      let sourceDir = await deps.resolveFolder(account2(), raw2.folderHandle);
      return c10.json({ ok: !0, data: { scan: deps.skills().scan(sourceDir) } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  })), deps.plugins && (app36.get("/plugins/preview", async (c10, next) => {
    let source = c10.req.query("source") ?? "";
    if (!NPM_NAME_RE2.test(source))
      return c10.json({ ok: !1, error: { code: "INVALID_COMMAND", message: "local plugins are chosen with the folder picker", detail: null, retryable: !1, hint: "client_paths_not_accepted" } }, 400);
    await next();
  }), app36.post("/plugins/preview", async (c10) => {
    try {
      let raw2 = await body4(c10), source;
      if (typeof raw2.folderHandle == "string" && raw2.folderHandle) {
        if (!deps.resolveFolder) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "folder authorization is not available", { hint: "folder_authorization_unavailable" });
        source = await deps.resolveFolder(account2(), raw2.folderHandle);
      } else if (typeof raw2.source == "string" && NPM_NAME_RE2.test(raw2.source))
        source = raw2.source;
      else
        throw new WorkbenchError("INVALID_COMMAND", "source (npm package name) or folderHandle is required", { hint: "client_paths_not_accepted" });
      return c10.json({ ok: !0, data: { preview: deps.plugins().preview(source) } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/plugins/:id/mcp-candidates", (c10) => {
    try {
      return c10.json({ ok: !0, data: { candidates: deps.plugins().mcpCandidates(account2(), c10.req.param("id")) } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  })), app36;
}

export { NPM_NAME_RE2, body4, gone, w4CompatRoutes };
