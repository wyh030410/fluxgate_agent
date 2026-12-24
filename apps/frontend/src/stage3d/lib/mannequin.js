import { const_Ut, fn_Se } from "@/quick/asset-picker/lib/stage3dPoses.js";
import { sceneScale } from "@/quick/asset-picker/lib/stage3dDocument.js";
import { activeCamera, fn_Ce } from "@/quick/asset-picker/lib/stage3dDraft.js";
import { Class_Ae, Class_Dl, Class_Fm, Class_Gm2, Class_Ht, Class_Kp, Class_Kt, Class_Kv, Class_Ld, Class_Mt, Class_Pt, Class_Sn, Class_So, Class_St, Class_Ti, Class_Ul, Class_aa, Class_eg, Class_ia, Class_js, Class_mt2, Class_nm, Class_tg, Class_ui, Class_us, const_Ds, const_Or } from "@/vendor/three.js";
import { Class_sM2 } from "@/stage3d/lib/modelLoaders.js";

function fn_kM(arg, arg2 = 20) {
  const list = [],
    list2 = [],
    list3 = [],
    length = arg.length;
  for (let count = 0; count < length; count += 1) {
    const value7 = arg[count],
      value8 = arg[Math.max(0, count - 1)],
      value9 = arg[Math.min(length - 1, count + 1)],
      value10 = Math.max(0.000001, value9.t - value8.t);
    for (let count2 = 0; count2 < arg2; count2 += 1) {
      const value11 = count2 / arg2 * Math.PI * 2,
        value12 = Math.cos(value11),
        value13 = Math.sin(value11);
      list.push(value12 * value7.rx + (value7.ox ?? 0), value7.t, value13 * value7.rz + (value7.oz ?? 0));
      let value14 = value12 / Math.max(0.000001, value7.rx),
        value15 = value13 / Math.max(0.000001, value7.rz);
      const value16 = Math.hypot(value14, value15) || 1;
      value14 /= value16;
      value15 /= value16;
      const value17 = -((value9.rx + value9.rz - (value8.rx + value8.rz)) / (2 * value10)) * 0.5,
        value18 = Math.hypot(value14, value17, value15) || 1;
      list2.push(value14 / value18, value17 / value18, value15 / value18);
    }
  }
  for (let count = 0; count < length - 1; count += 1) {
    const value7 = count * arg2,
      value8 = (count + 1) * arg2;
    for (let count2 = 0; count2 < arg2; count2 += 1) {
      const value9 = (count2 + 1) % arg2;
      list3.push(value7 + count2, value8 + count2, value8 + value9);
      list3.push(value7 + count2, value8 + value9, value7 + value9);
    }
  }
  const value = arg[0],
    value2 = arg[length - 1],
    value3 = list.length / 3;
  list.push(value.ox ?? 0, value.t, value.oz ?? 0);
  list2.push(0, -1, 0);
  const value4 = list.length / 3;
  list.push(value2.ox ?? 0, value2.t, value2.oz ?? 0);
  list2.push(0, 1, 0);
  const value5 = (length - 1) * arg2;
  for (let count = 0; count < arg2; count += 1) {
    const value7 = (count + 1) % arg2;
    list3.push(value3, count, value7);
    list3.push(value4, value5 + value7, value5 + count);
  }
  const value6 = new Class_Ht();
  return value6.setAttribute('position', new Class_mt2(list, 3)), value6.setAttribute('normal', new Class_mt2(list2, 3)), value6.setIndex(list3), value6.computeBoundingSphere(), value6;
}

function fn_En(arg, arg2 = 20) {
  return fn_kM([...arg].sort((value, value2) => value.t - value2.t), arg2);
}

