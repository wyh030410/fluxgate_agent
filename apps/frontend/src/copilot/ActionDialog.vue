<script setup>
import { FileUpIcon, LoaderCircleIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { toast2 } from "@/vendor/reka-ui.js";
import { fn__xe } from "@/shared/lib/modelSettings.js";

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  message: {
    type: String,
    default: ''
  },
  confirmText: {
    type: String,
    default: ''
  },
  cancelText: {
    type: String,
    default: ''
  },
  loading: {
    type: Boolean,
    default: false
  },
  danger: {
    type: Boolean,
    default: false
  },
  input: {
    type: String,
    default: ''
  },
  placeholder: {
    type: String,
    default: ''
  },
  modelValue: {
    type: String,
    default: ''
  },
  required: {
    type: Boolean,
    default: false
  },
  fileAccept: {
    type: String,
    default: ''
  }
});
const emit = defineEmits(['confirm', 'cancel', 'update:modelValue']);
const {
  t
} = useI18n();
const field = ref(null);
const confirmBtn = ref(null);
const computedValue = computed(() => String(props.modelValue || '').replace(/\s/g, '').length);
watch(() => props.open, async arg => {
  if (arg) {
    await nextTick();
    setTimeout(() => (field.value || confirmBtn.value)?.focus(), 60);
  }
});
function handleClick() {
  if (!props.loading) {
    emit('cancel');
  }
}
function handleClick2() {
  props.loading || props.required && !String(props.modelValue || '').trim() || emit('confirm', props.modelValue);
}
function handleKeydown(arg) {
  if (arg.key === 'Escape') {
    arg.preventDefault();
    handleClick();
    return;
  }
  if (arg.key === 'Enter') {
    if (props.input === 'text' && !(arg.ctrlKey || arg.metaKey) || arg.target?.tagName === 'BUTTON') return;
    arg.preventDefault();
    handleClick2();
  }
}
async function handleClick3() {
  const value = await fn__xe(props.fileAccept);
  if (value) {
    if (!value.text) {
      toast2.error(t('workbench.dialog.fileTooLarge'));
      return;
    }
    emit('update:modelValue', value.text);
  }
}
</script>

<template>
  <Teleport to="body">
    <Transition name="ad-overlay">
      <div v-if="open" class="ad-overlay sh-no-lite-anim" @mousedown.self="handleClick">
        <Transition name="ad-pop" appear="">
          <section
            class="sh-dialog ad-dialog sh-no-lite-anim"
            :class="{ wide: input === 'text' }"
            role="dialog"
            aria-modal="true"
            :aria-label="title"
            @keydown="handleKeydown"
          >
            <header class="sh-dialog-head ad-head">
              <h2 class="sh-dialog-title ad-title">{{ title }}</h2>
              <button
                type="button"
                class="sh-icon-btn ad-close dialog-close"
                :title="t('common.close')"
                :aria-label="t('common.close')"
                @click="handleClick"
              >
                <XIcon :size="16" :stroke-width="1.75" />
              </button>
            </header>
            <div class="sh-dialog-body ad-body sh-scroll">
              <p v-if="message" class="ad-message">{{ message }}</p>
              <slot />
              <input
                v-if="input === 'line'"
                ref_key="field"
                ref="field"
                class="sh-input ad-input"
                :value="modelValue"
                :placeholder="placeholder"
                :maxlength="500"
                @input="emit('update:modelValue', $event.target.value)"
              >
              <div v-else-if="input === 'text'" class="ad-text-wrap">
                <textarea
                  ref_key="field"
                  ref="field"
                  class="textarea ad-textarea"
                  :value="modelValue"
                  :placeholder="placeholder"
                  @input="emit('update:modelValue', $event.target.value)"
                ></textarea>
                <div class="ad-text-foot">
                  <span class="ad-count mono">{{ computedValue }}</span>
                  <button
                    v-if="fileAccept"
                    type="button"
                    class="sh-btn sh-btn-ghost sh-btn-sm"
                    @click="handleClick3"
                  >
                    <FileUpIcon :size="14" :stroke-width="1.75" />
                    <span>{{ t('workbench.dialog.pickFile') }}</span>
                  </button>
                </div>
              </div>
            </div>
            <footer class="sh-dialog-foot ad-foot">
              <button type="button" class="sh-btn sh-btn-secondary" :disabled="loading" @click="handleClick">{{ cancelText || t('common.cancel') }}</button>
              <button
                ref_key="confirmBtn"
                ref="confirmBtn"
                type="button"
                class="sh-btn ad-confirm"
                :class="danger ? 'ad-danger' : 'sh-btn-primary'"
                :disabled="loading || required &amp;&amp; !String(modelValue || '').trim()"
                @click="handleClick2"
              >
                <span class="ad-confirm-inner" :class="{ busy: loading }">
                  <span class="ad-confirm-label">{{ confirmText || t('common.confirm') }}</span>
                  <LoaderCircleIcon v-if="loading" :size="14" :stroke-width="1.75" class="animate-spin ad-spin" />
                </span>
              </button>
            </footer>
          </section>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.ad-overlay {
  align-items: center;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  background: var(--scrim);
  display: flex;
  inset: 0;
  justify-content: center;
  padding: 24px;
  position: fixed;
  z-index: 140;
}

.ad-dialog {
  width: min(460px,100%);
}

.ad-dialog.wide {
  width: min(720px,100%);
}

.ad-title {
  flex: 1;
}

.ad-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ad-message {
  color: var(--text-2);
  font-size: 14px;
  line-height: 1.65;
  margin: 0;
  white-space: pre-line;
}

.ad-input {
  border-radius: var(--sh-radius-md);
  font-size: 14px;
  height: 36px;
}

.ad-text-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ad-textarea {
  background: var(--bg-input);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  font-size: 14px;
  line-height: 1.7;
  max-height: 52vh;
  min-height: 240px;
  resize: vertical;
}

.ad-text-foot {
  align-items: center;
  display: flex;
  justify-content: space-between;
}

.ad-count {
  color: var(--text-3);
  font-size: 12.5px;
}

.ad-confirm {
  min-width: 84px;
}

.ad-confirm-inner {
  align-items: center;
  display: inline-flex;
  justify-content: center;
  position: relative;
}

.ad-confirm-inner.busy .ad-confirm-label {
  opacity: 0;
}

.ad-spin {
  left: 50%;
  margin: -7px 0 0 -7px;
  position: absolute;
  top: 50%;
}

.ad-danger {
  background: var(--action-danger);
  border-color: var(--action-danger);
  color: #fff;
}

.ad-danger:hover:not(:disabled) {
  background: var(--action-danger-solid-hover);
  border-color: var(--action-danger-solid-hover);
  color: #fff;
}

.ad-overlay-enter-active,
.ad-overlay-leave-active {
  transition: opacity var(--sh-dur-panel,.18s) var(--sh-ease);
}

.ad-overlay-enter-from,
.ad-overlay-leave-to {
  opacity: 0;
}

.ad-pop-enter-active {
  transition: opacity var(--sh-dur-panel,.18s) var(--sh-ease),transform var(--sh-dur-panel,.18s) var(--sh-ease);
}

.ad-pop-enter-from {
  opacity: 0;
  transform: translateY(6px);
}

@media (prefers-reduced-motion:reduce) {
  .ad-overlay-enter-active,
  .ad-overlay-leave-active,
  .ad-pop-enter-active {
    transition: none;
  }
}
</style>
