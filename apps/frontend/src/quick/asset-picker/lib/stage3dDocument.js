import { const_Ut, fn_Mn, fn_Se, fn__n, fn_lt, fn_xn } from "@/quick/asset-picker/lib/stage3dPoses.js";

export function fn_co(arg, arg2) {
  const value = fn_Mn(arg2),
    focal = arg / 2 / Math.tan(arg2.fov * Math.PI / 180 / 2);
  return {
    focal,
    project: arg3 => {
      const value2 = fn_xn(value, arg3),
        value3 = -value2[2];
      return value3 <= 0.05 ? null : [arg / 2 + value2[0] * focal / value3, arg / 2 - value2[1] * focal / value3, value3];
    }
  };
}

export function fn_uo(arg, arg2 = fn_Se(arg)) {
  const list = [],
    fn = (arg3, arg4, arg5, arg6) => {
      const value = Math.hypot(arg4[0] - arg3[0], arg4[1] - arg3[1], arg4[2] - arg3[2]),
        value2 = Math.max(1, Math.min(96, Math.ceil(value / Math.max(0.006, Math.min(arg5, arg6) * 0.25))));
      for (let count = 0; count <= value2; count += 1) {
        const value3 = count / value2;
        list.push({
          x: arg3[0] + (arg4[0] - arg3[0]) * value3,
          y: arg3[1] + (arg4[1] - arg3[1]) * value3,
          z: arg3[2] + (arg4[2] - arg3[2]) * value3,
          r: arg5 + (arg6 - arg5) * value3
        });
      }
    };
  for (const item of ['L', 'R']) {
    const value = arg2[`foot${item}`];
    for (let count = 0; count < 3; count += 1) {
      const value2 = count / 2,
        value3 = 0.034 - 0.004 * value2;
      list.push({
        x: value[0],
        y: const_Ut + 0.001 + value3,
        z: value[2] + 0.075 * value2,
        r: value3
      });
    }
  }
  for (const item of fn__n(arg, arg2)) {
    if (item.joint === 'head') {
      const to = item.to,
        from = item.from,
        value = item.radiusTo * 1.2;
      fn(from, [to[0], to[1] - value * 0.55, to[2]], item.radiusFrom, item.radiusTo * 0.72);
      list.push({
        x: to[0],
        y: to[1] - value * 0.1,
        z: to[2],
        r: item.radiusTo * 1.05
      });
      continue;
    }
    fn(item.from, item.to, item.radiusFrom, item.radiusTo);
  }
  return list;
}

const fps = 30;

const const_Rn2 = 2;

const const_Sn2 = 15;

const duration = 5;

function fn_Ln() {
  return {
    duration,
    fps,
    tracks: []
  };
}

export function fn_Sn(arg) {
  if (arg == null) return fn_Ln();
  const duration2 = fn_An(arg.duration),
    tracks = [];
  for (const item of Array.isArray(arg.tracks) ? arg.tracks : []) {
    const value = fn_In(item, duration2);
    if (value !== undefined) {
      tracks.push(value);
    }
  }
  return {
    duration: duration2,
    fps,
    tracks
  };
}

function fn_An(arg) {
  const value = typeof arg == 'number' && Number.isFinite(arg) ? arg : duration;
  return Math.min(const_Sn2, Math.max(const_Rn2, Math.round(value)));
}

function fn_In(arg, arg2) {
  if (arg == null) return;
  const targetId = typeof arg.targetId == 'string' && arg.targetId !== '' ? arg.targetId : undefined;
  if (targetId === undefined) return;
  const target = arg.target === 'camera' ? 'camera' : 'actor',
    keyframes = [];
  for (const item of Array.isArray(arg.keyframes) ? arg.keyframes : []) {
    if (item != null) {
      typeof item.at != 'number' || !Number.isFinite(item.at) || keyframes.push({
        ...item,
        at: clampIndex(item.at, arg2)
      });
    }
  }
  keyframes.sort((value, value2) => value.at - value2.at);
  const paths = [];
  for (const item of Array.isArray(arg.paths) ? arg.paths : []) {
    if (item == null || typeof item.id != 'string' || item.id === '') continue;
    const points = (Array.isArray(item.points) ? item.points : []).filter(item2 => Array.isArray(item2) && item2.length === 3 && item2.every(item3 => typeof item3 == 'number' && Number.isFinite(item3))).map(item2 => [item2[0], item2[1], item2[2]]);
    if (points.length === 0) continue;
    const shape = item.shape === 'circle' || item.shape === 'rect' || item.shape === 'line' ? item.shape : 'free';
    paths.push({
      id: item.id,
      shape,
      points,
      start: clampIndex(typeof item.start == 'number' ? item.start : 0, arg2),
      end: clampIndex(typeof item.end == 'number' ? item.end : arg2, arg2),
      height: typeof item.height == 'number' && Number.isFinite(item.height) ? item.height : 0,
      orient: item.orient === true
    });
  }
  return paths.length > 0 ? {
    targetId,
    target,
    keyframes,
    paths
  } : {
    targetId,
    target,
    keyframes
  };
}

