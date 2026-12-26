<script setup lang="ts">
import { computed, onMounted, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbInput from "@/shared/WbInput.vue";
import { request } from "@/shared/lib/api.js";
import { settingsTarget } from "@/shared/lib/settingsDialogState.js";

const { t, te, locale } = useI18n();
const bridge = globalThis.window?.studioDesktop?.workbench;
const pick = bridge?.pickCertificate;
const status = ref(null);
const busy = ref(false);
const failed = ref({ ca: null, client: null });
/** The key asked for a password: { certFile, keyFile }. */
const locked = ref(null);
const password = ref('');
const problemText = code => te(`wbSettings.network.certificates.problem.${code}`) ? t(`wbSettings.network.certificates.problem.${code}`) : t('wbSettings.network.certificates.problem.other');
const day = value => new Intl.DateTimeFormat(locale.value, { dateStyle: 'medium' }).format(new Date(value));
const named = cert => t('wbSettings.network.certificates.named', { name: cert.name, date: day(cert.expires) });
const caLine = computed(() => {
  const { ca } = status.value;
  if (!ca) return t('wbSettings.network.certificates.authorityDesc');
  if (ca.problem) return problemText(ca.problem);
  const more = ca.certificates.length - 1;
  return more ? t('wbSettings.network.certificates.namedMore', { first: named(ca.certificates[0]), count: more }) : named(ca.certificates[0]);
});
const clientLine = computed(() => {
  const { client } = status.value;
  if (!client) return t('wbSettings.network.certificates.clientDesc');
  if (client.problem) return problemText(client.problem);
  return client.engine ? named(client.certificate) : t('wbSettings.network.certificates.appOnly', { cert: named(client.certificate) });
});
/** Runs one change; a refusal is shown at its row and nothing was changed then. */
async function change(row, path, body) {
  busy.value = true;
  failed.value = { ...failed.value, [row]: null };
  try {
    status.value = await request('POST', `/workbench/company-network/${path}`, body);
    bridge?.desktopPrefsChanged?.();
    return null;
  } catch (error) {
    const hint = String(error?.data?.error?.hint ?? error?.error?.hint ?? error?.hint ?? '').replace(/^certificate_/, '');
    if (hint !== 'key_password_needed') failed.value = { ...failed.value, [row]: problemText(hint) };
    return hint || 'other';
  } finally {
    busy.value = false;
  }
}
async function chooseAuthority() {
  const file = await pick('authority');
  if (file?.ok) await change('ca', 'authority', { file: file.path });
}
async function chooseClient() {
  cancelPassword();
  const cert = await pick('certificate');
  if (!cert?.ok) return;
  const key = await pick('key');
  if (!key?.ok) return;
  const files = { certFile: cert.path, keyFile: key.path };
  if ((await change('client', 'client', files)) === 'key_password_needed') locked.value = files;
}
async function savePassword() {
  if (!password.value || busy.value) return;
  if (!(await change('client', 'client', { ...locked.value, password: password.value }))) cancelPassword();
}
function cancelPassword() {
  locked.value = null;
  password.value = '';
  failed.value = { ...failed.value, client: null };
}
const authorityRow = ref(null);
watch([settingsTarget, authorityRow], ([target, row]) => {
  if (target !== 'wb-network-authority-row' || !row) return;
  settingsTarget.value = null;
  row.scrollIntoView({ block: 'center' });
}, { flush: 'post', immediate: true });
onMounted(async () => {
  status.value = pick ? await request('GET', '/workbench/company-network').catch(() => null) : null;
});
</script>

<template>
  <template v-if="status">
    <div ref="authorityRow" class="wb-own-row is-ruled" data-testid="wb-network-authority-row">
      <div class="wb-own-main">
        <span class="wb-own-name">{{ t('wbSettings.network.certificates.authority') }}</span>
        <p class="wb-own-sub" :class="{ 'is-error': status.ca?.problem }" data-testid="wb-network-authority-line">{{ caLine }}</p>
        <p v-if="status.ca" class="wb-own-sub">{{ status.ca.file }}</p>
        <p v-if="failed.ca" class="wb-own-sub is-error" role="alert" data-testid="wb-network-authority-error">{{ failed.ca }}</p>
      </div>
      <div class="wb-own-control">
        <WbButton variant="outline" size="sm" :disabled="busy" data-testid="wb-network-authority-choose" @click="chooseAuthority">{{ t(status.ca ? 'wbSettings.network.certificates.replace' : 'wbSettings.network.certificates.choose') }}</WbButton>
        <WbButton v-if="status.ca" variant="ghost" size="sm" :disabled="busy" data-testid="wb-network-authority-remove" @click="change('ca', 'authority', { file: null })">{{ t('wbSettings.network.certificates.remove') }}</WbButton>
      </div>
    </div>
    <div class="wb-own-row is-ruled" data-testid="wb-network-client-row">
      <div class="wb-own-main">
        <span class="wb-own-name">{{ t('wbSettings.network.certificates.client') }}</span>
        <p class="wb-own-sub" :class="{ 'is-error': status.client?.problem }" data-testid="wb-network-client-line">{{ clientLine }}</p>
        <p v-if="status.client" class="wb-own-sub">{{ status.client.certFile }}</p>
        <p v-if="failed.client && !locked" class="wb-own-sub is-error" role="alert" data-testid="wb-network-client-error">{{ failed.client }}</p>
      </div>
      <div class="wb-own-control">
        <WbButton variant="outline" size="sm" :disabled="busy" data-testid="wb-network-client-choose" @click="chooseClient">{{ t(status.client ? 'wbSettings.network.certificates.replace' : 'wbSettings.network.certificates.choose') }}</WbButton>
        <WbButton v-if="status.client && !locked" variant="ghost" size="sm" :disabled="busy" data-testid="wb-network-client-remove" @click="change('client', 'client/remove', {})">{{ t('wbSettings.network.certificates.remove') }}</WbButton>
      </div>
    </div>
    <div v-if="locked" class="wb-own-row" data-testid="wb-network-client-password-row">
      <div class="wb-own-main">
        <p class="wb-own-sub">{{ t('wbSettings.network.certificates.passwordDesc') }}</p>
        <WbInput v-model="password" type="password" size="sm" autocomplete="off" :invalid="!!failed.client" :aria-label="t('wbSettings.network.certificates.password')" :placeholder="t('wbSettings.network.certificates.password')" data-testid="wb-network-client-password" @keydown.enter="savePassword" />
        <p v-if="failed.client" class="wb-own-sub is-error" role="alert" data-testid="wb-network-client-error">{{ failed.client }}</p>
      </div>
      <div class="wb-own-control">
        <WbButton size="sm" :disabled="busy || !password" data-testid="wb-network-client-password-save" @click="savePassword">{{ t('wbSettings.network.certificates.save') }}</WbButton>
        <WbButton variant="ghost" size="sm" data-testid="wb-network-client-password-cancel" @click="cancelPassword">{{ t('wbSettings.network.certificates.cancel') }}</WbButton>
      </div>
    </div>
  </template>
</template>

<style scoped>
.wb-own-row {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  min-width: 0;
  padding: 13px 18px;
}

.wb-own-row.is-ruled {
  border-top: 1px solid var(--wb-border);
}

.wb-own-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.wb-own-name {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  font-weight: 500;
  line-height: 1.35;
}

.wb-own-sub {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.45;
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-own-sub.is-error {
  color: var(--wb-danger-fg);
}

.wb-own-control {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}

@media (max-width:639px) {
  .wb-own-row {
    align-items: flex-start;
    flex-wrap: wrap;
  }
}
</style>
