<script setup>
import { CheckIcon, PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-vue-next";
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  sections: {
    type: Array,
    default: () => []
  },
  collapsed: {
    type: Boolean,
    default: false
  },
  activeSubStepKey: {
    type: String,
    default: ''
  },
  stepDoneMap: {
    type: Object,
    default: () => ({})
  },
  stepDoingMap: {
    type: Object,
    default: () => ({})
  }
});
const emit = defineEmits(['select-step', 'toggle-collapse']);
const {
  t
} = useI18n();
const computedValue = computed(() => (props.sections || []).flatMap(section => (section.items || []).map(item => item.key)));
const ariaValuemax = computed(() => computedValue.value.length || 5);
const ariaValuenow = computed(() => computedValue.value.filter(item => !!props.stepDoneMap[item]).length);
const computedValue2 = computed(() => ariaValuemax.value ? Math.round(ariaValuenow.value / ariaValuemax.value * 100) : 0);
function fn(arg) {
  return props.stepDoingMap[arg] ? 'doing' : props.stepDoneMap[arg] ? 'done' : 'todo';
}
</script>

<template>
  <aside class="sidebar sh-no-lite-anim" :class="{ collapsed: collapsed }">
    <nav class="pipeline sh-scroll">
      <div v-for="section in sections" :key="section.id" class="pipe-section sh-list">
        <div v-if="!collapsed" class="sh-group-label pipe-section-head">{{ section.label }}</div>
        <button
          v-for="item in section.items"
          :key="item.key"
          type="button"
          :class="['sh-row', 'pipe-item', { 'is-active': activeSubStepKey === item.key }]"
          :title="collapsed ? item.label : undefined"
          @click="emit('select-step', item.key)"
        >
          <span class="sh-row-icon pipe-icon-wrap">
            <component :is="item.icon" :size="16" :stroke-width="1.75" />
            <span v-if="collapsed &amp;&amp; fn(item.key) === 'doing'" class="sh-dot is-brand pipe-mini-dot" />
          </span>
          <span v-if="!collapsed" class="sh-row-title">{{ item.label }}</span>
          <span v-if="!collapsed &amp;&amp; fn(item.key) !== 'todo'" class="sh-row-tail">
            <CheckIcon v-if="fn(item.key) === 'done'" :size="14" :stroke-width="1.75" class="pipe-tail-done" />
            <span v-else-if="fn(item.key) === 'doing'" class="sh-dot is-brand" />
          </span>
        </button>
      </div>
    </nav>
    <div class="sidebar-bottom">
      <template v-if="!collapsed">
        <div class="sidebar-bottom-row">
          <span class="sidebar-progress-text">{{ t('workbench.progressRatio', { done: ariaValuenow, total: ariaValuemax }) }}</span>
          <button
            type="button"
            class="sh-icon-btn sidebar-toggle"
            :title="t('episode.sidebar.collapse')"
            :aria-label="t('episode.sidebar.collapse')"
            @click="emit('toggle-collapse')"
          >
            <PanelLeftCloseIcon :size="16" :stroke-width="1.75" />
          </button>
        </div>
        <div
          class="sidebar-progress-bar"
          role="progressbar"
          :aria-valuenow="ariaValuenow"
          :aria-valuemin="0"
          :aria-valuemax="ariaValuemax"
        >
          <i :style="{ width: `${computedValue2}%` }" />
        </div>
      </template>
      <button
        v-else
        type="button"
        class="sh-icon-btn sidebar-toggle"
        :title="t('episode.sidebar.expand')"
        :aria-label="t('episode.sidebar.expand')"
        @click="emit('toggle-collapse')"
      >
        <PanelLeftOpenIcon :size="16" :stroke-width="1.75" />
      </button>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  background: var(--sh-bg-panel);
  border-right: 1px solid var(--border);
  box-shadow: none;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  min-height: 0;
  overflow: hidden;
  transition: width var(--sh-dur-panel,.18s) var(--sh-ease);
  width: var(--sh-subnav-w,220px);
}

.sidebar.collapsed {
  width: 44px;
}

.pipeline {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  overflow-y: auto;
  padding: 12px 10px 8px;
}

.sidebar.collapsed .pipeline {
  gap: 6px;
  padding: 12px 6px 8px;
}

.sidebar.collapsed .pipe-item {
  justify-content: center;
  padding: 0;
}

.pipe-icon-wrap {
  position: relative;
}

.pipe-mini-dot {
  position: absolute;
  right: -2px;
  top: -2px;
}

.pipe-tail-done {
  color: var(--state-done);
}

.sidebar-bottom {
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 8px;
  padding: 10px 12px 12px;
}

.sidebar.collapsed .sidebar-bottom {
  align-items: center;
  padding: 8px 6px 10px;
}

.sidebar-bottom-row {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.sidebar-progress-text {
  color: var(--text-2);
  font-size: var(--sh-font-xs,12px);
  font-variant-numeric: tabular-nums;
  font-weight: 500;
}

.sidebar-progress-bar {
  background: var(--overlay-track);
  border-radius: 99px;
  height: 2px;
  overflow: hidden;
}

.sidebar-progress-bar i {
  background: var(--text-0);
  border-radius: 99px;
  display: block;
  height: 100%;
  transition: width var(--sh-dur-panel,.18s) var(--sh-ease);
}

:global(html.lite) {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .sidebar,
  .sidebar-progress-bar i {
    transition: none;
  }
}

@media (max-width:860px) {
  .sidebar {
    max-height: 340px;
  }
}
</style>
