<script setup lang="ts">
import { PlusIcon, XIcon } from "lucide-vue-next";
import { unref } from "vue";
import { useI18n } from "vue-i18n";

defineProps({
  asset: {},
  block: {
    default: null
  },
  invalid: {
    type: Boolean,
    default: false
  },
  emptyLabel: {
    default: ''
  },
  testid: {}
});
const emit = defineEmits(['pick', 'clear']);
const {
  t
} = useI18n();
</script>

<template>
  <div
    class="os"
    :class="{ 'is-empty': !asset, 'is-blocked': block !== null, 'is-invalid': invalid }"
    :data-block="block ?? undefined"
    :data-testid="testid"
  >
    <button type="button" class="os-main" :data-testid="`${testid}-pick`" @click="emit('pick')">
      <span class="os-thumb">
        <img v-if="asset?.thumb" :src="asset.thumb" :alt="asset.title" draggable="false">
        <PlusIcon v-else :size="16" :stroke-width="1.75" />
      </span>
      <span class="os-text">
        <span class="os-title">{{ asset ? asset.title || t('assets.untitled') : emptyLabel }}</span>
        <span v-if="block" class="os-block" :data-testid="`${testid}-block`">{{ t(`outfit.block.${block}`) }}</span>
      </span>
    </button>
    <button
      v-if="asset"
      type="button"
      class="sh-icon-btn"
      :title="t('outfit.clear')"
      :aria-label="t('outfit.clear')"
      :data-testid="`${testid}-clear`"
      @click="emit('clear')"
    >
      <XIcon :size="16" :stroke-width="1.75" />
    </button>
  </div>
</template>

<style scoped>
.os {
  gap: 4px;
}

.os,
.os-main {
  align-items: center;
  display: flex;
  min-width: 0;
}

.os-main {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--sh-radius-md);
  color: var(--text-0);
  cursor: pointer;
  flex: 1;
  gap: 10px;
  padding: 4px 8px 4px 4px;
  text-align: left;
  transition: background var(--sh-dur-hover) var(--sh-ease),border-color var(--sh-dur-hover) var(--sh-ease);
}

.os-main:hover {
  background: var(--bg-hover);
}

.os.is-empty .os-main {
  border: 1px dashed var(--border-strong);
  color: var(--text-1);
}

.os.is-invalid .os-main {
  border-color: var(--error);
}

.os-thumb {
  align-items: center;
  background: var(--bg-2);
  border-radius: var(--sh-radius-sm);
  color: var(--text-3);
  display: inline-flex;
  flex-shrink: 0;
  height: 48px;
  justify-content: center;
  overflow: hidden;
  width: 48px;
}

.os.is-empty .os-thumb {
  background: transparent;
}

.os-thumb img {
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.os.is-blocked .os-thumb img {
  opacity: .35;
}

.os-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.os-title {
  font-size: var(--sh-font-sub);
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.os-block {
  color: var(--error);
  font-size: var(--sh-font-xs);
  line-height: 1.4;
}
</style>

<style>
html.lite .os-main {
  transition: none !important;
}
</style>
