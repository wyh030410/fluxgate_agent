import { onBeforeUnmount, watch } from "vue";

const const_Di2 = [];

const set22 = new Set();

const fn_cy = () => {
  for (const item of set22) {
    item();
  }
};

export function fn_wK2(element, close, modal = false) {
  const value = {
    element,
    close,
    modal
  };
  return const_Di2.push(value), fn_cy(), () => {
    const value2 = const_Di2.indexOf(value);
    if (value2 >= 0) {
      const_Di2.splice(value2, 1);
      fn_cy();
    }
  };
}

export function fn_kK(arg) {
  if (arg.key !== 'Escape' || arg.defaultPrevented || arg.isComposing || arg.keyCode === 229) return false;
  const value = const_Di2.at(-1);
  return value ? (arg.preventDefault(), arg.stopPropagation(), arg.repeat || value.close(), true) : false;
}

export function fn_ixe() {
  return const_Di2.some(item => item.modal);
}

function fn_dy(arg) {
  return !!arg && const_Di2.at(-1)?.element === arg;
}

export function fn_rxe(arg) {
  return set22.add(arg), () => {
    set22.delete(arg);
  };
}

export function createDialogStack(arg) {
  let value = null,
    value2 = null;
  const value3 = typeof document < 'u' && typeof document.createElement == 'function' ? document.createElement('div') : {
    tagName: 'DIV'
  };
  function fn(arg2) {
    value?.();
    value = null;
    value2 = null;
    if (arg2) {
      value2 = arg.getElement?.() ?? value3;
      value = fn_wK2(value2, () => {
        arg.onClose();
      }, arg.modal);
    }
  }
  watch(arg.open, arg2 => {
    fn(arg2);
  }, {
    immediate: true,
    flush: 'sync'
  });
  onBeforeUnmount(() => {
    value?.();
    value = null;
    value2 = null;
  });
  function guardEscapeKeyDown(arg2) {
    if (arg2.isComposing || arg2.keyCode === 229 || arg2.repeat) {
      arg2.preventDefault();
      return;
    }
    if (value2) {
      if (!fn_dy(value2)) {
        arg2.preventDefault();
      }
    }
  }
  function routeContentEscape(arg2) {
    arg2.isComposing || arg2.keyCode === 229 || arg2.repeat || fn_kK(arg2);
  }
  // Short messages lie over a dialog but do not belong to it: pressing their buttons must not close it.
  const notices = '.fx-site-notice, .fx-contact-overlay, [data-sonner-toast]';
  function isLegacyNestedMenuTarget(arg2) {
    const target = arg2.detail?.originalEvent?.target ?? arg2.target;
    return !target || typeof target.closest != 'function' ? false : !!target.closest(`.app-menu, [data-wb-legacy-menu], ${notices}`);
  }
  return {
    guardEscapeKeyDown,
    routeContentEscape,
    isLegacyNestedMenuTarget,
    isTop: () => fn_dy(value2)
  };
}

export function fn_Pm2(arg, arg2) {
  const {
      onKeydown,
      ...value
    } = arg,
    value2 = Array.isArray(onKeydown) ? onKeydown : typeof onKeydown == 'function' ? [onKeydown] : [];
  return {
    ...value,
    onKeydown: arg3 => {
      for (const item of value2) {
        item(arg3);
      }
      arg2(arg3);
    }
  };
}

export const const_Jf = Symbol('wb-dialog-nest');
