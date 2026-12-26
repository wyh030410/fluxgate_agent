<script lang="ts">
import { onBeforeUnmount, onMounted, ref, unref, useId } from "vue";
import { useI18n } from "vue-i18n";
import { fluxgate } from "@/shared/lib/collabConfig.js";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { keyName } from "@/shared/lib/accountName.js";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbInputGroup from "@/shared/WbInputGroup.vue";

const const_Gu = {
  fluxgate,
  official: null,
  anthropic_key: 'https://api.anthropic.com'
};
</script>

<script setup lang="ts">
const props = defineProps({
  statuses: {},
  currentMode: {},
  disabled: {
    type: Boolean,
    default: false
  },
  busy: {
    type: Boolean,
    default: false
  },
  error: {
    default: null
  }
});
const emit = defineEmits(['selectMode', 'clearMode', 'saveKey', 'clearKey']);
const list = ['not_signed_in', 'personal_key_refused', 'workbench_disconnected', 'key_missing'];
const {
  t,
  locale
} = useI18n();
const value = Object.keys(const_Gu);
const modelValue2 = ref('');
const state4 = ref(null);
const ariaLabelledby = useId();
const id = useId();
const state5 = ref(Date.now());
let value2 = null;
function fn(arg) {
  return props.statuses.find(status => status.mode === arg) ?? null;
}
function fn2(arg) {
  const expiresAt = fn(arg)?.expiresAt;
  if (!expiresAt) return null;
  const value3 = Date.parse(expiresAt);
  return Number.isFinite(value3) ? value3 : null;
}
function fn3(arg) {
  const value3 = fn2(arg);
  return value3 !== null && value3 <= state5.value;
}
function fn4(arg) {
  return fn3(arg) ? 'expired' : fn(arg)?.ready ? 'ready' : 'missing';
}
function fn5(arg) {
  const value3 = fn(arg);
  if (fn3(arg)) return t('workbenchPerm.providerStatus.expired');
  if (!value3?.ready) {
    const reason2 = value3?.reason;
    return t(`workbenchPerm.providerStatus.${reason2 && list.includes(reason2) ? reason2 : 'signedOut'}`);
  }
  return t(arg === 'anthropic_key' ? 'workbenchPerm.providerStatus.keySaved' : 'workbenchPerm.providerStatus.connected');
}
function fn6(arg) {
  const value3 = String(locale.value).toLowerCase().startsWith('zh') ? 'zh-CN' : 'en-US';
  try {
    return new Intl.DateTimeFormat(value3, {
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
function fn7(arg) {
  const value3 = fn2(arg);
  if (value3 === null) return '';
  const date = fn6(value3);
  return fn3(arg) ? t('workbenchPerm.expiredAt', {
    date
  }) : t('workbenchPerm.expiresAt', {
    date
  });
}
function fn8() {
  const value3 = modelValue2.value.trim();
  !value3 || props.disabled || props.busy || (emit('saveKey', value3), modelValue2.value = '');
}
function fn9(value3) {
  if (!(props.disabled || props.busy)) {
    if (props.currentMode && props.currentMode !== value3) {
      state4.value = value3;
      return;
    }
    emit('selectMode', value3);
  }
}
function handleConfirm() {
  if (props.disabled || props.busy) return;
  const value3 = state4.value;
  state4.value = null;
  if (value3) {
    emit('selectMode', value3);
  }
}
function handleCancel() {
  state4.value = null;
}
onMounted(() => {
  value2 = setInterval2(() => {
    state5.value = Date.now();
  }, 60000);
  value2.unref?.();
});
onBeforeUnmount(() => {
  if (value2) {
    clearInterval(value2);
  }
});
</script>

<template>
  <section
    class="wb-settings-section"
    :aria-labelledby="ariaLabelledby"
    data-testid="workbench-provider-section"
  >
    <header class="wb-section-head">
      <p class="wb-eyebrow">{{ t('workbenchPerm.accountSection') }}</p>
      <h2 :id="ariaLabelledby">{{ t('workbenchPerm.providersTitle') }}</h2>
      <p class="wb-section-description">{{ t('workbenchPerm.providersDescription') }}</p>
    </header>
    <div class="wb-provider-grid">
      <article
        v-for="item in value"
        :key="item"
        class="wb-provider-card"
        :class="{ 'is-current': currentMode === item }"
        :data-testid="`workbench-provider-${item}`"
      >
        <div class="wb-provider-card-head">
          <div>
            <h3>{{ t(`workbenchPerm.providers.${item}.title`) }}</h3>
            <p
              class="wb-provider-state"
              :data-state="fn4(item)"
              :data-testid="`workbench-provider-state-${item}`"
            >
              <span class="wb-state-dot" aria-hidden="true" />
              <span>{{ fn5(item) }}</span>
            </p>
          </div>
          <WbBadge v-if="currentMode === item" variant="success" size="sm">{{ t('workbenchPerm.currentConnection') }}</WbBadge>
        </div>
        <p class="wb-provider-copy">{{ t(`workbenchPerm.providers.${item}.description`) }}</p>
        <p v-if="const_Gu[item]" class="wb-endpoint" data-testid="workbench-provider-endpoint">{{ t('workbenchPerm.fixedEndpoint') }} <code>{{ const_Gu[item] }}</code></p>
        <p v-if="item === 'official'" class="wb-endpoint">{{ t('workbenchPerm.officialNetworkNotice') }}</p>
        <p v-if="fn(item)?.identity" class="wb-identity">{{ keyName(fn(item)?.identity) }}</p>
        <p v-if="fn7(item)" class="wb-identity" :data-testid="`workbench-provider-expires-${item}`">{{ fn7(item) }}</p>
        <form v-if="item === 'anthropic_key'" class="wb-key-form" @submit.prevent="fn8">
          <WbField :id="id" :label="t('workbenchPerm.anthropicKeyLabel')">
            <WbInputGroup size="md" password-toggle="" :disabled="disabled || busy">
              <WbInput
                v-model="modelValue2"
                type="password"
                autocomplete="new-password"
                :placeholder="t('workbenchPerm.anthropicKeyPlaceholder')"
                :disabled="disabled || busy"
                data-testid="workbench-anthropic-key-input"
              />
            </WbInputGroup>
          </WbField>
          <div class="wb-provider-actions">
            <WbButton
              type="submit"
              variant="default"
              size="sm"
              :loading="busy"
              :disabled="disabled || busy || !modelValue2.trim()"
              data-testid="workbench-save-anthropic-key"
            >{{ t('workbenchPerm.saveKey') }}</WbButton>
            <WbButton
              v-if="fn(item)?.ready"
              variant="outline"
              size="sm"
              :disabled="disabled || busy"
              data-testid="workbench-connect-anthropic-key"
              @click="fn9('anthropic_key')"
            >{{ t('workbenchPerm.providers.anthropic_key.action') }}</WbButton>
            <WbButton
              v-if="fn(item)?.ready"
              variant="ghost"
              size="sm"
              :disabled="disabled || busy"
              data-testid="workbench-clear-anthropic-key"
              @click="emit('clearKey')"
            >{{ t('workbenchPerm.clearKey') }}</WbButton>
          </div>
        </form>
        <div v-else class="wb-provider-actions">
          <WbButton
            v-if="fn3(item)"
            variant="default"
            size="sm"
            :loading="busy"
            :disabled="disabled || busy"
            :data-testid="`workbench-relogin-${item}`"
            @click="fn9(item)"
          >{{ t('workbenchPerm.relogin') }}</WbButton>
          <WbButton
            v-else
            :variant="currentMode === item ? 'outline' : 'default'"
            size="sm"
            :loading="busy"
            :disabled="disabled || busy"
            :data-testid="`workbench-connect-${item}`"
            @click="fn9(item)"
          >{{ t(`workbenchPerm.providers.${item}.action`) }}</WbButton>
          <WbButton
            v-if="currentMode === item &amp;&amp; fn(item)?.ready"
            variant="ghost"
            size="sm"
            :disabled="disabled || busy"
            :data-testid="`workbench-clear-${item}`"
            @click="emit('clearMode', item)"
          >{{ t('workbenchPerm.disconnect') }}</WbButton>
        </div>
      </article>
    </div>
    <WbAlert v-if="error" variant="danger" :description="error" />
    <WbAlertDialog
      :open="!!state4"
      :title="t('workbenchPerm.switchAuthTitle')"
      :description="t('workbenchPerm.switchAuthWarning')"
      :cancel-label="t('workbenchPerm.cancel')"
      :confirm-label="t('workbenchPerm.continueSwitch')"
      variant="default"
      :loading="busy"
      cancel-test-id="workbench-auth-switch-cancel"
      confirm-test-id="workbench-auth-switch-accept"
      data-testid="workbench-auth-switch-confirm"
      @cancel="handleCancel"
      @confirm="handleConfirm"
    />
  </section>
</template>

<style scoped>
.wb-settings-section {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.wb-section-head h2 {
  color: var(--wb-fg-0);
  font-size: 17px;
  font-weight: 600;
  line-height: 1.4;
  margin: 0;
}

.wb-eyebrow {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin: 0 0 2px;
}

.wb-section-description {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  margin: 6px 0 0;
}

.wb-provider-grid {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(3,minmax(0,1fr));
}

.wb-provider-card {
  align-items: flex-start;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg);
  box-shadow: var(--wb-shadow-xs);
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
  padding: 16px;
}

.wb-provider-card.is-current {
  border-color: var(--wb-primary);
}

.wb-provider-card-head {
  align-items: flex-start;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  width: 100%;
}

.wb-provider-card h3 {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  line-height: 1.4;
  margin: 0;
}

.wb-provider-state {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  font-size: var(--wb-text-xs);
  gap: 6px;
  margin: 4px 0 0;
}

.wb-state-dot {
  background: var(--wb-fg-placeholder);
  border-radius: var(--wb-radius-pill);
  height: 6px;
  width: 6px;
}

.wb-provider-state[data-state=ready] .wb-state-dot {
  background: var(--wb-success);
}

.wb-provider-state[data-state=expired] {
  color: var(--wb-warning-fg);
}

.wb-provider-state[data-state=expired] .wb-state-dot {
  background: var(--wb-warning);
}

.wb-identity {
  color: var(--wb-fg-3);
}

.wb-endpoint,
.wb-identity,
.wb-provider-copy {
  font-size: var(--wb-text-xs);
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-endpoint,
.wb-provider-copy {
  color: var(--wb-fg-2);
  line-height: 1.5;
}

.wb-endpoint code {
  background: var(--wb-code-bg);
  border-radius: var(--wb-radius-xs);
  color: var(--wb-code-fg);
  font: 500 var(--wb-text-xs)/1.4 var(--font-mono,ui-monospace,monospace);
  overflow-wrap: anywhere;
  padding: 1px 5px;
}

.wb-key-form {
  align-self: stretch;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.wb-provider-actions {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: auto;
}

@media (max-width:899px) {
  .wb-provider-grid {
    grid-template-columns: repeat(2,minmax(0,1fr));
  }
}

@media (max-width:639px) {
  .wb-provider-grid {
    grid-template-columns: minmax(0,1fr);
  }
}
</style>
