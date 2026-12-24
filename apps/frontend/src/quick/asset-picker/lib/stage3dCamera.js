import { const_stage3dPosePresetStand, fn_lt } from "@/quick/asset-picker/lib/stage3dPoses.js";
import { fn_Ie, fn_Tn, orbitOfCamera, sceneScale } from "@/quick/asset-picker/lib/stage3dDocument.js";
import { addActor, const_Ne, const_Xn, const_at, const_me, fn_Ce, fn_Gt, fn_On, fn_T, fn_Yn2, fn_j, normalizeAngle, normalizePose } from "@/quick/asset-picker/lib/stage3dDraft.js";

export function fn_So(arg, backdrop) {
  return fn_Gt(arg, {
    backdrop
  });
}

export function fn_Lo(arg, grid) {
  return fn_Gt(arg, {
    grid
  });
}

export function fn_ve(arg, arg2, arg3) {
  const tints = {
    ...arg.ext?.tints
  };
  return arg3 === 'wood' ? delete tints[arg2] : tints[arg2] = arg3, fn_Gt(arg, {
    tints
  });
}

export function fn_Gn(arg, arg2) {
  return arg2 === 'actor' ? arg.actors.length < const_at.actors : arg2 === 'prop' ? (arg.props?.length ?? 0) < const_at.props : arg.cameras.length < const_at.cameras;
}

export function fn_Vn2(arg, arg2) {
  return arg2.kind === 'actor' ? arg.actors.length > 1 && arg.actors.some(actor => actor.id === arg2.id) : arg2.kind === 'camera' ? arg.cameras.length > 1 && arg.cameras.some(camera => camera.id === arg2.id) : (arg.props ?? []).some(prop => prop.id === arg2.id);
}

export function fn_So2(stage, kind, arg = 'cube') {
  if (!fn_Gn(stage, kind)) return {
    stage,
    selection: null
  };
  if (kind === 'actor') {
    const value2 = addActor(stage),
      value3 = value2.actors[value2.actors.length - 1],
      rig = const_stage3dPosePresetStand.find(item => item.id === 'stand')?.rig ?? fn_lt(),
      actors = value2.actors.map(actor => actor.id === value3.id ? {
        ...actor,
        rig: normalizePose(rig)
      } : actor);
    return {
      stage: {
        ...value2,
        actors
      },
      selection: {
        kind,
        id: value3.id
      }
    };
  }
  if (kind === 'prop') {
    const value2 = fn_Tn(stage, arg),
      value3 = value2.props[value2.props.length - 1],
      props = value2.props.map(prop => prop.id === value3.id ? fn_Jn({
        ...prop,
        rotateX: 0,
        rotateY: 0,
        rotateZ: 0
      }) : prop);
    return {
      stage: {
        ...value2,
        props
      },
      selection: {
        kind,
        id: value3.id
      }
    };
  }
  const stage2 = fn_On(stage),
    value = stage2.cameras[stage2.cameras.length - 1];
  return {
    stage: stage2,
    selection: {
      kind,
      id: value.id
    }
  };
}

function fn_Jn(arg) {
  return {
    ...arg,
    y: (arg.scaleY ?? 1) / 2
  };
}

export function fn_Ao(arg, arg2) {
  if (!fn_Vn2(arg, arg2)) return arg;
  if (arg2.kind === 'actor') return fn_ve({
    ...arg,
    actors: arg.actors.filter(actor => actor.id !== arg2.id)
  }, arg2.id, 'wood');
  if (arg2.kind === 'prop') {
    const props = (arg.props ?? []).filter(prop => prop.id !== arg2.id),
      {
        props: props2,
        ...value
      } = arg;
    return fn_ve(props.length > 0 ? {
      ...value,
      props
    } : value, arg2.id, 'wood');
  }
  const cameras = arg.cameras.filter(camera => camera.id !== arg2.id),
    cameraId = arg.cameraId === arg2.id || !cameras.some(camera => camera.id === arg.cameraId) ? cameras[0].id : arg.cameraId;
  return {
    ...arg,
    cameras,
    cameraId
  };
}

