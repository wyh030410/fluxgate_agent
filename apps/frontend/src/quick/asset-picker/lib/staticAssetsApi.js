

export const const_Fs = ['people', 'clothing', 'pose'];

export function fn_xe(arg) {
  return typeof arg == 'string' && const_Fs.includes(arg);
}

export function fn_oo(arg) {
  if (!arg || typeof arg != 'object') return false;
  const value = arg;
  return value.source === 'library' ? typeof value.library == 'string' && /^[a-z0-9_-]{1,40}$/i.test(value.library) && Number.isInteger(value.item_id) && typeof value.sha256 == 'string' && /^[a-f0-9]{64}$/.test(value.sha256) : value.source === 'mine' ? typeof value.id == 'string' && value.id.length > 0 && value.id.length <= 80 : false;
}

export function fn_G(arg) {
  return arg.source === 'library' ? `library:${arg.library}:${arg.item_id}:${arg.sha256}` : `mine:${arg.id}`;
}

export function fn_staticAssetLibrary(arg) {
  if (typeof arg != 'string' || !arg || arg.includes('..')) return '';
  if (/^\/static(-asset|-thumb)?\//.test(arg)) return arg;
  const value = /^\/api\/v1\/assets\/file\/([A-Za-z0-9_%-]{1,80})\/([a-f0-9]{64})$/.exec(arg);
  if (value) return `/static-asset/library/${value[1]}/${value[2]}`;
  const value2 = /^\/api\/v1\/my-assets\/([0-9a-f-]{36})\/(file|thumb)$/.exec(arg);
  return value2 ? `/static-asset/mine/${value2[1]}/${value2[2]}` : '';
}

function fn_staticMyAssets(arg) {
  return `/static/my-assets/${arg.kind}/${arg.id}.${String(arg.fileExt).replace(/^\./, '')}`;
}

export function fn_ue(arg) {
  if (!fn_xe(arg.kind)) return null;
  const value = arg.kind === 'pose' ? (arg.views ?? [])[0] : undefined,
    value2 = typeof value == 'string' && /^\/?static\//.test(value) ? value : undefined,
    file = value2 ? `/${value2.replace(/^\/+/, '')}` : '';
  return {
    ref: {
      source: 'mine',
      id: arg.id
    },
    kind: arg.kind,
    title: arg.title,
    thumb: fn_staticAssetLibrary(arg.thumbUrl),
    file: fn_staticMyAssets(arg),
    ...(file ? {
      depth: {
        file
      }
    } : {})
  };
}

export function fn_io(arg) {
  return arg?.ok && arg.url ? null : arg?.withdrawn ? 'withdrawn' : 'unavailable';
}
