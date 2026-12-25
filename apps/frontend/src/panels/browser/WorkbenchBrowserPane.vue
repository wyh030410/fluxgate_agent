<script setup lang="ts">
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, CopyIcon, ExternalLinkIcon, GlobeIcon, HandIcon, LockIcon, PlusIcon, RotateCwIcon, ShieldCheckIcon, TriangleAlertIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import WbInputGroup from "@/shared/WbInputGroup.vue";
import { fn_Fxe, fn_Lxe2, fn_Mxe2, fn_Nxe2, fn_Uxe2, fn_errorsLimit, fn_jxe, isFailed } from "@/shared/lib/planErrors.js";
import { useComputerUse } from "@/shared/lib/computerUseApi.js";
import { offerPaneStatus } from "@/workbench/lib/paneStatus.js";
import WorkbenchBrowserMenu from "@/panels/browser/WorkbenchBrowserMenu.vue";
import WorkbenchBrowserPopupBar from "@/panels/browser/WorkbenchBrowserPopupBar.vue";
import WorkbenchBrowserSurface from "@/panels/browser/WorkbenchBrowserSurface.vue";
import WorkbenchDevServersMenu from "@/panels/browser/WorkbenchDevServersMenu.vue";
import WorkbenchElementPicker from "@/panels/browser/WorkbenchElementPicker.vue";
import BrowserNightSky from "@/panels/browser/BrowserNightSky.vue";
import BrowserProblem from "@/panels/browser/BrowserProblem.vue";
import BrowserStart from "@/panels/browser/BrowserStart.vue";
import { PAGE_SIZES, sizeIdOf } from "@/panels/browser/pageSizes.js";
import PaneEmpty from "@/workbench/PaneEmpty.vue";

