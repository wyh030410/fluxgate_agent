<script setup>
import { CheckIcon, EllipsisIcon, FilmIcon, PlusIcon } from "lucide-vue-next";
import { computed, onActivated, onMounted, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_wE } from "@/vendor/nuxt.js";
import { episodeAPI } from "@/shared/lib/api.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { dramaOverviewAPI } from "@/shared/lib/dramasStore.js";
import { fn_hxe, fn_mxe } from "@/shared/lib/modelSettings.js";
import Tip from "@/shared/Tip.vue";
import AppMenuItem from "@/ui/app-menu/AppMenuItem.vue";
import AppMenu from "@/ui/app-menu/AppMenu.vue";
import VideoCreateDialog from "@/create/video-dialog/VideoCreateDialog.vue";
import { fn_staticThumb } from "@/ui/streaming-text/lib/staticThumb.js";
import ActionDialog from "@/copilot/ActionDialog.vue";
import CoverStudio from "@/copilot/CoverStudio.vue";
import EpisodeRail from "@/pages/drama-detail/EpisodeRail.vue";

const props = defineProps({
  drama: {
    type: Object,
    default: null
  },
  focusEpisodeId: {
    type: Number,
    default: null
  }
});
const emit = defineEmits(['changed', 'goto']);
const {
  t
} = useI18n();
const drama_id = computed(() => props.drama?.id || null);
const state = ref(null);
const state2 = ref(false);
const open = ref(false);
const rail = ref(null);
const state3 = ref(null);
function fn(arg) {
  return t('workbench.epShort', {
    n: String(arg).padStart(2, '0')
  });
}
function phaseLabel(arg) {
  return arg ? arg.split(/[\s,]+/).filter(Boolean).map(item => t(`workbench.phase.${item}`)).join(' / ') : t('workbench.phase.none');
}
const episodes = computed(() => (state.value?.episodes || []).map(episode => ({
  ...episode,
  number: episode.episode_number
})).sort((value, value2) => value.number - value2.number));
const computedValue = computed(() => episodes.value.filter(episode => episode.status === 'completed').length);
const computedValue2 = computed(() => episodes.value.length ? Math.round(computedValue.value / episodes.value.length * 100) : 0);
const nextEp = computed(() => fn_hxe(episodes.value));
const highlightId = computed(() => props.focusEpisodeId && episodes.value.some(episode => episode.id === props.focusEpisodeId) ? props.focusEpisodeId : null);
const computedValue3 = computed(() => episodes.value.find(episode => episode.id === state3.value) || null);
function nodeClass(arg) {
  return `ptn-${arg.status}`;
}
function fn2(arg) {
  return arg.status === 'completed' ? t('productionStage.status.completed') : arg.storyboard_count ? `${arg.video_done_count}/${arg.storyboard_count}` : t(`productionStage.status.${arg.status}`);
}
function nodeLabel(arg) {
  return `${fn(arg.number)} ${arg.title || ''} \xB7 ${t(`productionStage.status.${arg.status}`)}`;
}
function handleSelect(arg) {
  fn_wE(fn_mxe(drama_id.value, arg.number, 'videos'));
}
async function fn3() {
  const value = drama_id.value;
  if (value) {
    state2.value = true;
    try {
      state.value = await dramaOverviewAPI.overview(value);
    } catch (error) {
      if (!state.value) {
        showError(error);
      }
    } finally {
      state2.value = false;
    }
  }
}
function handlePointerover(arg) {
  const value = arg.target?.closest?.('[data-ep]');
  state3.value = value ? Number(value.dataset.ep) : null;
}
const open2 = ref(false);
const modelValue = ref('');
const loading = ref(false);
const computedValue4 = computed(() => (episodes.value.at(-1)?.number || 0) + 1);
function handleClick() {
  modelValue.value = '';
  open2.value = true;
}
async function handleConfirm() {
  if (!loading.value) {
    loading.value = true;
    try {
      await episodeAPI.create({
        drama_id: drama_id.value,
        title: modelValue.value.trim() || undefined
      });
      toast2.success(t('detail.epCreate.added'));
      open2.value = false;
      await fn3();
      emit('changed');
    } catch (error) {
      showError(error);
    } finally {
      loading.value = false;
    }
  }
}
const state4 = reactive({
  open: false,
  id: null
});
function fn4(arg) {
  state5.value = null;
  state4.id = arg.id;
  state4.open = true;
}
const state5 = ref(null);
function fn5(value, arg) {
  if (arg) {
    state5.value = value;
  } else {
    if (state5.value === value) {
      state5.value = null;
    }
  }
}
const state6 = reactive({
  open: false,
  ep: null,
  busy: false
});
function fn6(ep) {
  state5.value = null;
  state6.ep = ep;
  state6.open = true;
}
async function handleConfirm2() {
  const ep = state6.ep;
  if (!(!ep || state6.busy)) {
    state6.busy = true;
    try {
      await dramaOverviewAPI.deleteEpisode(ep.id);
      toast2.success(t('productionStage.deleted'));
      state6.open = false;
      await fn3();
      emit('changed');
    } catch (error) {
      showError(error);
    } finally {
      state6.busy = false;
    }
  }
}
onMounted(fn3);
onActivated(() => {
  if (state.value) {
    fn3();
  }
});
watch(drama_id, () => {
  state.value = null;
  fn3();
});
defineExpose({
  nextEp
});
</script>

