<script setup lang="ts">
import { onMounted, onUnmounted, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { studioDesktop } from "@/shared/lib/theme.js";
import WbSpinner from "@/shared/WbSpinner.vue";
import WbButton from "@/shared/WbButton.vue";

const {
  t
} = useI18n();
const value = studioDesktop();
const state4 = ref(false);
const disabled = ref(false);
let value2 = null;
async function handleClick() {
  if (!(!value?.cancelPendingQuit || disabled.value)) {
    disabled.value = true;
    try {
      if ((await value.cancelPendingQuit())?.ok) {
        state4.value = false;
      }
    } catch {} finally {
      disabled.value = false;
    }
  }
}
onMounted(() => {
  if (value?.onQuitPending) {
    value2 = value.onQuitPending(arg => {
      state4.value = arg.pending === true;
    });
    value.quitPending?.().then(arg => {
      if (arg?.ok) {
        state4.value = arg.pending === true;
      }
    }).catch(() => {});
  }
});
onUnmounted(() => {
  value2?.();
});
</script>

<template>
  <Teleport to="body">
    <Transition name="quit-pending">
      <div v-if="state4" class="quit-pending" role="status" aria-live="polite">
        <WbSpinner size="sm" aria-hidden="true" />
        <span class="quit-pending-text">{{ t('app.quitPending') }}</span>
        <WbButton
          variant="outline"
          size="xs"
          class="quit-pending-cancel"
          :loading="disabled"
          :disabled="disabled"
          @click="handleClick"
        >{{ t('app.quitPendingCancel') }}</WbButton>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.quit-pending {
  align-items: center;
  background: var(--wb-bg-popover);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-pill);
  bottom: 20px;
  box-shadow: var(--wb-shadow-md);
  color: var(--wb-fg-0);
  display: flex;
  font-size: var(--wb-text-sm);
  gap: 10px;
  left: 50%;
  max-width: calc(100vw - 24px);
  padding: 8px 10px 8px 14px;
  position: fixed;
  transform: translate(-50%);
  z-index: var(--wb-z-toast,260);
}

.quit-pending-text {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.quit-pending-cancel {
  border-radius: var(--wb-radius-pill);
  flex-shrink: 0;
}

.quit-pending-enter-active,
.quit-pending-leave-active {
  transition: opacity var(--wb-dur-normal) var(--wb-ease-out),transform var(--wb-dur-normal) var(--wb-ease-out);
}

.quit-pending-enter-from,
.quit-pending-leave-to {
  opacity: 0;
  transform: translate(-50%,6px);
}

@media (prefers-reduced-motion:reduce) {
  .quit-pending-enter-active,
  .quit-pending-leave-active {
    transition: none !important;
  }
}
</style>
