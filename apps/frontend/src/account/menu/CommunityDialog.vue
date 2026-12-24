<script setup lang="ts">
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import WbDialog from "@/shared/WbDialog.vue";
import WbEmpty from "@/shared/WbEmpty.vue";

defineProps({
  open: {
    type: Boolean
  }
});
const emit = defineEmits(['close']);
const {
  t
} = useI18n();
const {
  support
} = useDesktopStatus();
const computedValue = computed(() => support.value.community_qq_group || '');
const src = computed(() => support.value.community_qr_image || '');
const computedValue2 = computed(() => !!computedValue.value || !!src.value);
const state = ref(false);
async function fn(arg) {
  try {
    await navigator.clipboard.writeText(arg);
    state.value = true;
    setTimeout(() => {
      state.value = false;
    }, 2000);
  } catch {}
}
</script>

<template>
  <WbDialog
    :open="open"
    size="sm"
    :title="t('account.communityDialog.title')"
    :description="t('account.communityDialog.title')"
    data-testid="community-dialog"
    @update:open="$event || emit('close');"
  >
    <div v-if="computedValue2" class="cd-body">
      <div v-if="computedValue" class="cd-group-row">
        <span class="cd-label">{{ t('account.communityDialog.qqGroup') }}</span>
        <span class="cd-value">{{ computedValue }}</span>
        <WbButton variant="outline" size="xs" class="cd-copy" @click="fn(computedValue)">{{ state ? t('account.communityDialog.copied') : t('account.communityDialog.copy') }}</WbButton>
      </div>
      <div v-if="src" class="cd-qr">
        <p class="cd-qr-label">{{ t('account.communityDialog.scanQr') }}</p>
        <img :src="src" alt="QQ 群二维码" class="cd-qr-img">
      </div>
    </div>
    <WbEmpty v-else variant="compact" :title="t('account.communityDialog.empty')" />
  </WbDialog>
</template>

<style scoped>
.cd-body {
  flex-direction: column;
  gap: 14px;
}

.cd-body,
.cd-group-row {
  align-items: center;
  display: flex;
}

.cd-group-row {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  box-sizing: border-box;
  gap: 8px;
  padding: 8px 10px;
  width: 100%;
}

.cd-label {
  color: var(--wb-fg-2);
  flex-shrink: 0;
  font-size: var(--wb-text-xs);
}

.cd-value {
  color: var(--wb-fg-0);
  flex: 1;
  font-size: var(--wb-text-base);
  font-variant-numeric: tabular-nums;
}

.cd-copy {
  flex-shrink: 0;
}

.cd-qr {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cd-qr-label {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  margin: 0;
}

.cd-qr-img {
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  height: 180px;
  -o-object-fit: contain;
  object-fit: contain;
  width: 180px;
}
</style>
