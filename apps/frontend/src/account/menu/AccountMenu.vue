<script setup lang="ts">
import { ChartColumnIcon, CheckIcon, ChevronRightIcon, CompassIcon, CreditCardIcon, GlobeIcon, HeadphonesIcon, HelpCircleIcon, InfoIcon, LanguagesIcon, LogInIcon, LogOutIcon, NetworkIcon, PanelsTopLeftIcon, RefreshCwIcon, SettingsIcon, StarsIcon, StethoscopeIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_AP2, studioDesktop } from "@/shared/lib/theme.js";
import { fn_sN } from "@/shared/lib/i18n.js";
import { serverUpdateAPI } from "@/shared/lib/api.js";
import { const_S2e, const_W62, const_Yh, fluxgate } from "@/shared/lib/collabConfig.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { openSettings } from "@/shared/lib/settingsDialogState.js";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbButton from "@/shared/WbButton.vue";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { fn_settingsAboutCheckFailedToast } from "@/shared/lib/updateCard.js";
import { fn_bo2 } from "@/shared/lib/providerIcons.js";
import { fn_Eoe } from "@/shared/lib/settingsText.js";
import WbBadge from "@/shared/WbBadge.vue";
import WbMenuRadioGroup from "@/shared/WbMenuRadioGroup.vue";
import WbMenuRadioItem from "@/shared/WbMenuRadioItem.vue";
import WbMenuSeparator from "@/shared/WbMenuSeparator.vue";
import WbMenuSub from "@/shared/WbMenuSub.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbMenu from "@/shared/WbMenu.vue";
import { fn_hSe } from "@/shared/lib/guideAndTour.js";
import SupportDialog from "@/shared/SupportDialog.vue";
import WorkbenchHelpEntry from "@/shared/WorkbenchHelpEntry.vue";
import WbKbd from "@/ui/kbd/WbKbd.vue";
import CommunityDialog from "@/account/menu/CommunityDialog.vue";

