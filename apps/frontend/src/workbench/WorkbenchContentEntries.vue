<script lang="ts">
import { ListTodoIcon, NotebookTextIcon } from "lucide-vue-next";
import { computed, nextTick, ref, shallowRef, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_Jo } from "@/workbench/lib/sessionFolders.js";

function fn_MI(arg) {
  for (let value = arg.transcript.length - 1; value >= 0; value--) {
    const value2 = arg.transcript[value];
    if (value2?.type !== 'permission' || value2.kind !== 'plan') continue;
    const plan = value2.input?.plan;
    return typeof plan == 'string' && plan.trim() ? {
      text: plan,
      seq: 0
    } : null;
  }
  return null;
}
function fn_yd(arg, arg2) {
  const value = arg2?.sessionId === arg.id ? arg2 : undefined,
    plan = value?.plan === undefined ? fn_MI(arg) : value.plan?.text.trim() ? value.plan : null,
    background = arg.subagents.filter(subagent => subagent.background && !arg.backgroundTasks.some(backgroundTask => backgroundTask.taskId === subagent.taskId));
  return {
    plan,
    background,
    tasksSeq: value?.tasksSeq ?? 0,
    hasTasks: !!(arg.tasks.length || arg.backgroundTasks.length || background.length)
  };
}
function fn_Si(arg) {
  let count = 2166136261;
  for (let count2 = 0; count2 < arg.length; count2++) {
    count ^= arg.charCodeAt(count2);
    count = Math.imul(count, 16777619) >>> 0;
  }
  return count.toString(16).padStart(8, '0');
}
function fn_LI(arg, arg2) {
  const value = fn_yd(arg, arg2),
    value2 = value.hasTasks ? JSON.stringify([arg.tasks.map(task => [task.id, task.status, task.content]), arg.backgroundTasks.map(backgroundTask => [backgroundTask.taskId, backgroundTask.status, backgroundTask.description]), value.background.map(item => [item.taskId, item.status, item.description])]) : null;
  return {
    plan: value.plan ? fn_Si(value.plan.text) : null,
    tasks: value2 === null ? null : fn_Si(value2)
  };
}
function fn_FI2(arg, hash, arg2, arg3) {
  return hash ? arg?.hash === hash ? arg : !arg && arg3?.hash === hash ? arg3 : {
    seq: Math.max(arg2, arg?.seq ?? 0),
    hash
  } : null;
}
function fn_zI(arg, arg2) {
  return arg ? arg2 ? arg.hash !== arg2.hash && arg.seq > arg2.seq : true : false;
}
</script>

<script setup lang="ts">
const props = defineProps({
  session: {},
  source: {},
  read: {},
  visible: {
    type: Boolean
  }
});
const emit = defineEmits(['read', 'openPlan']);
const {
  t,
  te
} = useI18n();
const computedValue = computed(() => fn_yd(props.session, props.source));
const dataPanel = ref(null);
const header = ref();
const root = ref();
const computedValue2 = computed(() => ['plan', 'tasks'].filter(item => item === 'plan' ? computedValue.value.plan : computedValue.value.hasTasks));
const state2 = shallowRef({
  plan: null,
  tasks: null
});
const fn = arg => fn_Jo(props.read[arg]);
const fn2 = arg => fn_zI(state2.value[arg], fn(arg));
watch(() => props.session.id, () => {
  dataPanel.value = null;
  state2.value = {
    plan: null,
    tasks: null
  };
}, {
  flush: 'sync'
});
watch(() => [props.session.id, fn_LI(props.session, props.source)], ([, arg]) => {
  const value = {
      plan: computedValue.value.plan?.seq ?? 0,
      tasks: computedValue.value.tasksSeq
    },
    value2 = {
      ...state2.value
    };
  for (const item of ['plan', 'tasks']) {
    const value3 = value[item] > 0 ? value[item] : props.session.lastSeq ?? 0;
    value2[item] = fn_FI2(state2.value[item], arg[item], value3, fn(item));
  }
  state2.value = value2;
}, {
  immediate: true,
  deep: true
});
function fn3(arg) {
  // The plan opens in its panel, where it can stay beside the conversation.
  if (arg === 'plan') {
    if (state2.value.plan) emit('read', props.session.id, 'plan', state2.value.plan);
    emit('openPlan');
    return;
  }
  dataPanel.value = dataPanel.value === arg ? null : arg;
  nextTick(() => {
    if (dataPanel.value) {
      header.value?.focus();
    } else {
      root.value?.querySelector('[data-kind="' + arg + '"]')?.focus();
    }
  });
}
watch(() => [dataPanel.value, props.visible, state2.value, props.read], () => {
  const value = dataPanel.value;
  if (!value) return;
  if (!computedValue2.value.includes(value)) {
    dataPanel.value = null;
    return;
  }
  const value2 = state2.value[value];
  if (props.visible && value2 && fn2(value)) {
    emit('read', props.session.id, value, value2);
  }
}, {
  deep: true,
  flush: 'post'
});
function fn4(arg) {
  const value = 'workbenchSplit.status.' + arg;
  return te(value) ? t(value) : t('workbenchSplit.status.unknown');
}
function fn5(arg) {
  arg.isComposing || arg.keyCode === 229 || !dataPanel.value || (arg.preventDefault(), arg.stopPropagation(), fn3(dataPanel.value));
}
</script>

