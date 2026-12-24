import { KeepAlive, effectScope, getCurrentInstance, getCurrentScope, h, hasInjectionContext, inject, isRef, onActivated, onBeforeUnmount, onDeactivated, reactive, ref, shallowReactive, shallowRef, toRef, toValue, watchEffect } from "vue";

const const_Z2 = /"(?:_|\\u0{2}5[Ff]){2}(?:p|\\u0{2}70)(?:r|\\u0{2}72)(?:o|\\u0{2}6[Ff])(?:t|\\u0{2}74)(?:o|\\u0{2}6[Ff])(?:_|\\u0{2}5[Ff]){2}"\s*:/;

const const_ex = /"(?:c|\\u0063)(?:o|\\u006[Ff])(?:n|\\u006[Ee])(?:s|\\u0073)(?:t|\\u0074)(?:r|\\u0072)(?:u|\\u0075)(?:c|\\u0063)(?:t|\\u0074)(?:o|\\u006[Ff])(?:r|\\u0072)"\s*:/;

const const_tx = /^\s*["[{]|^\s*-?\d{1,16}(\.\d{1,17})?([Ee][+-]?\d+)?\s*$/;

function fn_nx(arg, arg2) {
  if (arg === "__proto__" || arg === "constructor" && arg2 && typeof arg2 == "object" && "prototype" in arg2) {
    fn_ox(arg);
    return;
  }
  return arg2;
}

function fn_ox(arg) {
  console.warn(`[destr] Dropping "${arg}" key to prevent prototype pollution.`);
}

export function fn_Hc(arg, arg2 = {}) {
  if (typeof arg != "string") return arg;
  if (arg[0] === '"' && arg[arg.length - 1] === '"' && arg.indexOf("\\") === -1) return arg.slice(1, -1);
  const value = arg.trim();
  if (value.length <= 9) switch (value.toLowerCase()) {
    case "true":
      return !0;
    case "false":
      return !1;
    case "undefined":
      return;
    case "null":
      return null;
    case "nan":
      return Number.NaN;
    case "infinity":
      return Number.POSITIVE_INFINITY;
    case "-infinity":
      return Number.NEGATIVE_INFINITY;
  }
  if (!const_tx.test(arg)) {
    if (arg2.strict) throw new SyntaxError("[destr] Invalid JSON");
    return arg;
  }
  try {
    if (const_Z2.test(arg) || const_ex.test(arg)) {
      if (arg2.strict) throw new Error("[destr] Possible prototype pollution");
      return JSON.parse(arg, fn_nx);
    }
    return JSON.parse(arg);
  } catch (error2) {
    if (arg2.strict) throw error2;
    return arg;
  }
}

const const_qw = /#/g;

const const_Vw = /&/g;

const const_sx = /\//g;

const const_ax = /=/g;

const const_ix = /\?/g;

const const_jd = /\+/g;

const const_rx = /%5e/gi;

const const_lx = /%60/gi;

const const_cx = /%7c/gi;

const const_dx = /%20/gi;

const const_ux = /%2f/gi;

const const_px = /%252f/gi;

function fn_Ww(arg) {
  return encodeURI("" + arg).replace(const_cx, "|");
}

function fn_qp(arg) {
  return fn_Ww(typeof arg == "string" ? arg : JSON.stringify(arg)).replace(const_jd, "%2B").replace(const_dx, "+").replace(const_qw, "%23").replace(const_Vw, "%26").replace(const_lx, "`").replace(const_rx, "^").replace(const_sx, "%2F");
}

function fn_Su(arg) {
  return fn_qp(arg).replace(const_ax, "%3D");
}

function fn_fx(arg) {
  return fn_Ww(arg).replace(const_qw, "%23").replace(const_ix, "%3F").replace(const_px, "%2F").replace(const_Vw, "%26").replace(const_jd, "%2B");
}

function fn_Zr(arg = "") {
  try {
    return decodeURIComponent("" + arg);
  } catch {
    return "" + arg;
  }
}

function fn_hx(arg) {
  return fn_Zr(arg.replace(const_ux, "%252F"));
}

function fn_mx(arg) {
  return fn_Zr(arg.replace(const_jd, " "));
}

function fn_gx(arg) {
  return fn_Zr(arg.replace(const_jd, " "));
}

export function fn_zw(arg = "") {
  const value = Object.create(null);
  arg[0] === "?" && (arg = arg.slice(1));
  for (const item of arg.split("&")) {
    const value2 = item.match(/([^=]+)=?(.*)/) || [];
    if (value2.length < 2) continue;
    const value3 = fn_mx(value2[1]);
    if (value3 === "__proto__" || value3 === "constructor") continue;
    const value4 = fn_gx(value2[2] || "");
    value[value3] === void 0 ? value[value3] = value4 : Array.isArray(value[value3]) ? value[value3].push(value4) : value[value3] = [value[value3], value4];
  }
  return value;
}

function fn_bx(arg, arg2) {
  return (typeof arg2 == "number" || typeof arg2 == "boolean") && (arg2 = String(arg2)), arg2 ? Array.isArray(arg2) ? arg2.map(item => `${fn_Su(arg)}=${fn_qp(item)}`).join("&") : `${fn_Su(arg)}=${fn_qp(arg2)}` : fn_Su(arg);
}

function fn_vx(arg) {
  return Object.keys(arg).filter(item => arg[item] !== void 0).map(item => fn_bx(item, arg[item])).filter(Boolean).join("&");
}

const const_yx = /^[\s\w\0+.-]{2,}:([/\\]{1,2})/;

const const__x = /^[\s\w\0+.-]{2,}:([/\\]{2})?/;

const const_wx = /^([/\\]\s*){2,}[^/\\]/;

const const_kx = /^[\s\0]*(blob|data|javascript|vbscript):$/i;

const const_Sx2 = /\/$|\/\?|\/#/;

const const_Cx2 = /^\.?\//;

export function fn_or(arg, acceptRelative = {}) {
  return typeof acceptRelative == "boolean" && (acceptRelative = {
    acceptRelative
  }), acceptRelative.strict ? const_yx.test(arg) : const__x.test(arg) || (acceptRelative.acceptRelative ? const_wx.test(arg) : !1);
}

function fn_Tx(arg) {
  return !!arg && const_kx.test(arg);
}

function fn_Vp(arg = "", arg2) {
  return arg2 ? const_Sx2.test(arg) : arg.endsWith("/");
}

export function fn_qc(arg = "", arg2) {
  if (!arg2) return (fn_Vp(arg) ? arg.slice(0, -1) : arg) || "/";
  if (!fn_Vp(arg, !0)) return arg || "/";
  let value = arg,
    value2 = "";
  const value3 = arg.indexOf("#");
  value3 !== -1 && (value = arg.slice(0, value3), value2 = arg.slice(value3));
  const [value4, ...value5] = value.split("?");
  return ((value4.endsWith("/") ? value4.slice(0, -1) : value4) || "/") + (value5.length > 0 ? `?${value5.join("?")}` : "") + value2;
}

export function fn_xx(arg = "", arg2) {
  if (!arg2) return arg.endsWith("/") ? arg : arg + "/";
  if (fn_Vp(arg, !0)) return arg || "/";
  let value = arg,
    value2 = "";
  const value3 = arg.indexOf("#");
  if (value3 !== -1 && (value = arg.slice(0, value3), value2 = arg.slice(value3), !value)) return value2;
  const [value4, ...value5] = value.split("?");
  return value4 + "/" + (value5.length > 0 ? `?${value5.join("?")}` : "") + value2;
}

function fn_Ex(arg, arg2) {
  if (fn_Gw(arg2) || fn_or(arg)) return arg;
  const value = fn_qc(arg2);
  if (arg.startsWith(value)) {
    const value2 = arg[value.length];
    if (!value2 || value2 === "/" || value2 === "?") return arg;
  }
  return fn_Qw(value, arg);
}

export function fn_Ig(arg, arg2) {
  if (fn_Gw(arg2)) return arg;
  const value = fn_qc(arg2);
  if (!arg.startsWith(value)) return arg;
  const value2 = arg[value.length];
  if (value2 && value2 !== "/" && value2 !== "?") return arg;
  const value3 = arg.slice(value.length);
  return value3[0] === "/" ? value3 : "/" + value3;
}

function fn_Kw(arg, arg2) {
  const value = fn_xh(arg),
    value2 = {
      ...fn_zw(value.search),
      ...arg2
    };
  return value.search = fn_vx(value2), fn_Ix(value);
}

function fn_Gw(arg) {
  return !arg || arg === "/";
}

function fn_Ax(arg) {
  return arg && arg !== "/";
}

export function fn_Qw(arg, ...arg2) {
  let value = arg || "";
  for (const item of arg2.filter(item2 => fn_Ax(item2))) if (value) {
    const value2 = item.replace(const_Cx2, "");
    value = fn_xx(value) + value2;
  } else value = item;
  return value;
}

function fn_Yw(...arg) {
  const value = /\/(?!\/)/,
    value2 = arg.filter(Boolean),
    list = [];
  let count = 0;
  for (const item of value2) if (!(!item || item === "/")) {
    for (const [item2, item3] of item.split(value).entries()) if (!(!item3 || item3 === ".")) {
      if (item3 === "..") {
        if (list.length === 1 && fn_or(list[0])) continue;
        list.pop(), count--;
        continue;
      }
      if (item2 === 1 && list[list.length - 1]?.endsWith(":/")) {
        list[list.length - 1] += "/" + item3;
        continue;
      }
      list.push(item3), count++;
    }
  }
  let value3 = list.join("/");
  return count >= 0 ? value2[0]?.startsWith("/") && !value3.startsWith("/") ? value3 = "/" + value3 : value2[0]?.startsWith("./") && !value3.startsWith("./") && (value3 = "./" + value3) : value3 = "../".repeat(-1 * count) + value3, value2[value2.length - 1]?.endsWith("/") && !value3.endsWith("/") && (value3 += "/"), value3;
}

export function fn_Xw(arg, arg2) {
  return fn_Zr(fn_qc(arg)) === fn_Zr(fn_qc(arg2));
}

const const_Jw = Symbol.for("ufo:protocolRelative");

function fn_xh(arg = "", arg2) {
  const value = arg.match(/^[\s\0]*(blob:|data:|javascript:|vbscript:)(.*)/i);
  if (value) {
    const [, value6, pathname2 = ""] = value;
    return {
      protocol: value6.toLowerCase(),
      pathname: pathname2,
      href: value6 + pathname2,
      auth: "",
      host: "",
      search: "",
      hash: ""
    };
  }
  if (!fn_or(arg, {
    acceptRelative: !0
  })) return fn_Pg(arg);
  const [, value3 = "", value2, value4 = ""] = arg.replace(/\\/g, "/").match(/^[\s\0]*([\w+.-]{2,}:)?\/\/([^/@]+@)?(.*)/) || [];
  let [, host = "", value5 = ""] = value4.match(/([^#/?]*)(.*)?/) || [];
  value3 === "file:" && (value5 = value5.replace(/\/(?=[A-Za-z]:)/, ""));
  const {
    pathname,
    search,
    hash
  } = fn_Pg(value5);
  return {
    protocol: value3.toLowerCase(),
    auth: value2 ? value2.slice(0, Math.max(0, value2.length - 1)) : "",
    host,
    pathname,
    search,
    hash,
    [const_Jw]: !value3
  };
}

function fn_Pg(arg = "") {
  const [pathname = "", search = "", hash = ""] = (arg.match(/([^#?]*)(\?[^#]*)?(#.*)?/) || []).splice(1);
  return {
    pathname,
    search,
    hash
  };
}

function fn_Ix(arg) {
  const pathname = arg.pathname || "",
    value = arg.search ? (arg.search.startsWith("?") ? "" : "?") + arg.search : "",
    hash = arg.hash || "",
    value2 = arg.auth ? arg.auth + "@" : "",
    host = arg.host || "";
  return (arg.protocol || arg[const_Jw] ? (arg.protocol || "") + "//" : "") + value2 + host + pathname + value + hash;
}

class Class_Px extends Error {
  constructor(arg, arg2) {
    super(arg, arg2), this.name = "FetchError", arg2?.cause && !this.cause && (this.cause = arg2.cause);
  }
}

function fn_Sx(arg) {
  const value = arg.error?.message || arg.error?.toString() || "",
    value2 = arg.request?.method || arg.options?.method || "GET",
    value3 = arg.request?.url || String(arg.request) || "/",
    value4 = `[${value2}] ${JSON.stringify(value3)}`,
    value5 = arg.response ? `${arg.response.status} ${arg.response.statusText}` : "<no response>",
    value6 = `${value4}: ${value5}${value ? ` ${value}` : ""}`,
    value7 = new Class_Px(value6, arg.error ? {
      cause: arg.error
    } : void 0);
  for (const item of ["request", "options", "response"]) Object.defineProperty(value7, item, {
    get() {
      return arg[item];
    }
  });
  for (const [item, item2] of [["data", "_data"], ["status", "status"], ["statusCode", "status"], ["statusText", "statusText"], ["statusMessage", "statusText"]]) Object.defineProperty(value7, item, {
    get() {
      return arg.response && arg.response[item2];
    }
  });
  return value7;
}

const set = new Set(Object.freeze(["PATCH", "POST", "PUT", "DELETE"]));

function fn_Sg(arg = "GET") {
  return set.has(arg.toUpperCase());
}

function fn_Ox2(arg) {
  if (arg === void 0) return !1;
  const value = typeof arg;
  return value === "string" || value === "number" || value === "boolean" || value === null ? !0 : value !== "object" ? !1 : Array.isArray(arg) ? !0 : arg.buffer || arg instanceof FormData || arg instanceof URLSearchParams ? !1 : arg.constructor && arg.constructor.name === "Object" || typeof arg.toJSON == "function";
}

const set2 = new Set(["image/svg", "application/xml", "application/xhtml", "application/html"]);

const const_Lx2 = /^application\/(?:[\w!#$%&*.^`~-]*\+)?json(;.+)?$/i;

function fn_Mx2(arg = "") {
  if (!arg) return "json";
  const value = arg.split(";").shift() || "";
  return const_Lx2.test(value) ? "json" : value === "text/event-stream" ? "stream" : set2.has(value) || value.startsWith("text/") ? "text" : "blob";
}

function fn_Nx2(arg, arg2, arg3, arg4) {
  const headers = fn_Fx2(arg2?.headers ?? arg?.headers, arg3?.headers, arg4);
  let params;
  return (arg3?.query || arg3?.params || arg2?.params || arg2?.query) && (params = {
    ...arg3?.params,
    ...arg3?.query,
    ...arg2?.params,
    ...arg2?.query
  }), {
    ...arg3,
    ...arg2,
    query: params,
    params,
    headers
  };
}

function fn_Fx2(arg, arg2, arg3) {
  if (!arg2) return new arg3(arg);
  const value = new arg3(arg2);
  if (arg) for (const [item, item2] of Symbol.iterator in arg || Array.isArray(arg) ? arg : new arg3(arg)) value.set(item, item2);
  return value;
}

async function fn_Gl(arg, arg2) {
  if (arg2) if (Array.isArray(arg2)) for (const item of arg2) await item(arg);else await arg2(arg);
}

const set3 = new Set([408, 409, 425, 429, 500, 502, 503, 504]);

const set4 = new Set([101, 204, 205, 304]);

function fn_Zw2(arg = {}) {
  const {
    fetch: fetch3 = globalThis.fetch,
    Headers = globalThis.Headers,
    AbortController: AbortController3 = globalThis.AbortController
  } = arg;
  async function fn(arg2) {
    const value = arg2.error && arg2.error.name === "AbortError" && !arg2.options.timeout || !1;
    if (arg2.options.retry !== !1 && !value) {
      let retry;
      typeof arg2.options.retry == "number" ? retry = arg2.options.retry : retry = fn_Sg(arg2.options.method) ? 0 : 1;
      const value3 = arg2.response && arg2.response.status || 500;
      if (retry > 0 && (Array.isArray(arg2.options.retryStatusCodes) ? arg2.options.retryStatusCodes.includes(value3) : set3.has(value3))) {
        const value4 = typeof arg2.options.retryDelay == "function" ? arg2.options.retryDelay(arg2) : arg2.options.retryDelay || 0;
        return value4 > 0 && (await new Promise(resolve => setTimeout(resolve, value4))), raw(arg2.request, {
          ...arg2.options,
          retry: retry - 1
        });
      }
    }
    const value2 = fn_Sx(arg2);
    throw Error.captureStackTrace && Error.captureStackTrace(value2, raw), value2;
  }
  const raw = async function (request2, arg2 = {}) {
      const value = {
        request: request2,
        options: fn_Nx2(request2, arg2, arg.defaults, Headers),
        response: void 0,
        error: void 0
      };
      if (value.options.method && (value.options.method = value.options.method.toUpperCase()), value.options.onRequest && (await fn_Gl(value, value.options.onRequest), value.options.headers instanceof Headers || (value.options.headers = new Headers(value.options.headers || {}))), typeof value.request == "string" && (value.options.baseURL && (value.request = fn_Ex(value.request, value.options.baseURL)), value.options.query && (value.request = fn_Kw(value.request, value.options.query), delete value.options.query), "query" in value.options && delete value.options.query, "params" in value.options && delete value.options.params), value.options.body && fn_Sg(value.options.method)) if (fn_Ox2(value.options.body)) {
        const value3 = value.options.headers.get("content-type");
        typeof value.options.body != "string" && (value.options.body = value3 === "application/x-www-form-urlencoded" ? new URLSearchParams(value.options.body).toString() : JSON.stringify(value.options.body)), value3 || value.options.headers.set("content-type", "application/json"), value.options.headers.has("accept") || value.options.headers.set("accept", "application/json");
      } else ("pipeTo" in value.options.body && typeof value.options.body.pipeTo == "function" || typeof value.options.body.pipe == "function") && ("duplex" in value.options || (value.options.duplex = "half"));
      let value2;
      if (!value.options.signal && value.options.timeout) {
        const value3 = new AbortController3();
        value2 = setTimeout(() => {
          const error2 = new Error("[TimeoutError]: The operation was aborted due to timeout");
          error2.name = "TimeoutError", error2.code = 23, value3.abort(error2);
        }, value.options.timeout), value.options.signal = value3.signal;
      }
      try {
        value.response = await fetch3(value.request, value.options);
      } catch (error2) {
        return value.error = error2, value.options.onRequestError && (await fn_Gl(value, value.options.onRequestError)), await fn(value);
      } finally {
        value2 && clearTimeout(value2);
      }
      if ((value.response.body || value.response._bodyInit) && !set4.has(value.response.status) && value.options.method !== "HEAD") {
        const value3 = (value.options.parseResponse ? "json" : value.options.responseType) || fn_Mx2(value.response.headers.get("content-type") || "");
        switch (value3) {
          case "json":
            {
              const value4 = await value.response.text(),
                parseResponse = value.options.parseResponse || fn_Hc;
              value.response._data = parseResponse(value4);
              break;
            }
          case "stream":
            {
              value.response._data = value.response.body || value.response._bodyInit;
              break;
            }
          default:
            value.response._data = await value.response[value3]();
        }
      }
      return value.options.onResponse && (await fn_Gl(value, value.options.onResponse)), !value.options.ignoreResponseError && value.response.status >= 400 && value.response.status < 600 ? (value.options.onResponseError && (await fn_Gl(value, value.options.onResponseError)), await fn(value)) : value.response;
    },
    fn2 = async function (arg2, arg3) {
      return (await raw(arg2, arg3))._data;
    };
  return fn2.raw = raw, fn2.native = (...arg2) => fetch3(...arg2), fn2.create = (arg2 = {}, arg3 = {}) => fn_Zw2({
    ...arg,
    ...arg3,
    defaults: {
      ...arg.defaults,
      ...arg3.defaults,
      ...arg2
    }
  }), fn2;
}

const const_Vc = function () {
  if (typeof globalThis < "u") return globalThis;
  if (typeof self < "u") return self;
  if (typeof window < "u") return window;
  if (typeof global < "u") return global;
  throw new Error("unable to locate global object");
}();

const fetch2 = const_Vc.fetch ? (...arg) => const_Vc.fetch(...arg) : () => Promise.reject(new Error("[ofetch] global.fetch is not supported!"));

const Headers2 = const_Vc.Headers;

const AbortController2 = const_Vc.AbortController;

const const_Vx = fn_Zw2({
  fetch: fetch2,
  Headers: Headers2,
  AbortController: AbortController2
});

const fn_zx = () => window?.__NUXT__?.config || {};

const fn_Eh = () => fn_zx().app;

const fn_Kx = () => fn_Eh().baseURL;

const fn_Gx2 = () => fn_Eh().buildAssetsDir;

const fn_Qx = (...arg) => fn_Yw(fn_e0(), fn_Gx2(), ...arg);

const fn_e0 = (...arg) => {
  const value = fn_Eh(),
    cdnURL = value.cdnURL || value.baseURL;
  return arg.length ? fn_Yw(cdnURL, ...arg) : cdnURL;
};

globalThis.__buildAssetsURL = fn_Qx, globalThis.__publicAssetsURL = fn_e0, globalThis.$fetch || (globalThis.$fetch = const_Vx.create({
  baseURL: fn_Kx()
})), "global" in globalThis || (globalThis.global = globalThis);

function fn_Wp(arg, arg2 = {}, arg3) {
  for (const value in arg) {
    const value2 = arg[value],
      value3 = arg3 ? `${arg3}:${value}` : value;
    typeof value2 == "object" && value2 !== null ? fn_Wp(value2, arg2, value3) : typeof value2 == "function" && (arg2[value3] = value2);
  }
  return arg2;
}

const const_Yx2 = {
  run: arg => arg()
};

const fn_Xx2 = () => const_Yx2;

const const_t0 = typeof console.createTask < "u" ? console.createTask : fn_Xx2;

function fn_Jx(arg, arg2) {
  const value = arg2.shift(),
    value2 = const_t0(value);
  return arg.reduce((total, item) => total.then(() => value2.run(() => item(...arg2))), Promise.resolve());
}

function fn_Zx2(arg, arg2) {
  const value = arg2.shift(),
    value2 = const_t0(value);
  return Promise.all(arg.map(item => value2.run(() => item(...arg2))));
}

function fn_Ru(arg, arg2) {
  for (const item of [...arg]) item(arg2);
}

let Class_eE = class {
  constructor() {
    this._hooks = {}, this._before = void 0, this._after = void 0, this._deprecatedMessages = void 0, this._deprecatedHooks = {}, this.hook = this.hook.bind(this), this.callHook = this.callHook.bind(this), this.callHookWith = this.callHookWith.bind(this);
  }
  hook(to, arg, arg2 = {}) {
    if (!to || typeof arg != "function") return () => {};
    const value = to;
    let value2;
    for (; this._deprecatedHooks[to];) value2 = this._deprecatedHooks[to], to = value2.to;
    if (value2 && !arg2.allowDeprecated) {
      let message = value2.message;
      message || (message = `${value} hook has been deprecated` + (value2.to ? `, please use ${value2.to}` : "")), this._deprecatedMessages || (this._deprecatedMessages = new Set()), this._deprecatedMessages.has(message) || (console.warn(message), this._deprecatedMessages.add(message));
    }
    if (!arg.name) try {
      Object.defineProperty(arg, "name", {
        get: () => "_" + to.replace(/\W+/g, "_") + "_hook_cb",
        configurable: !0
      });
    } catch {}
    return this._hooks[to] = this._hooks[to] || [], this._hooks[to].push(arg), () => {
      arg && (this.removeHook(to, arg), arg = void 0);
    };
  }
  hookOnce(arg, arg2) {
    let value,
      fn = (...arg3) => (typeof value == "function" && value(), value = void 0, fn = void 0, arg2(...arg3));
    return value = this.hook(arg, fn), value;
  }
  removeHook(arg, arg2) {
    if (this._hooks[arg]) {
      const value = this._hooks[arg].indexOf(arg2);
      value !== -1 && this._hooks[arg].splice(value, 1), this._hooks[arg].length === 0 && delete this._hooks[arg];
    }
  }
  deprecateHook(arg, to) {
    this._deprecatedHooks[arg] = typeof to == "string" ? {
      to
    } : to;
    const value = this._hooks[arg] || [];
    delete this._hooks[arg];
    for (const item of value) this.hook(arg, item);
  }
  deprecateHooks(arg) {
    Object.assign(this._deprecatedHooks, arg);
    for (const value in arg) this.deprecateHook(value, arg[value]);
  }
  addHooks(arg) {
    const value = fn_Wp(arg),
      value2 = Object.keys(value).map(item => this.hook(item, value[item]));
    return () => {
      for (const item of value2.splice(0, value2.length)) item();
    };
  }
  removeHooks(arg) {
    const value = fn_Wp(arg);
    for (const value2 in value) this.removeHook(value2, value[value2]);
  }
  removeAllHooks() {
    for (const value in this._hooks) delete this._hooks[value];
  }
  callHook(arg, ...arg2) {
    return arg2.unshift(arg), this.callHookWith(fn_Jx, arg, ...arg2);
  }
  callHookParallel(arg, ...arg2) {
    return arg2.unshift(arg), this.callHookWith(fn_Zx2, arg, ...arg2);
  }
  callHookWith(arg, name, ...args) {
    const value = this._before || this._after ? {
      name,
      args,
      context: {}
    } : void 0;
    this._before && fn_Ru(this._before, value);
    const value2 = arg(name in this._hooks ? [...this._hooks[name]] : [], args);
    return value2 instanceof Promise ? value2.finally(() => {
      this._after && value && fn_Ru(this._after, value);
    }) : (this._after && value && fn_Ru(this._after, value), value2);
  }
  beforeEach(arg) {
    return this._before = this._before || [], this._before.push(arg), () => {
      if (this._before !== void 0) {
        const value = this._before.indexOf(arg);
        value !== -1 && this._before.splice(value, 1);
      }
    };
  }
  afterEach(arg) {
    return this._after = this._after || [], this._after.push(arg), () => {
      if (this._after !== void 0) {
        const value = this._after.indexOf(arg);
        value !== -1 && this._after.splice(value, 1);
      }
    };
  }
};

function fn_tE() {
  return new Class_eE();
}

function fn_nE(arg = {}) {
  let value,
    value2 = !1;
  const fn = arg2 => {
    if (value && value !== arg2) throw new Error("Context conflict");
  };
  let value3;
  if (arg.asyncContext) {
    const AsyncLocalStorage = arg.AsyncLocalStorage || globalThis.AsyncLocalStorage;
    AsyncLocalStorage ? value3 = new AsyncLocalStorage() : console.warn("[unctx] `AsyncLocalStorage` is not provided.");
  }
  const fn2 = () => {
    if (value3) {
      const store = value3.getStore();
      if (store !== void 0) return store;
    }
    return value;
  };
  return {
    use: () => {
      const value4 = fn2();
      if (value4 === void 0) throw new Error("Context is not available");
      return value4;
    },
    tryUse: () => fn2(),
    set: (arg2, arg3) => {
      arg3 || fn(arg2), value = arg2, value2 = !0;
    },
    unset: () => {
      value = void 0, value2 = !1;
    },
    call: (arg2, arg3) => {
      fn(arg2), value = arg2;
      try {
        return value3 ? value3.run(arg2, arg3) : arg3();
      } finally {
        value2 || (value = void 0);
      }
    },
    async callAsync(arg2, arg3) {
      value = arg2;
      const fn3 = () => {
          value = arg2;
        },
        fn4 = () => value === arg2 ? fn3 : void 0;
      const_zp.add(fn4);
      try {
        const value4 = value3 ? value3.run(arg2, arg3) : arg3();
        return value2 || (value = void 0), await value4;
      } finally {
        const_zp.delete(fn4);
      }
    }
  };
}

function fn_oE(arg = {}) {
  const value = {};
  return {
    get(arg2, arg3 = {}) {
      return value[arg2] || (value[arg2] = fn_nE({
        ...arg,
        ...arg3
      })), value[arg2];
    }
  };
}

const const_Wc = typeof globalThis < "u" ? globalThis : typeof self < "u" ? self : typeof global < "u" ? global : typeof window < "u" ? window : {};

const unctxText = "__unctx__";

const const_sE = const_Wc[unctxText] || (const_Wc[unctxText] = fn_oE());

const fn_aE = (arg, arg2 = {}) => const_sE.get(arg, arg2);

const unctxAsyncHandlersText = "__unctx_async_handlers__";

const const_zp = const_Wc[unctxAsyncHandlersText] || (const_Wc[unctxAsyncHandlersText] = new Set());

export function fn_Br(arg) {
  const list = [];
  for (const item of const_zp) {
    const value2 = item();
    value2 && list.push(value2);
  }
  const fn = () => {
    for (const item of list) item();
  };
  let value = arg();
  return value && typeof value == "object" && "catch" in value && (value = value.catch(error2 => {
    throw fn(), error2;
  })), [value, fn];
}

export const const_Dg = !1;

export const const_Lg = !1;

export const const_iE = !1;

export const const_m2e = {
  componentName: "NuxtLink",
  prefetch: !0,
  prefetchOn: {
    visibility: !0
  }
};

const const_rE = null;

export const nuxtText = "#__nuxt";

const nuxtAppText = "nuxt-app";

const vitePreloadErrorKey = "vite:preloadError";

function fn_o0(arg = nuxtAppText) {
  return fn_aE(arg, {
    asyncContext: !1
  });
}

const nuxtPluginText = "__nuxt_plugin";

export function fn_uE(arg) {
  let count = 0;
  const value = {
    _id: arg.id || nuxtAppText || "nuxt-app",
    _scope: effectScope(),
    provide: void 0,
    globalName: "nuxt",
    versions: {
      get nuxt() {
        return "3.21.2";
      },
      get vue() {
        return value.vueApp.version;
      }
    },
    payload: shallowReactive({
      ...(arg.ssrContext?.payload || {}),
      data: shallowReactive({}),
      state: reactive({}),
      once: new Set(),
      _errors: shallowReactive({})
    }),
    static: {
      data: {}
    },
    runWithContext(arg2) {
      return value._scope.active && !getCurrentScope() ? value._scope.run(() => fn_Mg(value, arg2)) : fn_Mg(value, arg2);
    },
    isHydrating: !0,
    deferHydration() {
      if (!value.isHydrating) return () => {};
      count++;
      let value2 = !1;
      return () => {
        if (!value2 && (value2 = !0, count--, count === 0)) return value.isHydrating = !1, value.callHook("app:suspense:resolve");
      };
    },
    _asyncDataPromises: {},
    _asyncData: shallowReactive({}),
    _payloadRevivers: {},
    ...arg
  };
  {
    const __NUXT__ = window.__NUXT__;
    if (__NUXT__) for (const value2 in __NUXT__) switch (value2) {
      case "data":
      case "state":
      case "_errors":
        Object.assign(value.payload[value2], __NUXT__[value2]);
        break;
      default:
        value.payload[value2] = __NUXT__[value2];
    }
  }
  value.hooks = fn_tE(), value.hook = value.hooks.hook, value.callHook = value.hooks.callHook, value.provide = (arg2, arg3) => {
    const value2 = "$" + arg2;
    fn_Ql(value, value2, arg3), fn_Ql(value.vueApp.config.globalProperties, value2, arg3);
  }, fn_Ql(value.vueApp, "$nuxt", value), fn_Ql(value.vueApp.config.globalProperties, "$nuxt", value);
  {
    window.addEventListener(vitePreloadErrorKey, event => {
      value.callHook("app:chunkError", {
        error: event.payload
      }), event.payload.message.includes("Unable to preload CSS") && event.preventDefault();
    }), window.useNuxtApp ||= fn_un;
    const value2 = value.hook("app:error", (...arg2) => {
      console.error("[nuxt] error caught during app initialization", ...arg2);
    });
    value.hook("app:mounted", value2);
  }
  const config3 = value.payload.config;
  return value.provide("config", config3), value;
}

function fn_pE(arg, arg2) {
  arg2.hooks && arg.hooks.addHooks(arg2.hooks);
}

async function fn_fE(arg, arg2) {
  if (typeof arg2 == "function") {
    const {
      provide: provide2
    } = (await arg.runWithContext(() => arg2(arg))) || {};
    if (provide2 && typeof provide2 == "object") for (const value in provide2) arg.provide(value, provide2[value]);
  }
}

export async function fn_hE(arg, arg2) {
  const set25 = new Set(),
    list = [],
    list2 = [];
  let value,
    count = 0;
  async function fn(arg3) {
    const value2 = arg3.dependsOn?.filter(arg4 => arg2.some(item => item._name === arg4) && !set25.has(arg4)) ?? [];
    if (value2.length > 0) list.push([new Set(value2), arg3]);else {
      const value3 = fn_fE(arg, arg3).then(async () => {
        arg3._name && (set25.add(arg3._name), await Promise.all(list.map(async ([arg4, arg5]) => {
          arg4.has(arg3._name) && (arg4.delete(arg3._name), arg4.size === 0 && (count++, await fn(arg5)));
        })));
      }).catch(error2 => {
        if (!arg3.parallel && !arg.payload.error) throw error2;
        value ||= error2;
      });
      arg3.parallel ? list2.push(value3) : await value3;
    }
  }
  for (const item of arg2) fn_pE(arg, item);
  for (const item of arg2) await fn(item);
  if (await Promise.all(list2), count) for (let count2 = 0; count2 < count; count2++) await Promise.all(list2);
  if (value) throw arg.payload.error || value;
}

export function fn_zn(arg) {
  if (typeof arg == "function") return arg;
  const _name = arg._name || arg.name;
  return delete arg.name, Object.assign(arg.setup || (() => {}), arg, {
    [nuxtPluginText]: !0,
    _name
  });
}

function fn_Mg(arg, arg2, arg3) {
  const fn = () => arg2();
  return fn_o0(arg._id).set(arg), arg.vueApp.runWithContext(fn);
}

function fn_s0(arg) {
  let $nuxt;
  return hasInjectionContext() && ($nuxt = getCurrentInstance()?.appContext.app.$nuxt), $nuxt ||= fn_o0(arg).tryUse(), $nuxt || null;
}

export function fn_un(arg) {
  const value = fn_s0(arg);
  if (!value) throw new Error("[nuxt] instance unavailable");
  return value;
}

export function fn_a0(arg) {
  return fn_un().$config;
}

function fn_Ql(arg, arg2, arg3) {
  Object.defineProperty(arg, arg2, {
    get: () => arg3
  });
}

function fn_Ou(arg) {
  if (arg === null || typeof arg != "object") return !1;
  const prototypeOf = Object.getPrototypeOf(arg);
  return prototypeOf !== null && prototypeOf !== Object.prototype && Object.getPrototypeOf(prototypeOf) !== null || Symbol.iterator in arg ? !1 : Symbol.toStringTag in arg ? Object.prototype.toString.call(arg) === "[object Module]" : !0;
}

function fn_Kp(arg, arg2, arg3 = ".", arg4) {
  if (!fn_Ou(arg2)) return fn_Kp(arg, {}, arg3, arg4);
  const value = {
    ...arg2
  };
  for (const item of Object.keys(arg)) {
    if (item === "__proto__" || item === "constructor") continue;
    const value2 = arg[item];
    value2 != null && (arg4 && arg4(value, item, value2, arg3) || (Array.isArray(value2) && Array.isArray(value[item]) ? value[item] = [...value2, ...value[item]] : fn_Ou(value2) && fn_Ou(value[item]) ? value[item] = fn_Kp(value2, value[item], (arg3 ? `${arg3}.` : "") + item.toString(), arg4) : value[item] = value2));
  }
  return value;
}

function fn_mE(arg) {
  return (...arg2) => arg2.reduce((total, item) => fn_Kp(total, item, "", arg), {});
}

export const const_Bd = fn_mE();

function fn_gE(arg, arg2) {
  try {
    return arg2 in arg;
  } catch {
    return !1;
  }
}

class Class_Ng extends Error {
  static __h3_error__ = !0;
  statusCode = 500;
  fatal = !1;
  unhandled = !1;
  statusMessage;
  data;
  cause;
  constructor(arg, arg2 = {}) {
    super(arg, arg2), arg2.cause && !this.cause && (this.cause = arg2.cause);
  }
  toJSON() {
    const value = {
      message: this.message,
      statusCode: fn_Gp(this.statusCode, 500)
    };
    return this.statusMessage && (value.statusMessage = fn_i0(this.statusMessage)), this.data !== void 0 && (value.data = this.data), value;
  }
}

function fn_bE(arg) {
  if (typeof arg == "string") return new Class_Ng(arg);
  if (fn_vE(arg)) return arg;
  const value = new Class_Ng(arg.message ?? arg.statusMessage ?? "", {
    cause: arg.cause || arg
  });
  if (fn_gE(arg, "stack")) try {
    Object.defineProperty(value, "stack", {
      get() {
        return arg.stack;
      }
    });
  } catch {
    try {
      value.stack = arg.stack;
    } catch {}
  }
  if (arg.data && (value.data = arg.data), arg.statusCode ? value.statusCode = fn_Gp(arg.statusCode, value.statusCode) : arg.status && (value.statusCode = fn_Gp(arg.status, value.statusCode)), arg.statusMessage ? value.statusMessage = arg.statusMessage : arg.statusText && (value.statusMessage = arg.statusText), value.statusMessage) {
    const statusMessage = value.statusMessage;
    fn_i0(value.statusMessage) !== statusMessage && console.warn("[h3] Please prefer using `message` for longer error messages instead of `statusMessage`. In the future, `statusMessage` will be sanitized by default.");
  }
  return arg.fatal !== void 0 && (value.fatal = arg.fatal), arg.unhandled !== void 0 && (value.unhandled = arg.unhandled), value;
}

function fn_vE(arg) {
  return arg?.constructor?.__h3_error__ === !0;
}

const const_yE = /[^\u0009\u0020-\u007E]/g;

function fn_i0(arg = "") {
  return arg.replace(const_yE, "");
}

function fn_Gp(int, arg = 200) {
  return !int || (typeof int == "string" && (int = Number.parseInt(int, 10)), int < 100 || int > 999) ? arg : int;
}

export const const_r0 = Symbol("layout-meta");

export const const_Ka = Symbol("route");

export const fn_bn = () => fn_un()?.$router;

export const fn_Ud = () => hasInjectionContext() ? inject(const_Ka, fn_un()._route) : fn_un()._route;

const fn__E = () => {
  try {
    if (fn_un()._processingMiddleware) return !0;
  } catch {
    return !1;
  }
  return !1;
};

export const fn_wE = (arg, arg2) => {
  arg ||= "/";
  const href = typeof arg == "string" ? arg : "path" in arg ? fn_kE(arg) : fn_bn().resolve(arg).href;
  if (arg2?.open) {
    const {
        target = "_blank",
        windowFeatures = {}
      } = arg2.open,
      list = [];
    for (const [item, item2] of Object.entries(windowFeatures)) item2 !== void 0 && list.push(`${item.toLowerCase()}=${item2}`);
    return open(href, target, list.join(", ")), Promise.resolve();
  }
  const value = fn_or(href, {
      acceptRelative: !0
    }),
    external = arg2?.external || value;
  if (external) {
    if (!arg2?.external) throw new Error("Navigating to an external URL is not allowed by default. Use `navigateTo(url, { external: true })`.");
    const {
      protocol
    } = new URL(href, window.location.href);
    if (protocol && fn_Tx(protocol)) throw new Error(`Cannot navigate to a URL with '${protocol}' protocol.`);
  }
  const value2 = fn__E();
  if (!external && value2) {
    if (arg2?.replace) {
      if (typeof arg == "string") {
        const {
          pathname,
          search,
          hash
        } = fn_xh(arg);
        return {
          path: pathname,
          ...(search && {
            query: fn_zw(search)
          }),
          ...(hash && {
            hash
          }),
          replace: !0
        };
      }
      return {
        ...arg,
        replace: !0
      };
    }
    return arg;
  }
  const value3 = fn_bn(),
    value4 = fn_un();
  if (external) return value4._scope.stop(), arg2?.replace ? location.replace(href) : location.href = href, value2 ? value4.isHydrating ? new Promise(() => {}) : !1 : Promise.resolve();
  const value5 = typeof arg == "string" ? fn_SE(arg) : arg;
  return arg2?.replace ? value3.replace(value5) : value3.push(value5);
};

export function fn_kE(arg) {
  return fn_Kw(arg.path || "", arg.query || {}) + (arg.hash || "");
}

export function fn_SE(arg) {
  const value = fn_xh(arg);
  return fn_fx(fn_hx(value.pathname)) + value.search + value.hash;
}

const nuxtErrorText = "__nuxt_error";

export const fn_Hd = () => toRef(fn_un().payload, "error");

export const fn_La = arg => {
  const value = fn_Ua(arg);
  try {
    const value2 = fn_Hd();
    fn_un().hooks.callHook("app:error", value), value2.value ||= value;
  } catch {
    throw value;
  }
  return value;
};

export const fn_CE = async (arg = {}) => {
  const value = fn_un(),
    value2 = fn_Hd();
  value.callHook("app:error:cleared", arg), arg.redirect && (await fn_bn().replace(arg.redirect)), value2.value = const_rE;
};

export const fn_c0 = arg => !!arg && typeof arg == "object" && nuxtErrorText in arg;

export const fn_Ua = arg => {
  typeof arg != "string" && arg.statusText && (arg.message ??= arg.statusText);
  const value = fn_bE(arg);
  return Object.defineProperty(value, nuxtErrorText, {
    value: !0,
    configurable: !1,
    writable: !1
  }), Object.defineProperty(value, "status", {
    get: () => value.statusCode,
    configurable: !0
  }), Object.defineProperty(value, "statusText", {
    get: () => value.statusMessage,
    configurable: !0
  }), value;
};

function fn_TE2(arg) {
  const value = fn_EE(arg),
    arrayBuffer = new ArrayBuffer(value.length),
    dataView = new DataView(arrayBuffer);
  for (let count = 0; count < arrayBuffer.byteLength; count++) dataView.setUint8(count, value.charCodeAt(count));
  return arrayBuffer;
}

const const_xE = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function fn_EE(arg) {
  arg.length % 4 === 0 && (arg = arg.replace(/==?$/, ""));
  let value = "",
    count = 0,
    count2 = 0;
  for (let count3 = 0; count3 < arg.length; count3++) count <<= 6, count |= const_xE.indexOf(arg[count3]), count2 += 6, count2 === 24 && (value += String.fromCharCode((count & 16711680) >> 16), value += String.fromCharCode((count & 65280) >> 8), value += String.fromCharCode(count & 255), count = count2 = 0);
  return count2 === 12 ? (count >>= 4, value += String.fromCharCode(count)) : count2 === 18 && (count >>= 2, value += String.fromCharCode((count & 65280) >> 8), value += String.fromCharCode(count & 255)), value;
}

const const_AE = -1;

const const_IE2 = -2;

const const_PE = -3;

const const_SE2 = -4;

const const_RE2 = -5;

const const_OE = -6;

const const_DE = -7;

function fn_LE(arg, arg2) {
  return fn_ME2(JSON.parse(arg), arg2);
}

function fn_ME2(arg, arg2) {
  if (typeof arg == "number") return fn(arg, !0);
  if (!Array.isArray(arg) || arg.length === 0) throw new Error("Invalid input");
  const value = arg,
    value2 = Array(value.length);
  let set25 = null;
  function fn(arg3, arg4 = !1) {
    if (arg3 === const_AE) return;
    if (arg3 === const_PE) return NaN;
    if (arg3 === const_SE2) return 1 / 0;
    if (arg3 === const_RE2) return -1 / 0;
    if (arg3 === const_OE) return -0;
    if (arg4 || typeof arg3 != "number") throw new Error("Invalid input");
    if (arg3 in value2) return value2[arg3];
    const value3 = value[arg3];
    if (!value3 || typeof value3 != "object") value2[arg3] = value3;else if (Array.isArray(value3)) {
      if (typeof value3[0] == "string") {
        const value4 = value3[0],
          value5 = arg2 && Object.hasOwn(arg2, value4) ? arg2[value4] : void 0;
        if (value5) {
          let value6 = value3[1];
          if (typeof value6 != "number" && (value6 = value.push(value3[1]) - 1), set25 ??= new Set(), set25.has(value6)) throw new Error("Invalid circular reference");
          return set25.add(value6), value2[arg3] = value5(fn(value6)), set25.delete(value6), value2[arg3];
        }
        switch (value4) {
          case "Date":
            value2[arg3] = new Date(value3[1]);
            break;
          case "Set":
            const set26 = new Set();
            value2[arg3] = set26;
            for (let count = 1; count < value3.length; count += 1) set26.add(fn(value3[count]));
            break;
          case "Map":
            const map5 = new Map();
            value2[arg3] = map5;
            for (let count = 1; count < value3.length; count += 2) map5.set(fn(value3[count]), fn(value3[count + 1]));
            break;
          case "RegExp":
            value2[arg3] = new RegExp(value3[1], value3[2]);
            break;
          case "Object":
            const value6 = Object(value3[1]);
            if (Object.hasOwn(value6, "__proto__")) throw new Error("Cannot parse an object with a `__proto__` property");
            value2[arg3] = value6;
            break;
          case "BigInt":
            value2[arg3] = BigInt(value3[1]);
            break;
          case "null":
            const value7 = Object.create(null);
            value2[arg3] = value7;
            for (let count = 1; count < value3.length; count += 2) {
              if (value3[count] === "__proto__") throw new Error("Cannot parse an object with a `__proto__` property");
              value7[value3[count]] = fn(value3[count + 1]);
            }
            break;
          case "Int8Array":
          case "Uint8Array":
          case "Uint8ClampedArray":
          case "Int16Array":
          case "Uint16Array":
          case "Int32Array":
          case "Uint32Array":
          case "Float32Array":
          case "Float64Array":
          case "BigInt64Array":
          case "BigUint64Array":
            {
              if (value[value3[1]][0] !== "ArrayBuffer") throw new Error("Invalid data");
              const value8 = globalThis[value4],
                value9 = fn(value3[1]),
                value10 = new value8(value9);
              value2[arg3] = value3[2] !== void 0 ? value10.subarray(value3[2], value3[3]) : value10;
              break;
            }
          case "ArrayBuffer":
            {
              const value8 = value3[1];
              if (typeof value8 != "string") throw new Error("Invalid ArrayBuffer encoding");
              const value9 = fn_TE2(value8);
              value2[arg3] = value9;
              break;
            }
          case "Temporal.Duration":
          case "Temporal.Instant":
          case "Temporal.PlainDate":
          case "Temporal.PlainTime":
          case "Temporal.PlainDateTime":
          case "Temporal.PlainMonthDay":
          case "Temporal.PlainYearMonth":
          case "Temporal.ZonedDateTime":
            {
              const value8 = value4.slice(9);
              value2[arg3] = Temporal[value8].from(value3[1]);
              break;
            }
          case "URL":
            {
              const uRL = new URL(value3[1]);
              value2[arg3] = uRL;
              break;
            }
          case "URLSearchParams":
            {
              const uRLSearchParams = new URLSearchParams(value3[1]);
              value2[arg3] = uRLSearchParams;
              break;
            }
          default:
            throw new Error(`Unknown type ${value4}`);
        }
      } else if (value3[0] === const_DE) {
        const value4 = value3[1];
        if (!Number.isInteger(value4) || value4 < 0) throw new Error("Invalid input");
        const array = new Array(value4);
        value2[arg3] = array;
        for (let count = 2; count < value3.length; count += 2) {
          const value5 = value3[count];
          if (!Number.isInteger(value5) || value5 < 0 || value5 >= value4) throw new Error("Invalid input");
          array[value5] = fn(value3[count + 1]);
        }
      } else {
        const array = new Array(value3.length);
        value2[arg3] = array;
        for (let count = 0; count < value3.length; count += 1) {
          const value4 = value3[count];
          value4 !== const_IE2 && (array[count] = fn(value4));
        }
      }
    } else {
      const value4 = {};
      value2[arg3] = value4;
      for (const item of Object.keys(value3)) {
        if (item === "__proto__") throw new Error("Cannot parse an object with a `__proto__` property");
        const value5 = value3[item];
        value4[item] = fn(value5);
      }
    }
    return value2[arg3];
  }
  return fn(0);
}

const set5 = new Set(["link", "style", "script", "noscript"]);

const set6 = new Set(["title", "titleTemplate", "script", "style", "noscript"]);

const set7 = new Set(["base", "meta", "link", "style", "script", "noscript"]);

const set8 = new Set(["title", "base", "htmlAttrs", "bodyAttrs", "meta", "link", "style", "script", "noscript"]);

const set9 = new Set(["base", "title", "titleTemplate", "bodyAttrs", "htmlAttrs", "templateParams"]);

const set10 = new Set(["key", "tagPosition", "tagPriority", "tagDuplicateStrategy", "innerHTML", "textContent", "processTemplateParams"]);

const set11 = new Set(["templateParams", "htmlAttrs", "bodyAttrs"]);

const set12 = new Set(["theme-color", "google-site-verification", "og", "article", "book", "profile", "twitter", "author"]);

function fn_Yp(arg, arg2 = {}, arg3) {
  for (const value in arg) {
    const value2 = arg[value],
      value3 = arg3 ? `${arg3}:${value}` : value;
    typeof value2 == "object" && value2 !== null ? fn_Yp(value2, arg2, value3) : typeof value2 == "function" && (arg2[value3] = value2);
  }
  return arg2;
}

const const_d0 = (() => {
  if (console.createTask) return console.createTask;
  const value = {
    run: arg => arg()
  };
  return () => value;
})();

function fn_u0(arg, arg2, arg3, arg4) {
  for (let value = arg3; value < arg.length; value += 1) try {
    const value2 = arg4 ? arg4.run(() => arg[value](...arg2)) : arg[value](...arg2);
    if (value2 instanceof Promise) return value2.then(() => fn_u0(arg, arg2, value + 1, arg4));
  } catch (error2) {
    return Promise.reject(error2);
  }
}

function fn_VE2(arg, arg2, arg3) {
  if (arg.length > 0) return fn_u0(arg, arg2, 0, const_d0(arg3));
}

function fn_WE2(arg, arg2, arg3) {
  if (arg.length > 0) {
    const value = const_d0(arg3);
    return Promise.all(arg.map(item => value.run(() => item(...arg2))));
  }
}

function fn_Du(arg, arg2) {
  for (const item of [...arg]) item(arg2);
}

var Class_zE = class {
  _hooks;
  _before;
  _after;
  _deprecatedHooks;
  _deprecatedMessages;
  constructor() {
    this._hooks = {}, this._before = void 0, this._after = void 0, this._deprecatedMessages = void 0, this._deprecatedHooks = {}, this.hook = this.hook.bind(this), this.callHook = this.callHook.bind(this), this.callHookWith = this.callHookWith.bind(this);
  }
  hook(to, arg, arg2 = {}) {
    if (!to || typeof arg != "function") return () => {};
    const value = to;
    let value2;
    for (; this._deprecatedHooks[to];) value2 = this._deprecatedHooks[to], to = value2.to;
    if (value2 && !arg2.allowDeprecated) {
      let message = value2.message;
      message || (message = `${value} hook has been deprecated` + (value2.to ? `, please use ${value2.to}` : "")), this._deprecatedMessages || (this._deprecatedMessages = new Set()), this._deprecatedMessages.has(message) || (console.warn(message), this._deprecatedMessages.add(message));
    }
    if (!arg.name) try {
      Object.defineProperty(arg, "name", {
        get: () => "_" + to.replace(/\W+/g, "_") + "_hook_cb",
        configurable: !0
      });
    } catch {}
    return this._hooks[to] = this._hooks[to] || [], this._hooks[to].push(arg), () => {
      arg && (this.removeHook(to, arg), arg = void 0);
    };
  }
  hookOnce(arg, arg2) {
    let value,
      fn = (...arg3) => (typeof value == "function" && value(), value = void 0, fn = void 0, arg2(...arg3));
    return value = this.hook(arg, fn), value;
  }
  removeHook(arg, arg2) {
    const value = this._hooks[arg];
    if (value) {
      const value2 = value.indexOf(arg2);
      value2 !== -1 && value.splice(value2, 1), value.length === 0 && (this._hooks[arg] = void 0);
    }
  }
  clearHook(arg) {
    this._hooks[arg] = void 0;
  }
  deprecateHook(arg, to) {
    this._deprecatedHooks[arg] = typeof to == "string" ? {
      to
    } : to;
    const value = this._hooks[arg] || [];
    this._hooks[arg] = void 0;
    for (const item of value) this.hook(arg, item);
  }
  deprecateHooks(arg) {
    for (const value in arg) this.deprecateHook(value, arg[value]);
  }
  addHooks(arg) {
    const value = fn_Yp(arg),
      value2 = Object.keys(value).map(item => this.hook(item, value[item]));
    return () => {
      for (const item of value2) item();
      value2.length = 0;
    };
  }
  removeHooks(arg) {
    const value = fn_Yp(arg);
    for (const value2 in value) this.removeHook(value2, value[value2]);
  }
  removeAllHooks() {
    this._hooks = {};
  }
  callHook(arg, ...arg2) {
    return this.callHookWith(fn_VE2, arg, arg2);
  }
  callHookParallel(arg, ...arg2) {
    return this.callHookWith(fn_WE2, arg, arg2);
  }
  callHookWith(arg, name, args) {
    const value = this._before || this._after ? {
      name,
      args,
      context: {}
    } : void 0;
    this._before && fn_Du(this._before, value);
    const value2 = arg(this._hooks[name] ? [...this._hooks[name]] : [], args, name);
    return value2 instanceof Promise ? value2.finally(() => {
      this._after && value && fn_Du(this._after, value);
    }) : (this._after && value && fn_Du(this._after, value), value2);
  }
  beforeEach(arg) {
    return this._before = this._before || [], this._before.push(arg), () => {
      if (this._before !== void 0) {
        const value = this._before.indexOf(arg);
        value !== -1 && this._before.splice(value, 1);
      }
    };
  }
  afterEach(arg) {
    return this._after = this._after || [], this._after.push(arg), () => {
      if (this._after !== void 0) {
        const value = this._after.indexOf(arg);
        value !== -1 && this._after.splice(value, 1);
      }
    };
  }
};

function fn_KE2() {
  return new Class_zE();
}

const const_GE = ["name", "property", "http-equiv"];

const set13 = new Set(["viewport", "description", "keywords", "robots"]);

function fn_p0(arg) {
  const value = arg.split(":");
  return value.length ? set12.has(value[1]) : !1;
}

function fn_Xp(arg) {
  const {
    props,
    tag
  } = arg;
  if (set9.has(tag)) return tag;
  if (tag === "link" && props.rel === "canonical") return "canonical";
  if (tag === "link" && props.rel === "alternate") {
    const hreflang = props.hreflang || props.type;
    if (hreflang) return `alternate:${hreflang}`;
  }
  if (props.charset) return "charset";
  if (arg.tag === "meta") {
    for (const item of const_GE) if (props[item] !== void 0) {
      const value = props[item],
        value2 = value && typeof value == "string" && value.includes(":"),
        value3 = value && set13.has(value),
        value4 = !(value2 || value3) && arg.key ? `:key:${arg.key}` : "";
      return `${tag}:${value}${value4}`;
    }
  }
  if (arg.key) return `${tag}:key:${arg.key}`;
  if (props.id) return `${tag}:id:${props.id}`;
  if (tag === "link" && props.rel === "alternate") return `alternate:${props.href || ""}`;
  if (set6.has(tag)) {
    const textContent = arg.textContent || arg.innerHTML;
    if (textContent) return `${tag}:content:${textContent}`;
  }
}

function fn_f0(arg) {
  const _h = arg._h || arg._d;
  return _h || arg.textContent || arg.innerHTML || `${arg.tag}:${Object.entries(arg.props).map(([arg2, arg3]) => `${arg2}:${String(arg3)}`).join(",")}`;
}

function fn_zc(arg, arg2, arg3) {
  typeof arg == "function" && (!arg3 || arg3 !== "titleTemplate" && !(arg3[0] === "o" && arg3[1] === "n")) && (arg = arg());
  const value = arg2 ? arg2(arg3, arg) : arg;
  if (Array.isArray(value)) return value.map(item => fn_zc(item, arg2));
  if (value?.constructor === Object) {
    const value2 = {};
    for (const item of Object.keys(value)) value2[item] = fn_zc(value[item], arg2, item);
    return value2;
  }
  return value;
}

function fn_YE(arg, arg2) {
  const value = arg === "style" ? new Map() : new Set();
  function fn(arg3) {
    if (arg3 == null || arg3 === void 0) return;
    const value2 = String(arg3).trim();
    if (value2) if (arg === "style") {
      const [value3, ...value4] = value2.split(":").map(item => item ? item.trim() : "");
      value3 && value4.length && value.set(value3, value4.join(":"));
    } else value2.split(" ").filter(Boolean).forEach(item => value.add(item));
  }
  return typeof arg2 == "string" ? arg === "style" ? arg2.split(";").forEach(fn) : fn(arg2) : Array.isArray(arg2) ? arg2.forEach(item => fn(item)) : arg2 && typeof arg2 == "object" && Object.entries(arg2).forEach(([arg3, arg4]) => {
    arg4 && arg4 !== "false" && (arg === "style" ? value.set(String(arg3).trim(), String(arg4)) : fn(arg3));
  }), value;
}

function fn_h0(arg, props) {
  if (arg.props = arg.props || {}, !props) return arg;
  if (arg.tag === "templateParams") return arg.props = props, arg;
  const value = set7.has(arg.tag) || arg.tag === "htmlAttrs" || arg.tag === "bodyAttrs";
  return Object.entries(props).forEach(([arg2, arg3]) => {
    if (arg2 === "__proto__" || arg2 === "constructor" || arg2 === "prototype") return;
    if (arg3 === null) {
      arg.props[arg2] = null;
      return;
    }
    if (arg2 === "class" || arg2 === "style") {
      arg.props[arg2] = fn_YE(arg2, arg3);
      return;
    }
    if (set10.has(arg2)) {
      if ((arg2 === "textContent" || arg2 === "innerHTML") && typeof arg3 == "object") {
        let type = props.type;
        if (props.type || (type = "application/json"), !type?.endsWith("json") && type !== "speculationrules") return;
        props.type = type, arg.props.type = type, arg[arg2] = JSON.stringify(arg3);
      } else arg[arg2] = arg3;
      return;
    }
    const value2 = arg2.startsWith("data-"),
      value3 = value && !value2 ? arg2.toLowerCase() : arg2,
      value4 = String(arg3),
      value5 = arg.tag === "meta" && value3 === "content";
    value4 === "true" || value4 === "" ? arg.props[value3] = value2 || value5 ? value4 : !0 : !arg3 && value2 && value4 === "false" ? arg.props[value3] = "false" : arg3 !== void 0 && (arg.props[value3] = arg3);
  }), arg;
}

function fn_XE(tag, arg) {
  const value = typeof arg == "object" && typeof arg != "function" ? arg : {
      [tag === "script" || tag === "noscript" || tag === "style" ? "innerHTML" : "textContent"]: arg
    },
    value2 = fn_h0({
      tag,
      props: {}
    }, value);
  return value2.key && set5.has(value2.tag) && (value2.props["data-hid"] = value2._h = value2.key), value2.tag === "script" && typeof value2.innerHTML == "object" && (value2.innerHTML = JSON.stringify(value2.innerHTML), value2.props.type = value2.props.type || "application/json"), Array.isArray(value2.props.content) ? value2.props.content.map(content => ({
    ...value2,
    props: {
      ...value2.props,
      content
    }
  })) : value2;
}

function fn_JE(arg, arg2) {
  if (!arg) return [];
  typeof arg == "function" && (arg = arg());
  const fn = (arg3, arg4) => {
    for (let count = 0; count < arg2.length; count++) arg4 = arg2[count](arg3, arg4);
    return arg4;
  };
  arg = fn(void 0, arg);
  const list = [];
  return arg = fn_zc(arg, fn), Object.entries(arg || {}).forEach(([arg3, arg4]) => {
    if (arg4 !== void 0) for (const item of Array.isArray(arg4) ? arg4 : [arg4]) list.push(fn_XE(arg3, item));
  }), list.flat();
}

const fn_Jp = (arg, arg2) => arg._w === arg2._w ? arg._p - arg2._p : arg._w - arg2._w;

const const_Fg = {
  base: -10,
  title: 10
};

const const_ZE = {
  critical: -8,
  high: -1,
  low: 2
};

const const_jg = {
  meta: {
    "content-security-policy": -30,
    charset: -20,
    viewport: -15
  },
  link: {
    preconnect: 20,
    stylesheet: 60,
    preload: 70,
    modulepreload: 70,
    prefetch: 90,
    "dns-prefetch": 90,
    prerender: 90
  },
  script: {
    async: 30,
    defer: 80,
    sync: 50
  },
  style: {
    imported: 40,
    sync: 60
  }
};

const const_eA = /@import/;

const fn_gr = arg => arg === "" || arg === !0;

function fn_tA(arg, arg2) {
  if (typeof arg2.tagPriority == "number") return arg2.tagPriority;
  let defer = 100;
  const value = const_ZE[arg2.tagPriority] || 0,
    value2 = arg.resolvedOptions.disableCapoSorting ? {
      link: {},
      script: {},
      style: {}
    } : const_jg;
  if (arg2.tag in const_Fg) defer = const_Fg[arg2.tag];else if (arg2.tag === "meta") {
    const value3 = arg2.props["http-equiv"] === "content-security-policy" ? "content-security-policy" : arg2.props.charset ? "charset" : arg2.props.name === "viewport" ? "viewport" : null;
    value3 && (defer = const_jg.meta[value3]);
  } else if (arg2.tag === "link" && arg2.props.rel) defer = value2.link[arg2.props.rel];else if (arg2.tag === "script") {
    const value3 = String(arg2.props.type);
    fn_gr(arg2.props.async) ? defer = value2.script.async : arg2.props.src && !fn_gr(arg2.props.defer) && !fn_gr(arg2.props.async) && value3 !== "module" && !value3.endsWith("json") || arg2.innerHTML && !value3.endsWith("json") ? defer = value2.script.sync : (fn_gr(arg2.props.defer) && arg2.props.src && !fn_gr(arg2.props.async) || value3 === "module") && (defer = value2.script.defer);
  } else arg2.tag === "style" && (defer = arg2.innerHTML && const_eA.test(arg2.innerHTML) ? value2.style.imported : value2.style.sync);
  return (defer || 100) + value;
}

function fn_Bg(arg, arg2) {
  const value = typeof arg2 == "function" ? arg2(arg) : arg2,
    value2 = value.key || String(arg.plugins.size + 1);
  arg.plugins.get(value2) || (arg.plugins.set(value2, value), arg.hooks.addHooks(value.hooks || {}));
}

function fn_nA(resolvedOptions = {}) {
  const hooks = fn_KE2();
  hooks.addHooks(resolvedOptions.hooks || {});
  const ssr = !resolvedOptions.document,
    map5 = new Map(),
    map6 = new Map(),
    set25 = new Set(),
    value = {
      _entryCount: 1,
      plugins: map6,
      dirty: !1,
      resolvedOptions,
      hooks,
      ssr,
      entries: map5,
      headEntries() {
        return [...map5.values()];
      },
      use: arg => fn_Bg(value, arg),
      push(input, arg) {
        const options3 = {
          ...(arg || {})
        };
        delete options3.head;
        const _index = options3._index ?? value._entryCount++,
          value2 = {
            _i: _index,
            input,
            options: options3
          },
          value3 = {
            _poll(arg2 = !1) {
              value.dirty = !0, !arg2 && set25.add(_index), hooks.callHook("entries:updated", value);
            },
            dispose() {
              map5.delete(_index) && value.invalidate();
            },
            patch(input2) {
              (!options3.mode || options3.mode === "server" && ssr || options3.mode === "client" && !ssr) && (value2.input = input2, map5.set(_index, value2), value3._poll());
            }
          };
        return value3.patch(input), value3;
      },
      async resolveTags() {
        const value2 = {
          tagMap: new Map(),
          tags: [],
          entries: [...value.entries.values()]
        };
        for (await hooks.callHook("entries:resolve", value2); set25.size;) {
          const value6 = set25.values().next().value;
          set25.delete(value6);
          const entry2 = map5.get(value6);
          if (entry2) {
            const value7 = {
              tags: fn_JE(entry2.input, resolvedOptions.propResolvers || []).map(item => Object.assign(item, entry2.options)),
              entry: entry2
            };
            await hooks.callHook("entries:normalize", value7), entry2._tags = value7.tags.map((tag, index) => (tag._w = fn_tA(value, tag), tag._p = (entry2._i << 10) + index, tag._d = fn_Xp(tag), tag._d || (tag._h = fn_f0(tag)), tag));
          }
        }
        let value3 = !1;
        value2.entries.flatMap(entry2 => (entry2._tags || []).map(_tag => ({
          ..._tag,
          props: {
            ..._tag.props
          }
        }))).sort(fn_Jp).reduce((total, item) => {
          const _d = item._d || item._h;
          if (!total.has(_d)) return total.set(_d, item);
          const value6 = total.get(_d);
          if ((item?.tagDuplicateStrategy || (set11.has(item.tag) ? "merge" : null) || (item.key && item.key === value6.key ? "merge" : null)) === "merge") {
            const props = {
              ...value6.props
            };
            Object.entries(item.props).forEach(([arg, arg2]) => props[arg] = arg === "style" ? new Map([...(value6.props.style || new Map()), ...arg2]) : arg === "class" ? new Set([...(value6.props.class || new Set()), ...arg2]) : arg2), total.set(_d, {
              ...item,
              props
            });
          } else item._p >> 10 === value6._p >> 10 && item.tag === "meta" && fn_p0(_d) ? (total.set(_d, Object.assign([...(Array.isArray(value6) ? value6 : [value6]), item], item)), value3 = !0) : (item._w === value6._w ? item._p > value6._p : item?._w < value6?._w) && total.set(_d, item);
          return total;
        }, value2.tagMap);
        const value4 = value2.tagMap.get("title"),
          value5 = value2.tagMap.get("titleTemplate");
        if (value._title = value4?.textContent, value5) {
          const textContent = value5?.textContent;
          if (value._titleTemplate = textContent, textContent) {
            let textContent2 = typeof textContent == "function" ? textContent(value4?.textContent) : textContent;
            typeof textContent2 == "string" && !value.plugins.has("template-params") && (textContent2 = textContent2.replace("%s", value4?.textContent || "")), value4 ? textContent2 === null ? value2.tagMap.delete("title") : value2.tagMap.set("title", {
              ...value4,
              textContent: textContent2
            }) : (value5.tag = "title", value5.textContent = textContent2);
          }
        }
        value2.tags = Array.from(value2.tagMap.values()), value3 && (value2.tags = value2.tags.flat().sort(fn_Jp)), await hooks.callHook("tags:beforeResolve", value2), await hooks.callHook("tags:resolve", value2), await hooks.callHook("tags:afterResolve", value2);
        const list = [];
        for (const tag of value2.tags) {
          const {
            innerHTML,
            tag: tag2,
            props
          } = tag;
          if (set8.has(tag2) && !(Object.keys(props).length === 0 && !tag.innerHTML && !tag.textContent) && !(tag2 === "meta" && !props.content && !props["http-equiv"] && !props.charset)) {
            if (tag2 === "script" && innerHTML) {
              if (String(props.type).endsWith("json")) {
                const value6 = typeof innerHTML == "string" ? innerHTML : JSON.stringify(innerHTML);
                tag.innerHTML = value6.replace(/</g, "\\u003C");
              } else typeof innerHTML == "string" && (tag.innerHTML = innerHTML.replace(new RegExp(`</${tag2}`, "g"), `<\\/${tag2}`));
              tag._d = fn_Xp(tag);
            }
            list.push(tag);
          }
        }
        return list;
      },
      invalidate() {
        for (const item of map5.values()) set25.add(item._i);
        value.dirty = !0, hooks.callHook("entries:updated", value);
      }
    };
  return (resolvedOptions?.plugins || []).forEach(plugin => fn_Bg(value, plugin)), value.hooks.callHook("init", value), resolvedOptions.init?.forEach(arg => arg && value.push(arg)), value;
}

const separatorText = "%separator";

function fn_oA(arg, arg2, arg3 = !1) {
  let pageTitle;
  if (arg2 === "s" || arg2 === "pageTitle") pageTitle = arg.pageTitle;else if (arg2.includes(".")) {
    const value = arg2.indexOf(".");
    pageTitle = arg[arg2.substring(0, value)]?.[arg2.substring(value + 1)];
  } else pageTitle = arg[arg2];
  if (pageTitle !== void 0) return arg3 ? (pageTitle || "").replace(/\\/g, "\\\\").replace(/</g, "\\u003C").replace(/"/g, '\\"') : pageTitle || "";
}

function fn_Yl(arg, arg2, arg3, arg4 = !1) {
  if (typeof arg != "string" || !arg.includes("%")) return arg;
  let value = arg;
  try {
    value = decodeURI(arg);
  } catch {}
  const value2 = value.match(/%\w+(?:\.\w+)?/g);
  if (!value2) return arg;
  const value3 = arg.includes(separatorText);
  return arg = arg.replace(/%\w+(?:\.\w+)?/g, arg5 => {
    if (arg5 === separatorText || !value2.includes(arg5)) return arg5;
    const value4 = fn_oA(arg2, arg5.slice(1), arg4);
    return value4 !== void 0 ? value4 : arg5;
  }).trim(), value3 && (arg = arg.split(separatorText).map(item => item.trim()).filter(item => item !== "").join(arg3 ? ` ${arg3} ` : " ")), arg;
}

const fn_Ug = arg => arg.includes(":key") ? arg : arg.split(":").join(":key:");

const const_sA = {
  key: "aliasSorting",
  hooks: {
    "tags:resolve": arg => {
      let value = !1;
      for (const tag of arg.tags) {
        const tagPriority = tag.tagPriority;
        if (!tagPriority) continue;
        const value2 = String(tagPriority);
        if (value2.startsWith("before:")) {
          const value3 = fn_Ug(value2.slice(7)),
            value4 = arg.tagMap.get(value3);
          value4 && (typeof value4.tagPriority == "number" && (tag.tagPriority = value4.tagPriority), tag._p = value4._p - 1, value = !0);
        } else if (value2.startsWith("after:")) {
          const value3 = fn_Ug(value2.slice(6)),
            value4 = arg.tagMap.get(value3);
          value4 && (typeof value4.tagPriority == "number" && (tag.tagPriority = value4.tagPriority), tag._p = value4._p + 1, value = !0);
        }
      }
      value && (arg.tags = arg.tags.sort(fn_Jp));
    }
  }
};

const const_aA = {
  key: "deprecations",
  hooks: {
    "entries:normalize": ({
      tags
    }) => {
      for (const tag of tags) tag.props.children && (tag.innerHTML = tag.props.children, delete tag.props.children), tag.props.hid && (tag.key = tag.props.hid, delete tag.props.hid), tag.props.vmid && (tag.key = tag.props.vmid, delete tag.props.vmid), tag.props.body && (tag.tagPosition = "bodyClose", delete tag.props.body);
    }
  }
};

async function fn_Zp(arg) {
  if (typeof arg == "function") return arg;
  if (arg instanceof Promise) return await arg;
  if (Array.isArray(arg)) return await Promise.all(arg.map(item => fn_Zp(item)));
  if (arg?.constructor === Object) {
    const value = {};
    for (const item of Object.keys(arg)) value[item] = await fn_Zp(arg[item]);
    return value;
  }
  return arg;
}

const const_iA = {
  key: "promises",
  hooks: {
    "entries:resolve": async arg => {
      const list = [];
      for (const value in arg.entries) arg.entries[value]._promisesProcessed || list.push(fn_Zp(arg.entries[value].input).then(input => {
        arg.entries[value].input = input, arg.entries[value]._promisesProcessed = !0;
      }));
      await Promise.all(list);
    }
  }
};

const const_rA = {
  meta: "content",
  link: "href",
  htmlAttrs: "lang"
};

const const_lA = ["innerHTML", "textContent"];

const fn_cA = arg => ({
  key: "template-params",
  hooks: {
    "entries:normalize": arg2 => {
      const props = arg2.tags.filter(tag => tag.tag === "templateParams" && tag.mode === "server")?.[0]?.props || {};
      Object.keys(props).length && (arg._ssrPayload = {
        templateParams: {
          ...(arg._ssrPayload?.templateParams || {}),
          ...props
        }
      });
    },
    "tags:resolve": ({
      tagMap,
      tags
    }) => {
      const props = tagMap.get("templateParams")?.props || {},
        separator = props.separator || "|";
      delete props.separator, props.pageTitle = fn_Yl(props.pageTitle || arg._title || "", props, separator);
      for (const tag of tags) {
        if (tag.processTemplateParams === !1) continue;
        const value = const_rA[tag.tag];
        if (value && typeof tag.props[value] == "string") tag.props[value] = fn_Yl(tag.props[value], props, separator);else if (tag.processTemplateParams || tag.tag === "titleTemplate" || tag.tag === "title") for (const item of const_lA) typeof tag[item] == "string" && (tag[item] = fn_Yl(tag[item], props, separator, tag.tag === "script" && tag.props.type.endsWith("json")));
      }
      arg._templateParams = props, arg._separator = separator;
    },
    "tags:afterResolve": ({
      tagMap
    }) => {
      const value = tagMap.get("title");
      value?.textContent && value.processTemplateParams !== !1 && (value.textContent = fn_Yl(value.textContent, arg._templateParams, arg._separator));
    }
  }
});

const fn_dA = (arg, arg2) => isRef(arg2) ? toValue(arg2) : arg2;

const useheadText = "usehead";

function fn_uA2($unhead) {
  return {
    install(arg) {
      arg.config.globalProperties.$unhead = $unhead, arg.config.globalProperties.$head = $unhead, arg.provide(useheadText, $unhead);
    }
  }.install;
}

function fn_pA() {
  if (hasInjectionContext()) {
    const value = inject(useheadText);
    if (value) return value;
  }
  throw new Error("useHead() was called without provide context, ensure you call it through the setup() function.");
}

function fn_fA(arg, arg2 = {}) {
  const head = arg2.head || fn_pA();
  return head.ssr ? head.push(arg || {}, arg2) : fn_hA(head, arg, arg2);
}

function fn_hA(arg, arg2, arg3 = {}) {
  const state4 = ref(!1);
  let value;
  return watchEffect(() => {
    const value2 = state4.value ? {} : fn_zc(arg2, fn_dA);
    value ? value.patch(value2) : value = arg.push(value2, arg3);
  }), getCurrentInstance() && (onBeforeUnmount(() => {
    value.dispose();
  }), onDeactivated(() => {
    state4.value = !0;
  }), onActivated(() => {
    state4.value = !1;
  })), value;
}

function fn_mA(arg) {
  const value = arg || fn_s0();
  return value?.ssrContext?.head || value?.runWithContext(() => {
    if (hasInjectionContext()) return inject(useheadText);
  });
}

export function fn_gA(arg, arg2 = {}) {
  const head = fn_mA(arg2.nuxt);
  if (head) return fn_fA(arg, {
    head,
    ...arg2
  });
}

const fn_bA = (arg, arg2) => [];

export const fn_m0 = arg => const_Bd({}, ...fn_bA().map(item => item.data).reverse());

export function fn_g0(arg) {
  const value = typeof arg == "string" ? arg : arg.path;
  try {
    return fn_m0(value);
  } catch (error2) {
    return console.error("[nuxt] Error matching route rules.", error2), {};
  }
}

async function fn_yA(arg) {
  return null;
}

let const_Ea2 = null;

async function fn__A() {
  if (const_Ea2) return const_Ea2;
  const elementById = document.getElementById("__NUXT_DATA__");
  if (!elementById) return {};
  const value = await fn_wA(elementById.textContent || ""),
    value2 = elementById.dataset.src ? await fn_yA(elementById.dataset.src) : void 0;
  return const_Ea2 = {
    ...value,
    ...value2,
    ...window.__NUXT__
  }, const_Ea2.config?.public && (const_Ea2.config.public = reactive(const_Ea2.config.public)), const_Ea2;
}

async function fn_wA(arg) {
  return await fn_LE(arg, fn_un()._payloadRevivers);
}

function fn_kA(arg, arg2) {
  fn_un()._payloadRevivers[arg] = arg2;
}

const const_SA2 = [["NuxtError", arg => fn_Ua(arg)], ["EmptyShallowRef", arg => shallowRef(arg === "_" ? void 0 : arg === "0n" ? BigInt(0) : fn_Hc(arg))], ["EmptyRef", arg => ref(arg === "_" ? void 0 : arg === "0n" ? BigInt(0) : fn_Hc(arg))], ["ShallowRef", arg => shallowRef(arg)], ["ShallowReactive", arg => shallowReactive(arg)], ["Ref", arg => ref(arg)], ["Reactive", arg => reactive(arg)]];

export const const_CA = fn_zn({
  name: "nuxt:revive-payload:client",
  order: -30,
  async setup(arg) {
    let value, value2;
    for (const [item, item2] of const_SA2) fn_kA(item, item2);
    Object.assign(arg.payload, ([value, value2] = fn_Br(() => arg.runWithContext(fn__A)), value = await value, value2(), value)), window.__NUXT__ = arg.payload;
  }
});

async function fn_Ih(arg, arg2 = {}) {
  const document2 = arg2.document || arg.resolvedOptions.document;
  if (!document2 || !arg.dirty) return;
  const value = {
    shouldRender: !0,
    tags: []
  };
  if (await arg.hooks.callHook("dom:beforeRender", value), !!value.shouldRender) return arg._domUpdatePromise || (arg._domUpdatePromise = new Promise(async resolve => {
    const map5 = new Map(),
      promise = new Promise(resolve2 => {
        arg.resolveTags().then(result => {
          resolve2(result.map(tag => {
            const value3 = map5.get(tag._d) || 0,
              value4 = {
                tag,
                id: (value3 ? `${tag._d}:${value3}` : tag._d) || tag._h,
                shouldRender: !0
              };
            return tag._d && fn_p0(tag._d) && map5.set(tag._d, value3 + 1), value4;
          }));
        });
      });
    let _dom = arg._dom;
    if (!_dom) {
      _dom = {
        title: document2.title,
        elMap: new Map().set("htmlAttrs", document2.documentElement).set("bodyAttrs", document2.body)
      };
      for (const item of ["body", "head"]) {
        const children = document2[item]?.children;
        for (const item2 of children) {
          const lowerCase = item2.tagName.toLowerCase();
          if (!set7.has(lowerCase)) continue;
          const value3 = fn_h0({
            tag: lowerCase,
            props: {}
          }, {
            innerHTML: item2.innerHTML,
            ...(item2.getAttributeNames().reduce((total, item3) => (total[item3] = item2.getAttribute(item3), total), {}) || {})
          });
          if (value3.key = item2.getAttribute("data-hid") || void 0, value3._d = fn_Xp(value3) || fn_f0(value3), _dom.elMap.has(value3._d)) {
            let count = 1,
              _d = value3._d;
            for (; _dom.elMap.has(_d);) _d = `${value3._d}:${count++}`;
            _dom.elMap.set(_d, item2);
          } else _dom.elMap.set(value3._d, item2);
        }
      }
    }
    _dom.pendingSideEffects = {
      ..._dom.sideEffects
    }, _dom.sideEffects = {};
    function fn(arg3, arg4, arg5) {
      const value3 = `${arg3}:${arg4}`;
      _dom.sideEffects[value3] = arg5, delete _dom.pendingSideEffects[value3];
    }
    function fn2({
      id,
      $el,
      tag
    }) {
      const value3 = tag.tag.endsWith("Attrs");
      _dom.elMap.set(id, $el), value3 || (tag.textContent && tag.textContent !== $el.textContent && ($el.textContent = tag.textContent), tag.innerHTML && tag.innerHTML !== $el.innerHTML && ($el.innerHTML = tag.innerHTML), fn(id, "el", () => {
        $el?.remove(), _dom.elMap.delete(id);
      }));
      for (const value4 in tag.props) {
        if (!Object.prototype.hasOwnProperty.call(tag.props, value4)) continue;
        const value5 = tag.props[value4];
        if (value4.startsWith("on") && typeof value5 == "function") {
          const dataset = $el?.dataset;
          if (dataset && dataset[`${value4}fired`]) {
            const value7 = value4.slice(0, -5);
            value5.call($el, new Event(value7.substring(2)));
          }
          $el.getAttribute(`data-${value4}`) !== "" && ((tag.tag === "bodyAttrs" ? document2.defaultView : $el).addEventListener(value4.substring(2), value5.bind($el)), $el.setAttribute(`data-${value4}`, ""));
          continue;
        }
        const value6 = `attr:${value4}`;
        if (value4 === "class") {
          if (!value5) continue;
          for (const item of value5) value3 && fn(id, `${value6}:${item}`, () => $el.classList.remove(item)), !$el.classList.contains(item) && $el.classList.add(item);
        } else if (value4 === "style") {
          if (!value5) continue;
          for (const [item, item2] of value5) fn(id, `${value6}:${item}`, () => {
            $el.style.removeProperty(item);
          }), $el.style.setProperty(item, item2);
        } else value5 !== !1 && value5 !== null && ($el.getAttribute(value4) !== value5 && $el.setAttribute(value4, value5 === !0 ? "" : String(value5)), value3 && fn(id, value6, () => $el.removeAttribute(value4)));
      }
    }
    const list = [],
      value2 = {
        bodyClose: void 0,
        bodyOpen: void 0,
        head: void 0
      },
      renders = await promise;
    for (const render2 of renders) {
      const {
        tag,
        shouldRender,
        id
      } = render2;
      if (shouldRender) {
        if (tag.tag === "title") {
          document2.title = tag.textContent, fn("title", "", () => document2.title = _dom.title);
          continue;
        }
        render2.$el = render2.$el || _dom.elMap.get(id), render2.$el ? fn2(render2) : set7.has(tag.tag) && list.push(render2);
      }
    }
    for (const item of list) {
      const tagPosition = item.tag.tagPosition || "head";
      item.$el = document2.createElement(item.tag.tag), fn2(item), value2[tagPosition] = value2[tagPosition] || document2.createDocumentFragment(), value2[tagPosition].appendChild(item.$el);
    }
    for (const render2 of renders) await arg.hooks.callHook("dom:renderTag", render2, document2, fn);
    value2.head && document2.head.appendChild(value2.head), value2.bodyOpen && document2.body.insertBefore(value2.bodyOpen, document2.body.firstChild), value2.bodyClose && document2.body.appendChild(value2.bodyClose);
    for (const value3 in _dom.pendingSideEffects) _dom.pendingSideEffects[value3]();
    arg._dom = _dom, await arg.hooks.callHook("dom:rendered", {
      renders
    }), resolve();
  }).finally(() => {
    arg._domUpdatePromise = void 0, arg.dirty = !1;
  })), arg._domUpdatePromise;
}

function fn_TA2(arg = {}) {
  const render2 = arg.domOptions?.render || fn_Ih;
  arg.document = arg.document || (typeof window < "u" ? document : void 0);
  const innerHTML = arg.document?.head.querySelector('script[id="unhead:payload"]')?.innerHTML || !1;
  return fn_nA({
    ...arg,
    plugins: [...(arg.plugins || []), {
      key: "client",
      hooks: {
        "entries:updated": render2
      }
    }],
    init: [innerHTML ? JSON.parse(innerHTML) : !1, ...(arg.init || [])]
  });
}

function fn_xA(arg, arg2) {
  let count = 0;
  return () => {
    const value = ++count;
    arg2(() => {
      count === value && arg();
    });
  };
}

function fn_EA(arg = {}) {
  const value = fn_TA2({
    domOptions: {
      render: fn_xA(() => fn_Ih(value), arg2 => setTimeout(arg2, 0))
    },
    ...arg
  });
  return value.install = fn_uA2(value), value;
}

const const_AA2 = {
  disableDefaults: !0,
  disableCapoSorting: !1,
  plugins: [const_aA, const_iA, fn_cA, const_sA]
};

export const const_IA2 = fn_zn({
  name: "nuxt:head",
  enforce: "pre",
  setup(arg) {
    const value = fn_EA(const_AA2);
    arg.vueApp.use(value);
    {
      let value2 = !0;
      const fn = async () => {
        value2 = !1, await fn_Ih(value);
      };
      value.hooks.hook("dom:beforeRender", arg2 => {
        arg2.shouldRender = !value2;
      }), arg.hooks.hook("page:start", () => {
        value2 = !0;
      }), arg.hooks.hook("page:finish", () => {
        arg.isHydrating || fn();
      }), arg.hooks.hook("app:error", fn), arg.hooks.hook("app:suspense:resolve", fn);
    }
  }
});

const const_LI = /(:\w+)\([^)]+\)/g;

const const_MI = /(:\w+)[?+*]/g;

const const_NI = /:\w+/g;

const fn_FI = (arg, arg2) => arg2.path.replace(const_LI, "$1").replace(const_MI, "$1").replace(const_NI, arg3 => arg.params[arg3.slice(1)]?.toString() || "");

export const fn_sf = (arg, arg2) => {
  const value = arg.route.matched.find(item => item.components?.default === arg.Component.type),
    value2 = arg2 ?? value?.meta.key ?? (value && fn_FI(arg.route, value));
  return typeof value2 == "function" ? value2(arg.route) : value2;
};

export const fn_jI = (arg, arg2) => ({
  default: () => arg ? h(KeepAlive, arg === !0 ? {} : arg, arg2) : arg2
});

export function fn_R0(arg) {
  return Array.isArray(arg) ? arg : [arg];
}
