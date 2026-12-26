<script setup lang="ts">
import { ChevronDownIcon } from "lucide-vue-next";
import { computed, effectScope, nextTick, onScopeDispose, ref, shallowRef, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import WbBadge from "@/shared/WbBadge.vue";
import WbMenuRadioGroup from "@/shared/WbMenuRadioGroup.vue";
import WbMenuRadioItem from "@/shared/WbMenuRadioItem.vue";
import WbMenuSeparator from "@/shared/WbMenuSeparator.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbMenuLabel from "@/shared/WbMenuLabel.vue";
import WbMenu from "@/shared/WbMenu.vue";
import { fn_Xxe2, fn_Yxe2, useSessionMarks } from "@/shared/lib/workbenchSettings.js";
import { topbarBellId, topbarOpenId, wbTopbarPanelsText } from "@/ui/topbar-slot/lib/topbarPanels.js";
import { availableViewModes, effectiveViewMode, useTranscriptViewMode } from "@/ssh/lib/workbenchUiState.js";
import ProjectSettingsDialog from "@/ssh/ProjectSettingsDialog.vue";
import WbKbd from "@/ui/kbd/WbKbd.vue";
import WbToolbar from "@/ui/toolbar/WbToolbar.vue";
import { fn_collabSessions } from "@/sidebar/lib/collabSessions.js";

const {
  t
} = useI18n();
const route = useRoute();
const workbenchHost = useWorkbenchHost();
const transcriptViewMode = useTranscriptViewMode(workbenchHost);
const open = ref(false);
const state = ref(false);
const title = ref('');
let value = false;
const trigger = ref(null);
const renameInput = ref(null);
const computedValue = computed(() => typeof route.params.sessionId == 'string' && route.params.sessionId && route.params.sessionId !== 'projects' ? route.params.sessionId : null);
const computedValue2 = computed(() => workbenchHost.sessions.value.find(session => session.id === computedValue.value) ?? null);
const computedValue3 = computed(() => !!computedValue2.value && (!!computedValue2.value.archivedAt || computedValue2.value.state === 'archived'));
const state2 = shallowRef(null);
let value2 = null;
watch(computedValue, arg => {
  value2?.stop();
  value2 = null;
  state2.value = null;
  if (arg) {
    value2 = effectScope();
    value2.run(() => {
      state2.value = workbenchHost.session(arg);
    });
  }
}, {
  immediate: true
});
onScopeDispose(() => value2?.stop());
const computedValue4 = computed(() => state2.value?.value?.transcript ?? []);
const computedValue5 = computed(() => availableViewModes(computedValue4.value));
const modelValue = computed(() => effectiveViewMode(transcriptViewMode.transcriptMode.value, computedValue4.value));
function fn() {
  const element = document.querySelector('[data-testid="workbench-title-menu"]');
  return element ? Array.from(element.querySelectorAll('[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]')).filter(item => item.getAttribute('aria-disabled') !== 'true') : [];
}
async function fn2() {
  if (!computedValue2.value) return;
  open.value = true;
  await nextTick();
  await nextTick();
  const value4 = Math.max(0, computedValue5.value.indexOf(modelValue.value));
  fn()[value4]?.focus();
}
function fn3(arg = true) {
  open.value = false;
  if (arg) {
    nextTick(() => trigger.value?.focus());
  }
}
function fn4(arg) {
  transcriptViewMode.setTranscriptMode(arg);
  fn3();
}
async function handleSelect() {
  if (computedValue2.value) {
    fn3(false);
    value = false;
    title.value = computedValue2.value.title;
    state.value = true;
    await nextTick();
    renameInput.value?.focus();
    renameInput.value?.select();
  }
}
function fn5() {
  value = true;
  state.value = false;
  title.value = computedValue2.value?.title ?? '';
  nextTick(() => trigger.value?.focus());
}
async function handleBlur() {
  if (value || !state.value || !computedValue2.value) return;
  const value4 = title.value.trim();
  state.value = false;
  if (value4 && value4.length <= 200 && value4 !== computedValue2.value.title) {
    await transcriptViewMode.rename(computedValue2.value.id, value4);
  }
}
function handleSelect2() {
  const value4 = computedValue2.value;
  fn3();
  if (value4) {
    if (computedValue3.value) {
      transcriptViewMode.restore(value4);
    } else {
      transcriptViewMode.archive(value4);
    }
  }
}
function handleKeydown(arg) {
  if (arg.defaultPrevented || arg.isComposing || arg.keyCode === 229) return;
  if (arg.key === 'Escape' && arg.repeat) {
    arg.preventDefault();
    arg.stopPropagation();
    return;
  }
  const value4 = fn(),
    value5 = value4.indexOf(document.activeElement);
  if (arg.key === 'Escape') {
    arg.preventDefault();
    arg.stopPropagation();
    fn3();
    return;
  }
  if (arg.key === 'Home' && value4.length) {
    arg.preventDefault();
    arg.stopPropagation();
    value4[0]?.focus();
    return;
  }
  if (arg.key === 'End' && value4.length) {
    arg.preventDefault();
    arg.stopPropagation();
    value4.at(-1)?.focus();
    return;
  }
  if (arg.key === 'ArrowDown' || arg.key === 'ArrowUp') {
    if (!value4.length) return;
    arg.preventDefault();
    arg.stopPropagation();
    const value6 = value5 < 0 ? arg.key === 'ArrowDown' ? 0 : value4.length - 1 : (value5 + (arg.key === 'ArrowDown' ? 1 : -1) + value4.length) % value4.length;
    value4[value6]?.focus();
    return;
  }
  if (/^[1-3]$/.test(arg.key)) {
    const value6 = computedValue5.value[Number(arg.key) - 1];
    if (value6) {
      arg.preventDefault();
      arg.stopPropagation();
      fn4(value6);
    }
  }
}
const sessionMarks = useSessionMarks();
const value3 = fn_collabSessions();
const computedValue6 = computed(() => sessionMarks.mark(computedValue.value));
const computedValue7 = computed(() => computedValue6.value?.role ?? computedValue2.value?.role ?? 'normal');
const computedValue8 = computed(() => computedValue7.value === 'lead' || computedValue7.value === 'side' ? null : value3.collabRoleOf(computedValue2.value));
watch(() => [computedValue.value, computedValue2.value?.startedBySessionId ?? null, computedValue2.value?.parentSessionId ?? null], ([arg, arg2, arg3]) => {
  if (!arg) return;
  const value4 = arg2 || arg3;
  if (value4) {
    value3.ensureLoaded(workbenchHost.api, value4);
  }
}, {
  immediate: true
});
const computedValue9 = computed(() => computedValue7.value === 'lead' || computedValue7.value === 'side');
const computedValue10 = computed(() => fn_Yxe2(computedValue6.value));
const projectId = ref(null);
const projectTitle = computed(() => workbenchHost.projects.value.find(project => project.id === projectId.value)?.title ?? '');
const models = computed(() => workbenchHost.models.value?.models ? workbenchHost.models.value.models.map(model => ({
  id: model.id,
  label: model.label || model.id,
  provider: model.provider,
  efforts: model.efforts,
  defaultEffort: model.defaultEffort,
  available: model.available,
  reason: null
})) : null);
const runnerEfforts = computed(() => workbenchHost.models.value?.runnerEfforts ?? workbenchHost.runnerInfo.value?.efforts ?? []);
watch(open, arg => {
  if (arg && computedValue.value) {
    sessionMarks.load(computedValue.value);
  }
});
async function handleSelect3() {
  const value4 = computedValue.value,
    value5 = computedValue10.value;
  fn3();
  if (value4 && value5) {
    await sessionMarks.setRole(value4, fn_Xxe2(value5)).catch(() => {});
  }
}
function handleSelect4() {
  const projectId2 = computedValue2.value?.projectId ?? null;
  fn3(false);
  projectId.value = projectId2;
}
function handleChanged() {
  sessionMarks.projectChanged(projectId.value);
  workbenchHost.refreshLists().catch(() => {});
}
watch(transcriptViewMode.renameTick, () => {
  handleSelect();
});
watch(computedValue, () => {
  open.value = false;
  state.value = false;
  value = false;
});
</script>

<template>
  <div class="wb-topbar" data-testid="workbench-topbar">
    <div class="wb-topbar__title">
      <form
        v-if="state &amp;&amp; computedValue2"
        class="wb-topbar__rename app-no-drag"
        @submit.prevent="handleBlur"
      >
        <input
          ref_key="renameInput"
          ref="renameInput"
          v-model="title"
          class="wb-topbar__rename-input"
          maxlength="200"
          :aria-label="t('workbenchShell.title.rename')"
          data-testid="workbench-title-input"
          @keydown.esc.prevent.stop="fn5"
          @blur="handleBlur"
        >
      </form>
      <div v-else class="wb-topbar__anchor app-no-drag">
        <button
          v-if="computedValue2 &amp;&amp; !computedValue3"
          type="button"
          class="wb-topbar__trigger wb-topbar__name"
          :title="t('workbenchShell.title.rename')"
          data-testid="workbench-title-name"
          @click="handleSelect"
        ><span class="wb-topbar__text">{{ computedValue2.title }}</span></button>
        <WbMenu
          v-model:open="open"
          side="bottom"
          align="start"
          :side-offset="6"
          :aria-label="t('workbenchShell.title.menu')"
          content-class="wb-topbar__menu"
          data-testid="workbench-title-menu"
          @keydown="handleKeydown"
        >
          <template v-if="computedValue2">
            <WbMenuLabel>{{ t('workbenchShell.title.view') }}</WbMenuLabel>
            <WbMenuRadioGroup :model-value="modelValue">
              <WbMenuRadioItem
                v-for="(value4, index) in computedValue5"
                :key="value4"
                :value="value4"
                :aria-keyshortcuts="String(index + 1)"
                :data-testid="`workbench-view-${value4}`"
                @select="fn4(value4)"
              >
                <span class="wb-topbar__item-label">{{ t(`workbenchShell.view.${value4}`) }}</span>
                <WbKbd class="wb-topbar__kbd" aria-hidden="true">{{ index + 1 }}</WbKbd>
              </WbMenuRadioItem>
            </WbMenuRadioGroup>
            <WbMenuSeparator />
            <WbMenuItem v-if="!computedValue3" data-testid="workbench-title-rename" @select="handleSelect">{{ t('workbenchShell.title.rename') }}</WbMenuItem>
            <WbMenuItem
              v-if="!computedValue3 &amp;&amp; computedValue7 === 'lead' &amp;&amp; computedValue10"
              data-testid="workbench-title-lead"
              @select="handleSelect3"
            >{{ t(`workbenchLead.role.${computedValue10}`) }}</WbMenuItem>
            <WbMenuItem
              v-if="computedValue2.projectId &amp;&amp; computedValue9"
              data-testid="workbench-title-project-settings"
              @select="handleSelect4"
            >{{ t('workbenchLead.defaults.title') }}</WbMenuItem>
            <WbMenuItem
              :data-testid="computedValue3 ? 'workbench-title-restore' : 'workbench-title-archive'"
              @select="handleSelect2"
            >{{ t(computedValue3 ? 'workbenchShell.title.restore' : 'workbenchShell.title.archive') }}</WbMenuItem>
          </template>
          <template #trigger>
            <button
              ref_key="trigger"
              ref="trigger"
              type="button"
              class="wb-topbar__trigger"
              :class="{ 'is-chev': computedValue2 &amp;&amp; !computedValue3 }"
              :disabled="!computedValue2"
              :aria-label="computedValue2 ? `${computedValue2.title} - ${t('workbenchShell.title.menu')}` : undefined"
              data-testid="workbench-title-trigger"
              @keydown.down.prevent="fn2"
            >
              <span v-if="!computedValue2 || computedValue3" class="wb-topbar__text">{{ computedValue2?.title || t('workbenchShell.title.empty') }}</span>
              <ChevronDownIcon
                v-if="computedValue2"
                :size="14"
                :stroke-width="1.75"
                class="wb-topbar__chev"
                aria-hidden="true"
              />
            </button>
          </template>
        </WbMenu>
      </div>
      <WbBadge
        v-if="computedValue7 === 'lead'"
        variant="secondary"
        size="sm"
        class="wb-topbar__badge"
        data-testid="workbench-title-lead-badge"
      >{{ t('workbenchLead.role.lead') }}</WbBadge>
      <WbBadge
        v-else-if="computedValue8"
        variant="secondary"
        size="sm"
        class="wb-topbar__badge wb-topbar__collab-badge"
        :class="`is-${computedValue8}`"
        data-testid="workbench-title-collab-badge"
      >{{ t(`workbenchCollab.roles.${computedValue8}`) }}</WbBadge>
      <WbBadge
        v-if="computedValue6?.projectPaused"
        variant="outline"
        size="sm"
        class="wb-topbar__badge is-muted"
        data-testid="workbench-title-paused"
      >{{ t('workbenchLead.project.paused') }}</WbBadge>
    </div>
    <ProjectSettingsDialog
      v-if="projectId"
      :key="projectId"
      :project-id="projectId"
      :project-title="projectTitle"
      :models="models"
      :runner-efforts="runnerEfforts"
      @changed="handleChanged"
      @close="projectId = null"
    />
    <span class="wb-topbar__spacer" />
    <WbToolbar class="wb-topbar__toolbar app-no-drag" :aria-label="t('workbenchPanels.toolbar')">
      <div :id="wbTopbarPanelsText" class="wb-topbar__panels" data-testid="workbench-topbar-panels" />
      <div :id="topbarBellId" class="wb-topbar__panels" />
      <div :id="topbarOpenId" class="wb-topbar__panels" />
    </WbToolbar>
  </div>
</template>

<style scoped>
.wb-topbar {
  flex: 1;
  font-family: var(--font-body,system-ui,sans-serif);
  gap: 8px;
  height: 100%;
}

.wb-topbar,
.wb-topbar__title {
  align-items: center;
  display: flex;
  min-width: 0;
}

.wb-topbar__title {
  gap: 6px;
}

.wb-topbar__anchor {
  align-items: center;
  display: flex;
  min-width: 0;
  position: relative;
}

.wb-topbar__trigger {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-0);
  cursor: pointer;
  display: inline-flex;
  font: 500 var(--wb-text-sm)/1.3 var(--font-body,system-ui,sans-serif);
  gap: 4px;
  height: var(--wb-h-md);
  max-width: min(520px,50vw);
  min-width: 0;
  padding: 0 8px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-topbar__trigger.is-chev {
  flex-shrink: 0;
  justify-content: center;
  min-width: var(--wb-h-md);
  padding: 0 4px;
}

.wb-topbar__name {
  cursor: text;
  padding-right: 6px;
}

.wb-topbar__trigger:hover:not(:disabled) {
  background: var(--wb-bg-hover);
}

.wb-topbar__trigger:disabled {
  color: var(--wb-fg-2);
  cursor: default;
}

.wb-topbar__trigger:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-topbar__text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-topbar__chev {
  color: var(--wb-fg-2);
  flex-shrink: 0;
}

.wb-topbar__item-label {
  flex: 1;
  min-width: 0;
}

.wb-topbar__kbd {
  flex-shrink: 0;
  margin-left: auto;
}

.wb-topbar__rename {
  flex: 0 1 min(420px,45vw);
  min-width: 0;
}

.wb-topbar__rename-input {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-ring-border);
  border-radius: var(--wb-radius-sm);
  box-shadow: 0 0 0 3px var(--wb-ring-soft);
  color: var(--wb-fg-0);
  font: 500 var(--wb-text-sm)/1.3 var(--font-body,system-ui,sans-serif);
  height: var(--wb-h-sm);
  outline: none;
  padding: 0 8px;
  box-sizing: border-box;
  width: 100%;
}

.wb-topbar__spacer {
  flex: 1;
}

.wb-topbar__badge {
  flex-shrink: 0;
}

.wb-topbar__collab-badge.is-collaborator {
  background: var(--wb-collab-collaborator-bg);
  border-color: transparent;
  color: var(--wb-collab-collaborator);
}

.wb-topbar__collab-badge.is-worker {
  background: var(--wb-collab-worker-bg);
  border-color: transparent;
  color: var(--wb-collab-worker);
}

.wb-topbar__badge.is-muted {
  color: var(--wb-fg-2);
}

.wb-topbar__toolbar {
  background: transparent;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  flex-shrink: 0;
  padding: 0;
}

.wb-topbar__panels {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  min-width: 0;
}

.wb-topbar__panels :deep(.wb-toolbar-row) {
  min-height: 0;
  padding: 0;
}

.wb-topbar__panels :deep(button[aria-pressed=true]) {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

html.lite .wb-topbar__trigger {
  transition: none;
}

@media (prefers-reduced-motion:reduce) {
  .wb-topbar__trigger {
    transition: none;
  }
}

@media (max-width:639px) {
  .wb-topbar__trigger {
    max-width: 45vw;
  }
}
</style>