<template>
  <div v-if="computedValue2.length" ref_key="root" ref="root" class="entries">
    <div class="tabs">
      <button
        v-for="dataUnread in computedValue2"
        :key="dataUnread"
        type="button"
        :data-kind="dataUnread"
        :aria-expanded="dataUnread === 'plan' ? undefined : dataPanel === dataUnread"
        :class="{ on: dataPanel === dataUnread }"
        @click="fn3(dataUnread)"
      >
        <component :is="dataUnread === 'plan' ? NotebookTextIcon : ListTodoIcon" :size="14" aria-hidden="true" />
        <span>{{ t(`workbenchSplit.${dataUnread}`) }}</span>
        <small v-if="fn2(dataUnread)" class="dot" :data-unread="dataUnread">{{ t('workbenchSplit.unread') }}</small>
      </button>
    </div>
    <section v-if="dataPanel" :key="dataPanel" class="panel" :data-panel="dataPanel" @keydown.esc="fn5">
      <h3 ref_key="header" ref="header" tabindex="-1">{{ t(`workbenchSplit.${dataPanel}`) }}</h3>
      <slot name="tasks" :session="session">
        <ul>
          <li v-for="task in session.tasks" :key="'todo:' + task.id">{{ task.content }} · {{ fn4(task.status) }}</li>
          <li v-for="item in [...session.backgroundTasks, ...computedValue.background]" :key="item.taskId">{{ item.description }} · {{ fn4(item.status) }}</li>
        </ul>
      </slot>
    </section>
  </div>
</template>

<style scoped>
.entries {
  color: var(--wb-fg-1);
  min-width: 0;
  padding: 8px 18px;
}

.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

button {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-sm,6px);
  color: inherit;
  cursor: pointer;
  display: inline-flex;
  font: inherit;
  gap: 6px;
  padding: .35em .65em;
  transition: background-color var(--wb-dur-fast,.15s) var(--wb-ease-out),border-color var(--wb-dur-fast,.15s) var(--wb-ease-out);
}

button:hover {
  background: var(--wb-bg-hover);
}

button.on {
  background: var(--wb-bg-active);
  border-color: var(--wb-border-strong);
}

button:focus-visible,
h3:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.dot {
  align-items: center;
  color: var(--wb-fg-2);
  display: inline-flex;
  font-size: var(--wb-text-xs,12px);
  gap: 4px;
}

.dot:before {
  background: var(--wb-info);
  border-radius: 50%;
  content: "";
  height: 6px;
  width: 6px;
}

section {
  border-inline-start: 2px solid var(--wb-border-strong);
  margin-block-start: .5em;
  overflow-wrap: anywhere;
  padding: .75em;
}

h3 {
  border-radius: var(--wb-radius-sm,6px);
  font-size: .95em;
  margin: 0 0 .4em;
}

p {
  white-space: pre-wrap;
}

p,
ul {
  margin: 0;
}

ul {
  padding-inline-start: 1.1em;
}

.panel {
  animation: wb-entry-in var(--wb-dur-normal,.2s) var(--wb-ease-out);
}

@keyframes wb-entry-in {
  0% {
    opacity: 0;
    transform: translateY(-2px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (prefers-reduced-motion:reduce) {
  .panel {
    animation: none;
  }
  button {
    transition: none;
  }
}
</style>
