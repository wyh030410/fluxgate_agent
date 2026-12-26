<script setup lang="ts">
import { ExternalLinkIcon, PlayIcon, ScrollTextIcon, ServerIcon, SquareIcon } from "lucide-vue-next";
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { api } from "@/shared/lib/api.js";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import WbPopover from "@/shared/WbPopover.vue";
import { fn_b4, fn_g4, fn_h4, fn_k4, fn_m4, fn_p4, fn_w4, fn_wh, workbenchPreviewServersText } from "@/workbench/lib/previewServers.js";
import { createWorkbenchToolsApi } from "@/workbench/lib/sessionFolders.js";

const props = defineProps({
  sessionId: {},
  serverEvents: {}
});
const emit = defineEmits(['open', 'logs']);
const {
  t
} = useI18n();
const value = workbenchPreviewServersText;
const workbenchToolsApi = createWorkbenchToolsApi(api);
const active = ref(false);
const state = ref(false);
const config = ref(null);
const servers = ref([]);
const state2 = ref(new Set());
const disabled = ref(false);
const disabled2 = ref(false);
const state3 = ref(null);
const state4 = ref(false);
const state5 = ref(null);
const computedValue = computed(() => fn_h4(config.value, servers.value));
const computedValue2 = computed(() => fn_m4(computedValue.value));
const computedValue3 = computed(() => fn_w4(config.value));
const computedValue4 = computed(() => config.value ? fn_wh(config.value) : []);
const computedValue5 = computed(() => computedValue.value.some(item => item.secretWarning));
async function fn() {
  state.value = true;
  try {
    const stateResult = await workbenchToolsApi.state(props.sessionId);
    config.value = stateResult.config;
    servers.value = stateResult.servers;
  } catch {} finally {
    state.value = false;
  }
}
function fn2(arg, arg2) {
  const set2 = new Set(state2.value);
  if (arg2) {
    set2.add(arg);
  } else {
    set2.delete(arg);
  }
  state2.value = set2;
}
function fn3(arg) {
  servers.value = [...servers.value.filter(server => server.name !== arg.name), arg];
}
async function fn4(arg) {
  state5.value = null;
  fn2(arg, true);
  try {
    fn3((await workbenchToolsApi.start(props.sessionId, arg)).server);
  } catch (error) {
    state5.value = error instanceof Error && error.message ? error.message : t(`${value}.error.actionFailed`);
  } finally {
    fn2(arg, false);
  }
}
async function fn5(arg) {
  state5.value = null;
  fn2(arg, true);
  try {
    fn3((await workbenchToolsApi.stop(props.sessionId, arg)).server);
  } catch (error) {
    state5.value = error instanceof Error && error.message ? error.message : t(`${value}.error.actionFailed`);
  } finally {
    fn2(arg, false);
  }
}
async function handleClick() {
  state5.value = null;
  disabled.value = true;
  try {
    for (const item of (await workbenchToolsApi.stopAll(props.sessionId)).stopped) {
      fn3(item);
    }
  } catch (error) {
    state5.value = error instanceof Error && error.message ? error.message : t(`${value}.error.actionFailed`);
  } finally {
    disabled.value = false;
  }
}
async function handleClick2() {
  state5.value = null;
  disabled2.value = true;
  try {
    const value2 = await workbenchToolsApi.detect(props.sessionId, true);
    config.value = value2.config;
    state3.value = fn_g4(value2.detection.kind, value2.written, value2.reason);
  } catch (error) {
    state5.value = error instanceof Error && error.message ? error.message : t(`${value}.error.actionFailed`);
  } finally {
    disabled2.value = false;
  }
}
async function handleUpdateModelValue(arg) {
  state5.value = null;
  state4.value = true;
  try {
    config.value = (await workbenchToolsApi.setAutoVerify(props.sessionId, arg)).config;
  } catch {
    state5.value = t(`${value}.error.actionFailed`);
    await fn();
  } finally {
    state4.value = false;
  }
}
watch(active, arg => {
  if (arg) {
    fn();
  }
});
watch(() => props.sessionId, () => {
  config.value = null;
  servers.value = [];
  state3.value = null;
  state5.value = null;
  fn();
}, {
  immediate: true
});
watch(() => props.serverEvents?.length ?? 0, (arg, arg2) => {
  const serverEvents2 = props.serverEvents ?? [];
  for (const item of serverEvents2.slice(arg2 && arg2 <= arg ? arg2 : 0)) {
    servers.value = fn_b4(servers.value, item);
  }
});
</script>

