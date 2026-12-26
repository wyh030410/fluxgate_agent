<script lang="ts">
import { CheckIcon } from "lucide-vue-next";
import { computed, nextTick, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbTooltip from "@/shared/WbTooltip.vue";
import { fn_Wa } from "@/workbench/lib/fileMenu.js";
import { pageToolLabel } from "@/workbench/lib/pageTools.ts";
import { fn_nl, fn_ql } from "@/workbench/lib/turnState.js";
import SideStatusDot from "@/workbench/SideStatusDot.vue";

function fn_tE(arg) {
  return {
    active: arg.filter(item => fn_nl(item, 'active')).length,
    resolved: arg.filter(item => fn_nl(item, 'resolved')).length,
    all: arg.length
  };
}
function fn_nE(arg) {
  const value = Math.max(0, Math.round(arg / 1000));
  if (value < 60) return {
    key: 'seconds',
    values: {
      n: value
    }
  };
  const value2 = Math.floor(value / 60);
  return value2 < 60 ? {
    key: 'minutes',
    values: {
      n: value2
    }
  } : {
    key: 'hours',
    values: {
      h: Math.floor(value2 / 60),
      m: value2 % 60
    }
  };
}
function fn_workbenchLeadProgressTasks(arg, arg2) {
  if (arg.status !== 'running') return '';
  if (arg.tasks) return arg2('workbenchLead.progress.tasks', {
    done: arg.tasks.done,
    total: arg.tasks.total
  });
  const activity = arg.activity;
  const page = activity?.kind === 'tool' && activity.detail ? pageToolLabel(`mcp__fluxgate_preview__${activity.detail}`, arg2, null, true) : null;
  if (page) return page;
  return activity ? activity.kind === 'edit' ? arg2('workbenchLead.activity.edit', {
    n: activity.count ?? 1
  }) : activity.kind === 'working' || !activity.detail ? arg2(`workbenchLead.activity.${activity.kind}Plain`) : arg2(`workbenchLead.activity.${activity.kind}`, {
    detail: activity.detail
  }) : '';
}
const const_dE = ['review', 'needs_you', 'running', 'merging', 'idle', 'resolved'];
function fn_zi2(arg) {
  const status = arg.status.status;
  return status === 'resolved' ? 'resolved' : arg.pullRequest === 'review' ? 'review' : status === 'needs_you' || status === 'error' && !arg.inactive ? 'needs_you' : status === 'running' ? 'running' : arg.pullRequest === 'merging' ? 'merging' : 'idle';
}
</script>

<script setup lang="ts">
const props = defineProps({
  sides: {},
  filter: {},
  now: {
    default: () => Date.now()
  },
  activeId: {
    default: null
  },
  recentIds: {
    default: () => []
  },
  highlightedIds: {
    default: () => []
  },
  scrollTop: {
    default: 0
  }
});
const emit = defineEmits(['update:filter', 'update:scrollTop', 'toggle', 'open', 'menu']);
const {
  t
} = useI18n();
const rowsEl = ref(null);
const list = ['active', 'resolved', 'all'];
const computedValue = computed(() => fn_tE(props.sides));
const computedValue2 = computed(() => fn_ql(props.sides, props.filter, props.recentIds));
const computedValue3 = computed(() => const_dE.map(item => ({
  key: item,
  rows: [...computedValue2.value.open, ...computedValue2.value.resolved].filter(item2 => fn_zi2(item2) === item)
})).filter(item => item.rows.length));
const computedValue4 = computed(() => !computedValue2.value.open.length && !computedValue2.value.resolved.length);
const computedValue5 = computed(() => new Set(props.highlightedIds));
function fn(arg) {
  const value = fn_nE(arg);
  return t(`workbenchLead.time.${value.key}`, value.values);
}
function fn2(arg) {
  const value = fn_zi2(arg);
  if (value === 'review' || value === 'merging') return t(`workbenchLead.project.${value}`);
  const status = arg.status;
  return status.status === 'needs_you' && status.waitingFor ? t(`workbenchLead.waiting.${status.waitingFor}`) : t(`workbenchLead.status.${arg.inactive && status.status === 'error' ? 'idle' : status.status}`);
}
function fn3(arg) {
  const value = fn_workbenchLeadProgressTasks(arg.status, t);
  return value ? `${fn2(arg)} \xB7 ${value}` : fn2(arg);
}
function fn4(arg) {
  const value = Date.parse(arg.status.startedAt ?? '');
  if (!Number.isFinite(value)) return null;
  const value2 = arg.resolved ? Date.parse(arg.resolved.at) : props.now;
  return Number.isFinite(value2) ? fn(Math.max(0, value2 - value)) : null;
}
function fn5(arg) {
  const updatedAt = arg.status.updatedAt ?? arg.updatedAt;
  return updatedAt ? fn_Wa(updatedAt).slice(0, 5) : '';
}
function fn6(arg) {
  const list2 = [arg.title || t('workbenchLead.view.untitled'), fn3(arg)];
  return fn4(arg) && list2.push(t('workbenchLead.time.elapsed', {
    time: fn4(arg)
  })), fn5(arg) && list2.push(t('workbenchLead.time.updated', {
    time: fn5(arg)
  })), arg.status.lastReply && list2.push(`${t('workbenchLead.view.lastReport')}\uFF1A${arg.status.lastReply}`), list2.join(`
`);
}
function handleScroll(arg) {
  const currentTarget = arg.currentTarget;
  if (currentTarget) {
    emit('update:scrollTop', currentTarget.scrollTop);
  }
}
function fn7(arg, id) {
  if (arg.key === 'Enter' || arg.key === ' ') {
    arg.preventDefault();
    emit('open', id);
    return;
  }
  if (arg.key === 'ContextMenu' || arg.shiftKey && arg.key === 'F10') {
    arg.preventDefault();
    const value = arg.currentTarget?.getBoundingClientRect?.();
    emit('menu', {
      id,
      x: value ? value.left + 24 : 0,
      y: value ? value.bottom : 0
    });
  }
}
function fn8(scrollTop2) {
  if (rowsEl.value) {
    rowsEl.value.scrollTop = scrollTop2;
  }
}
watch(() => props.scrollTop, arg => {
  fn8(arg);
});
onMounted(() => {
  fn8(props.scrollTop);
  nextTick(() => fn8(props.scrollTop));
});
</script>

<template>
  <section class="wb-side-list" :aria-label="t('workbenchLead.rail.title')">
    <div class="wb-side-filters" role="group" :aria-label="t('workbenchLead.rail.filterLabel')">
      <button
        v-for="dataFilter in list"
        :key="dataFilter"
        type="button"
        class="wb-side-filter"
        :aria-pressed="filter === dataFilter"
        :data-filter="dataFilter"
        @click="emit('update:filter', dataFilter)"
      >{{ t(`workbenchLead.rail.filter.${dataFilter}`) }}<span class="wb-side-count">{{ computedValue[dataFilter] }}</span></button>
    </div>
    <div ref_key="rowsEl" ref="rowsEl" class="wb-side-rows" data-side-rows="" @scroll="handleScroll">
      <p v-if="computedValue4" class="wb-side-empty">{{ t(filter === 'resolved' ? 'workbenchLead.rail.noneResolved' : 'workbenchLead.rail.noneActive') }}</p>
      <template v-for="item in computedValue3" :key="item.key">
        <p
          class="wb-side-group"
          :data-group="item.key"
          :data-resolved-group="item.key === 'resolved' ? '' : undefined"
        >{{ t(`workbenchLead.project.${item.key}`) }} · {{ item.rows.length }}</p>
        <div v-for="row in item.rows" class="wb-side-entry" :key="row.id">
          <button
            type="button"
            tabindex="0"
            class="wb-side-row"
            :class="{ 'is-active': row.id === activeId, 'is-resolved': row.status.status === 'resolved', 'is-highlighted': computedValue5.has(row.id) &amp;&amp; !row.pullRequest }"
            :aria-current="row.id === activeId ? 'true' : undefined"
            :data-side-row="row.id"
            :data-status="row.status.status"
            :data-highlighted="computedValue5.has(row.id) &amp;&amp; !row.pullRequest ? 'true' : undefined"
            :title="fn6(row)"
            @click="emit('open', row.id)"
            @contextmenu.prevent="emit('menu', { id: row.id, x: $event.clientX, y: $event.clientY })"
            @keydown="fn7($event, row.id)"
          >
            <span class="wb-side-line">
              <SideStatusDot
                :status="row.status.status"
                :last-stop-reason="row.status.lastStopReason ?? null"
                :label="fn2(row)"
              />
              <span class="wb-side-title">{{ row.title || t('workbenchLead.view.untitled') }}</span>
              <span v-if="fn4(row)" class="wb-side-time" data-side-elapsed="">{{ fn4(row) }}</span>
            </span>
            <span class="wb-side-line2">
              <span
                class="wb-side-meta"
                :class="{ 'is-warn': row.status.status === 'needs_you', 'is-error': row.status.status === 'error' }"
                data-side-meta=""
              >{{ fn3(row) }}</span>
              <span class="wb-side-updated" data-side-updated="">{{ fn5(row) }}</span>
            </span>
            <span v-if="row.status.lastReply" class="wb-side-reply" data-side-reply="">{{ row.status.lastReply }}</span>
          </button>
          <WbTooltip :text="t(row.resolved ? 'workbenchLead.project.reopen' : 'workbenchLead.project.resolve')">
            <button
              class="wb-side-check"
              type="button"
              :data-toggle-resolved="row.id"
              :aria-pressed="row.resolved ? 'true' : 'false'"
              :disabled="row.status.status === 'running' || row.status.status === 'needs_you'"
              :aria-label="t(row.resolved ? 'workbenchLead.project.reopen' : 'workbenchLead.project.resolve')"
              @click="emit('toggle', row)"
            >
              <CheckIcon :size="14" :stroke-width="2" aria-hidden="true" />
            </button>
          </WbTooltip>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
.wb-side-list {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.wb-side-filters {
  background: var(--wb-bg-subtle);
  border-radius: var(--wb-radius-md,8px);
  flex-shrink: 0;
  gap: 2px;
  margin: 0 8px 6px;
  padding: 2px;
}

.wb-side-filter,
.wb-side-filters {
  align-items: center;
  display: inline-flex;
}

.wb-side-filter {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-2);
  cursor: pointer;
  flex: 1 1 0%;
  font: inherit;
  font-size: var(--wb-text-xs,12px);
  font-weight: 500;
  gap: 5px;
  height: var(--wb-h-xs,24px);
  justify-content: center;
  padding: 0 8px;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),color var(--wb-dur-fast,.15s) var(--wb-ease-out),box-shadow var(--wb-dur-fast,.15s) var(--wb-ease-out);
  white-space: nowrap;
}

