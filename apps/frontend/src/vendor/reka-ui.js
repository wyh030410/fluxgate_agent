import { Comment, Fragment, Teleport, camelize, cloneVNode, computed, createBlock, createCommentVNode, createElementBlock, createElementVNode, createTextVNode, createVNode, customRef, defineComponent, effectScope, getCurrentInstance, getCurrentScope, guardReactiveProps, h, inject, isRef, markRaw, mergeDefaults, mergeProps, nextTick, normalizeClass, normalizeProps, normalizeStyle, onBeforeUnmount, onMounted, onScopeDispose, onUnmounted, onUpdated, openBlock, provide, reactive, ref, renderList, renderSlot, resolveDynamicComponent, shallowReadonly, shallowRef, toDisplayString, toHandlerKey, toHandlers, toRef, toRefs, toValue, triggerRef, unref, useAttrs, useId, vShow, watch, watchEffect, watchPostEffect, withCtx, withDirectives, withKeys, withMemo, withModifiers } from "vue";
import { const_Bd } from "@/vendor/nuxt.js";

function fn_wv(arg) {
  return typeof arg == "string" ? `'${arg}'` : new const_x7().serialize(arg);
}

const const_x7 = function () {
  class value {
    #e = new Map();
    compare(arg, arg2) {
      const value2 = typeof arg,
        value3 = typeof arg2;
      return value2 === "string" && value3 === "string" ? arg.localeCompare(arg2) : value2 === "number" && value3 === "number" ? arg - arg2 : String.prototype.localeCompare.call(this.serialize(arg, !0), this.serialize(arg2, !0));
    }
    serialize(arg, arg2) {
      if (arg === null) return "null";
      switch (typeof arg) {
        case "string":
          return arg2 ? arg : `'${arg}'`;
        case "bigint":
          return `${arg}n`;
        case "object":
          return this.$object(arg);
        case "function":
          return this.$function(arg);
      }
      return String(arg);
    }
    serializeObject(arg) {
      const value2 = Object.prototype.toString.call(arg);
      if (value2 !== "[object Object]") return this.serializeBuiltInType(value2.length < 10 ? `unknown:${value2}` : value2.slice(8, -1), arg);
      const constructor = arg.constructor,
        value3 = constructor === Object || constructor === void 0 ? "" : constructor.name;
      if (value3 !== "" && globalThis[value3] === constructor) return this.serializeBuiltInType(value3, arg);
      if (typeof arg.toJSON == "function") {
        const jSON = arg.toJSON();
        return value3 + (jSON !== null && typeof jSON == "object" ? this.$object(jSON) : `(${this.serialize(jSON)})`);
      }
      return this.serializeObjectEntries(value3, Object.entries(arg));
    }
    serializeBuiltInType(arg, arg2) {
      const value2 = this["$" + arg];
      if (value2) return value2.call(this, arg2);
      if (typeof arg2?.entries == "function") return this.serializeObjectEntries(arg, arg2.entries());
      throw new Error(`Cannot serialize ${arg}`);
    }
    serializeObjectEntries(arg, arg2) {
      const value2 = Array.from(arg2).sort((value4, value5) => this.compare(value4[0], value5[0]));
      let value3 = `${arg}{`;
      for (let count = 0; count < value2.length; count++) {
        const [value4, value5] = value2[count];
        value3 += `${this.serialize(value4, !0)}:${this.serialize(value5)}`, count < value2.length - 1 && (value3 += ",");
      }
      return value3 + "}";
    }
    $object(arg) {
      let value2 = this.#e.get(arg);
      return value2 === void 0 && (this.#e.set(arg, `#${this.#e.size}`), value2 = this.serializeObject(arg), this.#e.set(arg, value2)), value2;
    }
    $function(arg) {
      const value2 = Function.prototype.toString.call(arg);
      return value2.slice(-15) === "[native code] }" ? `${arg.name || ""}()[native]` : `${arg.name}(${arg.length})${value2.replace(/\s*\n\s*/g, "")}`;
    }
    $Array(arg) {
      let value2 = "[";
      for (let count = 0; count < arg.length; count++) value2 += this.serialize(arg[count]), count < arg.length - 1 && (value2 += ",");
      return value2 + "]";
    }
    $Date(arg) {
      try {
        return `Date(${arg.toISOString()})`;
      } catch {
        return "Date(null)";
      }
    }
    $ArrayBuffer(arg) {
      return `ArrayBuffer[${new Uint8Array(arg).join(",")}]`;
    }
    $Set(arg) {
      return `Set${this.$Array(Array.from(arg).sort((value2, value3) => this.compare(value2, value3)))}`;
    }
    $Map(arg) {
      return this.serializeObjectEntries("Map", arg.entries());
    }
  }
  for (const item of ["Error", "RegExp", "URL"]) value.prototype["$" + item] = function (arg) {
    return `${item}(${arg})`;
  };
  for (const item of ["Int8Array", "Uint8Array", "Uint8ClampedArray", "Int16Array", "Uint16Array", "Int32Array", "Uint32Array", "Float32Array", "Float64Array"]) value.prototype["$" + item] = function (arg) {
    return `${item}[${arg.join(",")}]`;
  };
  for (const item of ["BigInt64Array", "BigUint64Array"]) value.prototype["$" + item] = function (arg) {
    return `${item}[${arg.join("n,")}${arg.length > 0 ? "n" : ""}]`;
  };
  return value;
}();

export function fn_E72(arg, arg2) {
  return arg === arg2 || fn_wv(arg) === fn_wv(arg2);
}

function fn_kv(arg, arg2 = Number.NEGATIVE_INFINITY, arg3 = Number.POSITIVE_INFINITY) {
  return Math.min(arg3, Math.max(arg2, arg));
}

export function fn_zt(arg, arg2) {
  const value = typeof arg == "string" && !arg2 ? `${arg}Context` : arg2,
    value2 = Symbol(value);
  return [arg3 => {
    const value3 = inject(value2, arg3);
    if (value3 || value3 === null) return value3;
    throw new Error(`Injection \`${value2.toString()}\` not found. Component must be used within ${Array.isArray(arg) ? `one of the following components: ${arg.join(", ")}` : `\`${arg}\``}`);
  }, arg3 => (provide(value2, arg3), arg3)];
}

export function fn_en() {
  let activeElement = document.activeElement;
  if (activeElement == null) return null;
  for (; activeElement != null && activeElement.shadowRoot != null && activeElement.shadowRoot.activeElement != null;) activeElement = activeElement.shadowRoot.activeElement;
  return activeElement;
}

export function fn_im(arg, arg2, detail2) {
  const target = detail2.originalEvent.target,
    customEvent = new CustomEvent(arg, {
      bubbles: !1,
      cancelable: !0,
      detail: detail2
    });
  arg2 && target.addEventListener(arg, arg2, {
    once: !0
  }), target.dispatchEvent(customEvent);
}

function fn_Sv(arg) {
  return arg == null;
}

function fn_ar(arg, arg2) {
  return getCurrentScope() ? (onScopeDispose(arg, arg2), !0) : !1;
}

export function fn_A72() {
  const set25 = new Set(),
    off = arg => {
      set25.delete(arg);
    };
  return {
    on: arg => {
      set25.add(arg);
      const off2 = () => off(arg);
      return fn_ar(off2), {
        off: off2
      };
    },
    off,
    trigger: (...arg) => Promise.all(Array.from(set25).map(item => item(...arg))),
    clear: () => {
      set25.clear();
    }
  };
}

function fn_I7(arg) {
  let value = !1,
    value2;
  const value3 = effectScope(!0);
  return (...arg2) => (value || (value2 = value3.run(() => arg(...arg2)), value = !0), value2);
}

export const const_Oo = typeof window < "u" && typeof document < "u";

typeof WorkerGlobalScope < "u" && globalThis instanceof WorkerGlobalScope;

const fn_P72 = arg => typeof arg < "u";

const toString = Object.prototype.toString;

const fn_R72 = arg => toString.call(arg) === "[object Object]";

const const_Cv = fn_O7();

function fn_O7() {
  var navigator2, navigator3, value;
  return const_Oo && !!(!((navigator2 = window) === null || navigator2 === void 0 || (navigator2 = navigator2.navigator) === null || navigator2 === void 0) && navigator2.userAgent) && (/iP(?:ad|hone|od)/.test(window.navigator.userAgent) || ((navigator3 = window) === null || navigator3 === void 0 || (navigator3 = navigator3.navigator) === null || navigator3 === void 0 ? void 0 : navigator3.maxTouchPoints) > 2 && /iPad|Macintosh/.test((value = window) === null || value === void 0 ? void 0 : value.navigator.userAgent));
}

function fn_sp3(arg) {
  return Array.isArray(arg) ? arg : [arg];
}

function fn_D72(arg) {
  return getCurrentInstance();
}

function fn_b1(arg) {
  if (!const_Oo) return arg;
  let count = 0,
    value,
    value2;
  const fn = () => {
    count -= 1, value2 && count <= 0 && (value2.stop(), value = void 0, value2 = void 0);
  };
  return (...arg2) => (count += 1, value2 || (value2 = effectScope(!0), value = value2.run(() => arg(...arg2))), fn_ar(fn), value);
}

function fn_L7(arg) {
  return reactive(isRef(arg) ? new Proxy({}, {
    get(arg2, arg3, arg4) {
      return unref(Reflect.get(arg.value, arg3, arg4));
    },
    set(arg2, arg3, value) {
      return isRef(arg.value[arg3]) && !isRef(value) ? arg.value[arg3].value = value : arg.value[arg3] = value, !0;
    },
    deleteProperty(arg2, arg3) {
      return Reflect.deleteProperty(arg.value, arg3);
    },
    has(arg2, arg3) {
      return Reflect.has(arg.value, arg3);
    },
    ownKeys() {
      return Object.keys(arg.value);
    },
    getOwnPropertyDescriptor() {
      return {
        enumerable: !0,
        configurable: !0
      };
    }
  }) : arg);
}

function fn_M7(arg) {
  return fn_L7(computed(arg));
}

function fn_ir(arg, ...arg2) {
  const value = arg2.flat(),
    value2 = value[0];
  return fn_M7(() => Object.fromEntries(typeof value2 == "function" ? Object.entries(toRefs(arg)).filter(([arg3, arg4]) => !value2(toValue(arg4), arg3)) : Object.entries(toRefs(arg)).filter(item => !value.includes(item[0]))));
}

export function fn_v1(arg, arg2 = 1e4) {
  return customRef((arg3, arg4) => {
    let value = toValue(arg),
      value2;
    const fn = () => setTimeout(() => {
      value = toValue(arg), arg4();
    }, toValue(arg2));
    return fn_ar(() => {
      clearTimeout(value2);
    }), {
      get() {
        return arg3(), value;
      },
      set(arg5) {
        value = arg5, arg4(), clearTimeout(value2), value2 = fn();
      }
    };
  });
}

function fn_N7(arg, arg2) {
  fn_D72() && onBeforeUnmount(arg, arg2);
}

function fn_y1(arg, arg2, arg3 = {}) {
  const {
      immediate = !0,
      immediateCallback = !1
    } = arg3,
    state4 = shallowRef(!1);
  let value;
  function fn() {
    value && (clearTimeout(value), value = void 0);
  }
  function stop() {
    state4.value = !1, fn();
  }
  function start(...arg4) {
    immediateCallback && arg(), fn(), state4.value = !0, value = setTimeout(() => {
      state4.value = !1, value = void 0, arg(...arg4);
    }, toValue(arg2));
  }
  return immediate && (state4.value = !0, const_Oo && start()), fn_ar(stop), {
    isPending: shallowReadonly(state4),
    start,
    stop
  };
}

function fn_F72(arg, arg2, arg3) {
  return watch(arg, arg2, {
    ...arg3,
    immediate: !0
  });
}

const const_eu = const_Oo ? window : void 0;

function fn_as(arg) {
  var $el;
  const value = toValue(arg);
  return ($el = value?.$el) !== null && $el !== void 0 ? $el : value;
}

function fn_Ga2(...arg) {
  const fn = (arg2, arg3, arg4, arg5) => (arg2.addEventListener(arg3, arg4, arg5), () => arg2.removeEventListener(arg3, arg4, arg5)),
    computedValue = computed(() => {
      const value = fn_sp3(toValue(arg[0])).filter(item => item != null);
      return value.every(item => typeof item != "string") ? value : void 0;
    });
  return fn_F72(() => {
    var value, value2;
    return [(value = (value2 = computedValue.value) === null || value2 === void 0 ? void 0 : value2.map(item => fn_as(item))) !== null && value !== void 0 ? value : [const_eu].filter(item => item != null), fn_sp3(toValue(computedValue.value ? arg[1] : arg[0])), fn_sp3(unref(computedValue.value ? arg[2] : arg[1])), toValue(computedValue.value ? arg[3] : arg[2])];
  }, ([arg2, arg3, arg4, arg5], arg6, arg7) => {
    if (!arg2?.length || !arg3?.length || !arg4?.length) return;
    const value = fn_R72(arg5) ? {
        ...arg5
      } : arg5,
      value2 = arg2.flatMap(item => arg3.flatMap(item2 => arg4.map(item3 => fn(item, item2, item3, value))));
    arg7(() => {
      value2.forEach(item => item());
    });
  }, {
    flush: "post"
  });
}

function fn__1() {
  const state4 = shallowRef(!1),
    currentInstance = getCurrentInstance();
  return currentInstance && onMounted(() => {
    state4.value = !0;
  }, currentInstance), state4;
}

function fn_j7(arg) {
  const value = fn__1();
  return computed(() => (value.value, !!arg()));
}

function fn_B7(arg) {
  return typeof arg == "function" ? arg : typeof arg == "string" ? arg2 => arg2.key === arg : Array.isArray(arg) ? arg2 => arg.includes(arg2.key) : () => !0;
}

function fn_U7(...arg) {
  let value,
    value2,
    value3 = {};
  arg.length === 3 ? (value = arg[0], value2 = arg[1], value3 = arg[2]) : arg.length === 2 ? typeof arg[1] == "object" ? (value = !0, value2 = arg[0], value3 = arg[1]) : (value = arg[0], value2 = arg[1]) : (value = !0, value2 = arg[0]);
  const {
      target = const_eu,
      eventName = "keydown",
      passive = !1,
      dedupe = !1
    } = value3,
    value4 = fn_B7(value);
  return fn_Ga2(target, eventName, arg2 => {
    arg2.repeat && toValue(dedupe) || value4(arg2) && value2(arg2);
  }, passive);
}

function fn_H7(arg) {
  return JSON.parse(JSON.stringify(arg));
}

function fn_q7(arg, arg2, arg3 = {}) {
  const {
    window: window2 = const_eu,
    ...value
  } = arg3;
  let resizeObserver;
  const isSupported = fn_j7(() => window2 && "ResizeObserver" in window2),
    fn = () => {
      resizeObserver && (resizeObserver.disconnect(), resizeObserver = void 0);
    },
    value2 = watch(computed(() => {
      const value3 = toValue(arg);
      return Array.isArray(value3) ? value3.map(item => fn_as(item)) : [fn_as(value3)];
    }), arg4 => {
      if (fn(), isSupported.value && window2) {
        resizeObserver = new ResizeObserver(arg2);
        for (const item of arg4) item && resizeObserver.observe(item, value);
      }
    }, {
      immediate: !0,
      flush: "post"
    }),
    stop = () => {
      fn(), value2();
    };
  return fn_ar(stop), {
    isSupported,
    stop
  };
}

export function fn_po(arg, arg2, arg3, arg4 = {}) {
  var $emit, proxy;
  const {
      clone = !1,
      passive = !1,
      eventName,
      deep = !1,
      defaultValue,
      shouldEmit
    } = arg4,
    currentInstance = getCurrentInstance(),
    value = arg3 || currentInstance?.emit || (currentInstance == null || ($emit = currentInstance.$emit) === null || $emit === void 0 ? void 0 : $emit.bind(currentInstance)) || (currentInstance == null || (proxy = currentInstance.proxy) === null || proxy === void 0 || (proxy = proxy.$emit) === null || proxy === void 0 ? void 0 : proxy.bind(currentInstance?.proxy));
  let value2 = eventName;
  arg2 || (arg2 = "modelValue"), value2 = value2 || `update:${arg2.toString()}`;
  const fn = arg5 => clone ? typeof clone == "function" ? clone(arg5) : fn_H7(arg5) : arg5,
    fn2 = () => fn_P72(arg[arg2]) ? fn(arg[arg2]) : defaultValue,
    fn3 = arg5 => {
      shouldEmit ? shouldEmit(arg5) && value(value2, arg5) : value(value2, arg5);
    };
  if (passive) {
    const state4 = ref(fn2());
    let value3 = !1;
    return watch(() => arg[arg2], arg5 => {
      value3 || (value3 = !0, state4.value = fn(arg5), nextTick(() => value3 = !1));
    }), watch(state4, arg5 => {
      !value3 && (arg5 !== arg[arg2] || deep) && fn3(arg5);
    }, {
      deep
    }), state4;
  } else return computed({
    get() {
      return fn2();
    },
    set(arg5) {
      fn3(arg5);
    }
  });
}

function fn_rm(arg) {
  return arg ? arg.flatMap(item => item.type === Fragment ? fn_rm(item.children) : [item]) : [];
}

const const_V72 = ["INPUT", "TEXTAREA"];

function fn_Tv(arg, arg2, arg3, arg4 = {}) {
  if (!arg2 || arg4.enableIgnoredElement && const_V72.includes(arg2.nodeName)) return null;
  const {
      arrowKeyOptions = "both",
      attributeName = "[data-reka-collection-item]",
      itemsArray = [],
      loop = !0,
      dir = "ltr",
      preventScroll = !0,
      focus = !1
    } = arg4,
    [list, list2, list3, list4, list5, list6] = [arg.key === "ArrowRight", arg.key === "ArrowLeft", arg.key === "ArrowUp", arg.key === "ArrowDown", arg.key === "Home", arg.key === "End"],
    value = list3 || list4,
    value2 = list || list2;
  if (!list5 && !list6 && (!value && !value2 || arrowKeyOptions === "vertical" && value2 || arrowKeyOptions === "horizontal" && value)) return null;
  const value3 = arg3 ? Array.from(arg3.querySelectorAll(attributeName)) : itemsArray;
  if (!value3.length) return null;
  preventScroll && arg.preventDefault();
  let value4 = null;
  return value2 || value ? value4 = fn_w1(value3, arg2, {
    goForward: value ? list4 : dir === "ltr" ? list : list2,
    loop
  }) : list5 ? value4 = value3.at(0) || null : list6 && (value4 = value3.at(-1) || null), focus && value4?.focus(), value4;
}

function fn_w1(arg, arg2, arg3, arg4 = arg.includes(arg2) ? arg.length : arg.length + 1) {
  if (--arg4 === 0) return null;
  const value = arg.indexOf(arg2);
  let value2;
  if (value === -1 ? value2 = arg3.goForward ? 0 : arg.length - 1 : value2 = arg3.goForward ? value + 1 : value - 1, !arg3.loop && (value2 < 0 || value2 >= arg.length)) return null;
  const value3 = (value2 + arg.length) % arg.length,
    value4 = arg[value3];
  return value4 ? value4.hasAttribute("disabled") && value4.getAttribute("disabled") !== "false" ? fn_w1(arg, value4, arg3, arg4) : value4 : null;
}

const [const_Il, const_W7] = fn_zt("ConfigProvider");

export var ConfigProvider = defineComponent({
  inheritAttrs: !1,
  __name: "ConfigProvider",
  props: {
    dir: {
      type: String,
      required: !1,
      default: "ltr"
    },
    locale: {
      type: String,
      required: !1,
      default: "en"
    },
    scrollBody: {
      type: [Boolean, Object],
      required: !1,
      default: !0
    },
    nonce: {
      type: String,
      required: !1,
      default: void 0
    },
    teleportTo: {
      type: null,
      required: !1,
      default: void 0
    },
    useId: {
      type: Function,
      required: !1,
      default: void 0
    }
  },
  setup(arg) {
    const value = arg,
      {
        dir,
        locale,
        scrollBody,
        nonce,
        teleportTo
      } = toRefs(value);
    return const_W7({
      dir,
      locale,
      scrollBody,
      nonce,
      teleportTo,
      useId: value.useId
    }), (arg2, arg3) => renderSlot(arg2.$slots, "default");
  }
});

const weakMap3 = new WeakMap();

function fn_k1(arg, arg2) {
  let value = weakMap3.get(arg);
  value || (value = {
    owners: new Set(),
    original: arg.body.style.pointerEvents
  }, weakMap3.set(arg, value)), value.owners.add(arg2), arg.body.style.pointerEvents = "none";
}

function fn_S1(arg, arg2) {
  const value = weakMap3.get(arg);
  value?.owners.delete(arg2) && value.owners.size === 0 && (weakMap3.delete(arg), arg.body.style.pointerEvents = value.original);
}

const const_xv = Symbol("useBodyScrollLock");

const const_G72 = fn_b1(() => {
  const state4 = ref(new Map()),
    overflow = ref(),
    computedValue = computed(() => {
      for (const item of state4.value.values()) if (item) return !0;
      return !1;
    }),
    value = const_Il({
      scrollBody: ref(!0)
    });
  let value2 = null;
  const fn = () => {
    document.body.style.paddingRight = "", document.body.style.marginRight = "", fn_S1(document, const_xv), document.documentElement.style.removeProperty("--scrollbar-width"), document.body.style.overflow = overflow.value ?? "", const_Cv && value2?.(), overflow.value = void 0;
  };
  return watch(computedValue, (arg, arg2) => {
    if (!const_Oo) return;
    if (!arg) {
      arg2 && fn();
      return;
    }
    overflow.value === void 0 && (overflow.value = document.body.style.overflow);
    const padding = window.innerWidth - document.documentElement.clientWidth,
      value3 = {
        padding,
        margin: 0
      },
      value4 = value.scrollBody?.value ? typeof value.scrollBody.value == "object" ? const_Bd({
        padding: value.scrollBody.value.padding === !0 ? padding : value.scrollBody.value.padding,
        margin: value.scrollBody.value.margin === !0 ? padding : value.scrollBody.value.margin
      }, value3) : value3 : {
        padding: 0,
        margin: 0
      };
    padding > 0 && (document.body.style.paddingRight = typeof value4.padding == "number" ? `${value4.padding}px` : String(value4.padding), document.body.style.marginRight = typeof value4.margin == "number" ? `${value4.margin}px` : String(value4.margin), document.documentElement.style.setProperty("--scrollbar-width", `${padding}px`), document.body.style.overflow = "hidden"), const_Cv && (value2 = fn_Ga2(document, "touchmove", arg3 => fn_Q72(arg3), {
      passive: !1
    })), nextTick(() => {
      computedValue.value && (fn_k1(document, const_xv), document.body.style.overflow = "hidden");
    });
  }, {
    immediate: !0,
    flush: "sync"
  }), state4;
});

export function fn_tu(arg) {
  const value = Math.random().toString(36).substring(2, 7),
    value2 = const_G72();
  value2.value.set(value, arg ?? !1);
  const computedValue = computed({
    get: () => value2.value.get(value) ?? !1,
    set: arg2 => value2.value.set(value, arg2)
  });
  return fn_N7(() => {
    value2.value.delete(value);
  }), computedValue;
}

function fn_C1(arg) {
  const computedStyle = window.getComputedStyle(arg);
  if (computedStyle.overflowX === "scroll" || computedStyle.overflowY === "scroll" || computedStyle.overflowX === "auto" && arg.clientWidth < arg.scrollWidth || computedStyle.overflowY === "auto" && arg.clientHeight < arg.scrollHeight) return !0;
  {
    const parentNode = arg.parentNode;
    return !(parentNode instanceof Element) || parentNode.tagName === "BODY" ? !1 : fn_C1(parentNode);
  }
}

function fn_Q72(arg) {
  const value = arg || window.event,
    target = value.target;
  return target instanceof Element && fn_C1(target) ? !1 : value.touches.length > 1 ? !0 : (value.preventDefault && value.cancelable && value.preventDefault(), !1);
}

export function fn_Pl(arg) {
  const value = const_Il({
    dir: ref("ltr")
  });
  return computed(() => arg?.value || value.dir?.value || "ltr");
}

function fn__a2(arg) {
  const currentInstance = getCurrentInstance(),
    emits = currentInstance?.type.emits,
    value = {};
  return emits?.length || console.warn(`No emitted event found. Please check component: ${currentInstance?.type.__name}`), emits?.forEach(arg2 => {
    value[toHandlerKey(camelize(arg2))] = (...arg3) => arg(arg2, ...arg3);
  }), value;
}

let const_ap = 0;

export function fn_lm() {
  watchEffect(arg => {
    if (!const_Oo) return;
    const value = document.querySelectorAll("[data-reka-focus-guard]");
    document.body.insertAdjacentElement("afterbegin", value[0] ?? fn_Ev()), document.body.insertAdjacentElement("beforeend", value[1] ?? fn_Ev()), const_ap++, arg(() => {
      const_ap === 1 && document.querySelectorAll("[data-reka-focus-guard]").forEach(item => item.remove()), const_ap--;
    });
  });
}

function fn_Ev() {
  const element = document.createElement("span");
  return element.setAttribute("data-reka-focus-guard", ""), element.tabIndex = 0, element.style.outline = "none", element.style.opacity = "0", element.style.position = "fixed", element.style.pointerEvents = "none", element;
}

export function fn_Y72(arg) {
  return computed(() => toValue(arg) ? !!fn_as(arg)?.closest("form") : !0);
}

export function fn_He2() {
  const currentInstance = getCurrentInstance(),
    currentRef = ref(),
    currentElement = computed(() => fn());
  onUpdated(() => {
    currentElement.value !== fn() && triggerRef(currentRef);
  });
  function fn() {
    return currentRef.value && "$el" in currentRef.value && ["#text", "#comment"].includes(currentRef.value.$el.nodeName) ? currentRef.value.$el.nextElementSibling : fn_as(currentRef);
  }
  const value = Object.assign({}, currentInstance.exposed),
    exposed = {};
  for (const value2 in currentInstance.props) Object.defineProperty(exposed, value2, {
    enumerable: !0,
    configurable: !0,
    get: () => currentInstance.props[value2]
  });
  if (Object.keys(value).length > 0) for (const value2 in value) Object.defineProperty(exposed, value2, {
    enumerable: !0,
    configurable: !0,
    get: () => value[value2]
  });
  Object.defineProperty(exposed, "$el", {
    enumerable: !0,
    configurable: !0,
    get: () => currentInstance.vnode.el
  }), currentInstance.exposed = exposed;
  function forwardRef(value2) {
    if (currentRef.value = value2, !!value2 && (Object.defineProperty(exposed, "$el", {
      enumerable: !0,
      configurable: !0,
      get: () => value2 instanceof Element ? value2 : value2.$el
    }), !(value2 instanceof Element) && !Object.hasOwn(value2, "$el"))) {
      const exposed2 = value2.$.exposed,
        exposed3 = Object.assign({}, exposed);
      for (const value3 in exposed2) Object.defineProperty(exposed3, value3, {
        enumerable: !0,
        configurable: !0,
        get: () => exposed2[value3]
      });
      currentInstance.exposed = exposed3;
    }
  }
  return {
    forwardRef,
    currentRef,
    currentElement
  };
}

export function fn_wa2(arg) {
  const currentInstance = getCurrentInstance(),
    value = Object.keys(currentInstance?.type.props ?? {}).reduce((total, item) => {
      const value3 = (currentInstance?.type.props[item]).default;
      return value3 !== void 0 && (total[item] = value3), total;
    }, {}),
    value2 = toRef(arg);
  return computed(() => {
    const value3 = {},
      props = currentInstance?.vnode.props ?? {};
    return Object.keys(props).forEach(item => {
      value3[camelize(item)] = props[item];
    }), Object.keys({
      ...value,
      ...value3
    }).reduce((total, item) => (value2.value[item] !== void 0 && (total[item] = value2.value[item]), total), {});
  });
}

export function fn_to(arg, arg2) {
  const value = fn_wa2(arg),
    value2 = arg2 ? fn__a2(arg2) : {};
  return computed(() => ({
    ...value.value,
    ...value2
  }));
}

function fn_X7(arg, arg2) {
  const isPointerInTransit = fn_v1(!1, 300);
  fn_ar(() => {
    isPointerInTransit.value = !1;
  });
  const state4 = ref(null),
    value = fn_A72();
  function fn() {
    state4.value = null, isPointerInTransit.value = !1;
  }
  function fn2(arg3, arg4) {
    if (!arg4) return;
    const currentTarget = arg3.currentTarget,
      value2 = {
        x: arg3.clientX,
        y: arg3.clientY
      },
      value3 = fn_J72(value2, currentTarget.getBoundingClientRect()),
      value4 = fn_Z7(value2, value3, 1),
      value5 = fn_ej(arg4.getBoundingClientRect()),
      value6 = fn_nj([...value4, ...value5]);
    state4.value = value6, isPointerInTransit.value = !0;
  }
  return watchEffect(arg3 => {
    if (arg.value && arg2.value) {
      const value2 = arg.value,
        value3 = arg2.value,
        fn3 = arg4 => fn2(arg4, value3),
        fn4 = arg4 => fn2(arg4, value2);
      value2.addEventListener("pointerleave", fn3), value3.addEventListener("pointerleave", fn4), arg3(() => {
        value2.removeEventListener("pointerleave", fn3), value3.removeEventListener("pointerleave", fn4);
      });
    }
  }), watchEffect(arg3 => {
    if (state4.value) {
      const fn3 = arg4 => {
          if (!state4.value || !(arg4.target instanceof Element)) return;
          const target = arg4.target,
            value2 = {
              x: arg4.clientX,
              y: arg4.clientY
            },
            value3 = arg.value?.contains(target) || arg2.value?.contains(target),
            value4 = !fn_tj(value2, state4.value),
            value5 = !!target.closest("[data-grace-area-trigger]");
          value3 ? fn() : (value4 || value5) && (fn(), value.trigger());
        },
        ownerDocument = arg.value?.ownerDocument;
      ownerDocument?.addEventListener("pointermove", fn3), arg3(() => ownerDocument?.removeEventListener("pointermove", fn3));
    }
  }), {
    isPointerInTransit,
    onPointerExit: value.on
  };
}

function fn_J72(arg, arg2) {
  const value = Math.abs(arg2.top - arg.y),
    value2 = Math.abs(arg2.bottom - arg.y),
    value3 = Math.abs(arg2.right - arg.x),
    value4 = Math.abs(arg2.left - arg.x);
  switch (Math.min(value, value2, value3, value4)) {
    case value4:
      return "left";
    case value3:
      return "right";
    case value:
      return "top";
    case value2:
      return "bottom";
    default:
      throw new Error("unreachable");
  }
}

function fn_Z7(arg, arg2, arg3 = 5) {
  const list = [];
  switch (arg2) {
    case "top":
      list.push({
        x: arg.x - arg3,
        y: arg.y + arg3
      }, {
        x: arg.x + arg3,
        y: arg.y + arg3
      });
      break;
    case "bottom":
      list.push({
        x: arg.x - arg3,
        y: arg.y - arg3
      }, {
        x: arg.x + arg3,
        y: arg.y - arg3
      });
      break;
    case "left":
      list.push({
        x: arg.x + arg3,
        y: arg.y - arg3
      }, {
        x: arg.x + arg3,
        y: arg.y + arg3
      });
      break;
    case "right":
      list.push({
        x: arg.x - arg3,
        y: arg.y - arg3
      }, {
        x: arg.x - arg3,
        y: arg.y + arg3
      });
      break;
  }
  return list;
}

function fn_ej(arg) {
  const {
    top,
    right,
    bottom,
    left
  } = arg;
  return [{
    x: left,
    y: top
  }, {
    x: right,
    y: top
  }, {
    x: right,
    y: bottom
  }, {
    x: left,
    y: bottom
  }];
}

function fn_tj(arg, arg2) {
  const {
    x: value,
    y: value2
  } = arg;
  let value3 = !1;
  for (let count = 0, value4 = arg2.length - 1; count < arg2.length; value4 = count++) {
    const value5 = arg2[count].x,
      value6 = arg2[count].y,
      value7 = arg2[value4].x,
      value8 = arg2[value4].y;
    value6 > value2 != value8 > value2 && value < (value7 - value5) * (value2 - value6) / (value8 - value6) + value5 && (value3 = !value3);
  }
  return value3;
}

function fn_nj(arg) {
  const value = arg.slice();
  return value.sort((value2, value3) => value2.x < value3.x ? -1 : value2.x > value3.x ? 1 : value2.y < value3.y ? -1 : value2.y > value3.y ? 1 : 0), fn_oj(value);
}

function fn_oj(arg) {
  if (arg.length <= 1) return arg.slice();
  const list = [];
  for (let count = 0; count < arg.length; count++) {
    const value = arg[count];
    for (; list.length >= 2;) {
      const value2 = list.at(-1),
        value3 = list[list.length - 2];
      if ((value2.x - value3.x) * (value.y - value3.y) >= (value2.y - value3.y) * (value.x - value3.x)) list.pop();else break;
    }
    list.push(value);
  }
  list.pop();
  const list2 = [];
  for (let value = arg.length - 1; value >= 0; value--) {
    const value2 = arg[value];
    for (; list2.length >= 2;) {
      const value3 = list2.at(-1),
        value4 = list2[list2.length - 2];
      if ((value3.x - value4.x) * (value2.y - value4.y) >= (value3.y - value4.y) * (value2.x - value4.x)) list2.pop();else break;
    }
    list2.push(value2);
  }
  return list2.pop(), list.length === 1 && list2.length === 1 && list[0].x === list2[0].x && list[0].y === list2[0].y ? list : list.concat(list2);
}

var fn_sj = function (arg) {
  if (typeof document > "u") return null;
  var value = Array.isArray(arg) ? arg[0] : arg;
  return value.ownerDocument.body;
};

var weakMap4 = new WeakMap();

var weakMap5 = new WeakMap();

var const_tc = {};

var const_ip = 0;

var fn_T1 = function (arg) {
  return arg && (arg.host || fn_T1(arg.parentNode));
};

var fn_aj = function (arg, arg2) {
  return arg2.map(function (item) {
    if (arg.contains(item)) return item;
    var value = fn_T1(item);
    return value && arg.contains(value) ? value : (console.error("aria-hidden", item, "in not contained inside", arg, ". Doing nothing"), null);
  }).filter(function (item) {
    return !!item;
  });
};

var fn_ij = function (arg, arg2, arg3, arg4) {
  var value = fn_aj(arg2, Array.isArray(arg) ? arg : [arg]);
  const_tc[arg3] || (const_tc[arg3] = new WeakMap());
  var value2 = const_tc[arg3],
    list = [],
    set25 = new Set(),
    set26 = new Set(value),
    fn = function (arg5) {
      !arg5 || set25.has(arg5) || (set25.add(arg5), fn(arg5.parentNode));
    };
  value.forEach(fn);
  var fn2 = function (arg5) {
    !arg5 || set26.has(arg5) || Array.prototype.forEach.call(arg5.children, function (arg6) {
      if (set25.has(arg6)) fn2(arg6);else try {
        var attribute = arg6.getAttribute(arg4),
          value3 = attribute !== null && attribute !== "false",
          value4 = (weakMap4.get(arg6) || 0) + 1,
          value5 = (value2.get(arg6) || 0) + 1;
        weakMap4.set(arg6, value4), value2.set(arg6, value5), list.push(arg6), value4 === 1 && value3 && weakMap5.set(arg6, !0), value5 === 1 && arg6.setAttribute(arg3, "true"), value3 || arg6.setAttribute(arg4, "true");
      } catch (error2) {
        console.error("aria-hidden: cannot operate on ", arg6, error2);
      }
    });
  };
  return fn2(arg2), set25.clear(), const_ip++, function () {
    list.forEach(function (item) {
      var value3 = weakMap4.get(item) - 1,
        value4 = value2.get(item) - 1;
      weakMap4.set(item, value3), value2.set(item, value4), value3 || (weakMap5.has(item) || item.removeAttribute(arg4), weakMap5.delete(item)), value4 || item.removeAttribute(arg3);
    }), const_ip--, const_ip || (weakMap4 = new WeakMap(), weakMap4 = new WeakMap(), weakMap5 = new WeakMap(), const_tc = {});
  };
};

var fn_rj = function (arg, arg2, arg3) {
  arg3 === void 0 && (arg3 = "data-aria-hidden");
  var value = Array.from(Array.isArray(arg) ? arg : [arg]),
    value2 = fn_sj(arg);
  return value2 ? (value.push.apply(value, Array.from(value2.querySelectorAll("[aria-live], script"))), fn_ij(value, value2, arg3, "aria-hidden")) : function () {
    return null;
  };
};

export function fn_nu(arg) {
  let value;
  watch(() => fn_as(arg), arg2 => {
    let value2 = !1;
    try {
      value2 = !!arg2?.closest("[popover]:not(:popover-open)");
    } catch {}
    arg2 && !value2 ? value = fn_rj(arg2) : value && value();
  }), onUnmounted(() => {
    value && value();
  });
}

export function fn_jn(arg, arg2 = "reka") {
  let id;
  const value = const_Il({
    useId: void 0
  });
  return value.useId ? id = value.useId() : id = useId?.(), arg2 ? `${arg2}-${id}` : id;
}

function fn_lj(arg) {
  const state4 = ref(),
    width = computed(() => state4.value?.width ?? 0),
    height = computed(() => state4.value?.height ?? 0);
  let resizeObserver;
  return onMounted(() => {
    const value = fn_as(arg);
    value ? (state4.value = {
      width: value.offsetWidth,
      height: value.offsetHeight
    }, resizeObserver = new ResizeObserver(arg2 => {
      if (!Array.isArray(arg2) || !arg2.length) return;
      const value2 = arg2[0];
      let width2, height2;
      if ("borderBoxSize" in value2) {
        const borderBoxSize = value2.borderBoxSize,
          value3 = Array.isArray(borderBoxSize) ? borderBoxSize[0] : borderBoxSize;
        width2 = value3.inlineSize, height2 = value3.blockSize;
      } else width2 = value.offsetWidth, height2 = value.offsetHeight;
      state4.value = {
        width: width2,
        height: height2
      };
    }), resizeObserver.observe(value, {
      box: "border-box"
    })) : state4.value = void 0;
  }), onUnmounted(() => {
    resizeObserver?.disconnect(), resizeObserver = void 0;
  }), {
    width,
    height
  };
}

function fn_cj(arg, arg2) {
  const state4 = ref(arg);
  function fn(arg3) {
    return arg2[state4.value][arg3] ?? state4.value;
  }
  return {
    state: state4,
    dispatch: arg3 => {
      state4.value = fn(arg3);
    }
  };
}

export function fn_cm(arg) {
  const search = fn_v1("", 1e3);
  return {
    search,
    handleTypeaheadSearch: (arg2, arg3) => {
      search.value = search.value + arg2;
      {
        const value = fn_en(),
          value2 = arg3.map(item => ({
            ...item,
            textValue: item.value?.textValue ?? item.ref.textContent?.trim() ?? ""
          })),
          value3 = value2.find(item => item.ref === value),
          value4 = value2.map(item => item.textValue),
          value5 = fn_dj(value4, search.value, value3?.textValue),
          value6 = value2.find(item => item.textValue === value5);
        return value6 && value6.ref.focus(), value6?.ref;
      }
    },
    resetTypeahead: () => {
      search.value = "";
    }
  };
}

function fn_x1(arg, arg2) {
  return arg.map((item, index) => arg[(arg2 + index) % arg.length]);
}

function fn_dj(arg, arg2, arg3) {
  const value = arg2.length > 1 && Array.from(arg2).every(item => item === arg2[0]) ? arg2[0] : arg2,
    value2 = arg3 ? arg.indexOf(arg3) : -1;
  let value3 = fn_x1(arg, Math.max(value2, 0));
  value.length === 1 && (value3 = value3.filter(item => item !== arg3));
  const value4 = value3.find(item => item.toLowerCase().startsWith(value.toLowerCase()));
  return value4 !== arg3 ? value4 : void 0;
}

function fn_uj(arg, arg2) {
  const state4 = ref({}),
    state5 = ref("none"),
    state6 = ref(arg),
    value = arg.value ? "mounted" : "unmounted";
  let value2;
  const defaultView = arg2.value?.ownerDocument.defaultView ?? const_eu,
    {
      state: state7,
      dispatch
    } = fn_cj(value, {
      mounted: {
        UNMOUNT: "unmounted",
        ANIMATION_OUT: "unmountSuspended"
      },
      unmountSuspended: {
        MOUNT: "mounted",
        ANIMATION_END: "unmounted"
      },
      unmounted: {
        MOUNT: "mounted"
      }
    }),
    fn = arg3 => {
      if (const_Oo) {
        const customEvent = new CustomEvent(arg3, {
          bubbles: !1,
          cancelable: !1
        });
        arg2.value?.dispatchEvent(customEvent);
      }
    };
  watch(arg, async (arg3, arg4) => {
    const value5 = arg4 !== arg3;
    if (await nextTick(), value5) {
      const value6 = state5.value,
        value7 = fn_nc(arg2.value);
      arg3 ? (dispatch("MOUNT"), fn("enter"), value7 === "none" && fn("after-enter")) : value7 === "none" || value7 === "undefined" || state4.value?.display === "none" ? (dispatch("UNMOUNT"), fn("leave"), fn("after-leave")) : arg4 && value6 !== value7 ? (dispatch("ANIMATION_OUT"), fn("leave")) : (dispatch("UNMOUNT"), fn("after-leave"));
    }
  }, {
    immediate: !0
  });
  const fn2 = arg3 => {
      if (arg3.target !== arg2.value) return;
      const value5 = fn_nc(arg2.value),
        value6 = value5.includes(CSS.escape(arg3.animationName)),
        value7 = state7.value === "mounted" ? "enter" : "leave";
      if (value6 && (fn(`after-${value7}`), dispatch("ANIMATION_END"), !state6.value)) {
        const animationFillMode = arg2.value.style.animationFillMode;
        arg2.value.style.animationFillMode = "forwards", value2 = defaultView?.setTimeout(() => {
          arg2.value?.style.animationFillMode === "forwards" && (arg2.value.style.animationFillMode = animationFillMode);
        });
      }
      value5 === "none" && dispatch("ANIMATION_END");
    },
    fn3 = arg3 => {
      arg3.target === arg2.value && (state5.value = fn_nc(arg2.value));
    },
    value3 = watch(arg2, (arg3, arg4) => {
      arg3 ? (state4.value = getComputedStyle(arg3), arg3.addEventListener("animationstart", fn3), arg3.addEventListener("animationcancel", fn2), arg3.addEventListener("animationend", fn2)) : (dispatch("ANIMATION_END"), value2 !== void 0 && defaultView?.clearTimeout(value2), arg4?.removeEventListener("animationstart", fn3), arg4?.removeEventListener("animationcancel", fn2), arg4?.removeEventListener("animationend", fn2));
    }, {
      immediate: !0
    }),
    value4 = watch(state7, () => {
      const value5 = fn_nc(arg2.value);
      state5.value = state7.value === "mounted" ? value5 : "none";
    });
  return onUnmounted(() => {
    value3(), value4(), arg2.value && (arg2.value.removeEventListener("animationstart", fn3), arg2.value.removeEventListener("animationcancel", fn2), arg2.value.removeEventListener("animationend", fn2)), value2 !== void 0 && defaultView?.clearTimeout(value2);
  }), {
    isPresent: computed(() => ["mounted", "unmountSuspended"].includes(state7.value))
  };
}

function fn_nc(arg) {
  return arg && getComputedStyle(arg).animationName || "none";
}

export var const_Os = defineComponent({
  name: "Presence",
  props: {
    present: {
      type: Boolean,
      required: !0
    },
    forceMount: {
      type: Boolean
    }
  },
  slots: {},
  setup(arg, {
    slots,
    expose
  }) {
    const {
        present,
        forceMount
      } = toRefs(arg),
      firstElementChild = ref(),
      {
        isPresent
      } = fn_uj(present, firstElementChild);
    expose({
      present: isPresent
    });
    let value = slots.default({
      present: isPresent.value
    });
    value = fn_rm(value || []);
    const currentInstance = getCurrentInstance();
    if (value && value?.length > 1) {
      const value2 = currentInstance?.parent?.type.name ? `<${currentInstance.parent.type.name} />` : "component";
      throw new Error([`Detected an invalid children for \`${value2}\` for  \`Presence\` component.`, "", "Note: Presence works similarly to `v-if` directly, but it waits for animation/transition to finished before unmounting. So it expect only one direct child of valid VNode type.", "You can apply a few solutions:", ["Provide a single child element so that `presence` directive attach correctly.", "Ensure the first child is an actual element instead of a raw text node or comment node."].map(item => `  - ${item}`).join(`
`)].join(`
`));
    }
    return () => forceMount.value || present.value || isPresent.value ? h(slots.default({
      present: isPresent.value
    })[0], {
      ref: arg2 => {
        const value2 = fn_as(arg2);
        return typeof value2?.hasAttribute > "u" || (value2?.hasAttribute("data-reka-popper-content-wrapper") ? firstElementChild.value = value2.firstElementChild : firstElementChild.value = value2), value2;
      }
    }) : null;
  }
});

