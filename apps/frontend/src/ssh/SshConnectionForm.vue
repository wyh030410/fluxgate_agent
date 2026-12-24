<script>
import { computed, onMounted, reactive, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import { const_Be, fn_Ut } from "@/ssh/lib/provisionState.js";

const const_Ys = 200;
const const_Js = /^[A-Za-z0-9._][A-Za-z0-9._-]{0,63}$/;
const const_Zs2 = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,252}$/;
const const_Xs = /^\[[0-9A-Fa-f:.]+(?:%[A-Za-z0-9._-]+)?\]$/;
function fn_Qs(host) {
  const value = host.lastIndexOf('@');
  return value <= 0 ? {
    user: null,
    host
  } : {
    user: host.slice(0, value),
    host: host.slice(value + 1)
  };
}
function fn_qs2(arg) {
  const value = arg.trim();
  if (!value) return 'host_required';
  if (value.startsWith('-')) return 'host_leading_dash';
  if (const_Be.test(value) || /[\s"'`$;&|<>\\]/.test(value)) return 'host_invalid';
  const {
    user,
    host
  } = fn_Qs(value);
  return user !== null && !const_Js.test(user) ? 'host_invalid' : host.startsWith('-') ? 'host_leading_dash' : const_Zs2.test(host) || const_Xs.test(host) ? null : 'host_invalid';
}
function fn_ea(arg) {
  if (arg == null) return null;
  const value = String(arg).trim();
  if (!value) return null;
  if (!/^\d{1,5}$/.test(value)) return 'invalid';
  const value2 = Number(value);
  return value2 >= 1 && value2 <= 65535 ? value2 : 'invalid';
}
function fn_ta(arg) {
  const errors = [],
    sshHost = (arg.sshHost ?? '').trim(),
    code = fn_qs2(sshHost);
  if (code) {
    errors.push({
      field: 'sshHost',
      code
    });
  }
  const port = fn_ea(arg.port);
  if (port === 'invalid') {
    errors.push({
      field: 'port',
      code: 'port_invalid'
    });
  }
  let identityFile = (arg.identityFile ?? '').trim() || null;
  if (identityFile) {
    if (const_Be.test(identityFile) || identityFile.startsWith('-')) {
      errors.push({
        field: 'identityFile',
        code: 'key_invalid'
      });
    } else {
      if (/\.ppk$/i.test(identityFile)) {
        errors.push({
          field: 'identityFile',
          code: 'key_ppk'
        });
      }
    }
  } else {
    identityFile = null;
  }
  const worktreeFolder = (arg.worktreeFolder ?? '').trim() || null;
  if (worktreeFolder && !fn_Ut(worktreeFolder)) {
    errors.push({
      field: 'worktreeFolder',
      code: 'folder_invalid'
    });
  }
  const value = (arg.name ?? '').trim();
  return value.length > const_Ys ? errors.push({
    field: 'name',
    code: 'name_too_long'
  }) : const_Be.test(value) && errors.push({
    field: 'name',
    code: 'name_invalid'
  }), errors.length ? {
    ok: false,
    errors
  } : {
    ok: true,
    value: {
      name: value || sshHost,
      sshHost,
      port,
      identityFile,
      worktreeFolder
    }
  };
}
</script>

<script setup>
const {
  t
} = useI18n();
const props = defineProps({
  initial: {
    type: Object,
    default: () => ({})
  },
  mode: {
    type: String,
    default: 'add'
  },
  busy: {
    type: Boolean,
    default: false
  },
  serverErrors: {
    type: Array,
    default: () => []
  }
});
const emit = defineEmits(['submit', 'cancel']);
const state = reactive({
  name: props.initial.name ?? '',
  sshHost: props.initial.sshHost ?? '',
  port: props.initial.port == null ? '' : String(props.initial.port),
  identityFile: props.initial.identityFile ?? '',
  worktreeFolder: props.initial.worktreeFolder ?? ''
});
const errors = ref([]);
const hostInput = ref(null);
const computedValue = computed(() => errors.value.length ? errors.value : props.serverErrors);
function fn(arg) {
  const value = computedValue.value.find(item => item.field === arg);
  return value ? `workbench.ssh.form.error.${value.code}` : '';
}
function fn2() {
  const value = fn_ta(state);
  if (!value.ok) {
    errors.value = value.errors;
    return;
  }
  errors.value = [];
  emit('submit', value.value);
}
defineExpose({
  content: () => state
});
onMounted(() => hostInput.value?.focus?.());
</script>

<template>
  <form class="ssh-form" novalidate="" @submit.prevent="fn2">
    <h2 v-if="mode === 'edit'" class="ssh-form-title">{{ t('workbench.ssh.form.edit_title') }}</h2>
    <WbField
      :label="t('workbench.ssh.form.name')"
      :error="fn('name') ? t(fn('name')) : undefined"
      :disabled="busy"
    >
      <WbInput
        v-model="state.name"
        type="text"
        maxlength="200"
        :placeholder="state.sshHost.trim() || t('workbench.ssh.form.name_placeholder')"
        :disabled="busy"
      />
    </WbField>
    <WbField
      :label="t('workbench.ssh.form.ssh_host')"
      :error="fn('sshHost') ? t(fn('sshHost')) : undefined"
      :disabled="busy"
    >
      <WbInput
        ref_key="hostInput"
        ref="hostInput"
        v-model="state.sshHost"
        class="ssh-mono"
        type="text"
        autocomplete="off"
        spellcheck="false"
        :placeholder="t('workbench.ssh.form.ssh_host_placeholder')"
        :disabled="busy"
      />
    </WbField>
    <div class="ssh-row2">
      <WbField
        class="ssh-port"
        :label="t('workbench.ssh.form.port')"
        :error="fn('port') ? t(fn('port')) : undefined"
        :disabled="busy"
      >
        <WbInput
          v-model="state.port"
          class="ssh-mono"
          type="text"
          inputmode="numeric"
          :placeholder="t('workbench.ssh.form.port_placeholder')"
          :disabled="busy"
        />
      </WbField>
      <WbField
        class="ssh-grow"
        :label="t('workbench.ssh.form.key')"
        :error="fn('identityFile') ? t(fn('identityFile')) : undefined"
        :disabled="busy"
      >
        <WbInput
          v-model="state.identityFile"
          class="ssh-mono"
          type="text"
          spellcheck="false"
          :placeholder="t('workbench.ssh.form.key_placeholder')"
          :disabled="busy"
        />
      </WbField>
    </div>
    <p class="ssh-hint">{{ t('workbench.ssh.form.key_explain') }}</p>
    <WbField
      :label="t('workbench.ssh.form.worktree')"
      :error="fn('worktreeFolder') ? t(fn('worktreeFolder')) : undefined"
      :disabled="busy"
    >
      <WbInput
        v-model="state.worktreeFolder"
        class="ssh-mono"
        type="text"
        spellcheck="false"
        :placeholder="t('workbench.ssh.form.worktree_placeholder')"
        :disabled="busy"
      />
    </WbField>
    <footer class="ssh-actions">
      <WbButton type="button" variant="secondary" :disabled="busy" @click="emit('cancel')">{{ t('workbench.ssh.form.cancel') }}</WbButton>
      <WbButton type="submit" variant="default" :loading="busy">{{ mode === 'edit' ? t('workbench.ssh.form.save') : t('workbench.ssh.form.submit') }}</WbButton>
    </footer>
  </form>
</template>

<style scoped>
.ssh-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.ssh-form-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-base);
  font-weight: 600;
  margin: 0 0 2px;
}

.ssh-mono :deep(.wb-input) {
  font-family: var(--font-mono,ui-monospace,monospace);
  font-size: var(--wb-text-xs);
}

.ssh-row2 {
  display: flex;
  gap: 12px;
}

.ssh-port {
  flex: none;
  width: 148px;
}

.ssh-grow {
  flex: 1;
}

.ssh-hint {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.5;
  margin: -4px 0 0;
}

.ssh-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
  margin-top: 6px;
}

@media (max-width:560px) {
  .ssh-row2 {
    flex-direction: column;
  }
  .ssh-port {
    width: auto;
  }
}
</style>
