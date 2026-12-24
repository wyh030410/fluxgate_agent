<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { fn_orchMsgReportNeedsYou } from "@/shared/lib/orchestratorState.js";
import { fn_R2e } from "@/shared/lib/crossSession.js";
import { fn_workbenchPermModeReasonsPolicyDisabled } from "@/shared/lib/menuContext.js";
import CrossSessionMessageCard from "@/workbench/CrossSessionMessageCard.vue";
import SuggestedTaskCard from "@/workbench/SuggestedTaskCard.vue";

const props = defineProps({
  orch: {},
  messages: {},
  view: {},
  models: {},
  fallbackEfforts: {},
  availableModes: {},
  allowBypass: {
    type: Boolean
  },
  inline: {},
  entry: {}
});
const emit = defineEmits(['openSession']);
const {
  t
} = useI18n();
const computedValue = computed(() => props.entry ? [props.entry] : fn_R2e(props.orch.cards.value, props.inline));
const computedValue2 = computed(() => new Map(props.orch.taskCards.value.map(taskCard => [taskCard.groupId, taskCard])));
const computedValue3 = computed(() => new Map((props.messages ?? props.orch.cards.value?.messages ?? []).map(item => [item.id, fn_orchMsgReportNeedsYou(item)])));
const fn = arg => (props.orch.cards.value?.tasks ?? []).filter(task => task.groupId === arg);
const origin = computed(() => ({
  model: props.view?.model ?? null,
  effort: props.view?.effort ?? null,
  permissionMode: props.view?.permissionMode ?? null,
  worktree: false
}));
const modelChoices = computed(() => props.models.filter(model => model.available !== false).map(item => ({
  id: item.id,
  label: item.label
})));
const permissionChoices = computed(() => fn_workbenchPermModeReasonsPolicyDisabled({
  availableModes: props.availableModes,
  allowBypass: props.allowBypass
}).filter(item => !item.disabled).map(item => ({
  value: item.mode,
  label: t(`workbenchPerm.permissionModes.${item.mode}`)
})));
function handleStart(arg, arg2) {
  props.orch.start(arg, arg2);
}
</script>

<template>
  <div
    v-if="computedValue.length"
    class="w5-orch"
    :class="{ 'is-anchored': !!entry }"
    :data-orch-tail="entry ? undefined : ''"
    :data-orch-card="entry ? entry.key : undefined"
  >
    <template v-for="item in computedValue" :key="item.key">
      <SuggestedTaskCard
        v-if="item.kind === 'task' &amp;&amp; computedValue2.get(item.groupId)"
        :card="computedValue2.get(item.groupId)"
        :tasks="fn(item.groupId)"
        :origin="origin"
        :model-choices="modelChoices"
        :effort-choices="fallbackEfforts"
        :permission-choices="permissionChoices"
        :busy="orch.busy.value"
        @start="handleStart"
        @start-all="orch.startAll"
        @do-here="orch.doHere"
        @dismiss="orch.dismiss"
        @open="emit('openSession', $event)"
      />
      <CrossSessionMessageCard
        v-else-if="item.kind === 'message' &amp;&amp; computedValue3.get(item.id)"
        :message="computedValue3.get(item.id)"
        :busy="orch.busy.value"
        @release="orch.release"
        @discard="orch.discard"
        @open="emit('openSession', $event)"
      />
    </template>
  </div>
</template>

<style scoped>
.w5-orch {
  display: grid;
  gap: 10px;
  margin: 6px 0 4px;
}

.w5-orch.is-anchored {
  margin: 0;
}
</style>