const const_Sf2 = defineComponent({
  name: "PrimitiveSlot",
  inheritAttrs: !1,
  setup(arg, {
    attrs,
    slots
  }) {
    return () => {
      if (!slots.default) return null;
      const value = fn_rm(slots.default()),
        index = value.findIndex(item => item.type !== Comment);
      if (index === -1) return value;
      const value2 = value[index];
      delete value2.props?.ref;
      const value3 = value2.props ? mergeProps(attrs, value2.props) : attrs,
        value4 = cloneVNode({
          ...value2,
          props: {}
        }, value3);
      return value.length === 1 ? value4 : (value[index] = value4, value);
    };
  }
});

const const_pj = ["area", "img", "input"];

export const const_pt = defineComponent({
  name: "Primitive",
  inheritAttrs: !1,
  props: {
    asChild: {
      type: Boolean,
      default: !1
    },
    as: {
      type: [String, Object],
      default: "div"
    }
  },
  setup(arg, {
    attrs,
    slots
  }) {
    const value = arg.asChild ? "template" : arg.as;
    return typeof value == "string" && const_pj.includes(value) ? () => h(value, attrs) : value !== "template" ? () => h(arg.as, attrs, {
      default: slots.default
    }) : () => h(const_Sf2, attrs, {
      default: slots.default
    });
  }
});

export function fn_Av() {
  const primitiveElement = ref(),
    currentElement = computed(() => ["#text", "#comment"].includes(primitiveElement.value?.$el.nodeName) ? primitiveElement.value?.$el.nextElementSibling : fn_as(primitiveElement));
  return {
    primitiveElement,
    currentElement
  };
}

const [const_ls, const_fj] = fn_zt("DialogRoot");

export var DialogRoot = defineComponent({
  inheritAttrs: !1,
  __name: "DialogRoot",
  props: {
    open: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    defaultOpen: {
      type: Boolean,
      required: !1,
      default: !1
    },
    modal: {
      type: Boolean,
      required: !1,
      default: !0
    },
    unmountOnHide: {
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
      open2 = fn_po(value, "open", emit, {
        defaultValue: value.defaultOpen,
        passive: value.open === void 0
      }),
      triggerElement = ref(),
      contentElement = ref(),
      {
        modal,
        unmountOnHide
      } = toRefs(value);
    return const_fj({
      open: open2,
      modal,
      unmountOnHide,
      openModal: () => {
        open2.value = !0;
      },
      onOpenChange: value2 => {
        open2.value = value2;
      },
      onOpenToggle: () => {
        open2.value = !open2.value;
      },
      contentId: "",
      titleId: "",
      descriptionId: "",
      triggerElement,
      contentElement
    }), (arg2, arg3) => renderSlot(arg2.$slots, "default", {
      open: unref(open2),
      close: () => open2.value = !1
    });
  }
});

export var DialogClose = defineComponent({
  __name: "DialogClose",
  props: {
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
    const value = arg;
    fn_He2();
    const value2 = const_ls();
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), mergeProps(value, {
      type: arg.as === "button" ? "button" : void 0,
      onClick: arg3[0] || (arg3[0] = arg4 => unref(value2).onOpenChange(!1))
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["type"]));
  }
});

const dismissableLayerPointerDownOutsideText = "dismissableLayer.pointerDownOutside";

const dismissableLayerFocusOutsideText = "dismissableLayer.focusOutside";

function fn_vj(arg) {
  if (typeof arg != "object" || arg === null) return !1;
  const defaultView = arg.ownerDocument?.defaultView;
  return typeof Element < "u" && arg instanceof Element || !!defaultView && arg instanceof defaultView.Element;
}

function fn_A1(arg, arg2) {
  if (!fn_vj(arg2)) return !1;
  if (arg.contains(arg2)) return !0;
  const element = arg2.closest("[data-dismissable-layer]"),
    value = arg.dataset.dismissableLayer === "" ? arg : arg.querySelector("[data-dismissable-layer]"),
    value2 = Array.from(arg.ownerDocument.querySelectorAll("[data-dismissable-layer]"));
  return !!(element && (value === element || value2.indexOf(value) < value2.indexOf(element)));
}

function fn_yj(arg, arg2, arg3 = !0) {
  const state4 = ref(!1),
    state5 = ref(() => {});
  return watchEffect(arg4 => {
    if (!const_Oo || !toValue(arg3)) return;
    const ownerDocument = arg2?.value?.ownerDocument ?? globalThis.document,
      fn = async originalEvent => {
        const target = originalEvent.target;
        if (!(!arg2?.value || !target)) {
          if (fn_A1(arg2.value, target)) {
            ownerDocument.removeEventListener("click", state5.value), state4.value = !1;
            return;
          }
          if (originalEvent.target && !state4.value) {
            let value2 = function () {
              fn_im(dismissableLayerPointerDownOutsideText, arg, value3);
            };
            const value3 = {
              originalEvent
            };
            originalEvent.pointerType === "touch" ? (ownerDocument.removeEventListener("click", state5.value), state5.value = value2, ownerDocument.addEventListener("click", state5.value, {
              once: !0
            })) : value2();
          } else ownerDocument.removeEventListener("click", state5.value);
          state4.value = !1;
        }
      },
      value = window.setTimeout(() => {
        ownerDocument.addEventListener("pointerdown", fn);
      }, 0);
    arg4(() => {
      window.clearTimeout(value), ownerDocument.removeEventListener("pointerdown", fn), ownerDocument.removeEventListener("click", state5.value);
    });
  }), {
    onPointerDownCapture: () => {
      toValue(arg3) && (state4.value = !0);
    }
  };
}

function fn__j(arg, arg2, arg3 = !0) {
  const state4 = ref(!1);
  return watchEffect(arg4 => {
    if (!const_Oo || !toValue(arg3)) return;
    const ownerDocument = arg2?.value?.ownerDocument ?? globalThis.document,
      fn = async originalEvent => {
        if (!arg2?.value) return;
        await nextTick(), await nextTick();
        const target = originalEvent.target;
        !arg2.value || !target || fn_A1(arg2.value, target) || originalEvent.target && !state4.value && fn_im(dismissableLayerFocusOutsideText, arg, {
          originalEvent
        });
      };
    ownerDocument.addEventListener("focusin", fn), arg4(() => ownerDocument.removeEventListener("focusin", fn));
  }), {
    onFocusCapture: () => {
      toValue(arg3) && (state4.value = !0);
    },
    onBlurCapture: () => {
      toValue(arg3) && (state4.value = !1);
    }
  };
}

const const_js = reactive({
  layersRoot: new Set(),
  layersWithOutsidePointerEventsDisabled: new Set(),
  branches: new Set()
});

export var DismissableLayer = defineComponent({
  __name: "DismissableLayer",
  props: {
    disableOutsidePointerEvents: {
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
      required: !1
    },
    present: {
      type: Boolean,
      required: !1,
      default: !0
    }
  },
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside", "dismiss"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      computedValue = computed(() => currentElement.value?.ownerDocument ?? globalThis.document),
      computedValue2 = computed(() => const_js.layersRoot),
      computedValue3 = computed(() => currentElement.value ? Array.from(computedValue2.value).indexOf(currentElement.value) : -1),
      computedValue4 = computed(() => const_js.layersWithOutsidePointerEventsDisabled.size > 0),
      computedValue5 = computed(() => {
        const value5 = Array.from(computedValue2.value),
          [value6] = [...const_js.layersWithOutsidePointerEventsDisabled].slice(-1),
          value7 = value5.indexOf(value6);
        return computedValue3.value >= value7;
      }),
      value3 = fn_yj(async arg2 => {
        const value5 = [...const_js.branches].some(item => item?.contains(arg2.target));
        !value.present || !computedValue5.value || value5 || (value2("pointerDownOutside", arg2), value2("interactOutside", arg2), await nextTick(), arg2.defaultPrevented || value2("dismiss"));
      }, currentElement, () => value.present),
      value4 = fn__j(arg2 => {
        const value5 = [...const_js.branches].some(item => item?.contains(arg2.target));
        !value.present || value5 || (value2("focusOutside", arg2), value2("interactOutside", arg2), arg2.defaultPrevented || value2("dismiss"));
      }, currentElement);
    return fn_U7("Escape", arg2 => {
      !value.present || computedValue3.value !== computedValue2.value.size - 1 || (value2("escapeKeyDown", arg2), arg2.defaultPrevented || value2("dismiss"));
    }, {
      target: () => computedValue.value?.defaultView ?? globalThis.window
    }), watch([currentElement, () => value.disableOutsidePointerEvents, () => value.present], ([arg2, arg3, arg4], arg5, arg6) => {
      if (!(!arg2 || !arg4) && arg3) {
        const ownerDocument = arg2.ownerDocument;
        fn_k1(ownerDocument, arg2), const_js.layersWithOutsidePointerEventsDisabled.add(arg2), arg6(() => {
          const_js.layersWithOutsidePointerEventsDisabled.delete(arg2), fn_S1(ownerDocument, arg2);
        });
      }
    }, {
      immediate: !0
    }), watch([currentElement, () => value.present], ([arg2, arg3], arg4, arg5) => {
      !arg2 || !arg3 || (computedValue2.value.add(arg2), arg5(() => {
        computedValue2.value.delete(arg2);
      }));
    }, {
      immediate: !0
    }), watchEffect(arg2 => {
      arg2(() => {
        currentElement.value && (computedValue2.value.delete(currentElement.value), const_js.layersWithOutsidePointerEventsDisabled.delete(currentElement.value));
      });
    }), (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), {
      ref: unref(forwardRef),
      "as-child": arg.asChild,
      as: arg.as,
      "data-dismissable-layer": "",
      style: normalizeStyle({
        pointerEvents: computedValue4.value ? computedValue5.value ? "auto" : "none" : void 0
      }),
      onFocusCapture: unref(value4).onFocusCapture,
      onBlurCapture: unref(value4).onBlurCapture,
      onPointerdownCapture: unref(value3).onPointerDownCapture
    }, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 8, ["as-child", "as", "style", "onFocusCapture", "onBlurCapture", "onPointerdownCapture"]));
  }
});

const const_kj = fn_I7(() => ref([]));

function fn_Sj2() {
  const value = const_kj();
  return {
    add(arg) {
      const value2 = value.value[0];
      arg !== value2 && value2?.pause(), value.value = fn_Iv(value.value, arg), value.value.unshift(arg);
    },
    remove(arg) {
      value.value = fn_Iv(value.value, arg), value.value[0]?.resume();
    }
  };
}

function fn_Iv(arg, arg2) {
  const list = [...arg],
    value = list.indexOf(arg2);
  return value !== -1 && list.splice(value, 1), list;
}

const focusScopeAutoFocusOnMountText = "focusScope.autoFocusOnMount";

const focusScopeAutoFocusOnUnmountText = "focusScope.autoFocusOnUnmount";

const const_Pv = {
  bubbles: !1,
  cancelable: !0
};

function fn_Cj2(arg, arg2) {
  let host = arg2;
  for (; host;) {
    if (arg.contains(host)) return !0;
    host = host.getRootNode().host ?? null;
  }
  return !1;
}

function fn_Tj2(arg, {
  select = !1
} = {}) {
  const value = fn_en();
  for (const item of arg) if (fn_hs(item, {
    select
  }), fn_en() !== value) return !0;
}

function fn_xj(arg) {
  const value = fn_I1(arg),
    value2 = fn_Sv2(value, arg),
    value3 = fn_Sv2(value.reverse(), arg);
  return [value2, value3];
}

function fn_I1(arg) {
  const list = [],
    treeWalker = document.createTreeWalker(arg, NodeFilter.SHOW_ELEMENT, {
      acceptNode: arg2 => {
        const value = arg2.tagName === "INPUT" && arg2.type === "hidden";
        return arg2.disabled || arg2.hidden || value ? NodeFilter.FILTER_SKIP : arg2.tabIndex >= 0 ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
  for (; treeWalker.nextNode();) list.push(treeWalker.currentNode);
  return list.sort((value, value2) => value.tabIndex === value2.tabIndex ? 0 : value.tabIndex === 0 ? 1 : value2.tabIndex === 0 ? -1 : value.tabIndex - value2.tabIndex);
}

function fn_Sv2(arg, upTo) {
  for (const item of arg) if (!fn_Ej2(item, {
    upTo
  })) return item;
}

function fn_Ej2(parentElement, {
  upTo
}) {
  if (getComputedStyle(parentElement).visibility === "hidden") return !0;
  for (; parentElement;) {
    if (upTo !== void 0 && parentElement === upTo) return !1;
    if (getComputedStyle(parentElement).display === "none") return !0;
    parentElement = parentElement.parentElement;
  }
  return !1;
}

function fn_Aj2(arg) {
  return arg instanceof HTMLInputElement && "select" in arg;
}

function fn_hs(arg, {
  select = !1
} = {}) {
  if (arg && arg.focus) {
    const value = fn_en();
    arg.focus({
      preventScroll: !0
    }), arg !== value && fn_Aj2(arg) && select && arg.select();
  }
}

export var FocusScope = defineComponent({
  __name: "FocusScope",
  props: {
    loop: {
      type: Boolean,
      required: !1,
      default: !1
    },
    trapped: {
      type: Boolean,
      required: !1,
      default: !1
    },
    present: {
      type: Boolean,
      required: !1,
      default: !0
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
  emits: ["mountAutoFocus", "unmountAutoFocus"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      {
        currentRef,
        currentElement
      } = fn_He2(),
      state4 = ref(null),
      value3 = fn_Sj2(),
      state5 = reactive({
        paused: !1,
        pause() {
          this.paused = !0;
        },
        resume() {
          this.paused = !1;
        }
      });
    watchEffect(arg2 => {
      if (!const_Oo) return;
      const value4 = currentElement.value;
      if (!value.trapped) return;
      const ownerDocument = value4?.ownerDocument ?? document,
        value5 = value4 ? value4.getRootNode() : ownerDocument;
      function fn2(arg3) {
        if (state5.paused || !value4) return;
        const target = arg3.target;
        value4.contains(target) ? state4.value = target : fn_hs(state4.value, {
          select: !0
        });
      }
      function fn3(arg3) {
        if (state5.paused || !value4) return;
        const relatedTarget = arg3.relatedTarget;
        relatedTarget !== null && (value4.contains(relatedTarget) || fn_hs(state4.value, {
          select: !0
        }));
      }
      function fn4(arg3) {
        const value6 = state4.value;
        if (value6 === null || !arg3.some(item => item.removedNodes.length > 0)) return;
        const value7 = fn_en();
        value7 && value4.contains(value7) || value4.contains(value6) || fn_hs(value4);
      }
      function fn5(arg3) {
        if (state5.paused || !value4) return;
        const value6 = arg3.composedPath()[0];
        fn_Cj2(value4, value6) || fn_hs(state4.value, {
          select: !0
        });
      }
      value5.addEventListener("focusin", fn2), value5.addEventListener("focusout", fn3), value5 !== ownerDocument && ownerDocument.addEventListener("focusin", fn5);
      const mutationObserver = new MutationObserver(fn4);
      value4 && mutationObserver.observe(value4, {
        childList: !0,
        subtree: !0
      }), arg2(() => {
        value5.removeEventListener("focusin", fn2), value5.removeEventListener("focusout", fn3), value5 !== ownerDocument && ownerDocument.removeEventListener("focusin", fn5), mutationObserver.disconnect();
      });
    });
    function fn(arg2, arg3) {
      const customEvent = new CustomEvent(focusScopeAutoFocusOnMountText, const_Pv),
        fn2 = arg4 => value2("mountAutoFocus", arg4);
      arg2.addEventListener(focusScopeAutoFocusOnMountText, fn2), arg2.dispatchEvent(customEvent), arg2.removeEventListener(focusScopeAutoFocusOnMountText, fn2), customEvent.defaultPrevented || (fn_Tj2(fn_I1(arg2), {
        select: !0
      }), fn_en() === arg3 && fn_hs(arg2));
    }
    watchEffect(async arg2 => {
      const value4 = currentElement.value;
      if (await nextTick(), !value4) return;
      value.present !== !1 && value3.add(state5);
      const value5 = fn_en();
      !value4.contains(value5) && value.present !== !1 && fn(value4, value5), arg2(() => {
        const customEvent = new CustomEvent(focusScopeAutoFocusOnUnmountText, const_Pv),
          fn2 = arg3 => {
            value2("unmountAutoFocus", arg3);
          };
        value4.addEventListener(focusScopeAutoFocusOnUnmountText, fn2), value4.dispatchEvent(customEvent), value4.setAttribute("data-focus-scope-unmounting", ""), setTimeout(() => {
          customEvent.defaultPrevented || fn_hs(value5 ?? document.body, {
            select: !0
          }), value4.removeEventListener(focusScopeAutoFocusOnUnmountText, fn2), value3.remove(state5), value4.removeAttribute("data-focus-scope-unmounting");
        }, 0);
      });
    }), watch(() => value.present, async (arg2, arg3) => {
      if (!const_Oo) return;
      if (arg2 === !1 && arg3 === !0) {
        value3.remove(state5);
        return;
      }
      if (arg2 !== !0 || arg3 !== !1) return;
      value3.add(state5), await nextTick();
      const value4 = currentElement.value;
      if (!value4) return;
      const value5 = fn_en();
      value4.contains(value5) || fn(value4, value5);
    });
    function handleKeydown(arg2) {
      if (!value.loop && !value.trapped || state5.paused) return;
      const value4 = arg2.key === "Tab" && !arg2.altKey && !arg2.ctrlKey && !arg2.metaKey,
        value5 = fn_en();
      if (value4 && value5) {
        const currentTarget = arg2.currentTarget,
          [value6, value7] = fn_xj(currentTarget);
        value6 && value7 ? !arg2.shiftKey && value5 === value7 ? (arg2.preventDefault(), value.loop && fn_hs(value6, {
          select: !0
        })) : arg2.shiftKey && value5 === value6 && (arg2.preventDefault(), value.loop && fn_hs(value7, {
          select: !0
        })) : value5 === currentTarget && arg2.preventDefault();
      }
    }
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), {
      ref_key: "currentRef",
      ref: currentRef,
      tabindex: "-1",
      "as-child": arg.asChild,
      as: arg.as,
      onKeydown: handleKeydown
    }, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 8, ["as-child", "as"]));
  }
});

const menuItemSelectText = "menu.itemSelect";

const const_Rf = ["Enter", " "];

const const_Sj = ["ArrowDown", "PageUp", "Home"];

const const_P1 = ["ArrowUp", "PageDown", "End"];

const const_Rj = [...const_Sj, ...const_P1];

const const_Oj = {
  ltr: [...const_Rf, "ArrowRight"],
  rtl: [...const_Rf, "ArrowLeft"]
};

const const_Dj = {
  ltr: ["ArrowLeft"],
  rtl: ["ArrowRight"]
};

function fn_um(arg) {
  return arg ? "open" : "closed";
}

function fn_id(arg) {
  return arg === "indeterminate";
}

function fn_pm(arg) {
  return fn_id(arg) ? "indeterminate" : arg ? "checked" : "unchecked";
}

export function fn_Lj2(arg) {
  const {
    onEntryFocus,
    onEntryFocusOnce,
    ...value
  } = arg;
  return value;
}

function fn_Of2(arg) {
  const value = fn_en();
  for (const item of arg) if (item === value || (item.focus(), fn_en() !== value)) return;
}

function fn_Mj(arg, arg2) {
  const {
    x: value,
    y: value2
  } = arg;
  let value3 = !1;
  for (let count = 0, value4 = arg2.length - 1; count < arg2.length; value4 = count++) {
    const value5 = arg2[count].x,
      value6 = arg2[count].y,
      value7 = arg2[value4].x,
      value8 = arg2[value4].y;
    value6 > value2 != value8 > value2 && value < (value7 - value5) * (value2 - value6) / (value8 - value6) + value5 && (value3 = !value3);
  }
  return value3;
}

function fn_Nj2(arg, arg2) {
  if (!arg2) return !1;
  const value = {
    x: arg.clientX,
    y: arg.clientY
  };
  return fn_Mj(value, arg2);
}

function fn_zi2(arg) {
  return arg.pointerType === "mouse";
}

var DialogContentImpl = defineComponent({
  __name: "DialogContentImpl",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
    },
    trapFocus: {
      type: Boolean,
      required: !1
    },
    disableOutsidePointerEvents: {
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
    },
    present: {
      type: Boolean,
      required: !1
    }
  },
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside", "openAutoFocus", "closeAutoFocus"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      value3 = const_ls(),
      {
        forwardRef,
        currentElement
      } = fn_He2();
    return value3.titleId ||= fn_jn(void 0, "reka-dialog-title"), value3.descriptionId ||= fn_jn(void 0, "reka-dialog-description"), onMounted(() => {
      value3.contentElement = currentElement, fn_en() !== document.body && (value3.triggerElement.value = fn_en());
    }), (arg2, arg3) => (openBlock(), createBlock(unref(FocusScope), {
      "as-child": "",
      loop: "",
      trapped: value.trapFocus,
      present: value.present,
      onMountAutoFocus: arg3[5] || (arg3[5] = arg4 => value2("openAutoFocus", arg4)),
      onUnmountAutoFocus: arg3[6] || (arg3[6] = arg4 => value2("closeAutoFocus", arg4))
    }, {
      default: withCtx(() => [createVNode(unref(DismissableLayer), mergeProps({
        id: unref(value3).contentId,
        ref: unref(forwardRef),
        as: arg.as,
        "as-child": arg.asChild,
        present: value.present,
        "disable-outside-pointer-events": arg.disableOutsidePointerEvents,
        role: "dialog",
        "aria-describedby": unref(value3).descriptionId,
        "aria-labelledby": unref(value3).titleId,
        "data-state": unref(fn_um)(unref(value3).open.value)
      }, arg2.$attrs, {
        onDismiss: arg3[0] || (arg3[0] = arg4 => unref(value3).onOpenChange(!1)),
        onEscapeKeyDown: arg3[1] || (arg3[1] = arg4 => value2("escapeKeyDown", arg4)),
        onFocusOutside: arg3[2] || (arg3[2] = arg4 => value2("focusOutside", arg4)),
        onInteractOutside: arg3[3] || (arg3[3] = arg4 => value2("interactOutside", arg4)),
        onPointerDownOutside: arg3[4] || (arg3[4] = arg4 => value2("pointerDownOutside", arg4))
      }), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16, ["id", "as", "as-child", "present", "disable-outside-pointer-events", "aria-describedby", "aria-labelledby", "data-state"])]),
      _: 3
    }, 8, ["trapped", "present"]));
  }
});

var DialogContentModal = defineComponent({
  __name: "DialogContentModal",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
    },
    trapFocus: {
      type: Boolean,
      required: !1
    },
    disableOutsidePointerEvents: {
      type: Boolean,
      required: !1,
      default: !0
    },
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1
    },
    present: {
      type: Boolean,
      required: !0
    }
  },
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside", "openAutoFocus", "closeAutoFocus"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      value3 = const_ls(),
      value4 = fn__a2(value2),
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      computedValue = computed(() => value.present ? currentElement.value : void 0);
    fn_nu(computedValue);
    const computedValue2 = computed(() => {
      const {
        present,
        ...value5
      } = value;
      return value5;
    });
    return watch(() => value.present, (arg2, arg3) => {
      !arg2 && arg3 && value3.triggerElement.value?.focus();
    }), (arg2, arg3) => (openBlock(), createBlock(DialogContentImpl, mergeProps({
      ...computedValue2.value,
      ...unref(value4)
    }, {
      ref: unref(forwardRef),
      present: arg.present,
      "trap-focus": unref(value3).open.value,
      "disable-outside-pointer-events": value.disableOutsidePointerEvents,
      onCloseAutoFocus: arg3[0] || (arg3[0] = arg4 => {
        arg4.defaultPrevented || (arg4.preventDefault(), unref(value3).triggerElement.value?.focus());
      }),
      onPointerDownOutside: arg3[1] || (arg3[1] = arg4 => {
        const originalEvent = arg4.detail.originalEvent,
          value5 = originalEvent.button === 0 && originalEvent.ctrlKey === !0;
        (originalEvent.button === 2 || value5) && arg4.preventDefault();
      }),
      onFocusOutside: arg3[2] || (arg3[2] = arg4 => {
        arg4.preventDefault();
      })
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["present", "trap-focus", "disable-outside-pointer-events"]));
  }
});

