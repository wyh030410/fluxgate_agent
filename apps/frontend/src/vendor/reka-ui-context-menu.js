import { Fragment, computed, createBlock, createElementBlock, createVNode, defineComponent, guardReactiveProps, isRef, mergeProps, nextTick, normalizeProps, onMounted, openBlock, ref, renderSlot, toRefs, unref, watch, withCtx } from "vue";
import { MenuAnchor, MenuContent, MenuGroup, MenuPortal, MenuRoot, const_pt, fn_He2, fn_Lj2, fn_Pl, fn_po, fn_to, fn_zt } from "@/vendor/reka-ui.js";

const [const_oe, const_qe] = fn_zt("ContextMenuRoot");

export var ContextMenuRoot = defineComponent({
  inheritAttrs: !1,
  __name: "ContextMenuRoot",
  props: {
    pressOpenDelay: {
      type: Number,
      required: !1,
      default: 700
    },
    open: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    dir: {
      type: String,
      required: !1
    },
    modal: {
      type: Boolean,
      required: !1,
      default: !0
    }
  },
  emits: ["update:open"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      {
        dir,
        modal,
        pressOpenDelay
      } = toRefs(value);
    fn_He2();
    const dir2 = fn_Pl(dir),
      open = fn_po(value, "open", value2, {
        defaultValue: !1,
        passive: value.open === void 0
      }),
      triggerElement = ref();
    return const_qe({
      open,
      onOpenChange: value3 => {
        open.value = value3;
      },
      dir: dir2,
      modal,
      triggerElement,
      pressOpenDelay
    }), (arg2, arg3) => (openBlock(), createBlock(unref(MenuRoot), {
      open: unref(open),
      "onUpdate:open": arg3[0] || (arg3[0] = value3 => isRef(open) ? open.value = value3 : null),
      dir: unref(dir2),
      modal: unref(modal)
    }, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 8, ["open", "dir", "modal"]));
  }
});