export function fn_qn(arg, arg2, arg3) {
  return arg.actors.some(actor => actor.id === arg2) ? {
    ...arg,
    actors: arg.actors.map(actor => actor.id === arg2 ? {
      ...actor,
      ...arg3,
      id: actor.id
    } : actor)
  } : arg;
}

export function fn_Io2(arg, arg2, arg3) {
  const props = arg.props ?? [];
  return props.some(prop => prop.id === arg2) ? {
    ...arg,
    props: props.map(prop => prop.id === arg2 ? {
      ...prop,
      ...arg3,
      id: prop.id
    } : prop)
  } : arg;
}

export function patchCamera(arg, arg2, arg3) {
  return arg.cameras.some(camera => camera.id === arg2) ? {
    ...arg,
    cameras: arg.cameras.map(camera => camera.id === arg2 ? {
      ...camera,
      ...arg3,
      id: camera.id,
      fov: fn_j(fn_T(arg3.fov ?? camera.fov, camera.fov), const_me.min, const_me.max)
    } : camera)
  } : arg;
}

export function fn_Co2(arg, cameraId) {
  return arg.cameras.some(camera => camera.id === cameraId) ? {
    ...arg,
    cameraId
  } : arg;
}

export function fn_To(arg, arg2, arg3) {
  const value = const_stage3dPosePresetStand.find(item => item.id === arg3);
  return value ? fn_qn(arg, arg2, {
    rig: normalizePose(value.rig)
  }) : arg;
}

export function fn_No(arg) {
  const value = poseKey(arg);
  return const_stage3dPosePresetStand.find(item => poseKey(item.rig) === value)?.id ?? null;
}

function poseKey(arg) {
  const list = [String(normalizeAngle(fn_T(arg.facing, 0)))];
  for (const item of const_Ne) {
    const value = arg.joints[item],
      value2 = value ? normalizeAngle(value.x) : 0,
      value3 = value ? normalizeAngle(value.y) : 0,
      value4 = value ? normalizeAngle(value.z) : 0;
    list.push(`${value2},${value3},${value4}`);
  }
  return list.join('|');
}

export function fn_Fo(arg, arg2, arg3, arg4) {
  const value = {
      ...(arg.joints[arg2] ?? {
        x: 0,
        y: 0,
        z: 0
      }),
      [arg3]: fn_j(fn_T(arg4, 0), -180, 180)
    },
    joints = {
      ...arg.joints
    };
  return value.x === 0 && value.y === 0 && value.z === 0 ? delete joints[arg2] : joints[arg2] = value, {
    ...arg,
    joints
  };
}

export function fn_Po2(arg) {
  const value = /^\s*(\d+(?:\.\d+)?)\s*[:：/xX]\s*(\d+(?:\.\d+)?)\s*$/.exec(String(arg ?? ''));
  if (!value) return 16 / 9;
  const value2 = Number(value[1]),
    value3 = Number(value[2]);
  return value2 > 0 && value3 > 0 ? value2 / value3 : 16 / 9;
}

export function fn_zo(arg) {
  const height = const_Xn,
    fn = arg2 => Math.max(2, Math.round(arg2 / 2) * 2);
  return arg >= 1 ? {
    width: height,
    height: fn(height / arg)
  } : {
    width: fn(height * arg),
    height
  };
}

export function fn_Eo(arg, arg2, arg3, arg4 = 28) {
  const value = Math.max(16, arg - arg4 * 2),
    value2 = Math.max(16, arg2 - arg4 * 2);
  let width = value,
    height = width / arg3;
  return height > value2 && (height = value2, width = height * arg3), {
    x: (arg - width) / 2,
    y: (arg2 - height) / 2,
    width,
    height
  };
}

