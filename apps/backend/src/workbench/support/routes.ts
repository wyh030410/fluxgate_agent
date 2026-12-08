// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { SupportInputError } from "./service";
import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";

function supportRoutes(options4) {
  let app36 = new Hono();
  app36.use("*", bodyLimit({ maxSize: 4096, onError: (context2) => context2.json({ ok: !1, error: "invalid_input" }, 413) })), app36.use("*", async (context2, next) => {
    if (context2.header("Cache-Control", "no-store"), context2.header("X-Content-Type-Options", "nosniff"), context2.req.method === "POST" && !/^application\/json(?:;|$)/i.test(context2.req.header("content-type") ?? ""))
      return context2.json({ ok: !1, error: "json_required" }, 415);
    if (Number(context2.req.header("content-length") ?? 0) > 4096) return context2.json({ ok: !1, error: "invalid_input" }, 413);
    await next();
  }), app36.onError((error48, context2) => context2.json({ ok: !1, error: error48 instanceof SupportInputError ? error48.reason : "support_unavailable" }, error48 instanceof SupportInputError ? 400 : 503));
  let read = async (context2) => {
    let raw2 = await context2.req.text();
    if (raw2.length > 4096) throw new SupportInputError("invalid_input");
    let value;
    try {
      value = JSON.parse(raw2);
    } catch {
      throw new SupportInputError("invalid_input");
    }
    if (!value || typeof value != "object" || Array.isArray(value)) throw new SupportInputError("invalid_input");
    return value;
  };
  return app36.get("/overview", async (context2) => context2.json({ ok: !0, data: await options4.service.overview(await options4.accountId(context2)) })), app36.post("/network", async (context2) => {
    let input2 = await read(context2);
    if (Object.keys(input2).length) throw new SupportInputError("invalid_input");
    return context2.json({ ok: !0, data: await options4.service.diagnose(await options4.accountId(context2)) });
  }), app36.post("/preview", async (context2) => {
    let input2 = await read(context2);
    if (Object.keys(input2).some((key) => key !== "logs") || input2.logs !== void 0 && (!Array.isArray(input2.logs) || input2.logs.some((item) => typeof item != "string"))) throw new SupportInputError("invalid_input");
    return context2.json({ ok: !0, data: await options4.service.preview(await options4.accountId(context2), input2.logs) });
  }), app36.post("/export", async (context2) => {
    let input2 = await read(context2);
    if (Object.keys(input2).some((key) => !["previewId", "reviewed"].includes(key)) || typeof input2.previewId != "string" || input2.previewId.length > 100) throw new SupportInputError("invalid_input");
    let result2 = options4.service.export(await options4.accountId(context2), input2.previewId, input2.reviewed === !0);
    return new Response(new Uint8Array(result2.bytes), { headers: { "Content-Type": "application/zip", "Content-Disposition": `attachment; filename="${result2.filename}"`, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } });
  }), app36;
}

export { supportRoutes };
