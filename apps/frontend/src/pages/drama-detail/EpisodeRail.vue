<script setup>
import { computed, nextTick, onMounted, ref, watch } from "vue";
import FlowLinks from "@/ui/flow-links/FlowLinks.vue";

const props = defineProps({
  episodes: {
    type: Array,
    default: () => []
  },
  selectedId: {
    type: [Number, String],
    default: null
  },
  highlightId: {
    type: [Number, String],
    default: null
  },
  highlightLabel: {
    type: String,
    default: ''
  },
  brackets: {
    type: Boolean,
    default: false
  },
  phaseLabel: {
    type: Function,
    default: arg => arg || ''
  },
  emphasisPhase: {
    type: String,
    default: 'climax'
  },
  nodeClass: {
    type: Function,
    default: () => ''
  },
  nodeLabel: {
    type: Function,
    default: arg => String(arg.number ?? arg.id)
  },
  cellWidth: {
    type: Number,
    default: 104
  }
});
const emit = defineEmits(['select', 'phase']);
const scroller = ref(null);
const state = ref(null);
const computedValue = computed(() => {
  if (!props.brackets) return [{
    key: 'all',
    phase: null,
    label: '',
    emphasis: false,
    episodes: props.episodes
  }];
  const list = [];
  for (const episode of props.episodes) {
    const phase_key = episode.phase_key || null,
      value = list[list.length - 1];
    if (value && value.phase === phase_key) {
      value.episodes.push(episode);
    } else {
      list.push({
        key: `${phase_key || 'none'}-${list.length}`,
        phase: phase_key,
        label: props.phaseLabel(phase_key),
        emphasis: !!phase_key && phase_key === props.emphasisPhase,
        episodes: [episode]
      });
    }
  }
  return list;
});
const links = computed(() => {
  const list = [],
    episodes2 = props.episodes;
  if (!episodes2.length) return list;
  list.push({
    from: 'rail-root',
    to: `flow-ep-${episodes2[0].id}`,
    tone: 'brand',
    fromSide: 'bottom',
    toSide: 'top'
  });
  for (let count = 0; count < episodes2.length - 1; count++) {
    list.push({
      from: `flow-ep-${episodes2[count].id}`,
      to: `flow-ep-${episodes2[count + 1].id}`,
      tone: 'brand',
      faint: false
    });
  }
  if (props.brackets) for (const item of computedValue.value) {
    if (!item.phase) continue;
    const value = item.episodes[0],
      value2 = item.episodes.at(-1),
      tone = item.phase;
    list.push({
      from: `flow-ep-${value.id}`,
      to: `flow-phase-${item.key}`,
      tone,
      dashed: true,
      fromSide: 'bottom',
      toSide: 'top'
    });
    if (value.id !== value2.id) {
      list.push({
        from: `flow-ep-${value2.id}`,
        to: `flow-phase-${item.key}`,
        tone,
        dashed: true,
        fromSide: 'bottom',
        toSide: 'top'
      });
    }
  }
  return list;
});
function fn(arg) {
  const value = arg.episodes[0];
  if (value) {
    scrollToEpisode(value.id);
  }
  emit('phase', arg);
}
function scrollToEpisode(arg, arg2 = true) {
  const value = scroller.value,
    value2 = value?.querySelector(`[data-ep="${arg}"]`);
  if (!value || !value2) return;
  const value3 = value2.offsetLeft + value2.offsetWidth / 2 - value.clientWidth / 2;
  value.scrollTo({
    left: Math.max(0, value3),
    behavior: arg2 && !fn2() ? 'smooth' : 'auto'
  });
}
function fn2() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}
function handleKeydown(arg) {
  if (arg.key !== 'ArrowRight' && arg.key !== 'ArrowLeft') return;
  const list = [...(scroller.value?.querySelectorAll('.rail-node') || [])],
    value = list.indexOf(document.activeElement);
  if (value < 0) return;
  arg.preventDefault();
  const value2 = list[arg.key === 'ArrowRight' ? Math.min(value + 1, list.length - 1) : Math.max(value - 1, 0)];
  value2?.focus();
  value2?.scrollIntoView({
    block: 'nearest',
    inline: 'nearest'
  });
}
watch(() => props.highlightId, async arg => {
  if (arg != null) {
    await nextTick();
    scrollToEpisode(arg);
  }
});
watch(() => props.selectedId, async arg => {
  if (arg != null) {
    await nextTick();
    scrollToEpisode(arg);
  }
});
onMounted(async () => {
  await nextTick();
  const highlightId2 = props.highlightId ?? props.selectedId;
  if (highlightId2 != null) {
    scrollToEpisode(highlightId2, false);
  }
});
defineExpose({
  scrollToEpisode
});
</script>

