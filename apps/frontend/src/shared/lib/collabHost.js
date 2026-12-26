import { workbenchSshRemoteText } from "@/shared/lib/toolSummaries.js";

export function fn_V2e(arg) {
  return {
    noticeKey: `${workbenchSshRemoteText}.preview.${arg.notice}`,
    exportAvailable: arg.export.available,
    exportWarningKey: `${workbenchSshRemoteText}.preview.export_warning`
  };
}

function fn_jF(arg) {
  return arg.available ? {
    enabled: true,
    reasonKey: null
  } : {
    enabled: false,
    reasonKey: `${workbenchSshRemoteText}.terminal.${arg.reason === 'windows_path' ? 'windows_path' : arg.reason === 'no_ssh_client' ? 'no_ssh_client' : 'not_connected'}`
  };
}

export function fn_W2e2(arg) {
  const list = [];
  return arg.terminal.available || list.push({
    key: fn_jF({
      available: false,
      reason: arg.terminal.reason ?? undefined
    }).reasonKey
  }), arg.history.notice && list.push({
    key: `${workbenchSshRemoteText}.limits.connect_to_load_history`
  }), arg.fork.from === 'first_message_only' && list.push({
    key: `${workbenchSshRemoteText}.limits.fork_first_message`
  }), arg.mcpHostProxyWhileDisconnected || list.push({
    key: `${workbenchSshRemoteText}.limits.mcp_host_proxy`
  }), arg.keepsRunningWhileDisconnected === 'test_first' && list.push({
    key: `${workbenchSshRemoteText}.limits.test_first`
  }), arg.leftoverProcessesNote && list.push({
    key: `${workbenchSshRemoteText}.limits.leftover_processes`
  }), arg.worktreeFolder === 'default_only' && list.push({
    key: `${workbenchSshRemoteText}.limits.worktree_default`
  }), arg.offlineEdits.edits !== 'keep_working' && list.push({
    key: `${workbenchSshRemoteText}.limits.offline_edits_${arg.offlineEdits.edits}`,
    params: {
      reasons: arg.offlineEdits.reasons.join(', ')
    }
  }), list;
}

export function fn_z2e(arg) {
  return arg.map(item => `${workbenchSshRemoteText}.offline_reason.${item}`);
}

export function fn_K2e2(arg) {
  return arg.map(item => ({
    labelKey: `${workbenchSshRemoteText}.check.${item.id}`,
    status: item.status,
    adviceKey: item.status === 'fail' || item.status === 'warn' ? `${workbenchSshRemoteText}.check_advice.${item.id}` : null
  }));
}

export function fn_G2e(arg) {
  return arg.map(item => ({
    path: item.path,
    purposeKey: `${workbenchSshRemoteText}.layout.${item.id}`
  }));
}

export function fn_Q2e2() {
  return ['stop_engines', 'stop_helper', 'list_leftovers', 'remove_folder'].map(item => `${workbenchSshRemoteText}.cleanup.${item}`);
}

export function fn_Y2e2(arg) {
  return [{
    key: `${workbenchSshRemoteText}.attribution.ssh_login`,
    params: {
      user: arg.sshUser ?? '?',
      host: arg.sshHost,
      port: String(arg.sshPort)
    }
  }, {
    key: `${workbenchSshRemoteText}.attribution.runs_as`,
    params: {
      user: arg.remoteUser ?? '?'
    }
  }, {
    key: `${workbenchSshRemoteText}.attribution.no_sudo`,
    params: {}
  }, {
    key: arg.logins.maxSessionsOne ? `${workbenchSshRemoteText}.attribution.logins_max_sessions` : `${workbenchSshRemoteText}.attribution.logins`,
    params: {}
  }];
}

export function fn_X2e2(arg) {
  return {
    rows: [{
      path: arg.paths.current,
      labelKey: `${workbenchSshRemoteText}.logs.current`
    }, {
      path: arg.paths.old,
      labelKey: `${workbenchSshRemoteText}.logs.old`
    }],
    noteKey: `${workbenchSshRemoteText}.logs.not_in_zip`,
    downloadConfirmKey: `${workbenchSshRemoteText}.logs.confirm_download`
  };
}

export const collabHostText = 'collab-host';

const const_UF = [['[协作任务结果]', 'call_result'], ['[系统提醒]', 'reminder'], ['[协作决议确认]', 'decision_choice'], ['[审核裁决]', 'review_decision'], ['[协作配置已更新]', 'config_updated']];

const nonEmptyString = arg => typeof arg == 'string' && arg.trim() ? arg : null;

const fn_gv = arg => typeof arg == 'number' && Number.isFinite(arg) ? arg : null;

function fn_HF(arg) {
  const value = /```json\s*\n([\s\S]*?)\n```/.exec(arg);
  if (!value) return null;
  let value2;
  try {
    value2 = JSON.parse(value[1]);
  } catch {
    return null;
  }
  if (!value2 || typeof value2 != 'object' || Array.isArray(value2)) return null;
  const value3 = value2;
  if (value3.type !== 'collab_call_result') return null;
  const value4 = value3.member && typeof value3.member == 'object' ? value3.member : {},
    value5 = value3.actual && typeof value3.actual == 'object' ? value3.actual : {},
    value6 = value3.error && typeof value3.error == 'object' ? value3.error : null,
    value7 = Array.isArray(value3.changedFiles) ? value3.changedFiles : [];
  return {
    callId: nonEmptyString(value3.callId) ?? '',
    title: nonEmptyString(value3.title),
    status: nonEmptyString(value3.status) ?? 'completed',
    memberId: nonEmptyString(value4.id) ?? '',
    memberName: nonEmptyString(value4.name),
    modelLabel: nonEmptyString(value5.modelLabel) ?? nonEmptyString(value5.model) ?? '',
    channelName: nonEmptyString(value5.channelName),
    changedFiles: value7.filter(item => !!item && typeof item == 'object' && typeof item.path == 'string').map(item => ({
      path: item.path,
      additions: fn_gv(item.additions),
      deletions: fn_gv(item.deletions)
    })),
    testSummary: nonEmptyString(value3.testSummary),
    summary: nonEmptyString(value3.summary),
    needsUserDecision: value3.needsUserDecision === true,
    errorMessage: value6 ? nonEmptyString(value6.message) : null
  };
}