function fn_zM() {
  return {
    pelvis: fn_En([{
      t: -0.58,
      rx: 0.012,
      rz: 0.01,
      oz: 0
    }, {
      t: -0.44,
      rx: 0.048,
      rz: 0.038,
      oz: -0.004
    }, {
      t: -0.28,
      rx: 0.082,
      rz: 0.064,
      oz: -0.01
    }, {
      t: -0.1,
      rx: 0.106,
      rz: 0.09,
      oz: -0.016
    }, {
      t: 0.02,
      rx: 0.114,
      rz: 0.1,
      oz: -0.018
    }, {
      t: 0.32,
      rx: 0.112,
      rz: 0.102,
      oz: -0.014
    }, {
      t: 0.68,
      rx: 0.102,
      rz: 0.09,
      oz: -0.004
    }, {
      t: 1,
      rx: 0.1,
      rz: 0.082,
      oz: 0
    }]),
    chest: fn_En([{
      t: 0,
      rx: 0.1,
      rz: 0.082,
      oz: 0
    }, {
      t: 0.3,
      rx: 0.104,
      rz: 0.09,
      oz: 0.004
    }, {
      t: 0.65,
      rx: 0.114,
      rz: 0.102,
      oz: 0.008
    }, {
      t: 0.95,
      rx: 0.128,
      rz: 0.11,
      oz: 0.01
    }, {
      t: 1.28,
      rx: 0.148,
      rz: 0.104,
      oz: 0.008
    }, {
      t: 1.58,
      rx: 0.168,
      rz: 0.092,
      oz: 0.002
    }, {
      t: 1.72,
      rx: 0.132,
      rz: 0.074,
      oz: 0
    }, {
      t: 1.82,
      rx: 0.07,
      rz: 0.056,
      oz: 0
    }, {
      t: 1.88,
      rx: 0.04,
      rz: 0.038,
      oz: 0
    }]),
    neck: fn_En([{
      t: 0,
      rx: 0.07,
      rz: 0.062
    }, {
      t: 0.55,
      rx: 0.05,
      rz: 0.047
    }, {
      t: 0.8,
      rx: 0.048,
      rz: 0.045
    }, {
      t: 1.05,
      rx: 0.052,
      rz: 0.049
    }], 16),
    head: fn_En([{
      t: -0.6,
      rx: 0.04,
      rz: 0.038
    }, {
      t: -0.38,
      rx: 0.058,
      rz: 0.056
    }, {
      t: -0.02,
      rx: 0.07,
      rz: 0.07
    }, {
      t: 0.42,
      rx: 0.075,
      rz: 0.076
    }, {
      t: 0.91,
      rx: 0.07,
      rz: 0.072
    }, {
      t: 1.22,
      rx: 0.052,
      rz: 0.054
    }, {
      t: 1.37,
      rx: 0.03,
      rz: 0.032
    }, {
      t: 1.44,
      rx: 0.013,
      rz: 0.014
    }], 18),
    upperArm: fn_En([{
      t: 0,
      rx: 0.054,
      rz: 0.054
    }, {
      t: 0.28,
      rx: 0.05,
      rz: 0.05
    }, {
      t: 1,
      rx: 0.042,
      rz: 0.042
    }], 16),
    forearm: fn_En([{
      t: 0,
      rx: 0.042,
      rz: 0.042
    }, {
      t: 0.3,
      rx: 0.04,
      rz: 0.04
    }, {
      t: 1,
      rx: 0.03,
      rz: 0.03
    }], 16),
    hand: fn_En([{
      t: 0,
      rx: 0.03,
      rz: 0.026
    }, {
      t: 0.55,
      rx: 0.036,
      rz: 0.028
    }, {
      t: 1,
      rx: 0.026,
      rz: 0.021
    }], 14),
    thigh: fn_En([{
      t: 0,
      rx: 0.066,
      rz: 0.08
    }, {
      t: 0.45,
      rx: 0.058,
      rz: 0.07
    }, {
      t: 1,
      rx: 0.05,
      rz: 0.054
    }]),
    shin: fn_En([{
      t: 0,
      rx: 0.048,
      rz: 0.05
    }, {
      t: 0.28,
      rx: 0.052,
      rz: 0.058
    }, {
      t: 0.62,
      rx: 0.042,
      rz: 0.044
    }, {
      t: 1,
      rx: 0.034,
      rz: 0.036
    }]),
    foot: fn_En([{
      t: 0,
      rx: 0.034,
      rz: 0.032
    }, {
      t: 0.28,
      rx: 0.048,
      rz: 0.04
    }, {
      t: 0.62,
      rx: 0.051,
      rz: 0.031
    }, {
      t: 0.86,
      rx: 0.047,
      rz: 0.023
    }, {
      t: 1,
      rx: 0.032,
      rz: 0.013
    }], 14),
    joint: new Class_aa(1, 18, 14)
  };
}

function fn_HM2(arg) {
  for (const item of Object.values(arg)) {
    item.dispose();
  }
}

