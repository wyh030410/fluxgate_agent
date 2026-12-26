<script setup lang="ts">
import { computed, onBeforeUnmount, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import WbActionCard from "@/workbench/WbActionCard.vue";

const props = defineProps({
  items: {},
  showEmpty: {
    type: Boolean,
    default: false
  },
  running: {
    type: Boolean,
    default: false
  },
  startedAt: {
    default: null
  },
  elapsedSeconds: {
    default: null
  },
  tokens: {
    default: null
  }
});
const {
  t,
  te,
  locale
} = useI18n();
const computedValue = computed(() => Array.isArray(props.items) ? props.items : []);
const done = computed(() => computedValue.value.filter(item => item.status === 'completed').length);
const isAllDone = computed(() => computedValue.value.length > 0 && done.value === computedValue.value.length);
const state2 = ref(Date.now());
let value = null;
function fn() {
  const value2 = props.running && props.elapsedSeconds === null && !!props.startedAt;
  if (value2 && !value) {
    state2.value = Date.now();
    value = setInterval2(() => {
      state2.value = Date.now();
    }, 1000);
  } else {
    if (!value2 && value) {
      clearInterval(value);
      value = null;
    }
  }
}
watch(() => [props.running, props.elapsedSeconds, props.startedAt], fn, {
  immediate: true
});
onBeforeUnmount(() => {
  if (value) {
    clearInterval(value);
    value = null;
  }
});
const computedValue2 = computed(() => {
  if (typeof props.elapsedSeconds == 'number' && Number.isFinite(props.elapsedSeconds) && props.elapsedSeconds >= 0) return Math.round(props.elapsedSeconds);
  if (!props.running || !props.startedAt) return null;
  const value2 = Date.parse(props.startedAt);
  return Number.isFinite(value2) ? Math.max(0, Math.floor((state2.value - value2) / 1000)) : null;
});
const computedValue3 = computed(() => {
  const value2 = computedValue2.value;
  if (value2 === null) return null;
  if (value2 < 60) return te('workbenchChat.tasks.elapsedSeconds') ? t('workbenchChat.tasks.elapsedSeconds', {
    s: value2
  }) : `${value2}\u79D2`;
  const value3 = Math.floor(value2 / 60),
    value4 = value2 % 60;
  return te('workbenchChat.tasks.elapsedMinutes') ? t('workbenchChat.tasks.elapsedMinutes', {
    m: value3,
    s: value4
  }) : `${value3}\u5206${value4}\u79D2`;
});
const computedValue4 = computed(() => {
  if (typeof props.tokens != 'number' || !Number.isFinite(props.tokens) || props.tokens <= 0) return null;
  const localeString = Math.round(props.tokens).toLocaleString(locale.value);
  return te('workbenchChat.tasks.tokens') ? t('workbenchChat.tasks.tokens', {
    n: localeString
  }) : `${localeString} \u4E2A token`;
});
const computedValue5 = computed(() => !!(props.running && (computedValue3.value || computedValue4.value)));
</script>

<template>
  <WbActionCard
    v-if="computedValue.length || showEmpty"
    size="wide"
    class="wb-tasks"
    :class="{ 'is-all-done': isAllDone }"
    :aria-label="t('workbenchChat.tasks.title')"
    card-test-id="workbench-task-list"
  >
    <template #body>
      <span v-if="computedValue.length" class="sr-only" data-testid="workbench-task-progress">{{ t('workbenchChat.tasks.progress', { done: done, total: computedValue.length }) }}</span>
      <p v-if="!computedValue.length" class="wb-tasks__empty">{{ t('workbenchChat.tasks.empty') }}</p>
      <ol v-else class="wb-tasks__list">
        <li
          v-for="item in computedValue"
          :key="item.id"
          :class="`is-${item.status}`"
          :data-status="item.status"
          data-testid="workbench-task"
        >
          <svg
            v-if="item.status === 'completed'"
            class="wb-tasks__icon is-completed-icon"
            viewBox="0 0 16 16"
            width="15"
            height="15"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="6.75" fill="currentColor" />
            <path
              d="M5.1 8.2L7.1 10.2L11.1 5.9"
              fill="none"
              stroke="var(--wb-bg-surface)"
              stroke-width="1.65"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          <svg
            v-else-if="item.status === 'in_progress'"
            class="wb-tasks__icon is-in-progress-icon"
            viewBox="0 0 16 16"
            width="15"
            height="15"
            aria-hidden="true"
          >
            <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.35" />
            <circle cx="5.2" cy="8" r="0.95" fill="currentColor" />
            <circle cx="8" cy="8" r="0.95" fill="currentColor" />
            <circle cx="10.8" cy="8" r="0.95" fill="currentColor" />
          </svg>
          <svg
            v-else
            class="wb-tasks__icon is-pending-icon"
            viewBox="0 0 16 16"
            width="15"
            height="15"
            aria-hidden="true"
          >
            <circle
              cx="8"
              cy="8"
              r="6.25"
              fill="none"
              stroke="currentColor"
              stroke-width="1.35"
              stroke-dasharray="2.4 2.2"
              stroke-linecap="round"
            />
          </svg>
          <span class="wb-tasks__text">{{ item.status === 'in_progress' && item.activeForm ? item.activeForm : item.content }}</span>
          <span class="sr-only">{{ t(`workbenchChat.tasks.status.${item.status}`) }}</span>
        </li>
      </ol>
    </template>
    <template v-if="computedValue5" #after>
      <div class="wb-tasks__meta" data-testid="workbench-task-meta" role="status" aria-live="off">
        <span class="wb-tasks__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span v-if="computedValue3" class="wb-tasks__duration">{{ computedValue3 }}</span>
        <span v-if="computedValue3 &amp;&amp; computedValue4" class="wb-tasks__sep" aria-hidden="true">·</span>
        <span v-if="computedValue4" class="wb-tasks__tokens">{{ computedValue4 }}</span>
      </div>
    </template>
  </WbActionCard>
</template>

<style scoped>
.wb-tasks__empty {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

.wb-tasks__list {
  display: grid;
  gap: 8px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-tasks__list li {
  align-items: start;
  display: grid;
  font-size: var(--wb-text-sm,13px);
  gap: 10px;
  grid-template-columns: 16px minmax(0,1fr);
  line-height: 1.5;
}

.wb-tasks__icon {
  color: var(--wb-fg-3);
  margin-top: 2px;
  transition: color var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-tasks__list li.is-in_progress .wb-tasks__icon {
  color: var(--wb-fg-1);
}

.wb-tasks__list li.is-in_progress .wb-tasks__text {
  color: var(--wb-fg-0);
}

.wb-tasks__list li.is-completed .wb-tasks__icon {
  color: var(--wb-fg-2);
}

.wb-tasks__list li.is-completed .wb-tasks__text,
.wb-tasks__list li.is-pending .wb-tasks__icon,
.wb-tasks__list li.is-pending .wb-tasks__text {
  color: var(--wb-fg-3);
}

.wb-tasks__text {
  min-width: 0;
  overflow-wrap: anywhere;
}

.wb-tasks__meta {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  gap: 6px;
  padding: 2px 4px;
}

.wb-tasks__dots,
.wb-tasks__meta {
  align-items: center;
  display: inline-flex;
}

.wb-tasks__dots {
  color: var(--wb-warning-fg);
  gap: 2.5px;
}

.wb-tasks__dots i {
  animation: wb-tasks-dot 1.2s ease-in-out infinite;
  background: currentColor;
  border-radius: var(--wb-radius-pill,9999px);
  height: 3px;
  width: 3px;
}

.wb-tasks__dots i:nth-child(2) {
  animation-delay: .2s;
}

.wb-tasks__dots i:nth-child(3) {
  animation-delay: .4s;
}

.wb-tasks__sep {
  color: var(--wb-fg-3);
}

@keyframes wb-tasks-dot {
  0%,
  to {
    opacity: .35;
  }
  50% {
    opacity: 1;
  }
}

html.lite .wb-tasks__dots i,
html.lite .wb-tasks__icon {
  animation: none;
  transition: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-tasks__dots i,
  .wb-tasks__icon {
    animation: none;
    transition: none;
  }
}
</style>
