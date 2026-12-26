<script setup lang="ts">
import { computed, provide, ref, unref, useAttrs } from "vue";
import { DropdownMenuContent, DropdownMenuGroup, DropdownMenuPortal, DropdownMenuRoot, DropdownMenuTrigger } from "@/vendor/reka-ui.js";
import { overlayPadding } from "@/shared/lib/overlayPlace.js";
import { createDialogStack, fn_Pm2 } from "@/shared/lib/dialogStack.js";
import WbMenuRadioGroup from "@/shared/WbMenuRadioGroup.vue";
import WbMenuRadioItem from "@/shared/WbMenuRadioItem.vue";
import WbMenuSeparator from "@/shared/WbMenuSeparator.vue";
import { const_JS2 } from "@/shared/lib/menuContext.js";
import WbMenuSub from "@/shared/WbMenuSub.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbMenuCheckboxItem from "@/shared/WbMenuCheckboxItem.vue";
import WbMenuLabel from "@/shared/WbMenuLabel.vue";

defineOptions({
  inheritAttrs: false
});
const attrs = useAttrs();
function fn() {
  return fn_Pm2(attrs, arg => fn2(arg));
}
const props = defineProps({
  items: {
    default: () => []
  },
  open: {
    type: Boolean,
    default: undefined
  },
  side: {
    default: 'bottom'
  },
  align: {
    default: 'start'
  },
  sideOffset: {
    default: 4
  },
  alignOffset: {
    default: 0
  },
  collisionPadding: {
    default: () => overlayPadding
  },
  modal: {
    type: Boolean,
    default: false
  },
  portalTo: {
    default: 'body'
  },
  ariaLabel: {
    default: undefined
  },
  contentClass: {
    default: ''
  },
  /** To change with a trigger that is replaced by another element: the menu and the focus keep to the one mounted first. */
  triggerKey: {
    default: undefined
  }
});
const emit = defineEmits(['update:open', 'select']);
const state4 = ref(false);
const open2 = computed({
  get: () => props.open !== undefined ? props.open : state4.value,
  set: value2 => {
    state4.value = value2;
    emit('update:open', value2);
  }
});
const computedValue = computed(() => props.portalTo);
provide(const_JS2, computedValue);
const {
  guardEscapeKeyDown
} = createDialogStack({
  open: open2,
  modal: false,
  onClose: () => {
    open2.value = false;
  }
});
let value = -1 / 0;
function handlePointerdownCapture() {
  value = typeof performance < 'u' ? performance.now() : Date.now();
}
function handleClick(arg) {
  if ((typeof performance < 'u' ? performance.now() : Date.now()) - value < 1000 || arg.defaultPrevented) return;
  const currentTarget = arg.currentTarget;
  currentTarget?.hasAttribute('disabled') || currentTarget?.getAttribute('aria-disabled') === 'true' || (open2.value = !open2.value);
}
function fn2(arg) {
  arg.key !== 'Escape' || arg.defaultPrevented || arg.isComposing || arg.keyCode === 229 || (guardEscapeKeyDown(arg), !arg.defaultPrevented && (arg.preventDefault(), arg.stopPropagation(), open2.value = false));
}
function fn3(arg) {
  arg.onSelect?.();
  emit('select', arg.id);
}
function fn4(arg, arg2) {
  arg.onToggle?.(arg2);
}
function fn5(arg, arg2) {
  arg.onChange?.(arg2);
  emit('select', `${arg.id}:${arg2}`);
}
</script>

