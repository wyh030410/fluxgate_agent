import { const_Re, const_gn, const_stage3dPosePresetStand, fn_lt } from "@/quick/asset-picker/lib/stage3dPoses.js";
import { actorText, cameraText, const_D, fn_Cn, fn_Fn, fn_Nn, fn_Pn, fn_Sn, fn_pt, orbitOfCamera, sceneScale } from "@/quick/asset-picker/lib/stage3dDocument.js";

function normalizeStageDraft(arg) {
  const stage = arg?.stage;
  if (stage !== undefined) {
    const actors = Array.isArray(stage.actors) && stage.actors.length > 0 ? stage.actors.map((actor, index) => fn_Nn(actor, index)) : fn_pt().actors,
      cameras = Array.isArray(stage.cameras) && stage.cameras.length > 0 ? stage.cameras.map((camera, index) => fn_Fn(camera, index)) : fn_pt().cameras,
      cameraId = cameras.some(camera => camera.id === stage.cameraId) ? stage.cameraId : cameras[0].id,
      props = Array.isArray(stage.props) ? stage.props.map((prop, index) => fn_Cn(prop, index)) : undefined,
      timeline = stage.timeline === undefined ? undefined : fn_Sn(stage.timeline);
    return {
      actors,
      cameras,
      cameraId,
      scene: fn_Pn(stage.scene),
      ...(typeof stage.prompt == 'string' ? {
        prompt: stage.prompt
      } : {}),
      ...(props !== undefined && props.length > 0 ? {
        props
      } : {}),
      ...(timeline !== undefined ? {
        timeline
      } : {})
    };
  }
  const value = fn_pt();
  return arg?.pose !== undefined && (value.actors = [{
    ...value.actors[0],
    rig: arg.pose
  }]), value;
}

export function addActor(arg) {
  const length = arg.actors.length,
    set = new Set(arg.actors.map(actor => actor.id));
  let value = length + 1;
  for (; set.has(`${actorText}-${value}`);) {
    value += 1;
  }
  const value2 = {
    id: `${actorText}-${value}`,
    name: `\u89D2\u8272${String.fromCharCode(65 + Math.min(25, length))}`,
    rig: fn_lt(),
    x: arg.actors.length === 0 ? 0 : Math.max(...arg.actors.map(actor => actor.x)) + 1.2,
    z: 0
  };
  return {
    ...arg,
    actors: [...arg.actors, value2]
  };
}

export function fn_On(arg) {
  const length = arg.cameras.length,
    set = new Set(arg.cameras.map(camera => camera.id));
  let value = length + 1;
  for (; set.has(`${cameraText}-${value}`);) {
    value += 1;
  }
  const value2 = arg.cameras[0] ?? const_D,
    value3 = {
      ...value2,
      id: `${cameraText}-${value}`,
      name: `\u673A\u4F4D${value}`,
      x: value2.x + 1.6,
      z: value2.z + 0.9
    };
  return {
    ...arg,
    cameras: [...arg.cameras, value3]
  };
}

export function activeCamera(arg) {
  return arg.cameras.find(camera => camera.id === arg.cameraId) ?? arg.cameras[0] ?? const_D;
}

export function fn_po(arg) {
  const value = activeCamera(arg),
    value2 = orbitOfCamera(value);
  return Number.isFinite(value2.distance) && value2.distance > 0.1 ? value2 : const_gn;
}

export function fn_Ce(arg) {
  const value = sceneScale(arg.scene),
    [value2, value3, value4] = arg.scene.translate,
    value5 = arg.scene.rotateY * Math.PI / 180;
  let value6 = 1 / 0,
    value7 = 1 / 0,
    value8 = 1 / 0,
    value9 = -1 / 0,
    value10 = -1 / 0,
    value11 = -1 / 0;
  for (const actor of arg.actors) {
    const scale = actor.scale ?? 1,
      value12 = 0.55 * scale,
      value13 = 1.75 * scale;
    for (const item of [[-value12, 0, -value12], [value12, 0, -value12], [-value12, value13, -value12], [value12, value13, -value12], [-value12, 0, value12], [value12, 0, value12], [-value12, value13, value12], [value12, value13, value12]]) {
      const value14 = actor.x + item[0],
        value15 = actor.z + item[2],
        value16 = value14 * Math.cos(value5) + value15 * Math.sin(value5),
        value17 = -value14 * Math.sin(value5) + value15 * Math.cos(value5),
        value18 = value16 * value + value2,
        value19 = item[1] * value + value3,
        value20 = value17 * value + value4;
      value6 = Math.min(value6, value18);
      value7 = Math.min(value7, value19);
      value8 = Math.min(value8, value20);
      value9 = Math.max(value9, value18);
      value10 = Math.max(value10, value19);
      value11 = Math.max(value11, value20);
    }
  }
  return Number.isFinite(value6) ? {
    center: [(value6 + value9) / 2, (value7 + value10) / 2, (value8 + value11) / 2],
    radius: Math.max(0.4, Math.hypot(value9 - value6, value10 - value7, value11 - value8) / 2)
  } : {
    center: [0, 0.9, 0],
    radius: 1.2
  };
}

