<script>
import { ArrowRightIcon, BookMarkedIcon, ChevronRightIcon, FilmIcon, MapPinIcon, UsersIcon } from "lucide-vue-next";
import { computed, nextTick, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_Ud, fn_bn, fn_wE } from "@/vendor/nuxt.js";
import { dramaAPI, request } from "@/shared/lib/api.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { const_gxe, fn_bxe, fn_vxe } from "@/shared/lib/modelSettings.js";
import { fn_Xe } from "@/ui/app-menu/lib/assistantThreads.js";
import { fn_Sr } from "@/copilot/lib/copilotBridge.js";
import CopilotPanel from "@/copilot/CopilotPanel.vue";
import PlanStage from "@/pages/drama-detail/PlanStage.vue";
import RewriteStage from "@/pages/drama-detail/RewriteStage.vue";
import AssetsStage from "@/pages/drama-detail/AssetsStage.vue";
import StoryboardStage from "@/pages/drama-detail/StoryboardStage.vue";
import ProductionStage from "@/pages/drama-detail/ProductionStage.vue";
import ContinueStage from "@/pages/drama-detail/ContinueStage.vue";
import StageflowStepper from "@/pages/drama-detail/StageflowStepper.vue";
import ProjectMemoDialog from "@/pages/drama-detail/ProjectMemoDialog.vue";

function fn_dn() {
  const stages = {};
  for (const item of ['plan', 'rewrite', 'assets', 'storyboard', 'production', 'continue']) {
    stages[item] = {
      state: 'todo',
      done: 0,
      total: 0
    };
  }
  return {
    stages,
    next_stage: 'plan'
  };
}
const const_dramas = {
  get(arg) {
    return request('GET', `/dramas/${arg}/stage-progress`);
  }
};
</script>

