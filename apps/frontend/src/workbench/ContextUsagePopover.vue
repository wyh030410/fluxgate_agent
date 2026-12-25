<script setup lang="ts">
import { XIcon } from "lucide-vue-next";
import { computed, inject, nextTick, ref, shallowRef, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import WbMeter from "@/shared/WbMeter.vue";
import WbPopover from "@/shared/WbPopover.vue";
import WbContextRing from "@/workbench/WbContextRing.vue";
import { fn_Gr, fn_Kr, fn_Qr, fn_Yr } from "@/workbench/lib/newSessionDraft.js";
import { const_rd } from "@/workbench/lib/usagePopover.js";

const props = defineProps({
  sessionId: {},
  context: {},
  open: {
    type: Boolean,
    default: undefined
  },
  readonly: {
    type: Boolean,
    default: false
  },
  requestStatus: {
    default: 'idle'
  },
  requestError: {
    default: null
  },
  embedded: {
    type: Boolean
  },
  compact: {
    type: Boolean,
    default: false
  },
  running: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['update:open', 'request-context', 'compact']);
const {
  t
} = useI18n();
const ringRef = shallowRef(null);
const heading = shallowRef(null);
const state2 = ref(false);
const open2 = ref(false);
const state3 = ref(false);
const controlsId = `wb-context-${Math.random().toString(36).slice(2, 10)}`;
const value = inject(const_rd, null);
const expanded = computed(() => props.open ?? state2.value);
const computedValue = computed(() => fn_Kr(props.context));
const computedValue2 = computed(() => props.requestStatus === 'loading');
const computedValue3 = computed(() => props.context?.compaction === 'running');
const disabled = computed(() => props.readonly || computedValue3.value || state3.value);
const valueText = computed(() => fn_Gr(props.context));
const computedValue4 = computed(() => fn_Yr(props.context));
const ariaLabel = computed(() => props.context?.percent == null ? t('workbench.tasks.contextUnknown') : t('workbench.tasks.contextPercent', {
  percent: valueText.value
}));
const computedValue5 = computed(() => props.context?.source === 'engine_report' ? t('workbench.tasks.contextEngineReport') : t('workbench.tasks.contextTurn'));
const value2 = computed(() => {
  const percent = props.context?.percent;
  return typeof percent == 'number' && Number.isFinite(percent) ? Math.max(0, Math.min(100, Math.round(percent))) : 0;
});
function fn(value3) {
  if (props.open === undefined) {
    state2.value = value3;
  }
  emit('update:open', value3);
}
function fn2(destination2) {
  destination2 === 'popover' && computedValue2.value || emit('request-context', {
    sessionId: props.sessionId,
    destination: destination2
  });
}
async function handleUpdateOpen(arg) {
  if (arg !== expanded.value) {
    fn(arg);
    if (arg) {
      fn2('popover');
      await nextTick();
      heading.value?.focus();
    } else {
      open2.value = false;
    }
  }
}
function fn3(arg) {
  if (open2.value = false, props.embedded) {
    value?.close(arg);
    return;
  }
  if (expanded.value) {
    fn(false);
    ringRef.value?.focus?.();
  }
}
function handleClick() {
  fn2('transcript');
  fn3(true);
}
function handleConfirm() {
  if (!disabled.value) {
    state3.value = true;
    open2.value = false;
    emit('compact', {
      sessionId: props.sessionId
    });
    fn3(true);
  }
}
function handleOpenAutoFocus(arg) {
  arg.preventDefault();
  heading.value?.focus();
}
function handleCloseAutoFocus(arg) {
  arg.preventDefault();
  ringRef.value?.focus?.();
}
function handleKeydown(arg) {
  arg.key !== 'Escape' || arg.defaultPrevented || arg.isComposing || arg.keyCode === 229 || (arg.preventDefault(), arg.stopPropagation(), arg.repeat || fn3(true));
}
function fn4(arg) {
  return fn_Qr(arg);
}
watch(() => value?.open.value, arg => {
  if (props.embedded && arg) {
    fn2('popover');
  }
}, {
  immediate: true
});
watch(() => props.readonly, arg => {
  if (arg) {
    open2.value = false;
  }
});
watch(() => props.context?.compaction, () => {
  state3.value = false;
});
watch(() => props.sessionId, () => {
  open2.value = false;
  state3.value = false;
  if (expanded.value) {
    fn(false);
  }
});
</script>

<template>
  <div
    class="wb-context"
    :class="[`is-${computedValue}`, { 'is-open': expanded, 'is-compact': compact, 'is-embedded': embedded }]"
    data-testid="workbench-context-popover-root"
  >
    <div
      v-if="embedded"
      :id="controlsId"
      class="wb-context-inline"
      role="region"
      :aria-label="t('workbench.tasks.contextTitle')"
      :aria-busy="computedValue2 ? 'true' : 'false'"
    >
      <header class="wb-context-popover-header">
        <div>
          <strong ref_key="heading" ref="heading" tabindex="-1" data-context-heading="">{{ t('workbench.tasks.contextTitle') }}</strong>
          <span class="wb-context-source">{{ computedValue5 }}</span>
        </div>
      </header>
      <div class="wb-context-total">
        <span>{{ t('workbench.tasks.contextUsed') }}</span>
        <strong>{{ fn4(context?.usedTokens) }}<template v-if="context?.contextWindow != null"> / {{ fn4(context.contextWindow) }}</template></strong>
      </div>
      <WbMeter
        v-if="context?.percent != null"
        class="wb-context-meter"
        :value="value2"
        :value-text="valueText"
        :aria-label="ariaLabel"
      />
      <p v-if="computedValue2" class="wb-context-note is-loading" role="status" data-context-state="loading">
        <WbSpinner :size="13" />
        <span>{{ t('workbench.tasks.contextLoading') }}</span>
      </p>
      <p
        v-else-if="requestStatus === 'error'"
        class="wb-context-note is-error"
        role="alert"
        data-context-state="error"
      >{{ t('workbench.tasks.contextError') }}<template v-if="requestError"> ({{ requestError }})</template><button type="button" class="wb-context-link" @click="fn2('popover')">{{ t('workbench.tasks.retry') }}</button></p>
      <p v-if="computedValue === 'unknown'" class="wb-context-note">{{ t('workbench.tasks.contextUnknown') }}</p>
      <p
        v-else-if="computedValue === 'over'"
        class="wb-context-note is-error"
        role="alert"
        data-context-state="over"
      >{{ t('workbench.tasks.contextOver') }}</p>
      <p v-else-if="computedValue === 'warning'" class="wb-context-note is-warning">{{ t('workbench.tasks.contextNearLimit') }}</p>
      <p v-if="computedValue3" class="wb-context-note" role="status" data-context-state="compacting">
        <WbSpinner :size="13" />
        <span>{{ t('workbench.tasks.contextCompacting') }}</span>
      </p>
      <p v-else-if="context?.compaction === 'failed'" class="wb-context-note is-error" role="alert">{{ t('workbench.tasks.contextCompactFailed') }}</p>
      <details v-if="context?.categories?.length" class="wb-context-details">
        <summary>{{ t('workbench.tasks.contextDetails') }}</summary>
        <ul class="wb-context-categories">
          <li v-for="category in context.categories" :key="category.name">
            <span>{{ category.name }}</span>
            <strong>{{ fn4(category.tokens) }}</strong>
          </li>
          <li class="is-total">
            <span>{{ t('workbench.tasks.contextTotal') }}</span>
            <strong>{{ fn4(computedValue4) }}</strong>
          </li>
        </ul>
      </details>
      <p v-else class="wb-context-note">{{ t('workbench.tasks.contextNoCategories') }}</p>
      <p v-if="readonly" class="wb-context-note" data-context-state="readonly">{{ t('workbench.tasks.contextReadonly') }}</p>
      <div class="wb-context-actions">
        <WbButton size="sm" variant="outline" data-context-action="context" @click="handleClick">/context</WbButton>
        <WbButton
          v-if="!readonly"
          size="sm"
          :variant="computedValue === 'over' ? 'default' : 'outline'"
          :class="{ 'is-primary': computedValue === 'over' }"
          data-context-action="compact"
          :disabled="disabled"
          @click="open2 = true"
        >/compact</WbButton>
      </div>
    </div>
    <WbPopover
      v-else
      :open="expanded"
      side="top"
      align="end"
      :side-offset="8"
      :aria-label="t('workbench.tasks.contextTitle')"
      content-class="wb-context-popover-shell"
      :id="controlsId"
      role="dialog"
      :aria-busy="computedValue2 ? 'true' : 'false'"
      @update:open="handleUpdateOpen"
      @open-auto-focus="handleOpenAutoFocus"
      @close-auto-focus="handleCloseAutoFocus"
      @keydown="handleKeydown"
    >
      <div class="wb-context-popover-inner">
        <header class="wb-context-popover-header">
          <div>
            <strong ref_key="heading" ref="heading" tabindex="-1" data-context-heading="">{{ t('workbench.tasks.contextTitle') }}</strong>
            <span class="wb-context-source">{{ computedValue5 }}</span>
          </div>
          <WbTooltip :text="t('workbench.tasks.close')" side="top">
            <button
              type="button"
              class="wb-context-close"
              :aria-label="t('workbench.tasks.close')"
              @click="fn3(true)"
            >
              <XIcon :size="16" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
        </header>
        <div class="wb-context-total">
          <span>{{ t('workbench.tasks.contextUsed') }}</span>
          <strong>{{ fn4(context?.usedTokens) }}<template v-if="context?.contextWindow != null"> / {{ fn4(context.contextWindow) }}</template></strong>
        </div>
        <WbMeter
          v-if="context?.percent != null"
          class="wb-context-meter"
          :value="value2"
          :value-text="valueText"
          :aria-label="ariaLabel"
        />
        <p v-if="computedValue2" class="wb-context-note is-loading" role="status" data-context-state="loading">
          <WbSpinner :size="13" />
          <span>{{ t('workbench.tasks.contextLoading') }}</span>
        </p>
        <p
          v-else-if="requestStatus === 'error'"
          class="wb-context-note is-error"
          role="alert"
          data-context-state="error"
        >{{ t('workbench.tasks.contextError') }}<template v-if="requestError"> ({{ requestError }})</template><button type="button" class="wb-context-link" @click="fn2('popover')">{{ t('workbench.tasks.retry') }}</button></p>
        <p v-if="computedValue === 'unknown'" class="wb-context-note">{{ t('workbench.tasks.contextUnknown') }}</p>
        <p
          v-else-if="computedValue === 'over'"
          class="wb-context-note is-error"
          role="alert"
          data-context-state="over"
        >{{ t('workbench.tasks.contextOver') }}</p>
        <p v-else-if="computedValue === 'warning'" class="wb-context-note is-warning">{{ t('workbench.tasks.contextNearLimit') }}</p>
        <p v-if="computedValue3" class="wb-context-note" role="status" data-context-state="compacting">
          <WbSpinner :size="13" />
          <span>{{ t('workbench.tasks.contextCompacting') }}</span>
        </p>
        <p v-else-if="context?.compaction === 'failed'" class="wb-context-note is-error" role="alert">{{ t('workbench.tasks.contextCompactFailed') }}</p>
        <ul v-if="context?.categories?.length" class="wb-context-categories">
          <li v-for="category in context.categories" :key="category.name">
            <span>{{ category.name }}</span>
            <strong>{{ fn4(category.tokens) }}</strong>
          </li>
          <li class="is-total">
            <span>{{ t('workbench.tasks.contextTotal') }}</span>
            <strong>{{ fn4(computedValue4) }}</strong>
          </li>
        </ul>
        <p v-else class="wb-context-note">{{ t('workbench.tasks.contextNoCategories') }}</p>
        <p v-if="readonly" class="wb-context-note" data-context-state="readonly">{{ t('workbench.tasks.contextReadonly') }}</p>
        <div class="wb-context-actions">
          <WbButton size="sm" variant="outline" data-context-action="context" @click="handleClick">/context</WbButton>
          <WbButton
            v-if="!readonly"
            size="sm"
            :variant="computedValue === 'over' ? 'default' : 'outline'"
            :class="{ 'is-primary': computedValue === 'over' }"
            data-context-action="compact"
            :disabled="disabled"
            @click="open2 = true"
          >/compact</WbButton>
        </div>
      </div>
      <template #trigger>
        <WbContextRing
          ref_key="ringRef"
          ref="ringRef"
          class="wb-context-trigger"
          :percent="context?.percent ?? null"
          :running="running"
          :compact="compact"
          :label="ariaLabel"
          :value-text="valueText"
          :expanded="expanded"
          has-popup="dialog"
          :controls-id="controlsId"
        />
      </template>
    </WbPopover>
    <WbAlertDialog
      v-model:open="open2"
      :title="t('workbench.tasks.contextCompactConfirm')"
      :description="t('workbench.tasks.contextCompactDrops')"
      :cancel-label="t('workbench.tasks.cancel')"
      :confirm-label="t('workbench.tasks.confirmCompact')"
      variant="default"
      data-context-confirm=""
      confirm-test-id="workbench-context-confirm-compact"
      @confirm="handleConfirm"
      @cancel="open2 = false"
    >
      <ul class="wb-context-confirm-list">
        <li>{{ t('workbench.tasks.contextCompactKeepGoal') }}</li>
        <li>{{ t('workbench.tasks.contextCompactKeepFiles') }}</li>
        <li>{{ t('workbench.tasks.contextCompactKeepTodo') }}</li>
      </ul>
      <template #action="{ loading }">
        <WbButton
          size="md"
          variant="default"
          data-context-action="confirm-compact"
          :disabled="disabled || loading"
          @click="handleConfirm"
        >{{ t('workbench.tasks.confirmCompact') }}</WbButton>
      </template>
    </WbAlertDialog>
  </div>
</template>

<style>
.wb-context-inline {
  border-top: 1px solid var(--wb-border);
  margin-top: 14px;
  padding-top: 14px;
}

.wb-context-popover-shell {
  border-radius: 14px;
  width: min(320px,calc(100vw - 24px));
}

.wb-context-popover-inner {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.wb-context-categories li,
.wb-context-popover-header,
.wb-context-total {
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
}

.wb-context-popover-header {
  margin-bottom: 10px;
}

.wb-context-popover-header div {
  display: grid;
  gap: 2px;
}

.wb-context-popover-header strong {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 600;
  outline: none;
}

.wb-context-close {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  flex: 0 0 var(--wb-h-sm);
  height: var(--wb-h-sm);
  justify-content: center;
  outline: none;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-h-sm);
}

.wb-context-close:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-context-close:focus-visible,
.wb-context-link:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-context-total {
  border-bottom: 1px solid var(--wb-border);
  border-top: 1px solid var(--wb-border);
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  padding: 8px 0;
}

.wb-context-total strong {
  color: var(--wb-fg-0);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}

.wb-context-meter {
  margin-top: 10px;
}

/* Twenty pixel blocks, as in a game. */
.wb-context-meter .wb-meter__track {
  border-radius: 3px;
  height: 14px;
  padding: 2px;
}

.wb-context-meter .wb-meter__indicator {
  background: var(--wb-primary);
  border-radius: 0;
}

.wb-context-meter .wb-meter__track:after {
  background: repeating-linear-gradient(90deg,transparent 0 calc(5% - 2px),var(--wb-bg-popover) calc(5% - 2px) 5%);
  content: "";
  inset: 2px;
  pointer-events: none;
  position: absolute;
}

.wb-context-link {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-xs);
  color: var(--wb-fg-0);
  cursor: pointer;
  font: inherit;
  min-height: 24px;
  outline: none;
  padding: 0;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.wb-context-details>summary {
  color: var(--wb-fg-2);
  cursor: pointer;
  font-size: var(--wb-text-xs);
  line-height: 24px;
  margin-top: 8px;
}

.wb-context-categories {
  color: var(--wb-fg-2);
  display: grid;
  font-size: var(--wb-text-xs);
  gap: 7px;
  list-style: none;
  margin: 0;
  padding: 10px 0 4px;
}

.wb-context-categories strong {
  color: var(--wb-fg-1);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}

.wb-context-categories li.is-total {
  border-top: 1px solid var(--wb-border);
  color: var(--wb-fg-1);
  padding-top: 7px;
}

.wb-context-actions {
  align-items: center;
  display: flex;
  gap: 8px;
  margin-top: 10px;
}

.wb-context-actions .wb-btn {
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
}

.wb-context-confirm-list {
  color: var(--wb-fg-2);
  display: grid;
  font-size: var(--wb-text-sm);
  gap: 4px;
  line-height: 1.5;
  margin: 0;
  padding-left: 18px;
}

html.lite .wb-context-close {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-context-close {
    transition: none !important;
  }
}
</style>
