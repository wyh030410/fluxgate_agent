<script lang="ts">
import { EllipsisIcon, EyeIcon, FileDiffIcon, FolderIcon, GlobeIcon, ListChecksIcon, ListIcon, NotebookTextIcon, ScaleIcon, TerminalIcon, UsersIcon } from "lucide-vue-next";
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbTooltip from "@/shared/WbTooltip.vue";
import PanelMenu from "@/workbench/PanelMenu.vue";

const const_aw = ['terminal', 'diff', 'browser', 'files'];
</script>

<script setup lang="ts">
const props = defineProps({
  available: {},
  active: {},
  panelsVisible: {
    type: Boolean
  },
  detailsVisible: {
    type: Boolean
  },
  detailsEnabled: {
    type: Boolean
  },
  overflow: {
    type: Boolean
  },
  diffBadge: {},
  asideLabel: {},
  asideVisible: {
    type: Boolean
  }
});
const emit = defineEmits(['open', 'togglePanels', 'toggleDetails', 'toggleAside']);
const {
  t
} = useI18n();
const value = {
  terminal: TerminalIcon,
  diff: FileDiffIcon,
  browser: GlobeIcon,
  files: FolderIcon,
  preview: EyeIcon,
  plan: NotebookTextIcon,
  decisions: ScaleIcon,
  tasks: ListChecksIcon
};
const fn = arg => t(`workbenchPanels.${arg}`);
const computedValue = computed(() => props.diffBadge ? `${fn('diff')} +${props.diffBadge.additions} \u2212${props.diffBadge.deletions}` : fn('diff'));
const label = computed(() => t(`workbenchPanels.${props.panelsVisible ? 'hidePanels' : 'showPanels'}`));
const ariaLabel = computed(() => t(`workbenchPanels.${props.detailsVisible ? 'hideDetails' : 'showDetails'}`));
const computedValue2 = computed(() => const_aw.filter(item => props.available.includes(item)));
const computedValue3 = computed(() => props.available.map(id => ({
  id,
  label: fn(id),
  checked: props.panelsVisible && props.active === id
})));
const children = computed(() => {
  const value2 = props.available.includes('preview'),
    value3 = props.available.includes('decisions');
  return props.available.filter(item => !(value2 && item === 'preview') && !(value3 && item === 'decisions') && item !== 'plan').map(id => ({
    id,
    label: fn(id),
    checked: props.panelsVisible && props.active === id
  }));
});
const entries = computed(() => {
  const list = [];
  return props.available.includes('preview') && list.push({
    id: 'preview',
    label: fn('preview'),
    checked: props.panelsVisible && props.active === 'preview'
  }), props.available.includes('plan') && list.push({
    id: 'plan',
    label: fn('plan'),
    checked: props.panelsVisible && props.active === 'plan'
  }), props.available.includes('decisions') && list.push({
    id: 'decisions',
    label: fn('decisions'),
    checked: props.panelsVisible && props.active === 'decisions'
  }), children.value.length && list.push({
    id: 'addPanel',
    label: t('workbenchPanels.addPanel'),
    children: children.value
  }), list.push({
    id: 'togglePanels',
    label: label.value
  }), list;
});
const entries2 = computed(() => [{
  id: 'toggleDetails',
  label: ariaLabel.value,
  disabled: !props.detailsEnabled
}, ...(props.asideLabel ? [{
  id: 'toggleAside',
  label: props.asideLabel,
  checked: !!props.asideVisible
}] : []), ...computedValue3.value, {
  id: 'togglePanels',
  label: label.value
}]);
function handleSelect(arg) {
  if (arg === 'togglePanels') {
    emit('togglePanels');
  } else {
    if (arg === 'toggleDetails') {
      emit('toggleDetails');
    } else {
      if (arg === 'toggleAside') {
        emit('toggleAside');
      } else {
        emit('open', arg);
      }
    }
  }
}
</script>

