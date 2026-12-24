<script lang="ts">
import { ChevronDownIcon, ChevronRightIcon, ImagePlusIcon, XIcon } from "lucide-vue-next";
import { computed, inject, nextTick, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useSettingsDialog } from "@/shared/lib/settingsDialogState.js";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { fn_qS } from "@/shared/lib/modelSettings.js";
import { useModelSettings } from "@/shared/lib/providerIcons.js";
import ModelPickerPopover from "@/shared/ModelPickerPopover.vue";
import QuickParamSelect from "@/quick/param-select/QuickParamSelect.vue";
import { thumbUrl, useImageFallback } from "@/ui/thumbnail/lib/staticUrl.js";
import { const_Gt2, const_it, const_po, fn_vo, max } from "@/pages/quick-session/lib/ecomModel.js";
import { const_Jt } from "@/pages/quick-session/lib/quickSessionActions.js";

const const_Ri2 = ['通用商品', '食品饮料', '美妆个护', '服装配饰', '家居用品', '3C 数码'];
const const_Oi2 = ['通用', '淘宝 / 京东', '亚马逊'];
const const_Ai2 = [['中文', '中文'], ['English', 'English'], ['Русский', 'Русский'], ['日本語', '日本語'], ['한국어', '한국어'], ['Français', 'Français'], ['Deutsch', 'Deutsch'], ['Español', 'Español'], ['Português', 'Português'], ['custom', '自定义']];
</script>

<script setup lang="ts">
const {
  t,
  te
} = useI18n();
const value = inject(const_Jt);
const {
  hasModels,
  activeModelLabel,
  activeModelVendorIcon
} = useModelSettings();
const {
  refreshImageCatalog
} = fn_qS();
const {
  loggedIn
} = useDesktopStatus();
const {
  openSettings
} = useSettingsDialog();
const computedValue = computed(() => value.draft.value.product);
const computedValue2 = computed(() => value.draft.value.assets);
function fn(arg) {
  return arg.target.value;
}
const options = computed(() => const_Ri2.map(label => ({
  value: label,
  label
})));
const options2 = computed(() => const_Oi2.map(label => ({
  value: label,
  label
})));
const options3 = computed(() => const_Ai2.map(([value2, arg]) => ({
  value: value2,
  label: value2 === 'custom' ? t('ecom.field.customLanguage') : arg
})));
const options4 = computed(() => const_po.map(value2 => ({
  value: value2,
  label: t(`ecom.role.${value2}`)
})));
const options5 = computed(() => Array.from({
  length: const_Gt2
}, (arg, arg2) => ({
  value: arg2 + 1,
  label: t('ecom.slots.count', {
    n: arg2 + 1
  })
})));
const options6 = computed(() => value.caps.value.aspect_ratios.map(label => ({
  value: label,
  label
})));
const modelValue = computed(() => fn_vo(computedValue.value.size, value.caps.value.aspect_ratios));
const options7 = computed(() => value.caps.value.resolutions.map(value2 => ({
  value: value2,
  label: /^\d+k$/i.test(value2) ? value2.toUpperCase() : value2
})));
const options8 = computed(() => value.caps.value.qualities.map(value2 => {
  const value3 = `quick.params.qualityLevel.${value2}`;
  return {
    value: value2,
    label: te(value3) ? t(value3) : value2
  };
}));
const modelBtnRef = ref(null);
const ariaExpanded = ref(false);
const src = computed(() => activeModelVendorIcon('image'));
function handleClick() {
  if (!hasModels('image')) {
    openSettings('models', modelBtnRef.value);
    return;
  }
  if (!ariaExpanded.value && loggedIn.value) {
    refreshImageCatalog().catch(error => showError(error));
  }
  ariaExpanded.value = !ariaExpanded.value;
}
const fileRef = ref(null);
const isDragover = ref(false);
let count = 0;
function handleChange(arg) {
  const target = arg.target;
  value.addFiles(target.files);
  target.value = '';
}
function fn2() {
  count++;
  isDragover.value = true;
}
function handleDragleave() {
  count = Math.max(0, count - 1);
  if (count === 0) {
    isDragover.value = false;
  }
}
function fn3(arg) {
  count = 0;
  isDragover.value = false;
  value.addFiles(arg.dataTransfer?.files);
}
const computedValue3 = computed(() => {
  if (!computedValue2.value.some(item => item.role !== 'none')) return '';
  const referenceLimit = value.referenceLimit.value;
  return referenceLimit === 0 ? t('ecom.assets.noRefs') : value.plan.value.refOverflow ? t('ecom.assets.refLimit', {
    n: referenceLimit
  }) : '';
});
const state = reactive(new Set());
function fn4(arg) {
  if (state.has(arg)) {
    state.delete(arg);
  } else {
    state.add(arg);
  }
}
const state2 = reactive({});
function fn5(arg, arg2) {
  const value2 = fn(arg2);
  state2[arg.slot_key] = value2;
  value.setPromptOverride(arg, value2);
}
const nameRef = ref(null);
const customLanguageRef = ref(null);
watch(() => value.blocker.value, arg => {
  if (arg === 'name') {
    nextTick(() => nameRef.value?.focus());
  } else {
    if (arg === 'language') {
      nextTick(() => customLanguageRef.value?.focus());
    }
  }
});
</script>

