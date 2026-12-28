import { i18n } from "@/shared/lib/i18n.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { isMac } from "@/ui/groups/lib/composerFocus.js";
import { const_JW2, const_ZW, const_ez, const_nz, const_tz, fn_SS3, fn_yn } from "@/shared/lib/desktopStatus.js";

const const_oz = /(^|\D)429(\D|$)|rate[\s_-]?limit|too many requests|quota|额度不足|insufficient/i;

const const_sz = /timeout|timed out|polling exceeded|超时/i;

const const_RS = /[{}\[\]<>]|https?:\/\/|\b(error|errno|exception|code|stack|undefined|null)\b|[a-z]+_[a-z]+/i;

const const_az = /[一-鿿]/;

function fn_OS(arg) {
  if (arg == null) return '';
  if (typeof arg == 'string') return arg;
  if (arg instanceof Error) return arg.message || String(arg);
  const value = arg;
  return String(value.message ?? value.error_msg ?? value.errorMsg ?? arg);
}

function fn_iz() {
  return typeof document < 'u' && document.documentElement?.getAttribute('data-wb-mode') === 'code';
}

function fn_rz(arg, arg2) {
  const value = {
    ts: new Date().toISOString(),
    message: fn_OS(arg)
  };
  if (arg && typeof arg == 'object') {
    const value2 = arg;
    if (value2.code !== undefined) {
      value.code = value2.code;
    }
    if (value2.status !== undefined) {
      value.status = value2.status;
    }
    if (value2.reason !== undefined) {
      value.reason = value2.reason;
    }
    if (value2.hint !== undefined) {
      value.hint = value2.hint;
    }
  }
  return arg2 && Object.assign(value, arg2), JSON.stringify(value, null, 2);
}

export function fn_errorsLocalAuth(arg, arg2) {
  const reason2 = arg?.reason;
  if (typeof reason2 == 'string' && reason2 && i18n.global.te(`errors.reason.${reason2}`)) return fn_yn(`errors.reason.${reason2}`);
  if (arg?.status === 401 && !reason2) return fn_yn('errors.localAuth');
  const status = fn_OS(arg).trim();
  return status ? const_ZW.test(status) ? fn_yn('errors.network') : arg instanceof SyntaxError || const_ez.test(status) ? fn_yn('errors.server') : const_JW2.test(status) ? fn_yn('errors.moderation') : const_nz.test(status) ? fn_yn('errors.auth') : const_oz.test(status) ? fn_yn('errors.rateLimit') : const_tz.test(status) ? fn_yn('errors.unavailable') : const_sz.test(status) ? fn_yn('errors.timeout') : status.length <= 40 && const_az.test(status) && !const_RS.test(status) ? status : /^\d{3}$/.test(status) ? fn_yn('errors.requestFailed', {
    status
  }) : arg2?.fallback ? fn_yn(arg2.fallback) : fn_yn('errors.unknown') : arg2?.fallback ? fn_yn(arg2.fallback) : fn_yn('errors.unknown');
}

function fn_workbenchSplitDiagnosticsCopied(arg) {
  const value = typeof navigator < 'u' ? navigator : null;
  if (value?.clipboard?.writeText) {
    value.clipboard.writeText(arg).then(() => {
      const value2 = i18n.global.te('workbenchSplit.diagnosticsCopied') ? fn_yn('workbenchSplit.diagnosticsCopied') : 'Diagnostics copied';
      toast2.success(value2, {
        id: 'wb-diagnostics-copied',
        duration: 2000
      });
    }).catch(() => {});
  }
}

