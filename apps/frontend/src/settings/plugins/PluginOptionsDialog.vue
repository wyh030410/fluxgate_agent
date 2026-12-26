<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbAlert from "@/shared/WbAlert.vue";
import WbButton from "@/shared/WbButton.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSelect from "@/shared/WbSelect.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import UnsavedQuestion from "@/shared/UnsavedQuestion.vue";
import { useUnsaved } from "@/shared/lib/unsaved.js";
import { pluginError } from "@/settings/plugins/lib/pluginBrowser.js";
import { const_pluginAdoptMcp } from "@/settings/plugins/lib/pluginsApi.js";

/** What the user fills in for a plugin. A secret value never comes back: the form only knows that there is one. */
const props = defineProps({
  plugin: { default: null }
});
const emit = defineEmits(['close', 'saved']);
const { t, te } = useI18n();
const options = ref(null);
const form = ref({});
const removed = ref({});
const errors = ref({});
const error = ref(null);
const busy = ref(false);
const { asking, remember, close, keep, discard } = useUnsaved(() => [form.value, removed.value], () => emit('close'));
const textOf = option => option.type === 'boolean' ? option.value ?? false : option.multiple ? (option.value ?? []).join('\n') : option.value === null ? '' : String(option.value);
async function load() {
  const { plugin } = props;
  options.value = null;
  error.value = null;
  errors.value = {};
  removed.value = {};
  form.value = {};
  if (!plugin) return;
  try {
    const result = await const_pluginAdoptMcp.options(plugin.id);
    if (props.plugin !== plugin) return;
    options.value = result.options;
    form.value = Object.fromEntries(result.options.map(option => [option.key, textOf(option)]));
    remember();
  } catch (err) {
    error.value = pluginError(err, t, te);
  }
}
watch(() => props.plugin, load, { immediate: true });
const choices = option => [...option.required ? [] : [{ value: '', label: t('workbenchPlugins.options.none') }], ...option.options.map(value => ({ value, label: value }))];
function describe(option) {
  const range = option.min !== undefined && option.max !== undefined ? t('workbenchPlugins.options.range', { min: option.min, max: option.max }) : null;
  return [option.description, range, option.multiple ? t('workbenchPlugins.options.lines') : null].filter(Boolean).join(' ') || undefined;
}
/** Only what changed is sent; `null` takes a value away. */
const values = computed(() => {
  const out = {};
  for (const option of options.value ?? []) {
    const value = form.value[option.key];
    if (option.sensitive) {
      if (value) out[option.key] = value;
      else if (removed.value[option.key]) out[option.key] = null;
      continue;
    }
    if (value === textOf(option)) continue;
    const text = typeof value === 'string' ? value.trim() : value;
    out[option.key] = option.type === 'boolean' ? value : option.multiple ? text ? text.split(/\r?\n/).map(line => line.trim()).filter(Boolean) : null : text === '' ? null : option.type === 'number' ? Number(text) : text;
  }
  return out;
});
async function save() {
  if (busy.value || !options.value) return;
  busy.value = true;
  error.value = null;
  errors.value = {};
  try {
    const { plugin } = await const_pluginAdoptMcp.setOptions(props.plugin.id, values.value);
    emit('saved', plugin);
  } catch (err) {
    const text = pluginError(err, t, te);
    let field = null;
    try {
      field = JSON.parse(err.data.error.detail)[0].field;
    } catch { /* Not about one of the fields. */ }
    if (field && options.value.some(option => option.key === field)) errors.value = { [field]: text };
    else error.value = text;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <WbDialog
    :open="!!plugin"
    size="md"
    :title="t('workbenchPlugins.options.title', { name: plugin?.name ?? '' })"
    :close-label="t('workbench.ext.mcp.close')"
    :close-disabled="busy"
    @update:open="$event || busy || close()"
  >
    <form class="wb-plugin-options" data-testid="wb-plugin-options" @submit.prevent="save">
      <p class="wb-mcp-note">{{ t('workbenchPlugins.options.note') }}</p>
      <WbSkeleton v-if="!options && !error" height="56px" />
      <WbField
        v-for="option in options ?? []"
        :id="`wb-plugin-option-${option.key}`"
        :key="option.key"
        :label="option.title"
        :description="describe(option)"
        :error="errors[option.key]"
        :required="option.required"
      >
        <WbSwitch v-if="option.type === 'boolean'" v-model="form[option.key]" :aria-label="option.title" />
        <WbSelect v-else-if="option.options && !option.multiple" v-model="form[option.key]" :options="choices(option)" :aria-label="option.title" />
        <WbTextarea v-else-if="option.multiple" :id="`wb-plugin-option-${option.key}`" v-model="form[option.key]" rows="3" spellcheck="false" />
        <template v-else-if="option.sensitive">
          <WbInput
            :id="`wb-plugin-option-${option.key}`"
            v-model="form[option.key]"
            type="password"
            autocomplete="new-password"
            :placeholder="option.set && !removed[option.key] ? t('workbenchPlugins.options.kept') : ''"
          />
          <WbButton v-if="option.set && !removed[option.key] && !form[option.key]" class="wb-plugin-options-forget" variant="ghost" size="xs" @click="removed = { ...removed, [option.key]: true }">{{ t('workbenchPlugins.options.forget') }}</WbButton>
        </template>
        <WbInput v-else :id="`wb-plugin-option-${option.key}`" v-model="form[option.key]" :type="option.type === 'number' ? 'number' : 'text'" step="any" autocomplete="off" spellcheck="false" />
      </WbField>
      <WbAlert v-if="error" variant="danger" :description="error" />
      <button type="submit" hidden="" />
    </form>
    <UnsavedQuestion :open="asking" @keep="keep" @discard="discard" />
    <template #footer>
      <WbButton variant="outline" :disabled="busy" @click="emit('close')">{{ t('workbench.ext.mcp.editor.cancel') }}</WbButton>
      <WbButton variant="default" data-testid="wb-plugin-options-save" :loading="busy" :disabled="busy || !options" @click="save">{{ t('workbenchPlugins.options.save') }}</WbButton>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-plugin-options {
  display: grid;
  gap: 14px;
}

.wb-plugin-options p {
  margin: 0;
}

.wb-plugin-options-forget {
  justify-self: start;
}
</style>
