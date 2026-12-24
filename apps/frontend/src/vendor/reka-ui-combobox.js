import { Fragment, computed, createBlock, createCommentVNode, createElementBlock, createTextVNode, createVNode, defineComponent, getCurrentInstance, guardReactiveProps, isRef, mergeProps, nextTick, normalizeProps, onMounted, onUnmounted, openBlock, ref, renderList, renderSlot, resolveDynamicComponent, toDisplayString, toHandlers, toRefs, unref, vShow, watch, watchSyncEffect, withCtx, withDirectives, withKeys, withMemo, withModifiers } from "vue";
import { DismissableLayer, FocusScope, PopperAnchor, PopperContent, PopperRoot, Teleport2, VisuallyHidden, const_Oo, const_Os, const_pt, fn_A72, fn_Av, fn_E72, fn_He2, fn_PU, fn_Pl, fn_Y72, fn_cm, fn_en, fn_im, fn_jn, fn_ka2, fn_lm, fn_nu, fn_oxe, fn_po, fn_to, fn_tu, fn_v1, fn_wa2, fn_zt } from "@/vendor/reka-ui.js";

function fn_Vt(arg, arg2, arg3) {
  const index = arg.findIndex(item => fn_E72(item, arg2)),
    index2 = arg.findIndex(item => fn_E72(item, arg3));
  if (index === -1 || index2 === -1) return [];
  const [value, value2] = [index, index2].sort((value3, value4) => value3 - value4);
  return arg.slice(value, value2 + 1);
}

const const_Lt = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Bopomofo}]/u;

const const_Tt = /android/i;

function fn_At() {
  return typeof navigator < "u" && const_Tt.test(navigator.userAgent);
}

function fn_We(arg) {
  const isComposing = ref(!1),
    state = ref(!0),
    state2 = ref(!1),
    shouldDeferInput = computed(() => isComposing.value && state.value);
  function handleCompositionStart() {
    isComposing.value = !0, state.value = !0, state2.value = !1;
  }
  function handleCompositionUpdate(arg2) {
    arg2.data && (const_Lt.test(arg2.data) ? (state.value = !0, state2.value = !0) : fn_At() && !state2.value && (state.value = !1));
  }
  function handleCompositionEnd(arg2) {
    nextTick(() => {
      isComposing.value = !1, arg?.(arg2);
    });
  }
  return {
    isComposing,
    shouldDeferInput,
    handleCompositionStart,
    handleCompositionUpdate,
    handleCompositionEnd
  };
}

function fn_Dt(arg) {
  const computedValue = computed(() => unref(arg)),
    computedValue2 = computed(() => new Intl.Collator("en", {
      usage: "search",
      ...computedValue.value
    }));
  return {
    startsWith: (arg2, arg3) => arg3.length === 0 ? !0 : (arg2 = arg2.normalize("NFC"), arg3 = arg3.normalize("NFC"), computedValue2.value.compare(arg2.slice(0, arg3.length), arg3) === 0),
    endsWith: (arg2, arg3) => arg3.length === 0 ? !0 : (arg2 = arg2.normalize("NFC"), arg3 = arg3.normalize("NFC"), computedValue2.value.compare(arg2.slice(-arg3.length), arg3) === 0),
    contains: (arg2, arg3) => {
      if (arg3.length === 0) return !0;
      if (arg2 = arg2.normalize("NFC"), arg3 = arg3.normalize("NFC"), arg3.length > arg2.length) return !1;
      const compare = computedValue2.value.compare;
      if (arg2.includes(arg3)) return !0;
      const length = arg3.length;
      for (let count = 0; count + length <= arg2.length; count++) if (compare(arg3, arg2.slice(count, count + length)) === 0) return !0;
      return !1;
    }
  };
}

function fn_Pt() {
  return {
    ALT: "Alt",
    ARROW_DOWN: "ArrowDown",
    ARROW_LEFT: "ArrowLeft",
    ARROW_RIGHT: "ArrowRight",
    ARROW_UP: "ArrowUp",
    BACKSPACE: "Backspace",
    CAPS_LOCK: "CapsLock",
    CONTROL: "Control",
    DELETE: "Delete",
    END: "End",
    ENTER: "Enter",
    ESCAPE: "Escape",
    F1: "F1",
    F10: "F10",
    F11: "F11",
    F12: "F12",
    F2: "F2",
    F3: "F3",
    F4: "F4",
    F5: "F5",
    F6: "F6",
    F7: "F7",
    F8: "F8",
    F9: "F9",
    HOME: "Home",
    META: "Meta",
    PAGE_DOWN: "PageDown",
    PAGE_UP: "PageUp",
    SHIFT: "Shift",
    SPACE: " ",
    TAB: "Tab",
    CTRL: "Control",
    ASTERISK: "*",
    SPACE_CODE: "Space"
  };
}

