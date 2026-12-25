<script setup lang="ts">
import { BellRingIcon, InfoIcon, SettingsIcon, XIcon } from "lucide-vue-next";
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbBadge from "@/shared/WbBadge.vue";

const props = defineProps({
  notices: {},
  hints: {
    default: () => []
  },
  retryable: {
    type: Boolean,
    default: true
  },
  retrying: {},
  retryError: {},
  /** The session on the screen: its own notices do not offer to open it. */
  activeSessionId: {},
  /** As a line above the message box instead of a card over the page. */
  docked: {
    type: Boolean
  }
});
const emit = defineEmits(['openSession', 'dismiss', 'dismissHint', 'settings', 'retry']);
const {
  t,
  te
} = useI18n();
const state2 = ref([]);
watch(() => [...props.notices.map(notice => 'notice-' + notice.key), ...props.hints.map(hint => 'hint-' + hint.key)], arg => {
  const set21 = new Set(arg),
    value = state2.value.filter(item => set21.delete(item));
  state2.value = [...value, ...set21];
}, {
  immediate: true
});
const computedValue = computed(() => state2.value[0]);
const computedValue2 = computed(() => props.notices.find(notice => 'notice-' + notice.key === computedValue.value));
const computedValue3 = computed(() => props.hints.find(hint => 'hint-' + hint.key === computedValue.value));
const disabled = computed(() => !!computedValue2.value && (computedValue2.value.status === 'sending' || props.retrying === computedValue2.value.key));
const computedValue4 = computed(() => disabled.value ? t('workbenchPanels.retrying') : t(computedValue2.value?.status === 'unavailable' ? 'workbenchPanels.notificationUnavailable' : 'workbenchPanels.notificationFailed'));
const heading = computed(() => {
  const key = `workbenchPanels.notice.${computedValue2.value?.kind}`;
  return t(te(key) ? key : 'workbenchPanels.notice.taskDone');
});
const computedValue5 = computed(() => computedValue2.value ? [heading.value, computedValue2.value.title, computedValue4.value].join('. ') : computedValue3.value?.text ?? '');
</script>

<template>
  <div class="wb-notices" :class="{ 'is-docked': docked }" data-wb-toast="true" data-wb-overlay="false">
    <div role="status" aria-atomic="true" class="sr-only">{{ computedValue5 }}</div>
    <section v-if="computedValue2" :key="computedValue" class="wb-notice" :data-notice="computedValue2.key" :title="docked ? computedValue4 : undefined">
      <div class="wb-notice__head">
        <BellRingIcon :size="15" :stroke-width="1.75" class="wb-notice__icon" aria-hidden="true" />
        <strong class="wb-notice__title">{{ heading }}</strong>
        <WbBadge v-if="state2.length > 1" variant="neutral" size="sm" class="wb-notice__queue"> 1/{{ state2.length }}</WbBadge>
        <WbTooltip :text="t('workbenchPanels.dismiss')">
          <button
            class="icon"
            type="button"
            :aria-label="t('workbenchPanels.dismiss')"
            @click="emit('dismiss', computedValue2.key)"
          >
            <XIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
          </button>
        </WbTooltip>
      </div>
      <div class="wb-notice__body">
        <p class="wb-notice__session">{{ computedValue2.title }}</p>
        <p class="muted">{{ computedValue4 }}</p>
      </div>
      <p v-if="retryError === computedValue2.key" class="wb-notice__error" role="alert">{{ t('workbenchW3.notify.retryFailed') }}</p>
      <div class="actions">
        <WbButton v-if="computedValue2.sessionId !== activeSessionId" :variant="docked ? 'outline' : 'default'" size="xs" @click="emit('openSession', computedValue2.sessionId)">{{ t('workbenchPanels.openSession') }}</WbButton>
        <WbButton
          v-if="retryable &amp;&amp; computedValue2.status !== 'unavailable'"
          variant="outline"
          size="xs"
          data-notice-retry=""
          :disabled="disabled"
          :loading="disabled"
          @click="emit('retry', computedValue2.key)"
        >{{ t('workbenchPanels.retryNotification') }}</WbButton>
        <WbTooltip v-if="docked" :text="t('workbenchPanels.notificationSettings')">
          <button type="button" class="icon" :aria-label="t('workbenchPanels.notificationSettings')" data-notice-settings="" @click="emit('settings')">
            <SettingsIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
          </button>
        </WbTooltip>
        <WbButton v-else variant="ghost" size="xs" @click="emit('settings')">{{ t('workbenchPanels.notificationSettings') }}</WbButton>
      </div>
    </section>
    <section
      v-else-if="computedValue3"
      :key="computedValue"
      class="wb-notice wb-hint"
      data-testid="workbench-key-notice"
    >
      <InfoIcon :size="15" :stroke-width="1.75" class="wb-notice__icon" aria-hidden="true" />
      <span class="wb-hint__text">{{ computedValue3.text }}</span>
      <WbBadge v-if="state2.length > 1" variant="neutral" size="sm" class="wb-notice__queue"> 1/{{ state2.length }}</WbBadge>
      <WbTooltip :text="t('workbenchPanels.dismiss')">
        <button
          class="icon"
          type="button"
          :aria-label="t('workbenchPanels.dismiss')"
          @click="emit('dismissHint', computedValue3.key)"
        >
          <XIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
        </button>
      </WbTooltip>
    </section>
  </div>
