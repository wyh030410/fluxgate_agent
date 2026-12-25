import { fn_OF, fn_PF, fn_Xt, fn_hv, fn_sr } from "@/shared/lib/crossSession.js";
import { numberedHunks } from "@/workbench/lib/toolDiff.js";

function fn_DF2(value) {
  if (typeof value == 'string') return {
    value,
    block: value.length > 120 || value.includes(`
`)
  };
  if (typeof value == 'number' || typeof value == 'boolean' || value === null) return {
    value: String(value),
    block: false
  };
  let value2;
  try {
    value2 = JSON.stringify(value, null, 2) ?? '';
  } catch {
    value2 = String(value);
  }
  return {
    value: value2,
    block: true
  };
}

export function fn_M2e(arg) {
  const input = arg.input;
  if (!input) return {
    type: 'none'
  };
  if (fn_sr(arg.name) === 'command' && typeof input.command == 'string') return {
    type: 'command',
    command: input.command,
    description: fn_Xt(input, 'description')
  };
  // What the engine changed in the file, with line numbers and context.
  if (['Edit', 'MultiEdit', 'Write'].includes(arg.name) && arg.result?.diff?.length) return {
    type: 'diff',
    path: fn_Xt(input, 'file_path'),
    hunks: numberedHunks(arg.result.diff)
  };
  if (arg.name === 'Edit' && (typeof input.old_string == 'string' || typeof input.new_string == 'string')) {
    const value = typeof input.old_string == 'string' ? input.old_string : '',
      value2 = typeof input.new_string == 'string' ? input.new_string : '';
    return {
      type: 'diff',
      path: fn_Xt(input, 'file_path'),
      hunks: [{
        lines: fn_hv(value, value2),
        replaceAll: input.replace_all === true
      }]
    };
  }
  if (arg.name === 'MultiEdit' && Array.isArray(input.edits)) {
    const hunks = input.edits.filter(edit => !!edit && typeof edit == 'object').map(item => ({
      lines: fn_hv(typeof item.old_string == 'string' ? item.old_string : '', typeof item.new_string == 'string' ? item.new_string : ''),
      replaceAll: item.replace_all === true
    }));
    return {
      type: 'diff',
      path: fn_Xt(input, 'file_path'),
      hunks
    };
  }
  if (arg.name === 'Write' && typeof input.content == 'string') return {
    type: 'content',
    path: fn_Xt(input, 'file_path'),
    text: input.content
  };
  if (arg.name === 'NotebookEdit' && typeof input.new_source == 'string') return {
    type: 'content',
    path: fn_Xt(input, 'notebook_path'),
    text: input.new_source
  };
  const fields = Object.entries(input).map(([arg2, arg3]) => ({
    key: arg2,
    ...fn_DF2(arg3)
  }));
  return fields.length ? {
    type: 'fields',
    fields
  } : {
    type: 'none'
  };
}

export function fn_N2e(arg) {
  if (!arg.input) return '';
  if (fn_sr(arg.name) === 'command' && typeof arg.input.command == 'string') return arg.input.command;
  try {
    return JSON.stringify(arg.input, null, 2);
  } catch {
    return '';
  }
}

function fn_LF(arg) {
  return fn_sr(arg.name) === 'command' && arg.input?.run_in_background === true;
}

