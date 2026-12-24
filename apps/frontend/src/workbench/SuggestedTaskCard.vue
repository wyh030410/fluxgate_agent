<script setup lang="ts">
import { XIcon } from "lucide-vue-next";
import { computed, reactive, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_A2e, fn_I2e } from "@/shared/lib/crossSession.js";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbSelect from "@/shared/WbSelect.vue";
import WbActionCard from "@/workbench/WbActionCard.vue";

const wbInheritText = '__wb_inherit__';

const props = defineProps({
  card: {},
  tasks: {},
  origin: {},
  modelChoices: {},
  effortChoices: {},
  permissionChoices: {},
  busy: {}
});
const emit = defineEmits(['start', 'startAll', 'doHere', 'dismiss', 'open']);
const {
  t
} = useI18n();
const state2 = ref(null);
const state3 = ref(new Set());
const state4 = reactive({
  model: null,
  effort: null,
  permissionMode: null,
  worktree: null
});
const state5 = reactive({
  model: null,
  effort: null,
  permissionMode: null,
  worktree: null
});
const options = computed(() => [{
  value: wbInheritText,
  label: state5.model ?? t('workbench.orch.task.options.inherit')
}, ...(props.modelChoices ?? []).filter(modelChoice => modelChoice.id !== state5.model).map(item => ({
  value: item.id,
  label: item.label
}))]);
const options2 = computed(() => [{
  value: wbInheritText,
  label: state5.effort ?? t('workbench.orch.task.options.inherit')
}, ...(props.effortChoices ?? []).filter(effortChoice => effortChoice !== state5.effort).map(label => ({
  value: label,
  label
}))]);
const options3 = computed(() => [{
  value: 'auto',
  label: t('workbench.orch.task.options.worktreeAuto')
}, {
  value: 'project_dir',
  label: t('workbench.orch.task.options.worktreeProject')
}]);
function fn(arg) {
  return state3.value.has(arg);
}
function fn2(arg, arg2) {
  const set21 = new Set(state3.value);
  if (arg2) {
    set21.add(arg);
  } else {
    set21.delete(arg);
  }
  state3.value = set21;
}
function fn3(arg) {
  return props.busy?.has(arg) ?? false;
}
function fn4(value) {
  if (state2.value === value) {
    state2.value = null;
    return;
  }
  const value2 = props.tasks.find(task => task.id === value);
  if (!value2) return;
  const value3 = fn_A2e(value2, props.origin);
  Object.assign(state5, value3);
  Object.assign(state4, value3);
  state2.value = value;
}
function fn5(arg) {
  const value = state2.value === arg ? fn_I2e({
    ...state4
  }, {
    ...state5
  }) : undefined;
  state2.value = null;
  emit('start', arg, value);
}
</script>

