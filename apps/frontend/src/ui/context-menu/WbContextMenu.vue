<script setup lang="ts">
import { computed, provide, ref, unref, useSlots } from "vue";
import { DropdownMenuContent, DropdownMenuGroup, DropdownMenuPortal, DropdownMenuRoot } from "@/vendor/reka-ui.js";
import { overlayPadding } from "@/shared/lib/overlayPlace.js";
import { createDialogStack } from "@/shared/lib/dialogStack.js";
import WbMenuRadioGroup from "@/shared/WbMenuRadioGroup.vue";
import WbMenuRadioItem from "@/shared/WbMenuRadioItem.vue";
import WbMenuSeparator from "@/shared/WbMenuSeparator.vue";
import { const_JS2 } from "@/shared/lib/menuContext.js";
import WbMenuSub from "@/shared/WbMenuSub.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbMenuCheckboxItem from "@/shared/WbMenuCheckboxItem.vue";
import WbMenuLabel from "@/shared/WbMenuLabel.vue";
import { ContextMenuContent, ContextMenuGroup, ContextMenuPortal, ContextMenuRoot, ContextMenuTrigger } from "@/vendor/reka-ui-context-menu.js";

defineOptions({
  inheritAttrs: false
});
const props = defineProps({
  items: {
    default: () => []
  },
  open: {
    type: Boolean,
    default: undefined
  },
  position: {
    default: null
  },
  modal: {
    type: Boolean,
    default: false
  },
  collisionPadding: {
    default: () => overlayPadding
  },
  portalTo: {
    default: 'body'
  },
  ariaLabel: {
    default: undefined
  },
  contentClass: {
    default: ''
  }
});
const emit = defineEmits(['update:open', 'select']);
const slots = useSlots();
const state = ref(false);
const state2 = ref(null);
const state3 = ref(null);
const open2 = computed({
  get: () => props.open !== undefined ? props.open : state.value,
  set: value => {
    state.value = value;
    emit('update:open', value);
  }
});
const computedValue = computed(() => props.position ?? state2.value);
const computedValue2 = computed(() => !slots.trigger || computedValue.value !== null);
const reference = computed(() => {
  const value = computedValue.value ?? {
    x: 0,
    y: 0
  };
  return {
    getBoundingClientRect: () => ({
      width: 0,
      height: 0,
      left: value.x,
      right: value.x,
      top: value.y,
      bottom: value.y,
      x: value.x,
      y: value.y,
      toJSON: () => ({})
    })
  };
});
const computedValue3 = computed(() => props.portalTo);
provide(const_JS2, computedValue3);
const {
  guardEscapeKeyDown
} = createDialogStack({
  open: open2,
  modal: false,
  onClose: () => {
    open2.value = false;
  }
});
function openAt(arg, arg2, arg3) {
  state2.value = {
    x: arg,
    y: arg2
  };
  state3.value = arg3 ?? (typeof document < 'u' && document.activeElement instanceof HTMLElement ? document.activeElement : null);
  open2.value = true;
}
function close() {
  open2.value = false;
}
function handleCloseAutoFocus(arg) {
  const value = state3.value;
  state3.value = null;
  if (value && value.isConnected) {
    arg.preventDefault();
    value.focus?.();
  }
}
function fn(arg) {
  arg.onSelect?.();
  emit('select', arg.id);
}
function fn2(arg, arg2) {
  arg.onToggle?.(arg2);
}
function fn3(arg, arg2) {
  arg.onChange?.(arg2);
  emit('select', `${arg.id}:${arg2}`);
}
defineExpose({
  openAt,
  close
});
</script>

