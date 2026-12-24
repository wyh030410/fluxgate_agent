<script lang="ts">
import { BotIcon, ChevronRightIcon, CircleDotIcon, CopyIcon, HistoryIcon, RefreshCwIcon, SquareTerminalIcon, WorkflowIcon, XIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import { agentActivity } from "@/workbench/lib/engineMessages.js";

const const_kw = ['running', 'completed', 'failed', 'stopped'];
function fn_ci(arg) {
  return typeof arg == 'string' && const_kw.includes(arg) ? arg : 'unknown';
}
function fn_xa(arg, arg2) {
  const value = Reflect.get(arg, arg2);
  return typeof value == 'string' && value.length > 0 ? value : null;
}
function fn_gw(arg) {
  if (!arg || typeof arg != 'object') return null;
  const value = Reflect.get(arg, 'totalTokens');
  return typeof value == 'number' && Number.isFinite(value) && value >= 0 ? value : null;
}
function fn_yw(arg = [], arg2 = [], t) {
  const value = arg.map(item => {
      const status = fn_ci(item.status);
      return {
        id: item.taskId,
        kind: 'subagent',
        status,
        startedAt: item.startedAt ?? null,
        endedAt: item.endedAt ?? null,
        rawStatus: String(item.status ?? ''),
        description: item.description,
        parentTaskId: fn_xa(item, 'parentTaskId'),
        toolUseId: item.toolUseId ?? null,
        outputFile: fn_xa(item, 'outputFile'),
        agentType: item.agentType,
        summary: item.summary,
        activity: agentActivity(item, t),
        background: item.background,
        usageTokens: fn_gw(item.usage),
        stoppable: status === 'running' && item.background === true,
        finished: status === 'completed' || status === 'stopped'
      };
    }),
    value2 = arg2.map(item => {
      const status = fn_ci(item.status);
      return {
        id: item.taskId,
        kind: item.taskType === 'shell' || item.taskType === 'workflow' ? item.taskType : 'other',
        status,
        startedAt: item.startedAt ?? null,
        endedAt: item.endedAt ?? null,
        rawStatus: String(item.status ?? ''),
        description: item.description,
        parentTaskId: fn_xa(item, 'parentTaskId'),
        toolUseId: fn_xa(item, 'toolUseId'),
        outputFile: item.outputFile,
        agentType: null,
        summary: null,
        activity: '',
        background: true,
        usageTokens: null,
        stoppable: status === 'running',
        finished: status === 'completed' || status === 'stopped'
      };
    });
  return [...value, ...value2];
}
function fn_Aw(arg) {
  const value = Math.max(0, Math.floor(arg)),
    value2 = Math.floor(value / 3600),
    value3 = Math.floor(value % 3600 / 60),
    value4 = value % 60;
  return value < 60 ? {
    key: 'elapsedSeconds',
    h: value2,
    m: value3,
    s: value4
  } : value < 600 ? {
    key: 'elapsedMinutesSeconds',
    h: value2,
    m: value3,
    s: value4
  } : value < 3600 ? {
    key: 'elapsedMinutes',
    h: value2,
    m: value3,
    s: value4
  } : {
    key: 'elapsedHours',
    h: value2,
    m: value3,
    s: value4
  };
}
</script>

<script setup lang="ts">
const props = defineProps({
  sessionId: {},
  subagents: {
    default: () => []
  },
  backgroundTasks: {
    default: () => []
  },
  readonly: {
    type: Boolean,
    default: false
  },
  stoppingIds: {
    default: () => []
  },
  stopErrors: {
    default: () => ({})
  },
  output: {
    default: null
  },
  now: {
    default: null
  }
});
const emit = defineEmits(['locate', 'stop', 'copy-id', 'refresh-output', 'close-output']);
const {
  t
} = useI18n();
const anchoredToast = useAnchoredToast();
const state2 = ref(null);
const ariaExpanded = ref(false);
const computedValue = computed(() => fn_yw(props.subagents, props.backgroundTasks, t));
const fn = arg => arg.status === 'completed' || arg.status === 'stopped' || arg.status === 'failed';
const computedValue2 = computed(() => computedValue.value.filter(item => !fn(item)));
const computedValue3 = computed(() => computedValue.value.filter(fn));
const computedValue4 = computed(() => [...computedValue2.value.map(item => ({
  type: 'task',
  key: item.id,
  item,
  finished: false
})), ...(computedValue3.value.length ? [{
  type: 'fold',
  key: '#finished'
}] : []), ...(ariaExpanded.value ? computedValue3.value.map(item => ({
  type: 'task',
  key: item.id,
  item,
  finished: true
})) : [])]);
const state3 = ref(Date.now());
let value = null;
const computedValue5 = computed(() => props.now == null && computedValue2.value.some(item => item.status === 'running' && item.startedAt));
watch(computedValue5, arg => {
  if (arg && !value) {
    state3.value = Date.now();
    value = setInterval2(() => {
      state3.value = Date.now();
    }, 1000);
  } else {
    if (!arg && value) {
      clearInterval(value);
      value = null;
    }
  }
}, {
  immediate: true
});
onBeforeUnmount(() => {
  if (value) {
    clearInterval(value);
  }
});
function fn2(arg) {
  const value3 = Date.parse(arg.startedAt ?? ''),
    value4 = arg.status === 'running' ? props.now ?? state3.value : Date.parse(arg.endedAt ?? '');
  if (!Number.isFinite(value3) || !Number.isFinite(value4)) return '';
  const value5 = fn_Aw((value4 - value3) / 1000);
  return t(`workbenchPanels.${value5.key}`, {
    h: value5.h,
    m: value5.m,
    s: value5.s
  });
}
const value2 = {
  subagent: BotIcon,
  shell: SquareTerminalIcon,
  workflow: WorkflowIcon,
  other: CircleDotIcon
};
function fn3(arg) {
  return value2[arg.kind] ?? CircleDotIcon;
}
function fn4(arg) {
  return `${props.sessionId}\0${arg.id}`;
}
function fn5(arg) {
  return !props.readonly && arg.stoppable;
}
function fn6(arg) {
  return props.stoppingIds.includes(arg.id);
}
function fn7(arg) {
  return state2.value === fn4(arg);
}
function fn8(arg) {
  const value3 = fn4(arg);
  state2.value = state2.value === value3 ? null : value3;
}
function fn9(arg) {
  !fn7(arg) || !fn5(arg) || fn6(arg) || (state2.value = null, emit('stop', {
    sessionId: props.sessionId,
    taskId: arg.id
  }));
}
function fn10(arg) {
  !fn5(arg) || fn6(arg) || emit('stop', {
    sessionId: props.sessionId,
    taskId: arg.id
  });
}
function fn11(arg) {
  if (props.output?.taskId === arg.id) {
    emit('close-output');
    return;
  }
  emit('locate', {
    sessionId: props.sessionId,
    taskId: arg.id,
    kind: arg.kind,
    toolUseId: arg.toolUseId,
    outputFile: arg.outputFile
  });
}
function fn12(arg, arg2) {
  const taskId = typeof arg == 'string' ? arg : arg.id;
  emit('copy-id', {
    sessionId: props.sessionId,
    taskId
  });
  if (arg2) {
    anchoredToast.show(arg2, t('workbenchPanels.copied'));
  }
}
function fn13(arg) {
  return arg.status === 'unknown' ? t('workbench.tasks.status.unknown', {
    status: arg.rawStatus || '?'
  }) : t(`workbench.tasks.status.${arg.status}`);
}
watch(() => props.sessionId, () => {
  state2.value = null;
  ariaExpanded.value = false;
});
watch(computedValue, arg => {
  if (!state2.value) return;
  const value3 = arg.find(item => fn4(item) === state2.value);
  if (!value3 || !fn5(value3)) {
    state2.value = null;
  }
});
watch(() => props.readonly, arg => {
  if (arg) {
    state2.value = null;
  }
});
</script>

<template>
  <div class="wb-bg" :data-session-id="sessionId">
    <ul class="wb-bg-list">
      <template v-for="item in computedValue4" :key="item.key">
        <li v-if="item.type === 'fold'" class="wb-bg-item">
          <button
            type="button"
            class="wb-bg-main wb-bg-fold"
            :aria-expanded="ariaExpanded"
            data-task-fold=""
            @click="ariaExpanded = !ariaExpanded"
          >
            <HistoryIcon class="wb-bg-icon" :size="16" :stroke-width="1.75" aria-hidden="true" />
            <span class="wb-bg-name">{{ t('workbenchPanels.finishedCount', { count: computedValue3.length }) }}</span>
            <ChevronRightIcon class="wb-bg-chevron" :size="14" :stroke-width="1.75" aria-hidden="true" />
          </button>
        </li>
        <li
          v-else
          class="wb-bg-item"
          :class="[`is-${item.item.status}`, { 'is-finished': item.finished }]"
          :data-task-id="item.item.id"
          :data-task-finished="item.finished ? '' : undefined"
        >
          <div class="wb-bg-row">
            <WbTooltip :text="item.item.description || item.item.id">
              <button
                type="button"
                class="wb-bg-main"
                :aria-expanded="output?.taskId === item.item.id"
                data-task-locate=""
                @click="fn11(item.item)"
                @contextmenu.prevent="fn12(item.item, $event.currentTarget)"
              >
                <WbSpinner
                  v-if="!item.finished &amp;&amp; item.item.status === 'running'"
                  size="xs"
                  class="wb-bg-spinner"
                />
                <component
                  v-else
                  :is="fn3(item.item)"
                  class="wb-bg-icon"
                  :size="16"
                  :stroke-width="1.75"
                  aria-hidden="true"
                />
                <span class="wb-bg-name">{{ item.item.description || t('workbench.tasks.untitled') }}</span>
              </button>
            </WbTooltip>
            <span v-if="item.finished || item.item.status === 'unknown'" class="wb-bg-meta" data-task-status="">{{ fn13(item.item) }}</span>
            <span v-if="fn2(item.item)" class="wb-bg-meta" data-task-elapsed="">{{ fn2(item.item) }}</span>
            <template v-if="!item.finished &amp;&amp; fn5(item.item)">
              <span v-if="fn6(item.item)" class="wb-bg-meta" role="status" data-task-stopping="">{{ t('workbench.tasks.stopping') }}</span>
              <WbTooltip v-else :text="t('workbench.tasks.stop')">
                <button
                  type="button"
                  class="wb-bg-stop"
                  :class="{ 'is-confirming': fn7(item.item) }"
                  :aria-expanded="fn7(item.item)"
                  data-task-stop=""
                  :aria-label="t('workbench.tasks.stopNamed', { name: item.item.description || item.item.id })"
                  @click="fn8(item.item)"
                >
                  <span aria-hidden="true" />
                </button>
              </WbTooltip>
            </template>
          </div>
          <p v-if="item.item.activity" class="wb-bg-activity" data-task-activity="">{{ item.item.activity }}</p>
          <WbCollapsible
            v-if="!item.finished &amp;&amp; fn5(item.item) &amp;&amp; !fn6(item.item)"
            :open="fn7(item.item)"
          >
            <div
              v-if="fn7(item.item)"
              class="wb-bg-confirm"
              data-task-confirm=""
              @keydown.esc.stop.prevent="state2 = null"
            >
              <WbButton variant="destructive" size="xs" data-task-confirm-stop="" @click="fn9(item.item)">{{ t('workbench.tasks.confirmStop') }}</WbButton>
              <WbButton variant="ghost" size="xs" @click="state2 = null">{{ t('workbench.tasks.cancel') }}</WbButton>
            </div>
            <template #trigger>
              <span class="wb-bg-hidden-trigger" aria-hidden="true" />
            </template>
          </WbCollapsible>
          <p
            v-if="!item.finished &amp;&amp; stopErrors[item.item.id] &amp;&amp; fn5(item.item) &amp;&amp; !fn6(item.item)"
            class="wb-bg-error"
            role="alert"
            data-task-stop-error=""
          >{{ t('workbench.tasks.stopFailed', { message: stopErrors[item.item.id] }) }} <button type="button" data-task-retry-stop="" @click="fn10(item.item)">{{ t('workbench.tasks.retry') }}</button></p>
          <div
            v-if="output &amp;&amp; output.taskId === item.item.id"
            class="wb-bg-output"
            data-testid="workbench-task-output"
          >
            <div class="wb-bg-output-head">
              <span class="wb-bg-output-title">{{ t('workbenchShell.panels.output') }}</span>
              <WbTooltip :text="t('workbench.tasks.copyId')">
                <button
                  type="button"
                  class="wb-bg-icon-btn"
                  :aria-label="t('workbench.tasks.copyId')"
                  data-task-copy=""
                  @click="fn12(output.taskId, $event.currentTarget)"
                >
                  <CopyIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
                </button>
              </WbTooltip>
              <WbTooltip :text="t('workbenchShell.panels.refreshOutput')">
                <span class="wb-bg-icon-wrap">
                  <button
                    type="button"
                    class="wb-bg-icon-btn"
                    :aria-label="t('workbenchShell.panels.refreshOutput')"
                    :disabled="output.loading"
                    @click="emit('refresh-output', output.taskId)"
                  >
                    <RefreshCwIcon
                      :size="14"
                      :stroke-width="1.75"
                      :class="{ 'is-spinning': output.loading }"
                      aria-hidden="true"
                    />
                  </button>
                </span>
              </WbTooltip>
              <WbTooltip :text="t('workbenchShell.panels.closeOutput')">
                <button
                  type="button"
                  class="wb-bg-icon-btn"
                  :aria-label="t('workbenchShell.panels.closeOutput')"
                  @click="emit('close-output')"
                >
                  <XIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
                </button>
              </WbTooltip>
            </div>
            <p v-if="output.error" class="wb-bg-note is-error" role="alert">{{ output.error }}</p>
            <p v-else-if="output.loading &amp;&amp; output.text == null" class="wb-bg-note" role="status">{{ t('workbenchShell.panels.outputLoading') }}</p>
            <p v-else-if="!output.text" class="wb-bg-note">{{ t('workbenchShell.panels.outputEmpty') }}</p>
            <template v-else>
              <p v-if="output.truncated" class="wb-bg-note">{{ t('workbenchShell.panels.outputTruncated', { size: output.totalBytes ?? 0 }) }}</p>
              <pre class="wb-bg-pre">{{ output.text }}</pre>
            </template>
          </div>
        </li>
      </template>
    </ul>
  </div>
</template>

<style scoped>
.wb-bg {
  min-width: 0;
}

.wb-bg-list {
  display: grid;
  gap: 2px;
  list-style: none;
  margin: 4px 0 0;
  padding: 0;
}

.wb-bg-item {
  animation: wb-bg-in .16s var(--wb-ease-out);
  border-radius: var(--wb-radius-sm,6px);
  min-width: 0;
}

.wb-bg-row {
  gap: 6px;
  min-height: 32px;
}

.wb-bg-main,
.wb-bg-row {
  align-items: center;
  display: flex;
  min-width: 0;
}

.wb-bg-main {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-1);
  cursor: pointer;
  flex: 1;
  font: inherit;
  font-size: var(--wb-text-sm,13.5px);
  gap: 10px;
  height: 32px;
  margin-left: -6px;
  outline: none;
  padding: 0 6px;
  text-align: left;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out);
}

