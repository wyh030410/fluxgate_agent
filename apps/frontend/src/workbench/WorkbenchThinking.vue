<script setup lang="ts">
import { ChevronRightIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbCollapsible from "@/shared/WbCollapsible.vue";

const const_hi = 60;

const props = defineProps({
  item: {},
  seconds: {
    default: null
  }
});
const {
  t
} = useI18n();
const isOpen = ref(false);
const state2 = ref(false);
const text = ref('');
let value;
function fn() {
  clearTimeout(value);
  value = undefined;
}
function handleUpdateOpen(value2) {
  isOpen.value = value2;
  fn();
  if (value2) {
    state2.value = true;
    text.value = props.item.text;
  }
}
watch(() => [props.item.text, props.item.streaming], () => {
  if (isOpen.value) {
    if (props.item.streaming) {
      if (value === undefined) {
        value = setTimeout(() => {
          value = undefined;
          text.value = props.item.text;
        }, 80);
      }
    } else {
      fn();
      text.value = props.item.text;
    }
  }
});
onBeforeUnmount(fn);
const computedValue = computed(() => {
  if (props.item.streaming) return t('workbenchChat.thinking.streaming');
  if (props.seconds !== null && props.seconds >= 1) return t('workbenchChat.thinking.seconds', {
    n: props.seconds
  });
  const value2 = props.item.text.trim().replace(/\s+/g, ' ');
  return value2 ? value2.length > const_hi ? `${value2.slice(0, const_hi)}\u2026` : value2 : t('workbenchChat.thinking.label');
});
</script>

<template>
  <WbCollapsible
    :open="isOpen"
    class="wb-thinking"
    :class="{ 'is-open': isOpen }"
    data-testid="workbench-thinking"
    @update:open="handleUpdateOpen"
  >
    <div v-if="state2" class="wb-thinking__panel" :inert="!isOpen">
      <div class="wb-thinking__body">{{ text }}</div>
    </div>
    <template #trigger="{ open, toggle, panelId }">
      <button
        type="button"
        class="wb-thinking__summary"
        :aria-expanded="open"
        :aria-controls="panelId"
        @click="toggle"
      >
        <span class="wb-thinking__label">{{ computedValue }}</span>
        <ChevronRightIcon class="wb-thinking__chevron" :size="14" :stroke-width="1.75" aria-hidden="true" />
      </button>
    </template>
  </WbCollapsible>
</template>

<style scoped>
.wb-thinking {
  color: var(--wb-fg-3);
  min-width: 0;
}

.wb-thinking__summary {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: inherit;
  cursor: pointer;
  display: flex;
  font-size: var(--wb-text-sm,13px);
  gap: 6px;
  margin-left: -6px;
  max-width: 100%;
  min-height: 26px;
  padding: 2px 6px;
  text-align: left;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),color var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-thinking__summary:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-2);
}

.wb-thinking__summary:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-thinking__label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-thinking__chevron {
  flex: none;
  transition: transform var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-thinking.is-open .wb-thinking__chevron {
  transform: rotate(90deg);
}

.wb-thinking__body {
  border-left: 2px solid var(--wb-border);
  color: var(--wb-fg-2);
  font-family: var(--wb-font-message,var(--font-body));
  font-size: clamp(13px,calc(var(--wb-font-message-size, 15px) - 1.5px),14px);
  font-weight: var(--wb-font-message-weight,400);
  line-height: 1.6;
  margin: 4px 0 6px 1px;
  overflow-wrap: anywhere;
  padding-left: 12px;
  white-space: pre-wrap;
}

html.lite .wb-thinking__chevron,
html.lite .wb-thinking__summary {
  transition: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-thinking__chevron,
  .wb-thinking__summary {
    transition: none;
  }
}
</style>