<template>
  <div class="rail" :style="{ '--cell-w': `${cellWidth}px` }">
    <FlowLinks :links="links" :animate="true" :arrow="true" :curvature="0.5" :gap="3" />
    <div ref_key="scroller" ref="scroller" class="rail-scroll" @keydown="handleKeydown">
      <div class="rail-wrap">
        <div class="rail-root-row">
          <div class="rail-root" data-flow-id="rail-root">
            <slot name="root" />
          </div>
        </div>
        <div class="rail-track" :class="{ single: episodes.length <= 1, 'has-brackets': brackets }">
          <div
            v-for="group in computedValue"
            :key="group.key"
            class="rail-group"
            :class="[{ 'is-hot': state === group.key, 'is-emphasis': group.emphasis, 'is-solo': group.episodes.length === 1 }, group.phase ? `phase-${group.phase}` : 'phase-none']"
          >
            <div class="rail-eps">
              <div v-for="ep in group.episodes" :key="ep.id" class="rail-cell">
                <span v-if="ep.id === highlightId &amp;&amp; highlightLabel" class="rail-flag">{{ highlightLabel }}</span>
                <button
                  type="button"
                  class="rail-node"
                  :class="[nodeClass(ep), { 'is-selected': ep.id === selectedId, 'is-highlight': ep.id === highlightId }]"
                  :data-ep="ep.id"
                  :data-flow-id="`flow-ep-${ep.id}`"
                  :aria-pressed="ep.id === selectedId"
                  :aria-label="nodeLabel(ep)"
                  @click="emit('select', ep)"
                >
                  <slot name="node" :ep="ep" />
                </button>
                <div v-if="$slots.actions" class="rail-actions">
                  <slot name="actions" :ep="ep" />
                </div>
              </div>
            </div>
            <div v-if="brackets" class="rail-bracket-gap" aria-hidden="true" />
            <div v-if="brackets" class="rail-phase-row">
              <button
                type="button"
                class="rail-phase"
                :class="{ emphasis: group.emphasis, empty: !group.phase }"
                :data-flow-id="`flow-phase-${group.key}`"
                @mouseenter="state = group.key"
                @mouseleave="state = null"
                @focus="state = group.key"
                @blur="state = null"
                @click="fn(group)"
              >
                <slot name="phase" :group="group">{{ group.label }}</slot>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.rail {
  --line: var(--border-strong);
  --gpad: 10px;
  align-items: stretch;
  min-width: 0;
  position: relative;
}

.rail,
.rail-wrap {
  display: flex;
  flex-direction: column;
}

.rail-wrap {
  align-items: flex-start;
  width: -moz-max-content;
  width: max-content;
}

.rail-root-row {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 40px;
  padding-left: var(--gpad);
}

.rail-root {
  align-items: center;
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  display: inline-flex;
  flex-direction: column;
  gap: 2px;
  max-width: 360px;
  min-width: 180px;
  padding: 10px 22px;
  position: relative;
  text-align: center;
  z-index: 1;
}

.rail-scroll {
  overflow-x: auto;
  overflow-y: visible;
  padding: 38px 0 6px;
  scroll-padding: 0 24px;
  -webkit-overflow-scrolling: touch;
  margin-top: -18px;
}

.rail-track {
  display: flex;
  padding: 0 4px;
  position: relative;
  width: -moz-max-content;
  width: max-content;
}

.rail-group {
  align-items: stretch;
  flex-direction: column;
  padding: 0 var(--gpad);
}

