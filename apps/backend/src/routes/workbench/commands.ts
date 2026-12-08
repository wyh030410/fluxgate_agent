// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { makeErrorBody } from "../../workbench/contracts/errors";
import { SessionService } from "../../workbench/service";
import { Hono } from "hono";

function commandRoutes(deps) {
  let app36 = new Hono();
  return app36.post("/", async (c10) => {
    let body6;
    try {
      body6 = await c10.req.json();
    } catch {
      return c10.json({ ok: !1, commandId: null, type: null, error: makeErrorBody("INVALID_COMMAND", "body must be JSON") }, 400);
    }
    let result2 = await deps.service().dispatch(deps.accountId(), body6);
    return c10.json(result2, SessionService.httpStatus(result2));
  }), app36;
}

export { commandRoutes };