const $window = window;
const props = defineProps({
  open: {
    type: Boolean
  },
  anchorEl: {},
  railCollapsed: {
    type: Boolean
  }
});
const emit = defineEmits(['update:open', 'navigated']);
const value = {
  recharge: const_Yh,
  plans: const_W62,
  website: fluxgate,
  help: const_S2e
};
const {
  t,
  locale
} = useI18n();
const value2 = studioDesktop();
const {
  mode
} = fn_AP2();
const computedValue = computed(() => mode.value === 'code');
const value3 = typeof navigator < 'u' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent) ? '⌘,' : 'Ctrl+,';
const computedValue2 = computed(() => computedValue.value ? 'wb-code' : 'general');
const computedValue3 = computed(() => computedValue.value ? 'wb-usage' : 'usage');
const initialPage = ref(undefined);
const list = [{
  page: 'troubleshoot',
  icon: StethoscopeIcon
}, {
  page: 'network',
  icon: NetworkIcon
}, {
  page: 'layout',
  icon: PanelsTopLeftIcon
}];
function fn(value9) {
  fn2();
  initialPage.value = value9;
}
const workbenchHost = useWorkbenchHost();
const value4 = fn_hSe();
function handleSelect() {
  fn2();
  value4.replay(workbenchHost.accountId.value);
}
const {
  loggedIn,
  account,
  balanceUsd,
  startLogin,
  logout,
  openUrl,
  loadSupport
} = useDesktopStatus();
const computedValue4 = computed(() => fn_Eoe(account.value, t('account.defaultName')));
const computedValue5 = computed(() => fn_bo2(balanceUsd.value));
const panelEl = ref(null);
const subEl = ref(null);
const langRowEl = ref(null);
const moreRowEl = ref(null);
const helpRowEl = ref(null);
const state = ref({});
const state2 = ref({});
const state3 = ref(null);
let value5 = null;
const open2 = ref(false);
const open3 = ref(false);
const currentVersion = ref(null);
const updateState = ref(null);
const disabled = ref(false);
let value6 = null;
let value7 = null;
const computedValue6 = computed(() => {
  const status = updateState.value?.status;
  return status === 'available' || status === 'downloaded';
});
const title = computed(() => updateState.value?.latestVersion ? t('shell.moreMenu.updateAvailable', {
  v: updateState.value.latestVersion
}) : '');
const computedValue7 = computed(() => updateState.value?.latestVersion ? `v${updateState.value.latestVersion}` : t('shell.moreMenu.checkUpdate'));
function handleMouseenter() {
  if (value5) {
    clearTimeout(value5);
    value5 = null;
  }
}
function handleMouseenter2() {
  handleMouseenter();
  value5 = setTimeout(() => {
    value5 = null;
    state3.value = null;
  }, 120);
}
function fn2() {
  handleMouseenter();
  state3.value = null;
  emit('update:open', false);
}
function fn3() {
  const anchorEl2 = props.anchorEl;
  if (!anchorEl2 || typeof window > 'u') return;
  const boundingClientRect = anchorEl2.getBoundingClientRect(),
    offsetWidth = panelEl.value?.offsetWidth || 280,
    offsetHeight = panelEl.value?.offsetHeight || 380,
    innerWidth = window.innerWidth,
    innerHeight = window.innerHeight;
  let value9 = props.railCollapsed ? boundingClientRect.right + 6 : boundingClientRect.left,
    value10 = props.railCollapsed ? innerHeight - offsetHeight - 12 : boundingClientRect.top - offsetHeight - 8;
  if (value10 < 8) {
    value10 = Math.max(8, Math.min(boundingClientRect.bottom + 6, innerHeight - offsetHeight - 8));
  }
  value9 = Math.max(8, Math.min(value9, innerWidth - offsetWidth - 8));
  state.value = {
    position: 'fixed',
    top: `${Math.round(value10)}px`,
    left: `${Math.round(value9)}px`,
    width: '280px',
    maxHeight: 'calc(100vh - 24px)',
    zIndex: 'var(--z-menu)'
  };
  if (state3.value) {
    fn4(state3.value);
  }
}
function fn4(arg) {
  if (typeof window > 'u') return;
  const value9 = arg === 'lang' ? langRowEl.value : arg === 'help' ? helpRowEl.value : moreRowEl.value,
    value10 = panelEl.value?.getBoundingClientRect(),
    value11 = value9?.getBoundingClientRect();
  if (!value10 || !value11) return;
  const offsetWidth = subEl.value?.offsetWidth || 184,
    offsetHeight = subEl.value?.offsetHeight || (arg === 'lang' ? 84 : 120),
    innerWidth = window.innerWidth,
    innerHeight = window.innerHeight;
  let value12 = value10.right + 6;
  if (value12 + offsetWidth > innerWidth - 8) {
    value12 = Math.max(8, value10.left - offsetWidth - 6);
  }
  let value13 = value11.top - 6;
  value13 = Math.max(8, Math.min(value13, innerHeight - offsetHeight - 8));
  state2.value = {
    position: 'fixed',
    top: `${Math.round(value13)}px`,
    left: `${Math.round(value12)}px`,
    minWidth: '184px',
    zIndex: 'calc(var(--z-menu) + 1)'
  };
}
async function fn5(value9) {
  handleMouseenter();
  state3.value = value9;
  fn4(value9);
  await nextTick();
  fn4(value9);
}
function fn6(arg) {
  if (state3.value === arg) {
    state3.value = null;
    return;
  }
  fn5(arg);
}
watch(() => props.open, async arg => {
  if (!arg) {
    handleMouseenter();
    state3.value = null;
    return;
  }
  fn11();
  if (!computedValue.value) {
    fn3();
    await nextTick();
    fn3();
  }
});
function handleClick() {
  fn2();
  startLogin();
}
function fn7(arg) {
  const anchorEl2 = props.anchorEl ?? null;
  fn2();
  emit('navigated');
  openSettings(arg, anchorEl2);
}
function fn8(arg) {
  fn2();
  openUrl(arg);
}
function fn9(arg) {
  fn_sN(arg);
  state3.value = null;
}
async function handleSelect2() {
  fn2();
  await loadSupport();
  open2.value = true;
}
async function fn10() {
  fn2();
  await loadSupport();
  open3.value = true;
}
async function handleSelect3() {
  fn2();
  await logout();
}
function fn11() {
  return value6 || (value6 = (async () => {
    try {
      if (value2) {
        if (!currentVersion.value) {
          const appInfo = await value2.getAppInfo();
          currentVersion.value = appInfo?.version || null;
        }
        updateState.value = await value2.getUpdateState();
      } else {
        const stateResult = await serverUpdateAPI.state();
        currentVersion.value = stateResult?.currentVersion || null;
        updateState.value = stateResult;
      }
    } catch {} finally {
      value6 = null;
    }
  })(), value6);
}
const value8 = fn_settingsAboutCheckFailedToast();
async function handleSelect4() {
  if (!disabled.value) {
    disabled.value = true;
    try {
      if (value2) {
        updateState.value = await value2.checkUpdate();
      } else {
        updateState.value = await serverUpdateAPI.check();
      }
      value8.manualResult(updateState.value);
    } catch (error) {
      value8.failed(error);
    } finally {
      disabled.value = false;
    }
  }
}
function fn12(arg) {
  if (!props.open || computedValue.value) return;
  const target = arg.target;
  if (target) {
    panelEl.value?.contains(target) || subEl.value?.contains(target) || props.anchorEl?.contains(target) || fn2();
  }
}
function fn13(arg) {
  if (arg.key === 'Escape' && props.open && !computedValue.value) {
    if (state3.value) {
      arg.stopPropagation();
      state3.value = null;
      return;
    }
    arg.stopPropagation();
    fn2();
    props.anchorEl?.focus();
  }
}
onMounted(() => {
  document.addEventListener('pointerdown', fn12, true);
  document.addEventListener('keydown', fn13);
  window.addEventListener('resize', fn3);
  const onUpdateState = value2?.onUpdateState;
  if (typeof onUpdateState == 'function') {
    value7 = onUpdateState(value9 => {
      updateState.value = value9;
    });
  }
});
onBeforeUnmount(() => {
  handleMouseenter();
  value7?.();
  value7 = null;
  document.removeEventListener('pointerdown', fn12, true);
  document.removeEventListener('keydown', fn13);
  window.removeEventListener('resize', fn3);
});
</script>

