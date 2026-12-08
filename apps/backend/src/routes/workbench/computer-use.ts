// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { isPermissionState } from "../../workbench/computer-use/system";
import { c3, isPlainObject5 } from "../../workbench/contracts/common";
import { CU_ACCESS, CU_ACCESS_DECISIONS, CU_INPUT_MODES, CU_LEVELS, CU_STOP_SOURCES } from "../../workbench/contracts/computer-use";
import { makeErrorBody } from "../../workbench/contracts/errors";
import { Hono } from "hono";

var APP_ID_RE = /^[\p{L}\p{N} ._+()-]{1,100}(?:@[0-9a-f]{12})?$/u, MAX_WAIT_MS = 25e3;
function bad(c10, message) {
  return c10.json({ ok: !1, error: makeErrorBody("INVALID_COMMAND", message) }, 400);
}
async function body2(c10) {
  try {
    let raw2 = await c10.req.json();
    return isPlainObject5(raw2) ? raw2 : null;
  } catch {
    return null;
  }
}
function state(host) {
  let s = host.service;
  return {
    settings: s.settings(),
    system: s.systemStatus(),
    toolsAvailable: s.toolsAvailable(),
    apps: s.listApps(),
    hidden: s.hiddenWindows(),
    activity: s.activity.snapshot()
  };
}
function computerUseRoutes(deps) {
  let app36 = new Hono();
  return app36.use("*", async (c10, next) => {
    if (!deps.accountId()) return c10.json({ ok: !1, error: makeErrorBody("AUTH_REQUIRED", "authentication required") }, 401);
    await next();
  }), app36.get("/", (c10) => c10.json({ ok: !0, data: state(deps.computerUse()) })), app36.patch("/settings", async (c10) => {
    let b = await body2(c10);
    if (!b) return bad(c10, "JSON object required");
    let patch = {};
    for (let key of ["enabled", "unhideWhenDone", "hideOtherWindows"])
      if (b[key] !== void 0) {
        if (typeof b[key] != "boolean") return bad(c10, `${key} must be a boolean`);
        patch[key] = b[key];
      }
    if (b.inputMode !== void 0) {
      let err = c3.oneOf(CU_INPUT_MODES)(b.inputMode, "inputMode");
      if (err) return bad(c10, err);
      patch.inputMode = b.inputMode;
    }
    let unknown2 = Object.keys(b).filter((k2) => !["enabled", "unhideWhenDone", "hideOtherWindows", "inputMode"].includes(k2));
    if (unknown2.length > 0) return bad(c10, `unknown setting ${unknown2[0]}`);
    try {
      return await deps.computerUse().service.updateSettings(patch), c10.json({ ok: !0, data: state(deps.computerUse()) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/check", async (c10) => {
    try {
      return c10.json({ ok: !0, data: await deps.computerUse().service.checkSystem() });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/system-permissions", async (c10) => {
    let b = await body2(c10);
    if (!b) return bad(c10, "JSON object required");
    let reported = {}, keys2 = ["screen_capture", "input_control"];
    for (let key of keys2) {
      let value = b[key];
      if (value !== void 0) {
        if (!isPermissionState(value)) return bad(c10, `${key} must be a permission state`);
        reported[key] = value;
      }
    }
    return c10.json({ ok: !0, data: deps.computerUse().service.reportSystemPermissions(reported) });
  }), app36.get("/apps/running", async (c10) => {
    try {
      return c10.json({ ok: !0, data: await deps.computerUse().service.runningApps() });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.put("/apps/:appId", async (c10) => {
    let appId = c10.req.param("appId");
    if (!APP_ID_RE.test(appId)) return bad(c10, "invalid app id");
    let b = await body2(c10);
    if (!b) return bad(c10, "JSON object required");
    let err = c3.oneOf(CU_ACCESS)(b.access, "access") ?? c3.optional(c3.nullable(c3.oneOf(CU_LEVELS)))(b.levelOverride, "levelOverride") ?? c3.optional(c3.string({ min: 1, max: 200 }))(b.displayName, "displayName") ?? c3.optional(c3.nullable(c3.string({ min: 1, max: 1e3 })))(b.exePath, "exePath");
    if (err) return bad(c10, err);
    try {
      let view = deps.computerUse().service.setAppRule(appId, {
        access: b.access,
        ...b.levelOverride !== void 0 ? { levelOverride: b.levelOverride } : {},
        ...typeof b.displayName == "string" ? { displayName: b.displayName } : {},
        ...b.exePath !== void 0 ? { exePath: b.exePath } : {}
      });
      return c10.json({ ok: !0, data: view });
    } catch (e10) {
      return errorResponse(c10, e10);
    }
  }), app36.post("/apps/:appId/revoke", (c10) => {
    let appId = c10.req.param("appId");
    if (!APP_ID_RE.test(appId)) return bad(c10, "invalid app id");
    try {
      return c10.json({ ok: !0, data: deps.computerUse().service.revokeApp(appId) });
    } catch (e10) {
      return errorResponse(c10, e10);
    }
  }), app36.delete("/apps/:appId", (c10) => {
    let appId = c10.req.param("appId");
    if (!APP_ID_RE.test(appId)) return bad(c10, "invalid app id");
    try {
      return c10.json({ ok: !0, data: deps.computerUse().service.resetApp(appId) });
    } catch (e10) {
      return errorResponse(c10, e10);
    }
  }), app36.post("/access/:requestId", async (c10) => {
    let b = await body2(c10);
    if (!b) return bad(c10, "JSON object required");
    let err = c3.oneOf(CU_ACCESS_DECISIONS)(b.decision, "decision");
    if (err) return bad(c10, err);
    try {
      return c10.json({ ok: !0, data: deps.computerUse().service.answerAccess(c10.req.param("requestId"), b.decision) });
    } catch (e10) {
      return errorResponse(c10, e10);
    }
  }), app36.post("/stop", async (c10) => {
    let b = await body2(c10) ?? {}, err = c3.optional(c3.uuid())(b.sessionId, "sessionId") ?? c3.optional(c3.oneOf(CU_STOP_SOURCES))(b.source, "source");
    if (err) return bad(c10, err);
    let r = deps.computerUse().service.stop({ sessionId: b.sessionId, source: b.source ?? "button" });
    return c10.json({ ok: !0, data: r });
  }), app36.get("/activity", async (c10) => {
    let after2 = Number(c10.req.query("after") ?? 0), waitMs = Math.min(MAX_WAIT_MS, Math.max(0, Number(c10.req.query("waitMs") ?? 0)));
    if (!Number.isFinite(after2) || !Number.isFinite(waitMs)) return bad(c10, "after / waitMs must be numbers");
    let ctrl = new AbortController();
    c10.req.raw.signal?.addEventListener("abort", () => ctrl.abort(), { once: !0 });
    let snap = await deps.computerUse().service.activity.wait(after2, waitMs, ctrl.signal);
    return c10.json({ ok: !0, data: snap });
  }), app36.post("/indicator/ack", async (c10) => {
    let b = await body2(c10);
    return !b || typeof b.key != "string" || b.key.length > 100 ? bad(c10, "key required") : c10.json({ ok: !0, data: { acknowledged: deps.computerUse().service.activity.ack(b.key) } });
  }), app36.post("/hotkey/ack", async (c10) => {
    let b = await body2(c10);
    return !b || typeof b.suspendId != "string" || b.suspendId.length > 100 ? bad(c10, "suspendId required") : c10.json({ ok: !0, data: { acknowledged: deps.computerUse().service.activity.ackHotkey(b.suspendId) } });
  }), app36.post("/hidden/restore", async (c10) => {
    try {
      return c10.json({ ok: !0, data: { restored: await deps.computerUse().service.restoreHidden() } });
    } catch (e10) {
      return errorResponse(c10, e10);
    }
  }), app36;
}

export { APP_ID_RE, MAX_WAIT_MS, bad, body2, computerUseRoutes, state };
