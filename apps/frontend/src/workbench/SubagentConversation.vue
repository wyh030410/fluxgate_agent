<script setup lang="ts">
// The conversation of one subagent in a dialog.
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import WbDialog from "@/shared/WbDialog.vue";
import SubagentTranscript from "@/workbench/SubagentTranscript.vue";

const props = defineProps({
  toolUseId: {
    default: null
  },
  view: {
    default: null
  },
  mode: {
    default: 'normal'
  }
});
const emit = defineEmits(['close', 'openLink']);
const {
  t
} = useI18n();
const agent = computed(() => props.view?.subagents.find(item => item.toolUseId === props.toolUseId) ?? null);
const call = computed(() => props.view?.transcript.find(item => item.type === 'tool' && item.id === props.toolUseId) ?? null);
const title = computed(() => agent.value?.description || call.value?.input?.description || t('workbenchMsg.agent.title'));
const details = computed(() => [agent.value?.agentType ?? call.value?.input?.subagent_type, agent.value ? t(`workbench.tasks.status.${agent.value.status}`) : ''].filter(Boolean).join(' · '));
</script>

<template>
  <WbDialog
    :open="!!toolUseId"
    size="lg"
    :title="title"
    :description="details"
    data-testid="workbench-subagent-dialog"
    @update:open="$event || emit('close')"
  >
    <div class="wb-subagent">
      <SubagentTranscript
        v-if="toolUseId"
        :tool-use-id="toolUseId"
        :view="view"
        :mode="mode"
        @open-link="(arg, arg2) => emit('openLink', arg, arg2)"
      />
    </div>
  </WbDialog>
</template>

<style scoped>
.wb-subagent {
  display: flex;
  height: 62vh;
  margin: 0 -8px;
  min-height: 0;
}
</style>