var VisuallyHiddenInputBubble = defineComponent({
  inheritAttrs: !1,
  __name: "VisuallyHiddenInputBubble",
  props: {
    name: {
      type: String,
      required: !0
    },
    value: {
      type: null,
      required: !0
    },
    checked: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    required: {
      type: Boolean,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    feature: {
      type: String,
      required: !1,
      default: "fully-hidden"
    }
  },
  setup(arg) {
    const value = arg,
      {
        primitiveElement,
        currentElement
      } = fn_Av(),
      computedValue = computed(() => value.checked ?? value.value);
    return watch(computedValue, (arg2, arg3) => {
      if (!currentElement.value) return;
      const value2 = currentElement.value,
        prototype = window.HTMLInputElement.prototype,
        set = Object.getOwnPropertyDescriptor(prototype, "value").set;
      if (set && arg2 !== arg3) {
        const event = new Event("input", {
            bubbles: !0
          }),
          event2 = new Event("change", {
            bubbles: !0
          });
        set.call(value2, arg2), value2.dispatchEvent(event), value2.dispatchEvent(event2);
      }
    }), (arg2, arg3) => (openBlock(), createBlock(VisuallyHidden, mergeProps({
      ref_key: "primitiveElement",
      ref: primitiveElement
    }, {
      ...value,
      ...arg2.$attrs
    }, {
      as: "input"
    }), null, 16));
  }
});

var VisuallyHiddenInput = defineComponent({
  inheritAttrs: !1,
  __name: "VisuallyHiddenInput",
  props: {
    name: {
      type: String,
      required: !0
    },
    value: {
      type: null,
      required: !0
    },
    checked: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    required: {
      type: Boolean,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    feature: {
      type: String,
      required: !1,
      default: "fully-hidden"
    }
  },
  setup(value) {
    const value2 = value,
      computedValue = computed(() => typeof value2.value == "object" && Array.isArray(value2.value) && value2.value.length === 0 && value2.required),
      computedValue2 = computed(() => typeof value2.value == "string" || typeof value2.value == "number" || typeof value2.value == "boolean" || value2.value === null || value2.value === void 0 ? [{
        name: value2.name,
        value: value2.value
      }] : typeof value2.value == "object" && Array.isArray(value2.value) ? value2.value.flatMap((value3, index) => typeof value3 == "object" ? Object.entries(value3).map(([arg, value4]) => ({
        name: `${value2.name}[${index}][${arg}]`,
        value: value4
      })) : {
        name: `${value2.name}[${index}]`,
        value: value3
      }) : value2.value !== null && typeof value2.value == "object" && !Array.isArray(value2.value) ? Object.entries(value2.value).map(([arg, value3]) => ({
        name: `${value2.name}[${arg}]`,
        value: value3
      })) : []);
    return (arg, arg2) => (openBlock(), createElementBlock(Fragment, null, [createCommentVNode(" We render single input if it's required "), computedValue.value ? (openBlock(), createBlock(VisuallyHiddenInputBubble, mergeProps({
      key: value.name
    }, {
      ...value2,
      ...arg.$attrs
    }, {
      name: value.name,
      value: value.value
    }), null, 16, ["name", "value"])) : (openBlock(!0), createElementBlock(Fragment, {
      key: 1
    }, renderList(computedValue2.value, value3 => (openBlock(), createBlock(VisuallyHiddenInputBubble, mergeProps({
      key: value3.name
    }, {
      ref_for: !0
    }, {
      ...value2,
      ...arg.$attrs
    }, {
      name: value3.name,
      value: value3.value
    }), null, 16, ["name", "value"]))), 128))], 2112));
  }
});

function fn_Kt(arg, arg2, arg3) {
  return arg === void 0 ? !1 : Array.isArray(arg) ? arg.some(item => fn_xe(item, arg2, arg3)) : fn_xe(arg, arg2, arg3);
}

function fn_xe(arg, arg2, arg3) {
  return arg === void 0 || arg2 === void 0 ? !1 : typeof arg == "string" ? arg === arg2 : typeof arg3 == "function" ? arg3(arg, arg2) : typeof arg3 == "string" ? arg?.[arg3] === arg2?.[arg3] : fn_E72(arg, arg2);
}

const [const_Be, const_Nt] = fn_zt("ListboxRoot");

const [const_Mt, const_ze] = fn_zt("ListboxHighlightScroll");

var ListboxRoot = defineComponent({
  __name: "ListboxRoot",
  props: {
    modelValue: {
      type: null,
      required: !1
    },
    defaultValue: {
      type: null,
      required: !1
    },
    multiple: {
      type: Boolean,
      required: !1
    },
    orientation: {
      type: String,
      required: !1,
      default: "vertical"
    },
    dir: {
      type: String,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    selectionBehavior: {
      type: String,
      required: !1,
      default: "toggle"
    },
    highlightOnHover: {
      type: Boolean,
      required: !1
    },
    loop: {
      type: Boolean,
      required: !1
    },
    by: {
      type: [String, Function],
      required: !1
    },
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1
    },
    name: {
      type: String,
      required: !1
    },
    required: {
      type: Boolean,
      required: !1
    }
  },
  emits: ["update:modelValue", "highlight", "entryFocus", "leave"],
  setup(arg, {
    expose,
    emit
  }) {
    const value = arg,
      value2 = emit,
      {
        multiple,
        highlightOnHover,
        loop,
        orientation,
        disabled,
        selectionBehavior,
        dir
      } = toRefs(value),
      {
        getItems,
        getItem
      } = fn_ka2({
        isProvider: !0
      }),
      {
        handleTypeaheadSearch
      } = fn_cm(),
      {
        primitiveElement,
        currentElement
      } = fn_Av(),
      value3 = fn_Pt(),
      dir2 = fn_Pl(dir),
      value4 = const_Mt(null);
    const_ze({
      suppressHighlightScroll: ref(!1),
      onHighlightScrollRequest: () => {}
    });
    const value5 = fn_Y72(currentElement),
      firstValue = ref(),
      state = ref(!1),
      focusable = ref(!0),
      modelValue = fn_po(value, "modelValue", value2, {
        defaultValue: value.defaultValue ?? (multiple.value ? [] : void 0),
        passive: value.modelValue === void 0,
        deep: !0
      });
    function handleValueChange(value7) {
      if (state.value = !0, value.multiple) {
        const value8 = Array.isArray(modelValue.value) ? [...modelValue.value] : [],
          index = value8.findIndex(item => fn_xe(item, value7, value.by));
        value.selectionBehavior === "toggle" ? (index === -1 ? value8.push(value7) : value8.splice(index, 1), modelValue.value = value8) : (modelValue.value = [value7], firstValue.value = value7);
      } else value.selectionBehavior === "toggle" && fn_xe(modelValue.value, value7, value.by) ? modelValue.value = void 0 : modelValue.value = value7;
      setTimeout(() => {
        state.value = !1;
      }, 1);
    }
    const highlightedElement = ref(null),
      state2 = ref(null),
      isVirtual = ref(!1),
      state3 = ref(!1),
      virtualFocusHook = fn_A72(),
      virtualKeydownHook = fn_A72(),
      virtualHighlightHook = fn_A72();
    function fn() {
      return getItems().map(item => item.ref).filter(item => item.dataset.disabled !== "");
    }
    function changeHighlight(value7, arg2 = !0, arg3) {
      if (!value7) return;
      highlightedElement.value = value7;
      const suppressHighlightScroll = value4?.suppressHighlightScroll.value ?? !1;
      (arg3 ?? focusable.value) && (suppressHighlightScroll ? highlightedElement.value.focus({
        preventScroll: !0
      }) : highlightedElement.value.focus()), suppressHighlightScroll ? value4?.onHighlightScrollRequest(arg2 ? () => {
        const value9 = highlightedElement.value;
        value9?.isConnected && value9.scrollIntoView({
          block: "nearest"
        });
      } : void 0) : arg2 && highlightedElement.value.scrollIntoView({
        block: "nearest"
      });
      const value8 = getItem(value7);
      value2("highlight", value8);
    }
    function highlightItem(arg2) {
      if (isVirtual.value) virtualHighlightHook.trigger(arg2);else {
        const value7 = getItems().find(item => fn_xe(item.value, arg2, value.by));
        value7 && (highlightedElement.value = value7.ref, changeHighlight(value7.ref));
      }
    }
    function handleKeydownEnter(arg2) {
      if (highlightedElement.value && highlightedElement.value.isConnected) {
        if (arg2.ctrlKey || arg2.metaKey || arg2.altKey) return;
        arg2.preventDefault(), arg2.stopPropagation(), state3.value || highlightedElement.value.click();
      }
    }
    function handleKeydownTypeAhead(arg2) {
      if (focusable.value) {
        if (state.value = !0, isVirtual.value) virtualKeydownHook.trigger(arg2);else {
          const value7 = arg2.altKey || arg2.ctrlKey || arg2.metaKey;
          if (value7 && arg2.key === "a" && multiple.value) {
            const value8 = getItems(),
              value9 = value8.map(item => item.value);
            modelValue.value = [...value9], arg2.preventDefault();
            const value10 = value8.at(-1);
            value10 && changeHighlight(value10.ref);
          } else if (!value7) {
            const value8 = handleTypeaheadSearch(arg2.key, getItems());
            value8 && changeHighlight(value8);
          }
        }
        setTimeout(() => {
          state.value = !1;
        }, 1);
      }
    }
    function handleCompositionStart() {
      state3.value = !0;
    }
    function handleCompositionEnd() {
      nextTick(() => {
        state3.value = !1;
      });
    }
    function highlightFirstItem() {
      nextTick(() => {
        const keyboardEvent = new KeyboardEvent("keydown", {
          key: "PageUp"
        });
        handleKeydownNavigation(keyboardEvent);
      });
    }
    function handlePointerleave(arg2) {
      const value7 = highlightedElement.value;
      value7?.isConnected && (state2.value = value7), highlightedElement.value = null, value2("leave", arg2);
    }
    function handleEnter(arg2) {
      const customEvent = new CustomEvent("listbox.entryFocus", {
        bubbles: !1,
        cancelable: !0
      });
      if (arg2.currentTarget?.dispatchEvent(customEvent), value2("entryFocus", customEvent), !customEvent.defaultPrevented) if (state2.value) changeHighlight(state2.value);else {
        const value7 = fn()?.[0];
        changeHighlight(value7);
      }
    }
    function fn2(arg2) {
      const value7 = getItems(!0).map(item => item.ref),
        value8 = arg2 === "next" ? value7.at(-1) : value7[0];
      if (!value8) return !1;
      const value9 = Number(value8.getAttribute("aria-posinset")),
        value10 = Number(value8.getAttribute("aria-setsize"));
      return arg2 === "next" ? value9 === value10 : value9 === 1;
    }
    function handleKeydownNavigation(arg2) {
      const value7 = fn_oxe(arg2, orientation.value, dir2.value);
      if (!value7) return;
      let value8 = fn();
      if (highlightedElement.value) {
        if (value7 === "last") value8.reverse();else if (value7 === "prev" || value7 === "next") {
          value7 === "prev" && value8.reverse();
          const value9 = value8.indexOf(highlightedElement.value),
            value10 = loop.value && value9 === value8.length - 1;
          if (value10 && isVirtual.value) {
            if (fn2(value7)) {
              const value11 = value7 === "next" ? value3.HOME : value3.END;
              return virtualKeydownHook.trigger(new KeyboardEvent("keydown", {
                key: value11,
                shiftKey: arg2.shiftKey
              }));
            }
            value8 = [];
          } else value8 = value10 ? value8.slice(0, 1) : value8.slice(value9 + 1);
        }
        fn3(arg2, value8[0]);
      }
      if (value8.length) {
        const value9 = !highlightedElement.value && value7 === "prev" ? value8.length - 1 : 0;
        changeHighlight(value8[value9]);
      }
      if (isVirtual.value) return virtualKeydownHook.trigger(arg2);
    }
    function fn3(arg2, arg3) {
      if (!(isVirtual.value || value.selectionBehavior !== "replace" || !multiple.value || !Array.isArray(modelValue.value) || (arg2.altKey || arg2.ctrlKey || arg2.metaKey) && !arg2.shiftKey) && arg2.shiftKey) {
        const value7 = getItems().filter(item => item.ref.dataset.disabled !== "");
        let value8 = value7.find(item => item.ref === arg3)?.value;
        if (arg2.key === value3.END ? value8 = value7.at(-1)?.value : arg2.key === value3.HOME && (value8 = value7[0]?.value), !value8 || !firstValue.value) return;
        const value9 = fn_Vt(value7.map(item => item.value), firstValue.value, value8);
        modelValue.value = value9;
      }
    }
    async function highlightSelected(event, scroll = !0) {
      if (const_Oo) if (await nextTick(), isVirtual.value) virtualFocusHook.trigger({
        event,
        scroll
      });else {
        const value7 = fn(),
          value8 = value7.find(item => item.dataset.state === "checked"),
          value9 = scroll ? void 0 : !1;
        value8 ? changeHighlight(value8, scroll, value9) : value7.length && changeHighlight(value7[0], scroll, value9);
      }
    }
    let value6 = !1;
    return watch(modelValue, () => {
      if (!state.value) {
        const value7 = value6;
        value6 = !0, nextTick(() => {
          highlightSelected(void 0, value7);
        });
      }
    }, {
      immediate: !0,
      deep: !0
    }), expose({
      highlightedElement,
      highlightItem,
      highlightFirstItem,
      highlightSelected,
      getItems
    }), const_Nt({
      modelValue,
      onValueChange: handleValueChange,
      multiple,
      orientation,
      dir: dir2,
      disabled,
      highlightOnHover,
      loop,
      highlightedElement,
      isVirtual,
      virtualFocusHook,
      virtualKeydownHook,
      virtualHighlightHook,
      by: value.by,
      firstValue,
      selectionBehavior,
      focusable,
      onLeave: handlePointerleave,
      onEnter: handleEnter,
      changeHighlight,
      onKeydownEnter: handleKeydownEnter,
      onKeydownNavigation: handleKeydownNavigation,
      onKeydownTypeAhead: handleKeydownTypeAhead,
      onCompositionStart: handleCompositionStart,
      onCompositionEnd: handleCompositionEnd,
      highlightFirstItem
    }), (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), {
      ref_key: "primitiveElement",
      ref: primitiveElement,
      as: arg.as,
      "as-child": arg.asChild,
      dir: unref(dir2),
      "data-disabled": unref(disabled) ? "" : void 0,
      onPointerleave: handlePointerleave,
      onFocusout: arg3[0] || (arg3[0] = async arg4 => {
        const relatedTarget = arg4.relatedTarget || arg4.target;
        await nextTick(), highlightedElement.value && unref(currentElement) && !unref(currentElement).contains(relatedTarget) && handlePointerleave(arg4);
      })
    }, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default", {
        modelValue: unref(modelValue)
      }), unref(value5) && arg.name ? (openBlock(), createBlock(unref(VisuallyHiddenInput), {
        key: 0,
        name: arg.name,
        value: unref(modelValue),
        disabled: unref(disabled),
        required: arg.required
      }, null, 8, ["name", "value", "disabled", "required"])) : createCommentVNode("v-if", !0)]),
      _: 3
    }, 8, ["as", "as-child", "dir", "data-disabled"]));
  }
});

