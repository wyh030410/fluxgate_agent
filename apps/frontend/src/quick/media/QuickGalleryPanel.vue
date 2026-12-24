<script setup lang="ts">
import { CheckIcon, FolderOutputIcon, PlayIcon, StarIcon, XIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_static, thumbUrl } from "@/ui/thumbnail/lib/staticUrl.js";
import { mediaUrl } from "@/quick/media/lib/quickMessages.js";
import { fn_quickGalleryDownloadStarted } from "@/quick/media/lib/galleryActions.js";

const props = defineProps({
  open: {
    type: Boolean
  },
  sessionId: {},
  items: {}
});
const emit = defineEmits(['close', 'open-item', 'favorite']);
const {
  t
} = useI18n();
const ariaPressed = ref(false);
const state = reactive(new Set());
const state2 = ref(false);
const computedValue = computed(() => ariaPressed.value ? props.items.filter(item => item.favorite) : props.items);
const computedValue2 = computed(() => computedValue.value.filter(item => state.has(item.id)).map(item => item.id));
const computedValue3 = computed(() => computedValue.value.length > 0 && computedValue2.value.length === computedValue.value.length);
function fn(arg) {
  return mediaUrl(arg.url);
}
function fn2(arg) {
  return arg.kind === 'video' ? arg.posterUrl ? mediaUrl(arg.posterUrl) : fn_static(fn(arg)) : thumbUrl(fn(arg));
}
function fn3(arg, arg2) {
  const target = arg.target;
  !target || target.dataset.fbk || (target.dataset.fbk = '1', arg2.kind === 'image' ? target.src = fn(arg2) : target.style.visibility = 'hidden');
}
function fn4(arg) {
  if (state.has(arg)) {
    state.delete(arg);
  } else {
    state.add(arg);
  }
}
function handleClick() {
  if (computedValue3.value) for (const item of computedValue.value) {
    state.delete(item.id);
  } else for (const item of computedValue.value) {
    state.add(item.id);
  }
}
async function handleClick2() {
  const set = new Set(computedValue2.value);
  if (!(set.size === 0 || state2.value)) {
    state2.value = true;
    try {
      const value = computedValue.value.filter(item => set.has(item.id)).map(item => item.msg);
      if (await fn_quickGalleryDownloadStarted(props.sessionId, value, (arg, arg2) => t(arg, arg2 ?? {}))) for (const item of set) {
        state.delete(item);
      }
    } finally {
      state2.value = false;
    }
  }
}
function handleBeforeLeave(arg) {
  const value = arg;
  value.style.left = `${value.offsetLeft}px`;
  value.style.top = `${value.offsetTop}px`;
  value.style.width = `${value.offsetWidth}px`;
  value.style.height = `${value.offsetHeight}px`;
}
function fn5(arg) {
  !props.open || arg.key !== 'Escape' || document.querySelector('[data-testid="quick-media-viewer"]') || (arg.stopPropagation(), emit('close'));
}
watch(() => props.items.map(item => item.id).join(','), () => {
  const set = new Set(props.items.map(item => item.id));
  for (const item of [...state]) {
    if (!set.has(item)) {
      state.delete(item);
    }
  }
});
watch(() => props.sessionId, () => {
  state.clear();
  ariaPressed.value = false;
});
onMounted(() => document.addEventListener('keydown', fn5));
onBeforeUnmount(() => document.removeEventListener('keydown', fn5));
</script>

