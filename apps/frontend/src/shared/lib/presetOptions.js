import { ApiError, apiHeaders, request } from "@/shared/lib/api.js";

const const_ky2 = {
  pose: [{
    id: 'shot',
    options: [{
      id: 'full',
      match: {
        categoryPrefixes: ['全身']
      }
    }, {
      id: 'upper',
      match: {
        categoryPrefixes: ['上半身', '半身']
      }
    }, {
      id: 'other',
      match: {},
      fallback: true
    }]
  }, {
    id: 'style',
    options: [{
      id: 'standard',
      match: {
        categoryIncludes: ['标准系']
      }
    }, {
      id: 'sexy',
      match: {
        categoryIncludes: ['性感系'],
        tags: ['性感・大胆系']
      }
    }, {
      id: 'cute',
      match: {
        tags: ['可爱系']
      }
    }, {
      id: 'cleavage',
      match: {
        tags: ['挤胸・强调事业线系']
      }
    }, {
      id: 'other',
      match: {},
      fallback: true
    }]
  }, {
    id: 'action',
    options: [{
      id: 'stand',
      match: {
        tags: ['站姿']
      }
    }, {
      id: 'sit',
      match: {
        tags: ['坐姿', '侧坐・女孩坐']
      }
    }, {
      id: 'kneel',
      match: {
        tags: ['跪立', '跪立・四肢着地']
      }
    }, {
      id: 'lie',
      match: {
        tags: ['趴卧']
      }
    }, {
      id: 'squat',
      match: {
        tags: ['蹲姿']
      }
    }, {
      id: 'other',
      match: {
        tags: ['前倾', '扭身', '后仰・挺背', '特殊']
      },
      fallback: true
    }]
  }, {
    id: 'angle',
    options: [{
      id: 'front',
      match: {
        tags: ['正面']
      }
    }, {
      id: 'diagonal',
      match: {
        tags: ['斜侧']
      }
    }, {
      id: 'side',
      match: {
        tags: ['侧面']
      }
    }, {
      id: 'high',
      match: {
        tags: ['俯视']
      }
    }, {
      id: 'low',
      match: {
        tags: ['仰视']
      }
    }, {
      id: 'other',
      match: {},
      fallback: true
    }]
  }],
  people: [{
    id: 'type',
    options: [{
      id: 'face',
      match: {
        categories: ['正脸参考'],
        categoryPrefixes: ['正脸']
      }
    }, {
      id: 'styling',
      match: {
        categories: ['造型氛围'],
        categoryPrefixes: ['造型']
      }
    }, {
      id: 'other',
      match: {},
      fallback: true
    }]
  }, {
    id: 'length',
    options: [{
      id: 'short',
      match: {
        tags: ['短发']
      }
    }, {
      id: 'medium',
      match: {
        tags: ['中发']
      }
    }, {
      id: 'mediumLong',
      match: {
        tags: ['中长发']
      }
    }, {
      id: 'long',
      match: {
        tags: ['长发']
      }
    }, {
      id: 'other',
      match: {},
      fallback: true
    }]
  }, {
    id: 'hairstyle',
    options: [{
      id: 'curly',
      match: {
        titleKeywords: ['卷', '波浪']
      }
    }, {
      id: 'straight',
      match: {
        titleKeywords: ['直发', '顺直']
      }
    }, {
      id: 'bob',
      match: {
        titleKeywords: ['波波']
      }
    }, {
      id: 'bangs',
      match: {
        titleKeywords: ['刘海'],
        titleExcludes: ['无刘海']
      }
    }, {
      id: 'other',
      match: {},
      fallback: true
    }]
  }]
};

export function fn_Txe2(arg) {
  return Object.prototype.hasOwnProperty.call(const_ky2, arg) ? const_ky2[arg] : [];
}

