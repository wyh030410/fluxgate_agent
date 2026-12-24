import { reactive, ref } from "vue";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { fn_SS3 } from "@/shared/lib/desktopStatus.js";
import { quickAPI } from "@/quick/api/lib/quickApi.js";

function createQuickSessionStatus(arg) {
  const runs = reactive(new Map()),
    mediaPending = reactive(new Set()),
    unread = reactive(new Set()),
    activeSessionId = ref(null);
  function fn(arg2) {
    return activeSessionId.value === arg2 ? true : !!arg.isViewingSession?.(arg2);
  }
  const set = new Set(),
    set2 = new Set();
  let value = null,
    value2 = false;
  function fn2() {
    arg.notifyRecentChanged?.();
  }
  function enterSession(value3) {
    !value3 || !Number.isFinite(value3) || (activeSessionId.value = value3, unread.delete(value3) && fn2());
  }
  function leaveSession(arg2) {
    if (activeSessionId.value === arg2) {
      activeSessionId.value = null;
    }
  }
  function markRead(arg2) {
    if (unread.delete(arg2)) {
      fn2();
    }
  }
  function getRun(arg2) {
    return runs.get(arg2);
  }
  function isGenerating(arg2) {
    return !!runs.get(arg2)?.isStreaming || mediaPending.has(arg2);
  }
  function handleSessionSettled(arg2) {
    return set.add(arg2), () => {
      set.delete(arg2);
    };
  }
  function handleSessionDelta(arg2) {
    return set2.add(arg2), () => {
      set2.delete(arg2);
    };
  }
  async function start(sessionId, userText, arg2) {
    if (!sessionId || runs.get(sessionId)?.isStreaming) return;
    unread.delete(sessionId);
    const abortController = new AbortController();
    let value3 = false;
    const state = reactive({
      sessionId,
      userText,
      streamingText: '',
      isStreaming: true,
      isThinking: false,
      thinkingStartedAt: null,
      error: null,
      abort: () => {
        value3 = true;
        abortController.abort();
      }
    });
    runs.set(sessionId, state);
    fn2();
    try {
      await arg.streamChat(sessionId, userText, (arg3, streamingText) => {
        if (arg3 === 'thinking') {
          if (!state.streamingText && (state.isThinking = true, !state.thinkingStartedAt)) try {
            const value4 = JSON.parse(streamingText);
            state.thinkingStartedAt = typeof value4?.started_at == 'number' ? value4.started_at : Date.now();
          } catch {
            state.thinkingStartedAt = Date.now();
          }
        } else if (arg3 === 'delta') {
          state.isThinking = false;
          state.streamingText += streamingText;
          for (const item of set2) {
            item(sessionId, streamingText, state.streamingText);
          }
        } else {
          if (arg3 === 'error') {
            state.isThinking = false;
            state.error = streamingText;
          }
        }
      }, abortController.signal, arg2);
    } catch (error) {
      const value4 = error instanceof Error && (error.name === 'AbortError' || error.message.includes('aborted'));
      if (!value3 && !value4) {
        state.error = error instanceof Error ? error.message : String(error);
      }
    } finally {
      await Promise.allSettled([...set].map(item => item(sessionId)));
      state.isStreaming = false;
      runs.delete(sessionId);
      if (!value3 && !fn(sessionId)) {
        unread.add(sessionId);
      }
      fn2();
    }
  }
  function stop(arg2) {
    runs.get(arg2)?.abort();
  }
  function fn3() {
    if (mediaPending.size === 0 || value !== null) return;
    const mediaPollIntervalMs = arg.mediaPollIntervalMs ?? 5000;
    value = setInterval2(() => {
      pollBackgroundMedia();
    }, mediaPollIntervalMs);
  }
  function fn4() {
    if (mediaPending.size === 0 && value !== null) {
      clearInterval(value);
      value = null;
    }
  }
  function trackMedia(arg2) {
    if (!arg2) return;
    unread.delete(arg2);
    const value3 = mediaPending.has(arg2);
    mediaPending.add(arg2);
    fn3();
    if (!value3) {
      fn2();
    }
  }
  function completeMediaForeground(arg2) {
    if (mediaPending.delete(arg2)) {
      fn4();
      fn2();
    }
  }
  async function pollBackgroundMedia() {
    if (value2 || arg.isDocumentHidden?.()) return;
    const value3 = [...mediaPending].filter(item => !fn(item));
    if (value3.length !== 0) {
      value2 = true;
      try {
        for (const item of value3) if (!(!mediaPending.has(item) || fn(item))) try {
          if (!(await arg.getProgress(item)).some(item2 => item2.status === 'processing')) {
            mediaPending.delete(item);
            if (!fn(item)) {
              unread.add(item);
            }
            fn2();
          }
        } catch {}
      } finally {
        value2 = false;
        fn4();
      }
    }
  }
  function dispose() {
    if (value !== null) {
      clearInterval(value);
      value = null;
    }
    set.clear();
    set2.clear();
  }
  return {
    runs,
    mediaPending,
    unread,
    activeSessionId,
    enterSession,
    leaveSession,
    markRead,
    getRun,
    isGenerating,
    onSessionSettled: handleSessionSettled,
    onSessionDelta: handleSessionDelta,
    start,
    stop,
    trackMedia,
    completeMediaForeground,
    pollBackgroundMedia,
    dispose
  };
}

let const_m = null;

export function fn_quick() {
  return const_m || (const_m = createQuickSessionStatus({
    streamChat: async (arg, arg2, arg3, arg4, arg5) => {
      try {
        return await quickAPI.streamChat(arg, arg2, (arg6, arg7) => {
          if (arg6 === 'error') {
            fn_SS3(arg7);
          }
          arg3(arg6, arg7);
        }, arg4, arg5);
      } catch (error) {
        throw fn_SS3(error), error;
      }
    },
    getProgress: arg => quickAPI.getProgress(arg),
    isDocumentHidden: () => typeof document < 'u' ? document.hidden : false,
    isViewingSession: arg => typeof window < 'u' && window.location.pathname === `/quick/${arg}`,
    notifyRecentChanged: () => {
      if (typeof window < 'u') {
        window.dispatchEvent(new Event('studio:recent-changed'));
      }
    },
    mediaPollIntervalMs: 5000
  }), typeof document < 'u' && document.addEventListener('visibilitychange', () => {
    if (!document.hidden && const_m && const_m.mediaPending.size > 0) {
      const_m.pollBackgroundMedia();
    }
  })), const_m;
}

export const studioFocusComposerKey = 'studio:focus-composer';

function fn_quick2(arg) {
  return `/quick/${arg}`;
}

export async function createTypedSession(kind, arg, arg2) {
  const session = await quickAPI.createSession(arg2, {
    kind,
    reuseEmpty: true
  });
  if (typeof window < 'u') {
    window.dispatchEvent(new Event('studio:recent-changed'));
  }
  const value = fn_quick2(session.id);
  return arg.currentRoute.value.path !== value && (await arg.push(value)), typeof window < 'u' && window.dispatchEvent(new CustomEvent(studioFocusComposerKey, {
    detail: {
      sessionId: session.id
    }
  })), session.id;
}