<template>
  <Teleport to="body">
    <Transition name="qgp">
      <div v-if="open" class="qgp-layer" data-testid="quick-gallery-layer">
        <div class="qgp-scrim" @click="emit('close')" />
        <aside
          class="qgp-panel"
          role="dialog"
          :aria-label="t('quick.gallery.title')"
          data-testid="quick-gallery-panel"
        >
          <header class="qgp-head">
            <h2 class="qgp-title">{{ t('quick.gallery.title') }} <span class="qgp-count" data-testid="quick-gallery-count">{{ computedValue.length }}</span></h2>
            <div class="qgp-head-actions">
              <button
                type="button"
                class="qgp-filter"
                :class="{ 'is-on': ariaPressed }"
                :aria-pressed="ariaPressed"
                data-testid="quick-gallery-favorites-only"
                @click="ariaPressed = !ariaPressed"
              >
                <StarIcon :size="13" :stroke-width="1.9" :fill="ariaPressed ? 'currentColor' : 'none'" />
                <span>{{ t('quick.gallery.favoritesOnly') }}</span>
              </button>
              <button
                type="button"
                class="sh-icon-btn"
                :title="t('common.close')"
                :aria-label="t('common.close')"
                data-testid="quick-gallery-close"
                @click="emit('close')"
              >
                <XIcon :size="16" :stroke-width="1.75" />
              </button>
            </div>
          </header>
          <div class="qgp-body sh-scroll">
            <p v-if="computedValue.length === 0" class="qgp-empty" data-testid="quick-gallery-empty">{{ ariaPressed ? t('quick.gallery.emptyFavorites') : t('quick.gallery.empty') }}</p>
            <TransitionGroup
              v-else
              name="qgp-cell"
              tag="div"
              class="qgp-grid"
              data-testid="quick-gallery-grid"
              @before-leave="handleBeforeLeave"
            >
              <div
                v-for="(item, index) in computedValue"
                :key="item.id"
                class="qgp-cell"
                :class="{ 'is-selected': state.has(item.id) }"
                :data-message-id="item.id"
                data-testid="quick-gallery-item"
              >
                <button
                  type="button"
                  class="qgp-thumb"
                  :aria-label="item.prompt || t('quick.gallery.openItem')"
                  @click="emit('open-item', index, computedValue)"
                >
                  <img
                    v-if="fn2(item)"
                    :src="fn2(item)"
                    :alt="item.prompt"
                    loading="lazy"
                    decoding="async"
                    draggable="false"
                    @error="fn3($event, item)"
                  >
                  <span v-if="item.kind === 'video'" class="qgp-video-mark" aria-hidden="true">
                    <PlayIcon :size="11" :stroke-width="0" fill="currentColor" />
                  </span>
                </button>
                <button
                  type="button"
                  class="qgp-fav"
                  :class="{ 'is-on': item.favorite }"
                  :title="item.favorite ? t('quick.media.unfavorite') : t('quick.media.favorite')"
                  :aria-label="item.favorite ? t('quick.media.unfavorite') : t('quick.media.favorite')"
                  :aria-pressed="item.favorite"
                  data-testid="quick-gallery-favorite"
                  @click.stop="emit('favorite', item.id)"
                >
                  <StarIcon
                    :size="12"
                    :stroke-width="item.favorite ? 0 : 1.9"
                    :fill="item.favorite ? 'currentColor' : 'none'"
                  />
                </button>
                <label class="qgp-check" :title="t('quick.gallery.select')">
                  <input
                    type="checkbox"
                    class="qgp-check-input"
                    :checked="state.has(item.id)"
                    :aria-label="t('quick.gallery.select')"
                    data-testid="quick-gallery-check"
                    @change="fn4(item.id)"
                  >
                  <span class="qgp-check-box" aria-hidden="true">
                    <CheckIcon v-if="state.has(item.id)" :size="12" :stroke-width="2.6" />
                  </span>
                </label>
              </div>
            </TransitionGroup>
          </div>
          <footer v-if="computedValue.length > 0" class="qgp-foot" data-testid="quick-gallery-foot">
            <button type="button" class="qgp-link" data-testid="quick-gallery-select-all" @click="handleClick">{{ computedValue3 ? t('quick.gallery.clearSelection') : t('quick.gallery.selectAll') }}</button>
            <span class="qgp-selected" data-testid="quick-gallery-selected-count">{{ t('quick.gallery.selectedCount', { n: computedValue2.length }) }}</span>
            <button
              type="button"
              class="sh-btn sh-btn-primary sh-btn-sm"
              :disabled="computedValue2.length === 0 || state2"
              data-testid="quick-gallery-export"
              @click="handleClick2"
            ><FolderOutputIcon :size="14" :stroke-width="1.9" /> {{ state2 ? t('quick.gallery.exporting') : t('quick.gallery.export') }}</button>
          </footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.qgp-layer {
  inset: 0;
  pointer-events: none;
  position: fixed;
  z-index: var(--z-menu,1000);
}

.qgp-scrim {
  background: #0000001f;
  inset: 0;
}

.qgp-panel,
.qgp-scrim {
  pointer-events: auto;
  position: absolute;
}

.qgp-panel {
  background: var(--sh-bg-float,var(--bg-0));
  border-left: 1px solid var(--border);
  bottom: 0;
  box-shadow: var(--sh-shadow-float,0 12px 40px rgba(0,0,0,.16));
  display: flex;
  flex-direction: column;
  right: 0;
  top: 0;
  width: min(480px,100vw);
}

.qgp-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  justify-content: space-between;
  min-height: calc(var(--titlebar-h, 0px) + 44px);
  padding: var(--titlebar-h,0) 12px 0 20px;
}

.qgp-title {
  align-items: baseline;
  color: var(--text-0);
  display: inline-flex;
  font: 600 16px/1.4 var(--font-body);
  gap: 8px;
  margin: 0;
}

.qgp-count {
  color: var(--text-3);
  font-size: 13.5px;
  font-variant-numeric: tabular-nums;
  font-weight: 400;
}

.qgp-head-actions {
  align-items: center;
  display: flex;
  gap: 4px;
}

.qgp-filter {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 8px;
  color: var(--text-2);
  cursor: pointer;
  display: inline-flex;
  font: 400 14px/1 var(--font-body);
  gap: 5px;
  height: 28px;
  padding: 0 9px;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
}

.qgp-filter:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.qgp-filter.is-on {
  background: var(--bg-active,var(--bg-hover));
  color: var(--text-0);
  font-weight: 500;
}

