<script setup lang="ts">
import { StarsIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, ref, unref, useId } from "vue";
import { useI18n } from "vue-i18n";
import { fn__S } from "@/shared/lib/anchoredToast.js";
import WbButton from "@/shared/WbButton.vue";
import WbProgress from "@/shared/WbProgress.vue";
import UpdateNotes from "@/shared/UpdateNotes.vue";
import { fn_DS, fn_settingsAboutCheckFailedToast } from "@/shared/lib/updateCard.js";

const {
  t
} = useI18n();
const value = fn_settingsAboutCheckFailedToast();
const card = value.card;
const root = ref(null);
const ariaLabelledby = `update-card-title-${useId()}`;
const computedValue = computed(() => fn__S(card.value?.notes));
const computedValue2 = computed(() => {
  const status = card.value?.status;
  return t(status === 'downloaded' ? 'settings.about.restartInstall' : status === 'installing' ? 'shell.updateCard.installing' : 'shell.updateCard.install');
});
function handleClick() {
  value.install();
}
function handleClick2() {
  value.later();
}
function fn(arg) {
  if (arg.key !== 'Escape' || arg.defaultPrevented || !card.value) return;
  const activeElement = document.activeElement;
  activeElement && activeElement !== document.body && !root.value?.contains(activeElement) || fn_DS() || (arg.preventDefault(), handleClick2());
}
onMounted(() => document.addEventListener('keydown', fn));
onBeforeUnmount(() => document.removeEventListener('keydown', fn));
</script>

<template>
  <Transition name="update-card">
    <section
      v-if="card"
      ref_key="root"
      ref="root"
      class="update-card"
      data-update-card=""
      data-testid="update-card"
      role="dialog"
      aria-modal="false"
      aria-live="polite"
      :aria-labelledby="ariaLabelledby"
      @keydown.esc.stop.prevent="handleClick2"
    >
      <div class="update-card__head">
        <span class="update-card__icon" aria-hidden="true">
          <StarsIcon :size="15" :stroke-width="1.75" />
        </span>
        <h2 :id="ariaLabelledby" class="update-card__title">{{ t('shell.updateCard.title', { v: card.version }) }}</h2>
      </div>
      <div
        v-if="computedValue"
        class="update-card__notes"
        tabindex="0"
        :aria-label="t('shell.updateCard.notes')"
        data-testid="update-card-notes"
      >
        <UpdateNotes :notes="card.notes" />
      </div>
      <div v-if="card.status === 'downloading'" class="update-card__progress" data-testid="update-card-progress">
        <WbProgress :value="card.progress" />
        <span class="update-card__progress-text">{{ t('settings.about.downloading', { p: card.progress }) }}</span>
      </div>
      <p v-if="card.status === 'error' &amp;&amp; card.error" class="update-card__error" role="alert">{{ card.error }}</p>
      <div class="update-card__actions">
        <WbButton
          variant="ghost"
          size="sm"
          :disabled="card.status === 'installing'"
          data-testid="update-card-later"
          @click="handleClick2"
        >{{ t('shell.updateCard.later') }}</WbButton>
        <WbButton
          variant="default"
          size="sm"
          :loading="card.status === 'downloading' || card.status === 'installing'"
          data-testid="update-card-install"
          @click="handleClick"
        >{{ computedValue2 }}</WbButton>
      </div>
    </section>
  </Transition>
</template>

<style scoped>
.update-card {
  background: var(--wb-bg-popover);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-lg);
  box-shadow: var(--wb-shadow-lg);
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-sm,13px);
  gap: 10px;
  max-width: calc(100vw - 32px);
  padding: 14px 16px;
  position: fixed;
  right: 16px;
  top: 56px;
  width: 360px;
  z-index: var(--wb-z-floating-aside,45);
}

.update-card__head {
  align-items: center;
  display: flex;
  gap: 8px;
}

.update-card__icon {
  color: var(--wb-fg-2);
  display: inline-flex;
}

.update-card__title {
  color: var(--wb-fg-0,var(--wb-fg-1));
  font-size: var(--wb-text-base,14px);
  font-weight: 600;
  margin: 0;
}

.update-card__notes {
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  max-height: min(220px,40vh);
  overflow-y: auto;
  overscroll-behavior: contain;
  padding-right: 4px;
}

.update-card__notes:focus-visible {
  box-shadow: var(--wb-focus-ring);
  outline: none;
}

.update-card__progress {
  align-items: center;
  display: flex;
  gap: 10px;
}

.update-card__progress > :deep(:first-child) {
  flex: 1;
}

.update-card__progress-text {
  color: var(--wb-fg-2);
  flex: none;
  font-variant-numeric: tabular-nums;
}

.update-card__error {
  color: var(--wb-danger-fg,var(--wb-danger));
  margin: 0;
}

.update-card__actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.update-card-enter-active,
.update-card-leave-active {
  transition: opacity var(--wb-dur-normal,.2s) var(--wb-ease-out),transform var(--wb-dur-normal,.2s) var(--wb-ease-out);
}

.update-card-enter-from,
.update-card-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (prefers-reduced-motion:reduce) {
  .update-card-enter-active,
  .update-card-leave-active {
    transition: none;
  }
}
</style>