.rail-cell,
.rail-eps,
.rail-group {
  display: flex;
}

.rail-cell {
  align-items: center;
  flex: 0 0 var(--cell-w);
  flex-direction: column;
  padding: 0 5px;
  position: relative;
  width: var(--cell-w);
}

.rail-actions {
  opacity: 0;
  position: absolute;
  right: 8px;
  top: 3px;
  transition: opacity .16s var(--ease-out);
  z-index: 2;
}

.rail-actions:has([aria-expanded=true]),
.rail-cell:focus-within .rail-actions,
.rail-cell:hover .rail-actions {
  opacity: 1;
}

@media (hover:none) {
  .rail-actions {
    opacity: 1;
  }
}

@media (prefers-reduced-motion:reduce) {
  .rail-actions {
    transition: none;
  }
}

.rail-node {
  align-items: center;
  background: var(--sh-bg-page);
  border-top-width: 1px;
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  border-top: 2px solid var(--border);
  box-shadow: none;
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  font: inherit;
  gap: 3px;
  justify-content: center;
  min-height: 64px;
  padding: 8px 6px;
  position: relative;
  text-align: center;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
  z-index: 1;
}

.rail-node:hover {
  background: var(--bg-hover);
  border-color: var(--border-hover);
}

.rail-node:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.rail-node.is-selected {
  background: var(--bg-active);
  border-color: var(--text-0);
  border-top-color: var(--text-0);
}

.rail-node.is-highlight {
  animation: railPulse 1.6s var(--ease-out) 2;
  border-color: var(--brand);
}

.rail-flag {
  animation: fadeUp .2s var(--ease-out);
  background: var(--brand);
  border-radius: var(--radius-pill);
  color: #fff;
  font-size: 10.5px;
  font-weight: 600;
  left: 50%;
  padding: 1px 8px;
  position: absolute;
  top: -2px;
  transform: translate(-50%,-100%);
  white-space: nowrap;
  z-index: 1;
}

.rail-bracket-gap {
  height: 36px;
}

.rail-phase-row {
  display: flex;
  justify-content: center;
}

.rail-phase {
  align-items: center;
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  color: var(--text-2);
  cursor: pointer;
  display: inline-flex;
  font: 500 12px var(--font-body);
  gap: 6px;
  justify-content: center;
  max-width: 100%;
  min-width: 72px;
  padding: 4px 12px;
  position: relative;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease),border-color var(--sh-dur-hover) var(--sh-ease);
  white-space: nowrap;
  z-index: 1;
}

.rail-phase:hover {
  background: var(--bg-hover);
  border-color: var(--border-hover);
  color: var(--text-0);
}

.rail-phase:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.rail-phase.empty {
  opacity: .7;
}

.rail-phase.emphasis {
  border-color: var(--phase-climax);
  color: var(--phase-climax);
  font-weight: 600;
}

.rail-phase.emphasis:hover {
  background: var(--bg-hover);
}

.rail-group.is-hot .rail-node {
  background: var(--bg-hover);
  border-color: var(--border-hover);
}

.phase-setup .rail-node {
  border-top-color: var(--phase-setup);
}

.phase-rising .rail-node {
  border-top-color: var(--phase-rising);
}

.phase-turn .rail-node {
  border-top-color: var(--phase-turn);
}

.phase-climax .rail-node {
  border-top-color: var(--phase-climax);
}

.phase-resolution .rail-node {
  border-top-color: var(--phase-resolution);
}

@keyframes railPulse {
  0% {
    box-shadow: 0 0 0 0 var(--brand-glow);
  }
  60% {
    box-shadow: 0 0 0 6px transparent;
  }
  to {
    box-shadow: 0 0 0 0 transparent;
  }
}

@keyframes fadeUp {
  0% {
    opacity: 0;
    transform: translate(-50%,-80%);
  }
}

@media (prefers-reduced-motion:reduce) {
  .rail-node,
  .rail-phase {
    transition: none;
  }
  .rail-group.is-hot .rail-node,
  .rail-node:hover {
    transform: none;
  }
  .rail-flag,
  .rail-node.is-highlight {
    animation: none;
  }
}
</style>