.wb-side-filter:hover {
  color: var(--wb-fg-0);
}

.wb-side-filter[aria-pressed=true] {
  background: var(--wb-bg-surface);
  box-shadow: var(--wb-shadow-xs);
  color: var(--wb-fg-0);
}

:root[data-theme=dark] .wb-side-filter[aria-pressed=true],
[data-theme=dark] .wb-side-filter[aria-pressed=true] {
  background: var(--wb-bg-popover);
  box-shadow: var(--wb-shadow-xs),inset 0 0 0 1px var(--wb-border);
}

.wb-side-count {
  color: var(--wb-fg-3);
  font-variant-numeric: tabular-nums;
}

.wb-side-rows {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
  padding: 0 6px 8px;
}

.wb-side-empty {
  margin: 0;
  padding: 10px 10px 12px;
}

.wb-side-empty,
.wb-side-group {
  color: var(--wb-fg-3);
  flex-shrink: 0;
  font-size: var(--wb-text-xs,12px);
}

.wb-side-group {
  font-weight: 500;
  margin: 8px 10px 2px;
}

.wb-side-entry {
  align-items: center;
  display: grid;
  grid-template-columns: minmax(0,1fr) 30px;
}

.wb-side-check {
  background: transparent;
  border: 1px solid var(--wb-border-strong);
  border-radius: 50%;
  color: var(--wb-fg-2);
  cursor: pointer;
  display: grid;
  height: 22px;
  opacity: 0;
  padding: 0;
  place-items: center;
  transition: opacity var(--wb-dur-fast,.15s) var(--wb-ease-out),background-color var(--wb-dur-fast,.15s) var(--wb-ease-out);
  width: 22px;
}

