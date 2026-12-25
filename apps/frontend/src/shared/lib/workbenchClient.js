import { const_M0, fn_Kc, fn_Oh, fn_Rn, fn_oP, isPlainObject, schema } from "@/shared/lib/routes.js";
import { fn_Gc } from "@/shared/lib/router.js";
import { apiHeaders, studioToken } from "@/shared/lib/api.js";
import { EFFORT_LEVELS, PERMISSION_MODES } from "@/shared/lib/deepReviewContracts.js";
import { fn_aa, fn_zN2 } from "@/shared/lib/engineContracts.js";
import { const_a6, const_s6 } from "@/shared/lib/modelRuntime.js";
import { apiV1WorkbenchAttachmentsPath, const_Xb, fn_o8 } from "@/shared/lib/collabConfig.js";
import { const_Jk, const_Xk } from "@/shared/lib/eventContracts.js";
import { const_projectCreate2, const_taskStartOffered, fn_tF } from "@/shared/lib/commandContracts.js";

const const_lF = schema.object({
  v: schema.literal(const_M0),
  commandId: schema.uuid(),
  clientId: schema.string({
    min: 1,
    max: 200
  }),
  clientKind: schema.oneOf(const_Jk),
  type: schema.string({
    min: 1
  })
});

function fn_messageSend(command) {
  const commandId = isPlainObject(command) && typeof command.commandId == 'string' ? command.commandId : null,
    error2 = const_lF(command, '$');
  if (error2) return {
    ok: false,
    error: error2,
    commandId
  };
  const value = command;
  if (!fn_tF(value.type)) return {
    ok: false,
    error: `$.type: unknown command ${String(value.type)}`,
    commandId
  };
  const error3 = const_projectCreate2[value.type](value, '$');
  if (error3) return {
    ok: false,
    error: error3,
    commandId
  };
  if ((value.type === 'message.send' || value.type === 'message.steer' || value.type === 'queue.add') && String(value.text).trim() === '' && !(Array.isArray(value.attachmentIds) && value.attachmentIds.length > 0)) return {
    ok: false,
    error: '$.text: empty message',
    commandId
  };
  if (value.type === 'diff.comments.submit') {
    const comments = value.comments,
      commentIds = value.commentIds;
    if (comments === undefined == (commentIds === undefined)) return {
      ok: false,
      error: '$: exactly one of comments or commentIds is required',
      commandId
    };
    if (comments !== undefined && comments.length === 0) return {
      ok: false,
      error: '$.comments: at least one comment',
      commandId
    };
    if (commentIds !== undefined && commentIds.length === 0) return {
      ok: false,
      error: '$.commentIds: at least one comment id',
      commandId
    };
    const index = (comments ?? []).findIndex(item => item.endLine !== null && item.endLine < item.line);
    if (index >= 0) return {
      ok: false,
      error: `$.comments[${index}].endLine: before line`,
      commandId
    };
  }
  if (value.type === 'project.create') {
    if (['folderHandle', 'rootPath', 'sshEnvironmentId', 'parentProjectId'].filter(item => value[item] !== undefined).length !== 1) return {
      ok: false,
      error: '$: exactly one of folderHandle, rootPath, parentProjectId or sshEnvironmentId is required',
      commandId
    };
    if (value.parentProjectId !== undefined && value.childDir === undefined) return {
      ok: false,
      error: '$.childDir: required with parentProjectId',
      commandId
    };
    if (value.childDir !== undefined && value.folderHandle === undefined && value.parentProjectId === undefined) return {
      ok: false,
      error: '$.childDir: requires folderHandle or parentProjectId',
      commandId
    };
  }
  if (value.type === 'session.create') {
    if (value.noFolder === true) {
      if (value.projectId !== undefined) return {
        ok: false,
        error: '$: projectId cannot be combined with noFolder',
        commandId
      };
      if (value.sshEnvironmentId !== undefined) return {
        ok: false,
        error: '$: sshEnvironmentId cannot be combined with noFolder',
        commandId
      };
      if (value.runnerKind === 'ssh') return {
        ok: false,
        error: '$: ssh runner cannot be combined with noFolder',
        commandId
      };
    } else if (value.projectId === undefined) return {
      ok: false,
      error: '$.projectId: required',
      commandId
    };
  }
  if (value.type === 'session.relocate' && value.folderHandle === undefined == (value.rootPath === undefined)) return {
    ok: false,
    error: '$: exactly one of folderHandle or rootPath is required',
    commandId
  };
  if (value.type === 'permission.respond' && value.decision === 'allow' && value.scope === undefined) return {
    ok: false,
    error: '$.scope: required when decision is allow',
    commandId
  };
  if (value.type === 'approval.revoke') {
    const kind = value.kind ?? 'rule';
    if (kind === 'rule' && (value.ruleId === undefined || value.site !== undefined)) return {
      ok: false,
      error: '$: kind rule needs ruleId (and no site)',
      commandId
    };
    if (kind === 'browser_site' && (value.site === undefined || value.ruleId !== undefined || value.projectId !== undefined)) return {
      ok: false,
      error: '$: kind browser_site needs site (and no ruleId / projectId)',
      commandId
    };
  }
  return value.type === 'side.ask' && String(value.text).trim() === '' ? {
    ok: false,
    error: '$.text: empty question',
    commandId
  } : value.type === 'plugin.install' && [value.source, value.folderHandle, value.marketplaceId].filter(item => item !== undefined).length !== 1 ? {
    ok: false,
    error: '$: exactly one source is required',
    commandId
  } : const_taskStartOffered.includes(value.type) && value.clientKind !== 'desktop' && value.clientKind !== 'web' ? {
    ok: false,
    error: `$.clientKind: ${value.type} is a user action (desktop / web clients only)`,
    commandId
  } : {
    ok: true,
    command
  };
}

