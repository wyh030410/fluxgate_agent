<script setup lang="ts">
// Files Claude put in front of the user: pictures as they are, every other file as a card. Names and captions are text only.
import { EllipsisIcon, CopyIcon, FileArchiveIcon, FileCodeIcon, FileIcon, FileSpreadsheetIcon, FileTextIcon, FilmIcon, FolderOpenIcon, ImageIcon, PresentationIcon } from "lucide-vue-next";
import { computed, onMounted, ref, useTemplateRef } from "vue";
import { useI18n } from "vue-i18n";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbButton from "@/shared/WbButton.vue";
import WbMenu from "@/shared/WbMenu.vue";
import WbMenuItem from "@/shared/WbMenuItem.vue";
import { opensInProgram } from "@/workbench/lib/fileLinks.js";
import { fileKind, sizeText } from "@/workbench/lib/shownFiles.js";
import WorkbenchToolImages from "@/workbench/WorkbenchToolImages.vue";

const props = defineProps<{
  sent: { as?: string; title?: string | null; caption: string | null; files: any[] };
  /** Of a document: 'writing', 'edited' or null. */
  stateOf?: (path: string) => string | null;
  /** Left out where files cannot be opened. */
  open?: (path: string) => void;
  reveal?: (path: string) => Promise<boolean>;
  /** Opens an Office file in its own program; left out where that is not possible. */
  launch?: (path: string) => Promise<{ ok: boolean; error?: string } | null>;
  /** false: the file is gone; null: not known. */
  exists?: (path: string) => Promise<boolean | null>;
}>();
const { t, locale } = useI18n();
const toast = useAnchoredToast(), box = useTemplateRef<HTMLElement>("box");
const lost = ref(new Set<string>()), gone = ref(new Set<string>()), menu = ref<string | null>(null);
// The file that no program could open: the way on stays below it until the next try.
const stuck = ref<string | null>(null);
const pictures = computed(() => props.sent.files.filter((file) => file.image && !lost.value.has(file.image.attachmentId)));
const cards = computed(() => props.sent.files.filter((file) => !pictures.value.includes(file)).map((file) => ({ ...file, ...fileKind(file.name), inProgram: !!props.launch && opensInProgram(file.name), document: props.sent.as === 'document', shown: props.sent.as === 'document' && props.sent.title || file.name })));
const ICONS: Record<string, any> = {
  PDF: FileTextIcon, DOC: FileTextIcon, DOCX: FileTextIcon, MD: FileTextIcon, TXT: FileTextIcon, XLS: FileSpreadsheetIcon, XLSX: FileSpreadsheetIcon, CSV: FileSpreadsheetIcon,
  PPT: PresentationIcon, PPTX: PresentationIcon, HTML: FileCodeIcon, HTM: FileCodeIcon, ZIP: FileArchiveIcon, "7Z": FileArchiveIcon, RAR: FileArchiveIcon,
  MP4: FilmIcon, MOV: FilmIcon, WEBM: FilmIcon, PNG: ImageIcon, JPG: ImageIcon, JPEG: ImageIcon, GIF: ImageIcon, WEBP: ImageIcon, SVG: ImageIcon
};
async function look(path: string) {
  const there = await props.exists?.(path).catch(() => null);
  const next = new Set(gone.value);
  if (there === false) next.add(path); else next.delete(path);
  gone.value = next;
  return there !== false;
}
// A document has a card before it has a file.
onMounted(() => { if (props.sent.as !== "document") for (const { path } of cards.value) look(path); });
const about = (file: any) => {
  if (gone.value.has(file.path)) return t("workbenchChat.sentFiles.gone");
  if (!file.document) return [file.type, sizeText(file.size, locale.value)].filter(Boolean).join(" · ");
  const state = props.stateOf?.(file.path);
  return state ? t(`workbenchChat.sentFiles.${state}`) : file.name;
};

async function openFile(path: string) {
  if (props.sent.as === "document" || await look(path)) props.open?.(path);
}
async function revealFile(path: string, button?: EventTarget | null) {
  if (!(await props.reveal?.(path))) toast.show(button ?? box.value, t("workbenchChat.sentFiles.revealFailed"));
}
async function launchFile(path: string, button: EventTarget | null) {
  stuck.value = null;
  if (!(await look(path))) return;
  const result = await props.launch!(path);
  if (result?.ok || !(await look(path))) return;
  // Only a program that is missing has its own words; everything else ends at the folder, as before.
  if (result?.error === "OPEN_FAILED" && await props.reveal?.(path)) stuck.value = path;
  else await revealFile(path, button);
}
async function copy(path: string) {
  await navigator.clipboard.writeText(path).catch(() => {});
}
</script>

