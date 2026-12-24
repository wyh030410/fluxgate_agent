<script setup>
import { LoaderCircleIcon, XIcon } from "lucide-vue-next";
import { onUnmounted, unref, watch } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  type: {
    type: String,
    default: 'character'
  },
  typeLabel: {
    type: String,
    default: ''
  },
  saving: {
    type: Boolean,
    default: false
  },
  draft: {
    type: Object,
    required: true
  }
});
const emit = defineEmits(['close', 'update-draft', 'save']);
const {
  t
} = useI18n();
function fn(arg) {
  if (arg.key === 'Escape') {
    emit('close');
  }
}
watch(() => props.open, arg => {
  if (!(typeof window > 'u')) {
    if (arg) {
      window.addEventListener('keydown', fn);
    } else {
      window.removeEventListener('keydown', fn);
    }
  }
}, {
  immediate: true
});
onUnmounted(() => {
  if (typeof window < 'u') {
    window.removeEventListener('keydown', fn);
  }
});
</script>

<template>
  <div v-if="open" class="sh-overlay asset-create-overlay" @click.self="emit('close')">
    <section
      class="sh-dialog asset-create-dialog"
      role="dialog"
      aria-modal="true"
      :aria-label="t('episode.create.title', { type: typeLabel })"
    >
      <header class="sh-dialog-head">
        <h2 class="sh-dialog-title">{{ t('episode.create.title', { type: typeLabel }) }}</h2>
        <button
          type="button"
          class="sh-icon-btn dialog-close"
          :title="t('common.close')"
          :aria-label="t('common.close')"
          @click="emit('close')"
        >
          <XIcon :size="16" :stroke-width="1.75" />
        </button>
      </header>
      <div class="sh-dialog-body asset-create-body sh-scroll">
        <template v-if="type === 'character'">
          <label class="field">
            <span class="field-label">{{ t('episode.create.name') }}</span>
            <input
              :value="draft.name"
              class="sh-input create-input"
              :placeholder="t('episode.create.namePlaceholderChar')"
              @input="emit('update-draft', 'name', $event.target.value)"
            >
          </label>
          <label class="field">
            <span class="field-label">{{ t('episode.create.roleField') }}</span>
            <input
              :value="draft.role"
              class="sh-input create-input"
              :placeholder="t('episode.create.rolePlaceholder')"
              @input="emit('update-draft', 'role', $event.target.value)"
            >
          </label>
          <label class="field">
            <span class="field-label">{{ t('episode.asset.appearanceField') }}</span>
            <textarea
              :value="draft.appearance"
              class="textarea create-textarea"
              rows="3"
              :placeholder="t('episode.create.appearancePlaceholder')"
              @input="emit('update-draft', 'appearance', $event.target.value)"
            ></textarea>
          </label>
          <label class="field">
            <span class="field-label">{{ t('episode.asset.stylingField') }}</span>
            <textarea
              :value="draft.styling"
              class="textarea create-textarea"
              rows="2"
              :placeholder="t('episode.create.stylingPlaceholder')"
              @input="emit('update-draft', 'styling', $event.target.value)"
            ></textarea>
          </label>
        </template>
        <template v-else-if="type === 'scene'">
          <label class="field">
            <span class="field-label">{{ t('episode.create.location') }}</span>
            <input
              :value="draft.location"
              class="sh-input create-input"
              :placeholder="t('episode.create.locationPlaceholder')"
              @input="emit('update-draft', 'location', $event.target.value)"
            >
          </label>
          <label class="field">
            <span class="field-label">{{ t('episode.create.time') }}</span>
            <input
              :value="draft.time"
              class="sh-input create-input"
              :placeholder="t('episode.create.timePlaceholder')"
              @input="emit('update-draft', 'time', $event.target.value)"
            >
          </label>
          <label class="field">
            <span class="field-label">{{ t('episode.asset.sceneDescField') }}</span>
            <textarea
              :value="draft.prompt"
              class="textarea create-textarea"
              rows="3"
              :placeholder="t('episode.create.sceneDescPlaceholder')"
              @input="emit('update-draft', 'prompt', $event.target.value)"
            ></textarea>
          </label>
          <label class="field">
            <span class="field-label">{{ t('episode.asset.sceneLightField') }}</span>
            <input
              :value="draft.lighting"
              class="sh-input create-input"
              :placeholder="t('episode.create.lightPlaceholder')"
              @input="emit('update-draft', 'lighting', $event.target.value)"
            >
          </label>
        </template>
        <template v-else>
          <label class="field">
            <span class="field-label">{{ t('episode.create.name') }}</span>
            <input
              :value="draft.name"
              class="sh-input create-input"
              :placeholder="t('episode.create.namePlaceholderProp')"
              @input="emit('update-draft', 'name', $event.target.value)"
            >
          </label>
          <label class="field">
            <span class="field-label">{{ t('episode.create.typeField') }}</span>
            <input
              :value="draft.type"
              class="sh-input create-input"
              :placeholder="t('episode.create.typePlaceholder')"
              @input="emit('update-draft', 'type', $event.target.value)"
            >
          </label>
          <label class="field">
            <span class="field-label">{{ t('episode.asset.appearanceOfObject') }}</span>
            <textarea
              :value="draft.description"
              class="textarea create-textarea"
              rows="3"
              :placeholder="t('episode.create.appearanceOnlyPlaceholder')"
              @input="emit('update-draft', 'description', $event.target.value)"
            ></textarea>
          </label>
        </template>
      </div>
      <footer class="sh-dialog-foot">
        <button type="button" class="sh-btn sh-btn-secondary" @click="emit('close')">{{ t('common.cancel') }}</button>
        <button type="button" class="sh-btn sh-btn-primary" :disabled="saving" @click="emit('save')">
          <LoaderCircleIcon v-if="saving" :size="14" :stroke-width="1.75" class="animate-spin" />
          <span>{{ t('common.add') }}</span>
        </button>
      </footer>
    </section>
  </div>
</template>

<style scoped>
.asset-create-dialog {
  width: min(480px,calc(100vw - 48px));
}

.asset-create-body {
  gap: 12px;
}

.asset-create-body,
.field {
  display: flex;
  flex-direction: column;
}

.field {
  gap: 6px;
}

.field-label {
  color: var(--text-2);
  font-size: 12px;
  font-weight: 500;
}

.create-input {
  height: 36px;
}

.create-input,
.create-textarea {
  border-radius: var(--sh-radius-md);
}

.create-textarea {
  background: var(--bg-input);
  border: 1px solid var(--border);
  box-shadow: none;
}
</style>
