

const const_Xr2 = ['挤胸・强调事业线系', '性感・大胆系', '性感系', '标准系', '可爱系', '单人'];

const const_Zr = ['强调事业线', '事业线', '挤胸', '性感'];

const const_eu = ['正面', '斜侧', '侧面', '俯视', '仰视', '背面', '平视'];

const const_tu = /[・･·•]/g;

export function fn_go(arg) {
  let value = String(arg ?? '').replace(/\s+/g, ' ').trim();
  value = value.replace(/[（(]([^（）()]*)[）)]/g, (arg2, arg3) => {
    const value2 = arg3.trim();
    return value2 ? const_eu.includes(value2) ? `\uFF0C${value2}\u89C6\u89D2` : `\uFF0C${value2}` : '';
  });
  for (const item of const_Xr2) {
    value = value.split(item).join('・');
  }
  for (const item of const_Zr) {
    value = value.split(item).join('');
  }
  return value = value.replace(const_tu, '，'), value = value.replace(/\s*[，,]\s*/g, '，').replace(/，{2,}/g, '，').replace(/^，+|，+$/g, ''), value.trim();
}

export const const_bt = 10 * 1024 * 1024;

export const const_su = 16 * 1024 * 1024;

const set = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

function fn_Lt(arg, arg2) {
  const value = [arg2 ? fn_go(arg.title) : arg.title.trim(), arg.viewId ? `\u89C6\u89D2${arg.viewId}` : '', arg.angle ? `${arg.angle}\u89C6\u89D2` : ''].filter(Boolean).join('，');
  return value ? `\uFF08${value}\uFF09` : '';
}

export function fn_bo(arg) {
  return [...(arg.portrait ? [{
    reference: arg.portrait,
    label: '人物',
    line: arg2 => `\u56FE${arg2}\uFF1A\u4EBA\u7269\u53C2\u8003\uFF0C\u53EA\u53C2\u7167\u9762\u5BB9\u3001\u53D1\u578B\u548C\u8EAB\u4EFD\u7279\u5F81${fn_Lt(arg.portrait, true)}\u3002`
  }] : []), ...arg.costumes.map((reference, index) => ({
    reference,
    label: `\u670D\u88C5${index + 1}`,
    line: arg2 => `\u56FE${arg2}\uFF1A\u670D\u88C5\u53C2\u8003\uFF0C\u4E25\u683C\u8FD8\u539F\u8FD9\u4EF6\u670D\u88C5\u7684\u6B3E\u5F0F\u3001\u989C\u8272\u3001\u56FE\u6848\u548C\u6750\u8D28${fn_Lt(reference, false)}\u3002`
  })), ...(arg.pose ? [{
    reference: arg.pose,
    label: '姿势',
    line: arg2 => `\u56FE${arg2}\uFF1A\u59FF\u52BF\u53C2\u8003\uFF0C\u4E25\u683C\u6309\u7167\u53C2\u8003\u56FE\u7684\u8EAB\u4F53\u52A8\u4F5C\u3001\u59FF\u6001\u548C\u955C\u5934\u89D2\u5EA6\u751F\u6210${fn_Lt(arg.pose, true)}\uFF1B\u4E0D\u8981\u6CBF\u7528\u56FE\u4E2D\u4EBA\u7269\u7684\u5916\u8C8C\u3001\u670D\u88C5\u548C\u80CC\u666F\u3002`
  }] : [])];
}

export function fn_Es(arg, arg2 = false) {
  const value = fn_bo(arg),
    value2 = '生成一张完整的商品试穿照片。严格保留参考服装的版型、颜色、图案、商标和材质，不臆造不存在的文字、标志或细节；人物外观参考人物图。',
    value3 = arg2 ? '唯一输入图片是带编号的参考拼图；每格只用于标注的角色，不要把编号文字或拼图边框画进最终成片。' : '以下编号依次对应输入的独立参考图；只借用各图所标注的用途。',
    value4 = value.map(({
      line
    }, index) => line(index + 1)),
    value5 = arg.pose?.useDepth ? '姿势图使用深度视图，仅作视觉参考，不保证精确的深度或骨骼控制。' : '';
  return [value2, value3, ...value4, value5, arg.scene.trim() ? `\u573A\u666F\uFF1A${arg.scene.trim()}\u3002` : '', arg.extraPrompt.trim() ? `\u8865\u5145\u8981\u6C42\uFF1A${arg.extraPrompt.trim()}\u3002` : ''].filter(Boolean).join(`
`);
}

