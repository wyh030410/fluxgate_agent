<script setup>
import { ChevronDownIcon } from "lucide-vue-next";
import { computed, ref, unref, useId } from "vue";
import { useI18n } from "vue-i18n";
import FlowLinks from "@/ui/flow-links/FlowLinks.vue";

const props = defineProps({
  branches: {
    type: Array,
    default: () => []
  },
  selectedId: {
    type: [String, Number],
    default: null
  },
  colWidth: {
    type: Number,
    default: 176
  },
  maxLeaves: {
    type: Number,
    default: 8
  },
  emptyLeafText: {
    type: String,
    default: '—'
  }
});
const emit = defineEmits(['branch']);
const {
  t
} = useI18n();
const value = `ct-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
const state = ref(new Set());
const state2 = ref(new Set());
const links = computed(() => props.branches.map(branch => ({
  from: `${value}-root`,
  to: `${value}-branch-${branch.id}`,
  tone: branch.tone || 'muted',
  noArrow: true
})));
function fn(arg) {
  const set = new Set(state.value);
  if (set.has(arg)) {
    set.delete(arg);
  } else {
    set.add(arg);
  }
  state.value = set;
}
function fn2(arg) {
  if (state.value.has(arg.id)) return [];
  const leaves = arg.leaves || [];
  return state2.value.has(arg.id) ? leaves : leaves.slice(0, props.maxLeaves);
}
function fn3(arg, arg2) {
  const set = new Set(state2.value);
  if (arg2) {
    set.add(arg);
  } else {
    set.delete(arg);
  }
  state2.value = set;
}
function fn4(arg) {
  return !state.value.has(arg.id) && state2.value.has(arg.id) && (arg.leaves?.length || 0) > props.maxLeaves;
}
function fn5(arg) {
  return state.value.has(arg.id) || state2.value.has(arg.id) ? 0 : Math.max(0, (arg.leaves?.length || 0) - props.maxLeaves);
}
</script>

<template>
  <div class="ctree" :style="{ '--col-w': `${colWidth}px` }">
    <div class="ctree-flow-host">
      <FlowLinks :links="links" direction="vertical" :arrow="false" :curvature="0.42" />
      <div class="ctree-root-row">
        <div :data-flow-id="`${value}-root`" class="ctree-root">
          <slot name="root" />
        </div>
      </div>
      <div class="ctree-track">
        <section
          v-for="branch in branches"
          :key="branch.id"
          class="ctree-col"
          :class="{ 'is-selected': branch.id === selectedId }"
        >
          <div class="ctree-branch-wrap">
            <button
              type="button"
              :data-flow-id="`${value}-branch-${branch.id}`"
              class="ctree-branch"
              :class="[branch.className, { 'is-selected': branch.id === selectedId }]"
              :aria-pressed="branch.id === selectedId"
              @click="emit('branch', branch)"
            >
              <slot name="branch" :branch="branch">{{ branch.label }}</slot>
            </button>
            <button
              v-if="branch.leaves?.length"
              type="button"
              class="ctree-toggle"
              :class="{ collapsed: state.has(branch.id) }"
              :aria-label="state.has(branch.id) ? t('assetsStage.tree.expand') : t('assetsStage.tree.collapse')"
              :aria-expanded="!state.has(branch.id)"
              @click="fn(branch.id)"
            >
              <ChevronDownIcon :size="12" />
            </button>
          </div>
          <div class="ctree-leaves-wrap" :class="{ collapsed: state.has(branch.id) || !branch.leaves?.length }">
            <TransitionGroup tag="ul" name="ctree-leaf" class="ctree-leaves">
              <li v-for="leaf in fn2(branch)" :key="leaf.id" class="ctree-leaf">
                <slot name="leaf" :leaf="leaf" :branch="branch">
                  <span class="truncate">{{ leaf.label }}</span>
                </slot>
              </li>
              <li v-if="fn5(branch) > 0" key="__more" class="ctree-leaf ctree-more-li">
                <button type="button" class="ctree-more" @click="fn3(branch.id, true)">
                  <span>{{ t('assetsStage.tree.more', { n: fn5(branch) }) }}</span>
                  <ChevronDownIcon :size="12" />
                </button>
              </li>
              <li v-else-if="fn4(branch)" key="__less" class="ctree-leaf ctree-more-li">
                <button type="button" class="ctree-more" @click="fn3(branch.id, false)">
                  <span>{{ t('assetsStage.tree.less') }}</span>
                  <ChevronDownIcon :size="12" class="ctree-more-up" />
                </button>
              </li>
            </TransitionGroup>
            <p v-if="!branch.leaves?.length" class="ctree-none">{{ emptyLeafText }}</p>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ctree {
  --gap: 8px;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow-x: auto;
  padding-bottom: 6px;
  -webkit-overflow-scrolling: touch;
}

.ctree-flow-host {
  align-items: center;
  display: inline-flex;
  flex-direction: column;
  min-width: 100%;
  position: relative;
}

.ctree-root-row {
  display: flex;
  justify-content: center;
  padding-bottom: 32px;
  position: relative;
  width: 100%;
  z-index: 1;
}

.ctree-root {
  align-items: center;
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  display: inline-flex;
  flex-direction: column;
  gap: 2px;
  max-width: 320px;
  min-width: 160px;
  padding: 9px 20px;
  text-align: center;
}

.ctree-track {
  align-items: flex-start;
  margin: 0 auto;
  width: -moz-max-content;
  width: max-content;
}

.ctree-col,
.ctree-track {
  display: flex;
  position: relative;
}

.ctree-col {
  flex-direction: column;
  padding: 0 var(--gap);
  width: calc(var(--col-w) + var(--gap)*2);
}

.ctree-branch,
.ctree-branch-wrap {
  position: relative;
}

.ctree-branch {
  align-items: center;
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  font: inherit;
  gap: 2px;
  justify-content: center;
  min-height: 46px;
  padding: 7px 26px 7px 10px;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
  z-index: 1;
}

.ctree-branch:hover {
  background: var(--bg-hover);
  border-color: var(--border-hover);
}

.ctree-branch:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.ctree-branch.is-selected {
  background: var(--bg-active);
  border-color: var(--text-0);
}

.ctree-toggle {
  align-items: center;
  background: transparent;
  border: none;
  border-radius: 50%;
  color: var(--text-3);
  cursor: pointer;
  display: inline-flex;
  height: 20px;
  justify-content: center;
  margin-top: -10px;
  position: absolute;
  right: 5px;
  top: 50%;
  transition: background .16s var(--ease-out),color .16s var(--ease-out),transform .2s var(--ease-out);
  width: 20px;
}

.ctree-toggle:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.ctree-toggle:focus-visible {
  box-shadow: 0 0 0 3px var(--button-focus);
  outline: none;
}

.ctree-toggle.collapsed {
  transform: rotate(-90deg);
}

.ctree-leaves-wrap {
  display: grid;
  grid-template-rows: 1fr;
  transition: grid-template-rows .22s var(--ease-out),opacity .22s var(--ease-out);
}

.ctree-leaves-wrap.collapsed {
  grid-template-rows: 0fr;
}

.ctree-leaves-wrap > :deep(*) {
  min-height: 0;
}

.ctree-leaves {
  list-style: none;
  overflow: hidden;
  padding: 4px 0 2px 8px;
  position: relative;
}

.ctree-leaf {
  padding: 3px 0;
  position: relative;
}

.ctree-more {
  align-items: center;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-3);
  cursor: pointer;
  display: inline-flex;
  font: 600 11.5px var(--font-body);
  gap: 3px;
  padding: 2px 6px;
  transition: background .16s var(--ease-out),color .16s var(--ease-out);
}

.ctree-more:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.ctree-more:focus-visible {
  box-shadow: 0 0 0 3px var(--button-focus);
  outline: none;
}

.ctree-more-up {
  transform: rotate(180deg);
}

.ctree-none {
  color: var(--text-3);
  font-size: 11.5px;
  padding: 8px 0 0;
  text-align: center;
}

.ctree-leaves-wrap.collapsed .ctree-none {
  display: none;
}

.ctree-leaf-enter-active,
.ctree-leaf-leave-active {
  transition: opacity .2s var(--ease-out),transform .2s var(--ease-out);
}

.ctree-leaf-enter-from,
.ctree-leaf-leave-to {
  opacity: 0;
  transform: translate(-4px);
}

.ctree-leaf-move {
  transition: transform .2s var(--ease-out);
}

@media (prefers-reduced-motion:reduce) {
  .ctree-branch,
  .ctree-leaf-enter-active,
  .ctree-leaf-leave-active,
  .ctree-leaf-move,
  .ctree-leaves-wrap {
    transition: none;
  }
}
</style>
