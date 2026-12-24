<script setup lang="ts">
import { LockIcon } from "lucide-vue-next";
import { computed, nextTick, onMounted, ref, watch } from "vue";
import FlowLinks from "@/ui/flow-links/FlowLinks.vue";

const props = defineProps({
  rootNode: {},
  branches: {},
  summaryNodes: {
    default: () => []
  },
  selectedId: {
    default: null
  }
});
const emit = defineEmits(['select']);
const hasSummary = computed(() => (props.summaryNodes?.length ?? 0) > 0);
const rootRef = ref(null);
const branchRowRef = ref(null);
const treeScrollRef = ref(null);
const id = ref(props.rootNode.id);
const set = ref(new Set());
function fn(arg) {
  return arg.tone ? arg.tone : arg.phase ? arg.phase : arg.status === 'completed' ? 'done' : arg.status === 'in_progress' ? 'brand' : 'muted';
}
const links = computed(() => {
  const list = [];
  for (const branch of props.branches) {
    const tone = fn(branch);
    if (list.push({
      from: props.rootNode.id,
      to: branch.id,
      tone,
      faint: branch.status === 'not_started',
      active: props.selectedId === branch.id
    }), branch.children?.length && !set.value.has(branch.id)) for (const item of branch.children) {
      const tone2 = fn(item);
      list.push({
        from: branch.id,
        to: item.id,
        tone: tone2,
        faint: item.status === 'not_started',
        active: props.selectedId === item.id
      });
    }
  }
  for (const summaryNode of props.summaryNodes ?? []) {
    if (!summaryNode.summaryLinks?.length) continue;
    const tone = fn(summaryNode),
      from = summaryNode.summaryLinks[0],
      from2 = summaryNode.summaryLinks[summaryNode.summaryLinks.length - 1];
    list.push({
      from,
      to: summaryNode.id,
      tone,
      dashed: true,
      faint: summaryNode.status === 'not_started'
    });
    if (from !== from2) {
      list.push({
        from: from2,
        to: summaryNode.id,
        tone,
        dashed: true,
        faint: summaryNode.status === 'not_started'
      });
    }
  }
  return list;
});
onMounted(async () => {
  await nextTick();
  const value = treeScrollRef.value;
  if (!value) return;
  const {
    scrollWidth,
    clientWidth
  } = value;
  if (scrollWidth > clientWidth) {
    value.scrollLeft = Math.max(0, (scrollWidth - clientWidth) / 2);
  }
});
watch(() => props.branches.length, async () => {
  await nextTick();
  const value = treeScrollRef.value;
  if (!value) return;
  const {
    scrollWidth,
    clientWidth
  } = value;
  if (scrollWidth > clientWidth) {
    value.scrollLeft = Math.max(0, (scrollWidth - clientWidth) / 2);
  }
});
function fn2(arg) {
  emit('select', arg);
}
function fn3(arg) {
  if (set.value.has(arg)) {
    set.value.delete(arg);
  } else {
    set.value.add(arg);
  }
  set.value = new Set(set.value);
}
const computedValue = computed(() => {
  const list = [props.rootNode.id];
  return props.branches.forEach(branch => {
    list.push(branch.id);
    if (!set.value.has(branch.id)) {
      branch.children?.forEach(arg => list.push(arg.id));
    }
  }), props.summaryNodes?.forEach(arg => list.push(arg.id)), list;
});
function fn4() {
  nextTick(() => {
    rootRef.value?.querySelector('[role="treeitem"][tabindex="0"]')?.focus();
  });
}
function handleKeydown(arg) {
  const value = computedValue.value,
    value2 = id.value !== null ? value.indexOf(id.value) : -1;
  if (arg.key === 'ArrowRight' || arg.key === 'ArrowDown') {
    arg.preventDefault();
    const value3 = value[value2 + 1];
    if (value3 !== undefined) {
      id.value = value3;
      fn4();
    }
  } else if (arg.key === 'ArrowLeft' || arg.key === 'ArrowUp') {
    arg.preventDefault();
    const value3 = value[value2 - 1];
    if (value3 !== undefined) {
      id.value = value3;
      fn4();
    }
  } else if (arg.key === 'Enter' || arg.key === ' ') {
    arg.preventDefault();
    const value3 = [props.rootNode, ...props.branches, ...(props.summaryNodes ?? []), ...props.branches.flatMap(branch => branch.children ?? [])].find(item => item.id === id.value);
    if (value3) {
      fn2(value3);
    }
  }
}
</script>