export var ContextMenuContent = defineComponent({
  inheritAttrs: !1,
  __name: "ContextMenuContent",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
    },
    loop: {
      type: Boolean,
      required: !1
    },
    memoDependencies: {
      type: Array,
      required: !1
    },
    sideFlip: {
      type: Boolean,
      required: !1
    },
    alignOffset: {
      type: Number,
      required: !1,
      default: 0
    },
    alignFlip: {
      type: Boolean,
      required: !1
    },
    avoidCollisions: {
      type: Boolean,
      required: !1,
      default: !0
    },
    collisionBoundary: {
      type: null,
      required: !1,
      default: () => []
    },
    collisionPadding: {
      type: [Number, Object],
      required: !1,
      default: 0
    },
    hideShiftedArrow: {
      type: Boolean,
      required: !1
    },
    sticky: {
      type: String,
      required: !1,
      default: "partial"
    },
    hideWhenDetached: {
      type: Boolean,
      required: !1,
      default: !1
    },
    positionStrategy: {
      type: String,
      required: !1
    },
    disableUpdateOnLayoutShift: {
      type: Boolean,
      required: !1
    },
    prioritizePosition: {
      type: Boolean,
      required: !1
    },
    reference: {
      type: null,
      required: !1
    },
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1
    }
  },
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside", "openAutoFocus", "closeAutoFocus"],
  setup(arg, {
    emit
  }) {
    const value = fn_to(arg, emit);
    fn_He2();
    const value2 = const_oe(),
      state = ref(!1);
    return (arg2, arg3) => (openBlock(), createBlock(unref(MenuContent), mergeProps({
      side: "right",
      "side-offset": 2,
      align: "start",
      "update-position-strategy": "always",
      style: {
        "--reka-context-menu-content-transform-origin": "var(--reka-popper-transform-origin)",
        "--reka-context-menu-content-available-width": "var(--reka-popper-available-width)",
        "--reka-context-menu-content-available-height": "var(--reka-popper-available-height)",
        "--reka-context-menu-trigger-width": "var(--reka-popper-anchor-width)",
        "--reka-context-menu-trigger-height": "var(--reka-popper-anchor-height)"
      }
    }, {
      ...unref(value),
      ...unref(fn_Lj2)(arg2.$attrs)
    }, {
      onCloseAutoFocus: arg3[0] || (arg3[0] = arg4 => {
        !arg4.defaultPrevented && state.value && arg4.preventDefault(), state.value = !1;
      }),
      onInteractOutside: arg3[1] || (arg3[1] = arg4 => {
        arg4.detail.originalEvent.button === 2 && arg4.target === unref(value2).triggerElement.value && arg4.preventDefault(), !arg4.defaultPrevented && !unref(value2).modal.value && (state.value = !0);
      })
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var ContextMenuGroup = defineComponent({
  __name: "ContextMenuGroup",
  props: {
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1
    }
  },
  setup(arg) {
    const value = arg;
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(MenuGroup), normalizeProps(guardReactiveProps(value)), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var ContextMenuPortal = defineComponent({
  __name: "ContextMenuPortal",
  props: {
    to: {
      type: null,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    defer: {
      type: Boolean,
      required: !1
    },
    forceMount: {
      type: Boolean,
      required: !1
    }
  },
  setup(arg) {
    const value = arg;
    return (arg2, arg3) => (openBlock(), createBlock(unref(MenuPortal), normalizeProps(guardReactiveProps(value)), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

function fn_Z(arg) {
  return arg.pointerType !== "mouse";
}

export var ContextMenuTrigger = defineComponent({
  inheritAttrs: !1,
  __name: "ContextMenuTrigger",
  props: {
    disabled: {
      type: Boolean,
      required: !1,
      default: !1
    },
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1,
      default: "span"
    }
  },
  setup(arg) {
    const value = arg,
      {
        disabled
      } = toRefs(value),
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      value2 = const_oe(),
      state = ref({
        x: 0,
        y: 0
      }),
      state2 = ref(!1);
    let value3 = !1;
    const computedValue = computed(() => ({
        getBoundingClientRect: () => ({
          width: 0,
          height: 0,
          left: state.value.x,
          right: state.value.x,
          top: state.value.y,
          bottom: state.value.y,
          ...state.value
        })
      })),
      reference = computed(() => state2.value ? computedValue.value : value2.triggerElement.value);
    watch(() => value2.open.value, arg2 => {
      arg2 && (state2.value = value3, value3 = !1);
    });
    const state3 = ref(0);
    function fn() {
      window.clearTimeout(state3.value);
    }
    async function fn2(arg2) {
      if (state.value = {
        x: arg2.clientX,
        y: arg2.clientY
      }, value2.open.value) {
        state2.value = !0;
        return;
      }
      value3 = !0, value2.onOpenChange(!0), await nextTick(), value3 = !1;
    }
    async function handleContextmenu(arg2) {
      disabled.value || (await nextTick(), arg2.defaultPrevented || (fn(), fn2(arg2), arg2.preventDefault()));
    }
    async function handlePointerdown(arg2) {
      disabled.value || (await nextTick(), fn_Z(arg2) && !arg2.defaultPrevented && (fn(), state3.value = window.setTimeout(fn2, value2.pressOpenDelay.value, arg2)));
    }
    async function handlePointercancel(arg2) {
      disabled.value || (await nextTick(), fn_Z(arg2) && !arg2.defaultPrevented && fn());
    }
    return onMounted(() => {
      currentElement.value && (value2.triggerElement.value = currentElement.value);
    }), (arg2, arg3) => (openBlock(), createElementBlock(Fragment, null, [createVNode(unref(MenuAnchor), {
      as: "template",
      reference: reference.value
    }, null, 8, ["reference"]), createVNode(unref(const_pt), mergeProps({
      ref: unref(forwardRef),
      as: arg.as,
      "as-child": arg.asChild,
      "data-state": unref(value2).open.value ? "open" : "closed",
      "data-disabled": unref(disabled) ? "" : void 0,
      style: {
        WebkitTouchCallout: "none",
        pointerEvents: "auto"
      }
    }, arg2.$attrs, {
      onContextmenu: handleContextmenu,
      onPointerdown: handlePointerdown,
      onPointermove: handlePointercancel,
      onPointercancel: handlePointercancel,
      onPointerup: handlePointercancel
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["as", "as-child", "data-state", "data-disabled"])], 64));
  }
});
