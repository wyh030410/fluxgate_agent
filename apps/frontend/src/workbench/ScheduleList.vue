<script setup lang="ts">
import { PencilIcon, PlayIcon, Trash2Icon } from "lucide-vue-next";
import { ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlertDialog from "@/shared/WbAlertDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import WbEmpty from "@/shared/WbEmpty.vue";
import { formKind } from "@/workbench/lib/scheduleSpec.js";

defineProps({
  schedules: {},
  loading: {
    type: Boolean
  },
  selectedId: {}
});
const emit = defineEmits(['create', 'edit', 'delete', 'pause', 'resume', 'runNow', 'select']);
const {
  t,
  locale
} = useI18n();
// The dialog closes before it reports the answer, so the task to delete is kept apart from "open".
const state2 = ref(null);
const confirming = ref(false);
function fn(value) {
  state2.value = value;
  confirming.value = true;
}
function handleConfirm() {
  emit('delete', state2.value);
}
function fn2(arg) {
  try {
    return new Date(arg).toLocaleString(locale.value, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return arg;
  }
}
</script>

<template>
  <section class="sched-list" :aria-label="t('sched.title')">
    <div class="sched-list-head">
      <span class="sched-list-title">{{ t('sched.title') }}</span>
      <WbButton variant="default" size="sm" @click="$emit('create')">{{ t('sched.new') }}</WbButton>
    </div>
    <div v-if="loading" class="sched-loading" aria-busy="true">
      <WbSkeleton v-for="item in 3" :key="item" width="100%" height="44px" rounded="md" />
    </div>
    <WbEmpty
      v-else-if="schedules.length === 0"
      variant="compact"
      :title="t('sched.empty')"
      :description="t('sched.emptyHint')"
    />
    <WbFrame v-else panel-padding="none">
      <ul class="sched-rows" role="list">
        <li
          v-for="schedule in schedules"
          :key="schedule.id"
          class="sched-row"
          :class="[`sched-row--${schedule.status}`, { 'is-selected': selectedId === schedule.id }]"
          role="listitem"
        >
          <button
            class="sched-row-info"
            type="button"
            :aria-label="schedule.name"
            @click="$emit('select', schedule)"
          >
            <span class="sched-row-name-line">
              <span class="sched-status-dot" :class="`sched-status-dot--${schedule.status}`" aria-hidden="true" />
              <span class="sched-row-name">{{ schedule.name }}</span>
            </span>
            <span class="sched-row-meta">
              <WbBadge size="sm" variant="secondary">{{ t(`sched.kind.${formKind(schedule)}`) }}</WbBadge>
              <span class="sched-next-run">{{ schedule.nextRunAt ? `${t('sched.nextRun')} ${fn2(schedule.nextRunAt)}` : schedule.kind === 'manual' ? t('sched.manualOnly') : schedule.status === 'paused' ? t('sched.status.paused') : t('sched.noNext') }}</span>
              <span v-if="schedule.description" class="sched-row-desc">{{ schedule.description }}</span>
            </span>
          </button>
          <div class="sched-row-actions">
            <WbTooltip :text="schedule.status === 'active' ? t('sched.pause') : t('sched.resume')">
              <WbSwitch
                :model-value="schedule.status === 'active'"
                :disabled="schedule.status === 'deleted'"
                :aria-label="schedule.status === 'active' ? t('sched.pause') : t('sched.resume')"
                @update:modelValue="emit($event ? 'resume' : 'pause', schedule)"
                @click.stop
              />
            </WbTooltip>
            <WbTooltip :text="t('sched.runNow')">
              <WbButton
                size="icon-sm"
                variant="ghost"
                :aria-label="t('sched.runNow')"
                :disabled="schedule.status === 'deleted'"
                @click.stop="$emit('runNow', schedule)"
              >
                <PlayIcon :size="14" :stroke-width="1.75" />
              </WbButton>
            </WbTooltip>
            <WbTooltip :text="t('sched.edit')">
              <WbButton
                size="icon-sm"
                variant="ghost"
                :aria-label="t('sched.edit')"
                :disabled="schedule.status === 'deleted'"
                @click.stop="$emit('edit', schedule)"
              >
                <PencilIcon :size="14" :stroke-width="1.75" />
              </WbButton>
            </WbTooltip>
            <WbTooltip :text="t('sched.delete')">
              <WbButton
                size="icon-sm"
                variant="ghost"
                class="sched-del-btn"
                :data-testid="`sched-delete-${schedule.id}`"
                :aria-label="t('sched.delete')"
                :disabled="schedule.status === 'deleted'"
                @click.stop="fn(schedule)"
              >
                <Trash2Icon :size="14" :stroke-width="1.75" />
              </WbButton>
            </WbTooltip>
          </div>
        </li>
      </ul>
    </WbFrame>
    <WbAlertDialog
      :open="confirming"
      nested=""
      variant="destructive"
      :title="t('sched.deleteConfirmTitle')"
      :description="state2 ? t('sched.deleteConfirmMsg', { name: state2.name }) : ''"
      :cancel-label="t('sched.form.cancel')"
      :confirm-label="t('sched.deleteConfirm')"
      data-testid="sched-delete-confirm-dialog"
      @update:open="confirming = $event"
      @confirm="handleConfirm"
    />
  </section>
</template>

<style scoped>
.sched-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.sched-list-head {
  align-items: center;
  display: flex;
  justify-content: space-between;
  padding: 0 2px;
}

.sched-list-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
}

.sched-loading {
  gap: 8px;
}

.sched-loading,
.sched-rows {
  display: flex;
  flex-direction: column;
}

.sched-rows {
  list-style: none;
  margin: 0;
  padding: 0;
}

.sched-row {
  align-items: center;
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  gap: 10px;
  padding: 10px 12px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out);
}

.sched-row:last-child {
  border-bottom: 0;
}

.sched-row:hover {
  background: var(--wb-bg-hover);
}

.sched-row.is-selected {
  background: var(--wb-bg-active);
}

.sched-row--paused {
  opacity: .72;
}

.sched-row--deleted {
  opacity: var(--wb-disabled-opacity);
  pointer-events: none;
}

.sched-row-info {
  align-items: flex-start;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: inherit;
  cursor: pointer;
  display: flex;
  flex: 1;
  flex-direction: column;
  font-family: inherit;
  gap: 4px;
  min-width: 0;
  outline: none;
  padding: 2px 4px;
  text-align: left;
}

.sched-row-info:focus-visible {
  box-shadow: var(--wb-ring);
}

.sched-row-name-line {
  align-items: center;
  display: flex;
  gap: 8px;
  max-width: 100%;
}

.sched-row-name {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm);
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sched-row-meta {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  gap: 8px;
}

.sched-next-run {
  flex-shrink: 0;
}

.sched-row-desc {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.sched-row-meta {
  max-width: 100%;
}

.sched-row-actions {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 4px;
}

.sched-del-btn {
  color: var(--wb-danger-fg);
}

.sched-del-btn:hover:not(.is-disabled) {
  background: var(--wb-danger-bg);
  color: var(--wb-danger-fg);
}

.sched-status-dot {
  border-radius: var(--wb-radius-pill);
  flex-shrink: 0;
  height: 7px;
  width: 7px;
}

.sched-status-dot--active {
  background: var(--wb-success);
}

.sched-status-dot--paused {
  background: var(--wb-warning);
}

.sched-status-dot--deleted {
  background: var(--wb-fg-3);
}

:global(html.lite) {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .sched-row {
    transition: none !important;
  }
}
</style>
