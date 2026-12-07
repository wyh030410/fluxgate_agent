// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { CONNECTION_ROLES } from "./connection-role";
import { cycleCreatedBy } from "./workflow-graph";

function defaultRole(from) {
  return from === "text" ? "input" : from === "video-shot" ? "first" : "reference";
}
function checkEdge(input2) {
  let { from, to: to2, links } = input2;
  if (to2.kind !== "image-shot" && to2.kind !== "video-shot") return { ok: !1, reason: "target_not_shot" };
  if (from.id === to2.id) return { ok: !1, reason: "self" };
  if (from.kind === "video-shot" && to2.kind === "image-shot") return { ok: !1, reason: "video_into_image" };
  let role2 = input2.role ?? defaultRole(from.kind);
  if (!CONNECTION_ROLES.includes(role2)) return { ok: !1, reason: from.kind === "text" ? "text_role" : "picture_role" };
  if (from.kind === "text") {
    if (role2 !== "input") return { ok: !1, reason: "text_role" };
  } else {
    if (role2 === "input") return { ok: !1, reason: "picture_role" };
    if (from.kind === "video-shot" && role2 !== "first") return { ok: !1, reason: "video_source_role" };
    if (to2.kind === "image-shot" && role2 === "first") return { ok: !1, reason: "first_into_image" };
    if (to2.kind === "image-shot" && role2 === "last") return { ok: !1, reason: "last_into_image" };
    if (from.stage && (role2 === "first" || role2 === "last")) return { ok: !1, reason: "stage_frame" };
    if (role2 === "last" && (from.kind !== "image" || !input2.lastFrameSupported)) return { ok: !1, reason: "last_unsupported" };
  }
  if (links.some((l2) => l2.from === from.id && l2.to === to2.id)) return { ok: !1, reason: "duplicate" };
  if (role2 === "first" && links.some((l2) => l2.to === to2.id && l2.role === "first")) return { ok: !1, reason: "second_first" };
  if (from.kind === "image-shot" || from.kind === "video-shot") {
    let shotSet = /* @__PURE__ */ new Set([...input2.shotIds, from.id, to2.id]), edges = links.filter((l2) => shotSet.has(l2.from) && shotSet.has(l2.to)).map((l2) => ({ fromNodeId: l2.from, toNodeId: l2.to }));
    if (cycleCreatedBy([...shotSet], edges, { fromNodeId: from.id, toNodeId: to2.id }).length > 0) return { ok: !1, reason: "cycle" };
  }
  return { ok: !0, role: role2 };
}

export { checkEdge, defaultRole };