var ListboxContent = defineComponent({
  __name: "ListboxContent",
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
    const {
        CollectionSlot
      } = fn_ka2(),
      value = const_Be(),
      value2 = fn_v1(!1, 10);
    return (arg2, arg3) => (openBlock(), createBlock(unref(CollectionSlot), null, {
      default: withCtx(() => [createVNode(unref(const_pt), {
        role: "listbox",
        as: arg.as,
        "as-child": arg.asChild,
        tabindex: unref(value).focusable.value ? unref(value).highlightedElement.value ? "-1" : "0" : "-1",
        "aria-orientation": unref(value).orientation.value,
        "aria-multiselectable": !!unref(value).multiple.value,
        "data-orientation": unref(value).orientation.value,
        onMousedown: arg3[0] || (arg3[0] = withModifiers(arg4 => value2.value = !0, ["left"])),
        onFocus: arg3[1] || (arg3[1] = arg4 => {
          unref(value2) || unref(value).onEnter(arg4);
        }),
        onKeydown: [arg3[2] || (arg3[2] = withKeys(arg4 => {
          unref(value).orientation.value === "vertical" && (arg4.key === "ArrowLeft" || arg4.key === "ArrowRight") || unref(value).orientation.value === "horizontal" && (arg4.key === "ArrowUp" || arg4.key === "ArrowDown") || (arg4.preventDefault(), unref(value).focusable.value && unref(value).onKeydownNavigation(arg4));
        }, ["down", "up", "left", "right", "home", "end"])), withKeys(unref(value).onKeydownEnter, ["enter"]), unref(value).onKeydownTypeAhead]
      }, {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 8, ["as", "as-child", "tabindex", "aria-orientation", "aria-multiselectable", "data-orientation", "onKeydown"])]),
      _: 3
    }));
  }
});

