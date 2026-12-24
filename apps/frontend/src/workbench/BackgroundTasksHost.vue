<script setup lang="ts">
import { computed, inject, isRef, ref, shallowRef, watch } from "vue";
import { useI18n } from "vue-i18n";
import { Class_Ps } from "@/shared/lib/workbenchClient.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { SUBAGENTS } from "@/workbench/lib/engineMessages.js";
import WorkbenchBackgroundTasks from "@/workbench/WorkbenchBackgroundTasks.vue";

const props = defineProps({
  sessionId: {},
  session: {}
});
const emit = defineEmits(['locate']);
const {
  t,
  te
} = useI18n();
const workbenchHost = useWorkbenchHost();
const stoppingIds = ref([]);
const stopErrors = ref({});
const output = shallowRef(null);
let count = 0;
const subagents = computed(() => props.session?.subagents ?? []);
const backgroundTasks = computed(() => props.session?.backgroundTasks ?? []);
const readonly2 = computed(() => props.session?.state === 'archived');
function fn(arg) {
  const value = `workbenchChat.errors.${arg.code}`;
  return te(`${value}.title`) ? `${t(`${value}.title`)}\uFF1A${t(`${value}.reason`)}` : arg.message;
}
async function handleRefreshOutput(taskId) {
  const value = ++count,
    value2 = output.value?.taskId === taskId ? output.value : null;
  output.value = {
    taskId,
    loading: true,
    error: null,
    text: value2?.text ?? null,
    truncated: value2?.truncated ?? false,
    totalBytes: value2?.totalBytes ?? null
  };
  try {
    const value3 = await workbenchHost.api.taskOutput(props.sessionId, taskId);
    if (value === count) {
      output.value = {
        taskId,
        loading: false,
        error: null,
        text: value3?.text ?? null,
        truncated: !!value3?.truncated,
        totalBytes: value3?.totalBytes ?? null
      };
    }
  } catch (error) {
    if (value === count) {
      output.value = {
        taskId,
        loading: false,
        error: error instanceof Class_Ps ? fn(error.body) : t('workbenchShell.panels.outputFailed'),
        text: null,
        truncated: false,
        totalBytes: null
      };
    }
  }
}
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
  handleRefreshOutput(arg.taskId);
}
async function handleStop({
  taskId
}) {
  if (stoppingIds.value.includes(taskId)) return;
  stoppingIds.value = [...stoppingIds.value, taskId];
  const value = {
    ...stopErrors.value
  };
  delete value[taskId];
  stopErrors.value = value;
  const value2 = await workbenchHost.command({
    type: 'background.stop',
    sessionId: props.sessionId,
    taskId
  });
  if (value2.ok) {
    if (value2.stopped === false) {
      stopErrors.value = {
        ...stopErrors.value,
        [taskId]: t('workbenchShell.panels.stopNotRunning')
      };
      stoppingIds.value = stoppingIds.value.filter(stoppingId => stoppingId !== taskId);
    }
  } else {
    stopErrors.value = {
      ...stopErrors.value,
      [taskId]: fn(value2.error)
    };
    stoppingIds.value = stoppingIds.value.filter(stoppingId => stoppingId !== taskId);
  }
}
function handleCopyId({
  taskId
}) {
  globalThis.navigator?.clipboard?.writeText?.(taskId).catch(() => {});
}
watch([subagents, backgroundTasks], () => {
  if (!stoppingIds.value.length) return;
  const set21 = new Set([...subagents.value, ...backgroundTasks.value].filter(item => item.status === 'running').map(item => item.taskId));
  stoppingIds.value = stoppingIds.value.filter(stoppingId => set21.has(stoppingId));
});
watch(() => props.sessionId, () => {
  output.value = null;
  count++;
});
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
    @stop="handleStop"
    @copy-id="handleCopyId"
    @refresh-output="handleRefreshOutput"
    @close-output="output = null, count++;"
  />
</template>
