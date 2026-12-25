<script lang="ts">
import { BotIcon, DatabaseIcon, FileTextIcon, FolderIcon } from "lucide-vue-next";
import { computed, nextTick, ref, unref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbSpinner from "@/shared/WbSpinner.vue";
import { commandText } from "@/workbench/lib/commandText.js";
import { filterCommands } from "@/workbench/lib/slashCommands.js";
</script>

<script setup lang="ts">
const {
  t,
  te
} = useI18n();
const listboxId = `wb-completion-list-${useId()}`;
const props = defineProps({
  open: {
    type: Boolean
  },
  mode: {
    default: 'slash'
  },
  commands: {
    default: () => []
  },
  mentions: {
    default: () => []
  },
  query: {},
  loading: {
    type: Boolean,
    default: false
  },
  statusText: {
    default: ''
  }
});
const emit = defineEmits(['select', 'selectMention', 'close']);
const list = ['local', 'builtin', 'skill', 'plugin'];
function fn(arg, arg2 = 52) {
  if (arg.length <= arg2) return arg;
  const value = arg.includes('\\') && !arg.includes('/') ? '\\' : '/',
    value2 = arg.split(/[\\/]/);
  if (value2.length >= 3) {
    const value5 = value2[0],
      value6 = value2[value2.length - 1],
      value7 = `${value5}${value}\u2026${value}${value6}`;
    if (value7.length <= arg2) return value7;
  }
  const value3 = Math.max(8, Math.floor((arg2 - 1) * 0.42)),
    value4 = Math.max(10, arg2 - 1 - value3);
  return `${arg.slice(0, value3)}\u2026${arg.slice(-value4)}`;
}
const computedValue = computed(() => {
  if (props.mode !== 'slash') return [];
  const value = filterCommands(props.commands, props.query, fn5);
  // While something is typed the best match comes first; without a query the list is grouped.
  return props.query.trim() ? value : list.flatMap(item => value.filter(item2 => item2.source === item));
});
const computedValue2 = computed(() => {
  let count = 0;
  if (props.query.trim()) return computedValue.value.length ? [{
    source: 'matches',
    label: '',
    items: computedValue.value.map((cmd, index2) => ({
      cmd,
      index: index2,
      optionId: `${listboxId}-opt-${index2}`
    }))
  }] : [];
  return list.map(source => ({
    source,
    label: fn4(source),
    items: computedValue.value.filter(item => item.source === source).map(cmd => {
      const index2 = count++;
      return {
        cmd,
        index: index2,
        optionId: `${listboxId}-opt-${index2}`
      };
    })
  })).filter(item => item.items.length > 0);
});
const computedValue3 = computed(() => props.mode !== 'mention' ? [] : props.mentions.map(item => typeof item == 'string' ? {
  path: item,
  type: 'file'
} : item).map((item, index2) => ({
  ...item,
  display: fn(item.path),
  index: index2,
  optionId: `${listboxId}-opt-${index2}`
})));
const mentionGroups = computed(() => [{
  id: 'files',
  label: t('workbenchComposer.completionGroupFiles'),
  items: computedValue3.value.filter(item => item.type !== 'agent' && item.type !== 'resource')
}, {
  id: 'resources',
  label: t('workbenchMcp.resources'),
  items: computedValue3.value.filter(item => item.type === 'resource')
}, {
  id: 'agents',
  label: t('slash.groupAgents'),
  items: computedValue3.value.filter(item => item.type === 'agent')
}].filter(item => item.items.length));
const computedValue4 = computed(() => props.mode === 'mention' ? computedValue3.value.length : computedValue.value.length);
const computedValue5 = computed(() => props.open && (computedValue4.value > 0 || props.mode === 'mention' && props.loading));
const index = ref(0);
const map2 = new Map();
function fn2(arg, arg2) {
  if (arg2) {
    map2.set(arg, arg2);
  } else {
    map2.delete(arg);
  }
}
function fn3() {
  nextTick(() => {
    const value = map2.get(index.value);
    if (value && typeof value.scrollIntoView == 'function') {
      value.scrollIntoView({
        block: 'nearest'
      });
    }
  });
}
watch(() => [props.open, props.mode, props.query], () => {
  if (props.open) {
    index.value = 0;
    fn3();
  }
});
watch(computedValue4, arg => {
  if (arg === 0 || index.value >= arg) {
    index.value = 0;
  }
});
const activeOptionId = computed(() => {
  if (!(!computedValue5.value || computedValue4.value === 0)) return `${listboxId}-opt-${index.value}`;
});
const computedValue6 = computed(() => props.statusText ? props.statusText : props.loading ? t('workbenchComposer.completionSearching') : '');
function fn4(arg) {
  return t(arg === 'local' ? 'workbenchW3.slash.local' : arg === 'skill' ? 'slash.groupSkills' : arg === 'plugin' ? 'slash.groupPlugins' : 'slash.groupBuiltin');
}
function fn5(arg) {
  return commandText(arg, t, te);
}
function move(arg) {
  const value = computedValue4.value;
  if (value) {
    index.value = (index.value + arg + value) % value;
    fn3();
  }
}
function confirm() {
  if (props.mode === 'mention') {
    const value2 = computedValue3.value[index.value];
    return value2 ? (emit('selectMention', value2.path, value2.type), true) : false;
  }
  const value = computedValue.value[index.value];
  return value ? (emit('select', value), true) : false;
}
// In a low window the list ends where the page is cut off, or its first entries could not be reached.
const popupRef = ref(null);
const room = ref(280);
watch(computedValue5, async shown => {
  if (!shown) return;
  room.value = 280;
  await nextTick();
  const popup = popupRef.value;
  if (!popup) return;
  let top = 0;
  for (let up = popup.parentElement; up; up = up.parentElement) {
    if (getComputedStyle(up).overflowY !== 'visible') top = Math.max(top, up.getBoundingClientRect().top);
  }
  room.value = Math.max(96, Math.min(280, Math.floor(popup.getBoundingClientRect().bottom - top - 12)));
}, { immediate: true });
function fn6(arg) {
  emit('select', arg);
}
function fn7(arg) {
  emit('selectMention', arg.path, arg.type);
}
defineExpose({
  move,
  confirm,
  count: () => props.open ? computedValue4.value : 0,
  activeOptionId,
  listboxId
});
</script>

<template>
  <div
    v-if="computedValue5"
    :id="listboxId"
    ref="popupRef"
    class="wb-slash-menu wb-completion-popup"
    role="listbox"
    :aria-label="mode === 'mention' ? t('workbenchComposer.mentions') : t('slash.menuAriaLabel')"
    :data-testid="mode === 'mention' ? 'workbench-mention-menu' : 'workbench-slash-menu'"
    data-wb-overlay="true"
  >
    <div
      v-if="computedValue6 || loading"
      class="wb-completion-status"
      role="status"
      aria-live="polite"
      data-testid="workbench-completion-status"
    >
      <WbSpinner v-if="loading" :size="12" />
      <span>{{ computedValue6 }}</span>
    </div>
    <div class="wb-completion-scroll" :style="{ maxHeight: `${room}px` }">
      <template v-if="mode === 'mention'">
        <div
          v-for="group in mentionGroups"
          :key="group.id"
          class="wb-slash-group"
          role="group"
          :aria-label="group.label"
        >
          <div class="wb-slash-group-label" aria-hidden="true">{{ group.label }}</div>
          <button
            v-for="item in group.items"
            :id="item.optionId"
            :key="item.path"
            :ref="arg => fn2(item.index, arg)"
            type="button"
            class="wb-slash-item wb-completion-mention"
            :class="{ focused: item.index === index }"
            role="option"
            :aria-selected="item.index === index ? 'true' : 'false'"
            :aria-label="`@${item.path}`"
            :data-mention-path="item.path"
            :data-mention-type="item.type"
            @mousedown.prevent
            @mouseenter="index = item.index"
            @click="fn7(item)"
          >
            <component
              :is="item.type === 'dir' ? FolderIcon : item.type === 'agent' ? BotIcon : item.type === 'resource' ? DatabaseIcon : FileTextIcon"
              :size="14"
              :stroke-width="1.75"
              class="wb-completion-icon"
              aria-hidden="true"
            />
            <span class="wb-completion-path"><span class="wb-slash-item-slash">@</span>{{ item.display }}{{ item.type === 'dir' ? '/' : '' }}</span>
            <span v-if="item.note" class="wb-slash-item-desc">{{ item.note }}</span>
          </button>
        </div>
      </template>
      <template v-else>
        <div
          v-for="item in computedValue2"
          :key="item.source"
          class="wb-slash-group"
          role="group"
          :aria-label="item.label || t('slash.menuAriaLabel')"
        >
          <div v-if="item.label" class="wb-slash-group-label" aria-hidden="true">{{ item.label }}</div>
          <button
            v-for="item2 in item.items"
            :id="item2.optionId"
            :key="item2.cmd.name"
            :ref="arg => fn2(item2.index, arg)"
            type="button"
            class="wb-slash-item"
            :class="{ focused: item2.index === index }"
            role="option"
            :aria-selected="item2.index === index ? 'true' : 'false'"
            :data-slash-command="item2.cmd.name"
            @mousedown.prevent
            @mouseenter="index = item2.index"
            @click="fn6(item2.cmd)"
          >
            <span class="wb-slash-item-name"><span class="wb-slash-item-slash">/</span>{{ item2.cmd.name }}</span>
            <span v-if="item2.cmd.argumentHint" class="wb-slash-item-hint">{{ item2.cmd.argumentHint }}</span>
            <span v-if="fn5(item2.cmd)" class="wb-slash-item-desc">{{ fn5(item2.cmd) }}</span>
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<style>
.wb-slash-menu.wb-completion-popup {
  animation: wb-completion-in var(--wb-dur-fast) var(--wb-ease-out) both;
  background: var(--wb-bg-popover);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-lg);
  bottom: calc(100% + 10px);
  box-shadow: var(--wb-shadow-md);
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-family: var(--wb-font-message,var(--font-body,system-ui,sans-serif));
  left: 0;
  max-width: min(560px,100%);
  min-width: min(320px,100%);
  position: absolute;
  transform-origin: bottom left;
  z-index: var(--wb-z-menu);
}

