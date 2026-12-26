import { computed, effectScope, shallowRef, watch } from "vue";
import { fn_Kc, fn_Oh, fn_Rn, isPlainObject } from "@/shared/lib/routes.js";
import { fn_Gc } from "@/shared/lib/router.js";
import { ApiError, apiHeaders } from "@/shared/lib/api.js";
import { const_GN, fn_aa } from "@/shared/lib/engineContracts.js";
import { const_sessionStatus } from "@/shared/lib/collabConfig.js";
import { fn_A8 } from "@/shared/lib/environmentContracts.js";
import { fn_Af } from "@/shared/lib/commandContracts.js";
import { Class_Ps, fn_wc, fn_workbench } from "@/shared/lib/workbenchClient.js";
import { fn_VF, fn_od, fn_qF } from "@/shared/lib/collabHost.js";
import { fn_deepReviewUpdated } from "@/shared/lib/sessionReducer.js";
import { visibleHistory } from "@/shared/lib/conversationHistory.js";

function fn_QF2(arg, arg2) {
  if (!isPlainObject(arg) || arg.sessionId !== arg2.sessionId || arg.accountId !== arg2.accountId || !fn_Rn(arg.id) || !fn_Oh(arg.accountId) || !fn_Kc(arg.ts) || !fn_Rn(arg.sessionId) || !Number.isSafeInteger(arg.seq) || arg.seq < 1 || !(arg.turnId === null || fn_Rn(arg.turnId))) return null;
  const value = fn_A8(arg);
  if (value.ok) try {
    return {
      id: arg.id,
      seq: arg.seq,
      event: JSON.parse(JSON.stringify(value.event)),
      diagnostic: null
    };
  } catch {
    return {
      id: arg.id,
      seq: arg.seq,
      event: null,
      diagnostic: `event:${arg.seq}:invalid_payload`
    };
  }
  return {
    id: arg.id,
    seq: arg.seq,
    event: null,
    diagnostic: `event:${arg.seq}:${arg.v !== 1 ? 'unsupported_version' : value.unknownKind ? 'unknown_kind' : 'invalid_payload'}`
  };
}

function fn_assistantMessage(arg, arg2) {
  const entries = arg.entries.slice(),
    diagnostics = arg.diagnostics.slice(),
    set25 = new Set(entries.map(entry2 => entry2.id)),
    set26 = new Set(entries.map(entry2 => entry2.seq)),
    list = [];
  for (const item of arg2) {
    const value3 = fn_QF2(item, arg);
    if (!value3 && (!isPlainObject(item) || item.sessionId === arg.sessionId && item.accountId === arg.accountId) && !diagnostics.includes('invalid_envelope')) {
      diagnostics.push('invalid_envelope');
    }
    !(!value3 || set25.has(value3.id) || set26.has(value3.seq)) && (set25.add(value3.id), set26.add(value3.seq), list.push(value3));
  }
  if (!list.length && diagnostics.length === arg.diagnostics.length) return arg;
  const value = list.every((item, index) => item.seq > (index ? list[index - 1].seq : arg.lastSeq));
  entries.push(...list);
  if (!value) {
    entries.sort((value3, value4) => value3.seq - value4.seq);
  }
  // After /clear, a rewind or their undo another part of the log is the conversation: build the view again.
  const isReset = item => item.event?.kind === 'conversation.reset';
  const history = entries.some(isReset) ? visibleHistory(entries.flatMap(item => item.event ? [item.event] : [])) : null,
    visible = history && new Set(history.map(event => event.id));
  let view = value && arg.view && !list.some(isReset) ? structuredClone(arg.view) : null;
  const set27 = new Set();
  if (view) for (const entry2 of arg.entries) {
    const event = entry2.event;
    if (event?.kind === 'assistant.message' || event?.kind === 'thinking.message') {
      set27.add(`${event.kind === 'assistant.message' ? 'assistant' : 'thinking'}:${event.payload.messageId}:${event.payload.blockIndex}`);
    }
  }
  // In the order of the conversation: a message that waited for a /clear comes after it.
  const value2 = view ? list : history ? history.map(event => ({ id: event.id, event })) : entries;
  for (const item of value2) {
    if (visible && !visible.has(item.id)) continue;
    if (item.event?.kind === 'session.created' && !view) {
      view = fn_VF(item.event);
    }
    if (view && item.event) {
      fn_deepReviewUpdated(view, item.event, set27);
    }
  }
  const lastSeq = entries.at(-1)?.seq ?? 0;
  if (view) {
    view = structuredClone(view);
    view.lastSeq = lastSeq;
    for (const diagnostic of diagnostics) {
      fn_od(view, diagnostic);
    }
    for (const entry2 of entries) {
      if (entry2.diagnostic) {
        fn_od(view, entry2.diagnostic);
      }
    }
  }
  return {
    ...arg,
    entries,
    lastSeq,
    view,
    diagnostics
  };
}

