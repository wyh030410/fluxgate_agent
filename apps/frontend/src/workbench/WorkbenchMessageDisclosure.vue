<script setup lang="ts">
import { ChevronDownIcon } from "lucide-vue-next";
import { unref } from "vue";
import { useI18n } from "vue-i18n";

defineProps({
  foldable: {
    type: Boolean
  },
  text: {}
});
const {
  t
} = useI18n();
</script>

<template>
  <details v-if="foldable" class="wb-disclosure" @beforematch="$event.currentTarget.open = true">
    <summary class="wb-disclosure__summary">
      <span class="wb-disclosure__toggle">
        <ChevronDownIcon class="wb-disclosure__chevron" :size="14" :stroke-width="1.85" aria-hidden="true" />
        <span class="expand">{{ t('workbenchChat.message.expand') }}</span>
        <span class="collapse">{{ t('workbenchChat.message.collapse') }}</span>
      </span>
      <span class="excerpt">{{ text.trim().split(`
`, 1)[0]?.slice(0, 120) }}</span>
    </summary>
    <div class="wb-disclosure__content">
      <slot />
    </div>
  </details>
  <slot v-else />
</template>

<style scoped>
.wb-disclosure__summary {
  color: var(--wb-fg-2);
  cursor: pointer;
  display: grid;
  font-size: var(--wb-text-xs,12px);
  gap: 4px;
  list-style: none;
  padding-block: 3px;
}

.wb-disclosure__summary::-webkit-details-marker {
  display: none;
}

.wb-disclosure__summary:focus-visible {
  border-radius: var(--wb-radius-xs,4px);
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-disclosure__toggle {
  align-items: center;
  color: var(--wb-fg-2);
  display: inline-flex;
  font-weight: 500;
  gap: 4px;
}

.wb-disclosure__chevron {
  transition: transform var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-disclosure[open] .wb-disclosure__chevron {
  transform: rotate(180deg);
}

.excerpt {
  color: var(--wb-fg-1);
  display: block;
  font-size: var(--wb-text-sm,13px);
  -webkit-mask-image: linear-gradient(90deg,#000 72%,transparent);
  mask-image: linear-gradient(90deg,#000 72%,transparent);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-disclosure__content {
  margin-top: 6px;
}

.wb-disclosure:not([open]) .collapse,
.wb-disclosure[open] .excerpt,
.wb-disclosure[open] .expand {
  display: none;
}

html.lite .wb-disclosure__chevron {
  transition: none;
}
</style>
