<script setup lang="ts">
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-vue-next";
import { computed, ref, unref, useAttrs, useSlots } from "vue";
import { useI18n } from "vue-i18n";
import PermissionMark from "@/shared/PermissionMark.vue";
import WbButton from "@/shared/WbButton.vue";
import WbGroup from "@/ui/groups/WbGroup.vue";

defineOptions({
  name: 'WbActionCard',
  inheritAttrs: false
});
const props = defineProps({
  size: {
    default: 'half'
  },
  title: {
    default: null
  },
  // A request for a permission: its pixel object, which also switches the night header on.
  icon: {
    default: null
  },
  // warning, danger, done or off
  tone: {
    default: null
  },
  needsInput: {
    type: Boolean,
    default: false
  },
  needsInputLabel: {
    default: null
  },
  flushBody: {
    type: Boolean,
    default: false
  },
  pager: {
    default: null
  },
  role: {
    default: 'region'
  },
  ariaLabel: {
    default: undefined
  },
  ariaLabelledby: {
    default: undefined
  },
  ariaBusy: {
    type: Boolean,
    default: undefined
  },
  cardTestId: {
    default: undefined
  },
  cardClass: {
    default: undefined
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
const emit = defineEmits(['prev', 'next', 'keydown']);
const {
  t,
  te
} = useI18n();
const attrs = useAttrs();
const slots = useSlots();
const cardEl = ref(null);
const computedValue = computed(() => props.needsInputLabel ? props.needsInputLabel : te('workbenchPerm.needsInput') ? t('workbenchPerm.needsInput') : '需要您的输入');
// Functions, not computed(): slots are not reactive, and a card loses its footer when it is answered.
const hasBadge = () => props.needsInput || !!slots['status-badge'];
const hasHeader = () => !!(props.title || slots.header || slots['header-actions'] || props.pager && props.pager.total > 1);
const hasFooter = () => !!(slots.footer || slots['footer-left'] || slots['footer-right']);
const dataTestid = computed(() => attrs['data-testid'] ?? props.cardTestId);
const computedValue4 = computed(() => {
  const {
    class: value,
    style,
    'data-testid': dataTestid2,
    ...value2
  } = attrs;
  return value2;
});
function handleKeydown(arg) {
  emit('keydown', arg);
}
defineExpose({
  focusCard: () => cardEl.value?.focus({
    preventScroll: true
  }),
  el: cardEl
});
</script>

<template>
  <div
    class="wb-action-card-wrap"
    :class="[`is-size-${size}`, $attrs.class]"
    :style="$attrs.style"
    data-slot="action-card-wrap"
  >
    <div v-if="hasBadge()" class="wb-action-card__badge-row" data-slot="action-card-badge">
      <slot name="status-badge">
        <span class="wb-action-card__needs-dot" aria-hidden="true">
          <span class="wb-action-card__needs-dot-core" />
        </span>
        <span class="wb-action-card__needs-pill" data-testid="workbench-card-needs-input">{{ computedValue }}</span>
      </slot>
    </div>
    <section
      ref_key="cardEl"
      ref="cardEl"
      class="wb-action-card"
      :class="[cardClass, { 'has-header': hasHeader(), 'is-flush-body': flushBody }]"
      tabindex="-1"
      :role="role"
      :aria-label="ariaLabel"
      :aria-labelledby="ariaLabelledby"
      :aria-busy="ariaBusy ? 'true' : undefined"
      :data-testid="dataTestid"
      data-slot="action-card"
      v-bind="computedValue4"
      @keydown="handleKeydown"
    >
      <header
        v-if="hasHeader()"
        class="wb-action-card__header"
        :class="icon ? ['px-night', tone &amp;&amp; `is-${tone}`] : null"
        data-slot="action-card-header"
      >
        <PermissionMark v-if="icon" :name="icon" />
        <div class="wb-action-card__header-main">
          <slot name="header">
            <h3 v-if="title" class="wb-action-card__title">{{ title }}</h3>
          </slot>
        </div>
        <div
          v-if="pager &amp;&amp; pager.total > 1 || $slots['header-actions']"
          class="wb-action-card__header-actions"
        >
          <WbGroup
            v-if="pager &amp;&amp; pager.total > 1"
            class="wb-action-card__pager"
            :aria-label="te('workbenchPerm.dockLabel') ? t('workbenchPerm.dockLabel') : '切换待处理项'"
          >
            <WbButton
              size="icon-xs"
              variant="outline"
              :aria-label="te('workbenchPerm.prevApproval') ? t('workbenchPerm.prevApproval') : '上一条'"
              :data-testid="prevTestId"
              data-slot="action-card-pager-prev"
              @click="emit('prev')"
            >
              <ChevronLeftIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
            </WbButton>
            <span
              class="wb-action-card__pager-count"
              :data-testid="counterTestId"
              aria-live="polite"
              aria-atomic="true"
            >{{ pager.current }} / {{ pager.total }}</span>
            <WbButton
              size="icon-xs"
              variant="outline"
              :aria-label="te('workbenchPerm.nextApproval') ? t('workbenchPerm.nextApproval') : '下一条'"
              :data-testid="nextTestId"
              data-slot="action-card-pager-next"
              @click="emit('next')"
            >
              <ChevronRightIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
            </WbButton>
          </WbGroup>
          <slot name="header-actions" />
        </div>
      </header>
      <div class="wb-action-card__body" :class="{ 'is-flush': flushBody }" data-slot="action-card-body">
        <slot name="body">
          <slot />
        </slot>
      </div>
      <footer v-if="hasFooter()" class="wb-action-card__footer" data-slot="action-card-footer">
        <slot name="footer">
          <div v-if="$slots['footer-left']" class="wb-action-card__footer-left">
            <slot name="footer-left" />
          </div>
          <div v-if="$slots['footer-right']" class="wb-action-card__footer-right">
            <slot name="footer-right" />
          </div>
        </slot>
      </footer>
    </section>
    <div v-if="$slots.after" class="wb-action-card__after" data-slot="action-card-after">
      <slot name="after" />
    </div>
  </div>
</template>

<style>
.wb-action-card-wrap {
  box-sizing: border-box;
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-family: var(--font-body,system-ui,sans-serif);
  gap: 8px;
  max-width: 100%;
  min-width: 0;
}

.wb-action-card-wrap.is-size-half {
  width: min(100%,max(380px,54%));
}

.wb-action-card-wrap.is-size-wide {
  width: min(100%,640px);
}

.wb-action-card-wrap.is-size-full {
  width: 100%;
}

.wb-action-card__badge-row {
  align-items: center;
  align-self: flex-start;
  display: inline-flex;
  gap: 8px;
}

.wb-action-card__needs-dot {
  align-items: center;
  background: var(--wb-warning-bg);
  border: 1px solid var(--wb-warning-border);
  border-radius: var(--wb-radius-pill,9999px);
  display: inline-flex;
  flex-shrink: 0;
  height: 14px;
  justify-content: center;
  width: 14px;
}

.wb-action-card__needs-dot-core {
  background: var(--wb-warning);
  border-radius: var(--wb-radius-pill,9999px);
  height: 7px;
  width: 7px;
}

.wb-action-card__needs-pill {
  align-items: center;
  background: var(--wb-warning-bg);
  border-radius: var(--wb-radius-pill,9999px);
  color: var(--wb-warning-fg);
  display: inline-flex;
  font-size: var(--wb-text-xs,12px);
  font-weight: 500;
  line-height: 1.4;
  min-height: 22px;
  padding: 2px 10px;
}

.wb-action-card {
  animation: wb-action-card-in var(--wb-dur-normal,.2s) var(--wb-ease-out) both;
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-lg,12px);
  box-shadow: var(--wb-shadow-xs);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  min-width: 0;
  outline: none;
  overflow: hidden;
  position: relative;
  width: 100%;
}

.wb-action-card:before {
  border-radius: calc(var(--wb-radius-lg, 12px) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-action-card:focus-visible {
  border-color: var(--wb-ring-border);
  box-shadow: var(--wb-ring-soft);
}

@keyframes wb-action-card-in {
  0% {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.wb-action-card__header {
  align-items: flex-start;
  background: var(--wb-bg-subtle);
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  gap: 10px;
  justify-content: space-between;
  min-width: 0;
  padding: 10px 16px;
}

.wb-action-card__header.px-night {
  align-items: center;
  gap: 12px;
  padding: 11px 16px 15px;
}

.wb-action-card__header-main {
  flex: 1;
  min-width: 0;
}

.wb-action-card__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
  font-weight: 500;
  line-height: 1.5;
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-action-card__header-actions {
  align-items: center;
  display: inline-flex;
  flex-shrink: 0;
  gap: 8px;
}

.wb-action-card__pager-count {
  align-items: center;
  background: var(--wb-bg-surface);
  border-block: 1px solid var(--wb-border-control);
  box-sizing: border-box;
  color: var(--wb-fg-2);
  display: inline-flex;
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  height: var(--wb-h-xs,24px);
  padding: 0 8px;
}

.wb-action-card__body {
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
  padding: 14px 16px;
}

.wb-action-card__body.is-flush {
  padding: 0;
}

.wb-action-card__footer {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
  padding: 8px 16px 14px;
}

.wb-action-card__footer-left,
.wb-action-card__footer-right {
  align-items: center;
  display: inline-flex;
  gap: 8px;
  min-width: 0;
}

.wb-action-card__footer-right {
  flex-wrap: wrap;
  justify-content: flex-end;
  margin-left: auto;
}

.wb-action-card__after {
  min-width: 0;
}

@container (max-width: 360px) {
  .wb-action-card__header {
    padding: 9px 12px;
  }
  .wb-action-card__header.px-night {
    padding: 10px 12px 14px;
  }
  .wb-action-card__body:not(.is-flush) {
    padding: 12px;
  }
  .wb-action-card__footer {
    padding: 6px 12px 12px;
  }
}

html.lite .wb-action-card {
  animation: none !important;
  box-shadow: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-action-card {
    animation: none !important;
  }
}
</style>