export class Class_Ps extends Error {
  status;
  body;
  constructor(status, body) {
    super(body.message);
    this.name = 'WorkbenchTransportError';
    this.status = status;
    this.body = body;
  }
}

export function fn_wc(arg) {
  return arg instanceof Class_Ps ? arg.body : fn_aa('NETWORK_ERROR', 'Workbench connection failed');
}

function fn_Zl(arg, arg2) {
  const value = isPlainObject(arg2) && isPlainObject(arg2.error) ? arg2.error : null;
  if (value && fn_zN2(value.code) && typeof value.message == 'string' && typeof value.retryable == 'boolean' && (value.hint === null || typeof value.hint == 'string') && (value.detail === null || typeof value.detail == 'string')) return new Class_Ps(arg, value);
  const value2 = arg === 401 ? 'AUTH_REQUIRED' : arg === 403 ? 'FORBIDDEN' : arg === 429 ? 'RATE_LIMITED' : arg >= 500 ? 'NETWORK_ERROR' : 'ENGINE_PROTOCOL_ERROR';
  return new Class_Ps(arg, fn_aa(value2, 'Workbench request failed'));
}

const fn_Ht = () => new Class_Ps(0, fn_aa('ENGINE_PROTOCOL_ERROR', 'Invalid workbench response'));

