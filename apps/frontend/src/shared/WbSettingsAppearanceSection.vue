<script lang="ts">
import { computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_K0, fn_zd, zoomLevel } from "@/shared/lib/theme.js";
import WbFrame from "@/shared/WbFrame.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSegmentedControl from "@/shared/WbSegmentedControl.vue";
import WbSelect from "@/shared/WbSelect.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import { petEnabled, setPetEnabled } from "@/workbench/lib/composerPet.js";
import { useSettingValue } from "@/shared/lib/usageApi.js";
import { applyDiffColors, darkCodeTheme, fn_appearanceCodeFontFamily } from "@/shared/lib/codeThemes.js";

function fn_RP2() {
  fn_K0();
  function setZoom(arg) {
    zoomLevel.value = fn_zd(arg);
  }
  return {
    zoomLevel,
    setZoom
  };
}
</script>

<script setup lang="ts">
const {
  t
} = useI18n();
const value = {
  default: ['#f8fafc', '#18181b'],
  'github-dark': ['#0d1117', '#58a6ff'],
  dracula: ['#282a36', '#bd93f9'],
  'one-dark': ['#282c34', '#61afef'],
  'solarized-dark': ['#002b36', '#2aa198']
};
function fn(arg) {
  const [value2, value3] = value[arg] ?? ['#f8fafc', '#18181b'];
  return {
    background: `linear-gradient(135deg, ${value2} 50%, ${value3} 50%)`
  };
}
const options3 = computed(() => [{
  value: 'default',
  label: t('wbSettings.appearance.codeThemeDefault')
}, {
  value: 'github-dark',
  label: 'GitHub Dark'
}, {
  value: 'dracula',
  label: 'Dracula'
}, {
  value: 'one-dark',
  label: 'One Dark'
}, {
  value: 'solarized-dark',
  label: 'Solarized Dark'
}]);
const {
  value: appearanceCodeTheme,
  setValue
} = useSettingValue('appearance.codeTheme');
function handleUpdateModelValue(arg) {
  setValue(String(arg));
}
const {
  value: diffColors,
  setValue: setDiffColors
} = useSettingValue('appearance.diffColors');
const diffOptions = computed(() => ['default', 'blue-orange'].map(value2 => ({
  value: value2,
  label: t(`wbSettings.appearance.diffColors.${value2 === 'default' ? 'default' : 'blueOrange'}`),
  testId: `wb-appearance-diff-${value2}`
})));
watch(diffColors, value2 => {
  typeof document < 'u' && applyDiffColors(document.documentElement, {
    'appearance.diffColors': value2
  });
}, {
  immediate: true
});
const {
  value: appearanceCodeFontFamily,
  setValue: setValue2
} = useSettingValue('appearance.codeFontFamily');
function fn4(arg) {
  setValue2(arg.target.value.trim());
}
const {
  value: appearanceCodeFontSize,
  setValue: setValue3
} = useSettingValue('appearance.codeFontSize');
const list = [12, 13, 14, 15, 16, 18, 20];
const options4 = computed(() => list.map(value2 => ({
  value: value2,
  label: String(value2),
  testId: `wb-appearance-font-size-${value2}`
})));
const {
  zoomLevel: zoomLevel2,
  setZoom
} = fn_RP2();
const computedValue2 = computed(() => [{
  value: 0.75,
  label: t('wbSettings.appearance.zoom75')
}, {
  value: 0.9,
  label: t('wbSettings.appearance.zoom90')
}, {
  value: 1,
  label: t('wbSettings.appearance.zoom100')
}, {
  value: 1.1,
  label: t('wbSettings.appearance.zoom110')
}, {
  value: 1.25,
  label: t('wbSettings.appearance.zoom125')
}, {
  value: 1.5,
  label: t('wbSettings.appearance.zoom150')
}]);
const options5 = computed(() => computedValue2.value.map(value2 => ({
  value: value2.value,
  label: value2.label,
  testId: `wb-appearance-zoom-${value2.value}`
})));
watch([appearanceCodeFontFamily, appearanceCodeFontSize], ([appearanceCodeFontFamily2, appearanceCodeFontSize2]) => {
  if (!(typeof document > 'u')) {
    fn_appearanceCodeFontFamily(document.documentElement, {
      'appearance.codeFontFamily': appearanceCodeFontFamily2,
      'appearance.codeFontSize': appearanceCodeFontSize2,
      'appearance.codeTheme': appearanceCodeTheme.value
    });
  }
}, {
  immediate: true
});
watch(appearanceCodeTheme, appearanceCodeTheme2 => {
  if (!(typeof document > 'u')) {
    fn_appearanceCodeFontFamily(document.documentElement, {
      'appearance.codeFontFamily': appearanceCodeFontFamily.value,
      'appearance.codeFontSize': appearanceCodeFontSize.value,
      'appearance.codeTheme': appearanceCodeTheme2
    });
  }
}, {
  immediate: true
});
</script>

