import { computed, reactive, ref, shallowRef, watch } from "vue";
import { fluxgate } from "@/shared/lib/collabConfig.js";
import { fn_zN2 } from "@/shared/lib/engineContracts.js";
import { const_turnStarted } from "@/shared/lib/eventContracts.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { fn_kK, fn_wK2 } from "@/shared/lib/dialogStack.js";
import { fn_Br } from "@/ssh/lib/workbenchUiState.js";
import { buildSlashCommands, resolveSlash } from "@/workbench/lib/slashCommands.js";
import { availableActions, runSlashAction } from "@/workbench/lib/slashActions.js";
import { createMentionSearch } from "@/workbench/lib/mentionSearch.js";
import { promptEntries } from "@/workbench/lib/promptHistory.js";
import { assistantReplies } from "@/workbench/lib/sessionText.js";
import { elementRefKey, fn__h, fn_gh, fn_previewServersElementRefStaleNavigated, fn_ti } from "@/workbench/lib/previewServers.js";
import { errorCode, fn_Dl, fn_Ml } from "@/workbench/lib/attachments.js";
import { failedMessage } from "@/workbench/lib/errorActions.js";
import { fn_ao } from "@/workbench/lib/newSessionDraft.js";
import { useFolderSetup } from "@/workbench/lib/folderSetup.js";
import { fn_oC } from "@/workbench/lib/deepReviewModel.js";
import { fn_JS2 } from "@/workbench/lib/sessionFolders.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { canLoop, parseLoop, wantsStop } from "@/workbench/lib/loop.js";
import { useRewind } from "@/workbench/lib/rewind.js";

const set4 = new Set(['side.created', 'side.state', 'side.message', 'side.output', 'side.closed']);

const set5 = new Set(const_turnStarted);

const const_Pi4 = 400;

function fn_Ro(arg) {
  return arg && typeof arg == 'object' && !Array.isArray(arg) ? arg : null;
}

const fn_Lt = arg => typeof arg == 'string' ? arg : null;

function fn_fP() {
  return {
    sides: {}
  };
}

function fn_vP(arg, mainSessionId, sideId) {
  let value = arg.sides[sideId];
  return value || (value = {
    sideId,
    mainSessionId,
    title: '',
    atMessageId: null,
    state: 'idle',
    closedReason: null,
    messages: []
  }, arg.sides[sideId] = value), value;
}

function fn_xs2(arg, arg2) {
  const index = arg.messages.findIndex(message => message.id === arg2.id && message.role === arg2.role);
  if (index >= 0) {
    arg.messages[index] = arg2;
  } else {
    arg.messages.push(arg2);
    if (arg.messages.length > const_Pi4) {
      arg.messages.splice(0, arg.messages.length - const_Pi4);
    }
  }
}

/** What the side panel shows of the notices: a declined answer, and who answered instead. */
const SIDE_NOTICES = new Set(['refusal_fallback', 'refusal_no_fallback', 'safeguards_retry', 'engine_info']);

function fn_assistantDelta(arg, arg2, arg3, id) {
  switch (arg2) {
    case 'assistant.delta':
      {
        const id2 = `${fn_Lt(arg3.messageId) ?? ''}:${String(arg3.blockIndex ?? 0)}`,
          value = arg.messages.find(message => message.id === id2 && message.role === 'assistant');
        if (value?.streaming === false) return;
        fn_xs2(arg, {
          id: id2,
          role: 'assistant',
          text: (value?.text ?? '') + (fn_Lt(arg3.text) ?? ''),
          streaming: true
        });
        return;
      }
    case 'assistant.message':
      {
        const id2 = `${fn_Lt(arg3.messageId) ?? ''}:${String(arg3.blockIndex ?? 0)}`;
        fn_xs2(arg, {
          id: id2,
          role: 'assistant',
          text: fn_Lt(arg3.text) ?? '',
          streaming: false
        });
        return;
      }
    case 'tool.started':
      {
        const id2 = fn_Lt(arg3.toolUseId);
        if (id2) {
          fn_xs2(arg, {
            id: id2,
            role: 'tool',
            text: fn_Lt(arg3.name) ?? '',
            streaming: true
          });
        }
        return;
      }
    case 'tool.result':
      {
        const value = fn_Lt(arg3.toolUseId),
          value2 = value ? arg.messages.find(message => message.id === value && message.role === 'tool') : null;
        if (value2) {
          fn_xs2(arg, {
            ...value2,
            streaming: false
          });
        }
        return;
      }
    case 'error':
      {
        fn_xs2(arg, {
          id,
          role: 'error',
          text: fn_Lt(arg3.message) ?? fn_Lt(arg3.code) ?? '',
          streaming: false
        });
        return;
      }
    case 'message.retracted':
      {
        // A declined answer goes, as in the conversation.
        const gone = new Set([...arg3.blocks.map(block => `${block.messageId}:${block.blockIndex}`), ...arg3.toolUseIds]);
        arg.messages = arg.messages.filter(message => message.role !== 'assistant' && message.role !== 'tool' || !gone.has(message.id));
        return;
      }
    case 'notification':
      {
        if (SIDE_NOTICES.has(arg3.key)) {
          fn_xs2(arg, {
            id,
            role: 'notice',
            text: arg3.params ? '' : fn_Lt(arg3.text) ?? '',
            key: arg3.key,
            params: arg3.params,
            streaming: false
          });
        }
        return;
      }
    case 'turn.completed':
      {
        for (const message of arg.messages) {
          message.streaming = false;
        }
        return;
      }
  }
}

function fn_sideClosed(arg, arg2, arg3, arg4) {
  let value = false;
  for (const item of arg3) {
    const value2 = fn_Ro(item);
    if (!value2 || typeof value2.kind != 'string' || !set4.has(value2.kind) || value2.sessionId !== arg2) continue;
    const value3 = fn_Lt(value2.id);
    if (!value3 || arg4.has(value3)) continue;
    arg4.add(value3);
    const value4 = fn_Ro(value2.payload),
      value5 = value4 ? fn_Lt(value4.sideId) : null;
    if (!value4 || !value5) continue;
    if (value = true, value2.kind === 'side.closed') {
      const value7 = arg.sides[value5];
      if (value7) {
        value7.state = 'closed';
        value7.closedReason = fn_Lt(value4.reason) ?? 'user';
        for (const message of value7.messages) {
          message.streaming = false;
        }
      }
      continue;
    }
    const value6 = fn_vP(arg, arg2, value5);
    if (value2.kind === 'side.created') {
      value6.title = fn_Lt(value4.title) ?? value6.title;
      value6.atMessageId = fn_Lt(value4.atMessageId);
    } else if (value2.kind === 'side.state') {
      const state2 = fn_Lt(value4.state);
      if (state2 === 'idle' || state2 === 'running' || state2 === 'closed') {
        value6.state = state2;
      }
    } else if (value2.kind === 'side.message') {
      const id = fn_Lt(value4.messageId);
      if (id) {
        fn_xs2(value6, {
          id,
          role: 'user',
          text: fn_Lt(value4.text) ?? '',
          streaming: false
        });
      }
    } else if (value2.kind === 'side.output') {
      const value7 = fn_Lt(value4.kind),
        value8 = fn_Ro(value4.payload);
      if (value7 && set5.has(value7) && value8) {
        fn_assistantDelta(value6, value7, value8, value3);
      }
    }
  }
  return value;
}

