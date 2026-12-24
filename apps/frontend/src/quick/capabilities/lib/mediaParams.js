

const const__ = {
  aspect_ratios: ['16:9', '9:16', '1:1', '4:3', '3:4'],
  max_count: 4,
  max_refs: 4
};

const const_g = {
  durations: [3, 4, 5, 6, 8, 10],
  default_duration: 5,
  aspect_ratios: ['16:9', '9:16', '1:1', '4:3'],
  resolutions: ['480p', '720p', '1080p'],
  audio: true,
  max_refs: 4
};

function fn_l(arg) {
  return Array.isArray(arg) && arg.every(item => typeof item == 'string');
}

export function fn_h(arg) {
  const value = arg && typeof arg == 'object' ? arg : {},
    value2 = const__,
    aspect_ratios = fn_l(value.aspect_ratios) && value.aspect_ratios.length > 0 ? value.aspect_ratios : value2.aspect_ratios,
    resolutions = fn_l(value.resolutions) ? value.resolutions : [],
    qualities = fn_l(value.qualities) ? value.qualities : [],
    max_count = Number.isInteger(value.max_count) && value.max_count > 0 ? Math.min(value.max_count, 4) : value2.max_count;
  return {
    aspect_ratios,
    max_count,
    resolutions,
    default_resolution: resolutions.includes(value.default_resolution) ? value.default_resolution : resolutions[0] ?? null,
    qualities,
    default_quality: qualities.includes(value.default_quality) ? value.default_quality : qualities[0] ?? null,
    max_refs: Number.isInteger(value.max_refs) && value.max_refs >= 0 ? value.max_refs : value2.max_refs,
    ...(typeof value.max_refs_declared == 'boolean' ? {
      max_refs_declared: value.max_refs_declared
    } : {})
  };
}

export function fn_x(arg) {
  const value = arg && typeof arg == 'object' ? arg : {},
    value2 = const_g,
    durations = Array.isArray(value.durations) && value.durations.length > 0 && value.durations.every(duration => Number.isFinite(duration) && duration > 0) ? [...value.durations].sort((value3, value4) => value3 - value4) : value2.durations,
    aspect_ratios = fn_l(value.aspect_ratios) && value.aspect_ratios.length > 0 ? value.aspect_ratios : value2.aspect_ratios,
    resolutions = fn_l(value.resolutions) ? value.resolutions : value2.resolutions,
    default_duration = durations.includes(value.default_duration) ? value.default_duration : durations.includes(value2.default_duration) ? value2.default_duration : durations[0];
  return {
    durations,
    default_duration,
    aspect_ratios,
    resolutions,
    default_resolution: resolutions.includes(value.default_resolution) ? value.default_resolution : resolutions.includes('720p') ? '720p' : resolutions[0] ?? null,
    audio: value.audio === undefined ? value2.audio : value.audio === true,
    max_refs: Number.isInteger(value.max_refs) && value.max_refs > 0 ? value.max_refs : value2.max_refs,
    reference_images: value.reference_images === true,
    ...(value.last_frame === true ? {
      last_frame: true
    } : {})
  };
}

const fluxgateAgentQuickMediaParamsKey = 'fluxgate-agent:quick-media-params';

export function fn_y(arg) {
  if (!arg) return {};
  try {
    const item = arg.getItem(fluxgateAgentQuickMediaParamsKey);
    if (!item) return {};
    const value = JSON.parse(item);
    return !value || typeof value != 'object' || Array.isArray(value) ? {} : {
      image: value.image && typeof value.image == 'object' ? value.image : undefined,
      imageByModel: value.imageByModel && typeof value.imageByModel == 'object' ? value.imageByModel : undefined,
      video: value.video && typeof value.video == 'object' ? value.video : undefined
    };
  } catch {
    return {};
  }
}

export function fn_A(arg, arg2, arg3, arg4, arg5) {
  if (arg) try {
    const value = fn_y(arg);
    if (arg2 === 'image' && arg4) {
      const {
        resolution,
        quality,
        ...value2
      } = arg3;
      value.image = {
        ...value.image,
        ...value2
      };
      if (arg5) {
        if (resolution) {
          value.image.resolution = resolution;
        }
        if (quality) {
          value.image.quality = quality;
        }
        value.imageByModel = {
          ...value.imageByModel,
          [arg4]: {
            resolution,
            quality
          }
        };
      }
    } else {
      Object.assign(value, {
        [arg2]: arg3
      });
    }
    arg.setItem(fluxgateAgentQuickMediaParamsKey, JSON.stringify(value));
  } catch {}
}

