<script lang="ts">
import { ArrowRightIcon } from "lucide-vue-next";
import { computed, onMounted, onUnmounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_Ud, fn_bn } from "@/vendor/nuxt.js";
import { fluxgate } from "@/shared/lib/collabConfig.js";
import WbButton from "@/shared/WbButton.vue";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { openSettings, revealSetting } from "@/shared/lib/settingsDialogState.js";
import FluxgateSplash from "@/shared/FluxgateSplash.vue";
import WbTooltip from "@/shared/WbTooltip.vue";

const const_V62 = `${fluxgate}/register`;
const SignUpText = 'Sign up';
const LogInText = 'Log in';
const const_TW2 = 320;
const const_xW = 1500;
const studioSplashDoneKey = 'studio:splash-done';
const studioWelcomeDismissedKey = 'studio:welcome-dismissed';
function fn_EW(arg) {
  return Array.isArray(arg) ? String(arg[0] ?? '').trim() : typeof arg == 'string' ? arg.trim() : '';
}
function fn_AW(arg) {
  if (arg.isChildWindow) return false;
  const value = fn_EW(arg.querySplash);
  return arg.isDev && value === 'force' ? true : arg.welcomeDismissed || arg.splashAlreadyDone ? false : !!(arg.hasDesktopBridge || arg.isDev && value === '1');
}
function fn_IW(arg) {
  return arg.skippedWelcome || arg.loggedIn ? 'enter-home' : arg.statusLoaded || arg.statusWaitTimedOut ? 'show-welcome' : 'wait-status';
}
function fn_PW(arg) {
  return arg.welcomeVisible && !!(arg.browserOffline || arg.statusFetchFailed || arg.gatewayUnreachable);
}
</script>

