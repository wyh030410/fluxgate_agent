<script setup lang="ts">
import { MousePointerClickIcon, XIcon } from "lucide-vue-next";
import { computed, inject, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbTooltip from "@/shared/WbTooltip.vue";
import { ELEMENT_PICKING } from "@/workbench/lib/previewServers.js";

const props = defineProps({
  disabled: {
    type: Boolean
  },
  /** Why it is disabled. */
  reason: {
    default: ''
  }
});
const value = inject(ELEMENT_PICKING, null);
const {
  t
} = useI18n();
const ariaLabel = computed(() => t(`workbench.previewServers.elementRef.${value?.picking.value ? 'cancelPick' : 'pick'}`));
const label = computed(() => props.disabled && props.reason && !value?.picking.value ? `${ariaLabel.value} · ${props.reason}` : ariaLabel.value);
</script>

<template>
  <WbTooltip v-if="value" :text="label">
    <span class="wb-element-pick-wrap">
      <button
        type="button"
        class="wb-element-pick"
        :disabled="disabled &amp;&amp; !value?.picking.value"
        :aria-pressed="value?.picking.value"
        :aria-label="label"
        data-testid="workbench-element-pick"
        @click="value?.picking.value ? value?.cancel() : value?.pick()"
      >
        <XIcon v-if="value?.picking.value" :size="18" :stroke-width="1.75" aria-hidden="true" />
        <MousePointerClickIcon v-else :size="18" :stroke-width="1.75" aria-hidden="true" />
      </button>
    </span>
  </WbTooltip>
  <span v-if="value?.picking.value" class="wb-element-pick-status" role="status">{{ t('workbench.previewServers.elementRef.picking') }}</span>
</template>

<style scoped>
.wb-element-pick-wrap {
  align-items: center;
  display: inline-flex;
}

.wb-element-pick {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-grid;
  flex: none;
  height: 32px;
  outline: none;
  padding: 0;
  place-items: center;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out),color var(--wb-dur-fast,.12s) var(--wb-ease-out);
  width: 32px;
}

.wb-element-pick:hover:not(:disabled),
.wb-element-pick[aria-pressed=true] {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-element-pick:active:not(:disabled) {
  background: var(--wb-bg-active);
}

.wb-element-pick:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-element-pick:disabled {
  cursor: default;
  opacity: var(--wb-disabled-opacity,.45);
}

.wb-element-pick-status {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (prefers-reduced-motion:reduce) {
  .wb-element-pick {
    transition: none;
  }
}
</style>
