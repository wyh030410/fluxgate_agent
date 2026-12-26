<script setup lang="ts">
// A Markdown text that is edited as it will look (lib/livePreview.js).
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { Class_P, Class_w, const_Yh, const_selectPointer2 } from "@/vendor/codemirror-python-core.js";
import { const_Q2, fn_kr } from "@/vendor/codemirror-markdown.js";
import { const_as, const_uo, fn_to } from "@/panels/files/lib/editorCommands.js";
import { format, fromOutside, livePreview, quietly } from "@/panels/document/lib/livePreview.js";
import { minimalChange } from "@/panels/document/lib/textChange.js";

const props = defineProps<{
  modelValue: string;
  label: string;
  readOnly?: boolean;
  /** The text grows at its end: stay there as long as the user does. */
  follow?: boolean;
  picture?: (src: string) => Promise<string | null>;
}>();
const emit = defineEmits<{ "update:modelValue": [text: string]; save: []; openLink: [href: string] }>();
const { t } = useI18n(), host = ref<HTMLElement | null>(null);
let view: any;

function start(doc: string) {
  const bind = (kind: string) => ({ run: (target: any) => format(target, kind), preventDefault: true });
  return Class_P.create({
    doc,
    extensions: [
      const_Yh.of([{ key: "Mod-b", ...bind("bold") }, { key: "Mod-i", ...bind("italic") }, { key: "Mod-k", ...bind("link") }, { key: "Mod-s", run: () => (emit("save"), true), preventDefault: true }]),
      fn_to(), fn_kr({ base: const_Q2 }), const_Yh.of([...const_as, ...const_uo]), const_selectPointer2.lineWrapping, livePreview({ picture: props.picture, openLink: (href: string) => emit("openLink", href), save: () => emit("save") }),
      Class_P.readOnly.of(!!props.readOnly), const_selectPointer2.editable.of(!props.readOnly),
      Class_P.phrases.of({ Cell: t("workbenchDocument.cell"), Task: t("workbenchDocument.task") }),
      const_selectPointer2.contentAttributes.of({ "aria-label": props.label, spellcheck: "false", ...(props.readOnly ? { tabindex: "0", "aria-readonly": "true" } : {}) }),
      const_selectPointer2.domEventHandlers({
        click(event: MouseEvent) {
          const link = (event.target as HTMLElement).closest?.(".wb-doc-link");
          // As in other editors: a plain click puts the cursor there.
          if (!link || !(event.ctrlKey || event.metaKey || props.readOnly)) return false;
          emit("openLink", link.getAttribute("title") || link.textContent!.replace(/^<|>$/g, ""));
          event.preventDefault();
          return true;
        }
      }),
      const_selectPointer2.updateListener.of((update: any) => {
        if (update.docChanged && update.transactions.some((one: any) => one.docChanged && !one.annotation(fromOutside))) emit("update:modelValue", update.state.doc.toString());
      })
    ]
  });
}
const atEnd = () => { const box = view.scrollDOM; return box.scrollHeight - box.scrollTop - box.clientHeight < 60; };
function toEnd() { view?.requestMeasure({ read: () => null, write: () => { view.scrollDOM.scrollTop = view.scrollDOM.scrollHeight; } }); }
onMounted(() => {
  view = new const_selectPointer2({ state: start(props.modelValue), parent: host.value });
  if (props.follow) toEnd();
});
watch(() => props.modelValue, (text) => {
  const changes = view && minimalChange(view.state.doc.toString(), text);
  if (!changes) return;
  const stay = props.follow && atEnd();
  view.dispatch({ changes, annotations: quietly });
  if (stay) toEnd();
}, { flush: "sync" });
watch(() => props.readOnly, () => { const { scrollTop } = view.scrollDOM; view.setState(start(view.state.doc.toString())); view.scrollDOM.scrollTop = scrollTop; });
onBeforeUnmount(() => view?.destroy());
defineExpose({
  /** Another text as one step that Ctrl+Z takes back. */
  replace: (text: string) => {
    const changes = view && minimalChange(view.state.doc.toString(), text);
    if (changes) view.dispatch({ changes, userEvent: "input" });
  },
  format: (kind: string) => format(view, kind),
  focus: (end?: boolean) => { if (end) view?.dispatch({ selection: Class_w.cursor(view.state.doc.length) }); view?.focus(); }
});
</script>

<template>
  <div ref="host" class="wb-doc" />
</template>

<style>
.wb-doc {
  display: flex;
  flex: 1 1 auto;
  min-height: 0;
  min-width: 0;
}

.wb-doc .cm-editor {
  background: transparent;
  color: var(--wb-fg-0);
  flex: 1 1 auto;
  min-width: 0;
  outline: none;
}