.wb-slash-menu.wb-completion-popup:before {
  border-radius: calc(var(--wb-radius-lg) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

:root[data-theme=dark] .wb-slash-menu.wb-completion-popup,
[data-theme=dark] .wb-slash-menu.wb-completion-popup {
  background-clip: border-box;
}

.wb-completion-status {
  align-items: center;
  border-bottom: 1px solid var(--wb-border);
  color: var(--wb-fg-3);
  display: flex;
  font-size: var(--wb-text-xs);
  gap: 6px;
  line-height: 1.3;
  padding: 6px 10px;
}

.wb-completion-scroll {
  display: grid;
  gap: 2px;
  max-height: 280px;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 4px;
}

.wb-slash-group {
  display: grid;
  gap: 1px;
}

.wb-slash-group+.wb-slash-group {
  border-top: 1px solid var(--wb-border);
  margin-top: 4px;
  padding-top: 4px;
}

.wb-slash-group-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-weight: 500;
  line-height: 1.3;
  padding: 4px 8px 3px;
}

.wb-slash-item {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font-family: inherit;
  font-size: var(--wb-text-sm);
  gap: 8px;
  line-height: 1.35;
  min-height: var(--wb-h-sm);
  min-width: 0;
  outline: none;
  padding: 5px 8px;
  text-align: left;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: 100%;
}

.wb-completion-icon {
  color: var(--wb-fg-3);
  flex-shrink: 0;
}

.wb-completion-path {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-completion-path,
.wb-slash-item-name {
  color: var(--wb-fg-0);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
}

.wb-slash-item-name {
  flex-shrink: 0;
  font-weight: 500;
}

.wb-slash-item-desc,
.wb-slash-item-slash {
  color: var(--wb-fg-3);
}

.wb-slash-item-hint {
  color: var(--wb-fg-3);
  flex-shrink: 1;
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  max-width: 34%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-completion-mention[data-mention-type=resource] .wb-completion-path {
  flex: 0 1 auto;
  max-width: 72%;
}

.wb-slash-item-desc {
  flex: 1;
  font-size: var(--wb-text-xs);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@keyframes wb-completion-in {
  0% {
    opacity: 0;
    transform: translateY(4px) scale(.98);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

html.lite .wb-slash-item,
html.lite .wb-slash-menu.wb-completion-popup {
  animation: none !important;
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-slash-item,
  .wb-slash-menu.wb-completion-popup {
    animation: none !important;
    transition: none !important;
  }
}
</style>