.wb-bg-main:hover,
.wb-bg-main[aria-expanded=true] {
  background: var(--wb-bg-hover);
}

.wb-bg-main:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-bg-icon,
.wb-bg-spinner {
  color: var(--wb-fg-2);
  flex: 0 0 16px;
}

.wb-bg-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-bg-meta {
  color: var(--wb-fg-3);
  flex-shrink: 0;
  font-size: var(--wb-text-xs,12.5px);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.wb-bg-activity {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12.5px);
  margin: -4px 0 4px 26px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.is-failed .wb-bg-meta {
  color: var(--wb-danger);
}

.wb-bg-fold {
  color: var(--wb-fg-1);
}

.wb-bg-chevron {
  color: var(--wb-fg-3);
  flex-shrink: 0;
  margin-left: auto;
  transition: transform var(--wb-dur-fast,.12s) var(--wb-ease-out);
}

.wb-bg-fold[aria-expanded=true] .wb-bg-chevron {
  transform: rotate(90deg);
}

.is-finished .wb-bg-name {
  color: var(--wb-fg-2);
}

.wb-bg-stop {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  cursor: pointer;
  display: inline-grid;
  flex: 0 0 24px;
  height: 24px;
  outline: none;
  padding: 0;
  place-items: center;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out);
  width: 24px;
}