<template>
  <WbActionCard
    size="half"
    :title="t('workbench.orch.task.cardTitle')"
    :flush-body="card.rows.length > 1"
    class="orch-card"
    :class="{ 'orch-card--settled': card.settled }"
    :aria-label="t('workbench.orch.task.cardTitle')"
    card-test-id="workbench-suggested-task-card"
  >
    <template #body>
      <ul class="orch-card__rows" :class="{ 'is-multi': card.rows.length > 1 }">
        <li v-for="row in card.rows" :key="row.id" class="orch-row">
          <div class="orch-row__top">
            <div class="orch-row__title-wrap">
              <strong class="orch-row__title">{{ row.title }}</strong>
              <WbBadge
                v-if="row.status.key !== 'workbench.orch.task.status.proposed'"
                variant="outline"
                class="orch-row__status"
              >{{ t(row.status.key) }}</WbBadge>
              <span v-if="row.queue" class="orch-row__queue">{{ t(row.queue.key, row.queue.params ?? {}) }}</span>
            </div>
            <WbTooltip v-if="row.actions.dismiss" :text="t('workbench.orch.task.actions.dismiss')">
              <WbButton
                variant="ghost"
                size="icon-xs"
                class="orch-row__close"
                :disabled="fn3(`dismiss:${row.id}`)"
                :aria-label="t('workbench.orch.task.actions.dismiss')"
                data-testid="workbench-suggested-task-dismiss"
                @click="emit('dismiss', row.id)"
              >
                <XIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
              </WbButton>
            </WbTooltip>
          </div>
          <p
            v-if="row.prompt"
            class="orch-row__desc"
            :class="{ 'is-expanded': fn(row.id) }"
            :data-testid="fn(row.id) ? 'workbench-task-prompt' : undefined"
          >{{ row.prompt }}</p>
          <p v-if="row.error" class="orch-row__error" role="alert">{{ row.error }}</p>
          <a
            v-if="row.child"
            class="orch-row__child"
            :href="row.child.href"
            @click.prevent="emit('open', row.child.id)"
          >{{ row.child.title }} · {{ t(row.child.state.key) }}</a>
          <div v-if="state2 === row.id" class="orch-options">
            <div class="orch-options__head">
              <span class="orch-options__title">{{ t('workbench.orch.task.options.title') }}</span>
              <WbButton
                v-if="row.prompt"
                variant="ghost"
                size="xs"
                :aria-expanded="fn(row.id) ? 'true' : 'false'"
                data-testid="workbench-task-prompt-toggle"
                @click="fn2(row.id, !fn(row.id))"
              >{{ t(fn(row.id) ? 'workbench.orch.task.actions.hideDetails' : 'workbench.orch.task.actions.showDetails') }}</WbButton>
            </div>
            <label class="orch-options__field">
              <span>{{ t('workbench.orch.task.options.model') }}</span>
              <WbSelect
                :model-value="state4.model ?? wbInheritText"
                size="sm"
                :options="options"
                :aria-label="t('workbench.orch.task.options.model')"
                @update:modelValue="state4.model = $event === wbInheritText ? null : $event;"
              />
            </label>
            <label class="orch-options__field">
              <span>{{ t('workbench.orch.task.options.effort') }}</span>
              <WbSelect
                :model-value="state4.effort ?? wbInheritText"
                size="sm"
                :options="options2"
                :aria-label="t('workbench.orch.task.options.effort')"
                @update:modelValue="state4.effort = $event === wbInheritText ? null : $event;"
              />
            </label>
            <label class="orch-options__field">
              <span>{{ t('workbench.orch.task.options.permission') }}</span>
              <WbSelect
                :model-value="state4.permissionMode ?? ''"
                size="sm"
                :options="permissionChoices"
                :aria-label="t('workbench.orch.task.options.permission')"
                @update:modelValue="state4.permissionMode = $event;"
              />
            </label>
            <label class="orch-options__field">
              <span>{{ t('workbench.orch.task.options.worktree') }}</span>
              <WbSelect
                :model-value="state4.worktree ?? 'auto'"
                size="sm"
                :options="options3"
                :aria-label="t('workbench.orch.task.options.worktree')"
                @update:modelValue="state4.worktree = $event;"
              />
            </label>
            <p class="orch-options__note">{{ t('workbench.orch.task.options.note') }}</p>
          </div>
          <div v-if="row.actions.options || row.actions.doHere || row.actions.start" class="orch-row__footer">
            <div class="orch-row__footer-left">
              <WbButton
                v-if="row.actions.options"
                variant="ghost"
                size="sm"
                class="orch-row__opt-btn"
                :aria-expanded="state2 === row.id ? 'true' : 'false'"
                data-testid="workbench-suggested-task-options"
                @click="fn4(row.id)"
              >{{ t('workbench.orch.task.actions.options') }}</WbButton>
              <WbButton
                v-if="row.prompt &amp;&amp; state2 !== row.id &amp;&amp; !row.actions.options"
                variant="ghost"
                size="xs"
                :aria-expanded="fn(row.id) ? 'true' : 'false'"
                data-testid="workbench-task-prompt-toggle"
                @click="fn2(row.id, !fn(row.id))"
              >{{ t(fn(row.id) ? 'workbench.orch.task.actions.hideDetails' : 'workbench.orch.task.actions.showDetails') }}</WbButton>
            </div>
            <div class="orch-row__footer-right">
              <WbButton
                v-if="row.actions.doHere"
                variant="ghost"
                size="sm"
                :disabled="fn3(`here:${row.id}`)"
                :loading="fn3(`here:${row.id}`)"
                data-testid="workbench-suggested-task-here"
                @click="emit('doHere', row.id)"
              >{{ t('workbench.orch.task.actions.doHere') }}</WbButton>
              <WbButton
                v-if="row.actions.start"
                variant="default"
                size="sm"
                :disabled="fn3(`start:${row.id}`)"
                :loading="fn3(`start:${row.id}`)"
                data-testid="workbench-suggested-task-start"
                @click="fn5(row.id)"
              >{{ t('workbench.orch.task.actions.start') }}</WbButton>
            </div>
          </div>
        </li>
      </ul>
    </template>
    <template v-if="card.startAll &amp;&amp; card.rows.length > 1" #header-actions>
      <WbButton
        variant="default"
        size="xs"
        class="orch-card__all"
        :disabled="fn3(`all:${card.groupId}`)"
        :loading="fn3(`all:${card.groupId}`)"
        @click="emit('startAll', card.groupId)"
      >{{ t('workbench.orch.task.actions.startAll') }}</WbButton>
    </template>
  </WbActionCard>