export function fn_xxe(arg, arg2) {
  const value = {};
  if (!arg2 || typeof arg2 != 'object' || Array.isArray(arg2)) return value;
  const value2 = arg2;
  for (const item of arg) {
    const value3 = value2[item.id];
    if (!Array.isArray(value3)) continue;
    const set25 = new Set(item.options.map(option => option.id)),
      list = [];
    for (const item2 of value3) {
      if (typeof item2 == 'string' && set25.has(item2) && !list.includes(item2)) {
        list.push(item2);
      }
    }
    if (list.length > 0) {
      value[item.id] = list;
    }
  }
  return value;
}

export function fn_iZ2(arg) {
  return Object.values(arg).some(item => item.length > 0);
}

function fn_QS2(arg) {
  const uRLSearchParams = new URLSearchParams();
  for (const [item, item2] of Object.entries(arg)) {
    if (item2 != null && item2 !== '') {
      uRLSearchParams.set(item, String(item2));
    }
  }
  const string = uRLSearchParams.toString();
  return string ? `?${string}` : '';
}

export const const_assetsLibraries = {
  libraries: () => request('GET', '/assets/libraries'),
  items: (arg, arg2 = {}) => {
    const {
      facets,
      ...value
    } = arg2;
    return request('GET', `/assets/${encodeURIComponent(arg)}/items${fn_QS2({
      ...value,
      facets: facets && fn_iZ2(facets) ? JSON.stringify(facets) : undefined
    })}`);
  },
  sync: () => request('POST', '/assets/sync'),
  resolve: arg => request('POST', '/assets/resolve', {
    refs: arg.map(item => ({
      library: item.library,
      item_id: item.item_id,
      sha256: item.sha256
    }))
  }),
  cache: () => request('GET', '/assets/cache'),
  clearCache: () => request('DELETE', '/assets/cache')
};

export const const_myAssets = {
  list: (arg = {}) => request('GET', `/my-assets${fn_QS2(arg)}`),
  async upload(arg, arg2, arg3) {
    const formData = new FormData();
    formData.append('file', arg2);
    formData.append('kind', arg);
    formData.append('title', arg3);
    const value = await fetch('/api/v1/my-assets', {
        method: 'POST',
        headers: apiHeaders(false),
        body: formData
      }),
      value2 = await value.json().catch(() => ({}));
    if (!value.ok) throw new ApiError(value2?.message || `${value.status}`, value.status, value2 && typeof value2 == 'object' ? value2 : {});
    return value2.data;
  },
  fromUrl: (kind, arg, title) => request('POST', '/my-assets/from-url', {
    kind,
    url: arg.replace(/^\/+/, ''),
    title
  }),
  rename: (arg, title) => request('PATCH', `/my-assets/${encodeURIComponent(arg)}`, {
    title
  }),
  remove: arg => request('DELETE', `/my-assets/${encodeURIComponent(arg)}`),
  async packs() {
    try {
      const value = await request('GET', '/my-assets/packs');
      return Array.isArray(value) ? value : value.packs ?? [];
    } catch (error2) {
      if (error2 instanceof ApiError && (error2.status === 404 || error2.status === 405 || error2.status === 501)) return null;
      throw error2;
    }
  },
  async importPack(kind, dir, name) {
    const value = await fetch('/api/v1/my-assets/import-pack', {
        method: 'POST',
        headers: apiHeaders(true),
        body: JSON.stringify({
          kind,
          dir,
          ...(name ? {
            name
          } : {})
        })
      }),
      value2 = await value.json().catch(() => ({})),
      job_id = value2?.job_id ?? value2?.data?.job_id;
    if (!value.ok || typeof job_id != 'string') throw new ApiError(value2?.message || `${value.status}`, value.status, value2 && typeof value2 == 'object' ? value2 : {});
    return {
      job_id
    };
  },
  importStatus: arg => request('GET', `/my-assets/import-pack/${encodeURIComponent(arg)}`),
  removePack: arg => request('DELETE', `/my-assets/packs/${encodeURIComponent(arg)}`)
};
