<script setup>
import { InfoIcon, LoaderCircleIcon, LockIcon, MapPinIcon, PackageIcon, StarsIcon, UserIcon, UsersIcon, XIcon } from "lucide-vue-next";
import { computed, onActivated, onMounted, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { dramaOverviewAPI, fn_fy } from "@/shared/lib/dramasStore.js";
import { fn_bxe, fn_hy, fn_vQ2, fn_vxe, fn_workbenchBatchProcess } from "@/shared/lib/modelSettings.js";
import Tip from "@/shared/Tip.vue";
import { createDramaNavigator } from "@/copilot/lib/studioJobs.js";
import ActionDialog from "@/copilot/ActionDialog.vue";
import { fn_textJobs } from "@/copilot/lib/textJobs.js";
import TextJobPanel from "@/pages/drama-detail/TextJobPanel.vue";
import ColumnTree from "@/pages/drama-detail/ColumnTree.vue";
import CollapsibleSection from "@/pages/drama-detail/CollapsibleSection.vue";
import PropImportance from "@/pages/drama-detail/PropImportance.vue";
import AssetLibrary from "@/pages/drama-detail/AssetLibrary.vue";

const props = defineProps({
  drama: {
    type: Object,
    default: null
  }
});
const emit = defineEmits(['changed', 'goto']);
const {
  t
} = useI18n();
const computedValue = computed(() => props.drama?.id || null);
const links = ref(null);
const state = ref(false);
const value = {
  character: UserIcon,
  scene: MapPinIcon,
  prop: PackageIcon
};
const computedValue2 = computed(() => [{
  value: 'episode',
  label: t('assetsStage.tree.byEpisode')
}, {
  value: 'kind',
  label: t('assetsStage.tree.byKind')
}]);
const computedValue3 = computed(() => [{
  value: 'episode',
  label: t('assetsStage.tree.byEpisode')
}, {
  value: 'phase',
  label: t('assetsStage.props.byPhase')
}]);
const state2 = ref(fn_bxe('assets:view', 'episode') === 'kind' ? 'kind' : 'episode');
const view = ref(fn_bxe('assets:prop-view', 'episode') === 'phase' ? 'phase' : 'episode');
watch(state2, arg => fn_vxe('assets:view', arg));
watch(view, arg => fn_vxe('assets:prop-view', arg));
const state3 = reactive({
  tree: false,
  props: false
});
function fn() {
  try {
    const value4 = fn_bxe('assets:collapsed', null);
    if (value4) {
      const value5 = JSON.parse(value4);
      state3.tree = !!value5.tree;
      state3.props = !!value5.props;
    }
  } catch {}
}
function fn2() {
  fn_vxe('assets:collapsed', JSON.stringify({
    tree: state3.tree,
    props: state3.props
  }));
}
function fn3(arg) {
  state3[arg] = !state3[arg];
  fn2();
}
function fn4(arg, value4) {
  if (arg === 'tree') {
    state2.value = value4;
  } else {
    view.value = value4;
  }
  if (state3[arg]) {
    state3[arg] = false;
    fn2();
  }
}
fn();
const computedValue4 = computed(() => [...(props.drama?.episodes || [])].sort((value4, value5) => fn_hy(value4) - fn_hy(value5)));
const computedValue5 = computed(() => computedValue4.value.length);
const computedValue6 = computed(() => ({
  characters: links.value?.characters?.length ?? 0,
  scenes: links.value?.scenes?.length ?? 0,
  props: links.value?.props?.length ?? 0
}));
const computedValue7 = computed(() => computedValue6.value.characters + computedValue6.value.scenes + computedValue6.value.props);
function fn5(arg) {
  return t('workbench.epShort', {
    n: String(arg).padStart(2, '0')
  });
}
function fn6(arg) {
  return /^https?:\/\//i.test(arg) || arg.startsWith('/') ? arg : `/${arg}`;
}
const computedValue8 = computed(() => {
  const value4 = links.value;
  return value4 ? [...value4.characters.map(character => ({
    id: `character:${character.id}`,
    kind: 'character',
    assetId: character.id,
    label: character.name,
    image: character.image_url,
    episodes: character.episodes
  })), ...value4.scenes.map(scene => ({
    id: `scene:${scene.id}`,
    kind: 'scene',
    assetId: scene.id,
    label: scene.location,
    image: scene.image_url,
    episodes: scene.episodes
  })), ...value4.props.map(prop => ({
    id: `prop:${prop.id}`,
    kind: 'prop',
    assetId: prop.id,
    label: prop.name,
    image: prop.image_url,
    episodes: prop.episodes
  }))] : [];
});
function fn7(arg) {
  return t(arg === 'character' ? 'common.role' : arg === 'scene' ? 'common.scene' : 'common.prop');
}
function fn8(arg) {
  const value4 = [...arg.episodes].sort((value5, value6) => value5.episode_number - value6.episode_number).map(item => fn5(item.episode_number));
  return value4.length ? t('assetsStage.tree.appearsIn', {
    eps: value4.join(t('common.listJoin'))
  }) : t('assetsStage.tree.unlinked');
}
const branches = computed(() => {
  if (state2.value === 'kind') return ['character', 'scene', 'prop'].map(kind => ({
    id: `kind-${kind}`,
    kind,
    icon: value[kind],
    kicker: String(computedValue8.value.filter(item => item.kind === kind).length),
    label: fn7(kind),
    tone: kind,
    leaves: computedValue8.value.filter(item => item.kind === kind).map(item => ({
      ...item,
      meta: item.episodes.length ? t('assetsStage.tree.epCount', {
        n: item.episodes.length
      }) : '',
      tip: fn8(item)
    }))
  }));
  const value4 = {
      character: 0,
      scene: 1,
      prop: 2
    },
    list = ['setup', 'rising', 'turn', 'climax', 'resolution'];
  return computedValue4.value.map(episode => ({
    id: `ep-${episode.id}`,
    episode,
    locked: fn_vQ2(episode),
    kicker: fn5(fn_hy(episode)),
    label: episode.title || fn5(fn_hy(episode)),
    tone: list.includes(episode.phase_key) ? episode.phase_key : 'muted',
    leaves: computedValue8.value.filter(item => item.episodes.some(episode2 => episode2.episode_id === episode.id)).sort((value5, value6) => value4[value5.kind] - value4[value6.kind] || value5.label.localeCompare(value6.label)).map(item => ({
      ...item,
      id: `${item.id}@${episode.id}`,
      key: item.id,
      meta: '',
      tip: `${fn7(item.kind)} \xB7 ${fn8(item)}`
    }))
  }));
});
const lib = ref(null);
const libSection = ref(null);
const state4 = ref(null);
const selectedId = computed(() => state4.value ? `ep-${state4.value.id}` : null);
const filterKeys = computed(() => {
  const value4 = state4.value;
  return value4 ? computedValue8.value.filter(item => item.episodes.some(episode => episode.episode_id === value4.id)).map(item => item.id) : null;
});
function handleBranch(arg) {
  if (arg.episode) {
    state4.value = null;
    lib.value?.switchToEpisodeView?.(arg.episode.id);
    fn9();
  } else {
    if (arg.kind) {
      state4.value = null;
      lib.value?.setKind?.(arg.kind);
    }
  }
}
function handleClick() {
  state4.value = null;
}
function fn9() {
  libSection.value?.scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
}
function fn10(arg) {
  lib.value?.openEditByKey(arg.kind, arg.assetId);
}
function handleOpen(arg, arg2) {
  lib.value?.openEditByKey(arg, arg2);
}
let count = 0;
async function fn11() {
  const value4 = computedValue.value;
  if (!value4) return;
  const value5 = ++count;
  state.value = true;
  try {
    const value6 = await dramaOverviewAPI.assetLinks(value4);
    if (value5 === count) {
      links.value = value6;
    }
  } catch (error) {
    if (value5 === count && !links.value) {
      showError(error);
    }
  } finally {
    if (value5 === count) {
      state.value = false;
    }
  }
}
function reload() {
  return emit('changed'), fn11();
}
const value2 = fn_textJobs(() => computedValue.value);
const state5 = ref(false);
const state6 = reactive({
  open: false,
  message: ''
});
async function handleClick2() {
  if (!(state5.value || value2.active.value)) {
    state5.value = true;
    try {
      const value4 = await value2.estimate({
        type: 'extract'
      });
      if (!value4?.episodes?.length) {
        toast2.info(fn_workbenchBatchProcess(t, value4) || t('assetsStage.nothingToExtract'));
        return;
      }
      state6.message = fn_workbenchBatchProcess(t, value4);
      state6.open = true;
    } catch (error) {
      if (fn_fy(error)) {
        toast2.error(t('workbench.job.unavailable'));
      } else {
        showError(error);
      }
    } finally {
      state5.value = false;
    }
  }
}
const dramaNavigator = createDramaNavigator({
  dramaId: () => computedValue.value,
  goto: arg => emit('goto', arg)
});
async function handleConfirm() {
  const value4 = await value2.start({
    type: 'extract'
  });
  if (state6.open = false, !value4) {
    if (dramaNavigator.handle(value2.lastError.value)) return;
    const error = value2.error.value;
    if (error) {
      toast2.error(/404|Unexpected token|not valid JSON/i.test(error) ? t('workbench.job.unavailable') : error);
    }
  }
}
async function onRetry(episode_ids) {
  await value2.start({
    type: 'extract',
    episode_ids
  });
}
watch(() => value2.job.value?.status, (arg, arg2) => {
  !arg2 || !['queued', 'running'].includes(arg2) || ['queued', 'running'].includes(arg) || (reload(), arg === 'completed' && toast2.success(t('assetsStage.extractDone')));
});
let value3 = null;
function fn12() {
  if (!value3) {
    value3 = setTimeout(() => {
      value3 = null;
      reload();
    }, 180);
  }
}
value2.onItemSaved(() => {
  fn12();
});
watch(() => value2.job.value?.items?.filter(arg => arg.status === 'done').length, (arg, arg2) => {
  if (arg && arg !== arg2 && value2.active.value) {
    reload();
  }
});
onMounted(() => {
  fn11();
  value2.attach('extract');
});
onActivated(() => {
  if (links.value) {
    fn11();
  }
  if (!value2.active.value) {
    value2.attach('extract');
  }
});
watch(computedValue, () => {
  links.value = null;
  state4.value = null;
  fn11();
});
</script>

<template>
  <div class="stage-wrap">
    <div class="stage-bar">
      <div class="stage-bar-meta">
        <span><b>{{ computedValue6.characters }}</b>{{ t('common.role') }}</span>
        <span><b>{{ computedValue6.scenes }}</b>{{ t('common.scene') }}</span>
        <span><b>{{ computedValue6.props }}</b>{{ t('common.prop') }}</span>
      </div>
      <div class="stage-bar-actions">
        <Tip :text="t('assetsStage.extractTip')">
          <button
            type="button"
            class="btn btn-primary"
            :disabled="value2.active.value || state5 || !computedValue5"
            @click="handleClick2"
          >
            <span class="btn-busy-wrap" :class="{ busy: state5 || value2.starting.value }">
              <StarsIcon :size="14" />
              <span>{{ t('assetsStage.extract') }}</span>
              <LoaderCircleIcon v-if="state5 || value2.starting.value" :size="14" class="animate-spin btn-spin" />
            </span>
          </button>
        </Tip>
      </div>
    </div>
    <Transition name="view-swap">
      <div v-if="value2.job.value" class="extract-job-slot">
        <TextJobPanel
          :job="value2.job.value"
          :title="t('assetsStage.extractJob')"
          :live-summary="value2.liveSummary.value"
          :on-cancel="value2.active.value ? value2.cancel : undefined"
          :on-resume="value2.job.value?.status === 'interrupted' ? value2.resume : undefined"
          :on-retry="onRetry"
        />
      </div>
    </Transition>
    <CollapsibleSection
      :title="t('assetsStage.tree.title')"
      :collapsed="state3.tree"
      :summary="t('assetsStage.tree.collapseSummary', { n: computedValue7 })"
      @toggle="fn3('tree')"
    >
      <div v-if="state &amp;&amp; !links" class="sk-tree" aria-hidden="true">
        <div class="sk sk-root" />
        <div class="sk-row">
          <div v-for="item in 6" :key="item" class="sk sk-node" style="width:150px;height:120px" />
        </div>
      </div>
      <div v-else-if="!computedValue7" class="stage-empty">
        <div class="stage-empty-icon">
          <UsersIcon :size="22" />
        </div>
        <p class="stage-empty-title">{{ t('assetsStage.emptyTitle') }}</p>
        <p class="stage-empty-desc">{{ computedValue5 ? t('assetsStage.emptyDesc') : t('assetsStage.emptyNoEpisodes') }}</p>
      </div>
      <Transition v-else name="view-in">
        <ColumnTree
          :key="state2"
          :branches="branches"
          :selected-id="selectedId"
          :col-width="state2 === 'kind' ? 196 : 176"
          :max-leaves="state2 === 'kind' ? 10 : 7"
          :empty-leaf-text="t('assetsStage.tree.noAssets')"
          @branch="handleBranch"
        >
          <template #root>
            <span class="as-root-title truncate">{{ drama?.title }}</span>
            <span class="as-root-sub">{{ t('assetsStage.tree.total', { n: computedValue7 }) }}</span>
          </template>
          <template #branch="{ branch }">
            <span class="as-branch-top">
              <LockIcon v-if="branch.locked" :size="11" />
              <component v-if="branch.icon" :is="branch.icon" :size="12" />
              <span class="mono as-branch-kicker">{{ branch.kicker }}</span>
            </span>
            <span class="as-branch-label truncate">{{ branch.label }}</span>
          </template>
          <template #leaf="{ leaf }">
            <Tip block="" :text="leaf.tip">
              <button type="button" class="as-leaf" @click="fn10(leaf)">
                <span class="as-leaf-thumb" :class="{ empty: !leaf.image }">
                  <img v-if="leaf.image" :src="fn6(leaf.image)" alt="" loading="lazy">
                  <component v-else :is="value[leaf.kind]" :size="11" />
                </span>
                <span class="as-leaf-name truncate">{{ leaf.label }}</span>
                <span v-if="leaf.meta" class="as-leaf-meta mono">{{ leaf.meta }}</span>
              </button>
            </Tip>
          </template>
        </ColumnTree>
      </Transition>
      <template #actions>
        <div class="seg seg-sm" role="tablist">
          <button
            v-for="item in computedValue2"
            :key="item.value"
            type="button"
            role="tab"
            class="seg-item"
            :class="{ on: state2 === item.value }"
            :aria-selected="state2 === item.value"
            @click="fn4('tree', item.value)"
          >{{ item.label }}</button>
        </div>
      </template>
    </CollapsibleSection>
    <CollapsibleSection
      :title="t('assetsStage.props.title')"
      :collapsed="state3.props"
      :summary="t('assetsStage.props.collapseSummary', { n: computedValue6.props })"
      @toggle="fn3('props')"
    >
      <template #title-extra>
        <Tip :text="t('assetsStage.props.help')" @click.stop>
          <span class="sec-sub as-help">
            <InfoIcon :size="13" />
          </span>
        </Tip>
      </template>
      <template #actions>
        <div class="seg seg-sm" role="tablist">
          <button
            v-for="item in computedValue3"
            :key="item.value"
            type="button"
            role="tab"
            class="seg-item"
            :class="{ on: view === item.value }"
            :aria-selected="view === item.value"
            @click="fn4('props', item.value)"
          >{{ item.label }}</button>
        </div>
      </template>
      <div v-if="state &amp;&amp; !links" class="sk-tree" aria-hidden="true">
        <div class="sk sk-root" />
        <div class="sk-row">
          <div v-for="item in 5" :key="item" class="sk sk-node" style="width:170px;height:110px" />
        </div>
      </div>
      <div v-else-if="!computedValue6.props" class="stage-empty compact">
        <div class="stage-empty-icon">
          <PackageIcon :size="22" />
        </div>
        <p class="stage-empty-title">{{ t('assetsStage.props.emptyTitle') }}</p>
        <p class="stage-empty-desc">{{ t('assetsStage.props.emptyDesc') }}</p>
      </div>
      <Transition v-else name="view-in">
        <PropImportance
          :key="view"
          :drama="drama"
          :links="links"
          :view="view"
          @open="handleOpen"
          @changed="reload"
        />
      </Transition>
    </CollapsibleSection>
    <section ref_key="libSection" ref="libSection" class="as-lib">
      <div class="as-lib-head">
        <span class="sec-title">{{ t('assetsStage.lib.title') }}</span>
        <Transition name="view-swap">
          <span v-if="state4" class="chip">{{ t('workbench.epShort', { n: String(fn_hy(state4)).padStart(2, '0') }) }} <button
              type="button"
              class="chip-x"
              :aria-label="t('assetsStage.lib.clearFilter')"
              @click="handleClick"
            >
              <XIcon :size="11" />
            </button></span>
        </Transition>
      </div>
      <AssetLibrary
        ref_key="lib"
        ref="lib"
        :drama="drama"
        :links="links"
        :filter-keys="filterKeys"
        :episode-id="state4?.id || null"
        :reload="reload"
      />
    </section>
    <ActionDialog
      :open="state6.open"
      :title="t('assetsStage.extractConfirmTitle')"
      :message="state6.message"
      :confirm-text="t('assetsStage.extractStart')"
      :loading="value2.starting.value"
      @confirm="handleConfirm"
      @cancel="state6.open = false"
    />
  </div>
</template>

<style scoped>
.as-root-title {
  color: var(--text-0);
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 600;
  max-width: 280px;
}

.as-root-sub {
  color: var(--text-3);
  font-size: 11px;
}

.as-branch-top {
  align-items: center;
  color: var(--text-3);
  display: inline-flex;
  gap: 4px;
}

.as-branch-kicker {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: .04em;
}

.as-branch-label {
  color: var(--text-0);
  font-size: 12.5px;
  font-weight: 500;
  max-width: 100%;
}

.as-help {
  color: var(--text-3);
  cursor: help;
  display: inline-flex;
}

.as-leaf {
  align-items: center;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm);
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  font: 400 12.5px var(--font-body);
  gap: 7px;
  min-width: 0;
  padding: 4px 6px 4px 4px;
  text-align: left;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
}

.as-leaf:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.as-leaf:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.as-leaf-thumb {
  align-items: center;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: 6px;
  box-shadow: none;
  color: var(--text-3);
  display: inline-flex;
  flex-shrink: 0;
  height: 22px;
  justify-content: center;
  overflow: hidden;
  width: 22px;
}

.as-leaf-thumb img {
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.as-leaf-name {
  flex: 1;
  min-width: 0;
}

.as-leaf-meta {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 10.5px;
}

.as-lib {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 4px;
  scroll-margin-top: 12px;
}

.as-lib-head {
  align-items: center;
  display: flex;
  gap: 10px;
  min-height: 28px;
}

.stage-empty.compact {
  min-height: 160px;
}

.view-in-enter-active {
  animation: as-view-in .2s var(--ease-out);
}

.view-in-leave-active {
  display: none;
}

@keyframes as-view-in {
  0% {
    opacity: 0;
    transform: translateY(4px);
  }
}

@media (prefers-reduced-motion:reduce) {
  .view-in-enter-active {
    animation: none;
  }
}

.extract-job-slot {
  margin-top: -4px;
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
