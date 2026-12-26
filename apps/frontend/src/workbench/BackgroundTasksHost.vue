<script setup lang="ts">
import { computed, inject } from "vue";
import { useI18n } from "vue-i18n";
import { ArrowUpRightIcon } from "lucide-vue-next";
import { useBackgroundTasks } from "@/workbench/lib/backgroundTasks.js";
import { SUBAGENTS } from "@/workbench/lib/engineMessages.js";
import WorkbenchBackgroundTasks from "@/workbench/WorkbenchBackgroundTasks.vue";

const props = defineProps({
  sessionId: {},
  session: {}
});
const emit = defineEmits(['locate', 'openPanel']);
const { t } = useI18n();
const { subagents, backgroundTasks, stoppingIds, stopErrors, output, loadOutput, closeOutput, stop, copyId } = useBackgroundTasks(props);
const readonly2 = computed(() => props.session?.state === 'archived');
const agents = inject(SUBAGENTS, null);
function handleLocate(arg) {
  // A subagent is read as a conversation; its output file is a raw log.
  if (arg.kind === 'subagent' && agents?.canOpen(arg.toolUseId)) {
    agents.open(arg.toolUseId);
    return;
  }
  if (arg.toolUseId) {
    emit('locate', arg.toolUseId);
  }
  loadOutput(arg.taskId);
}
</script>

<template>
  <WorkbenchBackgroundTasks
    :session-id="sessionId"
    :subagents="subagents"
    :background-tasks="backgroundTasks"
    :readonly="readonly2"
    :stopping-ids="stoppingIds"
    :stop-errors="stopErrors"
    :output="output"
    data-details-host="tasks"
    @locate="handleLocate"
    @stop="stop"
    @copy-id="copyId"
    @refresh-output="loadOutput($event)"
    @close-output="closeOutput"
  />
  <button type="button" class="wb-tasks-more" data-tasks-panel="" @click="emit('openPanel', 'tasks')">
    {{ t('workbenchPanels.openTasks') }} <ArrowUpRightIcon :size="13" :stroke-width="1.75" aria-hidden="true" />
  </button>
</template>

<style scoped>
.wb-tasks-more {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-flex;
  font: inherit;
  font-size: var(--wb-text-xs,12.5px);
  gap: 4px;
  height: 26px;
  margin: 2px 0 0 -6px;
  outline: none;
  padding: 0 6px;
}

.wb-tasks-more:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-tasks-more:focus-visible {
  box-shadow: var(--wb-ring);
}
</style>
