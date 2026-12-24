<script lang="ts">
import { XIcon } from "lucide-vue-next";
import { computed, onBeforeUnmount, onMounted, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { fn_Et, fn_Yt2 } from "@/pages/quick-session/lib/outfitImages.js";

function fn_Su2(arg, arg2) {
  return fn_Et(arg, arg2).map((item, index) => ({
    slot: item.id,
    index: index + 1,
    role: item.role,
    n: item.role === 'costume' ? Number(item.id.slice(8)) : 0
  }));
}
</script>

<script setup lang="ts">
const props = defineProps({
  preview: {},
  draft: {},
  busy: {
    type: Boolean,
    default: false
  },
  costText: {
    default: ''
  }
});
const emit = defineEmits(['back', 'confirm']);
const {
  t
} = useI18n();
const state = ref(0);
watch(() => props.preview, () => {
  state.value = 0;
});
const computedValue = computed(() => props.preview?.items[state.value] ?? props.preview?.items[0] ?? null);
const computedValue2 = computed(() => {
  const value = computedValue.value;
  if (!value) return [];
  const list = [value.prepared.image, ...value.prepared.images];
  return fn_Su2(props.draft, value.combo).map((item, index) => ({
    slot: item.slot,
    index: item.index,
    src: list[index] ?? '',
    label: item.role === 'costume' ? t('outfit.confirm.roleCostume', {
      n: item.n
    }) : t(`outfit.confirm.role${item.role === 'portrait' ? 'Portrait' : 'Pose'}`)
  }));
});
const computedValue3 = computed(() => {
  const set2 = new Set();
  for (const item of fn_Yt2(props.draft)) {
    const asset = item.asset;
    if (asset.ref.source !== 'library') continue;
    const value = [asset.source_name, asset.license, asset.attribution].filter(Boolean).join(' · ');
    if (value) {
      set2.add(value);
    }
  }
  return [...set2].join('；');
});
function fn(arg) {
  if (arg.key === 'Escape' && props.preview) {
    emit('back');
  }
}
onMounted(() => window.addEventListener('keydown', fn));
onBeforeUnmount(() => window.removeEventListener('keydown', fn));
</script>

<template>
  <Teleport to="body">
    <div v-if="preview" class="sh-overlay" data-testid="outfit-confirm" @click.self="emit('back')">
      <section class="sh-dialog oc" role="dialog" aria-modal="true" :aria-label="t('outfit.confirm.title')">
        <header class="sh-dialog-head">
          <h2 class="sh-dialog-title">{{ t('outfit.confirm.title') }}</h2>
          <button
            type="button"
            class="sh-icon-btn"
            :title="t('common.close')"
            :aria-label="t('common.close')"
            @click="emit('back')"
          >
            <XIcon :size="16" :stroke-width="1.75" />
          </button>
        </header>
        <div class="sh-dialog-body oc-body sh-scroll">
          <template v-if="preview.items.length > 1">
            <h3 class="oc-title oc-title-first" data-testid="outfit-confirm-count">{{ t('outfit.confirm.combos', { n: preview.items.length }) }}</h3>
            <ol class="oc-combos" data-testid="outfit-confirm-combos">
              <li v-for="(item, value) in preview.items" :key="item.combo.index">
                <button
                  type="button"
                  class="oc-combo"
                  :class="{ 'is-active': value === state }"
                  :aria-pressed="value === state"
                  :data-index="item.combo.index"
                  data-testid="outfit-confirm-combo"
                  @click="state = value"
                >
                  <span class="oc-combo-thumbs">
                    <img :src="item.combo.portrait.thumb" :alt="item.combo.portrait.title" draggable="false">
                    <img
                      v-if="item.combo.pose"
                      :src="item.combo.pose.thumb"
                      :alt="item.combo.pose.title"
                      draggable="false"
                    >
                    <span v-else class="oc-combo-nopose">{{ t('outfit.confirm.noPose') }}</span>
                  </span>
                  <span class="oc-combo-label">{{ t('outfit.confirm.comboN', { n: item.combo.index }) }}</span>
                </button>
              </li>
            </ol>
            <h3 class="oc-title" data-testid="outfit-confirm-detail-title">{{ t('outfit.confirm.comboDetail', { n: computedValue?.combo.index ?? 1 }) }}</h3>
          </template>
          <template v-if="computedValue">
            <template v-if="computedValue.prepared.sheet !== null">
              <p class="oc-note" data-testid="outfit-confirm-sheet-note">{{ t('outfit.confirm.sheetNote', { n: computedValue.prepared.referenceCount }) }}</p>
              <img
                :src="computedValue.prepared.sheet"
                class="oc-sheet"
                :alt="t('outfit.confirm.sheetAlt')"
                data-testid="outfit-confirm-sheet"
              >
            </template>
            <ol v-else class="oc-refs" data-testid="outfit-confirm-refs">
              <li
                v-for="item in computedValue2"
                :key="item.index"
                class="oc-ref"
                :data-slot="item.slot"
                data-testid="outfit-confirm-ref"
              >
                <img :src="item.src" :alt="item.label" class="oc-ref-img">
                <span class="oc-ref-label">{{ t('outfit.confirm.refN', { n: item.index }) }} · {{ item.label }}</span>
              </li>
            </ol>
            <h3 class="oc-title">{{ t('outfit.confirm.prompt') }}</h3>
            <pre class="oc-prompt" data-testid="outfit-confirm-prompt">{{ computedValue.prepared.prompt }}</pre>
          </template>
        </div>
        <footer class="sh-dialog-foot oc-foot">
          <span class="oc-attribution" data-testid="outfit-confirm-attribution">{{ computedValue3 }}</span>
          <span class="oc-cost" data-testid="outfit-confirm-cost">{{ costText ? `${costText} \xB7 ` : '' }}{{ t('outfit.imageCount', { n: preview.items.length }) }}</span>
          <button
            type="button"
            class="sh-btn sh-btn-secondary"
            data-testid="outfit-confirm-back"
            @click="emit('back')"
          >{{ t('outfit.confirm.back') }}</button>
          <button
            type="button"
            class="sh-btn sh-btn-primary"
            :disabled="busy"
            data-testid="outfit-confirm-submit"
            @click="emit('confirm')"
          >{{ t('outfit.confirm.submit') }}</button>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.oc {
  width: min(760px,calc(100vw - 48px));
}

.oc-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.oc-note {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  line-height: 1.6;
  margin: 0;
}

.oc-sheet {
  align-self: flex-start;
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  display: block;
  max-height: 360px;
  max-width: 100%;
}

.oc-refs {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fill,minmax(132px,1fr));
  list-style: none;
  margin: 0;
  padding: 0;
}

