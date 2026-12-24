<script lang="ts">
import { GlobeIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbBadge from "@/shared/WbBadge.vue";
import { fn_errorsLimit, isFailed } from "@/shared/lib/planErrors.js";
import { useComputerUse } from "@/shared/lib/computerUseApi.js";

function fn_is(arg) {
  return !!arg.url && (arg.state === 'running' || arg.state === 'detected');
}
</script>

<script setup lang="ts">
const props = defineProps({
  sessionId: {},
  server: {}
});
const emit = defineEmits(['opened']);
const {
  t
} = useI18n();
const computerUse = useComputerUse();
const loading = ref(false);
const state = ref('');
const computedValue = computed(() => computerUse.available && fn_is(props.server));
const computedValue2 = computed(() => state.value || props.server.error || '');
const variant = computed(() => props.server.state === 'running' || props.server.state === 'detected' ? 'success' : props.server.state === 'starting' ? 'warning' : props.server.state === 'failed' ? 'danger' : 'neutral');
async function handleClick() {
  if (!computedValue.value || loading.value) return;
  const sessionId2 = props.sessionId;
  loading.value = true;
  state.value = '';
  try {
    const value = await computerUse.open(sessionId2, props.server.url, {
      reuse: true
    });
    if (isFailed(value)) {
      state.value = t(`workbench.browser.${fn_errorsLimit(value)}`);
    } else {
      emit('opened', {
        sessionId: sessionId2,
        tabId: value.tab.tabId
      });
    }
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="wb-server-card" :data-state="server.state">
    <span class="wb-server-card__dot" :class="`is-${server.state}`" aria-hidden="true" />
    <div class="wb-server-card__text">
      <div class="wb-server-card__title">
        <span class="wb-server-card__label">{{ server.label }}</span>
        <WbBadge :variant="variant" size="sm">{{ t(`workbench.browser.server.${server.state}`) }}</WbBadge>
      </div>
      <div class="wb-server-card__url" :title="server.url">{{ server.url }}</div>
      <div v-if="computedValue2" class="wb-server-card__error" role="alert">{{ computedValue2 }}</div>
    </div>
    <WbTooltip
      :text="computerUse.available ? t('workbench.browser.server.openHint') : t('workbench.browser.unavailable')"
    >
      <span class="wb-server-card__action">
        <WbButton
          variant="outline"
          size="sm"
          :disabled="!computedValue || loading"
          :loading="loading"
          :aria-label="`${t('workbench.browser.server.open')} ${server.url}`"
          @click="handleClick"
        ><template #icon>
            <GlobeIcon :size="14" :stroke-width="1.75" />
          </template> {{ t('workbench.browser.server.open') }}</WbButton>
      </span>
    </WbTooltip>
  </div>
</template>

<style scoped>
.wb-server-card {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg,10px);
  display: flex;
  gap: 12px;
  min-width: 0;
  padding: 10px 12px;
}

.wb-server-card__dot {
  background: var(--wb-fg-3);
  border-radius: 50%;
  flex: none;
  height: 8px;
  width: 8px;
}

.wb-server-card__dot.is-detected,
.wb-server-card__dot.is-running {
  background: var(--wb-success);
}

.wb-server-card__dot.is-starting {
  background: var(--wb-warning);
}

.wb-server-card__dot.is-failed {
  background: var(--wb-danger);
}

.wb-server-card__text {
  flex: 1 1 auto;
  min-width: 0;
}

.wb-server-card__title {
  align-items: center;
  color: var(--wb-fg-0);
  display: flex;
  font-size: var(--wb-text-sm,13px);
  font-weight: 500;
  gap: 8px;
}

.wb-server-card__label,
.wb-server-card__url {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-server-card__url {
  color: var(--wb-fg-2);
  font-family: var(--font-mono,ui-monospace,monospace);
}

.wb-server-card__error,
.wb-server-card__url {
  font-size: var(--wb-text-xs,12px);
  margin-top: 2px;
}

.wb-server-card__error {
  color: var(--wb-danger);
}

.wb-server-card__action {
  display: inline-flex;
  flex: none;
}
</style>
