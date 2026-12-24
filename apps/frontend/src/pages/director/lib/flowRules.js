import { const_Xu } from "@/pages/director/lib/directorDefaults.js";
import { NODE_SIZES, stage3dText } from "@/pages/director/lib/shotReferences.js";

export function fn_Qu(arg, arg2) {
  const set = new Set(arg),
    map = new Map(),
    map2 = new Map();
  for (const item of arg) {
    map.set(item, new Set());
    map2.set(item, new Set());
  }
  for (const item of arg2) {
    !set.has(item.fromNodeId) || !set.has(item.toNodeId) || (map.get(item.toNodeId).add(item.fromNodeId), map2.get(item.fromNodeId).add(item.toNodeId));
  }
  const map3 = new Map();
  for (const item of arg) {
    map3.set(item, map.get(item).size);
  }
  const value = arg.filter(item => map3.get(item) === 0),
    layers = [],
    set2 = new Set();
  for (; value.length > 0;) {
    const value2 = value.splice(0, value.length);
    layers.push(value2);
    for (const item of value2) {
      set2.add(item);
    }
    for (const item of value2) for (const item2 of map2.get(item)) {
      if (set2.has(item2)) continue;
      const value3 = (map3.get(item2) ?? 0) - 1;
      map3.set(item2, value3);
      if (value3 === 0) {
        value.push(item2);
      }
    }
  }
  const cycle = arg.filter(item => !set2.has(item));
  return {
    layers,
    cycle
  };
}

function fn_c2(arg, arg2) {
  const set = new Set(arg),
    map = new Map();
  for (const item of arg2) {
    if (!set.has(item.fromNodeId) || !set.has(item.toNodeId)) continue;
    const value = map.get(item.fromNodeId);
    if (value === undefined) {
      map.set(item.fromNodeId, [item.toNodeId]);
    } else {
      value.push(item.toNodeId);
    }
  }
  const list = [];
  for (const item of arg) {
    const set2 = new Set(),
      list2 = [...(map.get(item) ?? [])];
    let value = false;
    for (; list2.length > 0;) {
      const value2 = list2.shift();
      if (value2 === item) {
        value = true;
        break;
      }
      if (!set2.has(value2)) {
        set2.add(value2);
        list2.push(...(map.get(value2) ?? []));
      }
    }
    if (value) {
      list.push(item);
    }
  }
  return list;
}

function fn_d2(arg, arg2, arg3) {
  const list = [...arg2, arg3],
    value = fn_Qu(arg, list);
  if (value.cycle.length === 0) return [];
  const value2 = fn_c2(value.cycle, list);
  return value2.length > 0 ? value2 : value.cycle;
}

function fn_f2(arg) {
  return arg === 'text' ? 'input' : arg === 'video-shot' ? 'first' : 'reference';
}

function fn_h2(arg, arg2, arg3) {
  if (arg2 !== 'image-shot' && arg2 !== 'video-shot') return [];
  if (arg.kind === 'text') return ['input'];
  if (arg.kind === 'video-shot') return arg2 === 'video-shot' ? ['first'] : [];
  if (arg2 === 'image-shot' || arg.stage) return ['reference'];
  const list = ['reference', 'first'];
  return arg3 && arg.kind === 'image' && list.push('last'), list;
}

function fn_ec(arg) {
  const {
    from,
    to,
    links
  } = arg;
  if (to.kind !== 'image-shot' && to.kind !== 'video-shot') return {
    ok: false,
    reason: 'target_not_shot'
  };
  if (from.id === to.id) return {
    ok: false,
    reason: 'self'
  };
  if (from.kind === 'video-shot' && to.kind === 'image-shot') return {
    ok: false,
    reason: 'video_into_image'
  };
  const role = arg.role ?? fn_f2(from.kind);
  if (!const_Xu.includes(role)) return {
    ok: false,
    reason: from.kind === 'text' ? 'text_role' : 'picture_role'
  };
  if (from.kind === 'text') {
    if (role !== 'input') return {
      ok: false,
      reason: 'text_role'
    };
  } else {
    if (role === 'input') return {
      ok: false,
      reason: 'picture_role'
    };
    if (from.kind === 'video-shot' && role !== 'first') return {
      ok: false,
      reason: 'video_source_role'
    };
    if (to.kind === 'image-shot' && role === 'first') return {
      ok: false,
      reason: 'first_into_image'
    };
    if (to.kind === 'image-shot' && role === 'last') return {
      ok: false,
      reason: 'last_into_image'
    };
    if (from.stage && (role === 'first' || role === 'last')) return {
      ok: false,
      reason: 'stage_frame'
    };
    if (role === 'last' && (from.kind !== 'image' || !arg.lastFrameSupported)) return {
      ok: false,
      reason: 'last_unsupported'
    };
  }
  if (links.some(link => link.from === from.id && link.to === to.id)) return {
    ok: false,
    reason: 'duplicate'
  };
  if (role === 'first' && links.some(link => link.to === to.id && link.role === 'first')) return {
    ok: false,
    reason: 'second_first'
  };
  if (from.kind === 'image-shot' || from.kind === 'video-shot') {
    const set = new Set([...arg.shotIds, from.id, to.id]),
      value = links.filter(link => set.has(link.from) && set.has(link.to)).map(item => ({
        fromNodeId: item.from,
        toNodeId: item.to
      }));
    if (fn_d2([...set], value, {
      fromNodeId: from.id,
      toNodeId: to.id
    }).length > 0) return {
      ok: false,
      reason: 'cycle'
    };
  }
  return {
    ok: true,
    role
  };
}

