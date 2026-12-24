<script lang="ts">
import { CheckIcon, ChevronDownIcon } from "lucide-vue-next";
import { computed, ref, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_XS } from "@/shared/lib/settingsText.js";
import WbProviderIcon from "@/shared/WbProviderIcon.vue";
import WbMenuRadioGroup from "@/shared/WbMenuRadioGroup.vue";
import WbMenuRadioItem from "@/shared/WbMenuRadioItem.vue";
import WbMenuSeparator from "@/shared/WbMenuSeparator.vue";
import WbMenuSub from "@/shared/WbMenuSub.vue";
import WbMenu from "@/shared/WbMenu.vue";
import { fn_Bm2 } from "@/shared/lib/collabTree.js";

function fn_Sye(arg, arg2, arg3) {
  return fn_XS(arg, arg3).map(item => {
    const value = fn_Bm2(item.provider, arg2);
    if (value.length >= 2) {
      const channels = value.map(channel => {
          const models3 = item.models.filter(model => model.channelId === channel.id);
          return {
            channel,
            models: models3,
            hasCurrent: arg3 !== null && models3.some(item2 => item2.id === arg3)
          };
        }).filter(item2 => item2.models.length > 0),
        models2 = item.models.filter(model => !model.channelId || !value.some(item2 => item2.id === model.channelId));
      if (channels.length >= 2) return {
        provider: item.provider,
        hasCurrent: item.hasCurrent,
        channels,
        models: models2
      };
    }
    return {
      provider: item.provider,
      hasCurrent: item.hasCurrent,
      channels: [],
      models: item.models
    };
  });
}
function fn_Cye(arg, arg2, arg3, arg4) {
  const value = arg3 ? arg.find(item => item.id === arg3) ?? null : null,
    provider = value?.provider ?? 'other',
    value2 = arg4 ?? value?.channelId ?? null,
    value3 = fn_Bm2(provider, arg2),
    value4 = value2 && value3.length >= 2 ? value3.find(item => item.id === value2) ?? null : null;
  return {
    label: value?.label || arg3 || '',
    channelName: value4?.name ?? null,
    provider
  };
}
</script>

<script setup lang="ts">
const props = defineProps({
  models: {},
  channels: {
    default: () => []
  },
  modelValue: {},
  channelId: {
    default: null
  },
  disabled: {
    type: Boolean,
    default: false
  },
  placement: {
    default: 'down'
  },
  unavailable: {
    type: Boolean,
    default: false
  },
  testId: {
    default: 'collab-model-select'
  }
});
const emit = defineEmits(['select']);
const {
  t
} = useI18n();
const open2 = ref(false);
const side = computed(() => props.placement === 'up' ? 'top' : 'bottom');
const computedValue = computed(() => fn_Sye(props.models, props.channels, props.modelValue));
const computedValue2 = computed(() => fn_Cye(props.models, props.channels, props.modelValue, props.channelId));
const modelValue2 = computed(() => props.modelValue ?? '');
function fn(arg) {
  return t(`workbenchShell.modelProviders.${arg}`);
}
function handleUpdateModelValue(arg) {
  if (props.disabled) return;
  const value = props.models.find(model => model.id === arg);
  !value || !value.available || (emit('select', {
    model: value.id,
    channelId: value.channelId ?? null
  }), open2.value = false);
}
</script>

