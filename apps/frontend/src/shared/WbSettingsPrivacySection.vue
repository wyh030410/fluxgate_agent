<script lang="ts">
import { ExternalLinkIcon } from "lucide-vue-next";
import { computed, nextTick, reactive, ref, shallowRef, unref } from "vue";
import { useI18n } from "vue-i18n";
import { studioDesktop } from "@/shared/lib/theme.js";
import { fluxgate } from "@/shared/lib/collabConfig.js";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbScrollArea from "@/shared/WbScrollArea.vue";

const const_z6 = `${fluxgate}/legal/terms`;
</script>

<script setup lang="ts">
defineEmits(['action']);
const {
  t,
  locale
} = useI18n();
const value = studioDesktop();
function fn() {
  value?.openExternal?.(const_z6);
}
const clearData = globalThis.window?.studioDesktop?.workbench?.clearData ?? null;
const plan = shallowRef(null);
const state4 = reactive({
  open: false,
  loading: false,
  busy: false,
  typed: '',
  message: '',
  error: false
});
const confirmInputComp = ref(null);
const placeholder = computed(() => t('wbSettings.privacy.clearWord'));
const computedValue = computed(() => !!plan.value && plan.value.running.sessions + plan.value.running.terminals + plan.value.running.previews > 0);
const list = ['清除', 'CLEAR'];
const computedValue2 = computed(() => !!plan.value && !state4.loading && !state4.busy && !computedValue.value && (state4.typed.trim() === placeholder.value || list.includes(state4.typed.trim())));
const computedValue3 = computed(() => {
  const last = plan.value?.last;
  if (!last) return '';
  const date = new Date(last.finishedAt),
    time = Number.isNaN(date.getTime()) ? last.finishedAt : date.toLocaleString(locale.value === 'zh' ? 'zh-CN' : 'en-US');
  return last.ok ? t('wbSettings.privacy.clearLast', {
    time
  }) : t('wbSettings.privacy.clearLastProblems');
});
function fn2(message, error2 = false) {
  state4.message = message;
  state4.error = error2;
}
async function fn3() {
  if (clearData) {
    state4.loading = true;
    try {
      const value2 = await clearData.plan();
      if (value2.ok && value2.plan) {
        plan.value = value2.plan;
      } else {
        plan.value = null;
        fn2(t('wbSettings.privacy.clearFailed'), true);
      }
    } catch {
      plan.value = null;
      fn2(t('wbSettings.privacy.clearFailed'), true);
    } finally {
      state4.loading = false;
    }
  }
}
async function handleClick() {
  !clearData || state4.open || (Object.assign(state4, {
    open: true,
    busy: false,
    typed: '',
    message: '',
    error: false
  }), await fn3(), await nextTick(), confirmInputComp.value?.focus?.());
}
function handleCancel() {
  state4.busy && !state4.error || Object.assign(state4, {
    open: false,
    busy: false,
    typed: '',
    message: '',
    error: false
  });
}
async function handleClick2() {
  if (!(!clearData || state4.busy)) {
    state4.busy = true;
    fn2('');
    try {
      if (!(await clearData.stopAll()).ok) {
        fn2(t('wbSettings.privacy.clearFailed'), true);
      }
      await fn3();
    } finally {
      state4.busy = false;
    }
  }
}
async function handleClick3() {
  if (!(!clearData || !computedValue2.value)) {
    state4.busy = true;
    fn2(t('wbSettings.privacy.clearWorking'));
    try {
      const value2 = await clearData.run(state4.typed.trim());
      if (value2.ok) return;
      state4.busy = false;
      if (value2.error === 'CANCELLED') {
        fn2(t('wbSettings.privacy.clearCancelled'));
      } else {
        if (value2.error === 'RUNNING') {
          if (plan.value && value2.running) {
            plan.value = {
              ...plan.value,
              running: value2.running
            };
          }
          fn2('');
        } else {
          fn2(t('wbSettings.privacy.clearFailed'), true);
        }
      }
    } catch {
      state4.busy = false;
      fn2(t('wbSettings.privacy.clearFailed'), true);
    }
  }
}
</script>

