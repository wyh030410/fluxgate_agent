<script setup lang="ts">
import { PlayIcon } from "lucide-vue-next";
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";

defineProps({
  paused: {
    type: Boolean
  },
  busy: {
    type: Boolean
  }
});
const emit = defineEmits(['resume']);
const {
  t
} = useI18n();
</script>

<template>
  <WbAlert v-if="paused" variant="warning" role="status" class="project-paused" data-project-paused="">
    <template #action>
      <WbButton
        variant="outline"
        size="xs"
        :loading="busy"
        :disabled="busy"
        data-project-resume=""
        @click="emit('resume')"
      ><PlayIcon :size="13" :stroke-width="1.75" aria-hidden="true" /> {{ t('workbenchLead.project.resume') }}</WbButton>
    </template>
    <span>{{ t('workbenchLead.project.paused') }}</span>
  </WbAlert>
</template>

<style scoped>
.project-paused {
  margin: 4px 12px 6px;
  padding: 8px 12px;
  width: auto;
}

@keyframes wb-pause-in {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.project-paused {
  animation: wb-pause-in var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

@media (prefers-reduced-motion:reduce) {
  .project-paused {
    animation: none;
  }
}

html.lite .project-paused {
  animation: none;
}
</style>
