<script lang="ts">
import { CheckIcon, CircleAlertIcon, PlayIcon, StarIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_static, thumbUrl, useImageFallback } from "@/ui/thumbnail/lib/staticUrl.js";
import { mediaUrl, parseAspectRatio } from "@/quick/media/lib/quickMessages.js";

function fn_tt(arg) {
  return arg.status === 'failed' ? 'failed' : arg.status === 'processing' ? arg.params?.polishing === true ? 'polishing' : arg.params?.queued === true ? 'queued' : 'processing' : arg.media_url ? 'done' : 'failed';
}
</script>

<script setup lang="ts">
const props = defineProps({
  msg: {},
  prompt: {
    default: ''
  },
  selectable: {
    type: Boolean,
    default: false
  },
  selected: {
    type: Boolean,
    default: false
  },
  selectionActive: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['open', 'select', 'menu', 'retry']);
const {
  t
} = useI18n();
const dataKind = computed(() => props.msg.kind === 'video' ? 'video' : 'image');
const dataState = computed(() => fn_tt(props.msg));
const computedValue = computed(() => parseAspectRatio(props.msg.params?.ratio));
const src = computed(() => mediaUrl(props.msg.media_url));
const src2 = computed(() => props.msg.poster_url ? mediaUrl(props.msg.poster_url) : fn_static(src.value));
const isPlaying = ref(false);
const state = ref(false);
const computedValue2 = computed(() => props.msg.status === 'processing' && props.msg.params?.waiting_anchor === true ? t('workflow.waitingAnchor') : dataState.value === 'queued' ? t('quick.media.queued') : dataState.value === 'polishing' ? t('quick.media.polishing') : dataKind.value === 'video' ? t('quick.media.videoProcessing') : t('quick.media.imageProcessing'));
function fn(arg) {
  return props.selectable && (arg.ctrlKey || arg.metaKey || arg.shiftKey);
}
function handleClick(arg) {
  if (fn(arg)) {
    emit('select', arg);
  } else {
    emit('open');
  }
}
function handleClick2(arg) {
  if (fn(arg)) {
    emit('select', arg);
  } else {
    isPlaying.value = true;
  }
}
function handleKeydown(arg) {
  arg.target !== arg.currentTarget || dataState.value !== 'done' || (arg.key === 'Enter' ? (arg.preventDefault(), dataKind.value === 'video' ? isPlaying.value = true : emit('open')) : arg.key === ' ' && props.selectable && (arg.preventDefault(), emit('select', new MouseEvent('click', {
    ctrlKey: true
  }))));
}
</script>

<template>
  <div
    class="qmc"
    :class="[`qmc--${dataKind}`, `is-${dataState}`, { 'is-playing': isPlaying, 'is-selected': selected, 'is-selecting': selectionActive }]"
    :style="{ aspectRatio: String(computedValue) }"
    :data-state="dataState"
    :data-kind="dataKind"
    :data-message-id="msg.id"
    :data-selected="selected ? '1' : '0'"
    :tabindex="dataState === 'done' ? 0 : undefined"
    data-testid="quick-media-card"
    @contextmenu.prevent="emit('menu', $event)"
    @keydown="handleKeydown"
  >
    <div
      v-if="dataState === 'queued' || dataState === 'polishing' || dataState === 'processing'"
      class="qmc-pending"
    >
      <span class="qmc-spinner" aria-hidden="true" />
      <span class="qmc-pending-text">{{ computedValue2 }}</span>
    </div>
    <div v-else-if="dataState === 'failed'" class="qmc-failed" data-testid="quick-media-failed">
      <CircleAlertIcon :size="16" :stroke-width="1.75" class="qmc-failed-icon" />
      <p class="qmc-failed-text">{{ msg.error || t('quick.session.failed') }}</p>
      <button
        v-if="msg.params?.anchor_failed !== true"
        type="button"
        class="sh-btn sh-btn-secondary sh-btn-sm"
        data-testid="quick-media-retry"
        @click="emit('retry')"
      >{{ t('quick.session.retry') }}</button>
    </div>
    <template v-else>
      <img
        v-if="dataKind === 'image'"
        :src="thumbUrl(src)"
        :alt="prompt || t('quick.media.imageReady')"
        class="qmc-media"
        loading="lazy"
        decoding="async"
        draggable="false"
        @error="useImageFallback($event, src)"
        @click="handleClick"
      >
      <template v-else>
        <video
          v-if="isPlaying"
          :src="src"
          :poster="src2 || undefined"
          class="qmc-media qmc-video"
          controls=""
          autoplay=""
          preload="none"
          data-testid="quick-media-video"
        />
        <button
          v-else
          type="button"
          class="qmc-poster"
          :aria-label="t('quick.media.play')"
          data-testid="quick-media-poster"
          @click="handleClick2"
        >
          <img
            v-if="src2 &amp;&amp; !state"
            :src="src2"
            :alt="prompt || t('quick.media.videoReady')"
            class="qmc-media"
            loading="lazy"
            decoding="async"
            draggable="false"
            @error="state = true"
          >
          <span v-else class="qmc-poster-empty" />
          <span class="qmc-play" aria-hidden="true">
            <PlayIcon :size="18" :stroke-width="0" fill="currentColor" />
          </span>
        </button>
      </template>
      <span
        v-if="msg.favorite"
        class="qmc-fav-badge"
        :title="t('quick.media.favorited')"
        data-testid="quick-media-fav-badge"
      >
        <StarIcon :size="12" :stroke-width="0" fill="currentColor" />
      </span>
      <button
        v-if="selectable"
        type="button"
        class="qmc-select"
        role="checkbox"
        :aria-checked="selected"
        :aria-label="t('mediaTimeline.select')"
        data-testid="quick-media-select"
        @click.stop="emit('select', $event)"
      >
        <CheckIcon v-if="selected" :size="13" :stroke-width="2.6" />
      </button>
    </template>
  </div>
</template>

<style scoped>
.qmc {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md,12px);
  min-width: 0;
  overflow: hidden;
  position: relative;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),box-shadow var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
}