const props = defineProps({
  sessionId: {},
  active: {
    type: Boolean,
    default: true
  },
  servers: {
    default: () => []
  },
  serverEvents: {
    default: () => []
  },
  closable: {
    type: Boolean,
    default: false
  },
  remote: {
    type: Boolean,
    default: false
  },
  embedded: {
    type: Boolean,
    default: false
  },
  toolsTarget: {
    default: null
  }
});
const emit = defineEmits(['close', 'open-settings', 'open-sites']);
const {
  t
} = useI18n();
const computerUse = useComputerUse();
const computedValue = computed(() => computerUse.view(props.sessionId));
const computedValue2 = computed(() => fn_Lxe2(computedValue.value));
const computedValue3 = computed(() => fn_jxe(computedValue2.value));
const settings = computed(() => computerUse.store.settings);
const text = computed(() => settings.value.keepCookies && !props.remote ? t('workbench.browser.cleanProfileKeptHint') : t('workbench.browser.cleanProfileHint'));
const computedValue4 = computed(() => /^https:\/\//i.test(computedValue2.value?.url ?? ''));
// A page size that Claude (preview_resize) or the user chose; the page is made smaller until it fits.
const viewport = computed(() => {
  const size = computedValue2.value?.viewport;
  return size ? `${size.width}×${size.height}` : null;
});
const shrunk = computed(() => {
  const scale = computedValue2.value?.viewport?.scale ?? 1;
  return scale < 0.995 ? `${Math.round(scale * 100)}%` : '';
});
const sizeId = computed(() => sizeIdOf(computedValue2.value?.viewport));
const problem = computed(() => !!computedValue2.value && !!(computedValue2.value.error || computedValue2.value.crashed));
const starting = computed(() => !computedValue3.value && !problem.value);
// The start page has an address field of its own; the bar is there only for the way back.
const barShown = computed(() => !starting.value || !!computedValue2.value?.canGoBack || !!computedValue2.value?.canGoForward);
const startRef = ref(null);
const copied = ref(false);
let copiedTimer = null;
async function copyAddress() {
  try {
    await navigator.clipboard.writeText(computedValue2.value.url);
  } catch {
    return;
  }
  copied.value = true;
  clearTimeout(copiedTimer);
  copiedTimer = setTimeout(() => {
    copied.value = false;
  }, 1600);
}
async function chooseSize(id) {
  const tab = computedValue2.value,
    item = PAGE_SIZES.find(size => size.id === id);
  if (!tab || !item) return;
  fn4(item.size ? await computerUse.setSize(props.sessionId, tab.tabId, item.size) : await computerUse.tab('resetSize', props.sessionId, tab.tabId));
}
/** The open page is in sight when there are more tabs than fit. */
watch(() => [computedValue.value.activeTabId, computedValue.value.tabs.length], () => nextTick(() => {
  tablistEl.value?.querySelector('.is-active')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}));
const state = ref(null);
const open = ref(false);
const tablistEl = ref(null);
const addressEl = ref(null);
const state2 = ref('');
const state3 = ref(false);
const state4 = ref('');
const set2 = new Set(['invalid', 'too_long', 'scheme', 'credentials', 'host_owned']);
const computedValue5 = computed(() => {
  const notice = computedValue.value.notice;
  if (!notice) return '';
  const reason = set2.has(notice.reason) ? t(`workbench.browser.errors.${notice.reason}`) : t(`workbench.browser.notice.${notice.reason}`);
  return t('workbench.browser.blocked', {
    reason
  });
});
function fn() {
  state2.value = fn_Fxe(computedValue2.value);
  state4.value = '';
  addressEl.value?.blur();
}
function handleFocus(arg) {
  state3.value = true;
  arg.target.select();
}
function fn2() {
  nextTick(() => {
    if (startRef.value) return startRef.value.focus();
    addressEl.value?.focus();
    addressEl.value?.select();
  });
}
watch(() => [props.sessionId, computedValue2.value?.tabId, computedValue2.value?.url], () => {
  if (!state3.value) {
    state2.value = fn_Fxe(computedValue2.value);
  }
}, {
  immediate: true
});
watch(() => props.sessionId, () => {
  state4.value = '';
  state.value = null;
  open.value = false;
  fn3();
});
let value = null;
watch(state, arg => {
  if (value) {
    clearTimeout(value);
  }
  value = arg && !arg.error ? setTimeout(() => {
    state.value = null;
  }, 6000) : null;
});
async function fn3() {
  await computerUse.refresh(props.sessionId);
}
function fn4(arg) {
  state4.value = isFailed(arg) ? t(`workbench.browser.${fn_errorsLimit(arg)}`) : '';
}
let value2 = null;
watch(() => computedValue.value.notice?.at, arg => {
  if (value2 && clearTimeout(value2), value2 = null, !arg) return;
  const sessionId2 = props.sessionId;
  value2 = setTimeout(() => {
    if (computerUse.view(sessionId2).notice?.at === arg) {
      computerUse.dismissNotice(sessionId2);
    }
  }, 8000);
});
async function fn5() {
  const sessionId2 = props.sessionId,
    value4 = state2.value.trim();
  if (!value4) return;
  const value5 = computedValue2.value,
    value6 = value5 ? await computerUse.navigate(sessionId2, value5.tabId, value4) : await computerUse.open(sessionId2, value4, {
      remote: props.remote
    });
  fn4(value6);
  if (!isFailed(value6)) {
    state3.value = false;
    addressEl.value?.blur();
  }
}
async function handleOpen(arg) {
  const value4 = await computerUse.open(props.sessionId, arg, {
    reuse: true,
    remote: props.remote
  });
  fn4(value4);
}
async function handleClick() {
  fn4(await computerUse.open(props.sessionId, 'about:blank', {
    remote: props.remote
  }));
  fn2();
}
function fn6(text2, error = false) {
  state.value = {
    text: text2,
    error
  };
}
async function handleAction(arg) {
  if (state.value = null, arg === 'keep-cookies') {
    if (props.remote) return;
    const value4 = await computerUse.updateSettings({
      keepCookies: !settings.value.keepCookies
    });
    if (isFailed(value4)) {
      fn6(t(`workbench.browser.${fn_errorsLimit(value4)}`), true);
    } else {
      fn6(value4.settings.keepCookies ? t('workbench.browser.menu.keepCookiesOn') : t('workbench.browser.menu.keepCookiesOff'));
    }
  } else if (arg === 'builtin-links') {
    const value4 = await computerUse.updateSettings({
      openLinksIn: settings.value.openLinksIn === 'builtin' ? 'system' : 'builtin'
    });
    if (isFailed(value4)) {
      fn6(t(`workbench.browser.${fn_errorsLimit(value4)}`), true);
    }
  } else if (arg === 'open-external') {
    const value4 = computedValue2.value;
    if (!value4 || !fn_Uxe2(value4)) return;
    const value5 = await computerUse.openExternal(value4.url);
    fn6(isFailed(value5) ? t(`workbench.browser.${fn_errorsLimit(value5)}`) : t('workbench.browser.menu.openedExternal'), isFailed(value5));
  } else if (arg.startsWith('size:')) {
    await chooseSize(arg.slice(5));
  } else if (arg === 'sites') {
    emit('open-sites');
  } else {
    if (arg === 'clear-data') {
      open.value = true;
    }
  }
}
async function handleConfirm() {
  open.value = false;
  const value4 = await computerUse.clearData();
  fn6(isFailed(value4) ? t(`workbench.browser.${fn_errorsLimit(value4)}`) : t('workbench.browser.clear.done'), isFailed(value4));
}
async function handleAction2(arg, arg2) {
  const value4 = await computerUse.popup(arg, props.sessionId, arg2);
  if (isFailed(value4) && value4.error !== 'NOT_FOUND') {
    fn6(t(`workbench.browser.${fn_errorsLimit(value4)}`), true);
  }
}
function fn7(arg) {
  computerUse.tab('activate', props.sessionId, arg);
}
function fn8(arg) {
  computerUse.tab('close', props.sessionId, arg);
}
function fn9(arg) {
  const value4 = computedValue2.value;
  if (value4) {
    computerUse.tab(arg, props.sessionId, value4.tabId);
  }
}
function handleKeydown(arg) {
  const tabs = computedValue.value.tabs;
  if (!tabs.length) return;
  const value4 = Array.from(tablistEl.value?.querySelectorAll('[role="tab"]') ?? []),
    index = tabs.findIndex(tab => tab.tabId === computedValue.value.activeTabId);
  let value5 = -1;
  if (arg.key === 'ArrowRight') {
    value5 = (index + 1) % tabs.length;
  } else {
    if (arg.key === 'ArrowLeft') {
      value5 = (index - 1 + tabs.length) % tabs.length;
    } else {
      if (arg.key === 'Home') {
        value5 = 0;
      } else {
        if (arg.key === 'End') {
          value5 = tabs.length - 1;
        }
      }
    }
  }
  if (value5 >= 0 && tabs[value5]) {
    arg.preventDefault();
    fn7(tabs[value5].tabId);
    nextTick(() => value4[value5]?.focus());
  }
}
function handleKeydown2(arg) {
  const ctrlKey = arg.ctrlKey || arg.metaKey;
  if (arg.ctrlKey && arg.key === 'Tab') {
    const value4 = fn_Mxe2(computedValue.value, arg.shiftKey ? -1 : 1);
    if (value4) {
      arg.preventDefault();
      fn7(value4);
    }
  } else {
    if (ctrlKey && !arg.shiftKey && arg.key.toLowerCase() === 'l') {
      arg.preventDefault();
      fn2();
    } else {
      if (arg.key === 'F5' || ctrlKey && arg.key.toLowerCase() === 'r') {
        arg.preventDefault();
        fn9('reload');
      }
    }
  }
}
// The open page, for the card while the panel is minimised.
let withdrawStatus = null;
watch(() => props.sessionId, sessionId2 => {
  withdrawStatus?.();
  withdrawStatus = offerPaneStatus(sessionId2, 'browser', () => computedValue2.value ? fn_Nxe2(computedValue2.value, t('workbench.browser.newTab')) : '');
}, {
  immediate: true
});
let value3 = null;
onMounted(() => {
  fn3();
  value3 = computerUse.onSignal(arg => {
    arg.type !== 'shortcut' || arg.sessionId !== props.sessionId || (arg.action === 'focus-address' ? fn2() : arg.action === 'new-tab' && handleClick());
  });
});
onBeforeUnmount(() => {
  clearTimeout(copiedTimer);
  withdrawStatus?.();
  value3?.();
  if (value2) {
    clearTimeout(value2);
  }
  if (value) {
    clearTimeout(value);
  }
});
</script>

<template>
  <section
    class="wb-browser"
    :class="{ 'is-embedded': embedded }"
    :aria-label="t('workbench.browser.title')"
    @keydown="handleKeydown2"
  >
    <div v-if="!computerUse.available" class="wb-browser__state">
      <PaneEmpty art="moon" :title="t('workbench.browser.unavailable')" />
    </div>
    <div v-else-if="!settings.enabled" class="wb-browser__state" role="status">
      <PaneEmpty
        art="moon"
        :title="t('workbench.browser.disabled.title')"
        :description="t('workbench.browser.disabled.body')"
      >
        <template #action>
          <WbButton variant="outline" size="sm" @click="emit('open-settings')">{{ t('workbench.browser.disabled.openSettings') }}</WbButton>
          <WbButton v-if="closable &amp;&amp; !embedded" variant="ghost" size="sm" @click="emit('close')">{{ t('workbench.browser.closePane') }}</WbButton>
        </template>
      </PaneEmpty>
    </div>
    <template v-else>
      <div class="wb-browser__tabs" :class="{ 'has-tabs': computedValue.tabs.length }">
        <div
          v-if="computedValue.tabs.length"
          ref_key="tablistEl"
          ref="tablistEl"
          class="wb-browser__tablist"
          role="tablist"
          :aria-label="t('workbench.browser.tabs')"
          data-scrolls-sideways=""
          @keydown="handleKeydown"
          @wheel="event => { if (!event.deltaX) event.currentTarget.scrollLeft += event.deltaY; }"
        >
          <div
            v-for="tab in computedValue.tabs"
            :key="tab.tabId"
            class="wb-browser__tab"
            :class="{ 'is-active': tab.tabId === computedValue.activeTabId }"
          >
            <WbTooltip :text="tab.url === 'about:blank' ? t('workbench.browser.newTab') : tab.url">
              <button
                type="button"
                class="wb-browser__tab-btn"
                role="tab"
                :aria-selected="tab.tabId === computedValue.activeTabId"
                :tabindex="tab.tabId === computedValue.activeTabId ? 0 : -1"
                @click="fn7(tab.tabId)"
                @auxclick.middle.prevent="fn8(tab.tabId)"
              >
                <WbSpinner v-if="tab.loading" :size="16" class="wb-browser__tab-icon" />
                <TriangleAlertIcon v-else-if="tab.error || tab.crashed" :size="16" :stroke-width="1.75" class="wb-browser__tab-icon is-error" aria-hidden="true" />
                <img v-else-if="tab.favicon" class="wb-browser__tab-icon" :src="tab.favicon" alt="" data-testid="browser-tab-icon">
                <GlobeIcon v-else :size="16" :stroke-width="1.75" class="wb-browser__tab-icon" aria-hidden="true" />
                <span class="wb-browser__tab-label">{{ fn_Nxe2(tab, t('workbench.browser.newTab')) }}</span>
              </button>
            </WbTooltip>
            <WbTooltip :text="t('workbench.browser.closeTab')">
              <button
                type="button"
                class="wb-browser__icon wb-browser__tab-close"
                :aria-label="t('workbench.browser.closeTab')"
                @click.stop="fn8(tab.tabId)"
              >
                <XIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
              </button>
            </WbTooltip>
          </div>
        </div>
        <WbTooltip v-if="computedValue.tabs.length" :text="t('workbench.browser.newTab')">
          <button
            type="button"
            class="wb-browser__icon"
            :aria-label="t('workbench.browser.newTab')"
            data-testid="browser-new-tab"
            @click="handleClick"
          >
            <PlusIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
          </button>
        </WbTooltip>
        <div class="wb-browser__tools">
          <WbTooltip :text="text">
            <span class="wb-browser__profile">
              <ShieldCheckIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
              <span class="wb-browser__profile-label">{{ t('workbench.browser.cleanProfile') }}</span>
            </span>
          </WbTooltip>
          <WorkbenchElementPicker
            :disabled="!active || !computedValue2 || computedValue2.loading || !!computedValue2.error || computedValue2.crashed || computedValue2.url === 'about:blank'"
          />
          <WorkbenchDevServersMenu :session-id="sessionId" :server-events="serverEvents" @open="handleOpen" />
          <WorkbenchBrowserMenu
            :settings="settings"
            :remote="remote"
            :can-open-externally="fn_Uxe2(computedValue2)"
            :size="computedValue3 ? sizeId : undefined"
            @action="handleAction"
          />
          <WbTooltip v-if="closable &amp;&amp; !embedded" :text="t('workbench.browser.closePane')">
            <button
              type="button"
              class="wb-browser__icon"
              :aria-label="t('workbench.browser.closePane')"
              @click="emit('close')"
            >
              <XIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
        </div>
      </div>
      <div v-if="barShown" class="wb-browser__bar-wrap">
        <form class="wb-browser__bar" @submit.prevent="fn5">
          <WbTooltip :text="t('workbench.browser.back')">
            <span class="wb-browser__btn-wrap">
              <button
                type="button"
                class="wb-browser__icon"
                :disabled="!computedValue2?.canGoBack"
                :aria-label="t('workbench.browser.back')"
                @click="fn9('back')"
              >
                <ArrowLeftIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
              </button>
            </span>
          </WbTooltip>
          <WbTooltip :text="t('workbench.browser.forward')">
            <span class="wb-browser__btn-wrap">
              <button
                type="button"
                class="wb-browser__icon"
                :disabled="!computedValue2?.canGoForward"
                :aria-label="t('workbench.browser.forward')"
                @click="fn9('forward')"
              >
                <ArrowRightIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
              </button>
            </span>
          </WbTooltip>
          <WbTooltip v-if="computedValue2?.loading" :text="t('workbench.browser.stop')">
            <button
              type="button"
              class="wb-browser__icon"
              :aria-label="t('workbench.browser.stop')"
              @click="fn9('stop')"
            >
              <XIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
          <WbTooltip v-else :text="t('workbench.browser.reload')">
            <span class="wb-browser__btn-wrap">
              <button
                type="button"
                class="wb-browser__icon"
                :disabled="!computedValue2 || starting"
                :aria-label="t('workbench.browser.reload')"
                @click="fn9('reload')"
              >
                <RotateCwIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
              </button>
            </span>
          </WbTooltip>
          <WbInputGroup class="wb-browser__address-group" size="sm" :invalid="!!state4">
            <input
              ref_key="addressEl"
              ref="addressEl"
              v-model="state2"
              class="wb-input wb-browser__address"
              type="text"
              inputmode="url"
              spellcheck="false"
              autocomplete="off"
              :aria-label="t('workbench.browser.address')"
              :placeholder="t('workbench.browser.addressPlaceholder')"
              :aria-invalid="!!state4"
              @focus="handleFocus"
              @blur="state3 = false"
              @keydown.esc.prevent="fn"
            >
            <template #prefix>
              <LockIcon
                v-if="computedValue4"
                :size="16"
                :stroke-width="1.75"
                class="wb-browser__scheme-icon is-secure"
                aria-hidden="true"
              />
              <GlobeIcon
                v-else
                :size="16"
                :stroke-width="1.75"
                class="wb-browser__scheme-icon"
                aria-hidden="true"
              />
            </template>
            <template v-if="!starting" #suffix>
              <WbTooltip :text="t(copied ? 'workbench.browser.copied' : 'workbench.browser.copyAddress')">
                <button
                  type="button"
                  class="wb-input-group__icon-btn"
                  :aria-label="t(copied ? 'workbench.browser.copied' : 'workbench.browser.copyAddress')"
                  data-testid="browser-copy-address"
                  @click="copyAddress"
                >
                  <CheckIcon v-if="copied" :size="16" :stroke-width="2" class="wb-browser__done" aria-hidden="true" />
                  <CopyIcon v-else :size="16" :stroke-width="1.85" aria-hidden="true" />
                </button>
              </WbTooltip>
            </template>
          </WbInputGroup>
          <WbTooltip v-if="fn_Uxe2(computedValue2)" :text="t('workbench.browser.menu.openExternal')">
            <button
              type="button"
              class="wb-browser__icon wb-browser__roomy"
              :aria-label="t('workbench.browser.menu.openExternal')"
              data-testid="browser-open-external"
              @click="handleAction('open-external')"
            >
              <ExternalLinkIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </WbTooltip>
          <div v-if="computedValue3" class="wb-browser__sizes wb-browser__roomy" role="group" :aria-label="t('workbench.browser.size.label')">
            <WbTooltip v-for="item in PAGE_SIZES" :key="item.id" :text="t(`workbench.browser.size.${item.id}`)">
              <button
                type="button"
                class="wb-browser__size"
                :aria-label="t(`workbench.browser.size.${item.id}`)"
                :aria-pressed="sizeId === item.id"
                :data-page-size="item.id"
                @click="chooseSize(item.id)"
              >
                <component :is="item.icon" :size="18" :stroke-width="1.75" aria-hidden="true" />
              </button>
            </WbTooltip>
          </div>
        </form>
        <div v-if="computedValue2?.loading" class="wb-browser__progress" role="progressbar" :aria-label="t('workbench.browser.loading')" data-testid="browser-progress"><span /></div>
      </div>
      <WbAlert v-if="state4" variant="error" dismissible="" class="wb-browser__alert" @dismiss="state4 = ''">{{ state4 }}</WbAlert>
      <WbAlert
        v-else-if="computedValue5"
        variant="info"
        dismissible=""
        class="wb-browser__alert"
        @dismiss="computerUse.dismissNotice(sessionId)"
      >{{ computedValue5 }}</WbAlert>
      <WbAlert
        v-else-if="state"
        :variant="state.error ? 'error' : 'info'"
        dismissible=""
        class="wb-browser__alert"
        @dismiss="state = null"
      >{{ state.text }}</WbAlert>
      <WbAlert
        v-if="computedValue.takeover"
        variant="warning"
        dismissible=""
        class="wb-browser__alert"
        @dismiss="computerUse.dismissTakeover(sessionId)"
      ><template #icon>
          <HandIcon :size="15" :stroke-width="1.75" />
        </template><template #title>{{ t('workbench.browser.takeover.title') }}</template> {{ t(`workbench.browser.takeover.${computedValue.takeover.kind}`, { site: computedValue.takeover.site ?? '' }) }}</WbAlert>
      <WorkbenchBrowserPopupBar :popups="computedValue.popups" @action="handleAction2" />
      <div class="wb-browser__body">
        <div v-if="computedValue3" class="wb-browser__stage">
          <BrowserNightSky v-if="viewport" sky-only />
          <div v-if="viewport" class="wb-browser__given">
            <WbTooltip :text="t('workbench.browser.viewport', { size: viewport })">
              <button
                type="button"
                class="wb-browser__viewport"
                data-testid="browser-viewport"
                :aria-label="t('workbench.browser.viewport', { size: viewport })"
                @click="fn9('resetSize')"
              >
                {{ viewport }}
                <XIcon :size="12" :stroke-width="1.75" aria-hidden="true" />
              </button>
            </WbTooltip>
            <span v-if="shrunk" class="wb-browser__shrunk">{{ t('workbench.browser.size.shrunk', { percent: shrunk }) }}</span>
          </div>
          <WorkbenchBrowserSurface :session-id="sessionId" :visible="active" />
        </div>
        <BrowserProblem v-else-if="problem" :tab="computedValue2" @retry="fn9('reload')" />
        <BrowserStart
          v-else
          :key="computedValue2?.tabId ?? ''"
          ref="startRef"
          v-model:address="state2"
          :session-id="sessionId"
          :servers="servers"
          :recent="computedValue.recent"
          :invalid="!!state4"
          @go="fn5"
          @open="handleOpen"
          @reset="fn"
          @editing="state3 = $event"
        />
      </div>
      <WbAlertDialog
        :open="open"
        :title="t('workbench.browser.menu.clearData')"
        :description="t('workbench.browser.clear.confirm')"
        :confirm-label="t('workbench.browser.clear.action')"
        :cancel-label="t('workbench.browser.clear.cancel')"
        destructive=""
        @confirm="handleConfirm"
        @cancel="open = false"
        @update:open="$event || (open = false);"
      />
    </template>
  </section>
</template>

<style scoped>
.wb-browser {
  background: var(--wb-bg-surface);
  color: var(--wb-fg-1);
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  font-family: var(--font-body,system-ui,sans-serif);
  height: 100%;
  min-height: 180px;
  min-width: 0;
}

/* The pages at the left, what can be done with them at the right. */
.wb-browser__tools {
  align-items: center;
  display: flex;
  flex: none;
  gap: 2px;
  margin-left: auto;
}

.wb-browser__tabs:not(.has-tabs) .wb-browser__tools {
  flex: 1 1 auto;
}

.wb-browser__tabs:not(.has-tabs) .wb-browser__profile {
  margin-right: auto;
}

.wb-browser__tabs {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  flex-shrink: 0;
  gap: 4px;
  height: 40px;
  min-width: 0;
  padding: 0 8px;
}

.wb-browser__tablist {
  align-items: center;
  display: flex;
  gap: 4px;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.wb-browser__tab {
  align-items: center;
  border-radius: var(--wb-radius-sm,8px);
  color: var(--wb-fg-3);
  display: inline-flex;
  flex: 0 1 auto;
  font-size: var(--wb-text-xs,12px);
  height: 32px;
  max-width: 190px;
  min-width: 72px;
  padding: 0;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out),color var(--wb-dur-fast,.12s) var(--wb-ease-out);
}

.wb-browser__tab:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-1);
}