export function fn_workbench(arg = {}) {
  const uuid = arg.uuid ?? fn_oP,
    clientId2 = arg.clientId ?? uuid(),
    clientKind = arg.clientKind ?? (studioToken() ? 'desktop' : 'web'),
    value = '/api/v1/workbench',
    fn = (arg2, arg3) => (arg.fetchImpl ?? globalThis.fetch)(arg2, arg3);
  async function fn2(arg2, arg3 = {}) {
    const value2 = await fn(`${value}${arg2}`, {
      ...arg3,
      credentials: 'same-origin',
      cache: 'no-store',
      redirect: 'error',
      headers: {
        ...apiHeaders(arg3.body !== undefined),
        Accept: 'application/json'
      }
    });
    let value3;
    try {
      value3 = await value2.json();
    } catch {
      throw fn_Zl(value2.status, null);
    }
    if (!value2.ok || isPlainObject(value3) && value3.ok === false) throw fn_Zl(value2.status, value3);
    if (!isPlainObject(value3) || value3.ok !== true) throw fn_Ht();
    return value3;
  }
  async function info(signal) {
    const {
      data
    } = await fn2('/info', {
      signal
    });
    if (!isPlainObject(data) || data.protocol !== 1 || !fn_Oh(data.accountId)) throw fn_Ht();
    return {
      accountId: data.accountId,
      protocol: 1
    };
  }
  async function projects(signal) {
    const {
      data
    } = await fn2('/projects', {
      signal
    });
    if (!Array.isArray(data)) throw fn_Ht();
    return data.map(item => {
      if (!isPlainObject(item) || !fn_Rn(item.id) || typeof item.title != 'string' || typeof item.rootPath != 'string') throw fn_Ht();
      return {
        id: item.id,
        title: item.title,
        rootPath: item.rootPath
      };
    });
  }
  async function sessions(arg2 = false, signal) {
    const {
      data
    } = await fn2(`/sessions?archived=${arg2 ? '1' : '0'}`, {
      signal
    });
    if (!Array.isArray(data)) throw fn_Ht();
    return data.map(item => {
      if (!isPlainObject(item)) throw fn_Ht();
      const state4 = isPlainObject(item.live) ? item.live.state : item.state;
      if (!fn_Rn(item.id) || !fn_Rn(item.projectId) || typeof item.title != 'string' || !fn_Kc(item.updatedAt) || !(item.archivedAt === null || fn_Kc(item.archivedAt)) || !const_Xk.includes(state4)) throw fn_Ht();
      const role2 = item.role === 'lead' || item.role === 'side' || item.role === 'normal' ? item.role : undefined,
        leadSessionId = typeof item.leadSessionId == 'string' && fn_Rn(item.leadSessionId) ? item.leadSessionId : item.leadSessionId === null ? null : undefined,
        forkFromMessageId = typeof item.forkFromMessageId == 'string' && fn_Rn(item.forkFromMessageId) ? item.forkFromMessageId : item.forkFromMessageId === null ? null : undefined,
        parentSessionId = forkFromMessageId ? undefined : typeof item.parentSessionId == 'string' && fn_Rn(item.parentSessionId) ? item.parentSessionId : item.parentSessionId === null ? null : undefined,
        startedBySessionId = typeof item.startedBySessionId == 'string' && fn_Rn(item.startedBySessionId) ? item.startedBySessionId : item.startedBySessionId === null ? null : undefined,
        firstMessage = typeof item.firstMessage == 'string' && item.firstMessage.trim() ? item.firstMessage : undefined,
        collabMemberId = typeof item.collabMemberId == 'string' && item.collabMemberId.trim() ? item.collabMemberId : item.collabMemberId === null ? null : undefined,
        collabRole = item.collabRole === 'collaborator' || item.collabRole === 'worker' ? item.collabRole : item.collabRole === null ? null : undefined,
        collabModel = typeof item.collabModel == 'string' && item.collabModel.trim() ? item.collabModel : item.collabModel === null ? null : undefined,
        collabProvider = item.collabProvider === 'claude' || item.collabProvider === 'gpt' || item.collabProvider === 'gemini' || item.collabProvider === 'other' ? item.collabProvider : item.collabProvider === null ? null : undefined;
      return {
        id: item.id,
        projectId: item.projectId,
        title: item.title,
        state: state4,
        updatedAt: item.updatedAt,
        archivedAt: typeof item.archivedAt == 'string' ? item.archivedAt : null,
        unread: false,
        ...(typeof item.runnerKind == 'string' && {
          runnerKind: item.runnerKind
        }),
        ...(typeof item.scheduleTrigger?.scheduleId == 'string' && {
          scheduleId: item.scheduleTrigger.scheduleId
        }),
        ...(role2 !== undefined && {
          role: role2
        }),
        ...(leadSessionId !== undefined && {
          leadSessionId
        }),
        ...(item.orphanSide === true && {
          orphanSide: true
        }),
        ...(parentSessionId !== undefined && {
          parentSessionId
        }),
        ...(startedBySessionId !== undefined && {
          startedBySessionId
        }),
        ...(forkFromMessageId !== undefined && {
          forkFromMessageId
        }),
        ...(firstMessage !== undefined && {
          firstMessage
        }),
        ...(collabMemberId !== undefined && {
          collabMemberId
        }),
        ...(collabRole !== undefined && {
          collabRole
        }),
        ...(collabModel !== undefined && {
          collabModel
        }),
        ...(collabProvider !== undefined && {
          collabProvider
        }),
        ...(item.noFolder === true && {
          noFolder: true
        })
      };
    });
  }
  async function events(arg2, arg3, signal) {
    const {
      data
    } = await fn2(`/sessions/${encodeURIComponent(arg2)}/events?after=${arg3}&limit=5000`, {
      signal
    });
    if (!isPlainObject(data) || !Array.isArray(data.events)) throw fn_Ht();
    return data.events;
  }
  async function stream(arg2, arg3, signal) {
    const value2 = await fn(`${value}/sessions/${encodeURIComponent(arg2)}/events?after=${arg3}`, {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
      redirect: 'error',
      signal,
      headers: {
        ...apiHeaders(false),
        Accept: 'text/event-stream',
        'Last-Event-ID': String(arg3)
      }
    });
    if (!value2.ok) {
      let value3 = null;
      try {
        value3 = await value2.json();
      } catch {}
      throw fn_Zl(value2.status, value3);
    }
    if (!value2.headers.get('content-type')?.toLowerCase().includes('text/event-stream') || !value2.body) throw await value2.body?.cancel(), fn_Ht();
    return value2;
  }
  async function settings(signal, arg2) {
    const {
      data
    } = await fn2(arg2 ? '/settings?projectId=' + encodeURIComponent(arg2) : '/settings', {
      signal
    });
    if (!isPlainObject(data) || !isPlainObject(data.machine) || !isPlainObject(data.account)) throw fn_Ht();
    return {
      machine: data.machine,
      account: data.account,
      ...(isPlainObject(data.project) ? {
        project: data.project
      } : {})
    };
  }
  async function runnerInfo(signal) {
    const {
      data
    } = await fn2('/info', {
      signal
    });
    if (!isPlainObject(data) || !isPlainObject(data.runner)) throw fn_Ht();
    const runner = data.runner,
      value2 = isPlainObject(data.promptAdditions) ? data.promptAdditions : {};
    return {
      permissionModes: Array.isArray(runner.permissionModes) ? runner.permissionModes.filter(permissionMode => PERMISSION_MODES.includes(permissionMode)) : [],
      runnerModes: Object.fromEntries(Object.entries(isPlainObject(data.runnerModes) ? data.runnerModes : {}).filter(([, modes]) => Array.isArray(modes)).map(([kind, modes]) => [kind, modes.filter(mode => PERMISSION_MODES.includes(mode))])),
      disabledModes: Array.isArray(runner.disabledModes) ? runner.disabledModes.filter(mode => PERMISSION_MODES.includes(mode)) : [],
      efforts: Array.isArray(runner.efforts) ? runner.efforts.filter(effort => EFFORT_LEVELS.includes(effort)) : [],
      setModel: runner.setModel === true,
      setEffort: runner.setEffort === true,
      attachments: isPlainObject(runner.attachments) ? {
        images: runner.attachments.images === true,
        pdf: runner.attachments.pdf === true
      } : {
        images: false,
        pdf: false
      },
      promptPreview: typeof value2.preview == 'string' ? value2.preview : ''
    };
  }
  async function models2(arg2, signal, arg3 = {}) {
    const uRLSearchParams = new URLSearchParams();
    if (arg2) {
      uRLSearchParams.set('authMode', arg2);
    }
    if (arg3.refresh) {
      uRLSearchParams.set('refresh', '1');
    }
    const string = uRLSearchParams.toString(),
      {
        data
      } = await fn2(`/models${string ? `?${string}` : ''}`, {
        signal
      }),
      value2 = fn_Gc(const_s6, data);
    if (!value2.ok) throw fn_Ht();
    return value2.value;
  }
  async function sessionDefaults(arg2, signal) {
    const {
        data
      } = await fn2(`/projects/${encodeURIComponent(arg2)}/session-defaults`, {
        signal
      }),
      value2 = fn_Gc(const_a6, data);
    if (!value2.ok) throw fn_Ht();
    return value2.value;
  }
  async function listFiles(arg2, arg3 = {}, signal) {
    const value2 = `projectId=${encodeURIComponent(arg2)}&recursive=${arg3.recursive === false ? '0' : '1'}&limit=${arg3.limit ?? 2000}`,
      {
        data
      } = await fn2(`/files?${value2}`, {
        signal
      });
    if (!Array.isArray(data)) throw fn_Ht();
    return data.filter(item => isPlainObject(item) && typeof item.path == 'string' && item.type === 'file').map(item => item.path);
  }
  /** Ranked search over all files and folders of a project (the `@` menu). */
  async function searchFiles(projectId, query, { sessionId = null, folderHandle = null, limit = 30 } = {}) {
    const params = new URLSearchParams({
        ...(projectId ? { projectId } : { folderHandle }),
        query,
        limit: String(limit)
      });
    if (sessionId) params.set('sessionId', sessionId);
    const {
      data
    } = await fn2(`/files?${params}`);
    if (!Array.isArray(data)) throw fn_Ht();
    return data.filter(item => isPlainObject(item) && typeof item.path == 'string' && (item.type === 'file' || item.type === 'dir'));
  }
  async function diff(arg2, signal) {
    const {
      data
    } = await fn2(`/sessions/${encodeURIComponent(arg2)}/diff`, {
      signal
    });
    if (!isPlainObject(data) || !Array.isArray(data.files)) throw fn_Ht();
    return data;
  }
  async function archiveCheck(arg2, signal) {
    const {
      data
    } = await fn2(`/worktrees/sessions/${encodeURIComponent(arg2)}/archive-check`, {
      signal
    });
    if (!isPlainObject(data) || typeof data.risk != 'string' || !Array.isArray(data.tracked) || !Array.isArray(data.untracked)) throw fn_Ht();
    return data;
  }
  async function worktreeProbe(arg2, signal) {
    const {
      data
    } = await fn2(`/worktrees/probe?projectId=${encodeURIComponent(arg2)}`, {
      signal
    });
    if (!isPlainObject(data) || typeof data.kind != 'string') throw fn_Ht();
    return data;
  }
  async function taskOutput(arg2, arg3, signal) {
    const {
      data
    } = await fn2(`/sessions/${encodeURIComponent(arg2)}/tasks/${encodeURIComponent(arg3)}/output`, {
      signal
    });
    if (data == null) return null;
    if (!isPlainObject(data) || typeof data.text != 'string') throw fn_Ht();
    return {
      text: data.text,
      totalBytes: typeof data.totalBytes == 'number' ? data.totalBytes : data.text.length,
      truncated: data.truncated === true
    };
  }
  async function authOverview(signal) {
    const {
      data
    } = await fn2('/auth/overview', {
      signal
    });
    if (!isPlainObject(data) || !Array.isArray(data.modes)) throw fn_Ht();
    return data;
  }
  async function authAction(arg2, arg3, method = 'POST') {
    const {
      data
    } = await fn2(`/auth/${arg2}`, {
      method,
      ...(arg3 ? {
        body: JSON.stringify(arg3)
      } : {})
    });
    return isPlainObject(data) ? data : {};
  }
  async function uploadAttachment(arg2, arg3, signal) {
    const formData = new FormData();
    formData.append(const_Xb.file, arg2, arg2.name ?? 'attachment');
    if (arg3) {
      formData.append(const_Xb.sessionId, arg3);
    }
    let value2;
    try {
      value2 = await fn(apiV1WorkbenchAttachmentsPath, {
        method: 'POST',
        body: formData,
        credentials: 'same-origin',
        cache: 'no-store',
        redirect: 'error',
        signal,
        headers: {
          ...apiHeaders(false),
          Accept: 'application/json'
        }
      });
    } catch {
      return {
        ok: false,
        error: fn_aa('NETWORK_ERROR', 'Upload failed')
      };
    }
    let value3 = null;
    try {
      value3 = await value2.json();
    } catch {}
    const value4 = fn_o8(value3);
    return value4.ok ? value4.value : {
      ok: false,
      error: fn_Zl(value2.status, value3).body
    };
  }
  async function command(arg2, arg3 = {}) {
    const value2 = {
      ...arg2,
      v: 1,
      commandId: arg3.commandId ?? uuid(),
      clientId: clientId2,
      clientKind
    };
    if (!fn_messageSend(value2).ok) return {
      ok: false,
      error: fn_aa('INVALID_COMMAND', 'Invalid workbench command')
    };
    const body = JSON.stringify(value2);
    for (let count = 0; count < 2; count++) try {
      const value3 = await fn2('/commands', {
        method: 'POST',
        body
      });
      if (value3.commandId !== value2.commandId || value3.type !== arg2.type || !isPlainObject(value3.data)) throw fn_Ht();
      return {
        ...value3,
        ...value3.data,
        ok: true
      };
    } catch (error2) {
      if (error2 instanceof Class_Ps) return {
        ok: false,
        error: error2.body
      };
      if (count === 1) return {
        ok: false,
        error: fn_wc(error2)
      };
    }
    return {
      ok: false,
      error: fn_aa('NETWORK_ERROR', 'Workbench connection failed')
    };
  }
  async function sessionLive(arg2, signal) {
    const {
        data
      } = await fn2(`/sessions/${encodeURIComponent(arg2)}`, {
        signal
      }),
      value2 = isPlainObject(data) && isPlainObject(data.live) ? data.live : null;
    return !value2 || !Array.isArray(value2.pendingApprovals) ? null : {
      pendingApprovals: value2.pendingApprovals.filter(pendingApproval => typeof pendingApproval == 'string')
    };
  }
  async function approvals(arg2, signal) {
    const {
      data
    } = await fn2(`/approvals${arg2 ? `?projectId=${encodeURIComponent(arg2)}` : ''}`, {
      signal
    });
    if (!isPlainObject(data) || !Array.isArray(data.rules)) throw fn_Ht();
    return {
      rules: data.rules,
      sites: Array.isArray(data.sites) ? data.sites : []
    };
  }
  async function get(arg2, signal) {
    const {
      data
    } = await fn2(arg2, {
      signal
    });
    return data;
  }
  async function post(arg2, arg3, signal) {
    const {
      data
    } = await fn2(arg2, {
      method: 'POST',
      body: JSON.stringify(arg3),
      signal
    });
    return data;
  }
  function fn3(arg2, arg3) {
    const uRLSearchParams = new URLSearchParams();
    if (arg2.sessionId) {
      uRLSearchParams.set('sessionId', arg2.sessionId);
    } else {
      if (arg2.projectId) {
        uRLSearchParams.set('projectId', arg2.projectId);
      } else {
        if (arg2.folderHandle) {
          uRLSearchParams.set('folderHandle', arg2.folderHandle);
        } else {
          if (arg2.rootPath) {
            uRLSearchParams.set('rootPath', arg2.rootPath);
          }
        }
      }
    }
    if (arg3?.trim()) {
      uRLSearchParams.set('q', arg3.trim());
    }
    const string = uRLSearchParams.toString();
    return string ? `?${string}` : '';
  }
  async function githubIssuesStatus(arg2, signal) {
    const {
      data
    } = await fn2(`/github/issues/status${fn3(arg2)}`, {
      signal
    });
    if (!isPlainObject(data)) throw fn_Ht();
    return {
      available: data.available === true,
      reason: typeof data.reason == 'string' ? data.reason : null,
      remoteUrl: typeof data.remoteUrl == 'string' ? data.remoteUrl : null
    };
  }
  async function githubIssues(arg2, arg3, signal) {
    const {
      data
    } = await fn2(`/github/issues${fn3(arg2, arg3)}`, {
      signal
    });
    if (!isPlainObject(data) || !isPlainObject(data.status) || !Array.isArray(data.issues)) throw fn_Ht();
    return {
      status: {
        available: data.status.available === true,
        reason: typeof data.status.reason == 'string' ? data.status.reason : null,
        remoteUrl: typeof data.status.remoteUrl == 'string' ? data.status.remoteUrl : null
      },
      issues: data.issues.filter(issue => isPlainObject(issue) && typeof issue.number == 'number' && typeof issue.title == 'string' && typeof issue.url == 'string').map(item => ({
        number: item.number,
        title: item.title,
        url: item.url,
        body: typeof item.body == 'string' ? item.body : '',
        bodyTruncated: item.bodyTruncated === true
      }))
    };
  }
  async function folderProbe(arg2, signal) {
    const {
      data
    } = await fn2('/worktrees/folder-probe', {
      method: 'POST',
      body: JSON.stringify(arg2),
      signal
    });
    if (!isPlainObject(data)) throw fn_Ht();
    const repos = Array.isArray(data.repos) ? data.repos.filter(repo => isPlainObject(repo) && typeof repo.name == 'string' && typeof repo.mtimeMs == 'number') : [];
    return {
      isRepo: data.isRepo === true,
      defaultEnabled: data.defaultEnabled === true,
      container: data.container === true,
      repos,
      truncated: data.truncated === true
    };
  }
  return {
    info,
    projects,
    sessions,
    events,
    stream,
    command,
    settings,
    runnerInfo,
    models: models2,
    sessionDefaults,
    listFiles,
    searchFiles,
    authOverview,
    authAction,
    uploadAttachment,
    diff,
    archiveCheck,
    worktreeProbe,
    folderProbe,
    taskOutput,
    sessionLive,
    approvals,
    githubIssuesStatus,
    githubIssues,
    get,
    post,
    newCommandId: uuid
  };
}
