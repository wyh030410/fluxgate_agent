<script setup>
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_V2e } from "@/shared/lib/collabHost.js";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";

const {
  t
} = useI18n();
const props = defineProps({
  preview: {
    type: Object,
    required: true
  }
});
const emit = defineEmits(['export']);
const computedValue = computed(() => fn_V2e(props.preview));
const state2 = ref(false);
function handleClick() {
  state2.value = false;
  emit('export', props.preview.sourcePath);
}
</script>

<template>
  <WbAlert class="ssh-pn" variant="warning" role="note" :description="t(computedValue.noticeKey)">
    <template v-if="computedValue.exportAvailable &amp;&amp; !state2" #action>
      <WbButton size="xs" variant="secondary" @click="state2 = true">{{ t('workbench.sshRemote.action.export') }}</WbButton>
    </template>
    <div v-if="state2" class="ssh-pn-confirm">
      <p class="ssh-pn-warn">{{ t(computedValue.exportWarningKey) }}</p>
      <div class="ssh-pn-row">
        <WbButton size="xs" variant="default" @click="handleClick">{{ t('workbench.sshRemote.action.export') }}</WbButton>
        <WbButton size="xs" variant="ghost" @click="state2 = false">{{ t('workbench.sshRemote.action.cancel') }}</WbButton>
      </div>
    </div>
  </WbAlert>
</template>

<style scoped>
.ssh-pn-confirm {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 8px;
}

.ssh-pn-warn {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-xs);
  margin: 0;
}

.ssh-pn-row {
  display: flex;
  gap: 8px;
}
</style>
