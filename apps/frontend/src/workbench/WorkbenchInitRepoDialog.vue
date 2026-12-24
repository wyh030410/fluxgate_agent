<script setup lang="ts">
import { computed, onMounted, ref, shallowRef, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";

const props = defineProps({
  path: {},
  load: {
    type: Function
  },
  busy: {
    type: Boolean
  },
  error: {},
  done: {}
});
const emit = defineEmits(['confirm', 'cancel']);
const {
  t
} = useI18n();
const loadResult = shallowRef(null);
const state2 = ref(false);
const loading = ref(false);
const size = computed(() => {
  const bytes = loadResult.value?.initPreview?.bytes ?? 0;
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
});
const description = computed(() => props.done ? t('workbenchShell.worktree.initDone', {
  commit: props.done
}) : state2.value ? t('workbenchShell.worktree.checkFailed') : loadResult.value ? loadResult.value.kind !== 'not_repository' ? t('workbenchShell.worktree.alreadyRepo') : t('workbenchShell.worktree.initSummary', {
  path: props.path,
  files: loadResult.value.initPreview?.files ?? 0,
  size: size.value
}) : t('workbenchShell.worktree.loadingChanges'));
function fn(arg) {
  return arg.startsWith('large_folder') ? t('workbenchShell.worktree.warning.large_folder') : arg === 'no_gitignore' || arg === 'possible_secret_files' ? t(`workbenchShell.worktree.warning.${arg}`) : arg;
}
async function reload() {
  loading.value = true;
  state2.value = false;
  try {
    loadResult.value = await props.load();
  } catch {
    state2.value = true;
  } finally {
    loading.value = false;
  }
}
defineExpose({
  reload
});
onMounted(() => {
  reload();
});
</script>

<template>
  <WbDialog
    :open="true"
    size="sm"
    :dismissible="!busy"
    :title="t('workbenchShell.worktree.initTitle')"
    :description="description"
    data-testid="workbench-init-repo"
    @update:open="!$event &amp;&amp; !busy &amp;&amp; emit('cancel');"
  >
    <template #footer>
      <WbButton v-if="done" variant="default" size="sm" @click="emit('cancel')">{{ t('workbenchShell.worktree.close') }}</WbButton>
      <template v-else>
        <WbButton variant="ghost" size="sm" :disabled="busy" @click="emit('cancel')">{{ t('workbenchSession.cancel') }}</WbButton>
        <WbButton
          variant="default"
          size="sm"
          :loading="busy"
          :disabled="busy || loadResult?.kind !== 'not_repository'"
          data-testid="workbench-init-repo-confirm"
          @click="emit('confirm')"
        >{{ t('workbenchShell.worktree.initConfirm') }}</WbButton>
      </template>
    </template>
    <div class="wb-init-body">
      <WbAlert v-if="done" variant="success" compact="" data-testid="workbench-init-repo-done">{{ t('workbenchShell.worktree.initDone', { commit: done }) }}</WbAlert>
      <template v-else>
        <WbAlert v-if="state2" variant="danger" compact="">
          <div class="wb-init-load-error">
            <span>{{ t('workbenchShell.worktree.checkFailed') }}</span>
            <WbButton
              variant="outline"
              size="xs"
              :loading="loading"
              data-testid="workbench-init-repo-retry"
              @click="reload"
            >{{ t('workbenchShell.settings.retry') }}</WbButton>
          </div>
        </WbAlert>
        <div v-else-if="loading &amp;&amp; !loadResult" class="wb-init-loading" role="status" aria-busy="true">
          <WbSkeleton width="100%" height="20px" rounded="sm" />
          <WbSkeleton width="72%" height="20px" rounded="sm" />
        </div>
        <WbAlert
          v-if="loadResult?.kind === 'not_repository' &amp;&amp; loadResult.initPreview?.warnings.length"
          variant="warning"
          compact=""
        >
          <ul class="wb-dialog__warnings">
            <li v-for="warning in loadResult.initPreview.warnings" :key="warning">{{ fn(warning) }}</li>
          </ul>
        </WbAlert>
        <WbAlert v-if="error" variant="danger" compact="">{{ error }}</WbAlert>
      </template>
    </div>
  </WbDialog>
</template>

<style scoped>
.wb-init-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wb-init-load-error {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
}

.wb-init-loading {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wb-dialog__warnings {
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  margin: 0;
  padding-left: 18px;
}
</style>
