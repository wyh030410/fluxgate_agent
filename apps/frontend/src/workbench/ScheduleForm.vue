<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import WbSelect from "@/shared/WbSelect.vue";
import { FORM_KINDS, systemTimezone, timeFields, toSpec, validTimezone, wallClock } from "@/workbench/lib/scheduleSpec.js";

const PREVIEW_COUNT = 3;
const NONE = 'default';
const OTHER_FOLDER = '+';
const TIMEZONES = ['UTC', 'Asia/Shanghai', 'Asia/Tokyo', 'America/New_York', 'America/Los_Angeles', 'America/Denver', 'Europe/London', 'Europe/Berlin'];

const props = defineProps({
  schedule: {},
  projectId: {},
  projects: { default: () => [] },
  models: { default: () => [] },
  efforts: { default: () => [] },
  allowBypass: { type: Boolean },
  /** The permission modes this computer offers. */
  modes: { default: () => [] },
  catchUpDefault: { type: Boolean, default: true },
  /** Opens the folder dialog and answers the id of the project for the chosen folder (or null). */
  pickFolder: { type: Function },
  previewFn: { type: Function },
  loading: { type: Boolean }
});
const emit = defineEmits(['submit', 'cancel']);
const { t, te, locale } = useI18n();

const start = props.schedule;
const zone = start?.timezone ?? systemTimezone();
const form = ref({
  name: start?.name ?? '',
  description: start?.description ?? '',
  task: start?.task ?? '',
  projectId: start?.projectId ?? props.projectId ?? undefined,
  timezone: zone,
  permissionMode: start?.permissionMode ?? 'default',
  model: start?.model ?? NONE,
  effort: start?.effort ?? NONE,
  worktree: start?.worktree === true,
  catchUp: start?.catchUp ?? props.catchUpDefault,
  ...timeFields(start, zone)
});
const problem = ref(null);
const problemRef = ref(null);
// The form is longer than the window: a problem is scrolled into view.
watch(problem, text => text && nextTick(() => problemRef.value?.scrollIntoView({ block: 'nearest' })));
const clock = computed(() => ['once', 'daily', 'weekdays', 'weekly'].includes(form.value.kind));
const projectOptions = computed(() => [
  ...props.projects.map(project => ({ value: project.id, label: project.title === project.rootPath ? project.title : `${project.title}  ${project.rootPath}` })),
  ...(props.pickFolder ? [{ value: OTHER_FOLDER, label: t('sched.fields.otherFolder'), testId: 'sched-folder-other' }] : [])
]);
const kindOptions = computed(() => FORM_KINDS.map(value => ({ value, label: t(`sched.kind.${value}`), testId: `sched-kind-${value}` })));
// 4 January 1970 was a Sunday, day 0 of cron.
const dayOptions = computed(() => [1, 2, 3, 4, 5, 6, 0].map(day => ({
  value: String(day), label: new Intl.DateTimeFormat(locale.value, { weekday: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(1970, 0, 4 + day))), testId: `sched-day-${day}`
})));
const modeOptions = computed(() => [['default', 'permDefault'], ['acceptEdits', 'permAcceptEdits'], ['plan', 'permPlan'], ['auto', 'permAuto'], ['bypassPermissions', 'permBypass'], ['dontAsk', 'permDontAsk']]
  .filter(([value]) => value === start?.permissionMode || (value === 'bypassPermissions' ? props.allowBypass : value !== 'dontAsk' || props.modes.includes(value)))
  .map(([value, key]) => ({ value, label: t(`sched.fields.${key}`) })));
const modelOptions = computed(() => {
  const known = props.models.filter(model => model.available !== false).map(model => ({ value: model.id, label: model.label || model.id }));
  if (form.value.model !== NONE && !known.some(option => option.value === form.value.model)) known.push({ value: form.value.model, label: form.value.model });
  return [{ value: NONE, label: t('sched.fields.accountDefault') }, ...known];
});
const effortOptions = computed(() => {
  const efforts = props.models.find(model => model.id === form.value.model)?.efforts ?? props.efforts;
  return [{ value: NONE, label: t('sched.fields.accountDefault') }, ...efforts.map(value => ({ value, label: te(`sched.effort.${value}`) ? t(`sched.effort.${value}`) : value }))];
});
watch(effortOptions, options => {
  if (!options.some(option => option.value === form.value.effort)) form.value.effort = NONE;
});

async function chooseProject(value) {
  if (value !== OTHER_FOLDER) {
    form.value.projectId = value;
    return;
  }
  problem.value = null;
  try {
    form.value.projectId = await props.pickFolder() ?? form.value.projectId;
  } catch (error) {
    problem.value = error?.message || t('sched.errors.folder');
  }
}