export function fn_J2e2(arg) {
  const value = arg.replace(/^\s+/, ''),
    value2 = const_UF.find(([arg2]) => value.startsWith(arg2));
  if (!value2) return null;
  const value3 = value.slice(value2[0].length).trim(),
    value4 = value3.indexOf(`
`),
    headline = (value4 < 0 ? value3 : value3.slice(0, value4)).trim(),
    detail2 = value4 < 0 ? '' : value3.slice(value4 + 1).trim();
  return {
    kind: value2[1],
    headline,
    detail: detail2,
    result: value2[1] === 'call_result' ? fn_HF(detail2) : null
  };
}

export function fn_qF(sessionId3, accountId) {
  return {
    schemaVersion: 1,
    sessionId: sessionId3,
    accountId,
    entries: [],
    lastSeq: 0,
    view: null,
    diagnostics: []
  };
}

export function fn_VF(arg) {
  const payload = arg.payload;
  return {
    id: arg.sessionId,
    projectId: payload.projectId,
    title: payload.title,
    state: 'idle',
    model: payload.model,
    runnerKind: payload.runnerKind,
    sshEnvironmentId: payload.sshEnvironmentId ?? null,
    ...(payload.role !== undefined ? {
      role: payload.role
    } : {}),
    ...(payload.leadSessionId !== undefined ? {
      leadSessionId: payload.leadSessionId
    } : {}),
    ...(payload.parentSessionId !== undefined ? {
      parentSessionId: payload.parentSessionId
    } : {}),
    ...(payload.noFolder !== undefined ? {
      noFolder: payload.noFolder
    } : {}),
    effort: payload.effort,
    ultracode: payload.ultracode === true,
    permissionMode: payload.permissionMode,
    authMode: payload.authMode,
    cwd: payload.cwd || null,
    additionalDirectories: payload.additionalDirectories ?? [],
    agent: payload.agent ?? null,
    promptAdditions: {
      enabled: payload.promptAdditions.enabled,
      version: payload.promptAdditions.version
    },
    pendingConfig: [],
    engine: {
      ready: false,
      version: null,
      sessionId: null,
      slashCommands: [],
      skills: [],
      agents: [],
      pendingSuggestion: null
    },
    turnId: null,
    transcript: [],
    activity: [],
    tasks: [],
    subagents: [],
    backgroundTasks: [],
    previewServers: [],
    diff: null,
    worktreeNotice: payload.worktreeNotice ?? null,
    baseRef: payload.baseRef ?? null,
    context: null,
    queue: [],
    pendingApprovals: [],
    lastError: null,
    lastSeq: 0,
    diagnostics: []
  };
}

export function fn_od(arg, arg2) {
  if (!arg.diagnostics.includes(arg2)) {
    arg.diagnostics = [...arg.diagnostics, arg2].sort().slice(-100);
  }
}

export function fn_ps(arg, arg2, arg3) {
  return arg.transcript.find(item => item.type === arg2 && item.id === arg3);
}

export function fn_ui(arg, id, ts2, name) {
  let value = fn_ps(arg, 'tool', id);
  return value || (value = {
    type: 'tool',
    id,
    name: name ?? id,
    input: null,
    status: 'pending_input',
    elapsedSeconds: null,
    result: null,
    parentToolUseId: null,
    permissionRequestId: null,
    ts: ts2
  }, arg.transcript.push(value)), name && (value.name = name), value;
}

export function fn_Fs(arg, arg2) {
  const value = {
      Read: 'read',
      Write: 'write',
      Edit: 'write',
      MultiEdit: 'write',
      NotebookEdit: 'write',
      Bash: 'command',
      Grep: 'search',
      Glob: 'search',
      WebSearch: 'web',
      WebFetch: 'web',
      Task: 'subagent',
      Agent: 'subagent'
    },
    value2 = ['file_path', 'path', 'command', 'pattern', 'query', 'url'].map(item => arg2.input?.[item]).find(item => typeof item == 'string'),
    value3 = {
      id: arg2.id,
      toolUseId: arg2.id,
      kind: value[arg2.name] ?? 'other',
      label: typeof value2 == 'string' ? value2 : arg2.name,
      status: arg2.status === 'ok' ? 'done' : ['error', 'denied', 'interrupted'].includes(arg2.status) ? 'failed' : 'running',
      ts: arg2.ts
    },
    index = arg.activity.findIndex(item => item.id === value3.id);
  if (index < 0) {
    arg.activity.push(value3);
  } else {
    arg.activity[index] = value3;
  }
}

export function fn_WF3(arg) {
  let count = 0;
  for (const item of arg.transcript) {
    if (item.type === 'user' && item.delivery !== 'steer' || item.type === 'turn') {
      count++;
    }
  }
  return count;
}

export function fn_bv(arg) {
  for (const item of arg.transcript) {
    if (item.type === 'assistant' || item.type === 'thinking') {
      item.streaming = false;
    }
  }
}
