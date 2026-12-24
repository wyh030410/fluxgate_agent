

export const const_a1 = {
  idle: 'done',
  starting: 'running',
  running: 'running',
  waiting_approval: 'waiting',
  stopping: 'running',
  error: 'error',
  archived: 'stopped'
};

const set14 = new Set(['proposed', 'failed']);

function fn_orchTaskQueuePosition(arg) {
  const options3 = set14.has(arg.status);
  let dot = 'idle';
  return arg.status === 'queued' || arg.status === 'starting' ? dot = 'running' : arg.status === 'failed' ? dot = 'error' : arg.status === 'dismissed' ? dot = 'stopped' : arg.status === 'done_here' ? dot = 'done' : arg.status === 'started' && (dot = arg.child ? const_a1[arg.child.state] ?? 'idle' : 'running'), {
    id: arg.id,
    title: arg.child?.title ?? arg.title,
    prompt: arg.prompt,
    status: {
      key: `workbench.orch.task.status.${arg.status}`
    },
    dot,
    queue: arg.status === 'queued' && arg.queuePosition ? {
      key: 'workbench.orch.task.queuePosition',
      params: {
        n: arg.queuePosition
      }
    } : null,
    child: arg.child ? {
      id: arg.child.id,
      title: arg.child.title,
      href: arg.child.href,
      state: {
        key: `workbench.orch.sessionState.${arg.child.state}`
      }
    } : null,
    error: arg.status === 'failed' && arg.error ? arg.error.message : null,
    actions: {
      start: options3,
      doHere: options3,
      options: options3,
      dismiss: options3 || arg.status === 'queued',
      open: !!arg.child
    }
  };
}

export function fn_uF(arg) {
  const map5 = new Map();
  for (const item of [...arg].sort((value, value2) => value.createdAt.localeCompare(value2.createdAt) || value.position - value2.position)) {
    const value = map5.get(item.groupId) ?? [];
    value.push(item);
    map5.set(item.groupId, value);
  }
  const list = [];
  for (const [groupId, item] of map5) {
    if (item.every(item2 => item2.status === 'dismissed')) continue;
    const rows = item.map(fn_orchTaskQueuePosition);
    list.push({
      groupId,
      rows,
      startAll: item.length > 1 && item.filter(item2 => set14.has(item2.status)).length > 0,
      settled: item.every(item2 => !set14.has(item2.status) && item2.status !== 'queued' && item2.status !== 'starting')
    });
  }
  return list;
}

const const_pF = {
  held: 'waiting',
  queued: 'running',
  delivered: 'done',
  refused: 'error',
  failed: 'error',
  discarded: 'stopped'
};

function fn_fF(arg) {
  const value = Math.max(0, Math.round(arg / 1000)),
    value2 = Math.floor(value / 3600),
    value3 = Math.floor(value % 3600 / 60),
    value4 = value % 60;
  return value2 > 0 ? `${value2}h ${value3}m` : value3 > 0 ? `${value3}m ${value4}s` : `${value4}s`;
}

const set15 = new Set(['idle', 'running', 'needs_you', 'stopped', 'error', 'resolved']);

const set16 = new Set(['command', 'edit', 'read', 'search', 'web', 'subagent', 'tool', 'working']);

const const_gF = /&lt;(\s*\/?\s*)(cross-session-message|task-brief|quoted-side-reply)\b/gi;

const const_bF = /^<(cross-session-message|task-brief)\b[^>]*>\r?\n?([\s\S]*?)\r?\n?<\/\1>$/i;

const const_Zh = /<\/?quoted-side-reply(?:\s[^>]*)?>/gi;

const const_vF = /^(?:Side session report(?:\s*\([^)]*\))?\.?|trigger:\s*.*|status:\s*.*|tasks:\s*.*|time in turns:\s*.*|link:\s*.*|activity:\s*.*|reply excerpt(?:\s*\([^)]*\))?:\s*|reply excerpt:\s*not included(?:\s*\([^)]*\))?\.?)$/i;

const const_yF = /^reply excerpt(?:\s*\([^)]*\))?:\s*(.+)$/i;

function fn_El(arg) {
  return arg.replace(const_gF, '<$1$2');
}

function fn_em(arg) {
  let value = arg.trim();
  const value2 = const_bF.exec(value);
  return value2 && (value = value2[2]), value;
}

function fn__F(arg) {
  const value = fn_em(arg).replace(const_Zh, '');
  return fn_El(value).trim();
}

function fn_wF2(arg) {
  if (!arg) return '';
  const value = fn_em(arg).replace(const_Zh, '').replace(/\r\n?/g, `
`).split(`
`),
    list = [];
  let value2 = true;
  for (const item of value) {
    const value3 = item.trim();
    if (value2) {
      if (!value3 || const_vF.test(value3)) continue;
      const value4 = const_yF.exec(value3);
      if (value4) {
        const value5 = value4[1].trim();
        if (value5 && !/^not included\b/i.test(value5)) {
          list.push(value5);
        }
        value2 = false;
        continue;
      }
      value2 = false;
    }
    list.push(item);
  }
  return fn_El(list.join(`
`)).trim();
}

function fn_orchReportDurationHours(arg) {
  const value = Math.max(0, Math.round(arg / 1000)),
    value2 = Math.floor(value / 3600),
    value3 = Math.floor(value % 3600 / 60),
    value4 = value % 60;
  return value2 > 0 ? {
    key: 'workbench.orch.report.durationHours',
    params: {
      h: value2,
      m: value3
    }
  } : value3 > 0 ? {
    key: 'workbench.orch.report.durationMinutes',
    params: {
      m: value3,
      s: value4
    }
  } : {
    key: 'workbench.orch.report.durationSeconds',
    params: {
      s: value4
    }
  };
}