export const const_workbenchSplitCopyDiagnostics = {
  loading(arg, arg2) {
    return toast2.loading(arg, {
      id: arg2?.id,
      description: arg2?.description,
      duration: arg2?.duration ?? 1 / 0
    });
  },
  success(arg, arg2) {
    return toast2.success(arg, {
      id: arg2?.id,
      description: arg2?.description,
      duration: arg2?.duration ?? 3000
    });
  },
  info(arg, arg2) {
    return toast2.info(arg, {
      id: arg2?.id,
      description: arg2?.description,
      duration: arg2?.duration ?? 3500
    });
  },
  warning(arg, arg2) {
    return toast2.warning(arg, {
      id: arg2?.id,
      description: arg2?.description,
      duration: arg2?.duration ?? 5000
    });
  },
  error(arg, arg2) {
    if (fn_SS3(arg)) return;
    const value = typeof arg == 'string' && arg.trim() && !const_RS.test(arg) ? arg : fn_errorsLocalAuth(arg, arg2),
      value2 = typeof arg2?.diagnostics == 'string' ? arg2.diagnostics : fn_rz(arg, arg2?.diagnostics),
      label = i18n.global.te('workbenchSplit.copyDiagnostics') ? fn_yn('workbenchSplit.copyDiagnostics') : 'Copy diagnostics';
    return toast2.error(value, {
      id: arg2?.id,
      description: arg2?.description,
      duration: arg2?.duration ?? 1 / 0,
      action: {
        label,
        onClick: () => fn_workbenchSplitDiagnosticsCopied(value2)
      }
    });
  },
  async promise(arg, arg2) {
    const id = const_workbenchSplitCopyDiagnostics.loading(arg2.loading, {
      id: arg2.id
    });
    try {
      const value = await arg,
        value2 = typeof arg2.success == 'function' ? arg2.success(value) : arg2.success;
      return const_workbenchSplitCopyDiagnostics.success(value2, {
        id
      }), value;
    } catch (error2) {
      const value = typeof arg2.error == 'function' ? arg2.error(error2) : arg2.error;
      throw const_workbenchSplitCopyDiagnostics.error(value ?? error2, {
        id,
        fallback: arg2.fallback,
        diagnostics: arg2.diagnostics
      }), error2;
    }
  },
  dismiss(arg) {
    toast2.dismiss(arg);
  }
};

export function showError(arg, arg2) {
  if (!fn_SS3(arg)) {
    if (fn_iz()) {
      const_workbenchSplitCopyDiagnostics.error(arg, arg2);
      return;
    }
    toast2.error(fn_errorsLocalAuth(arg, arg2), {
      id: arg2?.id,
      duration: arg2?.duration ?? 5000
    });
  }
}

export const appUpdateText = 'app-update';

const const_cz = 1440 * 60 * 1000;

export function fn_Yf(arg) {
  return arg === 'available' || arg === 'downloading' || arg === 'downloaded';
}