<template>
  <div class="wb-settings-pane" data-testid="settings-pane-wb-appearance">
    <div class="wb-settings-head">
      <h2 class="wb-settings-title">{{ t('wbSettings.appearance.title') }}</h2>
      <p class="wb-settings-desc">{{ t('wbSettings.appearance.desc') }}</p>
    </div>
    <WbFrame
      :title="t('wbSettings.appearance.codeSection')"
      :description="t('wbSettings.appearance.codeSectionDesc')"
      panel-padding="none"
    >
      <div class="wb-settings-row" data-testid="wb-appearance-code-theme-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.appearance.codeThemeLabel') }}</span>
          </div>
        </div>
        <div class="wb-settings-row-control">
          <WbSelect
            class="wb-settings-select"
            :model-value="darkCodeTheme(appearanceCodeTheme)"
            :options="options3"
            :aria-label="t('wbSettings.appearance.codeThemeLabel')"
            data-testid="wb-appearance-code-theme-select"
            @update:modelValue="handleUpdateModelValue"
          >
            <template #item="{ option }">
              <span class="wb-code-theme-opt">
                <span class="wb-code-theme-swatch" :style="fn(option.value)" aria-hidden="true" />
                <span>{{ option.label }}</span>
              </span>
            </template>
          </WbSelect>
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-appearance-diff-colors-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.appearance.diffColors.label') }}</span>
          </div>
          <p class="wb-settings-row-sub">{{ t('wbSettings.appearance.diffColors.desc') }}</p>
          <div class="wb-diff-sample" aria-hidden="true" data-testid="wb-appearance-diff-sample">
            <span class="is-add">+ {{ t('wbSettings.appearance.diffColors.added') }}</span>
            <span class="is-remove">− {{ t('wbSettings.appearance.diffColors.removed') }}</span>
          </div>
        </div>
        <div class="wb-settings-row-control">
          <WbSegmentedControl
            size="sm"
            :model-value="diffColors"
            :options="diffOptions"
            :aria-label="t('wbSettings.appearance.diffColors.label')"
            data-testid="wb-appearance-diff-colors-picker"
            @update:modelValue="setDiffColors(String($event))"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-appearance-font-family-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.appearance.codeFontLabel') }}</span>
          </div>
        </div>
        <div class="wb-settings-row-control">
          <WbInput
            class="wb-settings-input"
            :model-value="appearanceCodeFontFamily"
            :placeholder="t('wbSettings.appearance.codeFontPlaceholder')"
            maxlength="200"
            data-testid="wb-appearance-font-family-input"
            @change="fn4($event)"
          />
        </div>
      </div>
      <div class="wb-settings-row" data-testid="wb-appearance-font-size-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.appearance.codeFontSizeLabel') }}</span>
          </div>
        </div>
        <div class="wb-settings-row-control">
          <WbSegmentedControl
            size="sm"
            :model-value="appearanceCodeFontSize"
            :options="options4"
            :aria-label="t('wbSettings.appearance.codeFontSizeLabel')"
            data-testid="wb-appearance-font-size-picker"
            @update:modelValue="setValue3(Number($event))"
          />
        </div>
      </div>
    </WbFrame>
    <WbFrame :title="t('wbSettings.appearance.zoomSection')" panel-padding="none">
      <div class="wb-settings-row" data-testid="wb-appearance-zoom-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.appearance.zoomLabel') }}</span>
          </div>
        </div>
        <div class="wb-settings-row-control">
          <WbSegmentedControl
            size="sm"
            :model-value="zoomLevel2"
            :options="options5"
            :aria-label="t('wbSettings.appearance.zoomLabel')"
            data-testid="wb-appearance-zoom-picker"
            @update:modelValue="setZoom(Number($event))"
          />
        </div>
      </div>
    </WbFrame>
    <WbFrame :title="t('wbSettings.appearance.petSection')" panel-padding="none">
      <div class="wb-settings-row" data-testid="wb-appearance-pet-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.appearance.petLabel') }}</span>
          </div>
        </div>
        <div class="wb-settings-row-control">
          <WbSwitch
            :model-value="petEnabled"
            :aria-label="t('wbSettings.appearance.petLabel')"
            data-testid="wb-appearance-pet-switch"
            @update:modelValue="setPetEnabled"
          />
        </div>
      </div>
    </WbFrame>
  </div>
