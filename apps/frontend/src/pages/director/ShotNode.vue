<script setup lang="ts">
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_staticThumb } from "@/ui/streaming-text/lib/staticThumb.js";
import { const_Xt, const_ge } from "@/vendor/vue-flow.js";

defineEmits(['select']);
const props = defineProps({
  id: {},
  data: {},
  selected: {
    type: Boolean
  }
});
const {
  t
} = useI18n();
const computedValue = computed(() => props.data.shot.selected_take);
const isImageShot = computed(() => props.data.shot.media === 'image');
const computedValue2 = computed(() => {
  const value = computedValue.value;
  return value ? value.status : props.data.shot.takes?.find(arg => arg.status === 'processing') ? 'processing' : props.data.shot.takes?.[0]?.status === 'failed' ? 'failed' : 'empty';
});
const computedValue3 = computed(() => props.data.shot.takes?.length ?? 0);
const computedValue4 = computed(() => props.data.shot.variant_of != null || (props.data.shot.variant_index ?? 0) > 0);
const computedValue5 = computed(() => (props.data.shot.is_active ?? 1) === 1);
const computedValue6 = computed(() => {
  const variant_index = props.data.shot.variant_index ?? 0;
  return String.fromCharCode(65 + variant_index);
});
const computedValue7 = computed(() => {
  const value = (props.data.shot.prompt || '').split(`
`).slice(0, 2).join(' ');
  return value.length > 48 ? value.slice(0, 48) + '…' : value;
});
</script>

<template>
  <div
    :class="['shot-node mat-card is-interactive', `status-${computedValue2}`, { selected: selected, 'is-selected': selected, 'has-video': !!computedValue?.video_url, 'is-image-shot': isImageShot, 'in-cut': data.inCutPath, 'is-preview-playing': data.isPlayingInPreview, 'not-active': computedValue4 &amp;&amp; !computedValue5 }]"
    :data-shot-id="data.shot.id"
    :title="data.shot.prompt || ''"
    @click="$emit('select', data.shot)"
    @contextmenu.prevent="data.onContextMenu?.(data.shot, $event)"
  >
    <div class="shot-node-thumb">
      <img
        v-if="computedValue?.poster_url"
        :src="fn_staticThumb('/' + computedValue.poster_url, 148)"
        class="shot-thumb-img"
        loading="lazy"
        decoding="async"
        alt=""
      >
      <img
        v-else-if="isImageShot &amp;&amp; computedValue?.image_url"
        :src="fn_staticThumb('/' + computedValue.image_url, 148)"
        class="shot-thumb-img"
        loading="lazy"
        decoding="async"
        alt=""
      >
      <div v-else-if="isImageShot" class="shot-thumb-empty">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
        </svg>
      </div>
      <div v-else class="shot-thumb-empty">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        >
          <polygon points="23 7 16 12 23 17 23 7" />
          <rect x="1" y="5" width="15" height="14" rx="2" />
        </svg>
      </div>
      <div v-if="computedValue2 === 'processing'" class="shot-status-badge processing">
        <span class="spin-dot" />
      </div>
      <div v-else-if="computedValue2 === 'completed'" class="shot-status-badge done">
        <svg
          width="10"
          height="10"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="2 6 5 9 10 3" />
        </svg>
      </div>
      <div v-else-if="computedValue2 === 'failed'" class="shot-status-badge failed">!</div>
      <div v-if="isImageShot" class="shot-image-mark" data-testid="shot-image-mark">{{ t('director.flow.shot.imageMark') }}</div>
      <div v-if="computedValue3 > 0 &amp;&amp; !data.multiSelectActive" class="shot-takes-badge">{{ computedValue3 }}</div>
      <div
        v-if="computedValue4"
        class="shot-variant-badge"
        :class="computedValue5 ? 'variant-active' : 'variant-inactive'"
      >{{ computedValue6 }}</div>
      <div
        v-if="data.isInMultiSelect"
        class="shot-compose-badge"
        :class="{ eligible: data.composeBadge !== undefined }"
        aria-hidden="true"
      >{{ data.composeBadge !== undefined ? data.composeBadge : t('director.compose.noVideo') }}</div>
    </div>
    <div v-if="data.shot.prompt" class="shot-node-prompt">{{ computedValue7 }}</div>
    <div class="shot-node-foot">
      <span class="shot-node-code">{{ data.shot.code || '—' }}</span>
      <span v-if="isImageShot" class="shot-node-mode mode-t2v">{{ t('director.flow.shot.image') }}</span>
      <span v-else class="shot-node-mode" :class="data.shot.mode === 'i2v' ? 'mode-i2v' : 'mode-t2v'">{{ data.shot.mode === 'i2v' ? '图生' : '文生' }}</span>
      <span v-if="!isImageShot" class="shot-node-dur">{{ data.shot.duration }}s</span>
      <button
        class="shot-menu-btn"
        :title="$t('director.ctx.menuTitle')"
        @click.stop="data.onContextMenu?.(data.shot, $event)"
      >⋯</button>
    </div>
    <const_Xt type="target" :position="const_ge.Left" class="shot-handle" />
    <const_Xt type="source" :position="const_ge.Right" class="shot-handle" />
  </div>
</template>

<style scoped>
.shot-node {
  cursor: pointer;
  overflow: hidden;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
  width: 148px;
}

.shot-node.status-completed .shot-node-foot {
  background: var(--state-done-bg);
}

.shot-node.status-processing .shot-node-foot {
  background: var(--brand-bg);
}

