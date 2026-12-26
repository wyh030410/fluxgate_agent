<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import UnsavedQuestion from "@/shared/UnsavedQuestion.vue";
import { useUnsaved } from "@/shared/lib/unsaved.js";

// The app's registration at a server that does not register apps by itself.
const props = defineProps({
  server: {}
});
const emit = defineEmits(['close', 'submit']);
const { t } = useI18n();
const id = ref('');
const secret = ref('');
const port = ref('');
const { asking, remember, close, keep, discard } = useUnsaved(() => [id.value, secret.value, port.value], () => emit('close'));
const badPort = computed(() => port.value !== '' && !(Number.isInteger(Number(port.value)) && Number(port.value) >= 1024 && Number(port.value) <= 65535));
const redirect = computed(() => port.value === '' || badPort.value ? null : `http://127.0.0.1:${Number(port.value)}/callback`);
watch(() => props.server, server => {
  id.value = server?.auth?.clientId ?? '';
  secret.value = '';
  port.value = server?.auth?.callbackPort ? String(server.auth.callbackPort) : '';
  remember();
}, { immediate: true });
function submit() {
  if (badPort.value) return;
  emit('submit', id.value.trim() ? {
    oauthClientId: id.value.trim(),
    oauthClientSecret: secret.value || null,
    callbackPort: port.value === '' ? null : Number(port.value)
  } : { oauthClientId: null });
}
</script>

<template>
  <WbDialog
    :open="!!server"
    size="md"
    :title="t('workbenchMcp.client.title', { name: server?.name ?? '' })"
    :close-label="t('workbench.ext.mcp.close')"
    @update:open="$event || close()"
  >
    <form class="wb-mcp-client" data-testid="wb-mcp-client" @submit.prevent="submit">
      <p class="wb-mcp-note">{{ t('workbenchMcp.client.note') }}</p>
      <WbField id="wb-mcp-client-id" :label="t('workbenchMcp.client.id')">
        <WbInput id="wb-mcp-client-id" v-model="id" class="wb-mcp-mono" autocomplete="off" spellcheck="false" />
      </WbField>
      <WbField id="wb-mcp-client-secret" :label="t('workbenchMcp.client.secret')" :description="t('workbenchMcp.client.secretNote')">
        <WbInput id="wb-mcp-client-secret" v-model="secret" type="password" class="wb-mcp-mono" autocomplete="off" />
      </WbField>
      <WbField
        id="wb-mcp-client-port"
        :label="t('workbenchMcp.client.port')"
        :description="redirect ? t('workbenchMcp.client.redirect', { url: redirect }) : t('workbenchMcp.client.portNote')"
        :error="badPort ? t('workbenchMcp.client.portBad') : undefined"
      >
        <WbInput id="wb-mcp-client-port" v-model="port" type="number" autocomplete="off" />
      </WbField>
      <button type="submit" hidden="" />
    </form>
    <UnsavedQuestion :open="asking" @keep="keep" @discard="discard" />
    <template #footer>
      <WbButton variant="outline" @click="emit('close')">{{ t('workbench.ext.mcp.editor.cancel') }}</WbButton>
      <WbButton variant="default" data-testid="wb-mcp-client-submit" :disabled="badPort" @click="submit">{{ t('workbenchMcp.signIn') }}</WbButton>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-mcp-client {
  display: grid;
  gap: 14px;
}

.wb-mcp-client p {
  margin: 0;
}
</style>
