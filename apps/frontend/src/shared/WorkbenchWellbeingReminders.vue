<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import WbButton from "@/shared/WbButton.vue";

const workbenchHost = useWorkbenchHost();
const {
  t
} = useI18n();
const state4 = ref([]);
const disabled = ref(false);
const computedValue = computed(() => Number(workbenchHost.settings.value?.account['wellbeing.breakReminderMinutes'] ?? 0) > 0 || workbenchHost.settings.value?.account['wellbeing.lateNightReminder'] === true);
let value;
let count = 0;
let count2 = 0;
let value2 = false;
function fn() {
  count = Date.now();
}
async function fn2() {
  if (!computedValue.value || document.visibilityState === 'hidden') return;
  const value3 = count2;
  try {
    const value4 = await (document.hasFocus?.() !== false && Date.now() - count < 60000 ? workbenchHost.api.post('/settings-behaviors/wellbeing/heartbeat', {}) : workbenchHost.api.get('/settings-behaviors/wellbeing'));
    if (value3 === count2) {
      state4.value = (value4.due ?? []).filter(item => item.kind === 'break' || item.kind === 'late_night');
    }
  } catch {}
}
function fn3() {
  count2++;
  state4.value = [];
  clearInterval(value);
  !(!value2 || !computedValue.value) && (fn2(), value = setInterval2(() => {
    fn2();
  }, 60000));
}
async function fn4(kind) {
  if (disabled.value) return;
  disabled.value = true;
  const value3 = count2;
  try {
    await workbenchHost.api.post('/settings-behaviors/wellbeing/ack', {
      kind
    });
    if (value3 === count2) {
      state4.value = state4.value.filter(item => item.kind !== kind);
    }
  } catch {} finally {
    disabled.value = false;
  }
}
watch(() => [computedValue.value, workbenchHost.accountId.value], fn3);
onMounted(() => {
  value2 = true;
  window.addEventListener('pointerdown', fn);
  window.addEventListener('keydown', fn);
  document.addEventListener('visibilitychange', fn2);
  fn3();
});
onBeforeUnmount(() => {
  value2 = false;
  count2++;
  clearInterval(value);
  window.removeEventListener('pointerdown', fn);
  window.removeEventListener('keydown', fn);
  document.removeEventListener('visibilitychange', fn2);
});
</script>

<template>
  <aside v-if="state4.length" class="wb-wellbeing-notices" aria-live="polite">
    <div v-for="item in state4" :key="item.kind" class="wb-wellbeing-notice" :data-wellbeing="item.kind">
      <span class="wb-wellbeing-notice__text">{{ t(`wbInteg.${item.kind}`) }}</span>
      <WbButton variant="outline" size="xs" :disabled="disabled" @click="fn4(item.kind)">{{ t('wbInteg.dismiss') }}</WbButton>
    </div>
  </aside>
</template>

<style scoped>
.wb-wellbeing-notices {
  display: flex;
  flex-direction: column;
  gap: 8px;
  inset-block-end: 16px;
  inset-inline-end: 16px;
  max-width: calc(100vw - 32px);
  position: fixed;
  z-index: var(--wb-z-toast);
}

.wb-wellbeing-notice {
  align-items: center;
  background: var(--wb-bg-popover);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-lg);
  box-shadow: var(--wb-shadow-md);
  color: var(--wb-fg-1);
  display: flex;
  font-size: var(--wb-text-sm);
  gap: 12px;
  padding: 12px 14px;
}

.wb-wellbeing-notice__text {
  flex: 1;
  min-width: 0;
}
</style>

<style>
html[data-wb-mode=code] [data-sonner-toaster] {
  font-family: var(--font-body,system-ui,sans-serif);
  z-index: var(--wb-z-toast) !important;
  --normal-bg: var(--wb-bg-popover);
  --normal-border: var(--wb-border-control);
  --normal-text: var(--wb-fg-1);
  --border-radius: var(--wb-radius-lg);
}

html[data-wb-mode=code] [data-sonner-toaster][data-y-position=bottom] {
  bottom: max(120px,env(safe-area-inset-bottom));
}

html[data-wb-mode=code] [data-sonner-toast][data-styled=true] {
  background: var(--wb-bg-popover);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-lg);
  box-shadow: var(--wb-shadow-md);
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  gap: 10px;
  line-height: 1.4;
  padding: 12px 14px;
  position: relative;
}

html[data-wb-mode=code][data-theme=dark] [data-sonner-toast][data-styled=true] {
  background-clip: border-box;
}

html[data-wb-mode=code] [data-sonner-toast][data-styled=true]:before {
  border-radius: calc(var(--wb-radius-lg) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

html[data-wb-mode=code] [data-sonner-toast]:focus-visible {
  box-shadow: var(--wb-shadow-md),var(--wb-ring);
}

html[data-wb-mode=code] [data-sonner-toast] [data-title] {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 500;
}

html[data-wb-mode=code] [data-sonner-toast] [data-description] {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

html[data-wb-mode=code] [data-sonner-toast] [data-icon] {
  color: var(--wb-fg-2);
  height: var(--wb-icon);
  width: var(--wb-icon);
}

html[data-wb-mode=code] [data-sonner-toast][data-type=success] [data-icon] {
  color: var(--wb-success);
}

html[data-wb-mode=code] [data-sonner-toast][data-type=error] [data-icon] {
  color: var(--wb-danger);
}

html[data-wb-mode=code] [data-sonner-toast][data-type=warning] [data-icon] {
  color: var(--wb-warning);
}

html[data-wb-mode=code] [data-sonner-toast][data-type=info] [data-icon] {
  color: var(--wb-info);
}

html[data-wb-mode=code] [data-sonner-toast][data-styled=true] [data-button] {
  background: var(--wb-primary);
  border-radius: var(--wb-radius-sm);
  color: var(--wb-primary-fg);
  font-size: var(--wb-text-xs);
  font-weight: 500;
  height: var(--wb-h-xs);
  padding: 0 10px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
}

html[data-wb-mode=code] [data-sonner-toast][data-styled=true] [data-button]:hover {
  background: var(--wb-primary-hover);
}

html[data-wb-mode=code] [data-sonner-toast][data-styled=true] [data-button]:focus-visible {
  box-shadow: var(--wb-ring);
}

html[data-wb-mode=code] [data-sonner-toast][data-styled=true] [data-cancel] {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border-control);
  color: var(--wb-fg-1);
}

html[data-wb-mode=code] [data-sonner-toast][data-styled=true] [data-close-button] {
  background: var(--wb-bg-popover);
  border: 1px solid var(--wb-border-control);
  color: var(--wb-fg-3);
  height: 24px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: 24px;
}

html[data-wb-mode=code] [data-sonner-toast][data-styled=true] [data-close-button]:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

html[data-wb-mode=code] [data-sonner-toast][data-styled=true] [data-close-button]:focus-visible {
  box-shadow: var(--wb-ring);
}

html.lite[data-wb-mode=code] [data-sonner-toast],
html.lite[data-wb-mode=code] [data-sonner-toast] * {
  animation: none !important;
  transition: none !important;
}

html.lite[data-wb-mode=code] [data-sonner-toast][data-styled=true] {
  box-shadow: var(--wb-shadow-md);
}
</style>