.qmc.is-done:hover {
  border-color: var(--border-strong,var(--border));
}

.qmc-media {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.qmc--image .qmc-media {
  cursor: zoom-in;
}

.qmc-video {
  background: #000;
  -o-object-fit: contain;
  object-fit: contain;
}

.qmc-failed,
.qmc-pending {
  align-items: center;
  color: var(--text-2);
  display: flex;
  flex-direction: column;
  font-size: var(--sh-font-sub,13px);
  gap: 10px;
  inset: 0;
  justify-content: center;
  padding: 16px;
  position: absolute;
  text-align: center;
}

.qmc.is-polishing .qmc-pending,
.qmc.is-processing .qmc-pending,
.qmc.is-queued .qmc-pending {
  animation: qmc-sheen 1.8s ease-in-out infinite;
  background: linear-gradient(100deg,transparent 30%,var(--bg-hover) 50%,transparent 70%) 0 0 /240% 100%;
}

@keyframes qmc-sheen {
  0% {
    background-position: 120% 0;
  }
  to {
    background-position: -120% 0;
  }
}

.qmc-spinner {
  animation: qmc-spin .8s linear infinite;
  border: 2px solid var(--border-strong,var(--border));
  border-radius: 50%;
  border-top-color: var(--text-0);
  height: 16px;
  width: 16px;
}

@keyframes qmc-spin {
  to {
    transform: rotate(1turn);
  }
}

.qmc.is-failed {
  background: var(--bg-0);
}

.qmc-failed-icon {
  color: var(--error);
}

.qmc-failed-text {
  color: var(--text-1);
  display: -webkit-box;
  font-size: 12.5px;
  -webkit-line-clamp: 3;
  line-height: 1.5;
  margin: 0;
  max-width: 100%;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.qmc-poster {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  cursor: pointer;
  height: 100%;
  inset: 0;
  padding: 0;
  position: absolute;
  width: 100%;
}

.qmc-poster-empty {
  background: var(--bg-2);
  display: block;
  height: 100%;
  width: 100%;
}

.qmc-play {
  align-items: center;
  background: #0a0a0a8f;
  border-radius: 50%;
  color: #fff;
  display: inline-flex;
  height: 44px;
  justify-content: center;
  left: 50%;
  margin: -22px 0 0 -22px;
  padding-left: 2px;
  position: absolute;
  top: 50%;
  transition: background var(--sh-dur-hover) var(--sh-ease),transform var(--sh-dur-hover) var(--sh-ease);
  width: 44px;
}

.qmc-poster:focus-visible .qmc-play,
.qmc-poster:hover .qmc-play {
  background: #0a0a0abd;
  transform: scale(1.05);
}

.qmc-poster:focus-visible {
  outline: 2px solid var(--button-focus);
  outline-offset: -2px;
}

.qmc-fav-badge {
  background: #0a0a0a8f;
  border-radius: 50%;
  color: #f6c453;
  pointer-events: none;
  right: 8px;
}

.qmc-fav-badge,
.qmc-select {
  align-items: center;
  display: inline-flex;
  height: 22px;
  justify-content: center;
  position: absolute;
  top: 8px;
  width: 22px;
}

.qmc-select {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: #0a0a0a66;
  border: 1.5px solid hsla(0,0%,100%,.92);
  border-radius: 50%;
  color: #0a0a0a;
  cursor: pointer;
  left: 8px;
  opacity: 0;
  padding: 0;
  transition: opacity var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease);
}

.qmc-select:after {
  content: "";
  inset: -8px;
  position: absolute;
}

.qmc.is-selected .qmc-select,
.qmc.is-selecting .qmc-select,
.qmc:focus-visible .qmc-select,
.qmc:focus-within .qmc-select,
.qmc:hover .qmc-select {
  opacity: 1;
}

.qmc-select:hover {
  background: #0a0a0a9e;
}

.qmc.is-selected .qmc-select {
  background: #fff;
  border-color: #fff;
}

.qmc-select:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.qmc:focus-visible {
  outline: 2px solid var(--button-focus);
  outline-offset: 2px;
}

.qmc.is-selected {
  border-color: var(--text-0);
  box-shadow: 0 0 0 1px var(--text-0);
}

:global(html.lite .qmc-pending) {
  animation: none !important;
  background: none !important;
}

:global(html.lite .qmc),
:global(html.lite .qmc-play),
:global(html.lite .qmc-select) {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .qmc-pending {
    animation: none !important;
  }
}
</style>
