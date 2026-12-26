<script setup lang="ts">
import { ChevronRightIcon } from "lucide-vue-next";
import { computed, inject, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_L2e, fn_OF } from "@/shared/lib/crossSession.js";
import { fn_B2e, fn_F2e, fn_j2e } from "@/shared/lib/toolSummaries.js";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import { FIND_TARGET } from "@/workbench/lib/findInTranscript.js";
import RunInBackgroundButton from "@/workbench/RunInBackgroundButton.vue";
import WorkbenchToolCard from "@/workbench/WorkbenchToolCard.vue";

const props = defineProps({
  tools: {},
  approvals: {}
});
const emit = defineEmits(['copy']);
const {
  t
} = useI18n();
const isOpen = ref(false);
const findTarget = inject(FIND_TARGET, null);
watch(() => props.tools.some(tool => tool.id === findTarget?.value?.id), found => {
  if (found) isOpen.value = true;
}, {
  immediate: true
});
const computedValue = computed(() => props.tools.filter(tool => !fn_OF(tool)));
const computedValue2 = computed(() => fn_F2e(computedValue.value, props.approvals));
const computedValue3 = computed(() => {
  const value = computedValue2.value,
    statusParts = [];
  if (value.waiting > 0 && statusParts.push(t('workbenchChat.group.waitingCount', {
    n: value.waiting
  }, value.waiting)), value.denied > 0 && statusParts.push(t('workbenchChat.group.deniedCount', {
    n: value.denied
  }, value.denied)), value.expired > 0 && statusParts.push(t('workbenchChat.group.expiredCount', {
    n: value.expired
  }, value.expired)), value.executedTotal > 0) return {
    label: fn_j2e(value).map(item => t(`workbenchChat.group.${item.category}`, {
      n: item.count
    }, item.count)).join(t('workbenchChat.group.separator')),
    statusParts
  };
  const value2 = fn_B2e(value.allCategories);
  return value.waiting === value.total && value.waiting > 0 ? {
    label: t(`workbenchChat.group.waiting.${value2}`, {
      n: value.waiting
    }, value.waiting),
    statusParts: []
  } : value.denied === value.total && value.denied > 0 ? {
    label: t(`workbenchChat.group.denied.${value2}`, {
      n: value.denied
    }, value.denied),
    statusParts: []
  } : value.expired === value.total && value.expired > 0 ? {
    label: t(`workbenchChat.group.expired.${value2}`, {
      n: value.expired
    }, value.expired),
    statusParts: []
  } : statusParts.length > 0 ? {
    label: statusParts[0],
    statusParts: statusParts.slice(1)
  } : {
    label: t('workbenchChat.group.tools', {
      n: 0
    }, 0),
    statusParts: []
  };
});
const computedValue4 = computed(() => computedValue3.value.label);
const computedValue5 = computed(() => computedValue3.value.statusParts);
const computedValue6 = computed(() => computedValue2.value.backgroundCommands > 0 ? t('workbenchChat.group.background', {
  n: computedValue2.value.backgroundCommands
}, computedValue2.value.backgroundCommands) : '');
const computedValue7 = computed(() => computedValue2.value.failed > 0 ? t('workbenchChat.group.failed', {
  n: computedValue2.value.failed
}) : '');
function fn(arg, arg2) {
  const value = fn_L2e(arg);
  if (value.collabVerb) return value.primary ? t(`workbenchChat.tool.collab.${value.collabVerb}With`, {
    detail: value.primary
  }) : t(`workbenchChat.tool.collab.${value.collabVerb}`);
  const value2 = value.pageVerb ? t(`workbenchChat.tool.page.${value.pageVerb}.${arg2 ? 'active' : 'done'}`) : value.kind === 'mcp' || value.kind === 'other' ? value.name : t(`workbenchChat.tool.verb.${value.kind}.${arg2 ? 'active' : 'done'}`);
  return value.primary ? `${value2} ${value.primary}` : value2;
}
const computedValue8 = computed(() => {
  const activeRunning = computedValue2.value.activeRunning;
  if (activeRunning) return fn(activeRunning, true);
  const lastVisible = computedValue2.value.lastVisible;
  return lastVisible && fn_L2e(lastVisible).collabVerb ? fn(lastVisible, false) : '';
});
const computedValue9 = computed(() => computedValue2.value.waiting > 0 ? 'warn' : computedValue2.value.running > 0 ? 'running' : computedValue2.value.failed > 0 ? 'error' : null);
</script>