<template>
  <DropdownMenuRoot v-if="computedValue2" v-model:open="open2" :modal="modal">
    <DropdownMenuPortal :to="portalTo">
      <DropdownMenuContent
        v-bind="$attrs"
        class="wb-menu-popup wb-context-menu-popup"
        :class="contentClass"
        side="right"
        align="start"
        :side-offset="2"
        :align-offset="-4"
        :collision-padding="collisionPadding"
        :avoid-collisions="true"
        :reference="reference"
        :aria-label="ariaLabel"
        data-slot="context-menu-popup"
        data-wb-overlay="true"
        @escape-key-down="guardEscapeKeyDown"
        @close-auto-focus="handleCloseAutoFocus"
      >
        <div class="wb-menu-scroll">
          <slot>
            <template v-for="modelValue in items" :key="modelValue.id">
              <WbMenuSeparator v-if="modelValue.kind === 'separator'" />
              <WbMenuLabel v-else-if="modelValue.kind === 'group-label'" :inset="modelValue.inset">{{ modelValue.label }}</WbMenuLabel>
              <WbMenuItem
                v-else-if="modelValue.kind === 'item'"
                :disabled="modelValue.disabled"
                :inset="modelValue.inset"
                :variant="modelValue.variant"
                :shortcut="modelValue.shortcut"
                :data-testid="modelValue.testId"
                @select="fn(modelValue)"
              ><template v-if="modelValue.icon" #icon>
                  <component :is="modelValue.icon" class="wb-menu-icon" aria-hidden="true" />
                </template> {{ modelValue.label }}</WbMenuItem>
              <WbMenuCheckboxItem
                v-else-if="modelValue.kind === 'checkbox'"
                :model-value="modelValue.checked"
                :variant="modelValue.variant"
                :keep-open="modelValue.keepOpen"
                :disabled="modelValue.disabled"
                :data-testid="modelValue.testId"
                @update:modelValue="fn2(modelValue, $event)"
              >{{ modelValue.label }}</WbMenuCheckboxItem>
              <DropdownMenuGroup v-else-if="modelValue.kind === 'radio-group'" data-slot="menu-group">
                <WbMenuLabel v-if="modelValue.label" :inset="modelValue.inset">{{ modelValue.label }}</WbMenuLabel>
                <WbMenuRadioGroup :model-value="modelValue.value" @update:modelValue="fn3(modelValue, $event)">
                  <WbMenuRadioItem
                    v-for="value in modelValue.options"
                    :key="value.value"
                    :value="value.value"
                    :disabled="value.disabled"
                    :shortcut="value.shortcut"
                    :data-testid="value.testId"
                  >{{ value.label }}</WbMenuRadioItem>
                </WbMenuRadioGroup>
              </DropdownMenuGroup>
              <WbMenuSub
                v-else-if="modelValue.kind === 'sub'"
                :label="modelValue.label"
                :disabled="modelValue.disabled"
                :inset="modelValue.inset"
                :data-testid="modelValue.testId"
                :content-test-id="modelValue.contentTestId"
              >
                <template v-for="item in modelValue.items" :key="item.id">
                  <WbMenuSeparator v-if="item.kind === 'separator'" />
                  <WbMenuLabel v-else-if="item.kind === 'group-label'" :inset="item.inset">{{ item.label }}</WbMenuLabel>
                  <WbMenuItem
                    v-else-if="item.kind === 'item'"
                    :disabled="item.disabled"
                    :inset="item.inset"
                    :variant="item.variant"
                    :shortcut="item.shortcut"
                    :data-testid="item.testId"
                    @select="fn(item)"
                  ><template v-if="item.icon" #icon>
                      <component :is="item.icon" class="wb-menu-icon" aria-hidden="true" />
                    </template> {{ item.label }}</WbMenuItem>
                </template>
                <template v-if="modelValue.icon" #icon>
                  <component :is="modelValue.icon" class="wb-menu-icon" aria-hidden="true" />
                </template>
              </WbMenuSub>
            </template>
          </slot>
        </div>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
  <ContextMenuRoot v-else v-model:open="open2" :modal="modal">
    <ContextMenuTrigger as-child="">
      <slot name="trigger" :open="open2" />
    </ContextMenuTrigger>
    <ContextMenuPortal :to="portalTo">
      <ContextMenuContent
        v-bind="$attrs"
        class="wb-menu-popup wb-context-menu-popup"
        :class="contentClass"
        :collision-padding="collisionPadding"
        :avoid-collisions="true"
        :aria-label="ariaLabel"
        data-slot="context-menu-popup"
        data-wb-overlay="true"
        @escape-key-down="guardEscapeKeyDown"
      >
        <div class="wb-menu-scroll">
          <slot>
            <template v-for="modelValue in items" :key="modelValue.id">
              <WbMenuSeparator v-if="modelValue.kind === 'separator'" />
              <WbMenuLabel v-else-if="modelValue.kind === 'group-label'" :inset="modelValue.inset">{{ modelValue.label }}</WbMenuLabel>
              <WbMenuItem
                v-else-if="modelValue.kind === 'item'"
                :disabled="modelValue.disabled"
                :inset="modelValue.inset"
                :variant="modelValue.variant"
                :shortcut="modelValue.shortcut"
                :data-testid="modelValue.testId"
                @select="fn(modelValue)"
              ><template v-if="modelValue.icon" #icon>
                  <component :is="modelValue.icon" class="wb-menu-icon" aria-hidden="true" />
                </template> {{ modelValue.label }}</WbMenuItem>
              <WbMenuCheckboxItem
                v-else-if="modelValue.kind === 'checkbox'"
                :model-value="modelValue.checked"
                :variant="modelValue.variant"
                :keep-open="modelValue.keepOpen"
                :disabled="modelValue.disabled"
                :data-testid="modelValue.testId"
                @update:modelValue="fn2(modelValue, $event)"
              >{{ modelValue.label }}</WbMenuCheckboxItem>
              <ContextMenuGroup v-else-if="modelValue.kind === 'radio-group'" data-slot="menu-group">
                <WbMenuLabel v-if="modelValue.label" :inset="modelValue.inset">{{ modelValue.label }}</WbMenuLabel>
                <WbMenuRadioGroup :model-value="modelValue.value" @update:modelValue="fn3(modelValue, $event)">
                  <WbMenuRadioItem
                    v-for="value in modelValue.options"
                    :key="value.value"
                    :value="value.value"
                    :disabled="value.disabled"
                    :shortcut="value.shortcut"
                    :data-testid="value.testId"
                  >{{ value.label }}</WbMenuRadioItem>
                </WbMenuRadioGroup>
              </ContextMenuGroup>
              <WbMenuSub
                v-else-if="modelValue.kind === 'sub'"
                :label="modelValue.label"
                :disabled="modelValue.disabled"
                :inset="modelValue.inset"
                :data-testid="modelValue.testId"
                :content-test-id="modelValue.contentTestId"
              >
                <template v-for="item in modelValue.items" :key="item.id">
                  <WbMenuSeparator v-if="item.kind === 'separator'" />
                  <WbMenuLabel v-else-if="item.kind === 'group-label'" :inset="item.inset">{{ item.label }}</WbMenuLabel>
                  <WbMenuItem
                    v-else-if="item.kind === 'item'"
                    :disabled="item.disabled"
                    :inset="item.inset"
                    :variant="item.variant"
                    :shortcut="item.shortcut"
                    :data-testid="item.testId"
                    @select="fn(item)"
                  ><template v-if="item.icon" #icon>
                      <component :is="item.icon" class="wb-menu-icon" aria-hidden="true" />
                    </template> {{ item.label }}</WbMenuItem>
                </template>
                <template v-if="modelValue.icon" #icon>
                  <component :is="modelValue.icon" class="wb-menu-icon" aria-hidden="true" />
                </template>
              </WbMenuSub>
            </template>
          </slot>
        </div>
      </ContextMenuContent>
    </ContextMenuPortal>
  </ContextMenuRoot>
