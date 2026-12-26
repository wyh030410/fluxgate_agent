// Reads and previews for plugin marketplaces; every change is a command (plugin.marketplace_*, plugin.install, plugin.update).
import { Hono } from "hono";
import { WorkbenchError } from "../../workbench/errors";
import type { PluginMarketplaces } from "../../workbench/extensions/plugins/marketplace";
import { errorResponse } from "./deps";

export function pluginMarketplaceRoutes(deps: { marketplaces: () => PluginMarketplaces; accountId: () => string | null }) {
  const app = new Hono(), account = () => {
    const id = deps.accountId();
    if (!id) throw new WorkbenchError("AUTH_REQUIRED", "authentication required");
    return id;
  };
  const text = (value: unknown, what: string) => {
    if (typeof value !== "string" || !value || value.length > 200) throw new WorkbenchError("INVALID_COMMAND", `${what} is required`);
    return value;
  };
  app.get("/plugins/marketplaces", (c) => {
    try {
      return c.json({ ok: true, data: deps.marketplaces().list(account()) });
    } catch (err) {
      return errorResponse(c, err);
    }
  });
  app.post("/plugins/marketplaces/:id/preview", async (c) => {
    try {
      const body = await c.req.json().catch(() => ({}));
      return c.json({ ok: true, data: { preview: await deps.marketplaces().preview(account(), c.req.param("id"), text(body?.plugin, "plugin"), typeof body?.projectId === "string" ? body.projectId : null) } });
    } catch (err) {
      return errorResponse(c, err);
    }
  });
  app.post("/plugins/:id/check-update", async (c) => {
    try {
      return c.json({ ok: true, data: await deps.marketplaces().checkUpdate(account(), c.req.param("id")) });
    } catch (err) {
      return errorResponse(c, err);
    }
  });
  return app;
}