<template>
  <div class="wb-panel-toolbar app-no-drag" role="group" :aria-label="t('workbenchPanels.toolbar')">
    <template v-if="!overflow">
      <WbTooltip :text="ariaLabel" side="bottom">
        <button
          type="button"
          class="wb-toolbar-btn wb-details-toggle"
          :aria-label="ariaLabel"
          :aria-pressed="detailsVisible"
          :disabled="!detailsEnabled"
          data-details-toggle=""
          @click="emit('toggleDetails')"
        >
          <ListIcon :size="16" :stroke-width="1.75" aria-hidden="true" />
        </button>
      </WbTooltip>
      <WbTooltip v-if="asideLabel" :text="asideLabel" side="bottom">
        <button
          type="button"
          class="wb-toolbar-btn"
          :aria-label="asideLabel"
          :aria-pressed="!!asideVisible"
          data-aside-toggle=""
          @click="emit('toggleAside')"
        >
          <UsersIcon :size="16" :stroke-width="1.75" aria-hidden="true" />
        </button>
      </WbTooltip>
      <span class="wb-divider" aria-hidden="true" />
      <WbTooltip
        v-for="dataPanelOpen in computedValue2"
        :key="dataPanelOpen"
        :text="dataPanelOpen === 'diff' ? computedValue : fn(dataPanelOpen)"
        side="bottom"
      >
        <button
          type="button"
          class="wb-toolbar-btn"
          :class="{ 'has-badge': dataPanelOpen === 'diff' &amp;&amp; diffBadge }"
          :data-panel-open="dataPanelOpen"
          :aria-label="dataPanelOpen === 'diff' ? computedValue : fn(dataPanelOpen)"
          :aria-pressed="panelsVisible &amp;&amp; active === dataPanelOpen"
          @click="emit('open', dataPanelOpen)"
        >
          <component :is="value[dataPanelOpen]" :size="16" :stroke-width="1.75" aria-hidden="true" />
          <span
            v-if="dataPanelOpen === 'diff' &amp;&amp; diffBadge"
            class="wb-diff-badge"
            aria-hidden="true"
            data-diff-badge=""
          >
            <span class="add">+{{ diffBadge.additions }}</span>
            <span class="del">−{{ diffBadge.deletions }}</span>
          </span>
        </button>
      </WbTooltip>
      <PanelMenu :label="t('workbenchPanels.more')" :entries="entries" data-more-menu="" @select="handleSelect">
        <EllipsisIcon :size="16" :stroke-width="1.75" aria-hidden="true" />
      </PanelMenu>
    </template>
    <PanelMenu
      v-else
      :label="t('workbenchPanels.more')"
      :entries="entries2"
      data-more-menu=""
      @select="handleSelect"
    >
      <EllipsisIcon :size="16" :stroke-width="1.75" aria-hidden="true" />
    </PanelMenu>
  </div>
</template>

<style scoped>
.wb-panel-toolbar {
  align-items: center;
  display: flex;
  gap: 4px;
  -webkit-app-region: no-drag;
}

.wb-toolbar-btn {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  gap: 5px;
  height: var(--wb-h-sm);
  justify-content: center;
  outline: none;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-h-sm);
}

.wb-toolbar-btn:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-toolbar-btn[aria-pressed=true] {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.wb-toolbar-btn:disabled {
  cursor: default;
  opacity: var(--wb-disabled-opacity);
}

.wb-toolbar-btn:disabled:hover {
  background: transparent;
  color: var(--wb-fg-2);
}

.wb-toolbar-btn:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-toolbar-btn.has-badge {
  min-width: var(--wb-h-sm);
  padding: 0 7px;
  width: auto;
}

.wb-diff-badge {
  align-items: center;
  display: inline-flex;
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  gap: 4px;
  line-height: 1;
}

.wb-diff-badge .add {
  color: var(--wb-diff-add-fg);
}

.wb-diff-badge .del {
  color: var(--wb-diff-remove-fg);
}

.wb-divider {
  background: var(--wb-border);
  height: 16px;
  margin: 0 2px;
  width: 1px;
}

html.lite .wb-toolbar-btn {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-toolbar-btn {
    transition: none !important;
  }
}
</style>
