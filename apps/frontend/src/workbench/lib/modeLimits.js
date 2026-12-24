import { computed } from "vue";
import { useWorkbenchHost } from "@/shared/lib/uiMode.js";
import { useI18n } from "vue-i18n";

/** Permission modes that cannot be picked now, with the reason: managed policy, and auto mode by model. */
export function useModeLimits(models, model) {
  const { runnerInfo } = useWorkbenchHost(),
    { t } = useI18n(),
    policyDisabledModes = computed(() => runnerInfo.value?.disabledModes ?? []),
    entry = computed(() => (models() ?? []).find(item => model() ? item.id === model() : item.isDefault)),
    autoUnsupported = computed(() => entry.value?.capabilities?.auto === false);
  return {
    policyDisabledModes,
    autoUnsupported,
    unavailableReasons: computed(() => autoUnsupported.value ? { auto: t('workbenchApproval.modeReason.modelUnsupported') } : {}),
    disabledModes: computed(() => [...policyDisabledModes.value, ...(autoUnsupported.value ? ['auto'] : [])])
  };
}
