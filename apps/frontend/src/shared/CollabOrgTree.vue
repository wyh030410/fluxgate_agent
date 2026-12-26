<script lang="ts">
import { ChevronRightIcon, CircleAlertIcon, PlusIcon, Trash2Icon } from "lucide-vue-next";
import { computed, nextTick, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { const_Nn2 } from "@/shared/lib/modelRuntime.js";
import WbButton from "@/shared/WbButton.vue";
import { fn_Mm2 } from "@/shared/lib/settingsText.js";
import WbBadge from "@/shared/WbBadge.vue";
import WbInput from "@/shared/WbInput.vue";
import WbProviderIcon from "@/shared/WbProviderIcon.vue";
import WbTextarea from "@/shared/WbTextarea.vue";
import WbSelect from "@/shared/WbSelect.vue";
import WbCollapsible from "@/shared/WbCollapsible.vue";
import { fn_Bm2, fn_Vy2, fn_cC, fn_rh, shortModelName } from "@/shared/lib/collabTree.js";
import WbPopover from "@/shared/WbPopover.vue";
import CollabModelSelect from "@/shared/CollabModelSelect.vue";

function fn_Wy(arg, arg2) {
  return fn_Bm2(arg, arg2).length >= 2;
}
function fn_hfe(arg) {
  const list = [];
  if (arg.includeLeader) {
    list.push({
      id: 'leader',
      branch: 'leader'
    });
  }
  for (const id of arg.collaboratorIds) {
    list.push({
      id,
      branch: 'collaborator'
    });
  }
  if (arg.canAddCollaborator) {
    list.push({
      id: 'add-collaborator',
      branch: 'collaborator'
    });
  }
  for (const id of arg.workerIds) {
    list.push({
      id,
      branch: 'worker'
    });
  }
  return arg.canAddWorker && list.push({
    id: 'add-worker',
    branch: 'worker'
  }), list;
}
function fn_mfe(arg, arg2, arg3) {
  if (!arg.length) return null;
  const index = arg.findIndex(item => item.id === arg2);
  if (arg3 === 'Home') return arg[0].id;
  if (arg3 === 'End') return arg[arg.length - 1].id;
  if (index < 0) return arg[0].id;
  if (arg3 === 'ArrowRight') return arg[(index + 1) % arg.length].id;
  if (arg3 === 'ArrowLeft') return arg[(index - 1 + arg.length) % arg.length].id;
  const value = arg[index];
  return arg3 === 'ArrowDown' ? value.branch === 'leader' ? (arg.find(item => item.branch === 'collaborator') ?? arg.find(item => item.branch === 'worker'))?.id ?? null : value.branch === 'collaborator' ? arg.find(item => item.branch === 'worker')?.id ?? arg[(index + 1) % arg.length].id : arg[(index + 1) % arg.length].id : arg3 === 'ArrowUp' ? value.branch === 'worker' ? (arg.find(item => item.branch === 'collaborator') ?? arg.find(item => item.branch === 'leader'))?.id ?? null : value.branch === 'collaborator' ? arg.find(item => item.branch === 'leader')?.id ?? arg[(index - 1 + arg.length) % arg.length].id : null : null;
}
const modelValue = 'max_fixed';
</script>

<script setup lang="ts">
const props = defineProps({
  mode: {
    default: 'session'
  },
  leader: {
    default: null
  },
  members: {},
  memberViews: {
    default: () => []
  },
  models: {},
  channels: {
    default: () => []
  },
  fallbackEfforts: {
    default: () => []
  },
  limits: {},
  disabled: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['addMember', 'updateMember', 'removeMember', 'updateLeaderModel', 'updateLeaderEffort', 'updateLeaderMeta']);
const {
  t
} = useI18n();
const includeLeader = computed(() => props.mode === 'session' && props.leader !== null);
const computedValue = computed(() => props.members.filter(member => member.role === 'collaborator'));
const computedValue2 = computed(() => props.members.filter(member => member.role === 'worker'));
const canAddCollaborator = computed(() => !props.disabled && fn_rh(props.members, 'collaborator', props.limits));
const canAddWorker = computed(() => !props.disabled && fn_rh(props.members, 'worker', props.limits));
const computedValue3 = computed(() => {
  const map6 = new Map();
  for (const memberView of props.memberViews ?? []) {
    map6.set(memberView.id, memberView);
  }
  return map6;
});
const state4 = ref(null);
const open2 = ref(false);
const id = ref(includeLeader.value ? 'leader' : props.members[0]?.id ?? 'add-collaborator');
const map5 = new Map();
function fn(arg, arg2) {
  if (arg2 instanceof HTMLButtonElement) {
    map5.set(arg, arg2);
  } else {
    map5.delete(arg);
  }
}
const computedValue4 = computed(() => fn_hfe({
  includeLeader: includeLeader.value,
  collaboratorIds: computedValue.value.map(item => item.id),
  workerIds: computedValue2.value.map(item => item.id),
  canAddCollaborator: canAddCollaborator.value,
  canAddWorker: canAddWorker.value
}));
watch(computedValue4, arg => {
  if (!arg.some(item => item.id === id.value)) {
    id.value = arg[0]?.id ?? '';
  }
}, {
  immediate: true
});
watch(state4, () => {
  open2.value = false;
});
function fn2(arg, arg2) {
  state4.value = arg2 ? arg : state4.value === arg ? null : state4.value;
}
function fn3(arg, arg2) {
  if (arg.key === 'Escape' && state4.value === arg2) {
    arg.preventDefault();
    arg.stopPropagation();
    state4.value = null;
    map5.get(arg2)?.focus();
    return;
  }
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(arg.key)) {
    const value = fn_mfe(computedValue4.value, arg2, arg.key);
    if (value && value !== arg2) {
      arg.preventDefault();
      id.value = value;
      nextTick(() => map5.get(value)?.focus());
    }
  }
}
function fn4(arg) {
  if (!props.disabled) {
    emit('addMember', arg);
  }
}
const provider = computed(() => props.leader?.provider || fn_Vy2(props.leader?.model, props.models));
const computedValue5 = computed(() => props.leader?.model ? props.models.find(model => model.id === props.leader.model) ?? null : null);
const computedValue6 = computed(() => props.leader ? props.leader.name?.trim() ? props.leader.name.trim() : shortModelName(props.leader.label || computedValue5.value?.label || props.leader.model, props.leader.baseModel) : '—');
const computedValue7 = computed(() => {
  if (!props.leader || !fn_Wy(provider.value, props.channels)) return null;
  if (props.leader.channelName) return props.leader.channelName;
  const channelId = props.leader.channelId ?? computedValue5.value?.channelId;
  return channelId ? (props.channels ?? []).find(channel => channel.id === channelId)?.name ?? null : null;
});
const computedValue8 = computed(() => computedValue5.value ? fn_Mm2(computedValue5.value, props.fallbackEfforts) : props.leader?.efforts?.length ? [...props.leader.efforts] : [...props.fallbackEfforts]);
const options3 = computed(() => computedValue8.value.map(value => ({
  value,
  label: t(`workbenchPerm.effortLevels.${value}`)
})));
function handleSelect(arg) {
  const value = props.models.find(model => model.id === arg.model) ?? null,
    effort = props.leader?.effort ?? null,
    effort2 = effort && value?.efforts.includes(effort) ? effort : value?.defaultEffort ?? null;
  emit('updateLeaderModel', {
    model: arg.model,
    channelId: arg.channelId,
    effort: effort2
  });
}
function handleUpdateModelValue(arg) {
  const value = String(arg);
  emit('updateLeaderEffort', value);
}
const options4 = computed(() => [{
  value: modelValue,
  label: t('workbenchCollab.config.effortMaxFixed')
}]);
const options5 = computed(() => const_Nn2.map(value => ({
  value,
  label: t(value === 'edit_worktree' ? 'workbenchCollab.permissions.edit_worktree_full' : `workbenchCollab.permissions.${value}`)
})));
function fn5(arg) {
  const view = computedValue3.value.get(arg.id),
    avail = fn_cC(arg, props.models, props.channels),
    provider2 = view?.provider || fn_Vy2(arg.model, props.models),
    available = view ? view.available && avail.available : avail.available,
    unavailableReason = available ? null : avail.reason || view?.unavailableReason || 'model_unavailable',
    channelName2 = fn_Wy(provider2, props.channels) && (view?.channelName || avail.channel?.name) || null,
    displayName = arg.name?.trim() || shortModelName(view?.label || avail.catalogModel?.label || arg.model, view?.baseModel || avail.catalogModel?.baseModel);
  return {
    view,
    avail,
    provider: provider2,
    available,
    unavailableReason,
    channelName: channelName2,
    displayName
  };
}
function fn6(arg, arg2) {
  emit('updateMember', arg.id, {
    model: arg2.model,
    channelId: arg2.channelId
  });
}
function fn7(arg, arg2) {
  emit('updateMember', arg.id, {
    permission: String(arg2)
  });
}
function fn8(arg) {
  if (state4.value === arg) {
    state4.value = null;
  }
  emit('removeMember', arg);
}
</script>

<template>
  <div
    class="wb-collab-tree"
    :class="{ 'is-defaults': mode === 'defaults' }"
    role="tree"
    :aria-label="t('workbenchCollab.config.treeAria')"
    data-testid="collab-org-tree"
  >
    <div v-if="includeLeader &amp;&amp; leader" class="wb-collab-tree__root" role="group">
      <WbPopover
        :open="state4 === 'leader'"
        side="bottom"
        align="center"
        :side-offset="10"
        :aria-label="t('workbenchCollab.roles.leader')"
        content-class="wb-collab-node-popover"
        data-testid="collab-popover-leader"
        @update:open="fn2('leader', $event)"
      >
        <template #trigger>
          <button
            :ref="arg => fn('leader', arg)"
            type="button"
            role="treeitem"
            aria-level="1"
            :aria-expanded="state4 === 'leader' ? 'true' : 'false'"
            :tabindex="id === 'leader' ? 0 : -1"
            class="wb-collab-avatar-btn is-leader"
            :class="{ 'is-open': state4 === 'leader', 'is-unavailable': !leader.available }"
            data-testid="collab-node-leader"
            @focus="id = 'leader'"
            @keydown="fn3($event, 'leader')"
          >
            <span class="wb-collab-ring is-leader" :class="{ 'is-unavailable': !leader.available }">
              <WbProviderIcon :provider="provider" :size="22" />
              <span v-if="!leader.available" class="wb-collab-err-dot" aria-hidden="true">
                <CircleAlertIcon :size="12" :stroke-width="2.2" />
              </span>
            </span>
            <span class="wb-collab-role-tag is-leader">{{ t('workbenchCollab.roles.leader') }}</span>
            <span class="wb-collab-node-name">{{ computedValue6 }}</span>
            <span v-if="leader.effort || computedValue7" class="wb-collab-node-meta">
              <span v-if="leader.effort">{{ t(`workbenchPerm.effortLevels.${leader.effort}`) }}</span>
              <span v-if="leader.effort &amp;&amp; computedValue7">·</span>
              <span v-if="computedValue7">{{ computedValue7 }}</span>
            </span>
          </button>
        </template>
        <div class="wb-collab-pop">
          <div class="wb-collab-pop__head">
            <WbBadge variant="info" size="sm">{{ t('workbenchCollab.roles.leader') }}</WbBadge>
            <span class="wb-collab-pop__hint">{{ t('workbenchCollab.config.syncLeaderHint') }}</span>
          </div>
          <p v-if="!leader.available" class="wb-collab-pop__err" role="alert">{{ t('workbenchCollab.config.unavailableMemberHint') }}</p>
          <label class="wb-collab-pop__field">
            <span class="wb-collab-pop__label">{{ t('workbenchCollab.config.nodeModel') }}</span>
            <CollabModelSelect
              :models="models"
              :channels="channels"
              :model-value="leader.model"
              :channel-id="leader.channelId"
              :disabled="disabled"
              :unavailable="!leader.available"
              test-id="collab-leader-model-select"
              @select="handleSelect"
            />
          </label>
          <label v-if="options3.length" class="wb-collab-pop__field">
            <span class="wb-collab-pop__label">{{ t('workbenchCollab.config.nodeEffort') }}</span>
            <WbSelect
              :model-value="leader.effort ?? ''"
              :options="options3"
              :disabled="disabled"
              size="sm"
              :aria-label="t('workbenchCollab.config.nodeEffort')"
              data-testid="collab-leader-effort-select"
              @update:modelValue="handleUpdateModelValue"
            />
          </label>
          <WbCollapsible v-model:open="open2" class="wb-collab-pop__more">
            <div class="wb-collab-pop__more-body">
              <label class="wb-collab-pop__field">
                <span class="wb-collab-pop__label">{{ t('workbenchCollab.config.customName') }}</span>
                <WbInput
                  size="sm"
                  :model-value="leader.name ?? ''"
                  :placeholder="t('workbenchCollab.config.customNamePlaceholder')"
                  :disabled="disabled"
                  maxlength="100"
                  data-testid="collab-leader-name-input"
                  @change="emit('updateLeaderMeta', { name: $event.target.value.trim() || null })"
                />
              </label>
              <label class="wb-collab-pop__field">
                <span class="wb-collab-pop__label">{{ t('workbenchCollab.config.identity') }}</span>
                <WbTextarea
                  :model-value="leader.identity ?? ''"
                  :placeholder="t('workbenchCollab.config.identityPlaceholder')"
                  :disabled="disabled"
                  :rows="2"
                  maxlength="2000"
                  data-testid="collab-leader-identity-input"
                  @change="emit('updateLeaderMeta', { identity: $event.target.value.trim() || null })"
                />
              </label>
            </div>
            <template #trigger="{ open: open3, toggle, panelId }">
              <button
                type="button"
                class="wb-collab-pop__more-btn"
                :aria-expanded="open3"
                :aria-controls="panelId"
                @click="toggle"
              >
                <ChevronRightIcon
                  :size="13"
                  :stroke-width="1.75"
                  class="wb-collab-pop__chev"
                  :class="{ 'is-open': open3 }"
                />
                <span>{{ t('workbenchCollab.config.moreSettings') }}</span>
              </button>
            </template>
          </WbCollapsible>
        </div>
      </WbPopover>
      <div class="wb-collab-tree__connector" aria-hidden="true">
        <span class="wb-collab-tree__stem" />
        <span class="wb-collab-tree__bar" />
      </div>
    </div>
    <div class="wb-collab-tree__branches">
      <section
        class="wb-collab-branch is-collaborator"
        role="group"
        :aria-label="t('workbenchCollab.roles.collaborators')"
        data-testid="collab-branch-collaborators"
      >
        <header class="wb-collab-branch__head">
          <span class="wb-collab-branch__dot is-collaborator" aria-hidden="true" />
          <h4 class="wb-collab-branch__title">{{ t('workbenchCollab.roles.collaborators') }}</h4>
          <WbBadge variant="secondary" size="sm">{{ t('workbenchCollab.permissions.read_only') }}</WbBadge>
          <span class="wb-collab-branch__count" data-testid="collab-collaborators-count">{{ t('workbenchCollab.config.branchCount', { count: computedValue.length, max: limits.maxCollaborators }) }}</span>
        </header>
        <div class="wb-collab-branch__grid">
          <WbPopover
            v-for="item in computedValue"
            :key="item.id"
            :open="state4 === item.id"
            side="bottom"
            align="center"
            :side-offset="10"
            :aria-label="fn5(item).displayName"
            content-class="wb-collab-node-popover"
            :data-testid="`collab-popover-${item.id}`"
            @update:open="fn2(item.id, $event)"
          >
            <div class="wb-collab-pop">
              <div class="wb-collab-pop__head">
                <WbBadge variant="success" size="sm">{{ t('workbenchCollab.roles.collaborator') }}</WbBadge>
                <span v-if="fn5(item).view?.elevatedFrom" class="wb-collab-pop__elevated">{{ t('workbenchCollab.permissions.elevatedFrom', { from: t(`workbenchCollab.permissions.${fn5(item).view.elevatedFrom}`) }) }}</span>
              </div>
              <p
                v-if="!fn5(item).available"
                class="wb-collab-pop__err"
                role="alert"
                data-testid="collab-member-unavailable-alert"
              >{{ fn5(item).unavailableReason === 'channel_unavailable' ? t('workbenchCollab.config.unavailableChannelHint') : t('workbenchCollab.config.unavailableMemberHint') }}</p>
              <label class="wb-collab-pop__field">
                <span class="wb-collab-pop__label">{{ t('workbenchCollab.config.nodeModel') }}</span>
                <CollabModelSelect
                  :models="models"
                  :channels="channels"
                  :model-value="item.model"
                  :channel-id="item.channelId"
                  :disabled="disabled"
                  :unavailable="!fn5(item).available"
                  :test-id="`collab-member-model-${item.id}`"
                  @select="fn6(item, $event)"
                />
              </label>
              <label class="wb-collab-pop__field">
                <span class="wb-collab-pop__label">{{ t('workbenchCollab.config.nodePermission') }}</span>
                <WbSelect
                  :model-value="item.permission"
                  :options="options5"
                  :disabled="disabled"
                  size="sm"
                  :aria-label="t('workbenchCollab.config.nodePermission')"
                  :data-testid="`collab-member-perm-${item.id}`"
                  @update:modelValue="fn7(item, $event)"
                />
              </label>
              <label class="wb-collab-pop__field">
                <span class="wb-collab-pop__label">{{ t('workbenchCollab.config.nodeEffort') }}</span>
                <WbSelect
                  :model-value="modelValue"
                  :options="options4"
                  disabled=""
                  size="sm"
                  :aria-label="t('workbenchCollab.config.nodeEffort')"
                  :data-testid="`collab-member-effort-${item.id}`"
                />
              </label>
              <WbCollapsible v-model:open="open2" class="wb-collab-pop__more">
                <div class="wb-collab-pop__more-body">
                  <label class="wb-collab-pop__field">
                    <span class="wb-collab-pop__label">{{ t('workbenchCollab.config.customName') }}</span>
                    <WbInput
                      size="sm"
                      :model-value="item.name ?? ''"
                      :placeholder="t('workbenchCollab.config.customNamePlaceholder')"
                      :disabled="disabled"
                      maxlength="100"
                      @change="emit('updateMember', item.id, { name: $event.target.value.trim() || null })"
                    />
                  </label>
                  <label class="wb-collab-pop__field">
                    <span class="wb-collab-pop__label">{{ t('workbenchCollab.config.identity') }}</span>
                    <WbTextarea
                      :model-value="item.identity ?? ''"
                      :placeholder="t('workbenchCollab.config.identityPlaceholder')"
                      :disabled="disabled"
                      :rows="2"
                      maxlength="2000"
                      @change="emit('updateMember', item.id, { identity: $event.target.value.trim() || null })"
                    />
                  </label>
                </div>
                <template #trigger="{ open: open3, toggle, panelId }">
                  <button
                    type="button"
                    class="wb-collab-pop__more-btn"
                    :aria-expanded="open3"
                    :aria-controls="panelId"
                    @click="toggle"
                  >
                    <ChevronRightIcon
                      :size="13"
                      :stroke-width="1.75"
                      class="wb-collab-pop__chev"
                      :class="{ 'is-open': open3 }"
                    />
                    <span>{{ t('workbenchCollab.config.moreSettings') }}</span>
                  </button>
                </template>
              </WbCollapsible>
              <div class="wb-collab-pop__footer">
                <WbButton
                  variant="destructive-outline"
                  size="xs"
                  :disabled="disabled"
                  :data-testid="`collab-member-remove-${item.id}`"
                  @click="fn8(item.id)"
                >
                  <Trash2Icon :size="13" :stroke-width="1.75" />
                  <span>{{ t('workbenchCollab.config.removeMember') }}</span>
                </WbButton>
              </div>
            </div>
            <template #trigger>
              <button
                :ref="arg => fn(item.id, arg)"
                type="button"
                role="treeitem"
                :aria-level="includeLeader ? 2 : 1"
                :aria-expanded="state4 === item.id ? 'true' : 'false'"
                :tabindex="id === item.id ? 0 : -1"
                class="wb-collab-avatar-btn is-collaborator"
                :class="{ 'is-open': state4 === item.id, 'is-unavailable': !fn5(item).available }"
                :data-testid="`collab-node-${item.id}`"
                @focus="id = item.id"
                @keydown="fn3($event, item.id)"
              >
                <span class="wb-collab-ring is-collaborator" :class="{ 'is-unavailable': !fn5(item).available }">
                  <WbProviderIcon :provider="fn5(item).provider" :size="20" />
                  <span v-if="!fn5(item).available" class="wb-collab-err-dot" aria-hidden="true">
                    <CircleAlertIcon :size="12" :stroke-width="2.2" />
                  </span>
                </span>
                <span class="wb-collab-node-name">{{ fn5(item).displayName }}</span>
                <span v-if="!fn5(item).available" class="wb-collab-node-err">{{ t('workbenchCollab.config.unavailableTag') }}</span>
                <span v-else-if="fn5(item).channelName" class="wb-collab-node-meta">{{ fn5(item).channelName }}</span>
              </button>
            </template>
          </WbPopover>
          <button
            v-if="canAddCollaborator"
            :ref="arg => fn('add-collaborator', arg)"
            type="button"
            role="treeitem"
            :aria-level="includeLeader ? 2 : 1"
            :tabindex="id === 'add-collaborator' ? 0 : -1"
            class="wb-collab-add-btn"
            :aria-label="t('workbenchCollab.config.addCollaborator')"
            data-testid="collab-add-collaborator"
            @focus="id = 'add-collaborator'"
            @keydown="fn3($event, 'add-collaborator')"
            @click="fn4('collaborator')"
          >
            <span class="wb-collab-add-ring" aria-hidden="true">
              <PlusIcon :size="18" :stroke-width="1.75" />
            </span>
            <span class="wb-collab-add-label">{{ t('workbenchCollab.config.addCollaborator') }}</span>
          </button>
        </div>
      </section>
      <section
        class="wb-collab-branch is-worker"
        role="group"
        :aria-label="t('workbenchCollab.roles.workers')"
        data-testid="collab-branch-workers"
      >
        <header class="wb-collab-branch__head">
          <span class="wb-collab-branch__dot is-worker" aria-hidden="true" />
          <h4 class="wb-collab-branch__title">{{ t('workbenchCollab.roles.workers') }}</h4>
          <WbBadge variant="secondary" size="sm">{{ t('workbenchCollab.permissions.edit_worktree') }}</WbBadge>
          <span class="wb-collab-branch__count" data-testid="collab-workers-count">{{ t('workbenchCollab.config.branchCount', { count: computedValue2.length, max: limits.maxWorkers }) }}</span>
        </header>
        <div class="wb-collab-branch__grid">
          <WbPopover
            v-for="item in computedValue2"
            :key="item.id"
            :open="state4 === item.id"
            side="bottom"
            align="center"
            :side-offset="10"
            :aria-label="fn5(item).displayName"
            content-class="wb-collab-node-popover"
            :data-testid="`collab-popover-${item.id}`"
            @update:open="fn2(item.id, $event)"
          >
            <div class="wb-collab-pop">
              <div class="wb-collab-pop__head">
                <WbBadge variant="warning" size="sm">{{ t('workbenchCollab.roles.worker') }}</WbBadge>
                <span v-if="fn5(item).view?.elevatedFrom" class="wb-collab-pop__elevated">{{ t('workbenchCollab.permissions.elevatedFrom', { from: t(`workbenchCollab.permissions.${fn5(item).view.elevatedFrom}`) }) }}</span>
              </div>
              <p
                v-if="!fn5(item).available"
                class="wb-collab-pop__err"
                role="alert"
                data-testid="collab-member-unavailable-alert"
              >{{ fn5(item).unavailableReason === 'channel_unavailable' ? t('workbenchCollab.config.unavailableChannelHint') : t('workbenchCollab.config.unavailableMemberHint') }}</p>
              <label class="wb-collab-pop__field">
                <span class="wb-collab-pop__label">{{ t('workbenchCollab.config.nodeModel') }}</span>
                <CollabModelSelect
                  :models="models"
                  :channels="channels"
                  :model-value="item.model"
                  :channel-id="item.channelId"
                  :disabled="disabled"
                  :unavailable="!fn5(item).available"
                  :test-id="`collab-member-model-${item.id}`"
                  @select="fn6(item, $event)"
                />
              </label>
              <label class="wb-collab-pop__field">
                <span class="wb-collab-pop__label">{{ t('workbenchCollab.config.nodePermission') }}</span>
                <WbSelect
                  :model-value="item.permission"
                  :options="options5"
                  :disabled="disabled"
                  size="sm"
                  :aria-label="t('workbenchCollab.config.nodePermission')"
                  :data-testid="`collab-member-perm-${item.id}`"
                  @update:modelValue="fn7(item, $event)"
                />
              </label>
              <p class="wb-collab-pop__effort-note">{{ t('workbenchCollab.config.effortByLeader') }}</p>
              <WbCollapsible v-model:open="open2" class="wb-collab-pop__more">
                <div class="wb-collab-pop__more-body">
                  <label class="wb-collab-pop__field">
                    <span class="wb-collab-pop__label">{{ t('workbenchCollab.config.customName') }}</span>
                    <WbInput
                      size="sm"
                      :model-value="item.name ?? ''"
                      :placeholder="t('workbenchCollab.config.customNamePlaceholder')"
                      :disabled="disabled"
                      maxlength="100"
                      @change="emit('updateMember', item.id, { name: $event.target.value.trim() || null })"
                    />
                  </label>
                  <label class="wb-collab-pop__field">
                    <span class="wb-collab-pop__label">{{ t('workbenchCollab.config.identity') }}</span>
                    <WbTextarea
                      :model-value="item.identity ?? ''"
                      :placeholder="t('workbenchCollab.config.identityPlaceholder')"
                      :disabled="disabled"
                      :rows="2"
                      maxlength="2000"
                      @change="emit('updateMember', item.id, { identity: $event.target.value.trim() || null })"
                    />
                  </label>
                </div>
                <template #trigger="{ open: open3, toggle, panelId }">
                  <button
                    type="button"
                    class="wb-collab-pop__more-btn"
                    :aria-expanded="open3"
                    :aria-controls="panelId"
                    @click="toggle"
                  >
                    <ChevronRightIcon
                      :size="13"
                      :stroke-width="1.75"
                      class="wb-collab-pop__chev"
                      :class="{ 'is-open': open3 }"
                    />
                    <span>{{ t('workbenchCollab.config.moreSettings') }}</span>
                  </button>
                </template>
              </WbCollapsible>
              <div class="wb-collab-pop__footer">
                <WbButton
                  variant="destructive-outline"
                  size="xs"
                  :disabled="disabled"
                  :data-testid="`collab-member-remove-${item.id}`"
                  @click="fn8(item.id)"
                >
                  <Trash2Icon :size="13" :stroke-width="1.75" />
                  <span>{{ t('workbenchCollab.config.removeMember') }}</span>
                </WbButton>
              </div>
            </div>
            <template #trigger>
              <button
                :ref="arg => fn(item.id, arg)"
                type="button"
                role="treeitem"
                :aria-level="includeLeader ? 2 : 1"
                :aria-expanded="state4 === item.id ? 'true' : 'false'"
                :tabindex="id === item.id ? 0 : -1"
                class="wb-collab-avatar-btn is-worker"
                :class="{ 'is-open': state4 === item.id, 'is-unavailable': !fn5(item).available }"
                :data-testid="`collab-node-${item.id}`"
                @focus="id = item.id"
                @keydown="fn3($event, item.id)"
              >
                <span class="wb-collab-ring is-worker" :class="{ 'is-unavailable': !fn5(item).available }">
                  <WbProviderIcon :provider="fn5(item).provider" :size="20" />
                  <span v-if="!fn5(item).available" class="wb-collab-err-dot" aria-hidden="true">
                    <CircleAlertIcon :size="12" :stroke-width="2.2" />
                  </span>
                </span>
                <span class="wb-collab-node-name">{{ fn5(item).displayName }}</span>
                <span v-if="!fn5(item).available" class="wb-collab-node-err">{{ t('workbenchCollab.config.unavailableTag') }}</span>
                <span v-else-if="fn5(item).channelName" class="wb-collab-node-meta">{{ fn5(item).channelName }}</span>
              </button>
            </template>
          </WbPopover>
          <button
            v-if="canAddWorker"
            :ref="arg => fn('add-worker', arg)"
            type="button"
            role="treeitem"
            :aria-level="includeLeader ? 2 : 1"
            :tabindex="id === 'add-worker' ? 0 : -1"
            class="wb-collab-add-btn"
            :aria-label="t('workbenchCollab.config.addWorker')"
            data-testid="collab-add-worker"
            @focus="id = 'add-worker'"
            @keydown="fn3($event, 'add-worker')"
            @click="fn4('worker')"
          >
            <span class="wb-collab-add-ring" aria-hidden="true">
              <PlusIcon :size="18" :stroke-width="1.75" />
            </span>
            <span class="wb-collab-add-label">{{ t('workbenchCollab.config.addWorker') }}</span>
          </button>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.wb-collab-tree {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 0;
  min-width: 0;
}

.wb-collab-tree__connector,
.wb-collab-tree__root {
  align-items: center;
  display: flex;
  flex-direction: column;
}

.wb-collab-tree__connector {
  height: 28px;
  position: relative;
  width: 56%;
}

.wb-collab-tree__stem {
  background: var(--wb-border-control);
  height: 14px;
  width: 1.5px;
}

.wb-collab-tree__bar {
  border-left: 1.5px solid var(--wb-border-control);
  border-radius: 8px 8px 0 0;
  border-right: 1.5px solid var(--wb-border-control);
  border-top: 1.5px solid var(--wb-border-control);
  box-sizing: border-box;
  height: 14px;
  position: relative;
  width: 100%;
}

.wb-collab-tree__branches {
  align-items: start;
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(2,minmax(0,1fr));
}

.wb-collab-branch {
  background: var(--wb-bg-subtle);
  border: 1px solid var(--wb-border);
  border-radius: var(--wb-radius-lg,12px);
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  padding: 12px 14px 14px;
}

.wb-collab-branch__head {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.wb-collab-branch__dot {
  border-radius: var(--wb-radius-pill,9999px);
  flex-shrink: 0;
  height: 8px;
  width: 8px;
}

.wb-collab-branch__dot.is-collaborator {
  background: var(--wb-collab-collaborator);
}

.wb-collab-branch__dot.is-worker {
  background: var(--wb-collab-worker);
}

.wb-collab-branch__title {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-sm,13px);
  font-weight: 600;
  margin: 0;
}

.wb-collab-branch__count {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  margin-left: auto;
}

.wb-collab-branch__grid {
  align-items: flex-start;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.wb-collab-add-btn,
.wb-collab-avatar-btn {
  align-items: center;
  background: transparent;
  border: 1px solid transparent;
  border-radius: var(--wb-radius-md,8px);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  font-family: inherit;
  gap: 5px;
  outline: none;
  padding: 8px 4px;
  transition: background-color var(--wb-dur-fast) var(--wb-ease-out),border-color var(--wb-dur-fast) var(--wb-ease-out),transform var(--wb-dur-fast) var(--wb-ease-out);
  width: 84px;
}

.wb-collab-avatar-btn.is-leader {
  padding: 10px 8px;
  width: 112px;
}

.wb-collab-add-btn:hover,
.wb-collab-avatar-btn:hover {
  background: var(--wb-bg-hover);
  border-color: var(--wb-border);
}

.wb-collab-avatar-btn.is-open {
  background: var(--wb-bg-surface);
  border-color: var(--wb-border-hover);
  box-shadow: var(--wb-shadow-xs);
}

.wb-collab-add-btn:focus-visible,
.wb-collab-avatar-btn:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-collab-ring {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 2.5px solid var(--wb-border-control);
  border-radius: var(--wb-radius-pill,9999px);
  box-shadow: var(--wb-shadow-xs);
  box-sizing: border-box;
  display: inline-flex;
  height: 44px;
  justify-content: center;
  position: relative;
  width: 44px;
}

.wb-collab-ring.is-leader {
  background: var(--wb-bg-surface);
  border-color: var(--wb-collab-leader);
  height: 50px;
  width: 50px;
}

.wb-collab-ring.is-collaborator {
  border-color: var(--wb-collab-collaborator);
}

.wb-collab-ring.is-worker {
  border-color: var(--wb-collab-worker);
}

.wb-collab-ring.is-unavailable {
  background: var(--wb-danger-bg);
  border-color: var(--wb-danger);
}

.wb-collab-err-dot {
  align-items: center;
  background: var(--wb-danger);
  border: 1.5px solid var(--wb-bg-surface);
  border-radius: var(--wb-radius-pill,9999px);
  color: #fff;
  display: inline-flex;
  height: 18px;
  justify-content: center;
  position: absolute;
  right: -3px;
  top: -3px;
  width: 18px;
}

.wb-collab-role-tag {
  border-radius: var(--wb-radius-pill,9999px);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.4;
  padding: 1px 6px;
}

.wb-collab-role-tag.is-leader {
  background: var(--wb-collab-leader-bg);
  color: var(--wb-collab-leader);
}

.wb-collab-node-name {
  color: var(--wb-fg-0);
  font-size: var(--wb-text-xs,12px);
  font-weight: 500;
}

.wb-collab-node-meta,
.wb-collab-node-name {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-collab-node-meta {
  align-items: center;
  color: var(--wb-fg-3);
  display: inline-flex;
  font-size: 12px;
  gap: 3px;
}

.wb-collab-node-err {
  color: var(--wb-danger-fg);
  font-size: 12px;
  font-weight: 500;
}

.wb-collab-add-ring {
  align-items: center;
  background: transparent;
  border: 1.5px dashed var(--wb-border-hover);
  border-radius: var(--wb-radius-pill,9999px);
  box-sizing: border-box;
  color: var(--wb-fg-3);
  display: inline-flex;
  height: 44px;
  justify-content: center;
  transition: border-color var(--wb-dur-fast) var(--wb-ease-out),color var(--wb-dur-fast) var(--wb-ease-out);
  width: 44px;
}

.wb-collab-add-btn:hover .wb-collab-add-ring {
  border-color: var(--wb-fg-1);
  color: var(--wb-fg-0);
}

.wb-collab-add-label {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  white-space: nowrap;
}

:global(.wb-collab-node-popover) {
  max-width: calc(100vw - 24px);
  padding: 14px;
  width: 296px;
}

.wb-collab-pop {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wb-collab-pop__head {
  align-items: center;
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.wb-collab-pop__hint {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
}

.wb-collab-pop__elevated {
  color: var(--wb-warning-fg);
  font-size: var(--wb-text-xs,12px);
}

.wb-collab-pop__err {
  background: var(--wb-danger-bg);
  border: 1px solid var(--wb-danger-border);
  border-radius: var(--wb-radius-sm,6px);
  color: var(--wb-danger-fg);
  font-size: var(--wb-text-xs,12px);
  line-height: 1.4;
  margin: 0;
  padding: 7px 10px;
}

.wb-collab-pop__field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.wb-collab-pop__label {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-xs,12px);
  font-weight: 500;
}

.wb-collab-pop__effort-note {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  margin: 0;
}

.wb-collab-pop__more {
  border-top: 1px solid var(--wb-border);
  padding-top: 8px;
}

.wb-collab-pop__more-btn {
  align-items: center;
  background: transparent;
  border: 0;
  color: var(--wb-fg-2);
  cursor: pointer;
  display: inline-flex;
  font-family: inherit;
  font-size: var(--wb-text-xs,12px);
  gap: 5px;
  min-height: 24px;
  padding: 2px 0;
}

.wb-collab-pop__more-btn:hover {
  color: var(--wb-fg-0);
}

.wb-collab-pop__chev {
  transition: transform var(--wb-dur-fast) var(--wb-ease-out);
}

.wb-collab-pop__chev.is-open {
  transform: rotate(90deg);
}

.wb-collab-pop__more-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 8px;
}

.wb-collab-pop__footer {
  border-top: 1px solid var(--wb-border);
  display: flex;
  justify-content: flex-end;
  padding-top: 8px;
}

@container (max-width: 560px) {
  .wb-collab-tree__connector {
    align-items: flex-start;
    height: 16px;
    padding-left: 22px;
    width: 100%;
  }
  .wb-collab-tree__bar {
    display: none;
  }
  .wb-collab-tree__root {
    align-items: flex-start;
  }
  .wb-collab-tree__branches {
    border-left: 1.5px solid var(--wb-border-control);
    grid-template-columns: minmax(0,1fr);
    margin-left: 22px;
    padding-left: 16px;
  }
}

@media (prefers-reduced-motion:reduce) {
  .wb-collab-add-btn,
  .wb-collab-add-ring,
  .wb-collab-avatar-btn,
  .wb-collab-pop__chev {
    transition: none !important;
  }
}
</style>
