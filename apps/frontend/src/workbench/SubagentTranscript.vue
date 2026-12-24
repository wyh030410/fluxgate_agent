<script setup lang="ts">
// What one subagent was asked, what it wrote and which tools it used, live while it runs.
import { computed, provide } from "vue";
import { useI18n } from "vue-i18n";
import { const_ad } from "@/ssh/lib/workbenchUiState.js";
import { agentActivity, subagentItems } from "@/workbench/lib/engineMessages.js";
import WorkbenchTranscript from "@/workbench/WorkbenchTranscript.vue";

const props = defineProps({
  toolUseId: {},
  view: {
    default: null
  },
  mode: {
    default: 'normal'
  }
});
const emit = defineEmits(['openLink']);
const { t } = useI18n();
// Only messages of the session itself can be forked from.
provide(const_ad, null);
const agent = computed(() => props.view?.subagents.find(item => item.toolUseId === props.toolUseId) ?? null);
const call = computed(() => props.view?.transcript.find(item => item.type === 'tool' && item.id === props.toolUseId) ?? null);
const items = computed(() => subagentItems(props.view?.transcript ?? [], props.toolUseId));
const running = computed(() => agent.value ? agent.value.status === 'running' : call.value?.status === 'running');
</script>

<template>
  <WorkbenchTranscript
    :key="toolUseId"
    :items="items"
    :mode="mode"
    :running="running"
    :running-label="agentActivity(agent, t) || null"
    external-approval-dock
    @open-link="(arg, arg2) => emit('openLink', arg, arg2)"
  >
    <template #empty>
      <p class="wb-subagent__empty">{{ t('workbenchMsg.agent.empty') }}</p>
    </template>
  </WorkbenchTranscript>
</template>

<style scoped>
.wb-subagent__empty {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm,13px);
  margin: 0;
}
</style>
