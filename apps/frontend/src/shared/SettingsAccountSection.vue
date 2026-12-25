<script setup lang="ts">
import { computed, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { accountName } from "@/shared/lib/accountName.js";
import { fn_Aoe } from "@/shared/lib/settingsText.js";

const {
  t
} = useI18n();
const {
  loggedIn,
  account,
  loggingIn,
  statusLoaded,
  startLogin: startLogin2,
  logout: logout2
} = useDesktopStatus();
const state4 = ref(false);
watch(() => account.value?.avatar_url, () => {
  state4.value = false;
});
const computedValue = computed(() => accountName(account.value, t('account.defaultName')));
const computedValue2 = computed(() => fn_Aoe(computedValue.value));
</script>

<template>
  <div class="settings-pane" data-testid="settings-pane-account">
    <div class="settings-head">
      <h2 class="settings-title">{{ t('account.page.accountTitle') }}</h2>
      <p class="settings-desc">{{ t('account.page.accountDesc') }}</p>
    </div>
    <section
      v-if="statusLoaded &amp;&amp; !loggedIn"
      class="card acc-login-box"
      data-testid="settings-account-login-guide"
    >
      <h3 class="acc-sub-title serif">{{ t('account.login') }}</h3>
      <p class="acc-sub-desc">{{ t('account.loginDesc') }}</p>
      <div>
        <button
          type="button"
          class="sh-btn sh-btn-primary"
          :disabled="loggingIn"
          data-testid="settings-account-login-btn"
          @click="startLogin2()"
        >{{ loggingIn ? t('account.loggingIn') : t('account.login') }}</button>
      </div>
    </section>
    <section v-else-if="loggedIn" class="card acc-profile-card" data-testid="account-card-profile">
      <div class="acc-profile-left">
        <span class="acc-avatar">
          <img
            v-if="account?.avatar_url &amp;&amp; !state4"
            :src="account.avatar_url"
            alt=""
            class="acc-avatar-img"
            @error="state4 = true"
          >
          <span v-else class="acc-avatar-initial">{{ computedValue2 }}</span>
        </span>
        <div class="acc-profile-meta">
          <div class="acc-profile-name serif" data-testid="account-profile-name">{{ computedValue }}</div>
          <div v-if="account?.email_masked" class="acc-profile-email" data-testid="account-profile-email">{{ account.email_masked }}</div>
        </div>
      </div>
      <button type="button" class="sh-btn sh-btn-danger" data-testid="account-logout-btn" @click="logout2()">{{ t('account.logout') }}</button>
    </section>
  </div>
</template>

<style scoped>
.settings-pane {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin: 0 auto;
  max-width: 760px;
  width: 100%;
}

.settings-head {
  margin-bottom: 4px;
}

.settings-title {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: 23px;
  font-weight: 500;
  letter-spacing: -.01em;
  margin: 0;
}

.settings-desc {
  color: var(--text-2);
  font-size: 14px;
  line-height: 1.5;
  margin-top: 4px;
}

.card {
  background: var(--sh-bg-page,var(--bg-base));
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-md,12px);
  box-shadow: none;
}

