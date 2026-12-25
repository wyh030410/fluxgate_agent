<script setup lang="ts">
import { MessageSquarePlusIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbButton from "@/shared/WbButton.vue";
import PaneEmpty from "@/workbench/PaneEmpty.vue";
import WbScrollArea from "@/shared/WbScrollArea.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import { fn_planErrorAlreadyResolved } from "@/shared/lib/planErrors.js";
import { fn_cs, fn_os } from "@/vendor/codemirror.js";
import WbCodeBlockActions from "@/workbench/WbCodeBlockActions.vue";
import { fn_Ol } from "@/workbench/lib/newSessionDraft.js";
import { FEEDBACK_MAX, feedbackText, latestPlan, quoteOf } from "@/workbench/lib/planComments.js";

const props = defineProps({
  session: {
    default: null
  },
  sessionId: {},
  archived: {
    type: Boolean
  },
  /** Answers the waiting plan request, or sends a message when none waits; resolves to {ok, error}. */
  submit: {
    type: Function
  },
  send: {
    type: Function
  }
});
const emit = defineEmits(['openLink']);
const { t } = useI18n();
const STATUS = {
  pending: ['statusPending', 'warning'],
  allowed: ['statusApproved', 'success'],
  denied: ['statusKept', 'neutral'],
  cancelled: ['statusCancelled', 'neutral']
};
const plan = computed(() => latestPlan(props.session));
const status = computed(() => STATUS[plan.value?.status] ?? STATUS.cancelled);
const html = computed(() => {
  try {
    return plan.value ? fn_os(plan.value.text, {}) : null;
  } catch {
    return null;
  }
});
const pane = ref(null);
const body = ref(null);
fn_Ol(body, () => html.value ?? '', {
  actionsComponent: WbCodeBlockActions,
  foldLabel: () => t('workbench.plan.card.foldCode'),
  unfoldLabel: () => t('workbench.plan.card.unfoldCode'),
  wrapLabel: () => t('workbench.plan.card.wrapCode'),
  copyLabel: () => t('workbench.plan.card.copy'),
  copiedLabel: () => t('workbench.plan.card.copied'),
  onCopy: text => {
    globalThis.navigator?.clipboard?.writeText(text);
  }
});
const input = ref(null);
const list = ref(null);
const selection = ref(null);
const quote = ref(null);
const draft = ref('');
const comments = ref([]);
const sending = ref(false);
const error = ref(null);
const feedback = computed(() => feedbackText(t('workbench.plan.pane.feedbackHeading'), comments.value));
const tooLong = computed(() => feedback.value.length > FEEDBACK_MAX);

// A new plan: comments on the one before no longer fit.
watch(() => plan.value?.id, () => {
  comments.value = [];
  close();
});
function readSelection() {
  const picked = globalThis.getSelection?.();
  selection.value = null;
  if (props.archived || !picked || picked.isCollapsed || !picked.rangeCount) return;
  const range = picked.getRangeAt(0);
  if (!body.value?.contains(range.commonAncestorContainer)) return;
  const text = quoteOf(picked.toString());
  if (!text) return;
  const rects = range.getClientRects(),
    last = rects[rects.length - 1] ?? range.getBoundingClientRect(),
    frame = pane.value.getBoundingClientRect();
  selection.value = {
    text,
    left: Math.max(8, Math.min(last.right - frame.left, frame.width - 130)),
    top: Math.max(8, Math.min(last.bottom - frame.top + 6, frame.height - 44))
  };
}
async function startComment() {
  quote.value = selection.value.text;
  selection.value = null;
  draft.value = '';
  await nextTick();
  input.value?.focus();
}
function close() {
  selection.value = null;
  quote.value = null;
  draft.value = '';
}
async function add() {
  const text = draft.value.trim();
  if (!text) return;
  comments.value.push({ quote: quote.value, text });
  error.value = null;
  close();
  await nextTick();
  list.value?.lastElementChild?.scrollIntoView?.({ block: 'nearest' });
}
function handleKeydown(event) {
  if (event.isComposing || event.keyCode === 229) return;
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    add();
  } else if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    close();
  }
}
async function sendAll() {
  if (sending.value || tooLong.value || !comments.value.length) return;
  sending.value = true;
  error.value = null;
  const text = feedback.value;
  try {
    const result = plan.value.status === 'pending' ? await props.submit({
      type: 'permission.respond',
      sessionId: props.sessionId,
      requestId: plan.value.id,
      decision: 'deny',
      message: text
    }) : await props.send(text);
    if (!result?.ok) {
      error.value = t(fn_planErrorAlreadyResolved(result?.error?.code ?? 'INTERNAL'));
    } else {
      comments.value = [];
    }
  } catch {
    error.value = t(fn_planErrorAlreadyResolved('INTERNAL'));
  } finally {
    sending.value = false;
  }
}
function handleClick(event) {
  const action = fn_cs(event, text => {
    globalThis.navigator?.clipboard?.writeText(text);
  });
  if (action?.kind === 'link' && action.href) {
    event.stopPropagation();
    emit('openLink', action.href);
  }
}
</script>

