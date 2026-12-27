<script lang="ts">
import { ref } from "vue";

const DISMISSED = 'fluxgate.balanceNotice.dismissed:';
// Shared by the message boxes of a split view.
const dismissed = ref({});
function readDismissed(id) {
  try {
    return Number(localStorage.getItem(DISMISSED + id)) || 0;
  } catch {
    return 0;
  }
}
</script>

<script setup lang="ts">
// One line above the message box when the balance gets low. Nothing while it is unknown.
import { XIcon } from "lucide-vue-next";
import { computed, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { balanceNotice } from "@/shared/lib/lowBalance.js";
import { fn_bo2 } from "@/shared/lib/providerIcons.js";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { fn_Br } from "@/ssh/lib/workbenchUiState.js";

const { t } = useI18n();
const host = useWorkbenchHost();
const { account, balanceUsd, overview, refreshBalance } = useDesktopStatus();
const accountId = computed(() => account.value?.id ?? '');
const state = computed(() => {
  if ((host.settings.value?.machine?.['auth.mode'] ?? 'fluxgate') !== 'fluxgate') return null;
  // Looked at again with every answer about the balance, so that a closed line comes back after a day.
  void overview.value;
  return balanceNotice(balanceUsd.value, dismissed.value[accountId.value] ?? readDismissed(accountId.value));
});
const busy = computed(() => host.sessions.value.filter(session => fn_Br(session.state)).map(session => session.id));
watch(busy, (now, before) => {
  if (before.some(id => !now.includes(id))) refreshBalance();
});
function dismiss() {
  const at = Date.now();
  dismissed.value = { ...dismissed.value, [accountId.value]: at };
  try {
    localStorage.setItem(DISMISSED + accountId.value, String(at));
  } catch {}
}
const topUp = () => window.__fluxgateContactDeveloper?.();
</script>

<template>
  <div v-if="state" class="wb-low-balance" role="status" data-testid="low-balance-notice" :data-state="state">
    <span>{{ t('account.lowBalance.left', { amount: fn_bo2(balanceUsd) }) }}</span>
    <WbButton variant="outline" size="xs" data-testid="low-balance-topup" @click="topUp">{{ t('account.lowBalance.topUp') }}</WbButton>
    <WbButton
      v-if="state === 'low'"
      variant="ghost"
      size="icon-xs"
      :aria-label="t('account.lowBalance.dismiss')"
      :title="t('account.lowBalance.dismiss')"
      data-testid="low-balance-dismiss"
      @click="dismiss"
    >
      <XIcon :size="14" :stroke-width="1.75" aria-hidden="true" />
    </WbButton>
  </div>
</template>

<style scoped>
.wb-low-balance {
  align-items: center;
  color: var(--wb-fg-2);
  display: flex;
  font-size: var(--wb-text-sm,13px);
  gap: 8px;
  min-height: 26px;
}
</style>