var ListboxFilter = defineComponent({
  __name: "ListboxFilter",
  props: {
    modelValue: {
      type: String,
      required: !1
    },
    autoFocus: {
      type: Boolean,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1,
      default: "input"
    }
  },
  emits: ["update:modelValue"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      target = fn_po(value, "modelValue", emit, {
        defaultValue: "",
        passive: value.modelValue === void 0
      }),
      value2 = const_Be(),
      {
        primitiveElement,
        currentElement
      } = fn_Av(),
      computedValue = computed(() => value.disabled || value2.disabled.value || !1),
      ariaActivedescendant = ref();
    watchSyncEffect(() => ariaActivedescendant.value = value2.highlightedElement.value?.id), onMounted(() => {
      value2.focusable.value = !1, setTimeout(() => {
        value.autoFocus && currentElement.value?.focus();
      }, 1);
    }), onUnmounted(() => {
      value2.focusable.value = !0;
    });
    const {
      isComposing,
      shouldDeferInput,
      handleCompositionStart,
      handleCompositionUpdate,
      handleCompositionEnd
    } = fn_We(arg2 => {
      target.value = arg2.target.value, value2.onCompositionEnd(), value2.highlightFirstItem();
    });
    function handleCompositionstart() {
      value2.onCompositionStart(), handleCompositionStart();
    }
    function handleInput(arg2) {
      shouldDeferInput.value || (target.value = arg2.target.value, value2.highlightFirstItem());
    }
    function fn(arg2) {
      isComposing.value || (arg2.preventDefault(), value2.onKeydownNavigation(arg2));
    }
    function fn2(arg2) {
      isComposing.value || value2.onKeydownEnter(arg2);
    }
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), {
      ref_key: "primitiveElement",
      ref: primitiveElement,
      as: arg.as,
      "as-child": arg.asChild,
      value: unref(target),
      disabled: computedValue.value ? "" : void 0,
      "data-disabled": computedValue.value ? "" : void 0,
      "aria-disabled": computedValue.value ?? void 0,
      "aria-activedescendant": ariaActivedescendant.value,
      type: "text",
      onKeydown: [withKeys(fn, ["down", "up", "home", "end"]), withKeys(fn2, ["enter"])],
      onInput: handleInput,
      onCompositionstart: handleCompositionstart,
      onCompositionupdate: unref(handleCompositionUpdate),
      onCompositionend: unref(handleCompositionEnd)
    }, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default", {
        modelValue: unref(target)
      })]),
      _: 3
    }, 8, ["as", "as-child", "value", "disabled", "data-disabled", "aria-disabled", "aria-activedescendant", "onCompositionupdate", "onCompositionend"]));
  }
});

const [const_ja, const_Xt] = fn_zt("ListboxGroup");

var ListboxGroup = defineComponent({
  __name: "ListboxGroup",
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
    const value = arg,
      ariaLabelledby = fn_jn(void 0, "reka-listbox-group");
    return const_Xt({
      id: ariaLabelledby
    }), (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), mergeProps({
      role: "group"
    }, value, {
      "aria-labelledby": unref(ariaLabelledby)
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["aria-labelledby"]));
  }
});

const listboxSelectText = "listbox.select";

const [const_ea, const_ta] = fn_zt("ListboxItem");

var ListboxItem = defineComponent({
  __name: "ListboxItem",
  props: {
    value: {
      type: null,
      required: !0
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1,
      default: "div"
    }
  },
  emits: ["select"],
  setup(value, {
    emit
  }) {
    const value2 = value,
      value3 = emit,
      id = fn_jn(void 0, "reka-listbox-item"),
      {
        CollectionItem
      } = fn_ka2(),
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      value4 = const_Be(),
      computedValue = computed(() => currentElement.value != null && currentElement.value === value4.highlightedElement.value),
      ariaSelected = computed(() => fn_Kt(value4.modelValue.value, value2.value, value4.by)),
      computedValue2 = computed(() => value4.disabled.value || value2.disabled);
    async function fn(arg) {
      value3("select", arg), !arg?.defaultPrevented && !computedValue2.value && arg && (value4.onValueChange(value2.value), value4.changeHighlight(currentElement.value));
    }
    function handleClick(originalEvent) {
      const value5 = {
        originalEvent,
        value: value2.value
      };
      fn_im(listboxSelectText, fn, value5);
    }
    return const_ta({
      isSelected: ariaSelected
    }), (arg, arg2) => (openBlock(), createBlock(unref(CollectionItem), {
      value: value.value
    }, {
      default: withCtx(() => [withMemo([computedValue.value, ariaSelected.value, computedValue2.value, unref(value4).focusable.value, ...Object.entries(arg.$attrs).flat()], () => createVNode(unref(const_pt), mergeProps({
        id: unref(id)
      }, arg.$attrs, {
        ref: unref(forwardRef),
        role: "option",
        tabindex: unref(value4).focusable.value ? computedValue.value ? "0" : "-1" : -1,
        "aria-selected": ariaSelected.value,
        as: value.as,
        "as-child": value.asChild,
        disabled: computedValue2.value ? "" : void 0,
        "data-disabled": computedValue2.value ? "" : void 0,
        "data-highlighted": computedValue.value ? "" : void 0,
        "data-state": ariaSelected.value ? "checked" : "unchecked",
        onClick: handleClick,
        onKeydown: withKeys(withModifiers(handleClick, ["prevent"]), ["space"]),
        onPointermove: arg2[0] || (arg2[0] = () => {
          unref(value4).highlightedElement.value !== unref(currentElement) && unref(value4).highlightOnHover.value && unref(value4).changeHighlight(unref(currentElement), !1, !1);
        })
      }), {
        default: withCtx(() => [renderSlot(arg.$slots, "default", {
          selected: ariaSelected.value
        })]),
        _: 3
      }, 16, ["id", "tabindex", "aria-selected", "as", "as-child", "disabled", "data-disabled", "data-highlighted", "data-state", "onKeydown"]), arg2, 1)]),
      _: 3
    }, 8, ["value"]));
  }
});

var ListboxItemIndicator = defineComponent({
  __name: "ListboxItemIndicator",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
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
    const {
        forwardRef
      } = fn_He2(),
      value = const_ea();
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_Os), {
      present: arg.forceMount || unref(value).isSelected.value
    }, {
      default: withCtx(() => [createVNode(unref(const_pt), {
        ref: unref(forwardRef),
        "aria-hidden": "true",
        "data-state": unref(value).isSelected.value ? "checked" : "unchecked",
        as: arg.as,
        "as-child": arg.asChild
      }, {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 8, ["data-state", "as", "as-child"])]),
      _: 3
    }, 8, ["present"]));
  }
});