const const_Ou = [{
  key: 'pelvis',
  geometry: 'pelvis',
  from: 'hips',
  to: 'spine'
}, {
  key: 'chest',
  geometry: 'chest',
  from: 'spine',
  to: 'chest'
}, {
  key: 'neck',
  geometry: 'neck',
  from: 'chest',
  to: 'neck'
}, {
  key: 'head',
  geometry: 'head',
  from: 'neck',
  to: 'head'
}, {
  key: 'upperArmL',
  geometry: 'upperArm',
  from: 'shoulderL',
  to: 'elbowL'
}, {
  key: 'forearmL',
  geometry: 'forearm',
  from: 'elbowL',
  to: 'handL'
}, {
  key: 'upperArmR',
  geometry: 'upperArm',
  from: 'shoulderR',
  to: 'elbowR'
}, {
  key: 'forearmR',
  geometry: 'forearm',
  from: 'elbowR',
  to: 'handR'
}, {
  key: 'thighL',
  geometry: 'thigh',
  from: 'hipL',
  to: 'kneeL'
}, {
  key: 'shinL',
  geometry: 'shin',
  from: 'kneeL',
  to: 'footL'
}, {
  key: 'thighR',
  geometry: 'thigh',
  from: 'hipR',
  to: 'kneeR'
}, {
  key: 'shinR',
  geometry: 'shin',
  from: 'kneeR',
  to: 'footR'
}];

const const_Bu = [{
  key: 'handL',
  geometry: 'hand',
  from: 'handL',
  away: 'elbowL',
  length: 0.105
}, {
  key: 'handR',
  geometry: 'hand',
  from: 'handR',
  away: 'elbowR',
  length: 0.105
}];

const const_ku = [{
  key: 'footL',
  geometry: 'foot',
  ankle: 'footL',
  knee: 'kneeL',
  length: 0.155
}, {
  key: 'footR',
  geometry: 'foot',
  ankle: 'footR',
  knee: 'kneeR',
  length: 0.155
}];

const const_zu = [{
  joint: 'shoulderL',
  radius: 0.056
}, {
  joint: 'shoulderR',
  radius: 0.056
}, {
  joint: 'elbowL',
  radius: 0.047
}, {
  joint: 'elbowR',
  radius: 0.047
}, {
  joint: 'handL',
  radius: 0.032
}, {
  joint: 'handR',
  radius: 0.032
}, {
  joint: 'hipL',
  radius: 0.07
}, {
  joint: 'hipR',
  radius: 0.07
}, {
  joint: 'kneeL',
  radius: 0.056
}, {
  joint: 'kneeR',
  radius: 0.056
}, {
  joint: 'footL',
  radius: 0.038
}, {
  joint: 'footR',
  radius: 0.038
}];

function fn_Hu2(arg, arg2, arg3) {
  const value = new Class_Ul().subVectors(arg3, arg2),
    value2 = value.length();
  if (arg.position.copy(arg2), value2 < 0.000001) {
    arg.quaternion.identity();
    arg.scale.set(1, 0.0001, 1);
    return;
  }
  value.divideScalar(value2);
  arg.quaternion.setFromUnitVectors(new Class_Ul(0, 1, 0), value);
  arg.scale.set(1, value2, 1);
}

function fn_GM(arg, arg2, arg3, arg4) {
  const value = new Class_Ul().subVectors(arg2, arg3);
  if (value.lengthSq() < 1e-8) {
    value.set(0, 1, 0);
  }
  value.normalize();
  const value2 = new Class_Ul(0, 0, 1);
  if (Math.abs(value2.dot(value)) > 0.98) {
    value2.set(1, 0, 0);
  }
  value2.addScaledVector(value, -value2.dot(value)).normalize();
  const value3 = new Class_Ul().crossVectors(value2, value).normalize(),
    basis = new Class_ia().makeBasis(value3, value2, value);
  arg.position.copy(arg2);
  arg.quaternion.setFromRotationMatrix(basis);
  arg.scale.set(1, arg4, 1);
}

const d9b483Text = '#d9b483';

const a7814fText = '#a7814f';

const d9a066Text = '#d9a066';

const const_YM2 = '#4d9de0';

const yaw = 22;

const pitch = 6;

const const_Dr2 = 85;

const const_ja2 = 35;

