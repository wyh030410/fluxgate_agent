<script lang="ts">
const DISMISSED = 'fluxgate.gitNotice.dismissed';
</script>

<script setup lang="ts">
// Windows without Git: sessions work, with PowerShell instead of Bash. Said once, until the user closes it.
import { onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import WbAlert from "@/shared/WbAlert.vue";
import WbButton from "@/shared/WbButton.vue";
import { studioDesktop } from "@/shared/lib/theme.js";

const { t } = useI18n();
const state = ref('hidden');
onMounted(async () => {
  try {
    if (localStorage.getItem(DISMISSED)) return;
    const status = await studioDesktop()?.getGitStatus?.();
    if (status?.source === 'none') state.value = 'missing';
  } catch {}
});
function dismiss() {
  state.value = 'hidden';
  try {
    localStorage.setItem(DISMISSED, '1');
  } catch {}
}
async function detect() {
  state.value = 'detecting';
  let found = null;
  try {
    found = await studioDesktop().resetGit();
  } catch {}
  state.value = !found || found.source === 'none' ? 'missing' : found.restartNeeded ? 'restart' : 'hidden';
}
const download = () => window.open('https://git-scm.com/download/win', '_blank', 'noopener');
</script>

<template>
  <WbAlert
    v-if="state !== 'hidden'"
    variant="info"
    role="status"
    data-testid="workbench-git-notice"
    :description="t(state === 'restart' ? 'workbenchShellParts.gitNotice.restart' : 'workbenchShellParts.gitNotice.text')"
  >
    <template #action>
      <WbButton
        v-if="state === 'restart'"
        variant="outline"
        size="xs"
        data-testid="workbench-git-notice-restart"
        @click="studioDesktop().restartApp()"
      >{{ t('workbenchShellParts.gitNotice.restartNow') }}</WbButton>
      <template v-else>
        <WbButton variant="outline" size="xs" data-testid="workbench-git-notice-get" @click="download">{{ t('workbenchShellParts.gitNotice.get') }}</WbButton>
        <WbButton
          variant="ghost"
          size="xs"
          :disabled="state === 'detecting'"
          data-testid="workbench-git-notice-detect"
          @click="detect"
        >{{ t(`workbenchShellParts.gitNotice.${state === 'detecting' ? 'detecting' : 'redetect'}`) }}</WbButton>
      </template>
      <WbButton variant="ghost" size="xs" data-testid="workbench-git-notice-dismiss" @click="dismiss">{{ t('workbenchSession.dismiss') }}</WbButton>
    </template>
  </WbAlert>
</template>
