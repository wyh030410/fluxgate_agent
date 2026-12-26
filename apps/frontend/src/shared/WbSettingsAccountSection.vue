<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { keyName } from "@/shared/lib/accountName.js";
import WbButton from "@/shared/WbButton.vue";
import { logout } from "@/shared/lib/desktopStatus.js";
import WbFrame from "@/shared/WbFrame.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbInputGroup from "@/shared/WbInputGroup.vue";

const {
  t,
  locale
} = useI18n();
const workbenchHost = useWorkbenchHost();
const state4 = ref(null);
const loading = ref(false);
const description = ref('');
const modelValue2 = ref('');
const state5 = ref(null);
const state6 = ref(Date.now());
let value = null;
const computedValue = computed(() => state4.value?.currentMode ?? null);
const computedValue2 = computed(() => state4.value?.modes.find(arg => arg.mode === 'fluxgate') ?? null);
const computedValue3 = computed(() => state4.value?.modes.find(arg => arg.mode === 'official') ?? null);
const computedValue4 = computed(() => state4.value?.modes.find(arg => arg.mode === 'anthropic_key') ?? null);
const computedValue5 = computed(() => computedValue2.value?.ready === true);
const computedValue6 = computed(() => state4.value?.official?.loggedIn === true || computedValue3.value?.ready === true);
const computedValue7 = computed(() => state4.value?.anthropicKey?.saved === true || computedValue4.value?.ready === true);
const computedValue8 = computed(() => keyName(computedValue2.value?.identity) ?? '');
function fn(arg) {
  return state4.value?.modes.find(arg2 => arg2.mode === arg) ?? null;
}
function fn2(arg) {
  const expiresAt = fn(arg)?.expiresAt;
  if (!expiresAt) return null;
  const value2 = Date.parse(expiresAt);
  return Number.isFinite(value2) ? value2 : null;
}
function fn3(arg) {
  const value2 = fn2(arg);
  return value2 !== null && value2 <= state6.value;
}
function fn4(arg) {
  return arg === 'fluxgate' ? computedValue5.value : arg === 'official' ? computedValue6.value : computedValue7.value;
}
function fn5(arg) {
  return fn3(arg) ? 'warning' : fn4(arg) ? computedValue.value === arg ? 'success' : 'outline' : 'secondary';
}
function fn6(arg) {
  return fn3(arg) ? t('wbSettings.account.expired') : fn4(arg) ? computedValue.value === arg ? t('wbSettings.account.current') : t('wbSettings.account.connected') : t('wbSettings.account.notConnected');
}
function fn7(arg) {
  const value2 = String(locale.value).toLowerCase().startsWith('zh') ? 'zh-CN' : 'en-US';
  try {
    return new Intl.DateTimeFormat(value2, {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    }).format(new Date(arg));
  } catch {
    return new Date(arg).toISOString();
  }
}
function fn8(arg) {
  const value2 = fn2(arg);
  if (value2 === null) return '';
  const date = fn7(value2);
  return fn3(arg) ? t('wbSettings.account.expiredAt', {
    date
  }) : t('wbSettings.account.expiresAt', {
    date
  });
}
async function fn9() {
  try {
    state4.value = await workbenchHost.api.authOverview();
    description.value = '';
  } catch {
    description.value = t('workbenchSession.requestFailed');
  }
}
async function fn10(arg, arg2, arg3 = 'POST') {
  if (!loading.value) {
    loading.value = true;
    description.value = '';
    try {
      await workbenchHost.api.authAction(arg, arg2, arg3);
      await fn9();
      await workbenchHost.refreshSettings();
      await workbenchHost.refreshModels({
        refresh: true
      });
    } catch {
      description.value = t('workbenchSession.requestFailed');
    } finally {
      loading.value = false;
    }
  }
}
async function fn11(arg) {
  const value2 = fn(arg);
  if ((!value2?.ready || fn3(arg)) && arg === 'official') return fn10('official/login', {
    method: 'claudeai'
  });
  if ((!value2?.ready || fn3(arg)) && arg === 'fluxgate') return fn10('fluxgate/connect', {});
  fn12(arg);
}
function fn12(mode) {
  if (!loading.value) {
    if (computedValue.value && computedValue.value !== mode) {
      state5.value = mode;
      return;
    }
    fn10('switch', {
      mode,
      confirm: true
    });
  }
}
async function handleConfirm() {
  const mode = state5.value;
  !mode || loading.value || (await fn10('switch', {
    mode,
    confirm: true
  }), state5.value = null);
}
function fn13(mode) {
  return mode === 'fluxgate' ? (async () => {
    if (!loading.value) {
      loading.value = true;
      description.value = '';
      try {
        await logout();
        await fn9();
        await workbenchHost.refreshSettings();
        await workbenchHost.refreshModels({
          refresh: true
        });
      } catch {
        description.value = t('workbenchSession.requestFailed');
      } finally {
        loading.value = false;
      }
    }
  })() : fn10('logout', {
    mode
  });
}
async function fn14() {
  const value2 = modelValue2.value.trim();
  !value2 || loading.value || (modelValue2.value = '', await fn10('anthropic-key', {
    key: value2
  }));
}
function fn15() {
  return fn10('anthropic-key', null, 'DELETE');
}
onMounted(() => {
  fn9();
  value = setInterval2(() => {
    state6.value = Date.now();
  }, 60000);
  value.unref?.();
});
onBeforeUnmount(() => {
  if (value) {
    clearInterval(value);
  }
});
</script>

