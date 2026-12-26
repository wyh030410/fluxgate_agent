<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, unref, useId, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbMenuSeparator from "@/shared/WbMenuSeparator.vue";
import WbMenuSub from "@/shared/WbMenuSub.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbContextMenu from "@/ui/context-menu/WbContextMenu.vue";
import { fn_e1 } from "@/workbench/lib/fileMenu.js";

defineOptions({
  inheritAttrs: false
});
const props = defineProps({
  target: {},
  bridge: {},
  stageAttachment: {
    type: Function
  },
  readOnly: {
    type: Boolean
  }
});
const emit = defineEmits(['completed']);
const {
  t
} = useI18n();
const value = fn_e1({
  get bridge() {
    return props.bridge;
  },
  get stageAttachment() {
    return props.stageAttachment;
  },
  get readOnly() {
    return props.readOnly;
  }
}, reactive);
const state2 = value.state;
const trigger = ref();
const position = ref({
  x: 8,
  y: 8
});
const open = ref(false);
const open2 = ref(false);
const state3 = ref('');
/** The line below "Open in" that says why it cannot be used. */
const noteId = useId();
let value2 = null;
const computedValue = computed(() => props.target.kind === 'branch' ? state2.branch ?? props.target.branch : '');
const computedValue2 = computed(() => props.target.kind === 'file' ? props.target.path : props.target.kind === 'branch' ? computedValue.value : t('workbenchContextMenu.sessionFolder'));
async function openMenu(arg) {
  value2 = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const value3 = trigger.value?.getBoundingClientRect();
  position.value = arg instanceof MouseEvent && (arg.detail !== 0 || arg.type === 'contextmenu') ? {
    x: arg.clientX,
    y: arg.clientY
  } : {
    x: value3?.left ?? 8,
    y: value3?.bottom ?? 8
  };
  open.value = false;
  open2.value = false;
  await value.open(props.target);
}
function close(arg = true) {
  value.close();
  open.value = false;
  open2.value = false;
  if (arg) {
    value2?.focus();
  }
}
function handleUpdateOpen(arg) {
  if (!arg && state2.open) {
    close(false);
  }
}
async function fn(arg) {
  if (await value.execute(arg)) {
    state3.value = t(arg === 'attach' ? 'workbenchContextMenu.attached' : arg.startsWith('copy') ? 'workbenchContextMenu.copied' : 'workbenchContextMenu.opened');
    open.value = false;
    open2.value = false;
    emit('completed', arg);
    value2?.focus();
  }
}
async function fn2() {
  await value.open(props.target);
}
function handleKeydown(arg) {
  if (arg.key === 'ContextMenu' || arg.key === 'F10' && arg.shiftKey) {
    arg.preventDefault();
    arg.stopPropagation();
    openMenu(arg);
  }
}
function fn3() {
  if (state2.open) {
    close(false);
  }
}
watch(() => JSON.stringify(props.target), () => close(false));
onMounted(() => {
  window.addEventListener('resize', fn3);
  window.addEventListener('blur', fn3);
});
onBeforeUnmount(() => {
  value.close();
  window.removeEventListener('resize', fn3);
  window.removeEventListener('blur', fn3);
});
defineExpose({
  openMenu,
  close
});
</script>