<template>
  <WbMenu
    v-model:open="open2"
    :side="side"
    align="start"
    :side-offset="6"
    :aria-label="t('workbenchCollab.config.nodeModel')"
    content-class="wb-collab-ms-menu"
    :data-testid="`${testId}-menu`"
  >
    <template v-if="computedValue.length">
      <WbMenuSub
        v-for="item in computedValue"
        :key="item.provider"
        :label="fn(item.provider)"
        :trigger-test-id="`${testId}-provider-${item.provider}`"
        :content-test-id="`${testId}-submenu-${item.provider}`"
        content-class="wb-collab-ms-submenu"
      >
        <template v-if="item.channels.length >= 2">
          <WbMenuSub
            v-for="channel in item.channels"
            :key="channel.channel.id"
            :label="channel.channel.name"
            :trigger-test-id="`${testId}-channel-${channel.channel.id}`"
            :content-test-id="`${testId}-channel-submenu-${channel.channel.id}`"
            content-class="wb-collab-ms-submenu"
          >
            <WbMenuRadioGroup :model-value="modelValue2" @update:modelValue="handleUpdateModelValue">
              <WbMenuRadioItem
                v-for="model in channel.models"
                :key="model.id"
                :value="model.id"
                :disabled="!model.available"
                :data-testid="`${testId}-option-${model.id}`"
              >
                <span class="wb-collab-ms-row">
                  <span>{{ model.label }}</span>
                  <small v-if="!model.available" class="wb-collab-ms-reason">{{ model.reason || t('workbenchPerm.unavailable') }}</small>
                </span>
              </WbMenuRadioItem>
            </WbMenuRadioGroup>
            <template #trigger>
              <span class="wb-collab-ms-check" aria-hidden="true">
                <CheckIcon v-if="channel.hasCurrent" :size="13" :stroke-width="2" />
              </span>
              <span class="wb-menu-text">{{ channel.channel.name }}</span>
              <span v-if="channel.channel.priceLabel" class="wb-collab-ms-price">{{ channel.channel.priceLabel }}</span>
            </template>
          </WbMenuSub>
          <template v-if="item.models.length">
            <WbMenuSeparator />
            <WbMenuRadioGroup :model-value="modelValue2" @update:modelValue="handleUpdateModelValue">
              <WbMenuRadioItem
                v-for="model in item.models"
                :key="model.id"
                :value="model.id"
                :disabled="!model.available"
                :data-testid="`${testId}-option-${model.id}`"
              >
                <span class="wb-collab-ms-row">
                  <span>{{ model.label }}</span>
                  <small v-if="!model.available" class="wb-collab-ms-reason">{{ model.reason || t('workbenchPerm.unavailable') }}</small>
                </span>
              </WbMenuRadioItem>
            </WbMenuRadioGroup>
          </template>
        </template>
        <WbMenuRadioGroup v-else :model-value="modelValue2" @update:modelValue="handleUpdateModelValue">
          <WbMenuRadioItem
            v-for="model in item.models"
            :key="model.id"
            :value="model.id"
            :disabled="!model.available"
            :data-testid="`${testId}-option-${model.id}`"
          >
            <span class="wb-collab-ms-row">
              <span>{{ model.label }}</span>
              <small v-if="!model.available" class="wb-collab-ms-reason">{{ model.reason || t('workbenchPerm.unavailable') }}</small>
            </span>
          </WbMenuRadioItem>
        </WbMenuRadioGroup>
        <template #trigger>
          <span class="wb-collab-ms-check" aria-hidden="true">
            <CheckIcon v-if="item.hasCurrent" :size="13" :stroke-width="2" />
          </span>
          <WbProviderIcon :provider="item.provider" :size="14" />
          <span class="wb-menu-text">{{ fn(item.provider) }}</span>
        </template>
      </WbMenuSub>
    </template>
    <p v-else class="wb-collab-ms-empty">{{ t('workbenchPerm.noModels') }}</p>
    <template #trigger>
      <button
        type="button"
        class="wb-collab-ms-trigger"
        :class="{ 'is-unavailable': unavailable }"
        :disabled="disabled"
        :data-testid="testId"
      >
        <WbProviderIcon :provider="computedValue2.provider" :size="15" />
        <span class="wb-collab-ms-label">
          <span class="wb-collab-ms-name">{{ computedValue2.label || t('workbenchCollab.config.chooseModel') }}</span>
          <span v-if="computedValue2.channelName" class="wb-collab-ms-channel">{{ computedValue2.channelName }}</span>
        </span>
        <ChevronDownIcon :size="14" :stroke-width="1.75" class="wb-collab-ms-caret" aria-hidden="true" />
      </button>
    </template>
  </WbMenu>
</template>

<style scoped>
.wb-collab-ms-trigger {
  align-items: center;
  background: var(--wb-bg-surface);
  border: 1px solid var(--wb-border-control);
  border-radius: var(--wb-radius-md,8px);
  box-shadow: var(--wb-shadow-xs);
  color: var(--wb-fg-1);
  cursor: pointer;
  display: inline-flex;
  font: inherit;
  font-size: var(--wb-text-sm,13px);
  gap: 8px;
  min-height: var(--wb-h-md,32px);
  outline: none;
  padding: 0 10px;
  text-align: left;
  transition: border-color var(--wb-dur-fast) var(--wb-ease-out),background-color var(--wb-dur-fast) var(--wb-ease-out);
  width: 100%;
}

.wb-collab-ms-trigger:hover:not(:disabled) {
  background: var(--wb-bg-hover);
  border-color: var(--wb-border-hover);
}

.wb-collab-ms-trigger:focus-visible {
  box-shadow: var(--wb-ring);
}

.wb-collab-ms-trigger:disabled {
  cursor: default;
  opacity: var(--wb-disabled-opacity);
}

.wb-collab-ms-trigger.is-unavailable {
  background: var(--wb-danger-bg);
  border-color: var(--wb-danger-border);
  color: var(--wb-danger-fg);
}

.wb-collab-ms-label {
  align-items: center;
  display: inline-flex;
  flex: 1 1 auto;
  gap: 6px;
  min-width: 0;
}

.wb-collab-ms-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wb-collab-ms-channel {
  background: var(--wb-bg-subtle);
  border-radius: var(--wb-radius-xs,4px);
  font-size: var(--wb-text-xs,12px);
  padding: 1px 6px;
}

.wb-collab-ms-caret,
.wb-collab-ms-channel {
  color: var(--wb-fg-3);
  flex-shrink: 0;
}

.wb-collab-ms-check {
  align-items: center;
  color: var(--wb-fg-0);
  display: inline-flex;
  flex-shrink: 0;
  height: 14px;
  justify-content: center;
  width: 14px;
}

.wb-collab-ms-price {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
  font-variant-numeric: tabular-nums;
  margin-left: auto;
  padding-left: 10px;
}

.wb-collab-ms-row {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.wb-collab-ms-empty,
.wb-collab-ms-reason {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs,12px);
}

.wb-collab-ms-empty {
  margin: 6px 8px;
}

:global(.wb-collab-ms-menu) {
  min-width: 184px;
}

:global(.wb-collab-ms-submenu) {
  min-width: 210px;
}

@media (prefers-reduced-motion:reduce) {
  .wb-collab-ms-trigger {
    transition: none !important;
  }
}
</style>
