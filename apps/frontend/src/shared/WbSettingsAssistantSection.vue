<script setup lang="ts">
import { CopyIcon } from "lucide-vue-next";
import { computed, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbField from "@/shared/WbField.vue";
import WbScrollArea from "@/shared/WbScrollArea.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import ChatMemoryFrame from "@/shared/ChatMemoryFrame.vue";
import { useSettingValue } from "@/shared/lib/usageApi.js";

const {
  t
} = useI18n();
const workbenchHost = useWorkbenchHost();
const anchoredToast = useAnchoredToast();
const {
  value: modelValue2,
  setValue
} = useSettingValue('promptAdditions.enabled', true);
const open2 = ref(false);
const computedValue = computed(() => workbenchHost.runnerInfo.value?.promptPreview ?? '');
async function fn(arg) {
  const currentTarget = arg.currentTarget;
  try {
    await navigator.clipboard?.writeText?.(computedValue.value);
  } catch {}
  anchoredToast.show(currentTarget, t('wbSettings.assistant.copied'));
}
const {
  value,
  setValue: setValue2
} = useSettingValue('customInstructions', '');
const modelValue3 = ref(value.value);
watch(() => value.value, value2 => {
  modelValue3.value = value2;
});
function fn2() {
  setValue2(modelValue3.value);
}
onMounted(() => {
  workbenchHost.refreshRunnerInfo();
});
</script>

<template>
  <div class="wb-settings-pane" data-testid="settings-pane-wb-assistant">
    <div class="wb-settings-head">
      <h2 class="wb-settings-title">{{ t('wbSettings.assistant.title') }}</h2>
      <p class="wb-settings-desc">{{ t('wbSettings.assistant.desc') }}</p>
    </div>
    <WbFrame
      :title="t('wbSettings.assistant.fluxgateInstructions')"
      :description="t('wbSettings.assistant.fluxgateInstructionsDesc')"
      panel-padding="none"
    >
      <div class="wb-settings-row" data-testid="wb-assistant-prompt-additions-row">
        <div class="wb-settings-row-main">
          <div class="wb-settings-row-line">
            <span class="wb-settings-row-name">{{ t('wbSettings.assistant.fluxgateInstructions') }}</span>
          </div>
        </div>
        <div class="wb-settings-row-control">
          <WbButton
            variant="ghost"
            size="sm"
            :aria-expanded="open2 ? 'true' : 'false'"
            data-testid="wb-assistant-view-text-btn"
            @click="open2 = !open2"
          >{{ t('wbSettings.assistant.viewText') }}</WbButton>
          <WbSwitch
            :model-value="modelValue2"
            :aria-label="t('wbSettings.assistant.fluxgateInstructions')"
            data-testid="wb-assistant-prompt-additions-toggle"
            @update:modelValue="setValue"
          />
        </div>
      </div>
      <WbCollapsible :open="open2" class="wb-assistant-collapsible">
        <div v-if="open2" class="wb-assistant-prompt-box" data-testid="wb-assistant-prompt-text">
          <div class="wb-assistant-prompt-bar">
            <WbButton
              ref="copyBtnRef"
              variant="outline"
              size="xs"
              data-testid="wb-assistant-copy-prompt-btn"
              @click="fn($event)"
            >
              <CopyIcon :size="12" :stroke-width="1.75" aria-hidden="true" />
              <span>{{ t('wbSettings.assistant.copyText') }}</span>
            </WbButton>
          </div>
          <WbScrollArea max-height="280px" class="wb-assistant-prompt-scroll">
            <pre class="wb-assistant-prompt-pre">{{ computedValue }}</pre>
          </WbScrollArea>
        </div>
        <template #trigger>
          <span class="wb-assistant-hidden-trigger" />
        </template>
      </WbCollapsible>
    </WbFrame>
    <WbFrame
      :title="t('wbSettings.assistant.customInstructions')"
      :description="t('wbSettings.assistant.customInstructionsDesc')"
      panel-padding="md"
    >
      <div class="wb-assistant-custom" data-testid="wb-assistant-custom-instructions-row">
        <WbField>
          <WbTextarea
            v-model="modelValue3"
            :placeholder="t('wbSettings.assistant.customInstructionsPlaceholder')"
            :rows="6"
            maxlength="20000"
            data-testid="wb-assistant-custom-instructions-input"
          />
        </WbField>
        <div class="wb-assistant-meta">
          <span class="wb-assistant-len">{{ t('wbSettings.assistant.customInstructionsLen', { n: modelValue3.length }) }}</span>
          <WbButton
            variant="default"
            size="sm"
            :disabled="modelValue3 === value"
            data-testid="wb-assistant-custom-instructions-save"
            @click="fn2()"
          >{{ t('wbSettings.assistant.customInstructionsSave') }}</WbButton>
        </div>
      </div>
    </WbFrame>
    <ChatMemoryFrame />
  </div>
</template>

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

.wb-assistant-hidden-trigger {
  display: none;
}

.wb-assistant-prompt-box {
  background: var(--wb-bg-subtle);
  border-top: 1px solid var(--wb-border);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 18px 16px;
}

.wb-assistant-prompt-bar {
  display: flex;
  justify-content: flex-end;
}

.wb-assistant-prompt-scroll {
  background: var(--wb-code-bg);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
}

.wb-assistant-prompt-pre {
  background: var(--wb-code-bg);
  color: var(--wb-code-fg);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  line-height: 1.55;
  margin: 0;
  padding: 12px 14px;
  white-space: pre-wrap;
  word-break: break-word;
}

.wb-assistant-custom {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wb-assistant-meta {
  align-items: center;
  display: flex;
  gap: 12px;
  justify-content: space-between;
}

.wb-assistant-len {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
}
</style>
