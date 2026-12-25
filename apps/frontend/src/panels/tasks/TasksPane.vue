<script setup lang="ts">
// Subagents, background commands and workflows of a session: the list on top, below it what the chosen one wrote.
import { CopyIcon, RefreshCwIcon, XIcon } from "lucide-vue-next";
import { computed, inject, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import PaneEmpty from "@/workbench/PaneEmpty.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import { useBackgroundTasks } from "@/workbench/lib/backgroundTasks.js";
import { SUBAGENTS } from "@/workbench/lib/engineMessages.js";
import SubagentTranscript from "@/workbench/SubagentTranscript.vue";
import TaskOutputText from "@/workbench/TaskOutputText.vue";
import WorkbenchBackgroundTasks from "@/workbench/WorkbenchBackgroundTasks.vue";

const props = defineProps({
  sessionId: {},
  session: {
    default: null
  },
  active: {
    type: Boolean
  },
  archived: {
    type: Boolean
  },
  mode: {
    default: 'normal'
  }
});
const emit = defineEmits(['locate', 'openLink']);
const { t } = useI18n();
const { subagents, backgroundTasks, stoppingIds, stopErrors, output, loadOutput, closeOutput, stop, copyId } = useBackgroundTasks(props);
const agents = inject(SUBAGENTS, null);
const selectedId = ref(null);
const tasks = computed(() => [...subagents.value.map(item => ({ ...item, kind: 'subagent' })), ...backgroundTasks.value.map(item => ({ ...item, kind: ['shell', 'workflow'].includes(item.taskType) ? item.taskType : 'other' }))]);
const selected = computed(() => tasks.value.find(item => item.taskId === selectedId.value) ?? null);
const conversation = computed(() => selected.value?.kind === 'subagent' && !!agents?.canOpen(selected.value.toolUseId));
const details = computed(() => {
  const task = selected.value;
  if (!task) return '';
  return [task.agentType || t(`workbench.tasks.kind.${task.kind}`), ['running', 'completed', 'failed', 'stopped'].includes(task.status) ? t(`workbench.tasks.status.${task.status}`) : ''].filter(Boolean).join(' · ');
});
function show(taskId) {
  selectedId.value = selectedId.value === taskId ? null : taskId;
  if (selected.value && !conversation.value) loadOutput(taskId);else closeOutput();
}
function handleLocate(arg) {
  show(arg.taskId);
  if (selectedId.value && arg.toolUseId && !conversation.value) emit('locate', arg.toolUseId);
}
// Opened with work in progress: the newest running one is what the reader came for.
watch(() => props.active, active => {
  const running = tasks.value.filter(item => item.status === 'running').at(-1);
  if (active && !selected.value && running) show(running.taskId);
}, { immediate: true });
watch(() => props.sessionId, () => {
  selectedId.value = null;
});
</script>

<template>
  <div class="wb-tasks" data-testid="workbench-tasks-pane">
    <PaneEmpty v-if="!tasks.length" class="wb-tasks__none" art="tasks" :title="t('workbench.tasks.empty')" />
    <template v-else>
      <div class="wb-tasks__list" :class="{ 'is-split': selected }">
        <WorkbenchBackgroundTasks
          :session-id="sessionId"
          :subagents="subagents"
          :background-tasks="backgroundTasks"
          :readonly="archived"
          :stopping-ids="stoppingIds"
          :stop-errors="stopErrors"
          :selected-id="selected?.taskId ?? null"
          @locate="handleLocate"
          @stop="stop"
          @copy-id="copyId"
        />
      </div>
      <section v-if="selected" class="wb-tasks__detail" :aria-label="selected.description || t('workbench.tasks.untitled')" data-task-detail="">
        <header class="wb-tasks__head">
          <div class="wb-tasks__heading">
            <span class="wb-tasks__title" :title="selected.description">{{ selected.description || t('workbench.tasks.untitled') }}</span>
            <span class="wb-tasks__sub" data-task-detail-status="">{{ details }}</span>
          </div>
          <WbTooltip v-if="!conversation" :text="t('workbench.tasks.copyId')">
            <button type="button" class="wb-tasks__btn" :aria-label="t('workbench.tasks.copyId')" @click="copyId({ taskId: selected.taskId })">
              <CopyIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
          <WbTooltip v-if="!conversation" :text="t('workbenchShell.panels.refreshOutput')">
            <button type="button" class="wb-tasks__btn" :aria-label="t('workbenchShell.panels.refreshOutput')" :disabled="output?.loading" @click="loadOutput(selected.taskId)">
              <RefreshCwIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
          <WbTooltip :text="t('workbenchShell.panels.closeOutput')">
            <button type="button" class="wb-tasks__btn" :aria-label="t('workbenchShell.panels.closeOutput')" data-task-detail-close="" @click="show(selected.taskId)">
              <XIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
        </header>
        <div v-if="conversation" class="wb-tasks__talk" data-task-conversation="">
          <SubagentTranscript :tool-use-id="selected.toolUseId" :view="session" :mode="mode" @open-link="(arg, arg2) => emit('openLink', arg, arg2)" />
        </div>
        <div v-else-if="output" class="wb-tasks__output" data-testid="workbench-tasks-output">
          <TaskOutputText :output="output" />
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.wb-tasks {
  background: var(--wb-bg-canvas);
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
}

.wb-tasks__none {
  margin: auto;
}

.wb-tasks__list {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 6px 16px 10px;
}

.wb-tasks__list.is-split {
  flex: 0 1 auto;
  max-height: 40%;
}

.wb-tasks__detail {
  border-top: 1px solid var(--wb-border);
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-height: 0;
}

.wb-tasks__head {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 2px;
  padding: 4px 8px 4px 16px;
  min-height: 40px;
}

.wb-tasks__heading {
  display: grid;
  flex: 1;
  min-width: 0;
}

.wb-tasks__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-tasks__sub {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
}

.wb-tasks__btn {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-grid;
  height: 32px;
  outline: none;
  padding: 0;
  place-items: center;
  width: 32px;
  flex: none;
}

.wb-tasks__btn:hover:not(:disabled) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-tasks__btn:active:not(:disabled) {
  background: var(--wb-bg-active);
}

.wb-tasks__btn:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-tasks__btn:disabled {
  cursor: default;
  opacity: var(--wb-disabled-opacity,.5);
}

.wb-tasks__talk {
  display: flex;
  flex: 1;
  min-height: 0;
}

.wb-tasks__output {
  --wb-task-pre-max: 100%;
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-height: 0;
  padding: 0 16px 12px;
}
</style>
