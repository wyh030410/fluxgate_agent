<script>
import { CheckIcon, CopyIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { useAnchoredToast } from "@/shared/lib/anchoredToast.js";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";

const const_ia = ['HOST_KEY_UNKNOWN', 'HOST_KEY_CHANGED', 'HOST_KEY_UNVERIFIABLE', 'HOST_KEY_REJECTED', 'KNOWN_HOSTS_DISABLED', 'OPENSSH_CLIENT_MISSING', 'SFTP_UNAVAILABLE', 'SFTP_NOT_STARTED', 'SESSION_LIMIT', 'ENOSPC', 'EDQUOT', 'CLI_UNRESPONSIVE', 'SERVER_NOT_RUNNABLE', 'SETUP_DIR_NOEXEC', 'DOWNLOAD_BUSY', 'UNSUPPORTED_ARCH', 'UNSUPPORTED_OS', 'LIBC_UNSUPPORTED', 'SHELL_BROKEN', 'ENGINE_CHECKSUM_MISMATCH', 'ENGINE_NOT_PINNED', 'ENGINE_DOWNLOAD_FAILED', 'CONNECT_TIMEOUT', 'LOGIN_SILENT_TIMEOUT', 'AUTH_FAILED', 'CONNECTION_REFUSED', 'HOST_UNRESOLVED', 'CONNECTION_CLOSED', 'PROXYJUMP_UNSUPPORTED', 'PROXYCOMMAND_NEEDS_SH', 'PPK_KEY_UNSUPPORTED', 'BUILTIN_CLIENT_UNAVAILABLE', 'HOST_NOT_ALLOWED', 'ASKPASS_UNAVAILABLE', 'PROMPT_CANCELLED', 'CANCELLED', 'SSH_FAILED'];
const const_da = ['review_key', 'retry', 'retry_later', 'switch_openssh', 'install_openssh', 'copy_command', 'view_details', 'edit_connection', 'cancel', 'free_local_space', 'free_remote_space', 'contact_admin', 'fix_known_hosts_setting'];
const const_ca = ['check_host_key', 'show_trusted_keys', 'show_trusted_keys_jump', 'remove_saved_key', 'check_sftp', 'remote_check', 'remote_log', 'check_shell', 'check_login', 'convert_ppk', 'set_known_hosts'];
const workbenchSshErrorText = 'workbench.ssh.error';
function fn_ma(arg) {
  const value = const_ia.includes(arg.code) ? arg.code : 'SSH_FAILED',
    actions = arg.actions.filter(action => action !== 'view_details' && action !== 'copy_command' && const_da.includes(action)).map((id, index) => ({
      id,
      labelKey: `workbench.ssh.action.${id}`,
      primary: index === 0
    })),
    commands = arg.commands.map(command => ({
      labelKey: `workbench.ssh.command.${const_ca.includes(command.label) ? command.label : 'generic'}`,
      command: command.command
    }));
  return {
    titleKey: `${workbenchSshErrorText}.${value}.title`,
    reasonKey: `${workbenchSshErrorText}.${value}.reason`,
    nextKey: `${workbenchSshErrorText}.${value}.next`,
    sideKey: `workbench.ssh.side.${arg.side}`,
    params: {
      host: '',
      ...arg.params
    },
    actions,
    commands,
    technical: `[${arg.code}]${arg.detail ? `
${arg.detail}` : ''}`
  };
}
</script>

<script setup>
const {
  t
} = useI18n();
const anchoredToast = useAnchoredToast();
const props = defineProps({
  failure: {
    type: Object,
    required: true
  }
});
const emit = defineEmits(['action']);
const computedValue = computed(() => fn_ma(props.failure));
const ariaExpanded = ref(false);
const state = ref('');
async function fn(arg, value) {
  const currentTarget = arg?.currentTarget ?? null;
  try {
    await navigator.clipboard.writeText(value);
    state.value = value;
    anchoredToast.show(currentTarget, t('workbench.ssh.command.copied'), {
      duration: 1500
    });
    setTimeout(() => {
      if (state.value === value) {
        state.value = '';
      }
    }, 1500);
  } catch {}
}
</script>

<template>
  <section class="ssh-error-card" role="alert">
    <header class="ssh-ec-head">
      <span class="ssh-ec-dot" aria-hidden="true" />
      <h3 class="ssh-ec-title">{{ t(computedValue.titleKey, computedValue.params) }}</h3>
    </header>
    <p class="ssh-ec-side">{{ t(computedValue.sideKey) }}</p>
    <p class="ssh-ec-text">{{ t(computedValue.reasonKey, computedValue.params) }}</p>
    <p class="ssh-ec-text">{{ t(computedValue.nextKey, computedValue.params) }}</p>
    <ul v-if="computedValue.commands.length" class="ssh-ec-commands">
      <li v-for="command in computedValue.commands" :key="command.command">
        <span class="ssh-ec-cmd-label">{{ t(command.labelKey) }}</span>
        <div class="ssh-ec-cmd">
          <code class="ssh-mono">{{ command.command }}</code>
          <WbTooltip
            :text="state === command.command ? t('workbench.ssh.command.copied') : t('workbench.ssh.command.copy')"
          >
            <WbButton
              size="icon-xs"
              variant="ghost"
              :aria-label="t('workbench.ssh.command.copy')"
              @click="fn($event, command.command)"
            >
              <CheckIcon v-if="state === command.command" :size="14" :stroke-width="1.75" />
              <CopyIcon v-else :size="14" :stroke-width="1.75" />
            </WbButton>
          </WbTooltip>
        </div>
      </li>
    </ul>
    <footer class="ssh-ec-actions">
      <WbButton
        v-for="action in computedValue.actions"
        :key="action.id"
        size="sm"
        :variant="action.primary ? 'default' : 'secondary'"
        @click="emit('action', action.id)"
      >{{ t(action.labelKey) }}</WbButton>
      <WbButton size="sm" variant="ghost" :aria-expanded="ariaExpanded" @click="ariaExpanded = !ariaExpanded">{{ ariaExpanded ? t('workbench.ssh.details.hide') : t('workbench.ssh.details.view') }}</WbButton>
    </footer>
    <pre v-if="ariaExpanded" class="ssh-ec-details ssh-mono" :aria-label="t('workbench.ssh.details.technical')">{{ computedValue.technical }}</pre>
  </section>
</template>

<style scoped>
.ssh-error-card {
  animation: ssh-fade var(--wb-dur-fast) var(--wb-ease-out);
  background: var(--wb-danger-bg);
  border: 1px solid color-mix(in srgb,var(--wb-danger) 30%,transparent);
  border-radius: var(--wb-radius-lg);
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 14px 16px;
}

.ssh-ec-head {
  align-items: center;
  display: flex;
  gap: 8px;
}

.ssh-ec-dot {
  background: var(--wb-danger);
  border-radius: var(--wb-radius-pill);
  flex-shrink: 0;
  height: 8px;
  width: 8px;
}

.ssh-ec-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  margin: 0;
}

.ssh-ec-side {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  margin: 0;
}

.ssh-ec-text {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  line-height: 1.55;
  margin: 0;
}

.ssh-ec-commands {
  display: flex;
  flex-direction: column;
  gap: 8px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.ssh-ec-cmd-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.ssh-ec-cmd {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-sm);
  display: flex;
  gap: 6px;
  margin-top: 4px;
  padding: 6px 6px 6px 10px;
}

.ssh-ec-cmd code {
  color: var(--wb-fg-1);
  flex: 1;
  font-size: var(--wb-text-xs);
  min-width: 0;
  overflow-x: auto;
  -webkit-user-select: all;
  -moz-user-select: all;
  user-select: all;
  white-space: pre;
}

.ssh-mono {
  font-family: var(--font-mono,ui-monospace,monospace);
}

.ssh-ec-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}

.ssh-ec-details {
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-sm);
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  margin: 0;
  max-height: 220px;
  overflow: auto;
  padding: 10px 12px;
  white-space: pre-wrap;
  word-break: break-word;
}

@keyframes ssh-fade {
  0% {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

html.lite .ssh-error-card {
  animation: none !important;
}

@media (prefers-reduced-motion:reduce) {
  .ssh-error-card {
    animation: none !important;
  }
}
</style>