function fn_ia(arg) {
  const state = ref("inline"),
    state2 = ref(!1),
    state3 = ref(),
    suppressHighlightScroll = computed(() => state.value === "popper" && !state2.value);
  let value;
  const_ze({
    suppressHighlightScroll,
    onHighlightScrollRequest(arg2) {
      value = arg2;
    }
  });
  function handleContentPositionChange(value2, value3) {
    (state3.value !== value2 || state.value !== value3) && (state2.value = !1, value = void 0), state3.value = value2, state.value = value3;
  }
  function handleContentPlaced(arg2) {
    if (state3.value !== arg2 || state.value !== "popper" || state2.value) return;
    state2.value = !0;
    const value2 = value;
    value = void 0, arg.value && value2?.();
  }
  function handleContentUnmount(arg2) {
    state3.value === arg2 && (state3.value = void 0, state.value = "inline", state2.value = !1, value = void 0);
  }
  return {
    onContentPositionChange: handleContentPositionChange,
    onContentPlaced: handleContentPlaced,
    onContentUnmount: handleContentUnmount
  };
}

const [const_re, const_sa] = fn_zt("ComboboxRoot");

export var ComboboxRoot = defineComponent({
  __name: "ComboboxRoot",
  props: {
    open: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    defaultOpen: {
      type: Boolean,
      required: !1
    },
    resetSearchTermOnBlur: {
      type: Boolean,
      required: !1,
      default: !0
    },
    resetSearchTermOnSelect: {
      type: Boolean,
      required: !1,
      default: !0
    },
    openOnFocus: {
      type: Boolean,
      required: !1,
      default: !1
    },
    openOnClick: {
      type: Boolean,
      required: !1,
      default: !1
    },
    ignoreFilter: {
      type: Boolean,
      required: !1
    },
    resetModelValueOnClear: {
      type: Boolean,
      required: !1,
      default: !1
    },
    unmountOnHide: {
      type: Boolean,
      required: !1,
      default: !0
    },
    modelValue: {
      type: null,
      required: !1
    },
    defaultValue: {
      type: null,
      required: !1
    },
    multiple: {
      type: Boolean,
      required: !1
    },
    dir: {
      type: String,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    highlightOnHover: {
      type: Boolean,
      required: !1,
      default: !0
    },
    loop: {
      type: Boolean,
      required: !1
    },
    by: {
      type: [String, Function],
      required: !1
    },
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1
    },
    name: {
      type: String,
      required: !1
    },
    required: {
      type: Boolean,
      required: !1
    }
  },
  emits: ["update:modelValue", "highlight", "update:open"],
  setup(arg, {
    expose,
    emit
  }) {
    const value = arg,
      value2 = emit,
      {
        primitiveElement,
        currentElement
      } = fn_Av(),
      {
        multiple,
        disabled,
        ignoreFilter,
        resetSearchTermOnSelect,
        openOnFocus,
        openOnClick,
        dir,
        resetModelValueOnClear,
        highlightOnHover,
        loop,
        unmountOnHide
      } = toRefs(value),
      dir2 = fn_Pl(dir),
      modelValue = fn_po(value, "modelValue", value2, {
        defaultValue: value.defaultValue ?? (multiple.value ? [] : void 0),
        passive: value.modelValue === void 0,
        deep: !0
      }),
      open = fn_po(value, "open", value2, {
        defaultValue: value.defaultOpen,
        passive: value.open === void 0
      });
    async function handleOpenChange(value5) {
      open.value = value5, filterSearch.value = "", value5 ? (await nextTick(), primitiveElement.value?.highlightSelected(), isUserInputted.value = !0, inputElement.value?.focus()) : (isUserInputted.value = !1, setTimeout(() => {
        !value5 && value.resetSearchTermOnBlur && value3.trigger();
      }, 1));
    }
    const value3 = fn_A72(),
      isUserInputted = ref(!1),
      isVirtual = ref(!1),
      inputElement = ref(),
      triggerElement = ref(),
      highlightedElement = computed(() => primitiveElement.value?.highlightedElement ?? void 0),
      value4 = fn_ia(open),
      allItems = ref(new Map()),
      allGroups = ref(new Map()),
      {
        contains
      } = fn_Dt({
        sensitivity: "base"
      }),
      filterSearch = ref(""),
      filterState = computed(arg2 => {
        if (!filterSearch.value || value.ignoreFilter || isVirtual.value) return {
          count: allItems.value.size,
          items: arg2?.items ?? new Map(),
          groups: arg2?.groups ?? new Set(allGroups.value.keys())
        };
        let count = 0;
        const map = new Map(),
          set = new Set();
        for (const [allItem, allItem2] of allItems.value) {
          const value5 = contains(allItem2, filterSearch.value);
          map.set(allItem, value5 ? 1 : 0), value5 && count++;
        }
        for (const [allGroup, allGroup2] of allGroups.value) for (const item of allGroup2) if (map.get(item) > 0) {
          set.add(allGroup);
          break;
        }
        return {
          count,
          items: map,
          groups: set
        };
      }),
      currentInstance = getCurrentInstance();
    return onMounted(() => {
      currentInstance?.exposed && (currentInstance.exposed.highlightItem = primitiveElement.value?.highlightItem, currentInstance.exposed.highlightFirstItem = primitiveElement.value?.highlightFirstItem, currentInstance.exposed.highlightSelected = primitiveElement.value?.highlightSelected);
    }), expose({
      filtered: filterState,
      highlightedElement,
      highlightItem: primitiveElement.value?.highlightItem,
      highlightFirstItem: primitiveElement.value?.highlightFirstItem,
      highlightSelected: primitiveElement.value?.highlightSelected
    }), const_sa({
      modelValue,
      multiple,
      disabled,
      open,
      onOpenChange: handleOpenChange,
      ...value4,
      contentId: "",
      isUserInputted,
      isVirtual,
      inputElement,
      highlightedElement,
      onInputElementChange: value5 => inputElement.value = value5,
      triggerElement,
      onTriggerElementChange: value5 => triggerElement.value = value5,
      parentElement: currentElement,
      resetSearchTermOnSelect,
      onResetSearchTerm: value3.on,
      allItems,
      allGroups,
      filterSearch,
      filterState,
      ignoreFilter,
      openOnFocus,
      openOnClick,
      resetModelValueOnClear,
      unmountOnHide
    }), (arg2, arg3) => (openBlock(), createBlock(unref(PopperRoot), null, {
      default: withCtx(() => [createVNode(unref(ListboxRoot), mergeProps({
        ref_key: "primitiveElement",
        ref: primitiveElement
      }, arg2.$attrs, {
        modelValue: unref(modelValue),
        "onUpdate:modelValue": arg3[0] || (arg3[0] = value5 => isRef(modelValue) ? modelValue.value = value5 : null),
        style: {
          pointerEvents: unref(open) ? "auto" : void 0
        },
        as: arg.as,
        "as-child": arg.asChild,
        dir: unref(dir2),
        multiple: unref(multiple),
        name: arg.name,
        required: arg.required,
        disabled: unref(disabled),
        "highlight-on-hover": unref(highlightOnHover),
        loop: unref(loop),
        by: value.by,
        onHighlight: arg3[1] || (arg3[1] = arg4 => value2("highlight", arg4))
      }), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default", {
          open: unref(open),
          modelValue: unref(modelValue)
        })]),
        _: 3
      }, 16, ["modelValue", "style", "as", "as-child", "dir", "multiple", "name", "required", "disabled", "highlight-on-hover", "loop", "by"])]),
      _: 3
    }));
  }
});

