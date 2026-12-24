<script setup lang="ts">
import { BoxIcon, ChevronDownIcon } from "lucide-vue-next";
import { computed, defineAsyncComponent, inject, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { useSettingsDialog } from "@/shared/lib/settingsDialogState.js";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { fn_qS } from "@/shared/lib/modelSettings.js";
import { useModelSettings } from "@/shared/lib/providerIcons.js";
import ModelPickerPopover from "@/shared/ModelPickerPopover.vue";
import QuickParamSelect from "@/quick/param-select/QuickParamSelect.vue";
import AssetPicker from "@/quick/asset-picker/AssetPicker.vue";
import OutfitSlot from "@/pages/quick-session/OutfitSlot.vue";
import OutfitThumbGrid from "@/pages/quick-session/OutfitThumbGrid.vue";
import { const_Be, const_cu, max2, max3 } from "@/pages/quick-session/lib/outfitImages.js";
import { const_wo } from "@/pages/quick-session/lib/outfitStoreKey.js";

const Value = defineAsyncComponent(() => import('@/stage3d/Stage3dPanel.vue'));
const {
  t,
  te
} = useI18n();
const value = inject(const_wo);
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
const computedValue = computed(() => value.draft.value);
const computedValue2 = computed(() => computedValue.value.poses.some(pos => !!pos.depth));
const value2 = new Intl.NumberFormat('en-US', {
  useGrouping: false,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});
const fn = arg => value2.format(arg);
const open = ref(false);
const state = ref('portrait');
const computedValue3 = computed(() => state.value === 'portrait' ? 'people' : state.value === 'pose' ? 'pose' : 'clothing');
const max4 = computed(() => state.value === 'portrait' ? max2 : state.value === 'pose' ? max3 : Math.max(1, const_Be - computedValue.value.costumes.length));
const initial = computed(() => state.value === 'portrait' ? computedValue.value.portraits : state.value === 'pose' ? computedValue.value.poses : []);
function fn2(value3) {
  state.value = value3;
  open.value = true;
}
function handleConfirm(arg) {
  if (state.value === 'portrait') {
    value.setPortraits(arg);
  } else {
    if (state.value === 'pose') {
      value.setPoses(arg);
    } else {
      if (arg.length > 0) {
        value.addCostumes(arg);
      }
    }
  }
}
const state2 = ref(false);
const state3 = ref('');
async function handleClick() {
  if (await value.generateModel(state3.value)) {
    state2.value = false;
    state3.value = '';
  }
}
const state4 = ref(false);
const stage = ref(null);
async function exportHandler(arg) {
  return value.usePoseImage(arg.dataUrl);
}
const isActive = ref(!const_cu.includes(computedValue.value.scene));
function handleClick2() {
  if (!isActive.value) {
    isActive.value = true;
    value.patch({
      scene: ''
    });
  }
}
const modelBtnRef = ref(null);
const isOpen = ref(false);
const src = computed(() => activeModelVendorIcon('image'));
function handleClick3() {
  if (!hasModels('image')) {
    openSettings('models', modelBtnRef.value);
    return;
  }
  if (!isOpen.value && loggedIn.value) {
    refreshImageCatalog().catch(error => showError(error));
  }
  isOpen.value = !isOpen.value;
}
const options = computed(() => value.ratios.value.map(label => ({
  value: label,
  label
})));
const options2 = computed(() => value.caps.value.resolutions.map(value3 => ({
  value: value3,
  label: /^\d+k$/i.test(value3) ? value3.toUpperCase() : value3
})));
const options3 = computed(() => value.caps.value.qualities.map(value3 => {
  const value4 = `quick.params.qualityLevel.${value3}`;
  return {
    value: value3,
    label: te(value4) ? t(value4) : value3
  };
}));
</script>

<template>
  <form class="op" data-testid="outfit-panel" @submit.prevent>
    <section class="op-section" data-testid="outfit-section-portrait">
      <h3 class="op-title">{{ t('assets.kind.people') }} <span class="op-count" data-testid="outfit-portrait-count">{{ computedValue.portraits.length }} / {{ max2 }}</span></h3>
      <OutfitThumbGrid
        :items="computedValue.portraits"
        :max="max2"
        :blocks="computedValue.portraits.map((portrait, index) => value.blocked.value.get(`portrait-${index + 1}`) ?? null)"
        :invalid="value.blocker.value === 'portrait'"
        :empty-label="t('outfit.pickPortrait')"
        testid="outfit-portraits"
        @pick="fn2('portrait')"
        @remove="value.removePortrait($event)"
      />
      <div class="op-model">
        <button
          v-if="!state2"
          type="button"
          class="sh-btn sh-btn-ghost sh-btn-sm"
          data-testid="outfit-model-open"
          @click="state2 = true"
        >{{ t('outfit.model.open') }}</button>
        <template v-else>
          <textarea
            v-model="state3"
            class="sh-input op-textarea"
            rows="2"
            maxlength="300"
            :placeholder="t('outfit.model.placeholder')"
            data-testid="outfit-model-text"
          ></textarea>
          <div class="op-model-foot">
            <span class="op-note" data-testid="outfit-model-cost">{{ value.modelCost.value === null ? '' : t('quick.params.estimatedCost', { amount: fn(value.modelCost.value) }) }}</span>
            <button type="button" class="sh-btn sh-btn-ghost sh-btn-sm" @click="state2 = false">{{ t('common.cancel') }}</button>
            <button
              type="button"
              class="sh-btn sh-btn-secondary sh-btn-sm"
              :disabled="!state3.trim() || value.isSubmitting.value || value.generatingModel.value"
              data-testid="outfit-model-generate"
              @click="handleClick"
            >{{ value.generatingModel.value ? t('outfit.model.generating') : t('outfit.model.generate') }}</button>
          </div>
        </template>
      </div>
    </section>
    <section class="op-section" data-testid="outfit-section-costumes">
      <h3 class="op-title">{{ t('assets.kind.clothing') }} <span class="op-count">{{ computedValue.costumes.length }} / {{ const_Be }}</span><span class="op-hint" data-testid="outfit-costume-hint">{{ t('outfit.costumeHint', { n: const_Be }) }}</span></h3>
      <OutfitSlot
        v-for="(asset, index) in computedValue.costumes"
        :key="`${index}-${asset.title}`"
        :asset="asset"
        :block="value.blocked.value.get(`costume-${index + 1}`) ?? null"
        :testid="`outfit-slot-costume-${index + 1}`"
        @pick="fn2('costume')"
        @clear="value.removeCostume(index)"
      />
      <OutfitSlot
        v-if="computedValue.costumes.length < const_Be"
        :asset="null"
        :invalid="value.blocker.value === 'costume'"
        :empty-label="t('outfit.pickCostume')"
        testid="outfit-slot-costume-add"
        @pick="fn2('costume')"
      />
    </section>
    <section class="op-section" data-testid="outfit-section-pose">
      <h3 class="op-title">{{ t('assets.kind.pose') }} <span class="op-count" data-testid="outfit-pose-count">{{ computedValue.poses.length }} / {{ max3 }}</span></h3>
      <OutfitThumbGrid
        :items="computedValue.poses"
        :max="max3"
        :blocks="computedValue.poses.map((pos, index) => value.blocked.value.get(`pose-${index + 1}`) ?? null)"
        :empty-label="t('outfit.pickPose')"
        testid="outfit-poses"
        @pick="fn2('pose')"
        @remove="value.removePose($event)"
      />
      <div class="op-row">
        <button
          type="button"
          class="sh-btn sh-btn-ghost sh-btn-sm"
          data-testid="outfit-pose-stage3d"
          @click="state4 = true"
        ><BoxIcon :size="14" :stroke-width="1.75" /> {{ t('stage3d.title') }}</button>
        <label v-if="computedValue2" class="op-switch-row" data-testid="outfit-depth-row">
          <span class="op-label">{{ t('outfit.useDepth') }}</span>
          <button
            type="button"
            role="switch"
            class="op-switch"
            :class="{ 'is-on': computedValue.useDepth }"
            :aria-checked="computedValue.useDepth"
            :aria-label="t('outfit.useDepth')"
            data-testid="outfit-depth"
            @click="value.patch({ useDepth: !computedValue.useDepth })"
          />
        </label>
      </div>
    </section>
    <section class="op-section" data-testid="outfit-section-scene">
      <h3 class="op-title">{{ t('outfit.scene') }}</h3>
      <div class="op-chips">
        <button
          v-for="dataScene in const_cu"
          :key="dataScene"
          type="button"
          class="op-chip"
          :class="{ 'is-active': !isActive &amp;&amp; computedValue.scene === dataScene }"
          :data-scene="dataScene"
          data-testid="outfit-scene"
          @click="isActive = false, value.patch({ scene: dataScene });"
        >{{ dataScene }}</button>
        <button
          type="button"
          class="op-chip"
          :class="{ 'is-active': isActive }"
          data-testid="outfit-scene-custom"
          @click="handleClick2"
        >{{ t('outfit.sceneCustom') }}</button>
      </div>
      <input
        v-if="isActive"
        class="sh-input"
        :value="computedValue.scene"
        maxlength="200"
        :placeholder="t('outfit.scenePlaceholder')"
        data-testid="outfit-scene-input"
        @input="value.patch({ scene: $event.target.value })"
      >
    </section>
    <section class="op-section">
      <h3 class="op-title">{{ t('outfit.extra') }}</h3>
      <textarea
        class="sh-input op-textarea"
        rows="3"
        maxlength="2000"
        :value="computedValue.extraPrompt"
        :placeholder="t('outfit.extraPlaceholder')"
        data-testid="outfit-extra"
        @input="value.patch({ extraPrompt: $event.target.value })"
      ></textarea>
    </section>
    <section class="op-section" data-testid="outfit-section-settings">
      <h3 class="op-title">{{ t('ecom.section.settings') }}</h3>
      <div class="op-setting">
        <span class="op-label">{{ t('ecom.settings.model') }}</span>
        <button
          ref_key="modelBtnRef"
          ref="modelBtnRef"
          type="button"
          class="op-model-btn"
          :class="{ 'is-open': isOpen }"
          aria-haspopup="menu"
          data-testid="outfit-model-btn"
          @click="handleClick3"
        >
          <img v-if="src" :src="src" alt="" class="op-model-icon">
          <span class="op-model-text">{{ activeModelLabel('image', t('ecom.settings.noModel'), 26) }}</span>
          <ChevronDownIcon :size="12" :stroke-width="1.9" />
        </button>
      </div>
      <div v-if="options.length > 1" class="op-setting">
        <span class="op-label">{{ t('quick.params.ratio') }}</span>
        <QuickParamSelect
          variant="field"
          placement="top"
          :model-value="value.ratio.value"
          :options="options"
          :aria-label="t('quick.params.ratio')"
          testid="outfit-ratio"
          @update:modelValue="value.patch({ size: String($event) })"
        />
      </div>
      <div v-if="options2.length > 1" class="op-setting">
        <span class="op-label">{{ t('quick.params.resolution') }}</span>
        <QuickParamSelect
          variant="field"
          placement="top"
          :model-value="value.tier.value.resolution"
          :options="options2"
          :aria-label="t('quick.params.resolution')"
          testid="outfit-resolution"
          @update:modelValue="value.patch({ resolution: String($event) })"
        />
      </div>
      <div v-if="options3.length > 1" class="op-setting">
        <span class="op-label">{{ t('quick.params.quality') }}</span>
        <QuickParamSelect
          variant="field"
          placement="top"
          :model-value="value.tier.value.quality"
          :options="options3"
          :aria-label="t('quick.params.quality')"
          testid="outfit-quality"
          @update:modelValue="value.patch({ quality: String($event) })"
        />
      </div>
      <p v-if="value.referenceLimit.value === 0" class="op-note" data-testid="outfit-no-refs">{{ t('outfit.noRefs') }}</p>
      <p v-else-if="value.usesSheet.value" class="op-note" data-testid="outfit-sheet-note">{{ t('outfit.sheetNote', { n: value.referenceLimit.value }) }}</p>
    </section>
    <ModelPickerPopover
      v-model:open="isOpen"
      service-type="image"
      :anchor-el="modelBtnRef"
      prefer-placement="auto"
    />
    <AssetPicker
      v-model:open="open"
      :kinds="[computedValue3]"
      :max="max4"
      :initial="initial"
      @confirm="handleConfirm"
    />
    <Value
      v-if="state4"
      :stage="stage"
      :aspect="value.ratio.value"
      resettable=""
      :export-handler="exportHandler"
      @change="stage = $event;"
      @close="state4 = false"
    />
  </form>
</template>

<style scoped>
.op {
  gap: 24px;
}

.op,
.op-section {
  display: flex;
  flex-direction: column;
}

.op-section {
  gap: 10px;
  min-width: 0;
}

.op-title {
  align-items: baseline;
  color: var(--text-0);
  display: flex;
  font: 600 var(--sh-font-body)/1.4 var(--font-body);
  gap: 8px;
  margin: 0;
}

.op-count {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  font-variant-numeric: tabular-nums;
  font-weight: 400;
}

.op-label {
  color: var(--text-2);
  font-size: var(--sh-font-xs);
  line-height: 1.4;
}

.op-note {
  flex: 1;
  line-height: 1.5;
  margin: 0;
}

.op-hint,
.op-note {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
}

.op-hint {
  font-weight: 400;
  margin-left: auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.op-textarea {
  height: auto;
  line-height: 1.6;
  min-height: 56px;
  padding: 8px 10px;
  resize: vertical;
}

.op-model {
  align-items: flex-start;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.op-model .op-textarea {
  width: 100%;
}

.op-model-foot {
  gap: 8px;
  width: 100%;
}

.op-model-foot,
.op-row {
  align-items: center;
  display: flex;
}

.op-row {
  gap: 12px;
  justify-content: space-between;
}

.op-switch-row {
  align-items: center;
  display: inline-flex;
  gap: 8px;
}

.op-switch {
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

.op-switch:after {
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

:global(:root[data-theme=dark] .op-switch:not(.is-on):after) {
  background: var(--text-2);
}

.op-switch.is-on {
  background: var(--action-primary);
}

.op-switch.is-on:after {
  background: var(--action-primary-text);
  transform: translate(14px);
}

.op-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.op-chip {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  color: var(--text-1);
  cursor: pointer;
  font: 400 var(--sh-font-xs)/1 var(--font-body);
  height: var(--sh-btn-h-sm);
  padding: 0 10px;
  transition: background var(--sh-dur-hover) var(--sh-ease),border-color var(--sh-dur-hover) var(--sh-ease);
}

.op-chip:hover {
  background: var(--bg-hover);
}

.op-chip.is-active {
  border-color: var(--border-focus);
  color: var(--text-0);
}

.op-setting {
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
  min-height: var(--sh-row-h);
}

.op-setting :deep(.qps-trigger--field) {
  border-radius: var(--sh-radius-sm);
  font-size: var(--sh-font-sub);
  font-weight: 400;
  height: var(--sh-row-h);
  max-width: none;
}

.op-model-btn {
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
  transition: border-color var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease);
}

.op-model-btn.is-open,
.op-model-btn:hover {
  background: var(--bg-hover);
  border-color: var(--border-strong);
}

.op-model-icon {
  border-radius: 4px;
  height: 16px;
  width: 16px;
}

.op-model-text {
  line-height: 1.5;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>

<style>
html.lite .op-chip,
html.lite .op-model-btn,
html.lite .op-switch,
html.lite .op-switch:after {
  transition: none !important;
}
</style>