const apiV1Path2 = '/api/v1';

export function isAbortError(arg) {
  if (!arg) return false;
  const name = arg?.name || '',
    code2 = arg?.code || '';
  if (name === 'AbortError' || code2 === 'ABORT_ERR') return true;
  const value = String(arg?.message || '');
  return /aborted|AbortError/i.test(value);
}

async function fn_l1(arg, arg2, arg3) {
  const reader = arg.getReader(),
    textDecoder = new TextDecoder('utf-8');
  let value = '';
  const fn = () => {
    reader.cancel().catch(() => {});
  };
  arg3?.addEventListener('abort', fn, {
    once: true
  });
  const fn2 = async arg4 => {
    if (!arg4) return;
    const value2 = arg4.split(/\r?\n/);
    let event = 'message';
    const list = [];
    for (const item of value2) if (!(!item || item.startsWith(':'))) {
      if (item.startsWith('event:')) {
        event = item.slice(6).trim() || 'message';
      } else if (item.startsWith('data:')) {
        const value3 = item.slice(5);
        list.push(value3.startsWith(' ') ? value3.slice(1) : value3);
      }
    }
    if (!list.length) return;
    const raw = list.join(`
`);
    let data = raw;
    try {
      data = JSON.parse(raw);
    } catch {
      data = raw;
    }
    await arg2({
      event,
      data,
      raw
    });
  };
  try {
    for (;;) {
      if (arg3?.aborted) throw arg3.reason ?? new DOMException('The operation was aborted.', 'AbortError');
      const {
        value: value3,
        done
      } = await reader.read();
      if (done) break;
      if (value3) {
        value += textDecoder.decode(value3, {
          stream: true
        });
      }
      let value4;
      const value5 = /\r?\n\r?\n/;
      for (; (value4 = value5.exec(value)) !== null;) {
        const value6 = value.slice(0, value4.index);
        value = value.slice(value4.index + value4[0].length);
        await fn2(value6);
      }
    }
    const value2 = textDecoder.decode();
    if (value2) {
      value += value2;
    }
    if (value.trim()) {
      await fn2(value);
    }
  } finally {
    arg3?.removeEventListener('abort', fn);
    try {
      reader.releaseLock();
    } catch {}
  }
}

