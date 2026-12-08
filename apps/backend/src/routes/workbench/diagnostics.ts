// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { makeErrorBody } from "../../workbench/contracts/errors";
import { Hono } from "hono";

function diagnosticsRoutes(deps) {
  let app36 = new Hono();
  return app36.get("/diagnostics", async (c10) => {
    if ([...new URL(c10.req.url).searchParams].length) return c10.json({ ok: !1, error: makeErrorBody("INVALID_COMMAND", "diagnostics do not accept query parameters") }, 400);
    try {
      return deps.accountId() ? c10.json({ ok: !0, data: await deps.collect() }) : c10.json({ ok: !1, error: makeErrorBody("AUTH_REQUIRED", "authentication required") }, 401);
    } catch {
      return c10.json({ ok: !1, error: makeErrorBody("INTERNAL", "local diagnostics unavailable") }, 500);
    }
  }), app36;
}

export { diagnosticsRoutes };