function fn_qM(arg) {
  const element = document.createElement('canvas'),
    count = 2,
    font = `600 ${17 * count}px system-ui, -apple-system, "Segoe UI", sans-serif`,
    context = element.getContext('2d');
  if (context === null) throw new Error('labelTexture: no 2d context');
  context.font = font;
  const value = 10 * count,
    width = Math.ceil(context.measureText(arg).width) + value * 2,
    height = Math.ceil(17 * count * 1.9);
  element.width = width;
  element.height = height;
  const context2 = element.getContext('2d');
  if (context2 === null) throw new Error('labelTexture: no 2d context');
  context2.font = font;
  context2.textAlign = 'center';
  context2.textBaseline = 'middle';
  const value2 = height / 2;
  context2.fillStyle = 'rgba(17, 20, 28, 0.72)';
  context2.beginPath();
  context2.moveTo(value2, 0);
  context2.arcTo(width, 0, width, height, value2);
  context2.arcTo(width, height, 0, height, value2);
  context2.arcTo(0, height, 0, 0, value2);
  context2.arcTo(0, 0, width, 0, value2);
  context2.closePath();
  context2.fill();
  context2.fillStyle = '#f4f6fb';
  context2.fillText(arg, width / 2, height / 2);
  const texture = new Class_Mt(element);
  return texture.colorSpace = 'srgb', texture.needsUpdate = true, {
    texture,
    aspect: width / height
  };
}

function fn_Tn(arg) {
  arg.traverse(arg2 => {
    const value = arg2;
    if (value.geometry !== undefined && value.geometry.userData.shared !== true) {
      value.geometry.dispose();
    }
    const value2 = Array.isArray(value.material) ? value.material : value.material === undefined ? [] : [value.material];
    for (const item of value2) if (item.userData.shared !== true) {
      for (const item2 of Object.values(item)) {
        if (item2 !== null && typeof item2 == 'object' && 'isTexture' in item2) {
          item2.dispose();
        }
      }
      item.dispose();
    }
  });
}

function fn_Ei(arg) {
  return arg.userData.shared = true, arg;
}

function fn_Wu2(arg, arg2) {
  const value = (arg ?? '').trim(),
    value2 = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value) || /^rgba?\(/i.test(value) || /^[a-z]+$/i.test(value);
  return new Class_Ae(value2 ? value : arg2);
}

