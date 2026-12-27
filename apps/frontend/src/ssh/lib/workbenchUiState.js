import { computed, reactive, ref, shallowRef } from "vue";

export const const_td = Symbol('workbench-undelivered-user-ids');

export const const_sd = Symbol('workbench-open-path');

export const RESEND_KEY = Symbol('workbench-resend');

export const RETRY_KEY = Symbol('workbench-retry');

export const const_ad = Symbol('workbench-fork-message');

export const const_nd = Symbol('workbench-session-title');

function normalizeViewMode(arg) {
  return arg === 'thinking' ? 'thinking' : arg === 'verbose' || arg === 'detailed' ? 'verbose' : 'normal';
}

export function availableViewModes(arg) {
  return Array.isArray(arg) && arg.some(item => item?.type === 'thinking') ? ['normal', 'thinking', 'verbose'] : ['normal', 'verbose'];
}

export function effectiveViewMode(arg, arg2) {
  const value = normalizeViewMode(arg);
  return availableViewModes(arg2).includes(value) ? value : 'normal';
}

export function fn_od(arg, arg2) {
  const value = availableViewModes(arg2),
    value2 = effectiveViewMode(arg, arg2);
  return value[(value.indexOf(value2) + 1) % value.length];
}

export function fn_ld(arg, arg2) {
  return arg2.filter(item => new RegExp(`(^|\\s)@(?:${fn_Mr(item)}|"${fn_Mr(item)}")(?=$|[\\s),.;!?])`).test(arg));
}

export function fn_rd(arg) {
  return arg.key !== 'Enter' || arg.isComposing || arg.keyCode === 229 ? 'ignore' : arg.shiftKey ? 'newline' : !arg.text.trim() && !arg.hasAttachments ? 'ignore' : arg.running && (arg.ctrlKey || arg.metaKey) ? 'queue' : arg.running ? 'steer' : 'send';
}

function fn_Mr(arg) {
  return arg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const const_Hr2 = ['starting', 'running', 'waiting_approval', 'stopping'];

export function fn_Br(arg) {
  return !!arg && const_Hr2.includes(arg);
}

const wizardTick = ref(0);

const newProjectTick = ref(0);

const draftFocusTick = ref(0);

const draftFolderTarget = shallowRef(null);

const revealSession = shallowRef(null);

const searchTick = ref(0);

const searchOpen = ref(false);

const renameTick = ref(0);

const archiveTarget = shallowRef(null);

const lastArchiveRow = shallowRef(null);

const relocateTarget = shallowRef(null);

const relocateTick = ref(0);

const scratchDeleteRequest = shallowRef(null);

const archiveReview = shallowRef(null);

const initRepoTarget = shallowRef(null);

const actionError = shallowRef(null);

const actionPending = ref(false);

const drafts = reactive(new Map());

function fn_Gr() {
  return {
    text: '',
    attachments: []
  };
}

export function useTranscriptViewMode(arg) {
  const transcriptMode = computed(() => normalizeViewMode(arg.settings.value?.account?.['transcript.viewMode']));
  async function fn(arg2, arg3 = []) {
    if (actionPending.value) return false;
    actionPending.value = true;
    actionError.value = null;
    try {
      const value = await arg.command(arg2);
      return value.ok ? true : (arg3.includes(value.error.code) || (actionError.value = value.error), value.error);
    } finally {
      actionPending.value = false;
    }
  }
  async function fn2(value) {
    lastArchiveRow.value = value;
    const value2 = await fn({
      type: 'session.archive',
      sessionId: value.id
    }, ['WORKTREE_DIRTY']);
    return value2 === true ? (lastArchiveRow.value = null, true) : (value2 && value2.code === 'WORKTREE_DIRTY' && (archiveReview.value = value), false);
  }
  return {
    revealSession,
    wizardTick,
    newProjectTick,
    draftFocusTick,
    draftFolderTarget,
    searchTick,
    searchOpen,
    renameTick,
    archiveTarget,
    lastArchiveRow,
    archiveReview,
    relocateTarget,
    relocateTick,
    scratchDeleteRequest,
    initRepoTarget,
    actionError,
    actionPending,
    drafts,
    transcriptMode,
    openWizard() {
      wizardTick.value++;
    },
    openNewProject() {
      newProjectTick.value++;
    },
    openDraft(value = null) {
      if (value) {
        draftFolderTarget.value = value;
      }
      draftFocusTick.value++;
      wizardTick.value++;
    },
    consumeDraftFolder() {
      const value = draftFolderTarget.value;
      return draftFolderTarget.value = null, value;
    },
    openSearch() {
      searchOpen.value = true;
      searchTick.value++;
    },
    closeSearch() {
      searchOpen.value = false;
    },
    focusSearch() {
      searchOpen.value = true;
      searchTick.value++;
    },
    startRename() {
      renameTick.value++;
    },
    setTranscriptMode(arg2) {
      return arg.setSetting('transcript.viewMode', arg2);
    },
    draftOf(arg2) {
      let value = drafts.get(arg2);
      return value || (drafts.set(arg2, fn_Gr()), value = drafts.get(arg2)), value;
    },
    async archive(value) {
      return fn_Br(value.state) ? (archiveTarget.value = value, false) : fn2(value);
    },
    async confirmArchive() {
      const value = archiveTarget.value;
      if (!value) return false;
      const value2 = await fn2(value);
      return (value2 || archiveReview.value?.id === value.id) && (archiveTarget.value = null), value2;
    },
    cancelArchive() {
      if (!actionPending.value) {
        archiveTarget.value = null;
      }
    },
    openArchiveReview(arg2) {
      const value = arg.sessions.value.find(session => session.id === arg2);
      if (value) {
        archiveReview.value = value;
      }
    },
    async resolveArchiveReview(decision, fingerprint) {
      const value = archiveReview.value;
      if (!value) return null;
      const value2 = await fn({
        type: 'session.archive',
        sessionId: value.id,
        worktree: {
          decision,
          ...(decision === 'discard' ? {
            fingerprint
          } : {})
        }
      }, ['WORKTREE_DIRTY']);
      return value2 === true ? (archiveReview.value = null, null) : value2 || null;
    },
    cancelArchiveReview() {
      if (!actionPending.value) {
        archiveReview.value = null;
      }
    },
    openInitRepo(projectId) {
      if (projectId) {
        initRepoTarget.value = {
          projectId
        };
      }
    },
    closeInitRepo() {
      initRepoTarget.value = null;
    },
    async restore(arg2) {
      return (await fn({
        type: 'session.restore',
        sessionId: arg2.id
      })) === true;
    },
    async rename(sessionId, title) {
      return (await fn({
        type: 'session.rename',
        sessionId,
        title
      })) === true;
    },
    requestRelocate(value) {
      relocateTarget.value = value;
      relocateTick.value++;
    },
    consumeRelocateTarget() {
      const value = relocateTarget.value;
      return relocateTarget.value = null, value;
    },
    requestScratchDeleteConfirm(arg2, fileCount) {
      scratchDeleteRequest.value = {
        sessionId: arg2.id,
        title: arg2.title,
        fileCount
      };
    },
    clearError() {
      actionError.value = null;
    }
  };
}
