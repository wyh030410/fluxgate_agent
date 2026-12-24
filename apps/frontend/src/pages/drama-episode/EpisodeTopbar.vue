<script setup>
import { ArrowLeftIcon, ChevronDownIcon, ChevronRightIcon, EllipsisIcon, ListTodoIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import AppMenuItem from "@/ui/app-menu/AppMenuItem.vue";
import AppMenu from "@/ui/app-menu/AppMenu.vue";
import SaveIndicator from "@/copilot/SaveIndicator.vue";

const props = defineProps({
  dramaTitle: {
    type: String,
    default: ''
  },
  episodeNumber: {
    type: Number,
    default: 1
  },
  episodes: {
    type: Array,
    default: () => []
  },
  rawSaveStatus: {
    type: String,
    default: 'idle'
  },
  rawSavedAt: {
    type: Date,
    default: null
  },
  scriptSaveStatus: {
    type: String,
    default: 'idle'
  },
  scriptSavedAt: {
    type: Date,
    default: null
  },
  episodeResolution: {
    type: String,
    default: '720p'
  },
  resolutionOptions: {
    type: Array,
    default: () => []
  },
  activeTaskCount: {
    type: Number,
    default: 0
  }
});
const emit = defineEmits(['back', 'switch-episode', 'retry-save', 'update:episodeResolution', 'open-model-settings', 'refresh', 'open-tasks']);
const {
  t
} = useI18n();
const open = ref(false);
const isActive = ref(false);
function fn(arg) {
  return Number(arg?.episode_number ?? arg?.episodeNumber ?? 0);
}
const computedValue = computed(() => [...(props.episodes || [])].filter(item => !item?.deleted_at && !item?.deletedAt && fn(item) > 0).sort((value, value2) => fn(value) - fn(value2)));
const computedValue2 = computed(() => props.rawSaveStatus === 'error' || props.scriptSaveStatus === 'error');
const status = computed(() => {
  const list = [props.rawSaveStatus, props.scriptSaveStatus];
  return list.includes('error') ? 'error' : list.includes('saving') ? 'saving' : list.includes('pending') ? 'pending' : list.includes('saved') ? 'saved' : 'idle';
});
const savedAt = computed(() => {
  const rawSavedAt2 = props.rawSavedAt,
    scriptSavedAt2 = props.scriptSavedAt;
  return rawSavedAt2 && scriptSavedAt2 ? rawSavedAt2 > scriptSavedAt2 ? rawSavedAt2 : scriptSavedAt2 : rawSavedAt2 || scriptSavedAt2 || null;
});
function fn2(arg) {
  open.value = false;
  !(!arg || arg === props.episodeNumber) && emit('switch-episode', arg);
}
function handleClick() {
  isActive.value = false;
  emit('open-model-settings');
}
function handleClick2() {
  isActive.value = false;
  emit('refresh');
}
function fn3(arg) {
  isActive.value = false;
  emit('update:episodeResolution', arg);
}
</script>

<template>
  <header class="studio-topbar app-drag">
    <nav class="studio-topbar-main app-no-drag" :aria-label="t('episode.topbar.back')">
      <button type="button" class="topbar-crumb topbar-back" @click="emit('back')">
        <ArrowLeftIcon :size="15" :stroke-width="1.75" class="topbar-back-icon" />
        <span class="studio-title">{{ dramaTitle }}</span>
      </button>
      <ChevronRightIcon :size="14" :stroke-width="1.75" class="topbar-crumb-sep" aria-hidden="true" />
      <AppMenu v-if="computedValue.length > 1" v-model:open="open" :min-width="180">
        <AppMenuItem
          v-for="item in computedValue"
          :key="item.id || fn(item)"
          :selected="fn(item) === episodeNumber"
          @click="fn2(fn(item))"
        >
          <span class="topbar-ep-option">{{ t('episode.topbar.episodeN', { n: fn(item) }) }} <template v-if="item.title"> · {{ item.title }}</template></span>
        </AppMenuItem>
        <template #trigger>
          <button
            type="button"
            class="topbar-ep-trigger"
            :class="{ open: open }"
            :aria-label="t('workbench.switchEpisode')"
          >
            <span>{{ t('episode.topbar.episodeN', { n: episodeNumber }) }}</span>
            <ChevronDownIcon :size="12" :stroke-width="1.75" class="topbar-ep-arrow" :class="{ open: open }" />
          </button>
        </template>
      </AppMenu>
      <span v-else class="topbar-ep-static">{{ t('episode.topbar.episodeN', { n: episodeNumber }) }}</span>
    </nav>
    <div class="studio-topbar-side app-no-drag">
      <SaveIndicator
        :status="status"
        :saved-at="savedAt"
        :on-retry="computedValue2 ? () => emit('retry-save') : undefined"
      />
      <div class="studio-actions">
        <button
          type="button"
          class="sh-btn sh-btn-ghost sh-btn-sm task-drawer-trigger"
          @click="emit('open-tasks')"
        >
          <ListTodoIcon :size="16" :stroke-width="1.75" />
          <span>{{ t('episode.topbar.tasks') }}</span>
          <span v-if="activeTaskCount" class="task-drawer-badge">{{ activeTaskCount }}</span>
        </button>
        <AppMenu v-model:open="isActive" placement="bottom-end" :min-width="190">
          <AppMenuItem data-testid="episode-topbar-model-settings" @click="handleClick">{{ t('episode.topbar.modelSettings') }}</AppMenuItem>
          <AppMenuItem @click="handleClick2">{{ t('common.refresh') }}</AppMenuItem>
          <template v-if="resolutionOptions.length">
            <div class="sh-sep" />
            <div class="topbar-menu-group">{{ t('episode.topbar.resolution') }}</div>
            <AppMenuItem
              v-for="resolutionOption in resolutionOptions"
              :key="resolutionOption.key"
              :selected="episodeResolution === resolutionOption.key"
              @click="fn3(resolutionOption.key)"
            >{{ resolutionOption.model }}</AppMenuItem>
          </template>
          <template #trigger>
            <button
              type="button"
              class="sh-icon-btn topbar-more-btn"
              :class="{ 'is-active': isActive }"
              :title="t('workbench.moreActions')"
              :aria-label="t('workbench.moreActions')"
            >
              <EllipsisIcon :size="16" :stroke-width="1.75" />
            </button>
          </template>
        </AppMenu>
      </div>
    </div>
  </header>
</template>

<style scoped>
.studio-topbar {
  align-items: center;
  background: var(--sh-bg-page);
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-shrink: 0;
  gap: var(--sp-3,12px);
  height: var(--titlebar-h,48px);
  justify-content: space-between;
  min-height: var(--titlebar-h,48px);
  padding-left: calc(16px + max(0px,var(--titlebar-controls-left, 0px) - var(--sh-sidebar-collapsed-w, 52px)));
  padding-right: calc(12px + var(--titlebar-controls-w, 0px));
  position: relative;
  z-index: 10;
}

.studio-topbar-main {
  align-items: center;
  display: flex;
  flex-shrink: 1;
  gap: 4px;
  min-width: 0;
}

.topbar-crumb {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm,8px);
  color: var(--text-2);
  cursor: pointer;
  display: inline-flex;
  font: 400 var(--sh-font-body,14px)/1 var(--font-body);
  gap: 6px;
  height: var(--sh-btn-h-sm,28px);
  margin-left: -8px;
  min-width: 0;
  padding: 0 8px;
  transition: background var(--sh-dur-hover,.12s) var(--sh-ease),color var(--sh-dur-hover,.12s) var(--sh-ease);
}

