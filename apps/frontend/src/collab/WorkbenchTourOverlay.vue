<script setup lang="ts">
import { XIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import { fn_cEe } from "@/shared/lib/guideAndTour.js";

const props = defineProps({
  open: {
    type: Boolean
  },
  stepIndex: {},
  workbenchConfig: {
    default: null
  }
});
const emit = defineEmits(['next', 'prev', 'skip', 'finish']);
const {
  t
} = useI18n();
const computedValue = computed(() => fn_cEe(t, props.workbenchConfig));
const computedValue2 = computed(() => computedValue.value[props.stepIndex] ?? computedValue.value[0]);
const computedValue3 = computed(() => props.stepIndex >= computedValue.value.length - 1);
const computedValue4 = computed(() => props.stepIndex <= 0);
const state = ref(null);
const bubbleRef = ref(null);
const state2 = ref({
  w: 1280,
  h: 800
});
let resizeObserver = null;
let value = null;
function fn(arg) {
  if (arg !== value) {
    if (value) {
      resizeObserver?.unobserve(value);
    }
    value = arg;
    !(!arg || typeof ResizeObserver > 'u') && (resizeObserver ??= new ResizeObserver(() => fn2()), resizeObserver.observe(arg));
  }
}
function fn2() {
  if (typeof window > 'u' || typeof document > 'u') return;
  if (state2.value = {
    w: window.innerWidth,
    h: window.innerHeight
  }, !props.open || !computedValue2.value) {
    fn(null);
    state.value = null;
    return;
  }
  let value2 = null;
  for (const selector of computedValue2.value.selectors) {
    const element = document.querySelector(selector);
    if (element) {
      const boundingClientRect2 = element.getBoundingClientRect();
      if (boundingClientRect2.width > 0 && boundingClientRect2.height > 0) {
        value2 = element;
        break;
      }
    }
  }
  if (!value2) {
    fn(null);
    state.value = null;
    return;
  }
  fn(value2);
  const boundingClientRect = value2.getBoundingClientRect(),
    count = 6;
  state.value = {
    top: Math.max(4, boundingClientRect.top - count),
    left: Math.max(4, boundingClientRect.left - count),
    width: Math.min(state2.value.w - 8, boundingClientRect.width + count * 2),
    height: Math.min(state2.value.h - 8, boundingClientRect.height + count * 2)
  };
}
const computedValue5 = computed(() => {
  const value2 = state.value;
  return value2 ? {
    top: `${Math.round(value2.top)}px`,
    left: `${Math.round(value2.left)}px`,
    width: `${Math.round(value2.width)}px`,
    height: `${Math.round(value2.height)}px`
  } : null;
});
const computedValue6 = computed(() => {
  const value2 = Math.min(340, Math.max(260, state2.value.w - 24)),
    count = 196,
    count2 = 12,
    value3 = state.value;
  if (!value3) return {
    width: `${value2}px`,
    top: `${Math.max(count2, Math.round((state2.value.h - count) / 2))}px`,
    left: `${Math.max(count2, Math.round((state2.value.w - value2) / 2))}px`
  };
  const preferredSide = computedValue2.value.preferredSide;
  let value4 = value3.top + value3.height + count2,
    value5 = value3.left + value3.width / 2 - value2 / 2;
  return preferredSide === 'top' && value3.top - count - count2 >= count2 ? value4 = value3.top - count - count2 : preferredSide === 'right' && value3.left + value3.width + value2 + count2 <= state2.value.w - count2 ? (value4 = value3.top + value3.height / 2 - count / 2, value5 = value3.left + value3.width + count2) : preferredSide === 'left' && value3.left - value2 - count2 >= count2 ? (value4 = value3.top + value3.height / 2 - count / 2, value5 = value3.left - value2 - count2) : value3.top + value3.height + count + count2 <= state2.value.h - count2 ? value4 = value3.top + value3.height + count2 : value3.top - count - count2 >= count2 ? value4 = value3.top - count - count2 : value4 = Math.max(count2, Math.round((state2.value.h - count) / 2)), value5 = Math.max(count2, Math.min(state2.value.w - value2 - count2, Math.round(value5))), value4 = Math.max(count2, Math.min(state2.value.h - count - count2, Math.round(value4))), {
    width: `${value2}px`,
    top: `${value4}px`,
    left: `${value5}px`
  };
});
function fn3(arg) {
  if (props.open) {
    if (arg.key === 'Escape') {
      emit('skip');
    } else {
      if (arg.key === 'ArrowRight') {
        arg.preventDefault();
        if (computedValue3.value) {
          emit('finish');
        } else {
          emit('next');
        }
      } else {
        if (arg.key === 'ArrowLeft' && !computedValue4.value) {
          arg.preventDefault();
          emit('prev');
        }
      }
    }
  }
}
watch([() => props.open, () => props.stepIndex], async ([arg]) => {
  if (arg) {
    await nextTick();
    fn2();
    bubbleRef.value?.focus?.();
  }
}, {
  immediate: true
});
onMounted(() => {
  window.addEventListener('resize', fn2, {
    passive: true
  });
  window.addEventListener('scroll', fn2, true);
  window.addEventListener('keydown', fn3, true);
  if (props.open) {
    nextTick(fn2);
  }
});
onBeforeUnmount(() => {
  window.removeEventListener('resize', fn2);
  window.removeEventListener('scroll', fn2, true);
  window.removeEventListener('keydown', fn3, true);
  resizeObserver?.disconnect();
  resizeObserver = null;
  value = null;
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="wb-tour-root"
      role="dialog"
      aria-modal="true"
      :aria-label="t('workbenchCollab.tour.ariaLabel')"
      data-testid="workbench-tour-overlay"
      :data-tour-step="computedValue2.id"
    >
      <div
        v-if="!computedValue5"
        class="wb-tour-backdrop"
        data-testid="workbench-tour-backdrop"
        @click="emit('skip')"
      />
      <div
        v-else
        class="wb-tour-spotlight"
        :style="computedValue5"
        aria-hidden="true"
        data-testid="workbench-tour-spotlight"
      />
      <section
        ref_key="bubbleRef"
        ref="bubbleRef"
        class="wb-tour-bubble"
        :style="computedValue6"
        tabindex="-1"
        data-testid="workbench-tour-bubble"
      >
        <header class="wb-tour-bubble__head">
          <span class="wb-tour-bubble__counter" data-testid="workbench-tour-counter">{{ t('workbenchCollab.tour.stepCounter', { current: stepIndex + 1, total: computedValue.length }) }}</span>
          <button
            type="button"
            class="wb-tour-bubble__close"
            :aria-label="t('workbenchCollab.tour.skip')"
            data-testid="workbench-tour-close"
            @click="emit('skip')"
          >
            <XIcon :size="14" :stroke-width="1.8" />
          </button>
        </header>
        <h3 class="wb-tour-bubble__title" data-testid="workbench-tour-title">{{ computedValue2.title }}</h3>
        <p class="wb-tour-bubble__desc" data-testid="workbench-tour-desc">{{ computedValue2.description }}</p>
        <footer class="wb-tour-bubble__foot">
          <WbButton variant="ghost" size="xs" data-testid="workbench-tour-skip" @click="emit('skip')">{{ t('workbenchCollab.tour.skip') }}</WbButton>
          <div class="wb-tour-bubble__nav">
            <WbButton
              v-if="!computedValue4"
              variant="outline"
              size="xs"
              data-testid="workbench-tour-prev"
              @click="emit('prev')"
            >{{ t('workbenchCollab.tour.prev') }}</WbButton>
            <WbButton
              variant="default"
              size="xs"
              data-testid="workbench-tour-next"
              @click="computedValue3 ? emit('finish') : emit('next')"
            >{{ t(computedValue3 ? 'workbenchCollab.tour.finish' : 'workbenchCollab.tour.next') }}</WbButton>
          </div>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.wb-tour-root {
  inset: 0;
  pointer-events: auto;
  position: fixed;
  z-index: var(--wb-z-tooltip,280);
}

.wb-tour-backdrop {
  background: var(--wb-scrim);
  inset: 0;
  position: fixed;
}

.wb-tour-spotlight {
  border-radius: var(--wb-radius-lg,12px);
  box-shadow: 0 0 0 2px var(--wb-info),0 0 0 9999px var(--wb-scrim);
  pointer-events: none;
  position: fixed;
  transition: top var(--wb-dur-normal) var(--wb-ease-out),left var(--wb-dur-normal) var(--wb-ease-out),width var(--wb-dur-normal) var(--wb-ease-out),height var(--wb-dur-normal) var(--wb-ease-out);
}

.wb-tour-bubble {
  background: var(--wb-bg-popover);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-lg,12px);
  box-shadow: var(--wb-shadow-lg);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  gap: 8px;
  outline: none;
  padding: 14px 16px;
  position: fixed;
  transition: top var(--wb-dur-normal) var(--wb-ease-out),left var(--wb-dur-normal) var(--wb-ease-out);
  z-index: 2;
}

.wb-tour-bubble__head {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.wb-tour-bubble__counter {
  color: var(--wb-info-fg);
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}

.wb-tour-bubble__close {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-flex;
  height: 24px;
  justify-content: center;
  padding: 0;
  width: 24px;
}

.wb-tour-bubble__close:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-tour-bubble__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base,14px);
  font-weight: 600;
  line-height: 1.35;
  margin: 0;
}

.wb-tour-bubble__desc {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm,13px);
  line-height: 1.5;
  margin: 0;
}

.wb-tour-bubble__foot {
  align-items: center;
  border-top: 1px solid var(--wb-border);
  display: flex;
  gap: 8px;
  justify-content: space-between;
  margin-top: 6px;
  padding-top: 10px;
}

.wb-tour-bubble__nav {
  align-items: center;
  display: inline-flex;
  gap: 6px;
}

:global(html.lite) {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-tour-bubble,
  .wb-tour-spotlight {
    transition: none !important;
  }
}
</style>