<script setup lang="ts">
const {
  t
} = useI18n();
const value = fn_Ud();
const value2 = fn_bn();
const {
  loggedIn,
  statusLoaded,
  statusFetchFailed,
  gatewayUnreachable,
  gatewayCertificate,
  loggingIn,
  startLogin: startLogin2,
  openUrl: openUrl2,
  refreshStatus: refreshStatus2,
  checkGatewayReachability: checkGatewayReachability2
} = useDesktopStatus();
const state4 = ref(false);
const state5 = ref(false);
const welcomeVisible = ref(false);
const statusWaitTimedOut = ref(false);
const welcomeDismissed = ref(false);
const browserOffline = ref(typeof navigator < 'u' ? navigator.onLine === false : false);
const signupBtnRef = ref(null);
const loginBtnRef = ref(null);
const websiteBtnRef = ref(null);
const certificateBtnRef = ref(null);
const offlineBtnRef = ref(null);
const computedValue = computed(() => fn_PW({
  welcomeVisible: welcomeVisible.value,
  browserOffline: browserOffline.value,
  statusFetchFailed: statusFetchFailed.value,
  gatewayUnreachable: gatewayUnreachable.value
}));
let value3 = null;
let value4 = null;
function fn(arg) {
  try {
    return sessionStorage.getItem(arg) === '1';
  } catch {
    return false;
  }
}
function fn2(arg, arg2 = '1') {
  try {
    sessionStorage.setItem(arg, arg2);
  } catch {}
}
function fn3(arg) {
  try {
    sessionStorage.removeItem(arg);
  } catch {}
}
function fn4() {
  if (value3) {
    clearTimeout(value3);
    value3 = null;
  }
}
function fn5() {
  if (value4) {
    clearTimeout(value4);
    value4 = null;
  }
}
function fn6() {
  if (value.query?.splash === undefined) return;
  const query = {
    ...value.query
  };
  delete query.splash;
  value2.replace({
    path: value.path,
    query,
    hash: value.hash
  });
}
function fn7() {
  if (typeof document > 'u') return;
  const activeElement = document.activeElement;
  if (activeElement instanceof HTMLElement && !activeElement.closest('[data-testid="startup-splash-overlay"]')) {
    activeElement.blur();
  }
}
function fn8() {
  fn4();
  fn5();
  fn2(studioSplashDoneKey);
  window.__fluxgateOpenOfficialSite?.close?.();
  state4.value = false;
  fn6();
}
function handleAfterLeave() {
  welcomeVisible.value = false;
  state5.value = false;
  statusWaitTimedOut.value = false;
}
function fn9() {
  if (!state4.value || !state5.value) return;
  const value5 = fn_IW({
    statusLoaded: statusLoaded.value,
    loggedIn: loggedIn.value,
    statusWaitTimedOut: statusWaitTimedOut.value,
    skippedWelcome: welcomeDismissed.value
  });
  if (value5 === 'enter-home') {
    fn5();
    fn8();
    return;
  }
  if (value5 === 'show-welcome') {
    fn5();
    if (!welcomeVisible.value) {
      welcomeVisible.value = true;
      fn7();
      checkGatewayReachability2();
    }
    return;
  }
  if (!value4) {
    value4 = setTimeout(() => {
      value4 = null;
      statusWaitTimedOut.value = true;
    }, const_xW);
  }
}
function fn10() {
  if (typeof window > 'u' || state4.value) return;
  const hasDesktopBridge = !!window.studioDesktop,
    isDev = false,
    splash = value.query?.splash,
    isChildWindow = !!value.query?.workbenchSession || /(?:^\?|&)workbenchSession=/.test(window.location.search);
  if (isDev && (splash === 'force' || Array.isArray(splash) && splash[0] === 'force')) {
    fn3(studioSplashDoneKey);
    fn3(studioWelcomeDismissedKey);
    welcomeDismissed.value = false;
  } else {
    welcomeDismissed.value = fn(studioWelcomeDismissedKey);
  }
  if (fn_AW({
    hasDesktopBridge,
    isDev,
    querySplash: splash,
    splashAlreadyDone: fn(studioSplashDoneKey),
    welcomeDismissed: welcomeDismissed.value,
    isChildWindow
  })) {
    if (hasDesktopBridge) {
      fn2(studioSplashDoneKey);
    }
    browserOffline.value = typeof navigator < 'u' ? navigator.onLine === false : false;
    if (statusLoaded.value) {
      refreshStatus2();
    }
    if (!loggedIn.value) {
      checkGatewayReachability2();
    }
    state4.value = true;
    welcomeVisible.value = false;
    state5.value = false;
    statusWaitTimedOut.value = false;
    fn4();
    fn5();
    value3 = setTimeout(() => {
      value3 = null;
      state5.value = true;
    }, const_TW2);
  }
}
function handleClick() {
  openUrl2(const_V62);
}
function handleClick2() {
  if (window.__fluxgateOpenOfficialSite) {
    window.__fluxgateOpenOfficialSite(() => openUrl2(fluxgate));
  } else {
    openUrl2(fluxgate);
  }
}
function handleClick3() {
  startLogin2();
}
function handleClick4() {
  welcomeDismissed.value = true;
  fn2(studioWelcomeDismissedKey);
  fn2(studioSplashDoneKey);
  fn8();
}
function openCertificates() {
  handleClick4();
  openSettings('wb-desktop');
  revealSetting('wb-network-authority-row');
}
function fn11(arg) {
  if (arg instanceof HTMLButtonElement) return arg;
  const $el = arg?.$el;
  return $el instanceof HTMLButtonElement ? $el : null;
}
function fn12() {
  const list = [];
  for (const item of [signupBtnRef.value, loginBtnRef.value, websiteBtnRef.value, certificateBtnRef.value, offlineBtnRef.value]) {
    const value5 = fn11(item);
    if (value5) {
      list.push(value5);
    }
  }
  return list;
}
function fn13(arg) {
  if (!(!state4.value || !welcomeVisible.value || loggingIn.value) && !arg.isComposing) {
    if (arg.key === 'Escape') {
      arg.preventDefault();
      handleClick4();
      return;
    }
    if (arg.key === 'Tab') {
      const value5 = fn12();
      if (value5.length === 0) return;
      arg.preventDefault();
      const value6 = typeof document < 'u' ? document.activeElement : null,
        value7 = value6 instanceof HTMLButtonElement ? value5.indexOf(value6) : -1;
      let value8;
      if (value7 === -1) {
        value8 = arg.shiftKey ? value5.length - 1 : 0;
      } else {
        if (arg.shiftKey) {
          value8 = (value7 - 1 + value5.length) % value5.length;
        } else {
          value8 = (value7 + 1) % value5.length;
        }
      }
      value5[value8]?.focus();
      return;
    }
    if (arg.key === 'Enter' && !arg.ctrlKey && !arg.metaKey && !arg.altKey && !arg.shiftKey) {
      const value5 = typeof document < 'u' ? document.activeElement : null;
      if (value5 instanceof HTMLElement && value5.closest('[data-testid="startup-splash-overlay"]') && (value5.tagName === 'BUTTON' || value5.tagName === 'INPUT')) return;
      arg.preventDefault();
      startLogin2();
    }
  }
}
function fn14() {
  browserOffline.value = true;
}
function fn15() {
  browserOffline.value = false;
  if (state4.value && !loggedIn.value) {
    checkGatewayReachability2();
  }
}
watch([state5, statusLoaded, loggedIn, statusWaitTimedOut, welcomeDismissed], () => {
  fn9();
});
onMounted(() => {
  if (typeof window < 'u') {
    window.addEventListener('keydown', fn13);
    window.addEventListener('offline', fn14);
    window.addEventListener('online', fn15);
  }
  fn10();
});
onUnmounted(() => {
  fn4();
  fn5();
  if (typeof window < 'u') {
    window.removeEventListener('keydown', fn13);
    window.removeEventListener('offline', fn14);
    window.removeEventListener('online', fn15);
  }
});
</script>

