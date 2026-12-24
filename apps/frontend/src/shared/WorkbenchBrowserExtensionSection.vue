<script lang="ts">
import { CheckIcon, CopyIcon, FolderOpenIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { request } from "@/shared/lib/api.js";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";

const const_pCe2 = ['not_paired', 'extension_disconnected', 'tab_not_found', 'tab_not_granted', 'tab_revoked', 'tab_closed', 'browser_unpaired', 'page_restricted', 'url_blocked', 'origin_changed', 'site_denied', 'sensitive_action', 'sensitive_field', 'element_not_found', 'stale_ref', 'element_not_interactable', 'invalid_args', 'interrupted', 'timeout', 'internal'];
function fn_fCe(arg) {
  return `workbench.chrome.reason.${const_pCe2.includes(String(arg)) ? arg : 'internal'}`;
}
function fn_hCe(arg) {
  return arg === 'edge' ? 'Microsoft Edge' : arg === 'chrome' ? 'Google Chrome' : 'Chromium';
}
function fn_mCe(arg) {
  try {
    return new URL(arg).host || arg;
  } catch {
    return arg;
  }
}
function fn_o_(arg, arg2) {
  return Math.max(0, Math.floor((arg - arg2) / 1000));
}
function fn_gCe(arg) {
  const value = Math.max(0, Math.floor(arg));
  return `${Math.floor(value / 60)}:${String(value % 60).padStart(2, '0')}`;
}
function fn_bCe(arg) {
  if (!arg || arg.enabled === false || !arg.listening && arg.error) return {
    state: 'unavailable',
    connected: 0,
    tabs: 0
  };
  if (arg.clients.length === 0) return {
    state: 'none',
    connected: 0,
    tabs: 0
  };
  const connected = arg.clients.filter(client3 => client3.connected).length,
    tabs = arg.clients.reduce((total, item) => total + item.tabs.length, 0);
  return {
    state: connected > 0 ? 'connected' : 'disconnected',
    connected,
    tabs
  };
}
function fn_workbenchChromeStatus(arg) {
  return {
    status: () => arg('GET', '/workbench/chrome/status'),
    createPairing: () => arg('POST', '/workbench/chrome/pairing', {}),
    cancelPairing: offerId => arg('POST', '/workbench/chrome/pairing/cancel', {
      offerId
    }),
    removeClient: clientId2 => arg('POST', '/workbench/chrome/clients/remove', {
      clientId: clientId2
    }),
    revokeTab: tab => arg('POST', '/workbench/chrome/tabs/revoke', {
      tab
    })
  };
}
</script>

<script setup lang="ts">
const props = defineProps({
  api: {},
  desktop: {
    default: null
  },
  pollMs: {
    default: 2000
  }
});
const {
  t
} = useI18n();
const anchoredToast = useAnchoredToast();
const api2 = props.api ?? fn_workbenchChromeStatus(request);
const state4 = ref(null);
const state5 = ref(false);
const state6 = ref(null);
const pairing = ref(null);
const state7 = ref(Date.now());
const loading = ref(false);
const state8 = ref(false);
const state9 = ref(null);
const description = ref('');
let value = null;
let value2 = null;
let value3 = null;
const computedValue = computed(() => fn_bCe(state4.value));
const dataExpired = computed(() => !!pairing.value && fn_o_(pairing.value.expiresAt, state7.value) === 0);
const time = computed(() => pairing.value ? fn_gCe(fn_o_(pairing.value.expiresAt, state7.value)) : '');
const computedValue2 = computed(() => [{
  id: 'chrome',
  name: 'Chrome',
  installed: !!state6.value?.browsers.chrome
}, {
  id: 'edge',
  name: 'Edge',
  installed: !!state6.value?.browsers.edge
}]);
async function fn() {
  try {
    const statusResult = await api2.status();
    state4.value = statusResult;
    if (pairing.value && !statusResult.offers.some(offer => offer.offerId === pairing.value.offerId) && !dataExpired.value) {
      pairing.value = null;
    }
  } catch {
    state4.value = null;
  } finally {
    state5.value = true;
  }
}
async function handleClick() {
  loading.value = true;
  description.value = '';
  try {
    pairing.value = await api2.createPairing();
    state7.value = Date.now();
    state8.value = false;
    await fn();
  } catch {
    description.value = t('workbench.chrome.errors.generic');
  } finally {
    loading.value = false;
  }
}
async function handleClick2() {
  const value4 = pairing.value;
  pairing.value = null;
  if (value4) {
    await api2.cancelPairing(value4.offerId).catch(() => {});
  }
}
async function fn2(arg) {
  if (pairing.value) try {
    await navigator.clipboard.writeText(pairing.value.code);
    state8.value = true;
    setTimeout(() => {
      state8.value = false;
    }, 1600);
    const currentTarget = arg?.currentTarget ?? null;
    if (currentTarget) {
      anchoredToast.show(currentTarget, t('workbench.chrome.pair.copied'));
    }
  } catch {
    description.value = t('workbench.chrome.errors.generic');
  }
}
async function fn3(value4) {
  if (state9.value !== value4) {
    state9.value = value4;
    if (value3) {
      clearTimeout(value3);
    }
    value3 = setTimeout(() => {
      state9.value = null;
    }, 4000);
    return;
  }
  state9.value = null;
  await api2.removeClient(value4).catch(() => {
    description.value = t('workbench.chrome.errors.generic');
  });
  await fn();
}
async function fn4(arg) {
  description.value = '';
  try {
    const value4 = await api2.revokeTab(arg);
    if (!value4.revoked) {
      description.value = t(fn_fCe(value4.reason));
    }
  } catch {
    description.value = t('workbench.chrome.errors.generic');
  }
  await fn();
}
async function handleClick3() {
  await props.desktop?.revealExtensionFolder().catch(() => {});
}
onMounted(async () => {
  if (fn(), value = setInterval2(() => {
    if (typeof document > 'u' || !document.hidden) {
      fn();
    }
  }, props.pollMs), value2 = setInterval2(() => {
    state7.value = Date.now();
  }, 1000), props.desktop) {
    const value4 = await props.desktop.getExtensionInfo().catch(() => null);
    if (value4 && value4.ok) {
      state6.value = {
        folder: value4.folder,
        extensionId: value4.extensionId,
        browsers: value4.browsers
      };
    }
  }
});
onBeforeUnmount(() => {
  if (value) {
    clearInterval(value);
  }
  if (value2) {
    clearInterval(value2);
  }
  if (value3) {
    clearTimeout(value3);
  }
});
</script>

<template>
  <div class="wb-settings-pane" data-testid="workbench-chrome">
    <div class="wb-settings-head">
      <h2 class="wb-settings-title">{{ t('workbench.chrome.title') }}</h2>
      <p class="wb-settings-desc">{{ t('workbench.chrome.desc') }}</p>
    </div>
    <WbAlert
      v-if="computedValue.state === 'unavailable' &amp;&amp; state5"
      variant="danger"
      data-testid="workbench-chrome-unavailable"
    >
      <template #description>
        <span>{{ t('workbench.chrome.state.unavailable') }}</span>
        <span v-if="state4?.error" class="mono">{{ state4.error }}</span>
      </template>
    </WbAlert>
    <p
      v-else-if="state4 &amp;&amp; !state4.persistent"
      class="wbc-note"
      data-testid="workbench-chrome-not-persistent"
    >{{ t('workbench.chrome.state.notPersistent') }}</p>
    <WbFrame :title="t('workbench.chrome.install.title')" panel-padding="none">
      <ol class="wbc-steps">
        <li>{{ t('workbench.chrome.install.step1') }}</li>
        <li>{{ t('workbench.chrome.install.step2') }}</li>
        <li>{{ t('workbench.chrome.install.step3') }}</li>
      </ol>
      <div v-if="state6" class="wb-settings-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('workbench.chrome.install.folder') }}</span>
          </div>
          <div
            v-if="state6.folder"
            class="wb-settings-row-sub mono wbc-wrap"
            data-testid="workbench-chrome-folder"
          >{{ state6.folder }}</div>
          <div v-else class="wb-settings-row-sub">{{ t('workbench.chrome.install.noFolder') }}</div>
          <div v-if="state6.extensionId" class="wb-settings-row-sub">{{ t('workbench.chrome.install.extensionId') }} <span class="mono">{{ state6.extensionId }}</span></div>
          <div class="wbc-browsers">
            <WbBadge
              v-for="item in computedValue2"
              :key="item.id"
              :variant="item.installed ? 'success' : 'outline'"
              size="sm"
            >{{ item.name }} · {{ item.installed ? t('workbench.chrome.install.browserFound') : t('workbench.chrome.install.browserMissing') }}</WbBadge>
          </div>
        </div>
        <div v-if="state6.folder" class="wb-settings-row-control">
          <WbButton variant="outline" size="sm" data-testid="workbench-chrome-reveal" @click="handleClick3">
            <FolderOpenIcon :size="13" :stroke-width="1.75" />
            <span>{{ t('workbench.chrome.install.reveal') }}</span>
          </WbButton>
        </div>
      </div>
    </WbFrame>
    <WbFrame
      :title="t('workbench.chrome.pair.title')"
      :description="t('workbench.chrome.pair.hint')"
      panel-padding="none"
    >
      <Transition name="wbc-fade">
        <div v-if="pairing" class="wb-settings-row" data-testid="workbench-chrome-code">
          <div class="wb-settings-row-main">
            <div class="wbc-code mono">{{ pairing.code }}</div>
            <p class="wb-settings-row-sub" :data-expired="dataExpired">{{ dataExpired ? t('workbench.chrome.pair.expired') : t('workbench.chrome.pair.expiresIn', { time: time }) }}</p>
          </div>
          <div class="wb-settings-row-control">
            <WbButton
              variant="outline"
              size="sm"
              :disabled="dataExpired"
              data-testid="workbench-chrome-copy"
              @click="fn2($event)"
            >
              <CheckIcon v-if="state8" :size="13" :stroke-width="1.75" />
              <CopyIcon v-else :size="13" :stroke-width="1.75" />
              <span>{{ state8 ? t('workbench.chrome.pair.copied') : t('workbench.chrome.pair.copy') }}</span>
            </WbButton>
            <WbButton variant="ghost" size="sm" data-testid="workbench-chrome-discard" @click="handleClick2">{{ t('workbench.chrome.pair.cancel') }}</WbButton>
          </div>
        </div>
      </Transition>
      <template #header-action>
        <WbButton
          variant="default"
          size="sm"
          :loading="loading"
          :disabled="loading || computedValue.state === 'unavailable'"
          data-testid="workbench-chrome-pair"
          @click="handleClick"
        >{{ pairing ? t('workbench.chrome.pair.again') : t('workbench.chrome.pair.create') }}</WbButton>
      </template>
    </WbFrame>
    <WbFrame :title="t('workbench.chrome.browsers.title')" panel-padding="none">
      <p v-if="!state4 || state4.clients.length === 0" class="wbc-empty">{{ t('workbench.chrome.browsers.empty') }}</p>
      <div
        v-for="client3 in state4?.clients ?? []"
        :key="client3.clientId"
        class="wbc-client"
        :data-testid="`workbench-chrome-client-${client3.label}`"
      >
        <div class="wb-settings-row">
          <span class="wbc-dot" :data-on="client3.connected" aria-hidden="true" />
          <div class="wb-settings-row-main">
            <div class="wb-settings-row-line">
              <span class="wb-settings-row-name">{{ fn_hCe(client3.brand) }}</span>
              <WbBadge :variant="client3.connected ? 'success' : 'secondary'" size="sm">{{ client3.connected ? t('workbench.chrome.browsers.connected') : t('workbench.chrome.browsers.disconnected') }}</WbBadge>
            </div>
            <p v-if="client3.browserVersion" class="wb-settings-row-sub">{{ t('workbench.chrome.browsers.version', { version: client3.browserVersion }) }}</p>
          </div>
          <div class="wb-settings-row-control">
            <WbButton
              :variant="state9 === client3.clientId ? 'destructive' : 'destructive-outline'"
              size="sm"
              :data-testid="`workbench-chrome-remove-${client3.label}`"
              @click="fn3(client3.clientId)"
            >{{ state9 === client3.clientId ? t('workbench.chrome.browsers.removeConfirm') : t('workbench.chrome.browsers.remove') }}</WbButton>
          </div>
        </div>
        <div class="wbc-tabs">
          <div class="wbc-tabs-title">{{ t('workbench.chrome.browsers.tabsTitle') }}</div>
          <p v-if="client3.tabs.length === 0" class="wb-settings-row-sub">{{ t('workbench.chrome.browsers.tabsEmpty') }}</p>
          <TransitionGroup name="wbc-fade" tag="ul" class="wbc-tab-list">
            <li
              v-for="tab in client3.tabs"
              :key="tab.handle"
              class="wbc-tab"
              :data-testid="`workbench-chrome-tab-${tab.handle}`"
            >
              <div class="wbc-tab-meta">
                <span class="wbc-tab-title">{{ tab.title || tab.url }}</span>
                <span class="wbc-tab-host">{{ fn_mCe(tab.url) }}</span>
                <span v-if="tab.suspended" class="wbc-tab-host" data-testid="workbench-chrome-tab-suspended">{{ t('workbench.chrome.reason.origin_changed') }}</span>
              </div>
              <WbButton variant="outline" size="xs" :disabled="!client3.connected" @click="fn4(tab.handle)">{{ t('workbench.chrome.browsers.revoke') }}</WbButton>
            </li>
          </TransitionGroup>
        </div>
      </div>
    </WbFrame>
    <p class="wbc-note">{{ t('workbench.chrome.safety') }}</p>
    <WbAlert v-if="description" variant="danger" :description="description" />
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
  font-size: 20px;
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

.mono {
  font-family: var(--font-mono,ui-monospace,"Cascadia Mono",Consolas,monospace);
}

.wbc-wrap {
  word-break: break-all;
}

.wbc-steps {
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-sm);
  gap: 6px;
  line-height: 1.5;
  margin: 0;
  padding: 14px 18px 12px 36px;
}

