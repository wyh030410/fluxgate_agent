// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { getActiveConfig, getConfigById } from "../services/ai";
import { getContentLanguage } from "../services/app-settings";
import { FlowRequestError, NODE_KINDS, NODE_TEXT_MAX, NODE_TITLE_MAX, blockMessage, cleanImageMeta, collectShotInputs, createEdge, droppedForApi, edgeToApi, isStoredImagePath, nodeToApi, planForApi, removeEdgesOfNode, sendCapsOf, updateEdgeRole } from "../services/director-flow";
import { watchImageTake } from "../services/director-image";
import { generateImage } from "../services/generation";
import { appendStageReferenceHint } from "../services/stage-reference";
import { safeTaskError } from "../services/video-download";
import { appendWiredTexts } from "../utils/flow/send-plan";
import { resolveImageCapabilities } from "../utils/media-capabilities";
import { badRequest, created, notFound, now, success } from "../utils/response";
import { and, desc, eq, isNull } from "drizzle-orm";

/* ---- */
var shotMediaOf = (shot) => shot.media === "image" ? "image" : "video";
async function resolveShotConfig(shot, body6 = {}) {
  let media = shotMediaOf(shot), requestedConfigId = body6.config_id ?? shot.configId, config2 = requestedConfigId ? media === "image" ? await getConfigById(requestedConfigId, "image") : await getConfigById(requestedConfigId) : null, usedRequestedConfig = !!config2;
  if (config2 || (config2 = await getActiveConfig(media)), !config2) return { config: null, model: void 0 };
  let wantedModel = usedRequestedConfig ? body6.model !== void 0 ? body6.model : shot.model : void 0, model = typeof wantedModel == "string" && wantedModel && config2.models?.includes(wantedModel) ? wantedModel : void 0;
  return { config: config2, model };
}
async function loadParentFrame(shot) {
  if (!(shot.mode === "i2v" && shot.useParentLastFrame && shot.parentShotId)) return { ok: !0, parent: null };
  let [parentShot] = await db.select().from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, shot.parentShotId));
  if (!parentShot?.selectedTakeId)
    return { ok: !1, message: "\u7236\u955C\u5934\u8FD8\u6CA1\u6709\u9009\u4E2D\u7684\u6210\u7247\uFF0C\u8BF7\u5148\u751F\u6210\u5E76\u9009\u7528\u7236\u955C\u5934\u7684\u89C6\u9891" };
  let [parentTake] = await db.select().from(schema_exports.directorTakes).where(eq(schema_exports.directorTakes.id, parentShot.selectedTakeId));
  return parentTake?.lastFrameUrl ? {
    ok: !0,
    parent: {
      shotId: parentShot.id,
      label: parentShot.code || `#${parentShot.id}`,
      lastFrameUrl: parentTake.lastFrameUrl,
      x: parentShot.posX ?? 0,
      y: parentShot.posY ?? 0
    }
  } : { ok: !1, message: "\u7236\u955C\u5934\u672B\u5E27\u8FD8\u672A\u63D0\u53D6\u5B8C\u6210\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5" };
}
async function lastFrameSupported(shot) {
  if (shotMediaOf(shot) !== "video") return !1;
  let { config: config2 } = await resolveShotConfig(shot);
  return sendCapsOf("video", config2).lastFrame;
}
async function generateImageShot(c10, shot, body6, takeToApi2) {
  let { config: config2, model } = await resolveShotConfig(shot, body6);
  if (!config2) return badRequest(c10, "\u672A\u914D\u7F6E\u56FE\u7247\u6A21\u578B\uFF0C\u8BF7\u5148\u5230\u300C\u8BBE\u7F6E\u300D\u9875\u6DFB\u52A0\u5E76\u542F\u7528\u56FE\u7247 AI \u670D\u52A1");
  let caps = resolveImageCapabilities(config2.settings), count4 = Math.min(Math.max(Number(body6.count) || 1, 1), caps.max_count), plan = await collectShotInputs(shot, sendCapsOf("image", config2));
  if (plan.blocked) return badRequest(c10, blockMessage(plan.blocked));
  let finalPrompt = appendWiredTexts(shot.prompt || "", plan.texts);
  if (!finalPrompt) return badRequest(c10, "\u8BF7\u5148\u5199\u63D0\u793A\u8BCD\uFF0C\u6216\u8FDE\u5165\u4E00\u4E2A\u6709\u5185\u5BB9\u7684\u6587\u672C\u8282\u70B9");
  plan.stageSent && (finalPrompt = appendStageReferenceHint(finalPrompt, getContentLanguage()));
  let ts2 = now();
  for (let i = 0; i < count4; i++) {
    let takeRes = await db.insert(schema_exports.directorTakes).values({ shotId: shot.id, status: "pending", createdAt: ts2, updatedAt: ts2 }), takeId = getInsertId(takeRes);
    try {
      let sysTaskId = await generateImage({
        prompt: finalPrompt,
        model,
        aspectRatio: shot.ratio ?? "16:9",
        resolution: shot.imageResolution,
        quality: shot.imageQuality,
        referenceImages: plan.imageUrls.length ? plan.imageUrls : void 0,
        configId: config2.id
      });
      await db.update(schema_exports.directorTakes).set({ status: "processing", taskId: sysTaskId, updatedAt: now() }).where(eq(schema_exports.directorTakes.id, takeId)), watchImageTake(takeId);
    } catch (err) {
      await db.update(schema_exports.directorTakes).set({ status: "failed", error: safeTaskError(err), updatedAt: now() }).where(eq(schema_exports.directorTakes.id, takeId));
    }
  }
  let takes = (await db.select().from(schema_exports.directorTakes).where(eq(schema_exports.directorTakes.shotId, shot.id)).orderBy(desc(schema_exports.directorTakes.id))).map(takeToApi2);
  return success(c10, { shot_id: shot.id, takes, inputs_dropped: droppedForApi(plan) });
}
function flowError(c10, err) {
  if (err instanceof FlowRequestError) return badRequest(c10, err.message);
  throw err;
}
function readNodeFields(body6, kind) {
  let update = {};
  if (body6.title !== void 0 && (update.title = String(body6.title ?? "").slice(0, NODE_TITLE_MAX)), body6.pos_x !== void 0) {
    if (typeof body6.pos_x != "number" || !Number.isFinite(body6.pos_x)) throw new FlowRequestError("pos_x \u4E0D\u5408\u6CD5");
    update.posX = body6.pos_x;
  }
  if (body6.pos_y !== void 0) {
    if (typeof body6.pos_y != "number" || !Number.isFinite(body6.pos_y)) throw new FlowRequestError("pos_y \u4E0D\u5408\u6CD5");
    update.posY = body6.pos_y;
  }
  if (kind === "text") {
    if (body6.text !== void 0) {
      if (typeof body6.text != "string") throw new FlowRequestError("text \u5FC5\u987B\u662F\u5B57\u7B26\u4E32");
      if (body6.text.length > NODE_TEXT_MAX) throw new FlowRequestError(`\u6587\u672C\u8282\u70B9\u6700\u591A ${NODE_TEXT_MAX} \u5B57`);
      update.text = body6.text;
    }
    if (body6.image_url !== void 0 && body6.image_url !== null) throw new FlowRequestError("\u6587\u672C\u8282\u70B9\u4E0D\u80FD\u653E\u56FE\u7247");
  } else {
    if (body6.text !== void 0 && body6.text !== null && body6.text !== "") throw new FlowRequestError("\u56FE\u7247\u7D20\u6750\u8282\u70B9\u6CA1\u6709\u6587\u5B57\u5185\u5BB9");
    if (body6.image_url !== void 0) {
      if (body6.image_url !== null && !isStoredImagePath(body6.image_url)) throw new FlowRequestError("\u56FE\u7247\u5FC5\u987B\u662F\u672C\u673A\u5DF2\u4FDD\u5B58\u7684\u6587\u4EF6");
      update.imageUrl = body6.image_url === null ? null : String(body6.image_url).replace(/^\/+/, "");
    }
    body6.image_meta !== void 0 && (update.imageMeta = JSON.stringify(cleanImageMeta(body6.image_meta)));
  }
  return update;
}
function registerFlowRoutes(app36) {
  app36.post("/scenes/:id/nodes", async (c10) => {
    let sceneId = Number(c10.req.param("id")), [scene] = await db.select().from(schema_exports.directorScenes).where(eq(schema_exports.directorScenes.id, sceneId));
    if (!scene) return notFound(c10, "\u573A\u6B21\u4E0D\u5B58\u5728");
    let body6 = await c10.req.json().catch(() => ({}));
    if (!NODE_KINDS.includes(String(body6.kind))) return badRequest(c10, "kind \u53EA\u80FD\u662F text \u6216 image");
    let kind = String(body6.kind);
    try {
      let fields = readNodeFields(body6, kind), ts2 = now(), res = await db.insert(schema_exports.directorNodes).values({
        projectId: scene.projectId,
        sceneId,
        kind,
        title: "",
        text: kind === "text" ? "" : null,
        posX: 100,
        posY: 100,
        ...fields,
        createdAt: ts2,
        updatedAt: ts2
      }), [row] = await db.select().from(schema_exports.directorNodes).where(eq(schema_exports.directorNodes.id, getInsertId(res)));
      return created(c10, nodeToApi(row));
    } catch (err) {
      return flowError(c10, err);
    }
  }), app36.put("/nodes/:id", async (c10) => {
    let id = Number(c10.req.param("id")), [node] = await db.select().from(schema_exports.directorNodes).where(and(eq(schema_exports.directorNodes.id, id), isNull(schema_exports.directorNodes.deletedAt)));
    if (!node) return notFound(c10, "\u8282\u70B9\u4E0D\u5B58\u5728");
    let body6 = await c10.req.json().catch(() => ({}));
    try {
      let fields = readNodeFields(body6, node.kind);
      await db.update(schema_exports.directorNodes).set({ ...fields, updatedAt: now() }).where(eq(schema_exports.directorNodes.id, id));
      let [row] = await db.select().from(schema_exports.directorNodes).where(eq(schema_exports.directorNodes.id, id));
      return success(c10, nodeToApi(row));
    } catch (err) {
      return flowError(c10, err);
    }
  }), app36.delete("/nodes/:id", async (c10) => {
    let id = Number(c10.req.param("id")), [node] = await db.select().from(schema_exports.directorNodes).where(and(eq(schema_exports.directorNodes.id, id), isNull(schema_exports.directorNodes.deletedAt)));
    if (!node) return notFound(c10, "\u8282\u70B9\u4E0D\u5B58\u5728");
    let ts2 = now();
    return await db.update(schema_exports.directorNodes).set({ deletedAt: ts2, updatedAt: ts2 }).where(eq(schema_exports.directorNodes.id, id)), await removeEdgesOfNode(id), success(c10, { deleted: !0 });
  }), app36.post("/projects/:id/edges", async (c10) => {
    let projectId = Number(c10.req.param("id")), [project2] = await db.select({ id: schema_exports.directorProjects.id }).from(schema_exports.directorProjects).where(and(eq(schema_exports.directorProjects.id, projectId), isNull(schema_exports.directorProjects.deletedAt)));
    if (!project2) return notFound(c10, "\u9879\u76EE\u4E0D\u5B58\u5728");
    let body6 = await c10.req.json().catch(() => ({}));
    try {
      return created(c10, await createEdge(projectId, body6, lastFrameSupported));
    } catch (err) {
      return flowError(c10, err);
    }
  }), app36.put("/edges/:id", async (c10) => {
    let body6 = await c10.req.json().catch(() => ({}));
    try {
      let edge = await updateEdgeRole(Number(c10.req.param("id")), body6.role, lastFrameSupported);
      return edge ? success(c10, edge) : notFound(c10, "\u8FDE\u7EBF\u4E0D\u5B58\u5728");
    } catch (err) {
      return flowError(c10, err);
    }
  }), app36.delete("/edges/:id", async (c10) => {
    let id = Number(c10.req.param("id")), [edge] = await db.select().from(schema_exports.directorEdges).where(eq(schema_exports.directorEdges.id, id));
    return edge ? (await db.delete(schema_exports.directorEdges).where(eq(schema_exports.directorEdges.id, id)), success(c10, { deleted: !0, edge: edgeToApi(edge) })) : notFound(c10, "\u8FDE\u7EBF\u4E0D\u5B58\u5728");
  }), app36.get("/shots/:id/inputs", async (c10) => {
    let [shot] = await db.select().from(schema_exports.directorShots).where(and(eq(schema_exports.directorShots.id, Number(c10.req.param("id"))), isNull(schema_exports.directorShots.deletedAt)));
    if (!shot) return notFound(c10, "\u955C\u5934\u4E0D\u5B58\u5728");
    let media = shotMediaOf(shot), { config: config2 } = await resolveShotConfig(shot), parent = media === "video" ? await loadParentFrame(shot) : { ok: !0, parent: null }, plan = await collectShotInputs(shot, sendCapsOf(media, config2), parent.ok ? parent.parent : null), api2 = planForApi(plan);
    return !parent.ok && !api2.blocked && (api2.blocked = { key: `parent:${shot.parentShotId}`, label: "", reason: "parent", message: parent.message }), success(c10, api2);
  });
}

export { flowError, generateImageShot, lastFrameSupported, loadParentFrame, readNodeFields, registerFlowRoutes, resolveShotConfig, shotMediaOf };
