<script setup lang="ts">
import { ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbDialog from "@/shared/WbDialog.vue";
import { fn_SW } from "@/shared/lib/desktopStatus.js";
import { toast2 } from "@/vendor/reka-ui.js";

const props = defineProps({
  open: {
    type: Boolean
  },
  sessionId: {},
  api: {}
});
const emit = defineEmits(['close']);
const {
  t
} = useI18n();
const busy = ref(false);
const error = ref(null);
watch(() => props.open, () => {
  error.value = null;
});
async function run(use, failed) {
  busy.value = true;
  error.value = null;
  try {
    await use(await props.api.get(`/sessions/${encodeURIComponent(props.sessionId)}/export`));
    emit('close');
  } catch {
    error.value = t(failed);
  } finally {
    busy.value = false;
  }
}
const copy = () => run(async ({
  text
}) => {
  if (!(await fn_SW(text))) throw new Error('clipboard');
  toast2.success(t('workbenchRewind.export.copied'));
}, 'workbenchRewind.export.copyFailed');
// The desktop asks where to save a download.
const save = () => run(({
  text,
  fileName
}) => {
  const url = URL.createObjectURL(new Blob([text], {
      type: 'text/markdown;charset=utf-8'
    })),
    link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}, 'workbenchRewind.export.saveFailed');
</script>

<template>
  <WbDialog
    :open="open"
    size="sm"
    :title="t('workbenchRewind.export.title')"
    :description="t('workbenchRewind.export.description')"
    :close-label="t('workbenchRewind.cancel')"
    data-testid="workbench-export-dialog"
    @update:open="!$event &amp;&amp; emit('close')"
  >
    <p v-if="error" class="wb-export__error" role="alert">{{ error }}</p>
    <template #footer>
      <WbButton variant="outline" :disabled="busy" data-testid="workbench-export-copy" @click="copy">{{ t('workbenchRewind.export.copy') }}</WbButton>
      <WbButton variant="default" :disabled="busy" data-testid="workbench-export-save" @click="save">{{ t('workbenchRewind.export.save') }}</WbButton>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-export__error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-sm,13px);
  margin: 0;
}
</style>