export async function fn_nu(arg) {
  const imageUrl = arg.imageUrl;
  let href;
  if (imageUrl.startsWith('data:')) {
    const value4 = /^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/=]+)$/i.exec(imageUrl);
    if (!value4 || Math.floor(value4[2].length * 3 / 4) > const_bt + 2) throw new Error(`\u201C${arg.title}\u201D\u4E0D\u662F\u6709\u6548\u7684\u672C\u5730\u56FE\u7247\u6216\u8D85\u8FC7 10 MiB`);
    href = imageUrl;
  } else if (imageUrl.startsWith('/')) {
    if (globalThis.location?.origin) {
      href = `${globalThis.location.origin}${imageUrl}`;
    } else {
      href = imageUrl;
    }
  } else {
    let uRL;
    try {
      uRL = new URL(imageUrl);
    } catch {
      throw new Error(`\u201C${arg.title}\u201D\u7684\u672C\u5730\u56FE\u7247\u8DEF\u5F84\u65E0\u6548\uFF0C\u8BF7\u91CD\u65B0\u9009\u53D6\u7D20\u6750`);
    }
    if (!/^https?:$/.test(uRL.protocol) || uRL.username || uRL.password) throw new Error(`\u201C${arg.title}\u201D\u4E0D\u662F\u672C\u673A\u7F13\u5B58\u56FE\u7247\uFF0C\u8BF7\u91CD\u65B0\u9009\u53D6\u7D20\u6750`);
    const hostname = globalThis.location?.hostname;
    if (!['localhost', '127.0.0.1', '[::1]', '::1', '0.0.0.0'].includes(uRL.hostname) && !(hostname && uRL.hostname === hostname)) throw new Error(`\u201C${arg.title}\u201D\u4E0D\u662F\u672C\u673A\u7F13\u5B58\u56FE\u7247\uFF0C\u8BF7\u91CD\u65B0\u9009\u53D6\u7D20\u6750`);
    href = uRL.href;
  }
  let value;
  try {
    value = await fetch(href, {
      redirect: 'manual'
    });
  } catch {
    throw new Error(`\u65E0\u6CD5\u8BFB\u53D6\u201C${arg.title}\u201D\uFF0C\u8BF7\u68C0\u67E5\u672C\u5730\u56FE\u5E93\u7F13\u5B58`);
  }
  if (!value.ok) throw new Error(`\u65E0\u6CD5\u8BFB\u53D6\u201C${arg.title}\u201D\uFF08HTTP ${value.status}\uFF09\uFF0C\u8BF7\u91CD\u65B0\u9009\u53D6\u7D20\u6750`);
  const type = (value.headers.get('content-type') || '').split(';')[0].toLowerCase().trim();
  if (!set.has(type)) throw await value.body?.cancel(), new Error(`\u201C${arg.title}\u201D\u4E0D\u662F\u652F\u6301\u7684\u56FE\u7247\u683C\u5F0F`);
  const value2 = Number(value.headers.get('content-length'));
  if (Number.isFinite(value2) && value2 > const_bt) throw await value.body?.cancel(), new Error(`\u201C${arg.title}\u201D\u8D85\u8FC7\u5355\u5F20 10 MiB \u9650\u5236`);
  const value3 = value.body?.getReader();
  if (!value3) throw new Error(`\u201C${arg.title}\u201D\u7684\u56FE\u7247\u6570\u636E\u4E0D\u53EF\u8BFB\u53D6`);
  const list = [];
  let byteLength = 0;
  try {
    for (;;) {
      const value4 = await value3.read();
      if (value4.done) break;
      if (byteLength += value4.value.byteLength, byteLength > const_bt) throw await value3.cancel(), new Error(`\u201C${arg.title}\u201D\u8D85\u8FC7\u5355\u5F20 10 MiB \u9650\u5236`);
      list.push(value4.value);
    }
  } finally {
    value3.releaseLock();
  }
  if (byteLength === 0) throw new Error(`\u201C${arg.title}\u201D\u7684\u56FE\u7247\u5185\u5BB9\u4E3A\u7A7A`);
  return new Blob(list, {
    type
  });
}

export function fn_au(arg) {
  return new Promise((resolve, reject) => {
    const fileReader = new FileReader();
    fileReader.onload = () => typeof fileReader.result == 'string' ? resolve(fileReader.result) : reject(new Error('无法读取参考图'));
    fileReader.onerror = fileReader.onabort = () => reject(new Error('无法读取参考图'));
    fileReader.readAsDataURL(arg);
  });
}

export function fn_iu(arg) {
  return new Promise((resolve, reject) => {
    const objectURL = URL.createObjectURL(arg),
      image = new Image();
    image.onload = () => {
      if (!image.naturalWidth || !image.naturalHeight) {
        URL.revokeObjectURL(objectURL);
        reject(new Error('参考图没有有效尺寸'));
        return;
      }
      resolve({
        image,
        release: () => URL.revokeObjectURL(objectURL)
      });
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectURL);
      reject(new Error('参考图无法解码，请更换图片'));
    };
    image.src = objectURL;
  });
}