<script setup>
const {
  t
} = useI18n();
const value = fn_Ud();
const value2 = fn_bn();
const project_id = Number(value.params.id);
const drama = ref(null);
const include = ['AssetsStage', 'StoryboardStage', 'ProductionStage', 'ContinueStage'];
const value3 = {
  plan: PlanStage,
  rewrite: RewriteStage,
  assets: AssetsStage,
  storyboard: StoryboardStage,
  production: ProductionStage,
  continue: ContinueStage
};
const stages = computed(() => [{
  key: 'plan',
  label: t('detail.stages.plan')
}, {
  key: 'rewrite',
  label: t('detail.stages.rewrite')
}, {
  key: 'assets',
  label: t('detail.stages.assets')
}, {
  key: 'storyboard',
  label: t('detail.stages.storyboard')
}, {
  key: 'production',
  label: t('detail.stages.production')
}, {
  key: 'continue',
  label: t('detail.stages.continue')
}]);
function fn(arg) {
  return (arg || []).filter(item => !item.deleted_at && !item.deletedAt).length;
}
const value4 = `drama:${project_id}:stage`;
const stage_key = ref(null);
const state = ref('fwd');
const appendMode = ref(false);
const focusEpisodeId = ref(null);
const list = ['plan', 'rewrite', 'assets', 'storyboard'];
const episode_id = ref(null);
const state2 = ref({
  episodeId: null,
  shotId: null
});
function handleCopilotStoryboard(arg) {
  state2.value = {
    episodeId: arg?.episodeId || null,
    shotId: arg?.shotId || null
  };
}
const shotsTick = ref(0);
const open = ref(false);
const state3 = ref(false);
let value5;
function fn2() {
  const value6 = fn_Xe(value.query);
  if (value6) {
    state3.value = value6 === 'rewrite';
    value5 = undefined;
  }
}
watch(() => value.query.copilotThread, fn2, {
  immediate: true,
  flush: 'sync'
});
function handleCopilotEpisode(value6) {
  if (state3.value) {
    if (value5 === undefined && (value5 = value6), value6 === value5) return;
    state3.value = false;
  }
  episode_id.value = value6;
}
const scope = computed(() => list.includes(stage_key.value) ? stage_key.value === 'rewrite' && episode_id.value && !state3.value ? {
  project_id,
  stage_key: 'ep_script',
  episode_id: episode_id.value
} : stage_key.value === 'storyboard' && state2.value.episodeId ? {
  project_id,
  stage_key: 'ep_storyboard',
  episode_id: state2.value.episodeId
} : {
  project_id,
  stage_key: stage_key.value,
  episode_id: null
} : null);
const defaultTarget = computed(() => stage_key.value === 'plan' ? {
  type: 'drama_source',
  id: project_id
} : stage_key.value === 'rewrite' && episode_id.value && !state3.value ? {
  type: 'episode_script',
  id: episode_id.value
} : stage_key.value === 'storyboard' && state2.value.episodeId && state2.value.shotId ? {
  type: 'storyboard_field',
  id: state2.value.shotId,
  field: 'description'
} : null);
fn_Sr({
  applied: arg => {
    if (arg?.type === 'storyboard_field') {
      shotsTick.value++;
    }
    handleChanged();
  }
});
const computedValue = computed(() => value3[stage_key.value] || PlanStage);
const computedValue2 = computed(() => stage_key.value === 'production' ? {
  focusEpisodeId: focusEpisodeId.value
} : stage_key.value === 'plan' ? {
  appendMode: appendMode.value
} : stage_key.value === 'storyboard' ? {
  focusEpisodeId: focusEpisodeId.value,
  shotsTick: shotsTick.value
} : {});
const list2 = ['production', 'storyboard'];
function handleSwitch(value6) {
  if (!const_gxe.includes(value6) || value6 === stage_key.value) return;
  const value7 = const_gxe.indexOf(stage_key.value);
  state.value = const_gxe.indexOf(value6) >= value7 ? 'fwd' : 'back';
  if (value6 !== 'plan') {
    appendMode.value = false;
  }
  focusEpisodeId.value = null;
  stage_key.value = value6;
  nextTick(() => {
    const element = document.querySelector('.page');
    if (element) {
      element.scrollTop = 0;
    }
  });
}
function handleClick() {
  if (computedValue3.value) {
    handleSwitch(computedValue3.value);
  }
}
function handleClick2() {
  if (computedValue4.value) {
    handleSwitch(computedValue4.value);
  }
}
const computedValue3 = computed(() => {
  const value6 = const_gxe.indexOf(stage_key.value);
  return value6 > 0 ? const_gxe[value6 - 1] : null;
});
const computedValue4 = computed(() => {
  const value6 = const_gxe.indexOf(stage_key.value);
  return value6 >= 0 && value6 < const_gxe.length - 1 ? const_gxe[value6 + 1] : null;
});
const name = computed(() => computedValue4.value ? stages.value.find(stage => stage.key === computedValue4.value)?.label ?? '' : '');
const computedValue5 = computed(() => {
  if (!progress.value || !stage_key.value) return '';
  const value6 = progress.value.stages[stage_key.value];
  if (!value6 || value6.state === 'done' || value6.total === 0) return '';
  const value7 = value6.total - value6.done,
    value8 = stage_key.value;
  return value8 === 'rewrite' ? t('stageflow.hint.rewrite', {
    n: value7
  }) : value8 === 'assets' ? t('stageflow.hint.assets', {
    n: value7
  }) : value8 === 'storyboard' ? t('stageflow.hint.storyboard', {
    n: value7
  }) : value8 === 'production' ? t('stageflow.hint.production', {
    n: value7
  }) : value8 === 'continue' ? t('stageflow.hint.continue', {
    n: value7
  }) : '';
});
function handleContinueStory() {
  appendMode.value = true;
  handleSwitch('plan');
}
watch(() => value.query.stage, arg => {
  if (!stage_key.value || !const_gxe.includes(String(arg))) return;
  const value6 = Number(value.query.focus) || null;
  handleSwitch(String(arg));
  focusEpisodeId.value = list2.includes(String(arg)) ? value6 : null;
  value2.replace({
    query: {}
  });
});
watch(stage_key, arg => {
  if (arg) {
    fn_vxe(value4, arg);
  }
});
function fn3(arg) {
  const value6 = String(value.query.stage || '');
  if (const_gxe.includes(value6)) return value6;
  const value7 = !!String(arg?.source_text || '').trim(),
    value8 = (arg?.episodes || []).some(episode => String(episode.content || episode.script_content || '').trim());
  if (!value7 && !value8) return 'plan';
  const value9 = fn_bxe(value4, '');
  return const_gxe.includes(value9) ? value9 : 'plan';
}
const progress = ref(null);
async function fn4() {
  try {
    progress.value = await const_dramas.get(project_id);
  } catch {
    if (!progress.value) {
      progress.value = fn_dn();
    }
  }
}
async function handleChanged() {
  await Promise.all([fn5(), fn4()]);
}
async function fn5() {
  try {
    const value6 = await dramaAPI.get(project_id);
    if (drama.value = value6, !stage_key.value) {
      stage_key.value = fn3(value6);
      const value7 = Number(value.query.focus);
      if (list2.includes(stage_key.value) && value7) {
        focusEpisodeId.value = value7;
      }
      if (stage_key.value === 'plan' && value.query.append === '1') {
        appendMode.value = true;
      }
      if (value.query.stage || value.query.focus || value.query.append) {
        value2.replace({
          query: {}
        });
      }
      fn_vxe('last-drama', String(project_id));
    }
  } catch (error) {
    showError(error);
    if (error?.status === 404 || /不存在|not found|404/i.test(String(error?.message || ''))) {
      fn_vxe(value4, null);
      fn_wE('/');
    }
  }
}
watch(stage_key, () => {
  fn4();
});
onMounted(() => {
  fn5();
  fn4();
});
</script>