export class Class_SM4 {
  renderer;
  ownRenderer;
  scene = new Class_Kp();
  camera = new Class_Kt(const_ja2, 1, 0.05, 500);
  root = new Class_St();
  ground = new Class_St();
  actorLayer = new Class_St();
  propLayer = new Class_St();
  cameraLayer = new Class_St();
  unitSphere = fn_Ei(new Class_aa(1, 16, 12));
  humanoid = fn_zM();
  unitBox = fn_Ei(new Class_us(1, 1, 1));
  sphereMaterial = fn_Ei(new Class_Ti({
    color: new Class_Ae(d9b483Text),
    roughness: 0.55,
    metalness: 0
  }));
  jointMaterial = fn_Ei(new Class_Ti({
    color: new Class_Ae(a7814fText),
    roughness: 0.62,
    metalness: 0
  }));
  propMaterial = fn_Ei(new Class_Ti({
    color: new Class_Ae(d9a066Text),
    roughness: 0.92,
    metalness: 0
  }));
  cameraMaterial = fn_Ei(new Class_ui({
    color: new Class_Ae(const_YM2)
  }));
  groundPlaneMaterial = fn_Ei(new Class_Ti({
    color: new Class_Ae('#12141c'),
    roughness: 1,
    metalness: 0
  }));
  actors = new Map();
  props = new Map();
  cameraMeshes = new Map();
  glbLoading = new Set();
  pickables = [];
  raycaster = new Class_eg();
  mode = 'director';
  size = {
    width: 640,
    height: 400
  };
  orbitState = {
    yaw,
    pitch,
    distance: 4.2,
    target: new Class_Ul(0, 0.92, 0)
  };
  panoTexture = null;
  framed = false;
  lastStage;
  disposed = false;
  canvas;
  constructor(canvas, arg = {}) {
    this.canvas = canvas;
    this.ownRenderer = arg.renderer === undefined;
    this.renderer = arg.renderer ?? new Class_Kv({
      canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: true
    });
    this.renderer.setPixelRatio(1);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = const_Ds;
    this.scene.add(this.root);
    this.root.add(this.ground, this.actorLayer, this.propLayer, this.cameraLayer);
    this.scene.add(new Class_Gm2(16777215, 0.22));
    this.scene.add(new Class_Fm(14674175, 2830138, 0.55));
    const value = new Class_So(16774888, 2.1);
    value.position.set(-3, 6, 4);
    value.castShadow = true;
    value.shadow.mapSize.set(1024, 1024);
    value.shadow.camera.left = -7;
    value.shadow.camera.right = 7;
    value.shadow.camera.top = 7;
    value.shadow.camera.bottom = -7;
    value.shadow.camera.near = 0.5;
    value.shadow.camera.far = 26;
    value.shadow.bias = -0.0012;
    this.scene.add(value);
    const value2 = new Class_So(10470655, 0.55);
    value2.position.set(4, 3, -5);
    this.scene.add(value2);
    const boundingClientRect = canvas.getBoundingClientRect();
    if (boundingClientRect.width > 0 && boundingClientRect.height > 0) {
      this.setSize({
        width: Math.round(boundingClientRect.width),
        height: Math.round(boundingClientRect.height)
      });
    } else {
      this.applySize();
    }
  }
  setSize(arg) {
    !Number.isFinite(arg.width) || !Number.isFinite(arg.height) || (this.size = {
      width: Math.max(2, Math.round(arg.width)),
      height: Math.max(2, Math.round(arg.height))
    }, this.applySize());
  }
  applySize() {
    this.renderer.setSize(this.size.width, this.size.height, false);
    this.camera.aspect = this.size.width / this.size.height;
    this.camera.updateProjectionMatrix();
  }
  setMode(mode) {
    this.mode = mode;
    this.cameraLayer.visible = mode === 'director';
  }
  orbit(arg, arg2) {
    if (this.mode === 'director') {
      this.orbitState.yaw = (this.orbitState.yaw + arg * 0.4) % 360;
      this.orbitState.pitch = Math.max(-const_Dr2, Math.min(const_Dr2, this.orbitState.pitch + arg2 * 0.3));
      this.repaint();
    }
  }
  zoom(arg) {
    if (!(!Number.isFinite(arg) || arg <= 0)) {
      if (this.mode === 'director') {
        this.orbitState.distance = Math.max(0.6, Math.min(80, this.orbitState.distance / arg));
        this.repaint();
        return;
      }
      this.camera.fov = Math.max(8, Math.min(95, this.camera.fov / arg));
      this.camera.updateProjectionMatrix();
      this.repaint();
    }
  }
  repaint() {
    if (this.lastStage !== undefined) {
      this.render(this.lastStage);
    }
  }
  resetView(arg) {
    if (this.mode !== 'director') return;
    const value = fn_Ce(arg);
    this.orbitState.target.set(value.center[0], value.center[1], value.center[2]);
    this.orbitState.distance = value.radius / Math.tan(const_ja2 * Math.PI / 360) * 1.6;
    this.orbitState.yaw = yaw;
    this.orbitState.pitch = pitch;
    this.repaint();
  }
  setPanorama(arg) {
    if (arg === null) {
      this.panoTexture?.dispose();
      this.panoTexture = null;
      this.scene.background = null;
      return;
    }
    this.panoTexture?.dispose();
    const panoTexture = new Class_Mt(arg);
    panoTexture.mapping = const_Or;
    panoTexture.colorSpace = 'srgb';
    panoTexture.needsUpdate = true;
    this.panoTexture = panoTexture;
    this.scene.background = panoTexture;
  }
  render(lastStage) {
    if (!this.disposed) {
      this.lastStage = lastStage;
      if (!this.framed && this.mode === 'director') {
        this.framed = true;
        this.resetView(lastStage);
      }
      this.syncEnvironment(lastStage);
      this.syncActors(lastStage);
      this.syncProps(lastStage);
      this.syncCameras(lastStage);
      this.syncCamera(lastStage);
      this.renderer.render(this.scene, this.camera);
    }
  }
  syncEnvironment(arg) {
    const value = sceneScale(arg.scene),
      value2 = Math.max(12, 40 * value);
    if (this.groundPlaneMaterial.color = fn_Wu2(arg.scene.ground, '#12141c'), this.panoTexture === null) {
      this.scene.background = fn_Wu2(arg.scene.sky, '#060608');
    } else {
      this.scene.background = this.panoTexture;
      const value5 = (arg.scene.panoYaw ?? 0) * Math.PI / 180;
      this.scene.backgroundRotation = new Class_Sn(0, value5, 0);
    }
    const size = Math.round(value2 * 10);
    if (this.ground.userData.size === size) return;
    fn_Tn(this.ground);
    this.ground.clear();
    const value3 = new Class_Pt(new Class_js(value2, value2), this.groundPlaneMaterial);
    value3.rotation.x = -Math.PI / 2;
    value3.position.y = const_Ut;
    value3.receiveShadow = true;
    this.ground.add(value3);
    const value4 = new Class_tg(value2, Math.max(8, Math.round(value2)), 3884121, 2633533);
    value4.position.y = const_Ut + 0.001;
    this.ground.add(value4);
    this.ground.userData.size = size;
  }
  syncActors(arg) {
    const set = new Set(arg.actors.map(actor => actor.id));
    for (const [actor, actor2] of this.actors) {
      if (!set.has(actor)) {
        this.actorLayer.remove(actor2.group);
        fn_Tn(actor2.group);
        this.actors.delete(actor);
      }
    }
    for (const actor of arg.actors) {
      const value = this.actors.get(actor.id) ?? this.createActorMesh(actor);
      this.updateActor(value, arg, actor);
    }
    this.refreshPickables();
  }
  createActorMesh(arg) {
    const group = new Class_St();
    group.name = arg.id;
    const map2 = new Map(),
      map3 = new Map(),
      pick = {
        target: 'actor',
        id: arg.id
      },
      fn = (arg2, arg3) => {
        const value2 = new Class_Pt(arg3, this.sphereMaterial);
        value2.userData.pick = pick;
        value2.castShadow = true;
        value2.receiveShadow = true;
        group.add(value2);
        map2.set(arg2, value2);
      };
    for (const item of const_Ou) {
      fn(item.key, this.humanoid[item.geometry]);
    }
    for (const item of const_Bu) {
      fn(item.key, this.humanoid[item.geometry]);
    }
    for (const item of const_ku) {
      fn(item.key, this.humanoid[item.geometry]);
    }
    for (const item of const_zu) {
      const value2 = new Class_Pt(this.humanoid.joint, this.jointMaterial);
      value2.userData.pick = pick;
      value2.castShadow = true;
      value2.receiveShadow = true;
      group.add(value2);
      map3.set(item.joint, value2);
    }
    this.actorLayer.add(group);
    const value = {
      group,
      parts: map2,
      joints: map3,
      label: null,
      labelText: '',
      labelAspect: 3
    };
    return this.actors.set(arg.id, value), value;
  }
  updateLabel(arg, arg2, arg3) {
    const labelText = arg2.name ?? '';
    if (!arg3 || labelText === '') {
      if (arg.label !== null) {
        arg.label.visible = false;
      }
      return;
    }
    if (arg.label === null) {
      const label2 = new Class_nm(new Class_Ld({
        transparent: true,
        depthWrite: false
      }));
      label2.renderOrder = 10;
      arg.group.add(label2);
      arg.label = label2;
      arg.labelText = '';
    }
    const label = arg.label;
    if (label.visible = true, arg.labelText !== labelText) {
      const value3 = fn_qM(labelText),
        map2 = label.material.map;
      label.material.map = value3.texture;
      label.material.needsUpdate = true;
      map2?.dispose();
      arg.labelText = labelText;
      arg.labelAspect = value3.aspect;
    }
    const value = fn_Se(arg2.rig),
      value2 = Math.max(value.head[1], value.neck[1]) + 0.22;
    label.position.set(value.head[0], value2, value.head[2]);
    label.scale.set(0.16 * arg.labelAspect, 0.16, 1);
  }
  updateActor(arg, arg2, arg3) {
    const value = sceneScale(arg2.scene),
      value2 = ((arg2.scene.rotateY ?? 0) + (arg3.rotation ?? 0)) * Math.PI / 180,
      [value3, value4, value5] = arg2.scene.translate,
      value6 = arg3.x * Math.cos(value2) + arg3.z * Math.sin(value2),
      value7 = -arg3.x * Math.sin(value2) + arg3.z * Math.cos(value2);
    arg.group.position.set(value6 * value + value3, value4, value7 * value + value5);
    arg.group.scale.setScalar(value * (arg3.scale ?? 1));
    arg.group.rotation.set(0, value2, 0);
    const value8 = fn_Se(arg3.rig),
      fn = arg4 => {
        const value9 = value8[arg4];
        return new Class_Ul(value9[0], value9[1], value9[2]);
      };
    for (const item of const_zu) {
      const value9 = arg.joints.get(item.joint);
      if (value9 !== undefined) {
        value9.position.copy(fn(item.joint));
        value9.scale.setScalar(item.radius);
      }
    }
    for (const item of const_Ou) {
      const value9 = arg.parts.get(item.key);
      if (value9 !== undefined) {
        fn_Hu2(value9, fn(item.from), fn(item.to));
      }
    }
    for (const item of const_Bu) {
      const value9 = arg.parts.get(item.key);
      if (value9 === undefined) continue;
      const value10 = fn(item.from),
        value11 = fn(item.away),
        value12 = new Class_Ul().subVectors(value10, value11);
      if (value12.lengthSq() < 1e-8) {
        value12.set(0, -1, 0);
      }
      value12.normalize();
      fn_Hu2(value9, value10, value10.clone().addScaledVector(value12, item.length));
    }
    for (const item of const_ku) {
      const value9 = arg.parts.get(item.key);
      if (value9 !== undefined) {
        fn_GM(value9, fn(item.ankle), fn(item.knee), item.length);
      }
    }
    this.updateLabel(arg, arg3, arg2.scene.labels);
  }
  syncProps(arg) {
    const props = arg.props ?? [],
      set = new Set(props.map(prop => prop.id));
    for (const [prop, prop2] of this.props) {
      if (!set.has(prop)) {
        this.propLayer.remove(prop2);
        fn_Tn(prop2);
        this.props.delete(prop);
      }
    }
    for (const prop of props) {
      if (prop.kind === 'glb') {
        this.syncGlb(prop, arg);
        continue;
      }
      const kind = prop.kind;
      let value = this.props.get(prop.id);
      if (value === undefined || value.userData.kind !== kind) {
        if (value !== undefined) {
          this.propLayer.remove(value);
          fn_Tn(value);
        }
        const value2 = kind === 'sphere' ? this.unitSphere : this.unitBox;
        value = new Class_Pt(value2, this.propMaterial);
        value.userData.kind = kind;
        value.userData.pick = {
          target: 'object',
          id: prop.id
        };
        this.propLayer.add(value);
        this.props.set(prop.id, value);
      }
      this.applyPropTransform(value, arg, prop);
    }
    this.refreshPickables();
  }
  applyPropTransform(arg, arg2, arg3) {
    const value = sceneScale(arg2.scene),
      value2 = (arg2.scene.rotateY ?? 0) * Math.PI / 180,
      [value3, value4, value5] = arg2.scene.translate,
      value6 = arg3.x * Math.cos(value2) + arg3.z * Math.sin(value2),
      value7 = -arg3.x * Math.sin(value2) + arg3.z * Math.cos(value2);
    arg.position.set(value6 * value + value3, arg3.y * value + value4, value7 * value + value5);
    arg.rotation.set((arg3.rotateX ?? 0) * Math.PI / 180, (arg3.rotateY ?? 0) * Math.PI / 180 + value2, (arg3.rotateZ ?? 0) * Math.PI / 180);
    arg.scale.set((arg3.scaleX ?? 1) * value, (arg3.scaleY ?? 1) * value, (arg3.scaleZ ?? 1) * value);
  }
  syncGlb(arg, arg2) {
    const url = arg.asset?.url,
      glbKey = `${arg.id}:${url ?? ''}`,
      value = this.props.get(arg.id);
    if (value !== undefined && value.userData.glbKey === glbKey) {
      this.applyPropTransform(value, arg2, arg);
      return;
    }
    if (value === undefined) {
      const value2 = new Class_Pt(this.unitBox, this.propMaterial);
      value2.userData.kind = 'glb';
      value2.userData.glbKey = glbKey;
      value2.userData.pick = {
        target: 'object',
        id: arg.id
      };
      this.propLayer.add(value2);
      this.props.set(arg.id, value2);
      this.applyPropTransform(value2, arg2, arg);
    }
    url === undefined || url === '' || this.glbLoading.has(glbKey) || (this.glbLoading.add(glbKey), new Class_sM2().load(url, arg3 => {
      if (this.glbLoading.delete(glbKey), this.disposed) {
        fn_Tn(arg3.scene);
        return;
      }
      const lastStage = this.lastStage,
        value2 = lastStage?.props?.find(arg4 => arg4.id === arg.id),
        value3 = `${arg.id}:${value2?.asset?.url ?? ''}`;
      if (lastStage === undefined || value2 === undefined || value3 !== glbKey) {
        fn_Tn(arg3.scene);
        return;
      }
      const value4 = this.props.get(arg.id);
      if (value4 === undefined || value4.userData.glbKey !== glbKey) {
        fn_Tn(arg3.scene);
        return;
      }
      this.propLayer.remove(value4);
      fn_Tn(value4);
      const value5 = new Class_St();
      value5.userData.kind = 'glb';
      value5.userData.glbKey = glbKey;
      value5.userData.pick = {
        target: 'object',
        id: arg.id
      };
      value5.add(arg3.scene);
      this.propLayer.add(value5);
      this.props.set(arg.id, value5);
      this.refreshPickables();
      this.applyPropTransform(value5, lastStage, value2);
      this.render(lastStage);
    }, undefined, () => {
      this.glbLoading.delete(glbKey);
    }));
  }
  syncCameras(arg) {
    const set = new Set(arg.cameras.map(camera => camera.id));
    for (const [cameraMesh, cameraMesh2] of this.cameraMeshes) {
      if (!set.has(cameraMesh)) {
        this.cameraLayer.remove(cameraMesh2);
        fn_Tn(cameraMesh2);
        this.cameraMeshes.delete(cameraMesh);
      }
    }
    for (const camera of arg.cameras) {
      let value = this.cameraMeshes.get(camera.id);
      if (value === undefined) {
        value = new Class_Pt(this.unitBox, this.cameraMaterial);
        value.scale.set(0.3, 0.2, 0.42);
        value.userData.pick = {
          target: 'camera',
          id: camera.id
        };
        this.cameraLayer.add(value);
        this.cameraMeshes.set(camera.id, value);
      }
      value.position.set(camera.x, camera.y, camera.z);
      value.lookAt(camera.targetX, camera.targetY, camera.targetZ);
    }
  }
  syncCamera(arg) {
    if (this.mode === 'camera') {
      const value4 = activeCamera(arg);
      this.camera.position.set(value4.x, value4.y, value4.z);
      this.camera.fov = Math.max(8, Math.min(95, value4.fov));
      this.camera.updateProjectionMatrix();
      this.camera.lookAt(value4.targetX, value4.targetY, value4.targetZ);
      return;
    }
    const {
        yaw: yaw2,
        pitch: pitch2,
        distance,
        target
      } = this.orbitState,
      value = yaw2 * Math.PI / 180,
      value2 = Math.max(-const_Dr2, Math.min(const_Dr2, pitch2)) * Math.PI / 180,
      value3 = Math.cos(value2) * distance;
    this.camera.position.set(target.x + Math.sin(value) * value3, target.y + Math.sin(value2) * distance, target.z + Math.cos(value) * value3);
    this.camera.fov = const_ja2;
    this.camera.updateProjectionMatrix();
    this.camera.lookAt(target);
  }
  refreshPickables() {
    this.pickables = [...this.actorLayer.children, ...this.propLayer.children, ...this.cameraLayer.children];
  }
  pick(arg, arg2) {
    const boundingClientRect = this.canvas.getBoundingClientRect(),
      value = boundingClientRect.width > 0 ? boundingClientRect.width : this.size.width,
      value2 = boundingClientRect.height > 0 ? boundingClientRect.height : this.size.height;
    if (value <= 0 || value2 <= 0) return null;
    this.raycaster.setFromCamera(new Class_Dl(arg / value * 2 - 1, -(arg2 / value2) * 2 + 1), this.camera);
    for (const item of this.raycaster.intersectObjects(this.pickables, true)) {
      let object = item.object;
      for (; object !== null;) {
        const pick = object.userData.pick;
        if (pick !== undefined) return pick;
        object = object.parent;
      }
    }
    return null;
  }
  dispose() {
    if (!this.disposed) {
      this.disposed = true;
      fn_Tn(this.scene);
      this.unitSphere.dispose();
      fn_HM2(this.humanoid);
      this.unitBox.dispose();
      this.sphereMaterial.dispose();
      this.jointMaterial.dispose();
      this.propMaterial.dispose();
      this.cameraMaterial.dispose();
      this.groundPlaneMaterial.dispose();
      this.panoTexture?.dispose();
      if (this.ownRenderer) {
        this.renderer.dispose();
        this.renderer.forceContextLoss();
      }
    }
  }
}