.qgp-filter:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.qgp-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 16px 20px;
}

.qgp-empty {
  color: var(--text-3);
  font-size: var(--sh-font-sub,13px);
  margin: 40px 0;
  text-align: center;
}

.qgp-grid {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(auto-fill,minmax(132px,1fr));
  position: relative;
}

.qgp-cell {
  aspect-ratio: 1;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: 10px;
  overflow: hidden;
  position: relative;
}

.qgp-cell.is-selected {
  border-color: var(--text-0);
  box-shadow: 0 0 0 1px var(--text-0);
}

.qgp-thumb {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  cursor: zoom-in;
  padding: 0;
}

.qgp-thumb,
.qgp-thumb img {
  display: block;
  height: 100%;
  width: 100%;
}

.qgp-thumb img {
  -o-object-fit: cover;
  object-fit: cover;
}

.qgp-thumb:focus-visible {
  outline: 2px solid var(--button-focus);
  outline-offset: -2px;
}

.qgp-video-mark {
  border-radius: 50%;
  bottom: 6px;
  color: #fff;
  height: 20px;
  padding-left: 1px;
  pointer-events: none;
  width: 20px;
}

.qgp-fav,
.qgp-video-mark {
  align-items: center;
  background: #0a0a0a8f;
  display: inline-flex;
  justify-content: center;
  left: 6px;
  position: absolute;
}

.qgp-fav {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  border: none;
  border-radius: 50%;
  color: #ffffffeb;
  cursor: pointer;
  height: 22px;
  opacity: 0;
  padding: 0;
  top: 6px;
  transition: opacity var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  width: 22px;
}

.qgp-fav.is-on {
  color: #f6c453;
  opacity: 1;
}

.qgp-cell:focus-within .qgp-fav,
.qgp-cell:hover .qgp-fav {
  opacity: 1;
}

.qgp-fav:hover {
  background: #0a0a0ac7;
}

.qgp-fav:focus-visible {
  box-shadow: 0 0 0 2px #ffffffb8;
  outline: none;
}

.qgp-check {
  align-items: center;
  cursor: pointer;
  display: inline-flex;
  height: 22px;
  justify-content: center;
  opacity: 0;
  position: absolute;
  right: 6px;
  top: 6px;
  transition: opacity var(--sh-dur-hover) var(--sh-ease);
  width: 22px;
}

.qgp-cell.is-selected .qgp-check,
.qgp-cell:focus-within .qgp-check,
.qgp-cell:hover .qgp-check {
  opacity: 1;
}

.qgp-check-input {
  cursor: pointer;
  inset: 0;
  margin: 0;
  opacity: 0;
  position: absolute;
}

.qgp-check-box {
  align-items: center;
  background: #0a0a0a66;
  border: 1.5px solid hsla(0,0%,100%,.92);
  border-radius: 5px;
  color: #0a0a0a;
  display: inline-flex;
  height: 18px;
  justify-content: center;
  width: 18px;
}

.qgp-check-input:checked+.qgp-check-box {
  background: #fff;
  border-color: #fff;
}

.qgp-check-input:focus-visible+.qgp-check-box {
  box-shadow: 0 0 0 2px var(--button-focus);
}

.qgp-foot {
  align-items: center;
  border-top: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  gap: 12px;
  padding: 10px 20px;
}

.qgp-link {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  font: 400 14px/1 var(--font-body);
  margin-left: -6px;
  padding: 4px 6px;
}

.qgp-link:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.qgp-selected {
  color: var(--text-3);
  font-size: 13.5px;
  font-variant-numeric: tabular-nums;
  margin-left: auto;
}

.qgp-cell-leave-active {
  position: absolute;
  transition: opacity .16s var(--sh-ease),transform .16s var(--sh-ease);
}

.qgp-cell-leave-to {
  opacity: 0;
  transform: scale(.92);
}

.qgp-cell-move {
  transition: transform .16s var(--sh-ease);
}

.qgp-enter-active,
.qgp-leave-active {
  transition: opacity var(--sh-dur-panel,.18s) var(--sh-ease);
}

.qgp-enter-active .qgp-panel,
.qgp-leave-active .qgp-panel {
  transition: transform var(--sh-dur-panel,.18s) var(--sh-ease);
}

.qgp-enter-from,
.qgp-leave-to {
  opacity: 0;
}

.qgp-enter-from .qgp-panel,
.qgp-leave-to .qgp-panel {
  transform: translate(24px);
}

:global(html.lite .qgp-cell-leave-active),
:global(html.lite .qgp-cell-move),
:global(html.lite .qgp-check),
:global(html.lite .qgp-enter-active .qgp-panel),
:global(html.lite .qgp-enter-active),
:global(html.lite .qgp-fav),
:global(html.lite .qgp-leave-active .qgp-panel),
:global(html.lite .qgp-leave-active) {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .qgp-cell-leave-active,
  .qgp-cell-move {
    transition: none;
  }
}
</style>