.wbc-steps+.wb-settings-row {
  border-top: 1px solid var(--wb-border);
}

.wbc-browsers {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.wbc-code {
  background: var(--wb-code-bg,var(--wb-bg-subtle));
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  color: var(--wb-code-fg,var(--wb-fg-1));
  font-size: var(--wb-text-sm);
  padding: 8px 10px;
  -webkit-user-select: all;
  -moz-user-select: all;
  user-select: all;
  word-break: break-all;
}

.wb-settings-row-sub[data-expired=true] {
  color: var(--wb-danger-fg);
}

.wbc-empty {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  margin: 0;
  padding: 14px 18px;
}

.wbc-client+.wbc-client {
  border-top: 1px solid var(--wb-border);
}

.wbc-dot {
  background: var(--wb-fg-placeholder);
  border-radius: var(--wb-radius-pill);
  flex: none;
  height: 8px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
  width: 8px;
}

.wbc-dot[data-on=true] {
  background: var(--wb-success);
}

.wbc-tabs {
  padding: 0 18px 14px 36px;
}

.wbc-tabs-title {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin-bottom: 6px;
}

.wbc-tab-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wbc-tab {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  display: flex;
  gap: 10px;
  padding: 8px 10px;
}

.wbc-tab-meta {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
}

.wbc-tab-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
}

.wbc-tab-host,
.wbc-tab-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wbc-note,
.wbc-tab-host {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.wbc-note {
  line-height: 1.5;
  margin: 0;
}

.wbc-fade-enter-active,
.wbc-fade-leave-active {
  transition: opacity var(--wb-dur-fast) var(--wb-ease-out),transform var(--wb-dur-fast) var(--wb-ease-out);
}

.wbc-fade-enter-from,
.wbc-fade-leave-to {
  opacity: 0;
  transform: translateY(-2px);
}

@media (prefers-reduced-motion:reduce) {
  .wbc-dot,
  .wbc-fade-enter-active,
  .wbc-fade-leave-active {
    transition: none;
  }
}
</style>
