<script lang="ts">
import { onBeforeUnmount, ref, unref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbFrame from "@/shared/WbFrame.vue";
import WbAlert from "@/shared/WbAlert.vue";
import WbSkeleton from "@/shared/WbSkeleton.vue";

async function fn_kSe(arg, arg2, arg3) {
  if (arg2.source !== 'legacy-v1') return false;
  const previewResult = await arg.preview();
  if (JSON.stringify(previewResult) !== JSON.stringify(arg2)) throw new Error('migration_changed');
  return await arg.apply(structuredClone(previewResult)), true;
}
</script>

<script setup lang="ts">
const props = defineProps({
  host: {},
  identityKey: {}
});
const {
  t
} = useI18n();
const state4 = ref(null);
const disabled = ref(false);
const state5 = ref(false);
const state6 = ref(false);
let count = 0;
async function handleClick() {
  const value = ++count;
  if (state4.value = null, state5.value = false, !!props.host) {
    disabled.value = true;
    state6.value = false;
    try {
      const previewResult = await props.host.preview();
      if (value === count) {
        state4.value = previewResult;
      }
    } catch {
      if (value === count) {
        state6.value = true;
      }
    } finally {
      if (value === count) {
        disabled.value = false;
      }
    }
  }
}
async function handleClick2() {
  if (!props.host || !state4.value || disabled.value) return;
  const value = count;
  disabled.value = true;
  state6.value = false;
  try {
    const value2 = await fn_kSe(props.host, state4.value, true);
    if (value === count) {
      state5.value = value2;
    }
  } catch {
    if (value === count) {
      state6.value = true;
    }
  } finally {
    if (value === count) {
      disabled.value = false;
    }
  }
}
watch(() => [props.host, props.identityKey], () => {
  handleClick();
}, {
  immediate: true
});
onBeforeUnmount(() => {
  count++;
});
</script>

<template>
  <div class="wb-layout-migration" :aria-busy="disabled">
    <p>{{ t('workbench.help.layout.current') }}</p>
    <p>{{ t('workbench.help.layout.parameters') }}</p>
    <p v-if="!host">{{ t('workbench.help.layout.unavailable') }}</p>
    <div v-else-if="disabled" class="wb-layout-loading" role="status">
      <WbSkeleton height="18px" width="40%" />
      <WbSkeleton height="44px" />
    </div>
    <template v-if="state4">
      <p v-if="state4.source === 'none'">{{ t('workbench.help.layout.empty') }}</p>
      <template v-else>
        <WbFrame class="wb-layout-frame">
          <dl>
            <template v-for="(parameter, index) in state4.parameters" :key="index">
              <dt>{{ t(`workbench.help.layout.fields.${index}`) }}</dt>
              <dd>{{ index === 'permissionMode' ? t(`workbench.help.layout.modes.${parameter}`) : parameter }}</dd>
            </template>
          </dl>
        </WbFrame>
        <p v-for="notice in state4.notices" :key="notice">{{ t(`workbench.help.layout.notices.${notice}`) }}</p>
        <div v-if="!state5">
          <WbButton
            variant="default"
            size="sm"
            :loading="disabled"
            :disabled="disabled"
            data-testid="help-migrate"
            @click="handleClick2"
          >{{ t('workbench.help.layout.apply') }}</WbButton>
        </div>
        <WbAlert v-else variant="success" :description="t('workbench.help.layout.applied')" role="status" />
      </template>
    </template>
    <WbAlert v-if="state6" variant="danger" :description="t('workbench.help.layout.failed')">
      <template #action>
        <WbButton variant="outline" size="sm" :disabled="disabled" @click="handleClick">{{ t('workbench.help.retry') }}</WbButton>
      </template>
    </WbAlert>
    <nav v-if="host" :aria-label="t('workbench.help.layout.entries')">
      <WbButton
        v-for="item in ['environments', 'folders', 'permissions', 'models']"
        :key="item"
        variant="outline"
        size="sm"
        @click="host.openEntry(item)"
      >{{ t(`workbench.help.layout.entriesLabels.${item}`) }}</WbButton>
    </nav>
  </div>
</template>

<style scoped>
.wb-layout-migration {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wb-layout-loading {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

p {
  color: var(--wb-fg-2);
  font-size: var(--wb-text-sm);
  line-height: 1.6;
  margin: 0;
}

.wb-layout-frame {
  padding: 12px 14px;
}

dl {
  display: grid;
  font-size: var(--wb-text-sm);
  gap: 8px 16px;
  grid-template-columns: minmax(90px,auto) minmax(0,1fr);
  margin: 0;
}

dt {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
}

dd {
  color: var(--wb-fg-0);
  margin: 0;
  overflow-wrap: anywhere;
}

nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 4px;
}
</style>