export function fn_Oo2(arg, arg2, arg3) {
  const value = arg.cameras.find(camera => camera.id === arg2);
  if (!value) return arg;
  const value2 = value.fov * Math.PI / 180,
    value3 = 2 * Math.atan(Math.tan(value2 / 2) * arg3),
    fov = Math.min(value2, value3) * 180 / Math.PI,
    value4 = fn_Yn2(arg, {
      ...value,
      fov
    });
  return patchCamera(arg, arg2, {
    ...value4,
    fov: value.fov
  });
}

export function fn_jo(arg, arg2, arg3) {
  const value = orbitOfCamera(arg);
  return fn_Ie({
    ...value,
    yaw: value.yaw + arg2,
    pitch: fn_j(value.pitch + arg3, -85, 85),
    targetX: arg.targetX,
    targetZ: arg.targetZ
  }, arg);
}

export function fn_Yo(arg, arg2) {
  if (!Number.isFinite(arg2) || arg2 <= 0) return arg;
  const value = orbitOfCamera(arg);
  return fn_Ie({
    ...value,
    distance: fn_j(value.distance / arg2, 0.3, 60),
    targetX: arg.targetX,
    targetZ: arg.targetZ
  }, arg);
}

export function fn_Xo2(arg, arg2, arg3, arg4) {
  return {
    ...arg,
    x: arg.x + arg2,
    y: arg.y + arg3,
    z: arg.z + arg4,
    targetX: arg.targetX + arg2,
    targetY: arg.targetY + arg3,
    targetZ: arg.targetZ + arg4
  };
}

export const const_Wn = 35;

export function fn_Ko2(arg) {
  const value = fn_Ce(arg);
  return {
    yaw: 22,
    pitch: 12,
    distance: fn_j(value.radius / Math.tan(const_Wn * Math.PI / 360) * 1.6, 0.6, 80),
    target: [value.center[0], value.center[1], value.center[2]]
  };
}

export function fn_wo(arg, arg2, arg3) {
  return {
    ...arg,
    yaw: (arg.yaw + arg2) % 360,
    pitch: fn_j(arg.pitch + arg3, -85, 85)
  };
}

export function fn_Zo2(arg, arg2) {
  return !Number.isFinite(arg2) || arg2 <= 0 ? arg : {
    ...arg,
    distance: fn_j(arg.distance / arg2, 0.6, 80)
  };
}

export function fn_Do(arg, fov) {
  return {
    yaw: arg.yaw,
    pitch: arg.pitch,
    distance: arg.distance,
    fov,
    targetX: arg.target[0],
    targetY: arg.target[1],
    targetZ: arg.target[2]
  };
}

export function fn_Uo2(arg, arg2) {
  return arg / 2 / Math.tan(arg2 * Math.PI / 180 / 2);
}

export function fn_Bo(arg, arg2) {
  return 2 * Math.atan(arg2 / 2 / arg) * 180 / Math.PI;
}

export function fn_Go(arg) {
  const value = arg.yaw * Math.PI / 180,
    value2 = arg.pitch * Math.PI / 180,
    value3 = Math.cos(value2) * arg.distance;
  return [arg.target[0] + Math.sin(value) * value3, arg.target[1] + Math.sin(value2) * arg.distance, arg.target[2] + Math.cos(value) * value3];
}

export function fn_Fe(arg) {
  const list = [arg.target[0] - arg.eye[0], arg.target[1] - arg.eye[1], arg.target[2] - arg.eye[2]],
    value = Math.hypot(list[0], list[1], list[2]) || 1,
    forward = [list[0] / value, list[1] / value, list[2] / value];
  let right = [-forward[2], 0, forward[0]];
  const value2 = Math.hypot(right[0], right[1], right[2]);
  right = value2 < 1e-9 ? [1, 0, 0] : [right[0] / value2, right[1] / value2, right[2] / value2];
  const up = [right[1] * forward[2] - right[2] * forward[1], right[2] * forward[0] - right[0] * forward[2], right[0] * forward[1] - right[1] * forward[0]];
  return {
    forward,
    right,
    up
  };
}

