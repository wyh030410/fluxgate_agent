import { const_Ut, fn_Se } from "@/quick/asset-picker/lib/stage3dPoses.js";
import { const_bo as const_bo2, const_vo as const_vo2, fn_Ro, fn_mo } from "@/quick/asset-picker/lib/stage3dDraft.js";
import { fn_Bo, fn_Vo, toScenePoint } from "@/quick/asset-picker/lib/stage3dCamera.js";
import { Class_Ae, Class_Pt, Class_ui, Class_wl } from "@/vendor/three.js";
import { fn_th } from "@/stage3d/lib/modelLoaders.js";
import { Class_SM4 } from "@/stage3d/lib/mannequin.js";

export function fn_rh(arg) {
  if (!fn_KM2()) throw new Error('WebGL is not available in this browser, so the director desk cannot render 3D');
  return new Class_SM4(arg);
}

function fn_KM2() {
  if (typeof document > 'u') return false;
  let element;
  try {
    element = document.createElement('canvas');
    const context = element.getContext('webgl2') ?? element.getContext('webgl');
    return context === null ? false : (context.getExtension('WEBGL_lose_context')?.loseContext(), true);
  } catch {
    return false;
  } finally {
    element?.remove();
  }
}

const weakMap3 = new WeakMap();

const weakSet = new WeakSet();

function fn_ZM2(arg) {
  const value = weakMap3.get(arg);
  if (value !== undefined) return value;
  try {
    const value2 = fn_rh(arg);
    return weakMap3.set(arg, value2), value2;
  } catch (error) {
    return weakSet.has(arg) || (weakSet.add(arg), console.warn('[stage] 3D 视口不可用，退回 2D 渲染：', error)), null;
  }
}

export function fn_eo(arg) {
  return weakMap3.get(arg);
}

export function fn_JM(arg) {
  let canvas = null;
  return {
    renderer: {
      paint(arg2) {
        const value = fn_ZM2(arg2.canvas);
        if (value === null) {
          arg.paint(arg2);
          return;
        }
        canvas = arg2.canvas;
        value.setSize({
          width: Math.round(arg2.size),
          height: Math.round(arg2.height ?? arg2.size)
        });
        value.setMode(arg2.mode);
        value.setPanorama(arg2.pano);
        value.render(arg2.stage);
        arg2.guides;
        arg2.draft;
      },
      pick(arg2) {
        const value = canvas;
        if (value === null) return arg.pick(arg2);
        const value2 = weakMap3.get(value);
        if (value2 === undefined) return arg.pick(arg2);
        const value3 = value2.pick(arg2.x, arg2.y);
        return value3 === null || value3.target === 'object' ? null : {
          kind: value3.target,
          id: value3.id
        };
      },
      orbit(arg2, arg3) {
        if (canvas !== null) {
          weakMap3.get(canvas)?.orbit(arg2, arg3);
        }
      },
      zoom(arg2) {
        if (canvas !== null) {
          weakMap3.get(canvas)?.zoom(arg2);
        }
      },
      resetView(arg2) {
        if (canvas !== null) {
          weakMap3.get(canvas)?.resetView(arg2);
        }
      }
    },
    dispose() {
      if (canvas !== null) {
        weakMap3.get(canvas)?.dispose();
        weakMap3.delete(canvas);
      }
      canvas = null;
    }
  };
}

const const_QM3 = ['renderer', 'scene', 'camera', 'ground', 'cameraLayer', 'actors', 'props', 'sphereMaterial', 'jointMaterial', 'propMaterial', 'orbitState', 'framed'];

export function fn_el(arg) {
  const value = arg;
  for (const item of const_QM3) if (value[item] === undefined) return null;
  return value;
}

export function fn_ah() {
  return {
    body: new Map(),
    joint: new Map(),
    prop: new Map(),
    ring: null
  };
}

function fn_to(arg, arg2, arg3, arg4) {
  if (arg3 === 'wood') return arg2;
  let value = arg.get(arg3);
  return value === undefined && (value = arg2.clone(), value.color = new Class_Ae(arg4), value.userData.shared = true, arg.set(arg3, value)), value;
}