<template>
  <div class="stage-wrap">
    <div class="stage-bar">
      <div class="stage-bar-meta">
        <span><b>{{ computedValue }}</b>/ {{ episodes.length }} {{ t('productionStage.done') }}</span>
        <span class="legend"><span class="lg lg-not" />{{ t('productionStage.status.not_started') }} <span class="lg lg-prog" />{{ t('productionStage.status.in_progress') }} <span class="lg lg-done">
            <CheckIcon :size="8" :stroke-width="3.5" />
          </span>{{ t('productionStage.status.completed') }}</span>
      </div>
      <div class="stage-bar-actions">
        <span v-if="false" />
        <Tip :text="t('productionStage.addTip')">
          <button type="button" class="btn" @click="handleClick"><PlusIcon :size="14" />{{ t('productionStage.add') }}</button>
        </Tip>
      </div>
    </div>
    <section class="sec">
      <div
        class="sec-body pt-body"
        @pointerover="handlePointerover"
        @focusin="handlePointerover"
        @pointerleave="state3 = null"
      >
        <div v-if="state2 &amp;&amp; !state" class="sk-tree" aria-hidden="true">
          <div class="sk sk-root" />
          <div class="sk-row">
            <div v-for="item in 9" :key="item" class="sk sk-node" />
          </div>
          <div class="sk-row">
            <div
              v-for="item in 4"
              :key="item"
              class="sk sk-line"
              style="width:90px;height:26px;border-radius:99px"
            />
          </div>
        </div>
        <div v-else-if="!episodes.length" class="stage-empty">
          <div class="stage-empty-icon">
            <FilmIcon :size="22" />
          </div>
          <p class="stage-empty-title">{{ t('productionStage.emptyTitle') }}</p>
          <p class="stage-empty-desc">{{ t('productionStage.emptyDesc') }}</p>
          <button type="button" class="btn btn-sm" @click="emit('goto', 'plan')">{{ t('productionStage.gotoPlan') }}</button>
        </div>
        <EpisodeRail
          v-else
          ref_key="rail"
          ref="rail"
          :episodes="episodes"
          :highlight-id="highlightId"
          :highlight-label="highlightId ? t('productionStage.next') : ''"
          brackets=""
          :phase-label="phaseLabel"
          :node-class="nodeClass"
          :node-label="nodeLabel"
          :cell-width="100"
          @select="handleSelect"
        >
          <template #root>
            <span class="pt-root-title truncate">{{ state?.drama?.title || drama?.title }}</span>
            <span class="pt-root-sub"><span class="pt-root-bar">
                <i :style="{ width: `${computedValue2}%` }" />
              </span> {{ computedValue2 }}% </span>
          </template>
          <template #node="{ ep }">
            <img
              v-if="ep.thumbnail"
              :src="fn_staticThumb(ep.thumbnail, 160)"
              class="ptn-thumb"
              loading="lazy"
              decoding="async"
              :alt="ep.title || fn(ep.number)"
            >
            <span v-if="!ep.thumbnail" class="ptn-top">
              <span class="mono ptn-num">{{ fn(ep.number) }}</span>
              <span v-if="ep.status === 'completed'" class="ptn-check">
                <CheckIcon :size="10" :stroke-width="3.2" />
              </span>
            </span>
            <span v-if="ep.thumbnail &amp;&amp; ep.status === 'completed'" class="ptn-check ptn-check-over">
              <CheckIcon :size="10" :stroke-width="3.2" />
            </span>
            <span class="ptn-title truncate">{{ ep.title || fn(ep.number) }}</span>
            <span class="ptn-meta mono">{{ fn2(ep) }}</span>
          </template>
          <template #actions="{ ep }">
            <AppMenu
              v-if="!ep.locked"
              placement="bottom-end"
              :min-width="120"
              :open="state5 === ep.id"
              @update:open="fn5(ep.id, $event)"
            >
              <AppMenuItem @click="fn4(ep)">{{ t('cover.studio.title') }}</AppMenuItem>
              <AppMenuItem danger="" @click="fn6(ep)">{{ t('productionStage.delete') }}</AppMenuItem>
              <template #trigger>
                <button
                  type="button"
                  class="ptn-more"
                  :class="{ inverse: ep.status === 'completed' }"
                  :aria-label="t('productionStage.more')"
                  :title="t('productionStage.more')"
                  :aria-expanded="state5 === ep.id"
                >
                  <EllipsisIcon :size="13" />
                </button>
              </template>
            </AppMenu>
          </template>
          <template #phase="{ group }">
            <span>{{ group.label }}</span>
            <span class="pt-phase-count mono">{{ group.episodes.length }}</span>
          </template>
        </EpisodeRail>
      </div>
    </section>
    <div v-if="episodes.length" class="pt-hint">
      <Transition name="view-swap" mode="out-in">
        <p :key="computedValue3?.id || 'none'" class="pt-hint-text">
          <template v-if="computedValue3">
            <b class="mono">{{ fn(computedValue3.number) }}</b>
            <span class="truncate">{{ computedValue3.summary || computedValue3.title }}</span>
          </template>
          <span v-else class="dim">{{ t('productionStage.hint') }}</span>
        </p>
      </Transition>
    </div>
    <ActionDialog
      :open="state6.open"
      :title="t('productionStage.deleteTitle', { n: state6.ep?.number || '' })"
      :message="t('productionStage.deleteMsg', { title: state6.ep?.title || fn(state6.ep?.number || 0) })"
      :confirm-text="t('productionStage.delete')"
      danger=""
      :loading="state6.busy"
      @confirm="handleConfirm2"
      @cancel="state6.open = false"
    />
    <ActionDialog
      v-model="modelValue"
      :open="open2"
      :title="t('productionStage.addTitle')"
      :message="t('productionStage.addMsg', { n: computedValue4 })"
      :confirm-text="t('productionStage.addConfirm')"
      input="line"
      :placeholder="t('productionStage.addPlaceholder', { n: computedValue4 })"
      :loading="loading"
      @confirm="handleConfirm"
      @cancel="open2 = false"
    />
    <VideoCreateDialog v-model:open="open" @created="open = false, fn_wE($event);" />
    <CoverStudio
      v-if="state4.id"
      :open="state4.open"
      :episode-id="state4.id"
      :drama-title="props.drama?.title"
      @close="state4.open = false"
      @cover-set="() => fn3()"
    />
  </div>