<template>
  <Transition name="splash-fade" @after-leave="handleAfterLeave">
    <div
      v-if="state4"
      class="studio-splash-overlay app-drag sh-no-lite-anim"
      :aria-hidden="welcomeVisible ? undefined : 'true'"
      data-testid="startup-splash-overlay"
    >
      <div class="splash-window-bar" aria-hidden="true">
        <span class="splash-window-inset-left app-no-drag" />
        <span class="splash-window-drag-spacer" />
        <span class="splash-window-inset-right app-no-drag" data-testid="splash-window-controls-reserve" />
      </div>
      <div class="splash-hero-group" data-testid="splash-hero-group">
        <div class="splash-brand-stage" data-testid="startup-splash-brand">
          <FluxgateSplash />
        </div>
        <div
          class="splash-actions-slot sh-no-lite-anim"
          :class="{ 'is-visible': welcomeVisible }"
          :aria-hidden="welcomeVisible ? undefined : 'true'"
          data-testid="splash-welcome-actions"
        >
          <div class="splash-pill-row" data-testid="splash-pill-row">
            <WbButton
              ref_key="signupBtnRef"
              ref="signupBtnRef"
              variant="ghost"
              class="splash-pill-btn splash-signup-btn app-no-drag sh-no-lite-anim"
              :tabindex="welcomeVisible ? 0 : -1"
              data-testid="splash-signup-btn"
              @click="handleClick"
            >
              <span class="splash-pill-label">{{ SignUpText }}</span>
              <span class="splash-pill-circle sh-no-lite-anim" aria-hidden="true">
                <ArrowRightIcon :size="17" :stroke-width="2" />
              </span>
            </WbButton>
            <WbTooltip text="">
              <WbButton
                ref_key="loginBtnRef"
                ref="loginBtnRef"
                variant="ghost"
                class="splash-pill-btn splash-login-btn app-no-drag sh-no-lite-anim"
                :class="{ 'is-pending': loggingIn }"
                :tabindex="welcomeVisible ? 0 : -1"
                :aria-busy="loggingIn ? 'true' : undefined"
                data-testid="splash-login-btn"
                @click="handleClick3"
              >
                <span class="splash-pill-label">{{ LogInText }}</span>
                <span class="splash-pill-circle sh-no-lite-anim" aria-hidden="true">
                  <span v-if="loggingIn" class="splash-pill-spinner" data-testid="splash-login-spinner" />
                  <ArrowRightIcon v-else :size="17" :stroke-width="2" />
                </span>
              </WbButton>
            </WbTooltip>
          </div>
          <button
            ref_key="websiteBtnRef"
            ref="websiteBtnRef"
            type="button"
            class="splash-website-btn app-no-drag sh-no-lite-anim"
            :tabindex="welcomeVisible ? 0 : -1"
            data-testid="splash-website-btn"
            @click="handleClick2"
          >{{ t('shell.splash.openWebsite') }}</button>
        </div>
        <div
          v-if="welcomeVisible &amp;&amp; computedValue"
          class="splash-aux-slot"
          data-testid="splash-aux-slot"
        >
          <div class="splash-aux-row">
            <div v-if="gatewayCertificate" class="splash-aux-row splash-certificate" role="status" data-testid="splash-certificate">
              <span class="splash-aux-text">{{ t('shell.splash.certificate') }}</span>
              <button
                ref_key="certificateBtnRef"
                ref="certificateBtnRef"
                type="button"
                class="splash-aux-link app-no-drag sh-no-lite-anim"
                data-testid="splash-certificate-settings"
                @click="openCertificates"
              >{{ t('shell.splash.certificateSettings') }}</button>
            </div>
            <button
              v-if="computedValue"
              ref_key="offlineBtnRef"
              ref="offlineBtnRef"
              type="button"
              class="splash-aux-link app-no-drag sh-no-lite-anim"
              data-testid="splash-offline-enter-link"
              @click="handleClick4"
            >{{ t('shell.splash.offlineEnter') }}</button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.studio-splash-overlay {
  align-items: center;
  background: var(--sh-splash-bg,#fff);
  box-sizing: border-box;
  color: var(--sh-splash-fg,#0a0a0a);
  display: flex;
  flex-direction: column;
  inset: 0;
  justify-content: center;
  padding: 0 24px;
  pointer-events: auto;
  position: fixed;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  z-index: var(--wb-z-splash,300);
}

.splash-window-bar {
  align-items: stretch;
  display: flex;
  height: var(--titlebar-h,48px);
  left: 0;
  pointer-events: none;
  position: absolute;
  right: 0;
  top: 0;
}

.splash-window-inset-left {
  flex-shrink: 0;
  height: 100%;
  pointer-events: auto;
  width: var(--titlebar-controls-left,0);
}

.splash-window-drag-spacer {
  flex: 1;
  min-width: 0;
}

.splash-window-inset-right {
  flex-shrink: 0;
  height: 100%;
  pointer-events: auto;
  width: max(var(--titlebar-controls-w,0px),138px);
}

.splash-hero-group {
  max-width: 100%;
  position: relative;
  transform: translateY(-4vh);
}

.splash-brand-stage,
.splash-hero-group {
  align-items: center;
  display: flex;
  flex-direction: column;
}

.splash-brand-stage {
  justify-content: center;
}

.splash-actions-slot {
  align-items: center;
  display: flex;
  flex-direction: column;
  margin-top: clamp(24px,5vh,40px);
  opacity: 0;
  pointer-events: none;
  transform: translateY(6px);
  transition: opacity .22s var(--sh-ease),transform .22s var(--sh-ease),visibility 0s linear .22s;
  visibility: hidden;
}

.splash-actions-slot.is-visible {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(0);
  transition: opacity .22s var(--sh-ease),transform .22s var(--sh-ease),visibility 0s linear 0s;
  visibility: visible;
}

.splash-pill-row {
  display: flex;
  flex-direction: row;
  gap: 16px;
}

.splash-pill-btn,
.splash-pill-row {
  align-items: center;
  justify-content: center;
}

.splash-pill-btn {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--sh-splash-pill-bg);
  border: 1px solid var(--sh-splash-pill-border);
  border-radius: 999px;
  box-shadow: var(--sh-splash-pill-shadow);
  color: var(--sh-splash-pill-fg);
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
  height: 56px;
  padding: 0 54px;
  position: relative;
  transition: border-color .16s var(--sh-ease),box-shadow .16s var(--sh-ease),transform .14s var(--sh-ease);
  width: min(220px,calc(100vw - 48px));
}

.splash-pill-btn :deep(.wb-btn__content) {
  align-items: center;
  display: flex;
  gap: 0;
  height: 100%;
  justify-content: center;
  width: 100%;
}

.splash-pill-btn:hover {
  background: var(--sh-splash-pill-bg);
  border-color: var(--sh-splash-pill-border-hover);
  box-shadow: var(--sh-splash-pill-shadow-hover);
  color: var(--sh-splash-pill-fg);
  transform: translateY(-1px);
}

.splash-pill-btn:active {
  background: var(--sh-splash-pill-bg);
  transform: translateY(0) scale(.99);
}

.splash-pill-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--border-focus),var(--sh-splash-pill-shadow);
  outline: none;
}

