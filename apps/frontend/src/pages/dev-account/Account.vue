<script setup lang="ts">
import { ref, unref } from "vue";
import { openSettings } from "@/shared/lib/settingsDialogState.js";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import InsufficientBalanceDialog from "@/shared/InsufficientBalanceDialog.vue";
import SessionExpiredDialog from "@/shared/SessionExpiredDialog.vue";
import SupportDialog from "@/shared/SupportDialog.vue";
import CommunityDialog from "@/account/menu/CommunityDialog.vue";
import AccountMenu from "@/account/menu/AccountMenu.vue";

const open = ref(false);
const devMenuBtn = ref(null);
const open2 = ref(false);
const open3 = ref(false);
const state = ref(false);
function fn() {
  state.value = true;
  setTimeout(() => {
    state.value = false;
  }, 5000);
}
const {
  loggedIn,
  account,
  overview,
  loggingIn,
  statusLoaded,
  balanceUsd,
  support,
  startLogin,
  logout,
  refreshOverview,
  showLoginRequired,
  showInsufficientBalance,
  showSessionExpired,
  showInsufficientBalanceDialog,
  showSessionExpiredDialog,
  closeInsufficientBalance,
  closeSessionExpired
} = useDesktopStatus();
</script>

<template>
  <div class="dev-account sh-scroll">
    <h2>AccountMenu 浮层调试</h2>
    <div class="banner-sim sh-card">
      <div class="dev-row">
        <button
          ref_key="devMenuBtn"
          ref="devMenuBtn"
          type="button"
          class="sh-btn sh-btn-secondary"
          @click="open = !open"
        > 弹出 AccountMenu </button>
        <button v-if="!loggedIn" type="button" class="sh-btn sh-btn-primary" @click="startLogin()"> 登录 Fluxgate Agent </button>
        <button v-else type="button" class="sh-btn sh-btn-secondary" @click="logout()"> 退出登录 ({{ account?.username || account?.email_masked }}) </button>
        <button type="button" class="sh-btn sh-btn-secondary" @click="refreshOverview()"> 刷新概览 </button>
        <button type="button" class="sh-btn sh-btn-ghost" @click="openSettings('usage')">打开用量弹窗</button>
      </div>
      <AccountMenu v-model:open="open" :anchor-el="devMenuBtn" />
    </div>
    <h2>联系支持（SupportDialog）</h2>
    <div>
      <button type="button" class="sh-btn sh-btn-secondary" @click="open2 = true">打开联系支持</button>
    </div>
    <SupportDialog :open="open2" @close="open2 = false" />
    <h2>加入社群（CommunityDialog）</h2>
    <div>
      <button type="button" class="sh-btn sh-btn-secondary" @click="open3 = true">打开加入社群</button>
    </div>
    <CommunityDialog :open="open3" @close="open3 = false" />
    <h2>全局对话框调试</h2>
    <div class="dev-row">
      <button type="button" class="sh-btn sh-btn-secondary" @click="showLoginRequired()">未配置登录引导弹窗</button>
      <button type="button" class="sh-btn sh-btn-secondary" @click="showInsufficientBalance()">余额不足弹窗</button>
      <button type="button" class="sh-btn sh-btn-secondary" @click="showSessionExpired()">会话失效弹窗</button>
    </div>
    <InsufficientBalanceDialog :open="showInsufficientBalanceDialog" @close="closeInsufficientBalance" />
    <SessionExpiredDialog :open="showSessionExpiredDialog" @close="closeSessionExpired" />
    <h2>状态</h2>
    <pre class="dev-json">{{ JSON.stringify({ loggedIn: loggedIn, account: account, balanceUsd: balanceUsd, loggingIn: loggingIn, statusLoaded: statusLoaded }, null, 2) }}</pre>
    <h2>概览原始数据</h2>
    <pre class="dev-json">{{ JSON.stringify(overview, null, 2) }}</pre>
    <h2>支持原始数据</h2>
    <pre class="dev-json">{{ JSON.stringify(support, null, 2) }}</pre>
  </div>
</template>

<style scoped>
.dev-account {
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
  max-width: 900px;
  overflow-y: auto;
  padding: 32px;
}

.dev-account h2 {
  border-bottom: 1px solid var(--border);
  color: var(--text-3);
  font-size: 13px;
  font-weight: 600;
  margin: 12px 0 4px;
  padding-bottom: 6px;
}

.dev-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.dev-json {
  background: var(--bg-0);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text-2);
  font-size: 12px;
  max-height: 300px;
  overflow-x: auto;
  overflow-y: auto;
  padding: 12px;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