<template>
  <WbTooltip :text="t(`${value}.title`)">
    <span class="wb-dev-anchor">
      <WbPopover v-model:open="active" align="end" side="bottom" :side-offset="6" content-class="wb-dev-popover">
        <div class="wb-dev-menu" @click.stop>
          <header class="wb-dev-head">
            <span class="wb-dev-title">{{ t(`${value}.title`) }}</span>
            <WbButton
              v-if="computedValue2.canStopAll"
              variant="ghost"
              size="xs"
              :disabled="disabled"
              :loading="disabled"
              @click="handleClick"
            >{{ t(`${value}.stopAll`) }}</WbButton>
          </header>
          <WbAlert v-if="state5" variant="error" dismissible="" @dismiss="state5 = null">{{ state5 }}</WbAlert>
          <div v-if="state &amp;&amp; !config" class="wb-dev-skeleton">
            <WbSkeleton height="36px" />
            <WbSkeleton height="36px" />
          </div>
          <template v-else>
            <p v-if="computedValue3" class="wb-dev-empty">{{ t(computedValue3) }}</p>
            <ul v-if="config &amp;&amp; computedValue4.length" class="wb-dev-issues">
              <li v-for="(item, index) in computedValue4" :key="`f${index}`" :title="item.message"><span v-if="fn_p4(item)" class="wb-dev-loc">{{ fn_p4(item) }}</span>{{ t(fn_k4(item.code)) }}</li>
            </ul>
            <WbButton
              v-if="config &amp;&amp; !config.exists"
              variant="outline"
              size="sm"
              :disabled="disabled2"
              :loading="disabled2"
              @click="handleClick2"
            >{{ t(`${value}.detectAction`) }}</WbButton>
            <p v-if="state3" class="wb-dev-note">{{ t(state3) }}</p>
            <TransitionGroup tag="ul" name="wb-dev-row" class="wb-dev-list">
              <li v-for="item in computedValue" :key="item.name" class="wb-dev-row">
                <WbTooltip :text="t(`${value}.status.${item.status}`)">
                  <span class="wb-dev-dot" :data-status="item.status" aria-hidden="true" />
                </WbTooltip>
                <div class="wb-dev-main">
                  <div class="wb-dev-name">
                    <span>{{ item.name }}</span>
                    <span v-if="item.port" class="wb-dev-port">:{{ item.port }}</span>
                  </div>
                  <div class="wb-dev-cmd" :title="item.command">{{ item.command }}</div>
                  <div v-if="item.portNote" class="wb-dev-note">{{ t(item.portNote.key, item.portNote.params) }}</div>
                  <div v-if="item.attached &amp;&amp; item.status === 'running'" class="wb-dev-note">{{ t(`${value}.attached`) }}</div>
                  <div v-if="item.external" class="wb-dev-note">{{ t(`${value}.external`) }}</div>
                  <div v-if="item.errorKey" class="wb-dev-error" :title="item.errorDetail || ''">{{ t(item.errorKey) }}<template v-if="item.errorHint"> · {{ item.errorHint }}</template></div>
                  <div
                    v-for="(issue, index) in item.issues"
                    :key="index"
                    class="wb-dev-issue"
                    :data-severity="issue.severity"
                    :title="issue.message"
                  ><span v-if="fn_p4(issue)" class="wb-dev-loc">{{ fn_p4(issue) }}</span>{{ t(fn_k4(issue.code)) }}</div>
                </div>
                <div class="wb-dev-actions">
                  <WbTooltip v-if="item.canOpen" :text="t(`${value}.open`)">
                    <WbButton
                      variant="ghost"
                      size="icon-xs"
                      :aria-label="t(`${value}.open`)"
                      @click="emit('open', item.url)"
                    >
                      <ExternalLinkIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
                    </WbButton>
                  </WbTooltip>
                  <WbTooltip v-if="item.status !== 'idle'" :text="t(`${value}.logs`)">
                    <WbButton
                      variant="ghost"
                      size="icon-xs"
                      :aria-label="t(`${value}.logs`)"
                      @click="emit('logs', item.name)"
                    >
                      <ScrollTextIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
                    </WbButton>
                  </WbTooltip>
                  <WbTooltip v-if="item.canStop" :text="t(`${value}.stop`)">
                    <WbButton
                      variant="ghost"
                      size="icon-xs"
                      :disabled="state2.has(item.name)"
                      :aria-label="t(`${value}.stop`)"
                      @click="fn5(item.name)"
                    >
                      <SquareIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
                    </WbButton>
                  </WbTooltip>
                  <WbTooltip v-else :text="t(`${value}.start`)">
                    <span class="wb-dev-action-wrap">
                      <WbButton
                        variant="ghost"
                        size="icon-xs"
                        :disabled="!item.canStart || state2.has(item.name)"
                        :aria-label="t(`${value}.start`)"
                        @click="fn4(item.name)"
                      >
                        <PlayIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
                      </WbButton>
                    </span>
                  </WbTooltip>
                </div>
              </li>
            </TransitionGroup>
            <p v-if="computedValue5" class="wb-dev-hint">{{ t(`${value}.secretHint`) }}</p>
            <WbTooltip v-if="config" :text="t(`${value}.autoVerifyHint`)">
              <div class="wb-dev-toggle">
                <WbSwitch
                  :model-value="config.autoVerify"
                  :disabled="state4 || config.exists &amp;&amp; !config.syntaxOk"
                  :aria-label="t(`${value}.autoVerify`)"
                  @update:modelValue="handleUpdateModelValue"
                />
                <span class="wb-dev-toggle-label">{{ t(`${value}.autoVerify`) }}</span>
              </div>
            </WbTooltip>
          </template>
        </div>
        <template #trigger>
          <button
            type="button"
            class="wb-dev-trigger"
            :class="{ active: active }"
            :aria-label="t(`${value}.title`)"
            data-testid="browser-dev-servers-trigger"
          >
            <ServerIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
            <span v-if="computedValue2.running" class="wb-dev-badge">{{ computedValue2.running }}</span>
          </button>
        </template>
      </WbPopover>
    </span>
  </WbTooltip>