export async function fn_fs2(arg, arg2 = {}) {
  const {
      method = arg2.body !== undefined ? 'POST' : 'GET',
      body,
      signal,
      fetchImpl = fetch
    } = arg2,
    value = method !== 'GET' && body !== undefined && body !== null,
    headers = {
      ...apiHeaders(value),
      Accept: 'text/event-stream'
    },
    value2 = await fetchImpl(`${apiV1Path2}${arg}`, {
      method,
      headers,
      ...(value ? {
        body: JSON.stringify(body)
      } : {}),
      signal
    }),
    lowerCase = (value2.headers.get('content-type') || '').toLowerCase();
  if (!value2.ok || !lowerCase.includes('text/event-stream')) {
    let value5 = null;
    try {
      value5 = await value2.json();
    } catch {}
    if (!value2.ok || value5?.code && Number(value5.code) >= 400) {
      const value6 = value2.ok ? Number(value5.code) : value2.status;
      throw new ApiError(value5?.message || `${value6}`, value6, value5 && typeof value5 == 'object' ? value5 : {});
    }
    const data = value5?.data ?? value5;
    return arg2.onDone?.(data, {
      status: 'completed',
      result: data
    }), data;
  }
  if (!value2.body) throw new ApiError('Empty event stream body', 500);
  let value3,
    value4 = null;
  if (await fn_l1(value2.body, arg3 => {
    const {
      event,
      data
    } = arg3;
    switch (arg2.onEvent?.(event, data), event) {
      case 'snapshot':
        arg2.onSnapshot?.(data);
        break;
      case 'step':
        arg2.onStep?.(String(data?.step || ''), data);
        break;
      case 'text_delta':
        arg2.onTextDelta?.(String(data?.delta || ''), data);
        break;
      case 'text_reset':
        arg2.onTextReset?.(data);
        break;
      case 'item_saved':
        arg2.onItemSaved?.(data);
        break;
      case 'slot_done':
        arg2.onSlotDone?.(data);
        break;
      case 'done':
        value3 = data?.result !== undefined ? data.result : data;
        arg2.onDone?.(value3, data);
        break;
      case 'error':
        {
          const value5 = Number(data?.status || data?.code || 500),
            value6 = Number.isInteger(value5) && value5 >= 400 && value5 < 600 ? value5 : 500;
          value4 = new ApiError(String(data?.message || '流式生成失败'), value6, data && typeof data == 'object' ? data : {});
          break;
        }
    }
  }, signal), signal?.aborted) throw signal.reason ?? new DOMException('The operation was aborted.', 'AbortError');
  if (value4) throw value4;
  return value3;
}

export function fn_Z2e2(arg, arg2, fetchImpl = fetch) {
  const abortController = new AbortController(),
    done = fn_fs2(arg, {
      method: 'GET',
      signal: abortController.signal,
      fetchImpl,
      ...arg2
    }).catch(error2 => {
      if (isAbortError(error2)) return null;
      throw arg2.onError?.(error2), error2;
    });
  return {
    stop: () => abortController.abort(),
    done
  };
}

function fn_ZF2(arg, arg2) {
  return new Promise((resolve, reject) => {
    if (arg2.aborted) {
      reject(arg2.reason);
      return;
    }
    const fn = () => {
        clearTimeout(value);
        arg2.removeEventListener('abort', fn);
        reject(arg2.reason);
      },
      value = setTimeout(() => {
        arg2.removeEventListener('abort', fn);
        resolve();
      }, arg);
    arg2.addEventListener('abort', fn, {
      once: true
    });
  });
}

async function fn_e7(arg) {
  const {
    api: api2,
    sessionId: sessionId3,
    signal
  } = arg;
  let count = 0;
  for (; !signal.aborted;) {
    let value = false;
    try {
      for (; !signal.aborted;) {
        const value4 = arg.cursor(),
          value5 = await api2.events(sessionId3, value4, signal);
        if (signal.aborted) return;
        if (arg.receive(value5), arg.cursor() > value4 && (value = true), value5.length < 5000) break;
        if (arg.cursor() <= value4) throw new Class_Ps(0, {
          code: 'ENGINE_PROTOCOL_ERROR',
          message: 'Workbench replay made no progress',
          detail: null,
          hint: null,
          retryable: true
        });
      }
      if (signal.aborted) return;
      const value3 = await api2.stream(sessionId3, arg.cursor(), signal);
      if (signal.aborted) {
        await value3.body?.cancel();
        return;
      }
      arg.onConnected?.();
      try {
        await fn_l1(value3.body, arg2 => {
          if (!(signal.aborted || arg2.event === 'hello') && arg2.event === 'wb') {
            const value4 = arg.cursor();
            arg.receive([arg2.data]);
            if (arg.cursor() > value4) {
              value = true;
            }
          }
        }, signal);
      } finally {
        try {
          await value3.body?.cancel();
        } catch {}
      }
      if (!signal.aborted) {
        arg.onError(new Error('Workbench stream ended'));
      }
    } catch (error2) {
      if (signal.aborted || (arg.onError(error2), error2 instanceof Class_Ps && [401, 403, 404].includes(error2.status))) return;
    }
    if (signal.aborted) return;
    if (value) {
      count = 0;
    }
    const value2 = Math.min(30000, 500 * 2 ** Math.min(count++, 6));
    try {
      await (arg.delay ?? fn_ZF2)(value2, signal);
    } catch {
      return;
    }
  }
}

