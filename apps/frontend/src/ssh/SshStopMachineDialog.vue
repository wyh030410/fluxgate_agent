<script>
import { CircleCheckIcon, CircleIcon, ServerOffIcon } from "lucide-vue-next";
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import { fn_Lt, workbenchSshProvisionText } from "@/ssh/lib/provisionState.js";

const const_Hs = ['find_sessions', 'archive_sessions', 'replace_or_remove_entry', 'delete_other_connections', 'restart_app', 'delete_with_tool'];
function fn_Gs(arg) {
  return {
    titleKey: `${workbenchSshProvisionText}.deactivate.title`,
    subtitleKey: `${workbenchSshProvisionText}.deactivate.subtitle`,
    params: {
      host: arg.sshHost,
      count: arg.activeSessions.length
    },
    steps: arg.steps.map(step => {
      const value = const_Hs.includes(step.id) ? step.id : 'find_sessions';
      return {
        step: step.step,
        id: step.id,
        labelKey: `${workbenchSshProvisionText}.deactivate.step.${value}`,
        completed: step.completed
      };
    }),
    archiveActionKey: `${workbenchSshProvisionText}.deactivate.action.archive_all`,
    deleteConnectionKey: `${workbenchSshProvisionText}.deactivate.action.remove_local_connection`,
    cloudStopDisabledKey: `${workbenchSshProvisionText}.deactivate.action.cloud_stop_reserved`,
    cloudStopTooltipKey: `${workbenchSshProvisionText}.cost_warning.cloud_reservation_gray`,
    costWarning: fn_Lt(arg.costWarning)
  };
}
</script>

<script setup>
const {
  t
} = useI18n();
const props = defineProps({
  plan: {
    type: Object,
    required: true
  },
  busy: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['archive-sessions', 'remove-connection', 'close']);
const computedValue = computed(() => fn_Gs(props.plan));
function handleUpdateOpen(arg) {
  if (!arg && !props.busy) {
    emit('close');
  }
}
</script>

<template>
  <WbDialog
    :open="true"
    :title="t(computedValue.titleKey)"
    :description="t(computedValue.subtitleKey, computedValue.params)"
    size="md"
    :close-label="t('workbench.ssh_provision.deactivate.action.close')"
    @update:open="handleUpdateOpen"
  >
    <template #footer>
      <WbTooltip :text="t(computedValue.cloudStopTooltipKey)">
        <span class="ssh-stop-tip-wrap">
          <WbButton size="sm" variant="secondary" disabled="">{{ t(computedValue.cloudStopDisabledKey) }}</WbButton>
        </span>
      </WbTooltip>
      <WbButton
        v-if="plan.activeSessions.length"
        size="sm"
        variant="secondary"
        :disabled="busy"
        @click="emit('archive-sessions')"
      >{{ t(computedValue.archiveActionKey) }}</WbButton>
      <WbButton
        v-if="plan.connectionId"
        size="sm"
        variant="destructive"
        :loading="busy"
        @click="emit('remove-connection')"
      >{{ t(computedValue.deleteConnectionKey) }}</WbButton>
      <WbButton size="sm" variant="default" :disabled="busy" @click="emit('close')">{{ t('workbench.ssh_provision.deactivate.action.close') }}</WbButton>
    </template>
    <div class="ssh-stop-dialog">
      <div class="ssh-stop-head-meta">
        <ServerOffIcon :size="16" :stroke-width="1.75" aria-hidden="true" />
        <h4 class="ssh-stop-sec-title">{{ t('workbench.ssh_provision.deactivate.active_sessions_label', computedValue.params) }}</h4>
      </div>
      <div class="ssh-stop-sessions">
        <p v-if="!plan.activeSessions.length" class="ssh-stop-empty">{{ t('workbench.ssh_provision.deactivate.no_active_sessions') }}</p>
        <WbFrame v-else panel-padding="sm">
          <ul class="ssh-stop-session-list">
            <li
              v-for="activeSession in plan.activeSessions"
              :key="activeSession.sessionId"
              class="ssh-stop-session-item"
            >
              <span>{{ activeSession.title }}</span>
              <span class="ssh-mono ssh-stop-host">{{ activeSession.sshHost }}</span>
            </li>
          </ul>
        </WbFrame>
      </div>
      <ol class="ssh-stop-steps">
        <li
          v-for="step in computedValue.steps"
          :key="step.id"
          class="ssh-stop-step"
          :class="{ 'is-done': step.completed }"
        >
          <CircleCheckIcon
            v-if="step.completed"
            :size="14"
            :stroke-width="1.75"
            class="ssh-stop-check"
            aria-hidden="true"
          />
          <CircleIcon v-else :size="14" :stroke-width="1.75" class="ssh-stop-circle" aria-hidden="true" />
          <span>{{ t(step.labelKey) }}</span>
        </li>
      </ol>
      <WbAlert variant="warning" :title="t(computedValue.costWarning.titleKey)">
        <p class="ssh-stop-cost-text">{{ t(computedValue.costWarning.reasonKey, computedValue.costWarning.params) }}</p>
        <p class="ssh-stop-cost-text">{{ t(computedValue.costWarning.cleanupKey, computedValue.costWarning.params) }}</p>
      </WbAlert>
    </div>
  </WbDialog>
</template>

<style scoped>
.ssh-stop-dialog {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ssh-stop-head-meta {
  align-items: center;
  color: var(--wb-fg-1);
  display: flex;
  gap: 8px;
}

.ssh-stop-sec-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 600;
  margin: 0;
}

.ssh-stop-empty {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin: 0;
}

.ssh-stop-session-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.ssh-stop-session-item {
  color: var(--wb-fg-1);
  display: flex;
  font-size: var(--wb-text-sm);
  gap: 8px;
  justify-content: space-between;
}

.ssh-stop-host {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.ssh-stop-steps {
  display: flex;
  flex-direction: column;
  gap: 6px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.ssh-stop-step {
  align-items: flex-start;
  color: var(--wb-fg-2);
  display: flex;
  font-size: var(--wb-text-sm);
  gap: 8px;
}

.ssh-stop-step.is-done {
  color: var(--wb-fg-0);
}

.ssh-stop-check {
  color: var(--wb-success);
  flex-shrink: 0;
  margin-top: 2px;
}

.ssh-stop-circle {
  color: var(--wb-fg-3);
  flex-shrink: 0;
  margin-top: 2px;
}

.ssh-stop-cost-text {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  margin: 0;
}

.ssh-stop-tip-wrap {
  display: inline-flex;
}

.ssh-mono {
  font-family: var(--font-mono,ui-monospace,monospace);
}
</style>