function clampIndex(arg, arg2) {
  return Math.min(arg2, Math.max(0, arg));
}

const const_Ot = {
  sky: '#060608',
  ground: '#12141c',
  translate: [0, 0, 0],
  rotateY: 0,
  scale: 100,
  panoYaw: 0,
  panoRadius: 60,
  labels: true
};

export const const_D = {
  id: 'camera-1',
  name: '机位1',
  x: 0,
  y: 1.35,
  z: 3.6,
  targetX: 0,
  targetY: 0.92,
  targetZ: 0,
  fov: 32
};

export const actorText = 'actor';

export const cameraText = 'camera';

const propText = 'prop';

export function sceneScale(arg) {
  const value = Number.isFinite(arg.scale) ? arg.scale : 100;
  return Math.max(0.05, Math.min(20, value / 100));
}

export function orbitOfCamera(arg) {
  const value = arg.x - arg.targetX,
    value2 = arg.y - arg.targetY,
    value3 = arg.z - arg.targetZ,
    distance = Math.max(0.05, Math.hypot(value, value2, value3)),
    yaw = Math.atan2(value, value3) * 180 / Math.PI,
    pitch = Math.asin(Math.max(-0.999, Math.min(0.999, value2 / distance))) * 180 / Math.PI;
  return {
    yaw,
    pitch,
    distance,
    fov: arg.fov,
    targetY: arg.targetY,
    ...(arg.targetX === 0 ? {} : {
      targetX: arg.targetX
    }),
    ...(arg.targetZ === 0 ? {} : {
      targetZ: arg.targetZ
    })
  };
}

export function fn_Ie(arg, arg2) {
  const value = arg.yaw * Math.PI / 180,
    value2 = arg.pitch * Math.PI / 180,
    value3 = Math.cos(value2) * arg.distance,
    targetX = arg.targetX ?? arg2.targetX,
    targetZ = arg.targetZ ?? arg2.targetZ;
  return {
    ...arg2,
    x: targetX + Math.sin(value) * value3,
    y: arg.targetY + Math.sin(value2) * arg.distance,
    z: targetZ + Math.cos(value) * value3,
    targetX,
    targetY: arg.targetY,
    targetZ,
    fov: arg.fov
  };
}

export function fn_Cn(arg, arg2) {
  const kind = arg?.kind === 'sphere' || arg?.kind === 'glb' ? arg.kind : 'cube',
    value = kind === 'cube' ? '立方体' : kind === 'sphere' ? '球体' : 'GLB';
  return {
    id: arg?.id !== undefined && arg.id !== '' ? arg.id : `${propText}-${arg2 + 1}`,
    name: arg?.name !== undefined && arg.name !== '' ? arg.name : `${value}${arg2 + 1}`,
    kind,
    x: typeof arg?.x == 'number' && Number.isFinite(arg.x) ? arg.x : 0,
    y: typeof arg?.y == 'number' && Number.isFinite(arg.y) ? arg.y : 0,
    z: typeof arg?.z == 'number' && Number.isFinite(arg.z) ? arg.z : 0,
    ...(typeof arg?.rotateX == 'number' ? {
      rotateX: arg.rotateX
    } : {}),
    ...(typeof arg?.rotateY == 'number' ? {
      rotateY: arg.rotateY
    } : {}),
    ...(typeof arg?.rotateZ == 'number' ? {
      rotateZ: arg.rotateZ
    } : {}),
    ...(typeof arg?.scaleX == 'number' ? {
      scaleX: arg.scaleX
    } : {}),
    ...(typeof arg?.scaleY == 'number' ? {
      scaleY: arg.scaleY
    } : {}),
    ...(typeof arg?.scaleZ == 'number' ? {
      scaleZ: arg.scaleZ
    } : {}),
    ...(arg?.asset !== undefined && typeof arg.asset.assetId == 'string' && arg.asset.assetId !== '' ? {
      asset: arg.asset
    } : {})
  };
}

