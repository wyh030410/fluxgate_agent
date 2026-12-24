import "./vue-flow.css";
import { Fragment, Teleport, computed, createBlock, createCommentVNode, createElementBlock, createElementVNode, createPropsRestProxy, createTextVNode, createVNode, customRef, defineComponent, effectScope, getCurrentInstance, getCurrentScope, h, inject, isMemoSame, isRef, markRaw, mergeProps, nextTick, normalizeClass, normalizeProps, normalizeStyle, onBeforeMount, onBeforeUnmount, onMounted, onScopeDispose, onUnmounted, openBlock, provide, reactive, readonly, ref, renderList, renderSlot, resolveComponent, resolveDynamicComponent, shallowRef, toDisplayString, toRef, toRefs, toValue, unref, useAttrs, useSlots, watch, watchEffect, withCtx } from "vue";

function fn_Wn(arg) {
  return getCurrentScope() ? (onScopeDispose(arg), !0) : !1;
}

function fn_Ct(arg) {
  return typeof arg == "function" ? arg() : unref(arg);
}

const const_Cf2 = typeof window < "u" && typeof document < "u";

const fn_Ef = arg => typeof arg < "u";

const toString = Object.prototype.toString;

const fn_If = arg => toString.call(arg) === "[object Object]";

const fn_Mf = () => {};

function fn_Tf(arg, fn) {
  function fn2(...args) {
    return new Promise((resolve, reject) => {
      Promise.resolve(arg(() => fn.apply(this, args), {
        fn,
        thisArg: this,
        args
      })).then(resolve).catch(reject);
    });
  }
  return fn2;
}

const fn_dl = arg => arg();

function fn_Pf(arg = fn_dl) {
  const state5 = ref(!0);
  function pause() {
    state5.value = !1;
  }
  function resume() {
    state5.value = !0;
  }
  const eventFilter = (...arg2) => {
    state5.value && arg(...arg2);
  };
  return {
    isActive: readonly(state5),
    pause,
    resume,
    eventFilter
  };
}

function fn_Ms(arg, arg2 = !1, arg3 = "Timeout") {
  return new Promise((resolve, reject) => {
    setTimeout(arg2 ? () => reject(arg3) : resolve, arg);
  });
}

function fn_Df(arg, arg2, arg3 = {}) {
  const {
    eventFilter = fn_dl,
    ...value
  } = arg3;
  return watch(arg, fn_Tf(eventFilter, arg2), value);
}

function fn_hn(arg, arg2, arg3 = {}) {
  const {
      eventFilter,
      ...value
    } = arg3,
    {
      eventFilter: eventFilter2,
      pause,
      resume,
      isActive
    } = fn_Pf(eventFilter);
  return {
    stop: fn_Df(arg, arg2, {
      ...value,
      eventFilter: eventFilter2
    }),
    pause,
    resume,
    isActive
  };
}

function fn_Af(arg, arg2 = {}) {
  if (!isRef(arg)) return toRefs(arg);
  const value = Array.isArray(arg.value) ? Array.from({
    length: arg.value.length
  }) : {};
  for (const value2 in arg.value) value[value2] = customRef(() => ({
    get() {
      return arg.value[value2];
    },
    set(arg3) {
      var value3;
      if ((value3 = fn_Ct(arg2.replaceRef)) == null || value3) {
        if (Array.isArray(arg.value)) {
          const value4 = [...arg.value];
          value4[value2] = arg3, arg.value = value4;
        } else {
          const value4 = {
            ...arg.value,
            [value2]: arg3
          };
          Object.setPrototypeOf(value4, Object.getPrototypeOf(arg.value)), arg.value = value4;
        }
      } else arg.value[value2] = arg3;
    }
  }));
  return value;
}

function fn_er(arg, arg2 = !1) {
  function toMatch(arg3, {
    flush = "sync",
    deep = !1,
    timeout,
    throwOnTimeout
  } = {}) {
    let value = null;
    const list = [new Promise(resolve => {
      value = watch(arg, arg4 => {
        arg3(arg4) !== arg2 && (value?.(), resolve(arg4));
      }, {
        flush,
        deep,
        immediate: !0
      });
    })];
    return timeout != null && list.push(fn_Ms(timeout, throwOnTimeout).then(() => fn_Ct(arg)).finally(() => value?.())), Promise.race(list);
  }
  function toBe(arg3, arg4) {
    if (!isRef(arg3)) return toMatch(arg5 => arg5 === arg3, arg4);
    const {
      flush = "sync",
      deep = !1,
      timeout,
      throwOnTimeout
    } = arg4 ?? {};
    let value = null;
    const list = [new Promise(resolve => {
      value = watch([arg, arg3], ([arg5, arg6]) => {
        arg2 !== (arg5 === arg6) && (value?.(), resolve(arg5));
      }, {
        flush,
        deep,
        immediate: !0
      });
    })];
    return timeout != null && list.push(fn_Ms(timeout, throwOnTimeout).then(() => fn_Ct(arg)).finally(() => (value?.(), fn_Ct(arg)))), Promise.race(list);
  }
  function toBeTruthy(arg3) {
    return toMatch(arg4 => !!arg4, arg3);
  }
  function toBeNull(arg3) {
    return toBe(null, arg3);
  }
  function toBeUndefined(arg3) {
    return toBe(void 0, arg3);
  }
  function toBeNaN(arg3) {
    return toMatch(Number.isNaN, arg3);
  }
  function toContains(arg3, arg4) {
    return toMatch(arg5 => {
      const value = Array.from(arg5);
      return value.includes(arg3) || value.includes(fn_Ct(arg3));
    }, arg4);
  }
  function changed(arg3) {
    return changedTimes(1, arg3);
  }
  function changedTimes(arg3 = 1, arg4) {
    let value = -1;
    return toMatch(() => (value += 1, value >= arg3), arg4);
  }
  return Array.isArray(fn_Ct(arg)) ? {
    toMatch,
    toContains,
    changed,
    changedTimes,
    get not() {
      return fn_er(arg, !arg2);
    }
  } : {
    toMatch,
    toBe,
    toBeTruthy,
    toBeNull,
    toBeNaN,
    toBeUndefined,
    changed,
    changedTimes,
    get not() {
      return fn_er(arg, !arg2);
    }
  };
}

function fn_tr(arg) {
  return fn_er(arg);
}

function fn_zf(arg) {
  var $el;
  const value = fn_Ct(arg);
  return ($el = value?.$el) != null ? $el : value;
}

const const_fl = const_Cf2 ? window : void 0;

function fn_hl(...arg) {
  let value, value2, value3, value4;
  if (typeof arg[0] == "string" || Array.isArray(arg[0]) ? ([value2, value3, value4] = arg, value = const_fl) : [value, value2, value3, value4] = arg, !value) return fn_Mf;
  Array.isArray(value2) || (value2 = [value2]), Array.isArray(value3) || (value3 = [value3]);
  const list = [],
    fn = () => {
      list.forEach(item => item()), list.length = 0;
    },
    fn2 = (arg2, arg3, arg4, arg5) => (arg2.addEventListener(arg3, arg4, arg5), () => arg2.removeEventListener(arg3, arg4, arg5)),
    value5 = watch(() => [fn_zf(value), fn_Ct(value4)], ([arg2, arg3]) => {
      if (fn(), !arg2) return;
      const value6 = fn_If(arg3) ? {
        ...arg3
      } : arg3;
      list.push(...value2.flatMap(item => value3.map(item2 => fn2(arg2, item, item2, value6))));
    }, {
      immediate: !0,
      flush: "post"
    }),
    fn3 = () => {
      value5(), fn();
    };
  return fn_Wn(fn3), fn3;
}

function fn_Of(arg) {
  return typeof arg == "function" ? arg : typeof arg == "string" ? arg2 => arg2.key === arg : Array.isArray(arg) ? arg2 => arg.includes(arg2.key) : () => !0;
}

function fn_Ts(...arg) {
  let value,
    value2,
    value3 = {};
  arg.length === 3 ? (value = arg[0], value2 = arg[1], value3 = arg[2]) : arg.length === 2 ? typeof arg[1] == "object" ? (value = !0, value2 = arg[0], value3 = arg[1]) : (value = arg[0], value2 = arg[1]) : (value = !0, value2 = arg[0]);
  const {
      target = const_fl,
      eventName = "keydown",
      passive = !1,
      dedupe = !1
    } = value3,
    value4 = fn_Of(value);
  return fn_hl(target, eventName, arg2 => {
    arg2.repeat && fn_Ct(dedupe) || value4(arg2) && value2(arg2);
  }, passive);
}

function fn_Rf(arg) {
  return JSON.parse(JSON.stringify(arg));
}

function fn_zi(arg, arg2, arg3, arg4 = {}) {
  var $emit, proxy, value;
  const {
      clone: clone3 = !1,
      passive = !1,
      eventName,
      deep = !1,
      defaultValue,
      shouldEmit
    } = arg4,
    currentInstance = getCurrentInstance(),
    value2 = arg3 || currentInstance?.emit || (($emit = currentInstance?.$emit) == null ? void 0 : $emit.bind(currentInstance)) || ((value = (proxy = currentInstance?.proxy) == null ? void 0 : proxy.$emit) == null ? void 0 : value.bind(currentInstance?.proxy));
  let value3 = eventName;
  arg2 || (arg2 = "modelValue"), value3 = value3 || `update:${arg2.toString()}`;
  const fn = arg5 => clone3 ? typeof clone3 == "function" ? clone3(arg5) : fn_Rf(arg5) : arg5,
    fn2 = () => fn_Ef(arg[arg2]) ? fn(arg[arg2]) : defaultValue,
    fn3 = arg5 => {
      shouldEmit ? shouldEmit(arg5) && value2(value3, arg5) : value2(value3, arg5);
    };
  if (passive) {
    const value4 = fn2(),
      state5 = ref(value4);
    let value5 = !1;
    return watch(() => arg[arg2], arg5 => {
      value5 || (value5 = !0, state5.value = fn(arg5), nextTick(() => value5 = !1));
    }), watch(state5, arg5 => {
      !value5 && (arg5 !== arg[arg2] || deep) && fn3(arg5);
    }, {
      deep
    }), state5;
  } else return computed({
    get() {
      return fn2();
    },
    set(arg5) {
      fn3(arg5);
    }
  });
}

var const_Bf2 = {
  value: () => {}
};

function fn_vi() {
  for (var count = 0, length = arguments.length, value = {}, value2; count < length; ++count) {
    if (!(value2 = arguments[count] + "") || value2 in value || /[\s.]/.test(value2)) throw new Error("illegal type: " + value2);
    value[value2] = [];
  }
  return new constructor(value);
}

function constructor(arg) {
  this._ = arg;
}

function fn_Ff(arg, arg2) {
  return arg.trim().split(/^|\s+/).map(function (type) {
    var name = "",
      value = type.indexOf(".");
    if (value >= 0 && (name = type.slice(value + 1), type = type.slice(0, value)), type && !arg2.hasOwnProperty(type)) throw new Error("unknown type: " + type);
    return {
      type,
      name
    };
  });
}

constructor.prototype = fn_vi.prototype = {
  constructor,
  on: function (arg, arg2) {
    var value = this._,
      value2 = fn_Ff(arg + "", value),
      type,
      value3 = -1,
      length = value2.length;
    if (arguments.length < 2) {
      for (; ++value3 < length;) if ((type = (arg = value2[value3]).type) && (type = fn_Vf(value[type], arg.name))) return type;
      return;
    }
    if (arg2 != null && typeof arg2 != "function") throw new Error("invalid callback: " + arg2);
    for (; ++value3 < length;) if (type = (arg = value2[value3]).type) value[type] = fn_Ps(value[type], arg.name, arg2);else if (arg2 == null) for (type in value) value[type] = fn_Ps(value[type], arg.name, null);
    return this;
  },
  copy: function () {
    var value = {},
      value2 = this._;
    for (var value3 in value2) value[value3] = value2[value3].slice();
    return new constructor(value);
  },
  call: function (arg, arg2) {
    if ((length = arguments.length - 2) > 0) for (var array = new Array(length), count = 0, length, value; count < length; ++count) array[count] = arguments[count + 2];
    if (!this._.hasOwnProperty(arg)) throw new Error("unknown type: " + arg);
    for (value = this._[arg], count = 0, length = value.length; count < length; ++count) value[count].value.apply(arg2, array);
  },
  apply: function (arg, arg2, arg3) {
    if (!this._.hasOwnProperty(arg)) throw new Error("unknown type: " + arg);
    for (var value = this._[arg], count = 0, length = value.length; count < length; ++count) value[count].value.apply(arg2, arg3);
  }
};

function fn_Vf(arg, arg2) {
  for (var count = 0, length = arg.length, value; count < length; ++count) if ((value = arg[count]).name === arg2) return value.value;
}

function fn_Ps(arg, name, value) {
  for (var count = 0, length = arg.length; count < length; ++count) if (arg[count].name === name) {
    arg[count] = const_Bf2, arg = arg.slice(0, count).concat(arg.slice(count + 1));
    break;
  }
  return value != null && arg.push({
    name,
    value
  }), arg;
}

var xhtml = "http://www.w3.org/1999/xhtml";

const const_Ds = {
  svg: "http://www.w3.org/2000/svg",
  xhtml,
  xlink: "http://www.w3.org/1999/xlink",
  xml: "http://www.w3.org/XML/1998/namespace",
  xmlns: "http://www.w3.org/2000/xmlns/"
};

function fn_mi(local) {
  var value = local += "",
    value2 = value.indexOf(":");
  return value2 >= 0 && (value = local.slice(0, value2)) !== "xmlns" && (local = local.slice(value2 + 1)), const_Ds.hasOwnProperty(value) ? {
    space: const_Ds[value],
    local
  } : local;
}

function fn_Lf(arg) {
  return function () {
    var ownerDocument = this.ownerDocument,
      namespaceURI = this.namespaceURI;
    return namespaceURI === xhtml && ownerDocument.documentElement.namespaceURI === xhtml ? ownerDocument.createElement(arg) : ownerDocument.createElementNS(namespaceURI, arg);
  };
}

function fn_Hf(arg) {
  return function () {
    return this.ownerDocument.createElementNS(arg.space, arg.local);
  };
}

function fn_pl(arg) {
  var value = fn_mi(arg);
  return (value.local ? fn_Hf : fn_Lf)(value);
}

function fn_Gf() {}

function fn_Dr(arg) {
  return arg == null ? fn_Gf : function () {
    return this.querySelector(arg);
  };
}

function select(arg) {
  typeof arg != "function" && (arg = fn_Dr(arg));
  for (var _groups = this._groups, length = _groups.length, array = new Array(length), count = 0; count < length; ++count) for (var value = _groups[count], length2 = value.length, value2 = array[count] = new Array(length2), value3, value4, count2 = 0; count2 < length2; ++count2) (value3 = value[count2]) && (value4 = arg.call(value3, value3.__data__, count2, value)) && ("__data__" in value3 && (value4.__data__ = value3.__data__), value2[count2] = value4);
  return new constructor3(array, this._parents);
}

function fn_Uf(arg) {
  return arg == null ? [] : Array.isArray(arg) ? arg : Array.from(arg);
}

function fn_Xf() {
  return [];
}

function fn_vl(arg) {
  return arg == null ? fn_Xf : function () {
    return this.querySelectorAll(arg);
  };
}

function fn_Wf(arg) {
  return function () {
    return fn_Uf(arg.apply(this, arguments));
  };
}

function selectAll(arg) {
  typeof arg == "function" ? arg = fn_Wf(arg) : arg = fn_vl(arg);
  for (var _groups = this._groups, length = _groups.length, list = [], list2 = [], count = 0; count < length; ++count) for (var value = _groups[count], length2 = value.length, value2, count2 = 0; count2 < length2; ++count2) (value2 = value[count2]) && (list.push(arg.call(value2, value2.__data__, count2, value)), list2.push(value2));
  return new constructor3(list, list2);
}

function fn_ml(arg) {
  return function () {
    return this.matches(arg);
  };
}

function fn_gl(arg) {
  return function (arg2) {
    return arg2.matches(arg);
  };
}

var find = Array.prototype.find;

function fn_Zf2(arg) {
  return function () {
    return find.call(this.children, arg);
  };
}

function fn_jf() {
  return this.firstElementChild;
}

function selectChild(arg) {
  return this.select(arg == null ? fn_jf : fn_Zf2(typeof arg == "function" ? arg : fn_gl(arg)));
}

var filter = Array.prototype.filter;

function fn_eh() {
  return Array.from(this.children);
}

function fn_th(arg) {
  return function () {
    return filter.call(this.children, arg);
  };
}

function selectChildren(arg) {
  return this.selectAll(arg == null ? fn_eh : fn_th(typeof arg == "function" ? arg : fn_gl(arg)));
}

function filter2(arg) {
  typeof arg != "function" && (arg = fn_ml(arg));
  for (var _groups = this._groups, length = _groups.length, array = new Array(length), count = 0; count < length; ++count) for (var value = _groups[count], length2 = value.length, value2 = array[count] = [], value3, count2 = 0; count2 < length2; ++count2) (value3 = value[count2]) && arg.call(value3, value3.__data__, count2, value) && value2.push(value3);
  return new constructor3(array, this._parents);
}

function fn_yl(arg) {
  return new Array(arg.length);
}

function enter() {
  return new constructor3(this._enter || this._groups.map(fn_yl), this._parents);
}

function constructor2(_parent, __data__) {
  this.ownerDocument = _parent.ownerDocument, this.namespaceURI = _parent.namespaceURI, this._next = null, this._parent = _parent, this.__data__ = __data__;
}

constructor2.prototype = {
  constructor: constructor2,
  appendChild: function (arg) {
    return this._parent.insertBefore(arg, this._next);
  },
  insertBefore: function (arg, arg2) {
    return this._parent.insertBefore(arg, arg2);
  },
  querySelector: function (arg) {
    return this._parent.querySelector(arg);
  },
  querySelectorAll: function (arg) {
    return this._parent.querySelectorAll(arg);
  }
};

function fn_rh(arg) {
  return function () {
    return arg;
  };
}

function fn_sh(arg, arg2, arg3, arg4, arg5, arg6) {
  for (var count = 0, value, length = arg2.length, length2 = arg6.length; count < length2; ++count) (value = arg2[count]) ? (value.__data__ = arg6[count], arg4[count] = value) : arg3[count] = new constructor2(arg, arg6[count]);
  for (; count < length; ++count) (value = arg2[count]) && (arg5[count] = value);
}

function fn_ah(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
  var value,
    value2,
    map = new Map(),
    length = arg2.length,
    length2 = arg6.length,
    array = new Array(length),
    value3;
  for (value = 0; value < length; ++value) (value2 = arg2[value]) && (array[value] = value3 = arg7.call(value2, value2.__data__, value, arg2) + "", map.has(value3) ? arg5[value] = value2 : map.set(value3, value2));
  for (value = 0; value < length2; ++value) value3 = arg7.call(arg, arg6[value], value, arg6) + "", (value2 = map.get(value3)) ? (arg4[value] = value2, value2.__data__ = arg6[value], map.delete(value3)) : arg3[value] = new constructor2(arg, arg6[value]);
  for (value = 0; value < length; ++value) (value2 = arg2[value]) && map.get(array[value]) === value2 && (arg5[value] = value2);
}

function fn_lh(arg) {
  return arg.__data__;
}

function fn_uh(arg, arg2) {
  if (!arguments.length) return Array.from(this, fn_lh);
  var value = arg2 ? fn_ah : fn_sh,
    _parents = this._parents,
    _groups = this._groups;
  typeof arg != "function" && (arg = fn_rh(arg));
  for (var length = _groups.length, array = new Array(length), array2 = new Array(length), array3 = new Array(length), count = 0; count < length; ++count) {
    var value2 = _parents[count],
      value3 = _groups[count],
      length2 = value3.length,
      value4 = fn_ch(arg.call(value2, value2 && value2.__data__, count, _parents)),
      length3 = value4.length,
      value5 = array2[count] = new Array(length3),
      value6 = array[count] = new Array(length3),
      value7 = array3[count] = new Array(length2);
    value(value2, value3, value5, value6, value7, value4, arg2);
    for (var count2 = 0, count3 = 0, value8, value9; count2 < length3; ++count2) if (value8 = value5[count2]) {
      for (count2 >= count3 && (count3 = count2 + 1); !(value9 = value6[count3]) && ++count3 < length3;);
      value8._next = value9 || null;
    }
  }
  return array = new constructor3(array, _parents), array._enter = array2, array._exit = array3, array;
}

function fn_ch(arg) {
  return typeof arg == "object" && "length" in arg ? arg : Array.from(arg);
}

function exit() {
  return new constructor3(this._exit || this._groups.map(fn_yl), this._parents);
}

function join(arg, arg2, arg3) {
  var value = this.enter(),
    value2 = this,
    value3 = this.exit();
  return typeof arg == "function" ? (value = arg(value), value && (value = value.selection())) : value = value.append(arg + ""), arg2 != null && (value2 = arg2(value2), value2 && (value2 = value2.selection())), arg3 == null ? value3.remove() : arg3(value3), value && value2 ? value.merge(value2).order() : value2;
}

function merge(arg) {
  for (var value = arg.selection ? arg.selection() : arg, _groups = this._groups, _groups2 = value._groups, length = _groups.length, length2 = _groups2.length, value2 = Math.min(length, length2), array = new Array(length), count = 0; count < value2; ++count) for (var value3 = _groups[count], value4 = _groups2[count], length3 = value3.length, value5 = array[count] = new Array(length3), value6, count2 = 0; count2 < length3; ++count2) (value6 = value3[count2] || value4[count2]) && (value5[count2] = value6);
  for (; count < length; ++count) array[count] = _groups[count];
  return new constructor3(array, this._parents);
}

function order() {
  for (var _groups = this._groups, value = -1, length = _groups.length; ++value < length;) for (var value2 = _groups[value], value3 = value2.length - 1, value4 = value2[value3], value5; --value3 >= 0;) (value5 = value2[value3]) && (value4 && value5.compareDocumentPosition(value4) ^ 4 && value4.parentNode.insertBefore(value5, value4), value4 = value5);
  return this;
}

function sort(arg) {
  arg || (arg = fn_mh);
  function fn(arg2, arg3) {
    return arg2 && arg3 ? arg(arg2.__data__, arg3.__data__) : !arg2 - !arg3;
  }
  for (var _groups = this._groups, length = _groups.length, array = new Array(length), count = 0; count < length; ++count) {
    for (var value = _groups[count], length2 = value.length, value2 = array[count] = new Array(length2), value3, count2 = 0; count2 < length2; ++count2) (value3 = value[count2]) && (value2[count2] = value3);
    value2.sort(fn);
  }
  return new constructor3(array, this._parents).order();
}

function fn_mh(arg, arg2) {
  return arg < arg2 ? -1 : arg > arg2 ? 1 : arg >= arg2 ? 0 : NaN;
}

function call() {
  var value = arguments[0];
  return arguments[0] = this, value.apply(null, arguments), this;
}

function nodes() {
  return Array.from(this);
}

function node() {
  for (var _groups = this._groups, count = 0, length = _groups.length; count < length; ++count) for (var value = _groups[count], count2 = 0, length2 = value.length; count2 < length2; ++count2) {
    var value2 = value[count2];
    if (value2) return value2;
  }
  return null;
}

function size() {
  let count = 0;
  for (const item of this) ++count;
  return count;
}

function empty() {
  return !this.node();
}

function each(arg) {
  for (var _groups = this._groups, count = 0, length = _groups.length; count < length; ++count) for (var value = _groups[count], count2 = 0, length2 = value.length, value2; count2 < length2; ++count2) (value2 = value[count2]) && arg.call(value2, value2.__data__, count2, value);
  return this;
}

function fn_xh(arg) {
  return function () {
    this.removeAttribute(arg);
  };
}

function fn_Sh2(arg) {
  return function () {
    this.removeAttributeNS(arg.space, arg.local);
  };
}

function fn_kh(arg, arg2) {
  return function () {
    this.setAttribute(arg, arg2);
  };
}

function fn_Ch2(arg, arg2) {
  return function () {
    this.setAttributeNS(arg.space, arg.local, arg2);
  };
}

function fn_Eh2(arg, arg2) {
  return function () {
    var value = arg2.apply(this, arguments);
    value == null ? this.removeAttribute(arg) : this.setAttribute(arg, value);
  };
}

function fn_Nh(arg, arg2) {
  return function () {
    var value = arg2.apply(this, arguments);
    value == null ? this.removeAttributeNS(arg.space, arg.local) : this.setAttributeNS(arg.space, arg.local, value);
  };
}

function attr(arg, arg2) {
  var value = fn_mi(arg);
  if (arguments.length < 2) {
    var value2 = this.node();
    return value.local ? value2.getAttributeNS(value.space, value.local) : value2.getAttribute(value);
  }
  return this.each((arg2 == null ? value.local ? fn_Sh2 : fn_xh : typeof arg2 == "function" ? value.local ? fn_Nh : fn_Eh2 : value.local ? fn_Ch2 : fn_kh)(value, arg2));
}

function fn__l(arg) {
  return arg.ownerDocument && arg.ownerDocument.defaultView || arg.document && arg || arg.defaultView;
}

function fn_Mh2(arg) {
  return function () {
    this.style.removeProperty(arg);
  };
}

function fn_Th2(arg, arg2, arg3) {
  return function () {
    this.style.setProperty(arg, arg2, arg3);
  };
}

function fn_Ph(arg, arg2, arg3) {
  return function () {
    var value = arg2.apply(this, arguments);
    value == null ? this.style.removeProperty(arg) : this.style.setProperty(arg, value, arg3);
  };
}

function fn_Dh(arg, arg2, arg3) {
  return arguments.length > 1 ? this.each((arg2 == null ? fn_Mh2 : typeof arg2 == "function" ? fn_Ph : fn_Th2)(arg, arg2, arg3 ?? "")) : fn_bn(this.node(), arg);
}

function fn_bn(arg, arg2) {
  return arg.style.getPropertyValue(arg2) || fn__l(arg).getComputedStyle(arg, null).getPropertyValue(arg2);
}

function fn_Ah2(arg) {
  return function () {
    delete this[arg];
  };
}

function fn_zh(arg, arg2) {
  return function () {
    this[arg] = arg2;
  };
}

function fn_Oh(arg, arg2) {
  return function () {
    var value = arg2.apply(this, arguments);
    value == null ? delete this[arg] : this[arg] = value;
  };
}

function property(arg, arg2) {
  return arguments.length > 1 ? this.each((arg2 == null ? fn_Ah2 : typeof arg2 == "function" ? fn_Oh : fn_zh)(arg, arg2)) : this.node()[arg];
}

function fn_wl(arg) {
  return arg.trim().split(/^|\s+/);
}

function fn_Ar(arg) {
  return arg.classList || new fn_bl(arg);
}

function fn_bl(_node) {
  this._node = _node, this._names = fn_wl(_node.getAttribute("class") || "");
}

fn_bl.prototype = {
  add: function (arg) {
    var value = this._names.indexOf(arg);
    value < 0 && (this._names.push(arg), this._node.setAttribute("class", this._names.join(" ")));
  },
  remove: function (arg) {
    var value = this._names.indexOf(arg);
    value >= 0 && (this._names.splice(value, 1), this._node.setAttribute("class", this._names.join(" ")));
  },
  contains: function (arg) {
    return this._names.indexOf(arg) >= 0;
  }
};

function fn_Sl(arg, arg2) {
  for (var value = fn_Ar(arg), value2 = -1, length = arg2.length; ++value2 < length;) value.add(arg2[value2]);
}

function fn_xl(arg, arg2) {
  for (var value = fn_Ar(arg), value2 = -1, length = arg2.length; ++value2 < length;) value.remove(arg2[value2]);
}

function fn_Bh(arg) {
  return function () {
    fn_Sl(this, arg);
  };
}

function fn_Fh(arg) {
  return function () {
    fn_xl(this, arg);
  };
}

function fn_Vh(arg, arg2) {
  return function () {
    (arg2.apply(this, arguments) ? fn_Sl : fn_xl)(this, arg);
  };
}

function classed(arg, arg2) {
  var value = fn_wl(arg + "");
  if (arguments.length < 2) {
    for (var value2 = fn_Ar(this.node()), value3 = -1, length = value.length; ++value3 < length;) if (!value2.contains(value[value3])) return !1;
    return !0;
  }
  return this.each((typeof arg2 == "function" ? fn_Vh : arg2 ? fn_Bh : fn_Fh)(value, arg2));
}

function fn_Hh() {
  this.textContent = "";
}

function fn_Gh(textContent) {
  return function () {
    this.textContent = textContent;
  };
}

function fn_Yh(arg) {
  return function () {
    var value = arg.apply(this, arguments);
    this.textContent = value ?? "";
  };
}

function fn_Uh2(arg) {
  return arguments.length ? this.each(arg == null ? fn_Hh : (typeof arg == "function" ? fn_Yh : fn_Gh)(arg)) : this.node().textContent;
}

function fn_Xh2() {
  this.innerHTML = "";
}

function fn_Wh(innerHTML) {
  return function () {
    this.innerHTML = innerHTML;
  };
}

function fn_qh(arg) {
  return function () {
    var value = arg.apply(this, arguments);
    this.innerHTML = value ?? "";
  };
}

function html(arg) {
  return arguments.length ? this.each(arg == null ? fn_Xh2 : (typeof arg == "function" ? fn_qh : fn_Wh)(arg)) : this.node().innerHTML;
}

function fn_Zh2() {
  this.nextSibling && this.parentNode.appendChild(this);
}

function raise() {
  return this.each(fn_Zh2);
}

function fn_Jh() {
  this.previousSibling && this.parentNode.insertBefore(this, this.parentNode.firstChild);
}

function lower() {
  return this.each(fn_Jh);
}

function append(arg) {
  var value = typeof arg == "function" ? arg : fn_pl(arg);
  return this.select(function () {
    return this.appendChild(value.apply(this, arguments));
  });
}

function fn_tp() {
  return null;
}

function insert(arg, arg2) {
  var value = typeof arg == "function" ? arg : fn_pl(arg),
    value2 = arg2 == null ? fn_tp : typeof arg2 == "function" ? arg2 : fn_Dr(arg2);
  return this.select(function () {
    return this.insertBefore(value.apply(this, arguments), value2.apply(this, arguments) || null);
  });
}

function fn_op() {
  var parentNode = this.parentNode;
  parentNode && parentNode.removeChild(this);
}

function remove() {
  return this.each(fn_op);
}

function fn_rp() {
  var value = this.cloneNode(!1),
    parentNode = this.parentNode;
  return parentNode ? parentNode.insertBefore(value, this.nextSibling) : value;
}

function fn_sp() {
  var value = this.cloneNode(!0),
    parentNode = this.parentNode;
  return parentNode ? parentNode.insertBefore(value, this.nextSibling) : value;
}

function clone(arg) {
  return this.select(arg ? fn_sp : fn_rp);
}

function datum(arg) {
  return arguments.length ? this.property("__data__", arg) : this.node().__data__;
}

function fn_up(arg) {
  return function (arg2) {
    arg.call(this, arg2, this.__data__);
  };
}

function fn_cp(arg) {
  return arg.trim().split(/^|\s+/).map(function (type) {
    var name = "",
      value = type.indexOf(".");
    return value >= 0 && (name = type.slice(value + 1), type = type.slice(0, value)), {
      type,
      name
    };
  });
}

function fn_dp(arg) {
  return function () {
    var __on = this.__on;
    if (__on) {
      for (var count = 0, length = -1, length2 = __on.length, value; count < length2; ++count) value = __on[count], (!arg.type || value.type === arg.type) && value.name === arg.name ? this.removeEventListener(value.type, value.listener, value.options) : __on[++length] = value;
      ++length ? __on.length = length : delete this.__on;
    }
  };
}

function fn_fp(arg, value, options) {
  return function () {
    var __on = this.__on,
      value2,
      listener = fn_up(value);
    if (__on) {
      for (var count = 0, length = __on.length; count < length; ++count) if ((value2 = __on[count]).type === arg.type && value2.name === arg.name) {
        this.removeEventListener(value2.type, value2.listener, value2.options), this.addEventListener(value2.type, value2.listener = listener, value2.options = options), value2.value = value;
        return;
      }
    }
    this.addEventListener(arg.type, listener, options), value2 = {
      type: arg.type,
      name: arg.name,
      value,
      listener,
      options
    }, __on ? __on.push(value2) : this.__on = [value2];
  };
}

function on(arg, arg2, arg3) {
  var value = fn_cp(arg + ""),
    value2,
    length = value.length,
    value3;
  if (arguments.length < 2) {
    var __on = this.node().__on;
    if (__on) {
      for (var count = 0, length2 = __on.length, value4; count < length2; ++count) for (value2 = 0, value4 = __on[count]; value2 < length; ++value2) if ((value3 = value[value2]).type === value4.type && value3.name === value4.name) return value4.value;
    }
    return;
  }
  for (__on = arg2 ? fn_fp : fn_dp, value2 = 0; value2 < length; ++value2) this.each(__on(value[value2], arg2, arg3));
  return this;
}

function fn_Sl2(arg, arg2, arg3) {
  var value = fn__l(arg),
    CustomEvent = value.CustomEvent;
  typeof CustomEvent == "function" ? CustomEvent = new CustomEvent(arg2, arg3) : (CustomEvent = value.document.createEvent("Event"), arg3 ? (CustomEvent.initEvent(arg2, arg3.bubbles, arg3.cancelable), CustomEvent.detail = arg3.detail) : CustomEvent.initEvent(arg2, !1, !1)), arg.dispatchEvent(CustomEvent);
}

function fn_pp(arg, arg2) {
  return function () {
    return fn_Sl2(this, arg, arg2);
  };
}

function fn_vp(arg, arg2) {
  return function () {
    return fn_Sl2(this, arg, arg2.apply(this, arguments));
  };
}

function dispatch(arg, arg2) {
  return this.each((typeof arg2 == "function" ? fn_vp : fn_pp)(arg, arg2));
}

function* fn_gp() {
  for (var _groups = this._groups, count = 0, length = _groups.length; count < length; ++count) for (var value = _groups[count], count2 = 0, length2 = value.length, value2; count2 < length2; ++count2) (value2 = value[count2]) && (yield value2);
}

var const_kl = [null];

function constructor3(_groups, _parents) {
  this._groups = _groups, this._parents = _parents;
}

function fn_co() {
  return new constructor3([[document.documentElement]], const_kl);
}

function selection() {
  return this;
}

constructor3.prototype = fn_co.prototype = {
  constructor: constructor3,
  select,
  selectAll,
  selectChild,
  selectChildren,
  filter: filter2,
  data: fn_uh,
  enter,
  exit,
  join,
  merge,
  selection,
  order,
  sort,
  call,
  nodes,
  node,
  size,
  empty,
  each,
  attr,
  style: fn_Dh,
  property,
  classed,
  text: fn_Uh2,
  html,
  raise,
  lower,
  append,
  insert,
  remove,
  clone,
  datum,
  on,
  dispatch,
  [Symbol.iterator]: fn_gp
};

function fn_at(arg) {
  return typeof arg == "string" ? new constructor3([[document.querySelector(arg)]], [document.documentElement]) : new constructor3([[arg]], const_kl);
}

function fn__p(arg) {
  let sourceEvent;
  for (; sourceEvent = arg.sourceEvent;) arg = sourceEvent;
  return arg;
}

function fn_pt(arg, currentTarget) {
  if (arg = fn__p(arg), currentTarget === void 0 && (currentTarget = arg.currentTarget), currentTarget) {
    var ownerSVGElement = currentTarget.ownerSVGElement || currentTarget;
    if (ownerSVGElement.createSVGPoint) {
      var sVGPoint = ownerSVGElement.createSVGPoint();
      return sVGPoint.x = arg.clientX, sVGPoint.y = arg.clientY, sVGPoint = sVGPoint.matrixTransform(currentTarget.getScreenCTM().inverse()), [sVGPoint.x, sVGPoint.y];
    }
    if (currentTarget.getBoundingClientRect) {
      var boundingClientRect = currentTarget.getBoundingClientRect();
      return [arg.clientX - boundingClientRect.left - currentTarget.clientLeft, arg.clientY - boundingClientRect.top - currentTarget.clientTop];
    }
  }
  return [arg.pageX, arg.pageY];
}

const const_wp = {
  passive: !1
};

const const_qn = {
  capture: !0,
  passive: !1
};

function fn_Oi(arg) {
  arg.stopImmediatePropagation();
}

function fn_mn(arg) {
  arg.preventDefault(), arg.stopImmediatePropagation();
}

function fn_dragstartDrag(arg) {
  var documentElement = arg.document.documentElement,
    value = fn_at(arg).on("dragstart.drag", fn_mn, const_qn);
  "onselectstart" in documentElement ? value.on("selectstart.drag", fn_mn, const_qn) : (documentElement.__noselect = documentElement.style.MozUserSelect, documentElement.style.MozUserSelect = "none");
}

function fn_dragstartDrag2(arg, arg2) {
  var documentElement = arg.document.documentElement,
    value = fn_at(arg).on("dragstart.drag", null);
  arg2 && (value.on("click.drag", fn_mn, const_qn), setTimeout(function () {
    value.on("click.drag", null);
  }, 0)), "onselectstart" in documentElement ? value.on("selectstart.drag", null) : (documentElement.style.MozUserSelect = documentElement.__noselect, delete documentElement.__noselect);
}

const fn_bo = arg => () => arg;

function fn_or(value, {
  sourceEvent,
  subject,
  target,
  identifier,
  active,
  x: value2,
  y: value3,
  dx,
  dy,
  dispatch: dispatch3
}) {
  Object.defineProperties(this, {
    type: {
      value,
      enumerable: !0,
      configurable: !0
    },
    sourceEvent: {
      value: sourceEvent,
      enumerable: !0,
      configurable: !0
    },
    subject: {
      value: subject,
      enumerable: !0,
      configurable: !0
    },
    target: {
      value: target,
      enumerable: !0,
      configurable: !0
    },
    identifier: {
      value: identifier,
      enumerable: !0,
      configurable: !0
    },
    active: {
      value: active,
      enumerable: !0,
      configurable: !0
    },
    x: {
      value: value2,
      enumerable: !0,
      configurable: !0
    },
    y: {
      value: value3,
      enumerable: !0,
      configurable: !0
    },
    dx: {
      value: dx,
      enumerable: !0,
      configurable: !0
    },
    dy: {
      value: dy,
      enumerable: !0,
      configurable: !0
    },
    _: {
      value: dispatch3
    }
  });
}

fn_or.prototype.on = function () {
  var value = this._.on.apply(this._, arguments);
  return value === this._ ? this : value;
};

function fn_bp(arg) {
  return !arg.ctrlKey && !arg.button;
}

function fn_Sp2() {
  return this.parentNode;
}

function fn_xp(arg, arg2) {
  return arg2 ?? {
    x: arg.x,
    y: arg.y
  };
}

function fn_Sp3() {
  return navigator.maxTouchPoints || "ontouchstart" in this;
}

function fn_mousedownDrag() {
  var value = fn_bp,
    value2 = fn_Sp2,
    value3 = fn_xp,
    value4 = fn_Sp3,
    value5 = {},
    value6 = fn_vi("start", "drag", "end"),
    active = 0,
    clientX,
    clientY,
    value7,
    value8,
    count = 0;
  function target(arg) {
    arg.on("mousedown.drag", fn).filter(value4).on("touchstart.drag", fn4).on("touchmove.drag", fn5, const_wp).on("touchend.drag touchcancel.drag", fn6).style("touch-action", "none").style("-webkit-tap-highlight-color", "rgba(0,0,0,0)");
  }
  function fn(arg, arg2) {
    if (!(value8 || !value.call(this, arg, arg2))) {
      var value9 = fn7(this, value2.call(this, arg, arg2), arg, arg2, "mouse");
      value9 && (fn_at(arg.view).on("mousemove.drag", fn2, const_qn).on("mouseup.drag", fn3, const_qn), fn_dragstartDrag(arg.view), fn_Oi(arg), value7 = !1, clientX = arg.clientX, clientY = arg.clientY, value9("start", arg));
    }
  }
  function fn2(arg) {
    if (fn_mn(arg), !value7) {
      var value9 = arg.clientX - clientX,
        value10 = arg.clientY - clientY;
      value7 = value9 * value9 + value10 * value10 > count;
    }
    value5.mouse("drag", arg);
  }
  function fn3(arg) {
    fn_at(arg.view).on("mousemove.drag mouseup.drag", null), fn_dragstartDrag2(arg.view, value7), fn_mn(arg), value5.mouse("end", arg);
  }
  function fn4(arg, arg2) {
    if (value.call(this, arg, arg2)) {
      var changedTouches = arg.changedTouches,
        value9 = value2.call(this, arg, arg2),
        length = changedTouches.length,
        value10,
        value11;
      for (value10 = 0; value10 < length; ++value10) (value11 = fn7(this, value9, arg, arg2, changedTouches[value10].identifier, changedTouches[value10])) && (fn_Oi(arg), value11("start", arg, changedTouches[value10]));
    }
  }
  function fn5(arg) {
    var changedTouches = arg.changedTouches,
      length = changedTouches.length,
      value9,
      value10;
    for (value9 = 0; value9 < length; ++value9) (value10 = value5[changedTouches[value9].identifier]) && (fn_mn(arg), value10("drag", arg, changedTouches[value9]));
  }
  function fn6(arg) {
    var changedTouches = arg.changedTouches,
      length = changedTouches.length,
      value9,
      value10;
    for (value8 && clearTimeout(value8), value8 = setTimeout(function () {
      value8 = null;
    }, 500), value9 = 0; value9 < length; ++value9) (value10 = value5[changedTouches[value9].identifier]) && (fn_Oi(arg), value10("end", arg, changedTouches[value9]));
  }
  function fn7(arg, arg2, sourceEvent, arg3, identifier, arg4) {
    var dispatch3 = value6.copy(),
      value9 = fn_pt(arg4 || sourceEvent, arg2),
      value10,
      value11,
      subject;
    if ((subject = value3.call(arg, new fn_or("beforestart", {
      sourceEvent,
      target,
      identifier,
      active,
      x: value9[0],
      y: value9[1],
      dx: 0,
      dy: 0,
      dispatch: dispatch3
    }), arg3)) != null) return value10 = subject.x - value9[0] || 0, value11 = subject.y - value9[1] || 0, function value12(arg5, sourceEvent2, arg6) {
      var value13 = value9,
        active2;
      switch (arg5) {
        case "start":
          value5[identifier] = value12, active2 = active++;
          break;
        case "end":
          delete value5[identifier], --active;
        case "drag":
          value9 = fn_pt(arg6 || sourceEvent2, arg2), active2 = active;
          break;
      }
      dispatch3.call(arg5, arg, new fn_or(arg5, {
        sourceEvent: sourceEvent2,
        subject,
        target,
        identifier,
        active: active2,
        x: value9[0] + value10,
        y: value9[1] + value11,
        dx: value9[0] - value13[0],
        dy: value9[1] - value13[1],
        dispatch: dispatch3
      }), arg3);
    };
  }
  return target.filter = function (arg) {
    return arguments.length ? (value = typeof arg == "function" ? arg : fn_bo(!!arg), target) : value;
  }, target.container = function (arg) {
    return arguments.length ? (value2 = typeof arg == "function" ? arg : fn_bo(arg), target) : value2;
  }, target.subject = function (arg) {
    return arguments.length ? (value3 = typeof arg == "function" ? arg : fn_bo(arg), target) : value3;
  }, target.touchable = function (arg) {
    return arguments.length ? (value4 = typeof arg == "function" ? arg : fn_bo(!!arg), target) : value4;
  }, target.on = function () {
    var value9 = value6.on.apply(value6, arguments);
    return value9 === value6 ? target : value9;
  }, target.clickDistance = function (arg) {
    return arguments.length ? (count = (arg = +arg) * arg, target) : Math.sqrt(count);
  }, target;
}

function fn_zr(constructor15, arg, prototype3) {
  constructor15.prototype = arg.prototype = prototype3, prototype3.constructor = constructor15;
}

function fn_Nl(arg, arg2) {
  var value = Object.create(arg.prototype);
  for (var value2 in arg2) value[value2] = arg2[value2];
  return value;
}

function fn_fo() {}

var const_Kn = .7;

var const_jo = 1 / const_Kn;

var sDSText = "\\s*([+-]?\\d+)\\s*";

var sDDEEDSKey = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*";

var sDDEEDSKey2 = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*";

var const_Cp = /^#([0-9a-f]{3,8})$/;

var regExp = new RegExp(`^rgb\\(${sDSText},${sDSText},${sDSText}\\)$`);

var regExp2 = new RegExp(`^rgb\\(${sDDEEDSKey2},${sDDEEDSKey2},${sDDEEDSKey2}\\)$`);

var regExp3 = new RegExp(`^rgba\\(${sDSText},${sDSText},${sDSText},${sDDEEDSKey}\\)$`);

var regExp4 = new RegExp(`^rgba\\(${sDDEEDSKey2},${sDDEEDSKey2},${sDDEEDSKey2},${sDDEEDSKey}\\)$`);

var regExp5 = new RegExp(`^hsl\\(${sDDEEDSKey},${sDDEEDSKey2},${sDDEEDSKey2}\\)$`);

var regExp6 = new RegExp(`^hsla\\(${sDDEEDSKey},${sDDEEDSKey2},${sDDEEDSKey2},${sDDEEDSKey}\\)$`);

var const_As = {
  aliceblue: 15792383,
  antiquewhite: 16444375,
  aqua: 65535,
  aquamarine: 8388564,
  azure: 15794175,
  beige: 16119260,
  bisque: 16770244,
  black: 0,
  blanchedalmond: 16772045,
  blue: 255,
  blueviolet: 9055202,
  brown: 10824234,
  burlywood: 14596231,
  cadetblue: 6266528,
  chartreuse: 8388352,
  chocolate: 13789470,
  coral: 16744272,
  cornflowerblue: 6591981,
  cornsilk: 16775388,
  crimson: 14423100,
  cyan: 65535,
  darkblue: 139,
  darkcyan: 35723,
  darkgoldenrod: 12092939,
  darkgray: 11119017,
  darkgreen: 25600,
  darkgrey: 11119017,
  darkkhaki: 12433259,
  darkmagenta: 9109643,
  darkolivegreen: 5597999,
  darkorange: 16747520,
  darkorchid: 10040012,
  darkred: 9109504,
  darksalmon: 15308410,
  darkseagreen: 9419919,
  darkslateblue: 4734347,
  darkslategray: 3100495,
  darkslategrey: 3100495,
  darkturquoise: 52945,
  darkviolet: 9699539,
  deeppink: 16716947,
  deepskyblue: 49151,
  dimgray: 6908265,
  dimgrey: 6908265,
  dodgerblue: 2003199,
  firebrick: 11674146,
  floralwhite: 16775920,
  forestgreen: 2263842,
  fuchsia: 16711935,
  gainsboro: 14474460,
  ghostwhite: 16316671,
  gold: 16766720,
  goldenrod: 14329120,
  gray: 8421504,
  green: 32768,
  greenyellow: 11403055,
  grey: 8421504,
  honeydew: 15794160,
  hotpink: 16738740,
  indianred: 13458524,
  indigo: 4915330,
  ivory: 16777200,
  khaki: 15787660,
  lavender: 15132410,
  lavenderblush: 16773365,
  lawngreen: 8190976,
  lemonchiffon: 16775885,
  lightblue: 11393254,
  lightcoral: 15761536,
  lightcyan: 14745599,
  lightgoldenrodyellow: 16448210,
  lightgray: 13882323,
  lightgreen: 9498256,
  lightgrey: 13882323,
  lightpink: 16758465,
  lightsalmon: 16752762,
  lightseagreen: 2142890,
  lightskyblue: 8900346,
  lightslategray: 7833753,
  lightslategrey: 7833753,
  lightsteelblue: 11584734,
  lightyellow: 16777184,
  lime: 65280,
  limegreen: 3329330,
  linen: 16445670,
  magenta: 16711935,
  maroon: 8388608,
  mediumaquamarine: 6737322,
  mediumblue: 205,
  mediumorchid: 12211667,
  mediumpurple: 9662683,
  mediumseagreen: 3978097,
  mediumslateblue: 8087790,
  mediumspringgreen: 64154,
  mediumturquoise: 4772300,
  mediumvioletred: 13047173,
  midnightblue: 1644912,
  mintcream: 16121850,
  mistyrose: 16770273,
  moccasin: 16770229,
  navajowhite: 16768685,
  navy: 128,
  oldlace: 16643558,
  olive: 8421376,
  olivedrab: 7048739,
  orange: 16753920,
  orangered: 16729344,
  orchid: 14315734,
  palegoldenrod: 15657130,
  palegreen: 10025880,
  paleturquoise: 11529966,
  palevioletred: 14381203,
  papayawhip: 16773077,
  peachpuff: 16767673,
  peru: 13468991,
  pink: 16761035,
  plum: 14524637,
  powderblue: 11591910,
  purple: 8388736,
  rebeccapurple: 6697881,
  red: 16711680,
  rosybrown: 12357519,
  royalblue: 4286945,
  saddlebrown: 9127187,
  salmon: 16416882,
  sandybrown: 16032864,
  seagreen: 3050327,
  seashell: 16774638,
  sienna: 10506797,
  silver: 12632256,
  skyblue: 8900331,
  slateblue: 6970061,
  slategray: 7372944,
  slategrey: 7372944,
  snow: 16775930,
  springgreen: 65407,
  steelblue: 4620980,
  tan: 13808780,
  teal: 32896,
  thistle: 14204888,
  tomato: 16737095,
  turquoise: 4251856,
  violet: 15631086,
  wheat: 16113331,
  white: 16777215,
  whitesmoke: 16119285,
  yellow: 16776960,
  yellowgreen: 10145074
};

fn_zr(fn_fo, fn_rn, {
  copy(arg) {
    return Object.assign(new this.constructor(), this, arg);
  },
  displayable() {
    return this.rgb().displayable();
  },
  hex: formatHex,
  formatHex,
  formatHex8,
  formatHsl,
  formatRgb,
  toString: formatRgb
});

function formatHex() {
  return this.rgb().formatHex();
}

function formatHex8() {
  return this.rgb().formatHex8();
}

function formatHsl() {
  return fn_Il(this).formatHsl();
}

function formatRgb() {
  return this.rgb().formatRgb();
}

function fn_rn(lowerCase) {
  var value, length;
  return lowerCase = (lowerCase + "").trim().toLowerCase(), (value = const_Cp.exec(lowerCase)) ? (length = value[1].length, value = parseInt(value[1], 16), length === 6 ? fn_Rs(value) : length === 3 ? new fn_Je(value >> 8 & 15 | value >> 4 & 240, value >> 4 & 15 | value & 240, (value & 15) << 4 | value & 15, 1) : length === 8 ? fn_So(value >> 24 & 255, value >> 16 & 255, value >> 8 & 255, (value & 255) / 255) : length === 4 ? fn_So(value >> 12 & 15 | value >> 8 & 240, value >> 8 & 15 | value >> 4 & 240, value >> 4 & 15 | value & 240, ((value & 15) << 4 | value & 15) / 255) : null) : (value = regExp.exec(lowerCase)) ? new fn_Je(value[1], value[2], value[3], 1) : (value = regExp2.exec(lowerCase)) ? new fn_Je(value[1] * 255 / 100, value[2] * 255 / 100, value[3] * 255 / 100, 1) : (value = regExp3.exec(lowerCase)) ? fn_So(value[1], value[2], value[3], value[4]) : (value = regExp4.exec(lowerCase)) ? fn_So(value[1] * 255 / 100, value[2] * 255 / 100, value[3] * 255 / 100, value[4]) : (value = regExp5.exec(lowerCase)) ? fn_Vs(value[1], value[2] / 100, value[3] / 100, 1) : (value = regExp6.exec(lowerCase)) ? fn_Vs(value[1], value[2] / 100, value[3] / 100, value[4]) : const_As.hasOwnProperty(lowerCase) ? fn_Rs(const_As[lowerCase]) : lowerCase === "transparent" ? new fn_Je(NaN, NaN, NaN, 0) : null;
}

function fn_Rs(arg) {
  return new fn_Je(arg >> 16 & 255, arg >> 8 & 255, arg & 255, 1);
}

function fn_So(arg, arg2, arg3, arg4) {
  return arg4 <= 0 && (arg = arg2 = arg3 = NaN), new fn_Je(arg, arg2, arg3, arg4);
}

function fn_zp(arg) {
  return arg instanceof fn_fo || (arg = fn_rn(arg)), arg ? (arg = arg.rgb(), new fn_Je(arg.r, arg.g, arg.b, arg.opacity)) : new fn_Je();
}

function fn_ir(arg, arg2, arg3, arg4) {
  return arguments.length === 1 ? fn_zp(arg) : new fn_Je(arg, arg2, arg3, arg4 ?? 1);
}

function fn_Je(arg, arg2, arg3, arg4) {
  this.r = +arg, this.g = +arg2, this.b = +arg3, this.opacity = +arg4;
}

fn_zr(fn_Je, fn_ir, fn_Nl(fn_fo, {
  brighter(arg) {
    return arg = arg == null ? const_jo : Math.pow(const_jo, arg), new fn_Je(this.r * arg, this.g * arg, this.b * arg, this.opacity);
  },
  darker(arg) {
    return arg = arg == null ? const_Kn : Math.pow(const_Kn, arg), new fn_Je(this.r * arg, this.g * arg, this.b * arg, this.opacity);
  },
  rgb() {
    return this;
  },
  clamp() {
    return new fn_Je(fn_tn(this.r), fn_tn(this.g), fn_tn(this.b), fn_Jo(this.opacity));
  },
  displayable() {
    return -.5 <= this.r && this.r < 255.5 && -.5 <= this.g && this.g < 255.5 && -.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
  },
  hex: formatHex2,
  formatHex: formatHex2,
  formatHex8: formatHex82,
  formatRgb: formatRgb2,
  toString: formatRgb2
}));

function formatHex2() {
  return `#${fn_Jt(this.r)}${fn_Jt(this.g)}${fn_Jt(this.b)}`;
}

function formatHex82() {
  return `#${fn_Jt(this.r)}${fn_Jt(this.g)}${fn_Jt(this.b)}${fn_Jt((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}

function formatRgb2() {
  const value = fn_Jo(this.opacity);
  return `${value === 1 ? "rgb(" : "rgba("}${fn_tn(this.r)}, ${fn_tn(this.g)}, ${fn_tn(this.b)}${value === 1 ? ")" : `, ${value})`}`;
}

function fn_Jo(arg) {
  return isNaN(arg) ? 1 : Math.max(0, Math.min(1, arg));
}

function fn_tn(arg) {
  return Math.max(0, Math.min(255, Math.round(arg) || 0));
}

function fn_Jt(arg) {
  return arg = fn_tn(arg), (arg < 16 ? "0" : "") + arg.toString(16);
}

function fn_Vs(arg, arg2, arg3, arg4) {
  return arg4 <= 0 ? arg = arg2 = arg3 = NaN : arg3 <= 0 || arg3 >= 1 ? arg = arg2 = NaN : arg2 <= 0 && (arg = NaN), new fn_lt(arg, arg2, arg3, arg4);
}

function fn_Il(arg) {
  if (arg instanceof fn_lt) return new fn_lt(arg.h, arg.s, arg.l, arg.opacity);
  if (arg instanceof fn_fo || (arg = fn_rn(arg)), !arg) return new fn_lt();
  if (arg instanceof fn_lt) return arg;
  arg = arg.rgb();
  var value = arg.r / 255,
    value2 = arg.g / 255,
    value3 = arg.b / 255,
    value4 = Math.min(value, value2, value3),
    value5 = Math.max(value, value2, value3),
    value6 = NaN,
    value7 = value5 - value4,
    value8 = (value5 + value4) / 2;
  return value7 ? (value === value5 ? value6 = (value2 - value3) / value7 + (value2 < value3) * 6 : value2 === value5 ? value6 = (value3 - value) / value7 + 2 : value6 = (value - value2) / value7 + 4, value7 /= value8 < .5 ? value5 + value4 : 2 - value5 - value4, value6 *= 60) : value7 = value8 > 0 && value8 < 1 ? 0 : value6, new fn_lt(value6, value7, value8, arg.opacity);
}

function fn_Rp2(arg, arg2, arg3, arg4) {
  return arguments.length === 1 ? fn_Il(arg) : new fn_lt(arg, arg2, arg3, arg4 ?? 1);
}

function fn_lt(arg, arg2, arg3, arg4) {
  this.h = +arg, this.s = +arg2, this.l = +arg3, this.opacity = +arg4;
}

fn_zr(fn_lt, fn_Rp2, fn_Nl(fn_fo, {
  brighter(arg) {
    return arg = arg == null ? const_jo : Math.pow(const_jo, arg), new fn_lt(this.h, this.s, this.l * arg, this.opacity);
  },
  darker(arg) {
    return arg = arg == null ? const_Kn : Math.pow(const_Kn, arg), new fn_lt(this.h, this.s, this.l * arg, this.opacity);
  },
  rgb() {
    var value = this.h % 360 + (this.h < 0) * 360,
      value2 = isNaN(value) || isNaN(this.s) ? 0 : this.s,
      value3 = this.l,
      value4 = value3 + (value3 < .5 ? value3 : 1 - value3) * value2,
      value5 = 2 * value3 - value4;
    return new fn_Je(fn_Ri(value >= 240 ? value - 240 : value + 120, value5, value4), fn_Ri(value, value5, value4), fn_Ri(value < 120 ? value + 240 : value - 120, value5, value4), this.opacity);
  },
  clamp() {
    return new fn_lt(fn_Ls(this.h), fn_xo(this.s), fn_xo(this.l), fn_Jo(this.opacity));
  },
  displayable() {
    return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
  },
  formatHsl() {
    const value = fn_Jo(this.opacity);
    return `${value === 1 ? "hsl(" : "hsla("}${fn_Ls(this.h)}, ${fn_xo(this.s) * 100}%, ${fn_xo(this.l) * 100}%${value === 1 ? ")" : `, ${value})`}`;
  }
}));

function fn_Ls(arg) {
  return arg = (arg || 0) % 360, arg < 0 ? arg + 360 : arg;
}

function fn_xo(arg) {
  return Math.max(0, Math.min(1, arg || 0));
}

function fn_Ri(arg, arg2, arg3) {
  return (arg < 60 ? arg2 + (arg3 - arg2) * arg / 60 : arg < 180 ? arg3 : arg < 240 ? arg2 + (arg3 - arg2) * (240 - arg) / 60 : arg2) * 255;
}

const fn_Or2 = arg => () => arg;

function fn_Bp2(arg, arg2) {
  return function (arg3) {
    return arg + arg3 * arg2;
  };
}

function fn_Fp2(arg, arg2, arg3) {
  return arg = Math.pow(arg, arg3), arg2 = Math.pow(arg2, arg3) - arg, arg3 = 1 / arg3, function (arg4) {
    return Math.pow(arg + arg4 * arg2, arg3);
  };
}

function fn_Vp2(arg) {
  return (arg = +arg) == 1 ? fn_Ml2 : function (arg2, arg3) {
    return arg3 - arg2 ? fn_Fp2(arg2, arg3, arg) : fn_Or2(isNaN(arg2) ? arg3 : arg2);
  };
}

function fn_Ml2(arg, arg2) {
  var value = arg2 - arg;
  return value ? fn_Bp2(arg, value) : fn_Or2(isNaN(arg) ? arg2 : arg);
}

const const_Qo = function gamma(arg) {
  var value = fn_Vp2(arg);
  function fn(arg2, arg3) {
    var value2 = value((arg2 = fn_ir(arg2)).r, (arg3 = fn_ir(arg3)).r),
      value3 = value(arg2.g, arg3.g),
      value4 = value(arg2.b, arg3.b),
      value5 = fn_Ml2(arg2.opacity, arg3.opacity);
    return function (arg4) {
      return arg2.r = value2(arg4), arg2.g = value3(arg4), arg2.b = value4(arg4), arg2.opacity = value5(arg4), arg2 + "";
    };
  }
  return fn.gamma = gamma, fn;
}(1);

function fn_Lp(arg, arg2) {
  arg2 || (arg2 = []);
  var value = arg ? Math.min(arg2.length, arg.length) : 0,
    value2 = arg2.slice(),
    value3;
  return function (arg3) {
    for (value3 = 0; value3 < value; ++value3) value2[value3] = arg[value3] * (1 - arg3) + arg2[value3] * arg3;
    return value2;
  };
}

function fn_Hp(arg) {
  return ArrayBuffer.isView(arg) && !(arg instanceof DataView);
}

function fn_Gp2(arg, arg2) {
  var value = arg2 ? arg2.length : 0,
    value2 = arg ? Math.min(value, arg.length) : 0,
    array = new Array(value2),
    array2 = new Array(value),
    value3;
  for (value3 = 0; value3 < value2; ++value3) array[value3] = fn_Ln(arg[value3], arg2[value3]);
  for (; value3 < value; ++value3) array2[value3] = arg2[value3];
  return function (arg3) {
    for (value3 = 0; value3 < value2; ++value3) array2[value3] = array[value3](arg3);
    return array2;
  };
}

function fn_Yp(arg, arg2) {
  var date = new Date();
  return arg = +arg, arg2 = +arg2, function (arg3) {
    return date.setTime(arg * (1 - arg3) + arg2 * arg3), date;
  };
}

function fn_vt(arg, arg2) {
  return arg = +arg, arg2 = +arg2, function (arg3) {
    return arg * (1 - arg3) + arg2 * arg3;
  };
}

function fn_Up2(arg, arg2) {
  var value = {},
    value2 = {},
    value3;
  (arg === null || typeof arg != "object") && (arg = {}), (arg2 === null || typeof arg2 != "object") && (arg2 = {});
  for (value3 in arg2) value3 in arg ? value[value3] = fn_Ln(arg[value3], arg2[value3]) : value2[value3] = arg2[value3];
  return function (arg3) {
    for (value3 in value) value2[value3] = value[value3](arg3);
    return value2;
  };
}

var const_rr = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g;

var regExp7 = new RegExp(const_rr.source, "g");

function fn_Xp2(arg) {
  return function () {
    return arg;
  };
}

function fn_Wp(arg) {
  return function (arg2) {
    return arg(arg2) + "";
  };
}

function fn_Tl(arg, length) {
  var lastIndex = const_rr.lastIndex = regExp7.lastIndex = 0,
    value,
    value2,
    index,
    value3 = -1,
    list = [],
    list2 = [];
  for (arg = arg + "", length = length + ""; (value = const_rr.exec(arg)) && (value2 = regExp7.exec(length));) (index = value2.index) > lastIndex && (index = length.slice(lastIndex, index), list[value3] ? list[value3] += index : list[++value3] = index), (value = value[0]) === (value2 = value2[0]) ? list[value3] ? list[value3] += value2 : list[++value3] = value2 : (list[++value3] = null, list2.push({
    i: value3,
    x: fn_vt(value, value2)
  })), lastIndex = regExp7.lastIndex;
  return lastIndex < length.length && (index = length.slice(lastIndex), list[value3] ? list[value3] += index : list[++value3] = index), list.length < 2 ? list2[0] ? fn_Wp(list2[0].x) : fn_Xp2(length) : (length = list2.length, function (arg2) {
    for (var count = 0, value4; count < length; ++count) list[(value4 = list2[count]).i] = value4.x(arg2);
    return list.join("");
  });
}

function fn_Ln(arg, arg2) {
  var value = typeof arg2,
    value2;
  return arg2 == null || value === "boolean" ? fn_Or2(arg2) : (value === "number" ? fn_vt : value === "string" ? (value2 = fn_rn(arg2)) ? (arg2 = value2, const_Qo) : fn_Tl : arg2 instanceof fn_rn ? const_Qo : arg2 instanceof Date ? fn_Yp : fn_Hp(arg2) ? fn_Lp : Array.isArray(arg2) ? fn_Gp2 : typeof arg2.valueOf != "function" && typeof arg2.toString != "function" || isNaN(arg2) ? fn_Up2 : fn_vt)(arg, arg2);
}

var const_Hs = 180 / Math.PI;

var const_sr = {
  translateX: 0,
  translateY: 0,
  rotate: 0,
  skewX: 0,
  scaleX: 1,
  scaleY: 1
};

function fn_Pl2(arg, arg2, arg3, arg4, translateX, translateY) {
  var scaleX, scaleY, value;
  return (scaleX = Math.sqrt(arg * arg + arg2 * arg2)) && (arg /= scaleX, arg2 /= scaleX), (value = arg * arg3 + arg2 * arg4) && (arg3 -= arg * value, arg4 -= arg2 * value), (scaleY = Math.sqrt(arg3 * arg3 + arg4 * arg4)) && (arg3 /= scaleY, arg4 /= scaleY, value /= scaleY), arg * arg4 < arg2 * arg3 && (arg = -arg, arg2 = -arg2, value = -value, scaleX = -scaleX), {
    translateX,
    translateY,
    rotate: Math.atan2(arg2, arg) * const_Hs,
    skewX: Math.atan(value) * const_Hs,
    scaleX,
    scaleY
  };
}

var const_So;

function fn_qp(arg) {
  const value = new (typeof DOMMatrix == "function" ? DOMMatrix : WebKitCSSMatrix)(arg + "");
  return value.isIdentity ? const_sr : fn_Pl2(value.a, value.b, value.c, value.d, value.e, value.f);
}

function fn_Kp(matrix) {
  return matrix == null || (const_So || (const_So = document.createElementNS("http://www.w3.org/2000/svg", "g")), const_So.setAttribute("transform", matrix), !(matrix = const_So.transform.baseVal.consolidate())) ? const_sr : (matrix = matrix.matrix, fn_Pl2(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f));
}

function fn_Dl2(arg, arg2, arg3, arg4) {
  function fn(arg5) {
    return arg5.length ? arg5.pop() + " " : "";
  }
  function fn2(arg5, arg6, arg7, arg8, arg9, arg10) {
    if (arg5 !== arg7 || arg6 !== arg8) {
      var value = arg9.push("translate(", null, arg2, null, arg3);
      arg10.push({
        i: value - 4,
        x: fn_vt(arg5, arg7)
      }, {
        i: value - 2,
        x: fn_vt(arg6, arg8)
      });
    } else (arg7 || arg8) && arg9.push("translate(" + arg7 + arg2 + arg8 + arg3);
  }
  function fn3(arg5, arg6, arg7, arg8) {
    arg5 !== arg6 ? (arg5 - arg6 > 180 ? arg6 += 360 : arg6 - arg5 > 180 && (arg5 += 360), arg8.push({
      i: arg7.push(fn(arg7) + "rotate(", null, arg4) - 2,
      x: fn_vt(arg5, arg6)
    })) : arg6 && arg7.push(fn(arg7) + "rotate(" + arg6 + arg4);
  }
  function fn4(arg5, arg6, arg7, arg8) {
    arg5 !== arg6 ? arg8.push({
      i: arg7.push(fn(arg7) + "skewX(", null, arg4) - 2,
      x: fn_vt(arg5, arg6)
    }) : arg6 && arg7.push(fn(arg7) + "skewX(" + arg6 + arg4);
  }
  function fn5(arg5, arg6, arg7, arg8, arg9, arg10) {
    if (arg5 !== arg7 || arg6 !== arg8) {
      var value = arg9.push(fn(arg9) + "scale(", null, ",", null, ")");
      arg10.push({
        i: value - 4,
        x: fn_vt(arg5, arg7)
      }, {
        i: value - 2,
        x: fn_vt(arg6, arg8)
      });
    } else (arg7 !== 1 || arg8 !== 1) && arg9.push(fn(arg9) + "scale(" + arg7 + "," + arg8 + ")");
  }
  return function (arg5, arg6) {
    var list = [],
      list2 = [];
    return arg5 = arg(arg5), arg6 = arg(arg6), fn2(arg5.translateX, arg5.translateY, arg6.translateX, arg6.translateY, list, list2), fn3(arg5.rotate, arg6.rotate, list, list2), fn4(arg5.skewX, arg6.skewX, list, list2), fn5(arg5.scaleX, arg5.scaleY, arg6.scaleX, arg6.scaleY, list, list2), arg5 = arg6 = null, function (arg7) {
      for (var value = -1, length = list2.length, value2; ++value < length;) list[(value2 = list2[value]).i] = value2.x(arg7);
      return list.join("");
    };
  };
}

var const_Zp = fn_Dl2(fn_qp, "px, ", "px)", "deg)");

var const_jp = fn_Dl2(fn_Kp, ", ", ")", ")");

var const_Jp2 = 1e-12;

function fn_Gs(arg) {
  return ((arg = Math.exp(arg)) + 1 / arg) / 2;
}

function fn_Qp2(arg) {
  return ((arg = Math.exp(arg)) - 1 / arg) / 2;
}

function fn_ev(arg) {
  return ((arg = Math.exp(2 * arg)) - 1) / (arg + 1);
}

const const_Bo = function value(arg, arg2, arg3) {
  function fn(arg4, arg5) {
    var value2 = arg4[0],
      value3 = arg4[1],
      value4 = arg4[2],
      value5 = arg5[0],
      value6 = arg5[1],
      value7 = arg5[2],
      value8 = value5 - value2,
      value9 = value6 - value3,
      value10 = value8 * value8 + value9 * value9,
      value11,
      value12;
    if (value10 < const_Jp2) value12 = Math.log(value7 / value4) / arg, value11 = function (arg6) {
      return [value2 + arg6 * value8, value3 + arg6 * value9, value4 * Math.exp(arg * arg6 * value12)];
    };else {
      var value13 = Math.sqrt(value10),
        value14 = (value7 * value7 - value4 * value4 + arg3 * value10) / (2 * value4 * arg2 * value13),
        value15 = (value7 * value7 - value4 * value4 - arg3 * value10) / (2 * value7 * arg2 * value13),
        value16 = Math.log(Math.sqrt(value14 * value14 + 1) - value14),
        value17 = Math.log(Math.sqrt(value15 * value15 + 1) - value15);
      value12 = (value17 - value16) / arg, value11 = function (arg6) {
        var value18 = arg6 * value12,
          value19 = fn_Gs(value16),
          value20 = value4 / (arg2 * value13) * (value19 * fn_ev(arg * value18 + value16) - fn_Qp2(value16));
        return [value2 + value20 * value8, value3 + value20 * value9, value4 * value19 / fn_Gs(arg * value18 + value16)];
      };
    }
    return value11.duration = value12 * 1e3 * arg / Math.SQRT2, value11;
  }
  return fn.rho = function (arg4) {
    var value2 = Math.max(.001, +arg4),
      value3 = value2 * value2,
      value4 = value3 * value3;
    return value(value2, value3, value4);
  }, fn;
}(Math.SQRT2, 2, 4);

var const_Sn = 0;

var const_zn = 0;

var const_Mn = 0;

var const_Al = 1e3;

var const_ei;

var const_On;

var const_ti = 0;

var const_sn2 = 0;

var const_gi = 0;

var const_jn = typeof performance == "object" && performance.now ? performance : Date;

var const_zl = typeof window == "object" && window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : function (arg) {
  setTimeout(arg, 17);
};

function fn_Rr() {
  return const_sn2 || (const_zl(fn_tv), const_sn2 = const_jn.now() + const_gi);
}

function fn_tv() {
  const_sn2 = 0;
}

function constructor4() {
  this._call = this._time = this._next = null;
}

constructor4.prototype = fn_Ol.prototype = {
  constructor: constructor4,
  restart: function (_call, arg, _time) {
    if (typeof _call != "function") throw new TypeError("callback is not a function");
    _time = (_time == null ? fn_Rr() : +_time) + (arg == null ? 0 : +arg), !this._next && const_On !== this && (const_On ? const_On._next = this : const_ei = this, const_On = this), this._call = _call, this._time = _time, fn_ar2();
  },
  stop: function () {
    this._call && (this._call = null, this._time = 1 / 0, fn_ar2());
  }
};

function fn_Ol(arg, arg2, arg3) {
  var value = new constructor4();
  return value.restart(arg, arg2, arg3), value;
}

function fn_nv() {
  fn_Rr(), ++const_Sn;
  for (var _next = const_ei, value; _next;) (value = const_sn2 - _next._time) >= 0 && _next._call.call(void 0, value), _next = _next._next;
  --const_Sn;
}

function fn_Ys() {
  const_sn2 = (const_ti = const_jn.now()) + const_gi, const_Sn = const_zn = 0;
  try {
    fn_nv();
  } finally {
    const_Sn = 0, fn_iv(), const_sn2 = 0;
  }
}

function fn_ov() {
  var value = const_jn.now(),
    value2 = value - const_ti;
  value2 > const_Al && (const_gi -= value2, const_ti = value);
}

function fn_iv() {
  for (var value, _next = const_ei, _next2, _time = 1 / 0; _next;) _next._call ? (_time > _next._time && (_time = _next._time), value = _next, _next = _next._next) : (_next2 = _next._next, _next._next = null, _next = value ? value._next = _next2 : const_ei = _next2);
  const_On = value, fn_ar2(_time);
}

function fn_ar2(arg) {
  if (!const_Sn) {
    const_zn && (const_zn = clearTimeout(const_zn));
    var value = arg - const_sn2;
    value > 24 ? (arg < 1 / 0 && (const_zn = setTimeout(fn_Ys, arg - const_jn.now() - const_gi)), const_Mn && (const_Mn = clearInterval(const_Mn))) : (const_Mn || (const_ti = const_jn.now(), const_Mn = setInterval(fn_ov, const_Al)), const_Sn = 1, const_zl(fn_Ys));
  }
}

function fn_Us(arg, arg2, arg3) {
  var value = new constructor4();
  return arg2 = arg2 == null ? 0 : +arg2, value.restart(arg4 => {
    value.stop(), arg(arg4 + arg2);
  }, arg2, arg3), value;
}

var on2 = fn_vi("start", "end", "cancel", "interrupt");

var tween = [];

var state = 0;

var const_Xs = 1;

var const_lr = 2;

var const_Fo = 3;

var const_Ws = 4;

var const_ur = 5;

var state2 = 6;

function fn_yi(arg, name, arg2, index, group, arg3) {
  var __transition = arg.__transition;
  if (!__transition) arg.__transition = {};else if (arg2 in __transition) return;
  fn_av(arg, arg2, {
    name,
    index,
    group,
    on: on2,
    tween,
    time: arg3.time,
    delay: arg3.delay,
    duration: arg3.duration,
    ease: arg3.ease,
    timer: null,
    state
  });
}

function fn_Br(arg, arg2) {
  var value = fn_dt(arg, arg2);
  if (value.state > state) throw new Error("too late; already scheduled");
  return value;
}

function fn_wt(arg, arg2) {
  var value = fn_dt(arg, arg2);
  if (value.state > const_Fo) throw new Error("too late; already running");
  return value;
}

function fn_dt(arg, arg2) {
  var __transition = arg.__transition;
  if (!__transition || !(__transition = __transition[arg2])) throw new Error("transition not found");
  return __transition;
}

function fn_av(arg, arg2, arg3) {
  var __transition = arg.__transition,
    array;
  __transition[arg2] = arg3, arg3.timer = fn_Ol(fn, 0, arg3.time);
  function fn(arg4) {
    arg3.state = const_Xs, arg3.timer.restart(fn2, arg3.delay, arg3.time), arg3.delay <= arg4 && fn2(arg4 - arg3.delay);
  }
  function fn2(arg4) {
    var value, value2, length, value3;
    if (arg3.state !== const_Xs) return fn4();
    for (value in __transition) if (value3 = __transition[value], value3.name === arg3.name) {
      if (value3.state === const_Fo) return fn_Us(fn2);
      value3.state === const_Ws ? (value3.state = state2, value3.timer.stop(), value3.on.call("interrupt", arg, arg.__data__, value3.index, value3.group), delete __transition[value]) : +value < arg2 && (value3.state = state2, value3.timer.stop(), value3.on.call("cancel", arg, arg.__data__, value3.index, value3.group), delete __transition[value]);
    }
    if (fn_Us(function () {
      arg3.state === const_Fo && (arg3.state = const_Ws, arg3.timer.restart(fn3, arg3.delay, arg3.time), fn3(arg4));
    }), arg3.state = const_lr, arg3.on.call("start", arg, arg.__data__, arg3.index, arg3.group), arg3.state === const_lr) {
      for (arg3.state = const_Fo, array = new Array(length = arg3.tween.length), value = 0, value2 = -1; value < length; ++value) (value3 = arg3.tween[value].value.call(arg, arg.__data__, arg3.index, arg3.group)) && (array[++value2] = value3);
      array.length = value2 + 1;
    }
  }
  function fn3(arg4) {
    for (var value = arg4 < arg3.duration ? arg3.ease.call(null, arg4 / arg3.duration) : (arg3.timer.restart(fn4), arg3.state = const_ur, 1), value2 = -1, length = array.length; ++value2 < length;) array[value2].call(arg, value);
    arg3.state === const_ur && (arg3.on.call("end", arg, arg.__data__, arg3.index, arg3.group), fn4());
  }
  function fn4() {
    arg3.state = state2, arg3.timer.stop(), delete __transition[arg2];
    for (var value in __transition) return;
    delete arg.__transition;
  }
}

function fn_Lo(arg, arg2) {
  var __transition = arg.__transition,
    value,
    value2,
    value3 = !0,
    value4;
  if (__transition) {
    arg2 = arg2 == null ? null : arg2 + "";
    for (value4 in __transition) {
      if ((value = __transition[value4]).name !== arg2) {
        value3 = !1;
        continue;
      }
      value2 = value.state > const_lr && value.state < const_ur, value.state = state2, value.timer.stop(), value.on.call(value2 ? "interrupt" : "cancel", arg, arg.__data__, value.index, value.group), delete __transition[value4];
    }
    value3 && delete arg.__transition;
  }
}

function fn_lv(arg) {
  return this.each(function () {
    fn_Lo(this, arg);
  });
}

function fn_uv(arg, arg2) {
  var value, tween5;
  return function () {
    var value2 = fn_wt(this, arg),
      tween6 = value2.tween;
    if (tween6 !== value) {
      tween5 = value = tween6;
      for (var count = 0, length = tween5.length; count < length; ++count) if (tween5[count].name === arg2) {
        tween5 = tween5.slice(), tween5.splice(count, 1);
        break;
      }
    }
    value2.tween = tween5;
  };
}

function fn_cv(arg, name, value) {
  var value2, tween5;
  if (typeof value != "function") throw new Error();
  return function () {
    var value3 = fn_wt(this, arg),
      tween6 = value3.tween;
    if (tween6 !== value2) {
      tween5 = (value2 = tween6).slice();
      for (var value4 = {
          name,
          value
        }, count = 0, length = tween5.length; count < length; ++count) if (tween5[count].name === name) {
        tween5[count] = value4;
        break;
      }
      count === length && tween5.push(value4);
    }
    value3.tween = tween5;
  };
}

function tween2(arg, arg2) {
  var _id = this._id;
  if (arg += "", arguments.length < 2) {
    for (var tween5 = fn_dt(this.node(), _id).tween, count = 0, length = tween5.length, value; count < length; ++count) if ((value = tween5[count]).name === arg) return value.value;
    return null;
  }
  return this.each((arg2 == null ? fn_uv : fn_cv)(_id, arg, arg2));
}

function fn_Fr(arg, arg2, arg3) {
  var _id = arg._id;
  return arg.each(function () {
    var value = fn_wt(this, _id);
    (value.value || (value.value = {}))[arg2] = arg3.apply(this, arguments);
  }), function (arg4) {
    return fn_dt(arg4, _id).value[arg2];
  };
}

function fn_Bl2(arg, arg2) {
  var value;
  return (typeof arg2 == "number" ? fn_vt : arg2 instanceof fn_rn ? const_Qo : (value = fn_rn(arg2)) ? (arg2 = value, const_Qo) : fn_Tl)(arg, arg2);
}

function fn_fv(arg) {
  return function () {
    this.removeAttribute(arg);
  };
}

function fn_hv(arg) {
  return function () {
    this.removeAttributeNS(arg.space, arg.local);
  };
}

function fn_pv(arg, arg2, arg3) {
  var value,
    value2 = arg3 + "",
    value3;
  return function () {
    var attribute = this.getAttribute(arg);
    return attribute === value2 ? null : attribute === value ? value3 : value3 = arg2(value = attribute, arg3);
  };
}

function fn_vv(arg, arg2, arg3) {
  var value,
    value2 = arg3 + "",
    value3;
  return function () {
    var attributeNS = this.getAttributeNS(arg.space, arg.local);
    return attributeNS === value2 ? null : attributeNS === value ? value3 : value3 = arg2(value = attributeNS, arg3);
  };
}

function fn_mv(arg, arg2, arg3) {
  var value, value2, value3;
  return function () {
    var attribute,
      value4 = arg3(this),
      value5;
    return value4 == null ? void this.removeAttribute(arg) : (attribute = this.getAttribute(arg), value5 = value4 + "", attribute === value5 ? null : attribute === value && value5 === value2 ? value3 : (value2 = value5, value3 = arg2(value = attribute, value4)));
  };
}

function fn_gv(arg, arg2, arg3) {
  var value, value2, value3;
  return function () {
    var attributeNS,
      value4 = arg3(this),
      value5;
    return value4 == null ? void this.removeAttributeNS(arg.space, arg.local) : (attributeNS = this.getAttributeNS(arg.space, arg.local), value5 = value4 + "", attributeNS === value5 ? null : attributeNS === value && value5 === value2 ? value3 : (value2 = value5, value3 = arg2(value = attributeNS, value4)));
  };
}

function attr2(arg, arg2) {
  var value = fn_mi(arg),
    value2 = value === "transform" ? const_jp : fn_Bl2;
  return this.attrTween(arg, typeof arg2 == "function" ? (value.local ? fn_gv : fn_mv)(value, value2, fn_Fr(this, "attr." + arg, arg2)) : arg2 == null ? (value.local ? fn_hv : fn_fv)(value) : (value.local ? fn_vv : fn_pv)(value, value2, arg2));
}

function fn__v(arg, arg2) {
  return function (arg3) {
    this.setAttribute(arg, arg2.call(this, arg3));
  };
}

function fn_wv(arg, arg2) {
  return function (arg3) {
    this.setAttributeNS(arg.space, arg.local, arg2.call(this, arg3));
  };
}

function fn_bv(arg, _value) {
  var value, value2;
  function fn() {
    var value3 = _value.apply(this, arguments);
    return value3 !== value2 && (value = (value2 = value3) && fn_wv(arg, value3)), value;
  }
  return fn._value = _value, fn;
}

function fn_Sv(arg, _value) {
  var value, value2;
  function fn() {
    var value3 = _value.apply(this, arguments);
    return value3 !== value2 && (value = (value2 = value3) && fn__v(arg, value3)), value;
  }
  return fn._value = _value, fn;
}

function attrTween(arg, arg2) {
  var value = "attr." + arg;
  if (arguments.length < 2) return (value = this.tween(value)) && value._value;
  if (arg2 == null) return this.tween(value, null);
  if (typeof arg2 != "function") throw new Error();
  var value2 = fn_mi(arg);
  return this.tween(value, (value2.local ? fn_bv : fn_Sv)(value2, arg2));
}

function fn_Sv2(arg, arg2) {
  return function () {
    fn_Br(this, arg).delay = +arg2.apply(this, arguments);
  };
}

function fn_kv(arg, delay3) {
  return delay3 = +delay3, function () {
    fn_Br(this, arg).delay = delay3;
  };
}

function delay(arg) {
  var _id = this._id;
  return arguments.length ? this.each((typeof arg == "function" ? fn_Sv2 : fn_kv)(_id, arg)) : fn_dt(this.node(), _id).delay;
}

function fn_Ev2(arg, arg2) {
  return function () {
    fn_wt(this, arg).duration = +arg2.apply(this, arguments);
  };
}

function fn_Nv2(arg, duration3) {
  return duration3 = +duration3, function () {
    fn_wt(this, arg).duration = duration3;
  };
}

function duration(arg) {
  var _id = this._id;
  return arguments.length ? this.each((typeof arg == "function" ? fn_Ev2 : fn_Nv2)(_id, arg)) : fn_dt(this.node(), _id).duration;
}

function fn_Mv2(arg, ease5) {
  if (typeof ease5 != "function") throw new Error();
  return function () {
    fn_wt(this, arg).ease = ease5;
  };
}

function ease(arg) {
  var _id = this._id;
  return arguments.length ? this.each(fn_Mv2(_id, arg)) : fn_dt(this.node(), _id).ease;
}

function fn_Pv2(arg, arg2) {
  return function () {
    var ease5 = arg2.apply(this, arguments);
    if (typeof ease5 != "function") throw new Error();
    fn_wt(this, arg).ease = ease5;
  };
}

function easeVarying(arg) {
  if (typeof arg != "function") throw new Error();
  return this.each(fn_Pv2(this._id, arg));
}

function filter3(arg) {
  typeof arg != "function" && (arg = fn_ml(arg));
  for (var _groups = this._groups, length = _groups.length, array = new Array(length), count = 0; count < length; ++count) for (var value = _groups[count], length2 = value.length, value2 = array[count] = [], value3, count2 = 0; count2 < length2; ++count2) (value3 = value[count2]) && arg.call(value3, value3.__data__, count2, value) && value2.push(value3);
  return new constructor6(array, this._parents, this._name, this._id);
}

function merge2(arg) {
  if (arg._id !== this._id) throw new Error();
  for (var _groups = this._groups, _groups2 = arg._groups, length = _groups.length, length2 = _groups2.length, value = Math.min(length, length2), array = new Array(length), count = 0; count < value; ++count) for (var value2 = _groups[count], value3 = _groups2[count], length3 = value2.length, value4 = array[count] = new Array(length3), value5, count2 = 0; count2 < length3; ++count2) (value5 = value2[count2] || value3[count2]) && (value4[count2] = value5);
  for (; count < length; ++count) array[count] = _groups[count];
  return new constructor6(array, this._parents, this._name, this._id);
}

function fn_Ov2(arg) {
  return (arg + "").trim().split(/^|\s+/).every(function (item) {
    var value = item.indexOf(".");
    return value >= 0 && (item = item.slice(0, value)), !item || item === "start";
  });
}

function fn_Rv(arg, arg2, arg3) {
  var value,
    on7,
    value2 = fn_Ov2(arg2) ? fn_Br : fn_wt;
  return function () {
    var value3 = value2(this, arg),
      on8 = value3.on;
    on8 !== value && (on7 = (value = on8).copy()).on(arg2, arg3), value3.on = on7;
  };
}

function on3(arg, arg2) {
  var _id = this._id;
  return arguments.length < 2 ? fn_dt(this.node(), _id).on.on(arg) : this.each(fn_Rv(_id, arg, arg2));
}

function fn_Fv2(arg) {
  return function () {
    var parentNode = this.parentNode;
    for (var value in this.__transition) if (+value !== arg) return;
    parentNode && parentNode.removeChild(this);
  };
}

function remove2() {
  return this.on("end.remove", fn_Fv2(this._id));
}

function select2(arg) {
  var _name = this._name,
    _id = this._id;
  typeof arg != "function" && (arg = fn_Dr(arg));
  for (var _groups = this._groups, length = _groups.length, array = new Array(length), count = 0; count < length; ++count) for (var value = _groups[count], length2 = value.length, value2 = array[count] = new Array(length2), value3, value4, count2 = 0; count2 < length2; ++count2) (value3 = value[count2]) && (value4 = arg.call(value3, value3.__data__, count2, value)) && ("__data__" in value3 && (value4.__data__ = value3.__data__), value2[count2] = value4, fn_yi(value2[count2], _name, _id, count2, value2, fn_dt(value3, _id)));
  return new constructor6(array, this._parents, _name, _id);
}

function selectAll2(arg) {
  var _name = this._name,
    _id = this._id;
  typeof arg != "function" && (arg = fn_vl(arg));
  for (var _groups = this._groups, length = _groups.length, list = [], list2 = [], count = 0; count < length; ++count) for (var value = _groups[count], length2 = value.length, value2, count2 = 0; count2 < length2; ++count2) if (value2 = value[count2]) {
    for (var value3 = arg.call(value2, value2.__data__, count2, value), value4, value5 = fn_dt(value2, _id), count3 = 0, length3 = value3.length; count3 < length3; ++count3) (value4 = value3[count3]) && fn_yi(value4, _name, _id, count3, value3, value5);
    list.push(value3), list2.push(value2);
  }
  return new constructor6(list, list2, _name, _id);
}

var constructor5 = fn_co.prototype.constructor;

function selection2() {
  return new constructor5(this._groups, this._parents);
}

function fn_Uv2(arg, arg2) {
  var value, value2, value3;
  return function () {
    var value4 = fn_bn(this, arg),
      value5 = (this.style.removeProperty(arg), fn_bn(this, arg));
    return value4 === value5 ? null : value4 === value && value5 === value2 ? value3 : value3 = arg2(value = value4, value2 = value5);
  };
}

function fn_Fl(arg) {
  return function () {
    this.style.removeProperty(arg);
  };
}

function fn_Xv(arg, arg2, arg3) {
  var value,
    value2 = arg3 + "",
    value3;
  return function () {
    var value4 = fn_bn(this, arg);
    return value4 === value2 ? null : value4 === value ? value3 : value3 = arg2(value = value4, arg3);
  };
}

function fn_Wv2(arg, arg2, arg3) {
  var value, value2, value3;
  return function () {
    var value4 = fn_bn(this, arg),
      value5 = arg3(this),
      value6 = value5 + "";
    return value5 == null && (value6 = value5 = (this.style.removeProperty(arg), fn_bn(this, arg))), value4 === value6 ? null : value4 === value && value6 === value2 ? value3 : (value2 = value6, value3 = arg2(value = value4, value5));
  };
}

function fn_qv(arg, arg2) {
  var value,
    on7,
    value2,
    value3 = "style." + arg2,
    value4 = "end." + value3,
    value5;
  return function () {
    var value6 = fn_wt(this, arg),
      on8 = value6.on,
      value7 = value6.value[value3] == null ? value5 || (value5 = fn_Fl(arg2)) : void 0;
    (on8 !== value || value2 !== value7) && (on7 = (value = on8).copy()).on(value4, value2 = value7), value6.on = on7;
  };
}

function fn_Kv2(arg, arg2, arg3) {
  var value = (arg += "") == "transform" ? const_Zp : fn_Bl2;
  return arg2 == null ? this.styleTween(arg, fn_Uv2(arg, value)).on("end.style." + arg, fn_Fl(arg)) : typeof arg2 == "function" ? this.styleTween(arg, fn_Wv2(arg, value, fn_Fr(this, "style." + arg, arg2))).each(fn_qv(this._id, arg)) : this.styleTween(arg, fn_Xv(arg, value, arg2), arg3).on("end.style." + arg, null);
}

function fn_Zv(arg, arg2, arg3) {
  return function (arg4) {
    this.style.setProperty(arg, arg2.call(this, arg4), arg3);
  };
}

function fn_jv(arg, _value, arg2) {
  var value, value2;
  function fn() {
    var value3 = _value.apply(this, arguments);
    return value3 !== value2 && (value = (value2 = value3) && fn_Zv(arg, value3, arg2)), value;
  }
  return fn._value = _value, fn;
}

function styleTween(arg, arg2, arg3) {
  var value = "style." + (arg += "");
  if (arguments.length < 2) return (value = this.tween(value)) && value._value;
  if (arg2 == null) return this.tween(value, null);
  if (typeof arg2 != "function") throw new Error();
  return this.tween(value, fn_jv(arg, arg2, arg3 ?? ""));
}

function fn_Qv2(textContent) {
  return function () {
    this.textContent = textContent;
  };
}

function fn_em(arg) {
  return function () {
    var value = arg(this);
    this.textContent = value ?? "";
  };
}

function fn_tm(arg) {
  return this.tween("text", typeof arg == "function" ? fn_em(fn_Fr(this, "text", arg)) : fn_Qv2(arg == null ? "" : arg + ""));
}

function fn_nm(arg) {
  return function (arg2) {
    this.textContent = arg.call(this, arg2);
  };
}

function fn_om(_value) {
  var value, value2;
  function fn() {
    var value3 = _value.apply(this, arguments);
    return value3 !== value2 && (value = (value2 = value3) && fn_nm(value3)), value;
  }
  return fn._value = _value, fn;
}

function textTween(arg) {
  var value = "text";
  if (arguments.length < 1) return (value = this.tween(value)) && value._value;
  if (arg == null) return this.tween(value, null);
  if (typeof arg != "function") throw new Error();
  return this.tween(value, fn_om(arg));
}

function transition() {
  for (var _name = this._name, _id = this._id, value = fn_Vl2(), _groups = this._groups, length = _groups.length, count = 0; count < length; ++count) for (var value2 = _groups[count], length2 = value2.length, value3, count2 = 0; count2 < length2; ++count2) if (value3 = value2[count2]) {
    var value4 = fn_dt(value3, _id);
    fn_yi(value3, _name, value, count2, value2, {
      time: value4.time + value4.delay + value4.duration,
      delay: 0,
      duration: value4.duration,
      ease: value4.ease
    });
  }
  return new constructor6(_groups, this._parents, _name, value);
}

function end() {
  var value,
    on7,
    value2 = this,
    _id = value2._id,
    value3 = value2.size();
  return new Promise(function (resolve, value4) {
    var value5 = {
        value: value4
      },
      value6 = {
        value: function () {
          --value3 === 0 && resolve();
        }
      };
    value2.each(function () {
      var value7 = fn_wt(this, _id),
        on8 = value7.on;
      on8 !== value && (on7 = (value = on8).copy(), on7._.cancel.push(value5), on7._.interrupt.push(value5), on7._.end.push(value6)), value7.on = on7;
    }), value3 === 0 && resolve();
  });
}

var const_am = 0;

function constructor6(_groups, _parents, _name, _id) {
  this._groups = _groups, this._parents = _parents, this._name = _name, this._id = _id;
}

function fn_Vl2() {
  return ++const_am;
}

var prototype = fn_co.prototype;

constructor6.prototype = {
  constructor: constructor6,
  select: select2,
  selectAll: selectAll2,
  selectChild: prototype.selectChild,
  selectChildren: prototype.selectChildren,
  filter: filter3,
  merge: merge2,
  selection: selection2,
  transition,
  call: prototype.call,
  nodes: prototype.nodes,
  node: prototype.node,
  size: prototype.size,
  empty: prototype.empty,
  each: prototype.each,
  on: on3,
  attr: attr2,
  attrTween,
  style: fn_Kv2,
  styleTween,
  text: fn_tm,
  textTween,
  remove: remove2,
  tween: tween2,
  delay,
  duration,
  ease,
  easeVarying,
  end,
  [Symbol.iterator]: prototype[Symbol.iterator]
};

function ease2(arg) {
  return ((arg *= 2) <= 1 ? arg * arg * arg : (arg -= 2) * arg * arg + 2) / 2;
}

var const_um = {
  time: null,
  delay: 0,
  duration: 250,
  ease: ease2
};

function fn_cm(parentNode, arg) {
  for (var __transition; !(__transition = parentNode.__transition) || !(__transition = __transition[arg]);) if (!(parentNode = parentNode.parentNode)) throw new Error(`transition ${arg} not found`);
  return __transition;
}

function fn_dm(_name) {
  var _id, value;
  _name instanceof constructor6 ? (_id = _name._id, _name = _name._name) : (_id = fn_Vl2(), (value = const_um).time = fn_Rr(), _name = _name == null ? null : _name + "");
  for (var _groups = this._groups, length = _groups.length, count = 0; count < length; ++count) for (var value2 = _groups[count], length2 = value2.length, value3, count2 = 0; count2 < length2; ++count2) (value3 = value2[count2]) && fn_yi(value3, _name, _id, count2, value2, value || fn_cm(value3, _id));
  return new constructor6(_groups, this._parents, _name, _id);
}

fn_co.prototype.interrupt = fn_lv, fn_co.prototype.transition = fn_dm;

const fn_ko2 = arg => () => arg;

function fn_fm(value, {
  sourceEvent,
  target,
  transform,
  dispatch: dispatch3
}) {
  Object.defineProperties(this, {
    type: {
      value,
      enumerable: !0,
      configurable: !0
    },
    sourceEvent: {
      value: sourceEvent,
      enumerable: !0,
      configurable: !0
    },
    target: {
      value: target,
      enumerable: !0,
      configurable: !0
    },
    transform: {
      value: transform,
      enumerable: !0,
      configurable: !0
    },
    _: {
      value: dispatch3
    }
  });
}

function constructor7(arg, arg2, arg3) {
  this.k = arg, this.x = arg2, this.y = arg3;
}

constructor7.prototype = {
  constructor: constructor7,
  scale: function (arg) {
    return arg === 1 ? this : new constructor7(this.k * arg, this.x, this.y);
  },
  translate: function (arg, arg2) {
    return arg === 0 & arg2 === 0 ? this : new constructor7(this.k, this.x + this.k * arg, this.y + this.k * arg2);
  },
  apply: function (arg) {
    return [arg[0] * this.k + this.x, arg[1] * this.k + this.y];
  },
  applyX: function (arg) {
    return arg * this.k + this.x;
  },
  applyY: function (arg) {
    return arg * this.k + this.y;
  },
  invert: function (arg) {
    return [(arg[0] - this.x) / this.k, (arg[1] - this.y) / this.k];
  },
  invertX: function (arg) {
    return (arg - this.x) / this.k;
  },
  invertY: function (arg) {
    return (arg - this.y) / this.k;
  },
  rescaleX: function (arg) {
    return arg.copy().domain(arg.range().map(this.invertX, this).map(arg.invert, arg));
  },
  rescaleY: function (arg) {
    return arg.copy().domain(arg.range().map(this.invertY, this).map(arg.invert, arg));
  },
  toString: function () {
    return "translate(" + this.x + "," + this.y + ") scale(" + this.k + ")";
  }
};

var const_xn = new constructor7(1, 0, 0);

constructor7.prototype;

function fn_Fi(arg) {
  arg.stopImmediatePropagation();
}

function fn_Tn2(arg) {
  arg.preventDefault(), arg.stopImmediatePropagation();
}

function fn_hm(arg) {
  return (!arg.ctrlKey || arg.type === "wheel") && !arg.button;
}

function fn_pm() {
  var ownerSVGElement = this;
  return ownerSVGElement instanceof SVGElement ? (ownerSVGElement = ownerSVGElement.ownerSVGElement || ownerSVGElement, ownerSVGElement.hasAttribute("viewBox") ? (ownerSVGElement = ownerSVGElement.viewBox.baseVal, [[ownerSVGElement.x, ownerSVGElement.y], [ownerSVGElement.x + ownerSVGElement.width, ownerSVGElement.y + ownerSVGElement.height]]) : [[0, 0], [ownerSVGElement.width.baseVal.value, ownerSVGElement.height.baseVal.value]]) : [[0, 0], [ownerSVGElement.clientWidth, ownerSVGElement.clientHeight]];
}

function fn_qs() {
  return this.__zoom || const_xn;
}

function fn_vm(arg) {
  return -arg.deltaY * (arg.deltaMode === 1 ? .05 : arg.deltaMode ? 1 : .002) * (arg.ctrlKey ? 10 : 1);
}

function fn_mm() {
  return navigator.maxTouchPoints || "ontouchstart" in this;
}

function fn_gm(arg, arg2, arg3) {
  var value = arg.invertX(arg2[0][0]) - arg3[0][0],
    value2 = arg.invertX(arg2[1][0]) - arg3[1][0],
    value3 = arg.invertY(arg2[0][1]) - arg3[0][1],
    value4 = arg.invertY(arg2[1][1]) - arg3[1][1];
  return arg.translate(value2 > value ? (value + value2) / 2 : Math.min(0, value) || Math.max(0, value2), value4 > value3 ? (value3 + value4) / 2 : Math.min(0, value3) || Math.max(0, value4));
}

function fn_wheelZoom() {
  var value = fn_hm,
    value2 = fn_pm,
    value3 = fn_gm,
    value4 = fn_vm,
    value5 = fn_mm,
    list = [0, 1 / 0],
    list2 = [[-1 / 0, -1 / 0], [1 / 0, 1 / 0]],
    count = 250,
    value6 = const_Bo,
    dispatch3 = fn_vi("start", "zoom", "end"),
    value7,
    value8,
    value9,
    count2 = 500,
    count3 = 150,
    count4 = 0,
    count5 = 10;
  function target(arg) {
    arg.property("__zoom", fn_qs).on("wheel.zoom", fn7, {
      passive: !1
    }).on("mousedown.zoom", fn8).on("dblclick.zoom", fn9).filter(value5).on("touchstart.zoom", fn10).on("touchmove.zoom", fn11).on("touchend.zoom touchcancel.zoom", fn12).style("-webkit-tap-highlight-color", "rgba(0,0,0,0)");
  }
  target.transform = function (arg, arg2, arg3, arg4) {
    var value10 = arg.selection ? arg.selection() : arg;
    value10.property("__zoom", fn_qs), arg !== value10 ? fn4(arg, arg2, arg3, arg4) : value10.interrupt().each(function () {
      fn5(this, arguments).event(arg4).start().zoom(null, typeof arg2 == "function" ? arg2.apply(this, arguments) : arg2).end();
    });
  }, target.scaleBy = function (arg, arg2, arg3, arg4) {
    target.scaleTo(arg, function () {
      var value10 = this.__zoom.k,
        value11 = typeof arg2 == "function" ? arg2.apply(this, arguments) : arg2;
      return value10 * value11;
    }, arg3, arg4);
  }, target.scaleTo = function (arg, arg2, arg3, arg4) {
    target.transform(arg, function () {
      var value10 = value2.apply(this, arguments),
        __zoom = this.__zoom,
        value11 = arg3 == null ? fn3(value10) : typeof arg3 == "function" ? arg3.apply(this, arguments) : arg3,
        value12 = __zoom.invert(value11),
        value13 = typeof arg2 == "function" ? arg2.apply(this, arguments) : arg2;
      return value3(fn2(fn(__zoom, value13), value11, value12), value10, list2);
    }, arg3, arg4);
  }, target.translateBy = function (arg, arg2, arg3, arg4) {
    target.transform(arg, function () {
      return value3(this.__zoom.translate(typeof arg2 == "function" ? arg2.apply(this, arguments) : arg2, typeof arg3 == "function" ? arg3.apply(this, arguments) : arg3), value2.apply(this, arguments), list2);
    }, null, arg4);
  }, target.translateTo = function (arg, arg2, arg3, arg4, arg5) {
    target.transform(arg, function () {
      var value10 = value2.apply(this, arguments),
        __zoom = this.__zoom,
        value11 = arg4 == null ? fn3(value10) : typeof arg4 == "function" ? arg4.apply(this, arguments) : arg4;
      return value3(const_xn.translate(value11[0], value11[1]).scale(__zoom.k).translate(typeof arg2 == "function" ? -arg2.apply(this, arguments) : -arg2, typeof arg3 == "function" ? -arg3.apply(this, arguments) : -arg3), value10, list2);
    }, arg4, arg5);
  };
  function fn(arg, arg2) {
    return arg2 = Math.max(list[0], Math.min(list[1], arg2)), arg2 === arg.k ? arg : new constructor7(arg2, arg.x, arg.y);
  }
  function fn2(arg, arg2, arg3) {
    var value10 = arg2[0] - arg3[0] * arg.k,
      value11 = arg2[1] - arg3[1] * arg.k;
    return value10 === arg.x && value11 === arg.y ? arg : new constructor7(arg.k, value10, value11);
  }
  function fn3(arg) {
    return [(+arg[0][0] + +arg[1][0]) / 2, (+arg[0][1] + +arg[1][1]) / 2];
  }
  function fn4(arg, arg2, arg3, arg4) {
    arg.on("start.zoom", function () {
      fn5(this, arguments).event(arg4).start();
    }).on("interrupt.zoom end.zoom", function () {
      fn5(this, arguments).event(arg4).end();
    }).tween("zoom", function () {
      var value10 = this,
        value11 = arguments,
        value12 = fn5(value10, value11).event(arg4),
        value13 = value2.apply(value10, value11),
        value14 = arg3 == null ? fn3(value13) : typeof arg3 == "function" ? arg3.apply(value10, value11) : arg3,
        value15 = Math.max(value13[1][0] - value13[0][0], value13[1][1] - value13[0][1]),
        __zoom = value10.__zoom,
        value16 = typeof arg2 == "function" ? arg2.apply(value10, value11) : arg2,
        value17 = value6(__zoom.invert(value14).concat(value15 / __zoom.k), value16.invert(value14).concat(value15 / value16.k));
      return function (arg5) {
        if (arg5 === 1) arg5 = value16;else {
          var value18 = value17(arg5),
            value19 = value15 / value18[2];
          arg5 = new constructor7(value19, value14[0] - value18[0] * value19, value14[1] - value18[1] * value19);
        }
        value12.zoom(null, arg5);
      };
    });
  }
  function fn5(arg, arg2, arg3) {
    return !arg3 && arg.__zooming || new fn6(arg, arg2);
  }
  function fn6(that, args) {
    this.that = that, this.args = args, this.active = 0, this.sourceEvent = null, this.extent = value2.apply(that, args), this.taps = 0;
  }
  fn6.prototype = {
    event: function (sourceEvent) {
      return sourceEvent && (this.sourceEvent = sourceEvent), this;
    },
    start: function () {
      return ++this.active === 1 && (this.that.__zooming = this, this.emit("start")), this;
    },
    zoom: function (arg, __zoom) {
      return this.mouse && arg !== "mouse" && (this.mouse[1] = __zoom.invert(this.mouse[0])), this.touch0 && arg !== "touch" && (this.touch0[1] = __zoom.invert(this.touch0[0])), this.touch1 && arg !== "touch" && (this.touch1[1] = __zoom.invert(this.touch1[0])), this.that.__zoom = __zoom, this.emit("zoom"), this;
    },
    end: function () {
      return --this.active === 0 && (delete this.that.__zooming, this.emit("end")), this;
    },
    emit: function (arg) {
      var value10 = fn_at(this.that).datum();
      dispatch3.call(arg, this.that, new fn_fm(arg, {
        sourceEvent: this.sourceEvent,
        target,
        transform: this.that.__zoom,
        dispatch: dispatch3
      }), value10);
    }
  };
  function fn7(arg, ...arg2) {
    if (!value.apply(this, arguments)) return;
    var value10 = fn5(this, arg2).event(arg),
      __zoom = this.__zoom,
      value11 = Math.max(list[0], Math.min(list[1], __zoom.k * Math.pow(2, value4.apply(this, arguments)))),
      value12 = fn_pt(arg);
    if (value10.wheel) (value10.mouse[0][0] !== value12[0] || value10.mouse[0][1] !== value12[1]) && (value10.mouse[1] = __zoom.invert(value10.mouse[0] = value12)), clearTimeout(value10.wheel);else {
      if (__zoom.k === value11) return;
      value10.mouse = [value12, __zoom.invert(value12)], fn_Lo(this), value10.start();
    }
    fn_Tn2(arg), value10.wheel = setTimeout(fn13, count3), value10.zoom("mouse", value3(fn2(fn(__zoom, value11), value10.mouse[0], value10.mouse[1]), value10.extent, list2));
    function fn13() {
      value10.wheel = null, value10.end();
    }
  }
  function fn8(arg, ...arg2) {
    if (value9 || !value.apply(this, arguments)) return;
    var currentTarget = arg.currentTarget,
      value10 = fn5(this, arg2, !0).event(arg),
      value11 = fn_at(arg.view).on("mousemove.zoom", fn13, !0).on("mouseup.zoom", fn14, !0),
      value12 = fn_pt(arg, currentTarget),
      clientX = arg.clientX,
      clientY = arg.clientY;
    fn_dragstartDrag(arg.view), fn_Fi(arg), value10.mouse = [value12, this.__zoom.invert(value12)], fn_Lo(this), value10.start();
    function fn13(arg3) {
      if (fn_Tn2(arg3), !value10.moved) {
        var value13 = arg3.clientX - clientX,
          value14 = arg3.clientY - clientY;
        value10.moved = value13 * value13 + value14 * value14 > count4;
      }
      value10.event(arg3).zoom("mouse", value3(fn2(value10.that.__zoom, value10.mouse[0] = fn_pt(arg3, currentTarget), value10.mouse[1]), value10.extent, list2));
    }
    function fn14(arg3) {
      value11.on("mousemove.zoom mouseup.zoom", null), fn_dragstartDrag2(arg3.view, value10.moved), fn_Tn2(arg3), value10.event(arg3).end();
    }
  }
  function fn9(arg, ...arg2) {
    if (value.apply(this, arguments)) {
      var __zoom = this.__zoom,
        value10 = fn_pt(arg.changedTouches ? arg.changedTouches[0] : arg, this),
        value11 = __zoom.invert(value10),
        value12 = __zoom.k * (arg.shiftKey ? .5 : 2),
        value13 = value3(fn2(fn(__zoom, value12), value10, value11), value2.apply(this, arg2), list2);
      fn_Tn2(arg), count > 0 ? fn_at(this).transition().duration(count).call(fn4, value13, value10, arg) : fn_at(this).call(target.transform, value13, value10, arg);
    }
  }
  function fn10(arg, ...arg2) {
    if (value.apply(this, arguments)) {
      var touches = arg.touches,
        length = touches.length,
        value10 = fn5(this, arg2, arg.changedTouches.length === length).event(arg),
        value11,
        value12,
        value13,
        touch1;
      for (fn_Fi(arg), value12 = 0; value12 < length; ++value12) value13 = touches[value12], touch1 = fn_pt(value13, this), touch1 = [touch1, this.__zoom.invert(touch1), value13.identifier], value10.touch0 ? !value10.touch1 && value10.touch0[2] !== touch1[2] && (value10.touch1 = touch1, value10.taps = 0) : (value10.touch0 = touch1, value11 = !0, value10.taps = 1 + !!value7);
      value7 && (value7 = clearTimeout(value7)), value11 && (value10.taps < 2 && (value8 = touch1[0], value7 = setTimeout(function () {
        value7 = null;
      }, count2)), fn_Lo(this), value10.start());
    }
  }
  function fn11(arg, ...arg2) {
    if (this.__zooming) {
      var value10 = fn5(this, arg2).event(arg),
        changedTouches = arg.changedTouches,
        length = changedTouches.length,
        value11,
        __zoom,
        value12,
        value13;
      for (fn_Tn2(arg), value11 = 0; value11 < length; ++value11) __zoom = changedTouches[value11], value12 = fn_pt(__zoom, this), value10.touch0 && value10.touch0[2] === __zoom.identifier ? value10.touch0[0] = value12 : value10.touch1 && value10.touch1[2] === __zoom.identifier && (value10.touch1[0] = value12);
      if (__zoom = value10.that.__zoom, value10.touch1) {
        var value14 = value10.touch0[0],
          value15 = value10.touch0[1],
          value16 = value10.touch1[0],
          value17 = value10.touch1[1],
          value18 = (value18 = value16[0] - value14[0]) * value18 + (value18 = value16[1] - value14[1]) * value18,
          value19 = (value19 = value17[0] - value15[0]) * value19 + (value19 = value17[1] - value15[1]) * value19;
        __zoom = fn(__zoom, Math.sqrt(value18 / value19)), value12 = [(value14[0] + value16[0]) / 2, (value14[1] + value16[1]) / 2], value13 = [(value15[0] + value17[0]) / 2, (value15[1] + value17[1]) / 2];
      } else if (value10.touch0) value12 = value10.touch0[0], value13 = value10.touch0[1];else return;
      value10.zoom("touch", value3(fn2(__zoom, value12, value13), value10.extent, list2));
    }
  }
  function fn12(arg, ...arg2) {
    if (this.__zooming) {
      var value10 = fn5(this, arg2).event(arg),
        changedTouches = arg.changedTouches,
        length = changedTouches.length,
        value11,
        value12;
      for (fn_Fi(arg), value9 && clearTimeout(value9), value9 = setTimeout(function () {
        value9 = null;
      }, count2), value11 = 0; value11 < length; ++value11) value12 = changedTouches[value11], value10.touch0 && value10.touch0[2] === value12.identifier ? delete value10.touch0 : value10.touch1 && value10.touch1[2] === value12.identifier && delete value10.touch1;
      if (value10.touch1 && !value10.touch0 && (value10.touch0 = value10.touch1, delete value10.touch1), value10.touch0) value10.touch0[1] = this.__zoom.invert(value10.touch0[0]);else if (value10.end(), value10.taps === 2 && (value12 = fn_pt(value12, this), Math.hypot(value8[0] - value12[0], value8[1] - value12[1]) < count5)) {
        var value13 = fn_at(this).on("dblclick.zoom");
        value13 && value13.apply(this, arguments);
      }
    }
  }
  return target.wheelDelta = function (arg) {
    return arguments.length ? (value4 = typeof arg == "function" ? arg : fn_ko2(+arg), target) : value4;
  }, target.filter = function (arg) {
    return arguments.length ? (value = typeof arg == "function" ? arg : fn_ko2(!!arg), target) : value;
  }, target.touchable = function (arg) {
    return arguments.length ? (value5 = typeof arg == "function" ? arg : fn_ko2(!!arg), target) : value5;
  }, target.extent = function (arg) {
    return arguments.length ? (value2 = typeof arg == "function" ? arg : fn_ko2([[+arg[0][0], +arg[0][1]], [+arg[1][0], +arg[1][1]]]), target) : value2;
  }, target.scaleExtent = function (arg) {
    return arguments.length ? (list[0] = +arg[0], list[1] = +arg[1], target) : [list[0], list[1]];
  }, target.translateExtent = function (arg) {
    return arguments.length ? (list2[0][0] = +arg[0][0], list2[1][0] = +arg[1][0], list2[0][1] = +arg[0][1], list2[1][1] = +arg[1][1], target) : [[list2[0][0], list2[0][1]], [list2[1][0], list2[1][1]]];
  }, target.constrain = function (arg) {
    return arguments.length ? (value3 = arg, target) : value3;
  }, target.duration = function (arg) {
    return arguments.length ? (count = +arg, target) : count;
  }, target.interpolate = function (arg) {
    return arguments.length ? (value6 = arg, target) : value6;
  }, target.on = function () {
    var value10 = dispatch3.on.apply(dispatch3, arguments);
    return value10 === dispatch3 ? target : value10;
  }, target.clickDistance = function (arg) {
    return arguments.length ? (count4 = (arg = +arg) * arg, target) : Math.sqrt(count4);
  }, target.tapDistance = function (arg) {
    return arguments.length ? (count5 = +arg, target) : count5;
  }, target;
}

export var const_ge = (arg => (arg.Left = "left", arg.Top = "top", arg.Right = "right", arg.Bottom = "bottom", arg))(const_ge || {});

var const_Vr = (arg => (arg.Partial = "partial", arg.Full = "full", arg))(const_Vr || {});

var const_Kt = (arg => (arg.Bezier = "default", arg.SimpleBezier = "simple-bezier", arg.Straight = "straight", arg.Step = "step", arg.SmoothStep = "smoothstep", arg))(const_Kt || {});

var const_Yt = (arg => (arg.Strict = "strict", arg.Loose = "loose", arg))(const_Yt || {});

var const_cr = (arg => (arg.Arrow = "arrow", arg.ArrowClosed = "arrowclosed", arg))(const_cr || {});

var const_Hn = (arg => (arg.Free = "free", arg.Vertical = "vertical", arg.Horizontal = "horizontal", arg))(const_Hn || {});

var const_Ll = (arg => (arg.TopLeft = "top-left", arg.TopCenter = "top-center", arg.TopRight = "top-right", arg.BottomLeft = "bottom-left", arg.BottomCenter = "bottom-center", arg.BottomRight = "bottom-right", arg))(const_Ll || {});

const const__m = ["INPUT", "SELECT", "TEXTAREA"];

const const_wm = typeof document < "u" ? document : null;

function fn_dr2(arg) {
  var composedPath, value;
  const value2 = ((value = (composedPath = arg.composedPath) == null ? void 0 : composedPath.call(arg)) == null ? void 0 : value[0]) || arg.target,
    value3 = typeof value2?.hasAttribute == "function" ? value2.hasAttribute("contenteditable") : !1,
    value4 = typeof value2?.closest == "function" ? value2.closest(".nokey") : null;
  return const__m.includes(value2?.nodeName) || value3 || !!value4;
}

function fn_bm(arg) {
  return arg.ctrlKey || arg.metaKey || arg.shiftKey || arg.altKey;
}

function fn_Ks(arg, arg2, arg3, arg4) {
  const value = arg2.replace("+", `
`).replace(`

`, `
+`).split(`
`).map(item => item.trim().toLowerCase());
  if (value.length === 1) return arg.toLowerCase() === arg2.toLowerCase();
  arg4 || arg3.add(arg.toLowerCase());
  const value2 = value.every((item, index) => arg3.has(item) && Array.from(arg3.values())[index] === value[index]);
  return arg4 && arg3.delete(arg.toLowerCase()), value2;
}

function fn_Sm(arg, arg2) {
  return arg3 => {
    if (!arg3.code && !arg3.key) return !1;
    const value = fn_xm(arg3.code, arg);
    return Array.isArray(arg) ? arg.some(item => fn_Ks(arg3[value], item, arg2, arg3.type === "keyup")) : fn_Ks(arg3[value], arg, arg2, arg3.type === "keyup");
  };
}

function fn_xm(arg, arg2) {
  return arg2.includes(arg) ? "code" : "key";
}

function fn_Gn(arg, arg2) {
  const target = computed(() => toValue(arg2?.target) ?? const_wm),
    state5 = shallowRef(toValue(arg) === !0);
  let value = !1;
  const set = new Set();
  let value2 = fn2(toValue(arg));
  watch(() => toValue(arg), (arg3, arg4) => {
    typeof arg4 == "boolean" && typeof arg3 != "boolean" && fn(), value2 = fn2(arg3);
  }, {
    immediate: !0
  }), fn_hl(["blur", "contextmenu"], fn), fn_Ts((...arg3) => value2(...arg3), arg3 => {
    var composedPath, value3;
    const value4 = toValue(arg2?.actInsideInputWithModifier) ?? !0,
      value5 = toValue(arg2?.preventDefault) ?? !1;
    if (value = fn_bm(arg3), (!value || value && !value4) && fn_dr2(arg3)) return;
    const value6 = ((value3 = (composedPath = arg3.composedPath) == null ? void 0 : composedPath.call(arg3)) == null ? void 0 : value3[0]) || arg3.target,
      value7 = value6?.nodeName === "BUTTON" || value6?.nodeName === "A";
    !value5 && (value || !value7) && arg3.preventDefault(), state5.value = !0;
  }, {
    eventName: "keydown",
    target
  }), fn_Ts((...arg3) => value2(...arg3), arg3 => {
    const value3 = toValue(arg2?.actInsideInputWithModifier) ?? !0;
    if (state5.value) {
      if ((!value || value && !value3) && fn_dr2(arg3)) return;
      value = !1, state5.value = !1;
    }
  }, {
    eventName: "keyup",
    target
  });
  function fn() {
    value = !1, set.clear(), state5.value = toValue(arg) === !0;
  }
  function fn2(value3) {
    return value3 === null ? (fn(), () => !1) : typeof value3 == "boolean" ? (fn(), state5.value = value3, () => !1) : Array.isArray(value3) || typeof value3 == "string" ? fn_Sm(value3, set) : value3;
  }
  return state5;
}

const vueFlowNodeDescText = "vue-flow__node-desc";

const vueFlowEdgeDescText = "vue-flow__edge-desc";

const vueFlowAriaLiveText = "vue-flow__aria-live";

const const_Yl = ["Enter", " ", "Escape"];

const const_yn = {
  ArrowUp: {
    x: 0,
    y: -1
  },
  ArrowDown: {
    x: 0,
    y: 1
  },
  ArrowLeft: {
    x: -1,
    y: 0
  },
  ArrowRight: {
    x: 1,
    y: 0
  }
};

function fn_oi2(arg) {
  return {
    ...(arg.computedPosition || {
      x: 0,
      y: 0
    }),
    width: arg.dimensions.width || 0,
    height: arg.dimensions.height || 0
  };
}

function fn_ii(arg, arg2) {
  const value = Math.max(0, Math.min(arg.x + arg.width, arg2.x + arg2.width) - Math.max(arg.x, arg2.x)),
    value2 = Math.max(0, Math.min(arg.y + arg.height, arg2.y + arg2.height) - Math.max(arg.y, arg2.y));
  return Math.ceil(value * value2);
}

function fn__i(arg) {
  return {
    width: arg.offsetWidth,
    height: arg.offsetHeight
  };
}

function fn_an(arg, arg2 = 0, arg3 = 1) {
  return Math.min(Math.max(arg, arg2), arg3);
}

function fn_Ul2(arg, arg2) {
  return {
    x: fn_an(arg.x, arg2[0][0], arg2[1][0]),
    y: fn_an(arg.y, arg2[0][1], arg2[1][1])
  };
}

function fn_Zs(arg) {
  const rootNode = arg.getRootNode();
  return "elementFromPoint" in rootNode ? rootNode : window.document;
}

function fn_Ut(arg) {
  return arg && typeof arg == "object" && "id" in arg && "source" in arg && "target" in arg;
}

function fn_nn(arg) {
  return arg && typeof arg == "object" && "id" in arg && "position" in arg && !fn_Ut(arg);
}

function fn_Rn2(arg) {
  return fn_nn(arg) && "computedPosition" in arg;
}

function fn_Co2(arg) {
  return !Number.isNaN(arg) && Number.isFinite(arg);
}

function fn_km(arg) {
  return fn_Co2(arg.width) && fn_Co2(arg.height) && fn_Co2(arg.x) && fn_Co2(arg.y);
}

function fn_Cm2(arg, arg2, parentNode) {
  const value = {
    id: arg.id.toString(),
    type: arg.type ?? "default",
    dimensions: markRaw({
      width: 0,
      height: 0
    }),
    computedPosition: markRaw({
      z: 0,
      ...arg.position
    }),
    handleBounds: {
      source: [],
      target: []
    },
    draggable: void 0,
    selectable: void 0,
    connectable: void 0,
    focusable: void 0,
    selected: !1,
    dragging: !1,
    resizing: !1,
    initialized: !1,
    isParent: !1,
    position: {
      x: 0,
      y: 0
    },
    data: fn_Ge(arg.data) ? arg.data : {},
    events: markRaw(fn_Ge(arg.events) ? arg.events : {})
  };
  return Object.assign(arg2 ?? value, arg, {
    id: arg.id.toString(),
    parentNode
  });
}

function fn_Xl2(arg, arg2, arg3) {
  var sourceHandle, targetHandle;
  const value = {
    id: arg.id.toString(),
    type: arg.type ?? arg2?.type ?? "default",
    source: arg.source.toString(),
    target: arg.target.toString(),
    sourceHandle: (sourceHandle = arg.sourceHandle) == null ? void 0 : sourceHandle.toString(),
    targetHandle: (targetHandle = arg.targetHandle) == null ? void 0 : targetHandle.toString(),
    updatable: arg.updatable ?? arg3?.updatable,
    selectable: arg.selectable ?? arg3?.selectable,
    focusable: arg.focusable ?? arg3?.focusable,
    data: fn_Ge(arg.data) ? arg.data : {},
    events: markRaw(fn_Ge(arg.events) ? arg.events : {}),
    label: arg.label ?? "",
    interactionWidth: arg.interactionWidth ?? arg3?.interactionWidth,
    ...(arg3 ?? {})
  };
  return Object.assign(arg2 ?? value, arg, {
    id: arg.id.toString()
  });
}

function fn_Wl2(arg, arg2, arg3, arg4) {
  const value = typeof arg == "string" ? arg : arg.id,
    set = new Set(),
    value2 = arg4 === "source" ? "target" : "source";
  for (const item of arg3) item[value2] === value && set.add(item[arg4]);
  return arg2.filter(item => set.has(item.id));
}

function fn_Em2(...arg) {
  if (arg.length === 3) {
    const [value4, value5, value6] = arg;
    return fn_Wl2(value4, value5, value6, "target");
  }
  const [value, value2] = arg,
    value3 = typeof value == "string" ? value : value.id;
  return value2.filter(item => fn_Ut(item) && item.source === value3).map(item => value2.find(item2 => fn_nn(item2) && item2.id === item.target));
}

function fn_Nm2(...arg) {
  if (arg.length === 3) {
    const [value4, value5, value6] = arg;
    return fn_Wl2(value4, value5, value6, "source");
  }
  const [value, value2] = arg,
    value3 = typeof value == "string" ? value : value.id;
  return value2.filter(item => fn_Ut(item) && item.target === value3).map(item => value2.find(item2 => fn_nn(item2) && item2.id === item.source));
}

function fn_ql({
  source: source2,
  sourceHandle,
  target,
  targetHandle
}) {
  return `vueflow__edge-${source2}${sourceHandle ?? ""}-${target}${targetHandle ?? ""}`;
}

function fn_Im(arg, arg2) {
  return arg2.some(item => fn_Ut(item) && item.source === arg.source && item.target === arg.target && (item.sourceHandle === arg.sourceHandle || !item.sourceHandle && !arg.sourceHandle) && (item.targetHandle === arg.targetHandle || !item.targetHandle && !arg.targetHandle));
}

function fn_Jn({
  x: arg,
  y: arg2
}, {
  x: arg3,
  y: arg4,
  zoom
}) {
  return {
    x: arg * zoom + arg3,
    y: arg2 * zoom + arg4
  };
}

function fn_Qn({
  x: arg,
  y: arg2
}, {
  x: arg3,
  y: arg4,
  zoom
}, arg5 = !1, arg6 = [1, 1]) {
  const value = {
    x: (arg - arg3) / zoom,
    y: (arg2 - arg4) / zoom
  };
  return arg5 ? fn_wi(value, arg6) : value;
}

function fn_Kl(arg, arg2) {
  return {
    x: Math.min(arg.x, arg2.x),
    y: Math.min(arg.y, arg2.y),
    x2: Math.max(arg.x2, arg2.x2),
    y2: Math.max(arg.y2, arg2.y2)
  };
}

function fn_ri2({
  x: arg,
  y: arg2,
  width: width2,
  height: height2
}) {
  return {
    x: arg,
    y: arg2,
    x2: arg + width2,
    y2: arg2 + height2
  };
}

function fn_Zl({
  x: arg,
  y: arg2,
  x2,
  y2
}) {
  return {
    x: arg,
    y: arg2,
    width: x2 - arg,
    height: y2 - arg2
  };
}

function fn_Mm2(arg, arg2) {
  return fn_Zl(fn_Kl(fn_ri2(arg), fn_ri2(arg2)));
}

function fn_Lr(arg) {
  let value = {
    x: Number.POSITIVE_INFINITY,
    y: Number.POSITIVE_INFINITY,
    x2: Number.NEGATIVE_INFINITY,
    y2: Number.NEGATIVE_INFINITY
  };
  for (let count = 0; count < arg.length; count++) {
    const value2 = arg[count];
    value = fn_Kl(value, fn_ri2({
      ...value2.computedPosition,
      ...value2.dimensions
    }));
  }
  return fn_Zl(value);
}

function fn_jl(arg, arg2, arg3 = {
  x: 0,
  y: 0,
  zoom: 1
}, arg4 = !1, arg5 = !1) {
  const value = {
      ...fn_Qn(arg2, arg3),
      width: arg2.width / arg3.zoom,
      height: arg2.height / arg3.zoom
    },
    list = [];
  for (const item of arg) {
    const {
        dimensions,
        selectable = !0,
        hidden = !1
      } = item,
      value2 = dimensions.width ?? item.width ?? null,
      value3 = dimensions.height ?? item.height ?? null;
    if (arg5 && !selectable || hidden) continue;
    const value4 = fn_ii(value, fn_oi2(item)),
      value5 = value2 === null || value3 === null,
      value6 = arg4 && value4 > 0,
      value7 = (value2 ?? 0) * (value3 ?? 0);
    (value5 || value6 || value4 >= value7 || item.dragging) && list.push(item);
  }
  return list;
}

function fn_Zt(arg, arg2) {
  const set = new Set();
  if (typeof arg == "string") set.add(arg);else if (arg.length >= 1) for (const item of arg) set.add(item.id);
  return arg2.filter(item => set.has(item.source) || set.has(item.target));
}

function fn_pn(arg, arg2) {
  if (typeof arg == "number") return Math.floor((arg2 - arg2 / (1 + arg)) * .5);
  if (typeof arg == "string" && arg.endsWith("px")) {
    const float = Number.parseFloat(arg);
    if (!Number.isNaN(float)) return Math.floor(float);
  }
  if (typeof arg == "string" && arg.endsWith("%")) {
    const float = Number.parseFloat(arg);
    if (!Number.isNaN(float)) return Math.floor(arg2 * float * .01);
  }
  return fn_ho(`The padding value "${arg}" is invalid. Please provide a number or a string with a valid unit (px or %).`), 0;
}

function fn_Tm2(arg, arg2, arg3) {
  if (typeof arg == "string" || typeof arg == "number") {
    const bottom = fn_pn(arg, arg3),
      right = fn_pn(arg, arg2);
    return {
      top: bottom,
      right,
      bottom,
      left: right,
      x: right * 2,
      y: bottom * 2
    };
  }
  if (typeof arg == "object") {
    const top = fn_pn(arg.top ?? arg.y ?? 0, arg3),
      bottom = fn_pn(arg.bottom ?? arg.y ?? 0, arg3),
      left = fn_pn(arg.left ?? arg.x ?? 0, arg2),
      right = fn_pn(arg.right ?? arg.x ?? 0, arg2);
    return {
      top,
      right,
      bottom,
      left,
      x: left + right,
      y: top + bottom
    };
  }
  return {
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    x: 0,
    y: 0
  };
}

function fn_Pm2(arg, arg2, arg3, zoom, arg4, arg5) {
  const {
      x: value,
      y: value2
    } = fn_Jn(arg, {
      x: arg2,
      y: arg3,
      zoom
    }),
    {
      x: value3,
      y: value4
    } = fn_Jn({
      x: arg.x + arg.width,
      y: arg.y + arg.height
    }, {
      x: arg2,
      y: arg3,
      zoom
    }),
    value5 = arg4 - value3,
    value6 = arg5 - value4;
  return {
    left: Math.floor(value),
    top: Math.floor(value2),
    right: Math.floor(value5),
    bottom: Math.floor(value6)
  };
}

function fn_js(arg, arg2, arg3, arg4, arg5, arg6 = .1) {
  const value = fn_Tm2(arg6, arg2, arg3),
    value2 = (arg2 - value.x) / arg.width,
    value3 = (arg3 - value.y) / arg.height,
    value4 = Math.min(value2, value3),
    zoom = fn_an(value4, arg4, arg5),
    value5 = arg.x + arg.width / 2,
    value6 = arg.y + arg.height / 2,
    value7 = arg2 / 2 - value5 * zoom,
    value8 = arg3 / 2 - value6 * zoom,
    value9 = fn_Pm2(arg, value7, value8, zoom, arg2, arg3),
    value10 = {
      left: Math.min(value9.left - value.left, 0),
      top: Math.min(value9.top - value.top, 0),
      right: Math.min(value9.right - value.right, 0),
      bottom: Math.min(value9.bottom - value.bottom, 0)
    };
  return {
    x: value7 - value10.left + value10.right,
    y: value8 - value10.top + value10.bottom,
    zoom
  };
}

function fn_Dm2(arg, arg2) {
  return {
    x: arg2.x + arg.x,
    y: arg2.y + arg.y,
    z: (arg.z > arg2.z ? arg.z : arg2.z) + 1
  };
}

function fn_Jl2(arg, arg2) {
  if (!arg.parentNode) return !1;
  const value = arg2.get(arg.parentNode);
  return value ? value.selected ? !0 : fn_Jl2(value, arg2) : !1;
}

function fn_eo(arg, arg2) {
  return typeof arg > "u" ? "" : typeof arg == "string" ? arg : `${arg2 ? `${arg2}__` : ""}${Object.keys(arg).sort().map(item => `${item}=${arg[item]}`).join("&")}`;
}

function fn_fr2(arg) {
  const value = arg.ctrlKey && fn_to() ? 10 : 1;
  return -arg.deltaY * (arg.deltaMode === 1 ? .05 : arg.deltaMode ? 1 : .002) * value;
}

function fn_Js2(arg, arg2, arg3) {
  return arg < arg2 ? fn_an(Math.abs(arg - arg2), 1, arg2) / arg2 : arg > arg3 ? -fn_an(Math.abs(arg - arg3), 1, arg2) / arg2 : 0;
}

function fn_Ql2(arg, arg2, arg3 = 15, arg4 = 40) {
  const value = fn_Js2(arg.x, arg4, arg2.width - arg4) * arg3,
    value2 = fn_Js2(arg.y, arg4, arg2.height - arg4) * arg3;
  return [value, value2];
}

function fn_Vi2(arg, arg2) {
  if (arg2) {
    const width2 = arg.position.x + arg.dimensions.width - arg2.dimensions.width,
      height2 = arg.position.y + arg.dimensions.height - arg2.dimensions.height;
    if (width2 > 0 || height2 > 0 || arg.position.x < 0 || arg.position.y < 0) {
      let value = {};
      if (typeof arg2.style == "function" ? value = {
        ...arg2.style(arg2)
      } : arg2.style && (value = {
        ...arg2.style
      }), value.width = value.width ?? `${arg2.dimensions.width}px`, value.height = value.height ?? `${arg2.dimensions.height}px`, width2 > 0) if (typeof value.width == "string") {
        const value2 = Number(value.width.replace("px", ""));
        value.width = `${value2 + width2}px`;
      } else value.width += width2;
      if (height2 > 0) if (typeof value.height == "string") {
        const value2 = Number(value.height.replace("px", ""));
        value.height = `${value2 + height2}px`;
      } else value.height += height2;
      if (arg.position.x < 0) {
        const width3 = Math.abs(arg.position.x);
        if (arg2.position.x = arg2.position.x - width3, typeof value.width == "string") {
          const value2 = Number(value.width.replace("px", ""));
          value.width = `${value2 + width3}px`;
        } else value.width += width3;
        arg.position.x = 0;
      }
      if (arg.position.y < 0) {
        const height3 = Math.abs(arg.position.y);
        if (arg2.position.y = arg2.position.y - height3, typeof value.height == "string") {
          const value2 = Number(value.height.replace("px", ""));
          value.height = `${value2 + height3}px`;
        } else value.height += height3;
        arg.position.y = 0;
      }
      arg2.dimensions.width = Number(value.width.toString().replace("px", "")), arg2.dimensions.height = Number(value.height.toString().replace("px", "")), typeof arg2.style == "function" ? arg2.style = arg3 => {
        const style = arg2.style;
        return {
          ...style(arg3),
          ...value
        };
      } : arg2.style = {
        ...arg2.style,
        ...value
      };
    }
  }
}

function fn_Qs2(arg, arg2) {
  var dimensions, dimensions2;
  const value = arg.filter(item => item.type === "add" || item.type === "remove");
  for (const item of value) if (item.type === "add") arg2.findIndex(item2 => item2.id === item.item.id) === -1 && arg2.push(item.item);else if (item.type === "remove") {
    const index = arg2.findIndex(item2 => item2.id === item.id);
    index !== -1 && arg2.splice(index, 1);
  }
  const value2 = arg2.map(item => item.id);
  for (const item of arg2) for (const item2 of arg) if (item2.id === item.id) switch (item2.type) {
    case "select":
      item.selected = item2.selected;
      break;
    case "position":
      if (fn_Rn2(item) && (typeof item2.position < "u" && (item.position = item2.position), typeof item2.dragging < "u" && (item.dragging = item2.dragging), item.expandParent && item.parentNode)) {
        const value3 = arg2[value2.indexOf(item.parentNode)];
        value3 && fn_Rn2(value3) && fn_Vi2(item, value3);
      }
      break;
    case "dimensions":
      if (fn_Rn2(item) && (typeof item2.dimensions < "u" && (item.dimensions = item2.dimensions), typeof item2.updateStyle < "u" && item2.updateStyle && (item.style = {
        ...(item.style || {}),
        width: `${(dimensions = item2.dimensions) == null ? void 0 : dimensions.width}px`,
        height: `${(dimensions2 = item2.dimensions) == null ? void 0 : dimensions2.height}px`
      }), typeof item2.resizing < "u" && (item.resizing = item2.resizing), item.expandParent && item.parentNode)) {
        const value3 = arg2[value2.indexOf(item.parentNode)];
        value3 && fn_Rn2(value3) && (value3.dimensions.width && value3.dimensions.height ? fn_Vi2(item, value3) : nextTick(() => {
          fn_Vi2(item, value3);
        }));
      }
      break;
  }
  return arg2;
}

function fn_Bt(id, selected) {
  return {
    id,
    type: "select",
    selected
  };
}

function fn_ea(item) {
  return {
    item,
    type: "add"
  };
}

function fn_ta(id) {
  return {
    id,
    type: "remove"
  };
}

function fn_na(id, source2, target, arg, arg2) {
  return {
    id,
    source: source2,
    target,
    sourceHandle: arg || null,
    targetHandle: arg2 || null,
    type: "remove"
  };
}

function fn_Vt2(arg, arg2 = new Set(), arg3 = !1) {
  const list = [];
  for (const [item, item2] of arg) {
    const selected = arg2.has(item);
    !(item2.selected === void 0 && !selected) && item2.selected !== selected && (arg3 && (item2.selected = selected), list.push(fn_Bt(item2.id, selected)));
  }
  return list;
}

const fn_oa = () => {};

function fn_pe(arg) {
  const set = new Set();
  let value = fn_oa,
    fn = () => !1;
  const hasListeners = () => set.size > 0 || fn(),
    setEmitter = arg2 => {
      value = arg2;
    },
    removeEmitter = () => {
      value = fn_oa;
    },
    setHasEmitListeners = arg2 => {
      fn = arg2;
    },
    removeHasEmitListeners = () => {
      fn = () => !1;
    },
    off = arg2 => {
      set.delete(arg2);
    };
  return {
    on: arg2 => {
      set.add(arg2);
      const off2 = () => off(arg2);
      return fn_Wn(off2), {
        off: off2
      };
    },
    off,
    trigger: arg2 => {
      const list = [value];
      return hasListeners() ? list.push(...set) : arg && list.push(arg), Promise.allSettled(list.map(item => item(arg2)));
    },
    hasListeners,
    listeners: set,
    setEmitter,
    removeEmitter,
    setHasEmitListeners,
    removeHasEmitListeners
  };
}

function fn_ia(arg, arg2, arg3) {
  let parentElement = arg;
  do {
    if (parentElement && parentElement.matches(arg2)) return !0;
    if (parentElement === arg3) return !1;
    parentElement = parentElement.parentElement;
  } while (parentElement);
  return !1;
}

function fn_Am(arg, arg2, arg3, arg4) {
  var computedPosition, computedPosition2;
  const map = new Map();
  for (const [item, item2] of arg) (item2.selected || item2.id === arg4) && (!item2.parentNode || !fn_Jl2(item2, arg)) && (item2.draggable || arg2 && typeof item2.draggable > "u") && arg.get(item) && map.set(item, {
    id: item2.id,
    position: item2.position || {
      x: 0,
      y: 0
    },
    distance: {
      x: arg3.x - ((computedPosition = item2.computedPosition) == null ? void 0 : computedPosition.x) || 0,
      y: arg3.y - ((computedPosition2 = item2.computedPosition) == null ? void 0 : computedPosition2.y) || 0
    },
    from: {
      x: item2.computedPosition.x,
      y: item2.computedPosition.y
    },
    extent: item2.extent,
    parentNode: item2.parentNode,
    dimensions: {
      ...item2.dimensions
    },
    expandParent: item2.expandParent
  });
  return Array.from(map.values());
}

function fn_Li({
  id,
  dragItems,
  findNode
}) {
  const list = [];
  for (const dragItem of dragItems) {
    const value = findNode(dragItem.id);
    value && list.push(value);
  }
  return [id ? list.find(item => item.id === id) : list[0], list];
}

function fn_eu(arg) {
  if (Array.isArray(arg)) switch (arg.length) {
    case 1:
      return [arg[0], arg[0], arg[0], arg[0]];
    case 2:
      return [arg[0], arg[1], arg[0], arg[1]];
    case 3:
      return [arg[0], arg[1], arg[2], arg[1]];
    case 4:
      return arg;
    default:
      return [0, 0, 0, 0];
  }
  return [arg, arg, arg, arg];
}

function fn_zm(arg, arg2, arg3) {
  const [value, value2, value3, value4] = typeof arg != "string" ? fn_eu(arg.padding) : [0, 0, 0, 0];
  return arg3 && typeof arg3.computedPosition.x < "u" && typeof arg3.computedPosition.y < "u" && typeof arg3.dimensions.width < "u" && typeof arg3.dimensions.height < "u" ? [[arg3.computedPosition.x + value4, arg3.computedPosition.y + value], [arg3.computedPosition.x + arg3.dimensions.width - value2, arg3.computedPosition.y + arg3.dimensions.height - value3]] : !1;
}

function fn_Om2(arg, arg2, arg3, arg4) {
  let extent = arg.extent || arg3;
  if ((extent === "parent" || !Array.isArray(extent) && extent?.range === "parent") && !arg.expandParent) {
    if (arg.parentNode && arg4 && arg.dimensions.width && arg.dimensions.height) {
      const value = fn_zm(extent, arg, arg4);
      value && (extent = value);
    } else arg2(new Class_Ue(const_Ye.NODE_EXTENT_INVALID, arg.id)), extent = arg3;
  } else if (Array.isArray(extent)) {
    const value = arg4?.computedPosition.x || 0,
      value2 = arg4?.computedPosition.y || 0;
    extent = [[extent[0][0] + value, extent[0][1] + value2], [extent[1][0] + value, extent[1][1] + value2]];
  } else if (extent !== "parent" && extent?.range && Array.isArray(extent.range)) {
    const [value, value2, value3, value4] = fn_eu(extent.padding),
      value5 = arg4?.computedPosition.x || 0,
      value6 = arg4?.computedPosition.y || 0;
    extent = [[extent.range[0][0] + value5 + value4, extent.range[0][1] + value6 + value], [extent.range[1][0] + value5 - value2, extent.range[1][1] + value6 - value3]];
  }
  return extent === "parent" ? [[Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY], [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]] : extent;
}

function fn_Rm({
  width: width2,
  height: height2
}, arg) {
  return [arg[0], [arg[1][0] - (width2 || 0), arg[1][1] - (height2 || 0)]];
}

function fn_Hr(arg, arg2, arg3, arg4, arg5) {
  const value = fn_Rm(arg.dimensions, fn_Om2(arg, arg3, arg4, arg5)),
    computedPosition = fn_Ul2(arg2, value);
  return {
    position: {
      x: computedPosition.x - (arg5?.computedPosition.x || 0),
      y: computedPosition.y - (arg5?.computedPosition.y || 0)
    },
    computedPosition
  };
}

function fn_Sn(arg, arg2, arg3 = const_ge.Left, arg4 = !1) {
  const value = (arg2?.x ?? 0) + arg.computedPosition.x,
    value2 = (arg2?.y ?? 0) + arg.computedPosition.y,
    {
      width: width2,
      height: height2
    } = arg2 ?? fn_Lm(arg);
  if (arg4) return {
    x: value + width2 / 2,
    y: value2 + height2 / 2
  };
  switch (arg2?.position ?? arg3) {
    case const_ge.Top:
      return {
        x: value + width2 / 2,
        y: value2
      };
    case const_ge.Right:
      return {
        x: value + width2,
        y: value2 + height2 / 2
      };
    case const_ge.Bottom:
      return {
        x: value + width2 / 2,
        y: value2 + height2
      };
    case const_ge.Left:
      return {
        x: value,
        y: value2 + height2 / 2
      };
  }
}

function fn_ra(arg, arg2) {
  return arg && (arg2 ? arg.find(item => item.id === arg2) : arg[0]) || null;
}

function fn_Bm2({
  sourcePos,
  targetPos,
  sourceWidth,
  sourceHeight,
  targetWidth,
  targetHeight,
  width: width2,
  height: height2,
  viewport
}) {
  const value = {
    x: Math.min(sourcePos.x, targetPos.x),
    y: Math.min(sourcePos.y, targetPos.y),
    x2: Math.max(sourcePos.x + sourceWidth, targetPos.x + targetWidth),
    y2: Math.max(sourcePos.y + sourceHeight, targetPos.y + targetHeight)
  };
  value.x === value.x2 && (value.x2 += 1), value.y === value.y2 && (value.y2 += 1);
  const value2 = fn_ri2({
      x: (0 - viewport.x) / viewport.zoom,
      y: (0 - viewport.y) / viewport.zoom,
      width: width2 / viewport.zoom,
      height: height2 / viewport.zoom
    }),
    value3 = Math.max(0, Math.min(value2.x2, value.x2) - Math.max(value2.x, value.x)),
    value4 = Math.max(0, Math.min(value2.y2, value.y2) - Math.max(value2.y, value.y));
  return Math.ceil(value3 * value4) > 0;
}

function fn_Fm2(arg, arg2, arg3 = !1) {
  const value = typeof arg.zIndex == "number";
  let value2 = value ? arg.zIndex : 0;
  const value3 = arg2(arg.source),
    value4 = arg2(arg.target);
  return !value3 || !value4 ? 0 : (arg3 && (value2 = value ? arg.zIndex : Math.max(value3.computedPosition.z || 0, value4.computedPosition.z || 0)), value2);
}

var const_Ye = (arg => (arg.MISSING_STYLES = "MISSING_STYLES", arg.MISSING_VIEWPORT_DIMENSIONS = "MISSING_VIEWPORT_DIMENSIONS", arg.NODE_INVALID = "NODE_INVALID", arg.NODE_NOT_FOUND = "NODE_NOT_FOUND", arg.NODE_MISSING_PARENT = "NODE_MISSING_PARENT", arg.NODE_TYPE_MISSING = "NODE_TYPE_MISSING", arg.NODE_EXTENT_INVALID = "NODE_EXTENT_INVALID", arg.EDGE_INVALID = "EDGE_INVALID", arg.EDGE_NOT_FOUND = "EDGE_NOT_FOUND", arg.EDGE_SOURCE_MISSING = "EDGE_SOURCE_MISSING", arg.EDGE_TARGET_MISSING = "EDGE_TARGET_MISSING", arg.EDGE_TYPE_MISSING = "EDGE_TYPE_MISSING", arg.EDGE_SOURCE_TARGET_SAME = "EDGE_SOURCE_TARGET_SAME", arg.EDGE_SOURCE_TARGET_MISSING = "EDGE_SOURCE_TARGET_MISSING", arg.EDGE_ORPHANED = "EDGE_ORPHANED", arg.USEVUEFLOW_OPTIONS = "USEVUEFLOW_OPTIONS", arg))(const_Ye || {});

const const_sa = {
  MISSING_STYLES: () => "It seems that you haven't loaded the necessary styles. Please import '@vue-flow/core/dist/style.css' to ensure that the graph is rendered correctly",
  MISSING_VIEWPORT_DIMENSIONS: () => "The Vue Flow parent container needs a width and a height to render the graph",
  NODE_INVALID: arg => `Node is invalid
Node: ${arg}`,
  NODE_NOT_FOUND: arg => `Node not found
Node: ${arg}`,
  NODE_MISSING_PARENT: (arg, arg2) => `Node is missing a parent
Node: ${arg}
Parent: ${arg2}`,
  NODE_TYPE_MISSING: arg => `Node type is missing
Type: ${arg}`,
  NODE_EXTENT_INVALID: arg => `Only child nodes can use a parent extent
Node: ${arg}`,
  EDGE_INVALID: arg => `An edge needs a source and a target
Edge: ${arg}`,
  EDGE_SOURCE_MISSING: (arg, arg2) => `Edge source is missing
Edge: ${arg} 
Source: ${arg2}`,
  EDGE_TARGET_MISSING: (arg, arg2) => `Edge target is missing
Edge: ${arg} 
Target: ${arg2}`,
  EDGE_TYPE_MISSING: arg => `Edge type is missing
Type: ${arg}`,
  EDGE_SOURCE_TARGET_SAME: (arg, arg2, arg3) => `Edge source and target are the same
Edge: ${arg} 
Source: ${arg2} 
Target: ${arg3}`,
  EDGE_SOURCE_TARGET_MISSING: (arg, arg2, arg3) => `Edge source or target is missing
Edge: ${arg} 
Source: ${arg2} 
Target: ${arg3}`,
  EDGE_ORPHANED: arg => `Edge was orphaned (suddenly missing source or target) and has been removed
Edge: ${arg}`,
  EDGE_NOT_FOUND: arg => `Edge not found
Edge: ${arg}`,
  USEVUEFLOW_OPTIONS: () => "The options parameter is deprecated and will be removed in the next major version. Please use the id parameter instead"
};

class Class_Ue extends Error {
  constructor(code, ...args) {
    var value;
    super((value = const_sa[code]) == null ? void 0 : value.call(const_sa, ...args)), this.name = "VueFlowError", this.code = code, this.args = args;
  }
}

function fn_Gr(arg) {
  return "clientX" in arg;
}

function fn_Vm2(arg) {
  return "sourceEvent" in arg;
}

function fn_mt(arg, arg2) {
  const value = fn_Gr(arg);
  let clientX, clientY;
  return value ? (clientX = arg.clientX, clientY = arg.clientY) : "touches" in arg && arg.touches.length > 0 ? (clientX = arg.touches[0].clientX, clientY = arg.touches[0].clientY) : "changedTouches" in arg && arg.changedTouches.length > 0 ? (clientX = arg.changedTouches[0].clientX, clientY = arg.changedTouches[0].clientY) : (clientX = 0, clientY = 0), {
    x: clientX - (arg2?.left ?? 0),
    y: clientY - (arg2?.top ?? 0)
  };
}

const fn_to = () => {
  var userAgent;
  return typeof navigator < "u" && ((userAgent = navigator?.userAgent) == null ? void 0 : userAgent.indexOf("Mac")) >= 0;
};

function fn_Lm(arg) {
  var dimensions, dimensions2;
  return {
    width: ((dimensions = arg.dimensions) == null ? void 0 : dimensions.width) ?? arg.width ?? 0,
    height: ((dimensions2 = arg.dimensions) == null ? void 0 : dimensions2.height) ?? arg.height ?? 0
  };
}

function fn_wi(arg, arg2 = [1, 1]) {
  return {
    x: arg2[0] * Math.round(arg.x / arg2[0]),
    y: arg2[1] * Math.round(arg.y / arg2[1])
  };
}

const fn_Hm2 = () => !0;

function fn_Hi(arg) {
  arg?.classList.remove("valid", "connecting", "vue-flow__handle-valid", "vue-flow__handle-connecting");
}

function fn_Gm2(arg, arg2, arg3) {
  const list = [],
    value = {
      x: arg.x - arg3,
      y: arg.y - arg3,
      width: arg3 * 2,
      height: arg3 * 2
    };
  for (const item of arg2.values()) fn_ii(value, fn_oi2(item)) > 0 && list.push(item);
  return list;
}

const const_Ym = 250;

function fn_Um(arg, arg2, arg3, arg4) {
  var handleBounds, handleBounds2;
  let list = [],
    POSITIVE_INFINITY = Number.POSITIVE_INFINITY;
  const value = fn_Gm2(arg, arg3, arg2 + const_Ym);
  for (const item of value) {
    const list2 = [...(((handleBounds = item.handleBounds) == null ? void 0 : handleBounds.source) ?? []), ...(((handleBounds2 = item.handleBounds) == null ? void 0 : handleBounds2.target) ?? [])];
    for (const item2 of list2) {
      if (arg4.nodeId === item2.nodeId && arg4.type === item2.type && arg4.id === item2.id) continue;
      const {
          x: value2,
          y: value3
        } = fn_Sn(item, item2, item2.position, !0),
        value4 = Math.sqrt((value2 - arg.x) ** 2 + (value3 - arg.y) ** 2);
      value4 > arg2 || (value4 < POSITIVE_INFINITY ? (list = [{
        ...item2,
        x: value2,
        y: value3
      }], POSITIVE_INFINITY = value4) : value4 === POSITIVE_INFINITY && list.push({
        ...item2,
        x: value2,
        y: value3
      }));
    }
  }
  if (!list.length) return null;
  if (list.length > 1) {
    const value2 = arg4.type === "source" ? "target" : "source";
    return list.find(item => item.type === value2) ?? list[0];
  }
  return list[0];
}

function fn_aa(arg, {
  handle,
  connectionMode,
  fromNodeId,
  fromHandleId,
  fromType,
  doc,
  lib,
  flowId,
  isValidConnection = fn_Hm2
}, edges, nodes3, arg2, arg3) {
  const value = fromType === "target",
    value2 = handle ? doc.querySelector(`.${lib}-flow__handle[data-id="${flowId}-${handle?.nodeId}-${handle?.id}-${handle?.type}"]`) : null,
    {
      x: value3,
      y: value4
    } = fn_mt(arg),
    value5 = doc.elementFromPoint(value3, value4),
    handleDomNode = value5?.classList.contains(`${lib}-flow__handle`) ? value5 : value2,
    value6 = {
      handleDomNode,
      isValid: !1,
      connection: null,
      toHandle: null
    };
  if (handleDomNode) {
    const value7 = fn_tu(void 0, handleDomNode),
      attribute = handleDomNode.getAttribute("data-nodeid"),
      attribute2 = handleDomNode.getAttribute("data-handleid"),
      value8 = handleDomNode.classList.contains("connectable"),
      value9 = handleDomNode.classList.contains("connectableend");
    if (!attribute || !value7) return value6;
    const connection = {
      source: value ? attribute : fromNodeId,
      sourceHandle: value ? attribute2 : fromHandleId,
      target: value ? fromNodeId : attribute,
      targetHandle: value ? fromHandleId : attribute2
    };
    value6.connection = connection;
    const value10 = value8 && value9 && (connectionMode === const_Yt.Strict ? value && value7 === "source" || !value && value7 === "target" : attribute !== fromNodeId || attribute2 !== fromHandleId);
    value6.isValid = value10 && isValidConnection(connection, {
      nodes: nodes3,
      edges,
      sourceNode: arg2(connection.source),
      targetNode: arg2(connection.target)
    }), value6.toHandle = fn_nu(attribute, value7, attribute2, arg3, connectionMode, !0);
  }
  return value6;
}

function fn_tu(arg, arg2) {
  return arg || (arg2?.classList.contains("target") ? "target" : arg2?.classList.contains("source") ? "source" : null);
}

function fn_Xm2(arg, arg2) {
  let value = null;
  return arg2 ? value = "valid" : arg && !arg2 && (value = "invalid"), value;
}

function fn_Wm(arg, arg2) {
  let value = null;
  return arg2 ? value = !0 : arg && !arg2 && (value = !1), value;
}

function fn_nu(arg, arg2, arg3, arg4, arg5, arg6 = !1) {
  var handleBounds, handleBounds2, handleBounds3;
  const value = arg4.get(arg);
  if (!value) return null;
  const value2 = arg5 === const_Yt.Strict ? (handleBounds = value.handleBounds) == null ? void 0 : handleBounds[arg2] : [...(((handleBounds2 = value.handleBounds) == null ? void 0 : handleBounds2.source) ?? []), ...(((handleBounds3 = value.handleBounds) == null ? void 0 : handleBounds3.target) ?? [])],
    value3 = (arg3 ? value2?.find(arg7 => arg7.id === arg3) : value2?.[0]) ?? null;
  return value3 && arg6 ? {
    ...value3,
    ...fn_Sn(value, value3, value3.position, !0)
  } : value3;
}

const const_hr = {
  [const_ge.Left]: const_ge.Right,
  [const_ge.Right]: const_ge.Left,
  [const_ge.Top]: const_ge.Bottom,
  [const_ge.Bottom]: const_ge.Top
};

const const_qm = ["production", "prod"];

function fn_ho(arg, ...arg2) {
  fn_ou() && console.warn(`[Vue Flow]: ${arg}`, ...arg2);
}

function fn_ou() {
  return !const_qm.includes("production");
}

function fn_la(type, arg, arg2, arg3, nodeId) {
  const value = arg.querySelectorAll(`.vue-flow__handle.${type}`);
  return value?.length ? Array.from(value).map(item => {
    const boundingClientRect = item.getBoundingClientRect();
    return {
      id: item.getAttribute("data-handleid"),
      type,
      nodeId,
      position: item.getAttribute("data-handlepos"),
      x: (boundingClientRect.left - arg2.left) / arg3,
      y: (boundingClientRect.top - arg2.top) / arg3,
      ...fn__i(item)
    };
  }) : null;
}

function fn_pr(arg, arg2, arg3, arg4, arg5, arg6 = !1, arg7) {
  arg5.value = !1, arg.selected ? (arg6 || arg.selected && arg2) && (arg4([arg]), nextTick(() => {
    arg7.blur();
  })) : arg3([arg]);
}

function fn_Ge(arg) {
  return typeof unref(arg) < "u";
}

function fn_Km2(arg, arg2, arg3, arg4) {
  if (!arg || !arg.source || !arg.target) return arg3(new Class_Ue(const_Ye.EDGE_INVALID, arg?.id ?? "[ID UNKNOWN]")), !1;
  let value;
  return fn_Ut(arg) ? value = arg : value = {
    ...arg,
    id: fn_ql(arg)
  }, value = fn_Xl2(value, void 0, arg4), fn_Im(value, arg2) ? !1 : value;
}

function fn_Zm2(arg, arg2, arg3, arg4, arg5) {
  if (!arg2.source || !arg2.target) return arg5(new Class_Ue(const_Ye.EDGE_INVALID, arg.id)), !1;
  if (!arg3) return arg5(new Class_Ue(const_Ye.EDGE_NOT_FOUND, arg.id)), !1;
  const {
    id,
    ...value
  } = arg;
  return {
    ...value,
    id: arg4 ? fn_ql(arg2) : id,
    source: arg2.source,
    target: arg2.target,
    sourceHandle: arg2.sourceHandle,
    targetHandle: arg2.targetHandle
  };
}

function fn_ua(arg, arg2, arg3) {
  const value = {},
    list = [];
  for (let count = 0; count < arg.length; ++count) {
    const value2 = arg[count];
    if (!fn_nn(value2)) {
      arg3(new Class_Ue(const_Ye.NODE_INVALID, value2?.id) || `[ID UNKNOWN|INDEX ${count}]`);
      continue;
    }
    const value3 = fn_Cm2(value2, arg2(value2.id), value2.parentNode);
    value2.parentNode && (value[value2.parentNode] = !0), list[count] = value3;
  }
  for (const item of list) {
    const value2 = arg2(item.parentNode) || list.find(item2 => item2.id === item.parentNode);
    item.parentNode && !value2 && arg3(new Class_Ue(const_Ye.NODE_MISSING_PARENT, item.id, item.parentNode)), (item.parentNode || value[item.id]) && (value[item.id] && (item.isParent = !0), value2 && (value2.isParent = !0));
  }
  return list;
}

function fn_ca(arg, arg2, arg3, arg4, arg5, arg6) {
  let value = arg5;
  const value2 = arg4.get(value) || new Map();
  arg4.set(value, value2.set(arg3, arg2)), value = `${arg5}-${arg}`;
  const value3 = arg4.get(value) || new Map();
  if (arg4.set(value, value3.set(arg3, arg2)), arg6) {
    value = `${arg5}-${arg}-${arg6}`;
    const value4 = arg4.get(value) || new Map();
    arg4.set(value, value4.set(arg3, arg2));
  }
}

function fn_Gi(arg, arg2, arg3) {
  arg.clear();
  for (const item of arg3) {
    const {
        source: source2,
        target,
        sourceHandle = null,
        targetHandle = null
      } = item,
      value = {
        edgeId: item.id,
        source: source2,
        target,
        sourceHandle,
        targetHandle
      },
      value2 = `${source2}-${sourceHandle}--${target}-${targetHandle}`,
      value3 = `${target}-${targetHandle}--${source2}-${sourceHandle}`;
    fn_ca("source", value, value3, arg, source2, sourceHandle), fn_ca("target", value, value2, arg, target, targetHandle);
  }
}

function fn_da(arg, arg2) {
  if (arg.size !== arg2.size) return !1;
  for (const item of arg) if (!arg2.has(item)) return !1;
  return !0;
}

function fn_Yi2(arg, arg2, arg3, arg4, arg5, arg6, nodes3, edges) {
  const list = [];
  for (const item of arg) {
    const value = fn_Ut(item) ? item : fn_Km2(item, edges, arg5, arg6);
    if (!value) continue;
    const sourceNode = arg3(value.source),
      targetNode = arg3(value.target);
    if (!sourceNode || !targetNode) {
      arg5(new Class_Ue(const_Ye.EDGE_SOURCE_TARGET_MISSING, value.id, value.source, value.target));
      continue;
    }
    if (!sourceNode) {
      arg5(new Class_Ue(const_Ye.EDGE_SOURCE_MISSING, value.id, value.source));
      continue;
    }
    if (!targetNode) {
      arg5(new Class_Ue(const_Ye.EDGE_TARGET_MISSING, value.id, value.target));
      continue;
    }
    if (arg2 && !arg2(value, {
      edges,
      nodes: nodes3,
      sourceNode,
      targetNode
    })) {
      arg5(new Class_Ue(const_Ye.EDGE_INVALID, value.id));
      continue;
    }
    const value2 = arg4(value.id);
    list.push({
      ...fn_Xl2(value, value2, arg6),
      sourceNode,
      targetNode
    });
  }
  return list;
}

const const_fa = Symbol("vueFlow");

const const_iu = Symbol("nodeId");

const const_ru = Symbol("nodeRef");

const const_jm = Symbol("edgeId");

const const_Jm2 = Symbol("edgeRef");

const const_bi = Symbol("slots");

function fn_su(arg) {
  const {
      vueFlowRef,
      snapToGrid,
      snapGrid,
      noDragClassName,
      nodeLookup,
      nodeExtent,
      nodeDragThreshold,
      viewport,
      autoPanOnNodeDrag,
      autoPanSpeed,
      nodesDraggable,
      panBy,
      findNode,
      multiSelectionActive,
      nodesSelectionActive,
      selectNodesOnDrag,
      removeSelectedElements,
      addSelectedNodes,
      updateNodePositions,
      emits
    } = fn_ze(),
    {
      onStart,
      onDrag,
      onStop,
      onClick,
      el,
      disabled,
      id,
      selectable,
      dragHandle
    } = arg,
    state5 = shallowRef(!1);
  let dragItems = [],
    value,
    value2 = null,
    value3 = {
      x: void 0,
      y: void 0
    },
    value4 = {
      x: 0,
      y: 0
    },
    event = null,
    value5 = !1,
    value6 = !1,
    count = 0,
    value7 = !1;
  const value8 = fn_tg(),
    fn = ({
      x: arg2,
      y: arg3
    }) => {
      value3 = {
        x: arg2,
        y: arg3
      };
      let value9 = !1;
      if (dragItems = dragItems.map(dragItem => {
        const value10 = {
            x: arg2 - dragItem.distance.x,
            y: arg3 - dragItem.distance.y
          },
          {
            computedPosition
          } = fn_Hr(dragItem, snapToGrid.value ? fn_wi(value10, snapGrid.value) : value10, emits.error, nodeExtent.value, dragItem.parentNode ? findNode(dragItem.parentNode) : void 0);
        return value9 = value9 || dragItem.position.x !== computedPosition.x || dragItem.position.y !== computedPosition.y, dragItem.position = computedPosition, dragItem;
      }), value6 = value6 || value9, !!value9 && (updateNodePositions(dragItems, !0, !0), state5.value = !0, event)) {
        const [node3, nodes3] = fn_Li({
          id,
          dragItems,
          findNode
        });
        onDrag({
          event,
          node: node3,
          nodes: nodes3
        });
      }
    },
    fn2 = () => {
      if (!value2) return;
      const [value9, value10] = fn_Ql2(value4, value2, autoPanSpeed.value);
      if (value9 !== 0 || value10 !== 0) {
        const value11 = {
          x: (value3.x ?? 0) - value9 / viewport.value.zoom,
          y: (value3.y ?? 0) - value10 / viewport.value.zoom
        };
        panBy({
          x: value9,
          y: value10
        }) && fn(value11);
      }
      count = requestAnimationFrame(fn2);
    },
    fn3 = (arg2, arg3) => {
      value5 = !0;
      const value9 = findNode(id);
      !selectNodesOnDrag.value && !multiSelectionActive.value && value9 && (value9.selected || removeSelectedElements()), value9 && toValue(selectable) && selectNodesOnDrag.value && fn_pr(value9, multiSelectionActive.value, addSelectedNodes, removeSelectedElements, nodesSelectionActive, !1, arg3);
      const value10 = value8(arg2.sourceEvent);
      if (value3 = value10, dragItems = fn_Am(nodeLookup.value, nodesDraggable.value, value10, id), dragItems.length) {
        const [node3, nodes3] = fn_Li({
          id,
          dragItems,
          findNode
        });
        onStart({
          event: arg2.sourceEvent,
          node: node3,
          nodes: nodes3
        });
      }
    },
    fn4 = (arg2, arg3) => {
      var value9;
      arg2.sourceEvent.type === "touchmove" && arg2.sourceEvent.touches.length > 1 || (value6 = !1, nodeDragThreshold.value === 0 && fn3(arg2, arg3), value3 = value8(arg2.sourceEvent), value2 = ((value9 = vueFlowRef.value) == null ? void 0 : value9.getBoundingClientRect()) || null, value4 = fn_mt(arg2.sourceEvent, value2));
    },
    fn5 = (arg2, arg3) => {
      const value9 = value8(arg2.sourceEvent);
      if (!value7 && value5 && autoPanOnNodeDrag.value && (value7 = !0, fn2()), !value5) {
        const value10 = value9.xSnapped - (value3.x ?? 0),
          value11 = value9.ySnapped - (value3.y ?? 0);
        Math.sqrt(value10 * value10 + value11 * value11) > nodeDragThreshold.value && fn3(arg2, arg3);
      }
      (value3.x !== value9.xSnapped || value3.y !== value9.ySnapped) && dragItems.length && value5 && (event = arg2.sourceEvent, value4 = fn_mt(arg2.sourceEvent, value2), fn(value9));
    },
    fn6 = arg2 => {
      let value9 = !1;
      if (!value5 && !state5.value && !multiSelectionActive.value) {
        const sourceEvent = arg2.sourceEvent,
          value10 = value8(sourceEvent),
          value11 = value10.xSnapped - (value3.x ?? 0),
          value12 = value10.ySnapped - (value3.y ?? 0),
          value13 = Math.sqrt(value11 * value11 + value12 * value12);
        value13 !== 0 && value13 <= nodeDragThreshold.value && (onClick?.(sourceEvent), value9 = !0);
      }
      if (dragItems.length && !value9) {
        value6 && (updateNodePositions(dragItems, !1, !1), value6 = !1);
        const [node3, nodes3] = fn_Li({
          id,
          dragItems,
          findNode
        });
        onStop({
          event: arg2.sourceEvent,
          node: node3,
          nodes: nodes3
        });
      }
      dragItems = [], state5.value = !1, value7 = !1, value5 = !1, value3 = {
        x: void 0,
        y: void 0
      }, cancelAnimationFrame(count);
    };
  return watch([() => toValue(disabled), el], ([arg2, arg3], arg4, arg5) => {
    if (arg3) {
      const value9 = fn_at(arg3);
      arg2 || (value = fn_mousedownDrag().on("start", arg6 => fn4(arg6, arg3)).on("drag", arg6 => fn5(arg6, arg3)).on("end", arg6 => fn6(arg6)).filter(item => {
        const target = item.target,
          value10 = toValue(dragHandle);
        return !item.button && (!noDragClassName.value || !fn_ia(target, `.${noDragClassName.value}`, arg3) && (!value10 || fn_ia(target, value10, arg3)));
      }), value9.call(value)), arg5(() => {
        value9.on(".drag", null), value && (value.on("start", null), value.on("drag", null), value.on("end", null));
      });
    }
  }), state5;
}

function fn_Qm() {
  return {
    doubleClick: fn_pe(),
    click: fn_pe(),
    mouseEnter: fn_pe(),
    mouseMove: fn_pe(),
    mouseLeave: fn_pe(),
    contextMenu: fn_pe(),
    updateStart: fn_pe(),
    update: fn_pe(),
    updateEnd: fn_pe()
  };
}

function fn_eg(arg, arg2) {
  const value = fn_Qm();
  return value.doubleClick.on(arg3 => {
    var events, value2;
    arg2.edgeDoubleClick(arg3), (value2 = (events = arg.events) == null ? void 0 : events.doubleClick) == null || value2.call(events, arg3);
  }), value.click.on(arg3 => {
    var events, value2;
    arg2.edgeClick(arg3), (value2 = (events = arg.events) == null ? void 0 : events.click) == null || value2.call(events, arg3);
  }), value.mouseEnter.on(arg3 => {
    var events, value2;
    arg2.edgeMouseEnter(arg3), (value2 = (events = arg.events) == null ? void 0 : events.mouseEnter) == null || value2.call(events, arg3);
  }), value.mouseMove.on(arg3 => {
    var events, value2;
    arg2.edgeMouseMove(arg3), (value2 = (events = arg.events) == null ? void 0 : events.mouseMove) == null || value2.call(events, arg3);
  }), value.mouseLeave.on(arg3 => {
    var events, value2;
    arg2.edgeMouseLeave(arg3), (value2 = (events = arg.events) == null ? void 0 : events.mouseLeave) == null || value2.call(events, arg3);
  }), value.contextMenu.on(arg3 => {
    var events, value2;
    arg2.edgeContextMenu(arg3), (value2 = (events = arg.events) == null ? void 0 : events.contextMenu) == null || value2.call(events, arg3);
  }), value.updateStart.on(arg3 => {
    var events, value2;
    arg2.edgeUpdateStart(arg3), (value2 = (events = arg.events) == null ? void 0 : events.updateStart) == null || value2.call(events, arg3);
  }), value.update.on(arg3 => {
    var events, value2;
    arg2.edgeUpdate(arg3), (value2 = (events = arg.events) == null ? void 0 : events.update) == null || value2.call(events, arg3);
  }), value.updateEnd.on(arg3 => {
    var events, value2;
    arg2.edgeUpdateEnd(arg3), (value2 = (events = arg.events) == null ? void 0 : events.updateEnd) == null || value2.call(events, arg3);
  }), Object.entries(value).reduce((total, [arg3, arg4]) => (total.emit[arg3] = arg4.trigger, total.on[arg3] = arg4.on, total), {
    emit: {},
    on: {}
  });
}

function fn_tg() {
  const {
    viewport,
    snapGrid,
    snapToGrid,
    vueFlowRef
  } = fn_ze();
  return arg => {
    var value;
    const value2 = ((value = vueFlowRef.value) == null ? void 0 : value.getBoundingClientRect()) ?? {
        left: 0,
        top: 0
      },
      value3 = fn_Vm2(arg) ? arg.sourceEvent : arg,
      {
        x: value4,
        y: value5
      } = fn_mt(value3, value2),
      value6 = fn_Qn({
        x: value4,
        y: value5
      }, viewport.value),
      {
        x: xSnapped,
        y: ySnapped
      } = snapToGrid.value ? fn_wi(value6, snapGrid.value) : value6;
    return {
      xSnapped,
      ySnapped,
      ...value6
    };
  };
}

function fn_Eo2() {
  return !0;
}

function fn_au({
  handleId,
  nodeId,
  type,
  isValidConnection,
  edgeUpdaterType,
  onEdgeUpdate,
  onEdgeUpdateEnd
}) {
  const {
    id: flowId,
    vueFlowRef,
    connectionMode,
    connectionRadius,
    connectOnClick,
    connectionClickStartHandle,
    nodesConnectable,
    autoPanOnConnect,
    autoPanSpeed,
    findNode,
    panBy,
    startConnection,
    updateConnection,
    endConnection,
    emits,
    viewport,
    edges,
    nodes: nodes3,
    isValidConnection: isValidConnection2,
    nodeLookup
  } = fn_ze();
  let connection = null,
    isValid = !1,
    handleDomNode = null;
  function handlePointerDown(event) {
    var value;
    const value2 = toValue(type) === "target",
      value3 = fn_Gr(event),
      doc = fn_Zs(event.target),
      currentTarget = event.currentTarget;
    if (currentTarget && (value3 && event.button === 0 || !value3)) {
      let fn = function (arg) {
          to = fn_mt(arg, value7), handle = fn_Um(fn_Qn(to, viewport.value, !1, [1, 1]), connectionRadius.value, nodeLookup.value, fromHandle), value10 || (fn3(), value10 = !0);
          const value13 = fn_aa(arg, {
            handle,
            connectionMode: connectionMode.value,
            fromNodeId: toValue(nodeId),
            fromHandleId: toValue(handleId),
            fromType: value2 ? "target" : "source",
            isValidConnection: isValidConnection3,
            doc,
            lib: "vue",
            flowId,
            nodeLookup: nodeLookup.value
          }, edges.value, nodes3.value, findNode, nodeLookup.value);
          handleDomNode = value13.handleDomNode, connection = value13.connection, isValid = fn_Wm(!!handle, value13.isValid);
          const value14 = {
            ...value12,
            isValid,
            to: value13.toHandle && isValid ? fn_Jn({
              x: value13.toHandle.x,
              y: value13.toHandle.y
            }, viewport.value) : to,
            toHandle: value13.toHandle,
            toPosition: isValid && value13.toHandle ? value13.toHandle.position : const_hr[fromHandle.position],
            toNode: value13.toHandle ? nodeLookup.value.get(value13.toHandle.nodeId) : null
          };
          if (isValid && handle && value12?.toHandle && value14.toHandle && value12.toHandle.type === value14.toHandle.type && value12.toHandle.nodeId === value14.toHandle.nodeId && value12.toHandle.id === value14.toHandle.id && value12.to.x === value14.to.x && value12.to.y === value14.to.y) return;
          const value15 = handle ?? value13.toHandle;
          if (updateConnection(value15 && isValid ? fn_Jn({
            x: value15.x,
            y: value15.y
          }, viewport.value) : to, value15, fn_Xm2(!!value15, isValid)), value12 = value14, !handle && !isValid && !handleDomNode) return fn_Hi(value9);
          connection && connection.source !== connection.target && handleDomNode && (fn_Hi(value9), value9 = handleDomNode, handleDomNode.classList.add("connecting", "vue-flow__handle-connecting"), handleDomNode.classList.toggle("valid", !!isValid), handleDomNode.classList.toggle("vue-flow__handle-valid", !!isValid));
        },
        fn2 = function (arg) {
          "touches" in arg && arg.touches.length > 0 || ((handle || handleDomNode) && connection && isValid && (onEdgeUpdate ? onEdgeUpdate(arg, connection) : emits.connect(connection)), emits.connectEnd(arg), edgeUpdaterType && onEdgeUpdateEnd?.(arg), fn_Hi(value9), cancelAnimationFrame(count), endConnection(arg), value10 = !1, isValid = !1, connection = null, handleDomNode = null, doc.removeEventListener("mousemove", fn), doc.removeEventListener("mouseup", fn2), doc.removeEventListener("touchmove", fn), doc.removeEventListener("touchend", fn2));
        };
      const value4 = findNode(toValue(nodeId));
      let isValidConnection3 = toValue(isValidConnection) || isValidConnection2.value || fn_Eo2;
      !isValidConnection3 && value4 && (isValidConnection3 = (value2 ? value4.isValidSourcePos : value4.isValidTargetPos) || fn_Eo2);
      let handle,
        count = 0;
      const {
          x: value5,
          y: value6
        } = fn_mt(event),
        handleType = fn_tu(toValue(edgeUpdaterType), currentTarget),
        value7 = (value = vueFlowRef.value) == null ? void 0 : value.getBoundingClientRect();
      if (!value7 || !handleType) return;
      const value8 = fn_nu(toValue(nodeId), handleType, toValue(handleId), nodeLookup.value, connectionMode.value);
      if (!value8) return;
      let value9,
        to = fn_mt(event, value7),
        value10 = !1;
      const fn3 = () => {
          if (!autoPanOnConnect.value) return;
          const [value13, value14] = fn_Ql2(to, value7, autoPanSpeed.value);
          panBy({
            x: value13,
            y: value14
          }), count = requestAnimationFrame(fn3);
        },
        fromHandle = {
          ...value8,
          nodeId: toValue(nodeId),
          type: handleType,
          position: value8.position
        },
        fromNode = nodeLookup.value.get(toValue(nodeId)),
        value11 = {
          inProgress: !0,
          isValid: null,
          from: fn_Sn(fromNode, fromHandle, const_ge.Left, !0),
          fromHandle,
          fromPosition: fromHandle.position,
          fromNode,
          to,
          toHandle: null,
          toPosition: const_hr[fromHandle.position],
          toNode: null
        };
      startConnection({
        nodeId: toValue(nodeId),
        id: toValue(handleId),
        type: handleType,
        position: currentTarget?.getAttribute("data-handlepos") || const_ge.Top,
        ...to
      }, {
        x: value5 - value7.left,
        y: value6 - value7.top
      }), emits.connectStart({
        event,
        nodeId: toValue(nodeId),
        handleId: toValue(handleId),
        handleType
      });
      let value12 = value11;
      doc.addEventListener("mousemove", fn), doc.addEventListener("mouseup", fn2), doc.addEventListener("touchmove", fn), doc.addEventListener("touchend", fn2);
    }
  }
  function handleClick(event) {
    var connection2, connection3;
    if (!connectOnClick.value) return;
    const value = toValue(type) === "target";
    if (!connectionClickStartHandle.value) {
      emits.clickConnectStart({
        event,
        nodeId: toValue(nodeId),
        handleId: toValue(handleId)
      }), startConnection({
        nodeId: toValue(nodeId),
        type: toValue(type),
        id: toValue(handleId),
        position: const_ge.Top,
        ...fn_mt(event)
      }, void 0, !0);
      return;
    }
    let isValidConnection3 = toValue(isValidConnection) || isValidConnection2.value || fn_Eo2;
    const value2 = findNode(toValue(nodeId));
    if (!isValidConnection3 && value2 && (isValidConnection3 = (value ? value2.isValidSourcePos : value2.isValidTargetPos) || fn_Eo2), value2 && (typeof value2.connectable > "u" ? nodesConnectable.value : value2.connectable) === !1) return;
    const doc = fn_Zs(event.target),
      value3 = fn_aa(event, {
        handle: {
          nodeId: toValue(nodeId),
          id: toValue(handleId),
          type: toValue(type),
          position: const_ge.Top,
          ...fn_mt(event)
        },
        connectionMode: connectionMode.value,
        fromNodeId: connectionClickStartHandle.value.nodeId,
        fromHandleId: connectionClickStartHandle.value.id ?? null,
        fromType: connectionClickStartHandle.value.type,
        isValidConnection: isValidConnection3,
        doc,
        lib: "vue",
        flowId,
        nodeLookup: nodeLookup.value
      }, edges.value, nodes3.value, findNode, nodeLookup.value),
      value4 = ((connection2 = value3.connection) == null ? void 0 : connection2.source) === ((connection3 = value3.connection) == null ? void 0 : connection3.target);
    value3.isValid && value3.connection && !value4 && emits.connect(value3.connection), emits.clickConnectEnd(event), endConnection(event, !0);
  }
  return {
    handlePointerDown,
    handleClick
  };
}

function fn_ng() {
  return inject(const_iu, "");
}

function fn_lu(arg) {
  const id = arg ?? fn_ng() ?? "",
    nodeEl = inject(const_ru, ref(null)),
    {
      findNode,
      edges,
      emits
    } = fn_ze(),
    node3 = findNode(id);
  return node3 || emits.error(new Class_Ue(const_Ye.NODE_NOT_FOUND, id)), {
    id,
    nodeEl,
    node: node3,
    parentNode: computed(() => findNode(node3.parentNode)),
    connectedEdges: computed(() => fn_Zt([node3], edges.value))
  };
}

function fn_og() {
  return {
    doubleClick: fn_pe(),
    click: fn_pe(),
    mouseEnter: fn_pe(),
    mouseMove: fn_pe(),
    mouseLeave: fn_pe(),
    contextMenu: fn_pe(),
    dragStart: fn_pe(),
    drag: fn_pe(),
    dragStop: fn_pe()
  };
}

function fn_ig(arg, arg2) {
  const value = fn_og();
  return value.doubleClick.on(arg3 => {
    var events, value2;
    arg2.nodeDoubleClick(arg3), (value2 = (events = arg.events) == null ? void 0 : events.doubleClick) == null || value2.call(events, arg3);
  }), value.click.on(arg3 => {
    var events, value2;
    arg2.nodeClick(arg3), (value2 = (events = arg.events) == null ? void 0 : events.click) == null || value2.call(events, arg3);
  }), value.mouseEnter.on(arg3 => {
    var events, value2;
    arg2.nodeMouseEnter(arg3), (value2 = (events = arg.events) == null ? void 0 : events.mouseEnter) == null || value2.call(events, arg3);
  }), value.mouseMove.on(arg3 => {
    var events, value2;
    arg2.nodeMouseMove(arg3), (value2 = (events = arg.events) == null ? void 0 : events.mouseMove) == null || value2.call(events, arg3);
  }), value.mouseLeave.on(arg3 => {
    var events, value2;
    arg2.nodeMouseLeave(arg3), (value2 = (events = arg.events) == null ? void 0 : events.mouseLeave) == null || value2.call(events, arg3);
  }), value.contextMenu.on(arg3 => {
    var events, value2;
    arg2.nodeContextMenu(arg3), (value2 = (events = arg.events) == null ? void 0 : events.contextMenu) == null || value2.call(events, arg3);
  }), value.dragStart.on(arg3 => {
    var events, value2;
    arg2.nodeDragStart(arg3), (value2 = (events = arg.events) == null ? void 0 : events.dragStart) == null || value2.call(events, arg3);
  }), value.drag.on(arg3 => {
    var events, value2;
    arg2.nodeDrag(arg3), (value2 = (events = arg.events) == null ? void 0 : events.drag) == null || value2.call(events, arg3);
  }), value.dragStop.on(arg3 => {
    var events, value2;
    arg2.nodeDragStop(arg3), (value2 = (events = arg.events) == null ? void 0 : events.dragStop) == null || value2.call(events, arg3);
  }), Object.entries(value).reduce((total, [arg3, arg4]) => (total.emit[arg3] = arg4.trigger, total.on[arg3] = arg4.on, total), {
    emit: {},
    on: {}
  });
}

function fn_uu() {
  const {
    getSelectedNodes,
    nodeExtent,
    updateNodePositions,
    findNode,
    snapGrid,
    snapToGrid,
    nodesDraggable,
    emits
  } = fn_ze();
  return (arg, arg2 = !1) => {
    const value = snapToGrid.value ? snapGrid.value[0] : 5,
      value2 = snapToGrid.value ? snapGrid.value[1] : 5,
      value3 = arg2 ? 4 : 1,
      value4 = arg.x * value * value3,
      value5 = arg.y * value2 * value3,
      list = [];
    for (const getSelectedNode of getSelectedNodes.value) if (getSelectedNode.draggable || nodesDraggable && typeof getSelectedNode.draggable > "u") {
      const value6 = {
          x: getSelectedNode.computedPosition.x + value4,
          y: getSelectedNode.computedPosition.y + value5
        },
        {
          position
        } = fn_Hr(getSelectedNode, value6, emits.error, nodeExtent.value, getSelectedNode.parentNode ? findNode(getSelectedNode.parentNode) : void 0);
      list.push({
        id: getSelectedNode.id,
        position,
        from: getSelectedNode.position,
        distance: {
          x: arg.x,
          y: arg.y
        },
        dimensions: getSelectedNode.dimensions
      });
    }
    updateNodePositions(list, !0, !1);
  };
}

const padding = .1;

const fn_rg = arg => ((arg *= 2) <= 1 ? arg * arg * arg : (arg -= 2) * arg * arg + 2) / 2;

function setTransform() {
  return fn_ho("Viewport not initialized yet."), Promise.resolve(!1);
}

const const_sg = {
  zoomIn: setTransform,
  zoomOut: setTransform,
  zoomTo: setTransform,
  fitView: setTransform,
  setCenter: setTransform,
  fitBounds: setTransform,
  project: arg => arg,
  screenToFlowCoordinate: arg => arg,
  flowToScreenCoordinate: arg => arg,
  setViewport: setTransform,
  setTransform,
  getViewport: () => ({
    x: 0,
    y: 0,
    zoom: 1
  }),
  getTransform: () => ({
    x: 0,
    y: 0,
    zoom: 1
  }),
  viewportInitialized: !1
};

function fn_ag(arg) {
  function fn(arg2, arg3) {
    return new Promise(resolve => {
      arg.d3Selection && arg.d3Zoom ? arg.d3Zoom.interpolate(arg3?.interpolate === "linear" ? fn_Ln : const_Bo).scaleBy(fn_Ui(arg.d3Selection, arg3?.duration, arg3?.ease, () => {
        resolve(!0);
      }), arg2) : resolve(!1);
    });
  }
  function fn2(arg2, arg3, arg4, arg5) {
    return new Promise(resolve => {
      var d3Zoom;
      const {
          x: value,
          y: value2
        } = fn_Ul2({
          x: -arg2,
          y: -arg3
        }, arg.translateExtent),
        value3 = const_xn.translate(-value, -value2).scale(arg4);
      arg.d3Selection && arg.d3Zoom ? (d3Zoom = arg.d3Zoom) == null || d3Zoom.interpolate(arg5?.interpolate === "linear" ? fn_Ln : const_Bo).transform(fn_Ui(arg.d3Selection, arg5?.duration, arg5?.ease, () => {
        resolve(!0);
      }), value3) : resolve(!1);
    });
  }
  return computed(() => arg.d3Zoom && arg.d3Selection && arg.dimensions.width && arg.dimensions.height ? {
    viewportInitialized: !0,
    zoomIn: arg2 => fn(1.2, arg2),
    zoomOut: arg2 => fn(1 / 1.2, arg2),
    zoomTo: (arg2, arg3) => new Promise(resolve => {
      arg.d3Selection && arg.d3Zoom ? arg.d3Zoom.interpolate(arg3?.interpolate === "linear" ? fn_Ln : const_Bo).scaleTo(fn_Ui(arg.d3Selection, arg3?.duration, arg3?.ease, () => {
        resolve(!0);
      }), arg2) : resolve(!1);
    }),
    setViewport: (arg2, arg3) => fn2(arg2.x, arg2.y, arg2.zoom, arg3),
    setTransform: (arg2, arg3) => fn2(arg2.x, arg2.y, arg2.zoom, arg3),
    getViewport: () => ({
      x: arg.viewport.x,
      y: arg.viewport.y,
      zoom: arg.viewport.zoom
    }),
    getTransform: () => ({
      x: arg.viewport.x,
      y: arg.viewport.y,
      zoom: arg.viewport.zoom
    }),
    fitView: (arg2 = {
      padding,
      includeHiddenNodes: !1,
      duration: 0
    }) => {
      var nodes3, nodes4;
      const list = [];
      for (const node3 of arg.nodes) node3.dimensions.width && node3.dimensions.height && (arg2?.includeHiddenNodes || !node3.hidden) && (!((nodes3 = arg2.nodes) != null && nodes3.length) || (nodes4 = arg2.nodes) != null && nodes4.length && arg2.nodes.includes(node3.id)) && list.push(node3);
      if (!list.length) return Promise.resolve(!1);
      const value = fn_Lr(list),
        {
          x: value2,
          y: value3,
          zoom
        } = fn_js(value, arg.dimensions.width, arg.dimensions.height, arg2.minZoom ?? arg.minZoom, arg2.maxZoom ?? arg.maxZoom, arg2.padding ?? padding);
      return fn2(value2, value3, zoom, arg2);
    },
    setCenter: (arg2, arg3, arg4) => {
      const value = typeof arg4?.zoom < "u" ? arg4.zoom : arg.maxZoom,
        value2 = arg.dimensions.width / 2 - arg2 * value,
        value3 = arg.dimensions.height / 2 - arg3 * value;
      return fn2(value2, value3, value, arg4);
    },
    fitBounds: (arg2, arg3 = {
      padding
    }) => {
      const {
        x: value,
        y: value2,
        zoom
      } = fn_js(arg2, arg.dimensions.width, arg.dimensions.height, arg.minZoom, arg.maxZoom, arg3.padding ?? padding);
      return fn2(value, value2, zoom, arg3);
    },
    project: arg2 => fn_Qn(arg2, arg.viewport, arg.snapToGrid, arg.snapGrid),
    screenToFlowCoordinate: arg2 => {
      if (arg.vueFlowRef) {
        const {
            x: value,
            y: value2
          } = arg.vueFlowRef.getBoundingClientRect(),
          value3 = {
            x: arg2.x - value,
            y: arg2.y - value2
          };
        return fn_Qn(value3, arg.viewport, arg.snapToGrid, arg.snapGrid);
      }
      return {
        x: 0,
        y: 0
      };
    },
    flowToScreenCoordinate: arg2 => {
      if (arg.vueFlowRef) {
        const {
            x: value,
            y: value2
          } = arg.vueFlowRef.getBoundingClientRect(),
          value3 = {
            x: arg2.x + value,
            y: arg2.y + value2
          };
        return fn_Jn(value3, arg.viewport);
      }
      return {
        x: 0,
        y: 0
      };
    }
  } : const_sg);
}

function fn_Ui(arg, arg2 = 0, arg3 = fn_rg, arg4 = () => {}) {
  const value = typeof arg2 == "number" && arg2 > 0;
  return value || arg4(), value ? arg.transition().duration(arg2).ease(arg3).on("end", arg4) : arg;
}

function fn_lg(arg, arg2, arg3) {
  const value = effectScope(!0);
  return value.run(() => {
    const fn = () => {
        value.run(() => {
          let value2,
            value3,
            immediate = !!(arg3.nodes.value.length || arg3.edges.value.length);
          value2 = fn_hn([arg.modelValue, () => {
            var modelValue, value4;
            return (value4 = (modelValue = arg.modelValue) == null ? void 0 : modelValue.value) == null ? void 0 : value4.length;
          }], ([arg4]) => {
            arg4 && Array.isArray(arg4) && (value3?.pause(), arg3.setElements(arg4), !value3 && !immediate && arg4.length ? immediate = !0 : value3?.resume());
          }), value3 = fn_hn([arg3.nodes, arg3.edges, () => arg3.edges.value.length, () => arg3.nodes.value.length], ([arg4, arg5]) => {
            var modelValue;
            (modelValue = arg.modelValue) != null && modelValue.value && Array.isArray(arg.modelValue.value) && (value2?.pause(), arg.modelValue.value = [...arg4, ...arg5], nextTick(() => {
              value2?.resume();
            }));
          }, {
            immediate
          }), onScopeDispose(() => {
            value2?.stop(), value3?.stop();
          });
        });
      },
      fn2 = () => {
        value.run(() => {
          let value2,
            value3,
            immediate = !!arg3.nodes.value.length;
          value2 = fn_hn([arg.nodes, () => {
            var nodes3, value4;
            return (value4 = (nodes3 = arg.nodes) == null ? void 0 : nodes3.value) == null ? void 0 : value4.length;
          }], ([arg4]) => {
            arg4 && Array.isArray(arg4) && (value3?.pause(), arg3.setNodes(arg4), !value3 && !immediate && arg4.length ? immediate = !0 : value3?.resume());
          }), value3 = fn_hn([arg3.nodes, () => arg3.nodes.value.length], ([arg4]) => {
            var nodes3;
            (nodes3 = arg.nodes) != null && nodes3.value && Array.isArray(arg.nodes.value) && (value2?.pause(), arg.nodes.value = [...arg4], nextTick(() => {
              value2?.resume();
            }));
          }, {
            immediate
          }), onScopeDispose(() => {
            value2?.stop(), value3?.stop();
          });
        });
      },
      fn3 = () => {
        value.run(() => {
          let value2,
            value3,
            immediate = !!arg3.edges.value.length;
          value2 = fn_hn([arg.edges, () => {
            var edges, value4;
            return (value4 = (edges = arg.edges) == null ? void 0 : edges.value) == null ? void 0 : value4.length;
          }], ([arg4]) => {
            arg4 && Array.isArray(arg4) && (value3?.pause(), arg3.setEdges(arg4), !value3 && !immediate && arg4.length ? immediate = !0 : value3?.resume());
          }), value3 = fn_hn([arg3.edges, () => arg3.edges.value.length], ([arg4]) => {
            var edges;
            (edges = arg.edges) != null && edges.value && Array.isArray(arg.edges.value) && (value2?.pause(), arg.edges.value = [...arg4], nextTick(() => {
              value2?.resume();
            }));
          }, {
            immediate
          }), onScopeDispose(() => {
            value2?.stop(), value3?.stop();
          });
        });
      },
      fn4 = () => {
        value.run(() => {
          watch(() => arg2.maxZoom, () => {
            arg2.maxZoom && fn_Ge(arg2.maxZoom) && arg3.setMaxZoom(arg2.maxZoom);
          }, {
            immediate: !0
          });
        });
      },
      fn5 = () => {
        value.run(() => {
          watch(() => arg2.minZoom, () => {
            arg2.minZoom && fn_Ge(arg2.minZoom) && arg3.setMinZoom(arg2.minZoom);
          }, {
            immediate: !0
          });
        });
      },
      fn6 = () => {
        value.run(() => {
          watch(() => arg2.translateExtent, () => {
            arg2.translateExtent && fn_Ge(arg2.translateExtent) && arg3.setTranslateExtent(arg2.translateExtent);
          }, {
            immediate: !0
          });
        });
      },
      fn7 = () => {
        value.run(() => {
          watch(() => arg2.nodeExtent, () => {
            arg2.nodeExtent && fn_Ge(arg2.nodeExtent) && arg3.setNodeExtent(arg2.nodeExtent);
          }, {
            immediate: !0
          });
        });
      },
      fn8 = () => {
        value.run(() => {
          watch(() => arg2.applyDefault, () => {
            fn_Ge(arg2.applyDefault) && (arg3.applyDefault.value = arg2.applyDefault);
          }, {
            immediate: !0
          });
        });
      },
      fn9 = () => {
        value.run(() => {
          const fn11 = async arg4 => {
            let value2 = arg4;
            typeof arg2.autoConnect == "function" && (value2 = await arg2.autoConnect(arg4)), value2 !== !1 && arg3.addEdges([value2]);
          };
          watch(() => arg2.autoConnect, () => {
            fn_Ge(arg2.autoConnect) && (arg3.autoConnect.value = arg2.autoConnect);
          }, {
            immediate: !0
          }), watch(arg3.autoConnect, (arg4, arg5, arg6) => {
            arg4 ? arg3.onConnect(fn11) : arg3.hooks.value.connect.off(fn11), arg6(() => {
              arg3.hooks.value.connect.off(fn11);
            });
          }, {
            immediate: !0
          });
        });
      },
      fn10 = () => {
        const list = ["id", "modelValue", "translateExtent", "nodeExtent", "edges", "nodes", "maxZoom", "minZoom", "applyDefault", "autoConnect"];
        for (const item of Object.keys(arg2)) {
          const value2 = item;
          if (!list.includes(value2)) {
            const value3 = toRef(() => arg2[value2]),
              value4 = arg3[value2];
            isRef(value4) && value.run(() => {
              watch(value3, value5 => {
                fn_Ge(value5) && (value4.value = value5);
              }, {
                immediate: !0
              });
            });
          }
        }
      };
    fn(), fn2(), fn3(), fn5(), fn4(), fn6(), fn7(), fn8(), fn9(), fn10();
  }), () => value.stop();
}

function fn_ug() {
  return {
    edgesChange: fn_pe(),
    nodesChange: fn_pe(),
    nodeDoubleClick: fn_pe(),
    nodeClick: fn_pe(),
    nodeMouseEnter: fn_pe(),
    nodeMouseMove: fn_pe(),
    nodeMouseLeave: fn_pe(),
    nodeContextMenu: fn_pe(),
    nodeDragStart: fn_pe(),
    nodeDrag: fn_pe(),
    nodeDragStop: fn_pe(),
    nodesInitialized: fn_pe(),
    miniMapNodeClick: fn_pe(),
    miniMapNodeDoubleClick: fn_pe(),
    miniMapNodeMouseEnter: fn_pe(),
    miniMapNodeMouseMove: fn_pe(),
    miniMapNodeMouseLeave: fn_pe(),
    connect: fn_pe(),
    connectStart: fn_pe(),
    connectEnd: fn_pe(),
    clickConnectStart: fn_pe(),
    clickConnectEnd: fn_pe(),
    paneReady: fn_pe(),
    init: fn_pe(),
    move: fn_pe(),
    moveStart: fn_pe(),
    moveEnd: fn_pe(),
    selectionDragStart: fn_pe(),
    selectionDrag: fn_pe(),
    selectionDragStop: fn_pe(),
    selectionContextMenu: fn_pe(),
    selectionStart: fn_pe(),
    selectionEnd: fn_pe(),
    viewportChangeStart: fn_pe(),
    viewportChange: fn_pe(),
    viewportChangeEnd: fn_pe(),
    paneScroll: fn_pe(),
    paneClick: fn_pe(),
    paneContextMenu: fn_pe(),
    paneMouseEnter: fn_pe(),
    paneMouseMove: fn_pe(),
    paneMouseLeave: fn_pe(),
    edgeContextMenu: fn_pe(),
    edgeMouseEnter: fn_pe(),
    edgeMouseMove: fn_pe(),
    edgeMouseLeave: fn_pe(),
    edgeDoubleClick: fn_pe(),
    edgeClick: fn_pe(),
    edgeUpdateStart: fn_pe(),
    edgeUpdate: fn_pe(),
    edgeUpdateEnd: fn_pe(),
    updateNodeInternals: fn_pe(),
    error: fn_pe(arg => fn_ho(arg.message))
  };
}

function fn_cg(arg, arg2) {
  const currentInstance = getCurrentInstance();
  onBeforeMount(() => {
    for (const [item, item2] of Object.entries(arg2.value)) {
      const fn2 = arg3 => {
        arg(item, arg3);
      };
      item2.setEmitter(fn2), fn_Wn(item2.removeEmitter), item2.setHasEmitListeners(() => fn(item)), fn_Wn(item2.removeHasEmitListeners);
    }
  });
  function fn(arg3) {
    var props;
    const value = fn_dg(arg3);
    return !!((props = currentInstance?.vnode.props) != null && props[value]);
  }
}

function fn_dg(arg) {
  const [value, ...value2] = arg.split(":");
  return `on${value.replace(/(?:^|-)(\w)/g, (arg2, arg3) => arg3.toUpperCase())}${value2.length ? `:${value2.join(":")}` : ""}`;
}

function fn_cu() {
  return {
    vueFlowRef: null,
    viewportRef: null,
    nodes: [],
    edges: [],
    connectionLookup: new Map(),
    nodeTypes: {},
    edgeTypes: {},
    initialized: !1,
    dimensions: {
      width: 0,
      height: 0
    },
    viewport: {
      x: 0,
      y: 0,
      zoom: 1
    },
    d3Zoom: null,
    d3Selection: null,
    d3ZoomHandler: null,
    minZoom: .5,
    maxZoom: 2,
    translateExtent: [[Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY], [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]],
    nodeExtent: [[Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY], [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]],
    selectionMode: const_Vr.Full,
    paneDragging: !1,
    preventScrolling: !0,
    zoomOnScroll: !0,
    zoomOnPinch: !0,
    zoomOnDoubleClick: !0,
    panOnScroll: !1,
    panOnScrollSpeed: .5,
    panOnScrollMode: const_Hn.Free,
    paneClickDistance: 0,
    panOnDrag: !0,
    edgeUpdaterRadius: 10,
    onlyRenderVisibleElements: !1,
    defaultViewport: {
      x: 0,
      y: 0,
      zoom: 1
    },
    nodesSelectionActive: !1,
    userSelectionActive: !1,
    userSelectionRect: null,
    defaultMarkerColor: "#b1b1b7",
    connectionLineStyle: {},
    connectionLineType: null,
    connectionLineOptions: {
      type: const_Kt.Bezier,
      style: {}
    },
    connectionMode: const_Yt.Loose,
    connectionStartHandle: null,
    connectionEndHandle: null,
    connectionClickStartHandle: null,
    connectionPosition: {
      x: Number.NaN,
      y: Number.NaN
    },
    connectionRadius: 20,
    connectOnClick: !0,
    connectionStatus: null,
    isValidConnection: null,
    snapGrid: [15, 15],
    snapToGrid: !1,
    edgesUpdatable: !1,
    edgesFocusable: !0,
    nodesFocusable: !0,
    nodesConnectable: !0,
    nodesDraggable: !0,
    nodeDragThreshold: 1,
    elementsSelectable: !0,
    selectNodesOnDrag: !0,
    multiSelectionActive: !1,
    selectionKeyCode: "Shift",
    multiSelectionKeyCode: fn_to() ? "Meta" : "Control",
    zoomActivationKeyCode: fn_to() ? "Meta" : "Control",
    deleteKeyCode: "Backspace",
    panActivationKeyCode: "Space",
    hooks: fn_ug(),
    applyDefault: !0,
    autoConnect: !1,
    fitViewOnInit: !1,
    fitViewOnInitDone: !1,
    noDragClassName: "nodrag",
    noWheelClassName: "nowheel",
    noPanClassName: "nopan",
    defaultEdgeOptions: void 0,
    elevateEdgesOnSelect: !1,
    elevateNodesOnSelect: !0,
    autoPanOnNodeDrag: !0,
    autoPanOnConnect: !0,
    autoPanSpeed: 15,
    disableKeyboardA11y: !1,
    ariaLiveMessage: ""
  };
}

const const_fg = ["id", "vueFlowRef", "viewportRef", "initialized", "modelValue", "nodes", "edges", "maxZoom", "minZoom", "translateExtent", "hooks", "defaultEdgeOptions"];

function fn_hg(arg, arg2, arg3) {
  const viewportHelper = fn_ag(arg),
    updateNodeInternals = arg4 => {
      const value = arg4 ?? [];
      arg.hooks.updateNodeInternals.trigger(value);
    },
    getIncomers = arg4 => fn_Nm2(arg4, arg.nodes, arg.edges),
    getOutgoers = arg4 => fn_Em2(arg4, arg.nodes, arg.edges),
    getConnectedEdges = arg4 => fn_Zt(arg4, arg.edges),
    getHandleConnections = ({
      id,
      type,
      nodeId
    }) => {
      var value;
      const value2 = id ? `-${type}-${id}` : `-${type}`;
      return Array.from(((value = arg.connectionLookup.get(`${nodeId}${value2}`)) == null ? void 0 : value.values()) ?? []);
    },
    findNode = arg4 => {
      if (arg4) return arg2.value.get(arg4);
    },
    findEdge = arg4 => {
      if (arg4) return arg3.value.get(arg4);
    },
    updateNodePositions = (arg4, arg5, dragging) => {
      var computedPosition, computedPosition2;
      const list = [];
      for (const item of arg4) {
        const value = {
          id: item.id,
          type: "position",
          dragging,
          from: item.from
        };
        if (arg5 && (value.position = item.position, item.parentNode)) {
          const value2 = findNode(item.parentNode);
          value.position = {
            x: value.position.x - (((computedPosition = value2?.computedPosition) == null ? void 0 : computedPosition.x) ?? 0),
            y: value.position.y - (((computedPosition2 = value2?.computedPosition) == null ? void 0 : computedPosition2.y) ?? 0)
          };
        }
        list.push(value);
      }
      list?.length && arg.hooks.nodesChange.trigger(list);
    },
    updateNodeDimensions = arg4 => {
      if (!arg.vueFlowRef) return;
      const element = arg.vueFlowRef.querySelector(".vue-flow__transformationpane");
      if (!element) return;
      const computedStyle = window.getComputedStyle(element),
        {
          m22
        } = new window.DOMMatrixReadOnly(computedStyle.transform),
        list = [];
      for (const item of arg4) {
        const value = item,
          value2 = findNode(value.id);
        if (value2) {
          const dimensions = fn__i(value.nodeElement);
          if (dimensions.width && dimensions.height && (value2.dimensions.width !== dimensions.width || value2.dimensions.height !== dimensions.height || value.forceUpdate)) {
            const boundingClientRect = value.nodeElement.getBoundingClientRect();
            value2.dimensions = dimensions, value2.handleBounds.source = fn_la("source", value.nodeElement, boundingClientRect, m22, value2.id), value2.handleBounds.target = fn_la("target", value.nodeElement, boundingClientRect, m22, value2.id), list.push({
              id: value2.id,
              type: "dimensions",
              dimensions
            });
          }
        }
      }
      !arg.fitViewOnInitDone && arg.fitViewOnInit && viewportHelper.value.fitView().then(() => {
        arg.fitViewOnInitDone = !0;
      }), list.length && arg.hooks.nodesChange.trigger(list);
    },
    fn = (arg4, arg5) => {
      const set = new Set(),
        set2 = new Set();
      for (const item of arg4) fn_nn(item) ? set.add(item.id) : fn_Ut(item) && set2.add(item.id);
      const value = fn_Vt2(arg2.value, set, !0),
        value2 = fn_Vt2(arg3.value, set2);
      if (arg.multiSelectionActive) {
        for (const item of set) value.push(fn_Bt(item, arg5));
        for (const item of set2) value2.push(fn_Bt(item, arg5));
      }
      value.length && arg.hooks.nodesChange.trigger(value), value2.length && arg.hooks.edgesChange.trigger(value2);
    },
    addSelectedNodes = arg4 => {
      if (arg.multiSelectionActive) {
        const value = arg4.map(item => fn_Bt(item.id, !0));
        arg.hooks.nodesChange.trigger(value);
        return;
      }
      arg.hooks.nodesChange.trigger(fn_Vt2(arg2.value, new Set(arg4.map(item => item.id)), !0)), arg.hooks.edgesChange.trigger(fn_Vt2(arg3.value));
    },
    addSelectedEdges = arg4 => {
      if (arg.multiSelectionActive) {
        const value = arg4.map(item => fn_Bt(item.id, !0));
        arg.hooks.edgesChange.trigger(value);
        return;
      }
      arg.hooks.edgesChange.trigger(fn_Vt2(arg3.value, new Set(arg4.map(item => item.id)))), arg.hooks.nodesChange.trigger(fn_Vt2(arg2.value, new Set(), !0));
    },
    addSelectedElements = arg4 => {
      fn(arg4, !0);
    },
    removeSelectedNodes = arg4 => {
      const value = (arg4 || arg.nodes).map(item => (item.selected = !1, fn_Bt(item.id, !1)));
      arg.hooks.nodesChange.trigger(value);
    },
    removeSelectedEdges = arg4 => {
      const value = (arg4 || arg.edges).map(item => (item.selected = !1, fn_Bt(item.id, !1)));
      arg.hooks.edgesChange.trigger(value);
    },
    removeSelectedElements = arg4 => {
      if (!arg4 || !arg4.length) return fn([], !1);
      const value = arg4.reduce((total, item) => {
        const value2 = fn_Bt(item.id, !1);
        return fn_nn(item) ? total.nodes.push(value2) : total.edges.push(value2), total;
      }, {
        nodes: [],
        edges: []
      });
      value.nodes.length && arg.hooks.nodesChange.trigger(value.nodes), value.edges.length && arg.hooks.edgesChange.trigger(value.edges);
    },
    setMinZoom = minZoom => {
      var d3Zoom;
      (d3Zoom = arg.d3Zoom) == null || d3Zoom.scaleExtent([minZoom, arg.maxZoom]), arg.minZoom = minZoom;
    },
    setMaxZoom = maxZoom => {
      var d3Zoom;
      (d3Zoom = arg.d3Zoom) == null || d3Zoom.scaleExtent([arg.minZoom, maxZoom]), arg.maxZoom = maxZoom;
    },
    setTranslateExtent = translateExtent => {
      var d3Zoom;
      (d3Zoom = arg.d3Zoom) == null || d3Zoom.translateExtent(translateExtent), arg.translateExtent = translateExtent;
    },
    setNodeExtent = nodeExtent => {
      arg.nodeExtent = nodeExtent, updateNodeInternals();
    },
    setPaneClickDistance = arg4 => {
      var d3Zoom;
      (d3Zoom = arg.d3Zoom) == null || d3Zoom.clickDistance(arg4);
    },
    setInteractive = elementsSelectable => {
      arg.nodesDraggable = elementsSelectable, arg.nodesConnectable = elementsSelectable, arg.elementsSelectable = elementsSelectable;
    },
    setNodes = arg4 => {
      const value = arg4 instanceof Function ? arg4(arg.nodes) : arg4;
      !arg.initialized && !value.length || (arg.nodes = fn_ua(value, findNode, arg.hooks.error.trigger));
    },
    setEdges = arg4 => {
      const value = arg4 instanceof Function ? arg4(arg.edges) : arg4;
      if (!arg.initialized && !value.length) return;
      const edges = fn_Yi2(value, arg.isValidConnection, findNode, findEdge, arg.hooks.error.trigger, arg.defaultEdgeOptions, arg.nodes, arg.edges);
      fn_Gi(arg.connectionLookup, arg3.value, edges), arg.edges = edges;
    },
    setElements = arg4 => {
      const value = arg4 instanceof Function ? arg4([...arg.nodes, ...arg.edges]) : arg4;
      !arg.initialized && !value.length || (setNodes(value.filter(fn_nn)), setEdges(value.filter(fn_Ut)));
    },
    addNodes = arg4 => {
      let value = arg4 instanceof Function ? arg4(arg.nodes) : arg4;
      value = Array.isArray(value) ? value : [value];
      const value2 = fn_ua(value, findNode, arg.hooks.error.trigger),
        list = [];
      for (const item of value2) list.push(fn_ea(item));
      list.length && arg.hooks.nodesChange.trigger(list);
    },
    addEdges = arg4 => {
      let value = arg4 instanceof Function ? arg4(arg.edges) : arg4;
      value = Array.isArray(value) ? value : [value];
      const value2 = fn_Yi2(value, arg.isValidConnection, findNode, findEdge, arg.hooks.error.trigger, arg.defaultEdgeOptions, arg.nodes, arg.edges),
        list = [];
      for (const item of value2) list.push(fn_ea(item));
      list.length && arg.hooks.edgesChange.trigger(list);
    },
    removeNodes = (arg4, arg5 = !0, arg6 = !1) => {
      const value = arg4 instanceof Function ? arg4(arg.nodes) : arg4,
        value2 = Array.isArray(value) ? value : [value],
        list = [],
        list2 = [];
      function fn3(arg7) {
        const value3 = getConnectedEdges(arg7);
        for (const item of value3) (!fn_Ge(item.deletable) || item.deletable) && list2.push(fn_na(item.id, item.source, item.target, item.sourceHandle, item.targetHandle));
      }
      function fn4(arg7) {
        const list3 = [];
        for (const node3 of arg.nodes) node3.parentNode === arg7 && list3.push(node3);
        if (list3.length) {
          for (const item of list3) list.push(fn_ta(item.id));
          arg5 && fn3(list3);
          for (const item of list3) fn4(item.id);
        }
      }
      for (const item of value2) {
        const value3 = typeof item == "string" ? findNode(item) : item;
        value3 && (fn_Ge(value3.deletable) && !value3.deletable || (list.push(fn_ta(value3.id)), arg5 && fn3([value3]), arg6 && fn4(value3.id)));
      }
      list2.length && arg.hooks.edgesChange.trigger(list2), list.length && arg.hooks.nodesChange.trigger(list);
    },
    removeEdges = arg4 => {
      const value = arg4 instanceof Function ? arg4(arg.edges) : arg4,
        value2 = Array.isArray(value) ? value : [value],
        list = [];
      for (const item of value2) {
        const value3 = typeof item == "string" ? findEdge(item) : item;
        value3 && (fn_Ge(value3.deletable) && !value3.deletable || list.push(fn_na(typeof item == "string" ? item : item.id, value3.source, value3.target, value3.sourceHandle, value3.targetHandle)));
      }
      arg.hooks.edgesChange.trigger(list);
    },
    updateEdge = (arg4, arg5, arg6 = !0) => {
      const value = findEdge(arg4.id);
      if (!value) return !1;
      const value2 = arg.edges.indexOf(value),
        value3 = fn_Zm2(arg4, arg5, value, arg6, arg.hooks.error.trigger);
      if (value3) {
        const [value4] = fn_Yi2([value3], arg.isValidConnection, findNode, findEdge, arg.hooks.error.trigger, arg.defaultEdgeOptions, arg.nodes, arg.edges);
        return arg.edges = arg.edges.map((edge, index) => index === value2 ? value4 : edge), fn_Gi(arg.connectionLookup, arg3.value, [value4]), value4;
      }
      return !1;
    },
    updateEdgeData = (arg4, arg5, arg6 = {
      replace: !1
    }) => {
      const value = findEdge(arg4);
      if (!value) return;
      const value2 = typeof arg5 == "function" ? arg5(value) : arg5;
      value.data = arg6.replace ? value2 : {
        ...value.data,
        ...value2
      };
    },
    applyNodeChanges = arg4 => fn_Qs2(arg4, arg.nodes),
    applyEdgeChanges = arg4 => {
      const value = fn_Qs2(arg4, arg.edges);
      return fn_Gi(arg.connectionLookup, arg3.value, value), value;
    },
    updateNode = (arg4, arg5, arg6 = {
      replace: !1
    }) => {
      const value = findNode(arg4);
      if (!value) return;
      const value2 = typeof arg5 == "function" ? arg5(value) : arg5;
      arg6.replace ? arg.nodes.splice(arg.nodes.indexOf(value), 1, value2) : Object.assign(value, value2);
    },
    updateNodeData = (arg4, arg5, arg6 = {
      replace: !1
    }) => {
      const value = findNode(arg4);
      if (!value) return;
      const value2 = typeof arg5 == "function" ? arg5(value) : arg5;
      value.data = arg6.replace ? value2 : {
        ...value.data,
        ...value2
      };
    },
    startConnection = (connectionClickStartHandle, connectionPosition, arg4 = !1) => {
      arg4 ? arg.connectionClickStartHandle = connectionClickStartHandle : arg.connectionStartHandle = connectionClickStartHandle, arg.connectionEndHandle = null, arg.connectionStatus = null, connectionPosition && (arg.connectionPosition = connectionPosition);
    },
    updateConnection = (connectionPosition, connectionEndHandle = null, connectionStatus = null) => {
      arg.connectionStartHandle && (arg.connectionPosition = connectionPosition, arg.connectionEndHandle = connectionEndHandle, arg.connectionStatus = connectionStatus);
    },
    endConnection = (arg4, arg5) => {
      arg.connectionPosition = {
        x: Number.NaN,
        y: Number.NaN
      }, arg.connectionEndHandle = null, arg.connectionStatus = null, arg5 ? arg.connectionClickStartHandle = null : arg.connectionStartHandle = null;
    },
    fn2 = arg4 => {
      const value = fn_km(arg4),
        value2 = value ? null : fn_Rn2(arg4) ? arg4 : findNode(arg4.id);
      return !value && !value2 ? [null, null, value] : [value ? arg4 : fn_oi2(value2), value2, value];
    },
    getIntersectingNodes = (arg4, arg5 = !0, arg6 = arg.nodes) => {
      const [value, value2, value3] = fn2(arg4);
      if (!value) return [];
      const list = [];
      for (const item of arg6 || arg.nodes) {
        if (!value3 && (item.id === value2.id || !item.computedPosition)) continue;
        const value4 = fn_oi2(item),
          value5 = fn_ii(value4, value);
        (arg5 && value5 > 0 || value5 >= value4.width * value4.height || value5 >= Number(value.width) * Number(value.height)) && list.push(item);
      }
      return list;
    },
    isNodeIntersecting = (arg4, arg5, arg6 = !0) => {
      const [value] = fn2(arg4);
      if (!value) return !1;
      const value2 = fn_ii(value, arg5);
      return arg6 && value2 > 0 || value2 >= Number(value.width) * Number(value.height);
    },
    panBy = arg4 => {
      const {
        viewport,
        dimensions,
        d3Zoom,
        d3Selection,
        translateExtent
      } = arg;
      if (!d3Zoom || !d3Selection || !arg4.x && !arg4.y) return !1;
      const value = const_xn.translate(viewport.x + arg4.x, viewport.y + arg4.y).scale(viewport.zoom),
        list = [[0, 0], [dimensions.width, dimensions.height]],
        value2 = d3Zoom.constrain()(value, list, translateExtent),
        value3 = arg.viewport.x !== value2.x || arg.viewport.y !== value2.y || arg.viewport.zoom !== value2.k;
      return d3Zoom.transform(d3Selection, value2), value3;
    },
    setState = arg4 => {
      const value = arg4 instanceof Function ? arg4(arg) : arg4,
        list = ["d3Zoom", "d3Selection", "d3ZoomHandler", "viewportRef", "vueFlowRef", "dimensions", "hooks"];
      fn_Ge(value.defaultEdgeOptions) && (arg.defaultEdgeOptions = value.defaultEdgeOptions);
      const value2 = value.modelValue || value.nodes || value.edges ? [] : void 0;
      value2 && (value.modelValue && value2.push(...value.modelValue), value.nodes && value2.push(...value.nodes), value.edges && value2.push(...value.edges), setElements(value2));
      const fn3 = () => {
        fn_Ge(value.maxZoom) && setMaxZoom(value.maxZoom), fn_Ge(value.minZoom) && setMinZoom(value.minZoom), fn_Ge(value.translateExtent) && setTranslateExtent(value.translateExtent);
      };
      for (const item of Object.keys(value)) {
        const value3 = item,
          value4 = value[value3];
        ![...const_fg, ...list].includes(value3) && fn_Ge(value4) && (arg[value3] = value4);
      }
      fn_tr(() => arg.d3Zoom).not.toBeNull().then(fn3), arg.initialized || (arg.initialized = !0);
    };
  return {
    updateNodePositions,
    updateNodeDimensions,
    setElements,
    setNodes,
    setEdges,
    addNodes,
    addEdges,
    removeNodes,
    removeEdges,
    findNode,
    findEdge,
    updateEdge,
    updateEdgeData,
    updateNode,
    updateNodeData,
    applyEdgeChanges,
    applyNodeChanges,
    addSelectedElements,
    addSelectedNodes,
    addSelectedEdges,
    setMinZoom,
    setMaxZoom,
    setTranslateExtent,
    setNodeExtent,
    setPaneClickDistance,
    removeSelectedElements,
    removeSelectedNodes,
    removeSelectedEdges,
    startConnection,
    updateConnection,
    endConnection,
    setInteractive,
    setState,
    getIntersectingNodes,
    getIncomers,
    getOutgoers,
    getConnectedEdges,
    getHandleConnections,
    isNodeIntersecting,
    panBy,
    fitView: arg4 => viewportHelper.value.fitView(arg4),
    zoomIn: arg4 => viewportHelper.value.zoomIn(arg4),
    zoomOut: arg4 => viewportHelper.value.zoomOut(arg4),
    zoomTo: (arg4, arg5) => viewportHelper.value.zoomTo(arg4, arg5),
    setViewport: (arg4, arg5) => viewportHelper.value.setViewport(arg4, arg5),
    setTransform: (arg4, arg5) => viewportHelper.value.setTransform(arg4, arg5),
    getViewport: () => viewportHelper.value.getViewport(),
    getTransform: () => viewportHelper.value.getTransform(),
    setCenter: (arg4, arg5, arg6) => viewportHelper.value.setCenter(arg4, arg5, arg6),
    fitBounds: (arg4, arg5) => viewportHelper.value.fitBounds(arg4, arg5),
    project: arg4 => viewportHelper.value.project(arg4),
    screenToFlowCoordinate: arg4 => viewportHelper.value.screenToFlowCoordinate(arg4),
    flowToScreenCoordinate: arg4 => viewportHelper.value.flowToScreenCoordinate(arg4),
    toObject: () => {
      const nodes3 = [],
        edges = [];
      for (const node3 of arg.nodes) {
        const {
          computedPosition,
          handleBounds,
          selected,
          dimensions,
          isParent,
          resizing,
          dragging,
          events,
          ...value
        } = node3;
        nodes3.push(value);
      }
      for (const edge of arg.edges) {
        const {
          selected,
          sourceNode,
          targetNode,
          events,
          ...value
        } = edge;
        edges.push(value);
      }
      return JSON.parse(JSON.stringify({
        nodes: nodes3,
        edges,
        position: [arg.viewport.x, arg.viewport.y],
        zoom: arg.viewport.zoom,
        viewport: arg.viewport
      }));
    },
    fromObject: arg4 => new Promise(resolve => {
      const {
        nodes: nodes3,
        edges,
        position,
        zoom,
        viewport
      } = arg4;
      nodes3 && setNodes(nodes3), edges && setEdges(edges);
      const [value, value2] = viewport?.x && viewport?.y ? [viewport.x, viewport.y] : position ?? [null, null];
      if (value && value2) {
        const zoom2 = viewport?.zoom || zoom || arg.viewport.zoom;
        return fn_tr(() => viewportHelper.value.viewportInitialized).toBe(!0).then(() => {
          viewportHelper.value.setViewport({
            x: value,
            y: value2,
            zoom: zoom2
          }).then(() => {
            resolve(!0);
          });
        });
      } else resolve(!0);
    }),
    updateNodeInternals,
    viewportHelper,
    $reset: () => {
      const value = fn_cu();
      if (arg.edges = [], arg.nodes = [], arg.d3Zoom && arg.d3Selection) {
        const value2 = const_xn.translate(value.defaultViewport.x ?? 0, value.defaultViewport.y ?? 0).scale(fn_an(value.defaultViewport.zoom ?? 1, value.minZoom, value.maxZoom)),
          boundingClientRect = arg.viewportRef.getBoundingClientRect(),
          list = [[0, 0], [boundingClientRect.width, boundingClientRect.height]],
          value3 = arg.d3Zoom.constrain()(value2, list, value.translateExtent);
        arg.d3Zoom.transform(arg.d3Selection, value3);
      }
      setState(value);
    },
    $destroy: () => {}
  };
}

const const_pg = ["data-id", "data-handleid", "data-nodeid", "data-handlepos"];

const const_vg = {
  name: "Handle",
  compatConfig: {
    MODE: 3
  }
};

export const const_Xt = defineComponent({
  ...const_vg,
  props: {
    id: {
      default: null
    },
    type: {},
    position: {
      default: () => const_ge.Top
    },
    isValidConnection: {
      type: Function
    },
    connectable: {
      type: [Boolean, Number, String, Function],
      default: void 0
    },
    connectableStart: {
      type: Boolean,
      default: !0
    },
    connectableEnd: {
      type: Boolean,
      default: !0
    }
  },
  setup(arg, {
    expose
  }) {
    const propsRestProxy = createPropsRestProxy(arg, ["position", "connectable", "connectableStart", "connectableEnd", "id"]),
      type = toRef(() => propsRestProxy.type ?? "source"),
      isValidConnection = toRef(() => propsRestProxy.isValidConnection ?? null),
      {
        id,
        connectionStartHandle,
        connectionClickStartHandle,
        connectionEndHandle,
        vueFlowRef,
        nodesConnectable,
        noDragClassName,
        noPanClassName
      } = fn_ze(),
      {
        id: nodeId,
        node: node3,
        nodeEl,
        connectedEdges
      } = fn_lu(),
      handle = ref(),
      connectablestart = toRef(() => typeof arg.connectableStart < "u" ? arg.connectableStart : !0),
      connectableend = toRef(() => typeof arg.connectableEnd < "u" ? arg.connectableEnd : !0),
      value = toRef(() => {
        var value2, value3, value4, value5, value6, value7;
        return ((value2 = connectionStartHandle.value) == null ? void 0 : value2.nodeId) === nodeId && ((value3 = connectionStartHandle.value) == null ? void 0 : value3.id) === arg.id && ((value4 = connectionStartHandle.value) == null ? void 0 : value4.type) === type.value || ((value5 = connectionEndHandle.value) == null ? void 0 : value5.nodeId) === nodeId && ((value6 = connectionEndHandle.value) == null ? void 0 : value6.id) === arg.id && ((value7 = connectionEndHandle.value) == null ? void 0 : value7.type) === type.value;
      }),
      connecting = toRef(() => {
        var value2, value3, value4;
        return ((value2 = connectionClickStartHandle.value) == null ? void 0 : value2.nodeId) === nodeId && ((value3 = connectionClickStartHandle.value) == null ? void 0 : value3.id) === arg.id && ((value4 = connectionClickStartHandle.value) == null ? void 0 : value4.type) === type.value;
      }),
      {
        handlePointerDown,
        handleClick
      } = fn_au({
        nodeId,
        handleId: arg.id,
        isValidConnection,
        type
      }),
      connectable = computed(() => typeof arg.connectable == "string" && arg.connectable === "single" ? !connectedEdges.value.some(connectedEdge => {
        const value2 = connectedEdge[`${type.value}Handle`];
        return connectedEdge[type.value] !== nodeId ? !1 : value2 ? value2 === arg.id : !0;
      }) : typeof arg.connectable == "number" ? connectedEdges.value.filter(connectedEdge => {
        const value2 = connectedEdge[`${type.value}Handle`];
        return connectedEdge[type.value] !== nodeId ? !1 : value2 ? value2 === arg.id : !0;
      }).length < arg.connectable : typeof arg.connectable == "function" ? arg.connectable(node3, connectedEdges.value) : fn_Ge(arg.connectable) ? arg.connectable : nodesConnectable.value);
    onMounted(() => {
      var value2;
      if (!node3.dimensions.width || !node3.dimensions.height) return;
      const value3 = (value2 = node3.handleBounds[type.value]) == null ? void 0 : value2.find(item => item.id === arg.id);
      if (!vueFlowRef.value || value3) return;
      const element = vueFlowRef.value.querySelector(".vue-flow__transformationpane");
      if (!nodeEl.value || !handle.value || !element || !arg.id) return;
      const boundingClientRect = nodeEl.value.getBoundingClientRect(),
        boundingClientRect2 = handle.value.getBoundingClientRect(),
        computedStyle = window.getComputedStyle(element),
        {
          m22
        } = new window.DOMMatrixReadOnly(computedStyle.transform),
        value4 = {
          id: arg.id,
          position: arg.position,
          x: (boundingClientRect2.left - boundingClientRect.left) / m22,
          y: (boundingClientRect2.top - boundingClientRect.top) / m22,
          type: type.value,
          nodeId,
          ...fn__i(handle.value)
        };
      node3.handleBounds[type.value] = [...(node3.handleBounds[type.value] ?? []), value4];
    });
    function handleTouchstartPassive(arg2) {
      const value2 = fn_Gr(arg2);
      connectable.value && connectablestart.value && (value2 && arg2.button === 0 || !value2) && handlePointerDown(arg2);
    }
    function handleClick2(arg2) {
      !nodeId || !connectionClickStartHandle.value && !connectablestart.value || connectable.value && handleClick(arg2);
    }
    return expose({
      handleClick,
      handlePointerDown,
      onClick: handleClick2,
      onPointerDown: handleTouchstartPassive
    }), (arg2, arg3) => (openBlock(), createElementBlock("div", {
      ref_key: "handle",
      ref: handle,
      "data-id": `${unref(id)}-${unref(nodeId)}-${arg.id}-${type.value}`,
      "data-handleid": arg.id,
      "data-nodeid": unref(nodeId),
      "data-handlepos": arg2.position,
      class: normalizeClass(["vue-flow__handle", [`vue-flow__handle-${arg2.position}`, `vue-flow__handle-${arg.id}`, unref(noDragClassName), unref(noPanClassName), type.value, {
        connectable: connectable.value,
        connecting: connecting.value,
        connectablestart: connectablestart.value,
        connectableend: connectableend.value,
        connectionindicator: connectable.value && (connectablestart.value && !value.value || connectableend.value && value.value)
      }]]),
      onMousedown: handleTouchstartPassive,
      onTouchstartPassive: handleTouchstartPassive,
      onClick: handleClick2
    }, [renderSlot(arg2.$slots, "default", {
      id: arg2.id
    })], 42, const_pg));
  }
});

const fn_Si = function ({
  sourcePosition = const_ge.Bottom,
  targetPosition = const_ge.Top,
  label,
  connectable = !0,
  isValidTargetPos,
  isValidSourcePos,
  data
}) {
  const label2 = data.label ?? label;
  return [h(const_Xt, {
    type: "target",
    position: targetPosition,
    connectable,
    isValidConnection: isValidTargetPos
  }), typeof label2 != "string" && label2 ? h(label2) : h(Fragment, [label2]), h(const_Xt, {
    type: "source",
    position: sourcePosition,
    connectable,
    isValidConnection: isValidSourcePos
  })];
};

fn_Si.props = ["sourcePosition", "targetPosition", "label", "isValidTargetPos", "isValidSourcePos", "connectable", "data"], fn_Si.inheritAttrs = !1, fn_Si.compatConfig = {
  MODE: 3
};

const output = function ({
  targetPosition = const_ge.Top,
  label,
  connectable = !0,
  isValidTargetPos,
  data
}) {
  const label2 = data.label ?? label;
  return [h(const_Xt, {
    type: "target",
    position: targetPosition,
    connectable,
    isValidConnection: isValidTargetPos
  }), typeof label2 != "string" && label2 ? h(label2) : h(Fragment, [label2])];
};

output.props = ["targetPosition", "label", "isValidTargetPos", "connectable", "data"], output.inheritAttrs = !1, output.compatConfig = {
  MODE: 3
};

const input = function ({
  sourcePosition = const_ge.Bottom,
  label,
  connectable = !0,
  isValidSourcePos,
  data
}) {
  const label2 = data.label ?? label;
  return [typeof label2 != "string" && label2 ? h(label2) : h(Fragment, [label2]), h(const_Xt, {
    type: "source",
    position: sourcePosition,
    connectable,
    isValidConnection: isValidSourcePos
  })];
};

input.props = ["sourcePosition", "label", "isValidSourcePos", "connectable", "data"], input.inheritAttrs = !1, input.compatConfig = {
  MODE: 3
};

const const__g = ["transform"];

const const_wg = ["width", "height", "x", "y", "rx", "ry"];

const const_bg = ["y"];

const const_Sg2 = {
  name: "EdgeText",
  compatConfig: {
    MODE: 3
  }
};

const const_xg = defineComponent({
  ...const_Sg2,
  props: {
    x: {},
    y: {},
    label: {},
    labelStyle: {
      default: () => ({})
    },
    labelShowBg: {
      type: Boolean,
      default: !0
    },
    labelBgStyle: {
      default: () => ({})
    },
    labelBgPadding: {
      default: () => [2, 4]
    },
    labelBgBorderRadius: {
      default: 2
    }
  },
  setup(arg) {
    const state5 = ref({
        x: 0,
        y: 0,
        width: 0,
        height: 0
      }),
      el = ref(null),
      transform = computed(() => `translate(${arg.x - state5.value.width / 2} ${arg.y - state5.value.height / 2})`);
    onMounted(fn), watch([() => arg.x, () => arg.y, el, () => arg.label], fn);
    function fn() {
      if (!el.value) return;
      const bBox = el.value.getBBox();
      (bBox.width !== state5.value.width || bBox.height !== state5.value.height) && (state5.value = bBox);
    }
    return (arg2, arg3) => (openBlock(), createElementBlock("g", {
      transform: transform.value,
      class: "vue-flow__edge-textwrapper"
    }, [arg2.labelShowBg ? (openBlock(), createElementBlock("rect", {
      key: 0,
      class: "vue-flow__edge-textbg",
      width: `${state5.value.width + 2 * arg2.labelBgPadding[0]}px`,
      height: `${state5.value.height + 2 * arg2.labelBgPadding[1]}px`,
      x: -arg2.labelBgPadding[0],
      y: -arg2.labelBgPadding[1],
      style: normalizeStyle(arg2.labelBgStyle),
      rx: arg2.labelBgBorderRadius,
      ry: arg2.labelBgBorderRadius
    }, null, 12, const_wg)) : createCommentVNode("", !0), createElementVNode("text", mergeProps(arg2.$attrs, {
      ref_key: "el",
      ref: el,
      class: "vue-flow__edge-text",
      y: state5.value.height / 2,
      dy: "0.3em",
      style: arg2.labelStyle
    }), [renderSlot(arg2.$slots, "default", {}, () => [typeof arg2.label != "string" ? (openBlock(), createBlock(resolveDynamicComponent(arg2.label), {
      key: 0
    })) : (openBlock(), createElementBlock(Fragment, {
      key: 1
    }, [createTextVNode(toDisplayString(arg2.label), 1)], 64))])], 16, const_bg)], 8, const__g));
  }
});

const const_Sg3 = ["id", "d", "marker-end", "marker-start"];

const const_kg = ["d", "stroke-width"];

const const_Cg = {
  name: "BaseEdge",
  inheritAttrs: !1,
  compatConfig: {
    MODE: 3
  }
};

export const const_po = defineComponent({
  ...const_Cg,
  props: {
    id: {},
    labelX: {},
    labelY: {},
    path: {},
    label: {},
    markerStart: {},
    markerEnd: {},
    interactionWidth: {
      default: 20
    },
    labelStyle: {},
    labelShowBg: {
      type: Boolean
    },
    labelBgStyle: {},
    labelBgPadding: {},
    labelBgBorderRadius: {}
  },
  setup(arg, {
    expose
  }) {
    const pathEl = ref(null),
      interactionEl = ref(null),
      labelEl = ref(null),
      attrs = useAttrs();
    return expose({
      pathEl,
      interactionEl,
      labelEl
    }), (arg2, arg3) => (openBlock(), createElementBlock(Fragment, null, [createElementVNode("path", mergeProps(unref(attrs), {
      id: arg2.id,
      ref_key: "pathEl",
      ref: pathEl,
      d: arg2.path,
      class: "vue-flow__edge-path",
      "marker-end": arg2.markerEnd,
      "marker-start": arg2.markerStart
    }), null, 16, const_Sg3), arg2.interactionWidth ? (openBlock(), createElementBlock("path", {
      key: 0,
      ref_key: "interactionEl",
      ref: interactionEl,
      fill: "none",
      d: arg2.path,
      "stroke-width": arg2.interactionWidth,
      "stroke-opacity": 0,
      class: "vue-flow__edge-interaction"
    }, null, 8, const_kg)) : createCommentVNode("", !0), arg2.label && arg2.labelX && arg2.labelY ? (openBlock(), createBlock(const_xg, {
      key: 1,
      ref_key: "labelEl",
      ref: labelEl,
      x: arg2.labelX,
      y: arg2.labelY,
      label: arg2.label,
      "label-show-bg": arg2.labelShowBg,
      "label-bg-style": arg2.labelBgStyle,
      "label-bg-padding": arg2.labelBgPadding,
      "label-bg-border-radius": arg2.labelBgBorderRadius,
      "label-style": arg2.labelStyle
    }, null, 8, ["x", "y", "label", "label-show-bg", "label-bg-style", "label-bg-padding", "label-bg-border-radius", "label-style"])) : createCommentVNode("", !0)], 64));
  }
});

function fn_du({
  sourceX,
  sourceY,
  targetX,
  targetY
}) {
  const value = Math.abs(targetX - sourceX) / 2,
    value2 = targetX < sourceX ? targetX + value : targetX - value,
    value3 = Math.abs(targetY - sourceY) / 2,
    value4 = targetY < sourceY ? targetY + value3 : targetY - value3;
  return [value2, value4, value, value3];
}

function fn_fu({
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourceControlX,
  sourceControlY,
  targetControlX,
  targetControlY
}) {
  const value = sourceX * .125 + sourceControlX * .375 + targetControlX * .375 + targetX * .125,
    value2 = sourceY * .125 + sourceControlY * .375 + targetControlY * .375 + targetY * .125,
    value3 = Math.abs(value - sourceX),
    value4 = Math.abs(value2 - sourceY);
  return [value, value2, value3, value4];
}

function fn_Io(arg, arg2) {
  return arg >= 0 ? .5 * arg : arg2 * 25 * Math.sqrt(-arg);
}

function fn_ha({
  pos,
  x1,
  y1,
  x2,
  y2,
  c: arg
}) {
  let value, value2;
  switch (pos) {
    case const_ge.Left:
      value = x1 - fn_Io(x1 - x2, arg), value2 = y1;
      break;
    case const_ge.Right:
      value = x1 + fn_Io(x2 - x1, arg), value2 = y1;
      break;
    case const_ge.Top:
      value = x1, value2 = y1 - fn_Io(y1 - y2, arg);
      break;
    case const_ge.Bottom:
      value = x1, value2 = y1 + fn_Io(y2 - y1, arg);
      break;
  }
  return [value, value2];
}

export function fn_Yr(arg) {
  const {
      sourceX,
      sourceY,
      sourcePosition = const_ge.Bottom,
      targetX,
      targetY,
      targetPosition = const_ge.Top,
      curvature = .25
    } = arg,
    [sourceControlX, sourceControlY] = fn_ha({
      pos: sourcePosition,
      x1: sourceX,
      y1: sourceY,
      x2: targetX,
      y2: targetY,
      c: curvature
    }),
    [targetControlX, targetControlY] = fn_ha({
      pos: targetPosition,
      x1: targetX,
      y1: targetY,
      x2: sourceX,
      y2: sourceY,
      c: curvature
    }),
    [value, value2, value3, value4] = fn_fu({
      sourceX,
      sourceY,
      targetX,
      targetY,
      sourceControlX,
      sourceControlY,
      targetControlX,
      targetControlY
    });
  return [`M${sourceX},${sourceY} C${sourceControlX},${sourceControlY} ${targetControlX},${targetControlY} ${targetX},${targetY}`, value, value2, value3, value4];
}

function fn_pa({
  pos,
  x1,
  y1,
  x2,
  y2
}) {
  let value, value2;
  switch (pos) {
    case const_ge.Left:
    case const_ge.Right:
      value = .5 * (x1 + x2), value2 = y1;
      break;
    case const_ge.Top:
    case const_ge.Bottom:
      value = x1, value2 = .5 * (y1 + y2);
      break;
  }
  return [value, value2];
}

function fn_hu(arg) {
  const {
      sourceX,
      sourceY,
      sourcePosition = const_ge.Bottom,
      targetX,
      targetY,
      targetPosition = const_ge.Top
    } = arg,
    [sourceControlX, sourceControlY] = fn_pa({
      pos: sourcePosition,
      x1: sourceX,
      y1: sourceY,
      x2: targetX,
      y2: targetY
    }),
    [targetControlX, targetControlY] = fn_pa({
      pos: targetPosition,
      x1: targetX,
      y1: targetY,
      x2: sourceX,
      y2: sourceY
    }),
    [value, value2, value3, value4] = fn_fu({
      sourceX,
      sourceY,
      targetX,
      targetY,
      sourceControlX,
      sourceControlY,
      targetControlX,
      targetControlY
    });
  return [`M${sourceX},${sourceY} C${sourceControlX},${sourceControlY} ${targetControlX},${targetControlY} ${targetX},${targetY}`, value, value2, value3, value4];
}

const const_va = {
  [const_ge.Left]: {
    x: -1,
    y: 0
  },
  [const_ge.Right]: {
    x: 1,
    y: 0
  },
  [const_ge.Top]: {
    x: 0,
    y: -1
  },
  [const_ge.Bottom]: {
    x: 0,
    y: 1
  }
};

function fn_Eg2({
  source: source2,
  sourcePosition = const_ge.Bottom,
  target
}) {
  return sourcePosition === const_ge.Left || sourcePosition === const_ge.Right ? source2.x < target.x ? {
    x: 1,
    y: 0
  } : {
    x: -1,
    y: 0
  } : source2.y < target.y ? {
    x: 0,
    y: 1
  } : {
    x: 0,
    y: -1
  };
}

function fn_ma(arg, arg2) {
  return Math.sqrt((arg2.x - arg.x) ** 2 + (arg2.y - arg.y) ** 2);
}

function fn_Ng2({
  source: source2,
  sourcePosition = const_ge.Bottom,
  target,
  targetPosition = const_ge.Top,
  center,
  offset
}) {
  const value = const_va[sourcePosition],
    value2 = const_va[targetPosition],
    source3 = {
      x: source2.x + value.x * offset,
      y: source2.y + value.y * offset
    },
    target2 = {
      x: target.x + value2.x * offset,
      y: target.y + value2.y * offset
    },
    value3 = fn_Eg2({
      source: source3,
      sourcePosition,
      target: target2
    }),
    value4 = value3.x !== 0 ? "x" : "y",
    value5 = value3[value4];
  let value6, value7, value8;
  const value9 = {
      x: 0,
      y: 0
    },
    value10 = {
      x: 0,
      y: 0
    },
    [value11, value12, value13, value14] = fn_du({
      sourceX: source2.x,
      sourceY: source2.y,
      targetX: target.x,
      targetY: target.y
    });
  if (value[value4] * value2[value4] === -1) {
    value7 = center.x ?? value11, value8 = center.y ?? value12;
    const list = [{
        x: value7,
        y: source3.y
      }, {
        x: value7,
        y: target2.y
      }],
      list2 = [{
        x: source3.x,
        y: value8
      }, {
        x: target2.x,
        y: value8
      }];
    value[value4] === value5 ? value6 = value4 === "x" ? list : list2 : value6 = value4 === "x" ? list2 : list;
  } else {
    const list = [{
        x: source3.x,
        y: target2.y
      }],
      list2 = [{
        x: target2.x,
        y: source3.y
      }];
    if (value4 === "x" ? value6 = value.x === value5 ? list2 : list : value6 = value.y === value5 ? list : list2, sourcePosition === targetPosition) {
      const value19 = Math.abs(source2[value4] - target[value4]);
      if (value19 <= offset) {
        const value20 = Math.min(offset - 1, offset - value19);
        value[value4] === value5 ? value9[value4] = (source3[value4] > source2[value4] ? -1 : 1) * value20 : value10[value4] = (target2[value4] > target[value4] ? -1 : 1) * value20;
      }
    }
    if (sourcePosition !== targetPosition) {
      const value19 = value4 === "x" ? "y" : "x",
        value20 = value[value4] === value2[value19],
        value21 = source3[value19] > target2[value19],
        value22 = source3[value19] < target2[value19];
      (value[value4] === 1 && (!value20 && value21 || value20 && value22) || value[value4] !== 1 && (!value20 && value22 || value20 && value21)) && (value6 = value4 === "x" ? list : list2);
    }
    const value15 = {
        x: source3.x + value9.x,
        y: source3.y + value9.y
      },
      value16 = {
        x: target2.x + value10.x,
        y: target2.y + value10.y
      },
      value17 = Math.max(Math.abs(value15.x - value6[0].x), Math.abs(value16.x - value6[0].x)),
      value18 = Math.max(Math.abs(value15.y - value6[0].y), Math.abs(value16.y - value6[0].y));
    value17 >= value18 ? (value7 = (value15.x + value16.x) / 2, value8 = value6[0].y) : (value7 = value6[0].x, value8 = (value15.y + value16.y) / 2);
  }
  return [[source2, {
    x: source3.x + value9.x,
    y: source3.y + value9.y
  }, ...value6, {
    x: target2.x + value10.x,
    y: target2.y + value10.y
  }, target], value7, value8, value13, value14];
}

function fn_Ig2(arg, arg2, arg3, arg4) {
  const value = Math.min(fn_ma(arg, arg2) / 2, fn_ma(arg2, arg3) / 2, arg4),
    {
      x: value2,
      y: value3
    } = arg2;
  if (arg.x === value2 && value2 === arg3.x || arg.y === value3 && value3 === arg3.y) return `L${value2} ${value3}`;
  if (arg.y === value3) {
    const value6 = arg.x < arg3.x ? -1 : 1,
      value7 = arg.y < arg3.y ? 1 : -1;
    return `L ${value2 + value * value6},${value3}Q ${value2},${value3} ${value2},${value3 + value * value7}`;
  }
  const value4 = arg.x < arg3.x ? 1 : -1,
    value5 = arg.y < arg3.y ? -1 : 1;
  return `L ${value2},${value3 + value * value5}Q ${value2},${value3} ${value2 + value * value4},${value3}`;
}

function fn_vr(arg) {
  const {
      sourceX,
      sourceY,
      sourcePosition = const_ge.Bottom,
      targetX,
      targetY,
      targetPosition = const_ge.Top,
      borderRadius = 5,
      centerX,
      centerY,
      offset = 20
    } = arg,
    [value, value2, value3, value4, value5] = fn_Ng2({
      source: {
        x: sourceX,
        y: sourceY
      },
      sourcePosition,
      target: {
        x: targetX,
        y: targetY
      },
      targetPosition,
      center: {
        x: centerX,
        y: centerY
      },
      offset
    });
  return [value.reduce((total, item, index) => {
    let value6;
    return index > 0 && index < value.length - 1 ? value6 = fn_Ig2(value[index - 1], item, value[index + 1], borderRadius) : value6 = `${index === 0 ? "M" : "L"}${item.x} ${item.y}`, total += value6, total;
  }, ""), value2, value3, value4, value5];
}

function fn_Mg(arg) {
  const {
      sourceX,
      sourceY,
      targetX,
      targetY
    } = arg,
    [value, value2, value3, value4] = fn_du({
      sourceX,
      sourceY,
      targetX,
      targetY
    });
  return [`M ${sourceX},${sourceY}L ${targetX},${targetY}`, value, value2, value3, value4];
}

const straight = defineComponent({
  name: "StraightEdge",
  props: ["label", "labelStyle", "labelShowBg", "labelBgStyle", "labelBgPadding", "labelBgBorderRadius", "sourceY", "sourceX", "targetX", "targetY", "markerEnd", "markerStart", "interactionWidth"],
  compatConfig: {
    MODE: 3
  },
  setup(arg, {
    attrs
  }) {
    return () => {
      const [path, labelX, labelY] = fn_Mg(arg);
      return h(const_po, {
        path,
        labelX,
        labelY,
        ...attrs,
        ...arg
      });
    };
  }
});

const smoothstep = defineComponent({
  name: "SmoothStepEdge",
  props: ["sourcePosition", "targetPosition", "label", "labelStyle", "labelShowBg", "labelBgStyle", "labelBgPadding", "labelBgBorderRadius", "sourceY", "sourceX", "targetX", "targetY", "borderRadius", "markerEnd", "markerStart", "interactionWidth", "offset"],
  compatConfig: {
    MODE: 3
  },
  setup(arg, {
    attrs
  }) {
    return () => {
      const [path, labelX, labelY] = fn_vr({
        ...arg,
        sourcePosition: arg.sourcePosition ?? const_ge.Bottom,
        targetPosition: arg.targetPosition ?? const_ge.Top
      });
      return h(const_po, {
        path,
        labelX,
        labelY,
        ...attrs,
        ...arg
      });
    };
  }
});

const step = defineComponent({
  name: "StepEdge",
  props: ["sourcePosition", "targetPosition", "label", "labelStyle", "labelShowBg", "labelBgStyle", "labelBgPadding", "labelBgBorderRadius", "sourceY", "sourceX", "targetX", "targetY", "markerEnd", "markerStart", "interactionWidth"],
  setup(arg, {
    attrs
  }) {
    return () => h(smoothstep, {
      ...arg,
      ...attrs,
      borderRadius: 0
    });
  }
});

const const_Og = defineComponent({
  name: "BezierEdge",
  props: ["sourcePosition", "targetPosition", "label", "labelStyle", "labelShowBg", "labelBgStyle", "labelBgPadding", "labelBgBorderRadius", "sourceY", "sourceX", "targetX", "targetY", "curvature", "markerEnd", "markerStart", "interactionWidth"],
  compatConfig: {
    MODE: 3
  },
  setup(arg, {
    attrs
  }) {
    return () => {
      const [path, labelX, labelY] = fn_Yr({
        ...arg,
        sourcePosition: arg.sourcePosition ?? const_ge.Bottom,
        targetPosition: arg.targetPosition ?? const_ge.Top
      });
      return h(const_po, {
        path,
        labelX,
        labelY,
        ...attrs,
        ...arg
      });
    };
  }
});

const simplebezier = defineComponent({
  name: "SimpleBezierEdge",
  props: ["sourcePosition", "targetPosition", "label", "labelStyle", "labelShowBg", "labelBgStyle", "labelBgPadding", "labelBgBorderRadius", "sourceY", "sourceX", "targetX", "targetY", "markerEnd", "markerStart", "interactionWidth"],
  compatConfig: {
    MODE: 3
  },
  setup(arg, {
    attrs
  }) {
    return () => {
      const [path, labelX, labelY] = fn_hu({
        ...arg,
        sourcePosition: arg.sourcePosition ?? const_ge.Bottom,
        targetPosition: arg.targetPosition ?? const_ge.Top
      });
      return h(const_po, {
        path,
        labelX,
        labelY,
        ...attrs,
        ...arg
      });
    };
  }
});

const const_Vg2 = {
  input,
  default: fn_Si,
  output
};

const const_Lg = {
  default: const_Og,
  straight,
  step,
  smoothstep,
  simplebezier
};

function fn_Hg2(arg, arg2, arg3) {
  const getNode = computed(() => arg4 => arg2.value.get(arg4)),
    getEdge = computed(() => arg4 => arg3.value.get(arg4)),
    getEdgeTypes = computed(() => {
      const value = {
          ...const_Lg,
          ...arg.edgeTypes
        },
        value2 = Object.keys(value);
      for (const edge of arg.edges) edge.type && !value2.includes(edge.type) && (value[edge.type] = edge.type);
      return value;
    }),
    getNodeTypes = computed(() => {
      const value = {
          ...const_Vg2,
          ...arg.nodeTypes
        },
        value2 = Object.keys(value);
      for (const node3 of arg.nodes) node3.type && !value2.includes(node3.type) && (value[node3.type] = node3.type);
      return value;
    }),
    getNodes = computed(() => arg.onlyRenderVisibleElements ? fn_jl(arg.nodes, {
      x: 0,
      y: 0,
      width: arg.dimensions.width,
      height: arg.dimensions.height
    }, arg.viewport, !0) : arg.nodes),
    getEdges = computed(() => {
      if (arg.onlyRenderVisibleElements) {
        const list = [];
        for (const edge of arg.edges) {
          const value = arg2.value.get(edge.source),
            value2 = arg2.value.get(edge.target);
          fn_Bm2({
            sourcePos: value.computedPosition || {
              x: 0,
              y: 0
            },
            targetPos: value2.computedPosition || {
              x: 0,
              y: 0
            },
            sourceWidth: value.dimensions.width,
            sourceHeight: value.dimensions.height,
            targetWidth: value2.dimensions.width,
            targetHeight: value2.dimensions.height,
            width: arg.dimensions.width,
            height: arg.dimensions.height,
            viewport: arg.viewport
          }) && list.push(edge);
        }
        return list;
      }
      return arg.edges;
    }),
    getElements = computed(() => [...getNodes.value, ...getEdges.value]),
    getSelectedNodes = computed(() => {
      const list = [];
      for (const node3 of arg.nodes) node3.selected && list.push(node3);
      return list;
    }),
    getSelectedEdges = computed(() => {
      const list = [];
      for (const edge of arg.edges) edge.selected && list.push(edge);
      return list;
    }),
    getSelectedElements = computed(() => [...getSelectedNodes.value, ...getSelectedEdges.value]),
    getNodesInitialized = computed(() => {
      const list = [];
      for (const node3 of arg.nodes) node3.dimensions.width && node3.dimensions.height && node3.handleBounds !== void 0 && list.push(node3);
      return list;
    }),
    areNodesInitialized = computed(() => getNodes.value.length > 0 && getNodesInitialized.value.length === getNodes.value.length);
  return {
    getNode,
    getEdge,
    getElements,
    getEdgeTypes,
    getNodeTypes,
    getEdges,
    getNodes,
    getSelectedElements,
    getSelectedNodes,
    getSelectedEdges,
    getNodesInitialized,
    areNodesInitialized
  };
}

class Class_jt {
  constructor() {
    this.currentId = 0, this.flows = new Map();
  }
  static getInstance() {
    var currentInstance;
    const value = (currentInstance = getCurrentInstance()) == null ? void 0 : currentInstance.appContext.app,
      $vueFlowStorage = value?.config.globalProperties.$vueFlowStorage ?? Class_jt.instance;
    return Class_jt.instance = $vueFlowStorage ?? new Class_jt(), value && (value.config.globalProperties.$vueFlowStorage = Class_jt.instance), Class_jt.instance;
  }
  set(arg, arg2) {
    return this.flows.set(arg, arg2);
  }
  get(arg) {
    return this.flows.get(arg);
  }
  remove(arg) {
    return this.flows.delete(arg);
  }
  create(id, arg) {
    const value = fn_cu(),
      state5 = reactive(value),
      value2 = {};
    for (const [item, item2] of Object.entries(state5.hooks)) {
      const value6 = `on${item.charAt(0).toUpperCase() + item.slice(1)}`;
      value2[value6] = item2.on;
    }
    const emits = {};
    for (const [item, item2] of Object.entries(state5.hooks)) emits[item] = item2.trigger;
    const nodeLookup = computed(() => {
        const map = new Map();
        for (const node3 of state5.nodes) map.set(node3.id, node3);
        return map;
      }),
      edgeLookup = computed(() => {
        const map = new Map();
        for (const edge of state5.edges) map.set(edge.id, edge);
        return map;
      }),
      value3 = fn_Hg2(state5, nodeLookup, edgeLookup),
      value4 = fn_hg(state5, nodeLookup, edgeLookup);
    value4.setState({
      ...state5,
      ...arg
    });
    const value5 = {
      ...value2,
      ...value3,
      ...value4,
      ...fn_Af(state5),
      nodeLookup,
      edgeLookup,
      emits,
      id,
      vueFlowVersion: "1.48.2",
      $destroy: () => {
        this.remove(id);
      }
    };
    return this.set(id, value5), value5;
  }
  getId() {
    return `vue-flow-${this.currentId++}`;
  }
}

export function fn_ze(id) {
  const instance = Class_jt.getInstance(),
    currentScope = getCurrentScope(),
    value = typeof id == "object",
    value2 = value ? id : {
      id
    },
    id2 = value2.id,
    value3 = id2 ?? currentScope?.vueFlowId;
  let value4;
  if (currentScope) {
    const value5 = inject(const_fa, null);
    typeof value5 < "u" && value5 !== null && (!value3 || value5.id === value3) && (value4 = value5);
  }
  if (value4 || value3 && (value4 = instance.get(value3)), !value4 || value3 && value4.id !== value3) {
    const value5 = id2 ?? instance.getId(),
      value6 = instance.create(value5, value2);
    value4 = value6, (currentScope ?? effectScope(!0)).run(() => {
      watch(value6.applyDefault, (arg, arg2, arg3) => {
        const fn = arg4 => {
            value6.applyNodeChanges(arg4);
          },
          fn2 = arg4 => {
            value6.applyEdgeChanges(arg4);
          };
        arg ? (value6.onNodesChange(fn), value6.onEdgesChange(fn2)) : (value6.hooks.value.nodesChange.off(fn), value6.hooks.value.edgesChange.off(fn2)), arg3(() => {
          value6.hooks.value.nodesChange.off(fn), value6.hooks.value.edgesChange.off(fn2);
        });
      }, {
        immediate: !0
      }), fn_Wn(() => {
        if (value4) {
          const value7 = instance.get(value4.id);
          value7 ? value7.$destroy() : fn_ho(`No store instance found for id ${value4.id} in storage.`);
        }
      });
    });
  } else value && value4.setState(value2);
  return currentScope && (provide(const_fa, value4), currentScope.vueFlowId = value4.id), value && getCurrentInstance()?.type.name !== "VueFlow" && value4.emits.error(new Class_Ue(const_Ye.USEVUEFLOW_OPTIONS)), value4;
}

function fn_Gg(arg) {
  const {
    emits,
    dimensions
  } = fn_ze();
  let resizeObserver;
  onMounted(() => {
    const fn = () => {
      var value, checkVisibility;
      if (!arg.value || !(((checkVisibility = (value = arg.value).checkVisibility) == null ? void 0 : checkVisibility.call(value)) ?? !0)) return;
      const value2 = fn__i(arg.value);
      (value2.width === 0 || value2.height === 0) && emits.error(new Class_Ue(const_Ye.MISSING_VIEWPORT_DIMENSIONS)), dimensions.value = {
        width: value2.width || 500,
        height: value2.height || 500
      };
    };
    fn(), window.addEventListener("resize", fn), arg.value && (resizeObserver = new ResizeObserver(() => fn()), resizeObserver.observe(arg.value)), onBeforeUnmount(() => {
      window.removeEventListener("resize", fn), resizeObserver && arg.value && resizeObserver.unobserve(arg.value);
    });
  });
}

const const_Yg = {
  name: "UserSelection",
  compatConfig: {
    MODE: 3
  }
};

const const_Ug = defineComponent({
  ...const_Yg,
  props: {
    userSelectionRect: {}
  },
  setup(arg) {
    return (arg2, arg3) => (openBlock(), createElementBlock("div", {
      class: "vue-flow__selection vue-flow__container",
      style: normalizeStyle({
        width: `${arg2.userSelectionRect.width}px`,
        height: `${arg2.userSelectionRect.height}px`,
        transform: `translate(${arg2.userSelectionRect.x}px, ${arg2.userSelectionRect.y}px)`
      })
    }, null, 4));
  }
});

const const_Xg2 = ["tabIndex"];

const const_Wg2 = {
  name: "NodesSelection",
  compatConfig: {
    MODE: 3
  }
};

const const_qg = defineComponent({
  ...const_Wg2,
  setup(arg) {
    const {
        emits,
        viewport,
        getSelectedNodes,
        noPanClassName,
        disableKeyboardA11y,
        userSelectionActive
      } = fn_ze(),
      value = fn_uu(),
      el = ref(null),
      dragging = fn_su({
        el,
        onStart(arg2) {
          emits.selectionDragStart(arg2), emits.nodeDragStart(arg2);
        },
        onDrag(arg2) {
          emits.selectionDrag(arg2), emits.nodeDrag(arg2);
        },
        onStop(arg2) {
          emits.selectionDragStop(arg2), emits.nodeDragStop(arg2);
        }
      });
    onMounted(() => {
      var value2;
      disableKeyboardA11y.value || (value2 = el.value) == null || value2.focus({
        preventScroll: !0
      });
    });
    const computedValue = computed(() => fn_Lr(getSelectedNodes.value)),
      computedValue2 = computed(() => ({
        width: `${computedValue.value.width}px`,
        height: `${computedValue.value.height}px`,
        top: `${computedValue.value.y}px`,
        left: `${computedValue.value.x}px`
      }));
    function handleContextmenu(event) {
      emits.selectionContextMenu({
        event,
        nodes: getSelectedNodes.value
      });
    }
    function handleKeydown(arg2) {
      disableKeyboardA11y.value || const_yn[arg2.key] && (arg2.preventDefault(), value({
        x: const_yn[arg2.key].x,
        y: const_yn[arg2.key].y
      }, arg2.shiftKey));
    }
    return (arg2, arg3) => !unref(userSelectionActive) && computedValue.value.width && computedValue.value.height ? (openBlock(), createElementBlock("div", {
      key: 0,
      class: normalizeClass(["vue-flow__nodesselection vue-flow__container", unref(noPanClassName)]),
      style: normalizeStyle({
        transform: `translate(${unref(viewport).x}px,${unref(viewport).y}px) scale(${unref(viewport).zoom})`
      })
    }, [createElementVNode("div", {
      ref_key: "el",
      ref: el,
      class: normalizeClass([{
        dragging: unref(dragging)
      }, "vue-flow__nodesselection-rect"]),
      style: normalizeStyle(computedValue2.value),
      tabIndex: unref(disableKeyboardA11y) ? void 0 : -1,
      onContextmenu: handleContextmenu,
      onKeydown: handleKeydown
    }, null, 46, const_Xg2)], 6)) : createCommentVNode("", !0);
  }
});

function fn_Kg(arg, arg2) {
  return {
    x: arg.clientX - arg2.left,
    y: arg.clientY - arg2.top
  };
}

const const_Zg = {
  name: "Pane",
  compatConfig: {
    MODE: 3
  }
};

const const_jg = defineComponent({
  ...const_Zg,
  props: {
    isSelecting: {
      type: Boolean
    },
    selectionKeyPressed: {
      type: Boolean
    }
  },
  setup(arg) {
    const {
        vueFlowRef,
        nodes: nodes3,
        viewport,
        emits,
        userSelectionActive,
        removeSelectedElements,
        userSelectionRect,
        elementsSelectable,
        nodesSelectionActive,
        getSelectedEdges,
        getSelectedNodes,
        removeNodes,
        removeEdges,
        selectionMode,
        deleteKeyCode,
        multiSelectionKeyCode,
        multiSelectionActive,
        edgeLookup,
        nodeLookup,
        connectionLookup,
        defaultEdgeOptions,
        connectionStartHandle,
        panOnDrag
      } = fn_ze(),
      container = shallowRef(null),
      set = shallowRef(new Set()),
      set2 = shallowRef(new Set()),
      state5 = shallowRef(null),
      value = toRef(() => elementsSelectable.value && (arg.isSelecting || userSelectionActive.value)),
      value2 = toRef(() => connectionStartHandle.value !== null);
    let value3 = !1,
      value4 = !1;
    const value5 = fn_Gn(deleteKeyCode, {
        actInsideInputWithModifier: !1
      }),
      value6 = fn_Gn(multiSelectionKeyCode);
    watch(value5, arg2 => {
      arg2 && (removeNodes(getSelectedNodes.value), removeEdges(getSelectedEdges.value), nodesSelectionActive.value = !1);
    }), watch(value6, value7 => {
      multiSelectionActive.value = value7;
    });
    function fn(arg2, arg3) {
      return arg4 => {
        arg4.target === arg3 && arg2?.(arg4);
      };
    }
    function fn2(arg2) {
      if (value3 || value2.value) {
        value3 = !1;
        return;
      }
      emits.paneClick(arg2), removeSelectedElements(), nodesSelectionActive.value = !1;
    }
    function fn3(arg2) {
      var value7;
      if (Array.isArray(panOnDrag.value) && (value7 = panOnDrag.value) != null && value7.includes(2)) {
        arg2.preventDefault();
        return;
      }
      emits.paneContextMenu(arg2);
    }
    function fn4(arg2) {
      emits.paneScroll(arg2);
    }
    function fn5(arg2) {
      var value7, target, value8;
      if (state5.value = ((value7 = vueFlowRef.value) == null ? void 0 : value7.getBoundingClientRect()) ?? null, !elementsSelectable.value || !arg.isSelecting || arg2.button !== 0 || arg2.target !== container.value || !state5.value) return;
      (value8 = (target = arg2.target) == null ? void 0 : target.setPointerCapture) == null || value8.call(target, arg2.pointerId);
      const {
        x: startX,
        y: startY
      } = fn_Kg(arg2, state5.value);
      value4 = !0, value3 = !1, removeSelectedElements(), userSelectionRect.value = {
        width: 0,
        height: 0,
        startX,
        startY,
        x: startX,
        y: startY
      }, emits.selectionStart(arg2);
    }
    function fn6(arg2) {
      var value7;
      if (!state5.value || !userSelectionRect.value) return;
      value3 = !0;
      const {
          x: value8,
          y: value9
        } = fn_mt(arg2, state5.value),
        {
          startX = 0,
          startY = 0
        } = userSelectionRect.value,
        value10 = {
          startX,
          startY,
          x: value8 < startX ? value8 : startX,
          y: value9 < startY ? value9 : startY,
          width: Math.abs(value8 - startX),
          height: Math.abs(value9 - startY)
        },
        value11 = set.value,
        value12 = set2.value;
      set.value = new Set(fn_jl(nodes3.value, value10, viewport.value, selectionMode.value === const_Vr.Partial, !0).map(item => item.id)), set2.value = new Set();
      const value13 = ((value7 = defaultEdgeOptions.value) == null ? void 0 : value7.selectable) ?? !0;
      for (const item of set.value) {
        const value14 = connectionLookup.value.get(item);
        if (value14) for (const {
          edgeId
        } of value14.values()) {
          const value15 = edgeLookup.value.get(edgeId);
          value15 && (value15.selectable ?? value13) && set2.value.add(edgeId);
        }
      }
      if (!fn_da(value11, set.value)) {
        const value14 = fn_Vt2(nodeLookup.value, set.value, !0);
        emits.nodesChange(value14);
      }
      if (!fn_da(value12, set2.value)) {
        const value14 = fn_Vt2(edgeLookup.value, set2.value);
        emits.edgesChange(value14);
      }
      userSelectionRect.value = value10, userSelectionActive.value = !0, nodesSelectionActive.value = !1;
    }
    function fn7(arg2) {
      var target;
      arg2.button !== 0 || !value4 || ((target = arg2.target) == null || target.releasePointerCapture(arg2.pointerId), !userSelectionActive.value && userSelectionRect.value && arg2.target === container.value && fn2(arg2), userSelectionActive.value = !1, userSelectionRect.value = null, nodesSelectionActive.value = set.value.size > 0, emits.selectionEnd(arg2), arg.selectionKeyPressed && (value3 = !1), value4 = !1);
    }
    return (arg2, arg3) => (openBlock(), createElementBlock("div", {
      ref_key: "container",
      ref: container,
      class: normalizeClass(["vue-flow__pane vue-flow__container", {
        selection: arg2.isSelecting
      }]),
      onClick: arg3[0] || (arg3[0] = arg4 => value.value ? void 0 : fn(fn2, container.value)(arg4)),
      onContextmenu: arg3[1] || (arg3[1] = arg4 => fn(fn3, container.value)(arg4)),
      onWheelPassive: arg3[2] || (arg3[2] = arg4 => fn(fn4, container.value)(arg4)),
      onPointerenter: arg3[3] || (arg3[3] = arg4 => value.value ? void 0 : unref(emits).paneMouseEnter(arg4)),
      onPointerdown: arg3[4] || (arg3[4] = arg4 => value.value ? fn5(arg4) : unref(emits).paneMouseMove(arg4)),
      onPointermove: arg3[5] || (arg3[5] = arg4 => value.value ? fn6(arg4) : unref(emits).paneMouseMove(arg4)),
      onPointerup: arg3[6] || (arg3[6] = arg4 => value.value ? fn7(arg4) : void 0),
      onPointerleave: arg3[7] || (arg3[7] = arg4 => unref(emits).paneMouseLeave(arg4))
    }, [renderSlot(arg2.$slots, "default"), unref(userSelectionActive) && unref(userSelectionRect) ? (openBlock(), createBlock(const_Ug, {
      key: 0,
      "user-selection-rect": unref(userSelectionRect)
    }, null, 8, ["user-selection-rect"])) : createCommentVNode("", !0), unref(nodesSelectionActive) && unref(getSelectedNodes).length ? (openBlock(), createBlock(const_qg, {
      key: 1
    })) : createCommentVNode("", !0)], 34));
  }
});

const const_Jg2 = {
  name: "Transform",
  compatConfig: {
    MODE: 3
  }
};

const const_Qg2 = defineComponent({
  ...const_Jg2,
  setup(arg) {
    const {
        viewport,
        fitViewOnInit,
        fitViewOnInitDone
      } = fn_ze(),
      computedValue = computed(() => fitViewOnInit.value ? !fitViewOnInitDone.value : !1),
      transform = computed(() => `translate(${viewport.value.x}px,${viewport.value.y}px) scale(${viewport.value.zoom})`);
    return (arg2, arg3) => (openBlock(), createElementBlock("div", {
      class: "vue-flow__transformationpane vue-flow__container",
      style: normalizeStyle({
        transform: transform.value,
        opacity: computedValue.value ? 0 : void 0
      })
    }, [renderSlot(arg2.$slots, "default")], 4));
  }
});

const const_ey = {
  name: "Viewport",
  compatConfig: {
    MODE: 3
  }
};

const const_wheelZoom = defineComponent({
  ...const_ey,
  setup(arg) {
    const {
      minZoom,
      maxZoom,
      defaultViewport,
      translateExtent,
      zoomActivationKeyCode,
      selectionKeyCode,
      panActivationKeyCode,
      panOnScroll,
      panOnScrollMode,
      panOnScrollSpeed,
      panOnDrag,
      zoomOnDoubleClick,
      zoomOnPinch,
      zoomOnScroll,
      preventScrolling,
      noWheelClassName,
      noPanClassName,
      emits,
      connectionStartHandle,
      userSelectionActive,
      paneDragging,
      d3Zoom,
      d3Selection,
      d3ZoomHandler,
      viewport,
      viewportRef,
      paneClickDistance
    } = fn_ze();
    fn_Gg(viewportRef);
    const state5 = shallowRef(!1),
      state6 = shallowRef(!1);
    let value = null,
      value2 = !1,
      button = 0,
      value3 = {
        x: 0,
        y: 0,
        zoom: 0
      };
    const value4 = fn_Gn(panActivationKeyCode),
      selectionKeyPressed = fn_Gn(selectionKeyCode),
      value5 = fn_Gn(zoomActivationKeyCode),
      value6 = toRef(() => (!selectionKeyPressed.value || selectionKeyPressed.value && selectionKeyCode.value === !0) && (value4.value || panOnDrag.value)),
      value7 = toRef(() => value4.value || panOnScroll.value),
      value8 = toRef(() => selectionKeyCode.value === !0 && value6.value !== !0),
      isSelecting = toRef(() => selectionKeyPressed.value && selectionKeyCode.value !== !0 || userSelectionActive.value || value8.value),
      connecting = toRef(() => connectionStartHandle.value !== null);
    onMounted(() => {
      if (!viewportRef.value) {
        fn_ho("Viewport element is missing");
        return;
      }
      const value9 = viewportRef.value,
        boundingClientRect = value9.getBoundingClientRect(),
        value10 = fn_wheelZoom().clickDistance(paneClickDistance.value).scaleExtent([minZoom.value, maxZoom.value]).translateExtent(translateExtent.value),
        value11 = fn_at(value9).call(value10),
        value12 = value11.on("wheel.zoom"),
        value13 = const_xn.translate(defaultViewport.value.x ?? 0, defaultViewport.value.y ?? 0).scale(fn_an(defaultViewport.value.zoom ?? 1, minZoom.value, maxZoom.value)),
        list = [[0, 0], [boundingClientRect.width, boundingClientRect.height]],
        value14 = value10.constrain()(value13, list, translateExtent.value);
      value10.transform(value11, value14), value10.wheelDelta(fn_fr2), d3Zoom.value = value10, d3Selection.value = value11, d3ZoomHandler.value = value12, viewport.value = {
        x: value14.x,
        y: value14.y,
        zoom: value14.k
      }, value10.on("start", event => {
        var sourceEvent;
        if (!event.sourceEvent) return null;
        button = event.sourceEvent.button, state5.value = !0;
        const flowTransform = fn3(event.transform);
        ((sourceEvent = event.sourceEvent) == null ? void 0 : sourceEvent.type) === "mousedown" && (paneDragging.value = !0), value3 = flowTransform, emits.viewportChangeStart(flowTransform), emits.moveStart({
          event,
          flowTransform
        });
      }), value10.on("end", event => {
        if (!event.sourceEvent) return null;
        if (state5.value = !1, paneDragging.value = !1, fn(value6.value, button ?? 0) && !value2 && emits.paneContextMenu(event.sourceEvent), value2 = !1, fn2(value3, event.transform)) {
          const flowTransform = fn3(event.transform);
          value3 = flowTransform, emits.viewportChangeEnd(flowTransform), emits.moveEnd({
            event,
            flowTransform
          });
        }
      }), value10.filter(item => {
        var touches;
        const value15 = value5.value || zoomOnScroll.value,
          value16 = zoomOnPinch.value && item.ctrlKey,
          button2 = item.button,
          value17 = item.type === "wheel";
        if (button2 === 1 && item.type === "mousedown" && (fn4(item, "vue-flow__node") || fn4(item, "vue-flow__edge"))) return !0;
        if (!value6.value && !value15 && !value7.value && !zoomOnDoubleClick.value && !zoomOnPinch.value || userSelectionActive.value || connecting.value && !value17 || !zoomOnDoubleClick.value && item.type === "dblclick" || fn4(item, noWheelClassName.value) && value17 || fn4(item, noPanClassName.value) && (!value17 || value7.value && value17 && !value5.value) || !zoomOnPinch.value && item.ctrlKey && value17 || !value15 && !value7.value && !value16 && value17) return !1;
        if (!zoomOnPinch && item.type === "touchstart" && ((touches = item.touches) == null ? void 0 : touches.length) > 1) return item.preventDefault(), !1;
        if (!value6.value && (item.type === "mousedown" || item.type === "touchstart") || value8.value && Array.isArray(panOnDrag.value) && panOnDrag.value.includes(0) && button2 === 0 || Array.isArray(panOnDrag.value) && !panOnDrag.value.includes(button2) && (item.type === "mousedown" || item.type === "touchstart")) return !1;
        const value18 = Array.isArray(panOnDrag.value) && panOnDrag.value.includes(button2) || selectionKeyCode.value === !0 && Array.isArray(panOnDrag.value) && !panOnDrag.value.includes(0) || !button2 || button2 <= 1;
        return (!item.ctrlKey || value4.value || value17) && value18;
      }), watch([userSelectionActive, value6], () => {
        userSelectionActive.value && !state5.value ? value10.on("zoom", null) : userSelectionActive.value || value10.on("zoom", event => {
          viewport.value = {
            x: event.transform.x,
            y: event.transform.y,
            zoom: event.transform.k
          };
          const flowTransform = fn3(event.transform);
          value2 = fn(value6.value, button ?? 0), emits.viewportChange(flowTransform), emits.move({
            event,
            flowTransform
          });
        });
      }, {
        immediate: !0
      }), watch([userSelectionActive, value7, panOnScrollMode, value5, zoomOnPinch, preventScrolling, noWheelClassName], () => {
        value7.value && !value5.value && !userSelectionActive.value ? value11.on("wheel.zoom", event => {
          if (fn4(event, noWheelClassName.value)) return !1;
          const value15 = value5.value || zoomOnScroll.value,
            value16 = zoomOnPinch.value && event.ctrlKey;
          if (!(!preventScrolling.value || value7.value || value15 || value16)) return !1;
          event.preventDefault(), event.stopImmediatePropagation();
          const value17 = value11.property("__zoom").k || 1,
            value18 = fn_to();
          if (!value4.value && event.ctrlKey && zoomOnPinch.value && value18) {
            const value22 = fn_pt(event),
              value23 = fn_fr2(event),
              value24 = value17 * 2 ** value23;
            value10.scaleTo(value11, value24, value22, event);
            return;
          }
          const value19 = event.deltaMode === 1 ? 20 : 1;
          let value20 = panOnScrollMode.value === const_Hn.Vertical ? 0 : event.deltaX * value19,
            value21 = panOnScrollMode.value === const_Hn.Horizontal ? 0 : event.deltaY * value19;
          !value18 && event.shiftKey && panOnScrollMode.value !== const_Hn.Vertical && !value20 && value21 && (value20 = value21, value21 = 0), value10.translateBy(value11, -(value20 / value17) * panOnScrollSpeed.value, -(value21 / value17) * panOnScrollSpeed.value);
          const flowTransform = fn3(value11.property("__zoom"));
          value && clearTimeout(value), state6.value ? (emits.move({
            event,
            flowTransform
          }), emits.viewportChange(flowTransform), value = setTimeout(() => {
            emits.moveEnd({
              event,
              flowTransform
            }), emits.viewportChangeEnd(flowTransform), state6.value = !1;
          }, 150)) : (state6.value = !0, emits.moveStart({
            event,
            flowTransform
          }), emits.viewportChangeStart(flowTransform));
        }, {
          passive: !1
        }) : typeof value12 < "u" && value11.on("wheel.zoom", function (arg2, arg3) {
          const value15 = !preventScrolling.value && arg2.type === "wheel" && !arg2.ctrlKey,
            value16 = value5.value || zoomOnScroll.value,
            value17 = zoomOnPinch.value && arg2.ctrlKey;
          if (!value16 && !panOnScroll.value && !value17 && arg2.type === "wheel" || value15 || fn4(arg2, noWheelClassName.value)) return null;
          arg2.preventDefault(), value12.call(this, arg2, arg3);
        }, {
          passive: !1
        });
      }, {
        immediate: !0
      });
    });
    function fn(arg2, arg3) {
      return arg3 === 2 && Array.isArray(arg2) && arg2.includes(2);
    }
    function fn2(arg2, arg3) {
      return arg2.x !== arg3.x && !Number.isNaN(arg3.x) || arg2.y !== arg3.y && !Number.isNaN(arg3.y) || arg2.zoom !== arg3.k && !Number.isNaN(arg3.k);
    }
    function fn3(arg2) {
      return {
        x: arg2.x,
        y: arg2.y,
        zoom: arg2.k
      };
    }
    function fn4(arg2, arg3) {
      return arg2.target.closest(`.${arg3}`);
    }
    return (arg2, arg3) => (openBlock(), createElementBlock("div", {
      ref_key: "viewportRef",
      ref: viewportRef,
      class: "vue-flow__viewport vue-flow__container"
    }, [createVNode(const_jg, {
      "is-selecting": isSelecting.value,
      "selection-key-pressed": unref(selectionKeyPressed),
      class: normalizeClass({
        connecting: connecting.value,
        dragging: unref(paneDragging),
        draggable: unref(panOnDrag) === !0 || Array.isArray(unref(panOnDrag)) && unref(panOnDrag).includes(0)
      })
    }, {
      default: withCtx(() => [createVNode(const_Qg2, null, {
        default: withCtx(() => [renderSlot(arg2.$slots, "default")]),
        _: 3
      })]),
      _: 3
    }, 8, ["is-selecting", "selection-key-pressed", "class"])], 512));
  }
});

const const_ny = ["id"];

const const_oy = ["id"];

const const_iy = ["id"];

const const_ry = {
  name: "A11yDescriptions",
  compatConfig: {
    MODE: 3
  }
};

const const_sy = defineComponent({
  ...const_ry,
  setup(arg) {
    const {
      id,
      disableKeyboardA11y,
      ariaLiveMessage
    } = fn_ze();
    return (arg2, arg3) => (openBlock(), createElementBlock(Fragment, null, [createElementVNode("div", {
      id: `${unref(vueFlowNodeDescText)}-${unref(id)}`,
      style: {
        display: "none"
      }
    }, " Press enter or space to select a node. " + toDisplayString(unref(disableKeyboardA11y) ? "" : "You can then use the arrow keys to move the node around.") + " You can then use the arrow keys to move the node around, press delete to remove it and press escape to cancel. ", 9, const_ny), createElementVNode("div", {
      id: `${unref(vueFlowEdgeDescText)}-${unref(id)}`,
      style: {
        display: "none"
      }
    }, " Press enter or space to select an edge. You can then press delete to remove it or press escape to cancel. ", 8, const_oy), unref(disableKeyboardA11y) ? createCommentVNode("", !0) : (openBlock(), createElementBlock("div", {
      key: 0,
      id: `${unref(vueFlowAriaLiveText)}-${unref(id)}`,
      "aria-live": "assertive",
      "aria-atomic": "true",
      style: {
        position: "absolute",
        width: "1px",
        height: "1px",
        margin: "-1px",
        border: "0",
        padding: "0",
        overflow: "hidden",
        clip: "rect(0px, 0px, 0px, 0px)",
        "clip-path": "inset(100%)"
      }
    }, toDisplayString(unref(ariaLiveMessage)), 9, const_iy))], 64));
  }
});

function fn_ay() {
  const value = fn_ze();
  watch(() => value.viewportHelper.value.viewportInitialized, arg => {
    arg && setTimeout(() => {
      value.emits.init(value), value.emits.paneReady(value);
    }, 1);
  });
}

function fn_ly(arg, arg2, arg3) {
  return arg3 === const_ge.Left ? arg - arg2 : arg3 === const_ge.Right ? arg + arg2 : arg;
}

function fn_uy(arg, arg2, arg3) {
  return arg3 === const_ge.Top ? arg - arg2 : arg3 === const_ge.Bottom ? arg + arg2 : arg;
}

const fn_Ur = function ({
  radius = 10,
  centerX = 0,
  centerY = 0,
  position = const_ge.Top,
  type
}) {
  return h("circle", {
    class: `vue-flow__edgeupdater vue-flow__edgeupdater-${type}`,
    cx: fn_ly(centerX, radius, position),
    cy: fn_uy(centerY, radius, position),
    r: radius,
    stroke: "transparent",
    fill: "transparent"
  });
};

fn_Ur.props = ["radius", "centerX", "centerY", "position", "type"], fn_Ur.compatConfig = {
  MODE: 3
};

const const_cy = defineComponent({
  name: "Edge",
  compatConfig: {
    MODE: 3
  },
  props: ["id"],
  setup(arg) {
    const {
        id,
        addSelectedEdges,
        connectionMode,
        edgeUpdaterRadius,
        emits,
        nodesSelectionActive,
        noPanClassName,
        getEdgeTypes,
        removeSelectedEdges,
        findEdge,
        findNode,
        isValidConnection,
        multiSelectionActive,
        disableKeyboardA11y,
        elementsSelectable,
        edgesUpdatable,
        edgesFocusable,
        hooks
      } = fn_ze(),
      edge = computed(() => findEdge(arg.id)),
      {
        emit,
        on: on7
      } = fn_eg(edge.value, emits),
      value = inject(const_bi),
      currentInstance = getCurrentInstance(),
      updating = ref(!1),
      state5 = ref(!1),
      nodeId = ref(""),
      handleId = ref(null),
      edgeUpdaterType = ref("source"),
      state6 = ref(null),
      value2 = toRef(() => typeof edge.value.selectable > "u" ? elementsSelectable.value : edge.value.selectable),
      updatable = toRef(() => typeof edge.value.updatable > "u" ? edgesUpdatable.value : edge.value.updatable),
      value3 = toRef(() => typeof edge.value.focusable > "u" ? edgesFocusable.value : edge.value.focusable);
    provide(const_jm, arg.id), provide(const_Jm2, state6);
    const computedValue = computed(() => edge.value.class instanceof Function ? edge.value.class(edge.value) : edge.value.class),
      style = computed(() => edge.value.style instanceof Function ? edge.value.style(edge.value) : edge.value.style),
      computedValue2 = computed(() => {
        const type = edge.value.type || "default",
          value4 = value?.[`edge-${type}`];
        if (value4) return value4;
        let template = edge.value.template ?? getEdgeTypes.value[type];
        if (typeof template == "string" && currentInstance) {
          const value5 = Object.keys(currentInstance.appContext.components);
          value5 && value5.includes(type) && (template = resolveComponent(type, !1));
        }
        return template && typeof template != "string" ? template : (emits.error(new Class_Ue(const_Ye.EDGE_TYPE_MISSING, template)), !1);
      }),
      {
        handlePointerDown
      } = fn_au({
        nodeId,
        handleId,
        type: edgeUpdaterType,
        isValidConnection,
        edgeUpdaterType,
        onEdgeUpdate: handleEdgeUpdate,
        onEdgeUpdateEnd: handleEdgeUpdateEnd
      });
    return () => {
      const sourceNode = findNode(edge.value.source),
        targetNode = findNode(edge.value.target),
        value4 = "pathOptions" in edge.value ? edge.value.pathOptions : {};
      if (!sourceNode && !targetNode) return emits.error(new Class_Ue(const_Ye.EDGE_SOURCE_TARGET_MISSING, edge.value.id, edge.value.source, edge.value.target)), null;
      if (!sourceNode) return emits.error(new Class_Ue(const_Ye.EDGE_SOURCE_MISSING, edge.value.id, edge.value.source)), null;
      if (!targetNode) return emits.error(new Class_Ue(const_Ye.EDGE_TARGET_MISSING, edge.value.id, edge.value.target)), null;
      if (!edge.value || edge.value.hidden || sourceNode.hidden || targetNode.hidden) return null;
      let source2;
      connectionMode.value === const_Yt.Strict ? source2 = sourceNode.handleBounds.source : source2 = [...(sourceNode.handleBounds.source || []), ...(sourceNode.handleBounds.target || [])];
      const value5 = fn_ra(source2, edge.value.sourceHandle);
      let target;
      connectionMode.value === const_Yt.Strict ? target = targetNode.handleBounds.target : target = [...(targetNode.handleBounds.target || []), ...(targetNode.handleBounds.source || [])];
      const value6 = fn_ra(target, edge.value.targetHandle),
        position = value5?.position || const_ge.Bottom,
        position2 = value6?.position || const_ge.Top,
        {
          x: sourceX,
          y: sourceY
        } = fn_Sn(sourceNode, value5, position),
        {
          x: targetX,
          y: targetY
        } = fn_Sn(targetNode, value6, position2);
      return edge.value.sourceX = sourceX, edge.value.sourceY = sourceY, edge.value.targetX = targetX, edge.value.targetY = targetY, h("g", {
        ref: state6,
        key: arg.id,
        "data-id": arg.id,
        class: ["vue-flow__edge", `vue-flow__edge-${computedValue2.value === !1 ? "default" : edge.value.type || "default"}`, noPanClassName.value, computedValue.value, {
          updating: updating.value,
          selected: edge.value.selected,
          animated: edge.value.animated,
          inactive: !value2.value && !hooks.value.edgeClick.hasListeners()
        }],
        tabIndex: value3.value ? 0 : void 0,
        "aria-label": edge.value.ariaLabel === null ? void 0 : edge.value.ariaLabel ?? `Edge from ${edge.value.source} to ${edge.value.target}`,
        "aria-describedby": value3.value ? `${vueFlowEdgeDescText}-${id}` : void 0,
        "aria-roledescription": "edge",
        role: value3.value ? "group" : "img",
        ...edge.value.domAttributes,
        onClick: handleClick,
        onContextmenu: handleContextmenu,
        onDblclick: handleDblclick,
        onMouseenter: handleMouseenter2,
        onMousemove: handleMousemove,
        onMouseleave: handleMouseleave,
        onKeyDown: value3.value ? fn2 : void 0
      }, [state5.value ? null : h(computedValue2.value === !1 ? getEdgeTypes.value.default : computedValue2.value, {
        id: arg.id,
        sourceNode,
        targetNode,
        source: edge.value.source,
        target: edge.value.target,
        type: edge.value.type,
        updatable: updatable.value,
        selected: edge.value.selected,
        animated: edge.value.animated,
        label: edge.value.label,
        labelStyle: edge.value.labelStyle,
        labelShowBg: edge.value.labelShowBg,
        labelBgStyle: edge.value.labelBgStyle,
        labelBgPadding: edge.value.labelBgPadding,
        labelBgBorderRadius: edge.value.labelBgBorderRadius,
        data: edge.value.data,
        events: {
          ...edge.value.events,
          ...on7
        },
        style: style.value,
        markerStart: `url('#${fn_eo(edge.value.markerStart, id)}')`,
        markerEnd: `url('#${fn_eo(edge.value.markerEnd, id)}')`,
        sourcePosition: position,
        targetPosition: position2,
        sourceX,
        sourceY,
        targetX,
        targetY,
        sourceHandleId: edge.value.sourceHandle,
        targetHandleId: edge.value.targetHandle,
        interactionWidth: edge.value.interactionWidth,
        ...value4
      }), [updatable.value === "source" || updatable.value === !0 ? [h("g", {
        onMousedown: handleMousedown,
        onMouseenter: handleMouseenter,
        onMouseout: handleMouseout
      }, h(fn_Ur, {
        position,
        centerX: sourceX,
        centerY: sourceY,
        radius: edgeUpdaterRadius.value,
        type: "source",
        "data-type": "source"
      }))] : null, updatable.value === "target" || updatable.value === !0 ? [h("g", {
        onMousedown: handleMousedown2,
        onMouseenter: handleMouseenter,
        onMouseout: handleMouseout
      }, h(fn_Ur, {
        position: position2,
        centerX: targetX,
        centerY: targetY,
        radius: edgeUpdaterRadius.value,
        type: "target",
        "data-type": "target"
      }))] : null]]);
    };
    function handleMouseenter() {
      updating.value = !0;
    }
    function handleMouseout() {
      updating.value = !1;
    }
    function handleEdgeUpdate(event, connection) {
      emit.update({
        event,
        edge: edge.value,
        connection
      });
    }
    function handleEdgeUpdateEnd(event) {
      emit.updateEnd({
        event,
        edge: edge.value
      }), state5.value = !1;
    }
    function fn(event, arg2) {
      event.button === 0 && (state5.value = !0, nodeId.value = arg2 ? edge.value.target : edge.value.source, handleId.value = (arg2 ? edge.value.targetHandle : edge.value.sourceHandle) ?? null, edgeUpdaterType.value = arg2 ? "target" : "source", emit.updateStart({
        event,
        edge: edge.value
      }), handlePointerDown(event));
    }
    function handleClick(event) {
      var value4;
      const value5 = {
        event,
        edge: edge.value
      };
      value2.value && (nodesSelectionActive.value = !1, edge.value.selected && multiSelectionActive.value ? (removeSelectedEdges([edge.value]), (value4 = state6.value) == null || value4.blur()) : addSelectedEdges([edge.value])), emit.click(value5);
    }
    function handleContextmenu(event) {
      emit.contextMenu({
        event,
        edge: edge.value
      });
    }
    function handleDblclick(event) {
      emit.doubleClick({
        event,
        edge: edge.value
      });
    }
    function handleMouseenter2(event) {
      emit.mouseEnter({
        event,
        edge: edge.value
      });
    }
    function handleMousemove(event) {
      emit.mouseMove({
        event,
        edge: edge.value
      });
    }
    function handleMouseleave(event) {
      emit.mouseLeave({
        event,
        edge: edge.value
      });
    }
    function handleMousedown(arg2) {
      fn(arg2, !0);
    }
    function handleMousedown2(arg2) {
      fn(arg2, !1);
    }
    function fn2(arg2) {
      var value4;
      !disableKeyboardA11y.value && const_Yl.includes(arg2.key) && value2.value && (arg2.key === "Escape" ? ((value4 = state6.value) == null || value4.blur(), removeSelectedEdges([findEdge(arg.id)])) : addSelectedEdges([findEdge(arg.id)]));
    }
  }
});

const const_fy = defineComponent({
  name: "ConnectionLine",
  compatConfig: {
    MODE: 3
  },
  setup() {
    var value;
    const {
        id,
        connectionMode,
        connectionStartHandle,
        connectionEndHandle,
        connectionPosition,
        connectionLineType,
        connectionLineStyle,
        connectionLineOptions,
        connectionStatus,
        viewport,
        findNode
      } = fn_ze(),
      value2 = (value = inject(const_bi)) == null ? void 0 : value["connection-line"],
      sourceNode = computed(() => {
        var value3;
        return findNode((value3 = connectionStartHandle.value) == null ? void 0 : value3.nodeId);
      }),
      targetNode = computed(() => {
        var value3;
        return findNode((value3 = connectionEndHandle.value) == null ? void 0 : value3.nodeId) ?? null;
      }),
      computedValue = computed(() => ({
        x: (connectionPosition.value.x - viewport.value.x) / viewport.value.zoom,
        y: (connectionPosition.value.y - viewport.value.y) / viewport.value.zoom
      })),
      markerStart = computed(() => connectionLineOptions.value.markerStart ? `url(#${fn_eo(connectionLineOptions.value.markerStart, id)})` : ""),
      markerEnd = computed(() => connectionLineOptions.value.markerEnd ? `url(#${fn_eo(connectionLineOptions.value.markerEnd, id)})` : "");
    return () => {
      var value3, value4, value5;
      if (!sourceNode.value || !connectionStartHandle.value) return null;
      const id2 = connectionStartHandle.value.id,
        type = connectionStartHandle.value.type,
        handleBounds = sourceNode.value.handleBounds;
      let value6 = handleBounds?.[type] ?? [];
      if (connectionMode.value === const_Yt.Loose) {
        const value10 = handleBounds?.[type === "source" ? "target" : "source"] ?? [];
        value6 = [...value6, ...value10];
      }
      if (!value6) return null;
      const sourceHandle = (id2 ? value6.find(item => item.id === id2) : value6[0]) ?? null,
        sourcePosition = sourceHandle?.position ?? const_ge.Top,
        {
          x: sourceX,
          y: sourceY
        } = fn_Sn(sourceNode.value, sourceHandle, sourcePosition);
      let targetHandle = null;
      targetNode.value && (connectionMode.value === const_Yt.Strict ? targetHandle = ((value3 = targetNode.value.handleBounds[type === "source" ? "target" : "source"]) == null ? void 0 : value3.find(item => {
        var value10;
        return item.id === ((value10 = connectionEndHandle.value) == null ? void 0 : value10.id);
      })) || null : targetHandle = ((value4 = [...(targetNode.value.handleBounds.source ?? []), ...(targetNode.value.handleBounds.target ?? [])]) == null ? void 0 : value4.find(item => {
        var value10;
        return item.id === ((value10 = connectionEndHandle.value) == null ? void 0 : value10.id);
      })) || null);
      const targetPosition = ((value5 = connectionEndHandle.value) == null ? void 0 : value5.position) ?? (sourcePosition ? const_hr[sourcePosition] : null);
      if (!sourcePosition || !targetPosition) return null;
      const value7 = connectionLineType.value ?? connectionLineOptions.value.type ?? const_Kt.Bezier;
      let value8 = "";
      const value9 = {
        sourceX,
        sourceY,
        sourcePosition,
        targetX: computedValue.value.x,
        targetY: computedValue.value.y,
        targetPosition
      };
      return value7 === const_Kt.Bezier ? [value8] = fn_Yr(value9) : value7 === const_Kt.Step ? [value8] = fn_vr({
        ...value9,
        borderRadius: 0
      }) : value7 === const_Kt.SmoothStep ? [value8] = fn_vr(value9) : value7 === const_Kt.SimpleBezier ? [value8] = fn_hu(value9) : value8 = `M${sourceX},${sourceY} ${computedValue.value.x},${computedValue.value.y}`, h("svg", {
        class: "vue-flow__edges vue-flow__connectionline vue-flow__container"
      }, h("g", {
        class: "vue-flow__connection"
      }, value2 ? h(value2, {
        sourceX,
        sourceY,
        sourcePosition,
        targetX: computedValue.value.x,
        targetY: computedValue.value.y,
        targetPosition,
        sourceNode: sourceNode.value,
        sourceHandle,
        targetNode: targetNode.value,
        targetHandle,
        markerEnd: markerEnd.value,
        markerStart: markerStart.value,
        connectionStatus: connectionStatus.value
      }) : h("path", {
        d: value8,
        class: [connectionLineOptions.value.class, connectionStatus.value, "vue-flow__connection-path"],
        style: {
          ...connectionLineStyle.value,
          ...connectionLineOptions.value.style
        },
        "marker-end": markerEnd.value,
        "marker-start": markerStart.value
      })));
    };
  }
});

const const_py = ["id", "markerWidth", "markerHeight", "markerUnits", "orient"];

const const_vy = {
  name: "MarkerType",
  compatConfig: {
    MODE: 3
  }
};

const const_my = defineComponent({
  ...const_vy,
  props: {
    id: {},
    type: {},
    color: {
      default: "none"
    },
    width: {
      default: 12.5
    },
    height: {
      default: 12.5
    },
    markerUnits: {
      default: "strokeWidth"
    },
    orient: {
      default: "auto-start-reverse"
    },
    strokeWidth: {
      default: 1
    }
  },
  setup(arg) {
    return (arg2, arg3) => (openBlock(), createElementBlock("marker", {
      id: arg2.id,
      class: "vue-flow__arrowhead",
      viewBox: "-10 -10 20 20",
      refX: "0",
      refY: "0",
      markerWidth: `${arg2.width}`,
      markerHeight: `${arg2.height}`,
      markerUnits: arg2.markerUnits,
      orient: arg2.orient
    }, [arg2.type === unref(const_cr).ArrowClosed ? (openBlock(), createElementBlock("polyline", {
      key: 0,
      style: normalizeStyle({
        stroke: arg2.color,
        fill: arg2.color,
        strokeWidth: arg2.strokeWidth
      }),
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      points: "-5,-4 0,0 -5,4 -5,-4"
    }, null, 4)) : createCommentVNode("", !0), arg2.type === unref(const_cr).Arrow ? (openBlock(), createElementBlock("polyline", {
      key: 1,
      style: normalizeStyle({
        stroke: arg2.color,
        strokeWidth: arg2.strokeWidth
      }),
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      fill: "none",
      points: "-5,-4 0,0 -5,4"
    }, null, 4)) : createCommentVNode("", !0)], 8, const_py));
  }
});

const const_gy = {
  class: "vue-flow__marker vue-flow__container",
  "aria-hidden": "true"
};

const const_yy = {
  name: "MarkerDefinitions",
  compatConfig: {
    MODE: 3
  }
};

const const__y = defineComponent({
  ...const_yy,
  setup(arg) {
    const {
        id,
        edges,
        connectionLineOptions,
        defaultMarkerColor
      } = fn_ze(),
      computedValue = computed(() => {
        const set = new Set(),
          list = [],
          fn = type => {
            if (type) {
              const id2 = fn_eo(type, id);
              set.has(id2) || (typeof type == "object" ? list.push({
                ...type,
                id: id2,
                color: type.color || defaultMarkerColor.value
              }) : list.push({
                id: id2,
                color: defaultMarkerColor.value,
                type
              }), set.add(id2));
            }
          };
        for (const item of [connectionLineOptions.value.markerEnd, connectionLineOptions.value.markerStart]) fn(item);
        for (const edge of edges.value) for (const item of [edge.markerStart, edge.markerEnd]) fn(item);
        return list.sort((value, value2) => value.id.localeCompare(value2.id));
      });
    return (arg2, arg3) => (openBlock(), createElementBlock("svg", const_gy, [createElementVNode("defs", null, [(openBlock(!0), createElementBlock(Fragment, null, renderList(computedValue.value, item => (openBlock(), createBlock(const_my, {
      id: item.id,
      key: item.id,
      type: item.type,
      color: item.color,
      width: item.width,
      height: item.height,
      markerUnits: item.markerUnits,
      "stroke-width": item.strokeWidth,
      orient: item.orient
    }, null, 8, ["id", "type", "color", "width", "height", "markerUnits", "stroke-width", "orient"]))), 128))])]));
  }
});

const const_wy = {
  name: "Edges",
  compatConfig: {
    MODE: 3
  }
};

const const_by = defineComponent({
  ...const_wy,
  setup(arg) {
    const {
      findNode,
      getEdges,
      elevateEdgesOnSelect
    } = fn_ze();
    return (arg2, arg3) => (openBlock(), createElementBlock(Fragment, null, [createVNode(const__y), (openBlock(!0), createElementBlock(Fragment, null, renderList(unref(getEdges), getEdge => (openBlock(), createElementBlock("svg", {
      key: getEdge.id,
      class: "vue-flow__edges vue-flow__container",
      style: normalizeStyle({
        zIndex: unref(fn_Fm2)(getEdge, unref(findNode), unref(elevateEdgesOnSelect))
      })
    }, [createVNode(unref(const_cy), {
      id: getEdge.id
    }, null, 8, ["id"])], 4))), 128)), createVNode(unref(const_fy))], 64));
  }
});

const const_Sy2 = defineComponent({
  name: "Node",
  compatConfig: {
    MODE: 3
  },
  props: ["id", "resizeObserver"],
  setup(arg) {
    const {
        id,
        noPanClassName,
        selectNodesOnDrag,
        nodesSelectionActive,
        multiSelectionActive,
        emits,
        removeSelectedNodes,
        addSelectedNodes,
        updateNodeDimensions,
        onUpdateNodeInternals,
        getNodeTypes,
        nodeExtent,
        elevateNodesOnSelect,
        disableKeyboardA11y,
        ariaLiveMessage,
        snapToGrid,
        snapGrid,
        nodeDragThreshold,
        nodesDraggable,
        elementsSelectable,
        nodesConnectable,
        nodesFocusable,
        hooks
      } = fn_ze(),
      nodeElement = ref(null);
    provide(const_ru, nodeElement), provide(const_iu, arg.id);
    const value = inject(const_bi),
      currentInstance = getCurrentInstance(),
      value2 = fn_uu(),
      {
        node: node3,
        parentNode
      } = fn_lu(arg.id),
      {
        emit,
        on: on7
      } = fn_ig(node3, emits),
      draggable = toRef(() => typeof node3.draggable > "u" ? nodesDraggable.value : node3.draggable),
      selectable = toRef(() => typeof node3.selectable > "u" ? elementsSelectable.value : node3.selectable),
      connectable = toRef(() => typeof node3.connectable > "u" ? nodesConnectable.value : node3.connectable),
      value3 = toRef(() => typeof node3.focusable > "u" ? nodesFocusable.value : node3.focusable),
      computedValue = computed(() => selectable.value || draggable.value || hooks.value.nodeClick.hasListeners() || hooks.value.nodeDoubleClick.hasListeners() || hooks.value.nodeMouseEnter.hasListeners() || hooks.value.nodeMouseMove.hasListeners() || hooks.value.nodeMouseLeave.hasListeners()),
      value4 = toRef(() => !!node3.dimensions.width && !!node3.dimensions.height),
      computedValue2 = computed(() => {
        const type = node3.type || "default",
          value6 = value?.[`node-${type}`];
        if (value6) return value6;
        let template = node3.template || getNodeTypes.value[type];
        if (typeof template == "string" && currentInstance) {
          const value7 = Object.keys(currentInstance.appContext.components);
          value7 && value7.includes(type) && (template = resolveComponent(type, !1));
        }
        return template && typeof template != "string" ? template : (emits.error(new Class_Ue(const_Ye.NODE_TYPE_MISSING, template)), !1);
      }),
      dragging = fn_su({
        id: arg.id,
        el: nodeElement,
        disabled: () => !draggable.value,
        selectable,
        dragHandle: () => node3.dragHandle,
        onStart(arg2) {
          emit.dragStart(arg2);
        },
        onDrag(arg2) {
          emit.drag(arg2);
        },
        onStop(arg2) {
          emit.dragStop(arg2);
        },
        onClick(arg2) {
          handleClick(arg2);
        }
      }),
      computedValue3 = computed(() => node3.class instanceof Function ? node3.class(node3) : node3.class),
      computedValue4 = computed(() => {
        const value6 = (node3.style instanceof Function ? node3.style(node3) : node3.style) || {},
          value7 = node3.width instanceof Function ? node3.width(node3) : node3.width,
          value8 = node3.height instanceof Function ? node3.height(node3) : node3.height;
        return !value6.width && value7 && (value6.width = typeof value7 == "string" ? value7 : `${value7}px`), !value6.height && value8 && (value6.height = typeof value8 == "string" ? value8 : `${value8}px`), value6;
      }),
      value5 = toRef(() => Number(node3.zIndex ?? computedValue4.value.zIndex ?? 0));
    return onUpdateNodeInternals(arg2 => {
      (arg2.includes(arg.id) || !arg2.length) && handleUpdateNodeInternals();
    }), onMounted(() => {
      watch(() => node3.hidden, (arg2 = !1, arg3, arg4) => {
        !arg2 && nodeElement.value && (arg.resizeObserver.observe(nodeElement.value), arg4(() => {
          nodeElement.value && arg.resizeObserver.unobserve(nodeElement.value);
        }));
      }, {
        immediate: !0,
        flush: "post"
      });
    }), watch([() => node3.type, () => node3.sourcePosition, () => node3.targetPosition], () => {
      nextTick(() => {
        updateNodeDimensions([{
          id: arg.id,
          nodeElement: nodeElement.value,
          forceUpdate: !0
        }]);
      });
    }), watch([() => node3.position.x, () => node3.position.y, () => {
      var value6;
      return (value6 = parentNode.value) == null ? void 0 : value6.computedPosition.x;
    }, () => {
      var value6;
      return (value6 = parentNode.value) == null ? void 0 : value6.computedPosition.y;
    }, () => {
      var value6;
      return (value6 = parentNode.value) == null ? void 0 : value6.computedPosition.z;
    }, value5, () => node3.selected, () => node3.dimensions.height, () => node3.dimensions.width, () => {
      var value6;
      return (value6 = parentNode.value) == null ? void 0 : value6.dimensions.height;
    }, () => {
      var value6;
      return (value6 = parentNode.value) == null ? void 0 : value6.dimensions.width;
    }], ([arg2, arg3, arg4, arg5, arg6, arg7]) => {
      const computedPosition = {
        x: arg2,
        y: arg3,
        z: arg7 + (elevateNodesOnSelect.value && node3.selected ? 1e3 : 0)
      };
      typeof arg4 < "u" && typeof arg5 < "u" ? node3.computedPosition = fn_Dm2({
        x: arg4,
        y: arg5,
        z: arg6
      }, computedPosition) : node3.computedPosition = computedPosition;
    }, {
      flush: "post",
      immediate: !0
    }), watch([() => node3.extent, nodeExtent], ([arg2, arg3], [arg4, arg5]) => {
      (arg2 !== arg4 || arg3 !== arg5) && fn();
    }), node3.extent === "parent" || typeof node3.extent == "object" && "range" in node3.extent && node3.extent.range === "parent" ? fn_tr(() => value4).toBe(!0).then(fn) : fn(), () => node3.hidden ? null : h("div", {
      ref: nodeElement,
      "data-id": node3.id,
      class: ["vue-flow__node", `vue-flow__node-${computedValue2.value === !1 ? "default" : node3.type || "default"}`, {
        [noPanClassName.value]: draggable.value,
        dragging: dragging?.value,
        draggable: draggable.value,
        selected: node3.selected,
        selectable: selectable.value,
        parent: node3.isParent
      }, computedValue3.value],
      style: {
        visibility: value4.value ? "visible" : "hidden",
        zIndex: node3.computedPosition.z ?? value5.value,
        transform: `translate(${node3.computedPosition.x}px,${node3.computedPosition.y}px)`,
        pointerEvents: computedValue.value ? "all" : "none",
        ...computedValue4.value
      },
      tabIndex: value3.value ? 0 : void 0,
      role: value3.value ? "group" : void 0,
      "aria-describedby": disableKeyboardA11y.value ? void 0 : `${vueFlowNodeDescText}-${id}`,
      "aria-label": node3.ariaLabel,
      "aria-roledescription": "node",
      ...node3.domAttributes,
      onMouseenter: handleMouseenter,
      onMousemove: handleMousemove,
      onMouseleave: handleMouseleave,
      onContextmenu: handleContextmenu,
      onClick: handleClick,
      onDblclick: handleDblclick,
      onKeydown: handleKeydown
    }, [h(computedValue2.value === !1 ? getNodeTypes.value.default : computedValue2.value, {
      id: node3.id,
      type: node3.type,
      data: node3.data,
      events: {
        ...node3.events,
        ...on7
      },
      selected: node3.selected,
      resizing: node3.resizing,
      dragging: dragging.value,
      connectable: connectable.value,
      position: node3.computedPosition,
      dimensions: node3.dimensions,
      isValidTargetPos: node3.isValidTargetPos,
      isValidSourcePos: node3.isValidSourcePos,
      parent: node3.parentNode,
      parentNodeId: node3.parentNode,
      zIndex: node3.computedPosition.z ?? value5.value,
      targetPosition: node3.targetPosition,
      sourcePosition: node3.sourcePosition,
      label: node3.label,
      dragHandle: node3.dragHandle,
      onUpdateNodeInternals: handleUpdateNodeInternals
    })]);
    function fn() {
      const computedPosition = node3.computedPosition,
        {
          computedPosition: computedPosition2,
          position
        } = fn_Hr(node3, snapToGrid.value ? fn_wi(computedPosition, snapGrid.value) : computedPosition, emits.error, nodeExtent.value, parentNode.value);
      (node3.computedPosition.x !== computedPosition2.x || node3.computedPosition.y !== computedPosition2.y) && (node3.computedPosition = {
        ...node3.computedPosition,
        ...computedPosition2
      }), (node3.position.x !== position.x || node3.position.y !== position.y) && (node3.position = position);
    }
    function handleUpdateNodeInternals() {
      nodeElement.value && updateNodeDimensions([{
        id: arg.id,
        nodeElement: nodeElement.value,
        forceUpdate: !0
      }]);
    }
    function handleMouseenter(event) {
      dragging?.value || emit.mouseEnter({
        event,
        node: node3
      });
    }
    function handleMousemove(event) {
      dragging?.value || emit.mouseMove({
        event,
        node: node3
      });
    }
    function handleMouseleave(event) {
      dragging?.value || emit.mouseLeave({
        event,
        node: node3
      });
    }
    function handleContextmenu(event) {
      return emit.contextMenu({
        event,
        node: node3
      });
    }
    function handleDblclick(event) {
      return emit.doubleClick({
        event,
        node: node3
      });
    }
    function handleClick(event) {
      selectable.value && (!selectNodesOnDrag.value || !draggable.value || nodeDragThreshold.value > 0) && fn_pr(node3, multiSelectionActive.value, addSelectedNodes, removeSelectedNodes, nodesSelectionActive, !1, nodeElement.value), emit.click({
        event,
        node: node3
      });
    }
    function handleKeydown(arg2) {
      if (!(fn_dr2(arg2) || disableKeyboardA11y.value)) if (const_Yl.includes(arg2.key) && selectable.value) {
        const value6 = arg2.key === "Escape";
        fn_pr(node3, multiSelectionActive.value, addSelectedNodes, removeSelectedNodes, nodesSelectionActive, value6, nodeElement.value);
      } else draggable.value && node3.selected && const_yn[arg2.key] && (arg2.preventDefault(), ariaLiveMessage.value = `Moved selected node ${arg2.key.replace("Arrow", "").toLowerCase()}. New position, x: ${~~node3.position.x}, y: ${~~node3.position.y}`, value2({
        x: const_yn[arg2.key].x,
        y: const_yn[arg2.key].y
      }, arg2.shiftKey));
    }
  }
});

const const_Sy3 = {
  height: "0",
  width: "0"
};

const const_ky = {
  name: "EdgeLabelRenderer",
  compatConfig: {
    MODE: 3
  }
};

export const const_Cy2 = defineComponent({
  ...const_ky,
  setup(arg) {
    const {
        viewportRef
      } = fn_ze(),
      to = toRef(() => {
        var value;
        return (value = viewportRef.value) == null ? void 0 : value.getElementsByClassName("vue-flow__edge-labels")[0];
      });
    return (arg2, arg3) => (openBlock(), createElementBlock("svg", null, [(openBlock(), createElementBlock("foreignObject", const_Sy3, [(openBlock(), createBlock(Teleport, {
      to: to.value,
      disabled: !to.value
    }, [renderSlot(arg2.$slots, "default")], 8, ["to", "disabled"]))]))]));
  }
});

function fn_Ey(arg = {
  includeHiddenNodes: !1
}) {
  const {
    nodes: nodes3
  } = fn_ze();
  return computed(() => {
    if (nodes3.value.length === 0) return !1;
    for (const item of nodes3.value) if ((arg.includeHiddenNodes || !item.hidden) && (item?.handleBounds === void 0 || item.dimensions.width === 0 || item.dimensions.height === 0)) return !1;
    return !0;
  });
}

const const_Ny2 = {
  class: "vue-flow__nodes vue-flow__container"
};

const const_Iy2 = {
  name: "Nodes",
  compatConfig: {
    MODE: 3
  }
};

const const_My2 = defineComponent({
  ...const_Iy2,
  setup(arg) {
    const {
        getNodes,
        updateNodeDimensions,
        emits
      } = fn_ze(),
      value = fn_Ey(),
      resizeObserver = ref();
    return watch(value, arg2 => {
      arg2 && nextTick(() => {
        emits.nodesInitialized(getNodes.value);
      });
    }, {
      immediate: !0
    }), onMounted(() => {
      resizeObserver.value = new ResizeObserver(arg2 => {
        const value2 = arg2.map(item => ({
          id: item.target.getAttribute("data-id"),
          nodeElement: item.target,
          forceUpdate: !0
        }));
        nextTick(() => updateNodeDimensions(value2));
      });
    }), onBeforeUnmount(() => {
      var value2;
      return (value2 = resizeObserver.value) == null ? void 0 : value2.disconnect();
    }), (arg2, arg3) => (openBlock(), createElementBlock("div", const_Ny2, [resizeObserver.value ? (openBlock(!0), createElementBlock(Fragment, {
      key: 0
    }, renderList(unref(getNodes), (getNode, index, list, arg4) => {
      const memo = [getNode.id];
      if (arg4 && arg4.key === getNode.id && isMemoSame(arg4, memo)) return arg4;
      const value2 = (openBlock(), createBlock(unref(const_Sy2), {
        id: getNode.id,
        key: getNode.id,
        "resize-observer": resizeObserver.value
      }, null, 8, ["id", "resize-observer"]));
      return value2.memo = memo, value2;
    }, arg3, 0), 128)) : createCommentVNode("", !0)]));
  }
});

function fn_Ty() {
  const {
    emits
  } = fn_ze();
  onMounted(() => {
    if (fn_ou()) {
      const element = document.querySelector(".vue-flow__pane");
      element && window.getComputedStyle(element).zIndex !== "1" && emits.error(new Class_Ue(const_Ye.MISSING_STYLES));
    }
  });
}

const elementVNode = createElementVNode("div", {
  class: "vue-flow__edge-labels"
}, null, -1);

const const_Dy = {
  name: "VueFlow",
  compatConfig: {
    MODE: 3
  }
};

export const const_Ay = defineComponent({
  ...const_Dy,
  props: {
    id: {},
    modelValue: {},
    nodes: {},
    edges: {},
    edgeTypes: {},
    nodeTypes: {},
    connectionMode: {},
    connectionLineType: {},
    connectionLineStyle: {
      default: void 0
    },
    connectionLineOptions: {
      default: void 0
    },
    connectionRadius: {},
    isValidConnection: {
      type: [Function, null],
      default: void 0
    },
    deleteKeyCode: {
      default: void 0
    },
    selectionKeyCode: {
      type: [Boolean, null],
      default: void 0
    },
    multiSelectionKeyCode: {
      default: void 0
    },
    zoomActivationKeyCode: {
      default: void 0
    },
    panActivationKeyCode: {
      default: void 0
    },
    snapToGrid: {
      type: Boolean,
      default: void 0
    },
    snapGrid: {},
    onlyRenderVisibleElements: {
      type: Boolean,
      default: void 0
    },
    edgesUpdatable: {
      type: [Boolean, String],
      default: void 0
    },
    nodesDraggable: {
      type: Boolean,
      default: void 0
    },
    nodesConnectable: {
      type: Boolean,
      default: void 0
    },
    nodeDragThreshold: {},
    elementsSelectable: {
      type: Boolean,
      default: void 0
    },
    selectNodesOnDrag: {
      type: Boolean,
      default: void 0
    },
    panOnDrag: {
      type: [Boolean, Array],
      default: void 0
    },
    minZoom: {},
    maxZoom: {},
    defaultViewport: {},
    translateExtent: {},
    nodeExtent: {},
    defaultMarkerColor: {},
    zoomOnScroll: {
      type: Boolean,
      default: void 0
    },
    zoomOnPinch: {
      type: Boolean,
      default: void 0
    },
    panOnScroll: {
      type: Boolean,
      default: void 0
    },
    panOnScrollSpeed: {},
    panOnScrollMode: {},
    paneClickDistance: {},
    zoomOnDoubleClick: {
      type: Boolean,
      default: void 0
    },
    preventScrolling: {
      type: Boolean,
      default: void 0
    },
    selectionMode: {},
    edgeUpdaterRadius: {},
    fitViewOnInit: {
      type: Boolean,
      default: void 0
    },
    connectOnClick: {
      type: Boolean,
      default: void 0
    },
    applyDefault: {
      type: Boolean,
      default: void 0
    },
    autoConnect: {
      type: [Boolean, Function],
      default: void 0
    },
    noDragClassName: {},
    noWheelClassName: {},
    noPanClassName: {},
    defaultEdgeOptions: {},
    elevateEdgesOnSelect: {
      type: Boolean,
      default: void 0
    },
    elevateNodesOnSelect: {
      type: Boolean,
      default: void 0
    },
    disableKeyboardA11y: {
      type: Boolean,
      default: void 0
    },
    edgesFocusable: {
      type: Boolean,
      default: void 0
    },
    nodesFocusable: {
      type: Boolean,
      default: void 0
    },
    autoPanOnConnect: {
      type: Boolean,
      default: void 0
    },
    autoPanOnNodeDrag: {
      type: Boolean,
      default: void 0
    },
    autoPanSpeed: {}
  },
  emits: ["nodesChange", "edgesChange", "nodesInitialized", "paneReady", "init", "updateNodeInternals", "error", "connect", "connectStart", "connectEnd", "clickConnectStart", "clickConnectEnd", "moveStart", "move", "moveEnd", "selectionDragStart", "selectionDrag", "selectionDragStop", "selectionContextMenu", "selectionStart", "selectionEnd", "viewportChangeStart", "viewportChange", "viewportChangeEnd", "paneScroll", "paneClick", "paneContextMenu", "paneMouseEnter", "paneMouseMove", "paneMouseLeave", "edgeUpdate", "edgeContextMenu", "edgeMouseEnter", "edgeMouseMove", "edgeMouseLeave", "edgeDoubleClick", "edgeClick", "edgeUpdateStart", "edgeUpdateEnd", "nodeContextMenu", "nodeMouseEnter", "nodeMouseMove", "nodeMouseLeave", "nodeDoubleClick", "nodeClick", "nodeDragStart", "nodeDrag", "nodeDragStop", "miniMapNodeClick", "miniMapNodeDoubleClick", "miniMapNodeMouseEnter", "miniMapNodeMouseMove", "miniMapNodeMouseLeave", "update:modelValue", "update:nodes", "update:edges"],
  setup(arg, {
    expose,
    emit
  }) {
    const value = arg,
      slots = useSlots(),
      modelValue = fn_zi(value, "modelValue", emit),
      nodes3 = fn_zi(value, "nodes", emit),
      edges = fn_zi(value, "edges", emit),
      value2 = fn_ze(value),
      value3 = fn_lg({
        modelValue,
        nodes: nodes3,
        edges
      }, value, value2);
    return fn_cg(emit, value2.hooks), fn_ay(), fn_Ty(), provide(const_bi, slots), onUnmounted(value3), expose(value2), (arg2, arg3) => (openBlock(), createElementBlock("div", {
      ref: unref(value2).vueFlowRef,
      class: "vue-flow"
    }, [createVNode(const_wheelZoom, null, {
      default: withCtx(() => [createVNode(const_by), elementVNode, createVNode(const_My2), renderSlot(arg2.$slots, "zoom-pane")]),
      _: 3
    }), renderSlot(arg2.$slots, "default"), createVNode(const_sy)], 512));
  }
});

const const_zy = {
  name: "Panel",
  compatConfig: {
    MODE: 3
  }
};

const const_vu = defineComponent({
  ...const_zy,
  props: {
    position: {}
  },
  setup(arg) {
    const value = arg,
      {
        userSelectionActive
      } = fn_ze(),
      computedValue = computed(() => `${value.position}`.split("-"));
    return (arg2, arg3) => (openBlock(), createElementBlock("div", {
      class: normalizeClass(["vue-flow__panel", computedValue.value]),
      style: normalizeStyle({
        pointerEvents: unref(userSelectionActive) ? "none" : "all"
      })
    }, [renderSlot(arg2.$slots, "default")], 6));
  }
});

var const_Nt = (arg => (arg.Lines = "lines", arg.Dots = "dots", arg))(const_Nt || {});

const fn_mu = function ({
  dimensions,
  size: size3,
  color
}) {
  return h("path", {
    stroke: color,
    "stroke-width": size3,
    d: `M${dimensions[0] / 2} 0 V${dimensions[1]} M0 ${dimensions[1] / 2} H${dimensions[0]}`
  });
};

const fn_gu = function ({
  radius,
  color
}) {
  return h("circle", {
    cx: radius,
    cy: radius,
    r: radius,
    fill: color
  });
};

const_Nt.Lines + "", const_Nt.Dots + "";

const const_Oy2 = {
  [const_Nt.Dots]: "#81818a",
  [const_Nt.Lines]: "#eee"
};

const const_Ry2 = ["id", "x", "y", "width", "height", "patternTransform"];

const const_By2 = {
  key: 2,
  height: "100",
  width: "100"
};

const const_Fy2 = ["fill"];

const const_Vy2 = ["x", "y", "fill"];

const const_Ly = {
  name: "Background",
  compatConfig: {
    MODE: 3
  }
};

export const const_Hy = defineComponent({
  ...const_Ly,
  props: {
    id: {},
    variant: {
      default: () => const_Nt.Dots
    },
    gap: {
      default: 20
    },
    size: {
      default: 1
    },
    lineWidth: {
      default: 1
    },
    patternColor: {},
    color: {},
    bgColor: {},
    height: {
      default: 100
    },
    width: {
      default: 100
    },
    x: {
      default: 0
    },
    y: {
      default: 0
    },
    offset: {
      default: 0
    }
  },
  setup(arg) {
    const {
        id,
        viewport
      } = fn_ze(),
      computedValue = computed(() => {
        const zoom = viewport.value.zoom,
          [value, value2] = Array.isArray(arg.gap) ? arg.gap : [arg.gap, arg.gap],
          scaledGap = [value * zoom || 1, value2 * zoom || 1],
          size3 = arg.size * zoom,
          [value3, value4] = Array.isArray(arg.offset) ? arg.offset : [arg.offset, arg.offset],
          offset = [value3 * zoom || 1 + scaledGap[0] / 2, value4 * zoom || 1 + scaledGap[1] / 2];
        return {
          scaledGap,
          offset,
          size: size3
        };
      }),
      id2 = toRef(() => `pattern-${id}${arg.id ? `-${arg.id}` : ""}`),
      color = toRef(() => arg.color || arg.patternColor || const_Oy2[arg.variant || const_Nt.Dots]);
    return (arg2, arg3) => (openBlock(), createElementBlock("svg", {
      class: "vue-flow__background vue-flow__container",
      style: normalizeStyle({
        height: `${arg2.height > 100 ? 100 : arg2.height}%`,
        width: `${arg2.width > 100 ? 100 : arg2.width}%`
      })
    }, [renderSlot(arg2.$slots, "pattern-container", {
      id: id2.value
    }, () => [createElementVNode("pattern", {
      id: id2.value,
      x: unref(viewport).x % computedValue.value.scaledGap[0],
      y: unref(viewport).y % computedValue.value.scaledGap[1],
      width: computedValue.value.scaledGap[0],
      height: computedValue.value.scaledGap[1],
      patternTransform: `translate(-${computedValue.value.offset[0]},-${computedValue.value.offset[1]})`,
      patternUnits: "userSpaceOnUse"
    }, [renderSlot(arg2.$slots, "pattern", {}, () => [arg2.variant === unref(const_Nt).Lines ? (openBlock(), createBlock(unref(fn_mu), {
      key: 0,
      size: arg2.lineWidth,
      color: color.value,
      dimensions: computedValue.value.scaledGap
    }, null, 8, ["size", "color", "dimensions"])) : arg2.variant === unref(const_Nt).Dots ? (openBlock(), createBlock(unref(fn_gu), {
      key: 1,
      color: color.value,
      radius: computedValue.value.size / 2
    }, null, 8, ["color", "radius"])) : createCommentVNode("", !0), arg2.bgColor ? (openBlock(), createElementBlock("svg", const_By2, [createElementVNode("rect", {
      width: "100%",
      height: "100%",
      fill: arg2.bgColor
    }, null, 8, const_Fy2)])) : createCommentVNode("", !0)])], 8, const_Ry2)]), createElementVNode("rect", {
      x: arg2.x,
      y: arg2.y,
      width: "100%",
      height: "100%",
      fill: `url(#${id2.value})`
    }, null, 8, const_Vy2), renderSlot(arg2.$slots, "default", {
      id: id2.value
    })], 4));
  }
});

const const_Gy2 = {
  name: "ControlButton",
  compatConfig: {
    MODE: 3
  }
};

const fn_Yy = (arg, arg2) => {
  const __vccOpts = arg.__vccOpts || arg;
  for (const [item, item2] of arg2) __vccOpts[item] = item2;
  return __vccOpts;
};

const const_Uy = {
  type: "button",
  class: "vue-flow__controls-button"
};

function fn_Xy(arg, arg2, arg3, arg4, arg5, arg6) {
  return openBlock(), createElementBlock("button", const_Uy, [renderSlot(arg.$slots, "default")]);
}

const const_Mo = fn_Yy(const_Gy2, [["render", fn_Xy]]);

const const_Wy2 = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 32 32"
};

const elementVNode2 = createElementVNode("path", {
  d: "M32 18.133H18.133V32h-4.266V18.133H0v-4.266h13.867V0h4.266v13.867H32z"
}, null, -1);

const const_Ky2 = [elementVNode2];

function render2(arg, arg2) {
  return openBlock(), createElementBlock("svg", const_Wy2, const_Ky2);
}

const const_jy = {
  render: render2
};

const const_Jy2 = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 32 5"
};

const elementVNode3 = createElementVNode("path", {
  d: "M0 0h32v4.2H0z"
}, null, -1);

const const_e0 = [elementVNode3];

function render3(arg, arg2) {
  return openBlock(), createElementBlock("svg", const_Jy2, const_e0);
}

const const_n0 = {
  render: render3
};

const const_o0 = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 32 30"
};

const elementVNode4 = createElementVNode("path", {
  d: "M3.692 4.63c0-.53.4-.938.939-.938h5.215V0H4.708C2.13 0 0 2.054 0 4.63v5.216h3.692V4.631zM27.354 0h-5.2v3.692h5.17c.53 0 .984.4.984.939v5.215H32V4.631A4.624 4.624 0 0 0 27.354 0zm.954 24.83c0 .532-.4.94-.939.94h-5.215v3.768h5.215c2.577 0 4.631-2.13 4.631-4.707v-5.139h-3.692v5.139zm-23.677.94a.919.919 0 0 1-.939-.94v-5.138H0v5.139c0 2.577 2.13 4.707 4.708 4.707h5.138V25.77H4.631z"
}, null, -1);

const const_r0 = [elementVNode4];

function render4(arg, arg2) {
  return openBlock(), createElementBlock("svg", const_o0, const_r0);
}

const const_a0 = {
  render: render4
};

const const_l0 = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 25 32"
};

const elementVNode5 = createElementVNode("path", {
  d: "M21.333 10.667H19.81V7.619C19.81 3.429 16.38 0 12.19 0 8 0 4.571 3.429 4.571 7.619v3.048H3.048A3.056 3.056 0 0 0 0 13.714v15.238A3.056 3.056 0 0 0 3.048 32h18.285a3.056 3.056 0 0 0 3.048-3.048V13.714a3.056 3.056 0 0 0-3.048-3.047zM12.19 24.533a3.056 3.056 0 0 1-3.047-3.047 3.056 3.056 0 0 1 3.047-3.048 3.056 3.056 0 0 1 3.048 3.048 3.056 3.056 0 0 1-3.048 3.047zm4.724-13.866H7.467V7.619c0-2.59 2.133-4.724 4.723-4.724 2.591 0 4.724 2.133 4.724 4.724v3.048z"
}, null, -1);

const const_c0 = [elementVNode5];

function render5(arg, arg2) {
  return openBlock(), createElementBlock("svg", const_l0, const_c0);
}

const const_f0 = {
  render: render5
};

const const_h0 = {
  xmlns: "http://www.w3.org/2000/svg",
  viewBox: "0 0 25 32"
};

const elementVNode6 = createElementVNode("path", {
  d: "M21.333 10.667H19.81V7.619C19.81 3.429 16.38 0 12.19 0c-4.114 1.828-1.37 2.133.305 2.438 1.676.305 4.42 2.59 4.42 5.181v3.048H3.047A3.056 3.056 0 0 0 0 13.714v15.238A3.056 3.056 0 0 0 3.048 32h18.285a3.056 3.056 0 0 0 3.048-3.048V13.714a3.056 3.056 0 0 0-3.048-3.047zM12.19 24.533a3.056 3.056 0 0 1-3.047-3.047 3.056 3.056 0 0 1 3.047-3.048 3.056 3.056 0 0 1 3.048 3.048 3.056 3.056 0 0 1-3.048 3.047z"
}, null, -1);

const const_v0 = [elementVNode6];

function render6(arg, arg2) {
  return openBlock(), createElementBlock("svg", const_h0, const_v0);
}

const const_g0 = {
  render: render6
};

const const_y0 = {
  name: "Controls",
  compatConfig: {
    MODE: 3
  }
};

export const const__0 = defineComponent({
  ...const_y0,
  props: {
    showZoom: {
      type: Boolean,
      default: !0
    },
    showFitView: {
      type: Boolean,
      default: !0
    },
    showInteractive: {
      type: Boolean,
      default: !0
    },
    fitViewParams: {},
    position: {
      default: () => const_Ll.BottomLeft
    }
  },
  emits: ["zoomIn", "zoomOut", "fitView", "interactionChange"],
  setup(arg, {
    emit
  }) {
    const {
        nodesDraggable,
        nodesConnectable,
        elementsSelectable,
        setInteractive,
        zoomIn,
        zoomOut,
        fitView,
        viewport,
        minZoom,
        maxZoom
      } = fn_ze(),
      value = toRef(() => nodesDraggable.value || nodesConnectable.value || elementsSelectable.value),
      disabled = toRef(() => viewport.value.zoom <= minZoom.value),
      disabled2 = toRef(() => viewport.value.zoom >= maxZoom.value);
    function handleClick() {
      zoomIn(), emit("zoomIn");
    }
    function handleClick2() {
      zoomOut(), emit("zoomOut");
    }
    function handleClick3() {
      fitView(arg.fitViewParams), emit("fitView");
    }
    function handleClick4() {
      setInteractive(!value.value), emit("interactionChange", !value.value);
    }
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_vu), {
      class: "vue-flow__controls",
      position: arg2.position
    }, {
      default: withCtx(() => [renderSlot(arg2.$slots, "top"), arg2.showZoom ? (openBlock(), createElementBlock(Fragment, {
        key: 0
      }, [renderSlot(arg2.$slots, "control-zoom-in", {}, () => [createVNode(const_Mo, {
        class: "vue-flow__controls-zoomin",
        disabled: disabled2.value,
        onClick: handleClick
      }, {
        default: withCtx(() => [renderSlot(arg2.$slots, "icon-zoom-in", {}, () => [(openBlock(), createBlock(resolveDynamicComponent(unref(const_jy))))])]),
        _: 3
      }, 8, ["disabled"])]), renderSlot(arg2.$slots, "control-zoom-out", {}, () => [createVNode(const_Mo, {
        class: "vue-flow__controls-zoomout",
        disabled: disabled.value,
        onClick: handleClick2
      }, {
        default: withCtx(() => [renderSlot(arg2.$slots, "icon-zoom-out", {}, () => [(openBlock(), createBlock(resolveDynamicComponent(unref(const_n0))))])]),
        _: 3
      }, 8, ["disabled"])])], 64)) : createCommentVNode("", !0), arg2.showFitView ? renderSlot(arg2.$slots, "control-fit-view", {
        key: 1
      }, () => [createVNode(const_Mo, {
        class: "vue-flow__controls-fitview",
        onClick: handleClick3
      }, {
        default: withCtx(() => [renderSlot(arg2.$slots, "icon-fit-view", {}, () => [(openBlock(), createBlock(resolveDynamicComponent(unref(const_a0))))])]),
        _: 3
      })]) : createCommentVNode("", !0), arg2.showInteractive ? renderSlot(arg2.$slots, "control-interactive", {
        key: 2
      }, () => [arg2.showInteractive ? (openBlock(), createBlock(const_Mo, {
        key: 0,
        class: "vue-flow__controls-interactive",
        onClick: handleClick4
      }, {
        default: withCtx(() => [value.value ? renderSlot(arg2.$slots, "icon-unlock", {
          key: 0
        }, () => [(openBlock(), createBlock(resolveDynamicComponent(unref(const_g0))))]) : createCommentVNode("", !0), value.value ? createCommentVNode("", !0) : renderSlot(arg2.$slots, "icon-lock", {
          key: 1
        }, () => [(openBlock(), createBlock(resolveDynamicComponent(unref(const_f0))))])]),
        _: 3
      })) : createCommentVNode("", !0)]) : createCommentVNode("", !0), renderSlot(arg2.$slots, "default")]),
      _: 3
    }, 8, ["position"]));
  }
});

var const_w0 = {
  value: () => {}
};

function fn_Xr() {
  for (var count = 0, length = arguments.length, value = {}, value2; count < length; ++count) {
    if (!(value2 = arguments[count] + "") || value2 in value || /[\s.]/.test(value2)) throw new Error("illegal type: " + value2);
    value[value2] = [];
  }
  return new constructor8(value);
}

function constructor8(arg) {
  this._ = arg;
}

function fn_b0(arg, arg2) {
  return arg.trim().split(/^|\s+/).map(function (type) {
    var name = "",
      value = type.indexOf(".");
    if (value >= 0 && (name = type.slice(value + 1), type = type.slice(0, value)), type && !arg2.hasOwnProperty(type)) throw new Error("unknown type: " + type);
    return {
      type,
      name
    };
  });
}

constructor8.prototype = fn_Xr.prototype = {
  constructor: constructor8,
  on: function (arg, arg2) {
    var value = this._,
      value2 = fn_b0(arg + "", value),
      type,
      value3 = -1,
      length = value2.length;
    if (arguments.length < 2) {
      for (; ++value3 < length;) if ((type = (arg = value2[value3]).type) && (type = fn_S0(value[type], arg.name))) return type;
      return;
    }
    if (arg2 != null && typeof arg2 != "function") throw new Error("invalid callback: " + arg2);
    for (; ++value3 < length;) if (type = (arg = value2[value3]).type) value[type] = fn_ya(value[type], arg.name, arg2);else if (arg2 == null) for (type in value) value[type] = fn_ya(value[type], arg.name, null);
    return this;
  },
  copy: function () {
    var value = {},
      value2 = this._;
    for (var value3 in value2) value[value3] = value2[value3].slice();
    return new constructor8(value);
  },
  call: function (arg, arg2) {
    if ((length = arguments.length - 2) > 0) for (var array = new Array(length), count = 0, length, value; count < length; ++count) array[count] = arguments[count + 2];
    if (!this._.hasOwnProperty(arg)) throw new Error("unknown type: " + arg);
    for (value = this._[arg], count = 0, length = value.length; count < length; ++count) value[count].value.apply(arg2, array);
  },
  apply: function (arg, arg2, arg3) {
    if (!this._.hasOwnProperty(arg)) throw new Error("unknown type: " + arg);
    for (var value = this._[arg], count = 0, length = value.length; count < length; ++count) value[count].value.apply(arg2, arg3);
  }
};

function fn_S0(arg, arg2) {
  for (var count = 0, length = arg.length, value; count < length; ++count) if ((value = arg[count]).name === arg2) return value.value;
}

function fn_ya(arg, name, value) {
  for (var count = 0, length = arg.length; count < length; ++count) if (arg[count].name === name) {
    arg[count] = const_w0, arg = arg.slice(0, count).concat(arg.slice(count + 1));
    break;
  }
  return value != null && arg.push({
    name,
    value
  }), arg;
}

var xhtml2 = "http://www.w3.org/1999/xhtml";

const const__a = {
  svg: "http://www.w3.org/2000/svg",
  xhtml: xhtml2,
  xlink: "http://www.w3.org/1999/xlink",
  xml: "http://www.w3.org/XML/1998/namespace",
  xmlns: "http://www.w3.org/2000/xmlns/"
};

function fn_ki(local) {
  var value = local += "",
    value2 = value.indexOf(":");
  return value2 >= 0 && (value = local.slice(0, value2)) !== "xmlns" && (local = local.slice(value2 + 1)), const__a.hasOwnProperty(value) ? {
    space: const__a[value],
    local
  } : local;
}

function fn_x0(arg) {
  return function () {
    var ownerDocument = this.ownerDocument,
      namespaceURI = this.namespaceURI;
    return namespaceURI === xhtml2 && ownerDocument.documentElement.namespaceURI === xhtml2 ? ownerDocument.createElement(arg) : ownerDocument.createElementNS(namespaceURI, arg);
  };
}

function fn_S02(arg) {
  return function () {
    return this.ownerDocument.createElementNS(arg.space, arg.local);
  };
}

function fn_yu(arg) {
  var value = fn_ki(arg);
  return (value.local ? fn_S02 : fn_x0)(value);
}

function fn_k0() {}

function fn_Wr(arg) {
  return arg == null ? fn_k0 : function () {
    return this.querySelector(arg);
  };
}

function select3(arg) {
  typeof arg != "function" && (arg = fn_Wr(arg));
  for (var _groups = this._groups, length = _groups.length, array = new Array(length), count = 0; count < length; ++count) for (var value = _groups[count], length2 = value.length, value2 = array[count] = new Array(length2), value3, value4, count2 = 0; count2 < length2; ++count2) (value3 = value[count2]) && (value4 = arg.call(value3, value3.__data__, count2, value)) && ("__data__" in value3 && (value4.__data__ = value3.__data__), value2[count2] = value4);
  return new constructor10(array, this._parents);
}

function fn_E0(arg) {
  return arg == null ? [] : Array.isArray(arg) ? arg : Array.from(arg);
}

function fn_N0() {
  return [];
}

function fn__u(arg) {
  return arg == null ? fn_N0 : function () {
    return this.querySelectorAll(arg);
  };
}

function fn_I0(arg) {
  return function () {
    return fn_E0(arg.apply(this, arguments));
  };
}

function selectAll3(arg) {
  typeof arg == "function" ? arg = fn_I0(arg) : arg = fn__u(arg);
  for (var _groups = this._groups, length = _groups.length, list = [], list2 = [], count = 0; count < length; ++count) for (var value = _groups[count], length2 = value.length, value2, count2 = 0; count2 < length2; ++count2) (value2 = value[count2]) && (list.push(arg.call(value2, value2.__data__, count2, value)), list2.push(value2));
  return new constructor10(list, list2);
}

function fn_wu(arg) {
  return function () {
    return this.matches(arg);
  };
}

function fn_bu(arg) {
  return function (arg2) {
    return arg2.matches(arg);
  };
}

var find2 = Array.prototype.find;

function fn_P0(arg) {
  return function () {
    return find2.call(this.children, arg);
  };
}

function fn_D0() {
  return this.firstElementChild;
}

function selectChild2(arg) {
  return this.select(arg == null ? fn_D0 : fn_P0(typeof arg == "function" ? arg : fn_bu(arg)));
}

var filter4 = Array.prototype.filter;

function fn_O0() {
  return Array.from(this.children);
}

function fn_R0(arg) {
  return function () {
    return filter4.call(this.children, arg);
  };
}

function selectChildren2(arg) {
  return this.selectAll(arg == null ? fn_O0 : fn_R0(typeof arg == "function" ? arg : fn_bu(arg)));
}

function filter5(arg) {
  typeof arg != "function" && (arg = fn_wu(arg));
  for (var _groups = this._groups, length = _groups.length, array = new Array(length), count = 0; count < length; ++count) for (var value = _groups[count], length2 = value.length, value2 = array[count] = [], value3, count2 = 0; count2 < length2; ++count2) (value3 = value[count2]) && arg.call(value3, value3.__data__, count2, value) && value2.push(value3);
  return new constructor10(array, this._parents);
}

function fn_Su2(arg) {
  return new Array(arg.length);
}

function enter2() {
  return new constructor10(this._enter || this._groups.map(fn_Su2), this._parents);
}

function constructor9(_parent, __data__) {
  this.ownerDocument = _parent.ownerDocument, this.namespaceURI = _parent.namespaceURI, this._next = null, this._parent = _parent, this.__data__ = __data__;
}

constructor9.prototype = {
  constructor: constructor9,
  appendChild: function (arg) {
    return this._parent.insertBefore(arg, this._next);
  },
  insertBefore: function (arg, arg2) {
    return this._parent.insertBefore(arg, arg2);
  },
  querySelector: function (arg) {
    return this._parent.querySelector(arg);
  },
  querySelectorAll: function (arg) {
    return this._parent.querySelectorAll(arg);
  }
};

function fn_L0(arg) {
  return function () {
    return arg;
  };
}

function fn_H0(arg, arg2, arg3, arg4, arg5, arg6) {
  for (var count = 0, value, length = arg2.length, length2 = arg6.length; count < length2; ++count) (value = arg2[count]) ? (value.__data__ = arg6[count], arg4[count] = value) : arg3[count] = new constructor9(arg, arg6[count]);
  for (; count < length; ++count) (value = arg2[count]) && (arg5[count] = value);
}

function fn_G0(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
  var value,
    value2,
    map = new Map(),
    length = arg2.length,
    length2 = arg6.length,
    array = new Array(length),
    value3;
  for (value = 0; value < length; ++value) (value2 = arg2[value]) && (array[value] = value3 = arg7.call(value2, value2.__data__, value, arg2) + "", map.has(value3) ? arg5[value] = value2 : map.set(value3, value2));
  for (value = 0; value < length2; ++value) value3 = arg7.call(arg, arg6[value], value, arg6) + "", (value2 = map.get(value3)) ? (arg4[value] = value2, value2.__data__ = arg6[value], map.delete(value3)) : arg3[value] = new constructor9(arg, arg6[value]);
  for (value = 0; value < length; ++value) (value2 = arg2[value]) && map.get(array[value]) === value2 && (arg5[value] = value2);
}

function fn_Y0(arg) {
  return arg.__data__;
}

function fn_U0(arg, arg2) {
  if (!arguments.length) return Array.from(this, fn_Y0);
  var value = arg2 ? fn_G0 : fn_H0,
    _parents = this._parents,
    _groups = this._groups;
  typeof arg != "function" && (arg = fn_L0(arg));
  for (var length = _groups.length, array = new Array(length), array2 = new Array(length), array3 = new Array(length), count = 0; count < length; ++count) {
    var value2 = _parents[count],
      value3 = _groups[count],
      length2 = value3.length,
      value4 = fn_X02(arg.call(value2, value2 && value2.__data__, count, _parents)),
      length3 = value4.length,
      value5 = array2[count] = new Array(length3),
      value6 = array[count] = new Array(length3),
      value7 = array3[count] = new Array(length2);
    value(value2, value3, value5, value6, value7, value4, arg2);
    for (var count2 = 0, count3 = 0, value8, value9; count2 < length3; ++count2) if (value8 = value5[count2]) {
      for (count2 >= count3 && (count3 = count2 + 1); !(value9 = value6[count3]) && ++count3 < length3;);
      value8._next = value9 || null;
    }
  }
  return array = new constructor10(array, _parents), array._enter = array2, array._exit = array3, array;
}

function fn_X02(arg) {
  return typeof arg == "object" && "length" in arg ? arg : Array.from(arg);
}

function exit2() {
  return new constructor10(this._exit || this._groups.map(fn_Su2), this._parents);
}

function join2(arg, arg2, arg3) {
  var value = this.enter(),
    value2 = this,
    value3 = this.exit();
  return typeof arg == "function" ? (value = arg(value), value && (value = value.selection())) : value = value.append(arg + ""), arg2 != null && (value2 = arg2(value2), value2 && (value2 = value2.selection())), arg3 == null ? value3.remove() : arg3(value3), value && value2 ? value.merge(value2).order() : value2;
}

function merge3(arg) {
  for (var value = arg.selection ? arg.selection() : arg, _groups = this._groups, _groups2 = value._groups, length = _groups.length, length2 = _groups2.length, value2 = Math.min(length, length2), array = new Array(length), count = 0; count < value2; ++count) for (var value3 = _groups[count], value4 = _groups2[count], length3 = value3.length, value5 = array[count] = new Array(length3), value6, count2 = 0; count2 < length3; ++count2) (value6 = value3[count2] || value4[count2]) && (value5[count2] = value6);
  for (; count < length; ++count) array[count] = _groups[count];
  return new constructor10(array, this._parents);
}

function order2() {
  for (var _groups = this._groups, value = -1, length = _groups.length; ++value < length;) for (var value2 = _groups[value], value3 = value2.length - 1, value4 = value2[value3], value5; --value3 >= 0;) (value5 = value2[value3]) && (value4 && value5.compareDocumentPosition(value4) ^ 4 && value4.parentNode.insertBefore(value5, value4), value4 = value5);
  return this;
}

function sort2(arg) {
  arg || (arg = fn_J0);
  function fn(arg2, arg3) {
    return arg2 && arg3 ? arg(arg2.__data__, arg3.__data__) : !arg2 - !arg3;
  }
  for (var _groups = this._groups, length = _groups.length, array = new Array(length), count = 0; count < length; ++count) {
    for (var value = _groups[count], length2 = value.length, value2 = array[count] = new Array(length2), value3, count2 = 0; count2 < length2; ++count2) (value3 = value[count2]) && (value2[count2] = value3);
    value2.sort(fn);
  }
  return new constructor10(array, this._parents).order();
}

function fn_J0(arg, arg2) {
  return arg < arg2 ? -1 : arg > arg2 ? 1 : arg >= arg2 ? 0 : NaN;
}

function call2() {
  var value = arguments[0];
  return arguments[0] = this, value.apply(null, arguments), this;
}

function nodes2() {
  return Array.from(this);
}

function node2() {
  for (var _groups = this._groups, count = 0, length = _groups.length; count < length; ++count) for (var value = _groups[count], count2 = 0, length2 = value.length; count2 < length2; ++count2) {
    var value2 = value[count2];
    if (value2) return value2;
  }
  return null;
}

function size2() {
  let count = 0;
  for (const item of this) ++count;
  return count;
}

function empty2() {
  return !this.node();
}

function each2(arg) {
  for (var _groups = this._groups, count = 0, length = _groups.length; count < length; ++count) for (var value = _groups[count], count2 = 0, length2 = value.length, value2; count2 < length2; ++count2) (value2 = value[count2]) && arg.call(value2, value2.__data__, count2, value);
  return this;
}

function fn_r_(arg) {
  return function () {
    this.removeAttribute(arg);
  };
}

function fn_s_(arg) {
  return function () {
    this.removeAttributeNS(arg.space, arg.local);
  };
}

function fn_a_(arg, arg2) {
  return function () {
    this.setAttribute(arg, arg2);
  };
}

function fn_l_(arg, arg2) {
  return function () {
    this.setAttributeNS(arg.space, arg.local, arg2);
  };
}

function fn_u_(arg, arg2) {
  return function () {
    var value = arg2.apply(this, arguments);
    value == null ? this.removeAttribute(arg) : this.setAttribute(arg, value);
  };
}

function fn_c_(arg, arg2) {
  return function () {
    var value = arg2.apply(this, arguments);
    value == null ? this.removeAttributeNS(arg.space, arg.local) : this.setAttributeNS(arg.space, arg.local, value);
  };
}

function attr3(arg, arg2) {
  var value = fn_ki(arg);
  if (arguments.length < 2) {
    var value2 = this.node();
    return value.local ? value2.getAttributeNS(value.space, value.local) : value2.getAttribute(value);
  }
  return this.each((arg2 == null ? value.local ? fn_s_ : fn_r_ : typeof arg2 == "function" ? value.local ? fn_c_ : fn_u_ : value.local ? fn_l_ : fn_a_)(value, arg2));
}

function fn_xu(arg) {
  return arg.ownerDocument && arg.ownerDocument.defaultView || arg.document && arg || arg.defaultView;
}

function fn_f_(arg) {
  return function () {
    this.style.removeProperty(arg);
  };
}

function fn_h_(arg, arg2, arg3) {
  return function () {
    this.style.setProperty(arg, arg2, arg3);
  };
}

function fn_p_(arg, arg2, arg3) {
  return function () {
    var value = arg2.apply(this, arguments);
    value == null ? this.style.removeProperty(arg) : this.style.setProperty(arg, value, arg3);
  };
}

function fn_v_(arg, arg2, arg3) {
  return arguments.length > 1 ? this.each((arg2 == null ? fn_f_ : typeof arg2 == "function" ? fn_p_ : fn_h_)(arg, arg2, arg3 ?? "")) : fn_kn(this.node(), arg);
}

function fn_kn(arg, arg2) {
  return arg.style.getPropertyValue(arg2) || fn_xu(arg).getComputedStyle(arg, null).getPropertyValue(arg2);
}

function fn_m_(arg) {
  return function () {
    delete this[arg];
  };
}

function fn_g_(arg, arg2) {
  return function () {
    this[arg] = arg2;
  };
}

function fn_y_(arg, arg2) {
  return function () {
    var value = arg2.apply(this, arguments);
    value == null ? delete this[arg] : this[arg] = value;
  };
}

function property2(arg, arg2) {
  return arguments.length > 1 ? this.each((arg2 == null ? fn_m_ : typeof arg2 == "function" ? fn_y_ : fn_g_)(arg, arg2)) : this.node()[arg];
}

function fn_Su3(arg) {
  return arg.trim().split(/^|\s+/);
}

function fn_qr(arg) {
  return arg.classList || new fn_ku(arg);
}

function fn_ku(_node) {
  this._node = _node, this._names = fn_Su3(_node.getAttribute("class") || "");
}

fn_ku.prototype = {
  add: function (arg) {
    var value = this._names.indexOf(arg);
    value < 0 && (this._names.push(arg), this._node.setAttribute("class", this._names.join(" ")));
  },
  remove: function (arg) {
    var value = this._names.indexOf(arg);
    value >= 0 && (this._names.splice(value, 1), this._node.setAttribute("class", this._names.join(" ")));
  },
  contains: function (arg) {
    return this._names.indexOf(arg) >= 0;
  }
};

function fn_Cu2(arg, arg2) {
  for (var value = fn_qr(arg), value2 = -1, length = arg2.length; ++value2 < length;) value.add(arg2[value2]);
}

function fn_Eu2(arg, arg2) {
  for (var value = fn_qr(arg), value2 = -1, length = arg2.length; ++value2 < length;) value.remove(arg2[value2]);
}

function fn_w_(arg) {
  return function () {
    fn_Cu2(this, arg);
  };
}

function fn_b_(arg) {
  return function () {
    fn_Eu2(this, arg);
  };
}

function fn_S_2(arg, arg2) {
  return function () {
    (arg2.apply(this, arguments) ? fn_Cu2 : fn_Eu2)(this, arg);
  };
}

function classed2(arg, arg2) {
  var value = fn_Su3(arg + "");
  if (arguments.length < 2) {
    for (var value2 = fn_qr(this.node()), value3 = -1, length = value.length; ++value3 < length;) if (!value2.contains(value[value3])) return !1;
    return !0;
  }
  return this.each((typeof arg2 == "function" ? fn_S_2 : arg2 ? fn_w_ : fn_b_)(value, arg2));
}

function fn_S_3() {
  this.textContent = "";
}

function fn_k_(textContent) {
  return function () {
    this.textContent = textContent;
  };
}

function fn_C_2(arg) {
  return function () {
    var value = arg.apply(this, arguments);
    this.textContent = value ?? "";
  };
}

function fn_E_(arg) {
  return arguments.length ? this.each(arg == null ? fn_S_3 : (typeof arg == "function" ? fn_C_2 : fn_k_)(arg)) : this.node().textContent;
}

function fn_N_() {
  this.innerHTML = "";
}

function fn_I_(innerHTML) {
  return function () {
    this.innerHTML = innerHTML;
  };
}

function fn_M_2(arg) {
  return function () {
    var value = arg.apply(this, arguments);
    this.innerHTML = value ?? "";
  };
}

function html2(arg) {
  return arguments.length ? this.each(arg == null ? fn_N_ : (typeof arg == "function" ? fn_M_2 : fn_I_)(arg)) : this.node().innerHTML;
}

function fn_P_2() {
  this.nextSibling && this.parentNode.appendChild(this);
}

function raise2() {
  return this.each(fn_P_2);
}

function fn_A_2() {
  this.previousSibling && this.parentNode.insertBefore(this, this.parentNode.firstChild);
}

function lower2() {
  return this.each(fn_A_2);
}

function append2(arg) {
  var value = typeof arg == "function" ? arg : fn_yu(arg);
  return this.select(function () {
    return this.appendChild(value.apply(this, arguments));
  });
}

function fn_R_2() {
  return null;
}

function insert2(arg, arg2) {
  var value = typeof arg == "function" ? arg : fn_yu(arg),
    value2 = arg2 == null ? fn_R_2 : typeof arg2 == "function" ? arg2 : fn_Wr(arg2);
  return this.select(function () {
    return this.insertBefore(value.apply(this, arguments), value2.apply(this, arguments) || null);
  });
}

function fn_F_2() {
  var parentNode = this.parentNode;
  parentNode && parentNode.removeChild(this);
}

function remove3() {
  return this.each(fn_F_2);
}

function fn_L_2() {
  var value = this.cloneNode(!1),
    parentNode = this.parentNode;
  return parentNode ? parentNode.insertBefore(value, this.nextSibling) : value;
}

function fn_H_2() {
  var value = this.cloneNode(!0),
    parentNode = this.parentNode;
  return parentNode ? parentNode.insertBefore(value, this.nextSibling) : value;
}

function clone2(arg) {
  return this.select(arg ? fn_H_2 : fn_L_2);
}

function datum2(arg) {
  return arguments.length ? this.property("__data__", arg) : this.node().__data__;
}

function fn_U_2(arg) {
  return function (arg2) {
    arg.call(this, arg2, this.__data__);
  };
}

function fn_X_(arg) {
  return arg.trim().split(/^|\s+/).map(function (type) {
    var name = "",
      value = type.indexOf(".");
    return value >= 0 && (name = type.slice(value + 1), type = type.slice(0, value)), {
      type,
      name
    };
  });
}

function fn_W_2(arg) {
  return function () {
    var __on = this.__on;
    if (__on) {
      for (var count = 0, length = -1, length2 = __on.length, value; count < length2; ++count) value = __on[count], (!arg.type || value.type === arg.type) && value.name === arg.name ? this.removeEventListener(value.type, value.listener, value.options) : __on[++length] = value;
      ++length ? __on.length = length : delete this.__on;
    }
  };
}

function fn_q_(arg, value, options) {
  return function () {
    var __on = this.__on,
      value2,
      listener = fn_U_2(value);
    if (__on) {
      for (var count = 0, length = __on.length; count < length; ++count) if ((value2 = __on[count]).type === arg.type && value2.name === arg.name) {
        this.removeEventListener(value2.type, value2.listener, value2.options), this.addEventListener(value2.type, value2.listener = listener, value2.options = options), value2.value = value;
        return;
      }
    }
    this.addEventListener(arg.type, listener, options), value2 = {
      type: arg.type,
      name: arg.name,
      value,
      listener,
      options
    }, __on ? __on.push(value2) : this.__on = [value2];
  };
}

function on4(arg, arg2, arg3) {
  var value = fn_X_(arg + ""),
    value2,
    length = value.length,
    value3;
  if (arguments.length < 2) {
    var __on = this.node().__on;
    if (__on) {
      for (var count = 0, length2 = __on.length, value4; count < length2; ++count) for (value2 = 0, value4 = __on[count]; value2 < length; ++value2) if ((value3 = value[value2]).type === value4.type && value3.name === value4.name) return value4.value;
    }
    return;
  }
  for (__on = arg2 ? fn_q_ : fn_W_2, value2 = 0; value2 < length; ++value2) this.each(__on(value[value2], arg2, arg3));
  return this;
}

function fn_Nu2(arg, arg2, arg3) {
  var value = fn_xu(arg),
    CustomEvent = value.CustomEvent;
  typeof CustomEvent == "function" ? CustomEvent = new CustomEvent(arg2, arg3) : (CustomEvent = value.document.createEvent("Event"), arg3 ? (CustomEvent.initEvent(arg2, arg3.bubbles, arg3.cancelable), CustomEvent.detail = arg3.detail) : CustomEvent.initEvent(arg2, !1, !1)), arg.dispatchEvent(CustomEvent);
}

function fn_Z_(arg, arg2) {
  return function () {
    return fn_Nu2(this, arg, arg2);
  };
}

function fn_j_(arg, arg2) {
  return function () {
    return fn_Nu2(this, arg, arg2.apply(this, arguments));
  };
}

function dispatch2(arg, arg2) {
  return this.each((typeof arg2 == "function" ? fn_j_ : fn_Z_)(arg, arg2));
}

function* fn_Q_2() {
  for (var _groups = this._groups, count = 0, length = _groups.length; count < length; ++count) for (var value = _groups[count], count2 = 0, length2 = value.length, value2; count2 < length2; ++count2) (value2 = value[count2]) && (yield value2);
}

var const_Iu2 = [null];

function constructor10(_groups, _parents) {
  this._groups = _groups, this._parents = _parents;
}

function fn_vo() {
  return new constructor10([[document.documentElement]], const_Iu2);
}

function selection3() {
  return this;
}

constructor10.prototype = fn_vo.prototype = {
  constructor: constructor10,
  select: select3,
  selectAll: selectAll3,
  selectChild: selectChild2,
  selectChildren: selectChildren2,
  filter: filter5,
  data: fn_U0,
  enter: enter2,
  exit: exit2,
  join: join2,
  merge: merge3,
  selection: selection3,
  order: order2,
  sort: sort2,
  call: call2,
  nodes: nodes2,
  node: node2,
  size: size2,
  empty: empty2,
  each: each2,
  attr: attr3,
  style: fn_v_,
  property: property2,
  classed: classed2,
  text: fn_E_,
  html: html2,
  raise: raise2,
  lower: lower2,
  append: append2,
  insert: insert2,
  remove: remove3,
  clone: clone2,
  datum: datum2,
  on: on4,
  dispatch: dispatch2,
  [Symbol.iterator]: fn_Q_2
};

function fn_Ht(arg) {
  return typeof arg == "string" ? new constructor10([[document.querySelector(arg)]], [document.documentElement]) : new constructor10([[arg]], const_Iu2);
}

function fn_t1(arg) {
  let sourceEvent;
  for (; sourceEvent = arg.sourceEvent;) arg = sourceEvent;
  return arg;
}

function fn_Ft(arg, currentTarget) {
  if (arg = fn_t1(arg), currentTarget === void 0 && (currentTarget = arg.currentTarget), currentTarget) {
    var ownerSVGElement = currentTarget.ownerSVGElement || currentTarget;
    if (ownerSVGElement.createSVGPoint) {
      var sVGPoint = ownerSVGElement.createSVGPoint();
      return sVGPoint.x = arg.clientX, sVGPoint.y = arg.clientY, sVGPoint = sVGPoint.matrixTransform(currentTarget.getScreenCTM().inverse()), [sVGPoint.x, sVGPoint.y];
    }
    if (currentTarget.getBoundingClientRect) {
      var boundingClientRect = currentTarget.getBoundingClientRect();
      return [arg.clientX - boundingClientRect.left - currentTarget.clientLeft, arg.clientY - boundingClientRect.top - currentTarget.clientTop];
    }
  }
  return [arg.pageX, arg.pageY];
}

const const_gr = {
  capture: !0,
  passive: !1
};

function fn_yr2(arg) {
  arg.preventDefault(), arg.stopImmediatePropagation();
}

function fn_dragstartDrag3(arg) {
  var documentElement = arg.document.documentElement,
    value = fn_Ht(arg).on("dragstart.drag", fn_yr2, const_gr);
  "onselectstart" in documentElement ? value.on("selectstart.drag", fn_yr2, const_gr) : (documentElement.__noselect = documentElement.style.MozUserSelect, documentElement.style.MozUserSelect = "none");
}

function fn_dragstartDrag4(arg, arg2) {
  var documentElement = arg.document.documentElement,
    value = fn_Ht(arg).on("dragstart.drag", null);
  arg2 && (value.on("click.drag", fn_yr2, const_gr), setTimeout(function () {
    value.on("click.drag", null);
  }, 0)), "onselectstart" in documentElement ? value.on("selectstart.drag", null) : (documentElement.style.MozUserSelect = documentElement.__noselect, delete documentElement.__noselect);
}

function fn_Kr(constructor15, arg, prototype3) {
  constructor15.prototype = arg.prototype = prototype3, prototype3.constructor = constructor15;
}

function fn_Mu2(arg, arg2) {
  var value = Object.create(arg.prototype);
  for (var value2 in arg2) value[value2] = arg2[value2];
  return value;
}

function fn_mo() {}

var const_no = .7;

var const_ai = 1 / const_no;

var sDSText2 = "\\s*([+-]?\\d+)\\s*";

var sDDEEDSKey3 = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*";

var sDDEEDSKey4 = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*";

var const_i1 = /^#([0-9a-f]{3,8})$/;

var regExp8 = new RegExp(`^rgb\\(${sDSText2},${sDSText2},${sDSText2}\\)$`);

var regExp9 = new RegExp(`^rgb\\(${sDDEEDSKey4},${sDDEEDSKey4},${sDDEEDSKey4}\\)$`);

var regExp10 = new RegExp(`^rgba\\(${sDSText2},${sDSText2},${sDSText2},${sDDEEDSKey3}\\)$`);

var regExp11 = new RegExp(`^rgba\\(${sDDEEDSKey4},${sDDEEDSKey4},${sDDEEDSKey4},${sDDEEDSKey3}\\)$`);

var regExp12 = new RegExp(`^hsl\\(${sDDEEDSKey3},${sDDEEDSKey4},${sDDEEDSKey4}\\)$`);

var regExp13 = new RegExp(`^hsla\\(${sDDEEDSKey3},${sDDEEDSKey4},${sDDEEDSKey4},${sDDEEDSKey3}\\)$`);

var const_wa = {
  aliceblue: 15792383,
  antiquewhite: 16444375,
  aqua: 65535,
  aquamarine: 8388564,
  azure: 15794175,
  beige: 16119260,
  bisque: 16770244,
  black: 0,
  blanchedalmond: 16772045,
  blue: 255,
  blueviolet: 9055202,
  brown: 10824234,
  burlywood: 14596231,
  cadetblue: 6266528,
  chartreuse: 8388352,
  chocolate: 13789470,
  coral: 16744272,
  cornflowerblue: 6591981,
  cornsilk: 16775388,
  crimson: 14423100,
  cyan: 65535,
  darkblue: 139,
  darkcyan: 35723,
  darkgoldenrod: 12092939,
  darkgray: 11119017,
  darkgreen: 25600,
  darkgrey: 11119017,
  darkkhaki: 12433259,
  darkmagenta: 9109643,
  darkolivegreen: 5597999,
  darkorange: 16747520,
  darkorchid: 10040012,
  darkred: 9109504,
  darksalmon: 15308410,
  darkseagreen: 9419919,
  darkslateblue: 4734347,
  darkslategray: 3100495,
  darkslategrey: 3100495,
  darkturquoise: 52945,
  darkviolet: 9699539,
  deeppink: 16716947,
  deepskyblue: 49151,
  dimgray: 6908265,
  dimgrey: 6908265,
  dodgerblue: 2003199,
  firebrick: 11674146,
  floralwhite: 16775920,
  forestgreen: 2263842,
  fuchsia: 16711935,
  gainsboro: 14474460,
  ghostwhite: 16316671,
  gold: 16766720,
  goldenrod: 14329120,
  gray: 8421504,
  green: 32768,
  greenyellow: 11403055,
  grey: 8421504,
  honeydew: 15794160,
  hotpink: 16738740,
  indianred: 13458524,
  indigo: 4915330,
  ivory: 16777200,
  khaki: 15787660,
  lavender: 15132410,
  lavenderblush: 16773365,
  lawngreen: 8190976,
  lemonchiffon: 16775885,
  lightblue: 11393254,
  lightcoral: 15761536,
  lightcyan: 14745599,
  lightgoldenrodyellow: 16448210,
  lightgray: 13882323,
  lightgreen: 9498256,
  lightgrey: 13882323,
  lightpink: 16758465,
  lightsalmon: 16752762,
  lightseagreen: 2142890,
  lightskyblue: 8900346,
  lightslategray: 7833753,
  lightslategrey: 7833753,
  lightsteelblue: 11584734,
  lightyellow: 16777184,
  lime: 65280,
  limegreen: 3329330,
  linen: 16445670,
  magenta: 16711935,
  maroon: 8388608,
  mediumaquamarine: 6737322,
  mediumblue: 205,
  mediumorchid: 12211667,
  mediumpurple: 9662683,
  mediumseagreen: 3978097,
  mediumslateblue: 8087790,
  mediumspringgreen: 64154,
  mediumturquoise: 4772300,
  mediumvioletred: 13047173,
  midnightblue: 1644912,
  mintcream: 16121850,
  mistyrose: 16770273,
  moccasin: 16770229,
  navajowhite: 16768685,
  navy: 128,
  oldlace: 16643558,
  olive: 8421376,
  olivedrab: 7048739,
  orange: 16753920,
  orangered: 16729344,
  orchid: 14315734,
  palegoldenrod: 15657130,
  palegreen: 10025880,
  paleturquoise: 11529966,
  palevioletred: 14381203,
  papayawhip: 16773077,
  peachpuff: 16767673,
  peru: 13468991,
  pink: 16761035,
  plum: 14524637,
  powderblue: 11591910,
  purple: 8388736,
  rebeccapurple: 6697881,
  red: 16711680,
  rosybrown: 12357519,
  royalblue: 4286945,
  saddlebrown: 9127187,
  salmon: 16416882,
  sandybrown: 16032864,
  seagreen: 3050327,
  seashell: 16774638,
  sienna: 10506797,
  silver: 12632256,
  skyblue: 8900331,
  slateblue: 6970061,
  slategray: 7372944,
  slategrey: 7372944,
  snow: 16775930,
  springgreen: 65407,
  steelblue: 4620980,
  tan: 13808780,
  teal: 32896,
  thistle: 14204888,
  tomato: 16737095,
  turquoise: 4251856,
  violet: 15631086,
  wheat: 16113331,
  white: 16777215,
  whitesmoke: 16119285,
  yellow: 16776960,
  yellowgreen: 10145074
};

fn_Kr(fn_mo, fn_io2, {
  copy(arg) {
    return Object.assign(new this.constructor(), this, arg);
  },
  displayable() {
    return this.rgb().displayable();
  },
  hex: formatHex3,
  formatHex: formatHex3,
  formatHex8: formatHex83,
  formatHsl: formatHsl2,
  formatRgb: formatRgb3,
  toString: formatRgb3
});

function formatHex3() {
  return this.rgb().formatHex();
}

function formatHex83() {
  return this.rgb().formatHex8();
}

function formatHsl2() {
  return fn_Tu2(this).formatHsl();
}

function formatRgb3() {
  return this.rgb().formatRgb();
}

function fn_io2(lowerCase) {
  var value, length;
  return lowerCase = (lowerCase + "").trim().toLowerCase(), (value = const_i1.exec(lowerCase)) ? (length = value[1].length, value = parseInt(value[1], 16), length === 6 ? fn_xa(value) : length === 3 ? new fn_Qe(value >> 8 & 15 | value >> 4 & 240, value >> 4 & 15 | value & 240, (value & 15) << 4 | value & 15, 1) : length === 8 ? fn_To2(value >> 24 & 255, value >> 16 & 255, value >> 8 & 255, (value & 255) / 255) : length === 4 ? fn_To2(value >> 12 & 15 | value >> 8 & 240, value >> 8 & 15 | value >> 4 & 240, value >> 4 & 15 | value & 240, ((value & 15) << 4 | value & 15) / 255) : null) : (value = regExp8.exec(lowerCase)) ? new fn_Qe(value[1], value[2], value[3], 1) : (value = regExp9.exec(lowerCase)) ? new fn_Qe(value[1] * 255 / 100, value[2] * 255 / 100, value[3] * 255 / 100, 1) : (value = regExp10.exec(lowerCase)) ? fn_To2(value[1], value[2], value[3], value[4]) : (value = regExp11.exec(lowerCase)) ? fn_To2(value[1] * 255 / 100, value[2] * 255 / 100, value[3] * 255 / 100, value[4]) : (value = regExp12.exec(lowerCase)) ? fn_Ca2(value[1], value[2] / 100, value[3] / 100, 1) : (value = regExp13.exec(lowerCase)) ? fn_Ca2(value[1], value[2] / 100, value[3] / 100, value[4]) : const_wa.hasOwnProperty(lowerCase) ? fn_xa(const_wa[lowerCase]) : lowerCase === "transparent" ? new fn_Qe(NaN, NaN, NaN, 0) : null;
}

function fn_xa(arg) {
  return new fn_Qe(arg >> 16 & 255, arg >> 8 & 255, arg & 255, 1);
}

function fn_To2(arg, arg2, arg3, arg4) {
  return arg4 <= 0 && (arg = arg2 = arg3 = NaN), new fn_Qe(arg, arg2, arg3, arg4);
}

function fn_h1(arg) {
  return arg instanceof fn_mo || (arg = fn_io2(arg)), arg ? (arg = arg.rgb(), new fn_Qe(arg.r, arg.g, arg.b, arg.opacity)) : new fn_Qe();
}

function fn__r(arg, arg2, arg3, arg4) {
  return arguments.length === 1 ? fn_h1(arg) : new fn_Qe(arg, arg2, arg3, arg4 ?? 1);
}

function fn_Qe(arg, arg2, arg3, arg4) {
  this.r = +arg, this.g = +arg2, this.b = +arg3, this.opacity = +arg4;
}

fn_Kr(fn_Qe, fn__r, fn_Mu2(fn_mo, {
  brighter(arg) {
    return arg = arg == null ? const_ai : Math.pow(const_ai, arg), new fn_Qe(this.r * arg, this.g * arg, this.b * arg, this.opacity);
  },
  darker(arg) {
    return arg = arg == null ? const_no : Math.pow(const_no, arg), new fn_Qe(this.r * arg, this.g * arg, this.b * arg, this.opacity);
  },
  rgb() {
    return this;
  },
  clamp() {
    return new fn_Qe(fn_on(this.r), fn_on(this.g), fn_on(this.b), fn_li2(this.opacity));
  },
  displayable() {
    return -.5 <= this.r && this.r < 255.5 && -.5 <= this.g && this.g < 255.5 && -.5 <= this.b && this.b < 255.5 && 0 <= this.opacity && this.opacity <= 1;
  },
  hex: formatHex4,
  formatHex: formatHex4,
  formatHex8: formatHex84,
  formatRgb: formatRgb4,
  toString: formatRgb4
}));

function formatHex4() {
  return `#${fn_Qt(this.r)}${fn_Qt(this.g)}${fn_Qt(this.b)}`;
}

function formatHex84() {
  return `#${fn_Qt(this.r)}${fn_Qt(this.g)}${fn_Qt(this.b)}${fn_Qt((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
}

function formatRgb4() {
  const value = fn_li2(this.opacity);
  return `${value === 1 ? "rgb(" : "rgba("}${fn_on(this.r)}, ${fn_on(this.g)}, ${fn_on(this.b)}${value === 1 ? ")" : `, ${value})`}`;
}

function fn_li2(arg) {
  return isNaN(arg) ? 1 : Math.max(0, Math.min(1, arg));
}

function fn_on(arg) {
  return Math.max(0, Math.min(255, Math.round(arg) || 0));
}

function fn_Qt(arg) {
  return arg = fn_on(arg), (arg < 16 ? "0" : "") + arg.toString(16);
}

function fn_Ca2(arg, arg2, arg3, arg4) {
  return arg4 <= 0 ? arg = arg2 = arg3 = NaN : arg3 <= 0 || arg3 >= 1 ? arg = arg2 = NaN : arg2 <= 0 && (arg = NaN), new fn_ut2(arg, arg2, arg3, arg4);
}

function fn_Tu2(arg) {
  if (arg instanceof fn_ut2) return new fn_ut2(arg.h, arg.s, arg.l, arg.opacity);
  if (arg instanceof fn_mo || (arg = fn_io2(arg)), !arg) return new fn_ut2();
  if (arg instanceof fn_ut2) return arg;
  arg = arg.rgb();
  var value = arg.r / 255,
    value2 = arg.g / 255,
    value3 = arg.b / 255,
    value4 = Math.min(value, value2, value3),
    value5 = Math.max(value, value2, value3),
    value6 = NaN,
    value7 = value5 - value4,
    value8 = (value5 + value4) / 2;
  return value7 ? (value === value5 ? value6 = (value2 - value3) / value7 + (value2 < value3) * 6 : value2 === value5 ? value6 = (value3 - value) / value7 + 2 : value6 = (value - value2) / value7 + 4, value7 /= value8 < .5 ? value5 + value4 : 2 - value5 - value4, value6 *= 60) : value7 = value8 > 0 && value8 < 1 ? 0 : value6, new fn_ut2(value6, value7, value8, arg.opacity);
}

function fn_v1(arg, arg2, arg3, arg4) {
  return arguments.length === 1 ? fn_Tu2(arg) : new fn_ut2(arg, arg2, arg3, arg4 ?? 1);
}

function fn_ut2(arg, arg2, arg3, arg4) {
  this.h = +arg, this.s = +arg2, this.l = +arg3, this.opacity = +arg4;
}

fn_Kr(fn_ut2, fn_v1, fn_Mu2(fn_mo, {
  brighter(arg) {
    return arg = arg == null ? const_ai : Math.pow(const_ai, arg), new fn_ut2(this.h, this.s, this.l * arg, this.opacity);
  },
  darker(arg) {
    return arg = arg == null ? const_no : Math.pow(const_no, arg), new fn_ut2(this.h, this.s, this.l * arg, this.opacity);
  },
  rgb() {
    var value = this.h % 360 + (this.h < 0) * 360,
      value2 = isNaN(value) || isNaN(this.s) ? 0 : this.s,
      value3 = this.l,
      value4 = value3 + (value3 < .5 ? value3 : 1 - value3) * value2,
      value5 = 2 * value3 - value4;
    return new fn_Qe(fn_Xi(value >= 240 ? value - 240 : value + 120, value5, value4), fn_Xi(value, value5, value4), fn_Xi(value < 120 ? value + 240 : value - 120, value5, value4), this.opacity);
  },
  clamp() {
    return new fn_ut2(fn_Ea2(this.h), fn_Po(this.s), fn_Po(this.l), fn_li2(this.opacity));
  },
  displayable() {
    return (0 <= this.s && this.s <= 1 || isNaN(this.s)) && 0 <= this.l && this.l <= 1 && 0 <= this.opacity && this.opacity <= 1;
  },
  formatHsl() {
    const value = fn_li2(this.opacity);
    return `${value === 1 ? "hsl(" : "hsla("}${fn_Ea2(this.h)}, ${fn_Po(this.s) * 100}%, ${fn_Po(this.l) * 100}%${value === 1 ? ")" : `, ${value})`}`;
  }
}));

function fn_Ea2(arg) {
  return arg = (arg || 0) % 360, arg < 0 ? arg + 360 : arg;
}

function fn_Po(arg) {
  return Math.max(0, Math.min(1, arg || 0));
}

function fn_Xi(arg, arg2, arg3) {
  return (arg < 60 ? arg2 + (arg3 - arg2) * arg / 60 : arg < 180 ? arg3 : arg < 240 ? arg2 + (arg3 - arg2) * (240 - arg) / 60 : arg2) * 255;
}

const fn_Pu = arg => () => arg;

function fn_m1(arg, arg2) {
  return function (arg3) {
    return arg + arg3 * arg2;
  };
}

function fn_g1(arg, arg2, arg3) {
  return arg = Math.pow(arg, arg3), arg2 = Math.pow(arg2, arg3) - arg, arg3 = 1 / arg3, function (arg4) {
    return Math.pow(arg + arg4 * arg2, arg3);
  };
}

function fn_y1(arg) {
  return (arg = +arg) == 1 ? fn_Du2 : function (arg2, arg3) {
    return arg3 - arg2 ? fn_g1(arg2, arg3, arg) : fn_Pu(isNaN(arg2) ? arg3 : arg2);
  };
}

function fn_Du2(arg, arg2) {
  var value = arg2 - arg;
  return value ? fn_m1(arg, value) : fn_Pu(isNaN(arg) ? arg2 : arg);
}

const const_Na = function gamma(arg) {
  var value = fn_y1(arg);
  function fn(arg2, arg3) {
    var value2 = value((arg2 = fn__r(arg2)).r, (arg3 = fn__r(arg3)).r),
      value3 = value(arg2.g, arg3.g),
      value4 = value(arg2.b, arg3.b),
      value5 = fn_Du2(arg2.opacity, arg3.opacity);
    return function (arg4) {
      return arg2.r = value2(arg4), arg2.g = value3(arg4), arg2.b = value4(arg4), arg2.opacity = value5(arg4), arg2 + "";
    };
  }
  return fn.gamma = gamma, fn;
}(1);

function fn_Lt2(arg, arg2) {
  return arg = +arg, arg2 = +arg2, function (arg3) {
    return arg * (1 - arg3) + arg2 * arg3;
  };
}

var const_wr = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g;

var regExp14 = new RegExp(const_wr.source, "g");

function fn__1(arg) {
  return function () {
    return arg;
  };
}

function fn_w1(arg) {
  return function (arg2) {
    return arg(arg2) + "";
  };
}

function fn_b1(arg, length) {
  var lastIndex = const_wr.lastIndex = regExp14.lastIndex = 0,
    value,
    value2,
    index,
    value3 = -1,
    list = [],
    list2 = [];
  for (arg = arg + "", length = length + ""; (value = const_wr.exec(arg)) && (value2 = regExp14.exec(length));) (index = value2.index) > lastIndex && (index = length.slice(lastIndex, index), list[value3] ? list[value3] += index : list[++value3] = index), (value = value[0]) === (value2 = value2[0]) ? list[value3] ? list[value3] += value2 : list[++value3] = value2 : (list[++value3] = null, list2.push({
    i: value3,
    x: fn_Lt2(value, value2)
  })), lastIndex = regExp14.lastIndex;
  return lastIndex < length.length && (index = length.slice(lastIndex), list[value3] ? list[value3] += index : list[++value3] = index), list.length < 2 ? list2[0] ? fn_w1(list2[0].x) : fn__1(length) : (length = list2.length, function (arg2) {
    for (var count = 0, value4; count < length; ++count) list[(value4 = list2[count]).i] = value4.x(arg2);
    return list.join("");
  });
}

var const_Ia = 180 / Math.PI;

var const_br = {
  translateX: 0,
  translateY: 0,
  rotate: 0,
  skewX: 0,
  scaleX: 1,
  scaleY: 1
};

function fn_Au2(arg, arg2, arg3, arg4, translateX, translateY) {
  var scaleX, scaleY, value;
  return (scaleX = Math.sqrt(arg * arg + arg2 * arg2)) && (arg /= scaleX, arg2 /= scaleX), (value = arg * arg3 + arg2 * arg4) && (arg3 -= arg * value, arg4 -= arg2 * value), (scaleY = Math.sqrt(arg3 * arg3 + arg4 * arg4)) && (arg3 /= scaleY, arg4 /= scaleY, value /= scaleY), arg * arg4 < arg2 * arg3 && (arg = -arg, arg2 = -arg2, value = -value, scaleX = -scaleX), {
    translateX,
    translateY,
    rotate: Math.atan2(arg2, arg) * const_Ia,
    skewX: Math.atan(value) * const_Ia,
    scaleX,
    scaleY
  };
}

var const_Do;

function fn_S1(arg) {
  const value = new (typeof DOMMatrix == "function" ? DOMMatrix : WebKitCSSMatrix)(arg + "");
  return value.isIdentity ? const_br : fn_Au2(value.a, value.b, value.c, value.d, value.e, value.f);
}

function fn_x1(matrix) {
  return matrix == null || (const_Do || (const_Do = document.createElementNS("http://www.w3.org/2000/svg", "g")), const_Do.setAttribute("transform", matrix), !(matrix = const_Do.transform.baseVal.consolidate())) ? const_br : (matrix = matrix.matrix, fn_Au2(matrix.a, matrix.b, matrix.c, matrix.d, matrix.e, matrix.f));
}

function fn_zu(arg, arg2, arg3, arg4) {
  function fn(arg5) {
    return arg5.length ? arg5.pop() + " " : "";
  }
  function fn2(arg5, arg6, arg7, arg8, arg9, arg10) {
    if (arg5 !== arg7 || arg6 !== arg8) {
      var value = arg9.push("translate(", null, arg2, null, arg3);
      arg10.push({
        i: value - 4,
        x: fn_Lt2(arg5, arg7)
      }, {
        i: value - 2,
        x: fn_Lt2(arg6, arg8)
      });
    } else (arg7 || arg8) && arg9.push("translate(" + arg7 + arg2 + arg8 + arg3);
  }
  function fn3(arg5, arg6, arg7, arg8) {
    arg5 !== arg6 ? (arg5 - arg6 > 180 ? arg6 += 360 : arg6 - arg5 > 180 && (arg5 += 360), arg8.push({
      i: arg7.push(fn(arg7) + "rotate(", null, arg4) - 2,
      x: fn_Lt2(arg5, arg6)
    })) : arg6 && arg7.push(fn(arg7) + "rotate(" + arg6 + arg4);
  }
  function fn4(arg5, arg6, arg7, arg8) {
    arg5 !== arg6 ? arg8.push({
      i: arg7.push(fn(arg7) + "skewX(", null, arg4) - 2,
      x: fn_Lt2(arg5, arg6)
    }) : arg6 && arg7.push(fn(arg7) + "skewX(" + arg6 + arg4);
  }
  function fn5(arg5, arg6, arg7, arg8, arg9, arg10) {
    if (arg5 !== arg7 || arg6 !== arg8) {
      var value = arg9.push(fn(arg9) + "scale(", null, ",", null, ")");
      arg10.push({
        i: value - 4,
        x: fn_Lt2(arg5, arg7)
      }, {
        i: value - 2,
        x: fn_Lt2(arg6, arg8)
      });
    } else (arg7 !== 1 || arg8 !== 1) && arg9.push(fn(arg9) + "scale(" + arg7 + "," + arg8 + ")");
  }
  return function (arg5, arg6) {
    var list = [],
      list2 = [];
    return arg5 = arg(arg5), arg6 = arg(arg6), fn2(arg5.translateX, arg5.translateY, arg6.translateX, arg6.translateY, list, list2), fn3(arg5.rotate, arg6.rotate, list, list2), fn4(arg5.skewX, arg6.skewX, list, list2), fn5(arg5.scaleX, arg5.scaleY, arg6.scaleX, arg6.scaleY, list, list2), arg5 = arg6 = null, function (arg7) {
      for (var value = -1, length = list2.length, value2; ++value < length;) list[(value2 = list2[value]).i] = value2.x(arg7);
      return list.join("");
    };
  };
}

var const_S1 = fn_zu(fn_S1, "px, ", "px)", "deg)");

var const_k1 = fn_zu(fn_x1, ", ", ")", ")");

var const_C1 = 1e-12;

function fn_Ma2(arg) {
  return ((arg = Math.exp(arg)) + 1 / arg) / 2;
}

function fn_E1(arg) {
  return ((arg = Math.exp(arg)) - 1 / arg) / 2;
}

function fn_N1(arg) {
  return ((arg = Math.exp(2 * arg)) - 1) / (arg + 1);
}

const const_I12 = function value(arg, arg2, arg3) {
  function fn(arg4, arg5) {
    var value2 = arg4[0],
      value3 = arg4[1],
      value4 = arg4[2],
      value5 = arg5[0],
      value6 = arg5[1],
      value7 = arg5[2],
      value8 = value5 - value2,
      value9 = value6 - value3,
      value10 = value8 * value8 + value9 * value9,
      value11,
      value12;
    if (value10 < const_C1) value12 = Math.log(value7 / value4) / arg, value11 = function (arg6) {
      return [value2 + arg6 * value8, value3 + arg6 * value9, value4 * Math.exp(arg * arg6 * value12)];
    };else {
      var value13 = Math.sqrt(value10),
        value14 = (value7 * value7 - value4 * value4 + arg3 * value10) / (2 * value4 * arg2 * value13),
        value15 = (value7 * value7 - value4 * value4 - arg3 * value10) / (2 * value7 * arg2 * value13),
        value16 = Math.log(Math.sqrt(value14 * value14 + 1) - value14),
        value17 = Math.log(Math.sqrt(value15 * value15 + 1) - value15);
      value12 = (value17 - value16) / arg, value11 = function (arg6) {
        var value18 = arg6 * value12,
          value19 = fn_Ma2(value16),
          value20 = value4 / (arg2 * value13) * (value19 * fn_N1(arg * value18 + value16) - fn_E1(value16));
        return [value2 + value20 * value8, value3 + value20 * value9, value4 * value19 / fn_Ma2(arg * value18 + value16)];
      };
    }
    return value11.duration = value12 * 1e3 * arg / Math.SQRT2, value11;
  }
  return fn.rho = function (arg4) {
    var value2 = Math.max(.001, +arg4),
      value3 = value2 * value2,
      value4 = value3 * value3;
    return value(value2, value3, value4);
  }, fn;
}(Math.SQRT2, 2, 4);

var const_Cn = 0;

var const_Bn = 0;

var const_Pn = 0;

var const_Ou = 1e3;

var const_ui;

var const_Fn;

var const_ci = 0;

var const_ln = 0;

var const_Ci2 = 0;

var const_ro = typeof performance == "object" && performance.now ? performance : Date;

var const_Ru2 = typeof window == "object" && window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : function (arg) {
  setTimeout(arg, 17);
};

function fn_Zr2() {
  return const_ln || (const_Ru2(fn_M12), const_ln = const_ro.now() + const_Ci2);
}

function fn_M12() {
  const_ln = 0;
}

function constructor11() {
  this._call = this._time = this._next = null;
}

constructor11.prototype = fn_Bu2.prototype = {
  constructor: constructor11,
  restart: function (_call, arg, _time) {
    if (typeof _call != "function") throw new TypeError("callback is not a function");
    _time = (_time == null ? fn_Zr2() : +_time) + (arg == null ? 0 : +arg), !this._next && const_Fn !== this && (const_Fn ? const_Fn._next = this : const_ui = this, const_Fn = this), this._call = _call, this._time = _time, fn_Sr();
  },
  stop: function () {
    this._call && (this._call = null, this._time = 1 / 0, fn_Sr());
  }
};

function fn_Bu2(arg, arg2, arg3) {
  var value = new constructor11();
  return value.restart(arg, arg2, arg3), value;
}

function fn_T12() {
  fn_Zr2(), ++const_Cn;
  for (var _next = const_ui, value; _next;) (value = const_ln - _next._time) >= 0 && _next._call.call(void 0, value), _next = _next._next;
  --const_Cn;
}

function fn_Ta2() {
  const_ln = (const_ci = const_ro.now()) + const_Ci2, const_Cn = const_Bn = 0;
  try {
    fn_T12();
  } finally {
    const_Cn = 0, fn_D1(), const_ln = 0;
  }
}

function fn_P1() {
  var value = const_ro.now(),
    value2 = value - const_ci;
  value2 > const_Ou && (const_Ci2 -= value2, const_ci = value);
}

function fn_D1() {
  for (var value, _next = const_ui, _next2, _time = 1 / 0; _next;) _next._call ? (_time > _next._time && (_time = _next._time), value = _next, _next = _next._next) : (_next2 = _next._next, _next._next = null, _next = value ? value._next = _next2 : const_ui = _next2);
  const_Fn = value, fn_Sr(_time);
}

function fn_Sr(arg) {
  if (!const_Cn) {
    const_Bn && (const_Bn = clearTimeout(const_Bn));
    var value = arg - const_ln;
    value > 24 ? (arg < 1 / 0 && (const_Bn = setTimeout(fn_Ta2, arg - const_ro.now() - const_Ci2)), const_Pn && (const_Pn = clearInterval(const_Pn))) : (const_Pn || (const_ci = const_ro.now(), const_Pn = setInterval(fn_P1, const_Ou)), const_Cn = 1, const_Ru2(fn_Ta2));
  }
}

function fn_Pa2(arg, arg2, arg3) {
  var value = new constructor11();
  return arg2 = arg2 == null ? 0 : +arg2, value.restart(arg4 => {
    value.stop(), arg(arg4 + arg2);
  }, arg2, arg3), value;
}

var on5 = fn_Xr("start", "end", "cancel", "interrupt");

var tween3 = [];

var state3 = 0;

var const_Da = 1;

var const_xr = 2;

var const_Go = 3;

var const_Aa = 4;

var const_Sr2 = 5;

var state4 = 6;

function fn_Ei(arg, name, arg2, index, group, arg3) {
  var __transition = arg.__transition;
  if (!__transition) arg.__transition = {};else if (arg2 in __transition) return;
  fn_O1(arg, arg2, {
    name,
    index,
    group,
    on: on5,
    tween: tween3,
    time: arg3.time,
    delay: arg3.delay,
    duration: arg3.duration,
    ease: arg3.ease,
    timer: null,
    state: state3
  });
}

function fn_jr(arg, arg2) {
  var value = fn_ft2(arg, arg2);
  if (value.state > state3) throw new Error("too late; already scheduled");
  return value;
}

function fn_bt2(arg, arg2) {
  var value = fn_ft2(arg, arg2);
  if (value.state > const_Go) throw new Error("too late; already running");
  return value;
}

function fn_ft2(arg, arg2) {
  var __transition = arg.__transition;
  if (!__transition || !(__transition = __transition[arg2])) throw new Error("transition not found");
  return __transition;
}

function fn_O1(arg, arg2, arg3) {
  var __transition = arg.__transition,
    array;
  __transition[arg2] = arg3, arg3.timer = fn_Bu2(fn, 0, arg3.time);
  function fn(arg4) {
    arg3.state = const_Da, arg3.timer.restart(fn2, arg3.delay, arg3.time), arg3.delay <= arg4 && fn2(arg4 - arg3.delay);
  }
  function fn2(arg4) {
    var value, value2, length, value3;
    if (arg3.state !== const_Da) return fn4();
    for (value in __transition) if (value3 = __transition[value], value3.name === arg3.name) {
      if (value3.state === const_Go) return fn_Pa2(fn2);
      value3.state === const_Aa ? (value3.state = state4, value3.timer.stop(), value3.on.call("interrupt", arg, arg.__data__, value3.index, value3.group), delete __transition[value]) : +value < arg2 && (value3.state = state4, value3.timer.stop(), value3.on.call("cancel", arg, arg.__data__, value3.index, value3.group), delete __transition[value]);
    }
    if (fn_Pa2(function () {
      arg3.state === const_Go && (arg3.state = const_Aa, arg3.timer.restart(fn3, arg3.delay, arg3.time), fn3(arg4));
    }), arg3.state = const_xr, arg3.on.call("start", arg, arg.__data__, arg3.index, arg3.group), arg3.state === const_xr) {
      for (arg3.state = const_Go, array = new Array(length = arg3.tween.length), value = 0, value2 = -1; value < length; ++value) (value3 = arg3.tween[value].value.call(arg, arg.__data__, arg3.index, arg3.group)) && (array[++value2] = value3);
      array.length = value2 + 1;
    }
  }
  function fn3(arg4) {
    for (var value = arg4 < arg3.duration ? arg3.ease.call(null, arg4 / arg3.duration) : (arg3.timer.restart(fn4), arg3.state = const_Sr2, 1), value2 = -1, length = array.length; ++value2 < length;) array[value2].call(arg, value);
    arg3.state === const_Sr2 && (arg3.on.call("end", arg, arg.__data__, arg3.index, arg3.group), fn4());
  }
  function fn4() {
    arg3.state = state4, arg3.timer.stop(), delete __transition[arg2];
    for (var value in __transition) return;
    delete arg.__transition;
  }
}

function fn_Uo(arg, arg2) {
  var __transition = arg.__transition,
    value,
    value2,
    value3 = !0,
    value4;
  if (__transition) {
    arg2 = arg2 == null ? null : arg2 + "";
    for (value4 in __transition) {
      if ((value = __transition[value4]).name !== arg2) {
        value3 = !1;
        continue;
      }
      value2 = value.state > const_xr && value.state < const_Sr2, value.state = state4, value.timer.stop(), value.on.call(value2 ? "interrupt" : "cancel", arg, arg.__data__, value.index, value.group), delete __transition[value4];
    }
    value3 && delete arg.__transition;
  }
}

function fn_R1(arg) {
  return this.each(function () {
    fn_Uo(this, arg);
  });
}

function fn_B12(arg, arg2) {
  var value, tween5;
  return function () {
    var value2 = fn_bt2(this, arg),
      tween6 = value2.tween;
    if (tween6 !== value) {
      tween5 = value = tween6;
      for (var count = 0, length = tween5.length; count < length; ++count) if (tween5[count].name === arg2) {
        tween5 = tween5.slice(), tween5.splice(count, 1);
        break;
      }
    }
    value2.tween = tween5;
  };
}

function fn_F1(arg, name, value) {
  var value2, tween5;
  if (typeof value != "function") throw new Error();
  return function () {
    var value3 = fn_bt2(this, arg),
      tween6 = value3.tween;
    if (tween6 !== value2) {
      tween5 = (value2 = tween6).slice();
      for (var value4 = {
          name,
          value
        }, count = 0, length = tween5.length; count < length; ++count) if (tween5[count].name === name) {
        tween5[count] = value4;
        break;
      }
      count === length && tween5.push(value4);
    }
    value3.tween = tween5;
  };
}

function tween4(arg, arg2) {
  var _id = this._id;
  if (arg += "", arguments.length < 2) {
    for (var tween5 = fn_ft2(this.node(), _id).tween, count = 0, length = tween5.length, value; count < length; ++count) if ((value = tween5[count]).name === arg) return value.value;
    return null;
  }
  return this.each((arg2 == null ? fn_B12 : fn_F1)(_id, arg, arg2));
}

function fn_Jr2(arg, arg2, arg3) {
  var _id = arg._id;
  return arg.each(function () {
    var value = fn_bt2(this, _id);
    (value.value || (value.value = {}))[arg2] = arg3.apply(this, arguments);
  }), function (arg4) {
    return fn_ft2(arg4, _id).value[arg2];
  };
}

function fn_Vu(arg, arg2) {
  var value;
  return (typeof arg2 == "number" ? fn_Lt2 : arg2 instanceof fn_io2 ? const_Na : (value = fn_io2(arg2)) ? (arg2 = value, const_Na) : fn_b1)(arg, arg2);
}

function fn_L1(arg) {
  return function () {
    this.removeAttribute(arg);
  };
}

function fn_H12(arg) {
  return function () {
    this.removeAttributeNS(arg.space, arg.local);
  };
}

function fn_G12(arg, arg2, arg3) {
  var value,
    value2 = arg3 + "",
    value3;
  return function () {
    var attribute = this.getAttribute(arg);
    return attribute === value2 ? null : attribute === value ? value3 : value3 = arg2(value = attribute, arg3);
  };
}

function fn_Y12(arg, arg2, arg3) {
  var value,
    value2 = arg3 + "",
    value3;
  return function () {
    var attributeNS = this.getAttributeNS(arg.space, arg.local);
    return attributeNS === value2 ? null : attributeNS === value ? value3 : value3 = arg2(value = attributeNS, arg3);
  };
}

function fn_U1(arg, arg2, arg3) {
  var value, value2, value3;
  return function () {
    var attribute,
      value4 = arg3(this),
      value5;
    return value4 == null ? void this.removeAttribute(arg) : (attribute = this.getAttribute(arg), value5 = value4 + "", attribute === value5 ? null : attribute === value && value5 === value2 ? value3 : (value2 = value5, value3 = arg2(value = attribute, value4)));
  };
}

function fn_X12(arg, arg2, arg3) {
  var value, value2, value3;
  return function () {
    var attributeNS,
      value4 = arg3(this),
      value5;
    return value4 == null ? void this.removeAttributeNS(arg.space, arg.local) : (attributeNS = this.getAttributeNS(arg.space, arg.local), value5 = value4 + "", attributeNS === value5 ? null : attributeNS === value && value5 === value2 ? value3 : (value2 = value5, value3 = arg2(value = attributeNS, value4)));
  };
}

function attr4(arg, arg2) {
  var value = fn_ki(arg),
    value2 = value === "transform" ? const_k1 : fn_Vu;
  return this.attrTween(arg, typeof arg2 == "function" ? (value.local ? fn_X12 : fn_U1)(value, value2, fn_Jr2(this, "attr." + arg, arg2)) : arg2 == null ? (value.local ? fn_H12 : fn_L1)(value) : (value.local ? fn_Y12 : fn_G12)(value, value2, arg2));
}

function fn_q1(arg, arg2) {
  return function (arg3) {
    this.setAttribute(arg, arg2.call(this, arg3));
  };
}

function fn_K1(arg, arg2) {
  return function (arg3) {
    this.setAttributeNS(arg.space, arg.local, arg2.call(this, arg3));
  };
}

function fn_Z1(arg, _value) {
  var value, value2;
  function fn() {
    var value3 = _value.apply(this, arguments);
    return value3 !== value2 && (value = (value2 = value3) && fn_K1(arg, value3)), value;
  }
  return fn._value = _value, fn;
}

function fn_j1(arg, _value) {
  var value, value2;
  function fn() {
    var value3 = _value.apply(this, arguments);
    return value3 !== value2 && (value = (value2 = value3) && fn_q1(arg, value3)), value;
  }
  return fn._value = _value, fn;
}

function attrTween2(arg, arg2) {
  var value = "attr." + arg;
  if (arguments.length < 2) return (value = this.tween(value)) && value._value;
  if (arg2 == null) return this.tween(value, null);
  if (typeof arg2 != "function") throw new Error();
  var value2 = fn_ki(arg);
  return this.tween(value, (value2.local ? fn_Z1 : fn_j1)(value2, arg2));
}

function fn_Q12(arg, arg2) {
  return function () {
    fn_jr(this, arg).delay = +arg2.apply(this, arguments);
  };
}

function fn_ew(arg, delay3) {
  return delay3 = +delay3, function () {
    fn_jr(this, arg).delay = delay3;
  };
}

function delay2(arg) {
  var _id = this._id;
  return arguments.length ? this.each((typeof arg == "function" ? fn_Q12 : fn_ew)(_id, arg)) : fn_ft2(this.node(), _id).delay;
}

function fn_nw(arg, arg2) {
  return function () {
    fn_bt2(this, arg).duration = +arg2.apply(this, arguments);
  };
}

function fn_ow(arg, duration3) {
  return duration3 = +duration3, function () {
    fn_bt2(this, arg).duration = duration3;
  };
}

function duration2(arg) {
  var _id = this._id;
  return arguments.length ? this.each((typeof arg == "function" ? fn_nw : fn_ow)(_id, arg)) : fn_ft2(this.node(), _id).duration;
}

function fn_rw(arg, ease5) {
  if (typeof ease5 != "function") throw new Error();
  return function () {
    fn_bt2(this, arg).ease = ease5;
  };
}

function ease3(arg) {
  var _id = this._id;
  return arguments.length ? this.each(fn_rw(_id, arg)) : fn_ft2(this.node(), _id).ease;
}

function fn_aw(arg, arg2) {
  return function () {
    var ease5 = arg2.apply(this, arguments);
    if (typeof ease5 != "function") throw new Error();
    fn_bt2(this, arg).ease = ease5;
  };
}

function easeVarying2(arg) {
  if (typeof arg != "function") throw new Error();
  return this.each(fn_aw(this._id, arg));
}

function filter6(arg) {
  typeof arg != "function" && (arg = fn_wu(arg));
  for (var _groups = this._groups, length = _groups.length, array = new Array(length), count = 0; count < length; ++count) for (var value = _groups[count], length2 = value.length, value2 = array[count] = [], value3, count2 = 0; count2 < length2; ++count2) (value3 = value[count2]) && arg.call(value3, value3.__data__, count2, value) && value2.push(value3);
  return new constructor13(array, this._parents, this._name, this._id);
}

function merge4(arg) {
  if (arg._id !== this._id) throw new Error();
  for (var _groups = this._groups, _groups2 = arg._groups, length = _groups.length, length2 = _groups2.length, value = Math.min(length, length2), array = new Array(length), count = 0; count < value; ++count) for (var value2 = _groups[count], value3 = _groups2[count], length3 = value2.length, value4 = array[count] = new Array(length3), value5, count2 = 0; count2 < length3; ++count2) (value5 = value2[count2] || value3[count2]) && (value4[count2] = value5);
  for (; count < length; ++count) array[count] = _groups[count];
  return new constructor13(array, this._parents, this._name, this._id);
}

function fn_dw(arg) {
  return (arg + "").trim().split(/^|\s+/).every(function (item) {
    var value = item.indexOf(".");
    return value >= 0 && (item = item.slice(0, value)), !item || item === "start";
  });
}

function fn_fw(arg, arg2, arg3) {
  var value,
    on7,
    value2 = fn_dw(arg2) ? fn_jr : fn_bt2;
  return function () {
    var value3 = value2(this, arg),
      on8 = value3.on;
    on8 !== value && (on7 = (value = on8).copy()).on(arg2, arg3), value3.on = on7;
  };
}

function on6(arg, arg2) {
  var _id = this._id;
  return arguments.length < 2 ? fn_ft2(this.node(), _id).on.on(arg) : this.each(fn_fw(_id, arg, arg2));
}

function fn_pw(arg) {
  return function () {
    var parentNode = this.parentNode;
    for (var value in this.__transition) if (+value !== arg) return;
    parentNode && parentNode.removeChild(this);
  };
}

function remove4() {
  return this.on("end.remove", fn_pw(this._id));
}

function select4(arg) {
  var _name = this._name,
    _id = this._id;
  typeof arg != "function" && (arg = fn_Wr(arg));
  for (var _groups = this._groups, length = _groups.length, array = new Array(length), count = 0; count < length; ++count) for (var value = _groups[count], length2 = value.length, value2 = array[count] = new Array(length2), value3, value4, count2 = 0; count2 < length2; ++count2) (value3 = value[count2]) && (value4 = arg.call(value3, value3.__data__, count2, value)) && ("__data__" in value3 && (value4.__data__ = value3.__data__), value2[count2] = value4, fn_Ei(value2[count2], _name, _id, count2, value2, fn_ft2(value3, _id)));
  return new constructor13(array, this._parents, _name, _id);
}

function selectAll4(arg) {
  var _name = this._name,
    _id = this._id;
  typeof arg != "function" && (arg = fn__u(arg));
  for (var _groups = this._groups, length = _groups.length, list = [], list2 = [], count = 0; count < length; ++count) for (var value = _groups[count], length2 = value.length, value2, count2 = 0; count2 < length2; ++count2) if (value2 = value[count2]) {
    for (var value3 = arg.call(value2, value2.__data__, count2, value), value4, value5 = fn_ft2(value2, _id), count3 = 0, length3 = value3.length; count3 < length3; ++count3) (value4 = value3[count3]) && fn_Ei(value4, _name, _id, count3, value3, value5);
    list.push(value3), list2.push(value2);
  }
  return new constructor13(list, list2, _name, _id);
}

var constructor12 = fn_vo.prototype.constructor;

function selection4() {
  return new constructor12(this._groups, this._parents);
}

function fn_ww(arg, arg2) {
  var value, value2, value3;
  return function () {
    var value4 = fn_kn(this, arg),
      value5 = (this.style.removeProperty(arg), fn_kn(this, arg));
    return value4 === value5 ? null : value4 === value && value5 === value2 ? value3 : value3 = arg2(value = value4, value2 = value5);
  };
}

function fn_Lu2(arg) {
  return function () {
    this.style.removeProperty(arg);
  };
}

function fn_bw(arg, arg2, arg3) {
  var value,
    value2 = arg3 + "",
    value3;
  return function () {
    var value4 = fn_kn(this, arg);
    return value4 === value2 ? null : value4 === value ? value3 : value3 = arg2(value = value4, arg3);
  };
}

function fn_Sw(arg, arg2, arg3) {
  var value, value2, value3;
  return function () {
    var value4 = fn_kn(this, arg),
      value5 = arg3(this),
      value6 = value5 + "";
    return value5 == null && (value6 = value5 = (this.style.removeProperty(arg), fn_kn(this, arg))), value4 === value6 ? null : value4 === value && value6 === value2 ? value3 : (value2 = value6, value3 = arg2(value = value4, value5));
  };
}

function fn_xw(arg, arg2) {
  var value,
    on7,
    value2,
    value3 = "style." + arg2,
    value4 = "end." + value3,
    value5;
  return function () {
    var value6 = fn_bt2(this, arg),
      on8 = value6.on,
      value7 = value6.value[value3] == null ? value5 || (value5 = fn_Lu2(arg2)) : void 0;
    (on8 !== value || value2 !== value7) && (on7 = (value = on8).copy()).on(value4, value2 = value7), value6.on = on7;
  };
}

function fn_Sw2(arg, arg2, arg3) {
  var value = (arg += "") == "transform" ? const_S1 : fn_Vu;
  return arg2 == null ? this.styleTween(arg, fn_ww(arg, value)).on("end.style." + arg, fn_Lu2(arg)) : typeof arg2 == "function" ? this.styleTween(arg, fn_Sw(arg, value, fn_Jr2(this, "style." + arg, arg2))).each(fn_xw(this._id, arg)) : this.styleTween(arg, fn_bw(arg, value, arg2), arg3).on("end.style." + arg, null);
}

function fn_kw(arg, arg2, arg3) {
  return function (arg4) {
    this.style.setProperty(arg, arg2.call(this, arg4), arg3);
  };
}

function fn_Cw(arg, _value, arg2) {
  var value, value2;
  function fn() {
    var value3 = _value.apply(this, arguments);
    return value3 !== value2 && (value = (value2 = value3) && fn_kw(arg, value3, arg2)), value;
  }
  return fn._value = _value, fn;
}

function styleTween2(arg, arg2, arg3) {
  var value = "style." + (arg += "");
  if (arguments.length < 2) return (value = this.tween(value)) && value._value;
  if (arg2 == null) return this.tween(value, null);
  if (typeof arg2 != "function") throw new Error();
  return this.tween(value, fn_Cw(arg, arg2, arg3 ?? ""));
}

function fn_Nw2(textContent) {
  return function () {
    this.textContent = textContent;
  };
}

function fn_Iw(arg) {
  return function () {
    var value = arg(this);
    this.textContent = value ?? "";
  };
}

function fn_Mw(arg) {
  return this.tween("text", typeof arg == "function" ? fn_Iw(fn_Jr2(this, "text", arg)) : fn_Nw2(arg == null ? "" : arg + ""));
}

function fn_Tw(arg) {
  return function (arg2) {
    this.textContent = arg.call(this, arg2);
  };
}

function fn_Pw2(_value) {
  var value, value2;
  function fn() {
    var value3 = _value.apply(this, arguments);
    return value3 !== value2 && (value = (value2 = value3) && fn_Tw(value3)), value;
  }
  return fn._value = _value, fn;
}

function textTween2(arg) {
  var value = "text";
  if (arguments.length < 1) return (value = this.tween(value)) && value._value;
  if (arg == null) return this.tween(value, null);
  if (typeof arg != "function") throw new Error();
  return this.tween(value, fn_Pw2(arg));
}

function transition2() {
  for (var _name = this._name, _id = this._id, value = fn_Hu2(), _groups = this._groups, length = _groups.length, count = 0; count < length; ++count) for (var value2 = _groups[count], length2 = value2.length, value3, count2 = 0; count2 < length2; ++count2) if (value3 = value2[count2]) {
    var value4 = fn_ft2(value3, _id);
    fn_Ei(value3, _name, value, count2, value2, {
      time: value4.time + value4.delay + value4.duration,
      delay: 0,
      duration: value4.duration,
      ease: value4.ease
    });
  }
  return new constructor13(_groups, this._parents, _name, value);
}

function end2() {
  var value,
    on7,
    value2 = this,
    _id = value2._id,
    value3 = value2.size();
  return new Promise(function (resolve, value4) {
    var value5 = {
        value: value4
      },
      value6 = {
        value: function () {
          --value3 === 0 && resolve();
        }
      };
    value2.each(function () {
      var value7 = fn_bt2(this, _id),
        on8 = value7.on;
      on8 !== value && (on7 = (value = on8).copy(), on7._.cancel.push(value5), on7._.interrupt.push(value5), on7._.end.push(value6)), value7.on = on7;
    }), value3 === 0 && resolve();
  });
}

var const_Ow = 0;

function constructor13(_groups, _parents, _name, _id) {
  this._groups = _groups, this._parents = _parents, this._name = _name, this._id = _id;
}

function fn_Hu2() {
  return ++const_Ow;
}

var prototype2 = fn_vo.prototype;

constructor13.prototype = {
  constructor: constructor13,
  select: select4,
  selectAll: selectAll4,
  selectChild: prototype2.selectChild,
  selectChildren: prototype2.selectChildren,
  filter: filter6,
  merge: merge4,
  selection: selection4,
  transition: transition2,
  call: prototype2.call,
  nodes: prototype2.nodes,
  node: prototype2.node,
  size: prototype2.size,
  empty: prototype2.empty,
  each: prototype2.each,
  on: on6,
  attr: attr4,
  attrTween: attrTween2,
  style: fn_Sw2,
  styleTween: styleTween2,
  text: fn_Mw,
  textTween: textTween2,
  remove: remove4,
  tween: tween4,
  delay: delay2,
  duration: duration2,
  ease: ease3,
  easeVarying: easeVarying2,
  end: end2,
  [Symbol.iterator]: prototype2[Symbol.iterator]
};

function ease4(arg) {
  return ((arg *= 2) <= 1 ? arg * arg * arg : (arg -= 2) * arg * arg + 2) / 2;
}

var const_Bw = {
  time: null,
  delay: 0,
  duration: 250,
  ease: ease4
};

function fn_Fw2(parentNode, arg) {
  for (var __transition; !(__transition = parentNode.__transition) || !(__transition = __transition[arg]);) if (!(parentNode = parentNode.parentNode)) throw new Error(`transition ${arg} not found`);
  return __transition;
}

function fn_Vw(_name) {
  var _id, value;
  _name instanceof constructor13 ? (_id = _name._id, _name = _name._name) : (_id = fn_Hu2(), (value = const_Bw).time = fn_Zr2(), _name = _name == null ? null : _name + "");
  for (var _groups = this._groups, length = _groups.length, count = 0; count < length; ++count) for (var value2 = _groups[count], length2 = value2.length, value3, count2 = 0; count2 < length2; ++count2) (value3 = value2[count2]) && fn_Ei(value3, _name, _id, count2, value2, value || fn_Fw2(value3, _id));
  return new constructor13(_groups, this._parents, _name, _id);
}

fn_vo.prototype.interrupt = fn_R1, fn_vo.prototype.transition = fn_Vw;

const fn_Ao = arg => () => arg;

function fn_Lw(value, {
  sourceEvent,
  target,
  transform,
  dispatch: dispatch3
}) {
  Object.defineProperties(this, {
    type: {
      value,
      enumerable: !0,
      configurable: !0
    },
    sourceEvent: {
      value: sourceEvent,
      enumerable: !0,
      configurable: !0
    },
    target: {
      value: target,
      enumerable: !0,
      configurable: !0
    },
    transform: {
      value: transform,
      enumerable: !0,
      configurable: !0
    },
    _: {
      value: dispatch3
    }
  });
}

function constructor14(arg, arg2, arg3) {
  this.k = arg, this.x = arg2, this.y = arg3;
}

constructor14.prototype = {
  constructor: constructor14,
  scale: function (arg) {
    return arg === 1 ? this : new constructor14(this.k * arg, this.x, this.y);
  },
  translate: function (arg, arg2) {
    return arg === 0 & arg2 === 0 ? this : new constructor14(this.k, this.x + this.k * arg, this.y + this.k * arg2);
  },
  apply: function (arg) {
    return [arg[0] * this.k + this.x, arg[1] * this.k + this.y];
  },
  applyX: function (arg) {
    return arg * this.k + this.x;
  },
  applyY: function (arg) {
    return arg * this.k + this.y;
  },
  invert: function (arg) {
    return [(arg[0] - this.x) / this.k, (arg[1] - this.y) / this.k];
  },
  invertX: function (arg) {
    return (arg - this.x) / this.k;
  },
  invertY: function (arg) {
    return (arg - this.y) / this.k;
  },
  rescaleX: function (arg) {
    return arg.copy().domain(arg.range().map(this.invertX, this).map(arg.invert, arg));
  },
  rescaleY: function (arg) {
    return arg.copy().domain(arg.range().map(this.invertY, this).map(arg.invert, arg));
  },
  toString: function () {
    return "translate(" + this.x + "," + this.y + ") scale(" + this.k + ")";
  }
};

var const_Qr = new constructor14(1, 0, 0);

constructor14.prototype;

function fn_qi(arg) {
  arg.stopImmediatePropagation();
}

function fn_Dn(arg) {
  arg.preventDefault(), arg.stopImmediatePropagation();
}

function fn_Hw(arg) {
  return (!arg.ctrlKey || arg.type === "wheel") && !arg.button;
}

function fn_Gw() {
  var ownerSVGElement = this;
  return ownerSVGElement instanceof SVGElement ? (ownerSVGElement = ownerSVGElement.ownerSVGElement || ownerSVGElement, ownerSVGElement.hasAttribute("viewBox") ? (ownerSVGElement = ownerSVGElement.viewBox.baseVal, [[ownerSVGElement.x, ownerSVGElement.y], [ownerSVGElement.x + ownerSVGElement.width, ownerSVGElement.y + ownerSVGElement.height]]) : [[0, 0], [ownerSVGElement.width.baseVal.value, ownerSVGElement.height.baseVal.value]]) : [[0, 0], [ownerSVGElement.clientWidth, ownerSVGElement.clientHeight]];
}

function fn_za() {
  return this.__zoom || const_Qr;
}

function fn_Yw(arg) {
  return -arg.deltaY * (arg.deltaMode === 1 ? .05 : arg.deltaMode ? 1 : .002) * (arg.ctrlKey ? 10 : 1);
}

function fn_Uw() {
  return navigator.maxTouchPoints || "ontouchstart" in this;
}

function fn_Xw2(arg, arg2, arg3) {
  var value = arg.invertX(arg2[0][0]) - arg3[0][0],
    value2 = arg.invertX(arg2[1][0]) - arg3[1][0],
    value3 = arg.invertY(arg2[0][1]) - arg3[0][1],
    value4 = arg.invertY(arg2[1][1]) - arg3[1][1];
  return arg.translate(value2 > value ? (value + value2) / 2 : Math.min(0, value) || Math.max(0, value2), value4 > value3 ? (value3 + value4) / 2 : Math.min(0, value3) || Math.max(0, value4));
}

function fn_wheelZoom2() {
  var value = fn_Hw,
    value2 = fn_Gw,
    value3 = fn_Xw2,
    value4 = fn_Yw,
    value5 = fn_Uw,
    list = [0, 1 / 0],
    list2 = [[-1 / 0, -1 / 0], [1 / 0, 1 / 0]],
    count = 250,
    value6 = const_I12,
    dispatch3 = fn_Xr("start", "zoom", "end"),
    value7,
    value8,
    value9,
    count2 = 500,
    count3 = 150,
    count4 = 0,
    count5 = 10;
  function target(arg) {
    arg.property("__zoom", fn_za).on("wheel.zoom", fn7, {
      passive: !1
    }).on("mousedown.zoom", fn8).on("dblclick.zoom", fn9).filter(value5).on("touchstart.zoom", fn10).on("touchmove.zoom", fn11).on("touchend.zoom touchcancel.zoom", fn12).style("-webkit-tap-highlight-color", "rgba(0,0,0,0)");
  }
  target.transform = function (arg, arg2, arg3, arg4) {
    var value10 = arg.selection ? arg.selection() : arg;
    value10.property("__zoom", fn_za), arg !== value10 ? fn4(arg, arg2, arg3, arg4) : value10.interrupt().each(function () {
      fn5(this, arguments).event(arg4).start().zoom(null, typeof arg2 == "function" ? arg2.apply(this, arguments) : arg2).end();
    });
  }, target.scaleBy = function (arg, arg2, arg3, arg4) {
    target.scaleTo(arg, function () {
      var value10 = this.__zoom.k,
        value11 = typeof arg2 == "function" ? arg2.apply(this, arguments) : arg2;
      return value10 * value11;
    }, arg3, arg4);
  }, target.scaleTo = function (arg, arg2, arg3, arg4) {
    target.transform(arg, function () {
      var value10 = value2.apply(this, arguments),
        __zoom = this.__zoom,
        value11 = arg3 == null ? fn3(value10) : typeof arg3 == "function" ? arg3.apply(this, arguments) : arg3,
        value12 = __zoom.invert(value11),
        value13 = typeof arg2 == "function" ? arg2.apply(this, arguments) : arg2;
      return value3(fn2(fn(__zoom, value13), value11, value12), value10, list2);
    }, arg3, arg4);
  }, target.translateBy = function (arg, arg2, arg3, arg4) {
    target.transform(arg, function () {
      return value3(this.__zoom.translate(typeof arg2 == "function" ? arg2.apply(this, arguments) : arg2, typeof arg3 == "function" ? arg3.apply(this, arguments) : arg3), value2.apply(this, arguments), list2);
    }, null, arg4);
  }, target.translateTo = function (arg, arg2, arg3, arg4, arg5) {
    target.transform(arg, function () {
      var value10 = value2.apply(this, arguments),
        __zoom = this.__zoom,
        value11 = arg4 == null ? fn3(value10) : typeof arg4 == "function" ? arg4.apply(this, arguments) : arg4;
      return value3(const_Qr.translate(value11[0], value11[1]).scale(__zoom.k).translate(typeof arg2 == "function" ? -arg2.apply(this, arguments) : -arg2, typeof arg3 == "function" ? -arg3.apply(this, arguments) : -arg3), value10, list2);
    }, arg4, arg5);
  };
  function fn(arg, arg2) {
    return arg2 = Math.max(list[0], Math.min(list[1], arg2)), arg2 === arg.k ? arg : new constructor14(arg2, arg.x, arg.y);
  }
  function fn2(arg, arg2, arg3) {
    var value10 = arg2[0] - arg3[0] * arg.k,
      value11 = arg2[1] - arg3[1] * arg.k;
    return value10 === arg.x && value11 === arg.y ? arg : new constructor14(arg.k, value10, value11);
  }
  function fn3(arg) {
    return [(+arg[0][0] + +arg[1][0]) / 2, (+arg[0][1] + +arg[1][1]) / 2];
  }
  function fn4(arg, arg2, arg3, arg4) {
    arg.on("start.zoom", function () {
      fn5(this, arguments).event(arg4).start();
    }).on("interrupt.zoom end.zoom", function () {
      fn5(this, arguments).event(arg4).end();
    }).tween("zoom", function () {
      var value10 = this,
        value11 = arguments,
        value12 = fn5(value10, value11).event(arg4),
        value13 = value2.apply(value10, value11),
        value14 = arg3 == null ? fn3(value13) : typeof arg3 == "function" ? arg3.apply(value10, value11) : arg3,
        value15 = Math.max(value13[1][0] - value13[0][0], value13[1][1] - value13[0][1]),
        __zoom = value10.__zoom,
        value16 = typeof arg2 == "function" ? arg2.apply(value10, value11) : arg2,
        value17 = value6(__zoom.invert(value14).concat(value15 / __zoom.k), value16.invert(value14).concat(value15 / value16.k));
      return function (arg5) {
        if (arg5 === 1) arg5 = value16;else {
          var value18 = value17(arg5),
            value19 = value15 / value18[2];
          arg5 = new constructor14(value19, value14[0] - value18[0] * value19, value14[1] - value18[1] * value19);
        }
        value12.zoom(null, arg5);
      };
    });
  }
  function fn5(arg, arg2, arg3) {
    return !arg3 && arg.__zooming || new fn6(arg, arg2);
  }
  function fn6(that, args) {
    this.that = that, this.args = args, this.active = 0, this.sourceEvent = null, this.extent = value2.apply(that, args), this.taps = 0;
  }
  fn6.prototype = {
    event: function (sourceEvent) {
      return sourceEvent && (this.sourceEvent = sourceEvent), this;
    },
    start: function () {
      return ++this.active === 1 && (this.that.__zooming = this, this.emit("start")), this;
    },
    zoom: function (arg, __zoom) {
      return this.mouse && arg !== "mouse" && (this.mouse[1] = __zoom.invert(this.mouse[0])), this.touch0 && arg !== "touch" && (this.touch0[1] = __zoom.invert(this.touch0[0])), this.touch1 && arg !== "touch" && (this.touch1[1] = __zoom.invert(this.touch1[0])), this.that.__zoom = __zoom, this.emit("zoom"), this;
    },
    end: function () {
      return --this.active === 0 && (delete this.that.__zooming, this.emit("end")), this;
    },
    emit: function (arg) {
      var value10 = fn_Ht(this.that).datum();
      dispatch3.call(arg, this.that, new fn_Lw(arg, {
        sourceEvent: this.sourceEvent,
        target,
        transform: this.that.__zoom,
        dispatch: dispatch3
      }), value10);
    }
  };
  function fn7(arg, ...arg2) {
    if (!value.apply(this, arguments)) return;
    var value10 = fn5(this, arg2).event(arg),
      __zoom = this.__zoom,
      value11 = Math.max(list[0], Math.min(list[1], __zoom.k * Math.pow(2, value4.apply(this, arguments)))),
      value12 = fn_Ft(arg);
    if (value10.wheel) (value10.mouse[0][0] !== value12[0] || value10.mouse[0][1] !== value12[1]) && (value10.mouse[1] = __zoom.invert(value10.mouse[0] = value12)), clearTimeout(value10.wheel);else {
      if (__zoom.k === value11) return;
      value10.mouse = [value12, __zoom.invert(value12)], fn_Uo(this), value10.start();
    }
    fn_Dn(arg), value10.wheel = setTimeout(fn13, count3), value10.zoom("mouse", value3(fn2(fn(__zoom, value11), value10.mouse[0], value10.mouse[1]), value10.extent, list2));
    function fn13() {
      value10.wheel = null, value10.end();
    }
  }
  function fn8(arg, ...arg2) {
    if (value9 || !value.apply(this, arguments)) return;
    var currentTarget = arg.currentTarget,
      value10 = fn5(this, arg2, !0).event(arg),
      value11 = fn_Ht(arg.view).on("mousemove.zoom", fn13, !0).on("mouseup.zoom", fn14, !0),
      value12 = fn_Ft(arg, currentTarget),
      clientX = arg.clientX,
      clientY = arg.clientY;
    fn_dragstartDrag3(arg.view), fn_qi(arg), value10.mouse = [value12, this.__zoom.invert(value12)], fn_Uo(this), value10.start();
    function fn13(arg3) {
      if (fn_Dn(arg3), !value10.moved) {
        var value13 = arg3.clientX - clientX,
          value14 = arg3.clientY - clientY;
        value10.moved = value13 * value13 + value14 * value14 > count4;
      }
      value10.event(arg3).zoom("mouse", value3(fn2(value10.that.__zoom, value10.mouse[0] = fn_Ft(arg3, currentTarget), value10.mouse[1]), value10.extent, list2));
    }
    function fn14(arg3) {
      value11.on("mousemove.zoom mouseup.zoom", null), fn_dragstartDrag4(arg3.view, value10.moved), fn_Dn(arg3), value10.event(arg3).end();
    }
  }
  function fn9(arg, ...arg2) {
    if (value.apply(this, arguments)) {
      var __zoom = this.__zoom,
        value10 = fn_Ft(arg.changedTouches ? arg.changedTouches[0] : arg, this),
        value11 = __zoom.invert(value10),
        value12 = __zoom.k * (arg.shiftKey ? .5 : 2),
        value13 = value3(fn2(fn(__zoom, value12), value10, value11), value2.apply(this, arg2), list2);
      fn_Dn(arg), count > 0 ? fn_Ht(this).transition().duration(count).call(fn4, value13, value10, arg) : fn_Ht(this).call(target.transform, value13, value10, arg);
    }
  }
  function fn10(arg, ...arg2) {
    if (value.apply(this, arguments)) {
      var touches = arg.touches,
        length = touches.length,
        value10 = fn5(this, arg2, arg.changedTouches.length === length).event(arg),
        value11,
        value12,
        value13,
        touch1;
      for (fn_qi(arg), value12 = 0; value12 < length; ++value12) value13 = touches[value12], touch1 = fn_Ft(value13, this), touch1 = [touch1, this.__zoom.invert(touch1), value13.identifier], value10.touch0 ? !value10.touch1 && value10.touch0[2] !== touch1[2] && (value10.touch1 = touch1, value10.taps = 0) : (value10.touch0 = touch1, value11 = !0, value10.taps = 1 + !!value7);
      value7 && (value7 = clearTimeout(value7)), value11 && (value10.taps < 2 && (value8 = touch1[0], value7 = setTimeout(function () {
        value7 = null;
      }, count2)), fn_Uo(this), value10.start());
    }
  }
  function fn11(arg, ...arg2) {
    if (this.__zooming) {
      var value10 = fn5(this, arg2).event(arg),
        changedTouches = arg.changedTouches,
        length = changedTouches.length,
        value11,
        __zoom,
        value12,
        value13;
      for (fn_Dn(arg), value11 = 0; value11 < length; ++value11) __zoom = changedTouches[value11], value12 = fn_Ft(__zoom, this), value10.touch0 && value10.touch0[2] === __zoom.identifier ? value10.touch0[0] = value12 : value10.touch1 && value10.touch1[2] === __zoom.identifier && (value10.touch1[0] = value12);
      if (__zoom = value10.that.__zoom, value10.touch1) {
        var value14 = value10.touch0[0],
          value15 = value10.touch0[1],
          value16 = value10.touch1[0],
          value17 = value10.touch1[1],
          value18 = (value18 = value16[0] - value14[0]) * value18 + (value18 = value16[1] - value14[1]) * value18,
          value19 = (value19 = value17[0] - value15[0]) * value19 + (value19 = value17[1] - value15[1]) * value19;
        __zoom = fn(__zoom, Math.sqrt(value18 / value19)), value12 = [(value14[0] + value16[0]) / 2, (value14[1] + value16[1]) / 2], value13 = [(value15[0] + value17[0]) / 2, (value15[1] + value17[1]) / 2];
      } else if (value10.touch0) value12 = value10.touch0[0], value13 = value10.touch0[1];else return;
      value10.zoom("touch", value3(fn2(__zoom, value12, value13), value10.extent, list2));
    }
  }
  function fn12(arg, ...arg2) {
    if (this.__zooming) {
      var value10 = fn5(this, arg2).event(arg),
        changedTouches = arg.changedTouches,
        length = changedTouches.length,
        value11,
        value12;
      for (fn_qi(arg), value9 && clearTimeout(value9), value9 = setTimeout(function () {
        value9 = null;
      }, count2), value11 = 0; value11 < length; ++value11) value12 = changedTouches[value11], value10.touch0 && value10.touch0[2] === value12.identifier ? delete value10.touch0 : value10.touch1 && value10.touch1[2] === value12.identifier && delete value10.touch1;
      if (value10.touch1 && !value10.touch0 && (value10.touch0 = value10.touch1, delete value10.touch1), value10.touch0) value10.touch0[1] = this.__zoom.invert(value10.touch0[0]);else if (value10.end(), value10.taps === 2 && (value12 = fn_Ft(value12, this), Math.hypot(value8[0] - value12[0], value8[1] - value12[1]) < count5)) {
        var value13 = fn_Ht(this).on("dblclick.zoom");
        value13 && value13.apply(this, arguments);
      }
    }
  }
  return target.wheelDelta = function (arg) {
    return arguments.length ? (value4 = typeof arg == "function" ? arg : fn_Ao(+arg), target) : value4;
  }, target.filter = function (arg) {
    return arguments.length ? (value = typeof arg == "function" ? arg : fn_Ao(!!arg), target) : value;
  }, target.touchable = function (arg) {
    return arguments.length ? (value5 = typeof arg == "function" ? arg : fn_Ao(!!arg), target) : value5;
  }, target.extent = function (arg) {
    return arguments.length ? (value2 = typeof arg == "function" ? arg : fn_Ao([[+arg[0][0], +arg[0][1]], [+arg[1][0], +arg[1][1]]]), target) : value2;
  }, target.scaleExtent = function (arg) {
    return arguments.length ? (list[0] = +arg[0], list[1] = +arg[1], target) : [list[0], list[1]];
  }, target.translateExtent = function (arg) {
    return arguments.length ? (list2[0][0] = +arg[0][0], list2[1][0] = +arg[1][0], list2[0][1] = +arg[0][1], list2[1][1] = +arg[1][1], target) : [[list2[0][0], list2[0][1]], [list2[1][0], list2[1][1]]];
  }, target.constrain = function (arg) {
    return arguments.length ? (value3 = arg, target) : value3;
  }, target.duration = function (arg) {
    return arguments.length ? (count = +arg, target) : count;
  }, target.interpolate = function (arg) {
    return arguments.length ? (value6 = arg, target) : value6;
  }, target.on = function () {
    var value10 = dispatch3.on.apply(dispatch3, arguments);
    return value10 === dispatch3 ? target : value10;
  }, target.clickDistance = function (arg) {
    return arguments.length ? (count4 = (arg = +arg) * arg, target) : Math.sqrt(count4);
  }, target.tapDistance = function (arg) {
    return arguments.length ? (count5 = +arg, target) : count5;
  }, target;
}

const const_Gu = Symbol("MiniMapSlots");

const const_qw = ["id", "x", "y", "rx", "ry", "width", "height", "fill", "stroke", "stroke-width", "shape-rendering"];

const const_Kw = {
  name: "MiniMapNode",
  compatConfig: {
    MODE: 3
  },
  inheritAttrs: !1
};

const const_Zw = defineComponent({
  ...const_Kw,
  props: {
    id: {},
    type: {},
    selected: {
      type: Boolean
    },
    dragging: {
      type: Boolean
    },
    position: {},
    dimensions: {},
    borderRadius: {},
    color: {},
    shapeRendering: {},
    strokeColor: {},
    strokeWidth: {},
    hidden: {
      type: Boolean
    }
  },
  emits: ["click", "dblclick", "mouseenter", "mousemove", "mouseleave"],
  setup(arg, {
    emit
  }) {
    const value = arg,
      value2 = inject(const_Gu),
      attrs = useAttrs(),
      value3 = toRef(() => attrs.style ?? {});
    function handleClick(arg2) {
      emit("click", arg2);
    }
    function handleDblclick(arg2) {
      emit("dblclick", arg2);
    }
    function handleMouseenter(arg2) {
      emit("mouseenter", arg2);
    }
    function handleMousemove(arg2) {
      emit("mousemove", arg2);
    }
    function handleMouseleave(arg2) {
      emit("mouseleave", arg2);
    }
    return (arg2, arg3) => !arg2.hidden && arg2.dimensions.width !== 0 && arg2.dimensions.height !== 0 ? (openBlock(), createElementBlock(Fragment, {
      key: 0
    }, [unref(value2)[`node-${value.type}`] ? (openBlock(), createBlock(resolveDynamicComponent(unref(value2)[`node-${value.type}`]), normalizeProps(mergeProps({
      key: 0
    }, {
      ...value,
      ...arg2.$attrs
    })), null, 16)) : (openBlock(), createElementBlock("rect", mergeProps({
      key: 1,
      id: arg2.id
    }, arg2.$attrs, {
      class: ["vue-flow__minimap-node", {
        selected: arg2.selected,
        dragging: arg2.dragging
      }],
      x: arg2.position.x,
      y: arg2.position.y,
      rx: arg2.borderRadius,
      ry: arg2.borderRadius,
      width: arg2.dimensions.width,
      height: arg2.dimensions.height,
      fill: arg2.color || value3.value.background || value3.value.backgroundColor,
      stroke: arg2.strokeColor,
      "stroke-width": arg2.strokeWidth,
      "shape-rendering": arg2.shapeRendering,
      onClick: handleClick,
      onDblclick: handleDblclick,
      onMouseenter: handleMouseenter,
      onMousemove: handleMousemove,
      onMouseleave: handleMouseleave
    }), null, 16, const_qw))], 64)) : createCommentVNode("", !0);
  }
});

const const_jw = ["width", "height", "viewBox", "aria-labelledby"];

const const_Jw2 = ["id"];

const const_Qw2 = ["d", "fill", "stroke", "stroke-width"];

const const_eb = {
  name: "MiniMap",
  compatConfig: {
    MODE: 3
  }
};

export const const_zoomWheel = defineComponent({
  ...const_eb,
  props: {
    nodeColor: {
      type: [String, Function],
      default: "#e2e2e2"
    },
    nodeStrokeColor: {
      type: [String, Function],
      default: "transparent"
    },
    nodeClassName: {
      type: [String, Function]
    },
    nodeBorderRadius: {
      default: 5
    },
    nodeStrokeWidth: {
      default: 2
    },
    maskColor: {
      default: "rgb(240, 240, 240, 0.6)"
    },
    maskStrokeColor: {
      default: "none"
    },
    maskStrokeWidth: {
      default: 1
    },
    position: {
      default: "bottom-right"
    },
    pannable: {
      type: Boolean,
      default: !1
    },
    zoomable: {
      type: Boolean,
      default: !1
    },
    width: {},
    height: {},
    ariaLabel: {
      default: "Vue Flow mini map"
    },
    inversePan: {
      type: Boolean,
      default: !1
    },
    zoomStep: {
      default: 1
    },
    offsetScale: {
      default: 5
    },
    maskBorderRadius: {
      default: 0
    }
  },
  emits: ["click", "nodeClick", "nodeDblclick", "nodeMouseenter", "nodeMousemove", "nodeMouseleave"],
  setup(arg, {
    emit
  }) {
    const slots = useSlots(),
      attrs = useAttrs(),
      count = 200,
      count2 = 150,
      {
        id,
        edges,
        viewport,
        translateExtent,
        dimensions,
        emits,
        d3Selection,
        d3Zoom,
        getNodesInitialized
      } = fn_ze(),
      el = ref();
    provide(const_Gu, slots);
    const width2 = toRef(() => {
        var style;
        return arg.width ?? ((style = attrs.style) == null ? void 0 : style.width) ?? count;
      }),
      height2 = toRef(() => {
        var style;
        return arg.height ?? ((style = attrs.style) == null ? void 0 : style.height) ?? count2;
      }),
      shapeRendering = typeof window > "u" || window.chrome ? "crispEdges" : "geometricPrecision",
      computedValue = computed(() => typeof arg.nodeColor == "string" ? () => arg.nodeColor : arg.nodeColor),
      computedValue2 = computed(() => typeof arg.nodeStrokeColor == "string" ? () => arg.nodeStrokeColor : arg.nodeStrokeColor),
      computedValue3 = computed(() => typeof arg.nodeClassName == "string" ? () => arg.nodeClassName : typeof arg.nodeClassName == "function" ? arg.nodeClassName : () => ""),
      computedValue4 = computed(() => fn_Lr(getNodesInitialized.value.filter(item => !item.hidden))),
      computedValue5 = computed(() => ({
        x: -viewport.value.x / viewport.value.zoom,
        y: -viewport.value.y / viewport.value.zoom,
        width: dimensions.value.width / viewport.value.zoom,
        height: dimensions.value.height / viewport.value.zoom
      })),
      computedValue6 = computed(() => getNodesInitialized.value && getNodesInitialized.value.length ? fn_Mm2(computedValue4.value, computedValue5.value) : computedValue5.value),
      computedValue7 = computed(() => {
        const value = computedValue6.value.width / width2.value,
          value2 = computedValue6.value.height / height2.value;
        return Math.max(value, value2);
      }),
      computedValue8 = computed(() => {
        const value = computedValue7.value * width2.value,
          value2 = computedValue7.value * height2.value,
          offset = arg.offsetScale * computedValue7.value;
        return {
          offset,
          x: computedValue6.value.x - (value - computedValue6.value.width) / 2 - offset,
          y: computedValue6.value.y - (value2 - computedValue6.value.height) / 2 - offset,
          width: value + offset * 2,
          height: value2 + offset * 2
        };
      }),
      computedValue9 = computed(() => !computedValue8.value.x || !computedValue8.value.y ? "" : `
    M${computedValue8.value.x - computedValue8.value.offset},${computedValue8.value.y - computedValue8.value.offset}
    h${computedValue8.value.width + computedValue8.value.offset * 2}
    v${computedValue8.value.height + computedValue8.value.offset * 2}
    h${-computedValue8.value.width - computedValue8.value.offset * 2}z
    M${computedValue5.value.x + arg.maskBorderRadius},${computedValue5.value.y}
    h${computedValue5.value.width - 2 * arg.maskBorderRadius}
    a${arg.maskBorderRadius},${arg.maskBorderRadius} 0 0 1 ${arg.maskBorderRadius},${arg.maskBorderRadius}
    v${computedValue5.value.height - 2 * arg.maskBorderRadius}
    a${arg.maskBorderRadius},${arg.maskBorderRadius} 0 0 1 -${arg.maskBorderRadius},${arg.maskBorderRadius}
    h${-(computedValue5.value.width - 2 * arg.maskBorderRadius)}
    a${arg.maskBorderRadius},${arg.maskBorderRadius} 0 0 1 -${arg.maskBorderRadius},-${arg.maskBorderRadius}
    v${-(computedValue5.value.height - 2 * arg.maskBorderRadius)}
    a${arg.maskBorderRadius},${arg.maskBorderRadius} 0 0 1 ${arg.maskBorderRadius},-${arg.maskBorderRadius}z`);
    watchEffect(arg2 => {
      if (el.value) {
        const value = fn_Ht(el.value),
          fn6 = arg3 => {
            if (arg3.sourceEvent.type !== "wheel" || !d3Selection.value || !d3Zoom.value) return;
            const value3 = arg3.sourceEvent.ctrlKey && fn_to() ? 10 : 1,
              value4 = -arg3.sourceEvent.deltaY * (arg3.sourceEvent.deltaMode === 1 ? .05 : arg3.sourceEvent.deltaMode ? 1 : .002) * arg.zoomStep,
              value5 = viewport.value.zoom * 2 ** (value4 * value3);
            d3Zoom.value.scaleTo(d3Selection.value, value5);
          },
          fn7 = arg3 => {
            if (arg3.sourceEvent.type !== "mousemove" || !d3Selection.value || !d3Zoom.value) return;
            const value3 = computedValue7.value * Math.max(1, viewport.value.zoom) * (arg.inversePan ? -1 : 1),
              value4 = {
                x: viewport.value.x - arg3.sourceEvent.movementX * value3,
                y: viewport.value.y - arg3.sourceEvent.movementY * value3
              },
              list = [[0, 0], [dimensions.value.width, dimensions.value.height]],
              value5 = const_Qr.translate(value4.x, value4.y).scale(viewport.value.zoom),
              value6 = d3Zoom.value.constrain()(value5, list, translateExtent.value);
            d3Zoom.value.transform(d3Selection.value, value6);
          },
          value2 = fn_wheelZoom2().wheelDelta(arg3 => fn_fr2(arg3) * (arg.zoomStep / 10)).on("zoom", arg.pannable ? fn7 : () => {}).on("zoom.wheel", arg.zoomable ? fn6 : () => {});
        value.call(value2), arg2(() => {
          value.on("zoom", null);
        });
      }
    }, {
      flush: "post"
    });
    function handleClick(event) {
      const [value, value2] = fn_Ft(event);
      emit("click", {
        event,
        position: {
          x: value,
          y: value2
        }
      });
    }
    function fn(event, node3) {
      const value = {
        event,
        node: node3,
        connectedEdges: fn_Zt([node3], edges.value)
      };
      emits.miniMapNodeClick(value), emit("nodeClick", value);
    }
    function fn2(event, node3) {
      const value = {
        event,
        node: node3,
        connectedEdges: fn_Zt([node3], edges.value)
      };
      emits.miniMapNodeDoubleClick(value), emit("nodeDblclick", value);
    }
    function fn3(event, node3) {
      const value = {
        event,
        node: node3,
        connectedEdges: fn_Zt([node3], edges.value)
      };
      emits.miniMapNodeMouseEnter(value), emit("nodeMouseenter", value);
    }
    function fn4(event, node3) {
      const value = {
        event,
        node: node3,
        connectedEdges: fn_Zt([node3], edges.value)
      };
      emits.miniMapNodeMouseMove(value), emit("nodeMousemove", value);
    }
    function fn5(event, node3) {
      const value = {
        event,
        node: node3,
        connectedEdges: fn_Zt([node3], edges.value)
      };
      emits.miniMapNodeMouseLeave(value), emit("nodeMouseleave", value);
    }
    return (arg2, arg3) => (openBlock(), createBlock(unref(const_vu), {
      position: arg2.position,
      class: normalizeClass(["vue-flow__minimap", {
        pannable: arg2.pannable,
        zoomable: arg2.zoomable
      }])
    }, {
      default: withCtx(() => [(openBlock(), createElementBlock("svg", {
        ref_key: "el",
        ref: el,
        width: width2.value,
        height: height2.value,
        viewBox: [computedValue8.value.x, computedValue8.value.y, computedValue8.value.width, computedValue8.value.height].join(" "),
        role: "img",
        "aria-labelledby": `vue-flow__minimap-${unref(id)}`,
        onClick: handleClick
      }, [arg2.ariaLabel ? (openBlock(), createElementBlock("title", {
        key: 0,
        id: `vue-flow__minimap-${unref(id)}`
      }, toDisplayString(arg2.ariaLabel), 9, const_Jw2)) : createCommentVNode("", !0), (openBlock(!0), createElementBlock(Fragment, null, renderList(unref(getNodesInitialized), item => (openBlock(), createBlock(const_Zw, {
        id: item.id,
        key: item.id,
        f: "",
        position: item.computedPosition,
        dimensions: item.dimensions,
        selected: item.selected,
        dragging: item.dragging,
        style: normalizeStyle(item.style),
        class: normalizeClass(computedValue3.value(item)),
        color: computedValue.value(item),
        "border-radius": arg2.nodeBorderRadius,
        "stroke-color": computedValue2.value(item),
        "stroke-width": arg2.nodeStrokeWidth,
        "shape-rendering": unref(shapeRendering),
        type: item.type,
        hidden: item.hidden,
        onClick: arg4 => fn(arg4, item),
        onDblclick: arg4 => fn2(arg4, item),
        onMouseenter: arg4 => fn3(arg4, item),
        onMousemove: arg4 => fn4(arg4, item),
        onMouseleave: arg4 => fn5(arg4, item)
      }, null, 8, ["id", "position", "dimensions", "selected", "dragging", "style", "class", "color", "border-radius", "stroke-color", "stroke-width", "shape-rendering", "type", "hidden", "onClick", "onDblclick", "onMouseenter", "onMousemove", "onMouseleave"]))), 128)), createElementVNode("path", {
        class: "vue-flow__minimap-mask",
        d: computedValue9.value,
        fill: arg2.maskColor,
        stroke: arg2.maskStrokeColor,
        "stroke-width": arg2.maskStrokeWidth,
        "fill-rule": "evenodd"
      }, null, 8, const_Qw2)], 8, const_jw))]),
      _: 1
    }, 8, ["position", "class"]));
  }
});

export const const_nb = ["aria-label"];