.wb-browser__tab.is-active {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
  min-width: 108px;
}

.wb-browser__tab-btn {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,8px);
  color: inherit;
  cursor: pointer;
  display: inline-flex;
  flex: 1 1 auto;
  font: inherit;
  gap: 7px;
  height: 100%;
  min-width: 0;
  outline: none;
  padding: 0 4px 0 9px;
  text-align: left;
}

.wb-browser__tab-btn:focus-visible {
  box-shadow: inset 0 0 0 2px var(--wb-ring-border,var(--wb-primary));
}

.wb-browser__tab-icon {
  color: var(--wb-fg-3);
  flex: none;
  height: 16px;
  object-fit: contain;
  width: 16px;
}

.wb-browser__tab-icon.is-error {
  color: var(--wb-danger);
}

.wb-browser__tab-label {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-browser__icon.wb-browser__tab-close {
  border-radius: 6px;
  display: none;
  height: 24px;
  margin-right: 4px;
  width: 24px;
}

.wb-browser__tab:focus-within .wb-browser__tab-close,
.wb-browser__tab.is-active .wb-browser__tab-close,
.wb-browser__tab:hover .wb-browser__tab-close {
  display: inline-flex;
}

.wb-browser__profile {
  align-items: center;
  color: var(--wb-fg-3);
  display: inline-flex;
  flex: none;
  font-size: var(--wb-text-xs,12px);
  gap: 4px;
  padding: 0 6px;
  white-space: nowrap;
}

.wb-browser__btn-wrap,
.wb-browser__icon {
  align-items: center;
  display: inline-flex;
}

.wb-browser__icon {
  background: transparent;
  border-radius: var(--wb-radius-sm,6px);
  border: 0;
  color: var(--wb-fg-2);
  cursor: pointer;
  flex: none;
  height: 32px;
  justify-content: center;
  outline: none;
  padding: 0;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out),color var(--wb-dur-fast,.12s) var(--wb-ease-out),opacity var(--wb-dur-fast,.12s) var(--wb-ease-out);
  width: 32px;
}

