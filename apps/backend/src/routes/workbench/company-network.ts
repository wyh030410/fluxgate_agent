// @ts-nocheck
// The certificates of the user's own network (workbench/company-network.ts). The password goes in and never comes back.
import { Hono } from "hono";
import { c3, runCheck } from "../../workbench/contracts/common";
import type { CompanyNetwork } from "../../workbench/company-network";
import { WorkbenchError } from "../../workbench/errors";
import { errorResponse } from "./deps";

const file = c3.string({ min: 1, max: 1000 });
export function companyNetworkRoutes(network: () => CompanyNetwork) {
  const app = new Hono();
  const route = (shape: Record<string, unknown> | null, run: (body: any) => unknown) => async (ctx: any) => {
    try {
      let body: any = null;
      if (shape) {
        const result: any = runCheck(c3.object(shape), await ctx.req.json().catch(() => ({})), "$");
        if (!result.ok) throw new WorkbenchError("INVALID_COMMAND", "invalid request body", { detail: result.error });
        body = result.value;
      }
      return ctx.json({ ok: true, data: run(body) });
    } catch (err) {
      return errorResponse(ctx, err);
    }
  };
  app.get("/company-network", route(null, () => network().status()));
  app.post("/company-network/authority", route({ file: c3.nullable(file) }, (b) => network().setAuthority(b.file)));
  app.post("/company-network/client", route({ certFile: file, keyFile: file, password: c3.optional(c3.nullable(c3.string({ max: 1000 }))) }, (b) => network().setClient(b)));
  app.post("/company-network/client/remove", route({}, () => network().setClient(null)));
  return app;
}
