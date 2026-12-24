<script lang="ts">
import { ArrowLeftIcon, BellIcon, BotIcon, ChartColumnIcon, ChevronDownIcon, CodeIcon, CpuIcon, CreditCardIcon, GaugeIcon, HardDriveIcon, HeartPulseIcon, InfoIcon, LayoutGridIcon, ListChecksIcon, MonitorIcon, PaletteIcon, PuzzleIcon, SearchIcon, Settings2Icon, ShieldCheckIcon, SlidersHorizontalIcon, StarsIcon, UserIcon, XIcon } from "lucide-vue-next";
import { computed, isRef, nextTick, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { const_Wd } from "@/shared/lib/theme.js";
import { const_c1, const_tm } from "@/shared/lib/uiMode.js";
import { const_d1, const_i7, useSettingsDialog } from "@/shared/lib/settingsDialogState.js";
import { DialogDescription, DialogTitle } from "@/vendor/reka-ui.js";
import WbAnchoredToast from "@/shared/WbAnchoredToast.vue";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbDialog from "@/shared/WbDialog.vue";
import SettingsGeneralSection from "@/shared/SettingsGeneralSection.vue";
import SettingsModelsSection from "@/shared/SettingsModelsSection.vue";
import SettingsPerformanceSection from "@/shared/SettingsPerformanceSection.vue";
import SettingsStylesSection from "@/shared/SettingsStylesSection.vue";
import SettingsStorageSection from "@/shared/SettingsStorageSection.vue";
import SettingsAgentsSection from "@/shared/SettingsAgentsSection.vue";
import SettingsUsageSection from "@/shared/SettingsUsageSection.vue";
import SettingsAccountSection from "@/shared/SettingsAccountSection.vue";
import SettingsAboutSection from "@/shared/SettingsAboutSection.vue";
import WbInput from "@/shared/WbInput.vue";
import WbInputGroup from "@/shared/WbInputGroup.vue";
import WbScrollArea from "@/shared/WbScrollArea.vue";
import WbSelect from "@/shared/WbSelect.vue";
import WorkbenchSettingsSection from "@/shared/WorkbenchSettingsSection.vue";
import WbSectionHost from "@/shared/WbSectionHost.vue";

const set17 = new Set(const_tm);
function fn__r(arg) {
  return typeof arg == 'string' && set17.has(arg);
}
function fn_a7(arg) {
  const lowerCase = String(arg || '').trim().toLowerCase();
  return lowerCase ? const_c1.filter(item => item.labelZh.toLowerCase().includes(lowerCase) || item.labelEn.toLowerCase().includes(lowerCase) ? true : item.keywords.some(keyword => keyword.toLowerCase().includes(lowerCase))).map(item => item.id) : [...const_tm];
}
function fn_op3(arg) {
  const lowerCase = String(arg || '').trim().toLowerCase();
  return lowerCase ? const_i7.filter(item => item.labelZh.toLowerCase().includes(lowerCase) || item.labelEn.toLowerCase().includes(lowerCase) ? true : item.keywords.some(keyword => keyword.toLowerCase().includes(lowerCase))).map(item => item.id) : [...const_d1];
}
</script>

<script setup lang="ts">
const {
  t,
  locale
} = useI18n();
const {
  isOpen,
  activeSection,
  searchQuery: searchQuery2,
  setSettingsSection: setSettingsSection2,
  closeSettings: closeSettings2
} = useSettingsDialog();
const dialogEl = ref(null);
const searchInputEl = ref(null);
const wbSearchInputComp = ref(null);
const wbScrollAreaRef = ref(null);
const mainScrollEl = ref(null);
const state4 = ref(false);
const state5 = ref(false);
const state6 = ref(false);
const state7 = ref('wb-code');
const innerWidth = ref(typeof window < 'u' ? window.innerWidth : 1280);
const computedValue = computed(() => innerWidth.value < 900);
const computedValue2 = computed(() => state5.value && searchQuery2.value.length > 0);
let value = null;
let value2 = null;
const computedValue3 = computed(() => [{
  id: 'general',
  group: 'preferences',
  label: t('settings.tabs.general'),
  icon: SlidersHorizontalIcon
}, {
  id: 'models',
  group: 'preferences',
  label: t('settings.tabs.models'),
  icon: CpuIcon
}, {
  id: 'performance',
  group: 'preferences',
  label: t('settings.tabs.performance'),
  icon: GaugeIcon
}, {
  id: 'styles',
  group: 'preferences',
  label: t('settings.tabs.stylesShort'),
  icon: PaletteIcon
}, {
  id: 'storage',
  group: 'preferences',
  label: t('settings.tabs.storageShort'),
  icon: HardDriveIcon
}, {
  id: 'agents',
  group: 'preferences',
  label: t('settings.tabs.agentsShort'),
  icon: BotIcon
}, {
  id: 'usage',
  group: 'account',
  label: t('shell.settingsDialog.tabUsage'),
  icon: ChartColumnIcon
}, {
  id: 'account',
  group: 'account',
  label: t('shell.settingsDialog.tabAccount'),
  icon: UserIcon
}, {
  id: 'workbench',
  group: 'account',
  label: t('workbenchShell.settings.nav'),
  icon: CodeIcon
}, {
  id: 'about',
  group: 'about',
  label: t('settings.tabs.aboutShort'),
  icon: InfoIcon
}]);
const computedValue4 = computed(() => new Set(fn_op3(searchQuery2.value)));
const value3 = {
  'wb-account': UserIcon,
  'wb-billing': CreditCardIcon,
  'wb-usage': ChartColumnIcon,
  'wb-appearance': PaletteIcon,
  'wb-assistant': StarsIcon,
  'wb-features': LayoutGridIcon,
  'wb-notifications': BellIcon,
  'wb-privacy': ShieldCheckIcon,
  'wb-wellbeing': HeartPulseIcon,
  'wb-plugins': PuzzleIcon,
  'wb-code': CodeIcon,
  'wb-desktop': MonitorIcon
};
const computedValue5 = computed(() => fn__r(activeSection.value) || activeSection.value === 'workbench' || const_Wd.value === 'code' && activeSection.value === 'about');
function fn(arg) {
  const value6 = fn_a7(arg),
    value7 = fn_op3(arg);
  return value7.includes('workbench') && value6.push('workbench'), value7.includes('about') && value6.push('about'), value6;
}
const computedValue6 = computed(() => {
  const set25 = new Set(fn(searchQuery2.value)),
    value6 = locale.value.startsWith('zh'),
    value7 = ['account', 'preferences', 'code', 'desktop'].map(item => {
      const items = const_c1.filter(item2 => item2.group === item && set25.has(item2.id)).map(item2 => ({
        id: item2.id,
        group: 'account',
        label: value6 ? item2.labelZh : item2.labelEn,
        icon: value3[item2.id]
      }));
      return item === 'code' && set25.has('workbench') && items.push({
        id: 'workbench',
        group: 'account',
        label: t('wbSettings.nav.defaults'),
        icon: ListChecksIcon
      }), item === 'desktop' && set25.has('about') && items.push({
        id: 'about',
        group: 'about',
        label: t('settings.tabs.aboutShort'),
        icon: InfoIcon
      }), {
        key: item,
        label: t(`wbSettings.navGroup.${item}`),
        items
      };
    });
  return searchQuery2.value.trim() || value7.push({
    key: 'more',
    label: '',
    items: [{
      id: 'general',
      group: 'preferences',
      label: t('wbSettings.nav.more'),
      icon: Settings2Icon
    }]
  }), value7.filter(item => item.items.length > 0);
});
const groups = computed(() => computedValue6.value.map(item => ({
  label: item.label || undefined,
  options: item.items.map(item2 => ({
    value: item2.id,
    label: item2.label,
    testId: `settings-mobile-opt-${item2.id}`
  }))
})));
const computedValue7 = computed(() => computedValue5.value ? computedValue6.value : [{
  key: 'preferences',
  label: t('shell.settingsDialog.groupPreferences')
}, {
  key: 'account',
  label: t('shell.settingsDialog.groupAccount')
}, {
  key: 'about',
  label: t('shell.settingsDialog.groupAbout')
}].map(item => ({
  key: item.key,
  label: item.label,
  items: computedValue3.value.filter(item2 => item2.group === item.key && computedValue4.value.has(item2.id))
})).filter(item => item.items.length > 0));
function fn2() {
  if (computedValue5.value) {
    const viewportRef = wbScrollAreaRef.value?.viewportRef;
    return viewportRef && typeof viewportRef == 'object' && 'value' in viewportRef ? viewportRef.value ?? null : viewportRef ?? null;
  }
  return mainScrollEl.value;
}
function fn3() {
  const value6 = fn2();
  if (value6) {
    value6.scrollTop = 0;
  }
}
function handleNavigate(arg) {
  if (computedValue5.value && (fn__r(activeSection.value) || activeSection.value === 'workbench')) {
    state7.value = activeSection.value;
  }
  if (computedValue5.value && !fn__r(arg) && arg !== 'workbench') {
    state6.value = true;
  }
  if (arg === 'workbench' && !computedValue5.value) {
    state6.value = false;
    arg = 'wb-code';
  }
  setSettingsSection2(arg);
  fn3();
}
function handleClick() {
  state6.value = false;
  setSettingsSection2(state7.value);
  fn3();
}
function handleUpdateOpen(arg) {
  if (!arg && computedValue5.value) {
    closeSettings2();
  }
}
function handleChange(arg) {
  const target = arg.target?.value;
  if (target) {
    handleNavigate(target);
  }
}
function handleContentReady() {
  nextTick(() => {
    fn4();
    if (value2) {
      clearTimeout(value2);
    }
    if (searchQuery2.value.trim()) {
      value2 = setTimeout(() => {
        fn4();
      }, 60);
    }
  });
}
watch(searchQuery2, () => {
  const value6 = computedValue5.value ? fn(searchQuery2.value) : fn_op3(searchQuery2.value);
  if (value6.length > 0 && !value6.includes(activeSection.value)) {
    setSettingsSection2(value6[0]);
  }
  handleContentReady();
});
watch(activeSection, value6 => {
  if (fn__r(value6) || value6 === 'workbench') {
    state7.value = value6;
    state6.value = false;
  }
  fn3();
  handleContentReady();
});
const value4 = ['.config-row', '[data-slot="field"]', '.wb-settings-row', '.wb-ext-row', '.wb-mcp-row', '.wb-skill-row', '.wb-setting-row', '.wb-rule-row', '.wb-rules__row', '.wb-browser-settings__row', '.cu-row', '.policy-diagnostics__key-row', '.policy-diagnostics__source', '.skills-agent-item'].join(', ');
const value5 = ['.svc-group', '[data-slot="frame"]', '.wb-provider-card', '.usage-balance-card', '.usage-card', '.acc-profile-card', '.wb-account-usage'].join(', ');
function fn4() {
  const value6 = fn2();
  if (!value6) return;
  if (value) {
    clearTimeout(value);
    value = null;
  }
  value6.querySelectorAll('.is-search-hit, .is-search-flash').forEach(item => {
    item.classList.remove('is-search-hit');
    item.classList.remove('is-search-flash');
  });
  const lowerCase = searchQuery2.value.trim().toLowerCase();
  if (!lowerCase) return;
  const value7 = Array.from(value6.querySelectorAll(value4));
  let value8 = null;
  const list = [];
  for (const item of value7) {
    if ((item.textContent || '').toLowerCase().includes(lowerCase)) {
      item.classList.add('is-search-hit', 'is-search-flash');
      list.push(item);
      if (!value8) {
        value8 = item;
      }
    }
  }
  if (!value8) {
    const value9 = Array.from(value6.querySelectorAll(value5));
    for (const item of value9) if ((item.textContent || '').toLowerCase().includes(lowerCase)) {
      item.classList.add('is-search-hit', 'is-search-flash');
      list.push(item);
      value8 = item;
      break;
    }
  }
  if (value8) {
    value8.scrollIntoView({
      block: 'nearest'
    });
  }
  if (list.length > 0 && computedValue5.value) {
    value = setTimeout(() => {
      for (const item of list) {
        item.classList.remove('is-search-flash');
      }
      value = null;
    }, 1600);
  }
}
function fn5(arg) {
  if (searchQuery2.value) {
    arg.stopPropagation();
    arg.preventDefault();
    searchQuery2.value = '';
  }
}
function fn6() {
  if (state4.value) {
    state4.value = false;
    closeSettings2();
  }
}
function fn7() {
  return typeof document > 'u' ? false : !!document.querySelector('.overlay, .mp-panel, .app-menu-panel, .app-menu, .sh-overlay, dialog[open], [data-wb-overlay="true"]');
}
function fn8(arg) {
  const value6 = ['a[href]', 'button:not([disabled])', 'input:not([disabled]):not(.sr-only)', 'select:not([disabled])', 'textarea:not([disabled])', '[tabindex]:not([tabindex="-1"])'].join(',');
  return Array.from(arg.querySelectorAll(value6)).filter(item => item.offsetParent !== null);
}
function fn9(arg) {
  if (!(!isOpen.value || computedValue5.value)) {
    if (arg.key === 'Escape') {
      if (fn7()) return;
      arg.preventDefault();
      arg.stopPropagation();
      closeSettings2();
      return;
    }
    if (arg.key === 'Tab' && dialogEl.value && !fn7()) {
      const value6 = fn8(dialogEl.value);
      if (value6.length === 0) return;
      const value7 = value6[0],
        value8 = value6[value6.length - 1],
        activeElement = document.activeElement;
      if (arg.shiftKey) {
        if (!activeElement || !dialogEl.value.contains(activeElement) || activeElement === value7) {
          arg.preventDefault();
          value8.focus();
        }
      } else {
        if (!activeElement || !dialogEl.value.contains(activeElement) || activeElement === value8) {
          arg.preventDefault();
          value7.focus();
        }
      }
    }
  }
}
watch(isOpen, async arg => {
  if (fn10(), !arg) {
    state6.value = false;
    state5.value = false;
    if (value) {
      clearTimeout(value);
      value = null;
    }
    if (value2) {
      clearTimeout(value2);
      value2 = null;
    }
    return;
  }
  await nextTick();
  if (computedValue5.value) {
    if (!computedValue.value) {
      wbSearchInputComp.value?.focus?.();
    }
  } else {
    if (!computedValue.value && searchInputEl.value) {
      searchInputEl.value.focus({
        preventScroll: true
      });
    } else {
      dialogEl.value?.focus({
        preventScroll: true
      });
    }
  }
});
function fn10() {
  if (typeof window < 'u') {
    innerWidth.value = window.innerWidth;
  }
}
onMounted(() => {
  fn10();
  window.addEventListener('resize', fn10, {
    passive: true
  });
  window.addEventListener('keydown', fn9, true);
});
onBeforeUnmount(() => {
  if (value) {
    clearTimeout(value);
  }
  if (value2) {
    clearTimeout(value2);
  }
  window.removeEventListener('resize', fn10);
  window.removeEventListener('keydown', fn9, true);
});
</script>

<template>
  <WbDialog
    v-if="computedValue5"
    :open="isOpen &amp;&amp; computedValue5"
    size="xl"
    content-class="wb-sd-popup"
    :scroll-fade="false"
    :show-close-button="false"
    :close-on-escape="!computedValue2"
    data-testid="settings-dialog"
    @update:open="handleUpdateOpen"
  >
    <template #header>
      <div class="wb-sd-header">
        <DialogTitle class="wb-sd-header-title" data-testid="settings-dialog-title">{{ t('shell.settingsDialog.title') }}</DialogTitle>
        <DialogDescription class="wb-sd-sr-only">{{ t('wbSettings.dialogDesc') }}</DialogDescription>
        <WbTooltip :text="t('shell.settingsDialog.close')" :shortcut="['Esc']">
          <WbButton
            variant="ghost"
            size="icon-sm"
            :aria-label="t('shell.settingsDialog.close')"
            data-testid="settings-dialog-close"
            @click="closeSettings2()"
          >
            <XIcon :size="16" :stroke-width="1.75" />
          </WbButton>
        </WbTooltip>
      </div>
    </template>
    <div v-if="computedValue" class="wb-sd-mobile-bar" data-testid="settings-mobile-bar">
      <div class="wb-sd-mobile-select">
        <WbSelect
          :model-value="activeSection"
          :groups="groups"
          size="md"
          :aria-label="t('shell.settingsDialog.title')"
          data-testid="settings-mobile-select"
          @update:modelValue="handleNavigate($event)"
        />
      </div>
      <div class="wb-sd-mobile-search">
        <WbInputGroup
          size="md"
          clearable=""
          :clear-label="t('shell.sidebar.clearSearch')"
          @clear="searchQuery2 = ''"
        >
          <WbInput
            v-model="searchQuery2"
            type="text"
            :placeholder="t('shell.settingsDialog.searchPlaceholder')"
            data-testid="settings-search-input-mobile"
            @focus="state5 = true"
            @blur="state5 = false"
            @keydown.esc="fn5"
          />
          <template #prefix>
            <SearchIcon :size="14" :stroke-width="1.75" />
          </template>
        </WbInputGroup>
      </div>
    </div>
    <div class="wb-sd-body">
      <aside v-if="!computedValue" class="wb-sd-nav" data-testid="settings-nav">
        <div class="wb-sd-search-wrap">
          <WbInputGroup
            size="md"
            clearable=""
            :clear-label="t('shell.sidebar.clearSearch')"
            @clear="searchQuery2 = ''"
          >
            <WbInput
              ref_key="wbSearchInputComp"
              ref="wbSearchInputComp"
              v-model="searchQuery2"
              type="text"
              :placeholder="t('shell.settingsDialog.searchPlaceholder')"
              data-testid="settings-search-input"
              @focus="state5 = true"
              @blur="state5 = false"
              @keydown.esc="fn5"
            />
            <template #prefix>
              <SearchIcon :size="14" :stroke-width="1.75" />
            </template>
          </WbInputGroup>
        </div>
        <template v-if="computedValue7.length > 0">
          <div
            v-for="item in computedValue7"
            :key="item.key"
            class="wb-sd-nav-group"
            :class="{ 'is-more': item.key === 'more' }"
            :data-testid="`settings-group-${item.key}`"
          >
            <div v-if="item.label" class="wb-sd-nav-group-label">{{ item.label }}</div>
            <button
              v-for="item2 in item.items"
              :key="item2.id"
              type="button"
              class="wb-sd-nav-item"
              :class="{ 'is-active': activeSection === item2.id }"
              :data-testid="`settings-tab-${item2.id}`"
              @click="handleNavigate(item2.id)"
            >
              <component
                :is="item2.icon"
                :size="16"
                :stroke-width="1.75"
                class="wb-sd-nav-icon"
                aria-hidden="true"
              />
              <span class="wb-sd-nav-label">{{ item2.label }}</span>
            </button>
          </div>
        </template>
        <div v-else class="wb-sd-nav-empty" data-testid="settings-search-empty">{{ t('shell.settingsDialog.searchNoMatch') }}</div>
      </aside>
      <WbScrollArea
        ref_key="wbScrollAreaRef"
        ref="wbScrollAreaRef"
        class="wb-sd-main"
        orientation="vertical"
        :scroll-fade="true"
        overscroll-contain=""
        data-testid="settings-main"
      >
        <div class="wb-sd-main-inner">
          <WbSectionHost
            v-if="fn__r(activeSection)"
            :section="activeSection"
            @navigate="handleNavigate"
            @content-ready="handleContentReady"
          />
          <div v-else-if="activeSection === 'about'" key="about" class="wb-sd-section-fade wb-sd-workbench-wrap">
            <SettingsAboutSection />
          </div>
          <div
            v-else-if="activeSection === 'workbench'"
            key="workbench"
            class="wb-sd-section-fade wb-sd-workbench-wrap"
          >
            <WorkbenchSettingsSection embedded="" />
          </div>
        </div>
      </WbScrollArea>
    </div>
    <WbAnchoredToast />
  </WbDialog>
  <Teleport to="body">
    <Transition name="sd-modal">
      <div
        v-if="isOpen &amp;&amp; !computedValue5"
        class="sd-backdrop sh-no-lite-anim"
        data-testid="settings-dialog-backdrop"
        @mousedown.self="state4 = true"
        @click.self="fn6"
      >
        <div
          ref_key="dialogEl"
          ref="dialogEl"
          class="sd-dialog sh-no-lite-anim"
          role="dialog"
          aria-modal="true"
          :aria-label="t('shell.settingsDialog.title')"
          tabindex="-1"
          data-testid="settings-dialog"
          @mousedown="state4 = false"
        >
          <header class="sd-header">
            <h1 class="sd-header-title serif" data-testid="settings-dialog-title">{{ t('shell.settingsDialog.title') }}</h1>
            <button
              type="button"
              class="sh-icon-btn sd-close-btn"
              :title="`${t('shell.settingsDialog.close')} (Esc)`"
              :aria-label="t('shell.settingsDialog.close')"
              data-testid="settings-dialog-close"
              @click="closeSettings2()"
            >
              <XIcon :size="18" :stroke-width="1.75" />
            </button>
          </header>
          <div v-if="computedValue" class="sd-mobile-bar" data-testid="settings-mobile-bar">
            <button
              v-if="state6"
              type="button"
              class="sd-back-wb-btn is-compact"
              data-testid="settings-back-to-wb"
              @click="handleClick"
            >
              <ArrowLeftIcon :size="14" :stroke-width="1.75" />
              <span>{{ t('wbSettings.nav.backToWb') }}</span>
            </button>
            <div class="sd-mobile-select-wrap">
              <select
                class="sd-mobile-select"
                :value="activeSection"
                data-testid="settings-mobile-select"
                @change="handleChange"
              >
                <optgroup v-for="item in computedValue7" :key="item.key" :label="item.label">
                  <option v-for="item2 in item.items" :key="item2.id" :value="item2.id">{{ item2.label }}</option>
                </optgroup>
              </select>
              <ChevronDownIcon :size="14" class="sd-mobile-select-chevron" />
            </div>
            <div class="sd-search-box is-compact">
              <SearchIcon :size="14" :stroke-width="1.75" class="sd-search-icon" />
              <input
                v-model="searchQuery2"
                type="text"
                class="sd-search-input"
                :placeholder="t('shell.settingsDialog.searchPlaceholder')"
                data-testid="settings-search-input-mobile"
              >
              <button v-if="searchQuery2" type="button" class="sd-search-clear" @click="searchQuery2 = ''">
                <XIcon :size="12" />
              </button>
            </div>
          </div>
          <div class="sd-body">
            <aside v-if="!computedValue" class="sd-nav sh-scroll" data-testid="settings-nav">
              <button
                v-if="state6"
                type="button"
                class="sd-back-wb-btn"
                data-testid="settings-back-to-wb"
                @click="handleClick"
              >
                <ArrowLeftIcon :size="15" :stroke-width="1.75" />
                <span>{{ t('wbSettings.nav.backToWb') }}</span>
              </button>
              <div class="sd-search-wrap">
                <div class="sd-search-box">
                  <SearchIcon :size="14" :stroke-width="1.75" class="sd-search-icon" />
                  <input
                    ref_key="searchInputEl"
                    ref="searchInputEl"
                    v-model="searchQuery2"
                    type="text"
                    class="sd-search-input"
                    :placeholder="t('shell.settingsDialog.searchPlaceholder')"
                    data-testid="settings-search-input"
                    @keydown.esc="fn5"
                  >
                  <button
                    v-if="searchQuery2"
                    type="button"
                    class="sd-search-clear"
                    data-testid="settings-search-clear"
                    @click="searchQuery2 = ''"
                  >
                    <XIcon :size="12" />
                  </button>
                </div>
              </div>
              <template v-if="computedValue7.length > 0">
                <div
                  v-for="item in computedValue7"
                  :key="item.key"
                  class="sd-nav-group"
                  :data-testid="`settings-group-${item.key}`"
                >
                  <div v-if="item.label" class="sd-nav-group-label">{{ item.label }}</div>
                  <button
                    v-for="item2 in item.items"
                    :key="item2.id"
                    type="button"
                    class="sd-nav-item"
                    :class="{ 'is-active': activeSection === item2.id }"
                    :data-testid="`settings-tab-${item2.id}`"
                    @click="handleNavigate(item2.id)"
                  >
                    <component :is="item2.icon" :size="16" :stroke-width="1.75" class="sd-nav-icon" />
                    <span class="sd-nav-label">{{ item2.label }}</span>
                  </button>
                </div>
              </template>
              <div v-else class="sd-nav-empty" data-testid="settings-search-empty">{{ t('shell.settingsDialog.searchNoMatch') }}</div>
            </aside>
            <main
              ref_key="mainScrollEl"
              ref="mainScrollEl"
              class="sd-main"
              :class="{ 'sh-scroll': activeSection !== 'agents', 'is-full-bleed': activeSection === 'agents' }"
              data-testid="settings-main"
            >
              <SettingsGeneralSection v-if="activeSection === 'general'" />
              <SettingsModelsSection v-else-if="activeSection === 'models'" />
              <SettingsPerformanceSection v-else-if="activeSection === 'performance'" />
              <SettingsStylesSection v-else-if="activeSection === 'styles'" />
              <SettingsStorageSection v-else-if="activeSection === 'storage'" />
              <SettingsAgentsSection v-else-if="activeSection === 'agents'" />
              <SettingsUsageSection v-else-if="activeSection === 'usage'" />
              <SettingsAccountSection v-else-if="activeSection === 'account'" />
              <SettingsAboutSection v-else-if="activeSection === 'about'" />
            </main>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style>
.wb-dialog-viewport:has(.wb-sd-popup) {
  grid-template-rows: 1fr auto 1fr;
}

.wb-dialog-popup.wb-sd-popup {
  background: var(--wb-bg-canvas);
  height: min(800px,88vh);
  max-height: min(800px,88vh);
  max-width: min(1120px,92vw);
  overflow: hidden;
  width: min(1120px,92vw);
}

.wb-dialog-popup.wb-sd-popup>.wb-dialog-header {
  padding: 0;
}

.wb-dialog-popup.wb-sd-popup>.wb-dialog-panel {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.wb-dialog-popup.wb-sd-popup>.wb-dialog-panel>.wb-dialog-panel-inner {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  padding: 0;
}

.wb-sd-sr-only {
  height: 1px;
  margin: -1px;
  overflow: hidden;
  padding: 0;
  position: absolute;
  width: 1px;
  clip: rect(0,0,0,0);
  border: 0;
  white-space: nowrap;
}

.wb-sd-header {
  align-items: center;
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  flex-shrink: 0;
  height: 52px;
  justify-content: space-between;
  min-height: 52px;
  padding: 0 14px 0 22px;
}

.wb-sd-header-title {
  color: var(--wb-fg-0);
  font-family: var(--font-serif,"Noto Serif SC",Georgia,serif);
  font-size: 17px;
  font-weight: 600;
  line-height: 1.25;
  margin: 0;
}

.wb-sd-body {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.wb-sd-nav {
  background: var(--wb-bg-sidebar);
  border-right: 1px solid var(--wb-border);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 10px;
  min-width: 232px;
  overflow-y: auto;
  padding: 12px 10px 18px;
  width: 232px;
}

.wb-sd-search-wrap {
  padding: 0 2px 2px;
}

.wb-sd-nav-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.wb-sd-nav-group.is-more {
  border-top: 1px solid var(--wb-border);
  margin-top: 6px;
  padding-top: 8px;
}

.wb-sd-nav-group-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-weight: 500;
  line-height: 1.3;
  padding: 4px 10px 3px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-sd-nav-item {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-md);
  box-sizing: border-box;
  color: var(--wb-fg-2);
  cursor: pointer;
  display: flex;
  font-family: var(--font-body,system-ui,sans-serif);
  font-size: var(--wb-text-sm);
  font-weight: 400;
  gap: 9px;
  height: var(--wb-h-md);
  line-height: 1;
  min-height: var(--wb-h-md);
  outline: none;
  padding: 0 10px;
  text-align: left;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: 100%;
}

.wb-sd-nav-item:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-sd-nav-item.is-active,
.wb-sd-nav-item:active {
  background: var(--wb-bg-active);
}

.wb-sd-nav-item.is-active {
  color: var(--wb-fg-0);
  font-weight: 500;
}

.wb-sd-nav-item:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-sd-nav-icon {
  color: var(--wb-fg-3);
  flex-shrink: 0;
  transition: color var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-sd-nav-item.is-active .wb-sd-nav-icon,
.wb-sd-nav-item:hover .wb-sd-nav-icon {
  color: var(--wb-fg-0);
}

.wb-sd-nav-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-sd-nav-empty {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  padding: 16px 10px;
}

.wb-sd-mobile-bar {
  align-items: center;
  background: var(--wb-bg-sidebar);
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  flex-shrink: 0;
  gap: 10px;
  padding: 10px 16px;
}

.wb-sd-mobile-select {
  flex: 0 0 186px;
  min-width: 0;
}

.wb-sd-mobile-search {
  flex: 1;
  min-width: 140px;
}

.wb-sd-main {
  flex: 1;
  height: 100%;
  min-height: 0;
  min-width: 0;
}

.wb-sd-main-inner {
  box-sizing: border-box;
  padding: 24px 32px 48px;
}

.wb-sd-workbench-wrap {
  margin: 0 auto;
  max-width: 760px;
  width: 100%;
}

.wb-sd-section-fade {
  animation: wb-sd-section-in .12s var(--wb-ease-out) both;
}

@keyframes wb-sd-section-in {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.wb-sd-main .is-search-hit {
  background: var(--wb-bg-hover);
  border-radius: var(--wb-radius-md);
  box-shadow: inset 0 0 0 1px var(--wb-border-hover);
  transition: background-color var(--wb-dur-slow) var(--wb-ease-out),box-shadow var(--wb-dur-slow) var(--wb-ease-out);
}

.wb-sd-main .is-search-hit.is-search-flash {
  background: var(--wb-info-bg);
  box-shadow: inset 0 0 0 1.5px var(--wb-info);
}

@media (max-width:899px) {
  .wb-dialog-popup.wb-sd-popup {
    height: 92vh;
    max-height: 92vh;
    max-width: 96vw;
    width: 96vw;
  }
  .wb-sd-main-inner {
    padding: 18px 20px 36px;
  }
}

html.lite .wb-sd-main .is-search-hit,
html.lite .wb-sd-nav-icon,
html.lite .wb-sd-nav-item,
html.lite .wb-sd-section-fade {
  animation: none !important;
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-sd-section-fade {
    animation: none !important;
  }
  .wb-sd-main .is-search-hit,
  .wb-sd-nav-icon,
  .wb-sd-nav-item {
    transition: none !important;
  }
}
</style>

<style scoped>
.sd-backdrop {
  align-items: center;
  background: var(--scrim);
  display: flex;
  inset: 0;
  justify-content: center;
  padding: 20px;
  position: fixed;
  z-index: 90;
}

.sd-dialog {
  background: var(--sh-bg-page,var(--bg-base));
  border: 1px solid var(--border);
  border-radius: 16px;
  box-shadow: var(--sh-shadow-float);
  display: flex;
  flex-direction: column;
  height: min(800px,88vh);
  outline: none;
  overflow: hidden;
  width: min(1120px,92vw);
}

.sd-modal-enter-active,
.sd-modal-leave-active {
  transition: opacity .18s var(--sh-ease);
}

.sd-modal-enter-active .sd-dialog,
.sd-modal-leave-active .sd-dialog {
  transition: transform .18s var(--sh-ease),opacity .18s var(--sh-ease);
}

.sd-modal-enter-from,
.sd-modal-leave-to {
  opacity: 0;
}

.sd-modal-enter-from .sd-dialog,
.sd-modal-leave-to .sd-dialog {
  opacity: 0;
  transform: scale(.97);
}

:global(html.lite) {
  transition: none !important;
}

.sd-header {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  height: 52px;
  justify-content: space-between;
  min-height: 52px;
  padding: 0 16px 0 22px;
}

.sd-header-title {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: 17px;
  font-weight: 500;
  margin: 0;
}

.sd-close-btn {
  color: var(--text-2);
  height: 32px;
  width: 32px;
}

.sd-close-btn:hover {
  color: var(--text-0);
}

.sd-body {
  display: flex;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.sd-nav {
  background: var(--sh-bg-sidebar,var(--bg-0));
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  gap: 12px;
  min-width: 232px;
  overflow-y: auto;
  padding: 12px 10px 18px;
  width: 232px;
}

.sd-back-wb-btn {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--sh-bg-page,var(--bg-base));
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  font: 500 12.5px/1 var(--font-body);
  gap: 6px;
  height: 32px;
  padding: 0 10px;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
}

.sd-back-wb-btn:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.sd-back-wb-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--border-focus);
  outline: none;
}

.sd-back-wb-btn.is-compact {
  flex-shrink: 0;
  width: auto;
}

.sd-search-wrap {
  padding: 0 2px;
}

.sd-search-box {
  align-items: center;
  background: var(--sh-bg-page,var(--bg-base));
  border: 1px solid var(--border);
  border-radius: 8px;
  display: flex;
  gap: 6px;
  height: 32px;
  padding: 0 8px 0 10px;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),box-shadow var(--sh-dur-hover) var(--sh-ease);
}

.sd-search-box:focus-within {
  border-color: var(--border-focus);
  box-shadow: 0 0 0 2px var(--button-focus);
}

.sd-search-box.is-compact {
  flex: 1;
  min-width: 150px;
}

.sd-search-icon {
  color: var(--text-3);
  flex-shrink: 0;
}

.sd-search-input {
  background: transparent;
  border: none;
  color: var(--text-0);
  flex: 1;
  font: 400 13px/1 var(--font-body);
  height: 100%;
  min-width: 0;
  outline: none;
}

.sd-search-input::-moz-placeholder {
  color: var(--text-3);
}

.sd-search-input::placeholder {
  color: var(--text-3);
}

.sd-search-clear {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: var(--text-3);
  cursor: pointer;
  display: inline-flex;
  height: 18px;
  justify-content: center;
  padding: 0;
  width: 18px;
}

.sd-search-clear:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.sd-nav-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sd-nav-group-label {
  color: var(--text-3);
  font-size: 11px;
  font-weight: 500;
  letter-spacing: .04em;
  padding: 4px 10px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.sd-nav-item {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  font: 400 13.5px/1 var(--font-body);
  gap: 9px;
  height: 34px;
  min-height: 34px;
  padding: 0 10px;
  text-align: left;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
}

.sd-nav-item:hover {
  background: var(--sh-sidebar-hover,var(--bg-hover));
  color: var(--text-0);
}

.sd-nav-item.is-active {
  background: var(--sh-sidebar-active,var(--bg-active));
  color: var(--text-0);
  font-weight: 600;
}

.sd-nav-item:focus-visible {
  box-shadow: 0 0 0 2px var(--border-focus);
  outline: none;
}

.sd-nav-icon {
  color: var(--text-2);
  flex-shrink: 0;
}

.sd-nav-item.is-active .sd-nav-icon,
.sd-nav-item:hover .sd-nav-icon {
  color: var(--text-0);
}

.sd-nav-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sd-nav-empty {
  color: var(--text-3);
  font-size: 12.5px;
  padding: 16px 10px;
}

.sd-mobile-bar {
  align-items: center;
  background: var(--sh-bg-sidebar,var(--bg-0));
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  gap: 10px;
  padding: 10px 16px;
}

.sd-mobile-select-wrap {
  flex: 0 0 180px;
  position: relative;
}

.sd-mobile-select {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--sh-bg-page,var(--bg-base));
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-0);
  cursor: pointer;
  font: 500 13px/1 var(--font-body);
  height: 32px;
  outline: none;
  padding: 0 28px 0 10px;
  width: 100%;
}

.sd-mobile-select:focus {
  border-color: var(--border-focus);
}

.sd-mobile-select-chevron {
  color: var(--text-2);
  pointer-events: none;
  position: absolute;
  right: 9px;
  top: 50%;
  transform: translateY(-50%);
}

.sd-main {
  flex: 1;
  min-height: 0;
  min-width: 0;
  overflow-y: auto;
  padding: 24px 32px 48px;
}

.sd-main.is-full-bleed {
  overflow: hidden;
  padding: 0;
}

.sd-main :deep(.is-search-hit) {
  background: var(--brand-bg) !important;
  border-radius: 8px;
  box-shadow: inset 0 0 0 1px var(--brand-border);
}

@media (max-width:899px) {
  .sd-backdrop {
    padding: 10px;
  }
  .sd-dialog {
    height: 92vh;
    width: 96vw;
  }
  .sd-main:not(.is-full-bleed) {
    padding: 18px 20px 36px;
  }
}
</style>