.wb-browser__icon:hover:not(:disabled) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-browser__icon:focus-visible,
.wb-browser__size:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-browser__icon:disabled {
  cursor: default;
  opacity: var(--wb-disabled-opacity,.45);
}

.wb-browser__bar-wrap {
  flex-shrink: 0;
  position: relative;
}

.wb-browser__bar {
  align-items: center;
  display: flex;
  gap: 4px;
  height: 40px;
  padding: 0 8px;
  box-sizing: border-box;
}

.wb-browser__address-group {
  flex: 1 1 auto;
  height: 32px;
  margin: 0 4px;
  min-width: 0;
}

.wb-browser__sizes {
  background: var(--wb-bg-subtle);
  border-radius: var(--wb-radius-sm,8px);
  display: flex;
  flex: none;
  gap: 0;
  margin-left: 2px;
  padding: 0;
}

.wb-browser__size {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,8px);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-flex;
  height: 32px;
  justify-content: center;
  outline: none;
  padding: 0;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out),color var(--wb-dur-fast,.12s) var(--wb-ease-out);
  width: 32px;
}

/* Lying, it is told apart from the phone. */
.wb-browser__size[data-page-size=tablet] svg {
  transform: rotate(90deg);
}

.wb-browser__tab:has(.wb-browser__tab-btn:active) {
  background: var(--wb-bg-active);
}

