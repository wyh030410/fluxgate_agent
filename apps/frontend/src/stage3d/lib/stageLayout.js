import { const_Ut, fn_Se } from "@/quick/asset-picker/lib/stage3dPoses.js";
import { fn_uo, sceneScale } from "@/quick/asset-picker/lib/stage3dDocument.js";
import { fn_mo } from "@/quick/asset-picker/lib/stage3dDraft.js";

function fn_Sa(arg, arg2, arg3, arg4) {
  const value = arg3 * Math.PI / 180,
    value2 = Math.cos(value),
    value3 = Math.sin(value);
  return [(arg[0] * value2 + arg[2] * value3) * arg2 + arg4[0], arg[1] * arg2 + arg4[1], (-arg[0] * value3 + arg[2] * value2) * arg2 + arg4[2]];
}

export function fn_Zv(arg, arg2) {
  const list = [];
  for (const actor of arg.actors) {
    const value = fn_mo(arg, actor),
      value2 = fn_Se(actor.rig),
      joints = {};
    let count = 0,
      count2 = 0;
    for (const item of Object.keys(value2)) {
      const value3 = fn_Sa(value2[item], value.scale, value.rotation, value.offset);
      joints[item] = value3;
      const value4 = arg2(value3);
      if (value4 !== null) {
        count += value4[2];
        count2 += 1;
      }
    }
    const spheres = fn_uo(actor.rig, value2).map(item => {
        const value3 = fn_Sa([item.x, item.y, item.z], value.scale, value.rotation, value.offset);
        return {
          x: value3[0],
          y: value3[1],
          z: value3[2],
          r: item.r * value.scale
        };
      }),
      headTop = fn_Sa([value2.head[0], value2.head[1] + 0.14, value2.head[2]], value.scale, value.rotation, value.offset);
    list.push({
      actor,
      spheres,
      joints,
      depth: count2 > 0 ? count / count2 : 1 / 0,
      headTop
    });
  }
  return list.sort((value, value2) => value2.depth - value.depth);
}

