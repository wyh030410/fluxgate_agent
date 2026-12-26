<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { tags } from "@/vendor/lezer-common.js";
import { Class_Ci, Class_P, Class_ae, Class_w, const_Yh, const_selectPointer2, fn_Ga, fn_Ua, fn_Xa, fn_Ya, fn_lf } from "@/vendor/codemirror-python-core.js";
import { fn_ze as fn_ze2 } from "@/vendor/codemirror-php.js";
import { fn_Oa } from "@/vendor/codemirror-javascript.js";
import { fn_be } from "@/vendor/codemirror-css.js";
import { fn_T } from "@/vendor/codemirror-json.js";
import { fn_Ct } from "@/vendor/codemirror-html.js";
import { fn_kr } from "@/vendor/codemirror-markdown.js";
import { const_as, const_uo, fn_to } from "@/panels/files/lib/editorCommands.js";

const props = defineProps({
  modelValue: {},
  path: {},
  readOnly: {
    type: Boolean
  },
  label: {},
  line: {}
});
const emit = defineEmits(['update:modelValue']);
const host = ref(null);
let value;
const value2 = Class_ae.define();
const value3 = Class_Ci.define([{
  tag: [tags.keyword, tags.modifier, tags.controlKeyword, tags.operatorKeyword],
  class: 'wb-tok-keyword'
}, {
  tag: [tags.string, tags.special(tags.string), tags.regexp],
  class: 'wb-tok-string'
}, {
  tag: [tags.number, tags.bool, tags.null, tags.atom],
  class: 'wb-tok-number'
}, {
  tag: [tags.comment, tags.lineComment, tags.blockComment, tags.docComment],
  class: 'wb-tok-comment'
}, {
  tag: [tags.function(tags.variableName), tags.function(tags.propertyName), tags.propertyName],
  class: 'wb-tok-fn'
}, {
  tag: [tags.typeName, tags.className, tags.namespace],
  class: 'wb-tok-type'
}, {
  tag: [tags.tagName, tags.heading],
  class: 'wb-tok-tag'
}, {
  tag: [tags.attributeName, tags.link, tags.url],
  class: 'wb-tok-attr'
}]);
function fn(arg) {
  const value4 = arg.toLowerCase().split('.').at(-1);
  return value4 === 'json' || value4 === 'jsonc' ? fn_T() : value4 === 'js' || value4 === 'mjs' || value4 === 'cjs' || value4 === 'ts' || value4 === 'mts' || value4 === 'cts' || value4 === 'tsx' || value4 === 'jsx' ? fn_Oa({
    jsx: value4 === 'jsx' || value4 === 'tsx',
    typescript: value4 === 'ts' || value4 === 'mts' || value4 === 'cts' || value4 === 'tsx'
  }) : value4 === 'html' || value4 === 'htm' || value4 === 'vue' ? fn_Ct() : value4 === 'css' || value4 === 'scss' ? fn_be() : value4 === 'md' || value4 === 'markdown' ? fn_kr() : value4 === 'py' ? fn_ze2() : [];
}
function fn2(doc) {
  return Class_P.create({
    doc,
    extensions: [fn_Ya(), fn_Xa(), fn_Ua(), fn_Ga(), fn_to(), const_Yh.of([...const_as, ...const_uo]), fn(props.path), fn_lf(value3), Class_P.readOnly.of(!!props.readOnly), const_selectPointer2.contentAttributes.of({
      'aria-label': props.label || props.path,
      'aria-readonly': props.readOnly ? 'true' : 'false'
    }), const_selectPointer2.updateListener.of(arg => {
      !arg.docChanged || arg.transactions.some(transaction => transaction.annotation(value2)) || emit('update:modelValue', arg.state.doc.toString());
    })]
  });
}
function fn3(arg) {
  if (!value || !arg || arg < 1) return;
  const value4 = value.state.doc.line(Math.min(arg, value.state.doc.lines));
  value.dispatch({
    selection: Class_w.cursor(value4.from),
    effects: const_selectPointer2.scrollIntoView(value4.from, {
      y: 'center'
    })
  });
}
onMounted(() => {
  if (host.value) {
    value = new const_selectPointer2({
      state: fn2(props.modelValue),
      parent: host.value
    });
    fn3(props.line);
  }
});
watch(() => props.modelValue, insert => {
  !value || value.state.doc.toString() === insert || value.dispatch({
    changes: {
      from: 0,
      to: value.state.doc.length,
      insert
    },
    annotations: value2.of(true)
  });
});
watch(() => [props.path, props.readOnly], () => {
  if (!value) return;
  const scrollTop = value.scrollDOM.scrollTop;
  value.setState(fn2(props.modelValue));
  value.scrollDOM.scrollTop = scrollTop;
});
watch(() => props.line, arg => fn3(arg));
onBeforeUnmount(() => value?.destroy());
defineExpose({
  focus: () => value?.focus()
});
</script>

<template>
  <div ref_key="host" ref="host" class="wb-file-editor" />
</template>

<style>
.wb-file-editor {
  flex: 1;
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}

