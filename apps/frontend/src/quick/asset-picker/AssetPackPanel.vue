<script setup lang="ts">
import { computed, onBeforeUnmount, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { studioDesktop } from "@/shared/lib/theme.js";
import { showError } from "@/shared/lib/diagnostics.js";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";
import { const_myAssets } from "@/shared/lib/presetOptions.js";
import QuickParamSelect from "@/quick/param-select/QuickParamSelect.vue";
import { fn_xe } from "@/quick/asset-picker/lib/staticAssetsApi.js";

const props = defineProps({
  kind: {},
  kinds: {},
  packs: {}
});
const emit = defineEmits(['changed']);
const {
  t
} = useI18n();
const value = studioDesktop();
const modelValue = ref(props.kind);
const title = ref('');
const state = ref('');
const placeholder = computed(() => `${t('assets.packs.defaultName')} ${new Date().toLocaleString('zh-CN')}`);
const disabled = ref(false);
const state2 = ref(null);
const state3 = ref(null);
let value2 = null;
let value3 = false;
const options = computed(() => props.kinds.map(value4 => ({
  value: value4,
  label: t(`assets.kind.${value4}`)
})));
const computedValue = computed(() => (state2.value?.results ?? []).filter(result => result.outcome !== 'duplicate' && result.outcome !== 'created').slice(0, 8));
function fn(arg) {
  return fn_xe(arg) ? t(`assets.kind.${arg}`) : arg;
}
function fn2(arg) {
  const date = new Date(arg);
  if (Number.isNaN(date.getTime())) return '';
  const fn4 = arg2 => String(arg2).padStart(2, '0');
  return `${date.getFullYear()}-${fn4(date.getMonth() + 1)}-${fn4(date.getDate())}`;
}
async function handleClick() {
  const value4 = await value?.pickDirectory?.();
  if (value4?.ok && value4.path) {
    title.value = value4.path;
  }
}
async function handleClick2() {
  if (!(disabled.value || !title.value.trim())) {
    disabled.value = true;
    state2.value = null;
    try {
      const {
        job_id
      } = await const_myAssets.importPack(modelValue.value, title.value.trim(), state.value.trim() || undefined);
      state.value = '';
      await fn3(job_id);
    } catch (error) {
      showError(error);
      disabled.value = false;
    }
  }
}
async function fn3(arg) {
  if (!value3) {
    try {
      const value4 = await const_myAssets.importStatus(arg);
      if (state2.value = value4, value4.status === 'running') {
        value2 = setTimeout(() => {
          fn3(arg);
        }, 700);
        return;
      }
    } catch (error) {
      showError(error);
    }
    disabled.value = false;
    emit('changed');
  }
}
async function handleConfirm() {
  const value4 = state3.value;
  if (state3.value = null, !!value4) try {
    await const_myAssets.removePack(value4.id);
    emit('changed');
  } catch (error) {
    showError(error);
  }
}
onBeforeUnmount(() => {
  value3 = true;
  if (value2) {
    clearTimeout(value2);
  }
});
</script>

<template>
  <div class="pk sh-scroll" data-testid="asset-packs">
    <section class="pk-section">
      <h3 class="pk-title">{{ t('assets.packs.import') }}</h3>
      <div class="pk-row">
        <span class="pk-label">{{ t('assets.packs.kind') }}</span>
        <QuickParamSelect
          variant="field"
          placement="bottom"
          :model-value="modelValue"
          :options="options"
          :aria-label="t('assets.packs.kind')"
          testid="asset-pack-kind"
          @update:modelValue="modelValue = $event;"
        />
      </div>
      <div class="pk-row">
        <span class="pk-label">{{ t('assets.packs.folder') }}</span>
        <template v-if="value?.pickDirectory">
          <span class="pk-path" :title="title">{{ title || t('assets.packs.noFolder') }}</span>
          <button
            type="button"
            class="sh-btn sh-btn-secondary sh-btn-sm"
            :disabled="disabled"
            data-testid="asset-pack-pick"
            @click="handleClick"
          >{{ t('assets.packs.chooseFolder') }}</button>
        </template>
        <input
          v-else
          v-model="title"
          class="sh-input pk-input"
          :placeholder="t('assets.packs.folderPath')"
          :disabled="disabled"
          data-testid="asset-pack-dir"
        >
      </div>
      <div class="pk-row">
        <span class="pk-label">{{ t('assets.packs.name') }}</span>
        <input
          v-model="state"
          class="sh-input pk-input"
          maxlength="60"
          :placeholder="placeholder"
          :disabled="disabled"
          data-testid="asset-pack-name"
        >
      </div>
      <div class="pk-actions">
        <span v-if="disabled &amp;&amp; state2" class="pk-progress" data-testid="asset-pack-progress">{{ t('assets.packs.progress', { n: state2.processed, total: state2.total }) }}</span>
        <button
          type="button"
          class="sh-btn sh-btn-primary"
          :disabled="disabled || !title.trim()"
          data-testid="asset-pack-start"
          @click="handleClick2"
        >{{ disabled ? t('assets.packs.importing') : t('assets.packs.start') }}</button>
      </div>
      <div v-if="!disabled &amp;&amp; state2" class="pk-result" data-testid="asset-pack-result">
        <p class="pk-summary">{{ state2.status === 'failed' ? t('assets.packs.failed', { reason: state2.error || '' }) : t('assets.packs.summary', { created: state2.created, duplicates: state2.duplicates, rejected: state2.rejected }) }}</p>
        <ul v-if="computedValue.length > 0" class="pk-rejected">
          <li v-for="(item, index) in computedValue" :key="index">{{ item.file }} — {{ item.reason }}</li>
        </ul>
      </div>
    </section>
    <section class="pk-section">
      <h3 class="pk-title">{{ t('assets.packs.list') }}</h3>
      <p v-if="packs.length === 0" class="pk-empty" data-testid="asset-pack-empty">{{ t('assets.packs.empty') }}</p>
      <ul v-else class="pk-list">
        <li
          v-for="value4 in packs"
          :key="value4.id"
          class="pk-item"
          :data-pack-id="value4.id"
          data-testid="asset-pack-row"
        >
          <span class="pk-name">{{ value4.name }}</span>
          <span class="pk-meta">{{ fn(value4.kind) }} · {{ t('assets.packs.count', { n: value4.item_count }) }} · {{ fn2(value4.created_at) }}</span>
          <button
            type="button"
            class="sh-btn sh-btn-ghost sh-btn-sm"
            data-testid="asset-pack-delete"
            @click="state3 = value4"
          >{{ t('assets.packs.delete') }}</button>
        </li>
      </ul>
    </section>
    <ConfirmDialog
      :open="state3 !== null"
      :title="t('assets.packs.delete')"
      :message="t('assets.packs.deleteConfirm', { name: state3?.name || '', n: state3?.item_count ?? 0 })"
      @confirm="handleConfirm"
      @cancel="state3 = null"
    />
  </div>
</template>

<style scoped>
.pk {
  gap: 28px;
  overflow-y: auto;
  padding: 16px 20px 20px;
}

.pk-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pk-section+.pk-section {
  margin-top: 28px;
}

.pk-title {
  color: var(--text-0);
  font: 600 var(--sh-font-body)/1.4 var(--font-body);
  margin: 0;
}

.pk-row {
  align-items: center;
  display: flex;
  gap: 12px;
  min-height: var(--sh-row-h);
}

.pk-label {
  color: var(--text-2);
  flex-shrink: 0;
  font-size: var(--sh-font-xs);
  width: 64px;
}

.pk-row :deep(.qps-trigger--field) {
  border-radius: var(--sh-radius-sm);
  height: var(--sh-row-h);
}

.pk-path {
  color: var(--text-1);
  flex: 1;
  font-size: var(--sh-font-sub);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pk-input {
  flex: 1;
}

.pk-actions {
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.pk-progress {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  font-variant-numeric: tabular-nums;
}

.pk-empty,
.pk-summary {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  line-height: 1.6;
  margin: 0;
}

.pk-empty,
.pk-rejected {
  color: var(--text-3);
}

.pk-rejected {
  font-size: var(--sh-font-xs);
  line-height: 1.7;
  margin: 6px 0 0;
  padding-left: 18px;
}

.pk-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.pk-item {
  align-items: center;
  display: flex;
  gap: 12px;
  min-height: 40px;
}

.pk-item+.pk-item {
  border-top: 1px solid var(--border);
}

.pk-name {
  color: var(--text-0);
  flex-shrink: 0;
  font: 500 var(--sh-font-sub)/1.4 var(--font-body);
}

.pk-meta {
  color: var(--text-3);
  flex: 1;
  font-size: var(--sh-font-xs);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
