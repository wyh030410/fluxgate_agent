<script setup lang="ts">
import { SearchIcon } from "lucide-vue-next";
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbFrame from "@/shared/WbFrame.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbInput from "@/shared/WbInput.vue";
import WbInputGroup from "@/shared/WbInputGroup.vue";
import WbKbd from "@/ui/kbd/WbKbd.vue";
import { const_Ka, fn_Rd, fn_Ul } from "@/workbench/lib/shortcuts.js";

const props = defineProps({
  open: {
    type: Boolean
  },
  platform: {},
  focusArea: {},
  delivered: {},
  unavailable: {},
  nested: {
    type: Boolean
  }
});
const emit = defineEmits(['close']);
const {
  t
} = useI18n();
const state2 = ref(false);
const modelValue = ref('');
watch(() => props.open, arg => {
  modelValue.value = '';
  if (arg && typeof document < 'u') {
    state2.value = !!document.querySelector?.('[data-slot="dialog-popup"]');
  } else {
    if (!arg) {
      state2.value = false;
    }
  }
}, {
  immediate: true,
  flush: 'sync'
});
const nested2 = computed(() => !!(props.nested || state2.value));
const list = [{
  id: 'general',
  members: ['help', 'search', 'find', 'sidebar', 'escape', 'menuItem', 'zoomIn', 'zoomOut', 'zoomReset']
}, {
  id: 'sessions',
  members: ['newSession', 'environment', 'newEnvironment', 'closeSession', 'nextTab', 'previousTab', 'nextSession', 'previousSession']
}, {
  id: 'panes',
  members: ['diff', 'browser', 'element', 'terminal', 'closePane', 'unsplit']
}, {
  id: 'composer',
  members: ['suggestion', 'sideChat', 'transcript', 'permissions', 'model', 'effort', 'comments']
}];
const computedValue = computed(() => const_Ka.filter(item => props.delivered.includes(item) || props.unavailable?.[item]).map(id => {
  const chordText = fn_Ul(id, props.platform);
  return {
    id,
    reason: props.delivered.includes(id) ? null : props.unavailable?.[id] ?? null,
    actionLabel: t(`workbench.keys.actions.${id}`),
    chordText,
    parts: chordText.split('+').filter(Boolean)
  };
}));
const computedValue2 = computed(() => {
  const lowerCase = modelValue.value.trim().toLowerCase();
  return lowerCase ? computedValue.value.filter(item => item.actionLabel.toLowerCase().includes(lowerCase) || item.chordText.toLowerCase().includes(lowerCase) || item.id.toLowerCase().includes(lowerCase)) : computedValue.value;
});
const computedValue3 = computed(() => {
  const set21 = new Set(),
    value = list.map(item => {
      const items = computedValue2.value.filter(item2 => item.members.includes(item2.id) ? (set21.add(item2.id), true) : false);
      return {
        id: item.id,
        label: t(`workbench.keys.groups.${item.id}`),
        items
      };
    }),
    value2 = computedValue2.value.filter(item => !set21.has(item.id));
  return value2.length && value[0].items.push(...value2), value.filter(item => item.items.length > 0);
});
function handleKeydown(arg) {
  if (arg.key === 'Escape') {
    if (arg.preventDefault(), arg.stopPropagation(), arg.isComposing || arg.keyCode === 229 || arg.repeat) return;
    emit('close');
    return;
  }
  arg.stopPropagation();
  if (fn_Rd(arg, props.platform)) {
    arg.preventDefault();
  }
}
</script>

<template>
  <WbDialog
    :open="open"
    :nested="nested2"
    size="md"
    :title="t('workbench.keys.title')"
    :close-label="t('workbench.keys.close')"
    data-wb-area="dialog"
    data-testid="shortcut-dialog"
    @update:open="$event || emit('close');"
    @keydown="handleKeydown"
  >
    <div class="wb-keys-body">
      <p class="wb-keys-focus">{{ t('workbench.keys.focus', { area: t(`workbench.keys.areas.${focusArea}`) }) }}</p>
      <WbInputGroup v-if="computedValue.length" size="sm" clearable="" class="wb-keys-search">
        <WbInput
          v-model="modelValue"
          :placeholder="t('workbench.keys.searchPlaceholder')"
          :aria-label="t('workbench.keys.searchPlaceholder')"
          data-testid="shortcut-search-input"
          autocomplete="off"
          spellcheck="false"
        />
        <template #leading>
          <SearchIcon :size="14" :stroke-width="1.75" />
        </template>
      </WbInputGroup>
      <div v-if="computedValue3.length" class="wb-keys-groups">
        <section v-for="item in computedValue3" :key="item.id" class="wb-keys-group">
          <h3 class="wb-keys-group-title">{{ item.label }}</h3>
          <WbFrame class="wb-keys-frame">
            <table class="wb-keys-table">
              <tbody>
                <tr
                  v-for="item2 in item.items"
                  :key="item2.id"
                  class="wb-keys-row"
                  :class="{ off: !!item2.reason }"
                  :data-shortcut="item2.id"
                >
                  <td class="wb-keys-action">
                    <span class="wb-keys-action-label">{{ item2.actionLabel }}</span>
                    <small v-if="item2.reason" class="wb-keys-reason">{{ item2.reason }}</small>
                  </td>
                  <td class="wb-keys-chord-cell">
                    <span class="wb-keys-chord" :aria-disabled="item2.reason ? 'true' : undefined">
                      <WbKbd
                        v-for="(part, index) in item2.parts"
                        :key="index"
                        :aria-disabled="item2.reason ? 'true' : undefined"
                      >{{ part }}</WbKbd>
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </WbFrame>
        </section>
      </div>
      <p v-else-if="!computedValue.length" class="wb-keys-empty">{{ t('workbench.keys.empty') }}</p>
      <p v-else class="wb-keys-empty">{{ t('workbench.keys.noMatch') }}</p>
    </div>
  </WbDialog>
</template>

<style scoped>
.wb-keys-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wb-keys-focus {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin: 0;
}

.wb-keys-groups {
  gap: 14px;
}

.wb-keys-group,
.wb-keys-groups {
  display: flex;
  flex-direction: column;
}

.wb-keys-group {
  gap: 6px;
}

.wb-keys-group-title {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-weight: 500;
  margin: 0;
}

.wb-keys-frame {
  overflow: hidden;
  padding: 0;
}

.wb-keys-table {
  border-collapse: collapse;
  width: 100%;
}

.wb-keys-row {
  border-top: 1px solid var(--wb-border);
}

.wb-keys-row:first-child {
  border-top: 0;
}

.wb-keys-action {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  overflow-wrap: anywhere;
  padding: 8px 12px;
}

.wb-keys-action-label {
  display: block;
}

.wb-keys-reason {
  display: block;
  font-size: var(--wb-text-xs);
  margin-top: 2px;
}

.wb-keys-reason,
.wb-keys-row.off .wb-keys-action-label {
  color: var(--wb-fg-3);
}

.wb-keys-chord-cell {
  padding: 8px 12px;
  text-align: right;
  vertical-align: middle;
  white-space: nowrap;
}

.wb-keys-chord {
  align-items: center;
  display: inline-flex;
  gap: 4px;
  justify-content: flex-end;
}

.wb-keys-row.off :deep(.wb-kbd) {
  opacity: var(--wb-disabled-opacity);
}

.wb-keys-empty {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm);
  margin: 4px 0 0;
}
</style>
