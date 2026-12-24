<script setup lang="ts">
import { ChevronDownIcon, Volume2Icon, VolumeXIcon } from "lucide-vue-next";
import { computed, isRef, unref } from "vue";
import ModelPickerPopover from "@/shared/ModelPickerPopover.vue";
import QuickParamSelect from "@/quick/param-select/QuickParamSelect.vue";
import { useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";

const {
  CAMERA_MOVEMENTS,
  COMPOSITION_OPTIONS,
  LIGHTING_OPTIONS,
  SHOT_TYPES,
  STYLE_OPTIONS,
  defaultVideoLabel,
  directorVideoOptions,
  editAudio,
  editMode,
  editParams,
  onParentChange,
  onSelectShotVideoOption,
  onShotModelBtnClick,
  otherShots,
  recordShotDefaults,
  saveParamsDebounced,
  saveShotField,
  selectedShot,
  shotCustomSelected,
  shotModelBtnRef,
  shotModelPopoverOpen,
  shotVideoButtonLabel,
  shotVideoVendorIcon,
  t,
  videoChoiceLabel,
  hasImageConfig,
  imageDefaultLabel,
  imageModelBtnRef,
  imageModelPopoverOpen,
  imageOptions,
  imageShotCaps,
  imageShotCustomSelected,
  imageShotModelIcon,
  imageShotModelLabel,
  imageShotQuality,
  imageShotResolution,
  onImageModelBtnClick,
  onSelectImageShotOption
} = useDirectorCtx();
const options = computed(() => imageShotCaps.value.aspect_ratios.map(label => ({
  value: label,
  label
})));
const modelValue = computed(() => {
  const aspect_ratios = imageShotCaps.value.aspect_ratios,
    ratio = selectedShot.value?.ratio;
  return ratio && aspect_ratios.includes(ratio) ? ratio : aspect_ratios[0] ?? '';
});
</script>

<template>
  <template v-if="selectedShot.media !== 'image'">
    <div class="dir-field dir-field-row">
      <label class="dir-field-label">{{ t('director.shot.mode') }}</label>
      <div class="dir-seg">
        <button
          class="dir-seg-btn"
          :class="{ active: editMode === 't2v' }"
          @click="editMode = 't2v', saveShotField('mode', 't2v'), recordShotDefaults({ mode: 't2v' });"
        >{{ t('director.shot.modeT2v') }}</button>
        <button
          class="dir-seg-btn"
          :class="{ active: editMode === 'i2v' }"
          @click="editMode = 'i2v', saveShotField('mode', 'i2v'), recordShotDefaults({ mode: 'i2v' });"
        >{{ t('director.shot.modeI2v') }}</button>
      </div>
    </div>
    <div v-if="editMode === 'i2v'" class="dir-field dir-field-row">
      <label class="dir-field-label">{{ t('director.shot.parentShot') }}</label>
      <QuickParamSelect
        variant="field"
        placement="bottom"
        :model-value="selectedShot.parent_shot_id ?? ''"
        :options="[{ value: '', label: t('director.shot.noParent') }, ...otherShots.map(otherShot => ({ value: otherShot.id, label: otherShot.code || `#${otherShot.id}` }))]"
        :aria-label="t('director.shot.parentShot')"
        testid="dir-select-parent"
        @update:modelValue="onParentChange({ target: { value: String($event) } })"
      />
    </div>
    <div class="dir-field dir-field-row">
      <label class="dir-field-label">{{ t('director.shot.configSelect') }}</label>
      <button
        ref_key="shotModelBtnRef"
        ref="shotModelBtnRef"
        type="button"
        class="dir-model-picker-btn"
        :class="{ 'is-open': shotModelPopoverOpen, 'is-empty': directorVideoOptions.length === 0 }"
        :title="videoChoiceLabel || t('director.shot.configDefault')"
        data-testid="director-shot-model-btn"
        @click="onShotModelBtnClick"
      >
        <img
          v-if="shotVideoVendorIcon"
          :src="shotVideoVendorIcon"
          alt=""
          width="15"
          height="15"
          class="dir-model-vendor-icon"
        >
        <span class="dir-model-picker-label">{{ shotVideoButtonLabel }}</span>
        <ChevronDownIcon :size="13" :stroke-width="1.75" class="dir-model-picker-caret" />
      </button>
      <ModelPickerPopover
        v-model:open="shotModelPopoverOpen"
        service-type="video"
        :anchor-el="shotModelBtnRef"
        controlled=""
        :custom-options="directorVideoOptions"
        :custom-selected="shotCustomSelected"
        :clear-label="defaultVideoLabel ? t('director.shot.configDefaultWith', { name: defaultVideoLabel }) : t('director.shot.configDefault')"
        @selected="onSelectShotVideoOption"
      />
    </div>
    <div class="dir-field dir-field-row">
      <label class="dir-field-label">{{ t('director.shot.duration') }}</label>
      <QuickParamSelect
        variant="field"
        placement="bottom"
        :model-value="selectedShot.duration"
        :options="[3, 4, 5, 6, 8, 10].map(value => ({ value, label: `${value}s` }))"
        :aria-label="t('director.shot.duration')"
        testid="dir-select-duration"
        @update:modelValue="$event => { const duration3 = Number($event); saveShotField('duration', duration3); recordShotDefaults({ duration: duration3 }); }"
      />
    </div>
    <div class="dir-field dir-field-row">
      <label class="dir-field-label">{{ t('director.shot.ratio') }}</label>
      <QuickParamSelect
        variant="field"
        placement="bottom"
        :model-value="selectedShot.ratio"
        :options="['16:9', '9:16', '1:1', '4:3'].map(label => ({ value: label, label }))"
        :aria-label="t('director.shot.ratio')"
        testid="dir-select-ratio"
        @update:modelValue="$event => { const ratio = String($event); saveShotField('ratio', ratio); recordShotDefaults({ ratio }); }"
      />
    </div>
    <div class="dir-field dir-field-row">
      <label class="dir-field-label">{{ t('director.shot.resolution') }}</label>
      <QuickParamSelect
        variant="field"
        placement="bottom"
        :model-value="selectedShot.resolution"
        :options="['480p', '720p', '1080p'].map(label => ({ value: label, label }))"
        :aria-label="t('director.shot.resolution')"
        testid="dir-select-resolution"
        @update:modelValue="$event => { const resolution = String($event); saveShotField('resolution', resolution); recordShotDefaults({ resolution }); }"
      />
    </div>
    <div class="dir-params-section">
      <div
        v-for="(item, index) in { shotType: SHOT_TYPES, movement: CAMERA_MOVEMENTS, lighting: LIGHTING_OPTIONS, style: STYLE_OPTIONS, composition: COMPOSITION_OPTIONS }"
        :key="index"
        class="dir-field dir-field-row"
      >
        <label class="dir-field-label">{{ t(`director.shot.params.${index}`) }}</label>
        <QuickParamSelect
          variant="field"
          placement="bottom"
          :model-value="editParams[index] || ''"
          :options="[{ value: '', label: t('director.shot.params.unspecified') }, ...item.slice(1).map(label => ({ value: label, label }))]"
          :aria-label="t(`director.shot.params.${index}`)"
          :testid="`dir-select-param-${index}`"
          @update:modelValue="$event => { const value = String($event); editParams[index] = value; saveParamsDebounced(); recordShotDefaults({ params: { [index]: value } }); }"
        />
      </div>
    </div>
    <div class="dir-field dir-field-row">
      <label class="dir-field-label">{{ t('director.shot.generateAudio') }}</label>
      <button
        class="dir-audio-btn"
        :class="{ active: editAudio }"
        @click="editAudio = !editAudio, saveShotField('generate_audio', editAudio ? 1 : 0), recordShotDefaults({ generate_audio: editAudio ? 1 : 0 });"
      ><Volume2Icon v-if="editAudio" :size="13" /><VolumeXIcon v-else :size="13" /> {{ editAudio ? t('director.shot.audioOn') : t('director.shot.audioOff') }}</button>
    </div>
  </template>
  <template v-else>
    <div class="dir-field dir-field-row">
      <label class="dir-field-label">{{ t('director.flow.image.model') }}</label>
      <button
        ref_key="imageModelBtnRef"
        ref="imageModelBtnRef"
        type="button"
        class="dir-model-picker-btn"
        :class="{ 'is-open': imageModelPopoverOpen, 'is-empty': !hasImageConfig }"
        :title="imageShotModelLabel"
        data-testid="director-image-model-btn"
        @click="onImageModelBtnClick"
      >
        <img
          v-if="imageShotModelIcon"
          :src="imageShotModelIcon"
          alt=""
          width="15"
          height="15"
          class="dir-model-vendor-icon"
        >
        <span class="dir-model-picker-label">{{ imageShotModelLabel }}</span>
        <ChevronDownIcon :size="13" :stroke-width="1.75" class="dir-model-picker-caret" />
      </button>
      <ModelPickerPopover
        v-model:open="imageModelPopoverOpen"
        service-type="image"
        :anchor-el="imageModelBtnRef"
        controlled=""
        :custom-options="imageOptions"
        :custom-selected="imageShotCustomSelected"
        :clear-label="imageDefaultLabel ? t('director.shot.configDefaultWith', { name: imageDefaultLabel }) : t('director.shot.configDefault')"
        @selected="onSelectImageShotOption"
      />
    </div>
    <div class="dir-field dir-field-row">
      <label class="dir-field-label">{{ t('director.shot.ratio') }}</label>
      <QuickParamSelect
        variant="field"
        placement="bottom"
        :model-value="modelValue"
        :options="options"
        :aria-label="t('director.shot.ratio')"
        testid="dir-select-image-ratio"
        @update:modelValue="saveShotField('ratio', String($event))"
      />
    </div>
    <div v-if="imageShotCaps.resolutions.length > 1" class="dir-field dir-field-row">
      <label class="dir-field-label">{{ t('director.shot.resolution') }}</label>
      <QuickParamSelect
        variant="field"
        placement="bottom"
        :model-value="imageShotResolution ?? ''"
        :options="imageShotCaps.resolutions.map(value => ({ value, label: value.toUpperCase() }))"
        :aria-label="t('director.shot.resolution')"
        testid="dir-select-image-resolution"
        @update:modelValue="saveShotField('image_resolution', String($event))"
      />
    </div>
    <div v-if="imageShotCaps.qualities.length > 1" class="dir-field dir-field-row">
      <label class="dir-field-label">{{ t('director.flow.image.quality') }}</label>
      <QuickParamSelect
        variant="field"
        placement="bottom"
        :model-value="imageShotQuality ?? ''"
        :options="imageShotCaps.qualities.map(value => ({ value, label: t(`director.flow.image.qualityLevel.${value}`, value) }))"
        :aria-label="t('director.flow.image.quality')"
        testid="dir-select-image-quality"
        @update:modelValue="saveShotField('image_quality', String($event))"
      />
    </div>
  </template>
</template>

<style scoped>
.dir-field {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}

.dir-field.dir-field-row {
  align-items: center;
  flex-direction: row;
  gap: var(--sp-3);
  justify-content: space-between;
}

.dir-field-label {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .04em;
  text-transform: uppercase;
}

.dir-seg-mini .dir-seg-btn {
  flex: none;
  padding: 3px 9px;
}

.dir-seg {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  display: flex;
  overflow: hidden;
}

.dir-seg-btn {
  background: none;
  border: none;
  color: var(--text-2);
  cursor: pointer;
  flex: 1;
  font-size: 11px;
  padding: 4px 8px;
  transition: background .12s,color .12s;
  white-space: nowrap;
}

.dir-seg-btn.active {
  background: var(--brand);
  color: #fff;
}

.dir-model-picker-btn {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  color: var(--text-1);
  cursor: pointer;
  display: inline-flex;
  font: 500 12px/1 var(--font-body);
  gap: 6px;
  height: 28px;
  max-width: 196px;
  min-width: 0;
  padding: 0 9px;
  transition: border-color .12s ease,background .12s ease;
}

.dir-model-picker-btn.is-open,
.dir-model-picker-btn:hover {
  background: var(--bg-hover);
  border-color: var(--border-strong);
  color: var(--text-0);
}

.dir-model-picker-btn.is-empty {
  color: var(--text-3);
}

.dir-model-vendor-icon {
  display: block;
  flex-shrink: 0;
  height: 15px;
  -o-object-fit: contain;
  object-fit: contain;
  width: 15px;
}

.dir-model-picker-label {
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dir-model-picker-caret {
  flex-shrink: 0;
  opacity: .7;
}

.dir-params-section {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}

.dir-audio-btn {
  align-items: center;
  background: none;
  border: 1px solid var(--border);
  border-radius: var(--radius-pill);
  color: var(--text-2);
  cursor: pointer;
  display: flex;
  font-size: 11px;
  font-weight: 500;
  gap: 5px;
  padding: 3px 10px;
  transition: background .12s,border-color .12s;
}

.dir-audio-btn.active {
  background: var(--brand-bg);
  border-color: var(--brand);
  color: var(--brand);
}

.dir-audio-btn:hover {
  background: var(--bg-hover);
}
</style>
