import { fn_G, fn_oo, fn_staticAssetLibrary, fn_xe } from "@/quick/asset-picker/lib/staticAssetsApi.js";
import { const_bt, const_su, fn_Es, fn_au, fn_bo, fn_iu, fn_nu } from "@/pages/quick-session/lib/ecomAssets.js";

async function fn_lu(arg, arg2) {
  const list = [];
  try {
    for (const item of arg2) {
      list.push(await fn_iu(item));
    }
    const value = Math.min(arg.length, 3),
      value2 = Math.ceil(arg.length / value),
      count = 480,
      count2 = 540,
      element = document.createElement('canvas');
    element.width = value * count;
    element.height = value2 * count2;
    const context = element.getContext('2d');
    if (!context) throw new Error('浏览器无法生成参考拼图');
    context.fillStyle = '#f1f1f3';
    context.fillRect(0, 0, element.width, element.height);
    for (let count3 = 0; count3 < arg.length; count3++) {
      const {
          image
        } = list[count3],
        value3 = count3 % value * count,
        value4 = Math.floor(count3 / value) * count2,
        value5 = count - 24,
        value6 = count2 - 64,
        value7 = Math.min(value5 / image.naturalWidth, value6 / image.naturalHeight);
      context.drawImage(image, value3 + 12 + (value5 - value7 * image.naturalWidth) / 2, value4 + 50 + (value6 - value7 * image.naturalHeight) / 2, value7 * image.naturalWidth, value7 * image.naturalHeight);
      context.fillStyle = '#202027';
      context.font = 'bold 18px sans-serif';
      context.fillText(`\u56FE${count3 + 1} ${arg[count3].label}`, value3 + 14, value4 + 32, count - 28);
    }
    const dataURL = element.toDataURL('image/jpeg', 0.86);
    if (!/^data:image\/jpeg;base64,/.test(dataURL)) throw new Error('浏览器无法导出参考拼图');
    if (Math.floor((dataURL.length - dataURL.indexOf(',') - 1) * 3 / 4) > const_bt) throw new Error('参考拼图超过单张 10 MiB 限制，请减少参考素材');
    return dataURL;
  } finally {
    for (const item of list) {
      item.release();
    }
  }
}

const weakMap = new WeakMap();

function fn_ru(arg) {
  let value = weakMap.get(arg);
  return value || (value = fn_au(arg), weakMap.set(arg, value)), value;
}

export async function fn_uu(arg, arg2, arg3) {
  if (arg.costumes.length > 4) throw new Error('服装参考最多选择 4 张');
  if (!arg.portrait || arg.costumes.length === 0) throw new Error('商品试穿需要人物和至少一张服装参考图');
  const value = fn_bo(arg);
  if (value.length === 0) throw new Error('请先选择至少一张人物、服装或姿势参考图');
  if (!Number.isInteger(arg2) || arg2 < 1) throw new Error('当前模型不支持参考图编辑，请切换模型');
  const list = [];
  let size = 0;
  for (const {
    reference
  } of value) {
    let value3 = arg3?.get(reference.imageUrl);
    if (!value3) {
      value3 = fn_nu(reference);
      if (arg3) {
        arg3.set(reference.imageUrl, value3);
        value3.catch(() => arg3.delete(reference.imageUrl));
      }
    }
    const value4 = await value3;
    if (size += value4.size, size > const_su) throw new Error('参考图总大小超过 16 MiB，请减少或压缩素材');
    list.push(value4);
  }
  if (value.length > arg2) {
    const image = await fn_lu(value, list);
    return {
      prompt: fn_Es(arg, true),
      image,
      images: [],
      sheet: image,
      referenceCount: value.length
    };
  }
  const value2 = await Promise.all(list.map(fn_ru));
  return {
    prompt: fn_Es(arg),
    image: value2[0],
    images: value2.slice(1),
    sheet: null,
    referenceCount: value.length
  };
}

export const const_cu = ['纯色棚拍', '都市街头', '街角咖啡', '自然草坪', '度假海滩', '温馨居家', '艺术展馆', 'AI推荐'];

const const_ko = 2;

export const const_Be = 4;

export const max2 = 4;

export const max3 = 8;

export const maxImages = 12;

const const_du = ['3:4', '1:1', '9:16'];

function fn_fu() {
  return {
    v: const_ko,
    mode: 'try-on',
    portraits: [],
    costumes: [],
    poses: [],
    useDepth: false,
    scene: '纯色棚拍',
    extraPrompt: '',
    size: '3:4',
    resolution: null,
    quality: null
  };
}

const fn_yt = arg => arg !== null && typeof arg == 'object' && !Array.isArray(arg);

const fn_Le = arg => typeof arg == 'string' ? arg : '';