.wb-bg-stop span {
  background: var(--wb-fg-0);
  border-radius: 2px;
  height: 9px;
  width: 9px;
}

.wb-bg-stop.is-confirming,
.wb-bg-stop:hover {
  background: var(--wb-bg-hover);
}

.wb-bg-stop.is-confirming span {
  background: var(--wb-danger);
}

.wb-bg-stop:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-bg-hidden-trigger {
  display: none;
}

.wb-bg-confirm {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  justify-content: flex-end;
  margin: 2px 0 4px 22px;
  padding: 6px 8px;
}

.wb-bg-confirm,
.wb-bg-error {
  align-items: center;
  display: flex;
  gap: 6px;
}

.wb-bg-error {
  color: var(--wb-danger);
  flex-wrap: wrap;
  font-size: var(--wb-text-xs,12px);
  margin: 0 0 6px 26px;
  overflow-wrap: anywhere;
}

.wb-bg-error button {
  background: transparent;
  border: 0;
  color: var(--wb-fg-0);
  cursor: pointer;
  font: inherit;
  outline: none;
  padding: 0;
  text-decoration: underline;
}

.wb-bg-error button:focus-visible {
  border-radius: 3px;
  box-shadow: var(--wb-ring);
}

.wb-bg-output {
  animation: wb-bg-in .16s var(--wb-ease-out);
  display: grid;
  gap: 6px;
  margin: 4px 0 8px 26px;
  min-width: 0;
}