export const fn_Er2 = arg => `n${arg}`;

export const fn_p2 = arg => `f${arg}`;

export function fn_Yn(arg) {
  if (/^\d+$/.test(arg)) return {
    kind: 'shot',
    id: Number(arg)
  };
  const value = /^n(\d+)$/.exec(arg);
  return value ? {
    kind: 'node',
    id: Number(value[1])
  } : null;
}

export function fn_tc(arg) {
  const value = /^f(\d+)$/.exec(arg);
  return value ? Number(value[1]) : null;
}

export const fn_fi2 = arg => arg.media === 'image';

const fn_nc = arg => arg.image_meta?.origin === stage3dText;

const fn_en = arg => `s${arg}`;

const fn_oc = arg => `n${arg}`;

const fn_hi2 = arg => ({
  id: fn_en(arg.id),
  kind: fn_fi2(arg) ? 'image-shot' : 'video-shot'
});

const fn_ic = arg => ({
  id: fn_oc(arg.id),
  kind: arg.kind === 'text' ? 'text' : 'image',
  stage: fn_nc(arg)
});

function fn_La2(arg) {
  return (arg.title ?? '').trim() || (arg.kind === 'text' ? (arg.text ?? '').trim().slice(0, 12) : '') || `#${arg.id}`;
}

const fn_Ha2 = arg => arg.code || `#${arg.id}`;

function fn_rc(arg, arg2, arg3) {
  const value = arg2.filter(item => item.id !== arg3).map(item => ({
      from: item.from_kind === 'shot' ? fn_en(item.from_id) : fn_oc(item.from_id),
      to: fn_en(item.to_shot_id),
      role: item.role
    })),
    set = new Set(arg.map(item => item.id));
  for (const item of arg) {
    if (item.parent_shot_id && set.has(item.parent_shot_id)) {
      value.push({
        from: fn_en(item.parent_shot_id),
        to: fn_en(item.id),
        role: item.use_parent_last_frame ? 'first' : 'link'
      });
    }
  }
  return value;
}

export function fn_v2(arg) {
  const value = fn_Yn(arg.source),
    value2 = fn_Yn(arg.target);
  if (!value || !value2) return {
    kind: 'refused',
    reason: 'target_not_shot'
  };
  const value3 = value.kind === 'shot' ? arg.shots.find(shot => shot.id === value.id) : undefined,
    value4 = value.kind === 'node' ? arg.nodes.find(node3 => node3.id === value.id) : undefined,
    value5 = value2.kind === 'shot' ? arg.shots.find(shot => shot.id === value2.id) : undefined;
  if (!value3 && !value4) return {
    kind: 'refused',
    reason: 'target_not_shot'
  };
  if (!value5) return {
    kind: 'refused',
    reason: 'target_not_shot'
  };
  if (value3 && value3.id === value5.id) return {
    kind: 'refused',
    reason: 'self'
  };
  if (value3 && !fn_fi2(value3) && !fn_fi2(value5)) return arg.edges.some(edge => edge.to_shot_id === value5.id && edge.role === 'first') ? {
    kind: 'refused',
    reason: 'second_first'
  } : {
    kind: 'continuation',
    parentShotId: value3.id,
    shotId: value5.id
  };
  const from = value3 ? fn_hi2(value3) : fn_ic(value4),
    value6 = fn_ec({
      from,
      to: fn_hi2(value5),
      links: fn_rc(arg.shots, arg.edges),
      shotIds: arg.shots.map(shot => fn_en(shot.id)),
      lastFrameSupported: false
    });
  return value6.ok ? {
    kind: 'edge',
    fromKind: value.kind,
    fromId: value.id,
    toShotId: value5.id,
    role: value6.role
  } : {
    kind: 'refused',
    reason: value6.reason
  };
}

