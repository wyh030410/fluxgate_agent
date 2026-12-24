<script setup>
import { unref, useId } from "vue";
import { useI18n } from "vue-i18n";

defineProps({
  modelValue: {
    type: String,
    default: 'fluxgate_gateway',
    validator: arg => ['fluxgate_gateway', 'windows_offline'].includes(arg)
  }
});
const emit = defineEmits(['update:modelValue']);
const {
  t
} = useI18n();
const name = useId();
</script>

<template>
  <fieldset class="voice-provider-settings">
    <legend>{{ t('workbench.voice.settingsTitle') }}</legend>
    <label>
      <input
        type="radio"
        :name="name"
        value="fluxgate_gateway"
        :checked="modelValue === 'fluxgate_gateway'"
        @change="emit('update:modelValue', 'fluxgate_gateway')"
      >
      <span>{{ t('workbench.voice.fluxgateGateway') }}</span>
    </label>
    <label>
      <input
        type="radio"
        :name="name"
        value="windows_offline"
        :checked="modelValue === 'windows_offline'"
        @change="emit('update:modelValue', 'windows_offline')"
      >
      <span>{{ t('workbench.voice.windowsOffline') }}</span>
    </label>
    <p>{{ modelValue === 'windows_offline' ? t('workbench.voice.offlineNote') : t('workbench.voice.remoteNote') }}</p>
  </fieldset>
</template>

<style scoped>
.voice-provider-settings {
  border: 0;
  color: var(--text-0);
  display: grid;
  font: 15px/1.45 var(--font-body);
  gap: 10px;
  min-width: 0;
  padding: 0;
}

.voice-provider-settings legend {
  font-weight: 600;
  margin-bottom: 4px;
}

.voice-provider-settings label {
  align-items: center;
  cursor: pointer;
  display: flex;
  gap: 9px;
}

.voice-provider-settings input {
  accent-color: var(--action-primary);
}

.voice-provider-settings p {
  color: var(--text-2);
  font-size: 13px;
  margin: 0;
}
</style>
