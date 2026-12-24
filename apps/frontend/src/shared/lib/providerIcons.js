import { resolvedTheme } from "@/shared/lib/theme.js";
import { const_openaiPng, fn_qS } from "@/shared/lib/modelSettings.js";

const const_PQ2 = [[/claude|anthropic/i, 'claude'], [/deepseek/i, 'deepseek'], [/gemini|imagen|\bveo\b|\bveo[-_\d]/i, 'gemini'], [/doubao|seedream|seedance|即梦/i, 'doubao'], [/kimi|moonshot/i, 'moonshot'], [/qwen|qwq|wanx|^wan[\d.-]|\bwan[\d.-]|tongyi|百炼|通义/i, 'qwen'], [/\bglm\b|glm[-_\d]|zhipu|chatglm|cogview|cogvideo|智谱/i, 'zhipu'], [/grok|\bxai\b/i, 'xai'], [/minimax|hailuo|abab|海螺/i, 'minimax'], [/\bvidu\b|vidu[-_\d]/i, 'vidu'], [/midjourney|^mj[-_]/i, 'midjourney'], [/xiaomi|\bmimo[-_\d]|\bmimo\b/i, 'xiaomi'], [/ollama/i, 'ollama'], [/(?:^|\/)(gpt|chatgpt|o[1-9](?:$|[-_])|dall-e|sora)/i, 'openai']];

const const_by = {
  anthropic: 'claude',
  claude: 'claude',
  openai: 'openai',
  gemini: 'gemini',
  google: 'gemini',
  deepseek: 'deepseek',
  doubao: 'doubao',
  volcengine: 'volcengine',
  aliyun: 'qwen',
  dashscope: 'qwen',
  qwen: 'qwen',
  moonshot: 'moonshot',
  kimi: 'moonshot',
  zhipu: 'zhipu',
  xai: 'xai',
  grok: 'xai',
  minimax: 'minimax',
  vidu: 'vidu',
  midjourney: 'midjourney',
  xiaomi: 'xiaomi',
  ollama: 'ollama'
};

function fn_SQ2(arg) {
  let count = 0;
  for (let count2 = 0; count2 < arg.length; count2++) {
    count = (count << 5) - count + arg.charCodeAt(count2) | 0;
  }
  return Math.abs(count) % 6;
}

function fn_RQ(arg) {
  const value = arg.trim();
  return value ? value.toLowerCase() === 'fluxgate' ? 'Fluxgate Agent' : value.toLowerCase() === 'muse' ? 'Muse' : value.charAt(0).toUpperCase() + value.slice(1) : 'Other';
}

function fn_OQ(arg) {
  const value = arg.trim();
  return value ? (Array.from(value)[0] || '?').toUpperCase() : '?';
}

export function fn_VS(arg, arg2 = 22) {
  const value = (arg || '').split('/').pop() || arg || '';
  return value.length > arg2 ? `${value.slice(0, arg2 - 1)}\u2026` : value;
}

function fn_vy(arg) {
  const value = (arg.name || '').trim(),
    value2 = (arg.provider || '').trim();
  return arg.platform && value && value.toLowerCase() !== value2.toLowerCase() ? value : (arg.model || '').split('/').pop() || arg.model || value;
}

function fn_WS(arg) {
  const value = (arg.model || '').trim(),
    value2 = arg.platform ? (arg.name || '').trim() : '',
    value3 = value2 ? `${value} ${value2}` : value;
  for (const [item, item2] of const_PQ2) if (item.test(value3)) return const_openaiPng[item2];
  const lowerCase = (arg.provider || '').trim().toLowerCase();
  if (lowerCase && const_by[lowerCase]) return const_openaiPng[const_by[lowerCase]];
  const value4 = lowerCase || 'other',
    labelZh = fn_RQ(lowerCase || arg.name || 'Other');
  return {
    key: value4,
    labelZh,
    labelEn: labelZh,
    iconFile: null,
    fallbackInitial: fn_OQ(labelZh),
    fallbackToneIndex: fn_SQ2(value4)
  };
}

export function fn_icons(arg, arg2 = 'light') {
  if (arg) return `/icons/${arg2}/${arg}`;
}