<template>
  <div class="wb-settings-pane" data-testid="settings-pane-wb-account">
    <div class="wb-settings-head">
      <h2 class="wb-settings-title">{{ t('wbSettings.account.title') }}</h2>
      <p class="wb-settings-desc">{{ t('wbSettings.account.desc') }}</p>
    </div>
    <WbAlert v-if="description" variant="danger" :description="description" />
    <WbFrame
      :title="t('wbSettings.account.fluxgateLogin')"
      :description="t('wbSettings.account.fluxgateLoginDesc')"
      panel-padding="none"
    >
      <div class="wb-settings-row">
        <div class="wb-settings-row-main">
          <div v-if="computedValue8" class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ computedValue8 }}</span>
          </div>
          <p v-if="fn8('fluxgate')" class="wb-settings-row-sub" data-testid="wb-account-fluxgate-expiry">{{ fn8('fluxgate') }}</p>
          <p v-if="!computedValue8 &amp;&amp; !fn8('fluxgate')" class="wb-settings-row-sub">{{ t('wbSettings.account.fluxgateLoginDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbButton
            v-if="!computedValue5 || fn3('fluxgate')"
            variant="default"
            size="sm"
            :loading="loading"
            data-testid="wb-account-fluxgate-signin"
            @click="fn11('fluxgate')"
          >{{ t('wbSettings.account.signIn') }}</WbButton>
          <template v-else>
            <WbButton
              v-if="computedValue !== 'fluxgate'"
              variant="outline"
              size="sm"
              :loading="loading"
              data-testid="wb-account-fluxgate-use"
              @click="fn12('fluxgate')"
            >{{ t('wbSettings.account.useThis') }}</WbButton>
            <WbButton
              variant="destructive-outline"
              size="sm"
              :loading="loading"
              data-testid="wb-account-fluxgate-signout"
              @click="fn13('fluxgate')"
            >{{ t('wbSettings.account.signOut') }}</WbButton>
          </template>
        </div>
      </div>
      <template #header-action>
        <WbBadge :variant="fn5('fluxgate')" data-testid="wb-account-fluxgate-status">{{ fn6('fluxgate') }}</WbBadge>
      </template>
    </WbFrame>
    <WbFrame
      :title="t('wbSettings.account.officialLogin')"
      :description="t('wbSettings.account.officialLoginDesc')"
      panel-padding="none"
    >
      <div class="wb-settings-row">
        <div class="wb-settings-row-main">
          <div v-if="computedValue3?.identity" class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ computedValue3.identity }}</span>
          </div>
          <p v-if="fn8('official')" class="wb-settings-row-sub" data-testid="wb-account-official-expiry">{{ fn8('official') }}</p>
          <p v-if="!computedValue3?.identity &amp;&amp; !fn8('official')" class="wb-settings-row-sub">{{ t('wbSettings.account.officialLoginDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbButton
            v-if="!computedValue6 || fn3('official')"
            variant="default"
            size="sm"
            :loading="loading"
            data-testid="wb-account-official-signin"
            @click="fn11('official')"
          >{{ t('wbSettings.account.signIn') }}</WbButton>
          <template v-else>
            <WbButton
              v-if="computedValue !== 'official'"
              variant="outline"
              size="sm"
              :loading="loading"
              data-testid="wb-account-official-use"
              @click="fn12('official')"
            >{{ t('wbSettings.account.useThis') }}</WbButton>
            <WbButton
              variant="destructive-outline"
              size="sm"
              :loading="loading"
              data-testid="wb-account-official-signout"
              @click="fn13('official')"
            >{{ t('wbSettings.account.signOut') }}</WbButton>
          </template>
        </div>
      </div>
      <template #header-action>
        <WbBadge :variant="fn5('official')" data-testid="wb-account-official-status">{{ fn6('official') }}</WbBadge>
      </template>
    </WbFrame>
    <WbFrame
      :title="t('wbSettings.account.apiKey')"
      :description="t('wbSettings.account.apiKeyDesc')"
      panel-padding="none"
    >
      <div class="wb-settings-row">
        <div class="wb-settings-row-main">
          <p class="wb-settings-row-sub wb-account-endpoint">{{ t('wbSettings.account.keyEndpoint') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <div v-if="computedValue7" class="wb-account-key-row">
            <span class="wb-account-key-mask" data-testid="wb-account-apikey-mask">{{ state4?.anthropicKey?.label || t('wbSettings.account.keyMask') }}</span>
            <WbButton
              v-if="computedValue !== 'anthropic_key'"
              variant="outline"
              size="sm"
              :loading="loading"
              data-testid="wb-account-apikey-use"
              @click="fn12('anthropic_key')"
            >{{ t('wbSettings.account.useThis') }}</WbButton>
            <WbButton
              variant="destructive-outline"
              size="sm"
              :loading="loading"
              data-testid="wb-account-apikey-clear"
              @click="fn15()"
            >{{ t('wbSettings.account.keyClear') }}</WbButton>
          </div>
          <div v-else class="wb-account-key-row">
            <WbField class="wb-account-key-field">
              <WbInputGroup size="md" password-toggle="" copyable="" :disabled="loading">
                <WbInput
                  v-model="modelValue2"
                  type="password"
                  :placeholder="t('wbSettings.account.keyPlaceholder')"
                  autocomplete="new-password"
                  spellcheck="false"
                  data-testid="wb-account-apikey-input"
                  @keydown.enter.prevent="fn14()"
                />
              </WbInputGroup>
            </WbField>
            <WbButton
              variant="default"
              size="sm"
              :loading="loading"
              :disabled="loading || !modelValue2.trim()"
              data-testid="wb-account-apikey-save"
              @click="fn14()"
            >{{ t('wbSettings.account.keySave') }}</WbButton>
          </div>
        </div>
      </div>
      <template #header-action>
        <WbBadge :variant="fn5('anthropic_key')" data-testid="wb-account-apikey-status">{{ fn6('anthropic_key') }}</WbBadge>
      </template>
    </WbFrame>
    <WbAlertDialog
      :open="state5 !== null"
      :title="t('wbSettings.account.switching')"
      :description="t('wbSettings.account.switchConfirm')"
      :cancel-label="t('wbSettings.privacy.clearCancel')"
      :confirm-label="t('wbSettings.account.switchBtn')"
      variant="default"
      :loading="loading"
      cancel-test-id="wb-account-switch-cancel"
      confirm-test-id="wb-account-switch-confirm-btn"
      data-testid="wb-account-switch-confirm"
      @cancel="state5 = null"
      @confirm="handleConfirm"
    />
  </div>
</template>

<style scoped>
.wb-settings-pane {
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-family: var(--font-body,system-ui,sans-serif);
  gap: 20px;
  min-width: 0;
}

.wb-settings-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-bottom: 2px;
}

.wb-settings-title {
  color: var(--wb-fg-0);
  font-family: var(--font-serif,"Noto Serif SC",Georgia,serif);
  font-size: 21px;
  font-weight: 600;
  line-height: 1.3;
  margin: 0;
}

.wb-settings-desc {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  margin: 0;
}

.wb-settings-row {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  min-width: 0;
  padding: 13px 18px;
}

.wb-cloud-wrap+.wb-cloud-wrap,
.wb-cloud-wrap+.wb-settings-row,
.wb-settings-row+.wb-cloud-wrap,
.wb-settings-row+.wb-settings-row {
  border-top: 1px solid var(--wb-border);
}

.wb-settings-row.is-sub {
  background: color-mix(in srgb,var(--wb-bg-subtle) 50%,var(--wb-bg-surface));
  padding-left: 36px;
}

.wb-settings-row.is-col {
  align-items: stretch;
  flex-direction: column;
  gap: 10px;
}

.wb-settings-row-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.wb-settings-row-line {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-settings-row-name {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  font-weight: 500;
  line-height: 1.35;
}

.wb-settings-row-name.is-disabled {
  opacity: var(--wb-disabled-opacity);
}

.wb-settings-row-sub {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.45;
  margin: 0;
}

.wb-settings-row-control {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}

.wb-settings-select {
  max-width: 100%;
  width: 200px;
}

.wb-settings-input {
  max-width: 100%;
  width: 220px;
}

@media (max-width:639px) {
  .wb-settings-row {
    align-items: flex-start;
    flex-wrap: wrap;
  }
  .wb-settings-row.is-sub {
    padding-left: 24px;
  }
  .wb-settings-input,
  .wb-settings-select {
    width: 100%;
  }
}

.wb-account-endpoint {
  font-family: var(--font-mono,ui-monospace,monospace);
}

.wb-account-key-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-account-key-field {
  max-width: 100%;
  width: 248px;
}

.wb-account-key-mask {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  letter-spacing: .08em;
  padding: 4px 10px;
}
</style>