.splash-pill-btn.is-pending {
  border-color: var(--sh-splash-pill-border-hover);
}

.splash-pill-label {
  color: var(--sh-splash-pill-fg);
  font-family: var(--font-serif);
  font-size: 16px;
  font-weight: 500;
  letter-spacing: .01em;
  line-height: 1;
  text-align: center;
  width: 100%;
}

.splash-pill-circle {
  align-items: center;
  background: var(--sh-splash-pill-circle-bg);
  border-radius: 999px;
  color: var(--sh-splash-pill-circle-fg);
  display: inline-flex;
  flex-shrink: 0;
  height: 40px;
  justify-content: center;
  position: absolute;
  right: 7px;
  top: 50%;
  transform: translateY(-50%);
  transition: transform .16s var(--sh-ease);
  width: 40px;
}

.splash-pill-circle svg {
  height: 17px;
  opacity: 1;
  width: 17px;
}

.splash-pill-btn:not(.is-pending):hover .splash-pill-circle {
  transform: translate(1.5px,-50%);
}

.splash-pill-spinner {
  animation: splash-pill-spin .8s linear infinite;
  border: 2px solid;
  border-radius: 50%;
  border-right: 2px solid transparent;
  box-sizing: border-box;
  height: 17px;
  width: 17px;
}

