

export function fn_Eoe(arg, arg2 = '') {
  if (!arg) return '';
  const value = String(arg.username ?? '').trim();
  if (value) return value;
  const value2 = String(arg.email_masked ?? '').trim(),
    value3 = value2.indexOf('@');
  return (value3 >= 0 ? value2.slice(0, value3) : value2).trim() || arg2;
}

export function fn_Aoe(arg) {
  return Array.from(String(arg || '').trim())[0]?.toUpperCase() || 'T';
}

export const const_YS = Symbol('workbench-model-labels');

const map2 = new Map([['gpt-6.2-astra', 'GPT 6.2 Astra'], ['gpt-6.1-sol', 'GPT 6.1 Sol'], ['claude-opus-5-5', 'Opus 5.5'], ['claude-sonnet-5-5', 'Sonnet 5.5'], ['claude-haiku-5-5', 'Haiku 5.5'], ['claude-fable-5-2', 'Fable 5.2']]);

function fn_xc(arg) {
  const value = arg?.label.trim();
  return value && value !== arg?.id && !/@wb-/i.test(value) && value !== arg?.baseModel ? value : undefined;
}

export function fn_Axe(arg, arg2) {
  for (const item of arg2) {
    const value = fn_xc(item);
    if (value) {
      arg.set(item.id, value);
    }
  }
}

export function fn_nh(arg, arg2, arg3) {
  const value = arg2.find(item => item.id === arg),
    value2 = (value?.baseModel || arg).replace(/@wb-[^@]+$/i, ''),
    value3 = arg2.find(item => (item.baseModel || item.id.replace(/@wb-[^@]+$/i, '')) === value2 && fn_xc(item));
  return fn_xc(value) || arg3?.get(arg) || fn_xc(value3) || arg3?.get(value2) || map2.get(value2) || value2.split(/[-_]+/).map(item => item.toLowerCase() === 'gpt' ? 'GPT' : item.charAt(0).toUpperCase() + item.slice(1)).join(' ');
}

const const_xy3 = ['claude', 'gpt', 'gemini', 'other'];

const const_tie = /claude|opus|sonnet|haiku/i;

const const_nie = /\bgpt\b|gpt-|\bo[134]\b|\bo[134]-|chatgpt/i;

const const_oie = /gemini/i;

const const_sie = /[-_](20\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?=\b|[^0-9])/g;

export function fn_aie(arg, arg2) {
  return arg ? arg.map(item => ({
    capabilities: item.capabilities,
    review: item.review,
    id: item.id,
    label: item.label || item.id,
    provider: item.provider,
    efforts: item.efforts,
    defaultEffort: item.defaultEffort,
    available: item.available,
    reason: arg2(item.reason),
    ...(item.baseModel !== undefined ? {
      baseModel: item.baseModel
    } : {}),
    ...(item.channelId !== undefined ? {
      channelId: item.channelId
    } : {}),
    ...(item.icon !== undefined ? {
      icon: item.icon
    } : {}),
    ...(item.sort !== undefined ? {
      sort: item.sort
    } : {}),
    isDefault: item.isDefault
  })) : [];
}

export function fn_ns(arg) {
  if (arg.provider === 'claude' || arg.provider === 'gpt' || arg.provider === 'gemini') return arg.provider;
  const value = `${arg.id} ${arg.label}`;
  return const_tie.test(value) ? 'claude' : const_nie.test(value) ? 'gpt' : const_oie.test(value) ? 'gemini' : 'other';
}

function fn_Ey(arg) {
  const list = [arg.releasedAt, arg.created];
  for (const item of list) if (!(item == null || item === '')) {
    if (typeof item == 'number') {
      if (!Number.isFinite(item) || item <= 0) continue;
      return item < 1000000000000 ? item * 1000 : item;
    }
    if (typeof item == 'string') {
      const value = item.trim();
      if (!value) continue;
      if (/^\d+(?:\.\d+)?$/.test(value)) {
        const value3 = Number(value);
        if (Number.isFinite(value3) && value3 > 0) return value3 < 1000000000000 ? value3 * 1000 : value3;
      }
      const value2 = Date.parse(value);
      if (Number.isFinite(value2)) return value2;
    }
  }
  return null;
}

