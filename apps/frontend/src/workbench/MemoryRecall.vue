<script setup lang="ts">
import { ChevronRightIcon } from "lucide-vue-next";
import { computed, inject, ref } from "vue";
import { useI18n } from "vue-i18n";
import { MEMORY_READER, memoryName } from "@/workbench/lib/memoryRecall.js";

/* The memories Claude was given with this message: one quiet line that opens to the list, each with its text. */
const props = defineProps({
  item: {}
});
const emit = defineEmits(['openLink']);
const { t } = useI18n();
const read = inject(MEMORY_READER, null);
const listed = ref(false);
const open = ref(null);
const texts = ref({});
const memories = computed(() => props.item.memories ?? []);
const label = memory => memory.path ? memoryName(memory.path) ?? memory.path.split(/[\\/]/).filter(Boolean).at(-1) : t('workbenchApproval.memory.summary');
async function toggle(index) {
  const memory = memories.value[index], name = memoryName(memory.path);
  if (!memory.text && (!name || !read)) {
    emit('openLink', memory.path);
    return;
  }
  open.value = open.value === index ? null : index;
  if (open.value !== index || memory.text) return;
  let text;
  try {
    text = (await read(name)).trim() || t('workbenchApproval.memory.empty');
  } catch {
    text = t('workbenchApproval.memory.gone');
  }
  texts.value = { ...texts.value, [index]: text };
}
</script>

<template>
  <div class="wb-recall" data-testid="workbench-memory-recall">
    <button type="button" class="wb-recall__head" :aria-expanded="listed ? 'true' : 'false'" data-testid="workbench-memory-recall-toggle" @click="listed = !listed">
      <ChevronRightIcon class="wb-recall__chev" :class="{ 'is-open': listed }" :size="14" :stroke-width="1.75" aria-hidden="true" />
      <span>{{ memories.length === 1 ? t('workbenchApproval.memory.recalledOne') : t('workbenchApproval.memory.recalled', { n: memories.length }) }}</span>
    </button>
    <ul v-if="listed" class="wb-recall__list">
      <li v-for="(memory, index) in memories" :key="index">
        <button type="button" class="wb-recall__file" :title="memory.path ?? undefined" :aria-expanded="open === index ? 'true' : 'false'" data-testid="workbench-memory-recall-file" @click="toggle(index)">{{ label(memory) }}</button>
        <pre v-if="open === index && (memory.text || texts[index])" class="wb-recall__text" data-testid="workbench-memory-recall-text">{{ memory.text || texts[index] }}</pre>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.wb-recall {
  color: var(--wb-fg-3);
  font-size: 13.5px;
  min-width: 0;
}

.wb-recall__head,
.wb-recall__file {
  align-items: center;
  background: transparent;
  border: 0;
  border-radius: var(--wb-radius-sm);
  color: inherit;
  cursor: pointer;
  display: inline-flex;
  font: inherit;
  gap: 4px;
  outline: none;
  padding: 0;
  text-align: left;
}

.wb-recall__head:hover {
  color: var(--wb-fg-1);
}

.wb-recall__head:focus-visible,
.wb-recall__file:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-recall__chev {
  flex: none;
  transition: transform var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-recall__chev.is-open {
  transform: rotate(90deg);
}

.wb-recall__list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  list-style: none;
  margin: 4px 0 0;
  padding: 0 0 0 18px;
}

.wb-recall__file {
  color: var(--wb-fg-2);
  overflow-wrap: anywhere;
}

.wb-recall__file:hover {
  color: var(--wb-fg-0);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.wb-recall__text {
  background: var(--wb-bg-subtle);
  border-radius: var(--wb-radius-md);
  color: var(--wb-fg-1);
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
  line-height: 1.55;
  margin: 4px 0;
  max-height: 260px;
  overflow: auto;
  overflow-wrap: anywhere;
  padding: 8px 10px;
  white-space: pre-wrap;
}

@media (prefers-reduced-motion:reduce) {
  .wb-recall__chev {
    transition: none;
  }
}
</style>