export function fn_Yn2(arg, arg2) {
  const value = fn_Ce(arg),
    value2 = arg2.fov * Math.PI / 180 / 2,
    value3 = value.radius / Math.tan(Math.min(value2, Math.PI / 3)) * 1.16,
    value4 = orbitOfCamera(arg2),
    value5 = value4.yaw * Math.PI / 180,
    value6 = Math.max(-70, Math.min(70, value4.pitch)) * Math.PI / 180,
    value7 = Math.cos(value6) * value3;
  return {
    ...arg2,
    targetX: value.center[0],
    targetY: value.center[1],
    targetZ: value.center[2],
    x: value.center[0] + Math.sin(value5) * value7,
    y: value.center[1] + Math.sin(value6) * value3,
    z: value.center[2] + Math.cos(value5) * value7
  };
}

export function fn_mo(arg, arg2) {
  const value = sceneScale(arg.scene),
    [value2, value3, value4] = arg.scene.translate,
    value5 = arg.scene.rotateY * Math.PI / 180,
    value6 = arg2.x * Math.cos(value5) + arg2.z * Math.sin(value5),
    value7 = -arg2.x * Math.sin(value5) + arg2.z * Math.cos(value5);
  return {
    scale: value * (arg2.scale ?? 1),
    rotation: arg.scene.rotateY + (arg2.rotation ?? 0),
    offset: [value6 * value + value2, value3, value7 * value + value4]
  };
}

export const const_Xn = 1280;

export const const_at = {
  actors: 6,
  props: 12,
  cameras: 4
};

export const GROUND_KINDS = ['wood', 'dark', 'light'];

export const const_vo = {
  wood: {
    body: '#d9b483',
    joint: '#a7814f'
  },
  dark: {
    body: '#a8794a',
    joint: '#7a5630'
  },
  light: {
    body: '#f0e2c6',
    joint: '#c4a87c'
  }
};

export const const_bo = {
  wood: '#d9a066',
  dark: '#8f6a45',
  light: '#e9dcc4'
};

export const const_Kn = {
  light: {
    sky: '#eceef1',
    ground: '#d6d9de'
  },
  dark: {
    sky: '#15171b',
    ground: '#23262c'
  }
};

export const const_go = {
  wide: 60,
  normal: 32,
  tele: 16
};

export const const_me = {
  min: 10,
  max: 90
};

export const fluxgateAgentStage3dDraftKey = 'fluxgate-agent:stage3d-draft';

export const const_Bt = 256 * 1024;

export const const_Ne = Object.keys(const_Re);

export const fn_T = (arg, arg2) => typeof arg == 'number' && Number.isFinite(arg) ? arg : arg2;

export const fn_j = (arg, arg2, arg3) => Math.max(arg2, Math.min(arg3, arg));

export function normalizeAngle(arg) {
  const value = (arg % 360 + 360) % 360;
  return value > 180 ? value - 360 : value;
}

export function fn_wn(arg, arg2) {
  const value = /-(\d+)$/.exec(arg);
  return value ? Number(value[1]) : arg2 + 1;
}

export function normalizePose(arg) {
  const value = arg && typeof arg == 'object' ? arg : {},
    joints = {},
    value2 = value.joints && typeof value.joints == 'object' ? value.joints : {};
  for (const item of const_Ne) {
    const value3 = value2[item];
    !value3 || typeof value3 != 'object' || (joints[item] = {
      x: fn_T(value3.x, 0),
      y: fn_T(value3.y, 0),
      z: fn_T(value3.z, 0)
    });
  }
  return {
    joints,
    facing: fn_T(value.facing, 0)
  };
}

function fn_Zn(arg, arg2) {
  const value = arg && typeof arg == 'object' && !Array.isArray(arg) ? arg : {},
    value2 = {};
  if (value.backdrop === 'dark' && (value2.backdrop = 'dark'), value.grid === false && (value2.grid = false), value.tints && typeof value.tints == 'object') {
    const tints = {};
    for (const [item, item2] of Object.entries(value.tints)) {
      if (arg2.has(item) && (item2 === 'dark' || item2 === 'light')) {
        tints[item] = item2;
      }
    }
    if (Object.keys(tints).length > 0) {
      value2.tints = tints;
    }
  }
  return value2;
}

