<script setup lang="ts">
import { ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";

const props = defineProps({
  sessionId: {},
  panel: {},
  bridge: {}
});
const {
  t
} = useI18n();
const state2 = ref(false);
const disabled = ref(false);
watch(() => [props.sessionId, props.panel], () => {
  state2.value = false;
});
async function handleClick() {
  if (!disabled.value) {
    disabled.value = true;
    try {
      state2.value = !(await props.bridge.dock(props.sessionId, props.panel));
    } catch {
      state2.value = true;
    } finally {
      disabled.value = false;
    }
  }
}
</script>

<template>
  <section class="wb-detached">
    <header class="wb-detached__head app-drag">
      <span class="wb-detached__title">{{ t(`wbArrange.${panel}`) }}</span>
      <WbButton
        variant="outline"
        size="sm"
        class="app-no-drag"
        :loading="disabled"
        :disabled="disabled"
        @click="handleClick"
      >{{ t('wbArrange.dock') }}</WbButton>
    </header>
    <p v-if="state2" class="wb-detached__error" role="alert">{{ t('wbArrange.windowError') }}</p>
    <div class="wb-detached__body">
      <slot :name="panel" :sessionId="sessionId" :attachOnly="true" />
    </div>
  </section>
</template>

<style scoped>
.wb-detached {
  color: var(--wb-fg-1);
  flex-direction: column;
  font-family: var(--font-body,system-ui,sans-serif);
  height: 100%;
  min-height: 0;
  min-width: 0;
}

.wb-detached,
.wb-detached__head {
  background: var(--wb-bg-canvas);
  display: flex;
}

.wb-detached__head {
  align-items: center;
  border-bottom: 1px solid var(--wb-border);
  flex-shrink: 0;
  gap: 8px;
  justify-content: space-between;
  min-height: var(--titlebar-h,48px);
  padding: 6px calc(12px + var(--titlebar-controls-w, 0px)) 6px calc(12px + var(--titlebar-controls-left, 0px));
}

.wb-detached__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 500;
}

.wb-detached__error {
  background: var(--wb-danger-bg);
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs);
  margin: 0;
  padding: 6px 12px;
}

.wb-detached__body {
  flex: 1;
  min-height: 0;
  min-width: 0;
}
</style>