<template>
  <span
    ref_key="trigger"
    ref="trigger"
    v-bind="$attrs"
    class="wb-context-trigger"
    @contextmenu.prevent.stop="openMenu"
    @keydown="handleKeydown"
  >
    <slot :openMenu="openMenu">
      <button
        type="button"
        class="wb-context-button"
        aria-haspopup="menu"
        :aria-expanded="state2.open"
        @click="openMenu"
      >{{ target.kind === 'file' ? target.path : target.kind === 'branch' ? computedValue : t('workbenchContextMenu.openIn') }}</button>
    </slot>
    <span class="wb-context-sr" role="status" aria-live="polite">{{ state3 }}</span>
  </span>
  <WbContextMenu
    :open="state2.open"
    :position="position"
    :aria-label="t('workbenchContextMenu.actions')"
    content-class="wb-context-menu-panel"
    :aria-busy="state2.loading || state2.busy"
    @update:open="handleUpdateOpen"
    @contextmenu.prevent
  >
    <div
      class="wb-context-caption"
      :title="target.kind === 'file' ? target.path : target.kind === 'branch' ? computedValue : ''"
    >{{ computedValue2 }}</div>
    <WbMenuSeparator />
    <template v-if="target.kind === 'file'">
      <WbMenuItem :disabled="state2.busy || readOnly || !stageAttachment" @select.prevent="fn('attach')">{{ t('workbenchContextMenu.attach') }}</WbMenuItem>
      <p v-if="readOnly || !stageAttachment" class="wb-context-note">{{ t('workbenchContextMenu.attachUnavailable') }}</p>
    </template>
    <template v-if="target.kind !== 'branch'">
      <WbMenuSub
        v-model:open="open"
        :label="t('workbenchContextMenu.openIn')"
        :disabled="state2.loading || state2.busy || !state2.editors.length"
        :aria-describedby="state2.loading || !state2.editors.length ? noteId : undefined"
        :align-offset="-5"
      >
        <WbMenuItem
          v-for="editor in state2.editors"
          :key="editor.id"
          :disabled="state2.busy"
          @select.prevent="fn(`open:${editor.id}`)"
        >{{ editor.name }}</WbMenuItem>
      </WbMenuSub>
      <p v-if="state2.loading" :id="noteId" class="wb-context-note" role="status">{{ t('workbenchContextMenu.detecting') }}</p>
      <p v-else-if="!state2.editors.length &amp;&amp; !state2.error" :id="noteId" class="wb-context-note">{{ t('workbenchContextMenu.noEditors') }}</p>
      <WbMenuItem :disabled="state2.busy" @select.prevent="fn('reveal')">{{ t('workbenchContextMenu.reveal') }}</WbMenuItem>
    </template>
    <WbMenuSub
      v-if="target.kind === 'file'"
      v-model:open="open2"
      :label="t('workbenchContextMenu.copyPath')"
      :disabled="state2.busy"
      :align-offset="-5"
    >
      <WbMenuItem :disabled="state2.busy" @select.prevent="fn('copy:absolute')">{{ t('workbenchContextMenu.absolute') }}</WbMenuItem>
      <WbMenuItem :disabled="state2.busy" @select.prevent="fn('copy:relative')">{{ t('workbenchContextMenu.relative') }}</WbMenuItem>
      <WbMenuItem :disabled="state2.busy" @select.prevent="fn('copy:filename')">{{ t('workbenchContextMenu.filename') }}</WbMenuItem>
    </WbMenuSub>
    <template v-if="target.kind === 'branch'">
      <WbMenuItem :disabled="state2.busy || !computedValue" @select.prevent="fn('copy-branch')">{{ t('workbenchContextMenu.copyBranch') }}</WbMenuItem>
      <p v-if="state2.loading" class="wb-context-note" role="status">{{ t('workbenchContextMenu.checkingBranch') }}</p>
      <p v-else-if="state2.branchStatus" class="wb-context-note" role="status">{{ t(`workbenchContextMenu.branch.${state2.branchStatus}`) }}</p>
    </template>
    <template v-if="state2.error">
      <WbMenuSeparator />
      <p :id="noteId" class="wb-context-error" role="alert">{{ t(`workbenchContextMenu.errors.${state2.error}`) }}</p>
      <WbMenuItem :disabled="state2.busy" @select.prevent="fn2">{{ t('workbenchContextMenu.retry') }}</WbMenuItem>
    </template>
  </WbContextMenu>
</template>

<style scoped>
.wb-context-trigger {
  display: inline-flex;
  max-width: 100%;
  min-width: 0;
}

.wb-context-button {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-1);
  cursor: pointer;
  font-family: var(--font-body,system-ui,sans-serif);
  font-size: var(--wb-text-sm);
  max-width: 100%;
  overflow: hidden;
  padding: 4px 8px;
  text-overflow: ellipsis;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  white-space: nowrap;
}

.wb-context-button:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-context-button:focus-visible {
  outline: 2px solid var(--wb-ring-border);
  outline-offset: 1px;
}

.wb-context-caption {
  font-family: var(--font-mono,ui-monospace,monospace);
  line-height: 1.4;
  overflow: hidden;
  padding: 5px 8px 6px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-context-caption,
.wb-context-error,
.wb-context-note {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  max-width: 260px;
}

.wb-context-error,
.wb-context-note {
  font-family: var(--font-body,system-ui,sans-serif);
  line-height: 1.45;
  margin: 3px 8px 6px;
  overflow-wrap: anywhere;
}

.wb-context-error {
  color: var(--wb-danger-fg);
}

.wb-context-sr {
  clip-path: inset(50%);
  height: 1px;
  overflow: hidden;
  position: absolute;
  white-space: nowrap;
  width: 1px;
}

html.lite .wb-context-button {
  transition: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-context-button {
    transition: none;
  }
}
</style>

<style>
.wb-context-note,
.wb-context-source {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.45;
}

.wb-context-note {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 8px 0;
}

.wb-context-note.is-warning {
  color: var(--wb-warning-fg);
}

.wb-context-note.is-error {
  color: var(--wb-danger-fg);
}
</style>