export var ComboboxAnchor = defineComponent({
  __name: "ComboboxAnchor",
  props: {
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
  setup(arg) {
    const {
      forwardRef
    } = fn_He2();
    return (arg2, arg3) => (openBlock(), createBlock(unref(PopperAnchor), {
      "as-child": "",
      reference: arg.reference
    }, {
      default: withCtx(() => [createVNode(unref(const_pt), mergeProps({
        ref: unref(forwardRef),
        "as-child": arg.asChild,
        as: arg.as
      }, arg2.$attrs), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16, ["as-child", "as"])]),
      _: 3
    }, 8, ["reference"]));
  }
});

const [const_Qa, const_ca] = fn_zt("ComboboxContent");

var ComboboxContentImpl = defineComponent({
  __name: "ComboboxContentImpl",
  props: {
    position: {
      type: String,
      required: !1,
      default: "inline"
    },
    bodyLock: {
      type: Boolean,
      required: !1
    },
    hideWhenEmpty: {
      type: Boolean,
      required: !1
    },
    memoDependencies: {
      type: Array,
      required: !1
    },
    side: {
      type: null,
      required: !1
    },
    sideOffset: {
      type: Number,
      required: !1
    },
    sideFlip: {
      type: Boolean,
      required: !1
    },
    align: {
      type: null,
      required: !1
    },
    alignOffset: {
      type: Number,
      required: !1
    },
    alignFlip: {
      type: Boolean,
      required: !1
    },
    avoidCollisions: {
      type: Boolean,
      required: !1
    },
    collisionBoundary: {
      type: null,
      required: !1
    },
    collisionPadding: {
      type: [Number, Object],
      required: !1
    },
    arrowPadding: {
      type: Number,
      required: !1
    },
    hideShiftedArrow: {
      type: Boolean,
      required: !1
    },
    sticky: {
      type: String,
      required: !1
    },
    hideWhenDetached: {
      type: Boolean,
      required: !1
    },
    positionStrategy: {
      type: String,
      required: !1
    },
    updatePositionStrategy: {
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
    dir: {
      type: String,
      required: !1
    },
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1
    },
    disableOutsidePointerEvents: {
      type: Boolean,
      required: !1
    },
    present: {
      type: Boolean,
      required: !1,
      default: !0
    }
  },
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      {
        position
      } = toRefs(value),
      value3 = const_re(),
      value4 = Symbol("ComboboxContent");
    watch(position, arg2 => value3.onContentPositionChange(value4, arg2), {
      immediate: !0
    });
    const computedValue = computed(() => value3.ignoreFilter.value ? value3.allItems.value.size === 0 : value3.filterState.value.count === 0),
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      value5 = fn_tu(value.present && value.bodyLock);
    watch([() => value.present, () => value.bodyLock], ([arg2, arg3]) => value5.value = arg2 && arg3), fn_lm();
    const computedValue2 = computed(() => value.present ? value3.parentElement.value : void 0);
    fn_nu(computedValue2);
    const computedValue3 = computed(() => {
        if (value.position === "popper") {
          const {
            present,
            ...value9
          } = value;
          return value9;
        } else return {};
      }),
      value6 = fn_wa2(computedValue3),
      value7 = {
        boxSizing: "border-box",
        "--reka-combobox-content-transform-origin": "var(--reka-popper-transform-origin)",
        "--reka-combobox-content-available-width": "var(--reka-popper-available-width)",
        "--reka-combobox-content-available-height": "var(--reka-popper-available-height)",
        "--reka-combobox-trigger-width": "var(--reka-popper-anchor-width)",
        "--reka-combobox-trigger-height": "var(--reka-popper-anchor-height)"
      };
    const_ca({
      position
    });
    const state = ref(!1);
    onMounted(() => {
      value3.inputElement.value && (state.value = currentElement.value.contains(value3.inputElement.value), value.present && state.value && value3.inputElement.value.focus());
    }), watch(() => value.present, async (arg2, arg3) => {
      if (arg2 || !arg3) return;
      const value9 = fn_en();
      !value9 || !currentElement.value.contains(value9) || (await nextTick(), value3.triggerElement.value?.focus());
    }), onUnmounted(() => {
      value3.onContentUnmount(value4);
      const value9 = fn_en();
      state.value && (!value9 || value9 === document.body) && value3.triggerElement.value?.focus();
    });
    function fn(arg2) {
      if (value3.parentElement.value?.contains(arg2)) return !0;
      const control = (arg2 instanceof Element ? arg2.closest("label") : null)?.control;
      return !!control && !!value3.parentElement.value?.contains(control);
    }
    const value8 = {
      placed: () => value3.onContentPlaced(value4)
    };
    return (arg2, arg3) => (openBlock(), createBlock(unref(ListboxContent), {
      "as-child": ""
    }, {
      default: withCtx(() => [createVNode(unref(FocusScope), {
        "as-child": "",
        present: value.present,
        onMountAutoFocus: arg3[5] || (arg3[5] = withModifiers(() => {}, ["prevent"])),
        onUnmountAutoFocus: arg3[6] || (arg3[6] = withModifiers(() => {}, ["prevent"]))
      }, {
        default: withCtx(() => [createVNode(unref(DismissableLayer), {
          "as-child": "",
          present: value.present,
          "disable-outside-pointer-events": arg.disableOutsidePointerEvents,
          onDismiss: arg3[0] || (arg3[0] = arg4 => unref(value3).onOpenChange(!1)),
          onFocusOutside: arg3[1] || (arg3[1] = arg4 => {
            fn(arg4.target) && arg4.preventDefault(), value2("focusOutside", arg4);
          }),
          onInteractOutside: arg3[2] || (arg3[2] = arg4 => value2("interactOutside", arg4)),
          onEscapeKeyDown: arg3[3] || (arg3[3] = arg4 => value2("escapeKeyDown", arg4)),
          onPointerDownOutside: arg3[4] || (arg3[4] = arg4 => {
            fn(arg4.target) && arg4.preventDefault(), value2("pointerDownOutside", arg4);
          })
        }, {
          default: withCtx(() => [(openBlock(), createBlock(resolveDynamicComponent(unref(position) === "popper" ? unref(PopperContent) : unref(const_pt)), mergeProps({
            ...arg2.$attrs,
            ...unref(value6)
          }, {
            id: unref(value3).contentId,
            ref: unref(forwardRef),
            "memo-dependencies": unref(position) === "popper" ? [unref(value3).filterSearch.value, unref(value3).filterState.value] : void 0,
            "data-state": unref(value3).open.value ? "open" : "closed",
            "data-empty": computedValue.value ? "" : void 0,
            style: {
              display: value.hideWhenEmpty && computedValue.value ? "none" : "flex",
              flexDirection: "column",
              outline: "none",
              ...(unref(position) === "popper" ? value7 : {})
            }
          }, toHandlers(unref(position) === "popper" ? value8 : {})), {
            default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
            _: 3
          }, 16, ["id", "memo-dependencies", "data-state", "data-empty", "style"]))]),
          _: 3
        }, 8, ["present", "disable-outside-pointer-events"])]),
        _: 3
      }, 8, ["present"])]),
      _: 3
    }));
  }
});

