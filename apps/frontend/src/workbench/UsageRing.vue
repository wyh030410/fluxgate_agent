<script setup lang="ts">
import { XIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, provide, readonly, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbTooltip from "@/shared/WbTooltip.vue";
import { fn_Zxe2, fn_ih2, fn_jm, fn_lC2, fn_qy, fn_vpe } from "@/shared/lib/usageApi.js";
import AccountUsagePanel from "@/shared/AccountUsagePanel.vue";
import WbPopover from "@/shared/WbPopover.vue";
import WbContextRing from "@/workbench/WbContextRing.vue";
import { const_rd } from "@/workbench/lib/usagePopover.js";

const props = defineProps({
  context: {},
  running: {
    type: Boolean
  },
  compact: {
    type: Boolean
  },
  expanded: {
    type: Boolean
  },
  percent: {
    default: null
  },
  loadUsage: {}
});
const emit = defineEmits(['open', 'close']);
const {
  t,
  locale
} = useI18n();
const expanded2 = ref(false);
const triggerRef = ref(null);
const panel = ref(null);
const snapshot = ref(null);
const loading = ref(false);
const error = ref(false);
const value = fn_lC2(arg => props.loadUsage(arg));
const percent2 = computed(() => fn_vpe(props.percent));
const label = computed(() => t('workbench.usage.openUsage', {
  percent: fn_Zxe2(props.percent, locale.value)
}));
const balance = computed(() => props.context.authMode === 'fluxgate' && snapshot.value?.status === 'ready' && fn_jm(snapshot.value, props.context) ? fn_ih2(snapshot.value.balance) : null);
const valueText = computed(() => fn_Zxe2(props.percent, locale.value));
// The figures stay while they are read again; the panel shows them only for the connection they belong to.
async function handleRefresh() {
  error.value = false;
  loading.value = true;
  const loadResult = await value.load(props.context);
  if (loadResult.state !== 'obsolete') {
    loading.value = false;
    if (loadResult.state === 'ready') {
      snapshot.value = loadResult.snapshot;
    } else {
      error.value = true;
    }
  }
}
async function fn() {
  if (!expanded2.value) {
    expanded2.value = true;
    emit('open');
    handleRefresh();
    await nextTick();
    panel.value?.focus();
  }
}
function close(arg = true) {
  if (expanded2.value) {
    expanded2.value = false;
    value.cancel();
    loading.value = false;
    snapshot.value = null;
    if (arg) {
      triggerRef.value?.focus?.();
    }
    emit('close');
  }
}
function handleUpdateOpen(arg) {
  if (arg) {
    fn();
  } else {
    close(false);
  }
}
function handleOpenAutoFocus(arg) {
  arg.preventDefault();
  panel.value?.focus();
}
function handleCloseAutoFocus(arg) {
  arg.preventDefault();
  // A question asked from here (/compact) may already have the focus.
  if (!document.activeElement?.closest('[role="alertdialog"]')) {
    triggerRef.value?.focus?.();
  }
}
function fn2(arg) {
  !expanded2.value || arg.defaultPrevented || arg.isComposing || (arg.preventDefault(), arg.stopPropagation(), close(true));
}
provide(const_rd, {
  open: readonly(expanded2),
  close
});
watch(() => props.expanded, arg => {
  if (arg && !expanded2.value) {
    fn();
  } else {
    if (arg === false) {
      close(false);
    }
  }
});
watch(() => fn_qy(props.context), () => {
  value.cancel();
  snapshot.value = null;
  error.value = false;
  if (expanded2.value) {
    handleRefresh();
  }
});
onBeforeUnmount(() => value.cancel());
</script>

<template>
  <span class="wb-usage-anchor">
    <WbPopover
      :open="expanded2"
      side="top"
      align="end"
      :side-offset="8"
      :aria-label="t('workbench.usage.accountTitle')"
      content-class="wb-usage-popover-shell"
      @update:open="handleUpdateOpen"
      @open-auto-focus="handleOpenAutoFocus"
      @close-auto-focus="handleCloseAutoFocus"
    >
      <div
        ref_key="panel"
        ref="panel"
        class="wb-usage-popover-body"
        role="dialog"
        tabindex="-1"
        :aria-label="t('workbench.usage.accountTitle')"
        data-testid="usage-popover"
        @keydown.esc="fn2"
      >
        <div class="wb-usage-popover-bar">
          <WbTooltip :text="t('workbench.usage.close')" side="top">
            <button
              type="button"
              class="wb-usage-close"
              :aria-label="t('workbench.usage.close')"
              @click="close(true)"
            >
              <XIcon :size="16" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
        </div>
        <slot name="context" />
        <details class="wb-usage-account" data-testid="usage-account">
          <summary><span>{{ t('workbench.usage.accountTitle') }}</span><strong v-if="balance != null" data-testid="usage-account-balance">{{ balance }}</strong></summary>
          <AccountUsagePanel
            :context="context"
            :snapshot="snapshot"
            :loading="loading"
            :error="error"
            @refresh="handleRefresh"
          />
        </details>
      </div>
      <template #trigger>
        <WbContextRing
          ref_key="triggerRef"
          ref="triggerRef"
          class="wb-usage-trigger"
          :percent="percent2"
          :running="running"
          :compact="compact"
          :label="label"
          :value-text="valueText"
          :expanded="expanded2"
          has-popup="dialog"
          data-testid="usage-ring"
          @keydown.esc="fn2"
        />
      </template>
    </WbPopover>
  </span>
</template>

<style>
.wb-usage-anchor {
  display: inline-flex;
  position: relative;
}

.wb-usage-popover-shell {
  border-radius: 14px;
  width: min(360px,calc(100vw - 24px));
}

.wb-usage-popover-shell .wb-popover-viewport {
  max-height: min(var(--reka-popover-content-available-height,720px),720px);
}

.wb-usage-popover-body {
  color: var(--wb-fg-1);
  outline: none;
  position: relative;
}

.wb-usage-account {
  border-top: 1px solid var(--wb-border);
  margin-top: 14px;
  padding-top: 10px;
}

.wb-usage-account>summary {
  border-radius: var(--wb-radius-xs);
  color: var(--wb-fg-2);
  cursor: pointer;
  font-size: var(--wb-text-sm);
  line-height: 28px;
  outline: none;
}

.wb-usage-account>summary:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-usage-account>summary strong {
  color: var(--wb-fg-0);
  float: right;
  font-variant-numeric: tabular-nums;
}

.wb-usage-popover-bar {
  position: absolute;
  right: -4px;
  top: -4px;
  z-index: 1;
}

.wb-usage-close {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  height: var(--wb-h-sm);
  justify-content: center;
  outline: none;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-h-sm);
}

.wb-usage-close:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-usage-close:focus-visible {
  box-shadow: var(--wb-ring);
}

html.lite .wb-usage-close {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-usage-close {
    transition: none !important;
  }
}
</style>
