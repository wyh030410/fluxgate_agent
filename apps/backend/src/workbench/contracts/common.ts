// Recovered mechanically from the shipped esbuild artifact.
// @ts-nocheck
function isUuid(value) {
  return typeof value == "string" && UUID_RE.test(value);
}
function isIsoTime(value) {
  return typeof value == "string" && ISO_RE.test(value) && !Number.isNaN(Date.parse(value));
}
function isAccountId(value) {
  return typeof value == "string" && ACCOUNT_RE.test(value);
}
function newUuid() {
  return globalThis.crypto.randomUUID();
}
function nowIso() {
  return (/* @__PURE__ */ new Date()).toISOString();
}
function typeName(value) {
  return value === null ? "null" : Array.isArray(value) ? "array" : typeof value;
}
function isPlainObject5(value) {
  return typeof value == "object" && value !== null && !Array.isArray(value);
}
function runCheck(check3, value, path107 = "$") {
  let error48 = check3(value, path107);
  return error48 ? { ok: !1, error: error48 } : { ok: !0, value };
}
let UUID_RE: any, ISO_RE, ACCOUNT_RE, c3: any;

    UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2})$/, ACCOUNT_RE = /^(fluxgate|local|pending):[A-Za-z0-9_.-]{1,128}$/;
    c3 = {
      unknown: () => null,
      string: (opts = {}) => (value, path107) => typeof value != "string" ? `${path107}: expected string, got ${typeName(value)}` : opts.min !== void 0 && value.length < opts.min ? `${path107}: shorter than ${opts.min}` : opts.max !== void 0 && value.length > opts.max ? `${path107}: longer than ${opts.max}` : null,
      number: (opts = {}) => (value, path107) => typeof value != "number" || !Number.isFinite(value) ? `${path107}: expected finite number, got ${typeName(value)}` : opts.int && !Number.isInteger(value) ? `${path107}: expected integer` : opts.min !== void 0 && value < opts.min ? `${path107}: below ${opts.min}` : opts.max !== void 0 && value > opts.max ? `${path107}: above ${opts.max}` : null,
      boolean: () => (value, path107) => typeof value == "boolean" ? null : `${path107}: expected boolean, got ${typeName(value)}`,
      uuid: () => (value, path107) => isUuid(value) ? null : `${path107}: expected uuid`,
      iso: () => (value, path107) => isIsoTime(value) ? null : `${path107}: expected ISO time`,
      account: () => (value, path107) => isAccountId(value) ? null : `${path107}: expected account id`,
      literal: (...allowed) => (value, path107) => allowed.includes(value) ? null : `${path107}: expected one of ${allowed.map((a) => JSON.stringify(a)).join(", ")}`,
      oneOf: (allowed) => (value, path107) => typeof value == "string" && allowed.includes(value) ? null : `${path107}: expected one of ${allowed.join(", ")}`,
      optional: (inner) => (value, path107) => value === void 0 ? null : inner(value, path107),
      nullable: (inner) => (value, path107) => value === null ? null : inner(value, path107),
      array: (item, opts = {}) => (value, path107) => {
        if (!Array.isArray(value)) return `${path107}: expected array, got ${typeName(value)}`;
        if (opts.max !== void 0 && value.length > opts.max) return `${path107}: more than ${opts.max} items`;
        for (let i = 0; i < value.length; i++) {
          let err = item(value[i], `${path107}[${i}]`);
          if (err) return err;
        }
        return null;
      },
      record: (item) => (value, path107) => {
        if (!isPlainObject5(value)) return `${path107}: expected object, got ${typeName(value)}`;
        for (let [k2, v10] of Object.entries(value)) {
          let err = item(v10, `${path107}.${k2}`);
          if (err) return err;
        }
        return null;
      },
      object: (shape) => (value, path107) => {
        if (!isPlainObject5(value)) return `${path107}: expected object, got ${typeName(value)}`;
        for (let [key, check3] of Object.entries(shape)) {
          let err = check3(value[key], `${path107}.${key}`);
          if (err) return err;
        }
        return null;
      },
      /** JSON-serializable value (no functions, no undefined inside arrays, no cycles). */
      json: () => (value, path107) => {
        try {
          return JSON.stringify(value), value === void 0 ? `${path107}: undefined is not JSON` : null;
        } catch {
          return `${path107}: not JSON-serializable`;
        }
      }
    };

export { ACCOUNT_RE, ISO_RE, UUID_RE, c3, isAccountId, isIsoTime, isPlainObject5, isUuid, newUuid, nowIso, runCheck, typeName };
