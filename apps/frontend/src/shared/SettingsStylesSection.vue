<script setup lang="ts">
import { CopyIcon, EyeIcon, EyeOffIcon, LoaderCircleIcon, PaletteIcon, PencilIcon, PlusIcon, RefreshCwIcon, Trash2Icon, UploadIcon } from "lucide-vue-next";
import { onBeforeUnmount, onMounted, reactive, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { stylePresetAPI } from "@/shared/lib/api.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";

const {
  t,
  locale
} = useI18n();
const state4 = ref([]);
const state5 = ref(false);
const id = ref(null);
const state6 = reactive({
  name: '',
  value: '',
  prompt: '',
  description: '',
  sort_order: 0
});
const state7 = ref(null);
const url = ref('');
const disabled = ref(false);
const catalogImportInput = ref(null);
async function fn() {
  try {
    state4.value = await stylePresetAPI.list(true);
  } catch (error2) {
    showError(error2);
  }
}
async function fn2() {
  try {
    state7.value = await stylePresetAPI.catalogStatus();
    url.value = state7.value?.remote_url || '';
  } catch {}
}
async function handleBlur() {
  try {
    await stylePresetAPI.catalogSettings({
      url: url.value
    });
    await fn2();
  } catch (error2) {
    showError(error2);
  }
}
async function handleClick() {
  if (!disabled.value) {
    disabled.value = true;
    try {
      await stylePresetAPI.catalogSync();
      toast2.success(t('settings.styles.catalog.syncDone'));
      await Promise.all([fn(), fn2()]);
    } catch {
      toast2.error(t('settings.styles.catalog.syncFailed'));
    } finally {
      disabled.value = false;
    }
  }
}
function handleClick2() {
  catalogImportInput.value?.click();
}
async function handleChange(arg) {
  const value = arg.target?.files?.[0];
  if (value) try {
    const value2 = await value.text();
    await stylePresetAPI.catalogImport(value2);
    toast2.success(t('settings.styles.catalog.importSuccess'));
    await Promise.all([fn(), fn2()]);
  } catch {
    toast2.error(t('settings.styles.catalog.importFailed'));
  } finally {
    if (catalogImportInput.value) {
      catalogImportInput.value.value = '';
    }
  }
}
async function fn3(arg) {
  try {
    await stylePresetAPI.duplicate(arg.id);
    toast2.success(t('settings.styles.duplicated'));
    await fn();
  } catch (error2) {
    showError(error2);
  }
}
function fn4(arg) {
  return {
    hot: t('settings.styles.heat.hot'),
    rising: t('settings.styles.heat.rising'),
    steady: t('settings.styles.heat.steady'),
    niche: t('settings.styles.heat.niche')
  }[arg] || arg;
}
function fn5(arg) {
  const level = fn4(arg.heat_level);
  let value = t('settings.styles.heat.tooltip', {
    score: arg.heat_score,
    level
  });
  return arg.heat_note && (value += ` \xB7 ${arg.heat_note}`), arg.heat_updated_at && (value += ` \xB7 ${t('settings.styles.heat.updated', {
    time: new Date(arg.heat_updated_at).toLocaleDateString(locale.value)
  })}`), value;
}
async function fn6(arg) {
  try {
    await stylePresetAPI.update(arg.id, {
      is_active: !arg.is_active
    });
    fn();
  } catch (error2) {
    showError(error2);
  }
}
const state8 = ref(null);
const loading = ref(false);
async function handleConfirm() {
  const value = state8.value;
  if (value) try {
    loading.value = true;
    await stylePresetAPI.del(value.id);
    state8.value = null;
    toast2.success(t('index.deleted'));
    fn();
  } catch (error2) {
    showError(error2);
  } finally {
    loading.value = false;
  }
}
function handleClick3() {
  id.value = null;
  Object.assign(state6, {
    name: '',
    value: '',
    prompt: '',
    description: '',
    sort_order: (state4.value.at(-1)?.sort_order ?? 0) + 1
  });
  state5.value = true;
}
function fn7(value) {
  id.value = value.id;
  Object.assign(state6, {
    name: value.name,
    value: value.value,
    prompt: value.prompt,
    description: value.description || '',
    sort_order: value.sort_order ?? 0
  });
  state5.value = true;
}
async function fn8() {
  if (!state6.name?.trim() || !state6.prompt?.trim() || !id.value && !state6.value?.trim()) {
    toast2.warning(t('settings.styleDialog.required'));
    return;
  }
  try {
    if (id.value) {
      await stylePresetAPI.update(id.value, {
        name: state6.name,
        prompt: state6.prompt,
        description: state6.description,
        sort_order: state6.sort_order
      });
    } else {
      await stylePresetAPI.create({
        ...state6
      });
    }
    state5.value = false;
    toast2.success(t('common.saved'));
    fn();
  } catch (error2) {
    showError(error2);
  }
}
function fn9(arg) {
  if (arg.key === 'Escape' && state5.value) {
    arg.stopPropagation();
    state5.value = false;
  }
}
onMounted(() => {
  fn();
  fn2();
  window.addEventListener('keydown', fn9);
});
onBeforeUnmount(() => {
  window.removeEventListener('keydown', fn9);
});
</script>

<template>
  <div class="settings-pane" data-testid="settings-pane-styles">
    <div class="settings-head">
      <h2 class="settings-title">{{ t('settings.styles.title') }}</h2>
      <p class="settings-desc">{{ t('settings.styles.desc') }}</p>
    </div>
    <section class="card svc-group">
      <div class="svc-group-head">
        <div class="svc-group-heading">
          <span class="svc-group-title">{{ t('settings.styles.allTitle') }}</span>
          <div class="svc-group-sub">{{ t('settings.styles.count', { active: state4.filter(item => item.is_active).length, total: state4.length }) }}</div>
        </div>
        <button
          type="button"
          class="btn btn-ghost btn-sm ml-auto"
          data-testid="settings-styles-add"
          @click="handleClick3"
        ><PlusIcon :size="13" /> {{ t('common.add') }}</button>
      </div>
      <div v-for="value in state4" :key="value.id" class="config-row style-row">
        <div class="provider-badge style-badge">
          <PaletteIcon :size="15" />
        </div>
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ value.name }}</span>
            <span v-if="value.is_system" class="tag tag-system">{{ t('settings.styles.systemBadge') }}</span>
            <span v-else class="tag tag-custom">{{ t('settings.styles.customBadge') }}</span>
            <span class="tag mono">{{ value.value }}</span>
            <span v-if="!value.is_active" class="tag">{{ t('settings.common.disabled') }}</span>
            <span
              v-if="value.heat_score != null"
              class="heat-badge"
              :class="'heat-' + value.heat_level"
              :title="fn5(value)"
            >{{ fn4(value.heat_level) }} <span v-if="value.heat_source === 'editorial'" class="heat-editorial">{{ t('settings.styles.heat.editorial') }}</span></span>
          </div>
          <div class="config-sub mono truncate">{{ value.prompt }}</div>
          <div v-if="value.description" class="config-sub truncate">{{ value.description }}</div>
        </div>
        <template v-if="value.is_system">
          <button
            type="button"
            class="btn btn-ghost btn-sm"
            :title="value.is_active ? t('settings.styles.hide') : t('settings.styles.show')"
            @click="fn6(value)"
          >
            <EyeOffIcon v-if="value.is_active" :size="13" />
            <EyeIcon v-else :size="13" />
          </button>
          <button
            type="button"
            class="btn btn-ghost btn-sm"
            :title="t('settings.styles.duplicate')"
            @click="fn3(value)"
          >
            <CopyIcon :size="13" />
          </button>
        </template>
        <template v-else>
          <label class="config-switch">
            <input type="checkbox" class="sr-only" :aria-label="value.name" :checked="value.is_active" @change="fn6(value)">
            <span class="switch" :class="{ on: value.is_active }" />
          </label>
          <button
            type="button"
            class="btn btn-ghost btn-icon btn-sm"
            :title="t('common.edit')"
            @click="fn7(value)"
          >
            <PencilIcon :size="13" />
          </button>
          <button
            type="button"
            class="btn btn-danger btn-icon btn-sm"
            :title="t('common.delete')"
            @click="state8 = value"
          >
            <Trash2Icon :size="13" />
          </button>
        </template>
      </div>
      <p v-if="!state4.length" class="config-empty">{{ t('settings.styles.empty') }}</p>
    </section>
    <section class="card svc-group">
      <div class="svc-group-head">
        <div class="svc-group-heading">
          <span class="svc-group-title">{{ t('settings.styles.catalog.title') }}</span>
          <div v-if="state7" class="svc-group-sub">{{ t('settings.styles.catalog.current', { v: state7.current_version || '—' }) }} · {{ t('settings.styles.catalog.bundled', { v: state7.bundled_version || '—' }) }}</div>
        </div>
        <div class="ml-auto flex gap-1">
          <button
            type="button"
            class="btn btn-ghost btn-sm"
            :disabled="disabled"
            :title="t('settings.styles.catalog.syncNow')"
            @click="handleClick"
          ><LoaderCircleIcon v-if="disabled" :size="13" class="animate-spin" /><RefreshCwIcon v-else :size="13" /> {{ disabled ? t('settings.styles.catalog.syncing') : t('settings.styles.catalog.syncNow') }}</button>
          <button
            type="button"
            class="btn btn-ghost btn-sm"
            :title="t('settings.styles.catalog.importJson')"
            @click="handleClick2"
          ><UploadIcon :size="13" /> {{ t('settings.styles.catalog.importJson') }}</button>
          <input
            ref_key="catalogImportInput"
            ref="catalogImportInput"
            type="file"
            accept=".json"
            class="sr-only"
            @change="handleChange"
          >
        </div>
      </div>
      <div class="config-row">
        <div class="config-main">
          <div class="config-line">
            <span class="config-name">{{ t('settings.styles.catalog.url') }}</span>
          </div>
          <input
            class="input config-input"
            :value="url"
            :placeholder="t('settings.styles.catalog.urlPlaceholder')"
            @input="url = $event.target.value"
            @blur="handleBlur"
          >
        </div>
      </div>
      <p v-if="!state7?.remote_url" class="config-empty">{{ t('settings.styles.catalog.noRemote') }}</p>
    </section>
    <Teleport to="body">
      <div v-if="state5" class="overlay" @click.self="state5 = false">
        <form class="dialog config-dialog" role="dialog" aria-modal="true" :aria-label="id ? t('settings.styleDialog.editTitle') : t('settings.styleDialog.addTitle')" @submit.prevent="fn8">
          <div class="dialog-head">
            <div>
              <div class="dialog-title">{{ id ? t('settings.styleDialog.editTitle') : t('settings.styleDialog.addTitle') }}</div>
              <div class="dialog-sub">{{ t('settings.styleDialog.sub') }}</div>
            </div>
            <span class="tag tag-accent ml-auto"><PaletteIcon :size="12" /> {{ t('settings.styleDialog.tag') }}</span>
          </div>
          <div class="dialog-body config-dialog-body">
            <label class="field">
              <span class="field-label">{{ t('settings.styleDialog.name') }} <span class="required">*</span></span>
              <input
                v-model="state6.name"
                class="input"
                :placeholder="t('settings.styleDialog.namePlaceholder')"
              >
            </label>
            <label class="field">
              <span class="field-label">{{ t('settings.styleDialog.key') }} <span class="required">*</span></span>
              <input
                v-model="state6.value"
                class="input mono"
                :placeholder="t('settings.styleDialog.keyPlaceholder')"
                :disabled="!!id"
              >
              <span class="field-hint">{{ t('settings.styleDialog.keyHint') }}</span>
            </label>
            <label class="field">
              <span class="field-label">{{ t('settings.styleDialog.prompt') }} <span class="required">*</span></span>
              <textarea
                v-model="state6.prompt"
                class="textarea"
                rows="3"
                :placeholder="t('settings.styleDialog.promptPlaceholder')"
              ></textarea>
            </label>
            <label class="field">
              <span class="field-label">{{ t('settings.styleDialog.description') }}</span>
              <input
                v-model="state6.description"
                class="input"
                :placeholder="t('settings.styleDialog.descPlaceholder')"
              >
            </label>
            <label class="field">
              <span class="field-label">{{ t('settings.styleDialog.sort') }}</span>
              <input v-model.number="state6.sort_order" class="input" type="number" min="0" max="999">
            </label>
          </div>
          <div class="dialog-foot">
            <button type="button" class="btn" @click="state5 = false">{{ t('common.cancel') }}</button>
            <button type="submit" class="btn btn-primary">{{ t('common.save') }}</button>
          </div>
        </form>
      </div>
    </Teleport>
    <ConfirmDialog
      :open="!!state8"
      :title="t('settings.styleDelete.title')"
      :message="t('settings.styleDelete.message', { name: state8?.name })"
      :loading="loading"
      @confirm="handleConfirm"
      @cancel="state8 = null"
    />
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

