<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { accountName } from "@/shared/lib/accountName.js";
import { greetingPeriod } from "@/ui/greeting/lib/greeting.js";

const {
  t
} = useI18n();
const {
  loggedIn,
  account
} = useDesktopStatus();
const name = computed(() => accountName(account.value, ''));
const computedValue = computed(() => {
  const value = greetingPeriod();
  return loggedIn.value && name.value ? t(`home.greetingNamed.${value}`, {
    name: name.value
  }) : t(`home.greeting.${value}`);
});
</script>

<template>
  <div class="home-page sh-scroll" data-testid="home-page">
    <div class="home-inner" data-testid="home-inner">
      <h1 class="home-greeting serif" data-testid="home-greeting">{{ computedValue }}</h1>
      <p class="home-hint" data-testid="home-hint">{{ t('home.pickWork') }}</p>
    </div>
  </div>
</template>

<style scoped>
.home-page {
  background: var(--sh-bg-page);
  flex: 1;
  height: 100%;
  justify-content: center;
  overflow-y: auto;
  padding: 24px 24px 12vh;
}

.home-inner,
.home-page {
  align-items: center;
  display: flex;
  flex-direction: column;
}

.home-inner {
  gap: 16px;
  max-width: 720px;
  width: 100%;
}

.home-greeting {
  color: var(--text-0);
  font-family: var(--font-content);
  font-size: 30px;
  font-weight: 400;
  letter-spacing: .01em;
  line-height: 1.3;
  margin: 0;
  text-align: center;
  -webkit-user-select: none;
  -moz-user-select: none;
  user-select: none;
}

.home-hint {
  color: var(--text-2);
  font-size: 15px;
  margin: 0;
}

@media (max-width:640px) {
  .home-page {
    padding: 20px 16px 6vh;
  }
  .home-greeting {
    font-size: 25px;
  }
}
</style>
