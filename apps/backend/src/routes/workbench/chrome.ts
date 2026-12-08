// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { CHROME_CHANGED } from "../../workbench/contracts/chrome";
import { makeErrorBody } from "../../workbench/contracts/errors";
import { Hono } from "hono";
import { streamSSE } from "hono/streaming";

function chromeRoutes(deps) {
  let app36 = new Hono(), guard = (c10) => {
    if (!deps.accountId()) return c10.json({ ok: !1, error: makeErrorBody("AUTH_REQUIRED", "authentication required") }, 401);
    let bridge = deps.bridge();
    return bridge || c10.json({ ok: !1, error: makeErrorBody("CAPABILITY_UNAVAILABLE", "browser extension bridge is not running", { hint: "browser_bridge_unavailable" }) }, 400);
  }, body6 = async (c10) => {
    try {
      let v10 = await c10.req.json();
      return v10 && typeof v10 == "object" && !Array.isArray(v10) ? v10 : null;
    } catch {
      return null;
    }
  }, invalid8 = (c10, message) => c10.json({ ok: !1, error: makeErrorBody("INVALID_COMMAND", message) }, 400);
  return app36.get("/events", (c10) => {
    let bridge = guard(c10);
    return bridge instanceof Response ? bridge : streamSSE(c10, async (stream2) => {
      let dirty = !0, wake, changed = () => {
        dirty = !0, wake?.();
      };
      bridge.on("change", changed), stream2.onAbort(changed);
      try {
        for (; !stream2.aborted && !stream2.closed && (dirty || await new Promise((resolve10) => {
          wake = resolve10;
        }), !(stream2.aborted || stream2.closed)); )
          dirty = !1, await stream2.writeSSE({ event: CHROME_CHANGED, data: '{"v":1}' });
      } finally {
        bridge.off("change", changed);
      }
    });
  }), app36.get("/status", (c10) => {
    let b = guard(c10);
    return b instanceof Response ? b : c10.json({ ok: !0, data: b.status() });
  }), app36.post("/pairing", async (c10) => {
    let b = guard(c10);
    if (b instanceof Response) return b;
    let offer;
    try {
      offer = await b.openPairing();
    } catch (err) {
      return c10.json({ ok: !1, error: makeErrorBody("CAPABILITY_UNAVAILABLE", String(err?.message ?? "browser extension bridge is not listening").slice(0, 200), { hint: "browser_bridge_unavailable" }) }, 400);
    }
    return c10.json({ ok: !0, data: { code: offer.code, expiresAt: offer.expiresAt, port: offer.port, offerId: offer.offerId } });
  }), app36.post("/pairing/cancel", async (c10) => {
    let b = guard(c10);
    if (b instanceof Response) return b;
    let input2 = await body6(c10);
    return !input2 || typeof input2.offerId != "string" || input2.offerId.length > 64 ? invalid8(c10, "offerId required") : c10.json({ ok: !0, data: { cancelled: b.cancelOffer(input2.offerId) } });
  }), app36.post("/clients/remove", async (c10) => {
    let b = guard(c10);
    if (b instanceof Response) return b;
    let input2 = await body6(c10);
    return !input2 || typeof input2.clientId != "string" || input2.clientId.length > 64 ? invalid8(c10, "clientId required") : c10.json({ ok: !0, data: { removed: b.removeClient(input2.clientId) } });
  }), app36.post("/tabs/revoke", async (c10) => {
    let b = guard(c10);
    if (b instanceof Response) return b;
    let input2 = await body6(c10);
    if (!input2 || typeof input2.tab != "string" || input2.tab.length > 40) return invalid8(c10, "tab required");
    let r = b.revokeTab(input2.tab);
    return c10.json({ ok: !0, data: r.ok ? { revoked: !0 } : { revoked: !1, reason: r.code } });
  }), app36;
}

export { chromeRoutes };