function fn_u(arg, arg2, arg3) {
  return arg.length === 0 ? null : arg2 != null && arg.includes(arg2) ? arg2 : arg3 !== null && arg.includes(arg3) ? arg3 : arg[0];
}

export function fn_p(arg, arg2) {
  const value = arg2 || {},
    value2 = Number.isInteger(value.count) ? value.count : 1;
  return {
    ratio: fn_u(arg.aspect_ratios, value.ratio, '16:9') ?? '16:9',
    count: Math.min(Math.max(value2, 1), arg.max_count),
    resolution: fn_u(arg.resolutions, value.resolution, arg.default_resolution),
    quality: fn_u(arg.qualities, value.quality, arg.default_quality),
    polish: value.polish === true
  };
}

export function fn_b(arg, arg2, arg3) {
  return fn_p(arg, {
    ...arg2.image,
    ...arg2.imageByModel?.[arg3]
  });
}

export function estimatePrice(arg, arg2, arg3, arg4 = 1) {
  if (!arg || !['per_image', 'per_request'].includes(arg.unit)) return null;
  const value = arg.price_matrix?.[arg2.quality?.trim().toLowerCase() ?? '']?.[arg2.resolution?.trim().toLowerCase() ?? ''],
    value2 = arg3 > 0;
  let value3 = value2 ? arg.with_refs_cny ?? arg.cny : arg.cny;
  if (value !== undefined) {
    const value4 = value2 ? arg.ref_surcharge_cny ?? 0 : 0;
    if (!(value > 0) || !(value4 >= 0)) return null;
    value3 = Math.round((value + value4) * 100000000) / 100000000;
  }
  return !Number.isFinite(value3) || value3 <= 0 ? null : Math.round(value3 * 100000000) * arg2.count * arg4 / 100000000;
}

export function fn_M(arg, arg2) {
  const value = arg2 || {};
  return {
    ratio: fn_u(arg.aspect_ratios, value.ratio, '16:9') ?? '16:9',
    duration: fn_u(arg.durations, value.duration, arg.default_duration) ?? arg.default_duration,
    resolution: fn_u(arg.resolutions, value.resolution, arg.default_resolution),
    audio: arg.audio ? value.audio === true : false,
    polish: value.polish === true
  };
}

export function fn_q(arg, arg2) {
  const list = [],
    fn = (arg3, values, arg4 = 2) => {
      if (values.length >= arg4) {
        list.push({
          key: arg3,
          type: 'select',
          values,
          overflow: false
        });
      }
    };
  if (arg === 'image') {
    const image = arg2.image;
    fn('ratio', image.aspect_ratios);
    fn('count', Array.from({
      length: image.max_count
    }, (arg3, arg4) => arg4 + 1));
    fn('resolution', image.resolutions);
    fn('quality', image.qualities);
  } else {
    const video = arg2.video;
    fn('duration', video.durations);
    fn('ratio', video.aspect_ratios);
    fn('resolution', video.resolutions);
    if (video.audio) {
      list.push({
        key: 'audio',
        type: 'toggle',
        values: [],
        overflow: true
      });
    }
  }
  return list;
}

export const const_d = 20;

export function fn_m2(arg) {
  return String(arg || '').split(/\r?\n/).map(item => item.trim()).filter(item => item.length > 0);
}

export function fn_v(arg) {
  return fn_m2(arg).length >= 2;
}

export function fn_B2(arg, arg2) {
  const value = String(arg || '').trim();
  if (!arg2) return {
    prompts: value ? [value] : [],
    truncated: 0
  };
  const value2 = fn_m2(arg);
  return value2.length < 2 ? {
    prompts: value ? [value] : [],
    truncated: 0
  } : {
    prompts: value2.slice(0, const_d),
    truncated: Math.max(0, value2.length - const_d)
  };
}
