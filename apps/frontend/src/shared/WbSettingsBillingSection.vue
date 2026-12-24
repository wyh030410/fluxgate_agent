<script setup lang="ts">
import { computed, onBeforeUnmount, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { studioDesktop } from "@/shared/lib/theme.js";
import { fluxgate } from "@/shared/lib/collabConfig.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { fn_ih2, fn_jm, fn_lC2, fn_usage } from "@/shared/lib/usageApi.js";

const $window = window;
const {
  t
} = useI18n();
const workbenchHost = useWorkbenchHost();
const {
  context,
  loadUsage
} = fn_usage(workbenchHost);
const snapshot = ref(null);
const state4 = ref(false);
const state5 = ref(false);
const value = fn_lC2(loadUsage);
const computedValue = computed(() => context.value && fn_jm(snapshot.value, context.value) ? snapshot.value : null);
const computedValue2 = computed(() => computedValue.value?.status === 'ready' ? fn_ih2(computedValue.value.balance) : '--');
async function fn() {
  const value3 = context.value;
  if (!value3) return;
  state4.value = true;
  state5.value = false;
  const loadResult = await value.load(value3);
  if (loadResult.state !== 'obsolete') {
    state4.value = false;
    if (loadResult.state === 'ready') {
      snapshot.value = loadResult.snapshot;
    } else {
      snapshot.value = null;
      state5.value = true;
    }
  }
}
watch(context, () => {
  snapshot.value = null;
  fn();
});
onBeforeUnmount(() => value.cancel());
const value2 = studioDesktop();
function fn2() {
  value2?.openExternal?.(fluxgate);
}
</script>

<template>
  <div class="settings-pane" data-testid="settings-pane-wb-billing">
    <div class="settings-head">
      <h2 class="settings-title">{{ t('wbSettings.billing.title') }}</h2>
      <p class="settings-desc">{{ t('wbSettings.billing.desc') }}</p>
    </div>
    <section class="card svc-group">
      <div class="svc-group-head">
        <div class="svc-group-heading">
          <span class="svc-group-title">{{ t('wbSettings.billing.balance') }}</span>
          <div class="svc-group-sub">{{ t('wbSettings.billing.balanceDesc') }}</div>
        </div>
      </div>
      <div class="config-row" data-testid="wb-billing-balance-row">
        <div class="config-main">
          <div class="wb-balance" data-testid="wb-billing-balance-value">{{ computedValue2 }}</div>
          <p v-if="state4" class="wb-billing-status" role="status">{{ t('workbench.usage.loading') }}</p>
          <p v-else-if="state5" class="wb-billing-status" role="alert">{{ t('workbench.usage.usageError') }}</p>
          <p v-else-if="context &amp;&amp; context.authMode !== 'fluxgate'" class="wb-billing-status">{{ t('workbench.usage.noPlatformData') }}</p>
        </div>
        <div class="config-control">
          <button
            type="button"
            class="wb-action-btn"
            data-testid="wb-billing-topup-btn"
            @click="$window.__fluxgateContactDeveloper?.()"
          >{{ t('wbSettings.billing.openWebsite') }}</button>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.settings-pane {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 0 auto;
  max-width: 760px;
  width: 100%;
}

.settings-head {
  margin-bottom: 4px;
}

.settings-title {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: 23px;
  font-weight: 500;
  letter-spacing: -.01em;
  margin: 0;
}

.settings-desc {
  color: var(--text-2);
  font-size: 14px;
  line-height: 1.5;
  margin-top: 4px;
}

.card {
  background: var(--sh-bg-page,var(--bg-base));
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md,12px);
  box-shadow: none;
}

.sections {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.svc-group {
  overflow: hidden;
}

.svc-group-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: 10px;
  padding: 14px 20px;
}

.svc-group-heading {
  min-width: 0;
}

.svc-group-title {
  color: var(--text-0);
  font-size: 15px;
  font-weight: 600;
}

.svc-group-sub {
  color: var(--text-3);
  font-size: 13px;
  margin-top: 2px;
}

.config-row {
  align-items: center;
  display: flex;
  gap: 12px;
  padding: 12px 20px;
  transition: background .12s var(--ease-out);
}

.config-row+.config-row {
  border-top: 1px solid var(--border);
}

.provider-badge {
  align-items: center;
  background: var(--accent);
  border-radius: 8px;
  box-shadow: none;
  color: var(--on-accent);
  display: flex;
  flex-shrink: 0;
  font-size: 14px;
  font-weight: 600;
  height: 34px;
  justify-content: center;
  width: 34px;
}

.provider-badge.style-badge {
  background: var(--bg-1);
  border: 1px solid var(--border);
  color: var(--text-1);
}

.provider-badge[data-provider=openai] {
  background: #10a37f;
}

.provider-badge[data-provider=gemini] {
  background: #4285f4;
}

.provider-badge[data-provider=volcengine] {
  background: #ff5c39;
}

.provider-badge.has-icon {
  background: var(--bg-2);
}

.provider-badge-icon {
  height: 20px;
  -o-object-fit: contain;
  object-fit: contain;
  width: 20px;
}

.config-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.config-line {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}

.config-name {
  color: var(--text-0);
  font-size: 14.5px;
  font-weight: 600;
}

.config-sub {
  color: var(--text-3);
  font-size: 12.5px;
}

.config-empty {
  color: var(--text-3);
  font-size: 13px;
  padding: 14px 20px;
}

.config-switch {
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
}

.config-switch input:focus-visible+.switch {
  box-shadow: 0 0 0 3.5px var(--button-focus);
}

.btn-icon.btn-sm {
  height: 30px;
  min-height: 30px;
  min-width: 30px;
  width: 30px;
}

.config-tip {
  color: var(--text-3);
  cursor: help;
  display: inline-flex;
  margin-left: 4px;
  vertical-align: middle;
}

.lang-picker {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm,8px);
  display: inline-flex;
  flex-shrink: 0;
  gap: 2px;
  padding: 2px;
}

.lang-option {
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  line-height: 1;
  min-height: 26px;
  padding: 0 12px;
  transition: background .12s var(--ease-out),color .12s var(--ease-out);
  white-space: nowrap;
}

.lang-option.on,
.lang-option:hover {
  color: var(--text-0);
}

.lang-option.on {
  background: var(--bg-base);
  box-shadow: 0 0 0 1px var(--border);
  font-weight: 600;
}

.lang-option:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.field-label {
  color: var(--text-1);
  font-size: 13px;
  font-weight: 550;
}

.field-hint {
  color: var(--text-3);
  font-size: 12px;
  margin-top: 2px;
}

.required {
  color: var(--error);
}

.config-dialog {
  width: min(720px,calc(100vw - 40px));
}

.config-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dialog-sub {
  color: var(--text-2);
  font-size: 13px;
  margin-top: 4px;
}

.wb-action-btn {
  background: var(--sh-bg-page,var(--bg-base));
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text-0);
  cursor: pointer;
  font-size: 14px;
  padding: 5px 12px;
}

.wb-balance {
  color: var(--text-0);
  font-size: 21px;
  font-weight: 500;
  padding: 4px 0;
}

.wb-billing-status {
  color: var(--text-2);
  font-size: 13px;
  margin: 4px 0 0;
}

[role=alert] {
  color: var(--action-danger);
}
</style>
