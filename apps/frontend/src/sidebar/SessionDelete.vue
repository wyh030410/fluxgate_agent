<script setup lang="ts">
import { nextTick, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";

const props = defineProps({
  sessionId: {},
  title: {},
  deleteRecord: {
    type: Function
  },
  hideTrigger: {
    type: Boolean
  }
});
const {
  t
} = useI18n();
const open = ref(false);
const disabled = ref(false);
const state2 = ref(false);
const state3 = ref(null);
let value = null;
function fn(arg) {
  if (typeof document > 'u') {
    value = null;
    return;
  }
  const element = document.querySelector(`[data-session-row="${arg}"]`);
  value = element?.nextElementSibling?.querySelector('button') ?? element?.previousElementSibling?.querySelector('button') ?? document.querySelector('[data-testid="workbench-sidebar-new"], [data-testid="workbench-sidebar-list"]') ?? null;
}
function ask() {
  if (!disabled.value) {
    state3.value = {
      id: props.sessionId,
      title: props.title
    };
    state2.value = false;
    fn(props.sessionId);
    open.value = true;
  }
}
function handleCancel() {
  if (!disabled.value) {
    open.value = false;
    state3.value = null;
  }
}
function fn2() {
  const value2 = value;
  value = null;
  if (value2 && value2.isConnected && typeof value2.focus == 'function') {
    value2.focus();
  }
}
watch(() => props.sessionId, () => {
  if (!disabled.value) {
    handleCancel();
  }
});
defineExpose({
  ask
});
async function handleClick() {
  const value2 = state3.value;
  if (!(!value2 || value2.id !== props.sessionId || disabled.value)) {
    disabled.value = true;
    state2.value = false;
    try {
      await props.deleteRecord(value2.id);
      disabled.value = false;
      open.value = false;
      state3.value = null;
      await nextTick();
      fn2();
    } catch {
      state2.value = true;
    } finally {
      disabled.value = false;
    }
  }
}
</script>

<template>
  <WbButton v-if="!hideTrigger" variant="destructive" size="sm" :disabled="disabled" @click="ask">{{ t('wbArrange.deleteSession') }}</WbButton>
  <WbAlertDialog
    :open="open"
    :title="t('wbArrange.deleteSession')"
    :description="t('wbArrange.confirmDeleteIrreversible', { title: state3?.title || state3?.id || '' })"
    variant="destructive"
    footer-variant="default"
    :loading="disabled"
    data-testid="workbench-delete-confirm"
    @update:open="!$event &amp;&amp; !disabled &amp;&amp; handleCancel();"
    @cancel="handleCancel"
  >
    <p class="wb-del-dialog__hint">{{ t('wbArrange.confirmDeleteFilesKept') }}</p>
    <p v-if="state2" class="wb-del-dialog__error" role="alert">{{ t('wbArrange.deleteError') }}</p>
    <template #footer>
      <WbButton
        variant="outline"
        size="sm"
        :disabled="disabled"
        data-testid="workbench-delete-cancel"
        @click="handleCancel"
      >{{ t('wbArrange.cancel') }}</WbButton>
      <WbButton
        variant="destructive"
        size="sm"
        :loading="disabled"
        data-testid="workbench-delete-ok"
        @click="handleClick"
      >{{ t('wbArrange.deleteSession') }}</WbButton>
    </template>
  </WbAlertDialog>
</template>

<style scoped>
.wb-del-dialog__hint {
  color: var(--wb-fg-3);
  margin: 0;
}

.wb-del-dialog__error,
.wb-del-dialog__hint {
  font-size: var(--wb-text-xs);
  line-height: 1.5;
}

.wb-del-dialog__error {
  color: var(--wb-danger);
  margin: 8px 0 0;
}
</style>
