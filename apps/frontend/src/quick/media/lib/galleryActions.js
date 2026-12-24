import { studioDesktop } from "@/shared/lib/theme.js";
import { toast2 } from "@/vendor/reka-ui.js";
import { showError } from "@/shared/lib/diagnostics.js";
import { quickAPI } from "@/quick/api/lib/quickApi.js";
import { mediaUrl } from "@/quick/media/lib/quickMessages.js";

const const_xt = {
  gpt: 'GPT',
  muse: 'Muse'
};

const const_Me = 16;

const const_St2 = /[\\/:*?"<>|\u0000-\u001f\s]/g;

function fn_me(arg) {
  return String(arg || '').trim().split('/').pop() || '';
}

function fn_Ee(arg, arg2) {
  return Array.from(arg).slice(0, arg2).join('');
}

function fn_Ct(arg) {
  return fn_Ee(String(arg || '').replace(const_St2, '').replace(/^\.+|\.+$/g, ''), const_Me);
}

function fn_Se(arg, arg2) {
  const value = fn_me(String(arg || '')).toLowerCase().split(/[-_\s]+/).filter(Boolean),
    value2 = value.length > 0 ? const_xt[value[0]] : undefined;
  if (value2) {
    let upperCase = value2;
    for (const item of value.slice(1)) {
      if (item === 'image') continue;
      if (item === 'video') {
        upperCase += 'V';
        continue;
      }
      if (/^v?\d+(?:\.\d+)*$/.test(item)) {
        upperCase += item.replace(/^v/, '');
        continue;
      }
      const value3 = /[a-z0-9]/.exec(item);
      if (value3) {
        upperCase += value3[0].toUpperCase();
      }
    }
    return fn_Ee(upperCase, const_Me);
  }
  return fn_Ct(String(arg2 || '').trim() || fn_me(String(arg || ''))) || 'AI';
}

const fn_O = (arg, arg2 = 2) => String(arg).padStart(arg2, '0');

function fn_Z(arg, arg2) {
  const value = arg instanceof Date ? arg : new Date(arg ?? Number.NaN);
  return Number.isNaN(value.getTime()) ? arg2 : value;
}

function fn_Le(arg, arg2) {
  const value = /\.([a-z0-9]{2,5})(?:[?#].*)?$/i.exec(String(arg || ''));
  return value ? value[1].toLowerCase() : arg2 === 'video' ? 'mp4' : 'png';
}

function galleryFileName(arg, arg2, arg3 = new Date()) {
  const value = fn_Z(arg.createdAt, arg3);
  return `${fn_O(value.getMonth() + 1)}${fn_O(value.getDate())}-${fn_O(Math.max(1, Math.floor(arg2)), 3)}-${fn_Se(arg.model, arg.displayName)}`;
}

function galleryBatchName(arg, arg2 = new Date()) {
  const value = fn_Z(arg.createdAt, arg2);
  return `${fn_O(value.getMonth() + 1)}${fn_O(value.getDate())}-${fn_O(value.getHours())}${fn_O(value.getMinutes())}${fn_O(value.getSeconds())}-${fn_Se(arg.model, arg.displayName)}`;
}

export function fn_Ae(arg, arg2 = new Date()) {
  return `${galleryBatchName(arg, arg2)}.${fn_Le(arg.url, arg.kind)}`;
}

function fn_St(arg, arg2, arg3) {
  const value = arg2 ? `.${arg2.replace(/^\./, '')}` : '';
  let value2 = `${arg}${value}`;
  for (let count = 2; arg3.has(value2.toLowerCase()) && count < 100000; count++) {
    value2 = `${arg}-${count}${value}`;
  }
  return arg3.add(value2.toLowerCase()), value2;
}

function fn_Lt(arg, arg2 = new Set(), arg3 = new Date()) {
  return [...arg].sort((value, value2) => fn_Z(value.createdAt, arg3).getTime() - fn_Z(value2.createdAt, arg3).getTime() || value.id - value2.id).map((item, index) => ({
    item,
    name: fn_St(galleryFileName(item, index + 1, arg3), fn_Le(item.url, item.kind), arg2)
  }));
}

export const const_Rn = Symbol('media-actions');

function triggerDownload(href, download) {
  const element = document.createElement('a');
  element.href = href;
  element.download = download;
  element.rel = 'noopener';
  document.body.appendChild(element);
  element.click();
  element.remove();
}

export function fn_Fn(arg) {
  if (arg.media_url) {
    triggerDownload(mediaUrl(arg.media_url), fn_Ae({
      createdAt: arg.created_at,
      model: arg.model,
      url: arg.media_url,
      kind: arg.kind
    }));
  }
}

export async function fn_quickGalleryDownloadStarted(arg, arg2, arg3) {
  const value = arg2.filter(item => item.status === 'done' && !!item.media_url);
  if (value.length === 0) return false;
  const value2 = studioDesktop();
  if (!value2?.pickExportDirectory) {
    const value3 = fn_Lt(value.map(msg => ({
      id: msg.id,
      createdAt: msg.created_at,
      model: msg.model,
      url: msg.media_url,
      kind: msg.kind,
      msg
    })));
    for (const {
      item,
      name
    } of value3) {
      triggerDownload(mediaUrl(item.msg.media_url), name);
    }
    return toast2.success(arg3('quick.gallery.downloadStarted', {
      n: value.length
    })), true;
  }
  try {
    const value3 = await value2.pickExportDirectory();
    if (!value3?.ok || !value3.path) return value3?.error && toast2.error(value3.error), false;
    const value4 = await quickAPI.exportMedia(arg, value.map(item => item.id), value3.path),
      file = value4.exported[0]?.file;
    return value4.exported.length > 0 && toast2.success(arg3('quick.gallery.exported', {
      n: value4.exported.length
    }), file && value2.showItemInFolder ? {
      action: {
        label: arg3('quick.gallery.reveal'),
        onClick: () => showInFolder(file)
      }
    } : undefined), value4.failed.length > 0 && toast2.error(arg3('quick.gallery.exportFailed', {
      n: value4.failed.length
    })), value4.failed.length === 0;
  } catch (error) {
    return showError(error, {
      fallback: 'quick.gallery.exportError'
    }), false;
  }
}

function showInFolder(arg) {
  try {
    studioDesktop()?.showItemInFolder?.(arg);
  } catch {}
}