export var ComboboxContent = defineComponent({
  __name: "ComboboxContent",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
    },
    position: {
      type: String,
      required: !1
    },
    bodyLock: {
      type: Boolean,
      required: !1
    },
    hideWhenEmpty: {
      type: Boolean,
      required: !1
    },
    memoDependencies: {
      type: Array,
      required: !1
    },
    side: {
      type: null,
      required: !1
    },
    sideOffset: {
      type: Number,
      required: !1
    },
    sideFlip: {
      type: Boolean,
      required: !1
    },
    align: {
      type: null,
      required: !1
    },
    alignOffset: {
      type: Number,
      required: !1
    },
    alignFlip: {
      type: Boolean,
      required: !1
    },
    avoidCollisions: {
      type: Boolean,
      required: !1
    },
    collisionBoundary: {
      type: null,
      required: !1
    },
    collisionPadding: {
      type: [Number, Object],
      required: !1
    },
    arrowPadding: {
      type: Number,
      required: !1
    },
    hideShiftedArrow: {
      type: Boolean,
      required: !1
    },
    sticky: {
      type: String,
      required: !1
    },
    hideWhenDetached: {
      type: Boolean,
      required: !1
    },
    positionStrategy: {
      type: String,
      required: !1
    },
    updatePositionStrategy: {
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
    dir: {
      type: String,
      required: !1
    },
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1
    },
    disableOutsidePointerEvents: {
      type: Boolean,
      required: !1
    }
  },
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside"],
  setup(arg, {
    emit
  }) {
    const value = fn_to(arg, emit),
      {
        forwardRef
      } = fn_He2(),
      value2 = const_re();
    return value2.contentId ||= fn_jn(void 0, "reka-combobox-content"), (arg2, arg3) => (openBlock(), createBlock(unref(const_Os), {
      present: arg.forceMount || unref(value2).open.value,
      "force-mount": arg.forceMount || !unref(value2).unmountOnHide.value
    }, {
      default: withCtx(({
        present
      }) => [withDirectives(createVNode(ComboboxContentImpl, mergeProps({
        ...unref(value),
        ...arg2.$attrs
      }, {
        ref: unref(forwardRef),
        present: unref(value2).unmountOnHide.value || present
      }), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16, ["present"]), [[vShow, unref(value2).unmountOnHide.value || present]])]),
      _: 3
    }, 8, ["present", "force-mount"]));
  }
});

const [const_je, const_ha] = fn_zt("ComboboxGroup");