export function fn_KS2(arg, arg2, arg3 = 'zh') {
  const value = /^en/i.test(arg3 || ''),
    map5 = new Map();
  for (const item of arg) {
    const def = fn_WS(item);
    let value2 = map5.get(def.key);
    if (!value2) {
      value2 = {
        def,
        rawOpts: []
      };
      map5.set(def.key, value2);
    }
    value2.rawOpts.push(item);
  }
  const vendors = [];
  for (const {
    def,
    rawOpts
  } of map5.values()) {
    const map6 = new Map();
    for (const rawOpt of rawOpts) {
      const value2 = fn_vy(rawOpt);
      map6.set(value2, (map6.get(value2) || 0) + 1);
    }
    let hasActiveModel = false,
      activeShortModelName = null;
    const items = rawOpts.map(option => {
      const isCurrent = !!(arg2 && arg2.config_id === option.config_id && arg2.model === option.model),
        friendlyName = fn_vy(option),
        shortName = fn_VS(option.model, 18);
      if (isCurrent) {
        hasActiveModel = true;
        activeShortModelName = shortName;
      }
      let subTag = null;
      return option.platform ? subTag = value ? 'Platform' : '平台' : (map6.get(friendlyName) || 0) > 1 && option.name && (subTag = option.name), {
        uid: `${option.config_id}:${option.model}`,
        option,
        friendlyName,
        shortName,
        isCurrent,
        subTag,
        price: option.price ?? null
      };
    });
    vendors.push({
      key: def.key,
      label: value ? def.labelEn : def.labelZh,
      iconFile: def.iconFile,
      fallbackInitial: def.fallbackInitial,
      fallbackToneIndex: def.fallbackToneIndex,
      hasActiveModel,
      activeShortModelName,
      items
    });
  }
  return {
    vendors,
    singleVendorMode: vendors.length === 1
  };
}

export function fn_LQ(provider, model, name, platform) {
  const value = fn_WS({
    provider,
    model,
    name,
    platform
  });
  return fn_icons(value.iconFile, resolvedTheme.value);
}

function fn_MQ(arg) {
  const map5 = new Map();
  for (const item of arg) {
    if (!map5.has(item.config_id)) {
      map5.set(item.config_id, {
        configId: item.config_id,
        name: item.name,
        items: []
      });
    }
    map5.get(item.config_id).items.push(item);
  }
  return [...map5.values()];
}

export function useModelSettings() {
  const {
    models: models2,
    options: options3,
    refresh: refresh2,
    setDefault: setDefault2
  } = fn_qS();
  function hasModels(arg) {
    return (options3.value[arg]?.length ?? 0) > 0;
  }
  function groupedOptions(arg) {
    return fn_MQ(options3.value[arg] || []);
  }
  function isSelected(arg, arg2) {
    const value = models2.value[arg];
    return !!value && value.config_id === arg2.config_id && value.model === arg2.model;
  }
  function effectiveOption(arg) {
    const value = options3.value[arg] || [];
    if (value.length === 0) return null;
    const value2 = models2.value[arg];
    if (value2) {
      const value3 = value.find(item => item.config_id === value2.config_id && item.model === value2.model);
      if (value3) return value3;
    }
    return value[0] ?? null;
  }
  function isEffective(arg, arg2) {
    const value = effectiveOption(arg);
    return !!value && value.config_id === arg2.config_id && value.model === arg2.model;
  }
  function groupedVendorOptions(arg, arg2 = 'zh') {
    return fn_KS2(options3.value[arg] || [], effectiveOption(arg), arg2);
  }
  function activeModelLabel(arg, arg2, arg3 = 22) {
    const value = effectiveOption(arg);
    return value ? fn_VS(value.model, arg3) : arg2;
  }
  function activeModelVendorIcon(arg) {
    const value = effectiveOption(arg);
    if (value) return fn_LQ(value.provider, value.model, value.name, value.platform);
  }
  async function selectOption(arg, arg2) {
    await setDefault2(arg, arg2.config_id, arg2.model);
  }
  async function clearDefault(arg) {
    await setDefault2(arg, null, null);
  }
  return {
    models: models2,
    options: options3,
    refresh: refresh2,
    setDefault: setDefault2,
    hasModels,
    groupedOptions,
    groupedVendorOptions,
    isSelected,
    isEffective,
    effectiveOption,
    activeModelLabel,
    activeModelVendorIcon,
    selectOption,
    clearDefault
  };
}

function fn_Dm(arg) {
  if (arg == null || arg === '') return 0;
  const value = Number(arg);
  return !Number.isFinite(value) || value <= 0 ? 0 : value;
}

function fn_bd(arg, arg2) {
  const value = arg2 === 4 ? 10000 : 100;
  return Math.round((arg + 1e-12) * value) / value;
}

export function fn_bo2(arg, arg2 = {}) {
  const value = arg2.symbol !== false,
    value2 = fn_Dm(arg),
    fixed = fn_bd(value2, 2).toFixed(2);
  return value ? `$${fixed}` : fixed;
}

export function fn_ml(arg, arg2 = {}) {
  const value = arg2.symbol !== false,
    value2 = fn_Dm(arg);
  if (value2 <= 0) return value ? '$0.00' : '0.00';
  const value3 = fn_bd(value2, 4);
  if (value3 <= 0) return value ? '$0.00' : '0.00';
  if (value3 < 0.01) {
    const fixed2 = value3.toFixed(4);
    return value ? `$${fixed2}` : fixed2;
  }
  const fixed = fn_bd(value2, 2).toFixed(2);
  return value ? `$${fixed}` : fixed;
}
