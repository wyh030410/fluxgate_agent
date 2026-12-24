<script>
import { computed, nextTick, onBeforeUnmount, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { destination, fn_tA } from "@/workbench/lib/computerUsePrompt.js";

function fn_JR3(arg, arg2, arg3, arg4) {
  const value = Math.max(0, Math.min(arg.length, Number(arg2) || 0)),
    value2 = Math.max(value, Math.min(arg.length, Number(arg3) || value)),
    value3 = String(arg4 ?? '');
  return {
    value: `${arg.slice(0, value)}${value3}${arg.slice(value2)}`,
    cursor: value + value3.length
  };
}
</script>

<script setup>
const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  provider: {
    type: String,
    default: 'fluxgate_gateway',
    validator: arg => ['fluxgate_gateway', 'windows_offline'].includes(arg)
  },
  inputElement: {
    type: Object,
    default: null
  },
  disabled: {
    type: Boolean,
    default: false
  },
  transcribe: {
    type: Function,
    required: true
  }
});
const emit = defineEmits(['update:modelValue']);
const {
  t
} = useI18n();
const state2 = ref('idle');
const state3 = ref('');
const state4 = ref(false);
const microphoneButton = ref(null);
const confirmationDialog = ref(null);
const cancelConsentButton = ref(null);
let value;
let value2 = {
  start: 0,
  end: 0
};
const value3 = fn_tA({
  transcribe: arg => props.transcribe(arg),
  confirmRemote: () => new Promise(resolve => {
    value = resolve;
    state4.value = true;
  }),
  onState: value4 => {
    state2.value = value4;
    if (value4 !== 'error') {
      state3.value = '';
    }
  },
  onError: value4 => {
    state3.value = value4;
  },
  onTranscript: arg => {
    if (props.disabled) return;
    const inputElement2 = props.inputElement,
      value4 = inputElement2 ? {
        start: inputElement2.selectionStart,
        end: inputElement2.selectionEnd
      } : value2,
      value5 = fn_JR3(props.modelValue, value4.start, value4.end, arg);
    emit('update:modelValue', value5.value);
    nextTick(() => {
      !inputElement2 || props.disabled || (inputElement2.focus(), inputElement2.setSelectionRange(value5.cursor, value5.cursor));
    });
  }
});
const computedValue = computed(() => ['requesting', 'processing', 'confirming'].includes(state2.value));
const ariaLabel = computed(() => state2.value === 'recording' ? t('workbench.voice.stopRecording') : computedValue.value ? t('workbench.voice.cancel') : t('workbench.voice.startRecording'));
const computedValue2 = computed(() => {
  if (state3.value) return t(`workbench.voice.errors.${state3.value}`);
  const value4 = {
    requesting: 'requestingPermission',
    recording: 'recording',
    processing: 'transcribing',
    confirming: 'confirmDestination'
  }[state2.value];
  return value4 ? t(`workbench.voice.${value4}`) : '';
});
function handleClick() {
  if (state3.value = '', state2.value === 'recording') {
    value3.stop();
  } else if (computedValue.value) {
    handleClick2();
  } else {
    const inputElement2 = props.inputElement;
    value2 = inputElement2 ? {
      start: inputElement2.selectionStart,
      end: inputElement2.selectionEnd
    } : {
      start: props.modelValue.length,
      end: props.modelValue.length
    };
    value3.start(props.provider);
  }
}
function fn(arg) {
  state4.value = false;
  value?.(arg);
  value = undefined;
  nextTick(() => microphoneButton.value?.focus());
}
function handleClick2() {
  fn(false);
  value3.cancel();
}
watch(state4, async arg => {
  if (arg) {
    await nextTick();
    confirmationDialog.value?.showModal();
    cancelConsentButton.value?.focus();
  }
});
watch(() => props.disabled, arg => {
  if (arg) {
    handleClick2();
  }
});
onBeforeUnmount(() => {
  fn(false);
  value3.destroy();
});
</script>

