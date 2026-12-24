import { computed, onBeforeUnmount, ref, watch } from "vue";
import { apiHeaders, uploadAPI } from "@/shared/lib/api.js";
import { isAbortError } from "@/shared/lib/assistantStream.js";
import { useSettingsDialog } from "@/shared/lib/settingsDialogState.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { useDesktopStatus } from "@/shared/lib/desktopStatus.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { useModelSettings } from "@/shared/lib/providerIcons.js";
import { estimatePrice, fn_h, fn_p } from "@/quick/capabilities/lib/mediaParams.js";
import { quickAPI } from "@/quick/api/lib/quickApi.js";
import { fn_io } from "@/pages/quick-session/lib/quickRuns.js";
import { fn_co, useQuickRuns } from "@/pages/quick-session/lib/submitRun.js";
import { const_Gt2, const_it, fn_Hi, fn_Ji2, fn_Ui } from "@/pages/quick-session/lib/ecomModel.js";

function fn_Yi(arg) {
  return arg.items.map(({
    slot_key,
    slot_label,
    prompt,
    reference_images,
    ratio,
    anchor
  }) => ({
    slot_key,
    slot_label,
    prompt,
    reference_images,
    ratio,
    anchor
  }));
}

function fn_Ms(arg, arg2) {
  return arg.product.productName.trim() === '' ? 'name' : arg.product.language === 'custom' && fn_co(arg.product) === '' ? 'language' : arg2.items.length === 0 ? 'slots' : null;
}

function fn_Qi2(arg, arg2, arg3) {
  if (arg.length === 0) return null;
  let count = 0;
  for (const item of arg) {
    const value = item.reference_images.length + (item.anchor === 'dependent' ? 1 : 0),
      value2 = estimatePrice(arg2, {
        resolution: arg3.resolution,
        quality: arg3.quality,
        count: 1
      }, value);
    if (value2 === null) return null;
    count += Math.round(value2 * 100000000);
  }
  return count / 100000000;
}

export function fn_ho(arg = Date.now(), arg2 = Math.random) {
  return `ecom-${arg.toString(36)}-${Math.floor(arg2() * 36 ** 6).toString(36).padStart(6, '0')}`;
}

const const_Xi = 600;

