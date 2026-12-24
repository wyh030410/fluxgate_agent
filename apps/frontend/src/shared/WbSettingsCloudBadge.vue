<script setup lang="ts">
import { CloudIcon } from "lucide-vue-next";
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import WbBadge from "@/shared/WbBadge.vue";

const {
  t
} = useI18n();
</script>

<template>
  <div class="wb-cloud-wrap is-cloud" data-testid="wb-cloud-badge-wrap">
    <div class="wb-cloud-content wb-cloud-disabled" aria-disabled="true">
      <slot />
    </div>
    <div class="wb-cloud-veil" aria-hidden="true">
      <WbBadge variant="outline" size="sm" class="wb-cloud-pill" data-testid="wb-cloud-badge">
        <CloudIcon :size="12" :stroke-width="1.75" />
        <span>{{ t('wbSettings.cloudBadge') }}</span>
      </WbBadge>
    </div>
  </div>
</template>

<style scoped>
.wb-cloud-wrap {
  position: relative;
}

.wb-cloud-content.wb-cloud-disabled {
  opacity: .46;
  pointer-events: none;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wb-cloud-veil {
  align-items: center;
  display: flex;
  inset: 0;
  justify-content: flex-end;
  padding-right: 18px;
  pointer-events: none;
  position: absolute;
}

.wb-cloud-pill {
  background: var(--wb-bg-popover);
  border-color: var(--wb-border-control);
  box-shadow: var(--wb-shadow-xs);
  color: var(--wb-fg-2);
}
</style>
