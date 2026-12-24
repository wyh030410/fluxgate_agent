<script setup lang="ts">
import { unref } from "vue";
import { const_Wd } from "@/shared/lib/theme.js";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import LoginRequiredDialog from "@/shared/LoginRequiredDialog.vue";
import InsufficientBalanceDialog from "@/shared/InsufficientBalanceDialog.vue";
import SessionExpiredDialog from "@/shared/SessionExpiredDialog.vue";

const {
  showLoginRequiredDialog,
  showInsufficientBalanceDialog,
  showSessionExpiredDialog,
  closeLoginRequired,
  closeInsufficientBalance,
  closeSessionExpired
} = useDesktopStatus();
</script>

<template>
  <LoginRequiredDialog :open="showLoginRequiredDialog" @close="closeLoginRequired" />
  <InsufficientBalanceDialog :open="showInsufficientBalanceDialog" @close="closeInsufficientBalance" />
  <SessionExpiredDialog
    :open="showSessionExpiredDialog &amp;&amp; const_Wd !== 'code'"
    @close="closeSessionExpired"
  />
</template>