const spec = computed(() => toSpec(form.value));
const preview = ref([]);
const previewState = ref('idle');
let timer = null, round = 0;
watch(() => [spec.value?.cronExpr, form.value.timezone], ([cronExpr, timezone]) => {
  clearTimeout(timer);
  const current = ++round;
  preview.value = [];
  if (!cronExpr || !props.previewFn || !validTimezone(timezone)) {
    previewState.value = form.value.kind === 'cron' ? 'none' : 'idle';
    return;
  }
  previewState.value = 'loading';
  timer = setTimeout(async () => {
    const times = await Promise.resolve(props.previewFn(cronExpr, timezone, PREVIEW_COUNT)).catch(() => []);
    if (current !== round) return;
    preview.value = times;
    previewState.value = times.length ? 'ready' : 'none';
  }, 400);
}, { immediate: true });
onBeforeUnmount(() => {
  round++;
  clearTimeout(timer);
});
function formatTime(iso) {
  return new Date(iso).toLocaleString(locale.value, { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: form.value.timezone });
}

function firstProblem() {
  const { name, task, projectId, timezone, kind } = form.value;
  if (!name.trim()) return 'name';
  if (!task.trim()) return 'task';
  if (!projectId) return 'project';
  if (!validTimezone(timezone)) return 'timezone';
  if (!spec.value || kind === 'cron' && previewState.value === 'none') return 'time';
  if (kind === 'once') {
    const now = wallClock(Date.now(), timezone);
    if (spec.value.scheduleSpec <= `${now.date}T${now.time}` && !(start?.kind === 'once' && !timeTouched.value)) return 'past';
  }
  return null;
}
defineExpose({ content: () => form.value });
const timeTouched = ref(false);
watch(() => JSON.stringify([form.value.kind, form.value.date, form.value.time, form.value.minute, form.value.day, form.value.cron]), () => {
  timeTouched.value = true;
});
function submit() {
  if (props.loading) return;
  const code = firstProblem();
  problem.value = code && t(`sched.errors.${code}`);
  if (code) return;
  const { name, description, task, projectId, timezone, permissionMode, model, effort, worktree, catchUp } = form.value;
  emit('submit', {
    name: name.trim(), description: description.trim(), task: task.trim(), projectId, timezone, permissionMode, worktree,
    model: model === NONE ? null : model,
    effort: effort === NONE ? null : effort,
    // A run that already happened keeps its past date; saving other fields must not be refused for it.
    ...(start && !timeTouched.value ? {} : { kind: spec.value.kind, scheduleSpec: spec.value.scheduleSpec }),
    // Only an answer of the user's own overrules the general setting.
    ...(catchUp === (start?.catchUp ?? props.catchUpDefault) ? {} : { catchUp })
  });
}
</script>

