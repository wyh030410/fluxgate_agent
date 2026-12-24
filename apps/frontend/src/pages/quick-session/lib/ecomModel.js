import { const_Cs, const_uo, fn_Di, fn_Fi, fn_Li, fn_Pi, fn_co } from "@/pages/quick-session/lib/submitRun.js";

function fn_fo(arg, arg2, arg3 = 0, arg4 = []) {
  const value = arg.promptInfo.trim() || '突出商品真实材质、结构和核心价值；保持商品颜色、形状、Logo、包装文字和结构真实，不添加不存在的配件',
    value2 = fn_co(arg) || '中文',
    value3 = arg.productName.trim() || '该商品',
    refRole = arg2.refRole,
    value4 = refRole === undefined || refRole === 'none' ? [] : arg4.filter(item => item.role === refRole),
    value5 = value4.length === 0 ? '' : value4[0].role === 'layout' ? `\u672C\u56FE\u4EE5\u4E0A\u4F20\u7684\u7248\u5F0F\u53C2\u8003\u56FE\u4E3A\u53C2\u8003\uFF08\u5171 ${value4.length} \u5F20\uFF1A${value4.map((item, index) => `\u7B2C ${index + 1} \u5F20\u7248\u5F0F${item.name !== '' ? `\u300C${item.name}\u300D` : ''}`).join('，')}\uFF09\uFF1A\u53EA\u501F\u7528\u5B83\u7684\u753B\u9762\u5206\u533A\u3001\u7559\u767D\u6BD4\u4F8B\u3001\u6587\u5B57\u5757\u4F4D\u7F6E\u4E0E\u89C6\u89C9\u8282\u594F\uFF0C\u4E25\u7981\u590D\u5236\u7248\u5F0F\u56FE\u4E2D\u7684\u5546\u54C1\u3001\u9053\u5177\u6216\u573A\u666F\uFF0C\u4E5F\u4E0D\u5F97\u628A\u5B83\u5F53\u4F5C\u5546\u54C1\u53C2\u8003\uFF1B\u5546\u54C1\u5916\u89C2\u4E00\u5F8B\u4EE5\u4E0A\u6587\u4E0E\u5546\u54C1\u53C2\u8003\u56FE\u4E3A\u51C6\u3002` : `\u672C\u56FE\u4EE5\u4E0A\u4F20\u7684${const_Cs[value4[0].role]}\u56FE\u7247\u4E3A\u53C2\u8003\uFF08\u5171 ${value4.length} \u5F20\uFF1A${value4.map((item, index) => `\u7B2C ${index + 1} \u5F20\u4E3A${const_Cs[item.role]}${item.name !== '' ? `\u300C${item.name}\u300D` : ''}`).join('，')}\uFF09\uFF0C\u5546\u54C1\u4E0E\u98CE\u683C\u5FC5\u987B\u4E0E\u53C2\u8003\u56FE\u4FDD\u6301\u4E00\u81F4\uFF1B`,
    value6 = arg2.key === 'main' ? '' : '这不是商品主图的简单复刻：只复用参考图中的商品外观和身份，必须重新设计背景、机位、构图、道具和光效，不得输出与主图相同的白底正面居中画面。',
    value7 = fn_Fi(arg, arg2);
  return `\u751F\u6210\u4E00\u5F20\u7535\u5546${arg2.label}\u3002\u89C6\u89C9\u76EE\u6807\uFF1A${fn_Li(arg2, arg3)}\u3002${value6}\u5546\u54C1\u8EAB\u4EFD\u4E0E\u4E00\u81F4\u6027\u7EA6\u675F\uFF1A${value3}\u7684\u5916\u5F62\u3001\u6BD4\u4F8B\u3001\u989C\u8272\u3001\u6750\u8D28\u3001\u955C\u5934\u6A21\u7EC4\u3001Logo \u4E0E\u6838\u5FC3\u7ED3\u6784\u5FC5\u987B\u4E0E${value5 === '' ? '文字描述' : '参考图'}\u4FDD\u6301\u4E00\u81F4\uFF0C\u53EA\u5141\u8BB8\u6539\u53D8\u573A\u666F\u3001\u89C6\u89D2\u3001\u6784\u56FE\u548C\u5149\u6548\uFF0C\u4E0D\u5F97\u91CD\u65B0\u53D1\u660E\u6216\u66FF\u6362\u5546\u54C1\u3002\u5546\u54C1\u54C1\u7C7B\uFF1A${arg.category}\uFF1B\u5E73\u53F0\uFF1A${arg.platform}\uFF1B\u8BED\u8A00\uFF1A${value2}\u3002${value7}${value5}\u5546\u54C1\u4FE1\u606F\u4E0E\u8981\u6C42\uFF1A${value}\u3002\u6574\u4F53\u8981\u6C42\uFF1A\u5546\u54C1\u4E3B\u4F53\u6E05\u6670\u3001\u6BD4\u4F8B\u771F\u5B9E\u3001\u5149\u7EBF\u81EA\u7136\u3001\u7EC6\u8282\u771F\u5B9E\u3001\u9002\u5408\u7535\u5546\u53D1\u5E03\u3002`;
}

