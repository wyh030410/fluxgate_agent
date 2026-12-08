// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { WorkbenchError } from "../../workbench/errors";
import { Hono } from "hono";

function environmentsRoutes(deps) {
  let app36 = new Hono(), service2 = () => typeof deps.environments == "function" ? deps.environments() : deps.environments;
  return app36.use("*", async (c10, next) => {
    c10.header("Cache-Control", "no-store"), await next();
  }), app36.onError((err, c10) => err instanceof WorkbenchError ? c10.json({ ok: !1, error: err.toBody() }, err.http) : err instanceof SyntaxError ? c10.json({ ok: !1, error: { hint: "invalid_environment" } }, 400) : c10.json({ ok: !1, error: { hint: "environment_failed" } }, 500)), app36.get("/", (c10) => c10.json({ ok: !0, data: service2().list(deps.accountId()) })), app36.get("/sources", (c10) => c10.json({ ok: !0, data: service2().session(deps.accountId(), c10.req.query("id")).sources })), app36.get("/sessions/:sessionId/sources", (c10) => {
    let owner = deps.accountId(), sessionId2 = c10.req.param("sessionId");
    if (!deps.assertSession) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "session lookup not available");
    return deps.assertSession(owner, sessionId2), c10.json({ ok: !0, data: service2().sessionSources(owner, sessionId2) });
  }), app36.put("/local", async (c10) => {
    let owner = deps.accountId(), body6 = await c10.req.json();
    if (owner !== deps.accountId() || typeof body6?.variables != "string" || !Number.isSafeInteger(body6.revision)) throw new WorkbenchError("INVALID_COMMAND", "Invalid local editor request");
    return service2().setLocal(body6.variables, body6.revision), c10.json({ ok: !0 });
  }), app36.post("/", async (c10) => {
    let owner = deps.accountId();
    return c10.json({ ok: !0, data: await service2().saveFromPicker(owner, await c10.req.json()) }, 201);
  }), app36.put("/:id", async (c10) => {
    let owner = deps.accountId();
    return c10.json({ ok: !0, data: await service2().saveFromPicker(owner, await c10.req.json(), c10.req.param("id")) });
  }), app36.delete("/:id", (c10) => (service2().remove(deps.accountId(), c10.req.param("id")), c10.json({ ok: !0 }))), app36;
}

export { environmentsRoutes };