<template>
  <form class="sched-form" data-testid="sched-form" novalidate="" @submit.prevent="submit">
    <h2 class="sched-form-title">{{ schedule ? t('sched.form.editTitle') : t('sched.form.createTitle') }}</h2>
    <WbField :label="t('sched.fields.name')" required="" :disabled="loading">
      <WbInput
        v-model="form.name"
        :placeholder="t('sched.fields.namePlaceholder')"
        maxlength="200"
        autocomplete="off"
        data-testid="sched-name"
        :disabled="loading"
      />
    </WbField>
    <WbField :label="t('sched.fields.description')" :disabled="loading">
      <WbInput
        v-model="form.description"
        :placeholder="t('sched.fields.descriptionPlaceholder')"
        maxlength="500"
        autocomplete="off"
        data-testid="sched-description"
        :disabled="loading"
      />
    </WbField>
    <WbField :label="t('sched.fields.task')" required="" :disabled="loading">
      <WbTextarea
        v-model="form.task"
        :placeholder="t('sched.fields.taskPlaceholder')"
        :rows="4"
        data-testid="sched-task"
        :disabled="loading"
      />
    </WbField>
    <WbField :label="t('sched.fields.folder')" required="" :disabled="loading">
      <WbSelect
        :model-value="form.projectId"
        :options="projectOptions"
        :placeholder="t('sched.fields.folderPlaceholder')"
        :disabled="loading"
        :aria-label="t('sched.fields.folder')"
        data-testid="sched-folder"
        @update:model-value="chooseProject"
      />
    </WbField>
    <div class="sched-form-row">
      <WbField :label="t('sched.kind.label')" :disabled="loading">
        <WbSelect
          v-model="form.kind"
          :options="kindOptions"
          :disabled="loading"
          :aria-label="t('sched.kind.label')"
          data-testid="sched-kind"
        />
      </WbField>
      <WbField v-if="form.kind === 'once'" :label="t('sched.spec.date')" :disabled="loading">
        <WbInput v-model="form.date" type="date" data-testid="sched-date" :disabled="loading" />
      </WbField>
      <WbField v-if="form.kind === 'weekly'" :label="t('sched.spec.day')" :disabled="loading">
        <WbSelect
          v-model="form.day"
          :options="dayOptions"
          :disabled="loading"
          :aria-label="t('sched.spec.day')"
          data-testid="sched-day"
        />
      </WbField>
      <WbField v-if="clock" :label="t('sched.spec.time')" :disabled="loading">
        <WbInput v-model="form.time" type="time" data-testid="sched-time" :disabled="loading" />
      </WbField>
      <WbField v-if="form.kind === 'hourly'" :label="t('sched.spec.minute')" :disabled="loading">
        <WbInput v-model="form.minute" type="number" min="0" max="59" data-testid="sched-minute" :disabled="loading" />
      </WbField>
      <WbField v-if="form.kind === 'cron'" :label="t('sched.spec.cronExpr')" :disabled="loading">
        <WbInput
          v-model="form.cron"
          class="sched-spec-input"
          :placeholder="t('sched.spec.cronExprPlaceholder')"
          autocomplete="off"
          data-testid="sched-cron"
          :disabled="loading"
        />
      </WbField>
    </div>
    <WbField v-if="form.kind !== 'manual'" :label="t('sched.fields.timezone')" :disabled="loading">
      <WbInput
        v-model="form.timezone"
        list="sched-tz-suggestions"
        autocomplete="off"
        data-testid="sched-timezone"
        :disabled="loading"
      />
      <datalist id="sched-tz-suggestions">
        <option v-for="value in TIMEZONES" :key="value" :value="value" />
      </datalist>
    </WbField>
    <div v-if="previewState !== 'idle'" class="sched-preview">
      <p class="sched-preview-label">{{ t('sched.preview.label', { n: PREVIEW_COUNT }) }}</p>
      <WbSkeleton v-if="previewState === 'loading'" width="60%" height="16px" />
      <div v-else-if="previewState === 'none'" class="sched-preview-error">{{ t('sched.preview.none') }}</div>
      <ol v-else class="sched-preview-list">
        <li v-for="item in preview" :key="item">{{ formatTime(item) }}</li>
      </ol>
    </div>
    <div class="sched-form-row">
      <WbField :label="t('sched.fields.permMode')" :disabled="loading">
        <WbSelect v-model="form.permissionMode" :options="modeOptions" :disabled="loading" :aria-label="t('sched.fields.permMode')" />
      </WbField>
      <WbField :label="t('sched.fields.model')" :disabled="loading">
        <WbSelect
          v-model="form.model"
          :options="modelOptions"
          :disabled="loading"
          :aria-label="t('sched.fields.model')"
          data-testid="sched-model"
        />
      </WbField>
      <WbField :label="t('sched.fields.effort')" :disabled="loading">
        <WbSelect
          v-model="form.effort"
          :options="effortOptions"
          :disabled="loading"
          :aria-label="t('sched.fields.effort')"
          data-testid="sched-effort"
        />
      </WbField>
    </div>
    <p v-if="form.permissionMode === 'auto'" class="sched-form-hint" data-testid="sched-auto-cost">{{ t('workbenchPerm.autoCost') }}</p>
    <div class="sched-switch">
      <span class="sched-switch-text"><span>{{ t('sched.fields.worktree') }}</span><small>{{ t('sched.fields.worktreeHint') }}</small></span>
      <WbSwitch v-model="form.worktree" :disabled="loading" :aria-label="t('sched.fields.worktree')" data-testid="sched-worktree" />
    </div>
    <div v-if="form.kind !== 'manual'" class="sched-switch">
      <span class="sched-switch-text"><span>{{ t('sched.fields.catchUp') }}</span><small>{{ t('sched.fields.catchUpHint') }}</small></span>
      <WbSwitch v-model="form.catchUp" :disabled="loading" :aria-label="t('sched.fields.catchUp')" data-testid="sched-catchup" />
    </div>
    <div v-if="problem" ref="problemRef" class="sched-problem"><WbAlert variant="danger" :description="problem" role="alert" data-testid="sched-problem" /></div>
    <div class="sched-form-actions">
      <WbButton size="sm" variant="secondary" :disabled="loading" @click="$emit('cancel')">{{ t('sched.form.cancel') }}</WbButton>
      <WbButton size="sm" variant="default" type="submit" data-testid="sched-save" :loading="loading" :disabled="loading">{{ loading ? schedule ? t('sched.form.saving') : t('sched.form.creating') : t('sched.form.save') }}</WbButton>
    </div>
  </form>
</template>

<style scoped>
.sched-form {
  color-scheme: dark;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 2px 0;
}

.sched-form-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  margin: 0;
}

.sched-form-row {
  display: grid;
  gap: 12px;
  grid-auto-columns: minmax(0, 1fr);
  grid-auto-flow: column;
}

.sched-form-row :deep(.wb-select-trigger),
.sched-form > :deep(.wb-field .wb-select-trigger) {
  width: 100%;
}

.sched-spec-input :deep(.wb-input) {
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
}

.sched-switch {
  align-items: center;
  display: flex;
  gap: 16px;
  justify-content: space-between;
}

.sched-switch-text {
  color: var(--wb-fg-1);
  display: grid;
  font-size: var(--wb-text-sm);
  gap: 2px;
}

.sched-switch-text small {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.sched-preview {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  padding: 10px 12px;
}

.sched-preview-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-weight: 500;
  margin: 0 0 6px;
}

.sched-preview-error {
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs);
}

.sched-preview-list {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  font-variant-numeric: tabular-nums;
  margin: 0;
  padding-left: 18px;
}

.sched-preview-list li {
  line-height: 1.6;
}

.sched-form-hint {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin: -6px 0 0;
}

.sched-form-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 4px;
}
</style>