function fn_Ni(arg, arg2, arg3, arg4 = []) {
  const value = arg.promptOverrides?.[`${arg2.key}-${arg3 + 1}`];
  return value !== undefined && value.trim() !== '' ? value : fn_fo(arg, arg2, arg3, arg4);
}

export function fn_Ui(arg) {
  const value = arg !== null && typeof arg == 'object' ? arg : {};
  if (value.max_refs_declared === false) return 1;
  const max_refs = value.max_refs;
  return typeof max_refs == 'number' && Number.isInteger(max_refs) && max_refs >= 0 ? max_refs : 1;
}

function fn_Bi(arg) {
  return '商品套图一致性约束：附件是本套商品的主图，图中商品（外形、颜色、材质、Logo、包装文字）必须与附件完全一致，不得重新发明商品。' + arg;
}

export const max = 12;

const const_zi = 24;

function fn_ji(arg) {
  return arg.slice(0, max).map((item, index) => ({
    id: item.id !== '' ? item.id : `prompt-${index + 1}`,
    title: item.title.slice(0, const_zi),
    prompt: item.prompt
  }));
}

function fn_Ki(arg) {
  const list = [];
  for (const item of fn_ji(arg)) {
    const prompt = item.prompt.trim();
    if (prompt === '') continue;
    const value = item.title.trim();
    if (list.push({
      title: value === '' ? item.id : value,
      prompt
    }), list.length >= max) break;
  }
  return list;
}

export const const_po = ['product', 'detail', 'layout', 'none'];

export const const_it = 6;

export const const_Gt2 = 4;

const const_mo = 1;

function fn_Vi() {
  return {
    v: const_mo,
    product: {
      ...fn_Pi(),
      promptOverrides: {}
    },
    assets: [],
    resolution: null,
    quality: null
  };
}

const fn_ot = arg => arg !== null && typeof arg == 'object' && !Array.isArray(arg);

const fn_Re = (arg, arg2 = '') => typeof arg == 'string' ? arg : arg2;

function fn_Wi(arg, arg2) {
  return arg === 'none' || arg === 'product' || arg === 'detail' || arg === 'layout' || arg === 'packaging' || arg === 'style' ? arg : arg2;
}

