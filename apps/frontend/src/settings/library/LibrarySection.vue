<script setup lang="ts">
import { ChevronDownIcon, ChevronRightIcon, PencilIcon, PlusIcon, SparklesIcon, Trash2Icon } from "lucide-vue-next";
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import ConfirmDialog from "@/shared/ConfirmDialog.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbBadge from "@/shared/WbBadge.vue";
import WbButton from "@/shared/WbButton.vue";
import WbSelect from "@/shared/WbSelect.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import { closeSettings } from "@/shared/lib/settingsDialogState.js";
import { useWithoutFolder } from "@/shared/lib/projectScope.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { isHiddenCommand } from "@/workbench/lib/slashCommands.js";
import LibraryEditor from "@/settings/library/LibraryEditor.vue";
import { libraryApi } from "@/settings/library/libraryApi.js";

const props = defineProps({
  // 'skill' or 'agent'
  kind: {
    default: 'skill'
  },
  projectId: {}
});
const emit = defineEmits(['changed']);
const {
  t
} = useI18n();
const router = useRouter();
const workbenchHost = useWorkbenchHost();
// The files describe themselves to Claude, in English and at length; the user gets one line of his language.
const describe = item => item.source === 'bundled' ? t(`slash.desc.${item.name}`) : item.description;
const text = (key, params) => t(`wbLibrary.${props.kind}.${key}`, params ?? {});
const GROUPS = ['personal', 'project', 'import', 'plugin', 'bundled', 'builtin', 'other'];
const VISIBILITIES = ['on', 'name-only', 'user-invocable-only', 'off'];

const state = ref(null);
const failed = ref(false);
const actionFailed = ref(false);
const busy = ref(null);
const editor = ref({
  open: false,
  item: null
});
const removing = ref(null);
const withoutFolder = useWithoutFolder(() => props.projectId);
const project = computed(() => withoutFolder.value ? null : state.value?.project ?? null);
const where = computed(() => workbenchHost.activeSessionId.value ? {
  sessionId: workbenchHost.activeSessionId.value
} : props.projectId ? {
  projectId: props.projectId
} : {});
let run = 0;
async function load() {
  const id = ++run;
  failed.value = false;
  try {
    const value = await libraryApi.list(where.value);
    if (id === run) state.value = value;
  } catch {
    if (id === run) failed.value = true;
  }
}
onMounted(load);
watch(() => JSON.stringify(where.value), load);
// Long, and seldom of interest.
const builtinOpen = ref(false);
const shown = item => (props.kind === 'agent') === (item.kind === 'agent') && !(['builtin', 'other'].includes(item.source) && isHiddenCommand(item.name));
const groups = computed(() => GROUPS.map(source => ({
  source,
  items: (state.value?.items ?? []).filter(item => item.source === source && shown(item))
})).filter(group => group.items.length));
const options = computed(() => VISIBILITIES.map(value => ({
  value,
  label: t(`wbLibrary.visibility.${value}`),
  description: t(`wbLibrary.visibilityHint.${value}`)
})));
const reference = item => ({
  kind: item.kind,
  scope: item.source,
  id: item.id
});
async function act(name, step) {
  busy.value = name;
  actionFailed.value = false;
  try {
    await step();
    emit('changed');
  } catch {
    actionFailed.value = true;
  } finally {
    await load();
    busy.value = null;
  }
}
const setVisibility = (item, value) => act(item.name, () => libraryApi.setVisibility(item.name, value));
async function remove() {
  const item = removing.value;
  await act(item.name, () => libraryApi.remove(where.value, reference(item)));
  removing.value = null;
}
function saved() {
  editor.value.open = false;
  load();
  emit('changed');
}
/** A new session with a prepared request; the user completes and sends it. */
async function createWithClaude() {
  if (router.currentRoute.value.path !== '/workbench' && !router.currentRoute.value.path.startsWith('/workbench/')) await router.push('/workbench');
  closeSettings();
  await nextTick();
  window.dispatchEvent(new CustomEvent('workbench:compose', {
    detail: {
      text: text('prompt'),
      projectId: withoutFolder.value ? null : props.projectId ?? null
    }
  }));
}
</script>