<template>
  <form class="ep" data-testid="ecom-panel" @submit.prevent>
    <section class="ep-section" data-testid="ecom-section-product">
      <h3 class="ep-title">{{ t('ecom.section.product') }}</h3>
      <label class="ep-field">
        <span class="ep-label">{{ t('ecom.field.name') }}</span>
        <input
          ref_key="nameRef"
          ref="nameRef"
          class="sh-input"
          :class="{ 'is-invalid': value.blocker.value === 'name' }"
          :value="computedValue.productName"
          :placeholder="t('ecom.field.namePlaceholder')"
          maxlength="60"
          data-testid="ecom-name"
          @input="value.patchProduct({ productName: fn($event) })"
        >
      </label>
      <div class="ep-row">
        <div class="ep-field">
          <span class="ep-label">{{ t('ecom.field.category') }}</span>
          <QuickParamSelect
            variant="field"
            placement="bottom"
            :model-value="computedValue.category"
            :options="options"
            :aria-label="t('ecom.field.category')"
            testid="ecom-category"
            @update:modelValue="value.patchProduct({ category: String($event) })"
          />
        </div>
        <div class="ep-field">
          <span class="ep-label">{{ t('ecom.field.platform') }}</span>
          <QuickParamSelect
            variant="field"
            placement="bottom"
            :model-value="computedValue.platform"
            :options="options2"
            :aria-label="t('ecom.field.platform')"
            testid="ecom-platform"
            @update:modelValue="value.patchProduct({ platform: String($event) })"
          />
        </div>
      </div>
      <div class="ep-row">
        <div class="ep-field">
          <span class="ep-label">{{ t('ecom.field.language') }}</span>
          <QuickParamSelect
            variant="field"
            placement="bottom"
            :model-value="computedValue.language"
            :options="options3"
            :aria-label="t('ecom.field.language')"
            testid="ecom-language"
            @update:modelValue="value.patchProduct({ language: String($event) })"
          />
        </div>
        <div v-if="computedValue.language === 'custom'" class="ep-field">
          <span class="ep-label">{{ t('ecom.field.customLanguage') }}</span>
          <input
            ref_key="customLanguageRef"
            ref="customLanguageRef"
            class="sh-input"
            :class="{ 'is-invalid': value.blocker.value === 'language' }"
            :value="computedValue.customLanguage ?? ''"
            :placeholder="t('ecom.field.customLanguagePlaceholder')"
            maxlength="40"
            data-testid="ecom-custom-language"
            @input="value.patchProduct({ customLanguage: fn($event) })"
          >
        </div>
      </div>
      <label class="ep-field">
        <span class="ep-label">{{ t('ecom.field.info') }}</span>
        <textarea
          class="sh-input ep-textarea"
          rows="4"
          :value="computedValue.promptInfo"
          :placeholder="t('ecom.field.infoPlaceholder')"
          maxlength="2000"
          data-testid="ecom-info"
          @input="value.patchProduct({ promptInfo: fn($event) })"
        ></textarea>
      </label>
      <div class="ep-switch-row">
        <span class="ep-switch-text">
          <span class="ep-label">{{ t('ecom.field.white') }}</span>
          <span v-if="computedValue.whiteBackground === true" class="ep-note" data-testid="ecom-white-note">{{ t('ecom.field.whiteRatioLocked') }}</span>
        </span>
        <button
          type="button"
          role="switch"
          class="ep-switch"
          :class="{ 'is-on': computedValue.whiteBackground === true }"
          :aria-checked="computedValue.whiteBackground === true"
          :aria-label="t('ecom.field.white')"
          data-testid="ecom-white"
          @click="value.patchProduct({ whiteBackground: computedValue.whiteBackground !== true })"
        />
      </div>
    </section>
    <section
      class="ep-section"
      :class="{ 'is-dragover': isDragover }"
      data-testid="ecom-section-assets"
      @dragenter.prevent="fn2"
      @dragover.prevent
      @dragleave="handleDragleave"
      @drop.prevent="fn3"
    >
      <h3 class="ep-title">{{ t('ecom.section.assets') }}</h3>
      <ul v-if="computedValue2.length > 0" class="ep-assets" data-testid="ecom-assets">
        <li
          v-for="item in computedValue2"
          :key="item.id"
          class="ep-asset"
          :class="{ 'is-unused': item.role === 'none' }"
          data-testid="ecom-asset"
        >
          <img
            :src="thumbUrl(item.url)"
            :alt="item.name"
            class="ep-asset-thumb"
            draggable="false"
            @error="useImageFallback($event, item.url)"
          >
          <input
            class="sh-input ep-asset-name"
            :value="item.name"
            :placeholder="t('ecom.assets.name')"
            :aria-label="t('ecom.assets.name')"
            maxlength="24"
            data-testid="ecom-asset-name"
            @input="value.updateAsset(item.id, { name: fn($event) })"
          >
          <QuickParamSelect
            variant="field"
            placement="bottom"
            :model-value="item.role"
            :options="options4"
            :aria-label="t('ecom.assets.role')"
            :testid="`ecom-asset-role-${item.id}`"
            @update:modelValue="value.updateAsset(item.id, { role: $event })"
          />
          <button
            type="button"
            class="sh-icon-btn"
            :title="t('ecom.assets.remove')"
            :aria-label="t('ecom.assets.remove')"
            data-testid="ecom-asset-remove"
            @click="value.removeAsset(item.id)"
          >
            <XIcon :size="16" :stroke-width="1.75" />
          </button>
        </li>
      </ul>
      <button
        v-if="computedValue2.length < const_it"
        type="button"
        class="ep-drop"
        data-testid="ecom-asset-add"
        @click="fileRef?.click()"
      >
        <span class="ep-drop-main">
          <ImagePlusIcon :size="16" :stroke-width="1.75" />
          <span>{{ value.uploading.value > 0 ? t('ecom.assets.uploading') : t('ecom.assets.add') }}</span>
        </span>
        <span v-if="computedValue2.length === 0 &amp;&amp; value.uploading.value === 0" class="ep-drop-hint">{{ t('ecom.assets.empty') }}</span>
      </button>
      <input
        ref_key="fileRef"
        ref="fileRef"
        type="file"
        accept="image/*"
        multiple=""
        class="ep-file"
        data-testid="ecom-file-input"
        @change="handleChange"
      >
      <p v-if="computedValue3" class="ep-note" data-testid="ecom-ref-notice">{{ computedValue3 }}</p>
    </section>
    <section class="ep-section" data-testid="ecom-section-slots">
      <h3 class="ep-title">{{ t('ecom.section.slots') }}</h3>
      <ul class="ep-slots">
        <li
          v-for="slotValue in computedValue.slots"
          :key="slotValue.key"
          class="ep-slot"
          :class="{ 'is-off': !slotValue.enabled }"
          :data-slot="slotValue.key"
          data-testid="ecom-slot"
        >
          <div class="ep-slot-head">
            <button
              type="button"
              class="ep-slot-toggle"
              :aria-expanded="state.has(slotValue.key)"
              :aria-label="t('ecom.slots.expand')"
              :disabled="!slotValue.enabled"
              :data-testid="`ecom-slot-expand-${slotValue.key}`"
              @click="fn4(slotValue.key)"
            >
              <ChevronRightIcon
                :size="14"
                :stroke-width="1.9"
                class="ep-slot-caret"
                :class="{ 'is-open': state.has(slotValue.key) &amp;&amp; slotValue.enabled }"
              />
              <span class="ep-slot-label">{{ slotValue.label }}</span>
              <span class="ep-slot-desc">{{ slotValue.description }}</span>
            </button>
            <QuickParamSelect
              v-if="slotValue.key !== 'main' &amp;&amp; slotValue.enabled"
              placement="bottom"
              :model-value="slotValue.count"
              :options="options5"
              :aria-label="t('ecom.slots.countLabel')"
              :testid="`ecom-slot-count-${slotValue.key}`"
              @update:modelValue="value.patchSlot(slotValue.key, { count: Number($event) })"
            />
            <span v-else-if="slotValue.enabled" class="ep-slot-count">{{ t('ecom.slots.count', { n: slotValue.count }) }}</span>
            <button
              type="button"
              role="switch"
              class="ep-switch"
              :class="{ 'is-on': slotValue.enabled }"
              :aria-checked="slotValue.enabled"
              :aria-label="slotValue.label"
              :data-testid="`ecom-slot-switch-${slotValue.key}`"
              @click="value.patchSlot(slotValue.key, { enabled: !slotValue.enabled })"
            />
          </div>
          <div
            v-if="slotValue.enabled &amp;&amp; state.has(slotValue.key)"
            class="ep-slot-body"
            :data-testid="`ecom-slot-body-${slotValue.key}`"
          >
            <div class="ep-slot-ref">
              <span class="ep-label">{{ t('ecom.slots.refRole') }}</span>
              <QuickParamSelect
                variant="field"
                placement="bottom"
                :model-value="slotValue.refRole ?? 'product'"
                :options="options4"
                :aria-label="t('ecom.slots.refRole')"
                :testid="`ecom-slot-ref-${slotValue.key}`"
                @update:modelValue="value.patchSlot(slotValue.key, { refRole: $event })"
              />
            </div>
            <div
              v-for="item in value.planBySlot.value.get(slotValue.key) ?? []"
              :key="item.slot_key"
              class="ep-prompt"
              :data-slot-key="item.slot_key"
              data-testid="ecom-prompt"
            >
              <div class="ep-prompt-head">
                <span class="ep-label">{{ slotValue.count > 1 ? `${slotValue.label} ${item.index + 1}` : t('ecom.slots.prompt') }}</span>
                <span class="ep-prompt-actions">
                  <button
                    v-if="item.overridden &amp;&amp; value.polishingKey.value !== item.slot_key"
                    type="button"
                    class="sh-btn sh-btn-ghost sh-btn-sm"
                    :data-testid="`ecom-prompt-restore-${item.slot_key}`"
                    @click="value.restorePrompt(item.slot_key)"
                  >{{ t('ecom.slots.restore') }}</button>
                  <button
                    v-if="value.polishingKey.value === item.slot_key"
                    type="button"
                    class="sh-btn sh-btn-ghost sh-btn-sm"
                    :data-testid="`ecom-prompt-polish-stop-${item.slot_key}`"
                    @click="value.stopPolish()"
                  ><span class="ep-spinner" aria-hidden="true" /> {{ t('ecom.slots.stopPolish') }}</button>
                  <button
                    v-else
                    type="button"
                    class="sh-btn sh-btn-ghost sh-btn-sm"
                    :disabled="value.polishingKey.value !== null"
                    :data-testid="`ecom-prompt-polish-${item.slot_key}`"
                    @click="value.polishPrompt(item)"
                  >{{ t('ecom.slots.polish') }}</button>
                </span>
              </div>
              <textarea
                class="sh-input ep-textarea ep-prompt-text"
                rows="6"
                spellcheck="false"
                :value="state2[item.slot_key] ?? item.prompt"
                :readonly="value.polishingKey.value === item.slot_key"
                :aria-label="t('ecom.slots.prompt')"
                maxlength="6000"
                :data-testid="`ecom-prompt-text-${item.slot_key}`"
                @input="fn5(item, $event)"
                @blur="delete state2[item.slot_key]"
              ></textarea>
            </div>
          </div>
        </li>
      </ul>
      <p v-if="value.plan.value.truncated > 0" class="ep-note" data-testid="ecom-over-note">{{ t('ecom.slots.over', { max: max, n: value.plan.value.truncated }) }}</p>
    </section>
    <section class="ep-section" data-testid="ecom-section-settings">
      <h3 class="ep-title">{{ t('ecom.section.settings') }}</h3>
      <div class="ep-setting">
        <span class="ep-label">{{ t('ecom.settings.model') }}</span>
        <button
          ref_key="modelBtnRef"
          ref="modelBtnRef"
          type="button"
          class="ep-model-btn"
          :class="{ 'is-open': ariaExpanded }"
          aria-haspopup="menu"
          :aria-expanded="ariaExpanded"
          data-testid="ecom-model-btn"
          @click="handleClick"
        >
          <img v-if="src" :src="src" alt="" class="ep-model-icon">
          <span class="ep-model-text">{{ activeModelLabel('image', t('ecom.settings.noModel'), 26) }}</span>
          <ChevronDownIcon :size="12" :stroke-width="1.9" class="ep-model-caret" />
        </button>
      </div>
      <div v-if="options6.length > 1" class="ep-setting">
        <span class="ep-label">{{ t('quick.params.ratio') }}</span>
        <QuickParamSelect
          variant="field"
          placement="top"
          :model-value="modelValue"
          :options="options6"
          :aria-label="t('quick.params.ratio')"
          testid="ecom-ratio"
          @update:modelValue="value.patchProduct({ size: String($event) })"
        />
      </div>
      <div v-if="options7.length > 1" class="ep-setting">
        <span class="ep-label">{{ t('quick.params.resolution') }}</span>
        <QuickParamSelect
          variant="field"
          placement="top"
          :model-value="value.tier.value.resolution"
          :options="options7"
          :aria-label="t('quick.params.resolution')"
          testid="ecom-resolution"
          @update:modelValue="value.setTier('resolution', String($event))"
        />
      </div>
      <div v-if="options8.length > 1" class="ep-setting">
        <span class="ep-label">{{ t('quick.params.quality') }}</span>
        <QuickParamSelect
          variant="field"
          placement="top"
          :model-value="value.tier.value.quality"
          :options="options8"
          :aria-label="t('quick.params.quality')"
          testid="ecom-quality"
          @update:modelValue="value.setTier('quality', String($event))"
        />
      </div>
    </section>
    <ModelPickerPopover
      v-model:open="ariaExpanded"
      service-type="image"
      :anchor-el="modelBtnRef"
      prefer-placement="auto"
    />
  </form>