export function fn_oh(arg, arg2, arg3) {
  for (const [actor, actor2] of arg.actors) {
    const value = fn_Ro(arg3, actor),
      material = fn_to(arg2.body, arg.sphereMaterial, value, const_vo2[value].body),
      material2 = fn_to(arg2.joint, arg.jointMaterial, value, const_vo2[value].joint);
    for (const item of actor2.parts.values()) {
      if (item.material !== material) {
        item.material = material;
      }
    }
    for (const item of actor2.joints.values()) {
      if (item.material !== material2) {
        item.material = material2;
      }
    }
  }
  for (const [prop, prop2] of arg.props) {
    const value = prop2;
    if (value.isMesh !== true) continue;
    const value2 = fn_Ro(arg3, prop),
      material = fn_to(arg2.prop, arg.propMaterial, value2, const_bo2[value2]);
    if (value.material !== material) {
      value.material = material;
    }
  }
}

export function fn_lh(arg, visible, fluxgateGridColor) {
  for (const item of arg.ground.children) {
    if (item.type !== 'GridHelper') continue;
    item.visible = visible;
    const material = item.material;
    if (item.userData.fluxgateGridColor !== fluxgateGridColor) {
      material.vertexColors = false;
      material.color = new Class_Ae(fluxgateGridColor);
      material.needsUpdate = true;
      item.userData.fluxgateGridColor = fluxgateGridColor;
    }
  }
}

export function fn_ch(arg, enabled) {
  if (arg.renderer.shadowMap.enabled !== enabled) {
    arg.renderer.shadowMap.enabled = enabled;
    arg.renderer.shadowMap.needsUpdate = true;
    arg.scene.traverse(arg2 => {
      const material = arg2.material,
        value = Array.isArray(material) ? material : material === undefined ? [] : [material];
      for (const item of value) {
        item.needsUpdate = true;
      }
    });
  }
}

export function fn_jM2(arg, arg2, arg3, arg4) {
  if (arg3 === null) {
    if (arg2.ring !== null) {
      arg2.ring.visible = false;
    }
    return;
  }
  if (arg2.ring === null) {
    const ring2 = new Class_Pt(new Class_wl(0.95, 1, 64), new Class_ui({
      color: new Class_Ae(arg4),
      transparent: true,
      opacity: 0.8,
      depthTest: false
    }));
    ring2.rotation.x = -Math.PI / 2;
    ring2.renderOrder = 20;
    arg.scene.add(ring2);
    arg2.ring = ring2;
  }
  const ring = arg2.ring;
  ring.material.color = new Class_Ae(arg4);
  ring.visible = true;
  ring.position.set(arg3.center[0], arg3.center[1], arg3.center[2]);
  ring.scale.setScalar(arg3.radius);
}

export function fn_uh(arg) {
  for (const item of [arg.body, arg.joint, arg.prop]) {
    for (const item2 of item.values()) {
      item2.dispose();
    }
    item.clear();
  }
  if (arg.ring !== null) {
    arg.ring.removeFromParent();
    arg.ring.geometry.dispose();
    arg.ring.material.dispose();
    arg.ring = null;
  }
}

export function fn_Yu2(arg, arg2) {
  if (arg2 === null) return null;
  if (arg2.kind === 'actor') {
    const value2 = arg.actors.find(actor => actor.id === arg2.id);
    if (!value2) return null;
    const value3 = fn_mo(arg, value2);
    return {
      center: [value3.offset[0], value3.offset[1] + const_Ut + 0.006, value3.offset[2]],
      radius: 0.46 * value3.scale
    };
  }
  if (arg2.kind === 'prop') {
    const value2 = (arg.props ?? []).find(prop => prop.id === arg2.id);
    if (!value2) return null;
    const [value3, value4] = toScenePoint(arg, value2.x, value2.z),
      radius = Math.max(value2.scaleX ?? 1, value2.scaleZ ?? 1) * 0.5 * Math.SQRT2 + 0.06;
    return {
      center: [value3, const_Ut + 0.006, value4],
      radius
    };
  }
  const value = arg.cameras.find(camera => camera.id === arg2.id);
  return value ? {
    center: [value.x, value.y - 0.12, value.z],
    radius: 0.34
  } : null;
}