.tag-system {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: 3px;
  color: var(--text-2);
}

.tag-custom,
.tag-system {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .03em;
  padding: 1px 6px;
}

.tag-custom {
  background: var(--accent-bg);
  border: 1px solid var(--accent);
  border-radius: 3px;
  color: var(--accent);
}

.heat-badge {
  align-items: center;
  border-radius: 3px;
  cursor: default;
  display: inline-flex;
  font-size: 11px;
  font-weight: 700;
  gap: 3px;
  line-height: 1.6;
  padding: 1px 6px;
}

.heat-hot {
  background: #fff0f0;
  color: #c0392b;
}

.heat-rising {
  background: #fff7e6;
  color: #d4850a;
}

.heat-steady {
  background: var(--bg-2);
  color: var(--text-2);
}

.heat-niche {
  background: var(--bg-2);
  color: var(--text-3);
}

:global(:root[data-theme=dark] .heat-hot) {
  background: #3d1010;
  color: #ff7070;
}

:global(:root[data-theme=dark] .heat-rising) {
  background: #3d2a00;
  color: #ffa93c;
}

.heat-editorial {
  font-size: 10px;
  font-weight: 400;
  margin-left: 2px;
  opacity: .65;
}

.style-row:hover {
  background: var(--bg-hover);
}

.config-input {
  background: var(--bg-0);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  color: var(--text-0);
  font-size: 13px;
  margin-top: 4px;
  outline: none;
  padding: 6px 10px;
  transition: border-color .15s;
  width: 100%;
}

.config-input:focus {
  border-color: var(--accent);
}
</style>
