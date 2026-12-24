<script setup lang="ts">
import { PlusIcon, XIcon } from "lucide-vue-next";
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_G } from "@/quick/asset-picker/lib/staticAssetsApi.js";
import OutfitSlot from "@/pages/quick-session/OutfitSlot.vue";

defineProps({
  items: {},
  max: {},
  blocks: {
    default: () => []
  },
  invalid: {
    type: Boolean,
    default: false
  },
  emptyLabel: {},
  testid: {}
});
const emit = defineEmits(['pick', 'remove']);
const {
  t
} = useI18n();
const fn = arg => fn_G(arg.ref);
</script>

<template>
  <div class="otg" :class="{ 'is-invalid': invalid }" :data-testid="testid">
    <OutfitSlot
      v-if="items.length === 0"
      :asset="null"
      :invalid="invalid"
      :empty-label="emptyLabel"
      :testid="`${testid}-empty`"
      @pick="emit('pick')"
    />
    <div v-else class="otg-grid">
      <div
        v-for="(item, index) in items"
        :key="`${index}-${fn(item)}`"
        class="otg-tile"
        :class="{ 'is-blocked': !!blocks[index] }"
        :data-block="blocks[index] ?? undefined"
        :data-testid="`${testid}-item`"
      >
        <button
          type="button"
          class="otg-thumb"
          :title="item.title || t('assets.untitled')"
          :aria-label="item.title || t('assets.untitled')"
          @click="emit('pick')"
        >
          <img v-if="item.thumb" :src="item.thumb" :alt="item.title" draggable="false">
          <span v-if="blocks[index]" class="otg-block">{{ t(`assets.block.${blocks[index]}`) }}</span>
        </button>
        <button
          type="button"
          class="otg-remove"
          :title="t('outfit.clear')"
          :aria-label="t('outfit.clear')"
          :data-testid="`${testid}-remove`"
          @click="emit('remove', index)"
        >
          <XIcon :size="12" :stroke-width="2" />
        </button>
      </div>
      <button
        v-if="items.length < max"
        type="button"
        class="otg-thumb otg-add"
        :title="emptyLabel"
        :aria-label="emptyLabel"
        :data-testid="`${testid}-add`"
        @click="emit('pick')"
      >
        <PlusIcon :size="16" :stroke-width="1.75" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.otg-grid {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(auto-fill,minmax(56px,1fr));
}

.otg-tile {
  min-width: 0;
  position: relative;
}

.otg-thumb {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  aspect-ratio: 1;
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm);
  color: var(--text-3);
  cursor: pointer;
  display: flex;
  justify-content: center;
  overflow: hidden;
  padding: 0;
  position: relative;
  transition: border-color var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease);
  width: 100%;
}

.otg-thumb:hover {
  border-color: var(--border-hover);
}

.otg-thumb:focus-visible {
  border-color: var(--border-focus);
  outline: none;
}

.otg-thumb img {
  display: block;
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.otg-add {
  background: transparent;
  border-color: var(--border-strong);
  border-style: dashed;
  color: var(--text-2);
}

.otg-add:hover {
  background: var(--bg-hover);
}

.otg-tile.is-blocked .otg-thumb,
.otg.is-invalid .otg-add {
  border-color: var(--error);
}

.otg-tile.is-blocked .otg-thumb img {
  opacity: .35;
}

.otg-block {
  color: var(--error);
  font-size: var(--sh-font-xs);
  inset: auto 2px 4px;
  line-height: 1.3;
  position: absolute;
  text-align: center;
}

.otg-remove {
  align-items: center;
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: var(--bg-base);
  border: none;
  border-radius: 50%;
  color: var(--text-1);
  cursor: pointer;
  display: inline-flex;
  height: 20px;
  justify-content: center;
  opacity: 0;
  padding: 0;
  position: absolute;
  right: 4px;
  top: 4px;
  transition: opacity var(--sh-dur-hover) var(--sh-ease),background var(--sh-dur-hover) var(--sh-ease);
  width: 20px;
}

.otg-tile:focus-within .otg-remove,
.otg-tile:hover .otg-remove {
  opacity: 1;
}

.otg-remove:hover {
  background: var(--bg-3);
  color: var(--text-0);
}
</style>

<style>
html.lite .otg-remove,
html.lite .otg-thumb {
  transition: none !important;
}
</style>
