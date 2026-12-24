<script setup lang="ts">
import { unref, useId } from "vue";
import { useI18n } from "vue-i18n";
import WbRadioGroup from "@/ui/groups/WbRadioGroup.vue";
import WbRadioItem from "@/workbench/WbRadioItem.vue";

defineProps({
  inbound: {},
  disabled: {
    type: Boolean
  }
});
const emit = defineEmits(['change']);
const {
  t
} = useI18n();
const dataScope = useId();
const ariaLabelledby = `wb-inbound-${dataScope.replace(/[^a-zA-Z0-9_-]/g, '')}`;
const list = ['parity', 'hold', 'refuse'];
function handleUpdateModelValue(arg) {
  emit('change', arg);
}
</script>

<template>
  <div class="orch-inbound" :data-scope="dataScope">
    <div :id="ariaLabelledby" class="orch-inbound__title">{{ t('workbench.orch.inbound.title') }}</div>
    <WbRadioGroup
      :model-value="inbound?.policy ?? null"
      :disabled="disabled"
      :aria-labelledby="ariaLabelledby"
      @update:modelValue="handleUpdateModelValue"
    >
      <WbRadioItem
        v-for="value in list"
        :key="`${dataScope}:${value}`"
        :value="value"
        :label="t(`workbench.orch.inbound.policy.${value}`)"
        :disabled="disabled"
      />
    </WbRadioGroup>
    <p class="orch-inbound__note">{{ t('workbench.orch.inbound.note') }} <template v-if="inbound"> · {{ t(`workbench.orch.inbound.source.${inbound.source}`) }}</template></p>
    <p class="orch-inbound__note">{{ t('workbench.orch.scope') }}</p>
  </div>
</template>

<style scoped>
.orch-inbound {
  color: var(--wb-fg-1);
  display: grid;
  font-size: var(--wb-text-sm,13px);
  gap: 8px;
}

.orch-inbound__title {
  color: var(--wb-fg-2);
  font-weight: 600;
}

.orch-inbound__note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}
</style>
