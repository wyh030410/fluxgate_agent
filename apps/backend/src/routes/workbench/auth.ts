// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { AUTH_RECOVERY_CODES, isAuthMode } from "../../workbench/auth";
import { AUTH_MODES, OFFICIAL_LOGIN_METHODS } from "../../workbench/contracts/auth";
import { newUuid } from "../../workbench/contracts/common";
import { WORKBENCH_ERRORS } from "../../workbench/contracts/errors";
import { WorkbenchError } from "../../workbench/errors";
import { Hono } from "hono";

var BUSY_STATES2 = ["starting", "running", "waiting_approval", "stopping"];
async function readBody(c10, allowed) {
  let body6 = {}, text9 = await c10.req.text();
  if (text9.trim())
    try {
      body6 = JSON.parse(text9);
    } catch {
      throw new WorkbenchError("INVALID_COMMAND", "body must be JSON");
    }
  if (!body6 || typeof body6 != "object" || Array.isArray(body6)) throw new WorkbenchError("INVALID_COMMAND", "body must be an object");
  let extra = Object.keys(body6).filter((k2) => !allowed.includes(k2));
  if (extra.length > 0) throw new WorkbenchError("INVALID_COMMAND", "unknown field", { detail: extra.slice(0, 5).join(","), hint: "unknown_field" });
  return body6;
}
function modeOf(value, fallback) {
  if (value === void 0 && fallback) return fallback;
  if (!isAuthMode(value)) throw new WorkbenchError("INVALID_COMMAND", `mode must be one of ${AUTH_MODES.join(", ")}`);
  return value;
}
function publicLoginState(s) {
  let { configDir: _hidden, ...rest2 } = s;
  return rest2;
}
function authRoutes(deps) {
  let app36 = new Hono(), currentMode = (accountId) => {
    let v10 = deps.service().getSettings(accountId).machine["auth.mode"];
    return isAuthMode(v10) ? v10 : "fluxgate";
  }, runningSessions = (accountId) => deps.service().listSessions(accountId, { archived: !1 }).filter((s) => s.live.engineAlive || BUSY_STATES2.includes(s.live.state)).map((s) => ({ sessionId: s.id, title: s.title, authMode: s.authMode, state: s.live.state, engineAlive: s.live.engineAlive }));
  app36.get("/overview", async (c10) => {
    try {
      let accountId = deps.accountId(), overview = await deps.auth().overview(accountId, currentMode(accountId));
      return c10.json({ ok: !0, data: { ...overview, accountId, running: runningSessions(accountId) } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/switch", async (c10) => {
    try {
      let body6 = await readBody(c10, ["mode", "confirm"]), mode = modeOf(body6.mode), accountId = deps.accountId(), affected = runningSessions(accountId).filter((s) => s.authMode !== mode), busy = affected.filter((s) => BUSY_STATES2.includes(s.state));
      if (busy.length > 0 && body6.confirm !== !0) {
        let e10 = new WorkbenchError("SESSION_BUSY", "sessions are running on another sign-in method", { hint: "confirm_switch" });
        return c10.json({ ok: !1, error: e10.toBody(), data: { running: busy } }, 409);
      }
      let modes = [...new Set(affected.map((s) => s.authMode))];
      modes.length > 0 && await deps.auth().closeChannels(accountId, modes, "switch");
      let result2 = await deps.service().dispatch(accountId, {
        v: 1,
        commandId: newUuid(),
        clientId: "workbench-auth",
        clientKind: "system",
        type: "settings.set",
        scope: "machine",
        key: "auth.mode",
        value: mode
      });
      if (!result2.ok) return c10.json({ ok: !1, error: result2.error }, WORKBENCH_ERRORS[result2.error.code].http);
      deps.service().listModels(accountId, mode, void 0, { refresh: !0 }).catch(() => {
      });
      let overview = await deps.auth().overview(accountId, mode);
      return c10.json({ ok: !0, data: { ...overview, accountId, running: runningSessions(accountId), stopped: affected.map((s) => s.sessionId) } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/fluxgate/connect", async (c10) => {
    try {
      return await readBody(c10, []), c10.json({ ok: !0, data: await deps.auth().connectTrans() });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/logout", async (c10) => {
    try {
      let body6 = await readBody(c10, ["mode"]), mode = modeOf(body6.mode), result2 = await deps.auth().logout(deps.accountId(), mode);
      return c10.json({ ok: !0, data: { mode, ...result2 } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/anthropic-key", async (c10) => {
    try {
      let body6 = await readBody(c10, ["key", "allowUnverified"]);
      if (body6.allowUnverified !== void 0 && typeof body6.allowUnverified != "boolean") throw new WorkbenchError("INVALID_COMMAND", "allowUnverified must be boolean");
      let status2 = await deps.auth().saveAnthropicKey(body6.key, { allowUnverified: body6.allowUnverified === !0 });
      return c10.json({ ok: !0, data: status2 });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.delete("/anthropic-key", async (c10) => {
    try {
      let result2 = await deps.auth().logout(deps.accountId(), "anthropic_key");
      return c10.json({ ok: !0, data: { mode: "anthropic_key", ...result2 } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/official/login", async (c10) => {
    try {
      let method = (await readBody(c10, ["method"])).method ?? "claudeai";
      if (!OFFICIAL_LOGIN_METHODS.includes(method)) throw new WorkbenchError("INVALID_COMMAND", "method must be claudeai or console");
      return c10.json({ ok: !0, data: publicLoginState(deps.auth().startOfficialLogin(deps.accountId(), method)) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/official/login/:id", (c10) => {
    try {
      let s = deps.auth().officialLoginState(deps.accountId(), c10.req.param("id"));
      if (!s) throw new WorkbenchError("INVALID_COMMAND", "unknown sign-in", { hint: "login_not_found" });
      return c10.json({ ok: !0, data: publicLoginState(s) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/official/login/:id/cancel", async (c10) => {
    try {
      await readBody(c10, []);
      let s = deps.auth().cancelOfficialLogin(deps.accountId(), c10.req.param("id"));
      if (!s) throw new WorkbenchError("INVALID_COMMAND", "unknown sign-in", { hint: "login_not_found" });
      return c10.json({ ok: !0, data: publicLoginState(s) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/data-handling", (c10) => {
    try {
      let accountId = deps.accountId(), mode = modeOf(c10.req.query("mode"), currentMode(accountId));
      return c10.json({ ok: !0, data: deps.auth().dataHandling(mode) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/data-handling/ack", async (c10) => {
    try {
      let body6 = await readBody(c10, ["mode", "version"]), mode = modeOf(body6.mode);
      if (typeof body6.version != "number") throw new WorkbenchError("INVALID_COMMAND", "version must be a number");
      return c10.json({ ok: !0, data: deps.auth().acknowledgeDataHandling(mode, body6.version) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/recovery", async (c10) => {
    try {
      let body6 = await readBody(c10, ["code", "hint", "mode", "sessionId"]), code = body6.code;
      if (!AUTH_RECOVERY_CODES.includes(code)) throw new WorkbenchError("INVALID_COMMAND", "not an authentication error code");
      if (body6.hint !== void 0 && body6.hint !== null && (typeof body6.hint != "string" || body6.hint.length > 80)) throw new WorkbenchError("INVALID_COMMAND", "bad hint");
      let accountId = deps.accountId(), mode;
      return typeof body6.sessionId == "string" ? mode = deps.service().getSession(accountId, body6.sessionId).authMode : mode = modeOf(body6.mode, currentMode(accountId)), c10.json({ ok: !0, data: await deps.auth().recovery(accountId, { mode, code, hint: body6.hint ?? null }) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/diagnose", async (c10) => {
    try {
      let body6 = await readBody(c10, ["mode"]), mode = modeOf(body6.mode, currentMode(deps.accountId()));
      return c10.json({ ok: !0, data: await deps.auth().diagnose(mode) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  });
  let migrationPair = () => {
    let migrator = deps.migrator?.() ?? null;
    if (!migrator || !deps.localAccountId) throw new WorkbenchError("CAPABILITY_UNAVAILABLE", "migration not available");
    return { migrator, from: deps.localAccountId(), to: deps.accountId() };
  };
  return app36.get("/migration", (c10) => {
    try {
      let { migrator, from, to: to2 } = migrationPair();
      return to2.startsWith("fluxgate:") ? c10.json({ ok: !0, data: migrator.plan(from, to2) }) : c10.json({ ok: !0, data: { from, to: to2, prompt: !1, reason: "not_signed_in" } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/migration", async (c10) => {
    try {
      if ((await readBody(c10, ["confirm"])).confirm !== !0) throw new WorkbenchError("INVALID_COMMAND", "migration needs explicit confirmation", { hint: "confirm_required" });
      let { migrator, from, to: to2 } = migrationPair();
      return c10.json({ ok: !0, data: await migrator.migrate(from, to2) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/migration/dismiss", async (c10) => {
    try {
      await readBody(c10, []);
      let { migrator, from, to: to2 } = migrationPair();
      return c10.json({ ok: !0, data: migrator.dismiss(from, to2) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36;
}

export { BUSY_STATES2, authRoutes, modeOf, publicLoginState, readBody };
