import { fn_x } from "@/quick/capabilities/lib/mediaParams.js";
import { const_Bt, fluxgateAgentStage3dDraftKey } from "@/quick/asset-picker/lib/stage3dDraft.js";

export const source = 'stage3d';

export function fn_ti(arg, url, arg2) {
  const index = arg.findIndex(item => item.source === source),
    value = {
      url,
      source
    };
  return index >= 0 ? {
    ok: true,
    list: arg.map((item, index2) => index2 === index ? value : item).filter((item, index2) => index2 === index || item.source !== source),
    replaced: true
  } : arg.length >= arg2 ? {
    ok: false,
    reason: 'full'
  } : {
    ok: true,
    list: [...arg, value],
    replaced: false
  };
}

export function fn_ei(arg, arg2, arg3, arg4) {
  const value = arg2 ? arg.indexOf(arg2) : -1;
  return value >= 0 ? {
    ok: true,
    list: arg.map((item, index) => index === value ? arg3 : item),
    replaced: true
  } : arg.length >= arg4 ? {
    ok: false,
    reason: 'full'
  } : {
    ok: true,
    list: [...arg, arg3],
    replaced: false
  };
}

export function fn_si(arg, arg2) {
  return arg2 && arg.includes(arg2) ? arg2 : null;
}

export function fn_ai(arg, arg2) {
  const value = /^data:([^;,]+);base64,(.*)$/s.exec(arg);
  if (!value) throw new Error('not a base64 data URL');
  const value2 = atob(value[2]),
    uint8Array = new Uint8Array(value2.length);
  for (let count = 0; count < value2.length; count += 1) {
    uint8Array[count] = value2.charCodeAt(count);
  }
  return new File([uint8Array], arg2, {
    type: value[1]
  });
}

export function fn_ni(arg, arg2, arg3) {
  if (!arg || arg2 == null) return false;
  const value = arg.filter(item => item.config_id === arg2),
    value2 = (arg3 ? value.find(item => item.model === arg3) : undefined) ?? value[0];
  return value2 ? fn_x(value2.video_capabilities).reference_images : false;
}

export function fn_oi(arg) {
  if (!arg) return null;
  try {
    const __fgStage3dRead = window.__fluxgateAccountKey?.(fluxgateAgentStage3dDraftKey);
    if (!__fgStage3dRead) return null;
    window.__fluxgateClaimKey?.(fluxgateAgentStage3dDraftKey);
    window.__fgStage3dRead = __fgStage3dRead;
    const item = arg.getItem(__fgStage3dRead);
    if (!item || item.length > const_Bt) return null;
    const value = JSON.parse(item);
    return value && typeof value == 'object' && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

export function fn_ii(arg, arg2) {
  if (!arg) return false;
  try {
    const value = JSON.stringify(arg2),
      value2 = window.__fluxgateAccountKey?.(fluxgateAgentStage3dDraftKey);
    return value.length > const_Bt || !value2 || window.__fgStage3dRead !== value2 ? false : (arg.setItem(value2, value), true);
  } catch {
    return false;
  }
}

export function fn_ri(arg, arg2 = {}) {
  const delayMs = arg2.delayMs ?? 800;
  let value = null,
    value2 = null,
    value3 = Promise.resolve();
  const flush = () => {
    if (value !== null) {
      clearTimeout(value);
      value = null;
    }
    const value4 = value2;
    return value2 = null, value4 === null || (value3 = value3.then(async () => {
      try {
        await arg(value4.key, value4.value);
      } catch (error) {
        arg2.onError?.(error);
      }
    })), value3;
  };
  return {
    push(arg3, value4) {
      if (value2 !== null && value2.key !== arg3) {
        flush();
      }
      value2 = {
        key: arg3,
        value: value4
      };
      if (value !== null) {
        clearTimeout(value);
      }
      value = setTimeout(() => {
        flush();
      }, delayMs);
    },
    flush,
    pending: () => value2 !== null
  };
}
