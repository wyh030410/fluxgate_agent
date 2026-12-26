<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-vue-next";
import { computed, ref, useAttrs } from "vue";
import PermissionMark from "@/shared/PermissionMark.vue";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbKbd from "@/ui/kbd/WbKbd.vue";
import WbGroup from "@/ui/groups/WbGroup.vue";
import { isMac, isTextField } from "@/ui/groups/lib/composerFocus.js";

defineOptions({
  name: 'WbPromptCard',
  inheritAttrs: false
});
const props = defineProps({
  recap: {
    default: null
  },
  question: {},
  // A request for a permission: its pixel object, which also switches the night header on and puts the main button last,
  // as on the other permission cards.
  icon: {
    default: null
  },
  tone: {
    default: 'default'
  },
  risk: {
    default: 'low'
  },
  highRisk: {
    type: Boolean,
    default: false
  },
  dismissible: {
    type: Boolean,
    default: false
  },
  dismissLabel: {
    default: '关闭'
  },
  primaryLabel: {},
  primaryDisabled: {
    type: Boolean,
    default: false
  },
  primaryLoading: {
    type: Boolean,
    default: false
  },
  composerHasDraft: {
    type: Boolean,
    default: false
  },
  secondaryLabel: {
    default: null
  },
  secondaryDisabled: {
    type: Boolean,
    default: false
  },
  secondaryLoading: {
    type: Boolean,
    default: false
  },
  secondaryTooltip: {
    default: null
  },
  pager: {
    default: null
  },
  platform: {
    default: undefined
  },
  showActions: {
    type: Boolean,
    default: true
  },
  primaryAction: {
    default: undefined
  },
  secondaryAction: {
    default: undefined
  },
  cardTestId: {
    default: 'workbench-prompt-card'
  },
  primaryTestId: {
    default: 'workbench-prompt-primary'
  },
  secondaryTestId: {
    default: 'workbench-prompt-secondary'
  },
  prevTestId: {
    default: undefined
  },
  nextTestId: {
    default: undefined
  },
  counterTestId: {
    default: undefined
  }
});
const emit = defineEmits(['primary', 'secondary', 'dismiss', 'prev', 'next']);
const attrs = useAttrs();
const cardEl = ref(null);
const parts = computed(() => props.icon ? ['tertiary', 'secondary', 'primary'] : ['primary', 'secondary', 'tertiary']);
const computedValue = computed(() => isMac(props.platform));
const computedValue2 = computed(() => computedValue.value ? '⌘' : 'Ctrl');
const disabled = computed(() => !!(props.primaryLoading || props.secondaryLoading));
const computedValue3 = computed(() => props.risk === 'high' || props.highRisk);
const computedValue4 = computed(() => !props.primaryDisabled && !disabled.value && !computedValue3.value && !props.composerHasDraft);
const dataTestid = computed(() => attrs['data-testid'] ?? props.cardTestId);
const computedValue5 = computed(() => {
  const {
    class: value,
    style,
    'data-testid': dataTestid2,
    ...value2
  } = attrs;
  return value2;
});
function handleKeydown(arg) {
  if (arg.defaultPrevented || arg.isComposing || arg.keyCode === 229 || arg.repeat) return;
  if (arg.key === 'Escape' && props.dismissible && !disabled.value) {
    arg.preventDefault();
    arg.stopPropagation();
    emit('dismiss');
    return;
  }
  const value = isTextField(arg.target);
  if (props.pager && props.pager.total > 1 && !value && !arg.altKey && !arg.ctrlKey && !arg.metaKey) {
    if (arg.key === 'ArrowLeft') {
      arg.preventDefault();
      arg.stopPropagation();
      emit('prev');
      return;
    }
    if (arg.key === 'ArrowRight') {
      arg.preventDefault();
      arg.stopPropagation();
      emit('next');
      return;
    }
  }
  if ((computedValue.value ? arg.metaKey && !arg.ctrlKey && !arg.altKey && !arg.shiftKey : arg.ctrlKey && !arg.metaKey && !arg.altKey && !arg.shiftKey) && arg.key === 'Enter' && !value && !computedValue3.value && !props.primaryDisabled && !disabled.value) {
    arg.preventDefault();
    arg.stopPropagation();
    emit('primary');
  }
}
defineExpose({
  focusCard: () => cardEl.value?.focus({
    preventScroll: true
  })
});
</script>

