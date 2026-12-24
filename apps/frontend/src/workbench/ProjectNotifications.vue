<script setup lang="ts">
import { BellIcon, BellOffIcon, CheckCheckIcon, CheckIcon, ChevronDownIcon, CircleAlertIcon, RotateCwIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbMenu from "@/shared/WbMenu.vue";
import WbEmpty from "@/shared/WbEmpty.vue";

const props = defineProps({
  accountId: {},
  projectId: {},
  unread: {},
  systemAllowed: {
    type: Boolean
  },
  mode: {},
  open: {
    type: Function
  },
  nativeStatus: {}
});
const emit = defineEmits(['mode', 'settings', 'openSession', 'acknowledge', 'retryNative']);
const {
  t
} = useI18n();
const list = ['off', 'session', 'project'];
const open2 = ref(false);
const computedValue = computed(() => props.unread.filter(item => item.accountId === props.accountId && item.projectId === props.projectId));
const computedValue2 = computed(() => {
  const map2 = new Map();
  for (const item of computedValue.value) {
    const value = map2.get(item.sessionId) ?? [];
    value.push(item.key);
    map2.set(item.sessionId, value);
  }
  return Array.from(map2.entries()).map(([sessionId, keys]) => ({
    sessionId,
    keys,
    count: keys.length
  })).reverse();
});
const state2 = ref(null);
const state3 = ref(null);
async function fn(value) {
  if (state2.value) return;
  const value2 = computedValue.value.filter(item => item.sessionId === value).map(item => item.key);
  if (state3.value = null, !props.open) {
    emit('openSession', value);
    return;
  }
  state2.value = value;
  let value3 = false;
  try {
    value3 = (await props.open(value)) === true;
  } catch {
    value3 = false;
  }
  state2.value = null;
  if (value3) {
    emit('acknowledge', value2);
  } else {
    state3.value = value;
  }
}
async function handleClick() {
  const value = computedValue.value.at(-1);
  if (value) {
    await fn(value.sessionId);
  }
}
function handleClick2() {
  if (computedValue.value.length) {
    emit('acknowledge', computedValue.value.map(item => item.key));
  }
}
function fn2(arg) {
  emit('mode', arg);
  open2.value = false;
}
</script>

<template>
  <div class="project-notices">
    <header class="pn-head">
      <div class="pn-head-title">
        <span class="pn-title">{{ t('workbenchSplit.notifications') }}</span>
        <WbBadge v-if="computedValue.length" variant="info" size="sm">{{ computedValue.length }}</WbBadge>
      </div>
      <div class="pn-head-actions">
        <WbMenu v-model:open="open2" align="end" side="bottom" :side-offset="4">
          <WbMenuItem v-for="item in list" :key="item" @select="fn2(item)"><template #icon>
              <CheckIcon v-if="mode === item" :size="13" :stroke-width="2" />
              <span v-else class="pn-check-spacer" />
            </template> {{ t(`workbenchSplit.delivery.${item}`) }}</WbMenuItem>
          <template #trigger>
            <button type="button" class="mode-trigger" :aria-label="t('workbenchSplit.notifications')">
              <span>{{ t(`workbenchSplit.delivery.${mode}`) }}</span>
              <ChevronDownIcon :size="13" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </template>
        </WbMenu>
        <WbButton v-if="computedValue.length" variant="ghost" size="xs" data-ack-all="" @click="handleClick2"><template #icon>
            <CheckCheckIcon :size="13" :stroke-width="1.75" />
          </template> {{ t('workbenchSplit.markAllRead') }}</WbButton>
      </div>
    </header>
    <div class="lines">
      <WbAlert v-if="!systemAllowed" variant="warning">
        <div class="pn-alert-row">
          <span>{{ t('workbenchSplit.osDenied') }}</span>
          <WbButton variant="outline" size="xs" data-settings="" @click="emit('settings')">{{ t('workbenchSplit.osSettings') }}</WbButton>
        </div>
        <template #icon>
          <BellOffIcon :size="14" :stroke-width="1.75" />
        </template>
      </WbAlert>
      <WbAlert
        v-if="systemAllowed &amp;&amp; nativeStatus === 'failed' &amp;&amp; computedValue.length"
        variant="error"
        data-native=""
      >
        <div class="pn-alert-row">
          <span>{{ t('workbenchSplit.nativeFailed') }}</span>
          <WbButton variant="outline" size="xs" @click="emit('retryNative')">{{ t('workbenchSplit.retry') }}</WbButton>
        </div>
        <template #icon>
          <CircleAlertIcon :size="14" :stroke-width="1.75" />
        </template>
      </WbAlert>
      <div v-if="computedValue.length" class="pn-summary" role="status">
        <span class="pn-summary-text">{{ t('workbenchSplit.pending', { count: computedValue.length }) }}</span>
        <WbButton
          variant="outline"
          size="xs"
          data-open=""
          :disabled="!!state2"
          :aria-busy="state2 ? 'true' : undefined"
          @click="handleClick"
        >{{ state2 ? t('workbenchSplit.opening') : t('workbenchSplit.openSession') }}</WbButton>
      </div>
      <ul v-if="computedValue2.length" class="pn-list">
        <li v-for="item in computedValue2" :key="item.sessionId" class="pn-item">
          <button type="button" class="pn-item-btn" :disabled="!!state2" @click="fn(item.sessionId)">
            <span class="pn-unread-dot" aria-hidden="true" />
            <span class="pn-item-label">{{ t('workbenchSplit.session') }} · {{ item.sessionId.slice(0, 8) }}</span>
            <WbBadge variant="neutral" size="sm">{{ item.count }}</WbBadge>
          </button>
        </li>
      </ul>
      <WbAlert
        v-if="state3 &amp;&amp; computedValue.some(item => item.sessionId === state3)"
        variant="error"
        data-failed=""
      >
        <div class="pn-alert-row">
          <span>{{ t('workbenchSplit.openFailed') }}</span>
          <WbButton variant="outline" size="xs" data-retry="" @click="handleClick"><template #icon>
              <RotateCwIcon :size="12" :stroke-width="1.75" />
            </template> {{ t('workbenchSplit.retry') }}</WbButton>
        </div>
        <template #icon>
          <CircleAlertIcon :size="14" :stroke-width="1.75" />
        </template>
      </WbAlert>
      <WbEmpty
        v-if="!computedValue.length &amp;&amp; systemAllowed"
        :description="t('workbenchSplit.empty')"
        class="pn-empty"
      >
        <template #icon>
          <BellIcon :size="18" :stroke-width="1.5" />
        </template>
      </WbEmpty>
    </div>
  </div>
</template>

<style scoped>
.project-notices {
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-xs,12px);
  gap: 10px;
  overflow-wrap: anywhere;
}

