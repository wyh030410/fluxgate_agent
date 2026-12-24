<script setup>
import { EllipsisIcon, LockIcon, StarIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { const_pxe, dramaOverviewAPI, fn_uxe } from "@/shared/lib/dramasStore.js";
import { fn_hy, fn_vQ2 } from "@/shared/lib/modelSettings.js";
import Tip from "@/shared/Tip.vue";
import AppMenuItem from "@/ui/app-menu/AppMenuItem.vue";
import AppMenu from "@/ui/app-menu/AppMenu.vue";
import ActionDialog from "@/copilot/ActionDialog.vue";
import ColumnTree from "@/pages/drama-detail/ColumnTree.vue";

const props = defineProps({
  drama: {
    type: Object,
    default: null
  },
  links: {
    type: Object,
    default: null
  },
  view: {
    type: String,
    default: 'episode'
  }
});
const emit = defineEmits(['changed', 'open', 'branch']);
const {
  t
} = useI18n();
const computedValue = computed(() => [...(props.drama?.episodes || [])].sort((value, value2) => fn_hy(value) - fn_hy(value2)));
const computedValue2 = computed(() => new Set(computedValue.value.filter(fn_vQ2).map(item => item.id)));
const computedValue3 = computed(() => props.links?.props || []);
const computedValue4 = computed(() => computedValue3.value.length);
function fn(arg) {
  return t('workbench.epShort', {
    n: String(arg).padStart(2, '0')
  });
}
function fn2(arg) {
  return t(arg ? `workbench.phase.${arg}` : 'workbench.phase.none');
}
const branches = computed(() => props.view === 'phase' ? fn5() : fn4());
const list = ['setup', 'rising', 'turn', 'climax', 'resolution'];
function fn3(arg) {
  return list.includes(arg) ? arg : 'muted';
}
function fn4() {
  return computedValue.value.map(item => {
    const leaves = [];
    for (const item2 of computedValue3.value) {
      const value = item2.episodes.find(episode => episode.episode_id === item.id);
      if (value) {
        leaves.push({
          id: `p${item2.id}-e${item.id}`,
          propId: item2.id,
          label: item2.name,
          importance: value.importance || 0,
          tip: fn6(value.importance, value.importance_reason),
          lockedSomewhere: item2.episodes.some(episode => computedValue2.value.has(episode.episode_id))
        });
      }
    }
    return leaves.sort((value, value2) => value2.importance - value.importance || value.label.localeCompare(value2.label)), {
      id: `ep-${item.id}`,
      episodeId: item.id,
      kicker: fn(fn_hy(item)),
      label: item.title || fn(fn_hy(item)),
      locked: fn_vQ2(item),
      className: item.phase_key === 'climax' ? 'is-climax' : '',
      tone: fn3(item.phase_key),
      leaves
    };
  });
}
function fn5() {
  const map = new Map(),
    list2 = [...const_pxe, null];
  for (const item of list2) {
    map.set(item, new Map());
  }
  for (const prop of computedValue3.value) for (const episode of prop.episodes) {
    const value = const_pxe.includes(episode.phase_key) ? episode.phase_key : null,
      value2 = map.get(value),
      value3 = value2.get(prop.id) || {
        prop,
        importance: 0,
        notes: []
      };
    value3.importance = Math.max(value3.importance, episode.importance || 0);
    value3.notes.push(`${fn(episode.episode_number)} ${'★'.repeat(episode.importance || 0)}${episode.importance_reason ? ` \xB7 ${episode.importance_reason}` : ''}`);
    value2.set(prop.id, value3);
  }
  const fn9 = arg => computedValue.value.filter(item => (const_pxe.includes(item.phase_key) ? item.phase_key : null) === arg).length;
  return list2.filter(item => item !== null || map.get(null).size).map(phaseKey => {
    const leaves = [...map.get(phaseKey).values()].map(item => ({
      id: `p${item.prop.id}-${phaseKey || 'none'}`,
      propId: item.prop.id,
      label: item.prop.name,
      importance: item.importance,
      tip: item.notes.join(`
`),
      lockedSomewhere: item.prop.episodes.some(episode => computedValue2.value.has(episode.episode_id))
    })).sort((value, value2) => value2.importance - value.importance || value.label.localeCompare(value2.label));
    return {
      id: `phase-${phaseKey || 'none'}`,
      phaseKey,
      kicker: t('assetsStage.props.epCount', {
        n: fn9(phaseKey)
      }),
      label: fn2(phaseKey),
      className: phaseKey === 'climax' ? 'is-climax' : '',
      tone: fn3(phaseKey),
      leaves
    };
  });
}
function fn6(arg, arg2) {
  const value = t('assetsStage.props.levelTip', {
    n: arg || 0,
    level: arg ? t(`assetsStage.props.level${arg}`) : '—'
  });
  return arg2 ? `${value}
${arg2}` : value;
}
const state = ref(null);
const loading = ref(false);
const message = computed(() => {
  const value = state.value;
  return value ? value.kind === 'delete' ? t('assetsStage.props.deleteMsg', {
    name: value.leaf.label
  }) : t('assetsStage.props.removeMsg', {
    name: value.leaf.label,
    ep: value.branch.kicker
  }) : '';
});
function fn7(leaf) {
  state.value = {
    kind: 'delete',
    leaf
  };
}
function fn8(leaf, branch) {
  state.value = {
    kind: 'remove',
    leaf,
    branch
  };
}
async function handleConfirm() {
  const value = state.value;
  if (!(!value || loading.value)) {
    loading.value = true;
    try {
      if (value.kind === 'delete') {
        await dramaOverviewAPI.deleteProp(value.leaf.propId);
      } else {
        await dramaOverviewAPI.removePropFromEpisode(value.branch.episodeId, value.leaf.propId);
      }
      toast2.success(value.kind === 'delete' ? t('assetsStage.props.deleted') : t('assetsStage.props.removed'));
      state.value = null;
      emit('changed');
    } catch (error) {
      if (fn_uxe(error)) {
        toast2.error(value.kind === 'delete' ? t('assetsStage.props.deleteLocked') : t('workbench.lockedToast'));
      } else {
        showError(error);
      }
    } finally {
      loading.value = false;
    }
  }
}
</script>

<template>
  <div class="pi">
    <ColumnTree
      :branches="branches"
      :col-width="188"
      :max-leaves="7"
      :empty-leaf-text="t('assetsStage.props.noProps')"
      @branch="emit('branch', $event)"
    >
      <template #root>
        <span class="pi-root-title">{{ t('assetsStage.props.title') }}</span>
        <span class="pi-root-sub">{{ t('assetsStage.props.count', { n: computedValue4 }) }}</span>
      </template>
      <template #branch="{ branch }">
        <span class="pi-branch-top">
          <LockIcon v-if="branch.locked" :size="11" />
          <span class="mono pi-branch-num">{{ branch.kicker }}</span>
        </span>
        <span class="pi-branch-label truncate">{{ branch.label }}</span>
      </template>
      <template #leaf="{ leaf, branch }">
        <div class="pi-leaf" :class="{ locked: branch.locked }">
          <Tip block="" class="pi-leaf-main" :text="leaf.tip">
            <button type="button" class="pi-leaf-btn" @click="emit('open', 'prop', leaf.propId)">
              <span class="pi-leaf-name truncate">{{ leaf.label }}</span>
              <span class="stars" :aria-label="t('assetsStage.props.starsAria', { n: leaf.importance || 0 })">
                <StarIcon
                  v-for="item in 5"
                  :key="item"
                  :size="10"
                  :class="{ off: item > (leaf.importance || 0) }"
                  :fill="item <= (leaf.importance || 0) ? 'currentColor' : 'none'"
                />
              </span>
            </button>
          </Tip>
          <AppMenu placement="bottom-end" :min-width="140">
            <AppMenuItem v-if="view === 'episode'" :disabled="branch.locked" @click="fn8(leaf, branch)">{{ t('assetsStage.props.remove') }}</AppMenuItem>
            <AppMenuItem danger="" :disabled="leaf.lockedSomewhere" @click="fn7(leaf)">{{ t('assetsStage.props.delete') }}</AppMenuItem>
            <template #trigger>
              <button type="button" class="pi-more" :aria-label="t('common.more')">
                <EllipsisIcon :size="13" />
              </button>
            </template>
          </AppMenu>
        </div>
      </template>
    </ColumnTree>
    <ActionDialog
      :open="!!state"
      :title="state?.kind === 'delete' ? t('assetsStage.props.deleteTitle') : t('assetsStage.props.removeTitle')"
      :message="message"
      :confirm-text="state?.kind === 'delete' ? t('common.delete') : t('assetsStage.props.removeShort')"
      :loading="loading"
      danger=""
      @confirm="handleConfirm"
      @cancel="state = null"
    />
  </div>
</template>

<style scoped>
.pi {
  min-width: 0;
}

.pi-root-title {
  color: var(--text-0);
  font-size: 13px;
  font-weight: 700;
}

.pi-root-sub {
  color: var(--text-3);
  font-size: 11px;
}

.pi-branch-top {
  align-items: center;
  color: var(--text-3);
  display: inline-flex;
  gap: 4px;
}

.pi-branch-num {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: .04em;
}

.pi-branch-label {
  color: var(--text-0);
  font-size: 12.5px;
  font-weight: 600;
  max-width: 100%;
}

:deep(.ctree-branch.is-climax) {
  border-color: var(--text-0);
  border-width: 1.5px;
}

.pi-leaf {
  align-items: center;
  display: flex;
  gap: 2px;
  min-width: 0;
}

.pi-leaf-btn,
.pi-leaf-main {
  flex: 1;
  min-width: 0;
}

.pi-leaf-btn {
  align-items: center;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  font: 500 12px var(--font-body);
  gap: 6px;
  padding: 4px 6px;
  text-align: left;
  transition: background .16s var(--ease-out),color .16s var(--ease-out);
}

.pi-leaf-btn:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.pi-leaf-btn:focus-visible {
  box-shadow: 0 0 0 3px var(--button-focus);
  outline: none;
}

.pi-leaf-name {
  flex: 1;
  min-width: 0;
}

.stars {
  color: var(--border-strong);
}

.pi-leaf-btn .stars svg:not(.off) {
  color: var(--brand,#f5c842);
}

.pi-more {
  align-items: center;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-3);
  cursor: pointer;
  display: inline-flex;
  height: 22px;
  justify-content: center;
  opacity: 0;
  transition: opacity .16s var(--ease-out),background .16s var(--ease-out),color .16s var(--ease-out);
  width: 22px;
}

.pi-leaf:focus-within .pi-more,
.pi-leaf:hover .pi-more,
.pi-more:focus-visible {
  opacity: 1;
}

.pi-more:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.pi-more:focus-visible {
  box-shadow: 0 0 0 3px var(--button-focus);
  outline: none;
}

@media (hover:none) {
  .pi-more {
    opacity: 1;
  }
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