function fn_pu(arg) {
  if (!fn_yt(arg) || !fn_oo(arg.ref) || !fn_xe(arg.kind)) return null;
  const depth = fn_yt(arg.depth) ? {
      ...(typeof arg.depth.sha256 == 'string' && /^[a-f0-9]{64}$/.test(arg.depth.sha256) ? {
        sha256: arg.depth.sha256
      } : {}),
      ...(typeof arg.depth.file == 'string' && /^\/?(static|api)\//.test(arg.depth.file) ? {
        file: arg.depth.file
      } : {})
    } : null,
    value = fn_Le(arg.file);
  return {
    ref: arg.ref.source === 'library' ? {
      source: 'library',
      library: arg.ref.library,
      item_id: arg.ref.item_id,
      sha256: arg.ref.sha256
    } : {
      source: 'mine',
      id: arg.ref.id
    },
    kind: arg.kind,
    title: fn_Le(arg.title).slice(0, 80),
    thumb: fn_staticAssetLibrary(arg.thumb),
    file: /^\/?static\//.test(value) && !value.includes('..') ? value : '',
    ...(fn_Le(arg.source_name) ? {
      source_name: fn_Le(arg.source_name)
    } : {}),
    ...(fn_Le(arg.license) ? {
      license: fn_Le(arg.license)
    } : {}),
    ...(fn_Le(arg.attribution) ? {
      attribution: fn_Le(arg.attribution)
    } : {}),
    ...(depth && (depth.sha256 || depth.file) ? {
      depth
    } : {})
  };
}

function fn_nt(arg, arg2, arg3 = true) {
  if (!Array.isArray(arg)) return [];
  const list = [],
    set2 = new Set();
  for (const item of arg) {
    const value = fn_pu(item);
    if (!value) continue;
    const value2 = fn_G(value.ref);
    if (!(arg3 && set2.has(value2)) && (set2.add(value2), list.push(value), list.length >= arg2)) break;
  }
  return list;
}

export function fn_mu(arg) {
  const value = fn_fu();
  if (!fn_yt(arg)) return value;
  const portraits = Array.isArray(arg.portraits) ? fn_nt(arg.portraits, max2) : fn_nt(arg.portrait ? [arg.portrait] : [], max2),
    poses = Array.isArray(arg.poses) ? fn_nt(arg.poses, max3) : fn_nt(arg.pose ? [arg.pose] : [], max3);
  return {
    v: const_ko,
    mode: 'try-on',
    portraits,
    costumes: fn_nt(arg.costumes, const_Be, false),
    poses,
    useDepth: arg.useDepth === true && poses.some(pos => !!pos.depth),
    scene: typeof arg.scene == 'string' ? arg.scene.slice(0, 200) : value.scene,
    extraPrompt: fn_Le(arg.extraPrompt).slice(0, 2000),
    size: fn_Le(arg.size) || value.size,
    resolution: typeof arg.resolution == 'string' && arg.resolution ? arg.resolution : null,
    quality: typeof arg.quality == 'string' && arg.quality ? arg.quality : null
  };
}

function fn_Dt(id, role, asset, arg = false) {
  let value = asset.ref,
    file = asset.file,
    depth = false;
  return arg && asset.depth && (asset.ref.source === 'library' && asset.depth.sha256 ? (value = {
    ...asset.ref,
    sha256: asset.depth.sha256
  }, depth = true) : asset.depth.file && (file = asset.depth.file, depth = true)), {
    id,
    role,
    asset,
    ref: value,
    file,
    depth
  };
}

export function fn_Yt2(arg) {
  return [...arg.portraits.slice(0, max2).map((item, index) => fn_Dt(`portrait-${index + 1}`, 'portrait', item)), ...arg.costumes.slice(0, const_Be).map((item, index) => fn_Dt(`costume-${index + 1}`, 'costume', item)), ...arg.poses.slice(0, max3).map((item, index) => fn_Dt(`pose-${index + 1}`, 'pose', item, arg.useDepth))];
}

export function fn_vu(arg) {
  return arg.portraits.length === 0 ? 'portrait' : arg.costumes.length === 0 ? 'costume' : null;
}

export function fn_hu(arg) {
  return Math.max(1, arg.portraits.length) * Math.max(1, arg.poses.length);
}

export function fn_gu(arg) {
  const value = arg.poses.length > 0 ? arg.poses.slice(0, max3).map((asset, index) => ({
      slot: `pose-${index + 1}`,
      asset
    })) : [null],
    list = [];
  return arg.portraits.slice(0, max2).forEach((portrait, index) => {
    for (const item of value) {
      list.push({
        index: list.length + 1,
        portraitSlot: `portrait-${index + 1}`,
        poseSlot: item?.slot ?? null,
        portrait,
        pose: item?.asset ?? null
      });
    }
  }), list;
}

export function fn_Et(arg, arg2) {
  return fn_Yt2(arg).filter(item => item.id === arg2.portraitSlot || item.role === 'costume' || arg2.poseSlot !== null && item.id === arg2.poseSlot);
}

export function fn_bu(arg) {
  return 1 + Math.min(arg.costumes.length, const_Be) + (arg.poses.length > 0 ? 1 : 0);
}

export function fn_ku(arg) {
  const value = fn_yt(arg) ? arg : {};
  return value.max_refs_declared === false ? 1 : typeof value.max_refs == 'number' && Number.isInteger(value.max_refs) && value.max_refs >= 0 ? value.max_refs : 1;
}

export function fn_yo(arg) {
  const value = arg ?? [],
    value2 = const_du.filter(item => value.length === 0 || value.includes(item));
  return value2.length > 0 ? [...value2] : [...value];
}

export function fn_yu(arg, arg2) {
  const value = fn_yo(arg2);
  return value.includes(arg) ? arg : value[0] ?? arg;
}

export function fn__o(arg) {
  const set2 = new Set(),
    list = [];
  for (const item of arg) {
    if (item.ref.source !== 'library') continue;
    const value = fn_G(item.ref);
    if (!set2.has(value)) {
      set2.add(value);
      list.push(item.ref);
    }
  }
  return list;
}
