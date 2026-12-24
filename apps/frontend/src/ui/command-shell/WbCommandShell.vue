<script setup lang="ts">
import { SearchIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, ref, unref, useId, useSlots, watch } from "vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbInput from "@/shared/WbInput.vue";
import WbInputGroup from "@/shared/WbInputGroup.vue";
import WbKbd from "@/ui/kbd/WbKbd.vue";
import WbKbdGroup from "@/ui/command-shell/WbKbdGroup.vue";

defineOptions({
  name: 'WbCommandShell',
  inheritAttrs: false
});
const props = defineProps({
  query: {
    default: ''
  },
  groups: {
    default: undefined
  },
  items: {
    default: undefined
  },
  placeholder: {
    default: '搜索命令、会话或页面…'
  },
  searchAriaLabel: {
    default: '搜索命令'
  },
  emptyText: {
    default: '没有匹配的结果'
  },
  clearLabel: {
    default: '清空搜索'
  },
  externalFilter: {
    type: Boolean,
    default: false
  },
  autoHighlight: {
    type: Boolean,
    default: true
  },
  clearOnEscape: {
    type: Boolean,
    default: false
  },
  hints: {
    default: () => [{
      keys: ['↑', '↓'],
      label: '选择'
    }, {
      keys: ['↵'],
      label: '打开'
    }, {
      keys: ['Esc'],
      label: '关闭'
    }]
  },
  maxHeight: {
    default: '420px'
  },
  inputTestId: {
    default: undefined
  },
  listTestId: {
    default: undefined
  }
});
const emit = defineEmits(['update:query', 'select', 'escape', 'input-keydown']);
const slots = useSlots();
const id = useId();
const ariaControls = `wb-cmd-list-${id}`;
const inputRef = ref(null);
const state = ref(props.query);
const id2 = ref(null);
const map = new Map();
watch(() => props.query, value => {
  if (value !== state.value) {
    state.value = value;
  }
});
const modelValue = computed({
  get: () => state.value,
  set: value => {
    state.value = value;
    emit('update:query', value);
  }
});
const computedValue = computed(() => props.groups && props.groups.length ? props.groups : props.items && props.items.length ? [{
  id: 'default',
  items: props.items
}] : []);
const computedValue2 = computed(() => {
  const lowerCase = modelValue.value.trim().toLowerCase();
  return props.externalFilter || !lowerCase ? computedValue.value.filter(item => item.items.length > 0) : computedValue.value.map(item => ({
    ...item,
    items: item.items.filter(item2 => [item2.label, item2.description, ...(item2.keywords ?? [])].filter(Boolean).join(' ').toLowerCase().includes(lowerCase))
  })).filter(item => item.items.length > 0);
});
const computedValue3 = computed(() => computedValue2.value.flatMap(item => item.items).filter(item => !item.disabled));
function fn(arg) {
  return `wb-cmd-item-${id}-${arg}`;
}
const ariaActivedescendant = computed(() => id2.value ? fn(id2.value) : undefined);
function fn2(arg, arg2) {
  if (arg2 instanceof HTMLElement || arg2 && typeof arg2 == 'object' && 'scrollIntoView' in arg2) {
    map.set(arg, arg2);
  } else {
    map.delete(arg);
  }
}
function highlightFirst() {
  const value = computedValue3.value[0];
  id2.value = value ? value.id : null;
}
watch(computedValue3, arg => {
  if (!arg.length) {
    id2.value = null;
    return;
  }
  if (!id2.value || !arg.some(item => item.id === id2.value)) {
    if (props.autoHighlight) {
      id2.value = arg[0].id;
    } else {
      id2.value = null;
    }
  }
}, {
  immediate: true
});
async function fn3() {
  await nextTick();
  if (id2.value) {
    map.get(id2.value)?.scrollIntoView?.({
      block: 'nearest'
    });
  }
}
function fn4(arg) {
  const value = computedValue3.value;
  if (!value.length) return;
  const index = value.findIndex(item => item.id === id2.value),
    value2 = index < 0 ? arg === 1 ? 0 : value.length - 1 : (index + arg + value.length) % value.length;
  id2.value = value[value2].id;
  fn3();
}
function fn5(arg) {
  if (!arg.disabled) {
    emit('select', arg);
  }
}
function handleKeydown(arg) {
  if (!(arg.isComposing || arg.keyCode === 229) && (emit('input-keydown', arg), !arg.defaultPrevented)) {
    if (arg.key === 'ArrowDown') {
      arg.preventDefault();
      fn4(1);
      return;
    }
    if (arg.key === 'ArrowUp') {
      arg.preventDefault();
      fn4(-1);
      return;
    }
    if ((arg.key === 'Home' || arg.key === 'End') && modelValue.value.length === 0) {
      const value = computedValue3.value;
      if (value.length) {
        arg.preventDefault();
        id2.value = arg.key === 'Home' ? value[0].id : value[value.length - 1].id;
        fn3();
      }
      return;
    }
    if (arg.key === 'Enter') {
      const value = computedValue3.value.find(item => item.id === id2.value);
      if (value) {
        arg.preventDefault();
        fn5(value);
      }
      return;
    }
    if (arg.key === 'Escape') {
      if (arg.preventDefault(), arg.stopPropagation(), props.clearOnEscape && modelValue.value.length > 0) {
        modelValue.value = '';
        return;
      }
      emit('escape');
    }
  }
}
function handleClick() {
  modelValue.value = '';
  inputRef.value?.focus();
}
function fn6(arg) {
  return arg ? Array.isArray(arg) ? arg : [arg] : [];
}
defineExpose({
  focusInput: () => inputRef.value?.focus(),
  highlightFirst,
  reset: () => {
    modelValue.value = '';
    highlightFirst();
  }
});
</script>

