import { const_YN, fn_QN, fn_ll } from "@/shared/lib/engineContracts.js";
import { const_d6, const_f6, const_p6, const_u6, fn_xf, permission, permission2 } from "@/shared/lib/modelRuntime.js";

const const_ofe = 3;

const const_sfe = 10;

export function fn_afe(arg) {
  const maxCollaborators = arg?.maxCollaborators ?? arg?.max_collaborators,
    maxWorkers = arg?.maxWorkers ?? arg?.max_workers,
    fn = (arg2, arg3, arg4, arg5) => {
      const value = typeof arg2 == 'number' && Number.isFinite(arg2) ? Math.floor(arg2) : Number.NaN;
      return Number.isFinite(value) && value >= arg3 && value <= arg4 ? value : arg5;
    };
  return {
    maxCollaborators: fn(maxCollaborators, 1, 20, const_ofe),
    maxWorkers: fn(maxWorkers, 1, 50, const_sfe),
    maxParallelWorkers: fn_QN(arg?.maxParallelWorkers),
    discussionRounds: fn(arg?.discussionRounds, 1, 10, const_YN.discussionRounds)
  };
}

function fn_ife(arg, arg2) {
  return arg.filter(item => item.role === arg2);
}

export function fn_rh(arg, arg2, arg3) {
  const length = fn_ife(arg, arg2).length;
  return arg2 === 'collaborator' ? length < arg3.maxCollaborators : length < arg3.maxWorkers;
}

function fn_rfe(arg, arg2) {
  const set25 = new Set(arg.map(item => item.id));
  for (let count = 1; count <= 200; count++) {
    const value = `${arg2}-${count}`;
    if (!set25.has(value)) return value;
  }
  return `${arg2}-${Date.now()}`;
}

function fn_lfe(arg) {
  return arg.map(item => ({
    id: item.id,
    label: item.label,
    provider: item.provider,
    efforts: item.efforts,
    defaultEffort: item.defaultEffort,
    available: item.available,
    reason: item.reason,
    isDefault: false,
    smallModel: null,
    baseModel: item.baseModel ?? null,
    channelId: item.channelId ?? null,
    icon: item.icon ?? null,
    sort: item.sort ?? null
  }));
}

export function fn_cfe(arg, role2, arg2, arg3, arg4) {
  if (!fn_rh(arg, role2, arg3)) return {
    members: [...arg],
    added: null
  };
  const value = fn_xf(role2, fn_lfe(arg2.models), arg2.collabDefaults, arg2.channels) ?? (() => {
    const value2 = arg2.models.find(model => model.available) ?? arg2.models[0];
    return value2 ? {
      model: value2.id,
      channelId: value2.channelId ?? null
    } : null;
  })();
  if (!value) return {
    members: [...arg],
    added: null
  };
  const added = {
    id: fn_rfe(arg, role2),
    role: role2,
    model: value.model,
    channelId: value.channelId ?? null,
    permission: role2 === 'collaborator' ? permission : permission2,
    name: null,
    identity: null
  };
  return {
    members: [...arg, added],
    added
  };
}

export function fn_dfe(arg, arg2, arg3) {
  return arg.map(item => item.id === arg2 ? {
    ...item,
    ...arg3
  } : item);
}

export function fn_ufe(arg, arg2) {
  return arg.filter(item => item.id !== arg2);
}

export function fn_cC(arg, arg2, arg3) {
  const value = arg3 ?? [],
    channel = arg.channelId ? value.find(item => item.id === arg.channelId) ?? null : null;
  if (!arg2.length) return {
    available: true,
    reason: null,
    catalogModel: null,
    channel
  };
  const catalogModel = arg2.find(item => item.id === arg.model) ?? null;
  if (!catalogModel) return arg.channelId && value.length > 0 && !channel ? {
    available: false,
    reason: 'channel_unavailable',
    catalogModel: null,
    channel: null
  } : {
    available: false,
    reason: 'model_unavailable',
    catalogModel: null,
    channel
  };
  if (!catalogModel.available) return {
    available: false,
    reason: 'model_unavailable',
    catalogModel,
    channel
  };
  const value2 = arg.channelId ?? catalogModel.channelId ?? null;
  return value2 && value.length > 0 && !value.some(item => item.id === value2) ? {
    available: false,
    reason: 'channel_unavailable',
    catalogModel,
    channel: null
  } : {
    available: true,
    reason: null,
    catalogModel,
    channel: value2 ? value.find(item => item.id === value2) ?? null : null
  };
}

