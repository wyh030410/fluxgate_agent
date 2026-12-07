// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function groupKey(shot) {
  return shot.variant_of ?? shot.id;
}
function pickActive(group2, throughSet) {
  if (!group2.length) return;
  let throughMember = group2.find((s) => throughSet.has(s.id));
  if (throughMember) return throughMember;
  let actives = group2.filter((s) => s.is_active === 1);
  return actives.length > 0 ? actives.reduce(
    (best, cur) => cur.sort_order < best.sort_order || cur.sort_order === best.sort_order && cur.id < best.id ? cur : best
  ) : group2.reduce(
    (best, cur) => cur.sort_order < best.sort_order || cur.sort_order === best.sort_order && cur.id < best.id ? cur : best
  );
}
function followChain(start, liveShots2, throughSet) {
  let chain2 = [start.id], visited = /* @__PURE__ */ new Set([start.id]), current = start;
  for (; ; ) {
    let children = liveShots2.filter((s) => s.parent_shot_id === current.id);
    if (!children.length) break;
    let childGroups = /* @__PURE__ */ new Map();
    for (let child of children) {
      let k2 = groupKey(child);
      childGroups.has(k2) || childGroups.set(k2, []), childGroups.get(k2).push(child);
    }
    let nextShot;
    for (let group2 of childGroups.values()) {
      let candidate = pickActive(group2, throughSet);
      candidate && (!nextShot || candidate.sort_order < nextShot.sort_order || candidate.sort_order === nextShot.sort_order && candidate.id < nextShot.id) && (nextShot = candidate);
    }
    if (!nextShot || visited.has(nextShot.id)) break;
    chain2.push(nextShot.id), visited.add(nextShot.id), current = nextShot;
  }
  return chain2;
}
function resolveCutSequence(shots, scenes2, opts = {}) {
  let liveShots2 = shots.filter((s) => !s.deleted_at), liveIds = new Set(liveShots2.map((s) => s.id)), throughSet = /* @__PURE__ */ new Set();
  if (opts.through != null) {
    let cur = opts.through, visited = /* @__PURE__ */ new Set();
    for (; cur != null && !(visited.has(cur) || !liveIds.has(cur)); )
      visited.add(cur), throughSet.add(cur), cur = liveShots2.find((s) => s.id === cur)?.parent_shot_id ?? null;
  }
  let sortedScenes = [...scenes2].sort(
    (a, b) => a.sort_order - b.sort_order || a.id - b.id
  ), result2 = [];
  for (let scene of sortedScenes) {
    let roots = liveShots2.filter((s) => s.scene_id === scene.id).filter(
      (s) => s.parent_shot_id == null || !liveIds.has(s.parent_shot_id)
    ), rootGroupMap = /* @__PURE__ */ new Map();
    for (let shot of roots) {
      let k2 = groupKey(shot);
      rootGroupMap.has(k2) || rootGroupMap.set(k2, []), rootGroupMap.get(k2).push(shot);
    }
    let activeRoots = [];
    for (let group2 of rootGroupMap.values()) {
      let active = pickActive(group2, throughSet);
      active && activeRoots.push(active);
    }
    activeRoots.sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
    for (let root2 of activeRoots)
      result2.push(...followChain(root2, liveShots2, throughSet));
  }
  return result2;
}

export { followChain, groupKey, pickActive, resolveCutSequence };
