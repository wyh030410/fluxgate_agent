<script lang="ts">
import { Fragment, computed, createBlock, createElementBlock, createElementVNode, createVNode, defineComponent, mergeProps, nextTick, normalizeClass, normalizeStyle, openBlock, ref, renderList, renderSlot, unref, useAttrs, watch, watchEffect, withCtx } from "vue";
import { exportSfc as _export_sfc } from "@/vendor/export-sfc.js";
import { Toast, const_Gn2 } from "@/vendor/reka-ui.js";
import Loader3 from "@/shared/Loader3.vue";

const const_Rq2 = {};
const const_Oq = {
  xmlns: 'http://www.w3.org/2000/svg',
  width: '12',
  height: '12',
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  'stoke-width': '1.5',
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round'
};
function fn_Dq(arg, arg2) {
  return openBlock(), createElementBlock('svg', const_Oq, arg2[0] || (arg2[0] = [createElementVNode('line', {
    x1: '18',
    y1: '6',
    x2: '6',
    y2: '18'
  }, null, -1), createElementVNode('line', {
    x1: '6',
    y1: '6',
    x2: '18',
    y2: '18'
  }, null, -1)]));
}
const const_Lq = _export_sfc(const_Rq2, [['render', fn_Dq]]);
const const_jq = {};
const const_Bq = {
  xmlns: 'http://www.w3.org/2000/svg',
  viewBox: '0 0 20 20',
  fill: 'currentColor',
  height: '20',
  width: '20'
};
function fn_Uq(arg, arg2) {
  return openBlock(), createElementBlock('svg', const_Bq, arg2[0] || (arg2[0] = [createElementVNode('path', {
    'fill-rule': 'evenodd',
    d: 'M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z',
    'clip-rule': 'evenodd'
  }, null, -1)]));
}
const const_Hq = _export_sfc(const_jq, [['render', fn_Uq]]);
const const_qq = {};
const const_Vq = {
  xmlns: 'http://www.w3.org/2000/svg',
  viewBox: '0 0 20 20',
  fill: 'currentColor',
  height: '20',
  width: '20'
};
function fn_Wq2(arg, arg2) {
  return openBlock(), createElementBlock('svg', const_Vq, arg2[0] || (arg2[0] = [createElementVNode('path', {
    'fill-rule': 'evenodd',
    d: 'M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z',
    'clip-rule': 'evenodd'
  }, null, -1)]));
}
const const_zq = _export_sfc(const_qq, [['render', fn_Wq2]]);
const const_Kq = {};
const const_Gq = {
  xmlns: 'http://www.w3.org/2000/svg',
  viewBox: '0 0 24 24',
  fill: 'currentColor',
  height: '20',
  width: '20'
};
function fn_Qq(arg, arg2) {
  return openBlock(), createElementBlock('svg', const_Gq, arg2[0] || (arg2[0] = [createElementVNode('path', {
    'fill-rule': 'evenodd',
    d: 'M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z',
    'clip-rule': 'evenodd'
  }, null, -1)]));
}
const const_Yq = _export_sfc(const_Kq, [['render', fn_Qq]]);
const const_Xq2 = {};
const const_Jq2 = {
  xmlns: 'http://www.w3.org/2000/svg',
  viewBox: '0 0 20 20',
  fill: 'currentColor',
  height: '20',
  width: '20'
};
function fn_Zq(arg, arg2) {
  return openBlock(), createElementBlock('svg', const_Jq2, arg2[0] || (arg2[0] = [createElementVNode('path', {
    'fill-rule': 'evenodd',
    d: 'M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5A.75.75 0 0110 5zm0 10a1 1 0 100-2 1 1 0 000 2z',
    'clip-rule': 'evenodd'
  }, null, -1)]));
}
const const_eV = _export_sfc(const_Xq2, [['render', fn_Zq]]);
const const_tV = ['aria-label'];
const const_nV2 = ['dir', 'data-theme', 'data-rich-colors', 'data-y-position', 'data-x-position', 'data-lifted'];
const const_oV2 = 3;
const const_Kv = '32px';
const const_sV2 = 356;
const const_aV = 14;
const const_iV2 = typeof window < 'u' && typeof document < 'u';
function fn_rV(...arg) {
  return arg.filter(Boolean).join(' ');
}

