<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { stylePresetAPI } from "@/shared/lib/api.js";

const props = defineProps({
  open: {
    type: Boolean
  },
  initialTitle: {}
});
const emit = defineEmits(['update:open', 'created', 'title-change']);
const {
  t
} = useI18n();
const state2 = ref({
  title: props.initialTitle || '',
  style: '',
  aspect_ratio: '16:9'
});
watch(() => state2.value.title, arg => emit('title-change', arg));
const state3 = ref([]);
const computedValue = computed(() => state3.value.map(value => ({
  label: value.name,
  value: value.value
})));
const computedValue2 = computed(() => state3.value.find(item => item.value === state2.value.style)?.description || '');
const computedValue3 = computed(() => [{
  label: t('index.ratio.landscape'),
  value: '16:9'
}, {
  label: t('index.ratio.portrait'),
  value: '9:16'
}, {
  label: t('index.ratio.square'),
  value: '1:1'
}, {
  label: t('index.ratio.adaptive'),
  value: 'adaptive'
}]);
async function fn() {
  try {
    const value = await stylePresetAPI.list();
    state3.value = value || [];
    if (!state2.value.style && state3.value.length) {
      state2.value.style = state3.value[0].value;
    }
  } catch {}
}
async function fn2() {}
watch(() => props.open, arg => {
  if (arg) {
    state2.value = {
      title: props.initialTitle || '',
      style: state3.value[0]?.value || '',
      aspect_ratio: '16:9'
    };
    fn();
  }
}, {
  immediate: true
});
</script>

<template>
  <span v-if="false" />
</template>

<style scoped>
.create-dialog {
  border-radius: var(--sh-radius-lg);
  width: min(600px,100vw - 48px);
}

.dialog-head-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dialog-desc {
  color: var(--text-3);
  font-size: 12.5px;
}

.modal-icon {
  align-items: center;
  background: var(--bg-2);
  border-radius: var(--sh-radius-sm);
  color: var(--text-1);
  display: flex;
  flex: 0 0 auto;
  height: 36px;
  justify-content: center;
  width: 36px;
}

.dialog-form {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
}

.dialog-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.field-row {
  align-items: flex-start;
  display: flex;
  gap: 14px;
}

.field-row .field {
  flex: 1;
  min-width: 0;
}

.field-ratio {
  flex: 0 0 160px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  color: var(--text-1);
  font-size: 12px;
  font-weight: 600;
}

.required {
  color: var(--error);
}

.field-hint {
  color: var(--text-3);
  font-size: 11px;
  line-height: 1.5;
}

@media (max-width:600px) {
  .field-row {
    flex-direction: column;
  }
  .field-ratio {
    flex: none;
    width: 100%;
  }
  .dialog-foot {
    flex-direction: column-reverse;
  }
  .dialog-foot .sh-btn {
    width: 100%;
  }
}
</style>