export var ComboboxGroup = defineComponent({
  __name: "ComboboxGroup",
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
    const value = arg,
      id = fn_jn(void 0, "reka-combobox-group"),
      value2 = const_re(),
      computedValue = computed(() => value2.ignoreFilter.value ? !0 : value2.filterSearch.value ? value2.filterState.value.groups.has(id) : !0),
      value3 = const_ha({
        id,
        labelId: ""
      });
    return onMounted(() => {
      value2.allGroups.value.has(id) || value2.allGroups.value.set(id, new Set());
    }), onUnmounted(() => {
      value2.allGroups.value.delete(id);
    }), (arg2, arg3) => (openBlock(), createBlock(unref(ListboxGroup), mergeProps({
      id: unref(id),
      "aria-labelledby": unref(value3).labelId
    }, value, {
      hidden: computedValue.value ? void 0 : !0
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["id", "aria-labelledby", "hidden"]));
  }
});

export var ComboboxInput = defineComponent({
  __name: "ComboboxInput",
  props: {
    displayValue: {
      type: Function,
      required: !1
    },
    modelValue: {
      type: String,
      required: !1
    },
    autoFocus: {
      type: Boolean,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1,
      default: "input"
    }
  },
  emits: ["update:modelValue"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      value3 = const_re(),
      value4 = const_Be(),
      {
        primitiveElement,
        currentElement
      } = fn_Av(),
      modelValue = fn_po(value, "modelValue", value2, {
        passive: value.modelValue === void 0
      });
    onMounted(() => {
      currentElement.value && value3.onInputElementChange(currentElement.value);
    });
    const {
      isComposing,
      shouldDeferInput,
      handleCompositionStart,
      handleCompositionUpdate,
      handleCompositionEnd
    } = fn_We(arg2 => {
      const target = arg2.target;
      target && fn2(target.value);
    });
    function fn(arg2) {
      isComposing.value || (arg2.preventDefault(), value3.open.value || value3.onOpenChange(!0));
    }
    function fn2(value5) {
      value3.open.value ? value3.filterSearch.value = value5 : (value3.onOpenChange(!0), nextTick(() => {
        value5 && (value3.filterSearch.value = value5, value4.highlightFirstItem());
      }));
    }
    function handleInput(arg2) {
      shouldDeferInput.value || fn2(arg2.target.value);
    }
    function handleFocus() {
      value3.openOnFocus.value && !value3.open.value && value3.onOpenChange(!0);
    }
    function handleBlur(arg2) {
      if (!value3.open.value) return;
      const relatedTarget = arg2.relatedTarget;
      if (!relatedTarget) return;
      const value5 = value3.parentElement.value?.contains(relatedTarget),
        value6 = document.getElementById(value3.contentId)?.contains(relatedTarget);
      !value5 && !value6 && requestAnimationFrame(() => {
        if (!value3.open.value) return;
        const activeElement = document.activeElement;
        !value3.parentElement.value?.contains(activeElement) && !document.getElementById(value3.contentId)?.contains(activeElement) && value3.onOpenChange(!1);
      });
    }
    function handleClick() {
      value3.openOnClick.value && !value3.open.value && value3.onOpenChange(!0);
    }
    function fn3() {
      const modelValue2 = value3.modelValue.value;
      value.displayValue ? modelValue.value = value.displayValue(modelValue2) : !value3.multiple.value && modelValue2 && !Array.isArray(modelValue2) && typeof modelValue2 != "object" ? modelValue.value = modelValue2.toString() : modelValue.value = "", nextTick(() => {
        modelValue.value = modelValue.value;
      });
    }
    return value3.onResetSearchTerm(() => {
      fn3();
    }), watch(value3.modelValue, async () => {
      !value3.isUserInputted.value && value3.resetSearchTermOnSelect.value && fn3();
    }, {
      immediate: !0,
      deep: !0
    }), watch(value3.filterState, (arg2, arg3) => {
      !value3.isVirtual.value && arg3.count === 0 && value4.highlightFirstItem();
    }), (arg2, arg3) => (openBlock(), createBlock(unref(ListboxFilter), {
      ref_key: "primitiveElement",
      ref: primitiveElement,
      modelValue: unref(modelValue),
      "onUpdate:modelValue": arg3[0] || (arg3[0] = value5 => isRef(modelValue) ? modelValue.value = value5 : null),
      as: arg.as,
      "as-child": arg.asChild,
      "auto-focus": arg.autoFocus,
      disabled: arg.disabled,
      "aria-expanded": unref(value3).open.value,
      "aria-controls": unref(value3).contentId,
      "aria-autocomplete": "list",
      role: "combobox",
      autocomplete: "off",
      onClick: handleClick,
      onInput: handleInput,
      onKeydown: withKeys(fn, ["down", "up"]),
      onFocus: handleFocus,
      onBlur: handleBlur,
      onCompositionstart: unref(handleCompositionStart),
      onCompositionupdate: unref(handleCompositionUpdate),
      onCompositionend: unref(handleCompositionEnd)
    }, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 8, ["modelValue", "as", "as-child", "auto-focus", "disabled", "aria-expanded", "aria-controls", "onCompositionstart", "onCompositionupdate", "onCompositionend"]));
  }
});

export var ComboboxItem = defineComponent({
  __name: "ComboboxItem",
  props: {
    textValue: {
      type: String,
      required: !1
    },
    value: {
      type: null,
      required: !0
    },
    disabled: {
      type: Boolean,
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
  emits: ["select"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      id = fn_jn(void 0, "reka-combobox-item"),
      value3 = const_re(),
      value4 = const_je(null),
      {
        primitiveElement,
        currentElement
      } = fn_Av();
    if (value.value === "") throw new Error("A <ComboboxItem /> must have a value prop that is not an empty string. This is because the Combobox value can be set to an empty string to clear the selection and show the placeholder.");
    const computedValue = computed(() => {
      if (value3.isVirtual.value || value3.ignoreFilter.value || !value3.filterSearch.value) return !0;
      {
        const value5 = value3.filterState.value.items.get(id);
        return value5 === void 0 ? !0 : value5 > 0;
      }
    });
    return onMounted(() => {
      value3.allItems.value.set(id, value.textValue || currentElement.value.textContent || currentElement.value.innerText);
      const id2 = value4?.id;
      id2 && (value3.allGroups.value.has(id2) ? value3.allGroups.value.get(id2)?.add(id) : value3.allGroups.value.set(id2, new Set([id])));
    }), onUnmounted(() => {
      value3.allItems.value.delete(id);
    }), (arg2, arg3) => computedValue.value ? withMemo([computedValue.value, unref(value3).filterSearch.value, unref(value3).disabled.value, arg.disabled, value.value, value.as, value.asChild, ...Object.values(arg2.$attrs)], () => (openBlock(), createBlock(unref(ListboxItem), mergeProps({
      key: 0
    }, value, {
      id: unref(id),
      ref_key: "primitiveElement",
      ref: primitiveElement,
      disabled: unref(value3).disabled.value || arg.disabled,
      onSelect: arg3[0] || (arg3[0] = arg4 => {
        value2("select", arg4), !arg4.defaultPrevented && (!unref(value3).multiple.value && !arg.disabled && !unref(value3).disabled.value ? (arg4.preventDefault(), unref(value3).onOpenChange(!1), unref(value3).modelValue.value = value.value) : unref(value3).multiple.value && unref(value3).inputElement.value?.focus());
      })
    }), {
      default: withCtx(arg4 => [renderSlot(arg2.$slots, "default", normalizeProps(guardReactiveProps(arg4)), () => [createTextVNode(toDisplayString(arg.value), 1)])]),
      _: 3
    }, 16, ["id", "disabled"])), arg3, 1) : createCommentVNode("v-if", !0);
  }
});

export var ComboboxItemIndicator = defineComponent({
  __name: "ComboboxItemIndicator",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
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
    const value = arg;
    return (arg2, arg3) => (openBlock(), createBlock(unref(ListboxItemIndicator), normalizeProps(guardReactiveProps(value)), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var ComboboxLabel = defineComponent({
  __name: "ComboboxLabel",
  props: {
    for: {
      type: String,
      required: !1
    },
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1,
      default: "div"
    }
  },
  setup(arg) {
    const value = arg;
    fn_He2();
    const value2 = const_je({
      id: "",
      labelId: ""
    });
    return value2.labelId ||= fn_jn(void 0, "reka-combobox-group-label"), (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), mergeProps(value, {
      id: unref(value2).labelId
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["id"]));
  }
});

export var ComboboxPortal = defineComponent({
  __name: "ComboboxPortal",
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
    return (arg2, arg3) => (openBlock(), createBlock(unref(Teleport2), normalizeProps(guardReactiveProps(value)), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var ComboboxSeparator = defineComponent({
  __name: "ComboboxSeparator",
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
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), mergeProps(value, {
      "aria-hidden": "true"
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var ComboboxTrigger = defineComponent({
  __name: "ComboboxTrigger",
  props: {
    disabled: {
      type: Boolean,
      required: !1
    },
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1,
      default: "button"
    }
  },
  setup(arg) {
    const value = arg,
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      value2 = const_re(),
      disabled = computed(() => value.disabled || value2.disabled.value || !1);
    return onMounted(() => {
      currentElement.value && value2.onTriggerElementChange(currentElement.value);
    }), (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), mergeProps(value, {
      ref: unref(forwardRef),
      type: arg.as === "button" ? "button" : void 0,
      tabindex: "-1",
      "aria-label": "Show popup",
      "aria-haspopup": "listbox",
      "aria-expanded": unref(value2).open.value,
      "aria-controls": unref(value2).contentId,
      "data-state": unref(value2).open.value ? "open" : "closed",
      disabled: disabled.value,
      "data-disabled": disabled.value ? "" : void 0,
      "aria-disabled": disabled.value ?? void 0,
      onClick: arg3[0] || (arg3[0] = arg4 => unref(value2).onOpenChange(!unref(value2).open.value))
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["type", "aria-expanded", "aria-controls", "data-state", "disabled", "data-disabled", "aria-disabled"]));
  }
});

export var ComboboxViewport = defineComponent({
  __name: "ComboboxViewport",
  props: {
    nonce: {
      type: String,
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
  setup(arg) {
    const value = arg,
      {
        forwardRef
      } = fn_He2(),
      {
        nonce
      } = toRefs(value),
      nonce2 = fn_PU(nonce),
      value2 = const_re();
    return (arg2, arg3) => (openBlock(), createElementBlock(Fragment, null, [createVNode(unref(const_pt), mergeProps({
      ...arg2.$attrs,
      ...value
    }, {
      ref: unref(forwardRef),
      "data-reka-combobox-viewport": "",
      role: "presentation",
      style: {
        position: "relative",
        flex: unref(value2).isVirtual.value ? void 0 : 1,
        overflow: "auto"
      }
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["style"]), createVNode(unref(const_pt), {
      as: "style",
      nonce: unref(nonce2)
    }, {
      default: withCtx(() => [...(arg3[0] || (arg3[0] = [createTextVNode(" /* Hide scrollbars cross-browser and enable momentum scroll for touch devices */ [data-reka-combobox-viewport] { scrollbar-width:none; -ms-overflow-style: none; -webkit-overflow-scrolling: touch; } [data-reka-combobox-viewport]::-webkit-scrollbar { display: none; } ", -1)]))]),
      _: 1
    }, 8, ["nonce"])], 64));
  }
});
