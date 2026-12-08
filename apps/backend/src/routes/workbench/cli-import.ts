// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { CLI_FLAG_HELP, searchFlagHelp } from "../../workbench/cli-import/flag-help";
import { AUTH_MODES } from "../../workbench/contracts/auth";
import { isUuid } from "../../workbench/contracts/common";
import { WorkbenchError } from "../../workbench/errors";
import { sessionId } from "../../workbench/orchestrator/mcp";
import { Hono } from "hono";

/* ---- */


var QUERY_MAX = 200, CLIENT_PATH_FIELDS = ["sourceConfigDir", "destConfigDir", "configDir", "cwd"];
function invalid7(c10, message, hint = null) {
  return errorResponse(c10, new WorkbenchError("INVALID_COMMAND", message, { hint }));
}
async function jsonObject(c10) {
  try {
    let body6 = await c10.req.json();
    return typeof body6 == "object" && body6 !== null && !Array.isArray(body6) ? body6 : null;
  } catch {
    return null;
  }
}
function clientPathField(body6) {
  return CLIENT_PATH_FIELDS.find((k2) => Object.prototype.hasOwnProperty.call(body6, k2)) ?? null;
}
function cliImportRoutes(deps) {
  let app36 = new Hono();
  return app36.get("/cli-sessions", (c10) => {
    try {
      let q10 = String(c10.req.query("q") ?? "").slice(0, QUERY_MAX), limitRaw = Number(c10.req.query("limit") ?? 50), limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 200) : 50, sessions = deps.cliImport().searchSessions({ query: q10 || void 0, limit });
      return c10.json({ ok: !0, data: { sessions } });
    } catch (err) {
      return console.error("[cli-import] /cli-sessions failed", err), c10.json({ ok: !1, error: { code: "INTERNAL", message: "search failed", detail: String(err) } }, 500);
    }
  }), app36.get("/cli-sessions/:sessionId/check-lock", (c10) => {
    try {
      let { sessionId: sessionId2 } = c10.req.param(), projectHash = String(c10.req.query("projectHash") ?? "");
      if (!sessionId2 || !projectHash)
        return c10.json({ ok: !1, error: { code: "INVALID_COMMAND", message: "sessionId and projectHash required" } }, 400);
      let result2 = deps.cliImport().checkLock(projectHash, sessionId2);
      return c10.json({ ok: !0, data: result2 });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/cli-sessions/:sessionId/prepare", async (c10) => {
    let body6 = await jsonObject(c10);
    if (!body6) return invalid7(c10, "body must be a JSON object");
    let pathField = clientPathField(body6);
    if (pathField) return invalid7(c10, `${pathField} is not accepted: directories are decided by the server`, "client_paths_not_accepted");
    let { sessionId: sessionId2 } = c10.req.param(), { projectHash, authMode, commandId } = body6;
    if (typeof projectHash != "string" || !projectHash) return invalid7(c10, "projectHash is required");
    if (typeof authMode != "string" || !AUTH_MODES.includes(authMode))
      return invalid7(c10, `authMode must be one of ${AUTH_MODES.join(", ")}`, "auth_mode_invalid");
    if (commandId !== void 0 && !isUuid(commandId)) return invalid7(c10, "commandId must be a uuid", "command_id_invalid");
    try {
      let result2 = await deps.cliImport().prepare(
        { accountId: deps.accountId(), authMode, projectHash, cliSessionId: sessionId2 },
        commandId
      );
      return c10.json({ ok: !0, data: { engineSessionId: result2.engineSessionId, duplicate: result2.duplicate } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/cli-flag-help", (c10) => {
    let q10 = String(c10.req.query("q") ?? "").slice(0, QUERY_MAX), entries = q10 ? searchFlagHelp(q10) : [...CLI_FLAG_HELP];
    return c10.json({ ok: !0, data: { entries } });
  }), app36.post("/shell-command", async (c10) => {
    let body6 = await jsonObject(c10);
    if (!body6) return invalid7(c10, "body must be a JSON object");
    let pathField = clientPathField(body6);
    if (pathField) return invalid7(c10, `${pathField} is not accepted: commands run in the session folder`, "client_paths_not_accepted");
    let { sessionId: sessionId2, command, commandId } = body6;
    if (typeof command != "string" || !command.trim()) return invalid7(c10, "command is required", "command_invalid");
    if (!isUuid(sessionId2)) return invalid7(c10, "sessionId (uuid) is required", "session_id_invalid");
    if (!isUuid(commandId)) return invalid7(c10, "commandId (uuid) is required", "command_id_invalid");
    try {
      let result2 = await deps.cliImport().runShellCommand(deps.accountId(), { sessionId: sessionId2, command, commandId });
      return c10.json({ ok: !0, data: result2 });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36;
}

export { CLIENT_PATH_FIELDS, QUERY_MAX, cliImportRoutes, clientPathField, invalid7, jsonObject };