export default defineComponent({
  name: 'Toaster',
  inheritAttrs: false,
  __name: 'Toaster',
  props: {
    invert: {
      type: Boolean,
      default: false
    },
    theme: {
      default: 'light'
    },
    position: {
      default: 'bottom-right'
    },
    hotkey: {
      default: () => ['altKey', 'KeyT']
    },
    richColors: {
      type: Boolean,
      default: false
    },
    expand: {
      type: Boolean,
      default: false
    },
    duration: {},
    gap: {
      default: const_aV
    },
    visibleToasts: {
      default: const_oV2
    },
    closeButton: {
      type: Boolean,
      default: false
    },
    toastOptions: {
      default: () => ({})
    },
    class: {
      default: ''
    },
    style: {
      default: () => ({})
    },
    offset: {
      default: const_Kv
    },
    dir: {
      default: 'auto'
    },
    icons: {},
    containerAriaLabel: {
      default: 'Notifications'
    },
    pauseWhenPageIsHidden: {
      type: Boolean,
      default: false
    },
    cn: {
      type: Function,
      default: fn_rV
    }
  },
  setup(__props) {
    const props = __props;
    function fn() {
      if (typeof window > 'u' || typeof document > 'u') return 'ltr';
      const attribute = document.documentElement.getAttribute('dir');
      return attribute === 'auto' || !attribute ? window.getComputedStyle(document.documentElement).direction : attribute;
    }
    const attrs = useAttrs(),
      state4 = ref([]),
      computedValue = computed(() => (arg, arg2) => state4.value.filter(item => !item.position && arg2 === 0 || item.position === arg)),
      computedValue2 = computed(() => {
        const value2 = state4.value.filter(item => item.position).map(item => item.position);
        return value2.length > 0 ? Array.from(new Set([props.position].concat(value2))) : [props.position];
      }),
      state5 = ref([]),
      expanded = ref(false),
      interacting = ref(false),
      state6 = ref(props.theme !== 'system' ? props.theme : typeof window < 'u' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
      listRef = ref(null),
      relatedTarget = ref(null),
      state7 = ref(false),
      value = props.hotkey.join('+').replace(/Key/g, '').replace(/Digit/g, '');
    function handleRemoveToast(arg) {
      var value2;
      (value2 = state4.value.find(item => item.id === arg.id)) != null && value2.delete || const_Gn2.dismiss(arg.id);
      state4.value = state4.value.filter(({
        id
      }) => id !== arg.id);
    }
    function handleBlur(arg) {
      var currentTarget, value2;
      if (state7.value && !((value2 = (currentTarget = arg.currentTarget) == null ? undefined : currentTarget.contains) != null && value2.call(currentTarget, arg.relatedTarget))) {
        state7.value = false;
        if (relatedTarget.value) {
          relatedTarget.value.focus({
            preventScroll: true
          });
          relatedTarget.value = null;
        }
      }
    }
    function handleFocus(arg) {
      arg.target instanceof HTMLElement && arg.target.dataset.dismissible === 'false' || state7.value || (state7.value = true, relatedTarget.value = arg.relatedTarget);
    }
    function handlePointerdown(arg) {
      arg.target && arg.target instanceof HTMLElement && arg.target.dataset.dismissible === 'false' || (interacting.value = true);
    }
    return watchEffect(arg => {
      const value2 = const_Gn2.subscribe(arg2 => {
        if (arg2.dismiss) {
          state4.value = state4.value.map(item => item.id === arg2.id ? {
            ...item,
            delete: true
          } : item);
          return;
        }
        nextTick(() => {
          const index = state4.value.findIndex(item => item.id === arg2.id);
          if (index !== -1) {
            state4.value = [...state4.value.slice(0, index), {
              ...state4.value[index],
              ...arg2
            }, ...state4.value.slice(index + 1)];
          } else {
            state4.value = [arg2, ...state4.value];
          }
        });
      });
      arg(value2);
    }), watch(() => props.theme, value2 => {
      if (value2 !== 'system') {
        state6.value = value2;
        return;
      }
      if (value2 === 'system' && (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? state6.value = 'dark' : state6.value = 'light'), typeof window > 'u') return;
      const value3 = window.matchMedia('(prefers-color-scheme: dark)');
      try {
        value3.addEventListener('change', ({
          matches: matches3
        }) => {
          if (matches3) {
            state6.value = 'dark';
          } else {
            state6.value = 'light';
          }
        });
      } catch {
        value3.addListener(({
          matches: matches3
        }) => {
          try {
            if (matches3) {
              state6.value = 'dark';
            } else {
              state6.value = 'light';
            }
          } catch (error2) {
            console.error(error2);
          }
        });
      }
    }), watchEffect(() => {
      if (listRef.value && relatedTarget.value) {
        relatedTarget.value.focus({
          preventScroll: true
        });
        relatedTarget.value = null;
        state7.value = false;
      }
    }), watchEffect(() => {
      if (state4.value.length <= 1) {
        expanded.value = false;
      }
    }), watchEffect(arg => {
      function fn2(arg2) {
        const value2 = props.hotkey.every(item => arg2[item] || arg2.code === item),
          value3 = Array.isArray(listRef.value) ? listRef.value[0] : listRef.value;
        if (value2) {
          expanded.value = true;
          value3?.focus();
        }
        const value4 = document.activeElement === listRef.value || value3?.contains(document.activeElement);
        if (arg2.code === 'Escape' && value4) {
          expanded.value = false;
        }
      }
      if (const_iV2) {
        document.addEventListener('keydown', fn2);
        arg(() => {
          document.removeEventListener('keydown', fn2);
        });
      }
    }), (_ctx, _cache) => (openBlock(), createElementBlock('section', {
      'aria-label': `${_ctx.containerAriaLabel} ${unref(value)}`,
      tabIndex: -1,
      'aria-live': 'polite',
      'aria-relevant': 'additions text',
      'aria-atomic': 'false'
    }, [(openBlock(true), createElementBlock(Fragment, null, renderList(computedValue2.value, (position2, index) => {
      var value2;
      return openBlock(), createElementBlock('ol', mergeProps({
        key: position2,
        ref_for: true,
        ref_key: 'listRef',
        ref: listRef,
        'data-sonner-toaster': '',
        class: props.class,
        dir: _ctx.dir === 'auto' ? fn() : _ctx.dir,
        tabIndex: -1,
        'data-theme': _ctx.theme,
        'data-rich-colors': _ctx.richColors,
        'data-y-position': position2.split('-')[0],
        'data-x-position': position2.split('-')[1],
        'data-lifted': expanded.value && state4.value.length > 1 && !_ctx.expand,
        style: {
          '--front-toast-height': `${(value2 = state5.value[0]) == null ? undefined : value2.height}px`,
          '--offset': typeof _ctx.offset == 'number' ? `${_ctx.offset}px` : _ctx.offset || const_Kv,
          '--width': `${const_sV2}px`,
          '--gap': `${_ctx.gap}px`,
          ..._ctx.style,
          ...unref(attrs).style
        }
      }, _ctx.$attrs, {
        onBlur: handleBlur,
        onFocus: handleFocus,
        onMouseenter: _cache[1] || (_cache[1] = () => expanded.value = true),
        onMousemove: _cache[2] || (_cache[2] = () => expanded.value = true),
        onMouseleave: _cache[3] || (_cache[3] = () => {
          if (!interacting.value) {
            expanded.value = false;
          }
        }),
        onPointerdown: handlePointerdown,
        onPointerup: _cache[4] || (_cache[4] = () => interacting.value = false)
      }), [(openBlock(true), createElementBlock(Fragment, null, renderList(computedValue.value(position2, index), (toast, index2) => {
        var toastOptions2, toastOptions3, toastOptions4, toastOptions5, toastOptions6, toastOptions7, toastOptions8, toastOptions9, toastOptions10;
        return openBlock(), createBlock(Toast, {
          key: toast.id,
          heights: state5.value.filter(item => item.position === toast.position),
          icons: _ctx.icons,
          index: index2,
          toast,
          defaultRichColors: _ctx.richColors,
          duration: ((toastOptions2 = _ctx.toastOptions) == null ? undefined : toastOptions2.duration) ?? _ctx.duration,
          class: normalizeClass(((toastOptions3 = _ctx.toastOptions) == null ? undefined : toastOptions3.class) ?? ''),
          descriptionClass: (toastOptions4 = _ctx.toastOptions) == null ? undefined : toastOptions4.descriptionClass,
          invert: _ctx.invert,
          visibleToasts: _ctx.visibleToasts,
          closeButton: ((toastOptions5 = _ctx.toastOptions) == null ? undefined : toastOptions5.closeButton) ?? _ctx.closeButton,
          interacting: interacting.value,
          position: position2,
          style: normalizeStyle((toastOptions6 = _ctx.toastOptions) == null ? undefined : toastOptions6.style),
          unstyled: (toastOptions7 = _ctx.toastOptions) == null ? undefined : toastOptions7.unstyled,
          classes: (toastOptions8 = _ctx.toastOptions) == null ? undefined : toastOptions8.classes,
          cancelButtonStyle: (toastOptions9 = _ctx.toastOptions) == null ? undefined : toastOptions9.cancelButtonStyle,
          actionButtonStyle: (toastOptions10 = _ctx.toastOptions) == null ? undefined : toastOptions10.actionButtonStyle,
          toasts: state4.value.filter(item => item.position === toast.position),
          expandByDefault: _ctx.expand,
          gap: _ctx.gap,
          expanded: expanded.value,
          pauseWhenPageIsHidden: _ctx.pauseWhenPageIsHidden,
          cn: _ctx.cn,
          'onUpdate:heights': _cache[0] || (_cache[0] = $event => {
            state5.value = $event;
          }),
          onRemoveToast: handleRemoveToast
        }, {
          'close-icon': withCtx(() => [renderSlot(_ctx.$slots, 'close-icon', {}, () => [createVNode(const_Lq)])]),
          'loading-icon': withCtx(() => [renderSlot(_ctx.$slots, 'loading-icon', {}, () => [createVNode(Loader3, {
            visible: toast.type === 'loading'
          }, null, 8, ['visible'])])]),
          'success-icon': withCtx(() => [renderSlot(_ctx.$slots, 'success-icon', {}, () => [createVNode(const_Hq)])]),
          'error-icon': withCtx(() => [renderSlot(_ctx.$slots, 'error-icon', {}, () => [createVNode(const_eV)])]),
          'warning-icon': withCtx(() => [renderSlot(_ctx.$slots, 'warning-icon', {}, () => [createVNode(const_Yq)])]),
          'info-icon': withCtx(() => [renderSlot(_ctx.$slots, 'info-icon', {}, () => [createVNode(const_zq)])]),
          _: 2
        }, 1032, ['heights', 'icons', 'index', 'toast', 'defaultRichColors', 'duration', 'class', 'descriptionClass', 'invert', 'visibleToasts', 'closeButton', 'interacting', 'position', 'style', 'unstyled', 'classes', 'cancelButtonStyle', 'actionButtonStyle', 'toasts', 'expandByDefault', 'gap', 'expanded', 'pauseWhenPageIsHidden', 'cn']);
      }), 128))], 16, const_nV2);
    }), 128))], 8, const_tV));
  }
});
</script>