</template>

<style scoped>
.wb-settings-pane {
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-family: var(--font-body,system-ui,sans-serif);
  gap: 20px;
  min-width: 0;
}

.wb-settings-head {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-bottom: 2px;
}

.wb-settings-title {
  color: var(--wb-fg-0);
  font-family: var(--font-serif,"Noto Serif SC",Georgia,serif);
  font-size: 21px;
  font-weight: 600;
  line-height: 1.3;
  margin: 0;
}

.wb-settings-desc {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  margin: 0;
}

.wb-settings-row {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  min-width: 0;
  padding: 13px 18px;
}

.wb-cloud-wrap+.wb-cloud-wrap,
.wb-cloud-wrap+.wb-settings-row,
.wb-settings-row+.wb-cloud-wrap,
.wb-settings-row+.wb-settings-row {
  border-top: 1px solid var(--wb-border);
}

.wb-settings-row.is-sub {
  background: color-mix(in srgb,var(--wb-bg-subtle) 50%,var(--wb-bg-surface));
  padding-left: 36px;
}

.wb-settings-row.is-col {
  align-items: stretch;
  flex-direction: column;
  gap: 10px;
}

.wb-settings-row-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.wb-settings-row-line {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-settings-row-name {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  font-weight: 500;
  line-height: 1.35;
}

.wb-settings-row-name.is-disabled {
  opacity: var(--wb-disabled-opacity);
}

.wb-settings-row-sub {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.45;
  margin: 0;
}

.wb-settings-row-control {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}

.wb-settings-select {
  max-width: 100%;
  width: 200px;
}

.wb-settings-input {
  max-width: 100%;
  width: 220px;
}

@media (max-width:639px) {
  .wb-settings-row {
    align-items: flex-start;
    flex-wrap: wrap;
  }
  .wb-settings-row.is-sub {
    padding-left: 24px;
  }
  .wb-settings-input,
  .wb-settings-select {
    width: 100%;
  }
}

.wb-diff-sample {
  display: flex;
  font: var(--wb-text-xs,12px)/1.6 var(--font-mono);
  gap: 8px;
  margin-top: 6px;
}

.wb-diff-sample span {
  border-radius: var(--wb-radius-xs,4px);
  padding: 0 8px;
}

.wb-diff-sample .is-add {
  background: var(--wb-diff-add);
  color: var(--wb-diff-add-fg);
}

.wb-diff-sample .is-remove {
  background: var(--wb-diff-remove);
  color: var(--wb-diff-remove-fg);
}

.wb-code-theme-opt {
  align-items: center;
  display: inline-flex;
  gap: 8px;
}

.wb-code-theme-swatch {
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-pill);
  flex-shrink: 0;
  height: 12px;
  width: 12px;
}
</style>
