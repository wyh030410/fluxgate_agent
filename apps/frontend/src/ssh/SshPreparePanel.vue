<script>
import { CheckIcon, XIcon } from "lucide-vue-next";
import { computed, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbSpinner from "@/shared/WbSpinner.vue";

const const_va = ['resolving', 'connecting', 'sftp', 'preparing', 'ready'];
function fn_prepareSpaceNeeded(arg) {
  const value = const_va,
    value2 = arg.phase === 'failed' && arg.failedPhase ? value.indexOf(arg.failedPhase) : -1,
    value3 = value2 >= 0 ? value2 : value.indexOf(arg.phase),
    steps = value.map((id, index) => {
      let state = 'todo';
      return arg.phase === 'ready' ? state = 'done' : value3 >= 0 && (state = index < value3 ? 'done' : index === value3 ? value2 >= 0 ? 'failed' : 'active' : 'todo'), {
        id,
        labelKey: `workbench.ssh.step.${id}`,
        state
      };
    }),
    progress = arg.install.progress;
  return {
    steps,
    spaceKey: 'workbench.ssh.prepare.space_needed',
    spaceParams: {
      gb: Math.max(1, Math.round(arg.requiredBytes / 1024 ** 3))
    },
    installKey: progress ? `workbench.ssh.install.${progress.step}` : null,
    installParams: progress?.attempt ? {
      attempt: progress.attempt,
      max: progress.maxAttempts ?? progress.attempt
    } : {},
    noticeKeys: arg.notices.map(notice => `workbench.ssh.notice.${notice.key}`)
  };
}
</script>

<script setup>
const {
  t
} = useI18n();
const props = defineProps({
  attempt: {
    type: Object,
    required: true
  },
  host: {
    type: String,
    default: ''
  }
});
const computedValue = computed(() => fn_prepareSpaceNeeded(props.attempt));
const fn = arg => props.attempt.notices?.some(arg2 => arg2.key === arg);
</script>

<template>
  <section class="ssh-prepare" aria-live="polite">
    <h3 class="ssh-pp-title">{{ t('workbench.ssh.prepare.title', { host: host }) }}</h3>
    <ol class="ssh-pp-steps">
      <li v-for="step in computedValue.steps" :key="step.id" class="ssh-pp-step" :class="`is-${step.state}`">
        <span class="ssh-pp-mark" aria-hidden="true">
          <CheckIcon v-if="step.state === 'done'" :size="14" :stroke-width="2" />
          <WbSpinner v-else-if="step.state === 'active'" :size="14" :stroke-width="2" />
          <XIcon v-else-if="step.state === 'failed'" :size="14" :stroke-width="2" />
          <span v-else class="ssh-pp-dot" />
        </span>
        <span>{{ t(step.labelKey) }}</span>
      </li>
    </ol>
    <p v-if="computedValue.installKey &amp;&amp; attempt.phase === 'preparing'" class="ssh-pp-sub">{{ t(computedValue.installKey, computedValue.installParams) }}</p>
    <p class="ssh-pp-note">{{ t(computedValue.spaceKey, computedValue.spaceParams) }} {{ t('workbench.ssh.prepare.no_sudo') }}</p>
    <p v-for="noticeKey in computedValue.noticeKeys" :key="noticeKey" class="ssh-pp-note">{{ t(noticeKey) }}</p>
    <p v-if="fn('forwarding_ignored')" class="ssh-pp-note">{{ t('workbench.ssh.prepare.forwarding_note') }}</p>
    <p v-if="fn('max_sessions_logins')" class="ssh-pp-note">{{ t('workbench.ssh.prepare.max_sessions_note') }}</p>
  </section>
</template>

<style scoped>
.ssh-prepare {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ssh-pp-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  margin: 0;
}

.ssh-pp-steps {
  display: flex;
  flex-direction: column;
  gap: 8px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.ssh-pp-step {
  align-items: center;
  color: var(--wb-fg-3);
  display: flex;
  font-size: var(--wb-text-sm);
  gap: 10px;
  transition: color var(--wb-dur-fast) var(--wb-ease-out);
}

.ssh-pp-step.is-active,
.ssh-pp-step.is-done {
  color: var(--wb-fg-1);
}

.ssh-pp-step.is-done .ssh-pp-mark {
  color: var(--wb-success);
}

.ssh-pp-step.is-active .ssh-pp-mark {
  color: var(--wb-info);
}

.ssh-pp-step.is-failed {
  color: var(--wb-danger-fg);
}

.ssh-pp-step.is-failed .ssh-pp-mark {
  color: var(--wb-danger);
}

.ssh-pp-mark {
  align-items: center;
  display: inline-flex;
  flex-shrink: 0;
  height: 16px;
  justify-content: center;
  width: 16px;
}

.ssh-pp-dot {
  background: var(--wb-border-strong);
  border-radius: var(--wb-radius-pill);
  height: 6px;
  width: 6px;
}

.ssh-pp-sub {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm);
  margin: 0;
}

.ssh-pp-note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.55;
  margin: 0;
}

html.lite .ssh-pp-step {
  transition: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .ssh-pp-step {
    transition: none !important;
  }
}
</style>
