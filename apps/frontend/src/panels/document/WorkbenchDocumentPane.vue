<script setup lang="ts">
// A document beside the conversation (create_document): Claude and the user write in the same Markdown file. What the user
// types is saved after a second; what Claude writes appears while it is written.
import { BoldIcon, ChevronDownIcon, FolderOpenIcon, HeadingIcon, ItalicIcon, LinkIcon, ListChecksIcon, ListIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, reactive, ref, shallowRef, useTemplateRef, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import { drafts, fn_vs } from "@/shared/lib/sessionFiles.js";
import WbAlert from "@/shared/WbAlert.vue";
import WbButton from "@/shared/WbButton.vue";
import WbMenu from "@/shared/WbMenu.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import { fn_xs } from "@/panels/files/lib/fileEditorState.js";
import { absolutePath, pathInside } from "@/workbench/lib/fileLinks.js";
import DocumentEditor from "@/panels/document/DocumentEditor.vue";
import { openCell, settleCell, takeCell } from "@/panels/document/lib/livePreview.js";
import { mergeText } from "@/panels/document/lib/textChange.js";
import { isMac } from "@/ui/groups/lib/composerFocus.js";
import PaneEmpty from "@/workbench/PaneEmpty.vue";

const LOOK_MS = 2000;
const props = defineProps<{
  sessionId: string;
  projectId?: string | null;
  path: string | null;
  /** All documents of the session, { path, title }, the newest first. */
  documents: { path: string; title: string }[];
  /** What Claude writes at this moment (sessionReducer.js). */
  writing?: { toolUseId: string; path: string; text: string; partial: boolean; state: string } | null;
  active?: boolean;
  reveal?: (path: string) => Promise<boolean>;
}>();
const emit = defineEmits<{ select: [path: string]; openLink: [href: string]; dismissWriting: [toolUseId: string] }>();
const { t } = useI18n(), toast = useAnchoredToast();
const client = fn_vs({ sessionId: props.sessionId, projectId: props.projectId });
// An open table cell would go when the table is drawn anew.
const doc = fn_xs(client, { settle: () => settleCell(pane.value), observe: (state: any) => reactive(state), scope: props.sessionId, drafts, merge: mergeText });
doc.setAutoSave(true);
const state = doc.state, editor = useTemplateRef<any>("editor"), pane = useTemplateRef<HTMLElement>("pane"), listOpen = ref(false);
const place = shallowRef<{ root: string; base: string; path: string } | null>(null), failed = ref(false);
/** Claude's text as it comes; it stays until the file with it has been read. */
const coming = ref<{ id: string; text: string } | null>(null);

const same = (a?: string | null, b?: string | null) => !!a && !!b && a.replace(/\\/g, "/").toLowerCase() === b.replace(/\\/g, "/").toLowerCase();
const current = computed(() => props.documents.find((one) => same(one.path, props.path)) ?? null);
const title = computed(() => current.value?.title || props.path?.split(/[\\/]/).pop() || "");
const mine = computed(() => props.writing && same(props.writing.path, props.path) ? props.writing : null);
const unsaved = computed(() => mine.value?.state === "unsaved" && !mine.value.partial && mine.value.text ? mine.value : null);
const nothingYet = computed(() => state.error?.kind === "read" && (state.error.hint === "not_found" || state.error.status === 404));
const status = computed(() => coming.value ? "writing" : state.readOnly && state.path && !state.error ? "readOnly" : ({ dirty: "saving", saving: "saving", saved: "saved", clean: "saved", conflict: "conflict", deleted: "deleted", error: "error" } as any)[state.state]);

let opening = 0;
async function open(path: string | null) {
  const turn = ++opening;
  await leave();
  if (turn !== opening) return;
  failed.value = false;
  if (!path) { doc.close(); place.value = null; return; }
  try {
    const { roots } = await client.roots();
    if (turn !== opening) return;
    const root = roots.find((one: any) => pathInside(one.path, path));
    if (!root) throw new Error("outside of the session's folders");
    place.value = { root: root.id, base: root.path, path: pathInside(root.path, path)! };
  } catch {
    await leave();
    if (turn === opening) failed.value = true, place.value = null, doc.close();
    return;
  }
  // Typed while the folders were asked for.
  await leave();
  if (turn === opening && place.value) await doc.open(place.value.path, { root: place.value.root });
}
/** Before another file or the end of the panel: saved, or kept as a draft. */
async function leave() {
  takeCell(pane.value);
  // The user may go on typing while it is saved.
  for (let i = 0; i < 3 && doc.hasUnsavedChanges(); i++) if (!(await doc.flush())) break;
  doc.stashDraft();
}
const load = () => place.value ? state.error?.kind === "read" || !state.path ? doc.open(place.value.path, { root: place.value.root }) : doc.checkExternalChange({ force: true }) : open(props.path);
watch(() => props.path, open, { immediate: true });

let timer: any = null, shownAt = 0;
function showComing() {
  timer = null;
  shownAt = performance.now();
  if (mine.value && mine.value.state === "writing") coming.value = { id: mine.value.toolUseId, text: mine.value.text };
}
watch(mine, async (now, before) => {
  if (now?.state === "writing") {
    takeCell(pane.value);
    // What the user has typed is saved first; the backend then has Claude read it before it writes.
    if (!coming.value && doc.hasUnsavedChanges()) doc.flush();
    if (now.partial) return;
    timer ??= setTimeout(showComing, Math.max(0, 70 - (performance.now() - shownAt)));
    return;
  }
  clearTimeout(timer);
  timer = null;
  if (!before && !coming.value) return;
  await load();
  if (mine.value?.state !== "writing") coming.value = null;
}, { immediate: true });

async function keepText() {
  const text = unsaved.value;
  if (!text || !place.value) return;
  // There is a text already: a step the user can take back, saved like anything typed.
  if (!nothingYet.value) {
    if (!editor.value || state.readOnly) return;
    editor.value.replace(text.text.replace(/\r\n/g, "\n"));
    emit("dismissWriting", text.toolUseId);
    return;
  }
  const { root, path } = place.value;
  try {
    await client.write(path, text.text.replace(/\r\n/g, "\n"), state.sha256 || null, { root });
    emit("dismissWriting", text.toolUseId);
  } catch { toast.show(pane.value, t("workbenchDocument.status.error")); }
  await load();
}
async function copy(text: string, event: Event) {
  const button = event.currentTarget;
  try { await navigator.clipboard.writeText(text); } catch { return; }
  toast.show(button, t("workbenchDocument.copied"));
}
async function showInFolder(event: Event) {
  const button = event.currentTarget;
  if (!(await props.reveal?.(props.path!))) toast.show(button, t("workbenchChat.sentFiles.revealFailed"));
}
/** Pictures of the text that lie beside it. Others stay as their name: opening a document reaches no website. */
const pictures: { id: string; at: number }[] = [];
async function picture(src: string) {
  const bridge = (globalThis as any).studioDesktop?.workbench;
  if (!place.value || !bridge?.openPreview || /^([a-z][a-z\d+.-]+:|[\\/#])/i.test(src)) return null;
  const parts = place.value.path.split("/").slice(0, -1);
  for (const part of decodeURI(src).replace(/\\/g, "/").split("/")) if (part === "..") { if (!parts.length) return null; parts.pop(); } else if (part && part !== ".") parts.push(part);
  const got = await bridge.openPreview({ workspaceRoot: place.value.base, targetPath: absolutePath(place.value.base, parts.join("/")), sessionId: props.sessionId, projectId: props.projectId ?? null, remoteRestricted: false, disableScripts: true });
  if (!got?.ok) return null;
  pictures.push({ id: got.handleId, at: Date.now() });
  return got.kind === "image" ? got.url : null;
}

function look() {
  if (props.active === false || document.visibilityState === "hidden" || coming.value || !place.value) return;
  const { path, root } = place.value;
  // Loading it again would clear what is shown, so first a look whether it is there.
  if (nothingYet.value) client.probe(path, { root }).then((file: any) => { if (file.exists && nothingYet.value && place.value?.path === path) load(); }, () => {});
  // A table drawn anew would take the cell away under the user's hands.
  else if (!openCell(pane.value)) doc.checkExternalChange();
}
let clock: any;
function closing(event: BeforeUnloadEvent) {
  takeCell(pane.value);
  if (!doc.hasUnsavedChanges()) return;
  doc.stashDraft();
  if (state.state !== "conflict" && state.state !== "deleted") doc.flush();
  event.preventDefault();
}
onMounted(() => { clock = setInterval(look, LOOK_MS); window.addEventListener("beforeunload", closing); });
onBeforeUnmount(() => {
  clearInterval(clock);
  clearTimeout(timer);
  window.removeEventListener("beforeunload", closing);
  leave().finally(() => doc.dispose());
  for (const { id } of pictures) (globalThis as any).studioDesktop?.workbench?.revokePreview?.(id)?.catch?.(() => {});
});
defineExpose({
  /** Everything typed is on disk; false when it could not be saved. */
  flush: () => (takeCell(pane.value), doc.hasUnsavedChanges()) ? doc.flush() : Promise.resolve(true),
  look,
  // Nothing is lost by closing: what cannot be saved stays as a draft and is there again.
  canClose: async () => (await leave(), true)
});

const TOOLS = [["heading", HeadingIcon], ["bold", BoldIcon], ["italic", ItalicIcon], ["bullets", ListIcon], ["tasks", ListChecksIcon], ["link", LinkIcon]] as const;
</script>

<template>
  <section ref="pane" class="wb-docpane" :aria-label="title || t('workbenchPanels.document')" data-testid="workbench-document-pane">
    <PaneEmpty v-if="!path" art="files" :title="t('workbenchDocument.none')" />
    <template v-else>
      <header class="wb-docpane__head">
        <div class="wb-docpane__names">
          <WbMenu v-if="documents.length > 1" v-model:open="listOpen" align="start" :aria-label="t('workbenchDocument.others')">
            <template #trigger>
              <button type="button" class="wb-docpane__title is-button" :title="path" data-testid="document-title">
                <span>{{ title }}</span><ChevronDownIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
              </button>
            </template>
            <WbMenuItem v-for="one in documents" :key="one.path" data-testid="document-other" @select="emit('select', one.path)">{{ one.title }}</WbMenuItem>
          </WbMenu>
          <span v-else class="wb-docpane__title" :title="path" data-testid="document-title"><span>{{ title }}</span></span>
          <span class="wb-docpane__status" :class="`is-${status}`" role="status" aria-live="polite" data-testid="document-status">{{ status && (state.path && !state.loading && !nothingYet || coming) ? t(`workbenchDocument.status.${status}`) : '' }}</span>
        </div>
        <div class="wb-docpane__tools" role="toolbar" :aria-label="t('workbenchDocument.tools.label')">
          <template v-if="state.path && !state.readOnly && !coming">
            <WbTooltip v-for="[kind, icon] in TOOLS" :key="kind" :text="t(`workbenchDocument.tools.${kind}`, { mod: isMac() ? '⌘' : 'Ctrl+' })" side="bottom">
              <button type="button" class="wb-docpane__tool" :aria-label="t(`workbenchDocument.tools.${kind}`, { mod: isMac() ? '⌘' : 'Ctrl+' })" :data-tool="kind" @mousedown.prevent="" @click="editor?.format(kind)">
                <component :is="icon" :size="18" :stroke-width="1.75" aria-hidden="true" />
              </button>
            </WbTooltip>
          </template>
          <WbTooltip v-if="reveal && !nothingYet && !failed" :text="t('workbenchChat.sentFiles.reveal')" side="bottom">
            <button type="button" class="wb-docpane__tool" :aria-label="t('workbenchChat.sentFiles.reveal')" data-tool="reveal" @click="showInFolder"><FolderOpenIcon :size="18" :stroke-width="1.75" aria-hidden="true" /></button>
          </WbTooltip>
        </div>
      </header>

      <WbAlert v-if="unsaved && !coming" class="wb-docpane__bar" variant="warning" :description="t('workbenchDocument.unsaved')" data-testid="document-unsaved">
        <template #action>
          <WbButton v-if="nothingYet || !state.readOnly" size="sm" variant="default" data-testid="document-keep-text" @click="keepText">{{ t(nothingYet ? 'workbenchDocument.saveIt' : 'workbenchDocument.replaceIt') }}</WbButton>
          <WbButton size="sm" variant="outline" @click="copy(unsaved.text, $event)">{{ t('workbenchDocument.copyText') }}</WbButton>
          <WbButton size="sm" variant="ghost" @click="emit('dismissWriting', unsaved.toolUseId)">{{ t('workbenchDocument.dropIt') }}</WbButton>
        </template>
      </WbAlert>
      <WbAlert v-else-if="state.state === 'conflict'" class="wb-docpane__bar" variant="warning" :description="t('workbenchDocument.conflict')" data-testid="document-conflict">
        <template #action>
          <WbButton size="sm" variant="default" data-testid="document-mine" @click="doc.resolveConflict('override')">{{ t('workbenchDocument.keepMine') }}</WbButton>
          <WbButton size="sm" variant="outline" :disabled="!state.external" data-testid="document-theirs" @click="doc.resolveConflict('discard')">{{ t('workbenchDocument.takeTheirs') }}</WbButton>
          <WbButton size="sm" variant="ghost" @click="copy(state.content, $event)">{{ t('workbenchDocument.copyMine') }}</WbButton>
        </template>
      </WbAlert>
      <WbAlert v-else-if="state.state === 'deleted'" class="wb-docpane__bar" variant="warning" :description="t('workbenchDocument.deleted')" data-testid="document-deleted">
        <template #action><WbButton size="sm" variant="default" @click="doc.resolveConflict('recreate')">{{ t('workbenchDocument.recreate') }}</WbButton></template>
      </WbAlert>
      <WbAlert v-else-if="state.error?.kind === 'write'" class="wb-docpane__bar" variant="danger" :description="t('workbenchDocument.saveFailed')" data-testid="document-error">
        <template #action><WbButton size="sm" variant="default" @click="doc.save()">{{ t('workbenchFiles.retry') }}</WbButton></template>
      </WbAlert>

      <DocumentEditor v-if="coming" key="coming" :model-value="coming.text" :label="title" read-only follow data-testid="document-coming" @open-link="emit('openLink', $event)" />
      <div v-else-if="unsaved && nothingYet" class="wb-docpane__rest"><DocumentEditor key="unsaved" :model-value="unsaved.text" :label="title" read-only @open-link="emit('openLink', $event)" /></div>
      <PaneEmpty v-else-if="nothingYet" art="files" :title="t('workbenchDocument.empty')" data-testid="document-empty" />
      <PaneEmpty v-else-if="failed || state.error?.kind === 'read'" art="files" :title="t('workbenchDocument.unreadable')">
        <template #action><WbButton size="sm" variant="outline" @click="load()">{{ t('workbenchFiles.retry') }}</WbButton></template>
      </PaneEmpty>
      <div v-else-if="state.loading || !state.path" class="wb-docpane__loading"><WbSkeleton v-for="item in 7" :key="item" :width="`${35 + item * 37 % 55}%`" height="15px" /></div>
      <DocumentEditor
        v-else
        ref="editor"
        :key="`${state.root}:${state.path}`"
        :model-value="state.content"
        :label="title"
        :read-only="state.readOnly"
        :picture="picture"
        data-testid="document-editor"
        @update:model-value="doc.edit($event)"
        @save="doc.flush()"
        @open-link="emit('openLink', $event)"
      />
    </template>
  </section>
</template>

<style scoped>
.wb-docpane {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  min-width: 0;
}

.wb-docpane__head {
  align-items: center;
  border-bottom: 1px solid var(--wb-border);
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  min-height: 48px;
  padding: 6px 12px 6px 18px;
}

.wb-docpane__names {
  align-items: baseline;
  display: flex;
  flex: 1 1 180px;
  gap: 12px;
  min-width: 0;
}

.wb-docpane__title {
  align-items: center;
  color: var(--wb-fg-0);
  display: inline-flex;
  font-size: 15px;
  font-weight: 600;
  gap: 4px;
  min-width: 0;
}

.wb-docpane__title > span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-docpane__title.is-button {
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-md, 8px);
  cursor: pointer;
  font-family: inherit;
  margin-left: -8px;
  outline: none;
  padding: 6px 8px;
}

.wb-docpane__status {
  color: var(--wb-fg-2);
  flex: none;
  font-size: var(--wb-text-sm, 13px);
}

.wb-docpane__status.is-writing {
  color: var(--wb-accent, var(--wb-fg-1));
}

.wb-docpane__tools {
  display: flex;
  flex: none;
  gap: 2px;
}

.wb-docpane__tool {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-md, 8px);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: inline-flex;
  height: 34px;
  justify-content: center;
  outline: none;
  padding: 0;
  width: 34px;
}

.wb-docpane__tool:hover,
.wb-docpane__title.is-button:hover {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-docpane__tool:focus-visible,
.wb-docpane__title.is-button:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-docpane__bar {
  flex: none;
  margin: 10px 14px 0;
  width: auto;
}

.wb-docpane__rest {
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
  opacity: .75;
}

.wb-docpane__loading {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 28px 32px;
}
</style>