.pn-head {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
}

.pn-head-title {
  align-items: center;
  display: inline-flex;
  gap: 6px;
}

.pn-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
  font-weight: 600;
}

.pn-head-actions {
  gap: 6px;
}

.mode-trigger,
.pn-head-actions {
  align-items: center;
  display: inline-flex;
}

.mode-trigger {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-1);
  cursor: pointer;
  font: inherit;
  font-size: var(--wb-text-xs,12px);
  gap: 5px;
  height: 26px;
  outline: none;
  padding: 0 8px;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out),border-color var(--wb-dur-fast,.12s) var(--wb-ease-out);
}

.mode-trigger:hover {
  background: var(--wb-bg-hover);
  border-color: var(--wb-border-hover);
  color: var(--wb-fg-0);
}

.mode-trigger:focus-visible {
  box-shadow: var(--wb-ring);
}

.pn-check-spacer {
  display: inline-block;
  width: 13px;
}

.lines {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.pn-alert-row {
  flex-wrap: wrap;
}

.pn-alert-row,
.pn-summary {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.pn-summary {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  padding: 8px 10px;
}

.pn-summary-text {
  color: var(--wb-fg-1);
  font-weight: 500;
}

.pn-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  list-style: none;
  margin: 0;
  max-height: 180px;
  overflow-y: auto;
  padding: 0;
}

.pn-item-btn {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font: inherit;
  gap: 8px;
  min-height: 30px;
  outline: none;
  padding: 4px 8px;
  text-align: left;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out);
  width: 100%;
}

.pn-item-btn:hover:not(:disabled) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.pn-item-btn:focus-visible {
  box-shadow: var(--wb-ring);
}

.pn-item-btn:disabled {
  cursor: default;
  opacity: var(--wb-disabled-opacity,.5);
}

.pn-unread-dot {
  background: var(--wb-info);
  border-radius: 50%;
  flex-shrink: 0;
  height: 7px;
  width: 7px;
}

.pn-item-label {
  flex: 1;
  font-family: var(--font-mono,ui-monospace,monospace);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pn-empty {
  padding: 16px 8px;
}

@media (prefers-reduced-motion:reduce) {
  .mode-trigger,
  .pn-item-btn {
    transition: none;
  }
}
</style>

<style>
html.lite {
  transition: none;
}
</style>
