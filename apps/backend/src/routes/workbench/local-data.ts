// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { Hono } from "hono";

function localDataRoutes(deps) {
  let app36 = new Hono();
  return app36.get("/", async (c10) => {
    try {
      return c10.header("Cache-Control", "no-store"), c10.json({ ok: !0, data: await deps.localData().plan() });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/stop-all", async (c10) => {
    try {
      return c10.json({ ok: !0, data: { running: await deps.localData().stopAll() } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/prepare", async (c10) => {
    try {
      let body6 = null;
      try {
        body6 = await c10.req.json();
      } catch {
        body6 = null;
      }
      let confirm = body6 && typeof body6 == "object" && !Array.isArray(body6) ? body6.confirm : void 0;
      return c10.json({ ok: !0, data: await deps.localData().prepare(confirm) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36;
}

export { localDataRoutes };
