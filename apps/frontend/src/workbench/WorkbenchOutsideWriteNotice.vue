<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import WbAlert from "@/shared/WbAlert.vue";
import AddSessionFolder from "@/workbench/AddSessionFolder.vue";
import { outsideWrites } from "@/workbench/lib/denials.js";
import { isInside } from "@/workbench/lib/insideFolder.js";

/* A file outside the session's folders could not be written in this turn: the way to allow it. Gone once a folder that
   holds the file is part of the session, or with the user's next message. */
const props = defineProps({
  sessionId: {},
  transcript: {},
  folders: { default: () => [] }
});
const { t } = useI18n();
const path = computed(() => {
  const item = outsideWrites(props.transcript ?? []).at(-1), file = item?.input?.file_path ?? item?.input?.notebook_path;
  return typeof file === 'string' && !(props.folders ?? []).some(folder => isInside(file, folder)) ? file : null;
});
</script>

<template>
  <WbAlert v-if="path" variant="warning" :title="t('workbenchApproval.denied.outsideTitle')" data-testid="workbench-outside-write">
    <span class="wb-outside-write__text">{{ t('workbenchApproval.denied.outsideBody', { path }) }}</span>
    <template #action>
      <AddSessionFolder :session-id="sessionId" />
    </template>
  </WbAlert>
</template>

<style scoped>
.wb-outside-write__text {
  overflow-wrap: anywhere;
}
</style>
