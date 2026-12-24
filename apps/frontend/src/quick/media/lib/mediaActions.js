

export const const_En = {
  ids: [],
  anchor: null
};

function fn_Ge(arg, anchor) {
  return arg.ids.includes(anchor) ? {
    ids: arg.ids.filter(id => id !== anchor),
    anchor
  } : {
    ids: [...arg.ids, anchor],
    anchor
  };
}

function fn_Ve(arg, anchor, arg2) {
  const value = arg.anchor === null ? -1 : arg2.indexOf(arg.anchor),
    value2 = arg2.indexOf(anchor);
  if (value < 0 || value2 < 0) return arg.ids.includes(anchor) ? {
    ids: arg.ids,
    anchor
  } : {
    ids: [...arg.ids, anchor],
    anchor
  };
  const value3 = value <= value2 ? 1 : -1,
    ids = [...arg.ids];
  for (let value4 = value; value4 !== value2 + value3; value4 += value3) {
    if (!ids.includes(arg2[value4])) {
      ids.push(arg2[value4]);
    }
  }
  return {
    ids,
    anchor: arg.anchor
  };
}

export function fn_Sn(arg, arg2, arg3, arg4) {
  return arg3.shift ? fn_Ve(arg, arg2, arg4) : fn_Ge(arg, arg2);
}

export function fn_Ln(arg, arg2) {
  if (arg2.length === 0) return arg;
  const set = new Set(arg.ids);
  if (arg2.every(item => set.has(item))) {
    const set2 = new Set(arg2);
    return {
      ids: arg.ids.filter(id => !set2.has(id)),
      anchor: arg.anchor !== null && set2.has(arg.anchor) ? null : arg.anchor
    };
  }
  return {
    ids: [...arg.ids, ...arg2.filter(item => !set.has(item))],
    anchor: arg.anchor
  };
}

export function fn_An(arg, arg2) {
  if (arg2.length === 0) return false;
  const set = new Set(arg.ids);
  return arg2.every(item => set.has(item));
}

export function fn_zn(arg, arg2) {
  const ids = arg.ids.filter(id => arg2.has(id));
  return ids.length === arg.ids.length ? arg : {
    ids,
    anchor: arg.anchor !== null && arg2.has(arg.anchor) ? arg.anchor : null
  };
}

function fn_ue(arg) {
  return arg.status === 'done' && !!arg.media_url;
}

export function fn_Pn(arg, arg2, arg3) {
  return arg2.length > 1 && arg2.includes(arg.id) ? arg2.map(arg3).filter(item => !!item) : [arg];
}

export function fn_Dn(arg, arg2 = {}) {
  if (arg.length === 0) return [];
  if (arg.length > 1) {
    const value4 = arg.filter(fn_ue);
    if (value4.length === 0) return [];
    const list2 = [{
      action: 'export'
    }, {
      action: value4.every(item => item.favorite === true) ? 'unfavorite' : 'favorite'
    }];
    return value4.some(item => item.kind === 'image') && list2.push({
      action: 'to-video',
      separated: true
    }), list2;
  }
  const value = arg[0],
    value2 = typeof value.params?.prompt == 'string' && value.params.prompt.trim() !== '';
  if (!fn_ue(value)) {
    const list2 = [];
    return value.status === 'failed' && value.params?.anchor_failed !== true && list2.push({
      action: 'regenerate'
    }), value2 && list2.push({
      action: 'copy-prompt'
    }), list2;
  }
  const value3 = value.kind !== 'video',
    list = [];
  return value3 && list.push({
    action: 'open'
  }), list.push({
    action: value.favorite === true ? 'unfavorite' : 'favorite'
  }), list.push({
    action: 'download'
  }), list.push({
    action: 'regenerate',
    separated: true
  }), value3 && arg2.hasComposer && list.push({
    action: 'use-as-reference'
  }), value3 ? list.push({
    action: 'to-video'
  }) : list.push({
    action: 'to-director'
  }), list.push({
    action: 'copy-prompt',
    separated: true
  }), value3 && list.push({
    action: 'save-asset'
  }), arg2.canShowInFolder && list.push({
    action: 'show-in-folder'
  }), list;
}
