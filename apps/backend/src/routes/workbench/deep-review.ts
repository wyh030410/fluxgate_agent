// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { Hono } from "hono";

function deepReviewRoutes(deps) {
  let app36 = new Hono();
  return app36.get("/sessions/:sessionId/deep-reviews", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), deepReviews = await deps.deepReview().listDeepReviews(accountId, sessionId2);
      return c10.json({ ok: !0, data: { deepReviews } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/sessions/:sessionId/deep-reviews/latest", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), deepReview2 = await deps.deepReview().getLatestDeepReview(accountId, sessionId2);
      return c10.json({ ok: !0, data: { deepReview: deepReview2 } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/sessions/:sessionId/deep-reviews/:deepReviewId", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), deepReviewId = c10.req.param("deepReviewId"), deepReview2 = await deps.deepReview().getDeepReview(accountId, sessionId2, deepReviewId);
      return c10.json({ ok: !0, data: { deepReview: deepReview2 } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/sessions/:sessionId/deep-reviews/prepare", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), body6 = await c10.req.json().catch(() => ({})), deepReview2 = await deps.deepReview().prepareDeepReview(accountId, {
        sessionId: sessionId2,
        args: typeof body6.args == "string" ? body6.args : void 0
      });
      return c10.json({ ok: !0, data: { deepReview: deepReview2 } }, 201);
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/sessions/:sessionId/deep-reviews/start", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), body6 = await c10.req.json().catch(() => ({})), deepReview2 = await deps.deepReview().startDeepReview(accountId, {
        sessionId: sessionId2,
        deepReviewId: typeof body6.deepReviewId == "string" ? body6.deepReviewId : void 0,
        args: typeof body6.args == "string" ? body6.args : void 0,
        confirmed: body6.confirmed === !0,
        commandId: typeof body6.commandId == "string" ? body6.commandId : void 0,
        clientId: typeof body6.clientId == "string" ? body6.clientId : void 0,
        clientKind: typeof body6.clientKind == "string" ? body6.clientKind : void 0
      });
      return c10.json({ ok: !0, data: { deepReview: deepReview2 } }, 201);
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/sessions/:sessionId/deep-reviews/:deepReviewId/cancel", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), deepReviewId = c10.req.param("deepReviewId"), deepReview2 = await deps.deepReview().cancelDeepReview(accountId, sessionId2, deepReviewId);
      return c10.json({ ok: !0, data: { deepReview: deepReview2 } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/sessions/:sessionId/deep-reviews/:deepReviewId/stop", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), deepReviewId = c10.req.param("deepReviewId"), res = await deps.deepReview().stopDeepReview(accountId, sessionId2, deepReviewId);
      return c10.json({ ok: !0, data: { deepReview: res.snapshot, stopElapsedMs: res.stopElapsedMs } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/sessions/:sessionId/deep-reviews/:deepReviewId/findings/:findingId/dismiss", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), deepReviewId = c10.req.param("deepReviewId"), findingId = c10.req.param("findingId"), res = await deps.deepReview().dismissFinding(accountId, sessionId2, deepReviewId, findingId);
      return c10.json({ ok: !0, data: res });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/sessions/:sessionId/deep-reviews/:deepReviewId/findings/:findingId/reopen", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), deepReviewId = c10.req.param("deepReviewId"), findingId = c10.req.param("findingId"), res = await deps.deepReview().reopenFinding(accountId, sessionId2, deepReviewId, findingId);
      return c10.json({ ok: !0, data: res });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/sessions/:sessionId/deep-reviews/:deepReviewId/findings/:findingId/fix", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), deepReviewId = c10.req.param("deepReviewId"), findingId = c10.req.param("findingId"), body6 = await c10.req.json().catch(() => ({})), res = await deps.deepReview().fixFinding(accountId, sessionId2, deepReviewId, findingId, {
        commandId: typeof body6.commandId == "string" ? body6.commandId : void 0,
        clientId: typeof body6.clientId == "string" ? body6.clientId : void 0,
        clientKind: typeof body6.clientKind == "string" ? body6.clientKind : void 0
      });
      return c10.json({ ok: !0, data: res });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/sessions/:sessionId/deep-reviews/:deepReviewId/apply-fixes", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), deepReviewId = c10.req.param("deepReviewId"), body6 = await c10.req.json().catch(() => ({})), res = await deps.deepReview().applyFixes(accountId, sessionId2, deepReviewId, {
        commandId: typeof body6.commandId == "string" ? body6.commandId : void 0,
        clientId: typeof body6.clientId == "string" ? body6.clientId : void 0,
        clientKind: typeof body6.clientKind == "string" ? body6.clientKind : void 0
      });
      return c10.json({ ok: !0, data: res });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36;
}

export { deepReviewRoutes };
