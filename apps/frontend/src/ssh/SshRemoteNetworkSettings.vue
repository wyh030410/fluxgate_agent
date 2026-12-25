<script setup lang="ts">
import { computed, onMounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_I8 } from "@/shared/lib/environmentContracts.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import WbBlocked from "@/shared/WbBlocked.vue";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";

const props = defineProps({
  projectId: {}
});
const workbenchHost = useWorkbenchHost();
const {
  t
} = useI18n();
const list = ['httpsProxy', 'httpProxy', 'noProxy', 'caFile'];
const value = {
  httpsProxy: 'invalidProxy',
  httpProxy: 'invalidProxy',
  noProxy: 'invalidBypass',
  caFile: 'invalidCa'
};
const state = ref({});
const state2 = ref(null);
const ariaBusy = ref(false);
const state3 = ref(false);
const computedValue = computed(() => list.some(item => (state.value[item] || '') !== (state2.value?.[item] || '')));
const computedValue2 = computed(() => list.filter(item => state.value[item] && !fn_I8({
  [item]: state.value[item]
})));
async function handleClick() {
  ariaBusy.value = true;
  state3.value = false;
  try {
    const value2 = (await workbenchHost.api.settings(undefined, props.projectId)).project?.['ssh.remoteNetwork'] ?? {};
    if (!fn_I8(value2)) throw new Error();
    state2.value = value2;
    state.value = {
      ...value2
    };
  } catch {
    state3.value = true;
  } finally {
    ariaBusy.value = false;
  }
}
onMounted(handleClick);
async function fn() {
  if (ariaBusy.value || !state2.value || !computedValue.value) return;
  const value2 = Object.fromEntries(list.filter(item => state.value[item]).map(item => [item, state.value[item]]));
  if (fn_I8(value2)) {
    ariaBusy.value = true;
    state3.value = false;
    try {
      if ((await workbenchHost.command({
        type: 'settings.set',
        scope: 'project',
        projectId: props.projectId,
        key: 'ssh.remoteNetwork',
        value: value2
      })).ok) {
        state2.value = value2;
      } else {
        state3.value = true;
      }
    } catch {
      state3.value = true;
    } finally {
      ariaBusy.value = false;
    }
  }
}
</script>

<template>
  <form class="ssh-network-settings" :aria-busy="ariaBusy" @submit.prevent="fn">
    <h3 class="ssh-ns-title">{{ t('workbench.sshNetwork.settings.title') }}</h3>
    <WbField
      v-for="name in list"
      :key="name"
      layout="row"
      :label="t(`workbench.sshNetwork.settings.${name}`)"
      :error="computedValue2.includes(name) ? t(`workbench.sshNetwork.settings.${value[name]}`) : undefined"
      :disabled="ariaBusy || !state2"
    >
      <WbInput
        v-model="state[name]"
        type="text"
        size="sm"
        :name="name"
        maxlength="2048"
        autocomplete="off"
        spellcheck="false"
        :disabled="ariaBusy || !state2"
      />
    </WbField>
    <WbAlert v-if="state3" variant="danger" :description="t('workbench.sshNetwork.requestFailed')">
      <template v-if="!state2" #action>
        <WbButton size="xs" variant="outline" @click="handleClick">{{ t('workbench.ssh.action.retry') }}</WbButton>
      </template>
    </WbAlert>
    <div class="ssh-ns-actions">
      <WbBlocked :reason="computedValue || ariaBusy ? '' : t('workbenchLead.project.noChanges')">
        <WbButton
          type="submit"
          size="sm"
          variant="secondary"
          :loading="ariaBusy"
          :disabled="ariaBusy || !computedValue || !!computedValue2.length"
        >{{ t('workbench.ssh.form.save') }}</WbButton>
      </WbBlocked>
    </div>
  </form>
</template>

<style scoped>
.ssh-network-settings {
  display: grid;
  gap: 10px;
  min-width: 0;
}

.ssh-ns-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 600;
  margin: 0;
}

.ssh-ns-actions {
  display: flex;
  justify-content: flex-end;
}
</style>