.wb-bg-output-head {
  align-items: center;
  display: flex;
  gap: 2px;
  min-width: 0;
}

.wb-bg-output-title {
  color: var(--wb-fg-3);
  flex: 1;
  font-size: var(--wb-text-xs,12px);
  min-width: 0;
}

.wb-bg-icon-wrap {
  display: inline-flex;
}

.wb-bg-icon-btn {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-grid;
  height: 24px;
  outline: none;
  padding: 0;
  place-items: center;
  width: 24px;
}

.wb-bg-icon-btn:hover:not(:disabled) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-bg-icon-btn:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-bg-icon-btn:disabled {
  cursor: default;
  opacity: var(--wb-disabled-opacity,.5);
}

.wb-bg-icon-btn .is-spinning {
  animation: wb-bg-spin .9s linear infinite;
}

.wb-bg-note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

.wb-bg-note.is-error {
  color: var(--wb-danger);
  overflow-wrap: anywhere;
}

.wb-bg-pre {
  background: var(--wb-code-bg);
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-code-fg);
  font: var(--wb-text-xs,12px)/1.5 var(--font-mono,ui-monospace,monospace);
  margin: 0;
  max-height: 200px;
  overflow: auto;
  overflow-wrap: anywhere;
  padding: 8px 10px;
  white-space: pre-wrap;
}

@keyframes wb-bg-in {
  0% {
    opacity: 0;
    transform: translateY(2px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes wb-bg-spin {
  to {
    transform: rotate(1turn);
  }
}

@media (prefers-reduced-motion:reduce) {
  .wb-bg-icon-btn .is-spinning,
  .wb-bg-item,
  .wb-bg-output {
    animation: none;
  }
  .wb-bg-chevron,
  .wb-bg-main,
  .wb-bg-stop {
    transition: none;
  }
}
</style>
