<script setup lang="ts">
import { FolderPlusIcon } from "lucide-vue-next";
import { ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import { const_sessionAddDirectory } from "@/workbench-api/lib/workbenchApi.js";

const props = defineProps({
  sessionId: {},
  client: {
    default: () => const_sessionAddDirectory
  }
});
const emit = defineEmits(['added']);
const {
  t
} = useI18n();
const disabled = ref(false);
const state2 = ref(false);
async function handleClick() {
  if (!disabled.value) {
    disabled.value = true;
    state2.value = false;
    try {
      if (await props.client.append(props.sessionId)) {
        emit('added');
      }
    } catch {
      state2.value = true;
    } finally {
      disabled.value = false;
    }
  }
}
</script>

<template>
  <span class="wb-add-folder">
    <WbButton variant="outline" size="sm" :loading="disabled" :disabled="disabled" @click="handleClick">
      <FolderPlusIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
      <span>{{ t('workbench.env.folder') }}</span>
    </WbButton>
    <span v-if="state2" class="wb-add-folder__error" role="alert">{{ t('workbench.env.folder_failed') }}</span>
  </span>
</template>

<style scoped>
.wb-add-folder {
  align-items: center;
  display: inline-flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-add-folder__error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs);
}
</style>