<template>
  <div class="wb-settings-pane" data-testid="settings-pane-wb-privacy">
    <div class="wb-settings-head">
      <h2 class="wb-settings-title">{{ t('wbSettings.privacy.title') }}</h2>
      <p class="wb-settings-desc">{{ t('wbSettings.privacy.desc') }}</p>
    </div>
    <WbFrame :title="t('wbSettings.privacy.dataSection')" panel-padding="none">
      <div class="wb-settings-row" data-testid="wb-privacy-data-row">
        <div class="wb-settings-row-main">
          <p class="wb-settings-row-sub">{{ t('wbSettings.privacy.dataDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbButton variant="outline" size="sm" data-testid="wb-privacy-data-link" @click="fn()">
            <span>{{ t('wbSettings.privacy.dataLink') }}</span>
            <ExternalLinkIcon :size="13" :stroke-width="1.75" aria-hidden="true" />
          </WbButton>
        </div>
      </div>
    </WbFrame>
    <WbFrame :title="t('wbSettings.privacy.diagSection')" panel-padding="none">
      <div class="wb-settings-row" data-testid="wb-privacy-diag-row">
        <div class="wb-settings-row-main">
          <p class="wb-settings-row-sub">{{ t('wbSettings.privacy.diagDesc') }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbButton
            variant="outline"
            size="sm"
            data-testid="wb-privacy-export-logs-btn"
            @click="$emit('action', 'export-logs')"
          >{{ t('wbSettings.privacy.exportLogs') }}</WbButton>
        </div>
      </div>
    </WbFrame>
    <WbFrame :title="t('wbSettings.privacy.clearSection')" panel-padding="none">
      <div class="wb-settings-row" data-testid="wb-privacy-clear-row">
        <div class="wb-settings-row-main">
          <p class="wb-settings-row-sub">{{ t('wbSettings.privacy.clearDesc') }}</p>
          <p
            v-if="!clearData"
            class="wb-settings-row-sub"
            role="note"
            data-testid="wb-privacy-clear-unavailable"
          >{{ t('wbSettings.privacy.clearUnavailable') }}</p>
          <p v-else-if="computedValue3" class="wb-settings-row-sub" data-testid="wb-privacy-clear-last">{{ computedValue3 }}</p>
        </div>
        <div class="wb-settings-row-control">
          <WbButton
            variant="destructive-outline"
            size="sm"
            data-testid="wb-privacy-clear-btn"
            :disabled="!clearData || state4.open"
            @click="handleClick"
          >{{ t('wbSettings.privacy.clearBtn') }}</WbButton>
        </div>
      </div>
    </WbFrame>
    <WbAlertDialog
      :open="state4.open"
      :title="t('wbSettings.privacy.clearConfirm')"
      :loading="state4.busy &amp;&amp; !state4.error"
      content-class="wb-privacy-clear-dialog"
      data-testid="wb-privacy-clear-panel"
      @cancel="handleCancel"
    >
      <div class="wb-clear-body">
        <p v-if="state4.loading" class="wb-clear-line is-muted" role="status">{{ t('wbSettings.privacy.clearChecking') }}</p>
        <template v-else-if="plan">
          <p class="wb-clear-line">{{ t('wbSettings.privacy.clearRemoves') }}</p>
          <p class="wb-clear-line is-muted">{{ t('wbSettings.privacy.clearKeeps') }}</p>
          <template v-if="plan.worktrees.length">
            <p class="wb-clear-line">{{ t('wbSettings.privacy.clearWorktreesKept') }}</p>
            <WbScrollArea max-height="120px" class="wb-clear-paths-scroll">
              <ul class="wb-clear-paths" data-testid="wb-privacy-clear-kept">
                <li v-for="worktree in plan.worktrees" :key="worktree.path" :title="worktree.path">{{ worktree.path }}</li>
              </ul>
            </WbScrollArea>
          </template>
          <WbAlert v-if="computedValue" variant="warning" data-testid="wb-privacy-clear-running">
            <template #description>
              <span>{{ t('wbSettings.privacy.clearRunning', plan.running) }}</span>
            </template>
            <template #action>
              <WbButton
                variant="outline"
                size="xs"
                :disabled="state4.busy"
                data-testid="wb-privacy-clear-stop"
                @click="handleClick2"
              >{{ t('wbSettings.privacy.clearStopAll') }}</WbButton>
            </template>
          </WbAlert>
          <p class="wb-clear-warning">{{ t('wbSettings.privacy.clearWarning') }}</p>
          <WbField :label="t('wbSettings.privacy.clearTypeLabel', { word: placeholder })">
            <WbInput
              ref_key="confirmInputComp"
              ref="confirmInputComp"
              v-model="state4.typed"
              type="text"
              autocomplete="off"
              spellcheck="false"
              :placeholder="placeholder"
              :disabled="state4.busy"
              data-testid="wb-privacy-clear-input"
              @keydown.enter.prevent="handleClick3"
            />
          </WbField>
        </template>
        <p
          v-if="state4.message"
          class="wb-clear-line"
          :class="{ 'is-error': state4.error }"
          :role="state4.error ? 'alert' : 'status'"
          data-testid="wb-privacy-clear-message"
        >{{ state4.message }}</p>
      </div>
      <template #footer>
        <WbButton
          variant="outline"
          size="md"
          :disabled="state4.busy &amp;&amp; !state4.error"
          data-testid="wb-privacy-clear-cancel"
          @click="handleCancel"
        >{{ t('wbSettings.privacy.clearCancel') }}</WbButton>
        <WbButton
          variant="destructive"
          size="md"
          :loading="state4.busy &amp;&amp; !state4.error"
          :disabled="!computedValue2"
          data-testid="wb-privacy-clear-run"
          @click="handleClick3"
        >{{ t('wbSettings.privacy.clearRun') }}</WbButton>
      </template>
    </WbAlertDialog>
  </div>
</template>

<style>
.wb-alert-popup.wb-privacy-clear-dialog {
  max-width: 520px;
}
</style>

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

.wb-clear-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wb-clear-line {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  line-height: 1.5;
  margin: 0;
}

.wb-clear-line.is-muted {
  color: var(--wb-fg-3);
}

.wb-clear-line.is-error,
.wb-clear-warning {
  color: var(--wb-danger-fg);
}

.wb-clear-warning {
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  margin: 0;
}

.wb-clear-paths-scroll {
  background: var(--wb-code-bg);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-sm);
}

.wb-clear-paths {
  color: var(--wb-code-fg);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  line-height: 1.55;
  margin: 0;
  padding: 8px 12px 8px 26px;
}

.wb-clear-paths li {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