<template>
  <div ref="pane" class="wb-plan-pane" data-testid="workbench-plan-pane">
    <PaneEmpty v-if="!plan" art="plan" :title="t('workbench.plan.pane.empty')" />
    <template v-else>
      <div class="wb-plan-pane__head">
        <WbBadge :variant="status[1]" size="sm" data-plan-status="">{{ t(`workbench.plan.pane.${status[0]}`) }}</WbBadge>
        <span v-if="!archived" class="wb-plan-pane__hint">{{ t('workbench.plan.pane.commentHint') }}</span>
      </div>
      <WbScrollArea class="wb-plan-pane__scroll" @scroll.capture="selection = null">
        <div
          ref="body"
          class="wb-plan-pane__body"
          tabindex="0"
          :aria-label="t('workbench.plan.pane.title')"
          @mouseup="readSelection"
          @keyup="readSelection"
          @click="handleClick"
        >
          <div v-if="html !== null" class="wb-plan-pane__md" v-html="html" />
          <pre v-else class="wb-plan-pane__plain">{{ plan.text }}</pre>
        </div>
      </WbScrollArea>
      <button
        v-if="selection"
        type="button"
        class="wb-plan-pane__pick"
        data-plan-comment=""
        :style="{ left: `${selection.left}px`, top: `${selection.top}px` }"
        @mousedown.prevent=""
        @click="startComment"
      >
        <MessageSquarePlusIcon :size="16" :stroke-width="1.75" aria-hidden="true" /> {{ t('workbench.plan.pane.comment') }}
      </button>
      <footer v-if="comments.length || quote" class="wb-plan-pane__foot">
        <ul v-if="comments.length" ref="list" class="wb-plan-pane__list" :aria-label="t('workbench.plan.pane.comments')">
          <li v-for="(item, index) in comments" :key="index" data-plan-comment-item="">
            <div class="wb-plan-pane__item">
              <q class="wb-plan-pane__quote">{{ item.quote }}</q>
              <span class="wb-plan-pane__text">{{ item.text }}</span>
            </div>
            <WbTooltip :text="t('workbench.plan.pane.removeComment')">
              <button
                type="button"
                class="wb-plan-pane__remove"
                :aria-label="t('workbench.plan.pane.removeComment')"
                :disabled="sending"
                @click="comments.splice(index, 1)"
              >
                <XIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
              </button>
            </WbTooltip>
          </li>
        </ul>
        <form v-if="quote" class="wb-plan-pane__form" @submit.prevent="add" @keydown="handleKeydown">
          <q class="wb-plan-pane__quote">{{ quote }}</q>
          <WbTextarea
            ref="input"
            v-model="draft"
            size="sm"
            rows="2"
            maxlength="1000"
            :aria-label="t('workbench.plan.pane.comment')"
            :placeholder="t('workbench.plan.pane.commentPlaceholder')"
          />
          <div class="wb-plan-pane__actions">
            <WbButton variant="ghost" size="sm" @click="close">{{ t('workbench.plan.pane.cancel') }}</WbButton>
            <WbButton type="submit" variant="secondary" size="sm" :disabled="!draft.trim()" data-plan-comment-add="">{{ t('workbench.plan.pane.addComment') }}</WbButton>
          </div>
        </form>
        <WbAlert v-if="tooLong || error" variant="danger" compact="">{{ error ?? t('workbench.plan.pane.tooLong') }}</WbAlert>
        <div v-if="comments.length && !quote" class="wb-plan-pane__actions">
          <WbButton
            variant="default"
            size="sm"
            :loading="sending"
            :disabled="sending || tooLong || archived"
            data-plan-comments-send=""
            @click="sendAll"
          >{{ t(plan.status === 'pending' ? 'workbench.plan.pane.sendKeep' : 'workbench.plan.pane.send', { n: comments.length }) }}</WbButton>
        </div>
      </footer>
    </template>
  </div>
</template>

<style scoped>
.wb-plan-pane {
  background: var(--wb-bg-canvas);
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  position: relative;
}

.wb-plan-pane__head {
  align-items: center;
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  flex-shrink: 0;
  gap: 10px;
  min-height: 40px;
  padding: 4px 16px;
  box-sizing: border-box;
}

