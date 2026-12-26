<script setup lang="ts">
import { ChevronRightIcon, InfoIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { const_Nn2 } from "@/shared/lib/modelRuntime.js";
import WbButton from "@/shared/WbButton.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbDialog from "@/shared/WbDialog.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import WbSelect from "@/shared/WbSelect.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import { fn_afe, fn_cfe, fn_dfe, fn_oEe, fn_sEe, fn_ufe } from "@/shared/lib/collabTree.js";
import CollabOrgTree from "@/shared/CollabOrgTree.vue";

const props = defineProps({
  open: {
    type: Boolean
  },
  config: {},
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
  fallbackEfforts: {
    default: () => []
  },
  disabled: {
    type: Boolean,
    default: false
  },
  error: {
    default: null
  }
});
const emit = defineEmits(['update:open', 'updateConfig', 'setLeaderModel', 'setLeaderEffort']);
const {
  t,
  locale
} = useI18n();
const open2 = ref(false);
const limits = computed(() => fn_afe(props.workbenchConfig?.collab ?? props.config.runtimeConfig));
const members = computed(() => props.config.members.map(member => ({
  id: member.id,
  role: member.role,
  model: member.model,
  channelId: member.channelId ?? null,
  permission: member.permission,
  name: member.name ?? null,
  identity: member.identity ?? null
})));
const options = computed(() => const_Nn2.map(value => ({
  value,
  label: t(value === 'edit_worktree' ? 'workbenchCollab.permissions.edit_worktree_full' : `workbenchCollab.permissions.${value}`)
})));
const options2 = computed(() => [1, 2, 3, 4, 5].map(value => ({
  value,
  label: t('workbenchCollab.config.discussionRoundsUnit', {
    n: value
  })
})));
const computedValue = computed(() => fn_oEe(props.workbenchConfig, String(locale.value)));
const computedValue2 = computed(() => fn_sEe(props.workbenchConfig, String(locale.value)));
function handleUpdateModelValue(enabled) {
  if (!props.disabled) {
    if (enabled && members.value.length === 0 && props.models.length > 0) {
      let members2 = [...members.value];
      members2 = fn_cfe(members2, 'collaborator', {
        models: props.models,
        channels: props.channels,
        collabDefaults: props.collabDefaults
      }, limits.value).members;
      members2 = fn_cfe(members2, 'worker', {
        models: props.models,
        channels: props.channels,
        collabDefaults: props.collabDefaults
      }, limits.value).members;
      emit('updateConfig', {
        enabled: true,
        members: members2
      });
      return;
    }
    emit('updateConfig', {
      enabled
    });
  }
}
function handleAddMember(arg) {
  const {
    members: members2,
    added
  } = fn_cfe(members.value, arg, {
    models: props.models,
    channels: props.channels,
    collabDefaults: props.collabDefaults
  }, limits.value);
  if (added) {
    emit('updateConfig', {
      members: members2
    });
  }
}
function handleUpdateMember(arg, arg2) {
  const members2 = fn_dfe(members.value, arg, arg2);
  emit('updateConfig', {
    members: members2
  });
}
function handleRemoveMember(arg) {
  const members2 = fn_ufe(members.value, arg);
  emit('updateConfig', {
    members: members2
  });
}
function handleUpdateLeaderModel(arg) {
  emit('setLeaderModel', {
    model: arg.model,
    effort: arg.effort
  });
}
function handleUpdateLeaderEffort(effort) {
  emit('setLeaderEffort', {
    effort
  });
}
function handleUpdateLeaderMeta(leader) {
  emit('updateConfig', {
    leader
  });
}
function handleUpdateModelValue2(arg) {
  emit('updateConfig', {
    autoGrantCeiling: String(arg)
  });
}
function handleUpdateModelValue3(arg) {
  const discussionRounds = Number(arg);
  if (Number.isInteger(discussionRounds) && discussionRounds >= 1 && discussionRounds <= 10) {
    emit('updateConfig', {
      discussionRounds
    });
  }
}
</script>

<template>
  <WbDialog
    :open="open"
    size="lg"
    :title="t('workbenchCollab.config.title')"
    :close-label="t('workbenchPanels.dismiss')"
    content-class="wb-collab-dialog"
    data-testid="collab-config-dialog"
    @update:open="emit('update:open', $event)"
  >
    <div class="wb-collab-dlg__body">
      <div class="wb-collab-dlg__master">
        <div class="wb-collab-dlg__master-row">
          <span class="wb-collab-dlg__master-title">{{ t('workbenchCollab.config.enableToggle') }}</span>
          <WbSwitch
            :model-value="config.enabled"
            :disabled="disabled"
            :aria-label="t('workbenchCollab.config.enableToggle')"
            data-testid="collab-enabled-switch"
            @update:modelValue="handleUpdateModelValue"
          />
        </div>
        <div v-if="computedValue2.length" class="wb-collab-dlg__scenario-tip" data-testid="collab-scenario-tip">
          <InfoIcon :size="14" :stroke-width="1.75" class="wb-collab-dlg__scenario-icon" aria-hidden="true" />
          <div class="wb-collab-dlg__scenario-copy">
            <p v-for="(item, index) in computedValue2" :key="index">{{ item }}</p>
          </div>
        </div>
      </div>
      <WbAlert v-if="error" variant="danger" :description="error" data-testid="collab-config-error" />
      <WbAlert
        v-if="config.hasUnavailableModels"
        variant="danger"
        :description="t('workbenchCollab.config.unavailableAlert')"
        data-testid="collab-config-unavailable-alert"
      />
      <CollabOrgTree
        mode="session"
        :leader="config.leader"
        :members="members"
        :member-views="config.members"
        :models="models"
        :channels="channels"
        :fallback-efforts="fallbackEfforts"
        :limits="limits"
        :disabled="disabled"
        @add-member="handleAddMember"
        @update-member="handleUpdateMember"
        @remove-member="handleRemoveMember"
        @update-leader-model="handleUpdateLeaderModel"
        @update-leader-effort="handleUpdateLeaderEffort"
        @update-leader-meta="handleUpdateLeaderMeta"
      />
      <WbCollapsible v-model:open="open2" class="wb-collab-dlg__adv">
        <div class="wb-collab-dlg__adv-grid">
          <div class="wb-collab-dlg__adv-row">
            <div class="wb-collab-dlg__adv-copy">
              <strong>{{ t('workbenchCollab.config.autoGrantCeiling') }}</strong>
              <small>{{ t('workbenchCollab.config.autoGrantCeilingHint') }}</small>
            </div>
            <WbSelect
              class="wb-collab-dlg__adv-select"
              :model-value="config.autoGrantCeiling"
              :options="options"
              :disabled="disabled"
              size="sm"
              :aria-label="t('workbenchCollab.config.autoGrantCeiling')"
              data-testid="collab-ceiling-select"
              @update:modelValue="handleUpdateModelValue2"
            />
          </div>
          <div class="wb-collab-dlg__adv-row">
            <div class="wb-collab-dlg__adv-copy">
              <strong>{{ t('workbenchCollab.config.discussionRounds') }}</strong>
            </div>
            <WbSelect
              class="wb-collab-dlg__adv-select"
              :model-value="config.discussionRounds"
              :options="options2"
              :disabled="disabled"
              size="sm"
              :aria-label="t('workbenchCollab.config.discussionRounds')"
              data-testid="collab-rounds-select"
              @update:modelValue="handleUpdateModelValue3"
            />
          </div>
        </div>
        <template #trigger="{ open: open3, toggle, panelId }">
          <button
            type="button"
            class="wb-collab-dlg__adv-trigger"
            :aria-expanded="open3"
            :aria-controls="panelId"
            data-testid="collab-advanced-toggle"
            @click="toggle"
          >
            <ChevronRightIcon
              :size="14"
              :stroke-width="1.75"
              class="wb-collab-dlg__adv-chev"
              :class="{ 'is-open': open3 }"
            />
            <span>{{ t('workbenchCollab.config.advancedSettings') }}</span>
          </button>
        </template>
      </WbCollapsible>
    </div>
    <template #footer>
      <div class="wb-collab-dlg__footer">
        <p class="wb-collab-dlg__billing" data-testid="collab-billing-footer">{{ computedValue }}</p>
        <WbButton
          variant="default"
          size="sm"
          data-testid="collab-config-done"
          @click="emit('update:open', false)"
        >{{ t('workbenchCollab.config.done') }}</WbButton>
      </div>
    </template>
  </WbDialog>
</template>

<style scoped>
.wb-collab-dlg__body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.wb-collab-dlg__master {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg,12px);
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 14px;
}

