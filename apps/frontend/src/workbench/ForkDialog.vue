<script lang="ts">
import { GitForkIcon } from "lucide-vue-next";
import { nextTick, onBeforeUnmount, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { DialogDescription, DialogTitle } from "@/vendor/reka-ui.js";
import WbButton from "@/shared/WbButton.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";

const const_On = [];
</script>

<script setup lang="ts">
const props = defineProps({
  open: {
    type: Boolean
  },
  sessionId: {},
  fromMessageId: {},
  parentTitle: {
    default: ''
  },
  busy: {
    type: Boolean,
    default: false
  },
  error: {
    default: null
  }
});
const emit = defineEmits(['confirm', 'cancel']);
const {
  t
} = useI18n();
const modelValue = ref('');
const inputRef = ref(null);
const id = Symbol('fork-dialog');
let restoreTarget;
function fn() {
  if (const_On.some(item => item.id === id)) return;
  const restoreTarget2 = typeof document < 'u' ? document.activeElement : null;
  const_On.push({
    id,
    restoreTarget: restoreTarget2
  });
}
function fn2() {
  const index = const_On.findIndex(item => item.id === id);
  if (index < 0) return;
  const [value] = const_On.splice(index, 1);
  if (value) if (const_On.length > 0 && index < const_On.length) {
    const value2 = const_On[index];
    if (value2) {
      value2.restoreTarget = value.restoreTarget;
    }
    restoreTarget = undefined;
  } else {
    restoreTarget = value.restoreTarget;
  }
}
watch(() => props.open, (arg, arg2) => {
  if (arg) {
    fn();
    modelValue.value = '';
    nextTick(() => inputRef.value?.focus());
  } else {
    if (arg2) {
      fn2();
    }
  }
}, {
  immediate: true,
  flush: 'sync'
});
onBeforeUnmount(() => {
  fn2();
});
function handleCloseAutoFocus(arg) {
  if (const_On.length > 0) {
    arg.preventDefault();
    return;
  }
  if (restoreTarget && typeof restoreTarget.focus == 'function') {
    arg.preventDefault();
    restoreTarget.focus();
    restoreTarget = undefined;
  }
}
function handleClick() {
  if (!props.busy) {
    emit('confirm', modelValue.value.trim());
  }
}
function handleKeydown(arg) {
  if (!(arg.isComposing || arg.keyCode === 229)) {
    if (props.busy && arg.key === 'Tab') {
      arg.preventDefault();
      arg.currentTarget?.focus?.();
      return;
    }
    if (arg.key === 'Escape') {
      arg.preventDefault();
      arg.stopPropagation();
      if (!props.busy && !arg.repeat) {
        emit('cancel');
      }
      return;
    }
    if (arg.key === 'Enter' && !arg.shiftKey) {
      arg.preventDefault();
      handleClick();
    }
  }
}
</script>

<template>
  <WbDialog
    :open="open"
    size="sm"
    :title="t('workbenchSide.forkDialogTitle')"
    :description="t('workbenchSide.forkContextInfo')"
    :show-close-button="false"
    :close-on-escape="!busy"
    :close-on-overlay-click="!busy"
    :close-label="t('workbenchSide.forkCancel')"
    content-class="wb-fork-dialog"
    data-testid="workbench-fork-dialog"
    @update:open="!$event &amp;&amp; !busy &amp;&amp; emit('cancel');"
    @close-auto-focus="handleCloseAutoFocus"
    @keydown="handleKeydown"
  >
    <WbField
      :label="t('workbenchSide.forkTitleLabel')"
      :error="error ?? undefined"
      :disabled="busy"
      v-slot="{ id: id2, invalid, describedBy }"
    >
      <WbInput
        :id="id2"
        ref_key="inputRef"
        ref="inputRef"
        v-model="modelValue"
        maxlength="200"
        :invalid="invalid"
        :disabled="busy"
        :aria-describedby="describedBy"
        :placeholder="parentTitle || t('workbenchSide.forkTitlePlaceholder')"
        data-testid="workbench-fork-title"
      />
    </WbField>
    <template #header>
      <div class="wb-fork__head">
        <span class="wb-fork__icon" aria-hidden="true">
          <GitForkIcon :size="16" :stroke-width="1.75" />
        </span>
        <div class="wb-fork__heading">
          <DialogTitle class="wb-dialog-title" data-slot="dialog-title">{{ t('workbenchSide.forkDialogTitle') }}</DialogTitle>
          <DialogDescription class="wb-dialog-description" data-slot="dialog-description">{{ t('workbenchSide.forkContextInfo') }}</DialogDescription>
        </div>
      </div>
    </template>
    <template #footer>
      <WbButton variant="ghost" :disabled="busy" @click="emit('cancel')">{{ t('workbenchSide.forkCancel') }}</WbButton>
      <WbButton
        variant="default"
        :loading="busy"
        :disabled="busy"
        data-testid="workbench-fork-confirm"
        @click="handleClick"
      >{{ t('workbenchSide.forkConfirm') }}</WbButton>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-fork__head {
  align-items: flex-start;
  display: flex;
  gap: 10px;
}

.wb-fork__icon {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-fg-2);
  display: inline-flex;
  flex-shrink: 0;
  height: 30px;
  justify-content: center;
  width: 30px;
}

.wb-fork__heading {
  display: grid;
  gap: 3px;
  min-width: 0;
}
</style>