export function fn_F2e(arg, arg2) {
  const map5 = new Map(),
    map6 = new Map();
  let total = 0,
    executedTotal = 0,
    running = 0,
    waiting = 0,
    denied = 0,
    expired = 0,
    failed = 0,
    backgroundCommands = 0,
    activeRunning = null,
    value = null,
    lastVisible = null;
  for (const item of arg) {
    if (fn_OF(item)) continue;
    total++;
    lastVisible = item;
    const value2 = fn_PF(item.name);
    map6.set(value2, (map6.get(value2) ?? 0) + 1);
    const value3 = arg2?.get(item.id),
      value4 = !!(value3?.expired && value3.item.status === 'pending' || !item.result && item.status === 'interrupted' && value3?.item.status === 'cancelled'),
      value5 = !value4 && (item.status === 'denied' || value3?.item.status === 'denied' && !item.result),
      value6 = !value4 && !value5 && item.status === 'waiting_approval';
    if (value4) {
      expired++;
      continue;
    }
    if (value5) {
      denied++;
      continue;
    }
    if (value6) {
      waiting++;
      value ??= item;
      continue;
    }
    executedTotal++;
    map5.set(value2, (map5.get(value2) ?? 0) + 1);
    if (fn_LF(item)) {
      backgroundCommands++;
    }
    if (item.status === 'running' || item.status === 'pending_input') {
      running++;
      activeRunning = item;
    } else {
      if (item.status === 'error') {
        failed++;
      }
    }
  }
  return {
    total,
    executedTotal,
    categories: [...map5].map(([category, count]) => ({
      category,
      count
    })),
    allCategories: [...map6].map(([category, count]) => ({
      category,
      count
    })),
    active: value ?? activeRunning,
    activeRunning,
    lastVisible,
    running,
    waiting,
    denied,
    expired,
    failed,
    backgroundCommands
  };
}

export function fn_j2e(arg) {
  if (arg.executedTotal === 0) return [];
  // The first kinds by name, the rest as a number.
  const named = arg.categories.filter(category => category.category !== 'other' && category.category !== 'task').slice(0, 3).map(({ category, count }) => ({ category, count }));
  const rest = arg.executedTotal - named.reduce((sum, item) => sum + item.count, 0);
  if (!named.length) return [{ category: 'tools', count: arg.executedTotal }];
  return rest > 0 ? [...named, { category: 'more', count: rest }] : named;
}

export function fn_B2e(arg) {
  if (arg.length === 1) {
    const category = arg[0].category;
    if (category !== 'other' && category !== 'task') return category;
  }
  return 'tools';
}

export const workbenchSshRemoteText = 'workbench.sshRemote';

const const_MF = ['closed', 'archived', 'engine_exited', 'auth_expired', 'remote_restarted', 'helper_stopped', 'helper_replaced', 'long_absence', 'helper_shutdown', 'unknown'];

const const_NF2 = ['disconnected', 'reconnected', 'rejoined', 'restarting', 'output_missing', 'message_held', 'message_released', 'messages_not_delivered', 'cleanup_pending', 'detached_elsewhere', 'stop'];

export function fn_remoteOutputGap(arg, arg2) {
  if (arg === 'remote.output_gap') return 'ssh.remote.output_missing#' + (arg2.droppedEvents ?? 0);
  if (arg === 'message.held' || arg === 'message.released') return typeof arg2.messageId != 'string' ? null : (arg === 'message.held' ? 'ssh.remote.message_held#' : 'ssh.remote.message_released#') + arg2.messageId;
  if (arg === 'remote.process') {
    if (arg2.action === 'stopped') return 'ssh.remote.stop#' + (arg2.reason ?? 'unknown');
    if (arg2.action === 'rejoined' || arg2.action === 'restarting') return 'ssh.remote.' + arg2.action;
  }
  return null;
}

export function fn_U2e(arg, host) {
  if (!arg || typeof arg.key != 'string' || !arg.key.startsWith('ssh.remote.')) return null;
  const [value, messageId] = arg.key.slice(11).split('#');
  if (!const_NF2.includes(value)) return null;
  const value2 = {
    params: {
      host
    },
    level: arg.level,
    action: null,
    notAStop: false
  };
  if (value === 'stop') {
    const value3 = const_MF.includes(messageId ?? '') ? messageId : 'unknown';
    return {
      ...value2,
      i18nKey: `${workbenchSshRemoteText}.stop.${value3}`
    };
  }
  return value === 'output_missing' ? {
    ...value2,
    i18nKey: `${workbenchSshRemoteText}.notice.output_missing`,
    params: {
      host,
      count: Number(messageId) || 0
    },
    notAStop: true
  } : value === 'message_held' && messageId ? {
    ...value2,
    i18nKey: `${workbenchSshRemoteText}.notice.message_held`,
    action: {
      id: 'retry_held',
      messageId
    }
  } : {
    ...value2,
    i18nKey: `${workbenchSshRemoteText}.notice.${value}`
  };
}

