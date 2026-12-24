<script setup lang="ts">
import { ChevronRightIcon } from "lucide-vue-next";
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import InboundControl from "@/workbench/InboundControl.vue";
import PrSection from "@/workbench/PrSection.vue";

const props = defineProps({
  session: {},
  title: {},
  archived: {
    type: Boolean
  },
  orch: {},
  prClient: {}
});
const {
  t
} = useI18n();
const ariaExpanded = ref(false);
const pr = ref(null);
const inbound = computed(() => props.orch.inbound.value);
const hasChanges = computed(() => (props.session.diff?.files ?? 0) > 0);
watch(() => props.session.id, () => {
  ariaExpanded.value = false;
});
defineExpose({
  refreshPr: () => pr.value?.refresh()
});
</script>

<template>
  <PrSection
    ref_key="pr"
    ref="pr"
    :session-id="session.id"
    :title="title"
    :archived="archived"
    :has-changes="hasChanges"
    :client="prClient"
  />
  <div v-if="inbound" class="w5-section" data-detail-section="inbound">
    <button
      type="button"
      class="w5-head"
      :aria-expanded="ariaExpanded"
      data-detail-toggle="inbound"
      @click="ariaExpanded = !ariaExpanded"
    >
      <span class="w5-label">{{ t('workbench.orch.inbound.title') }}<ChevronRightIcon class="w5-chevron" :size="14" :stroke-width="1.75" aria-hidden="true" /></span>
      <span class="w5-value">{{ t(`workbench.orch.inbound.policy.${inbound.policy}`) }}</span>
    </button>
    <InboundControl
      v-if="ariaExpanded"
      class="w5-inbound"
      :inbound="inbound"
      :disabled="archived || orch.busy.value.has('inbound')"
      @change="orch.setInbound"
    />
  </div>
</template>

<style scoped>
.w5-section {
  border-top: 1px solid var(--border-subtle,var(--border));
  margin: 0 16px;
  padding: 12px 0;
}

.w5-head {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--radius-sm);
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  font: inherit;
  gap: 12px;
  justify-content: space-between;
  margin: -4px -6px;
  min-height: 30px;
  padding: 4px 6px;
  text-align: left;
  transition: background .12s var(--ease-out,ease-out);
  width: calc(100% + 12px);
}

.w5-head:hover {
  background: var(--bg-hover);
}

.w5-label {
  align-items: center;
  display: inline-flex;
  flex-shrink: 0;
  gap: 4px;
}

.w5-chevron {
  color: var(--text-3);
  transition: transform .12s var(--ease-out,ease-out);
}

.w5-head[aria-expanded=true] .w5-chevron {
  transform: rotate(90deg);
}

.w5-value {
  color: var(--text-2);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.w5-inbound {
  animation: w5-in .16s var(--ease-out,ease-out);
  margin-top: 10px;
}

@keyframes w5-in {
  0% {
    opacity: 0;
    transform: translateY(-2px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (prefers-reduced-motion:reduce) {
  .w5-chevron,
  .w5-head {
    transition: none;
  }
  .w5-inbound {
    animation: none;
  }
}

html.lite .w5-inbound {
  animation: none;
}
</style>