</template>

<style scoped>
.ep {
  gap: 28px;
}

.ep,
.ep-section {
  display: flex;
  flex-direction: column;
}

.ep-section {
  gap: 12px;
  min-width: 0;
}

.ep-title {
  color: var(--text-0);
  font: 600 var(--sh-font-body)/1.4 var(--font-body);
  margin: 0;
}

.ep-field {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.ep-row {
  display: flex;
  gap: 12px;
}

.ep-label {
  color: var(--text-2);
  line-height: 1.4;
}

.ep-label,
.ep-note {
  font-size: var(--sh-font-xs);
}

.ep-note {
  color: var(--text-3);
  line-height: 1.5;
  margin: 0;
}

.sh-input.is-invalid {
  border-color: var(--error);
}

.ep-textarea {
  height: auto;
  line-height: 1.6;
  min-height: 84px;
  padding: 8px 10px;
  resize: vertical;
}

.ep-field :deep(.qps-trigger--field),
.ep-setting :deep(.qps-trigger--field),
.ep-slot-ref :deep(.qps-trigger--field) {
  border-radius: var(--sh-radius-sm);
  font-size: var(--sh-font-sub);
  font-weight: 400;
  height: var(--sh-row-h);
  max-width: none;
}

.ep-field :deep(.qps-trigger--field) {
  width: 100%;
}

.ep-switch-row {
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
  min-height: var(--sh-row-h);
}

.ep-switch-text {
  align-items: baseline;
  display: flex;
  gap: 10px;
  min-width: 0;
}

.ep-switch {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--bg-3);
  border: none;
  border-radius: var(--sh-radius-pill);
  cursor: pointer;
  flex-shrink: 0;
  height: 18px;
  padding: 0;
  position: relative;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  width: 32px;
}

