<script setup lang="ts">
import { PlayIcon, RotateCcwIcon } from "lucide-vue-next";
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import { fn_Tr } from "@/shared/lib/collabTree.js";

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
// A turn that ended by itself says how long it took; its tokens are in the tooltip.
const isDone = computed(() => props.item.stopReason === 'end_turn');
const computedValue = computed(() => {
  if (!isDone.value) return t(`workbenchChat.stopReason.${props.item.stopReason}`);
  const seconds = Math.round((props.item.durationMs ?? 0) / 1000);
  return t('workbenchMsg.turn.worked', {
    duration: seconds < 60 ? t('workbenchChat.duration.seconds', {
      n: seconds
    }) : t('workbenchChat.duration.minutes', {
      m: Math.floor(seconds / 60),
      s: seconds % 60
    })
  });
});
const tokens = computed(() => {
  const usage = props.item.usage;
  if (!isDone.value || !usage) return undefined;
  const input = usage.inputTokens + usage.cacheReadTokens + usage.cacheWriteTokens;
  return [t('workbenchMsg.turn.tokens', {
    input: fn_Tr(input),
    output: fn_Tr(usage.outputTokens)
  }), ...(usage.cacheReadTokens > 0 ? [t('workbenchMsg.turn.cache', {
    read: fn_Tr(usage.cacheReadTokens)
  })] : [])].join(' · ');
});
</script>

<template>
  <div class="wb-turn" :class="`is-${item.stopReason}`" data-testid="workbench-turn-line">
    <span v-if="!isDone" class="wb-turn__dot" aria-hidden="true" />
    <span class="wb-turn__label" :title="tokens">{{ computedValue }}</span>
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
  font-size: 13.5px;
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

.wb-turn.is-end_turn {
  font-size: 12.5px;
  min-height: 20px;
}

.wb-turn__action {
  color: var(--wb-fg-2);
  gap: 4px;
}
</style>
