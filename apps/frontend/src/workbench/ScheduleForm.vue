<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import WbSegmentedControl from "@/shared/WbSegmentedControl.vue";
import WbSelect from "@/shared/WbSelect.vue";

const const_Xi4 = 3;
const AsiaShanghaiKey = 'Asia/Shanghai';

const list = ['once', 'hourly', 'daily', 'weekly', 'cron'];
const list2 = ['UTC', AsiaShanghaiKey, 'Asia/Tokyo', 'America/New_York', 'America/Los_Angeles', 'America/Denver', 'Europe/London', 'Europe/Berlin'];
const props = defineProps({
  schedule: {},
  previewFn: {
    type: Function
  },
  defaultTimezone: {},
  loading: {
    type: Boolean
  }
});
const emit = defineEmits(['submit', 'cancel']);
const {
  t
} = useI18n();
const state2 = ref(false);
const timezone = computed(() => {
  const timeZone = props.defaultTimezone?.trim();
  if (timeZone) try {
    return new Intl.DateTimeFormat('en', {
      timeZone
    }), timeZone;
  } catch {}
  return AsiaShanghaiKey;
});
const state3 = ref({
  name: '',
  task: '',
  kind: 'daily',
  scheduleSpec: '0 9',
  timezone: timezone.value,
  permissionMode: 'default'
});
watch(timezone, timezone2 => {
  if (!props.schedule && !state2.value) {
    state3.value.timezone = timezone2;
  }
});
const state4 = ref(false);
const description = ref(null);
const disabled = computed(() => !!(props.loading || state4.value));
const options = computed(() => list.map(value2 => ({
  value: value2,
  label: t(`sched.kind.${value2}`)
})));
const options2 = computed(() => [{
  value: 'default',
  label: t('sched.fields.permDefault')
}, {
  value: 'acceptEdits',
  label: t('sched.fields.permAcceptEdits')
}, {
  value: 'plan',
  label: t('sched.fields.permPlan')
}, {
  value: 'bypassPermissions',
  label: t('sched.fields.permBypass')
}, {
  value: 'auto',
  label: t('sched.fields.permAuto')
}]);
function fn(arg) {
  if (arg.scheduleSpec !== undefined) return arg.scheduleSpec;
  if (arg.kind === 'once') return arg.nextRunAt ?? '';
  const [value2, value3,,, value4] = arg.cronExpr.split(/\s+/);
  return arg.kind === 'hourly' ? value2 : arg.kind === 'daily' ? `${value2} ${value3}` : arg.kind === 'weekly' ? `${value2} ${value3} ${value4}` : arg.cronExpr;
}
onMounted(() => {
  if (props.schedule) {
    state3.value = {
      name: props.schedule.name,
      task: props.schedule.task,
      kind: props.schedule.kind,
      scheduleSpec: fn(props.schedule),
      timezone: props.schedule.timezone,
      permissionMode: props.schedule.permissionMode
    };
  }
});
watch(() => props.schedule, arg => {
  if (arg) {
    state3.value = {
      name: arg.name,
      task: arg.task,
      kind: arg.kind,
      scheduleSpec: fn(arg),
      timezone: arg.timezone,
      permissionMode: arg.permissionMode
    };
  }
});
const label = computed(() => {
  switch (state3.value.kind) {
    case 'once':
      return t('sched.spec.onceAt');
    case 'hourly':
      return t('sched.spec.minute');
    case 'daily':
      return t('sched.spec.dailyTime');
    case 'weekly':
      return t('sched.spec.weeklySpec');
    case 'cron':
      return t('sched.spec.cronExpr');
  }
});
const placeholder = computed(() => {
  switch (state3.value.kind) {
    case 'once':
      return t('sched.spec.onceAtPlaceholder');
    case 'hourly':
      return t('sched.spec.minutePlaceholder');
    case 'daily':
      return t('sched.spec.dailyTimePlaceholder');
    case 'weekly':
      return t('sched.spec.weeklySpecPlaceholder');
    case 'cron':
      return t('sched.spec.cronExprPlaceholder');
  }
});
const state5 = ref([]);
const state6 = ref(false);
const state7 = ref(false);
let value = null;
let count = 0;
function fn2() {
  count++;
  if (value) {
    clearTimeout(value);
  }
}
onBeforeUnmount(fn2);
async function fn3(arg) {
  if (!(!props.previewFn || state3.value.kind === 'once')) {
    state6.value = true;
    state7.value = false;
    try {
      const {
          kind,
          scheduleSpec,
          timezone: timezone2
        } = state3.value,
        [value2, value3, value4] = scheduleSpec.trim().split(/\s+/),
        value5 = {
          hourly: `${value2} * * * *`,
          daily: `${value2} ${value3} * * *`,
          weekly: `${value2} ${value3} * * ${value4}`,
          cron: scheduleSpec
        }[kind],
        value6 = await props.previewFn(value5, timezone2, const_Xi4);
      if (arg === count) {
        state5.value = value6;
      }
    } catch {
      if (arg !== count) return;
      state7.value = true;
      state5.value = [];
    } finally {
      if (arg === count) {
        state6.value = false;
      }
    }
  }
}
watch(() => [state3.value.kind, state3.value.scheduleSpec, state3.value.timezone], () => {
  if (fn2(), !props.previewFn || state3.value.kind === 'once') return;
  state5.value = [];
  state7.value = false;
  state6.value = true;
  const value2 = count;
  value = setTimeout(() => fn3(value2), 600);
}, {
  immediate: true
});
async function fn4() {
  if (!disabled.value) {
    if (description.value = null, !state3.value.name.trim()) {
      description.value = t('sched.fields.name') + ' ' + t('sched.fields.namePlaceholder');
      return;
    }
    state4.value = true;
    try {
      emit('submit', {
        ...state3.value
      });
    } finally {
      state4.value = false;
    }
  }
}
function fn5(arg) {
  try {
    return new Date(arg).toLocaleString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: state3.value.timezone
    });
  } catch {
    return arg;
  }
}
</script>

