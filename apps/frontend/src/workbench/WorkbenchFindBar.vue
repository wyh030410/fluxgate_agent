<script setup lang="ts">
// The find bar of a conversation (Ctrl+F). Searches the whole conversation, also rows that are not on the page.
import { ChevronDownIcon, ChevronUpIcon, SearchIcon, XIcon } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import { createFinder, rangesIn } from "@/workbench/lib/findInTranscript.js";

const props = defineProps<{ transcript: any }>();
const emit = defineEmits(["close"]);
const { t } = useI18n();
const input = ref<HTMLInputElement | null>(null);
const query = ref("");
const searched = ref("");
const matches = ref<any[]>([]);
const index = ref(-1);
const finder = createFinder((item: any) => props.transcript?.noticeText?.(item) ?? item.text ?? "");
const current = computed(() => matches.value[index.value] ?? null);
const count = computed(() => !searched.value.trim() ? "" : matches.value.length ? t("workbenchChat.find.count", { index: index.value + 1, total: matches.value.length }) : t("workbenchChat.find.none"));

let timer: any = null, frame: any = null, follow = 0, observer: MutationObserver | null = null;
const highlights = () => (globalThis.CSS as any)?.highlights;

/** Draws the marks on the rows that are on the page; within `follow` also brings the current one into view. */
function mark() {
  frame = null;
  const root: HTMLElement | null = props.transcript?.scroller() ?? null, Mark = (globalThis as any).Highlight;
  highlights()?.delete("wb-find");
  highlights()?.delete("wb-find-active");
  if (!root || !Mark || !matches.value.length) return;
  const all: Range[] = [], now = current.value;
  let active: Range | null = null;
  const ids = new Set(matches.value.map((match) => match.id));
  for (const el of root.querySelectorAll<HTMLElement>("[data-find-id]")) {
    const id = el.dataset.findId;
    if (!ids.has(id)) continue;
    const found = rangesIn(el, searched.value);
    if (now && id === now.id && found.length) active = found[Math.min(now.nth, found.length - 1)];
    for (const range of found) if (range !== active) all.push(range);
  }
  highlights()?.set("wb-find", new Mark(...all));
  if (!active) return;
  const closed = active.startContainer.parentElement?.closest<HTMLDetailsElement>("details:not([open])");
  if (closed) closed.open = true;
  highlights()?.set("wb-find-active", new Mark(active));
  if (Date.now() > follow) return;
  // A card scrolls inside of the conversation.
  for (let el = active.startContainer.parentElement; el && root.contains(el); el = el.parentElement) {
    if (el !== root && el.scrollHeight <= el.clientHeight + 1 && el.scrollWidth <= el.clientWidth + 1) continue;
    const at = active.getBoundingClientRect(), box = el.getBoundingClientRect();
    if (!at.height) break;
    if (at.top < box.top + (el === root ? 56 : 0) || at.bottom > box.bottom - (el === root ? 24 : 0)) el.scrollTop += at.top - box.top - box.height / 3;
    if (el !== root && (at.left < box.left || at.right > box.right)) el.scrollLeft += at.left - box.left - box.width / 3;
    if (el === root) break;
  }
}
function schedule() { frame ??= requestAnimationFrame(mark); }

function show() {
  const match = current.value;
  props.transcript?.setFindTarget(match ? { id: match.id, open: match.tool && match.open } : null);
  if (match) {
    follow = Date.now() + 1200;
    props.transcript?.reveal(match.id);
  }
  nextTick(schedule);
}
function search(jump: boolean) {
  const before = current.value;
  searched.value = query.value;
  matches.value = query.value.trim() ? finder.matches(props.transcript?.rows() ?? [], query.value) : [];
  // The same place while the conversation grows; for new words, the first match from the top of the view on.
  let next = before ? matches.value.findIndex((match) => match.id === before.id && match.nth === before.nth) : -1;
  if (jump) {
    const from = props.transcript?.firstVisibleRow() ?? 0;
    next = matches.value.findIndex((match) => (props.transcript?.rowOf(match.id) ?? 0) >= from);
  }
  index.value = matches.value.length ? Math.max(0, next) : -1;
  if (jump) show(); else schedule();
}
function step(by: number) {
  if (timer) { clearTimeout(timer); timer = null; search(true); return; }
  if (!matches.value.length) return;
  index.value = (index.value + by + matches.value.length) % matches.value.length;
  show();
}
watch(query, () => {
  clearTimeout(timer);
  timer = setTimeout(() => { timer = null; search(true); }, 120);
});
let refresh: any = null;
watch(() => props.transcript?.rows(), () => {
  if (searched.value.trim()) refresh ??= setTimeout(() => { refresh = null; if (!timer) search(false); }, 250);
});

