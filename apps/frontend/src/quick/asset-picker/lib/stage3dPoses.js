

export const const_Re = {
  hips: null,
  spine: 'hips',
  chest: 'spine',
  neck: 'chest',
  head: 'neck',
  shoulderL: 'chest',
  elbowL: 'shoulderL',
  handL: 'elbowL',
  shoulderR: 'chest',
  elbowR: 'shoulderR',
  handR: 'elbowR',
  hipL: 'hips',
  kneeL: 'hipL',
  footL: 'kneeL',
  hipR: 'hips',
  kneeR: 'hipR',
  footR: 'kneeR'
};

const const_dt = {
  hips: [0, 0.94, 0],
  spine: [0, 0.104, 0],
  chest: [0, 0.16, 0],
  neck: [0, 0.16, 0],
  head: [0, 0.1, 0],
  shoulderL: [-0.17, 0.1, 0],
  elbowL: [-0.02, -0.2, 0],
  handL: [0.004, -0.17, 0],
  shoulderR: [0.17, 0.1, 0],
  elbowR: [0.02, -0.2, 0],
  handR: [-0.004, -0.17, 0],
  hipL: [-0.082, -0.02, 0],
  kneeL: [-0.016, -0.376, 0.004],
  footL: [-0.012, -0.41, 0.03],
  hipR: [0.082, -0.02, 0],
  kneeR: [0.016, -0.376, 0.004],
  footR: [0.012, -0.41, 0.03]
};

const const_Et = {
  hips: 0.118,
  spine: 0.092,
  chest: 0.114,
  neck: 0.04,
  head: 0.1,
  shoulderL: 0.054,
  elbowL: 0.042,
  handL: 0.03,
  shoulderR: 0.054,
  elbowR: 0.042,
  handR: 0.03,
  hipL: 0.066,
  kneeL: 0.046,
  footL: 0.034,
  hipR: 0.066,
  kneeR: 0.046,
  footR: 0.034
};

export const const_stage3dPoseGroupTorso = [{
  labelKey: 'stage3d.pose.groupTorso',
  joints: ['hips', 'spine', 'chest', 'neck', 'head']
}, {
  labelKey: 'stage3d.pose.groupArmL',
  joints: ['shoulderL', 'elbowL', 'handL']
}, {
  labelKey: 'stage3d.pose.groupArmR',
  joints: ['shoulderR', 'elbowR', 'handR']
}, {
  labelKey: 'stage3d.pose.groupLegL',
  joints: ['hipL', 'kneeL', 'footL']
}, {
  labelKey: 'stage3d.pose.groupLegR',
  joints: ['hipR', 'kneeR', 'footR']
}];

const fn_m = (arg = 0, arg2 = 0, arg3 = 0) => ({
  x: arg,
  y: arg2,
  z: arg3
});

export function fn_lt() {
  return {
    joints: {},
    facing: 0
  };
}

