<script lang="ts">
import { ArrowUpRightIcon, CheckIcon, ChevronRightIcon, CodeXmlIcon, CopyIcon, ExternalLinkIcon, FileIcon, FileImageIcon, FileJsonIcon, FileTextIcon, FileVideoIcon, FolderOpenIcon, GitBranchIcon, XIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, ref, shallowRef, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbScrollArea from "@/shared/WbScrollArea.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import WbEmpty from "@/shared/WbEmpty.vue";
import WbMeter from "@/shared/WbMeter.vue";
import { fn_Kr } from "@/workbench/lib/newSessionDraft.js";
import { createWorkbenchFetch } from "@/ssh/lib/sshApi.js";
import { absolutePath, finishedFiles, pathInside } from "@/workbench/lib/fileLinks.js";
import { sentPaths } from "@/workbench/lib/shownFiles.js";
import McpSessionNotice from "@/workbench/McpSessionNotice.vue";
import MemoryFiles, { memoryFilesOf } from "@/workbench/MemoryFiles.vue";
import WorkbenchBackgroundTasks from "@/workbench/WorkbenchBackgroundTasks.vue";

const fn_Zs = arg => typeof arg == 'number' && Number.isSafeInteger(arg) && arg >= 0 ? arg : null;
function fn_xw(sessionId, arg) {
  return !arg || arg.sessionId !== sessionId ? null : {
    sessionId,
    status: arg.status,
    branch: typeof arg.branch == 'string' && arg.branch ? arg.branch : null,
    files: fn_Zs(arg.files),
    additions: fn_Zs(arg.additions),
    deletions: fn_Zs(arg.deletions)
  };
}
function fn_zl(arg) {
  const value = arg.replace(/[\\/]+$/, ''),
    value2 = Math.max(value.lastIndexOf('/'), value.lastIndexOf('\\'));
  return value2 >= 0 ? value.slice(value2 + 1) : value;
}
function fn_Cw(arg, arg2) {
  const set21 = new Set();
  for (const subagent of arg.subagents) {
    if (subagent.status === 'running') {
      set21.add(subagent.taskId);
    }
  }
  for (const backgroundTask of arg.backgroundTasks) {
    if (['running', 'pending', 'starting', 'queued'].includes(backgroundTask.status)) {
      set21.add(backgroundTask.taskId);
    }
  }
  const percent = arg.context?.percent;
  return {
    started: arg.transcript.some(item => item.type === 'user'),
    cwd: arg.cwd,
    environment: arg.cwd ? fn_zl(arg.cwd) || arg.cwd : null,
    additionalDirectories: arg.additionalDirectories,
    changes: fn_xw(arg.id, arg2),
    running: set21.size,
    contextPercent: typeof percent == 'number' && Number.isFinite(percent) && percent >= 0 ? percent : null,
    usedTokens: fn_Zs(arg.context?.usedTokens),
    contextWindow: fn_Zs(arg.context?.contextWindow),
    archived: arg.state === 'archived',
    error: arg.lastError
  };
}
const const_Sw2 = {
  Write: 'file_path',
  Edit: 'file_path',
  MultiEdit: 'file_path',
  NotebookEdit: 'notebook_path'
};
const const_Iw = {
  md: 'text',
  mdx: 'text',
  txt: 'text',
  rst: 'text',
  log: 'text',
  csv: 'data',
  tsv: 'data',
  json: 'data',
  jsonl: 'data',
  yaml: 'data',
  yml: 'data',
  toml: 'data',
  xml: 'data',
  ini: 'data',
  env: 'data',
  png: 'image',
  jpg: 'image',
  jpeg: 'image',
  gif: 'image',
  webp: 'image',
  svg: 'image',
  bmp: 'image',
  ico: 'image',
  avif: 'image',
  mp4: 'video',
  webm: 'video',
  mov: 'video',
  ogv: 'video',
  m4v: 'video',
  pdf: 'pdf'
};
const set3 = new Set(['ts', 'tsx', 'js', 'jsx', 'mjs', 'cjs', 'vue', 'svelte', 'html', 'htm', 'css', 'scss', 'less', 'py', 'rb', 'go', 'rs', 'java', 'kt', 'swift', 'c', 'h', 'cc', 'cpp', 'hpp', 'cs', 'php', 'sh', 'bash', 'zsh', 'ps1', 'bat', 'cmd', 'sql', 'lua', 'dart', 'ipynb']);
function fn_Ew(arg) {
  const lowerCase = fn_zl(arg).toLowerCase(),
    value = lowerCase.lastIndexOf('.'),
    value2 = value > 0 ? lowerCase.slice(value + 1) : '';
  return set3.has(value2) ? 'code' : const_Iw[value2] ?? 'file';
}
function fn_Rw2(arg) {
  const set21 = new Set(),
    list = [];
  for (let value = arg.transcript.length - 1; value >= 0; value--) {
    const value2 = arg.transcript[value];
    if (value2.type !== 'tool') continue;
    const value3 = const_Sw2[value2.name];
    if (!value3 || value2.status !== 'ok' || value2.result?.isError) continue;
    const value4 = value2.input?.[value3];
    if (typeof value4 != 'string' || !value4.trim()) continue;
    const path = value4.trim(),
      lowerCase = path.replace(/\\/g, '/').toLowerCase();
    if (!set21.has(lowerCase)) {
      set21.add(lowerCase);
      list.push({
        path,
        name: fn_zl(path) || path,
        kind: fn_Ew(path),
        toolUseId: value2.id
      });
    }
  }
  return list;
}
</script>

<script setup lang="ts">
const props = defineProps({
  session: {},
  changes: {},
  loading: {
    type: Boolean
  },
  available: {
    default: () => []
  },
  outputLimit: {
    default: 5
  },
  drawer: {
    type: Boolean,
    default: false
  },
  environmentName: {
    default: null
  }
});
const emit = defineEmits(['close', 'open', 'context', 'openPath', 'openMemory', 'initMemory', 'memory']);
const {
  t,
  n: value
} = useI18n();
const anchoredToast = useAnchoredToast();
const computedValue = computed(() => fn_Cw(props.session, props.changes));
// Files a script or command wrote are not in the tool calls: they are looked up when a turn has ended.
const finished = shallowRef([]);
let lookup = 0;
const request = createWorkbenchFetch();
const folder = computed(() => props.session.cwd ?? props.session.ownFolder ?? null);
watch([() => props.session.id, folder, () => props.session.turnId, () => props.session.state, () => props.session.turnId ? 0 : props.session.transcript.length], async ([sessionId, cwd, turnId], [previous]) => {
  if (previous !== sessionId) finished.value = [];
  if (!cwd || turnId || props.session.sshEnvironmentId) return;
  const count = ++lookup;
  const get = async path => {
    const result = await request('GET', `/files/${path}&sessionId=${encodeURIComponent(sessionId)}`);
    return result.ok ? result.data : null;
  };
  const files = await finishedFiles({ transcript: props.session.transcript, cwd, noFolder: props.session.noFolder === true, get }).catch(() => null);
  if (files && count === lookup) finished.value = files;
}, {
  immediate: true
});
const computedValue2 = computed(() => {
  const cwd = folder.value;
  const key = path => {
    const inside = pathInside(cwd, path);
    return (inside === null ? path : absolutePath(cwd, inside)).replace(/\\/g, '/').toLowerCase();
  };
  const paths = [...new Map([...sentPaths(props.session), ...finished.value].map(path => [key(path), path])).values()];
  const listed = new Set(paths.map(key));
  return [...paths.map(path => ({
    path,
    name: fn_zl(path),
    kind: fn_Ew(path)
  })), ...fn_Rw2(props.session).filter(item => !listed.has(key(item.path)))];
});
const state2 = ref(false);
const computedValue3 = computed(() => state2.value ? computedValue2.value : computedValue2.value.slice(0, props.outputLimit));
const computedValue4 = computed(() => props.session.subagents.length > 0 || props.session.backgroundTasks.length > 0);
const open = ref(false);
// The files that tell Claude how to work here. Unknown until the engine has said which it loaded.
const instructions = computed(() => Array.isArray(props.session.engine?.memoryFiles) ? memoryFilesOf(props.session).length : null);
const instructionsOpen = ref(false);
const open2 = ref(true);
const open3 = ref(true);
const state3 = ref(null);
const copyPathBtnRef = ref(null);
let value2 = null;
const computedValue5 = computed(() => fn_Kr(props.session.context));
const value3 = computed(() => computedValue.value.contextPercent == null ? 0 : Math.min(100, Math.max(0, computedValue.value.contextPercent)));
const valueText = computed(() => {
  const contextPercent = computedValue.value.contextPercent;
  return contextPercent == null ? '--' : `${value(contextPercent >= 10 ? Math.round(contextPercent) : Math.round(contextPercent * 10) / 10)}%`;
});
const value4 = {
  code: CodeXmlIcon,
  text: FileTextIcon,
  data: FileJsonIcon,
  image: FileImageIcon,
  video: FileVideoIcon,
  pdf: FileTextIcon,
  file: FileIcon
};
async function handleClick() {
  if (computedValue.value.cwd) {
    if (value2) {
      clearTimeout(value2);
    }
    try {
      await navigator.clipboard?.writeText(computedValue.value.cwd);
      state3.value = 'ok';
      if (copyPathBtnRef.value) {
        anchoredToast.show(copyPathBtnRef.value, t('workbenchPanels.copied'));
      }
    } catch {
      state3.value = 'error';
    }
    value2 = setTimeout(() => {
      state3.value = null;
    }, 2000);
  }
}
function fn(path) {
  const workbench = globalThis.window?.studioDesktop?.workbench;
  if (typeof workbench?.openIn == 'function') {
    workbench.openIn({
      action: 'reveal',
      sessionId: props.session.id,
      path
    }).catch(() => null).then(result => {
      if (!result?.ok) emit('openPath', path);
    });
    return;
  }
  emit('openPath', path);
}
onBeforeUnmount(() => {
  if (value2) {
    clearTimeout(value2);
  }
});
</script>

<template>
  <section
    class="wb-details"
    :class="{ 'is-drawer': drawer }"
    :aria-label="t('workbenchPanels.details')"
    :aria-busy="loading"
  >
    <header v-if="drawer" class="wb-details-drawer-head">
      <h2 class="wb-details-drawer-title" tabindex="-1" data-details-heading="">{{ t('workbenchPanels.details') }}</h2>
      <WbTooltip :text="t('workbenchPanels.dismiss')">
        <button
          type="button"
          class="wb-details-close"
          data-testid="details-drawer-close"
          :aria-label="t('workbenchPanels.dismiss')"
          @click="emit('close')"
        >
          <XIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
        </button>
      </WbTooltip>
    </header>
    <h2 v-else class="wb-sr-only" tabindex="-1" data-details-heading="">{{ t('workbenchPanels.details') }}</h2>
    <div v-if="loading" class="wb-sections" role="status">
      <div v-for="item in 4" :key="item" class="wb-section">
        <WbSkeleton height="12px" :width="`${42 + item * 12}%`" />
      </div>
      <span class="wb-sr-only">{{ t('workbenchPanels.loading') }}</span>
    </div>
    <div v-else-if="!computedValue.started" class="wb-details-empty">
      <WbEmpty variant="compact" :description="t('workbenchPanels.notStarted')" />
    </div>
    <WbScrollArea v-else scroll-fade="" class="wb-sections">
      <p v-if="computedValue.archived" class="note">{{ t('workbenchPanels.archived') }}</p>
      <div class="wb-section" data-detail-section="environment">
        <WbCollapsible v-model:open="open">
          <div v-if="open" class="wb-env" data-detail-environment="">
            <div class="wb-path-row">
              <span class="wb-path" :title="computedValue.cwd ?? undefined">{{ computedValue.cwd ?? t('workbenchPanels.unknown') }}</span>
              <WbTooltip :text="state3 === 'ok' ? t('workbenchPanels.copied') : t('workbenchPanels.copyPath')">
                <span class="wb-icon-wrap">
                  <button
                    ref_key="copyPathBtnRef"
                    ref="copyPathBtnRef"
                    type="button"
                    class="icon"
                    :disabled="!computedValue.cwd"
                    :aria-label="t('workbenchPanels.copyPath')"
                    @click="handleClick"
                  >
                    <CheckIcon v-if="state3 === 'ok'" :size="14" :stroke-width="1.75" aria-hidden="true" />
                    <CopyIcon v-else :size="14" :stroke-width="1.75" aria-hidden="true" />
                  </button>
                </span>
              </WbTooltip>
            </div>
            <span
              v-for="title in computedValue.additionalDirectories"
              :key="title"
              class="wb-path additional"
              :title="title"
            >{{ title }}</span>
            <p v-if="state3" role="status" class="note">{{ t(`workbenchPanels.${state3 === 'ok' ? 'copied' : 'copyFailed'}`) }}</p>
            <slot name="environment" :session="session" />
          </div>
          <template #trigger="{ open: open4, toggle, panelId }">
            <button
              type="button"
              class="wb-head"
              :aria-expanded="open4"
              :aria-controls="panelId"
              data-detail-toggle="environment"
              @click="toggle"
            >
              <span class="wb-label">{{ t('workbenchPanels.environment') }}</span>
              <span class="wb-env-summary">
                <WbTooltip :text="computedValue.cwd ?? ''" :disabled="!computedValue.cwd">
                  <span class="wb-value">{{ environmentName || computedValue.environment || t('workbenchPanels.unknown') }}</span>
                </WbTooltip>
                <ChevronRightIcon
                  class="wb-chevron"
                  :class="{ 'is-open': open4 }"
                  :size="14"
                  :stroke-width="1.75"
                  aria-hidden="true"
                />
              </span>
            </button>
          </template>
        </WbCollapsible>
      </div>
      <div v-if="instructions !== null" class="wb-section" data-detail-section="instructions">
        <WbCollapsible v-model:open="instructionsOpen">
          <div v-if="instructionsOpen" class="wb-env" data-detail-instructions="">
            <MemoryFiles :session="session" @open="emit('openMemory', $event)" @init="emit('initMemory')" />
          </div>
          <template #trigger="{ open: open4, toggle, panelId }">
            <button
              type="button"
              class="wb-head"
              :aria-expanded="open4"
              :aria-controls="panelId"
              data-detail-toggle="instructions"
              @click="toggle"
            >
              <span class="wb-label">{{ t('workbenchPanels.instructions') }}</span>
              <span class="wb-env-summary">
                <span class="wb-value">{{ instructions ? t('workbenchPanels.fileCount', { count: value(instructions) }) : t('workbenchPanels.noInstructions') }}</span>
                <ChevronRightIcon class="wb-chevron" :class="{ 'is-open': open4 }" :size="14" :stroke-width="1.75" aria-hidden="true" />
              </span>
            </button>
          </template>
        </WbCollapsible>
      </div>
      <div v-if="session.projectId || session.noFolder" class="wb-section" data-detail-section="memory">
        <WbTooltip :text="t('workbenchPanels.openMemory')">
          <button type="button" class="wb-head wb-head-action" data-detail-toggle="memory" @click="emit('memory')">
            <span class="wb-label">{{ t('workbenchPanels.memory') }} <ArrowUpRightIcon class="wb-action-icon" :size="13" :stroke-width="1.75" aria-hidden="true" /></span>
          </button>
        </WbTooltip>
      </div>
      <McpSessionNotice
        class="wb-section"
        data-detail-section="mcp"
        :session-id="session.id"
        :engine-ready="session.engine.ready ? session.engine : null"
        :project-id="session.projectId"
        :status="session.mcpStatus"
      />
      <div class="wb-section" data-detail-section="context">
        <WbTooltip :text="t('workbenchPanels.openContext')">
          <button
            type="button"
            class="wb-head wb-head-action"
            data-detail-toggle="context"
            @click="emit('context')"
          >
            <span class="wb-label">{{ t('workbenchPanels.context') }} <ArrowUpRightIcon class="wb-action-icon" :size="13" :stroke-width="1.75" aria-hidden="true" /></span>
            <span class="wb-value wb-context" :class="`is-${computedValue5}`">
              <span data-context-percent="">{{ valueText }}</span>
              <WbMeter
                :value="value3"
                :aria-label="t('workbenchPanels.context')"
                :value-text="valueText"
                class="wb-details-meter"
              />
            </span>
          </button>
        </WbTooltip>
      </div>
      <div v-if="computedValue.changes?.files" class="wb-section" data-detail-section="changes">
        <WbTooltip :text="t('workbenchPanels.openDiff')" :disabled="!available.includes('diff')">
          <button
            type="button"
            class="wb-head wb-head-action"
            data-detail-toggle="changes"
            :disabled="!available.includes('diff')"
            @click="emit('open', 'diff')"
          >
            <span class="wb-label">{{ t('workbenchPanels.diff') }} <ArrowUpRightIcon class="wb-action-icon" :size="13" :stroke-width="1.75" aria-hidden="true" /></span>
            <span class="wb-value wb-changes">
              <span>{{ t('workbenchPanels.fileCount', { count: value(computedValue.changes.files) }) }}</span>
              <span class="wb-added" :aria-label="`${t('workbenchPanels.added')} ${computedValue.changes.additions}`">+{{ value(computedValue.changes.additions ?? 0) }}</span>
              <span class="wb-removed" :aria-label="`${t('workbenchPanels.removed')} ${computedValue.changes.deletions}`">−{{ value(computedValue.changes.deletions ?? 0) }}</span>
            </span>
          </button>
        </WbTooltip>
        <span v-if="computedValue.changes.branch" class="wb-branch" :title="computedValue.changes.branch" data-changes-branch="">
          <GitBranchIcon :size="13" :stroke-width="1.75" aria-hidden="true" />
          <span>{{ computedValue.changes.branch }}</span>
        </span>
      </div>
      <slot name="extra" :session="session" />
      <div v-if="computedValue2.length" class="wb-section" data-detail-section="outputs">
        <WbCollapsible v-model:open="open2">
          <ul class="wb-list">
            <li v-for="item in computedValue3" :key="item.path" class="wb-output-item">
              <WbTooltip :text="item.path">
                <button type="button" class="wb-row" data-output-file="" @click="emit('openPath', item.path)">
                  <component
                    :is="value4[item.kind]"
                    class="wb-row-icon"
                    :size="16"
                    :stroke-width="1.75"
                    aria-hidden="true"
                  />
                  <span class="wb-row-name">{{ item.name }}</span>
                </button>
              </WbTooltip>
              <span class="wb-row-actions">
                <WbTooltip :text="t('workbenchPanels.openFile')">
                  <button
                    type="button"
                    class="wb-row-action"
                    :aria-label="`${t('workbenchPanels.openFile')} ${item.name}`"
                    @click.stop="emit('openPath', item.path)"
                  >
                    <ExternalLinkIcon :size="13" :stroke-width="1.75" aria-hidden="true" />
                  </button>
                </WbTooltip>
                <WbTooltip :text="t('workbenchPanels.revealFile')">
                  <button
                    type="button"
                    class="wb-row-action"
                    :aria-label="`${t('workbenchPanels.revealFile')} ${item.name}`"
                    @click.stop="fn(item.path)"
                  >
                    <FolderOpenIcon :size="13" :stroke-width="1.75" aria-hidden="true" />
                  </button>
                </WbTooltip>
              </span>
            </li>
          </ul>
          <button
            v-if="computedValue2.length > outputLimit"
            type="button"
            class="wb-more"
            data-outputs-more=""
            @click="state2 = !state2"
          >{{ t(state2 ? 'workbenchPanels.showLess' : 'workbenchPanels.showMore') }}</button>
          <template #trigger="{ open: open4, toggle, panelId }">
            <button
              type="button"
              class="wb-head wb-section-head"
              :aria-expanded="open4"
              :aria-controls="panelId"
              @click="toggle"
            >
              <h3 class="wb-title">{{ t('workbenchPanels.outputs') }}</h3>
              <ChevronRightIcon
                class="wb-chevron"
                :class="{ 'is-open': open4 }"
                :size="14"
                :stroke-width="1.75"
                aria-hidden="true"
              />
            </button>
          </template>
        </WbCollapsible>
      </div>
      <div v-if="computedValue4" class="wb-section" data-detail-section="tasks">
        <WbCollapsible v-model:open="open3">
          <slot name="tasks" :session="session">
            <WorkbenchBackgroundTasks
              :session-id="session.id"
              :subagents="session.subagents"
              :background-tasks="session.backgroundTasks"
              :readonly="computedValue.archived"
            />
          </slot>
          <template #trigger="{ open: open4, toggle, panelId }">
            <button
              type="button"
              class="wb-head wb-section-head"
              :aria-expanded="open4"
              :aria-controls="panelId"
              @click="toggle"
            >
              <h3 class="wb-title">{{ t('workbenchPanels.backgroundTasks') }}</h3>
              <ChevronRightIcon
                class="wb-chevron"
                :class="{ 'is-open': open4 }"
                :size="14"
                :stroke-width="1.75"
                aria-hidden="true"
              />
            </button>
          </template>
        </WbCollapsible>
      </div>
    </WbScrollArea>
  </section>
</template>

<style scoped>
.wb-details {
  background: var(--wb-bg-canvas);
  color: var(--wb-fg-1);
  display: flex;
  flex-direction: column;
  font-size: var(--wb-text-sm,13.5px);
  height: 100%;
  min-width: 0;
}

.wb-details.is-drawer {
  background: var(--wb-bg-surface);
}

.wb-details-drawer-head {
  align-items: center;
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  flex-shrink: 0;
  gap: 8px;
  height: 40px;
  justify-content: space-between;
  padding: 0 12px 0 20px;
}

.wb-details-drawer-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
  font-weight: 600;
  margin: 0;
}

