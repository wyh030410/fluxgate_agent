<script>
import { TerminalIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import { fn_Lt, workbenchSshProvisionText } from "@/ssh/lib/provisionState.js";

const const_Fs = ['policy_loading', 'user_settings_broken', 'hooks_disabled_all', 'hooks_managed_only', 'hooks_strict_plugin_only', 'id_conflict', 'schema_error', 'command_invalid', 'cooldown'];
const const_zs = ['local_sessions_disabled', 'ssh_sessions_disabled', 'no_openssh_client'];
function fn_Ws(arg) {
  const value = const_Fs.includes(arg.grayReason ?? '') ? arg.grayReason : 'command_invalid',
    seconds = Math.max(1, Math.ceil((arg.cooldownRemainingMs || 0) / 1000));
  return {
    id: arg.id,
    labelKey: arg.actionKind === 'create_another' ? `${workbenchSshProvisionText}.host_command.create_another_label` : `${workbenchSshProvisionText}.host_command.create_label`,
    labelParams: {
      name: arg.name
    },
    managedBadgeKey: arg.source !== 'user' ? `${workbenchSshProvisionText}.badge.managed` : null,
    disabled: arg.gray,
    grayReasonKey: arg.gray ? `${workbenchSshProvisionText}.host_command.gray.${value}` : null,
    grayParams: {
      name: arg.name,
      id: arg.id,
      file: arg.sourceLabel ?? '~/.claude/settings.json',
      seconds
    },
    requiresConfirm: arg.requiresHourlyConfirm,
    confirmDialogTitleKey: `${workbenchSshProvisionText}.host_command.hourly_confirm.title`,
    confirmDialogBodyKey: `${workbenchSshProvisionText}.host_command.hourly_confirm.body`,
    confirmParams: {
      name: arg.name,
      command: arg.command,
      count: arg.runsInLastHour,
      threshold: arg.hourlyConfirmThreshold
    }
  };
}
</script>

<script setup>
const {
  t
} = useI18n();
const props = defineProps({
  items: {
    type: Array,
    default: () => []
  },
  hiddenReason: {
    type: String,
    default: null
  },
  activeRun: {
    type: Object,
    default: null
  },
  windowsWrapperExample: {
    type: String,
    default: ''
  }
});
const emit = defineEmits(['run-command', 'cancel-run']);
const state = ref(null);
const ariaExpanded = ref(false);
const computedValue = computed(() => props.hiddenReason ? `workbench.ssh_provision.host_command.hidden.${const_zs.includes(props.hiddenReason) ? props.hiddenReason : 'no_openssh_client'}` : null);
const computedValue2 = computed(() => props.activeRun?.costWarning ? fn_Lt(props.activeRun.costWarning) : null);
function fn(arg) {
  return fn_Ws(arg);
}
function fn2(value) {
  const value2 = fn(value);
  if (!value2.disabled) {
    if (value2.requiresConfirm) {
      state.value = value;
      return;
    }
    emit('run-command', {
      entryId: value.id,
      confirmedCommand: false
    });
  }
}
function fn3(arg) {
  state.value = null;
  emit('run-command', {
    entryId: arg.id,
    confirmedCommand: true
  });
}
</script>

<template>
  <section class="ssh-hc-panel">
    <h3 class="ssh-hc-heading">{{ t('workbench.ssh_provision.host_command.section_title') }}</h3>
    <WbAlert v-if="computedValue" variant="info" role="status" :description="t(computedValue)" />
    <WbFrame v-else-if="items.length" panel-padding="sm">
      <ul class="ssh-hc-list">
        <li v-for="item in items" :key="item.id" class="ssh-hc-row">
          <div class="ssh-hc-main">
            <div class="ssh-hc-title-row">
              <TerminalIcon :size="15" :stroke-width="1.75" class="ssh-hc-icon" aria-hidden="true" />
              <span class="ssh-hc-label">{{ t(fn(item).labelKey, fn(item).labelParams) }}</span>
              <WbBadge v-if="fn(item).managedBadgeKey" size="sm" variant="secondary">{{ t(fn(item).managedBadgeKey) }}</WbBadge>
            </div>
            <p v-if="item.currentConnection" class="ssh-hc-meta ssh-mono">{{ t('workbench.ssh_provision.host_command.current_host', { host: item.currentConnection.sshHost }) }}</p>
            <p v-if="item.earlierConnections &amp;&amp; item.earlierConnections.length" class="ssh-hc-meta">{{ t('workbench.ssh_provision.host_command.earlier_hosts_count', { count: item.earlierConnections.length }) }}</p>
            <p v-if="fn(item).grayReasonKey" class="ssh-hc-gray-reason">{{ t(fn(item).grayReasonKey, fn(item).grayParams) }}</p>
          </div>
          <WbTooltip
            :disabled="!fn(item).grayReasonKey"
            :text="fn(item).grayReasonKey ? t(fn(item).grayReasonKey, fn(item).grayParams) : ''"
          >
            <span class="ssh-hc-btn-wrap">
              <WbButton
                size="sm"
                variant="secondary"
                :disabled="fn(item).disabled || !!(activeRun &amp;&amp; activeRun.status === 'running')"
                @click="fn2(item)"
              >{{ t(fn(item).labelKey, fn(item).labelParams) }}</WbButton>
            </span>
          </WbTooltip>
        </li>
      </ul>
    </WbFrame>
    <WbAlertDialog
      :open="!!state"
      :title="t('workbench.ssh_provision.host_command.hourly_confirm.title')"
      :description="state ? t('workbench.ssh_provision.host_command.hourly_confirm.body', fn(state).confirmParams) : ''"
      variant="default"
      :cancel-label="t('workbench.ssh_provision.host_command.hourly_confirm.cancel')"
      :confirm-label="t('workbench.ssh_provision.host_command.hourly_confirm.confirm')"
      @update:open="$event || (state = null);"
      @cancel="state = null"
      @confirm="$event => state &amp;&amp; fn3(state)"
    >
      <pre v-if="state" class="ssh-hc-code ssh-mono">{{ state.command }}</pre>
    </WbAlertDialog>
    <WbAlert v-if="activeRun &amp;&amp; activeRun.status === 'running'" variant="info" role="status">
      <template #icon>
        <WbSpinner :size="15" />
      </template>
      <template #action>
        <WbButton size="xs" variant="secondary" @click="emit('cancel-run', activeRun.runId)">{{ t('workbench.ssh_provision.host_command.cancel_run') }}</WbButton>
      </template>
      <span>{{ t('workbench.ssh_provision.host_command.running_title', { name: activeRun.entryName }) }}</span>
      <p class="ssh-hc-meta">{{ t('workbench.ssh_provision.host_command.running_hint') }}</p>
    </WbAlert>
    <WbAlert
      v-if="activeRun &amp;&amp; (activeRun.status === 'failed' || activeRun.status === 'cancelled')"
      variant="danger"
      role="alert"
    >
      <p class="ssh-hc-error-title">{{ t(`workbench.ssh_provision.host_command.failure.${activeRun.failureCode || 'COMMAND_EXIT_NONZERO'}`) }}</p>
      <div v-if="activeRun.lastStderrLine" class="ssh-hc-details">
        <WbButton
          size="xs"
          variant="outline"
          :aria-expanded="ariaExpanded"
          @click="ariaExpanded = !ariaExpanded"
        >{{ t('workbench.ssh_provision.host_command.view_details') }}</WbButton>
        <pre v-if="ariaExpanded" class="ssh-hc-code ssh-mono">{{ activeRun.lastStderrLine }}</pre>
      </div>
    </WbAlert>
    <WbAlert v-if="computedValue2" variant="warning" :title="t(computedValue2.titleKey)" role="alert">
      <p class="ssh-hc-text">{{ t(computedValue2.reasonKey, computedValue2.params) }}</p>
      <p class="ssh-hc-text">{{ t(computedValue2.cleanupKey, computedValue2.params) }}</p>
      <p class="ssh-hc-meta">{{ t(computedValue2.cloudReservationKey) }}</p>
    </WbAlert>
    <WbCollapsible
      v-if="windowsWrapperExample"
      :title="t('workbench.ssh_provision.host_command.windows_wrapper.title')"
    >
      <div class="ssh-hc-wrapper-body">
        <p class="ssh-hc-text">{{ t('workbench.ssh_provision.host_command.windows_wrapper.explain') }}</p>
        <pre class="ssh-hc-code ssh-mono">{{ windowsWrapperExample }}</pre>
      </div>
    </WbCollapsible>
  </section>
</template>

<style scoped>
.ssh-hc-panel {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ssh-hc-heading {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  margin: 0;
}

.ssh-hc-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.ssh-hc-row {
  align-items: flex-start;
  display: flex;
  gap: 12px;
  justify-content: space-between;
}

.ssh-hc-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.ssh-hc-title-row {
  align-items: center;
  display: flex;
  gap: 8px;
}

.ssh-hc-icon {
  color: var(--wb-fg-2);
  flex-shrink: 0;
}

.ssh-hc-label {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 500;
}

.ssh-hc-meta {
  color: var(--wb-fg-3);
}

.ssh-hc-gray-reason,
.ssh-hc-meta {
  font-size: var(--wb-text-xs);
  margin: 0;
}

.ssh-hc-gray-reason {
  color: var(--wb-warning-fg);
}

.ssh-hc-btn-wrap {
  display: inline-flex;
  flex-shrink: 0;
}

.ssh-hc-error-title {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-sm);
  margin: 0;
}

.ssh-hc-details {
  align-items: flex-start;
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 6px;
}

.ssh-hc-text {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  margin: 0;
}

.ssh-hc-wrapper-body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-top: 6px;
}

.ssh-hc-code {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  font-size: var(--wb-text-xs);
  margin: 0;
  overflow-x: auto;
  padding: 8px 10px;
}

.ssh-mono {
  font-family: var(--font-mono,ui-monospace,monospace);
}
</style>