<template>
  <div
    ref_key="rootRef"
    ref="rootRef"
    class="structure-tree"
    :class="{ 'has-summary': hasSummary }"
    role="tree"
    :aria-label="rootNode.label"
    @keydown="handleKeydown"
  >
    <FlowLinks :links="links" direction="vertical" :animate="true" :arrow="true" :curvature="0.48" :gap="4" />
    <div class="tree-row tree-root-row">
      <div
        class="tree-node tree-root"
        :class="[`node-${rootNode.status || 'not_started'}`, { 'node-selected': selectedId === rootNode.id }, rootNode.phase ? `node-phase-${rootNode.phase}` : '']"
        :data-flow-id="rootNode.id"
        role="treeitem"
        :aria-label="rootNode.label"
        :tabindex="id === rootNode.id ? 0 : -1"
        @click="fn2(rootNode)"
        @focus="id = rootNode.id"
      >
        <span v-if="rootNode.status === 'in_progress'" class="node-dot" aria-hidden="true" />
        <span v-if="rootNode.status === 'completed'" class="node-check" aria-hidden="true">
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
        <LockIcon v-if="rootNode.status === 'locked'" :size="11" class="node-lock" aria-hidden="true" />
        <slot name="root" :node="rootNode">
          <span class="node-label">{{ rootNode.label }}</span>
        </slot>
      </div>
    </div>
    <div v-if="branches.length" class="tree-scroll-container" ref_key="treeScrollRef" ref="treeScrollRef">
      <div class="tree-row tree-branch-row" ref_key="branchRowRef" ref="branchRowRef">
        <div v-for="node in branches" :key="node.id" class="tree-branch-cell">
          <div
            class="tree-node tree-branch"
            :class="[`node-${node.status || 'not_started'}`, { 'node-selected': selectedId === node.id, 'node-collapsed': set.has(node.id) }, node.phase ? `node-phase-${node.phase}` : '']"
            :data-flow-id="node.id"
            role="treeitem"
            :aria-expanded="node.children?.length ? !set.has(node.id) : undefined"
            :aria-label="node.label"
            :tabindex="id === node.id ? 0 : -1"
            @click="fn2(node)"
            @focus="id = node.id"
          >
            <span v-if="node.status === 'in_progress'" class="node-dot" aria-hidden="true" />
            <span v-if="node.status === 'completed'" class="node-check" aria-hidden="true">
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="3"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            <LockIcon v-if="node.status === 'locked'" :size="10" class="node-lock" aria-hidden="true" />
            <slot name="branch" :node="node">
              <span class="node-label">{{ node.label }}</span>
            </slot>
            <button
              v-if="node.children?.length"
              class="collapse-btn"
              :title="set.has(node.id) ? '展开' : '折叠'"
              @click.stop="fn3(node.id)"
            >
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.5"
                stroke-linecap="round"
              >
                <polyline v-if="set.has(node.id)" points="6 9 12 15 18 9" />
                <polyline v-else points="18 15 12 9 6 15" />
              </svg>
            </button>
          </div>
          <Transition name="leaf-expand">
            <div v-if="node.children?.length &amp;&amp; !set.has(node.id)" class="tree-leaf-row">
              <div
                v-for="node2 in node.children"
                :key="node2.id"
                class="tree-node tree-leaf"
                :class="[`node-${node2.status || 'not_started'}`, { 'node-selected': selectedId === node2.id }, node2.phase ? `node-phase-${node2.phase}` : '']"
                :data-flow-id="node2.id"
                role="treeitem"
                :aria-label="node2.label"
                :tabindex="id === node2.id ? 0 : -1"
                @click="fn2(node2)"
                @focus="id = node2.id"
              >
                <span v-if="node2.status === 'in_progress'" class="node-dot" aria-hidden="true" />
                <span v-if="node2.status === 'completed'" class="node-check" aria-hidden="true">
                  <svg
                    width="10"
                    height="10"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="3"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
                <LockIcon v-if="node2.status === 'locked'" :size="10" class="node-lock" aria-hidden="true" />
                <slot name="leaf" :node="node2">
                  <span class="node-label">{{ node2.label }}</span>
                </slot>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </div>
    <div v-if="hasSummary &amp;&amp; summaryNodes.length" class="tree-row tree-summary-row">
      <div
        v-for="node in summaryNodes"
        :key="node.id"
        class="tree-node tree-summary"
        :class="[`node-${node.status || 'not_started'}`, { 'node-selected': selectedId === node.id }, node.phase ? `node-phase-${node.phase}` : '', { 'node-summary-climax': node.emphasis }]"
        :data-flow-id="node.id"
        role="treeitem"
        :aria-label="node.label"
        :tabindex="id === node.id ? 0 : -1"
        @click="fn2(node)"
        @focus="id = node.id"
      >
        <span v-if="node.status === 'in_progress'" class="node-dot" aria-hidden="true" />
        <span v-if="node.status === 'completed'" class="node-check" aria-hidden="true">
          <svg
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
        <slot name="summary" :node="node">
          <span class="node-label">{{ node.label }}</span>
        </slot>
      </div>
    </div>
  </div>
</template>

<style scoped>
.structure-tree {
  flex-direction: column;
  min-width: 0;
  overflow-x: auto;
  padding: 28px 20px 32px;
  position: relative;
}

.structure-tree,
.tree-row {
  align-items: center;
  display: flex;
  gap: 0;
}

.tree-row {
  justify-content: center;
  width: 100%;
}

.tree-scroll-container {
  overflow-x: auto;
  width: 100%;
  -webkit-overflow-scrolling: touch;
  padding-top: 52px;
}

