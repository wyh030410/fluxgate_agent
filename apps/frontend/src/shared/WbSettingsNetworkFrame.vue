<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbFrame from "@/shared/WbFrame.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSettingsCertificateRows from "@/shared/WbSettingsCertificateRows.vue";
import WbSegmentedControl from "@/shared/WbSegmentedControl.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import { isProxyAddress } from "@/shared/lib/proxyAddress.js";
import { settingsTarget } from "@/shared/lib/settingsDialogState.js";
import { useSettingValue } from "@/shared/lib/usageApi.js";

const { t } = useI18n();
const { value: proxyUrl, setValue: setProxyUrl } = useSettingValue('network.proxyUrl');
const { value: skipDomainCheck, setValue: setSkipDomainCheck } = useSettingValue('webFetch.skipDomainCheck');
const modeOf = (value) => (value === 'direct' ? 'direct' : value ? 'custom' : 'system');
const mode = ref(modeOf(proxyUrl.value));
const address = ref('');
const invalid = ref(false);
const options = computed(() => ['system', 'direct', 'custom'].map((value) => ({
  value,
  label: t(`wbSettings.network.proxyModes.${value}`),
  testId: `wb-network-proxy-${value}`
})));
watch(proxyUrl, (value) => {
  mode.value = modeOf(value);
  if (mode.value === 'custom') address.value = value;
}, { immediate: true });
function choose(next) {
  mode.value = next;
  invalid.value = false;
  if (next === 'custom') return address.value && saveAddress();
  setProxyUrl(next === 'direct' ? 'direct' : null);
}
/** "127.0.0.1:7890" is enough. Saved when the field is left or Enter is pressed. */
function saveAddress() {
  const text = address.value.trim();
  if (!text) return;
  const url = /^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? text : `http://${text}`;
  invalid.value = !isProxyAddress(url);
  if (invalid.value) return;
  address.value = url;
  if (url !== proxyUrl.value) setProxyUrl(url);
}
const proxyRow = ref(null);
watch([settingsTarget, proxyRow], ([target, row]) => {
  if (target !== 'wb-network-proxy-row' || !row) return;
  settingsTarget.value = null;
  row.scrollIntoView({ block: 'center' });
}, { flush: 'post', immediate: true });
</script>

<template>
  <WbFrame :title="t('wbSettings.network.title')" panel-padding="none">
    <div ref="proxyRow" class="wb-network-row" data-testid="wb-network-proxy-row">
      <div class="wb-network-main">
        <span class="wb-network-name">{{ t('wbSettings.network.proxy') }}</span>
        <p class="wb-network-sub">{{ t(`wbSettings.network.proxyDesc.${mode}`) }}</p>
      </div>
      <WbSegmentedControl
        size="sm"
        :model-value="mode"
        :options="options"
        :aria-label="t('wbSettings.network.proxy')"
        data-testid="wb-network-proxy-picker"
        @update:modelValue="choose"
      />
    </div>
    <div v-if="mode === 'custom'" class="wb-network-row is-address" data-testid="wb-network-address-row">
      <div class="wb-network-main">
        <WbInput
          v-model="address"
          size="sm"
          spellcheck="false"
          autocomplete="off"
          placeholder="http://127.0.0.1:7890"
          :invalid="invalid"
          :aria-label="t('wbSettings.network.address')"
          data-testid="wb-network-address"
          @change="saveAddress"
          @keydown.enter="saveAddress"
        />
        <p v-if="invalid" class="wb-network-error" role="alert" data-testid="wb-network-address-error">{{ t('wbSettings.network.addressInvalid') }}</p>
      </div>
    </div>
    <WbSettingsCertificateRows />
    <div class="wb-network-row is-ruled" data-testid="wb-network-webfetch-row">
      <div class="wb-network-main">
        <span class="wb-network-name">{{ t('wbSettings.network.webFetch') }}</span>
        <p class="wb-network-sub">{{ t('wbSettings.network.webFetchDesc') }}</p>
      </div>
      <WbSwitch
        :model-value="skipDomainCheck"
        :aria-label="t('wbSettings.network.webFetch')"
        data-testid="wb-network-webfetch-toggle"
        @update:modelValue="setSkipDomainCheck"
      />
    </div>
  </WbFrame>
</template>

<style scoped>
.wb-network-row {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  min-width: 0;
  padding: 13px 18px;
}

.wb-network-row.is-ruled,
.wb-network-row+.wb-network-row {
  border-top: 1px solid var(--wb-border);
}

.wb-network-row.is-address {
  border-top: 0;
  padding-top: 0;
}

.wb-network-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.wb-network-name {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  font-weight: 500;
  line-height: 1.35;
}

.wb-network-sub,
.wb-network-error {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.45;
  margin: 0;
}

.wb-network-error {
  color: var(--wb-danger-fg);
}

@media (max-width:639px) {
  .wb-network-row {
    align-items: flex-start;
    flex-wrap: wrap;
  }
}
</style>
