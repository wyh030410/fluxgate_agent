<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import FlowLinks from "@/ui/flow-links/FlowLinks.vue";
import EpisodeNodeContent from "@/pages/drama-detail/EpisodeNodeContent.vue";

const const_xs = 128;
const const_Js = 64;
const const_Ws = 20;
const const_Zs = 48;

const props = defineProps({
  episodes: {
    type: Array,
    required: true
  },
  selectedId: {
    type: [Number, String],
    default: null
  },
  job: {
    type: Object,
    default: null
  },
  reviews: {
    type: Object,
    default: null
  },
  busyIds: {
    type: Array,
    default: () => []
  }
});
const emit = defineEmits(['select']);
const {
  t
} = useI18n();
const value = const_xs + const_Ws;
const outerRef = ref(null);
const chartRef = ref(null);
const offsetWidth = ref(1280);
let resizeObserver = null;
onMounted(() => {
  if (outerRef.value) {
    resizeObserver = new ResizeObserver(arg => {
      offsetWidth.value = arg[0].contentRect.width;
    });
    resizeObserver.observe(outerRef.value);
    offsetWidth.value = outerRef.value.offsetWidth;
  }
});
onBeforeUnmount(() => {
  resizeObserver?.disconnect();
});
const computedValue = computed(() => {
  const length = props.episodes.length;
  return length === 0 || length * value - const_Ws <= offsetWidth.value ? 'single' : fn(length) <= offsetWidth.value ? 'staggered' : 'scroll';
});
function fn(arg) {
  if (arg === 0) return 0;
  const value2 = arg - 1,
    value3 = Math.floor(value2 / 2),
    value4 = value2 % 2;
  return value3 * value + value4 * (value / 2) + const_xs;
}
const computedValue2 = computed(() => {
  const length = props.episodes.length;
  if (computedValue.value === 'single') return {};
  const value2 = fn(length);
  return {
    position: 'relative',
    width: `${value2}px`,
    minWidth: `${value2}px`,
    height: `${const_Js * 2 + const_Zs}px`
  };
});
function fn2(arg) {
  const value2 = Math.floor(arg / 2),
    value3 = arg % 2;
  return {
    position: 'absolute',
    left: `${value2 * value + value3 * (value / 2)}px`,
    top: `${value3 * (const_Js + const_Zs)}px`,
    width: `${const_xs}px`
  };
}
function fn3(arg) {
  return arg.locked ? 'locked' : arg.has_script ? arg.script_stale ? 'sourceChanged' : arg.script_source === 'user' || arg.script_source === 'import' ? 'userEdited' : 'rewritten' : 'unwritten';
}
function fn4(arg) {
  return props.busyIds.includes(arg.episode_id) ? 'running' : props.job?.items?.find(arg2 => arg2.episode_id === arg.episode_id)?.status ?? null;
}
const list = ['queued', 'running'];
const links = computed(() => {
  const episodes2 = props.episodes;
  if (episodes2.length < 2) return [];
  const value2 = computedValue.value !== 'single';
  return episodes2.slice(0, -1).map((item, index) => {
    const value3 = episodes2[index + 1],
      value4 = fn3(value3),
      value5 = fn4(value3),
      active = !!value5 && list.includes(value5),
      value6 = value4 !== 'unwritten';
    if (!value2) return {
      from: `ep-node-${item.episode_id}`,
      to: `ep-node-${value3.episode_id}`,
      tone: active ? 'brand' : value6 ? 'done' : 'muted',
      active,
      faint: !value6 && !active
    };
    const value7 = index % 2 === 0;
    return {
      from: `ep-node-${item.episode_id}`,
      to: `ep-node-${value3.episode_id}`,
      tone: active ? 'brand' : value6 ? 'done' : 'muted',
      active,
      faint: !value6 && !active,
      fromSide: value7 ? 'bottom' : 'top',
      toSide: value7 ? 'top' : 'bottom',
      fromAt: 0.65,
      toAt: 0.35
    };
  });
});
function fn5(arg, arg2) {
  const episodes2 = props.episodes;
  if (episodes2.length) if (arg.key === 'ArrowRight' || arg.key === 'ArrowDown') {
    arg.preventDefault();
    const value2 = Math.min(arg2 + 1, episodes2.length - 1);
    if (value2 !== arg2) {
      fn6(value2);
    }
  } else if (arg.key === 'ArrowLeft' || arg.key === 'ArrowUp') {
    arg.preventDefault();
    const value2 = Math.max(arg2 - 1, 0);
    if (value2 !== arg2) {
      fn6(value2);
    }
  } else {
    if (arg.key === 'Enter' || arg.key === ' ') {
      arg.preventDefault();
      emit('select', episodes2[arg2].episode_id);
    }
  }
}
function fn6(arg) {
  nextTick(() => {
    const value2 = chartRef.value;
    if (!value2) return;
    const value3 = value2.querySelectorAll('.ep-node');
    if (value3[arg]) {
      value3[arg].focus();
    }
  });
}
</script>