.tree-branch-row,
.tree-leaf-row {
  align-items: flex-start;
  display: flex;
  gap: 20px;
  justify-content: center;
  min-width: 100%;
  width: -moz-max-content;
  width: max-content;
}

.tree-summary-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  justify-content: center;
  padding-top: 52px;
}

.tree-branch-cell {
  gap: 44px;
}

.tree-branch-cell,
.tree-node {
  align-items: center;
  display: flex;
  flex-direction: column;
}

.tree-node {
  background: var(--surface-raised);
  border: 1px solid var(--border);
  border-radius: 13px;
  cursor: pointer;
  font-size: 12px;
  gap: 4px;
  justify-content: center;
  max-width: 140px;
  min-width: 100px;
  outline: none;
  padding: 10px 12px;
  position: relative;
  text-align: center;
  transition: border-color .2s var(--ease-out),box-shadow .2s var(--ease-out),background .2s var(--ease-out),transform .2s var(--ease-out);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  z-index: 1;
}

.tree-node:hover {
  border-color: var(--border-hover);
  box-shadow: var(--shadow-lift);
  transform: translateY(-2px);
}

.tree-node:active {
  box-shadow: none;
  transform: translateY(0) scale(.98);
}

.tree-node:focus-visible {
  box-shadow: 0 0 0 3px var(--button-focus);
}

@media (prefers-reduced-motion:reduce) {
  .tree-node {
    transition: border-color 0s,box-shadow 0s,background 0s;
  }
  .tree-node:hover {
    box-shadow: none;
    transform: none;
  }
}

.tree-root {
  border-radius: var(--radius-lg);
  font-size: 13px;
  font-weight: 600;
  max-width: 220px;
  min-width: 160px;
  padding: 12px 20px;
}

.tree-leaf {
  max-width: 120px;
  min-width: 90px;
}

.tree-leaf,
.tree-summary {
  font-size: 11.5px;
  padding: 8px 10px;
}

.tree-summary {
  border-style: dashed;
  max-width: 110px;
  min-width: 80px;
}

.node-not_started {
  border-color: var(--border);
  color: var(--text-2);
}

.node-in_progress {
  background: var(--surface-raised);
  border-color: var(--brand-border);
  color: var(--text-0);
  position: relative;
}

.node-in_progress:after {
  background: var(--brand);
  border-radius: 50%;
  content: "";
  height: 6px;
  opacity: .85;
  position: absolute;
  right: 5px;
  top: 5px;
  width: 6px;
}

.node-completed {
  color: var(--text-0);
}

.node-completed,
.node-locked {
  background: var(--surface-raised);
  border-color: var(--state-done-border);
}

.node-locked {
  color: var(--text-2);
  cursor: not-allowed;
  pointer-events: none;
}

.node-selected,
.tree-node.node-selected {
  background: var(--brand-bg) !important;
  border-color: var(--brand) !important;
  box-shadow: 0 0 0 3px var(--brand-glow);
}

.node-phase-setup {
  box-shadow: inset 0 3px 0 0 var(--phase-setup);
}

.node-phase-rising {
  box-shadow: inset 0 3px 0 0 var(--phase-rising);
}

.node-phase-turn {
  box-shadow: inset 0 3px 0 0 var(--phase-turn);
}

.node-phase-climax {
  box-shadow: inset 0 3px 0 0 var(--phase-climax);
}

.node-phase-resolution {
  box-shadow: inset 0 3px 0 0 var(--phase-resolution);
}

.node-summary-climax {
  border-color: var(--phase-climax) !important;
  border-width: 2px;
  font-weight: 700;
}

.node-dot {
  background: var(--brand);
  height: 7px;
  width: 7px;
}

.node-check,
.node-dot {
  border-radius: 50%;
  flex-shrink: 0;
}

.node-check {
  align-items: center;
  background: var(--state-done);
  color: #fff;
  display: inline-flex;
  height: 18px;
  justify-content: center;
  width: 18px;
}

.node-lock {
  color: var(--text-3);
  flex-shrink: 0;
}

.node-label {
  display: block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.collapse-btn {
  align-items: center;
  background: var(--surface-raised);
  border: 1px solid var(--border);
  border-radius: 50%;
  bottom: -10px;
  color: var(--text-3);
  cursor: pointer;
  display: flex;
  height: 20px;
  justify-content: center;
  left: 50%;
  padding: 0;
  position: absolute;
  transform: translate(-50%);
  transition: background .18s var(--ease-out),color .18s var(--ease-out),transform .18s var(--ease-out);
  width: 20px;
  z-index: 2;
}

.collapse-btn:hover {
  background: var(--bg-hover);
  color: var(--text-0);
  transform: translate(-50%) scale(1.15);
}

.collapse-btn:focus-visible {
  box-shadow: 0 0 0 3px var(--button-focus);
  outline: none;
}

.leaf-expand-enter-active,
.leaf-expand-leave-active {
  transition: opacity .22s var(--ease-out),transform .22s var(--ease-out);
}

.leaf-expand-enter-from,
.leaf-expand-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (prefers-reduced-motion:reduce) {
  .leaf-expand-enter-active,
  .leaf-expand-leave-active {
    transition: none;
  }
}
</style>