export function fn_m2(arg) {
  const {
      edge
    } = arg,
    value = arg.shots.find(shot => shot.id === edge.to_shot_id),
    value2 = edge.from_kind === 'shot' ? arg.shots.find(shot => shot.id === edge.from_id) : undefined,
    value3 = edge.from_kind === 'node' ? arg.nodes.find(node3 => node3.id === edge.from_id) : undefined;
  if (!value || !value2 && !value3) return null;
  const from = value2 ? fn_hi2(value2) : fn_ic(value3),
    to = fn_hi2(value),
    value4 = fn_h2(from, to.kind, arg.lastFrameSupported);
  if (value4.length < 2) return from.kind === 'text' ? null : to.kind === 'image-shot' ? {
    refused: 'first_into_image'
  } : from.stage ? {
    refused: 'stage_frame'
  } : null;
  const links = fn_rc(arg.shots, arg.edges, edge.id),
    shotIds = arg.shots.map(shot => fn_en(shot.id)),
    value5 = value4.indexOf(edge.role);
  let refused = null;
  for (let count = 1; count < value4.length; count++) {
    const role = value4[(value5 + count + value4.length) % value4.length],
      value6 = fn_ec({
        from,
        to,
        role,
        links,
        shotIds,
        lastFrameSupported: arg.lastFrameSupported
      });
    if (value6.ok) return {
      role
    };
    refused ??= value6.reason;
  }
  return refused ? {
    refused
  } : null;
}

export function fn_g2(arg) {
  let reference_images = arg.reference_images;
  if (typeof reference_images == 'string') try {
    reference_images = JSON.parse(reference_images);
  } catch {
    reference_images = [];
  }
  return Array.isArray(reference_images) ? reference_images.map(url => typeof url == 'string' ? {
    url
  } : url).filter(item => !!item && typeof item.url == 'string') : [];
}

const fn_Ga = arg => (arg.selected_take_id ? arg.takes?.find(arg2 => arg2.id === arg.selected_take_id) : undefined) ?? arg.selected_take ?? null;

export function fn_y2(arg, arg2, arg3, arg4) {
  const list = [],
    value = arg4.filter(item => item.to_shot_id === arg.id).sort((value2, value3) => (value2.sort ?? 0) - (value3.sort ?? 0) || value2.id - value3.id);
  for (const item of value) {
    if (item.from_kind === 'node') {
      const value4 = arg3.find(item2 => item2.id === item.from_id);
      if (!value4) continue;
      const value5 = {
        x: value4.pos_x ?? 0,
        y: value4.pos_y ?? 0
      };
      if (value4.kind === 'text') {
        list.push({
          key: `node:${value4.id}`,
          edgeId: item.id,
          role: 'input',
          kind: 'text',
          label: fn_La2(value4),
          text: value4.text ?? '',
          ...value5,
          ...NODE_SIZES.text
        });
      } else {
        list.push({
          key: `node:${value4.id}`,
          edgeId: item.id,
          role: item.role === 'input' ? 'reference' : item.role,
          kind: 'image',
          label: fn_La2(value4),
          url: value4.image_url ?? null,
          stage: fn_nc(value4),
          blocked: value4.image_url ? null : 'no_image',
          ...value5,
          ...NODE_SIZES.image
        });
      }
      continue;
    }
    const value2 = arg2.find(item2 => item2.id === item.from_id);
    if (!value2) continue;
    const value3 = fn_Ga(value2),
      url = value3?.status === 'completed' ? value3.image_url ?? null : null;
    list.push({
      key: `shot:${value2.id}`,
      edgeId: item.id,
      role: item.role === 'input' ? 'reference' : item.role,
      kind: 'image',
      label: fn_Ha2(value2),
      url,
      blocked: url ? null : 'no_result',
      x: value2.pos_x ?? 0,
      y: value2.pos_y ?? 0,
      ...NODE_SIZES.shot
    });
  }
  if (arg.mode === 'i2v' && arg.use_parent_last_frame && arg.parent_shot_id) {
    const value2 = arg2.find(item => item.id === arg.parent_shot_id),
      url = value2 ? fn_Ga(value2)?.last_frame_url : null;
    if (value2 && url) {
      list.push({
        key: `parent:${value2.id}`,
        edgeId: null,
        role: 'first',
        kind: 'image',
        label: fn_Ha2(value2),
        url,
        x: value2.pos_x ?? 0,
        y: value2.pos_y ?? 0,
        ...NODE_SIZES.shot
      });
    }
  }
  return list;
}