<template>
  <div
    ref_key="outerRef"
    ref="outerRef"
    class="ep-flow-outer"
    role="group"
    :aria-label="t('rewrite.episodeList.title')"
  >
    <div
      ref_key="chartRef"
      ref="chartRef"
      class="ep-flow-chart"
      :class="`layout-${computedValue}`"
      :style="computedValue2"
    >
      <FlowLinks :links="links" direction="horizontal" :animate="true" :arrow="true" />
      <template v-if="computedValue === 'single'">
        <button
          v-for="(ep, index) in episodes"
          :key="ep.episode_id"
          type="button"
          class="ep-node"
          :class="[`ep-node-status-${fn3(ep)}`, { selected: selectedId === ep.episode_id }]"
          :data-flow-id="`ep-node-${ep.episode_id}`"
          :aria-pressed="selectedId === ep.episode_id"
          :aria-label="`EP${String(ep.episode_number).padStart(2, '0')} ${ep.title}`"
          :tabindex="0"
          @click="$emit('select', ep.episode_id)"
          @keydown="fn5($event, index)"
        >
          <EpisodeNodeContent :ep="ep" :job-status="fn4(ep)" :review="reviews?.[ep.episode_id] || null" />
        </button>
      </template>
      <template v-else>
        <button
          v-for="(ep, index) in episodes"
          :key="ep.episode_id"
          type="button"
          class="ep-node ep-node-abs"
          :class="[`ep-node-status-${fn3(ep)}`, { selected: selectedId === ep.episode_id }]"
          :style="fn2(index)"
          :data-flow-id="`ep-node-${ep.episode_id}`"
          :aria-pressed="selectedId === ep.episode_id"
          :aria-label="`EP${String(ep.episode_number).padStart(2, '0')} ${ep.title}`"
          :tabindex="0"
          @click="$emit('select', ep.episode_id)"
          @keydown="fn5($event, index)"
        >
          <EpisodeNodeContent :ep="ep" :job-status="fn4(ep)" :review="reviews?.[ep.episode_id] || null" />
        </button>
      </template>
    </div>
  </div>
</template>

<style scoped>
.ep-flow-outer {
  overflow-x: auto;
  padding: 16px 4px 20px;
}

.ep-flow-chart {
  align-items: center;
  display: flex;
  flex-direction: row;
  gap: 24px;
  isolation: isolate;
  position: relative;
}

.ep-flow-chart.layout-scroll,
.ep-flow-chart.layout-staggered {
  display: block;
  flex: none;
}

.ep-node {
  align-items: flex-start;
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  font: inherit;
  gap: 0;
  min-height: 64px;
  overflow: hidden;
  padding: 0;
  position: relative;
  text-align: left;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease);
  width: 128px;
  z-index: 1;
}

.ep-node:hover {
  background: var(--bg-hover);
  border-color: var(--border-hover);
}

.ep-node:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.ep-node.selected {
  background: var(--bg-active);
  border-color: var(--text-0);
  box-shadow: none;
}

.ep-node-status-locked {
  opacity: .65;
}

.ep-node-status-sourceChanged {
  border-color: var(--warning);
}

@media (prefers-reduced-motion:reduce) {
  .ep-node {
    transition: none;
  }
}
</style>
