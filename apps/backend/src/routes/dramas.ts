// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { getDeletedAssets } from "../services/asset-trash";
import { buildAssetLinks, buildDramaOverview } from "../services/overview";
import { mergePipelineOptions, normalizePipelineOptions } from "../services/pipeline-options";
import { getDramaStageProgress } from "../services/stage-progress";
import { badRequest, created, notFound, now, success } from "../utils/response";
import { toSnakeCase2, toSnakeCaseArray } from "../utils/transform";
import { Hono } from "hono";
import { and, desc, eq, isNull } from "drizzle-orm";

/* ---- */
var app = new Hono();
app.get("/", async (c10) => {
  let page = Number(c10.req.query("page") || 1), pageSize = Number(c10.req.query("page_size") || 20), status2 = c10.req.query("status"), keyword = c10.req.query("keyword"), filtered = await db.select().from(schema_exports.dramas).where(isNull(schema_exports.dramas.deletedAt)).orderBy(desc(schema_exports.dramas.updatedAt));
  status2 && (filtered = filtered.filter((d) => d.status === status2)), keyword && (filtered = filtered.filter((d) => d.title.includes(keyword)));
  let total2 = filtered.length, items = filtered.slice((page - 1) * pageSize, page * pageSize), enriched = await Promise.all(items.map(async (drama) => {
    let eps = await db.select().from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, drama.id), isNull(schema_exports.episodes.deletedAt))), chars = await db.select().from(schema_exports.characters).where(and(eq(schema_exports.characters.dramaId, drama.id), isNull(schema_exports.characters.deletedAt))), scns = await db.select().from(schema_exports.scenes).where(and(eq(schema_exports.scenes.dramaId, drama.id), isNull(schema_exports.scenes.deletedAt)));
    return {
      ...toSnakeCase2(drama),
      pipeline_options: normalizePipelineOptions(drama.pipelineOptions),
      tags: drama.tags ? JSON.parse(drama.tags) : [],
      total_episodes: eps.length,
      episodes: toSnakeCaseArray(eps),
      characters: toSnakeCaseArray(chars),
      scenes: toSnakeCaseArray(scns)
    };
  }));
  return success(c10, {
    items: enriched,
    pagination: { page, page_size: pageSize, total: total2, total_pages: Math.ceil(total2 / pageSize) }
  });
});
app.post("/", async (c10) => {
  let body6 = await c10.req.json(), ts2 = now(), res = await db.insert(schema_exports.dramas).values({
    title: body6.title,
    description: body6.description,
    genre: body6.genre,
    style: body6.style,
    aspectRatio: body6.aspect_ratio || "16:9",
    tags: body6.tags ? JSON.stringify(body6.tags) : null,
    metadata: body6.metadata,
    status: "draft",
    createdAt: ts2,
    updatedAt: ts2
  }), [result2] = await db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, getInsertId(res)));
  return created(c10, toSnakeCase2(result2));
});
app.get("/stats", async (c10) => {
  let all = await db.select().from(schema_exports.dramas).where(isNull(schema_exports.dramas.deletedAt)), byStatus = Object.entries(
    all.reduce((acc, d) => (acc[d.status || "draft"] = (acc[d.status || "draft"] || 0) + 1, acc), {})
  ).map(([status2, count4]) => ({ status: status2, count: count4 }));
  return success(c10, { total: all.length, by_status: byStatus });
});
app.get("/:id", async (c10) => {
  let id = Number(c10.req.param("id")), [drama] = await db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, id));
  if (!drama || drama.deletedAt) return notFound(c10, "\u5267\u672C\u4E0D\u5B58\u5728");
  let eps = await db.select().from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, id), isNull(schema_exports.episodes.deletedAt))), chars = await db.select().from(schema_exports.characters).where(and(eq(schema_exports.characters.dramaId, id), isNull(schema_exports.characters.deletedAt))), scns = await db.select().from(schema_exports.scenes).where(and(eq(schema_exports.scenes.dramaId, id), isNull(schema_exports.scenes.deletedAt))), prps = await db.select().from(schema_exports.props).where(and(eq(schema_exports.props.dramaId, id), isNull(schema_exports.props.deletedAt)));
  return success(c10, {
    ...toSnakeCase2(drama),
    pipeline_options: normalizePipelineOptions(drama.pipelineOptions),
    tags: drama.tags ? JSON.parse(drama.tags) : [],
    episodes: toSnakeCaseArray(eps),
    characters: toSnakeCaseArray(chars),
    scenes: toSnakeCaseArray(scns),
    props: toSnakeCaseArray(prps)
  });
});
app.put("/:id", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), updates = { updatedAt: now() };
  if (body6.title !== void 0 && (updates.title = body6.title), body6.description !== void 0 && (updates.description = body6.description), body6.genre !== void 0 && (updates.genre = body6.genre), body6.style !== void 0 && (updates.style = body6.style), body6.aspect_ratio !== void 0 && (updates.aspectRatio = body6.aspect_ratio), body6.status !== void 0 && (updates.status = body6.status), body6.tags !== void 0 && (updates.tags = JSON.stringify(body6.tags)), body6.metadata !== void 0 && (updates.metadata = body6.metadata), body6.pipeline_options !== void 0) {
    let [cur] = await db.select({ v: schema_exports.dramas.pipelineOptions }).from(schema_exports.dramas).where(eq(schema_exports.dramas.id, id));
    updates.pipelineOptions = JSON.stringify(mergePipelineOptions(cur?.v, body6.pipeline_options));
  }
  if (body6.default_video_config_id !== void 0)
    if (body6.default_video_config_id !== null) {
      let [cfg] = await db.select().from(schema_exports.aiServiceConfigs).where(eq(schema_exports.aiServiceConfigs.id, body6.default_video_config_id));
      if (!cfg || !cfg.isActive || cfg.serviceType !== "video")
        return badRequest(c10, "\u6307\u5B9A\u7684\u89C6\u9891\u914D\u7F6E\u4E0D\u5B58\u5728\u6216\u672A\u542F\u7528");
      updates.defaultVideoConfigId = body6.default_video_config_id;
    } else
      updates.defaultVideoConfigId = null;
  return await db.update(schema_exports.dramas).set(updates).where(eq(schema_exports.dramas.id, id)), success(c10);
});
app.delete("/:id", async (c10) => {
  let id = Number(c10.req.param("id"));
  return await db.update(schema_exports.dramas).set({ deletedAt: now() }).where(eq(schema_exports.dramas.id, id)), success(c10);
});
app.put("/:id/characters", async (c10) => {
  let dramaId = Number(c10.req.param("id")), chars = (await c10.req.json()).characters || [], ts2 = now();
  for (let char of chars)
    char.id ? await db.update(schema_exports.characters).set({ ...char, updatedAt: ts2 }).where(eq(schema_exports.characters.id, char.id)) : await db.insert(schema_exports.characters).values({ ...char, dramaId, createdAt: ts2, updatedAt: ts2 });
  return success(c10);
});
app.get("/:id/overview", async (c10) => {
  let id = Number(c10.req.param("id")), result2 = await buildDramaOverview(id);
  return result2 ? success(c10, result2) : notFound(c10, "\u5267\u672C\u4E0D\u5B58\u5728");
});
app.get("/:id/asset-links", async (c10) => {
  let id = Number(c10.req.param("id")), result2 = await buildAssetLinks(id);
  return result2 ? success(c10, result2) : notFound(c10, "\u5267\u672C\u4E0D\u5B58\u5728");
});
app.get("/:id/stage-progress", async (c10) => {
  let id = Number(c10.req.param("id")), result2 = await getDramaStageProgress(id);
  return result2 ? success(c10, result2) : notFound(c10, "\u5267\u672C\u4E0D\u5B58\u5728");
});
app.get("/:id/deleted-assets", async (c10) => {
  let id = Number(c10.req.param("id")), [drama] = await db.select().from(schema_exports.dramas).where(eq(schema_exports.dramas.id, id));
  return !drama || drama.deletedAt ? notFound(c10, "\u5267\u672C\u4E0D\u5B58\u5728") : success(c10, getDeletedAssets(id));
});
var dramas_default = app;

export { app, dramas_default };