<template>
  <span class="voice-capture" :class="{ 'is-recording': state2 === 'recording' }">
    <span v-if="computedValue2 || state2 === 'recording'" class="voice-capture__pill">
      <span v-if="state2 === 'recording'" class="voice-capture__dot" aria-hidden="true" />
      <span
        v-if="computedValue2"
        class="voice-capture__status"
        :role="state3 ? 'alert' : 'status'"
        aria-live="polite"
      >{{ computedValue2 }}</span>
      <button v-if="state2 === 'recording'" class="voice-capture__cancel" type="button" @click="handleClick2">{{ t('workbench.voice.cancel') }}</button>
    </span>
    <button
      ref_key="microphoneButton"
      ref="microphoneButton"
      class="voice-capture__button"
      type="button"
      :disabled="disabled"
      :aria-label="ariaLabel"
      :aria-pressed="state2 === 'recording'"
      @click="handleClick"
    >
      <svg v-if="computedValue" aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path d="m7 7 10 10M7 17 17 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
      </svg>
      <svg v-else-if="state2 !== 'recording'" aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <rect x="9" y="3" width="6" height="12" rx="3" stroke="currentColor" stroke-width="1.8" />
        <path
          d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3m-4 0h8"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
        />
      </svg>
      <svg v-else aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
        <rect x="7" y="7" width="10" height="10" rx="2" />
      </svg>
    </button>
    <dialog
      v-if="state4"
      ref_key="confirmationDialog"
      ref="confirmationDialog"
      class="voice-capture__dialog"
      role="alertdialog"
      aria-modal="true"
      data-wb-overlay="true"
      :aria-label="t('workbench.voice.remoteTitle')"
      @cancel.prevent="fn(false)"
    >
      <h2>{{ t('workbench.voice.remoteTitle') }}</h2>
      <p>{{ t('workbench.voice.remoteDescription') }}</p>
      <code>{{ destination }}</code>
      <div class="voice-capture__actions">
        <button
          ref_key="cancelConsentButton"
          ref="cancelConsentButton"
          type="button"
          class="voice-capture__cancel-btn"
          @click="fn(false)"
        >{{ t('workbench.voice.cancel') }}</button>
        <button type="button" class="voice-capture__confirm" @click="fn(true)">{{ t('workbench.voice.sendAudio') }}</button>
      </div>
    </dialog>
  </span>
</template>

<style scoped>
.voice-capture {
  max-width: 100%;
}

.voice-capture,
.voice-capture__pill {
  align-items: center;
  display: inline-flex;
  gap: 6px;
}

.voice-capture__pill {
  background: var(--wb-bg-subtle,var(--bg-1));
  border: 1px solid var(--wb-border,var(--border));
  border-radius: var(--wb-radius-pill,9999px);
  max-width: 240px;
  min-height: var(--wb-h-sm,28px);
  padding: 0 8px;
}

.voice-capture__dot {
  animation: wb-voice-pulse 1.1s ease-in-out infinite;
  background: var(--wb-danger,#dc2626);
  border-radius: 50%;
  flex-shrink: 0;
  height: 7px;
  width: 7px;
}

.voice-capture__button {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-pill,9999px);
  color: var(--wb-fg-2,var(--text-1));
  cursor: pointer;
  display: grid;
  flex-shrink: 0;
  height: var(--wb-h-md,32px);
  outline: none;
  place-items: center;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out,ease-out),color var(--wb-dur-fast,.15s) var(--wb-ease-out,ease-out);
  width: var(--wb-h-md,32px);
}

