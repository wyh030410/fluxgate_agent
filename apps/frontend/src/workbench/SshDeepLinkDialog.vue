<script setup>
import { Link2Icon, TriangleAlertIcon } from "lucide-vue-next";
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import { fn_Qi } from "@/ssh/lib/provisionState.js";

const {
  t
} = useI18n();
const props = defineProps({
  proposal: {
    type: Object,
    required: true
  },
  busy: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['confirm', 'cancel']);
const computedValue = computed(() => fn_Qi(props.proposal));
</script>

<template>
  <div class="ssh-dl-card">
    <header class="ssh-dl-header">
      <TriangleAlertIcon
        v-if="computedValue.mode === 'blocked'"
        :size="16"
        :stroke-width="1.75"
        class="ssh-dl-icon-warn"
        aria-hidden="true"
      />
      <Link2Icon v-else :size="16" :stroke-width="1.75" class="ssh-dl-icon" aria-hidden="true" />
      <h3 class="ssh-dl-title">{{ t(computedValue.titleKey) }}</h3>
    </header>
    <p class="ssh-dl-body">{{ t(computedValue.bodyKey, computedValue.params) }}</p>
    <p v-if="computedValue.detailKey" class="ssh-dl-detail">{{ t(computedValue.detailKey, computedValue.params) }}</p>
    <dl v-if="computedValue.mode !== 'blocked'" class="ssh-dl-facts">
      <div class="ssh-dl-fact">
        <dt>{{ t('workbench.ssh_provision.deeplink.field.host') }}</dt>
        <dd class="ssh-mono">{{ computedValue.hostDisplay }}</dd>
      </div>
      <div v-if="computedValue.folderDisplay" class="ssh-dl-fact">
        <dt>{{ t('workbench.ssh_provision.deeplink.field.folder') }}</dt>
        <dd class="ssh-mono">{{ computedValue.folderDisplay }}</dd>
      </div>
      <div v-if="computedValue.promptDraft" class="ssh-dl-fact">
        <dt>{{ t('workbench.ssh_provision.deeplink.field.prompt') }}</dt>
        <dd class="ssh-mono ssh-dl-prompt">{{ computedValue.promptDraft }}</dd>
      </div>
    </dl>
    <WbAlert
      v-if="computedValue.plainTextNoticeKey"
      variant="info"
      :description="t(computedValue.plainTextNoticeKey)"
    />
    <footer class="ssh-dl-actions">
      <WbButton size="sm" variant="secondary" :disabled="busy" @click="emit('cancel')">{{ t(computedValue.secondaryKey) }}</WbButton>
      <WbButton
        v-if="computedValue.primaryKey"
        size="sm"
        variant="default"
        :loading="busy"
        @click="emit('confirm')"
      >{{ t(computedValue.primaryKey) }}</WbButton>
    </footer>
  </div>
</template>

<style scoped>
.ssh-dl-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ssh-dl-header {
  align-items: center;
  display: flex;
  gap: 8px;
}

.ssh-dl-icon {
  color: var(--wb-fg-1);
}

.ssh-dl-icon-warn {
  color: var(--wb-warning);
}

.ssh-dl-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  margin: 0;
}

.ssh-dl-body {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  line-height: 1.55;
  margin: 0;
}

.ssh-dl-detail {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  margin: 0;
}

.ssh-dl-facts {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  gap: 8px;
  margin: 0;
  padding: 12px;
}

.ssh-dl-fact,
.ssh-dl-facts {
  display: flex;
  flex-direction: column;
}

.ssh-dl-fact {
  gap: 2px;
}

.ssh-dl-fact dt {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.ssh-dl-fact dd {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-xs);
  margin: 0;
  word-break: break-all;
}

.ssh-dl-prompt {
  max-height: 120px;
  overflow-y: auto;
  white-space: pre-wrap;
}

.ssh-mono {
  font-family: var(--font-mono,ui-monospace,monospace);
}

.ssh-dl-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 4px;
}
</style>