.wb-doc .cm-scroller {
  font-family: var(--wb-font-message, inherit);
  font-size: var(--wb-font-message-size, 16px);
  line-height: 1.75;
  overflow: auto;
}

.wb-doc .cm-content {
  caret-color: var(--wb-accent, var(--wb-fg-0));
  margin: 0 auto;
  max-width: 780px;
  padding: 24px 32px 40vh;
}

.wb-doc .cm-line {
  padding: 1px 0;
}

/* An empty line between two parts is their distance, not a line of its own. */
.wb-doc .cm-line.wb-doc-gap {
  line-height: 1.1;
}

.wb-doc .wb-doc-h {
  font-weight: 650;
  line-height: 1.4;
  padding-bottom: 2px;
  padding-top: 8px;
}

.wb-doc .cm-line.wb-doc-h:first-child {
  padding-top: 0;
}

.wb-doc .wb-doc-h1 {
  font-size: 1.7em;
}

.wb-doc .wb-doc-h2 {
  font-size: 1.38em;
}

.wb-doc .wb-doc-h3 {
  font-size: 1.16em;
}

.wb-doc .wb-doc-strong {
  font-weight: 650;
}

.wb-doc .wb-doc-em {
  font-style: italic;
}

.wb-doc .wb-doc-strike,
.wb-doc .wb-doc-done {
  text-decoration: line-through;
}

.wb-doc .wb-doc-done,
.wb-doc .wb-doc-dim,
.wb-doc .wb-doc-number,
.wb-doc .wb-doc-facts {
  color: var(--wb-fg-2);
}

.wb-doc .wb-doc-code,
.wb-doc .wb-doc-block,
.wb-doc .wb-doc-raw,
.wb-doc .wb-doc-facts {
  font-family: var(--wb-font-mono, monospace);
  font-size: .9em;
}

.wb-doc .wb-doc-code {
  background: var(--wb-bg-hover);
  border-radius: 5px;
  padding: 2px 5px;
}

.wb-doc .cm-line.wb-doc-block {
  background: var(--wb-code-bg, var(--wb-bg-surface));
  line-height: 1.6;
  padding: 0 14px;
}

.wb-doc .cm-line.is-first {
  border-radius: 10px 10px 0 0;
  padding-top: 8px;
}

.wb-doc .cm-line.is-last {
  border-radius: 0 0 10px 10px;
  padding-bottom: 8px;
}

.wb-doc .cm-line.is-first.is-last {
  border-radius: 10px;
}

.wb-doc .wb-doc-link {
  color: var(--wb-info, #5aa9ff);
  text-decoration: underline;
  text-underline-offset: 3px;
}

.wb-doc .cm-line.wb-doc-quote {
  border-left: 3px solid var(--wb-accent, var(--wb-border));
  color: var(--wb-fg-1);
  padding-left: 14px;
}

.wb-doc .wb-doc-bullet {
  color: var(--wb-accent, var(--wb-fg-1));
  display: inline-block;
  min-width: .6em;
}

.wb-doc .wb-doc-check {
  accent-color: var(--wb-accent, currentColor);
  cursor: pointer;
  height: 17px;
  margin: 0 4px 0 0;
  vertical-align: -3px;
  width: 17px;
}

.wb-doc .wb-doc-rule {
  border-top: 1px solid var(--wb-border-control, var(--wb-border));
  display: inline-block;
  vertical-align: middle;
  width: 100%;
}

.wb-doc .wb-doc-picture {
  color: var(--wb-fg-2);
  display: inline-block;
  max-width: 100%;
}

.wb-doc .wb-doc-picture img {
  border-radius: 8px;
  display: block;
  max-height: 480px;
  max-width: 100%;
}

.wb-doc .wb-doc-table {
  cursor: text;
  overflow-x: auto;
  padding: 8px 0;
}

.wb-doc .wb-doc-table table {
  border-collapse: collapse;
  min-width: 50%;
}

.wb-doc .wb-doc-table th,
.wb-doc .wb-doc-table td {
  border: 1px solid var(--wb-border-control, var(--wb-border));
  font-size: .94em;
  line-height: 1.5;
  min-width: 56px;
  padding: 7px 12px;
  text-align: left;
}

.wb-doc .wb-doc-table th {
  background: var(--wb-bg-surface);
  font-weight: 600;
}

.wb-doc .wb-doc-cell {
  background: var(--wb-bg-canvas);
  border: 0;
  border-radius: 4px;
  box-shadow: var(--wb-ring);
  color: inherit;
  font: inherit;
  min-width: 90px;
  outline: none;
  padding: 2px 4px;
  width: 100%;
}
</style>