export function fn_settingsAboutFound(arg) {
  const {
      toast,
      t
    } = arg,
    now = arg.now ?? Date.now;
  let count = 0,
    value = false,
    status,
    value2 = null,
    value3 = false;
  const set25 = new Set();
  let value4 = null;
  const fn = () => {
    toast.dismiss(appUpdateText);
  };
  function fn2(arg2, arg3, duration, action) {
    toast[arg2](arg3, {
      id: appUpdateText,
      duration,
      action
    });
  }
  function fn3(arg2) {
    value = true;
    if (arg2.status === 'available' && !arg.desktop()) {
      fn2('success', t('settings.about.found', {
        v: arg2.latestVersion || ''
      }), undefined);
    } else {
      if (arg2.status === 'available') {
        fn2('info', t('app.updateAvailable', {
          version: arg2.latestVersion || ''
        }), 10000, {
          label: t('settings.about.download'),
          onClick: () => {
            arg.download();
          }
        });
      } else {
        if (arg2.status === 'downloading') {
          fn2('loading', t('settings.about.downloading', {
            p: Math.round(arg2.downloadProgress ?? 0)
          }), 1 / 0);
        } else {
          if (arg2.status === 'downloaded') {
            fn2('success', t('settings.about.ready'), 1 / 0, {
              label: t('settings.about.restartInstall'),
              onClick: () => {
                arg.apply();
              }
            });
          }
        }
      }
    }
  }
  function fn4(arg2) {
    fn2('error', arg2, 6000, arg.desktop() ? {
      label: t('settings.about.retry'),
      onClick: arg.retry
    } : undefined);
  }
  const fn5 = () => {
    arg.renderCard?.(value2 ? {
      ...value2
    } : null);
  };
  function fn6(arg2) {
    const value5 = arg.loadSnooze?.() ?? null;
    return !!value5 && value5.version === arg2 && value5.until > now();
  }
  function fn7(arg2) {
    !arg.renderCard || value2 || (value2 = {
      version: arg2.latestVersion || '',
      notes: typeof arg2.notes == 'string' ? arg2.notes : '',
      status: 'available',
      progress: 0,
      error: ''
    }, value3 = false, value4 = null, count++, fn(), fn5());
  }
  function fn8() {
    if (value2) {
      value2 = null;
      value3 = false;
      count--;
      fn5();
    }
  }
  function fn9(arg2) {
    if (!(!arg.renderCard || !arg.desktop())) {
      if (typeof arg2.checkId == 'number') {
        if (set25.has(arg2.checkId)) return;
        set25.add(arg2.checkId);
      }
      if (!(value2 || count > 0) && !fn6(arg2.latestVersion || '')) {
        if (arg.blocked?.()) {
          value4 = arg2;
          arg.waitUntilFree?.();
          return;
        }
        fn7(arg2);
      }
    }
  }
  function fn10() {
    if (value2) {
      value2.status = 'installing';
      fn5();
      Promise.resolve(arg.apply()).catch(() => {}).finally(() => {
        if (value2 && value2.status === 'installing') {
          value2.status = 'downloaded';
          fn5();
        }
      });
    }
  }
  function fn11(arg2, arg3) {
    if (value2) {
      if (arg2.status === 'available') {
        value2.status = 'available';
        if (arg2.latestVersion) {
          value2.version = arg2.latestVersion;
        }
        if (typeof arg2.notes == 'string') {
          value2.notes = arg2.notes;
        }
      } else if (arg2.status === 'downloading') {
        value2.status = 'downloading';
        value2.progress = Math.round(arg2.downloadProgress ?? value2.progress);
      } else if (arg2.status === 'downloaded') {
        if (value3 && value2.status !== 'installing') {
          value3 = false;
          fn10();
          return;
        }
        if (value2.status !== 'installing') {
          value2.status = 'downloaded';
        }
      } else if (arg2.status === 'error') {
        if (arg3 === 'downloading' || arg3 === 'downloaded' || value3) {
          value3 = false;
          value2.status = 'error';
          value2.error = arg2.error || t('settings.about.downloadFailed');
        }
      } else if (arg2.status === 'up-to-date') {
        fn8();
        return;
      }
      fn5();
    }
  }
  return {
    isInline: () => count > 0,
    pushed(arg2, arg3 = {}) {
      if (!arg2 || arg2.disabled) return;
      const value5 = status;
      if (status = arg2.status, value2) {
        fn11(arg2, value5);
        return;
      }
      if (arg2.status === 'available' && arg2.checkSource === 'auto' && !arg3.snapshot && arg.renderCard) {
        fn9(arg2);
        return;
      }
      if (count > 0) {
        fn();
        return;
      }
      if (fn_Yf(arg2.status)) {
        fn3(arg2);
      } else {
        if (arg2.status === 'error' && (value5 === 'downloading' || value5 === 'downloaded')) {
          fn4(arg2.error || t('settings.about.checkFailed'));
        }
      }
    },
    progress(downloadProgress) {
      if (value2) {
        value2.progress = Math.round(downloadProgress);
        if (value2.status === 'available') {
          value2.status = 'downloading';
        }
        fn5();
        return;
      }
      count > 0 || !value || fn3({
        status: 'downloading',
        downloadProgress
      });
    },
    manualResult(arg2) {
      if (arg2) {
        value4 = null;
        if (!(count > 0)) {
          if (fn_Yf(arg2.status)) {
            fn3(arg2);
          } else {
            if (arg2.disabled || arg2.status === 'disabled' || arg2.status === 'unavailable') {
              // The website has no package for the Mac yet.
              const site = arg2.disabled && typeof window < 'u' && !isMac() && window.studioDesktop?.openUpdateDownloadPage;
              fn2('info', arg2.message || t('settings.about.checkFailedToast'), site ? 30000 : undefined, site ? {
                label: t('settings.about.openSite'),
                onClick: () => {
                  if (window.__fluxgateOpenOfficialSite) {
                    window.__fluxgateOpenOfficialSite(() => window.studioDesktop.openUpdateDownloadPage());
                  } else {
                    window.studioDesktop.openUpdateDownloadPage();
                  }
                }
              } : undefined);
            } else {
              if (arg2.status === 'up-to-date') {
                fn2('success', t('settings.about.upToDate'), undefined);
              } else {
                if (arg2.status === 'error') {
                  fn4(arg2.error || t('settings.about.checkFailedToast'));
                }
              }
            }
          }
        }
      }
    },
    holdInline() {
      count++;
      value4 = null;
      fn();
      let value5 = true;
      return () => {
        if (value5) {
          value5 = false;
          count--;
        }
      };
    },
    flushPending() {
      if (!value4) return true;
      if (value2 || count > 0 || status !== 'available') return value4 = null, true;
      if (arg.blocked?.()) return false;
      const value5 = value4;
      return value4 = null, fn6(value5.latestVersion || '') || fn7(value5), true;
    },
    install() {
      if (value2) {
        if (value2.status === 'downloaded' || status === 'downloaded') {
          fn10();
          return;
        }
        value2.status === 'downloading' || value2.status === 'installing' || (value3 = true, value2.status = 'downloading', value2.error = '', value2.progress = 0, fn5(), Promise.resolve(arg.download()).catch(() => {}));
      }
    },
    later() {
      if (value2) {
        arg.saveSnooze?.({
          version: value2.version,
          until: now() + const_cz
        });
        fn8();
      }
    }
  };
}