export function fn_Hi(arg) {
  const value = fn_Vi();
  if (!fn_ot(arg)) return value;
  const value2 = fn_ot(arg.product) ? arg.product : {},
    value3 = Array.isArray(value2.slots) ? value2.slots.filter(fn_ot) : [],
    slots = const_uo.map(item => {
      const value4 = value3.find(item2 => item2.key === item.key);
      if (!value4) return {
        ...item
      };
      const value5 = Number.isInteger(value4.count) ? Math.min(Math.max(value4.count, 1), const_Gt2) : item.count;
      return {
        ...item,
        enabled: typeof value4.enabled == 'boolean' ? value4.enabled : item.enabled,
        count: item.key === 'main' ? 1 : value5,
        refRole: fn_Wi(value4.refRole, item.refRole ?? 'product')
      };
    }),
    promptOverrides = {};
  if (fn_ot(value2.promptOverrides)) for (const [item, item2] of Object.entries(value2.promptOverrides)) {
    if (typeof item2 == 'string' && item2.trim() !== '') {
      promptOverrides[item] = item2;
    }
  }
  const product = {
      ...value.product,
      projectId: fn_Re(value2.projectId),
      projectName: fn_Re(value2.projectName),
      category: fn_Re(value2.category, value.product.category) || value.product.category,
      platform: fn_Re(value2.platform, value.product.platform) || value.product.platform,
      language: fn_Re(value2.language, value.product.language) || value.product.language,
      customLanguage: fn_Re(value2.customLanguage),
      size: fn_Re(value2.size, value.product.size) || value.product.size,
      whiteBackground: value2.whiteBackground === true,
      productName: fn_Re(value2.productName),
      promptInfo: fn_Re(value2.promptInfo),
      promptOverrides,
      slots
    },
    assets = [];
  if (Array.isArray(arg.assets)) {
    for (const asset of arg.assets) if (!(!fn_ot(asset) || typeof asset.url != 'string' || !/^\/?static\//.test(asset.url)) && (assets.push({
      id: fn_Re(asset.id) || `asset-${assets.length + 1}`,
      url: asset.url,
      name: fn_Re(asset.name),
      role: const_po.includes(fn_Re(asset.role)) ? asset.role : 'product'
    }), assets.length >= const_it)) break;
  }
  return {
    v: const_mo,
    product,
    assets,
    resolution: typeof arg.resolution == 'string' && arg.resolution ? arg.resolution : null,
    quality: typeof arg.quality == 'string' && arg.quality ? arg.quality : null
  };
}

function fn_Gi(arg) {
  return arg.filter(item => item.role !== 'none').map(item => ({
    id: item.id,
    url: item.url,
    name: item.name,
    role: item.role
  }));
}

export function fn_vo(arg, arg2) {
  return !arg2 || arg2.length === 0 || arg2.includes(arg) ? arg : arg2[0];
}

export function fn_Ji2(arg, arg2) {
  const product = arg.product,
    value = Math.max(0, Math.floor(arg2.referenceLimit)),
    value2 = fn_Gi(arg.assets),
    size = fn_vo(product.size, arg2.aspectRatios),
    value3 = {
      ...product,
      size
    },
    value4 = product.slots.filter(slotValue => slotValue.enabled && slotValue.count > 0),
    value5 = value4.some(item => item.key === 'main'),
    value6 = value4.some(item => item.key !== 'main'),
    value7 = value5 && value6 && value >= 1,
    list = [];
  let refOverflow = false;
  for (const item of value4) {
    const refRole = item.refRole ?? 'product',
      value8 = refRole === 'none' ? [] : value2.filter(item2 => item2.role === refRole);
    for (let index = 0; index < item.count; index++) {
      const anchor = value7 ? item.key === 'main' && index === 0 ? 'source' : 'dependent' : null,
        value9 = anchor === 'dependent' ? Math.max(value - 1, 0) : value,
        value10 = value8.slice(0, value9);
      if (value8.length > value9) {
        refOverflow = true;
      }
      const slot_key = `${item.key}-${index + 1}`,
        defaultPrompt = fn_fo(value3, item, index, value10),
        prompt = fn_Ni(value3, item, index, value10),
        value11 = fn_Di(value3, item),
        ratio = !arg2.aspectRatios || arg2.aspectRatios.length === 0 || arg2.aspectRatios.includes(value11) ? value11 : size;
      list.push({
        slot_key,
        slot_label: item.label,
        prompt,
        reference_images: value10.map(item2 => item2.url),
        ratio,
        anchor,
        slotKey: item.key,
        index,
        defaultPrompt,
        overridden: prompt !== defaultPrompt
      });
    }
  }
  const set2 = new Set(fn_Ki(list.map(item => ({
      id: item.slot_key,
      title: item.slot_key,
      prompt: item.prompt
    }))).map(item => item.title)),
    items = list.filter(item => set2.has(item.slot_key)).slice(0, max),
    anchorChain = value7 && items.some(item => item.anchor === 'source') && items.some(item => item.anchor === 'dependent');
  if (value7 && !anchorChain) for (const item of items) {
    item.anchor = null;
  }
  return {
    items,
    truncated: list.length - items.length,
    anchorChain,
    anchorNote: anchorChain ? fn_Bi('') : '',
    refOverflow
  };
}
