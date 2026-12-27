<script lang="ts">
import { CheckIcon, CopyIcon } from "lucide-vue-next";
import { computed, inject, onBeforeUnmount, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { errorActions } from "@/workbench/lib/errorActions.js";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbButton from "@/shared/WbButton.vue";
import { fn_SW } from "@/shared/lib/desktopStatus.js";
import WbTooltip from "@/shared/WbTooltip.vue";
import { fn_mn, fn_vn } from "@/ssh/lib/provisionApi.js";
import { RETRY_KEY } from "@/ssh/lib/workbenchUiState.js";

function fn_K1(arg) {
  const {
    code,
    message,
    hint,
    scope,
    retryable,
    ts
  } = arg;
  return JSON.stringify({
    code,
    message,
    hint,
    scope,
    retryable,
    ts
  }, null, 2);
}
function fn_Co(arg) {
  return arg.trim().replace(/[\s.。!！?？;；:：]+$/u, '');
}
</script>

<script setup lang="ts">
const props = defineProps({
  item: {},
  announce: {
    type: Boolean,
    default: true
  }
});
const emit = defineEmits(['recover', 'copy']);
const {
  t,
  te
} = useI18n();
const anchoredToast = useAnchoredToast();
const state2 = ref(false);
let value = null;
const computedValue = computed(() => `workbenchChat.errors.${props.item.code}`);
const computedValue2 = computed(() => te(`${computedValue.value}.title`));
const computedValue3 = computed(() => computedValue2.value ? t(`${computedValue.value}.title`) : props.item.code);
const computedValue4 = computed(() => {
  if (props.item.code === 'RATE_LIMITED' && new RegExp('\\p{Script=Han}', 'u').test(props.item.message)) return fn_Co(props.item.message);
  const hint = props.item.hint;
  return fn_vn(hint, t, te) || (computedValue2.value && te(`${computedValue.value}.reason`) ? t(`${computedValue.value}.reason`) : fn_Co(props.item.message));
});
// `nextRetry` names the button, so it is said only while the button is there.
const computedValue5 = computed(() => {
  const key = `${computedValue.value}.${actions.value.includes('retry') && te(`${computedValue.value}.nextRetry`) ? 'nextRetry' : 'next'}`;
  return computedValue2.value && te(key) ? fn_Co(t(key)) : '';
});
const computedValue6 = computed(() => props.item.hint && !fn_mn(props.item.hint, te) ? props.item.hint : '');
// 'ready', 'busy' (a turn runs) or 'gone' (the conversation went on after this message).
const retryStateOf = inject(RETRY_KEY, null);
const retryState = computed(() => retryStateOf?.value?.(props.item) ?? 'ready');
const actions = computed(() => errorActions(props.item).filter(action => action !== 'retry' || retryState.value !== 'gone'));
async function handleClick(arg) {
  const value2 = fn_K1(props.item);
  emit('copy', value2);
  await fn_SW(value2);
  state2.value = true;
  if (value) {
    clearTimeout(value);
  }
  value = setTimeout(() => {
    state2.value = false;
  }, 1500);
  const currentTarget = arg.currentTarget;
  if (currentTarget && typeof currentTarget.getBoundingClientRect == 'function') {
    anchoredToast.show(currentTarget, t('workbenchChat.error.copied'), {
      duration: 1500
    });
  }
}
onBeforeUnmount(() => {
  if (value) {
    clearTimeout(value);
  }
});
</script>

<template>
  <section class="wb-error" :data-error-code="item.code" data-testid="workbench-error-card">
    <span class="wb-error__dot" aria-hidden="true" />
    <div class="wb-error__body">
      <p class="wb-error__text" :role="announce ? 'alert' : undefined" data-testid="workbench-error-text"><strong class="wb-error__title">{{ computedValue3 }}</strong>{{ t('workbenchChat.error.separator') }}<span class="wb-error__reason">{{ computedValue4 }}</span>{{ t('workbenchChat.error.period') }}<template v-if="computedValue5"><span class="wb-error__next">{{ computedValue5 }}</span>{{ t('workbenchChat.error.period') }}</template></p>
      <p class="wb-error__meta">
        <WbTooltip :text="item.message">
          <code
            :aria-label="`${t('workbenchChat.error.codeLabel')} ${item.code}`"
            data-testid="workbench-error-code"
          >{{ item.code }}</code>
        </WbTooltip>
        <code v-if="computedValue6" class="wb-error__hint">{{ computedValue6 }}</code>
      </p>
    </div>
    <div class="wb-error__actions">
      <WbButton
        v-for="(action, index) in actions"
        :key="action"
        :variant="index ? 'ghost' : 'outline'"
        size="xs"
        :disabled="action === 'retry' &amp;&amp; retryState === 'busy'"
        :data-action="action"
        :data-testid="index ? 'workbench-error-recover-more' : 'workbench-error-recover'"
        @click="emit('recover', action)"
      >{{ t(`workbenchChat.recovery.${action}`) }}</WbButton>
      <WbTooltip :text="state2 ? t('workbenchChat.error.copied') : t('workbenchChat.error.copyDiagnostics')">
        <WbButton
          variant="ghost"
          size="icon-xs"
          class="wb-error__copy"
          :aria-label="t('workbenchChat.error.copyDiagnostics')"
          data-testid="workbench-error-copy"
          @click="handleClick"
        >
          <CheckIcon v-if="state2" :size="14" :stroke-width="1.75" aria-hidden="true" />
          <CopyIcon v-else :size="14" :stroke-width="1.75" aria-hidden="true" />
        </WbButton>
      </WbTooltip>
    </div>
  </section>
</template>

<style scoped>
.wb-error {
  align-items: flex-start;
  color: var(--wb-fg-1);
  display: flex;
  gap: 10px;
  padding: 8px 0;
}

.wb-error__dot {
  background: var(--wb-danger);
  border-radius: 50%;
  flex: none;
  height: 6px;
  margin-top: 8px;
  width: 6px;
}

.wb-error__body {
  flex: 1;
  min-width: 0;
}

.wb-error__text {
  font: var(--wb-text-base,14px)/1.6 var(--font-content);
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-error__title {
  color: var(--wb-danger-fg);
  font-weight: 600;
}

.wb-error__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 2px 0 0;
}

.wb-error__meta code {
  color: var(--wb-fg-3);
  font: 13px/1.5 var(--font-mono);
}

.wb-error__actions {
  align-items: center;
  display: flex;
  flex: none;
  gap: 4px;
}

.wb-error__copy {
  color: var(--wb-fg-3);
}

@media (max-width:639px) {
  .wb-error {
    flex-wrap: wrap;
  }
  .wb-error__actions {
    margin-left: 16px;
  }
}
</style>