<template>
  <div class="page-shell">
    <div class="page sh-scroll">
      <header class="page-head">
        <nav class="head-crumbs" :aria-label="t('common.back')">
          <button type="button" class="crumb-link" @click="fn_wE('/')">{{ t('workbench.dramaBreadcrumb') }}</button>
          <ChevronRightIcon class="crumb-sep" :size="14" :stroke-width="1.75" aria-hidden="true" />
          <template v-if="drama">
            <h1 class="page-title">{{ drama.title }}</h1>
            <span v-if="drama.style" class="style-chip">{{ drama.style }}</span>
          </template>
          <span v-else class="sk-bar" style="width:180px;height:18px" />
        </nav>
        <div v-if="drama" class="page-meta">
          <button
            type="button"
            class="sh-btn sh-btn-sm sh-btn-ghost"
            data-testid="project-memo-open"
            @click="open = true"
          ><BookMarkedIcon :size="14" :stroke-width="1.75" />{{ t('copilot.memo.project') }}</button>
          <span class="meta-item"><UsersIcon :size="14" :stroke-width="1.75" />{{ t('detail.head.charCount', { n: fn(drama.characters) }) }}</span>
          <span class="meta-item"><MapPinIcon :size="14" :stroke-width="1.75" />{{ t('detail.head.sceneCount', { n: fn(drama.scenes) }) }}</span>
          <span class="meta-item"><FilmIcon :size="14" :stroke-width="1.75" />{{ t('detail.head.epCount', { n: drama.episodes?.length || 0 }) }}</span>
        </div>
      </header>
      <StageflowStepper
        :stages="stages"
        :active-stage="stage_key ?? ''"
        :progress="progress"
        @switch="handleSwitch"
      />
      <div class="stage-body">
        <div v-if="!drama" class="stage-loading" aria-hidden="true">
          <span class="sk-bar" style="width:40%;height:18px" />
          <span class="sk-bar" style="width:100%;height:180px;margin-top:16px" />
        </div>
        <KeepAlive v-else :include="include">
          <component
            :is="computedValue"
            :key="stage_key"
            class="stage-pane"
            :class="`stage-in-${state}`"
            :drama="drama"
            v-bind="computedValue2"
            @copilot-episode="handleCopilotEpisode"
            @copilot-storyboard="handleCopilotStoryboard"
            @changed="handleChanged"
            @goto="handleSwitch"
            @continue-story="handleContinueStory"
            @update:appendMode="appendMode = $event"
          />
        </KeepAlive>
        <div v-if="drama &amp;&amp; stage_key" class="stage-nav-bar">
          <span class="stage-nav-hint">{{ computedValue5 }}</span>
          <div class="stage-nav-actions">
            <button
              v-if="computedValue3"
              type="button"
              class="sh-btn sh-btn-ghost stage-prev-btn"
              :aria-label="t('stageflow.nav.prevAria')"
              @click="handleClick"
            >{{ t('stageflow.nav.prev') }}</button>
            <button
              v-if="computedValue4"
              type="button"
              class="sh-btn sh-btn-primary stage-next-btn"
              :aria-label="t('stageflow.nav.nextAria')"
              @click="handleClick2"
            >{{ t('stageflow.nav.next', { name: name }) }} <ArrowRightIcon class="stage-next-arrow" :size="16" :stroke-width="1.75" aria-hidden="true" /></button>
          </div>
        </div>
      </div>
    </div>
    <CopilotPanel v-if="drama &amp;&amp; scope" :scope="scope" :default-target="defaultTarget" />
    <ProjectMemoDialog :open="open" :project-id="project_id" @close="open = false" />
  </div>
