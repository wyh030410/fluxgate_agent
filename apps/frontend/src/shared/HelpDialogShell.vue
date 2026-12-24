<script setup lang="ts">
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbDialog from "@/shared/WbDialog.vue";

const props = defineProps({
  open: {
    type: Boolean
  },
  title: {},
  nested: {
    type: Boolean
  }
});
const emit = defineEmits(['close']);
const {
  t
} = useI18n();
const state4 = ref(false);
watch(() => props.open, arg => {
  if (arg && typeof document < 'u') {
    state4.value = !!document.querySelector?.('[data-slot="dialog-popup"]');
  } else {
    if (!arg) {
      state4.value = false;
    }
  }
}, {
  immediate: true,
  flush: 'sync'
});
const nested2 = computed(() => !!(props.nested || state4.value));
</script>

<template>
  <WbDialog
    :open="open"
    :nested="nested2"
    size="lg"
    :title="title"
    :close-label="t('workbench.help.close')"
    data-testid="help-dialog"
    @update:open="$event || emit('close');"
  >
    <slot />
  </WbDialog>
</template>
