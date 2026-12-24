<script setup lang="ts">
import { XIcon } from "lucide-vue-next";
import { ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { const_myAssets } from "@/shared/lib/presetOptions.js";
import { const_Fs } from "@/quick/asset-picker/lib/staticAssetsApi.js";

const props = defineProps({
  open: {
    type: Boolean
  },
  url: {},
  defaultTitle: {
    default: ''
  },
  defaultKind: {
    default: 'people'
  }
});
const emit = defineEmits(['update:open', 'saved']);
const {
  t
} = useI18n();
const defaultKind2 = ref(props.defaultKind);
const state = ref('');
const disabled = ref(false);
watch(() => props.open, arg => {
  if (arg) {
    defaultKind2.value = props.defaultKind;
    state.value = props.defaultTitle.slice(0, 40);
  }
});
function handleClick() {
  emit('update:open', false);
}
async function handleClick2() {
  if (!(disabled.value || !props.url)) {
    disabled.value = true;
    try {
      const value = await const_myAssets.fromUrl(defaultKind2.value, props.url, state.value.trim());
      toast2.success(t('assets.saved', {
        kind: t(`assets.kind.${defaultKind2.value}`)
      }));
      emit('saved', value);
      handleClick();
    } catch (error) {
      showError(error);
    } finally {
      disabled.value = false;
    }
  }
}
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="sh-overlay" data-testid="save-asset-dialog" @click.self="handleClick">
      <section class="sh-dialog sa" role="dialog" aria-modal="true" :aria-label="t('assets.saveAsMine')">
        <header class="sh-dialog-head">
          <h2 class="sh-dialog-title">{{ t('assets.saveAsMine') }}</h2>
          <button
            type="button"
            class="sh-icon-btn"
            :title="t('common.close')"
            :aria-label="t('common.close')"
            @click="handleClick"
          >
            <XIcon :size="16" :stroke-width="1.75" />
          </button>
        </header>
        <div class="sh-dialog-body sa-body">
          <div class="sa-kinds" role="radiogroup" :aria-label="t('assets.saveKind')">
            <button
              v-for="value in const_Fs"
              :key="value"
              type="button"
              role="radio"
              class="sa-kind"
              :class="{ 'is-active': defaultKind2 === value }"
              :aria-checked="defaultKind2 === value"
              :data-testid="`save-asset-kind-${value}`"
              @click="defaultKind2 = value"
            >{{ t(`assets.kind.${value}`) }}</button>
          </div>
          <input
            v-model="state"
            class="sh-input"
            maxlength="40"
            :placeholder="t('assets.titlePlaceholder')"
            data-testid="save-asset-title"
            @keyup.enter="handleClick2"
          >
        </div>
        <footer class="sh-dialog-foot">
          <button type="button" class="sh-btn sh-btn-secondary" @click="handleClick">{{ t('common.cancel') }}</button>
          <button
            type="button"
            class="sh-btn sh-btn-primary"
            :disabled="disabled"
            data-testid="save-asset-confirm"
            @click="handleClick2"
          >{{ t('assets.save') }}</button>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.sa {
  width: min(400px,calc(100vw - 48px));
}

.sa-body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sa-kinds {
  background: var(--bg-2);
  border-radius: var(--sh-radius-sm);
  display: flex;
  padding: 2px;
}

.sa-kind {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  flex: 1;
  font: 500 var(--sh-font-sub)/1 var(--font-body);
  height: var(--sh-btn-h-sm);
}

.sa-kind.is-active {
  background: var(--bg-base);
  color: var(--text-0);
}
</style>
