// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { makeErrorBody } from "../../workbench/contracts/errors";
import { Hono } from "hono";

function policyRoutes(deps) {
  let app36 = new Hono();
  return app36.get("/policies", (c10) => {
    if ([...new URL(c10.req.url).searchParams].length)
      return c10.json({ ok: !1, error: makeErrorBody("INVALID_COMMAND", "policy diagnostics do not accept query parameters") }, 400);
    if (!deps.accountId())
      return c10.json({ ok: !1, error: makeErrorBody("AUTH_REQUIRED", "authentication required") }, 401);
    try {
      let report = deps.diagnostic();
      return c10.json({ ok: !0, data: report });
    } catch {
      return c10.json({ ok: !1, error: makeErrorBody("INTERNAL", "policy diagnostics unavailable") }, 500);
    }
  }), app36;
}

export { policyRoutes };
