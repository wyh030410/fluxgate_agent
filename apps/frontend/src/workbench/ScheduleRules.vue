<script setup lang="ts">
import { XIcon } from "lucide-vue-next";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbTooltip from "@/shared/WbTooltip.vue";

/* What the sessions of a task may do without asking, each with a button that takes it back. */
defineProps({
  rules: { default: () => [] },
  busy: { type: Boolean }
});
defineEmits(['revoke']);
const { t } = useI18n();
</script>

<template>
  <section class="sched-rules" :aria-label="t('sched.rules.title')" data-testid="sched-rules">
    <h3 class="sched-rules__title">{{ t('sched.rules.title') }}</h3>
    <p class="sched-rules__hint">{{ t(rules.length ? 'sched.rules.hint' : 'sched.rules.empty') }}</p>
    <WbFrame v-if="rules.length" panel-padding="none">
      <ul class="sched-rules__list">
        <li v-for="rule in rules" :key="rule.id" class="sched-rules__row" data-testid="sched-rule">
          <code>{{ rule.rule }}</code>
          <WbTooltip :text="t('sched.rules.revoke')">
            <WbButton
              size="icon-sm"
              variant="ghost"
              :disabled="busy"
              :aria-label="`${t('sched.rules.revoke')}: ${rule.rule}`"
              data-testid="sched-rule-revoke"
              @click="$emit('revoke', rule)"
            >
              <XIcon :size="14" :stroke-width="1.75" />
            </WbButton>
          </WbTooltip>
        </li>
      </ul>
    </WbFrame>
  </section>
</template>

<style scoped>
.sched-rules {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.sched-rules__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  margin: 0;
}

.sched-rules__hint {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  line-height: 1.5;
  margin: 0;
}

.sched-rules__list {
  list-style: none;
  margin: 0;
  max-height: 220px;
  overflow-y: auto;
  padding: 0;
}

.sched-rules__row {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  padding: 4px 6px 4px 12px;
}

.sched-rules__row + .sched-rules__row {
  border-top: 1px solid var(--wb-border);
}

.sched-rules__row code {
  color: var(--wb-fg-1);
  font: 400 var(--wb-text-xs,12px)/1.6 var(--font-mono);
  min-width: 0;
  overflow-wrap: anywhere;
}
</style>
