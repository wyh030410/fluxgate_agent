<script setup lang="ts">
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";

/* One hunk of a line diff (shared/lib/lineDiff.js). Long ones start folded. */
const FOLDED = 14;
const props = defineProps({
  rows: {}
});
const { t } = useI18n();
const open = ref(false);
const shown = computed(() => open.value ? props.rows : props.rows.slice(0, FOLDED));
const numbered = computed(() => props.rows.some(row => row.before || row.after));
const mark = { add: '+', remove: '-' };
</script>

<template>
  <div class="wb-line-diff" :class="{ 'is-numbered': numbered }" data-testid="workbench-line-diff">
    <div class="wb-line-diff__rows">
      <template v-for="(row, index) in shown" :key="index">
        <div v-if="row.type === 'gap'" class="wb-line-diff__gap">{{ t('workbenchApproval.unchangedLines', { n: row.count }, row.count) }}</div>
        <div v-else class="wb-line-diff__row" :class="`is-${row.type}`" :data-diff="row.type">
          <span v-if="numbered" class="wb-line-diff__no" aria-hidden="true">{{ row.after ?? row.before }}</span>
          <span class="wb-line-diff__mark" aria-hidden="true">{{ mark[row.type] ?? '' }}</span>
          <span class="wb-line-diff__text">{{ row.text }}</span>
        </div>
      </template>
    </div>
    <WbButton
      v-if="!open &amp;&amp; rows.length > FOLDED"
      variant="ghost"
      size="xs"
      class="wb-line-diff__more"
      data-testid="workbench-line-diff-all"
      @click="open = true"
    >{{ t('workbenchApproval.showAllLines', { n: rows.length }) }}</WbButton>
  </div>
</template>

<style scoped>
.wb-line-diff {
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md,8px);
  min-width: 0;
  overflow: hidden;
}

.wb-line-diff__rows {
  background: var(--wb-code-bg,var(--wb-bg-subtle));
  color: var(--wb-code-fg,var(--wb-fg-1));
  font: 400 var(--wb-text-xs,12px)/1.6 var(--font-mono);
  max-height: var(--wb-line-diff-max,300px);
  overflow: auto;
  padding: 4px 0;
}

.wb-line-diff__row {
  display: flex;
  gap: 8px;
  padding: 0 10px;
}

.wb-line-diff__row.is-add {
  background: var(--wb-diff-add);
}

.wb-line-diff__row.is-remove {
  background: var(--wb-diff-remove);
}

.wb-line-diff__mark,
.wb-line-diff__no {
  color: var(--wb-fg-3);
  flex: none;
  -webkit-user-select: none;
  user-select: none;
}

.wb-line-diff__no {
  font-variant-numeric: tabular-nums;
  min-width: 1.8em;
  text-align: right;
}

.wb-line-diff__mark {
  width: 8px;
}

.is-add .wb-line-diff__mark {
  color: var(--wb-diff-add-fg);
}

.is-remove .wb-line-diff__mark {
  color: var(--wb-diff-remove-fg);
}

.wb-line-diff__text {
  min-width: 0;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.wb-line-diff__gap {
  color: var(--wb-fg-3);
  font-family: var(--font-body);
  padding: 2px 10px;
}

.wb-line-diff__more {
  margin: 4px 6px;
}
</style>