<template>
  <section
    ref_key="cardEl"
    ref="cardEl"
    class="wb-prompt-card"
    :class="[`is-tone-${tone}`, { 'has-icon': icon, 'has-pager': pager &amp;&amp; pager.total > 1 }, $attrs.class]"
    :style="$attrs.style"
    tabindex="-1"
    role="region"
    :aria-label="question"
    :data-testid="dataTestid"
    data-slot="prompt-card"
    v-bind="computedValue5"
    @keydown="handleKeydown"
  >
    <div v-if="pager &amp;&amp; pager.total > 1" class="wb-prompt-card__pager">
      <WbGroup class="wb-prompt-card__pager-group" aria-label="切换待处理项">
        <WbButton
          size="icon-xs"
          variant="outline"
          aria-label="上一条"
          :data-testid="prevTestId"
          data-slot="prompt-pager-prev"
          @click="emit('prev')"
        >
          <ChevronLeftIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
        </WbButton>
        <span
          class="wb-prompt-card__pager-count"
          :data-testid="counterTestId"
          aria-live="polite"
          aria-atomic="true"
        >{{ pager.current }} / {{ pager.total }}</span>
        <WbButton
          size="icon-xs"
          variant="outline"
          aria-label="下一条"
          :data-testid="nextTestId"
          data-slot="prompt-pager-next"
          @click="emit('next')"
        >
          <ChevronRightIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
        </WbButton>
      </WbGroup>
      <slot name="header-meta" />
    </div>
    <div v-if="recap || $slots.recap" class="wb-prompt-card__top">
      <div class="wb-prompt-card__recap">
        <slot name="recap">
          <p v-if="recap">{{ recap }}</p>
        </slot>
      </div>
      <WbButton
        v-if="dismissible"
        variant="ghost"
        size="icon-xs"
        class="wb-prompt-card__close"
        :disabled="disabled"
        :aria-label="dismissLabel"
        data-slot="prompt-close"
        @click="emit('dismiss')"
      >
        <XIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
      </WbButton>
    </div>
    <div
      class="wb-prompt-card__question"
      :class="[{ 'has-close': dismissible &amp;&amp; !recap &amp;&amp; !$slots.recap }, icon ? ['px-night', `is-${tone}`] : null]"
    >
      <PermissionMark v-if="icon" :name="icon" />
      <div class="wb-prompt-card__question-body">
        <slot name="question">{{ question }}</slot>
      </div>
      <WbButton
        v-if="dismissible &amp;&amp; !recap &amp;&amp; !$slots.recap"
        variant="ghost"
        size="icon-xs"
        class="wb-prompt-card__close"
        :disabled="disabled"
        :aria-label="dismissLabel"
        data-slot="prompt-close"
        @click="emit('dismiss')"
      >
        <XIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
      </WbButton>
    </div>
    <div v-if="$slots.body" class="wb-prompt-card__body" data-slot="prompt-body">
      <slot name="body" />
    </div>
    <footer v-if="showActions" class="wb-prompt-card__actions" data-slot="prompt-actions">
      <template v-for="part in parts" :key="part">
      <WbButton
        v-if="part === 'primary'"
        :variant="tone === 'danger' ? 'destructive' : 'default'"
        size="md"
        :loading="primaryLoading"
        :disabled="primaryDisabled || disabled"
        :data-action="primaryAction"
        :data-testid="primaryTestId"
        @click="emit('primary')"
      >
        <span>{{ primaryLabel }}</span>
        <span
          v-if="!computedValue3"
          class="wb-prompt-card__keys"
          :class="{ 'is-muted': !computedValue4 }"
          aria-hidden="true"
        >
          <WbKbd variant="inverted" size="xs">{{ computedValue2 }}</WbKbd>
          <WbKbd variant="inverted" size="xs">↵</WbKbd>
        </span>
      </WbButton>
      <WbGroup v-else-if="part === 'secondary' &amp;&amp; secondaryLabel" class="wb-prompt-card__split">
        <WbTooltip :text="secondaryTooltip ?? ''" :disabled="!secondaryTooltip">
          <WbButton
            variant="secondary"
            size="md"
            :loading="secondaryLoading"
            :disabled="secondaryDisabled || disabled"
            :data-action="secondaryAction"
            :data-testid="secondaryTestId"
            @click="emit('secondary')"
          >{{ secondaryLabel }}</WbButton>
        </WbTooltip>
        <slot name="secondary-addon" />
      </WbGroup>
      <slot v-else-if="part === 'tertiary'" name="tertiary" />
      </template>
    </footer>
  </section>
</template>

<style>
.wb-prompt-card {
  animation: wb-prompt-in var(--wb-dur-normal,.2s) var(--wb-ease-out) both;
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-lg,12px);
  box-shadow: var(--wb-shadow-sm);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  font-family: var(--font-body,system-ui,sans-serif);
  gap: 10px;
  --wb-prompt-x: 18px;
  --wb-prompt-y: 14px;
  max-height: 46vh;
  outline: none;
  padding: var(--wb-prompt-y) var(--wb-prompt-x);
  position: relative;
  width: 100%;
}