var DialogContentNonModal = defineComponent({
  __name: "DialogContentNonModal",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
    },
    trapFocus: {
      type: Boolean,
      required: !1
    },
    disableOutsidePointerEvents: {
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
    },
    present: {
      type: Boolean,
      required: !0
    }
  },
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside", "openAutoFocus", "closeAutoFocus"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = fn__a2(emit);
    fn_He2();
    const value3 = const_ls(),
      state4 = ref(!1),
      state5 = ref(!1),
      computedValue = computed(() => {
        const {
          present,
          ...value4
        } = value;
        return value4;
      });
    return watch(() => value.present, (arg2, arg3) => {
      !arg2 && arg3 && (state4.value || value3.triggerElement.value?.focus(), state4.value = !1, state5.value = !1);
    }), (arg2, arg3) => (openBlock(), createBlock(DialogContentImpl, mergeProps({
      ...computedValue.value,
      ...unref(value2)
    }, {
      present: arg.present,
      "trap-focus": !1,
      "disable-outside-pointer-events": !1,
      onCloseAutoFocus: arg3[0] || (arg3[0] = arg4 => {
        arg4.defaultPrevented || (state4.value || unref(value3).triggerElement.value?.focus(), arg4.preventDefault()), state4.value = !1, state5.value = !1;
      }),
      onInteractOutside: arg3[1] || (arg3[1] = arg4 => {
        arg4.defaultPrevented || (state4.value = !0, arg4.detail.originalEvent.type === "pointerdown" && (state5.value = !0));
        const target = arg4.target;
        unref(value3).triggerElement.value?.contains(target) && arg4.preventDefault(), arg4.detail.originalEvent.type === "focusin" && state5.value && arg4.preventDefault();
      })
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["present"]));
  }
});

export var DialogContent = defineComponent({
  __name: "DialogContent",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
    },
    disableOutsidePointerEvents: {
      type: Boolean,
      required: !1,
      default: void 0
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
    const value = arg,
      value2 = emit,
      value3 = const_ls(),
      value4 = fn__a2(value2),
      {
        forwardRef
      } = fn_He2(),
      forceMount = computed(() => value.forceMount || !value3.unmountOnHide.value);
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_Os), {
      present: unref(value3).open.value,
      "force-mount": forceMount.value
    }, {
      default: withCtx(({
        present
      }) => [unref(value3).modal.value ? withDirectives((openBlock(), createBlock(DialogContentModal, mergeProps({
        key: 0,
        ref: unref(forwardRef),
        present: forceMount.value ? present : !0
      }, {
        ...value,
        ...unref(value4),
        ...arg2.$attrs
      }), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16, ["present"])), [[vShow, arg.forceMount || unref(value3).unmountOnHide.value || present]]) : withDirectives((openBlock(), createBlock(DialogContentNonModal, mergeProps({
        key: 1,
        ref: unref(forwardRef),
        present: forceMount.value ? present : !0
      }, {
        ...value,
        ...unref(value4),
        ...arg2.$attrs
      }), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16, ["present"])), [[vShow, arg.forceMount || unref(value3).unmountOnHide.value || present]])]),
      _: 3
    }, 8, ["present", "force-mount"]));
  }
});

export var DialogDescription = defineComponent({
  __name: "DialogDescription",
  props: {
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1,
      default: "p"
    }
  },
  setup(arg) {
    const value = arg;
    fn_He2();
    const value2 = const_ls();
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), mergeProps(value, {
      id: unref(value2).descriptionId
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["id"]));
  }
});

var DialogOverlayImpl = defineComponent({
  __name: "DialogOverlayImpl",
  props: {
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1
    },
    present: {
      type: Boolean,
      required: !1,
      default: !0
    }
  },
  setup(arg) {
    const value = arg,
      value2 = const_ls(),
      value3 = fn_tu(value.present);
    return watch(() => value.present, value4 => value3.value = value4), fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), {
      as: arg.as,
      "as-child": arg.asChild,
      "data-state": unref(value2).open.value ? "open" : "closed",
      style: {
        "pointer-events": "auto"
      },
      onPointerdown: arg3[0] || (arg3[0] = withModifiers(() => {}, ["left", "self", "prevent"]))
    }, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 8, ["as", "as-child", "data-state"]));
  }
});

export var DialogOverlay = defineComponent({
  __name: "DialogOverlay",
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
      required: !1
    }
  },
  setup(arg) {
    const value = arg,
      value2 = const_ls(),
      {
        forwardRef
      } = fn_He2(),
      forceMount = computed(() => value.forceMount || !value2.unmountOnHide.value);
    return (arg2, arg3) => unref(value2)?.modal.value ? (openBlock(), createBlock(unref(const_Os), {
      key: 0,
      present: unref(value2).open.value,
      "force-mount": forceMount.value
    }, {
      default: withCtx(({
        present
      }) => [withDirectives(createVNode(DialogOverlayImpl, mergeProps(arg2.$attrs, {
        ref: unref(forwardRef),
        as: arg.as,
        "as-child": arg.asChild,
        present: forceMount.value ? present : !0
      }), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16, ["as", "as-child", "present"]), [[vShow, arg.forceMount || unref(value2).unmountOnHide.value || present]])]),
      _: 3
    }, 8, ["present", "force-mount"])) : createCommentVNode("v-if", !0);
  }
});

export var Teleport2 = defineComponent({
  __name: "Teleport",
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
    const value = arg,
      value2 = const_Il({}),
      to = computed(() => value.to ?? value2.teleportTo?.value ?? "body"),
      value3 = fn__1();
    return (arg2, arg3) => unref(value3) || arg.forceMount ? (openBlock(), createBlock(Teleport, {
      key: 0,
      to: to.value,
      disabled: arg.disabled,
      defer: arg.defer
    }, [renderSlot(arg2.$slots, "default")], 8, ["to", "disabled", "defer"])) : createCommentVNode("v-if", !0);
  }
});

export var DialogPortal = defineComponent({
  __name: "DialogPortal",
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

export var DialogTitle = defineComponent({
  __name: "DialogTitle",
  props: {
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1,
      default: "h2"
    }
  },
  setup(arg) {
    const value = arg,
      value2 = const_ls();
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), mergeProps(value, {
      id: unref(value2).titleId
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["id"]));
  }
});

export var DialogTrigger = defineComponent({
  __name: "DialogTrigger",
  props: {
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
      value2 = const_ls(),
      {
        forwardRef,
        currentElement
      } = fn_He2();
    return value2.contentId ||= fn_jn(void 0, "reka-dialog-content"), onMounted(() => {
      value2.triggerElement.value = currentElement.value;
    }), (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), mergeProps(value, {
      ref: unref(forwardRef),
      type: arg.as === "button" ? "button" : void 0,
      "aria-haspopup": "dialog",
      "aria-expanded": unref(value2).open.value || !1,
      "aria-controls": unref(value2).open.value ? unref(value2).contentId : void 0,
      "data-state": unref(value2).open.value ? "open" : "closed",
      onClick: unref(value2).onOpenToggle
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["type", "aria-expanded", "aria-controls", "data-state", "onClick"]));
  }
});

