<script setup lang="ts">
// A minimised panel or side chat above the message box: what it is, what it does at the moment, and the way back.
import { ChevronsUpDownIcon, XIcon } from "lucide-vue-next";
import { onBeforeUnmount, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbTooltip from "@/shared/WbTooltip.vue";

const props = defineProps({
  icon: {},
  name: {},
  kind: {},
  /** () => one line about what goes on in it, or null. */
  read: { type: Function }
});
const emit = defineEmits(['expand', 'close']);
const { t } = useI18n();
const line = ref('');
const update = () => {
  line.value = String(props.read?.() ?? '').slice(0, 200);
};
watch(() => props.read, update, { immediate: true });
const timer = setInterval(update, 1000);
onBeforeUnmount(() => clearInterval(timer));
</script>

<template>
  <div class="wb-pane-card" role="group" :aria-label="t('wbArrange.minimized', { pane: name })" :data-pane-card="kind">
    <button type="button" class="wb-pane-card__open" :title="t('wbArrange.expand')" :aria-label="t('wbArrange.expandPane', { pane: name })" data-pane-card-expand="" @click="emit('expand')">
      <component :is="icon" :size="15" :stroke-width="1.75" aria-hidden="true" />
      <span class="wb-pane-card__name">{{ name }}</span>
      <span v-if="line" class="wb-pane-card__line" data-pane-card-line="">{{ line }}</span>
      <ChevronsUpDownIcon :size="14" :stroke-width="1.75" class="wb-pane-card__hint" aria-hidden="true" />
    </button>
    <WbTooltip :text="t('wbArrange.close', { pane: name })">
      <button type="button" class="wb-pane-card__close" :aria-label="t('wbArrange.close', { pane: name })" data-pane-card-close="" @click="emit('close')">
        <XIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
      </button>
    </WbTooltip>
  </div>
</template>

<style scoped>
.wb-pane-card {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  display: flex;
  flex: 0 1 280px;
  min-width: 0;
  padding-right: 4px;
}

.wb-pane-card:hover {
  border-color: var(--wb-border-hover);
}

.wb-pane-card__open {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: flex;
  flex: 1;
  font-size: var(--wb-text-sm,13px);
  gap: 8px;
  height: 32px;
  min-width: 0;
  outline: none;
  padding: 0 6px 0 10px;
  text-align: left;
}

.wb-pane-card__open > svg {
  flex-shrink: 0;
}

.wb-pane-card__name {
  color: var(--wb-fg-0);
  flex-shrink: 0;
}

.wb-pane-card__line {
  color: var(--wb-fg-3);
  flex: 1;
  font: var(--wb-text-xs,12px)/1.4 var(--font-mono);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-pane-card__hint {
  margin-left: auto;
}

.wb-pane-card__close {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
  height: 24px;
  justify-content: center;
  outline: none;
  width: 24px;
}

.wb-pane-card__close:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-pane-card__close:focus-visible,
.wb-pane-card__open:focus-visible {
  box-shadow: var(--wb-ring);
}
</style>