<template>
  <template v-if="computedValue &amp;&amp; $slots.trigger">
    <WbMenu
      :open="open"
      :side="railCollapsed ? 'right' : 'top'"
      align="start"
      :side-offset="8"
      content-class="am-wb-menu"
      data-testid="account-menu"
      @update:open="emit('update:open', $event)"
    >
      <div v-if="loggedIn" class="am-account-head" data-testid="account-menu-header">
        <div class="am-account-email" data-testid="account-menu-email">{{ account?.email_masked || computedValue4 }}</div>
        <div class="am-account-balance" data-testid="account-menu-balance">{{ t('shell.accountMenu.balanceLine', { v: computedValue5 }) }}</div>
      </div>
      <div v-else class="am-login-head">
        <WbButton
          variant="default"
          size="sm"
          class="am-login-wb-btn"
          data-testid="account-menu-login"
          @click="handleClick"
        >
          <LogInIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
          <span>{{ t('account.login') }}</span>
        </WbButton>
      </div>
      <WbMenuSeparator />
      <WbMenuItem data-testid="account-menu-settings" @select="fn7(computedValue2)">
        <span class="am-wb-label">{{ t('shell.accountMenu.settings') }}</span>
        <WbKbd class="am-wb-end">{{ value3 }}</WbKbd>
        <template #icon>
          <SettingsIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
        </template>
      </WbMenuItem>
      <WbMenuItem v-if="loggedIn" data-testid="account-menu-usage" @select="fn7(computedValue3)">
        <span class="am-wb-label">{{ t('shell.accountMenu.usage') }}</span>
        <template #icon>
          <ChartColumnIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
        </template>
      </WbMenuItem>
      <WbMenuSub
        :label="t('shell.accountMenu.language')"
        trigger-test-id="account-menu-lang"
        content-test-id="account-submenu-lang"
      >
        <WbMenuRadioGroup :model-value="locale">
          <WbMenuRadioItem value="zh" data-testid="account-menu-lang-zh" @select="fn9('zh')">{{ t('shell.accountMenu.langSimpZh') }}</WbMenuRadioItem>
          <WbMenuRadioItem value="en" data-testid="account-menu-lang-en" @select="fn9('en')">{{ t('shell.accountMenu.langEnglish') }}</WbMenuRadioItem>
        </WbMenuRadioGroup>
        <template #icon>
          <LanguagesIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
        </template>
      </WbMenuSub>
      <WbMenuSub
        :label="t('shell.accountMenu.getHelp')"
        trigger-test-id="account-menu-help"
        content-test-id="account-submenu-help"
      >
        <WbMenuItem data-testid="account-menu-help-docs" @select="fn8(value.help)">
          <span class="am-wb-label">{{ t('shell.accountMenu.getHelp') }}</span>
          <template #icon>
            <HelpCircleIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
          </template>
        </WbMenuItem>
        <WbMenuSeparator />
        <WbMenuItem
          v-for="item in list"
          :key="item.page"
          :data-testid="`account-menu-wb-help-${item.page}`"
          @select="fn(item.page)"
        >
          <span class="am-wb-label">{{ t(`workbench.help.pages.${item.page}`) }}</span>
          <template #icon>
            <component :is="item.icon" :size="15" :stroke-width="1.75" aria-hidden="true" />
          </template>
        </WbMenuItem>
        <WbMenuSeparator />
        <WbMenuItem data-testid="account-menu-wb-tour" @select="handleSelect">
          <span class="am-wb-label">{{ t('workbenchCollab.tour.replayMenu') }}</span>
          <template #icon>
            <CompassIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
          </template>
        </WbMenuItem>
        <template #icon>
          <HelpCircleIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
        </template>
      </WbMenuSub>
      <WbMenuItem data-testid="account-menu-support" @select="handleSelect2">
        <span class="am-wb-label">{{ t('account.support') }}</span>
        <template #icon>
          <HeadphonesIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
        </template>
      </WbMenuItem>
      <WbMenuSub
        :label="t('shell.accountMenu.learnMore')"
        trigger-test-id="account-menu-more"
        content-test-id="account-submenu-more"
      >
        <WbMenuItem data-testid="account-menu-website" @select="fn8(value.website)">
          <span class="am-wb-label">{{ t('account.website') }}</span>
          <template #icon>
            <GlobeIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
          </template>
        </WbMenuItem>
        <WbMenuItem data-testid="account-menu-about" @select="fn7('about')">
          <span class="am-wb-label">{{ t('shell.moreMenu.about') }}</span>
          <span v-if="currentVersion" class="am-version-hint am-wb-end">v{{ currentVersion }}</span>
          <template #icon>
            <InfoIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
          </template>
        </WbMenuItem>
        <template #icon>
          <InfoIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
        </template>
      </WbMenuSub>
      <WbMenuSeparator />
      <template v-if="loggedIn">
        <WbMenuItem data-testid="account-menu-recharge" @select="fn2(), $window.__fluxgateContactDeveloper?.()">
          <span class="am-wb-label">{{ t('account.recharge') }}</span>
          <template #icon>
            <CreditCardIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
          </template>
        </WbMenuItem>
        <WbMenuItem data-testid="account-menu-plans" @select="fn2(), $window.__fluxgateContactDeveloper?.()">
          <span class="am-wb-label">{{ t('shell.accountMenu.viewPlans') }}</span>
          <template #icon>
            <StarsIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
          </template>
        </WbMenuItem>
      </template>
      <WbMenuItem :disabled="disabled" data-testid="account-menu-check-update" @select="handleSelect4">
        <span class="am-wb-label">{{ t('shell.moreMenu.checkUpdate') }}</span>
        <WbBadge
          v-if="computedValue6"
          variant="info"
          size="sm"
          class="am-wb-end"
          data-testid="account-menu-update-dot"
        >{{ computedValue7 }}</WbBadge>
        <template #icon>
          <WbSpinner v-if="disabled" :size="15" />
          <RefreshCwIcon v-else :size="15" :stroke-width="1.75" aria-hidden="true" />
        </template>
      </WbMenuItem>
      <template v-if="loggedIn">
        <WbMenuSeparator />
        <WbMenuItem data-testid="account-menu-logout" @select="handleSelect3">
          <span class="am-wb-label">{{ t('account.logout') }}</span>
          <template #icon>
            <LogOutIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
          </template>
        </WbMenuItem>
      </template>
      <template #trigger>
        <slot name="trigger" />
      </template>
    </WbMenu>
    <SupportDialog :open="open2" @close="open2 = false" />
    <CommunityDialog :open="open3" @close="open3 = false" />
    <WorkbenchHelpEntry
      v-if="initialPage"
      :menu="false"
      :initial-page="initialPage"
      @close="initialPage = undefined"
    />
  </template>
  <Teleport v-else to="body">
    <div
      v-if="open"
      ref_key="panelEl"
      ref="panelEl"
      class="am-panel sh-float"
      :style="state"
      role="menu"
      data-testid="account-menu"
      @click.stop
    >
      <div
        v-if="loggedIn"
        class="am-account-head"
        data-testid="account-menu-header"
        @mouseenter="handleMouseenter2"
      >
        <div class="am-account-email" data-testid="account-menu-email">{{ account?.email_masked || computedValue4 }}</div>
        <div class="am-account-balance" data-testid="account-menu-balance">{{ t('shell.accountMenu.balanceLine', { v: computedValue5 }) }}</div>
      </div>
      <div v-else class="am-login-head" @mouseenter="handleMouseenter2">
        <button
          type="button"
          class="sh-btn sh-btn-primary am-login-btn"
          data-testid="account-menu-login"
          @click="handleClick"
        >
          <LogInIcon :size="15" :stroke-width="1.75" />
          <span>{{ t('account.login') }}</span>
        </button>
      </div>
      <div class="sh-sep am-sep" />
      <div class="sh-list am-group">
        <button
          type="button"
          role="menuitem"
          class="sh-row am-item"
          data-testid="account-menu-settings"
          @mouseenter="handleMouseenter2"
          @click="computedValue ? fn7('wb-code') : fn7('general')"
        >
          <span class="sh-row-icon">
            <SettingsIcon :size="16" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ t('shell.accountMenu.settings') }}</span>
          <span class="am-shortcut">{{ value3 }}</span>
        </button>
        <button
          v-if="loggedIn"
          type="button"
          role="menuitem"
          class="sh-row am-item"
          data-testid="account-menu-usage"
          @mouseenter="handleMouseenter2"
          @click="computedValue ? fn7('wb-usage') : fn7('usage')"
        >
          <span class="sh-row-icon">
            <ChartColumnIcon :size="16" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ t('shell.accountMenu.usage') }}</span>
        </button>
        <button
          ref_key="langRowEl"
          ref="langRowEl"
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          :aria-expanded="state3 === 'lang'"
          class="sh-row am-item"
          :class="{ 'is-sub-open': state3 === 'lang' }"
          data-testid="account-menu-lang"
          @mouseenter="fn5('lang')"
          @mouseleave="handleMouseenter2"
          @click.stop="fn6('lang')"
          @keydown.right.prevent="fn5('lang')"
        >
          <span class="sh-row-icon">
            <LanguagesIcon :size="16" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ t('shell.accountMenu.language') }}</span>
          <span class="am-caret">
            <ChevronRightIcon :size="15" :stroke-width="1.75" />
          </span>
        </button>
        <button
          ref_key="helpRowEl"
          ref="helpRowEl"
          type="button"
          role="menuitem"
          :aria-haspopup="computedValue ? 'menu' : undefined"
          :aria-expanded="computedValue ? state3 === 'help' : undefined"
          class="sh-row am-item"
          :class="{ 'is-sub-open': state3 === 'help' }"
          data-testid="account-menu-help"
          @mouseenter="computedValue ? fn5('help') : handleMouseenter2()"
          @mouseleave="computedValue ? handleMouseenter2() : undefined"
          @click.stop="computedValue ? fn6('help') : fn8(value.help)"
          @keydown.right.prevent="$event => computedValue &amp;&amp; fn5('help')"
        >
          <span class="sh-row-icon">
            <HelpCircleIcon :size="16" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ t('shell.accountMenu.getHelp') }}</span>
          <span v-if="computedValue" class="am-caret">
            <ChevronRightIcon :size="15" :stroke-width="1.75" />
          </span>
        </button>
        <button
          type="button"
          role="menuitem"
          class="sh-row am-item"
          data-testid="account-menu-support"
          @mouseenter="handleMouseenter2"
          @click="handleSelect2"
        >
          <span class="sh-row-icon">
            <HeadphonesIcon :size="16" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ t('account.support') }}</span>
        </button>
        <button
          ref_key="moreRowEl"
          ref="moreRowEl"
          type="button"
          role="menuitem"
          aria-haspopup="menu"
          :aria-expanded="state3 === 'more'"
          class="sh-row am-item"
          :class="{ 'is-sub-open': state3 === 'more' }"
          data-testid="account-menu-more"
          @mouseenter="fn5('more')"
          @mouseleave="handleMouseenter2"
          @click.stop="fn6('more')"
          @keydown.right.prevent="fn5('more')"
        >
          <span class="sh-row-icon">
            <InfoIcon :size="16" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ t('shell.accountMenu.learnMore') }}</span>
          <span class="am-caret">
            <ChevronRightIcon :size="15" :stroke-width="1.75" />
          </span>
        </button>
      </div>
      <div class="sh-sep am-sep" />
      <div class="sh-list am-group" @mouseenter="handleMouseenter2">
        <template v-if="loggedIn">
          <button
            type="button"
            role="menuitem"
            class="sh-row am-item"
            data-testid="account-menu-recharge"
            @click="fn2(), $window.__fluxgateContactDeveloper?.()"
          >
            <span class="sh-row-icon">
              <CreditCardIcon :size="16" :stroke-width="1.75" />
            </span>
            <span class="sh-row-title">{{ t('account.recharge') }}</span>
          </button>
          <button
            type="button"
            role="menuitem"
            class="sh-row am-item"
            data-testid="account-menu-plans"
            @click="fn2(), $window.__fluxgateContactDeveloper?.()"
          >
            <span class="sh-row-icon">
              <StarsIcon :size="16" :stroke-width="1.75" />
            </span>
            <span class="sh-row-title">{{ t('shell.accountMenu.viewPlans') }}</span>
          </button>
        </template>
        <button
          type="button"
          role="menuitem"
          class="sh-row am-item"
          :disabled="disabled"
          data-testid="account-menu-check-update"
          @click="handleSelect4"
        >
          <span class="sh-row-icon">
            <RefreshCwIcon :size="16" :stroke-width="1.75" :class="{ 'am-spin sh-no-lite-anim': disabled }" />
          </span>
          <span class="sh-row-title">{{ t('shell.moreMenu.checkUpdate') }}</span>
          <span
            v-if="computedValue6"
            class="sh-dot is-brand"
            data-testid="account-menu-update-dot"
            :title="title"
          />
        </button>
      </div>
      <template v-if="loggedIn">
        <div class="sh-sep am-sep" />
        <div class="sh-list am-group" @mouseenter="handleMouseenter2">
          <button
            type="button"
            role="menuitem"
            class="sh-row am-item"
            data-testid="account-menu-logout"
            @click="handleSelect3"
          >
            <span class="sh-row-icon">
              <LogOutIcon :size="16" :stroke-width="1.75" />
            </span>
            <span class="sh-row-title">{{ t('account.logout') }}</span>
          </button>
        </div>
      </template>
    </div>
    <div
      v-if="open &amp;&amp; state3"
      ref_key="subEl"
      ref="subEl"
      class="am-submenu sh-float"
      :style="state2"
      role="menu"
      :data-testid="`account-submenu-${state3}`"
      @mouseenter="handleMouseenter"
      @mouseleave="handleMouseenter2"
      @click.stop
    >
      <template v-if="state3 === 'lang'">
        <button
          type="button"
          role="menuitemradio"
          :aria-checked="locale === 'zh'"
          class="sh-row am-item"
          data-testid="account-menu-lang-zh"
          @click="fn9('zh')"
        >
          <span class="sh-row-title">{{ t('shell.accountMenu.langSimpZh') }}</span>
          <CheckIcon v-if="locale === 'zh'" :size="15" :stroke-width="2" class="am-check" />
        </button>
        <button
          type="button"
          role="menuitemradio"
          :aria-checked="locale === 'en'"
          class="sh-row am-item"
          data-testid="account-menu-lang-en"
          @click="fn9('en')"
        >
          <span class="sh-row-title">{{ t('shell.accountMenu.langEnglish') }}</span>
          <CheckIcon v-if="locale === 'en'" :size="15" :stroke-width="2" class="am-check" />
        </button>
      </template>
      <template v-else-if="state3 === 'help'">
        <button
          type="button"
          role="menuitem"
          class="sh-row am-item"
          data-testid="account-menu-help-docs"
          @click="fn8(value.help)"
        >
          <span class="sh-row-icon">
            <HelpCircleIcon :size="16" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ t('shell.accountMenu.getHelp') }}</span>
        </button>
        <div class="sh-sep am-sep" />
        <button
          v-for="item in list"
          :key="item.page"
          type="button"
          role="menuitem"
          class="sh-row am-item"
          :data-testid="`account-menu-wb-help-${item.page}`"
          @click="fn(item.page)"
        >
          <span class="sh-row-icon">
            <component :is="item.icon" :size="16" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ t(`workbench.help.pages.${item.page}`) }}</span>
        </button>
      </template>
      <template v-else-if="state3 === 'more'">
        <button
          type="button"
          role="menuitem"
          class="sh-row am-item"
          data-testid="account-menu-website"
          @click="fn8(value.website)"
        >
          <span class="sh-row-icon">
            <GlobeIcon :size="16" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ t('account.website') }}</span>
        </button>
        <button
          type="button"
          role="menuitem"
          class="sh-row am-item"
          data-testid="account-menu-about"
          @click="fn7('about')"
        >
          <span class="sh-row-icon">
            <InfoIcon :size="16" :stroke-width="1.75" />
          </span>
          <span class="sh-row-title">{{ t('shell.moreMenu.about') }}</span>
          <span v-if="currentVersion" class="am-version-hint">v{{ currentVersion }}</span>
        </button>
      </template>
    </div>
    <SupportDialog :open="open2" @close="open2 = false" />
    <CommunityDialog :open="open3" @close="open3 = false" />
    <WorkbenchHelpEntry
      v-if="computedValue &amp;&amp; initialPage"
      :menu="false"
      :initial-page="initialPage"
      @close="initialPage = undefined"
    />
  </Teleport>
