<script setup lang="ts">
import { PlayIcon, RotateCcwIcon } from "lucide-vue-next";
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";

const props = defineProps({
  item: {},
  actionable: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['action']);
const {
  t
} = useI18n();
const computedValue = computed(() => t(`workbenchChat.stopReason.${props.item.stopReason}`));
</script>

<template>
  <div class="wb-turn" :class="`is-${item.stopReason}`" data-testid="workbench-turn-line">
    <span class="wb-turn__dot" aria-hidden="true" />
    <span class="wb-turn__label">{{ computedValue }}</span>
    <template v-if="actionable">
      <WbButton
        variant="ghost"
        size="xs"
        class="wb-turn__action"
        data-testid="workbench-turn-continue"
        @click="emit('action', 'continue')"
      ><PlayIcon :size="14" :stroke-width="1.75" aria-hidden="true" />{{ t('workbenchChat.turn.continue') }}</WbButton>
      <WbButton
        variant="ghost"
        size="xs"
        class="wb-turn__action"
        data-testid="workbench-turn-rerun"
        @click="emit('action', 'rerun')"
      ><RotateCcwIcon :size="14" :stroke-width="1.75" aria-hidden="true" />{{ t('workbenchChat.turn.rerun') }}</WbButton>
    </template>
  </div>
</template>

<style scoped>
.wb-turn {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  flex-wrap: wrap;
  font-size: 12.5px;
  gap: 6px 8px;
  min-height: 26px;
}

.wb-turn__dot {
  background: var(--wb-fg-3);
  border-radius: 50%;
  flex: none;
  height: 6px;
  width: 6px;
}

.wb-turn.is-error .wb-turn__dot {
  background: var(--wb-danger);
}

.wb-turn__action {
  color: var(--wb-fg-2);
  gap: 4px;
}
</style>
