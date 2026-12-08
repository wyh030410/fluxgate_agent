// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
import { db } from "../db/index";
import { schema_exports } from "../db/schema";
import { isEpisodeLocked } from "./episode-lock";
import { now } from "../utils/response";
import { and, eq, inArray, isNotNull, isNull } from "drizzle-orm";

/* ---- */

function normalizeForExclusion(name40) {
  return (name40 || "").replace(/[\s　]+/g, "").toLowerCase().replace(/[！-～]/g, (ch2) => String.fromCharCode(ch2.charCodeAt(0) - 65248)).trim();
}
function trashKey(kind, id) {
  return `asset_trash:${kind}:${id}`;
}
function trashGet(kind, id) {
  let row = db.select().from(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, trashKey(kind, id))).get();
  if (!row) return [];
  try {
    return JSON.parse(row.value);
  } catch {
    return [];
  }
}
function trashSet(kind, id, storyboardIds) {
  if (!storyboardIds.length) return;
  let key = trashKey(kind, id), value = JSON.stringify(storyboardIds);
  db.insert(schema_exports.appSettings).values({ key, value, updatedAt: now() }).onConflictDoUpdate({ target: schema_exports.appSettings.key, set: { value, updatedAt: now() } }).run();
}
function trashDelete(kind, id) {
  db.delete(schema_exports.appSettings).where(eq(schema_exports.appSettings.key, trashKey(kind, id))).run();
}
function mentionedInText(assetName, text9) {
  return text9 ? text9.toLowerCase().includes(assetName.toLowerCase()) : !1;
}
function loadLiveEpisodes(dramaId) {
  return db.select().from(schema_exports.episodes).where(and(eq(schema_exports.episodes.dramaId, dramaId), isNull(schema_exports.episodes.deletedAt))).all();
}
function loadEpisode(episodeId) {
  return db.select().from(schema_exports.episodes).where(eq(schema_exports.episodes.id, episodeId)).get();
}
function characterStoryboardCount(episodeId, characterId) {
  let sbIds = db.select({ id: schema_exports.storyboards.id }).from(schema_exports.storyboards).where(and(eq(schema_exports.storyboards.episodeId, episodeId), isNull(schema_exports.storyboards.deletedAt))).all().map((s) => s.id);
  return sbIds.length ? db.select().from(schema_exports.storyboardCharacters).where(and(inArray(schema_exports.storyboardCharacters.storyboardId, sbIds), eq(schema_exports.storyboardCharacters.characterId, characterId))).all().length : 0;
}
function sceneStoryboardCount(episodeId, sceneId) {
  return db.select().from(schema_exports.storyboards).where(and(eq(schema_exports.storyboards.episodeId, episodeId), eq(schema_exports.storyboards.sceneId, sceneId), isNull(schema_exports.storyboards.deletedAt))).all().length;
}
function propStoryboardCount(episodeId, propId) {
  let sbIds = db.select({ id: schema_exports.storyboards.id }).from(schema_exports.storyboards).where(and(eq(schema_exports.storyboards.episodeId, episodeId), isNull(schema_exports.storyboards.deletedAt))).all().map((s) => s.id);
  return sbIds.length ? db.select().from(schema_exports.storyboardProps).where(and(inArray(schema_exports.storyboardProps.storyboardId, sbIds), eq(schema_exports.storyboardProps.propId, propId))).all().length : 0;
}
function getDeleteImpact(kind, assetId) {
  if (kind === "characters") {
    let char = db.select().from(schema_exports.characters).where(eq(schema_exports.characters.id, assetId)).get();
    if (!char) return null;
    let episodes3 = loadLiveEpisodes(char.dramaId), epMap2 = new Map(episodes3.map((ep2) => [ep2.id, ep2])), links2 = db.select().from(schema_exports.episodeCharacters).where(eq(schema_exports.episodeCharacters.characterId, assetId)).all(), sbIds2 = db.select({ storyboardId: schema_exports.storyboardCharacters.storyboardId }).from(schema_exports.storyboardCharacters).where(eq(schema_exports.storyboardCharacters.characterId, assetId)).all().map((l2) => l2.storyboardId), sbEpIds2 = /* @__PURE__ */ new Set();
    if (sbIds2.length) {
      let sbs = db.select({ id: schema_exports.storyboards.id, episodeId: schema_exports.storyboards.episodeId }).from(schema_exports.storyboards).where(and(inArray(schema_exports.storyboards.id, sbIds2), isNull(schema_exports.storyboards.deletedAt))).all();
      for (let sb2 of sbs) sbEpIds2.add(sb2.episodeId);
    }
    let impactEps2 = [.../* @__PURE__ */ new Set([...links2.map((l2) => l2.episodeId), ...sbEpIds2])].map((id) => epMap2.get(id)).filter((ep2) => !!ep2).map((ep2) => ({
      episode_id: ep2.id,
      episode_number: ep2.episodeNumber,
      title: ep2.title,
      locked: isEpisodeLocked(ep2),
      mentioned_in_script: mentionedInText(char.name, ep2.scriptContent || ep2.content || ""),
      storyboard_bindings: characterStoryboardCount(ep2.id, assetId)
    }));
    impactEps2.sort((a, b) => a.episode_number - b.episode_number);
    let lockedEp2 = impactEps2.find((e10) => e10.locked);
    return {
      name: char.name,
      kind,
      episodes: impactEps2,
      blocked: !!lockedEp2,
      blocked_reason: lockedEp2 ? `\u89D2\u8272\u300C${char.name}\u300D\u51FA\u73B0\u5728\u5DF2\u9501\u5B9A\u7684\u7B2C ${lockedEp2.episode_number} \u96C6\uFF0C\u8BF7\u5148\u89E3\u9501\u8BE5\u96C6\u540E\u518D\u5220\u9664\u3002` : void 0
    };
  }
  if (kind === "scenes") {
    let scene = db.select().from(schema_exports.scenes).where(eq(schema_exports.scenes.id, assetId)).get();
    if (!scene) return null;
    let episodes3 = loadLiveEpisodes(scene.dramaId), epMap2 = new Map(episodes3.map((ep2) => [ep2.id, ep2])), links2 = db.select().from(schema_exports.episodeScenes).where(eq(schema_exports.episodeScenes.sceneId, assetId)).all(), directEpId = scene.episodeId, sbsWithScene = db.select({ episodeId: schema_exports.storyboards.episodeId }).from(schema_exports.storyboards).where(and(eq(schema_exports.storyboards.sceneId, assetId), isNull(schema_exports.storyboards.deletedAt))).all(), impactEps2 = [.../* @__PURE__ */ new Set([
      ...links2.map((l2) => l2.episodeId),
      ...directEpId ? [directEpId] : [],
      ...sbsWithScene.map((s) => s.episodeId)
    ])].map((id) => epMap2.get(id)).filter((ep2) => !!ep2).map((ep2) => ({
      episode_id: ep2.id,
      episode_number: ep2.episodeNumber,
      title: ep2.title,
      locked: isEpisodeLocked(ep2),
      mentioned_in_script: mentionedInText(scene.location, ep2.scriptContent || ep2.content || ""),
      storyboard_bindings: sceneStoryboardCount(ep2.id, assetId)
    }));
    impactEps2.sort((a, b) => a.episode_number - b.episode_number);
    let lockedEp2 = impactEps2.find((e10) => e10.locked);
    return {
      name: scene.location,
      kind,
      episodes: impactEps2,
      blocked: !!lockedEp2,
      blocked_reason: lockedEp2 ? `\u573A\u666F\u300C${scene.location}\u300D\u51FA\u73B0\u5728\u5DF2\u9501\u5B9A\u7684\u7B2C ${lockedEp2.episode_number} \u96C6\uFF0C\u8BF7\u5148\u89E3\u9501\u8BE5\u96C6\u540E\u518D\u5220\u9664\u3002` : void 0
    };
  }
  let prop = db.select().from(schema_exports.props).where(eq(schema_exports.props.id, assetId)).get();
  if (!prop) return null;
  let episodes2 = loadLiveEpisodes(prop.dramaId), epMap = new Map(episodes2.map((ep2) => [ep2.id, ep2])), links = db.select().from(schema_exports.episodeProps).where(eq(schema_exports.episodeProps.propId, assetId)).all(), sbIds = db.select({ storyboardId: schema_exports.storyboardProps.storyboardId }).from(schema_exports.storyboardProps).where(eq(schema_exports.storyboardProps.propId, assetId)).all().map((l2) => l2.storyboardId), sbEpIds = /* @__PURE__ */ new Set();
  if (sbIds.length) {
    let sbs = db.select({ id: schema_exports.storyboards.id, episodeId: schema_exports.storyboards.episodeId }).from(schema_exports.storyboards).where(and(inArray(schema_exports.storyboards.id, sbIds), isNull(schema_exports.storyboards.deletedAt))).all();
    for (let sb2 of sbs) sbEpIds.add(sb2.episodeId);
  }
  let impactEps = [.../* @__PURE__ */ new Set([...links.map((l2) => l2.episodeId), ...sbEpIds])].map((id) => epMap.get(id)).filter((ep2) => !!ep2).map((ep2) => ({
    episode_id: ep2.id,
    episode_number: ep2.episodeNumber,
    title: ep2.title,
    locked: isEpisodeLocked(ep2),
    mentioned_in_script: mentionedInText(prop.name, ep2.scriptContent || ep2.content || ""),
    storyboard_bindings: propStoryboardCount(ep2.id, assetId)
  }));
  impactEps.sort((a, b) => a.episode_number - b.episode_number);
  let lockedEp = impactEps.find((e10) => e10.locked);
  return {
    name: prop.name,
    kind,
    episodes: impactEps,
    blocked: !!lockedEp,
    blocked_reason: lockedEp ? `\u9053\u5177\u300C${prop.name}\u300D\u51FA\u73B0\u5728\u5DF2\u9501\u5B9A\u7684\u7B2C ${lockedEp.episode_number} \u96C6\uFF0C\u8BF7\u5148\u89E3\u9501\u8BE5\u96C6\u540E\u518D\u5220\u9664\u3002` : void 0
  };
}
function softDeleteAsset(kind, assetId) {
  let ts2 = now();
  if (kind === "characters") {
    let char = db.select().from(schema_exports.characters).where(eq(schema_exports.characters.id, assetId)).get();
    if (!char || char.deletedAt) return { deleted: char?.deletedAt != null, affected_episode_ids: [], blocked: !1 };
    let impact2 = getDeleteImpact("characters", assetId);
    if (impact2?.blocked) return { deleted: !1, affected_episode_ids: [], blocked: !0, blocked_reason: impact2.blocked_reason };
    db.update(schema_exports.characters).set({ deletedAt: ts2, updatedAt: ts2 }).where(eq(schema_exports.characters.id, assetId)).run();
    let allSbLinks2 = db.select({ storyboardId: schema_exports.storyboardCharacters.storyboardId }).from(schema_exports.storyboardCharacters).where(eq(schema_exports.storyboardCharacters.characterId, assetId)).all(), unboundSbIds2 = [], affectedEpIds2 = /* @__PURE__ */ new Set();
    for (let { storyboardId } of allSbLinks2) {
      let sb2 = db.select({ id: schema_exports.storyboards.id, episodeId: schema_exports.storyboards.episodeId, deletedAt: schema_exports.storyboards.deletedAt }).from(schema_exports.storyboards).where(eq(schema_exports.storyboards.id, storyboardId)).get();
      if (!sb2 || sb2.deletedAt) continue;
      let ep2 = loadEpisode(sb2.episodeId);
      !ep2 || ep2.deletedAt || isEpisodeLocked(ep2) || (affectedEpIds2.add(ep2.id), unboundSbIds2.push(storyboardId), db.delete(schema_exports.storyboardCharacters).where(and(eq(schema_exports.storyboardCharacters.storyboardId, storyboardId), eq(schema_exports.storyboardCharacters.characterId, assetId))).run());
    }
    let epLinks2 = db.select().from(schema_exports.episodeCharacters).where(eq(schema_exports.episodeCharacters.characterId, assetId)).all();
    for (let link of epLinks2) {
      let ep2 = loadEpisode(link.episodeId);
      !ep2 || ep2.deletedAt || isEpisodeLocked(ep2) || affectedEpIds2.add(ep2.id);
    }
    return trashSet("characters", assetId, unboundSbIds2), { deleted: !0, affected_episode_ids: [...affectedEpIds2], blocked: !1 };
  }
  if (kind === "scenes") {
    let scene = db.select().from(schema_exports.scenes).where(eq(schema_exports.scenes.id, assetId)).get();
    if (!scene || scene.deletedAt) return { deleted: scene?.deletedAt != null, affected_episode_ids: [], blocked: !1 };
    let impact2 = getDeleteImpact("scenes", assetId);
    if (impact2?.blocked) return { deleted: !1, affected_episode_ids: [], blocked: !0, blocked_reason: impact2.blocked_reason };
    db.update(schema_exports.scenes).set({ deletedAt: ts2, updatedAt: ts2 }).where(eq(schema_exports.scenes.id, assetId)).run();
    let allSbs = db.select({ id: schema_exports.storyboards.id, episodeId: schema_exports.storyboards.episodeId }).from(schema_exports.storyboards).where(and(eq(schema_exports.storyboards.sceneId, assetId), isNull(schema_exports.storyboards.deletedAt))).all(), unboundSbIds2 = [], affectedEpIds2 = /* @__PURE__ */ new Set();
    for (let sb2 of allSbs) {
      let ep2 = loadEpisode(sb2.episodeId);
      !ep2 || ep2.deletedAt || isEpisodeLocked(ep2) || (affectedEpIds2.add(ep2.id), unboundSbIds2.push(sb2.id), db.update(schema_exports.storyboards).set({ sceneId: null, updatedAt: ts2 }).where(eq(schema_exports.storyboards.id, sb2.id)).run());
    }
    let links = db.select().from(schema_exports.episodeScenes).where(eq(schema_exports.episodeScenes.sceneId, assetId)).all(), directEpId = scene.episodeId;
    for (let epId of [...links.map((l2) => l2.episodeId), ...directEpId ? [directEpId] : []]) {
      let ep2 = loadEpisode(epId);
      !ep2 || ep2.deletedAt || isEpisodeLocked(ep2) || affectedEpIds2.add(ep2.id);
    }
    return trashSet("scenes", assetId, unboundSbIds2), { deleted: !0, affected_episode_ids: [...affectedEpIds2], blocked: !1 };
  }
  let prop = db.select().from(schema_exports.props).where(eq(schema_exports.props.id, assetId)).get();
  if (!prop || prop.deletedAt) return { deleted: prop?.deletedAt != null, affected_episode_ids: [], blocked: !1 };
  let impact = getDeleteImpact("props", assetId);
  if (impact?.blocked) return { deleted: !1, affected_episode_ids: [], blocked: !0, blocked_reason: impact.blocked_reason };
  db.update(schema_exports.props).set({ deletedAt: ts2, updatedAt: ts2 }).where(eq(schema_exports.props.id, assetId)).run();
  let allSbLinks = db.select({ storyboardId: schema_exports.storyboardProps.storyboardId }).from(schema_exports.storyboardProps).where(eq(schema_exports.storyboardProps.propId, assetId)).all(), unboundSbIds = [], affectedEpIds = /* @__PURE__ */ new Set();
  for (let { storyboardId } of allSbLinks) {
    let sb2 = db.select({ id: schema_exports.storyboards.id, episodeId: schema_exports.storyboards.episodeId, deletedAt: schema_exports.storyboards.deletedAt }).from(schema_exports.storyboards).where(eq(schema_exports.storyboards.id, storyboardId)).get();
    if (!sb2 || sb2.deletedAt) continue;
    let ep2 = loadEpisode(sb2.episodeId);
    !ep2 || ep2.deletedAt || isEpisodeLocked(ep2) || (affectedEpIds.add(ep2.id), unboundSbIds.push(storyboardId), db.delete(schema_exports.storyboardProps).where(and(eq(schema_exports.storyboardProps.storyboardId, storyboardId), eq(schema_exports.storyboardProps.propId, assetId))).run());
  }
  let epLinks = db.select().from(schema_exports.episodeProps).where(eq(schema_exports.episodeProps.propId, assetId)).all();
  for (let link of epLinks) {
    let ep2 = loadEpisode(link.episodeId);
    !ep2 || ep2.deletedAt || isEpisodeLocked(ep2) || affectedEpIds.add(ep2.id);
  }
  return trashSet("props", assetId, unboundSbIds), { deleted: !0, affected_episode_ids: [...affectedEpIds], blocked: !1 };
}
function getDeletedAssets(dramaId) {
  let liveEpisodes5 = loadLiveEpisodes(dramaId), liveEpMap = new Map(liveEpisodes5.map((ep2) => [ep2.id, ep2])), deletedChars = db.select().from(schema_exports.characters).where(and(eq(schema_exports.characters.dramaId, dramaId), isNotNull(schema_exports.characters.deletedAt))).all().sort((a, b) => (b.deletedAt || "").localeCompare(a.deletedAt || "")), deletedScenes = db.select().from(schema_exports.scenes).where(and(eq(schema_exports.scenes.dramaId, dramaId), isNotNull(schema_exports.scenes.deletedAt))).all().sort((a, b) => (b.deletedAt || "").localeCompare(a.deletedAt || "")), deletedProps = db.select().from(schema_exports.props).where(and(eq(schema_exports.props.dramaId, dramaId), isNotNull(schema_exports.props.deletedAt))).all().sort((a, b) => (b.deletedAt || "").localeCompare(a.deletedAt || ""));
  function charEpNums(charId) {
    let links = db.select().from(schema_exports.episodeCharacters).where(eq(schema_exports.episodeCharacters.characterId, charId)).all();
    return [...new Set(links.map((l2) => liveEpMap.get(l2.episodeId)?.episodeNumber).filter((n) => n !== void 0))].sort((a, b) => a - b);
  }
  function sceneEpNums(sceneId, directEpId) {
    let all = [...db.select().from(schema_exports.episodeScenes).where(eq(schema_exports.episodeScenes.sceneId, sceneId)).all().map((l2) => l2.episodeId), ...directEpId ? [directEpId] : []];
    return [...new Set(all.map((id) => liveEpMap.get(id)?.episodeNumber).filter((n) => n !== void 0))].sort((a, b) => a - b);
  }
  function propEpNums(propId) {
    let links = db.select().from(schema_exports.episodeProps).where(eq(schema_exports.episodeProps.propId, propId)).all();
    return [...new Set(links.map((l2) => liveEpMap.get(l2.episodeId)?.episodeNumber).filter((n) => n !== void 0))].sort((a, b) => a - b);
  }
  return {
    characters: deletedChars.map((c10) => ({
      id: c10.id,
      name: c10.name,
      image_url: c10.imageUrl ?? null,
      deleted_at: c10.deletedAt,
      episode_numbers: charEpNums(c10.id)
    })),
    scenes: deletedScenes.map((s) => ({
      id: s.id,
      name: s.location,
      image_url: s.imageUrl ?? null,
      deleted_at: s.deletedAt,
      episode_numbers: sceneEpNums(s.id, s.episodeId)
    })),
    props: deletedProps.map((p) => ({
      id: p.id,
      name: p.name,
      image_url: p.imageUrl ?? null,
      deleted_at: p.deletedAt,
      episode_numbers: propEpNums(p.id)
    }))
  };
}
function restoreAsset(kind, assetId) {
  let ts2 = now();
  if (kind === "characters") {
    let char = db.select().from(schema_exports.characters).where(eq(schema_exports.characters.id, assetId)).get();
    if (!char) return null;
    let normTarget = normalizeForExclusion(char.name), conflict3 = db.select().from(schema_exports.characters).where(and(eq(schema_exports.characters.dramaId, char.dramaId), isNull(schema_exports.characters.deletedAt))).all().find((c10) => c10.id !== assetId && normalizeForExclusion(c10.name) === normTarget);
    if (conflict3) return { conflict: !0, reason: `\u9879\u76EE\u4E2D\u5DF2\u5B58\u5728\u540C\u540D\u89D2\u8272\u300C${conflict3.name}\u300D\uFF08id=${conflict3.id}\uFF09\uFF0C\u8BF7\u5148\u5C06\u5176\u6539\u540D\u540E\u518D\u6062\u590D\u3002` };
    db.update(schema_exports.characters).set({ deletedAt: null, updatedAt: ts2 }).where(eq(schema_exports.characters.id, assetId)).run();
    let savedSbIds2 = trashGet("characters", assetId), unbound2 = 0;
    for (let sbId of savedSbIds2) {
      let sb2 = db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.id, sbId)).get();
      if (!sb2 || sb2.deletedAt) {
        unbound2++;
        continue;
      }
      let ep2 = loadEpisode(sb2.episodeId);
      if (!ep2 || ep2.deletedAt || isEpisodeLocked(ep2)) {
        unbound2++;
        continue;
      }
      db.select().from(schema_exports.storyboardCharacters).where(and(eq(schema_exports.storyboardCharacters.storyboardId, sbId), eq(schema_exports.storyboardCharacters.characterId, assetId))).get() || db.insert(schema_exports.storyboardCharacters).values({ storyboardId: sbId, characterId: assetId }).run();
    }
    return trashDelete("characters", assetId), { restored: !0, unbound_storyboards: unbound2 };
  }
  if (kind === "scenes") {
    let scene = db.select().from(schema_exports.scenes).where(eq(schema_exports.scenes.id, assetId)).get();
    if (!scene) return null;
    let normLoc = normalizeForExclusion(scene.location), conflict3 = db.select().from(schema_exports.scenes).where(and(eq(schema_exports.scenes.dramaId, scene.dramaId), isNull(schema_exports.scenes.deletedAt))).all().find((s) => s.id !== assetId && normalizeForExclusion(s.location) === normLoc && s.time === scene.time);
    if (conflict3) return { conflict: !0, reason: `\u9879\u76EE\u4E2D\u5DF2\u5B58\u5728\u76F8\u540C\u5730\u70B9\u548C\u65F6\u95F4\u7684\u573A\u666F\u300C${conflict3.location}\u300D\uFF08id=${conflict3.id}\uFF09\uFF0C\u8BF7\u5148\u5C06\u5176\u4FEE\u6539\u540E\u518D\u6062\u590D\u3002` };
    db.update(schema_exports.scenes).set({ deletedAt: null, updatedAt: ts2 }).where(eq(schema_exports.scenes.id, assetId)).run();
    let savedSbIds2 = trashGet("scenes", assetId), unbound2 = 0;
    for (let sbId of savedSbIds2) {
      let sb2 = db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.id, sbId)).get();
      if (!sb2 || sb2.deletedAt) {
        unbound2++;
        continue;
      }
      let ep2 = loadEpisode(sb2.episodeId);
      if (!ep2 || ep2.deletedAt || isEpisodeLocked(ep2)) {
        unbound2++;
        continue;
      }
      if (sb2.sceneId !== null) {
        unbound2++;
        continue;
      }
      db.update(schema_exports.storyboards).set({ sceneId: assetId, updatedAt: ts2 }).where(eq(schema_exports.storyboards.id, sbId)).run();
    }
    return trashDelete("scenes", assetId), { restored: !0, unbound_storyboards: unbound2 };
  }
  let prop = db.select().from(schema_exports.props).where(eq(schema_exports.props.id, assetId)).get();
  if (!prop) return null;
  let normName = normalizeForExclusion(prop.name), conflict2 = db.select().from(schema_exports.props).where(and(eq(schema_exports.props.dramaId, prop.dramaId), isNull(schema_exports.props.deletedAt))).all().find((p) => p.id !== assetId && normalizeForExclusion(p.name) === normName);
  if (conflict2) return { conflict: !0, reason: `\u9879\u76EE\u4E2D\u5DF2\u5B58\u5728\u540C\u540D\u9053\u5177\u300C${conflict2.name}\u300D\uFF08id=${conflict2.id}\uFF09\uFF0C\u8BF7\u5148\u5C06\u5176\u6539\u540D\u540E\u518D\u6062\u590D\u3002` };
  db.update(schema_exports.props).set({ deletedAt: null, updatedAt: ts2 }).where(eq(schema_exports.props.id, assetId)).run();
  let savedSbIds = trashGet("props", assetId), unbound = 0;
  for (let sbId of savedSbIds) {
    let sb2 = db.select().from(schema_exports.storyboards).where(eq(schema_exports.storyboards.id, sbId)).get();
    if (!sb2 || sb2.deletedAt) {
      unbound++;
      continue;
    }
    let ep2 = loadEpisode(sb2.episodeId);
    if (!ep2 || ep2.deletedAt || isEpisodeLocked(ep2)) {
      unbound++;
      continue;
    }
    db.select().from(schema_exports.storyboardProps).where(and(eq(schema_exports.storyboardProps.storyboardId, sbId), eq(schema_exports.storyboardProps.propId, assetId))).get() || db.insert(schema_exports.storyboardProps).values({ storyboardId: sbId, propId: assetId }).run();
  }
  return trashDelete("props", assetId), { restored: !0, unbound_storyboards: unbound };
}
function getExclusionList(dramaId) {
  let deletedChars = db.select({ name: schema_exports.characters.name }).from(schema_exports.characters).where(and(eq(schema_exports.characters.dramaId, dramaId), isNotNull(schema_exports.characters.deletedAt))).all(), deletedScenes = db.select({ location: schema_exports.scenes.location }).from(schema_exports.scenes).where(and(eq(schema_exports.scenes.dramaId, dramaId), isNotNull(schema_exports.scenes.deletedAt))).all(), deletedProps = db.select({ name: schema_exports.props.name }).from(schema_exports.props).where(and(eq(schema_exports.props.dramaId, dramaId), isNotNull(schema_exports.props.deletedAt))).all();
  return {
    characters: deletedChars.map((c10) => c10.name),
    scenes: deletedScenes.map((s) => s.location),
    props: deletedProps.map((p) => p.name)
  };
}
function buildExclusionNote(list, lang) {
  if (!(list.characters.length || list.scenes.length || list.props.length)) return "";
  if (lang === "en") {
    let lines2 = ["## Deleted assets (exclusion list)"];
    return lines2.push("The user has deleted the following assets from this project. Do NOT create new assets with these names, do NOT bind storyboards to them. If the script mentions them, treat them as ordinary descriptions only."), list.characters.length && lines2.push(`Characters: ${list.characters.map((n) => `"${n}"`).join(", ")}`), list.scenes.length && lines2.push(`Scenes: ${list.scenes.map((n) => `"${n}"`).join(", ")}`), list.props.length && lines2.push(`Props: ${list.props.map((n) => `"${n}"`).join(", ")}`), lines2.join(`
`);
  }
  let lines = ["## \u5DF2\u5220\u9664\u8D44\u4EA7\uFF08\u6392\u9664\u6E05\u5355\uFF09"];
  return lines.push("\u7528\u6237\u5DF2\u4ECE\u672C\u9879\u76EE\u5220\u9664\u4EE5\u4E0B\u8D44\u4EA7\u3002\u4E0D\u8981\u4E3A\u5B83\u4EEC\u521B\u5EFA\u6216\u7ED1\u5B9A\u8D44\u4EA7\uFF1B\u5267\u672C\u91CC\u63D0\u5230\u65F6\u6309\u666E\u901A\u63CF\u5199\u5904\u7406\u3002"), list.characters.length && lines.push(`\u89D2\u8272\uFF1A${list.characters.map((n) => `\u300C${n}\u300D`).join("\u3001")}`), list.scenes.length && lines.push(`\u573A\u666F\uFF1A${list.scenes.map((n) => `\u300C${n}\u300D`).join("\u3001")}`), list.props.length && lines.push(`\u9053\u5177\uFF1A${list.props.map((n) => `\u300C${n}\u300D`).join("\u3001")}`), lines.join(`
`);
}

export { buildExclusionNote, characterStoryboardCount, getDeleteImpact, getDeletedAssets, getExclusionList, loadEpisode, loadLiveEpisodes, mentionedInText, normalizeForExclusion, propStoryboardCount, restoreAsset, sceneStoryboardCount, softDeleteAsset, trashDelete, trashGet, trashKey, trashSet };