.voice-capture.is-recording .voice-capture__button {
  background: var(--wb-danger-bg,rgba(220,38,38,.08));
  color: var(--wb-danger-fg,#b91c1c);
}

.voice-capture__button:hover:not(:disabled) {
  background: var(--wb-bg-hover,var(--bg-hover));
  color: var(--wb-fg-0,var(--text-0));
}

.voice-capture__actions button:focus-visible,
.voice-capture__button:focus-visible,
.voice-capture__cancel:focus-visible {
  box-shadow: var(--wb-ring,0 0 0 2px var(--button-focus));
  outline: none;
}

.voice-capture__button:disabled {
  cursor: default;
  opacity: var(--wb-disabled-opacity,.56);
}

.voice-capture__button svg {
  height: 17px;
  width: 17px;
}

.voice-capture__cancel {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,var(--radius-sm));
  color: var(--wb-fg-1,var(--text-1));
  cursor: pointer;
  font: 500 var(--wb-text-xs,12px)/1.3 var(--font-body);
  outline: none;
  padding: 2px 6px;
  white-space: nowrap;
}

.voice-capture__cancel:hover {
  background: var(--wb-bg-hover,var(--bg-hover));
  color: var(--wb-fg-0,var(--text-0));
}

.voice-capture__status {
  color: var(--wb-fg-2,var(--text-2));
  font: 400 var(--wb-text-xs,12px)/1.35 var(--font-body);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.voice-capture__dialog {
  background: var(--wb-bg-popover,var(--bg-1));
  border: 1px solid var(--wb-border-control,var(--border));
  border-radius: var(--wb-radius-xl,var(--radius-lg));
  box-shadow: var(--wb-shadow-lg,var(--shadow-elevated));
  box-sizing: border-box;
  color: var(--wb-fg-1,var(--text-0));
  max-height: calc(100vh - 32px);
  overflow-y: auto;
  padding: 22px 24px 20px;
  width: min(440px,calc(100vw - 32px));
}

.voice-capture__dialog::backdrop {
  -webkit-backdrop-filter: blur(var(--wb-scrim-blur,0));
  backdrop-filter: blur(var(--wb-scrim-blur,0));
  background: var(--wb-scrim,var(--scrim));
}

.voice-capture__dialog h2 {
  color: var(--wb-fg-0,var(--text-0));
  font: 600 19px/1.3 var(--font-serif,var(--font-display));
  margin: 0 0 8px;
}

.voice-capture__dialog p {
  color: var(--wb-fg-2,var(--text-1));
  font: 400 var(--wb-text-sm,13px)/1.5 var(--font-body);
  margin: 0 0 12px;
}

.voice-capture__dialog code {
  background: var(--wb-bg-subtle,transparent);
  border: 1px solid var(--wb-border,var(--border));
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-fg-0,var(--text-0));
  display: block;
  font: 400 var(--wb-text-xs,12px)/1.5 var(--font-mono);
  overflow-wrap: anywhere;
  padding: 8px 10px;
}

.voice-capture__actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 20px;
}

.voice-capture__actions button {
  background: var(--wb-bg-surface,var(--bg-1));
  border: 1px solid var(--wb-border-control,var(--border));
  border-radius: var(--wb-radius-md,var(--radius-sm));
  color: var(--wb-fg-1,var(--text-0));
  cursor: pointer;
  font: 500 var(--wb-text-sm,13px)/1 var(--font-body);
  min-height: var(--wb-h-md,32px);
  outline: none;
  padding: 0 14px;
}

.voice-capture__actions .voice-capture__confirm {
  background: var(--wb-primary,var(--action-primary));
  border-color: transparent;
  box-shadow: var(--wb-rim-primary,none),var(--wb-shadow-xs,none);
  color: var(--wb-primary-fg,var(--action-primary-text));
}

@keyframes wb-voice-pulse {
  0%,
  to {
    opacity: 1;
  }
  50% {
    opacity: .35;
  }
}

:global(html.lite) {
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}

@media (prefers-reduced-motion:reduce) {
  .voice-capture__button {
    transition: none;
  }
  .voice-capture__dot {
    animation: none;
  }
  .voice-capture__dialog::backdrop {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
  }
}
</style>