.ep-switch:after {
  background: var(--bg-base);
  border-radius: 50%;
  content: "";
  height: 14px;
  left: 2px;
  position: absolute;
  top: 2px;
  transition: transform var(--sh-dur-hover) var(--sh-ease);
  width: 14px;
}

:global(:root[data-theme=dark] .ep-switch:not(.is-on):after) {
  background: var(--text-2);
}

.ep-switch.is-on {
  background: var(--action-primary);
}

.ep-switch.is-on:after {
  background: var(--action-primary-text);
  transform: translate(14px);
}

.ep-switch:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.ep-assets {
  display: flex;
  flex-direction: column;
  gap: 8px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.ep-asset {
  align-items: center;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.ep-asset-thumb {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  flex-shrink: 0;
  height: 40px;
  -o-object-fit: cover;
  object-fit: cover;
  width: 40px;
}

.ep-asset.is-unused .ep-asset-thumb {
  opacity: .45;
}

.ep-asset-name {
  flex: 1;
  min-width: 0;
}

.ep-asset :deep(.qps-trigger--field) {
  border-radius: var(--sh-radius-sm);
  flex-shrink: 0;
  font-size: var(--sh-font-sub);
  font-weight: 400;
  height: var(--sh-row-h);
  min-width: 76px;
}

.ep-drop {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: 1px dashed var(--border-strong);
  border-radius: var(--sh-radius-md);
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 12px;
  transition: background var(--sh-dur-hover) var(--sh-ease),border-color var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
}

.ep-drop:hover,
.ep-section.is-dragover .ep-drop {
  background: var(--bg-hover);
  border-color: var(--border-hover);
}

.ep-drop-main {
  align-items: center;
  display: inline-flex;
  font: 500 var(--sh-font-sub)/1.4 var(--font-body);
  gap: 6px;
}

.ep-drop-hint {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  line-height: 1.5;
  text-align: center;
}

.ep-file {
  display: none;
}

.ep-slots {
  display: flex;
  flex-direction: column;
  list-style: none;
  margin: 0;
  padding: 0;
}

.ep-slot+.ep-slot {
  border-top: 1px solid var(--border);
}

.ep-slot-head {
  gap: 8px;
  min-height: 40px;
}

.ep-slot-head,
.ep-slot-toggle {
  align-items: center;
  display: flex;
}

.ep-slot-toggle {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm);
  color: var(--text-0);
  cursor: pointer;
  flex: 1;
  gap: 6px;
  height: var(--sh-row-h);
  margin-left: -2px;
  min-width: 0;
  padding: 0 6px 0 2px;
  text-align: left;
  transition: background var(--sh-dur-hover) var(--sh-ease);
}

.ep-slot-toggle:hover:not(:disabled) {
  background: var(--bg-hover);
}

.ep-slot-toggle:disabled {
  cursor: default;
}

.ep-slot-caret {
  color: var(--text-3);
  flex-shrink: 0;
  transition: transform var(--sh-dur-panel) var(--sh-ease);
}

.ep-slot-caret.is-open {
  transform: rotate(90deg);
}

.ep-slot-label {
  flex-shrink: 0;
  font: 500 var(--sh-font-sub)/1.4 var(--font-body);
}

.ep-slot-desc {
  font-size: var(--sh-font-xs);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ep-slot-count,
.ep-slot-desc,
.ep-slot.is-off .ep-slot-desc,
.ep-slot.is-off .ep-slot-label {
  color: var(--text-3);
}

.ep-slot-count {
  flex-shrink: 0;
  font-size: var(--sh-font-xs);
  font-variant-numeric: tabular-nums;
  padding: 0 6px;
}

.ep-slot-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 4px 0 16px 20px;
}

.ep-setting,
.ep-slot-ref {
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
  min-height: var(--sh-row-h);
}

.ep-prompt {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ep-prompt-head {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  min-height: var(--sh-btn-h-sm);
}

.ep-prompt-actions {
  align-items: center;
  display: inline-flex;
  gap: 2px;
}

.ep-prompt-text {
  color: var(--text-1);
  font-size: var(--sh-font-xs);
  line-height: 1.7;
  min-height: 132px;
}

.ep-spinner {
  animation: ep-spin .8s linear infinite;
  border: 1.5px solid var(--border-strong);
  border-radius: 50%;
  border-top-color: var(--text-0);
  height: 10px;
  width: 10px;
}

@keyframes ep-spin {
  to {
    transform: rotate(1turn);
  }
}

.ep-model-btn {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  color: var(--text-1);
  cursor: pointer;
  display: inline-flex;
  font: 400 var(--sh-font-sub)/1 var(--font-body);
  gap: 6px;
  height: var(--sh-row-h);
  max-width: 220px;
  padding: 0 8px 0 10px;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
}

.ep-model-btn.is-open,
.ep-model-btn:hover {
  background: var(--bg-hover);
  border-color: var(--border-strong);
  color: var(--text-0);
}

.ep-model-btn:focus-visible {
  border-color: var(--border-focus);
  outline: none;
}

.ep-model-icon {
  border-radius: 4px;
  flex-shrink: 0;
  height: 16px;
  width: 16px;
}

.ep-model-text {
  line-height: 1.5;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.ep-model-caret {
  color: var(--text-3);
  flex-shrink: 0;
}

:global(html.lite .ep-drop),
:global(html.lite .ep-model-btn),
:global(html.lite .ep-slot-caret),
:global(html.lite .ep-slot-toggle),
:global(html.lite .ep-switch),
:global(html.lite .ep-switch:after) {
  transition: none !important;
}

:global(html.lite .ep-spinner) {
  animation: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .ep-drop,
  .ep-model-btn,
  .ep-slot-caret,
  .ep-slot-toggle,
  .ep-switch,
  .ep-switch:after {
    transition: none;
  }
}
</style>
