<script setup lang="ts">
import { ChevronRightIcon } from "lucide-vue-next";
import { computed, onMounted, ref, unref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import { request } from "@/shared/lib/api.js";
import { const_Mk } from "@/shared/lib/deepReviewContracts.js";
import { Class_Ps } from "@/shared/lib/workbenchClient.js";
import { settingsTarget } from "@/shared/lib/settingsDialogState.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbAlert from "@/shared/WbAlert.vue";
import { fn_aie } from "@/shared/lib/settingsText.js";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WorkbenchSettings from "@/shared/WorkbenchSettings.vue";
import WorkbenchApprovalRules from "@/shared/WorkbenchApprovalRules.vue";
import { useComputerUse } from "@/shared/lib/computerUseApi.js";
import WorkbenchBrowserSettings from "@/shared/WorkbenchBrowserSettings.vue";
import ComputerUseSettings from "@/shared/ComputerUseSettings.vue";
import PolicyDiagnostics from "@/shared/PolicyDiagnostics.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import { fn_browserEnabled2 } from "@/shared/lib/workbenchSettings.js";

const props = defineProps({
  embedded: {
    type: Boolean
  }
});
const {
  t,
  te
} = useI18n();
const workbenchHost = useWorkbenchHost();
const state4 = ref(null);
const state5 = ref(true);
const state6 = ref(false);
const busy = ref(false);
const authError = ref(null);
const computedValue = computed(() => workbenchHost.settings.value?.account ?? {});
const models2 = computed(() => fn_aie(workbenchHost.models.value?.models, arg => arg ? te(`workbench.modelReason.${arg}`) ? t(`workbench.modelReason.${arg}`) : t('workbenchShell.page.modelUnavailable') : null));
const channels = computed(() => workbenchHost.models.value?.channels ?? []);
const availableModes = computed(() => {
  const permissionModes = workbenchHost.runnerInfo.value?.permissionModes;
  return permissionModes && permissionModes.length ? permissionModes : [...const_Mk];
});
function fn(arg) {
  const value = arg instanceof Class_Ps ? arg.body.code : 'NETWORK_ERROR',
    value2 = `workbenchChat.errors.${value}`;
  return te(`${value2}.title`) ? `${t(`${value2}.title`)}\uFF1A${t(`${value2}.reason`)} (${value})` : value;
}
async function handleClick() {
  state5.value = true;
  state6.value = false;
  const [value] = await Promise.all([workbenchHost.refreshSettings(), workbenchHost.refreshModels(), workbenchHost.refreshRunnerInfo(), workbenchHost.api.authOverview().then(value2 => {
    state4.value = value2;
  }).catch(() => {
    state4.value = null;
  })]);
  state6.value = !value;
  state5.value = false;
}
function fn2(data) {
  return data.ok ? {
    ok: true,
    data,
    error: null,
    status: 200
  } : {
    ok: false,
    error: {
      code: data.error.code,
      message: data.error.message,
      hint: data.error.hint ?? null
    },
    status: 0
  };
}
const load = arg => workbenchHost.api.approvals(arg ?? null);
const revoke = async (ruleId, projectId2) => fn2(await workbenchHost.command({
  type: 'approval.revoke',
  kind: 'rule',
  ruleId,
  ...(projectId2 ? {
    projectId: projectId2
  } : {})
}));
const revokeSite = async site => fn2(await workbenchHost.command({
  type: 'approval.revoke',
  kind: 'browser_site',
  site
}));
const addRule = async rule => fn2(await workbenchHost.command({
  type: 'approval.add',
  ...rule
}));
const rulesFrame = ref(null);
watch([settingsTarget, rulesFrame], ([target, frame]) => {
  if (target !== 'workbench-approval-rules' || !frame) return;
  settingsTarget.value = null;
  (frame.$el ?? frame).scrollIntoView({
    block: 'start'
  });
}, {
  flush: 'post',
  immediate: true
});
const sitesGroupId = `wb-sites-${useId()}`;
const siteCount = ref(null);
const approvalRules = ref(null);
const open2 = ref(false);
const fetch3 = () => request('GET', '/workbench/policies');
async function fn3(arg, arg2) {
  const value = await workbenchHost.setSetting(arg, arg2);
  if (value) {
    authError.value = fn(new Class_Ps(0, value));
  }
}
const openSession = computed(() => {
  const id = workbenchHost.activeSessionId.value,
    session = id ? workbenchHost.session(id).value : null;
  return session && session.state !== 'archived' ? { id, permissionMode: session.permissionMode ?? null } : null;
});
async function setSessionPermissionMode(mode) {
  if (!openSession.value) return;
  authError.value = null;
  const answer = await workbenchHost.command({
    type: 'session.set_permission_mode',
    sessionId: openSession.value.id,
    mode
  });
  if (!answer.ok) authError.value = fn(new Class_Ps(0, answer.error));
}
async function fn4(arg, arg2, arg3 = 'POST') {
  if (!busy.value) {
    busy.value = true;
    authError.value = null;
    try {
      await workbenchHost.api.authAction(arg, arg2, arg3);
      state4.value = await workbenchHost.api.authOverview();
      await workbenchHost.refreshSettings();
      await workbenchHost.refreshModels({
        refresh: true
      });
    } catch (error2) {
      authError.value = fn(error2);
    } finally {
      busy.value = false;
    }
  }
}
function handleSelectAuthMode(mode) {
  const value = state4.value?.modes.find(arg => arg.mode === mode);
  if (!value?.ready && mode === 'official') {
    fn4('official/login', {
      method: 'claudeai'
    });
  } else {
    if (!value?.ready && mode === 'fluxgate') {
      fn4('fluxgate/connect', {});
    } else {
      fn4('switch', {
        mode,
        confirm: true
      });
    }
  }
}
onMounted(() => {
  handleClick();
  fn_browserEnabled2(workbenchHost, useComputerUse());
});
</script>

<template>
  <div class="wb-settings-host" data-testid="workbench-settings-section">
    <div v-if="state5 &amp;&amp; !workbenchHost.settings.value" class="wb-settings-host__skeleton" role="status">
      <WbSkeleton width="180px" height="24px" />
      <WbSkeleton width="100%" height="120px" />
      <WbSkeleton width="100%" height="120px" />
    </div>
    <WbAlert v-else-if="state6" variant="danger" :description="t('workbenchShell.settings.loadFailed')">
      <template #action>
        <WbButton variant="outline" size="xs" @click="handleClick">{{ t('workbenchShell.settings.retry') }}</WbButton>
      </template>
    </WbAlert>
    <WorkbenchSettings
      v-else
      :embedded="props.embedded"
      :auth-statuses="state4?.modes ?? []"
      :current-auth-mode="state4?.currentMode ?? workbenchHost.settings.value?.machine?.['auth.mode'] ?? null"
      :models="models2"
      :channels="channels"
      :refresh-catalog="() => workbenchHost.refreshModels({ refresh: true, throttled: true })"
      :default-model="computedValue['defaults.model'] ?? null"
      :default-effort="computedValue['defaults.effort'] ?? null"
      :fallback-efforts="workbenchHost.models.value?.runnerEfforts ?? []"
      :default-permission-mode="computedValue['defaults.permissionMode'] ?? 'default'"
      :session-permission-mode="openSession?.permissionMode ?? null"
      :available-modes="availableModes"
      :allow-bypass="computedValue['permissions.allowBypass'] === true"
      :prompt-additions-enabled="computedValue['promptAdditions.enabled'] !== false"
      :prompt-additions-text="workbenchHost.runnerInfo.value?.promptPreview ?? ''"
      :suggestions-enabled="computedValue['suggestions.enabled'] === true"
      :custom-instructions="computedValue.customInstructions ?? ''"
      :rules-available="false"
      :catalog-available="workbenchHost.models.value?.models !== null &amp;&amp; workbenchHost.models.value !== null"
      :busy="busy"
      :auth-error="authError"
      @select-auth-mode="handleSelectAuthMode"
      @clear-auth-mode="fn4('logout', { mode: $event })"
      @save-anthropic-key="fn4('anthropic-key', { key: $event })"
      @clear-anthropic-key="fn4('anthropic-key', null, 'DELETE')"
      @set-default-model="(arg, arg2) => { fn3('defaults.model', arg); fn3('defaults.effort', arg2); }"
      @set-default-effort="fn3('defaults.effort', $event)"
      @set-default-permission-mode="fn3('defaults.permissionMode', $event)"
      @set-session-permission-mode="setSessionPermissionMode"
      @set-allow-bypass="fn3('permissions.allowBypass', $event)"
      @set-prompt-additions-enabled="fn3('promptAdditions.enabled', $event)"
      @set-suggestions-enabled="fn3('suggestions.enabled', $event)"
      @set-custom-instructions="fn3('customInstructions', $event)"
    />
    <WbFrame
      v-if="!state6 &amp;&amp; (!state5 || workbenchHost.settings.value)"
      ref="rulesFrame"
      panel-padding="md"
      class="wb-settings-host__frame"
      data-testid="workbench-approval-rules"
    >
      <WorkbenchApprovalRules
        ref_key="approvalRules"
        ref="approvalRules"
        :sites-group-id="sitesGroupId"
        :load="load"
        :revoke="revoke"
        :add="addRule"
        :projects="workbenchHost.projects.value"
        :revoke-site="revokeSite"
        @site-count="siteCount = $event"
      />
    </WbFrame>
    <WbFrame
      v-if="!state6 &amp;&amp; (!state5 || workbenchHost.settings.value)"
      panel-padding="md"
      class="wb-settings-host__frame wb-settings-host__browser-frame"
      data-testid="workbench-browser-settings"
    >
      <WorkbenchBrowserSettings
        :site-count="siteCount"
        :sites-group-id="sitesGroupId"
        @open-sites="approvalRules?.openSites()"
      />
    </WbFrame>
    <div
      v-if="!state6 &amp;&amp; (!state5 || workbenchHost.settings.value)"
      class="wb-settings-host__block"
      data-testid="workbench-computer-use-settings"
    >
      <ComputerUseSettings />
    </div>
    <WbFrame
      v-if="!state6 &amp;&amp; (!state5 || workbenchHost.settings.value)"
      panel-padding="md"
      class="wb-settings-host__frame"
      data-testid="workbench-policy-diagnostics"
    >
      <WbCollapsible v-model:open="open2">
        <div v-if="open2" class="wb-settings-host__policy-body">
          <PolicyDiagnostics :fetch="fetch3" />
        </div>
        <template #trigger="{ open: open3, toggle, panelId }">
          <button
            type="button"
            class="wb-settings-host__toggle"
            :aria-expanded="open3"
            :aria-controls="panelId"
            data-policy-toggle=""
            @click="toggle"
          >
            <span>{{ t('workbenchW5.policy.title') }}</span>
            <ChevronRightIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
          </button>
        </template>
      </WbCollapsible>
    </WbFrame>
  </div>
</template>

<style scoped>
.wb-settings-host {
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.wb-settings-host__skeleton {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.wb-settings-host__block {
  min-width: 0;
}

.wb-settings-host__block :deep(.cu-settings) {
  margin: 0;
  max-width: none;
}

.wb-settings-host__browser-frame :deep(.wb-browser-settings) {
  color: var(--wb-fg-1);
  max-width: none;
}

.wb-settings-host__toggle {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-0);
  cursor: pointer;
  display: flex;
  font-family: inherit;
  font-size: var(--wb-text-base);
  font-weight: 600;
  justify-content: space-between;
  min-height: 32px;
  outline: none;
  padding: 2px 4px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
  width: 100%;
}

.wb-settings-host__toggle:hover {
  background: var(--wb-bg-hover);
}

.wb-settings-host__toggle:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-settings-host__toggle svg {
  color: var(--wb-fg-3);
  transition: transform var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-settings-host__toggle[aria-expanded=true] svg {
  transform: rotate(90deg);
}

.wb-settings-host__policy-body {
  padding-top: 12px;
}

@media (prefers-reduced-motion:reduce) {
  .wb-settings-host__toggle,
  .wb-settings-host__toggle svg {
    transition: none;
  }
}
</style>
