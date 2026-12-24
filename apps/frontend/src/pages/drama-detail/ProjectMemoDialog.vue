<script setup lang="ts">
import { XIcon } from "lucide-vue-next";
import { ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { showError } from "@/shared/lib/diagnostics.js";
import { const_assistant } from "@/ui/app-menu/lib/assistantThreads.js";
import CopilotMemoEditor from "@/copilot/CopilotMemoEditor.vue";

const props = defineProps({
  open: {
    type: Boolean
  },
  projectId: {}
});
const emit = defineEmits(['close', 'saved']);
const {
  t
} = useI18n();
const state = ref(false);
const state2 = ref({
  version: 0,
  items: []
});
async function fn() {
  state.value = true;
  try {
    state2.value = await const_assistant.get(`/projects/${props.projectId}/memo`);
  } catch (error) {
    showError(error);
    emit('close');
  } finally {
    state.value = false;
  }
}
watch(() => props.open, arg => {
  if (arg) {
    fn();
  }
}, {
  immediate: true
});
async function save(items) {
  try {
    state2.value = await const_assistant.put(`/projects/${props.projectId}/memo`, {
      items,
      version: state2.value.version
    });
    emit('saved', state2.value);
  } catch (error) {
    throw showError(error), await fn(), error;
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="sh-overlay" @click.self="$emit('close')">
      <section
        class="sh-dialog cp-memo-dialog"
        role="dialog"
        aria-modal="true"
        :aria-label="t('copilot.memo.project')"
        data-testid="project-memo-dialog"
      >
        <header class="sh-dialog-head">
          <h2 class="sh-dialog-title">{{ t('copilot.memo.project') }}</h2>
          <button
            type="button"
            class="sh-icon-btn"
            :title="t('common.close')"
            :aria-label="t('common.close')"
            @click="$emit('close')"
          >
            <XIcon :size="16" :stroke-width="1.75" />
          </button>
        </header>
        <div class="sh-dialog-body">
          <p v-if="state" class="cp-memo-loading">{{ t('common.loading') }}</p>
          <CopilotMemoEditor
            v-else
            scope="project"
            :title="t('copilot.memo.projectItems')"
            :hint="t('copilot.memo.projectHint')"
            :placeholder="t('copilot.memo.projectPlaceholder')"
            :items="state2.items"
            :save="save"
          />
        </div>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.cp-memo-dialog {
  width: min(520px,calc(100vw - 48px));
}

.cp-memo-loading {
  color: var(--text-3);
  font-size: var(--sh-font-sub);
  margin: 0;
}
</style>
