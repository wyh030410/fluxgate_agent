<script setup lang="ts">
// A fluxgate://code/new link for this computer (main process: workbench/deeplink-local.ts). It only proposes: the
// folder is opened after the user agreed here, and the message goes into the message box, never out.
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import WbAlert from "@/shared/WbAlert.vue";
import WbButton from "@/shared/WbButton.vue";
import WbDialog from "@/shared/WbDialog.vue";

const props = defineProps({ proposal: { type: Object, required: true } });
const emit = defineEmits(['close', 'confirmed']);
const { t, te, locale } = useI18n();
const busy = ref(false);
const failed = ref(false);
const blocked = computed(() => props.proposal.status !== 'confirm_local');
const reason = computed(() => te(`workbenchShellParts.link.blocked.${props.proposal.blockedReason}`) ? props.proposal.blockedReason : 'invalid_link');
const text = computed(() => {
  if (!blocked.value) return t('workbenchShellParts.link.body');
  const error = props.proposal.errorCode && `workbenchShellParts.link.error.${props.proposal.errorCode}`;
  return [t(`workbenchShellParts.link.blockedBody.${reason.value}`), error && te(error) ? t(error, { param: props.proposal.errorParam ?? '' }) : ''].join(locale.value === 'zh' ? '' : ' ').trim();
});
async function confirm() {
  busy.value = true;
  failed.value = false;
  try {
    const result = await window.studioDesktop.workbench.confirmLocalDeepLink(props.proposal.linkId);
    if (!result?.ok) throw new Error(result?.error);
    emit('confirmed', {
      folder: result.folderHandle ? { displayPath: result.displayPath, folderHandle: result.folderHandle } : null,
      promptDraft: props.proposal.promptDraft
    });
  } catch {
    failed.value = true;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <WbDialog
    :open="true"
    :title="t(blocked ? `workbenchShellParts.link.blocked.${reason}` : 'workbenchShellParts.link.title')"
    :description="text"
    size="sm"
    footer-variant="bare"
    @update:open="$event || emit('close')"
  >
    <dl v-if="!blocked" class="wb-link__facts" data-testid="workbench-local-link">
      <template v-if="proposal.folder">
        <dt>{{ t('workbenchShellParts.link.folder') }}</dt>
        <dd data-testid="workbench-local-link-folder">{{ proposal.folder }}</dd>
      </template>
      <template v-if="proposal.promptDraft">
        <dt>{{ t('workbenchShellParts.link.prompt') }}</dt>
        <dd class="is-prompt" data-testid="workbench-local-link-prompt">{{ proposal.promptDraft }}</dd>
      </template>
    </dl>
    <WbAlert v-if="failed" variant="danger" :description="t('workbenchShellParts.link.failed')" />
    <template #footer>
      <WbButton size="sm" variant="secondary" :disabled="busy" data-testid="workbench-local-link-cancel" @click="emit('close')">{{ t(blocked || failed ? 'workbenchShellParts.link.close' : 'workbenchShellParts.link.cancel') }}</WbButton>
      <WbButton v-if="!blocked && !failed" size="sm" :loading="busy" data-testid="workbench-local-link-confirm" @click="confirm">{{ t('workbenchShellParts.link.confirm') }}</WbButton>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-link__facts {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  margin: 0;
  padding: 12px;
}

.wb-link__facts dt {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.wb-link__facts dd {
  color: var(--wb-fg-0);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  margin: 2px 0 0;
  word-break: break-all;
}

.wb-link__facts dd+dt {
  margin-top: 10px;
}

.wb-link__facts dd.is-prompt {
  max-height: 180px;
  overflow-y: auto;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