function fn_na(arg) {
  const value = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(arg.trim());
  return value ? [parseInt(value[1], 16), parseInt(value[2], 16), parseInt(value[3], 16)] : null;
}

function fn_qu(arg, arg2, arg3) {
  const value = fn_na(arg),
    value2 = fn_na(arg2);
  if (value === null || value2 === null) return arg;
  const value3 = Math.max(0, Math.min(1, arg3));
  return `#${value.map((item, index) => Math.round(item + (value2[index] - item) * value3).toString(16).padStart(2, '0')).join('')}`;
}

export function fn_Nl(arg) {
  const value = fn_na(arg);
  return (value === null ? 255 : value[0] * 0.299 + value[1] * 0.587 + value[2] * 0.114) > 128 ? fn_qu(arg, '#000000', 0.42) : fn_qu(arg, '#ffffff', 0.3);
}

export function fn_dh(arg) {
  const {
      ctx,
      width,
      height,
      ratio,
      view,
      stage,
      renderStage
    } = arg,
    size = Math.max(width, height);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, height);
  ctx.clip();
  ctx.translate((width - size) / 2, (height - size) / 2);
  fn_th(ctx, {
    size,
    stage: {
      ...renderStage,
      scene: {
        ...renderStage.scene,
        labels: false
      }
    },
    camera: {
      ...arg.poseCamera,
      fov: fn_Bo(view.focal, size)
    },
    guides: false,
    frustum: false,
    grid: arg.grid
  });
  ctx.restore();
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  fn_nS2(ctx, stage, view);
  if (arg.cameras) {
    fn_iS2(ctx, stage, view);
  }
  if (arg.cameras && renderStage.scene.labels) {
    fn_sS(ctx, stage, renderStage, view);
  }
  if (arg.marker !== null) {
    fn_rS(ctx, view, arg.marker, arg.accent);
  }
}

const const_eS2 = [{
  corners: [0, 1, 3, 2],
  normal: [0, 0, -1]
}, {
  corners: [4, 6, 7, 5],
  normal: [0, 0, 1]
}, {
  corners: [0, 4, 5, 1],
  normal: [0, -1, 0]
}, {
  corners: [2, 3, 7, 6],
  normal: [0, 1, 0]
}, {
  corners: [0, 2, 6, 4],
  normal: [-1, 0, 0]
}, {
  corners: [1, 5, 7, 3],
  normal: [1, 0, 0]
}];

function fn_tS(arg, arg2) {
  const [value, value2] = toScenePoint(arg, arg2.x, arg2.z),
    value3 = ((arg2.rotateY ?? 0) + arg.scene.rotateY) * Math.PI / 180,
    value4 = Math.cos(value3),
    value5 = Math.sin(value3),
    value6 = (arg2.scaleX ?? 1) / 2,
    value7 = (arg2.scaleY ?? 1) / 2,
    value8 = (arg2.scaleZ ?? 1) / 2,
    list = [];
  for (const item of [-1, 1]) for (const item2 of [-1, 1]) for (const item3 of [-1, 1]) {
    const value9 = item3 * value6,
      value10 = item * value8;
    list.push([value + value9 * value4 + value10 * value5, arg2.y + item2 * value7, value2 - value9 * value5 + value10 * value4]);
  }
  return list;
}