</template>

<style scoped>
.wb-dev-anchor,
.wb-dev-trigger {
  align-items: center;
  display: inline-flex;
}

.wb-dev-trigger {
  background: transparent;
  border-radius: var(--wb-radius-sm,6px);
  border: 0;
  color: var(--wb-fg-2);
  cursor: pointer;
  gap: 4px;
  height: 32px;
  justify-content: center;
  min-width: 32px;
  outline: none;
  padding: 0 6px;
  position: relative;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out),color var(--wb-dur-fast,.12s) var(--wb-ease-out);
}

.wb-dev-trigger.active,
.wb-dev-trigger:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-dev-trigger:active {
  background: var(--wb-bg-active);
}

.wb-dev-trigger:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-dev-badge {
  align-items: center;
  background: var(--wb-primary);
  border-radius: var(--wb-radius-pill,9999px);
  color: var(--wb-primary-fg);
  display: inline-flex;
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  height: 18px;
  justify-content: center;
  line-height: 1;
  min-width: 18px;
  padding: 0 5px;
}

:global(.wb-dev-popover) {
  max-height: 480px;
  max-width: calc(100vw - 24px);
  overflow-y: auto;
  padding: 10px;
  width: 340px;
}

.wb-dev-menu {
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-sm,13px);
  gap: 8px;
}

.wb-dev-head {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  padding: 0 2px;
}

.wb-dev-title {
  color: var(--wb-fg-0);
  font-weight: 600;
}

.wb-dev-skeleton {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.wb-dev-empty,
.wb-dev-hint,
.wb-dev-note {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
  line-height: 1.45;
  margin: 0;
  padding: 0 2px;
}

.wb-dev-hint {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  padding: 8px;
}

.wb-dev-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.wb-dev-row {
  align-items: flex-start;
  border-radius: var(--wb-radius-md,8px);
  display: flex;
  gap: 8px;
  padding: 6px 4px;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out);
}

.wb-dev-row:hover {
  background: var(--wb-bg-hover);
}

.wb-dev-row-enter-active,
.wb-dev-row-leave-active {
  transition: opacity var(--wb-dur-fast,.12s) var(--wb-ease-out),transform var(--wb-dur-fast,.12s) var(--wb-ease-out);
}

.wb-dev-row-enter-from,
.wb-dev-row-leave-to {
  opacity: 0;
  transform: translateY(-2px);
}

.wb-dev-dot {
  background: var(--wb-fg-3);
  border-radius: 50%;
  flex-shrink: 0;
  height: 8px;
  margin-top: 6px;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out);
  width: 8px;
}

.wb-dev-dot[data-status=running] {
  background: var(--wb-success);
}

.wb-dev-dot[data-status=starting] {
  animation: wb-dev-pulse 1s ease-in-out infinite;
  background: var(--wb-warning);
}

.wb-dev-dot[data-status=failed] {
  background: var(--wb-danger);
}

@keyframes wb-dev-pulse {
  50% {
    opacity: .35;
  }
}

.wb-dev-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wb-dev-name {
  color: var(--wb-fg-0);
  display: flex;
  font-weight: 500;
  gap: 2px;
}

.wb-dev-port {
  color: var(--wb-fg-2);
  font-variant-numeric: tabular-nums;
}

.wb-dev-cmd {
  color: var(--wb-fg-2);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs,12px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-dev-error,
.wb-dev-issue {
  color: var(--wb-danger);
  font-size: var(--wb-text-xs,12px);
}

.wb-dev-issue[data-severity=warning] {
  color: var(--wb-warning);
}

.wb-dev-issues {
  color: var(--wb-danger);
  font-size: var(--wb-text-xs,12px);
  list-style: none;
  margin: 0;
  padding: 0 2px;
}

.wb-dev-loc {
  color: var(--wb-fg-2);
  font-family: var(--font-mono,ui-monospace,monospace);
  margin-right: 6px;
}

.wb-dev-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 2px;
}

.wb-dev-action-wrap {
  display: inline-flex;
}

.wb-dev-toggle {
  align-items: center;
  border-top: 1px solid var(--wb-border);
  color: var(--wb-fg-1);
  display: flex;
  font-size: var(--wb-text-xs,12px);
  gap: 8px;
  padding: 8px 2px 2px;
}

.wb-dev-toggle-label {
  flex: 1;
  min-width: 0;
}

@media (prefers-reduced-motion:reduce) {
  .wb-dev-dot,
  .wb-dev-row,
  .wb-dev-row-enter-active,
  .wb-dev-row-leave-active,
  .wb-dev-trigger {
    animation: none;
    transition: none;
  }
}
</style>

<style>
html.lite {
  animation: none;
  transition: none;
}
</style>
