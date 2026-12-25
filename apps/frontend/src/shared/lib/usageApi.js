import { computed, inject, ref, watch } from "vue";
import { fn_bo2 } from "@/shared/lib/providerIcons.js";
import { const_promptAdditionsEnabled2, const_sessionStatusEnabled } from "@/shared/lib/workbenchSettings.js";

export const const_Nm = Symbol('wb-setting-dispatch');

export const const_Fm = Symbol('workbench-setting-values');

export function useSettingValue(arg, arg2) {
  const value = inject(const_Fm, null),
    value2 = inject(const_Nm, null);
  return {
    value: computed(() => value?.value[arg] ?? arg2 ?? const_sessionStatusEnabled[arg] ?? const_promptAdditionsEnabled2[arg]),
    setValue(arg3) {
      value2?.(arg, arg3);
    }
  };
}

export function fn_usage(arg) {
  const context = ref(null);
  // Two sources, not one that returns a new array: that would count as a change with every refresh of the
  // settings and close the usage panel while it is being read.
  return watch([() => arg.accountId.value, () => arg.settings.value?.machine['auth.mode']], async ([accountId, authMode], arg2, arg3) => {
    if (context.value = null, !accountId || !authMode) return;
    let value = true;
    arg3(() => {
      value = false;
    });
    const value2 = new TextEncoder().encode(accountId + '\0' + authMode),
      value3 = await crypto.subtle.digest('SHA-256', value2),
      connectionId = Array.from(new Uint8Array(value3).slice(0, 12), arg4 => arg4.toString(16).padStart(2, '0')).join('');
    if (value) {
      context.value = {
        accountId,
        authMode,
        connectionId
      };
    }
  }, {
    immediate: true
  }), {
    context,
    loadUsage: () => arg.api.get('/usage')
  };
}

export function fn_qy(arg) {
  return JSON.stringify([arg.accountId, arg.authMode, arg.connectionId]);
}

export function fn_jm(arg, arg2) {
  return !!arg && typeof arg == 'object' && fn_qy(arg) === fn_qy(arg2) && arg.source === (arg2.authMode === 'fluxgate' ? 'fluxgate_platform' : arg2.authMode === 'official' ? 'official_unavailable' : 'api_key_unavailable') && ['ready', 'unavailable', 'error'].includes(arg.status) && typeof arg.checkedAt == 'string' && Number.isFinite(Date.parse(arg.checkedAt)) && (arg.asOf === null || typeof arg.asOf == 'string' && Number.isFinite(Date.parse(arg.asOf))) && (arg.balance === null || fn_ah(arg.balance)) && (arg.usage === null || fn_ah(arg.usage) && Number.isFinite(Date.parse(arg.usage.periodStart)) && Number.isFinite(Date.parse(arg.usage.periodEnd)) && Date.parse(arg.usage.periodStart) < Date.parse(arg.usage.periodEnd)) && (arg.status !== 'ready' || arg.asOf !== null && (arg.balance !== null || arg.usage !== null)) && (arg.status === 'ready' || arg.balance === null && arg.usage === null) && (arg2.authMode === 'fluxgate' || arg.balance === null && arg.usage === null && arg.asOf === null);
}

export function fn_vpe(arg) {
  return typeof arg == 'number' && Number.isFinite(arg) && arg >= 0 ? arg : null;
}

export function fn_Zxe2(arg, arg2 = 'en') {
  const value = fn_vpe(arg);
  return value === null ? '--' : `${new Intl.NumberFormat(arg2, {
    maximumFractionDigits: 1
  }).format(value)}%`;
}

function fn_ah(arg) {
  if (!arg || typeof arg != 'object') return false;
  const value = arg;
  return typeof value.amount == 'string' && value.amount.length <= 60 && /^-?\d+(?:\.\d+)?$/.test(value.amount) && typeof value.currency == 'string' && /^[A-Z]{3}$/.test(value.currency);
}

export function fn_ih2(arg) {
  if (!fn_ah(arg)) return '--';
  // As in the account menu.
  return arg.currency === 'USD' ? fn_bo2(arg.amount) : `${arg.currency} ${arg.amount}`;
}

export function fn_uc(arg, arg2 = 'en') {
  return arg && Number.isFinite(Date.parse(arg)) ? new Intl.DateTimeFormat(arg2, {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(arg)) : '--';
}

export function fn_ype(arg, arg2 = Date.now()) {
  return !!arg?.review && Date.parse(arg.review.reviewedAt) <= arg2 && Date.parse(arg.review.expiresAt) > arg2;
}

export function fn__pe(arg, arg2 = Date.now()) {
  if (!arg || arg.available === false || !fn_ype(arg, arg2)) return ['default'];
  const thinking2 = arg.capabilities.thinking,
    list = ['default'];
  return (thinking2.kind === 'fixed' || thinking2.kind === 'adaptive') && (thinking2.canDisable === true && list.push('off'), list.push(thinking2.kind === 'fixed' ? 'budget' : 'adaptive')), list;
}

export function fn_eEe(arg, arg2, arg3 = Date.now()) {
  if (!fn__pe(arg, arg3).includes(arg2.mode)) return 'optionUnavailable';
  if (arg2.mode === 'budget') {
    const thinking2 = arg?.capabilities.thinking;
    if (thinking2?.kind !== 'fixed' || !Number.isSafeInteger(arg2.budgetTokens) || arg2.budgetTokens < thinking2.minBudget || arg2.budgetTokens > thinking2.maxBudget) return 'budgetInvalid';
  }
  return null;
}

export function fn_lC2(arg) {
  let count = 0;
  return {
    cancel() {
      count++;
    },
    async load(arg2) {
      const value = ++count,
        value2 = {
          ...arg2
        };
      try {
        const snapshot = await arg(value2);
        return value !== count ? {
          state: 'obsolete'
        } : fn_jm(snapshot, value2) ? {
          state: 'ready',
          snapshot
        } : {
          state: 'error'
        };
      } catch {
        return {
          state: value === count ? 'error' : 'obsolete'
        };
      }
    }
  };
}