</template>

<style scoped>
.orch-card__rows {
  display: flex;
  flex-direction: column;
  list-style: none;
  margin: 0;
  padding: 0;
}

.orch-card__rows.is-multi .orch-row {
  border-bottom: 1px solid var(--wb-border);
  padding: 14px 16px;
}

.orch-card__rows.is-multi .orch-row:last-child {
  border-bottom: 0;
}

.orch-row {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.orch-row__top {
  align-items: flex-start;
  display: flex;
  gap: 10px;
  justify-content: space-between;
}

.orch-row__title-wrap {
  align-items: center;
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.orch-row__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base,14px);
  font-weight: 600;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.orch-row__queue {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  white-space: nowrap;
}

.orch-row__close {
  color: var(--wb-fg-3);
  flex-shrink: 0;
  margin: -3px -4px 0 0;
}

.orch-row__desc {
  color: var(--wb-fg-3);
  display: -webkit-box;
  font-size: var(--wb-text-sm,13px);
  -webkit-line-clamp: 2;
  line-height: 1.5;
  margin: 6px 0 0;
  -webkit-box-orient: vertical;
  overflow: hidden;
  overflow-wrap: anywhere;
}

.orch-row__desc.is-expanded {
  display: block;
  -webkit-line-clamp: unset;
  white-space: pre-wrap;
}

.orch-row__error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs,12px);
  margin: 6px 0 0;
}

.orch-row__child {
  color: var(--wb-info-fg);
  display: inline-block;
  font-size: var(--wb-text-sm,13px);
  margin: 6px 0 0;
  text-decoration: underline;
  text-underline-offset: 2px;
}

.orch-row__child:hover {
  color: var(--wb-info);
  cursor: pointer;
}

.orch-row__child:focus-visible {
  border-radius: var(--wb-radius-xs,4px);
  box-shadow: var(--wb-ring);
  outline: none;
}

.orch-options {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  display: grid;
  gap: 8px;
  margin-top: 10px;
  padding: 10px 12px;
}

.orch-options__head {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.orch-options__title {
  font-weight: 600;
}

.orch-options__field,
.orch-options__title {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
}

.orch-options__field {
  align-items: center;
  display: grid;
  gap: 8px;
  grid-template-columns: 96px minmax(0,1fr);
}

.orch-options__note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

.orch-row__footer {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: space-between;
  margin-top: 12px;
}

.orch-row__footer-left {
  align-items: center;
  display: inline-flex;
  gap: 6px;
}

.orch-row__footer-right {
  align-items: center;
  display: inline-flex;
  gap: 8px;
  margin-left: auto;
}

.orch-row__opt-btn {
  color: var(--wb-fg-2);
  margin-left: -6px;
}

@container (max-width: 360px) {
  .orch-options__field {
    grid-template-columns: 1fr;
  }
}
</style>
