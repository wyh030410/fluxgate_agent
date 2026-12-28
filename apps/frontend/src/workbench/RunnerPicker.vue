<script setup lang="ts">
import { CheckIcon, PlusIcon, ServerIcon } from "lucide-vue-next";
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbAlert from "@/shared/WbAlert.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbSegmentedControl from "@/shared/WbSegmentedControl.vue";
import { createWorkbenchFetch, fn_sshClient } from "@/ssh/lib/sshApi.js";
import SshEnvironmentFlow from "@/ssh/SshEnvironmentFlow.vue";
import SshRemoteHost from "@/ssh/SshRemoteHost.vue";
import SshProvisionPanel from "@/ssh/SshProvisionPanel.vue";
import { isWindows } from "@/ui/groups/lib/composerFocus.js";

const props = defineProps({
  modelValue: {},
  environmentId: {},
  disabled: {
    type: Boolean
  },
  api: {},
  segmented: {
    type: Boolean,
    default: true
  }
});
const emit = defineEmits(['update:modelValue', 'selectSsh']);
const {
  t
} = useI18n();
const api2 = props.api ?? fn_sshClient(createWorkbenchFetch());
const list = ['local', ...(isWindows() ? ['wsl'] : []), 'ssh'];
const options = computed(() => list.map(value => ({
  value,
  label: t(`workbenchW5.runner.${value}`)
})));
const state2 = ref([]);
const state3 = ref(false);
const state4 = ref(false);
const state5 = ref(false);
const initialConnection = ref();
const initialFolder = ref('');
function handleConnection(value, arg) {
  initialConnection.value = value;
  initialFolder.value = arg ?? '';
  state5.value = true;
}
async function fn() {
  state3.value = true;
  state4.value = false;
  try {
    state2.value = (await api2.listEnvironments()) ?? [];
  } catch {
    state4.value = true;
    state2.value = [];
  } finally {
    state3.value = false;
  }
}
function handleUpdateModelValue(arg) {
  const value = arg;
  props.disabled || value === props.modelValue || (emit('update:modelValue', value), value !== 'ssh' && emit('selectSsh', null));
}
function handleCreated(arg) {
  state5.value = false;
  state2.value = [...state2.value.filter(item => item.id !== arg.id), arg];
  emit('selectSsh', arg);
}
watch(() => props.modelValue, arg => {
  if (arg === 'ssh' && !state2.value.length) {
    fn();
  }
}, {
  immediate: true
});
</script>

<template>
  <div class="w5-runner" data-runner-picker="">
    <WbSegmentedControl
      v-if="segmented"
      :model-value="modelValue"
      :options="options"
      size="sm"
      :disabled="disabled"
      :aria-label="t('workbenchSession.environment')"
      @update:modelValue="handleUpdateModelValue"
    />
    <div v-if="modelValue === 'ssh'" class="w5-runner__ssh">
      <div v-if="state3" class="w5-runner__skeleton" role="status" :aria-label="t('workbenchSession.loading')">
        <WbSkeleton width="70%" height="16px" />
        <WbSkeleton width="55%" height="16px" />
      </div>
      <WbAlert v-else-if="state4" variant="danger" :description="t('workbenchW5.ssh.listFailed')" />
      <button
        v-for="item in state2"
        :key="item.id"
        type="button"
        class="w5-runner__row"
        :aria-pressed="environmentId === item.id"
        :disabled="disabled"
        :data-ssh-environment="item.id"
        @click="emit('selectSsh', item)"
      >
        <ServerIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
        <span class="w5-runner__name">{{ item.name }}</span>
        <span class="w5-runner__path">{{ item.remoteFolder }}</span>
        <CheckIcon v-if="environmentId === item.id" :size="14" :stroke-width="2" aria-hidden="true" />
      </button>
      <button
        type="button"
        class="w5-runner__row is-new"
        :disabled="disabled"
        data-ssh-new=""
        @click="initialConnection = undefined, initialFolder = '', state5 = true;"
      >
        <PlusIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
        <span>{{ t('workbenchW5.ssh.title') }}</span>
      </button>
      <SshRemoteHost
        v-if="environmentId &amp;&amp; state2.some(item => item.id === environmentId)"
        :key="environmentId"
        :panel="false"
        :environment-id="environmentId"
        :connection-id="state2.find(item => item.id === environmentId)?.connectionId"
      />
      <SshProvisionPanel @connection="handleConnection" />
    </div>
    <SshEnvironmentFlow
      v-if="state5"
      :initial-connection="initialConnection"
      :initial-folder="initialFolder"
      :api="api2"
      @created="handleCreated"
      @cancel="state5 = false"
    />
  </div>
</template>

<style scoped>
.w5-runner {
  display: grid;
  gap: 10px;
}

.w5-runner__ssh {
  animation: w5-runner-in var(--wb-dur-fast) var(--wb-ease-out);
  display: grid;
  gap: 2px;
}

.w5-runner__skeleton {
  display: grid;
  gap: 6px;
  padding: 6px 10px;
}

.w5-runner__row {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: grid;
  font: inherit;
  font-size: var(--wb-text-sm);
  gap: 8px;
  grid-template-columns: 16px auto minmax(0,1fr) auto;
  min-height: 34px;
  outline: none;
  padding: 0 10px;
  text-align: left;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
}

.w5-runner__row:hover:not(:disabled),
.w5-runner__row[aria-pressed=true] {
  background: var(--wb-bg-hover);
}

.w5-runner__row.is-new {
  color: var(--wb-fg-2);
  grid-template-columns: 16px 1fr;
}

.w5-runner__name {
  color: var(--wb-fg-0);
  white-space: nowrap;
}

.w5-runner__path {
  color: var(--wb-fg-3);
  font: var(--wb-text-xs)/1.4 var(--font-mono,ui-monospace,monospace);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.w5-runner button:focus-visible {
  box-shadow: var(--wb-ring);
}

@keyframes w5-runner-in {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion:reduce) {
  .w5-runner__row {
    transition: none !important;
  }
  .w5-runner__ssh {
    animation: none !important;
  }
}
</style>
