<script setup lang="ts">
import { DatabaseIcon, HardDriveIcon, ImagesIcon, LoaderCircleIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbBlocked from "@/shared/WbBlocked.vue";
import { studioDesktop } from "@/shared/lib/theme.js";
import { storageAPI } from "@/shared/lib/api.js";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { fn_migratePhasesMovingProgress } from "@/shared/lib/migrateState.js";
import { const_assetsLibraries } from "@/shared/lib/presetOptions.js";

const {
  t,
  locale
} = useI18n();
const value = studioDesktop();
const {
  begin,
  end
} = fn_migratePhasesMovingProgress();
const infoResult = ref(null);
const state4 = ref(false);
const targetDir = ref('');
const freeBytes = ref(null);
const migrateFiles = ref(true);
const disabled = ref(false);
const state5 = ref(null);
const state6 = ref(false);
async function fn() {
  try {
    state5.value = await const_assetsLibraries.cache();
  } catch {
    state5.value = null;
  }
}
async function handleClick() {
  if (!state6.value) {
    state6.value = true;
    try {
      await const_assetsLibraries.clearCache();
      await fn();
    } catch (error2) {
      showError(error2);
    } finally {
      state6.value = false;
    }
  }
}
const computedValue = computed(() => infoResult.value?.mode === 'desktop' && !!value);
let value2 = null;
function fn2() {
  if (value2) {
    clearInterval(value2);
    value2 = null;
  }
}
async function fn3() {
  try {
    infoResult.value = await storageAPI.info();
    fn2();
    if (infoResult.value?.usageStale || !infoResult.value?.usage) {
      value2 = setInterval2(async () => {
        try {
          infoResult.value = await storageAPI.info();
          if (infoResult.value?.usage && !infoResult.value?.usageStale) {
            fn2();
          }
        } catch {}
      }, 2000);
    }
  } catch (error2) {
    showError(error2, {
      fallback: 'settings.storage.loadFailed'
    });
  }
}
async function handleClick2() {
  if (!value) return;
  const value3 = await value.pickDirectory();
  if (!value3.canceled) {
    if (!value3.ok || !value3.path) {
      showError(value3.error, {
        fallback: 'settings.migrate.pickFailed'
      });
      return;
    }
    targetDir.value = value3.path;
    freeBytes.value = value3.freeBytes ?? null;
    migrateFiles.value = true;
    state4.value = true;
  }
}
async function fn4() {
  if (!(!value || !targetDir.value)) {
    disabled.value = true;
    begin();
    try {
      await value.startMigration({
        targetDir: targetDir.value,
        migrateFiles: migrateFiles.value
      });
    } catch (error2) {
      end();
      showError(error2, {
        fallback: 'settings.migrate.failed'
      });
    } finally {
      disabled.value = false;
      state4.value = false;
      fn2();
    }
  }
}
function fn5(arg) {
  return Number.isFinite(arg) ? arg >= 1024 ** 3 ? `${(arg / 1024 ** 3).toFixed(1)} GB` : arg >= 1024 ** 2 ? `${(arg / 1024 ** 2).toFixed(0)} MB` : arg >= 1024 ? `${(arg / 1024).toFixed(0)} KB` : `${arg} B` : '—';
}
onMounted(() => {
  fn3();
  fn();
});
onBeforeUnmount(fn2);
</script>

<template>
  <div class="settings-pane" data-testid="settings-pane-storage">
    <div class="settings-head">
      <h2 class="settings-title">{{ t('settings.storage.title') }}</h2>
      <p class="settings-desc">{{ t('settings.storage.desc') }}</p>
    </div>
    <section class="card svc-group">
      <div class="svc-group-head">
        <div class="svc-group-heading">
          <span class="svc-group-title">{{ t('settings.storage.currentDir') }}</span>
          <div v-if="infoResult?.computedAt" class="svc-group-sub">{{ t('settings.storage.computedAt', { time: new Date(infoResult.computedAt).toLocaleString(locale) }) }}</div>
        </div>
        <button
          v-if="computedValue"
          type="button"
          class="btn btn-primary btn-sm ml-auto"
          :disabled="disabled"
          @click="handleClick2"
        ><HardDriveIcon :size="13" /> {{ t('settings.storage.changeLocation') }}</button>
      </div>
      <div class="config-row">
        <div class="provider-badge style-badge">
          <HardDriveIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('settings.storage.dataDir') }}</span>
            <span class="tag mono">{{ infoResult?.mode === 'desktop' ? t('settings.storage.desktopMode') : t('settings.storage.serverMode') }}</span>
          </div>
          <div class="config-sub mono truncate" data-testid="settings-storage-datadir">{{ infoResult?.dataDir || t('common.loading') }}</div>
          <div class="config-sub mono truncate">{{ infoResult?.sqlitePath || '' }}</div>
        </div>
      </div>
      <div v-if="infoResult?.usage" class="config-row">
        <div class="provider-badge style-badge">
          <DatabaseIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('settings.storage.totalUsage', { size: fn5(infoResult.usage.total) }) }}</span>
            <span v-if="infoResult.usageStale" class="tag">{{ t('settings.storage.counting') }}</span>
          </div>
          <div class="storage-breakdown">
            <span class="tag mono">{{ t('settings.storage.breakdown.db') }} {{ fn5(infoResult.usage.db) }}</span>
            <span class="tag mono">{{ t('settings.storage.breakdown.images') }} {{ fn5(infoResult.usage.images) }}</span>
            <span class="tag mono">{{ t('settings.storage.breakdown.videos') }} {{ fn5(infoResult.usage.videos) }}</span>
            <span class="tag mono">{{ t('settings.storage.breakdown.merged') }} {{ fn5(infoResult.usage.merged) }}</span>
            <span class="tag mono">{{ t('settings.storage.breakdown.uploads') }} {{ fn5(infoResult.usage.uploads) }}</span>
            <span v-if="infoResult.usage.temp" class="tag mono">{{ t('settings.storage.breakdown.temp') }} {{ fn5(infoResult.usage.temp) }}</span>
            <span v-if="infoResult.usage.other" class="tag mono">{{ t('settings.storage.breakdown.other') }} {{ fn5(infoResult.usage.other) }}</span>
          </div>
          <div v-if="infoResult.freeBytes != null" class="config-sub">{{ t('settings.storage.diskFree', { size: fn5(infoResult.freeBytes) }) }}</div>
        </div>
      </div>
      <div v-if="state5" class="config-row" data-testid="settings-asset-cache">
        <div class="provider-badge style-badge">
          <ImagesIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('settings.storage.assetCache.title') }}</span>
          </div>
          <div class="config-sub" data-testid="settings-asset-cache-size">{{ t('settings.storage.assetCache.usage', { size: fn5(state5.size_bytes), limit: fn5(state5.limit_bytes), n: state5.file_count }) }}</div>
        </div>
        <WbBlocked class="ml-auto" :reason="state5.file_count === 0 ? t('settings.storage.assetCache.empty') : ''">
          <button
            type="button"
            class="btn btn-sm"
            :disabled="state6 || state5.file_count === 0"
            data-testid="settings-asset-cache-clear"
            @click="handleClick"
          >{{ t('settings.storage.assetCache.clear') }}</button>
        </WbBlocked>
      </div>
      <p class="config-empty">{{ t('settings.storage.note') }}</p>
      <p v-if="!computedValue" class="config-empty">{{ t('settings.storage.serverNote') }}</p>
    </section>
    <Teleport to="body">
      <div v-if="state4" class="overlay" @click.self="$event => !disabled &amp;&amp; (state4 = false)">
        <form class="dialog" role="dialog" aria-modal="true" :aria-label="t('settings.migrate.title')" @submit.prevent="fn4">
          <div class="dialog-head">
            <span class="dialog-title">{{ t('settings.migrate.title') }}</span>
          </div>
          <div class="dialog-body">
            <div class="field">
              <span class="field-label">{{ t('settings.migrate.newDir') }}</span>
              <div class="input mono" style="word-break:break-all">{{ targetDir }}</div>
            </div>
            <div class="field">
              <span class="field-label">{{ t('settings.migrate.dataToMove') }}</span>
              <div class="field-hint">{{ t('settings.migrate.sizeNote', { size: fn5(infoResult?.usage?.total || 0) }) }}<template v-if="freeBytes != null">{{ t('settings.migrate.freeNote', { size: fn5(freeBytes) }) }}</template></div>
            </div>
            <label class="field" style="display:flex;align-items:center;gap:8px;cursor:pointer">
              <input v-model="migrateFiles" type="checkbox" :disabled="disabled">
              <span class="field-label" style="margin:0">{{ t('settings.migrate.moveFiles') }}</span>
            </label>
            <p v-if="!migrateFiles" class="field-hint migrate-warn">{{ t('settings.migrate.emptyWarn') }}</p>
            <p class="field-hint">{{ t('settings.migrate.note') }}</p>
          </div>
          <div class="dialog-foot">
            <button type="button" class="btn" :disabled="disabled" @click="state4 = false">{{ t('common.cancel') }}</button>
            <button type="submit" class="btn btn-primary" :disabled="disabled"><LoaderCircleIcon v-if="disabled" :size="12" class="animate-spin" /> {{ t('settings.migrate.start') }}</button>
          </div>
        </form>
      </div>
    </Teleport>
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

.storage-breakdown {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}

.migrate-warn {
  color: var(--error);
}
</style>
