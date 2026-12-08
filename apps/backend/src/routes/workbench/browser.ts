// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { isSiteKey } from "../../workbench/browser/site-policy";
import { WorkbenchError } from "../../workbench/errors";
import { Hono } from "hono";

function browserRoutes(deps) {
  let app36 = new Hono();
  return app36.get("/browser/sites", (c10) => {
    try {
      return c10.json({ ok: !0, sites: deps.sites().list(deps.accountId()) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/browser/sites/revoke", async (c10) => {
    try {
      let body6;
      try {
        body6 = await c10.req.json();
      } catch {
        throw new WorkbenchError("INVALID_COMMAND", "body must be JSON");
      }
      let keys2 = body6 && typeof body6 == "object" && !Array.isArray(body6) ? Object.keys(body6) : null, site = keys2 && keys2.length === 1 && keys2[0] === "site" ? body6.site : void 0;
      if (!isSiteKey(site)) throw new WorkbenchError("INVALID_COMMAND", "site must be a host name such as example.com");
      return c10.json({ ok: !0, revoked: deps.sites().revoke(deps.accountId(), site) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36;
}

export { browserRoutes };