<template>
  <section ref="box" class="wb-sent" :aria-label="t('workbenchChat.sentFiles.label')" data-testid="shown-files">
    <p v-if="sent.caption" class="wb-sent__caption" data-testid="shown-files-caption">{{ sent.caption }}</p>
    <WorkbenchToolImages v-if="pictures.length" large :images="pictures.map((file) => ({ ...file.image, label: file.name }))" @missing="lost = new Set([...lost, $event])" />
    <div v-for="file in cards" :key="file.path" class="wb-sent__card" :class="{ 'is-gone': gone.has(file.path) }" data-testid="shown-file" :data-document="file.document || undefined" :data-gone="gone.has(file.path) || undefined">
      <component :is="ICONS[file.type] ?? FileIcon" class="wb-sent__icon" :size="26" :stroke-width="1.5" aria-hidden="true" />
      <div class="wb-sent__names">
        <span class="wb-sent__name" :title="file.path" data-testid="shown-file-name">{{ file.shown }}</span>
        <span class="wb-sent__about" data-testid="shown-file-about">{{ about(file) }}</span>
      </div>
      <template v-if="open && !gone.has(file.path)">
        <WbButton v-if="file.inProgram" variant="secondary" size="lg" data-testid="shown-file-open" @click="$event.detail > 1 || launchFile(file.path, $event.currentTarget)">{{ t('workbenchChat.sentFiles.open') }}</WbButton>
        <WbButton v-else-if="file.inFolder && reveal" variant="secondary" size="lg" data-testid="shown-file-open" @click="revealFile(file.path, $event.currentTarget)">{{ t('workbenchChat.sentFiles.reveal') }}</WbButton>
        <WbButton v-else variant="secondary" size="lg" data-testid="shown-file-open" @click="openFile(file.path)">{{ t('workbenchChat.sentFiles.open') }}</WbButton>
        <WbMenu :open="menu === file.path" align="end" content-class="wb-sent-menu" @update:open="menu = $event ? file.path : null">
          <template #trigger>
            <button type="button" class="wb-sent__more" :aria-label="t('workbenchChat.sentFiles.more', { name: file.name })" data-testid="shown-file-more">
              <EllipsisIcon :size="18" :stroke-width="1.75" aria-hidden="true" />
            </button>
          </template>
          <WbMenuItem v-if="reveal && (!file.inFolder || file.inProgram)" data-testid="shown-file-reveal" @select="revealFile(file.path)">
            <template #icon><FolderOpenIcon :size="15" :stroke-width="1.75" /></template>
            {{ t('workbenchChat.sentFiles.reveal') }}
          </WbMenuItem>
          <WbMenuItem data-testid="shown-file-copy" @select="copy(file.path)">
            <template #icon><CopyIcon :size="15" :stroke-width="1.75" /></template>
            {{ t('workbenchChat.sentFiles.copyPath') }}
          </WbMenuItem>
        </WbMenu>
      </template>
      <p v-if="stuck === file.path && !gone.has(file.path)" class="wb-sent__stuck" role="status" data-testid="shown-file-stuck">{{ t('workbenchChat.sentFiles.noProgram') }}</p>
    </div>
  </section>
</template>

<style scoped>
.wb-sent {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.wb-sent__caption {
  color: var(--wb-fg-1);
  line-height: 1.6;
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-sent__card {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control, var(--wb-border));
  border-radius: var(--wb-radius-lg, 12px);
  box-shadow: var(--wb-shadow-xs);
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  min-width: 0;
  padding: 12px 12px 12px 16px;
}

.wb-sent__stuck {
  color: var(--wb-fg-1);
  flex: 1 0 100%;
  font-size: var(--wb-text-sm, 13px);
  line-height: 1.5;
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-sent__icon {
  color: var(--wb-accent, var(--wb-fg-1));
  flex: none;
}

.is-gone .wb-sent__icon,
.is-gone .wb-sent__name {
  color: var(--wb-fg-2);
}

.wb-sent__names {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wb-sent__name,
.wb-sent__about {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-sent__name {
  color: var(--wb-fg-0);
  font-size: 15px;
  font-weight: 500;
  line-height: 1.45;
}

.wb-sent__about {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm, 13px);
  line-height: 1.45;
}

.wb-sent__more {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-md, 8px);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: inline-flex;
  flex: none;
  height: 36px;
  justify-content: center;
  outline: none;
  padding: 0;
  width: 36px;
}

.wb-sent__more:hover,
.wb-sent__more[data-state=open] {
  background: var(--wb-bg-hover);
  color: var(--wb-fg-0);
}

.wb-sent__more:focus-visible {
  box-shadow: var(--wb-ring);
}
</style>

<style>
.wb-sent-menu .wb-menu-item {
  min-height: 34px;
}
</style>
