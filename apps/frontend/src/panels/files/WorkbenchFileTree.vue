<script setup lang="ts">
import { ChevronRightIcon, FileTextIcon, FolderIcon, FolderOpenIcon, FolderRootIcon } from "lucide-vue-next";
import { computed, nextTick, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbButton from "@/shared/WbButton.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbEmpty from "@/shared/WbEmpty.vue";

const props = defineProps({
  tree: {},
  activeKey: {}
});
const emit = defineEmits(['open-file', 'context-menu']);
const {
  t
} = useI18n();
const list = ref(null);
const state = ref(null);
const computedValue = computed(() => {
  const list2 = [],
    fn6 = (arg, depth, parent) => {
      for (const node of arg) {
        list2.push({
          kind: 'node',
          id: node.key,
          node,
          depth,
          parent,
          title: node.path || node.name
        });
        if (node.expanded) {
          if (node.error) {
            list2.push({
              kind: 'error',
              id: `${node.key}#error`,
              node,
              depth: depth + 1
            });
          } else {
            if (node.children && node.children.length === 0) {
              list2.push({
                kind: 'empty',
                id: `${node.key}#empty`,
                node,
                depth: depth + 1
              });
            }
          }
          if (node.children) {
            fn6(node.children, depth + 1, node);
          }
          if (node.truncated) {
            list2.push({
              kind: 'truncated',
              id: `${node.key}#more`,
              node,
              depth: depth + 1
            });
          }
        }
      }
    };
  return fn6(props.tree.state.nodes, 0, null), list2;
});
const computedValue2 = computed(() => computedValue.value.filter(item => item.kind === 'node'));
watch([computedValue2, () => props.activeKey], ([arg, arg2]) => {
  state.value && arg.some(item => item.node.key === state.value) || (state.value = arg.find(item => item.node.key === arg2)?.node.key ?? arg[0]?.node.key ?? null);
}, {
  immediate: true
});
function fn(arg) {
  return arg.type === 'root' ? FolderRootIcon : arg.type === 'dir' ? arg.expanded ? FolderOpenIcon : FolderIcon : FileTextIcon;
}
function fn2(arg) {
  state.value = arg.key;
  if (arg.type === 'file') {
    emit('open-file', arg);
  } else {
    props.tree.toggle(arg);
  }
}
function fn3(arg) {
  arg.children = null;
  props.tree.expand(arg);
}
async function focusRow(value) {
  if (!value) return;
  state.value = value;
  await nextTick();
  const index = computedValue2.value.findIndex(item => item.node.key === value);
  list.value?.querySelectorAll('[role="treeitem"]')?.[index]?.focus();
}
function fn4(arg, arg2) {
  if (arg.isComposing || arg.ctrlKey || arg.metaKey || arg.altKey) return;
  const value = computedValue2.value,
    index = value.findIndex(item => item.node.key === arg2.node.key),
    node = arg2.node,
    fn6 = () => {
      arg.preventDefault();
      arg.stopPropagation();
    };
  if (arg.key === 'ContextMenu' || arg.shiftKey && arg.key === 'F10') {
    fn6();
    fn5(arg, node);
    return;
  }
  if (!arg.shiftKey) switch (arg.key) {
    case 'ArrowDown':
      fn6();
      focusRow(value[Math.min(index + 1, value.length - 1)]?.node.key);
      break;
    case 'ArrowUp':
      fn6();
      focusRow(value[Math.max(index - 1, 0)]?.node.key);
      break;
    case 'Home':
      fn6();
      focusRow(value[0]?.node.key);
      break;
    case 'End':
      fn6();
      focusRow(value[value.length - 1]?.node.key);
      break;
    case 'ArrowRight':
      if (node.type === 'file') return;
      fn6();
      if (node.expanded) {
        focusRow(node.children?.[0]?.key);
      } else {
        props.tree.expand(node);
      }
      break;
    case 'ArrowLeft':
      fn6();
      if (node.type !== 'file' && node.expanded) {
        props.tree.collapse(node);
      } else {
        focusRow(arg2.parent?.key);
      }
      break;
    case 'Enter':
    case ' ':
      fn6();
      fn2(node);
      break;
  }
}
function fn5(arg, node) {
  arg.preventDefault();
  const currentTarget = arg.currentTarget ?? null,
    value = arg;
  let value2 = typeof value.clientX == 'number' ? value.clientX : 0,
    bottom = typeof value.clientY == 'number' ? value.clientY : 0;
  if (!value2 && !bottom && currentTarget?.getBoundingClientRect) {
    const boundingClientRect = currentTarget.getBoundingClientRect();
    value2 = boundingClientRect.left + 24;
    bottom = boundingClientRect.bottom;
  }
  emit('context-menu', {
    node,
    x: value2,
    y: bottom,
    anchor: currentTarget
  });
}
defineExpose({
  focusRow
});
</script>

<template>
  <div class="wb-tree">
    <div
      v-if="tree.state.loading"
      class="wb-tree-skeleton"
      role="status"
      :aria-label="t('workbenchFiles.loadingFiles')"
    >
      <WbSkeleton v-for="item in 7" :key="item" :width="`${42 + item * 23 % 46}%`" height="14px" />
    </div>
    <slot v-else-if="tree.state.error" name="error" :problem="tree.state.error" />
    <ul
      v-else-if="computedValue.length"
      ref_key="list"
      ref="list"
      class="wb-tree-list"
      role="tree"
      :aria-label="t('workbenchFiles.files')"
    >
      <template v-for="item in computedValue" :key="item.id">
        <li
          v-if="item.kind === 'node'"
          class="wb-tree-row"
          :class="{ active: item.node.key === activeKey, 'has-guides': item.depth > 0 }"
          role="treeitem"
          :data-key="item.node.key"
          :aria-level="item.depth + 1"
          :aria-expanded="item.node.type === 'file' ? undefined : String(item.node.expanded)"
          :aria-selected="item.node.key === activeKey ? 'true' : 'false'"
          :aria-busy="item.node.loading ? 'true' : undefined"
          :tabindex="item.node.key === state ? 0 : -1"
          :title="item.title"
          :style="{ '--depth': item.depth }"
          @click="fn2(item.node)"
          @keydown="fn4($event, item)"
          @focus="state = item.node.key"
          @contextmenu="fn5($event, item.node)"
        >
          <span v-if="item.depth > 0" class="wb-tree-guides" aria-hidden="true">
            <span
              v-for="item2 in item.depth"
              :key="item2"
              class="wb-tree-guide"
              :style="{ left: `${12 + (item2 - 1) * 14}px` }"
            />
          </span>
          <ChevronRightIcon
            v-if="item.node.type !== 'file'"
            class="wb-tree-chevron"
            :class="{ open: item.node.expanded }"
            :size="14"
            :stroke-width="1.75"
            aria-hidden="true"
          />
          <span v-else class="wb-tree-chevron" aria-hidden="true" />
          <component :is="fn(item.node)" class="wb-tree-icon" :size="15" :stroke-width="1.75" aria-hidden="true" />
          <span class="wb-tree-name">{{ item.node.name }}</span>
          <WbBadge
            v-if="item.node.type === 'root' &amp;&amp; item.node.readOnly"
            variant="outline"
            class="wb-tree-badge"
          >{{ t('workbenchFiles.viewOnly') }}</WbBadge>
          <WbSpinner v-if="item.node.loading" size="xs" class="wb-tree-spin" />
        </li>
        <li
          v-else-if="item.kind === 'error'"
          class="wb-tree-note error"
          role="none"
          :style="{ '--depth': item.depth }"
        >
          <span class="wb-dot" aria-hidden="true" />
          <span role="alert">{{ t('workbenchFiles.problem.listFailed.title') }}</span>
          <WbButton variant="link" size="xs" class="wb-tree-link" @click.stop="fn3(item.node)">{{ t('workbenchFiles.retry') }}</WbButton>
        </li>
        <li
          v-else-if="item.kind === 'empty'"
          class="wb-tree-note"
          role="none"
          :style="{ '--depth': item.depth }"
        >{{ t('workbenchFiles.empty') }}</li>
        <li v-else class="wb-tree-note" role="none" :style="{ '--depth': item.depth }">{{ t('workbenchFiles.truncated') }}</li>
      </template>
    </ul>
    <WbEmpty v-else variant="compact" :title="t('workbenchFiles.empty')" class="wb-tree-empty" />
  </div>
</template>

<style scoped>
.wb-tree {
  min-width: 0;
}

.wb-tree-list {
  list-style: none;
  margin: 0;
  padding: 4px 0;
}

.wb-tree-row {
  align-items: center;
  animation: wb-tree-in var(--wb-dur-fast) var(--wb-ease-out);
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  gap: 5px;
  min-height: 28px;
  outline: none;
  padding: 2px 8px 2px calc(6px + var(--depth, 0)*14px);
  position: relative;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-tree-row:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-tree-row.active {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.wb-tree-row:focus-visible {
  box-shadow: var(--wb-ring-inset);
}

.wb-tree-guides {
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-tree-guide {
  background: var(--wb-border);
  bottom: 0;
  position: absolute;
  top: 0;
  width: 1px;
}

.wb-tree-chevron {
  color: var(--wb-fg-3);
  flex: none;
  height: 14px;
  transition: transform var(--wb-dur-fast) var(--wb-ease-out);
  width: 14px;
}

.wb-tree-chevron.open {
  transform: rotate(90deg);
}

.wb-tree-icon {
  color: var(--wb-fg-2);
  flex: none;
}

.wb-tree-name {
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  line-height: 1.4;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-tree-badge,
.wb-tree-spin {
  flex: none;
  margin-left: auto;
}

.wb-tree-note {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  font-size: var(--wb-text-xs);
  gap: 6px;
  min-height: 26px;
  padding: 0 8px 0 calc(26px + var(--depth, 0)*14px);
}

.wb-tree-note.error {
  color: var(--wb-danger-fg);
}

.wb-dot {
  background: currentColor;
  border-radius: var(--wb-radius-pill);
  flex: none;
  height: 6px;
  width: 6px;
}

.wb-tree-link {
  font-size: var(--wb-text-xs);
  height: auto;
  padding: 0 2px;
}

.wb-tree-empty {
  padding: 12px;
}

.wb-tree-skeleton {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
}

@keyframes wb-tree-in {
  0% {
    opacity: 0;
    transform: translateY(-2px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

:global(html.lite) {
  animation: none !important;
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-tree-chevron,
  .wb-tree-row {
    animation: none !important;
    transition: none !important;
  }
}
</style>