.shot-node.status-failed .shot-node-foot {
  background: var(--error-bg);
}

.shot-node-thumb {
  align-items: center;
  aspect-ratio: 16/9;
  background: var(--bg-2);
  display: flex;
  justify-content: center;
  overflow: hidden;
  position: relative;
  width: 100%;
}

.shot-thumb-img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.shot-thumb-empty {
  color: var(--text-3);
  opacity: .6;
}

.shot-status-badge {
  align-items: center;
  border-radius: 50%;
  bottom: 4px;
  color: #fff;
  display: flex;
  font-size: 11px;
  font-weight: 700;
  height: 16px;
  justify-content: center;
  position: absolute;
  right: 4px;
  width: 16px;
}

.shot-status-badge.processing {
  background: var(--brand);
}

.shot-status-badge.done {
  background: var(--state-done);
  color: #fff;
}

.shot-status-badge.failed {
  background: var(--error);
}

.shot-image-mark {
  background: #0009;
  border-radius: 3px;
  bottom: 4px;
  left: 4px;
  padding: 1px 5px;
}

.shot-image-mark,
.shot-takes-badge {
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  position: absolute;
}

.shot-takes-badge {
  align-items: center;
  background: #0000008c;
  border-radius: 8px;
  display: flex;
  height: 16px;
  justify-content: center;
  left: 3px;
  min-width: 16px;
  padding: 0 4px;
  top: 3px;
}

.shot-node-prompt {
  color: var(--text-2);
  font-size: 12px;
  line-height: 1.45;
  overflow: hidden;
  padding: 5px 8px 4px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.shot-node-foot,
.shot-node-prompt {
  border-top: 1px solid var(--border);
}

.shot-node-foot {
  align-items: center;
  display: flex;
  gap: 3px;
  justify-content: space-between;
  padding: 4px 7px;
}

.shot-node-code {
  color: var(--text-1);
  flex: 1;
  font-size: 11px;
  font-weight: 600;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.shot-node-mode {
  border-radius: 3px;
  flex-shrink: 0;
  font-size: 10px;
  font-weight: 500;
  padding: 1px 5px;
}

.shot-node-mode.mode-t2v {
  background: var(--bg-3);
  color: var(--text-2);
}

.shot-node-mode.mode-i2v {
  background: var(--brand-bg);
  color: var(--brand);
}

.shot-node-dur {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 11px;
  white-space: nowrap;
}

.shot-node.in-cut {
  outline: 2px solid var(--color-warning,#f59e0b);
  outline-offset: -1px;
}

.shot-node.is-preview-playing {
  box-shadow: 0 0 0 4px var(--state-done-bg);
  outline: 2.5px solid var(--state-done);
  outline-offset: 2px;
}

.shot-node.not-active {
  opacity: .55;
}

.shot-variant-badge {
  align-items: center;
  border-radius: 4px;
  color: #fff;
  display: flex;
  font-size: 10px;
  font-weight: 700;
  height: 16px;
  justify-content: center;
  min-width: 16px;
  padding: 0 4px;
  position: absolute;
  right: 3px;
  top: 3px;
}

.variant-active {
  background: var(--color-warning,#f59e0b);
}

.variant-inactive {
  background: var(--text-3);
}

.shot-compose-badge {
  align-items: center;
  background: var(--text-2);
  border-radius: 50%;
  color: var(--bg-1);
  display: inline-flex;
  font-size: 10px;
  font-weight: 700;
  height: 16px;
  justify-content: center;
  left: 3px;
  line-height: 1;
  min-width: 16px;
  padding: 0 3px;
  pointer-events: none;
  position: absolute;
  top: 3px;
}

.shot-compose-badge.eligible {
  background: var(--brand);
  border-radius: 10px;
  box-shadow: 0 0 0 2px var(--bg-1);
  color: #fff;
  font-size: 12px;
  height: 20px;
  left: 4px;
  min-width: 20px;
  padding: 0 4px;
  top: 4px;
}

.shot-compose-badge:not(.eligible) {
  background: var(--bg-3);
  border-radius: 8px;
  color: var(--text-2);
  font-size: 10px;
  font-weight: 500;
  padding: 0 5px;
  white-space: nowrap;
}

.shot-menu-btn {
  align-items: center;
  background: transparent;
  border: none;
  border-radius: 4px;
  color: var(--text-2);
  cursor: pointer;
  display: none;
  flex-shrink: 0;
  font-size: 14px;
  height: 18px;
  justify-content: center;
  line-height: 1;
  padding: 0;
  transition: background .1s;
  width: 18px;
}

.shot-node.selected .shot-menu-btn,
.shot-node:hover .shot-menu-btn {
  display: flex;
}

.shot-menu-btn:hover {
  background: var(--bg-3);
}

.spin-dot {
  animation: spin .8s linear infinite;
  border: 1.5px solid hsla(0,0%,100%,.4);
  border-radius: 50%;
  border-top-color: #fff;
  display: block;
  height: 7px;
  width: 7px;
}

@keyframes spin {
  to {
    transform: rotate(1turn);
  }
}

.shot-handle {
  background: var(--brand);
  border: 2px solid var(--bg-1);
  height: 10px;
  opacity: 0;
  transition: opacity .15s;
  width: 10px;
}

.shot-node.selected .shot-handle,
.shot-node:hover .shot-handle {
  opacity: 1;
}

@media (prefers-reduced-motion:reduce) {
  .spin-dot {
    animation: none;
  }
}
</style>
