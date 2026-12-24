<script setup lang="ts">
import { ClapperboardIcon, CodeIcon } from "lucide-vue-next";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { fn_AP2, fn_y2e } from "@/shared/lib/theme.js";

defineProps({
  vertical: {
    type: Boolean
  }
});
const {
  t
} = useI18n();
const router = useRouter();
const {
  mode
} = fn_AP2();
const computedValue = computed(() => [{
  value: 'code',
  icon: CodeIcon,
  ariaLabel: t('workbenchShell.mode.code'),
  tooltip: t('workbenchShell.mode.code'),
  testId: 'shell-mode-code'
}, {
  value: 'create',
  icon: ClapperboardIcon,
  ariaLabel: t('workbenchShell.mode.create'),
  tooltip: t('workbenchShell.mode.create'),
  testId: 'shell-mode-create'
}]);
function fn(arg) {
  fn_y2e(router, arg);
}
</script>

<template>
  <span v-if="false" />
</template>

<style scoped>
.sh-mode-switch {
  background: var(--sh-sidebar-seg-track,var(--wb-bg-subtle));
  border: 1px solid var(--wb-border,var(--border));
  flex-shrink: 0;
}

.sh-mode-switch.is-vertical :deep(.wb-seg__item) {
  height: 26px;
  width: 26px;
}
</style>
