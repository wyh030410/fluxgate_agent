// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { extractStudioServiceError } from "../integration/gateway-errors";
import { generateImageShot, loadParentFrame, registerFlowRoutes, shotMediaOf } from "./director-flow";
import { getActiveConfig, getConfigById } from "../services/ai";
import { getContentLanguage } from "../services/app-settings";
import { blockMessage, collectShotInputs, droppedForApi, duplicateIncomingEdges, hasWiredFirst, loadProjectFlow, removeEdgesOfNode, removeEdgesOfShots, sendCapsOf } from "../services/director-flow";
import { resolveCutSequence } from "../services/director-path";
import { assertDirectorPolishConfig, buildFinalPrompt, generateShotCode, polishShotPrompt, promptStyleOf } from "../services/director";
import { generateVideo } from "../services/generation";
import { serveDirectRunSse, wantsEventStream } from "../services/live-stream";
import { appendStageReferenceHint, parseStage3dInput, readStage3d } from "../services/stage-reference";
import { safeTaskError } from "../services/video-download";
import { orderByPosition } from "../utils/clip-order";
import { checkFfmpegSuite, import_fluent_ffmpeg } from "../utils/ffmpeg";
import { appendWiredTexts } from "../utils/flow/send-plan";
import { DATA_ROOT, STORAGE_ROOT } from "../utils/paths";
import { badRequest, created, notFound, now, serverError, success } from "../utils/response";
import { measureVideoSeconds } from "../utils/video-duration";
import { extractVideoLastFrame } from "../utils/video-frames";
import { extractVideoPoster } from "../utils/video-poster";

import path15 from "path";
import fs15 from "fs";

/* ---- */

/* ---- */