<template>
  <form class="sched-form" novalidate="" @submit.prevent="fn4">
    <h2 class="sched-form-title">{{ schedule ? t('sched.form.editTitle') : t('sched.form.createTitle') }}</h2>
    <WbField :label="t('sched.fields.name')" required="" :disabled="disabled">
      <WbInput
        v-model="state3.name"
        type="text"
        :placeholder="t('sched.fields.namePlaceholder')"
        autocomplete="off"
        :disabled="disabled"
      />
    </WbField>
    <WbField :label="t('sched.fields.task')" required="" :disabled="disabled">
      <WbTextarea
        v-model="state3.task"
        :placeholder="t('sched.fields.taskPlaceholder')"
        :rows="4"
        :disabled="disabled"
      />
    </WbField>
    <WbField :label="t('sched.kind.label')" :disabled="disabled">
      <WbSegmentedControl
        v-model="state3.kind"
        size="sm"
        :options="options"
        :disabled="disabled"
        :aria-label="t('sched.kind.label')"
      />
    </WbField>
    <WbField :label="label" :disabled="disabled">
      <WbInput
        v-model="state3.scheduleSpec"
        class="sched-spec-input"
        type="text"
        :placeholder="placeholder"
        autocomplete="off"
        :disabled="disabled"
      />
    </WbField>
    <WbField
      :label="state3.timezone === AsiaShanghaiKey ? `${t('sched.fields.timezone')} \xB7 ${t('sched.fields.beijingTime')}` : t('sched.fields.timezone')"
      :disabled="disabled"
    >
      <WbInput
        v-model="state3.timezone"
        @update:modelValue="state2 = true"
        type="text"
        list="sched-tz-suggestions"
        autocomplete="off"
        :disabled="disabled"
      />
      <datalist id="sched-tz-suggestions">
        <option v-for="value2 in list2" :key="value2" :value="value2" />
      </datalist>
    </WbField>
    <WbField :label="t('sched.fields.permMode')" :disabled="disabled">
      <WbSelect
        v-model="state3.permissionMode"
        :options="options2"
        :disabled="disabled"
        :aria-label="t('sched.fields.permMode')"
      />
    </WbField>
    <div v-if="state3.kind !== 'once'" class="sched-preview">
      <p class="sched-preview-label">{{ t('sched.preview.label', { n: const_Xi4 }) }}</p>
      <div v-if="state6" class="sched-preview-loading">
        <WbSkeleton width="60%" height="16px" />
      </div>
      <div v-else-if="state7" class="sched-preview-error">{{ t('sched.preview.none') }}</div>
      <ol v-else-if="state5.length" class="sched-preview-list">
        <li v-for="(item, index) in state5" :key="index">{{ fn5(item) }}</li>
      </ol>
    </div>
    <WbAlert v-if="description" variant="danger" :description="description" role="alert" />
    <div class="sched-form-actions">
      <WbButton size="sm" variant="secondary" :disabled="disabled" @click="$emit('cancel')">{{ t('sched.form.cancel') }}</WbButton>
      <WbButton size="sm" variant="default" type="submit" :loading="disabled" :disabled="disabled">{{ disabled ? schedule ? t('sched.form.saving') : t('sched.form.creating') : t('sched.form.save') }}</WbButton>
    </div>
  </form>
</template>

<style scoped>
.sched-form {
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

.sched-spec-input :deep(.wb-input) {
  font-family: var(--font-mono,ui-monospace,monospace);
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

.sched-form-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 4px;
}
</style>