export function fn_Vo(arg, arg2) {
  const {
      forward,
      right,
      up
    } = fn_Fe(arg),
    list = [arg2[0] - arg.eye[0], arg2[1] - arg.eye[1], arg2[2] - arg.eye[2]],
    depth = list[0] * forward[0] + list[1] * forward[1] + list[2] * forward[2];
  if (depth <= 0.05) return null;
  const value = list[0] * right[0] + list[1] * right[1] + list[2] * right[2],
    value2 = list[0] * up[0] + list[1] * up[1] + list[2] * up[2];
  return {
    x: arg.width / 2 + value * arg.focal / depth,
    y: arg.height / 2 - value2 * arg.focal / depth,
    depth
  };
}

export function fn_Jo2(arg, arg2, arg3, arg4) {
  const {
      forward,
      right,
      up
    } = fn_Fe(arg),
    value = arg2 - arg.width / 2,
    value2 = arg.height / 2 - arg3,
    list = [forward[0] * arg.focal + right[0] * value + up[0] * value2, forward[1] * arg.focal + right[1] * value + up[1] * value2, forward[2] * arg.focal + right[2] * value + up[2] * value2];
  if (Math.abs(list[1]) < 1e-9) return null;
  const value3 = (arg4 - arg.eye[1]) / list[1];
  if (!(value3 > 0) || !Number.isFinite(value3)) return null;
  const list2 = [arg.eye[0] + list[0] * value3, arg4, arg.eye[2] + list[2] * value3];
  return Math.hypot(list2[0] - arg.eye[0], list2[2] - arg.eye[2]) > 200 ? null : list2;
}

export function toScenePoint(arg, arg2, arg3) {
  const value = sceneScale(arg.scene),
    [value2,, value3] = arg.scene.translate,
    value4 = arg.scene.rotateY * Math.PI / 180;
  return [(arg2 * Math.cos(value4) + arg3 * Math.sin(value4)) * value + value2, (-arg2 * Math.sin(value4) + arg3 * Math.cos(value4)) * value + value3];
}

export function fn_Ho(arg, arg2, arg3) {
  const value = sceneScale(arg.scene),
    [value2,, value3] = arg.scene.translate,
    value4 = arg.scene.rotateY * Math.PI / 180,
    value5 = (arg2 - value2) / value,
    value6 = (arg3 - value3) / value;
  return [value5 * Math.cos(value4) - value6 * Math.sin(value4), value5 * Math.sin(value4) + value6 * Math.cos(value4)];
}

export const const_ge = 8;

export function fn_Wo2(arg) {
  return fn_j(Math.round(arg * 100) / 100, -const_ge, const_ge);
}

export function fn_Qo(arg, arg2 = {}) {
  const limit2 = arg2.limit ?? 100,
    mergeWindowMs = arg2.mergeWindowMs ?? 800,
    now = arg2.now ?? (() => Date.now());
  let list = [],
    value = arg,
    list2 = [],
    value2 = null,
    count = 0;
  return {
    commit(arg3, arg4) {
      if (arg3 === value) return;
      const value3 = now();
      arg4 !== undefined && arg4 === value2 && value3 - count <= mergeWindowMs || (list.push(value), list.length > limit2 && (list = list.slice(list.length - limit2)));
      value = arg3;
      list2 = [];
      value2 = arg4 ?? null;
      count = value3;
    },
    undo() {
      return list.length === 0 ? null : (list2.push(value), value = list.pop(), value2 = null, value);
    },
    redo() {
      return list2.length === 0 ? null : (list.push(value), value = list2.pop(), value2 = null, value);
    },
    canUndo: () => list.length > 0,
    canRedo: () => list2.length > 0,
    current: () => value,
    seal() {
      value2 = null;
    }
  };
}
