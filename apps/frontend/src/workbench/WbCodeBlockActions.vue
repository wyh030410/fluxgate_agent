<script setup lang="ts">
import { CheckIcon, ChevronsDownUpIcon, ChevronsUpDownIcon, CopyIcon, WrapTextIcon } from "lucide-vue-next";
import { onBeforeUnmount, ref } from "vue";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";

const props = defineProps({
  boxEl: {},
  foldLabel: {},
  unfoldLabel: {},
  wrapLabel: {},
  copyLabel: {},
  copiedLabel: {},
  onCopy: {
    type: Function
  }
});
const anchoredToast = useAnchoredToast();
const state2 = ref(props.boxEl.classList.contains('is-folded'));
const isActive = ref(props.boxEl.classList.contains('is-wrapped'));
const isCopied = ref(false);
let value = null;
function handleClick() {
  state2.value = props.boxEl.classList.toggle('is-folded');
}
function handleClick2(arg) {
  arg.stopPropagation();
  isActive.value = props.boxEl.classList.toggle('is-wrapped');
}
function handleClick3(arg) {
  arg.stopPropagation();
  const value2 = props.boxEl.querySelector('pre code')?.textContent ?? props.boxEl.querySelector('code')?.textContent ?? '';
  props.onCopy(value2);
  isCopied.value = true;
  if (value) {
    clearTimeout(value);
  }
  value = setTimeout(() => {
    isCopied.value = false;
    value = null;
  }, 1500);
  const currentTarget = arg.currentTarget;
  if (currentTarget && typeof currentTarget.getBoundingClientRect == 'function') {
    anchoredToast.show(currentTarget, props.copiedLabel, {
      duration: 1500
    });
  }
}
onBeforeUnmount(() => {
  if (value) {
    clearTimeout(value);
  }
});
</script>

<template>
  <span class="wb-md-code__actions-inner">
    <WbTooltip :text="state2 ? unfoldLabel : foldLabel">
      <WbButton
        variant="ghost"
        size="icon-xs"
        class="wb-md-icon-btn wb-md-fold"
        data-wb-fold=""
        :aria-label="state2 ? unfoldLabel : foldLabel"
        :aria-expanded="state2 ? 'false' : 'true'"
        @click="handleClick"
      >
        <ChevronsUpDownIcon v-if="state2" :size="14" :stroke-width="1.75" aria-hidden="true" />
        <ChevronsDownUpIcon v-else :size="14" :stroke-width="1.75" aria-hidden="true" />
      </WbButton>
    </WbTooltip>
    <WbTooltip :text="wrapLabel">
      <WbButton
        variant="ghost"
        size="icon-xs"
        class="wb-md-icon-btn wb-md-wrap"
        :class="{ 'is-active': isActive }"
        data-wb-wrap=""
        :aria-label="wrapLabel"
        :aria-pressed="isActive ? 'true' : 'false'"
        @click="handleClick2"
      >
        <WrapTextIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
      </WbButton>
    </WbTooltip>
    <WbTooltip :text="isCopied ? copiedLabel : copyLabel">
      <WbButton
        variant="ghost"
        size="icon-xs"
        class="wb-md-icon-btn wb-md-copy"
        :class="{ 'is-copied': isCopied }"
        data-wb-copy=""
        :aria-label="isCopied ? copiedLabel : copyLabel"
        @click="handleClick3"
      >
        <CheckIcon v-if="isCopied" :size="14" :stroke-width="1.75" aria-hidden="true" />
        <CopyIcon v-else :size="14" :stroke-width="1.75" aria-hidden="true" />
      </WbButton>
    </WbTooltip>
  </span>
</template>

<style>
.wb-md-code__actions-inner {
  align-items: center;
  display: inline-flex;
  gap: 2px;
}

.wb-md-icon-btn {
  color: var(--wb-fg-3);
  transition: opacity var(--wb-dur-fast,.15s) var(--wb-ease-out),color var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

.wb-md-fold,
.wb-md-wrap {
  opacity: .45;
}

.wb-md-copy {
  opacity: .78;
}

.wb-md-code:focus-within .wb-md-icon-btn,
.wb-md-code:hover .wb-md-icon-btn {
  opacity: 1;
}

.wb-md-icon-btn:hover {
  color: var(--wb-fg-0);
  opacity: 1;
}

@media (hover:none) {
  .wb-md-copy,
  .wb-md-fold,
  .wb-md-wrap {
    opacity: 1;
  }
}

html.lite .wb-md-icon-btn {
  transition: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-md-icon-btn {
    transition: none;
  }
}

.wb-md-icon-btn.is-active,
.wb-md-icon-btn.is-copied {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}
</style>
