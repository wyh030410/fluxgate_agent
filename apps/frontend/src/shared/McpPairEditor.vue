<script lang="ts">
import { LockIcon, PlusIcon, UnlockIcon, XIcon } from "lucide-vue-next";
import { unref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbTooltip from "@/shared/WbTooltip.vue";
import WbInput from "@/shared/WbInput.vue";
import { fn_Ci, fn_hC2 } from "@/shared/lib/mcpApi.js";

function fn__be(arg, arg2, arg3, arg4) {
  return arg[`${arg2}[${arg3}].key`] ?? arg[`${arg2}[${arg3}]`] ?? (arg4 ? arg[`${arg2}.${arg4.trim()}`] : undefined) ?? null;
}
</script>

<script setup lang="ts">
const props = defineProps({
  kind: {},
  rows: {},
  errors: {},
  label: {},
  note: {},
  addLabel: {}
});
const emit = defineEmits(['update']);
const {
  t
} = useI18n();
function fn(arg, arg2) {
  return fn__be(props.errors, props.kind, arg, arg2);
}
function fn2(arg, arg2) {
  const value = props.rows.map((row, index) => index === arg ? {
    ...row,
    ...arg2
  } : row);
  if (arg2.key !== undefined && !props.rows[arg].masked && props.rows[arg].key === '' && fn_hC2(arg2.key)) {
    value[arg] = {
      ...value[arg],
      secret: true
    };
  }
  emit('update', value);
}
function fn3(arg) {
  const value = props.rows[arg];
  emit('update', props.rows.map((row, index) => index === arg ? {
    ...row,
    secret: !value.secret,
    masked: value.secret ? null : row.masked
  } : row));
}
function handleClick() {
  emit('update', [...props.rows, {
    key: '',
    value: '',
    secret: false,
    masked: null
  }]);
}
function fn4(arg) {
  emit('update', props.rows.filter((row, index) => index !== arg));
}
</script>

<template>
  <div class="wb-mcp-field">
    <span class="wb-mcp-label">{{ label }}</span>
    <div class="wb-mcp-pairs">
      <div v-for="(modelValue2, index) in rows" :key="index" class="wb-mcp-pair-wrap">
        <div class="wb-mcp-pair">
          <WbInput
            :model-value="modelValue2.key"
            class="wb-mcp-mono"
            :invalid="!!fn(index, modelValue2.key)"
            :aria-label="t('workbench.ext.mcp.editor.key')"
            :placeholder="t('workbench.ext.mcp.editor.key')"
            autocomplete="off"
            spellcheck="false"
            @update:modelValue="fn2(index, { key: String($event) })"
          />
          <WbInput
            :model-value="modelValue2.value"
            class="wb-mcp-mono"
            :type="modelValue2.secret ? 'password' : 'text'"
            :aria-label="t('workbench.ext.mcp.editor.value')"
            :placeholder="modelValue2.secret &amp;&amp; modelValue2.masked ? `${modelValue2.masked} \xB7 ${t('workbench.ext.mcp.editor.keepSecret')}` : t('workbench.ext.mcp.editor.value')"
            autocomplete="off"
            spellcheck="false"
            @update:modelValue="fn2(index, { value: String($event) })"
          />
          <WbTooltip :text="t('workbench.ext.mcp.editor.secret')">
            <WbButton
              :variant="modelValue2.secret ? 'secondary' : 'ghost'"
              size="icon-sm"
              :aria-pressed="modelValue2.secret"
              :aria-label="t('workbench.ext.mcp.editor.secret')"
              @click="fn3(index)"
            >
              <LockIcon v-if="modelValue2.secret" :size="15" :stroke-width="1.75" />
              <UnlockIcon v-else :size="15" :stroke-width="1.75" />
            </WbButton>
          </WbTooltip>
          <WbTooltip :text="t('workbench.ext.mcp.editor.removeRow')">
            <WbButton
              variant="ghost"
              size="icon-sm"
              :aria-label="t('workbench.ext.mcp.editor.removeRow')"
              @click="fn4(index)"
            >
              <XIcon :size="15" :stroke-width="1.75" />
            </WbButton>
          </WbTooltip>
        </div>
        <span v-if="fn(index, modelValue2.key)" class="wb-mcp-err">{{ t(fn_Ci(fn(index, modelValue2.key))) }}</span>
      </div>
      <div>
        <WbButton variant="ghost" size="sm" @click="handleClick">
          <PlusIcon :size="14" :stroke-width="1.75" />
          <span>{{ addLabel }}</span>
        </WbButton>
      </div>
    </div>
    <span class="wb-mcp-note">{{ note }}</span>
  </div>
</template>

<style scoped>
.wb-mcp-pair-wrap {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
</style>
