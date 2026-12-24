<script setup lang="ts">
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fluxgate } from "@/shared/lib/collabConfig.js";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { fn_ih2, fn_jm, fn_uc } from "@/shared/lib/usageApi.js";

const $window = window;
const props = defineProps({
  context: {},
  snapshot: {},
  loading: {
    type: Boolean,
    default: false
  },
  error: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['refresh']);
const {
  t,
  locale
} = useI18n();
const computedValue = computed(() => fn_jm(props.snapshot, props.context) ? props.snapshot : null);
</script>

<template>
  <section class="wb-account-usage" :aria-label="t('workbench.usage.accountTitle')" data-testid="account-usage">
    <h3>{{ t('workbench.usage.accountTitle') }}</h3>
    <p v-if="context.authMode === 'anthropic_key'" data-testid="usage-no-plan">{{ t('workbench.usage.keyNoPlan') }}</p>
    <p v-else-if="context.authMode === 'official'" data-testid="usage-no-plan">{{ t('workbench.usage.officialNoQuota') }}</p>
    <p v-if="loading &amp;&amp; computedValue?.status !== 'ready'" role="status">{{ t('workbench.usage.loading') }}</p>
    <p v-else-if="error || computedValue?.status === 'error'" role="alert">{{ t('workbench.usage.usageError') }}</p>
    <template v-else-if="context.authMode === 'fluxgate'">
      <dl v-if="computedValue?.status === 'ready'">
        <dt>{{ t('workbench.usage.balance') }}</dt>
        <dd data-testid="usage-balance">{{ fn_ih2(computedValue.balance) }}</dd>
      </dl>
      <p v-else>{{ t('workbench.usage.noPlatformData') }}</p>
      <p v-if="computedValue?.usage">{{ t('workbench.usage.period') }}: {{ fn_uc(computedValue.usage.periodStart, locale) }} – {{ fn_uc(computedValue.usage.periodEnd, locale) }}</p>
    </template>
    <p>{{ t('workbench.usage.connection') }}: <strong data-testid="usage-connection">{{ t(`workbench.usage.auth.${context.authMode}`) }}</strong></p>
    <p data-testid="usage-source">{{ t('workbench.usage.source') }}: {{ t(`workbench.usage.sourceLabel.${context.authMode}`) }}</p>
    <p data-testid="usage-asof">{{ t('workbench.usage.asOf') }}: {{ fn_uc(computedValue?.asOf ?? null, locale) }}</p>
    <p v-if="computedValue">{{ t('workbench.usage.checkedAt') }}: {{ fn_uc(computedValue.checkedAt, locale) }}</p>
    <p class="wb-quota-note">{{ t('workbench.usage.localNotQuota') }}</p>
    <template v-if="context.authMode === 'fluxgate'"><button
        type="button"
        class="sh-btn"
        :disabled="loading"
        data-testid="usage-refresh"
        @click="() => emit('refresh')"
      >{{ t('workbench.usage.refresh') }}</button> <button
        type="button"
        class="sh-btn"
        data-testid="usage-open-website"
        @click="() => $window.__fluxgateOpenOfficialSite(() => useDesktopStatus().openUrl(fluxgate + '/usage'), fluxgate + '/usage')"
      >{{ t('account.page.logsOpen') }}</button></template>
  </section>
</template>

<style scoped>
.wb-account-usage {
  color: var(--text-0);
  font-size: 14px;
  min-width: 0;
  overflow-wrap: anywhere;
}

h3 {
  font-size: 15px;
  margin: 0 0 10px;
}

p {
  color: var(--text-2);
  font-size: 13px;
  line-height: 1.5;
  margin: 0 0 4px;
}

dd,
strong {
  color: var(--text-0);
}

dl {
  align-items: baseline;
  margin: 8px 0;
  display: grid;
  gap: 8px;
  grid-template-columns: minmax(0,1fr) minmax(0,1fr);
}

dd,
dt {
  margin: 0;
}

dd {
  font-size: 21px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  text-align: end;
}

.wb-quota-note {
  border-top: 1px solid var(--border);
  margin: 10px 0;
  padding-top: 10px;
}

[role=alert] {
  color: var(--action-danger);
}

button:focus-visible {
  outline: 2px solid var(--border-focus);
  outline-offset: 2px;
}
</style>
