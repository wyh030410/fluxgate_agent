

function fn_ll(arg) {
  return arg.variant_of ?? arg.id;
}

function fn_ul(arg, arg2) {
  if (!arg.length) return;
  const value = arg.find(item => arg2.has(item.id));
  if (value) return value;
  const value2 = arg.filter(item => item.is_active === 1);
  return value2.length > 0 ? value2.reduce((total, item) => item.sort_order < total.sort_order || item.sort_order === total.sort_order && item.id < total.id ? item : total) : arg.reduce((total, item) => item.sort_order < total.sort_order || item.sort_order === total.sort_order && item.id < total.id ? item : total);
}

function fn__d(arg, arg2, arg3) {
  const list = [arg.id],
    set = new Set([arg.id]);
  let value = arg;
  for (;;) {
    const value2 = arg2.filter(item => item.parent_shot_id === value.id);
    if (!value2.length) break;
    const map = new Map();
    for (const item of value2) {
      const value4 = fn_ll(item);
      if (!map.has(value4)) {
        map.set(value4, []);
      }
      map.get(value4).push(item);
    }
    let value3;
    for (const item of map.values()) {
      const value4 = fn_ul(item, arg3);
      if (value4 && (!value3 || value4.sort_order < value3.sort_order || value4.sort_order === value3.sort_order && value4.id < value3.id)) {
        value3 = value4;
      }
    }
    if (!value3 || set.has(value3.id)) break;
    list.push(value3.id);
    set.add(value3.id);
    value = value3;
  }
  return list;
}

export function fn_Ko(arg, arg2, arg3 = {}) {
  const value = arg.filter(item => !item.deleted_at),
    set = new Set(value.map(item => item.id)),
    set2 = new Set();
  if (arg3.through != null) {
    let through = arg3.through;
    const set3 = new Set();
    for (; through != null && !(set3.has(through) || !set.has(through));) {
      set3.add(through);
      set2.add(through);
      through = value.find(item => item.id === through)?.parent_shot_id ?? null;
    }
  }
  const value2 = [...arg2].sort((value3, value4) => value3.sort_order - value4.sort_order || value3.id - value4.id),
    list = [];
  for (const item of value2) {
    const value3 = value.filter(item2 => item2.scene_id === item.id).filter(item2 => item2.parent_shot_id == null || !set.has(item2.parent_shot_id)),
      map = new Map();
    for (const item2 of value3) {
      const value4 = fn_ll(item2);
      if (!map.has(value4)) {
        map.set(value4, []);
      }
      map.get(value4).push(item2);
    }
    const list2 = [];
    for (const item2 of map.values()) {
      const value4 = fn_ul(item2, set2);
      if (value4) {
        list2.push(value4);
      }
    }
    list2.sort((value4, value5) => value4.sort_order - value5.sort_order || value4.id - value5.id);
    for (const item2 of list2) {
      list.push(...fn__d(item2, value, set2));
    }
  }
  return list;
}

function fn_Es(arg) {
  if (!arg || typeof arg != 'string') return null;
  const value = arg.trim();
  return value ? /^(https?:|blob:|data:|\/)/i.test(value) ? value : `/${value}` : null;
}

export function fn_Oo(arg, arg2, arg3 = {}) {
  const value = arg.filter(item => !item.deleted_at),
    value2 = value.map(item => ({
      id: item.id,
      scene_id: item.scene_id,
      parent_shot_id: item.parent_shot_id ?? null,
      sort_order: item.sort_order ?? 0,
      is_active: item.is_active ?? 1,
      variant_of: item.variant_of ?? null,
      variant_index: item.variant_index ?? 0,
      deleted_at: item.deleted_at ?? null
    })),
    value3 = arg2.map(item => ({
      id: item.id,
      sort_order: item.sort_order ?? 0
    })),
    cutShotIds = fn_Ko(value2, value3, arg3.through != null ? {
      through: arg3.through
    } : {}),
    map = new Map(value.map(item => [item.id, item])),
    value4 = cutShotIds.map(cutShotId => map.get(cutShotId)).filter(item => !!item).map(shot => {
      const planned = Math.max(1, Number(shot.duration) || 5),
        selected_take = shot.selected_take,
        hasVideo = !!(selected_take && selected_take.status === 'completed' && selected_take.video_url),
        value6 = arg3.actualDurations?.[shot.id],
        dur = hasVideo && typeof value6 == 'number' && Number.isFinite(value6) && value6 > 0 ? value6 : planned;
      return {
        shot,
        planned,
        dur,
        hasVideo
      };
    }),
    value5 = value4.reduce((total, item) => total + item.dur, 0) || 1;
  let totalPlayableDuration = 0,
    playableCount = 0,
    totalPlannedDuration = 0;
  const segments = value4.map((item, index) => {
    const {
        shot,
        planned,
        dur,
        hasVideo
      } = item,
      variant_of = shot.variant_of ?? shot.id,
      hasBranch = value.some(item2 => item2.id !== shot.id && (item2.variant_of ?? item2.id) === variant_of && (item2.parent_shot_id ?? null) === (shot.parent_shot_id ?? null) && item2.scene_id === shot.scene_id),
      playableStartTime = totalPlayableDuration;
    if (hasVideo) {
      totalPlayableDuration += dur;
      playableCount++;
    }
    const playableEndTime = totalPlayableDuration;
    return totalPlannedDuration += dur, {
      index,
      shotNumber: index + 1,
      shotId: shot.id,
      sceneId: shot.scene_id,
      code: shot.code || `#${shot.id}`,
      hasVideo,
      videoUrl: hasVideo ? fn_Es(shot.selected_take?.video_url) : null,
      posterUrl: fn_Es(shot.selected_take?.poster_url),
      plannedDuration: planned,
      duration: dur,
      barWeight: dur,
      widthPercent: dur / value5 * 100,
      playableStartTime,
      playableEndTime,
      variantIndex: shot.variant_index ?? 0,
      hasBranch
    };
  });
  return {
    cutShotIds,
    segments,
    playableCount,
    totalPlayableDuration,
    totalPlannedDuration
  };
}
