<script setup lang="ts">
// The /loop of this session: what repeats, when the next round is, and the way to end it.
import { RepeatIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import { intervalText } from "@/workbench/lib/loop.js";

const props = defineProps({
  loop: {},
  // The session is idle, but messages of the user wait in the queue: they go first, and only he can send them.
  held: {
    type: Boolean,
    default: false
  },
  readonly: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['stop']);
const {
  t
} = useI18n();
const now = ref(Date.now());
const timer = setInterval(() => {
  now.value = Date.now();
}, 1000);
// The clock must not lag behind a new time, or ten minutes read as eleven.
watch(() => props.loop.nextAt, () => {
  now.value = Date.now();
}, { flush: 'sync' });
onBeforeUnmount(() => clearInterval(timer));
const next = computed(() => {
  if (!props.loop.nextAt) return t('workbenchLoop.chip.running', { n: props.loop.rounds });
  const seconds = Math.ceil((Date.parse(props.loop.nextAt) - now.value) / 1000);
  if (seconds <= 0) return t(props.held ? 'workbenchLoop.chip.held' : 'workbenchLoop.chip.waiting');
  return seconds < 60 ? t('workbenchLoop.chip.seconds', { n: seconds }) : t('workbenchLoop.chip.minutes', { n: Math.ceil(seconds / 60) });
});
const pace = computed(() => `${intervalText(t, props.loop.everyMinutes)} · ${t('workbenchLoop.costShort')}`);
const more = computed(() => [`${props.loop.prompt.slice(0, 300)}`, intervalText(t, props.loop.everyMinutes), props.loop.note, t('workbenchLoop.cost')].filter(Boolean).join('\n'));
</script>

<template>
  <div class="wb-loop" role="group" :aria-label="t('workbenchLoop.chip.label')" data-testid="workbench-loop">
    <RepeatIcon class="wb-loop__fix" :size="14" :stroke-width="1.75" aria-hidden="true" />
    <span class="wb-loop__fix wb-loop__dim wb-loop__label">{{ t('workbenchLoop.chip.label') }}</span>
    <WbTooltip :text="more">
      <span class="wb-loop__text" tabindex="0">{{ loop.prompt }}</span>
    </WbTooltip>
    <span class="wb-loop__dim wb-loop__pace">{{ pace }}</span>
    <span class="wb-loop__dim wb-loop__next" data-testid="workbench-loop-next">{{ next }}</span>
    <WbButton v-if="!readonly" variant="ghost" size="xs" class="wb-loop__fix" data-testid="workbench-loop-stop" @click="emit('stop')">{{ t('workbenchLoop.chip.stop') }}</WbButton>
  </div>
</template>

<style scoped>
.wb-loop {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-fg-2);
  display: flex;
  font-size: var(--wb-text-sm,13px);
  gap: 8px;
  margin-bottom: 6px;
  min-height: 32px;
  min-width: 0;
  padding: 0 4px 0 10px;
}

.wb-loop__fix {
  flex: none;
}

.wb-loop__dim {
  color: var(--wb-fg-3);
}

.wb-loop__next {
  flex: none;
}

.wb-loop__next,
.wb-loop__pace {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* The width of the message box. The tooltip has the pace too. */
@container (max-width: 560px) {
  .wb-loop__pace {
    display: none;
  }
}

@container (max-width: 380px) {
  .wb-loop__label {
    display: none;
  }
  .wb-loop__next {
    flex-shrink: 1;
  }
}

.wb-loop__text {
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-1);
  flex: 1 1 60px;
  min-width: 60px;
  outline: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-loop__text:focus-visible {
  box-shadow: var(--wb-ring);
}
</style>