.wb-browser__icon:active:not(:disabled),
.wb-browser__size:active {
  background: var(--wb-bg-active);
}

.wb-browser__size:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-browser__size[aria-pressed=true] {
  background: var(--wb-bg-active);
  color: var(--wb-primary);
}

.wb-browser__scheme-icon {
  color: var(--wb-fg-3);
}

.wb-browser__done,
.wb-browser__scheme-icon.is-secure {
  color: var(--wb-success);
}

.wb-browser__address {
  background: transparent;
  border: 0;
  color: var(--wb-fg-0);
  flex: 1 1 auto;
  font: var(--wb-text-xs,12px) var(--font-mono,ui-monospace,monospace);
  height: 30px;
  min-width: 0;
  outline: none;
  padding: 0 6px;
  text-overflow: ellipsis;
  width: 100%;
}

.wb-browser__address::placeholder {
  color: var(--wb-fg-3);
  font-family: var(--font-body,system-ui,sans-serif);
}

/* Blocks of pixels that run along the bottom of the bar. */
.wb-browser__progress {
  background: var(--wb-bg-active);
  bottom: 0;
  height: 3px;
  left: 0;
  overflow: hidden;
  pointer-events: none;
  position: absolute;
  right: 0;
}

.wb-browser__progress span {
  animation: wb-browser-run 1.6s steps(24) infinite;
  background: repeating-linear-gradient(90deg,var(--wb-primary) 0 9px,transparent 9px 12px);
  display: block;
  height: 100%;
  width: 40%;
}

