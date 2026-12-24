<script setup lang="ts">
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import WbDialog from "@/shared/WbDialog.vue";
import WbBadge from "@/shared/WbBadge.vue";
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
const computedValue = computed(() => {
  const value = String(support.value.contact_info || '').trim();
  return value ? [{
    kind: 'other',
    value
  }] : [];
});
const list = ['wechat', 'qq', 'email', 'phone', 'telegram'];
function fn(arg) {
  const lowerCase = String(arg || '').toLowerCase();
  return list.includes(lowerCase) ? t(`account.contactKind.${lowerCase}`) : arg || t('account.contactKind.other');
}
const state4 = ref('');
async function fn2(value) {
  try {
    await navigator.clipboard.writeText(value);
    state4.value = value;
    setTimeout(() => {
      if (state4.value === value) {
        state4.value = '';
      }
    }, 2000);
  } catch {}
}
</script>

<template>
  <WbDialog
    :open="open"
    size="sm"
    :title="t('account.supportDialog.title')"
    :description="t('account.supportDialog.title')"
    data-testid="support-dialog"
    @update:open="$event || emit('close');"
  >
    <div v-if="computedValue.length" class="sd-list">
      <div v-for="item in computedValue" :key="item.kind + item.value" class="sd-item">
        <WbBadge variant="neutral" size="sm" class="sd-kind">{{ fn(item.kind) }}</WbBadge>
        <span class="sd-value">{{ item.value }}</span>
        <WbButton variant="outline" size="xs" class="sd-copy" @click="fn2(item.value)">{{ state4 === item.value ? t('account.supportDialog.copied') : t('account.supportDialog.copy') }}</WbButton>
      </div>
    </div>
    <WbEmpty v-else variant="compact" :title="t('account.supportDialog.empty')" />
  </WbDialog>
</template>

<style scoped>
.sd-list {
  flex-direction: column;
}

.sd-item,
.sd-list {
  display: flex;
  gap: 8px;
}

.sd-item {
  align-items: center;
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-md);
  padding: 8px 10px;
}

.sd-kind {
  flex-shrink: 0;
}

.sd-value {
  color: var(--wb-fg-0);
  flex: 1;
  font-size: var(--wb-text-sm);
  font-variant-numeric: tabular-nums;
  word-break: break-all;
}

.sd-copy {
  flex-shrink: 0;
}
</style>
