<script lang="ts">
import { CornerUpLeftIcon, RotateCcwIcon } from "lucide-vue-next";
import { computed, inject, nextTick, onBeforeUnmount, onMounted, provide, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import { fn_hie } from "@/shared/lib/settingsText.js";
import { const_nd } from "@/ssh/lib/workbenchUiState.js";
import { const_Qr } from "@/ssh/lib/orchestratorApi.js";
import { fn_Ml } from "@/workbench/lib/attachments.js";
import { createMentionSearch } from "@/workbench/lib/mentionSearch.js";
import { promptEntries } from "@/workbench/lib/promptHistory.js";
import { buildSlashCommands } from "@/workbench/lib/slashCommands.js";
import WorkbenchComposer from "@/workbench/WorkbenchComposer.vue";
import { fn_ao } from "@/workbench/lib/newSessionDraft.js";
import WorkbenchTranscript from "@/workbench/WorkbenchTranscript.vue";
import WorkbenchApprovalCard from "@/workbench/WorkbenchApprovalCard.vue";
import WebPageCard from "@/workbench/WebPageCard.vue";
import { pageCardEntries } from "@/workbench/lib/pageCards.js";
import { useComputerUse } from "@/shared/lib/computerUseApi.js";
import ContextUsagePopover from "@/workbench/ContextUsagePopover.vue";
import { useModeLimits } from "@/workbench/lib/modeLimits.js";
import WorkbenchDeniedNotice from "@/workbench/WorkbenchDeniedNotice.vue";
import { fn_xd, pendingQuestion } from "@/workbench/lib/sideSession.js";

function fn_workbenchLeadLineReopened(arg, arg2, arg3 = {}) {
  const list = [],
    value = arg3.parentIsLead !== false;
  for (const item of arg) {
    if (item.kind !== 'resolved' && item.kind !== 'reopened') continue;
    const value2 = item.by === 'lead' && !value ? 'parent' : item.by,
      by = arg2(`workbenchLead.by.${value2}`),
      summary = typeof item.detail.summary == 'string' && item.detail.summary ? item.detail.summary : '',
      text = item.kind === 'reopened' ? arg2('workbenchLead.line.reopened', {
        by
      }) : summary ? arg2('workbenchLead.line.resolvedWith', {
        by,
        summary
      }) : arg2('workbenchLead.line.resolved', {
        by
      });
    list.push({
      type: 'notice',
      id: `lead-log:${item.id}`,
      level: 'info',
      key: `lead.${item.kind}`,
      text,
      ts: item.createdAt
    });
  }
  return list;
}
function fn_oE(arg, arg2) {
  if (!arg2.length) return [...arg];
  const list = [],
    value = [...arg2].sort((value2, value3) => value2.ts.localeCompare(value3.ts));
  for (const item of arg) {
    for (; value.length && value[0].ts < item.ts;) {
      list.push(value.shift());
    }
    list.push(item);
  }
  return list.concat(value);
}
const const_iE = /^<(task-brief|cross-session-message) ([^>]*)>\n([\s\S]*)\n<\/\1>$/;
function fn_rE(arg) {
  return arg.map(item => {
    if (item.type !== 'user') return item;
    const value = const_iE.exec(item.text);
    if (!value) return item;
    const text = value[3].replace(/&lt;(\s*\/?\s*)(task-brief|cross-session-message)/gi, '<$1$2');
    return {
      ...item,
      text
    };
  });
}
const const_TE = 80;
</script>

<script setup lang="ts">
const root = ref(null);
const transcriptWrap = ref(null);
const dockEl = ref(null);
const transcriptRef = ref(null);
const compactControls = ref(true);
let resizeObserver;
let resizeObserver2;
let value = null;
let value2 = true;
let scrollTop = 0;
let count = 0;
let value3 = null;
function fn(arg) {
  return arg.scrollHeight - arg.scrollTop - arg.clientHeight <= const_TE;
}
function fn2() {
  if (!value) return;
  const scrollTop2 = value.scrollTop;
  if (scrollTop2 < scrollTop - 1) {
    value2 = fn(value);
  } else {
    if (fn(value)) {
      value2 = true;
    }
  }
  scrollTop = scrollTop2;
}
function fn3(arg) {
  const target = arg.target;
  if (target?.tagName === 'DETAILS' && target.open) {
    count = Date.now() + 120;
  }
}
function fn4() {
  if (!value2 || !value || Date.now() < count || value3 !== null) return;
  const fn12 = () => {
      value3 = null;
      !(!value2 || !value) && (transcriptRef.value?.jumpToLatest?.(), value.scrollTop = value.scrollHeight, scrollTop = value.scrollTop);
    },
    requestAnimationFrame2 = globalThis.requestAnimationFrame;
  value3 = typeof requestAnimationFrame2 == 'function' ? requestAnimationFrame2(fn12) : setTimeout(fn12, 0);
}
function fn5() {
  if (value3 === null) return;
  const cancelAnimationFrame2 = globalThis.cancelAnimationFrame;
  if (typeof cancelAnimationFrame2 == 'function' && typeof value3 == 'number') {
    cancelAnimationFrame2(value3);
  } else {
    clearTimeout(value3);
  }
  value3 = null;
}
onMounted(() => {
  if (!root.value) return;
  compactControls.value = root.value.getBoundingClientRect().width < 420;
  value = transcriptWrap.value?.querySelector('[data-testid="workbench-transcript"]') ?? null;
  const value8 = value?.querySelector('.wb-transcript__column') ?? null;
  value?.addEventListener('scroll', fn2, {
    passive: true
  });
  transcriptWrap.value?.addEventListener('toggle', fn3, true);
  if (typeof ResizeObserver == 'function') {
    resizeObserver2 = new ResizeObserver(() => {
      fn4();
    });
    if (value) {
      resizeObserver2.observe(value);
    }
    if (value8) {
      resizeObserver2.observe(value8);
    }
    if (dockEl.value) {
      resizeObserver2.observe(dockEl.value);
    }
    resizeObserver = new ResizeObserver(arg => {
      for (const item of arg) {
        if (item.target === root.value) {
          compactControls.value = item.contentRect.width < 420;
        }
      }
    });
    resizeObserver.observe(root.value);
  }
  nextTick(() => {
    if (value && value2) {
      value.scrollTop = value.scrollHeight;
      scrollTop = value.scrollTop;
    }
  });
});
onBeforeUnmount(() => {
  fn5();
  value?.removeEventListener('scroll', fn2);
  transcriptWrap.value?.removeEventListener('toggle', fn3, true);
  resizeObserver2?.disconnect();
  resizeObserver?.disconnect();
});
const props = defineProps({
  sessionId: {},
  models: {},
  channels: {
    default: () => []
  },
  fallbackEfforts: {
    default: () => []
  },
  availableModes: {
    default: undefined
  },
  allowBypass: {
    type: Boolean,
    default: false
  },
  refreshCatalog: {
    type: [Function, null],
    default: null
  },
  pluginMenuItems: {
    default: () => []
  },
  resolved: {
    default: null
  },
  leadId: {
    default: null
  },
  leadTitle: {
    default: null
  },
  parentIsLead: {
    type: Boolean,
    default: true
  },
  projectPaused: {
    type: Boolean
  },
  reopening: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['openSession', 'reopen', 'openLink', 'openSettings']);
const {
  t,
  te
} = useI18n();
const value4 = inject(const_Qr);
const value5 = value4.sessionState(props.sessionId);
const computedValue = computed(() => value5.value.view);
const value6 = value4.draftOf(props.sessionId);
const modeLimits = useModeLimits(() => props.models, () => computedValue.value?.model ?? null);
const sending = ref(false);
const error = ref(null);
const set21 = ref(new Set());
const state2 = ref({});
const approvalHint = ref(null);
const log = ref([]);
const map2 = new Map();
const mentionSearch = createMentionSearch((text, limit) => value4.searchFiles(computedValue.value?.projectId, text, {
  sessionId: props.sessionId,
  limit
}));
const {
  known: mentionCandidates,
  results: mentionResults,
  loading: mentionLoading
} = mentionSearch;
const running = computed(() => ['starting', 'running', 'waiting_approval', 'stopping'].includes(computedValue.value?.state ?? ''));
const archived = computed(() => computedValue.value?.state === 'archived');
const computedValue2 = computed(() => fn_hie({
  models: props.models,
  sessionModel: computedValue.value?.model ?? null,
  sessionEffort: computedValue.value?.effort ?? null,
  fallbackEfforts: props.fallbackEfforts
}));
const computedValue3 = computed(() => {
  const set22 = new Set(computedValue.value?.pendingConfig.map(arg => arg.field) ?? []);
  return {
    model: set22.has('model'),
    effort: set22.has('effort'),
    permissionMode: set22.has('permissionMode')
  };
});
const items = computed(() => fn_oE(fn_rE(computedValue.value?.transcript ?? []), fn_workbenchLeadLineReopened(log.value, t, {
  parentIsLead: props.parentIsLead
})));
// The browser panel beside this view belongs to the lead session, so a card opens its page the way a link here does.
const browser = useComputerUse();
const pageEntries = computed(() => pageCardEntries(computedValue.value));
async function showPage(page) {
  emit('openLink', page.url);
  return { ok: true };
}
async function fn6() {
  try {
    log.value = (await value4.lead.info(props.sessionId)).log;
  } catch {}
}
watch(() => `${props.resolved?.at ?? ''}`, () => {
  fn6();
}, {
  immediate: true
});
function fn7(arg) {
  const value8 = `workbenchChat.errors.${arg.code}`;
  return te(`${value8}.title`) ? `${t(`${value8}.title`)}\uFF1A${t(`${value8}.reason`)}` : arg.message || arg.code;
}
async function fn8(arg, arg2) {
  if (sending.value || archived.value) return;
  approvalHint.value = null;
  const value8 = fn_ao(computedValue.value?.transcript, expiredPermissionIds.value);
  if (arg !== 'queue.add' && !value8.length) {
    const question = pendingQuestion(computedValue.value?.transcript, arg2, item => expiredPermissionIds.value.has(item.id) || fn11(item));
    if (question) {
      if (value6.text === arg2.text) {
        value6.text = '';
      }
      await handleRespond({
        requestId: question.id,
        decision: 'allow',
        scope: 'once',
        response: arg2.text.trim()
      });
      if (state2.value[question.id] && !value6.text) {
        value6.text = arg2.text;
      }
      return;
    }
  }
  if (arg !== 'queue.add' && value8.length > 0) {
    const value9 = fn_xd({
      text: arg2.text,
      pendingApprovalIds: value8.map(item => item.id),
      hasAttachments: arg2.attachmentIds.length > 0
    });
    if (value9.kind === 'respond') {
      if (value6.text === arg2.text) {
        value6.text = '';
      }
      await handleRespond(value9.decision === 'allow' ? {
        requestId: value9.requestId,
        decision: 'allow',
        scope: 'once'
      } : {
        requestId: value9.requestId,
        decision: 'deny'
      });
      return;
    }
    if (value9.kind === 'ambiguous') {
      approvalHint.value = t('workbenchPerm.multiplePendingHint');
      return;
    }
  }
  const type = arg !== 'queue.add' && (value8.length > 0 || computedValue.value?.state === 'waiting_approval') ? 'queue.add' : arg;
  sending.value = true;
  error.value = null;
  const text = arg2.text,
    set22 = new Set(arg2.attachmentIds);
  try {
    const value9 = await value4.command({
      type,
      sessionId: props.sessionId,
      text: arg2.text,
      ...(arg2.attachmentIds.length ? {
        attachmentIds: arg2.attachmentIds
      } : {}),
      ...(arg2.mentions.length ? {
        mentions: arg2.mentions
      } : {}),
      ...(type === 'message.steer' ? {
        priority: 'next'
      } : {})
    });
    if (value9.ok) {
      if (type !== 'queue.add') showLatest();
      if (value6.text === text) {
        value6.text = '';
      }
      value6.attachments = value6.attachments.filter(attachment => !(attachment.attachmentId && set22.has(attachment.attachmentId)));
    } else {
      error.value = t('workbenchComposer.sendFailed', {
        reason: fn7(value9.error)
      });
    }
  } finally {
    sending.value = false;
  }
}
async function fn9(type, arg = {}) {
  const value8 = await value4.command({
    type,
    sessionId: props.sessionId,
    ...arg
  });
  return value8.ok || (error.value = fn7(value8.error)), value8.ok;
}
async function handleQueueSend(arg) {
  if (await fn9('queue.send_now', {
    itemId: arg.itemId
  })) showLatest();
}
/** The user's own message has gone out: show it, wherever he was reading. */
function showLatest() {
  value2 = true;
  fn4();
}
async function fn10(arg) {
  const value8 = map2.get(arg);
  if (!value8 || !value4.upload) return;
  const value9 = await value4.upload(value8, props.sessionId);
  value6.attachments = value6.attachments.map(attachment => attachment.localId !== arg ? attachment : value9.ok ? {
    ...attachment,
    status: 'ready',
    attachmentId: value9.attachment.attachmentId,
    errorCode: null
  } : {
    ...attachment,
    status: 'error',
    errorCode: value9.error.code
  });
}
function handleFilesSelected(arg) {
  const value8 = fn_Ml(value6.attachments, arg);
  value6.attachments = [...value6.attachments, ...value8.map(item => item.chip)];
  for (const item of value8) {
    if (item.file) {
      map2.set(item.chip.localId, item.file);
      fn10(item.chip.localId);
    }
  }
}
function handleRemoveAttachment(arg) {
  map2.delete(arg);
  value6.attachments = value6.attachments.filter(attachment => attachment.localId !== arg);
}
function handleRetryAttachment(arg) {
  value6.attachments = value6.attachments.map(attachment => attachment.localId === arg ? {
    ...attachment,
    status: 'uploading',
    errorCode: null
  } : attachment);
  fn10(arg);
}
function handleMentionQuery(text) {
  if (computedValue.value?.projectId && value4.searchFiles) mentionSearch.query(text);
}
async function handleTakeBack(item) {
  if ((await fn9('queue.remove', {
    itemId: item.itemId
  })) && !value6.text) value6.text = item.text;
}
const slashItems = computed(() => buildSlashCommands({
  engine: computedValue.value?.engineCommands ?? [],
  names: computedValue.value?.engine.slashCommands ?? [],
  skills: computedValue.value?.engine.skills ?? [],
  app: false
}));
const promptHistory = computed(() => promptEntries(computedValue.value?.transcript));
function handleSetModel(arg) {
  fn9('session.set_model', arg);
}
function handleSetEffort(arg) {
  fn9('session.set_effort', arg);
}
function handleSetPermissionMode(arg) {
  fn9('session.set_permission_mode', arg);
}
const open = ref(false);
const requestStatus = ref('idle');
const requestError = ref(null);
async function handleRequestContext() {
  if (requestStatus.value !== 'loading') {
    requestStatus.value = 'loading';
    requestError.value = null;
    try {
      const value8 = await value4.command({
        type: 'context.request',
        sessionId: props.sessionId
      });
      if (!value8.ok) {
        requestStatus.value = 'error';
        requestError.value = fn7(value8.error);
        return;
      }
      requestStatus.value = 'idle';
    } catch (error2) {
      requestStatus.value = 'error';
      requestError.value = error2 instanceof Error ? error2.message : 'REQUEST_FAILED';
    }
  }
}
async function submit(arg) {
  return value4.command(arg);
}
async function handleRespond(arg) {
  if (set21.value.has(arg.requestId)) return;
  set21.value = new Set([...set21.value, arg.requestId]);
  const value8 = {
    ...state2.value
  };
  delete value8[arg.requestId];
  state2.value = value8;
  try {
    const value9 = await value4.command({
      type: 'permission.respond',
      sessionId: props.sessionId,
      requestId: arg.requestId,
      decision: arg.decision,
      ...(arg.decision === 'allow' ? {
        scope: arg.scope ?? 'once'
      } : {}),
      ...(arg.alwaysScope ? {
        alwaysScope: arg.alwaysScope
      } : {}),
      ...(arg.message ? {
        message: arg.message
      } : {}),
      ...(arg.answers ? {
        answers: arg.answers
      } : {}),
      ...(arg.response ? {
        response: arg.response
      } : {})
    });
    if (!value9.ok) {
      state2.value = {
        ...state2.value,
        [arg.requestId]: fn7(value9.error)
      };
      return;
    }
    if (arg.nextMode) {
      await fn9('session.set_permission_mode', {
        mode: arg.nextMode
      });
    }
  } finally {
    const set22 = new Set(set21.value);
    set22.delete(arg.requestId);
    set21.value = set22;
  }
}
function fn11(arg) {
  return arg.status === 'pending' && !!computedValue.value && !computedValue.value.pendingApprovals.includes(arg.id);
}
const expiredPermissionIds = computed(() => {
  const set22 = new Set(),
    value8 = computedValue.value;
  if (!value8) return set22;
  for (const item of value8.transcript) {
    if (item.type === 'permission' && item.status === 'pending' && !value8.pendingApprovals.includes(item.id)) {
      set22.add(item.id);
    }
  }
  return set22;
});
const attentionRequired = computed(() => archived.value ? false : (computedValue.value?.transcript ?? []).some(item => item.type === 'permission' && item.status === 'pending' && !expiredPermissionIds.value.has(item.id)));
watch(() => [value6.text, computedValue.value?.pendingApprovals.length ?? 0], ([, arg]) => {
  if (approvalHint.value && arg <= 1) {
    approvalHint.value = null;
  }
});
const computedValue4 = computed(() => {
  const resolved2 = props.resolved;
  if (!resolved2) return '';
  const value8 = resolved2.by === 'lead' && !props.parentIsLead ? 'parent' : resolved2.by,
    by = t(`workbenchLead.by.${value8}`);
  return resolved2.summary ? t('workbenchLead.view.resolvedWith', {
    by,
    summary: resolved2.summary
  }) : t('workbenchLead.view.resolvedBy', {
    by
  });
});
const computedValue5 = computed(() => (props.leadId ? value4.sessionTitle?.(props.leadId)?.trim() : '') || props.leadTitle?.trim() || '');
provide(const_nd, arg => props.leadId && arg === props.leadId && computedValue5.value ? computedValue5.value : value4.sessionTitle?.(arg) ?? null);
defineExpose({
  sessionId: props.sessionId
});
</script>

<template>
  <section
    ref_key="root"
    ref="root"
    class="wb-side-view"
    :data-side-view="sessionId"
    :aria-label="computedValue?.title || t('workbenchLead.view.untitled')"
  >
    <button
      v-if="leadId"
      type="button"
      class="wb-side-origin"
      data-side-origin=""
      @click="emit('openSession', leadId)"
    >
      <CornerUpLeftIcon :size="13" :stroke-width="1.75" aria-hidden="true" />
      <span>{{ t(parentIsLead ? 'workbenchLead.view.createdBy' : 'workbenchLead.view.createdBySession', { title: computedValue5 || t('workbenchLead.view.untitled') }) }}</span>
    </button>
    <WbAlert v-if="value5.status === 'error'" variant="danger" class="wb-side-state">
      <span>{{ t('workbenchLead.view.loadFailed') }}</span>
    </WbAlert>
    <div ref_key="transcriptWrap" ref="transcriptWrap" class="wb-side-transcript">
      <WorkbenchTranscript
        ref_key="transcriptRef"
        ref="transcriptRef"
        :items="items"
        :mode="value4.transcriptMode()"
        :running="running"
        :loading="value5.status === 'loading'"
        :archived="archived"
        :expired-permission-ids="expiredPermissionIds"
        :anchored-entries="pageEntries"
        @open-link="emit('openLink', $event)"
      >
        <template #anchor="{ entry }">
          <WebPageCard
            :page="entry.data.page"
            :state="null"
            :available="browser.available"
            :show="showPage"
            :open-external="browser.openExternal"
          />
        </template>
        <template #permission="{ item }">
          <WorkbenchApprovalCard
            :item="item"
            :session-id="sessionId"
            :submit="submit"
            :cwd="computedValue?.cwd ?? null"
            :pending="set21.has(item.id)"
            :expired="fn11(item)"
            :error="state2[item.id] ?? null"
            :allow-bypass="allowBypass"
            :available-modes="availableModes"
            :disabled-modes="modeLimits.disabledModes.value"
            :composer-draft="value6.text"
            @respond="handleRespond"
            @open-link="emit('openLink', $event)"
          />
        </template>
        <template #empty>
          <p class="wb-side-empty">{{ t('workbenchShell.page.emptyPrompt') }}</p>
        </template>
      </WorkbenchTranscript>
    </div>
    <div ref_key="dockEl" ref="dockEl" class="wb-side-dock">
      <div v-if="resolved" class="wb-side-resolved" role="status" data-side-resolved="">
        <span class="wb-side-resolved-mark" aria-hidden="true" />
        <span class="wb-side-resolved-text"><strong>{{ t('workbenchLead.view.resolved') }}</strong> · {{ computedValue4 }}</span>
        <WbButton
          variant="outline"
          size="xs"
          class="wb-side-reopen"
          :loading="reopening"
          :disabled="reopening"
          data-side-reopen=""
          @click="emit('reopen', sessionId)"
        ><RotateCcwIcon :size="13" :stroke-width="1.75" aria-hidden="true" />{{ t('workbenchLead.view.reopen') }}</WbButton>
      </div>
      <WorkbenchDeniedNotice
        v-if="!attentionRequired &amp;&amp; !archived"
        class="wb-side-denied"
        :session-id="sessionId"
        :transcript="items"
        :permission-mode="computedValue?.permissionMode"
        :busy="!!computedValue3.permissionMode"
        @set-permission-mode="handleSetPermissionMode"
      />
      <WorkbenchComposer
        v-model="value6.text"
        :placeholder="compactControls ? t('workbenchLead.view.messagePlaceholder') : undefined"
        :attachments="value6.attachments"
        :running="running"
        :sending="sending"
        :disabled="projectPaused || value5.status !== 'ready'"
        :archived="archived"
        :queue="computedValue?.queue ?? []"
        :resource-project="computedValue && [undefined, null, 'local-claude'].includes(computedValue.runnerKind) ? computedValue.projectId ?? null : undefined"
        :mention-candidates="mentionCandidates"
        :mention-results="mentionResults"
        :mention-loading="mentionLoading"
        :history="promptHistory"
        :slash-items="slashItems"
        :models="models"
        :channels="channels"
        :model="computedValue2.model"
        :effort="computedValue2.effort"
        :refresh-catalog="refreshCatalog"
        :fallback-efforts="fallbackEfforts"
        :pending-model="computedValue3.model"
        :pending-effort="computedValue3.effort"
        :permission-mode="computedValue?.permissionMode ?? 'default'"
        :available-modes="availableModes"
        :allow-bypass="allowBypass"
        :pending-permission="computedValue3.permissionMode"
        :attention-required="attentionRequired"
        :waiting-approval="attentionRequired || computedValue?.state === 'waiting_approval'"
        :approval-hint="approvalHint"
        :compact-controls="compactControls"
        :context="computedValue?.context ?? null"
        :plugin-menu-items="pluginMenuItems"
        :error="error"
        @send="fn8('message.send', $event)"
        @steer="fn8('message.steer', $event)"
        @queue-add="fn8('queue.add', $event)"
        @queue-update="fn9('queue.update', $event)"
        @queue-remove="fn9('queue.remove', $event)"
        @queue-send="handleQueueSend"
        @queue-reorder="fn9('queue.reorder', { itemIds: $event })"
        @queue-take-back="handleTakeBack"
        @interrupt="fn9('turn.interrupt')"
        @set-model="handleSetModel"
        @set-effort="handleSetEffort"
        @set-permission-mode="handleSetPermissionMode"
        @open-bypass-settings="emit('openSettings', 'workbench')"
        @open-plugins-settings="emit('openSettings', 'wb-plugins')"
        @files-selected="handleFilesSelected"
        @remove-attachment="handleRemoveAttachment"
        @retry-attachment="handleRetryAttachment"
        @mention-query="handleMentionQuery"
      >
        <template #context="{ running: running2 }">
          <ContextUsagePopover
            v-model:open="open"
            compact=""
            :running="running2"
            :session-id="sessionId"
            :context="computedValue?.context ?? null"
            :readonly="archived"
            :request-status="requestStatus"
            :request-error="requestError"
            @request-context="handleRequestContext"
            @compact="fn8('message.send', { text: '/compact', attachmentIds: [], mentions: [] })"
          />
        </template>
      </WorkbenchComposer>
    </div>
  </section>
</template>

<style scoped>
.wb-side-view :deep(textarea::-moz-placeholder) {
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-side-view :deep(textarea::placeholder) {
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-side-view {
  display: flex;
  flex: 1 1 0%;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.wb-side-origin {
  align-items: center;
  background: transparent;
  border: 0;
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: flex;
  flex-shrink: 0;
  font: inherit;
  font-size: var(--wb-text-xs,12px);
  gap: 6px;
  min-height: 30px;
  padding: 4px 14px;
  text-align: left;
  width: 100%;
}

.wb-side-origin span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-side-origin:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-side-state {
  margin: 8px 12px;
  width: auto;
}

.wb-side-transcript {
  display: flex;
  flex: 1 1 0%;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.wb-side-transcript :deep(.wb-transcript) {
  flex: 1 1 0%;
  min-height: 0;
}

.wb-side-empty {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm,13px);
  margin: 0;
  padding: 24px 14px;
  text-align: center;
}

.wb-side-dock {
  flex-shrink: 0;
  min-width: 0;
  padding: 4px 12px 10px;
}

.wb-side-denied {
  margin-bottom: 8px;
}

.wb-side-resolved {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-fg-2);
  display: flex;
  font-size: var(--wb-text-xs,12px);
  gap: 8px;
  margin: 0 0 6px;
  padding: 6px 10px;
}

.wb-side-resolved-mark {
  background: var(--wb-success);
  border-radius: 50%;
  flex-shrink: 0;
  height: 8px;
  width: 8px;
}

.wb-side-resolved-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-side-resolved-text strong {
  color: var(--wb-fg-0);
  font-weight: 500;
}

.wb-side-reopen {
  flex-shrink: 0;
}

button:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}
</style>