.wb-side-entry:focus-within .wb-side-check,
.wb-side-entry:hover .wb-side-check {
  opacity: 1;
}

.wb-side-check[aria-pressed=true] {
  background: var(--wb-primary);
  border-color: var(--wb-primary);
  color: var(--wb-primary-fg);
  opacity: 1;
}

.wb-side-entry:focus-within .wb-side-check:disabled,
.wb-side-entry:hover .wb-side-check:disabled {
  opacity: .4;
}

.wb-side-row {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: grid;
  flex-shrink: 0;
  gap: 1px;
  line-height: 1.45;
  font: inherit;
  min-height: 44px;
  padding: 6px 10px;
  text-align: left;
  transition: background var(--wb-dur-fast,.15s) var(--wb-ease-out),box-shadow var(--wb-dur-normal,.2s) var(--wb-ease-out);
  width: 100%;
}

.wb-side-row:hover {
  background: var(--wb-bg-hover);
}

.wb-side-row.is-active,
.wb-side-row.is-highlighted {
  background: var(--wb-bg-active);
}

.wb-side-row.is-highlighted {
  animation: wb-side-row-highlight var(--wb-dur-normal,.2s) var(--wb-ease-out);
  box-shadow: inset 2px 0 0 var(--wb-primary);
}

.wb-side-row.is-resolved .wb-side-title {
  color: var(--wb-fg-2);
}

.wb-side-line {
  align-items: center;
  display: grid;
  gap: 8px;
  grid-template-columns: 12px minmax(0,1fr) auto;
}

.wb-side-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
  line-height: 1.45;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-side-time {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.wb-side-line2 {
  align-items: center;
  display: grid;
  gap: 8px;
  grid-template-columns: minmax(0,1fr) auto;
  padding-left: 20px;
}

.wb-side-meta {
  line-height: 1.45;
  overflow: hidden;
  text-overflow: ellipsis;
}

.wb-side-meta,
.wb-side-updated {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  white-space: nowrap;
}

.wb-side-updated {
  font-variant-numeric: tabular-nums;
}

.wb-side-reply {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
  line-height: 1.45;
  overflow: hidden;
  padding-left: 20px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-side-meta.is-warn {
  color: var(--wb-warning-fg);
}

.wb-side-meta.is-error {
  color: var(--wb-danger-fg);
}

@keyframes wb-side-row-highlight {
  0% {
    opacity: .65;
    transform: translateY(-2px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

button:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

html.lite .wb-side-check,
html.lite .wb-side-filter,
html.lite .wb-side-row {
  animation: none;
  transition: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-side-check,
  .wb-side-filter,
  .wb-side-row {
    animation: none;
    transition: none;
  }
}
</style>
