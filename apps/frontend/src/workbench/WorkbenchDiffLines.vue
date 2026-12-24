<script setup lang="ts">
// The lines of one hunk of an edit: numbers, signs, colours of the language, changed words. Also for a new file.
import { computed } from "vue";
import { const_Jr as highlighterVersion, highlightCode } from "@/vendor/codemirror.js";
import { decorateHunk } from "@/workbench/lib/toolDiff.js";

const props = defineProps<{ lines: any[]; path?: string }>();
const shown = computed(() => (highlighterVersion.value, decorateHunk(props.lines, props.path ?? "", highlightCode)));
const width = computed(() => `${Math.max(2, ...props.lines.map((line) => String(line.newLine ?? line.oldLine ?? "").length))}ch`);
const numbered = computed(() => props.lines.some((line) => (line.newLine ?? line.oldLine) !== undefined));
</script>

<template>
  <div class="wb-diff-lines wb-hl" :style="{ '--wb-diff-number': width }">
    <div
      v-for="(line, index) in shown"
      :key="index"
      class="wb-diff-line"
      :class="`is-${line.type}`"
      :data-diff="line.type"
      :data-line="line.newLine ?? line.oldLine"
    >
      <span v-if="numbered" class="wb-diff-line__number" aria-hidden="true">{{ line.type === 'remove' ? line.oldLine : line.newLine }}</span>
      <span class="wb-diff-line__mark" aria-hidden="true">{{ line.type === 'add' ? '+' : line.type === 'remove' ? '-' : '' }}</span>
      <!-- escaped by decorateHunk -->
      <span class="wb-diff-line__text" v-html="line.html" />
    </div>
  </div>
</template>

<style scoped>
.wb-diff-line {
  display: flex;
  gap: 8px;
  padding: 1px 10px;
}

.wb-diff-line.is-add {
  background: var(--wb-diff-add);
}

.wb-diff-line.is-remove {
  background: var(--wb-diff-remove);
}

.wb-diff-line__mark,
.wb-diff-line__number {
  color: var(--wb-fg-3);
  flex: none;
  -webkit-user-select: none;
  user-select: none;
}

.wb-diff-line__number {
  min-width: var(--wb-diff-number);
  text-align: right;
}

.wb-diff-line__mark {
  width: 10px;
}

.wb-diff-line.is-add .wb-diff-line__mark {
  color: var(--wb-success-fg);
}

.wb-diff-line.is-remove .wb-diff-line__mark {
  color: var(--wb-danger-fg);
}

.wb-diff-line__text {
  min-width: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.wb-diff-line.is-add :deep(.is-changed) {
  background: color-mix(in srgb, var(--wb-success) 32%, transparent);
  border-radius: 2px;
}

.wb-diff-line.is-remove :deep(.is-changed) {
  background: color-mix(in srgb, var(--wb-danger) 32%, transparent);
  border-radius: 2px;
}
</style>