</template>

<style scoped>
.wb-notices {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}

.wb-notice {
  animation: wb-notice-in var(--wb-dur-normal,.18s) var(--wb-ease-out);
  background: var(--wb-bg-popover);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-lg,10px);
  box-shadow: var(--wb-shadow-md);
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm,13px);
  line-height: 1.45;
  overflow-wrap: anywhere;
  padding: 12px 14px;
  position: relative;
}

.wb-notice:before {
  border-radius: calc(var(--wb-radius-lg, 10px) - 1px);
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

.wb-notice__head {
  align-items: center;
  display: flex;
  gap: 8px;
}

.wb-notice__icon {
  color: var(--wb-info);
  flex: none;
}

.wb-notice__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
  font-weight: 600;
}

.wb-notice__queue {
  font-variant-numeric: tabular-nums;
}

.wb-notice__body {
  margin-top: 4px;
}

.wb-notice__session {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
  margin: 0;
}

.wb-hint {
  align-items: center;
  display: flex;
  gap: 8px;
}

.wb-hint__text {
  flex: 1;
  min-width: 0;
}

.muted {
  color: var(--wb-fg-3);
  margin: 2px 0 0;
}

.muted,
.wb-notice__error {
  font-size: var(--wb-text-xs,12px);
}

.wb-notice__error {
  color: var(--wb-danger);
  margin: 6px 0 0;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}

.actions,
.icon {
  align-items: center;
}

.icon {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-3);
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
  height: 24px;
  justify-content: center;
  margin-left: auto;
  outline: none;
  padding: 0;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out),color var(--wb-dur-fast,.12s) var(--wb-ease-out);
  width: 24px;
}

.icon:hover:not(:disabled) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.icon:focus-visible {
  box-shadow: var(--wb-ring);
}

/* Docked: one line, or two where the buttons do not fit beside the name. What the card also explains is in its tooltip. */
.is-docked .wb-notice {
  align-items: center;
  box-shadow: none;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 8px;
  min-height: 40px;
  padding: 5px 40px 5px 12px;
}

.is-docked .wb-notice__head {
  flex: 0 0 auto;
}

.is-docked .actions .icon {
  margin: 0;
}

.is-docked .wb-notice__head .icon,
.is-docked .wb-hint > .icon {
  position: absolute;
  right: 8px;
  top: 7px;
}

.is-docked .wb-notice__body {
  flex: 1 1 56px;
  margin: 0;
  min-width: 0;
}

.is-docked .wb-notice__session {
  color: var(--wb-fg-2);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.is-docked .wb-notice__body .muted {
  display: none;
}

.is-docked .wb-notice__error {
  flex-basis: 100%;
  margin: 0;
  order: 1;
}

.is-docked .actions {
  flex-wrap: nowrap;
  margin-top: 0;
}

@keyframes wb-notice-in {
  0% {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (prefers-reduced-motion:reduce) {
  .wb-notice {
    animation: none;
  }
  .icon {
    transition: none;
  }
}

.sr-only {
  height: 1px;
  margin: -1px;
  overflow: hidden;
  padding: 0;
  position: absolute;
  width: 1px;
  clip: rect(0 0 0 0);
  border: 0;
  white-space: nowrap;
}
</style>