function fn_mP(arg, arg2) {
  return Object.values(arg.sides).filter(item => item.mainSessionId === arg2 && item.closedReason === null);
}

function fn_bP(arg, arg2) {
  delete arg.sides[arg2];
}

const state = reactive(fn_fP());

const map = new Map();

const const_wP2 = {
  state,
  handleEvents(arg, arg2) {
    let set21 = map.get(arg);
    if (!set21) {
      set21 = new Set();
      map.set(arg, set21);
    }
    fn_sideClosed(state, arg, arg2, set21);
    if (set21.size > 5000) {
      map.set(arg, new Set([...set21].slice(-2000)));
    }
  },
  get: arg => arg ? state.sides[arg] ?? null : null,
  openOf: arg => fn_mP(state, arg),
  drop: arg => fn_bP(state, arg)
};

export function fn_Sd() {
  return const_wP2;
}

const set6 = new Set(['允许', '同意', '可以', '好', 'yes', 'ok']);

const set7 = new Set(['拒绝', '不', 'no']);

const const_yP2 = /[。！!？?.,，、~～…]+$/u;

function fn__P(arg) {
  const value = arg.trim();
  return value ? value.replace(const_yP2, '').trim().toLowerCase() : '';
}

function fn_SP(arg, arg2 = {}) {
  if (arg2.hasAttachments || arg2.hasElementRefs) return null;
  const value = fn__P(arg);
  return value ? set6.has(value) ? 'allow' : set7.has(value) ? 'deny' : null : null;
}

/** The waiting question a message without files answers, or null. `expired(item)`: the engine no longer waits for it. */
export function pendingQuestion(transcript, message, expired) {
  const text = message.text.trim();
  if (!text || text.length > 10000 || message.attachmentIds.length) return null;
  return transcript?.find(item => item.type === 'permission' && item.kind === 'question' && !item.site && item.status === 'pending' && !expired(item)) ?? null;
}

export function fn_xd(arg) {
  if (arg.pendingApprovalIds.length === 0) return {
    kind: 'passthrough'
  };
  const value = fn_SP(arg.text, {
    hasAttachments: arg.hasAttachments,
    hasElementRefs: arg.hasElementRefs
  });
  if (!value) return {
    kind: 'passthrough'
  };
  if (arg.pendingApprovalIds.length === 1) {
    const requestId = arg.pendingApprovalIds[0];
    return value === 'allow' ? {
      kind: 'respond',
      requestId,
      decision: 'allow',
      scope: 'once'
    } : {
      kind: 'respond',
      requestId,
      decision: 'deny'
    };
  }
  return {
    kind: 'ambiguous',
    count: arg.pendingApprovalIds.length
  };
}

const httpsGitLfsComKey = 'https://git-lfs.com';

let const_CP3 = 0;

const const_Ia = reactive({});

const const_fs5 = reactive({});

export function fn_SP2(arg, arg2) {
  const value = {
    ...arg2,
    status: 'sending',
    serverMessageId: null,
    errorCode: null,
    errorMessage: null,
    priorUserIds: new Set(arg2.priorUserIds ?? [])
  };
  return const_fs5[arg] = value, value;
}

export function fn_IP(arg, serverMessageId = null) {
  const value = const_fs5[arg];
  if (value) {
    value.status = 'sent';
    if (serverMessageId) {
      value.serverMessageId = serverMessageId;
    }
    value.errorCode = null;
    value.errorMessage = null;
  }
}

export function fn_PP(arg, arg2) {
  const value = const_fs5[arg];
  if (value) {
    value.status = 'failed';
    value.errorCode = arg2.code ?? 'TURN_FAILED';
    value.errorMessage = arg2.message;
    if (arg2.retry !== undefined) {
      value.retry = arg2.retry;
    }
    if (arg2.restore !== undefined) {
      value.restore = arg2.restore;
    }
  }
}

export function fn_EP(arg) {
  const value = const_fs5[arg];
  if (value) {
    value.status = 'sending';
    value.errorCode = null;
    value.errorMessage = null;
  }
}

function fn_Pa(arg) {
  if (arg in const_fs5) {
    delete const_fs5[arg];
  }
}

function fn_Ei2(arg, arg2) {
  return arg ? arg2.serverMessageId && arg.transcript.some(item => item.type === 'user' && item.id === arg2.serverMessageId) ? true : arg.transcript.some(item => item.type === 'user' && !arg2.priorUserIds.has(item.id) && item.text === arg2.text) : false;
}

const weakMap = new WeakMap();

export const fluxgateWorkbenchChildDraftKey = 'fluxgate:workbench:child-draft:';

function fn_Cd2(arg) {
  const accountId = useWorkbenchHost().accountId.value;
  return typeof accountId == 'string' && accountId ? `${fluxgateWorkbenchChildDraftKey}${accountId}:${arg}` : null;
}

function fn___fgChildClaim(arg, arg2) {
  try {
    const accountId = useWorkbenchHost().accountId.value;
    if (typeof accountId != 'string' || !accountId.startsWith('fluxgate:')) return;
    const value = `${fluxgateWorkbenchChildDraftKey}${accountId}:${arg}`;
    if (arg2.getItem(value) != null) return;
    for (let count = 0; count < arg2.length; count++) {
      const value2 = arg2.key(count);
      if (value2 && value2.endsWith(`:${arg}`) && (value2.startsWith(`${fluxgateWorkbenchChildDraftKey}local:k.`) || value2.startsWith(`${fluxgateWorkbenchChildDraftKey}pending:fluxgate.${accountId.slice(9)}:`))) {
        arg2.setItem(value, arg2.getItem(value2));
        arg2.removeItem(value2);
        return;
      }
    }
  } catch {}
}

function fn_AP(arg, arg2 = typeof localStorage > 'u' ? null : localStorage) {
  if (!arg2) return null;
  try {
    const value = fn_Cd2(arg);
    if (!value) return null;
    fn___fgChildClaim(arg, arg2);
    const value2 = JSON.parse(arg2.getItem(value) ?? 'null');
    if (!value2 || typeof value2.text != 'string' || value2.text.length > 200000 || !Array.isArray(value2.attachments)) return null;
    const attachments = value2.attachments.filter(attachment => !!attachment && typeof attachment.localId == 'string' && typeof attachment.name == 'string' && Number.isFinite(attachment.size) && attachment.status === 'ready' && typeof attachment.attachmentId == 'string');
    return {
      text: value2.text,
      attachments
    };
  } catch {
    return null;
  }
}