.sections {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.svc-group {
  overflow: hidden;
}

.svc-group-head {
  align-items: center;
  border-bottom: 1px solid var(--border);
  display: flex;
  gap: 10px;
  padding: 14px 20px;
}

.svc-group-heading {
  min-width: 0;
}

.svc-group-title {
  color: var(--text-0);
  font-size: 15px;
  font-weight: 600;
}

.svc-group-sub {
  color: var(--text-3);
  font-size: 13px;
  margin-top: 2px;
}

.config-row {
  align-items: center;
  display: flex;
  gap: 12px;
  padding: 12px 20px;
  transition: background .12s var(--ease-out);
}

.config-row+.config-row {
  border-top: 1px solid var(--border);
}

.provider-badge {
  align-items: center;
  background: var(--accent);
  border-radius: 8px;
  box-shadow: none;
  color: var(--on-accent);
  display: flex;
  flex-shrink: 0;
  font-size: 14px;
  font-weight: 600;
  height: 34px;
  justify-content: center;
  width: 34px;
}

.provider-badge.style-badge {
  background: var(--bg-1);
  border: 1px solid var(--border);
  color: var(--text-1);
}

.provider-badge[data-provider=openai] {
  background: #10a37f;
}

.provider-badge[data-provider=gemini] {
  background: #4285f4;
}

.provider-badge[data-provider=volcengine] {
  background: #ff5c39;
}

.provider-badge.has-icon {
  background: var(--bg-2);
}

.provider-badge-icon {
  height: 20px;
  -o-object-fit: contain;
  object-fit: contain;
  width: 20px;
}

.config-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.config-line {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}

.config-name {
  color: var(--text-0);
  font-size: 14.5px;
  font-weight: 600;
}

.config-sub {
  color: var(--text-3);
  font-size: 12.5px;
}

.config-empty {
  color: var(--text-3);
  font-size: 13px;
  padding: 14px 20px;
}

.config-switch {
  cursor: pointer;
  display: inline-flex;
  flex-shrink: 0;
}

.config-switch input:focus-visible+.switch {
  box-shadow: 0 0 0 3.5px var(--button-focus);
}

.btn-icon.btn-sm {
  height: 30px;
  min-height: 30px;
  min-width: 30px;
  width: 30px;
}

.config-tip {
  color: var(--text-3);
  cursor: help;
  display: inline-flex;
  margin-left: 4px;
  vertical-align: middle;
}

.lang-picker {
  background: var(--bg-2);
  border: 1px solid var(--border);
  border-radius: var(--sh-radius-sm,8px);
  display: inline-flex;
  flex-shrink: 0;
  gap: 2px;
  padding: 2px;
}

.lang-option {
  background: transparent;
  border: none;
  border-radius: 6px;
  color: var(--text-2);
  cursor: pointer;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  font-weight: 500;
  line-height: 1;
  min-height: 26px;
  padding: 0 12px;
  transition: background .12s var(--ease-out),color .12s var(--ease-out);
  white-space: nowrap;
}

.lang-option.on,
.lang-option:hover {
  color: var(--text-0);
}

.lang-option.on {
  background: var(--bg-base);
  box-shadow: 0 0 0 1px var(--border);
  font-weight: 600;
}

.lang-option:focus-visible {
  box-shadow: 0 0 0 2px var(--button-focus);
  outline: none;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.field-label {
  color: var(--text-1);
  font-size: 13px;
  font-weight: 550;
}

.field-hint {
  color: var(--text-3);
  font-size: 12px;
  margin-top: 2px;
}

.required {
  color: var(--error);
}

.config-dialog {
  width: min(720px,calc(100vw - 40px));
}

.config-dialog-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.dialog-sub {
  color: var(--text-2);
  font-size: 13px;
  margin-top: 4px;
}

.acc-login-box {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 24px 22px;
}

.acc-sub-title {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: 17px;
  font-weight: 500;
  margin: 0;
}

.acc-sub-desc {
  color: var(--text-2);
  font-size: var(--sh-font-sub);
  margin: 0 0 4px;
}

.acc-profile-card {
  align-items: center;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  padding: 20px 22px;
}

.acc-profile-left {
  align-items: center;
  display: flex;
  gap: 14px;
  min-width: 0;
}

.acc-avatar {
  align-items: center;
  background: var(--bg-2);
  border: 1px solid var(--border-strong);
  border-radius: 50%;
  color: var(--text-0);
  display: inline-flex;
  flex-shrink: 0;
  height: 40px;
  justify-content: center;
  overflow: hidden;
  width: 40px;
}

.acc-avatar-img {
  height: 100%;
  -o-object-fit: cover;
  object-fit: cover;
  width: 100%;
}

.acc-avatar-initial {
  font-size: 16px;
  font-weight: 600;
}

.acc-profile-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.acc-profile-name {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: 16px;
  font-weight: 500;
}

.acc-profile-email,
.acc-profile-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.acc-profile-email {
  color: var(--text-3);
  font-size: var(--sh-font-xs);
}
</style>
