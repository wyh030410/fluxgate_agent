// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { SKILLS_COMMAND_TYPES } from "../../workbench/contracts/skills";
import { WorkbenchError } from "../../workbench/errors";
import { existsSync } from "node:fs";
import { Hono } from "hono";

/* ---- */

var COMMAND_CACHE_MAX2 = 200;
function skillsRoutes(deps) {
  let app36 = new Hono(), done = /* @__PURE__ */ new Map(), fail12 = (c10, err) => errorResponse(c10, err), account2 = () => {
    let id = deps.accountId();
    if (!id) throw new WorkbenchError("AUTH_REQUIRED", "authentication required");
    return id;
  };
  return app36.get("/skills/scan", (c10) => {
    try {
      let sourceDir = c10.req.query("sourceDir");
      if (!sourceDir) throw new WorkbenchError("INVALID_COMMAND", "sourceDir is required");
      let result2 = deps.manager().scan(sourceDir);
      return c10.json({ ok: !0, data: { scan: result2 } });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.get("/skills/imported", (c10) => {
    try {
      let projectId = c10.req.query("projectId"), records = deps.manager().list(account2(), projectId || null);
      return c10.json({ ok: !0, data: { records } });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.get("/skills/home", (c10) => {
    // The user's own Claude Code folder: is there one, and what is the state of the copy made from it?
    try {
      let account = account2(), dir = deps.claudeHome?.() ?? null, found = !!dir && existsSync(dir), record4 = dir && deps.manager().list(account, null).find((r) => r.scope === "user" && r.sourceDir === dir) || null;
      return c10.json({ ok: !0, data: { available: found, dir, recordId: record4?.id ?? null, importedAt: record4?.importedAt ?? null, changed: !!record4 && found && deps.manager().sourceState(account, record4.id).changed } });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.get("/skills/imported/:id/source", (c10) => {
    try {
      return c10.json({ ok: !0, data: deps.manager().sourceState(account2(), c10.req.param("id")) });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.get("/skills/imported/:id", (c10) => {
    try {
      let record4 = deps.manager().get(account2(), c10.req.param("id"));
      if (!record4) throw new WorkbenchError("EXTENSION_NOT_FOUND", "skills import record not found");
      return c10.json({ ok: !0, data: { record: record4 } });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36.post("/skills/commands", async (c10) => {
    try {
      let body6 = await c10.req.json(), { type, commandId } = body6;
      if (!type || !SKILLS_COMMAND_TYPES.includes(type))
        throw new WorkbenchError("INVALID_COMMAND", `unknown skills command type: ${type}`);
      if (!commandId) throw new WorkbenchError("INVALID_COMMAND", "commandId required");
      if (done.has(commandId)) return c10.json({ ok: !0, result: done.get(commandId) });
      let result2 = deps.manager().dispatch(account2(), body6);
      return done.size >= COMMAND_CACHE_MAX2 && done.delete(done.keys().next().value), done.set(commandId, result2), c10.json({ ok: !0, result: result2 });
    } catch (err) {
      return fail12(c10, err);
    }
  }), app36;
}

export { COMMAND_CACHE_MAX2, skillsRoutes };