.topbar-crumb:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.topbar-crumb:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.topbar-back-icon {
  color: var(--text-3);
  flex-shrink: 0;
}

.topbar-crumb:hover .topbar-back-icon {
  color: var(--text-0);
}

.studio-title {
  font-family: var(--font-content);
  font-size: 14.5px;
  font-weight: 500;
  letter-spacing: 0;
  line-height: 1.35;
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.topbar-crumb-sep {
  color: var(--text-3);
  flex-shrink: 0;
}

.topbar-ep-trigger {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: var(--sh-radius-sm,8px);
  color: var(--text-0);
  cursor: pointer;
  display: inline-flex;
  font: 600 var(--sh-font-body,14px)/1 var(--font-body);
  gap: 4px;
  height: var(--sh-btn-h-sm,28px);
  padding: 0 8px;
  transition: background var(--sh-dur-hover,.12s) var(--sh-ease);
  white-space: nowrap;
}

.topbar-ep-trigger.open,
.topbar-ep-trigger:hover {
  background: var(--bg-hover);
}

.topbar-ep-trigger:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.topbar-ep-arrow {
  color: var(--text-3);
  transition: transform var(--sh-dur-panel,.18s) var(--sh-ease);
}

.topbar-ep-arrow.open {
  transform: rotate(180deg);
}

.topbar-ep-static {
  color: var(--text-0);
  font-size: var(--sh-font-body,14px);
  font-weight: 600;
  padding: 0 4px;
  white-space: nowrap;
}

.topbar-ep-option {
  display: inline-block;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.studio-topbar-side {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  min-width: 0;
}

.studio-actions {
  align-items: center;
  border-left: 1px solid var(--border);
  display: flex;
  gap: 4px;
  padding-left: 6px;
}

.task-drawer-trigger {
  color: var(--text-1);
  position: relative;
}

.task-drawer-badge {
  align-items: center;
  background: var(--bg-active);
  border-radius: 999px;
  color: var(--text-0);
  display: inline-flex;
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 600;
  height: 16px;
  justify-content: center;
  line-height: 1;
  min-width: 16px;
  padding: 0 4px;
}

.topbar-menu-group {
  color: var(--text-3);
  font-size: 11px;
  font-weight: 500;
  padding: 6px 10px 4px;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

@media (max-width:900px) {
  .studio-title {
    max-width: 140px;
  }
}
</style>
