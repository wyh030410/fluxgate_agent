<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import WbAlert from "@/shared/WbAlert.vue";
import WbButton from "@/shared/WbButton.vue";
import { deniedReason, turnDenials } from "@/workbench/lib/denials.js";

/* Auto mode refused something in this turn: one notice however often it happened, gone once the mode changes. */
const props = defineProps({
  transcript: {},
  permissionMode: {},
  busy: { type: Boolean, default: false }
});
const emit = defineEmits(['setPermissionMode']);
const { t } = useI18n();
const denials = computed(() => props.permissionMode === 'auto' ? turnDenials(props.transcript ?? []) : []);
const last = computed(() => denials.value.at(-1) ?? null);
const title = computed(() => denials.value.length > 1 ? t('workbenchApproval.denied.titleMore', { n: denials.value.length }) : t('workbenchApproval.denied.title', { tool: last.value?.name }));
</script>

<template>
  <WbAlert v-if="last" variant="warning" :title="title" :description="deniedReason(last.denial, t)" data-testid="workbench-denied-notice">
    <template #action>
      <WbButton
        variant="outline"
        size="xs"
        :disabled="busy"
        data-testid="workbench-denied-manual"
        @click="emit('setPermissionMode', { mode: 'default' })"
      >{{ t('workbenchApproval.denied.switchManual') }}</WbButton>
    </template>
  </WbAlert>
</template>