</template>

<style scoped>
.pt-body {
  padding-bottom: 18px;
  padding-top: 20px;
}

.pt-root-title {
  color: var(--text-0);
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 600;
  max-width: 320px;
}

.pt-root-sub {
  align-items: center;
  color: var(--text-3);
  display: inline-flex;
  font-family: var(--font-mono);
  font-size: 11px;
  gap: 8px;
}

.pt-root-bar {
  background: var(--overlay-track);
  border-radius: 99px;
  height: 3px;
  overflow: hidden;
  width: 96px;
}

.pt-root-bar i {
  background: var(--brand);
  border-radius: 99px;
  display: block;
  height: 100%;
  transition: width .3s var(--sh-ease);
}

.pt-phase-count {
  font-size: 10.5px;
  opacity: .7;
}

.ptn-more {
  align-items: center;
  background: var(--sh-bg-page);
  border: none;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  display: inline-flex;
  height: 22px;
  justify-content: center;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  width: 22px;
}

.ptn-more:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.ptn-more:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.ptn-more.inverse {
  background: transparent;
  color: var(--text-2);
}

@media (prefers-reduced-motion:reduce) {
  .ptn-more {
    transition: none;
  }
}

.legend {
  color: var(--text-3);
  font-size: 12px;
  gap: 6px;
}

