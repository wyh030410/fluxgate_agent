import { inject } from "vue";

export const const_cl = Symbol('director-workspace');

export function useDirectorCtx() {
  const value = inject(const_cl, null);
  if (!value) throw new Error('useDirectorCtx() must be used inside the director workspace page');
  return value;
}

export function fn_Yu2(arg, arg2 = 0) {
  const value = Number(arg.selected_take?.duration);
  if (arg.selected_take?.status === 'completed' && Number.isFinite(value) && value > 0) return value;
  const value2 = Number(arg.duration);
  return Number.isFinite(value2) && value2 > 0 ? value2 : arg2;
}

export function fn_Uu2(arg, arg2 = 0) {
  return arg.reduce((total, item) => total + fn_Yu2(item, arg2), 0);
}

export function fn_kr2(arg) {
  const value = Math.round(arg * 10) / 10;
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export const const_Xu = ['input', 'first', 'last', 'reference'];

const const_Vk = 0.5;

const const_Lk2 = 240;

const const_Hk2 = 64;

const const_Gk2 = 0.5;

const const_Yk2 = 0.25;

function fn_Uk(arg, arg2) {
  return arg.y !== arg2.y ? arg.y - arg2.y : arg.x !== arg2.x ? arg.x - arg2.x : arg.id < arg2.id ? -1 : arg.id > arg2.id ? 1 : 0;
}

function fn_Xk(arg, arg2) {
  return arg.x !== arg2.x ? arg.x - arg2.x : arg.y !== arg2.y ? arg.y - arg2.y : arg.id < arg2.id ? -1 : arg.id > arg2.id ? 1 : 0;
}

function fn_Wk(arg, arg2) {
  const value = Math.max(arg.x, arg2.x);
  return Math.min(arg.x + arg.width, arg2.x + arg2.width) - value;
}

function fn_Ra2(arg, arg2) {
  return arg.y >= arg2.y && arg.y + arg.height <= arg2.y + arg2.height;
}

function fn_qk(arg, arg2) {
  const value = Math.abs(arg.y - arg2.y),
    value2 = Math.min(arg.height, arg2.height),
    value3 = Math.min(arg.width, arg2.width),
    value4 = fn_Wk(arg, arg2),
    value5 = Math.min(Math.max(const_Vk * value2, const_Hk2), const_Lk2);
  if (value4 > 0) {
    const value6 = fn_Ra2(arg, arg2) ? arg : fn_Ra2(arg2, arg) ? arg2 : undefined;
    if (value6 !== undefined) {
      const value7 = value6 === arg ? arg2 : arg;
      if (Math.abs(value6.y - value7.y) < value5) return true;
    }
  }
  return value4 >= const_Gk2 * value3 && value >= const_Yk2 * value2 ? false : value < value5;
}

function fn_Kk(arg) {
  const list = [];
  for (const item of [...arg].sort(fn_Uk)) {
    const value = list.find(item2 => item2.every(item3 => fn_qk(item, item3)));
    if (value === undefined) {
      list.push([item]);
    } else {
      value.push(item);
    }
  }
  return list.flatMap(item => [...item].sort(fn_Xk));
}

function fn_Zk(arg, arg2) {
  return arg.y + arg.height <= arg2.y;
}

function fn_jk(arg) {
  const length = arg.length,
    value = arg.map(() => []),
    value2 = new Array(length).fill(0);
  for (let count = 0; count < length; count += 1) for (let count2 = 0; count2 < length; count2 += 1) {
    if (count !== count2 && fn_Zk(arg[count], arg[count2])) {
      value[count].push(count2);
      value2[count2] += 1;
    }
  }
  const value3 = new Array(length).fill(false),
    list = [];
  for (let count = 0; count < length; count += 1) {
    let value4 = -1;
    for (let count2 = 0; count2 < length; count2 += 1) if (!value3[count2] && value2[count2] === 0) {
      value4 = count2;
      break;
    }
    if (value4 === -1) {
      for (let count2 = 0; count2 < length; count2 += 1) if (!value3[count2]) {
        value4 = count2;
        break;
      }
    }
    value3[value4] = true;
    list.push(arg[value4]);
    for (const item of value[value4]) {
      value2[item] -= 1;
    }
  }
  return list;
}

export function fn_es2(arg) {
  return fn_jk(fn_Kk(arg));
}

export const fluxgateAgentDirectorShotDefaultsKey = 'fluxgate-agent:director-shot-defaults';

const fluxgateAgentDirectorProjectDefaultsKey = 'fluxgate-agent:director-project-defaults:';

const const_e22 = [3, 4, 5, 6, 8, 10];

const const_qu = ['16:9', '9:16', '1:1', '4:3'];

const const_t2 = ['480p', '720p', '1080p'];

const const_n2 = [1, 2, 3, 4];

const const_Ku = ['shotType', 'movement', 'lighting', 'style', 'composition'];

export function fn_Ni() {
  try {
    if (typeof globalThis < 'u' && 'localStorage' in globalThis && globalThis.localStorage) return globalThis.localStorage;
  } catch {}
  return null;
}

export function fn_At2(arg) {
  let value = arg;
  if (typeof value == 'string') try {
    value = JSON.parse(value);
  } catch {
    return {};
  }
  if (!value || typeof value != 'object' || Array.isArray(value)) return {};
  const value2 = {};
  if ((value.mode === 't2v' || value.mode === 'i2v') && (value2.mode = value.mode), typeof value.duration == 'number' && const_e22.includes(value.duration) && (value2.duration = value.duration), typeof value.ratio == 'string' && const_qu.includes(value.ratio) && (value2.ratio = value.ratio), typeof value.resolution == 'string' && const_t2.includes(value.resolution) && (value2.resolution = value.resolution), value.config_id === null ? value2.config_id = null : typeof value.config_id == 'number' && Number.isFinite(value.config_id) && value.config_id > 0 && (value2.config_id = value.config_id), value.model === null ? value2.model = null : typeof value.model == 'string' && (value2.model = value.model || null), value.params && typeof value.params == 'object' && !Array.isArray(value.params)) {
    const params = {};
    let value3 = false;
    for (const item of const_Ku) {
      if (typeof value.params[item] == 'string') {
        params[item] = value.params[item];
        value3 = true;
      }
    }
    if (value3) {
      value2.params = params;
    }
  }
  return (value.generate_audio === 0 || value.generate_audio === 1 || typeof value.generate_audio == 'boolean') && (value2.generate_audio = value.generate_audio ? 1 : 0), typeof value.generate_count == 'number' && const_n2.includes(value.generate_count) && (value2.generate_count = value.generate_count), (value.use_parent_last_frame === 0 || value.use_parent_last_frame === 1 || typeof value.use_parent_last_frame == 'boolean') && (value2.use_parent_last_frame = value.use_parent_last_frame ? 1 : 0), (value.video_prompt_style === 'simple' || value.video_prompt_style === 'refined') && (value2.video_prompt_style = value.video_prompt_style), typeof value._ts == 'number' && Number.isFinite(value._ts) && (value2._ts = value._ts), value2;
}

export function fn_so2(arg, arg2) {
  const value = fn_At2(arg),
    value2 = fn_At2(arg2),
    value3 = {
      ...value
    };
  return value2.mode !== undefined && (value3.mode = value2.mode), value2.duration !== undefined && (value3.duration = value2.duration), value2.ratio !== undefined && (value3.ratio = value2.ratio), value2.resolution !== undefined && (value3.resolution = value2.resolution), 'config_id' in value2 && value2.config_id !== undefined && (value3.config_id = value2.config_id), 'model' in value2 && value2.model !== undefined && (value3.model = value2.model), value2.generate_audio !== undefined && (value3.generate_audio = value2.generate_audio), value2.generate_count !== undefined && (value3.generate_count = value2.generate_count), value2.use_parent_last_frame !== undefined && (value3.use_parent_last_frame = value2.use_parent_last_frame), value2.video_prompt_style !== undefined && (value3.video_prompt_style = value2.video_prompt_style), value2._ts !== undefined && (value3._ts = value2._ts), value2.params !== undefined && (value3.params = {
    ...(value.params || {}),
    ...value2.params
  }), value3;
}

export function fn_Zu2(arg, arg2) {
  const value = fn_At2(arg),
    value2 = fn_At2(arg2),
    _ts = value._ts ?? 0;
  return (value2._ts ?? 0) >= _ts ? fn_so2(value, value2) : fn_so2(value2, value);
}

export function fn_ju(arg, model, arg2) {
  if (arg == null) return {
    config_id: null,
    model: null
  };
  const value = arg2.find(item => item.id === arg);
  if (!value) return {
    config_id: null,
    model: null
  };
  const value2 = Array.isArray(value.model) ? value.model : [];
  return model != null && model !== '' ? value2.length > 0 && !value2.includes(model) ? {
    config_id: null,
    model: null
  } : {
    config_id: value.id,
    model
  } : {
    config_id: value.id,
    model: value2[0] || null
  };
}

export function fn_Ba(arg = {}) {
  const value = fn_Zu2(arg.projectSettings?.shot_defaults, arg.projectLocalDefaults),
    value2 = fn_At2(arg.globalDefaults),
    value3 = fn_so2(value2, value),
    value4 = arg.projectAspectRatio && const_qu.includes(arg.projectAspectRatio) ? arg.projectAspectRatio : '16:9';
  let config_id = value3.config_id !== undefined ? value3.config_id : null,
    model = value3.model !== undefined ? value3.model ?? null : null;
  if (config_id === null && (model = null), arg.videoConfigs !== undefined) {
    const value5 = fn_ju(config_id, model, arg.videoConfigs);
    config_id = value5.config_id;
    model = value5.model;
  }
  const params = {};
  if (value3.params) for (const item of const_Ku) {
    const value5 = value3.params[item];
    if (value5) {
      params[item] = value5;
    }
  }
  const video_prompt_style = arg.projectSettings?.video_prompt_style,
    video_prompt_style2 = video_prompt_style === 'refined' || video_prompt_style === 'simple' ? video_prompt_style : value3.video_prompt_style ?? 'simple';
  return {
    mode: value3.mode ?? 't2v',
    duration: value3.duration ?? 5,
    ratio: value3.ratio ?? value4,
    resolution: value3.resolution ?? '720p',
    config_id,
    model,
    params,
    generate_audio: value3.generate_audio ?? 0,
    generate_count: value3.generate_count ?? 1,
    use_parent_last_frame: value3.use_parent_last_frame ?? 1,
    video_prompt_style: video_prompt_style2
  };
}

export function fn_o2(arg, arg2) {
  const value = arg2.parent_shot_id != null;
  return {
    pos_x: arg2.pos_x,
    pos_y: arg2.pos_y,
    mode: value ? 'i2v' : arg.mode,
    ...(value ? {
      parent_shot_id: arg2.parent_shot_id
    } : {}),
    use_parent_last_frame: value ? arg.use_parent_last_frame : 0,
    duration: arg.duration,
    ratio: arg.ratio,
    resolution: arg.resolution,
    generate_audio: arg.generate_audio,
    params: {
      ...arg.params
    },
    config_id: arg.config_id,
    model: arg.model
  };
}

export function fn_Ju2(arg) {
  return `${fluxgateAgentDirectorProjectDefaultsKey}${arg}`;
}

export function fn_Ki2(arg = fn_Ni()) {
  if (!arg) return {};
  try {
    const item = arg.getItem(fluxgateAgentDirectorShotDefaultsKey);
    return item ? fn_At2(item) : {};
  } catch {
    return {};
  }
}