.wb-details-close {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  height: 28px;
  justify-content: center;
  outline: none;
  padding: 0;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out),color var(--wb-dur-fast,.12s) var(--wb-ease-out);
  width: 28px;
}

.wb-details-close:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-details-close:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-details-empty {
  align-items: center;
  display: flex;
  flex: 1;
  justify-content: center;
  padding: 20px;
}

.wb-sections {
  flex: 1;
  min-height: 0;
}

.wb-sections :deep(.wb-scroll-area__content),
.wb-sections[role=status] {
  padding: 8px 0 16px;
}

.wb-section {
  animation: wb-details-in .16s var(--wb-ease-out);
  border-top: 1px solid var(--wb-border);
  margin: 0 16px;
  padding: 10px 0;
}

.note+.wb-section,
.wb-section:first-child {
  border-top: 0;
}

.wb-head {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  font: inherit;
  gap: 12px;
  justify-content: space-between;
  margin: -4px -6px;
  min-height: 30px;
  outline: none;
  padding: 4px 6px;
  text-align: left;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out);
  width: calc(100% + 12px);
}

.wb-head:hover {
  background: var(--wb-bg-hover);
}

.wb-head:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-section-head {
  margin-bottom: 4px;
}

.wb-label {
  align-items: center;
  color: var(--wb-fg-1);
  display: inline-flex;
  flex-shrink: 0;
  gap: 4px;
}