@keyframes splash-pill-spin {
  to {
    transform: rotate(1turn);
  }
}

.splash-website-btn {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: 1px solid var(--sh-splash-pill-border);
  border-radius: 999px;
  box-shadow: none;
  color: var(--sh-splash-pill-fg);
  cursor: pointer;
  display: inline-flex;
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 500;
  height: 44px;
  justify-content: center;
  line-height: 1;
  margin-top: 12px;
  padding: 0 20px;
  text-align: center;
  transition: border-color .16s var(--sh-ease),background-color .16s var(--sh-ease);
  width: min(456px,calc(100vw - 48px));
}

.splash-website-btn:hover {
  background: color-mix(in srgb,var(--sh-splash-fg) 4%,transparent);
  border-color: var(--sh-splash-pill-border-hover);
}

.splash-website-btn:active {
  background: color-mix(in srgb,var(--sh-splash-fg) 8%,transparent);
}

.splash-website-btn:focus-visible {
  box-shadow: 0 0 0 2px var(--border-focus);
  outline: none;
}

@media (max-width:520px) {
  .splash-pill-row {
    flex-direction: column;
    gap: 12px;
  }
  .splash-website-btn {
    width: min(220px,calc(100vw - 48px));
  }
}

.splash-aux-slot {
  flex-direction: column;
  gap: 8px;
  left: 50%;
  max-width: calc(100vw - 48px);
  position: absolute;
  top: calc(100% + 16px);
  transform: translate(-50%);
  width: -moz-max-content;
  width: max-content;
}

.splash-aux-row,
.splash-aux-slot {
  align-items: center;
  display: flex;
  justify-content: center;
}

.splash-aux-row {
  flex-wrap: wrap;
  gap: 6px 10px;
}

.splash-certificate {
  flex-basis: 100%;
}

.splash-aux-text {
  color: var(--text-3);
  font: 400 13px/1.4 var(--font-body);
}

.splash-aux-error {
  color: var(--wb-status-error,#dc2626);
  font: 400 13px/1.4 var(--font-body);
}

.splash-aux-link {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-3);
  cursor: pointer;
  font: 400 13px/1.4 var(--font-body);
  padding: 2px 8px;
  text-decoration: underline;
  text-underline-offset: 3px;
  transition: color .14s var(--sh-ease);
}

.splash-aux-link:hover {
  color: var(--text-0);
}

.splash-aux-link:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  color: var(--text-0);
  outline: none;
}

.splash-copy-fallback {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: min(456px,calc(100vw - 48px));
}

.splash-copy-fallback-hint {
  color: var(--text-3);
  font: 400 13px/1.4 var(--font-body);
}

.splash-copy-fallback-input {
  background: var(--sh-splash-pill-bg);
  border: 1px solid var(--sh-splash-pill-border);
  border-radius: 8px;
  box-sizing: border-box;
  color: var(--sh-splash-pill-fg);
  font: 400 13px/1 var(--font-mono,monospace);
  height: 30px;
  padding: 0 10px;
  width: 100%;
}

.splash-fade-leave-active {
  transition: opacity .25s ease-out;
}

.splash-fade-leave-to {
  opacity: 0;
}

.splash-fade-enter-from {
  opacity: 1;
}

:global(html[data-wb-mode=code][data-theme=dark]) {
  --sh-splash-bg: #171412;
}

:global(html.lite) {
  animation: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .splash-actions-slot,
  .splash-actions-slot.is-visible,
  .splash-aux-link,
  .splash-fade-leave-active,
  .splash-pill-btn,
  .splash-pill-circle,
  .splash-pill-spinner,
  .splash-website-btn {
    animation: none !important;
    transition: none !important;
  }
  .splash-pill-btn:not(.is-pending):hover .splash-pill-circle {
    transform: translateY(-50%);
  }
  .splash-actions-slot {
    transform: none;
  }
}
</style>