function fn_el(arg, arg2, arg3 = typeof localStorage > 'u' ? null : localStorage) {
  if (!arg3) return;
  const value = fn_Cd2(arg);
  if (value) try {
    if (!arg2.text && !arg2.attachments.length) {
      arg3.removeItem(value);
    } else {
      const attachments = arg2.attachments.map(attachment => attachment.status === 'ready' && attachment.attachmentId ? attachment : {
        ...attachment,
        status: 'error',
        attachmentId: null,
        errorCode: 'NETWORK_ERROR'
      });
      arg3.setItem(value, JSON.stringify({
        text: arg2.text.slice(0, 200000),
        attachments
      }));
    }
  } catch {}
}

function fn_TP2(arg, arg2, arg3 = typeof localStorage > 'u' ? null : localStorage) {
  const value = fn_AP(arg, arg3);
  return value && !arg2 && fn_el(arg, {
    text: '',
    attachments: []
  }, arg3), value;
}

export function fn_compact(sessionId, arg) {
  const {
      runtime,
      shell,
      t,
      te,
      hooks
    } = arg,
    value = runtime.sessionState(sessionId),
    row = computed(() => runtime.sessions.value.find(session => session.id === sessionId) ?? null),
    optimistic = computed(() => const_fs5[sessionId] ?? null);
  function fn(arg2) {
    return {
      type: 'user',
      id: arg2.localId,
      text: arg2.text,
      attachments: arg2.attachments,
      mentions: arg2.mentions,
      delivery: 'turn',
      priority: null,
      delivered: arg2.status === 'sent',
      ts: arg2.ts
    };
  }
  function fn2(arg2) {
    return {
      type: 'error',
      id: `optimistic-error:${arg2.localId}`,
      code: fn_zN2(arg2.errorCode) ? arg2.errorCode : 'TURN_FAILED',
      message: arg2.errorMessage || t('workbenchSession.requestFailed'),
      hint: null,
      retryable: true,
      scope: 'turn',
      ts: arg2.ts
    };
  }
  const view = computed(() => {
      const view2 = value.value.view,
        value16 = optimistic.value;
      if (!value16) return view2;
      if (!view2) {
        const transcript = [fn(value16)];
        return value16.status === 'failed' && transcript.push(fn2(value16)), {
          id: sessionId,
          projectId: value16.projectId ?? row.value?.projectId ?? '',
          title: row.value?.title || value16.title || '',
          state: value16.status === 'sending' ? 'starting' : 'idle',
          model: value16.model,
          effort: value16.effort,
          permissionMode: value16.permissionMode,
          pendingConfig: [],
          authMode: null,
          cwd: null,
          additionalDirectories: [],
          promptAdditions: {
            enabled: false,
            version: null
          },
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
          transcript,
          activity: [],
          tasks: [],
          subagents: [],
          backgroundTasks: [],
          previewServers: [],
          diff: null,
          worktreeNotice: null,
          baseRef: null,
          context: null,
          queue: [],
          pendingApprovals: [],
          lastError: null,
          lastSeq: 0,
          diagnostics: []
        };
      }
      const value17 = fn_Ei2(view2, value16),
        value18 = view2.transcript.some(item => item.type === 'error'),
        list = [];
      return value17 || list.push(fn(value16)), value16.status === 'failed' && !value18 && list.push(fn2(value16)), list.length ? {
        ...view2,
        transcript: [...view2.transcript, ...list]
      } : view2;
    }),
    state2 = computed(() => {
      const value16 = value.value;
      return value16.status === 'loading' && optimistic.value ? {
        status: 'ready',
        view: view.value,
        error: null
      } : value16;
    }),
    folderSetup = useFolderSetup(() => row.value || view.value ? { sessionId } : null, runtime.api),
    running = computed(() => fn_Br(view.value?.state) || optimistic.value?.status === 'sending'),
    archived = computed(() => view.value?.state === 'archived' || !!row.value?.archivedAt),
    draft = shell.draftOf(sessionId),
    value2 = (typeof window > 'u' ? null : new URLSearchParams(window.location?.search ?? '').get('workbenchSession')) === sessionId;
  let value3 = false;
  const fn3 = () => {
      if (!(value3 || !runtime.accountId.value) && (value3 = true, !draft.text && !draft.attachments.length)) {
        const value16 = fn_TP2(sessionId, value2);
        if (value16) {
          draft.text = value16.text;
          draft.attachments = value16.attachments;
        }
      }
    },
    value4 = watch(() => runtime.accountId.value, fn3, {
      immediate: true,
      flush: 'sync'
    }),
    value5 = value2 ? watch(draft, arg2 => {
      if (value3) {
        fn_el(sessionId, arg2);
      }
    }, {
      deep: true,
      flush: 'sync'
    }) : () => {};
  let value6 = weakMap.get(draft);
  if (!value6) {
    value6 = {
      sending: ref(false),
      files: new Map()
    };
    weakMap.set(draft, value6);
  }
  const {
      sending,
      files
    } = value6,
    state3 = ref(null),
    sendError = computed({
      get: () => {
        const value16 = state3.value ?? (optimistic.value?.status === 'failed' ? optimistic.value.errorMessage : null);
        return value16 && useDesktopStatus().loggedIn.value && String(value16).includes('AUTH_REQUIRED') ? null : value16;
      },
      set: value16 => {
        state3.value = value16;
      }
    }),
    approvalPending = ref(new Set()),
    approvalErrors = ref({}),
    approvalHint = ref(null),
    stalePending = ref(new Set()),
    slowLoad = ref(false),
    mentionSearch = createMentionSearch((text, limit) => runtime.api.searchFiles(view.value?.projectId ?? row.value?.projectId, text, {
      sessionId,
      limit
    })),
    contextCards = ref([]),
    styleNotice = ref(null),
    worktreeBusy = ref(false),
    composer = shallowRef(null);
  let value8 = null;
  const pending = computed(() => {
      const set21 = new Set(view.value?.pendingConfig.map(arg2 => arg2.field) ?? []);
      return {
        model: set21.has('model'),
        effort: set21.has('effort'),
        permissionMode: set21.has('permissionMode')
      };
    }),
    permissionItems = computed(() => (view.value?.transcript ?? []).filter(item => item.type === 'permission')),
    loadFailed = computed(() => view.value?.lastError?.code === 'SESSION_LOAD_FAILED' ? view.value.lastError : null),
    worktreeRemoved = computed(() => loadFailed.value?.hint === 'worktree_removed'),
    slashCommands = computed(() => view.value?.engine.slashCommands ?? []),
    engineCommands = computed(() => view.value?.engineCommands ?? []),
    folderNames = computed(() => [...(folderSetup.state.names?.commands ?? []), ...(folderSetup.state.names?.skills ?? [])]),
    // What the folder brought when the engine told its commands.
    namesAtReport = shallowRef(null),
    slashItems = computed(() => buildSlashCommands({
      engine: engineCommands.value,
      names: slashCommands.value,
      skills: view.value?.engine.skills ?? [],
      own: folderNames.value,
      added: namesAtReport.value ? folderNames.value.filter(name => !namesAtReport.value.has(name)) : [],
      actions: availableActions(hooks.slash)
    })),
    history = computed(() => promptEntries(view.value?.transcript)),
    // Those of the running engine, and those that the next one brings.
    agents = computed(() => [...new Set([...(view.value?.engine.agents ?? []), ...(folderSetup.state.names?.agents ?? [])])].filter(name => name !== 'statusline-setup')),
    suggestion = computed(() => hooks.suggestionsEnabled?.() === false ? null : view.value?.engine.pendingSuggestion ?? null);
  function errorText(arg2) {
    const value16 = `workbenchChat.errors.${arg2.code}`;
    return te(`${value16}.title`) ? `${t(`${value16}.title`)}\uFF1A${t(`${value16}.reason`)}` : arg2.message;
  }
  const elementRefs = computed(() => const_Ia[sessionId] ?? []),
    map2 = ref(new Map()),
    pickingElement = ref(false);
  let count = 0,
    value9 = false,
    value10 = null,
    value11 = null;
  const fn4 = arg2 => {
    fn_kK(arg2);
  };
  function fn5() {
    value10?.();
    value10 = null;
    if (typeof document < 'u') {
      document.removeEventListener('keydown', fn4);
    }
  }
  const fn6 = () => hooks.elementBridge ? hooks.elementBridge() : fn_JS2();
  async function pickElement(arg2) {
    if (pickingElement.value || value9 || archived.value) return false;
    const value16 = fn6();
    if (!value16) return sendError.value = t('workbenchW3.element.unavailable'), false;
    sendError.value = null;
    const value17 = ++count,
      value18 = typeof document > 'u' ? null : document.activeElement;
    value11 = value18;
    pickingElement.value = true;
    if (typeof document < 'u' && value18) {
      value10 = fn_wK2(value18, cancelElementPick);
      document.addEventListener('keydown', fn4);
    }
    let value19;
    try {
      value19 = await value16.pickElement(sessionId);
    } catch (error) {
      value19 = {
        ok: false,
        error: error instanceof Error ? error.message : 'UNAVAILABLE'
      };
    }
    if (value17 !== count || value9) return false;
    if (fn5(), value11 = null, pickingElement.value = false, value19.ok) {
      if (value19.ref.sessionId !== sessionId) return sendError.value = t('workbench.previewServers.elementRef.stale'), false;
      const value20 = arg2 ? fn_ti(elementRefs.value, arg2) : elementRefs.value,
        value21 = fn_gh(value20, value19.ref);
      if (const_Ia[sessionId] = value21.list, value21.limit) return sendError.value = t('workbench.previewServers.elementRef.limit'), value18?.focus(), false;
      const map3 = new Map(map2.value);
      return arg2 && map3.delete(arg2), map3.delete(elementRefKey(value19.ref)), map2.value = map3, composer.value?.focus?.(), true;
    }
    return value19.canceled || (sendError.value = t('workbenchW3.element.pickFailed', {
      reason: value19.error ?? ''
    })), value18?.isConnected && value18.focus(), false;
  }
  function cancelElementPick() {
    if (!pickingElement.value) return;
    const value16 = ++count,
      value17 = value11;
    value11 = null;
    fn5();
    pickingElement.value = false;
    try {
      Promise.resolve(fn6()?.cancelPick(sessionId)).catch(() => {}).then(() => {
        if (!value9 && value16 === count && value17?.isConnected) {
          value17.focus();
        }
      });
    } catch {
      if (!value9 && value17?.isConnected) {
        value17.focus();
      }
    }
  }
  function removeElement(arg2) {
    if (const_Ia[sessionId] = fn_ti(elementRefs.value, arg2), map2.value.has(arg2)) {
      const map3 = new Map(map2.value);
      map3.delete(arg2);
      map2.value = map3;
    }
  }
  const stopNamesAtReport = watch([engineCommands, () => folderSetup.state.names], ([commands, names], [before] = []) => {
    if (names && (commands !== before || !namesAtReport.value)) namesAtReport.value = new Set(folderNames.value);
  }, { immediate: true });
  // A turn may have changed the folder's skills or settings.
  const stopSetupReload = watch(running, now => {
    if (!now) folderSetup.reload();
  });
  async function setOutputStyle(name) {
    styleNotice.value = null;
    sendError.value = null;
    try {
      const { files } = await runtime.api.get(`/settings-behaviors/output-styles?sessionId=${encodeURIComponent(sessionId)}`),
        wanted = name.toLowerCase(),
        choice = ['default', 'proactive', 'concise', 'explanatory', 'learning', 'custom'].find(item => item === wanted) ?? files.find(file => file.name.toLowerCase() === wanted)?.id;
      if (!choice) {
        sendError.value = t('workbenchFolderSetup.style.unknown', { names: ['Default', 'Proactive', 'Concise', 'Explanatory', 'Learning', ...files.map(file => file.name)].join(', ') });
        return;
      }
      await runtime.api.post(`/settings-behaviors/sessions/${encodeURIComponent(sessionId)}/output-style`, { choice });
      styleNotice.value = t('workbenchFolderSetup.style.set', { name: files.find(file => file.id === choice)?.name ?? choice[0].toUpperCase() + choice.slice(1) });
    } catch {
      sendError.value = t('workbenchFolderSetup.style.failed');
    }
  }
  /** Handle a typed command in the app. False: it is a message for the engine. */
  function fn7(text, mentions, attached) {
    const slash = resolveSlash(text, {
      engine: engineCommands.value,
      names: slashCommands.value
    });
    if (slash.kind === 'message') return false;
    if (slash.kind === 'unavailable') {
      sendError.value = t('slash.unavailableInDesktop');
      return true;
    }
    const {
      action,
      arg: arg2
    } = slash;
    // Attached files stay in the box for the next message; what starts model work goes to the engine with them.
    if (attached && (action === 'review' || action === 'clear' || action === 'btw')) return false;
    // A review with files named by hand is the engine's; so is an action nobody handles here.
    if (action === 'review' && mentions.length || action === 'deepReview' || !availableActions(hooks.slash).has(action)) return false;
    if (draft.text === text) draft.text = '';
    sendError.value = null;
    if (action === 'context') showContext();else if (action === 'config') hooks.openSettings('workbench');else if (action === 'btw') arg2 ? startSide(arg2) : openSide();else if (action === 'review') runReview(text, arg2);else if (action === 'copy') copyReply(arg2);else if (action === 'fork') forkHere();else runSlashAction(action, {
      session: api,
      ui: hooks.slash ?? {},
      arg: arg2,
      name: slash.name
    });
    return true;
  }
  async function runReview(text, args) {
    sending.value = true;
    try {
      const result = await runtime.command({
        type: 'review.run',
        sessionId,
        args
      });
      if (!result.ok) {
        if (!draft.text) draft.text = text;
        sendError.value = errorText(result.error);
      } else hooks.showLatest?.();
    } finally {
      sending.value = false;
    }
  }
  /** `/copy [N]`: the Nth last reply. */
  async function copyReply(arg2) {
    const replies = assistantReplies(view.value?.transcript),
      wanted = Math.max(1, Number.parseInt(arg2, 10) || 1),
      reply = replies[wanted - 1];
    if (!reply) {
      sendError.value = t('wbCompose.copy.none');
      return;
    }
    try {
      await navigator.clipboard.writeText(reply);
      hooks.notify?.(t('wbCompose.copy.done'));
    } catch {
      sendError.value = t('wbCompose.copy.failed');
    }
  }
  /** `/fork`: a copy of the whole conversation, from its last message. */
  function forkHere() {
    const transcript = view.value?.transcript ?? [];
    for (let i = transcript.length - 1; i >= 0; i--) {
      const item = transcript[i];
      if (canFork.value && (item.type === 'user' && item.delivered || item.type === 'assistant' && !item.parentToolUseId)) {
        openFork(item.type === 'assistant' ? item.messageId : item.id);
        return;
      }
    }
    sendError.value = t('wbCompose.fork.none');
  }
  /** Text for the engine as it is, without the routing of commands. */
  function sendRaw(text) {
    return shown(running.value ? 'message.steer' : 'message.send', {
      text,
      ...(running.value ? {
        priority: 'next'
      } : {})
    });
  }
  /** The same message once more, with its files and mentions. */
  function resend(item) {
    if (!item || !item.text && !item.attachments?.length) return;
    return deliver('message.send', {
      // The message of a review also holds the files of that time; only its first line was typed.
      text: /^\/code-review(\s|$)/.test(item.text ?? '') ? item.text.split('\n', 1)[0] : item.text,
      attachmentIds: (item.attachments ?? []).map(file => file.attachmentId).filter(Boolean),
      mentions: (item.mentions ?? []).map(({
        path
      }) => ({
        path
      })),
      // The page elements picked for the next message are not part of this one.
      again: true
    });
  }
  /** True: a message went out. Commands of the app and answers to a card are not messages. */
  async function deliver(arg2, arg3) {
    if (sending.value || archived.value) return;
    if (pickingElement.value) {
      sendError.value = t('workbench.previewServers.elementRef.picking');
      return;
    }
    styleNotice.value = null;
    const value16 = fn_oC(arg3.text);
    if (value16.isDeepReview && !arg3.attachmentIds.length && !arg3.mentions.length) {
      if (arg2 !== 'message.send' || archived.value) return;
      sending.value = true;
      sendError.value = null;
      try {
        const value18 = await runtime.command({
          type: 'deep_review.prepare',
          sessionId,
          args: value16.args
        });
        if (value18.ok) {
          hooks.showLatest?.();
          if (draft.text === arg3.text) {
            draft.text = '';
          }
        } else {
          sendError.value = errorText(value18.error);
        }
      } finally {
        sending.value = false;
      }
      return;
    }
    if (!arg3.attachmentIds.length && /^!\s*\S/.test(arg3.text)) {
      sending.value = true;
      sendError.value = null;
      try {
        const value18 = await runtime.command({
          type: 'shell.run',
          sessionId,
          command: arg3.text.slice(1).trim()
        });
        if (value18.ok) {
          hooks.showLatest?.();
          if (draft.text === arg3.text) {
            draft.text = '';
          }
        } else {
          sendError.value = errorText(value18.error);
        }
      } finally {
        sending.value = false;
      }
      return;
    }
    if (fn7(arg3.text, arg3.mentions, arg3.attachmentIds.length > 0)) return;
    approvalHint.value = null;
    const value17 = fn_ao(view.value?.transcript, stalePending.value).filter(item => !expired(item));
    if (arg2 !== 'queue.add' && !value17.length && !elementRefs.value.length) {
      const question = pendingQuestion(view.value?.transcript, arg3, item => stalePending.value.has(item.id) || expired(item));
      if (question) {
        // Typed instead of picked: the user's own words answer the card.
        if (draft.text === arg3.text) {
          draft.text = '';
        }
        await respond({
          requestId: question.id,
          decision: 'allow',
          scope: 'once',
          response: arg3.text.trim()
        });
        if (approvalErrors.value[question.id] && !draft.text) {
          draft.text = arg3.text;
        }
        return;
      }
    }
    if (arg2 !== 'queue.add' && value17.length > 0) {
      const value18 = fn_xd({
        text: arg3.text,
        pendingApprovalIds: value17.map(item => item.id),
        hasAttachments: arg3.attachmentIds.length > 0,
        hasElementRefs: elementRefs.value.length > 0
      });
      if (value18.kind === 'respond') {
        if (draft.text === arg3.text) {
          draft.text = '';
        }
        await respond(value18.decision === 'allow' ? {
          requestId: value18.requestId,
          decision: 'allow',
          scope: 'once'
        } : {
          requestId: value18.requestId,
          decision: 'deny'
        });
        return;
      }
      if (value18.kind === 'ambiguous') {
        approvalHint.value = t('workbenchPerm.multiplePendingHint');
        return;
      }
    }
    const type = arg2 !== 'queue.add' && (value17.length > 0 || view.value?.state === 'waiting_approval') ? 'queue.add' : arg2;
    if (optimistic.value?.status === 'failed') {
      fn_Pa(sessionId);
    }
    sending.value = true;
    sendError.value = null;
    const text = arg3.text,
      set21 = new Set(draft.attachments.filter(attachment => attachment.attachmentId && arg3.attachmentIds.includes(attachment.attachmentId)).map(item => item.localId));
    // The box is free for the next message at once; when the message does not go out, its text comes back.
    const taken = draft.text === text;
    let delivered = false;
    if (taken) draft.text = '';
    try {
      let text2 = arg3.text;
      const value18 = arg3.again ? [] : elementRefs.value;
      if (value18.length) {
        const value20 = fn6(),
          value21 = await fn__h(text2, value18, arg4 => value20 ? value20.validateElement(sessionId, arg4) : Promise.resolve({
            ok: false,
            error: 'UNAVAILABLE'
          }));
        if (!value21.ok) {
          map2.value = new Map(value21.stale.map(item => [elementRefKey(item.ref), fn_previewServersElementRefStaleNavigated(item.reason)]));
          sendError.value = t(fn_previewServersElementRefStaleNavigated(value21.stale[0].reason));
          return;
        }
        text2 = value21.text;
      }
      const value19 = await runtime.command({
        type,
        sessionId,
        text: text2,
        ...(arg3.attachmentIds.length ? {
          attachmentIds: arg3.attachmentIds
        } : {}),
        ...(arg3.mentions.length ? {
          mentions: arg3.mentions
        } : {}),
        ...(type === 'message.steer' ? {
          priority: 'next'
        } : {})
      });
      if (value19.ok) {
        delivered = true;
        if (type !== 'queue.add') hooks.showLatest?.();
        draft.attachments = draft.attachments.filter(attachment => !set21.has(attachment.localId));
        for (const item of set21) {
          files.delete(item);
        }
        if (value18.length) {
          const_Ia[sessionId] = [];
          map2.value = new Map();
        }
      } else {
        sendError.value = t('workbenchComposer.sendFailed', {
          reason: errorText(value19.error)
        });
      }
    } finally {
      if (taken && !delivered) draft.text = draft.text ? `${text}\n${draft.text}` : text;
      sending.value = false;
      for (const attachment of draft.attachments) {
        if (attachment.status === 'staged') {
          fn10(attachment.localId);
        }
      }
    }
    return delivered;
  }
  async function simple(type, arg2 = {}) {
    const value16 = await runtime.command({
      type,
      sessionId,
      ...arg2
    });
    return value16.ok || (sendError.value = errorText(value16.error)), value16.ok;
  }
  /** What the user sends himself comes into view. */
  async function shown(type, arg2) {
    const ok = await simple(type, arg2);
    if (ok) hooks.showLatest?.();
    return ok;
  }
  async function sendQueued(arg2) {
    sendError.value = null;
    return shown('queue.send_now', {
      itemId: arg2.itemId
    });
  }
  /** Up in the empty box: the last queued message comes back for editing. */
  async function takeBackQueued(item) {
    if ((await simple('queue.remove', {
      itemId: item.itemId
    })) && !draft.text) draft.text = item.text;
  }
  function fn8(message) {
    return message === 'engine_not_running' ? t('workbenchW3.context.noAnswer') : message === 'timeout' ? t('workbench.tasks.contextError') : te(`workbenchChat.errors.${message}.title`) ? errorText({
      code: message,
      message
    }) : message;
  }
  async function showContext(arg2) {
    const id = arg2 ?? `context-${++const_CP3}`,
      fn13 = arg3 => {
        const value16 = contextCards.value.filter(contextCard => contextCard.id !== id);
        contextCards.value = [...value16, arg3];
      };
    if (hooks.contextRequestAvailable()) {
      fn13({
        id,
        status: 'loading',
        context: null,
        error: null
      });
      try {
        const context2 = await hooks.requestContext(sessionId, 'transcript', view.value?.lastSeq ?? 0);
        fn13({
          id,
          status: 'ready',
          context: context2,
          error: null
        });
      } catch (error) {
        const context2 = view.value?.context;
        if (context2?.source === 'engine_report') {
          fn13({
            id,
            status: 'ready',
            context: { ...context2, stale: true },
            error: null
          });
        } else {
          fn13({
            id,
            status: 'error',
            context: null,
            error: fn8(error instanceof Error ? error.message : String(error))
          });
        }
      }
      return;
    }
    const context = view.value?.context;
    if (context?.source === 'engine_report') {
      fn13({
        id,
        status: 'ready',
        context,
        error: null
      });
    } else {
      fn13({
        id,
        status: 'error',
        context: null,
        error: t('workbenchShell.context.notReported')
      });
    }
  }
  async function fn9(arg2) {
    const value16 = files.get(arg2);
    if (value16) try {
      const value17 = await runtime.api.uploadAttachment(value16, sessionId);
      draft.attachments = draft.attachments.map(attachment => attachment.localId !== arg2 ? attachment : value17.ok ? {
        ...attachment,
        status: 'ready',
        attachmentId: value17.attachment.attachmentId,
        errorCode: null
      } : {
        ...attachment,
        status: 'error',
        errorCode: value17.error.code
      });
      if (value17.ok) {
        files.delete(arg2);
      }
    } catch {
      draft.attachments = draft.attachments.map(attachment => attachment.localId === arg2 ? {
        ...attachment,
        status: 'error',
        errorCode: 'NETWORK_ERROR'
      } : attachment);
    }
  }
  function addFiles(arg2) {
    for (const item of arg2) {
      const localId = fn_Dl();
      files.set(localId, item);
      draft.attachments.push({
        localId,
        name: item.name,
        size: item.size,
        attachmentId: null,
        errorCode: null,
        status: 'staged'
      });
      if (!sending.value) {
        fn10(localId);
      }
    }
  }
  function removeAttachment(arg2) {
    files.delete(arg2);
    draft.attachments = draft.attachments.filter(attachment => attachment.localId !== arg2);
  }
  function fn10(arg2) {
    const value16 = files.get(arg2);
    if (!value16) return;
    const value17 = draft.attachments.filter(attachment => attachment.localId !== arg2 && attachment.status !== 'staged'),
      value18 = fn_Ml(value17, [value16], () => arg2)[0];
    draft.attachments = draft.attachments.map(attachment => attachment.localId === arg2 ? value18.chip : attachment);
    if (value18.file) {
      fn9(arg2);
    } else {
      if (value18.chip.errorCode !== errorCode) {
        files.delete(arg2);
      }
    }
  }
  function retryAttachment(arg2) {
    const value16 = draft.attachments.find(attachment => attachment.localId === arg2);
    value16?.status !== 'error' || !files.has(arg2) || (sending.value ? value16.status = 'staged' : fn10(arg2));
  }
  function loadMentions(text = '') {
    if (row.value?.noFolder || optimistic.value?.noFolder) return;
    if (view.value?.projectId ?? row.value?.projectId) mentionSearch.query(text);
  }
  function setModel(arg2) {
    return simple('session.set_model', arg2);
  }
  function setEffort(arg2) {
    return simple('session.set_effort', arg2);
  }
  function setPermissionMode(arg2) {
    simple('session.set_permission_mode', arg2);
  }
  async function respond(arg2) {
    if (approvalPending.value.has(arg2.requestId)) return;
    approvalPending.value = new Set([...approvalPending.value, arg2.requestId]);
    const value16 = {
      ...approvalErrors.value
    };
    delete value16[arg2.requestId];
    approvalErrors.value = value16;
    try {
      const value17 = await runtime.command({
        type: 'permission.respond',
        sessionId,
        requestId: arg2.requestId,
        decision: arg2.decision,
        ...(arg2.decision === 'allow' ? {
          scope: arg2.scope ?? 'once'
        } : {}),
        ...(arg2.decision === 'allow' && arg2.scope === 'always' && arg2.alwaysScope ? {
          alwaysScope: arg2.alwaysScope
        } : {}),
        ...(arg2.message ? {
          message: arg2.message
        } : {}),
        ...(arg2.answers ? {
          answers: arg2.answers
        } : {}),
        ...(arg2.response ? {
          response: arg2.response
        } : {}),
        ...(arg2.nextMode ? {
          mode: arg2.nextMode,
          ...(arg2.nextMode === 'bypassPermissions' ? {
            bypassConfirmed: true
          } : {})
        } : {})
      });
      if (!value17.ok) {
        approvalErrors.value = {
          ...approvalErrors.value,
          [arg2.requestId]: errorText(value17.error)
        };
      }
    } finally {
      const set21 = new Set(approvalPending.value);
      set21.delete(arg2.requestId);
      approvalPending.value = set21;
    }
  }
  async function submitApproval(arg2) {
    const data = await runtime.command({
      ...arg2,
      sessionId
    });
    return data.ok ? {
      ok: true,
      duplicate: data.duplicate === true,
      data,
      error: null,
      status: 200
    } : {
      ok: false,
      error: {
        code: data.error.code,
        message: data.error.message,
        hint: data.error.hint ?? null
      },
      status: 0
    };
  }
  function expired(arg2) {
    return arg2.status === 'pending' && !!view.value && (!view.value.pendingApprovals.includes(arg2.id) || stalePending.value.has(arg2.id));
  }
  async function reconcilePending() {
    const list = [...(view.value?.pendingApprovals ?? [])];
    if (!(!list.length || typeof runtime.api.sessionLive != 'function')) try {
      const value16 = await runtime.api.sessionLive(sessionId);
      if (!value16) return;
      const set21 = new Set(value16.pendingApprovals);
      stalePending.value = new Set(list.filter(item => !set21.has(item)));
    } catch {}
  }
  const value12 = fn_Sd(),
    side = reactive({
      open: false,
      minimized: false,
      sideId: null,
      busy: false,
      error: null
    }),
    sideView = computed(() => value12.get(side.sideId));
  function openSide() {
    side.open = true;
    side.minimized = false;
    side.error = null;
    if (!side.sideId) {
      side.sideId = value12.openOf(sessionId).at(-1)?.sideId ?? null;
    }
  }
  async function askSide(arg2) {
    const text = arg2.trim();
    if (!(!text || side.busy)) {
      side.open = true;
      side.minimized = false;
      side.busy = true;
      side.error = null;
      try {
        const value16 = await runtime.command({
          type: 'side.ask',
          sessionId,
          text,
          ...(side.sideId ? {
            sideId: side.sideId
          } : {})
        });
        if (value16.ok) {
          if (typeof value16.sideId == 'string') {
            side.sideId = value16.sideId;
          }
        } else {
          side.error = t('workbenchW3.side.failed', {
            reason: errorText(value16.error)
          });
        }
      } finally {
        side.busy = false;
      }
    }
  }
  async function startSide(arg2) {
    if (side.sideId) {
      await closeSide();
    }
    for (const item of value12.openOf(sessionId)) {
      value12.drop(item.sideId);
      runtime.command({
        type: 'side.close',
        sessionId,
        sideId: item.sideId
      });
    }
    side.sideId = null;
    await askSide(arg2);
  }
  async function closeSide() {
    const sideId = side.sideId;
    side.open = false;
    side.sideId = null;
    side.error = null;
    if (sideId) {
      value12.drop(sideId);
      await runtime.command({
        type: 'side.close',
        sessionId,
        sideId
      });
    }
  }
  watch(() => sideView.value?.closedReason ?? null, arg2 => {
    !arg2 || !side.sideId || (value12.drop(side.sideId), side.sideId = null, side.open = false);
  });
  const rewind = useRewind({
    runtime,
    sessionId,
    view,
    running,
    archived,
    draft,
    composer,
    t,
    errorText,
    setError: message => {
      sendError.value = message;
    }
  });
  /** /loop: a dialog without a prompt, "stop", or a loop right away. */
  const loop = reactive({
    open: false,
    prompt: '',
    minutes: null,
    busy: false,
    error: null
  });
  async function startLoop(prompt, minutes) {
    const text = prompt.trim();
    if (!text || loop.busy) return null;
    if (!canLoop(text)) return t('workbenchLoop.errors.command');
    loop.busy = true;
    try {
      const result = await runtime.command({
        type: 'loop.start',
        sessionId,
        prompt: text,
        everyMinutes: minutes
      });
      if (result.ok) {
        loop.open = false;
        hooks.showLatest?.();
        return null;
      }
      return result.error.hint === 'loop_needs_interval' ? t('workbenchLoop.errors.needsInterval') : errorText(result.error);
    } finally {
      loop.busy = false;
    }
  }
  async function submitLoop(prompt, minutes) {
    loop.error = null;
    loop.error = await startLoop(prompt, minutes);
  }
  const stopLoop = () => simple('loop.stop');
  async function loopTyped(arg) {
    if (wantsStop(arg)) {
      if (view.value?.loop) stopLoop();else sendError.value = t('workbenchLoop.errors.none');
      return;
    }
    const { minutes, prompt } = parseLoop(arg);
    if (!prompt) {
      Object.assign(loop, { open: true, prompt: '', minutes, error: null });
      return;
    }
    const problem = await startLoop(prompt, minutes);
    if (problem) {
      if (!draft.text) draft.text = `/loop ${arg}`;
      sendError.value = problem;
    }
  }
  const exporting = ref(false);
  async function exportTo(fileName, typed) {
    if (!fileName) {
      exporting.value = true;
      return;
    }
    const result = await runtime.command({
      type: 'session.export',
      sessionId,
      fileName
    });
    if (result.ok) {
      toast2.success(t('workbenchRewind.export.saved', {
        name: result.path
      }));
    } else {
      if (!draft.text) {
        draft.text = typed;
      }
      const key = `workbenchRewind.export.errors.${result.error.hint}`;
      sendError.value = te(key) ? t(key) : errorText(result.error);
    }
  }
  const fork = reactive({
      messageId: null,
      busy: false,
      error: null
    }),
    canFork = computed(() => !archived.value && !!view.value?.engine.sessionId);
  function openFork(messageId) {
    if (canFork.value) {
      fork.messageId = messageId;
      fork.error = null;
    }
  }
  function cancelFork() {
    if (!fork.busy) {
      fork.messageId = null;
      fork.error = null;
    }
  }
  async function confirmFork(title) {
    const messageId = fork.messageId;
    if (!(!messageId || fork.busy)) {
      fork.busy = true;
      fork.error = null;
      try {
        const value16 = await runtime.command({
          type: 'session.fork',
          sessionId,
          fromMessageId: messageId,
          ...(title || view.value?.title ? {
            title: title || t('workbenchSession.forkName', {
              title: view.value.title
            })
          } : {})
        });
        if (value16.ok && typeof value16.sessionId == 'string') {
          fork.messageId = null;
          hooks.openSession?.(value16.sessionId);
        } else {
          if (!value16.ok) {
            fork.error = t('workbenchW3.fork.failed', {
              reason: errorText(value16.error)
            });
          }
        }
      } finally {
        fork.busy = false;
      }
    }
  }
  async function recreateWorktree() {
    if (!worktreeBusy.value) {
      worktreeBusy.value = true;
      sendError.value = null;
      try {
        if (await simple('worktree.recreate')) {
          await simple('session.resume');
        }
      } finally {
        worktreeBusy.value = false;
      }
    }
  }
  function fn11() {
    const transcript = view.value?.transcript ?? [];
    for (let value16 = transcript.length - 1; value16 >= 0; value16--) {
      const value17 = transcript[value16];
      if (value17.type === 'user') return value17;
    }
    return null;
  }
  function restoreOptimisticPrompt() {
    const value16 = optimistic.value;
    if (value16) {
      if (!draft.text && value16.text) {
        draft.text = value16.text;
      }
      value16.restore?.();
      fn_Pa(sessionId);
      state3.value = null;
    }
  }
  async function retryOptimisticSend() {
    const value16 = optimistic.value;
    if (!value16 || value16.status !== 'failed') return;
    if (state3.value = null, draft.text === value16.text && (draft.text = ''), value16.retry) {
      await value16.retry();
      return;
    }
    const text = value16.text,
      attachmentIds = [...value16.attachmentIds],
      mentions = [...value16.mentions];
    fn_Pa(sessionId);
    await deliver('message.send', {
      text,
      attachmentIds,
      mentions
    });
  }
  let value13 = null;
  const value14 = watch(() => [optimistic.value?.localId ?? null, optimistic.value?.status ?? null, optimistic.value?.serverMessageId ?? null, value.value.view?.transcript.length ?? 0], ([arg2, arg3]) => {
    const value16 = optimistic.value;
    if (value16) {
      if (arg3 === 'sent' && fn_Ei2(value.value.view, value16)) {
        fn_Pa(sessionId);
        return;
      }
      if (arg3 === 'failed' && arg2 && value13 !== arg2) {
        value13 = arg2;
        if (!draft.text && value16.text) {
          draft.text = value16.text;
        }
      }
    }
  }, {
    immediate: true
  });
  // Messages that Retry has sent again: the new one may take a moment to show up in the conversation. From then on the
  // old one can be sent again only after a rewind to it.
  const retried = ref(new Set());
  const stopRetried = watch(() => fn11()?.id, () => retried.value.clear());
  // The sign-in was refused: the bar that offers signing in again comes at once.
  const stopSignInCheck = watch(() => {
    const last = view.value?.transcript.findLast(item => item.type === 'error' || item.type === 'user');
    return last?.type === 'error' && last.code === 'AUTH_INVALID' ? last.id : null;
  }, id => {
    if (id) useDesktopStatus().refreshStatus();
  }, {
    immediate: true
  });
  async function retryMessage(message) {
    if (!message || running.value || sending.value || archived.value || retried.value.has(message.id)) return;
    retried.value.add(message.id);
    let sent = false;
    try {
      // Only a message shows up as a new one. After a command, such as a review, nothing would end the guard;
      // `sending` covers it while it runs.
      sent = (await resend(message)) === true;
    } finally {
      if (!sent) retried.value.delete(message.id);
    }
  }
  function retryState(error) {
    if (archived.value) return 'gone';
    const busy = running.value || sending.value;
    if (optimistic.value?.status === 'failed') return busy ? 'busy' : 'ready';
    const message = failedMessage(view.value?.transcript, error.id);
    return !message ? 'gone' : busy || retried.value.has(message.id) ? 'busy' : 'ready';
  }
  function recover(arg2, arg3) {
    if (arg3 === 'resume') {
      simple('session.resume');
    } else if (arg3 === 'retry') {
      if (optimistic.value?.status === 'failed') {
        retryOptimisticSend();
        return;
      }
      retryMessage(failedMessage(view.value?.transcript, arg2.id));
    } else {
      if (arg3 === 'switch_model') {
        composer.value?.openMenu?.('model');
      } else {
        if (arg3 === 'compact') {
          deliver('message.send', {
            text: '/compact',
            attachmentIds: [],
            mentions: []
          });
        } else {
          if (arg3 === 'login' || arg3 === 'relogin') {
            useDesktopStatus().startLogin();
          } else {
            if (arg3 === 'network_settings') {
              hooks.openSettings('wb-desktop', 'wb-network-proxy-row');
            } else {
              if (arg3 === 'open_billing') {
                hooks.openSettings('wb-billing');
              } else {
                if (arg3 === 'recharge') {
                  window.__fluxgateContactDeveloper?.();
                } else {
                  if (arg3 === 'choose_folder') {
                    if (arg2.hint === 'worktree_removed') {
                      recreateWorktree();
                    } else {
                      hooks.rebuild(view.value?.projectId ?? null);
                    }
                  } else {
                    if (arg3 === 'review_changes') {
                      hooks.reviewChanges(sessionId);
                    } else {
                      if (arg3 === 'install_lfs') {
                        hooks.openLink(httpsGitLfsComKey);
                      } else {
                        if (arg3 === 'choose_worktree_mode') {
                          hooks.chooseWorktreeMode(view.value?.projectId ?? row.value?.projectId ?? null);
                        } else {
                          if (arg3 === 'contact_support') {
                            useDesktopStatus().showSupport();
                          } else if (arg3 === 'reinstall') {
                            hooks.openLink(`${fluxgate}/#client`);
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
  function turnAction(arg2, arg3) {
    if (arg2 === 'continue') {
      deliver('message.send', {
        text: t('workbenchShell.page.continueText'),
        attachmentIds: [],
        mentions: []
      });
    } else {
      retryMessage(fn11());
    }
  }
  function fn12() {
    if (value8) {
      clearTimeout(value8);
    }
    value8 = setTimeout(() => {
      if (state2.value.status === 'loading') {
        slowLoad.value = true;
      }
    }, 8000);
  }
  function retryLoad() {
    slowLoad.value = false;
    runtime.retrySession(sessionId);
    fn12();
  }
  let value15 = false;
  let api = null;
  return watch(() => state2.value.status, arg2 => {
    if (arg2 !== 'loading') {
      slowLoad.value = false;
    }
    if (arg2 === 'ready' && !value15) {
      value15 = true;
      reconcilePending();
    }
  }, {
    immediate: true
  }), fn12(), watch(() => [draft.text, view.value?.pendingApprovals.length ?? 0], ([, arg2]) => {
    if (approvalHint.value && arg2 <= 1) {
      approvalHint.value = null;
    }
  }), api = reactive({
    sessionId,
    state: state2,
    view,
    row,
    running,
    archived,
    draft,
    sending,
    sendError,
    approvalPending,
    approvalErrors,
    approvalHint,
    slowLoad,
    mentionCandidates: mentionSearch.known,
    mentionResults: mentionSearch.results,
    mentionLoading: mentionSearch.loading,
    history,
    agents,
    sendRaw,
    setOutputStyle,
    exportTo,
    loop,
    loopTyped,
    submitLoop,
    stopLoop,
    resend,
    contextCards,
    folderSetup,
    styleNotice,
    worktreeBusy,
    composer,
    pending,
    permissionItems,
    loadFailed,
    worktreeRemoved,
    slashCommands,
    slashItems,
    suggestion,
    elementRefs,
    staleElementRefs: map2,
    pickingElement,
    side,
    sideView,
    rewind,
    exporting,
    fork,
    canFork,
    stalePending,
    optimistic,
    errorText,
    deliver,
    simple,
    sendQueued,
    takeBackQueued,
    showContext,
    addFiles,
    removeAttachment,
    retryAttachment,
    loadMentions,
    setModel,
    setEffort,
    setPermissionMode,
    respond,
    submitApproval,
    expired,
    recreateWorktree,
    recover,
    retryState,
    turnAction,
    retryLoad,
    retryOptimisticSend,
    restoreOptimisticPrompt,
    pickElement,
    cancelElementPick,
    removeElement,
    openSide,
    askSide,
    startSide,
    closeSide,
    openFork,
    cancelFork,
    confirmFork,
    reconcilePending,
    dispose() {
      value9 = true;
      mentionSearch.dispose();
      cancelElementPick();
      if (value2 && value3) {
        fn_el(sessionId, draft);
      }
      value5();
      value4();
      value14();
      folderSetup.dispose();
      stopSetupReload();
      stopNamesAtReport();
      stopRetried();
      stopSignInCheck();
      if (value8) {
        clearTimeout(value8);
      }
      value8 = null;
    }
  });
}