.wb-plan-pane__hint {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-plan-pane__scroll {
  flex: 1;
  min-height: 0;
}

.wb-plan-pane__body {
  font-size: var(--wb-text-sm,13px);
  line-height: 1.6;
  outline: none;
  overflow-wrap: anywhere;
  padding: 12px 16px 24px;
  user-select: text;
}

.wb-plan-pane__plain {
  font-family: var(--font-body);
  margin: 0;
  white-space: pre-wrap;
}

.wb-plan-pane__md :deep(h1),
.wb-plan-pane__md :deep(h2),
.wb-plan-pane__md :deep(h3),
.wb-plan-pane__md :deep(h4) {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base,14px);
  font-weight: 600;
  margin: 14px 0 6px;
}

.wb-plan-pane__md :deep(> :first-child) {
  margin-top: 0;
}

.wb-plan-pane__md :deep(ol),
.wb-plan-pane__md :deep(p),
.wb-plan-pane__md :deep(ul) {
  margin: 6px 0;
}

.wb-plan-pane__md :deep(ol),
.wb-plan-pane__md :deep(ul) {
  padding-left: 1.6em;
}

.wb-plan-pane__md :deep(code) {
  background: var(--wb-code-bg,var(--wb-bg-subtle));
  border-radius: var(--wb-radius-xs,4px);
  color: var(--wb-code-fg,var(--wb-fg-1));
  font-family: var(--font-mono);
  font-size: var(--wb-text-xs,12px);
  padding: 1px 4px;
}

.wb-plan-pane__md :deep(.wb-md-code) {
  background: var(--wb-code-bg,var(--wb-bg-subtle));
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-sm,6px);
  margin: 8px 0;
  overflow: hidden;
}

.wb-plan-pane__md :deep(.wb-md-code__bar) {
  align-items: center;
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-3);
  display: flex;
  font-size: var(--wb-text-xs,12px);
  justify-content: space-between;
  padding: 3px 10px;
}

.wb-plan-pane__md :deep(.wb-md-code__actions) {
  align-items: center;
  display: inline-flex;
  gap: 2px;
}

.wb-plan-pane__md :deep(.wb-md-code.is-folded pre) {
  display: none;
}

.wb-plan-pane__md :deep(.wb-md-code.is-wrapped pre code) {
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.wb-plan-pane__md :deep(pre) {
  margin: 0;
  overflow-x: auto;
  padding: 8px 10px;
}

.wb-plan-pane__md :deep(pre code) {
  background: none;
  padding: 0;
}

.wb-plan-pane__md :deep(table) {
  border-collapse: collapse;
}

.wb-plan-pane__md :deep(td),
.wb-plan-pane__md :deep(th) {
  border: 1px solid var(--wb-border);
  padding: 4px 8px;
}

.wb-plan-pane__pick {
  align-items: center;
  background: var(--wb-bg-elevated,var(--wb-bg-surface));
  border: 1px solid var(--wb-border-strong);
  border-radius: var(--wb-radius-sm,6px);
  box-shadow: var(--wb-shadow-md,0 4px 12px rgb(0 0 0 / 30%));
  color: var(--wb-fg-0);
  cursor: pointer;
  display: inline-flex;
  font: inherit;
  font-size: var(--wb-text-xs,12px);
  gap: 6px;
  height: 32px;
  outline: none;
  padding: 0 10px;
  position: absolute;
  white-space: nowrap;
  z-index: 2;
}

.wb-plan-pane__pick:hover {
  background: var(--wb-bg-hover);
}

.wb-plan-pane__pick:focus-visible,
.wb-plan-pane__remove:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-plan-pane__foot {
  background: var(--wb-bg-surface);
  border-top: 1px solid var(--wb-border);
  display: grid;
  flex-shrink: 0;
  gap: 10px;
  grid-template-columns: minmax(0,1fr);
  max-height: 60%;
  overflow: auto;
  padding: 12px 16px;
}

.wb-plan-pane__list {
  display: grid;
  gap: 8px;
  list-style: none;
  margin: 0;
  max-height: 180px;
  overflow: auto;
  padding: 0;
}

.wb-plan-pane__list li {
  align-items: flex-start;
  display: flex;
  gap: 8px;
}

.wb-plan-pane__item,
.wb-plan-pane__form {
  display: grid;
  flex: 1;
  gap: 4px;
  grid-template-columns: minmax(0,1fr);
  min-width: 0;
}

.wb-plan-pane__form {
  gap: 8px;
}

.wb-plan-pane__quote {
  border-left: 2px solid var(--wb-border-strong);
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  overflow: hidden;
  padding-left: 8px;
  quotes: none;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-plan-pane__text {
  font-size: var(--wb-text-sm,13px);
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.wb-plan-pane__remove {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
  height: 32px;
  justify-content: center;
  outline: none;
  padding: 0;
  width: 32px;
}

.wb-plan-pane__remove:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-plan-pane__pick:active,
.wb-plan-pane__remove:active {
  background: var(--wb-bg-active);
}

.wb-plan-pane__actions {
  display: flex;
  gap: 6px;
  justify-content: flex-end;
}
</style>