export function shortModelName(arg, arg2) {
  const value = (arg || arg2 || '').trim();
  if (!value) return '—';
  const value2 = value.replace(/@wb-\d+$/i, '').replace(/^claude[\s-]+/i, '');
  return value2.length > 18 ? `${value2.slice(0, 17)}\u2026` : value2;
}

export function fn_tEe(arg) {
  const list = [];
  for (const provider of arg) {
    const value = list.find(item => item.provider === provider);
    if (value) {
      value.count += 1;
    } else {
      list.push({
        provider,
        count: 1
      });
    }
  }
  return list;
}

export function fn_nEe(arg, arg2) {
  return arg.map(item => `${arg2(item.provider)}${item.count > 1 ? `\xD7${item.count}` : ''}`).join('+');
}

export function fn_Vy2(arg, arg2, arg3) {
  if (arg) {
    const value = arg2.find(item => item.id === arg);
    if (value) return fn_ll(value.icon || value.provider, value.id);
  }
  return fn_ll(null, arg);
}

export function fn_Bm2(arg, arg2) {
  return arg2?.length ? arg2.filter(item => fn_ll(item.provider) === arg).slice().sort((value, value2) => value.sort - value2.sort) : [];
}

export function fn_oEe(arg, arg2) {
  return arg?.strings?.collabFooter?.trim() || arg?.strings?.billingFooter?.trim() || (arg2.toLowerCase().startsWith('zh') ? const_d6 : const_u6);
}

export function fn_sEe(arg, arg2) {
  return (arg?.strings?.collabScenarioTip?.trim() || (arg2.toLowerCase().startsWith('zh') ? const_p6 : const_f6)).split(/\r?\n+/).map(item => item.trim()).filter(Boolean);
}

export function fn_ffe(arg) {
  if (arg == null || !Number.isFinite(arg) || arg < 0) return '';
  if (arg < 1000) return `${Math.round(arg)}ms`;
  const value = arg / 1000;
  if (value < 60) return `${value.toFixed(value < 10 ? 1 : 0)}s`;
  const value2 = Math.floor(value / 60),
    value3 = Math.round(value % 60);
  return value3 > 0 ? `${value2}m ${value3}s` : `${value2}m`;
}

export function fn_zy(arg) {
  return arg == null || !Number.isFinite(arg) ? '' : arg === 0 ? '$0.00' : arg < 0.001 ? '<$0.001' : arg < 0.01 ? `$${arg.toFixed(4)}` : `$${arg.toFixed(3)}`;
}

export function fn_Tr(arg) {
  return arg == null || !Number.isFinite(arg) ? '0' : arg < 1000 ? String(Math.round(arg)) : arg < 1000000 ? `${(arg / 1000).toFixed(arg >= 10000 ? 0 : 1)}k` : `${(arg / 1000000).toFixed(2)}M`;
}

export function fn_aEe(arg) {
  switch (arg) {
    case 'running':
      return 'info';
    case 'queued':
    case 'waiting_confirm':
    case 'retrying':
      return 'warning';
    case 'completed':
      return 'success';
    case 'failed':
    case 'timed_out':
      return 'danger';
    case 'cancelled':
      return 'secondary';
  }
}

export function fn_iEe(arg) {
  return arg === 'queued' || arg === 'running' || arg === 'retrying' || arg === 'waiting_confirm';
}

export function fn_rEe(arg) {
  return arg.canRetry && (arg.status === 'failed' || arg.status === 'timed_out' || arg.status === 'cancelled');
}