.wb-prompt-card:before {
  border-radius: calc(var(--wb-radius-lg, 12px) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-prompt-card:focus-visible {
  border-color: var(--wb-ring-border);
  box-shadow: var(--wb-ring-soft);
}

.wb-prompt-card.has-icon {
  max-height: 52vh;
}

.wb-prompt-card__question.px-night {
  align-items: center;
  border-radius: calc(var(--wb-radius-lg,12px) - 1px) calc(var(--wb-radius-lg,12px) - 1px) 0 0;
  display: flex;
  flex-shrink: 0;
  gap: 12px;
  margin: calc(-1 * var(--wb-prompt-y)) calc(-1 * var(--wb-prompt-x)) 2px;
  padding: 11px var(--wb-prompt-x) 15px;
}

.wb-prompt-card.has-icon.has-pager .wb-prompt-card__question {
  padding-right: calc(var(--wb-prompt-x) + 112px);
}

.wb-prompt-card.has-icon .wb-prompt-card__pager {
  position: absolute;
  right: var(--wb-prompt-x);
  top: 17px;
  z-index: 1;
}

.wb-prompt-card.has-icon .wb-prompt-card__actions {
  justify-content: flex-end;
}

.wb-prompt-card:not(.has-icon).is-tone-danger:after,
.wb-prompt-card:not(.has-icon).is-tone-warning:after {
  border-radius: 0 2px 2px 0;
  content: "";
  inset-block: 10px;
  inset-inline-start: 0;
  pointer-events: none;
  position: absolute;
  width: 2px;
}

.wb-prompt-card.is-tone-warning:after {
  background: var(--wb-warning);
}

.wb-prompt-card.is-tone-danger:after {
  background: var(--wb-danger);
}

@keyframes wb-prompt-in {
  0% {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.wb-prompt-card__pager {
  align-items: center;
  display: flex;
  gap: 10px;
  justify-content: space-between;
  margin-bottom: -2px;
}

.wb-prompt-card__pager-count {
  align-items: center;
  background: var(--wb-bg-subtle);
  border-block: 1px solid var(--wb-border-control);
  box-sizing: border-box;
  color: var(--wb-fg-2);
  display: inline-flex;
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  height: var(--wb-h-xs,24px);
  padding: 0 8px;
}

.wb-prompt-card__top {
  align-items: flex-start;
  display: flex;
  gap: 12px;
  justify-content: space-between;
}

.wb-prompt-card__recap {
  color: var(--wb-fg-3);
  flex: 1;
  font-size: 14.5px;
  line-height: 1.55;
  min-width: 0;
}

.wb-prompt-card__recap p {
  margin: 0;
}

.wb-prompt-card__close {
  color: var(--wb-fg-3);
  flex-shrink: 0;
  margin: -2px -4px 0 0;
}

.wb-prompt-card__question {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base,14px);
  font-weight: 500;
  line-height: 1.5;
  margin: 0;
}

.wb-prompt-card__question.has-close {
  align-items: flex-start;
  display: flex;
  gap: 12px;
  justify-content: space-between;
}

.wb-prompt-card__question-body {
  flex: 1;
  min-width: 0;
}

.wb-prompt-card__body {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.wb-prompt-card__actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 2px;
}

.wb-prompt-card__keys {
  align-items: center;
  display: inline-flex;
  gap: 3px;
  transition: opacity var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-prompt-card__keys.is-muted {
  opacity: .35;
}

@container (max-width: 440px) {
  .wb-prompt-card {
    --wb-prompt-x: 14px;
    --wb-prompt-y: 12px;
    gap: 10px;
  }
  .wb-prompt-card__actions {
    gap: 6px;
  }
  .wb-prompt-card__actions .wb-btn--size-md {
    font-size: var(--wb-text-xs,12px);
    gap: 5px;
    height: var(--wb-h-sm,28px);
    padding: 0 8px;
  }
  .wb-prompt-card__actions .wb-btn--size-icon {
    height: var(--wb-h-sm,28px);
    width: var(--wb-h-sm,28px);
  }
  .wb-prompt-card__keys .wb-kbd {
    height: 16px;
    min-width: 16px;
    padding: 0 3px;
  }
}

@container (max-width: 310px) {
  .wb-prompt-card {
    --wb-prompt-x: 12px;
    --wb-prompt-y: 10px;
  }
  .wb-prompt-card__actions {
    gap: 4px;
  }
  .wb-prompt-card__actions .wb-btn--size-md {
    padding: 0 7px;
  }
}

html.lite .wb-prompt-card {
  animation: none !important;
  box-shadow: none !important;
}

html.lite .wb-prompt-card__keys {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-prompt-card {
    animation: none !important;
  }
  .wb-prompt-card__keys {
    transition: none !important;
  }
}
</style>