<template>
  <section class="wb-library" :aria-label="text('title')" :data-testid="`wb-library-${kind}`">
    <header class="wb-library-head">
      <div class="wb-library-head-text">
        <h3>{{ text('title') }}</h3>
        <p class="wb-mcp-note">{{ text('desc') }}</p>
      </div>
      <div class="wb-library-actions">
        <WbButton variant="outline" size="sm" data-testid="wb-library-with-claude" @click="createWithClaude">
          <SparklesIcon :size="14" :stroke-width="1.75" />
          <span>{{ t('wbLibrary.withClaude') }}</span>
        </WbButton>
        <WbButton
          variant="default"
          size="sm"
          data-testid="wb-library-new"
          :disabled="!state || (state.restricted && !project)"
          @click="editor = { open: true, item: null }"
        >
          <PlusIcon :size="14" :stroke-width="1.75" />
          <span>{{ text('create') }}</span>
        </WbButton>
      </div>
    </header>
    <WbAlert v-if="failed" variant="danger" :title="t('workbench.ext.mcp.loadFailed')">
      <template #action>
        <WbButton variant="outline" size="sm" @click="load">{{ t('workbench.ext.mcp.retry') }}</WbButton>
      </template>
    </WbAlert>
    <WbSkeleton v-else-if="!state" height="56px" />
    <WbAlert v-if="actionFailed" variant="danger" :description="t('wbLibrary.actionFailed')" />
    <WbAlert v-if="state?.restricted" variant="warning" :description="t('wbLibrary.restricted')" />
    <p v-if="state && !groups.length" class="wb-library-empty wb-mcp-note">{{ text('empty') }}</p>
    <div
      v-for="group in groups"
      :key="group.source"
      class="wb-library-group"
      :data-library-group="group.source"
    >
      <h4 v-if="group.source === 'builtin'">
        <button
          type="button"
          class="wb-library-toggle"
          data-testid="wb-library-builtin"
          :aria-expanded="builtinOpen"
          @click="builtinOpen = !builtinOpen"
        >
          <ChevronDownIcon v-if="builtinOpen" :size="14" :stroke-width="1.75" aria-hidden="true" />
          <ChevronRightIcon v-else :size="14" :stroke-width="1.75" aria-hidden="true" />
          <span>{{ t('wbLibrary.source.builtin') }}</span>
          <span class="wb-library-count">{{ group.items.length }}</span>
        </button>
      </h4>
      <h4 v-else>{{ t(`wbLibrary.source.${group.source}`) }}</h4>
      <p v-if="group.source === 'project' && !state.project?.trusted" class="wb-mcp-note">{{ t('wbLibrary.untrusted') }}</p>
      <ul v-if="group.source !== 'builtin' || builtinOpen" class="wb-mcp-list">
        <li
          v-for="item in group.items"
          :key="`${item.kind}:${item.name}:${item.from}`"
          class="wb-mcp-row"
          :class="{ 'is-off': item.visibility === 'off' }"
          :data-library-item="item.name"
        >
          <div class="wb-mcp-row-main">
            <div class="wb-mcp-row-title">
              <span class="wb-mcp-name">{{ kind === 'agent' ? item.name : `/${item.name}` }}</span>
              <WbBadge v-if="item.kind === 'command'" variant="secondary" size="sm">{{ t('wbLibrary.command') }}</WbBadge>
            </div>
            <div v-if="describe(item)" class="wb-library-desc wb-mcp-note" :title="describe(item)">{{ describe(item) }}</div>
            <div v-if="item.from" class="wb-mcp-target wb-mcp-mono" :title="item.from">{{ item.from }}</div>
          </div>
          <div class="wb-mcp-row-actions">
            <template v-if="item.editable">
              <WbTooltip :text="t('workbench.ext.mcp.edit')">
                <WbButton
                  variant="ghost"
                  size="icon-sm"
                  data-testid="wb-library-edit"
                  :aria-label="`${t('workbench.ext.mcp.edit')} ${item.name}`"
                  @click="editor = { open: true, item }"
                >
                  <PencilIcon :size="15" :stroke-width="1.75" />
                </WbButton>
              </WbTooltip>
              <WbTooltip :text="t('common.delete')">
                <WbButton
                  variant="ghost"
                  size="icon-sm"
                  data-testid="wb-library-remove"
                  :aria-label="`${t('common.delete')} ${item.name}`"
                  @click="removing = item"
                >
                  <Trash2Icon :size="15" :stroke-width="1.75" />
                </WbButton>
              </WbTooltip>
            </template>
            <WbSelect
              v-if="item.switchable"
              size="sm"
              class="wb-library-visibility"
              :model-value="item.visibility"
              :options="options"
              :disabled="busy !== null"
              :aria-label="t('wbLibrary.visibilityOf', { name: item.name })"
              data-testid="wb-library-visibility"
              content-test-id="wb-library-visibility-menu"
              @update:modelValue="setVisibility(item, $event)"
            />
          </div>
        </li>
      </ul>
    </div>
    <LibraryEditor
      :open="editor.open"
      :kind="kind"
      :item="editor.item"
      :where="where"
      :project="project"
      :personal="!state?.restricted"
      @close="editor.open = false"
      @saved="saved"
    />
    <ConfirmDialog
      :open="!!removing"
      :title="text('removeTitle')"
      :message="removing ? text(removing.source === 'project' ? 'removeProject' : 'removePersonal', { name: removing.name }) : ''"
      :confirm-text="t('common.delete')"
      :loading="busy !== null"
      @cancel="removing = null"
      @confirm="remove"
    />
  </section>
</template>

<style scoped>
.wb-library,
.wb-library-group {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.wb-library {
  gap: 16px;
}

.wb-library-group {
  gap: 6px;
}

.wb-library-toggle {
  align-items: center;
  background: none;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: inherit;
  cursor: pointer;
  display: inline-flex;
  font: inherit;
  gap: 6px;
  padding: 2px 6px 2px 0;
}

.wb-library-toggle:focus-visible {
  box-shadow: var(--wb-ring);
  outline: none;
}

.wb-library-count {
  color: var(--wb-fg-3);
  font-weight: 400;
}

.wb-library-head {
  align-items: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: space-between;
}

.wb-library-head-text {
  flex: 1 1 280px;
  min-width: 0;
}

.wb-library-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.wb-library h3 {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  line-height: 1.4;
  margin: 0 0 4px;
}

.wb-library h4 {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  font-weight: 600;
  line-height: 1.4;
  margin: 0;
}

.wb-library p {
  margin: 0;
}

.wb-library-desc {
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  display: -webkit-box;
  overflow: hidden;
  overflow-wrap: anywhere;
}

.wb-library-visibility {
  width: 150px;
}

.wb-library-empty {
  background: var(--wb-bg-subtle);
  border: 1px dashed var(--wb-border);
  border-radius: var(--wb-radius-lg);
  padding: 14px 16px;
}
</style>