export const setInterval2 = globalThis.setInterval;

const const_yv = 60000;

export function fn_settingsBehaviorsStatus(arg = {}) {
  const api2 = arg.api ?? fn_workbench(),
    projects = shallowRef([]),
    sessions = shallowRef([]),
    activeSessionId = shallowRef(null),
    listError = shallowRef(null),
    sessionErrors = shallowRef({}),
    state4 = shallowRef({}),
    map5 = new Map(),
    map6 = new Map(),
    map7 = new Map(),
    abortController = new AbortController(),
    set25 = new Set(),
    accountId = shallowRef(null),
    now = arg.now ?? Date.now;
  let count = 0,
    value = null,
    value2 = null,
    value3 = null,
    value4 = false,
    value5 = null,
    value6 = null;
  function fn(value10) {
    count++;
    for (const item of map7.values()) {
      item.abort();
    }
    map7.clear();
    map5.clear();
    state4.value = {};
    projects.value = [];
    sessions.value = [];
    activeSessionId.value = null;
    sessionErrors.value = {};
    accountId.value = value10;
    value3 = null;
    value4 = false;
  }
  async function fn2() {
    if (accountId.value) return accountId.value;
    if (!value2) {
      const value10 = count;
      value2 = api2.info(abortController.signal).then(result => value10 !== count ? accountId.value ?? null : (abortController.signal.aborted || (accountId.value = result.accountId), result.accountId)).finally(() => {
        value2 = null;
      });
    }
    return value2;
  }
  function fn3(id, arg2, updatedAt) {
    const value10 = sessions.value.find(session => session.id === id),
      role2 = arg2.role && arg2.role !== 'normal' ? arg2.role : value10?.role ?? arg2.role,
      leadSessionId = arg2.leadSessionId !== undefined ? arg2.leadSessionId : value10?.leadSessionId,
      parentSessionId = arg2.parentSessionId !== undefined ? arg2.parentSessionId : value10?.parentSessionId,
      value11 = {
        id,
        projectId: arg2.projectId,
        title: arg2.title,
        state: arg2.state,
        updatedAt,
        runnerKind: arg2.runnerKind ?? value10?.runnerKind,
        statusLabel: arg2.statusLabel,
        ...(value10?.scheduleId ? {
          scheduleId: value10.scheduleId
        } : {}),
        ...(role2 !== undefined ? {
          role: role2
        } : {}),
        ...(leadSessionId !== undefined ? {
          leadSessionId
        } : {}),
        ...(parentSessionId !== undefined ? {
          parentSessionId
        } : {}),
        ...(value10?.orphanSide !== undefined ? {
          orphanSide: value10.orphanSide
        } : {}),
        ...(value10?.startedBySessionId !== undefined ? {
          startedBySessionId: value10.startedBySessionId
        } : {}),
        ...(value10?.forkFromMessageId !== undefined ? {
          forkFromMessageId: value10.forkFromMessageId
        } : {}),
        ...(value10?.firstMessage !== undefined ? {
          firstMessage: value10.firstMessage
        } : {}),
        ...(value10?.collabMemberId !== undefined ? {
          collabMemberId: value10.collabMemberId
        } : {}),
        ...(value10?.collabRole !== undefined ? {
          collabRole: value10.collabRole
        } : {}),
        ...(value10?.collabModel !== undefined ? {
          collabModel: value10.collabModel
        } : {}),
        ...(value10?.collabProvider !== undefined ? {
          collabProvider: value10.collabProvider
        } : {}),
        ...(arg2.noFolder ?? value10?.noFolder ? {
          noFolder: true
        } : {}),
        archivedAt: arg2.state === 'archived' ? value10?.archivedAt ?? updatedAt : null,
        unread: activeSessionId.value === id ? false : value10?.unread ?? false
      };
    sessions.value = [...sessions.value.filter(session => session.id !== id), value11].sort((value12, value13) => value13.updatedAt.localeCompare(value12.updatedAt) || value12.id.localeCompare(value13.id));
  }
  async function fn4(sessionId3) {
    if (map7.has(sessionId3) || !map6.get(sessionId3) || abortController.signal.aborted) return;
    const abortController2 = new AbortController();
    map7.set(sessionId3, abortController2);
    try {
      const value10 = await fn2();
      if (abortController2.signal.aborted || abortController.signal.aborted) return;
      let value11 = map5.get(sessionId3) ?? fn_qF(sessionId3, value10);
      map5.set(sessionId3, value11);
      const value12 = count;
      await (arg.follow ?? fn_e7)({
        api: api2,
        sessionId: sessionId3,
        signal: abortController2.signal,
        delay: arg.delay,
        cursor: () => value11.lastSeq,
        receive: arg2 => {
          if (abortController2.signal.aborted || value12 !== count || value10 !== accountId.value) return;
          if (arg2.some(item => isPlainObject(item) && (item.kind === 'session.link' || item.kind === 'collab.call.updated'))) {
            Promise.resolve(value).catch(() => {}).then(() => refreshLists()).catch(() => {});
          }
          const value13 = fn_assistantMessage(value11, arg2);
          for (const item of set25) try {
            item(sessionId3, arg2);
          } catch {}
          if (value13 !== value11 && (value11 = value13, map5.set(sessionId3, value11), state4.value = {
            ...state4.value,
            [sessionId3]: value11.view
          }, value11.view)) {
            const event = value11.entries.findLast(entry2 => entry2.event !== null)?.event,
              value14 = sessions.value.find(session => session.id === sessionId3);
            fn3(sessionId3, value11.view, event?.ts ?? value14?.updatedAt ?? '');
            if (activeSessionId.value !== sessionId3 && arg2.some(item => typeof item == 'object' && item !== null && ['assistant.message', 'permission.requested', 'error'].includes(item.kind))) {
              sessions.value = sessions.value.map(session => session.id === sessionId3 ? {
                ...session,
                unread: true
              } : session);
            }
          }
        },
        onConnected: () => {
          if (abortController2.signal.aborted || value12 !== count) return;
          const value13 = {
            ...sessionErrors.value
          };
          delete value13[sessionId3];
          sessionErrors.value = value13;
        },
        onError: arg2 => {
          if (!abortController2.signal.aborted && value12 === count) {
            sessionErrors.value = {
              ...sessionErrors.value,
              [sessionId3]: fn_wc(arg2)
            };
          }
        }
      });
    } catch (error2) {
      if (!abortController2.signal.aborted && !abortController.signal.aborted) {
        sessionErrors.value = {
          ...sessionErrors.value,
          [sessionId3]: fn_wc(error2)
        };
      }
    } finally {
      if (map7.get(sessionId3) === abortController2) {
        map7.delete(sessionId3);
      }
    }
  }
  function retain(arg2) {
    if (abortController.signal.aborted) return () => {};
    map6.set(arg2, (map6.get(arg2) ?? 0) + 1);
    fn4(arg2);
    let value10 = false;
    return () => {
      if (value10) return;
      value10 = true;
      const value11 = (map6.get(arg2) ?? 1) - 1;
      if (value11 > 0) {
        map6.set(arg2, value11);
      } else {
        map6.delete(arg2);
        map7.get(arg2)?.abort();
        map7.delete(arg2);
      }
    };
  }
  function refreshLists() {
    return abortController.signal.aborted ? Promise.resolve() : value || (value = (async () => {
      try {
        const value10 = count,
          infoResult = await api2.info(abortController.signal);
        if (abortController.signal.aborted || value10 !== count) return;
        if (accountId.value !== null && accountId.value !== infoResult.accountId) {
          fn(infoResult.accountId);
        }
        accountId.value = infoResult.accountId;
        const value11 = count,
          [value12, value13, value14, value15] = await Promise.all([api2.projects(abortController.signal), api2.sessions(false, abortController.signal), api2.sessions(true, abortController.signal), api2.get?.('/settings-behaviors/status', abortController.signal).catch(() => null) ?? Promise.resolve(null)]);
        if (abortController.signal.aborted || value11 !== count) return;
        projects.value = value12;
        const map8 = new Map();
        if (isPlainObject(value15) && Array.isArray(value15.statuses)) for (const status of value15.statuses) {
          if (!isPlainObject(status) || typeof status.sessionId != 'string' || typeof status.updatedAt != 'string') continue;
          const value16 = {
              status: status.status,
              reason: status.reason,
              source: status.source,
              changedFiles: status.changedFiles
            },
            label = fn_Gc(const_sessionStatus['session.status'], value16);
          if (label.ok) {
            map8.set(status.sessionId, {
              label: label.value,
              updatedAt: status.updatedAt
            });
          }
        }
        const map9 = new Map([...value13, ...value14].map(item => {
          const value16 = sessions.value.find(session => session.id === item.id),
            value17 = map8.get(item.id),
            statusLabel = value17 && (!value16?.statusLabel || value17.updatedAt >= value16.updatedAt) ? value17.label : value16?.statusLabel;
          return [item.id, {
            ...item,
            unread: value16?.unread ?? false,
            statusLabel
          }];
        }));
        for (const session of sessions.value) {
          if (map5.has(session.id) && (!map9.has(session.id) || map9.get(session.id).updatedAt <= session.updatedAt)) {
            map9.set(session.id, {
              ...session,
              statusLabel: map9.get(session.id)?.statusLabel ?? session.statusLabel
            });
          }
        }
        sessions.value = [...map9.values()].sort((value16, value17) => value17.updatedAt.localeCompare(value16.updatedAt) || value16.id.localeCompare(value17.id));
        listError.value = null;
        for (const item of map6.keys()) {
          fn4(item);
        }
      } catch (error2) {
        throw abortController.signal.aborted || (listError.value = fn_wc(error2)), error2;
      }
    })().finally(() => {
      value = null;
    }), value);
  }
  const value7 = effectScope(true);
  value7.run(() => watch(activeSessionId, arg2 => {
    sessions.value = sessions.value.map(session => session.id === arg2 && session.unread ? {
      ...session,
      unread: false
    } : session);
  }, {
    flush: 'sync'
  }));
  const settings = shallowRef(null),
    runnerInfo = shallowRef(null),
    models2 = shallowRef(null),
    modelsLoading = shallowRef(false);
  let value8 = null,
    count2 = 0;
  function refreshSettings() {
    if (abortController.signal.aborted) return Promise.resolve(null);
    if (value8) return value8;
    const value10 = count2;
    return value8 = api2.settings(abortController.signal).then(value11 => (!abortController.signal.aborted && value10 === count2 && (settings.value = value11), value11)).catch(() => null).finally(() => {
      value8 = null;
    }), value8;
  }
  async function setSetting(arg2, value10) {
    const scope = fn_Af(arg2);
    if (scope === 'project') return fn_aa('INVALID_COMMAND', 'Project settings require a project-scoped settings.set command');
    const fn7 = (arg3, arg4) => scope === 'machine' ? {
      ...arg3,
      machine: {
        ...arg3.machine,
        [arg2]: arg4
      }
    } : {
      ...arg3,
      account: {
        ...arg3.account,
        [arg2]: arg4
      }
    };
    count2++;
    const value11 = settings.value;
    if (value11) {
      settings.value = fn7(value11, value10);
    }
    const value12 = await runtime.command({
      type: 'settings.set',
      scope,
      key: arg2,
      value: value10
    });
    if (value12.ok) return value11 || refreshSettings(), null;
    const value13 = settings.value;
    return value11 && value13 && value13[scope][arg2] === value10 && (settings.value = fn7(value13, value11[scope][arg2])), value12.error;
  }
  async function refreshRunnerInfo() {
    try {
      runnerInfo.value = await api2.runnerInfo(abortController.signal);
    } catch {}
    return runnerInfo.value;
  }
  let value9 = null;
  function fn5() {
    const catalogRefreshSeconds = models2.value?.workbenchConfig?.catalogRefreshSeconds;
    return (typeof catalogRefreshSeconds == 'number' && Number.isFinite(catalogRefreshSeconds) && catalogRefreshSeconds >= 10 ? catalogRefreshSeconds : const_GN) * 1000;
  }
  function fn6() {
    if (abortController.signal.aborted) return;
    const value10 = fn5();
    value5 && value6 === value10 || (value5?.(), value5 = null, value6 = value10, value5 = (arg.scheduleInterval ?? ((arg2, arg3) => {
      const value11 = setInterval2(arg2, arg3);
      return value11.unref?.(), () => clearInterval(value11);
    }))(() => {
      if (!abortController.signal.aborted) {
        refreshModels({
          refresh: true,
          throttled: true
        });
      }
    }, value10));
  }
  async function refreshModels(arg2 = {}) {
    if (abortController.signal.aborted) return models2.value;
    const value10 = !!(models2.value?.models && models2.value.models.length > 0);
    if (arg2.initial && value4 && value10) return fn6(), models2.value;
    if (arg2.throttled && value10 && value3 !== null && now() - value3 < const_yv) return models2.value;
    if (value9) {
      if (!arg2.refresh) return value9;
      if (await value9.catch(() => null), arg2.throttled && models2.value?.models?.length && value3 !== null && now() - value3 < const_yv) return models2.value;
    }
    const value11 = arg2.refresh === true || arg2.initial === true && !value4;
    return (!value10 || !arg2.throttled) && (modelsLoading.value = true), value9 = (async () => {
      try {
        models2.value = await api2.models(undefined, abortController.signal, value11 ? {
          refresh: true
        } : undefined);
        value3 = now();
        if (value11) {
          value4 = true;
        }
        fn6();
      } catch (error2) {
        console.warn('[workbench] model catalog refresh failed; keeping cached models', error2);
        if (value10) {
          value3 = now();
        }
      } finally {
        modelsLoading.value = false;
        value9 = null;
      }
      return models2.value;
    })(), value9;
  }
  const runtime = {
    accountId,
    projects,
    sessions,
    activeSessionId,
    listError,
    sessionErrors,
    settings,
    runnerInfo,
    models: models2,
    modelsLoading,
    api: api2,
    session: arg2 => computed(() => state4.value[arg2] ?? null),
    sessionState: arg2 => computed(() => {
      const view = state4.value[arg2] ?? null,
        value10 = sessionErrors.value[arg2] ?? null;
      return view ? {
        status: 'ready',
        view,
        error: value10 ? {
          code: value10.code,
          message: value10.message
        } : null
      } : value10 ? {
        status: 'error',
        view: null,
        error: {
          code: value10.code,
          message: value10.message
        }
      } : {
        status: 'loading',
        view: null,
        error: null
      };
    }),
    retrySession(arg2) {
      if (abortController.signal.aborted) return;
      const value10 = {
        ...sessionErrors.value
      };
      delete value10[arg2];
      sessionErrors.value = value10;
      if (!map7.has(arg2)) {
        fn4(arg2);
      }
    },
    async command(arg2, arg3 = {}) {
      if (abortController.signal.aborted) return {
        ok: false,
        error: fn_aa('AUTH_REQUIRED', 'Workbench runtime has been disposed')
      };
      const value10 = await api2.command(arg2, arg3);
      if (value10.ok && /^(project\.|session\.(create|fork|rename|archive|restore|relocate))/.test(arg2.type)) try {
        await refreshLists();
      } catch {}
      return value10;
    },
    refreshLists,
    accountChanged() {
      return abortController.signal.aborted ? Promise.resolve() : (fn(null), value = null, refreshLists());
    },
    refreshSettings,
    setSetting,
    refreshRunnerInfo,
    refreshModels,
    onEvents(arg2) {
      return abortController.signal.aborted ? () => {} : (set25.add(arg2), () => {
        set25.delete(arg2);
      });
    }
  };
  function dispose() {
    abortController.abort();
    count++;
    value5?.();
    value5 = null;
    value6 = null;
    for (const item of map7.values()) {
      item.abort();
    }
    map7.clear();
    map6.clear();
    map5.clear();
    set25.clear();
    value7.stop();
    state4.value = {};
    projects.value = [];
    sessions.value = [];
    sessionErrors.value = {};
    listError.value = null;
    activeSessionId.value = null;
  }
  return {
    runtime,
    retain,
    dispose
  };
}