export function fn_Tn(arg, kind) {
  const props = arg.props ?? [],
    set = new Set(props.map(prop => prop.id));
  let value = props.length + 1;
  for (; set.has(`${propText}-${value}`);) {
    value += 1;
  }
  const value2 = kind === 'cube' ? '立方体' : kind === 'sphere' ? '球体' : 'GLB',
    value3 = {
      id: `${propText}-${value}`,
      name: `${value2} ${value}`,
      kind,
      x: props.length === 0 ? 0 : Math.max(...props.map(prop => prop.x)) + 1.2,
      y: 0,
      z: 1.2,
      scaleX: 1,
      scaleY: 1,
      scaleZ: 1
    };
  return {
    ...arg,
    props: [...props, value3]
  };
}

export function fn_pt() {
  return {
    actors: [{
      id: `${actorText}-1`,
      name: '角色A',
      rig: fn_lt(),
      x: 0,
      z: 0
    }],
    cameras: [{
      ...const_D
    }],
    cameraId: const_D.id,
    scene: {
      ...const_Ot,
      translate: [0, 0, 0]
    }
  };
}

export function fn_Nn(arg, arg2) {
  const name = arg?.name !== undefined && arg.name !== '' ? arg.name : `\u89D2\u8272${String.fromCharCode(65 + Math.min(25, arg2))}`;
  return {
    id: arg?.id !== undefined && arg.id !== '' ? arg.id : `${actorText}-${arg2 + 1}`,
    name,
    rig: arg?.rig ?? fn_lt(),
    x: typeof arg?.x == 'number' && Number.isFinite(arg.x) ? arg.x : 0,
    z: typeof arg?.z == 'number' && Number.isFinite(arg.z) ? arg.z : 0,
    ...(arg?.scale === undefined ? {} : {
      scale: arg.scale
    }),
    ...(arg?.rotation === undefined ? {} : {
      rotation: arg.rotation
    })
  };
}

export function fn_Fn(arg, arg2) {
  return {
    id: arg?.id !== undefined && arg.id !== '' ? arg.id : `${cameraText}-${arg2 + 1}`,
    name: arg?.name !== undefined && arg.name !== '' ? arg.name : `\u673A\u4F4D${arg2 + 1}`,
    x: typeof arg?.x == 'number' && Number.isFinite(arg.x) ? arg.x : const_D.x,
    y: typeof arg?.y == 'number' && Number.isFinite(arg.y) ? arg.y : const_D.y,
    z: typeof arg?.z == 'number' && Number.isFinite(arg.z) ? arg.z : const_D.z,
    targetX: typeof arg?.targetX == 'number' && Number.isFinite(arg.targetX) ? arg.targetX : const_D.targetX,
    targetY: typeof arg?.targetY == 'number' && Number.isFinite(arg.targetY) ? arg.targetY : const_D.targetY,
    targetZ: typeof arg?.targetZ == 'number' && Number.isFinite(arg.targetZ) ? arg.targetZ : const_D.targetZ,
    fov: typeof arg?.fov == 'number' && Number.isFinite(arg.fov) ? Math.max(8, Math.min(120, arg.fov)) : const_D.fov
  };
}

export function fn_Pn(arg) {
  const translate = arg?.translate;
  return {
    sky: typeof arg?.sky == 'string' && arg.sky !== '' ? arg.sky : const_Ot.sky,
    ...(arg?.ground === undefined ? {
      ground: const_Ot.ground
    } : {
      ground: arg.ground
    }),
    translate: Array.isArray(translate) && translate.length === 3 && translate.every(item => Number.isFinite(item)) ? [translate[0], translate[1], translate[2]] : [0, 0, 0],
    rotateY: typeof arg?.rotateY == 'number' && Number.isFinite(arg.rotateY) ? arg.rotateY : 0,
    scale: typeof arg?.scale == 'number' && Number.isFinite(arg.scale) && arg.scale > 0 ? arg.scale : 100,
    panoYaw: typeof arg?.panoYaw == 'number' && Number.isFinite(arg.panoYaw) ? arg.panoYaw : 0,
    panoRadius: typeof arg?.panoRadius == 'number' && Number.isFinite(arg.panoRadius) && arg.panoRadius > 0 ? arg.panoRadius : 60,
    labels: typeof arg?.labels == 'boolean' ? arg.labels : true
  };
}