export function fn_Jv(arg, arg2, arg3, arg4, arg5, arg6) {
  const list = [];
  for (const item of arg) {
    const value15 = arg5([item.x, item.y, item.z]);
    if (value15 !== null) {
      list.push({
        cx: value15[0],
        cy: value15[1],
        r: Math.max(0.8, item.r * arg6 / value15[2])
      });
    }
  }
  if (list.length === 0) return null;
  const value = Math.max(0.9, arg2 * 0.0035);
  let value2 = 1 / 0,
    value3 = 1 / 0,
    value4 = -1 / 0,
    value5 = -1 / 0;
  for (const item of list) {
    value2 = Math.min(value2, item.cx - item.r);
    value3 = Math.min(value3, item.cy - item.r);
    value4 = Math.max(value4, item.cx + item.r);
    value5 = Math.max(value5, item.cy + item.r);
  }
  const value6 = value * 2 + arg4 * 2,
    value7 = Math.max(0, Math.floor((value2 - value6) / arg4)),
    value8 = Math.max(0, Math.floor((value3 - value6) / arg4)),
    value9 = Math.min(arg3 - 1, Math.ceil((value4 + value6) / arg4)),
    value10 = Math.min(arg3 - 1, Math.ceil((value5 + value6) / arg4));
  if (value9 < value7 || value10 < value8) return null;
  const width = value9 - value7 + 1,
    height = value10 - value8 + 1,
    element = document.createElement('canvas');
  element.width = width;
  element.height = height;
  const context = element.getContext('2d');
  if (context === null) return null;
  const float32Array4 = new Float32Array(width * height),
    fn = (arg7, arg8) => Math.min(arg7, arg8) - Math.max(0, value - Math.abs(arg7 - arg8)) ** 2 / (4 * value);
  for (let count2 = 0; count2 < height; count2 += 1) {
    const value15 = (value8 + count2 + 0.5) * arg4;
    for (let count3 = 0; count3 < width; count3 += 1) {
      const value16 = (value7 + count3 + 0.5) * arg4;
      let count4 = 1000000000;
      for (const item of list) {
        const value17 = value16 - item.cx,
          value18 = value15 - item.cy;
        if (Math.abs(value17) > count4 + item.r + value && Math.abs(value18) > count4 + item.r + value) continue;
        const value19 = Math.hypot(value17, value18) - item.r;
        count4 = count4 === 1000000000 ? value19 : fn(count4, value19);
      }
      float32Array4[count2 * width + count3] = count4;
    }
  }
  const value11 = arg4 * 1.1,
    imageData = context.createImageData(width, height),
    value12 = -0.42,
    value13 = -0.5,
    count = 0.76,
    value14 = arg2 * 0.1,
    fn2 = (arg7, arg8) => {
      const value15 = arg7 < 0 ? 0 : arg7 >= width ? width - 1 : arg7,
        value16 = arg8 < 0 ? 0 : arg8 >= height ? height - 1 : arg8;
      return float32Array4[value16 * width + value15] ?? 0;
    };
  for (let count2 = 0; count2 < height; count2 += 1) for (let count3 = 0; count3 < width; count3 += 1) {
    const value15 = count2 * width + count3,
      value16 = float32Array4[value15] ?? 0,
      value17 = Math.max(0, Math.min(1, 0.5 - value16 / value11));
    if (value17 <= 0) continue;
    const value18 = (fn2(count3 + 1, count2) - fn2(count3 - 1, count2)) * 0.5 / arg4,
      value19 = (fn2(count3, count2 + 1) - fn2(count3, count2 - 1)) * 0.5 / arg4,
      value20 = Math.max(0, Math.min(1, 1 + value16 / value14)),
      value21 = Math.max(-1, Math.min(1, value18 * value20)),
      value22 = Math.max(-1, Math.min(1, value19 * value20)),
      value23 = Math.sqrt(Math.max(0.05, 1 - value21 * value21 - value22 * value22)),
      value24 = 0.94 + 0.14 * (value21 * value12 + value22 * value13 + value23 * count);
    imageData.data[value15 * 4] = Math.round(217 * value24);
    imageData.data[value15 * 4 + 1] = Math.round(180 * value24);
    imageData.data[value15 * 4 + 2] = Math.round(131 * value24);
    imageData.data[value15 * 4 + 3] = Math.round(value17 * 255);
  }
  return context.putImageData(imageData, 0, 0), element.dataset.originX = String(value7 * arg4), element.dataset.originY = String(value8 * arg4), element;
}

export function fn_Qv(arg, arg2, arg3, arg4) {
  const sky = arg4.scene.sky,
    ground = arg4.scene.ground ?? '#12141c',
    value = arg2 / 2 / Math.tan(arg3.fov * Math.PI / 180 / 2),
    value2 = arg2 / 2 - value * Math.tan(arg3.pitch * Math.PI / 180),
    value3 = Math.max(-arg2, Math.min(arg2 * 2, value2)),
    linearGradient = arg.createLinearGradient(0, Math.min(0, value3), 0, Math.max(1, value3));
  linearGradient.addColorStop(0, sky);
  linearGradient.addColorStop(1, fn_Ka(sky, ground, 0.55));
  arg.fillStyle = linearGradient;
  arg.fillRect(0, Math.min(0, value3), arg2, Math.max(1, value3 - Math.min(0, value3)));
  const linearGradient2 = arg.createLinearGradient(0, Math.max(0, value3), 0, arg2);
  linearGradient2.addColorStop(0, fn_Ka(sky, ground, 0.45));
  linearGradient2.addColorStop(0.25, ground);
  linearGradient2.addColorStop(1, fn_Ka(ground, '#000000', 0.35));
  arg.fillStyle = linearGradient2;
  arg.fillRect(0, Math.max(0, value3), arg2, arg2 - Math.max(0, value3));
}