export function fn_quickSessions(arg) {
  const {
      sessionId,
      t
    } = arg,
    {
      effectiveOption,
      hasModels
    } = useModelSettings(),
    {
      loggedIn,
      showLoginRequired
    } = useDesktopStatus(),
    {
      openSettings
    } = useSettingsDialog(),
    quickRuns = useQuickRuns(),
    draft = ref(fn_Hi(arg.initialDraft)),
    imageOption = computed(() => effectiveOption('image')),
    caps = computed(() => fn_h(imageOption.value?.image_capabilities)),
    referenceLimit = computed(() => fn_Ui(imageOption.value?.image_capabilities)),
    tier = computed(() => {
      const value4 = fn_p(caps.value, {
        resolution: draft.value.resolution,
        quality: draft.value.quality
      });
      return {
        resolution: value4.resolution,
        quality: value4.quality
      };
    }),
    plan = computed(() => fn_Ji2(draft.value, {
      referenceLimit: referenceLimit.value,
      aspectRatios: caps.value.aspect_ratios
    })),
    cost = computed(() => {
      const value4 = imageOption.value;
      return value4?.platform ? fn_Qi2(plan.value.items, value4.price, tier.value) : null;
    }),
    planBySlot = computed(() => {
      const map = new Map();
      for (const item of plan.value.items) {
        const value4 = map.get(item.slotKey);
        if (value4) {
          value4.push(item);
        } else {
          map.set(item.slotKey, [item]);
        }
      }
      return map;
    }),
    runs = computed(() => fn_io(arg.messages.value)),
    activeRuns = computed(() => runs.value.filter(run => run.active)),
    progress = computed(() => ({
      settled: activeRuns.value.reduce((total, item) => total + item.settled, 0),
      total: activeRuns.value.reduce((total, item) => total + item.total, 0)
    })),
    isSubmitting2 = computed(() => quickRuns.isSubmitting(sessionId)),
    isCancelling = computed(() => quickRuns.isCancelling(sessionId)),
    canStop = computed(() => activeRuns.value.some(activeRun => activeRun.cancellable));
  let value = null,
    value2 = false,
    value3 = null;
  async function saveNow() {
    if (value && (clearTimeout(value), value = null), value3 && (await value3), !value2) return;
    value2 = false;
    const value4 = JSON.parse(JSON.stringify(draft.value));
    value3 = quickAPI.saveDraft(sessionId, value4).then(() => {}).catch(() => {
      value2 = true;
    }).finally(() => {
      value3 = null;
    });
    await value3;
  }
  watch(draft, () => {
    value2 = true;
    if (value) {
      clearTimeout(value);
    }
    value = setTimeout(() => {
      saveNow();
    }, const_Xi);
  }, {
    deep: true
  });
  function fn() {
    if (value2) {
      if (value) {
        clearTimeout(value);
        value = null;
      }
      value2 = false;
      try {
        fetch(`/api/v1/quick/sessions/${sessionId}/draft`, {
          method: 'PUT',
          headers: apiHeaders(true),
          body: JSON.stringify({
            draft: draft.value
          }),
          keepalive: true
        }).catch(() => {});
      } catch {}
    }
  }
  if (typeof window < 'u') {
    window.addEventListener('beforeunload', fn);
  }
  onBeforeUnmount(() => {
    if (typeof window < 'u') {
      window.removeEventListener('beforeunload', fn);
    }
    abortController?.abort();
    saveNow();
  });
  function patchProduct(arg2) {
    draft.value = {
      ...draft.value,
      product: {
        ...draft.value.product,
        ...arg2
      }
    };
  }
  function patchSlot(arg2, arg3) {
    const slots = draft.value.product.slots.map(slotValue => {
      if (slotValue.key !== arg2) return slotValue;
      const value4 = {
        ...slotValue,
        ...arg3
      };
      return value4.count = slotValue.key === 'main' ? 1 : Math.min(Math.max(Math.floor(value4.count) || 1, 1), const_Gt2), value4;
    });
    patchProduct({
      slots
    });
  }
  function setPromptOverride(arg2, arg3) {
    const promptOverrides = {
      ...(draft.value.product.promptOverrides ?? {})
    };
    if (arg3.trim() === '' || arg3 === arg2.defaultPrompt) {
      delete promptOverrides[arg2.slot_key];
    } else {
      promptOverrides[arg2.slot_key] = arg3;
    }
    patchProduct({
      promptOverrides
    });
  }
  function restorePrompt(arg2) {
    const promptOverrides = {
      ...(draft.value.product.promptOverrides ?? {})
    };
    delete promptOverrides[arg2];
    patchProduct({
      promptOverrides
    });
  }
  function setTier(arg2, arg3) {
    draft.value = {
      ...draft.value,
      [arg2]: arg3
    };
  }
  const uploading = ref(0);
  let count = 0;
  async function addFiles(arg2) {
    const value4 = Array.from(arg2 ?? []).filter(item => item.type.startsWith('image/'));
    if (value4.length === 0) return;
    const value5 = const_it - draft.value.assets.length - uploading.value;
    if (value5 <= 0 || value4.length > value5) {
      toast2.info(t('ecom.assets.full', {
        n: const_it
      }));
    }
    for (const item of value4.slice(0, Math.max(value5, 0))) {
      uploading.value++;
      try {
        const value6 = await uploadAPI.image(item);
        if (draft.value.assets.length >= const_it) continue;
        const value7 = {
          id: `a${Date.now().toString(36)}${(count++).toString(36)}`,
          url: value6.url,
          name: item.name.replace(/\.[^.]+$/, '').slice(0, 24),
          role: 'product'
        };
        draft.value = {
          ...draft.value,
          assets: [...draft.value.assets, value7]
        };
      } catch (error) {
        showError(error, {
          fallback: 'ecom.assets.uploadFailed'
        });
      } finally {
        uploading.value--;
      }
    }
  }
  function updateAsset(arg2, arg3) {
    draft.value = {
      ...draft.value,
      assets: draft.value.assets.map(asset => asset.id === arg2 ? {
        ...asset,
        ...arg3
      } : asset)
    };
  }
  function removeAsset(arg2) {
    draft.value = {
      ...draft.value,
      assets: draft.value.assets.filter(asset => asset.id !== arg2)
    };
  }
  const polishingKey = ref(null);
  let abortController = null;
  async function polishPrompt(arg2) {
    if (polishingKey.value) return;
    const slot_key = arg2.slot_key,
      prompt = arg2.prompt,
      promptOverrides = {
        ...(draft.value.product.promptOverrides ?? {})
      };
    polishingKey.value = slot_key;
    abortController = new AbortController();
    let value4 = '';
    const fn2 = arg3 => {
      patchProduct({
        promptOverrides: {
          ...(draft.value.product.promptOverrides ?? {}),
          [slot_key]: arg3
        }
      });
    };
    try {
      const value5 = ((await quickAPI.streamPolish('image', prompt, {
        onTextDelta: arg3 => {
          value4 += arg3;
          fn2(value4);
        },
        onTextReset: () => {
          value4 = '';
        }
      }, abortController.signal))?.polished || value4).trim();
      if (value5) {
        fn2(value5);
      } else {
        patchProduct({
          promptOverrides
        });
      }
    } catch (error) {
      patchProduct({
        promptOverrides
      });
      if (!isAbortError(error)) {
        showError(error, {
          fallback: 'ecom.slots.polishFailed'
        });
      }
    } finally {
      polishingKey.value = null;
      abortController = null;
    }
  }
  function stopPolish() {
    abortController?.abort();
  }
  const blocker = ref(null);
  watch(() => fn_Ms(draft.value, plan.value), arg2 => {
    if (blocker.value && blocker.value !== arg2) {
      blocker.value = null;
    }
  });
  async function generate() {
    if (isSubmitting2.value || uploading.value > 0 || polishingKey.value) return false;
    const value4 = fn_Ms(draft.value, plan.value);
    if (value4) return blocker.value = value4, false;
    const value5 = imageOption.value;
    return value5 ? (await saveNow(), (await quickRuns.submitRun(sessionId, {
      workflow: 'ecom',
      runId: fn_ho(),
      configId: value5.config_id,
      model: value5.model,
      resolution: tier.value.resolution,
      quality: tier.value.quality,
      anchorNote: plan.value.anchorNote,
      title: draft.value.product.productName.trim(),
      jobs: fn_Yi(plan.value)
    })) !== null) : (!loggedIn.value && !hasModels('image') ? showLoginRequired() : openSettings('models'), false);
  }
  async function stop() {
    await quickRuns.cancelRuns(sessionId, activeRuns.value.filter(activeRun => activeRun.cancellable).map(item => item.runId));
  }
  return {
    draft,
    imageOption,
    caps,
    referenceLimit,
    tier,
    plan,
    planBySlot,
    cost,
    runs,
    activeRuns,
    progress,
    isSubmitting: isSubmitting2,
    isCancelling,
    canStop,
    uploading,
    polishingKey,
    blocker,
    patchProduct,
    patchSlot,
    setPromptOverride,
    restorePrompt,
    setTier,
    addFiles,
    updateAsset,
    removeAsset,
    polishPrompt,
    stopPolish,
    generate,
    stop,
    saveNow
  };
}

export const const_Jt = Symbol('ecom-store');
