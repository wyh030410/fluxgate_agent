<script lang="ts">
import { GitBranchIcon, GlobeIcon, LanguagesIcon, SunMoonIcon, ZapIcon } from "lucide-vue-next";
import { computed, onMounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_MP, studioDesktop, useTheme } from "@/shared/lib/theme.js";
import { fn_sN } from "@/shared/lib/i18n.js";
import { settingsAPI } from "@/shared/lib/api.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { fn_UK } from "@/shared/lib/dramasStore.js";

const gitStatus = ref(null);
function fn_Ir2() {
  return typeof window > 'u' ? null : window.studioDesktop ?? null;
}
function fn_qK() {
  const gitOk = computed(() => gitStatus.value?.ok ?? false),
    gitSource = computed(() => gitStatus.value?.source ?? 'none');
  async function fetchGitStatus() {
    const value = fn_Ir2();
    if (!value?.getGitStatus) return {
      source: 'none',
      version: null,
      path: null,
      ok: false
    };
    try {
      const gitStatus2 = await value.getGitStatus();
      return gitStatus.value = gitStatus2, gitStatus2;
    } catch {
      return {
        source: 'none',
        version: null,
        path: null,
        ok: false
      };
    }
  }
  async function resetGit() {
    const value = fn_Ir2();
    if (!value?.resetGit) return {
      source: 'none',
      version: null,
      path: null,
      ok: false
    };
    const value2 = await value.resetGit();
    return gitStatus.value = value2, value2;
  }
  return {
    gitStatus,
    gitOk,
    gitSource,
    fetchGitStatus,
    resetGit
  };
}
</script>

<script setup lang="ts">
const {
  t,
  locale
} = useI18n();
const {
  themeMode,
  setThemeMode: setThemeMode2
} = useTheme();
const value = fn_MP();
const {
  visible: visible2,
  setVisible,
  reload
} = fn_UK();
const computedValue = computed(() => !!studioDesktop());
const {
  gitStatus: gitStatus2,
  fetchGitStatus,
  resetGit
} = fn_qK();
const disabled = ref(false);
async function handleClick() {
  if (!disabled.value) {
    disabled.value = true;
    try {
      if ((await resetGit()).ok) {
        toast2.success(t('settings.git.ready'));
      } else {
        toast2.error(t('settings.git.notFound'));
      }
    } catch {
      toast2.error(t('settings.git.notFound'));
    } finally {
      disabled.value = false;
    }
  }
}
const computedValue2 = computed(() => [{
  value: 'system',
  label: t('settings.general.appearanceSystem')
}, {
  value: 'light',
  label: t('settings.general.appearanceLight')
}, {
  value: 'dark',
  label: t('settings.general.appearanceDark')
}]);
const state4 = ref('zh');
const list = [{
  value: 'zh',
  label: '中文'
}, {
  value: 'en',
  label: 'English'
}];
const list2 = [{
  id: 'chat'
}, {
  id: 'image'
}, {
  id: 'video'
}, {
  id: 'drama'
}, {
  id: 'director',
  note: 'settings.modules.directorNote'
}, {
  id: 'ecom'
}, {
  id: 'outfit'
}];
async function fn(arg) {
  const value2 = visible2.value.includes(arg);
  try {
    await setVisible(arg, !value2);
    toast2.success(t('settings.modules.saved'));
  } catch (error2) {
    showError(error2);
  }
}
function fn2(arg) {
  fn_sN(arg);
}
async function fn3() {
  try {
    const language = (await settingsAPI.contentLanguage())?.language || 'zh';
    state4.value = language;
  } catch {}
}
async function fn4(value2) {
  if (state4.value !== value2) try {
    await settingsAPI.setContentLanguage(value2);
    state4.value = value2;
    toast2.success(t('settings.general.languageSaved'));
  } catch (error2) {
    showError(error2);
  }
}
onMounted(async () => {
  disabled.value = true;
  await Promise.all([fn3(), reload(), fetchGitStatus().finally(() => {
    disabled.value = false;
  })]);
});
</script>

