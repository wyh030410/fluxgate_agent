<script setup lang="ts">
import { ChevronRightIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { parseAspectRatio } from "@/quick/media/lib/quickMessages.js";
import QuickMediaCard from "@/quick/media/QuickMediaCard.vue";

const props = defineProps({
  block: {}
});
const emit = defineEmits(['open', 'retry', 'menu']);
const {
  t
} = useI18n();
const isPortrait = computed(() => parseAspectRatio(props.block.items[0]?.params?.ratio) < 1);
const ariaExpanded = ref(false);
const state = ref(false);
async function handleClick() {
  try {
    await navigator.clipboard.writeText(props.block.polishedPrompt);
    state.value = true;
    setTimeout(() => {
      state.value = false;
    }, 1600);
  } catch {}
}
</script>

<template>
  <div
    class="qmg"
    :class="[`qmg--${block.kind}`, { 'is-multi': block.items.length > 1, 'is-portrait': isPortrait }]"
    :data-count="block.items.length"
    data-testid="quick-media-group"
  >
    <div class="qmg-grid">
      <QuickMediaCard
        v-for="msg in block.items"
        :key="msg.id"
        :msg="msg"
        :prompt="block.prompt"
        @open="emit('open', msg)"
        @retry="emit('retry', msg)"
        @menu="emit('menu', msg, $event)"
      />
    </div>
    <div v-if="block.polishedPrompt" class="qmg-polished" data-testid="quick-media-polished">
      <button
        type="button"
        class="qmg-polished-toggle"
        :aria-expanded="ariaExpanded"
        data-testid="quick-media-polished-toggle"
        @click="ariaExpanded = !ariaExpanded"
      >
        <ChevronRightIcon
          :size="12"
          :stroke-width="2"
          class="qmg-polished-caret"
          :class="{ 'is-open': ariaExpanded }"
        />
        <span>{{ t('quick.media.polishedPrompt') }}</span>
      </button>
      <div v-if="ariaExpanded" class="qmg-polished-body">
        <p class="qmg-polished-text" data-testid="quick-media-polished-text">{{ block.polishedPrompt }}</p>
        <button
          type="button"
          class="qmg-polished-copy"
          data-testid="quick-media-polished-copy"
          @click="handleClick"
        >{{ state ? t('quick.session.copied') : t('quick.session.copy') }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.qmg {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 100%;
}

.qmg-grid {
  display: grid;
  gap: 8px;
  grid-template-columns: minmax(0,1fr);
  max-width: 420px;
  width: 100%;
}

.qmg.is-portrait .qmg-grid {
  max-width: 260px;
}

.qmg.is-multi .qmg-grid {
  grid-template-columns: repeat(2,minmax(0,1fr));
  max-width: 600px;
}

.qmg.is-multi.is-portrait .qmg-grid {
  max-width: 440px;
}

.qmg-polished {
  max-width: 600px;
}

.qmg-polished-toggle {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-3);
  cursor: pointer;
  display: inline-flex;
  font: 400 13px/1 var(--font-body);
  gap: 4px;
  height: 24px;
  margin-left: -4px;
  padding: 0 6px 0 4px;
  transition: background var(--sh-dur-hover) var(--sh-ease),color var(--sh-dur-hover) var(--sh-ease);
}

.qmg-polished-toggle:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}

.qmg-polished-toggle:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.qmg-polished-caret {
  transition: transform var(--sh-dur-hover) var(--sh-ease);
}

.qmg-polished-caret.is-open {
  transform: rotate(90deg);
}

.qmg-polished-body {
  background: var(--bg-0);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm,8px);
  margin-top: 4px;
  padding: 10px 12px;
}

.qmg-polished-text {
  color: var(--text-1);
  font: 400 14px/1.65 var(--font-content);
  margin: 0;
  -webkit-user-select: text;
  -moz-user-select: text;
  user-select: text;
  white-space: pre-wrap;
  word-break: break-word;
}

.qmg-polished-copy {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-3);
  cursor: pointer;
  font-size: 13px;
  margin: 6px 0 0 -6px;
  padding: 3px 6px;
}

.qmg-polished-copy:hover {
  background: var(--bg-hover);
  color: var(--text-0);
}
</style>

<style>
html.lite .qmg-polished-caret,
html.lite .qmg-polished-toggle {
  transition: none !important;
}
</style>
