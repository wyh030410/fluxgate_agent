<script lang="ts">
import { ArrowLeftIcon, CircleStopIcon, EllipsisIcon, PanelRightCloseIcon } from "lucide-vue-next";
import { computed, inject, nextTick, onBeforeUnmount, onMounted, provide, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbBlocked from "@/shared/WbBlocked.vue";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbMenuSeparator from "@/shared/WbMenuSeparator.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbMenu from "@/shared/WbMenu.vue";
import { const_Qr, fn_qr } from "@/ssh/lib/orchestratorApi.js";
import ProjectSettingsDialog from "@/ssh/ProjectSettingsDialog.vue";
import ProjectPauseBanner from "@/workbench/ProjectPauseBanner.vue";
import ProjectMenu from "@/workbench/ProjectMenu.vue";
import ProjectLibrary from "@/workbench/ProjectLibrary.vue";
import { fn_ql } from "@/workbench/lib/turnState.js";
import SideStatusDot from "@/workbench/SideStatusDot.vue";
import SideSessionList from "@/workbench/SideSessionList.vue";
import SideSessionView from "@/workbench/SideSessionView.vue";
import { fn_turnInterrupt } from "@/workbench/lib/turnControls.js";

function fn_Ni3(filter = 'active') {
  return {
    active: null,
    known: [],
    unseen: [],
    recent: [],
    filter,
    scrollTop: 0,
    loaded: false
  };
}
function fn_zE(arg, arg2) {
  const set21 = new Set(arg2),
    active = arg.active && set21.has(arg.active) ? arg.active : null,
    value = arg2.filter(item => !arg.known.includes(item));
  let newSides = [],
    unseen = arg.unseen.filter(item => set21.has(item) && item !== active),
    recent = arg.recent.filter(item => set21.has(item));
  if (arg.loaded && value.length && (newSides = value, recent = [...value, ...recent.filter(item => !value.includes(item))], active !== null)) for (const item of value) {
    if (item !== active && !unseen.includes(item)) {
      unseen = [...unseen, item];
    }
  }
  const known = [...arg.known.filter(item => set21.has(item)), ...value];
  return {
    state: !arg.loaded || value.length > 0 || active !== arg.active || known.length !== arg.known.length || unseen.length !== arg.unseen.length || recent.length !== arg.recent.length ? {
      ...arg,
      active,
      known,
      unseen,
      recent,
      loaded: true
    } : arg,
    newSides
  };
}
function fn_NE2(arg, active, arg2) {
  const scrollTop = arg2 !== undefined ? arg2 : arg.scrollTop,
    unseen = arg.unseen.filter(item => item !== active);
  return arg.active === active && arg.scrollTop === scrollTop && unseen.length === arg.unseen.length ? arg : {
    ...arg,
    active,
    unseen,
    scrollTop
  };
}
function fn_To(arg) {
  return arg.active === null && arg.unseen.length === 0 ? arg : {
    ...arg,
    active: null,
    unseen: []
  };
}
function fn_OE2(arg, filter) {
  return arg.filter === filter ? arg : {
    ...arg,
    filter,
    scrollTop: 0
  };
}
function fn_BE(arg, scrollTop) {
  return arg.scrollTop === scrollTop ? arg : {
    ...arg,
    scrollTop
  };
}
</script>

<script setup lang="ts">
const props = defineProps({
  leadSessionId: {},
  models: {},
  channels: {
    default: () => []
  },
  fallbackEfforts: {
    default: () => []
  },
  availableModes: {
    default: undefined
  },
  allowBypass: {
    type: Boolean,
    default: false
  },
  refreshCatalog: {
    type: [Function, null],
    default: null
  },
  pluginMenuItems: {
    default: () => []
  },
  collapsible: {
    type: Boolean,
    default: true
  },
  collapsed: {
    type: Boolean,
    default: false
  },
  pauseBanner: {
    type: Boolean,
    default: true
  }
});
const emit = defineEmits(['openSession', 'openSplit', 'openWindow', 'archive', 'newSide', 'collapse', 'openLink', 'openSettings', 'schedule', 'projectChanged', 'openOutput', 'pauseBanner']);
// The session shows the banner itself unless this one stands over it.
watch(() => props.pauseBanner, shown => emit('pauseBanner', shown), { immediate: true });
const {
  t
} = useI18n();
const value = inject(const_Qr, null) ?? fn_qr();
provide(const_Qr, value);
const value2 = fn_turnInterrupt(() => props.leadSessionId, value);
const state2 = ref(fn_Ni3());
const root = ref(null);
const open = ref(false);
const state3 = ref(null);
const state4 = ref(false);
const state5 = ref(false);
const state6 = ref('');
const projectId = computed(() => value2.info.value?.session.projectId ?? '');
const parentIsLead = computed(() => value2.info.value?.session.role === 'lead');
let value3 = null;
async function handleResume() {
  try {
    await value.lead.projectCommand(projectId.value, value2.info.value?.projectPaused ? 'project.resume' : 'project.pause');
    await value2.refresh();
  } catch (error) {
    state6.value = String(error);
  }
}
const highlightedIds = ref([]);
const isReturning = ref(false);
const map2 = new Map();
const sides = computed(() => value2.sides.value);
const computedValue = computed(() => new Map(sides.value.map(side => [side.id, side])));
const computedValue2 = computed(() => state2.value.active ? computedValue.value.get(state2.value.active) ?? null : null);
const computedValue3 = computed(() => state2.value.unseen.length);
const computedValue4 = computed(() => sides.value.filter(side => side.status.status === 'running' || side.status.status === 'needs_you').length);
const computedValue5 = computed(() => value2.info.value?.reports.paused ?? null);
const leadTitle = computed(() => value2.leadTitle.value);
function fn(arg) {
  if (!arg.length) return;
  const set21 = new Set(highlightedIds.value);
  for (const item of arg) {
    set21.add(item);
    const value4 = map2.get(item);
    if (value4) {
      clearTimeout(value4);
    }
    const value5 = setTimeout(() => {
      map2.delete(item);
      highlightedIds.value = highlightedIds.value.filter(highlightedId => highlightedId !== item);
    }, 2200);
    map2.set(item, value5);
  }
  highlightedIds.value = [...set21];
}
function fn2() {
  for (const item of map2.values()) {
    clearTimeout(item);
  }
  map2.clear();
  highlightedIds.value = [];
}
watch(() => fn_ql(sides.value, 'all'), arg => {
  if (!value2.info.value) return;
  const value4 = [...arg.open, ...arg.resolved].map(item => item.id),
    value5 = props.collapsed ? fn_To(state2.value) : state2.value,
    {
      state: state7,
      newSides
    } = fn_zE(value5, value4);
  if (state2.value = state7, value3) {
    const value6 = value3;
    value3 = null;
    if (computedValue.value.has(value6)) {
      handleOpen(value6);
    }
  }
  if (newSides.length) {
    fn(newSides);
    emit('newSide', newSides);
  }
}, {
  deep: false
});
watch(() => props.leadSessionId, () => {
  fn2();
  value3 = null;
  state4.value = state5.value = false;
  isReturning.value = false;
  state2.value = fn_Ni3(state2.value.filter);
  open.value = false;
  state3.value = null;
});
function fn3() {
  if (state2.value.active !== null) return state2.value.scrollTop;
  const value4 = root.value?.querySelector('[data-side-rows]');
  return value4 ? value4.scrollTop : state2.value.scrollTop;
}
function handleOpen(arg) {
  state5.value = false;
  const value4 = fn3();
  isReturning.value = false;
  state2.value = fn_NE2(state2.value, arg, value4);
  open.value = false;
  state3.value = null;
}
function fn4() {
  if (!state2.value.active) return;
  const list = [...state2.value.unseen],
    scrollTop = state2.value.scrollTop;
  isReturning.value = true;
  state2.value = fn_To(state2.value);
  open.value = false;
  state3.value = null;
  if (list.length) {
    fn(list);
  }
  nextTick(() => {
    const value4 = root.value?.querySelector('[data-side-rows]');
    if (value4) {
      value4.scrollTop = scrollTop;
    }
  });
}
function fn5() {
  state2.value = fn_To(state2.value);
  open.value = false;
  state3.value = null;
  emit('collapse');
}
function handleUpdateFilter(arg) {
  state2.value = fn_OE2(state2.value, arg);
}
function handleUpdateScrollTop(arg) {
  state2.value = fn_BE(state2.value, arg);
}
function fn6(arg) {
  const status = arg.status;
  return status.status === 'needs_you' && status.waitingFor ? t(`workbenchLead.waiting.${status.waitingFor}`) : t(`workbenchLead.status.${status.status}`);
}
function handleMenu(arg) {
  const value4 = typeof window < 'u' ? window.innerWidth : 1440,
    value5 = typeof window < 'u' ? window.innerHeight : 900;
  state3.value = {
    id: arg.id,
    x: Math.max(8, Math.min(arg.x, value4 - 200)),
    y: Math.max(8, Math.min(arg.y, value5 - 230))
  };
}
const computedValue6 = computed(() => state3.value ? computedValue.value.get(state3.value.id) ?? null : null);
function fn7(arg, arg2) {
  open.value = false;
  state3.value = null;
  if (arg) {
    if (arg2 === 'split') {
      emit('openSplit', arg);
    } else {
      if (arg2 === 'window') {
        emit('openWindow', arg);
      } else {
        if (arg2 === 'stop') {
          value2.stop(arg);
        } else {
          if (arg2 === 'resolve') {
            value2.markResolved(arg);
          } else {
            if (arg2 === 'reopen') {
              value2.reopen(arg);
            } else {
              if (arg2 === 'archive') {
                emit('archive', arg);
              }
            }
          }
        }
      }
    }
  }
}
function handleKeydown(arg) {
  if (arg.key === 'Escape' && !arg.isComposing && arg.keyCode !== 229) {
    arg.preventDefault();
    arg.stopPropagation();
    open.value = false;
    state3.value = null;
  }
}
function fn8() {
  return open.value || state3.value || typeof document < 'u' && document.querySelector('[data-side-menu][data-state="open"], [data-wb-overlay="true"][role="menu"][data-state="open"], [data-wb-overlay="true"][role="dialog"]') ? true : !!root.value?.querySelector('[role="menu"], [role="listbox"], [role="dialog"]');
}
function fn9(arg) {
  const value4 = value.draftOf(arg);
  if (value4.text.trim().length > 0 || value4.attachments.length > 0) return true;
  const value5 = root.value?.querySelector('[data-testid="workbench-composer-input"]');
  return !!(value5?.value && value5.value.trim().length > 0);
}
function handleKeydown2(arg) {
  const value4 = arg;
  if (value4.__wbLeadKeyHandled) return;
  const target = arg.target;
  if (target && root.value && !root.value.contains(target) && target.closest?.('.wb-main')) return;
  value4.__wbLeadKeyHandled = true;
  const active = state2.value.active;
  if (!(!active || arg.defaultPrevented)) {
    if (arg.altKey && !arg.ctrlKey && !arg.metaKey && !arg.shiftKey && arg.key === 'ArrowLeft') {
      if (open.value || state3.value) {
        arg.preventDefault();
        open.value = false;
        state3.value = null;
        return;
      }
      if (fn8()) return;
      arg.preventDefault();
      fn4();
      return;
    }
    if (arg.key === 'Escape' && !arg.altKey && !arg.ctrlKey && !arg.metaKey && !arg.shiftKey) {
      if (open.value || state3.value) {
        arg.preventDefault();
        arg.stopPropagation();
        open.value = false;
        state3.value = null;
        return;
      }
      if (fn8() || fn9(active)) return;
      arg.preventDefault();
      fn4();
    }
  }
}
onMounted(() => {
  if (typeof window < 'u') {
    window.addEventListener('keydown', handleKeydown2);
  }
});
onBeforeUnmount(() => {
  fn2();
  if (typeof window < 'u') {
    window.removeEventListener('keydown', handleKeydown2);
  }
});
defineExpose({
  openSide: arg => computedValue.value.has(arg) ? (value3 = null, handleOpen(arg), true) : value2.info.value ? false : (value3 = arg, true),
  activeSideId: () => state2.value.active,
  openSettings: () => {
    if (parentIsLead.value) {
      state4.value = true;
    }
  },
  openLibrary: () => {
    if (parentIsLead.value) {
      state5.value = true;
    }
  },
  backToList: () => {
    state5.value = false;
    fn4();
  },
  isSide: arg => computedValue.value.has(arg),
  refresh: () => value2.refresh()
});
</script>

<template>
  <section
    ref_key="root"
    ref="root"
    class="wb-lead-rail"
    :aria-label="t('workbenchLead.rail.label')"
    :data-rail-page="state5 &amp;&amp; parentIsLead ? 'library' : computedValue2 ? 'session' : 'list'"
    data-lead-rail=""
    @keydown="handleKeydown2"
  >
    <ProjectPauseBanner
      v-if="pauseBanner &amp;&amp; parentIsLead"
      :paused="!!value2.info.value?.projectPaused"
      @resume="handleResume"
    />
    <WbAlert v-if="state6 || value2.error.value" variant="danger" class="wb-lead-alert">
      <template #action>
        <WbButton
          v-if="!state6 &amp;&amp; value2.error.value &amp;&amp; !value2.info.value"
          variant="outline"
          size="xs"
          @click="value2.refresh()"
        >{{ t('workbenchLead.rail.retry') }}</WbButton>
      </template>
      <span>{{ state6 || (value2.info.value ? value2.error.value : t('workbenchLead.rail.loadFailed')) }}</span>
    </WbAlert>
    <ProjectSettingsDialog
      v-if="state4 &amp;&amp; projectId &amp;&amp; parentIsLead"
      :key="projectId"
      :project-id="projectId"
      :models="models"
      :runner-efforts="fallbackEfforts"
      @close="state4 = false"
      @changed="emit('projectChanged', $event), value2.refresh();"
    />
    <ProjectLibrary
      v-if="state5 &amp;&amp; projectId &amp;&amp; parentIsLead"
      :project-id="projectId"
      @back="state5 = false"
      @open-output="emit('openOutput', $event)"
    />
    <div
      v-else-if="!computedValue2"
      class="wb-lead-page wb-lead-page-list"
      :class="{ 'is-returning': isReturning }"
      data-rail-list-page=""
    >
      <header class="wb-lead-head">
        <h2 class="wb-lead-title">{{ t('workbenchLead.rail.title') }}<span class="wb-lead-count" data-side-count="">{{ sides.length }}</span></h2>
        <div class="wb-lead-actions">
          <WbBlocked :reason="computedValue4 ? '' : t('workbenchLead.rail.nothingRuns')">
            <WbButton
              variant="ghost"
              size="xs"
              class="wb-lead-text"
              :disabled="!computedValue4 || value2.busy.value.has('stopAll')"
              data-stop-all=""
              @click="value2.stopAll()"
            ><CircleStopIcon :size="14" :stroke-width="1.75" aria-hidden="true" />{{ t('workbenchLead.rail.stopAll') }}</WbButton>
          </WbBlocked>
          <ProjectMenu
            v-if="projectId &amp;&amp; parentIsLead"
            :project-id="projectId"
            placement="header"
            :models="models"
            :runner-efforts="fallbackEfforts"
            @library="state5 = true"
            @schedule="emit('schedule', $event)"
            @changed="emit('projectChanged', $event), value2.refresh();"
          />
          <WbTooltip v-if="collapsible" :text="t('workbenchLead.rail.collapse')">
            <WbButton
              variant="ghost"
              size="icon-sm"
              class="wb-lead-icon"
              :aria-label="t('workbenchLead.rail.collapse')"
              data-rail-collapse=""
              @click="fn5()"
            >
              <PanelRightCloseIcon :size="16" :stroke-width="1.75" />
            </WbButton>
          </WbTooltip>
        </div>
      </header>
      <WbAlert
        v-if="computedValue5"
        variant="warning"
        role="status"
        class="wb-lead-paused"
        data-reports-paused=""
      >
        <template #action>
          <WbButton
            variant="outline"
            size="xs"
            :disabled="value2.busy.value.has(`release:${computedValue5?.messageId}`)"
            @click="$event => computedValue5 &amp;&amp; value2.releaseReport(computedValue5.messageId)"
          >{{ t('workbenchLead.rail.deliverLatest') }}</WbButton>
        </template>
        <span>{{ t('workbenchLead.rail.paused') }}</span>
      </WbAlert>
      <p v-if="value2.info.value &amp;&amp; !sides.length" class="wb-lead-empty" data-rail-empty="">{{ t(parentIsLead ? 'workbenchLead.rail.empty' : 'workbenchLead.rail.emptyNormal') }}</p>
      <SideSessionList
        v-else-if="sides.length"
        class="wb-lead-list"
        :sides="sides"
        :now="value2.now.value"
        :filter="state2.filter"
        :active-id="state2.active"
        :recent-ids="state2.recent"
        :highlighted-ids="highlightedIds"
        :scroll-top="state2.scrollTop"
        @update:filter="handleUpdateFilter"
        @update:scrollTop="handleUpdateScrollTop"
        @toggle="$event.resolved ? value2.reopen($event.id) : value2.markResolved($event.id)"
        @open="handleOpen"
        @menu="handleMenu"
      />
      <WbMenu
        v-if="computedValue6"
        :open="!!(state3 &amp;&amp; computedValue6)"
        side="bottom"
        align="start"
        data-side-menu=""
        @update:open="$event || (state3 = null);"
        @keydown="handleKeydown"
      >
        <WbMenuItem data-menu="split" @select="fn7(computedValue6?.id, 'split')">{{ t('workbenchLead.menu.openSplit') }}</WbMenuItem>
        <WbMenuItem data-menu="window" @select="fn7(computedValue6?.id, 'window')">{{ t('workbenchLead.menu.openWindow') }}</WbMenuItem>
        <WbMenuItem
          data-menu="stop"
          :disabled="!['running', 'needs_you'].includes(computedValue6?.status.status ?? '')"
          @select="fn7(computedValue6?.id, 'stop')"
        >{{ t('workbenchLead.menu.stop') }}</WbMenuItem>
        <WbMenuItem
          v-if="computedValue6?.status.status === 'resolved'"
          data-menu="reopen"
          @select="fn7(computedValue6?.id, 'reopen')"
        >{{ t('workbenchLead.menu.reopen') }}</WbMenuItem>
        <WbMenuItem
          v-else
          data-menu="resolve"
          :disabled="['running', 'needs_you'].includes(computedValue6?.status.status ?? '')"
          @select="fn7(computedValue6?.id, 'resolve')"
        >{{ t('workbenchLead.menu.markResolved') }}</WbMenuItem>
        <WbMenuSeparator />
        <WbMenuItem data-menu="archive" @select="fn7(computedValue6?.id, 'archive')">{{ t('workbenchLead.menu.archive') }}</WbMenuItem>
        <template #trigger>
          <button
            type="button"
            tabindex="-1"
            aria-hidden="true"
            class="wb-lead-menu-anchor"
            :style="state3 ? { left: `${state3.x}px`, top: `${state3.y}px` } : { display: 'none' }"
          />
        </template>
      </WbMenu>
    </div>
    <div v-else class="wb-lead-page wb-lead-page-session" data-rail-session-page="">
      <header class="wb-lead-head wb-lead-head-session">
        <WbTooltip
          :text="computedValue3 ? t('workbenchLead.rail.backWithNew', { n: computedValue3 }) : t('workbenchLead.rail.back')"
        >
          <WbButton
            variant="ghost"
            size="sm"
            class="wb-lead-back"
            :aria-label="computedValue3 ? t('workbenchLead.rail.backWithNew', { n: computedValue3 }) : t('workbenchLead.rail.back')"
            data-rail-back=""
            @click="fn4()"
          >
            <ArrowLeftIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
            <span>{{ t('workbenchLead.rail.title') }}</span>
            <span
              v-if="computedValue3"
              class="wb-lead-new-badge"
              :aria-label="t('workbenchLead.rail.newSides', { n: computedValue3 })"
              data-new-side-badge=""
              data-new-side-count=""
            ><span class="wb-lead-new-dot" aria-hidden="true" />{{ computedValue3 }}</span>
          </WbButton>
        </WbTooltip>
        <WbTooltip
          :text="`${computedValue2?.title || t('workbenchLead.view.untitled')} \xB7 ${computedValue2 ? fn6(computedValue2) : ''}`"
        >
          <div class="wb-lead-session-heading">
            <SideStatusDot
              :status="computedValue2?.status.status ?? 'idle'"
              :last-stop-reason="computedValue2?.status.lastStopReason ?? null"
              :label="computedValue2 ? fn6(computedValue2) : ''"
            />
            <h2 class="wb-lead-session-title" data-side-active-title="">{{ computedValue2?.title || t('workbenchLead.view.untitled') }}</h2>
          </div>
        </WbTooltip>
        <WbMenu v-model:open="open" side="bottom" align="end" data-side-menu="" @keydown="handleKeydown">
          <WbMenuItem data-menu="split" @select="fn7(computedValue2?.id, 'split')">{{ t('workbenchLead.menu.openSplit') }}</WbMenuItem>
          <WbMenuItem data-menu="window" @select="fn7(computedValue2?.id, 'window')">{{ t('workbenchLead.menu.openWindow') }}</WbMenuItem>
          <WbMenuItem
            data-menu="stop"
            :disabled="!['running', 'needs_you'].includes(computedValue2?.status.status ?? '')"
            @select="fn7(computedValue2?.id, 'stop')"
          >{{ t('workbenchLead.menu.stop') }}</WbMenuItem>
          <WbMenuItem
            v-if="computedValue2?.status.status === 'resolved'"
            data-menu="reopen"
            @select="fn7(computedValue2?.id, 'reopen')"
          >{{ t('workbenchLead.menu.reopen') }}</WbMenuItem>
          <WbMenuItem
            v-else
            data-menu="resolve"
            :disabled="['running', 'needs_you'].includes(computedValue2?.status.status ?? '')"
            @select="fn7(computedValue2?.id, 'resolve')"
          >{{ t('workbenchLead.menu.markResolved') }}</WbMenuItem>
          <WbMenuSeparator />
          <WbMenuItem data-menu="archive" @select="fn7(computedValue2?.id, 'archive')">{{ t('workbenchLead.menu.archive') }}</WbMenuItem>
          <template #trigger>
            <WbButton
              variant="ghost"
              size="icon-sm"
              class="wb-lead-icon wb-lead-more"
              :aria-label="t('workbenchLead.rail.more')"
              aria-haspopup="menu"
              :aria-expanded="open ? 'true' : 'false'"
              data-side-more=""
              data-tab-more=""
            >
              <EllipsisIcon :size="16" :stroke-width="1.75" />
            </WbButton>
          </template>
        </WbMenu>
      </header>
      <WbAlert
        v-if="computedValue5"
        variant="warning"
        role="status"
        class="wb-lead-paused"
        data-reports-paused=""
      >
        <template #action>
          <WbButton
            variant="outline"
            size="xs"
            :disabled="value2.busy.value.has(`release:${computedValue5?.messageId}`)"
            @click="$event => computedValue5 &amp;&amp; value2.releaseReport(computedValue5.messageId)"
          >{{ t('workbenchLead.rail.deliverLatest') }}</WbButton>
        </template>
        <span>{{ t('workbenchLead.rail.paused') }}</span>
      </WbAlert>
      <div class="wb-lead-body">
        <SideSessionView
          :key="computedValue2.id"
          :session-id="computedValue2.id"
          :models="models"
          :channels="channels"
          :fallback-efforts="fallbackEfforts"
          :available-modes="availableModes"
          :allow-bypass="allowBypass"
          :refresh-catalog="refreshCatalog"
          :plugin-menu-items="pluginMenuItems"
          :resolved="computedValue2.resolved"
          :project-paused="!!value2.info.value?.projectPaused"
          :lead-id="leadSessionId"
          :lead-title="leadTitle"
          :parent-is-lead="parentIsLead"
          :reopening="value2.busy.value.has(`reopen:${computedValue2.id}`)"
          @open-session="emit('openSession', $event)"
          @reopen="value2.reopen($event)"
          @open-link="emit('openLink', $event)"
          @open-settings="emit('openSettings', $event)"
        />
      </div>
    </div>
  </section>
</template>

<style scoped>
.wb-lead-rail {
  background: var(--wb-bg-canvas);
  color: var(--wb-fg-1);
  height: 100%;
  overflow: hidden;
  position: relative;
}

.wb-lead-page,
.wb-lead-rail {
  display: flex;
  flex-direction: column;
  min-height: 0;
  min-width: 0;
}

.wb-lead-page {
  flex: 1;
}

.wb-lead-page-session {
  animation: wb-lead-page-in-right var(--wb-dur-normal,.2s) var(--wb-ease-out);
}

.wb-lead-page-list.is-returning {
  animation: wb-lead-page-in-left var(--wb-dur-normal,.2s) var(--wb-ease-out);
}

.wb-lead-head {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  justify-content: space-between;
  min-height: 40px;
  padding: 4px 8px 4px 14px;
}

.wb-lead-head-session {
  border-bottom: 1px solid var(--wb-border);
  gap: 6px;
  justify-content: flex-start;
  padding: 4px 8px 4px 6px;
}

.wb-lead-title {
  align-items: center;
  color: var(--wb-fg-0);
  display: flex;
  font-size: var(--wb-text-sm,13px);
  font-weight: 600;
  gap: 8px;
  margin: 0;
}

.wb-lead-count {
  color: var(--wb-fg-3);
  font-variant-numeric: tabular-nums;
  font-weight: 400;
}

.wb-lead-actions {
  align-items: center;
  display: flex;
  gap: 2px;
}

.wb-lead-back {
  flex-shrink: 0;
  gap: 5px;
  padding: 0 8px 0 6px;
}

.wb-lead-new-badge {
  align-items: center;
  background: var(--wb-bg-active);
  border-radius: var(--wb-radius-pill,9999px);
  color: var(--wb-fg-0);
  display: inline-flex;
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  gap: 4px;
  height: 18px;
  padding: 0 6px;
}

.wb-lead-new-dot {
  background: var(--wb-info);
  border-radius: 50%;
  height: 6px;
  width: 6px;
}

.wb-lead-session-heading {
  align-items: center;
  display: flex;
  flex: 1;
  gap: 6px;
  min-width: 0;
  padding: 0 2px;
}

.wb-lead-session-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
  font-weight: 600;
  line-height: 1.45;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-lead-more {
  margin-left: auto;
}

.wb-lead-alert,
.wb-lead-paused {
  margin: 4px 12px 6px;
  padding: 8px 12px;
  width: auto;
}

.wb-lead-page-session .wb-lead-paused {
  margin-top: 6px;
}

.wb-lead-menu-anchor {
  border: 0;
  height: 1px;
  opacity: 0;
  padding: 0;
  pointer-events: none;
  position: fixed;
  width: 1px;
}

.wb-lead-empty {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-sm,13px);
  margin: 0;
  padding: 12px 14px;
}

.wb-lead-body,
.wb-lead-list {
  flex: 1;
  min-height: 0;
}

.wb-lead-body {
  display: flex;
  flex-direction: column;
  position: relative;
}

.wb-lead-body > :deep(.wb-side-view) {
  flex: 1 1 0%;
  min-height: 0;
}

@keyframes wb-lead-page-in-right {
  0% {
    opacity: 0;
    transform: translate(10px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes wb-lead-page-in-left {
  0% {
    opacity: 0;
    transform: translate(-10px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

button:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

html.lite .wb-lead-page {
  animation: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-lead-page {
    animation: none;
  }
}
</style>
