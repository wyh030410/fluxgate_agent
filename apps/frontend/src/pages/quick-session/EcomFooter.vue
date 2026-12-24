<script setup lang="ts">
import { computed, inject, unref } from "vue";
import { useI18n } from "vue-i18n";
import { const_Jt } from "@/pages/quick-session/lib/quickSessionActions.js";

const emit = defineEmits(['submitted']);
const {
  t
} = useI18n();
const value = inject(const_Jt);
const computedValue = computed(() => value.activeRuns.value.length > 0);
const value2 = new Intl.NumberFormat('en-US', {
  useGrouping: false,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});
const computedValue2 = computed(() => {
  const length = value.plan.value.items.length,
    cost = value.cost.value;
  return cost === null ? t('ecom.footer.count', {
    n: length
  }) : t('ecom.footer.countWithCost', {
    n: length,
    amount: value2.format(cost)
  });
});
async function handleClick() {
  if (await value.generate()) {
    emit('submitted');
  }
}
</script>

<template>
  <div class="ef" data-testid="ecom-footer">
    <span class="ef-estimate" data-testid="ecom-estimate">{{ computedValue2 }}</span>
    <span class="ef-actions">
      <button
        v-if="computedValue &amp;&amp; value.canStop.value"
        type="button"
        class="sh-btn sh-btn-secondary"
        :disabled="value.isCancelling.value"
        data-testid="ecom-stop"
        @click="value.stop()"
      >{{ t('ecom.footer.stop') }}</button>
      <button
        type="button"
        class="sh-btn sh-btn-primary ef-primary"
        :disabled="computedValue || value.isSubmitting.value || value.uploading.value > 0"
        :data-state="computedValue ? 'running' : 'idle'"
        data-testid="ecom-generate"
        @click="handleClick"
      >
        <span v-if="computedValue || value.isSubmitting.value" class="ef-spinner" aria-hidden="true" />
        <span v-if="computedValue" data-testid="ecom-progress">{{ t('ecom.footer.progress', { n: value.progress.value.settled, m: value.progress.value.total }) }}</span>
        <span v-else>{{ t('ecom.footer.generate') }}</span>
      </button>
    </span>
  </div>
</template>

<style scoped>
.ef {
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
  min-height: var(--sh-btn-h);
}

.ef-estimate {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  font-variant-numeric: tabular-nums;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ef-actions {
  align-items: center;
  display: inline-flex;
  flex-shrink: 0;
  gap: 8px;
}

.ef-primary {
  font-variant-numeric: tabular-nums;
  min-width: 96px;
}

.ef-spinner {
  animation: ef-spin .8s linear infinite;
  border: 1.5px solid;
  border-radius: 50%;
  border-top: 1.5px solid transparent;
  height: 12px;
  opacity: .8;
  width: 12px;
}

@keyframes ef-spin {
  to {
    transform: rotate(1turn);
  }
}
</style>

<style>
html.lite .ef-spinner {
  animation: none !important;
}
</style>
