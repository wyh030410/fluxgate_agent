// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { errorResponse } from "./deps";
import { Hono } from "hono";

function filesQueryRoutes(deps) {
  let app36 = new Hono(), open2 = (c10) => deps.workspace(deps.accountId(), c10.req.query("projectId") ?? "", c10.req.query("sessionId") || null);
  return app36.get("/files", async (c10) => {
    try {
      let workspace = await open2(c10);
      return c10.json({ ok: !0, data: await workspace.list(c10.req.query("path") ?? "", { recursive: c10.req.query("recursive") === "1", limit: Number(c10.req.query("limit") || 1e3) }) });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36.get("/files/stat", async (c10) => {
    try {
      let workspace = await open2(c10);
      return c10.json({ ok: !0, data: await workspace.stat(c10.req.query("path") ?? "") });
    } catch (err) {
      return errorResponse(c10, err);
    }
  }), app36;
}

export { filesQueryRoutes };