function fn_Ay2(arg) {
  const value = `${arg.id} ${arg.label}`.match(/(?:^|[-_ ])(20\d{2})(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(?:\b|[^0-9])/);
  return value ? +`${value[1]}${value[2]}${value[3]}` : null;
}

function fn_Iy(arg) {
  const value = arg.replace(const_sie, ''),
    value2 = value.match(/(?:^|[^a-z0-9])v?(\d+(?:[.-]\d+)+)/i);
  if (value2?.[1]) return value2[1].split(/[.-]/).map(item => Number(item));
  const value3 = value.match(/(?:^|[^a-z0-9]|[ovm])(\d+)(?:[a-z]?)(?:[^0-9]|$)/i);
  return value3?.[1] ? [Number(value3[1])] : [];
}

function fn_Py(arg) {
  const value = fn_Iy(arg.label || '');
  return value.length ? value : fn_Iy(arg.id || '');
}

function fn_iie(arg, arg2) {
  const value = Math.max(arg.length, arg2.length);
  for (let count = 0; count < value; count++) {
    const value2 = (arg2[count] ?? 0) - (arg[count] ?? 0);
    if (value2 !== 0) return value2;
  }
  return 0;
}

function fn_rie(arg, arg2) {
  const value = fn_Ey(arg),
    value2 = fn_Ey(arg2);
  if (value !== null && value2 !== null && value !== value2) return value2 - value;
  const value3 = fn_Py(arg),
    value4 = fn_Py(arg2);
  if (value3.length && value4.length) {
    const value7 = fn_iie(value3, value4);
    if (value7 !== 0) return value7;
  }
  if (value !== null && value2 === null) return -1;
  if (value === null && value2 !== null) return 1;
  const value5 = fn_Ay2(arg),
    value6 = fn_Ay2(arg2);
  return value5 !== null && value6 !== null && value5 !== value6 ? value6 - value5 : 0;
}

function fn_lie(arg, arg2) {
  const value = typeof arg.model.sort == 'number' && Number.isFinite(arg.model.sort) ? arg.model.sort : null,
    value2 = typeof arg2.model.sort == 'number' && Number.isFinite(arg2.model.sort) ? arg2.model.sort : null;
  return value !== null && value2 !== null && value !== value2 ? value - value2 : value !== null && value2 === null ? -1 : value === null && value2 !== null ? 1 : fn_rie(arg.model, arg2.model) || arg.index - arg2.index;
}

export function fn_XS(arg, arg2 = null) {
  const map5 = new Map();
  for (const item of const_xy3) {
    map5.set(item, []);
  }
  arg.forEach((model, index) => {
    const value = fn_ns(model);
    map5.get(value).push({
      model,
      index
    });
  });
  const list = [];
  for (const provider of const_xy3) {
    const value = map5.get(provider);
    if (!value.length) continue;
    value.sort(fn_lie);
    const models2 = value.map(item => item.model);
    list.push({
      provider,
      models: models2,
      hasCurrent: arg2 !== null && models2.some(item => item.id === arg2)
    });
  }
  return list;
}

export function fn_Mm2(arg, arg2 = []) {
  return arg ? [...arg.efforts] : [...arg2];
}

export function fn_fie(arg, label) {
  if (!arg.length) return null;
  if (label) {
    const value = arg.find(item => item.id === label),
      value2 = fn_ns(value || {
        id: label,
        label
      });
    return arg.find(item => item.available && fn_ns(item) === value2) || (arg.find(item => item.available) ?? null);
  }
  return arg.find(item => item.available && item.isDefault) ?? arg.find(item => item.available) ?? null;
}

export function fn_hie(arg) {
  const models2 = arg.models,
    fallbackEfforts = arg.fallbackEfforts ?? [],
    fn = arg2 => {
      if (!arg2 || !models2.length) return false;
      const value3 = models2.find(item => item.id === arg2);
      return !!(value3 && value3.available);
    };
  let model = null,
    source = 'unresolved';
  if (arg.sessionModel) {
    model = arg.sessionModel;
    source = 'session';
  } else if (fn(arg.projectModel)) {
    model = arg.projectModel;
    source = 'project';
  } else if (fn(arg.accountModel)) {
    model = arg.accountModel;
    source = 'account';
  } else {
    const value3 = arg.projectModel ?? arg.accountModel ?? null,
      value4 = fn_fie(models2, value3);
    if (value4) {
      model = value4.id;
      source = 'catalog';
    }
  }
  const value = model ? models2.find(item => item.id === model) ?? null : null,
    value2 = fn_Mm2(value, fallbackEfforts),
    fn2 = arg2 => !!arg2 && (value2.length === 0 || value2.includes(arg2));
  let effort = null;
  return fn2(arg.sessionEffort) ? effort = arg.sessionEffort : !arg.sessionModel && fn2(arg.projectEffort) ? effort = arg.projectEffort : fn2(arg.accountEffort) ? effort = arg.accountEffort : value?.defaultEffort && fn2(value.defaultEffort) && (effort = value.defaultEffort), model !== null && effort === null && value2.length > 0 && (effort = value2.includes('medium') ? 'medium' : value2.includes('high') ? 'high' : value2[0]), {
    model,
    effort,
    source
  };
}

export function fn_Ixe2(arg) {
  if (arg.sessionModel || !arg.models.length) return null;
  const deprecatedModel = arg.projectModel || arg.accountModel || null;
  if (!deprecatedModel) return null;
  const value = arg.models.find(model => model.id === deprecatedModel);
  if (value && value.available) return null;
  const value2 = fn_hie(arg);
  if (!value2.model || value2.model === deprecatedModel) return null;
  const value3 = arg.models.find(model => model.id === value2.model);
  return {
    deprecatedModel,
    fallbackModel: value2.model,
    fallbackLabel: value3?.label || value2.model
  };
}
