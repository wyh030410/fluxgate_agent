<script lang="ts">
import { computed, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_K0, fn_zd, useTheme, zoomLevel } from "@/shared/lib/theme.js";
import WbFrame from "@/shared/WbFrame.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSegmentedControl from "@/shared/WbSegmentedControl.vue";
import WbSelect from "@/shared/WbSelect.vue";
import { useSettingValue } from "@/shared/lib/usageApi.js";
import { fn_appearanceCodeFontFamily } from "@/shared/lib/codeThemes.js";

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
  'github-light': ['#ffffff', '#0969da'],
  'github-dark': ['#0d1117', '#58a6ff'],
  dracula: ['#282a36', '#bd93f9'],
  'one-dark': ['#282c34', '#61afef'],
  'solarized-light': ['#fdf6e3', '#268bd2'],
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
  value: 'github-light',
  label: 'GitHub Light'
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
  value: 'solarized-light',
  label: 'Solarized Light'
}, {
  value: 'solarized-dark',
  label: 'Solarized Dark'
}]);
const {
  themeMode,
  setThemeMode: setThemeMode2
} = useTheme();
const computedValue = computed(() => [{
  value: 'system',
  label: t('wbSettings.appearance.themeSystem')
}, {
  value: 'light',
  label: t('wbSettings.appearance.themeLight')
}, {
  value: 'dark',
  label: t('wbSettings.appearance.themeDark')
}]);
const map5 = new Map();
function fn2(arg, arg2) {
  if (arg2 && typeof arg2 == 'object' && 'focus' in arg2) {
    map5.set(arg, arg2);
  } else {
    map5.delete(arg);
  }
}
function fn3(arg) {
  setThemeMode2(arg);
}
function handleKeydown(arg) {
  const value2 = computedValue.value,
    index = value2.findIndex(item => item.value === themeMode.value),
    value3 = index >= 0 ? index : 0;
  let value4 = -1;
  if (arg.key === 'ArrowRight' || arg.key === 'ArrowDown') {
    value4 = (value3 + 1) % value2.length;
  } else if (arg.key === 'ArrowLeft' || arg.key === 'ArrowUp') {
    value4 = (value3 - 1 + value2.length) % value2.length;
  } else return;
  arg.preventDefault();
  const value5 = value2[value4];
  if (value5) {
    fn3(value5.value);
    map5.get(value5.value)?.focus();
  }
}
const {
  value: appearanceCodeTheme,
  setValue
} = useSettingValue('appearance.codeTheme');
function handleUpdateModelValue(arg) {
  setValue(String(arg));
}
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
      :title="t('wbSettings.appearance.themeSection')"
      :description="t('wbSettings.appearance.themeSectionDesc')"
      panel-padding="md"
    >
      <div class="wb-appearance-theme-wrap" data-testid="wb-appearance-theme-row">
        <div
          class="wb-theme-cards"
          role="radiogroup"
          :aria-label="t('wbSettings.appearance.themeLabel')"
          data-testid="wb-appearance-theme-picker"
          @keydown="handleKeydown"
        >
          <button
            v-for="item in computedValue"
            :key="item.value"
            :ref="arg => fn2(item.value, arg)"
            type="button"
            role="radio"
            class="wb-theme-card"
            :class="{ 'is-checked': themeMode === item.value }"
            :aria-checked="themeMode === item.value ? 'true' : 'false'"
            :tabindex="themeMode === item.value ? 0 : -1"
            :data-testid="`wb-appearance-theme-${item.value}`"
            @click="fn3(item.value)"
          >
            <span class="wb-theme-thumb" :class="`wb-theme-thumb--${item.value}`" aria-hidden="true">
              <span class="wb-theme-thumb__sidebar">
                <span class="wb-theme-thumb__dot" />
                <span class="wb-theme-thumb__line" />
                <span class="wb-theme-thumb__line is-short" />
              </span>
              <span class="wb-theme-thumb__main">
                <span class="wb-theme-thumb__bar" />
                <span class="wb-theme-thumb__card" />
              </span>
            </span>
            <span class="wb-theme-card__footer">
              <span class="wb-theme-card__radio" :class="{ 'is-checked': themeMode === item.value }">
                <span v-if="themeMode === item.value" class="wb-theme-card__radio-dot" />
              </span>
              <span class="wb-theme-card__label">{{ item.label }}</span>
            </span>
          </button>
        </div>
      </div>
    </WbFrame>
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
            :model-value="appearanceCodeTheme"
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
  font-size: 20px;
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