<template>
  <div class="wb-cmd" :style="{ maxHeight: maxHeight }" data-slot="command" v-bind="$attrs">
    <WbInputGroup size="lg" class="wb-cmd__search" data-slot="command-input-wrap">
      <WbInput
        ref_key="inputRef"
        ref="inputRef"
        v-model="modelValue"
        type="text"
        role="combobox"
        class="wb-cmd__input"
        :placeholder="placeholder"
        :aria-label="searchAriaLabel"
        aria-expanded="true"
        aria-autocomplete="list"
        :aria-controls="ariaControls"
        :aria-activedescendant="ariaActivedescendant"
        :data-testid="inputTestId"
        data-slot="command-input"
        @keydown="handleKeydown"
      />
      <template #prefix>
        <SearchIcon class="wb-cmd__search-icon" :size="16" :stroke-width="1.75" aria-hidden="true" />
      </template>
      <template #suffix>
        <button
          v-if="modelValue.length > 0"
          type="button"
          class="wb-cmd__clear"
          :aria-label="clearLabel"
          data-slot="command-clear"
          @click="handleClick"
        >
          <XIcon :size="14" :stroke-width="2" aria-hidden="true" />
        </button>
        <slot name="search-addon" />
      </template>
    </WbInputGroup>
    <div class="wb-cmd__panel" data-slot="command-panel">
      <slot name="before-list" />
      <div
        :id="ariaControls"
        role="listbox"
        class="wb-cmd__list"
        :data-testid="listTestId"
        data-slot="command-list"
      >
        <slot name="before-groups" />
        <template v-if="computedValue2.length">
          <div
            v-for="(item, index) in computedValue2"
            :key="item.id"
            role="group"
            :aria-labelledby="item.label ? `wb-cmd-grp-${id}-${item.id}` : undefined"
            class="wb-cmd__group"
            data-slot="command-group"
          >
            <div v-if="index > 0" class="wb-cmd__sep" role="separator" data-slot="command-separator" />
            <div
              v-if="item.label"
              :id="`wb-cmd-grp-${id}-${item.id}`"
              class="wb-cmd__group-label"
              data-slot="command-group-label"
            >{{ item.label }}</div>
            <button
              v-for="item2 in item.items"
              :id="fn(item2.id)"
              :key="item2.id"
              :ref="arg => fn2(item2.id, arg)"
              type="button"
              role="option"
              tabindex="-1"
              class="wb-cmd__item"
              :class="{ 'is-highlighted': id2 === item2.id, 'is-disabled': item2.disabled }"
              :disabled="item2.disabled"
              :aria-selected="id2 === item2.id ? 'true' : 'false'"
              :aria-disabled="item2.disabled ? 'true' : undefined"
              :data-highlighted="id2 === item2.id ? 'true' : undefined"
              :data-value="item2.id"
              :data-testid="item2.testId"
              data-slot="command-item"
              @mouseenter="$event => !item2.disabled &amp;&amp; (id2 = item2.id)"
              @click="fn5(item2)"
            >
              <slot name="item" :item="item2" :highlighted="id2 === item2.id">
                <component
                  v-if="item2.icon"
                  :is="item2.icon"
                  class="wb-cmd__item-icon"
                  :size="15"
                  :stroke-width="1.75"
                  aria-hidden="true"
                />
                <span class="wb-cmd__item-body">
                  <span class="wb-cmd__item-label">{{ item2.label }}</span>
                  <span v-if="item2.description" class="wb-cmd__item-desc">{{ item2.description }}</span>
                </span>
                <span class="wb-cmd__item-meta">
                  <WbBadge v-if="item2.badge" :variant="item2.badgeVariant ?? 'secondary'" size="sm">{{ item2.badge }}</WbBadge>
                  <WbKbdGroup v-if="fn6(item2.shortcut).length">
                    <WbKbd v-for="(item3, index2) in fn6(item2.shortcut)" :key="index2">{{ item3 }}</WbKbd>
                  </WbKbdGroup>
                </span>
              </slot>
            </button>
          </div>
        </template>
        <div v-else class="wb-cmd__empty" data-slot="command-empty">
          <slot name="empty">{{ emptyText }}</slot>
        </div>
      </div>
    </div>
    <footer v-if="slots.footer || hints.length" class="wb-cmd__footer" data-slot="command-footer">
      <slot name="footer">
        <div class="wb-cmd__hints">
          <span v-for="(hint, index) in hints" :key="index" class="wb-cmd__hint">
            <WbKbdGroup>
              <WbKbd v-for="(keyValue, index2) in hint.keys" :key="index2">{{ keyValue }}</WbKbd>
            </WbKbdGroup>
            <span>{{ hint.label }}</span>
          </span>
        </div>
      </slot>
    </footer>
  </div>