export const const_stage3dPosePresetStand = [{
  id: 'stand',
  labelKey: 'stage3d.pose.presetStand',
  rig: {
    joints: {
      shoulderL: fn_m(0, 0, -8),
      shoulderR: fn_m(0, 0, 8),
      elbowL: fn_m(0, 0, -10),
      elbowR: fn_m(0, 0, 10)
    },
    facing: 0
  }
}, {
  id: 'tpose',
  labelKey: 'stage3d.pose.presetTpose',
  rig: {
    joints: {
      shoulderL: fn_m(0, 0, -90),
      shoulderR: fn_m(0, 0, 90)
    },
    facing: 0
  }
}, {
  id: 'wave',
  labelKey: 'stage3d.pose.presetWave',
  rig: {
    joints: {
      shoulderR: fn_m(0, 0, 150),
      elbowR: fn_m(0, 0, 55),
      shoulderL: fn_m(0, 0, -8)
    },
    facing: 0
  }
}, {
  id: 'bothup',
  labelKey: 'stage3d.pose.presetBothUp',
  rig: {
    joints: {
      shoulderL: fn_m(0, 0, -160),
      shoulderR: fn_m(0, 0, 160),
      elbowL: fn_m(0, 0, -15),
      elbowR: fn_m(0, 0, 15)
    },
    facing: 0
  }
}, {
  id: 'side',
  labelKey: 'stage3d.pose.presetSideRaise',
  rig: {
    joints: {
      shoulderR: fn_m(-45, 0, 30),
      elbowR: fn_m(-100, 0, -40),
      spine: fn_m(0, 20, 0),
      chest: fn_m(0, 15, 0)
    },
    facing: 45
  }
}, {
  id: 'sit',
  labelKey: 'stage3d.pose.presetSit',
  rig: {
    joints: {
      hipL: fn_m(-88, 0, 0),
      kneeL: fn_m(88, 0, 0),
      hipR: fn_m(-88, 0, 0),
      kneeR: fn_m(88, 0, 0),
      shoulderL: fn_m(-18, 0, -6),
      elbowL: fn_m(-40, 0, -8),
      shoulderR: fn_m(-18, 0, 6),
      elbowR: fn_m(-40, 0, 8)
    },
    facing: 0
  }
}, {
  id: 'crouch',
  labelKey: 'stage3d.pose.presetCrouch',
  rig: {
    joints: {
      hips: fn_m(-10, 0, 0),
      hipL: fn_m(-75, 0, -8),
      kneeL: fn_m(85, 0, 0),
      footL: fn_m(10, 0, 0),
      hipR: fn_m(-75, 0, 8),
      kneeR: fn_m(85, 0, 0),
      footR: fn_m(10, 0, 0),
      shoulderL: fn_m(-20, 0, -14),
      elbowL: fn_m(-35, 0, -10),
      shoulderR: fn_m(-20, 0, 14),
      elbowR: fn_m(-35, 0, 10)
    },
    facing: 0
  }
}, {
  id: 'back',
  labelKey: 'stage3d.pose.presetBack',
  rig: {
    joints: {
      shoulderL: fn_m(0, 0, -8),
      shoulderR: fn_m(0, 0, 8)
    },
    facing: 180
  }
}, {
  id: 'shrug',
  labelKey: 'stage3d.pose.presetShrug',
  rig: {
    joints: {
      shoulderL: fn_m(-20, 0, -60),
      elbowL: fn_m(-70, 0, -10),
      shoulderR: fn_m(-20, 0, 60),
      elbowR: fn_m(-70, 0, 10)
    },
    facing: 0
  }
}, {
  id: 'step',
  labelKey: 'stage3d.pose.presetStep',
  rig: {
    joints: {
      hipL: fn_m(-25, 0, 0),
      kneeL: fn_m(20, 0, 0),
      hipR: fn_m(18, 0, 0),
      kneeR: fn_m(8, 0, 0),
      shoulderL: fn_m(-12, 0, -6),
      elbowL: fn_m(-25, 0, -8),
      shoulderR: fn_m(12, 0, 6),
      elbowR: fn_m(-25, 0, 8)
    },
    facing: 20
  }
}, {
  id: 'run',
  labelKey: 'stage3d.pose.presetRun',
  rig: {
    joints: {
      hips: fn_m(-12, 0, 0),
      spine: fn_m(-8, 0, 0),
      hipL: fn_m(-60, 0, 0),
      kneeL: fn_m(85, 0, 0),
      footL: fn_m(20, 0, 0),
      hipR: fn_m(35, 0, 0),
      kneeR: fn_m(30, 0, 0),
      shoulderL: fn_m(-45, 0, -10),
      elbowL: fn_m(-90, 0, -10),
      shoulderR: fn_m(50, 0, 10),
      elbowR: fn_m(-95, 0, 10)
    },
    facing: 0
  }
}];

function fn_yn() {
  return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
}

function fn_vn(arg, arg2) {
  const value = new Array(16).fill(0);
  for (let count = 0; count < 4; count += 1) for (let count2 = 0; count2 < 4; count2 += 1) {
    let count3 = 0;
    for (let count4 = 0; count4 < 4; count4 += 1) {
      count3 += (arg[count * 4 + count4] ?? 0) * (arg2[count4 * 4 + count2] ?? 0);
    }
    value[count * 4 + count2] = count3;
  }
  return value;
}

function fn_he(arg, arg2) {
  const value = arg.x * Math.PI / 180,
    value2 = arg.y * Math.PI / 180,
    value3 = arg.z * Math.PI / 180,
    value4 = Math.cos(value),
    value5 = Math.sin(value),
    value6 = Math.cos(value2),
    value7 = Math.sin(value2),
    value8 = Math.cos(value3),
    value9 = Math.sin(value3),
    value10 = value8 * value6,
    value11 = value8 * value7 * value5 - value9 * value4,
    value12 = value8 * value7 * value4 + value9 * value5,
    value13 = value9 * value6,
    value14 = value9 * value7 * value5 + value8 * value4,
    value15 = value9 * value7 * value4 - value8 * value5,
    value16 = -value7,
    value17 = value6 * value5,
    value18 = value6 * value4;
  return [value10, value11, value12, arg2[0], value13, value14, value15, arg2[1], value16, value17, value18, arg2[2], 0, 0, 0, 1];
}

function fn_pe(arg) {
  return [arg[3] ?? 0, arg[7] ?? 0, arg[11] ?? 0];
}

export function fn_Se(arg) {
  const value = {},
    hips = arg.joints.hips ?? {
      x: 0,
      y: 0,
      z: 0
    },
    value2 = fn_he({
      x: hips.x,
      y: arg.facing + hips.y,
      z: hips.z
    }, [const_dt.hips[0], const_dt.hips[1], const_dt.hips[2]]);
  value.hips = fn_pe(value2);
  const map2 = new Map([['hips', value2]]),
    list = ['spine', 'chest', 'neck', 'head', 'shoulderL', 'elbowL', 'handL', 'shoulderR', 'elbowR', 'handR', 'hipL', 'kneeL', 'footL', 'hipR', 'kneeR', 'footR'];
  for (const item of list) {
    const value3 = const_Re[item],
      value4 = value3 === null ? fn_yn() : map2.get(value3);
    if (value4 === undefined) continue;
    const value5 = arg.joints[item] ?? {
        x: 0,
        y: 0,
        z: 0
      },
      value6 = fn_vn(value4, fn_he(value5, const_dt[item]));
    map2.set(item, value6);
    value[item] = fn_pe(value6);
  }
  return dropToFloor(value);
}