function fn_reportLabelStatus(arg) {
  const report2 = arg.report;
  if (!report2) return null;
  const facts = [],
    value = set15.has(report2.status) ? report2.status : 'idle';
  if (facts.push({
    kind: 'status',
    label: {
      key: 'workbench.orch.report.label.status'
    },
    value: report2.waitingFor ? {
      key: `workbench.orch.report.waitingFor.${report2.waitingFor}`
    } : {
      key: `workbench.orch.report.status.${value}`
    }
  }), facts.push({
    kind: 'duration',
    label: {
      key: 'workbench.orch.report.label.duration'
    },
    value: fn_orchReportDurationHours(report2.activeMs)
  }), report2.tasks && facts.push({
    kind: 'tasks',
    label: {
      key: 'workbench.orch.report.label.tasks'
    },
    value: {
      key: 'workbench.orch.report.tasksValue',
      params: {
        done: report2.tasks.done,
        total: report2.tasks.total
      }
    }
  }), report2.activity) if (report2.activity.kind === 'edit' && typeof report2.activity.count == 'number') {
    facts.push({
      kind: 'changes',
      label: {
        key: 'workbench.orch.report.label.changes'
      },
      value: {
        key: 'workbench.orch.report.changesValue',
        params: {
          n: report2.activity.count
        }
      }
    });
  } else {
    const value2 = set16.has(report2.activity.kind) ? report2.activity.kind : 'tool',
      detail2 = report2.activity.detail && fn_El(report2.activity.detail).trim() || null;
    facts.push({
      kind: 'activity',
      label: {
        key: 'workbench.orch.report.label.activity'
      },
      value: typeof report2.activity.count == 'number' && report2.activity.count > 1 ? {
        key: 'workbench.orch.report.activityCount',
        params: {
          n: report2.activity.count
        }
      } : {
        key: `workbench.orch.report.activity.${value2}`
      },
      ...(detail2 ? {
        detail: detail2
      } : {})
    });
  }
  const excerpt = report2.excerpt && fn__F(report2.excerpt) || null,
    excerptOmitted = !excerpt && /reply excerpt:\s*not included\b/i.test(arg.body);
  return {
    facts,
    excerpt,
    excerptOmitted
  };
}

function fn_CF(arg) {
  return /^trigger:\s*(turn_done|needs_you|error)\b/m.exec(arg)?.[1] ?? 'turn_done';
}

function fn_TF2(arg) {
  return /^time in turns:\s*([^\r\n]+)$/m.exec(arg)?.[1]?.trim() || null;
}

export function fn_orchMsgReportNeedsYou(arg) {
  const value = arg.direction === 'inbound',
    value2 = arg.kind === 'reply',
    value3 = arg.kind === 'report',
    peer = value || value3 ? {
      id: arg.fromSessionId,
      title: arg.fromTitle,
      href: arg.fromHref
    } : {
      id: arg.toSessionId,
      title: arg.toTitle,
      href: arg.toHref
    },
    value4 = arg.status === 'held' || arg.status === 'queued';
  let label,
    duration = null,
    reportDetail = null,
    body;
  if (value3) {
    const trigger = arg.report?.trigger ?? fn_CF(arg.body);
    label = {
      key: trigger === 'needs_you' ? 'workbench.orch.msg.reportNeedsYou' : trigger === 'error' ? 'workbench.orch.msg.reportError' : 'workbench.orch.msg.reportTurnDone',
      params: {
        title: peer.title
      }
    };
    duration = typeof arg.report?.activeMs == 'number' ? fn_fF(arg.report.activeMs) : fn_TF2(arg.body);
    reportDetail = fn_reportLabelStatus(arg);
    body = reportDetail ? reportDetail.excerpt ?? '' : fn_wF2(arg.body);
  } else {
    label = {
      key: `workbench.orch.msg.${value ? 'from' : 'to'}${value2 ? 'Reply' : ''}`,
      params: {
        title: peer.title
      }
    };
    body = arg.body ? fn_El(fn_em(arg.body).replace(const_Zh, '')).trim() : '';
  }
  return {
    id: arg.id,
    kind: arg.kind,
    direction: arg.direction,
    label,
    duration,
    peer,
    body,
    reportDetail,
    status: {
      key: `workbench.orch.msg.status.${arg.status}`
    },
    reason: arg.reason && arg.status !== 'delivered' ? {
      key: `workbench.orch.reason.${arg.reason}`
    } : null,
    dot: const_pF[arg.status],
    actions: {
      release: value && value4,
      discard: value && value4
    }
  };
}

export function fn_xF2(arg) {
  return typeof arg == 'string' && arg.startsWith('orch-task:') ? arg.slice(10) : null;
}

const const_EF = /^#wb-session:([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

export function fn_x2e(arg) {
  const value = typeof arg == 'string' ? const_EF.exec(arg.trim()) : null;
  return value ? value[1].toLowerCase() : null;
}

export function fn_AF2(body, arg, origin) {
  if (!arg) return null;
  const value = /^<task-brief ([^>]*)>\r?\n([\s\S]*)\r?\n<\/task-brief>$/.exec(body);
  if (!value) return origin ? {
    origin,
    title: '',
    body
  } : null;
  const value2 = Object.fromEntries([...value[1].matchAll(/([a-z-]+)="([^"]*)"/g)].map(item => [item[1], item[2]]));
  if (value2['task-id'] !== arg || !value2['from-session'] || origin && origin !== value2['from-session']) return null;
  const title = (value2['from-title'] ?? '').replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
  return {
    origin: origin ?? value2['from-session'],
    title,
    body: fn_El(value[2])
  };
}
