<script setup lang="ts">
import { XIcon } from "lucide-vue-next";
import { computed, inject, nextTick, ref, shallowRef, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbPopover from "@/shared/WbPopover.vue";
import ContextCompactDialog from "@/workbench/ContextCompactDialog.vue";
import ContextUsageBody from "@/workbench/ContextUsageBody.vue";
import WbContextRing from "@/workbench/WbContextRing.vue";
import { fn_Gr, fn_Kr } from "@/workbench/lib/newSessionDraft.js";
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
const emit = defineEmits(['update:open', 'request-context', 'compact', 'ask-compact']);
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
const ariaLabel = computed(() => props.context?.percent == null ? t('workbench.tasks.contextUnknown') : t('workbench.tasks.contextPercent', {
  percent: valueText.value
}));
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
// The popover lies over every dialog: it goes away first, or it would hide the question and its buttons.
function askCompact() {
  fn3(true);
  if (props.embedded) {
    // This goes away together with the popover it is in, so its owner asks.
    emit('ask-compact');
  } else {
    open2.value = true;
  }
}
function handleConfirm() {
  if (!disabled.value) {
    state3.value = true;
    open2.value = false;
    emit('compact', {
      sessionId: props.sessionId
    });
  }
}
function handleOpenAutoFocus(arg) {
  arg.preventDefault();
  heading.value?.focus();
}
function handleCloseAutoFocus(arg) {
  arg.preventDefault();
  // The question about /compact may already have the focus.
  if (!document.activeElement?.closest('[role="alertdialog"]')) {
    ringRef.value?.focus?.();
  }
}
function handleKeydown(arg) {
  arg.key !== 'Escape' || arg.defaultPrevented || arg.isComposing || arg.keyCode === 229 || (arg.preventDefault(), arg.stopPropagation(), arg.repeat || fn3(true));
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
      <ContextUsageBody
        ref="heading"
        :context="context"
        :request-status="requestStatus"
        :request-error="requestError"
        :readonly="readonly"
        :running="running"
        :disabled="disabled"
        @reload="start => fn2(start ? 'threshold' : 'popover')"
        @compact="askCompact"
      />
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
        <ContextUsageBody
          ref="heading"
          :context="context"
          :request-status="requestStatus"
          :request-error="requestError"
          :readonly="readonly"
          :running="running"
          :disabled="disabled"
          @reload="start => fn2(start ? 'threshold' : 'popover')"
          @compact="askCompact"
        />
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
    <ContextCompactDialog v-if="!embedded" v-model:open="open2" :disabled="disabled" @confirm="handleConfirm" />
  </div>
</template>

<style>
.wb-context-inline {
  min-width: 0;
}

.wb-context-popover-shell {
  border-radius: 14px;
  width: min(360px,calc(100vw - 24px));
}

.wb-context-popover-inner {
  display: flex;
  flex-direction: column;
  gap: 2px;
  position: relative;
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
  position: absolute;
  right: -4px;
  top: -4px;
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

html.lite .wb-context-close {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-context-close {
    transition: none !important;
  }
}
</style>