.wb-file-editor,
.wb-file-editor .cm-editor {
  background: var(--wb-code-bg,var(--wb-bg-canvas));
  color: var(--wb-code-fg,var(--wb-fg-0));
}

.wb-file-editor .cm-editor {
  height: 100%;
}

.wb-file-editor .cm-editor,
.wb-file-editor .cm-scroller {
  font-family: var(--wb-code-font-family,var(--font-mono,ui-monospace,monospace));
  font-size: var(--wb-code-font-size,14px);
}

.wb-file-editor .cm-scroller {
  line-height: 1.55;
  overflow: auto;
}

.wb-file-editor .cm-content {
  caret-color: var(--wb-code-fg,var(--wb-fg-0));
}

.wb-file-editor .cm-gutters {
  background: color-mix(in srgb,var(--wb-code-bg,var(--wb-bg-surface)) 94%,var(--wb-code-fg,var(--wb-fg-0)) 6%);
  border: 0;
  border-right: 1px solid color-mix(in srgb,var(--wb-code-fg,var(--wb-fg-0)) 12%,transparent);
  color: color-mix(in srgb,var(--wb-code-fg,var(--wb-fg-2)) 55%,transparent);
}

.wb-file-editor .cm-activeLineGutter {
  background: color-mix(in srgb,var(--wb-code-fg,var(--wb-fg-0)) 8%,transparent);
  color: var(--wb-code-fg,var(--wb-fg-0));
}

.wb-file-editor .cm-activeLine {
  background: color-mix(in srgb,var(--wb-code-fg,var(--wb-fg-0)) 5%,transparent);
}

.wb-file-editor .cm-focused .cm-selectionBackground,
.wb-file-editor .cm-selectionBackground {
  background: color-mix(in srgb,var(--wb-info,#2563eb) 28%,transparent) !important;
}

.wb-file-editor .cm-cursor {
  border-left-color: var(--wb-code-fg,var(--wb-fg-0));
}

.wb-file-editor .cm-editor.cm-focused {
  box-shadow: var(--wb-ring-inset);
  outline: none;
}

.wb-file-editor .wb-tok-keyword {
  color: var(--wb-code-keyword,#7c3aed);
}

.wb-file-editor .wb-tok-string {
  color: var(--wb-code-string,#15803d);
}

.wb-file-editor .wb-tok-number {
  color: var(--wb-code-number,#b45309);
}

.wb-file-editor .wb-tok-comment {
  color: var(--wb-code-comment,#6b7280);
  font-style: italic;
}

.wb-file-editor .wb-tok-fn {
  color: var(--wb-code-fn,#1d4ed8);
}

.wb-file-editor .wb-tok-type {
  color: var(--wb-code-type,#0e7490);
}

.wb-file-editor .wb-tok-tag {
  color: var(--wb-code-tag,#be123c);
}

.wb-file-editor .wb-tok-attr {
  color: var(--wb-code-attr,#a16207);
}

:root[data-theme=dark]:not([data-wb-code-theme]),
:root[data-theme=dark][data-wb-code-theme=auto] {
  --wb-code-keyword: #c4b5fd;
  --wb-code-string: #86efac;
  --wb-code-number: #fcd34d;
  --wb-code-comment: #9ca3af;
  --wb-code-fn: #93c5fd;
  --wb-code-type: #67e8f9;
  --wb-code-tag: #fda4af;
  --wb-code-attr: #fde68a;
}

:root[data-wb-code-theme=github-dark] {
  --wb-code-keyword: #ff7b72;
  --wb-code-string: #a5d6ff;
  --wb-code-number: #79c0ff;
  --wb-code-comment: #8b949e;
  --wb-code-fn: #d2a8ff;
  --wb-code-type: #ffa657;
  --wb-code-tag: #7ee787;
  --wb-code-attr: #79c0ff;
}

:root[data-wb-code-theme=dracula] {
  --wb-code-keyword: #ff79c6;
  --wb-code-string: #f1fa8c;
  --wb-code-number: #bd93f9;
  --wb-code-comment: #6272a4;
  --wb-code-fn: #50fa7b;
  --wb-code-type: #8be9fd;
  --wb-code-tag: #ff79c6;
  --wb-code-attr: #50fa7b;
}

:root[data-wb-code-theme=one-dark] {
  --wb-code-keyword: #c678dd;
  --wb-code-string: #98c379;
  --wb-code-number: #d19a66;
  --wb-code-comment: #7f848e;
  --wb-code-fn: #61afef;
  --wb-code-type: #e5c07b;
  --wb-code-tag: #e06c75;
  --wb-code-attr: #d19a66;
}

:root[data-wb-code-theme=solarized-dark] {
  --wb-code-keyword: #859900;
  --wb-code-string: #2aa198;
  --wb-code-number: #d33682;
  --wb-code-comment: #657b83;
  --wb-code-fn: #268bd2;
  --wb-code-type: #b58900;
  --wb-code-tag: #268bd2;
  --wb-code-attr: #93a1a1;
}
</style>
