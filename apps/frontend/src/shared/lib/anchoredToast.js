import { readonly, ref } from "vue";

const const__s = ref([]);

const map = new Map();

let const_cV2 = 0;

function dismiss(arg) {
  if (!arg) {
    for (const item of map.values()) {
      clearTimeout(item);
    }
    map.clear();
    const__s.value = [];
    return;
  }
  const value = map.get(arg);
  if (value) {
    clearTimeout(value);
    map.delete(arg);
  }
  const__s.value = const__s.value.filter(const__ => const__.id !== arg);
}

function show(anchor, message, arg = {}) {
  if (!anchor || !message) return null;
  const id = arg.id ?? `wb-anchored-toast-${++const_cV2}`,
    duration = arg.duration ?? 1500,
    side = arg.side ?? 'top',
    sideOffset = arg.sideOffset ?? 6,
    value = const__s.value.find(const__ => const__.id === id || const__.anchor === anchor),
    id2 = value ? value.id : id,
    value2 = map.get(id2);
  if (value2) {
    clearTimeout(value2);
    map.delete(id2);
  }
  const value3 = {
    id: id2,
    message,
    anchor,
    side,
    sideOffset,
    testId: arg.testId
  };
  if (value ? const__s.value = const__s.value.map(const__ => const__.id === id2 ? value3 : const__) : const__s.value = [...const__s.value, value3], duration > 0) {
    const value4 = setTimeout(() => {
      dismiss(id2);
    }, duration);
    value4.unref?.();
    map.set(id2, value4);
  }
  return id2;
}

export function useAnchoredToast() {
  return {
    entries: readonly(const__s),
    show,
    dismiss,
    clear: () => dismiss()
  };
}

const const_ty = /^[-*•·・]\s+/;

const const_iW = 200;

const const_rW = 2000;

export function fn_yS(arg) {
  if (typeof arg != 'string') return [];
  const list = [],
    value = arg.replace(/\r\n?/g, `
`).split(`
`).slice(0, const_iW);
  for (const item of value) {
    const text = item.replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '').trim().slice(0, const_rW),
      value2 = list[list.length - 1];
    if (!text) {
      if (value2 && value2.kind !== 'gap') {
        list.push({
          kind: 'gap'
        });
      }
      continue;
    }
    if (const_ty.test(text)) {
      const value3 = text.replace(const_ty, '');
      if (value2?.kind === 'list') {
        value2.items.push(value3);
      } else {
        list.push({
          kind: 'list',
          items: [value3]
        });
      }
      continue;
    }
    list.push({
      kind: 'line',
      text
    });
  }
  for (; list.length && list[list.length - 1].kind === 'gap';) {
    list.pop();
  }
  return list;
}

export function fn__S(arg) {
  return fn_yS(arg).length > 0;
}
