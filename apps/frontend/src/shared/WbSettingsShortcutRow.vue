<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, ref } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import WbSwitch from "@/shared/WbSwitch.vue";
import WbKbd from "@/ui/kbd/WbKbd.vue";
import { shortcutBridge } from "@/shared/lib/globalShortcut.js";
import { defaultShortcut, keyLabel, readShortcut } from "@/shared/lib/globalShortcutRule.js";
import { const_Nm, useSettingValue } from "@/shared/lib/usageApi.js";

const { t } = useI18n();
const bridge = shortcutBridge();
const platform = globalThis.window?.studioDesktop?.platform === 'darwin' ? 'mac' : 'win';
const { value: saved } = useSettingValue('desktop.globalShortcut');
const setSetting = inject(const_Nm, null);
const status = ref(null);
const recording = ref(false);
const problem = ref(null);
let last = defaultShortcut(platform);
const mac = platform === 'mac' ? 'Mac' : '';
const keys = computed(() => (saved.value ?? '').split('+').filter(Boolean).map(key => key === 'Space' ? t('wbSettings.desktop.shortcut.space') : keyLabel(key, platform)));
const line = computed(() => problem.value ? t(`wbSettings.desktop.shortcut.problem.${problem.value}${problem.value === 'modifiers' ? mac : ''}`) : recording.value ? t(`wbSettings.desktop.shortcut.recordHint${mac}`) : status.value?.state === 'taken' && status.value.accelerator === saved.value ? t('wbSettings.desktop.shortcut.taken') : t('wbSettings.desktop.shortcut.desc'));
const isError = computed(() => !!problem.value || !recording.value && status.value?.state === 'taken' && status.value.accelerator === saved.value);
async function save(value) {
  if (saved.value) last = saved.value;
  await setSetting?.('desktop.globalShortcut', value);
  status.value = await bridge.apply().catch(() => null);
}
async function record() {
  problem.value = null;
  recording.value = true;
  await bridge.pause(true).catch(() => {});
}
async function stop() {
  if (!recording.value) return;
  recording.value = false;
  problem.value = null;
  status.value = await bridge.pause(false).catch(() => null);
}
async function handleKeydown(event) {
  if (!recording.value || event.key === 'Tab') return;
  event.preventDefault();
  event.stopPropagation();
  if (event.key === 'Escape') return stop();
  const read = readShortcut(event, platform);
  if (!read) return;
  problem.value = read.problem ?? null;
  if (!read.value) return;
  await stop();
  if (read.value !== saved.value) await save(read.value);
}
onMounted(async () => {
  status.value = await bridge?.status().catch(() => null) ?? null;
});
onBeforeUnmount(stop);
</script>

<template>
  <div v-if="bridge" class="wb-own-row is-ruled" data-testid="wb-desktop-shortcut-row">
    <div class="wb-own-main">
      <span class="wb-own-name">{{ t('wbSettings.desktop.shortcut.name') }}</span>
      <p class="wb-own-sub" :class="{ 'is-error': isError }" role="status" data-testid="wb-desktop-shortcut-line">{{ line }}</p>
    </div>
    <div class="wb-own-control">
      <WbButton
        v-if="saved"
        variant="outline"
        size="sm"
        :aria-label="t('wbSettings.desktop.shortcut.change', { keys: keys.join('+') })"
        data-testid="wb-desktop-shortcut-keys"
        @click="recording ? stop() : record()"
        @keydown="handleKeydown"
        @blur="stop"
      >
        <template v-if="recording">{{ t('wbSettings.desktop.shortcut.press') }}</template>
        <template v-else>
          <WbKbd v-for="key in keys" :key="key" size="xs">{{ key }}</WbKbd>
        </template>
      </WbButton>
      <WbSwitch
        :model-value="!!saved"
        :aria-label="t('wbSettings.desktop.shortcut.name')"
        data-testid="wb-desktop-shortcut-toggle"
        @update:modelValue="save($event ? last : null)"
      />
    </div>
  </div>
</template>

<style scoped>
.wb-own-row {
  align-items: center;
  box-sizing: border-box;
  display: flex;
  gap: 16px;
  justify-content: space-between;
  min-width: 0;
  padding: 13px 18px;
}

.wb-own-row.is-ruled {
  border-top: 1px solid var(--wb-border);
}

.wb-own-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.wb-own-name {
  color: var(--wb-fg-1);
  font-size: var(--wb-text-sm);
  font-weight: 500;
  line-height: 1.35;
}

.wb-own-sub {
  color: var(--wb-fg-3);
  font-size: var(--wb-text-xs);
  line-height: 1.45;
  margin: 0;
  overflow-wrap: anywhere;
}

.wb-own-sub.is-error {
  color: var(--wb-danger-fg);
}

.wb-own-control {
  align-items: center;
  display: flex;
  flex-shrink: 0;
  gap: 8px;
}

@media (max-width:639px) {
  .wb-own-row {
    align-items: flex-start;
    flex-wrap: wrap;
  }
}
</style>
