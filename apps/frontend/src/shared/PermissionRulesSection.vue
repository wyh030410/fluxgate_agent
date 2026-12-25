<script setup lang="ts">
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import PermissionMark from "@/shared/PermissionMark.vue";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbAlert from "@/shared/WbAlert.vue";

defineProps({
  rules: {},
  loading: {
    type: Boolean,
    default: false
  },
  disabled: {
    type: Boolean,
    default: false
  },
  error: {
    default: null
  }
});
const emit = defineEmits(['revoke']);
const {
  t
} = useI18n();
</script>

<template>
  <WbFrame aria-labelledby="wb-rules-title" panel-padding="none" data-testid="workbench-permission-rules">
    <p v-if="loading" class="wb-empty" role="status">{{ t('workbenchPerm.loading') }}</p>
    <p v-else-if="!rules.length" class="wb-empty">{{ t('workbenchPerm.noSavedRules') }}</p>
    <ul v-else class="wb-rule-list">
      <li
        v-for="rule in rules"
        :key="rule.id"
        class="wb-rule-row"
        :data-testid="`workbench-permission-rule-${rule.id}`"
      >
        <div class="wb-rule-copy">
          <code>{{ rule.rule }}</code>
          <span>{{ rule.projectLabel || t('workbenchPerm.currentProject') }}</span>
        </div>
        <WbButton
          variant="ghost"
          size="xs"
          :disabled="disabled"
          :aria-label="t('workbenchPerm.revokeRuleAria', { rule: rule.rule })"
          @click="emit('revoke', rule.id)"
        >{{ t('workbenchPerm.revokeRule') }}</WbButton>
      </li>
    </ul>
    <div v-if="error" class="wb-error-pad">
      <WbAlert variant="danger" :description="error" />
    </div>
    <template #header>
      <div class="px-head">
        <PermissionMark name="form" />
        <div>
          <p class="wb-eyebrow">{{ t('workbenchPerm.permissionSection') }}</p>
          <h2 id="wb-rules-title" class="wb-frame__title">{{ t('workbenchPerm.savedRulesTitle') }}</h2>
          <p class="wb-frame__description">{{ t('workbenchPerm.savedRulesHint') }}</p>
        </div>
      </div>
    </template>
  </WbFrame>
</template>

<style scoped>
.wb-eyebrow {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin: 0 0 2px;
}

.wb-empty {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  margin: 0;
  padding: 14px 18px;
}

.wb-rule-list {
  display: flex;
  flex-direction: column;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-rule-row {
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
  padding: 10px 18px;
}

.wb-rule-row+.wb-rule-row {
  border-top: 1px solid var(--wb-border);
}

.wb-rule-copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.wb-rule-copy code {
  background: var(--wb-code-bg);
  border-radius: var(--wb-radius-xs);
  color: var(--wb-code-fg);
  font: 400 var(--wb-text-xs)/1.4 var(--font-mono,ui-monospace,monospace);
  overflow-wrap: anywhere;
  padding: 2px 6px;
  width: -moz-fit-content;
  width: fit-content;
}

.wb-rule-copy span {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.wb-error-pad {
  padding: 10px 18px;
}
</style>
