<script setup lang="ts">
import { ImagePlusIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, ref, unref } from "vue";
import { fn_staticThumb } from "@/ui/streaming-text/lib/staticThumb.js";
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
  openImageUpload,
  saveFlowNodeTitle,
  focusedCanvasId
} = useDirectorCtx();
const computedValue = computed(() => {
  const image_url = props.data.node.image_url || '';
  return /^(https?:|data:|blob:|\/)/i.test(image_url) ? image_url : `/${image_url}`;
});
const computedValue2 = computed(() => props.data.node.image_meta?.origin === 'stage3d');
const state5 = ref(false);
const title = ref('');
const inputRef = ref(null);
function fn() {
  title.value = props.data.node.title ?? '';
  state5.value = true;
  nextTick(() => {
    inputRef.value?.focus();
    inputRef.value?.select();
  });
}
function handleBlur() {
  if (state5.value) {
    state5.value = false;
    saveFlowNodeTitle(props.data.node.id, title.value.trim());
  }
}
function fn2() {
  state5.value = false;
}
</script>

<template>
  <div
    class="flow-node flow-image-node mat-card is-interactive"
    :class="{ selected: selected, 'is-selected': selected, 'is-focused': focusedCanvasId === id }"
    :data-flow-node-id="data.node.id"
    data-testid="flow-image-node"
  >
    <div class="flow-image-thumb">
      <img
        v-if="data.node.image_url"
        :src="fn_staticThumb(computedValue, 148)"
        class="flow-image-img"
        loading="lazy"
        decoding="async"
        alt=""
        draggable="false"
      >
      <button
        v-else
        type="button"
        class="flow-image-empty nodrag"
        data-testid="flow-image-empty"
        @click.stop="openImageUpload(null, data.node.id)"
      >
        <ImagePlusIcon :size="18" />
        <span>{{ t('director.flow.node.imageEmpty') }}</span>
      </button>
      <span v-if="computedValue2" class="flow-image-mark" :title="t('director.flow.node.stageHint')">{{ t('director.flow.node.stageMark') }}</span>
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
    <div class="flow-image-foot" @dblclick.stop="fn">
      <input
        v-if="state5"
        ref_key="inputRef"
        ref="inputRef"
        v-model="title"
        class="flow-image-title-input nodrag"
        :maxlength="40"
        data-testid="flow-image-title-input"
        @blur="handleBlur"
        @keydown.enter.stop="handleBlur"
        v-on:keydown.esc.stop="fn2"
      >
      <span v-else class="flow-image-title" :class="{ empty: !data.node.title }" data-testid="flow-image-title">{{ data.node.title || t('director.flow.node.imageTitle') }}</span>
    </div>
    <const_Xt type="source" :position="const_ge.Right" class="flow-handle" />
  </div>
</template>

<style scoped>
.flow-image-node {
  cursor: grab;
  overflow: hidden;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  width: 148px;
}

.flow-image-thumb {
  align-items: center;
  aspect-ratio: 4/3;
  background: var(--bg-2);
  display: flex;
  justify-content: center;
  overflow: hidden;
  position: relative;
  width: 100%;
}

.flow-image-img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  pointer-events: none;
  width: 100%;
}

.flow-image-empty {
  align-items: center;
  background: transparent;
  border: none;
  color: var(--text-3);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  font-size: 12px;
  gap: 4px;
  height: 100%;
  justify-content: center;
  width: 100%;
}

.flow-image-empty:hover {
  color: var(--text-1);
}

.flow-image-mark {
  background: #0009;
  border-radius: 3px;
  bottom: 4px;
  color: #fff;
  font-size: 10px;
  font-weight: 600;
  left: 4px;
  padding: 1px 5px;
  position: absolute;
}

.flow-node-del {
  align-items: center;
  background: #0000008c;
  border: none;
  border-radius: var(--radius-sm,4px);
  color: #fff;
  cursor: pointer;
  display: flex;
  height: 18px;
  justify-content: center;
  opacity: 0;
  position: absolute;
  right: 3px;
  top: 3px;
  transition: opacity .12s,background .12s;
  width: 18px;
}

.flow-node.selected .flow-node-del,
.flow-node:hover .flow-node-del {
  opacity: 1;
}

.flow-node-del:hover {
  background: var(--error);
}

.flow-image-foot {
  align-items: center;
  border-top: 1px solid var(--border);
  display: flex;
  min-height: 23px;
  padding: 4px 7px;
}

.flow-image-title {
  color: var(--text-1);
  font-size: 11px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.flow-image-title.empty {
  color: var(--text-3);
  font-weight: 500;
}

.flow-image-title-input {
  background: transparent;
  border: none;
  color: var(--text-1);
  font: inherit;
  font-size: 11px;
  font-weight: 600;
  outline: none;
  padding: 0;
  -webkit-user-select: text;
  -moz-user-select: text;
  user-select: text;
  width: 100%;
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
