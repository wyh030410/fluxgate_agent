<script lang="ts">
import { RotateCcwIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { const_Nn2, const_Qh, fn_xf, permission, permission2 } from "@/shared/lib/modelRuntime.js";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import WbSelect from "@/shared/WbSelect.vue";
import { fn_afe, fn_cC, fn_cfe, fn_dfe, fn_ufe } from "@/shared/lib/collabTree.js";
import CollabOrgTree from "@/shared/CollabOrgTree.vue";

function fn_m6(arg, arg2, arg3) {
  const list = [],
    value = fn_xf('collaborator', arg, arg2, arg3);
  if (value) {
    list.push({
      id: 'collaborator-1',
      role: 'collaborator',
      model: value.model,
      channelId: value.channelId,
      permission,
      name: null,
      identity: null
    });
  }
  const value2 = fn_xf('worker', arg, arg2, arg3);
  return value2 && list.push({
    id: 'worker-1',
    role: 'worker',
    model: value2.model,
    channelId: value2.channelId,
    permission: permission2,
    name: null,
    identity: null
  }), list;
}
function fn_pfe(arg, arg2, arg3) {
  return arg.some(item => !fn_cC(item, arg2, arg3).available);
}
</script>

<script setup lang="ts">
const props = defineProps({
  defaults: {},
  models: {},
  channels: {
    default: () => []
  },
  collabDefaults: {
    default: null
  },
  workbenchConfig: {
    default: null
  },
  disabled: {
    type: Boolean,
    default: false
  },
  busy: {
    type: Boolean,
    default: false
  },
  error: {
    default: null
  }
});
const emit = defineEmits(['update', 'reset']);
const {
  t
} = useI18n();
const state4 = ref(false);
let value = null;
const limits = computed(() => fn_afe(props.workbenchConfig?.collab));
const computedValue = computed(() => fn_pfe(props.defaults.members ?? [], props.models, props.channels));
const options3 = computed(() => const_Nn2.map(value2 => ({
  value: value2,
  label: t(value2 === 'edit_worktree' ? 'workbenchCollab.permissions.edit_worktree_full' : `workbenchCollab.permissions.${value2}`)
})));
function fn(arg) {
  emit('update', {
    ...const_Qh,
    ...props.defaults,
    ...arg,
    customized: true
  });
}
function handleUpdateModelValue(enabled) {
  if (!(props.disabled || props.busy)) {
    if (enabled && (!props.defaults.members || props.defaults.members.length === 0) && props.models.length > 0) {
      const value2 = props.models.map(model => ({
          id: model.id,
          label: model.label,
          provider: model.provider,
          efforts: model.efforts,
          defaultEffort: model.defaultEffort,
          available: model.available,
          reason: model.reason,
          isDefault: false,
          smallModel: null,
          baseModel: model.baseModel ?? null,
          channelId: model.channelId ?? null,
          icon: model.icon ?? null,
          sort: model.sort ?? null
        })),
        members2 = fn_m6(value2, props.collabDefaults, props.channels);
      fn({
        enabled: true,
        members: members2
      });
      return;
    }
    fn({
      enabled
    });
  }
}
function handleAddMember(arg) {
  const {
    members: members2,
    added
  } = fn_cfe(props.defaults.members ?? [], arg, {
    models: props.models,
    channels: props.channels,
    collabDefaults: props.collabDefaults
  }, limits.value);
  if (added) {
    fn({
      members: members2
    });
  }
}
function handleUpdateMember(arg, arg2) {
  const members2 = fn_dfe(props.defaults.members ?? [], arg, arg2);
  fn({
    members: members2
  });
}
function handleRemoveMember(arg) {
  const members2 = fn_ufe(props.defaults.members ?? [], arg);
  fn({
    members: members2
  });
}
function handleUpdateModelValue2(arg) {
  fn({
    autoGrantCeiling: String(arg)
  });
}
function handleClick() {
  props.disabled || props.busy || (emit('reset'), value && clearTimeout(value), state4.value = true, value = setTimeout(() => {
    state4.value = false;
  }, 2200));
}
</script>

<template>
  <WbFrame
    :title="t('workbenchCollab.defaults.title')"
    :description="t('workbenchCollab.defaults.desc')"
    panel-padding="none"
    data-testid="workbench-collab-defaults"
  >
    <div class="wb-collab-def__row">
      <div class="wb-collab-def__copy">
        <strong>{{ t('workbenchCollab.defaults.enableDefault') }}</strong>
        <small v-if="state4" class="wb-collab-def__ok" role="status">{{ t('workbenchCollab.defaults.resetDone') }}</small>
      </div>
      <WbSwitch
        :model-value="defaults.enabled"
        :disabled="disabled || busy"
        :aria-label="t('workbenchCollab.defaults.enableDefault')"
        data-testid="collab-defaults-enabled"
        @update:modelValue="handleUpdateModelValue"
      />
    </div>
    <div v-if="error || computedValue" class="wb-collab-def__alerts">
      <WbAlert v-if="error" variant="danger" :description="error" />
      <WbAlert v-if="computedValue" variant="danger" :description="t('workbenchCollab.config.unavailableAlert')" />
    </div>
    <div class="wb-collab-def__tree">
      <CollabOrgTree
        mode="defaults"
        :members="defaults.members ?? []"
        :models="models"
        :channels="channels"
        :limits="limits"
        :disabled="disabled || busy"
        @add-member="handleAddMember"
        @update-member="handleUpdateMember"
        @remove-member="handleRemoveMember"
      />
    </div>
    <div class="wb-collab-def__row">
      <div class="wb-collab-def__copy">
        <strong>{{ t('workbenchCollab.config.autoGrantCeiling') }}</strong>
        <small>{{ t('workbenchCollab.config.autoGrantCeilingHint') }}</small>
      </div>
      <WbSelect
        class="wb-collab-def__select"
        :model-value="defaults.autoGrantCeiling"
        :options="options3"
        :disabled="disabled || busy"
        size="sm"
        :aria-label="t('workbenchCollab.config.autoGrantCeiling')"
        data-testid="collab-defaults-ceiling"
        @update:modelValue="handleUpdateModelValue2"
      />
    </div>
    <template #header-action>
      <WbButton
        variant="outline"
        size="xs"
        :disabled="disabled || busy"
        data-testid="collab-defaults-reset"
        @click="handleClick"
      >
        <RotateCcwIcon :size="12" :stroke-width="1.8" />
        <span>{{ t('workbenchCollab.defaults.reset') }}</span>
      </WbButton>
    </template>
  </WbFrame>
</template>

<style scoped>
.wb-collab-def__row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: space-between;
  padding: 13px 18px;
}

.wb-collab-def__row+.wb-collab-def__tree,
.wb-collab-def__tree+.wb-collab-def__row {
  border-top: 1px solid var(--wb-border);
}

.wb-collab-def__copy {
  display: flex;
  flex: 1 1 200px;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.wb-collab-def__copy strong {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm,13px);
  font-weight: 500;
}

.wb-collab-def__copy small {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  line-height: 1.45;
}

.wb-collab-def__ok {
  color: var(--wb-success-fg) !important;
}

.wb-collab-def__alerts {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0 18px 12px;
}

.wb-collab-def__tree {
  padding: 14px 18px;
}

.wb-collab-def__select {
  max-width: 100%;
  width: 220px;
}
</style>