function fn_Ka(arg, arg2, arg3) {
  const fn = arg4 => {
      const value4 = arg4.trim(),
        value5 = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(value4);
      if (value5 !== null) return [parseInt(value5[1] + value5[1], 16), parseInt(value5[2] + value5[2], 16), parseInt(value5[3] + value5[3], 16)];
      const value6 = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(value4);
      return value6 !== null ? [parseInt(value6[1], 16), parseInt(value6[2], 16), parseInt(value6[3], 16)] : null;
    },
    value = fn(arg),
    value2 = fn(arg2);
  if (value === null || value2 === null) return arg;
  const value3 = Math.max(0, Math.min(1, arg3)),
    fn2 = arg4 => Math.round(value[arg4] + (value2[arg4] - value[arg4]) * value3).toString(16).padStart(2, '0');
  return `#${fn2(0)}${fn2(1)}${fn2(2)}`;
}

export function fn_jv2(arg, arg2, arg3, arg4) {
  const value = sceneScale(arg4.scene),
    [value2, value3, value4] = arg4.scene.translate,
    value5 = arg4.scene.rotateY * Math.PI / 180,
    count = 0.5,
    count2 = 12,
    fn = (arg5, arg6) => [(arg5 * Math.cos(value5) + arg6 * Math.sin(value5)) * value + value2, value3 + const_Ut, (-arg5 * Math.sin(value5) + arg6 * Math.cos(value5)) * value + value4];
  arg.save();
  arg.lineWidth = Math.max(1, arg2 / 900);
  for (let value6 = -count2; value6 <= count2; value6 += 1) {
    const value7 = value6 * count,
      value8 = fn(value7, -count2 * count),
      value9 = fn(value7, count2 * count);
    fn_Pu(arg, arg3, value8, value9, arg2, value6 === 0);
    const value10 = fn(-count2 * count, value7),
      value11 = fn(count2 * count, value7);
    fn_Pu(arg, arg3, value10, value11, arg2, value6 === 0);
  }
  arg.restore();
}

function fn_Pu(arg, arg2, arg3, arg4, arg5, arg6) {
  const value = arg2(arg3),
    value2 = arg2(arg4);
  if (value === null || value2 === null) return;
  const value3 = Math.min(value[2], value2[2]),
    value4 = arg6 ? 0.3 : Math.max(0, Math.min(0.22, 0.28 - value3 / 40));
  if (!(value4 <= 0.01)) {
    arg.strokeStyle = `rgba(150,170,210,${value4.toFixed(3)})`;
    arg.beginPath();
    arg.moveTo(value[0], value[1]);
    arg.lineTo(value2[0], value2[1]);
    arg.stroke();
  }
}

