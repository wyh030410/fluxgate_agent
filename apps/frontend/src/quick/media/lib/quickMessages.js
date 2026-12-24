

function fn_xe(arg) {
  return arg.role === 'assistant' && (arg.kind === 'image' || arg.kind === 'video');
}

export function promptOfMessage(arg, arg2) {
  const prompt = arg2.params?.prompt;
  if (typeof prompt == 'string' && prompt.trim()) return prompt;
  const index = arg.findIndex(item => item.id === arg2.id);
  for (let value = index - 1; value >= 0; value--) if (arg[value].role === 'user') return arg[value].content ?? '';
  return '';
}

function fn_fe(arg) {
  const polished_prompt = arg.params?.polished_prompt;
  return typeof polished_prompt == 'string' ? polished_prompt : '';
}

export function fn_On(arg) {
  const list = [];
  for (const msg of arg) {
    if (!fn_xe(msg)) {
      list.push({
        type: 'message',
        key: `m${msg.id}`,
        msg
      });
      continue;
    }
    const prompt = promptOfMessage(arg, msg),
      value = list[list.length - 1];
    if (value && value.type === 'media' && value.kind === msg.kind && value.prompt === prompt && value.items.length < 4 && value.items[0].created_at === msg.created_at) {
      value.items.push(msg);
      if (!value.polishedPrompt) {
        value.polishedPrompt = fn_fe(msg);
      }
      continue;
    }
    list.push({
      type: 'media',
      key: `g${msg.id}`,
      kind: msg.kind,
      items: [msg],
      prompt,
      polishedPrompt: fn_fe(msg)
    });
  }
  return list;
}

export function parseAspectRatio(arg) {
  const value = /^(\d+(?:\.\d+)?)\s*[:/x]\s*(\d+(?:\.\d+)?)$/.exec(String(arg || '').trim());
  if (!value) return 16 / 9;
  const value2 = Number(value[1]),
    value3 = Number(value[2]);
  return !(value2 > 0) || !(value3 > 0) ? 16 / 9 : Math.min(Math.max(value2 / value3, 1 / 2.4), 2.4);
}

export function fn_Tn(arg, arg2 = {}) {
  const list = [];
  for (const msg of arg) {
    !fn_xe(msg) || msg.status !== 'done' || !msg.media_url || arg2.favoritesOnly && !msg.favorite || list.push({
      id: msg.id,
      kind: msg.kind,
      url: msg.media_url,
      posterUrl: msg.poster_url ?? null,
      favorite: msg.favorite === true,
      prompt: promptOfMessage(arg, msg),
      msg
    });
  }
  return list.reverse();
}

export function mediaUrl(arg) {
  const value = String(arg || '');
  return value ? /^(?:https?:|data:|blob:)/i.test(value) ? value : `/${value.replace(/^\/+/, '')}` : '';
}

export function fn_Nn(arg) {
  const params = arg.params || {},
    referenceImages = Array.isArray(params.reference_images) ? params.reference_images.filter(reference_image => typeof reference_image == 'string' && reference_image.length > 0) : [];
  return {
    count: 1,
    ...(arg.kind === 'image' && arg.model ? {
      model: arg.model
    } : {}),
    ...(arg.kind === 'image' && arg.config_id ? {
      configId: arg.config_id
    } : {}),
    ...(arg.kind === 'image' && typeof params.polished_prompt == 'string' && params.polished_prompt ? {
      polishedPrompt: params.polished_prompt
    } : {}),
    ...(typeof params.ratio == 'string' && params.ratio ? {
      ratio: params.ratio
    } : {}),
    ...(Number.isInteger(params.duration) && params.duration > 0 ? {
      duration: params.duration
    } : {}),
    ...(typeof params.resolution == 'string' && params.resolution ? {
      resolution: params.resolution
    } : {}),
    ...(typeof params.quality == 'string' && params.quality ? {
      quality: params.quality
    } : {}),
    ...(params.generate_audio === true ? {
      generateAudio: true
    } : {}),
    ...(referenceImages.length > 0 ? {
      referenceImages
    } : {}),
    ...(typeof params.stage_reference_url == 'string' && referenceImages.includes(params.stage_reference_url) ? {
      stageReferenceUrl: params.stage_reference_url
    } : {})
  };
}