export function fn_H2e(arg, arg2 = Date.now()) {
  const reconnect = arg.link.reconnect,
    params = {
      host: arg.hostLabel,
      attempts: reconnect.attempts,
      unanswered: reconnect.unansweredPrompts
    },
    riskKey = reconnect.riskUndetectablePrompts ? `${workbenchSshRemoteText}.banner.risk_undetectable` : null,
    attemptsKey = reconnect.attempts > 0 ? `${workbenchSshRemoteText}.banner.attempts` : null;
  if (arg.link.connected && arg.link.loadingOutput) return {
    visible: true,
    tone: 'info',
    i18nKey: `${workbenchSshRemoteText}.banner.loading_output`,
    params,
    actions: [],
    riskKey: null,
    attemptsKey: null
  };
  if (arg.link.connected) return {
    visible: false,
    tone: 'info',
    i18nKey: `${workbenchSshRemoteText}.banner.connected`,
    params,
    actions: [],
    riskKey: null,
    attemptsKey: null
  };
  if (arg.pendingPrompt) return {
    visible: true,
    tone: 'warning',
    i18nKey: `${workbenchSshRemoteText}.banner.needs_input`,
    params,
    actions: [{
      id: 'answer_prompt',
      labelKey: `${workbenchSshRemoteText}.action.answer`,
      primary: true
    }, {
      id: 'stop_auto',
      labelKey: `${workbenchSshRemoteText}.action.stop_auto`,
      primary: false
    }],
    riskKey,
    attemptsKey
  };
  if (reconnect.phase === 'manual') {
    const value = reconnect.manualReason === 'prompts_unanswered' ? 'manual_prompts' : reconnect.manualReason === 'cancelled_by_user' ? 'manual_cancelled' : 'manual_failed',
      actions = [{
        id: 'retry',
        labelKey: `${workbenchSshRemoteText}.action.retry`,
        primary: true
      }];
    return reconnect.manualReason === 'cancelled_by_user' && actions.push({
      id: 'resume_auto',
      labelKey: `${workbenchSshRemoteText}.action.resume_auto`,
      primary: false
    }), {
      visible: true,
      tone: reconnect.manualReason === 'not_retryable' ? 'error' : 'warning',
      i18nKey: `${workbenchSshRemoteText}.banner.${value}`,
      params,
      actions,
      riskKey,
      attemptsKey
    };
  }
  const seconds = reconnect.nextAttemptAt ? Math.max(0, Math.round((reconnect.nextAttemptAt - arg2) / 1000)) : 0;
  return {
    visible: true,
    tone: 'warning',
    i18nKey: reconnect.phase === 'connecting' ? `${workbenchSshRemoteText}.banner.connecting` : `${workbenchSshRemoteText}.banner.waiting`,
    params: {
      ...params,
      seconds
    },
    riskKey,
    attemptsKey,
    actions: [{
      id: 'retry',
      labelKey: `${workbenchSshRemoteText}.action.retry`,
      primary: true
    }, {
      id: 'stop_auto',
      labelKey: `${workbenchSshRemoteText}.action.stop_auto`,
      primary: false
    }]
  };
}

export function fn_q2e(arg) {
  const value = ['otp', 'password', 'passphrase', 'confirm'].includes(arg.kind) ? arg.kind : 'other';
  return {
    titleKey: `${workbenchSshRemoteText}.prompt.${value}`,
    secret: value !== 'confirm',
    text: arg.text,
    params: {
      host: arg.host ?? '',
      user: arg.user ?? ''
    }
  };
}