.oc-ref {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.oc-ref-img {
  aspect-ratio: 3/4;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  -o-object-fit: contain;
  object-fit: contain;
  width: 100%;
}

.oc-ref-label {
  color: var(--text-2);
  font-size: var(--sh-font-xs);
  line-height: 1.4;
}

.oc-combos {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(auto-fill,minmax(112px,1fr));
  list-style: none;
  margin: 0;
  padding: 0;
}

.oc-combo {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  color: var(--text-2);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 6px;
  text-align: left;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
}

.oc-combo:hover {
  background: var(--bg-hover);
}

.oc-combo.is-active {
  border-color: var(--border-focus);
  color: var(--text-0);
}

.oc-combo-thumbs {
  display: grid;
  gap: 4px;
  grid-template-columns: 1fr 1fr;
}

.oc-combo-nopose,
.oc-combo-thumbs img {
  aspect-ratio: 1;
  background: var(--bg-2);
  border-radius: var(--sh-radius-sm);
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.oc-combo-nopose {
  align-items: center;
  color: var(--text-3);
  display: flex;
  font-size: var(--sh-font-xs);
  justify-content: center;
  line-height: 1.3;
  padding: 2px;
  text-align: center;
}

.oc-combo-label {
  font-size: var(--sh-font-xs);
  font-variant-numeric: tabular-nums;
  line-height: 1.4;
}

.oc-title {
  color: var(--text-0);
  font: 600 var(--sh-font-sub)/1.4 var(--font-body);
  margin: 8px 0 0;
}

.oc-title-first {
  margin-top: 0;
}

.oc-prompt {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md);
  color: var(--text-1);
  font: 400 var(--sh-font-xs)/1.7 var(--font-body);
  margin: 0;
  padding: 10px 12px;
  -webkit-user-select: text;
  -moz-user-select: text;
  user-select: text;
  white-space: pre-wrap;
  word-break: break-word;
}

.oc-attribution {
  color: var(--text-3);
  flex: 1;
  font-size: var(--sh-font-xs);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.oc-cost {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
</style>

<style>
html.lite .oc-combo {
  transition: none !important;
}
</style>
