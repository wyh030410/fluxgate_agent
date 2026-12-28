<script lang="ts">
import { computed, onUnmounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { openSettings } from "@/shared/lib/settingsDialogState.js";
import WbButton from "@/shared/WbButton.vue";
import { fn_Yf } from "@/shared/lib/diagnostics.js";
import { fn_settingsAboutCheckFailedToast } from "@/shared/lib/updateCard.js";
import WbFrame from "@/shared/WbFrame.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbScrollArea from "@/shared/WbScrollArea.vue";
import { Class_cn } from "@/shared/lib/guideAndTour.js";
import HelpDialogShell from "@/shared/HelpDialogShell.vue";
import LegacyLayoutMigration from "@/shared/LegacyLayoutMigration.vue";
import { isMac } from "@/ui/groups/lib/composerFocus.js";

function fn_n_(arg) {
  return `workbench.help.errors.${arg instanceof Class_cn ? arg.reason : 'unavailable'}`;
}
</script>

<script setup lang="ts">
const props = defineProps({
  open: {
    type: Boolean
  },
  page: {},
  host: {},
  migrationHost: {},
  identityKey: {}
});
const emit = defineEmits(['close']);
const {
  t
} = useI18n();
const value = fn_settingsAboutCheckFailedToast();
let value2 = null;
watch(() => props.open && (props.page === 'about' || props.page === 'updates'), arg => {
  if (arg && !value2) {
    value2 = value.holdInline();
  } else {
    if (!arg && value2) {
      value2();
      value2 = null;
    }
  }
}, {
  immediate: true
});
onUnmounted(() => {
  value2?.();
  value2 = null;
});
const state4 = ref(null);
const state5 = ref('');
const state6 = ref(null);
const state7 = ref(null);
const state8 = ref(null);
const state9 = ref([]);
const state10 = ref(false);
const state11 = ref(false);
const state12 = ref(false);
const state13 = ref('');
const error2 = ref('');
const state14 = ref('');
const description = computed(() => error2.value || (state13.value ? t(state13.value) : ''));
const computedValue = computed(() => props.host.updatePolicy());
let count = 0;
let count2 = 0;
let count3 = 0;
const fn = () => {
  count++;
  count3 = 0;
  state11.value = false;
  state8.value = null;
  state10.value = false;
  state14.value = '';
};
watch(state9, fn, {
  deep: true,
  flush: 'sync'
});
async function handleClick() {
  const value3 = ++count;
  state12.value = true;
  state13.value = '';
  error2.value = '';
  state14.value = '';
  try {
    const [value4, value5] = await Promise.all([props.host.overview(), props.host.appVersion()]);
    if (value3 === count) {
      state4.value = value4;
      state5.value = value5;
    }
  } catch (error3) {
    if (value3 === count) {
      state13.value = fn_n_(error3);
    }
  } finally {
    if (value3 === count) {
      state12.value = false;
    }
  }
  if (value3 === count && props.open && props.page === 'updates' && !state13.value && !computedValue.value.disabled) {
    await handleClick3();
  }
}
watch(() => [props.open, props.page, props.host, props.identityKey], ([arg]) => {
  state4.value = null;
  state5.value = '';
  state9.value = [];
  state6.value = null;
  state7.value = null;
  state13.value = '';
  error2.value = '';
  fn();
  if (arg) {
    state12.value = false;
    handleClick();
  } else {
    state12.value = false;
  }
}, {
  immediate: true,
  flush: 'post'
});
async function fn2(arg) {
  if (state11.value || state12.value) return;
  const value3 = count,
    value4 = ++count2;
  count3 = value4;
  state11.value = true;
  state13.value = '';
  error2.value = '';
  state14.value = '';
  try {
    await arg(() => props.open && value3 === count);
  } catch (error3) {
    if (props.open && value3 === count) {
      state13.value = fn_n_(error3);
    }
  } finally {
    if (count3 === value4) {
      count3 = 0;
      state11.value = false;
    }
  }
}
function handleClick2() {
  return fn2(async arg => {
    if (!state5.value) throw new Class_cn('unavailable');
    await props.host.copy(state5.value);
    if (arg()) {
      state14.value = 'workbench.help.copied';
    }
  });
}
function handleClick3() {
  return fn2(async arg => {
    const value3 = await props.host.checkUpdate();
    if (arg()) {
      if (fn_Yf(value3.status)) {
        emit('close');
        openSettings('about');
        return;
      }
      if (state7.value = value3.status === 'error' ? null : value3, value3.status === 'error') {
        if (value3.error) {
          if (arg()) {
            error2.value = value3.error;
          }
          return;
        }
        throw new Class_cn('unavailable');
      }
    }
  });
}
function handleClick4() {
  return fn2(async arg => {
    state6.value = null;
    const value3 = await props.host.diagnose();
    if (arg()) {
      state6.value = value3;
    }
  });
}
function handleClick5() {
  fn();
  const value3 = count,
    list = [...state9.value];
  return fn2(async arg => {
    const value4 = await props.host.previewReport(list);
    if (value3 === count && arg()) {
      state8.value = value4;
    }
  });
}
function fn3() {
  if (!state8.value || !state10.value) throw new Class_cn('review_required');
}
function handleClick6() {
  return fn2(async arg => {
    fn3();
    const value3 = await props.host.exportZip(state8.value.previewId, true);
    if (arg()) {
      await props.host.saveZip(value3);
      if (arg()) {
        state14.value = 'workbench.help.logs.exported';
      }
    }
  });
}
function handleClick7() {
  return fn2(async arg => {
    fn3();
    const reportText = state8.value.reportText;
    if (arg()) {
      await props.host.copy(reportText);
      if (arg()) {
        state14.value = 'workbench.help.copied';
      }
    }
  });
}
function handleClick8() {
  return fn2(async arg => {
    fn3();
    if (arg()) {
      await props.host.openFluxgateSupport();
      if (arg()) {
        state14.value = 'workbench.help.support.opened';
      }
    }
  });
}
</script>

<template>
  <HelpDialogShell :open="open" :title="t(`workbench.help.pages.${page}`)" @close="emit('close')">
    <div class="wb-help-content" :aria-busy="state11 || state12">
      <div v-if="state12" class="wb-help-loading" role="status">
        <WbSkeleton height="18px" width="44%" />
        <WbSkeleton height="48px" />
      </div>
      <WbAlert v-if="description" variant="danger" :description="description" class="wb-help-alert">
        <template #action>
          <WbButton variant="outline" size="sm" :disabled="state11 || state12" @click="handleClick">{{ t('workbench.help.retry') }}</WbButton>
        </template>
      </WbAlert>
      <WbAlert v-if="state14" variant="success" :description="t(state14)" role="status" class="wb-help-alert" />
      <template v-if="page === 'about' || page === 'updates'">
        <p>{{ t('workbench.help.about.product') }}</p>
        <WbFrame class="wb-help-frame">
          <dl class="wb-help-dl">
            <dt>{{ t('workbench.help.about.appVersion') }}</dt>
            <dd>
              <WbTooltip :text="t('workbench.help.about.copyVersion')">
                <WbButton
                  variant="outline"
                  size="xs"
                  class="wb-help-version"
                  :disabled="!state5 || state11 || state12"
                  :aria-label="t('workbench.help.about.copyVersion')"
                  data-testid="help-copy-version"
                  @click="handleClick2"
                >{{ state5 || '—' }}</WbButton>
              </WbTooltip>
            </dd>
            <dt>{{ t('workbench.help.about.engineVersion') }}</dt>
            <dd class="wb-help-mono">{{ state4?.engineVersion || t('workbench.help.unknown') }}</dd>
          </dl>
        </WbFrame>
        <p>{{ t('workbench.help.about.bundled') }}</p>
        <p v-if="computedValue.disabled">{{ t(`workbench.help.updates.${computedValue.reason === 'administrator' ? 'administrator' : isMac() ? 'unavailableMac' : 'unavailable'}`) }}</p>
        <div class="wb-help-actions">
          <WbButton
            variant="default"
            size="sm"
            :disabled="computedValue.disabled || state11 || state12"
            data-testid="help-check-update"
            @click="handleClick3"
          >{{ t('workbench.help.updates.check') }}</WbButton>
        </div>
        <p v-if="state7" class="wb-help-update-status" role="status">{{ t(`workbench.help.updates.states.${state7.status}`) }} <span v-if="state7.latestVersion" class="wb-help-mono">{{ state7.latestVersion }}</span></p>
      </template>
      <template v-else-if="page === 'network'">
        <p>{{ t('workbench.help.network.description') }}</p>
        <div class="wb-help-actions">
          <WbButton
            variant="default"
            size="sm"
            :disabled="state11 || state12"
            data-testid="help-run-network"
            @click="handleClick4"
          >{{ t('workbench.help.network.run') }}</WbButton>
        </div>
        <template v-if="state6">
          <WbFrame class="wb-help-frame">
            <dl class="wb-help-dl">
              <dt>{{ t('workbench.help.network.mode') }}</dt>
              <dd>{{ t(`workbench.help.network.modes.${state6.mode}`) }}</dd>
              <dt>{{ t('workbench.help.network.checkedAt') }}</dt>
              <dd class="wb-help-mono">{{ state6.checkedAt }}</dd>
              <dt>{{ t('workbench.help.network.proxy') }}</dt>
              <dd>{{ t(`workbench.help.network.${state6.proxy.configured ? 'configured' : 'direct'}`) }}</dd>
              <dt>{{ t('workbench.help.network.ca') }}</dt>
              <dd>{{ t(`workbench.help.network.caSources.${state6.ca.source}`) }}</dd>
              <dt>{{ t('workbench.help.network.mtls') }}</dt>
              <dd>{{ t(`workbench.help.network.${state6.mtls.configured ? 'configured' : 'notConfigured'}`) }}</dd>
            </dl>
          </WbFrame>
          <p>{{ t('workbench.help.network.strictTls') }}</p>
          <p v-if="state6.needsOverseasNetwork">{{ t('workbench.help.network.overseas') }}</p>
          <ul class="wb-help-targets">
            <li v-for="target in state6.targets" :key="target.host">
              <strong>{{ target.host }}</strong>
              <span>{{ t('workbench.help.network.dns') }}: {{ t(`workbench.help.network.steps.${target.dns}`) }} · TLS: {{ t(`workbench.help.network.steps.${target.tls}`) }} · HTTP: {{ target.httpStatus ?? '—' }}</span>
              <span>{{ t(`workbench.help.network.results.${target.failure || 'reachable'}`) }} <code v-if="target.code" class="wb-help-code">{{ target.code }}</code> · {{ target.latencyMs }} ms</span>
            </li>
          </ul>
          <p>{{ t('workbench.help.network.noAccountValidation') }}</p>
        </template>
      </template>
      <LegacyLayoutMigration
        v-else-if="page === 'layout'"
        :key="`${identityKey || ''}:${page}`"
        :host="migrationHost"
        :identity-key="identityKey"
      />
      <template v-else>
        <template v-if="page === 'troubleshoot'">
          <p>{{ t('workbench.help.logs.description') }}</p>
          <div class="wb-help-actions">
            <WbButton
              variant="outline"
              size="sm"
              :disabled="!host.revealLogs || state11 || state12"
              data-testid="help-reveal-logs"
              @click="fn2(async () => { await host.revealLogs?.() })"
            >{{ t('workbench.help.logs.reveal') }}</WbButton>
          </div>
          <p v-if="!host.revealLogs">{{ t('workbench.help.logs.revealUnavailable') }}</p>
        </template>
        <p v-else>{{ t('workbench.help.support.description') }}</p>
        <p>{{ t('workbench.help.logs.privacy') }}</p>
        <fieldset :disabled="state11 || state12" class="wb-help-fieldset">
          <legend>{{ t('workbench.help.logs.optional') }}</legend>
          <p v-if="!state4?.logs.length" class="wb-help-fieldset-empty">{{ t('workbench.help.logs.empty') }}</p>
          <label v-for="log in state4?.logs || []" :key="log.id" class="wb-help-check">
            <input v-model="state9" type="checkbox" :value="log.id" data-testid="help-log-choice">
            <span>{{ log.name }}</span>
          </label>
        </fieldset>
        <div class="wb-help-actions">
          <WbButton
            variant="default"
            size="sm"
            :disabled="!state4 || state11 || state12"
            data-testid="help-preview"
            @click="handleClick5"
          >{{ t('workbench.help.support.preview') }}</WbButton>
        </div>
        <section
          v-if="state8"
          class="wb-help-preview"
          :aria-label="t('workbench.help.support.preview')"
          data-testid="help-report-preview"
        >
          <WbScrollArea max-height="240px">
            <pre class="wb-help-pre" tabindex="0">{{ state8.reportText }}</pre>
          </WbScrollArea>
          <details v-for="log in state8.logs" :key="log.id" class="wb-help-details">
            <summary>{{ log.name }}</summary>
            <p>{{ t('workbench.help.logs.omitted', { count: log.omittedLines }) }} <span v-if="log.truncated">{{ t('workbench.help.logs.truncated') }}</span></p>
            <WbScrollArea max-height="240px">
              <pre class="wb-help-pre" tabindex="0">{{ log.text || t('workbench.help.logs.noMetadata') }}</pre>
            </WbScrollArea>
          </details>
          <p class="wb-help-remote-note">{{ t('workbench.help.logs.remoteExcluded') }}</p>
          <label class="wb-help-check">
            <input v-model="state10" type="checkbox" data-testid="help-reviewed">
            <span>{{ t('workbench.help.support.reviewed') }}</span>
          </label>
          <p v-if="!state10" id="wb-help-first">{{ t('workbench.help.support.reviewFirst') }}</p>
          <div class="wb-help-actions">
            <WbButton
              variant="default"
              size="sm"
              :disabled="!state10 || state11 || state12"
              :aria-describedby="state10 ? undefined : 'wb-help-first'"
              data-testid="help-export"
              @click="handleClick6"
            >{{ t('workbench.help.logs.export') }}</WbButton>
            <WbButton
              variant="outline"
              size="sm"
              :disabled="!state10 || state11 || state12"
              :aria-describedby="state10 ? undefined : 'wb-help-first'"
              data-testid="help-copy-report"
              @click="handleClick7"
            >{{ t('workbench.help.support.copy') }}</WbButton>
            <WbButton
              v-if="page === 'support'"
              variant="outline"
              size="sm"
              :disabled="!state10 || state11 || state12"
              :aria-describedby="state10 ? undefined : 'wb-help-first'"
              data-testid="help-open-support"
              @click="handleClick8"
            >{{ t('workbench.help.support.open') }}</WbButton>
          </div>
        </section>
      </template>
    </div>
  </HelpDialogShell>
</template>

<style scoped>
.wb-help-content {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  gap: 12px;
  min-width: 0;
}

.wb-help-content,
.wb-help-loading {
  display: flex;
  flex-direction: column;
}

.wb-help-loading {
  gap: 8px;
}

.wb-help-content p {
  color: var(--wb-fg-2);
  line-height: 1.6;
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-help-frame {
  padding: 12px 14px;
}

.wb-help-dl {
  align-items: center;
  display: grid;
  gap: 10px 16px;
  grid-template-columns: minmax(90px,140px) minmax(0,1fr);
  margin: 0;
}

.wb-help-dl dt {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.wb-help-dl dd {
  color: var(--wb-fg-0);
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-help-mono,
.wb-help-version {
  font-family: var(--font-mono,ui-monospace,monospace);
}

.wb-help-fieldset {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg);
  margin: 0;
  padding: 12px 14px;
}

.wb-help-fieldset legend {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-xs);
  font-weight: 500;
  padding: 0 4px;
}

.wb-help-fieldset-empty {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.wb-help-check {
  align-items: flex-start;
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  gap: 8px;
  line-height: 1.5;
  margin: 4px 0;
  min-height: 28px;
}

.wb-help-check input {
  accent-color: var(--wb-primary);
  flex-shrink: 0;
  margin-top: 3px;
}

.wb-help-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-help-preview {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wb-help-pre {
  background: var(--wb-code-bg);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  box-sizing: border-box;
  color: var(--wb-code-fg);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  margin: 0;
  max-width: 100%;
  overflow-wrap: anywhere;
  padding: 10px 12px;
  white-space: pre-wrap;
}

.wb-help-details summary {
  color: var(--wb-fg-0);
  cursor: pointer;
  font-weight: 500;
  padding: 6px 0;
}

.wb-help-targets {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg);
  list-style: none;
  margin: 0;
  overflow: hidden;
  padding: 0;
}

.wb-help-targets li {
  border-top: 1px solid var(--wb-border);
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-wrap: anywhere;
  padding: 10px 14px;
}

.wb-help-targets li:first-child {
  border-top: 0;
}

.wb-help-targets strong {
  color: var(--wb-fg-0);
}

.wb-help-code,
.wb-help-targets strong {
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
}

.wb-help-code {
  background: var(--wb-code-bg);
  border-radius: var(--wb-radius-xs);
  color: var(--wb-code-fg);
  padding: 1px 5px;
}

.wb-help-check input:focus-visible,
.wb-help-details summary:focus-visible,
.wb-help-pre:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

@media (max-width:640px) {
  .wb-help-dl {
    gap: 8px;
    grid-template-columns: minmax(80px,110px) minmax(0,1fr);
  }
}
</style>
