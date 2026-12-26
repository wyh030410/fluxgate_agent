<script setup lang="ts">
// Lets a command or subagent that has been running for some seconds go on without holding up the turn.
import { ArrowDownToLineIcon } from "lucide-vue-next";
import { computed, inject, onBeforeUnmount, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import WbButton from "@/shared/WbButton.vue";
import { RUN_IN_BACKGROUND } from "@/workbench/lib/engineMessages.js";

const SHOW_AFTER_MS = 4000;
const props = defineProps({
  item: {}
});
const { t } = useI18n();
const background = inject(RUN_IN_BACKGROUND, null);
const possible = computed(() => !!background?.canMove(props.item));
const late = ref(false);
const moving = ref(false);
let timer = null;
watch([possible, () => props.item.id], () => {
  clearTimeout(timer);
  late.value = false;
  if (!possible.value) return;
  const age = Date.now() - Date.parse(props.item.ts);
  timer = setTimeout(() => {
    late.value = true;
  }, Math.min(SHOW_AFTER_MS, Math.max(0, SHOW_AFTER_MS - (Number.isFinite(age) ? age : 0))));
}, { immediate: true });
onBeforeUnmount(() => clearTimeout(timer));
async function move() {
  moving.value = true;
  try {
    await background.move(props.item);
  } finally {
    moving.value = false;
  }
}
</script>

<template>
  <WbButton
    v-if="possible && late"
    variant="outline"
    size="xs"
    class="wb-to-background"
    :disabled="moving"
    data-testid="workbench-tool-background"
    @click="move"
  ><ArrowDownToLineIcon :size="13" :stroke-width="1.75" aria-hidden="true" />{{ t(moving ? 'workbenchMsg.background.moving' : 'workbenchMsg.background.run') }}</WbButton>
</template>

<style scoped>
.wb-to-background {
  display: inline-flex;
  gap: 6px;
  margin: 2px 0 4px 20px;
}
</style>
