// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { buildDefaultCollabMembers } from "../contracts/collab";
import { isUuid } from "../contracts/common";
import { errorInfo } from "../contracts/errors";
import { WorkbenchError, toErrorBody } from "../errors";
import { Hono } from "hono";

function createCollabRoutes(deps) {
  let app36 = new Hono(), handle = (fn) => async (c10) => {
    try {
      return await fn(c10);
    } catch (err) {
      let body6 = toErrorBody(err);
      return c10.json({ ok: !1, error: body6 }, errorInfo(body6.code).http);
    }
  };
  return app36.get("/defaults", handle(async (c10) => {
    let accountId = deps.accountId(c10), svc = deps.collab(), catalog = await svc.refreshCatalogCache(accountId), defaults2 = svc.getAccountDefaults(accountId), resolvedMembers = catalog.models && catalog.models.length > 0 ? buildDefaultCollabMembers(catalog.models, catalog.collabDefaults, catalog.channels) : defaults2.members;
    return c10.json({
      ok: !0,
      data: {
        defaults: defaults2,
        catalogDefaults: catalog.collabDefaults,
        runtimeConfig: catalog.collabRuntimeConfig,
        resolvedMembers
      }
    });
  })), app36.get("/sessions/:id", handle(async (c10) => {
    let id = c10.req.param("id");
    if (!isUuid(id)) throw new WorkbenchError("INVALID_COMMAND", "session id must be a UUID");
    let accountId = deps.accountId(c10), snapshot = await deps.collab().getSessionSnapshot(accountId, id);
    return c10.json({ ok: !0, data: snapshot });
  })), app36.get("/sessions/:id/calls", handle(async (c10) => {
    let id = c10.req.param("id");
    if (!isUuid(id)) throw new WorkbenchError("INVALID_COMMAND", "session id must be a UUID");
    let accountId = deps.accountId(c10), snapshot = await deps.collab().getSessionSnapshot(accountId, id);
    return c10.json({ ok: !0, data: { calls: snapshot.calls } });
  })), app36.get("/sessions/:id/decisions", handle(async (c10) => {
    let id = c10.req.param("id");
    if (!isUuid(id)) throw new WorkbenchError("INVALID_COMMAND", "session id must be a UUID");
    let accountId = deps.accountId(c10), snapshot = await deps.collab().getSessionSnapshot(accountId, id);
    return c10.json({ ok: !0, data: { decisions: snapshot.decisions } });
  })), app36.get("/sessions/:id/grants", handle(async (c10) => {
    let id = c10.req.param("id");
    if (!isUuid(id)) throw new WorkbenchError("INVALID_COMMAND", "session id must be a UUID");
    let accountId = deps.accountId(c10), snapshot = await deps.collab().getSessionSnapshot(accountId, id);
    return c10.json({ ok: !0, data: { grants: snapshot.grants } });
  })), app36.get("/sessions/:id/usage", handle(async (c10) => {
    let id = c10.req.param("id");
    if (!isUuid(id)) throw new WorkbenchError("INVALID_COMMAND", "session id must be a UUID");
    let accountId = deps.accountId(c10), usage = deps.collab().getSessionUsageSummary(accountId, id);
    return c10.json({ ok: !0, data: { usage } });
  })), app36;
}

export { createCollabRoutes };