.wb-theme-cards {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(3,minmax(0,1fr));
}

.wb-theme-card {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  font-family: inherit;
  gap: 10px;
  outline: none;
  padding: 10px;
  text-align: left;
  transition: border-color var(--wb-dur-fast) var(--wb-ease-out),background-color var(--wb-dur-fast) var(--wb-ease-out),box-shadow var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-theme-card:hover {
  background: var(--wb-bg-hover);
  border-color: var(--wb-border-hover);
}

.wb-theme-card.is-checked {
  border-color: var(--wb-primary);
  box-shadow: inset 0 0 0 1px var(--wb-primary);
}

.wb-theme-card:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-theme-thumb {
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  display: grid;
  grid-template-columns: 30% 1fr;
  height: 68px;
  overflow: hidden;
  position: relative;
}

.wb-theme-thumb--light {
  --th-side: #f4f4f5;
  --th-main: #fff;
  --th-ink: #d4d4d8;
  --th-card: #f4f4f5;
  --th-dot: #18181b;
}

.wb-theme-thumb--dark {
  --th-side: #18181b;
  --th-main: #09090b;
  --th-ink: #3f3f46;
  --th-card: #18181b;
  --th-dot: #fafafa;
}

.wb-theme-thumb--system {
  --th-side: #f4f4f5;
  --th-main: linear-gradient(110deg,#fff 50%,#18181b 0);
  --th-ink: #a1a1aa;
  --th-card: linear-gradient(110deg,#f4f4f5 50%,#27272a 0);
  --th-dot: #52525b;
}

.wb-theme-thumb__sidebar {
  background: var(--th-side);
  border-right: 1px solid hsla(0,0%,50%,.16);
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 8px 6px;
}

.wb-theme-thumb__dot {
  background: var(--th-dot);
  border-radius: var(--wb-radius-pill);
  height: 7px;
  width: 7px;
}

.wb-theme-thumb__line {
  background: var(--th-ink);
  border-radius: 2px;
  height: 4px;
  width: 85%;
}

.wb-theme-thumb__line.is-short {
  width: 60%;
}

.wb-theme-thumb__main {
  background: var(--th-main);
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
}

.wb-theme-thumb__bar {
  background: var(--th-ink);
  border-radius: 2px;
  height: 5px;
  width: 48%;
}

.wb-theme-thumb__card {
  background: var(--th-card);
  border: 1px solid hsla(0,0%,50%,.16);
  border-radius: 4px;
  flex: 1;
}

.wb-theme-card__footer {
  align-items: center;
  display: flex;
  gap: 8px;
}

.wb-theme-card__radio {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-pill);
  display: inline-flex;
  flex-shrink: 0;
  height: 15px;
  justify-content: center;
  width: 15px;
}

.wb-theme-card__radio.is-checked {
  background: var(--wb-primary);
  border-color: var(--wb-primary);
}

.wb-theme-card__radio-dot {
  background: var(--wb-primary-fg);
  border-radius: var(--wb-radius-pill);
  height: 5px;
  width: 5px;
}

.wb-theme-card__label {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  font-weight: 500;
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

@media (max-width:639px) {
  .wb-theme-cards {
    grid-template-columns: minmax(0,1fr);
  }
}
</style>
