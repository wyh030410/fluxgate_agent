<script setup lang="ts">
import { XIcon } from "lucide-vue-next";
import { ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbActionCard from "@/workbench/WbActionCard.vue";

defineProps({
  task: {},
  archived: {
    type: Boolean
  },
  pending: {
    type: Boolean
  }
});
defineEmits(['openSession', 'start', 'here', 'dismiss']);
const {
  t,
  te
} = useI18n();
const isExpanded = ref(false);
function fn(arg) {
  const value = `workbenchPerm.permissionModes.${arg ?? 'default'}`;
  return te(value) ? t(value) : arg ?? '';
}
</script>

<template>
  <WbActionCard
    size="half"
    :title="te('wbInteg.newSessionHeader') ? t('wbInteg.newSessionHeader') : '新建会话'"
    card-test-id="workbench-offered-task"
    class="wb-offered-task"
  >
    <template #body>
      <div class="wb-offered-task__top">
        <strong class="wb-offered-task__title">{{ task.title }}</strong>
        <WbTooltip v-if="!task.newSessionId" :text="t('wbInteg.dismiss')">
          <WbButton
            variant="ghost"
            size="icon-xs"
            class="wb-offered-task__close"
            :disabled="archived || pending"
            :aria-label="t('wbInteg.dismiss')"
            data-testid="workbench-offered-task-dismiss"
            @click="$emit('dismiss', task.taskId)"
          >
            <XIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
          </WbButton>
        </WbTooltip>
      </div>
      <p class="wb-offered-task__desc" :class="{ 'is-expanded': isExpanded }">{{ task.prompt }}</p>
      <div v-if="isExpanded" class="wb-offered-task__details" data-testid="workbench-offered-task-options-panel">
        <p class="wb-offered-task__meta">{{ t(task.newSessionId ? 'wbInteg.taskStarted' : 'wbInteg.taskMode', { mode: fn(task.permissionMode) }) }}</p>
      </div>
      <p v-if="task.error" class="wb-offered-task__error" role="alert">{{ task.error }}</p>
    </template>
    <template #footer-left>
      <WbButton
        v-if="!task.newSessionId"
        variant="ghost"
        size="sm"
        class="wb-offered-task__opt-btn"
        :aria-expanded="isExpanded ? 'true' : 'false'"
        data-testid="workbench-offered-task-options"
        @click="isExpanded = !isExpanded"
      >{{ te('wbInteg.options') ? t('wbInteg.options') : '选项' }}</WbButton>
      <span v-else class="wb-offered-task__started-note">{{ t('wbInteg.taskStarted', { mode: fn(task.permissionMode) }) }}</span>
    </template>
    <template #footer-right>
      <WbButton
        v-if="task.newSessionId"
        variant="secondary"
        size="sm"
        data-testid="workbench-offered-task-open"
        @click="$emit('openSession', task.newSessionId)"
      >{{ t('wbInteg.openTask') }}</WbButton>
      <template v-else>
        <WbButton
          v-if="task.mode === 'ask'"
          variant="ghost"
          size="sm"
          :disabled="archived || pending"
          data-testid="workbench-offered-task-here"
          @click="$emit('here', task.prompt)"
        >{{ t('wbInteg.here') }}</WbButton>
        <WbButton
          variant="default"
          size="sm"
          :disabled="archived || pending"
          data-testid="workbench-offered-task-start"
          @click="$emit('start', task.taskId)"
        >{{ t('wbInteg.start') }}</WbButton>
      </template>
    </template>
  </WbActionCard>
</template>

<style scoped>
.wb-offered-task__top {
  align-items: flex-start;
  display: flex;
  gap: 10px;
  justify-content: space-between;
}

.wb-offered-task__title {
  color: var(--wb-fg-0);
  flex: 1;
  font-size: var(--wb-text-base,14px);
  font-weight: 600;
  line-height: 1.45;
  min-width: 0;
  overflow-wrap: anywhere;
}

.wb-offered-task__close {
  color: var(--wb-fg-3);
  flex-shrink: 0;
  margin: -3px -4px 0 0;
}

.wb-offered-task__desc {
  color: var(--wb-fg-3);
  display: -webkit-box;
  font-size: var(--wb-text-sm,13px);
  -webkit-line-clamp: 2;
  line-height: 1.5;
  margin: 6px 0 0;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}

.wb-offered-task__desc.is-expanded {
  display: block;
  -webkit-line-clamp: unset;
  white-space: pre-wrap;
}

.wb-offered-task__details {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  margin-top: 10px;
  padding: 8px 10px;
}

.wb-offered-task__meta {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

.wb-offered-task__started-note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
}

.wb-offered-task__opt-btn {
  color: var(--wb-fg-2);
  margin-left: -6px;
}

.wb-offered-task__error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs,12px);
  margin: 8px 0 0;
}
</style>
