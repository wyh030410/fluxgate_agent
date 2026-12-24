<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, provide, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbGroup from "@/ui/groups/WbGroup.vue";
import { isTextField } from "@/ui/groups/lib/composerFocus.js";
import { APPROVAL_DOCK, const_ad } from "@/workbench/lib/approvalDock.js";

const props = defineProps({
  items: {},
  sessionId: {
    default: undefined
  },
  composerHasDraft: {
    type: Boolean,
    default: false
  },
  enableGlobalShortcut: {
    type: Boolean,
    default: false
  }
});
provide(const_ad, true);
const {
  t
} = useI18n();
const state2 = ref(0);
const state3 = ref(0);
watch(() => props.items.map(item2 => item2.id).join('|'), () => {
  if (props.items.length === 0) {
    state2.value = 0;
  } else {
    if (state2.value >= props.items.length) {
      state2.value = props.items.length - 1;
    }
  }
});
const item = computed(() => props.items[state2.value] ?? props.items[0] ?? null);
const total = computed(() => props.items.length);
const current = computed(() => total.value > 0 ? Math.min(state2.value, total.value - 1) + 1 : 0);
const pager = computed(() => total.value > 1 ? {
  current: current.value,
  total: total.value
} : null);
function prev() {
  if (!(total.value <= 1)) {
    state2.value = (state2.value - 1 + total.value) % total.value;
  }
}
function next() {
  if (!(total.value <= 1)) {
    state2.value = (state2.value + 1) % total.value;
  }
}
provide(APPROVAL_DOCK, {
  pager,
  prev,
  next,
  claimPager() {
    state3.value += 1;
    let value = false;
    return () => {
      if (!value) {
        value = true;
        state3.value = Math.max(0, state3.value - 1);
      }
    };
  }
});
function fn(arg) {
  if (!props.enableGlobalShortcut || total.value <= 1 || arg.defaultPrevented || arg.isComposing || arg.keyCode === 229 || arg.repeat || !arg.altKey || arg.ctrlKey || arg.metaKey || arg.shiftKey || isTextField(arg.target) || typeof document < 'u' && document.querySelector('[aria-modal="true"]')) return;
  const target = arg.target,
    value = target?.closest?.('[data-side-view]');
  if (value) {
    const attribute = value.getAttribute('data-side-view');
    if (props.sessionId && attribute !== props.sessionId) return;
  } else {
    const value2 = target?.closest?.('[data-wb-session]')?.getAttribute('data-wb-session');
    if (props.sessionId && value2 && value2 !== props.sessionId) return;
  }
  if (arg.key === 'ArrowLeft') {
    arg.preventDefault();
    arg.stopPropagation();
    prev();
  } else {
    if (arg.key === 'ArrowRight') {
      arg.preventDefault();
      arg.stopPropagation();
      next();
    }
  }
}
onMounted(() => {
  if (typeof window < 'u') {
    window.addEventListener('keydown', fn);
  }
});
onBeforeUnmount(() => {
  if (typeof window < 'u') {
    window.removeEventListener('keydown', fn);
  }
});
</script>

<template>
  <section
    v-if="item"
    class="wb-approval-dock"
    role="region"
    :aria-label="t('workbenchPerm.dockLabel')"
    data-testid="workbench-approval-dock"
  >
    <div
      v-if="total > 1 &amp;&amp; state3 === 0"
      class="wb-approval-dock__pager"
      data-testid="workbench-approval-dock-pager"
    >
      <WbGroup aria-label="切换审批">
        <WbTooltip :text="t('workbenchPerm.prevApproval')">
          <WbButton
            variant="outline"
            size="icon-xs"
            :aria-label="t('workbenchPerm.prevApproval')"
            data-testid="workbench-approval-dock-prev"
            @click="prev"
          >
            <ChevronLeftIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
          </WbButton>
        </WbTooltip>
        <span
          class="wb-approval-dock__counter"
          aria-live="polite"
          aria-atomic="true"
          data-testid="workbench-approval-dock-counter"
        >{{ t('workbenchPerm.approvalProgress', { current: current, total: total }) }}</span>
        <WbTooltip :text="t('workbenchPerm.nextApproval')">
          <WbButton
            variant="outline"
            size="icon-xs"
            :aria-label="t('workbenchPerm.nextApproval')"
            data-testid="workbench-approval-dock-next"
            @click="next"
          >
            <ChevronRightIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
          </WbButton>
        </WbTooltip>
      </WbGroup>
    </div>
    <div class="wb-approval-dock__body">
      <slot :item="item" />
    </div>
  </section>
</template>

<style scoped>
.wb-approval-dock {
  animation: wb-dock-in var(--wb-dur-normal,.2s) var(--wb-ease-out,ease-out);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: 100%;
  min-width: 0;
}

.wb-approval-dock__pager {
  align-items: center;
  color: var(--wb-fg-2);
  display: flex;
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  gap: 4px;
  justify-content: flex-end;
}

.wb-approval-dock__counter {
  align-items: center;
  background: var(--wb-bg-subtle);
  border-block: 1px solid var(--wb-border-control);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  display: inline-flex;
  font-weight: 500;
  height: var(--wb-h-xs,24px);
  justify-content: center;
  min-width: 44px;
  padding: 0 8px;
  text-align: center;
}

.wb-approval-dock__body {
  container-type: inline-size;
  max-width: 100%;
  min-width: 0;
}

@keyframes wb-dock-in {
  0% {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (prefers-reduced-motion:reduce) {
  .wb-approval-dock {
    animation: none;
  }
}
</style>
