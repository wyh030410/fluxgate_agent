<script setup lang="ts">
import { TypeIcon, XIcon } from "lucide-vue-next";
import { nextTick, ref, unref, watch } from "vue";
import { useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";
import { const_Xt, const_ge } from "@/vendor/vue-flow.js";

const props = defineProps({
  id: {},
  data: {},
  selected: {
    type: Boolean
  }
});
const {
  t,
  deleteFlowNode,
  onFlowTextInput,
  flushFlowText,
  editingTextNodeId,
  focusedCanvasId
} = useDirectorCtx();
const editing = ref(false);
const text = ref('');
const inputRef = ref(null);
function fn() {
  const value = inputRef.value;
  if (value) {
    value.style.height = 'auto';
    value.style.height = `${Math.min(value.scrollHeight, 220)}px`;
  }
}
function fn2() {
  if (!editing.value) {
    text.value = props.data.node.text ?? '';
    editing.value = true;
    nextTick(() => fn3());
  }
}
function fn3(arg = 30) {
  const value = inputRef.value;
  !value || !editing.value || (value.focus(), fn(), document.activeElement !== value && arg > 0 && requestAnimationFrame(() => fn3(arg - 1)));
}
function handleInput() {
  fn();
  onFlowTextInput(props.data.node.id, text.value);
}
function handleBlur() {
  if (editing.value) {
    editing.value = false;
    flushFlowText(props.data.node.id);
  }
}
watch(() => editingTextNodeId.value, arg => {
  if (arg === props.data.node.id) {
    editingTextNodeId.value = null;
    fn2();
  }
}, {
  immediate: true
});
</script>

<template>
  <div
    class="flow-node flow-text-node mat-card is-interactive"
    :class="{ selected: selected, 'is-selected': selected, 'is-focused': focusedCanvasId === id, editing: editing }"
    :data-flow-node-id="data.node.id"
    data-testid="flow-text-node"
    @dblclick.stop="fn2"
  >
    <div class="flow-node-head">
      <TypeIcon :size="11" class="flow-node-kind-icon" />
      <span class="flow-node-kind">{{ data.node.title || t('director.flow.node.textTitle') }}</span>
      <button
        type="button"
        class="flow-node-del nodrag"
        :title="t('director.flow.node.delete')"
        data-testid="flow-node-delete"
        @click.stop="deleteFlowNode(data.node)"
      >
        <XIcon :size="11" />
      </button>
    </div>
    <textarea
      v-if="editing"
      ref_key="inputRef"
      ref="inputRef"
      v-model="text"
      class="flow-text-input nodrag nowheel nopan"
      :placeholder="t('director.flow.node.textPlaceholder')"
      :maxlength="4000"
      data-testid="flow-text-input"
      @input="handleInput"
      @blur="handleBlur"
      @keydown.esc.stop="handleBlur"
      v-on:keydown.enter.ctrl.stop="handleBlur"
      v-on:keydown.enter.meta.stop="handleBlur"
    ></textarea>
    <div v-else class="flow-text-body" :class="{ empty: !data.node.text }" data-testid="flow-text-body">{{ data.node.text || t('director.flow.node.textPlaceholder') }}</div>
    <const_Xt type="source" :position="const_ge.Right" class="flow-handle" />
  </div>
</template>

<style scoped>
.flow-text-node {
  cursor: grab;
  overflow: hidden;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  width: 180px;
}

.flow-node-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: 5px;
  padding: 5px 6px 4px 8px;
}

.flow-node-kind-icon {
  color: var(--text-3);
  flex-shrink: 0;
}

.flow-node-kind {
  color: var(--text-2);
  flex: 1;
  font-size: 11px;
  font-weight: 600;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.flow-node-del {
  align-items: center;
  background: transparent;
  border: none;
  border-radius: var(--radius-sm,4px);
  color: var(--text-3);
  cursor: pointer;
  display: flex;
  height: 18px;
  justify-content: center;
  opacity: 0;
  transition: opacity .12s,background .12s,color .12s;
  width: 18px;
}

.flow-node.selected .flow-node-del,
.flow-node:hover .flow-node-del {
  opacity: 1;
}

.flow-node-del:hover {
  background: var(--error-bg);
  color: var(--error);
}

.flow-text-body {
  color: var(--text-1);
  font-size: 13px;
  line-height: 1.5;
  -webkit-mask-image: linear-gradient(180deg,#000 calc(100% - 18px),transparent);
  mask-image: linear-gradient(180deg,#000 calc(100% - 18px),transparent);
  max-height: 128px;
  min-height: 40px;
  overflow: hidden;
  padding: 7px 9px 9px;
  white-space: pre-wrap;
  word-break: break-word;
}

.flow-text-body.empty {
  color: var(--text-3);
}

.flow-text-input {
  background: var(--bg-0,transparent);
  border: none;
  color: var(--text-1);
  cursor: text;
  display: block;
  font: inherit;
  font-size: 13px;
  line-height: 1.5;
  max-height: 220px;
  min-height: 56px;
  outline: none;
  padding: 7px 9px 9px;
  resize: none;
  -webkit-user-select: text;
  -moz-user-select: text;
  user-select: text;
  width: 100%;
}

.flow-text-node.editing {
  cursor: default;
}

.flow-node.is-focused {
  box-shadow: 0 0 0 3px var(--brand-bg),0 0 0 1.5px var(--brand);
}

.flow-handle {
  background: var(--brand);
  border: 2px solid var(--bg-1);
  height: 10px;
  opacity: 0;
  transition: opacity .15s;
  width: 10px;
}

.flow-node.selected .flow-handle,
.flow-node:hover .flow-handle {
  opacity: 1;
}
</style>