@keyframes wb-browser-run {
  0% {
    transform: translate(-100%);
  }
  to {
    transform: translate(250%);
  }
}

.wb-browser__alert {
  border-left: 0;
  border-radius: 0;
  border-right: 0;
  border-top: 0;
}

.wb-browser__body {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  position: relative;
}

/* The page is a view of its own above the app, with round corners: the card shows around it. */
.wb-browser__stage {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  min-height: 0;
  padding: 0 8px 8px;
  position: relative;
}

.wb-browser__given {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  flex: none;
  font-size: var(--wb-text-xs,12px);
  gap: 8px;
  height: 36px;
  justify-content: center;
  position: relative;
}

.wb-browser__viewport {
  align-items: center;
  background: var(--wb-bg-popover);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-pill,9999px);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: inline-flex;
  flex: none;
  font: var(--wb-text-xs,12px) var(--font-mono,ui-monospace,monospace);
  gap: 6px;
  height: 28px;
  outline: none;
  padding: 0 8px 0 10px;
  white-space: nowrap;
}

.wb-browser__viewport:hover {
  border-color: var(--wb-border-hover);
  color: var(--wb-fg-0);
}

.wb-browser__viewport:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-browser__shrunk {
  white-space: nowrap;
}

.wb-browser__state {
  align-items: center;
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  justify-content: center;
  padding: 24px 16px;
}

@container (max-width: 640px) {
  .wb-browser__tabs.has-tabs .wb-browser__profile-label {
    display: none;
  }
}

@container (max-width: 400px) {
  .wb-browser__tabs.has-tabs .wb-browser__profile {
    display: none;
  }
}

/* What has no room in the bar is in the menu. */
@container (max-width: 459px) {
  .wb-browser__roomy {
    display: none;
  }
}

:global(html.lite) .wb-browser__progress span {
  animation-duration: 3.2s;
}

@media (prefers-reduced-motion:reduce) {
  .wb-browser__icon,
  .wb-browser__size,
  .wb-browser__tab {
    transition: none;
  }
  .wb-browser__progress span {
    animation: none;
    width: 100%;
  }
}
</style>