function handleKeydown(event: KeyboardEvent) {
  if (event.isComposing || event.keyCode === 229) return;
  if (event.key === "Escape") { event.preventDefault(); event.stopPropagation(); emit("close"); return; }
  if (event.key === "Enter" && (event.target as HTMLElement).tagName === "INPUT") { event.preventDefault(); event.stopPropagation(); step(event.shiftKey ? -1 : 1); }
}
async function focus(text = "") {
  if (text) query.value = text;
  await nextTick();
  input.value?.focus();
  input.value?.select();
}
onMounted(() => {
  observer = new MutationObserver(schedule);
  const root = props.transcript?.scroller();
  if (root) observer.observe(root, { childList: true, subtree: true, characterData: true });
});
onBeforeUnmount(() => {
  clearTimeout(timer);
  clearTimeout(refresh);
  if (frame !== null) cancelAnimationFrame(frame);
  observer?.disconnect();
  highlights()?.delete("wb-find");
  highlights()?.delete("wb-find-active");
  props.transcript?.setFindTarget(null);
});
defineExpose({ focus, step });
</script>

<template>
  <div class="wb-find" role="search" :aria-label="t('workbenchChat.find.label')" data-testid="workbench-find" @keydown="handleKeydown">
    <SearchIcon class="wb-find__icon" :size="14" :stroke-width="1.75" aria-hidden="true" />
    <input
      ref="input"
      v-model="query"
      class="wb-find__input"
      type="text"
      autocomplete="off"
      spellcheck="false"
      :placeholder="t('workbenchChat.find.placeholder')"
      :aria-label="t('workbenchChat.find.label')"
      data-testid="workbench-find-input"
    >
    <span class="wb-find__count" role="status" data-testid="workbench-find-count">{{ count }}</span>
    <WbButton variant="ghost" size="icon-xs" :disabled="!matches.length" :aria-label="t('workbenchChat.find.previous')" :title="t('workbenchChat.find.previous')" data-testid="workbench-find-previous" @click="step(-1)">
      <ChevronUpIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
    </WbButton>
    <WbButton variant="ghost" size="icon-xs" :disabled="!matches.length" :aria-label="t('workbenchChat.find.next')" :title="t('workbenchChat.find.next')" data-testid="workbench-find-next" @click="step(1)">
      <ChevronDownIcon :size="15" :stroke-width="1.75" aria-hidden="true" />
    </WbButton>
    <WbButton variant="ghost" size="icon-xs" :aria-label="t('workbenchChat.find.close')" :title="t('workbenchChat.find.close')" data-testid="workbench-find-close" @click="emit('close')">
      <XIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
    </WbButton>
  </div>
</template>

<style scoped>
.wb-find {
  align-items: center;
  background: var(--wb-bg-popover);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md, 8px);
  box-shadow: var(--wb-shadow-md);
  display: flex;
  gap: 4px;
  max-width: calc(100% - 24px);
  padding: 4px 6px 4px 10px;
  position: absolute;
  right: 20px;
  top: 8px;
  z-index: 5;
}

.wb-find:focus-within {
  border-color: var(--wb-border-hover);
}

.wb-find__icon {
  color: var(--wb-fg-3);
  flex: none;
}

.wb-find__input {
  background: transparent;
  border: 0;
  color: var(--wb-fg-0);
  font: var(--wb-text-sm, 13px)/1.4 var(--font-body);
  min-width: 0;
  outline: none;
  padding: 3px 4px;
  width: 200px;
}

.wb-find__input::placeholder {
  color: var(--wb-fg-3);
}

.wb-find__count {
  color: var(--wb-fg-3);
  flex: none;
  font-size: var(--wb-text-xs, 12px);
  font-variant-numeric: tabular-nums;
  padding-inline: 4px;
  white-space: nowrap;
}
</style>