<template>
  <WbCollapsible
    v-model:open="isOpen"
    class="wb-tool-group"
    :class="{ 'is-open': isOpen, 'is-running': computedValue2.running > 0 }"
    data-testid="workbench-tool-group"
  >
    <ol v-if="isOpen" class="wb-tool-group__list">
      <li v-for="item in computedValue" :key="item.id">
        <WorkbenchToolCard
          :item="item"
          :approval="approvals?.get(item.id)?.item ?? null"
          :approval-expired="approvals?.get(item.id)?.expired ?? false"
          @copy="emit('copy', $event)"
        />
      </li>
    </ol>
    <template #trigger="{ open, toggle, panelId }">
      <button
        type="button"
        class="wb-tool-group__summary"
        :aria-expanded="open"
        :aria-controls="open ? panelId : undefined"
        data-testid="workbench-tool-group-summary"
        @click="toggle"
      >
        <span
          v-if="computedValue9"
          class="wb-tool-group__dot"
          :class="`is-${computedValue9}`"
          aria-hidden="true"
        />
        <span class="wb-tool-group__label" :class="{ 'is-shimmer': computedValue2.running > 0 }">{{ computedValue4 }}</span>
        <span v-if="computedValue6" class="wb-tool-group__bg" data-testid="workbench-tool-group-bg">{{ computedValue6 }}</span>
        <span v-if="computedValue7" class="wb-tool-group__failed">{{ computedValue7 }}</span>
        <span v-for="(item, index) in computedValue5" :key="index" class="wb-tool-group__active">· {{ item }}</span>
        <span
          v-if="computedValue8"
          class="wb-tool-group__active"
          :class="{ 'is-shimmer': computedValue2.running > 0 }"
        >· {{ computedValue8 }}</span>
        <ChevronRightIcon class="wb-tool-group__chevron" :size="14" :stroke-width="1.75" aria-hidden="true" />
      </button>
      <RunInBackgroundButton v-if="!open && computedValue2.activeRunning" :item="computedValue2.activeRunning" />
      <span v-if="computedValue2.running > 0" class="sr-only" role="status">{{ computedValue8 }}</span>
    </template>
  </WbCollapsible>
</template>

<style scoped>
.wb-tool-group {
  color: var(--wb-fg-2);
  min-width: 0;
}

.wb-tool-group__summary {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: inherit;
  cursor: pointer;
  display: flex;
  font-size: var(--wb-text-sm,13px);
  gap: 6px;
  margin-left: -6px;
  max-width: 100%;
  min-height: 26px;
  padding: 2px 6px;
  text-align: left;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),color var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-tool-group__summary:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-1);
}

.wb-tool-group__summary:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-tool-group__label {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-tool-group__bg {
  color: var(--wb-fg-3);
}

.wb-tool-group__bg,
.wb-tool-group__failed {
  flex: none;
  font-size: 13.5px;
  white-space: nowrap;
}

.wb-tool-group__failed {
  color: var(--wb-danger-fg);
}

.wb-tool-group__active {
  color: var(--wb-fg-3);
  flex-shrink: 4;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-tool-group__active.is-shimmer,
.wb-tool-group__label.is-shimmer {
  animation: wb-group-shimmer 2s linear infinite;
  background: linear-gradient(90deg,var(--wb-fg-2) 20%,var(--wb-fg-0) 50%,var(--wb-fg-2) 80%);
  -webkit-background-clip: text;
  background-clip: text;
  background-size: 200% 100%;
  color: transparent;
}

.wb-tool-group__dot {
  border-radius: 50%;
  flex: none;
  height: 6px;
  width: 6px;
}

.wb-tool-group__dot.is-running {
  background: var(--wb-info);
}

.wb-tool-group__dot.is-warn {
  background: var(--wb-warning);
}

.wb-tool-group__dot.is-error {
  background: var(--wb-danger);
}

.wb-tool-group__chevron {
  color: var(--wb-fg-3);
  flex: none;
  transition: transform var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-tool-group.is-open>.wb-tool-group__summary .wb-tool-group__chevron {
  transform: rotate(90deg);
}

.wb-tool-group__list {
  border-left: 1px solid var(--wb-border);
  display: grid;
  gap: 2px;
  grid-template-columns: minmax(0,1fr);
  list-style: none;
  margin: 2px 0 4px 7px;
  min-width: 0;
  padding: 0 0 0 14px;
}

.wb-tool-group__list>li {
  min-width: 0;
}

@keyframes wb-group-pulse {
  0% {
    opacity: 1;
  }
  to {
    opacity: .35;
  }
}

@keyframes wb-group-shimmer {
  0% {
    background-position: 200% 0;
  }
  to {
    background-position: -200% 0;
  }
}

html.lite .wb-tool-group__active.is-shimmer,
html.lite .wb-tool-group__dot.is-running,
html.lite .wb-tool-group__label.is-shimmer {
  animation: none;
  background: none;
  -webkit-background-clip: border-box;
  background-clip: border-box;
  color: var(--wb-fg-2);
}

html.lite .wb-tool-group__chevron,
html.lite .wb-tool-group__summary {
  transition: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-tool-group__active.is-shimmer,
  .wb-tool-group__dot.is-running,
  .wb-tool-group__label.is-shimmer {
    animation: none;
    background: none;
    -webkit-background-clip: border-box;
    background-clip: border-box;
    color: var(--wb-fg-2);
  }
  .wb-tool-group__chevron,
  .wb-tool-group__summary {
    transition: none;
  }
}
</style>
