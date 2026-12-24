<script setup lang="ts">
import { ChevronRightIcon } from "lucide-vue-next";
import { onBeforeUnmount, onMounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import { createWorkbenchFetch, fn_sshClient } from "@/ssh/lib/sshApi.js";
import { fn_sshProvision } from "@/ssh/lib/provisionApi.js";
import SshRemoteHost from "@/ssh/SshRemoteHost.vue";
import SshHostCommandRunner from "@/ssh/SshHostCommandRunner.vue";
import SshTeamPolicyPanel from "@/ssh/SshTeamPolicyPanel.vue";
import SshStopMachineDialog from "@/ssh/SshStopMachineDialog.vue";
import SshNetworkDiag from "@/ssh/SshNetworkDiag.vue";
import SshRemoteNetworkSettings from "@/ssh/SshRemoteNetworkSettings.vue";

const props = defineProps({
  management: {
    type: Boolean
  },
  projectId: {},
  environmentId: {}
});
const emit = defineEmits(['connection', 'changed']);
const {
  t
} = useI18n();
const value = fn_sshProvision();
const overview = ref(null);
const state = ref(null);
const environments = ref([]);
const activeRun = ref(null);
const routeCheckResult = ref(null);
const plan = ref(null);
const windowsWrapperExample = ref('');
const ariaBusy = ref(false);
const state2 = ref(false);
let value2;
let value3 = true;
async function fn() {
  overview.value = await value('GET', 'overview');
  if (props.management) {
    environments.value = await fn_sshClient(createWorkbenchFetch()).listEnvironments();
  }
}
async function fn2(arg) {
  if (!ariaBusy.value) {
    ariaBusy.value = true;
    state2.value = false;
    try {
      await arg();
    } catch {
      state2.value = true;
    } finally {
      ariaBusy.value = false;
    }
  }
}
onMounted(() => fn2(async () => {
  await fn();
  if (!props.management && /Windows/i.test(navigator.userAgent)) {
    windowsWrapperExample.value = (await value('POST', 'windows-wrapper', {})).example;
  }
}));
onBeforeUnmount(() => {
  value3 = false;
  clearTimeout(value2);
});
function fn3(arg) {
  state.value = state.value === arg ? null : arg;
}
function fn4(arg) {
  return (environments.value.find(environment => environment.id === props.environmentId && environment.connectionId === arg) ?? environments.value.find(environment => environment.connectionId === arg))?.id;
}
async function fn5(value4) {
  if (value3) {
    activeRun.value = value4;
    clearTimeout(value2);
    if (value4.status === 'running') {
      value2 = setTimeout(async () => {
        try {
          const value5 = await value('GET', 'host-commands/runs/' + encodeURIComponent(value4.runId));
          if (activeRun.value === null || activeRun.value.status !== 'running' || activeRun.value.runId !== value4.runId) return;
          await fn5(value5);
        } catch {
          if (value3) {
            state2.value = true;
          }
        }
      }, 750);
    } else {
      await fn();
      if (value3 && value4.status === 'succeeded' && value4.savedConnection) {
        emit('connection', value4.savedConnection.id, value4.effectiveStartDirectory);
      }
    }
  }
}
function handleRunCommand({
  entryId,
  confirmedCommand
}) {
  return fn2(async () => {
    const value4 = await value('POST', 'host-commands/' + encodeURIComponent(entryId) + '/run', {
      confirmedCommand
    });
    if (value4.status === 'confirmation_required') {
      await fn();
    } else {
      await fn5(value4.run);
    }
  });
}
function fn6(deleteSavedConnection) {
  const connectionId = plan.value?.connectionId;
  if (connectionId) return fn2(async () => {
    await value('POST', 'machines/deactivate', {
      connectionId,
      archiveSessions: !deleteSavedConnection,
      deleteSavedConnection
    });
    plan.value = deleteSavedConnection ? null : await value('POST', 'machines/deactivate-plan', {
      connectionId
    });
    await fn();
    emit('changed');
  });
}
</script>

<template>
  <WbAlert v-if="state2" variant="danger" :description="t('workbenchSession.requestFailed')">
    <template #action>
      <WbButton size="xs" variant="outline" @click="fn2(fn)">{{ t('workbenchSession.retry') }}</WbButton>
    </template>
  </WbAlert>
  <div
    v-if="overview || management"
    class="ssh-prov"
    :class="{ 'is-management': management }"
    :aria-busy="ariaBusy"
    data-ssh-provision=""
  >
    <SshHostCommandRunner
      v-if="!management &amp;&amp; overview &amp;&amp; (overview.hostCommands.length || overview.hostCommandsHiddenReason || activeRun)"
      :items="overview.hostCommands"
      :hidden-reason="overview.hostCommandsHiddenReason"
      :active-run="activeRun"
      :windows-wrapper-example="windowsWrapperExample"
      @run-command="handleRunCommand"
      @cancel-run="fn2(async () => fn5(await value('POST', 'host-commands/runs/' + encodeURIComponent($event) + '/cancel', {})))"
    />
    <template v-if="management">
      <section
        v-for="savedConnection in overview?.savedConnections"
        :key="savedConnection.id"
        class="ssh-prov__item"
        :data-ssh-machine="savedConnection.id"
      >
        <button
          type="button"
          class="ssh-prov__head"
          :aria-expanded="state === savedConnection.id"
          @click="fn3(savedConnection.id)"
        >
          <ChevronRightIcon class="ssh-prov__chevron" :size="14" :stroke-width="1.75" aria-hidden="true" />
          <span class="ssh-prov__title">{{ savedConnection.name || savedConnection.sshHost }}</span>
          <span class="ssh-prov__sub">{{ savedConnection.sshHost }}</span>
        </button>
        <Transition name="ssh-prov-reveal">
          <div v-if="state === savedConnection.id" class="ssh-prov__body">
            <SshRemoteHost
              :connection-id="savedConnection.id"
              :environment-id="fn4(savedConnection.id)"
              management=""
            />
            <WbButton
              size="xs"
              variant="destructive-outline"
              :disabled="ariaBusy"
              data-ssh-stop-machine=""
              @click="fn2(async () => { plan = { ...(await value('POST', 'machines/deactivate-plan', { connectionId: savedConnection.id })), connectionId: savedConnection.id } })"
            >{{ t('wbWave6.stopMachine') }}</WbButton>
          </div>
        </Transition>
      </section>
      <SshStopMachineDialog
        v-if="plan"
        :plan="plan"
        :busy="ariaBusy"
        @archive-sessions="fn6(false)"
        @remove-connection="fn6(true)"
        @close="plan = null"
      />
      <section class="ssh-prov__item" data-ssh-network="">
        <button
          type="button"
          class="ssh-prov__head"
          :aria-expanded="state === 'network'"
          @click="fn3('network')"
        >
          <ChevronRightIcon class="ssh-prov__chevron" :size="14" :stroke-width="1.75" aria-hidden="true" />
          <span class="ssh-prov__title">{{ t('workbench.sshNetwork.title') }}</span>
        </button>
        <Transition name="ssh-prov-reveal">
          <div v-if="state === 'network'" class="ssh-prov__body">
            <SshRemoteNetworkSettings v-if="projectId" :key="projectId" :project-id="projectId" />
            <SshNetworkDiag base-url="/api/v1/workbench" />
          </div>
        </Transition>
      </section>
      <section v-if="overview" class="ssh-prov__item" data-ssh-team="">
        <button type="button" class="ssh-prov__head" :aria-expanded="state === 'team'" @click="fn3('team')">
          <ChevronRightIcon class="ssh-prov__chevron" :size="14" :stroke-width="1.75" aria-hidden="true" />
          <span class="ssh-prov__title">{{ t('workbench.ssh_provision.team.section_title') }}</span>
        </button>
        <Transition name="ssh-prov-reveal">
          <div v-if="state === 'team'" class="ssh-prov__body">
            <SshTeamPolicyPanel
              :overview="overview"
              :route-check-result="routeCheckResult"
              @check-route="fn2(async () => { routeCheckResult = await value('POST', 'allowlist/check', { sshHost: $event }) })"
              @save-worktree="$event => fn2(async () => { await value('PATCH', 'ssh-configs/' + encodeURIComponent($event.configId) + '/worktree', { worktreeFolder: $event.worktreeFolder || null }); await fn() })"
            />
          </div>
        </Transition>
      </section>
    </template>
  </div>
</template>

<style scoped>
.ssh-prov {
  display: grid;
  gap: 0;
  min-width: 0;
}

.ssh-prov.is-management {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  overflow: hidden;
}

.ssh-prov__item+.ssh-prov__item {
  border-top: 1px solid var(--wb-border);
}

.ssh-prov__head {
  align-items: center;
  background: transparent;
  border: 0;
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font: inherit;
  gap: 8px;
  min-height: 38px;
  outline: none;
  padding: 0 12px;
  text-align: left;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
  width: 100%;
}

.ssh-prov__head:hover {
  background: var(--wb-bg-hover);
}

.ssh-prov__head:focus-visible {
  box-shadow: var(--wb-ring-inset);
}

.ssh-prov__chevron {
  color: var(--wb-fg-3);
  flex-shrink: 0;
  transition: transform var(--wb-dur-fast) var(--wb-ease-out);
}

.ssh-prov__head[aria-expanded=true] .ssh-prov__chevron {
  transform: rotate(90deg);
}

.ssh-prov__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 500;
}

.ssh-prov__sub {
  color: var(--wb-fg-3);
  font: var(--wb-text-xs)/1.4 var(--font-mono,ui-monospace,monospace);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ssh-prov__body {
  display: grid;
  gap: 10px;
  min-width: 0;
  padding: 6px 14px 14px 34px;
}

.ssh-prov__body>[data-ssh-stop-machine] {
  justify-self: start;
}

.ssh-prov-reveal-enter-active,
.ssh-prov-reveal-leave-active {
  transition: opacity var(--wb-dur-fast) var(--wb-ease-out),transform var(--wb-dur-fast) var(--wb-ease-out);
}

.ssh-prov-reveal-enter-from,
.ssh-prov-reveal-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

:global(html.lite) {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .ssh-prov-reveal-enter-active,
  .ssh-prov-reveal-leave-active,
  .ssh-prov__chevron,
  .ssh-prov__head {
    transition: none !important;
  }
}
</style>