export var AlertDialogAction = defineComponent({
  __name: "AlertDialogAction",
  props: {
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
    const value = arg;
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(DialogClose), normalizeProps(guardReactiveProps(value)), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

const [const_tB, const_nB] = fn_zt("AlertDialogContent");

export var AlertDialogContent = defineComponent({
  __name: "AlertDialogContent",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
    },
    disableOutsidePointerEvents: {
      type: Boolean,
      required: !1,
      default: void 0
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
    const value = arg,
      value2 = fn__a2(emit);
    fn_He2();
    const state4 = ref();
    return const_nB({
      onCancelElementChange: value3 => {
        state4.value = value3;
      }
    }), (arg2, arg3) => (openBlock(), createBlock(unref(DialogContent), mergeProps({
      ...value,
      ...unref(value2)
    }, {
      role: "alertdialog",
      onPointerDownOutside: arg3[0] || (arg3[0] = withModifiers(() => {}, ["prevent"])),
      onInteractOutside: arg3[1] || (arg3[1] = withModifiers(() => {}, ["prevent"])),
      onOpenAutoFocus: arg3[2] || (arg3[2] = () => {
        nextTick(() => {
          state4.value?.focus({
            preventScroll: !0
          });
        });
      })
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var AlertDialogCancel = defineComponent({
  __name: "AlertDialogCancel",
  props: {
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
      value2 = const_tB(),
      {
        forwardRef,
        currentElement
      } = fn_He2();
    return onMounted(() => {
      value2.onCancelElementChange(currentElement.value);
    }), (arg2, arg3) => (openBlock(), createBlock(unref(DialogClose), mergeProps(value, {
      ref: unref(forwardRef)
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var AlertDialogDescription = defineComponent({
  __name: "AlertDialogDescription",
  props: {
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1,
      default: "p"
    }
  },
  setup(arg) {
    const value = arg;
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(DialogDescription), normalizeProps(guardReactiveProps(value)), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var AlertDialogOverlay = defineComponent({
  __name: "AlertDialogOverlay",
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
      required: !1
    }
  },
  setup(arg) {
    const value = arg;
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(DialogOverlay), normalizeProps(guardReactiveProps(value)), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var AlertDialogPortal = defineComponent({
  __name: "AlertDialogPortal",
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

export var AlertDialogRoot = defineComponent({
  __name: "AlertDialogRoot",
  props: {
    open: {
      type: Boolean,
      required: !1
    },
    defaultOpen: {
      type: Boolean,
      required: !1
    },
    unmountOnHide: {
      type: Boolean,
      required: !1
    }
  },
  emits: ["update:open"],
  setup(arg, {
    emit
  }) {
    const value = fn_to(arg, emit);
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(DialogRoot), mergeProps(unref(value), {
      modal: !0
    }), {
      default: withCtx(arg4 => [renderSlot(arg2.$slots, "default", normalizeProps(guardReactiveProps(arg4)))]),
      _: 3
    }, 16));
  }
});

export var AlertDialogTitle = defineComponent({
  __name: "AlertDialogTitle",
  props: {
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1,
      default: "h2"
    }
  },
  setup(arg) {
    const value = arg;
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(DialogTitle), normalizeProps(guardReactiveProps(value)), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var AlertDialogTrigger = defineComponent({
  __name: "AlertDialogTrigger",
  props: {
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
    const value = arg;
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(DialogTrigger), normalizeProps(guardReactiveProps(value)), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

const dataRekaCollectionItemText = "data-reka-collection-item";

export function fn_ka2(arg = {}) {
  const {
      key: value = "",
      isProvider = !1
    } = arg,
    value2 = `${value}CollectionProvider`;
  let value3;
  isProvider ? (value3 = {
    collectionRef: ref(),
    itemMap: ref(new Map())
  }, provide(value2, value3)) : value3 = inject(value2);
  const getItem = (arg2, arg3 = !1) => {
      if (!value3.collectionRef.value) return;
      const value4 = value3.itemMap.value.get(arg2);
      return value4 && (arg3 || value4.ref.dataset.disabled !== "") ? value4 : void 0;
    },
    getItems = (arg2 = !1) => {
      const collectionRef = value3.collectionRef.value;
      if (!collectionRef) return [];
      const value4 = Array.from(collectionRef.querySelectorAll(`[${dataRekaCollectionItemText}]`)),
        map5 = new Map(value4.map((item, index) => [item, index])),
        value5 = Array.from(value3.itemMap.value.values()).sort((value6, value7) => (map5.get(value6.ref) ?? -1) - (map5.get(value7.ref) ?? -1));
      return arg2 ? value5 : value5.filter(item => item.ref.dataset.disabled !== "");
    },
    CollectionSlot = defineComponent({
      name: "CollectionSlot",
      inheritAttrs: !1,
      setup(arg2, {
        slots,
        attrs
      }) {
        const {
          primitiveElement,
          currentElement
        } = fn_Av();
        return watch(currentElement, () => {
          value3.collectionRef.value = currentElement.value;
        }), () => h(const_Sf2, {
          ref: primitiveElement,
          ...attrs
        }, slots);
      }
    }),
    CollectionItem = defineComponent({
      name: "CollectionItem",
      inheritAttrs: !1,
      props: {
        value: {
          validator: () => !0
        }
      },
      setup(value4, {
        slots,
        attrs
      }) {
        const {
          primitiveElement,
          currentElement
        } = fn_Av();
        return watchEffect(arg2 => {
          if (currentElement.value) {
            const value5 = markRaw(currentElement.value);
            value3.itemMap.value.set(value5, {
              ref: currentElement.value,
              value: value4.value
            }), arg2(() => value3.itemMap.value.delete(value5));
          }
        }), () => h(const_Sf2, {
          ...attrs,
          [dataRekaCollectionItemText]: "",
          ref: primitiveElement
        }, slots);
      }
    }),
    reactiveItems = computed(() => Array.from(value3.itemMap.value.values())),
    itemMapSize = computed(() => value3.itemMap.value.size);
  return {
    getItems,
    getItem,
    reactiveItems,
    itemMapSize,
    CollectionSlot,
    CollectionItem
  };
}

export var VisuallyHidden = defineComponent({
  __name: "VisuallyHidden",
  props: {
    feature: {
      type: String,
      required: !1,
      default: "focusable"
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
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), {
      as: arg.as,
      "as-child": arg.asChild,
      "aria-hidden": arg.feature === "fully-hidden" ? "true" : void 0,
      "data-hidden": arg.feature === "fully-hidden" ? "" : void 0,
      tabindex: arg.feature === "fully-hidden" ? "-1" : void 0,
      style: {
        position: "absolute",
        border: 0,
        width: "1px",
        height: "1px",
        padding: 0,
        margin: "-1px",
        overflow: "hidden",
        clip: "rect(0, 0, 0, 0)",
        clipPath: "inset(50%)",
        whiteSpace: "nowrap",
        wordWrap: "normal",
        top: "-1px",
        left: "-1px"
      }
    }, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 8, ["as", "as-child", "aria-hidden", "data-hidden", "tabindex"]));
  }
});

const rovingFocusGroupOnEntryFocusText = "rovingFocusGroup.onEntryFocus";

const const_wB = {
  bubbles: !1,
  cancelable: !0
};

const const_kB = {
  ArrowLeft: "prev",
  ArrowUp: "prev",
  ArrowRight: "next",
  ArrowDown: "next",
  PageUp: "first",
  Home: "first",
  PageDown: "last",
  End: "last"
};

function fn_SB(arg, arg2) {
  return arg2 !== "rtl" ? arg : arg === "ArrowLeft" ? "ArrowRight" : arg === "ArrowRight" ? "ArrowLeft" : arg;
}

export function fn_oxe(arg, arg2, arg3) {
  const value = fn_SB(arg.key, arg3);
  if (!(arg2 === "vertical" && ["ArrowLeft", "ArrowRight"].includes(value)) && !(arg2 === "horizontal" && ["ArrowUp", "ArrowDown"].includes(value))) return const_kB[value];
}

function fn_CB2(arg, preventScroll = !1) {
  const value = fn_en();
  for (const item of arg) if (item === value || (item.focus({
    preventScroll
  }), fn_en() !== value)) return;
}

const [const_M1, const_TB2] = fn_zt("PopperRoot");

export var PopperRoot = defineComponent({
  inheritAttrs: !1,
  __name: "PopperRoot",
  setup(arg) {
    const anchor = ref();
    return const_TB2({
      anchor,
      onAnchorChange: value => anchor.value = value
    }), (arg2, arg3) => renderSlot(arg2.$slots, "default");
  }
});

export var PopperAnchor = defineComponent({
  __name: "PopperAnchor",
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
    const value = arg,
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      value2 = const_M1();
    return watchPostEffect(() => {
      value2.onAnchorChange(value.reference ?? currentElement.value);
    }), (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), {
      ref: unref(forwardRef),
      as: arg.as,
      "as-child": arg.asChild
    }, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 8, ["as", "as-child"]));
  }
});

function fn_AB2(arg) {
  return arg !== null;
}

function fn_IB2(options3) {
  return {
    name: "transformOrigin",
    options: options3,
    fn(arg) {
      const {
          placement,
          rects,
          middlewareData
        } = arg,
        value = middlewareData.arrow?.centerOffset !== 0,
        value2 = value ? 0 : options3.arrowWidth,
        value3 = value ? 0 : options3.arrowHeight,
        [value4, value5] = fn_Df3(placement),
        value6 = {
          start: options3.dir === "rtl" ? "100%" : "0%",
          center: "50%",
          end: options3.dir === "rtl" ? "0%" : "100%"
        }[value5],
        value7 = {
          start: "0%",
          center: "50%",
          end: "100%"
        }[value5],
        value8 = (middlewareData.arrow?.x ?? 0) + value2 / 2,
        value9 = (middlewareData.arrow?.y ?? 0) + value3 / 2;
      let value10 = "",
        value11 = "";
      return value4 === "bottom" ? (value10 = value ? value6 : `${value8}px`, value11 = `${-value3}px`) : value4 === "top" ? (value10 = value ? value6 : `${value8}px`, value11 = `${rects.floating.height + value3}px`) : value4 === "right" ? (value10 = `${-value3}px`, value11 = value ? value7 : `${value9}px`) : value4 === "left" && (value10 = `${rects.floating.width + value3}px`, value11 = value ? value7 : `${value9}px`), {
        data: {
          x: value10,
          y: value11
        }
      };
    }
  };
}

function fn_Df3(arg) {
  const [value, value2 = "center"] = arg.split("-");
  return [value, value2];
}

const const_PB = ["top", "right", "bottom", "left"];

const min = Math.min;

const max13 = Math.max;

const round = Math.round;

const floor = Math.floor;

const fn_Es = arg => ({
  x: arg,
  y: arg
});

const const_SB = {
  left: "right",
  right: "left",
  bottom: "top",
  top: "bottom"
};

function fn_N1(arg, arg2, arg3) {
  return max13(arg, min(arg2, arg3));
}

function fn_Ss(arg, arg2) {
  return typeof arg == "function" ? arg(arg2) : arg;
}

function fn_ua3(arg) {
  return arg.split("-")[0];
}

function fn_lr(arg) {
  return arg.split("-")[1];
}

function fn_fm(arg) {
  return arg === "x" ? "y" : "x";
}

function fn_hm(arg) {
  return arg === "y" ? "height" : "width";
}

function fn_Yo(arg) {
  const value = arg[0];
  return value === "t" || value === "b" ? "y" : "x";
}

function fn_mm(arg) {
  return fn_fm(fn_Yo(arg));
}

function fn_RB2(arg, arg2, arg3) {
  arg3 === void 0 && (arg3 = !1);
  const value = fn_lr(arg),
    value2 = fn_mm(arg),
    value3 = fn_hm(value2);
  let value4 = value2 === "x" ? value === (arg3 ? "end" : "start") ? "right" : "left" : value === "start" ? "bottom" : "top";
  return arg2.reference[value3] > arg2.floating[value3] && (value4 = fn_ld(value4)), [value4, fn_ld(value4)];
}

function fn_OB(arg) {
  const value = fn_ld(arg);
  return [fn_Lf2(arg), value, fn_Lf2(value)];
}

function fn_Lf2(arg) {
  return arg.includes("start") ? arg.replace("start", "end") : arg.replace("end", "start");
}

const const_Ov = ["left", "right"];

const const_Dv = ["right", "left"];

const const_DB2 = ["top", "bottom"];

const const_LB = ["bottom", "top"];

function fn_MB(arg, arg2, arg3) {
  switch (arg) {
    case "top":
    case "bottom":
      return arg3 ? arg2 ? const_Dv : const_Ov : arg2 ? const_Ov : const_Dv;
    case "left":
    case "right":
      return arg2 ? const_DB2 : const_LB;
    default:
      return [];
  }
}

function fn_NB(arg, arg2, arg3, arg4) {
  const value = fn_lr(arg);
  let value2 = fn_MB(fn_ua3(arg), arg3 === "start", arg4);
  return value && (value2 = value2.map(item => item + "-" + value), arg2 && (value2 = value2.concat(value2.map(fn_Lf2)))), value2;
}

function fn_ld(arg) {
  const value = fn_ua3(arg);
  return const_SB[value] + arg.slice(value.length);
}

function fn_FB(arg) {
  var top, right, bottom, left;
  return {
    top: (top = arg.top) != null ? top : 0,
    right: (right = arg.right) != null ? right : 0,
    bottom: (bottom = arg.bottom) != null ? bottom : 0,
    left: (left = arg.left) != null ? left : 0
  };
}

function fn_F1(bottom) {
  return typeof bottom != "number" ? fn_FB(bottom) : {
    top: bottom,
    right: bottom,
    bottom,
    left: bottom
  };
}

function fn_cd(arg) {
  const {
    x: left,
    y: top,
    width,
    height
  } = arg;
  return {
    width,
    height,
    top,
    left,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top
  };
}

function fn_Lv2(arg, arg2, arg3) {
  let {
    reference,
    floating
  } = arg;
  const value = fn_Yo(arg2),
    value2 = fn_mm(arg2),
    value3 = fn_hm(value2),
    value4 = fn_ua3(arg2),
    value5 = value === "y",
    value6 = reference.x + reference.width / 2 - floating.width / 2,
    value7 = reference.y + reference.height / 2 - floating.height / 2,
    value8 = reference[value3] / 2 - floating[value3] / 2;
  let value9;
  switch (value4) {
    case "top":
      value9 = {
        x: value6,
        y: reference.y - floating.height
      };
      break;
    case "bottom":
      value9 = {
        x: value6,
        y: reference.y + reference.height
      };
      break;
    case "right":
      value9 = {
        x: reference.x + reference.width,
        y: value7
      };
      break;
    case "left":
      value9 = {
        x: reference.x - floating.width,
        y: value7
      };
      break;
    default:
      value9 = {
        x: reference.x,
        y: reference.y
      };
  }
  const value10 = fn_lr(arg2);
  return value10 && (value9[value2] += value8 * (value10 === "end" ? 1 : -1) * (arg3 && value5 ? -1 : 1)), value9;
}

async function detectOverflow(arg, arg2) {
  var value;
  arg2 === void 0 && (arg2 = {});
  const {
      x: value2,
      y: value3,
      platform,
      rects,
      elements,
      strategy
    } = arg,
    {
      boundary = "clippingAncestors",
      rootBoundary = "viewport",
      elementContext = "floating",
      altBoundary = !1,
      padding = 0
    } = fn_Ss(arg2, arg),
    value4 = fn_F1(padding),
    value5 = elements[altBoundary ? elementContext === "floating" ? "reference" : "floating" : elementContext],
    value6 = fn_cd(await platform.getClippingRect({
      element: (value = await (platform.isElement == null ? void 0 : platform.isElement(value5))) == null || value ? value5 : value5.contextElement || (await (platform.getDocumentElement == null ? void 0 : platform.getDocumentElement(elements.floating))),
      boundary,
      rootBoundary,
      strategy
    })),
    rect = elementContext === "floating" ? {
      x: value2,
      y: value3,
      width: rects.floating.width,
      height: rects.floating.height
    } : rects.reference,
    offsetParent = await (platform.getOffsetParent == null ? void 0 : platform.getOffsetParent(elements.floating)),
    value7 = (await (platform.isElement == null ? void 0 : platform.isElement(offsetParent))) && (await (platform.getScale == null ? void 0 : platform.getScale(offsetParent))) || {
      x: 1,
      y: 1
    },
    value8 = fn_cd(platform.convertOffsetParentRelativeRectToViewportRelativeRect ? await platform.convertOffsetParentRelativeRectToViewportRelativeRect({
      elements,
      rect,
      offsetParent,
      strategy
    }) : rect);
  return {
    top: (value6.top - value8.top + value4.top) / value7.y,
    bottom: (value8.bottom - value6.bottom + value4.bottom) / value7.y,
    left: (value6.left - value8.left + value4.left) / value7.x,
    right: (value8.right - value6.right + value4.right) / value7.x
  };
}

const const_BB = 50;

const fn_UB2 = async (reference, floating, arg) => {
  const {
      placement = "bottom",
      strategy = "absolute",
      middleware = [],
      platform
    } = arg,
    platform2 = platform.detectOverflow ? platform : {
      ...platform,
      detectOverflow
    },
    value = await (platform.isRTL == null ? void 0 : platform.isRTL(floating));
  let elementRects = await platform.getElementRects({
      reference,
      floating,
      strategy
    }),
    {
      x: value2,
      y: value3
    } = fn_Lv2(elementRects, placement, value),
    placement2 = placement,
    count = 0;
  const middlewareData = {};
  for (let count2 = 0; count2 < middleware.length; count2++) {
    const value4 = middleware[count2];
    if (!value4) continue;
    const {
        name,
        fn
      } = value4,
      {
        x: value5,
        y: value6,
        data,
        reset
      } = await fn({
        x: value2,
        y: value3,
        initialPlacement: placement,
        placement: placement2,
        strategy,
        middlewareData,
        rects: elementRects,
        platform: platform2,
        elements: {
          reference,
          floating
        }
      });
    value2 = value5 ?? value2, value3 = value6 ?? value3, middlewareData[name] = {
      ...middlewareData[name],
      ...data
    }, reset && count < const_BB && (count++, typeof reset == "object" && (reset.placement && (placement2 = reset.placement), reset.rects && (elementRects = reset.rects === !0 ? await platform.getElementRects({
      reference,
      floating,
      strategy
    }) : reset.rects), {
      x: value2,
      y: value3
    } = fn_Lv2(elementRects, placement2, value)), count2 = -1);
  }
  return {
    x: value2,
    y: value3,
    placement: placement2,
    strategy,
    middlewareData
  };
};

const fn_HB = options3 => ({
  name: "arrow",
  options: options3,
  async fn(arg) {
    const {
        x: value,
        y: value2,
        placement,
        rects,
        platform,
        elements,
        middlewareData
      } = arg,
      {
        element,
        padding = 0
      } = fn_Ss(options3, arg) || {};
    if (element == null) return {};
    const value3 = fn_F1(padding),
      value4 = {
        x: value,
        y: value2
      },
      value5 = fn_mm(placement),
      value6 = fn_hm(value5),
      dimensions = await platform.getDimensions(element),
      value7 = value5 === "y",
      value8 = value7 ? "top" : "left",
      value9 = value7 ? "bottom" : "right",
      value10 = value7 ? "clientHeight" : "clientWidth",
      value11 = rects.reference[value6] + rects.reference[value5] - value4[value5] - rects.floating[value6],
      value12 = value4[value5] - rects.reference[value5],
      value13 = await (platform.getOffsetParent == null ? void 0 : platform.getOffsetParent(element));
    let value14 = value13 ? value13[value10] : 0;
    (!value14 || !(await (platform.isElement == null ? void 0 : platform.isElement(value13)))) && (value14 = elements.floating[value10] || rects.floating[value6]);
    const value15 = value11 / 2 - value12 / 2,
      value16 = value14 / 2 - dimensions[value6] / 2 - 1,
      value17 = min(value3[value8], value16),
      value18 = min(value3[value9], value16),
      value19 = value14 - dimensions[value6] - value18,
      value20 = value14 / 2 - dimensions[value6] / 2 + value15,
      value21 = fn_N1(value17, value20, value19),
      reset = !middlewareData.arrow && fn_lr(placement) != null && value20 !== value21 && rects.reference[value6] / 2 - (value20 < value17 ? value17 : value18) - dimensions[value6] / 2 < 0,
      alignmentOffset = reset ? value20 < value17 ? value20 - value17 : value20 - value19 : 0;
    return {
      [value5]: value4[value5] + alignmentOffset,
      data: {
        [value5]: value21,
        centerOffset: value20 - value21 - alignmentOffset,
        ...(reset && {
          alignmentOffset
        })
      },
      reset
    };
  }
});

const fn_qB = function (options3) {
  return options3 === void 0 && (options3 = {}), {
    name: "flip",
    options: options3,
    async fn(arg) {
      var arrow, flip;
      const {
          placement,
          middlewareData,
          rects,
          initialPlacement,
          platform,
          elements
        } = arg,
        {
          mainAxis = !0,
          crossAxis = !0,
          fallbackPlacements,
          fallbackStrategy = "bestFit",
          fallbackAxisSideDirection = "none",
          flipAlignment = !0,
          ...value
        } = fn_Ss(options3, arg);
      if ((arrow = middlewareData.arrow) != null && arrow.alignmentOffset) return {};
      const value2 = fn_ua3(placement),
        value3 = fn_Yo(initialPlacement),
        value4 = fn_ua3(initialPlacement) === initialPlacement,
        value5 = await (platform.isRTL == null ? void 0 : platform.isRTL(elements.floating)),
        value6 = fallbackPlacements || (value4 || !flipAlignment ? [fn_ld(initialPlacement)] : fn_OB(initialPlacement)),
        value7 = fallbackAxisSideDirection !== "none";
      !fallbackPlacements && value7 && value6.push(...fn_NB(initialPlacement, flipAlignment, fallbackAxisSideDirection, value5));
      const list = [initialPlacement, ...value6],
        value8 = await platform.detectOverflow(arg, value),
        overflows = [];
      let overflows2 = ((flip = middlewareData.flip) == null ? void 0 : flip.overflows) || [];
      if (mainAxis && overflows.push(value8[value2]), crossAxis) {
        const value11 = fn_RB2(placement, rects, value5);
        overflows.push(value8[value11[0]], value8[value11[1]]);
      }
      if (overflows2 = [...overflows2, {
        placement,
        overflows
      }], !overflows.every(overflow => overflow <= 0)) {
        var flip2, value9;
        const index = (((flip2 = middlewareData.flip) == null ? void 0 : flip2.index) || 0) + 1,
          placement2 = list[index];
        if (placement2 && (!(crossAxis === "alignment" && value3 !== fn_Yo(placement2)) || overflows2.every(item => fn_Yo(item.placement) === value3 ? item.overflows[0] > 0 : !0))) return {
          data: {
            index,
            overflows: overflows2
          },
          reset: {
            placement: placement2
          }
        };
        let placement3 = (value9 = overflows2.filter(item => item.overflows[0] <= 0).sort((value11, value12) => value11.overflows[1] - value12.overflows[1])[0]) == null ? void 0 : value9.placement;
        if (!placement3) switch (fallbackStrategy) {
          case "bestFit":
            {
              var value10;
              const value11 = (value10 = overflows2.filter(item => {
                if (value7) {
                  const value12 = fn_Yo(item.placement);
                  return value12 === value3 || value12 === "y";
                }
                return !0;
              }).map(item => [item.placement, item.overflows.filter(overflow => overflow > 0).reduce((total, item2) => total + item2, 0)]).sort((value12, value13) => value12[1] - value13[1])[0]) == null ? void 0 : value10[0];
              value11 && (placement3 = value11);
              break;
            }
          case "initialPlacement":
            placement3 = initialPlacement;
            break;
        }
        if (placement !== placement3) return {
          reset: {
            placement: placement3
          }
        };
      }
      return {};
    }
  };
};

function fn_Mv(arg, arg2) {
  return {
    top: arg.top - arg2.height,
    right: arg.right - arg2.width,
    bottom: arg.bottom - arg2.height,
    left: arg.left - arg2.width
  };
}

function fn_Nv(arg) {
  return const_PB.some(item => arg[item] >= 0);
}

const fn_VB = function (options3) {
  return options3 === void 0 && (options3 = {}), {
    name: "hide",
    options: options3,
    async fn(arg) {
      const {
          rects,
          platform
        } = arg,
        {
          strategy = "referenceHidden",
          ...value
        } = fn_Ss(options3, arg);
      switch (strategy) {
        case "referenceHidden":
          {
            const value2 = await platform.detectOverflow(arg, {
                ...value,
                elementContext: "reference"
              }),
              referenceHiddenOffsets = fn_Mv(value2, rects.reference);
            return {
              data: {
                referenceHiddenOffsets,
                referenceHidden: fn_Nv(referenceHiddenOffsets)
              }
            };
          }
        case "escaped":
          {
            const value2 = await platform.detectOverflow(arg, {
                ...value,
                altBoundary: !0
              }),
              escapedOffsets = fn_Mv(value2, rects.floating);
            return {
              data: {
                escapedOffsets,
                escaped: fn_Nv(escapedOffsets)
              }
            };
          }
        default:
          return {};
      }
    }
  };
};

const set19 = new Set(["left", "top"]);

async function fn_WB(arg, arg2) {
  const {
      placement,
      platform,
      elements
    } = arg,
    value = await (platform.isRTL == null ? void 0 : platform.isRTL(elements.floating)),
    value2 = fn_ua3(placement),
    value3 = fn_lr(placement),
    value4 = fn_Yo(placement) === "y",
    value5 = set19.has(value2) ? -1 : 1,
    value6 = value && value4 ? -1 : 1,
    mainAxis = fn_Ss(arg2, arg);
  let {
    mainAxis: mainAxis2,
    crossAxis,
    alignmentAxis
  } = typeof mainAxis == "number" ? {
    mainAxis,
    crossAxis: 0,
    alignmentAxis: null
  } : {
    mainAxis: mainAxis.mainAxis || 0,
    crossAxis: mainAxis.crossAxis || 0,
    alignmentAxis: mainAxis.alignmentAxis
  };
  return value3 && typeof alignmentAxis == "number" && (crossAxis = value3 === "end" ? alignmentAxis * -1 : alignmentAxis), value4 ? {
    x: crossAxis * value6,
    y: mainAxis2 * value5
  } : {
    x: mainAxis2 * value5,
    y: crossAxis * value6
  };
}

const fn_zB = function (options3) {
  return options3 === void 0 && (options3 = 0), {
    name: "offset",
    options: options3,
    async fn(arg) {
      var offset, arrow;
      const {
          x: value,
          y: value2,
          placement,
          middlewareData
        } = arg,
        value3 = await fn_WB(arg, options3);
      return placement === ((offset = middlewareData.offset) == null ? void 0 : offset.placement) && (arrow = middlewareData.arrow) != null && arrow.alignmentOffset ? {} : {
        x: value + value3.x,
        y: value2 + value3.y,
        data: {
          ...value3,
          placement
        }
      };
    }
  };
};

const fn_KB = function (options3) {
  return options3 === void 0 && (options3 = {}), {
    name: "shift",
    options: options3,
    async fn(arg) {
      const {
          x: value,
          y: value2,
          placement,
          platform
        } = arg,
        {
          mainAxis = !0,
          crossAxis = !1,
          limiter = {
            fn: arg2 => {
              let {
                x: value11,
                y: value12
              } = arg2;
              return {
                x: value11,
                y: value12
              };
            }
          },
          ...value3
        } = fn_Ss(options3, arg),
        value4 = {
          x: value,
          y: value2
        },
        value5 = await platform.detectOverflow(arg, value3),
        value6 = fn_Yo(placement),
        value7 = fn_fm(value6);
      let value8 = value4[value7],
        value9 = value4[value6];
      const fn = (arg2, arg3) => fn_N1(arg3 + value5[arg2 === "y" ? "top" : "left"], arg3, arg3 - value5[arg2 === "y" ? "bottom" : "right"]);
      mainAxis && (value8 = fn(value7, value8)), crossAxis && (value9 = fn(value6, value9));
      const value10 = limiter.fn({
        ...arg,
        [value7]: value8,
        [value6]: value9
      });
      return {
        ...value10,
        data: {
          x: value10.x - value,
          y: value10.y - value2,
          enabled: {
            [value7]: mainAxis,
            [value6]: crossAxis
          }
        }
      };
    }
  };
};

const fn_GB = function (options3) {
  return options3 === void 0 && (options3 = {}), {
    options: options3,
    fn(arg) {
      var mainAxis, crossAxis;
      const {
          x: value,
          y: value2,
          placement,
          rects,
          middlewareData
        } = arg,
        {
          offset = 0,
          mainAxis: mainAxis2 = !0,
          crossAxis: crossAxis2 = !0
        } = fn_Ss(options3, arg),
        value3 = {
          x: value,
          y: value2
        },
        value4 = fn_Yo(placement),
        value5 = fn_fm(value4);
      let value6 = value3[value5],
        value7 = value3[value4];
      const mainAxis3 = fn_Ss(offset, arg),
        value8 = typeof mainAxis3 == "number" ? {
          mainAxis: mainAxis3,
          crossAxis: 0
        } : {
          mainAxis: (mainAxis = mainAxis3.mainAxis) != null ? mainAxis : 0,
          crossAxis: (crossAxis = mainAxis3.crossAxis) != null ? crossAxis : 0
        };
      if (mainAxis2) {
        const value9 = value5 === "y" ? "height" : "width",
          value10 = rects.reference[value5] - rects.floating[value9] + value8.mainAxis,
          value11 = rects.reference[value5] + rects.reference[value9] - value8.mainAxis;
        value6 < value10 ? value6 = value10 : value6 > value11 && (value6 = value11);
      }
      if (crossAxis2) {
        var offset2, offset3;
        const value9 = value5 === "y" ? "width" : "height",
          value10 = set19.has(fn_ua3(placement)),
          value11 = rects.reference[value4] - rects.floating[value9] + (value10 && ((offset2 = middlewareData.offset) == null ? void 0 : offset2[value4]) || 0) + (value10 ? 0 : value8.crossAxis),
          value12 = rects.reference[value4] + rects.reference[value9] + (value10 ? 0 : ((offset3 = middlewareData.offset) == null ? void 0 : offset3[value4]) || 0) - (value10 ? value8.crossAxis : 0);
        value7 < value11 ? value7 = value11 : value7 > value12 && (value7 = value12);
      }
      return {
        [value5]: value6,
        [value4]: value7
      };
    }
  };
};

const fn_QB2 = function (options3) {
  return options3 === void 0 && (options3 = {}), {
    name: "size",
    options: options3,
    async fn(arg) {
      const {
          placement,
          rects,
          platform,
          elements
        } = arg,
        {
          apply = () => {},
          ...value
        } = fn_Ss(options3, arg),
        value2 = await platform.detectOverflow(arg, value),
        value3 = fn_ua3(placement),
        value4 = fn_lr(placement),
        value5 = fn_Yo(placement) === "y",
        {
          width,
          height
        } = rects.floating;
      let value6, value7;
      value3 === "top" || value3 === "bottom" ? (value6 = value3, value7 = value4 === ((await (platform.isRTL == null ? void 0 : platform.isRTL(elements.floating))) ? "start" : "end") ? "left" : "right") : (value7 = value3, value6 = value4 === "end" ? "top" : "bottom");
      const value8 = height - value2.top - value2.bottom,
        value9 = width - value2.left - value2.right,
        value10 = min(height - value2[value6], value8),
        value11 = min(width - value2[value7], value9),
        shift = arg.middlewareData.shift,
        value12 = !shift;
      let availableHeight = value10,
        availableWidth = value11;
      shift != null && shift.enabled.x && (availableWidth = value9), shift != null && shift.enabled.y && (availableHeight = value8), value12 && !value4 && (value5 ? availableWidth = width - 2 * max13(value2.left, value2.right) : availableHeight = height - 2 * max13(value2.top, value2.bottom)), await apply({
        ...arg,
        availableWidth,
        availableHeight
      });
      const dimensions = await platform.getDimensions(elements.floating);
      return width !== dimensions.width || height !== dimensions.height ? {
        reset: {
          rects: !0
        }
      } : {};
    }
  };
};

function fn_ru2() {
  return typeof window < "u";
}

function fn_ei(arg) {
  return fn_gm(arg) ? (arg.nodeName || "").toLowerCase() : "#document";
}

function fn_Vn(arg) {
  var ownerDocument;
  return (arg == null || (ownerDocument = arg.ownerDocument) == null ? void 0 : ownerDocument.defaultView) || window;
}

function getDocumentElement(arg) {
  var value;
  return (value = (fn_gm(arg) ? arg.ownerDocument : arg.document) || window.document) == null ? void 0 : value.documentElement;
}

function fn_gm(arg) {
  return fn_ru2() ? arg instanceof Node || arg instanceof fn_Vn(arg).Node : !1;
}

function isElement(arg) {
  return fn_ru2() ? arg instanceof Element || arg instanceof fn_Vn(arg).Element : !1;
}

function fn_Sa(arg) {
  return fn_ru2() ? arg instanceof HTMLElement || arg instanceof fn_Vn(arg).HTMLElement : !1;
}

function fn_Fv2(arg) {
  return !fn_ru2() || typeof ShadowRoot > "u" ? !1 : arg instanceof ShadowRoot || arg instanceof fn_Vn(arg).ShadowRoot;
}

function fn_lu(arg) {
  const {
    overflow,
    overflowX,
    overflowY,
    display
  } = fn_rs(arg);
  return /auto|scroll|overlay|hidden|clip/.test(overflow + overflowY + overflowX) && display !== "inline" && display !== "contents";
}

function fn_YB(arg) {
  return /^(table|td|th)$/.test(fn_ei(arg));
}

function fn_cu(arg) {
  try {
    if (arg.matches(":popover-open")) return !0;
  } catch {}
  try {
    return arg.matches(":modal");
  } catch {
    return !1;
  }
}

const const_XB2 = /transform|translate|scale|rotate|perspective|filter/;

const const_JB = /paint|layout|strict|content/;

const fn_Ia = arg => !!arg && arg !== "none";

let const_cp2;

function fn_bm(arg) {
  const value = isElement(arg) ? fn_rs(arg) : arg;
  return fn_Ia(value.transform) || fn_Ia(value.translate) || fn_Ia(value.scale) || fn_Ia(value.rotate) || fn_Ia(value.perspective) || !fn_vm() && (fn_Ia(value.backdropFilter) || fn_Ia(value.filter)) || const_XB2.test(value.willChange || "") || const_JB.test(value.contain || "");
}

function fn_ZB2(arg) {
  let value = fn_Qa(arg);
  for (; fn_Sa(value) && !fn_dl(value);) {
    if (fn_bm(value)) return value;
    if (fn_cu(value)) return null;
    value = fn_Qa(value);
  }
  return null;
}

function fn_vm() {
  return const_cp2 == null && (const_cp2 = typeof CSS < "u" && CSS.supports && CSS.supports("-webkit-backdrop-filter", "none")), const_cp2;
}

function fn_dl(arg) {
  return /^(html|body|#document)$/.test(fn_ei(arg));
}

function fn_rs(arg) {
  return fn_Vn(arg).getComputedStyle(arg);
}

function fn_du2(arg) {
  return isElement(arg) ? {
    scrollLeft: arg.scrollLeft,
    scrollTop: arg.scrollTop
  } : {
    scrollLeft: arg.scrollX,
    scrollTop: arg.scrollY
  };
}

function fn_Qa(arg) {
  if (fn_ei(arg) === "html") return arg;
  const value = arg.assignedSlot || arg.parentNode || fn_Fv2(arg) && arg.host || getDocumentElement(arg);
  return fn_Fv2(value) ? value.host : value;
}

function fn_B12(arg) {
  const value = fn_Qa(arg);
  return fn_dl(value) ? (arg.ownerDocument || arg).body : fn_Sa(value) && fn_lu(value) ? value : fn_B12(value);
}

function fn_ul(arg, arg2, arg3) {
  var ownerDocument;
  arg2 === void 0 && (arg2 = []), arg3 === void 0 && (arg3 = !0);
  const value = fn_B12(arg),
    value2 = value === ((ownerDocument = arg.ownerDocument) == null ? void 0 : ownerDocument.body),
    value3 = fn_Vn(value);
  if (value2) {
    const value4 = fn_Mf(value3);
    return arg2.concat(value3, value3.visualViewport || [], fn_lu(value) ? value : [], value4 && arg3 ? fn_ul(value4) : []);
  } else return arg2.concat(value, fn_ul(value, [], arg3));
}

function fn_Mf(arg) {
  return arg.parent && Object.getPrototypeOf(arg.parent) ? arg.frameElement : null;
}

function fn_U1(arg) {
  const value = fn_rs(arg);
  let width = parseFloat(value.width) || 0,
    height = parseFloat(value.height) || 0;
  const value2 = fn_Sa(arg),
    value3 = value2 ? arg.offsetWidth : width,
    value4 = value2 ? arg.offsetHeight : height,
    value5 = round(width) !== value3 || round(height) !== value4;
  return value5 && (width = value3, height = value4), {
    width,
    height,
    $: value5
  };
}

function fn_ym(arg) {
  return isElement(arg) ? arg : arg.contextElement;
}

function getScale(arg) {
  const value = fn_ym(arg);
  if (!fn_Sa(value)) return fn_Es(1);
  const boundingClientRect = value.getBoundingClientRect(),
    {
      width,
      height,
      $: value2
    } = fn_U1(value);
  let value3 = (value2 ? round(boundingClientRect.width) : boundingClientRect.width) / width,
    value4 = (value2 ? round(boundingClientRect.height) : boundingClientRect.height) / height;
  return (!value3 || !Number.isFinite(value3)) && (value3 = 1), (!value4 || !Number.isFinite(value4)) && (value4 = 1), {
    x: value3,
    y: value4
  };
}

const const_eU2 = fn_Es(0);

function fn_H12(arg) {
  const value = fn_Vn(arg);
  return !fn_vm() || !value.visualViewport ? const_eU2 : {
    x: value.visualViewport.offsetLeft,
    y: value.visualViewport.offsetTop
  };
}

function fn_tU2(arg, arg2, arg3) {
  return arg2 === void 0 && (arg2 = !1), !!arg3 && arg2 && arg3 === fn_Vn(arg);
}

function fn_Ya2(arg, arg2, arg3, arg4) {
  arg2 === void 0 && (arg2 = !1), arg3 === void 0 && (arg3 = !1);
  const boundingClientRect = arg.getBoundingClientRect(),
    value = fn_ym(arg);
  let scale = fn_Es(1);
  arg2 && (arg4 ? isElement(arg4) && (scale = getScale(arg4)) : scale = getScale(arg));
  const value2 = fn_tU2(value, arg3, arg4) ? fn_H12(value) : fn_Es(0);
  let value3 = (boundingClientRect.left + value2.x) / scale.x,
    value4 = (boundingClientRect.top + value2.y) / scale.y,
    width = boundingClientRect.width / scale.x,
    height = boundingClientRect.height / scale.y;
  if (value && arg4) {
    const value5 = fn_Vn(value),
      value6 = isElement(arg4) ? fn_Vn(arg4) : arg4;
    let value7 = value5,
      value8 = fn_Mf(value7);
    for (; value8 && value6 !== value7;) {
      const scale2 = getScale(value8),
        boundingClientRect2 = value8.getBoundingClientRect(),
        value9 = fn_rs(value8),
        value10 = boundingClientRect2.left + (value8.clientLeft + parseFloat(value9.paddingLeft)) * scale2.x,
        value11 = boundingClientRect2.top + (value8.clientTop + parseFloat(value9.paddingTop)) * scale2.y;
      value3 *= scale2.x, value4 *= scale2.y, width *= scale2.x, height *= scale2.y, value3 += value10, value4 += value11, value7 = fn_Vn(value8), value8 = fn_Mf(value7);
    }
  }
  return fn_cd({
    width,
    height,
    x: value3,
    y: value4
  });
}

function fn_uu2(arg, arg2) {
  const scrollLeft = fn_du2(arg).scrollLeft;
  return arg2 ? arg2.left + scrollLeft : fn_Ya2(getDocumentElement(arg)).left + scrollLeft;
}

function fn_q1(arg, arg2) {
  const boundingClientRect = arg.getBoundingClientRect(),
    value = boundingClientRect.left + arg2.scrollLeft - fn_uu2(arg, boundingClientRect),
    value2 = boundingClientRect.top + arg2.scrollTop;
  return {
    x: value,
    y: value2
  };
}

function convertOffsetParentRelativeRectToViewportRelativeRect(arg) {
  let {
    elements,
    rect,
    offsetParent,
    strategy
  } = arg;
  const value = strategy === "fixed",
    documentElement = getDocumentElement(offsetParent),
    value2 = elements ? fn_cu(elements.floating) : !1;
  if (offsetParent === documentElement || value2 && value) return rect;
  let value3 = {
      scrollLeft: 0,
      scrollTop: 0
    },
    scale = fn_Es(1);
  const value4 = fn_Es(0),
    value5 = fn_Sa(offsetParent);
  if ((value5 || !value) && ((fn_ei(offsetParent) !== "body" || fn_lu(documentElement)) && (value3 = fn_du2(offsetParent)), value5)) {
    const value7 = fn_Ya2(offsetParent);
    scale = getScale(offsetParent), value4.x = value7.x + offsetParent.clientLeft, value4.y = value7.y + offsetParent.clientTop;
  }
  const value6 = documentElement && !value5 && !value ? fn_q1(documentElement, value3) : fn_Es(0);
  return {
    width: rect.width * scale.x,
    height: rect.height * scale.y,
    x: rect.x * scale.x - value3.scrollLeft * scale.x + value4.x + value6.x,
    y: rect.y * scale.y - value3.scrollTop * scale.y + value4.y + value6.y
  };
}

function getClientRects(arg) {
  return arg.getClientRects ? Array.from(arg.getClientRects()) : [];
}

function fn_sU2(arg) {
  const value = fn_du2(arg),
    body = arg.ownerDocument.body,
    width = max13(arg.scrollWidth, arg.clientWidth, body.scrollWidth, body.clientWidth),
    height = max13(arg.scrollHeight, arg.clientHeight, body.scrollHeight, body.clientHeight);
  let value2 = -value.scrollLeft + fn_uu2(arg);
  const value3 = -value.scrollTop;
  return fn_rs(body).direction === "rtl" && (value2 += max13(arg.clientWidth, body.clientWidth) - width), {
    width,
    height,
    x: value2,
    y: value3
  };
}

const const_aU = 25;

function fn_iU(arg, arg2, arg3) {
  arg3 === void 0 && (arg3 = "viewport");
  const value = arg3 === "layoutViewport",
    value2 = fn_Vn(arg),
    documentElement = getDocumentElement(arg),
    visualViewport = value2.visualViewport;
  let width = documentElement.clientWidth,
    height = documentElement.clientHeight,
    offsetLeft = 0,
    offsetTop = 0;
  if (visualViewport) {
    const value3 = !fn_vm() || arg2 === "fixed";
    value ? value3 || (offsetLeft = -visualViewport.offsetLeft, offsetTop = -visualViewport.offsetTop) : (width = visualViewport.width, height = visualViewport.height, value3 && (offsetLeft = visualViewport.offsetLeft, offsetTop = visualViewport.offsetTop));
  }
  if (fn_uu2(documentElement) <= 0) {
    const ownerDocument = documentElement.ownerDocument,
      body = ownerDocument.body,
      value3 = getComputedStyle(body),
      value4 = ownerDocument.compatMode === "CSS1Compat" && parseFloat(value3.marginLeft) + parseFloat(value3.marginRight) || 0,
      value5 = Math.abs(documentElement.clientWidth - body.clientWidth - value4),
      value6 = getComputedStyle(documentElement).scrollbarGutter === "stable both-edges" ? value5 / 2 : value5;
    value6 <= const_aU && (width -= value6);
  }
  return {
    width,
    height,
    x: offsetLeft,
    y: offsetTop
  };
}

function fn_rU3(arg, arg2) {
  const value = fn_Ya2(arg, !0, arg2 === "fixed"),
    value2 = value.top + arg.clientTop,
    value3 = value.left + arg.clientLeft,
    scale = getScale(arg),
    width = arg.clientWidth * scale.x,
    height = arg.clientHeight * scale.y,
    value4 = value3 * scale.x,
    value5 = value2 * scale.y;
  return {
    width,
    height,
    x: value4,
    y: value5
  };
}

function fn_jv(arg, arg2, arg3) {
  let value;
  if (arg2 === "viewport" || arg2 === "layoutViewport") value = fn_iU(arg, arg3, arg2);else if (arg2 === "document") value = fn_sU2(getDocumentElement(arg));else if (isElement(arg2)) value = fn_rU3(arg2, arg3);else {
    const value2 = fn_H12(arg);
    value = {
      x: arg2.x - value2.x,
      y: arg2.y - value2.y,
      width: arg2.width,
      height: arg2.height
    };
  }
  return fn_cd(value);
}

function fn_lU2(arg, arg2) {
  const value = arg2.get(arg);
  if (value) return value;
  let value2 = fn_ul(arg, [], !1).filter(item => isElement(item) && fn_ei(item) !== "body"),
    value3 = null;
  const value4 = fn_rs(arg).position === "fixed";
  let value5 = value4 ? fn_Qa(arg) : arg;
  for (; isElement(value5) && !fn_dl(value5);) {
    const value6 = fn_rs(value5),
      value7 = fn_bm(value5),
      value8 = value3 ? value3.position : value4 ? "fixed" : "";
    !value7 && (value8 === "fixed" || value8 === "absolute" && value6.position === "static") ? value2 = value2.filter(item => item !== value5) : value3 = value6, value5 = fn_Qa(value5);
  }
  return arg2.set(arg, value2), value2;
}

function getClippingRect(arg) {
  let {
    element,
    boundary,
    rootBoundary,
    strategy
  } = arg;
  const list = [...(boundary === "clippingAncestors" ? fn_cu(element) ? [] : fn_lU2(element, this._c) : [].concat(boundary)), rootBoundary],
    value = fn_jv(element, list[0], strategy);
  let top = value.top,
    right = value.right,
    bottom = value.bottom,
    left = value.left;
  for (let count = 1; count < list.length; count++) {
    const value2 = fn_jv(element, list[count], strategy);
    top = max13(value2.top, top), right = min(value2.right, right), bottom = min(value2.bottom, bottom), left = max13(value2.left, left);
  }
  return {
    width: right - left,
    height: bottom - top,
    x: left,
    y: top
  };
}

function getDimensions(arg) {
  const {
    width,
    height
  } = fn_U1(arg);
  return {
    width,
    height
  };
}

function fn_uU3(arg, arg2, arg3) {
  const value = fn_Sa(arg2),
    documentElement = getDocumentElement(arg2),
    value2 = arg3 === "fixed",
    value3 = fn_Ya2(arg, !0, value2, arg2);
  let value4 = {
    scrollLeft: 0,
    scrollTop: 0
  };
  const value5 = fn_Es(0);
  if ((value || !value2) && ((fn_ei(arg2) !== "body" || fn_lu(documentElement)) && (value4 = fn_du2(arg2)), value)) {
    const value9 = fn_Ya2(arg2, !0, value2, arg2);
    value5.x = value9.x + arg2.clientLeft, value5.y = value9.y + arg2.clientTop;
  }
  !value && documentElement && (value5.x = fn_uu2(documentElement));
  const value6 = documentElement && !value && !value2 ? fn_q1(documentElement, value4) : fn_Es(0),
    value7 = value3.left + value4.scrollLeft - value5.x - value6.x,
    value8 = value3.top + value4.scrollTop - value5.y - value6.y;
  return {
    x: value7,
    y: value8,
    width: value3.width,
    height: value3.height
  };
}

function fn_dp3(arg) {
  return fn_rs(arg).position === "static";
}

function fn_Bv2(arg, arg2) {
  if (!fn_Sa(arg) || fn_rs(arg).position === "fixed") return null;
  if (arg2) return arg2(arg);
  let offsetParent = arg.offsetParent;
  return getDocumentElement(arg) === offsetParent && (offsetParent = offsetParent.ownerDocument.body), offsetParent;
}

function getOffsetParent(arg, arg2) {
  const value = fn_Vn(arg);
  if (fn_cu(arg)) return value;
  if (!fn_Sa(arg)) {
    let value3 = fn_Qa(arg);
    for (; value3 && !fn_dl(value3);) {
      if (isElement(value3) && !fn_dp3(value3)) return value3;
      value3 = fn_Qa(value3);
    }
    return value;
  }
  let value2 = fn_Bv2(arg, arg2);
  for (; value2 && fn_YB(value2) && fn_dp3(value2);) value2 = fn_Bv2(value2, arg2);
  return value2 && fn_dl(value2) && fn_dp3(value2) && !fn_bm(value2) ? value : value2 || fn_ZB2(arg) || value;
}

const getElementRects = async function (arg) {
  const getOffsetParent2 = this.getOffsetParent || getOffsetParent,
    getDimensions2 = this.getDimensions,
    value = await getDimensions2(arg.floating);
  return {
    reference: fn_uU3(arg.reference, await getOffsetParent2(arg.floating), arg.strategy),
    floating: {
      x: 0,
      y: 0,
      width: value.width,
      height: value.height
    }
  };
};

function isRTL(arg) {
  return fn_rs(arg).direction === "rtl";
}

const const_hU = {
  convertOffsetParentRelativeRectToViewportRelativeRect,
  getDocumentElement,
  getClippingRect,
  getOffsetParent,
  getElementRects,
  getClientRects,
  getDimensions,
  getScale,
  isElement,
  isRTL
};

function fn_W12(arg, arg2) {
  return arg.x === arg2.x && arg.y === arg2.y && arg.width === arg2.width && arg.height === arg2.height;
}

function fn_mU(arg, arg2, arg3) {
  let intersectionObserver = null,
    value;
  const documentElement = getDocumentElement(arg);
  function fn() {
    var value3;
    clearTimeout(value), (value3 = intersectionObserver) == null || value3.disconnect(), intersectionObserver = null;
  }
  function fn2(arg4, arg5) {
    arg4 === void 0 && (arg4 = !1), arg5 === void 0 && (arg5 = 1), fn();
    const boundingClientRect = arg.getBoundingClientRect(),
      {
        left,
        top,
        width,
        height
      } = boundingClientRect;
    if (arg4 || arg2(), !width || !height) return;
    const value3 = floor(top),
      value4 = floor(documentElement.clientWidth - (left + width)),
      value5 = floor(documentElement.clientHeight - (top + height)),
      value6 = floor(left),
      value7 = {
        rootMargin: -value3 + "px " + -value4 + "px " + -value5 + "px " + -value6 + "px",
        threshold: max13(0, min(1, arg5)) || 1
      };
    let value8 = !0;
    function fn4(arg6) {
      const intersectionRatio = arg6[0].intersectionRatio;
      if (!fn_W12(boundingClientRect, arg.getBoundingClientRect())) return fn2();
      if (intersectionRatio !== arg5) {
        if (!value8) return fn2();
        intersectionRatio ? fn2(!1, intersectionRatio) : value = setTimeout(() => {
          fn2(!1, 1e-7);
        }, 1e3);
      }
      value8 = !1;
    }
    try {
      intersectionObserver = new IntersectionObserver(fn4, {
        ...value7,
        root: documentElement.ownerDocument
      });
    } catch {
      intersectionObserver = new IntersectionObserver(fn4, value7);
    }
    intersectionObserver.observe(arg);
  }
  const value2 = fn_Vn(arg),
    fn3 = () => fn2(arg3);
  return value2.addEventListener("resize", fn3), fn2(!0), () => {
    value2.removeEventListener("resize", fn3), fn();
  };
}

function fn_gU(arg, arg2, arg3, arg4) {
  arg4 === void 0 && (arg4 = {});
  const {
      ancestorScroll = !0,
      ancestorResize = !0,
      elementResize = typeof ResizeObserver == "function",
      layoutShift = typeof IntersectionObserver == "function",
      animationFrame = !1
    } = arg4,
    value = fn_ym(arg),
    value2 = ancestorScroll || ancestorResize ? [...(value ? fn_ul(value) : []), ...(arg2 ? fn_ul(arg2) : [])] : [];
  value2.forEach(item => {
    ancestorScroll && item.addEventListener("scroll", arg3), ancestorResize && item.addEventListener("resize", arg3);
  });
  const value3 = value && layoutShift ? fn_mU(value, arg3, ancestorResize) : null;
  let value4 = -1,
    resizeObserver = null;
  elementResize && (resizeObserver = new ResizeObserver(arg5 => {
    let [value7] = arg5;
    value7 && value7.target === value && resizeObserver && arg2 && (resizeObserver.unobserve(arg2), cancelAnimationFrame(value4), value4 = requestAnimationFrame(() => {
      var value8;
      (value8 = resizeObserver) == null || value8.observe(arg2);
    })), arg3();
  }), value && !animationFrame && resizeObserver.observe(value), arg2 && resizeObserver.observe(arg2));
  let value5,
    value6 = animationFrame ? fn_Ya2(arg) : null;
  animationFrame && fn();
  function fn() {
    const value7 = fn_Ya2(arg);
    value6 && !fn_W12(value6, value7) && arg3(), value6 = value7, value5 = requestAnimationFrame(fn);
  }
  return arg3(), () => {
    var value7;
    value2.forEach(item => {
      ancestorScroll && item.removeEventListener("scroll", arg3), ancestorResize && item.removeEventListener("resize", arg3);
    }), value3?.(), (value7 = resizeObserver) == null || value7.disconnect(), resizeObserver = null, animationFrame && cancelAnimationFrame(value5);
  };
}

const fn_SU3 = (arg, arg2, arg3) => {
  const map5 = new Map(),
    value = arg3 ?? {},
    platform = {
      ...const_hU,
      ...value.platform,
      _c: map5
    };
  return fn_UB2(arg, arg2, {
    ...value,
    platform
  });
};

function fn_CU2(arg) {
  return arg != null && typeof arg == "object" && "$el" in arg;
}

function fn_Nf(arg) {
  if (fn_CU2(arg)) {
    const $el = arg.$el;
    return fn_gm($el) && fn_ei($el) === "#comment" ? null : $el;
  }
  return arg;
}

function fn_TU3(options3) {
  return {
    name: "arrow",
    options: options3,
    fn(arg) {
      const element = fn_Nf(toValue(options3.element));
      return element == null ? {} : fn_HB({
        element,
        padding: options3.padding
      }).fn(arg);
    }
  };
}

function fn_z1(arg) {
  return typeof window > "u" ? 1 : (arg.ownerDocument.defaultView || window).devicePixelRatio || 1;
}

function fn_Hv2(arg, arg2) {
  const value = fn_z1(arg);
  return Math.round(arg2 * value) / value;
}

function fn_xU(arg, arg2, arg3) {
  arg3 === void 0 && (arg3 = {});
  const whileElementsMounted = arg3.whileElementsMounted,
    computedValue = computed(() => {
      var value2;
      return (value2 = toValue(arg3.open)) != null ? value2 : !0;
    }),
    middleware = computed(() => toValue(arg3.middleware)),
    placement = computed(() => {
      var value2;
      return (value2 = toValue(arg3.placement)) != null ? value2 : "bottom";
    }),
    strategy = computed(() => {
      var value2;
      return (value2 = toValue(arg3.strategy)) != null ? value2 : "absolute";
    }),
    computedValue2 = computed(() => {
      var value2;
      return (value2 = toValue(arg3.transform)) != null ? value2 : !0;
    }),
    computedValue3 = computed(() => fn_Nf(arg.value)),
    computedValue4 = computed(() => fn_Nf(arg2.value)),
    state4 = ref(0),
    state5 = ref(0),
    position = ref(strategy.value),
    placement2 = ref(placement.value),
    middlewareData = shallowRef({}),
    state6 = ref(!1),
    floatingStyles = computed(() => {
      const value2 = {
        position: position.value,
        left: "0",
        top: "0"
      };
      if (!computedValue4.value) return value2;
      const value3 = fn_Hv2(computedValue4.value, state4.value),
        value4 = fn_Hv2(computedValue4.value, state5.value);
      return computedValue2.value ? {
        ...value2,
        transform: "translate(" + value3 + "px, " + value4 + "px)",
        ...(fn_z1(computedValue4.value) >= 1.5 && {
          willChange: "transform"
        })
      } : {
        position: position.value,
        left: value3 + "px",
        top: value4 + "px"
      };
    });
  let value;
  function update() {
    if (computedValue3.value == null || computedValue4.value == null) return;
    const value2 = computedValue.value;
    fn_SU3(computedValue3.value, computedValue4.value, {
      middleware: middleware.value,
      placement: placement.value,
      strategy: strategy.value
    }).then(result => {
      state4.value = result.x, state5.value = result.y, position.value = result.strategy, placement2.value = result.placement, middlewareData.value = result.middlewareData, state6.value = value2 !== !1;
    });
  }
  function fn() {
    typeof value == "function" && (value(), value = void 0);
  }
  function fn2() {
    if (fn(), whileElementsMounted === void 0) {
      update();
      return;
    }
    if (computedValue3.value != null && computedValue4.value != null) {
      value = whileElementsMounted(computedValue3.value, computedValue4.value, update);
      return;
    }
  }
  function fn3() {
    computedValue.value || (state6.value = !1);
  }
  return watch([middleware, placement, strategy, computedValue], update, {
    flush: "sync"
  }), watch([computedValue3, computedValue4], fn2, {
    flush: "sync"
  }), watch(computedValue, fn3, {
    flush: "sync"
  }), getCurrentScope() && onScopeDispose(fn), {
    x: shallowReadonly(state4),
    y: shallowReadonly(state5),
    strategy: shallowReadonly(position),
    placement: shallowReadonly(placement2),
    middlewareData: shallowReadonly(middlewareData),
    isPositioned: shallowReadonly(state6),
    floatingStyles,
    update
  };
}

const const_EU3 = ["dir"];

const const_K1 = {
  side: "bottom",
  sideOffset: 0,
  sideFlip: !0,
  align: "center",
  alignOffset: 0,
  alignFlip: !0,
  arrowPadding: 0,
  hideShiftedArrow: !0,
  avoidCollisions: !0,
  collisionBoundary: () => [],
  collisionPadding: 0,
  sticky: "partial",
  hideWhenDetached: !1,
  positionStrategy: "fixed",
  updatePositionStrategy: "optimized",
  prioritizePosition: !1
};

const [const_sxe, const_AU2] = fn_zt("PopperContent");

export var PopperContent = defineComponent({
  inheritAttrs: !1,
  __name: "PopperContent",
  props: mergeDefaults({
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
    }
  }, {
    ...const_K1
  }),
  emits: ["placed"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      value3 = const_M1(),
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      dir = fn_Pl(computed(() => value.dir)),
      floatingRef = ref(),
      element = ref(),
      {
        width,
        height
      } = fn_lj(element),
      placement = computed(() => value.side + (value.align !== "center" ? `-${value.align}` : "")),
      padding = computed(() => typeof value.collisionPadding == "number" ? value.collisionPadding : {
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        ...value.collisionPadding
      }),
      computedValue = computed(() => Array.isArray(value.collisionBoundary) ? value.collisionBoundary : [value.collisionBoundary]),
      computedValue2 = computed(() => ({
        padding: padding.value,
        boundary: computedValue.value.filter(fn_AB2),
        altBoundary: computedValue.value.length > 0
      })),
      computedValue3 = computed(() => ({
        mainAxis: value.sideFlip,
        crossAxis: value.alignFlip
      })),
      middleware = computed(() => [fn_zB({
        mainAxis: value.sideOffset + height.value,
        alignmentAxis: value.alignOffset
      }), value.prioritizePosition && value.avoidCollisions && fn_qB({
        ...computedValue2.value,
        ...computedValue3.value
      }), value.avoidCollisions && fn_KB({
        mainAxis: !0,
        crossAxis: !!value.prioritizePosition,
        limiter: value.sticky === "partial" ? fn_GB() : void 0,
        ...computedValue2.value
      }), !value.prioritizePosition && value.avoidCollisions && fn_qB({
        ...computedValue2.value,
        ...computedValue3.value
      }), fn_QB2({
        ...computedValue2.value,
        apply: ({
          elements,
          rects,
          availableWidth,
          availableHeight
        }) => {
          const {
              width: width2,
              height: height2
            } = rects.reference,
            style = elements.floating.style;
          style.setProperty("--reka-popper-available-width", `${availableWidth}px`), style.setProperty("--reka-popper-available-height", `${availableHeight}px`), style.setProperty("--reka-popper-anchor-width", `${width2}px`), style.setProperty("--reka-popper-anchor-height", `${height2}px`);
        }
      }), element.value && fn_TU3({
        element: element.value,
        padding: value.arrowPadding
      }), fn_IB2({
        arrowWidth: width.value,
        arrowHeight: height.value,
        dir: dir.value
      }), value.hideWhenDetached && fn_VB({
        strategy: "referenceHidden",
        ...computedValue2.value
      })]),
      computedValue4 = computed(() => value.reference ?? value3.anchor.value),
      {
        floatingStyles,
        placement: placement2,
        isPositioned,
        middlewareData
      } = fn_xU(computedValue4, floatingRef, {
        strategy: value.positionStrategy,
        placement,
        whileElementsMounted: (...arg2) => fn_gU(...arg2, {
          layoutShift: !value.disableUpdateOnLayoutShift,
          animationFrame: value.updatePositionStrategy === "always"
        }),
        middleware
      }),
      dataSide = computed(() => fn_Df3(placement2.value)[0]),
      dataAlign = computed(() => fn_Df3(placement2.value)[1]);
    watchPostEffect(() => {
      isPositioned.value && value2("placed");
    });
    const shouldHideArrow = computed(() => {
        const value4 = middlewareData.value.arrow?.centerOffset !== 0;
        return value.hideShiftedArrow && value4;
      }),
      zIndex = ref("");
    watchEffect(() => {
      currentElement.value && (zIndex.value = window.getComputedStyle(currentElement.value).zIndex);
    });
    const arrowX = computed(() => middlewareData.value.arrow?.x ?? 0),
      arrowY = computed(() => middlewareData.value.arrow?.y ?? 0);
    return const_AU2({
      placedSide: dataSide,
      onArrowChange: value4 => element.value = value4,
      arrowX,
      arrowY,
      shouldHideArrow
    }), (arg2, arg3) => (openBlock(), createElementBlock("div", {
      ref_key: "floatingRef",
      ref: floatingRef,
      "data-reka-popper-content-wrapper": "",
      dir: unref(dir),
      style: normalizeStyle({
        ...unref(floatingStyles),
        transform: unref(isPositioned) ? unref(floatingStyles).transform : "translate(0, -200%)",
        minWidth: "max-content",
        zIndex: zIndex.value,
        "--reka-popper-transform-origin": [unref(middlewareData).transformOrigin?.x, unref(middlewareData).transformOrigin?.y].join(" "),
        ...(unref(middlewareData).hide?.referenceHidden && {
          visibility: "hidden",
          pointerEvents: "none"
        })
      })
    }, [value.memoDependencies ? withMemo([value.asChild, value.as, dataSide.value, dataAlign.value, unref(isPositioned), ...Object.values(arg2.$attrs), ...value.memoDependencies], () => (openBlock(), createBlock(unref(const_pt), mergeProps({
      key: 0,
      ref: unref(forwardRef)
    }, arg2.$attrs, {
      "as-child": value.asChild,
      as: value.as,
      "data-side": dataSide.value,
      "data-align": dataAlign.value,
      style: {
        animation: unref(isPositioned) ? void 0 : "none"
      }
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["as-child", "as", "data-side", "data-align", "style"])), arg3, 0) : (openBlock(), createBlock(unref(const_pt), mergeProps({
      key: 1,
      ref: unref(forwardRef)
    }, arg2.$attrs, {
      "as-child": value.asChild,
      as: value.as,
      "data-side": dataSide.value,
      "data-align": dataAlign.value,
      dir: unref(dir),
      style: {
        animation: unref(isPositioned) ? void 0 : "none"
      }
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["as-child", "as", "data-side", "data-align", "dir", "style"]))], 12, const_EU3));
  }
});

export function fn_PU(arg) {
  const value = const_Il({
    nonce: ref()
  });
  return computed(() => arg?.value || value.nonce?.value);
}

const [const_axe, const_SU] = fn_zt("RovingFocusGroup");

var RovingFocusGroup = defineComponent({
  __name: "RovingFocusGroup",
  props: {
    orientation: {
      type: String,
      required: !1,
      default: void 0
    },
    dir: {
      type: String,
      required: !1
    },
    loop: {
      type: Boolean,
      required: !1,
      default: !1
    },
    currentTabStopId: {
      type: [String, null],
      required: !1
    },
    defaultCurrentTabStopId: {
      type: String,
      required: !1
    },
    preventScrollOnEntryFocus: {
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
      required: !1
    }
  },
  emits: ["entryFocus", "update:currentTabStopId"],
  setup(arg, {
    expose,
    emit
  }) {
    const value = arg,
      value2 = emit,
      {
        loop,
        orientation,
        dir
      } = toRefs(value),
      dir2 = fn_Pl(dir),
      currentTabStopId = fn_po(value, "currentTabStopId", value2, {
        defaultValue: value.defaultCurrentTabStopId,
        passive: value.currentTabStopId === void 0
      }),
      state4 = ref(!1),
      state5 = ref(!1),
      state6 = ref(0),
      {
        getItems,
        CollectionSlot
      } = fn_ka2({
        isProvider: !0
      });
    function handleFocus(arg2) {
      const value3 = !state5.value;
      if (arg2.currentTarget && arg2.target === arg2.currentTarget && value3 && !state4.value) {
        const customEvent = new CustomEvent(rovingFocusGroupOnEntryFocusText, const_wB);
        if (arg2.currentTarget.dispatchEvent(customEvent), value2("entryFocus", customEvent), !customEvent.defaultPrevented) {
          const value4 = getItems().map(item => item.ref).filter(item => item.dataset.disabled !== ""),
            value5 = value4.find(item => item.getAttribute("data-active") === ""),
            value6 = value4.find(item => item.getAttribute("data-highlighted") === ""),
            value7 = value4.find(item => item.id === currentTabStopId.value),
            value8 = [value5, value6, value7, ...value4].filter(Boolean);
          fn_CB2(value8, value.preventScrollOnEntryFocus);
        }
      }
      state5.value = !1;
    }
    function handleMouseup() {
      setTimeout(() => {
        state5.value = !1;
      }, 1);
    }
    return expose({
      getItems
    }), const_SU({
      loop,
      dir: dir2,
      orientation,
      currentTabStopId,
      onItemFocus: value3 => {
        currentTabStopId.value = value3;
      },
      onItemShiftTab: () => {
        state4.value = !0;
      },
      onFocusableItemAdd: () => {
        state6.value++;
      },
      onFocusableItemRemove: () => {
        state6.value--;
      }
    }), (arg2, arg3) => (openBlock(), createBlock(unref(CollectionSlot), null, {
      default: withCtx(() => [createVNode(unref(const_pt), {
        tabindex: state4.value || state6.value === 0 ? -1 : 0,
        "data-orientation": unref(orientation),
        as: arg.as,
        "as-child": arg.asChild,
        dir: unref(dir2),
        style: {
          outline: "none"
        },
        onMousedown: arg3[0] || (arg3[0] = arg4 => state5.value = !0),
        onMouseup: handleMouseup,
        onFocus: handleFocus,
        onBlur: arg3[1] || (arg3[1] = arg4 => state4.value = !1)
      }, {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 8, ["tabindex", "data-orientation", "as", "as-child", "dir"])]),
      _: 3
    }));
  }
});

const [const_G1] = fn_zt("FieldRoot");

export var MenuAnchor = defineComponent({
  __name: "MenuAnchor",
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
    const value = arg;
    return (arg2, arg3) => (openBlock(), createBlock(unref(PopperAnchor), normalizeProps(guardReactiveProps(value)), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

function fn_LU3() {
  const state4 = ref(!1);
  return onMounted(() => {
    fn_Ga2("keydown", () => {
      state4.value = !0;
    }, {
      capture: !0,
      passive: !0
    }), fn_Ga2(["pointerdown", "pointermove"], () => {
      state4.value = !1;
    }, {
      capture: !0,
      passive: !0
    });
  }), state4;
}

const const_MU = fn_b1(fn_LU3);

const [const_ti, const_Y1] = fn_zt(["MenuRoot", "MenuSub"], "MenuContext");

const [const_Ol, const_NU] = fn_zt("MenuRoot");

export var MenuRoot = defineComponent({
  __name: "MenuRoot",
  props: {
    open: {
      type: Boolean,
      required: !1,
      default: !1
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
        modal,
        dir
      } = toRefs(value),
      dir2 = fn_Pl(dir),
      open2 = fn_po(value, "open", value2),
      content = ref(),
      isUsingKeyboardRef = const_MU();
    return const_Y1({
      open: open2,
      onOpenChange: value3 => {
        open2.value = value3;
      },
      content,
      onContentChange: value3 => {
        content.value = value3;
      }
    }), const_NU({
      onClose: () => {
        open2.value = !1;
      },
      isUsingKeyboardRef,
      dir: dir2,
      modal
    }), (arg2, arg3) => (openBlock(), createBlock(unref(PopperRoot), null, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }));
  }
});

const [const_fu, const_BU] = fn_zt("MenuContent");

var MenuContentImpl = defineComponent({
  __name: "MenuContentImpl",
  props: mergeDefaults({
    loop: {
      type: Boolean,
      required: !1
    },
    disableOutsidePointerEvents: {
      type: Boolean,
      required: !1
    },
    disableOutsideScroll: {
      type: Boolean,
      required: !1
    },
    trapFocus: {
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
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1
    }
  }, {
    ...const_K1
  }),
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside", "entryFocus", "openAutoFocus", "closeAutoFocus", "dismiss"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      value3 = const_ti(),
      value4 = const_Ol(),
      {
        trapFocus,
        disableOutsidePointerEvents,
        loop
      } = toRefs(value);
    fn_lm(), fn_tu(disableOutsidePointerEvents.value);
    const searchRef = ref(""),
      state4 = ref(0),
      pointerGraceTimerRef = ref(0),
      state5 = ref(null),
      state6 = ref("right"),
      clientX = ref(0),
      currentTabStopId = ref(null),
      rovingFocusGroupRef = ref(),
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      {
        handleTypeaheadSearch
      } = fn_cm(),
      highlightedElement = ref();
    function handleKeydownNavigation(arg2) {
      const value5 = fn_Tv(arg2, highlightedElement.value || fn_en(), currentElement.value, {
        loop: loop.value,
        arrowKeyOptions: "vertical",
        dir: value4?.dir.value,
        focus: !1,
        attributeName: "[data-reka-collection-item]:not([data-disabled])"
      });
      value5 && (highlightedElement.value = value5, value5.scrollIntoView({
        block: "nearest"
      }));
    }
    function handleKeydownEnter() {
      highlightedElement.value && highlightedElement.value.click();
    }
    const filterElement = ref(),
      activeSubmenuContext = ref();
    watch(highlightedElement, arg2 => {
      if (activeSubmenuContext.value && (arg2 === void 0 || arg2 !== activeSubmenuContext.value.trigger.value)) {
        if (arg2 === void 0) return;
        activeSubmenuContext.value.onOpenChange(!1), activeSubmenuContext.value = void 0;
      }
    }), watch(currentElement, arg2 => {
      value3.onContentChange(arg2);
    }), onUnmounted(() => {
      window.clearTimeout(state4.value);
    });
    function fn(arg2) {
      return state6.value === state5.value?.side && fn_Nj2(arg2, state5.value?.area);
    }
    async function handleMountAutoFocus(arg2) {
      value2("openAutoFocus", arg2), !arg2.defaultPrevented && (arg2.preventDefault(), currentElement.value?.focus({
        preventScroll: !0
      }));
    }
    function handleKeydown(arg2) {
      if (arg2.defaultPrevented) return;
      const target = arg2.target,
        value5 = target.closest("[data-reka-menu-content]") === arg2.currentTarget,
        value6 = ["input", "textarea"].includes(target.tagName.toLowerCase()),
        value7 = arg2.ctrlKey || arg2.altKey || arg2.metaKey,
        value8 = arg2.key.length === 1,
        value9 = fn_Tv(arg2, fn_en(), currentElement.value, {
          loop: loop.value,
          arrowKeyOptions: "vertical",
          dir: value4?.dir.value,
          focus: !0,
          attributeName: "[data-reka-collection-item]:not([data-disabled])"
        });
      if (value9) return value9?.focus();
      if (arg2.code === "Space") return;
      const value10 = rovingFocusGroupRef.value?.getItems() ?? [];
      if (value5 && (arg2.key === "Tab" && value4.modal.value && arg2.preventDefault(), !value7 && value8 && !value6 && handleTypeaheadSearch(arg2.key, value10)), arg2.target !== currentElement.value || !const_Rj.includes(arg2.key)) return;
      arg2.preventDefault();
      const list = [...value10.map(item => item.ref)];
      const_P1.includes(arg2.key) && list.reverse(), fn_Of2(list);
    }
    function handleBlur(arg2) {
      arg2?.currentTarget?.contains?.(arg2.target) || (window.clearTimeout(state4.value), searchRef.value = "");
    }
    function handlePointermove(arg2) {
      if (!fn_zi2(arg2)) return;
      const target = arg2.target,
        value5 = clientX.value !== arg2.clientX;
      if (arg2?.currentTarget?.contains(target) && value5) {
        const value6 = arg2.clientX > clientX.value ? "right" : "left";
        state6.value = value6, clientX.value = arg2.clientX;
      }
    }
    function handlePointerenter(arg2) {
      fn_zi2(arg2) && filterElement.value && filterElement.value.focus();
    }
    return const_BU({
      onItemEnter: arg2 => !!fn(arg2),
      onItemLeave: arg2 => fn(arg2) ? !0 : (["INPUT", "TEXTAREA"].includes(fn_en()?.tagName || "") || currentElement.value?.focus(), currentTabStopId.value = null, !1),
      onTriggerLeave: arg2 => !!fn(arg2),
      searchRef,
      highlightedElement,
      onKeydownNavigation: handleKeydownNavigation,
      onKeydownEnter: handleKeydownEnter,
      filterElement,
      onFilterElementChange: value5 => {
        filterElement.value = value5;
      },
      activeSubmenuContext,
      pointerGraceTimerRef,
      onPointerGraceIntentChange: value5 => {
        state5.value = value5;
      }
    }), (arg2, arg3) => (openBlock(), createBlock(unref(FocusScope), {
      "as-child": "",
      trapped: unref(trapFocus),
      onMountAutoFocus: handleMountAutoFocus,
      onUnmountAutoFocus: arg3[7] || (arg3[7] = arg4 => value2("closeAutoFocus", arg4))
    }, {
      default: withCtx(() => [createVNode(unref(DismissableLayer), {
        "as-child": "",
        "disable-outside-pointer-events": unref(disableOutsidePointerEvents),
        onEscapeKeyDown: arg3[2] || (arg3[2] = arg4 => value2("escapeKeyDown", arg4)),
        onPointerDownOutside: arg3[3] || (arg3[3] = arg4 => value2("pointerDownOutside", arg4)),
        onFocusOutside: arg3[4] || (arg3[4] = arg4 => value2("focusOutside", arg4)),
        onInteractOutside: arg3[5] || (arg3[5] = arg4 => value2("interactOutside", arg4)),
        onDismiss: arg3[6] || (arg3[6] = arg4 => value2("dismiss"))
      }, {
        default: withCtx(() => [createVNode(unref(RovingFocusGroup), {
          ref_key: "rovingFocusGroupRef",
          ref: rovingFocusGroupRef,
          "current-tab-stop-id": currentTabStopId.value,
          "onUpdate:currentTabStopId": arg3[0] || (arg3[0] = value5 => currentTabStopId.value = value5),
          "as-child": "",
          orientation: "vertical",
          dir: unref(value4).dir.value,
          loop: unref(loop),
          onEntryFocus: arg3[1] || (arg3[1] = arg4 => {
            value2("entryFocus", arg4), unref(value4).isUsingKeyboardRef.value || arg4.preventDefault();
          })
        }, {
          default: withCtx(() => [createVNode(unref(PopperContent), {
            ref: unref(forwardRef),
            role: "menu",
            as: arg.as,
            "as-child": arg.asChild,
            "aria-orientation": "vertical",
            "data-reka-menu-content": "",
            "data-state": unref(fn_um)(unref(value3).open.value),
            dir: unref(value4).dir.value,
            side: arg.side,
            "side-offset": arg.sideOffset,
            align: arg.align,
            "align-offset": arg.alignOffset,
            "avoid-collisions": arg.avoidCollisions,
            "collision-boundary": arg.collisionBoundary,
            "collision-padding": arg.collisionPadding,
            "arrow-padding": arg.arrowPadding,
            "prioritize-position": arg.prioritizePosition,
            "position-strategy": arg.positionStrategy,
            "update-position-strategy": arg.updatePositionStrategy,
            sticky: arg.sticky,
            "hide-when-detached": arg.hideWhenDetached,
            reference: arg.reference,
            onKeydown: handleKeydown,
            onBlur: handleBlur,
            onPointermove: handlePointermove,
            onPointerenter: handlePointerenter
          }, {
            default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
            _: 3
          }, 8, ["as", "as-child", "data-state", "dir", "side", "side-offset", "align", "align-offset", "avoid-collisions", "collision-boundary", "collision-padding", "arrow-padding", "prioritize-position", "position-strategy", "update-position-strategy", "sticky", "hide-when-detached", "reference"])]),
          _: 3
        }, 8, ["current-tab-stop-id", "dir", "loop"])]),
        _: 3
      }, 8, ["disable-outside-pointer-events"])]),
      _: 3
    }, 8, ["trapped"]));
  }
});

var MenuItemImpl = defineComponent({
  inheritAttrs: !1,
  __name: "MenuItemImpl",
  props: {
    disabled: {
      type: Boolean,
      required: !1
    },
    textValue: {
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
      value2 = const_fu(),
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      {
        CollectionItem
      } = fn_ka2(),
      state4 = ref(!1),
      computedValue = computed(() => state4.value || currentElement.value != null && value2.highlightedElement.value === currentElement.value);
    async function handlePointermove(arg2) {
      if (!(arg2.defaultPrevented || !fn_zi2(arg2))) {
        if (value.disabled) value2.onItemLeave(arg2);else if (!value2.onItemEnter(arg2)) {
          const currentTarget = arg2.currentTarget;
          value2.highlightedElement.value = currentTarget, ["INPUT", "TEXTAREA"].includes(fn_en()?.tagName || "") || currentTarget.focus({
            preventScroll: !0
          });
        }
      }
    }
    async function handlePointerleave(arg2) {
      await nextTick(), !(arg2.defaultPrevented || !fn_zi2(arg2) || value2.highlightedElement.value !== currentElement.value) && !value2.onItemLeave(arg2) && value2.highlightedElement.value === currentElement.value && (value2.highlightedElement.value = void 0);
    }
    return (arg2, arg3) => (openBlock(), createBlock(unref(CollectionItem), {
      value: {
        textValue: arg.textValue
      }
    }, {
      default: withCtx(() => [createVNode(unref(const_pt), mergeProps({
        ref: unref(forwardRef),
        role: "menuitem",
        tabindex: "-1"
      }, arg2.$attrs, {
        as: arg.as,
        "as-child": arg.asChild,
        "aria-disabled": arg.disabled || void 0,
        "data-disabled": arg.disabled ? "" : void 0,
        "data-highlighted": computedValue.value ? "" : void 0,
        onPointermove: handlePointermove,
        onPointerleave: handlePointerleave,
        onFocus: arg3[0] || (arg3[0] = async arg4 => {
          const currentTarget = arg4.currentTarget;
          await nextTick(), !(arg4.defaultPrevented || arg.disabled) && (state4.value = !0, unref(value2).highlightedElement.value = currentTarget);
        }),
        onBlur: arg3[1] || (arg3[1] = async arg4 => {
          await nextTick(), !arg4.defaultPrevented && (state4.value = !1);
        })
      }), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16, ["as", "as-child", "aria-disabled", "data-disabled", "data-highlighted"])]),
      _: 3
    }, 8, ["value"]));
  }
});

var MenuItem = defineComponent({
  __name: "MenuItem",
  props: {
    disabled: {
      type: Boolean,
      required: !1
    },
    textValue: {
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
  emits: ["select"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      value3 = const_Ol(),
      value4 = const_fu(),
      state4 = ref(!1);
    async function handleClick() {
      const value5 = currentElement.value;
      if (!value.disabled && value5) {
        const customEvent = new CustomEvent(menuItemSelectText, {
          bubbles: !0,
          cancelable: !0
        });
        value2("select", customEvent), await nextTick(), customEvent.defaultPrevented ? state4.value = !1 : value3.onClose();
      }
    }
    return (arg2, arg3) => (openBlock(), createBlock(MenuItemImpl, mergeProps(value, {
      ref: unref(forwardRef),
      onClick: handleClick,
      onPointerdown: arg3[0] || (arg3[0] = () => {
        state4.value = !0;
      }),
      onPointerup: arg3[1] || (arg3[1] = async arg4 => {
        await nextTick(), !arg4.defaultPrevented && (state4.value || arg4.currentTarget?.click());
      }),
      onKeydown: arg3[2] || (arg3[2] = async arg4 => {
        const value5 = unref(value4).searchRef.value !== "";
        arg.disabled || value5 && arg4.key === " " || unref(const_Rf).includes(arg4.key) && (arg4.currentTarget?.click(), arg4.preventDefault());
      })
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

const [const_VU, const_J1] = fn_zt(["MenuCheckboxItem", "MenuRadioItem"], "MenuItemIndicatorContext");

var MenuItemIndicator = defineComponent({
  __name: "MenuItemIndicator",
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
    const value = const_VU({
      modelValue: ref(!1)
    });
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_Os), {
      present: arg.forceMount || unref(fn_id)(unref(value).modelValue.value) || unref(value).modelValue.value === !0
    }, {
      default: withCtx(() => [createVNode(unref(const_pt), {
        as: arg.as,
        "as-child": arg.asChild,
        "data-state": unref(fn_pm)(unref(value).modelValue.value)
      }, {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 8, ["as", "as-child", "data-state"])]),
      _: 3
    }, 8, ["present"]));
  }
});

var MenuCheckboxItem = defineComponent({
  __name: "MenuCheckboxItem",
  props: {
    modelValue: {
      type: [Boolean, String],
      required: !1,
      default: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    textValue: {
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
  emits: ["select", "update:modelValue"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      value3 = fn_ir(value, ["modelValue"]),
      value4 = fn_wa2(value3),
      modelValue2 = fn_po(value, "modelValue", value2);
    return const_J1({
      modelValue: modelValue2
    }), (arg2, arg3) => (openBlock(), createBlock(MenuItem, mergeProps({
      role: "menuitemcheckbox"
    }, unref(value4), {
      "aria-checked": unref(fn_id)(unref(modelValue2)) ? "mixed" : unref(modelValue2),
      "data-state": unref(fn_pm)(unref(modelValue2)),
      onSelect: arg3[0] || (arg3[0] = async arg4 => {
        value2("select", arg4), unref(fn_id)(unref(modelValue2)) ? modelValue2.value = !0 : modelValue2.value = !unref(modelValue2);
      })
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default", {
        checked: unref(modelValue2),
        modelValue: unref(modelValue2)
      })]),
      _: 3
    }, 16, ["aria-checked", "data-state"]));
  }
});

var MenuRootContentModal = defineComponent({
  __name: "MenuRootContentModal",
  props: {
    loop: {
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
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1
    }
  },
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside", "entryFocus", "openAutoFocus", "closeAutoFocus"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      value3 = fn_to(value, value2),
      value4 = const_ti(),
      {
        forwardRef,
        currentElement
      } = fn_He2();
    return fn_nu(currentElement), (arg2, arg3) => (openBlock(), createBlock(MenuContentImpl, mergeProps(unref(value3), {
      ref: unref(forwardRef),
      "trap-focus": unref(value4).open.value,
      "disable-outside-pointer-events": unref(value4).open.value,
      "disable-outside-scroll": !0,
      onDismiss: arg3[0] || (arg3[0] = arg4 => unref(value4).onOpenChange(!1)),
      onFocusOutside: arg3[1] || (arg3[1] = withModifiers(arg4 => value2("focusOutside", arg4), ["prevent"]))
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["trap-focus", "disable-outside-pointer-events"]));
  }
});

var MenuRootContentNonModal = defineComponent({
  __name: "MenuRootContentNonModal",
  props: {
    loop: {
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
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1
    }
  },
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside", "entryFocus", "openAutoFocus", "closeAutoFocus"],
  setup(arg, {
    emit
  }) {
    const value = fn_to(arg, emit),
      value2 = const_ti();
    return (arg2, arg3) => (openBlock(), createBlock(MenuContentImpl, mergeProps(unref(value), {
      "trap-focus": !1,
      "disable-outside-pointer-events": !1,
      "disable-outside-scroll": !1,
      onDismiss: arg3[0] || (arg3[0] = arg4 => unref(value2).onOpenChange(!1))
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var MenuContent = defineComponent({
  __name: "MenuContent",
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
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1
    }
  },
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside", "entryFocus", "openAutoFocus", "closeAutoFocus"],
  setup(arg, {
    emit
  }) {
    const value = fn_to(arg, emit),
      value2 = const_ti(),
      value3 = const_Ol();
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_Os), {
      present: arg.forceMount || unref(value2).open.value
    }, {
      default: withCtx(() => [unref(value3).modal.value ? (openBlock(), createBlock(MenuRootContentModal, normalizeProps(mergeProps({
        key: 0
      }, {
        ...arg2.$attrs,
        ...unref(value)
      })), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16)) : (openBlock(), createBlock(MenuRootContentNonModal, normalizeProps(mergeProps({
        key: 1
      }, {
        ...arg2.$attrs,
        ...unref(value)
      })), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16))]),
      _: 3
    }, 8, ["present"]));
  }
});

const [const_t9, const_n9] = fn_zt("MenuGroup");

export var MenuGroup = defineComponent({
  __name: "MenuGroup",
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
      ariaLabelledby = fn_jn(void 0, "reka-menu-group");
    return const_n9({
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

var MenuLabel = defineComponent({
  __name: "MenuLabel",
  props: {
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
    const value = arg,
      value2 = const_t9({
        id: ""
      });
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), mergeProps(value, {
      id: unref(value2).id || void 0
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["id"]));
  }
});

export var MenuPortal = defineComponent({
  __name: "MenuPortal",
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

const [const_l9, const_c9] = fn_zt("MenuRadioGroup");

var MenuRadioGroup = defineComponent({
  __name: "MenuRadioGroup",
  props: {
    modelValue: {
      type: null,
      required: !1,
      default: ""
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
  emits: ["update:modelValue"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      value3 = fn_ir(value, ["modelValue"]),
      value4 = fn_wa2(value3),
      modelValue2 = fn_po(value, "modelValue", value2);
    return const_c9({
      modelValue: modelValue2,
      onValueChange: value5 => {
        modelValue2.value = value5;
      }
    }), (arg2, arg3) => (openBlock(), createBlock(MenuGroup, normalizeProps(guardReactiveProps(unref(value4))), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default", {
        modelValue: unref(modelValue2)
      })]),
      _: 3
    }, 16));
  }
});

var MenuRadioItem = defineComponent({
  __name: "MenuRadioItem",
  props: {
    value: {
      type: null,
      required: !0
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    textValue: {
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
  emits: ["select"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      value3 = fn_ir(value, ["value"]),
      value4 = fn_wa2(value3),
      {
        value: value5
      } = toRefs(value),
      value6 = const_l9(),
      ariaChecked = computed(() => value6.modelValue.value === value5?.value);
    return const_J1({
      modelValue: ariaChecked
    }), (arg2, arg3) => (openBlock(), createBlock(MenuItem, mergeProps({
      role: "menuitemradio"
    }, unref(value4), {
      "aria-checked": ariaChecked.value,
      "data-state": unref(fn_pm)(ariaChecked.value),
      onSelect: arg3[0] || (arg3[0] = async arg4 => {
        value2("select", arg4), unref(value6).onValueChange(unref(value5));
      })
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default", {
        checked: ariaChecked.value
      })]),
      _: 3
    }, 16, ["aria-checked", "data-state"]));
  }
});

var MenuSeparator = defineComponent({
  __name: "MenuSeparator",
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
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), mergeProps(value, {
      role: "separator",
      "aria-orientation": "horizontal"
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

const [const_eS, const_g9] = fn_zt("MenuSub");

var MenuSub = defineComponent({
  __name: "MenuSub",
  props: {
    open: {
      type: Boolean,
      required: !1,
      default: void 0
    }
  },
  emits: ["update:open"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      open2 = fn_po(value, "open", emit, {
        defaultValue: !1,
        passive: value.open === void 0
      }),
      value2 = const_ti(),
      trigger = ref(),
      content = ref();
    return watchEffect(arg2 => {
      value2?.open.value === !1 && (open2.value = !1), arg2(() => open2.value = !1);
    }), const_Y1({
      open: open2,
      onOpenChange: value3 => {
        open2.value = value3;
      },
      content,
      onContentChange: value3 => {
        content.value = value3;
      }
    }), const_g9({
      triggerId: "",
      contentId: "",
      trigger,
      onTriggerChange: value3 => {
        trigger.value = value3;
      }
    }), (arg2, arg3) => (openBlock(), createBlock(unref(PopperRoot), null, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }));
  }
});

var MenuSubContent = defineComponent({
  __name: "MenuSubContent",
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
    sideOffset: {
      type: Number,
      required: !1
    },
    sideFlip: {
      type: Boolean,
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
      required: !1,
      default: !0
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
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside", "entryFocus", "openAutoFocus", "closeAutoFocus"],
  setup(arg, {
    emit
  }) {
    const value = fn_to(arg, emit),
      value2 = const_ti(),
      value3 = const_Ol(),
      value4 = const_eS(),
      value5 = const_fu(),
      {
        forwardRef,
        currentElement
      } = fn_He2();
    return value4.contentId ||= fn_jn(void 0, "reka-menu-sub-content"), (arg2, arg3) => (openBlock(), createBlock(unref(const_Os), {
      present: arg.forceMount || unref(value2).open.value
    }, {
      default: withCtx(() => [createVNode(MenuContentImpl, mergeProps(unref(value), {
        id: unref(value4).contentId,
        ref: unref(forwardRef),
        "aria-labelledby": unref(value4).triggerId,
        align: "start",
        side: unref(value3).dir.value === "rtl" ? "left" : "right",
        "disable-outside-pointer-events": !1,
        "disable-outside-scroll": !1,
        "trap-focus": !1,
        onOpenAutoFocus: arg3[0] || (arg3[0] = withModifiers(arg4 => {
          unref(value3).isUsingKeyboardRef.value && unref(currentElement)?.focus();
        }, ["prevent"])),
        onCloseAutoFocus: arg3[1] || (arg3[1] = withModifiers(() => {}, ["prevent"])),
        onFocusOutside: arg3[2] || (arg3[2] = arg4 => {
          if (arg4.defaultPrevented) return;
          const value6 = unref(value5).filterElement.value?.contains(arg4.target);
          arg4.target !== unref(value4).trigger.value && !value6 && unref(value2).onOpenChange(!1);
        }),
        onEscapeKeyDown: arg3[3] || (arg3[3] = arg4 => {
          unref(value3).onClose(), arg4.preventDefault();
        }),
        onKeydown: arg3[4] || (arg3[4] = arg4 => {
          const value6 = arg4.currentTarget?.contains(arg4.target),
            value7 = unref(const_Dj)[unref(value3).dir.value].includes(arg4.key);
          value6 && value7 && (unref(value2).onOpenChange(!1), unref(value5).filterElement.value ? (unref(value5).filterElement.value.focus(), unref(value5).highlightedElement.value = unref(value4).trigger.value, unref(value4).trigger.value?.scrollIntoView({
            block: "nearest"
          })) : unref(value4).trigger.value?.focus(), arg4.preventDefault());
        })
      }), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16, ["id", "aria-labelledby", "side"])]),
      _: 3
    }, 8, ["present"]));
  }
});

var MenuSubTrigger = defineComponent({
  __name: "MenuSubTrigger",
  props: {
    graceDuration: {
      type: Number,
      required: !1,
      default: 300
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    textValue: {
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
      value2 = fn_ir(value, "graceDuration"),
      value3 = const_ti(),
      value4 = const_Ol(),
      value5 = const_eS(),
      value6 = const_fu();
    watch(value3.open, arg2 => {
      arg2 ? value6.activeSubmenuContext.value = {
        onOpenChange: value3.onOpenChange,
        trigger: value5.trigger
      } : value6.activeSubmenuContext.value?.trigger.value === value5.trigger.value && (value6.activeSubmenuContext.value = void 0);
    });
    const state4 = ref(null);
    value5.triggerId ||= fn_jn(void 0, "reka-menu-sub-trigger");
    function fn() {
      state4.value && window.clearTimeout(state4.value), state4.value = null;
    }
    onUnmounted(() => {
      fn();
    });
    function handlePointermove(arg2) {
      !fn_zi2(arg2) || value6.onItemEnter(arg2) || !value.disabled && !value3.open.value && !state4.value && (value6.onPointerGraceIntentChange(null), state4.value = window.setTimeout(() => {
        value3.onOpenChange(!0), fn();
      }, 100));
    }
    async function handlePointerleave(arg2) {
      if (!fn_zi2(arg2)) return;
      fn();
      const value7 = value3.content.value?.getBoundingClientRect();
      if (value7?.width) {
        const side = value3.content.value?.dataset.side,
          value8 = side === "right",
          value9 = value8 ? -5 : 5,
          value10 = value7[value8 ? "left" : "right"],
          value11 = value7[value8 ? "right" : "left"];
        value6.onPointerGraceIntentChange({
          area: [{
            x: arg2.clientX + value9,
            y: arg2.clientY
          }, {
            x: value10,
            y: value7.top
          }, {
            x: value11,
            y: value7.top
          }, {
            x: value11,
            y: value7.bottom
          }, {
            x: value10,
            y: value7.bottom
          }],
          side
        }), window.clearTimeout(value6.pointerGraceTimerRef.value), value6.pointerGraceTimerRef.value = window.setTimeout(() => value6.onPointerGraceIntentChange(null), value.graceDuration);
      } else {
        if (value6.onTriggerLeave(arg2)) return;
        value6.onPointerGraceIntentChange(null);
      }
    }
    async function handleKeydown(arg2) {
      const value7 = value6.searchRef.value !== "";
      value.disabled || value7 && arg2.key === " " || const_Oj[value4.dir.value].includes(arg2.key) && (value3.onOpenChange(!0), await nextTick(), value3.content.value?.focus(), arg2.preventDefault());
    }
    return (arg2, arg3) => (openBlock(), createBlock(MenuAnchor, {
      "as-child": ""
    }, {
      default: withCtx(() => [createVNode(MenuItemImpl, mergeProps(unref(value2), {
        id: unref(value5).triggerId,
        ref: arg4 => {
          arg4 && unref(value5)?.onTriggerChange(arg4?.$el);
        },
        "aria-haspopup": "menu",
        "aria-expanded": unref(value3).open.value,
        "aria-controls": unref(value5).contentId,
        "data-state": unref(fn_um)(unref(value3).open.value),
        onClick: arg3[0] || (arg3[0] = async arg4 => {
          value.disabled || arg4.defaultPrevented || (arg4.currentTarget?.focus(), unref(value3).open.value || unref(value3).onOpenChange(!0));
        }),
        onPointermove: handlePointermove,
        onPointerleave: handlePointerleave,
        onKeydown: handleKeydown
      }), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16, ["id", "aria-expanded", "aria-controls", "data-state"])]),
      _: 3
    }));
  }
});

const [const_Dl, const_S9] = fn_zt("PopoverRoot");

export var PopoverRoot = defineComponent({
  __name: "PopoverRoot",
  props: {
    defaultOpen: {
      type: Boolean,
      required: !1,
      default: !1
    },
    open: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    modal: {
      type: Boolean,
      required: !1,
      default: !1
    }
  },
  emits: ["update:open"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      {
        modal
      } = toRefs(value),
      open2 = fn_po(value, "open", value2, {
        defaultValue: value.defaultOpen,
        passive: value.open === void 0
      });
    return const_S9({
      contentId: "",
      triggerId: "",
      modal,
      open: open2,
      onOpenChange: value3 => {
        open2.value = value3;
      },
      onOpenToggle: () => {
        open2.value = !open2.value;
      },
      triggerElement: ref(),
      hasCustomAnchor: ref(!1)
    }), (arg2, arg3) => (openBlock(), createBlock(unref(PopperRoot), null, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default", {
        open: unref(open2),
        close: () => open2.value = !1
      })]),
      _: 3
    }));
  }
});

var PopoverContentImpl = defineComponent({
  __name: "PopoverContentImpl",
  props: {
    trapFocus: {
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
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside", "openAutoFocus", "closeAutoFocus"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      value3 = fn_wa2(fn_ir(value, "trapFocus", "disableOutsidePointerEvents")),
      {
        forwardRef
      } = fn_He2(),
      value4 = const_Dl();
    return fn_lm(), (arg2, arg3) => (openBlock(), createBlock(unref(FocusScope), {
      "as-child": "",
      loop: "",
      trapped: arg.trapFocus,
      onMountAutoFocus: arg3[5] || (arg3[5] = arg4 => value2("openAutoFocus", arg4)),
      onUnmountAutoFocus: arg3[6] || (arg3[6] = arg4 => value2("closeAutoFocus", arg4))
    }, {
      default: withCtx(() => [createVNode(unref(DismissableLayer), {
        "as-child": "",
        "disable-outside-pointer-events": arg.disableOutsidePointerEvents,
        onPointerDownOutside: arg3[0] || (arg3[0] = arg4 => value2("pointerDownOutside", arg4)),
        onInteractOutside: arg3[1] || (arg3[1] = arg4 => value2("interactOutside", arg4)),
        onEscapeKeyDown: arg3[2] || (arg3[2] = arg4 => value2("escapeKeyDown", arg4)),
        onFocusOutside: arg3[3] || (arg3[3] = arg4 => value2("focusOutside", arg4)),
        onDismiss: arg3[4] || (arg3[4] = arg4 => unref(value4).onOpenChange(!1))
      }, {
        default: withCtx(() => [createVNode(unref(PopperContent), mergeProps(unref(value3), {
          id: unref(value4).contentId,
          ref: unref(forwardRef),
          "data-state": unref(value4).open.value ? "open" : "closed",
          "aria-labelledby": unref(value4).triggerId,
          style: {
            "--reka-popover-content-transform-origin": "var(--reka-popper-transform-origin)",
            "--reka-popover-content-available-width": "var(--reka-popper-available-width)",
            "--reka-popover-content-available-height": "var(--reka-popper-available-height)",
            "--reka-popover-trigger-width": "var(--reka-popper-anchor-width)",
            "--reka-popover-trigger-height": "var(--reka-popper-anchor-height)"
          },
          role: "dialog"
        }), {
          default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
          _: 3
        }, 16, ["id", "data-state", "aria-labelledby"])]),
        _: 3
      }, 8, ["disable-outside-pointer-events"])]),
      _: 3
    }, 8, ["trapped"]));
  }
});

var PopoverContentModal = defineComponent({
  __name: "PopoverContentModal",
  props: {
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
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside", "openAutoFocus", "closeAutoFocus"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      value3 = const_Dl(),
      state4 = ref(!1);
    fn_tu(!0);
    const value4 = fn_to(value, value2),
      {
        forwardRef,
        currentElement
      } = fn_He2();
    return fn_nu(currentElement), (arg2, arg3) => (openBlock(), createBlock(PopoverContentImpl, mergeProps(unref(value4), {
      ref: unref(forwardRef),
      "trap-focus": unref(value3).open.value,
      "disable-outside-pointer-events": "",
      onCloseAutoFocus: arg3[0] || (arg3[0] = withModifiers(arg4 => {
        value2("closeAutoFocus", arg4), state4.value || unref(value3).triggerElement.value?.focus();
      }, ["prevent"])),
      onPointerDownOutside: arg3[1] || (arg3[1] = arg4 => {
        value2("pointerDownOutside", arg4);
        const originalEvent = arg4.detail.originalEvent,
          value5 = originalEvent.button === 0 && originalEvent.ctrlKey === !0,
          value6 = originalEvent.button === 2 || value5;
        state4.value = value6;
      }),
      onFocusOutside: arg3[2] || (arg3[2] = withModifiers(() => {}, ["prevent"]))
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["trap-focus"]));
  }
});

var PopoverContentNonModal = defineComponent({
  __name: "PopoverContentNonModal",
  props: {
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
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside", "openAutoFocus", "closeAutoFocus"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      value3 = const_Dl(),
      state4 = ref(!1),
      state5 = ref(!1),
      value4 = fn_to(value, value2);
    return (arg2, arg3) => (openBlock(), createBlock(PopoverContentImpl, mergeProps(unref(value4), {
      "trap-focus": !1,
      "disable-outside-pointer-events": !1,
      onCloseAutoFocus: arg3[0] || (arg3[0] = arg4 => {
        value2("closeAutoFocus", arg4), arg4.defaultPrevented || (state4.value || unref(value3).triggerElement.value?.focus(), arg4.preventDefault()), state4.value = !1, state5.value = !1;
      }),
      onInteractOutside: arg3[1] || (arg3[1] = async arg4 => {
        value2("interactOutside", arg4), arg4.defaultPrevented || (state4.value = !0, arg4.detail.originalEvent.type === "pointerdown" && (state5.value = !0));
        const target = arg4.target;
        unref(value3).triggerElement.value?.contains(target) && arg4.preventDefault(), arg4.detail.originalEvent.type === "focusin" && state5.value && arg4.preventDefault();
      })
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var PopoverContent = defineComponent({
  __name: "PopoverContent",
  props: {
    forceMount: {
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
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside", "openAutoFocus", "closeAutoFocus"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      value3 = const_Dl(),
      value4 = fn_to(value, value2),
      {
        forwardRef
      } = fn_He2();
    return value3.contentId ||= fn_jn(void 0, "reka-popover-content"), (arg2, arg3) => (openBlock(), createBlock(unref(const_Os), {
      present: arg.forceMount || unref(value3).open.value
    }, {
      default: withCtx(() => [unref(value3).modal.value ? (openBlock(), createBlock(PopoverContentModal, mergeProps({
        key: 0
      }, unref(value4), {
        ref: unref(forwardRef)
      }), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16)) : (openBlock(), createBlock(PopoverContentNonModal, mergeProps({
        key: 1
      }, unref(value4), {
        ref: unref(forwardRef)
      }), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16))]),
      _: 3
    }, 8, ["present"]));
  }
});

export var PopoverPortal = defineComponent({
  __name: "PopoverPortal",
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

export var PopoverTrigger = defineComponent({
  __name: "PopoverTrigger",
  props: {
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
      value2 = const_Dl(),
      {
        forwardRef,
        currentElement
      } = fn_He2();
    return value2.triggerId ||= fn_jn(void 0, "reka-popover-trigger"), value2.contentId ||= fn_jn(void 0, "reka-popover-content"), onMounted(() => {
      value2.triggerElement.value = currentElement.value;
    }), (arg2, arg3) => (openBlock(), createBlock(resolveDynamicComponent(unref(value2).hasCustomAnchor.value ? unref(const_pt) : unref(PopperAnchor)), {
      "as-child": ""
    }, {
      default: withCtx(() => [createVNode(unref(const_pt), {
        id: unref(value2).triggerId,
        ref: unref(forwardRef),
        type: arg.as === "button" ? "button" : void 0,
        "aria-haspopup": "dialog",
        "aria-expanded": unref(value2).open.value,
        "aria-controls": unref(value2).open.value ? unref(value2).contentId : void 0,
        "data-state": unref(value2).open.value ? "open" : "closed",
        as: arg.as,
        "as-child": value.asChild,
        onClick: unref(value2).onOpenToggle
      }, {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 8, ["id", "type", "aria-expanded", "aria-controls", "data-state", "as", "as-child", "onClick"])]),
      _: 3
    }));
  }
});

export var DropdownMenuCheckboxItem = defineComponent({
  __name: "DropdownMenuCheckboxItem",
  props: {
    modelValue: {
      type: [Boolean, String],
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    textValue: {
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
  emits: ["select", "update:modelValue"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = fn__a2(emit);
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(MenuCheckboxItem), normalizeProps(guardReactiveProps({
      ...value,
      ...unref(value2)
    })), {
      default: withCtx(arg4 => [renderSlot(arg2.$slots, "default", normalizeProps(guardReactiveProps(arg4)))]),
      _: 3
    }, 16));
  }
});

const [const_nS, const_j9] = fn_zt("DropdownMenuRoot");

export var DropdownMenuRoot = defineComponent({
  __name: "DropdownMenuRoot",
  props: {
    defaultOpen: {
      type: Boolean,
      required: !1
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
      value2 = emit;
    fn_He2();
    const open2 = fn_po(value, "open", value2, {
        defaultValue: value.defaultOpen,
        passive: value.open === void 0
      }),
      triggerElement = ref(),
      {
        modal,
        dir
      } = toRefs(value),
      dir2 = fn_Pl(dir);
    return const_j9({
      open: open2,
      onOpenChange: value3 => {
        open2.value = value3;
      },
      onOpenToggle: () => {
        open2.value = !open2.value;
      },
      triggerId: "",
      triggerElement,
      contentId: "",
      modal,
      dir: dir2
    }), (arg2, arg3) => (openBlock(), createBlock(unref(MenuRoot), {
      open: unref(open2),
      "onUpdate:open": arg3[0] || (arg3[0] = value3 => isRef(open2) ? open2.value = value3 : null),
      dir: unref(dir2),
      modal: unref(modal)
    }, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default", {
        open: unref(open2)
      })]),
      _: 3
    }, 8, ["open", "dir", "modal"]));
  }
});

export var DropdownMenuContent = defineComponent({
  inheritAttrs: !1,
  __name: "DropdownMenuContent",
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
    const value2 = const_nS(),
      state4 = ref(!1);
    function handleCloseAutoFocus(arg2) {
      arg2.defaultPrevented || (state4.value || setTimeout(() => {
        value2.triggerElement.value?.focus();
      }, 0), state4.value = !1, arg2.preventDefault());
    }
    return value2.contentId ||= fn_jn(void 0, "reka-dropdown-menu-content"), (arg2, arg3) => (openBlock(), createBlock(unref(MenuContent), mergeProps({
      id: unref(value2).contentId,
      "aria-labelledby": unref(value2)?.triggerId,
      style: {
        "--reka-dropdown-menu-content-transform-origin": "var(--reka-popper-transform-origin)",
        "--reka-dropdown-menu-content-available-width": "var(--reka-popper-available-width)",
        "--reka-dropdown-menu-content-available-height": "var(--reka-popper-available-height)",
        "--reka-dropdown-menu-trigger-width": "var(--reka-popper-anchor-width)",
        "--reka-dropdown-menu-trigger-height": "var(--reka-popper-anchor-height)"
      }
    }, {
      ...unref(value),
      ...unref(fn_Lj2)(arg2.$attrs)
    }, {
      onCloseAutoFocus: handleCloseAutoFocus,
      onInteractOutside: arg3[0] || (arg3[0] = arg4 => {
        if (arg4.defaultPrevented) return;
        const originalEvent = arg4.detail.originalEvent,
          value3 = originalEvent.button === 0 && originalEvent.ctrlKey === !0,
          value4 = originalEvent.button === 2 || value3;
        (!unref(value2).modal.value || value4) && (state4.value = !0), unref(value2).triggerElement.value?.contains(arg4.target) && arg4.preventDefault();
      })
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["id", "aria-labelledby"]));
  }
});

export var DropdownMenuGroup = defineComponent({
  __name: "DropdownMenuGroup",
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

export var DropdownMenuItem = defineComponent({
  __name: "DropdownMenuItem",
  props: {
    disabled: {
      type: Boolean,
      required: !1
    },
    textValue: {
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
  emits: ["select"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = fn__a2(emit);
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(MenuItem), normalizeProps(guardReactiveProps({
      ...value,
      ...unref(value2)
    })), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var DropdownMenuItemIndicator = defineComponent({
  __name: "DropdownMenuItemIndicator",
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
      required: !1
    }
  },
  setup(arg) {
    const value = arg;
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(MenuItemIndicator), normalizeProps(guardReactiveProps(value)), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var DropdownMenuLabel = defineComponent({
  __name: "DropdownMenuLabel",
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
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(MenuLabel), normalizeProps(guardReactiveProps(value)), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var DropdownMenuPortal = defineComponent({
  __name: "DropdownMenuPortal",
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

export var DropdownMenuRadioGroup = defineComponent({
  __name: "DropdownMenuRadioGroup",
  props: {
    modelValue: {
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
  emits: ["update:modelValue"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = fn__a2(emit);
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(MenuRadioGroup), normalizeProps(guardReactiveProps({
      ...value,
      ...unref(value2)
    })), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var DropdownMenuRadioItem = defineComponent({
  __name: "DropdownMenuRadioItem",
  props: {
    value: {
      type: null,
      required: !0
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    textValue: {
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
  emits: ["select"],
  setup(arg, {
    emit
  }) {
    const value = fn_to(arg, emit);
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(MenuRadioItem), normalizeProps(guardReactiveProps(unref(value))), {
      default: withCtx(arg4 => [renderSlot(arg2.$slots, "default", normalizeProps(guardReactiveProps(arg4)))]),
      _: 3
    }, 16));
  }
});

export var DropdownMenuSeparator = defineComponent({
  __name: "DropdownMenuSeparator",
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
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(MenuSeparator), normalizeProps(guardReactiveProps(value)), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var DropdownMenuSub = defineComponent({
  __name: "DropdownMenuSub",
  props: {
    defaultOpen: {
      type: Boolean,
      required: !1
    },
    open: {
      type: Boolean,
      required: !1,
      default: void 0
    }
  },
  emits: ["update:open"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      open2 = fn_po(value, "open", emit, {
        passive: value.open === void 0,
        defaultValue: value.defaultOpen ?? !1
      });
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(MenuSub), {
      open: unref(open2),
      "onUpdate:open": arg3[0] || (arg3[0] = value2 => isRef(open2) ? open2.value = value2 : null)
    }, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default", {
        open: unref(open2)
      })]),
      _: 3
    }, 8, ["open"]));
  }
});

export var DropdownMenuSubContent = defineComponent({
  __name: "DropdownMenuSubContent",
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
    sideOffset: {
      type: Number,
      required: !1
    },
    sideFlip: {
      type: Boolean,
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
    asChild: {
      type: Boolean,
      required: !1
    },
    as: {
      type: null,
      required: !1
    }
  },
  emits: ["escapeKeyDown", "pointerDownOutside", "focusOutside", "interactOutside", "entryFocus", "openAutoFocus", "closeAutoFocus"],
  setup(arg, {
    emit
  }) {
    const value = fn_to(arg, emit);
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(MenuSubContent), mergeProps(unref(value), {
      style: {
        "--reka-dropdown-menu-content-transform-origin": "var(--reka-popper-transform-origin)",
        "--reka-dropdown-menu-content-available-width": "var(--reka-popper-available-width)",
        "--reka-dropdown-menu-content-available-height": "var(--reka-popper-available-height)",
        "--reka-dropdown-menu-trigger-width": "var(--reka-popper-anchor-width)",
        "--reka-dropdown-menu-trigger-height": "var(--reka-popper-anchor-height)"
      }
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var DropdownMenuSubTrigger = defineComponent({
  __name: "DropdownMenuSubTrigger",
  props: {
    graceDuration: {
      type: Number,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    textValue: {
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
    const value = arg;
    return fn_He2(), (arg2, arg3) => (openBlock(), createBlock(unref(MenuSubTrigger), normalizeProps(guardReactiveProps(value)), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var DropdownMenuTrigger = defineComponent({
  __name: "DropdownMenuTrigger",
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
      value2 = const_nS(),
      {
        forwardRef,
        currentElement
      } = fn_He2();
    return onMounted(() => {
      value2.triggerElement = currentElement;
    }), value2.triggerId ||= fn_jn(void 0, "reka-dropdown-menu-trigger"), (arg2, arg3) => (openBlock(), createBlock(unref(MenuAnchor), {
      "as-child": ""
    }, {
      default: withCtx(() => [createVNode(unref(const_pt), {
        id: unref(value2).triggerId,
        ref: unref(forwardRef),
        type: arg.as === "button" ? "button" : void 0,
        "as-child": value.asChild,
        as: arg.as,
        "aria-haspopup": "menu",
        "aria-expanded": unref(value2).open.value,
        "aria-controls": unref(value2).open.value ? unref(value2).contentId : void 0,
        "data-disabled": arg.disabled ? "" : void 0,
        disabled: arg.disabled,
        "data-state": unref(value2).open.value ? "open" : "closed",
        onClick: arg3[0] || (arg3[0] = async arg4 => {
          arg4.defaultPrevented || !arg.disabled && arg4.button === 0 && arg4.ctrlKey === !1 && (unref(value2)?.onOpenToggle(), await nextTick(), unref(value2).open.value && arg4.preventDefault());
        }),
        onKeydown: arg3[1] || (arg3[1] = withKeys(arg4 => {
          arg.disabled || arg4.defaultPrevented || (["Enter", " "].includes(arg4.key) && unref(value2).onOpenToggle(), arg4.key === "ArrowDown" && unref(value2).onOpenChange(!0), ["Enter", " ", "ArrowDown"].includes(arg4.key) && arg4.preventDefault());
        }, ["enter", "space", "arrow-down"]))
      }, {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 8, ["id", "type", "as-child", "as", "aria-expanded", "aria-controls", "data-disabled", "disabled", "data-state"])]),
      _: 3
    }));
  }
});

const const_pH = [" ", "Enter", "ArrowUp", "ArrowDown"];

const const_fH = [" ", "Enter"];

const const_yo = 10;

function fn_pl2(arg, arg2, arg3) {
  return arg === void 0 ? !1 : Array.isArray(arg) ? arg.some(item => fn_jf2(item, arg2, arg3)) : fn_jf2(arg, arg2, arg3);
}

function fn_jf2(arg, arg2, arg3) {
  return arg === void 0 || arg2 === void 0 ? !1 : typeof arg == "string" ? arg === arg2 : typeof arg3 == "function" ? arg3(arg, arg2) : typeof arg3 == "string" ? arg?.[arg3] === arg2?.[arg3] : fn_E72(arg, arg2);
}

function fn_hH(arg) {
  return arg == null || arg === "" || Array.isArray(arg) && arg.length === 0;
}

const const_mH = ["value"];

const [const_Ca2, const_sS] = fn_zt("SelectRoot");

export var SelectRoot = defineComponent({
  inheritAttrs: !1,
  __name: "SelectRoot",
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
    defaultValue: {
      type: null,
      required: !1
    },
    modelValue: {
      type: null,
      required: !1,
      default: void 0
    },
    nullableValue: {
      type: String,
      required: !1,
      default: ""
    },
    by: {
      type: [String, Function],
      required: !1
    },
    dir: {
      type: String,
      required: !1
    },
    multiple: {
      type: Boolean,
      required: !1
    },
    autocomplete: {
      type: String,
      required: !1
    },
    disabled: {
      type: Boolean,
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
  emits: ["update:modelValue", "update:open"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      {
        multiple,
        dir
      } = toRefs(value),
      value3 = const_G1(null),
      name = computed(() => value.name ?? value3?.name.value),
      required = computed(() => value3 ? value.required || value3.required.value : value.required),
      disabled = computed(() => !!(value.disabled || value3?.disabled.value)),
      modelValue2 = fn_po(value, "modelValue", value2, {
        defaultValue: value.defaultValue ?? (multiple.value ? [] : void 0),
        passive: value.modelValue === void 0,
        deep: !0
      }),
      open2 = fn_po(value, "open", value2, {
        defaultValue: value.defaultOpen,
        passive: value.open === void 0
      }),
      triggerElement = ref(),
      valueElement = ref(),
      triggerPointerDownPosRef = ref({
        x: 0,
        y: 0
      }),
      isEmptyModelValue = computed(() => multiple.value && Array.isArray(modelValue2.value) ? modelValue2.value?.length === 0 : fn_Sv(modelValue2.value));
    watch(modelValue2, () => {
      value3?.reportControlState({
        filled: !isEmptyModelValue.value
      });
    }), fn_ka2({
      isProvider: !0
    });
    const dir2 = fn_Pl(dir),
      value4 = fn_Y72(triggerElement),
      optionsSet = ref(new Set()),
      computedValue = computed(() => Array.from(optionsSet.value).map(item => item.value).join(";"));
    function handleValueChange(arg2) {
      let value5;
      if (multiple.value) {
        const value6 = Array.isArray(modelValue2.value) ? [...modelValue2.value] : [],
          index = value6.findIndex(item => fn_jf2(item, arg2, value.by));
        index === -1 ? value6.push(arg2) : value6.splice(index, 1), value5 = [...value6];
      } else value5 = arg2;
      modelValue2.value = value5, value3?.handleControlInput({
        value: value5
      });
    }
    function fn(arg2) {
      return Array.from(optionsSet.value).find(item => fn_pl2(arg2, item.value, value.by));
    }
    return const_sS({
      triggerElement,
      onTriggerChange: value5 => {
        triggerElement.value = value5;
      },
      valueElement,
      onValueElementChange: value5 => {
        valueElement.value = value5;
      },
      contentId: "",
      modelValue: modelValue2,
      onValueChange: handleValueChange,
      by: value.by,
      open: open2,
      multiple,
      required,
      onOpenChange: value5 => {
        open2.value = value5;
      },
      dir: dir2,
      triggerPointerDownPosRef,
      disabled,
      isEmptyModelValue,
      optionsSet,
      onOptionAdd: arg2 => {
        const value5 = fn(arg2.value);
        value5 && optionsSet.value.delete(value5), optionsSet.value.add(arg2);
      },
      onOptionRemove: arg2 => {
        const value5 = fn(arg2.value);
        value5 && optionsSet.value.delete(value5);
      }
    }), (arg2, arg3) => (openBlock(), createBlock(unref(PopperRoot), null, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default", {
        modelValue: unref(modelValue2),
        open: unref(open2)
      }), unref(value4) && name.value ? (openBlock(), createBlock(BubbleSelect, {
        key: computedValue.value,
        "aria-hidden": "true",
        tabindex: "-1",
        multiple: unref(multiple),
        required: required.value,
        name: name.value,
        autocomplete: arg.autocomplete,
        disabled: disabled.value,
        value: unref(modelValue2)
      }, {
        default: withCtx(() => [unref(fn_Sv)(unref(modelValue2)) ? (openBlock(), createElementBlock("option", {
          key: 0,
          value: arg.nullableValue
        }, null, 8, const_mH)) : createCommentVNode("v-if", !0), (openBlock(!0), createElementBlock(Fragment, null, renderList(Array.from(optionsSet.value), item => (openBlock(), createElementBlock("option", mergeProps({
          key: item.value ?? ""
        }, {
          ref_for: !0
        }, item), null, 16))), 128))]),
        _: 1
      }, 8, ["multiple", "required", "name", "autocomplete", "disabled", "value"])) : createCommentVNode("v-if", !0)]),
      _: 3
    }));
  }
});

var BubbleSelect = defineComponent({
  __name: "BubbleSelect",
  props: {
    autocomplete: {
      type: String,
      required: !1
    },
    autofocus: {
      type: Boolean,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    form: {
      type: String,
      required: !1
    },
    multiple: {
      type: Boolean,
      required: !1
    },
    name: {
      type: String,
      required: !1
    },
    required: {
      type: Boolean,
      required: !1
    },
    size: {
      type: Number,
      required: !1
    },
    value: {
      type: null,
      required: !1
    }
  },
  setup(arg) {
    const value = arg,
      selectElement = ref(),
      value2 = const_Ca2();
    watch(() => value.value, (arg2, arg3) => {
      const prototype = window.HTMLSelectElement.prototype,
        set25 = Object.getOwnPropertyDescriptor(prototype, "value").set;
      if (arg2 !== arg3 && set25 && selectElement.value) {
        const event = new Event("change", {
          bubbles: !0
        });
        set25.call(selectElement.value, arg2), selectElement.value.dispatchEvent(event);
      }
    });
    function handleInput(arg2) {
      value2.onValueChange(arg2.target.value);
    }
    return (arg2, arg3) => (openBlock(), createBlock(unref(VisuallyHidden), {
      "as-child": ""
    }, {
      default: withCtx(() => [createElementVNode("select", mergeProps({
        ref_key: "selectElement",
        ref: selectElement
      }, value, {
        onInput: handleInput
      }), [renderSlot(arg2.$slots, "default")], 16)]),
      _: 3
    }));
  }
});

var SelectPopperPosition = defineComponent({
  __name: "SelectPopperPosition",
  props: {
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
      required: !1,
      default: "start"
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
      required: !1,
      default: const_yo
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
    }
  },
  setup(arg) {
    const value = fn_wa2(arg);
    return (arg2, arg3) => (openBlock(), createBlock(unref(PopperContent), mergeProps(unref(value), {
      style: {
        boxSizing: "border-box",
        "--reka-select-content-transform-origin": "var(--reka-popper-transform-origin)",
        "--reka-select-content-available-width": "var(--reka-popper-available-width)",
        "--reka-select-content-available-height": "var(--reka-popper-available-height)",
        "--reka-select-trigger-width": "var(--reka-popper-anchor-width)",
        "--reka-select-trigger-height": "var(--reka-popper-anchor-height)"
      }
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

const const_kH = {
  onViewportChange: () => {},
  itemTextRefCallback: () => {},
  itemRefCallback: () => {}
};

const [const_ni2, const_aS] = fn_zt("SelectContent");

var SelectContentImpl = defineComponent({
  __name: "SelectContentImpl",
  props: {
    position: {
      type: String,
      required: !1,
      default: "item-aligned"
    },
    bodyLock: {
      type: Boolean,
      required: !1,
      default: !0
    },
    loop: {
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
      required: !1,
      default: "start"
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
      required: !1,
      default: !0
    }
  },
  emits: ["closeAutoFocus", "escapeKeyDown", "pointerDownOutside"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      value3 = const_Ca2();
    fn_lm(), fn_tu(value.bodyLock);
    const {
        CollectionSlot,
        getItems
      } = fn_ka2(),
      content = ref();
    fn_nu(content);
    const {
        search,
        handleTypeaheadSearch
      } = fn_cm(),
      viewport = ref(),
      selectedItem = ref(),
      selectedItemText = ref(),
      isPositioned = ref(!1),
      state4 = ref(!1),
      state5 = ref(!1);
    function focusSelectedItem() {
      selectedItem.value && content.value && fn_Of2([selectedItem.value, content.value]);
    }
    watch(isPositioned, () => {
      focusSelectedItem();
    });
    const {
      onOpenChange,
      triggerPointerDownPosRef
    } = value3;
    watchEffect(arg2 => {
      if (!content.value) return;
      let value6 = {
        x: 0,
        y: 0
      };
      const fn = arg3 => {
          value6 = {
            x: Math.abs(Math.round(arg3.pageX) - (triggerPointerDownPosRef.value?.x ?? 0)),
            y: Math.abs(Math.round(arg3.pageY) - (triggerPointerDownPosRef.value?.y ?? 0))
          };
        },
        fn2 = arg3 => {
          arg3.pointerType !== "touch" && (value6.x <= 10 && value6.y <= 10 ? arg3.preventDefault() : content.value?.contains(arg3.target) || onOpenChange(!1), document.removeEventListener("pointermove", fn), triggerPointerDownPosRef.value = null);
        };
      triggerPointerDownPosRef.value !== null && (document.addEventListener("pointermove", fn), document.addEventListener("pointerup", fn2, {
        capture: !0,
        once: !0
      })), arg2(() => {
        document.removeEventListener("pointermove", fn), document.removeEventListener("pointerup", fn2, {
          capture: !0
        });
      });
    });
    function handleKeydown(arg2) {
      const value6 = arg2.ctrlKey || arg2.altKey || arg2.metaKey;
      if (arg2.key === "Tab" && arg2.preventDefault(), arg2.code === "Space") {
        if (search.value === "") return;
        arg2.preventDefault();
      }
      if (!value6 && arg2.key.length === 1 && handleTypeaheadSearch(arg2.key, getItems()), ["ArrowUp", "ArrowDown", "Home", "End"].includes(arg2.key)) {
        let list = [...getItems().map(item => item.ref)];
        if (["ArrowUp", "End"].includes(arg2.key) && (list = list.slice().reverse()), ["ArrowUp", "ArrowDown"].includes(arg2.key)) {
          const target = arg2.target,
            value7 = list.indexOf(target);
          list = value.loop ? fn_x1(list, value7 + 1) : list.slice(value7 + 1);
        }
        setTimeout(() => fn_Of2(list)), arg2.preventDefault();
      }
    }
    const value4 = fn_ir(value, "loop"),
      computedValue = computed(() => value.position === "popper" ? value4 : {}),
      value5 = fn_wa2(computedValue.value);
    return const_aS({
      content,
      viewport,
      onViewportChange: value6 => {
        viewport.value = value6;
      },
      itemRefCallback: (value6, arg2, arg3) => {
        const value7 = !state4.value && !arg3,
          value8 = fn_pl2(value3.modelValue.value, arg2, value3.by);
        if (value3.multiple.value) {
          if (state5.value) return;
          (value8 || value7) && (selectedItem.value = value6, value8 && (state5.value = !0));
        } else (value8 || value7) && (selectedItem.value = value6);
        value7 && (state4.value = !0);
      },
      selectedItem,
      selectedItemText,
      onItemLeave: () => {
        content.value?.focus();
      },
      itemTextRefCallback: (value6, arg2, arg3) => {
        const value7 = !state4.value && !arg3;
        (fn_pl2(value3.modelValue.value, arg2, value3.by) || value7) && (selectedItemText.value = value6);
      },
      focusSelectedItem,
      position: value.position,
      isPositioned,
      searchRef: search
    }), (arg2, arg3) => (openBlock(), createBlock(unref(CollectionSlot), null, {
      default: withCtx(() => [createVNode(unref(FocusScope), {
        "as-child": "",
        onMountAutoFocus: arg3[6] || (arg3[6] = withModifiers(() => {}, ["prevent"])),
        onUnmountAutoFocus: arg3[7] || (arg3[7] = arg4 => {
          value2("closeAutoFocus", arg4), !arg4.defaultPrevented && (unref(value3).triggerElement.value?.focus({
            preventScroll: !0
          }), arg4.preventDefault());
        })
      }, {
        default: withCtx(() => [createVNode(unref(DismissableLayer), {
          "as-child": "",
          "disable-outside-pointer-events": arg.disableOutsidePointerEvents,
          onFocusOutside: arg3[2] || (arg3[2] = withModifiers(() => {}, ["prevent"])),
          onDismiss: arg3[3] || (arg3[3] = arg4 => unref(value3).onOpenChange(!1)),
          onEscapeKeyDown: arg3[4] || (arg3[4] = arg4 => value2("escapeKeyDown", arg4)),
          onPointerDownOutside: arg3[5] || (arg3[5] = arg4 => value2("pointerDownOutside", arg4))
        }, {
          default: withCtx(() => [(openBlock(), createBlock(resolveDynamicComponent(arg.position === "popper" ? SelectPopperPosition : SelectItemAlignedPosition), mergeProps({
            ...arg2.$attrs,
            ...unref(value5)
          }, {
            id: unref(value3).contentId,
            ref: arg4 => {
              if (!arg4) return;
              const value6 = unref(fn_as)(arg4);
              value6?.hasAttribute("data-reka-popper-content-wrapper") ? content.value = value6.firstElementChild : content.value = value6;
            },
            role: "listbox",
            "data-state": unref(value3).open.value ? "open" : "closed",
            dir: unref(value3).dir.value,
            style: {
              display: "flex",
              flexDirection: "column",
              outline: "none"
            },
            onContextmenu: arg3[0] || (arg3[0] = withModifiers(() => {}, ["prevent"])),
            onPlaced: arg3[1] || (arg3[1] = arg4 => isPositioned.value = !0),
            onKeydown: handleKeydown
          }), {
            default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
            _: 3
          }, 16, ["id", "data-state", "dir", "onKeydown"]))]),
          _: 3
        }, 8, ["disable-outside-pointer-events"])]),
        _: 3
      })]),
      _: 3
    }));
  }
});

const [const_km, const_TH] = fn_zt("SelectItemAlignedPosition");

var SelectItemAlignedPosition = defineComponent({
  inheritAttrs: !1,
  __name: "SelectItemAlignedPosition",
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
  emits: ["placed"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      {
        getItems
      } = fn_ka2(),
      value3 = const_Ca2(),
      value4 = const_ni2(),
      shouldExpandOnScrollRef = ref(!1),
      state4 = ref(!0),
      contentWrapperElement = ref(),
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      {
        viewport,
        selectedItem,
        selectedItemText,
        focusSelectedItem
      } = value4;
    function fn() {
      if (value3.triggerElement.value && value3.valueElement.value && contentWrapperElement.value && currentElement.value && viewport?.value && selectedItem?.value && selectedItemText?.value) {
        const boundingClientRect = value3.triggerElement.value.getBoundingClientRect(),
          boundingClientRect2 = currentElement.value.getBoundingClientRect(),
          boundingClientRect3 = value3.valueElement.value.getBoundingClientRect(),
          boundingClientRect4 = selectedItemText.value.getBoundingClientRect();
        if (value3.dir.value !== "rtl") {
          const value15 = boundingClientRect4.left - boundingClientRect2.left,
            value16 = boundingClientRect3.left - value15,
            value17 = boundingClientRect.left - value16,
            value18 = boundingClientRect.width + value17,
            value19 = Math.max(value18, boundingClientRect2.width),
            value20 = window.innerWidth - const_yo,
            value21 = fn_kv(value16, const_yo, Math.max(const_yo, value20 - value19));
          contentWrapperElement.value.style.minWidth = `${value18}px`, contentWrapperElement.value.style.left = `${value21}px`;
        } else {
          const value15 = boundingClientRect2.right - boundingClientRect4.right,
            value16 = window.innerWidth - boundingClientRect3.right - value15,
            value17 = window.innerWidth - boundingClientRect.right - value16,
            value18 = boundingClientRect.width + value17,
            value19 = Math.max(value18, boundingClientRect2.width),
            value20 = window.innerWidth - const_yo,
            value21 = fn_kv(value16, const_yo, Math.max(const_yo, value20 - value19));
          contentWrapperElement.value.style.minWidth = `${value18}px`, contentWrapperElement.value.style.right = `${value21}px`;
        }
        const value5 = getItems().map(item => item.ref),
          value6 = window.innerHeight - const_yo * 2,
          scrollHeight = viewport.value.scrollHeight,
          computedStyle = window.getComputedStyle(currentElement.value),
          int = Number.parseInt(computedStyle.borderTopWidth, 10),
          int2 = Number.parseInt(computedStyle.paddingTop, 10),
          int3 = Number.parseInt(computedStyle.borderBottomWidth, 10),
          int4 = Number.parseInt(computedStyle.paddingBottom, 10),
          value7 = int + int2 + scrollHeight + int4 + int3,
          value8 = Math.min(selectedItem.value.offsetHeight * 5, value7),
          computedStyle2 = window.getComputedStyle(viewport.value),
          int5 = Number.parseInt(computedStyle2.paddingTop, 10),
          int6 = Number.parseInt(computedStyle2.paddingBottom, 10),
          value9 = boundingClientRect.top + boundingClientRect.height / 2 - const_yo,
          value10 = value6 - value9,
          value11 = selectedItem.value.offsetHeight / 2,
          value12 = selectedItem.value.offsetTop + value11,
          value13 = int + int2 + value12,
          value14 = value7 - value13;
        if (value13 <= value9) {
          const value15 = selectedItem.value === value5.at(-1);
          contentWrapperElement.value.style.bottom = "0px";
          const value16 = currentElement.value.clientHeight - viewport.value.offsetTop - viewport.value.offsetHeight,
            value17 = Math.max(value10, value11 + (value15 ? int6 : 0) + value16 + int3),
            value18 = value13 + value17;
          contentWrapperElement.value.style.height = `${value18}px`;
        } else {
          const value15 = selectedItem.value === value5[0];
          contentWrapperElement.value.style.top = "0px";
          const value16 = Math.max(value9, int + viewport.value.offsetTop + (value15 ? int5 : 0) + value11) + value14;
          contentWrapperElement.value.style.height = `${value16}px`, viewport.value.scrollTop = value13 - value9 + viewport.value.offsetTop;
        }
        contentWrapperElement.value.style.margin = `${const_yo}px 0`, contentWrapperElement.value.style.minHeight = `${value8}px`, contentWrapperElement.value.style.maxHeight = `${value6}px`, value2("placed"), requestAnimationFrame(() => shouldExpandOnScrollRef.value = !0);
      }
    }
    const zIndex = ref("");
    onMounted(async () => {
      await nextTick(), fn(), currentElement.value && (zIndex.value = window.getComputedStyle(currentElement.value).zIndex);
    });
    function handleScrollButtonChange(arg2) {
      arg2 && state4.value === !0 && (fn(), focusSelectedItem?.(), state4.value = !1);
    }
    return fn_q7(value3.triggerElement, () => {
      fn();
    }), const_TH({
      contentWrapper: contentWrapperElement,
      shouldExpandOnScrollRef,
      onScrollButtonChange: handleScrollButtonChange
    }), (arg2, arg3) => (openBlock(), createElementBlock("div", {
      ref_key: "contentWrapperElement",
      ref: contentWrapperElement,
      style: normalizeStyle({
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        zIndex: zIndex.value
      })
    }, [createVNode(unref(const_pt), mergeProps({
      ref: unref(forwardRef),
      style: {
        boxSizing: "border-box",
        maxHeight: "100%"
      }
    }, {
      ...arg2.$attrs,
      ...value
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16)], 4));
  }
});

var SelectProvider = defineComponent({
  inheritAttrs: !1,
  __name: "SelectProvider",
  props: {
    context: {
      type: Object,
      required: !0
    }
  },
  setup(arg) {
    return const_sS(arg.context), const_aS(const_kH), (arg2, arg3) => renderSlot(arg2.$slots, "default");
  }
});

const const_PH2 = {
  key: 1
};

export var SelectContent = defineComponent({
  inheritAttrs: !1,
  __name: "SelectContent",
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
    loop: {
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
  emits: ["closeAutoFocus", "escapeKeyDown", "pointerDownOutside"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = fn_to(value, emit),
      context = const_Ca2(),
      documentFragment = ref();
    onMounted(() => {
      documentFragment.value = new DocumentFragment();
    });
    const presenceRef = ref(),
      present = computed(() => value.forceMount || context.open.value),
      state4 = ref(present.value);
    let value3;
    function fn() {
      value3 && (clearTimeout(value3), value3 = void 0);
    }
    return watch(present, (arg2, arg3, arg4) => {
      fn(), value3 = setTimeout(() => {
        state4.value = present.value, value3 = void 0;
      }), arg4(fn);
    }), onUnmounted(fn), (arg2, arg3) => present.value || state4.value || presenceRef.value?.present ? (openBlock(), createBlock(unref(const_Os), {
      key: 0,
      ref_key: "presenceRef",
      ref: presenceRef,
      present: present.value
    }, {
      default: withCtx(() => [createVNode(SelectContentImpl, normalizeProps(guardReactiveProps({
        ...unref(value2),
        ...arg2.$attrs
      })), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16)]),
      _: 3
    }, 8, ["present"])) : documentFragment.value ? (openBlock(), createElementBlock("div", const_PH2, [(openBlock(), createBlock(Teleport, {
      to: documentFragment.value
    }, [createVNode(SelectProvider, {
      context: unref(context)
    }, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 8, ["context"])], 8, ["to"]))])) : createCommentVNode("v-if", !0);
  }
});

const [const_OH, const_DH] = fn_zt("SelectGroup");

export var SelectGroup = defineComponent({
  __name: "SelectGroup",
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
      ariaLabelledby = fn_jn(void 0, "reka-select-group");
    return const_DH({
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

const [const_iS, const_NH] = fn_zt("SelectItem");

export var SelectItem = defineComponent({
  __name: "SelectItem",
  props: {
    value: {
      type: null,
      required: !0
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    textValue: {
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
  emits: ["select"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      {
        disabled
      } = toRefs(value),
      value3 = const_Ca2(),
      value4 = const_ni2(),
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      {
        CollectionItem
      } = fn_ka2(),
      ariaSelected = computed(() => fn_pl2(value3.modelValue?.value, value.value, value3.by)),
      state4 = ref(!1),
      textValue = ref(value.textValue ?? ""),
      ariaLabelledby = fn_jn(void 0, "reka-select-item-text"),
      value5 = "select.select";
    async function handlePointerup(originalEvent) {
      if (originalEvent.defaultPrevented) return;
      const value6 = {
        originalEvent,
        value: value.value
      };
      fn_im(value5, fn, value6);
    }
    async function fn(arg2) {
      await nextTick(), value2("select", arg2), !arg2.defaultPrevented && (disabled.value || (value3.onValueChange(value.value), value3.multiple.value || value3.onOpenChange(!1)));
    }
    async function handlePointermove(arg2) {
      await nextTick(), !arg2.defaultPrevented && (disabled.value ? value4.onItemLeave?.() : arg2.currentTarget?.focus({
        preventScroll: !0
      }));
    }
    async function handlePointerleave(arg2) {
      await nextTick(), !arg2.defaultPrevented && arg2.currentTarget === fn_en() && value4.onItemLeave?.();
    }
    async function handleKeydown(arg2) {
      await nextTick(), !(arg2.defaultPrevented || value4.searchRef?.value !== "" && arg2.key === " ") && (const_fH.includes(arg2.key) && handlePointerup(arg2), arg2.key === " " && arg2.preventDefault());
    }
    if (value.value === "") throw new Error("A <SelectItem /> must have a value prop that is not an empty string. This is because the Select value can be set to an empty string to clear the selection and show the placeholder.");
    return onMounted(() => {
      currentElement.value && value4.itemRefCallback(currentElement.value, value.value, value.disabled);
    }), const_NH({
      value: value.value,
      disabled,
      textId: ariaLabelledby,
      isSelected: ariaSelected,
      onItemTextChange: arg2 => {
        textValue.value = ((textValue.value || arg2?.textContent) ?? "").trim();
      }
    }), (arg2, arg3) => (openBlock(), createBlock(unref(CollectionItem), {
      value: {
        textValue: textValue.value
      }
    }, {
      default: withCtx(() => [createVNode(unref(const_pt), {
        ref: unref(forwardRef),
        role: "option",
        "aria-labelledby": unref(ariaLabelledby),
        "data-highlighted": state4.value ? "" : void 0,
        "aria-selected": ariaSelected.value,
        "data-state": ariaSelected.value ? "checked" : "unchecked",
        "aria-disabled": unref(disabled) || void 0,
        "data-disabled": unref(disabled) ? "" : void 0,
        tabindex: unref(disabled) ? void 0 : -1,
        as: arg.as,
        "as-child": arg.asChild,
        onFocus: arg3[0] || (arg3[0] = arg4 => state4.value = !0),
        onBlur: arg3[1] || (arg3[1] = arg4 => state4.value = !1),
        onPointerup: handlePointerup,
        onPointerdown: arg3[2] || (arg3[2] = arg4 => {
          arg4.currentTarget.focus({
            preventScroll: !0
          });
        }),
        onTouchend: arg3[3] || (arg3[3] = withModifiers(() => {}, ["prevent", "stop"])),
        onPointermove: handlePointermove,
        onPointerleave: handlePointerleave,
        onKeydown: handleKeydown
      }, {
        default: withCtx(() => [renderSlot(arg2.$slots, "default", {
          selected: ariaSelected.value
        })]),
        _: 3
      }, 8, ["aria-labelledby", "data-highlighted", "aria-selected", "data-state", "aria-disabled", "data-disabled", "tabindex", "as", "as-child"])]),
      _: 3
    }, 8, ["value"]));
  }
});

export var SelectItemIndicator = defineComponent({
  __name: "SelectItemIndicator",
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
      value = const_iS();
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

export var SelectItemText = defineComponent({
  inheritAttrs: !1,
  __name: "SelectItemText",
  props: {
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
      value2 = const_Ca2(),
      value3 = const_ni2(),
      value4 = const_iS(),
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      computedValue = computed(() => ({
        value: value4.value,
        disabled: value4.disabled.value,
        textContent: currentElement.value?.textContent ?? value4.value?.toString() ?? ""
      }));
    return onMounted(() => {
      currentElement.value && (value4.onItemTextChange(currentElement.value), value3.itemTextRefCallback(currentElement.value, value4.value, value4.disabled.value), value2.onOptionAdd(computedValue.value));
    }), onUnmounted(() => {
      value2.onOptionRemove(computedValue.value);
    }), (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), mergeProps({
      id: unref(value4).textId,
      ref: unref(forwardRef)
    }, {
      ...value,
      ...arg2.$attrs
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["id"]));
  }
});

export var SelectLabel = defineComponent({
  __name: "SelectLabel",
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
    const value = arg,
      value2 = const_OH({
        id: ""
      });
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), mergeProps(value, {
      id: unref(value2).id
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16, ["id"]));
  }
});

export var SelectPortal = defineComponent({
  __name: "SelectPortal",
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

var SelectScrollButtonImpl = defineComponent({
  __name: "SelectScrollButtonImpl",
  emits: ["autoScroll"],
  setup(arg, {
    emit
  }) {
    const value = emit,
      {
        getItems
      } = fn_ka2(),
      value2 = const_ni2(),
      state4 = ref(null);
    function fn() {
      state4.value !== null && (window.clearInterval(state4.value), state4.value = null);
    }
    watchEffect(() => {
      getItems().map(item => item.ref).find(item => item === fn_en())?.scrollIntoView({
        block: "nearest"
      });
    });
    function handlePointerdown() {
      state4.value === null && (state4.value = window.setInterval(() => {
        value("autoScroll");
      }, 50));
    }
    function handlePointermove() {
      value2.onItemLeave?.(), state4.value === null && (state4.value = window.setInterval(() => {
        value("autoScroll");
      }, 50));
    }
    return onBeforeUnmount(() => fn()), (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), mergeProps({
      "aria-hidden": "true",
      style: {
        flexShrink: 0
      }
    }, arg2.$parent?.$props, {
      onPointerdown: handlePointerdown,
      onPointermove: handlePointermove,
      onPointerleave: arg3[0] || (arg3[0] = () => {
        fn();
      })
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var SelectScrollDownButton = defineComponent({
  __name: "SelectScrollDownButton",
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
    const value = const_ni2(),
      value2 = value.position === "item-aligned" ? const_km() : void 0,
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      state4 = ref(!1);
    return watchEffect(arg2 => {
      if (value.viewport?.value && value.isPositioned?.value) {
        let fn = function () {
          const value3 = viewport.scrollHeight - viewport.clientHeight;
          state4.value = Math.ceil(viewport.scrollTop) < value3;
        };
        const viewport = value.viewport.value;
        fn(), viewport.addEventListener("scroll", fn), arg2(() => viewport.removeEventListener("scroll", fn));
      }
    }), watch(currentElement, () => {
      currentElement.value && value2?.onScrollButtonChange(currentElement.value);
    }), (arg2, arg3) => state4.value ? (openBlock(), createBlock(SelectScrollButtonImpl, {
      key: 0,
      ref: unref(forwardRef),
      onAutoScroll: arg3[0] || (arg3[0] = () => {
        const {
          viewport,
          selectedItem
        } = unref(value);
        viewport?.value && selectedItem?.value && (viewport.value.scrollTop = viewport.value.scrollTop + selectedItem.value.offsetHeight);
      })
    }, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 512)) : createCommentVNode("v-if", !0);
  }
});

export var SelectScrollUpButton = defineComponent({
  __name: "SelectScrollUpButton",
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
    const value = const_ni2(),
      value2 = value.position === "item-aligned" ? const_km() : void 0,
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      state4 = ref(!1);
    return watchEffect(arg2 => {
      if (value.viewport?.value && value.isPositioned?.value) {
        let fn = function () {
          state4.value = viewport.scrollTop > 0;
        };
        const viewport = value.viewport.value;
        fn(), viewport.addEventListener("scroll", fn), arg2(() => viewport.removeEventListener("scroll", fn));
      }
    }), watch(currentElement, () => {
      currentElement.value && value2?.onScrollButtonChange(currentElement.value);
    }), (arg2, arg3) => state4.value ? (openBlock(), createBlock(SelectScrollButtonImpl, {
      key: 0,
      ref: unref(forwardRef),
      onAutoScroll: arg3[0] || (arg3[0] = () => {
        const {
          viewport,
          selectedItem
        } = unref(value);
        viewport?.value && selectedItem?.value && (viewport.value.scrollTop = viewport.value.scrollTop - selectedItem.value.offsetHeight);
      })
    }, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 512)) : createCommentVNode("v-if", !0);
  }
});

export var SelectSeparator = defineComponent({
  __name: "SelectSeparator",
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
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), mergeProps({
      "aria-hidden": "true"
    }, value), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var SelectTrigger = defineComponent({
  __name: "SelectTrigger",
  props: {
    disabled: {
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
      required: !1,
      default: "button"
    }
  },
  setup(arg) {
    const value = arg,
      value2 = const_Ca2(),
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      disabled = computed(() => value2.disabled?.value || value.disabled);
    value2.contentId ||= fn_jn(void 0, "reka-select-content"), onMounted(() => {
      value2.onTriggerChange(currentElement.value);
    });
    const value3 = const_G1(null),
      attrs = useAttrs();
    function id() {
      return attrs.id ?? value3?.fieldId.value;
    }
    function fn() {
      const fn5 = (arg2, arg3) => [arg2, arg3].filter(Boolean).join(" ") || void 0;
      return {
        ...value3?.dataAttributes.value,
        id: id(),
        "aria-labelledby": fn5(attrs["aria-labelledby"], value3?.labelId.value),
        "aria-describedby": fn5(attrs["aria-describedby"], value3?.describedBy.value),
        "aria-invalid": attrs["aria-invalid"] ?? (value3?.invalid.value || void 0)
      };
    }
    function handleFocus() {
      value3?.handleControlFocus();
    }
    function handleBlur() {
      value3?.handleControlBlur();
    }
    let value4;
    onMounted(() => {
      value4 = value3?.registerControl({
        id,
        element: () => currentElement.value,
        getValue: () => value2.modelValue.value,
        required: () => !!value2.required?.value
      });
    }), onBeforeUnmount(() => value4?.());
    const {
        getItems
      } = fn_ka2(),
      {
        search,
        handleTypeaheadSearch,
        resetTypeahead
      } = fn_cm();
    function fn2() {
      disabled.value || (value2.onOpenChange(!0), resetTypeahead());
    }
    function fn3(arg2) {
      fn2(), value2.triggerPointerDownPosRef.value = {
        x: Math.round(arg2.pageX),
        y: Math.round(arg2.pageY)
      };
    }
    function fn4(arg2) {
      return arg2.button === 0 && arg2.ctrlKey === !1;
    }
    let value5 = !1;
    function handlePointerdown(arg2) {
      if (arg2.defaultPrevented) return;
      if (arg2.pointerType === "touch") return arg2.preventDefault();
      const target = arg2.target;
      target.hasPointerCapture(arg2.pointerId) && target.releasePointerCapture(arg2.pointerId), fn4(arg2) && (fn3(arg2), value5 = !0);
    }
    function handleMousedown(arg2) {
      arg2.defaultPrevented || fn4(arg2) && arg2.preventDefault();
    }
    function handleClick(arg2) {
      if (arg2.defaultPrevented) {
        value5 = !1;
        return;
      }
      value5 || arg2.currentTarget?.focus(), value5 = !1;
    }
    function handlePointerup(arg2) {
      arg2.defaultPrevented || (arg2.preventDefault(), arg2.pointerType === "touch" && fn3(arg2));
    }
    function handleKeydown(arg2) {
      if (arg2.defaultPrevented) return;
      const value6 = search.value !== "";
      !(arg2.ctrlKey || arg2.altKey || arg2.metaKey) && arg2.key.length === 1 && handleTypeaheadSearch(arg2.key, getItems()), !(value6 && arg2.key === " ") && const_pH.includes(arg2.key) && (fn2(), arg2.preventDefault());
    }
    return (arg2, arg3) => (openBlock(), createBlock(unref(PopperAnchor), {
      "as-child": "",
      reference: arg.reference
    }, {
      default: withCtx(() => [createVNode(unref(const_pt), mergeProps(fn(), {
        ref: unref(forwardRef),
        role: "combobox",
        type: arg.as === "button" ? "button" : void 0,
        "aria-controls": unref(value2).open.value ? unref(value2).contentId : void 0,
        "aria-expanded": unref(value2).open.value || !1,
        "aria-required": unref(value2).required?.value,
        "aria-autocomplete": "none",
        disabled: disabled.value,
        dir: unref(value2)?.dir.value,
        "data-state": unref(value2)?.open.value ? "open" : "closed",
        "data-disabled": disabled.value ? "" : void 0,
        "data-placeholder": unref(fn_hH)(unref(value2).modelValue?.value) ? "" : void 0,
        "as-child": arg.asChild,
        as: arg.as,
        onClick: handleClick,
        onPointerdown: handlePointerdown,
        onMousedown: handleMousedown,
        onFocus: handleFocus,
        onBlur: handleBlur,
        onPointerup: handlePointerup,
        onKeydown: handleKeydown
      }), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16, ["type", "aria-controls", "aria-expanded", "aria-required", "disabled", "dir", "data-state", "data-disabled", "data-placeholder", "as-child", "as"])]),
      _: 3
    }, 8, ["reference"]));
  }
});

export var SelectValue = defineComponent({
  __name: "SelectValue",
  props: {
    placeholder: {
      type: String,
      required: !1,
      default: ""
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
        forwardRef,
        currentElement
      } = fn_He2(),
      value2 = const_Ca2();
    onMounted(() => {
      value2.valueElement = currentElement;
    });
    const selectedLabel = computed(() => {
        let list = [];
        const value3 = Array.from(value2.optionsSet.value),
          fn = arg2 => value3.find(item => fn_pl2(arg2, item.value, value2.by));
        return Array.isArray(value2.modelValue.value) ? list = value2.modelValue.value.map(item => fn(item)?.textContent ?? "") : list = [fn(value2.modelValue.value)?.textContent ?? ""], list.filter(Boolean);
      }),
      computedValue = computed(() => selectedLabel.value.length ? selectedLabel.value.join(", ") : value.placeholder);
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_pt), {
      ref: unref(forwardRef),
      as: arg.as,
      "as-child": arg.asChild,
      style: {
        pointerEvents: "none"
      },
      "data-placeholder": selectedLabel.value.length ? void 0 : value.placeholder
    }, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default", {
        selectedLabel: selectedLabel.value,
        modelValue: unref(value2).modelValue.value
      }, () => [createTextVNode(toDisplayString(computedValue.value), 1)])]),
      _: 3
    }, 8, ["as", "as-child", "data-placeholder"]));
  }
});

export var SelectViewport = defineComponent({
  __name: "SelectViewport",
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
        nonce
      } = toRefs(value),
      nonce2 = fn_PU(nonce),
      value2 = const_ni2(),
      value3 = value2.position === "item-aligned" ? const_km() : void 0,
      {
        forwardRef,
        currentElement
      } = fn_He2();
    onMounted(() => {
      value2?.onViewportChange(currentElement.value);
    });
    const scrollTop = ref(0);
    function handleScroll(arg2) {
      const currentTarget = arg2.currentTarget,
        {
          shouldExpandOnScrollRef,
          contentWrapper
        } = value3 ?? {};
      if (shouldExpandOnScrollRef?.value && contentWrapper?.value) {
        const value4 = Math.abs(scrollTop.value - currentTarget.scrollTop);
        if (value4 > 0) {
          const value5 = window.innerHeight - const_yo * 2,
            float = Number.parseFloat(contentWrapper.value.style.minHeight),
            float2 = Number.parseFloat(contentWrapper.value.style.height),
            value6 = Math.max(float, float2);
          if (value6 < value5) {
            const value7 = value6 + value4,
              value8 = Math.min(value5, value7),
              value9 = value7 - value8;
            contentWrapper.value.style.height = `${value8}px`, contentWrapper.value.style.bottom === "0px" && (currentTarget.scrollTop = value9 > 0 ? value9 : 0, contentWrapper.value.style.justifyContent = "flex-end");
          }
        }
      }
      scrollTop.value = currentTarget.scrollTop;
    }
    return (arg2, arg3) => (openBlock(), createElementBlock(Fragment, null, [createVNode(unref(const_pt), mergeProps({
      ref: unref(forwardRef),
      "data-reka-select-viewport": "",
      role: "presentation"
    }, {
      ...arg2.$attrs,
      ...value
    }, {
      style: {
        position: "relative",
        flex: 1,
        overflow: "hidden auto"
      },
      onScroll: handleScroll
    }), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16), createVNode(unref(const_pt), {
      as: "style",
      nonce: unref(nonce2)
    }, {
      default: withCtx(() => [...(arg3[0] || (arg3[0] = [createTextVNode(" /* Hide scrollbars cross-browser and enable momentum scroll for touch devices */ [data-reka-select-viewport] { scrollbar-width:none; -ms-overflow-style: none; -webkit-overflow-scrolling: touch; } [data-reka-select-viewport]::-webkit-scrollbar { display: none; } ", -1)]))]),
      _: 1
    }, 8, ["nonce"])], 64));
  }
});

export const [const_Ll, const_rq] = fn_zt("TooltipProvider");

export var TooltipProvider = defineComponent({
  inheritAttrs: !1,
  __name: "TooltipProvider",
  props: {
    delayDuration: {
      type: Number,
      required: !1,
      default: 700
    },
    skipDelayDuration: {
      type: Number,
      required: !1,
      default: 300
    },
    disableHoverableContent: {
      type: Boolean,
      required: !1,
      default: !1
    },
    disableClosingTrigger: {
      type: Boolean,
      required: !1
    },
    disabled: {
      type: Boolean,
      required: !1
    },
    ignoreNonKeyboardFocus: {
      type: Boolean,
      required: !1,
      default: !1
    },
    content: {
      type: Object,
      required: !1
    }
  },
  setup(arg) {
    const value = arg,
      {
        delayDuration,
        skipDelayDuration,
        disableHoverableContent,
        disableClosingTrigger,
        ignoreNonKeyboardFocus,
        disabled,
        content
      } = toRefs(value);
    fn_He2();
    const isOpenDelayed = ref(!0),
      isPointerInTransitRef = ref(!1),
      {
        start,
        stop
      } = fn_y1(() => {
        isOpenDelayed.value = !0;
      }, skipDelayDuration, {
        immediate: !1
      });
    return const_rq({
      isOpenDelayed,
      delayDuration,
      onOpen() {
        stop(), isOpenDelayed.value = !1;
      },
      onClose() {
        start();
      },
      isPointerInTransitRef,
      disableHoverableContent,
      disableClosingTrigger,
      disabled,
      ignoreNonKeyboardFocus,
      content
    }), (arg2, arg3) => renderSlot(arg2.$slots, "default");
  }
});

const tooltipOpenText = "tooltip.open";

const [const_hu2, const_cq] = fn_zt("TooltipRoot");

export var TooltipRoot = defineComponent({
  __name: "TooltipRoot",
  props: {
    defaultOpen: {
      type: Boolean,
      required: !1,
      default: !1
    },
    open: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    delayDuration: {
      type: Number,
      required: !1,
      default: void 0
    },
    disableHoverableContent: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    disableClosingTrigger: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    disabled: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    ignoreNonKeyboardFocus: {
      type: Boolean,
      required: !1,
      default: void 0
    }
  },
  emits: ["update:open"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit;
    fn_He2();
    const value3 = const_Ll(),
      disableHoverableContent = computed(() => value.disableHoverableContent ?? value3.disableHoverableContent.value),
      disableClosingTrigger = computed(() => value.disableClosingTrigger ?? value3.disableClosingTrigger.value),
      disabled = computed(() => value.disabled ?? value3.disabled.value),
      computedValue = computed(() => value.delayDuration ?? value3.delayDuration.value),
      ignoreNonKeyboardFocus = computed(() => value.ignoreNonKeyboardFocus ?? value3.ignoreNonKeyboardFocus.value),
      open2 = fn_po(value, "open", value2, {
        defaultValue: value.defaultOpen,
        passive: value.open === void 0
      });
    watch(open2, arg2 => {
      value3.onClose && (arg2 ? (value3.onOpen(), document.dispatchEvent(new CustomEvent(tooltipOpenText))) : value3.onClose());
    });
    const state4 = ref(!1),
      trigger = ref(),
      stateAttribute = computed(() => open2.value ? state4.value ? "delayed-open" : "instant-open" : "closed"),
      {
        start,
        stop
      } = fn_y1(() => {
        state4.value = !0, open2.value = !0;
      }, computedValue, {
        immediate: !1
      });
    function handleOpen() {
      stop(), state4.value = !1, open2.value = !0;
    }
    function handleClose() {
      stop(), open2.value = !1;
    }
    function fn() {
      start();
    }
    return const_cq({
      contentId: "",
      open: open2,
      stateAttribute,
      trigger,
      onTriggerChange(value4) {
        trigger.value = value4;
      },
      onTriggerEnter() {
        value3.isOpenDelayed.value ? fn() : handleOpen();
      },
      onTriggerLeave() {
        disableHoverableContent.value ? handleClose() : stop();
      },
      onOpen: handleOpen,
      onClose: handleClose,
      disableHoverableContent,
      disableClosingTrigger,
      disabled,
      ignoreNonKeyboardFocus
    }), (arg2, arg3) => (openBlock(), createBlock(unref(PopperRoot), null, {
      default: withCtx(() => [renderSlot(arg2.$slots, "default", {
        open: unref(open2)
      })]),
      _: 3
    }));
  }
});

var TooltipContentImpl = defineComponent({
  __name: "TooltipContentImpl",
  props: {
    ariaLabel: {
      type: String,
      required: !1
    },
    asChild: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    as: {
      type: null,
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
    align: {
      type: null,
      required: !1
    },
    alignOffset: {
      type: Number,
      required: !1
    },
    avoidCollisions: {
      type: Boolean,
      required: !1,
      default: void 0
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
    sticky: {
      type: String,
      required: !1
    },
    hideWhenDetached: {
      type: Boolean,
      required: !1,
      default: void 0
    },
    positionStrategy: {
      type: String,
      required: !1
    },
    updatePositionStrategy: {
      type: String,
      required: !1
    }
  },
  emits: ["escapeKeyDown", "pointerDownOutside"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      value3 = const_hu2(),
      value4 = const_Ll(),
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      computedValue = computed(() => value.ariaLabel || currentElement.value?.textContent),
      computedValue2 = computed(() => {
        const {
          ariaLabel,
          ...value5
        } = value;
        return const_Bd(value5, value4.content.value ?? {}, {
          side: "top",
          sideOffset: 0,
          align: "center",
          avoidCollisions: !0,
          collisionBoundary: [],
          collisionPadding: 0,
          arrowPadding: 0,
          sticky: "partial",
          hideWhenDetached: !1
        });
      });
    return onMounted(() => {
      fn_Ga2(window, "scroll", arg2 => {
        arg2.target?.contains(value3.trigger.value) && value3.onClose();
      }, {
        capture: !0
      }), fn_Ga2(document, tooltipOpenText, value3.onClose);
    }), (arg2, arg3) => (openBlock(), createBlock(unref(DismissableLayer), {
      "as-child": "",
      "disable-outside-pointer-events": !1,
      onEscapeKeyDown: arg3[0] || (arg3[0] = arg4 => value2("escapeKeyDown", arg4)),
      onPointerDownOutside: arg3[1] || (arg3[1] = arg4 => {
        unref(value3).disableClosingTrigger.value && unref(value3).trigger.value?.contains(arg4.target) && arg4.preventDefault(), value2("pointerDownOutside", arg4);
      }),
      onFocusOutside: arg3[2] || (arg3[2] = withModifiers(() => {}, ["prevent"])),
      onDismiss: arg3[3] || (arg3[3] = arg4 => unref(value3).onClose())
    }, {
      default: withCtx(() => [createVNode(unref(PopperContent), mergeProps({
        ref: unref(forwardRef),
        "data-state": unref(value3).stateAttribute.value
      }, {
        ...arg2.$attrs,
        ...computedValue2.value
      }, {
        style: {
          "--reka-tooltip-content-transform-origin": "var(--reka-popper-transform-origin)",
          "--reka-tooltip-content-available-width": "var(--reka-popper-available-width)",
          "--reka-tooltip-content-available-height": "var(--reka-popper-available-height)",
          "--reka-tooltip-trigger-width": "var(--reka-popper-anchor-width)",
          "--reka-tooltip-trigger-height": "var(--reka-popper-anchor-height)"
        }
      }), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default"), createVNode(unref(VisuallyHidden), {
          id: unref(value3).contentId,
          role: "tooltip"
        }, {
          default: withCtx(() => [createTextVNode(toDisplayString(computedValue.value), 1)]),
          _: 1
        }, 8, ["id"])]),
        _: 3
      }, 16, ["data-state"])]),
      _: 3
    }));
  }
});

var TooltipContentHoverable = defineComponent({
  __name: "TooltipContentHoverable",
  props: {
    ariaLabel: {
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
    side: {
      type: null,
      required: !1
    },
    sideOffset: {
      type: Number,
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
    }
  },
  setup(arg) {
    const value = fn_wa2(arg),
      {
        forwardRef,
        currentElement
      } = fn_He2(),
      {
        trigger,
        onClose
      } = const_hu2(),
      value2 = const_Ll(),
      {
        isPointerInTransit,
        onPointerExit
      } = fn_X7(trigger, currentElement);
    return value2.isPointerInTransitRef = isPointerInTransit, onPointerExit(() => {
      onClose();
    }), fn_Ga2(currentElement, "pointermove", arg2 => {
      const value3 = currentElement.value;
      !value3 || arg2.pointerType === "touch" || value3.ownerDocument.elementsFromPoint?.(arg2.clientX, arg2.clientY).some(arg3 => {
        if (value3.contains(arg3)) return !1;
        const element = arg3.closest("[data-grace-area-trigger]");
        return !!element && element !== trigger.value;
      }) && onClose();
    }), (arg2, arg3) => (openBlock(), createBlock(TooltipContentImpl, mergeProps({
      ref: unref(forwardRef)
    }, unref(value)), {
      default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 16));
  }
});

export var TooltipContent = defineComponent({
  __name: "TooltipContent",
  props: {
    forceMount: {
      type: Boolean,
      required: !1
    },
    ariaLabel: {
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
    side: {
      type: null,
      required: !1
    },
    sideOffset: {
      type: Number,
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
    }
  },
  emits: ["escapeKeyDown", "pointerDownOutside"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      value3 = const_hu2(),
      value4 = fn_to(value, value2),
      {
        forwardRef
      } = fn_He2();
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_Os), {
      present: arg.forceMount || unref(value3).open.value
    }, {
      default: withCtx(() => [(openBlock(), createBlock(resolveDynamicComponent(unref(value3).disableHoverableContent.value ? TooltipContentImpl : TooltipContentHoverable), mergeProps({
        ref: unref(forwardRef)
      }, unref(value4)), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16))]),
      _: 3
    }, 8, ["present"]));
  }
});

export var TooltipPortal = defineComponent({
  __name: "TooltipPortal",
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

export var TooltipTrigger = defineComponent({
  __name: "TooltipTrigger",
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
      required: !1,
      default: "button"
    }
  },
  setup(arg) {
    const value = arg,
      value2 = const_hu2(),
      value3 = const_Ll();
    value2.contentId ||= fn_jn(void 0, "reka-tooltip-content");
    const {
        forwardRef,
        currentElement
      } = fn_He2(),
      state4 = ref(!1),
      state5 = ref(!1),
      computedValue = computed(() => value2.disabled.value ? {} : {
        click,
        focus,
        pointermove,
        pointerleave,
        pointerdown,
        blur
      });
    watch(currentElement, arg2 => {
      value2.onTriggerChange(arg2);
    }, {
      immediate: !0
    });
    function fn() {
      setTimeout(() => {
        state4.value = !1;
      }, 1);
    }
    function pointerdown() {
      value2.open && !value2.disableClosingTrigger.value && value2.onClose(), state4.value = !0, document.addEventListener("pointerup", fn, {
        once: !0
      });
    }
    function pointermove(arg2) {
      arg2.pointerType !== "touch" && !state5.value && !value3.isPointerInTransitRef.value && (value2.onTriggerEnter(), state5.value = !0);
    }
    function pointerleave() {
      value2.onTriggerLeave(), state5.value = !1;
    }
    function focus(arg2) {
      state4.value || value2.ignoreNonKeyboardFocus.value && !arg2.target.matches?.(":focus-visible") || value2.onOpen();
    }
    function blur() {
      value2.onClose();
    }
    function click() {
      value2.disableClosingTrigger.value || value2.onClose();
    }
    return (arg2, arg3) => (openBlock(), createBlock(unref(PopperAnchor), {
      "as-child": "",
      reference: arg.reference ?? unref(currentElement)
    }, {
      default: withCtx(() => [createVNode(unref(const_pt), mergeProps({
        ref: unref(forwardRef),
        "aria-describedby": unref(value2).open.value ? unref(value2).contentId : void 0,
        "data-state": unref(value2).stateAttribute.value,
        as: arg.as,
        "as-child": value.asChild,
        "data-grace-area-trigger": ""
      }, toHandlers(computedValue.value)), {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      }, 16, ["aria-describedby", "data-state", "as", "as-child"])]),
      _: 3
    }, 8, ["reference"]));
  }
});

var defineProperty = Object.defineProperty;

var fn_vq = (arg, arg2, value) => arg2 in arg ? defineProperty(arg, arg2, {
  enumerable: !0,
  configurable: !0,
  writable: !0,
  value
}) : arg[arg2] = value;

var fn_In2 = (arg, arg2, arg3) => fn_vq(arg, typeof arg2 != "symbol" ? arg2 + "" : arg2, arg3);

function fn_yq(cssText) {
  if (typeof document > "u") return;
  function fn() {
    let head = document.head || document.getElementsByTagName("head")[0];
    if (!head) return;
    let element = document.createElement("style");
    element.type = "text/css", head.appendChild(element), element.styleSheet ? element.styleSheet.cssText = cssText : element.appendChild(document.createTextNode(cssText));
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn) : fn();
}

fn_yq(":where([data-sonner-toaster][dir=ltr]),:where(html[dir=ltr]){--toast-icon-margin-start:-3px;--toast-icon-margin-end:4px;--toast-svg-margin-start:-1px;--toast-svg-margin-end:0px;--toast-button-margin-start:auto;--toast-button-margin-end:0;--toast-close-button-start:0;--toast-close-button-end:unset;--toast-close-button-transform:translate(-35%, -35%)}:where([data-sonner-toaster][dir=rtl]),:where(html[dir=rtl]){--toast-icon-margin-start:4px;--toast-icon-margin-end:-3px;--toast-svg-margin-start:0px;--toast-svg-margin-end:-1px;--toast-button-margin-start:0;--toast-button-margin-end:auto;--toast-close-button-start:unset;--toast-close-button-end:0;--toast-close-button-transform:translate(35%, -35%)}:where([data-sonner-toaster]){position:fixed;width:var(--width);font-family:ui-sans-serif,system-ui,-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica Neue,Arial,Noto Sans,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol,Noto Color Emoji;--gray1:hsl(0, 0%, 99%);--gray2:hsl(0, 0%, 97.3%);--gray3:hsl(0, 0%, 95.1%);--gray4:hsl(0, 0%, 93%);--gray5:hsl(0, 0%, 90.9%);--gray6:hsl(0, 0%, 88.7%);--gray7:hsl(0, 0%, 85.8%);--gray8:hsl(0, 0%, 78%);--gray9:hsl(0, 0%, 56.1%);--gray10:hsl(0, 0%, 52.3%);--gray11:hsl(0, 0%, 43.5%);--gray12:hsl(0, 0%, 9%);--border-radius:8px;box-sizing:border-box;padding:0;margin:0;list-style:none;outline:0;z-index:999999999;transition:transform .4s ease}:where([data-sonner-toaster][data-lifted=true]){transform:translateY(-10px)}@media (hover:none) and (pointer:coarse){:where([data-sonner-toaster][data-lifted=true]){transform:none}}:where([data-sonner-toaster][data-x-position=right]){right:max(var(--offset),env(safe-area-inset-right))}:where([data-sonner-toaster][data-x-position=left]){left:max(var(--offset),env(safe-area-inset-left))}:where([data-sonner-toaster][data-x-position=center]){left:50%;transform:translateX(-50%)}:where([data-sonner-toaster][data-y-position=top]){top:max(var(--offset),env(safe-area-inset-top))}:where([data-sonner-toaster][data-y-position=bottom]){bottom:max(var(--offset),env(safe-area-inset-bottom))}:where([data-sonner-toast]){--y:translateY(100%);--lift-amount:calc(var(--lift) * var(--gap));z-index:var(--z-index);position:absolute;opacity:0;transform:var(--y);filter:blur(0);touch-action:none;transition:transform .4s,opacity .4s,height .4s,box-shadow .2s;box-sizing:border-box;outline:0;overflow-wrap:anywhere}:where([data-sonner-toast][data-styled=true]){padding:16px;background:var(--normal-bg);border:1px solid var(--normal-border);color:var(--normal-text);border-radius:var(--border-radius);box-shadow:0 4px 12px rgba(0,0,0,.1);width:var(--width);font-size:13px;display:flex;align-items:center;gap:6px}:where([data-sonner-toast]:focus-visible){box-shadow:0 4px 12px rgba(0,0,0,.1),0 0 0 2px rgba(0,0,0,.2)}:where([data-sonner-toast][data-y-position=top]){top:0;--y:translateY(-100%);--lift:1;--lift-amount:calc(1 * var(--gap))}:where([data-sonner-toast][data-y-position=bottom]){bottom:0;--y:translateY(100%);--lift:-1;--lift-amount:calc(var(--lift) * var(--gap))}:where([data-sonner-toast]) :where([data-description]){font-weight:400;line-height:1.4;color:inherit}:where([data-sonner-toast]) :where([data-title]){font-weight:500;line-height:1.5;color:inherit}:where([data-sonner-toast]) :where([data-icon]){display:flex;height:16px;width:16px;position:relative;justify-content:flex-start;align-items:center;flex-shrink:0;margin-left:var(--toast-icon-margin-start);margin-right:var(--toast-icon-margin-end)}:where([data-sonner-toast][data-promise=true]) :where([data-icon])>svg{opacity:0;transform:scale(.8);transform-origin:center;animation:sonner-fade-in .3s ease forwards}:where([data-sonner-toast]) :where([data-icon])>*{flex-shrink:0}:where([data-sonner-toast]) :where([data-icon]) svg{margin-left:var(--toast-svg-margin-start);margin-right:var(--toast-svg-margin-end)}:where([data-sonner-toast]) :where([data-content]){display:flex;flex-direction:column;gap:2px}[data-sonner-toast][data-styled=true] [data-button]{border-radius:4px;padding-left:8px;padding-right:8px;height:24px;font-size:12px;color:var(--normal-bg);background:var(--normal-text);margin-left:var(--toast-button-margin-start);margin-right:var(--toast-button-margin-end);border:none;cursor:pointer;outline:0;display:flex;align-items:center;flex-shrink:0;transition:opacity .4s,box-shadow .2s}:where([data-sonner-toast]) :where([data-button]):focus-visible{box-shadow:0 0 0 2px rgba(0,0,0,.4)}:where([data-sonner-toast]) :where([data-button]):first-of-type{margin-left:var(--toast-button-margin-start);margin-right:var(--toast-button-margin-end)}:where([data-sonner-toast]) :where([data-cancel]){color:var(--normal-text);background:rgba(0,0,0,.08)}:where([data-sonner-toast][data-theme=dark]) :where([data-cancel]){background:rgba(255,255,255,.3)}[data-sonner-toast] [data-close-button]{position:absolute;left:var(--toast-close-button-start);right:var(--toast-close-button-end);top:0;height:20px;width:20px;display:flex;justify-content:center;align-items:center;padding:0;color:var(--gray12);border:1px solid var(--gray4);transform:var(--toast-close-button-transform);border-radius:50%;cursor:pointer;z-index:1;transition:opacity .1s,background .2s,border-color .2s}[data-sonner-toast] [data-close-button]{background:var(--gray1)}:where([data-sonner-toast]) :where([data-close-button]):focus-visible{box-shadow:0 4px 12px rgba(0,0,0,.1),0 0 0 2px rgba(0,0,0,.2)}:where([data-sonner-toast]) :where([data-disabled=true]){cursor:not-allowed}[data-sonner-toast]:hover [data-close-button]:hover{background:var(--gray2);border-color:var(--gray5)}:where([data-sonner-toast][data-swiping=true])::before{content:'';position:absolute;left:0;right:0;height:100%;z-index:-1}:where([data-sonner-toast][data-y-position=top][data-swiping=true])::before{bottom:50%;transform:scaleY(3) translateY(50%)}:where([data-sonner-toast][data-y-position=bottom][data-swiping=true])::before{top:50%;transform:scaleY(3) translateY(-50%)}:where([data-sonner-toast][data-swiping=false][data-removed=true])::before{content:'';position:absolute;inset:0;transform:scaleY(2)}:where([data-sonner-toast])::after{content:'';position:absolute;left:0;height:calc(var(--gap) + 1px);bottom:100%;width:100%}:where([data-sonner-toast][data-mounted=true]){--y:translateY(0);opacity:1}:where([data-sonner-toast][data-expanded=false][data-front=false]){--scale:var(--toasts-before) * 0.05 + 1;--y:translateY(calc(var(--lift-amount) * var(--toasts-before))) scale(calc(-1 * var(--scale)));height:var(--front-toast-height)}:where([data-sonner-toast])>*{transition:opacity .4s}:where([data-sonner-toast][data-expanded=false][data-front=false][data-styled=true])>*{opacity:0}:where([data-sonner-toast][data-visible=false]){opacity:0;pointer-events:none}:where([data-sonner-toast][data-mounted=true][data-expanded=true]){--y:translateY(calc(var(--lift) * var(--offset)));height:var(--initial-height)}:where([data-sonner-toast][data-removed=true][data-front=true][data-swipe-out=false]){--y:translateY(calc(var(--lift) * -100%));opacity:0}:where([data-sonner-toast][data-removed=true][data-front=false][data-swipe-out=false][data-expanded=true]){--y:translateY(calc(var(--lift) * var(--offset) + var(--lift) * -100%));opacity:0}:where([data-sonner-toast][data-removed=true][data-front=false][data-swipe-out=false][data-expanded=false]){--y:translateY(40%);opacity:0;transition:transform .5s,opacity .2s}:where([data-sonner-toast][data-removed=true][data-front=false])::before{height:calc(var(--initial-height) + 20%)}[data-sonner-toast][data-swiping=true]{transform:var(--y) translateY(var(--swipe-amount,0));transition:none}[data-sonner-toast][data-swiped=true]{user-select:none}[data-sonner-toast][data-swipe-out=true][data-y-position=bottom],[data-sonner-toast][data-swipe-out=true][data-y-position=top]{animation:swipe-out .2s ease-out forwards}@keyframes swipe-out{from{transform:translateY(calc(var(--lift) * var(--offset) + var(--swipe-amount)));opacity:1}to{transform:translateY(calc(var(--lift) * var(--offset) + var(--swipe-amount) + var(--lift) * -100%));opacity:0}}@media (max-width:600px){[data-sonner-toaster]{position:fixed;--mobile-offset:16px;right:var(--mobile-offset);left:var(--mobile-offset);width:100%}[data-sonner-toaster][dir=rtl]{left:calc(var(--mobile-offset) * -1)}[data-sonner-toaster] [data-sonner-toast]{left:0;right:0;width:calc(100% - var(--mobile-offset) * 2)}[data-sonner-toaster][data-x-position=left]{left:var(--mobile-offset)}[data-sonner-toaster][data-y-position=bottom]{bottom:20px}[data-sonner-toaster][data-y-position=top]{top:20px}[data-sonner-toaster][data-x-position=center]{left:var(--mobile-offset);right:var(--mobile-offset);transform:none}}[data-sonner-toaster][data-theme=light]{--normal-bg:#fff;--normal-border:var(--gray4);--normal-text:var(--gray12);--success-bg:hsl(143, 85%, 96%);--success-border:hsl(145, 92%, 91%);--success-text:hsl(140, 100%, 27%);--info-bg:hsl(208, 100%, 97%);--info-border:hsl(221, 91%, 91%);--info-text:hsl(210, 92%, 45%);--warning-bg:hsl(49, 100%, 97%);--warning-border:hsl(49, 91%, 91%);--warning-text:hsl(31, 92%, 45%);--error-bg:hsl(359, 100%, 97%);--error-border:hsl(359, 100%, 94%);--error-text:hsl(360, 100%, 45%)}[data-sonner-toaster][data-theme=light] [data-sonner-toast][data-invert=true]{--normal-bg:#000;--normal-border:hsl(0, 0%, 20%);--normal-text:var(--gray1)}[data-sonner-toaster][data-theme=dark] [data-sonner-toast][data-invert=true]{--normal-bg:#fff;--normal-border:var(--gray3);--normal-text:var(--gray12)}[data-sonner-toaster][data-theme=dark]{--normal-bg:#000;--normal-border:hsl(0, 0%, 20%);--normal-text:var(--gray1);--success-bg:hsl(150, 100%, 6%);--success-border:hsl(147, 100%, 12%);--success-text:hsl(150, 86%, 65%);--info-bg:hsl(215, 100%, 6%);--info-border:hsl(223, 100%, 12%);--info-text:hsl(216, 87%, 65%);--warning-bg:hsl(64, 100%, 6%);--warning-border:hsl(60, 100%, 12%);--warning-text:hsl(46, 87%, 65%);--error-bg:hsl(358, 76%, 10%);--error-border:hsl(357, 89%, 16%);--error-text:hsl(358, 100%, 81%)}[data-rich-colors=true][data-sonner-toast][data-type=success]{background:var(--success-bg);border-color:var(--success-border);color:var(--success-text)}[data-rich-colors=true][data-sonner-toast][data-type=success] [data-close-button]{background:var(--success-bg);border-color:var(--success-border);color:var(--success-text)}[data-rich-colors=true][data-sonner-toast][data-type=info]{background:var(--info-bg);border-color:var(--info-border);color:var(--info-text)}[data-rich-colors=true][data-sonner-toast][data-type=info] [data-close-button]{background:var(--info-bg);border-color:var(--info-border);color:var(--info-text)}[data-rich-colors=true][data-sonner-toast][data-type=warning]{background:var(--warning-bg);border-color:var(--warning-border);color:var(--warning-text)}[data-rich-colors=true][data-sonner-toast][data-type=warning] [data-close-button]{background:var(--warning-bg);border-color:var(--warning-border);color:var(--warning-text)}[data-rich-colors=true][data-sonner-toast][data-type=error]{background:var(--error-bg);border-color:var(--error-border);color:var(--error-text)}[data-rich-colors=true][data-sonner-toast][data-type=error] [data-close-button]{background:var(--error-bg);border-color:var(--error-border);color:var(--error-text)}.sonner-loading-wrapper{--size:16px;height:var(--size);width:var(--size);position:absolute;inset:0;z-index:10}.sonner-loading-wrapper[data-visible=false]{transform-origin:center;animation:sonner-fade-out .2s ease forwards}.sonner-spinner{position:relative;top:50%;left:50%;height:var(--size);width:var(--size)}.sonner-loading-bar{animation:sonner-spin 1.2s linear infinite;background:var(--gray11);border-radius:6px;height:8%;left:-10%;position:absolute;top:-3.9%;width:24%}.sonner-loading-bar:first-child{animation-delay:-1.2s;transform:rotate(.0001deg) translate(146%)}.sonner-loading-bar:nth-child(2){animation-delay:-1.1s;transform:rotate(30deg) translate(146%)}.sonner-loading-bar:nth-child(3){animation-delay:-1s;transform:rotate(60deg) translate(146%)}.sonner-loading-bar:nth-child(4){animation-delay:-.9s;transform:rotate(90deg) translate(146%)}.sonner-loading-bar:nth-child(5){animation-delay:-.8s;transform:rotate(120deg) translate(146%)}.sonner-loading-bar:nth-child(6){animation-delay:-.7s;transform:rotate(150deg) translate(146%)}.sonner-loading-bar:nth-child(7){animation-delay:-.6s;transform:rotate(180deg) translate(146%)}.sonner-loading-bar:nth-child(8){animation-delay:-.5s;transform:rotate(210deg) translate(146%)}.sonner-loading-bar:nth-child(9){animation-delay:-.4s;transform:rotate(240deg) translate(146%)}.sonner-loading-bar:nth-child(10){animation-delay:-.3s;transform:rotate(270deg) translate(146%)}.sonner-loading-bar:nth-child(11){animation-delay:-.2s;transform:rotate(300deg) translate(146%)}.sonner-loading-bar:nth-child(12){animation-delay:-.1s;transform:rotate(330deg) translate(146%)}@keyframes sonner-fade-in{0%{opacity:0;transform:scale(.8)}100%{opacity:1;transform:scale(1)}}@keyframes sonner-fade-out{0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.8)}}@keyframes sonner-spin{0%{opacity:1}100%{opacity:.15}}@media (prefers-reduced-motion){.sonner-loading-bar,[data-sonner-toast],[data-sonner-toast]>*{transition:none!important;animation:none!important}}.sonner-loader{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);transform-origin:center;transition:opacity .2s,transform .2s}.sonner-loader[data-visible=false]{opacity:0;transform:scale(.8) translate(-50%,-50%)}");

let const_Bf2 = 0;

class Class__q {
  constructor() {
    fn_In2(this, "subscribers"), fn_In2(this, "toasts"), fn_In2(this, "subscribe", arg => (this.subscribers.push(arg), () => {
      const value = this.subscribers.indexOf(arg);
      this.subscribers.splice(value, 1);
    })), fn_In2(this, "publish", arg => {
      this.subscribers.forEach(subscriber => subscriber(arg));
    }), fn_In2(this, "addToast", arg => {
      this.publish(arg), this.toasts = [...this.toasts, arg];
    }), fn_In2(this, "create", arg => {
      var id;
      const {
          message,
          ...value
        } = arg,
        id2 = typeof arg.id == "number" || arg.id && ((id = arg.id) == null ? void 0 : id.length) > 0 ? arg.id : const_Bf2++,
        value2 = this.toasts.find(toast => toast.id === id2),
        dismissible = arg.dismissible === void 0 ? !0 : arg.dismissible;
      return value2 ? this.toasts = this.toasts.map(toast => toast.id === id2 ? (this.publish({
        ...toast,
        ...arg,
        id: id2,
        title: message
      }), {
        ...toast,
        ...arg,
        id: id2,
        dismissible,
        title: message
      }) : toast) : this.addToast({
        title: message,
        ...value,
        dismissible,
        id: id2
      }), id2;
    }), fn_In2(this, "dismiss", id => (id || this.toasts.forEach(toast => {
      this.subscribers.forEach(subscriber => subscriber({
        id: toast.id,
        dismiss: !0
      }));
    }), this.subscribers.forEach(subscriber => subscriber({
      id,
      dismiss: !0
    })), id)), fn_In2(this, "message", (message, arg) => this.create({
      ...arg,
      message,
      type: "default"
    })), fn_In2(this, "error", (message, arg) => this.create({
      ...arg,
      type: "error",
      message
    })), fn_In2(this, "success", (message, arg) => this.create({
      ...arg,
      type: "success",
      message
    })), fn_In2(this, "info", (message, arg) => this.create({
      ...arg,
      type: "info",
      message
    })), fn_In2(this, "warning", (message, arg) => this.create({
      ...arg,
      type: "warning",
      message
    })), fn_In2(this, "loading", (message, arg) => this.create({
      ...arg,
      type: "loading",
      message
    })), fn_In2(this, "promise", (promise, arg) => {
      if (!arg) return;
      let id;
      arg.loading !== void 0 && (id = this.create({
        ...arg,
        promise,
        type: "loading",
        message: arg.loading,
        description: typeof arg.description != "function" ? arg.description : void 0
      }));
      const value = promise instanceof Promise ? promise : promise();
      let value2 = id !== void 0,
        value3;
      const value4 = value.then(async result => {
          if (value3 = ["resolve", result], fn_kq(result) && !result.ok) {
            value2 = !1;
            const message = typeof arg.error == "function" ? await arg.error(`HTTP error! status: ${result.status}`) : arg.error,
              description = typeof arg.description == "function" ? await arg.description(`HTTP error! status: ${result.status}`) : arg.description;
            this.create({
              id,
              type: "error",
              message,
              description
            });
          } else if (arg.success !== void 0) {
            value2 = !1;
            const message = typeof arg.success == "function" ? await arg.success(result) : arg.success,
              description = typeof arg.description == "function" ? await arg.description(result) : arg.description;
            this.create({
              id,
              type: "success",
              message,
              description
            });
          }
        }).catch(async error2 => {
          if (value3 = ["reject", error2], arg.error !== void 0) {
            value2 = !1;
            const message = typeof arg.error == "function" ? await arg.error(error2) : arg.error,
              description = typeof arg.description == "function" ? await arg.description(error2) : arg.description;
            this.create({
              id,
              type: "error",
              message,
              description
            });
          }
        }).finally(() => {
          var value5;
          value2 && (this.dismiss(id), id = void 0), (value5 = arg.finally) == null || value5.call(arg);
        }),
        unwrap = () => new Promise((resolve, reject) => value4.then(() => value3[0] === "reject" ? reject(value3[1]) : resolve(value3[1])).catch(reject));
      return typeof id != "string" && typeof id != "number" ? {
        unwrap
      } : Object.assign(id, {
        unwrap
      });
    }), fn_In2(this, "custom", (component, arg) => {
      const id = arg?.id || const_Bf2++;
      return this.publish({
        component,
        id,
        ...arg
      }), id;
    }), this.subscribers = [], this.toasts = [];
  }
}

export const const_Gn2 = new Class__q();

function fn_wq(message, arg) {
  const id = arg?.id || const_Bf2++;
  return const_Gn2.create({
    message,
    id,
    type: "default",
    ...arg
  }), id;
}

const fn_kq = arg => arg && typeof arg == "object" && "ok" in arg && typeof arg.ok == "boolean" && "status" in arg && typeof arg.status == "number";

const getHistory = () => const_Gn2.toasts;

export const toast2 = Object.assign(fn_wq, {
  success: const_Gn2.success,
  info: const_Gn2.info,
  warning: const_Gn2.warning,
  error: const_Gn2.error,
  custom: const_Gn2.custom,
  message: const_Gn2.message,
  promise: const_Gn2.promise,
  dismiss: const_Gn2.dismiss,
  loading: const_Gn2.loading
}, {
  getHistory
});

function fn_sc(arg) {
  return arg.label !== void 0;
}

function fn_Tq() {
  const isDocumentHidden = ref(!1);
  return watchEffect(() => {
    const fn = () => {
      isDocumentHidden.value = document.hidden;
    };
    return document.addEventListener("visibilitychange", fn), () => window.removeEventListener("visibilitychange", fn);
  }), {
    isDocumentHidden
  };
}

const const_xq = ["aria-live", "data-rich-colors", "data-styled", "data-mounted", "data-promise", "data-removed", "data-visible", "data-y-position", "data-x-position", "data-index", "data-front", "data-swiping", "data-dismissible", "data-type", "data-invert", "data-swipe-out", "data-expanded"];

const const_Eq = ["aria-label", "data-disabled"];

const const_Aq = 4e3;

const const_Iq = 20;

const const_Pq = 200;

export const Toast = defineComponent({
  __name: "Toast",
  props: {
    toast: {},
    toasts: {},
    index: {},
    expanded: {
      type: Boolean
    },
    invert: {
      type: Boolean
    },
    heights: {},
    gap: {},
    position: {},
    visibleToasts: {},
    expandByDefault: {
      type: Boolean
    },
    closeButton: {
      type: Boolean
    },
    interacting: {
      type: Boolean
    },
    style: {},
    cancelButtonStyle: {},
    actionButtonStyle: {},
    duration: {},
    class: {},
    unstyled: {
      type: Boolean
    },
    descriptionClass: {},
    loadingIcon: {},
    classes: {},
    icons: {},
    closeButtonAriaLabel: {},
    pauseWhenPageIsHidden: {
      type: Boolean
    },
    cn: {
      type: Function
    },
    defaultRichColors: {
      type: Boolean
    }
  },
  emits: ["update:heights", "removeToast"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = emit,
      dataMounted = ref(!1),
      dataRemoved = ref(!1),
      dataSwiping = ref(!1),
      dataSwipeOut = ref(!1),
      state4 = ref(!1),
      state5 = ref(0),
      state6 = ref(0),
      state7 = ref(value.toast.duration || value.duration || const_Aq),
      date = ref(null),
      toastRef = ref(null),
      dataFront = computed(() => value.index === 0),
      dataVisible = computed(() => value.index + 1 <= value.visibleToasts),
      dataType = computed(() => value.toast.type),
      dataDismissible = computed(() => value.toast.dismissible !== !1),
      computedValue = computed(() => value.toast.class || ""),
      computedValue2 = computed(() => value.descriptionClass || ""),
      style = value.toast.style || {},
      computedValue3 = computed(() => value.heights.findIndex(height => height.toastId === value.toast.id) || 0),
      computedValue4 = computed(() => value.toast.closeButton ?? value.closeButton),
      time = ref(0),
      time2 = ref(0),
      state8 = ref(null),
      computedValue5 = computed(() => value.position.split("-")),
      dataYPosition = computed(() => computedValue5.value[0]),
      dataXPosition = computed(() => computedValue5.value[1]),
      computedValue6 = computed(() => typeof value.toast.title != "string"),
      computedValue7 = computed(() => typeof value.toast.description != "string"),
      computedValue8 = computed(() => value.heights.reduce((total, item, index) => index >= computedValue3.value ? total : total + item.height, 0)),
      value3 = fn_Tq(),
      dataInvert = computed(() => value.toast.invert || value.invert),
      dataDisabled = computed(() => dataType.value === "loading"),
      value4 = computed(() => computedValue3.value * value.gap + computedValue8.value || 0);
    onMounted(() => {
      if (!dataMounted.value) return;
      const value5 = toastRef.value,
        height = value5?.style.height;
      value5.style.height = "auto";
      const height2 = value5.getBoundingClientRect().height;
      value5.style.height = height, state6.value = height2;
      let value6;
      value.heights.find(height3 => height3.toastId === value.toast.id) ? value6 = value.heights.map(height3 => height3.toastId === value.toast.id ? {
        ...height3,
        height: height2
      } : height3) : value6 = [{
        toastId: value.toast.id,
        height: height2,
        position: value.toast.position
      }, ...value.heights], value2("update:heights", value6);
    });
    function fn() {
      dataRemoved.value = !0, state5.value = value4.value;
      const value5 = value.heights.filter(height => height.toastId !== value.toast.id);
      value2("update:heights", value5), setTimeout(() => {
        value2("removeToast", value.toast);
      }, const_Pq);
    }
    function handleCloseToast() {
      var toast, onDismiss;
      if (dataDisabled.value || !dataDismissible.value) return {};
      fn(), (onDismiss = (toast = value.toast).onDismiss) == null || onDismiss.call(toast, value.toast);
    }
    function handlePointerdown(arg2) {
      dataDisabled.value || !dataDismissible.value || (date.value = new Date(), state5.value = value4.value, arg2.target.setPointerCapture(arg2.pointerId), arg2.target.tagName !== "BUTTON" && (dataSwiping.value = !0, state8.value = {
        x: arg2.clientX,
        y: arg2.clientY
      }));
    }
    function handlePointerup() {
      var value5, value6, toast, onDismiss, value7;
      if (dataSwipeOut.value || !dataDismissible) return;
      state8.value = null;
      const value8 = Number(((value5 = toastRef.value) == null ? void 0 : value5.style.getPropertyValue("--swipe-amount").replace("px", "")) || 0),
        value9 = new Date().getTime() - ((value6 = date.value) == null ? void 0 : value6.getTime()),
        value10 = Math.abs(value8) / value9;
      if (Math.abs(value8) >= const_Iq || value10 > .11) {
        state5.value = value4.value, (onDismiss = (toast = value.toast).onDismiss) == null || onDismiss.call(toast, value.toast), fn(), dataSwipeOut.value = !0, state4.value = !1;
        return;
      }
      (value7 = toastRef.value) == null || value7.style.setProperty("--swipe-amount", "0px"), dataSwiping.value = !1;
    }
    function handlePointermove(arg2) {
      var selection, value5;
      if (!state8.value || !dataDismissible.value) return;
      const value6 = arg2.clientY - state8.value.y,
        value7 = ((selection = window.getSelection()) == null ? void 0 : selection.toString().length) > 0,
        value8 = dataYPosition.value === "top" ? Math.min(0, value6) : Math.max(0, value6);
      Math.abs(value8) > 0 && (state4.value = !0), !value7 && ((value5 = toastRef.value) == null || value5.style.setProperty("--swipe-amount", `${value8}px`));
    }
    return watchEffect(arg2 => {
      if (value.toast.promise && dataType.value === "loading" || value.toast.duration === 1 / 0 || value.toast.type === "loading") return;
      let value5;
      const fn2 = () => {
          if (time2.value < time.value) {
            const value6 = new Date().getTime() - time.value;
            state7.value = state7.value - value6;
          }
          time2.value = new Date().getTime();
        },
        fn3 = () => {
          state7.value !== 1 / 0 && (time.value = new Date().getTime(), value5 = setTimeout(() => {
            var toast, onAutoClose;
            (onAutoClose = (toast = value.toast).onAutoClose) == null || onAutoClose.call(toast, value.toast), fn();
          }, state7.value));
        };
      value.expanded || value.interacting || value.pauseWhenPageIsHidden && value3 ? fn2() : fn3(), arg2(() => {
        clearTimeout(value5);
      });
    }), watch(() => value.toast.delete, () => {
      value.toast.delete && fn();
    }, {
      deep: !0
    }), onMounted(() => {
      if (dataMounted.value = !0, toastRef.value) {
        const height = toastRef.value.getBoundingClientRect().height;
        state6.value = height;
        const list = [{
          toastId: value.toast.id,
          height,
          position: value.toast.position
        }, ...value.heights];
        value2("update:heights", list);
      }
    }), onBeforeUnmount(() => {
      if (toastRef.value) {
        const value5 = value.heights.filter(height => height.toastId !== value.toast.id);
        value2("update:heights", value5);
      }
    }), (arg2, arg3) => {
      var classes, classes2, classes3, toast, value5, toast3, classes4, toast4, value6, icons, icons2, classes5, toast5, value7, classes6, toast6, value8, classes7, classes8, classes9, classes10, classes11, classes12, cancel, classes13, classes14, action;
      return openBlock(), createElementBlock("li", {
        ref_key: "toastRef",
        ref: toastRef,
        "aria-live": arg2.toast.important ? "assertive" : "polite",
        "aria-atomic": "true",
        role: "status",
        tabindex: "0",
        "data-sonner-toast": "true",
        class: normalizeClass(arg2.cn(value.class, computedValue.value, (classes = arg2.classes) == null ? void 0 : classes.toast, (classes2 = arg2.toast.classes) == null ? void 0 : classes2.toast, (classes3 = arg2.classes) == null ? void 0 : classes3[dataType.value], (value5 = (toast = arg2.toast) == null ? void 0 : toast.classes) == null ? void 0 : value5[dataType.value])),
        "data-rich-colors": arg2.toast.richColors ?? arg2.defaultRichColors,
        "data-styled": !(arg2.toast.component || (toast3 = arg2.toast) != null && toast3.unstyled || arg2.unstyled),
        "data-mounted": dataMounted.value,
        "data-promise": !!arg2.toast.promise,
        "data-removed": dataRemoved.value,
        "data-visible": dataVisible.value,
        "data-y-position": dataYPosition.value,
        "data-x-position": dataXPosition.value,
        "data-index": arg2.index,
        "data-front": dataFront.value,
        "data-swiping": dataSwiping.value,
        "data-dismissible": dataDismissible.value,
        "data-type": dataType.value,
        "data-invert": dataInvert.value,
        "data-swipe-out": dataSwipeOut.value,
        "data-expanded": !!(arg2.expanded || arg2.expandByDefault && dataMounted.value),
        style: normalizeStyle({
          "--index": arg2.index,
          "--toasts-before": arg2.index,
          "--z-index": arg2.toasts.length - arg2.index,
          "--offset": `${dataRemoved.value ? state5.value : value4.value}px`,
          "--initial-height": arg2.expandByDefault ? "auto" : `${state6.value}px`,
          ...arg2.style,
          ...unref(style)
        }),
        onPointerdown: handlePointerdown,
        onPointerup: handlePointerup,
        onPointermove: handlePointermove
      }, [computedValue4.value && !arg2.toast.component ? (openBlock(), createElementBlock("button", {
        key: 0,
        "aria-label": arg2.closeButtonAriaLabel || "Close toast",
        "data-disabled": dataDisabled.value,
        "data-close-button": "true",
        class: normalizeClass(arg2.cn((classes4 = arg2.classes) == null ? void 0 : classes4.closeButton, (value6 = (toast4 = arg2.toast) == null ? void 0 : toast4.classes) == null ? void 0 : value6.closeButton)),
        onClick: handleCloseToast
      }, [(icons = arg2.icons) != null && icons.close ? (openBlock(), createBlock(resolveDynamicComponent((icons2 = arg2.icons) == null ? void 0 : icons2.close), {
        key: 0
      })) : renderSlot(arg2.$slots, "close-icon", {
        key: 1
      })], 10, const_Eq)) : createCommentVNode("", !0), arg2.toast.component ? (openBlock(), createBlock(resolveDynamicComponent(arg2.toast.component), mergeProps({
        key: 1
      }, arg2.toast.componentProps, {
        onCloseToast: handleCloseToast
      }), null, 16)) : (openBlock(), createElementBlock(Fragment, {
        key: 2
      }, [dataType.value !== "default" || arg2.toast.icon || arg2.toast.promise ? (openBlock(), createElementBlock("div", {
        key: 0,
        "data-icon": "",
        class: normalizeClass(arg2.cn((classes5 = arg2.classes) == null ? void 0 : classes5.icon, (value7 = (toast5 = arg2.toast) == null ? void 0 : toast5.classes) == null ? void 0 : value7.icon))
      }, [arg2.toast.icon ? (openBlock(), createBlock(resolveDynamicComponent(arg2.toast.icon), {
        key: 0
      })) : (openBlock(), createElementBlock(Fragment, {
        key: 1
      }, [dataType.value === "loading" ? renderSlot(arg2.$slots, "loading-icon", {
        key: 0
      }) : dataType.value === "success" ? renderSlot(arg2.$slots, "success-icon", {
        key: 1
      }) : dataType.value === "error" ? renderSlot(arg2.$slots, "error-icon", {
        key: 2
      }) : dataType.value === "warning" ? renderSlot(arg2.$slots, "warning-icon", {
        key: 3
      }) : dataType.value === "info" ? renderSlot(arg2.$slots, "info-icon", {
        key: 4
      }) : createCommentVNode("", !0)], 64))], 2)) : createCommentVNode("", !0), createElementVNode("div", {
        "data-content": "",
        class: normalizeClass(arg2.cn((classes6 = arg2.classes) == null ? void 0 : classes6.content, (value8 = (toast6 = arg2.toast) == null ? void 0 : toast6.classes) == null ? void 0 : value8.content))
      }, [createElementVNode("div", {
        "data-title": "",
        class: normalizeClass(arg2.cn((classes7 = arg2.classes) == null ? void 0 : classes7.title, (classes8 = arg2.toast.classes) == null ? void 0 : classes8.title))
      }, [computedValue6.value ? (openBlock(), createBlock(resolveDynamicComponent(arg2.toast.title), normalizeProps(mergeProps({
        key: 0
      }, arg2.toast.componentProps)), null, 16)) : (openBlock(), createElementBlock(Fragment, {
        key: 1
      }, [createTextVNode(toDisplayString(arg2.toast.title), 1)], 64))], 2), arg2.toast.description ? (openBlock(), createElementBlock("div", {
        key: 0,
        "data-description": "",
        class: normalizeClass(arg2.cn(arg2.descriptionClass, computedValue2.value, (classes9 = arg2.classes) == null ? void 0 : classes9.description, (classes10 = arg2.toast.classes) == null ? void 0 : classes10.description))
      }, [computedValue7.value ? (openBlock(), createBlock(resolveDynamicComponent(arg2.toast.description), normalizeProps(mergeProps({
        key: 0
      }, arg2.toast.componentProps)), null, 16)) : (openBlock(), createElementBlock(Fragment, {
        key: 1
      }, [createTextVNode(toDisplayString(arg2.toast.description), 1)], 64))], 2)) : createCommentVNode("", !0)], 2), arg2.toast.cancel ? (openBlock(), createElementBlock("button", {
        key: 1,
        style: normalizeStyle(arg2.toast.cancelButtonStyle || arg2.cancelButtonStyle),
        class: normalizeClass(arg2.cn((classes11 = arg2.classes) == null ? void 0 : classes11.cancelButton, (classes12 = arg2.toast.classes) == null ? void 0 : classes12.cancelButton)),
        "data-button": "",
        "data-cancel": "",
        onClick: arg3[0] || (arg3[0] = arg4 => {
          var cancel2, onClick;
          unref(fn_sc)(arg2.toast.cancel) && dataDismissible.value && ((onClick = (cancel2 = arg2.toast.cancel).onClick) == null || onClick.call(cancel2, arg4), fn());
        })
      }, toDisplayString(unref(fn_sc)(arg2.toast.cancel) ? (cancel = arg2.toast.cancel) == null ? void 0 : cancel.label : arg2.toast.cancel), 7)) : createCommentVNode("", !0), arg2.toast.action ? (openBlock(), createElementBlock("button", {
        key: 2,
        style: normalizeStyle(arg2.toast.actionButtonStyle || arg2.actionButtonStyle),
        class: normalizeClass(arg2.cn((classes13 = arg2.classes) == null ? void 0 : classes13.actionButton, (classes14 = arg2.toast.classes) == null ? void 0 : classes14.actionButton)),
        "data-button": "",
        "data-action": "",
        onClick: arg3[1] || (arg3[1] = arg4 => {
          var action2, onClick;
          unref(fn_sc)(arg2.toast.action) && (arg4.defaultPrevented || ((onClick = (action2 = arg2.toast.action).onClick) == null || onClick.call(action2, arg4), !arg4.defaultPrevented && fn()));
        })
      }, toDisplayString(unref(fn_sc)(arg2.toast.action) ? (action = arg2.toast.action) == null ? void 0 : action.label : arg2.toast.action), 7)) : createCommentVNode("", !0)], 64))], 46, const_xq);
    };
  }
});