<template>
  <div class="settings-pane" data-testid="settings-pane-general">
    <div class="settings-head">
      <h2 class="settings-title">{{ t('settings.general.title') }}</h2>
      <p class="settings-desc">{{ t('settings.general.desc') }}</p>
    </div>
    <section class="card svc-group">
      <div class="svc-group-head">
        <div class="svc-group-heading">
          <span class="svc-group-title">{{ t('settings.general.appearance') }}</span>
          <div class="svc-group-sub">{{ t('settings.general.appearanceSub') }}</div>
        </div>
      </div>
      <div class="config-row">
        <div class="provider-badge style-badge">
          <SunMoonIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('settings.general.appearanceLabel') }}</span>
          </div>
          <div class="config-sub">{{ t('settings.general.appearanceNote') }}</div>
        </div>
        <div class="lang-picker" data-testid="settings-theme-picker">
          <button
            v-for="item in computedValue2"
            :key="item.value"
            type="button"
            :data-testid="`settings-theme-${item.value}`"
            class="lang-option"
            :class="{ on: themeMode === item.value }"
            @click="setThemeMode2(item.value)"
          >{{ item.label }}</button>
        </div>
      </div>
    </section>
    <section class="card svc-group">
      <div class="svc-group-head">
        <div class="svc-group-heading">
          <span class="svc-group-title">{{ t('settings.general.languageSection') }}</span>
          <div class="svc-group-sub">{{ t('settings.general.languageSectionSub') }}</div>
        </div>
      </div>
      <div class="config-row">
        <div class="provider-badge style-badge">
          <GlobeIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('shell.accountMenu.uiLang') }}</span>
          </div>
          <div class="config-sub">{{ t('settings.general.uiLanguageNote') }}</div>
        </div>
        <div class="lang-picker" data-testid="settings-ui-lang-picker">
          <button
            type="button"
            data-testid="settings-ui-lang-zh"
            class="lang-option"
            :class="{ on: locale === 'zh' }"
            @click="fn2('zh')"
          >{{ t('shell.accountMenu.langSimpZh') }}</button>
          <button
            type="button"
            data-testid="settings-ui-lang-en"
            class="lang-option"
            :class="{ on: locale === 'en' }"
            @click="fn2('en')"
          >{{ t('shell.accountMenu.langEnglish') }}</button>
        </div>
      </div>
      <div class="config-row">
        <div class="provider-badge style-badge">
          <LanguagesIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('settings.general.contentLanguage') }}</span>
          </div>
          <div class="config-sub">{{ t('settings.general.contentLanguageOnlyNote') }}</div>
        </div>
        <div class="lang-picker" data-testid="settings-content-lang-picker">
          <button
            v-for="item in list"
            :key="item.value"
            type="button"
            :data-testid="`settings-content-lang-${item.value}`"
            class="lang-option"
            :class="{ on: state4 === item.value }"
            @click="fn4(item.value)"
          >{{ item.label }}</button>
        </div>
      </div>
    </section>
    <section class="card svc-group" data-testid="settings-modules">
      <div class="svc-group-head">
        <div class="svc-group-heading">
          <span class="svc-group-title">{{ t('settings.modules.title') }}</span>
          <div class="svc-group-sub">{{ t('settings.modules.sub') }}</div>
        </div>
      </div>
      <div v-for="item in list2" :key="item.id" class="config-row">
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t(`settings.modules.${item.id}`) }}</span>
          </div>
          <div v-if="item.note" class="config-sub">{{ t(item.note) }}</div>
        </div>
        <label class="config-switch" :data-testid="`settings-module-${item.id}`">
          <input type="checkbox" class="sr-only" :checked="visible2.includes(item.id)" @change="fn(item.id)">
          <span class="switch" :class="{ on: visible2.includes(item.id) }" />
        </label>
      </div>
    </section>
    <section v-if="computedValue" class="card svc-group" data-testid="settings-git">
      <div class="svc-group-head">
        <div class="svc-group-heading">
          <span class="svc-group-title">{{ t('settings.git.title') }}</span>
          <div class="svc-group-sub">{{ t('settings.git.sub') }}</div>
        </div>
      </div>
      <div class="config-row">
        <div class="provider-badge style-badge">
          <GitBranchIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ disabled ? t('settings.git.detecting') : gitStatus2?.source === 'system' ? t('settings.git.sourceSystem') : gitStatus2?.source === 'downloaded' ? t('settings.git.sourceDownloaded') : t('settings.git.sourceNone') }}</span>
            <span
              v-if="gitStatus2?.version"
              class="config-badge"
              :class="gitStatus2.ok ? 'badge-ok' : 'badge-warn'"
            >{{ t('settings.git.version', { v: gitStatus2.version }) }}</span>
          </div>
          <div class="config-sub">
            <template v-if="gitStatus2?.path">{{ t('settings.git.path', { p: gitStatus2.path }) }}</template>
            <template v-else-if="!disabled &amp;&amp; gitStatus2?.source === 'none'">{{ t('settings.git.notFound') }}</template>
          </div>
        </div>
        <div class="git-actions">
          <button
            v-if="!(gitStatus2?.source === 'downloaded' &amp;&amp; gitStatus2?.ok)"
            type="button"
            class="sh-btn sh-btn-sm"
            :class="gitStatus2?.ok ? 'sh-btn-ghost' : 'sh-btn-primary'"
            :disabled="disabled"
            data-testid="settings-git-redetect"
            @click="handleClick"
          >{{ disabled ? t('settings.git.detecting') : t('settings.git.redetect') }}</button>
        </div>
      </div>
    </section>
    <section class="card svc-group">
      <div class="svc-group-head">
        <div class="svc-group-heading">
          <span class="svc-group-title">{{ t('settings.general.liteTitle') }}</span>
          <div class="svc-group-sub">{{ t('settings.general.liteSub') }}</div>
        </div>
      </div>
      <div class="config-row">
        <div class="provider-badge style-badge">
          <ZapIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('shell.moreMenu.liteMode') }}</span>
          </div>
          <div class="config-sub">{{ t('settings.general.liteNote') }}</div>
        </div>
        <div class="lang-picker" data-testid="settings-lite-picker">
          <button
            type="button"
            data-testid="settings-lite-off"
            class="lang-option"
            :class="{ on: !value.lite.value }"
            @click="value.setPreference('off')"
          >{{ t('shell.accountMenu.liteToggleOff') }}</button>
          <button
            type="button"
            data-testid="settings-lite-on"
            class="lang-option"
            :class="{ on: value.lite.value }"
            @click="value.setPreference('on')"
          >{{ t('shell.accountMenu.liteToggleOn') }}</button>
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
  font-size: 22px;
  font-weight: 500;
  letter-spacing: -.01em;
  margin: 0;
}

.settings-desc {
  color: var(--text-2);
  font-size: 13px;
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
  font-size: 14px;
  font-weight: 600;
}

.svc-group-sub {
  color: var(--text-3);
  font-size: 12px;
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
  font-size: 13px;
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
  font-size: 13.5px;
  font-weight: 600;
}

.config-sub {
  color: var(--text-3);
  font-size: 11.5px;
}

.config-empty {
  color: var(--text-3);
  font-size: 12px;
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
  font-size: 12px;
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
  font-size: 12px;
  font-weight: 550;
}

.field-hint {
  color: var(--text-3);
  font-size: 11px;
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
  font-size: 12px;
  margin-top: 4px;
}

.config-badge {
  align-items: center;
  border-radius: 99px;
  display: inline-flex;
  font-size: 11px;
  font-weight: 500;
  margin-left: 6px;
  padding: 1px 7px;
  white-space: nowrap;
}

.badge-ok {
  background: color-mix(in srgb,var(--accent-primary,#3b82f6) 12%,transparent);
  color: var(--accent-primary,#3b82f6);
}

.badge-warn {
  background: color-mix(in srgb,#f59e0b 12%,transparent);
  color: #c47b0a;
}

.git-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
}
</style>