.legend,
.lg {
  align-items: center;
  display: inline-flex;
}

.lg {
  border-radius: 50%;
  height: 8px;
  justify-content: center;
  margin-left: 8px;
  width: 8px;
}

.lg:first-child {
  margin-left: 0;
}

.lg-not {
  background: var(--border-strong);
}

.lg-prog {
  background: var(--brand);
}

.lg-done {
  background: transparent;
  color: var(--state-done);
  height: 12px;
  width: 12px;
}

.ptn-top {
  align-items: center;
  display: inline-flex;
  gap: 4px;
}

.ptn-num {
  color: var(--text-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: .04em;
}

.ptn-check {
  align-items: center;
  border-radius: 50%;
  color: var(--state-done);
  display: inline-flex;
  height: 14px;
  justify-content: center;
  width: 14px;
}

.ptn-check-over {
  background: var(--sh-bg-page);
  position: absolute;
  right: 4px;
  top: 4px;
  z-index: 2;
}

.ptn-thumb {
  border-radius: 4px 4px 0 0;
  display: block;
  flex-shrink: 0;
  height: 52px;
  margin: -2px -1px 2px;
  -o-object-fit: cover;
  object-fit: cover;
  width: calc(100% + 2px);
}

.ptn-title {
  color: var(--text-0);
  font-size: 12px;
  font-weight: 500;
  max-width: 100%;
}

.ptn-meta {
  color: var(--text-3);
  font-size: 10.5px;
}

.pt-body :deep(.rail-node.ptn-not_started) {
  color: var(--text-2);
}

.pt-body :deep(.rail-node.ptn-not_started .ptn-title) {
  color: var(--text-2);
  font-weight: 400;
}

.pt-body :deep(.rail-node.ptn-in_progress) {
  border-color: var(--border-strong);
  color: var(--text-0);
}

.pt-body :deep(.rail-node.ptn-in_progress:after) {
  background: var(--brand);
  border-radius: 50%;
  content: "";
  height: 6px;
  position: absolute;
  right: 6px;
  top: 6px;
  width: 6px;
}

.pt-body :deep(.rail-node.ptn-completed) {
  color: var(--text-0);
}

.pt-body :deep(.rail-node.ptn-completed .ptn-meta),
.pt-body :deep(.rail-node.ptn-completed .ptn-num) {
  color: var(--text-3);
  opacity: 1;
}

.pt-hint {
  min-height: 22px;
}

.pt-hint-text {
  align-items: center;
  color: var(--text-2);
  display: flex;
  font-size: 12.5px;
  gap: 8px;
  line-height: 22px;
  min-width: 0;
}

.pt-hint-text b {
  color: var(--text-0);
  flex-shrink: 0;
  font-size: 11px;
}

.stage-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  position: relative;
}

.stage-bar {
  gap: 12px;
  min-height: 36px;
}

.stage-bar,
.stage-bar-meta {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
}

.stage-bar-meta {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  gap: 16px;
}

.stage-bar-meta b {
  color: var(--text-0);
  font-family: var(--font-body);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0;
  margin-right: 4px;
}

