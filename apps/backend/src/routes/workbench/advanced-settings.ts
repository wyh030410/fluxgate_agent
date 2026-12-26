// The "Advanced" settings text: read it, and save it when every key in it is one the user may set.
import { Hono } from "hono";
import { ADVANCED_KEYS, parseAdvanced } from "../../workbench/settings-behaviors/advanced-settings";
import { WorkbenchError } from "../../workbench/errors";
import { errorResponse } from "./deps";

interface Deps { accountId: () => string; service: () => any }
export function advancedSettingsRoutes(deps: Deps) {
  const app = new Hono(), stored = (accountId: string) => deps.service().getSettings(accountId).account["engine.advanced"] ?? {};
  const view = (settings: object) => ({ text: Object.keys(settings).length ? JSON.stringify(settings, null, 2) : "", keys: Object.entries(ADVANCED_KEYS).map(([key, k]) => ({ key, form: k.form })) });
  app.get("/settings-behaviors/advanced", (c) => {
    try {
      return c.json({ ok: true, data: view(stored(deps.accountId())) });
    } catch (err) {
      return errorResponse(c, err);
    }
  });
  app.post("/settings-behaviors/advanced", async (c) => {
    try {
      const accountId = deps.accountId(), body = await c.req.json().catch(() => null);
      if (typeof body?.text !== "string" || body.text.length > 40_000) throw new WorkbenchError("INVALID_COMMAND", "text is required");
      const { settings, ...result } = parseAdvanced(body.text);
      if (!settings || result.problems.length) return c.json({ ok: true, data: { saved: false, ...result } });
      // Read when an engine starts: idle ones start again with the next message, busy ones after their turn.
      if (JSON.stringify(settings) !== JSON.stringify(stored(accountId))) deps.service().setAdvancedSettings(accountId, settings);
      return c.json({ ok: true, data: { saved: true, ...view(settings), problems: [], syntax: false, line: null } });
    } catch (err) {
      return errorResponse(c, err);
    }
  });
  // The threshold in the context panel: the same two keys as in the text above.
  const compact = (settings: any) => ({ enabled: settings.autoCompactEnabled !== false, window: settings.autoCompactWindow ?? null });
  app.get("/settings-behaviors/auto-compact", (c) => {
    try {
      return c.json({ ok: true, data: compact(stored(deps.accountId())) });
    } catch (err) {
      return errorResponse(c, err);
    }
  });
  app.post("/settings-behaviors/auto-compact", async (c) => {
    try {
      const accountId = deps.accountId(), body = await c.req.json().catch(() => null), window = body?.window ?? null;
      if (typeof body?.enabled !== "boolean" || window !== null && !ADVANCED_KEYS.autoCompactWindow.check(window)) throw new WorkbenchError("INVALID_COMMAND", "enabled and window are required");
      const { autoCompactEnabled: _enabled, autoCompactWindow: _window, ...rest } = stored(accountId);
      const settings = { ...rest, ...body.enabled ? {} : { autoCompactEnabled: false }, ...window === null ? {} : { autoCompactWindow: window } };
      if (JSON.stringify(compact(settings)) !== JSON.stringify(compact(stored(accountId)))) deps.service().setAutoCompact(accountId, settings);
      return c.json({ ok: true, data: compact(settings) });
    } catch (err) {
      return errorResponse(c, err);
    }
  });
  return app;
}
