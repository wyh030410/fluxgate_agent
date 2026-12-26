import { autoFixRequest } from "@/workbench/lib/autoFixMessage.js";
import { isPlainObject } from "@/shared/lib/routes.js";
import { EFFORT_LEVELS, PERMISSION_MODES } from "@/shared/lib/deepReviewContracts.js";
import { isCopiedSummary } from "@/shared/lib/conversationHistory.js";
import { fn_Wk } from "@/shared/lib/collabCalls.js";
import { fn_AF2, fn_xF2 } from "@/shared/lib/orchestratorState.js";
import { fn_Pf2, fn_RF } from "@/shared/lib/crossSession.js";
import { fn_remoteOutputGap } from "@/shared/lib/toolSummaries.js";
import { collabHostText, fn_Fs, fn_WF3, fn_bv, fn_od, fn_ps, fn_ui } from "@/shared/lib/collabHost.js";

const fn_zF = arg => arg === null ? null : {
  inputTokens: arg.inputTokens,
  outputTokens: arg.outputTokens,
  cacheReadTokens: arg.cacheReadTokens,
  cacheWriteTokens: arg.cacheWriteTokens
};

const fn_KF = arg => ({
  totalTokens: arg.totalTokens,
  toolUses: arg.toolUses,
  durationMs: arg.durationMs
});

const fn_vv = arg => arg.map(item => ({
  attachmentId: item.attachmentId,
  name: item.name,
  mimeType: item.mimeType,
  size: item.size
}));

// The engine is answering again (or stopped): nothing is being retried any more.
const samePath = (a, b) => typeof a === 'string' && a.replace(/\\/g, '/').toLowerCase() === b.replace(/\\/g, '/').toLowerCase();

function fn_clearRetry(arg) {
  delete arg.rateLimitQueued;
  delete arg.retry;
}

// The engine process is gone, and what it ran with it. The backend reports each of them too; a session whose
// computer went off has no such report.
function fn_endOpenTasks(arg, ts) {
  for (const item of [...arg.subagents, ...arg.backgroundTasks]) {
    if (item.status === 'running') {
      item.status = 'stopped';
      item.endedAt ??= ts;
    }
  }
}

// How a compaction went. One that keeps failing for the same reason is one row, not a list.
function fn_compactionNotice(arg, arg2) {
  const payload = arg2.payload,
    failed = payload.phase === 'failed',
    both = payload.preTokens !== null && payload.postTokens !== null,
    notice = {
      type: 'notice',
      id: arg2.id,
      level: failed ? 'warning' : 'info',
      key: failed ? 'workbench.notify.compaction_failed' : both ? 'workbench.notify.compacted' : 'workbench.notify.compacted_plain',
      text: failed ? payload.error?.trim() ?? '' : '',
      ...(both && !failed ? {
        compaction: {
          before: payload.preTokens,
          after: payload.postTokens
        }
      } : {}),
      ts: arg2.ts
    },
    last = arg.transcript.at(-1);
  if (failed && last?.type === 'notice' && last.key === notice.key && last.text === notice.text) return;
  arg.transcript.push(notice);
}