/* ---- */
var app23 = new Hono2();
function toAbsPath3(relativePath) {
  return path15.isAbsolute(relativePath) ? relativePath : relativePath.startsWith("static/") ? path15.join(DATA_ROOT, relativePath) : path15.join(STORAGE_ROOT, relativePath);
}
function getVideoDuration2(filePath) {
  return new Promise((resolve10) => {
    import_fluent_ffmpeg.default.ffprobe(filePath, (err, metadata) => {
      if (err) {
        resolve10(0);
        return;
      }
      resolve10(metadata.format.duration ?? 0);
    });
  });
}
function shotToApi(shot, takes) {
  let selectedTake = shot.selectedTakeId ? takes.find((t2) => t2.id === shot.selectedTakeId) ?? null : null;
  return {
    id: shot.id,
    project_id: shot.projectId,
    scene_id: shot.sceneId,
    code: shot.code,
    sort_order: shot.sortOrder,
    mode: shot.mode,
    parent_shot_id: shot.parentShotId,
    use_parent_last_frame: shot.useParentLastFrame,
    prompt: shot.prompt,
    params: shot.params ? tryParseJson2(shot.params) : {},
    duration: shot.duration,
    ratio: shot.ratio,
    resolution: shot.resolution,
    generate_audio: shot.generateAudio,
    reference_images: shot.referenceImages ? tryParseJson2(shot.referenceImages) : [],
    // ROUND8：3D 摆位台的舞台（对象或 null）
    stage3d: readStage3d(shot.stage3d),
    pos_x: shot.posX,
    pos_y: shot.posY,
    selected_take_id: shot.selectedTakeId,
    config_id: shot.configId,
    model: shot.model ?? null,
    // §19.5.1 变体字段
    variant_of: shot.variantOf ?? null,
    variant_index: shot.variantIndex ?? 0,
    is_active: shot.isActive ?? 1,
    // ROUND8 canvas-flow：视频镜头 / 图片镜头，以及图片镜头的档位
    media: shotMediaOf(shot),
    image_resolution: shot.imageResolution ?? null,
    image_quality: shot.imageQuality ?? null,
    created_at: shot.createdAt,
    updated_at: shot.updatedAt,
    deleted_at: shot.deletedAt,
    takes,
    selected_take: selectedTake
  };
}
function takeToApi(t2) {
  return {
    id: t2.id,
    shot_id: t2.shotId,
    task_id: t2.taskId,
    status: t2.status,
    video_url: t2.videoUrl,
    poster_url: t2.posterUrl,
    last_frame_url: t2.lastFrameUrl,
    // 图片镜头的结果
    image_url: t2.imageUrl ?? null,
    width: t2.width ?? null,
    height: t2.height ?? null,
    // 成片的真实时长（秒）；没量到为 null
    duration: t2.duration ?? null,
    error: t2.error,
    created_at: t2.createdAt,
    updated_at: t2.updatedAt
  };
}
async function buildProjectSummary(project2) {
  let shots = (await db.select().from(schema_exports.directorShots).where(and(eq(schema_exports.directorShots.projectId, project2.id), isNull(schema_exports.directorShots.deletedAt)))).filter((s) => shotMediaOf(s) === "video"), selectedTakeIds = shots.map((s) => s.selectedTakeId).filter((id) => id != null), takesMap = /* @__PURE__ */ new Map();
  if (selectedTakeIds.length > 0) {
    let { inArray: inArray4 } = await Promise.resolve().then(() => (init_drizzle_orm(), drizzle_orm_exports)), rows = await db.select().from(schema_exports.directorTakes).where(inArray4(schema_exports.directorTakes.id, selectedTakeIds));
    for (let t2 of rows) takesMap.set(t2.id, t2);
  }
  let shotCount = shots.length, doneCount = 0, coverUrl = null;
  for (let shot of shots)
    if (shot.selectedTakeId) {
      let take = takesMap.get(shot.selectedTakeId);
      take?.status === "completed" && (doneCount++, !coverUrl && take.posterUrl && (coverUrl = take.posterUrl));
    }
  return {
    id: project2.id,
    title: project2.title,
    aspect_ratio: project2.aspectRatio,
    shot_count: shotCount,
    done_count: doneCount,
    cover_url: coverUrl,
    created_at: project2.createdAt,
    updated_at: project2.updatedAt
  };
}
async function buildProjectDetail(projectId) {
  let [project2] = await db.select().from(schema_exports.directorProjects).where(and(eq(schema_exports.directorProjects.id, projectId), isNull(schema_exports.directorProjects.deletedAt)));
  if (!project2) return null;
  let scenes2 = await db.select().from(schema_exports.directorScenes).where(eq(schema_exports.directorScenes.projectId, projectId)).orderBy(asc(schema_exports.directorScenes.sortOrder), asc(schema_exports.directorScenes.id)), shotsRaw = await db.select().from(schema_exports.directorShots).where(and(eq(schema_exports.directorShots.projectId, projectId), isNull(schema_exports.directorShots.deletedAt))).orderBy(asc(schema_exports.directorShots.sortOrder), asc(schema_exports.directorShots.id)), { inArray: inArray4 } = await Promise.resolve().then(() => (init_drizzle_orm(), drizzle_orm_exports)), allTakesRaw = shotsRaw.length > 0 ? await db.select().from(schema_exports.directorTakes).where(inArray4(schema_exports.directorTakes.shotId, shotsRaw.map((s) => s.id))).orderBy(desc(schema_exports.directorTakes.id)) : [], takesByShot = /* @__PURE__ */ new Map();
  for (let t2 of allTakesRaw)
    takesByShot.has(t2.shotId) || takesByShot.set(t2.shotId, []), takesByShot.get(t2.shotId).push(t2);
  let shots = shotsRaw.map((shot) => {
    let takes = (takesByShot.get(shot.id) ?? []).map(takeToApi);
    return shotToApi(shot, takes);
  }), exports2 = await db.select().from(schema_exports.directorExports).where(eq(schema_exports.directorExports.projectId, projectId)).orderBy(desc(schema_exports.directorExports.id)).limit(10), flow = await loadProjectFlow(projectId);
  return {
    project: { ...project2, settings: project2.settings ? tryParseJson2(project2.settings) : {} },
    scenes: scenes2,
    shots,
    exports: exports2,
    nodes: flow.nodes,
    edges: flow.edges
  };
}
function tryParseJson2(s) {
  if (!s) return null;
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}
app23.get("/projects", async (c10) => {
  let rows = await db.select().from(schema_exports.directorProjects).where(isNull(schema_exports.directorProjects.deletedAt)).orderBy(desc(schema_exports.directorProjects.updatedAt)), result2 = await Promise.all(rows.map(buildProjectSummary));
  return success(c10, result2);
});
app23.post("/projects", async (c10) => {
  let body6 = await c10.req.json();
  if (!body6.title?.trim()) return badRequest(c10, "\u9879\u76EE\u540D\u79F0\u4E0D\u80FD\u4E3A\u7A7A");
  let ts2 = now(), res = await db.insert(schema_exports.directorProjects).values({
    title: body6.title.trim(),
    aspectRatio: body6.aspect_ratio || "16:9",
    createdAt: ts2,
    updatedAt: ts2
  }), projectId = getInsertId(res);
  await db.insert(schema_exports.directorScenes).values({
    projectId,
    title: "\u7B2C\u4E00\u573A",
    sortOrder: 0,
    createdAt: ts2,
    updatedAt: ts2
  });
  let [project2] = await db.select().from(schema_exports.directorProjects).where(eq(schema_exports.directorProjects.id, projectId));
  return created(c10, await buildProjectSummary(project2));
});
app23.get("/projects/:id", async (c10) => {
  let detail = await buildProjectDetail(Number(c10.req.param("id")));
  return detail ? success(c10, detail) : notFound(c10, "\u9879\u76EE\u4E0D\u5B58\u5728");
});
app23.put("/projects/:id", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), update = { updatedAt: now() };
  return body6.title && (update.title = body6.title.trim()), body6.aspect_ratio && (update.aspectRatio = body6.aspect_ratio), body6.settings !== void 0 && (update.settings = typeof body6.settings == "string" ? body6.settings : JSON.stringify(body6.settings)), await db.update(schema_exports.directorProjects).set(update).where(eq(schema_exports.directorProjects.id, id)), success(c10, { id });
});
app23.delete("/projects/:id", async (c10) => {
  let id = Number(c10.req.param("id"));
  return await db.update(schema_exports.directorProjects).set({ deletedAt: now(), updatedAt: now() }).where(eq(schema_exports.directorProjects.id, id)), success(c10, { deleted: !0 });
});
app23.post("/projects/:id/scenes", async (c10) => {
  let projectId = Number(c10.req.param("id")), body6 = await c10.req.json();
  if (!body6.title?.trim()) return badRequest(c10, "\u573A\u6B21\u540D\u79F0\u4E0D\u80FD\u4E3A\u7A7A");
  let sortOrder = ((await db.select().from(schema_exports.directorScenes).where(eq(schema_exports.directorScenes.projectId, projectId)).orderBy(desc(schema_exports.directorScenes.sortOrder)))[0]?.sortOrder ?? -1) + 1, ts2 = now(), res = await db.insert(schema_exports.directorScenes).values({
    projectId,
    title: body6.title.trim(),
    sortOrder,
    createdAt: ts2,
    updatedAt: ts2
  }), [scene] = await db.select().from(schema_exports.directorScenes).where(eq(schema_exports.directorScenes.id, getInsertId(res)));
  return created(c10, scene);
});
app23.put("/scenes/:id", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), update = { updatedAt: now() };
  return body6.title && (update.title = body6.title.trim()), body6.sort_order !== void 0 && (update.sortOrder = body6.sort_order), await db.update(schema_exports.directorScenes).set(update).where(eq(schema_exports.directorScenes.id, id)), success(c10, { id });
});
app23.delete("/scenes/:id", async (c10) => {
  let id = Number(c10.req.param("id")), ts2 = now(), sceneShots = await db.select({ id: schema_exports.directorShots.id }).from(schema_exports.directorShots).where(and(eq(schema_exports.directorShots.sceneId, id), isNull(schema_exports.directorShots.deletedAt)));
  await db.update(schema_exports.directorShots).set({ deletedAt: ts2, updatedAt: ts2 }).where(eq(schema_exports.directorShots.sceneId, id)), await removeEdgesOfShots(sceneShots.map((s) => s.id));
  let sceneNodes = await db.select({ id: schema_exports.directorNodes.id }).from(schema_exports.directorNodes).where(and(eq(schema_exports.directorNodes.sceneId, id), isNull(schema_exports.directorNodes.deletedAt)));
  for (let n of sceneNodes) await removeEdgesOfNode(n.id);
  return await db.update(schema_exports.directorNodes).set({ deletedAt: ts2, updatedAt: ts2 }).where(and(eq(schema_exports.directorNodes.sceneId, id), isNull(schema_exports.directorNodes.deletedAt))), await db.delete(schema_exports.directorScenes).where(eq(schema_exports.directorScenes.id, id)), success(c10, { deleted: !0 });
});
app23.post("/scenes/:id/shots", async (c10) => {
  let sceneId = Number(c10.req.param("id")), [scene] = await db.select().from(schema_exports.directorScenes).where(eq(schema_exports.directorScenes.id, sceneId));
  if (!scene) return notFound(c10, "\u573A\u6B21\u4E0D\u5B58\u5728");
  let body6 = await c10.req.json(), projectId = scene.projectId;
  if (body6.media !== void 0 && body6.media !== "video" && body6.media !== "image") return badRequest(c10, "media \u53EA\u80FD\u662F video \u6216 image");
  let isImageShot = body6.media === "image";
  if (isImageShot && body6.parent_shot_id) return badRequest(c10, "\u56FE\u7247\u955C\u5934\u4E0D\u80FD\u63A5\u7EED\u5176\u4ED6\u955C\u5934");
  if (body6.parent_shot_id) {
    let [parentRow] = await db.select({ media: schema_exports.directorShots.media }).from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, body6.parent_shot_id));
    if (parentRow && shotMediaOf(parentRow) === "image") return badRequest(c10, "\u63A5\u7EED\u8981\u7528\u4E0A\u4E00\u4E2A\u89C6\u9891\u955C\u5934\u7684\u672B\u5E27\uFF1B\u56FE\u7247\u955C\u5934\u8BF7\u7528\u8FDE\u7EBF\u4F5C\u4E3A\u53C2\u8003\u56FE\u6216\u9996\u5E27");
  }
  let sortOrder = ((await db.select().from(schema_exports.directorShots).where(and(eq(schema_exports.directorShots.projectId, projectId), isNull(schema_exports.directorShots.deletedAt))).orderBy(desc(schema_exports.directorShots.sortOrder)))[0]?.sortOrder ?? -1) + 1, posX = body6.pos_x ?? 100, posY = body6.pos_y ?? 100;
  if (body6.parent_shot_id) {
    let [parent] = await db.select().from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, body6.parent_shot_id));
    if (parent) {
      let siblings = await db.select().from(schema_exports.directorShots).where(and(eq(schema_exports.directorShots.parentShotId, body6.parent_shot_id), isNull(schema_exports.directorShots.deletedAt)));
      posX = (parent.posX ?? 100) + 240, posY = (parent.posY ?? 100) + siblings.length * 160;
    }
  }
  let code = await generateShotCode(projectId, sceneId), ts2 = now(), [proj] = await db.select({
    aspectRatio: schema_exports.directorProjects.aspectRatio,
    settings: schema_exports.directorProjects.settings
  }).from(schema_exports.directorProjects).where(eq(schema_exports.directorProjects.id, projectId)), projSettings = proj?.settings ? tryParseJson2(proj.settings) : null, projDefaults = projSettings && typeof projSettings.shot_defaults == "object" && projSettings.shot_defaults ? projSettings.shot_defaults : {}, hasParent = body6.parent_shot_id != null, defaultMode = hasParent || projDefaults.mode === "i2v" ? "i2v" : "t2v", defaultUseLastFrame = hasParent ? projDefaults.use_parent_last_frame === 0 ? 0 : 1 : 0, defaultParamsJson = null;
  if (body6.params !== void 0)
    defaultParamsJson = body6.params ? JSON.stringify(body6.params) : null;
  else if (projDefaults.params && typeof projDefaults.params == "object") {
    let cleaned = {};
    for (let [k2, v10] of Object.entries(projDefaults.params))
      typeof v10 == "string" && v10 && (cleaned[k2] = v10);
    Object.keys(cleaned).length > 0 && (defaultParamsJson = JSON.stringify(cleaned));
  }
  let resolvedConfigId = null, resolvedModel = null;
  if (body6.config_id !== void 0)
    resolvedConfigId = body6.config_id ?? null, resolvedModel = body6.model || null;
  else if (!isImageShot) {
    if (typeof projDefaults.config_id == "number" && projDefaults.config_id > 0) {
      let cfg = await getConfigById(projDefaults.config_id);
      if (cfg) {
        let wanted = typeof projDefaults.model == "string" && projDefaults.model ? projDefaults.model : null;
        (!wanted || !cfg.models?.length || cfg.models.includes(wanted)) && (resolvedConfigId = cfg.id ?? projDefaults.config_id, resolvedModel = wanted ?? (cfg.models?.[0] || null));
      }
    }
  }
  let res = await db.insert(schema_exports.directorShots).values({
    projectId,
    sceneId,
    code,
    sortOrder,
    mode: isImageShot ? "t2v" : body6.mode || defaultMode,
    media: isImageShot ? "image" : "video",
    imageResolution: isImageShot && typeof body6.image_resolution == "string" ? body6.image_resolution : null,
    imageQuality: isImageShot && typeof body6.image_quality == "string" ? body6.image_quality : null,
    parentShotId: body6.parent_shot_id ?? null,
    // 有父镜头时默认用它的末帧作首帧（「从此镜头接续」的本意），或沿用记忆开关
    useParentLastFrame: body6.use_parent_last_frame ?? defaultUseLastFrame,
    prompt: body6.prompt || "",
    params: defaultParamsJson,
    duration: body6.duration ?? (typeof projDefaults.duration == "number" ? projDefaults.duration : 5),
    ratio: body6.ratio || projDefaults.ratio || proj?.aspectRatio || "16:9",
    resolution: body6.resolution || projDefaults.resolution || "720p",
    generateAudio: body6.generate_audio ?? (projDefaults.generate_audio ? 1 : 0),
    referenceImages: body6.reference_images ? JSON.stringify(body6.reference_images) : null,
    posX,
    posY,
    configId: resolvedConfigId,
    model: resolvedModel,
    createdAt: ts2,
    updatedAt: ts2
  }), shotId = getInsertId(res), [shot] = await db.select().from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, shotId));
  return created(c10, shotToApi(shot, []));
});
app23.put("/shots/:id", async (c10) => {
  let id = Number(c10.req.param("id")), body6 = await c10.req.json(), update = { updatedAt: now() };
  if (body6.image_resolution !== void 0 && (update.imageResolution = body6.image_resolution || null), body6.image_quality !== void 0 && (update.imageQuality = body6.image_quality || null), body6.parent_shot_id !== void 0 || body6.use_parent_last_frame !== void 0) {
    let [current] = await db.select().from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, id));
    if (current) {
      if (body6.parent_shot_id != null) {
        if (shotMediaOf(current) === "image") return badRequest(c10, "\u56FE\u7247\u955C\u5934\u4E0D\u80FD\u63A5\u7EED\u5176\u4ED6\u955C\u5934");
        let [parent] = await db.select({ media: schema_exports.directorShots.media }).from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, body6.parent_shot_id));
        if (parent && shotMediaOf(parent) === "image") return badRequest(c10, "\u63A5\u7EED\u8981\u7528\u4E0A\u4E00\u4E2A\u89C6\u9891\u955C\u5934\u7684\u672B\u5E27\uFF1B\u56FE\u7247\u955C\u5934\u8BF7\u7528\u8FDE\u7EBF\u4F5C\u4E3A\u53C2\u8003\u56FE\u6216\u9996\u5E27");
      }
      let parentAfter = body6.parent_shot_id !== void 0 ? body6.parent_shot_id : current.parentShotId, useAfter = body6.parent_shot_id !== void 0 ? body6.parent_shot_id && (body6.use_parent_last_frame ?? 1) ? 1 : 0 : body6.use_parent_last_frame ? 1 : 0;
      if (!!parentAfter && useAfter === 1 && !(current.parentShotId && current.useParentLastFrame) && await hasWiredFirst(id))
        return badRequest(c10, "\u8FD9\u4E2A\u955C\u5934\u5DF2\u7ECF\u6709\u4E00\u5F20\u8FDE\u7EBF\u8FDB\u6765\u7684\u9996\u5E27\u4E86\uFF0C\u8BF7\u5148\u628A\u5B83\u6539\u6210\u53C2\u8003\u6216\u65AD\u5F00\uFF0C\u518D\u4F7F\u7528\u7236\u955C\u5934\u672B\u5E27");
    }
  }
  if (body6.prompt !== void 0 && (update.prompt = body6.prompt), body6.mode !== void 0 && (update.mode = body6.mode), body6.duration !== void 0 && (update.duration = body6.duration), body6.ratio !== void 0 && (update.ratio = body6.ratio), body6.resolution !== void 0 && (update.resolution = body6.resolution), body6.generate_audio !== void 0 && (update.generateAudio = body6.generate_audio), body6.params !== void 0 && (update.params = typeof body6.params == "string" ? body6.params : JSON.stringify(body6.params)), body6.reference_images !== void 0 && (update.referenceImages = JSON.stringify(body6.reference_images)), body6.stage3d !== void 0) {
    let stage = parseStage3dInput(body6.stage3d);
    if (!stage.ok) return badRequest(c10, stage.error);
    update.stage3d = stage.value;
  }
  if (body6.pos_x !== void 0 && (update.posX = body6.pos_x), body6.pos_y !== void 0 && (update.posY = body6.pos_y), body6.config_id !== void 0 && (update.configId = body6.config_id), body6.model !== void 0 && (update.model = body6.model || null), body6.sort_order !== void 0 && (update.sortOrder = body6.sort_order), body6.scene_id !== void 0 && (update.sceneId = body6.scene_id), body6.parent_shot_id !== void 0) {
    if (body6.parent_shot_id !== null) {
      if (body6.parent_shot_id === id) return badRequest(c10, "\u955C\u5934\u4E0D\u80FD\u63A5\u7EED\u81EA\u8EAB");
      if (await detectCycle(id, body6.parent_shot_id)) return badRequest(c10, "\u63A5\u7EED\u5173\u7CFB\u5F62\u6210\u73AF\u8DEF\uFF0C\u4E0D\u5141\u8BB8");
    }
    update.parentShotId = body6.parent_shot_id, update.useParentLastFrame = body6.parent_shot_id && (body6.use_parent_last_frame ?? 1) ? 1 : 0, update.mode = body6.parent_shot_id ? "i2v" : update.mode ?? "t2v";
  }
  return body6.parent_shot_id === void 0 && body6.use_parent_last_frame !== void 0 && (update.useParentLastFrame = body6.use_parent_last_frame ? 1 : 0), await db.update(schema_exports.directorShots).set(update).where(eq(schema_exports.directorShots.id, id)), success(c10, { id });
});
async function detectCycle(shotId, newParentId) {
  let cur = newParentId, visited = /* @__PURE__ */ new Set();
  for (; cur !== null; ) {
    if (cur === shotId) return !0;
    if (visited.has(cur)) break;
    visited.add(cur);
    let [row] = await db.select({ p: schema_exports.directorShots.parentShotId }).from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, cur));
    cur = row?.p ?? null;
  }
  return !1;
}
app23.delete("/shots/:id", async (c10) => {
  let id = Number(c10.req.param("id")), cascade = c10.req.query("cascade") === "1", ts2 = now(), [shot] = await db.select().from(schema_exports.directorShots).where(and(eq(schema_exports.directorShots.id, id), isNull(schema_exports.directorShots.deletedAt)));
  if (!shot) return notFound(c10, "\u955C\u5934\u4E0D\u5B58\u5728");
  if (cascade) {
    let toDelete = /* @__PURE__ */ new Set([id]), queue = [id];
    for (; queue.length; ) {
      let cur = queue.pop(), children = await db.select({ id: schema_exports.directorShots.id }).from(schema_exports.directorShots).where(and(eq(schema_exports.directorShots.parentShotId, cur), isNull(schema_exports.directorShots.deletedAt)));
      for (let c11 of children)
        toDelete.has(c11.id) || (toDelete.add(c11.id), queue.push(c11.id));
    }
    let { inArray: inArray4 } = await Promise.resolve().then(() => (init_drizzle_orm(), drizzle_orm_exports));
    await db.update(schema_exports.directorShots).set({ deletedAt: ts2, updatedAt: ts2 }).where(inArray4(schema_exports.directorShots.id, [...toDelete])), await removeEdgesOfShots([...toDelete]);
  } else {
    let directChildren = await db.select().from(schema_exports.directorShots).where(and(eq(schema_exports.directorShots.parentShotId, id), isNull(schema_exports.directorShots.deletedAt)));
    for (let child of directChildren)
      await db.update(schema_exports.directorShots).set({ parentShotId: shot.parentShotId, updatedAt: ts2 }).where(eq(schema_exports.directorShots.id, child.id));
    await db.update(schema_exports.directorShots).set({ deletedAt: ts2, updatedAt: ts2 }).where(eq(schema_exports.directorShots.id, id)), await removeEdgesOfShots([id]);
  }
  return success(c10, { deleted: !0 });
});
app23.post("/shots/:id/activate", async (c10) => {
  let id = Number(c10.req.param("id")), ts2 = now(), [shot] = await db.select().from(schema_exports.directorShots).where(and(eq(schema_exports.directorShots.id, id), isNull(schema_exports.directorShots.deletedAt)));
  if (!shot) return notFound(c10, "\u955C\u5934\u4E0D\u5B58\u5728");
  let groupRoot = shot.variantOf ?? shot.id, { inArray: inArray4 } = await Promise.resolve().then(() => (init_drizzle_orm(), drizzle_orm_exports)), sameGroup = (await db.select().from(schema_exports.directorShots).where(and(
    isNull(schema_exports.directorShots.deletedAt),
    eq(schema_exports.directorShots.sceneId, shot.sceneId)
  ))).filter((s) => (s.variantOf ?? s.id) === groupRoot);
  return sameGroup.length > 0 && await db.update(schema_exports.directorShots).set({ isActive: 0, updatedAt: ts2 }).where(inArray4(schema_exports.directorShots.id, sameGroup.map((s) => s.id))), await db.update(schema_exports.directorShots).set({ isActive: 1, updatedAt: ts2 }).where(eq(schema_exports.directorShots.id, id)), success(c10, { activated: !0, shot_id: id });
});
app23.post("/shots/:id/duplicate", async (c10) => {
  let id = Number(c10.req.param("id")), [orig] = await db.select().from(schema_exports.directorShots).where(and(eq(schema_exports.directorShots.id, id), isNull(schema_exports.directorShots.deletedAt)));
  if (!orig) return notFound(c10, "\u955C\u5934\u4E0D\u5B58\u5728");
  let ts2 = now(), groupRoot = orig.variantOf ?? orig.id, sameGroup = (await db.select().from(schema_exports.directorShots).where(and(isNull(schema_exports.directorShots.deletedAt), eq(schema_exports.directorShots.sceneId, orig.sceneId)))).filter((s) => (s.variantOf ?? s.id) === groupRoot), maxIndex = sameGroup.reduce((m, s) => Math.max(m, s.variantIndex ?? 0), 0), code = await generateShotCode(orig.projectId, orig.sceneId), res = await db.insert(schema_exports.directorShots).values({
    projectId: orig.projectId,
    sceneId: orig.sceneId,
    code,
    sortOrder: orig.sortOrder,
    mode: orig.mode,
    parentShotId: orig.parentShotId,
    useParentLastFrame: orig.useParentLastFrame,
    prompt: orig.prompt,
    params: orig.params,
    duration: orig.duration,
    ratio: orig.ratio,
    resolution: orig.resolution,
    generateAudio: orig.generateAudio,
    referenceImages: orig.referenceImages,
    stage3d: orig.stage3d,
    media: orig.media,
    imageResolution: orig.imageResolution,
    imageQuality: orig.imageQuality,
    posX: orig.posX ?? 100,
    posY: (orig.posY ?? 100) + sameGroup.length * 160,
    configId: orig.configId,
    model: orig.model,
    variantOf: groupRoot,
    variantIndex: maxIndex + 1,
    isActive: 0,
    createdAt: ts2,
    updatedAt: ts2
  }), newId = getInsertId(res);
  await duplicateIncomingEdges(orig.id, newId);
  let [newShot] = await db.select().from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, newId));
  return created(c10, shotToApi(newShot, []));
});
app23.put("/projects/:id/timeline", async (c10) => {
  let projectId = Number(c10.req.param("id")), body6 = await c10.req.json();
  if (!Array.isArray(body6.shot_ids)) return badRequest(c10, "shot_ids \u5FC5\u987B\u4E3A\u6570\u7EC4");
  let ts2 = now();
  for (let i = 0; i < body6.shot_ids.length; i++)
    await db.update(schema_exports.directorShots).set({ sortOrder: i, updatedAt: ts2 }).where(and(eq(schema_exports.directorShots.id, body6.shot_ids[i]), eq(schema_exports.directorShots.projectId, projectId)));
  return success(c10, { sorted: body6.shot_ids.length });
});
app23.post("/shots/:id/generate", async (c10) => {
  let shotId = Number(c10.req.param("id")), body6 = await c10.req.json(), [shot] = await db.select().from(schema_exports.directorShots).where(and(eq(schema_exports.directorShots.id, shotId), isNull(schema_exports.directorShots.deletedAt)));
  if (!shot) return notFound(c10, "\u955C\u5934\u4E0D\u5B58\u5728");
  if (shotMediaOf(shot) === "image") return generateImageShot(c10, shot, body6, takeToApi);
  let count4 = Math.min(Math.max(Number(body6.count) || 1, 1), 4), fanout = body6.fanout !== !1, params = shot.params ? tryParseJson2(shot.params) : {}, [proj] = await db.select({ settings: schema_exports.directorProjects.settings }).from(schema_exports.directorProjects).where(eq(schema_exports.directorProjects.id, shot.projectId)), parentFrame = await loadParentFrame(shot);
  if (!parentFrame.ok) return badRequest(c10, parentFrame.message);
  let requestedConfigId = body6.config_id ?? shot.configId, config2 = requestedConfigId ? await getConfigById(requestedConfigId) : null, usedRequestedConfig = !!config2;
  if (config2 || (config2 = await getActiveConfig("video")), !config2) return badRequest(c10, "\u672A\u914D\u7F6E\u89C6\u9891\u6A21\u578B\uFF0C\u8BF7\u5148\u5230\u300C\u8BBE\u7F6E\u300D\u9875\u6DFB\u52A0\u5E76\u542F\u7528\u89C6\u9891 AI \u670D\u52A1");
  let wantedModel = usedRequestedConfig ? body6.model !== void 0 ? body6.model : shot.model : void 0, videoModel = wantedModel && config2.models?.includes(wantedModel) ? wantedModel : void 0, sendPlan = await collectShotInputs(shot, sendCapsOf("video", config2), parentFrame.parent);
  if (sendPlan.blocked) return badRequest(c10, blockMessage(sendPlan.blocked));
  let firstFrameUrl = sendPlan.firstFrameUrl, referenceImageUrls = sendPlan.imageUrls, finalPrompt = buildFinalPrompt(appendWiredTexts(shot.prompt || "", sendPlan.texts), params, promptStyleOf(proj?.settings), sendPlan.hasFirstFrame);
  sendPlan.stageSent && (finalPrompt = appendStageReferenceHint(finalPrompt, getContentLanguage()));
  let ts2 = now(), groupRoot = shot.variantOf ?? shot.id, nextVariantIndex = (await db.select().from(schema_exports.directorShots).where(and(isNull(schema_exports.directorShots.deletedAt), eq(schema_exports.directorShots.sceneId, shot.sceneId)))).filter((s) => (s.variantOf ?? s.id) === groupRoot).reduce((m, s) => Math.max(m, s.variantIndex ?? 0), 0) + 1, affectedShots = [shot], hasLiveTake = (await db.select({ status: schema_exports.directorTakes.status }).from(schema_exports.directorTakes).where(eq(schema_exports.directorTakes.shotId, shotId))).some((t2) => t2.status !== "failed");
  for (let i = 0; i < count4; i++) {
    let targetShotId = shotId;
    if (fanout && (i > 0 || hasLiveTake)) {
      let code = await generateShotCode(shot.projectId, shot.sceneId), cloneRes = await db.insert(schema_exports.directorShots).values({
        projectId: shot.projectId,
        sceneId: shot.sceneId,
        code,
        sortOrder: shot.sortOrder,
        mode: shot.mode,
        parentShotId: shot.parentShotId,
        useParentLastFrame: shot.useParentLastFrame,
        prompt: shot.prompt,
        params: shot.params,
        duration: shot.duration,
        ratio: shot.ratio,
        resolution: shot.resolution,
        generateAudio: shot.generateAudio,
        referenceImages: shot.referenceImages,
        stage3d: shot.stage3d,
        media: shot.media,
        posX: shot.posX ?? 100,
        posY: (shot.posY ?? 100) + nextVariantIndex * 160,
        configId: shot.configId,
        model: shot.model,
        variantOf: groupRoot,
        variantIndex: nextVariantIndex,
        isActive: 0,
        createdAt: ts2,
        updatedAt: ts2
      });
      targetShotId = getInsertId(cloneRes), nextVariantIndex++, await duplicateIncomingEdges(shot.id, targetShotId);
      let [clone3] = await db.select().from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, targetShotId));
      clone3 && affectedShots.push(clone3);
    }
    let takeRes = await db.insert(schema_exports.directorTakes).values({
      shotId: targetShotId,
      status: "pending",
      createdAt: ts2,
      updatedAt: ts2
    }), takeId = getInsertId(takeRes);
    try {
      let sysTaskId = await generateVideo({
        prompt: finalPrompt,
        firstFrameUrl: referenceImageUrls.length ? firstFrameUrl : void 0,
        referenceImageUrls: referenceImageUrls.length ? referenceImageUrls : void 0,
        // 每张图在上游的角色（send-plan 定的）；适配器只在模型声明了参考图 / 尾帧时才发出去
        imageRoles: referenceImageUrls.length ? sendPlan.imageRoles : void 0,
        lastFrameUrl: sendPlan.lastFrameUrl,
        generateAudio: shot.generateAudio === 1,
        duration: shot.duration ?? 5,
        aspectRatio: shot.ratio ?? "16:9",
        resolution: shot.resolution ?? "720p",
        configId: config2.id,
        model: videoModel,
        forceNew: !0
      });
      await db.update(schema_exports.directorTakes).set({ status: "processing", taskId: sysTaskId, updatedAt: now() }).where(eq(schema_exports.directorTakes.id, takeId));
    } catch (err) {
      await db.update(schema_exports.directorTakes).set({ status: "failed", error: safeTaskError(err), updatedAt: now() }).where(eq(schema_exports.directorTakes.id, takeId));
    }
  }
  let { inArray: inArray4 } = await Promise.resolve().then(() => (init_drizzle_orm(), drizzle_orm_exports)), affectedIds = affectedShots.map((s) => s.id), allNewTakes = await db.select().from(schema_exports.directorTakes).where(inArray4(schema_exports.directorTakes.shotId, affectedIds)).orderBy(desc(schema_exports.directorTakes.id)), takesByShotNew = /* @__PURE__ */ new Map();
  for (let t2 of allNewTakes)
    takesByShotNew.has(t2.shotId) || takesByShotNew.set(t2.shotId, []), takesByShotNew.get(t2.shotId).push(t2);
  let [refreshedOrig] = await db.select().from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, shotId)), shotsApi = affectedShots.map((s) => {
    let refreshed = s.id === shotId ? refreshedOrig ?? s : s;
    return shotToApi(refreshed, (takesByShotNew.get(s.id) ?? []).map(takeToApi));
  }), origTakes = (takesByShotNew.get(shotId) ?? []).map(takeToApi);
  return success(c10, { shot_id: shotId, shots: shotsApi, takes: origTakes, inputs_dropped: droppedForApi(sendPlan) });
});
app23.get("/projects/:id/progress", async (c10) => {
  let projectId = Number(c10.req.param("id")), shotRows = await db.select({ id: schema_exports.directorShots.id }).from(schema_exports.directorShots).where(and(eq(schema_exports.directorShots.projectId, projectId), isNull(schema_exports.directorShots.deletedAt)));
  if (!shotRows.length) return success(c10, { active: 0, takes: [] });
  let { inArray: inArray4 } = await Promise.resolve().then(() => (init_drizzle_orm(), drizzle_orm_exports)), shotIds = shotRows.map((r) => r.id), allTakes = await db.select().from(schema_exports.directorTakes).where(inArray4(schema_exports.directorTakes.shotId, shotIds)), cutoff = new Date(Date.now() - 6e4).toISOString(), activeTakes = allTakes.filter(
    (t2) => t2.status === "pending" || t2.status === "processing" || (t2.status === "completed" || t2.status === "failed") && t2.updatedAt >= cutoff
  ), activeTakesApi = activeTakes.map((t2) => ({
    id: t2.id,
    shot_id: t2.shotId,
    status: t2.status,
    video_url: t2.videoUrl,
    poster_url: t2.posterUrl,
    last_frame_url: t2.lastFrameUrl,
    image_url: t2.imageUrl ?? null,
    width: t2.width ?? null,
    height: t2.height ?? null,
    duration: t2.duration ?? null,
    error: t2.error,
    updated_at: t2.updatedAt
  })), activeCount = activeTakes.filter((t2) => t2.status === "pending" || t2.status === "processing").length;
  return success(c10, { active: activeCount, takes: activeTakesApi });
});
app23.post("/shots/:id/takes/:takeId/select", async (c10) => {
  let shotId = Number(c10.req.param("id")), takeId = Number(c10.req.param("takeId")), [take] = await db.select().from(schema_exports.directorTakes).where(and(eq(schema_exports.directorTakes.id, takeId), eq(schema_exports.directorTakes.shotId, shotId)));
  return take ? (await db.update(schema_exports.directorShots).set({ selectedTakeId: takeId, updatedAt: now() }).where(eq(schema_exports.directorShots.id, shotId)), success(c10, { selected: !0, take_id: takeId })) : notFound(c10, "Take \u4E0D\u5B58\u5728");
});
app23.delete("/takes/:id", async (c10) => {
  let id = Number(c10.req.param("id")), [take] = await db.select().from(schema_exports.directorTakes).where(eq(schema_exports.directorTakes.id, id));
  if (!take) return notFound(c10, "Take \u4E0D\u5B58\u5728");
  let [shot] = await db.select().from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, take.shotId));
  return shot?.selectedTakeId === id && await db.update(schema_exports.directorShots).set({ selectedTakeId: null, updatedAt: now() }).where(eq(schema_exports.directorShots.id, take.shotId)), await db.delete(schema_exports.directorTakes).where(eq(schema_exports.directorTakes.id, id)), success(c10, { deleted: !0 });
});
app23.post("/projects/:id/import-video", async (c10) => {
  let projectId = Number(c10.req.param("id")), [project2] = await db.select().from(schema_exports.directorProjects).where(and(eq(schema_exports.directorProjects.id, projectId), isNull(schema_exports.directorProjects.deletedAt)));
  if (!project2) return notFound(c10, "\u9879\u76EE\u4E0D\u5B58\u5728");
  let body6 = await c10.req.json().catch(() => ({})), messageId = Number(body6.quick_message_id);
  if (!Number.isInteger(messageId) || messageId <= 0) return badRequest(c10, "\u9700\u8981 quick_message_id");
  let [msg] = await db.select().from(schema_exports.quickMessages).where(eq(schema_exports.quickMessages.id, messageId));
  if (!msg) return notFound(c10, "\u89C6\u9891\u4E0D\u5B58\u5728");
  if (msg.kind !== "video" || msg.status !== "done" || !msg.mediaUrl)
    return badRequest(c10, "\u53EA\u80FD\u52A0\u5165\u5DF2\u7ECF\u751F\u6210\u5B8C\u6210\u7684\u89C6\u9891");
  if (!fs15.existsSync(toAbsPath3(msg.mediaUrl))) return badRequest(c10, "\u89C6\u9891\u6587\u4EF6\u4E0D\u5B58\u5728");
  let msgParams = {};
  try {
    msgParams = msg.params ? JSON.parse(msg.params) : {};
  } catch {
  }
  let ts2 = now(), sceneId = (await db.select().from(schema_exports.directorScenes).where(eq(schema_exports.directorScenes.projectId, projectId)).orderBy(desc(schema_exports.directorScenes.sortOrder), desc(schema_exports.directorScenes.id)))[0]?.id;
  if (!sceneId) {
    let sceneRes = await db.insert(schema_exports.directorScenes).values({
      projectId,
      title: "\u7B2C\u4E00\u573A",
      sortOrder: 0,
      createdAt: ts2,
      updatedAt: ts2
    });
    sceneId = getInsertId(sceneRes);
  }
  let last2 = (await db.select().from(schema_exports.directorShots).where(and(eq(schema_exports.directorShots.projectId, projectId), isNull(schema_exports.directorShots.deletedAt))).orderBy(desc(schema_exports.directorShots.sortOrder), desc(schema_exports.directorShots.id)))[0], sortOrder = (last2?.sortOrder ?? -1) + 1, posX = last2 ? (last2.posX ?? 100) + 240 : 100, posY = last2 ? last2.posY ?? 100 : 100, code = await generateShotCode(projectId, sceneId), duration3 = Number.isInteger(msgParams.duration) && msgParams.duration > 0 ? msgParams.duration : 5, shotRes = await db.insert(schema_exports.directorShots).values({
    projectId,
    sceneId,
    code,
    sortOrder,
    mode: "t2v",
    prompt: typeof msgParams.prompt == "string" ? msgParams.prompt : "",
    duration: duration3,
    ratio: typeof msgParams.ratio == "string" && msgParams.ratio ? msgParams.ratio : project2.aspectRatio || "16:9",
    resolution: typeof msgParams.resolution == "string" && msgParams.resolution ? msgParams.resolution : "720p",
    generateAudio: msgParams.generate_audio ? 1 : 0,
    posX,
    posY,
    configId: msg.configId ?? null,
    model: msg.model ?? null,
    createdAt: ts2,
    updatedAt: ts2
  }), shotId = getInsertId(shotRes), lastFrameUrl = await extractVideoLastFrame(msg.mediaUrl).catch(() => null), takeRes = await db.insert(schema_exports.directorTakes).values({
    shotId,
    status: "completed",
    videoUrl: msg.mediaUrl,
    posterUrl: msg.posterUrl ?? null,
    lastFrameUrl: lastFrameUrl ?? null,
    duration: await measureVideoSeconds(msg.mediaUrl),
    createdAt: ts2,
    updatedAt: ts2
  }), takeId = getInsertId(takeRes);
  await db.update(schema_exports.directorShots).set({ selectedTakeId: takeId, updatedAt: ts2 }).where(eq(schema_exports.directorShots.id, shotId)), await db.update(schema_exports.directorProjects).set({ updatedAt: ts2 }).where(eq(schema_exports.directorProjects.id, projectId));
  let [shot] = await db.select().from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, shotId)), [take] = await db.select().from(schema_exports.directorTakes).where(eq(schema_exports.directorTakes.id, takeId));
  return created(c10, {
    project_id: projectId,
    project_title: project2.title,
    shot: shotToApi(shot, [takeToApi(take)])
  });
});
app23.post("/shots/:id/polish", async (c10) => {
  let shotId = Number(c10.req.param("id")), body6 = await c10.req.json();
  if (!body6.prompt?.trim()) return badRequest(c10, "\u63D0\u793A\u8BCD\u4E0D\u80FD\u4E3A\u7A7A");
  let style = body6.style === "refined" || body6.style === "simple" ? body6.style : null;
  if (!style) {
    let [shot] = await db.select({ projectId: schema_exports.directorShots.projectId }).from(schema_exports.directorShots).where(eq(schema_exports.directorShots.id, shotId)), [proj] = shot ? await db.select({ settings: schema_exports.directorProjects.settings }).from(schema_exports.directorProjects).where(eq(schema_exports.directorProjects.id, shot.projectId)) : [];
    style = promptStyleOf(proj?.settings);
  }
  try {
    if (wantsEventStream(c10))
      return await assertDirectorPolishConfig(), serveDirectRunSse(
        c10,
        ({ signal, channelKey }) => polishShotPrompt(body6.prompt, body6.params || {}, style, {
          abortSignal: signal,
          live: { channelKey, targetId: shotId, proseMode: "text-only" }
        }),
        (err) => ({ code: "polish_failed", message: `AI \u6DA6\u8272\u5931\u8D25\uFF1A${err?.message || err}` })
      );
    let { polished, model } = await polishShotPrompt(body6.prompt, body6.params || {}, style);
    return success(c10, { polished, model });
  } catch (err) {
    let studioErr = extractStudioServiceError(err);
    return studioErr ? c10.json(studioErr.toJSON(), studioErr.status) : err.message?.includes("\u672A\u914D\u7F6E\u6587\u672C\u6A21\u578B") ? c10.json({ code: 400, message: err.message }, 400) : serverError(c10, `AI \u6DA6\u8272\u5931\u8D25\uFF1A${err.message}`);
  }
});
app23.post("/projects/:id/export", async (c10) => {
  let projectId = Number(c10.req.param("id")), body6 = await c10.req.json().catch(() => ({})), suite = await checkFfmpegSuite();
  if (!suite.ffmpeg || !suite.ffprobe)
    return badRequest(c10, "\u672C\u673A ffmpeg \u4E0D\u53EF\u7528\uFF0C\u65E0\u6CD5\u5BFC\u51FA\uFF08\u8BF7\u786E\u4FDD ffmpeg \u5DF2\u6B63\u786E\u5B89\u88C5\uFF09");
  let explicitShotIds = Array.isArray(body6?.shot_ids) ? body6.shot_ids : void 0, allShots = await db.select().from(schema_exports.directorShots).where(and(eq(schema_exports.directorShots.projectId, projectId), isNull(schema_exports.directorShots.deletedAt))).orderBy(asc(schema_exports.directorShots.sortOrder), asc(schema_exports.directorShots.id)), orderedShotIds;
  if (explicitShotIds)
    orderedShotIds = explicitShotIds;
  else {
    let scenes2 = await db.select().from(schema_exports.directorScenes).where(eq(schema_exports.directorScenes.projectId, projectId));
    orderedShotIds = resolveCutSequence(
      allShots.map((s) => ({
        id: s.id,
        scene_id: s.sceneId,
        parent_shot_id: s.parentShotId,
        sort_order: s.sortOrder ?? 0,
        is_active: s.isActive ?? 1,
        variant_of: s.variantOf ?? null,
        variant_index: s.variantIndex ?? 0,
        deleted_at: s.deletedAt ?? null
      })),
      scenes2.map((sc2) => ({ id: sc2.id, sort_order: sc2.sortOrder ?? 0 }))
    );
  }
  let shotById = new Map(allShots.map((s) => [s.id, s])), selectedTakeIds = orderedShotIds.map((id) => shotById.get(id)?.selectedTakeId).filter((id) => id != null), { inArray: inArray4 } = await Promise.resolve().then(() => (init_drizzle_orm(), drizzle_orm_exports)), takesArr = selectedTakeIds.length > 0 ? await db.select().from(schema_exports.directorTakes).where(inArray4(schema_exports.directorTakes.id, selectedTakeIds)) : [], takeById = new Map(takesArr.map((t2) => [t2.id, t2])), clips = [];
  for (let id of orderedShotIds) {
    let shot = shotById.get(id);
    if (!shot?.selectedTakeId) continue;
    let take = takeById.get(shot.selectedTakeId);
    if (take?.status === "completed" && take.videoUrl) {
      let absPath = toAbsPath3(take.videoUrl);
      fs15.existsSync(absPath) && clips.push({ videoUrl: take.videoUrl, shotId: shot.id });
    }
  }
  if (clips.length === 0) return badRequest(c10, "\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u955C\u5934\u89C6\u9891\uFF08\u8BF7\u5148\u751F\u6210\u5E76\u9009\u7528\u81F3\u5C11\u4E00\u4E2A\u955C\u5934\u7684\u89C6\u9891\uFF09");
  let ts2 = now(), exportRes = await db.insert(schema_exports.directorExports).values({
    projectId,
    status: "processing",
    createdAt: ts2,
    updatedAt: ts2
  }), exportId = getInsertId(exportRes);
  return doExport(exportId, projectId, clips).catch(async (err) => {
    await db.update(schema_exports.directorExports).set({
      status: "failed",
      error: err.message,
      updatedAt: now()
    }).where(eq(schema_exports.directorExports.id, exportId));
  }), created(c10, { export_id: exportId, status: "processing" });
});
async function doExport(exportId, projectId, clips) {
  let listDir = path15.join(STORAGE_ROOT, "temp");
  fs15.mkdirSync(listDir, { recursive: !0 });
  let listPath = path15.join(listDir, `director-export-${v4_default()}.txt`), inputs = [], filterParts = [], totalStreams = clips.length;
  for (let i = 0; i < clips.length; i++)
    inputs.push(toAbsPath3(clips[i].videoUrl)), filterParts.push(
      `[${i}:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=24,setsar=1[v${i}]`,
      // 兼容无音轨：先尝试音频流，如果没有则用 aevalsrc 生成静音
      `[${i}:a]anull[a${i}]`
    );
  let vConcat = Array.from({ length: totalStreams }, (_11, i) => `[v${i}]`).join(""), aConcat = Array.from({ length: totalStreams }, (_11, i) => `[a${i}]`).join(""), filterComplex = [
    ...filterParts,
    `${vConcat}concat=n=${totalStreams}:v=1:a=0[vout]`,
    `${aConcat}concat=n=${totalStreams}:v=0:a=1[aout]`
  ].join(";"), outputDir = path15.join(STORAGE_ROOT, "director-exports");
  fs15.mkdirSync(outputDir, { recursive: !0 });
  let outputFilename = `${v4_default()}.mp4`, outputPath = path15.join(outputDir, outputFilename);
  await new Promise((resolve10, reject3) => {
    let cmd = (0, import_fluent_ffmpeg.default)();
    for (let input2 of inputs) cmd = cmd.input(input2);
    let aFilters = [];
    for (let i = 0; i < inputs.length; i++)
      aFilters.push(`[${i}:a]anull[a${i}]`);
    let simpleFilterParts = [];
    for (let i = 0; i < inputs.length; i++)
      simpleFilterParts.push(`[${i}:v]scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=24,setsar=1[v${i}]`), simpleFilterParts.push(`[${i}:a]aresample=async=1[a${i}]`);
    let simpleVConcat = Array.from({ length: inputs.length }, (_11, i) => `[v${i}]`).join(""), simpleAConcat = Array.from({ length: inputs.length }, (_11, i) => `[a${i}]`).join("");
    simpleFilterParts.push(`${simpleVConcat}concat=n=${inputs.length}:v=1:a=0[vout]`), simpleFilterParts.push(`${simpleAConcat}concat=n=${inputs.length}:v=0:a=1[aout]`), cmd.complexFilter(simpleFilterParts.join(";")).outputOptions(["-map", "[vout]", "-map", "[aout]", "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-c:a", "aac", "-ar", "48000", "-movflags", "+faststart"]).output(outputPath).on("end", () => resolve10()).on("error", (err) => {
      reject3(err);
    }).run();
  }).catch(async () => {
    let listContent = inputs.map((v10) => `file '${v10}'`).join(`
`);
    fs15.writeFileSync(listPath, listContent, "utf-8"), await new Promise((resolve10, reject3) => {
      (0, import_fluent_ffmpeg.default)().input(listPath).inputOptions(["-f", "concat", "-safe", "0"]).outputOptions(["-c:v", "libx264", "-preset", "medium", "-crf", "23", "-c:a", "aac", "-ar", "48000", "-movflags", "+faststart"]).output(outputPath).on("end", () => resolve10()).on("error", reject3).run();
    }), fs15.existsSync(listPath) && fs15.unlinkSync(listPath);
  }), fs15.existsSync(listPath) && fs15.unlinkSync(listPath);
  let duration3 = await getVideoDuration2(outputPath), videoUrl = `static/director-exports/${outputFilename}`;
  await extractVideoPoster(videoUrl), await db.update(schema_exports.directorExports).set({
    status: "completed",
    videoUrl,
    updatedAt: now()
  }).where(eq(schema_exports.directorExports.id, exportId));
}
app23.post("/projects/:id/compose", async (c10) => {
  let projectId = Number(c10.req.param("id")), body6 = await c10.req.json().catch(() => ({}));
  if (!Array.isArray(body6?.shot_ids) || body6.shot_ids.length < 2)
    return badRequest(c10, "\u8BF7\u81F3\u5C11\u9009\u62E9 2 \u4E2A\u955C\u5934\u8FDB\u884C\u62FC\u63A5\uFF08shot_ids \u81F3\u5C11 2 \u4E2A\uFF09");
  let clientShotIds = body6.shot_ids.map(Number).filter((n) => Number.isFinite(n) && n > 0);
  if (clientShotIds.length < 2)
    return badRequest(c10, "shot_ids \u683C\u5F0F\u4E0D\u6B63\u786E\uFF0C\u9700\u8981\u6B63\u6574\u6570\u6570\u7EC4");
  let suite = await checkFfmpegSuite();
  if (!suite.ffmpeg || !suite.ffprobe)
    return badRequest(c10, "\u672C\u673A ffmpeg \u4E0D\u53EF\u7528\uFF0C\u65E0\u6CD5\u62FC\u63A5\uFF08\u8BF7\u786E\u4FDD ffmpeg \u5DF2\u6B63\u786E\u5B89\u88C5\uFF09");
  let { inArray: inArray4 } = await Promise.resolve().then(() => (init_drizzle_orm(), drizzle_orm_exports)), candidateShots = await db.select().from(schema_exports.directorShots).where(and(
    eq(schema_exports.directorShots.projectId, projectId),
    inArray4(schema_exports.directorShots.id, clientShotIds),
    isNull(schema_exports.directorShots.deletedAt)
  ));
  if (candidateShots.length !== clientShotIds.length) {
    let foundIds = new Set(candidateShots.map((s) => s.id)), missing = clientShotIds.filter((id) => !foundIds.has(id));
    return badRequest(c10, `\u4EE5\u4E0B\u955C\u5934\u4E0D\u5C5E\u4E8E\u8BE5\u9879\u76EE\u6216\u5DF2\u5220\u9664\uFF1A${missing.join(", ")}`);
  }
  let takeIds = candidateShots.map((s) => s.selectedTakeId).filter((id) => id != null), takesArr = takeIds.length > 0 ? await db.select().from(schema_exports.directorTakes).where(inArray4(schema_exports.directorTakes.id, takeIds)) : [], takeById = new Map(takesArr.map((t2) => [t2.id, t2])), positioned = candidateShots.map((s) => ({
    id: String(s.id),
    x: s.posX ?? 0,
    y: s.posY ?? 0,
    width: 148,
    height: 120
  })), orderedShotIds = orderByPosition(positioned).map((p) => Number(p.id)), shotById = new Map(candidateShots.map((s) => [s.id, s])), clips = [];
  for (let id of orderedShotIds) {
    let shot = shotById.get(id);
    if (!shot?.selectedTakeId) continue;
    let take = takeById.get(shot.selectedTakeId);
    if (take?.status === "completed" && take.videoUrl) {
      let absPath = toAbsPath3(take.videoUrl);
      fs15.existsSync(absPath) && clips.push({ videoUrl: take.videoUrl, shotId: shot.id });
    }
  }
  if (clips.length < 2)
    return badRequest(c10, `\u6240\u9009\u955C\u5934\u4E2D\u53EA\u6709 ${clips.length} \u4E2A\u6709\u5DF2\u5B8C\u6210\u7684\u89C6\u9891\uFF0C\u62FC\u63A5\u9700\u8981\u81F3\u5C11 2 \u4E2A`);
  let ts2 = now(), exportRes = await db.insert(schema_exports.directorExports).values({
    projectId,
    status: "processing",
    exportType: "selection",
    shotIds: JSON.stringify(orderedShotIds),
    createdAt: ts2,
    updatedAt: ts2
  }), exportId = getInsertId(exportRes);
  return doExport(exportId, projectId, clips).catch(async (err) => {
    await db.update(schema_exports.directorExports).set({
      status: "failed",
      error: err.message,
      updatedAt: now()
    }).where(eq(schema_exports.directorExports.id, exportId));
  }), created(c10, { export_id: exportId, status: "processing" });
});
app23.get("/exports/:id/file", async (c10) => {
  let exportId = Number(c10.req.param("id"));
  if (!exportId) return badRequest(c10, "\u65E0\u6548\u7684 export id");
  let [exp] = await db.select().from(schema_exports.directorExports).where(eq(schema_exports.directorExports.id, exportId));
  if (!exp) return notFound(c10, "export \u4E0D\u5B58\u5728");
  if (!exp.videoUrl) return notFound(c10, "\u89C6\u9891\u6587\u4EF6\u5C1A\u672A\u751F\u6210");
  let absPath = toAbsPath3(exp.videoUrl);
  return fs15.existsSync(absPath) ? success(c10, { path: absPath }) : notFound(c10, "\u89C6\u9891\u6587\u4EF6\u4E0D\u5B58\u5728");
});
registerFlowRoutes(app23);
var director_default = app23;

export { app23, buildProjectDetail, buildProjectSummary, detectCycle, director_default, doExport, getVideoDuration2, shotToApi, takeToApi, toAbsPath3, tryParseJson2 };