function fn_nS2(arg, arg2, arg3) {
  const value = [...(arg2.props ?? [])].map(prop => ({
    prop,
    at: fn_Vo(arg3, [toScenePoint(arg2, prop.x, prop.z)[0], prop.y, toScenePoint(arg2, prop.x, prop.z)[1]])
  })).filter(item => item.at !== null).sort((value2, value3) => value3.at.depth - value2.at.depth);
  for (const {
    prop,
    at
  } of value) {
    const value2 = fn_na(const_bo2[fn_Ro(arg2, prop.id)]) ?? [217, 160, 102],
      fn = arg4 => `rgb(${value2.map(item => Math.round(Math.max(0, Math.min(255, item * arg4)))).join(',')})`;
    if (prop.kind === 'sphere') {
      const value6 = Math.max(2, (prop.scaleX ?? 1) / 2 * arg3.focal / at.depth),
        radialGradient = arg.createRadialGradient(at.x - value6 * 0.35, at.y - value6 * 0.4, value6 * 0.1, at.x, at.y, value6);
      radialGradient.addColorStop(0, fn(1.12));
      radialGradient.addColorStop(1, fn(0.72));
      arg.fillStyle = radialGradient;
      arg.beginPath();
      arg.arc(at.x, at.y, value6, 0, Math.PI * 2);
      arg.fill();
      continue;
    }
    const value3 = fn_tS(arg2, prop).map(item => fn_Vo(arg3, item));
    if (value3.some(item => item === null)) continue;
    const value4 = ((prop.rotateY ?? 0) + arg2.scene.rotateY) * Math.PI / 180,
      value5 = const_eS2.map(face => {
        const depth = face.corners.reduce((total, item) => total + value3[item].depth, 0) / 4,
          list = [face.normal[0] * Math.cos(value4) + face.normal[2] * Math.sin(value4), face.normal[1], -face.normal[0] * Math.sin(value4) + face.normal[2] * Math.cos(value4)],
          value6 = Math.max(0, list[0] * -0.39 + list[1] * 0.78 + list[2] * 0.52);
        return {
          face,
          depth,
          tone: 0.62 + value6 * 0.5
        };
      }).sort((value6, value7) => value7.depth - value6.depth);
    for (const {
      face,
      tone
    } of value5) {
      arg.beginPath();
      face.corners.forEach((corner, index) => {
        const value6 = value3[corner];
        if (index === 0) {
          arg.moveTo(value6.x, value6.y);
        } else {
          arg.lineTo(value6.x, value6.y);
        }
      });
      arg.closePath();
      arg.fillStyle = fn(tone);
      arg.fill();
    }
  }
}

function fn_iS2(arg, arg2, arg3) {
  for (const camera of arg2.cameras) {
    const value = fn_Vo(arg3, [camera.x, camera.y, camera.z]);
    if (value === null) continue;
    const value2 = Math.max(5, 0.16 * arg3.focal / value.depth);
    arg.fillStyle = '#4d9de0';
    arg.fillRect(value.x - value2, value.y - value2 * 0.7, value2 * 2, value2 * 1.4);
  }
}

function fn_sS(arg, arg2, arg3, arg4) {
  arg.save();
  arg.font = '600 11px system-ui, -apple-system, "Segoe UI", sans-serif';
  arg.textAlign = 'center';
  arg.textBaseline = 'middle';
  arg2.actors.forEach((actor, index) => {
    const name = arg3.actors[index]?.name ?? '';
    if (name === '') return;
    const value = fn_mo(arg2, actor),
      value2 = value.rotation * Math.PI / 180,
      head = fn_Se(actor.rig).head,
      value3 = fn_Vo(arg4, [(head[0] * Math.cos(value2) + head[2] * Math.sin(value2)) * value.scale + value.offset[0], (head[1] + 0.24) * value.scale + value.offset[1], (-head[0] * Math.sin(value2) + head[2] * Math.cos(value2)) * value.scale + value.offset[2]]);
    if (value3 === null) return;
    const value4 = arg.measureText(name).width + 14,
      count = 18;
    arg.fillStyle = 'rgba(17, 20, 28, 0.72)';
    arg.beginPath();
    arg.roundRect(value3.x - value4 / 2, value3.y - count / 2, value4, count, count / 2);
    arg.fill();
    arg.fillStyle = '#f4f6fb';
    arg.fillText(name, value3.x, value3.y);
  });
  arg.restore();
}

function fn_rS(arg, arg2, arg3, strokeStyle) {
  arg.save();
  arg.strokeStyle = strokeStyle;
  arg.globalAlpha = 0.8;
  arg.lineWidth = 1.5;
  arg.beginPath();
  let value = false;
  for (let count = 0; count <= 64; count += 1) {
    const value2 = count / 64 * Math.PI * 2,
      value3 = fn_Vo(arg2, [arg3.center[0] + Math.cos(value2) * arg3.radius, arg3.center[1], arg3.center[2] + Math.sin(value2) * arg3.radius]);
    if (value3 === null) {
      value = false;
      continue;
    }
    if (value) {
      arg.lineTo(value3.x, value3.y);
    } else {
      arg.moveTo(value3.x, value3.y);
      value = true;
    }
  }
  arg.stroke();
  arg.restore();
}
