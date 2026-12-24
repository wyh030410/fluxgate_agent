<script setup lang="ts">
import { ChevronRightIcon } from "lucide-vue-next";
import { computed, inject, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import { autoFixLine } from "@/workbench/lib/autoFixMessage.js";
import { FIND_TARGET } from "@/workbench/lib/findInTranscript.js";

// The request the app sends by itself to repair a pull request: one line, its text on a click. Look: CollabHostNotice.
const props = defineProps({ item: {} });
const { t } = useI18n();
const open = ref(false);
const line = computed(() => autoFixLine(props.item.autoFix, t));
const findTarget = inject(FIND_TARGET, null);
watch(() => findTarget?.value?.id === props.item.id, found => {
  if (found) open.value = true;
}, { immediate: true });
</script>

<template>
  <div class="wb-host-notice" role="note" :data-find-id="item.id" data-testid="workbench-automation-message">
    <WbCollapsible v-model:open="open" class="wb-host-notice__box">
      <template #trigger="{ open: open2, toggle, panelId }">
        <button
          type="button"
          class="wb-host-notice__row"
          :title="line"
          :aria-expanded="open2 ? 'true' : 'false'"
          :aria-controls="panelId"
          @click="toggle"
        >
          <span class="wb-host-notice__dot" aria-hidden="true" />
          <span class="wb-host-notice__label">{{ t('workbench.pr.autoFixLine.label') }}</span>
          <span class="wb-host-notice__summary">{{ line }}</span>
          <ChevronRightIcon class="wb-host-notice__chev" :class="{ 'is-open': open2 }" :size="13" :stroke-width="1.75" aria-hidden="true" />
        </button>
      </template>
      <div class="wb-host-notice__detail">
        <p class="wb-host-notice__text" data-find="">{{ item.text }}</p>
      </div>
    </WbCollapsible>
  </div>
</template>
