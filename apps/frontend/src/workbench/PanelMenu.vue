<script setup lang="ts">
import { computed, ref } from "vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbMenuSub from "@/shared/WbMenuSub.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbMenuCheckboxItem from "@/shared/WbMenuCheckboxItem.vue";
import WbMenu from "@/shared/WbMenu.vue";

const props = defineProps({
  label: {},
  entries: {}
});
const emit = defineEmits(['select']);
const ariaExpanded = ref(false);
const computedValue = computed(() => {
  const map2 = new Map();
  let count = 0;
  for (const entry of props.entries) {
    entry.disabled || entry.children || (count += 1, count <= 9 && map2.set(entry.id, String(count)));
  }
  return map2;
});
function fn(arg) {
  ariaExpanded.value = false;
  emit('select', arg);
}
function handleKeydown(arg) {
  if (!(arg.defaultPrevented || arg.isComposing || arg.keyCode === 229)) {
    if (arg.key === 'Escape') {
      arg.preventDefault();
      arg.stopPropagation();
      if (!arg.repeat) {
        ariaExpanded.value = false;
      }
      return;
    }
    if (/^[1-9]$/.test(arg.key)) {
      for (const [item, item2] of computedValue.value.entries()) if (item2 === arg.key) {
        arg.preventDefault();
        ariaExpanded.value = false;
        emit('select', item);
        return;
      }
    }
  }
}
</script>

<template>
  <WbTooltip :text="label" side="bottom">
    <span class="wb-menu">
      <WbMenu v-model:open="ariaExpanded" side="bottom" align="end" :aria-label="label" @keydown="handleKeydown">
        <template v-for="entry in entries" :key="entry.id">
          <WbMenuSub
            v-if="entry.children?.length"
            :label="entry.label"
            :disabled="entry.disabled"
            :data-menu-entry="entry.id"
          >
            <template v-for="item in entry.children" :key="item.id">
              <WbMenuCheckboxItem
                v-if="item.checked !== undefined"
                :model-value="item.checked"
                :disabled="item.disabled"
                :data-menu-entry="item.id"
                class="wb-panel-menu-child"
                @update:modelValue="fn(item.id)"
              >{{ item.label }}</WbMenuCheckboxItem>
              <WbMenuItem
                v-else
                :disabled="item.disabled"
                :data-menu-entry="item.id"
                class="wb-panel-menu-child"
                @select="fn(item.id)"
              >{{ item.label }}</WbMenuItem>
            </template>
          </WbMenuSub>
          <WbMenuCheckboxItem
            v-else-if="entry.checked !== undefined"
            :model-value="entry.checked"
            :disabled="entry.disabled"
            :shortcut="computedValue.get(entry.id)"
            :aria-keyshortcuts="computedValue.get(entry.id)"
            :data-menu-entry="entry.id"
            @update:modelValue="fn(entry.id)"
          >{{ entry.label }}</WbMenuCheckboxItem>
          <WbMenuItem
            v-else
            :disabled="entry.disabled"
            :shortcut="computedValue.get(entry.id)"
            :aria-keyshortcuts="computedValue.get(entry.id)"
            :data-menu-entry="entry.id"
            @select="fn(entry.id)"
          >{{ entry.label }}</WbMenuItem>
        </template>
        <template #trigger>
          <button
            type="button"
            class="wb-panel-menu-trigger"
            :aria-label="label"
            aria-haspopup="menu"
            :aria-expanded="ariaExpanded"
          >
            <slot />
          </button>
        </template>
      </WbMenu>
    </span>
  </WbTooltip>
</template>

<style>
.wb-menu,
.wb-panel-menu-trigger {
  align-items: center;
  display: inline-flex;
}

.wb-panel-menu-trigger {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  cursor: pointer;
  height: var(--wb-h-sm);
  justify-content: center;
  outline: none;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: var(--wb-h-sm);
}

.wb-panel-menu-trigger:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-panel-menu-trigger:active,
.wb-panel-menu-trigger[aria-expanded=true] {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.wb-panel-menu-trigger:focus-visible {
  box-shadow: var(--wb-ring);
}

html.lite .wb-panel-menu-trigger {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wb-panel-menu-trigger {
    transition: none !important;
  }
}
</style>
