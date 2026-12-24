<script setup>
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbCheckbox from "@/shared/WbCheckbox.vue";
import { fn_Ut } from "@/ssh/lib/provisionState.js";

const {
  t
} = useI18n();
const props = defineProps({
  initialFolder: {
    type: String,
    default: ''
  },
  host: {
    type: String,
    default: ''
  },
  busy: {
    type: Boolean,
    default: false
  },
  missing: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['create', 'cancel']);
const modelValue = ref(props.initialFolder);
const modelValue2 = ref(false);
const state = ref(false);
const error = computed(() => {
  if (state.value) return t('workbench.ssh.form.error.folder_invalid');
  if (props.missing) return t('workbench.ssh.folder.missing');
});
function fn() {
  state.value = !fn_Ut(modelValue.value);
  !(state.value || !modelValue2.value) && emit('create', {
    remoteFolder: modelValue.value.trim(),
    folderTrusted: true
  });
}
</script>

<template>
  <form class="ssh-folder" novalidate="" @submit.prevent="fn">
    <h3 class="ssh-fs-title">{{ t('workbench.ssh.folder.title', { host: host }) }}</h3>
    <WbField :label="t('workbench.ssh.folder.label')" :error="error" :disabled="busy">
      <WbInput
        v-model="modelValue"
        class="ssh-mono"
        type="text"
        spellcheck="false"
        :placeholder="t('workbench.ssh.folder.placeholder')"
        :disabled="busy"
      />
    </WbField>
    <label class="ssh-check">
      <WbCheckbox v-model="modelValue2" :disabled="busy" />
      <span>{{ t('workbench.ssh.folder.trust') }}</span>
    </label>
    <p class="ssh-hint">{{ t('workbench.ssh.folder.trust_explain') }}</p>
    <footer class="ssh-actions">
      <WbButton type="button" variant="secondary" :disabled="busy" @click="emit('cancel')">{{ t('workbench.ssh.form.cancel') }}</WbButton>
      <WbButton
        type="submit"
        variant="default"
        :loading="busy"
        :disabled="busy || !modelValue2 || !modelValue.trim()"
      >{{ t('workbench.ssh.folder.create') }}</WbButton>
    </footer>
  </form>
</template>

<style scoped>
.ssh-folder {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ssh-fs-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  margin: 0;
}

.ssh-mono :deep(.wb-input) {
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
}

.ssh-check {
  align-items: center;
  color: var(--wb-fg-1);
  cursor: pointer;
  display: inline-flex;
  font-size: var(--wb-text-sm);
  gap: 8px;
}

.ssh-hint {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  margin: -4px 0 0;
}

.ssh-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
</style>