export const const_Ut = 0.02;

function dropToFloor(arg) {
  let value = 1 / 0;
  for (const item of Object.keys(arg)) {
    value = Math.min(value, arg[item][1] - const_Et[item]);
  }
  const value2 = const_Ut - value;
  if (Math.abs(value2) < 0.000001) return arg;
  for (const item of Object.keys(arg)) {
    const value3 = arg[item];
    arg[item] = [value3[0], value3[1] + value2, value3[2]];
  }
  return arg;
}

export const const_gn = {
  yaw: 22,
  pitch: 6,
  distance: 4.2,
  fov: 32,
  targetY: 0.92
};

export const const_Le = [['hips', 'spine'], ['spine', 'chest'], ['chest', 'neck'], ['neck', 'head'], ['chest', 'shoulderL'], ['shoulderL', 'elbowL'], ['elbowL', 'handL'], ['chest', 'shoulderR'], ['shoulderR', 'elbowR'], ['elbowR', 'handR'], ['hips', 'hipL'], ['hipL', 'kneeL'], ['kneeL', 'footL'], ['hips', 'hipR'], ['hipR', 'kneeR'], ['kneeR', 'footR']];

const map = new Map([['hips>spine', [0.12, 0.092]], ['spine>chest', [0.092, 0.116]], ['chest>neck', [0.114, 0.058]], ['neck>head', [0.05, 0.078]], ['chest>shoulderL', [0.1, 0.054]], ['chest>shoulderR', [0.1, 0.054]], ['hips>hipL', [0.088, 0.066]], ['hips>hipR', [0.088, 0.066]], ['shoulderL>elbowL', [0.054, 0.042]], ['elbowL>handL', [0.042, 0.03]], ['shoulderR>elbowR', [0.054, 0.042]], ['elbowR>handR', [0.042, 0.03]], ['hipL>kneeL', [0.066, 0.046]], ['kneeL>footL', [0.046, 0.034]], ['hipR>kneeR', [0.066, 0.046]], ['kneeR>footR', [0.046, 0.034]]]);

export function fn__n(arg, arg2) {
  const value = arg2 ?? fn_Se(arg);
  return const_Le.map(([arg3, joint]) => {
    const value2 = map.get(`${arg3}>${joint}`);
    return {
      from: value[arg3],
      to: value[joint],
      radiusFrom: value2?.[0] ?? const_Et[arg3],
      radiusTo: value2?.[1] ?? const_Et[joint],
      joint
    };
  });
}

export function fn_Mn(arg) {
  const value = arg.yaw * Math.PI / 180,
    value2 = arg.pitch * Math.PI / 180,
    list = [arg.targetX ?? 0, arg.targetY, arg.targetZ ?? 0],
    list2 = [list[0] + Math.sin(value) * Math.cos(value2) * arg.distance, list[1] + Math.sin(value2) * arg.distance, list[2] + Math.cos(value) * Math.cos(value2) * arg.distance],
    list3 = [list[0] - list2[0], list[1] - list2[1], list[2] - list2[2]],
    value3 = Math.hypot(...list3) || 1,
    list4 = [list3[0] / value3, list3[1] / value3, list3[2] / value3],
    list5 = [0, 1, 0],
    list6 = [list4[1] * list5[2] - list4[2] * list5[1], list4[2] * list5[0] - list4[0] * list5[2], list4[0] * list5[1] - list4[1] * list5[0]],
    value4 = Math.hypot(...list6) || 1,
    value5 = list6[0] / value4,
    value6 = list6[1] / value4,
    value7 = list6[2] / value4,
    list7 = [value6 * list4[2] - value7 * list4[1], value7 * list4[0] - value5 * list4[2], value5 * list4[1] - value6 * list4[0]],
    value8 = value5 * list2[0] + value6 * list2[1] + value7 * list2[2],
    value9 = list7[0] * list2[0] + list7[1] * list2[1] + list7[2] * list2[2],
    value10 = list4[0] * list2[0] + list4[1] * list2[1] + list4[2] * list2[2];
  return [value5, value6, value7, -value8, list7[0], list7[1], list7[2], -value9, -list4[0], -list4[1], -list4[2], value10, 0, 0, 0, 1];
}

export function fn_xn(arg, arg2) {
  return [(arg[0] ?? 0) * arg2[0] + (arg[1] ?? 0) * arg2[1] + (arg[2] ?? 0) * arg2[2] + (arg[3] ?? 0), (arg[4] ?? 0) * arg2[0] + (arg[5] ?? 0) * arg2[1] + (arg[6] ?? 0) * arg2[2] + (arg[7] ?? 0), (arg[8] ?? 0) * arg2[0] + (arg[9] ?? 0) * arg2[1] + (arg[10] ?? 0) * arg2[2] + (arg[11] ?? 0)];
}
