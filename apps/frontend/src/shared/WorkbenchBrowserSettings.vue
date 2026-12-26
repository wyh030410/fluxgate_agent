<script setup lang="ts">
import PermissionMark from "@/shared/PermissionMark.vue";
import { computed, onMounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { const_eC, fn_errorsLimit, isFailed } from "@/shared/lib/planErrors.js";
import { useComputerUse } from "@/shared/lib/computerUseApi.js";

defineProps({
  siteCount: {},
  sitesGroupId: {}
});
const emit = defineEmits(['open-sites']);
const {
  t
} = useI18n();
const computerUse = useComputerUse();
const computedValue = computed(() => computerUse.store.settings);
const value = Math.random().toString(36).slice(2, 8);
const value2 = {
  enabled: `wb-bs-enabled-${value}`,
  keep: `wb-bs-keep-${value}`,
  links: `wb-bs-links-${value}`
};
const state4 = ref(false);
const state5 = ref('');
async function fn(arg) {
  if (!state4.value) {
    state4.value = true;
    state5.value = '';
    try {
      const value3 = await computerUse.updateSettings(arg);
      if (isFailed(value3)) {
        state5.value = t(`workbench.browser.${fn_errorsLimit(value3)}`);
      }
    } finally {
      state4.value = false;
    }
  }
}
onMounted(() => {
  if (!computerUse.store.settingsLoaded) {
    computerUse.loadSettings();
  }
});
</script>

<template>
  <section class="wb-browser-settings" :aria-label="t('workbench.browser.settings.title')">
    <div class="px-head">
      <PermissionMark name="site" />
      <h3 class="wb-browser-settings__title">{{ t('workbench.browser.settings.title') }}</h3>
    </div>
    <div class="wb-browser-settings__row">
      <div class="wb-browser-settings__text">
        <span :id="value2.enabled" class="wb-browser-settings__label">{{ t('workbench.browser.settings.enabled') }}</span>
        <span class="wb-browser-settings__hint">{{ t('workbench.browser.settings.enabledHint') }}</span>
      </div>
      <button
        type="button"
        role="switch"
        class="wb-switch"
        :class="{ 'is-checked': computedValue.enabled }"
        :aria-checked="computedValue.enabled"
        :aria-labelledby="value2.enabled"
        :disabled="!computerUse.available || state4"
        @click="fn({ enabled: !computedValue.enabled })"
      >
        <span class="wb-switch__thumb" />
      </button>
    </div>
    <div class="wb-browser-settings__row" :class="{ 'is-off': !computedValue.enabled }">
      <div class="wb-browser-settings__text">
        <span :id="value2.keep" class="wb-browser-settings__label">{{ t('workbench.browser.menu.keepCookies') }}</span>
        <span class="wb-browser-settings__hint">{{ t('workbench.browser.settings.keepCookiesHint') }}</span>
      </div>
      <button
        type="button"
        role="switch"
        class="wb-switch"
        :class="{ 'is-checked': computedValue.keepCookies }"
        :aria-checked="computedValue.keepCookies"
        :aria-labelledby="value2.keep"
        :disabled="!computerUse.available || state4 || !computedValue.enabled"
        @click="fn({ keepCookies: !computedValue.keepCookies })"
      >
        <span class="wb-switch__thumb" />
      </button>
    </div>
    <div class="wb-browser-settings__row" :class="{ 'is-off': !computedValue.enabled }">
      <div class="wb-browser-settings__text">
        <span :id="value2.links" class="wb-browser-settings__label">{{ t('workbench.browser.settings.links') }}</span>
      </div>
      <div class="wb-segmented" role="radiogroup" :aria-labelledby="value2.links">
        <button
          v-for="openLinksIn in const_eC"
          :key="openLinksIn"
          type="button"
          role="radio"
          class="wb-segmented__option"
          :aria-checked="computedValue.openLinksIn === openLinksIn"
          :disabled="!computerUse.available || state4 || !computedValue.enabled"
          @click="fn({ openLinksIn })"
        >{{ t(`workbench.browser.settings.linksOption.${openLinksIn}`) }}</button>
      </div>
    </div>
    <div v-if="siteCount !== null" class="wb-browser-settings__row">
      <span class="wb-browser-settings__label">{{ t('workbench.browser.settings.siteCount', { count: siteCount }) }}</span>
      <a :href="`#${sitesGroupId}`" @click.prevent="emit('open-sites')">{{ t('workbench.browser.settings.manageSites') }}</a>
    </div>
    <div class="wb-browser-settings__group">
      <div class="wb-browser-settings__label">{{ t('workbench.browser.settings.limits') }}</div>
      <ul class="wb-browser-settings__limits">
        <li><PermissionMark name="allow" size="bare" />{{ t('workbench.browser.settings.limitLocal') }}</li>
        <li><PermissionMark name="ask" size="bare" />{{ t('workbench.browser.settings.limitWrites') }}</li>
        <li><PermissionMark name="deny" size="bare" />{{ t('workbench.browser.settings.limitSensitive') }}</li>
      </ul>
    </div>
    <p v-if="state5" class="wb-browser-settings__error" role="alert">{{ state5 }}</p>
  </section>
</template>

<style scoped>
.wb-browser-settings {
  color: var(--text-1);
  display: flex;
  flex-direction: column;
  font-family: var(--font-body);
  gap: var(--sp-3);
  max-width: 640px;
}

.wb-browser-settings__title {
  color: var(--text-0);
  font-size: 15px;
  font-weight: 600;
  margin: 0;
}

.wb-browser-settings__row {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: var(--sp-4);
  justify-content: space-between;
  padding: var(--sp-2) 0;
}

.wb-browser-settings__row.is-off {
  opacity: .55;
}

.wb-browser-settings__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wb-browser-settings__label {
  color: var(--text-0);
  font-size: 14px;
}

.wb-browser-settings__hint {
  color: var(--text-3);
  font-size: 13px;
  line-height: 1.5;
  margin: 0;
}

.wb-browser-settings__group {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
  padding-top: var(--sp-2);
}

.wb-browser-settings__error {
  color: var(--action-danger);
  font-size: 13px;
  margin: 0;
}

.wb-browser-settings__limits {
  color: var(--text-2);
  font-size: 13px;
  display: grid;
  gap: 8px;
  line-height: 1.55;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-browser-settings__limits li {
  align-items: flex-start;
  display: flex;
  gap: 10px;
}

.wb-switch {
  background: var(--border-hover,#c7c7c7);
  border: 0;
  border-radius: 2px;
  cursor: pointer;
  flex: none;
  height: 20px;
  padding: 0;
  position: relative;
  transition: background-color .16s var(--ease-out);
  width: 34px;
}

.wb-switch[aria-checked=true] {
  background: var(--action-primary);
}

.wb-switch:disabled {
  cursor: default;
  opacity: .5;
}

.wb-switch:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.wb-switch__thumb {
  background: var(--bg-0);
  border-radius: 1px;
  box-shadow: 0 1px 2px #0003;
  height: 16px;
  left: 2px;
  position: absolute;
  top: 2px;
  transition: transform .16s var(--ease-out);
  width: 16px;
}

.wb-switch[aria-checked=true] .wb-switch__thumb {
  transform: translate(14px);
}

.wb-segmented {
  background: var(--bg-1);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  display: inline-flex;
  flex: none;
  padding: 2px;
}

.wb-segmented__option {
  background: transparent;
  border: 0;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  font-size: 13px;
  height: 24px;
  padding: 0 var(--sp-3);
  transition: background-color .12s var(--ease-out),color .12s var(--ease-out);
  white-space: nowrap;
}

.wb-segmented__option[aria-checked=true] {
  background: var(--bg-0);
  box-shadow: 0 1px 2px #00000014;
  color: var(--text-0);
}

.wb-segmented__option:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.wb-segmented__option:disabled {
  cursor: default;
}

@media (prefers-reduced-motion:reduce) {
  .wb-switch,
  .wb-switch__thumb {
    transition: none;
  }
}

:global(html.lite) {
  transition: none;
}

@media (max-width:640px) {
  .wb-browser-settings__row,
  .wb-segmented {
    flex-wrap: wrap;
  }
}
</style>