.wb-chevron {
  color: var(--wb-fg-3);
  transition: transform var(--wb-dur-fast,.12s) var(--wb-ease-out);
}

.wb-chevron.is-open,
.wb-head[aria-expanded=true] .wb-chevron {
  transform: rotate(90deg);
}

.wb-action-icon {
  color: var(--wb-fg-3);
  transition: transform var(--wb-dur-fast,.12s) var(--wb-ease-out),color var(--wb-dur-fast,.12s) var(--wb-ease-out);
}

.wb-head-action:hover .wb-action-icon {
  color: var(--wb-fg-0);
  transform: translate(1px,-1px);
}

.wb-env-summary {
  align-items: center;
  display: inline-flex;
  gap: 6px;
  max-width: 65%;
  min-width: 0;
}

.wb-value {
  color: var(--wb-fg-2);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-context {
  align-items: center;
  display: inline-flex;
  font-variant-numeric: tabular-nums;
  gap: 8px;
}

.wb-changes {
  align-items: center;
  display: inline-flex;
  font-variant-numeric: tabular-nums;
  gap: 8px;
}

.wb-added {
  color: var(--wb-diff-add-fg);
}

.wb-removed {
  color: var(--wb-diff-remove-fg);
}

.wb-branch {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  font: var(--wb-text-xs,12px)/1.5 var(--font-mono,ui-monospace,monospace);
  gap: 6px;
  margin-top: 6px;
  min-width: 0;
}

.wb-branch svg {
  flex-shrink: 0;
}

.wb-branch span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-details-meter {
  flex-shrink: 0;
  width: 34px;
}

.is-warning>span:first-child {
  color: var(--wb-warning);
}

.is-over>span:first-child {
  color: var(--wb-danger);
}

.wb-env {
  display: grid;
  gap: 6px;
  grid-template-columns: minmax(0,1fr);
  margin-top: 10px;
}

.wb-path-row {
  align-items: center;
  display: flex;
  gap: 4px;
  min-width: 0;
}

.wb-path {
  color: var(--wb-fg-2);
  display: block;
  flex: 1;
  font: var(--wb-text-xs,12px)/1.5 var(--font-mono,ui-monospace,monospace);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.additional {
  color: var(--wb-fg-3);
}

.wb-title {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12.5px);
  font-weight: 500;
  margin: 0;
}

.wb-list {
  display: grid;
  gap: 2px;
  list-style: none;
  margin: 4px 0 0;
  padding: 0;
}

.wb-output-item {
  align-items: center;
  border-radius: var(--wb-radius-sm,6px);
  display: flex;
  margin: 0 -6px;
  min-width: 0;
  position: relative;
  transition: background-color var(--wb-dur-fast,.12s) var(--wb-ease-out);
}

.wb-output-item:hover {
  background: var(--wb-bg-hover);
}

.wb-row {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  flex: 1 1 auto;
  font: inherit;
  gap: 10px;
  height: 32px;
  min-width: 0;
  outline: none;
  padding: 0 6px;
  text-align: left;
}

.wb-row:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-row-icon {
  color: var(--wb-fg-2);
  flex: 0 0 16px;
}

.wb-row-name {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-row-actions {
  align-items: center;
  display: inline-flex;
  flex-shrink: 0;
  gap: 2px;
  opacity: 0;
  padding-right: 4px;
  transition: opacity var(--wb-dur-fast,.12s) var(--wb-ease-out);
}

.wb-output-item:focus-within .wb-row-actions,
.wb-output-item:hover .wb-row-actions {
  opacity: 1;
}

.wb-row-action {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  height: 24px;
  justify-content: center;
  outline: none;
  padding: 0;
  width: 24px;
}

.wb-row-action:hover {
  background: var(--wb-bg-active);
  color: var(--wb-fg-0);
}

.wb-row-action:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-more {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-3);
  cursor: pointer;
  font: inherit;
  font-size: var(--wb-text-xs,12px);
  margin-top: 6px;
  outline: none;
  padding: 4px 2px;
  transition: color var(--wb-dur-fast,.12s) var(--wb-ease-out);
}

.wb-more:hover {
  color: var(--wb-fg-0);
}

.wb-more:focus-visible {
  box-shadow: var(--wb-ring);
}

.note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 4px 16px 0;
}

.wb-env .note {
  margin: 2px 0 0;
}

.icon,
.wb-icon-wrap {
  align-items: center;
  display: inline-flex;
}

.icon {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-fg-2);
  cursor: pointer;
  flex-shrink: 0;
  height: 24px;
  justify-content: center;
  outline: none;
  width: 24px;
}

.icon:hover:not(:disabled) {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.icon:focus-visible {
  box-shadow: var(--wb-ring);
}

.icon:disabled {
  cursor: default;
  opacity: var(--wb-disabled-opacity,.45);
}

.wb-sr-only {
  height: 1px;
  margin: -1px;
  overflow: hidden;
  padding: 0;
  position: absolute;
  width: 1px;
  clip: rect(0 0 0 0);
  border: 0;
  white-space: nowrap;
}

@keyframes wb-details-in {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion:reduce) {
  .wb-section {
    animation: none;
  }
  .wb-action-icon,
  .wb-chevron,
  .wb-details-close,
  .wb-head,
  .wb-more,
  .wb-output-item,
  .wb-row-actions {
    transition: none;
  }
}
</style>

<style>
.wb-context {
  display: inline-flex;
  position: relative;
}

.wb-context.is-embedded {
  display: block;
}
</style>
