<script setup lang="ts">
import { ImageIcon, InfoIcon, Layers3Icon } from "lucide-vue-next";
import { onMounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { api, settingsAPI } from "@/shared/lib/api.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import Tip from "@/shared/Tip.vue";

const {
  t
} = useI18n();
const state4 = ref(3);
const disabled = ref(false);
async function fn() {
  try {
    const value = await api.get('/settings/text-job-concurrency');
    state4.value = Number(value?.concurrency) || 3;
  } catch {}
}
async function fn2(concurrency) {
  if (state4.value === concurrency || disabled.value) return;
  const value = state4.value;
  state4.value = concurrency;
  disabled.value = true;
  try {
    await api.put('/settings/text-job-concurrency', {
      concurrency
    });
    toast2.success(t('common.saved'));
  } catch (error2) {
    state4.value = value;
    showError(error2);
  } finally {
    disabled.value = false;
  }
}
const state5 = ref(2);
const state6 = ref([1, 2, 3, 4, 5]);
const disabled2 = ref(false);
async function fn3() {
  try {
    const value = await settingsAPI.imageBatchConcurrency();
    if (value) {
      state5.value = Number(value.concurrency) || 2;
      const min2 = value.min ?? 1,
        max14 = value.max ?? 5;
      if (max14 >= min2) {
        state6.value = Array.from({
          length: max14 - min2 + 1
        }, (arg, arg2) => min2 + arg2);
      }
    }
  } catch {}
}
async function fn4(value) {
  if (state5.value === value || disabled2.value) return;
  const value2 = state5.value;
  state5.value = value;
  disabled2.value = true;
  try {
    await settingsAPI.setImageBatchConcurrency(value);
    toast2.success(t('common.saved'));
  } catch (error2) {
    state5.value = value2;
    showError(error2);
  } finally {
    disabled2.value = false;
  }
}
onMounted(() => {
  fn();
  fn3();
});
</script>

<template>
  <div class="settings-pane" data-testid="settings-pane-performance">
    <div class="settings-head">
      <h2 class="settings-title">{{ t('settings.performance.title') }}</h2>
      <p class="settings-desc">{{ t('settings.performance.desc') }}</p>
    </div>
    <section class="card svc-group">
      <div class="svc-group-head">
        <div class="svc-group-heading">
          <span class="svc-group-title">{{ t('settings.textJobs.title') }}</span>
          <div class="svc-group-sub">{{ t('settings.textJobs.sub') }}</div>
        </div>
      </div>
      <div class="config-row" data-testid="settings-text-concurrency">
        <div class="provider-badge style-badge">
          <Layers3Icon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('shell.moreMenu.textConcurrency') }}</span>
            <Tip :text="t('settings.textJobs.concurrencyTip')">
              <span class="config-tip">
                <InfoIcon :size="12" />
              </span>
            </Tip>
          </div>
          <div class="config-sub">{{ t('settings.textJobs.concurrency') }}</div>
        </div>
        <div class="lang-picker">
          <button
            v-for="item in [1, 2, 3, 4, 5]"
            :key="item"
            type="button"
            :data-testid="`settings-text-concurrency-${item}`"
            class="lang-option"
            :class="{ on: state4 === item }"
            :aria-pressed="state4 === item"
            :disabled="disabled"
            @click="fn2(item)"
          >{{ item }}</button>
        </div>
      </div>
    </section>
    <section class="card svc-group">
      <div class="svc-group-head">
        <div class="svc-group-heading">
          <span class="svc-group-title">{{ t('settings.performance.imageTitle') }}</span>
          <div class="svc-group-sub">{{ t('settings.performance.imageSub') }}</div>
        </div>
      </div>
      <div class="config-row" data-testid="settings-image-concurrency">
        <div class="provider-badge style-badge">
          <ImageIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('shell.moreMenu.imageConcurrency') }}</span>
          </div>
          <div class="config-sub">{{ t('settings.performance.imageNote') }}</div>
        </div>
        <div class="lang-picker">
          <button
            v-for="item in state6"
            :key="item"
            type="button"
            :data-testid="`settings-image-concurrency-${item}`"
            class="lang-option"
            :class="{ on: state5 === item }"
            :aria-pressed="state5 === item"
            :disabled="disabled2"
            @click="fn4(item)"
          >{{ item }}</button>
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
</style>
