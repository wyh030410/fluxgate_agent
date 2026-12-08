// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { Hono } from "hono";

function reviewRoutes(deps) {
  let app36 = new Hono();
  return app36.get("/sessions/:sessionId/reviews", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), reviews = await deps.review().listReviews(accountId, sessionId2);
      return c10.json({ ok: !0, data: { reviews } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/sessions/:sessionId/reviews/latest", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), review2 = await deps.review().getLatestReview(accountId, sessionId2);
      return c10.json({ ok: !0, data: { review: review2 } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/sessions/:sessionId/reviews/:reviewId", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), reviewId = c10.req.param("reviewId"), review2 = await deps.review().getReview(accountId, sessionId2, reviewId);
      return c10.json({ ok: !0, data: { review: review2 } });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/sessions/:sessionId/reviews/run", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), body6 = await c10.req.json().catch(() => ({})), review2 = await deps.review().runCodeReview(accountId, {
        sessionId: sessionId2,
        args: typeof body6.args == "string" ? body6.args : void 0,
        commandId: typeof body6.commandId == "string" ? body6.commandId : void 0,
        clientId: typeof body6.clientId == "string" ? body6.clientId : void 0,
        clientKind: typeof body6.clientKind == "string" ? body6.clientKind : void 0,
        findings: Array.isArray(body6.findings) ? body6.findings : void 0,
        assistantText: typeof body6.assistantText == "string" ? body6.assistantText : void 0,
        summary: typeof body6.summary == "string" ? body6.summary : void 0
      });
      return c10.json({ ok: !0, data: { review: review2 } }, 201);
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/sessions/:sessionId/reviews/:reviewId/findings/:findingId/dismiss", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), reviewId = c10.req.param("reviewId"), findingId = c10.req.param("findingId"), res = await deps.review().dismissFinding(accountId, sessionId2, reviewId, findingId);
      return c10.json({ ok: !0, data: res });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/sessions/:sessionId/reviews/:reviewId/findings/:findingId/reopen", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), reviewId = c10.req.param("reviewId"), findingId = c10.req.param("findingId"), res = await deps.review().reopenFinding(accountId, sessionId2, reviewId, findingId);
      return c10.json({ ok: !0, data: res });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/sessions/:sessionId/reviews/:reviewId/findings/:findingId/fix", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), reviewId = c10.req.param("reviewId"), findingId = c10.req.param("findingId"), body6 = await c10.req.json().catch(() => ({})), res = await deps.review().fixFinding(accountId, sessionId2, reviewId, findingId, {
        commandId: typeof body6.commandId == "string" ? body6.commandId : void 0,
        clientId: typeof body6.clientId == "string" ? body6.clientId : void 0,
        clientKind: typeof body6.clientKind == "string" ? body6.clientKind : void 0
      });
      return c10.json({ ok: !0, data: res });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.post("/sessions/:sessionId/reviews/:reviewId/apply-fixes", async (c10) => {
    try {
      let accountId = deps.accountId(), sessionId2 = c10.req.param("sessionId"), reviewId = c10.req.param("reviewId"), body6 = await c10.req.json().catch(() => ({})), res = await deps.review().applyFixes(accountId, sessionId2, reviewId, {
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

export { reviewRoutes };
