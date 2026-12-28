<script lang="ts">
import { computed, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { request } from "@/shared/lib/api.js";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbMenu from "@/shared/WbMenu.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import { fn_appsWarnBrowser, fn_kce } from "@/shared/lib/computerUseApi.js";
import WbSegmentedControl from "@/shared/WbSegmentedControl.vue";
import WbSelect from "@/shared/WbSelect.vue";

const const_Sce2 = ['deny', 'ask', 'allow'];
const const__d = ['view', 'click', 'full'];
const const_Cce2 = ['screen_capture', 'input_control'];
function fn_Tce(arg) {
  return arg.system.supported ? arg.settings.enabled ? arg.system.checkedAt ? arg.system.ready ? 'ready' : 'needs_permission' : 'checking' : 'off' : 'unsupported';
}
function fn_xce(arg, arg2) {
  const settingsUrl = arg.settingsUrl;
  return !settingsUrl || arg.state === 'granted' ? null : settingsUrl.startsWith('x-apple.systempreferences:') ? arg2 : settingsUrl === 'ms-settings:privacy' ? 'privacy' : null;
}
const set24 = new Set(['constrained_language', 'compile_failed', 'helper_integrity', 'helper_missing', 'helper_timeout', 'unsupported_platform', 'macos_permission', 'capture_unavailable', 'input_unavailable', 'desktop_locked']);
function fn_Ace(arg) {
  return const_Cce2.map(permission3 => {
    const value = arg.permissions[permission3],
      value2 = value.state === 'granted' ? null : value.reason && set24.has(value.reason) ? value.reason : value.state === 'not_determined' ? 'not_checked' : 'other';
    return {
      permission: permission3,
      state: value.state,
      reasonKey: value2 ? `workbench.computerUse.reason.${value2}` : null,
      target: fn_xce(value, permission3)
    };
  });
}
function fn_gp2(arg) {
  if (!arg.configurable || !arg.maxLevel) return [];
  const value = const__d.indexOf(arg.maxLevel);
  return const__d.slice(0, value + 1);
}
function fn_Ice(arg, arg2) {
  return arg.defaultLevel ? (arg.category === 'browser' || arg.category === 'terminal') && const__d.indexOf(arg2) > const__d.indexOf(arg.defaultLevel) : false;
}
function fn_computerUseAppsRaiseConfirmBrowser(arg) {
  return arg.category === 'browser' ? 'workbench.computerUse.apps.raiseConfirmBrowser' : 'workbench.computerUse.apps.raiseConfirm';
}
function fn_Rce(arg, arg2) {
  return arg.category === 'file_manager' && arg2 === 'allow' && arg.access !== 'allow';
}
function fn_Oce(arg) {
  const fn = (arg2, arg3) => arg2.displayName.localeCompare(arg3.displayName);
  return {
    denied: arg.filter(item => item.access === 'deny').sort(fn),
    allowed: arg.filter(item => item.access === 'allow').sort(fn),
    ask: arg.filter(item => item.access === 'ask').sort(fn)
  };
}
function fn_Dce(arg, arg2) {
  const set25 = new Set(arg2.map(item => item.appId));
  return arg.filter(item => item.configurable && !set25.has(item.appId));
}
</script>

<script setup lang="ts">
const {
  t
} = useI18n();
const value = fn_kce(request);
const stateResult = ref(null);
const state4 = ref(false);
const disabled = ref(false);
const disabled2 = ref(false);
const open2 = ref(false);
const state5 = ref([]);
const state6 = ref(null);
const fn = () => typeof window < 'u' ? window.studioDesktop : undefined;
const computedValue = computed(() => typeof fn()?.workbench?.computerUse?.openSystemSettings == 'function');
const dataStatus = computed(() => stateResult.value ? fn_Tce(stateResult.value) : 'off');
const unsupported = computed(() => dataStatus.value === 'unsupported');
const variant = computed(() => dataStatus.value === 'ready' ? 'success' : dataStatus.value === 'needs_permission' ? 'danger' : 'secondary');
const computedValue2 = computed(() => stateResult.value ? fn_Ace(stateResult.value.system) : []);
const computedValue3 = computed(() => fn_Oce(stateResult.value?.apps ?? []));
const computedValue4 = computed(() => [{
  key: 'denied',
  label: 'workbench.computerUse.apps.denied',
  apps: computedValue3.value.denied
}, {
  key: 'allowed',
  label: 'workbench.computerUse.apps.allowed',
  apps: computedValue3.value.allowed
}, {
  key: 'ask',
  label: 'workbench.computerUse.apps.ask',
  apps: computedValue3.value.ask
}]);
const computedValue5 = computed(() => fn_Dce(state5.value, stateResult.value?.apps ?? []));
const computedValue6 = computed(() => (stateResult.value?.hidden ?? []).map(item => item.appName || item.appId).join(t('workbench.computerUse.hidden.sep')));
const options3 = computed(() => const_Sce2.map(value2 => ({
  value: value2,
  label: t(`workbench.computerUse.access.${value2}`)
})));
function fn2(arg) {
  return fn_gp2(arg).map(value2 => ({
    value: value2,
    label: t(`workbench.computerUse.level.${value2}`)
  }));
}
const options4 = computed(() => [{
  value: 'foreground',
  label: t('workbench.computerUse.options.foreground')
}, {
  value: 'background',
  label: t('workbench.computerUse.options.background')
}]);
const items = computed(() => {
  const value2 = {
    kind: 'group-label',
    id: 'cu-add-head',
    label: t('workbench.computerUse.apps.addPick')
  };
  return computedValue5.value.length === 0 ? [value2, {
    kind: 'item',
    id: 'cu-add-empty',
    label: t('workbench.computerUse.apps.addEmpty'),
    disabled: true
  }] : [value2, ...computedValue5.value.map(item => ({
    kind: 'item',
    id: `cu-add-${item.appId}`,
    label: `${item.displayName} (${t(`workbench.computerUse.category.${item.category}`)})`,
    onSelect: () => {
      fn11(item);
    }
  }))];
});
watch(open2, async arg => {
  if (arg) try {
    state5.value = await value.runningApps();
  } catch {
    state5.value = [];
  }
});
async function handleCancel() {
  try {
    stateResult.value = await value.state();
    state4.value = false;
  } catch {
    state4.value = true;
  }
}
async function fn3(arg) {
  disabled.value = true;
  try {
    stateResult.value = await value.updateSettings(arg);
  } catch {
    await handleCancel();
  } finally {
    disabled.value = false;
  }
}
async function handleUpdateModelValue(enabled) {
  await fn3({
    enabled
  });
}
async function handleClick() {
  disabled2.value = true;
  try {
    const checkResult = await value.check();
    if (stateResult.value) {
      stateResult.value = {
        ...stateResult.value,
        system: checkResult
      };
    }
    await handleCancel();
  } finally {
    disabled2.value = false;
  }
}
async function fn4(arg) {
  await fn()?.workbench?.computerUse?.openSystemSettings?.(arg);
}
function fn5(arg) {
  if (!stateResult.value) return;
  const value2 = stateResult.value.apps.filter(app => app.appId !== arg.appId);
  stateResult.value = {
    ...stateResult.value,
    apps: arg.source === 'user' ? [...value2, arg] : value2
  };
}
function fn6(arg) {
  return fn_appsWarnBrowser(arg, arg.level);
}
async function fn7(arg, access) {
  if (arg.access !== access) {
    if (fn_Rce(arg, access)) {
      state6.value = {
        message: t('workbench.computerUse.apps.allowConfirmFileManager', {
          app: arg.displayName
        }),
        onAccept: async () => {
          fn5(await value.setApp(arg.appId, {
            access,
            displayName: arg.displayName,
            exePath: arg.exePath
          }));
        }
      };
      return;
    }
    fn5(await value.setApp(arg.appId, {
      access,
      displayName: arg.displayName,
      exePath: arg.exePath
    }));
  }
}
async function fn8(arg, arg2) {
  if (arg.level === arg2) return;
  const handleAccept = async () => {
    fn5(await value.setApp(arg.appId, {
      access: arg.access,
      levelOverride: arg2 === arg.defaultLevel ? null : arg2,
      displayName: arg.displayName,
      exePath: arg.exePath
    }));
  };
  if (fn_Ice(arg, arg2)) {
    state6.value = {
      message: t(fn_computerUseAppsRaiseConfirmBrowser(arg), {
        app: arg.displayName
      }),
      onAccept: handleAccept,
      onCancel: handleCancel
    };
    return;
  }
  await handleAccept();
}
async function handleConfirm() {
  const value2 = state6.value;
  state6.value = null;
  if (value2) {
    await value2.onAccept();
  }
}
async function handleCancel2() {
  const value2 = state6.value;
  state6.value = null;
  if (value2?.onCancel) {
    await value2.onCancel();
  }
}
async function fn9(arg) {
  fn5(await value.revokeApp(arg.appId));
}
async function fn10(arg) {
  fn5(await value.resetApp(arg.appId));
}
async function fn11(arg) {
  open2.value = false;
  fn5(await value.setApp(arg.appId, {
    access: arg.access,
    displayName: arg.displayName,
    exePath: arg.exePath
  }));
}
async function handleClick2() {
  await value.restoreHidden();
  await handleCancel();
}
onMounted(handleCancel);
</script>

<template>
  <div class="cu-settings" data-testid="workbench-cu-settings">
    <div class="cu-head">
      <h2 class="cu-h">{{ t('workbench.computerUse.title') }}</h2>
      <p class="cu-desc" :data-testid="unsupported ? 'workbench-cu-unsupported' : undefined">{{ t(unsupported ? 'workbench.computerUse.reason.unsupported_platform' : 'workbench.computerUse.desc') }}</p>
    </div>
    <WbAlert v-if="state4" variant="danger" :description="t('workbench.computerUse.loadFailed')">
      <template #action>
        <WbButton variant="outline" size="xs" @click="handleCancel">{{ t('workbench.computerUse.retry') }}</WbButton>
      </template>
    </WbAlert>
    <template v-else-if="stateResult &amp;&amp; !unsupported">
      <WbFrame panel-padding="none">
        <div class="cu-row">
          <span class="cu-row-main">
            <span class="cu-name">{{ t('workbench.computerUse.enable') }}</span>
            <span class="cu-sub">{{ t('workbench.computerUse.enableDesc') }} {{ t('workbench.computerUse.restartHint') }}</span>
          </span>
          <WbBadge :variant="variant" size="sm" :data-status="dataStatus">{{ t(`workbench.computerUse.status.${dataStatus}`) }}</WbBadge>
          <WbSwitch
            :model-value="stateResult.settings.enabled"
            :disabled="disabled"
            :aria-label="t('workbench.computerUse.enable')"
            data-testid="workbench-cu-enable"
            @update:modelValue="handleUpdateModelValue"
          />
        </div>
      </WbFrame>
      <WbFrame
        v-if="stateResult.settings.enabled"
        :title="t('workbench.computerUse.system.title')"
        panel-padding="none"
      >
        <div
          v-for="item in computedValue2"
          :key="item.permission"
          class="cu-row"
          :data-testid="`workbench-cu-perm-${item.permission}`"
        >
          <span
            class="cu-dot"
            :class="item.state === 'granted' ? 'ok' : item.state === 'not_determined' ? 'idle' : 'err'"
            aria-hidden="true"
          />
          <span class="cu-row-main">
            <span class="cu-name">{{ t(`workbench.computerUse.permission.${item.permission}`) }} · {{ t(`workbench.computerUse.state.${item.state}`) }}</span>
            <span v-if="item.reasonKey" class="cu-sub">{{ t(item.reasonKey) }}</span>
          </span>
          <WbButton
            v-if="item.target &amp;&amp; computedValue"
            variant="outline"
            size="sm"
            @click="fn4(item.target)"
          >{{ t('workbench.computerUse.system.openSettings') }}</WbButton>
        </div>
        <template #header-action>
          <WbButton
            variant="outline"
            size="sm"
            :loading="disabled2"
            :disabled="disabled2"
            data-testid="workbench-cu-check"
            @click="handleClick"
          >{{ t('workbench.computerUse.system.check') }}</WbButton>
        </template>
      </WbFrame>
      <WbFrame
        :title="t('workbench.computerUse.apps.title')"
        :description="t('workbench.computerUse.apps.desc')"
        panel-padding="none"
      >
        <template #header-action>
          <WbMenu v-model:open="open2" :items="items" align="end" data-testid="workbench-cu-add-menu">
            <template #trigger>
              <WbButton
                variant="outline"
                size="sm"
                data-testid="workbench-cu-add"
              >{{ t('workbench.computerUse.apps.add') }}</WbButton>
            </template>
          </WbMenu>
        </template>
        <div v-if="stateResult.apps.length === 0" class="cu-sub cu-pad">{{ t('workbench.computerUse.apps.empty') }}</div>
        <template v-for="item in computedValue4" :key="item.key">
          <div v-if="item.apps.length" class="cu-group-title">{{ t(item.label) }}</div>
          <div
            v-for="app in item.apps"
            :key="app.appId"
            class="cu-row cu-app"
            :data-testid="`workbench-cu-app-${app.appId}`"
          >
            <span class="cu-row-main">
              <span class="cu-name-line">
                <span class="cu-name">{{ app.displayName }}</span>
                <WbBadge variant="secondary" size="sm">{{ t(`workbench.computerUse.category.${app.category}`) }}</WbBadge>
              </span>
              <span v-if="app.exePath" class="cu-sub cu-path" :title="app.exePath">{{ app.exePath }}</span>
              <span v-if="fn6(app)" class="cu-sub cu-warn">{{ t(fn6(app)) }}</span>
            </span>
            <WbSegmentedControl
              size="sm"
              :model-value="app.access"
              :options="options3"
              :aria-label="app.displayName"
              @update:modelValue="fn7(app, $event)"
            />
            <WbSelect
              v-if="fn_gp2(app).length > 1"
              class="cu-level-select"
              size="sm"
              :model-value="app.level ?? fn_gp2(app)[0]"
              :options="fn2(app)"
              :aria-label="app.displayName"
              @update:modelValue="fn8(app, $event)"
            />
            <span v-else class="cu-sub cu-level">{{ app.level ? t(`workbench.computerUse.level.${app.level}`) : '' }}</span>
            <WbButton v-if="app.access === 'allow'" variant="outline" size="xs" @click="fn9(app)">{{ t('workbench.computerUse.apps.revoke') }}</WbButton>
            <WbButton v-else-if="app.source === 'user'" variant="ghost" size="xs" @click="fn10(app)">{{ t('workbench.computerUse.apps.reset') }}</WbButton>
          </div>
        </template>
        <div v-if="stateResult.apps.length &amp;&amp; computedValue3.denied.length === 0" class="cu-sub cu-pad">{{ t('workbench.computerUse.apps.deniedEmpty') }}</div>
      </WbFrame>
      <WbFrame :title="t('workbench.computerUse.options.title')" panel-padding="none">
        <div class="cu-row">
          <span class="cu-row-main">
            <span class="cu-name">{{ t('workbench.computerUse.options.unhide') }}</span>
          </span>
          <WbSwitch
            :model-value="stateResult.settings.unhideWhenDone"
            :disabled="disabled"
            :aria-label="t('workbench.computerUse.options.unhide')"
            @update:modelValue="fn3({ unhideWhenDone: $event })"
          />
        </div>
        <div class="cu-row">
          <span class="cu-row-main">
            <span class="cu-name">{{ t('workbench.computerUse.options.hideOthers') }}</span>
          </span>
          <WbSwitch
            :model-value="stateResult.settings.hideOtherWindows"
            :disabled="disabled || stateResult.settings.inputMode === 'background'"
            :aria-label="t('workbench.computerUse.options.hideOthers')"
            @update:modelValue="fn3({ hideOtherWindows: $event })"
          />
        </div>
        <div class="cu-row">
          <span class="cu-row-main">
            <span class="cu-name">{{ t('workbench.computerUse.options.inputMode') }}</span>
          </span>
          <WbSelect
            class="cu-input-mode-select"
            size="md"
            :model-value="stateResult.settings.inputMode"
            :options="options4"
            :disabled="disabled"
            :aria-label="t('workbench.computerUse.options.inputMode')"
            @update:modelValue="fn3({ inputMode: $event })"
          />
        </div>
        <div class="cu-group-title">{{ t('workbench.computerUse.hidden.title') }}</div>
        <div v-if="stateResult.hidden.length === 0" class="cu-sub cu-pad">{{ t('workbench.computerUse.hidden.empty') }}</div>
        <div v-else class="cu-row">
          <span class="cu-row-main">
            <span class="cu-sub">{{ computedValue6 }}</span>
          </span>
          <WbButton variant="outline" size="sm" data-testid="workbench-cu-restore" @click="handleClick2">{{ t('workbench.computerUse.hidden.restore') }}</WbButton>
        </div>
        <p class="cu-sub cu-pad">{{ t('workbench.computerUse.noUndo') }}</p>
      </WbFrame>
    </template>
    <WbAlertDialog
      :open="state6 !== null"
      :title="t('workbench.computerUse.confirmTitle')"
      :description="state6?.message ?? ''"
      :cancel-label="t('workbench.computerUse.confirmCancel')"
      :confirm-label="t('workbench.computerUse.confirmOk')"
      variant="destructive"
      cancel-test-id="workbench-cu-confirm-cancel"
      confirm-test-id="workbench-cu-confirm-accept"
      data-testid="workbench-cu-confirm-dialog"
      @cancel="handleCancel2"
      @confirm="handleConfirm"
    />
  </div>
</template>

<style scoped>
.cu-settings {
  color: var(--wb-fg-1);
  gap: 16px;
  margin: 0 auto;
  max-width: 760px;
  width: 100%;
}

.cu-head,
.cu-settings {
  display: flex;
  flex-direction: column;
}

.cu-head {
  gap: 4px;
}

.cu-h {
  color: var(--wb-fg-0);
  font-size: 17px;
  font-weight: 600;
  margin: 0;
}

.cu-desc {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  margin: 0;
}

.cu-row {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  gap: 12px;
  min-height: 44px;
  padding: 12px 18px;
}

.cu-row+.cu-row {
  border-top: 1px solid var(--wb-border);
}

.cu-row-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.cu-name-line {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cu-name {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  font-weight: 500;
}

.cu-sub {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.45;
}

.cu-pad {
  margin: 0;
  padding: 10px 18px 12px;
}

.cu-path {
  font-family: var(--font-mono,ui-monospace,monospace);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cu-warn {
  color: var(--wb-warning-fg);
}

.cu-level {
  white-space: nowrap;
}

.cu-level-select {
  max-width: 100%;
  width: 148px;
}

.cu-input-mode-select {
  max-width: 100%;
  width: 240px;
}

.cu-group-title {
  border-top: 1px solid var(--wb-border);
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-weight: 500;
  padding: 10px 18px 4px;
}

.cu-dot {
  background: var(--wb-fg-placeholder);
  border-radius: var(--wb-radius-pill);
  flex: none;
  height: 8px;
  width: 8px;
}

.cu-dot.ok {
  background: var(--wb-success);
}

.cu-dot.err {
  background: var(--wb-danger);
}

.cu-dot.idle {
  background: var(--wb-fg-placeholder);
}

@media (max-width:640px) {
  .cu-app {
    flex-wrap: wrap;
  }
  .cu-app .cu-row-main {
    flex-basis: 100%;
  }
  .cu-input-mode-select {
    width: 100%;
  }
}
</style>