.wb-collab-dlg__master-row {
  align-items: center;
  display: flex;
  gap: 16px;
  justify-content: space-between;
}

.wb-collab-dlg__master-title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
  font-weight: 600;
}

.wb-collab-dlg__scenario-tip {
  align-items: flex-start;
  border-top: 1px solid var(--wb-border);
  display: flex;
  gap: 8px;
  padding-top: 10px;
}

.wb-collab-dlg__scenario-icon {
  color: var(--wb-fg-3);
  flex-shrink: 0;
  margin-top: 2px;
}

.wb-collab-dlg__scenario-copy {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.wb-collab-dlg__scenario-copy p {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
  line-height: 1.5;
  margin: 0;
}

.wb-collab-dlg__adv {
  border-top: 1px solid var(--wb-border);
  padding-top: 10px;
}

.wb-collab-dlg__adv-trigger {
  align-items: center;
  background: transparent;
  border: 0;
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  font-family: inherit;
  font-size: var(--wb-text-sm,13px);
  font-weight: 500;
  gap: 6px;
  padding: 4px 2px;
}

.wb-collab-dlg__adv-trigger:hover {
  color: var(--wb-fg-0);
}

.wb-collab-dlg__adv-chev {
  transition: transform var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-collab-dlg__adv-chev.is-open {
  transform: rotate(90deg);
}

.wb-collab-dlg__adv-grid {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-top: 10px;
}

.wb-collab-dlg__adv-row {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  justify-content: space-between;
}

.wb-collab-dlg__adv-copy {
  display: flex;
  flex: 1 1 220px;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wb-collab-dlg__adv-copy strong {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm,13px);
  font-weight: 500;
}

.wb-collab-dlg__adv-copy small {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
}

.wb-collab-dlg__adv-select {
  max-width: 100%;
  width: 220px;
}

.wb-collab-dlg__footer {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
  width: 100%;
}

.wb-collab-dlg__billing {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

/* The whole window, below the title bar: the buttons of the window lie over the page there, and its cross under them would
   close the app. */
@media (max-width:760px) {
  :global(.wb-collab-dialog) {
    border-radius: 0 !important;
    height: calc(100vh - var(--titlebar-h, 48px)) !important;
    margin: 0 !important;
    max-height: calc(100vh - var(--titlebar-h, 48px)) !important;
    max-width: 100vw !important;
    width: 100vw !important;
  }
  :global(.wb-dialog-viewport:has(>.wb-collab-dialog)) {
    padding: var(--titlebar-h, 48px) 0 0 !important;
  }
}

@media (prefers-reduced-motion:reduce) {
  .wb-collab-dlg__adv-chev {
    transition: none !important;
  }
}
</style>
