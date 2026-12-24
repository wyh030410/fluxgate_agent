<script setup lang="ts">
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import WorkbenchMessage from "@/workbench/WorkbenchMessage.vue";
import WorkbenchThinking from "@/workbench/WorkbenchThinking.vue";
import WorkbenchTurnLine from "@/workbench/WorkbenchTurnLine.vue";
import WorkbenchToolCard from "@/workbench/WorkbenchToolCard.vue";
import WorkbenchToolGroup from "@/workbench/WorkbenchToolGroup.vue";
import WorkbenchErrorCard from "@/workbench/WorkbenchErrorCard.vue";

defineProps({
  row: {},
  mode: {},
  depth: {
    default: 0
  },
  announceError: {
    type: Boolean,
    default: true
  },
  actionableTurnId: {
    default: null
  }
});
const emit = defineEmits(['recover', 'turnAction', 'openLink', 'copy']);
const {
  t
} = useI18n();
</script>

<template>
  <WorkbenchToolGroup
    v-if="row.kind === 'group'"
    :tools="row.tools"
    :approvals="row.approvals ?? null"
    @copy="emit('copy', $event)"
  />
  <WorkbenchToolCard
    v-else-if="row.kind === 'tool'"
    :item="row.tool"
    :child-count="row.childCount"
    :default-expanded="mode === 'verbose'"
    :approval="row.approval?.item ?? null"
    :approval-expired="row.approval?.expired ?? false"
    @copy="emit('copy', $event)"
  >
    <template v-if="row.children.length" #children>
      <ol class="wb-row-children">
        <li v-for="row2 in row.children" :key="row2.key">
          <WorkbenchTranscriptRow
            :row="row2"
            :mode="mode"
            :depth="depth + 1"
            :actionable-turn-id="actionableTurnId"
            @recover="(arg, arg2) => emit('recover', arg, arg2)"
            @turn-action="(arg, arg2) => emit('turnAction', arg, arg2)"
            @open-link="(arg, arg2) => emit('openLink', arg, arg2)"
            @copy="emit('copy', $event)"
          />
        </li>
      </ol>
    </template>
  </WorkbenchToolCard>
  <WorkbenchThinking v-else-if="row.kind === 'thinking'" :item="row.item" :seconds="row.seconds" />
  <WorkbenchErrorCard
    v-else-if="row.item.type === 'error'"
    :item="row.item"
    :announce="announceError"
    @recover="emit('recover', row.item, $event)"
    @copy="emit('copy', $event)"
  />
  <slot v-else-if="row.item.type === 'permission'" name="permission" :item="row.item">
    <p class="wb-row-permission" data-testid="workbench-permission-fallback">{{ row.item.title || t('workbenchChat.transcript.permissionPending') }}</p>
  </slot>
  <WorkbenchTurnLine
    v-else-if="row.item.type === 'turn'"
    :item="row.item"
    :actionable="row.item.id === actionableTurnId"
    @action="emit('turnAction', $event, row.item)"
  />
  <WorkbenchMessage
    v-else
    :item="row.item"
    :nested="depth > 0"
    @copy="emit('copy', $event)"
    @open-link="(arg, arg2) => emit('openLink', arg, arg2)"
  />
</template>

<style scoped>
.wb-row-children {
  display: grid;
  gap: 6px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-row-children>li {
  min-width: 0;
}

.wb-row-permission {
  color: var(--wb-warning-fg);
  font-size: 13.5px;
  margin: 0;
}
</style>
