<script lang="ts">
import { CheckIcon } from "lucide-vue-next";
import { computed, inject, unref } from "vue";
import { useI18n } from "vue-i18n";
import { fn_ll } from "@/shared/lib/engineContracts.js";
import WbSpinner from "@/shared/WbSpinner.vue";
import { const_YS, fn_XS, fn_nh, fn_ns } from "@/shared/lib/settingsText.js";
import WbProviderIcon from "@/shared/WbProviderIcon.vue";
import WbMenuRadioGroup from "@/shared/WbMenuRadioGroup.vue";
import WbMenuRadioItem from "@/shared/WbMenuRadioItem.vue";
import WbMenuSeparator from "@/shared/WbMenuSeparator.vue";
import WbMenuSub from "@/shared/WbMenuSub.vue";

function fn_die(arg, arg2 = [], label = null, reason2 = null, arg3) {
  const value = arg.map(item => item.available ? item : {
    ...item,
    label: fn_nh(item.id, arg, arg3)
  });
  if (label !== null && arg.length > 0 && !arg.some(item => item.id === label)) {
    const provider = fn_ns({
        id: label,
        label
      }),
      value3 = {
        id: label,
        label: fn_nh(label, arg, arg3),
        provider,
        efforts: [],
        defaultEffort: null,
        available: false,
        reason: reason2,
        channelId: null
      };
    value.push(value3);
  }
  const value2 = fn_XS(value, label),
    list = [];
  for (const item of value2) {
    const icon = item.models.find(model => typeof model.icon == 'string' && model.icon.trim())?.icon ?? null,
      value3 = arg2.filter(item2 => fn_ll(item2.provider, item2.id) === item.provider).slice().sort((value4, value5) => value4.sort - value5.sort),
      map5 = new Map(),
      models2 = [];
    for (const model of item.models) {
      const value4 = typeof model.channelId == 'string' && model.channelId.trim() ? model.channelId.trim() : null;
      if (value4) {
        const value5 = map5.get(value4) ?? [];
        value5.push(model);
        map5.set(value4, value5);
      } else {
        models2.push(model);
      }
    }
    const channels = [],
      set25 = new Set();
    for (const item2 of value3) {
      const models3 = map5.get(item2.id);
      !models3 || models3.length === 0 || (set25.add(item2.id), channels.push({
        id: item2.id,
        name: item2.name,
        priceLabel: item2.priceLabel,
        sort: item2.sort,
        isDefault: item2.isDefault,
        hasCurrent: label !== null && models3.some(item3 => item3.id === label),
        models: models3
      }));
    }
    for (const [name, models3] of map5.entries()) {
      set25.has(name) || models3.length === 0 || channels.push({
        id: name,
        name,
        priceLabel: null,
        sort: Number.MAX_SAFE_INTEGER,
        isDefault: false,
        hasCurrent: label !== null && models3.some(item2 => item2.id === label),
        models: models3
      });
    }
    if (value3.length >= 2 && channels.length >= 2) {
      list.push({
        provider: item.provider,
        icon,
        hasCurrent: item.hasCurrent,
        hasChannels: true,
        channels,
        models: models2
      });
    } else {
      list.push({
        provider: item.provider,
        icon,
        hasCurrent: item.hasCurrent,
        hasChannels: false,
        channels: [],
        models: item.models
      });
    }
  }
  return list;
}
function fn_pie(arg, arg2) {
  return arg.available ? {
    model: arg.id,
    effort: arg2 && arg.efforts.includes(arg2) ? arg2 : null
  } : null;
}
function fn_mp2(arg, effort, arg2 = []) {
  if (!arg) return {
    model: null,
    effort: null,
    provider: null,
    channelId: null,
    channelName: null,
    label: null
  };
  const provider = fn_ns(arg),
    channelId = arg.channelId ?? null,
    value = channelId ? arg2.find(item => item.id === channelId) ?? null : null;
  return {
    model: arg.id,
    effort,
    provider,
    channelId,
    channelName: value?.name ?? null,
    label: arg.label || arg.baseModel || arg.id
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
  effortValue: {
    default: null
  },
  allowEngineDefault: {
    type: Boolean,
    default: false
  },
  placement: {
    default: 'up'
  },
  refreshingCatalog: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(['select']);
const {
  t
} = useI18n();
const modelValue2 = computed(() => props.modelValue === null ? '__default__' : props.modelValue);
const value = inject(const_YS, undefined);
const computedValue = computed(() => fn_die(props.models, props.channels, props.modelValue, t('workbenchPerm.deprecatedReason'), value));
function fn(arg) {
  return arg.map(model => ({
    key: `model:${model.id}`,
    value: model.id,
    label: model.label,
    icon: model.icon ?? null,
    provider: model.provider,
    reason: model.available ? null : model.reason || t('workbenchPerm.unavailable'),
    current: model.id === props.modelValue,
    disabled: !model.available,
    testId: `workbench-model-option-${model.id}`,
    model
  }));
}
const computedValue2 = computed(() => computedValue.value.map(item => ({
  provider: item.provider,
  icon: item.icon,
  hasCurrent: item.hasCurrent,
  hasChannels: item.hasChannels,
  channels: item.channels.map(channel => ({
    ...channel,
    rows: fn(channel.models)
  })),
  rows: fn(item.models)
})));
const computedValue3 = computed(() => props.allowEngineDefault ? {
  key: 'model:default',
  value: '__default__',
  label: t('workbenchPerm.defaultModel'),
  icon: null,
  provider: 'other',
  reason: null,
  current: props.modelValue === null,
  disabled: false,
  testId: 'workbench-model-option-default',
  model: null
} : null);
const hasAnyModelRows = computed(() => computedValue2.value.length > 0 || !!computedValue3.value);
function fn2(arg) {
  return t(`workbenchShell.modelProviders.${arg}`);
}
function handleUpdateModelValue(arg) {
  if (arg === '__default__') {
    if (!computedValue3.value) return;
    emit('select', fn_mp2(null, null, props.channels));
    return;
  }
  const value2 = props.models.find(model => model.id === arg);
  if (!value2 || !value2.available) return;
  if (value2.id === props.modelValue) {
    emit('select', fn_mp2(value2, props.effortValue, props.channels));
    return;
  }
  const value3 = fn_pie(value2, props.effortValue);
  if (value3) {
    emit('select', fn_mp2(value2, value3.effort, props.channels));
  }
}
function fn3(arg, arg2) {
  if (!(arg.defaultPrevented || arg.isComposing || arg.keyCode === 229) && /^[1-9]$/.test(arg.key) && !arg.altKey && !arg.ctrlKey && !arg.metaKey) {
    arg.preventDefault();
    arg.stopPropagation();
    const value2 = arg2[Number(arg.key) - 1];
    if (!value2 || value2.disabled) return;
    handleUpdateModelValue(value2.value);
  }
}
defineExpose({
  hasAnyModelRows
});
</script>

<template>
  <template v-if="hasAnyModelRows">
    <WbMenuSub
      v-for="item in computedValue2"
      :key="item.provider"
      :label="fn2(item.provider)"
      :trigger-test-id="`workbench-model-provider-${item.provider}`"
      :content-test-id="`workbench-model-submenu-${item.provider}`"
      :content-class="`wb-mp-menu wb-mp-submenu is-${placement}`"
      :data-active-provider="item.hasCurrent ? 'true' : undefined"
      @content-keydown="$event => !item.hasChannels &amp;&amp; fn3($event, item.rows)"
    >
      <template v-if="item.hasChannels">
        <WbMenuSub
          v-for="channel in item.channels"
          :key="`ch:${item.provider}:${channel.id}`"
          :label="channel.name"
          :trigger-test-id="`workbench-model-channel-${channel.id}`"
          :content-test-id="`workbench-model-channel-submenu-${channel.id}`"
          :content-class="`wb-mp-menu wb-mp-submenu wb-mp-channel-submenu is-${placement}`"
          :data-active-channel="channel.hasCurrent ? 'true' : undefined"
          @content-keydown="fn3($event, channel.rows)"
        >
          <WbMenuRadioGroup :model-value="modelValue2" @update:modelValue="handleUpdateModelValue">
            <WbMenuRadioItem
              v-for="(value2, index) in channel.rows"
              :key="value2.key"
              :value="value2.value"
              :disabled="value2.disabled"
              :shortcut="index < 9 ? String(index + 1) : undefined"
              :aria-keyshortcuts="index < 9 ? String(index + 1) : undefined"
              :data-testid="value2.testId"
            >
              <span class="wb-mp-row-inner">
                <WbProviderIcon :icon="value2.icon" :provider="value2.provider" :size="16" />
                <span class="wb-mp-row-copy">
                  <span>{{ value2.label }}</span>
                  <small v-if="value2.reason" class="wb-mp-row-reason">{{ value2.reason }}</small>
                </span>
              </span>
            </WbMenuRadioItem>
          </WbMenuRadioGroup>
          <template #trigger>
            <span class="wb-mp-provider-check" aria-hidden="true">
              <CheckIcon v-if="channel.hasCurrent" :size="14" :stroke-width="2" />
            </span>
            <span class="wb-menu-text">{{ channel.name }}</span>
            <span
              v-if="channel.priceLabel !== null"
              class="wb-mp-channel-price"
              data-testid="workbench-model-channel-price"
            >{{ channel.priceLabel }}</span>
          </template>
        </WbMenuSub>
        <template v-if="item.rows.length">
          <WbMenuSeparator />
          <WbMenuRadioGroup :model-value="modelValue2" @update:modelValue="handleUpdateModelValue">
            <WbMenuRadioItem
              v-for="value2 in item.rows"
              :key="value2.key"
              :value="value2.value"
              :disabled="value2.disabled"
              :data-testid="value2.testId"
            >
              <span class="wb-mp-row-inner">
                <WbProviderIcon :icon="value2.icon" :provider="value2.provider" :size="16" />
                <span class="wb-mp-row-copy">
                  <span>{{ value2.label }}</span>
                  <small v-if="value2.reason" class="wb-mp-row-reason">{{ value2.reason }}</small>
                </span>
              </span>
            </WbMenuRadioItem>
          </WbMenuRadioGroup>
        </template>
      </template>
      <WbMenuRadioGroup v-else :model-value="modelValue2" @update:modelValue="handleUpdateModelValue">
        <WbMenuRadioItem
          v-for="(value2, index) in item.rows"
          :key="value2.key"
          :value="value2.value"
          :disabled="value2.disabled"
          :shortcut="index < 9 ? String(index + 1) : undefined"
          :aria-keyshortcuts="index < 9 ? String(index + 1) : undefined"
          :data-testid="value2.testId"
        >
          <span class="wb-mp-row-inner">
            <WbProviderIcon :icon="value2.icon" :provider="value2.provider" :size="16" />
            <span class="wb-mp-row-copy">
              <span>{{ value2.label }}</span>
              <small v-if="value2.reason" class="wb-mp-row-reason">{{ value2.reason }}</small>
            </span>
          </span>
        </WbMenuRadioItem>
      </WbMenuRadioGroup>
      <template #trigger>
        <span class="wb-mp-provider-check" aria-hidden="true">
          <CheckIcon v-if="item.hasCurrent" :size="14" :stroke-width="2" />
        </span>
        <WbProviderIcon :icon="item.icon" :provider="item.provider" :size="16" />
        <span class="wb-menu-text">{{ fn2(item.provider) }}</span>
      </template>
    </WbMenuSub>
    <template v-if="computedValue3">
      <WbMenuSeparator v-if="computedValue2.length" data-testid="workbench-model-default-separator" />
      <WbMenuRadioGroup :model-value="modelValue2" @update:modelValue="handleUpdateModelValue">
        <WbMenuRadioItem
          :value="computedValue3?.value ?? '__default__'"
          :disabled="computedValue3?.disabled ?? false"
          :data-testid="computedValue3?.testId"
        >
          <span class="wb-mp-row-copy">
            <span>{{ computedValue3?.label ?? '' }}</span>
          </span>
        </WbMenuRadioItem>
      </WbMenuRadioGroup>
    </template>
  </template>
  <p v-else-if="refreshingCatalog" class="wb-mp-note" data-testid="workbench-model-loading">
    <WbSpinner :size="13" />
    <span>{{ t('workbenchPerm.loadingModels') }}</span>
  </p>
  <p v-else class="wb-mp-note">{{ t('workbenchPerm.noModels') }}</p>
</template>

<style>
.wb-mp-channel-submenu {
  z-index: calc(var(--wb-z-menu, 255) + 2);
}

.wb-mp-channel-price {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  font-variant-numeric: tabular-nums;
  margin-inline-start: auto;
  padding-inline-start: 10px;
}

.wb-mp-row-inner {
  align-items: flex-start;
  display: inline-flex;
  gap: 8px;
  min-width: 0;
}

.wb-mp-submenu {
  min-width: 220px;
}

.wb-mp-provider-check {
  align-items: center;
  color: var(--wb-fg-0);
  display: inline-flex;
  flex-shrink: 0;
  height: 14px;
  justify-content: center;
  width: 14px;
}

.wb-mp-row-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  white-space: normal;
}

.wb-mp-row-reason {
  line-height: 1.35;
}

.wb-mp-note,
.wb-mp-row-reason {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

.wb-mp-note {
  align-items: center;
  display: flex;
  gap: 8px;
  line-height: 1.4;
  margin: 6px 8px;
}

@keyframes wb-mp-pulse {
  0% {
    opacity: .35;
  }
  to {
    opacity: 1;
  }
}
</style>