<template>
  <DropdownMenuRoot v-model:open="open2" :modal="modal">
    <DropdownMenuTrigger
      :key="triggerKey"
      as-child=""
      @pointerdown.capture="handlePointerdownCapture"
      @pointerup.capture="handlePointerdownCapture"
      @click="handleClick"
    >
      <slot name="trigger" :open="open2" />
    </DropdownMenuTrigger>
    <DropdownMenuPortal :to="portalTo">
      <DropdownMenuContent
        v-bind="fn()"
        class="wb-menu-popup"
        :class="contentClass"
        :side="side"
        :align="align"
        :side-offset="sideOffset"
        :align-offset="alignOffset"
        :collision-padding="collisionPadding"
        :avoid-collisions="true"
        :aria-label="ariaLabel"
        data-slot="menu-popup"
        data-wb-overlay="true"
        @escape-key-down="guardEscapeKeyDown"
      >
        <div class="wb-menu-scroll">
          <slot>
            <template v-for="modelValue2 in items" :key="modelValue2.id">
              <WbMenuSeparator v-if="modelValue2.kind === 'separator'" />
              <WbMenuLabel v-else-if="modelValue2.kind === 'group-label'" :inset="modelValue2.inset">{{ modelValue2.label }}</WbMenuLabel>
              <WbMenuItem
                v-else-if="modelValue2.kind === 'item'"
                :disabled="modelValue2.disabled"
                :inset="modelValue2.inset"
                :variant="modelValue2.variant"
                :shortcut="modelValue2.shortcut"
                :data-testid="modelValue2.testId"
                @select="fn3(modelValue2)"
              ><template v-if="modelValue2.icon" #icon>
                  <component :is="modelValue2.icon" class="wb-menu-icon" aria-hidden="true" />
                </template> {{ modelValue2.label }}</WbMenuItem>
              <WbMenuCheckboxItem
                v-else-if="modelValue2.kind === 'checkbox'"
                :model-value="modelValue2.checked"
                :variant="modelValue2.variant"
                :keep-open="modelValue2.keepOpen"
                :disabled="modelValue2.disabled"
                :data-testid="modelValue2.testId"
                @update:modelValue="fn4(modelValue2, $event)"
              >{{ modelValue2.label }}</WbMenuCheckboxItem>
              <DropdownMenuGroup v-else-if="modelValue2.kind === 'radio-group'" data-slot="menu-group">
                <WbMenuLabel v-if="modelValue2.label" :inset="modelValue2.inset">{{ modelValue2.label }}</WbMenuLabel>
                <WbMenuRadioGroup :model-value="modelValue2.value" @update:modelValue="fn5(modelValue2, $event)">
                  <WbMenuRadioItem
                    v-for="value2 in modelValue2.options"
                    :key="value2.value"
                    :value="value2.value"
                    :disabled="value2.disabled"
                    :shortcut="value2.shortcut"
                    :data-testid="value2.testId"
                  >{{ value2.label }}</WbMenuRadioItem>
                </WbMenuRadioGroup>
              </DropdownMenuGroup>
              <WbMenuSub
                v-else-if="modelValue2.kind === 'sub'"
                :label="modelValue2.label"
                :disabled="modelValue2.disabled"
                :inset="modelValue2.inset"
                :data-testid="modelValue2.testId"
                :content-test-id="modelValue2.contentTestId"
              >
                <template v-for="item in modelValue2.items" :key="item.id">
                  <WbMenuSeparator v-if="item.kind === 'separator'" />
                  <WbMenuLabel v-else-if="item.kind === 'group-label'" :inset="item.inset">{{ item.label }}</WbMenuLabel>
                  <WbMenuCheckboxItem
                    v-else-if="item.kind === 'checkbox'"
                    :model-value="item.checked"
                    :variant="item.variant"
                    :keep-open="item.keepOpen"
                    :disabled="item.disabled"
                    :data-testid="item.testId"
                    @update:modelValue="fn4(item, $event)"
                  >{{ item.label }}</WbMenuCheckboxItem>
                  <WbMenuItem
                    v-else-if="item.kind === 'item'"
                    :disabled="item.disabled"
                    :inset="item.inset"
                    :variant="item.variant"
                    :shortcut="item.shortcut"
                    :data-testid="item.testId"
                    @select="fn3(item)"
                  ><template v-if="item.icon" #icon>
                      <component :is="item.icon" class="wb-menu-icon" aria-hidden="true" />
                    </template> {{ item.label }}</WbMenuItem>
                </template>
                <template v-if="modelValue2.icon" #icon>
                  <component :is="modelValue2.icon" class="wb-menu-icon" aria-hidden="true" />
                </template>
              </WbMenuSub>
            </template>
          </slot>
        </div>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
