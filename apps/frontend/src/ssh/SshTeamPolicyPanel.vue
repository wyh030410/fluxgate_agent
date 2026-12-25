<script>
import { computed, reactive, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbBlocked from "@/shared/WbBlocked.vue";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";

const const_Bs = ['non_ssh_proxy_command', 'allowlist_not_bash_restriction', 'allowlist_not_egress_firewall', 'jump_host_can_run_sessions'];
</script>

<script setup>
const {
  t
} = useI18n();
const props = defineProps({
  overview: {
    type: Object,
    required: true
  },
  routeCheckResult: {
    type: Object,
    default: null
  }
});
const emit = defineEmits(['save-worktree', 'check-route']);
const state = reactive({});
const modelValue = ref('');
const computedValue = computed(() => (props.routeCheckResult?.notices ?? ['allowlist_not_bash_restriction', 'allowlist_not_egress_firewall', ...(props.overview.sshSessions?.allowlistRestricted ? ['jump_host_can_run_sessions'] : [])]).filter(notice => const_Bs.includes(notice)).map(item => `workbench.ssh_provision.team.notice.${item}`));
</script>

<template>
  <section class="ssh-team-panel">
    <h3 class="ssh-team-heading">{{ t('workbench.ssh_provision.team.section_title') }}</h3>
    <WbAlert
      v-if="overview.allEnvironmentsBlocked"
      variant="danger"
      role="alert"
      :description="t('workbench.ssh_provision.team.all_blocked_banner')"
    />
    <WbAlert
      v-else-if="overview.localSessions?.disabled"
      variant="warning"
      role="status"
      :description="t('workbench.ssh_provision.team.local_disabled_banner')"
    />
    <WbFrame :title="t('workbench.ssh_provision.team.ssh_configs_title')" panel-padding="sm">
      <p v-if="!overview.sshConfigs?.length" class="ssh-team-empty">{{ t('workbench.ssh_provision.team.ssh_configs_empty') }}</p>
      <ul v-else class="ssh-team-list">
        <li v-for="sshConfig in overview.sshConfigs" :key="sshConfig.id" class="ssh-team-item">
          <div class="ssh-team-item-head">
            <div class="ssh-team-item-title">
              <strong>{{ sshConfig.name }}</strong>
              <WbBadge size="sm" variant="secondary">{{ sshConfig.managed ? t('workbench.ssh_provision.badge.managed') : t('workbench.ssh_provision.badge.user') }}</WbBadge>
              <WbBadge v-if="sshConfig.readonlyFields" size="sm" variant="outline">{{ t('workbench.ssh_provision.badge.readonly') }}</WbBadge>
              <WbBadge size="sm" :variant="sshConfig.allowedByPolicy ? 'success' : 'danger'">{{ sshConfig.allowedByPolicy ? t('workbench.ssh_provision.badge.allowed') : t('workbench.ssh_provision.badge.blocked') }}</WbBadge>
            </div>
            <span class="ssh-mono ssh-team-meta">{{ t('workbench.ssh_provision.team.effective_user', { user: sshConfig.effectiveUser, host: sshConfig.effectiveHostname, port: sshConfig.effectivePort }) }}</span>
          </div>
          <p v-if="sshConfig.managed" class="ssh-team-hint">{{ t('workbench.ssh_provision.team.managed_readonly_hint') }}</p>
          <WbField
            v-if="sshConfig.canEditWorktreeFolder"
            :label="t('workbench.ssh_provision.team.worktree_label')"
          >
            <div class="ssh-team-wt-row">
              <WbInput
                v-model="state[sshConfig.id]"
                type="text"
                size="sm"
                class="ssh-mono ssh-team-grow"
                :placeholder="sshConfig.worktreeFolder || t('workbench.ssh_provision.team.worktree_placeholder')"
              />
              <WbButton
                size="sm"
                variant="secondary"
                @click="emit('save-worktree', { configId: sshConfig.id, worktreeFolder: state[sshConfig.id] ?? '' })"
              >{{ t('workbench.ssh_provision.team.worktree_save') }}</WbButton>
            </div>
          </WbField>
          <p v-else class="ssh-team-hint">{{ t('workbench.ssh_provision.team.worktree_locked') }}</p>
        </li>
      </ul>
    </WbFrame>
    <WbFrame :title="t('workbench.ssh_provision.team.allowlist_title')" panel-padding="sm">
      <div class="ssh-team-block">
        <p v-if="overview.sshSessions?.disabled" class="ssh-team-meta">{{ t('workbench.ssh_provision.team.allowlist_disabled') }}</p>
        <p v-else-if="!overview.sshSessions?.allowlistRestricted" class="ssh-team-meta">{{ t('workbench.ssh_provision.team.allowlist_unrestricted') }}</p>
        <div v-else class="ssh-team-patterns">
          <p class="ssh-team-meta">{{ t('workbench.ssh_provision.team.allowlist_patterns', { source: overview.sshSessions.allowlistSourceLabel || overview.sshSessions.allowlistSource || 'machine' }) }}</p>
          <div class="ssh-team-chips">
            <code
              v-for="allowlistPattern in overview.sshSessions.allowlistPatterns"
              :key="allowlistPattern"
              class="ssh-team-chip ssh-mono"
            >{{ allowlistPattern }}</code>
          </div>
        </div>
        <WbField :label="t('workbench.ssh_provision.team.check_route_title')">
          <div class="ssh-team-wt-row">
            <WbInput
              v-model="modelValue"
              type="text"
              size="sm"
              class="ssh-mono ssh-team-grow"
              :placeholder="t('workbench.ssh_provision.team.check_route_placeholder')"
            />
            <WbBlocked :reason="modelValue.trim() ? '' : t('workbench.ssh_provision.team.check_route_blocked')">
              <WbButton
                size="sm"
                variant="secondary"
                :disabled="!modelValue.trim()"
                @click="emit('check-route', modelValue.trim())"
              >{{ t('workbench.ssh_provision.team.check_route_btn') }}</WbButton>
            </WbBlocked>
          </div>
        </WbField>
        <div v-if="routeCheckResult" class="ssh-team-route-result">
          <ul class="ssh-team-hop-list">
            <li v-for="(jump, index) in routeCheckResult.jumps" :key="index" class="ssh-team-hop">
              <span>{{ t('workbench.ssh_provision.team.hop_jump', { host: jump.host, resolved: jump.resolvedHostname }) }}</span>
              <WbBadge size="sm" :variant="jump.allowed ? 'success' : 'danger'">{{ jump.allowed ? t('workbench.ssh_provision.badge.allowed') : t('workbench.ssh_provision.badge.blocked') }}</WbBadge>
            </li>
            <li v-if="routeCheckResult.target" class="ssh-team-hop">
              <span>{{ t('workbench.ssh_provision.team.hop_target', { host: routeCheckResult.target.destination, resolved: routeCheckResult.target.resolvedHostname }) }}</span>
              <WbBadge size="sm" :variant="routeCheckResult.target.allowed ? 'success' : 'danger'">{{ routeCheckResult.target.allowed ? t('workbench.ssh_provision.badge.allowed') : t('workbench.ssh_provision.badge.blocked') }}</WbBadge>
            </li>
          </ul>
          <p v-if="routeCheckResult.errorMessage" class="ssh-team-error">{{ routeCheckResult.errorMessage }}</p>
        </div>
        <ul class="ssh-team-notices">
          <li v-for="item in computedValue" :key="item">{{ t(item) }}</li>
        </ul>
      </div>
    </WbFrame>
  </section>
</template>

<style scoped>
.ssh-team-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ssh-team-heading {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  margin: 0;
}

.ssh-team-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ssh-team-empty,
.ssh-team-hint,
.ssh-team-meta {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  margin: 0;
}

.ssh-team-hop-list,
.ssh-team-list,
.ssh-team-notices {
  display: flex;
  flex-direction: column;
  gap: 10px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.ssh-team-item {
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-bottom: 10px;
}

.ssh-team-item:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.ssh-team-item-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ssh-team-item-title {
  align-items: center;
  color: var(--wb-fg-0);
  display: flex;
  flex-wrap: wrap;
  font-size: var(--wb-text-sm);
  gap: 6px;
}

.ssh-team-wt-row {
  align-items: center;
  display: flex;
  gap: 8px;
  width: 100%;
}

.ssh-team-grow {
  flex: 1;
  min-width: 0;
}

.ssh-team-patterns {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ssh-team-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ssh-team-chip {
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-xs);
  padding: 2px 6px;
}

.ssh-team-chip,
.ssh-team-hop {
  background: var(--wb-bg-subtle);
  color: var(--wb-fg-1);
  font-size: var(--wb-text-xs);
}

.ssh-team-hop {
  align-items: center;
  border-radius: var(--wb-radius-sm);
  display: flex;
  gap: 8px;
  justify-content: space-between;
  padding: 6px 8px;
}

.ssh-team-error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs);
  margin: 6px 0 0;
}

.ssh-team-notices {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  gap: 4px;
}

.ssh-mono {
  font-family: var(--font-mono,ui-monospace,monospace);
}
</style>
