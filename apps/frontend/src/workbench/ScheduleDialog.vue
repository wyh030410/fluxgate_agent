<script setup lang="ts">
import { ArrowLeftIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { request } from "@/shared/lib/api.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { DialogDescription, DialogTitle } from "@/vendor/reka-ui.js";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import UnsavedQuestion from "@/shared/UnsavedQuestion.vue";
import { useUnsaved } from "@/shared/lib/unsaved.js";
import { Class_Hi, fn_workbenchSchedules } from "@/ssh/lib/sessionsStore.js";
import { fn_Dd2 } from "@/ssh/lib/sessionFilters.js";
import { fn_la as isOwnFolder } from "@/workbench/lib/newSessionDraft.js";
import ScheduleList from "@/workbench/ScheduleList.vue";
import ScheduleForm from "@/workbench/ScheduleForm.vue";
import ScheduleRules from "@/workbench/ScheduleRules.vue";
import ScheduleRunHistory from "@/workbench/ScheduleRunHistory.vue";

const props = defineProps({
  projectId: {},
  projectTitle: {},
  client: {}
});
const emit = defineEmits(['close', 'openSession']);
const {
  t,
  te
} = useI18n();
const workbenchHost = useWorkbenchHost();
const client2 = props.client ?? fn_workbenchSchedules((arg, arg2, arg3) => request(arg, arg2, arg3), arg => workbenchHost.command(arg));
const state2 = ref([]);
const loading = ref(true);
const loading2 = ref(false);
const description = ref(null);
const state3 = ref('list');
const schedule = ref(null);
const formRef = ref(null);
const { asking, remember, close, keep, discard } = useUnsaved(() => formRef.value?.content() ?? null, () => emit('close'));
watch(formRef, remember);
// What went wrong in one view says nothing in the other.
watch(state3, () => {
  description.value = null;
});
const toList = () => {
  state3.value = 'list';
};
const state4 = ref(null);
const runs = ref([]);
const rules = ref([]);
const loading3 = ref(false);
const settings = computed(() => workbenchHost.settings.value ?? {});
const projects = computed(() => workbenchHost.projects.value.filter(project => !project.archivedAt && project.workspaceKind !== 'remote' && !isOwnFolder(project.rootPath)));
const canPickFolder = typeof window.studioDesktop?.workbench?.pickFolder == 'function';
async function pickFolder() {
  const picked = await window.studioDesktop.workbench.pickFolder();
  if (!picked?.ok || !picked.displayPath) return null;
  const known = workbenchHost.projects.value.find(project => project.rootPath.toLowerCase() === picked.displayPath.toLowerCase());
  if (known) return known.id;
  const created = await workbenchHost.command({
    type: 'project.create',
    folderHandle: picked.folderHandle
  });
  if (!created.ok) throw new Error(created.error.message);
  await workbenchHost.refreshLists();
  return created.data.projectId;
}
const schedules = computed(() => fn_Dd2(state2.value, props.projectId));
function fn(arg) {
  const value = arg instanceof Class_Hi ? arg.code : null,
    value2 = value ? `workbenchChat.errors.${value}.title` : '';
  return value2 && te(value2) ? t(value2) : t('workbenchW5.schedules.failed');
}
async function fn2() {
  loading.value = true;
  try {
    state2.value = await client2.list();
    description.value = null;
  } catch (error) {
    description.value = fn(error);
  } finally {
    loading.value = false;
  }
}
async function fn3(arg) {
  if (!loading2.value) {
    loading2.value = true;
    description.value = null;
    try {
      await arg();
      await fn2();
      await refreshRuns();
    } catch (error) {
      description.value = fn(error);
    } finally {
      loading2.value = false;
    }
  }
}
async function fn4(value) {
  state4.value = value;
  loading3.value = true;
  try {
    const [foundRuns, foundRules] = await Promise.all([client2.runs(value.id), client2.rules(value.id)]);
    if (state4.value?.id !== value.id) return;
    runs.value = foundRuns;
    rules.value = foundRules;
    description.value = null;
  } catch (error) {
    description.value = fn(error);
    state4.value = null;
  } finally {
    loading3.value = false;
  }
}
// A run ends by itself: the open history follows.
async function refreshRuns() {
  if (!state4.value) return;
  const current = schedules.value.find(item => item.id === state4.value.id);
  if (!current) {
    state4.value = null;
    return;
  }
  const [found, foundRules] = await Promise.all([client2.runs(current.id), client2.rules(current.id)].map(answer => answer.catch(() => null)));
  if (state4.value?.id !== current.id) return;
  if (found) runs.value = found;
  if (foundRules) rules.value = foundRules;
}
const poll = setInterval(() => {
  if (state3.value === 'list' && !loading2.value && runs.value.some(run => run.status === 'running' || run.status === 'pending')) refreshRuns();
}, 2000);
onBeforeUnmount(() => clearInterval(poll));
function handleCreate() {
  schedule.value = null;
  state3.value = 'form';
}
function fn5(value) {
  schedule.value = value;
  state3.value = 'form';
}
async function handleSubmit(arg) {
  const value = schedule.value;
  await fn3(() => value ? client2.update(value.id, arg) : client2.create(arg));
  if (!description.value) {
    state3.value = 'list';
  }
}
function handleOpenSession(arg) {
  if (arg.sessionId) {
    emit('openSession', arg.sessionId);
    emit('close');
  }
}
function handleEscape(arg) {
  if (state3.value === 'form') {
    arg.preventDefault();
    if (!loading2.value) close(toList);
  }
}
function handleUpdateOpen(arg) {
  if (!arg && !(state3.value === 'form' && loading2.value)) {
    close();
  }
}
onMounted(() => {
  fn2();
});
</script>

<template>
  <WbDialog
    :open="true"
    size="lg"
    :close-label="t('workbenchW5.schedules.close')"
    footer-variant="bare"
    data-schedules-dialog=""
    @escape="handleEscape"
    @update:open="handleUpdateOpen"
  >
    <template #header>
      <div class="w5-sched__head">
        <WbTooltip v-if="state3 === 'form'" :text="t('workbenchW5.schedules.back')">
          <WbButton
            size="icon-sm"
            variant="ghost"
            :aria-label="t('workbenchW5.schedules.back')"
            :disabled="loading2"
            @click="close(toList)"
          >
            <ArrowLeftIcon :size="16" :stroke-width="1.75" />
          </WbButton>
        </WbTooltip>
        <div class="w5-sched__heading">
          <DialogTitle class="wb-dialog-title">{{ t('sched.title') }}</DialogTitle>
          <DialogDescription class="wb-dialog-description">{{ projectId && projectTitle ? projectTitle : t('sched.emptyHint') }}</DialogDescription>
        </div>
      </div>
    </template>
    <div class="w5-sched__body">
      <WbAlert v-if="description" variant="danger" :description="description" />
      <template v-if="state3 === 'list'">
        <ScheduleList
          :schedules="schedules"
          :loading="loading"
          :selected-id="state4?.id ?? null"
          @create="handleCreate"
          @edit="fn5($event)"
          @delete="fn3(() => client2.remove($event.id))"
          @pause="fn3(() => client2.pause($event.id))"
          @resume="fn3(() => client2.resume($event.id))"
          @run-now="fn3(() => client2.runNow($event.id))"
          @select="fn4($event)"
        />
        <ScheduleRules
          v-if="state4 &amp;&amp; !loading3"
          :rules="rules"
          :busy="loading2"
          @revoke="fn3(() => client2.revokeRule(state4.id, $event.id))"
        />
        <ScheduleRunHistory v-if="state4" :runs="runs" :loading="loading3" @open-session="handleOpenSession" />
        <div v-if="schedules.length" class="w5-sched__awake">
          <div>
            <label for="sched-keep-awake">{{ t('sched.keepAwake') }}</label>
            <p>{{ t('sched.keepAwakeHint') }}</p>
          </div>
          <WbSwitch
            id="sched-keep-awake"
            :model-value="settings.machine?.['keepAwake.schedules'] === true"
            :aria-label="t('sched.keepAwake')"
            data-testid="sched-keep-awake"
            @update:modelValue="workbenchHost.setSetting('keepAwake.schedules', $event)"
          />
        </div>
      </template>
      <ScheduleForm
        v-else
        ref_key="formRef"
        ref="formRef"
        :schedule="schedule"
        :project-id="projectId"
        :projects="projects"
        :models="workbenchHost.models.value?.models ?? []"
        :efforts="workbenchHost.models.value?.runnerEfforts ?? []"
        :allow-bypass="settings.account?.['permissions.allowBypass'] === true"
        :modes="workbenchHost.runnerInfo.value?.permissionModes ?? []"
        :catch-up-default="settings.machine?.['schedules.catchUp'] !== false"
        :pick-folder="canPickFolder ? pickFolder : undefined"
        :preview-fn="client2.previewTimes"
        :loading="loading2"
        @submit="handleSubmit"
        @cancel="toList"
      />
      <UnsavedQuestion :open="asking" @keep="keep" @discard="discard" />
    </div>
  </WbDialog>
</template>

<style scoped>
.w5-sched__head {
  align-items: flex-start;
  display: flex;
  gap: 8px;
}

.w5-sched__heading {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.w5-sched__body {
  display: grid;
  gap: 16px;
}

.w5-sched__awake {
  align-items: center;
  border-top: 1px solid var(--wb-border);
  display: flex;
  font-size: var(--wb-text-sm,13px);
  gap: 16px;
  justify-content: space-between;
  padding-top: 12px;
}

.w5-sched__awake p {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 2px 0 0;
}

.w5-sched__body :deep(.sched-list-title) {
  visibility: hidden;
}
</style>
