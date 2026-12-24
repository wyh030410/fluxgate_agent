// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { WorkbenchError } from "../../workbench/errors";
import { fieldErrorsOf } from "../../workbench/extensions/mcp/manager";
import { Hono } from "hono";

var COMMAND_CACHE_MAX = 500;
function mcpRoutes(deps) {
  let app36 = new Hono(), done = /* @__PURE__ */ new Map(), fail12 = (c10, err) => {
    let fields = fieldErrorsOf(err);
    return fields && err instanceof WorkbenchError ? c10.json({ ok: !1, error: err.toBody(), fields }, err.http) : errorResponse(c10, err);
  }, account2 = () => {
    let id = deps.accountId();
    if (!id) throw new WorkbenchError("AUTH_REQUIRED", "authentication required");
    return id;
  };
  return app36.get("/mcp/servers", (c10) => {
    try {
      let projectId = c10.req.query("projectId");
      return c10.json({ ok: !0, data: { servers: deps.manager().list(account2(), projectId || null) } });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.get("/mcp/servers/:id", (c10) => {
    try {
      return c10.json({ ok: !0, data: { server: deps.manager().get(account2(), c10.req.param("id")) } });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.get("/mcp/servers/:id/logs", (c10) => {
    try {
      return c10.json({ ok: !0, data: deps.manager().logs(account2(), c10.req.param("id")) });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.get("/mcp/registries", (c10) => {
    try {
      return account2(), c10.json({ ok: !0, data: deps.manager().registryList() });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.get("/mcp/import/desktop", (c10) => {
    try {
      return c10.json({ ok: !0, data: deps.manager().previewDesktop(account2(), "default") });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.post("/mcp/import/desktop/preview", async (c10) => {
    try {
      let body6 = await c10.req.json().catch(() => null);
      if (!body6 || typeof body6.text != "string") throw new WorkbenchError("INVALID_COMMAND", "text required");
      return c10.json({ ok: !0, data: deps.manager().previewDesktop(account2(), "text", body6.text) });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.get("/mcp/projects/:projectId/file", (c10) => {
    try {
      return c10.json({ ok: !0, data: deps.manager().projectFile(account2(), c10.req.param("projectId")) });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.get("/mcp/resources", (c10) => {
    try {
      return c10.json({ ok: !0, data: { resources: deps.manager().resources(account2(), c10.req.query("projectId") || null) } });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.get("/mcp/sessions/:sessionId", async (c10) => {
    try {
      let acc = account2(), sessionId2 = c10.req.param("sessionId");
      if (!deps.session) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "session lookup not wired");
      let s = deps.session(acc, sessionId2), status2 = deps.manager().sessionStatus(acc, sessionId2, s.projectId), servers = s.engineAlive ? await Promise.resolve(s.status?.()).catch(() => null) : null, processes = s.engineAlive && s.enginePid && deps.processTree ? await deps.manager().sessionProcesses(acc, sessionId2, s.enginePid, deps.processTree).catch(() => null) : null;
      return c10.json({ ok: !0, data: { ...status2, engineAlive: s.engineAlive, live: s.live === !0, restartRequired: status2.restartRequired && s.engineAlive && !s.live, servers, processes } });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.post("/mcp/commands", async (c10) => {
    try {
      let acc = account2(), body6 = await c10.req.json().catch(() => null);
      if (!body6 || typeof body6 != "object") throw new WorkbenchError("INVALID_COMMAND", "command must be a JSON object");
      let commandId = typeof body6.commandId == "string" && body6.commandId ? `${acc}|${body6.commandId}` : null;
      if (commandId && done.has(commandId)) return c10.json({ ok: !0, data: done.get(commandId), duplicate: !0 });
      let data = await deps.manager().dispatch(acc, body6);
      return commandId && (done.set(commandId, data), done.size > COMMAND_CACHE_MAX && done.delete(done.keys().next().value)), c10.json({ ok: !0, data });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36;
}

export { COMMAND_CACHE_MAX, mcpRoutes };
