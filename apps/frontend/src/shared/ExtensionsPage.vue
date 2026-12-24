<script lang="ts">
import { computed, markRaw, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbTabs from "@/shared/WbTabs.vue";
import { const__i } from "@/shared/lib/mcpApi.js";
import McpSection from "@/shared/McpSection.vue";
import { pluginsRequest } from "@/settings/plugins/lib/pluginBrowser.js";

function fn_nbe() {
  return [...const__i].sort((value, value2) => value.order - value2.order);
}
</script>

<script setup lang="ts">
const props = defineProps({
  projectId: {},
  section: {},
  embedded: {
    type: Boolean
  }
});
const emit = defineEmits(['changed', 'update:section']);
const {
  t
} = useI18n();
const value = {
  id: 'mcp',
  labelKey: 'workbench.ext.sections.mcp',
  order: 10,
  component: markRaw(McpSection)
};
const computedValue = computed(() => {
  const value2 = fn_nbe().filter(item => item.id !== 'mcp');
  return [value, ...value2].sort((value3, value4) => value3.order - value4.order);
});
const tabs = computed(() => computedValue.value.map(item => ({
  id: item.id,
  label: t(item.labelKey)
})));
const modelValue2 = ref(pluginsRequest.value ? 'plugins' : props.section ?? 'mcp');
watch(pluginsRequest, request => {
  if (request) modelValue2.value = 'plugins';
});
watch(() => props.section, value2 => {
  if (value2) {
    modelValue2.value = value2;
  }
});
const computedValue2 = computed(() => computedValue.value.find(item => item.id === modelValue2.value) ?? computedValue.value[0]);
const projectId2 = computed(() => props.projectId ?? null);
function handleUpdateModelValue(value2) {
  modelValue2.value = value2;
  emit('update:section', value2);
}
</script>

<template>
  <div class="wb-ext-page" :class="{ 'is-embedded': embedded }">
    <header v-if="!embedded || computedValue.length > 1" class="wb-ext-head">
      <h2 v-if="!embedded" class="wb-ext-title">{{ t('workbench.ext.title') }}</h2>
      <WbTabs
        v-if="computedValue.length > 1"
        :model-value="modelValue2"
        :tabs="tabs"
        variant="underline"
        :aria-label="t('workbench.ext.title')"
        @update:modelValue="handleUpdateModelValue"
      />
    </header>
    <div class="wb-ext-body" role="tabpanel">
      <component
        v-if="computedValue2"
        :is="computedValue2.component"
        :project-id="projectId2"
        @changed="emit('changed')"
      />
    </div>
  </div>
</template>

<style scoped>
.wb-ext-page {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 0 auto;
  max-width: 880px;
  min-width: 0;
  padding: 24px;
  width: 100%;
}

.wb-ext-page.is-embedded {
  max-width: none;
  padding: 0;
}

.wb-ext-head {
  align-items: stretch;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wb-ext-head :deep(.wb-tabs__panels:empty) {
  display: none;
}

.wb-ext-title {
  color: var(--wb-fg-0);
  font-family: var(--font-serif,Georgia,serif);
  font-size: 21px;
  font-weight: 600;
  letter-spacing: -.01em;
  line-height: 1.3;
  margin: 0;
}

.wb-ext-body {
  min-width: 0;
}

@media (max-width:900px) {
  .wb-ext-page:not(.is-embedded) {
    padding: 16px 12px;
  }
}
</style>
