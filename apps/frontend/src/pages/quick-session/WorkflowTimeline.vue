<script lang="ts">
import { ChevronRightIcon, ClapperboardIcon, FolderOutputIcon, PackageIcon, ShirtIcon, StarIcon } from "lucide-vue-next";
import { computed, inject, onBeforeUnmount, onMounted, reactive, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { fn_VS } from "@/shared/lib/providerIcons.js";
import { fn_staticAssetLibrary } from "@/quick/asset-picker/lib/staticAssetsApi.js";
import { thumbUrl } from "@/ui/thumbnail/lib/staticUrl.js";
import { const_En, fn_An, fn_Ln, fn_Sn, fn_zn } from "@/quick/media/lib/mediaActions.js";
import { mediaUrl, parseAspectRatio } from "@/quick/media/lib/quickMessages.js";
import QuickMediaCard from "@/quick/media/QuickMediaCard.vue";
import { const_Rn } from "@/quick/media/lib/galleryActions.js";
import { fn_Kt } from "@/pages/quick-session/lib/quickRuns.js";

const const_Vt = ['today', 'yesterday', 'week', 'earlier'];
const const_Aa2 = 1440 * 60 * 1000;
function fn__s(arg) {
  return new Date(arg.getFullYear(), arg.getMonth(), arg.getDate()).getTime();
}
function fn_La(arg, arg2) {
  const date = new Date(arg ?? Number.NaN);
  if (Number.isNaN(date.getTime())) return 'today';
  const value = Math.round((fn__s(arg2) - fn__s(date)) / const_Aa2);
  return value <= 0 ? 'today' : value === 1 ? 'yesterday' : value <= 6 ? 'week' : 'earlier';
}
function fn_ge(arg) {
  return typeof arg == 'string' ? arg.trim() : '';
}
function fn_vt(arg, arg2) {
  for (const item of arg2) {
    const value = fn_ge(arg?.[item]);
    if (value) return value;
  }
  return '';
}
const const_Da2 = ['costume_title', 'costume_label', 'costume_name'];
const const_Fa2 = ['costume_thumb', 'costume_image'];
const const_Na2 = ['portrait_title', 'portrait_label', 'portrait_name'];
const const_Ua2 = ['pose_title', 'pose_label', 'pose_name'];
function fn_Pt(arg) {
  return `library:${fn_ge(arg.library)}:${String(arg.item_id ?? '')}:${fn_ge(arg.sha256)}`;
}
function fn_Wt(arg) {
  const params = arg.params || {},
    value = Array.isArray(params.asset_refs) ? params.asset_refs.filter(asset_ref => asset_ref && typeof asset_ref == 'object') : [],
    fn = arg2 => value.filter(item => item.source === 'library' && item.library === arg2),
    value2 = fn('clothing'),
    value3 = fn('people')[0],
    value4 = fn('pose')[0],
    value5 = value.some(item => item.source !== 'library'),
    value6 = params.workflow === 'outfit' && value2.length > 0 && !value5 ? `refs:${value2.map(fn_Pt).join('+')}` : '';
  return {
    costumeKey: fn_ge(params.costume_key) || value6,
    costumeTitle: fn_vt(params, const_Da2) || value2.map(item => fn_ge(item.title)).filter(Boolean).join(' + '),
    portraitKey: fn_ge(params.portrait_key) || (value3 ? `refs:${fn_Pt(value3)}` : ''),
    portraitTitle: fn_vt(params, const_Na2) || fn_ge(value3?.title),
    poseKey: fn_ge(params.pose_key) || (value4 ? `refs:${fn_Pt(value4)}` : ''),
    poseTitle: fn_vt(params, const_Ua2) || fn_ge(value4?.title)
  };
}
function fn_ws(arg) {
  return arg.replace(/-\d+$/, '');
}
function fn_Ss(arg) {
  return `${arg.params.run_id}\0${fn_ge(arg.params?.slot_key)}`;
}
function fn_Ba(arg, arg2 = {}) {
  const now = arg2.now ?? new Date(),
    value = arg.filter(item => item.role === 'assistant' && fn_Kt(item)).sort((value2, value3) => value2.id - value3.id),
    map = new Map();
  for (const item of value) {
    map.set(fn_Ss(item), item.id);
  }
  const set2 = new Set(value.filter(item => item.status === 'failed' && map.get(fn_Ss(item)) !== item.id).map(item => item.id)),
    map2 = new Map();
  for (const item of value) {
    const bucket = fn_La(item.created_at, now),
      costumeKey = fn_Wt(item).costumeKey,
      value2 = `${bucket}:${costumeKey ? `c:${costumeKey}` : `r:${item.params.run_id}`}`,
      value3 = map2.get(value2);
    if (value3) {
      value3.members.push(item);
    } else {
      map2.set(value2, {
        bucket,
        by: costumeKey ? 'costume' : 'run',
        members: [item]
      });
    }
  }
  const map3 = new Map();
  for (const [item, item2] of map2) {
    const value2 = fn_za(item, item2.bucket, item2.by, item2.members, set2);
    if (value2.tiles.length === 0) continue;
    const value3 = map3.get(item2.bucket);
    if (value3) {
      value3.push(value2);
    } else {
      map3.set(item2.bucket, [value2]);
    }
  }
  const list = [];
  for (const item of const_Vt) {
    const groups = map3.get(item);
    if (groups) {
      groups.sort((value2, value3) => fn_Ss2(value3) - fn_Ss2(value2));
      list.push({
        key: item,
        groups,
        count: groups.reduce((total, item2) => total + item2.total, 0)
      });
    }
  }
  return list;
}
function fn_Ss2(arg) {
  return arg.tiles.reduce((total, item) => Math.max(total, item.msg.id), 0);
}
function fn_xs(arg, arg2) {
  let size = arg.get(arg2);
  return size === undefined && (size = arg.size, arg.set(arg2, size)), size;
}
function fn_za(arg, bucket, by, arg2, arg3) {
  const map = new Map(),
    map2 = new Map(),
    map3 = new Map(arg2.map(item => [item.id, fn_Wt(item)])),
    value = arg2.map(msg => ({
      msg,
      portrait: fn_xs(map, map3.get(msg.id).portraitKey),
      pose: fn_xs(map2, map3.get(msg.id).poseKey || `slot:${fn_ge(msg.params?.slot_key)}`)
    }));
  value.sort((value5, value6) => value5.portrait - value6.portrait || value5.pose - value6.pose || value5.msg.id - value6.msg.id);
  const value2 = value.map(item => item.msg).filter(item => !arg3.has(item.id)),
    value3 = value2,
    set2 = new Set(value2.map(item => fn_ge(item.params?.slot_key))),
    fn = arg4 => {
      const params = arg4.params || {},
        value5 = map3.get(arg4.id),
        value6 = [value5.portraitTitle, value5.poseTitle].filter(Boolean);
      if (value6.length > 0) return value6.join(' · ');
      if (params.workflow === 'outfit' && !fn_ge(params.purpose)) return '';
      const value7 = fn_ge(params.slot_key),
        value8 = fn_ge(params.slot_label) || value7,
        value9 = /-(\d+)$/.exec(value7),
        value10 = [...set2].filter(item => fn_ws(item) === fn_ws(value7));
      return value9 && value10.length > 1 ? `${value8} ${value9[1]}` : value8;
    },
    tiles = value2.map(msg => ({
      msg,
      caption: fn(msg),
      selectable: msg.status === 'done' && !!msg.media_url
    })),
    value4 = value3.reduce((total, item) => total === null || item.id > total.id ? item : total, null),
    workflow = fn_ge(arg2[0].params?.workflow),
    done = tiles.filter(tile => tile.msg.status === 'done').length,
    failed = tiles.filter(tile => tile.msg.status === 'failed').length;
  return {
    key: arg,
    bucket,
    workflow,
    by,
    runIds: [...new Set(value3.map(item => String(item.params.run_id)))],
    title: fn_ja(value3),
    thumb: fn_Ka(value3, workflow),
    createdAt: value4?.created_at ?? '',
    model: value4?.model ?? '',
    configId: value4?.config_id ?? null,
    tiles,
    total: tiles.length,
    done,
    failed,
    settled: done + failed,
    active: tiles.some(tile => tile.msg.status === 'processing'),
    hasCaptions: tiles.some(tile => tile.caption !== ''),
    selectableIds: tiles.filter(tile => tile.selectable).map(item => item.msg.id)
  };
}
function fn_ja(arg) {
  for (const item of arg) {
    const costumeTitle = fn_Wt(item).costumeTitle;
    if (costumeTitle) return costumeTitle;
  }
  const set2 = new Set(arg.filter(item => fn_ge(item.params?.purpose)).map(item => fn_ge(item.params?.slot_label)));
  return set2.size === 1 ? [...set2][0] : '';
}
function fn_Ka(arg, arg2) {
  for (const item of arg) {
    const value = fn_vt(item.params, const_Fa2);
    if (value) return value;
  }
  if (arg2 === 'ecom') for (const item of arg) {
    const reference_images = item.params?.reference_images;
    if (Array.isArray(reference_images) && typeof reference_images[0] == 'string' && reference_images[0]) return reference_images[0];
  }
  return null;
}
function fn_Va(arg, arg2 = new Set()) {
  const list = [];
  for (const item of arg) if (!arg2.has(item.key)) for (const group of item.groups) {
    list.push(...group.selectableIds);
  }
  return list;
}
function fn_timelineCollapsed(arg) {
  return `fluxgate-agent:timeline-collapsed:${arg}`;
}
function fn_Wa(arg) {
  if (!arg) return [];
  try {
    const value = JSON.parse(arg);
    return Array.isArray(value) ? const_Vt.filter(item => value.includes(item)) : [];
  } catch {
    return [];
  }
}
function fn_Ha(arg) {
  const set2 = new Set(arg);
  return JSON.stringify(const_Vt.filter(item => set2.has(item)));
}
const fn_pt2 = arg => String(arg).padStart(2, '0');
function fn_Ga(arg, arg2) {
  const date = new Date(arg ?? Number.NaN);
  if (Number.isNaN(date.getTime())) return '';
  const value = `${fn_pt2(date.getHours())}:${fn_pt2(date.getMinutes())}`;
  return arg2 === 'today' || arg2 === 'yesterday' ? value : `${fn_pt2(date.getMonth() + 1)}-${fn_pt2(date.getDate())} ${value}`;
}
</script>

<script setup lang="ts">
const props = defineProps({
  sessionId: {},
  messages: {},
  busy: {
    type: Boolean,
    default: false
  },
  rerunAll: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['rerun-all']);
const {
  t
} = useI18n();
const value = inject(const_Rn, null);
const now = ref(new Date());
let value2 = null;
function fn() {
  now.value = new Date();
}
const computedValue = computed(() => fn_Ba(props.messages, {
  now: now.value
}));
function fn2(arg) {
  return typeof arg.params?.prompt == 'string' ? arg.params.prompt : '';
}
function fn3(arg) {
  return arg.title ? arg.title : t(arg.workflow === 'ecom' ? 'mediaTimeline.group.ecom' : 'mediaTimeline.group.outfit');
}
const state = reactive(new Map());
function fn4(arg) {
  return arg.thumb ? fn_staticAssetLibrary(arg.thumb) || mediaUrl(arg.thumb) : '';
}
function fn5(arg) {
  const value3 = fn4(arg),
    value4 = state.get(arg.key);
  return !value3 || value4 === 'broken' ? '' : value4 === 'original' ? value3 : thumbUrl(value3);
}
function fn6(arg) {
  const value3 = fn4(arg);
  state.set(arg.key, state.get(arg.key) !== 'original' && thumbUrl(value3) !== value3 ? 'original' : 'broken');
}
const state2 = reactive(new Set());
function fn7() {
  state2.clear();
  try {
    for (const item of fn_Wa(localStorage.getItem(fn_timelineCollapsed(props.sessionId)))) {
      state2.add(item);
    }
  } catch {}
}
function fn8(arg) {
  if (state2.has(arg)) {
    state2.delete(arg);
  } else {
    state2.add(arg);
  }
  try {
    if (state2.size > 0) {
      localStorage.setItem(fn_timelineCollapsed(props.sessionId), fn_Ha(state2));
    } else {
      localStorage.removeItem(fn_timelineCollapsed(props.sessionId));
    }
  } catch {}
}
fn7();
watch(() => props.sessionId, () => {
  fn7();
  clearSelection();
});
const state3 = ref(const_En);
const computedValue2 = computed(() => new Set(state3.value.ids));
const computedValue3 = computed(() => new Map(props.messages.map(message => [message.id, message])));
const computedValue4 = computed(() => state3.value.ids.map(id => computedValue3.value.get(id)).filter(item => !!item));
const computedValue5 = computed(() => computedValue4.value.length > 0 && computedValue4.value.every(item => item.favorite === true));
const computedValue6 = computed(() => computedValue4.value.some(item => item.kind === 'image'));
const disabled = ref(false);
function fn9(arg, arg2) {
  state3.value = fn_Sn(state3.value, arg, {
    shift: arg2.shiftKey
  }, fn_Va(computedValue.value, state2));
}
function clearSelection() {
  state3.value = const_En;
}
watch(computedValue, arg => {
  const set2 = new Set(arg.flatMap(item => item.groups.flatMap(group => group.selectableIds)));
  state3.value = fn_zn(state3.value, set2);
});
async function handleClick() {
  if (!(!value || disabled.value)) {
    disabled.value = true;
    try {
      if (await value.exportMany(computedValue4.value)) {
        clearSelection();
      }
    } finally {
      disabled.value = false;
    }
  }
}
function handleClick2() {
  value?.setFavorite(computedValue4.value, !computedValue5.value);
}
function handleClick3() {
  value?.toVideo(computedValue4.value);
}
function fn10(arg) {
  arg.key !== 'Escape' || state3.value.ids.length === 0 || arg.defaultPrevented || arg.target?.closest('input, textarea, [contenteditable="true"]') || document.querySelector('[data-testid="quick-media-viewer"], [data-testid="quick-gallery-panel"], [data-testid="context-menu"], .sh-overlay, .overlay') || clearSelection();
}
onMounted(() => {
  value2 = setInterval2(fn, 60000);
  document.addEventListener('visibilitychange', fn);
  document.addEventListener('keydown', fn10);
});
onBeforeUnmount(() => {
  if (value2) {
    clearInterval(value2);
  }
  document.removeEventListener('visibilitychange', fn);
  document.removeEventListener('keydown', fn10);
});
defineExpose({
  clearSelection
});
</script>

<template>
  <div class="wtl" data-testid="workflow-timeline">
    <p v-if="computedValue.length === 0" class="wtl-empty" data-testid="workflow-empty">{{ t('workflow.empty') }}</p>
    <section
      v-for="item in computedValue"
      :key="item.key"
      class="wtl-section"
      :class="{ 'is-collapsed': state2.has(item.key) }"
      :data-bucket="item.key"
      :data-collapsed="state2.has(item.key) ? '1' : '0'"
      data-testid="timeline-section"
    >
      <button
        type="button"
        class="wtl-section-head"
        :aria-expanded="!state2.has(item.key)"
        data-testid="timeline-section-toggle"
        @click="fn8(item.key)"
      >
        <ChevronRightIcon :size="16" :stroke-width="1.75" class="wtl-caret" aria-hidden="true" />
        <span class="wtl-section-title">{{ t(`mediaTimeline.bucket.${item.key}`) }}</span>
        <span class="wtl-section-count" data-testid="timeline-section-count">{{ t('workflow.runCount', { n: item.count }) }}</span>
      </button>
      <div class="wtl-section-body" :inert="state2.has(item.key)">
        <div class="wtl-section-clip">
          <div class="wtl-section-inner">
            <div
              v-for="group in item.groups"
              :key="group.key"
              class="wtl-group"
              :data-group-key="group.key"
              :data-active="group.active ? '1' : '0'"
              data-testid="timeline-group"
            >
              <header class="wtl-group-head">
                <span class="wtl-thumb" aria-hidden="true">
                  <img
                    v-if="fn5(group)"
                    :src="fn5(group)"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    draggable="false"
                    @error="fn6(group)"
                  >
                  <PackageIcon v-else-if="group.workflow === 'ecom'" :size="16" :stroke-width="1.75" />
                  <ShirtIcon v-else :size="16" :stroke-width="1.75" />
                </span>
                <span class="wtl-group-title" data-testid="timeline-group-title">{{ fn3(group) }}</span>
                <span class="wtl-group-meta">
                  <span class="wtl-group-time">{{ fn_Ga(group.createdAt, group.bucket) }}</span>
                  <span v-if="group.model" class="wtl-group-model">{{ fn_VS(group.model, 24) }}</span>
                  <span class="wtl-group-count" data-testid="timeline-group-count">{{ group.active ? t('workflow.runProgress', { n: group.settled, m: group.total }) : t('workflow.runCount', { n: group.total }) }}</span>
                </span>
                <span class="wtl-group-actions">
                  <button
                    v-if="rerunAll &amp;&amp; group.by === 'run'"
                    type="button"
                    class="sh-btn sh-btn-ghost sh-btn-sm"
                    :disabled="group.active || busy"
                    data-testid="workflow-rerun-all"
                    @click="emit('rerun-all', group)"
                  >{{ t('workflow.rerunAll') }}</button>
                  <button
                    v-if="group.selectableIds.length > 0"
                    type="button"
                    class="sh-btn sh-btn-ghost sh-btn-sm wtl-select-all"
                    :aria-pressed="fn_An(state3, group.selectableIds)"
                    data-testid="timeline-select-group"
                    @click="state3 = fn_Ln(state3, group.selectableIds)"
                  >{{ fn_An(state3, group.selectableIds) ? t('mediaTimeline.deselectGroup') : t('mediaTimeline.selectGroup') }}</button>
                </span>
              </header>
              <div class="wtl-row">
                <figure
                  v-for="tile in group.tiles"
                  :key="tile.msg.id"
                  class="wtl-tile"
                  :style="{ '--wtl-ratio': String(parseAspectRatio(tile.msg.params?.ratio)) }"
                  :data-slot-key="tile.msg.params?.slot_key"
                  data-testid="workflow-tile"
                >
                  <QuickMediaCard
                    :msg="tile.msg"
                    :prompt="fn2(tile.msg)"
                    :selectable="tile.selectable"
                    :selected="computedValue2.has(tile.msg.id)"
                    :selection-active="state3.ids.length > 0"
                    @open="value?.open(tile.msg)"
                    @retry="value?.regenerate(tile.msg)"
                    @select="fn9(tile.msg.id, $event)"
                    @menu="value?.openMenu($event, tile.msg, state3.ids)"
                  />
                  <figcaption v-if="group.hasCaptions" class="wtl-caption" :title="tile.caption">{{ tile.caption }}</figcaption>
                </figure>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <div class="wtl-bar-anchor">
      <Transition name="wtl-bar">
        <div
          v-if="state3.ids.length > 0"
          class="wtl-bar sh-float"
          role="toolbar"
          :aria-label="t('mediaTimeline.selectedCount', { n: state3.ids.length })"
          data-testid="timeline-action-bar"
        >
          <span class="wtl-bar-count" data-testid="timeline-selected-count">{{ t('mediaTimeline.selectedCount', { n: state3.ids.length }) }}</span>
          <span class="wtl-bar-sep" aria-hidden="true" />
          <button
            type="button"
            class="sh-btn sh-btn-ghost sh-btn-sm"
            :disabled="disabled"
            data-testid="timeline-bar-export"
            @click="handleClick"
          >
            <FolderOutputIcon :size="16" :stroke-width="1.75" />
            <span>{{ t('mediaTimeline.action.export') }}</span>
          </button>
          <button
            type="button"
            class="sh-btn sh-btn-ghost sh-btn-sm"
            data-testid="timeline-bar-favorite"
            @click="handleClick2"
          >
            <StarIcon :size="16" :stroke-width="1.75" :fill="computedValue5 ? 'currentColor' : 'none'" />
            <span>{{ computedValue5 ? t('quick.media.unfavorite') : t('quick.media.favorite') }}</span>
          </button>
          <button
            v-if="computedValue6"
            type="button"
            class="sh-btn sh-btn-ghost sh-btn-sm"
            data-testid="timeline-bar-video"
            @click="handleClick3"
          >
            <ClapperboardIcon :size="16" :stroke-width="1.75" />
            <span>{{ t('mediaTimeline.action.toVideoMany') }}</span>
          </button>
          <span class="wtl-bar-sep" aria-hidden="true" />
          <button
            type="button"
            class="sh-btn sh-btn-ghost sh-btn-sm"
            data-testid="timeline-bar-clear"
            @click="clearSelection"
          >{{ t('common.cancel') }}</button>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.wtl {
  --wtl-tile-h: 208px;
  container-name: wtl;
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0 auto;
  max-width: 1280px;
  min-height: 100%;
  position: relative;
  width: 100%;
}

.wtl-empty {
  color: var(--text-3);
  font-size: var(--sh-font-body);
  margin: 0;
  padding: 96px 0;
  text-align: center;
}

.wtl-section {
  display: flex;
  flex-direction: column;
}

.wtl-section-head {
  align-items: center;
  align-self: flex-start;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm);
  color: var(--text-0);
  cursor: pointer;
  display: inline-flex;
  font: 600 var(--sh-font-body)/1 var(--font-body);
  gap: 6px;
  height: var(--sh-row-h);
  margin-left: -8px;
  padding: 0 10px 0 6px;
  transition: background var(--sh-dur-hover) var(--sh-ease);
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.wtl-section-head:hover {
  background: var(--bg-hover);
}

.wtl-section-head:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.wtl-caret {
  color: var(--text-3);
  flex-shrink: 0;
  transform: rotate(90deg);
  transition: transform var(--sh-dur-panel) var(--sh-ease);
}

.wtl-section.is-collapsed .wtl-caret {
  transform: none;
}

.wtl-section-count {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
  font-variant-numeric: tabular-nums;
  font-weight: 400;
}

.wtl-section-body {
  display: grid;
  grid-template-rows: 1fr;
  transition: grid-template-rows var(--sh-dur-panel) var(--sh-ease),opacity var(--sh-dur-panel) var(--sh-ease);
}

.wtl-section.is-collapsed .wtl-section-body {
  grid-template-rows: 0fr;
  opacity: 0;
}

.wtl-section-clip {
  margin: 0 -4px;
  min-height: 0;
  overflow: hidden;
  padding: 0 4px;
}

.wtl-section-inner {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 8px 0 20px;
}

.wtl-group {
  flex-direction: column;
}

.wtl-group,
.wtl-group-head {
  display: flex;
  gap: 10px;
  min-width: 0;
}

.wtl-group-head {
  align-items: center;
  min-height: 28px;
}

.wtl-thumb {
  align-items: center;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text-3);
  display: inline-flex;
  flex-shrink: 0;
  height: 28px;
  justify-content: center;
  overflow: hidden;
  width: 28px;
}

.wtl-thumb img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.wtl-group-title {
  color: var(--text-0);
  font: 500 var(--sh-font-sub)/1.4 var(--font-body);
  overflow: hidden;
  text-overflow: ellipsis;
}

.wtl-group-meta,
.wtl-group-title {
  flex: 0 1 auto;
  min-width: 0;
  white-space: nowrap;
}

.wtl-group-meta {
  align-items: baseline;
  color: var(--text-3);
  display: inline-flex;
  font-size: var(--sh-font-xs);
  font-variant-numeric: tabular-nums;
  gap: 10px;
}

.wtl-group-model {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.wtl-group-actions {
  align-items: center;
  display: inline-flex;
  flex-shrink: 0;
  gap: 4px;
  margin-left: auto;
}

.wtl-select-all {
  min-width: 72px;
}

.wtl-row {
  align-items: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.wtl-tile {
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  max-width: 100%;
  min-width: 0;
  width: calc(var(--wtl-tile-h)*var(--wtl-ratio, 1));
}

.wtl-caption {
  color: var(--text-2);
  font-size: var(--sh-font-xs);
  height: 17px;
  line-height: 17px;
  overflow: hidden;
  padding: 0 2px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wtl-bar-anchor {
  align-items: flex-end;
  bottom: 24px;
  display: flex;
  flex-shrink: 0;
  height: 44px;
  justify-content: center;
  margin-top: auto;
  pointer-events: none;
  position: sticky;
  z-index: 4;
}

.wtl-bar {
  align-items: center;
  border-radius: var(--sh-radius-md);
  display: inline-flex;
  gap: 2px;
  max-width: 100%;
  padding: 6px 8px 6px 14px;
  pointer-events: auto;
  white-space: nowrap;
}

.wtl-bar-count {
  color: var(--text-0);
  font: 500 var(--sh-font-sub)/1 var(--font-body);
  font-variant-numeric: tabular-nums;
}

.wtl-bar-sep {
  background: var(--border);
  flex-shrink: 0;
  height: 16px;
  margin: 0 8px;
  width: 1px;
}

.wtl-bar-enter-active,
.wtl-bar-leave-active {
  transition: opacity var(--sh-dur-panel) var(--sh-ease),transform var(--sh-dur-panel) var(--sh-ease);
}

.wtl-bar-enter-from,
.wtl-bar-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@container wtl (max-width: 560px) {
  .wtl-section-inner {
    --wtl-tile-h: 148px;
  }
  .wtl-row {
    gap: 8px;
  }
  .wtl-group-model {
    display: none;
  }
  .wtl-bar {
    padding-left: 12px;
  }
  .wtl-bar .sh-btn span {
    display: none;
  }
  .wtl-bar-sep {
    margin: 0 4px;
  }
}

:global(html.lite .wtl-bar-enter-active),
:global(html.lite .wtl-bar-leave-active),
:global(html.lite .wtl-caret),
:global(html.lite .wtl-section-body),
:global(html.lite .wtl-section-head) {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .wtl-bar-enter-active,
  .wtl-bar-leave-active,
  .wtl-caret,
  .wtl-section-body {
    transition: none;
  }
}
</style>
