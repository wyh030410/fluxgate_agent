<script lang="ts">
import { computed, inject, nextTick, onBeforeUnmount, ref, unref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbScrollArea from "@/shared/WbScrollArea.vue";
import { fn_planErrorAlreadyResolved } from "@/shared/lib/planErrors.js";
import WbButton from "@/shared/WbButton.vue";
import WbCheckbox from "@/shared/WbCheckbox.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import WbPromptCard from "@/ui/groups/WbPromptCard.vue";
import WbRadioGroup from "@/ui/groups/WbRadioGroup.vue";
import { const_xt as const_xt2, fn_cs, fn_os } from "@/vendor/codemirror.js";
import { fn_Ol } from "@/workbench/lib/newSessionDraft.js";
import WbCodeBlockActions from "@/workbench/WbCodeBlockActions.vue";
import { APPROVAL_DOCK, fn_ca2 } from "@/workbench/lib/approvalDock.js";
import WbRadioItem from "@/workbench/WbRadioItem.vue";

function fn_h0() {
  const value = const_xt2;
  return value.isSupported === true && typeof value.sanitize == 'function';
}
function fn_m0(arg, arg2 = {}) {
  const plain = arg;
  if (!fn_h0()) return {
    html: null,
    plain
  };
  try {
    return {
      html: fn_os(arg, arg2),
      plain
    };
  } catch {
    return {
      html: null,
      plain
    };
  }
}
const const_b0 = ['acceptEdits', 'default', 'auto', 'bypassPermissions'];
const defaultText = 'default';
function fn_k0(arg) {
  return typeof arg == 'object' && arg !== null && !Array.isArray(arg);
}
function fn_g0(arg) {
  if (!fn_k0(arg)) return {
    text: null,
    filePath: null
  };
  const text = typeof arg.plan == 'string' && arg.plan.trim() !== '' ? arg.plan : null,
    filePath = typeof arg.planFilePath == 'string' && arg.planFilePath ? arg.planFilePath : typeof arg.filePath == 'string' && arg.filePath ? arg.filePath : null;
  return {
    text,
    filePath
  };
}
function fn_y0(arg) {
  if (!arg) return null;
  const value = arg.split(/[\\/]/).filter(Boolean);
  return value[value.length - 1] ?? arg;
}
function fn__0(arg) {
  const set21 = new Set(arg.disabledModes ?? []),
    list = [];
  for (const mode of const_b0) {
    !arg.runnerModes.includes(mode) || set21.has(mode) || mode === 'bypassPermissions' && !arg.allowBypass || list.push({
      mode,
      requiresConfirmation: mode === 'bypassPermissions',
      labelKey: `workbench.plan.mode.${mode}`,
      hintKey: `workbench.plan.modeHint.${mode}`
    });
  }
  return list;
}
function fn_bi(arg) {
  return arg.some(item => item.mode === 'acceptEdits') ? 'acceptEdits' : arg[0]?.mode ?? defaultText;
}
function fn_S0(arg, arg2 = {}) {
  return arg.status === 'allowed' ? 'approved' : arg.status === 'denied' ? 'kept_planning' : arg.status === 'cancelled' ? 'cancelled' : arg2.submitting ? 'submitting' : arg2.error ? 'error' : 'pending';
}
function fn_x0(arg, arg2, arg3) {
  return arg !== 'pending' && arg !== 'error' || !arg2 ? false : !arg2.requiresConfirmation || arg3;
}
function fn_permissionRespond(arg) {
  if (arg.mode === 'bypassPermissions' && arg.bypassConfirmed !== true) throw new Error('bypass needs the explicit confirmation');
  return {
    type: 'permission.respond',
    sessionId: arg.sessionId,
    requestId: arg.requestId,
    decision: 'allow',
    scope: 'once',
    mode: arg.mode,
    ...(arg.mode === 'bypassPermissions' ? {
      bypassConfirmed: true
    } : {})
  };
}
function fn_permissionRespond2(arg) {
  const value = (arg.feedback ?? '').trim();
  return {
    type: 'permission.respond',
    sessionId: arg.sessionId,
    requestId: arg.requestId,
    decision: 'deny',
    ...(value ? {
      message: value.slice(0, 2000)
    } : {})
  };
}
</script>

<script setup lang="ts">
const props = defineProps({
  item: {},
  sessionId: {},
  runnerModes: {},
  allowBypass: {
    type: Boolean,
    default: false
  },
  disabledModes: {
    default: null
  },
  engineSettings: {
    default: null
  },
  submit: {
    type: [Function, null],
    default: null
  },
  composerHasDraft: {
    type: Boolean,
    default: false
  },
  composerDraft: {
    default: ''
  },
  enableGlobalShortcut: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['approve', 'keepPlanning', 'openLink']);
const {
  t,
  te
} = useI18n();
const ariaLabelledby = `wb-plan-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
const value = inject(APPROVAL_DOCK, null);
const anchoredToast = useAnchoredToast();
const planBodyRef = ref(null);
const copyLabel = computed(() => te('workbench.plan.card.copy') ? t('workbench.plan.card.copy') : 'Copy');
const computedValue = computed(() => te('workbench.plan.card.copied') ? t('workbench.plan.card.copied') : copyLabel.value);
const computedValue2 = computed(() => te('workbench.plan.card.foldCode') ? t('workbench.plan.card.foldCode') : 'Collapse code');
const computedValue3 = computed(() => te('workbench.plan.card.unfoldCode') ? t('workbench.plan.card.unfoldCode') : 'Expand code');
const computedValue4 = computed(() => te('workbench.plan.card.wrapCode') ? t('workbench.plan.card.wrapCode') : 'Wrap lines');
const computedValue5 = computed(() => fn_g0(props.item.input));
const computedValue6 = computed(() => computedValue5.value.text ? fn_m0(computedValue5.value.text, {
  copyLabel: copyLabel.value
}) : null);
fn_Ol(planBodyRef, () => computedValue6.value?.html ?? '', {
  actionsComponent: WbCodeBlockActions,
  foldLabel: () => computedValue2.value,
  unfoldLabel: () => computedValue3.value,
  wrapLabel: () => computedValue4.value,
  copyLabel: () => copyLabel.value,
  copiedLabel: () => computedValue.value,
  onCopy: arg => {
    globalThis.navigator?.clipboard?.writeText(arg);
  }
});
const computedValue7 = computed(() => fn_y0(computedValue5.value.filePath));
const computedValue8 = computed(() => computedValue5.value.text ? computedValue5.value.text.replace(/\n$/, '').split(`
`).length : 0);
const computedValue9 = computed(() => fn__0({
  runnerModes: props.runnerModes,
  allowBypass: props.allowBypass,
  disabledModes: props.disabledModes,
  engineSettings: props.engineSettings
}));
const modelValue = ref(fn_bi(computedValue9.value));
const computedValue10 = computed(() => computedValue9.value.find(item2 => item2.mode === modelValue.value) ?? null);
const modelValue2 = ref(false);
const submitting = ref(false);
const error = ref(null);
const state2 = ref(null);
watch(computedValue9, arg => {
  if (!arg.some(item2 => item2.mode === modelValue.value)) {
    modelValue.value = fn_bi(arg);
  }
});
watch(modelValue, () => {
  modelValue2.value = false;
});
const computedValue11 = computed(() => fn_S0(props.item, {
  submitting: submitting.value,
  error: error.value
}));
const showActions = computed(() => (computedValue11.value === 'pending' || computedValue11.value === 'submitting' || computedValue11.value === 'error') && !state2.value);
const computedValue12 = computed(() => fn_x0(computedValue11.value, computedValue10.value, modelValue2.value));
const computedValue13 = computed(() => error.value ? fn_planErrorAlreadyResolved(error.value) : null);
let value2 = null;
watch(() => !!(value && showActions.value), arg => {
  if (arg && !value2 && value) {
    value2 = value.claimPager();
  } else {
    if (!arg && value2) {
      value2();
      value2 = null;
    }
  }
}, {
  immediate: true
});
onBeforeUnmount(() => {
  value2?.();
  value2 = null;
});
const question = computed(() => {
  switch (computedValue11.value) {
    case 'approved':
      return t('workbench.plan.card.approvedTitle');
    case 'kept_planning':
      return t('workbench.plan.card.keptTitle');
    case 'cancelled':
      return t('workbench.plan.card.cancelledTitle');
    default:
      return t('workbench.plan.card.title');
  }
});
const sentFeedback = computed(() => /User feedback: ([\s\S]+)$/.exec(props.item.message ?? '')?.[1].trim() ?? '');
const computedValue14 = computed(() => {
  if (computedValue11.value === 'cancelled') return t('workbench.plan.card.cancelled');
  if (computedValue11.value === 'kept_planning' || state2.value && state2.value.mode === null) return sentFeedback.value ? t('workbenchApproval.plan.kept', { text: sentFeedback.value }) : t('workbench.plan.card.kept');
  const mode = state2.value?.mode ?? null;
  return mode ? t('workbench.plan.card.approvedAs', {
    mode: t(`workbench.plan.mode.${mode}`)
  }) : t('workbench.plan.card.approved');
});
function fn(value3) {
  if (computedValue11.value !== 'submitting') {
    modelValue.value = value3;
  }
}
function handleKeydown(arg) {
  if (!/^[1-9]$/.test(arg.key)) return;
  const value3 = computedValue9.value,
    value4 = Number(arg.key) - 1;
  if (value4 < 0 || value4 >= value3.length) return;
  arg.preventDefault();
  const mode = value3[value4].mode;
  fn(mode);
  const currentTarget = arg.currentTarget;
  nextTick(() => {
    currentTarget?.querySelector?.(`[data-mode="${mode}"]`)?.focus?.();
  });
}
function handleClick(arg) {
  const value3 = arg.target?.closest?.('[data-wb-copy]'),
    value4 = fn_cs(arg, arg2 => {
      globalThis.navigator?.clipboard?.writeText(arg2);
      if (value3) {
        anchoredToast.show(value3, computedValue.value, {
          duration: 1500
        });
      }
    });
  if (value4?.kind === 'link' && value4.href) {
    arg.stopPropagation();
    emit('openLink', value4.href);
  }
}
async function fn2(arg, mode) {
  if (!props.submit) {
    state2.value = {
      mode
    };
    return;
  }
  submitting.value = true;
  error.value = null;
  try {
    const value3 = await props.submit(arg);
    if (value3.ok) {
      state2.value = {
        mode
      };
    } else {
      error.value = value3.error?.code ?? 'INTERNAL';
    }
  } catch {
    error.value = 'INTERNAL';
  } finally {
    submitting.value = false;
  }
}
async function handlePrimary() {
  if (!computedValue12.value || !computedValue10.value) return;
  const mode = computedValue10.value.mode,
    bypassConfirmed = computedValue10.value.requiresConfirmation ? modelValue2.value : false;
  emit('approve', {
    requestId: props.item.id,
    mode,
    bypassConfirmed
  });
  await fn2(fn_permissionRespond({
    sessionId: props.sessionId,
    requestId: props.item.id,
    mode,
    bypassConfirmed
  }), mode);
}
const feedbackOpen = ref(false);
const feedbackText = ref('');
const feedbackInput = ref(null);
const draftOffered = computed(() => props.composerDraft.trim() !== '' && props.composerDraft.trim() !== feedbackText.value.trim());
function handleSecondary() {
  if (computedValue11.value !== 'submitting') {
    feedbackOpen.value = true;
    nextTick(() => feedbackInput.value?.focus());
  }
}
function useDraft() {
  feedbackText.value = props.composerDraft.trim();
  nextTick(() => feedbackInput.value?.focus());
}
async function keepPlanning(feedback) {
  if (computedValue11.value === 'submitting') return;
  emit('keepPlanning', {
    requestId: props.item.id
  });
  await fn2(fn_permissionRespond2({
    sessionId: props.sessionId,
    requestId: props.item.id,
    feedback
  }), null);
}
function handleFeedbackKeydown(arg) {
  if (arg.isComposing || arg.keyCode === 229) return;
  if (arg.key === 'Escape') {
    arg.preventDefault();
    arg.stopPropagation();
    feedbackOpen.value = false;
  } else if (arg.key === 'Enter' && !arg.shiftKey && !arg.altKey) {
    arg.preventDefault();
    arg.stopPropagation();
    if (feedbackText.value.trim()) keepPlanning(feedbackText.value);
  }
}
fn_ca2({
  enabled: () => props.enableGlobalShortcut && showActions.value && !feedbackOpen.value,
  sessionId: () => props.sessionId,
  risk: () => computedValue10.value?.requiresConfirmation ? 'high' : 'low',
  disabled: () => !computedValue12.value,
  busy: () => computedValue11.value === 'submitting',
  composerHasDraft: () => props.composerHasDraft,
  onPrimary: () => {
    handlePrimary();
  }
});
</script>

<template>
  <WbPromptCard
    class="wb-plan-card"
    :class="`is-${computedValue11}`"
    :tone="showActions ? 'warning' : 'default'"
    :risk="computedValue10?.requiresConfirmation ? 'high' : 'low'"
    :pager="showActions &amp;&amp; value ? value.pager.value : null"
    prev-test-id="workbench-approval-dock-prev"
    next-test-id="workbench-approval-dock-next"
    counter-test-id="workbench-approval-dock-counter"
    :question="question"
    :primary-label="t('workbench.plan.card.approve')"
    primary-action="approve"
    :primary-disabled="!computedValue12"
    :primary-loading="computedValue11 === 'submitting'"
    :composer-has-draft="composerHasDraft"
    :secondary-label="t('workbench.plan.card.keepPlanning')"
    secondary-action="keepPlanning"
    :secondary-disabled="computedValue11 === 'submitting'"
    :show-actions="showActions &amp;&amp; !feedbackOpen"
    role="group"
    :aria-labelledby="ariaLabelledby"
    :aria-busy="computedValue11 === 'submitting'"
    :data-request-id="item.id"
    @prev="value?.prev()"
    @next="value?.next()"
    @primary="handlePrimary"
    @secondary="handleSecondary"
  >
    <template #question>
      <span class="wb-plan-card__head">
        <span class="wb-plan-card__dot" aria-hidden="true" />
        <span :id="ariaLabelledby" class="wb-plan-card__title">{{ question }}</span>
        <span v-if="computedValue8" class="wb-plan-card__meta">{{ t('workbench.plan.card.lines', { n: computedValue8 }) }}</span>
        <WbTooltip v-if="computedValue7" :text="computedValue5.filePath ?? ''">
          <span class="wb-plan-card__file">{{ t('workbench.plan.card.file') }} · {{ computedValue7 }}</span>
        </WbTooltip>
      </span>
    </template>
    <template #body>
      <div class="wb-plan-card__stack">
        <WbScrollArea
          class="wb-plan-card__scroll"
          max-height="min(42vh, 480px)"
          :scroll-fade="true"
          overscroll-contain=""
        >
          <div ref_key="planBodyRef" ref="planBodyRef" class="wb-plan-card__body" @click="handleClick">
            <div
              v-if="computedValue6 &amp;&amp; computedValue6.html !== null"
              class="wb-plan-card__md"
              v-html="computedValue6.html"
            />
            <pre v-else-if="computedValue5.text" class="wb-plan-card__plain">{{ computedValue5.text }}</pre>
            <p v-else class="wb-plan-card__empty">{{ t('workbench.plan.card.noText') }}</p>
          </div>
        </WbScrollArea>
        <div v-if="showActions &amp;&amp; feedbackOpen" class="wb-plan-card__feedback" data-testid="workbench-plan-feedback">
          <span class="wb-plan-card__label">{{ t('workbenchApproval.plan.feedbackTitle') }}</span>
          <WbTextarea
            ref="feedbackInput"
            v-model="feedbackText"
            rows="3"
            maxlength="2000"
            :placeholder="t('workbenchPerm.feedbackPlaceholder')"
            :aria-label="t('workbenchPerm.feedbackLabel')"
            :disabled="computedValue11 === 'submitting'"
            data-testid="workbench-plan-feedback-input"
            @keydown="handleFeedbackKeydown"
          />
          <p v-if="computedValue13" class="wb-plan-card__error" role="alert">{{ t(computedValue13) }}</p>
          <div class="wb-plan-card__feedback-actions">
            <WbButton v-if="draftOffered" variant="ghost" size="md" class="wb-plan-card__use-draft" data-testid="workbench-plan-feedback-draft" @click="useDraft">{{ t('workbenchApproval.plan.useDraft') }}</WbButton>
            <WbButton variant="ghost" size="md" :disabled="computedValue11 === 'submitting'" data-testid="workbench-plan-feedback-back" @click="feedbackOpen = false">{{ t('workbenchApproval.back') }}</WbButton>
            <WbButton variant="secondary" size="md" :disabled="computedValue11 === 'submitting'" data-testid="workbench-plan-feedback-skip" @click="keepPlanning('')">{{ t('workbenchApproval.plan.skip') }}</WbButton>
            <WbButton variant="default" size="md" :disabled="!feedbackText.trim()" :loading="computedValue11 === 'submitting'" data-testid="workbench-plan-feedback-send" @click="keepPlanning(feedbackText)">{{ t('workbenchApproval.plan.send') }}</WbButton>
          </div>
        </div>
        <template v-else-if="showActions">
          <div class="wb-plan-card__mode-section" @keydown="handleKeydown">
            <span class="wb-plan-card__label">{{ t('workbench.plan.card.modeLabel') }}</span>
            <WbRadioGroup
              v-model="modelValue"
              variant="card"
              orientation="horizontal"
              class="wb-plan-card__modes"
              :disabled="computedValue11 === 'submitting'"
              :aria-label="t('workbench.plan.card.modeLabel')"
            >
              <WbRadioItem
                v-for="(item2, index) in computedValue9"
                :key="item2.mode"
                class="wb-plan-card__mode-item"
                :value="item2.mode"
                :data-mode="item2.mode"
                :aria-keyshortcuts="String(index + 1)"
                :key-hint="index + 1"
                :label="t(item2.labelKey)"
                :description="t(item2.hintKey)"
                :disabled="computedValue11 === 'submitting'"
              />
            </WbRadioGroup>
          </div>
          <label
            v-if="computedValue10 &amp;&amp; computedValue10.requiresConfirmation"
            class="wb-plan-card__confirm"
          >
            <WbCheckbox v-model="modelValue2" :disabled="computedValue11 === 'submitting'" />
            <span>
              <strong>{{ t('workbench.plan.card.confirmBypass') }}</strong>
              <span class="wb-plan-card__warn">{{ t('workbench.plan.card.bypassWarning') }}</span>
            </span>
          </label>
          <p v-if="computedValue13" class="wb-plan-card__error" role="alert">{{ t(computedValue13) }}</p>
        </template>
        <p v-else class="wb-plan-card__result" role="status">{{ computedValue14 }}</p>
      </div>
    </template>
  </WbPromptCard>
</template>

<style scoped>
.wb-plan-card__head {
  align-items: center;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.wb-plan-card__dot {
  background: var(--wb-warning);
  border-radius: var(--wb-radius-pill,9999px);
  flex: none;
  height: 8px;
  width: 8px;
}

.is-approved .wb-plan-card__dot {
  background: var(--wb-success);
}

.is-cancelled .wb-plan-card__dot,
.is-kept_planning .wb-plan-card__dot {
  background: var(--wb-fg-3);
}

.wb-plan-card__title {
  color: var(--wb-fg-0);
  flex: none;
  font-size: var(--wb-text-base,14px);
  font-weight: 600;
}

.wb-plan-card__file,
.wb-plan-card__meta {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  font-weight: 400;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-plan-card__file {
  font-family: var(--font-mono);
  margin-left: auto;
  max-width: 50%;
}

.wb-plan-card__stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wb-plan-card__feedback {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wb-plan-card__feedback-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
}

.wb-plan-card__use-draft {
  margin-right: auto;
}

.wb-plan-card__scroll {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
}

.wb-plan-card__body {
  background: var(--wb-bg-surface);
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm,13px);
  line-height: 1.6;
  padding: 12px 16px;
}

.wb-plan-card__plain {
  color: var(--wb-fg-1);
  font-family: var(--font-body);
  margin: 0;
  white-space: pre-wrap;
  word-break: break-word;
}

.wb-plan-card__md :deep(h1),
.wb-plan-card__md :deep(h2),
.wb-plan-card__md :deep(h3),
.wb-plan-card__md :deep(h4) {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base,14px);
  font-weight: 600;
  margin: 12px 0 6px;
}

.wb-plan-card__md :deep(ol),
.wb-plan-card__md :deep(p),
.wb-plan-card__md :deep(ul) {
  margin: 6px 0;
}

.wb-plan-card__md :deep(ol),
.wb-plan-card__md :deep(ul) {
  padding-left: 1.6em;
}

.wb-plan-card__md :deep(code) {
  background: var(--wb-code-bg,var(--wb-bg-subtle));
  border-radius: var(--wb-radius-xs,4px);
  color: var(--wb-code-fg,var(--wb-fg-1));
  font-family: var(--font-mono);
  font-size: var(--wb-text-xs,12px);
  padding: 1px 4px;
}

.wb-plan-card__md :deep(.wb-md-code) {
  background: var(--wb-code-bg,var(--wb-bg-subtle));
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-code-fg,var(--wb-fg-1));
  margin: 8px 0;
  overflow: hidden;
}

.wb-plan-card__md :deep(.wb-md-code__bar) {
  align-items: center;
  background: var(--wb-bg-subtle);
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-3);
  display: flex;
  font-size: var(--wb-text-xs,12px);
  justify-content: space-between;
  padding: 3px 6px 3px 10px;
}

.wb-plan-card__md :deep(.wb-md-code__actions) {
  align-items: center;
  display: inline-flex;
  gap: 2px;
}

.wb-plan-card__md :deep(.wb-md-code.is-folded pre) {
  display: none;
}

.wb-plan-card__md :deep(.wb-md-code.is-wrapped pre code) {
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.wb-plan-card__md :deep(.wb-md-copy) {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-xs,4px);
  color: inherit;
  cursor: pointer;
  font-size: var(--wb-text-xs,12px);
  padding: 2px 6px;
}

.wb-plan-card__md :deep(.wb-md-copy:hover) {
  background: var(--wb-bg-hover);
}

.wb-plan-card__md :deep(.wb-md-copy:focus-visible) {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-plan-card__md :deep(.wb-md-code pre) {
  background: transparent;
  color: inherit;
  margin: 0;
  overflow: auto;
  padding: 10px 12px;
}

.wb-plan-card__md :deep(.wb-md-code pre code) {
  background: transparent;
  color: inherit;
  padding: 0;
}

.wb-plan-card__md :deep(pre:not(.wb-md-code pre)) {
  background: var(--wb-code-bg,var(--wb-bg-subtle));
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-code-fg,var(--wb-fg-1));
  overflow: auto;
  padding: 8px 10px;
}

.wb-plan-card__md :deep(a) {
  color: var(--wb-fg-0);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.wb-plan-card__md :deep(a:focus-visible) {
  border-radius: var(--wb-radius-xs,4px);
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-plan-card__empty {
  color: var(--wb-fg-3);
  margin: 0;
}

.wb-plan-card__mode-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wb-plan-card__label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
}

.wb-plan-card__modes {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(auto-fit,minmax(170px,1fr));
}

.wb-plan-card__confirm {
  align-items: flex-start;
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font-size: var(--wb-text-sm,13px);
  gap: 8px;
}

.wb-plan-card__warn {
  display: block;
  margin-top: 2px;
}

.wb-plan-card__error,
.wb-plan-card__warn {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs,12px);
}

.wb-plan-card__error {
  margin: 0;
}

.wb-plan-card__result {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm,13px);
  margin: 0;
}
</style>