.stage-bar-actions {
  align-items: center;
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.sec {
  background: var(--sh-bg-page);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  min-width: 0;
}

.sec-head {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  min-height: 44px;
  padding: 12px 16px 0;
}

.sec-title {
  color: var(--text-0);
  font-size: 14px;
  font-weight: 600;
}

.sec-sub {
  color: var(--text-3);
  font-size: 12px;
}

.sec-body {
  min-width: 0;
  padding: 14px 16px 16px;
}

.sec-head .seg {
  margin-left: auto;
}

.seg.seg-sm {
  padding: 2px;
}

.seg.seg-sm .seg-item {
  font-size: 12px;
  padding: 4px 12px;
}

.btn-busy-wrap {
  align-items: center;
  display: inline-flex;
  gap: 6px;
  justify-content: center;
  position: relative;
}

.btn-busy-wrap.busy > :deep(:not(.btn-spin)) {
  visibility: hidden;
}

.btn-spin {
  left: 50%;
  margin: -7px 0 0 -7px;
  position: absolute;
  top: 50%;
}

.chip {
  align-items: center;
  background: var(--sh-bg-panel);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-pill);
  box-shadow: none;
  color: var(--text-2);
  display: inline-flex;
  font-size: 11.5px;
  font-weight: 500;
  gap: 4px;
  height: 22px;
  padding: 0 8px;
  white-space: nowrap;
}

.chip.solid {
  background: var(--text-0);
  border-color: var(--text-0);
  color: var(--surface-base);
}

.chip.outline {
  border-color: var(--border);
  color: var(--text-2);
}

.chip-x,
.chip.outline {
  background: transparent;
}

.chip-x {
  align-items: center;
  border: none;
  border-radius: 50%;
  color: inherit;
  cursor: pointer;
  display: inline-flex;
  height: 16px;
  justify-content: center;
  margin-right: -4px;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  width: 16px;
}

.chip-x:hover {
  background: var(--bg-active);
}

.sk {
  background: var(--overlay-track);
  border-radius: var(--sh-radius-sm);
  overflow: hidden;
  position: relative;
}

.sk:after {
  animation: skShimmer 1.4s ease-in-out infinite;
  background: linear-gradient(90deg,transparent,var(--bg-hover),transparent);
  content: "";
  inset: 0;
  position: absolute;
  transform: translate(-100%);
}

@keyframes skShimmer {
  to {
    transform: translate(100%);
  }
}

.sk-tree {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 18px 0 8px;
}

.sk-root {
  border-radius: var(--sh-radius-md);
  height: 44px;
  width: 200px;
}

.sk-row {
  display: flex;
  flex-wrap: nowrap;
  gap: 12px;
  justify-content: center;
  max-width: 100%;
  overflow: hidden;
}

.sk-node {
  border-radius: var(--sh-radius-md);
  flex-shrink: 0;
  height: 64px;
  width: 96px;
}

.sk-line {
  height: 12px;
}

.view-swap-enter-active,
.view-swap-leave-active {
  transition: opacity var(--sh-dur-panel) var(--sh-ease),transform var(--sh-dur-panel) var(--sh-ease);
}

.view-swap-enter-from {
  opacity: 0;
  transform: translateY(4px);
}

.view-swap-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.stage-empty {
  align-items: center;
  background: transparent;
  border: 1px dashed var(--border);
  border-radius: var(--sh-radius-md);
  box-shadow: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  justify-content: center;
  min-height: 160px;
  padding: 28px 20px;
  text-align: center;
}

.stage-empty-icon {
  display: none;
}

.stage-empty-title {
  color: var(--text-2);
  font-family: var(--font-content);
  font-size: 14px;
  font-weight: 400;
  margin: 0;
}

.stage-empty-desc {
  color: var(--text-3);
  font-size: 12.5px;
  line-height: 1.5;
  margin: 0;
  max-width: 360px;
}

.stars {
  align-items: center;
  color: var(--text-0);
  display: inline-flex;
  flex-shrink: 0;
  gap: 1px;
}

.stars .off {
  color: var(--border-strong);
}

@media (prefers-reduced-motion:reduce) {
  .sk:after {
    animation: none;
  }
  .view-swap-enter-active,
  .view-swap-leave-active {
    transition: none;
  }
}
</style>
