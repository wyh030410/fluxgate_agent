<script setup lang="ts">
import { CheckIcon, CircleAlertIcon, LoaderCircleIcon } from "lucide-vue-next";
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  status: {},
  savedAt: {},
  onRetry: {
    type: Function
  }
});
const {
  t
} = useI18n();
const computedValue = computed(() => {
  if (props.status === 'saving' || props.status === 'pending') return t('autosave.saving');
  if (props.status === 'error') return t('autosave.failedShort');
  if (props.status === 'saved' && props.savedAt) {
    const value = String(props.savedAt.getHours()).padStart(2, '0'),
      value2 = String(props.savedAt.getMinutes()).padStart(2, '0');
    return t('autosave.saved', {
      time: `${value}:${value2}`
    });
  }
  return '';
});
</script>

<template>
  <Transition name="save-fade">
    <button
      v-if="status === 'error' &amp;&amp; onRetry"
      type="button"
      class="save-indicator save-error save-retry"
      :title="t('autosave.retryTip')"
      @click="onRetry()"
    >
      <CircleAlertIcon :size="12" />
      <span class="save-text">{{ t('autosave.failedRetry') }}</span>
    </button>
    <span v-else-if="status !== 'idle'" class="save-indicator" :class="`save-${status}`" role="status">
      <LoaderCircleIcon v-if="status === 'saving' || status === 'pending'" :size="12" class="animate-spin" />
      <CheckIcon v-else-if="status === 'saved'" :size="12" />
      <CircleAlertIcon v-else-if="status === 'error'" :size="12" />
      <span class="save-text">{{ computedValue }}</span>
    </span>
  </Transition>
</template>

<style scoped>
.save-indicator {
  align-items: center;
  display: inline-flex;
  font-size: 12.5px;
  gap: 4px;
  transition: color .2s;
}

.save-indicator,
.save-pending,
.save-saving {
  color: var(--text-3);
}

.save-saved {
  color: var(--success);
}

.save-error {
  color: var(--error);
}

.save-text {
  line-height: 1;
}

.save-retry {
  background: transparent;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font: inherit;
  font-size: 12.5px;
  margin: -2px -6px;
  padding: 2px 6px;
  transition: background .16s var(--ease-out),color .16s var(--ease-out);
}

.save-retry:hover {
  background: var(--bg-hover);
}

.save-retry:active {
  transform: scale(.97);
}

.save-retry:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

@media (prefers-reduced-motion:reduce) {
  .save-fade-enter-active,
  .save-fade-leave-active,
  .save-retry {
    transition: none;
  }
}

.save-fade-enter-active,
.save-fade-leave-active {
  transition: opacity .3s;
}

.save-fade-enter-from,
.save-fade-leave-to {
  opacity: 0;
}
</style>