export function fn_ko(stage) {
  if (!stage || typeof stage != 'object' || Array.isArray(stage)) return fn_ye();
  let value;
  try {
    value = normalizeStageDraft({
      stage
    });
  } catch {
    return fn_ye();
  }
  const actors = value.actors.slice(0, const_at.actors).map(item => ({
      id: String(item.id),
      name: String(item.name),
      rig: normalizePose(item.rig),
      x: fn_T(item.x, 0),
      z: fn_T(item.z, 0),
      ...(typeof item.scale == 'number' && Number.isFinite(item.scale) && item.scale !== 1 ? {
        scale: fn_j(item.scale, 0.2, 3)
      } : {}),
      ...(typeof item.rotation == 'number' && Number.isFinite(item.rotation) && item.rotation !== 0 ? {
        rotation: item.rotation
      } : {})
    })),
    props = (value.props ?? []).slice(0, const_at.props).map(item => ({
      id: String(item.id),
      name: String(item.name),
      kind: item.kind,
      x: fn_T(item.x, 0),
      y: fn_T(item.y, 0),
      z: fn_T(item.z, 0),
      rotateX: fn_T(item.rotateX, 0),
      rotateY: fn_T(item.rotateY, 0),
      rotateZ: fn_T(item.rotateZ, 0),
      scaleX: fn_j(fn_T(item.scaleX, 1), 0.05, 20),
      scaleY: fn_j(fn_T(item.scaleY, 1), 0.05, 20),
      scaleZ: fn_j(fn_T(item.scaleZ, 1), 0.05, 20),
      ...(item.asset !== undefined ? {
        asset: item.asset
      } : {})
    })),
    cameras = value.cameras.slice(0, const_at.cameras),
    cameraId = cameras.some(camera => camera.id === value.cameraId) ? value.cameraId : cameras[0].id,
    set = new Set([...actors.map(actor => actor.id), ...props.map(prop => prop.id)]),
    ext = fn_Zn(stage.ext, set);
  return {
    actors,
    cameras,
    cameraId,
    scene: value.scene,
    ...(typeof value.prompt == 'string' ? {
      prompt: value.prompt
    } : {}),
    ...(props.length > 0 ? {
      props
    } : {}),
    ...(value.timeline !== undefined ? {
      timeline: value.timeline
    } : {}),
    ...(Object.keys(ext).length > 0 ? {
      ext
    } : {})
  };
}

export function fn_ye() {
  const value = fn_pt(),
    rig = const_stage3dPosePresetStand.find(item => item.id === 'stand')?.rig ?? fn_lt();
  return {
    ...value,
    actors: value.actors.map((actor, index) => index === 0 ? {
      ...actor,
      rig: normalizePose(rig)
    } : actor)
  };
}

export function fn__o(arg) {
  return fn_Dn(JSON.stringify(arg)) <= const_Bt;
}

function fn_Dn(arg) {
  let count = 0;
  for (let count2 = 0; count2 < arg.length; count2 += 1) {
    const value = arg.charCodeAt(count2);
    if (value < 128) {
      count += 1;
    } else {
      if (value < 2048) {
        count += 2;
      } else {
        if (value >= 55296 && value <= 56319) {
          count += 4;
          count2 += 1;
        } else {
          count += 3;
        }
      }
    }
  }
  return count;
}

export function fn_Mo2(arg, arg2) {
  const backdrop = arg2.backdrop ?? const_Kn[fn_Bn(arg)],
    nameOf = arg2.nameOf;
  return {
    actors: arg.actors.map((actor, index) => nameOf ? {
      ...actor,
      name: nameOf('actor', fn_wn(actor.id, index))
    } : actor),
    cameras: arg.cameras,
    cameraId: arg.cameraId,
    scene: {
      ...arg.scene,
      sky: backdrop.sky,
      ground: backdrop.ground,
      labels: arg2.labels
    },
    ...(arg.props && arg.props.length > 0 ? {
      props: arg.props.map(prop => prop.kind === 'glb' ? {
        ...prop,
        kind: 'cube',
        asset: undefined
      } : prop).map(fn_Un)
    } : {})
  };
}

function fn_Un(arg) {
  if (arg.asset !== undefined) return arg;
  const {
    asset,
    ...value
  } = arg;
  return value;
}

export function fn_Bn(arg) {
  return arg.ext?.backdrop === 'dark' ? 'dark' : 'light';
}

export function fn_xo(arg) {
  return arg.ext?.grid !== false;
}

export function fn_Ro(arg, arg2) {
  return arg.ext?.tints?.[arg2] ?? 'wood';
}

export function fn_Gt(arg, arg2) {
  const ext = {
    ...arg.ext,
    ...arg2
  };
  if (ext.backdrop !== 'dark') {
    delete ext.backdrop;
  }
  if (ext.grid !== false) {
    delete ext.grid;
  }
  if (ext.tints && Object.keys(ext.tints).length === 0) {
    delete ext.tints;
  }
  const {
    ext: ext2,
    ...value
  } = arg;
  return Object.keys(ext).length > 0 ? {
    ...value,
    ext
  } : value;
}
