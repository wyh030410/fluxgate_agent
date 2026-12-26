// Rewind of one session: the dialog's state, the two Escape presses that open it, and undo/redo of a /clear or a rewind.
import { computed, nextTick, reactive } from "vue";
import { autoFixRequest } from "@/workbench/lib/autoFixMessage.js";

export const rewindKey = Symbol('workbench-rewind');

const DOUBLE_ESCAPE_MS = 800;

/** Prompts the conversation can go back to: the ones that started a turn, newest last. */
export const rewindPrompts = view => (view?.transcript ?? []).filter(item => item.type === 'user' && item.delivery !== 'steer' && item.delivered).map(({
  id,
  text,
  ts,
  attachments,
  autoFix
}) => ({
  id,
  autoFix,
  text: text.trim() || (attachments ?? []).map(attachment => attachment.name).join(', '),
  ts
}));

export function useRewind({
  runtime,
  sessionId,
  view,
  running,
  archived,
  draft,
  composer,
  t,
  errorText,
  setError
}) {
  const state = reactive({
    open: false,
    fromList: false,
    messageId: null,
    preview: null,
    // Which part becomes a summary ('from', 'up_to'), once that was chosen, and what it should keep in mind.
    direction: null,
    focus: '',
    summarizing: false,
    busy: false,
    error: null
  });
  const prompts = computed(() => rewindPrompts(view.value));
  const supported = computed(() => !archived.value && !!view.value && !['wsl', 'ssh'].includes(view.value.runnerKind));
  let lastEscape = -Infinity;
  const hintText = error => {
    if (error.code === 'SESSION_BUSY') return t('workbenchRewind.errors.busy');
    if (error.hint === 'message_not_found' || error.hint === 'rewind_not_a_checkpoint') return t('workbenchRewind.errors.message');
    if (error.hint === 'rewind_files_failed') return t('workbenchRewind.errors.files');
    const summary = /^summarize_(compacted|goal|nothing|failed|declined)$/.exec(error.hint ?? '');
    if (summary) return t(`workbenchRewind.summarize.errors.${summary[1]}`);
    return errorText(error);
  };
  function refusal() {
    if (!supported.value) return t('workbenchRewind.errors.unsupported');
    if (running.value) return t('workbenchRewind.errors.busy');
    return prompts.value.length ? null : t('workbenchRewind.errors.empty');
  }
  function openList() {
    const reason = refusal();
    setError(reason);
    if (!reason) Object.assign(state, {
      open: true,
      fromList: true,
      messageId: null,
      preview: null,
      direction: null,
      error: null
    });
  }
  async function select(messageId, fromList = false) {
    const reason = refusal();
    if (reason) return setError(reason);
    Object.assign(state, {
      open: true,
      fromList,
      messageId,
      preview: null,
      direction: null,
      error: null
    });
    const result = await runtime.command({
      type: 'session.rewind_preview',
      sessionId,
      messageId
    });
    if (!state.open || state.messageId !== messageId) return;
    if (result.ok) state.preview = result;else state.error = hintText(result.error);
  }
  const back = () => Object.assign(state, state.direction ? {
    direction: null,
    error: null
  } : {
    messageId: null,
    preview: null,
    error: null
  });
  const chooseSummary = direction => Object.assign(state, {
    direction,
    focus: '',
    error: null
  });
  function close() {
    if (!state.busy) state.open = false;
  }
  function giveBack(prompt) {
    draft.text = [prompt.text, draft.text].filter(part => part.trim()).join('\n\n');
    const known = new Set(draft.attachments.map(attachment => attachment.attachmentId));
    draft.attachments = [...prompt.attachments.filter(attachment => !known.has(attachment.attachmentId)).map(attachment => ({
      localId: `rewind-${attachment.attachmentId}`,
      name: attachment.name,
      size: attachment.size,
      attachmentId: attachment.attachmentId,
      errorCode: null,
      status: 'ready'
    })), ...draft.attachments];
  }
  async function confirm(scope) {
    if (state.busy || !state.messageId) return;
    state.busy = true;
    state.error = null;
    try {
      const result = await runtime.command({
        type: 'session.rewind',
        sessionId,
        messageId: state.messageId,
        scope
      });
      if (!result.ok) {
        state.error = hintText(result.error);
        return;
      }
      state.open = false;
      if (result.prompt && !autoFixRequest(result.prompt.text)) giveBack(result.prompt);
      nextTick(() => composer.value?.focus?.());
    } finally {
      state.busy = false;
    }
  }
  async function summarize() {
    if (state.busy || !state.messageId || !state.direction) return;
    Object.assign(state, {
      busy: true,
      summarizing: true,
      error: null
    });
    const {
      direction,
      messageId
    } = state;
    try {
      const focus = state.focus.trim();
      const result = await runtime.command({
        type: 'session.summarize',
        sessionId,
        messageId,
        direction,
        ...(focus ? {
          focus
        } : {})
      });
      if (!result.ok) {
        // Stopped by the user: back to the choice, nothing was changed.
        if (result.error.hint !== 'summarize_cancelled') state.error = hintText(result.error);
        return;
      }
      state.open = false;
      if (result.prompt && !autoFixRequest(result.prompt.text)) giveBack(result.prompt);
      nextTick(() => composer.value?.focus?.());
    } finally {
      state.busy = false;
      state.summarizing = false;
    }
  }
  const stopSummary = () => state.summarizing ? runtime.command({
    type: 'turn.interrupt',
    sessionId
  }) : undefined;
  async function restore(resetId) {
    if (state.busy) return;
    state.busy = true;
    setError(null);
    try {
      const result = await runtime.command({
        type: 'conversation.restore',
        sessionId,
        resetId
      });
      if (!result.ok) setError(hintText(result.error));
    } finally {
      state.busy = false;
    }
  }
  /** Escape in an idle session with an empty message box; true = this was the second one and the list opened. */
  function escape() {
    const now = performance.now(),
      second = now - lastEscape < DOUBLE_ESCAPE_MS;
    lastEscape = -Infinity;
    if (draft.text || draft.attachments.length || refusal()) return false;
    if (!second) {
      lastEscape = now;
      return false;
    }
    openList();
    return true;
  }
  return reactive({
    state,
    prompts,
    supported,
    running,
    openList,
    select,
    back,
    close,
    confirm,
    chooseSummary,
    summarize,
    stopSummary,
    restore,
    escape
  });
}
