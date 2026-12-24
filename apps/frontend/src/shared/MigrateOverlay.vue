<script setup lang="ts">
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbProgress from "@/shared/WbProgress.vue";
import WbFrame from "@/shared/WbFrame.vue";
import { fn_migratePhasesMovingProgress } from "@/shared/lib/migrateState.js";

const {
  t
} = useI18n();
const {
  state: state4
} = fn_migratePhasesMovingProgress();
</script>

<template>
  <Teleport to="body">
    <div
      v-if="state4.active"
      class="migrate-overlay"
      role="dialog"
      aria-modal="true"
      :aria-label="t('migrate.title')"
    >
      <WbFrame class="migrate-box" panel-padding="lg">
        <WbSpinner size="lg" class="migrate-spinner" aria-hidden="true" />
        <div class="migrate-title">{{ t('migrate.title') }}</div>
        <div class="migrate-msg">{{ state4.message }}</div>
        <WbProgress :value="state4.percent" size="sm" :aria-label="t('migrate.title')" />
        <div class="migrate-hint">{{ t('migrate.hint') }}</div>
      </WbFrame>
    </div>
  </Teleport>
</template>

<style scoped>
.migrate-overlay {
  -webkit-backdrop-filter: blur(var(--wb-scrim-blur));
  backdrop-filter: blur(var(--wb-scrim-blur));
  background: var(--wb-scrim);
  inset: 0;
  justify-content: center;
  padding: 16px;
  position: fixed;
  z-index: var(--wb-z-splash,300);
}

.migrate-box,
.migrate-overlay {
  align-items: center;
  display: flex;
}

.migrate-box {
  background: var(--wb-bg-popover);
  border-color: var(--wb-border-control);
  box-shadow: var(--wb-shadow-lg);
  color: var(--wb-fg-0);
  flex-direction: column;
  gap: 12px;
  width: min(380px,calc(100vw - 32px));
}

.migrate-spinner {
  color: var(--wb-primary);
}

.migrate-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
}

.migrate-msg {
  color: var(--wb-fg-2);
  min-height: 18px;
}

.migrate-hint,
.migrate-msg {
  font-size: var(--wb-text-xs);
  text-align: center;
}

.migrate-hint {
  color: var(--wb-fg-3);
}
</style>

<style>
html.lite {
  -webkit-backdrop-filter: none;
  backdrop-filter: none;
}
</style>