</template>

<style scoped>
.page-shell {
  position: relative;
}

.page,
.page-shell {
  display: flex;
  height: 100%;
  min-width: 0;
}

.page {
  background: var(--sh-bg-page);
  flex: 1;
  flex-direction: column;
  overflow-y: auto;
}

.page-head {
  background: var(--sh-bg-page);
  border-bottom: 1px solid var(--border);
  flex-shrink: 0;
  flex-wrap: wrap;
  gap: var(--sp-4);
  justify-content: space-between;
  min-height: 44px;
  padding: 6px 24px;
}

.head-crumbs,
.page-head {
  align-items: center;
  display: flex;
}

.head-crumbs {
  flex: 1;
  gap: 6px;
  min-width: 0;
}

.crumb-link {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm);
  color: var(--text-2);
  cursor: pointer;
  font: 400 var(--sh-font-body)/var(--sh-leading) var(--font-body);
  margin-left: -6px;
  padding: 4px 6px;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
  white-space: nowrap;
}

.crumb-link:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.crumb-link:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.crumb-sep {
  color: var(--text-3);
  flex-shrink: 0;
}

.page-title {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: var(--sh-font-title);
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.4;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.style-chip {
  background: transparent;
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-pill);
  color: var(--text-2);
  display: inline-flex;
  font-size: var(--sh-font-xs);
  font-weight: 500;
  height: 22px;
  margin-left: 4px;
  padding: 0 8px;
}

.page-meta,
.style-chip {
  align-items: center;
  flex-shrink: 0;
}

.page-meta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--sp-4);
}

.meta-item {
  align-items: center;
  color: var(--text-2);
  display: inline-flex;
  font-size: var(--sh-font-xs);
  gap: 5px;
}

.meta-item :deep(svg) {
  color: var(--text-3);
}

.stage-body {
  flex: 1;
  min-width: 0;
  padding: 24px 28px 48px;
}

:deep(.stage-pane.stage-in-fwd) {
  animation: stage-in-fwd .18s var(--ease-out);
}

:deep(.stage-pane.stage-in-back) {
  animation: stage-in-back .18s var(--ease-out);
}

@keyframes stage-in-fwd {
  0% {
    opacity: 0;
    transform: translate(8px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes stage-in-back {
  0% {
    opacity: 0;
    transform: translate(-8px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.stage-loading {
  display: flex;
  flex-direction: column;
}

.sk-bar {
  animation: pulse 1.6s ease-in-out infinite;
  background: var(--overlay-track);
  border-radius: var(--sh-radius-sm);
  display: block;
}

.stage-nav-bar {
  align-items: center;
  background: transparent;
  border-top: 1px solid var(--border);
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: var(--sh-gap-section);
  padding: 16px 0 0;
}

.stage-nav-hint {
  color: var(--text-2);
  flex: 1 1 0;
  font-size: var(--sh-font-xs);
  min-width: 0;
}

.stage-nav-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: var(--sp-2);
  margin-left: auto;
}

.stage-next-arrow {
  flex-shrink: 0;
  transition: transform var(--sh-dur-hover) var(--sh-ease);
}

.stage-next-btn:hover .stage-next-arrow {
  transform: translate(2px);
}

:global(html.lite) {
  animation: none !important;
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  :deep(.stage-pane.stage-in-back),
  :deep(.stage-pane.stage-in-fwd),
  .sk-bar {
    animation: none;
  }
  .crumb-link,
  .stage-next-arrow {
    transition: none;
  }
}

@media (max-width:860px) {
  .page-head {
    padding: 6px 16px;
  }
  .stage-body {
    padding: 16px 16px 32px;
  }
  .stage-nav-bar {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