export function fn_deepReviewUpdated(arg, arg2, arg3) {
  const value = fn_remoteOutputGap(arg2.kind, arg2.payload);
  if (value) {
    arg.transcript.push({
      type: 'notice',
      id: arg2.id,
      key: value,
      level: 'info',
      text: '',
      ts: arg2.ts
    });
    return;
  }
  if (String(arg2.kind) === 'deep_review.updated') {
    const payload = arg2.payload;
    if (typeof payload.deepReviewId == 'string') {
      arg.deepReviewUpdated = {
        deepReviewId: payload.deepReviewId,
        status: typeof payload.status == 'string' ? payload.status : undefined
      };
    }
    return;
  }
  if (String(arg2.kind) === 'environment.preparing' && arg.runnerKind === 'wsl') {
    arg.preparingWsl = true;
    return;
  }
  switch (arg2.kind) {
    case 'session.created':
      break;
    case 'session.state':
      arg.state = arg2.payload.state;
      if (arg.state !== 'running' && arg.state !== 'starting') {
        fn_clearRetry(arg);
      }
      break;
    case 'session.renamed':
      arg.title = arg2.payload.title;
      break;
    case 'conversation.reset':
      arg.engine.pendingSuggestion = null;
      // The engine starts anew: it reports a goal again if it still has one.
      arg.goal = null;
      if (arg2.payload.action === 'clear') {
        // Rows that settings made (a failed change, another sign-in) belong to the old conversation too.
        arg.transcript = [];
        arg.openedPages = [];
        arg.shownFiles = [];
        arg.writing = null;
        arg.lastError = null;
      }
      arg.transcript.push({
        type: 'notice',
        id: arg2.id,
        level: 'info',
        key: null,
        text: '',
        ts: arg2.ts,
        reset: {
          resetId: arg2.payload.resetId,
          action: arg2.payload.action,
          files: arg2.payload.files?.changed ?? 0,
          copied: isCopiedSummary(arg2),
          ...(arg2.payload.action === 'summarize' ? { direction: arg2.payload.direction, summary: arg2.payload.summary ?? '' } : {})
        }
      });
      break;
    case 'session.config':
      {
        const payload = arg2.payload;
        if (arg.pendingConfig = arg.pendingConfig.filter(item => item.field !== payload.field || payload.phase !== 'requested' && payload.commandId !== null && item.commandId !== payload.commandId), payload.phase === 'requested') {
          if (payload.value === null) {
            fn_od(arg, 'pending_config_null');
          } else {
            arg.pendingConfig.push({
              field: payload.field,
              value: payload.value,
              previous: payload.previous,
              commandId: payload.commandId
            });
          }
        } else if (payload.phase === 'applied') {
          if (payload.field === 'thinking') {
            const mode = payload.value ?? 'default';
            if (mode === 'default' || mode === 'off' || mode === 'adaptive') {
              arg.thinking = {
                mode
              };
            } else {
              if (/^budget:[1-9]\d*$/.test(mode)) {
                arg.thinking = {
                  mode: 'budget',
                  budgetTokens: Number(mode.slice(7))
                };
              }
            }
          }
          if (payload.field === 'additionalDirectories' && payload.value) try {
            const additionalDirectories = JSON.parse(payload.value);
            if (Array.isArray(additionalDirectories) && additionalDirectories.every(additionalDirectory => typeof additionalDirectory == 'string')) {
              arg.additionalDirectories = additionalDirectories;
            }
          } catch {
            fn_od(arg, 'invalid_additional_directories');
          }
          if (payload.field === 'model') {
            arg.model = payload.value;
            // Another model has another limit.
            if (arg.context) arg.context = { ...arg.context, limit: null, modelWindow: null, compactAt: null };
          }
          if (payload.field === 'effort' && (payload.value === null || EFFORT_LEVELS.includes(payload.value))) {
            arg.effort = payload.value;
          }
          if (payload.field === 'ultracode') {
            arg.ultracode = payload.value === 'on';
          }
          if (payload.field === 'permissionMode' && PERMISSION_MODES.includes(payload.value)) {
            arg.permissionMode = payload.value;
          }
          if (payload.field === 'authMode') {
            if (arg.authMode !== null && payload.value !== arg.authMode) {
              arg.transcript.push({
                type: 'notice',
                id: arg2.id,
                level: 'info',
                key: 'workbench.notify.auth_switched',
                text: '',
                ts: arg2.ts
              });
            }
            arg.authMode = payload.value;
          }
        }
        if (payload.phase === 'rejected' && payload.error) {
          const lastError = {
            type: 'error',
            id: arg2.id,
            scope: 'session',
            ts: arg2.ts,
            code: payload.error.code,
            message: payload.error.message,
            hint: payload.error.hint,
            retryable: payload.error.retryable
          };
          arg.lastError = lastError;
          arg.transcript.push(lastError);
        }
        break;
      }
    case 'engine.ready':
      {
        arg.preparingWsl = false;
        const payload = arg2.payload;
        arg.engine = {
          ready: true,
          version: payload.engineVersion,
          sessionId: payload.engineSessionId,
          slashCommands: payload.slashCommands,
          skills: payload.skills,
          agents: payload.agents,
          pendingSuggestion: null,
          tools: payload.tools,
          mcpServers: payload.mcpServers,
          // Left out when the engine did not name them all at this start.
          memoryFiles: payload.memoryFiles ?? arg.engine?.memoryFiles ?? null
        };
        arg.mcpStatus = null;
        arg.model = payload.model;
        if (payload.cwd) {
          arg.cwd = payload.cwd;
        }
        if (PERMISSION_MODES.includes(payload.permissionMode)) {
          arg.permissionMode = payload.permissionMode;
        }
        break;
      }
    case 'engine.commands':
      arg.engineCommands = arg2.payload.commands;
      break;
    case 'mcp.status':
      arg.mcpStatus = arg2.payload.servers;
      break;
    case 'engine.retry':
      {
        const payload = arg2.payload,
          sent = Date.parse(arg2.ts);
        fn_clearRetry(arg);
        if (payload.httpStatus === 429 || payload.code === 'RATE_LIMITED') {
          arg.rateLimitQueued = true;
        }
        arg.retry = {
          attempt: payload.attempt,
          maxRetries: payload.maxRetries,
          until: (Number.isFinite(sent) ? sent : Date.now()) + payload.delayMs,
          code: payload.code,
          httpStatus: payload.httpStatus,
          noResponse: payload.noResponse === true
        };
        break;
      }
    case 'engine.exited':
      fn_clearRetry(arg);
      arg.engine.ready = false;
      if (arg.writing) arg.writing = { ...arg.writing, state: 'unsaved' };
      // An open goal stays: the next engine goes on with it.
      if (arg.context?.compaction === 'running') {
        arg.context.compaction = 'idle';
      }
      fn_endOpenTasks(arg, arg2.ts);
      fn_bv(arg);
      break;
    case 'turn.started':
      {
        fn_clearRetry(arg);
        arg.turnId = arg2.turnId;
        arg.lastError = null;
        arg.engine.pendingSuggestion = null;
        const value2 = arg2.payload.userMessageId ? fn_ps(arg, 'user', arg2.payload.userMessageId) : undefined;
        if (value2) {
          value2.delivered = true;
        }
        break;
      }
    case 'turn.completed':
      {
        fn_clearRetry(arg);
        if (arg.writing) arg.writing = { ...arg.writing, state: 'unsaved' };
        const payload = arg2.payload;
        if (arg.context?.compaction === 'running') {
          arg.context.compaction = 'idle';
        }
        if (fn_bv(arg), arg.turnId = null, arg.transcript.push({
          type: 'turn',
          id: arg2.turnId ?? arg2.id,
          stopReason: payload.stopReason,
          durationMs: payload.durationMs,
          usage: fn_zF(payload.usage),
          costUsd: payload.costUsd,
          errorCode: payload.errorCode,
          ts: arg2.ts
        }), payload.stopReason === 'interrupted' || payload.stopReason === 'error') {
          for (const item of arg.transcript) {
            if (item.type === 'tool' && item.parentToolUseId === null && ['pending_input', 'running', 'waiting_approval'].includes(item.status)) {
              item.status = payload.stopReason === 'interrupted' ? 'interrupted' : 'error';
              fn_Fs(arg, item);
            }
            if (item.type === 'permission' && item.status === 'pending') {
              item.status = 'cancelled';
              item.decision = null;
              item.resolvedAt = arg2.ts;
            }
          }
          arg.pendingApprovals = [];
        }
        break;
      }
    case 'message.user':
      {
        const payload = arg2.payload;
        arg.engine.pendingSuggestion = null;
        const autoFix = autoFixRequest(payload.text);
        const brief = fn_AF2(payload.text, payload.taskBrief?.taskId ?? (payload.client.kind === 'automation' ? fn_xF2(payload.client.clientId) : null), payload.taskBrief?.originSessionId);
        if (!fn_ps(arg, 'user', payload.messageId)) {
          arg.transcript.push({
            type: 'user',
            id: payload.messageId,
            text: brief?.body ?? payload.text,
            ...(brief ? {
              brief
            } : {}),
            ...(payload.client?.clientId === collabHostText ? {
              fromCollabHost: true
            } : {}),
            ...(autoFix ? {
              autoFix
            } : {}),
            attachments: fn_vv(payload.attachments),
            mentions: payload.mentions.map(mention => ({
              path: mention.path
            })),
            delivery: payload.delivery,
            priority: payload.priority,
            delivered: false,
            ts: arg2.ts
          });
        }
        break;
      }
    case 'message.delivered':
      {
        const value2 = fn_ps(arg, 'user', arg2.payload.messageId);
        if (value2) {
          value2.delivered = true;
        }
        break;
      }
    case 'queue.updated':
      arg.queue = arg2.payload.items.map(item => ({
        itemId: item.itemId,
        text: item.text,
        attachments: fn_vv(item.attachments),
        mentions: item.mentions.map(mention => ({
          path: mention.path
        })),
        createdAt: item.createdAt,
        client: {
          clientId: item.client.clientId,
          kind: item.client.kind
        }
      }));
      break;
    case 'assistant.delta':
    case 'thinking.delta':
      {
        fn_clearRetry(arg);
        const payload = arg2.payload,
          type = arg2.kind === 'assistant.delta' ? 'assistant' : 'thinking',
          id = `${payload.messageId}:${payload.blockIndex}`,
          value2 = fn_ps(arg, type, id);
        if (value2) {
          if (!arg3.has(`${type}:${id}`)) {
            value2.text += payload.text;
            value2.streaming = true;
          }
        } else {
          if (type === 'assistant') {
            arg.transcript.push({
              type,
              id,
              messageId: payload.messageId,
              text: payload.text,
              streaming: true,
              parentToolUseId: null,
              ts: arg2.ts
            });
          } else {
            arg.transcript.push({
              type,
              id,
              messageId: payload.messageId,
              text: payload.text,
              streaming: true,
              parentToolUseId: null,
              ts: arg2.ts
            });
          }
        }
        break;
      }
    case 'assistant.message':
    case 'thinking.message':
      {
        fn_clearRetry(arg);
        const payload = arg2.payload,
          type = arg2.kind === 'assistant.message' ? 'assistant' : 'thinking',
          id = `${payload.messageId}:${payload.blockIndex}`;
        arg3.add(`${type}:${id}`);
        const value2 = fn_ps(arg, type, id);
        if (value2) {
          value2.text = payload.text;
          value2.streaming = false;
          value2.parentToolUseId = payload.parentToolUseId;
        } else {
          if (type === 'assistant') {
            arg.transcript.push({
              type,
              id,
              messageId: payload.messageId,
              text: payload.text,
              streaming: false,
              parentToolUseId: payload.parentToolUseId,
              ts: arg2.ts
            });
          } else {
            arg.transcript.push({
              type,
              id,
              messageId: payload.messageId,
              text: payload.text,
              streaming: false,
              parentToolUseId: payload.parentToolUseId,
              ts: arg2.ts
            });
          }
        }
        break;
      }
    case 'message.retracted':
      {
        // A reply that was refused and is being answered again: what was shown of it goes.
        const payload = arg2.payload,
          blocks = new Set(payload.blocks.map(block => `${block.messageId}:${block.blockIndex}`)),
          tools = new Set(payload.toolUseIds),
          gone = item => (item.type === 'assistant' || item.type === 'thinking') && blocks.has(item.id) || item.type === 'tool' && tools.has(item.id) || item.type === 'permission' && !!item.toolUseId && tools.has(item.toolUseId);
        for (const cards of ['openedPages', 'shownFiles']) if (arg[cards]) arg[cards] = arg[cards].filter(card => !tools.has(card.toolUseId));
        if (arg.writing && tools.has(arg.writing.toolUseId)) arg.writing = null;
        const removed = arg.transcript.filter(gone);
        if (!removed.length) break;
        arg.transcript = arg.transcript.filter(item => !gone(item));
        const ids = new Set(removed.map(item => item.id));
        arg.pendingApprovals = arg.pendingApprovals.filter(id => !ids.has(id));
        arg.activity = arg.activity.filter(item => !ids.has(item.id));
        break;
      }
    case 'loop.updated':
      arg.loop = arg2.payload.loop && {
        ...arg2.payload.loop
      };
      break;
    case 'goal.updated':
      arg.goal = arg2.payload.goal && {
        ...arg2.payload.goal
      };
      break;
    case 'tool.started':
      {
        fn_clearRetry(arg);
        const value2 = fn_ui(arg, arg2.payload.toolUseId, arg2.ts, arg2.payload.name);
        value2.parentToolUseId = arg2.payload.parentToolUseId;
        fn_Fs(arg, value2);
        break;
      }
    case 'tool.input':
      {
        const payload = arg2.payload,
          value2 = fn_ui(arg, payload.toolUseId, arg2.ts, payload.name);
        value2.input = isPlainObject(payload.input) ? payload.input : null;
        value2.parentToolUseId = payload.parentToolUseId;
        if (arg.writing?.toolUseId === payload.toolUseId && typeof payload.input?.content === 'string') arg.writing = { ...arg.writing, text: payload.input.content, partial: false };
        if (value2.status === 'pending_input') {
          value2.status = 'running';
        }
        fn_Fs(arg, value2);
        break;
      }
    case 'tool.progress':
      {
        if (fn_Pf2(arg2.payload.toolUseId)) {
          const value3 = fn_ps(arg, 'tool', fn_RF(arg2.payload.toolUseId));
          if (value3) {
            value3.elapsedSeconds = arg2.payload.elapsedSeconds;
            fn_Fs(arg, value3);
          }
          break;
        }
        const value2 = fn_ui(arg, arg2.payload.toolUseId, arg2.ts);
        value2.elapsedSeconds = arg2.payload.elapsedSeconds;
        fn_Fs(arg, value2);
        break;
      }
    case 'tool.result':
      {
        const payload = arg2.payload,
          value2 = fn_ui(arg, payload.toolUseId, arg2.ts);
        value2.result = {
          content: payload.content,
          isError: payload.isError,
          truncated: payload.truncated,
          diff: payload.diff ?? null,
          images: payload.images ?? []
        };
        if (value2.status !== 'denied' && value2.status !== 'interrupted') {
          value2.status = payload.isError ? 'error' : 'ok';
        }
        if (arg.writing) {
          const own = arg.writing.toolUseId === payload.toolUseId;
          // Another way that worked replaces a text that did not get into the file.
          if (!payload.isError && (own || ['Write', 'Edit', 'MultiEdit'].includes(value2.name) && samePath(value2.input?.file_path, arg.writing.path))) arg.writing = null;
          else if (own) arg.writing = { ...arg.writing, state: 'failed' };
        }
        value2.parentToolUseId = payload.parentToolUseId;
        fn_Fs(arg, value2);
        break;
      }
    case 'tool.denied':
      {
        const {
            toolUseId,
            toolName,
            ...denial
          } = arg2.payload,
          value2 = fn_ui(arg, toolUseId, arg2.ts, toolName);
        value2.denial = denial;
        value2.status = 'denied';
        if (arg.writing?.toolUseId === toolUseId) arg.writing = { ...arg.writing, state: 'failed' };
        fn_Fs(arg, value2);
        break;
      }
    case 'permission.requested':
      {
        const payload = arg2.payload;
        if (fn_ps(arg, 'permission', payload.requestId)) break;
        const risk = payload.risk,
          alwaysRules = Array.isArray(payload.alwaysRules) ? payload.alwaysRules.filter(alwaysRule => typeof alwaysRule == 'string') : null;
        if (arg.transcript.push({
          type: 'permission',
          id: payload.requestId,
          kind: payload.kind,
          toolName: payload.toolName,
          toolUseId: payload.toolUseId,
          input: isPlainObject(payload.input) ? payload.input : null,
          title: payload.title,
          description: payload.description,
          blockedPath: payload.blockedPath,
          decisionReason: payload.decisionReason,
          suggestions: payload.suggestions,
          alwaysRules,
          risk: risk === 'normal' || risk === 'dangerous' || risk === 'outside_workspace' ? risk : null,
          site: payload.site ?? null,
          siteReason: payload.site ? payload.siteReason ?? 'unapproved_site' : null,
          sessionGrant: payload.sessionGrant ?? null,
          folderGrant: payload.folderGrant ?? null,
          defaultToNo: payload.defaultToNo === true,
          askRule: payload.askRule ?? null,
          agentId: payload.agentId ?? null,
          message: null,
          response: null,
          siteScopes: payload.siteScopes ?? null,
          status: 'pending',
          decision: null,
          scope: null,
          resolvedBy: null,
          resolvedAt: null,
          ts: arg2.ts
        }), arg.pendingApprovals.push(payload.requestId), payload.toolUseId) {
          const value2 = fn_ui(arg, payload.toolUseId, arg2.ts, payload.toolName);
          value2.permissionRequestId = payload.requestId;
          value2.status = 'waiting_approval';
          fn_Fs(arg, value2);
        }
        break;
      }
    case 'permission.resolved':
      {
        const payload = arg2.payload,
          value2 = fn_ps(arg, 'permission', payload.requestId);
        if (!value2) break;
        if (value2.status = payload.decision === 'allow' ? 'allowed' : payload.decision === 'deny' ? 'denied' : 'cancelled', payload.answers && (value2.answers = {
          ...payload.answers
        }), value2.message = payload.message, value2.response = payload.response ?? null, value2.decision = payload.decision === 'cancelled' ? null : payload.decision, value2.scope = payload.scope, value2.resolvedAt = payload.resolvedAt, value2.resolvedBy = payload.resolvedBy.clientId === null ? null : {
          clientId: payload.resolvedBy.clientId,
          clientKind: payload.resolvedBy.kind
        }, arg.pendingApprovals = arg.pendingApprovals.filter(pendingApproval => pendingApproval !== payload.requestId), value2.toolUseId) {
          const value3 = fn_ui(arg, value2.toolUseId, arg2.ts);
          if (!value3.result) {
            value3.status = payload.decision === 'allow' ? 'running' : payload.decision === 'deny' ? 'denied' : 'interrupted';
          }
          fn_Fs(arg, value3);
        }
        break;
      }
    case 'tasks.updated':
      {
        const tasks = arg2.payload.items.map(item => ({
            id: item.id,
            content: item.content,
            activeForm: item.activeForm,
            status: item.status
          })),
          tokens = typeof arg2.payload.tokens == 'number' && Number.isFinite(arg2.payload.tokens) ? arg2.payload.tokens : undefined;
        arg.tasks = tasks;
        const toolUseId = arg2.payload.toolUseId ?? null,
          turnId = arg2.turnId ?? null,
          turnBoundary = fn_WF3(arg),
          value2 = arg.taskLists ??= [],
          value3 = value2[value2.length - 1];
        if (value3 && value3.turnBoundary === turnBoundary && (turnId === null || value3.turnId === null || value3.turnId === turnId) && value3) {
          value3.items = tasks.map(task => ({
            ...task
          }));
          value3.updatedAt = arg2.ts;
          if (toolUseId) {
            value3.toolUseId = toolUseId;
          }
          if (turnId && !value3.turnId) {
            value3.turnId = turnId;
          }
          if (tokens !== undefined) {
            value3.tokens = tokens;
          }
        } else {
          if (tasks.length > 0) {
            value2.push({
              id: toolUseId || turnId || arg2.id,
              turnId,
              toolUseId,
              items: tasks.map(task => ({
                ...task
              })),
              ...(tokens !== undefined ? {
                tokens
              } : {}),
              createdAt: arg2.ts,
              updatedAt: arg2.ts,
              turnBoundary
            });
          }
        }
        break;
      }
    case 'subagent.started':
      {
        const payload = arg2.payload;
        const known = arg.subagents.find(subagent => subagent.taskId === payload.taskId);
        if (known) {
          // A resumed agent keeps its task id.
          if (known.status !== 'running') {
            known.status = 'running';
            known.endedAt = null;
            known.lastToolName = null;
            known.background = payload.background;
          } else if (payload.background) {
            // The user moved it to the background.
            known.background = true;
          }
          break;
        }
        arg.subagents.push({
          taskId: payload.taskId,
          toolUseId: payload.toolUseId,
          description: payload.description,
          agentType: payload.subagentType,
          startedAt: arg2.ts,
          endedAt: null,
          background: payload.background,
          status: 'running',
          summary: null,
          lastToolName: null,
          usage: null,
          parentTaskId: payload.parentTaskId,
          outputFile: null
        });
        break;
      }
    case 'subagent.output':
    case 'subagent.ended':
      {
        const payload = arg2.payload,
          value2 = arg.subagents.find(subagent => subagent.taskId === payload.taskId);
        if (value2) {
          if (payload.summary !== null) {
            value2.summary = payload.summary;
          }
          if (payload.usage !== null) {
            value2.usage = fn_KF(payload.usage);
          }
          if (arg2.kind === 'subagent.output') {
            value2.lastToolName = payload.lastToolName ?? value2.lastToolName ?? null;
          }
          if (arg2.kind === 'subagent.ended') {
            value2.status = arg2.payload.status;
            value2.endedAt ??= arg2.ts;
            if (arg2.payload.outputFile !== null) {
              value2.outputFile = arg2.payload.outputFile;
            }
          }
        }
        break;
      }
    case 'background.task':
      {
        const payload = arg2.payload,
          index = arg.backgroundTasks.findIndex(backgroundTask => backgroundTask.taskId === payload.taskId),
          value2 = index < 0 ? null : arg.backgroundTasks[index],
          value3 = {
            taskId: payload.taskId,
            taskType: payload.taskType,
            status: payload.status,
            description: payload.description || value2?.description || '',
            startedAt: value2?.startedAt ?? (payload.status === 'running' ? arg2.ts : null),
            endedAt: (payload.status === 'running' ? null : value2?.endedAt) ?? (payload.status === 'completed' || payload.status === 'failed' || payload.status === 'stopped' ? arg2.ts : null),
            outputFile: payload.outputFile ?? value2?.outputFile ?? null,
            toolUseId: payload.toolUseId ?? value2?.toolUseId ?? null,
            parentTaskId: payload.parentTaskId ?? value2?.parentTaskId ?? null
          };
        if (index < 0) {
          arg.backgroundTasks.push(value3);
        } else {
          arg.backgroundTasks[index] = value3;
        }
        break;
      }
    case 'context.usage':
      {
        const payload = arg2.payload, before = arg.context, turn = payload.source === 'turn';
        // A turn reports its total against all the model can hold; what counts is the limit the engine compacts for.
        const limit = turn && before?.limit ? Math.min(before.limit, payload.contextWindow ?? Infinity) : payload.contextWindow;
        arg.context = {
          usedTokens: payload.usedTokens,
          contextWindow: limit,
          percent: limit === payload.contextWindow || !limit || payload.usedTokens === null ? payload.percent : Math.round(payload.usedTokens / limit * 1000) / 10,
          categories: turn && !payload.categories.length ? before?.categories ?? [] : payload.categories.map(category => ({ ...category })),
          source: payload.source,
          compaction: arg.context?.compaction ?? 'idle',
          compactedAt: arg.context?.compactedAt ?? null,
          modelWindow: (turn ? payload.contextWindow : null) ?? before?.modelWindow ?? null,
          // These stay as the last report said.
          limit: turn ? before?.limit ?? null : payload.contextWindow,
          reportId: turn ? before?.reportId ?? null : arg2.id,
          autoCompact: turn ? before?.autoCompact ?? null : payload.autoCompact ?? null,
          compactAt: turn ? before?.compactAt ?? null : payload.compactAt ?? null,
          groups: turn ? before?.groups ?? [] : payload.groups ?? []
        };
        break;
      }
    case 'context.compaction':
      {
        arg.context ??= {
          usedTokens: null,
          contextWindow: null,
          percent: null,
          categories: [],
          source: 'engine_report',
          compaction: 'idle'
        };
        arg.context.compaction = arg2.payload.phase === 'started' ? 'running' : arg2.payload.phase === 'failed' ? 'failed' : 'idle';
        if (arg2.payload.phase === 'completed') arg.context.compactedAt = arg2.ts;
        if (arg2.payload.phase !== 'started') {
          fn_compactionNotice(arg, arg2);
        }
        break;
      }
    case 'prompt.suggestion':
      arg.engine.pendingSuggestion = arg2.payload.text.trim() || null;
      break;
    case 'error':
      {
        fn_clearRetry(arg);
        arg.preparingWsl = false;
        const payload = arg2.payload,
          lastError = {
            type: 'error',
            id: arg2.id,
            code: payload.code,
            message: payload.message,
            hint: payload.hint,
            retryable: payload.retryable,
            scope: payload.scope,
            ts: arg2.ts
          };
        arg.lastError = lastError;
        arg.transcript.push(lastError);
        break;
      }
    case 'notification':
      // Bookkeeping of the backend: the turn goes on when the session is opened (resumed_after_restart).
      if (arg2.payload.key === 'interrupted_by_quit') break;
      arg.transcript.push({
        type: 'notice',
        id: arg2.id,
        level: arg2.payload.level,
        key: arg2.payload.key || null,
        text: arg2.payload.text,
        ...(arg2.payload.params ? {
          params: arg2.payload.params
        } : {}),
        ...(arg2.payload.memories ? { memories: arg2.payload.memories } : {}),
        ts: arg2.ts
      });
      break;
    case 'diff.stats':
      {
        const payload = arg2.payload;
        arg.diff = {
          baseRef: payload.baseRef,
          branch: payload.branch ?? null,
          files: payload.totals.files,
          additions: payload.totals.additions,
          deletions: payload.totals.deletions,
          truncated: payload.truncated,
          version: payload.version ?? null
        };
        break;
      }
    // The text of a document while Claude writes it: `text` begins at the beginning unless `partial`.
    case 'tool.writing':
      {
        const { toolUseId, path, offset, text } = arg2.payload, before = arg.writing?.toolUseId === toolUseId ? arg.writing : null;
        if (before && (before.partial || offset !== before.text.length) || !before && offset) arg.writing = { toolUseId, path, text: '', partial: true, state: 'writing' };
        else arg.writing = { toolUseId, path, text: (before?.text ?? '') + text, partial: false, state: 'writing' };
        break;
      }
    case 'file.edited':
      arg.editedFiles = { ...arg.editedFiles, [arg2.payload.path]: !arg2.payload.seen };
      break;
    case 'file.shown':
      (arg.shownFiles ??= []).push({
        ...arg2.payload,
        ts: arg2.ts
      });
      break;
    case 'page.opened':
      (arg.openedPages ??= []).push({
        ...arg2.payload,
        ts: arg2.ts
      });
      break;
    case 'preview.server':
      {
        const payload = arg2.payload,
          index = arg.previewServers.findIndex(previewServer => previewServer.serverId === payload.serverId),
          value2 = index < 0 ? null : arg.previewServers[index],
          value3 = !value2 || !!(payload.toolUseId && value2.toolUseId && payload.toolUseId !== value2.toolUseId),
          value4 = {
            serverId: payload.serverId,
            status: payload.status,
            url: payload.url,
            port: payload.port,
            name: payload.name ?? null,
            command: payload.command,
            source: payload.source,
            exitCode: payload.exitCode,
            error: payload.error ?? null,
            ...(payload.preferredPort !== undefined ? {
              preferredPort: payload.preferredPort
            } : value2?.preferredPort !== undefined ? {
              preferredPort: value2.preferredPort
            } : {}),
            ...(payload.attached !== undefined ? {
              attached: payload.attached
            } : value2?.attached !== undefined ? {
              attached: value2.attached
            } : {}),
            toolUseId: payload.toolUseId ?? (value3 ? null : value2?.toolUseId ?? null),
            startedAt: value3 ? arg2.ts : value2?.startedAt ?? arg2.ts,
            updatedAt: arg2.ts
          };
        if (index < 0) {
          arg.previewServers.push(value4);
        } else {
          arg.previewServers[index] = value4;
        }
        break;
      }
    case 'collab.config.updated':
      arg.collabConfig = arg2.payload.config;
      break;
    case 'collab.call.updated':
      {
        const value2 = arg.collabCalls ??= [],
          index = value2.findIndex(item => item.id === arg2.payload.call.id);
        if (index < 0) {
          value2.push(arg2.payload.call);
        } else {
          value2[index] = arg2.payload.call;
        }
        break;
      }
    case 'collab.decisions.updated':
      {
        const value2 = arg.collabDecisions ??= [],
          index = value2.findIndex(item => item.id === arg2.payload.report.id);
        if (index < 0) {
          value2.push(arg2.payload.report);
        } else {
          value2[index] = arg2.payload.report;
        }
        break;
      }
    case 'collab.permission.updated':
      {
        const value2 = arg.collabGrants ??= [],
          index = value2.findIndex(item => item.id === arg2.payload.grant.id);
        if (index < 0) {
          value2.push(arg2.payload.grant);
        } else {
          value2[index] = arg2.payload.grant;
        }
        break;
      }
    case 'collab.usage.updated':
      arg.collabUsage = arg2.payload.usage;
      break;
    case 'workspace.changed':
      break;
    case 'side.created':
    case 'side.state':
    case 'side.message':
    case 'side.output':
    case 'side.closed':
      break;
    case 'shell.command':
      {
        const payload = arg2.payload;
        if ((arg.shellCommands ??= []).push(payload), !arg.transcript.some(item => item.type === 'tool' && item.id === payload.commandId)) {
          const timedOut = payload.timedOut || payload.exitCode !== null && payload.exitCode !== 0;
          arg.transcript.push({
            type: 'tool',
            id: payload.commandId,
            name: 'Bash',
            input: {
              command: payload.command
            },
            status: timedOut ? 'error' : 'ok',
            elapsedSeconds: Math.round(payload.durationMs / 100) / 10,
            result: {
              content: payload.output,
              isError: timedOut,
              truncated: false
            },
            parentToolUseId: null,
            permissionRequestId: null,
            ts: arg2.ts
          });
        }
        break;
      }
    case 'review.updated':
      arg.reviewUpdated = arg2.payload;
      break;
    case 'session.status':
      arg.statusLabel = arg2.payload;
      break;
    case 'turn.summary':
      (arg.summaries ??= []).push(arg2.payload);
      break;
    case 'task.spawned':
      {
        const value2 = arg.offeredTasks ??= [],
          value3 = arg.offeredTaskTimes ??= {};
        if (!value3[arg2.payload.taskId]) {
          value3[arg2.payload.taskId] = arg2.ts;
        }
        const index = value2.findIndex(item => item.taskId === arg2.payload.taskId);
        if (index < 0) {
          value2.push(arg2.payload);
        } else {
          value2[index] = arg2.payload;
        }
        break;
      }
    case 'collab.config.updated':
      {
        arg.collabConfig = structuredClone(arg2.payload.config);
        break;
      }
    case 'collab.call.updated':
      {
        const value2 = arg.collabCalls ??= [],
          value3 = structuredClone(arg2.payload.call),
          index = value2.findIndex(item => item.id === value3.id);
        if (index < 0) {
          value2.push(value3);
        } else {
          value2[index] = value3;
        }
        break;
      }
    case 'collab.decisions.updated':
      {
        const value2 = arg.collabDecisions ??= [],
          value3 = structuredClone(arg2.payload.report);
        value3.items = fn_Wk(value3.items);
        const index = value2.findIndex(item => item.id === value3.id);
        if (index < 0) {
          value2.push(value3);
        } else {
          value2[index] = value3;
        }
        break;
      }
    case 'collab.permission.updated':
      {
        const value2 = arg.collabGrants ??= [],
          value3 = structuredClone(arg2.payload.grant),
          index = value2.findIndex(item => item.id === value3.id);
        if (index < 0) {
          value2.push(value3);
        } else {
          value2[index] = value3;
        }
        break;
      }
    case 'collab.usage.updated':
      {
        arg.collabUsage = structuredClone(arg2.payload.usage);
        break;
      }
  }
}
