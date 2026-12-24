<script setup lang="ts">
import { ChevronDownIcon } from "lucide-vue-next";
import { computed, reactive, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { useModelSettings } from "@/shared/lib/providerIcons.js";
import ModelPickerPopover from "@/shared/ModelPickerPopover.vue";

const {
  t
} = useI18n();
const {
  models,
  options,
  refresh,
  activeModelLabel
} = useModelSettings();
const list = ['text', 'image', 'video'];
const state = reactive([]);
const serviceType = ref(null);
const state2 = ref(0);
const anchorEl = computed(() => state[state2.value] ?? null);
function fn(value, value2) {
  if (serviceType.value === value) {
    serviceType.value = null;
    return;
  }
  state2.value = value2;
  serviceType.value = value;
}
</script>

<template>
  <div class="dev-models">
    <h2>ModelPicker Dev Demo</h2>
    <p class="dev-desc">切换默认模型（ROUND6-DECISIONS §3.4 平面浮层）演示页。需后端运行并有已配置的 AI 服务。</p>
    <div class="dev-picker-row sh-card">
      <button
        v-for="(item, index) in list"
        :key="item"
        :ref="arg => { if (arg) { state[index] = arg; } }"
        type="button"
        class="sh-btn sh-btn-ghost"
        @click="fn(item, index)"
      >
        <span>{{ t(`models.label.${item}`) }}：{{ activeModelLabel(item, t('models.notSet')) }}</span>
        <ChevronDownIcon :size="14" :stroke-width="1.75" />
      </button>
      <ModelPickerPopover
        v-if="serviceType"
        :open="!!serviceType"
        :service-type="serviceType"
        :anchor-el="anchorEl"
        @update:open="$event || (serviceType = null);"
      />
    </div>
    <div class="dev-block">
      <h3>当前默认模型</h3>
      <pre>{{ JSON.stringify(models, null, 2) }}</pre>
    </div>
    <div class="dev-block">
      <h3>可选模型</h3>
      <pre>{{ JSON.stringify(options, null, 2) }}</pre>
    </div>
    <div class="dev-block">
      <button type="button" class="sh-btn sh-btn-secondary" @click="refresh()">刷新</button>
    </div>
  </div>
</template>

<style scoped>
.dev-models {
  margin: 32px auto;
  max-width: 760px;
  padding: 0 24px;
}

h2 {
  font-size: 18px;
}

h2,
h3 {
  font-weight: 600;
  margin-bottom: 8px;
}

h3 {
  font-size: 14px;
}

.dev-desc {
  color: var(--text-2);
  font-size: 13px;
  margin-bottom: 16px;
}

.dev-picker-row {
  align-items: center;
  display: inline-flex;
  gap: 8px;
  padding: 8px 12px;
}

.dev-block {
  margin-top: 20px;
}

pre {
  background: var(--bg-0);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  font-size: 12px;
  line-height: 1.6;
  max-height: 320px;
  overflow: auto;
  padding: 12px;
}
</style>
