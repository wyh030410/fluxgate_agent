<script setup lang="ts">
import { MousePointerClickIcon, XIcon } from "lucide-vue-next";
import { inject, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbTooltip from "@/shared/WbTooltip.vue";
import { ELEMENT_PICKING, elementRefKey, fn_Nr, workbenchPreviewServersText } from "@/workbench/lib/previewServers.js";

defineProps({
  refs: {},
  stale: {
    default: () => new Map()
  }
});
const emit = defineEmits(['remove']);
const {
  t
} = useI18n();
const value = workbenchPreviewServersText;
const value2 = inject(ELEMENT_PICKING, null);
</script>

<template>
  <TransitionGroup
    v-if="refs.length"
    tag="div"
    name="wb-eref"
    class="wb-eref-list"
    role="list"
    :aria-label="t(`${value}.elementRef.label`)"
  >
    <span
      v-for="refValue in refs"
      :key="elementRefKey(refValue)"
      class="wb-eref-chip"
      :class="{ stale: stale.has(elementRefKey(refValue)) }"
      role="listitem"
      :title="stale.get(elementRefKey(refValue)) ? t(stale.get(elementRefKey(refValue))) : `${refValue.selector}
${refValue.url}`"
    >
      <MousePointerClickIcon :size="12" class="wb-eref-icon" aria-hidden="true" />
      <span class="wb-eref-text">{{ fn_Nr(refValue) }}</span>
      <span v-if="stale.has(elementRefKey(refValue))" class="wb-eref-reason" role="status">{{ t(stale.get(elementRefKey(refValue))) }}</span>
      <button
        v-if="stale.has(elementRefKey(refValue)) &amp;&amp; value2"
        type="button"
        class="wb-eref-reselect"
        :disabled="value2?.picking.value"
        data-testid="workbench-element-reselect"
        @click="value2?.pick(elementRefKey(refValue))"
      >{{ t(`${value}.elementRef.reselect`) }}</button>
      <WbTooltip :text="t(`${value}.elementRef.remove`)">
        <button
          type="button"
          class="wb-eref-remove"
          :aria-label="t(`${value}.elementRef.remove`)"
          @click="emit('remove', elementRefKey(refValue))"
        >
          <XIcon :size="12" aria-hidden="true" />
        </button>
      </WbTooltip>
    </span>
  </TransitionGroup>
</template>

<style scoped>
.wb-eref-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.wb-eref-chip {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-pill,9999px);
  color: var(--wb-fg-1);
  display: inline-flex;
  font-size: var(--wb-text-xs,12px);
  gap: 5px;
  max-width: 260px;
  min-height: 24px;
  padding: 0 4px 0 8px;
  transition: border-color var(--wb-dur-fast,.12s) var(--wb-ease-out),background-color var(--wb-dur-fast,.12s) var(--wb-ease-out);
}

.wb-eref-chip.stale {
  background: var(--wb-danger-soft);
  border-color: var(--wb-danger);
  border-radius: var(--wb-radius-md,8px);
  flex-wrap: wrap;
  height: auto;
  padding: 4px 8px;
}

.wb-eref-reason {
  color: var(--wb-danger);
  flex-basis: 100%;
  line-height: 1.4;
  white-space: normal;
}

.wb-eref-reselect {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-0);
  cursor: pointer;
  font: inherit;
  font-weight: 500;
  outline: none;
  padding: 1px 6px;
}

.wb-eref-reselect:hover:not(:disabled) {
  background: var(--wb-bg-hover);
}

.wb-eref-reselect:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-eref-reselect:disabled {
  cursor: default;
  opacity: var(--wb-disabled-opacity,.5);
}

.wb-eref-icon {
  color: var(--wb-fg-3);
  flex-shrink: 0;
}

.wb-eref-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-eref-remove {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: 50%;
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  height: 18px;
  justify-content: center;
  outline: none;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out),color var(--wb-dur-fast,.12s) var(--wb-ease-out);
  width: 18px;
}

.wb-eref-remove:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-eref-remove:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-eref-enter-active,
.wb-eref-leave-active {
  transition: opacity var(--wb-dur-fast,.12s) var(--wb-ease-out),transform var(--wb-dur-fast,.12s) var(--wb-ease-out);
}

.wb-eref-enter-from,
.wb-eref-leave-to {
  opacity: 0;
  transform: scale(.96);
}

@media (prefers-reduced-motion:reduce) {
  .wb-eref-chip,
  .wb-eref-enter-active,
  .wb-eref-leave-active,
  .wb-eref-remove {
    transition: none;
  }
}
</style>
