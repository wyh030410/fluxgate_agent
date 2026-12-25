// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { WorkbenchError } from "../../workbench/errors";
import { Hono } from "hono";

var PLUGIN_COMMAND_TYPES = ["plugin.install", "plugin.set_enabled", "plugin.uninstall", "plugin.set_hook_enabled"], COMMAND_CACHE_MAX3 = 200;
function pluginsRoutes(deps) {
  let app36 = new Hono(), done = /* @__PURE__ */ new Map(), fail12 = (c10, err) => errorResponse(c10, err), account2 = () => {
    let id = deps.accountId();
    if (!id) throw new WorkbenchError("AUTH_REQUIRED", "authentication required");
    return id;
  };
  return app36.get("/plugins/preview", (c10) => {
    try {
      let source = c10.req.query("source");
      if (!source) throw new WorkbenchError("INVALID_COMMAND", "source is required");
      let preview2 = deps.manager().preview(source);
      return c10.json({ ok: !0, data: { preview: preview2 } });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.get("/plugins", (c10) => {
    try {
      let projectId = c10.req.query("projectId"), plugins2 = deps.manager().list(account2(), projectId || null);
      return c10.json({ ok: !0, data: { plugins: plugins2 } });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.get("/plugins/:id/options", (c10) => {
    try {
      return c10.json({ ok: !0, data: { options: deps.manager().optionsOf(account2(), c10.req.param("id")) } });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.get("/plugins/:id", (c10) => {
    try {
      let plugin = deps.manager().get(account2(), c10.req.param("id"));
      if (!plugin) throw new WorkbenchError("EXTENSION_NOT_FOUND", "plugin not found");
      return c10.json({ ok: !0, data: { plugin } });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.post("/plugins/commands", async (c10) => {
    try {
      let body6 = await c10.req.json(), { type, commandId } = body6;
      if (!type || !PLUGIN_COMMAND_TYPES.includes(type))
        throw new WorkbenchError("INVALID_COMMAND", `unknown plugin command type: ${type}`);
      if (!commandId) throw new WorkbenchError("INVALID_COMMAND", "commandId required");
      if (done.has(commandId)) return c10.json({ ok: !0, result: done.get(commandId) });
      let result2 = deps.manager().dispatch(account2(), body6);
      return done.size >= COMMAND_CACHE_MAX3 && done.delete(done.keys().next().value), done.set(commandId, result2), c10.json({ ok: !0, result: result2 });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36;
}

export { COMMAND_CACHE_MAX3, PLUGIN_COMMAND_TYPES, pluginsRoutes };
