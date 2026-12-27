import { apiHeaders } from "@/shared/lib/api.js";
import { max2, max3 } from "@/shared/lib/collabConfig.js";

const set2 = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

const const_Fh = /\.(png|jpe?g|webp|gif)$/i;

export function isImageFile(arg) {
  const value = typeof arg.mimeType == 'string' ? arg.mimeType.split(';')[0].trim().toLowerCase() : '';
  return value ? set2.has(value) : typeof arg.name == 'string' && const_Fh.test(arg.name.trim());
}

function fn_workbenchAttachments(arg) {
  return `/api/v1/workbench/attachments/${encodeURIComponent(arg)}`;
}

export function fn_Js(arg) {
  if (!(!arg || !arg.startsWith('blob:')) && typeof URL < 'u' && typeof URL.revokeObjectURL == 'function') try {
    URL.revokeObjectURL(arg);
  } catch {}
}

export async function fn_jr(arg, signal) {
  if (typeof fetch != 'function' || typeof URL > 'u' || typeof URL.createObjectURL != 'function') return null;
  try {
    const value = await fetch(fn_workbenchAttachments(arg), {
      method: 'GET',
      credentials: 'same-origin',
      headers: apiHeaders(false),
      signal
    });
    if (!value.ok) return null;
    const lowerCase = (value.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!set2.has(lowerCase)) return null;
    const value2 = await value.blob();
    return !value2 || value2.size === 0 ? null : URL.createObjectURL(value2);
  } catch {
    return null;
  }
}

export const errorCode = 'ATTACHMENT_LIMIT';

let const_ai = 0;

export function fn_Dl() {
  return const_ai += 1, `att-${Date.now().toString(36)}-${const_ai}`;
}

/** A message cannot go out until its files have arrived. */
export function isUploading(files) {
  return files.some(file => file.status === 'uploading' || file.status === 'staged');
}

export function fn_Vr(arg) {
  return arg.filter(item => item.status !== 'error').length;
}

export function fn_Ml(arg, arg2, arg3 = fn_Dl) {
  let value = fn_Vr(arg);
  return arg2.map(file => {
    const value2 = {
      localId: arg3(),
      name: file.name || 'attachment',
      size: file.size,
      attachmentId: null
    };
    return file.size > max2 ? {
      chip: {
        ...value2,
        status: 'error',
        errorCode: 'ATTACHMENT_TOO_LARGE'
      },
      file: null
    } : value >= max3 ? {
      chip: {
        ...value2,
        status: 'error',
        errorCode
      },
      file: null
    } : (value += 1, {
      chip: {
        ...value2,
        status: 'uploading',
        errorCode: null
      },
      file
    });
  });
}