export function fn_eM(arg, arg2, arg3, arg4) {
  const value = arg3.cameras.find(camera => camera.id === arg3.cameraId) ?? arg3.cameras[0];
  if (value === undefined) return;
  const value2 = value.fov * Math.PI / 180 / 2,
    value3 = value.targetX - value.x,
    value4 = value.targetY - value.y,
    value5 = value.targetZ - value.z,
    value6 = Math.hypot(value3, value4, value5) || 1,
    list = [value3 / value6, value4 / value6, value5 / value6],
    list2 = [list[2], 0, -list[0]],
    value7 = Math.hypot(list2[0], list2[1], list2[2]) || 1;
  list2[0] /= value7;
  list2[2] /= value7;
  const list3 = [list2[1] * list[2] - list2[2] * list[1], list2[2] * list[0] - list2[0] * list[2], list2[0] * list[1] - list2[1] * list[0]],
    value8 = Math.max(2.4, value6 * 1.5),
    value9 = Math.tan(value2) * value8,
    value10 = value9 * 1.35,
    list4 = [value.x + list[0] * value8, value.y + list[1] * value8, value.z + list[2] * value8],
    list5 = [[list4[0] - list2[0] * value10 + list3[0] * value9, list4[1] - list2[1] * value10 + list3[1] * value9, list4[2] - list2[2] * value10 + list3[2] * value9], [list4[0] + list2[0] * value10 + list3[0] * value9, list4[1] + list2[1] * value10 + list3[1] * value9, list4[2] + list2[2] * value10 + list3[2] * value9], [list4[0] + list2[0] * value10 - list3[0] * value9, list4[1] + list2[1] * value10 - list3[1] * value9, list4[2] + list2[2] * value10 - list3[2] * value9], [list4[0] - list2[0] * value10 - list3[0] * value9, list4[1] - list2[1] * value10 - list3[1] * value9, list4[2] - list2[2] * value10 - list3[2] * value9]],
    value11 = arg4([value.x, value.y, value.z]);
  if (arg.save(), arg.strokeStyle = 'rgba(255,255,255,0.30)', arg.lineWidth = Math.max(1, arg2 / 1100), value11 !== null) for (const item of list5) {
    const value13 = arg4(item);
    if (value13 !== null) {
      arg.beginPath();
      arg.moveTo(value11[0], value11[1]);
      arg.lineTo(value13[0], value13[1]);
      arg.stroke();
    }
  }
  const value12 = list5.map(arg4);
  if (value12.every(item => item !== null)) {
    arg.strokeStyle = 'rgba(255,255,255,0.45)';
    arg.beginPath();
    value12.forEach((item, index) => {
      const [value13, value14] = item;
      if (index === 0) {
        arg.moveTo(value13, value14);
      } else {
        arg.lineTo(value13, value14);
      }
    });
    arg.closePath();
    arg.stroke();
  }
  arg.restore();
}

export function fn_tM2(arg, arg2, arg3, arg4, arg5) {
  const value = arg4(arg5);
  if (value === null) return;
  const value2 = Math.max(10, Math.round(arg2 / 34));
  arg.save();
  arg.font = `500 ${value2}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  arg.textAlign = 'center';
  arg.textBaseline = 'bottom';
  const width = arg.measureText(arg3).width,
    value3 = value2 * 0.45,
    value4 = value2 * 0.25,
    value5 = Math.max(2, Math.min(arg2 - 2, value[0])),
    value6 = Math.max(value2 + 2, value[1]);
  arg.fillStyle = 'rgba(8,10,14,0.62)';
  const value7 = value5 - width / 2 - value3,
    value8 = value6 - value2 - value4 * 2,
    value9 = width + value3 * 2,
    value10 = value2 + value4 * 2,
    value11 = Math.min(value10 / 2, 6);
  arg.beginPath();
  arg.roundRect(value7, value8, value9, value10, value11);
  arg.fill();
  arg.fillStyle = '#e8ecf4';
  arg.fillText(arg3, value5, value6 - value4);
  arg.restore();
}

export function fn_nM(arg, arg2, arg3, arg4, arg5) {
  const value = arg2(arg3);
  if (value === null) return;
  const value2 = arg2([arg3[0], arg3[1], arg3[2] + arg4]);
  if (value2 === null) return;
  const value3 = Math.max(2, Math.abs(value2[0] - value[0]) * 0.85),
    radialGradient = arg.createRadialGradient(value[0], value[1], 0, value[0], value[1], value3);
  radialGradient.addColorStop(0, 'rgba(0,0,0,0.42)');
  radialGradient.addColorStop(0.55, 'rgba(0,0,0,0.20)');
  radialGradient.addColorStop(1, 'rgba(0,0,0,0)');
  arg.save();
  arg.fillStyle = radialGradient;
  arg.translate(value[0], value[1]);
  arg.scale(1, 0.32);
  arg.beginPath();
  arg.arc(0, 0, value3, 0, Math.PI * 2);
  arg.fill();
  arg.restore();
}
