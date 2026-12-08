// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db, getInsertId } from "../db/index";
import { schema_exports } from "../db/schema";
import { resolveMediaAbsPath } from "./quick-media";
import { roleOf } from "../utils/flow/connection-role";
import { checkEdge } from "../utils/flow/edge-rules";
import { FLOW_NODE_SIZE, STAGE_SOURCE, planShotSend } from "../utils/flow/send-plan";
import { resolveImageCapabilities, resolveVideoCapabilities } from "../utils/media-capabilities";
import { now } from "../utils/response";
import { and, asc, eq, inArray, isNull } from "drizzle-orm";

/* ---- */
var NODE_KINDS = ["text", "image"], IMAGE_ORIGINS = ["upload", "library", "mine", "stage3d", "paste", "take"], NODE_TEXT_MAX = 4e3, NODE_TITLE_MAX = 80, FlowRequestError = class extends Error {
};
function parseJson2(raw2) {
  if (!raw2) return null;
  try {
    let v10 = JSON.parse(raw2);
    return v10 && typeof v10 == "object" && !Array.isArray(v10) ? v10 : null;
  } catch {
    return null;
  }
}
function nodeToApi(row) {
  return {
    id: row.id,
    project_id: row.projectId,
    scene_id: row.sceneId,
    kind: row.kind,
    title: row.title ?? "",
    text: row.text ?? "",
    image_url: row.imageUrl ?? null,
    image_meta: parseJson2(row.imageMeta) ?? {},
    pos_x: row.posX ?? 100,
    pos_y: row.posY ?? 100,
    created_at: row.createdAt,
    updated_at: row.updatedAt
  };
}
function edgeToApi(row) {
  return {
    id: row.id,
    project_id: row.projectId,
    from_kind: row.fromKind,
    from_id: row.fromId,
    to_shot_id: row.toShotId,
    role: roleOf(row),
    sort: row.sort ?? 0,
    created_at: row.createdAt
  };
}
async function loadProjectFlow(projectId) {
  let nodes = await db.select().from(schema_exports.directorNodes).where(and(eq(schema_exports.directorNodes.projectId, projectId), isNull(schema_exports.directorNodes.deletedAt))).orderBy(asc(schema_exports.directorNodes.id)), edges = await db.select().from(schema_exports.directorEdges).where(eq(schema_exports.directorEdges.projectId, projectId)).orderBy(asc(schema_exports.directorEdges.sort), asc(schema_exports.directorEdges.id));
  return { nodes: nodes.map(nodeToApi), edges: edges.map(edgeToApi) };
}
function isStoredImagePath(v10) {
  return typeof v10 == "string" && /^\/?static\//.test(v10) && !v10.includes("..") && v10.length <= 500;
}
function cleanImageMeta(raw2) {
  let src = raw2 && typeof raw2 == "object" && !Array.isArray(raw2) ? raw2 : {}, out2 = {}, dim = (v10) => typeof v10 == "number" && Number.isFinite(v10) && v10 > 0 && v10 < 1e5 ? Math.round(v10) : void 0, w = dim(src.width), h = dim(src.height);
  w && (out2.width = w), h && (out2.height = h), typeof src.origin == "string" && IMAGE_ORIGINS.includes(src.origin) && (out2.origin = src.origin);
  let asset = src.asset && typeof src.asset == "object" ? src.asset : null;
  if (asset) {
    let title2 = typeof asset.title == "string" ? asset.title.slice(0, 80) : "";
    if (asset.source === "library" && typeof asset.library == "string" && /^[a-z0-9_-]{1,40}$/i.test(asset.library) && Number.isInteger(asset.item_id) && typeof asset.sha256 == "string" && /^[a-f0-9]{64}$/.test(asset.sha256))
      out2.asset = { source: "library", library: asset.library, item_id: asset.item_id, sha256: asset.sha256, title: title2 };
    else if (asset.source === "mine" && typeof asset.id == "string" && asset.id.length > 0 && asset.id.length <= 80)
      out2.asset = { source: "mine", id: asset.id, title: title2 };
    else
      throw new FlowRequestError("image_meta.asset \u4E0D\u5408\u6CD5");
  }
  return out2;
}
function assetBlockReason(meta3) {
  let asset = meta3?.asset && typeof meta3.asset == "object" ? meta3.asset : null;
  if (!asset) return null;
  if (asset.source === "library") {
    let item = db.select({ status: schema_exports.assetItems.status }).from(schema_exports.assetItems).where(and(eq(schema_exports.assetItems.id, Number(asset.item_id)), eq(schema_exports.assetItems.library, String(asset.library)))).get();
    return !item || item.status !== "live" ? "asset_withdrawn" : null;
  }
  return asset.source === "mine" ? db.select({ id: schema_exports.myAssets.id }).from(schema_exports.myAssets).where(eq(schema_exports.myAssets.id, String(asset.id))).get() ? null : "asset_deleted" : null;
}
var shotGraphId = (id) => `s${id}`, nodeGraphId = (id) => `n${id}`, shotMedia = (shot) => shot.media === "image" ? "image" : "video", shotEnd = (shot) => ({ id: shotGraphId(shot.id), kind: shotMedia(shot) === "image" ? "image-shot" : "video-shot" });
function nodeIsStage(node) {
  return parseJson2(node.imageMeta)?.origin === STAGE_SOURCE;
}
async function liveShots(projectId) {
  return db.select().from(schema_exports.directorShots).where(and(eq(schema_exports.directorShots.projectId, projectId), isNull(schema_exports.directorShots.deletedAt)));
}
async function projectLinks(projectId, shots, exceptEdgeId) {
  let links = (await db.select().from(schema_exports.directorEdges).where(eq(schema_exports.directorEdges.projectId, projectId))).filter((e10) => e10.id !== exceptEdgeId).map((e10) => ({
    from: e10.fromKind === "shot" ? shotGraphId(e10.fromId) : nodeGraphId(e10.fromId),
    to: shotGraphId(e10.toShotId),
    role: roleOf(e10)
  })), alive = new Set(shots.map((s) => s.id));
  for (let s of shots)
    s.parentShotId && alive.has(s.parentShotId) && links.push({ from: shotGraphId(s.parentShotId), to: shotGraphId(s.id), role: s.useParentLastFrame ? "first" : "link" });
  return links;
}
var REFUSAL_MESSAGES = {
  target_not_shot: "\u53EA\u80FD\u8FDE\u5230\u955C\u5934",
  self: "\u4E0D\u80FD\u8FDE\u5230\u81EA\u5DF1",
  duplicate: "\u8FD9\u4E24\u4E2A\u8282\u70B9\u5DF2\u7ECF\u8FDE\u8FC7\u4E86",
  text_role: "\u6587\u672C\u53EA\u80FD\u4F5C\u4E3A\u63D0\u793A\u8BCD\u8F93\u5165",
  picture_role: "\u56FE\u7247\u4E0D\u80FD\u5F53\u4F5C\u63D0\u793A\u8BCD\u8F93\u5165\uFF0C\u8BF7\u9009\u300C\u53C2\u8003\u300D\u6216\u300C\u9996\u5E27\u300D",
  first_into_image: "\u56FE\u7247\u955C\u5934\u6CA1\u6709\u9996\u5E27\uFF0C\u56FE\u7247\u53EA\u80FD\u4F5C\u4E3A\u53C2\u8003\u56FE",
  last_into_image: "\u56FE\u7247\u955C\u5934\u6CA1\u6709\u5C3E\u5E27\uFF0C\u56FE\u7247\u53EA\u80FD\u4F5C\u4E3A\u53C2\u8003\u56FE",
  last_unsupported: "\u6240\u9009\u6A21\u578B\u4E0D\u652F\u6301\u5C3E\u5E27",
  second_first: "\u8FD9\u4E2A\u955C\u5934\u5DF2\u7ECF\u6709\u9996\u5E27\u4E86\uFF0C\u8BF7\u5148\u628A\u539F\u6765\u7684\u9996\u5E27\u6539\u6210\u53C2\u8003\u6216\u65AD\u5F00",
  stage_frame: "3D \u6446\u4F4D\u56FE\u53EA\u4F5C\u6784\u56FE\u53C2\u8003\uFF0C\u4E0D\u80FD\u5F53\u9996\u5E27\u6216\u5C3E\u5E27",
  video_into_image: "\u89C6\u9891\u955C\u5934\u4E0D\u80FD\u4F5C\u4E3A\u56FE\u7247\u955C\u5934\u7684\u8F93\u5165",
  video_source_role: "\u89C6\u9891\u955C\u5934\u8FDE\u5230\u89C6\u9891\u955C\u5934\u53EA\u80FD\u662F\u63A5\u7EED\uFF08\u7528\u5B83\u7684\u672B\u5E27\u4F5C\u9996\u5E27\uFF09",
  cycle: "\u8FD9\u6837\u8FDE\u4F1A\u5F62\u6210\u73AF\uFF0C\u4E0D\u5141\u8BB8"
}, edgeRefusalMessage = (reason) => REFUSAL_MESSAGES[reason];
async function resolveSource(projectId, fromKind, fromId, shots) {
  let id = Number(fromId);
  if (!Number.isInteger(id) || id <= 0) throw new FlowRequestError("from_id \u4E0D\u5408\u6CD5");
  if (fromKind === "node") {
    let [node] = await db.select().from(schema_exports.directorNodes).where(and(eq(schema_exports.directorNodes.id, id), isNull(schema_exports.directorNodes.deletedAt)));
    if (!node || node.projectId !== projectId) throw new FlowRequestError("\u6765\u6E90\u8282\u70B9\u4E0D\u5B58\u5728");
    return { end: { id: nodeGraphId(node.id), kind: node.kind === "text" ? "text" : "image", stage: nodeIsStage(node) }, sceneId: node.sceneId };
  }
  if (fromKind === "shot") {
    let shot = shots.find((s) => s.id === id);
    if (!shot) throw new FlowRequestError("\u6765\u6E90\u955C\u5934\u4E0D\u5B58\u5728");
    return { end: shotEnd(shot), sceneId: shot.sceneId };
  }
  throw new FlowRequestError("from_kind \u53EA\u80FD\u662F node \u6216 shot");
}
async function createEdge(projectId, body6, lastFrameSupported2) {
  let shots = await liveShots(projectId), toId = Number(body6.to_shot_id), target = shots.find((s) => s.id === toId);
  if (!target) throw new FlowRequestError("\u76EE\u6807\u955C\u5934\u4E0D\u5B58\u5728");
  let source = await resolveSource(projectId, body6.from_kind, body6.from_id, shots);
  if (source.sceneId !== target.sceneId) throw new FlowRequestError("\u53EA\u80FD\u8FDE\u63A5\u540C\u4E00\u573A\u6B21\u91CC\u7684\u8282\u70B9");
  if (source.end.kind === "video-shot") throw new FlowRequestError("\u89C6\u9891\u955C\u5934\u4E4B\u95F4\u7684\u63A5\u7EED\u8BF7\u7528\u955C\u5934\u7684\u300C\u63A5\u7EED\u300D\u8BBE\u7F6E");
  let role2 = body6.role === void 0 || body6.role === null ? void 0 : String(body6.role), check3 = checkEdge({
    from: source.end,
    to: shotEnd(target),
    role: role2,
    links: await projectLinks(projectId, shots),
    shotIds: shots.map((s) => shotGraphId(s.id)),
    lastFrameSupported: role2 === "last" ? await lastFrameSupported2(target) : !1
  });
  if (!check3.ok) throw new FlowRequestError(edgeRefusalMessage(check3.reason));
  let sort = (await db.select({ sort: schema_exports.directorEdges.sort }).from(schema_exports.directorEdges).where(eq(schema_exports.directorEdges.toShotId, target.id))).reduce((m, e10) => Math.max(m, e10.sort ?? 0), -1) + 1, res = await db.insert(schema_exports.directorEdges).values({
    projectId,
    fromKind: String(body6.from_kind),
    fromId: Number(body6.from_id),
    toShotId: target.id,
    role: check3.role,
    sort,
    createdAt: now()
  }), [row] = await db.select().from(schema_exports.directorEdges).where(eq(schema_exports.directorEdges.id, getInsertId(res)));
  return edgeToApi(row);
}
async function updateEdgeRole(edgeId, roleRaw, lastFrameSupported2) {
  let [edge] = await db.select().from(schema_exports.directorEdges).where(eq(schema_exports.directorEdges.id, edgeId));
  if (!edge) return null;
  let shots = await liveShots(edge.projectId), target = shots.find((s) => s.id === edge.toShotId);
  if (!target) throw new FlowRequestError("\u76EE\u6807\u955C\u5934\u4E0D\u5B58\u5728");
  let source = await resolveSource(edge.projectId, edge.fromKind, edge.fromId, shots), role2 = String(roleRaw), check3 = checkEdge({
    from: source.end,
    to: shotEnd(target),
    role: role2,
    links: await projectLinks(edge.projectId, shots, edge.id),
    shotIds: shots.map((s) => shotGraphId(s.id)),
    lastFrameSupported: role2 === "last" ? await lastFrameSupported2(target) : !1
  });
  if (!check3.ok) throw new FlowRequestError(edgeRefusalMessage(check3.reason));
  return await db.update(schema_exports.directorEdges).set({ role: check3.role }).where(eq(schema_exports.directorEdges.id, edgeId)), edgeToApi({ ...edge, role: check3.role });
}
async function hasWiredFirst(shotId) {
  return (await db.select().from(schema_exports.directorEdges).where(eq(schema_exports.directorEdges.toShotId, shotId))).some((e10) => roleOf(e10) === "first");
}
async function removeEdgesOfNode(nodeId) {
  await db.delete(schema_exports.directorEdges).where(and(eq(schema_exports.directorEdges.fromKind, "node"), eq(schema_exports.directorEdges.fromId, nodeId)));
}
async function removeEdgesOfShots(shotIds) {
  shotIds.length !== 0 && (await db.delete(schema_exports.directorEdges).where(inArray(schema_exports.directorEdges.toShotId, shotIds)), await db.delete(schema_exports.directorEdges).where(and(eq(schema_exports.directorEdges.fromKind, "shot"), inArray(schema_exports.directorEdges.fromId, shotIds))));
}
async function duplicateIncomingEdges(fromShotId, toShotId) {
  let edges = await db.select().from(schema_exports.directorEdges).where(eq(schema_exports.directorEdges.toShotId, fromShotId)).orderBy(asc(schema_exports.directorEdges.sort), asc(schema_exports.directorEdges.id));
  for (let e10 of edges)
    await db.insert(schema_exports.directorEdges).values({
      projectId: e10.projectId,
      fromKind: e10.fromKind,
      fromId: e10.fromId,
      toShotId,
      role: e10.role,
      sort: e10.sort,
      createdAt: now()
    });
}
function sendCapsOf(media, config2) {
  if (media === "image")
    return { maxRefs: resolveImageCapabilities(config2?.settings).max_refs, referenceImages: !0, lastFrame: !1 };
  let caps = resolveVideoCapabilities(config2?.settings);
  return { maxRefs: caps.max_refs, referenceImages: caps.reference_images, lastFrame: caps.last_frame };
}
var BLOCK_MESSAGES = {
  no_image: (label) => `\u56FE\u7247\u7D20\u6750\u300C${label}\u300D\u8FD8\u6CA1\u6709\u56FE\u7247\uFF0C\u8BF7\u5148\u653E\u4E00\u5F20\u56FE\uFF0C\u6216\u65AD\u5F00\u8FD9\u6761\u8FDE\u7EBF`,
  file_missing: (label) => `\u56FE\u7247\u7D20\u6750\u300C${label}\u300D\u7684\u56FE\u7247\u6587\u4EF6\u5DF2\u4E0D\u5728\u672C\u673A\uFF0C\u8BF7\u91CD\u65B0\u653E\u4E00\u5F20`,
  asset_withdrawn: (label) => `\u56FE\u7247\u7D20\u6750\u300C${label}\u300D\u7528\u7684\u7D20\u6750\u5DF2\u4E0B\u67B6\uFF0C\u8BF7\u6362\u4E00\u5F20\u540E\u91CD\u65B0\u751F\u6210`,
  asset_deleted: (label) => `\u56FE\u7247\u7D20\u6750\u300C${label}\u300D\u7528\u7684\u7D20\u6750\u5DF2\u4ECE\u300C\u6211\u7684\u7D20\u6750\u300D\u5220\u9664\uFF0C\u8BF7\u6362\u4E00\u5F20\u540E\u91CD\u65B0\u751F\u6210`,
  no_result: (label) => `\u56FE\u7247\u955C\u5934 ${label} \u8FD8\u6CA1\u6709\u9009\u4E2D\u7684\u56FE\u7247\uFF0C\u8BF7\u5148\u751F\u6210\u5E76\u9009\u7528\u4E00\u5F20`,
  result_missing: (label) => `\u56FE\u7247\u955C\u5934 ${label} \u9009\u4E2D\u7684\u56FE\u7247\u6587\u4EF6\u5DF2\u4E0D\u5728\u672C\u673A\uFF0C\u8BF7\u91CD\u65B0\u751F\u6210`
};
function blockMessage(blocked) {
  return (BLOCK_MESSAGES[blocked.reason] ?? ((l2) => `\u8F93\u5165\u300C${l2}\u300D\u6682\u65F6\u4E0D\u80FD\u7528`))(blocked.label);
}
async function collectShotInputs(shot, caps, parent) {
  let edges = await db.select().from(schema_exports.directorEdges).where(eq(schema_exports.directorEdges.toShotId, shot.id)).orderBy(asc(schema_exports.directorEdges.sort), asc(schema_exports.directorEdges.id)), nodeIds = edges.filter((e10) => e10.fromKind === "node").map((e10) => e10.fromId), shotIds = edges.filter((e10) => e10.fromKind === "shot").map((e10) => e10.fromId), nodes = nodeIds.length ? await db.select().from(schema_exports.directorNodes).where(inArray(schema_exports.directorNodes.id, nodeIds)) : [], srcShots = shotIds.length ? await db.select().from(schema_exports.directorShots).where(inArray(schema_exports.directorShots.id, shotIds)) : [], takeIds = srcShots.map((s) => s.selectedTakeId).filter((id) => id != null), takes = takeIds.length ? await db.select().from(schema_exports.directorTakes).where(inArray(schema_exports.directorTakes.id, takeIds)) : [], wired = [];
  for (let e10 of edges) {
    let role2 = roleOf(e10);
    if (e10.fromKind === "node") {
      let node = nodes.find((n) => n.id === e10.fromId);
      if (!node || node.deletedAt) continue;
      let label = (node.title ?? "").trim() || (node.kind === "text" ? (node.text ?? "").trim().slice(0, 12) : "") || `#${node.id}`, pos = { x: node.posX ?? 0, y: node.posY ?? 0 };
      if (node.kind === "text") {
        wired.push({ key: `node:${node.id}`, edgeId: e10.id, role: "input", kind: "text", label, text: node.text ?? "", ...pos, ...FLOW_NODE_SIZE.text });
        continue;
      }
      let meta3 = parseJson2(node.imageMeta), blocked = null;
      node.imageUrl ? blocked = assetBlockReason(meta3) ?? (resolveMediaAbsPath(node.imageUrl) ? null : "file_missing") : blocked = "no_image", wired.push({
        key: `node:${node.id}`,
        edgeId: e10.id,
        role: role2 === "input" ? "reference" : role2,
        kind: "image",
        label,
        url: node.imageUrl,
        stage: meta3?.origin === STAGE_SOURCE,
        blocked,
        ...pos,
        ...FLOW_NODE_SIZE.image
      });
      continue;
    }
    let src = srcShots.find((s) => s.id === e10.fromId);
    if (!src || src.deletedAt) continue;
    let take = src.selectedTakeId ? takes.find((t2) => t2.id === src.selectedTakeId) : void 0, url2 = take?.status === "completed" ? take.imageUrl : null;
    wired.push({
      key: `shot:${src.id}`,
      edgeId: e10.id,
      role: role2 === "input" ? "reference" : role2,
      kind: "image",
      label: src.code || `#${src.id}`,
      url: url2,
      blocked: url2 ? resolveMediaAbsPath(url2) ? null : "result_missing" : "no_result",
      x: src.posX ?? 0,
      y: src.posY ?? 0,
      ...FLOW_NODE_SIZE.shot
    });
  }
  parent && wired.push({
    key: `parent:${parent.shotId}`,
    edgeId: null,
    role: "first",
    kind: "image",
    label: parent.label,
    url: parent.lastFrameUrl,
    x: parent.x,
    y: parent.y,
    ...FLOW_NODE_SIZE.shot
  });
  let rawRefs = parseRefs(shot.referenceImages);
  return planShotSend({
    media: shotMedia(shot),
    wired,
    panelRefs: rawRefs,
    parentLinked: !!(shot.useParentLastFrame && shot.parentShotId),
    caps
  });
}
function parseRefs(raw2) {
  if (!raw2) return [];
  try {
    let v10 = JSON.parse(raw2);
    return Array.isArray(v10) ? v10.map((item) => typeof item == "string" ? { url: item } : item).filter((item) => item && typeof item.url == "string") : [];
  } catch {
    return [];
  }
}
function droppedForApi(plan) {
  return plan.dropped.map((d) => ({ key: d.key, origin: d.origin, role: d.role, label: d.label, reason: d.skip }));
}
function planForApi(plan) {
  return {
    blocked: plan.blocked ? { ...plan.blocked, message: blockMessage(plan.blocked) } : null,
    items: plan.items.map((i) => ({
      n: i.n,
      key: i.key,
      edge_id: i.edgeId,
      origin: i.origin,
      role: i.role,
      kind: i.kind,
      label: i.label,
      url: i.url ?? null,
      text: i.text ?? null,
      sent: i.sent,
      skip: i.skip ?? null,
      upstream: i.upstream ?? null
    })),
    first_frame_url: plan.firstFrameUrl ?? null,
    last_frame_url: plan.lastFrameUrl ?? null,
    image_urls: plan.imageUrls,
    image_roles: plan.imageRoles,
    texts: plan.texts,
    dropped: droppedForApi(plan)
  };
}

export { BLOCK_MESSAGES, FlowRequestError, IMAGE_ORIGINS, NODE_KINDS, NODE_TEXT_MAX, NODE_TITLE_MAX, REFUSAL_MESSAGES, assetBlockReason, blockMessage, cleanImageMeta, collectShotInputs, createEdge, droppedForApi, duplicateIncomingEdges, edgeRefusalMessage, edgeToApi, hasWiredFirst, isStoredImagePath, liveShots, loadProjectFlow, nodeGraphId, nodeIsStage, nodeToApi, parseJson2, parseRefs, planForApi, projectLinks, removeEdgesOfNode, removeEdgesOfShots, resolveSource, sendCapsOf, shotEnd, shotGraphId, shotMedia, updateEdgeRole };