</template>

<style>
.wb-context-menu-popup {
  background: var(--wb-bg-popover);
  background-clip: padding-box;
  border: 1px solid var(--wb-border-control);
  border-radius: 10px;
  box-shadow: var(--wb-shadow-md);
  color: var(--wb-fg-1);
  display: flex;
  font-family: var(--font-body,system-ui,sans-serif);
  max-width: min(320px,calc(100vw - 20px));
  min-width: 160px;
  outline: none;
  position: relative;
  transform-origin: var(--reka-context-menu-content-transform-origin,var(--reka-dropdown-menu-content-transform-origin,top left));
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  z-index: var(--wb-z-menu);
}

.wb-context-menu-popup:before {
  border-radius: 9px;
  box-shadow: var(--wb-rim);
  content: "";
  inset: 0;
  pointer-events: none;
  position: absolute;
}

:root[data-theme=dark] .wb-context-menu-popup,
[data-theme=dark] .wb-context-menu-popup {
  background-clip: border-box;
}

.wb-context-menu-popup[data-state=open] {
  animation: wb-ctx-menu-in var(--wb-dur-fast) var(--wb-ease-out) both;
}

.wb-context-menu-popup[data-state=closed] {
  animation: wb-ctx-menu-out var(--wb-dur-fast) var(--wb-ease-in-out) both;
}

@keyframes wb-ctx-menu-in {
  0% {
    opacity: 0;
    transform: scale(.98);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes wb-ctx-menu-out {
  0% {
    opacity: 1;
    transform: scale(1);
  }
  to {
    opacity: 0;
    transform: scale(.98);
  }
}

html.lite .wb-context-menu-popup,
html.lite .wb-context-menu-popup[data-state=closed],
html.lite .wb-context-menu-popup[data-state=open] {
  animation: none !important;
  box-shadow: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-context-menu-popup[data-state=closed],
  .wb-context-menu-popup[data-state=open] {
    animation: none !important;
  }
}
</style>