</template>

<style scoped>
.am-panel {
  border-radius: var(--sh-radius-lg);
  overflow-y: auto;
  padding: 6px;
}

.am-account-head {
  padding: 8px 10px 6px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.am-account-email {
  color: var(--wb-fg-3,var(--text-3));
  font-size: var(--wb-text-xs,var(--sh-font-xs));
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.am-account-balance {
  color: var(--wb-fg-0,var(--text-0));
  font-size: var(--wb-text-sm,var(--sh-font-sub));
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  line-height: 1.4;
  margin-top: 2px;
}

.am-login-head {
  padding: 4px;
}

.am-login-btn {
  border-radius: var(--sh-radius-sm);
  height: 34px;
  width: 100%;
}

.am-login-wb-btn {
  width: 100%;
}

.am-wb-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.am-wb-end {
  flex-shrink: 0;
  margin-left: auto;
}

.am-sep {
  margin: 5px 6px;
}

.am-group {
  gap: 1px;
}

.am-item {
  border-radius: var(--sh-radius-sm);
  font-size: var(--sh-font-sub);
  height: 34px;
  min-height: 34px;
  padding: 0 10px;
}

.am-item.is-sub-open {
  background: var(--bg-hover);
  color: var(--text-0);
}

.am-shortcut {
  font-family: var(--font-body);
  font-size: 12px;
  letter-spacing: .01em;
}

.am-caret,
.am-shortcut {
  color: var(--text-3);
  margin-left: auto;
}

.am-caret {
  align-items: center;
  display: inline-flex;
}

.am-item.is-sub-open .am-caret,
.am-item:hover .am-caret {
  color: var(--text-1);
}

.am-submenu {
  border-radius: 12px;
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 6px;
}

.am-check {
  color: var(--text-0);
  flex-shrink: 0;
  margin-left: auto;
}

.am-version-hint {
  color: var(--wb-fg-3,var(--text-3));
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: 12px;
  margin-left: auto;
}

@keyframes am-spin {
  to {
    transform: rotate(1turn);
  }
}

.am-spin {
  animation: am-spin .9s linear infinite;
}
</style>

<style>
.am-wb-menu {
  width: 268px;
}
</style>
