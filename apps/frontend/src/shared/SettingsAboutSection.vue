<script setup lang="ts">
import { CheckIcon, DownloadIcon, FileTextIcon, LoaderCircleIcon, RefreshCwIcon, ScaleIcon, StarsIcon } from "lucide-vue-next";
import { computed, onMounted, onUnmounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { studioDesktop } from "@/shared/lib/theme.js";
import { serverUpdateAPI } from "@/shared/lib/api.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { isMac } from "@/ui/groups/lib/composerFocus.js";
import { fn__S } from "@/shared/lib/anchoredToast.js";
import UpdateNotes from "@/shared/UpdateNotes.vue";
import { fn_errorsLocalAuth } from "@/shared/lib/diagnostics.js";
import { fn_settingsAboutCheckFailedToast } from "@/shared/lib/updateCard.js";

const $window = window;
const {
  t
} = useI18n();
const value = studioDesktop();
let value2;
const state4 = ref(null);
const state5 = ref(false);
const state6 = ref(false);
const downloadProgress = ref(0);
const disabled = ref(false);
const updateMode = ref('manual');
const disabled2 = computed(() => state6.value || state4.value?.status === 'downloading');
let count = 0;
let value3;
let value4;
async function fn() {
  const value5 = count;
  try {
    if (value) {
      const updateState = await value.getUpdateState();
      if (count === value5) {
        state4.value = updateState;
        downloadProgress.value = updateState.downloadProgress ?? 0;
      }
    } else {
      const stateResult = await serverUpdateAPI.state();
      if (count !== value5) return;
      updateMode.value = stateResult.updateMode || 'manual';
      state4.value = stateResult;
    }
  } catch {}
}
async function handleClick() {
  if (state5.value) return;
  const value5 = ++count;
  state5.value = true;
  try {
    if (value) {
      const value6 = await value.checkUpdate();
      if (value5 === count || state4.value?.status === 'checking') {
        state4.value = value6;
      }
    } else {
      const checkResult = await serverUpdateAPI.check();
      updateMode.value = checkResult.updateMode || 'manual';
      state4.value = checkResult;
    }
  } catch (error2) {
    fn2(error2, 'settings.about.checkFailedToast');
  } finally {
    state5.value = false;
  }
}
function fn2(arg, fallback) {
  state4.value?.status === 'error' && state4.value.error || (state4.value = {
    ...state4.value,
    status: 'error',
    error: fn_errorsLocalAuth(arg, {
      fallback
    })
  });
}
async function handleClick2() {
  if (!(!value || disabled2.value)) {
    state6.value = true;
    downloadProgress.value = 0;
    try {
      state4.value = await value.downloadUpdate();
    } catch (error2) {
      fn2(error2, 'settings.about.downloadFailed');
    } finally {
      state6.value = false;
    }
  }
}
async function handleClick3() {
  disabled.value = true;
  try {
    if (value) {
      await value.applyUpdate();
    } else {
      await serverUpdateAPI.apply();
      toast2.success(t('settings.about.serverApplyStarted'), {
        duration: 8000
      });
    }
  } catch (error2) {
    fn2(error2, value ? 'settings.about.installFailed' : 'settings.about.serverApplyFailed');
  } finally {
    disabled.value = false;
  }
}
onMounted(() => {
  value2 = fn_settingsAboutCheckFailedToast().holdInline();
  value3 = value?.onUpdateState?.(value5 => {
    count++;
    state4.value = value5;
    downloadProgress.value = value5.downloadProgress ?? 0;
  });
  value4 = value?.onUpdateProgress?.(value5 => {
    downloadProgress.value = value5;
  });
  fn();
});
onUnmounted(() => {
  value2?.();
  value3?.();
  value4?.();
});
</script>

<template>
  <div class="settings-pane" data-testid="settings-pane-about">
    <div class="settings-head">
      <h2 class="settings-title">{{ t('settings.about.title') }}</h2>
      <p class="settings-desc" data-testid="settings-about-desc">{{ state4?.disabled ? t('settings.about.title') === '关于更新' ? '本版本未启用应用内更新。请到官网 https://fluxgate.tech/ 下载新版本，覆盖安装即可；用户数据与配置保存在系统数据目录，覆盖安装不受影响。' : 'In-app updates are not enabled in this version. Download new versions from https://fluxgate.tech/ and install over this one; user data and settings live in the system data directory and are kept.' : t('settings.about.desc') }}</p>
    </div>
    <section class="card svc-group">
      <div class="svc-group-head">
        <div class="svc-group-heading">
          <span class="svc-group-title">{{ t('settings.about.currentVersion', { v: state4?.currentVersion || '…' }) }}</span>
          <div v-if="state4?.latestVersion" class="svc-group-sub">{{ t('settings.about.latestVersion', { v: state4.latestVersion }) }}</div>
        </div>
        <button
          type="button"
          class="btn btn-primary btn-sm ml-auto"
          :disabled="state5 || state4?.status === 'checking' || disabled2"
          data-testid="settings-about-check-update"
          @click="handleClick"
        ><LoaderCircleIcon v-if="state5" :size="13" class="animate-spin" /><RefreshCwIcon v-else :size="13" /> {{ t('settings.about.check') }}</button>
      </div>
      <div v-if="state4?.status === 'up-to-date'" class="config-row">
        <div class="provider-badge style-badge">
          <CheckIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('settings.about.upToDate') }}</span>
          </div>
        </div>
      </div>
      <div v-else-if="state4?.status === 'available' || state4?.status === 'downloading'" class="config-row">
        <div class="provider-badge style-badge">
          <StarsIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('settings.about.found', { v: state4.latestVersion }) }}</span>
          </div>
          <div
            v-if="fn__S(state4.notes)"
            class="config-sub update-notes-scroll"
            tabindex="0"
            :aria-label="t('shell.updateCard.notes')"
            data-testid="settings-about-notes"
          >
            <UpdateNotes :notes="state4.notes" />
          </div>
          <div v-if="disabled2" class="update-bar">
            <div class="update-bar-fill" :style="{ width: `${downloadProgress}%` }" />
          </div>
          <div v-if="!value &amp;&amp; updateMode === 'manual'" class="config-sub">{{ t('settings.about.serverManualHint') }} <span class="mono">docker compose pull &amp;&amp; docker compose up -d</span></div>
        </div>
        <button
          v-if="value"
          type="button"
          class="btn btn-primary btn-sm"
          :disabled="disabled2"
          @click="handleClick2"
        ><LoaderCircleIcon v-if="disabled2" :size="13" class="animate-spin" /><DownloadIcon v-else :size="13" /> {{ disabled2 ? t('settings.about.downloading', { p: downloadProgress }) : t('settings.about.download') }}</button>
        <button
          v-else-if="updateMode === 'watchtower'"
          type="button"
          class="btn btn-primary btn-sm"
          :disabled="disabled"
          @click="handleClick3"
        ><LoaderCircleIcon v-if="disabled" :size="13" class="animate-spin" /><DownloadIcon v-else :size="13" /> {{ t('settings.about.serverApply') }}</button>
      </div>
      <div v-else-if="state4?.status === 'downloaded'" class="config-row">
        <div class="provider-badge style-badge">
          <DownloadIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('settings.about.ready') }}</span>
          </div>
          <div class="config-sub">{{ t('settings.about.readyDesc') }}</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" :disabled="disabled" @click="handleClick3"><LoaderCircleIcon v-if="disabled" :size="13" class="animate-spin" /> {{ t('settings.about.restartInstall') }}</button>
      </div>
      <div v-else-if="state4?.status === 'error'" class="config-row">
        <div class="provider-badge style-badge">
          <RefreshCwIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ state4.disabled ? t('settings.about.autoUpdateOff') : t('settings.about.checkFailed') }}</span>
          </div>
          <div class="config-sub">{{ state4.error }}</div>
        </div>
        <button
          v-if="state4.manualDownloadUrl &amp;&amp; !isMac() &amp;&amp; typeof $window < 'u' &amp;&amp; $window.studioDesktop?.openUpdateDownloadPage"
          type="button"
          class="btn btn-ghost btn-sm"
          data-testid="settings-about-open-site"
          @click="() => $window.__fluxgateOpenOfficialSite ? $window.__fluxgateOpenOfficialSite(() => $window.studioDesktop.openUpdateDownloadPage()) : $window.studioDesktop.openUpdateDownloadPage()"
        >{{ t('settings.about.openSite') }}</button>
        <button type="button" class="btn btn-ghost btn-sm" @click="handleClick">{{ t('settings.about.retry') }}</button>
      </div>
      <p v-else class="config-empty">{{ t('settings.about.empty') }}</p>
      <template v-if="value">
        <p v-if="!state4?.disabled" class="config-empty">{{ t('settings.about.note') }}</p>
      </template>
      <p v-else class="config-empty">{{ t('settings.about.serverNote') }}</p>
    </section>
    <section class="card svc-group" data-testid="settings-about-licenses">
      <div class="svc-group-head">
        <div class="svc-group-heading">
          <span class="svc-group-title">{{ t('shell.settingsDialog.licensesTitle') }}</span>
          <div class="svc-group-sub">{{ t('shell.settingsDialog.licensesSub') }}</div>
        </div>
      </div>
      <div class="config-row">
        <div class="provider-badge style-badge">
          <FileTextIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('shell.settingsDialog.fontLicenseName') }}</span>
          </div>
          <div class="config-sub">{{ t('shell.settingsDialog.fontLicenseDesc') }}</div>
        </div>
      </div>
      <div class="config-row" data-testid="settings-license-stage3d">
        <div class="provider-badge style-badge">
          <ScaleIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('shell.settingsDialog.stage3dLicenseName') }}</span>
          </div>
          <div class="config-sub">{{ t('shell.settingsDialog.stage3dLicenseDesc') }}</div>
        </div>
      </div>
      <div class="config-row" data-testid="settings-license-three">
        <div class="provider-badge style-badge">
          <ScaleIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('shell.settingsDialog.threeLicenseName') }}</span>
          </div>
          <div class="config-sub">{{ t('shell.settingsDialog.threeLicenseDesc') }}</div>
        </div>
      </div>
      <div class="config-row">
        <div class="provider-badge style-badge">
          <ScaleIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('shell.settingsDialog.appLicenseName') }}</span>
          </div>
          <div class="config-sub">{{ t('shell.settingsDialog.appLicenseDesc') }}</div>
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

.update-notes-scroll {
  max-height: 200px;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.update-bar {
  background: var(--overlay-track);
  border-radius: 3px;
  height: 5px;
  margin-top: 6px;
  overflow: hidden;
  width: 220px;
}

.update-bar-fill {
  background: var(--accent);
  border-radius: 3px;
  height: 100%;
  transition: width .2s ease;
}
</style>
