<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbAlert from "@/shared/WbAlert.vue";
import WbBlocked from "@/shared/WbBlocked.vue";
import WbButton from "@/shared/WbButton.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbField from "@/shared/WbField.vue";
import WbInput from "@/shared/WbInput.vue";
import WbSelect from "@/shared/WbSelect.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import UnsavedQuestion from "@/shared/UnsavedQuestion.vue";
import { useUnsaved } from "@/shared/lib/unsaved.js";
import { errorHint, libraryApi } from "@/settings/library/libraryApi.js";

const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  kind: {
    default: 'skill'
  },
  // The item to edit, or null for a new one.
  item: {
    default: null
  },
  where: {
    default: () => ({})
  },
  project: {
    default: null
  },
  personal: {
    type: Boolean,
    default: true
  }
});
const emit = defineEmits(['close', 'saved']);
const {
  t,
  te
} = useI18n();
const text = key => t(`wbLibrary.${props.kind}.${key}`);
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const blank = () => ({
  scope: props.personal ? 'personal' : 'project',
  name: '',
  description: '',
  body: '',
  tools: '',
  model: ''
});
const form = ref(blank());
const { asking, remember, close, keep, discard } = useUnsaved(() => form.value, () => emit('close'));
const loading = ref(false);
const saving = ref(false);
const problem = ref('');
const scopes = computed(() => [...(props.personal ? ['personal'] : []), ...(props.project ? ['project'] : [])].map(value => ({
  value,
  label: t(`wbLibrary.scope.${value}`)
})));
// The names that Claude Code knows for the models of an account, and one that is in the file already.
const models = computed(() => [...new Set(['', 'sonnet', 'opus', 'haiku', form.value.model])].map(value => ({
  value: value || 'inherit',
  label: value ? value.replace(/^[a-z]/, letter => letter.toUpperCase()) : t('wbLibrary.modelInherit')
})));
const nameError = computed(() => !props.item && form.value.name && !NAME.test(form.value.name) ? t('wbLibrary.error.library_name') : undefined);
const ready = computed(() => !loading.value && form.value.name && !nameError.value && form.value.description.trim() && form.value.body.trim());
/** Why "Save" cannot be pressed yet. */
const blocked = computed(() => {
  if (loading.value || ready.value) return '';
  return nameError.value ?? t(`wbLibrary.missing.${!form.value.name ? 'name' : !form.value.description.trim() ? 'description' : 'body'}`);
});
const failed = error => {
  const key = `wbLibrary.error.${errorHint(error)}`;
  problem.value = t(te(key) ? key : 'wbLibrary.actionFailed');
};
watch(() => props.open, async open => {
  if (!open) return;
  problem.value = '';
  form.value = blank();
  remember();
  const item = props.item;
  if (!item) return;
  loading.value = true;
  try {
    const value = await libraryApi.read(props.where, {
      kind: item.kind,
      scope: item.source,
      id: item.id
    });
    form.value = {
      scope: item.source,
      name: item.id,
      description: value.item.description,
      body: value.item.body,
      tools: value.item.tools ?? '',
      model: value.item.model === 'inherit' ? '' : value.item.model ?? ''
    };
    remember();
  } catch (error) {
    failed(error);
  } finally {
    loading.value = false;
  }
});
async function save() {
  if (saving.value || !ready.value) return;
  saving.value = true;
  problem.value = '';
  try {
    const { tools, model, ...rest } = form.value;
    await libraryApi.save(props.where, {
      ...rest,
      kind: props.kind,
      editing: !!props.item,
      ...(props.kind === 'agent' ? { tools: tools.trim() || null, model: model || null } : {})
    });
    emit('saved');
  } catch (error) {
    failed(error);
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <WbDialog
    :open="open"
    size="lg"
    :title="text(item ? 'edit' : 'create')"
    :close-label="t('workbench.ext.mcp.close')"
    :close-disabled="saving"
    @update:open="$event || saving || close()"
  >
    <div class="wb-library-form" data-testid="wb-library-form">
      <WbSkeleton v-if="loading" height="200px" />
      <template v-else>
        <WbField v-if="!item && scopes.length > 1" :label="t('wbLibrary.scope.label')" :description="t(`wbLibrary.scopeHint.${form.scope}`)">
          <WbSelect
            v-model="form.scope"
            :options="scopes"
            data-testid="wb-library-scope"
            :aria-label="t('wbLibrary.scope.label')"
          />
        </WbField>
        <WbField :label="t('wbLibrary.name')" :description="nameError ? undefined : text('nameHint')" :error="nameError">
          <WbInput
            v-model="form.name"
            :readonly="!!item"
            maxlength="64"
            spellcheck="false"
            data-testid="wb-library-name"
          />
        </WbField>
        <WbField :label="t('wbLibrary.description')" :description="text('descriptionHint')">
          <WbTextarea
            v-model="form.description"
            :rows="2"
            maxlength="1024"
            data-testid="wb-library-description"
          />
        </WbField>
        <WbField :label="t('wbLibrary.instructions')" :description="text('bodyHint')">
          <WbTextarea
            v-model="form.body"
            :rows="9"
            maxlength="200000"
            class="wb-library-body"
            data-testid="wb-library-body"
          />
        </WbField>
        <template v-if="kind === 'agent'">
          <WbField :label="t('wbLibrary.tools')" :description="t('wbLibrary.toolsHint')">
            <WbInput v-model="form.tools" spellcheck="false" maxlength="4000" data-testid="wb-library-tools" />
          </WbField>
          <WbField :label="t('wbLibrary.model')">
            <WbSelect
              :model-value="form.model || 'inherit'"
              :options="models"
              :aria-label="t('wbLibrary.model')"
              data-testid="wb-library-model"
              @update:modelValue="form.model = $event === 'inherit' ? '' : $event"
            />
          </WbField>
        </template>
      </template>
      <WbAlert v-if="problem" variant="danger" :description="problem" data-testid="wb-library-problem" />
      <UnsavedQuestion :open="asking" @keep="keep" @discard="discard" />
    </div>
    <template #footer>
      <WbButton variant="outline" :disabled="saving" @click="emit('close')">{{ t('workbench.ext.mcp.editor.cancel') }}</WbButton>
      <WbBlocked :reason="blocked">
        <WbButton
          variant="default"
          :loading="saving"
          :disabled="!ready || saving"
          data-testid="wb-library-save"
          @click="save"
        >{{ t('wbLibrary.save') }}</WbButton>
      </WbBlocked>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-library-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.wb-library-body :deep(textarea) {
  min-height: 200px;
  font-family: var(--font-mono,ui-monospace,monospace);
}
</style>
