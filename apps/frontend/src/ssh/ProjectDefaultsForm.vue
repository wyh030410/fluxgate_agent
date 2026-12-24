<script setup lang="ts">
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WorkbenchModelPicker from "@/shared/WorkbenchModelPicker.vue";
import WbSegmentedControl from "@/shared/WbSegmentedControl.vue";
import { const_xue, fn_Kxe2, fn_zxe } from "@/shared/lib/workbenchSettings.js";
import ProjectSwitch from "@/ssh/ProjectSwitch.vue";

const accountText = '__account__';

const props = defineProps({
  modelValue: {},
  models: {},
  channels: {
    default: () => []
  },
  runnerEfforts: {
    default: () => []
  },
  sections: {
    default: () => ['lead', 'side', 'permission', 'report']
  },
  disabled: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['update:modelValue']);
const {
  t
} = useI18n();
const computedValue = computed(() => ['lead', 'side'].filter(item => props.sections.includes(item)));
const computedValue2 = computed(() => [null, ...const_xue]);
const options = computed(() => computedValue2.value.map(item => ({
  value: item ?? accountText,
  label: fn5(item),
  attrs: {
    'data-mode': item ?? 'account'
  }
})));
function fn(arg) {
  const value = fn_zxe(props.modelValue[arg], props.models, props.runnerEfforts);
  return value ? t(`workbenchLead.defaults.issue.${value}`) : null;
}
function fn2(arg) {
  emit('update:modelValue', {
    ...props.modelValue,
    ...arg
  });
}
function fn3(arg, arg2) {
  const value = fn_Kxe2({
    ...props.modelValue[arg],
    effort: arg2.effort ?? props.modelValue[arg].effort
  }, arg2.model, props.models, props.runnerEfforts);
  fn2({
    [arg]: value
  });
}
function fn4(arg, arg2) {
  fn2({
    [arg]: {
      ...props.modelValue[arg],
      effort: arg2.effort
    }
  });
}
function fn5(arg) {
  return t(arg === null ? 'workbenchLead.defaults.followAccount' : `workbenchPerm.permissionModesShort.${arg}`);
}
function handleUpdateModelValue(arg) {
  fn2({
    permissionMode: arg === accountText ? null : arg
  });
}
</script>

<template>
  <div class="wb-pd" :class="{ 'is-disabled': disabled }" data-project-defaults="">
    <div
      v-for="dataDefaultsRole in computedValue"
      :key="dataDefaultsRole"
      class="wb-pd-row"
      :data-defaults-role="dataDefaultsRole"
    >
      <span class="wb-pd-label">{{ t(`workbenchLead.defaults.${dataDefaultsRole}`) }}</span>
      <div class="wb-pd-value">
        <WorkbenchModelPicker
          :models="models ?? []"
          :channels="channels"
          :model-value="modelValue[dataDefaultsRole].model"
          :effort-value="modelValue[dataDefaultsRole].effort"
          :fallback-efforts="runnerEfforts"
          :disabled="disabled"
          allow-engine-default=""
          placement="down"
          @set-model="fn3(dataDefaultsRole, $event)"
          @set-effort="fn4(dataDefaultsRole, $event)"
        />
        <span v-if="fn(dataDefaultsRole)" class="wb-pd-issue" role="alert">{{ fn(dataDefaultsRole) }}</span>
      </div>
    </div>
    <div v-if="sections.includes('permission')" class="wb-pd-row">
      <span id="wb-pd-permission" class="wb-pd-label">{{ t('workbenchLead.defaults.permission') }}</span>
      <div class="wb-pd-modes">
        <WbSegmentedControl
          size="sm"
          :model-value="modelValue.permissionMode ?? accountText"
          :options="options"
          :disabled="disabled"
          :aria-label="t('workbenchLead.defaults.permission')"
          @update:modelValue="handleUpdateModelValue"
        />
      </div>
    </div>
    <ProjectSwitch
      v-if="sections.includes('report')"
      :model-value="modelValue.reportToLead"
      :disabled="disabled"
      :label="t('workbenchLead.defaults.reportToLead')"
      data-report-to-lead=""
      @update:modelValue="fn2({ reportToLead: $event })"
    />
  </div>
</template>

<style scoped>
.wb-pd,
.wb-pd-row {
  display: grid;
  gap: 12px;
}

.wb-pd-row {
  align-items: center;
  grid-template-columns: 112px minmax(0,1fr);
}

.wb-pd-label {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm);
}

.wb-pd-value {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  min-width: 0;
}

.wb-pd-value :deep(.wb-mp) {
  justify-content: flex-start;
}

.wb-pd-issue {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs);
}

.wb-pd-modes {
  display: flex;
  flex-wrap: wrap;
  min-width: 0;
}

.wb-pd.is-disabled {
  opacity: var(--wb-disabled-opacity);
}

@media (max-width:520px) {
  .wb-pd-row {
    gap: 6px;
    grid-template-columns: minmax(0,1fr);
  }
}
</style>
