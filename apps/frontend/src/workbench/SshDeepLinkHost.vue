<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import { fn_Qi } from "@/ssh/lib/provisionState.js";
import SshEnvironmentFlow from "@/ssh/SshEnvironmentFlow.vue";
import { fn_qi2, fn_sshProvision } from "@/ssh/lib/provisionApi.js";
import LocalLinkDialog from "@/workbench/LocalLinkDialog.vue";
import SshDeepLinkDialog from "@/workbench/SshDeepLinkDialog.vue";

const props = defineProps({
  environmentId: {},
  dialogOpen: {
    type: Boolean
  }
});
const emit = defineEmits(['draft', 'selected', 'local']);
const {
  t
} = useI18n();
const value = fn_sshProvision();
const proposal = ref(null);
const initialConnection = ref(null);
// A link for a session on this computer; it has its own dialog.
const localLink = ref(null);
function handleLocal(arg) {
  localLink.value = null;
  emit('local', arg);
}
const busy = ref(false);
const state2 = ref(false);
let value2 = true;
let value3;
let value4 = false;
let value5 = false;
let value6 = false;
async function receive(arg) {
  if (value2 && arg?.local) {
    const open = arg.status === 'confirm_local' && (props.dialogOpen || proposal.value || localLink.value || document.querySelector('[aria-modal="true"]'));
    if (!open) localLink.value = arg;
    else if (!localLink.value) localLink.value = {
      ...arg,
      status: 'blocked',
      blockedReason: 'dialog_open'
    };
    return;
  }
  if (value2) {
    if (proposal.value || busy.value || localLink.value) {
      value4 = true;
      return;
    }
    busy.value = true;
    state2.value = false;
    try {
      const value7 = await fn_qi2(arg, props.dialogOpen || !!document.querySelector('[aria-modal="true"]'), props.environmentId, value);
      if (value2) {
        proposal.value = value7;
      }
    } catch {
      state2.value = true;
    } finally {
      busy.value = false;
    }
  }
}
onMounted(() => {
  const workbench = window.studioDesktop?.workbench;
  if (!workbench?.consumeDeepLink) {
    value3 = workbench?.onDeepLink?.(receive);
    return;
  }
  async function fn3() {
    if (value5) {
      value6 = true;
      return;
    }
    value5 = true;
    try {
      do {
        value6 = false;
        const value7 = await workbench.consumeDeepLink();
        if (value7.ok && value7.data && value2) {
          await receive(value7.data);
        }
      } while (value6 && value2);
    } catch {
      if (value2) {
        state2.value = true;
      }
    } finally {
      value5 = false;
    }
  }
  value3 = workbench.onDeepLink?.(fn3);
  fn3();
});
onBeforeUnmount(() => {
  value2 = false;
  value3?.();
});
function fn() {
  proposal.value = value4 ? {
    status: 'blocked',
    blockedReason: 'dialog_open'
  } : null;
  value4 = false;
}
async function fn2(arg) {
  const value7 = proposal.value;
  if (!(!value7 || busy.value)) {
    busy.value = true;
    state2.value = false;
    try {
      if (value7.status !== 'blocked' && value7.proposalId) {
        const value8 = await value('POST', 'deeplink/' + encodeURIComponent(value7.proposalId) + (arg ? '/confirm' : '/cancel'), {});
        if (!value2) return;
        if (arg) {
          initialConnection.value = value8.connection.id;
          return;
        }
        if (value7.promptDraft != null) {
          emit('draft', value7.promptDraft);
        }
      }
      fn();
    } catch {
      state2.value = true;
    } finally {
      busy.value = false;
    }
  }
}
function handleCreated(arg) {
  if (arg) {
    emit('selected', arg, proposal.value?.promptDraft ?? null);
  } else {
    if (proposal.value?.promptDraft != null) {
      emit('draft', proposal.value.promptDraft);
    }
  }
  initialConnection.value = null;
  fn();
}
function handleUpdateOpen(arg) {
  if (!arg) {
    fn2(false);
  }
}
defineExpose({
  receive
});
</script>

<template>
  <LocalLinkDialog
    v-if="localLink"
    :key="localLink.linkId"
    :proposal="localLink"
    @close="localLink = null"
    @confirmed="handleLocal"
  />
  <SshEnvironmentFlow
    v-if="initialConnection"
    :initial-connection="initialConnection"
    :initial-folder="proposal?.sshFolder ?? ''"
    @created="handleCreated"
    @cancel="handleCreated()"
  />
  <WbDialog
    v-else-if="proposal"
    :open="true"
    :title="t(fn_Qi(proposal).titleKey)"
    :description="t(fn_Qi(proposal).bodyKey, fn_Qi(proposal).params)"
    size="sm"
    footer-variant="bare"
    @update:open="handleUpdateOpen"
  >
    <SshDeepLinkDialog :proposal="proposal" :busy="busy" @cancel="fn2(false)" @confirm="fn2(true)" />
    <WbAlert v-if="state2" variant="danger" :description="t('workbenchSession.requestFailed')" />
  </WbDialog>
  <WbAlert v-else-if="state2" variant="danger" :description="t('workbenchSession.requestFailed')" />
</template>
