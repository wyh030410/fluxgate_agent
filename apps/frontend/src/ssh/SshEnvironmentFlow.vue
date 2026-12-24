<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import UnsavedQuestion from "@/shared/UnsavedQuestion.vue";
import { useUnsaved } from "@/shared/lib/unsaved.js";
import SshConnectionForm from "@/ssh/SshConnectionForm.vue";
import SshPromptDialog from "@/ssh/SshPromptDialog.vue";
import SshPreparePanel from "@/ssh/SshPreparePanel.vue";
import SshErrorCard from "@/ssh/SshErrorCard.vue";
import SshReviewKeyDialog from "@/ssh/SshReviewKeyDialog.vue";
import SshFolderStep from "@/ssh/SshFolderStep.vue";
import { createWorkbenchFetch, fn_sshClient } from "@/ssh/lib/sshApi.js";

const props = defineProps({
  api: {},
  initialConnection: {},
  initialFolder: {}
});
const emit = defineEmits(['created', 'cancel']);
const {
  t
} = useI18n();
const api2 = props.api ?? fn_sshClient(createWorkbenchFetch());
const state = ref('form');
const busy = ref(false);
const serverErrors = ref([]);
const description = ref(null);
const initialConnection2 = ref(null);
const attempt = ref(null);
const open = ref(false);
const missing = ref(false);
let value = true;
const description2 = computed(() => state.value === 'form' ? t('workbench.ssh.form.title') : state.value === 'connect' && attempt.value ? t('workbench.ssh.prepare.title', {
  host: attempt.value.host.destination
}) : state.value === 'folder' && attempt.value ? t('workbench.ssh.folder.title', {
  host: attempt.value.host.destination
}) : t('workbenchW5.ssh.title'));
async function fn(arg) {
  for (; value && attempt.value?.id === arg && !['ready', 'failed', 'cancelled'].includes(attempt.value.phase);) try {
    const value2 = await api2.pollAttempt(arg, attempt.value.rev);
    if (!value || attempt.value?.id !== arg) return;
    attempt.value = value2;
  } catch {
    description.value = t('workbenchW5.ssh.connectFailed');
    return;
  }
  if (value && attempt.value?.id === arg && attempt.value.phase === 'ready') {
    state.value = 'folder';
  }
}
async function fn2(arg) {
  description.value = null;
  open.value = false;
  state.value = 'connect';
  try {
    attempt.value = await api2.startAttempt(arg);
    fn(attempt.value.id);
  } catch {
    description.value = t('workbenchW5.ssh.connectFailed');
  }
}
async function handleSubmit(arg) {
  busy.value = true;
  serverErrors.value = [];
  try {
    const value2 = await api2.addConnection(arg);
    initialConnection2.value = value2.id ?? value2.connectionId ?? null;
    if (initialConnection2.value) {
      await fn2(initialConnection2.value);
    }
  } catch (error) {
    serverErrors.value = error.fields ?? [];
    if (!serverErrors.value.length) {
      description.value = t('workbenchW5.ssh.connectFailed');
    }
  } finally {
    busy.value = false;
  }
}
async function handleAnswer({
  promptId,
  body
}) {
  if (attempt.value) try {
    await api2.answerPrompt(attempt.value.id, promptId, body);
  } catch {
    description.value = t('workbenchW5.ssh.connectFailed');
  }
}
function handleAction(arg) {
  if (arg === 'review_key') {
    open.value = true;
    return;
  }
  if (arg === 'retry' && initialConnection2.value) {
    fn2(initialConnection2.value);
    return;
  }
  state.value = 'form';
}
async function handleTrust() {
  if (attempt.value) {
    open.value = false;
    try {
      attempt.value = await api2.trustNewKey(attempt.value.id, true);
      fn(attempt.value.id);
    } catch {
      description.value = t('workbenchW5.ssh.connectFailed');
    }
  }
}
async function handleCreate({
  remoteFolder,
  folderTrusted
}) {
  if (attempt.value) {
    busy.value = true;
    missing.value = false;
    try {
      const environment = await api2.createEnvironment({
        attemptId: attempt.value.id,
        remoteFolder,
        folderTrusted
      });
      emit('created', environment);
    } catch (error) {
      const hint = error.error?.hint;
      if (hint === 'ssh_folder_missing') {
        missing.value = true;
      } else {
        if (hint === 'ssh_folder_restricted') {
          description.value = t('workbenchW5.ssh.folderRestricted');
        } else {
          description.value = t('workbenchW5.ssh.createFailed');
        }
      }
    } finally {
      busy.value = false;
    }
  }
}
async function handleCancel() {
  const value2 = attempt.value;
  value = false;
  if (value2 && !['ready', 'failed', 'cancelled'].includes(value2.phase)) {
    api2.cancelAttempt(value2.id).catch(() => {});
  }
  emit('cancel');
}
const formRef = ref(null);
const { asking, remember, close, keep, discard } = useUnsaved(() => formRef.value?.content() ?? null, () => handleCancel());
watch(formRef, remember);
function handleUpdateOpen(arg) {
  if (!arg) {
    close();
  }
}
onMounted(() => {
  if (props.initialConnection) {
    initialConnection2.value = props.initialConnection;
    fn2(props.initialConnection);
  }
});
onBeforeUnmount(() => {
  value = false;
});
</script>

<template>
  <WbDialog
    :open="true"
    :title="t('workbenchW5.ssh.title')"
    :description="description2"
    size="md"
    :close-label="t('workbenchSession.cancel')"
    footer-variant="bare"
    data-ssh-flow=""
    @update:open="handleUpdateOpen"
  >
    <div class="w5-ssh-body">
      <SshConnectionForm
        v-if="state === 'form'"
        ref_key="formRef"
        ref="formRef"
        :busy="busy"
        :server-errors="serverErrors"
        @submit="handleSubmit"
        @cancel="handleCancel"
      />
      <template v-else-if="state === 'connect' &amp;&amp; attempt">
        <SshPreparePanel :attempt="attempt" :host="attempt.host.destination" />
        <SshErrorCard v-if="attempt.failure" :failure="attempt.failure" @action="handleAction" />
        <SshPromptDialog :prompt="attempt.pendingPrompts[0] ?? null" @answer="handleAnswer" />
        <SshReviewKeyDialog :open="open" :failure="attempt.failure" @trust="handleTrust" @cancel="open = false" />
      </template>
      <SshFolderStep
        v-else-if="state === 'folder' &amp;&amp; attempt"
        :host="attempt.host.destination"
        :busy="busy"
        :missing="missing"
        :initial-folder="initialFolder"
        @create="handleCreate"
        @cancel="handleCancel"
      />
      <WbAlert v-if="description" variant="danger" :description="description" />
      <UnsavedQuestion :open="asking" @keep="keep" @discard="discard" />
    </div>
  </WbDialog>
</template>

<style scoped>
.w5-ssh-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
</style>
