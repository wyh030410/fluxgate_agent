<script setup lang="ts">
import { unref } from "vue";
import { fn_staticThumb } from "@/ui/streaming-text/lib/staticThumb.js";
import { useDirectorCtx } from "@/pages/director/lib/directorDefaults.js";

const {
  t,
  shotInputItems,
  selectedSendPlan,
  panelDroppedCount,
  focusInput
} = useDirectorCtx();
function fn(arg) {
  return /^(https?:|data:|blob:|\/)/i.test(arg) ? arg : `/${arg}`;
}
function fn2(arg) {
  return arg.origin === 'parent' ? t('director.flow.inputs.parentFrame') : arg.role === 'stage' ? t('director.flow.inputs.stageRole') : arg.upstream === 'first_frame' ? t('director.flow.role.first') : t(`director.flow.role.${arg.role}`);
}
</script>

<template>
  <div v-if="shotInputItems.length" class="dir-field dir-inputs" data-testid="dir-inputs">
    <label class="dir-inputs-label">{{ t('director.flow.inputs.title') }}</label>
    <ul class="dir-inputs-list">
      <li
        v-for="shotInputItem in shotInputItems"
        :key="`${shotInputItem.key}:${shotInputItem.role}`"
        class="dir-input-row"
        :class="{ dropped: !shotInputItem.sent }"
        :data-input-key="shotInputItem.key"
        :data-sent="shotInputItem.sent ? '1' : '0'"
        data-testid="dir-input-row"
        role="button"
        tabindex="0"
        :title="t('director.flow.inputs.focusHint')"
        @click="focusInput(shotInputItem)"
        @keydown.enter="focusInput(shotInputItem)"
      >
        <span class="dir-input-n">{{ shotInputItem.sent ? shotInputItem.n : '–' }}</span>
        <img
          v-if="shotInputItem.kind === 'image' &amp;&amp; shotInputItem.url"
          :src="fn_staticThumb(fn(shotInputItem.url), 64)"
          class="dir-input-thumb"
          alt=""
        >
        <span v-else-if="shotInputItem.kind === 'image'" class="dir-input-thumb empty" />
        <span v-else class="dir-input-text">{{ shotInputItem.text || t('director.flow.inputs.emptyText') }}</span>
        <span
          v-if="shotInputItem.kind === 'image' || !(shotInputItem.text ?? '').startsWith(shotInputItem.label)"
          class="dir-input-name"
        >{{ shotInputItem.label }}</span>
        <span
          class="dir-input-role"
          :class="`role-${shotInputItem.upstream === 'first_frame' ? 'first' : shotInputItem.role}`"
          :data-upstream="shotInputItem.upstream"
        >{{ fn2(shotInputItem) }}</span>
        <span v-if="!shotInputItem.sent" class="dir-input-skip">{{ t(`director.flow.inputs.skip.${shotInputItem.skip}`) }}</span>
      </li>
    </ul>
    <p v-if="selectedSendPlan?.blocked" class="dir-inputs-note warn" data-testid="dir-inputs-blocked">{{ t(`director.flow.inputs.blocked.${selectedSendPlan.blocked.reason}`, { name: selectedSendPlan.blocked.label }) }}</p>
    <p v-if="panelDroppedCount > 0" class="dir-inputs-note warn" data-testid="dir-inputs-panel-dropped">{{ t('director.flow.inputs.panelDropped', { n: panelDroppedCount }) }}</p>
  </div>
</template>

<style scoped>
.dir-inputs {
  display: flex;
  flex-direction: column;
  gap: var(--sp-2);
}

.dir-inputs-label {
  color: var(--text-3);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: .04em;
  text-transform: uppercase;
}

.dir-inputs-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.dir-input-row {
  align-items: center;
  border-radius: var(--radius-sm,6px);
  color: var(--text-1);
  cursor: pointer;
  display: flex;
  font-size: 12px;
  gap: 7px;
  min-height: 30px;
  padding: 3px 6px;
}

.dir-input-row:hover {
  background: var(--bg-hover);
}

.dir-input-row:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: -2px;
}

.dir-input-row.dropped {
  color: var(--text-3);
}

.dir-input-row.dropped .dir-input-thumb {
  opacity: .45;
}

.dir-input-n {
  color: var(--text-3);
  flex-shrink: 0;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  text-align: center;
  width: 16px;
}

.dir-input-thumb {
  background: var(--bg-2);
  border-radius: 3px;
  flex-shrink: 0;
  height: 24px;
  -o-object-fit: cover;
  object-fit: cover;
  width: 32px;
}

.dir-input-thumb.empty {
  border: 1px dashed var(--border);
}

.dir-input-name,
.dir-input-text {
  flex: 1 1 0;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dir-input-name {
  color: var(--text-2);
}

.dir-input-text+.dir-input-name {
  color: var(--text-3);
  flex: 0 1 auto;
  font-size: 11px;
  max-width: 40%;
}

.dir-input-role {
  background: var(--bg-3);
  border-radius: 8px;
  color: var(--text-2);
  flex-shrink: 0;
  font-size: 10px;
  font-weight: 600;
  padding: 1px 6px;
}

.dir-input-role.role-first,
.dir-input-role.role-last {
  background: var(--brand-bg);
  color: var(--brand);
}

.dir-input-skip {
  color: var(--warning);
  flex-shrink: 0;
  font-size: 10px;
}

.dir-inputs-note {
  color: var(--text-3);
  font-size: 11px;
  line-height: 1.5;
  margin: 0;
}

.dir-inputs-note.warn {
  color: var(--warning);
}
</style>
