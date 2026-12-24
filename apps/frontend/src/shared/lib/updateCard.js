import { shallowRef } from "vue";
import { studioDesktop } from "@/shared/lib/theme.js";
import { i18n } from "@/shared/lib/i18n.js";
import { setInterval2 } from "@/shared/lib/assistantStream.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { appUpdateText, fn_settingsAboutFound, showError } from "@/shared/lib/diagnostics.js";

const fluxgateAgentUpdateCardSnoozeKey = 'fluxgate-agent:update-card-snooze';

const const_uz = ['[data-testid="startup-splash-overlay"]', '.wb-tour-root', '[role="dialog"]:not([data-update-card])', '[role="alertdialog"]', '[aria-modal="true"]:not([data-update-card])'].join(', ');

export function fn_DS(arg = typeof document > 'u' ? undefined : document) {
  return arg ? !!arg.querySelector(const_uz) : true;
}

let const_rc = null;

export function fn_settingsAboutCheckFailedToast() {
  if (const_rc) return const_rc;
  const t = (arg, arg2) => i18n.global.t(arg, arg2 ?? {}),
    card = shallowRef(null);
  let value = null;
  const value2 = fn_settingsAboutFound({
    toast: toast2,
    t,
    desktop: () => !!studioDesktop(),
    download: () => studioDesktop()?.downloadUpdate?.(),
    apply: () => studioDesktop()?.applyUpdate?.(),
    retry: () => {
      const value3 = studioDesktop();
      if (value3?.checkUpdate) {
        value3.checkUpdate().then(result => value2.manualResult(result), failed);
      }
    },
    renderCard: value3 => {
      card.value = value3;
    },
    blocked: () => fn_DS(),
    waitUntilFree: () => {
      value || typeof window > 'u' || (value = setInterval2(() => {
        if (value2.flushPending() && value) {
          clearInterval(value);
          value = null;
        }
      }, 800));
    },
    loadSnooze: () => {
      try {
        const value3 = JSON.parse(localStorage.getItem(fluxgateAgentUpdateCardSnoozeKey) || 'null');
        return value3 && typeof value3.version == 'string' && typeof value3.until == 'number' ? value3 : null;
      } catch {
        return null;
      }
    },
    saveSnooze: arg => {
      try {
        localStorage.setItem(fluxgateAgentUpdateCardSnoozeKey, JSON.stringify(arg));
      } catch {}
    }
  });
  function failed(arg) {
    if (!value2.isInline()) {
      showError(arg, {
        fallback: 'settings.about.checkFailedToast',
        id: appUpdateText
      });
    }
  }
  return const_rc = {
    ...value2,
    failed,
    card
  }, const_rc;
}