</template>

<style>
.wb-cmd {
  background: linear-gradient(var(--wb-bg-subtle),var(--wb-bg-subtle)),var(--wb-bg-popover);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-xl,16px);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
  padding: 4px;
  width: 100%;
}

.wb-cmd__search {
  flex-shrink: 0;
  margin: 4px 4px 6px;
  width: calc(100% - 8px);
}

.wb-cmd__search-icon {
  color: var(--wb-fg-3);
  flex-shrink: 0;
}

.wb-cmd__clear {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-flex;
  height: 24px;
  justify-content: center;
  outline: none;
  padding: 0;
  width: 24px;
}

.wb-cmd__clear:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-cmd__clear:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-cmd__panel {
  background: var(--wb-bg-surface);
  background-clip: padding-box;
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg,12px);
  box-shadow: var(--wb-shadow-xs);
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  position: relative;
}

.wb-cmd__panel:before {
  border-radius: calc(var(--wb-radius-lg, 12px) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-cmd__list {
  flex: 1 1 auto;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 6px;
}

.wb-cmd__sep {
  background: var(--wb-border);
  height: 1px;
  margin: 6px 8px;
}

.wb-cmd__group-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  font-weight: 500;
  padding: 6px 8px 4px;
}

.wb-cmd__item {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  box-sizing: border-box;
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font-family: inherit;
  font-size: var(--wb-text-sm,13px);
  gap: 8px;
  min-height: 32px;
  outline: none;
  padding: 6px 8px;
  text-align: left;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: 100%;
}

.wb-cmd__item.is-highlighted {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-cmd__item:active:not(.is-disabled) {
  background: var(--wb-bg-active);
}

.wb-cmd__item.is-disabled {
  cursor: not-allowed;
  opacity: var(--wb-disabled-opacity,.56);
}

.wb-cmd__item-icon {
  color: var(--wb-fg-3);
  flex-shrink: 0;
}

.wb-cmd__item.is-highlighted .wb-cmd__item-icon {
  color: var(--wb-fg-1);
}

.wb-cmd__item-body {
  align-items: baseline;
  display: flex;
  flex: 1;
  gap: 8px;
  min-width: 0;
}

.wb-cmd__item-label {
  font-weight: 500;
}

.wb-cmd__item-desc,
.wb-cmd__item-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-cmd__item-desc {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
}

.wb-cmd__item-meta {
  align-items: center;
  display: inline-flex;
  flex-shrink: 0;
  gap: 6px;
  margin-left: auto;
}

.wb-cmd__empty {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm,13px);
  padding: 24px 12px;
  text-align: center;
}

.wb-cmd__footer {
  color: var(--wb-fg-3);
  flex-shrink: 0;
  font-size: var(--wb-text-xs,12px);
  padding: 8px 12px 6px;
}

.wb-cmd__hints {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}

.wb-cmd__hint {
  align-items: center;
  display: inline-flex;
  gap: 6px;
}

html.lite .wb-cmd__item {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-cmd__item {
    transition: none !important;
  }
}
</style>
