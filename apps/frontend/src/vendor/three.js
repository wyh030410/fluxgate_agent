

const revision = "187";

const const_Uf2 = 0;

const const_lc = 1;

const const_Ff2 = 2;

export const const_Ds = 1;

const const_Of2 = 2;

const const_Ps = 3;

export const side = 0;

const side2 = 1;

export const side3 = 2;

const blending = 0;

const const_Us = 1;

const const_cc = 2;

const const_uc = 3;

const const_dc = 4;

const const_Bf2 = 5;

const const_Ki = 100;

const const_kf = 101;

const const_zf = 102;

const const_Hf2 = 103;

const const_Gf2 = 104;

const const_Vf2 = 200;

const const_Wf2 = 201;

const const_Xf2 = 202;

const const_Yf2 = 203;

const const_td = 204;

const const_nd = 205;

const const_qf = 206;

const const_Sf3 = 207;

const const_Kf2 = 208;

const const_Zf2 = 209;

const const_Jf = 210;

const const_Qf2 = 211;

const const_jf2 = 212;

const const_ep = 213;

const const_tp = 214;

const const_oo = 0;

const const_lo = 1;

const const_co = 2;

const const_zs = 3;

const const_uo = 4;

const const_ho = 5;

const const_fo = 6;

const const_po = 7;

const const_id = 0;

const const_np = 1;

const const_ip = 2;

const toneMapping = 0;

const const_sd = 1;

const const_rd = 2;

const const_ad = 3;

const const_od = 4;

const const_ld = 5;

const const_cd = 6;

const const_ud = 7;

const attachedText = "attached";

const detachedText = "detached";

const const_dd = 300;

const const_is = 301;

const const_Hs = 302;

export const const_Or = 303;

const const__a = 304;

export const const_ss = 1e3;

export const wrapR = 1001;

export const const_Yr = 1002;

export const magFilter = 1003;

export const const_hd = 1004;

export const const_Ls = 1005;

export const minFilter = 1006;

export const const_Br = 1007;

export const minFilter2 = 1008;

const const_jt = 1009;

const const_fd = 1010;

const const_pd = 1011;

const const_Gs = 1012;

const const_ul = 1013;

const const_Nn = 1014;

const const_cn = 1015;

const type = 1016;

const const_dl = 1017;

const const_hl = 1018;

const const_rs = 1020;

const const_md = 35902;

const const_gd = 35899;

const const__d = 1021;

const const_xd = 1022;

const format = 1023;

const format2 = 1026;

const const_ci = 1027;

const const_fl = 1028;

const const_pl = 1029;

const format3 = 1030;

const const_ml = 1031;

const const_gl = 1033;

const const_kr = 33776;

const const_zr = 33777;

const const_Hr = 33778;

const const_Gr = 33779;

const const_mo = 35840;

const const_go = 35841;

const const__o = 35842;

const const_xo = 35843;

const const_vo = 36196;

const const_Mo2 = 37492;

const const_So = 37496;

const const_yo = 37488;

const const_bo = 37489;

const const_qr = 37490;

const const_Eo = 37491;

const const_To = 37808;

const const_Ao = 37809;

const const_wo = 37810;

const const_Ro = 37811;

const const_Co2 = 37812;

const const_Po2 = 37813;

const const_Lo2 = 37814;

const const_Io = 37815;

const const_No = 37816;

const const_Do = 37817;

const const_Uo2 = 37818;

const const_Fo2 = 37819;

const const_Oo2 = 37820;

const const_Bo2 = 37821;

const const_ko = 36492;

const const_zo = 36494;

const const_Ho2 = 36495;

const const_Go2 = 36283;

const const_Vo2 = 36284;

const const_Sr = 36285;

const const_Wo2 = 36286;

export const DefaultInterpolation = 2300;

export const LINEAR = 2301;

const const_xa = 2302;

const const_fc = 2303;

const endingStart = 2400;

const const_mc = 2401;

const const_gc = 2402;

const const_rp = 2500;

export const const_ap = 0;

export const const_vd = 1;

export const const_Xo2 = 2;

const const_op = 3200;

const const_Yo2 = 0;

const const_lp = 1;

const const_li = "";

export const drawingBufferColorSpace = "srgb";

export const workingColorSpace = "srgb-linear";

const transfer = "linear";

const transfer2 = "srgb";

const const_va = 7680;

const const_cp = 519;

const const_up = 512;

const const_dp = 513;

const const_hp = 514;

const const_Md2 = 515;

const const_fp = 516;

const const_pp = 517;

const const_Sd2 = 518;

const const_yd = 519;

const usage = 35044;

const const__c = "300 es";

const coordinateSystem = 2e3;

const const_Xs = 2001;

function fn_mp(arg) {
  for (let value = arg.length - 1; value >= 0; --value) if (arg[value] >= 65535) return !0;
  return !1;
}

function fn_gp(arg) {
  return ArrayBuffer.isView(arg) && !(arg instanceof DataView);
}

function fn_Ys(arg) {
  return document.createElementNS("http://www.w3.org/1999/xhtml", arg);
}

function fn__p() {
  const value = fn_Ys("canvas");
  return value.style.display = "block", value;
}

const const_xc = {};

function fn_Zr(...arg) {
  const value = "THREE." + arg.shift();
  console.log(value, ...arg);
}

function fn_Ed(arg) {
  const value = arg[0];
  if (typeof value == "string" && value.startsWith("TSL:")) {
    const value2 = arg[1];
    value2 && value2.isStackTrace ? arg[0] += " " + value2.getLocation() : arg[1] = 'Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.';
  }
  return arg;
}

function fn_Re(...arg) {
  arg = fn_Ed(arg);
  const value = "THREE." + arg.shift();
  {
    const value2 = arg[0];
    value2 && value2.isStackTrace ? console.warn(value2.getError(value)) : console.warn(value, ...arg);
  }
}

function fn_Ne(...arg) {
  arg = fn_Ed(arg);
  const value = "THREE." + arg.shift();
  {
    const value2 = arg[0];
    value2 && value2.isStackTrace ? console.error(value2.getError(value)) : console.error(value, ...arg);
  }
}

function fn_ji(...arg) {
  const value = arg.join(" ");
  value in const_xc || (const_xc[value] = !0, fn_Re(...arg));
}

function fn_xp(arg, arg2, arg3) {
  return new Promise(function (resolve, reject) {
    function fn() {
      switch (arg.clientWaitSync(arg2, arg.SYNC_FLUSH_COMMANDS_BIT, 0)) {
        case arg.WAIT_FAILED:
          reject();
          break;
        case arg.TIMEOUT_EXPIRED:
          setTimeout(fn, arg3);
          break;
        default:
          resolve();
      }
    }
    setTimeout(fn, arg3);
  });
}

const const_vp = {
  [const_oo]: const_oo,
  [const_co]: const_fo,
  [const_uo]: const_uo,
  [const_zs]: const_ho,
  [const_lo]: const_lo,
  [const_fo]: const_co,
  [const_po]: const_po,
  [const_ho]: const_zs
};

class Class_Ci {
  addEventListener(arg, arg2) {
    this._listeners === void 0 && (this._listeners = {});
    const _listeners = this._listeners;
    _listeners[arg] === void 0 && (_listeners[arg] = []), _listeners[arg].indexOf(arg2) === -1 && _listeners[arg].push(arg2);
  }
  hasEventListener(arg, arg2) {
    const _listeners = this._listeners;
    return _listeners === void 0 ? !1 : _listeners[arg] !== void 0 && _listeners[arg].indexOf(arg2) !== -1;
  }
  removeEventListener(arg, arg2) {
    const _listeners = this._listeners;
    if (_listeners === void 0) return;
    const value = _listeners[arg];
    if (value !== void 0) {
      const value2 = value.indexOf(arg2);
      value2 !== -1 && value.splice(value2, 1);
    }
  }
  dispatchEvent(arg) {
    const _listeners = this._listeners;
    if (_listeners === void 0) return;
    const value = _listeners[arg.type];
    if (value !== void 0) {
      arg.target = this;
      const value2 = value.slice(0);
      for (let count = 0, length = value2.length; count < length; count++) value2[count].call(this, arg);
      arg.target = null;
    }
  }
}

const const_Bt = ["00", "01", "02", "03", "04", "05", "06", "07", "08", "09", "0a", "0b", "0c", "0d", "0e", "0f", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19", "1a", "1b", "1c", "1d", "1e", "1f", "20", "21", "22", "23", "24", "25", "26", "27", "28", "29", "2a", "2b", "2c", "2d", "2e", "2f", "30", "31", "32", "33", "34", "35", "36", "37", "38", "39", "3a", "3b", "3c", "3d", "3e", "3f", "40", "41", "42", "43", "44", "45", "46", "47", "48", "49", "4a", "4b", "4c", "4d", "4e", "4f", "50", "51", "52", "53", "54", "55", "56", "57", "58", "59", "5a", "5b", "5c", "5d", "5e", "5f", "60", "61", "62", "63", "64", "65", "66", "67", "68", "69", "6a", "6b", "6c", "6d", "6e", "6f", "70", "71", "72", "73", "74", "75", "76", "77", "78", "79", "7a", "7b", "7c", "7d", "7e", "7f", "80", "81", "82", "83", "84", "85", "86", "87", "88", "89", "8a", "8b", "8c", "8d", "8e", "8f", "90", "91", "92", "93", "94", "95", "96", "97", "98", "99", "9a", "9b", "9c", "9d", "9e", "9f", "a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7", "a8", "a9", "aa", "ab", "ac", "ad", "ae", "af", "b0", "b1", "b2", "b3", "b4", "b5", "b6", "b7", "b8", "b9", "ba", "bb", "bc", "bd", "be", "bf", "c0", "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "ca", "cb", "cc", "cd", "ce", "cf", "d0", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "d8", "d9", "da", "db", "dc", "dd", "de", "df", "e0", "e1", "e2", "e3", "e4", "e5", "e6", "e7", "e8", "e9", "ea", "eb", "ec", "ed", "ee", "ef", "f0", "f1", "f2", "f3", "f4", "f5", "f6", "f7", "f8", "f9", "fa", "fb", "fc", "fd", "fe", "ff"];

let const_vc = 1234567;

const DEG2RAD = Math.PI / 180;

const RAD2DEG = 180 / Math.PI;

function generateUUID() {
  const value = Math.random() * 4294967295 | 0,
    value2 = Math.random() * 4294967295 | 0,
    value3 = Math.random() * 4294967295 | 0,
    value4 = Math.random() * 4294967295 | 0;
  return (const_Bt[value & 255] + const_Bt[value >> 8 & 255] + const_Bt[value >> 16 & 255] + const_Bt[value >> 24 & 255] + "-" + const_Bt[value2 & 255] + const_Bt[value2 >> 8 & 255] + "-" + const_Bt[value2 >> 16 & 15 | 64] + const_Bt[value2 >> 24 & 255] + "-" + const_Bt[value3 & 63 | 128] + const_Bt[value3 >> 8 & 255] + "-" + const_Bt[value3 >> 16 & 255] + const_Bt[value3 >> 24 & 255] + const_Bt[value4 & 255] + const_Bt[value4 >> 8 & 255] + const_Bt[value4 >> 16 & 255] + const_Bt[value4 >> 24 & 255]).toLowerCase();
}

function clamp(arg, arg2, arg3) {
  return Math.max(arg2, Math.min(arg3, arg));
}

function euclideanModulo(arg, arg2) {
  return (arg % arg2 + arg2) % arg2;
}

function mapLinear(arg, arg2, arg3, arg4, arg5) {
  return arg4 + (arg - arg2) * (arg5 - arg4) / (arg3 - arg2);
}

function inverseLerp(arg, arg2, arg3) {
  return arg !== arg2 ? (arg3 - arg) / (arg2 - arg) : 0;
}

function lerp(arg, arg2, arg3) {
  return (1 - arg3) * arg + arg3 * arg2;
}

function damp(arg, arg2, arg3, arg4) {
  return lerp(arg, arg2, 1 - Math.exp(-arg3 * arg4));
}

function pingpong(arg, arg2 = 1) {
  return arg2 - Math.abs(euclideanModulo(arg, arg2 * 2) - arg2);
}

function smoothstep(arg, arg2, arg3) {
  return arg <= arg2 ? 0 : arg >= arg3 ? 1 : (arg = (arg - arg2) / (arg3 - arg2), arg * arg * (3 - 2 * arg));
}

function smootherstep(arg, arg2, arg3) {
  return arg <= arg2 ? 0 : arg >= arg3 ? 1 : (arg = (arg - arg2) / (arg3 - arg2), arg * arg * arg * (arg * (arg * 6 - 15) + 10));
}

function randInt(arg, arg2) {
  return arg + Math.floor(Math.random() * (arg2 - arg + 1));
}

function randFloat(arg, arg2) {
  return arg + Math.random() * (arg2 - arg);
}

function randFloatSpread(arg) {
  return arg * (.5 - Math.random());
}

function seededRandom(arg) {
  arg !== void 0 && (const_vc = arg);
  let value = const_vc += 1831565813;
  return value = Math.imul(value ^ value >>> 15, value | 1), value ^= value + Math.imul(value ^ value >>> 7, value | 61), ((value ^ value >>> 14) >>> 0) / 4294967296;
}

function degToRad(arg) {
  return arg * DEG2RAD;
}

function radToDeg(arg) {
  return arg * RAD2DEG;
}

function isPowerOfTwo(arg) {
  return arg > 0 && Number.isInteger(arg) && 2 ** Math.round(Math.log2(arg)) === arg;
}

function ceilPowerOfTwo(arg) {
  return Math.pow(2, Math.ceil(Math.log(arg) / Math.LN2));
}

function floorPowerOfTwo(arg) {
  return Math.pow(2, Math.floor(Math.log(arg) / Math.LN2));
}

function setQuaternionFromProperEuler(arg, arg2, arg3, arg4, arg5) {
  const cos = Math.cos,
    sin = Math.sin,
    value = cos(arg3 / 2),
    value2 = sin(arg3 / 2),
    value3 = cos((arg2 + arg4) / 2),
    value4 = sin((arg2 + arg4) / 2),
    value5 = cos((arg2 - arg4) / 2),
    value6 = sin((arg2 - arg4) / 2),
    value7 = cos((arg4 - arg2) / 2),
    value8 = sin((arg4 - arg2) / 2);
  switch (arg5) {
    case "XYX":
      arg.set(value * value4, value2 * value5, value2 * value6, value * value3);
      break;
    case "YZY":
      arg.set(value2 * value6, value * value4, value2 * value5, value * value3);
      break;
    case "ZXZ":
      arg.set(value2 * value5, value2 * value6, value * value4, value * value3);
      break;
    case "XZX":
      arg.set(value * value4, value2 * value8, value2 * value7, value * value3);
      break;
    case "YXY":
      arg.set(value2 * value7, value * value4, value2 * value8, value * value3);
      break;
    case "ZYZ":
      arg.set(value2 * value8, value2 * value7, value * value4, value * value3);
      break;
    default:
      fn_Re("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: " + arg5);
  }
}

function fn_ra(arg) {
  switch (arg.constructor) {
    case Uint32Array:
      return 4294967295;
    case Uint16Array:
      return 65535;
    case Uint8Array:
    case Uint8ClampedArray:
      return 255;
    case Int32Array:
      return 2147483647;
    case Int16Array:
      return 32767;
    case Int8Array:
      return 127;
    default:
      return;
  }
}

function denormalize(arg, arg2) {
  if (arg2.constructor === Float32Array) return arg;
  const value = fn_ra(arg2);
  if (value === void 0) throw new Error("THREE.MathUtils: Invalid component type.");
  return Math.max(arg / value, -1);
}

function normalize(arg, arg2) {
  if (arg2.constructor === Float32Array) return arg;
  const value = fn_ra(arg2);
  if (value === void 0) throw new Error("THREE.MathUtils: Invalid component type.");
  return Math.round(arg * value);
}

export const const_Up2 = {
  DEG2RAD,
  RAD2DEG,
  generateUUID,
  clamp,
  euclideanModulo,
  mapLinear,
  inverseLerp,
  lerp,
  damp,
  pingpong,
  smoothstep,
  smootherstep,
  randInt,
  randFloat,
  randFloatSpread,
  seededRandom,
  degToRad,
  radToDeg,
  isPowerOfTwo,
  ceilPowerOfTwo,
  floorPowerOfTwo,
  setQuaternionFromProperEuler,
  normalize,
  denormalize
};

export const Class_Dl = class {
  constructor(arg = 0, arg2 = 0) {
    this.x = arg, this.y = arg2;
  }
  get width() {
    return this.x;
  }
  set width(arg) {
    this.x = arg;
  }
  get height() {
    return this.y;
  }
  set height(arg) {
    this.y = arg;
  }
  set(arg, arg2) {
    return this.x = arg, this.y = arg2, this;
  }
  setScalar(arg) {
    return this.x = arg, this.y = arg, this;
  }
  setX(arg) {
    return this.x = arg, this;
  }
  setY(arg) {
    return this.y = arg, this;
  }
  setComponent(arg, arg2) {
    switch (arg) {
      case 0:
        this.x = arg2;
        break;
      case 1:
        this.y = arg2;
        break;
      default:
        throw new Error("THREE.Vector2: index is out of range: " + arg);
    }
    return this;
  }
  getComponent(arg) {
    switch (arg) {
      case 0:
        return this.x;
      case 1:
        return this.y;
      default:
        throw new Error("THREE.Vector2: index is out of range: " + arg);
    }
  }
  clone() {
    return new this.constructor(this.x, this.y);
  }
  copy(arg) {
    return this.x = arg.x, this.y = arg.y, this;
  }
  add(arg) {
    return this.x += arg.x, this.y += arg.y, this;
  }
  addScalar(arg) {
    return this.x += arg, this.y += arg, this;
  }
  addVectors(arg, arg2) {
    return this.x = arg.x + arg2.x, this.y = arg.y + arg2.y, this;
  }
  addScaledVector(arg, arg2) {
    return this.x += arg.x * arg2, this.y += arg.y * arg2, this;
  }
  sub(arg) {
    return this.x -= arg.x, this.y -= arg.y, this;
  }
  subScalar(arg) {
    return this.x -= arg, this.y -= arg, this;
  }
  subVectors(arg, arg2) {
    return this.x = arg.x - arg2.x, this.y = arg.y - arg2.y, this;
  }
  multiply(arg) {
    return this.x *= arg.x, this.y *= arg.y, this;
  }
  multiplyScalar(arg) {
    return this.x *= arg, this.y *= arg, this;
  }
  divide(arg) {
    return this.x /= arg.x, this.y /= arg.y, this;
  }
  divideScalar(arg) {
    return this.multiplyScalar(1 / arg);
  }
  applyMatrix3(arg) {
    const value = this.x,
      value2 = this.y,
      elements = arg.elements;
    return this.x = elements[0] * value + elements[3] * value2 + elements[6], this.y = elements[1] * value + elements[4] * value2 + elements[7], this;
  }
  min(arg) {
    return this.x = Math.min(this.x, arg.x), this.y = Math.min(this.y, arg.y), this;
  }
  max(arg) {
    return this.x = Math.max(this.x, arg.x), this.y = Math.max(this.y, arg.y), this;
  }
  clamp(arg, arg2) {
    return this.x = clamp(this.x, arg.x, arg2.x), this.y = clamp(this.y, arg.y, arg2.y), this;
  }
  clampScalar(arg, arg2) {
    return this.x = clamp(this.x, arg, arg2), this.y = clamp(this.y, arg, arg2), this;
  }
  clampLength(arg, arg2) {
    const value = this.length();
    return this.divideScalar(value || 1).multiplyScalar(clamp(value, arg, arg2));
  }
  floor() {
    return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this;
  }
  ceil() {
    return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this;
  }
  round() {
    return this.x = Math.round(this.x), this.y = Math.round(this.y), this;
  }
  roundToZero() {
    return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this;
  }
  negate() {
    return this.x = -this.x, this.y = -this.y, this;
  }
  dot(arg) {
    return this.x * arg.x + this.y * arg.y;
  }
  cross(arg) {
    return this.x * arg.y - this.y * arg.x;
  }
  lengthSq() {
    return this.x * this.x + this.y * this.y;
  }
  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y);
  }
  manhattanLength() {
    return Math.abs(this.x) + Math.abs(this.y);
  }
  normalize() {
    return this.divideScalar(this.length() || 1);
  }
  angle() {
    return Math.atan2(-this.y, -this.x) + Math.PI;
  }
  angleTo(arg) {
    const value = Math.sqrt(this.lengthSq() * arg.lengthSq());
    if (value === 0) return Math.PI / 2;
    const value2 = this.dot(arg) / value;
    return Math.acos(clamp(value2, -1, 1));
  }
  distanceTo(arg) {
    return Math.sqrt(this.distanceToSquared(arg));
  }
  distanceToSquared(arg) {
    const value = this.x - arg.x,
      value2 = this.y - arg.y;
    return value * value + value2 * value2;
  }
  manhattanDistanceTo(arg) {
    return Math.abs(this.x - arg.x) + Math.abs(this.y - arg.y);
  }
  setLength(arg) {
    return this.normalize().multiplyScalar(arg);
  }
  lerp(arg, arg2) {
    return this.x += (arg.x - this.x) * arg2, this.y += (arg.y - this.y) * arg2, this;
  }
  lerpVectors(arg, arg2, arg3) {
    return this.x = arg.x + (arg2.x - arg.x) * arg3, this.y = arg.y + (arg2.y - arg.y) * arg3, this;
  }
  equals(arg) {
    return arg.x === this.x && arg.y === this.y;
  }
  fromArray(arg, arg2 = 0) {
    return this.x = arg[arg2], this.y = arg[arg2 + 1], this;
  }
  toArray(arg = [], arg2 = 0) {
    return arg[arg2] = this.x, arg[arg2 + 1] = this.y, arg;
  }
  fromBufferAttribute(arg, arg2) {
    return this.x = arg.getX(arg2), this.y = arg.getY(arg2), this;
  }
  rotateAround(arg, arg2) {
    const value = Math.cos(arg2),
      value2 = Math.sin(arg2),
      value3 = this.x - arg.x,
      value4 = this.y - arg.y;
    return this.x = value3 * value - value4 * value2 + arg.x, this.y = value3 * value2 + value4 * value + arg.y, this;
  }
  random() {
    return this.x = Math.random(), this.y = Math.random(), this;
  }
  *[Symbol.iterator]() {
    yield this.x, yield this.y;
  }
};

Class_Dl.prototype.isVector2 = !0;

export class Class_Kn {
  constructor(_x = 0, _y = 0, _z = 0, _w = 1) {
    this.isQuaternion = !0, this._x = _x, this._y = _y, this._z = _z, this._w = _w;
  }
  static slerpFlat(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
    let value = arg3[arg4 + 0],
      value2 = arg3[arg4 + 1],
      value3 = arg3[arg4 + 2],
      value4 = arg3[arg4 + 3],
      value5 = arg5[arg6 + 0],
      value6 = arg5[arg6 + 1],
      value7 = arg5[arg6 + 2],
      value8 = arg5[arg6 + 3];
    if (value4 !== value8 || value !== value5 || value2 !== value6 || value3 !== value7) {
      let value9 = value * value5 + value2 * value6 + value3 * value7 + value4 * value8;
      value9 < 0 && (value5 = -value5, value6 = -value6, value7 = -value7, value8 = -value8, value9 = -value9);
      let value10 = 1 - arg7;
      if (value9 < .9995) {
        const value11 = Math.acos(value9),
          value12 = Math.sin(value11);
        value10 = Math.sin(value10 * value11) / value12, arg7 = Math.sin(arg7 * value11) / value12, value = value * value10 + value5 * arg7, value2 = value2 * value10 + value6 * arg7, value3 = value3 * value10 + value7 * arg7, value4 = value4 * value10 + value8 * arg7;
      } else {
        value = value * value10 + value5 * arg7, value2 = value2 * value10 + value6 * arg7, value3 = value3 * value10 + value7 * arg7, value4 = value4 * value10 + value8 * arg7;
        const value11 = 1 / Math.sqrt(value * value + value2 * value2 + value3 * value3 + value4 * value4);
        value *= value11, value2 *= value11, value3 *= value11, value4 *= value11;
      }
    }
    arg[arg2] = value, arg[arg2 + 1] = value2, arg[arg2 + 2] = value3, arg[arg2 + 3] = value4;
  }
  static multiplyQuaternionsFlat(arg, arg2, arg3, arg4, arg5, arg6) {
    const value = arg3[arg4],
      value2 = arg3[arg4 + 1],
      value3 = arg3[arg4 + 2],
      value4 = arg3[arg4 + 3],
      value5 = arg5[arg6],
      value6 = arg5[arg6 + 1],
      value7 = arg5[arg6 + 2],
      value8 = arg5[arg6 + 3];
    return arg[arg2] = value * value8 + value4 * value5 + value2 * value7 - value3 * value6, arg[arg2 + 1] = value2 * value8 + value4 * value6 + value3 * value5 - value * value7, arg[arg2 + 2] = value3 * value8 + value4 * value7 + value * value6 - value2 * value5, arg[arg2 + 3] = value4 * value8 - value * value5 - value2 * value6 - value3 * value7, arg;
  }
  get x() {
    return this._x;
  }
  set x(_x) {
    this._x = _x, this._onChangeCallback();
  }
  get y() {
    return this._y;
  }
  set y(_y) {
    this._y = _y, this._onChangeCallback();
  }
  get z() {
    return this._z;
  }
  set z(_z) {
    this._z = _z, this._onChangeCallback();
  }
  get w() {
    return this._w;
  }
  set w(_w) {
    this._w = _w, this._onChangeCallback();
  }
  set(_x, _y, _z, _w) {
    return this._x = _x, this._y = _y, this._z = _z, this._w = _w, this._onChangeCallback(), this;
  }
  clone() {
    return new this.constructor(this._x, this._y, this._z, this._w);
  }
  copy(arg) {
    return this._x = arg.x, this._y = arg.y, this._z = arg.z, this._w = arg.w, this._onChangeCallback(), this;
  }
  setFromEuler(arg, arg2 = !0) {
    const _x = arg._x,
      _y = arg._y,
      _z = arg._z,
      _order = arg._order,
      cos = Math.cos,
      sin = Math.sin,
      value = cos(_x / 2),
      value2 = cos(_y / 2),
      value3 = cos(_z / 2),
      value4 = sin(_x / 2),
      value5 = sin(_y / 2),
      value6 = sin(_z / 2);
    switch (_order) {
      case "XYZ":
        this._x = value4 * value2 * value3 + value * value5 * value6, this._y = value * value5 * value3 - value4 * value2 * value6, this._z = value * value2 * value6 + value4 * value5 * value3, this._w = value * value2 * value3 - value4 * value5 * value6;
        break;
      case "YXZ":
        this._x = value4 * value2 * value3 + value * value5 * value6, this._y = value * value5 * value3 - value4 * value2 * value6, this._z = value * value2 * value6 - value4 * value5 * value3, this._w = value * value2 * value3 + value4 * value5 * value6;
        break;
      case "ZXY":
        this._x = value4 * value2 * value3 - value * value5 * value6, this._y = value * value5 * value3 + value4 * value2 * value6, this._z = value * value2 * value6 + value4 * value5 * value3, this._w = value * value2 * value3 - value4 * value5 * value6;
        break;
      case "ZYX":
        this._x = value4 * value2 * value3 - value * value5 * value6, this._y = value * value5 * value3 + value4 * value2 * value6, this._z = value * value2 * value6 - value4 * value5 * value3, this._w = value * value2 * value3 + value4 * value5 * value6;
        break;
      case "YZX":
        this._x = value4 * value2 * value3 + value * value5 * value6, this._y = value * value5 * value3 + value4 * value2 * value6, this._z = value * value2 * value6 - value4 * value5 * value3, this._w = value * value2 * value3 - value4 * value5 * value6;
        break;
      case "XZY":
        this._x = value4 * value2 * value3 - value * value5 * value6, this._y = value * value5 * value3 - value4 * value2 * value6, this._z = value * value2 * value6 + value4 * value5 * value3, this._w = value * value2 * value3 + value4 * value5 * value6;
        break;
      default:
        fn_Re("Quaternion: .setFromEuler() encountered an unknown order: " + _order);
    }
    return arg2 === !0 && this._onChangeCallback(), this;
  }
  setFromAxisAngle(arg, arg2) {
    const value = arg2 / 2,
      value2 = Math.sin(value);
    return this._x = arg.x * value2, this._y = arg.y * value2, this._z = arg.z * value2, this._w = Math.cos(value), this._onChangeCallback(), this;
  }
  setFromRotationMatrix(arg) {
    const elements = arg.elements,
      value = elements[0],
      value2 = elements[4],
      value3 = elements[8],
      value4 = elements[1],
      value5 = elements[5],
      value6 = elements[9],
      value7 = elements[2],
      value8 = elements[6],
      value9 = elements[10],
      value10 = value + value5 + value9;
    if (value10 > 0) {
      const value11 = .5 / Math.sqrt(value10 + 1);
      this._w = .25 / value11, this._x = (value8 - value6) * value11, this._y = (value3 - value7) * value11, this._z = (value4 - value2) * value11;
    } else if (value > value5 && value > value9) {
      const value11 = 2 * Math.sqrt(1 + value - value5 - value9);
      this._w = (value8 - value6) / value11, this._x = .25 * value11, this._y = (value2 + value4) / value11, this._z = (value3 + value7) / value11;
    } else if (value5 > value9) {
      const value11 = 2 * Math.sqrt(1 + value5 - value - value9);
      this._w = (value3 - value7) / value11, this._x = (value2 + value4) / value11, this._y = .25 * value11, this._z = (value6 + value8) / value11;
    } else {
      const value11 = 2 * Math.sqrt(1 + value9 - value - value5);
      this._w = (value4 - value2) / value11, this._x = (value3 + value7) / value11, this._y = (value6 + value8) / value11, this._z = .25 * value11;
    }
    return this._onChangeCallback(), this;
  }
  setFromUnitVectors(arg, arg2) {
    let _w = arg.dot(arg2) + 1;
    return _w < 1e-8 ? (_w = 0, Math.abs(arg.x) > Math.abs(arg.z) ? (this._x = -arg.y, this._y = arg.x, this._z = 0, this._w = _w) : (this._x = 0, this._y = -arg.z, this._z = arg.y, this._w = _w)) : (this._x = arg.y * arg2.z - arg.z * arg2.y, this._y = arg.z * arg2.x - arg.x * arg2.z, this._z = arg.x * arg2.y - arg.y * arg2.x, this._w = _w), this.normalize();
  }
  angleTo(arg) {
    return 2 * Math.acos(Math.abs(clamp(this.dot(arg), -1, 1)));
  }
  rotateTowards(arg, arg2) {
    const value = this.angleTo(arg);
    if (value === 0) return this;
    const value2 = Math.min(1, arg2 / value);
    return this.slerp(arg, value2), this;
  }
  identity() {
    return this.set(0, 0, 0, 1);
  }
  invert() {
    return this.conjugate();
  }
  conjugate() {
    return this._x *= -1, this._y *= -1, this._z *= -1, this._onChangeCallback(), this;
  }
  dot(arg) {
    return this._x * arg._x + this._y * arg._y + this._z * arg._z + this._w * arg._w;
  }
  lengthSq() {
    return this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w;
  }
  length() {
    return Math.sqrt(this._x * this._x + this._y * this._y + this._z * this._z + this._w * this._w);
  }
  normalize() {
    let value = this.length();
    return value === 0 ? (this._x = 0, this._y = 0, this._z = 0, this._w = 1) : (value = 1 / value, this._x = this._x * value, this._y = this._y * value, this._z = this._z * value, this._w = this._w * value), this._onChangeCallback(), this;
  }
  multiply(arg) {
    return this.multiplyQuaternions(this, arg);
  }
  premultiply(arg) {
    return this.multiplyQuaternions(arg, this);
  }
  multiplyQuaternions(arg, arg2) {
    const _x = arg._x,
      _y = arg._y,
      _z = arg._z,
      _w = arg._w,
      _x2 = arg2._x,
      _y2 = arg2._y,
      _z2 = arg2._z,
      _w2 = arg2._w;
    return this._x = _x * _w2 + _w * _x2 + _y * _z2 - _z * _y2, this._y = _y * _w2 + _w * _y2 + _z * _x2 - _x * _z2, this._z = _z * _w2 + _w * _z2 + _x * _y2 - _y * _x2, this._w = _w * _w2 - _x * _x2 - _y * _y2 - _z * _z2, this._onChangeCallback(), this;
  }
  slerp(arg, arg2) {
    let _x = arg._x,
      _y = arg._y,
      _z = arg._z,
      _w = arg._w,
      value = this.dot(arg);
    value < 0 && (_x = -_x, _y = -_y, _z = -_z, _w = -_w, value = -value);
    let value2 = 1 - arg2;
    if (value < .9995) {
      const value3 = Math.acos(value),
        value4 = Math.sin(value3);
      value2 = Math.sin(value2 * value3) / value4, arg2 = Math.sin(arg2 * value3) / value4, this._x = this._x * value2 + _x * arg2, this._y = this._y * value2 + _y * arg2, this._z = this._z * value2 + _z * arg2, this._w = this._w * value2 + _w * arg2, this._onChangeCallback();
    } else this._x = this._x * value2 + _x * arg2, this._y = this._y * value2 + _y * arg2, this._z = this._z * value2 + _z * arg2, this._w = this._w * value2 + _w * arg2, this.normalize();
    return this;
  }
  slerpQuaternions(arg, arg2, arg3) {
    return this.copy(arg).slerp(arg2, arg3);
  }
  random() {
    const value = 2 * Math.PI * Math.random(),
      value2 = 2 * Math.PI * Math.random(),
      value3 = Math.random(),
      value4 = Math.sqrt(1 - value3),
      value5 = Math.sqrt(value3);
    return this.set(value4 * Math.sin(value), value4 * Math.cos(value), value5 * Math.sin(value2), value5 * Math.cos(value2));
  }
  equals(arg) {
    return arg._x === this._x && arg._y === this._y && arg._z === this._z && arg._w === this._w;
  }
  fromArray(arg, arg2 = 0) {
    return this._x = arg[arg2], this._y = arg[arg2 + 1], this._z = arg[arg2 + 2], this._w = arg[arg2 + 3], this._onChangeCallback(), this;
  }
  toArray(arg = [], arg2 = 0) {
    return arg[arg2] = this._x, arg[arg2 + 1] = this._y, arg[arg2 + 2] = this._z, arg[arg2 + 3] = this._w, arg;
  }
  fromBufferAttribute(arg, arg2) {
    return this._x = arg.getX(arg2), this._y = arg.getY(arg2), this._z = arg.getZ(arg2), this._w = arg.getW(arg2), this._onChangeCallback(), this;
  }
  toJSON() {
    return this.toArray();
  }
  _onChange(_onChangeCallback) {
    return this._onChangeCallback = _onChangeCallback, this;
  }
  _onChangeCallback() {}
  *[Symbol.iterator]() {
    yield this._x, yield this._y, yield this._z, yield this._w;
  }
}

export const Class_Ul = class {
  constructor(arg = 0, arg2 = 0, arg3 = 0) {
    this.x = arg, this.y = arg2, this.z = arg3;
  }
  set(arg, arg2, arg3) {
    return arg3 === void 0 && (arg3 = this.z), this.x = arg, this.y = arg2, this.z = arg3, this;
  }
  setScalar(arg) {
    return this.x = arg, this.y = arg, this.z = arg, this;
  }
  setX(arg) {
    return this.x = arg, this;
  }
  setY(arg) {
    return this.y = arg, this;
  }
  setZ(arg) {
    return this.z = arg, this;
  }
  setComponent(arg, arg2) {
    switch (arg) {
      case 0:
        this.x = arg2;
        break;
      case 1:
        this.y = arg2;
        break;
      case 2:
        this.z = arg2;
        break;
      default:
        throw new Error("THREE.Vector3: index is out of range: " + arg);
    }
    return this;
  }
  getComponent(arg) {
    switch (arg) {
      case 0:
        return this.x;
      case 1:
        return this.y;
      case 2:
        return this.z;
      default:
        throw new Error("THREE.Vector3: index is out of range: " + arg);
    }
  }
  clone() {
    return new this.constructor(this.x, this.y, this.z);
  }
  copy(arg) {
    return this.x = arg.x, this.y = arg.y, this.z = arg.z, this;
  }
  add(arg) {
    return this.x += arg.x, this.y += arg.y, this.z += arg.z, this;
  }
  addScalar(arg) {
    return this.x += arg, this.y += arg, this.z += arg, this;
  }
  addVectors(arg, arg2) {
    return this.x = arg.x + arg2.x, this.y = arg.y + arg2.y, this.z = arg.z + arg2.z, this;
  }
  addScaledVector(arg, arg2) {
    return this.x += arg.x * arg2, this.y += arg.y * arg2, this.z += arg.z * arg2, this;
  }
  sub(arg) {
    return this.x -= arg.x, this.y -= arg.y, this.z -= arg.z, this;
  }
  subScalar(arg) {
    return this.x -= arg, this.y -= arg, this.z -= arg, this;
  }
  subVectors(arg, arg2) {
    return this.x = arg.x - arg2.x, this.y = arg.y - arg2.y, this.z = arg.z - arg2.z, this;
  }
  multiply(arg) {
    return this.x *= arg.x, this.y *= arg.y, this.z *= arg.z, this;
  }
  multiplyScalar(arg) {
    return this.x *= arg, this.y *= arg, this.z *= arg, this;
  }
  multiplyVectors(arg, arg2) {
    return this.x = arg.x * arg2.x, this.y = arg.y * arg2.y, this.z = arg.z * arg2.z, this;
  }
  applyEuler(arg) {
    return this.applyQuaternion(const_Mc2.setFromEuler(arg));
  }
  applyAxisAngle(arg, arg2) {
    return this.applyQuaternion(const_Mc2.setFromAxisAngle(arg, arg2));
  }
  applyMatrix3(arg) {
    const value = this.x,
      value2 = this.y,
      value3 = this.z,
      elements = arg.elements;
    return this.x = elements[0] * value + elements[3] * value2 + elements[6] * value3, this.y = elements[1] * value + elements[4] * value2 + elements[7] * value3, this.z = elements[2] * value + elements[5] * value2 + elements[8] * value3, this;
  }
  applyNormalMatrix(arg) {
    return this.applyMatrix3(arg).normalize();
  }
  applyMatrix4(arg) {
    const value = this.x,
      value2 = this.y,
      value3 = this.z,
      elements = arg.elements,
      value4 = 1 / (elements[3] * value + elements[7] * value2 + elements[11] * value3 + elements[15]);
    return this.x = (elements[0] * value + elements[4] * value2 + elements[8] * value3 + elements[12]) * value4, this.y = (elements[1] * value + elements[5] * value2 + elements[9] * value3 + elements[13]) * value4, this.z = (elements[2] * value + elements[6] * value2 + elements[10] * value3 + elements[14]) * value4, this;
  }
  applyQuaternion(arg) {
    const value = this.x,
      value2 = this.y,
      value3 = this.z,
      value4 = arg.x,
      value5 = arg.y,
      value6 = arg.z,
      value7 = arg.w,
      value8 = 2 * (value5 * value3 - value6 * value2),
      value9 = 2 * (value6 * value - value4 * value3),
      value10 = 2 * (value4 * value2 - value5 * value);
    return this.x = value + value7 * value8 + value5 * value10 - value6 * value9, this.y = value2 + value7 * value9 + value6 * value8 - value4 * value10, this.z = value3 + value7 * value10 + value4 * value9 - value5 * value8, this;
  }
  project(arg) {
    return this.applyMatrix4(arg.matrixWorldInverse).applyMatrix4(arg.projectionMatrix);
  }
  unproject(arg) {
    return this.applyMatrix4(arg.projectionMatrixInverse).applyMatrix4(arg.matrixWorld);
  }
  transformDirection(arg) {
    const value = this.x,
      value2 = this.y,
      value3 = this.z,
      elements = arg.elements;
    return this.x = elements[0] * value + elements[4] * value2 + elements[8] * value3, this.y = elements[1] * value + elements[5] * value2 + elements[9] * value3, this.z = elements[2] * value + elements[6] * value2 + elements[10] * value3, this.normalize();
  }
  divide(arg) {
    return this.x /= arg.x, this.y /= arg.y, this.z /= arg.z, this;
  }
  divideScalar(arg) {
    return this.multiplyScalar(1 / arg);
  }
  min(arg) {
    return this.x = Math.min(this.x, arg.x), this.y = Math.min(this.y, arg.y), this.z = Math.min(this.z, arg.z), this;
  }
  max(arg) {
    return this.x = Math.max(this.x, arg.x), this.y = Math.max(this.y, arg.y), this.z = Math.max(this.z, arg.z), this;
  }
  clamp(arg, arg2) {
    return this.x = clamp(this.x, arg.x, arg2.x), this.y = clamp(this.y, arg.y, arg2.y), this.z = clamp(this.z, arg.z, arg2.z), this;
  }
  clampScalar(arg, arg2) {
    return this.x = clamp(this.x, arg, arg2), this.y = clamp(this.y, arg, arg2), this.z = clamp(this.z, arg, arg2), this;
  }
  clampLength(arg, arg2) {
    const value = this.length();
    return this.divideScalar(value || 1).multiplyScalar(clamp(value, arg, arg2));
  }
  floor() {
    return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this;
  }
  ceil() {
    return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this;
  }
  round() {
    return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this;
  }
  roundToZero() {
    return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this;
  }
  negate() {
    return this.x = -this.x, this.y = -this.y, this.z = -this.z, this;
  }
  dot(arg) {
    return this.x * arg.x + this.y * arg.y + this.z * arg.z;
  }
  lengthSq() {
    return this.x * this.x + this.y * this.y + this.z * this.z;
  }
  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z);
  }
  manhattanLength() {
    return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z);
  }
  normalize() {
    return this.divideScalar(this.length() || 1);
  }
  setLength(arg) {
    return this.normalize().multiplyScalar(arg);
  }
  lerp(arg, arg2) {
    return this.x += (arg.x - this.x) * arg2, this.y += (arg.y - this.y) * arg2, this.z += (arg.z - this.z) * arg2, this;
  }
  lerpVectors(arg, arg2, arg3) {
    return this.x = arg.x + (arg2.x - arg.x) * arg3, this.y = arg.y + (arg2.y - arg.y) * arg3, this.z = arg.z + (arg2.z - arg.z) * arg3, this;
  }
  cross(arg) {
    return this.crossVectors(this, arg);
  }
  crossVectors(arg, arg2) {
    const value = arg.x,
      value2 = arg.y,
      value3 = arg.z,
      value4 = arg2.x,
      value5 = arg2.y,
      value6 = arg2.z;
    return this.x = value2 * value6 - value3 * value5, this.y = value3 * value4 - value * value6, this.z = value * value5 - value2 * value4, this;
  }
  projectOnVector(arg) {
    const value = arg.lengthSq();
    if (value === 0) return this.set(0, 0, 0);
    const value2 = arg.dot(this) / value;
    return this.copy(arg).multiplyScalar(value2);
  }
  projectOnPlane(arg) {
    return const_Ma.copy(this).projectOnVector(arg), this.sub(const_Ma);
  }
  reflect(arg) {
    return this.sub(const_Ma.copy(arg).multiplyScalar(2 * this.dot(arg)));
  }
  angleTo(arg) {
    const value = Math.sqrt(this.lengthSq() * arg.lengthSq());
    if (value === 0) return Math.PI / 2;
    const value2 = this.dot(arg) / value;
    return Math.acos(clamp(value2, -1, 1));
  }
  distanceTo(arg) {
    return Math.sqrt(this.distanceToSquared(arg));
  }
  distanceToSquared(arg) {
    const value = this.x - arg.x,
      value2 = this.y - arg.y,
      value3 = this.z - arg.z;
    return value * value + value2 * value2 + value3 * value3;
  }
  manhattanDistanceTo(arg) {
    return Math.abs(this.x - arg.x) + Math.abs(this.y - arg.y) + Math.abs(this.z - arg.z);
  }
  setFromSpherical(arg) {
    return this.setFromSphericalCoords(arg.radius, arg.phi, arg.theta);
  }
  setFromSphericalCoords(arg, arg2, arg3) {
    const value = Math.sin(arg2) * arg;
    return this.x = value * Math.sin(arg3), this.y = Math.cos(arg2) * arg, this.z = value * Math.cos(arg3), this;
  }
  setFromCylindrical(arg) {
    return this.setFromCylindricalCoords(arg.radius, arg.theta, arg.y);
  }
  setFromCylindricalCoords(arg, arg2, arg3) {
    return this.x = arg * Math.sin(arg2), this.y = arg3, this.z = arg * Math.cos(arg2), this;
  }
  setFromMatrixPosition(arg) {
    const elements = arg.elements;
    return this.x = elements[12], this.y = elements[13], this.z = elements[14], this;
  }
  setFromMatrixScale(arg) {
    const value = this.setFromMatrixColumn(arg, 0).length(),
      value2 = this.setFromMatrixColumn(arg, 1).length(),
      value3 = this.setFromMatrixColumn(arg, 2).length();
    return this.x = value, this.y = value2, this.z = value3, this;
  }
  setFromMatrixColumn(arg, arg2) {
    return this.fromArray(arg.elements, arg2 * 4);
  }
  setFromMatrix3Column(arg, arg2) {
    return this.fromArray(arg.elements, arg2 * 3);
  }
  setFromEuler(arg) {
    return this.x = arg._x, this.y = arg._y, this.z = arg._z, this;
  }
  setFromColor(arg) {
    return this.x = arg.r, this.y = arg.g, this.z = arg.b, this;
  }
  equals(arg) {
    return arg.x === this.x && arg.y === this.y && arg.z === this.z;
  }
  fromArray(arg, arg2 = 0) {
    return this.x = arg[arg2], this.y = arg[arg2 + 1], this.z = arg[arg2 + 2], this;
  }
  toArray(arg = [], arg2 = 0) {
    return arg[arg2] = this.x, arg[arg2 + 1] = this.y, arg[arg2 + 2] = this.z, arg;
  }
  fromBufferAttribute(arg, arg2) {
    return this.x = arg.getX(arg2), this.y = arg.getY(arg2), this.z = arg.getZ(arg2), this;
  }
  random() {
    return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this;
  }
  randomDirection() {
    const value = Math.random() * Math.PI * 2,
      value2 = Math.random() * 2 - 1,
      value3 = Math.sqrt(1 - value2 * value2);
    return this.x = value3 * Math.cos(value), this.y = value2, this.z = value3 * Math.sin(value), this;
  }
  *[Symbol.iterator]() {
    yield this.x, yield this.y, yield this.z;
  }
};

Class_Ul.prototype.isVector3 = !0;

const const_Ma = new Class_Ul();

const const_Mc2 = new Class_Kn();

const Class_Fl = class {
  constructor(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
    this.elements = [1, 0, 0, 0, 1, 0, 0, 0, 1], arg !== void 0 && this.set(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9);
  }
  set(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
    const elements = this.elements;
    return elements[0] = arg, elements[1] = arg4, elements[2] = arg7, elements[3] = arg2, elements[4] = arg5, elements[5] = arg8, elements[6] = arg3, elements[7] = arg6, elements[8] = arg9, this;
  }
  identity() {
    return this.set(1, 0, 0, 0, 1, 0, 0, 0, 1), this;
  }
  copy(arg) {
    const elements = this.elements,
      elements2 = arg.elements;
    return elements[0] = elements2[0], elements[1] = elements2[1], elements[2] = elements2[2], elements[3] = elements2[3], elements[4] = elements2[4], elements[5] = elements2[5], elements[6] = elements2[6], elements[7] = elements2[7], elements[8] = elements2[8], this;
  }
  extractBasis(arg, arg2, arg3) {
    return arg.setFromMatrix3Column(this, 0), arg2.setFromMatrix3Column(this, 1), arg3.setFromMatrix3Column(this, 2), this;
  }
  setFromMatrix4(arg) {
    const elements = arg.elements;
    return this.set(elements[0], elements[4], elements[8], elements[1], elements[5], elements[9], elements[2], elements[6], elements[10]), this;
  }
  multiply(arg) {
    return this.multiplyMatrices(this, arg);
  }
  premultiply(arg) {
    return this.multiplyMatrices(arg, this);
  }
  multiplyMatrices(arg, arg2) {
    const elements = arg.elements,
      elements2 = arg2.elements,
      elements3 = this.elements,
      value = elements[0],
      value2 = elements[3],
      value3 = elements[6],
      value4 = elements[1],
      value5 = elements[4],
      value6 = elements[7],
      value7 = elements[2],
      value8 = elements[5],
      value9 = elements[8],
      value10 = elements2[0],
      value11 = elements2[3],
      value12 = elements2[6],
      value13 = elements2[1],
      value14 = elements2[4],
      value15 = elements2[7],
      value16 = elements2[2],
      value17 = elements2[5],
      value18 = elements2[8];
    return elements3[0] = value * value10 + value2 * value13 + value3 * value16, elements3[3] = value * value11 + value2 * value14 + value3 * value17, elements3[6] = value * value12 + value2 * value15 + value3 * value18, elements3[1] = value4 * value10 + value5 * value13 + value6 * value16, elements3[4] = value4 * value11 + value5 * value14 + value6 * value17, elements3[7] = value4 * value12 + value5 * value15 + value6 * value18, elements3[2] = value7 * value10 + value8 * value13 + value9 * value16, elements3[5] = value7 * value11 + value8 * value14 + value9 * value17, elements3[8] = value7 * value12 + value8 * value15 + value9 * value18, this;
  }
  multiplyScalar(arg) {
    const elements = this.elements;
    return elements[0] *= arg, elements[3] *= arg, elements[6] *= arg, elements[1] *= arg, elements[4] *= arg, elements[7] *= arg, elements[2] *= arg, elements[5] *= arg, elements[8] *= arg, this;
  }
  determinant() {
    const elements = this.elements,
      value = elements[0],
      value2 = elements[1],
      value3 = elements[2],
      value4 = elements[3],
      value5 = elements[4],
      value6 = elements[5],
      value7 = elements[6],
      value8 = elements[7],
      value9 = elements[8];
    return value * value5 * value9 - value * value6 * value8 - value2 * value4 * value9 + value2 * value6 * value7 + value3 * value4 * value8 - value3 * value5 * value7;
  }
  invert() {
    const elements = this.elements,
      value = elements[0],
      value2 = elements[1],
      value3 = elements[2],
      value4 = elements[3],
      value5 = elements[4],
      value6 = elements[5],
      value7 = elements[6],
      value8 = elements[7],
      value9 = elements[8],
      value10 = value9 * value5 - value6 * value8,
      value11 = value6 * value7 - value9 * value4,
      value12 = value8 * value4 - value5 * value7,
      value13 = value * value10 + value2 * value11 + value3 * value12;
    if (value13 === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0);
    const value14 = 1 / value13;
    return elements[0] = value10 * value14, elements[1] = (value3 * value8 - value9 * value2) * value14, elements[2] = (value6 * value2 - value3 * value5) * value14, elements[3] = value11 * value14, elements[4] = (value9 * value - value3 * value7) * value14, elements[5] = (value3 * value4 - value6 * value) * value14, elements[6] = value12 * value14, elements[7] = (value2 * value7 - value8 * value) * value14, elements[8] = (value5 * value - value2 * value4) * value14, this;
  }
  transpose() {
    let value;
    const elements = this.elements;
    return value = elements[1], elements[1] = elements[3], elements[3] = value, value = elements[2], elements[2] = elements[6], elements[6] = value, value = elements[5], elements[5] = elements[7], elements[7] = value, this;
  }
  getNormalMatrix(arg) {
    return this.setFromMatrix4(arg).invert().transpose();
  }
  transposeIntoArray(arg) {
    const elements = this.elements;
    return arg[0] = elements[0], arg[1] = elements[3], arg[2] = elements[6], arg[3] = elements[1], arg[4] = elements[4], arg[5] = elements[7], arg[6] = elements[2], arg[7] = elements[5], arg[8] = elements[8], this;
  }
  setUvTransform(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
    const value = Math.cos(arg5),
      value2 = Math.sin(arg5);
    return this.set(arg3 * value, arg3 * value2, -arg3 * (value * arg6 + value2 * arg7) + arg6 + arg, -arg4 * value2, arg4 * value, -arg4 * (-value2 * arg6 + value * arg7) + arg7 + arg2, 0, 0, 1), this;
  }
  scale(arg, arg2) {
    return fn_ji("Matrix3: .scale() is deprecated. Use .makeScale() instead."), this.premultiply(const_Sa.makeScale(arg, arg2)), this;
  }
  rotate(arg) {
    return fn_ji("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."), this.premultiply(const_Sa.makeRotation(-arg)), this;
  }
  translate(arg, arg2) {
    return fn_ji("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."), this.premultiply(const_Sa.makeTranslation(arg, arg2)), this;
  }
  makeTranslation(arg, arg2) {
    return arg.isVector2 ? this.set(1, 0, arg.x, 0, 1, arg.y, 0, 0, 1) : this.set(1, 0, arg, 0, 1, arg2, 0, 0, 1), this;
  }
  makeRotation(arg) {
    const value = Math.cos(arg),
      value2 = Math.sin(arg);
    return this.set(value, -value2, 0, value2, value, 0, 0, 0, 1), this;
  }
  makeScale(arg, arg2) {
    return this.set(arg, 0, 0, 0, arg2, 0, 0, 0, 1), this;
  }
  equals(arg) {
    const elements = this.elements,
      elements2 = arg.elements;
    for (let count = 0; count < 9; count++) if (elements[count] !== elements2[count]) return !1;
    return !0;
  }
  fromArray(arg, arg2 = 0) {
    for (let count = 0; count < 9; count++) this.elements[count] = arg[count + arg2];
    return this;
  }
  toArray(arg = [], arg2 = 0) {
    const elements = this.elements;
    return arg[arg2] = elements[0], arg[arg2 + 1] = elements[1], arg[arg2 + 2] = elements[2], arg[arg2 + 3] = elements[3], arg[arg2 + 4] = elements[4], arg[arg2 + 5] = elements[5], arg[arg2 + 6] = elements[6], arg[arg2 + 7] = elements[7], arg[arg2 + 8] = elements[8], arg;
  }
  clone() {
    return new this.constructor().fromArray(this.elements);
  }
};

Class_Fl.prototype.isMatrix3 = !0;

const const_Sa = new Class_Fl();

const toXYZ = new Class_Fl().set(.4123908, .3575843, .1804808, .212639, .7151687, .0721923, .0193308, .1191948, .9505322);

const fromXYZ = new Class_Fl().set(3.2409699, -1.5373832, -.4986108, -.9692436, 1.8759675, .0415551, .0556301, -.203977, 1.0569715);

function fn_Fp() {
  const value = {
      enabled: !0,
      workingColorSpace,
      spaces: {},
      convert: function (arg, arg2, arg3) {
        return this.enabled === !1 || arg2 === arg3 || !arg2 || !arg3 || (this.spaces[arg2].transfer === transfer2 && (arg.r = fn_qn(arg.r), arg.g = fn_qn(arg.g), arg.b = fn_qn(arg.b)), this.spaces[arg2].primaries !== this.spaces[arg3].primaries && (arg.applyMatrix3(this.spaces[arg2].toXYZ), arg.applyMatrix3(this.spaces[arg3].fromXYZ)), this.spaces[arg3].transfer === transfer2 && (arg.r = fn_es(arg.r), arg.g = fn_es(arg.g), arg.b = fn_es(arg.b))), arg;
      },
      workingToColorSpace: function (arg, arg2) {
        return this.convert(arg, this.workingColorSpace, arg2);
      },
      colorSpaceToWorking: function (arg, arg2) {
        return this.convert(arg, arg2, this.workingColorSpace);
      },
      getPrimaries: function (arg) {
        return this.spaces[arg].primaries;
      },
      getTransfer: function (arg) {
        return arg === const_li ? transfer : this.spaces[arg].transfer;
      },
      getToneMappingMode: function (arg) {
        return this.spaces[arg].outputColorSpaceConfig.toneMappingMode || "standard";
      },
      getLuminanceCoefficients: function (arg, arg2 = this.workingColorSpace) {
        return arg.fromArray(this.spaces[arg2].luminanceCoefficients);
      },
      define: function (arg) {
        Object.assign(this.spaces, arg);
      },
      _getMatrix: function (arg, arg2, arg3) {
        return arg.copy(this.spaces[arg3].fromXYZ).multiply(this.spaces[arg2].toXYZ);
      },
      _getDrawingBufferColorSpace: function (arg) {
        return this.spaces[arg].outputColorSpaceConfig.drawingBufferColorSpace;
      },
      _getUnpackColorSpace: function (arg = this.workingColorSpace) {
        return this.spaces[arg].workingColorSpaceConfig.unpackColorSpace;
      }
    },
    primaries = [.64, .33, .3, .6, .15, .06],
    luminanceCoefficients = [.2126, .7152, .0722],
    whitePoint = [.3127, .329];
  return value.define({
    [workingColorSpace]: {
      primaries,
      whitePoint,
      transfer,
      toXYZ,
      fromXYZ,
      luminanceCoefficients,
      workingColorSpaceConfig: {
        unpackColorSpace: drawingBufferColorSpace
      },
      outputColorSpaceConfig: {
        drawingBufferColorSpace
      }
    },
    [drawingBufferColorSpace]: {
      primaries,
      whitePoint,
      transfer: transfer2,
      toXYZ,
      fromXYZ,
      luminanceCoefficients,
      outputColorSpaceConfig: {
        drawingBufferColorSpace
      }
    }
  }), value;
}

export const const_Se = fn_Fp();

function fn_qn(arg) {
  return arg < .04045 ? arg * .0773993808 : Math.pow(arg * .9478672986 + .0521327014, 2.4);
}

function fn_es(arg) {
  return arg < .0031308 ? arg * 12.92 : 1.055 * Math.pow(arg, .41666) - .055;
}

let const_Pi;

class Class_Op {
  static getDataURL(arg, arg2 = "image/png") {
    if (/^data:/i.test(arg.src) || typeof HTMLCanvasElement > "u") return arg.src;
    let value;
    if (arg instanceof HTMLCanvasElement) value = arg;else {
      const_Pi === void 0 && (const_Pi = fn_Ys("canvas")), const_Pi.width = arg.width, const_Pi.height = arg.height;
      const context = const_Pi.getContext("2d");
      arg instanceof ImageData ? context.putImageData(arg, 0, 0) : context.drawImage(arg, 0, 0, arg.width, arg.height), value = const_Pi;
    }
    return value.toDataURL(arg2);
  }
  static sRGBToLinear(arg) {
    if (typeof HTMLImageElement < "u" && arg instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && arg instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && arg instanceof ImageBitmap) {
      const value = fn_Ys("canvas");
      value.width = arg.width, value.height = arg.height;
      const context = value.getContext("2d");
      context.drawImage(arg, 0, 0, arg.width, arg.height);
      const imageData = context.getImageData(0, 0, arg.width, arg.height),
        data = imageData.data;
      for (let count = 0; count < data.length; count++) data[count] = fn_qn(data[count] / 255) * 255;
      return context.putImageData(imageData, 0, 0), value;
    } else if (arg.data) {
      const data = arg.data.slice(0);
      for (let count = 0; count < data.length; count++) data instanceof Uint8Array || data instanceof Uint8ClampedArray ? data[count] = Math.floor(fn_qn(data[count] / 255) * 255) : data[count] = fn_qn(data[count]);
      return {
        data,
        width: arg.width,
        height: arg.height
      };
    } else return fn_Re("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."), arg;
  }
}

let const_Bp = 0;

class Class_Ml {
  constructor(data = null) {
    this.isTextureSource = !0, Object.defineProperty(this, "id", {
      value: const_Bp++
    }), this.uuid = generateUUID(), this.data = data, this.dataReady = !0, this.version = 0;
  }
  getSize(arg) {
    const data = this.data;
    return typeof HTMLVideoElement < "u" && data instanceof HTMLVideoElement ? arg.set(data.videoWidth, data.videoHeight, 0) : typeof VideoFrame < "u" && data instanceof VideoFrame ? arg.set(data.displayWidth, data.displayHeight, 0) : data !== null ? arg.set(data.width || 0, data.height || 0, data.depth || 0) : arg.set(0, 0, 0), arg;
  }
  set needsUpdate(arg) {
    arg === !0 && this.version++;
  }
  toJSON(arg) {
    const value = arg === void 0 || typeof arg == "string";
    if (!value && arg.images[this.uuid] !== void 0) return arg.images[this.uuid];
    const value2 = {
        uuid: this.uuid,
        url: ""
      },
      data = this.data;
    if (data !== null) {
      let url;
      if (Array.isArray(data)) {
        url = [];
        for (let count = 0, length = data.length; count < length; count++) data[count].isDataTexture ? url.push(fn_ya(data[count].image)) : url.push(fn_ya(data[count]));
      } else url = fn_ya(data);
      value2.url = url;
    }
    return value || (arg.images[this.uuid] = value2), value2;
  }
}

function fn_ya(arg) {
  return typeof HTMLImageElement < "u" && arg instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && arg instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && arg instanceof ImageBitmap ? Class_Op.getDataURL(arg) : arg.data ? {
    data: Array.from(arg.data),
    width: arg.width,
    height: arg.height,
    type: arg.data.constructor.name
  } : (fn_Re("Texture: Unable to serialize Texture."), {});
}

let const_kp = 0;

const const_ba = new Class_Ul();

export class Class_Mt extends Class_Ci {
  constructor(arg = Class_Mt.DEFAULT_IMAGE, mapping = Class_Mt.DEFAULT_MAPPING, wrapS = wrapR, wrapT = wrapR, magFilter2 = minFilter, minFilter3 = minFilter2, format4 = format, type2 = const_jt, anisotropy = Class_Mt.DEFAULT_ANISOTROPY, colorSpace = const_li) {
    super(), this.isTexture = !0, Object.defineProperty(this, "id", {
      value: const_kp++
    }), this.uuid = generateUUID(), this.name = "", this.source = new Class_Ml(arg), this.mipmaps = [], this.mapping = mapping, this.channel = 0, this.wrapS = wrapS, this.wrapT = wrapT, this.magFilter = magFilter2, this.minFilter = minFilter3, this.anisotropy = anisotropy, this.format = format4, this.internalFormat = null, this.type = type2, this.offset = new Class_Dl(0, 0), this.repeat = new Class_Dl(1, 1), this.center = new Class_Dl(0, 0), this.rotation = 0, this.matrixAutoUpdate = !0, this.matrix = new Class_Fl(), this.generateMipmaps = !0, this.mipmapsAutoUpdate = !0, this.premultiplyAlpha = !1, this.flipY = !0, this.unpackAlignment = 4, this.colorSpace = colorSpace, this.userData = {}, this.updateRanges = [], this.version = 0, this.onUpdate = null, this.renderTarget = null, this.isRenderTargetTexture = !1, this.isArrayTexture = !!(arg && arg.depth && arg.depth > 1), this.pmremVersion = 0, this.isPMREMTexture = !1, this.normalized = !1;
  }
  get width() {
    return this.source.getSize(const_ba).x;
  }
  get height() {
    return this.source.getSize(const_ba).y;
  }
  get depth() {
    return this.source.getSize(const_ba).z;
  }
  get image() {
    return this.source.data;
  }
  set image(data) {
    this.source.data = data;
  }
  updateMatrix() {
    this.matrix.setUvTransform(this.offset.x, this.offset.y, this.repeat.x, this.repeat.y, this.rotation, this.center.x, this.center.y);
  }
  addUpdateRange(start, count) {
    this.updateRanges.push({
      start,
      count
    });
  }
  clearUpdateRanges() {
    this.updateRanges.length = 0;
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(arg) {
    return this.name = arg.name, this.source = arg.source, this.mipmaps = arg.mipmaps.slice(0), this.mapping = arg.mapping, this.channel = arg.channel, this.wrapS = arg.wrapS, this.wrapT = arg.wrapT, this.magFilter = arg.magFilter, this.minFilter = arg.minFilter, this.anisotropy = arg.anisotropy, this.format = arg.format, this.internalFormat = arg.internalFormat, this.type = arg.type, this.normalized = arg.normalized, this.offset.copy(arg.offset), this.repeat.copy(arg.repeat), this.center.copy(arg.center), this.rotation = arg.rotation, this.matrixAutoUpdate = arg.matrixAutoUpdate, this.matrix.copy(arg.matrix), this.generateMipmaps = arg.generateMipmaps, this.mipmapsAutoUpdate = arg.mipmapsAutoUpdate, this.premultiplyAlpha = arg.premultiplyAlpha, this.flipY = arg.flipY, this.unpackAlignment = arg.unpackAlignment, this.colorSpace = arg.colorSpace, this.renderTarget = arg.renderTarget, this.isRenderTargetTexture = arg.isRenderTargetTexture, this.isPMREMTexture = arg.isPMREMTexture, this.isArrayTexture = arg.isArrayTexture, this.userData = JSON.parse(JSON.stringify(arg.userData)), this.needsUpdate = !0, this;
  }
  setValues(arg) {
    for (const value in arg) {
      const value2 = arg[value];
      if (value2 === void 0) {
        fn_Re(`Texture.setValues(): parameter '${value}' has value of undefined.`);
        continue;
      }
      const value3 = this[value];
      if (value3 === void 0) {
        fn_Re(`Texture.setValues(): property '${value}' does not exist.`);
        continue;
      }
      value3 && value2 && value3.isVector2 && value2.isVector2 || value3 && value2 && value3.isVector3 && value2.isVector3 || value3 && value2 && value3.isMatrix3 && value2.isMatrix3 ? value3.copy(value2) : this[value] = value2;
    }
  }
  toJSON(arg) {
    const value = arg === void 0 || typeof arg == "string";
    if (!value && arg.textures[this.uuid] !== void 0) return arg.textures[this.uuid];
    const value2 = {
      metadata: {
        version: 4.7,
        type: "Texture",
        generator: "Texture.toJSON"
      },
      uuid: this.uuid,
      name: this.name,
      image: this.source.toJSON(arg).uuid,
      mapping: this.mapping,
      channel: this.channel,
      repeat: [this.repeat.x, this.repeat.y],
      offset: [this.offset.x, this.offset.y],
      center: [this.center.x, this.center.y],
      rotation: this.rotation,
      wrap: [this.wrapS, this.wrapT],
      format: this.format,
      internalFormat: this.internalFormat,
      type: this.type,
      normalized: this.normalized,
      colorSpace: this.colorSpace,
      minFilter: this.minFilter,
      magFilter: this.magFilter,
      anisotropy: this.anisotropy,
      flipY: this.flipY,
      generateMipmaps: this.generateMipmaps,
      mipmapsAutoUpdate: this.mipmapsAutoUpdate,
      premultiplyAlpha: this.premultiplyAlpha,
      unpackAlignment: this.unpackAlignment
    };
    return Object.keys(this.userData).length > 0 && (value2.userData = this.userData), value || (arg.textures[this.uuid] = value2), value2;
  }
  dispose() {
    this.dispatchEvent({
      type: "dispose"
    });
  }
  transformUv(arg) {
    if (this.mapping !== const_dd) return arg;
    if (arg.applyMatrix3(this.matrix), arg.x < 0 || arg.x > 1) switch (this.wrapS) {
      case const_ss:
        arg.x = arg.x - Math.floor(arg.x);
        break;
      case wrapR:
        arg.x = arg.x < 0 ? 0 : 1;
        break;
      case const_Yr:
        Math.abs(Math.floor(arg.x) % 2) === 1 ? arg.x = Math.ceil(arg.x) - arg.x : arg.x = arg.x - Math.floor(arg.x);
        break;
    }
    if (arg.y < 0 || arg.y > 1) switch (this.wrapT) {
      case const_ss:
        arg.y = arg.y - Math.floor(arg.y);
        break;
      case wrapR:
        arg.y = arg.y < 0 ? 0 : 1;
        break;
      case const_Yr:
        Math.abs(Math.floor(arg.y) % 2) === 1 ? arg.y = Math.ceil(arg.y) - arg.y : arg.y = arg.y - Math.floor(arg.y);
        break;
    }
    return this.flipY && (arg.y = 1 - arg.y), arg;
  }
  set needsUpdate(arg) {
    arg === !0 && (this.version++, this.source.needsUpdate = !0);
  }
  set needsPMREMUpdate(arg) {
    arg === !0 && this.pmremVersion++;
  }
}

Class_Mt.DEFAULT_IMAGE = null, Class_Mt.DEFAULT_MAPPING = const_dd, Class_Mt.DEFAULT_ANISOTROPY = 1;

const Class_Ol = class {
  constructor(arg = 0, arg2 = 0, arg3 = 0, arg4 = 1) {
    this.x = arg, this.y = arg2, this.z = arg3, this.w = arg4;
  }
  get width() {
    return this.z;
  }
  set width(arg) {
    this.z = arg;
  }
  get height() {
    return this.w;
  }
  set height(arg) {
    this.w = arg;
  }
  set(arg, arg2, arg3, arg4) {
    return this.x = arg, this.y = arg2, this.z = arg3, this.w = arg4, this;
  }
  setScalar(arg) {
    return this.x = arg, this.y = arg, this.z = arg, this.w = arg, this;
  }
  setX(arg) {
    return this.x = arg, this;
  }
  setY(arg) {
    return this.y = arg, this;
  }
  setZ(arg) {
    return this.z = arg, this;
  }
  setW(arg) {
    return this.w = arg, this;
  }
  setComponent(arg, arg2) {
    switch (arg) {
      case 0:
        this.x = arg2;
        break;
      case 1:
        this.y = arg2;
        break;
      case 2:
        this.z = arg2;
        break;
      case 3:
        this.w = arg2;
        break;
      default:
        throw new Error("THREE.Vector4: index is out of range: " + arg);
    }
    return this;
  }
  getComponent(arg) {
    switch (arg) {
      case 0:
        return this.x;
      case 1:
        return this.y;
      case 2:
        return this.z;
      case 3:
        return this.w;
      default:
        throw new Error("THREE.Vector4: index is out of range: " + arg);
    }
  }
  clone() {
    return new this.constructor(this.x, this.y, this.z, this.w);
  }
  copy(arg) {
    return this.x = arg.x, this.y = arg.y, this.z = arg.z, this.w = arg.w !== void 0 ? arg.w : 1, this;
  }
  add(arg) {
    return this.x += arg.x, this.y += arg.y, this.z += arg.z, this.w += arg.w, this;
  }
  addScalar(arg) {
    return this.x += arg, this.y += arg, this.z += arg, this.w += arg, this;
  }
  addVectors(arg, arg2) {
    return this.x = arg.x + arg2.x, this.y = arg.y + arg2.y, this.z = arg.z + arg2.z, this.w = arg.w + arg2.w, this;
  }
  addScaledVector(arg, arg2) {
    return this.x += arg.x * arg2, this.y += arg.y * arg2, this.z += arg.z * arg2, this.w += arg.w * arg2, this;
  }
  sub(arg) {
    return this.x -= arg.x, this.y -= arg.y, this.z -= arg.z, this.w -= arg.w, this;
  }
  subScalar(arg) {
    return this.x -= arg, this.y -= arg, this.z -= arg, this.w -= arg, this;
  }
  subVectors(arg, arg2) {
    return this.x = arg.x - arg2.x, this.y = arg.y - arg2.y, this.z = arg.z - arg2.z, this.w = arg.w - arg2.w, this;
  }
  multiply(arg) {
    return this.x *= arg.x, this.y *= arg.y, this.z *= arg.z, this.w *= arg.w, this;
  }
  multiplyScalar(arg) {
    return this.x *= arg, this.y *= arg, this.z *= arg, this.w *= arg, this;
  }
  applyMatrix4(arg) {
    const value = this.x,
      value2 = this.y,
      value3 = this.z,
      value4 = this.w,
      elements = arg.elements;
    return this.x = elements[0] * value + elements[4] * value2 + elements[8] * value3 + elements[12] * value4, this.y = elements[1] * value + elements[5] * value2 + elements[9] * value3 + elements[13] * value4, this.z = elements[2] * value + elements[6] * value2 + elements[10] * value3 + elements[14] * value4, this.w = elements[3] * value + elements[7] * value2 + elements[11] * value3 + elements[15] * value4, this;
  }
  divide(arg) {
    return this.x /= arg.x, this.y /= arg.y, this.z /= arg.z, this.w /= arg.w, this;
  }
  divideScalar(arg) {
    return this.multiplyScalar(1 / arg);
  }
  setAxisAngleFromQuaternion(arg) {
    this.w = 2 * Math.acos(arg.w);
    const value = Math.sqrt(1 - arg.w * arg.w);
    return value < 1e-4 ? (this.x = 1, this.y = 0, this.z = 0) : (this.x = arg.x / value, this.y = arg.y / value, this.z = arg.z / value), this;
  }
  setAxisAngleFromRotationMatrix(arg) {
    let PI, value, value2, value3;
    const elements = arg.elements,
      value4 = elements[0],
      value5 = elements[4],
      value6 = elements[8],
      value7 = elements[1],
      value8 = elements[5],
      value9 = elements[9],
      value10 = elements[2],
      value11 = elements[6],
      value12 = elements[10];
    if (Math.abs(value5 - value7) < .01 && Math.abs(value6 - value10) < .01 && Math.abs(value9 - value11) < .01) {
      if (Math.abs(value5 + value7) < .1 && Math.abs(value6 + value10) < .1 && Math.abs(value9 + value11) < .1 && Math.abs(value4 + value8 + value12 - 3) < .1) return this.set(1, 0, 0, 0), this;
      PI = Math.PI;
      const value14 = (value4 + 1) / 2,
        value15 = (value8 + 1) / 2,
        value16 = (value12 + 1) / 2,
        value17 = (value5 + value7) / 4,
        value18 = (value6 + value10) / 4,
        value19 = (value9 + value11) / 4;
      return value14 > value15 && value14 > value16 ? value14 < .01 ? (value = 0, value2 = .707106781, value3 = .707106781) : (value = Math.sqrt(value14), value2 = value17 / value, value3 = value18 / value) : value15 > value16 ? value15 < .01 ? (value = .707106781, value2 = 0, value3 = .707106781) : (value2 = Math.sqrt(value15), value = value17 / value2, value3 = value19 / value2) : value16 < .01 ? (value = .707106781, value2 = .707106781, value3 = 0) : (value3 = Math.sqrt(value16), value = value18 / value3, value2 = value19 / value3), this.set(value, value2, value3, PI), this;
    }
    let value13 = Math.sqrt((value11 - value9) * (value11 - value9) + (value6 - value10) * (value6 - value10) + (value7 - value5) * (value7 - value5));
    return Math.abs(value13) < .001 && (value13 = 1), this.x = (value11 - value9) / value13, this.y = (value6 - value10) / value13, this.z = (value7 - value5) / value13, this.w = Math.acos((value4 + value8 + value12 - 1) / 2), this;
  }
  setFromMatrixPosition(arg) {
    const elements = arg.elements;
    return this.x = elements[12], this.y = elements[13], this.z = elements[14], this.w = elements[15], this;
  }
  min(arg) {
    return this.x = Math.min(this.x, arg.x), this.y = Math.min(this.y, arg.y), this.z = Math.min(this.z, arg.z), this.w = Math.min(this.w, arg.w), this;
  }
  max(arg) {
    return this.x = Math.max(this.x, arg.x), this.y = Math.max(this.y, arg.y), this.z = Math.max(this.z, arg.z), this.w = Math.max(this.w, arg.w), this;
  }
  clamp(arg, arg2) {
    return this.x = clamp(this.x, arg.x, arg2.x), this.y = clamp(this.y, arg.y, arg2.y), this.z = clamp(this.z, arg.z, arg2.z), this.w = clamp(this.w, arg.w, arg2.w), this;
  }
  clampScalar(arg, arg2) {
    return this.x = clamp(this.x, arg, arg2), this.y = clamp(this.y, arg, arg2), this.z = clamp(this.z, arg, arg2), this.w = clamp(this.w, arg, arg2), this;
  }
  clampLength(arg, arg2) {
    const value = this.length();
    return this.divideScalar(value || 1).multiplyScalar(clamp(value, arg, arg2));
  }
  floor() {
    return this.x = Math.floor(this.x), this.y = Math.floor(this.y), this.z = Math.floor(this.z), this.w = Math.floor(this.w), this;
  }
  ceil() {
    return this.x = Math.ceil(this.x), this.y = Math.ceil(this.y), this.z = Math.ceil(this.z), this.w = Math.ceil(this.w), this;
  }
  round() {
    return this.x = Math.round(this.x), this.y = Math.round(this.y), this.z = Math.round(this.z), this.w = Math.round(this.w), this;
  }
  roundToZero() {
    return this.x = Math.trunc(this.x), this.y = Math.trunc(this.y), this.z = Math.trunc(this.z), this.w = Math.trunc(this.w), this;
  }
  negate() {
    return this.x = -this.x, this.y = -this.y, this.z = -this.z, this.w = -this.w, this;
  }
  dot(arg) {
    return this.x * arg.x + this.y * arg.y + this.z * arg.z + this.w * arg.w;
  }
  lengthSq() {
    return this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w;
  }
  length() {
    return Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z + this.w * this.w);
  }
  manhattanLength() {
    return Math.abs(this.x) + Math.abs(this.y) + Math.abs(this.z) + Math.abs(this.w);
  }
  normalize() {
    return this.divideScalar(this.length() || 1);
  }
  setLength(arg) {
    return this.normalize().multiplyScalar(arg);
  }
  lerp(arg, arg2) {
    return this.x += (arg.x - this.x) * arg2, this.y += (arg.y - this.y) * arg2, this.z += (arg.z - this.z) * arg2, this.w += (arg.w - this.w) * arg2, this;
  }
  lerpVectors(arg, arg2, arg3) {
    return this.x = arg.x + (arg2.x - arg.x) * arg3, this.y = arg.y + (arg2.y - arg.y) * arg3, this.z = arg.z + (arg2.z - arg.z) * arg3, this.w = arg.w + (arg2.w - arg.w) * arg3, this;
  }
  equals(arg) {
    return arg.x === this.x && arg.y === this.y && arg.z === this.z && arg.w === this.w;
  }
  fromArray(arg, arg2 = 0) {
    return this.x = arg[arg2], this.y = arg[arg2 + 1], this.z = arg[arg2 + 2], this.w = arg[arg2 + 3], this;
  }
  toArray(arg = [], arg2 = 0) {
    return arg[arg2] = this.x, arg[arg2 + 1] = this.y, arg[arg2 + 2] = this.z, arg[arg2 + 3] = this.w, arg;
  }
  fromBufferAttribute(arg, arg2) {
    return this.x = arg.getX(arg2), this.y = arg.getY(arg2), this.z = arg.getZ(arg2), this.w = arg.getW(arg2), this;
  }
  random() {
    return this.x = Math.random(), this.y = Math.random(), this.z = Math.random(), this.w = Math.random(), this;
  }
  *[Symbol.iterator]() {
    yield this.x, yield this.y, yield this.z, yield this.w;
  }
};

Class_Ol.prototype.isVector4 = !0;

class Class_zp extends Class_Ci {
  constructor(width = 1, height = 1, arg = {}) {
    super(), arg = Object.assign({
      generateMipmaps: !1,
      internalFormat: null,
      minFilter,
      depthBuffer: !0,
      stencilBuffer: !1,
      resolveColorBuffer: !0,
      resolveDepthBuffer: !0,
      resolveStencilBuffer: !0,
      storeMultisampledColorBuffer: !0,
      storeMultisampledDepthBuffer: !0,
      storeMultisampledStencilBuffer: !0,
      depthTexture: null,
      samples: 0,
      count: 1,
      depth: 1,
      multiview: !1,
      useArrayDepthTexture: !1
    }, arg), this.isRenderTarget = !0, this.width = width, this.height = height, this.depth = arg.depth, this.scissor = new Class_Ol(0, 0, width, height), this.scissorTest = !1, this.viewport = new Class_Ol(0, 0, width, height), this.textures = [];
    const count = arg.count;
    for (let count2 = 0; count2 < count; count2++) this.textures[count2] = new Class_Mt({
      width,
      height,
      depth: arg.depth
    }), this.textures[count2].isRenderTargetTexture = !0, this.textures[count2].renderTarget = this;
    this._setTextureOptions(arg), this.depthBuffer = arg.depthBuffer, this.stencilBuffer = arg.stencilBuffer, this.resolveColorBuffer = arg.resolveColorBuffer, this.resolveDepthBuffer = arg.resolveDepthBuffer, this.resolveStencilBuffer = arg.resolveStencilBuffer, this.storeMultisampledColorBuffer = arg.storeMultisampledColorBuffer, this.storeMultisampledDepthBuffer = arg.storeMultisampledDepthBuffer, this.storeMultisampledStencilBuffer = arg.storeMultisampledStencilBuffer, this._depthTexture = null, this.depthTexture = arg.depthTexture, this.samples = arg.samples, this.multiview = arg.multiview, this.useArrayDepthTexture = arg.useArrayDepthTexture;
  }
  _setTextureOptions(arg = {}) {
    const value = {
      minFilter,
      generateMipmaps: !1,
      flipY: !1,
      internalFormat: null
    };
    arg.mapping !== void 0 && (value.mapping = arg.mapping), arg.wrapS !== void 0 && (value.wrapS = arg.wrapS), arg.wrapT !== void 0 && (value.wrapT = arg.wrapT), arg.wrapR !== void 0 && (value.wrapR = arg.wrapR), arg.magFilter !== void 0 && (value.magFilter = arg.magFilter), arg.minFilter !== void 0 && (value.minFilter = arg.minFilter), arg.format !== void 0 && (value.format = arg.format), arg.type !== void 0 && (value.type = arg.type), arg.anisotropy !== void 0 && (value.anisotropy = arg.anisotropy), arg.colorSpace !== void 0 && (value.colorSpace = arg.colorSpace), arg.flipY !== void 0 && (value.flipY = arg.flipY), arg.generateMipmaps !== void 0 && (value.generateMipmaps = arg.generateMipmaps), arg.mipmapsAutoUpdate !== void 0 && (value.mipmapsAutoUpdate = arg.mipmapsAutoUpdate), arg.internalFormat !== void 0 && (value.internalFormat = arg.internalFormat);
    for (let count = 0; count < this.textures.length; count++) this.textures[count].setValues(value);
  }
  get texture() {
    return this.textures[0];
  }
  set texture(arg) {
    this.textures[0] = arg;
  }
  set depthTexture(_depthTexture) {
    this._depthTexture !== null && this._depthTexture.renderTarget === this && (this._depthTexture.renderTarget = null), _depthTexture !== null && _depthTexture.renderTarget === null && (_depthTexture.renderTarget = this), this._depthTexture = _depthTexture;
  }
  get depthTexture() {
    return this._depthTexture;
  }
  setSize(width, height, depth = 1) {
    if (this.width !== width || this.height !== height || this.depth !== depth) {
      this.width = width, this.height = height, this.depth = depth;
      for (let count = 0, length = this.textures.length; count < length; count++) this.textures[count].image.width = width, this.textures[count].image.height = height, this.textures[count].image.depth = depth, this.textures[count].isData3DTexture !== !0 && (this.textures[count].isArrayTexture = this.textures[count].image.depth > 1);
      this.dispose();
    }
    this.viewport.set(0, 0, width, height), this.scissor.set(0, 0, width, height);
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(arg) {
    this.width = arg.width, this.height = arg.height, this.depth = arg.depth, this.scissor.copy(arg.scissor), this.scissorTest = arg.scissorTest, this.viewport.copy(arg.viewport), this.textures.length = 0;
    for (let count = 0, length = arg.textures.length; count < length; count++) {
      this.textures[count] = arg.textures[count].clone(), this.textures[count].isRenderTargetTexture = !0, this.textures[count].renderTarget = this;
      const value = Object.assign({}, arg.textures[count].image);
      this.textures[count].source = new Class_Ml(value);
    }
    if (this.depthBuffer = arg.depthBuffer, this.stencilBuffer = arg.stencilBuffer, this.resolveColorBuffer = arg.resolveColorBuffer, this.resolveDepthBuffer = arg.resolveDepthBuffer, this.resolveStencilBuffer = arg.resolveStencilBuffer, this.storeMultisampledColorBuffer = arg.storeMultisampledColorBuffer, this.storeMultisampledDepthBuffer = arg.storeMultisampledDepthBuffer, this.storeMultisampledStencilBuffer = arg.storeMultisampledStencilBuffer, arg.depthTexture !== null) {
      if (arg.depthTexture.renderTarget === arg) {
        const depthTexture = arg.depthTexture.clone();
        depthTexture.renderTarget = null, this.depthTexture = depthTexture;
      } else this.depthTexture = arg.depthTexture;
    } else this.depthTexture = null;
    return this.samples = arg.samples, this.multiview = arg.multiview, this.useArrayDepthTexture = arg.useArrayDepthTexture, this;
  }
  dispose() {
    this.dispatchEvent({
      type: "dispose"
    });
  }
}

class Class_In extends Class_zp {
  constructor(arg = 1, arg2 = 1, arg3 = {}) {
    super(arg, arg2, arg3), this.isWebGLRenderTarget = !0;
  }
}

class Class_Ad extends Class_Mt {
  constructor(data = null, width = 1, height = 1, depth = 1) {
    super(null), this.isDataArrayTexture = !0, this.image = {
      data,
      width,
      height,
      depth
    }, this.magFilter = magFilter, this.minFilter = magFilter, this.wrapR = wrapR, this.generateMipmaps = !1, this.flipY = !1, this.unpackAlignment = 1, this.layerUpdates = new Set();
  }
  copy(arg) {
    return super.copy(arg), this.wrapR = arg.wrapR, this;
  }
  addLayerUpdate(arg) {
    this.layerUpdates.add(arg);
  }
  clearLayerUpdates() {
    this.layerUpdates.clear();
  }
}

class Class_Hp extends Class_Mt {
  constructor(data = null, width = 1, height = 1, depth = 1) {
    super(null), this.isData3DTexture = !0, this.image = {
      data,
      width,
      height,
      depth
    }, this.magFilter = magFilter, this.minFilter = magFilter, this.wrapR = wrapR, this.generateMipmaps = !1, this.flipY = !1, this.unpackAlignment = 1;
  }
  copy(arg) {
    return super.copy(arg), this.wrapR = arg.wrapR, this;
  }
}

export const Class_ia = class value {
  constructor(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11, arg12, arg13, arg14, arg15, arg16) {
    this.elements = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], arg !== void 0 && this.set(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11, arg12, arg13, arg14, arg15, arg16);
  }
  set(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11, arg12, arg13, arg14, arg15, arg16) {
    const elements = this.elements;
    return elements[0] = arg, elements[4] = arg2, elements[8] = arg3, elements[12] = arg4, elements[1] = arg5, elements[5] = arg6, elements[9] = arg7, elements[13] = arg8, elements[2] = arg9, elements[6] = arg10, elements[10] = arg11, elements[14] = arg12, elements[3] = arg13, elements[7] = arg14, elements[11] = arg15, elements[15] = arg16, this;
  }
  identity() {
    return this.set(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
  }
  clone() {
    return new value().fromArray(this.elements);
  }
  copy(arg) {
    const elements = this.elements,
      elements2 = arg.elements;
    return elements[0] = elements2[0], elements[1] = elements2[1], elements[2] = elements2[2], elements[3] = elements2[3], elements[4] = elements2[4], elements[5] = elements2[5], elements[6] = elements2[6], elements[7] = elements2[7], elements[8] = elements2[8], elements[9] = elements2[9], elements[10] = elements2[10], elements[11] = elements2[11], elements[12] = elements2[12], elements[13] = elements2[13], elements[14] = elements2[14], elements[15] = elements2[15], this;
  }
  copyPosition(arg) {
    const elements = this.elements,
      elements2 = arg.elements;
    return elements[12] = elements2[12], elements[13] = elements2[13], elements[14] = elements2[14], this;
  }
  setFromMatrix3(arg) {
    const elements = arg.elements;
    return this.set(elements[0], elements[3], elements[6], 0, elements[1], elements[4], elements[7], 0, elements[2], elements[5], elements[8], 0, 0, 0, 0, 1), this;
  }
  extractBasis(arg, arg2, arg3) {
    return this.determinantAffine() === 0 ? (arg.set(1, 0, 0), arg2.set(0, 1, 0), arg3.set(0, 0, 1), this) : (arg.setFromMatrixColumn(this, 0), arg2.setFromMatrixColumn(this, 1), arg3.setFromMatrixColumn(this, 2), this);
  }
  makeBasis(arg, arg2, arg3) {
    return this.set(arg.x, arg2.x, arg3.x, 0, arg.y, arg2.y, arg3.y, 0, arg.z, arg2.z, arg3.z, 0, 0, 0, 0, 1), this;
  }
  extractRotation(arg) {
    if (arg.determinantAffine() === 0) return this.identity();
    const elements = this.elements,
      elements2 = arg.elements,
      value2 = 1 / const_Li2.setFromMatrixColumn(arg, 0).length(),
      value3 = 1 / const_Li2.setFromMatrixColumn(arg, 1).length(),
      value4 = 1 / const_Li2.setFromMatrixColumn(arg, 2).length();
    return elements[0] = elements2[0] * value2, elements[1] = elements2[1] * value2, elements[2] = elements2[2] * value2, elements[3] = 0, elements[4] = elements2[4] * value3, elements[5] = elements2[5] * value3, elements[6] = elements2[6] * value3, elements[7] = 0, elements[8] = elements2[8] * value4, elements[9] = elements2[9] * value4, elements[10] = elements2[10] * value4, elements[11] = 0, elements[12] = 0, elements[13] = 0, elements[14] = 0, elements[15] = 1, this;
  }
  makeRotationFromEuler(arg) {
    const elements = this.elements,
      value2 = arg.x,
      value3 = arg.y,
      value4 = arg.z,
      value5 = Math.cos(value2),
      value6 = Math.sin(value2),
      value7 = Math.cos(value3),
      value8 = Math.sin(value3),
      value9 = Math.cos(value4),
      value10 = Math.sin(value4);
    if (arg.order === "XYZ") {
      const value11 = value5 * value9,
        value12 = value5 * value10,
        value13 = value6 * value9,
        value14 = value6 * value10;
      elements[0] = value7 * value9, elements[4] = -value7 * value10, elements[8] = value8, elements[1] = value12 + value13 * value8, elements[5] = value11 - value14 * value8, elements[9] = -value6 * value7, elements[2] = value14 - value11 * value8, elements[6] = value13 + value12 * value8, elements[10] = value5 * value7;
    } else if (arg.order === "YXZ") {
      const value11 = value7 * value9,
        value12 = value7 * value10,
        value13 = value8 * value9,
        value14 = value8 * value10;
      elements[0] = value11 + value14 * value6, elements[4] = value13 * value6 - value12, elements[8] = value5 * value8, elements[1] = value5 * value10, elements[5] = value5 * value9, elements[9] = -value6, elements[2] = value12 * value6 - value13, elements[6] = value14 + value11 * value6, elements[10] = value5 * value7;
    } else if (arg.order === "ZXY") {
      const value11 = value7 * value9,
        value12 = value7 * value10,
        value13 = value8 * value9,
        value14 = value8 * value10;
      elements[0] = value11 - value14 * value6, elements[4] = -value5 * value10, elements[8] = value13 + value12 * value6, elements[1] = value12 + value13 * value6, elements[5] = value5 * value9, elements[9] = value14 - value11 * value6, elements[2] = -value5 * value8, elements[6] = value6, elements[10] = value5 * value7;
    } else if (arg.order === "ZYX") {
      const value11 = value5 * value9,
        value12 = value5 * value10,
        value13 = value6 * value9,
        value14 = value6 * value10;
      elements[0] = value7 * value9, elements[4] = value13 * value8 - value12, elements[8] = value11 * value8 + value14, elements[1] = value7 * value10, elements[5] = value14 * value8 + value11, elements[9] = value12 * value8 - value13, elements[2] = -value8, elements[6] = value6 * value7, elements[10] = value5 * value7;
    } else if (arg.order === "YZX") {
      const value11 = value5 * value7,
        value12 = value5 * value8,
        value13 = value6 * value7,
        value14 = value6 * value8;
      elements[0] = value7 * value9, elements[4] = value14 - value11 * value10, elements[8] = value13 * value10 + value12, elements[1] = value10, elements[5] = value5 * value9, elements[9] = -value6 * value9, elements[2] = -value8 * value9, elements[6] = value12 * value10 + value13, elements[10] = value11 - value14 * value10;
    } else if (arg.order === "XZY") {
      const value11 = value5 * value7,
        value12 = value5 * value8,
        value13 = value6 * value7,
        value14 = value6 * value8;
      elements[0] = value7 * value9, elements[4] = -value10, elements[8] = value8 * value9, elements[1] = value11 * value10 + value14, elements[5] = value5 * value9, elements[9] = value12 * value10 - value13, elements[2] = value13 * value10 - value12, elements[6] = value6 * value9, elements[10] = value14 * value10 + value11;
    }
    return elements[3] = 0, elements[7] = 0, elements[11] = 0, elements[12] = 0, elements[13] = 0, elements[14] = 0, elements[15] = 1, this;
  }
  makeRotationFromQuaternion(arg) {
    return this.compose(const_Gp, arg, const_Vp2);
  }
  lookAt(arg, arg2, arg3) {
    const elements = this.elements;
    return const_Jt2.subVectors(arg, arg2), const_Jt2.lengthSq() === 0 && (const_Jt2.z = 1), const_Jt2.normalize(), const_ei.crossVectors(arg3, const_Jt2), const_ei.lengthSq() === 0 && (Math.abs(arg3.z) === 1 ? const_Jt2.x += 1e-4 : const_Jt2.z += 1e-4, const_Jt2.normalize(), const_ei.crossVectors(arg3, const_Jt2)), const_ei.normalize(), const_sr2.crossVectors(const_Jt2, const_ei), elements[0] = const_ei.x, elements[4] = const_sr2.x, elements[8] = const_Jt2.x, elements[1] = const_ei.y, elements[5] = const_sr2.y, elements[9] = const_Jt2.y, elements[2] = const_ei.z, elements[6] = const_sr2.z, elements[10] = const_Jt2.z, this;
  }
  multiply(arg) {
    return this.multiplyMatrices(this, arg);
  }
  premultiply(arg) {
    return this.multiplyMatrices(arg, this);
  }
  multiplyMatrices(arg, arg2) {
    const elements = arg.elements,
      elements2 = arg2.elements,
      elements3 = this.elements,
      value2 = elements[0],
      value3 = elements[4],
      value4 = elements[8],
      value5 = elements[12],
      value6 = elements[1],
      value7 = elements[5],
      value8 = elements[9],
      value9 = elements[13],
      value10 = elements[2],
      value11 = elements[6],
      value12 = elements[10],
      value13 = elements[14],
      value14 = elements[3],
      value15 = elements[7],
      value16 = elements[11],
      value17 = elements[15],
      value18 = elements2[0],
      value19 = elements2[4],
      value20 = elements2[8],
      value21 = elements2[12],
      value22 = elements2[1],
      value23 = elements2[5],
      value24 = elements2[9],
      value25 = elements2[13],
      value26 = elements2[2],
      value27 = elements2[6],
      value28 = elements2[10],
      value29 = elements2[14],
      value30 = elements2[3],
      value31 = elements2[7],
      value32 = elements2[11],
      value33 = elements2[15];
    return elements3[0] = value2 * value18 + value3 * value22 + value4 * value26 + value5 * value30, elements3[4] = value2 * value19 + value3 * value23 + value4 * value27 + value5 * value31, elements3[8] = value2 * value20 + value3 * value24 + value4 * value28 + value5 * value32, elements3[12] = value2 * value21 + value3 * value25 + value4 * value29 + value5 * value33, elements3[1] = value6 * value18 + value7 * value22 + value8 * value26 + value9 * value30, elements3[5] = value6 * value19 + value7 * value23 + value8 * value27 + value9 * value31, elements3[9] = value6 * value20 + value7 * value24 + value8 * value28 + value9 * value32, elements3[13] = value6 * value21 + value7 * value25 + value8 * value29 + value9 * value33, elements3[2] = value10 * value18 + value11 * value22 + value12 * value26 + value13 * value30, elements3[6] = value10 * value19 + value11 * value23 + value12 * value27 + value13 * value31, elements3[10] = value10 * value20 + value11 * value24 + value12 * value28 + value13 * value32, elements3[14] = value10 * value21 + value11 * value25 + value12 * value29 + value13 * value33, elements3[3] = value14 * value18 + value15 * value22 + value16 * value26 + value17 * value30, elements3[7] = value14 * value19 + value15 * value23 + value16 * value27 + value17 * value31, elements3[11] = value14 * value20 + value15 * value24 + value16 * value28 + value17 * value32, elements3[15] = value14 * value21 + value15 * value25 + value16 * value29 + value17 * value33, this;
  }
  multiplyScalar(arg) {
    const elements = this.elements;
    return elements[0] *= arg, elements[4] *= arg, elements[8] *= arg, elements[12] *= arg, elements[1] *= arg, elements[5] *= arg, elements[9] *= arg, elements[13] *= arg, elements[2] *= arg, elements[6] *= arg, elements[10] *= arg, elements[14] *= arg, elements[3] *= arg, elements[7] *= arg, elements[11] *= arg, elements[15] *= arg, this;
  }
  determinant() {
    const elements = this.elements,
      value2 = elements[0],
      value3 = elements[4],
      value4 = elements[8],
      value5 = elements[12],
      value6 = elements[1],
      value7 = elements[5],
      value8 = elements[9],
      value9 = elements[13],
      value10 = elements[2],
      value11 = elements[6],
      value12 = elements[10],
      value13 = elements[14],
      value14 = elements[3],
      value15 = elements[7],
      value16 = elements[11],
      value17 = elements[15],
      value18 = value8 * value13 - value9 * value12,
      value19 = value7 * value13 - value9 * value11,
      value20 = value7 * value12 - value8 * value11,
      value21 = value6 * value13 - value9 * value10,
      value22 = value6 * value12 - value8 * value10,
      value23 = value6 * value11 - value7 * value10;
    return value2 * (value15 * value18 - value16 * value19 + value17 * value20) - value3 * (value14 * value18 - value16 * value21 + value17 * value22) + value4 * (value14 * value19 - value15 * value21 + value17 * value23) - value5 * (value14 * value20 - value15 * value22 + value16 * value23);
  }
  determinantAffine() {
    const elements = this.elements,
      value2 = elements[0],
      value3 = elements[4],
      value4 = elements[8],
      value5 = elements[1],
      value6 = elements[5],
      value7 = elements[9],
      value8 = elements[2],
      value9 = elements[6],
      value10 = elements[10];
    return value2 * (value6 * value10 - value7 * value9) - value3 * (value5 * value10 - value7 * value8) + value4 * (value5 * value9 - value6 * value8);
  }
  transpose() {
    const elements = this.elements;
    let value2;
    return value2 = elements[1], elements[1] = elements[4], elements[4] = value2, value2 = elements[2], elements[2] = elements[8], elements[8] = value2, value2 = elements[6], elements[6] = elements[9], elements[9] = value2, value2 = elements[3], elements[3] = elements[12], elements[12] = value2, value2 = elements[7], elements[7] = elements[13], elements[13] = value2, value2 = elements[11], elements[11] = elements[14], elements[14] = value2, this;
  }
  setPosition(arg, arg2, arg3) {
    const elements = this.elements;
    return arg.isVector3 ? (elements[12] = arg.x, elements[13] = arg.y, elements[14] = arg.z) : (elements[12] = arg, elements[13] = arg2, elements[14] = arg3), this;
  }
  invert() {
    const elements = this.elements,
      value2 = elements[0],
      value3 = elements[1],
      value4 = elements[2],
      value5 = elements[3],
      value6 = elements[4],
      value7 = elements[5],
      value8 = elements[6],
      value9 = elements[7],
      value10 = elements[8],
      value11 = elements[9],
      value12 = elements[10],
      value13 = elements[11],
      value14 = elements[12],
      value15 = elements[13],
      value16 = elements[14],
      value17 = elements[15],
      value18 = value2 * value7 - value3 * value6,
      value19 = value2 * value8 - value4 * value6,
      value20 = value2 * value9 - value5 * value6,
      value21 = value3 * value8 - value4 * value7,
      value22 = value3 * value9 - value5 * value7,
      value23 = value4 * value9 - value5 * value8,
      value24 = value10 * value15 - value11 * value14,
      value25 = value10 * value16 - value12 * value14,
      value26 = value10 * value17 - value13 * value14,
      value27 = value11 * value16 - value12 * value15,
      value28 = value11 * value17 - value13 * value15,
      value29 = value12 * value17 - value13 * value16,
      value30 = value18 * value29 - value19 * value28 + value20 * value27 + value21 * value26 - value22 * value25 + value23 * value24;
    if (value30 === 0) return this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    const value31 = 1 / value30;
    return elements[0] = (value7 * value29 - value8 * value28 + value9 * value27) * value31, elements[1] = (value4 * value28 - value3 * value29 - value5 * value27) * value31, elements[2] = (value15 * value23 - value16 * value22 + value17 * value21) * value31, elements[3] = (value12 * value22 - value11 * value23 - value13 * value21) * value31, elements[4] = (value8 * value26 - value6 * value29 - value9 * value25) * value31, elements[5] = (value2 * value29 - value4 * value26 + value5 * value25) * value31, elements[6] = (value16 * value20 - value14 * value23 - value17 * value19) * value31, elements[7] = (value10 * value23 - value12 * value20 + value13 * value19) * value31, elements[8] = (value6 * value28 - value7 * value26 + value9 * value24) * value31, elements[9] = (value3 * value26 - value2 * value28 - value5 * value24) * value31, elements[10] = (value14 * value22 - value15 * value20 + value17 * value18) * value31, elements[11] = (value11 * value20 - value10 * value22 - value13 * value18) * value31, elements[12] = (value7 * value25 - value6 * value27 - value8 * value24) * value31, elements[13] = (value2 * value27 - value3 * value25 + value4 * value24) * value31, elements[14] = (value15 * value19 - value14 * value21 - value16 * value18) * value31, elements[15] = (value10 * value21 - value11 * value19 + value12 * value18) * value31, this;
  }
  scale(arg) {
    const elements = this.elements,
      value2 = arg.x,
      value3 = arg.y,
      value4 = arg.z;
    return elements[0] *= value2, elements[4] *= value3, elements[8] *= value4, elements[1] *= value2, elements[5] *= value3, elements[9] *= value4, elements[2] *= value2, elements[6] *= value3, elements[10] *= value4, elements[3] *= value2, elements[7] *= value3, elements[11] *= value4, this;
  }
  getMaxScaleOnAxis() {
    const elements = this.elements,
      value2 = elements[0] * elements[0] + elements[1] * elements[1] + elements[2] * elements[2],
      value3 = elements[4] * elements[4] + elements[5] * elements[5] + elements[6] * elements[6],
      value4 = elements[8] * elements[8] + elements[9] * elements[9] + elements[10] * elements[10];
    return Math.sqrt(Math.max(value2, value3, value4));
  }
  makeTranslation(arg, arg2, arg3) {
    return arg.isVector3 ? this.set(1, 0, 0, arg.x, 0, 1, 0, arg.y, 0, 0, 1, arg.z, 0, 0, 0, 1) : this.set(1, 0, 0, arg, 0, 1, 0, arg2, 0, 0, 1, arg3, 0, 0, 0, 1), this;
  }
  makeRotationX(arg) {
    const value2 = Math.cos(arg),
      value3 = Math.sin(arg);
    return this.set(1, 0, 0, 0, 0, value2, -value3, 0, 0, value3, value2, 0, 0, 0, 0, 1), this;
  }
  makeRotationY(arg) {
    const value2 = Math.cos(arg),
      value3 = Math.sin(arg);
    return this.set(value2, 0, value3, 0, 0, 1, 0, 0, -value3, 0, value2, 0, 0, 0, 0, 1), this;
  }
  makeRotationZ(arg) {
    const value2 = Math.cos(arg),
      value3 = Math.sin(arg);
    return this.set(value2, -value3, 0, 0, value3, value2, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1), this;
  }
  makeRotationAxis(arg, arg2) {
    const value2 = Math.cos(arg2),
      value3 = Math.sin(arg2),
      value4 = 1 - value2,
      value5 = arg.x,
      value6 = arg.y,
      value7 = arg.z,
      value8 = value4 * value5,
      value9 = value4 * value6;
    return this.set(value8 * value5 + value2, value8 * value6 - value3 * value7, value8 * value7 + value3 * value6, 0, value8 * value6 + value3 * value7, value9 * value6 + value2, value9 * value7 - value3 * value5, 0, value8 * value7 - value3 * value6, value9 * value7 + value3 * value5, value4 * value7 * value7 + value2, 0, 0, 0, 0, 1), this;
  }
  makeScale(arg, arg2, arg3) {
    return this.set(arg, 0, 0, 0, 0, arg2, 0, 0, 0, 0, arg3, 0, 0, 0, 0, 1), this;
  }
  makeShear(arg, arg2, arg3, arg4, arg5, arg6) {
    return this.set(1, arg3, arg5, 0, arg, 1, arg6, 0, arg2, arg4, 1, 0, 0, 0, 0, 1), this;
  }
  compose(arg, arg2, arg3) {
    const elements = this.elements,
      _x = arg2._x,
      _y = arg2._y,
      _z = arg2._z,
      _w = arg2._w,
      value2 = _x + _x,
      value3 = _y + _y,
      value4 = _z + _z,
      value5 = _x * value2,
      value6 = _x * value3,
      value7 = _x * value4,
      value8 = _y * value3,
      value9 = _y * value4,
      value10 = _z * value4,
      value11 = _w * value2,
      value12 = _w * value3,
      value13 = _w * value4,
      value14 = arg3.x,
      value15 = arg3.y,
      value16 = arg3.z;
    return elements[0] = (1 - (value8 + value10)) * value14, elements[1] = (value6 + value13) * value14, elements[2] = (value7 - value12) * value14, elements[3] = 0, elements[4] = (value6 - value13) * value15, elements[5] = (1 - (value5 + value10)) * value15, elements[6] = (value9 + value11) * value15, elements[7] = 0, elements[8] = (value7 + value12) * value16, elements[9] = (value9 - value11) * value16, elements[10] = (1 - (value5 + value8)) * value16, elements[11] = 0, elements[12] = arg.x, elements[13] = arg.y, elements[14] = arg.z, elements[15] = 1, this;
  }
  decompose(arg, arg2, arg3) {
    const elements = this.elements;
    arg.x = elements[12], arg.y = elements[13], arg.z = elements[14];
    const value2 = this.determinantAffine();
    if (value2 === 0) return arg3.set(1, 1, 1), arg2.identity(), this;
    let value3 = const_Li2.set(elements[0], elements[1], elements[2]).length();
    const value4 = const_Li2.set(elements[4], elements[5], elements[6]).length(),
      value5 = const_Li2.set(elements[8], elements[9], elements[10]).length();
    value2 < 0 && (value3 = -value3), const_hn.copy(this);
    const value6 = 1 / value3,
      value7 = 1 / value4,
      value8 = 1 / value5;
    return const_hn.elements[0] *= value6, const_hn.elements[1] *= value6, const_hn.elements[2] *= value6, const_hn.elements[4] *= value7, const_hn.elements[5] *= value7, const_hn.elements[6] *= value7, const_hn.elements[8] *= value8, const_hn.elements[9] *= value8, const_hn.elements[10] *= value8, arg2.setFromRotationMatrix(const_hn), arg3.x = value3, arg3.y = value4, arg3.z = value5, this;
  }
  makePerspective(arg, arg2, arg3, arg4, arg5, arg6, arg7 = coordinateSystem, arg8 = !1) {
    const elements = this.elements,
      value2 = 2 * arg5 / (arg2 - arg),
      value3 = 2 * arg5 / (arg3 - arg4),
      value4 = (arg2 + arg) / (arg2 - arg),
      value5 = (arg3 + arg4) / (arg3 - arg4);
    let value6, value7;
    if (arg8) value6 = arg5 / (arg6 - arg5), value7 = arg6 * arg5 / (arg6 - arg5);else if (arg7 === coordinateSystem) value6 = -(arg6 + arg5) / (arg6 - arg5), value7 = -2 * arg6 * arg5 / (arg6 - arg5);else if (arg7 === const_Xs) value6 = -arg6 / (arg6 - arg5), value7 = -arg6 * arg5 / (arg6 - arg5);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: " + arg7);
    return elements[0] = value2, elements[4] = 0, elements[8] = value4, elements[12] = 0, elements[1] = 0, elements[5] = value3, elements[9] = value5, elements[13] = 0, elements[2] = 0, elements[6] = 0, elements[10] = value6, elements[14] = value7, elements[3] = 0, elements[7] = 0, elements[11] = -1, elements[15] = 0, this;
  }
  makeOrthographic(arg, arg2, arg3, arg4, arg5, arg6, arg7 = coordinateSystem, arg8 = !1) {
    const elements = this.elements,
      value2 = 2 / (arg2 - arg),
      value3 = 2 / (arg3 - arg4),
      value4 = -(arg2 + arg) / (arg2 - arg),
      value5 = -(arg3 + arg4) / (arg3 - arg4);
    let value6, value7;
    if (arg8) value6 = 1 / (arg6 - arg5), value7 = arg6 / (arg6 - arg5);else if (arg7 === coordinateSystem) value6 = -2 / (arg6 - arg5), value7 = -(arg6 + arg5) / (arg6 - arg5);else if (arg7 === const_Xs) value6 = -1 / (arg6 - arg5), value7 = -arg5 / (arg6 - arg5);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: " + arg7);
    return elements[0] = value2, elements[4] = 0, elements[8] = 0, elements[12] = value4, elements[1] = 0, elements[5] = value3, elements[9] = 0, elements[13] = value5, elements[2] = 0, elements[6] = 0, elements[10] = value6, elements[14] = value7, elements[3] = 0, elements[7] = 0, elements[11] = 0, elements[15] = 1, this;
  }
  equals(arg) {
    const elements = this.elements,
      elements2 = arg.elements;
    for (let count = 0; count < 16; count++) if (elements[count] !== elements2[count]) return !1;
    return !0;
  }
  fromArray(arg, arg2 = 0) {
    for (let count = 0; count < 16; count++) this.elements[count] = arg[count + arg2];
    return this;
  }
  toArray(arg = [], arg2 = 0) {
    const elements = this.elements;
    return arg[arg2] = elements[0], arg[arg2 + 1] = elements[1], arg[arg2 + 2] = elements[2], arg[arg2 + 3] = elements[3], arg[arg2 + 4] = elements[4], arg[arg2 + 5] = elements[5], arg[arg2 + 6] = elements[6], arg[arg2 + 7] = elements[7], arg[arg2 + 8] = elements[8], arg[arg2 + 9] = elements[9], arg[arg2 + 10] = elements[10], arg[arg2 + 11] = elements[11], arg[arg2 + 12] = elements[12], arg[arg2 + 13] = elements[13], arg[arg2 + 14] = elements[14], arg[arg2 + 15] = elements[15], arg;
  }
};

Class_ia.prototype.isMatrix4 = !0;

const const_Li2 = new Class_Ul();

const const_hn = new Class_ia();

const const_Gp = new Class_Ul(0, 0, 0);

const const_Vp2 = new Class_Ul(1, 1, 1);

const const_ei = new Class_Ul();

const const_sr2 = new Class_Ul();

const const_Jt2 = new Class_Ul();

const const_bc = new Class_ia();

const const_Ec = new Class_Kn();

export class Class_Sn {
  constructor(_x = 0, _y = 0, _z = 0, _order = Class_Sn.DEFAULT_ORDER) {
    this.isEuler = !0, this._x = _x, this._y = _y, this._z = _z, this._order = _order;
  }
  get x() {
    return this._x;
  }
  set x(_x) {
    this._x = _x, this._onChangeCallback();
  }
  get y() {
    return this._y;
  }
  set y(_y) {
    this._y = _y, this._onChangeCallback();
  }
  get z() {
    return this._z;
  }
  set z(_z) {
    this._z = _z, this._onChangeCallback();
  }
  get order() {
    return this._order;
  }
  set order(_order) {
    this._order = _order, this._onChangeCallback();
  }
  set(_x, _y, _z, _order = this._order) {
    return this._x = _x, this._y = _y, this._z = _z, this._order = _order, this._onChangeCallback(), this;
  }
  clone() {
    return new this.constructor(this._x, this._y, this._z, this._order);
  }
  copy(arg) {
    return this._x = arg._x, this._y = arg._y, this._z = arg._z, this._order = arg._order, this._onChangeCallback(), this;
  }
  setFromRotationMatrix(arg, _order = this._order, arg2 = !0) {
    const elements = arg.elements,
      value = elements[0],
      value2 = elements[4],
      value3 = elements[8],
      value4 = elements[1],
      value5 = elements[5],
      value6 = elements[9],
      value7 = elements[2],
      value8 = elements[6],
      value9 = elements[10];
    switch (_order) {
      case "XYZ":
        this._y = Math.asin(clamp(value3, -1, 1)), Math.abs(value3) < .9999999 ? (this._x = Math.atan2(-value6, value9), this._z = Math.atan2(-value2, value)) : (this._x = Math.atan2(value8, value5), this._z = 0);
        break;
      case "YXZ":
        this._x = Math.asin(-clamp(value6, -1, 1)), Math.abs(value6) < .9999999 ? (this._y = Math.atan2(value3, value9), this._z = Math.atan2(value4, value5)) : (this._y = Math.atan2(-value7, value), this._z = 0);
        break;
      case "ZXY":
        this._x = Math.asin(clamp(value8, -1, 1)), Math.abs(value8) < .9999999 ? (this._y = Math.atan2(-value7, value9), this._z = Math.atan2(-value2, value5)) : (this._y = 0, this._z = Math.atan2(value4, value));
        break;
      case "ZYX":
        this._y = Math.asin(-clamp(value7, -1, 1)), Math.abs(value7) < .9999999 ? (this._x = Math.atan2(value8, value9), this._z = Math.atan2(value4, value)) : (this._x = 0, this._z = Math.atan2(-value2, value5));
        break;
      case "YZX":
        this._z = Math.asin(clamp(value4, -1, 1)), Math.abs(value4) < .9999999 ? (this._x = Math.atan2(-value6, value5), this._y = Math.atan2(-value7, value)) : (this._x = 0, this._y = Math.atan2(value3, value9));
        break;
      case "XZY":
        this._z = Math.asin(-clamp(value2, -1, 1)), Math.abs(value2) < .9999999 ? (this._x = Math.atan2(value8, value5), this._y = Math.atan2(value3, value)) : (this._x = Math.atan2(-value6, value9), this._y = 0);
        break;
      default:
        fn_Re("Euler: .setFromRotationMatrix() encountered an unknown order: " + _order);
    }
    return this._order = _order, arg2 === !0 && this._onChangeCallback(), this;
  }
  setFromQuaternion(arg, arg2, arg3) {
    return const_bc.makeRotationFromQuaternion(arg), this.setFromRotationMatrix(const_bc, arg2, arg3);
  }
  setFromVector3(arg, arg2 = this._order) {
    return this.set(arg.x, arg.y, arg.z, arg2);
  }
  reorder(arg) {
    return const_Ec.setFromEuler(this), this.setFromQuaternion(const_Ec, arg);
  }
  equals(arg) {
    return arg._x === this._x && arg._y === this._y && arg._z === this._z && arg._order === this._order;
  }
  fromArray(arg) {
    return this._x = arg[0], this._y = arg[1], this._z = arg[2], arg[3] !== void 0 && (this._order = arg[3]), this._onChangeCallback(), this;
  }
  toArray(arg = [], arg2 = 0) {
    return arg[arg2] = this._x, arg[arg2 + 1] = this._y, arg[arg2 + 2] = this._z, arg[arg2 + 3] = this._order, arg;
  }
  _onChange(_onChangeCallback) {
    return this._onChangeCallback = _onChangeCallback, this;
  }
  _onChangeCallback() {}
  *[Symbol.iterator]() {
    yield this._x, yield this._y, yield this._z, yield this._order;
  }
}

Class_Sn.DEFAULT_ORDER = "XYZ";

class Class_Sl {
  constructor() {
    this.mask = 1;
  }
  set(arg) {
    this.mask = (1 << arg | 0) >>> 0;
  }
  enable(arg) {
    this.mask |= 1 << arg | 0;
  }
  enableAll() {
    this.mask = -1;
  }
  toggle(arg) {
    this.mask ^= 1 << arg | 0;
  }
  disable(arg) {
    this.mask &= ~(1 << arg | 0);
  }
  disableAll() {
    this.mask = 0;
  }
  test(arg) {
    return (this.mask & arg.mask) !== 0;
  }
  isEnabled(arg) {
    return (this.mask & (1 << arg | 0)) !== 0;
  }
}

let const_Wp = 0;

const const_Tc = new Class_Ul();

const const_Ii = new Class_Kn();

const const_Bn = new Class_ia();

const const_rr = new Class_Ul();

const const__s = new Class_Ul();

const const_Xp = new Class_Ul();

const const_Yp = new Class_Kn();

const const_Ac = new Class_Ul(1, 0, 0);

const const_wc = new Class_Ul(0, 1, 0);

const const_Rc = new Class_Ul(0, 0, 1);

const const_Cc2 = {
  type: "added"
};

const const_qp = {
  type: "removed"
};

const const_Ni = {
  type: "childadded",
  child: null
};

const const_Ea = {
  type: "childremoved",
  child: null
};

export class Class_ct extends Class_Ci {
  constructor() {
    super(), this.isObject3D = !0, Object.defineProperty(this, "id", {
      value: const_Wp++
    }), this.uuid = generateUUID(), this.name = "", this.type = "Object3D", this.parent = null, this.children = [], this.up = Class_ct.DEFAULT_UP.clone();
    const value = new Class_Ul(),
      value2 = new Class_Sn(),
      value3 = new Class_Kn(),
      value4 = new Class_Ul(1, 1, 1);
    function fn() {
      value3.setFromEuler(value2, !1);
    }
    function fn2() {
      value2.setFromQuaternion(value3, void 0, !1);
    }
    value2._onChange(fn), value3._onChange(fn2), Object.defineProperties(this, {
      position: {
        configurable: !0,
        enumerable: !0,
        value
      },
      rotation: {
        configurable: !0,
        enumerable: !0,
        value: value2
      },
      quaternion: {
        configurable: !0,
        enumerable: !0,
        value: value3
      },
      scale: {
        configurable: !0,
        enumerable: !0,
        value: value4
      },
      modelViewMatrix: {
        value: new Class_ia()
      },
      normalMatrix: {
        value: new Class_Fl()
      }
    }), this.matrix = new Class_ia(), this.matrixWorld = new Class_ia(), this.matrixAutoUpdate = Class_ct.DEFAULT_MATRIX_AUTO_UPDATE, this.matrixWorldAutoUpdate = Class_ct.DEFAULT_MATRIX_WORLD_AUTO_UPDATE, this.matrixWorldNeedsUpdate = !1, this.layers = new Class_Sl(), this.visible = !0, this.castShadow = !1, this.receiveShadow = !1, this.frustumCulled = !0, this.renderOrder = 0, this.animations = [], this.customDepthMaterial = void 0, this.customDistanceMaterial = void 0, this.static = !1, this.userData = {}, this.pivot = null;
  }
  onBeforeShadow() {}
  onAfterShadow() {}
  onBeforeRender() {}
  onAfterRender() {}
  applyMatrix4(arg) {
    this.matrixAutoUpdate && this.updateMatrix(), this.matrix.premultiply(arg), this.matrix.decompose(this.position, this.quaternion, this.scale), this.pivot !== null && this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot);
  }
  applyQuaternion(arg) {
    return this.quaternion.premultiply(arg), this;
  }
  setRotationFromAxisAngle(arg, arg2) {
    this.quaternion.setFromAxisAngle(arg, arg2);
  }
  setRotationFromEuler(arg) {
    this.quaternion.setFromEuler(arg, !0);
  }
  setRotationFromMatrix(arg) {
    this.quaternion.setFromRotationMatrix(arg);
  }
  setRotationFromQuaternion(arg) {
    this.quaternion.copy(arg);
  }
  rotateOnAxis(arg, arg2) {
    return const_Ii.setFromAxisAngle(arg, arg2), this.quaternion.multiply(const_Ii), this;
  }
  rotateOnWorldAxis(arg, arg2) {
    return const_Ii.setFromAxisAngle(arg, arg2), this.quaternion.premultiply(const_Ii), this;
  }
  rotateX(arg) {
    return this.rotateOnAxis(const_Ac, arg);
  }
  rotateY(arg) {
    return this.rotateOnAxis(const_wc, arg);
  }
  rotateZ(arg) {
    return this.rotateOnAxis(const_Rc, arg);
  }
  translateOnAxis(arg, arg2) {
    return const_Tc.copy(arg).applyQuaternion(this.quaternion), this.position.add(const_Tc.multiplyScalar(arg2)), this;
  }
  translateX(arg) {
    return this.translateOnAxis(const_Ac, arg);
  }
  translateY(arg) {
    return this.translateOnAxis(const_wc, arg);
  }
  translateZ(arg) {
    return this.translateOnAxis(const_Rc, arg);
  }
  localToWorld(arg) {
    return this.updateWorldMatrix(!0, !1), arg.applyMatrix4(this.matrixWorld);
  }
  worldToLocal(arg) {
    return this.updateWorldMatrix(!0, !1), arg.applyMatrix4(const_Bn.copy(this.matrixWorld).invert());
  }
  lookAt(arg, arg2, arg3) {
    arg.isVector3 ? const_rr.copy(arg) : const_rr.set(arg, arg2, arg3);
    const parent = this.parent;
    this.updateWorldMatrix(!0, !1), const__s.setFromMatrixPosition(this.matrixWorld), this.isCamera || this.isLight ? const_Bn.lookAt(const__s, const_rr, this.up) : const_Bn.lookAt(const_rr, const__s, this.up), this.quaternion.setFromRotationMatrix(const_Bn), parent && (const_Bn.extractRotation(parent.matrixWorld), const_Ii.setFromRotationMatrix(const_Bn), this.quaternion.premultiply(const_Ii.invert()));
  }
  add(child) {
    if (arguments.length > 1) {
      for (let count = 0; count < arguments.length; count++) this.add(arguments[count]);
      return this;
    }
    return child === this ? (fn_Ne("Object3D.add: object can't be added as a child of itself.", child), this) : (child && child.isObject3D ? (child.removeFromParent(), child.parent = this, this.children.push(child), child.dispatchEvent(const_Cc2), const_Ni.child = child, this.dispatchEvent(const_Ni), const_Ni.child = null) : fn_Ne("Object3D.add: object not an instance of THREE.Object3D.", child), this);
  }
  remove(child) {
    if (arguments.length > 1) {
      for (let count = 0; count < arguments.length; count++) this.remove(arguments[count]);
      return this;
    }
    const value = this.children.indexOf(child);
    return value !== -1 && (child.parent = null, this.children.splice(value, 1), child.dispatchEvent(const_qp), const_Ea.child = child, this.dispatchEvent(const_Ea), const_Ea.child = null), this;
  }
  removeFromParent() {
    const parent = this.parent;
    return parent !== null && parent.remove(this), this;
  }
  clear() {
    return this.remove(...this.children);
  }
  attach(child) {
    return this.updateWorldMatrix(!0, !1), const_Bn.copy(this.matrixWorld).invert(), child.parent !== null && (child.parent.updateWorldMatrix(!0, !1), const_Bn.multiply(child.parent.matrixWorld)), child.applyMatrix4(const_Bn), child.removeFromParent(), child.parent = this, this.children.push(child), child.updateWorldMatrix(!1, !0), child.dispatchEvent(const_Cc2), const_Ni.child = child, this.dispatchEvent(const_Ni), const_Ni.child = null, this;
  }
  getObjectById(arg) {
    return this.getObjectByProperty("id", arg);
  }
  getObjectByName(arg) {
    return this.getObjectByProperty("name", arg);
  }
  getObjectByProperty(arg, arg2) {
    if (this[arg] === arg2) return this;
    for (let count = 0, length = this.children.length; count < length; count++) {
      const objectByProperty = this.children[count].getObjectByProperty(arg, arg2);
      if (objectByProperty !== void 0) return objectByProperty;
    }
  }
  getObjectsByProperty(arg, arg2, arg3 = []) {
    this[arg] === arg2 && arg3.push(this);
    const children = this.children;
    for (let count = 0, length = children.length; count < length; count++) children[count].getObjectsByProperty(arg, arg2, arg3);
    return arg3;
  }
  getWorldPosition(arg) {
    return this.updateWorldMatrix(!0, !1), arg.setFromMatrixPosition(this.matrixWorld);
  }
  getWorldQuaternion(arg) {
    return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(const__s, arg, const_Xp), arg;
  }
  getWorldScale(arg) {
    return this.updateWorldMatrix(!0, !1), this.matrixWorld.decompose(const__s, const_Yp, arg), arg;
  }
  getWorldDirection(arg) {
    this.updateWorldMatrix(!0, !1);
    const elements = this.matrixWorld.elements;
    return arg.set(elements[8], elements[9], elements[10]).normalize();
  }
  raycast() {}
  intersectsFrustum() {
    return !0;
  }
  traverse(arg) {
    arg(this);
    const children = this.children;
    for (let count = 0, length = children.length; count < length; count++) children[count].traverse(arg);
  }
  traverseVisible(arg) {
    if (this.visible === !1) return;
    arg(this);
    const children = this.children;
    for (let count = 0, length = children.length; count < length; count++) children[count].traverseVisible(arg);
  }
  traverseAncestors(arg) {
    const parent = this.parent;
    parent !== null && (arg(parent), parent.traverseAncestors(arg));
  }
  updateMatrix() {
    this.matrix.compose(this.position, this.quaternion, this.scale);
    const pivot = this.pivot;
    if (pivot !== null) {
      const value = pivot.x,
        value2 = pivot.y,
        value3 = pivot.z,
        elements = this.matrix.elements;
      elements[12] += value - elements[0] * value - elements[4] * value2 - elements[8] * value3, elements[13] += value2 - elements[1] * value - elements[5] * value2 - elements[9] * value3, elements[14] += value3 - elements[2] * value - elements[6] * value2 - elements[10] * value3;
    }
    this.matrixWorldNeedsUpdate = !0;
  }
  updateMatrixWorld(arg) {
    this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || arg) && (this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = !1, arg = !0);
    const children = this.children;
    for (let count = 0, length = children.length; count < length; count++) children[count].updateMatrixWorld(arg);
  }
  updateWorldMatrix(arg, arg2, arg3 = !1) {
    const parent = this.parent;
    if (arg === !0 && parent !== null && parent.updateWorldMatrix(!0, !1), this.matrixAutoUpdate && this.updateMatrix(), (this.matrixWorldNeedsUpdate || arg3) && (this.matrixWorldAutoUpdate === !0 && (this.parent === null ? this.matrixWorld.copy(this.matrix) : this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix)), this.matrixWorldNeedsUpdate = !1, arg3 = !0), arg2 === !0) {
      const children = this.children;
      for (let count = 0, length = children.length; count < length; count++) children[count].updateWorldMatrix(!1, !0, arg3);
    }
  }
  toJSON(arg) {
    const value = arg === void 0 || typeof arg == "string",
      value2 = {};
    value && (arg = {
      geometries: {},
      materials: {},
      textures: {},
      images: {},
      shapes: {},
      skeletons: {},
      animations: {},
      nodes: {}
    }, value2.metadata = {
      version: 4.7,
      type: "Object",
      generator: "Object3D.toJSON"
    });
    const object = {};
    object.uuid = this.uuid, object.type = this.type, object.name = this.name, object.castShadow = this.castShadow, object.receiveShadow = this.receiveShadow, object.visible = this.visible, object.frustumCulled = this.frustumCulled, object.renderOrder = this.renderOrder, object.static = this.static, object.matrixAutoUpdate = this.matrixAutoUpdate, Object.keys(this.userData).length > 0 && (object.userData = this.userData), object.layers = this.layers.mask, object.matrix = this.matrix.toArray(), object.up = this.up.toArray(), this.pivot !== null && (object.pivot = this.pivot.toArray()), this.morphTargetDictionary !== void 0 && (object.morphTargetDictionary = Object.assign({}, this.morphTargetDictionary)), this.morphTargetInfluences !== void 0 && (object.morphTargetInfluences = this.morphTargetInfluences.slice()), this.isInstancedMesh && (object.type = "InstancedMesh", object.count = this.count, object.instanceMatrix = this.instanceMatrix.toJSON(), this.instanceColor !== null && (object.instanceColor = this.instanceColor.toJSON())), this.isBatchedMesh && (object.type = "BatchedMesh", object.perObjectFrustumCulled = this.perObjectFrustumCulled, object.sortObjects = this.sortObjects, object.drawRanges = this._drawRanges, object.reservedRanges = this._reservedRanges, object.geometryInfo = this._geometryInfo.map(item => ({
      ...item,
      boundingBox: item.boundingBox ? item.boundingBox.toJSON() : void 0,
      boundingSphere: item.boundingSphere ? item.boundingSphere.toJSON() : void 0
    })), object.instanceInfo = this._instanceInfo.map(item => ({
      ...item
    })), object.availableInstanceIds = this._availableInstanceIds.slice(), object.availableGeometryIds = this._availableGeometryIds.slice(), object.nextIndexStart = this._nextIndexStart, object.nextVertexStart = this._nextVertexStart, object.geometryCount = this._geometryCount, object.maxInstanceCount = this._maxInstanceCount, object.maxVertexCount = this._maxVertexCount, object.maxIndexCount = this._maxIndexCount, object.geometryInitialized = this._geometryInitialized, object.matricesTexture = this._matricesTexture.toJSON(arg), object.indirectTexture = this._indirectTexture.toJSON(arg), this._colorsTexture !== null && (object.colorsTexture = this._colorsTexture.toJSON(arg)), this.boundingSphere !== null && (object.boundingSphere = this.boundingSphere.toJSON()), this.boundingBox !== null && (object.boundingBox = this.boundingBox.toJSON()));
    function fn(arg2, arg3) {
      return arg2[arg3.uuid] === void 0 && (arg2[arg3.uuid] = arg3.toJSON(arg)), arg3.uuid;
    }
    if (this.isScene) this.background && (this.background.isColor ? object.background = this.background.toJSON() : this.background.isTexture && (object.background = this.background.toJSON(arg).uuid)), this.environment && this.environment.isTexture && this.environment.isRenderTargetTexture !== !0 && (object.environment = this.environment.toJSON(arg).uuid);else if (this.isMesh || this.isLine || this.isPoints) {
      object.geometry = fn(arg.geometries, this.geometry);
      const parameters = this.geometry.parameters;
      if (parameters !== void 0 && parameters.shapes !== void 0) {
        const shapes = parameters.shapes;
        if (Array.isArray(shapes)) for (let count = 0, length = shapes.length; count < length; count++) {
          const value3 = shapes[count];
          fn(arg.shapes, value3);
        } else fn(arg.shapes, shapes);
      }
    }
    if (this.isSkinnedMesh && (object.bindMode = this.bindMode, object.bindMatrix = this.bindMatrix.toArray(), this.skeleton !== void 0 && (fn(arg.skeletons, this.skeleton), object.skeleton = this.skeleton.uuid)), this.material !== void 0) if (Array.isArray(this.material)) {
      const material = [];
      for (let count = 0, length = this.material.length; count < length; count++) material.push(fn(arg.materials, this.material[count]));
      object.material = material;
    } else object.material = fn(arg.materials, this.material);
    if (this.children.length > 0) {
      object.children = [];
      for (let count = 0; count < this.children.length; count++) object.children.push(this.children[count].toJSON(arg).object);
    }
    if (this.animations.length > 0) {
      object.animations = [];
      for (let count = 0; count < this.animations.length; count++) {
        const value3 = this.animations[count];
        object.animations.push(fn(arg.animations, value3));
      }
    }
    if (value) {
      const geometries = fn2(arg.geometries),
        materials = fn2(arg.materials),
        textures = fn2(arg.textures),
        images = fn2(arg.images),
        shapes = fn2(arg.shapes),
        skeletons = fn2(arg.skeletons),
        animations = fn2(arg.animations),
        nodes = fn2(arg.nodes);
      geometries.length > 0 && (value2.geometries = geometries), materials.length > 0 && (value2.materials = materials), textures.length > 0 && (value2.textures = textures), images.length > 0 && (value2.images = images), shapes.length > 0 && (value2.shapes = shapes), skeletons.length > 0 && (value2.skeletons = skeletons), animations.length > 0 && (value2.animations = animations), nodes.length > 0 && (value2.nodes = nodes);
    }
    return value2.object = object, value2;
    function fn2(arg2) {
      const list = [];
      for (const value3 in arg2) {
        const value4 = arg2[value3];
        delete value4.metadata, list.push(value4);
      }
      return list;
    }
  }
  clone(arg) {
    return new this.constructor().copy(this, arg);
  }
  copy(arg, arg2 = !0) {
    if (this.name = arg.name, this.up.copy(arg.up), this.position.copy(arg.position), this.rotation.order = arg.rotation.order, this.quaternion.copy(arg.quaternion), this.scale.copy(arg.scale), this.pivot = arg.pivot !== null ? arg.pivot.clone() : null, this.matrix.copy(arg.matrix), this.matrixWorld.copy(arg.matrixWorld), this.matrixAutoUpdate = arg.matrixAutoUpdate, this.matrixWorldAutoUpdate = arg.matrixWorldAutoUpdate, this.matrixWorldNeedsUpdate = arg.matrixWorldNeedsUpdate, this.layers.mask = arg.layers.mask, this.visible = arg.visible, this.castShadow = arg.castShadow, this.receiveShadow = arg.receiveShadow, this.frustumCulled = arg.frustumCulled, this.renderOrder = arg.renderOrder, this.static = arg.static, this.animations = arg.animations.slice(), this.userData = JSON.parse(JSON.stringify(arg.userData)), arg2 === !0) for (let count = 0; count < arg.children.length; count++) {
      const value = arg.children[count];
      this.add(value.clone());
    }
    return this;
  }
  dispose() {
    this.dispatchEvent({
      type: "dispose"
    });
  }
}

Class_ct.DEFAULT_UP = new Class_Ul(0, 1, 0), Class_ct.DEFAULT_MATRIX_AUTO_UPDATE = !0, Class_ct.DEFAULT_MATRIX_WORLD_AUTO_UPDATE = !0;

export class Class_St extends Class_ct {
  constructor() {
    super(), this.isGroup = !0, this.type = "Group";
  }
}

const const_Sp = {
  type: "move"
};

class Class_Ta {
  constructor() {
    this._targetRay = null, this._grip = null, this._hand = null;
  }
  getHandSpace() {
    return this._hand === null && (this._hand = new Class_St(), this._hand.matrixAutoUpdate = !1, this._hand.visible = !1, this._hand.joints = {}, this._hand.inputState = {
      pinching: !1
    }), this._hand;
  }
  getTargetRaySpace() {
    return this._targetRay === null && (this._targetRay = new Class_St(), this._targetRay.matrixAutoUpdate = !1, this._targetRay.visible = !1, this._targetRay.hasLinearVelocity = !1, this._targetRay.linearVelocity = new Class_Ul(), this._targetRay.hasAngularVelocity = !1, this._targetRay.angularVelocity = new Class_Ul()), this._targetRay;
  }
  getGripSpace() {
    return this._grip === null && (this._grip = new Class_St(), this._grip.matrixAutoUpdate = !1, this._grip.visible = !1, this._grip.hasLinearVelocity = !1, this._grip.linearVelocity = new Class_Ul(), this._grip.hasAngularVelocity = !1, this._grip.angularVelocity = new Class_Ul(), this._grip.eventsEnabled = !1), this._grip;
  }
  dispatchEvent(arg) {
    return this._targetRay !== null && this._targetRay.dispatchEvent(arg), this._grip !== null && this._grip.dispatchEvent(arg), this._hand !== null && this._hand.dispatchEvent(arg), this;
  }
  connect(data) {
    if (data && data.hand) {
      const _hand = this._hand;
      if (_hand) for (const item of data.hand.values()) this._getHandJoint(_hand, item);
    }
    return this.dispatchEvent({
      type: "connected",
      data
    }), this;
  }
  disconnect(data) {
    return this.dispatchEvent({
      type: "disconnected",
      data
    }), this._targetRay !== null && (this._targetRay.visible = !1), this._grip !== null && (this._grip.visible = !1), this._hand !== null && (this._hand.visible = !1), this;
  }
  update(data, arg, arg2) {
    let pose = null,
      pose2 = null,
      value = null;
    const _targetRay = this._targetRay,
      _grip = this._grip,
      _hand = this._hand;
    if (data && arg.session.visibilityState !== "visible-blurred") {
      if (_hand && data.hand) {
        value = !0;
        for (const item of data.hand.values()) {
          const jointPose = arg.getJointPose(item, arg2),
            value5 = this._getHandJoint(_hand, item);
          jointPose !== null && (value5.matrix.fromArray(jointPose.transform.matrix), value5.matrix.decompose(value5.position, value5.quaternion, value5.scale), value5.matrixWorldNeedsUpdate = !0, value5.jointRadius = jointPose.radius), value5.visible = jointPose !== null;
        }
        const value2 = _hand.joints["index-finger-tip"],
          value3 = _hand.joints["thumb-tip"],
          value4 = value2.position.distanceTo(value3.position),
          count = .02,
          count2 = .005;
        _hand.inputState.pinching && value4 > count + count2 ? (_hand.inputState.pinching = !1, this.dispatchEvent({
          type: "pinchend",
          handedness: data.handedness,
          target: this
        })) : !_hand.inputState.pinching && value4 <= count - count2 && (_hand.inputState.pinching = !0, this.dispatchEvent({
          type: "pinchstart",
          handedness: data.handedness,
          target: this
        }));
      } else _grip !== null && data.gripSpace && (pose2 = arg.getPose(data.gripSpace, arg2), pose2 !== null && (_grip.matrix.fromArray(pose2.transform.matrix), _grip.matrix.decompose(_grip.position, _grip.quaternion, _grip.scale), _grip.matrixWorldNeedsUpdate = !0, pose2.linearVelocity ? (_grip.hasLinearVelocity = !0, _grip.linearVelocity.copy(pose2.linearVelocity)) : _grip.hasLinearVelocity = !1, pose2.angularVelocity ? (_grip.hasAngularVelocity = !0, _grip.angularVelocity.copy(pose2.angularVelocity)) : _grip.hasAngularVelocity = !1, _grip.eventsEnabled && _grip.dispatchEvent({
        type: "gripUpdated",
        data,
        target: this
      })));
      _targetRay !== null && (pose = arg.getPose(data.targetRaySpace, arg2), pose === null && pose2 !== null && (pose = pose2), pose !== null && (_targetRay.matrix.fromArray(pose.transform.matrix), _targetRay.matrix.decompose(_targetRay.position, _targetRay.quaternion, _targetRay.scale), _targetRay.matrixWorldNeedsUpdate = !0, pose.linearVelocity ? (_targetRay.hasLinearVelocity = !0, _targetRay.linearVelocity.copy(pose.linearVelocity)) : _targetRay.hasLinearVelocity = !1, pose.angularVelocity ? (_targetRay.hasAngularVelocity = !0, _targetRay.angularVelocity.copy(pose.angularVelocity)) : _targetRay.hasAngularVelocity = !1, this.dispatchEvent(const_Sp)));
    }
    return _targetRay !== null && (_targetRay.visible = pose !== null), _grip !== null && (_grip.visible = pose2 !== null), _hand !== null && (_hand.visible = value !== null), this;
  }
  _getHandJoint(arg, arg2) {
    if (arg.joints[arg2.jointName] === void 0) {
      const value = new Class_St();
      value.matrixAutoUpdate = !1, value.visible = !1, arg.joints[arg2.jointName] = value, arg.add(value);
    }
    return arg.joints[arg2.jointName];
  }
}

const const_wd = {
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

const const_ti = {
  h: 0,
  s: 0,
  l: 0
};

const const_ar = {
  h: 0,
  s: 0,
  l: 0
};

function fn_Aa(arg, arg2, arg3) {
  return arg3 < 0 && (arg3 += 1), arg3 > 1 && (arg3 -= 1), arg3 < 1 / 6 ? arg + (arg2 - arg) * 6 * arg3 : arg3 < 1 / 2 ? arg2 : arg3 < 2 / 3 ? arg + (arg2 - arg) * 6 * (2 / 3 - arg3) : arg;
}

export class Class_Ae {
  constructor(arg, arg2, arg3) {
    return this.isColor = !0, this.r = 1, this.g = 1, this.b = 1, this.set(arg, arg2, arg3);
  }
  set(arg, arg2, arg3) {
    if (arg2 === void 0 && arg3 === void 0) {
      const value = arg;
      value && value.isColor ? this.copy(value) : typeof value == "number" ? this.setHex(value) : typeof value == "string" && this.setStyle(value);
    } else this.setRGB(arg, arg2, arg3);
    return this;
  }
  setScalar(arg) {
    return this.r = arg, this.g = arg, this.b = arg, this;
  }
  setHex(arg, arg2 = drawingBufferColorSpace) {
    return arg = Math.floor(arg), this.r = (arg >> 16 & 255) / 255, this.g = (arg >> 8 & 255) / 255, this.b = (arg & 255) / 255, const_Se.colorSpaceToWorking(this, arg2), this;
  }
  setRGB(arg, arg2, arg3, arg4 = const_Se.workingColorSpace) {
    return this.r = arg, this.g = arg2, this.b = arg3, const_Se.colorSpaceToWorking(this, arg4), this;
  }
  setHSL(arg, arg2, arg3, arg4 = const_Se.workingColorSpace) {
    if (arg = euclideanModulo(arg, 1), arg2 = clamp(arg2, 0, 1), arg3 = clamp(arg3, 0, 1), arg2 === 0) this.r = this.g = this.b = arg3;else {
      const value = arg3 <= .5 ? arg3 * (1 + arg2) : arg3 + arg2 - arg3 * arg2,
        value2 = 2 * arg3 - value;
      this.r = fn_Aa(value2, value, arg + 1 / 3), this.g = fn_Aa(value2, value, arg), this.b = fn_Aa(value2, value, arg - 1 / 3);
    }
    return const_Se.colorSpaceToWorking(this, arg4), this;
  }
  setStyle(arg, arg2 = drawingBufferColorSpace) {
    function fn(arg3) {
      arg3 !== void 0 && parseFloat(arg3) < 1 && fn_Re("Color: Alpha component of " + arg + " will be ignored.");
    }
    let value;
    if (value = /^(\w+)\(([^\)]*)\)/.exec(arg)) {
      let value2;
      const value3 = value[1],
        value4 = value[2];
      switch (value3) {
        case "rgb":
        case "rgba":
          if (value2 = /^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(value4)) return fn(value2[4]), this.setRGB(Math.min(255, parseInt(value2[1], 10)) / 255, Math.min(255, parseInt(value2[2], 10)) / 255, Math.min(255, parseInt(value2[3], 10)) / 255, arg2);
          if (value2 = /^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(value4)) return fn(value2[4]), this.setRGB(Math.min(100, parseFloat(value2[1])) / 100, Math.min(100, parseFloat(value2[2])) / 100, Math.min(100, parseFloat(value2[3])) / 100, arg2);
          break;
        case "hsl":
        case "hsla":
          if (value2 = /^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(value4)) return fn(value2[4]), this.setHSL(parseFloat(value2[1]) / 360, parseFloat(value2[2]) / 100, parseFloat(value2[3]) / 100, arg2);
          break;
        default:
          fn_Re("Color: Unknown color model " + arg);
      }
    } else if (value = /^\#([A-Fa-f\d]+)$/.exec(arg)) {
      const value2 = value[1],
        length = value2.length;
      if (length === 3) return this.setRGB(parseInt(value2.charAt(0), 16) / 15, parseInt(value2.charAt(1), 16) / 15, parseInt(value2.charAt(2), 16) / 15, arg2);
      if (length === 6) return this.setHex(parseInt(value2, 16), arg2);
      fn_Re("Color: Invalid hex color " + arg);
    } else if (arg && arg.length > 0) return this.setColorName(arg, arg2);
    return this;
  }
  setColorName(arg, arg2 = drawingBufferColorSpace) {
    const value = const_wd[arg.toLowerCase()];
    return value !== void 0 ? this.setHex(value, arg2) : fn_Re("Color: Unknown color " + arg), this;
  }
  clone() {
    return new this.constructor(this.r, this.g, this.b);
  }
  copy(arg) {
    return this.r = arg.r, this.g = arg.g, this.b = arg.b, this;
  }
  copySRGBToLinear(arg) {
    return this.r = fn_qn(arg.r), this.g = fn_qn(arg.g), this.b = fn_qn(arg.b), this;
  }
  copyLinearToSRGB(arg) {
    return this.r = fn_es(arg.r), this.g = fn_es(arg.g), this.b = fn_es(arg.b), this;
  }
  convertSRGBToLinear() {
    return this.copySRGBToLinear(this), this;
  }
  convertLinearToSRGB() {
    return this.copyLinearToSRGB(this), this;
  }
  getHex(arg = drawingBufferColorSpace) {
    return const_Se.workingToColorSpace(const_kt.copy(this), arg), Math.round(clamp(const_kt.r * 255, 0, 255)) * 65536 + Math.round(clamp(const_kt.g * 255, 0, 255)) * 256 + Math.round(clamp(const_kt.b * 255, 0, 255));
  }
  getHexString(arg = drawingBufferColorSpace) {
    return ("000000" + this.getHex(arg).toString(16)).slice(-6);
  }
  getHSL(arg, arg2 = const_Se.workingColorSpace) {
    const_Se.workingToColorSpace(const_kt.copy(this), arg2);
    const value = const_kt.r,
      value2 = const_kt.g,
      value3 = const_kt.b,
      value4 = Math.max(value, value2, value3),
      value5 = Math.min(value, value2, value3);
    let value6, value7;
    const value8 = (value5 + value4) / 2;
    if (value5 === value4) value6 = 0, value7 = 0;else {
      const value9 = value4 - value5;
      switch (value7 = value8 <= .5 ? value9 / (value4 + value5) : value9 / (2 - value4 - value5), value4) {
        case value:
          value6 = (value2 - value3) / value9 + (value2 < value3 ? 6 : 0);
          break;
        case value2:
          value6 = (value3 - value) / value9 + 2;
          break;
        case value3:
          value6 = (value - value2) / value9 + 4;
          break;
      }
      value6 /= 6;
    }
    return arg.h = value6, arg.s = value7, arg.l = value8, arg;
  }
  getRGB(arg, arg2 = const_Se.workingColorSpace) {
    return const_Se.workingToColorSpace(const_kt.copy(this), arg2), arg.r = const_kt.r, arg.g = const_kt.g, arg.b = const_kt.b, arg;
  }
  getStyle(arg = drawingBufferColorSpace) {
    const_Se.workingToColorSpace(const_kt.copy(this), arg);
    const value = const_kt.r,
      value2 = const_kt.g,
      value3 = const_kt.b;
    return arg !== drawingBufferColorSpace ? `color(${arg} ${value.toFixed(3)} ${value2.toFixed(3)} ${value3.toFixed(3)})` : `rgb(${Math.round(value * 255)},${Math.round(value2 * 255)},${Math.round(value3 * 255)})`;
  }
  offsetHSL(arg, arg2, arg3) {
    return this.getHSL(const_ti), this.setHSL(const_ti.h + arg, const_ti.s + arg2, const_ti.l + arg3);
  }
  add(arg) {
    return this.r += arg.r, this.g += arg.g, this.b += arg.b, this;
  }
  addColors(arg, arg2) {
    return this.r = arg.r + arg2.r, this.g = arg.g + arg2.g, this.b = arg.b + arg2.b, this;
  }
  addScalar(arg) {
    return this.r += arg, this.g += arg, this.b += arg, this;
  }
  sub(arg) {
    return this.r = Math.max(0, this.r - arg.r), this.g = Math.max(0, this.g - arg.g), this.b = Math.max(0, this.b - arg.b), this;
  }
  multiply(arg) {
    return this.r *= arg.r, this.g *= arg.g, this.b *= arg.b, this;
  }
  multiplyScalar(arg) {
    return this.r *= arg, this.g *= arg, this.b *= arg, this;
  }
  lerp(arg, arg2) {
    return this.r += (arg.r - this.r) * arg2, this.g += (arg.g - this.g) * arg2, this.b += (arg.b - this.b) * arg2, this;
  }
  lerpColors(arg, arg2, arg3) {
    return this.r = arg.r + (arg2.r - arg.r) * arg3, this.g = arg.g + (arg2.g - arg.g) * arg3, this.b = arg.b + (arg2.b - arg.b) * arg3, this;
  }
  lerpHSL(arg, arg2) {
    this.getHSL(const_ti), arg.getHSL(const_ar);
    const value = lerp(const_ti.h, const_ar.h, arg2),
      value2 = lerp(const_ti.s, const_ar.s, arg2),
      value3 = lerp(const_ti.l, const_ar.l, arg2);
    return this.setHSL(value, value2, value3), this;
  }
  setFromVector3(arg) {
    return this.r = arg.x, this.g = arg.y, this.b = arg.z, this;
  }
  applyMatrix3(arg) {
    const value = this.r,
      value2 = this.g,
      value3 = this.b,
      elements = arg.elements;
    return this.r = elements[0] * value + elements[3] * value2 + elements[6] * value3, this.g = elements[1] * value + elements[4] * value2 + elements[7] * value3, this.b = elements[2] * value + elements[5] * value2 + elements[8] * value3, this;
  }
  equals(arg) {
    return arg.r === this.r && arg.g === this.g && arg.b === this.b;
  }
  fromArray(arg, arg2 = 0) {
    return this.r = arg[arg2], this.g = arg[arg2 + 1], this.b = arg[arg2 + 2], this;
  }
  toArray(arg = [], arg2 = 0) {
    return arg[arg2] = this.r, arg[arg2 + 1] = this.g, arg[arg2 + 2] = this.b, arg;
  }
  fromBufferAttribute(arg, arg2) {
    return this.r = arg.getX(arg2), this.g = arg.getY(arg2), this.b = arg.getZ(arg2), this;
  }
  toJSON() {
    return this.getHex();
  }
  *[Symbol.iterator]() {
    yield this.r, yield this.g, yield this.b;
  }
}

const const_kt = new Class_Ae();

Class_Ae.NAMES = const_wd;

export class Class_Kp extends Class_ct {
  constructor() {
    super(), this.isScene = !0, this.type = "Scene", this.background = null, this.environment = null, this.fog = null, this.backgroundBlurriness = 0, this.backgroundIntensity = 1, this.backgroundRotation = new Class_Sn(), this.environmentIntensity = 1, this.environmentRotation = new Class_Sn(), this.overrideMaterial = null, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", {
      detail: this
    }));
  }
  copy(arg, arg2) {
    return super.copy(arg, arg2), this.background = arg.background !== null ? arg.background.clone() : null, this.environment = arg.environment !== null ? arg.environment.clone() : null, this.fog = arg.fog !== null ? arg.fog.clone() : null, this.backgroundBlurriness = arg.backgroundBlurriness, this.backgroundIntensity = arg.backgroundIntensity, this.backgroundRotation.copy(arg.backgroundRotation), this.environmentIntensity = arg.environmentIntensity, this.environmentRotation.copy(arg.environmentRotation), this.overrideMaterial = arg.overrideMaterial !== null ? arg.overrideMaterial.clone() : null, this.matrixAutoUpdate = arg.matrixAutoUpdate, this;
  }
  toJSON(arg) {
    const jSON = super.toJSON(arg);
    return this.fog !== null && (jSON.object.fog = this.fog.toJSON()), jSON.object.backgroundBlurriness = this.backgroundBlurriness, jSON.object.backgroundIntensity = this.backgroundIntensity, jSON.object.backgroundRotation = this.backgroundRotation.toArray(), jSON.object.environmentIntensity = this.environmentIntensity, jSON.object.environmentRotation = this.environmentRotation.toArray(), jSON;
  }
}

const const_fn = new Class_Ul();

const const_kn = new Class_Ul();

const const_wa = new Class_Ul();

const const_zn = new Class_Ul();

const const_Di = new Class_Ul();

const const_Ui = new Class_Ul();

const const_Pc = new Class_Ul();

const const_Ra = new Class_Ul();

const const_Ca = new Class_Ul();

const const_Pa = new Class_Ul();

const const_La = new Class_Ol();

const const_Ia = new Class_Ol();

const const_Na = new Class_Ol();

class Class_ln {
  constructor(arg = new Class_Ul(), arg2 = new Class_Ul(), arg3 = new Class_Ul()) {
    this.a = arg, this.b = arg2, this.c = arg3;
  }
  static getNormal(arg, arg2, arg3, arg4) {
    arg4.subVectors(arg3, arg2), const_fn.subVectors(arg, arg2), arg4.cross(const_fn);
    const value = arg4.lengthSq();
    return value > 0 ? arg4.multiplyScalar(1 / Math.sqrt(value)) : arg4.set(0, 0, 0);
  }
  static getBarycoord(arg, arg2, arg3, arg4, arg5) {
    const_fn.subVectors(arg4, arg2), const_kn.subVectors(arg3, arg2), const_wa.subVectors(arg, arg2);
    const value = const_fn.dot(const_fn),
      value2 = const_fn.dot(const_kn),
      value3 = const_fn.dot(const_wa),
      value4 = const_kn.dot(const_kn),
      value5 = const_kn.dot(const_wa),
      value6 = value * value4 - value2 * value2;
    if (value6 === 0) return arg5.set(0, 0, 0), null;
    const value7 = 1 / value6,
      value8 = (value4 * value3 - value2 * value5) * value7,
      value9 = (value * value5 - value2 * value3) * value7;
    return arg5.set(1 - value8 - value9, value9, value8);
  }
  static containsPoint(arg, arg2, arg3, arg4) {
    return this.getBarycoord(arg, arg2, arg3, arg4, const_zn) === null ? !1 : const_zn.x >= 0 && const_zn.y >= 0 && const_zn.x + const_zn.y <= 1;
  }
  static getInterpolation(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8) {
    return this.getBarycoord(arg, arg2, arg3, arg4, const_zn) === null ? (arg8.x = 0, arg8.y = 0, "z" in arg8 && (arg8.z = 0), "w" in arg8 && (arg8.w = 0), null) : (arg8.setScalar(0), arg8.addScaledVector(arg5, const_zn.x), arg8.addScaledVector(arg6, const_zn.y), arg8.addScaledVector(arg7, const_zn.z), arg8);
  }
  static getInterpolatedAttribute(arg, arg2, arg3, arg4, arg5, arg6) {
    return const_La.setScalar(0), const_Ia.setScalar(0), const_Na.setScalar(0), const_La.fromBufferAttribute(arg, arg2), const_Ia.fromBufferAttribute(arg, arg3), const_Na.fromBufferAttribute(arg, arg4), arg6.setScalar(0), arg6.addScaledVector(const_La, arg5.x), arg6.addScaledVector(const_Ia, arg5.y), arg6.addScaledVector(const_Na, arg5.z), arg6;
  }
  static isFrontFacing(arg, arg2, arg3, arg4) {
    return const_fn.subVectors(arg3, arg2), const_kn.subVectors(arg, arg2), const_fn.cross(const_kn).dot(arg4) < 0;
  }
  set(arg, arg2, arg3) {
    return this.a.copy(arg), this.b.copy(arg2), this.c.copy(arg3), this;
  }
  setFromPointsAndIndices(arg, arg2, arg3, arg4) {
    return this.a.copy(arg[arg2]), this.b.copy(arg[arg3]), this.c.copy(arg[arg4]), this;
  }
  setFromAttributeAndIndices(arg, arg2, arg3, arg4) {
    return this.a.fromBufferAttribute(arg, arg2), this.b.fromBufferAttribute(arg, arg3), this.c.fromBufferAttribute(arg, arg4), this;
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(arg) {
    return this.a.copy(arg.a), this.b.copy(arg.b), this.c.copy(arg.c), this;
  }
  getArea() {
    return const_fn.subVectors(this.c, this.b), const_kn.subVectors(this.a, this.b), const_fn.cross(const_kn).length() * .5;
  }
  getMidpoint(arg) {
    return arg.addVectors(this.a, this.b).add(this.c).multiplyScalar(1 / 3);
  }
  getNormal(arg) {
    return Class_ln.getNormal(this.a, this.b, this.c, arg);
  }
  getPlane(arg) {
    return arg.setFromCoplanarPoints(this.a, this.b, this.c);
  }
  getBarycoord(arg, arg2) {
    return Class_ln.getBarycoord(arg, this.a, this.b, this.c, arg2);
  }
  getInterpolation(arg, arg2, arg3, arg4, arg5) {
    return Class_ln.getInterpolation(arg, this.a, this.b, this.c, arg2, arg3, arg4, arg5);
  }
  containsPoint(arg) {
    return Class_ln.containsPoint(arg, this.a, this.b, this.c);
  }
  isFrontFacing(arg) {
    return Class_ln.isFrontFacing(this.a, this.b, this.c, arg);
  }
  intersectsBox(arg) {
    return arg.intersectsTriangle(this);
  }
  closestPointToPoint(arg, arg2) {
    const value = this.a,
      value2 = this.b,
      value3 = this.c;
    let value4, value5;
    const_Di.subVectors(value2, value), const_Ui.subVectors(value3, value), const_Ra.subVectors(arg, value);
    const value6 = const_Di.dot(const_Ra),
      value7 = const_Ui.dot(const_Ra);
    if (value6 <= 0 && value7 <= 0) return arg2.copy(value);
    const_Ca.subVectors(arg, value2);
    const value8 = const_Di.dot(const_Ca),
      value9 = const_Ui.dot(const_Ca);
    if (value8 >= 0 && value9 <= value8) return arg2.copy(value2);
    const value10 = value6 * value9 - value8 * value7;
    if (value10 <= 0 && value6 >= 0 && value8 <= 0 && value6 - value8 > 0) return value4 = value6 / (value6 - value8), arg2.copy(value).addScaledVector(const_Di, value4);
    const_Pa.subVectors(arg, value3);
    const value11 = const_Di.dot(const_Pa),
      value12 = const_Ui.dot(const_Pa);
    if (value12 >= 0 && value11 <= value12) return arg2.copy(value3);
    const value13 = value11 * value7 - value6 * value12;
    if (value13 <= 0 && value7 >= 0 && value12 <= 0) return value5 = value7 / (value7 - value12), arg2.copy(value).addScaledVector(const_Ui, value5);
    const value14 = value8 * value12 - value11 * value9;
    if (value14 <= 0 && value9 - value8 >= 0 && value11 - value12 >= 0) return const_Pc.subVectors(value3, value2), value5 = (value9 - value8) / (value9 - value8 + (value11 - value12)), arg2.copy(value2).addScaledVector(const_Pc, value5);
    const value15 = 1 / (value14 + value13 + value10);
    return value4 = value13 * value15, value5 = value10 * value15, arg2.copy(value).addScaledVector(const_Di, value4).addScaledVector(const_Ui, value5);
  }
  equals(arg) {
    return arg.a.equals(this.a) && arg.b.equals(this.b) && arg.c.equals(this.c);
  }
}

export class Class_Zn {
  constructor(min = new Class_Ul(1 / 0, 1 / 0, 1 / 0), max = new Class_Ul(-1 / 0, -1 / 0, -1 / 0)) {
    this.isBox3 = !0, this.min = min, this.max = max;
  }
  set(arg, arg2) {
    return this.min.copy(arg), this.max.copy(arg2), this;
  }
  setFromArray(arg) {
    this.makeEmpty();
    for (let count = 0, length = arg.length; count < length; count += 3) this.expandByPoint(const_pn.fromArray(arg, count));
    return this;
  }
  setFromBufferAttribute(arg) {
    this.makeEmpty();
    for (let count = 0, count2 = arg.count; count < count2; count++) this.expandByPoint(const_pn.fromBufferAttribute(arg, count));
    return this;
  }
  setFromPoints(arg) {
    this.makeEmpty();
    for (let count = 0, length = arg.length; count < length; count++) this.expandByPoint(arg[count]);
    return this;
  }
  setFromCenterAndSize(arg, arg2) {
    const value = const_pn.copy(arg2).multiplyScalar(.5);
    return this.min.copy(arg).sub(value), this.max.copy(arg).add(value), this;
  }
  setFromObject(arg, arg2 = !1) {
    return this.makeEmpty(), this.expandByObject(arg, arg2);
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(arg) {
    return this.min.copy(arg.min), this.max.copy(arg.max), this;
  }
  makeEmpty() {
    return this.min.x = this.min.y = this.min.z = 1 / 0, this.max.x = this.max.y = this.max.z = -1 / 0, this;
  }
  isEmpty() {
    return this.max.x < this.min.x || this.max.y < this.min.y || this.max.z < this.min.z;
  }
  getCenter(arg) {
    return this.isEmpty() ? arg.set(0, 0, 0) : arg.addVectors(this.min, this.max).multiplyScalar(.5);
  }
  getSize(arg) {
    return this.isEmpty() ? arg.set(0, 0, 0) : arg.subVectors(this.max, this.min);
  }
  expandByPoint(arg) {
    return this.min.min(arg), this.max.max(arg), this;
  }
  expandByVector(arg) {
    return this.min.sub(arg), this.max.add(arg), this;
  }
  expandByScalar(arg) {
    return this.min.addScalar(-arg), this.max.addScalar(arg), this;
  }
  expandByObject(arg, arg2 = !1) {
    arg.updateWorldMatrix(!1, !1);
    const geometry = arg.geometry;
    if (geometry !== void 0) {
      const attribute = geometry.getAttribute("position");
      if (arg2 === !0 && attribute !== void 0 && arg.isInstancedMesh !== !0 && arg.isBatchedMesh !== !0) for (let count = 0, count2 = attribute.count; count < count2; count++) arg.isMesh === !0 ? arg.getVertexPosition(count, const_pn) : const_pn.fromBufferAttribute(attribute, count), const_pn.applyMatrix4(arg.matrixWorld), this.expandByPoint(const_pn);else arg.boundingBox !== void 0 ? (arg.boundingBox === null && arg.computeBoundingBox(), const_or2.copy(arg.boundingBox)) : (geometry.boundingBox === null && geometry.computeBoundingBox(), const_or2.copy(geometry.boundingBox)), const_or2.applyMatrix4(arg.matrixWorld), this.union(const_or2);
    }
    const children = arg.children;
    for (let count = 0, length = children.length; count < length; count++) this.expandByObject(children[count], arg2);
    return this;
  }
  containsPoint(arg) {
    return arg.x >= this.min.x && arg.x <= this.max.x && arg.y >= this.min.y && arg.y <= this.max.y && arg.z >= this.min.z && arg.z <= this.max.z;
  }
  containsBox(arg) {
    return this.min.x <= arg.min.x && arg.max.x <= this.max.x && this.min.y <= arg.min.y && arg.max.y <= this.max.y && this.min.z <= arg.min.z && arg.max.z <= this.max.z;
  }
  getParameter(arg, arg2) {
    return arg2.set((arg.x - this.min.x) / (this.max.x - this.min.x), (arg.y - this.min.y) / (this.max.y - this.min.y), (arg.z - this.min.z) / (this.max.z - this.min.z));
  }
  intersectsBox(arg) {
    return arg.max.x >= this.min.x && arg.min.x <= this.max.x && arg.max.y >= this.min.y && arg.min.y <= this.max.y && arg.max.z >= this.min.z && arg.min.z <= this.max.z;
  }
  intersectsSphere(arg) {
    return this.clampPoint(arg.center, const_pn), const_pn.distanceToSquared(arg.center) <= arg.radius * arg.radius;
  }
  intersectsPlane(arg) {
    let value, value2;
    return arg.normal.x > 0 ? (value = arg.normal.x * this.min.x, value2 = arg.normal.x * this.max.x) : (value = arg.normal.x * this.max.x, value2 = arg.normal.x * this.min.x), arg.normal.y > 0 ? (value += arg.normal.y * this.min.y, value2 += arg.normal.y * this.max.y) : (value += arg.normal.y * this.max.y, value2 += arg.normal.y * this.min.y), arg.normal.z > 0 ? (value += arg.normal.z * this.min.z, value2 += arg.normal.z * this.max.z) : (value += arg.normal.z * this.max.z, value2 += arg.normal.z * this.min.z), value <= -arg.constant && value2 >= -arg.constant;
  }
  intersectsTriangle(arg) {
    if (this.isEmpty()) return !1;
    this.getCenter(const_xs2), const_lr.subVectors(this.max, const_xs2), const_Fi.subVectors(arg.a, const_xs2), const_Oi.subVectors(arg.b, const_xs2), const_Bi.subVectors(arg.c, const_xs2), const_ni2.subVectors(const_Oi, const_Fi), const_ii2.subVectors(const_Bi, const_Oi), const_vi.subVectors(const_Fi, const_Bi);
    let list = [0, -const_ni2.z, const_ni2.y, 0, -const_ii2.z, const_ii2.y, 0, -const_vi.z, const_vi.y, const_ni2.z, 0, -const_ni2.x, const_ii2.z, 0, -const_ii2.x, const_vi.z, 0, -const_vi.x, -const_ni2.y, const_ni2.x, 0, -const_ii2.y, const_ii2.x, 0, -const_vi.y, const_vi.x, 0];
    return !fn_Da(list, const_Fi, const_Oi, const_Bi, const_lr) || (list = [1, 0, 0, 0, 1, 0, 0, 0, 1], !fn_Da(list, const_Fi, const_Oi, const_Bi, const_lr)) ? !1 : (const_cr.crossVectors(const_ni2, const_ii2), list = [const_cr.x, const_cr.y, const_cr.z], fn_Da(list, const_Fi, const_Oi, const_Bi, const_lr));
  }
  clampPoint(arg, arg2) {
    return arg2.copy(arg).clamp(this.min, this.max);
  }
  distanceToPoint(arg) {
    return this.clampPoint(arg, const_pn).distanceTo(arg);
  }
  getBoundingSphere(arg) {
    return this.isEmpty() ? arg.makeEmpty() : (this.getCenter(arg.center), arg.radius = this.getSize(const_pn).length() * .5), arg;
  }
  intersect(arg) {
    return this.min.max(arg.min), this.max.min(arg.max), this.isEmpty() && this.makeEmpty(), this;
  }
  union(arg) {
    return this.min.min(arg.min), this.max.max(arg.max), this;
  }
  applyMatrix4(arg) {
    return this.isEmpty() ? this : (const_Hn2[0].set(this.min.x, this.min.y, this.min.z).applyMatrix4(arg), const_Hn2[1].set(this.min.x, this.min.y, this.max.z).applyMatrix4(arg), const_Hn2[2].set(this.min.x, this.max.y, this.min.z).applyMatrix4(arg), const_Hn2[3].set(this.min.x, this.max.y, this.max.z).applyMatrix4(arg), const_Hn2[4].set(this.max.x, this.min.y, this.min.z).applyMatrix4(arg), const_Hn2[5].set(this.max.x, this.min.y, this.max.z).applyMatrix4(arg), const_Hn2[6].set(this.max.x, this.max.y, this.min.z).applyMatrix4(arg), const_Hn2[7].set(this.max.x, this.max.y, this.max.z).applyMatrix4(arg), this.setFromPoints(const_Hn2), this);
  }
  translate(arg) {
    return this.min.add(arg), this.max.add(arg), this;
  }
  equals(arg) {
    return arg.min.equals(this.min) && arg.max.equals(this.max);
  }
  toJSON() {
    return {
      min: this.min.toArray(),
      max: this.max.toArray()
    };
  }
  fromJSON(arg) {
    return this.min.fromArray(arg.min), this.max.fromArray(arg.max), this;
  }
}

const const_Hn2 = [new Class_Ul(), new Class_Ul(), new Class_Ul(), new Class_Ul(), new Class_Ul(), new Class_Ul(), new Class_Ul(), new Class_Ul()];

const const_pn = new Class_Ul();

const const_or2 = new Class_Zn();

const const_Fi = new Class_Ul();

const const_Oi = new Class_Ul();

const const_Bi = new Class_Ul();

const const_ni2 = new Class_Ul();

const const_ii2 = new Class_Ul();

const const_vi = new Class_Ul();

const const_xs2 = new Class_Ul();

const const_lr = new Class_Ul();

const const_cr = new Class_Ul();

const const_Mi = new Class_Ul();

function fn_Da(arg, arg2, arg3, arg4, arg5) {
  for (let count = 0, value = arg.length - 3; count <= value; count += 3) {
    const_Mi.fromArray(arg, count);
    const value2 = arg5.x * Math.abs(const_Mi.x) + arg5.y * Math.abs(const_Mi.y) + arg5.z * Math.abs(const_Mi.z),
      value3 = arg2.dot(const_Mi),
      value4 = arg3.dot(const_Mi),
      value5 = arg4.dot(const_Mi);
    if (Math.max(-Math.max(value3, value4, value5), Math.min(value3, value4, value5)) > value2) return !1;
  }
  return !0;
}

const const_xt = new Class_Ul();

const const_ur = new Class_Dl();

let const_Zp = 0;

export class Class_un extends Class_Ci {
  constructor(array, itemSize, normalized = !1) {
    if (super(), Array.isArray(array)) throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");
    this.isBufferAttribute = !0, Object.defineProperty(this, "id", {
      value: const_Zp++
    }), this.name = "", this.array = array, this.itemSize = itemSize, this.count = array !== void 0 ? array.length / itemSize : 0, this.normalized = normalized, this.usage = usage, this.updateRanges = [], this.gpuType = const_cn, this.version = 0, this._normalizationScale = array !== void 0 ? fn_ra(array) : void 0;
  }
  onUploadCallback() {}
  set needsUpdate(arg) {
    arg === !0 && this.version++;
  }
  setUsage(usage2) {
    return this.usage = usage2, this;
  }
  addUpdateRange(start, count) {
    this.updateRanges.push({
      start,
      count
    });
  }
  clearUpdateRanges() {
    this.updateRanges.length = 0;
  }
  copy(arg) {
    return this.name = arg.name, this.array = new arg.array.constructor(arg.array), this.itemSize = arg.itemSize, this.count = arg.count, this.normalized = arg.normalized, this.usage = arg.usage, this.gpuType = arg.gpuType, this._normalizationScale = arg._normalizationScale, this;
  }
  copyAt(itemSize, arg, itemSize2) {
    itemSize *= this.itemSize, itemSize2 *= arg.itemSize;
    for (let count = 0, itemSize3 = this.itemSize; count < itemSize3; count++) this.array[itemSize + count] = arg.array[itemSize2 + count];
    return this;
  }
  copyArray(arg) {
    return this.array.set(arg), this;
  }
  applyMatrix3(arg) {
    if (this.itemSize === 2) for (let count = 0, count2 = this.count; count < count2; count++) const_ur.fromBufferAttribute(this, count), const_ur.applyMatrix3(arg), this.setXY(count, const_ur.x, const_ur.y);else if (this.itemSize === 3) for (let count = 0, count2 = this.count; count < count2; count++) const_xt.fromBufferAttribute(this, count), const_xt.applyMatrix3(arg), this.setXYZ(count, const_xt.x, const_xt.y, const_xt.z);
    return this;
  }
  applyMatrix4(arg) {
    for (let count = 0, count2 = this.count; count < count2; count++) const_xt.fromBufferAttribute(this, count), const_xt.applyMatrix4(arg), this.setXYZ(count, const_xt.x, const_xt.y, const_xt.z);
    return this;
  }
  applyNormalMatrix(arg) {
    for (let count = 0, count2 = this.count; count < count2; count++) const_xt.fromBufferAttribute(this, count), const_xt.applyNormalMatrix(arg), this.setXYZ(count, const_xt.x, const_xt.y, const_xt.z);
    return this;
  }
  transformDirection(arg) {
    for (let count = 0, count2 = this.count; count < count2; count++) const_xt.fromBufferAttribute(this, count), const_xt.transformDirection(arg), this.setXYZ(count, const_xt.x, const_xt.y, const_xt.z);
    return this;
  }
  set(arg, arg2 = 0) {
    return this.array.set(arg, arg2), this;
  }
  getComponent(arg, arg2) {
    let value = this.array[arg * this.itemSize + arg2];
    return this.normalized && (value = this._denormalize(value)), value;
  }
  setComponent(arg, arg2, arg3) {
    return this.normalized && (arg3 = this._normalize(arg3)), this.array[arg * this.itemSize + arg2] = arg3, this;
  }
  getX(arg) {
    let value = this.array[arg * this.itemSize];
    return this.normalized && (value = this._denormalize(value)), value;
  }
  setX(arg, arg2) {
    return this.normalized && (arg2 = this._normalize(arg2)), this.array[arg * this.itemSize] = arg2, this;
  }
  getY(arg) {
    let value = this.array[arg * this.itemSize + 1];
    return this.normalized && (value = this._denormalize(value)), value;
  }
  setY(arg, arg2) {
    return this.normalized && (arg2 = this._normalize(arg2)), this.array[arg * this.itemSize + 1] = arg2, this;
  }
  getZ(arg) {
    let value = this.array[arg * this.itemSize + 2];
    return this.normalized && (value = this._denormalize(value)), value;
  }
  setZ(arg, arg2) {
    return this.normalized && (arg2 = this._normalize(arg2)), this.array[arg * this.itemSize + 2] = arg2, this;
  }
  getW(arg) {
    let value = this.array[arg * this.itemSize + 3];
    return this.normalized && (value = this._denormalize(value)), value;
  }
  setW(arg, arg2) {
    return this.normalized && (arg2 = this._normalize(arg2)), this.array[arg * this.itemSize + 3] = arg2, this;
  }
  setXY(itemSize, arg, arg2) {
    return itemSize *= this.itemSize, this.normalized && (arg = this._normalize(arg), arg2 = this._normalize(arg2)), this.array[itemSize + 0] = arg, this.array[itemSize + 1] = arg2, this;
  }
  setXYZ(itemSize, arg, arg2, arg3) {
    return itemSize *= this.itemSize, this.normalized && (arg = this._normalize(arg), arg2 = this._normalize(arg2), arg3 = this._normalize(arg3)), this.array[itemSize + 0] = arg, this.array[itemSize + 1] = arg2, this.array[itemSize + 2] = arg3, this;
  }
  setXYZW(itemSize, arg, arg2, arg3, arg4) {
    return itemSize *= this.itemSize, this.normalized && (arg = this._normalize(arg), arg2 = this._normalize(arg2), arg3 = this._normalize(arg3), arg4 = this._normalize(arg4)), this.array[itemSize + 0] = arg, this.array[itemSize + 1] = arg2, this.array[itemSize + 2] = arg3, this.array[itemSize + 3] = arg4, this;
  }
  onUpload(onUploadCallback) {
    return this.onUploadCallback = onUploadCallback, this;
  }
  clone() {
    return new this.constructor(this.array, this.itemSize).copy(this);
  }
  toJSON() {
    const value = {
      itemSize: this.itemSize,
      type: this.array.constructor.name,
      array: Array.from(this.array),
      normalized: this.normalized
    };
    return value.name = this.name, value.usage = this.usage, value.gpuType = this.gpuType, value;
  }
  dispose() {
    this.dispatchEvent({
      type: "dispose"
    });
  }
  _denormalize(arg) {
    const _normalizationScale = this._normalizationScale;
    return _normalizationScale !== void 0 ? Math.max(arg / _normalizationScale, -1) : denormalize(arg, this.array);
  }
  _normalize(arg) {
    const _normalizationScale = this._normalizationScale;
    return _normalizationScale !== void 0 ? Math.round(arg * _normalizationScale) : normalize(arg, this.array);
  }
}

class Class_Rd extends Class_un {
  constructor(arg, arg2, arg3) {
    super(new Uint16Array(arg), arg2, arg3);
  }
}

class Class_Cd extends Class_un {
  constructor(arg, arg2, arg3) {
    super(new Uint32Array(arg), arg2, arg3);
  }
}

export class Class_mt2 extends Class_un {
  constructor(arg, arg2, arg3) {
    super(new Float32Array(arg), arg2, arg3);
  }
}

const const_Jp = new Class_Zn();

const const_vs = new Class_Ul();

const const_Ua = new Class_Ul();

export class Class_Fn {
  constructor(center = new Class_Ul(), radius = -1) {
    this.isSphere = !0, this.center = center, this.radius = radius;
  }
  set(arg, radius) {
    return this.center.copy(arg), this.radius = radius, this;
  }
  setFromPoints(arg, arg2) {
    const center = this.center;
    arg2 !== void 0 ? center.copy(arg2) : const_Jp.setFromPoints(arg).getCenter(center);
    let count = 0;
    for (let count2 = 0, length = arg.length; count2 < length; count2++) count = Math.max(count, center.distanceToSquared(arg[count2]));
    return this.radius = Math.sqrt(count), this;
  }
  copy(arg) {
    return this.center.copy(arg.center), this.radius = arg.radius, this;
  }
  isEmpty() {
    return this.radius < 0;
  }
  makeEmpty() {
    return this.center.set(0, 0, 0), this.radius = -1, this;
  }
  containsPoint(arg) {
    return arg.distanceToSquared(this.center) <= this.radius * this.radius;
  }
  distanceToPoint(arg) {
    return arg.distanceTo(this.center) - this.radius;
  }
  intersectsSphere(arg) {
    const value = this.radius + arg.radius;
    return arg.center.distanceToSquared(this.center) <= value * value;
  }
  intersectsBox(arg) {
    return arg.intersectsSphere(this);
  }
  intersectsPlane(arg) {
    return Math.abs(arg.distanceToPoint(this.center)) <= this.radius;
  }
  clampPoint(arg, arg2) {
    const value = this.center.distanceToSquared(arg);
    return arg2.copy(arg), value > this.radius * this.radius && (arg2.sub(this.center).normalize(), arg2.multiplyScalar(this.radius).add(this.center)), arg2;
  }
  getBoundingBox(arg) {
    return this.isEmpty() ? (arg.makeEmpty(), arg) : (arg.set(this.center, this.center), arg.expandByScalar(this.radius), arg);
  }
  applyMatrix4(arg) {
    return this.center.applyMatrix4(arg), this.radius = this.radius * arg.getMaxScaleOnAxis(), this;
  }
  translate(arg) {
    return this.center.add(arg), this;
  }
  expandByPoint(arg) {
    if (this.isEmpty()) return this.center.copy(arg), this.radius = 0, this;
    const_vs.subVectors(arg, this.center);
    const value = const_vs.lengthSq();
    if (value > this.radius * this.radius) {
      const value2 = Math.sqrt(value),
        radius = (value2 - this.radius) * .5;
      this.center.addScaledVector(const_vs, radius / value2), this.radius += radius;
    }
    return this;
  }
  union(arg) {
    return arg.isEmpty() ? this : this.isEmpty() ? (this.copy(arg), this) : (this.center.equals(arg.center) === !0 ? this.radius = Math.max(this.radius, arg.radius) : (const_Ua.subVectors(arg.center, this.center).setLength(arg.radius), this.expandByPoint(const_vs.copy(arg.center).add(const_Ua)), this.expandByPoint(const_vs.copy(arg.center).sub(const_Ua))), this);
  }
  equals(arg) {
    return arg.center.equals(this.center) && arg.radius === this.radius;
  }
  clone() {
    return new this.constructor().copy(this);
  }
  toJSON() {
    return {
      radius: this.radius,
      center: this.center.toArray()
    };
  }
  fromJSON(arg) {
    return this.radius = arg.radius, this.center.fromArray(arg.center), this;
  }
}

let const_Qp2 = 0;

const const_an = new Class_ia();

const const_Fa = new Class_ct();

const const_ki2 = new Class_Ul();

const const_Qt = new Class_Zn();

const const_Ms = new Class_Zn();

const const_Ct = new Class_Ul();

export class Class_Ht extends Class_Ci {
  constructor() {
    super(), this.isBufferGeometry = !0, Object.defineProperty(this, "id", {
      value: const_Qp2++
    }), this.uuid = generateUUID(), this.name = "", this.type = "BufferGeometry", this.index = null, this.indirect = null, this.indirectOffset = 0, this.attributes = {}, this.morphAttributes = {}, this.morphTargetsRelative = !1, this.groups = [], this.boundingBox = null, this.boundingSphere = null, this.drawRange = {
      start: 0,
      count: 1 / 0
    }, this.userData = {}, this._transformed = !1;
  }
  getIndex() {
    return this.index;
  }
  setIndex(index) {
    return Array.isArray(index) ? this.index = new (fn_mp(index) ? Class_Cd : Class_Rd)(index, 1) : this.index = index, this;
  }
  setIndirect(indirect, indirectOffset = 0) {
    return this.indirect = indirect, this.indirectOffset = indirectOffset, this;
  }
  getIndirect() {
    return this.indirect;
  }
  getAttribute(arg) {
    return this.attributes[arg];
  }
  setAttribute(arg, arg2) {
    return this.attributes[arg] = arg2, this;
  }
  deleteAttribute(arg) {
    return delete this.attributes[arg], this;
  }
  hasAttribute(arg) {
    return this.attributes[arg] !== void 0;
  }
  addGroup(start, count, materialIndex = 0) {
    this.groups.push({
      start,
      count,
      materialIndex
    });
  }
  clearGroups() {
    this.groups = [];
  }
  setDrawRange(start, count) {
    this.drawRange.start = start, this.drawRange.count = count;
  }
  applyMatrix4(arg) {
    const position = this.attributes.position;
    position !== void 0 && (position.applyMatrix4(arg), position.needsUpdate = !0);
    const normal = this.attributes.normal;
    if (normal !== void 0) {
      const normalMatrix = new Class_Fl().getNormalMatrix(arg);
      normal.applyNormalMatrix(normalMatrix), normal.needsUpdate = !0;
    }
    const tangent = this.attributes.tangent;
    return tangent !== void 0 && (tangent.transformDirection(arg), tangent.needsUpdate = !0), this.boundingBox !== null && this.computeBoundingBox(), this.boundingSphere !== null && this.computeBoundingSphere(), this._transformed = !0, this;
  }
  applyQuaternion(arg) {
    return const_an.makeRotationFromQuaternion(arg), this.applyMatrix4(const_an), this;
  }
  rotateX(arg) {
    return const_an.makeRotationX(arg), this.applyMatrix4(const_an), this;
  }
  rotateY(arg) {
    return const_an.makeRotationY(arg), this.applyMatrix4(const_an), this;
  }
  rotateZ(arg) {
    return const_an.makeRotationZ(arg), this.applyMatrix4(const_an), this;
  }
  translate(arg, arg2, arg3) {
    return const_an.makeTranslation(arg, arg2, arg3), this.applyMatrix4(const_an), this;
  }
  scale(arg, arg2, arg3) {
    return const_an.makeScale(arg, arg2, arg3), this.applyMatrix4(const_an), this;
  }
  lookAt(arg) {
    return const_Fa.lookAt(arg), const_Fa.updateMatrix(), this.applyMatrix4(const_Fa.matrix), this;
  }
  center() {
    return this.computeBoundingBox(), this.boundingBox.getCenter(const_ki2).negate(), this.translate(const_ki2.x, const_ki2.y, const_ki2.z), this;
  }
  setFromPoints(arg) {
    const attribute = this.getAttribute("position");
    if (attribute === void 0) {
      const list = [];
      for (let count = 0, length = arg.length; count < length; count++) {
        const value = arg[count];
        list.push(value.x, value.y, value.z || 0);
      }
      this.setAttribute("position", new Class_mt2(list, 3));
    } else {
      const value = Math.min(arg.length, attribute.count);
      for (let count = 0; count < value; count++) {
        const value2 = arg[count];
        attribute.setXYZ(count, value2.x, value2.y, value2.z || 0);
      }
      arg.length > attribute.count && fn_Re("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."), attribute.needsUpdate = !0;
    }
    return this;
  }
  computeBoundingBox() {
    this.boundingBox === null && (this.boundingBox = new Class_Zn());
    const position = this.attributes.position,
      position2 = this.morphAttributes.position;
    if (position && position.isGLBufferAttribute) {
      fn_Ne("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.", this), this.boundingBox.set(new Class_Ul(-1 / 0, -1 / 0, -1 / 0), new Class_Ul(1 / 0, 1 / 0, 1 / 0));
      return;
    }
    if (position !== void 0) {
      if (this.boundingBox.setFromBufferAttribute(position), position2) for (let count = 0, length = position2.length; count < length; count++) {
        const value = position2[count];
        const_Qt.setFromBufferAttribute(value), this.morphTargetsRelative ? (const_Ct.addVectors(this.boundingBox.min, const_Qt.min), this.boundingBox.expandByPoint(const_Ct), const_Ct.addVectors(this.boundingBox.max, const_Qt.max), this.boundingBox.expandByPoint(const_Ct)) : (this.boundingBox.expandByPoint(const_Qt.min), this.boundingBox.expandByPoint(const_Qt.max));
      }
    } else this.boundingBox.makeEmpty();
    (isNaN(this.boundingBox.min.x) || isNaN(this.boundingBox.min.y) || isNaN(this.boundingBox.min.z)) && fn_Ne('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.', this);
  }
  computeBoundingSphere() {
    this.boundingSphere === null && (this.boundingSphere = new Class_Fn());
    const position = this.attributes.position,
      position2 = this.morphAttributes.position;
    if (position && position.isGLBufferAttribute) {
      fn_Ne("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.", this), this.boundingSphere.set(new Class_Ul(), 1 / 0);
      return;
    }
    if (position) {
      const center = this.boundingSphere.center;
      if (const_Qt.setFromBufferAttribute(position), position2) for (let count2 = 0, length = position2.length; count2 < length; count2++) {
        const value = position2[count2];
        const_Ms.setFromBufferAttribute(value), this.morphTargetsRelative ? (const_Ct.addVectors(const_Qt.min, const_Ms.min), const_Qt.expandByPoint(const_Ct), const_Ct.addVectors(const_Qt.max, const_Ms.max), const_Qt.expandByPoint(const_Ct)) : (const_Qt.expandByPoint(const_Ms.min), const_Qt.expandByPoint(const_Ms.max));
      }
      const_Qt.getCenter(center);
      let count = 0;
      for (let count2 = 0, count3 = position.count; count2 < count3; count2++) const_Ct.fromBufferAttribute(position, count2), count = Math.max(count, center.distanceToSquared(const_Ct));
      if (position2) for (let count2 = 0, length = position2.length; count2 < length; count2++) {
        const value = position2[count2],
          morphTargetsRelative = this.morphTargetsRelative;
        for (let count3 = 0, count4 = value.count; count3 < count4; count3++) const_Ct.fromBufferAttribute(value, count3), morphTargetsRelative && (const_ki2.fromBufferAttribute(position, count3), const_Ct.add(const_ki2)), count = Math.max(count, center.distanceToSquared(const_Ct));
      }
      this.boundingSphere.radius = Math.sqrt(count), isNaN(this.boundingSphere.radius) && fn_Ne('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.', this);
    }
  }
  computeTangents() {
    const index = this.index,
      attributes = this.attributes;
    if (index === null || attributes.position === void 0 || attributes.normal === void 0 || attributes.uv === void 0) {
      fn_Ne("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");
      return;
    }
    const position = attributes.position,
      normal = attributes.normal,
      uv = attributes.uv;
    let attribute = this.getAttribute("tangent");
    (attribute === void 0 || attribute.count !== position.count) && (attribute = new Class_un(new Float32Array(4 * position.count), 4), this.setAttribute("tangent", attribute));
    const list = [],
      list2 = [],
      uint8Array = new Uint8Array(position.count);
    for (let count = 0; count < position.count; count++) list[count] = new Class_Ul(), list2[count] = new Class_Ul();
    const value = new Class_Ul(),
      value2 = new Class_Ul(),
      value3 = new Class_Ul(),
      value4 = new Class_Dl(),
      value5 = new Class_Dl(),
      value6 = new Class_Dl(),
      value7 = new Class_Ul(),
      value8 = new Class_Ul();
    function fn(arg, arg2, arg3) {
      uint8Array[arg] = uint8Array[arg2] = uint8Array[arg3] = 1, value.fromBufferAttribute(position, arg), value2.fromBufferAttribute(position, arg2), value3.fromBufferAttribute(position, arg3), value4.fromBufferAttribute(uv, arg), value5.fromBufferAttribute(uv, arg2), value6.fromBufferAttribute(uv, arg3), value2.sub(value), value3.sub(value), value5.sub(value4), value6.sub(value4);
      const value13 = 1 / (value5.x * value6.y - value6.x * value5.y);
      isFinite(value13) && (value7.copy(value2).multiplyScalar(value6.y).addScaledVector(value3, -value5.y).multiplyScalar(value13), value8.copy(value3).multiplyScalar(value5.x).addScaledVector(value2, -value6.x).multiplyScalar(value13), list[arg].add(value7), list[arg2].add(value7), list[arg3].add(value7), list2[arg].add(value8), list2[arg2].add(value8), list2[arg3].add(value8));
    }
    let groups = this.groups;
    groups.length === 0 && (groups = [{
      start: 0,
      count: index.count
    }]);
    for (let count = 0, length = groups.length; count < length; ++count) {
      const value13 = groups[count],
        start = value13.start,
        count2 = value13.count;
      for (let value14 = start, value15 = start + count2; value14 < value15; value14 += 3) fn(index.getX(value14 + 0), index.getX(value14 + 1), index.getX(value14 + 2));
    }
    const value9 = new Class_Ul(),
      value10 = new Class_Ul(),
      value11 = new Class_Ul(),
      value12 = new Class_Ul();
    function fn2(arg) {
      value11.fromBufferAttribute(normal, arg), value12.copy(value11);
      const value13 = list[arg];
      value9.copy(value13), value9.sub(value11.multiplyScalar(value11.dot(value13))).normalize(), value10.crossVectors(value12, value13);
      const value14 = value10.dot(list2[arg]) < 0 ? -1 : 1;
      attribute.setXYZW(arg, value9.x, value9.y, value9.z, value14);
    }
    for (let count = 0, count2 = position.count; count < count2; ++count) uint8Array[count] && fn2(count);
    this._transformed = !0;
  }
  computeVertexNormals() {
    const index = this.index,
      attribute = this.getAttribute("position");
    if (attribute !== void 0) {
      let attribute2 = this.getAttribute("normal");
      if (attribute2 === void 0 || attribute2.count !== attribute.count) attribute2 = new Class_un(new Float32Array(attribute.count * 3), 3), this.setAttribute("normal", attribute2);else for (let count = 0, count2 = attribute2.count; count < count2; count++) attribute2.setXYZ(count, 0, 0, 0);
      const value = new Class_Ul(),
        value2 = new Class_Ul(),
        value3 = new Class_Ul(),
        value4 = new Class_Ul(),
        value5 = new Class_Ul(),
        value6 = new Class_Ul(),
        value7 = new Class_Ul(),
        value8 = new Class_Ul();
      if (index) for (let count = 0, count2 = index.count; count < count2; count += 3) {
        const value9 = index.getX(count + 0),
          value10 = index.getX(count + 1),
          value11 = index.getX(count + 2);
        value.fromBufferAttribute(attribute, value9), value2.fromBufferAttribute(attribute, value10), value3.fromBufferAttribute(attribute, value11), value7.subVectors(value3, value2), value8.subVectors(value, value2), value7.cross(value8), value4.fromBufferAttribute(attribute2, value9), value5.fromBufferAttribute(attribute2, value10), value6.fromBufferAttribute(attribute2, value11), value4.add(value7), value5.add(value7), value6.add(value7), attribute2.setXYZ(value9, value4.x, value4.y, value4.z), attribute2.setXYZ(value10, value5.x, value5.y, value5.z), attribute2.setXYZ(value11, value6.x, value6.y, value6.z);
      } else for (let count = 0, count2 = attribute.count; count < count2; count += 3) value.fromBufferAttribute(attribute, count + 0), value2.fromBufferAttribute(attribute, count + 1), value3.fromBufferAttribute(attribute, count + 2), value7.subVectors(value3, value2), value8.subVectors(value, value2), value7.cross(value8), attribute2.setXYZ(count + 0, value7.x, value7.y, value7.z), attribute2.setXYZ(count + 1, value7.x, value7.y, value7.z), attribute2.setXYZ(count + 2, value7.x, value7.y, value7.z);
      this.normalizeNormals(), attribute2.needsUpdate = !0;
    }
  }
  normalizeNormals() {
    const normal = this.attributes.normal;
    for (let count = 0, count2 = normal.count; count < count2; count++) const_Ct.fromBufferAttribute(normal, count), const_Ct.normalize(), normal.setXYZ(count, const_Ct.x, const_Ct.y, const_Ct.z);
  }
  toNonIndexed() {
    function fn(arg, arg2) {
      const array2 = arg.array,
        itemSize = arg.itemSize,
        normalized = arg.normalized,
        value2 = new array2.constructor(arg2.length * itemSize);
      let count = 0,
        count2 = 0;
      for (let count3 = 0, length = arg2.length; count3 < length; count3++) {
        arg.isInterleavedBufferAttribute ? count = arg2[count3] * arg.data.stride + arg.offset : count = arg2[count3] * itemSize;
        for (let count4 = 0; count4 < itemSize; count4++) value2[count2++] = array2[count++];
      }
      return new Class_un(value2, itemSize, normalized);
    }
    if (this.index === null) return fn_Re("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."), this;
    const value = new Class_Ht(),
      array = this.index.array,
      attributes = this.attributes;
    for (const value2 in attributes) {
      const value3 = attributes[value2],
        value4 = fn(value3, array);
      value.setAttribute(value2, value4);
    }
    const morphAttributes = this.morphAttributes;
    for (const value2 in morphAttributes) {
      const list = [],
        value3 = morphAttributes[value2];
      for (let count = 0, length = value3.length; count < length; count++) {
        const value4 = value3[count],
          value5 = fn(value4, array);
        list.push(value5);
      }
      value.morphAttributes[value2] = list;
    }
    value.morphTargetsRelative = this.morphTargetsRelative;
    const groups = this.groups;
    for (let count = 0, length = groups.length; count < length; count++) {
      const value2 = groups[count];
      value.addGroup(value2.start, value2.count, value2.materialIndex);
    }
    return value;
  }
  toJSON() {
    const value = {
      metadata: {
        version: 4.7,
        type: "BufferGeometry",
        generator: "BufferGeometry.toJSON"
      }
    };
    if (value.uuid = this.uuid, value.type = this.parameters !== void 0 && this._transformed === !0 ? "BufferGeometry" : this.type, value.name = this.name, Object.keys(this.userData).length > 0 && (value.userData = this.userData), this.parameters !== void 0 && this._transformed !== !0) {
      const parameters = this.parameters;
      for (const value3 in parameters) parameters[value3] !== void 0 && (value[value3] = parameters[value3]);
      return value;
    }
    value.data = {
      attributes: {}
    };
    const index = this.index;
    index !== null && (value.data.index = {
      type: index.array.constructor.name,
      array: Array.prototype.slice.call(index.array)
    });
    const attributes = this.attributes;
    for (const value3 in attributes) {
      const value4 = attributes[value3];
      value.data.attributes[value3] = value4.toJSON(value.data);
    }
    const morphAttributes = {};
    let value2 = !1;
    for (const value3 in this.morphAttributes) {
      const value4 = this.morphAttributes[value3],
        list = [];
      for (let count = 0, length = value4.length; count < length; count++) {
        const value5 = value4[count];
        list.push(value5.toJSON(value.data));
      }
      list.length > 0 && (morphAttributes[value3] = list, value2 = !0);
    }
    value2 && (value.data.morphAttributes = morphAttributes, value.data.morphTargetsRelative = this.morphTargetsRelative);
    const groups = this.groups;
    groups.length > 0 && (value.data.groups = JSON.parse(JSON.stringify(groups)));
    const boundingSphere = this.boundingSphere;
    return boundingSphere !== null && (value.data.boundingSphere = boundingSphere.toJSON()), value;
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(arg) {
    this.index = null, this.attributes = {}, this.morphAttributes = {}, this.groups = [], this.boundingBox = null, this.boundingSphere = null;
    const value = {};
    this.name = arg.name;
    const index = arg.index;
    index !== null && this.setIndex(index.clone());
    const attributes = arg.attributes;
    for (const value2 in attributes) {
      const value3 = attributes[value2];
      this.setAttribute(value2, value3.clone(value));
    }
    const morphAttributes = arg.morphAttributes;
    for (const value2 in morphAttributes) {
      const list = [],
        value3 = morphAttributes[value2];
      for (let count = 0, length = value3.length; count < length; count++) list.push(value3[count].clone(value));
      this.morphAttributes[value2] = list;
    }
    this.morphTargetsRelative = arg.morphTargetsRelative;
    const groups = arg.groups;
    for (let count = 0, length = groups.length; count < length; count++) {
      const value2 = groups[count];
      this.addGroup(value2.start, value2.count, value2.materialIndex);
    }
    const boundingBox = arg.boundingBox;
    boundingBox !== null && (this.boundingBox = boundingBox.clone());
    const boundingSphere = arg.boundingSphere;
    return boundingSphere !== null && (this.boundingSphere = boundingSphere.clone()), this.drawRange.start = arg.drawRange.start, this.drawRange.count = arg.drawRange.count, this.userData = arg.userData, this._transformed = arg._transformed, this;
  }
  dispose() {
    this.dispatchEvent({
      type: "dispose"
    });
  }
}

export class Class_Pd {
  constructor(array, stride) {
    this.isInterleavedBuffer = !0, this.array = array, this.stride = stride, this.count = array !== void 0 ? array.length / stride : 0, this.usage = usage, this.updateRanges = [], this.version = 0, this.uuid = generateUUID();
  }
  onUploadCallback() {}
  set needsUpdate(arg) {
    arg === !0 && this.version++;
  }
  setUsage(usage2) {
    return this.usage = usage2, this;
  }
  addUpdateRange(start, count) {
    this.updateRanges.push({
      start,
      count
    });
  }
  clearUpdateRanges() {
    this.updateRanges.length = 0;
  }
  copy(arg) {
    return this.array = new arg.array.constructor(arg.array), this.count = arg.count, this.stride = arg.stride, this.usage = arg.usage, this;
  }
  copyAt(stride, arg, stride2) {
    stride *= this.stride, stride2 *= arg.stride;
    for (let count = 0, stride3 = this.stride; count < stride3; count++) this.array[stride + count] = arg.array[stride2 + count];
    return this;
  }
  set(arg, arg2 = 0) {
    return this.array.set(arg, arg2), this;
  }
  clone(arg) {
    arg.arrayBuffers === void 0 && (arg.arrayBuffers = {});
    const value = fn_Lc(this.array);
    arg.arrayBuffers[value] === void 0 && (arg.arrayBuffers[value] = this.array.slice(0).buffer);
    const value2 = new this.array.constructor(arg.arrayBuffers[value]),
      value3 = new this.constructor(value2, this.stride);
    return value3.setUsage(this.usage), value3;
  }
  onUpload(onUploadCallback) {
    return this.onUploadCallback = onUploadCallback, this;
  }
  toJSON(arg) {
    arg.arrayBuffers === void 0 && (arg.arrayBuffers = {});
    const buffer = fn_Lc(this.array);
    arg.arrayBuffers[buffer] === void 0 && (arg.arrayBuffers[buffer] = Array.from(new Uint32Array(this.array.slice(0).buffer)));
    const value = {
      uuid: this.uuid,
      buffer,
      type: this.array.constructor.name,
      stride: this.stride
    };
    return value.usage = this.usage, value;
  }
}

function fn_Lc(arg) {
  return arg.buffer._uuid === void 0 && (arg.buffer._uuid = generateUUID()), arg.byteOffset === 0 && arg.byteLength === arg.buffer.byteLength ? arg.buffer._uuid : arg.buffer._uuid + ":" + arg.byteOffset + ":" + arg.byteLength;
}

const const_Vt = new Class_Ul();

export class Class_qs {
  constructor(data, itemSize, offset, normalized = !1) {
    this.isInterleavedBufferAttribute = !0, this.name = "", this.data = data, this.itemSize = itemSize, this.offset = offset, this.normalized = normalized, this._normalizationScale = data !== void 0 ? fn_ra(data.array) : void 0;
  }
  get count() {
    return this.data.count;
  }
  get array() {
    return this.data.array;
  }
  set needsUpdate(needsUpdate) {
    this.data.needsUpdate = needsUpdate;
  }
  applyMatrix4(arg) {
    for (let count = 0, count2 = this.data.count; count < count2; count++) const_Vt.fromBufferAttribute(this, count), const_Vt.applyMatrix4(arg), this.setXYZ(count, const_Vt.x, const_Vt.y, const_Vt.z);
    return this;
  }
  applyNormalMatrix(arg) {
    for (let count = 0, count2 = this.count; count < count2; count++) const_Vt.fromBufferAttribute(this, count), const_Vt.applyNormalMatrix(arg), this.setXYZ(count, const_Vt.x, const_Vt.y, const_Vt.z);
    return this;
  }
  transformDirection(arg) {
    for (let count = 0, count2 = this.count; count < count2; count++) const_Vt.fromBufferAttribute(this, count), const_Vt.transformDirection(arg), this.setXYZ(count, const_Vt.x, const_Vt.y, const_Vt.z);
    return this;
  }
  getComponent(arg, arg2) {
    let value = this.array[arg * this.data.stride + this.offset + arg2];
    return this.normalized && (value = this._denormalize(value)), value;
  }
  setComponent(arg, arg2, arg3) {
    return this.normalized && (arg3 = this._normalize(arg3)), this.data.array[arg * this.data.stride + this.offset + arg2] = arg3, this;
  }
  setX(arg, arg2) {
    return this.normalized && (arg2 = this._normalize(arg2)), this.data.array[arg * this.data.stride + this.offset] = arg2, this;
  }
  setY(arg, arg2) {
    return this.normalized && (arg2 = this._normalize(arg2)), this.data.array[arg * this.data.stride + this.offset + 1] = arg2, this;
  }
  setZ(arg, arg2) {
    return this.normalized && (arg2 = this._normalize(arg2)), this.data.array[arg * this.data.stride + this.offset + 2] = arg2, this;
  }
  setW(arg, arg2) {
    return this.normalized && (arg2 = this._normalize(arg2)), this.data.array[arg * this.data.stride + this.offset + 3] = arg2, this;
  }
  getX(arg) {
    let value = this.data.array[arg * this.data.stride + this.offset];
    return this.normalized && (value = this._denormalize(value)), value;
  }
  getY(arg) {
    let value = this.data.array[arg * this.data.stride + this.offset + 1];
    return this.normalized && (value = this._denormalize(value)), value;
  }
  getZ(arg) {
    let value = this.data.array[arg * this.data.stride + this.offset + 2];
    return this.normalized && (value = this._denormalize(value)), value;
  }
  getW(arg) {
    let value = this.data.array[arg * this.data.stride + this.offset + 3];
    return this.normalized && (value = this._denormalize(value)), value;
  }
  setXY(arg, arg2, arg3) {
    return arg = arg * this.data.stride + this.offset, this.normalized && (arg2 = this._normalize(arg2), arg3 = this._normalize(arg3)), this.data.array[arg + 0] = arg2, this.data.array[arg + 1] = arg3, this;
  }
  setXYZ(arg, arg2, arg3, arg4) {
    return arg = arg * this.data.stride + this.offset, this.normalized && (arg2 = this._normalize(arg2), arg3 = this._normalize(arg3), arg4 = this._normalize(arg4)), this.data.array[arg + 0] = arg2, this.data.array[arg + 1] = arg3, this.data.array[arg + 2] = arg4, this;
  }
  setXYZW(arg, arg2, arg3, arg4, arg5) {
    return arg = arg * this.data.stride + this.offset, this.normalized && (arg2 = this._normalize(arg2), arg3 = this._normalize(arg3), arg4 = this._normalize(arg4), arg5 = this._normalize(arg5)), this.data.array[arg + 0] = arg2, this.data.array[arg + 1] = arg3, this.data.array[arg + 2] = arg4, this.data.array[arg + 3] = arg5, this;
  }
  clone(arg) {
    if (arg === void 0) {
      fn_Zr("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");
      const list = [];
      for (let count = 0; count < this.count; count++) {
        const value = count * this.data.stride + this.offset;
        for (let count2 = 0; count2 < this.itemSize; count2++) list.push(this.data.array[value + count2]);
      }
      return new Class_un(new this.array.constructor(list), this.itemSize, this.normalized);
    } else return arg.interleavedBuffers === void 0 && (arg.interleavedBuffers = {}), arg.interleavedBuffers[this.data.uuid] === void 0 && (arg.interleavedBuffers[this.data.uuid] = this.data.clone(arg)), new Class_qs(arg.interleavedBuffers[this.data.uuid], this.itemSize, this.offset, this.normalized);
  }
  toJSON(arg) {
    if (arg === void 0) {
      fn_Zr("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");
      const array = [];
      for (let count = 0; count < this.count; count++) {
        const value = count * this.data.stride + this.offset;
        for (let count2 = 0; count2 < this.itemSize; count2++) array.push(this.data.array[value + count2]);
      }
      return {
        itemSize: this.itemSize,
        type: this.array.constructor.name,
        array,
        normalized: this.normalized
      };
    } else return arg.interleavedBuffers === void 0 && (arg.interleavedBuffers = {}), arg.interleavedBuffers[this.data.uuid] === void 0 && (arg.interleavedBuffers[this.data.uuid] = this.data.toJSON(arg)), {
      isInterleavedBufferAttribute: !0,
      itemSize: this.itemSize,
      data: this.data.uuid,
      offset: this.offset,
      normalized: this.normalized
    };
  }
  _denormalize(arg) {
    const _normalizationScale = this._normalizationScale;
    return _normalizationScale !== void 0 ? Math.max(arg / _normalizationScale, -1) : denormalize(arg, this.data.array);
  }
  _normalize(arg) {
    const _normalizationScale = this._normalizationScale;
    return _normalizationScale !== void 0 ? Math.round(arg * _normalizationScale) : normalize(arg, this.data.array);
  }
}

const const_Oa = new Class_Ul();

const const_jp2 = new Class_Ul();

const const_em = new Class_Fl();

class Class_ai {
  constructor(normal = new Class_Ul(1, 0, 0), constant = 0) {
    this.isPlane = !0, this.normal = normal, this.constant = constant;
  }
  set(arg, constant) {
    return this.normal.copy(arg), this.constant = constant, this;
  }
  setComponents(arg, arg2, arg3, constant) {
    return this.normal.set(arg, arg2, arg3), this.constant = constant, this;
  }
  setFromNormalAndCoplanarPoint(arg, arg2) {
    return this.normal.copy(arg), this.constant = -arg2.dot(this.normal), this;
  }
  setFromCoplanarPoints(arg, arg2, arg3) {
    const value = const_Oa.subVectors(arg3, arg2).cross(const_jp2.subVectors(arg, arg2)).normalize();
    return this.setFromNormalAndCoplanarPoint(value, arg), this;
  }
  copy(arg) {
    return this.normal.copy(arg.normal), this.constant = arg.constant, this;
  }
  normalize() {
    const constant = 1 / this.normal.length();
    return this.normal.multiplyScalar(constant), this.constant *= constant, this;
  }
  negate() {
    return this.constant *= -1, this.normal.negate(), this;
  }
  distanceToPoint(arg) {
    return this.normal.dot(arg) + this.constant;
  }
  distanceToSphere(arg) {
    return this.distanceToPoint(arg.center) - arg.radius;
  }
  projectPoint(arg, arg2) {
    return arg2.copy(arg).addScaledVector(this.normal, -this.distanceToPoint(arg));
  }
  intersectLine(arg, arg2, arg3 = !0) {
    const value = arg.delta(const_Oa),
      value2 = this.normal.dot(value);
    if (value2 === 0) return this.distanceToPoint(arg.start) === 0 ? arg2.copy(arg.start) : null;
    const value3 = -(arg.start.dot(this.normal) + this.constant) / value2;
    return arg3 === !0 && (value3 < 0 || value3 > 1) ? null : arg2.copy(arg.start).addScaledVector(value, value3);
  }
  intersectsLine(arg) {
    const value = this.distanceToPoint(arg.start),
      value2 = this.distanceToPoint(arg.end);
    return value < 0 && value2 > 0 || value2 < 0 && value > 0;
  }
  intersectsBox(arg) {
    return arg.intersectsPlane(this);
  }
  intersectsSphere(arg) {
    return arg.intersectsPlane(this);
  }
  coplanarPoint(arg) {
    return arg.copy(this.normal).multiplyScalar(-this.constant);
  }
  applyMatrix4(arg, arg2) {
    const value = arg2 || const_em.getNormalMatrix(arg),
      value2 = this.coplanarPoint(const_Oa).applyMatrix4(arg),
      value3 = this.normal.applyMatrix3(value).normalize();
    return this.constant = -value2.dot(value3), this;
  }
  translate(arg) {
    return this.constant -= arg.dot(this.normal), this;
  }
  equals(arg) {
    return arg.normal.equals(this.normal) && arg.constant === this.constant;
  }
  clone() {
    return new this.constructor().copy(this);
  }
  toJSON() {
    return {
      normal: this.normal.toArray(),
      constant: this.constant
    };
  }
  fromJSON(arg) {
    return this.normal.fromArray(arg.normal), this.constant = arg.constant, this;
  }
}

let const_tm = 0;

export class Class_xn extends Class_Ci {
  constructor() {
    super(), this.isMaterial = !0, Object.defineProperty(this, "id", {
      value: const_tm++
    }), this.uuid = generateUUID(), this.name = "", this.type = "Material", this.blending = const_Us, this.side = side, this.vertexColors = !1, this.opacity = 1, this.transparent = !1, this.alphaHash = !1, this.blendSrc = const_td, this.blendDst = const_nd, this.blendEquation = const_Ki, this.blendSrcAlpha = null, this.blendDstAlpha = null, this.blendEquationAlpha = null, this.blendColor = new Class_Ae(0, 0, 0), this.blendAlpha = 0, this.depthFunc = const_zs, this.depthTest = !0, this.depthWrite = !0, this.stencilWriteMask = 255, this.stencilFunc = const_cp, this.stencilRef = 0, this.stencilFuncMask = 255, this.stencilFail = const_va, this.stencilZFail = const_va, this.stencilZPass = const_va, this.stencilWrite = !1, this.clippingPlanes = null, this.clipIntersection = !1, this.clipShadows = !1, this.shadowSide = null, this.colorWrite = !0, this.precision = null, this.polygonOffset = !1, this.polygonOffsetFactor = 0, this.polygonOffsetUnits = 0, this.dithering = !1, this.alphaToCoverage = !1, this.premultipliedAlpha = !1, this.forceSinglePass = !1, this.allowOverride = !0, this.visible = !0, this.toneMapped = !0, this.userData = {}, this.version = 0, this._alphaTest = 0;
  }
  get alphaTest() {
    return this._alphaTest;
  }
  set alphaTest(_alphaTest) {
    this._alphaTest > 0 != _alphaTest > 0 && this.version++, this._alphaTest = _alphaTest;
  }
  onBeforeRender() {}
  onBeforeCompile() {}
  customProgramCacheKey() {
    return this.onBeforeCompile.toString();
  }
  setValues(arg) {
    if (arg !== void 0) for (const value in arg) {
      const value2 = arg[value];
      if (value2 === void 0) {
        fn_Re(`Material: parameter '${value}' has value of undefined.`);
        continue;
      }
      const value3 = this[value];
      if (value3 === void 0) {
        fn_Re(`Material: '${value}' is not a property of THREE.${this.type}.`);
        continue;
      }
      value3 && value3.isColor ? value3.set(value2) : value3 && value3.isVector2 && value2 && value2.isVector2 || value3 && value3.isEuler && value2 && value2.isEuler || value3 && value3.isVector3 && value2 && value2.isVector3 ? value3.copy(value2) : this[value] = value2;
    }
  }
  toJSON(arg) {
    const value = arg === void 0 || typeof arg == "string";
    value && (arg = {
      textures: {},
      images: {}
    });
    const value2 = {
      metadata: {
        version: 4.7,
        type: "Material",
        generator: "Material.toJSON"
      }
    };
    value2.uuid = this.uuid, value2.type = this.type, value2.blending = this.blending, value2.side = this.side, value2.shadowSide = this.shadowSide, value2.vertexColors = this.vertexColors, value2.opacity = this.opacity, value2.transparent = this.transparent, value2.blendSrc = this.blendSrc, value2.blendDst = this.blendDst, value2.blendEquation = this.blendEquation, value2.blendSrcAlpha = this.blendSrcAlpha, value2.blendDstAlpha = this.blendDstAlpha, value2.blendEquationAlpha = this.blendEquationAlpha, value2.blendColor = this.blendColor.getHex(), value2.blendAlpha = this.blendAlpha, value2.depthFunc = this.depthFunc, value2.depthTest = this.depthTest, value2.depthWrite = this.depthWrite, value2.colorWrite = this.colorWrite, value2.clipIntersection = this.clipIntersection, value2.clipShadows = this.clipShadows, value2.stencilWriteMask = this.stencilWriteMask, value2.stencilFunc = this.stencilFunc, value2.stencilRef = this.stencilRef, value2.stencilFuncMask = this.stencilFuncMask, value2.stencilFail = this.stencilFail, value2.stencilZFail = this.stencilZFail, value2.stencilZPass = this.stencilZPass, value2.stencilWrite = this.stencilWrite, value2.polygonOffset = this.polygonOffset, value2.polygonOffsetFactor = this.polygonOffsetFactor, value2.polygonOffsetUnits = this.polygonOffsetUnits, value2.dithering = this.dithering, value2.alphaTest = this.alphaTest, value2.alphaHash = this.alphaHash, value2.alphaToCoverage = this.alphaToCoverage, value2.premultipliedAlpha = this.premultipliedAlpha, value2.forceSinglePass = this.forceSinglePass, value2.allowOverride = this.allowOverride, value2.visible = this.visible, value2.toneMapped = this.toneMapped, value2.name = this.name, this.color && this.color.isColor && (value2.color = this.color.getHex()), this.roughness !== void 0 && (value2.roughness = this.roughness), this.metalness !== void 0 && (value2.metalness = this.metalness), this.sheen !== void 0 && (value2.sheen = this.sheen), this.sheenColor && this.sheenColor.isColor && (value2.sheenColor = this.sheenColor.getHex()), this.sheenRoughness !== void 0 && (value2.sheenRoughness = this.sheenRoughness), this.emissive && this.emissive.isColor && (value2.emissive = this.emissive.getHex()), this.emissiveIntensity !== void 0 && (value2.emissiveIntensity = this.emissiveIntensity), this.specular && this.specular.isColor && (value2.specular = this.specular.getHex()), this.specularIntensity !== void 0 && (value2.specularIntensity = this.specularIntensity), this.specularColor && this.specularColor.isColor && (value2.specularColor = this.specularColor.getHex()), this.shininess !== void 0 && (value2.shininess = this.shininess), this.clearcoat !== void 0 && (value2.clearcoat = this.clearcoat), this.clearcoatRoughness !== void 0 && (value2.clearcoatRoughness = this.clearcoatRoughness), this.diffuseRoughness !== void 0 && (value2.diffuseRoughness = this.diffuseRoughness), this.diffuseRoughnessMap && this.diffuseRoughnessMap.isTexture && (value2.diffuseRoughnessMap = this.diffuseRoughnessMap.toJSON(arg).uuid), this.clearcoatMap && this.clearcoatMap.isTexture && (value2.clearcoatMap = this.clearcoatMap.toJSON(arg).uuid), this.clearcoatRoughnessMap && this.clearcoatRoughnessMap.isTexture && (value2.clearcoatRoughnessMap = this.clearcoatRoughnessMap.toJSON(arg).uuid), this.clearcoatNormalMap && this.clearcoatNormalMap.isTexture && (value2.clearcoatNormalMap = this.clearcoatNormalMap.toJSON(arg).uuid, value2.clearcoatNormalScale = this.clearcoatNormalScale.toArray()), this.sheenColorMap && this.sheenColorMap.isTexture && (value2.sheenColorMap = this.sheenColorMap.toJSON(arg).uuid), this.sheenRoughnessMap && this.sheenRoughnessMap.isTexture && (value2.sheenRoughnessMap = this.sheenRoughnessMap.toJSON(arg).uuid), this.dispersion !== void 0 && (value2.dispersion = this.dispersion), this.retroreflectivity !== void 0 && (value2.retroreflectivity = this.retroreflectivity), this.iridescence !== void 0 && (value2.iridescence = this.iridescence), this.iridescenceIOR !== void 0 && (value2.iridescenceIOR = this.iridescenceIOR), this.iridescenceThicknessMinimum !== void 0 && (value2.iridescenceThicknessMinimum = this.iridescenceThicknessMinimum), this.iridescenceThicknessMaximum !== void 0 && (value2.iridescenceThicknessMaximum = this.iridescenceThicknessMaximum), this.iridescenceMap && this.iridescenceMap.isTexture && (value2.iridescenceMap = this.iridescenceMap.toJSON(arg).uuid), this.iridescenceThicknessMap && this.iridescenceThicknessMap.isTexture && (value2.iridescenceThicknessMap = this.iridescenceThicknessMap.toJSON(arg).uuid), this.anisotropy !== void 0 && (value2.anisotropy = this.anisotropy), this.anisotropyRotation !== void 0 && (value2.anisotropyRotation = this.anisotropyRotation), this.anisotropyMap && this.anisotropyMap.isTexture && (value2.anisotropyMap = this.anisotropyMap.toJSON(arg).uuid), this.map && this.map.isTexture && (value2.map = this.map.toJSON(arg).uuid), this.matcap && this.matcap.isTexture && (value2.matcap = this.matcap.toJSON(arg).uuid), this.alphaMap && this.alphaMap.isTexture && (value2.alphaMap = this.alphaMap.toJSON(arg).uuid), this.lightMap && this.lightMap.isTexture && (value2.lightMap = this.lightMap.toJSON(arg).uuid, value2.lightMapIntensity = this.lightMapIntensity), this.aoMap && this.aoMap.isTexture && (value2.aoMap = this.aoMap.toJSON(arg).uuid, value2.aoMapIntensity = this.aoMapIntensity), this.bumpMap && this.bumpMap.isTexture && (value2.bumpMap = this.bumpMap.toJSON(arg).uuid, value2.bumpScale = this.bumpScale), this.normalMap && this.normalMap.isTexture && (value2.normalMap = this.normalMap.toJSON(arg).uuid, value2.normalMapType = this.normalMapType, value2.normalScale = this.normalScale.toArray()), this.displacementMap && this.displacementMap.isTexture && (value2.displacementMap = this.displacementMap.toJSON(arg).uuid, value2.displacementScale = this.displacementScale, value2.displacementBias = this.displacementBias), this.roughnessMap && this.roughnessMap.isTexture && (value2.roughnessMap = this.roughnessMap.toJSON(arg).uuid), this.metalnessMap && this.metalnessMap.isTexture && (value2.metalnessMap = this.metalnessMap.toJSON(arg).uuid), this.emissiveMap && this.emissiveMap.isTexture && (value2.emissiveMap = this.emissiveMap.toJSON(arg).uuid), this.specularMap && this.specularMap.isTexture && (value2.specularMap = this.specularMap.toJSON(arg).uuid), this.specularIntensityMap && this.specularIntensityMap.isTexture && (value2.specularIntensityMap = this.specularIntensityMap.toJSON(arg).uuid), this.specularColorMap && this.specularColorMap.isTexture && (value2.specularColorMap = this.specularColorMap.toJSON(arg).uuid), this.envMap && this.envMap.isTexture && (value2.envMap = this.envMap.toJSON(arg).uuid, this.combine !== void 0 && (value2.combine = this.combine)), this.envMapRotation !== void 0 && (value2.envMapRotation = this.envMapRotation.toArray()), this.envMapIntensity !== void 0 && (value2.envMapIntensity = this.envMapIntensity), this.reflectivity !== void 0 && (value2.reflectivity = this.reflectivity), this.refractionRatio !== void 0 && (value2.refractionRatio = this.refractionRatio), this.gradientMap && this.gradientMap.isTexture && (value2.gradientMap = this.gradientMap.toJSON(arg).uuid), this.transmission !== void 0 && (value2.transmission = this.transmission), this.transmissionMap && this.transmissionMap.isTexture && (value2.transmissionMap = this.transmissionMap.toJSON(arg).uuid), this.thickness !== void 0 && (value2.thickness = this.thickness), this.thicknessMap && this.thicknessMap.isTexture && (value2.thicknessMap = this.thicknessMap.toJSON(arg).uuid), this.attenuationDistance !== void 0 && (value2.attenuationDistance = this.attenuationDistance), this.attenuationColor !== void 0 && (value2.attenuationColor = this.attenuationColor.getHex()), this.size !== void 0 && (value2.size = this.size), this.sizeAttenuation !== void 0 && (value2.sizeAttenuation = this.sizeAttenuation), Array.isArray(this.clippingPlanes) && this.clippingPlanes.length > 0 && (value2.clippingPlanes = this.clippingPlanes.map(clippingPlane => clippingPlane.toJSON())), this.rotation !== void 0 && (value2.rotation = this.rotation), this.depthPacking !== void 0 && (value2.depthPacking = this.depthPacking), this.linewidth !== void 0 && (value2.linewidth = this.linewidth), this.linecap !== void 0 && (value2.linecap = this.linecap), this.linejoin !== void 0 && (value2.linejoin = this.linejoin), this.dashSize !== void 0 && (value2.dashSize = this.dashSize), this.gapSize !== void 0 && (value2.gapSize = this.gapSize), this.scale !== void 0 && (value2.scale = this.scale), this.wireframe !== void 0 && (value2.wireframe = this.wireframe), this.wireframeLinewidth !== void 0 && (value2.wireframeLinewidth = this.wireframeLinewidth), this.wireframeLinecap !== void 0 && (value2.wireframeLinecap = this.wireframeLinecap), this.wireframeLinejoin !== void 0 && (value2.wireframeLinejoin = this.wireframeLinejoin), this.flatShading !== void 0 && (value2.flatShading = this.flatShading), this.fog !== void 0 && (value2.fog = this.fog), Object.keys(this.userData).length > 0 && (value2.userData = this.userData);
    function fn(arg2) {
      const list = [];
      for (const value3 in arg2) {
        const value4 = arg2[value3];
        delete value4.metadata, list.push(value4);
      }
      return list;
    }
    if (value) {
      const textures = fn(arg.textures),
        images = fn(arg.images);
      textures.length > 0 && (value2.textures = textures), images.length > 0 && (value2.images = images);
    }
    return value2;
  }
  fromJSON(arg, arg2) {
    if (arg.uuid !== void 0 && (this.uuid = arg.uuid), arg.name !== void 0 && (this.name = arg.name), arg.color !== void 0 && this.color !== void 0 && this.color.setHex(arg.color), arg.roughness !== void 0 && (this.roughness = arg.roughness), arg.metalness !== void 0 && (this.metalness = arg.metalness), arg.sheen !== void 0 && (this.sheen = arg.sheen), arg.sheenColor !== void 0 && (this.sheenColor = new Class_Ae().setHex(arg.sheenColor)), arg.sheenRoughness !== void 0 && (this.sheenRoughness = arg.sheenRoughness), arg.emissive !== void 0 && this.emissive !== void 0 && this.emissive.setHex(arg.emissive), arg.specular !== void 0 && this.specular !== void 0 && this.specular.setHex(arg.specular), arg.specularIntensity !== void 0 && (this.specularIntensity = arg.specularIntensity), arg.specularColor !== void 0 && this.specularColor !== void 0 && this.specularColor.setHex(arg.specularColor), arg.shininess !== void 0 && (this.shininess = arg.shininess), arg.clearcoat !== void 0 && (this.clearcoat = arg.clearcoat), arg.clearcoatRoughness !== void 0 && (this.clearcoatRoughness = arg.clearcoatRoughness), arg.diffuseRoughness !== void 0 && (this.diffuseRoughness = arg.diffuseRoughness), arg.dispersion !== void 0 && (this.dispersion = arg.dispersion), arg.retroreflectivity !== void 0 && (this.retroreflectivity = arg.retroreflectivity), arg.iridescence !== void 0 && (this.iridescence = arg.iridescence), arg.iridescenceIOR !== void 0 && (this.iridescenceIOR = arg.iridescenceIOR), arg.iridescenceThicknessMinimum !== void 0 && (this.iridescenceThicknessMinimum = arg.iridescenceThicknessMinimum), arg.iridescenceThicknessMaximum !== void 0 && (this.iridescenceThicknessMaximum = arg.iridescenceThicknessMaximum), arg.iridescenceThicknessRange !== void 0 && (this.iridescenceThicknessMinimum = arg.iridescenceThicknessRange[0], this.iridescenceThicknessMaximum = arg.iridescenceThicknessRange[1]), arg.transmission !== void 0 && (this.transmission = arg.transmission), arg.thickness !== void 0 && (this.thickness = arg.thickness), arg.attenuationDistance !== void 0 && (this.attenuationDistance = arg.attenuationDistance), arg.attenuationColor !== void 0 && this.attenuationColor !== void 0 && this.attenuationColor.setHex(arg.attenuationColor), arg.anisotropy !== void 0 && (this.anisotropy = arg.anisotropy), arg.anisotropyRotation !== void 0 && (this.anisotropyRotation = arg.anisotropyRotation), arg.fog !== void 0 && (this.fog = arg.fog), arg.flatShading !== void 0 && (this.flatShading = arg.flatShading), arg.blending !== void 0 && (this.blending = arg.blending), arg.combine !== void 0 && (this.combine = arg.combine), arg.side !== void 0 && (this.side = arg.side), arg.shadowSide !== void 0 && (this.shadowSide = arg.shadowSide), arg.opacity !== void 0 && (this.opacity = arg.opacity), arg.transparent !== void 0 && (this.transparent = arg.transparent), arg.alphaTest !== void 0 && (this.alphaTest = arg.alphaTest), arg.alphaHash !== void 0 && (this.alphaHash = arg.alphaHash), arg.depthFunc !== void 0 && (this.depthFunc = arg.depthFunc), arg.depthTest !== void 0 && (this.depthTest = arg.depthTest), arg.depthWrite !== void 0 && (this.depthWrite = arg.depthWrite), arg.colorWrite !== void 0 && (this.colorWrite = arg.colorWrite), arg.clippingPlanes !== void 0 && (this.clippingPlanes = arg.clippingPlanes.map(clippingPlane => new Class_ai().fromJSON(clippingPlane))), arg.clipIntersection !== void 0 && (this.clipIntersection = arg.clipIntersection), arg.clipShadows !== void 0 && (this.clipShadows = arg.clipShadows), arg.depthPacking !== void 0 && (this.depthPacking = arg.depthPacking), arg.blendSrc !== void 0 && (this.blendSrc = arg.blendSrc), arg.blendDst !== void 0 && (this.blendDst = arg.blendDst), arg.blendEquation !== void 0 && (this.blendEquation = arg.blendEquation), arg.blendSrcAlpha !== void 0 && (this.blendSrcAlpha = arg.blendSrcAlpha), arg.blendDstAlpha !== void 0 && (this.blendDstAlpha = arg.blendDstAlpha), arg.blendEquationAlpha !== void 0 && (this.blendEquationAlpha = arg.blendEquationAlpha), arg.blendColor !== void 0 && this.blendColor !== void 0 && this.blendColor.setHex(arg.blendColor), arg.blendAlpha !== void 0 && (this.blendAlpha = arg.blendAlpha), arg.stencilWriteMask !== void 0 && (this.stencilWriteMask = arg.stencilWriteMask), arg.stencilFunc !== void 0 && (this.stencilFunc = arg.stencilFunc), arg.stencilRef !== void 0 && (this.stencilRef = arg.stencilRef), arg.stencilFuncMask !== void 0 && (this.stencilFuncMask = arg.stencilFuncMask), arg.stencilFail !== void 0 && (this.stencilFail = arg.stencilFail), arg.stencilZFail !== void 0 && (this.stencilZFail = arg.stencilZFail), arg.stencilZPass !== void 0 && (this.stencilZPass = arg.stencilZPass), arg.stencilWrite !== void 0 && (this.stencilWrite = arg.stencilWrite), arg.wireframe !== void 0 && (this.wireframe = arg.wireframe), arg.wireframeLinewidth !== void 0 && (this.wireframeLinewidth = arg.wireframeLinewidth), arg.wireframeLinecap !== void 0 && (this.wireframeLinecap = arg.wireframeLinecap), arg.wireframeLinejoin !== void 0 && (this.wireframeLinejoin = arg.wireframeLinejoin), arg.rotation !== void 0 && (this.rotation = arg.rotation), arg.linewidth !== void 0 && (this.linewidth = arg.linewidth), arg.linecap !== void 0 && (this.linecap = arg.linecap), arg.linejoin !== void 0 && (this.linejoin = arg.linejoin), arg.dashSize !== void 0 && (this.dashSize = arg.dashSize), arg.gapSize !== void 0 && (this.gapSize = arg.gapSize), arg.scale !== void 0 && (this.scale = arg.scale), arg.polygonOffset !== void 0 && (this.polygonOffset = arg.polygonOffset), arg.polygonOffsetFactor !== void 0 && (this.polygonOffsetFactor = arg.polygonOffsetFactor), arg.polygonOffsetUnits !== void 0 && (this.polygonOffsetUnits = arg.polygonOffsetUnits), arg.dithering !== void 0 && (this.dithering = arg.dithering), arg.alphaToCoverage !== void 0 && (this.alphaToCoverage = arg.alphaToCoverage), arg.premultipliedAlpha !== void 0 && (this.premultipliedAlpha = arg.premultipliedAlpha), arg.forceSinglePass !== void 0 && (this.forceSinglePass = arg.forceSinglePass), arg.allowOverride !== void 0 && (this.allowOverride = arg.allowOverride), arg.visible !== void 0 && (this.visible = arg.visible), arg.toneMapped !== void 0 && (this.toneMapped = arg.toneMapped), arg.userData !== void 0 && (this.userData = arg.userData), arg.vertexColors !== void 0 && (typeof arg.vertexColors == "number" ? this.vertexColors = arg.vertexColors > 0 : this.vertexColors = arg.vertexColors), arg.size !== void 0 && (this.size = arg.size), arg.sizeAttenuation !== void 0 && (this.sizeAttenuation = arg.sizeAttenuation), arg.map !== void 0 && (this.map = arg2[arg.map] || null), arg.matcap !== void 0 && (this.matcap = arg2[arg.matcap] || null), arg.alphaMap !== void 0 && (this.alphaMap = arg2[arg.alphaMap] || null), arg.bumpMap !== void 0 && (this.bumpMap = arg2[arg.bumpMap] || null), arg.bumpScale !== void 0 && (this.bumpScale = arg.bumpScale), arg.normalMap !== void 0 && (this.normalMap = arg2[arg.normalMap] || null), arg.normalMapType !== void 0 && (this.normalMapType = arg.normalMapType), arg.normalScale !== void 0) {
      let normalScale = arg.normalScale;
      Array.isArray(normalScale) === !1 && (normalScale = [normalScale, normalScale]), this.normalScale = new Class_Dl().fromArray(normalScale);
    }
    return arg.displacementMap !== void 0 && (this.displacementMap = arg2[arg.displacementMap] || null), arg.displacementScale !== void 0 && (this.displacementScale = arg.displacementScale), arg.displacementBias !== void 0 && (this.displacementBias = arg.displacementBias), arg.roughnessMap !== void 0 && (this.roughnessMap = arg2[arg.roughnessMap] || null), arg.metalnessMap !== void 0 && (this.metalnessMap = arg2[arg.metalnessMap] || null), arg.emissiveMap !== void 0 && (this.emissiveMap = arg2[arg.emissiveMap] || null), arg.emissiveIntensity !== void 0 && (this.emissiveIntensity = arg.emissiveIntensity), arg.specularMap !== void 0 && (this.specularMap = arg2[arg.specularMap] || null), arg.specularIntensityMap !== void 0 && (this.specularIntensityMap = arg2[arg.specularIntensityMap] || null), arg.specularColorMap !== void 0 && (this.specularColorMap = arg2[arg.specularColorMap] || null), arg.envMap !== void 0 && (this.envMap = arg2[arg.envMap] || null), arg.envMapRotation !== void 0 && this.envMapRotation.fromArray(arg.envMapRotation), arg.envMapIntensity !== void 0 && (this.envMapIntensity = arg.envMapIntensity), arg.reflectivity !== void 0 && (this.reflectivity = arg.reflectivity), arg.refractionRatio !== void 0 && (this.refractionRatio = arg.refractionRatio), arg.lightMap !== void 0 && (this.lightMap = arg2[arg.lightMap] || null), arg.lightMapIntensity !== void 0 && (this.lightMapIntensity = arg.lightMapIntensity), arg.aoMap !== void 0 && (this.aoMap = arg2[arg.aoMap] || null), arg.aoMapIntensity !== void 0 && (this.aoMapIntensity = arg.aoMapIntensity), arg.gradientMap !== void 0 && (this.gradientMap = arg2[arg.gradientMap] || null), arg.clearcoatMap !== void 0 && (this.clearcoatMap = arg2[arg.clearcoatMap] || null), arg.clearcoatRoughnessMap !== void 0 && (this.clearcoatRoughnessMap = arg2[arg.clearcoatRoughnessMap] || null), arg.clearcoatNormalMap !== void 0 && (this.clearcoatNormalMap = arg2[arg.clearcoatNormalMap] || null), arg.clearcoatNormalScale !== void 0 && (this.clearcoatNormalScale = new Class_Dl().fromArray(arg.clearcoatNormalScale)), arg.diffuseRoughnessMap !== void 0 && (this.diffuseRoughnessMap = arg2[arg.diffuseRoughnessMap] || null), arg.iridescenceMap !== void 0 && (this.iridescenceMap = arg2[arg.iridescenceMap] || null), arg.iridescenceThicknessMap !== void 0 && (this.iridescenceThicknessMap = arg2[arg.iridescenceThicknessMap] || null), arg.transmissionMap !== void 0 && (this.transmissionMap = arg2[arg.transmissionMap] || null), arg.thicknessMap !== void 0 && (this.thicknessMap = arg2[arg.thicknessMap] || null), arg.anisotropyMap !== void 0 && (this.anisotropyMap = arg2[arg.anisotropyMap] || null), arg.sheenColorMap !== void 0 && (this.sheenColorMap = arg2[arg.sheenColorMap] || null), arg.sheenRoughnessMap !== void 0 && (this.sheenRoughnessMap = arg2[arg.sheenRoughnessMap] || null), this;
  }
  clone() {
    return new this.constructor().copy(this);
  }
  copy(arg) {
    this.name = arg.name, this.blending = arg.blending, this.side = arg.side, this.vertexColors = arg.vertexColors, this.opacity = arg.opacity, this.transparent = arg.transparent, this.blendSrc = arg.blendSrc, this.blendDst = arg.blendDst, this.blendEquation = arg.blendEquation, this.blendSrcAlpha = arg.blendSrcAlpha, this.blendDstAlpha = arg.blendDstAlpha, this.blendEquationAlpha = arg.blendEquationAlpha, this.blendColor.copy(arg.blendColor), this.blendAlpha = arg.blendAlpha, this.depthFunc = arg.depthFunc, this.depthTest = arg.depthTest, this.depthWrite = arg.depthWrite, this.stencilWriteMask = arg.stencilWriteMask, this.stencilFunc = arg.stencilFunc, this.stencilRef = arg.stencilRef, this.stencilFuncMask = arg.stencilFuncMask, this.stencilFail = arg.stencilFail, this.stencilZFail = arg.stencilZFail, this.stencilZPass = arg.stencilZPass, this.stencilWrite = arg.stencilWrite;
    const clippingPlanes = arg.clippingPlanes;
    let clippingPlanes2 = null;
    if (clippingPlanes !== null) {
      const length = clippingPlanes.length;
      clippingPlanes2 = new Array(length);
      for (let count = 0; count !== length; ++count) clippingPlanes2[count] = clippingPlanes[count].clone();
    }
    return this.clippingPlanes = clippingPlanes2, this.clipIntersection = arg.clipIntersection, this.clipShadows = arg.clipShadows, this.shadowSide = arg.shadowSide, this.colorWrite = arg.colorWrite, this.precision = arg.precision, this.polygonOffset = arg.polygonOffset, this.polygonOffsetFactor = arg.polygonOffsetFactor, this.polygonOffsetUnits = arg.polygonOffsetUnits, this.dithering = arg.dithering, this.alphaTest = arg.alphaTest, this.alphaHash = arg.alphaHash, this.alphaToCoverage = arg.alphaToCoverage, this.premultipliedAlpha = arg.premultipliedAlpha, this.forceSinglePass = arg.forceSinglePass, this.allowOverride = arg.allowOverride, this.visible = arg.visible, this.toneMapped = arg.toneMapped, this.userData = JSON.parse(JSON.stringify(arg.userData)), this;
  }
  dispose() {
    this.dispatchEvent({
      type: "dispose"
    });
  }
  set needsUpdate(arg) {
    arg === !0 && this.version++;
  }
}

export class Class_Ld extends Class_xn {
  constructor(arg) {
    super(), this.isSpriteMaterial = !0, this.type = "SpriteMaterial", this.color = new Class_Ae(16777215), this.map = null, this.alphaMap = null, this.rotation = 0, this.sizeAttenuation = !0, this.transparent = !0, this.fog = !0, this.setValues(arg);
  }
  copy(arg) {
    return super.copy(arg), this.color.copy(arg.color), this.map = arg.map, this.alphaMap = arg.alphaMap, this.rotation = arg.rotation, this.sizeAttenuation = arg.sizeAttenuation, this.fog = arg.fog, this;
  }
}

let const_zi;

const const_Ss2 = new Class_Ul();

const const_Hi = new Class_Ul();

const const_Gi = new Class_Ul();

const const_Vi2 = new Class_Dl();

const const_ys = new Class_Dl();

const const_Id2 = new Class_ia();

const const_dr = new Class_Ul();

const const_bs = new Class_Ul();

const const_hr2 = new Class_Ul();

const const_Ic = new Class_Dl();

const const_Ba2 = new Class_Dl();

const const_Nc = new Class_Dl();

export class Class_nm extends Class_ct {
  constructor(material = new Class_Ld()) {
    if (super(), this.isSprite = !0, this.type = "Sprite", const_zi === void 0) {
      const_zi = new Class_Ht();
      const float32Array4 = new Float32Array([-.5, -.5, 0, 0, 0, .5, -.5, 0, 1, 0, .5, .5, 0, 1, 1, -.5, .5, 0, 0, 1]),
        value = new Class_Pd(float32Array4, 5);
      const_zi.setIndex([0, 1, 2, 0, 2, 3]), const_zi.setAttribute("position", new Class_qs(value, 3, 0, !1)), const_zi.setAttribute("uv", new Class_qs(value, 2, 3, !1));
    }
    this.geometry = const_zi, this.material = material, this.center = new Class_Dl(.5, .5), this.count = 1;
  }
  intersectsFrustum(arg) {
    return arg.intersectsSprite(this);
  }
  raycast(arg, arg2) {
    arg.camera === null && fn_Ne('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'), const_Hi.setFromMatrixScale(this.matrixWorld), const_Id2.copy(arg.camera.matrixWorld), this.modelViewMatrix.multiplyMatrices(arg.camera.matrixWorldInverse, this.matrixWorld), const_Gi.setFromMatrixPosition(this.modelViewMatrix), arg.camera.isPerspectiveCamera && this.material.sizeAttenuation === !1 && const_Hi.multiplyScalar(-const_Gi.z);
    const rotation = this.material.rotation;
    let value, value2;
    rotation !== 0 && (value2 = Math.cos(rotation), value = Math.sin(rotation));
    const center = this.center;
    fn_fr(const_dr.set(-.5, -.5, 0), const_Gi, center, const_Hi, value, value2), fn_fr(const_bs.set(.5, -.5, 0), const_Gi, center, const_Hi, value, value2), fn_fr(const_hr2.set(.5, .5, 0), const_Gi, center, const_Hi, value, value2), const_Ic.set(0, 0), const_Ba2.set(1, 0), const_Nc.set(1, 1);
    let value3 = arg.ray.intersectTriangle(const_dr, const_bs, const_hr2, !1, const_Ss2);
    if (value3 === null && (fn_fr(const_bs.set(-.5, .5, 0), const_Gi, center, const_Hi, value, value2), const_Ba2.set(0, 1), value3 = arg.ray.intersectTriangle(const_dr, const_hr2, const_bs, !1, const_Ss2), value3 === null)) return;
    const distance = arg.ray.origin.distanceTo(const_Ss2);
    distance < arg.near || distance > arg.far || arg2.push({
      distance,
      point: const_Ss2.clone(),
      uv: Class_ln.getInterpolation(const_Ss2, const_dr, const_bs, const_hr2, const_Ic, const_Ba2, const_Nc, new Class_Dl()),
      face: null,
      object: this
    });
  }
  copy(arg, arg2) {
    return super.copy(arg, arg2), arg.center !== void 0 && this.center.copy(arg.center), this.material = arg.material, this;
  }
  toJSON(arg) {
    const jSON = super.toJSON(arg);
    return jSON.object.center = this.center.toArray(), jSON;
  }
}

function fn_fr(arg, arg2, arg3, arg4, arg5, arg6) {
  const_Vi2.subVectors(arg, arg3).addScalar(.5).multiply(arg4), arg5 !== void 0 ? (const_ys.x = arg6 * const_Vi2.x - arg5 * const_Vi2.y, const_ys.y = arg5 * const_Vi2.x + arg6 * const_Vi2.y) : const_ys.copy(const_Vi2), arg.copy(arg2), arg.x += const_ys.x, arg.y += const_ys.y, arg.applyMatrix4(const_Id2);
}

const const_Gn = new Class_Ul();

const const_ka = new Class_Ul();

const const_pr = new Class_Ul();

const const_mr = new Class_Ul();

class Class_Qs2 {
  constructor(origin = new Class_Ul(), direction = new Class_Ul(0, 0, -1)) {
    this.origin = origin, this.direction = direction;
  }
  set(arg, arg2) {
    return this.origin.copy(arg), this.direction.copy(arg2), this;
  }
  copy(arg) {
    return this.origin.copy(arg.origin), this.direction.copy(arg.direction), this;
  }
  at(arg, arg2) {
    return arg2.copy(this.origin).addScaledVector(this.direction, arg);
  }
  lookAt(arg) {
    return this.direction.copy(arg).sub(this.origin).normalize(), this;
  }
  recast(arg) {
    return this.origin.copy(this.at(arg, const_Gn)), this;
  }
  closestPointToPoint(arg, arg2) {
    arg2.subVectors(arg, this.origin);
    const value = arg2.dot(this.direction);
    return value < 0 ? arg2.copy(this.origin) : arg2.copy(this.origin).addScaledVector(this.direction, value);
  }
  distanceToPoint(arg) {
    return Math.sqrt(this.distanceSqToPoint(arg));
  }
  distanceSqToPoint(arg) {
    const value = const_Gn.subVectors(arg, this.origin).dot(this.direction);
    return value < 0 ? this.origin.distanceToSquared(arg) : (const_Gn.copy(this.origin).addScaledVector(this.direction, value), const_Gn.distanceToSquared(arg));
  }
  distanceSqToSegment(arg, arg2, arg3, arg4) {
    const_ka.copy(arg).add(arg2).multiplyScalar(.5), const_pr.copy(arg2).sub(arg).normalize(), const_mr.copy(this.origin).sub(const_ka);
    const value = arg.distanceTo(arg2) * .5,
      value2 = -this.direction.dot(const_pr),
      value3 = const_mr.dot(this.direction),
      value4 = -const_mr.dot(const_pr),
      value5 = const_mr.lengthSq(),
      value6 = Math.abs(1 - value2 * value2);
    let value7, value8, value9, value10;
    if (value6 > 0) {
      if (value7 = value2 * value4 - value3, value8 = value2 * value3 - value4, value10 = value * value6, value7 >= 0) {
        if (value8 >= -value10) {
          if (value8 <= value10) {
            const value11 = 1 / value6;
            value7 *= value11, value8 *= value11, value9 = value7 * (value7 + value2 * value8 + 2 * value3) + value8 * (value2 * value7 + value8 + 2 * value4) + value5;
          } else value8 = value, value7 = Math.max(0, -(value2 * value8 + value3)), value9 = -value7 * value7 + value8 * (value8 + 2 * value4) + value5;
        } else value8 = -value, value7 = Math.max(0, -(value2 * value8 + value3)), value9 = -value7 * value7 + value8 * (value8 + 2 * value4) + value5;
      } else value8 <= -value10 ? (value7 = Math.max(0, -(-value2 * value + value3)), value8 = value7 > 0 ? -value : Math.min(Math.max(-value, -value4), value), value9 = -value7 * value7 + value8 * (value8 + 2 * value4) + value5) : value8 <= value10 ? (value7 = 0, value8 = Math.min(Math.max(-value, -value4), value), value9 = value8 * (value8 + 2 * value4) + value5) : (value7 = Math.max(0, -(value2 * value + value3)), value8 = value7 > 0 ? value : Math.min(Math.max(-value, -value4), value), value9 = -value7 * value7 + value8 * (value8 + 2 * value4) + value5);
    } else value8 = value2 > 0 ? -value : value, value7 = Math.max(0, -(value2 * value8 + value3)), value9 = -value7 * value7 + value8 * (value8 + 2 * value4) + value5;
    return arg3 && arg3.copy(this.origin).addScaledVector(this.direction, value7), arg4 && arg4.copy(const_ka).addScaledVector(const_pr, value8), value9;
  }
  intersectSphere(arg, arg2) {
    if (arg.radius < 0) return null;
    const_Gn.subVectors(arg.center, this.origin);
    const value = const_Gn.dot(this.direction),
      value2 = const_Gn.dot(const_Gn) - value * value,
      value3 = arg.radius * arg.radius;
    if (value2 > value3) return null;
    const value4 = Math.sqrt(value3 - value2),
      value5 = value - value4,
      value6 = value + value4;
    return value6 < 0 ? null : value5 < 0 ? this.at(value6, arg2) : this.at(value5, arg2);
  }
  intersectsSphere(arg) {
    return arg.radius < 0 ? !1 : this.distanceSqToPoint(arg.center) <= arg.radius * arg.radius;
  }
  distanceToPlane(arg) {
    const value = arg.normal.dot(this.direction);
    if (value === 0) return arg.distanceToPoint(this.origin) === 0 ? 0 : null;
    const value2 = -(this.origin.dot(arg.normal) + arg.constant) / value;
    return value2 >= 0 ? value2 : null;
  }
  intersectPlane(arg, arg2) {
    const value = this.distanceToPlane(arg);
    return value === null ? null : this.at(value, arg2);
  }
  intersectsPlane(arg) {
    const value = arg.distanceToPoint(this.origin);
    return value === 0 || arg.normal.dot(this.direction) * value < 0;
  }
  intersectBox(arg, arg2) {
    let value, value2, value3, value4, value5, value6;
    const value7 = 1 / this.direction.x,
      value8 = 1 / this.direction.y,
      value9 = 1 / this.direction.z,
      origin = this.origin;
    return value7 >= 0 ? (value = (arg.min.x - origin.x) * value7, value2 = (arg.max.x - origin.x) * value7) : (value = (arg.max.x - origin.x) * value7, value2 = (arg.min.x - origin.x) * value7), value8 >= 0 ? (value3 = (arg.min.y - origin.y) * value8, value4 = (arg.max.y - origin.y) * value8) : (value3 = (arg.max.y - origin.y) * value8, value4 = (arg.min.y - origin.y) * value8), value > value4 || value3 > value2 || ((value3 > value || isNaN(value)) && (value = value3), (value4 < value2 || isNaN(value2)) && (value2 = value4), value9 >= 0 ? (value5 = (arg.min.z - origin.z) * value9, value6 = (arg.max.z - origin.z) * value9) : (value5 = (arg.max.z - origin.z) * value9, value6 = (arg.min.z - origin.z) * value9), value > value6 || value5 > value2) || ((value5 > value || value !== value) && (value = value5), (value6 < value2 || value2 !== value2) && (value2 = value6), value2 < 0) ? null : this.at(value >= 0 ? value : value2, arg2);
  }
  intersectsBox(arg) {
    return this.intersectBox(arg, const_Gn) !== null;
  }
  intersectTriangle(arg, arg2, arg3, arg4, arg5) {
    const origin = this.origin,
      direction = this.direction,
      value = direction.x,
      value2 = direction.y,
      value3 = direction.z,
      value4 = arg.x - origin.x,
      value5 = arg.y - origin.y,
      value6 = arg.z - origin.z,
      value7 = arg2.x - origin.x,
      value8 = arg2.y - origin.y,
      value9 = arg2.z - origin.z,
      value10 = arg3.x - origin.x,
      value11 = arg3.y - origin.y,
      value12 = arg3.z - origin.z,
      value13 = Math.abs(value),
      value14 = Math.abs(value2),
      value15 = Math.abs(value3);
    let value16, value17, value18, value19, value20, value21, value22, value23, value24, value25, value26, value27;
    if (value13 >= value14 && value13 >= value15 ? (value18 = value, value21 = value4, value24 = value7, value27 = value10, value >= 0 ? (value16 = value2, value17 = value3, value19 = value5, value20 = value6, value22 = value8, value23 = value9, value25 = value11, value26 = value12) : (value16 = value3, value17 = value2, value19 = value6, value20 = value5, value22 = value9, value23 = value8, value25 = value12, value26 = value11)) : value14 >= value15 ? (value18 = value2, value21 = value5, value24 = value8, value27 = value11, value2 >= 0 ? (value16 = value3, value17 = value, value19 = value6, value20 = value4, value22 = value9, value23 = value7, value25 = value12, value26 = value10) : (value16 = value, value17 = value3, value19 = value4, value20 = value6, value22 = value7, value23 = value9, value25 = value10, value26 = value12)) : (value18 = value3, value21 = value6, value24 = value9, value27 = value12, value3 >= 0 ? (value16 = value, value17 = value2, value19 = value4, value20 = value5, value22 = value7, value23 = value8, value25 = value10, value26 = value11) : (value16 = value2, value17 = value, value19 = value5, value20 = value4, value22 = value8, value23 = value7, value25 = value11, value26 = value10)), value18 === 0) return null;
    const value28 = value16 / value18,
      value29 = value17 / value18,
      value30 = 1 / value18,
      value31 = value19 - value28 * value21,
      value32 = value20 - value29 * value21,
      value33 = value22 - value28 * value24,
      value34 = value23 - value29 * value24,
      value35 = value25 - value28 * value27,
      value36 = value26 - value29 * value27,
      value37 = value35 * value34 - value36 * value33,
      value38 = value31 * value36 - value32 * value35,
      value39 = value33 * value32 - value34 * value31;
    if (arg4) {
      if (value37 < 0 || value38 < 0 || value39 < 0) return null;
    } else if ((value37 < 0 || value38 < 0 || value39 < 0) && (value37 > 0 || value38 > 0 || value39 > 0)) return null;
    const value40 = value37 + value38 + value39;
    if (value40 === 0) return null;
    const value41 = value30 * (value37 * value21 + value38 * value24 + value39 * value27);
    return (value40 > 0 ? value41 < 0 : value41 > 0) ? null : this.at(value41 / value40, arg5);
  }
  applyMatrix4(arg) {
    return this.origin.applyMatrix4(arg), this.direction.transformDirection(arg), this;
  }
  equals(arg) {
    return arg.origin.equals(this.origin) && arg.direction.equals(this.direction);
  }
  clone() {
    return new this.constructor().copy(this);
  }
}

export class Class_ui extends Class_xn {
  constructor(arg) {
    super(), this.isMeshBasicMaterial = !0, this.type = "MeshBasicMaterial", this.color = new Class_Ae(16777215), this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.specularMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new Class_Sn(), this.combine = const_id, this.reflectivity = 1, this.refractionRatio = .98, this.wireframe = !1, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.fog = !0, this.setValues(arg);
  }
  copy(arg) {
    return super.copy(arg), this.color.copy(arg.color), this.map = arg.map, this.lightMap = arg.lightMap, this.lightMapIntensity = arg.lightMapIntensity, this.aoMap = arg.aoMap, this.aoMapIntensity = arg.aoMapIntensity, this.specularMap = arg.specularMap, this.alphaMap = arg.alphaMap, this.envMap = arg.envMap, this.envMapRotation.copy(arg.envMapRotation), this.combine = arg.combine, this.reflectivity = arg.reflectivity, this.refractionRatio = arg.refractionRatio, this.wireframe = arg.wireframe, this.wireframeLinewidth = arg.wireframeLinewidth, this.wireframeLinecap = arg.wireframeLinecap, this.wireframeLinejoin = arg.wireframeLinejoin, this.fog = arg.fog, this;
  }
}

const const_Dc2 = new Class_ia();

const const_Si = new Class_Qs2();

const const_gr2 = new Class_Fn();

const const_Uc2 = new Class_Ul();

const const__r = new Class_Ul();

const const_xr = new Class_Ul();

const const_vr = new Class_Ul();

const const_za = new Class_Ul();

const const_Mr2 = new Class_Ul();

const const_Fc2 = new Class_Ul();

const const_Sr3 = new Class_Ul();

export class Class_Pt extends Class_ct {
  constructor(geometry = new Class_Ht(), material = new Class_ui()) {
    super(), this.isMesh = !0, this.type = "Mesh", this.geometry = geometry, this.material = material, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.count = 1, this.updateMorphTargets();
  }
  copy(arg, arg2) {
    return super.copy(arg, arg2), arg.morphTargetInfluences !== void 0 ? this.morphTargetInfluences = arg.morphTargetInfluences.slice() : this.morphTargetInfluences = void 0, arg.morphTargetDictionary !== void 0 ? this.morphTargetDictionary = Object.assign({}, arg.morphTargetDictionary) : this.morphTargetDictionary = void 0, this.material = Array.isArray(arg.material) ? arg.material.slice() : arg.material, this.geometry = arg.geometry, this;
  }
  updateMorphTargets() {
    const morphAttributes = this.geometry.morphAttributes,
      value = Object.keys(morphAttributes);
    if (value.length > 0) {
      const value2 = morphAttributes[value[0]];
      if (value2 !== void 0) {
        this.morphTargetInfluences = [], this.morphTargetDictionary = {};
        for (let count = 0, length = value2.length; count < length; count++) {
          const name = value2[count].name || String(count);
          this.morphTargetInfluences.push(0), this.morphTargetDictionary[name] = count;
        }
      }
    }
  }
  getVertexPosition(arg, arg2) {
    const geometry = this.geometry,
      position = geometry.attributes.position,
      position2 = geometry.morphAttributes.position,
      morphTargetsRelative = geometry.morphTargetsRelative;
    arg2.fromBufferAttribute(position, arg);
    const morphTargetInfluences = this.morphTargetInfluences;
    if (position2 && morphTargetInfluences) {
      const_Mr2.set(0, 0, 0);
      for (let count = 0, length = position2.length; count < length; count++) {
        const value = morphTargetInfluences[count],
          value2 = position2[count];
        value !== 0 && (const_za.fromBufferAttribute(value2, arg), morphTargetsRelative ? const_Mr2.addScaledVector(const_za, value) : const_Mr2.addScaledVector(const_za.sub(arg2), value));
      }
      arg2.add(const_Mr2);
    }
    return arg2;
  }
  intersectsFrustum(arg) {
    return arg.intersectsObject(this);
  }
  raycast(arg, arg2) {
    const geometry = this.geometry,
      material = this.material,
      matrixWorld = this.matrixWorld;
    material !== void 0 && (geometry.boundingSphere === null && geometry.computeBoundingSphere(), const_gr2.copy(geometry.boundingSphere), const_gr2.applyMatrix4(matrixWorld), const_Si.copy(arg.ray).recast(arg.near), !(const_gr2.containsPoint(const_Si.origin) === !1 && (const_Si.intersectSphere(const_gr2, const_Uc2) === null || const_Si.origin.distanceToSquared(const_Uc2) > (arg.far - arg.near) ** 2)) && (const_Dc2.copy(matrixWorld).invert(), const_Si.copy(arg.ray).applyMatrix4(const_Dc2), !(geometry.boundingBox !== null && const_Si.intersectsBox(geometry.boundingBox) === !1) && this._computeIntersections(arg, arg2, const_Si)));
  }
  _computeIntersections(arg, arg2, arg3) {
    let value;
    const geometry = this.geometry,
      material = this.material,
      index = geometry.index,
      position = geometry.attributes.position,
      uv = geometry.attributes.uv,
      uv1 = geometry.attributes.uv1,
      normal = geometry.attributes.normal,
      groups = geometry.groups,
      drawRange = geometry.drawRange;
    if (index !== null) {
      if (Array.isArray(material)) for (let count = 0, length = groups.length; count < length; count++) {
        const value2 = groups[count],
          value3 = material[value2.materialIndex],
          value4 = Math.max(value2.start, drawRange.start),
          value5 = Math.min(index.count, Math.min(value2.start + value2.count, drawRange.start + drawRange.count));
        for (let value6 = value4, value7 = value5; value6 < value7; value6 += 3) {
          const value8 = index.getX(value6),
            value9 = index.getX(value6 + 1),
            value10 = index.getX(value6 + 2);
          value = fn_yr(this, value3, arg, arg3, uv, uv1, normal, value8, value9, value10), value && (value.faceIndex = Math.floor(value6 / 3), value.face.materialIndex = value2.materialIndex, arg2.push(value));
        }
      } else {
        const value2 = Math.max(0, drawRange.start),
          value3 = Math.min(index.count, drawRange.start + drawRange.count);
        for (let value4 = value2, value5 = value3; value4 < value5; value4 += 3) {
          const value6 = index.getX(value4),
            value7 = index.getX(value4 + 1),
            value8 = index.getX(value4 + 2);
          value = fn_yr(this, material, arg, arg3, uv, uv1, normal, value6, value7, value8), value && (value.faceIndex = Math.floor(value4 / 3), arg2.push(value));
        }
      }
    } else if (position !== void 0) if (Array.isArray(material)) for (let count = 0, length = groups.length; count < length; count++) {
      const value2 = groups[count],
        value3 = material[value2.materialIndex],
        value4 = Math.max(value2.start, drawRange.start),
        value5 = Math.min(position.count, Math.min(value2.start + value2.count, drawRange.start + drawRange.count));
      for (let value6 = value4, value7 = value5; value6 < value7; value6 += 3) {
        const value8 = value6,
          value9 = value6 + 1,
          value10 = value6 + 2;
        value = fn_yr(this, value3, arg, arg3, uv, uv1, normal, value8, value9, value10), value && (value.faceIndex = Math.floor(value6 / 3), value.face.materialIndex = value2.materialIndex, arg2.push(value));
      }
    } else {
      const value2 = Math.max(0, drawRange.start),
        value3 = Math.min(position.count, drawRange.start + drawRange.count);
      for (let value4 = value2, value5 = value3; value4 < value5; value4 += 3) {
        const value6 = value4,
          value7 = value4 + 1,
          value8 = value4 + 2;
        value = fn_yr(this, material, arg, arg3, uv, uv1, normal, value6, value7, value8), value && (value.faceIndex = Math.floor(value4 / 3), arg2.push(value));
      }
    }
  }
}

function fn_im(object, arg, arg2, arg3, arg4, arg5, arg6, arg7) {
  let value;
  if (arg.side === side2 ? value = arg3.intersectTriangle(arg6, arg5, arg4, !0, arg7) : value = arg3.intersectTriangle(arg4, arg5, arg6, arg.side === side, arg7), value === null) return null;
  const_Sr3.copy(arg7), const_Sr3.applyMatrix4(object.matrixWorld);
  const distance = arg2.ray.origin.distanceTo(const_Sr3);
  return distance < arg2.near || distance > arg2.far ? null : {
    distance,
    point: const_Sr3.clone(),
    object
  };
}

function fn_yr(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10) {
  arg.getVertexPosition(arg8, const__r), arg.getVertexPosition(arg9, const_xr), arg.getVertexPosition(arg10, const_vr);
  const value = fn_im(arg, arg2, arg3, arg4, const__r, const_xr, const_vr, const_Fc2);
  if (value) {
    const barycoord = new Class_Ul();
    Class_ln.getBarycoord(const_Fc2, const__r, const_xr, const_vr, barycoord), arg5 && (value.uv = Class_ln.getInterpolatedAttribute(arg5, arg8, arg9, arg10, barycoord, new Class_Dl())), arg6 && (value.uv1 = Class_ln.getInterpolatedAttribute(arg6, arg8, arg9, arg10, barycoord, new Class_Dl())), arg7 && (value.normal = Class_ln.getInterpolatedAttribute(arg7, arg8, arg9, arg10, barycoord, new Class_Ul()), value.normal.dot(arg4.direction) > 0 && value.normal.multiplyScalar(-1));
    const face = {
      a: arg8,
      b: arg9,
      c: arg10,
      normal: new Class_Ul(),
      materialIndex: 0
    };
    Class_ln.getNormal(const__r, const_xr, const_vr, face.normal), value.face = face, value.barycoord = barycoord;
  }
  return value;
}

const const_Es = new Class_Ol();

const const_Oc = new Class_Ol();

const const_Bc2 = new Class_Ol();

const const_sm = new Class_Ol();

const const_kc = new Class_ia();

const const_br2 = new Class_Ul();

const const_Ha = new Class_Fn();

const const_zc = new Class_ia();

const const_Ga = new Class_Qs2();

export class Class_rm extends Class_Pt {
  constructor(arg, arg2) {
    super(arg, arg2), this.isSkinnedMesh = !0, this.type = "SkinnedMesh", this.bindMode = attachedText, this.bindMatrix = new Class_ia(), this.bindMatrixInverse = new Class_ia(), this.boundingBox = null, this.boundingSphere = null;
  }
  computeBoundingBox() {
    const geometry = this.geometry;
    this.boundingBox === null && (this.boundingBox = new Class_Zn()), this.boundingBox.makeEmpty();
    const attribute = geometry.getAttribute("position");
    for (let count = 0; count < attribute.count; count++) this.getVertexPosition(count, const_br2), this.boundingBox.expandByPoint(const_br2);
  }
  computeBoundingSphere() {
    const geometry = this.geometry;
    this.boundingSphere === null && (this.boundingSphere = new Class_Fn()), this.boundingSphere.makeEmpty();
    const attribute = geometry.getAttribute("position");
    for (let count = 0; count < attribute.count; count++) this.getVertexPosition(count, const_br2), this.boundingSphere.expandByPoint(const_br2);
  }
  copy(arg, arg2) {
    return super.copy(arg, arg2), this.bindMode = arg.bindMode, this.bindMatrix.copy(arg.bindMatrix), this.bindMatrixInverse.copy(arg.bindMatrixInverse), this.skeleton = arg.skeleton, this.boundingBox = arg.boundingBox !== null ? arg.boundingBox.clone() : null, this.boundingSphere = arg.boundingSphere !== null ? arg.boundingSphere.clone() : null, this;
  }
  raycast(arg, arg2) {
    const material = this.material,
      matrixWorld = this.matrixWorld;
    material !== void 0 && (this.boundingSphere === null && this.computeBoundingSphere(), const_Ha.copy(this.boundingSphere), const_Ha.applyMatrix4(matrixWorld), arg.ray.intersectsSphere(const_Ha) !== !1 && (const_zc.copy(matrixWorld).invert(), const_Ga.copy(arg.ray).applyMatrix4(const_zc), !(this.boundingBox !== null && const_Ga.intersectsBox(this.boundingBox) === !1) && this._computeIntersections(arg, arg2, const_Ga)));
  }
  getVertexPosition(arg, arg2) {
    return super.getVertexPosition(arg, arg2), this.applyBoneTransform(arg, arg2), arg2;
  }
  bind(skeleton, matrixWorld) {
    this.skeleton = skeleton, matrixWorld === void 0 && (this.updateMatrixWorld(!0), this.skeleton.calculateInverses(), matrixWorld = this.matrixWorld), this.bindMatrix.copy(matrixWorld), this.bindMatrixInverse.copy(matrixWorld).invert();
  }
  pose() {
    this.skeleton.pose();
  }
  normalizeSkinWeights() {
    const value = new Class_Ol(),
      skinWeight = this.geometry.attributes.skinWeight;
    for (let count = 0, count2 = skinWeight.count; count < count2; count++) {
      value.fromBufferAttribute(skinWeight, count);
      const value2 = 1 / value.manhattanLength();
      value2 !== 1 / 0 ? value.multiplyScalar(value2) : value.set(1, 0, 0, 0), skinWeight.setXYZW(count, value.x, value.y, value.z, value.w);
    }
  }
  updateMatrixWorld(arg) {
    super.updateMatrixWorld(arg), this.bindMode === attachedText ? this.bindMatrixInverse.copy(this.matrixWorld).invert() : this.bindMode === detachedText ? this.bindMatrixInverse.copy(this.bindMatrix).invert() : fn_Re("SkinnedMesh: Unrecognized bindMode: " + this.bindMode);
  }
  applyBoneTransform(arg, arg2) {
    const skeleton = this.skeleton,
      geometry = this.geometry;
    const_Oc.fromBufferAttribute(geometry.attributes.skinIndex, arg), const_Bc2.fromBufferAttribute(geometry.attributes.skinWeight, arg), arg2.isVector4 ? (const_Es.copy(arg2), arg2.set(0, 0, 0, 0)) : (const_Es.set(arg2.x, arg2.y, arg2.z, 1), arg2.set(0, 0, 0)), const_Es.applyMatrix4(this.bindMatrix);
    for (let count = 0; count < 4; count++) {
      const component = const_Bc2.getComponent(count);
      if (component !== 0) {
        const component2 = const_Oc.getComponent(count);
        const_kc.multiplyMatrices(skeleton.bones[component2].matrixWorld, skeleton.boneInverses[component2]), arg2.addScaledVector(const_sm.copy(const_Es).applyMatrix4(const_kc), component);
      }
    }
    return arg2.isVector4 && (arg2.w = const_Es.w), arg2.applyMatrix4(this.bindMatrixInverse);
  }
}

export class Class_Nd extends Class_ct {
  constructor() {
    super(), this.isBone = !0, this.type = "Bone";
  }
}

class Class_yl extends Class_Mt {
  constructor(data = null, width = 1, height = 1, arg, arg2, arg3, arg4, arg5, arg6 = magFilter, arg7 = magFilter, arg8, arg9) {
    super(null, arg3, arg4, arg5, arg6, arg7, arg, arg2, arg8, arg9), this.isDataTexture = !0, this.image = {
      data,
      width,
      height
    }, this.generateMipmaps = !1, this.flipY = !1, this.unpackAlignment = 1;
  }
}

const const_Hc = new Class_ia();

const const_am = new Class_ia();

export class Class_bl {
  constructor(arg = [], boneInverses = []) {
    this.uuid = generateUUID(), this.bones = arg.slice(0), this.boneInverses = boneInverses, this.boneMatrices = null, this.previousBoneMatrices = null, this.boneTexture = null, this.previousBoneTexture = null, this.init();
  }
  init() {
    const bones = this.bones,
      boneInverses = this.boneInverses;
    if (this.boneMatrices = new Float32Array(bones.length * 16), boneInverses.length === 0) this.calculateInverses();else if (bones.length !== boneInverses.length) {
      fn_Re("Skeleton: Number of inverse bone matrices does not match amount of bones."), this.boneInverses = [];
      for (let count = 0, length = this.bones.length; count < length; count++) this.boneInverses.push(new Class_ia());
    }
  }
  calculateInverses() {
    this.boneInverses.length = 0;
    for (let count = 0, length = this.bones.length; count < length; count++) {
      const value = new Class_ia();
      this.bones[count] && value.copy(this.bones[count].matrixWorld).invert(), this.boneInverses.push(value);
    }
  }
  pose() {
    for (let count = 0, length = this.bones.length; count < length; count++) {
      const value = this.bones[count];
      value && value.matrixWorld.copy(this.boneInverses[count]).invert();
    }
    for (let count = 0, length = this.bones.length; count < length; count++) {
      const value = this.bones[count];
      value && (value.parent && value.parent.isBone ? (value.matrix.copy(value.parent.matrixWorld).invert(), value.matrix.multiply(value.matrixWorld)) : value.matrix.copy(value.matrixWorld), value.matrix.decompose(value.position, value.quaternion, value.scale));
    }
  }
  update() {
    const bones = this.bones,
      boneInverses = this.boneInverses,
      boneMatrices = this.boneMatrices,
      boneTexture = this.boneTexture;
    for (let count = 0, length = bones.length; count < length; count++) {
      const value = bones[count] ? bones[count].matrixWorld : const_am;
      const_Hc.multiplyMatrices(value, boneInverses[count]), const_Hc.toArray(boneMatrices, count * 16);
    }
    boneTexture !== null && (boneTexture.needsUpdate = !0);
  }
  clone() {
    return new Class_bl(this.bones, this.boneInverses);
  }
  computeBoneTexture() {
    let value = Math.sqrt(this.bones.length * 4);
    value = Math.ceil(value / 4) * 4, value = Math.max(value, 4);
    const float32Array4 = new Float32Array(value * value * 4);
    float32Array4.set(this.boneMatrices);
    const boneTexture = new Class_yl(float32Array4, value, value, format, const_cn);
    return boneTexture.needsUpdate = !0, this.boneMatrices = float32Array4, this.boneTexture = boneTexture, this;
  }
  getBoneByName(arg) {
    for (let count = 0, length = this.bones.length; count < length; count++) {
      const value = this.bones[count];
      if (value.name === arg) return value;
    }
  }
  dispose() {
    this.boneTexture !== null && (this.boneTexture.dispose(), this.boneTexture = null), this.previousBoneTexture !== null && (this.previousBoneTexture.dispose(), this.previousBoneTexture = null);
  }
  fromJSON(arg, arg2) {
    this.uuid = arg.uuid;
    for (let count = 0, length = arg.bones.length; count < length; count++) {
      const value = arg.bones[count];
      let value2 = arg2[value];
      value2 === void 0 && (fn_Re("Skeleton: No bone found with UUID:", value), value2 = new Class_Nd()), this.bones.push(value2), this.boneInverses.push(new Class_ia().fromArray(arg.boneInverses[count]));
    }
    return this.init(), this;
  }
  toJSON() {
    const value = {
      metadata: {
        version: 4.7,
        type: "Skeleton",
        generator: "Skeleton.toJSON"
      },
      bones: [],
      boneInverses: []
    };
    value.uuid = this.uuid;
    const bones = this.bones,
      boneInverses = this.boneInverses;
    for (let count = 0, length = bones.length; count < length; count++) {
      const value2 = bones[count];
      value.bones.push(value2.uuid);
      const value3 = boneInverses[count];
      value.boneInverses.push(value3.toArray());
    }
    return value;
  }
}

export class Class_Jr extends Class_un {
  constructor(arg, arg2, arg3, meshPerAttribute = 1) {
    super(arg, arg2, arg3), this.isInstancedBufferAttribute = !0, this.meshPerAttribute = meshPerAttribute;
  }
  copy(arg) {
    return super.copy(arg), this.meshPerAttribute = arg.meshPerAttribute, this;
  }
  toJSON() {
    const jSON = super.toJSON();
    return jSON.meshPerAttribute = this.meshPerAttribute, jSON.isInstancedBufferAttribute = !0, jSON;
  }
}

const const_Wi = new Class_ia();

const const_Gc2 = new Class_ia();

const const_Er = [];

const const_Vc2 = new Class_Zn();

const const_om = new Class_ia();

const const_Ts = new Class_Pt();

const const_As = new Class_Fn();

export class Class_lm extends Class_Pt {
  constructor(arg, arg2, count) {
    super(arg, arg2), this.isInstancedMesh = !0, this.instanceMatrix = new Class_Jr(new Float32Array(count * 16), 16), this.instanceColor = null, this.morphTexture = null, this.count = count, this.boundingBox = null, this.boundingSphere = null;
    for (let count2 = 0; count2 < count; count2++) this.setMatrixAt(count2, const_om);
  }
  computeBoundingBox() {
    const geometry = this.geometry,
      count = this.count;
    this.boundingBox === null && (this.boundingBox = new Class_Zn()), geometry.boundingBox === null && geometry.computeBoundingBox(), this.boundingBox.makeEmpty();
    for (let count2 = 0; count2 < count; count2++) this.getMatrixAt(count2, const_Wi), const_Vc2.copy(geometry.boundingBox).applyMatrix4(const_Wi), this.boundingBox.union(const_Vc2);
  }
  computeBoundingSphere() {
    const geometry = this.geometry,
      count = this.count;
    this.boundingSphere === null && (this.boundingSphere = new Class_Fn()), geometry.boundingSphere === null && geometry.computeBoundingSphere(), this.boundingSphere.makeEmpty();
    for (let count2 = 0; count2 < count; count2++) this.getMatrixAt(count2, const_Wi), const_As.copy(geometry.boundingSphere).applyMatrix4(const_Wi), this.boundingSphere.union(const_As);
  }
  copy(arg, arg2) {
    return super.copy(arg, arg2), this.instanceMatrix.copy(arg.instanceMatrix), this.morphTexture = arg.morphTexture !== null ? arg.morphTexture.clone() : null, this.instanceColor = arg.instanceColor !== null ? arg.instanceColor.clone() : null, this.count = arg.count, this.boundingBox = arg.boundingBox !== null ? arg.boundingBox.clone() : null, this.boundingSphere = arg.boundingSphere !== null ? arg.boundingSphere.clone() : null, this;
  }
  getColorAt(arg, arg2) {
    return this.instanceColor === null ? arg2.setRGB(1, 1, 1) : arg2.fromArray(this.instanceColor.array, arg * 3);
  }
  getMatrixAt(arg, arg2) {
    return arg2.fromArray(this.instanceMatrix.array, arg * 16);
  }
  getMorphAt(arg, arg2) {
    const morphTargetInfluences = arg2.morphTargetInfluences,
      data = this.morphTexture.source.data.data,
      value = morphTargetInfluences.length + 1,
      value2 = arg * value + 1;
    for (let count = 0; count < morphTargetInfluences.length; count++) morphTargetInfluences[count] = data[value2 + count];
  }
  raycast(arg, arg2) {
    const matrixWorld = this.matrixWorld,
      count = this.count;
    if (const_Ts.geometry = this.geometry, const_Ts.material = this.material, const_Ts.material !== void 0 && (this.boundingSphere === null && this.computeBoundingSphere(), const_As.copy(this.boundingSphere), const_As.applyMatrix4(matrixWorld), arg.ray.intersectsSphere(const_As) !== !1)) for (let instanceId = 0; instanceId < count; instanceId++) {
      this.getMatrixAt(instanceId, const_Wi), const_Gc2.multiplyMatrices(matrixWorld, const_Wi), const_Ts.matrixWorld = const_Gc2, const_Ts.raycast(arg, const_Er);
      for (let count2 = 0, length = const_Er.length; count2 < length; count2++) {
        const value = const_Er[count2];
        value.instanceId = instanceId, value.object = this, arg2.push(value);
      }
      const_Er.length = 0;
    }
  }
  setColorAt(arg, arg2) {
    return this.instanceColor === null && (this.instanceColor = new Class_Jr(new Float32Array(this.instanceMatrix.count * 3).fill(1), 3)), arg2.toArray(this.instanceColor.array, arg * 3), this;
  }
  setMatrixAt(arg, arg2) {
    return arg2.toArray(this.instanceMatrix.array, arg * 16), this;
  }
  setMorphAt(arg, arg2) {
    const morphTargetInfluences = arg2.morphTargetInfluences,
      value = morphTargetInfluences.length + 1;
    this.morphTexture === null && (this.morphTexture = new Class_yl(new Float32Array(value * this.count), value, this.count, const_fl, const_cn));
    const data = this.morphTexture.source.data.data;
    let count = 0;
    for (let count2 = 0; count2 < morphTargetInfluences.length; count2++) count += morphTargetInfluences[count2];
    const value2 = this.geometry.morphTargetsRelative ? 1 : 1 - count,
      value3 = value * arg;
    return data[value3] = value2, data.set(morphTargetInfluences, value3 + 1), this;
  }
  updateMorphTargets() {}
  dispose() {
    super.dispose(), this.instanceMatrix.dispose(), this.instanceColor !== null && this.instanceColor.dispose(), this.morphTexture !== null && (this.morphTexture.dispose(), this.morphTexture = null);
  }
}

const const_yi = new Class_Fn();

const const_cm = new Class_Dl(.5, .5);

const const_Tr = new Class_Ul();

class Class_Ss {
  constructor(arg = new Class_ai(), arg2 = new Class_ai(), arg3 = new Class_ai(), arg4 = new Class_ai(), arg5 = new Class_ai(), arg6 = new Class_ai()) {
    this.planes = [arg, arg2, arg3, arg4, arg5, arg6];
  }
  set(arg, arg2, arg3, arg4, arg5, arg6) {
    const planes = this.planes;
    return planes[0].copy(arg), planes[1].copy(arg2), planes[2].copy(arg3), planes[3].copy(arg4), planes[4].copy(arg5), planes[5].copy(arg6), this;
  }
  copy(arg) {
    const planes = this.planes;
    for (let count = 0; count < 6; count++) planes[count].copy(arg.planes[count]);
    return this;
  }
  setFromProjectionMatrix(arg, arg2 = coordinateSystem, arg3 = !1) {
    const planes = this.planes,
      elements = arg.elements,
      value = elements[0],
      value2 = elements[1],
      value3 = elements[2],
      value4 = elements[3],
      value5 = elements[4],
      value6 = elements[5],
      value7 = elements[6],
      value8 = elements[7],
      value9 = elements[8],
      value10 = elements[9],
      value11 = elements[10],
      value12 = elements[11],
      value13 = elements[12],
      value14 = elements[13],
      value15 = elements[14],
      value16 = elements[15];
    if (planes[0].setComponents(value4 - value, value8 - value5, value12 - value9, value16 - value13).normalize(), planes[1].setComponents(value4 + value, value8 + value5, value12 + value9, value16 + value13).normalize(), planes[2].setComponents(value4 + value2, value8 + value6, value12 + value10, value16 + value14).normalize(), planes[3].setComponents(value4 - value2, value8 - value6, value12 - value10, value16 - value14).normalize(), arg3) planes[4].setComponents(value3, value7, value11, value15).normalize(), planes[5].setComponents(value4 - value3, value8 - value7, value12 - value11, value16 - value15).normalize();else if (planes[4].setComponents(value4 - value3, value8 - value7, value12 - value11, value16 - value15).normalize(), arg2 === coordinateSystem) planes[5].setComponents(value4 + value3, value8 + value7, value12 + value11, value16 + value15).normalize();else if (arg2 === const_Xs) planes[5].setComponents(value3, value7, value11, value15).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: " + arg2);
    return this;
  }
  intersectsObject(arg) {
    if (arg.boundingSphere !== void 0) arg.boundingSphere === null && arg.computeBoundingSphere(), const_yi.copy(arg.boundingSphere).applyMatrix4(arg.matrixWorld);else {
      const geometry = arg.geometry;
      geometry.boundingSphere === null && geometry.computeBoundingSphere(), const_yi.copy(geometry.boundingSphere).applyMatrix4(arg.matrixWorld);
    }
    return this.intersectsSphere(const_yi);
  }
  intersectsSprite(arg) {
    const_yi.center.set(0, 0, 0);
    const value = const_cm.distanceTo(arg.center);
    return const_yi.radius = .7071067811865476 + value, const_yi.applyMatrix4(arg.matrixWorld), this.intersectsSphere(const_yi);
  }
  intersectsSphere(arg) {
    const planes = this.planes,
      center = arg.center,
      value = -arg.radius;
    for (let count = 0; count < 6; count++) if (planes[count].distanceToPoint(center) < value) return !1;
    return !0;
  }
  intersectsBox(arg) {
    const planes = this.planes;
    for (let count = 0; count < 6; count++) {
      const value = planes[count];
      if (const_Tr.x = value.normal.x > 0 ? arg.max.x : arg.min.x, const_Tr.y = value.normal.y > 0 ? arg.max.y : arg.min.y, const_Tr.z = value.normal.z > 0 ? arg.max.z : arg.min.z, value.distanceToPoint(const_Tr) < 0) return !1;
    }
    return !0;
  }
  containsPoint(arg) {
    const planes = this.planes;
    for (let count = 0; count < 6; count++) if (planes[count].distanceToPoint(arg) < 0) return !1;
    return !0;
  }
  clone() {
    return new this.constructor().copy(this);
  }
}

const const_Wc2 = new Class_ia();

class Class_El {
  constructor() {
    this.coordinateSystem = coordinateSystem, this._frustums = [], this._count = 0;
  }
  setFromArrayCamera(arg) {
    const cameras = arg.cameras,
      _frustums = this._frustums;
    for (let count = 0; count < cameras.length; count++) {
      const value = cameras[count];
      const_Wc2.multiplyMatrices(value.projectionMatrix, value.matrixWorldInverse), _frustums[count] === void 0 && (_frustums[count] = new Class_Ss()), _frustums[count].setFromProjectionMatrix(const_Wc2, value.coordinateSystem, value.reversedDepth);
    }
    return this._count = cameras.length, this;
  }
  getFrustum(arg) {
    return this._frustums[arg];
  }
  intersectsObject(arg) {
    const _frustums = this._frustums;
    for (let count = 0; count < this._count; count++) if (_frustums[count].intersectsObject(arg)) return !0;
    return !1;
  }
  intersectsSprite(arg) {
    const _frustums = this._frustums;
    for (let count = 0; count < this._count; count++) if (_frustums[count].intersectsSprite(arg)) return !0;
    return !1;
  }
  intersectsSphere(arg) {
    const _frustums = this._frustums;
    for (let count = 0; count < this._count; count++) if (_frustums[count].intersectsSphere(arg)) return !0;
    return !1;
  }
  intersectsBox(arg) {
    const _frustums = this._frustums;
    for (let count = 0; count < this._count; count++) if (_frustums[count].intersectsBox(arg)) return !0;
    return !1;
  }
  containsPoint(arg) {
    const _frustums = this._frustums;
    for (let count = 0; count < this._count; count++) if (_frustums[count].containsPoint(arg)) return !0;
    return !1;
  }
  copy(arg) {
    this.coordinateSystem = arg.coordinateSystem;
    const _frustums = this._frustums,
      _frustums2 = arg._frustums;
    for (let count = 0; count < arg._count; count++) _frustums[count] === void 0 && (_frustums[count] = new Class_Ss()), _frustums[count].copy(_frustums2[count]);
    return this._count = arg._count, this;
  }
  clone() {
    return new Class_El().copy(this);
  }
}

export class Class_Tl extends Class_xn {
  constructor(arg) {
    super(), this.isLineBasicMaterial = !0, this.type = "LineBasicMaterial", this.color = new Class_Ae(16777215), this.map = null, this.linewidth = 1, this.linecap = "round", this.linejoin = "round", this.fog = !0, this.setValues(arg);
  }
  copy(arg) {
    return super.copy(arg), this.color.copy(arg.color), this.map = arg.map, this.linewidth = arg.linewidth, this.linecap = arg.linecap, this.linejoin = arg.linejoin, this.fog = arg.fog, this;
  }
}

const const_Qr2 = new Class_Ul();

const const_jr = new Class_Ul();

const const_Xc2 = new Class_ia();

const const_ws = new Class_Qs2();

const const_Ar2 = new Class_Fn();

const const_Va2 = new Class_Ul();

const const_Yc = new Class_Ul();

export class Class_Al extends Class_ct {
  constructor(geometry = new Class_Ht(), material = new Class_Tl()) {
    super(), this.isLine = !0, this.type = "Line", this.geometry = geometry, this.material = material, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.updateMorphTargets();
  }
  copy(arg, arg2) {
    return super.copy(arg, arg2), arg.morphTargetInfluences !== void 0 ? this.morphTargetInfluences = arg.morphTargetInfluences.slice() : this.morphTargetInfluences = void 0, arg.morphTargetDictionary !== void 0 ? this.morphTargetDictionary = Object.assign({}, arg.morphTargetDictionary) : this.morphTargetDictionary = void 0, this.material = Array.isArray(arg.material) ? arg.material.slice() : arg.material, this.geometry = arg.geometry, this;
  }
  computeLineDistances() {
    const geometry = this.geometry;
    if (geometry.index === null) {
      const position = geometry.attributes.position,
        list = [0];
      for (let count = 1, count2 = position.count; count < count2; count++) const_Qr2.fromBufferAttribute(position, count - 1), const_jr.fromBufferAttribute(position, count), list[count] = list[count - 1], list[count] += const_Qr2.distanceTo(const_jr);
      geometry.setAttribute("lineDistance", new Class_mt2(list, 1));
    } else fn_Re("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");
    return this;
  }
  intersectsFrustum(arg) {
    return arg.intersectsObject(this);
  }
  raycast(arg, arg2) {
    const geometry = this.geometry,
      matrixWorld = this.matrixWorld,
      threshold = arg.params.Line.threshold,
      drawRange = geometry.drawRange;
    if (geometry.boundingSphere === null && geometry.computeBoundingSphere(), const_Ar2.copy(geometry.boundingSphere), const_Ar2.applyMatrix4(matrixWorld), const_Ar2.radius += threshold, arg.ray.intersectsSphere(const_Ar2) === !1) return;
    const_Xc2.copy(matrixWorld).invert(), const_ws.copy(arg.ray).applyMatrix4(const_Xc2);
    const value = threshold / ((this.scale.x + this.scale.y + this.scale.z) / 3),
      value2 = value * value,
      value3 = this.isLineSegments ? 2 : 1,
      index = geometry.index,
      position = geometry.attributes.position;
    if (index !== null) {
      const value4 = Math.max(0, drawRange.start),
        value5 = Math.min(index.count, drawRange.start + drawRange.count);
      for (let value6 = value4, value7 = value5 - 1; value6 < value7; value6 += value3) {
        const value8 = index.getX(value6),
          value9 = index.getX(value6 + 1),
          value10 = fn_wr(this, arg, const_ws, value2, value8, value9, value6);
        value10 && arg2.push(value10);
      }
      if (this.isLineLoop) {
        const value6 = index.getX(value5 - 1),
          value7 = index.getX(value4),
          value8 = fn_wr(this, arg, const_ws, value2, value6, value7, value5 - 1);
        value8 && arg2.push(value8);
      }
    } else {
      const value4 = Math.max(0, drawRange.start),
        value5 = Math.min(position.count, drawRange.start + drawRange.count);
      for (let value6 = value4, value7 = value5 - 1; value6 < value7; value6 += value3) {
        const value8 = fn_wr(this, arg, const_ws, value2, value6, value6 + 1, value6);
        value8 && arg2.push(value8);
      }
      if (this.isLineLoop) {
        const value6 = fn_wr(this, arg, const_ws, value2, value5 - 1, value4, value5 - 1);
        value6 && arg2.push(value6);
      }
    }
  }
  updateMorphTargets() {
    const morphAttributes = this.geometry.morphAttributes,
      value = Object.keys(morphAttributes);
    if (value.length > 0) {
      const value2 = morphAttributes[value[0]];
      if (value2 !== void 0) {
        this.morphTargetInfluences = [], this.morphTargetDictionary = {};
        for (let count = 0, length = value2.length; count < length; count++) {
          const name = value2[count].name || String(count);
          this.morphTargetInfluences.push(0), this.morphTargetDictionary[name] = count;
        }
      }
    }
  }
}

function fn_wr(object, arg, arg2, arg3, arg4, arg5, index) {
  const position = object.geometry.attributes.position;
  if (const_Qr2.fromBufferAttribute(position, arg4), const_jr.fromBufferAttribute(position, arg5), arg2.distanceSqToSegment(const_Qr2, const_jr, const_Va2, const_Yc) > arg3) return;
  const_Va2.applyMatrix4(object.matrixWorld);
  const distance = arg.ray.origin.distanceTo(const_Va2);
  if (!(distance < arg.near || distance > arg.far)) return {
    distance,
    point: const_Yc.clone().applyMatrix4(object.matrixWorld),
    index,
    face: null,
    faceIndex: null,
    barycoord: null,
    object
  };
}

const const_qc = new Class_Ul();

const const_Sc = new Class_Ul();

export class Class_Dd extends Class_Al {
  constructor(arg, arg2) {
    super(arg, arg2), this.isLineSegments = !0, this.type = "LineSegments";
  }
  computeLineDistances() {
    const geometry = this.geometry;
    if (geometry.index === null) {
      const position = geometry.attributes.position,
        list = [];
      for (let count = 0, count2 = position.count; count < count2; count += 2) const_qc.fromBufferAttribute(position, count), const_Sc.fromBufferAttribute(position, count + 1), list[count] = count === 0 ? 0 : list[count - 1], list[count + 1] = list[count] + const_qc.distanceTo(const_Sc);
      geometry.setAttribute("lineDistance", new Class_mt2(list, 1));
    } else fn_Re("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");
    return this;
  }
}

export class Class_um extends Class_Al {
  constructor(arg, arg2) {
    super(arg, arg2), this.isLineLoop = !0, this.type = "LineLoop";
  }
}

export class Class_Ud extends Class_xn {
  constructor(arg) {
    super(), this.isPointsMaterial = !0, this.type = "PointsMaterial", this.color = new Class_Ae(16777215), this.map = null, this.alphaMap = null, this.size = 1, this.sizeAttenuation = !0, this.fog = !0, this.setValues(arg);
  }
  copy(arg) {
    return super.copy(arg), this.color.copy(arg.color), this.map = arg.map, this.alphaMap = arg.alphaMap, this.size = arg.size, this.sizeAttenuation = arg.sizeAttenuation, this.fog = arg.fog, this;
  }
}

const const_Kc2 = new Class_ia();

const const_qo = new Class_Qs2();

const const_Rr2 = new Class_Fn();

const const_Cr2 = new Class_Ul();

export class Class_dm extends Class_ct {
  constructor(geometry = new Class_Ht(), material = new Class_Ud()) {
    super(), this.isPoints = !0, this.type = "Points", this.geometry = geometry, this.material = material, this.morphTargetDictionary = void 0, this.morphTargetInfluences = void 0, this.updateMorphTargets();
  }
  copy(arg, arg2) {
    return super.copy(arg, arg2), arg.morphTargetInfluences !== void 0 ? this.morphTargetInfluences = arg.morphTargetInfluences.slice() : this.morphTargetInfluences = void 0, arg.morphTargetDictionary !== void 0 ? this.morphTargetDictionary = Object.assign({}, arg.morphTargetDictionary) : this.morphTargetDictionary = void 0, this.material = Array.isArray(arg.material) ? arg.material.slice() : arg.material, this.geometry = arg.geometry, this;
  }
  intersectsFrustum(arg) {
    return arg.intersectsObject(this);
  }
  raycast(arg, arg2) {
    const geometry = this.geometry,
      matrixWorld = this.matrixWorld,
      threshold = arg.params.Points.threshold,
      drawRange = geometry.drawRange;
    if (geometry.boundingSphere === null && geometry.computeBoundingSphere(), const_Rr2.copy(geometry.boundingSphere), const_Rr2.applyMatrix4(matrixWorld), const_Rr2.radius += threshold, arg.ray.intersectsSphere(const_Rr2) === !1) return;
    const_Kc2.copy(matrixWorld).invert(), const_qo.copy(arg.ray).applyMatrix4(const_Kc2);
    const value = threshold / ((this.scale.x + this.scale.y + this.scale.z) / 3),
      value2 = value * value,
      index = geometry.index,
      position = geometry.attributes.position;
    if (index !== null) {
      const value3 = Math.max(0, drawRange.start),
        value4 = Math.min(index.count, drawRange.start + drawRange.count);
      for (let value5 = value3, value6 = value4; value5 < value6; value5++) {
        const value7 = index.getX(value5);
        const_Cr2.fromBufferAttribute(position, value7), fn_Zc(const_Cr2, value7, value2, matrixWorld, arg, arg2, this);
      }
    } else {
      const value3 = Math.max(0, drawRange.start),
        value4 = Math.min(position.count, drawRange.start + drawRange.count);
      for (let value5 = value3, value6 = value4; value5 < value6; value5++) const_Cr2.fromBufferAttribute(position, value5), fn_Zc(const_Cr2, value5, value2, matrixWorld, arg, arg2, this);
    }
  }
  updateMorphTargets() {
    const morphAttributes = this.geometry.morphAttributes,
      value = Object.keys(morphAttributes);
    if (value.length > 0) {
      const value2 = morphAttributes[value[0]];
      if (value2 !== void 0) {
        this.morphTargetInfluences = [], this.morphTargetDictionary = {};
        for (let count = 0, length = value2.length; count < length; count++) {
          const name = value2[count].name || String(count);
          this.morphTargetInfluences.push(0), this.morphTargetDictionary[name] = count;
        }
      }
    }
  }
}

function fn_Zc(arg, index, arg2, arg3, arg4, arg5, object) {
  const value = const_qo.distanceSqToPoint(arg);
  if (value < arg2) {
    const point = new Class_Ul();
    const_qo.closestPointToPoint(arg, point), point.applyMatrix4(arg3);
    const distance = arg4.ray.origin.distanceTo(point);
    if (distance < arg4.near || distance > arg4.far) return;
    arg5.push({
      distance,
      distanceToRay: Math.sqrt(value),
      point,
      index,
      face: null,
      faceIndex: null,
      barycoord: null,
      object
    });
  }
}

class Class_Fd extends Class_Mt {
  constructor(arg = [], arg2 = const_is, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10) {
    super(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10), this.isCubeTexture = !0, this.flipY = !1;
  }
  get images() {
    return this.image;
  }
  set images(image) {
    this.image = image;
  }
}

class Class_os extends Class_Mt {
  constructor(width, height, arg = const_Nn, arg2, arg3, arg4, arg5 = magFilter, arg6 = magFilter, arg7, arg8 = format2, depth = 1) {
    if (arg8 !== format2 && arg8 !== const_ci) throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");
    const value = {
      width,
      height,
      depth
    };
    super(value, arg2, arg3, arg4, arg5, arg6, arg8, arg, arg7), this.isDepthTexture = !0, this.flipY = !1, this.generateMipmaps = !1, this.compareFunction = null;
  }
  copy(arg) {
    return super.copy(arg), this.source = new Class_Ml(Object.assign({}, arg.image)), this.compareFunction = arg.compareFunction, this;
  }
  toJSON(arg) {
    const jSON = super.toJSON(arg);
    return jSON.compareFunction = this.compareFunction, jSON;
  }
}

class Class_Od extends Class_os {
  constructor(height, arg = const_Nn, arg2 = const_is, arg3, arg4, arg5 = magFilter, arg6 = magFilter, arg7, arg8 = format2) {
    const value = {
        width: height,
        height,
        depth: 1
      },
      image = [value, value, value, value, value, value];
    super(height, height, arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8), this.image = image, this.isCubeDepthTexture = !0, this.isCubeTexture = !0;
  }
  get images() {
    return this.image;
  }
  set images(image) {
    this.image = image;
  }
}

class Class_Bd extends Class_Mt {
  constructor(sourceTexture = null) {
    super(), this.sourceTexture = sourceTexture, this.isExternalTexture = !0;
  }
  copy(arg) {
    return super.copy(arg), this.sourceTexture = arg.sourceTexture, this;
  }
}

export class Class_us extends Class_Ht {
  constructor(width = 1, height = 1, depth = 1, widthSegments = 1, heightSegments = 1, depthSegments = 1) {
    super(), this.type = "BoxGeometry", this.parameters = {
      width,
      height,
      depth,
      widthSegments,
      heightSegments,
      depthSegments
    };
    const value = this;
    widthSegments = Math.floor(widthSegments), heightSegments = Math.floor(heightSegments), depthSegments = Math.floor(depthSegments);
    const list = [],
      list2 = [],
      list3 = [],
      list4 = [];
    let count = 0,
      count2 = 0;
    fn("z", "y", "x", -1, -1, depth, height, width, depthSegments, heightSegments, 0), fn("z", "y", "x", 1, -1, depth, height, -width, depthSegments, heightSegments, 1), fn("x", "z", "y", 1, 1, width, depth, height, widthSegments, depthSegments, 2), fn("x", "z", "y", 1, -1, width, depth, -height, widthSegments, depthSegments, 3), fn("x", "y", "z", 1, -1, width, height, depth, widthSegments, heightSegments, 4), fn("x", "y", "z", -1, -1, width, height, -depth, widthSegments, heightSegments, 5), this.setIndex(list), this.setAttribute("position", new Class_mt2(list2, 3)), this.setAttribute("normal", new Class_mt2(list3, 3)), this.setAttribute("uv", new Class_mt2(list4, 2));
    function fn(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11) {
      const value2 = arg6 / arg9,
        value3 = arg7 / arg10,
        value4 = arg6 / 2,
        value5 = arg7 / 2,
        value6 = arg8 / 2,
        value7 = arg9 + 1,
        value8 = arg10 + 1;
      let count3 = 0,
        count4 = 0;
      const value9 = new Class_Ul();
      for (let count5 = 0; count5 < value8; count5++) {
        const value10 = count5 * value3 - value5;
        for (let count6 = 0; count6 < value7; count6++) {
          const value11 = count6 * value2 - value4;
          value9[arg] = value11 * arg4, value9[arg2] = value10 * arg5, value9[arg3] = value6, list2.push(value9.x, value9.y, value9.z), value9[arg] = 0, value9[arg2] = 0, value9[arg3] = arg8 > 0 ? 1 : -1, list3.push(value9.x, value9.y, value9.z), list4.push(count6 / arg9), list4.push(1 - count5 / arg10), count3 += 1;
        }
      }
      for (let count5 = 0; count5 < arg10; count5++) for (let count6 = 0; count6 < arg9; count6++) {
        const value10 = count + count6 + value7 * count5,
          value11 = count + count6 + value7 * (count5 + 1),
          value12 = count + (count6 + 1) + value7 * (count5 + 1),
          value13 = count + (count6 + 1) + value7 * count5;
        list.push(value10, value11, value13), list.push(value11, value12, value13), count4 += 6;
      }
      value.addGroup(count2, count4, arg11), count2 += count4, count += count3;
    }
  }
  copy(arg) {
    return super.copy(arg), this.parameters = Object.assign({}, arg.parameters), this;
  }
  static fromJSON(arg) {
    return new Class_us(arg.width, arg.height, arg.depth, arg.widthSegments, arg.heightSegments, arg.depthSegments);
  }
}

export class Class_js extends Class_Ht {
  constructor(width = 1, height = 1, widthSegments = 1, heightSegments = 1) {
    super(), this.type = "PlaneGeometry", this.parameters = {
      width,
      height,
      widthSegments,
      heightSegments
    };
    const value = width / 2,
      value2 = height / 2,
      value3 = Math.floor(widthSegments),
      value4 = Math.floor(heightSegments),
      value5 = value3 + 1,
      value6 = value4 + 1,
      value7 = width / value3,
      value8 = height / value4,
      list = [],
      list2 = [],
      list3 = [],
      list4 = [];
    for (let count = 0; count < value6; count++) {
      const value9 = count * value8 - value2;
      for (let count2 = 0; count2 < value5; count2++) {
        const value10 = count2 * value7 - value;
        list2.push(value10, -value9, 0), list3.push(0, 0, 1), list4.push(count2 / value3), list4.push(1 - count / value4);
      }
    }
    for (let count = 0; count < value4; count++) for (let count2 = 0; count2 < value3; count2++) {
      const value9 = count2 + value5 * count,
        value10 = count2 + value5 * (count + 1),
        value11 = count2 + 1 + value5 * (count + 1),
        value12 = count2 + 1 + value5 * count;
      list.push(value9, value10, value12), list.push(value10, value11, value12);
    }
    this.setIndex(list), this.setAttribute("position", new Class_mt2(list2, 3)), this.setAttribute("normal", new Class_mt2(list3, 3)), this.setAttribute("uv", new Class_mt2(list4, 2));
  }
  copy(arg) {
    return super.copy(arg), this.parameters = Object.assign({}, arg.parameters), this;
  }
  static fromJSON(arg) {
    return new Class_js(arg.width, arg.height, arg.widthSegments, arg.heightSegments);
  }
}

export class Class_wl extends Class_Ht {
  constructor(innerRadius = .5, outerRadius = 1, thetaSegments = 32, phiSegments = 1, thetaStart = 0, thetaLength = Math.PI * 2) {
    super(), this.type = "RingGeometry", this.parameters = {
      innerRadius,
      outerRadius,
      thetaSegments,
      phiSegments,
      thetaStart,
      thetaLength
    }, thetaSegments = Math.max(3, thetaSegments), phiSegments = Math.max(1, phiSegments);
    const list = [],
      list2 = [],
      list3 = [],
      list4 = [];
    let value = innerRadius;
    const value2 = (outerRadius - innerRadius) / phiSegments,
      value3 = new Class_Ul(),
      value4 = new Class_Dl();
    for (let count = 0; count <= phiSegments; count++) {
      for (let count2 = 0; count2 <= thetaSegments; count2++) {
        const value5 = thetaStart + count2 / thetaSegments * thetaLength;
        value3.x = value * Math.cos(value5), value3.y = value * Math.sin(value5), list2.push(value3.x, value3.y, value3.z), list3.push(0, 0, 1), value4.x = (value3.x / outerRadius + 1) / 2, value4.y = (value3.y / outerRadius + 1) / 2, list4.push(value4.x, value4.y);
      }
      value += value2;
    }
    for (let count = 0; count < phiSegments; count++) {
      const value5 = count * (thetaSegments + 1);
      for (let count2 = 0; count2 < thetaSegments; count2++) {
        const value6 = count2 + value5,
          value7 = value6,
          value8 = value6 + thetaSegments + 1,
          value9 = value6 + thetaSegments + 2,
          value10 = value6 + 1;
        list.push(value7, value8, value10), list.push(value8, value9, value10);
      }
    }
    this.setIndex(list), this.setAttribute("position", new Class_mt2(list2, 3)), this.setAttribute("normal", new Class_mt2(list3, 3)), this.setAttribute("uv", new Class_mt2(list4, 2));
  }
  copy(arg) {
    return super.copy(arg), this.parameters = Object.assign({}, arg.parameters), this;
  }
  static fromJSON(arg) {
    return new Class_wl(arg.innerRadius, arg.outerRadius, arg.thetaSegments, arg.phiSegments, arg.thetaStart, arg.thetaLength);
  }
}

export class Class_aa extends Class_Ht {
  constructor(radius = 1, widthSegments = 32, heightSegments = 16, phiStart = 0, phiLength = Math.PI * 2, thetaStart = 0, thetaLength = Math.PI) {
    super(), this.type = "SphereGeometry", this.parameters = {
      radius,
      widthSegments,
      heightSegments,
      phiStart,
      phiLength,
      thetaStart,
      thetaLength
    }, widthSegments = Math.max(3, Math.floor(widthSegments)), heightSegments = Math.max(2, Math.floor(heightSegments));
    const value = Math.min(thetaStart + thetaLength, Math.PI);
    let count = 0;
    const list = [],
      value2 = new Class_Ul(),
      value3 = new Class_Ul(),
      list2 = [],
      list3 = [],
      list4 = [],
      list5 = [];
    for (let count2 = 0; count2 <= heightSegments; count2++) {
      const list6 = [],
        value4 = count2 / heightSegments,
        value5 = thetaStart + value4 * thetaLength,
        value6 = radius * Math.cos(value5),
        value7 = Math.sqrt(radius * radius - value6 * value6);
      let count3 = 0;
      count2 === 0 && thetaStart === 0 ? count3 = .5 / widthSegments : count2 === heightSegments && value === Math.PI && (count3 = -.5 / widthSegments);
      for (let count4 = 0; count4 <= widthSegments; count4++) {
        const value8 = count4 / widthSegments,
          value9 = phiStart + value8 * phiLength;
        value2.x = -value7 * Math.cos(value9), value2.y = value6, value2.z = value7 * Math.sin(value9), list3.push(value2.x, value2.y, value2.z), value3.copy(value2).normalize(), list4.push(value3.x, value3.y, value3.z), list5.push(value8 + count3, 1 - value4), list6.push(count++);
      }
      list.push(list6);
    }
    for (let count2 = 0; count2 < heightSegments; count2++) for (let count3 = 0; count3 < widthSegments; count3++) {
      const value4 = list[count2][count3 + 1],
        value5 = list[count2][count3],
        value6 = list[count2 + 1][count3],
        value7 = list[count2 + 1][count3 + 1];
      (count2 !== 0 || thetaStart > 0) && list2.push(value4, value5, value7), (count2 !== heightSegments - 1 || value < Math.PI) && list2.push(value5, value6, value7);
    }
    this.setIndex(list2), this.setAttribute("position", new Class_mt2(list3, 3)), this.setAttribute("normal", new Class_mt2(list4, 3)), this.setAttribute("uv", new Class_mt2(list5, 2));
  }
  copy(arg) {
    return super.copy(arg), this.parameters = Object.assign({}, arg.parameters), this;
  }
  static fromJSON(arg) {
    return new Class_aa(arg.radius, arg.widthSegments, arg.heightSegments, arg.phiStart, arg.phiLength, arg.thetaStart, arg.thetaLength);
  }
}

function clone(arg) {
  const value = {};
  for (const value2 in arg) {
    value[value2] = {};
    for (const value3 in arg[value2]) {
      const value4 = arg[value2][value3];
      if (fn_Jc(value4)) value4.isRenderTargetTexture ? (fn_Re("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."), value[value2][value3] = null) : value[value2][value3] = value4.clone();else if (Array.isArray(value4)) {
        if (fn_Jc(value4[0])) {
          const list = [];
          for (let count = 0, length = value4.length; count < length; count++) list[count] = value4[count].clone();
          value[value2][value3] = list;
        } else value[value2][value3] = value4.slice();
      } else value[value2][value3] = value4;
    }
  }
  return value;
}

function merge(arg) {
  const value = {};
  for (let count = 0; count < arg.length; count++) {
    const value2 = clone(arg[count]);
    for (const value3 in value2) value[value3] = value2[value3];
  }
  return value;
}

function fn_Jc(arg) {
  return arg && (arg.isColor || arg.isMatrix3 || arg.isMatrix4 || arg.isVector2 || arg.isVector3 || arg.isVector4 || arg.isTexture || arg.isQuaternion);
}

function fn_hm(arg) {
  const list = [];
  for (let count = 0; count < arg.length; count++) list.push(arg[count].clone());
  return list;
}

function fn_kd(arg) {
  const renderTarget = arg.getRenderTarget();
  return renderTarget === null ? arg.outputColorSpace : renderTarget.isXRRenderTarget === !0 ? renderTarget.texture.colorSpace : const_Se.workingColorSpace;
}

const const_fm = {
  clone,
  merge
};

var const_pm = `void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`;

var const_mm = `void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;

class Class_Ri extends Class_xn {
  constructor(arg) {
    super(), this.isShaderMaterial = !0, this.type = "ShaderMaterial", this.defines = {}, this.uniforms = {}, this.uniformsGroups = [], this.vertexShader = const_pm, this.fragmentShader = const_mm, this.linewidth = 1, this.wireframe = !1, this.wireframeLinewidth = 1, this.fog = !1, this.lights = !1, this.clipping = !1, this.forceSinglePass = !0, this.extensions = {
      clipCullDistance: !1,
      multiDraw: !1
    }, this.defaultAttributeValues = {
      color: [1, 1, 1],
      uv: [0, 0],
      uv1: [0, 0]
    }, this.index0AttributeName = void 0, this.uniformsNeedUpdate = !1, this.glslVersion = null, arg !== void 0 && this.setValues(arg);
  }
  copy(arg) {
    return super.copy(arg), this.fragmentShader = arg.fragmentShader, this.vertexShader = arg.vertexShader, this.uniforms = clone(arg.uniforms), this.uniformsGroups = fn_hm(arg.uniformsGroups), this.defines = Object.assign({}, arg.defines), this.wireframe = arg.wireframe, this.wireframeLinewidth = arg.wireframeLinewidth, this.fog = arg.fog, this.lights = arg.lights, this.clipping = arg.clipping, this.extensions = Object.assign({}, arg.extensions), this.glslVersion = arg.glslVersion, this.defaultAttributeValues = Object.assign({}, arg.defaultAttributeValues), this.index0AttributeName = arg.index0AttributeName, this.uniformsNeedUpdate = arg.uniformsNeedUpdate, this;
  }
  toJSON(arg) {
    const jSON = super.toJSON(arg);
    jSON.glslVersion = this.glslVersion, jSON.uniforms = {};
    for (const value in this.uniforms) {
      const value2 = this.uniforms[value].value;
      value2 && value2.isTexture ? jSON.uniforms[value] = {
        type: "t",
        value: value2.toJSON(arg).uuid
      } : value2 && value2.isColor ? jSON.uniforms[value] = {
        type: "c",
        value: value2.getHex()
      } : value2 && value2.isVector2 ? jSON.uniforms[value] = {
        type: "v2",
        value: value2.toArray()
      } : value2 && value2.isVector3 ? jSON.uniforms[value] = {
        type: "v3",
        value: value2.toArray()
      } : value2 && value2.isVector4 ? jSON.uniforms[value] = {
        type: "v4",
        value: value2.toArray()
      } : value2 && value2.isMatrix3 ? jSON.uniforms[value] = {
        type: "m3",
        value: value2.toArray()
      } : value2 && value2.isMatrix4 ? jSON.uniforms[value] = {
        type: "m4",
        value: value2.toArray()
      } : jSON.uniforms[value] = {
        value: value2
      };
    }
    Object.keys(this.defines).length > 0 && (jSON.defines = this.defines), jSON.vertexShader = this.vertexShader, jSON.fragmentShader = this.fragmentShader, jSON.lights = this.lights, jSON.clipping = this.clipping;
    const extensions = {};
    for (const value in this.extensions) this.extensions[value] === !0 && (extensions[value] = !0);
    return Object.keys(extensions).length > 0 && (jSON.extensions = extensions), jSON;
  }
  fromJSON(arg, arg2) {
    if (super.fromJSON(arg, arg2), arg.uniforms !== void 0) for (const value in arg.uniforms) {
      const value2 = arg.uniforms[value];
      switch (this.uniforms[value] = {}, value2.type) {
        case "t":
          this.uniforms[value].value = arg2[value2.value] || null;
          break;
        case "c":
          this.uniforms[value].value = new Class_Ae().setHex(value2.value);
          break;
        case "v2":
          this.uniforms[value].value = new Class_Dl().fromArray(value2.value);
          break;
        case "v3":
          this.uniforms[value].value = new Class_Ul().fromArray(value2.value);
          break;
        case "v4":
          this.uniforms[value].value = new Class_Ol().fromArray(value2.value);
          break;
        case "m3":
          this.uniforms[value].value = new Class_Fl().fromArray(value2.value);
          break;
        case "m4":
          this.uniforms[value].value = new Class_ia().fromArray(value2.value);
          break;
        default:
          this.uniforms[value].value = value2.value;
      }
    }
    if (arg.defines !== void 0 && (this.defines = arg.defines), arg.vertexShader !== void 0 && (this.vertexShader = arg.vertexShader), arg.fragmentShader !== void 0 && (this.fragmentShader = arg.fragmentShader), arg.glslVersion !== void 0 && (this.glslVersion = arg.glslVersion), arg.extensions !== void 0) for (const value in arg.extensions) this.extensions[value] = arg.extensions[value];
    return arg.lights !== void 0 && (this.lights = arg.lights), arg.clipping !== void 0 && (this.clipping = arg.clipping), this;
  }
}

class Class_gm extends Class_Ri {
  constructor(arg) {
    super(arg), this.isRawShaderMaterial = !0, this.type = "RawShaderMaterial";
  }
}

export class Class_Ti extends Class_xn {
  constructor(arg) {
    super(), this.isMeshStandardMaterial = !0, this.type = "MeshStandardMaterial", this.defines = {
      STANDARD: ""
    }, this.color = new Class_Ae(16777215), this.roughness = 1, this.metalness = 0, this.map = null, this.lightMap = null, this.lightMapIntensity = 1, this.aoMap = null, this.aoMapIntensity = 1, this.emissive = new Class_Ae(0), this.emissiveIntensity = 1, this.emissiveMap = null, this.bumpMap = null, this.bumpScale = 1, this.normalMap = null, this.normalMapType = const_Yo2, this.normalScale = new Class_Dl(1, 1), this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.roughnessMap = null, this.metalnessMap = null, this.alphaMap = null, this.envMap = null, this.envMapRotation = new Class_Sn(), this.envMapIntensity = 1, this.wireframe = !1, this.wireframeLinewidth = 1, this.wireframeLinecap = "round", this.wireframeLinejoin = "round", this.flatShading = !1, this.fog = !0, this.setValues(arg);
  }
  copy(arg) {
    return super.copy(arg), this.defines = {
      STANDARD: ""
    }, this.color.copy(arg.color), this.roughness = arg.roughness, this.metalness = arg.metalness, this.map = arg.map, this.lightMap = arg.lightMap, this.lightMapIntensity = arg.lightMapIntensity, this.aoMap = arg.aoMap, this.aoMapIntensity = arg.aoMapIntensity, this.emissive.copy(arg.emissive), this.emissiveMap = arg.emissiveMap, this.emissiveIntensity = arg.emissiveIntensity, this.bumpMap = arg.bumpMap, this.bumpScale = arg.bumpScale, this.normalMap = arg.normalMap, this.normalMapType = arg.normalMapType, this.normalScale.copy(arg.normalScale), this.displacementMap = arg.displacementMap, this.displacementScale = arg.displacementScale, this.displacementBias = arg.displacementBias, this.roughnessMap = arg.roughnessMap, this.metalnessMap = arg.metalnessMap, this.alphaMap = arg.alphaMap, this.envMap = arg.envMap, this.envMapRotation.copy(arg.envMapRotation), this.envMapIntensity = arg.envMapIntensity, this.wireframe = arg.wireframe, this.wireframeLinewidth = arg.wireframeLinewidth, this.wireframeLinecap = arg.wireframeLinecap, this.wireframeLinejoin = arg.wireframeLinejoin, this.flatShading = arg.flatShading, this.fog = arg.fog, this;
  }
}

export class Class_vn extends Class_Ti {
  constructor(arg) {
    super(), this.isMeshPhysicalMaterial = !0, this.defines = {
      STANDARD: "",
      PHYSICAL: ""
    }, this.type = "MeshPhysicalMaterial", this.anisotropyRotation = 0, this.anisotropyMap = null, this.clearcoatMap = null, this.clearcoatRoughness = 0, this.clearcoatRoughnessMap = null, this.clearcoatNormalScale = new Class_Dl(1, 1), this.clearcoatNormalMap = null, this.diffuseRoughnessMap = null, this.ior = 1.5, Object.defineProperty(this, "reflectivity", {
      get: function () {
        return clamp(2.5 * (this.ior - 1) / (this.ior + 1), 0, 1);
      },
      set: function (arg2) {
        this.ior = (1 + .4 * arg2) / (1 - .4 * arg2);
      }
    }), this.iridescenceMap = null, this.iridescenceIOR = 1.3, this.iridescenceThicknessMinimum = 100, this.iridescenceThicknessMaximum = 400, this.iridescenceThicknessMap = null, this.sheenColor = new Class_Ae(0), this.sheenColorMap = null, this.sheenRoughness = 1, this.sheenRoughnessMap = null, this.transmissionMap = null, this.thickness = 0, this.thicknessMap = null, this.attenuationDistance = 1 / 0, this.attenuationColor = new Class_Ae(1, 1, 1), this.specularIntensity = 1, this.specularIntensityMap = null, this.specularColor = new Class_Ae(1, 1, 1), this.specularColorMap = null, this._anisotropy = 0, this._clearcoat = 0, this._diffuseRoughness = 0, this._dispersion = 0, this._iridescence = 0, this._retroreflectivity = 0, this._sheen = 0, this._transmission = 0, this.setValues(arg);
  }
  get anisotropy() {
    return this._anisotropy;
  }
  set anisotropy(_anisotropy) {
    this._anisotropy > 0 != _anisotropy > 0 && this.version++, this._anisotropy = _anisotropy;
  }
  get clearcoat() {
    return this._clearcoat;
  }
  set clearcoat(_clearcoat) {
    this._clearcoat > 0 != _clearcoat > 0 && this.version++, this._clearcoat = _clearcoat;
  }
  get diffuseRoughness() {
    return this._diffuseRoughness;
  }
  set diffuseRoughness(_diffuseRoughness) {
    this._diffuseRoughness > 0 != _diffuseRoughness > 0 && this.version++, this._diffuseRoughness = _diffuseRoughness;
  }
  get iridescence() {
    return this._iridescence;
  }
  set iridescence(_iridescence) {
    this._iridescence > 0 != _iridescence > 0 && this.version++, this._iridescence = _iridescence;
  }
  get dispersion() {
    return this._dispersion;
  }
  set dispersion(_dispersion) {
    this._dispersion > 0 != _dispersion > 0 && this.version++, this._dispersion = _dispersion;
  }
  get retroreflectivity() {
    return this._retroreflectivity;
  }
  set retroreflectivity(_retroreflectivity) {
    this._retroreflectivity > 0 != _retroreflectivity > 0 && this.version++, this._retroreflectivity = _retroreflectivity;
  }
  get sheen() {
    return this._sheen;
  }
  set sheen(_sheen) {
    this._sheen > 0 != _sheen > 0 && this.version++, this._sheen = _sheen;
  }
  get transmission() {
    return this._transmission;
  }
  set transmission(_transmission) {
    this._transmission > 0 != _transmission > 0 && this.version++, this._transmission = _transmission;
  }
  get iridescenceThicknessRange() {
    return fn_ji('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'), [this.iridescenceThicknessMinimum, this.iridescenceThicknessMaximum];
  }
  set iridescenceThicknessRange(arg) {
    fn_ji('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'), this.iridescenceThicknessMinimum = arg[0], this.iridescenceThicknessMaximum = arg[1];
  }
  copy(arg) {
    return super.copy(arg), this.defines = {
      STANDARD: "",
      PHYSICAL: ""
    }, this.anisotropy = arg.anisotropy, this.anisotropyRotation = arg.anisotropyRotation, this.anisotropyMap = arg.anisotropyMap, this.clearcoat = arg.clearcoat, this.clearcoatMap = arg.clearcoatMap, this.clearcoatRoughness = arg.clearcoatRoughness, this.clearcoatRoughnessMap = arg.clearcoatRoughnessMap, this.clearcoatNormalMap = arg.clearcoatNormalMap, this.clearcoatNormalScale.copy(arg.clearcoatNormalScale), this.diffuseRoughness = arg.diffuseRoughness, this.diffuseRoughnessMap = arg.diffuseRoughnessMap, this.dispersion = arg.dispersion, this.ior = arg.ior, this.iridescence = arg.iridescence, this.iridescenceMap = arg.iridescenceMap, this.iridescenceIOR = arg.iridescenceIOR, this.iridescenceThicknessMinimum = arg.iridescenceThicknessMinimum, this.iridescenceThicknessMaximum = arg.iridescenceThicknessMaximum, this.iridescenceThicknessMap = arg.iridescenceThicknessMap, this.retroreflectivity = arg.retroreflectivity, this.sheen = arg.sheen, this.sheenColor.copy(arg.sheenColor), this.sheenColorMap = arg.sheenColorMap, this.sheenRoughness = arg.sheenRoughness, this.sheenRoughnessMap = arg.sheenRoughnessMap, this.transmission = arg.transmission, this.transmissionMap = arg.transmissionMap, this.thickness = arg.thickness, this.thicknessMap = arg.thicknessMap, this.attenuationDistance = arg.attenuationDistance, this.attenuationColor.copy(arg.attenuationColor), this.specularIntensity = arg.specularIntensity, this.specularIntensityMap = arg.specularIntensityMap, this.specularColor.copy(arg.specularColor), this.specularColorMap = arg.specularColorMap, this;
  }
}

class Class__m extends Class_xn {
  constructor(arg) {
    super(), this.isMeshDepthMaterial = !0, this.type = "MeshDepthMaterial", this.depthPacking = const_op, this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.wireframe = !1, this.wireframeLinewidth = 1, this.setValues(arg);
  }
  copy(arg) {
    return super.copy(arg), this.depthPacking = arg.depthPacking, this.map = arg.map, this.alphaMap = arg.alphaMap, this.displacementMap = arg.displacementMap, this.displacementScale = arg.displacementScale, this.displacementBias = arg.displacementBias, this.wireframe = arg.wireframe, this.wireframeLinewidth = arg.wireframeLinewidth, this;
  }
}

class Class_xm extends Class_xn {
  constructor(arg) {
    super(), this.isMeshDistanceMaterial = !0, this.type = "MeshDistanceMaterial", this.map = null, this.alphaMap = null, this.displacementMap = null, this.displacementScale = 1, this.displacementBias = 0, this.setValues(arg);
  }
  copy(arg) {
    return super.copy(arg), this.map = arg.map, this.alphaMap = arg.alphaMap, this.displacementMap = arg.displacementMap, this.displacementScale = arg.displacementScale, this.displacementBias = arg.displacementBias, this;
  }
}

function fn_oi(arg, arg2) {
  return !arg || arg.constructor === arg2 ? arg : typeof arg2.BYTES_PER_ELEMENT == "number" ? new arg2(arg) : Array.prototype.slice.call(arg);
}

function fn_Is(arg) {
  return arg !== void 0 && arg.inTangents !== void 0 && arg.outTangents !== void 0;
}

function fn_vm(arg) {
  function fn(arg2, arg3) {
    return arg[arg2] - arg[arg3];
  }
  const length = arg.length,
    array = new Array(length);
  for (let count = 0; count !== length; ++count) array[count] = count;
  return array.sort(fn), array;
}

function fn_Qc(arg, arg2, arg3) {
  const length = arg.length,
    value = new arg.constructor(length);
  for (let count = 0, count2 = 0; count2 !== length; ++count) {
    const value2 = arg3[count] * arg2;
    for (let count3 = 0; count3 !== arg2; ++count3) value[count2++] = arg[value2 + count3];
  }
  return value;
}

function fn_Mm(arg, arg2, arg3, arg4) {
  let count = 1,
    value = arg[0];
  for (; value !== void 0 && value[arg4] === void 0;) value = arg[count++];
  if (value === void 0) return;
  let value2 = value[arg4];
  if (value2 !== void 0) if (Array.isArray(value2)) do value2 = value[arg4], value2 !== void 0 && (arg2.push(value.time), arg3.push(...value2)), value = arg[count++]; while (value !== void 0);else if (value2.toArray !== void 0) do value2 = value[arg4], value2 !== void 0 && (arg2.push(value.time), value2.toArray(arg3, arg3.length)), value = arg[count++]; while (value !== void 0);else do value2 = value[arg4], value2 !== void 0 && (arg2.push(value.time), arg3.push(value2)), value = arg[count++]; while (value !== void 0);
}

export class Class_ds {
  constructor(parameterPositions, sampleValues, valueSize, arg) {
    this.parameterPositions = parameterPositions, this._cachedIndex = 0, this.resultBuffer = arg !== void 0 ? arg : new sampleValues.constructor(valueSize), this.sampleValues = sampleValues, this.valueSize = valueSize, this.settings = null, this.DefaultSettings_ = {};
  }
  evaluate(arg) {
    const parameterPositions = this.parameterPositions;
    let _cachedIndex = this._cachedIndex,
      value = parameterPositions[_cachedIndex],
      value2 = parameterPositions[_cachedIndex - 1];
    n: {
      e: {
        let length;
        t: {
          i: if (!(arg < value)) {
            for (let value3 = _cachedIndex + 2;;) {
              if (value === void 0) {
                if (arg < value2) break i;
                return _cachedIndex = parameterPositions.length, this._cachedIndex = _cachedIndex, this.copySampleValue_(_cachedIndex - 1);
              }
              if (_cachedIndex === value3) break;
              if (value2 = value, value = parameterPositions[++_cachedIndex], arg < value) break e;
            }
            length = parameterPositions.length;
            break t;
          }
          if (!(arg >= value2)) {
            const value3 = parameterPositions[1];
            arg < value3 && (_cachedIndex = 2, value2 = value3);
            for (let value4 = _cachedIndex - 2;;) {
              if (value2 === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
              if (_cachedIndex === value4) break;
              if (value = value2, value2 = parameterPositions[--_cachedIndex - 1], arg >= value2) break e;
            }
            length = _cachedIndex, _cachedIndex = 0;
            break t;
          }
          break n;
        }
        for (; _cachedIndex < length;) {
          const value3 = _cachedIndex + length >>> 1;
          arg < parameterPositions[value3] ? length = value3 : _cachedIndex = value3 + 1;
        }
        if (value = parameterPositions[_cachedIndex], value2 = parameterPositions[_cachedIndex - 1], value2 === void 0) return this._cachedIndex = 0, this.copySampleValue_(0);
        if (value === void 0) return _cachedIndex = parameterPositions.length, this._cachedIndex = _cachedIndex, this.copySampleValue_(_cachedIndex - 1);
      }
      this._cachedIndex = _cachedIndex, this.intervalChanged_(_cachedIndex, value2, value);
    }
    return this.interpolate_(_cachedIndex, value2, arg, value);
  }
  getSettings_() {
    return this.settings || this.DefaultSettings_;
  }
  copySampleValue_(arg) {
    const resultBuffer = this.resultBuffer,
      sampleValues = this.sampleValues,
      valueSize = this.valueSize,
      value = arg * valueSize;
    for (let count = 0; count !== valueSize; ++count) resultBuffer[count] = sampleValues[value + count];
    return resultBuffer;
  }
  interpolate_() {
    throw new Error("THREE.Interpolant: Call to abstract method.");
  }
  intervalChanged_() {}
}

class Class_Sm extends Class_ds {
  constructor(arg, arg2, arg3, arg4) {
    super(arg, arg2, arg3, arg4), this._weightPrev = -0, this._offsetPrev = -0, this._weightNext = -0, this._offsetNext = -0, this.DefaultSettings_ = {
      endingStart,
      endingEnd: endingStart
    };
  }
  intervalChanged_(arg, arg2, arg3) {
    const parameterPositions = this.parameterPositions;
    let value = arg - 2,
      value2 = arg + 1,
      value3 = parameterPositions[value],
      value4 = parameterPositions[value2];
    if (value3 === void 0) switch (this.getSettings_().endingStart) {
      case const_mc:
        value = arg, value3 = 2 * arg2 - arg3;
        break;
      case const_gc:
        value = parameterPositions.length - 2, value3 = arg2 + parameterPositions[value] - parameterPositions[value + 1];
        break;
      default:
        value = arg, value3 = arg3;
    }
    if (value4 === void 0) switch (this.getSettings_().endingEnd) {
      case const_mc:
        value2 = arg, value4 = 2 * arg3 - arg2;
        break;
      case const_gc:
        value2 = 1, value4 = arg3 + parameterPositions[1] - parameterPositions[0];
        break;
      default:
        value2 = arg - 1, value4 = arg2;
    }
    const value5 = (arg3 - arg2) * .5,
      valueSize = this.valueSize;
    this._weightPrev = value5 / (arg2 - value3), this._weightNext = value5 / (value4 - arg3), this._offsetPrev = value * valueSize, this._offsetNext = value2 * valueSize;
  }
  interpolate_(arg, arg2, arg3, arg4) {
    const resultBuffer = this.resultBuffer,
      sampleValues = this.sampleValues,
      valueSize = this.valueSize,
      value = arg * valueSize,
      value2 = value - valueSize,
      _offsetPrev = this._offsetPrev,
      _offsetNext = this._offsetNext,
      _weightPrev = this._weightPrev,
      _weightNext = this._weightNext,
      value3 = (arg3 - arg2) / (arg4 - arg2),
      value4 = value3 * value3,
      value5 = value4 * value3,
      value6 = -_weightPrev * value5 + 2 * _weightPrev * value4 - _weightPrev * value3,
      value7 = (1 + _weightPrev) * value5 + (-1.5 - 2 * _weightPrev) * value4 + (-.5 + _weightPrev) * value3 + 1,
      value8 = (-1 - _weightNext) * value5 + (1.5 + _weightNext) * value4 + .5 * value3,
      value9 = _weightNext * value5 - _weightNext * value4;
    for (let count = 0; count !== valueSize; ++count) resultBuffer[count] = value6 * sampleValues[_offsetPrev + count] + value7 * sampleValues[value2 + count] + value8 * sampleValues[value + count] + value9 * sampleValues[_offsetNext + count];
    return resultBuffer;
  }
}

class Class_ym extends Class_ds {
  constructor(arg, arg2, arg3, arg4) {
    super(arg, arg2, arg3, arg4);
  }
  interpolate_(arg, arg2, arg3, arg4) {
    const resultBuffer = this.resultBuffer,
      sampleValues = this.sampleValues,
      valueSize = this.valueSize,
      value = arg * valueSize,
      value2 = value - valueSize,
      value3 = (arg3 - arg2) / (arg4 - arg2),
      value4 = 1 - value3;
    for (let count = 0; count !== valueSize; ++count) resultBuffer[count] = sampleValues[value2 + count] * value4 + sampleValues[value + count] * value3;
    return resultBuffer;
  }
}

class Class_bm extends Class_ds {
  constructor(arg, arg2, arg3, arg4) {
    super(arg, arg2, arg3, arg4);
  }
  interpolate_(arg) {
    return this.copySampleValue_(arg - 1);
  }
}

class Class_Em extends Class_ds {
  interpolate_(arg, arg2, arg3, arg4) {
    const resultBuffer = this.resultBuffer,
      sampleValues = this.sampleValues,
      valueSize = this.valueSize,
      value = arg * valueSize,
      value2 = value - valueSize,
      inTangents = this.inTangents,
      outTangents = this.outTangents;
    if (!inTangents || !outTangents) {
      const value5 = (arg3 - arg2) / (arg4 - arg2),
        value6 = 1 - value5;
      for (let count = 0; count !== valueSize; ++count) resultBuffer[count] = sampleValues[value2 + count] * value6 + sampleValues[value + count] * value5;
      return resultBuffer;
    }
    const value3 = valueSize * 2,
      value4 = arg - 1;
    for (let count = 0; count !== valueSize; ++count) {
      const value5 = sampleValues[value2 + count],
        value6 = sampleValues[value + count],
        value7 = value4 * value3 + count * 2,
        value8 = outTangents[value7],
        value9 = outTangents[value7 + 1],
        value10 = arg * value3 + count * 2,
        value11 = inTangents[value10],
        value12 = inTangents[value10 + 1],
        value13 = fn_Am(arg3, arg2, value8, value11, arg4);
      resultBuffer[count] = fn_zd(value13, value5, value9, value12, value6);
    }
    return resultBuffer;
  }
}

function fn_zd(arg, arg2, arg3, arg4, arg5) {
  const value = 1 - arg;
  return value * value * value * arg2 + 3 * value * value * arg * arg3 + 3 * value * arg * arg * arg4 + arg * arg * arg * arg5;
}

function fn_Tm(arg, arg2, arg3, arg4, arg5) {
  const value = 1 - arg;
  return 3 * value * value * (arg3 - arg2) + 6 * value * arg * (arg4 - arg3) + 3 * arg * arg * (arg5 - arg4);
}

function fn_Am(arg, arg2, arg3, arg4, arg5) {
  let value = (arg - arg2) / (arg5 - arg2);
  for (let count = 0; count < 8; count++) {
    const value2 = fn_zd(value, arg2, arg3, arg4, arg5) - arg;
    if (Math.abs(value2) < 1e-10) break;
    const value3 = fn_Tm(value, arg2, arg3, arg4, arg5);
    if (Math.abs(value3) < 1e-10) break;
    value = Math.max(0, Math.min(1, value - value2 / value3));
  }
  return value;
}

class Class_Mn {
  constructor(name, arg, arg2, arg3) {
    if (name === void 0) throw new Error("THREE.KeyframeTrack: track name is undefined");
    if (arg === void 0 || arg.length === 0) throw new Error("THREE.KeyframeTrack: no keyframes in track named " + name);
    this.name = name, this.times = fn_oi(arg, this.TimeBufferType), this.values = fn_oi(arg2, this.ValueBufferType), this.setInterpolation(arg3 || this.DefaultInterpolation);
  }
  static toJSON(arg) {
    const constructor = arg.constructor;
    let jSON;
    if (constructor.toJSON !== this.toJSON) jSON = constructor.toJSON(arg);else {
      jSON = {
        name: arg.name,
        times: fn_oi(arg.times, Array),
        values: fn_oi(arg.values, Array)
      };
      const interpolation = arg.getInterpolation();
      interpolation !== arg.DefaultInterpolation && (jSON.interpolation = interpolation), fn_Is(arg.settings) && (jSON.settings = {
        inTangents: fn_oi(arg.settings.inTangents, Array),
        outTangents: fn_oi(arg.settings.outTangents, Array)
      });
    }
    return jSON.type = arg.ValueTypeName, jSON;
  }
  InterpolantFactoryMethodDiscrete(arg) {
    return new Class_bm(this.times, this.values, this.getValueSize(), arg);
  }
  InterpolantFactoryMethodLinear(arg) {
    return new Class_ym(this.times, this.values, this.getValueSize(), arg);
  }
  InterpolantFactoryMethodSmooth(arg) {
    return new Class_Sm(this.times, this.values, this.getValueSize(), arg);
  }
  InterpolantFactoryMethodBezier(arg) {
    const value = new Class_Em(this.times, this.values, this.getValueSize(), arg);
    return this.settings && (value.inTangents = this.settings.inTangents, value.outTangents = this.settings.outTangents), value;
  }
  setInterpolation(arg) {
    let InterpolantFactoryMethodDiscrete;
    switch (arg) {
      case DefaultInterpolation:
        InterpolantFactoryMethodDiscrete = this.InterpolantFactoryMethodDiscrete;
        break;
      case LINEAR:
        InterpolantFactoryMethodDiscrete = this.InterpolantFactoryMethodLinear;
        break;
      case const_xa:
        InterpolantFactoryMethodDiscrete = this.InterpolantFactoryMethodSmooth;
        break;
      case const_fc:
        InterpolantFactoryMethodDiscrete = this.InterpolantFactoryMethodBezier;
        break;
    }
    if (InterpolantFactoryMethodDiscrete === void 0) {
      const value = "unsupported interpolation for " + this.ValueTypeName + " keyframe track named " + this.name;
      if (this.createInterpolant === void 0) if (arg !== this.DefaultInterpolation) this.setInterpolation(this.DefaultInterpolation);else throw new Error(value);
      return fn_Re("KeyframeTrack:", value), this;
    }
    return this.createInterpolant = InterpolantFactoryMethodDiscrete, this;
  }
  getInterpolation() {
    switch (this.createInterpolant) {
      case this.InterpolantFactoryMethodDiscrete:
        return DefaultInterpolation;
      case this.InterpolantFactoryMethodLinear:
        return LINEAR;
      case this.InterpolantFactoryMethodSmooth:
        return const_xa;
      case this.InterpolantFactoryMethodBezier:
        return const_fc;
    }
  }
  getValueSize() {
    return this.values.length / this.times.length;
  }
  shift(arg) {
    if (arg !== 0) {
      const times = this.times;
      for (let count = 0, length = times.length; count !== length; ++count) times[count] += arg;
      fn_Is(this.settings) && (fn_jc2(this.settings.inTangents, arg), fn_jc2(this.settings.outTangents, arg));
    }
    return this;
  }
  scale(arg) {
    if (arg !== 1) {
      const times = this.times;
      for (let count = 0, length = times.length; count !== length; ++count) times[count] *= arg;
      fn_Is(this.settings) && (fn_eu(this.settings.inTangents, arg), fn_eu(this.settings.outTangents, arg));
    }
    return this;
  }
  trim(arg, arg2) {
    const times = this.times,
      length = times.length;
    let count = 0,
      value = length - 1;
    for (; count !== length && times[count] < arg;) ++count;
    for (; value !== -1 && times[value] > arg2;) --value;
    if (++value, count !== 0 || value !== length) {
      count >= value && (value = Math.max(value, 1), count = value - 1);
      const valueSize = this.getValueSize();
      this.times = times.slice(count, value), this.values = this.values.slice(count * valueSize, value * valueSize);
    }
    return this;
  }
  validate() {
    let value = !0;
    const valueSize = this.getValueSize();
    valueSize - Math.floor(valueSize) !== 0 && (fn_Ne("KeyframeTrack: Invalid value size in track.", this), value = !1);
    const times = this.times,
      values = this.values,
      length = times.length;
    length === 0 && (fn_Ne("KeyframeTrack: Track is empty.", this), value = !1);
    let value2 = null;
    for (let count = 0; count !== length; count++) {
      const value3 = times[count];
      if (typeof value3 == "number" && isNaN(value3)) {
        fn_Ne("KeyframeTrack: Time is not a valid number.", this, count, value3), value = !1;
        break;
      }
      if (value2 !== null && value2 > value3) {
        fn_Ne("KeyframeTrack: Out of order keys.", this, count, value3, value2), value = !1;
        break;
      }
      value2 = value3;
    }
    if (values !== void 0 && fn_gp(values)) for (let count = 0, length2 = values.length; count !== length2; ++count) {
      const value3 = values[count];
      if (isNaN(value3)) {
        fn_Ne("KeyframeTrack: Value is not a valid number.", this, count, value3), value = !1;
        break;
      }
    }
    return value;
  }
  optimize() {
    const times = this.times.slice(),
      values = this.values.slice(),
      valueSize = this.getValueSize(),
      value = this.getInterpolation() === const_xa,
      value2 = times.length - 1;
    let count = 1;
    for (let count2 = 1; count2 < value2; ++count2) {
      let value3 = !1;
      const value4 = times[count2],
        value5 = times[count2 + 1];
      if (value4 !== value5 && (count2 !== 1 || value4 !== times[0])) if (value) value3 = !0;else {
        const value6 = count2 * valueSize,
          value7 = value6 - valueSize,
          value8 = value6 + valueSize;
        for (let count3 = 0; count3 !== valueSize; ++count3) {
          const value9 = values[value6 + count3];
          if (value9 !== values[value7 + count3] || value9 !== values[value8 + count3]) {
            value3 = !0;
            break;
          }
        }
      }
      if (value3) {
        if (count2 !== count) {
          times[count] = times[count2];
          const value6 = count2 * valueSize,
            value7 = count * valueSize;
          for (let count3 = 0; count3 !== valueSize; ++count3) values[value7 + count3] = values[value6 + count3];
        }
        ++count;
      }
    }
    if (value2 > 0) {
      times[count] = times[value2];
      for (let value3 = value2 * valueSize, value4 = count * valueSize, count2 = 0; count2 !== valueSize; ++count2) values[value4 + count2] = values[value3 + count2];
      ++count;
    }
    return count !== times.length ? (this.times = times.slice(0, count), this.values = values.slice(0, count * valueSize)) : (this.times = times, this.values = values), this;
  }
  clone() {
    const value = this.times.slice(),
      value2 = this.values.slice(),
      constructor = this.constructor,
      value3 = new constructor(this.name, value, value2);
    return value3.createInterpolant = this.createInterpolant, fn_Is(this.settings) && (value3.settings = {
      inTangents: this.settings.inTangents.slice(),
      outTangents: this.settings.outTangents.slice()
    }), value3;
  }
}

function fn_jc2(arg, arg2) {
  for (let count = 0, length = arg.length; count !== length; count += 2) arg[count] += arg2;
}

function fn_eu(arg, arg2) {
  for (let count = 0, length = arg.length; count !== length; count += 2) arg[count] *= arg2;
}

Class_Mn.prototype.ValueTypeName = "", Class_Mn.prototype.TimeBufferType = Float32Array, Class_Mn.prototype.ValueBufferType = Float32Array, Class_Mn.prototype.DefaultInterpolation = LINEAR;

class Class_hs extends Class_Mn {
  constructor(arg, arg2, arg3) {
    super(arg, arg2, arg3);
  }
}

Class_hs.prototype.ValueTypeName = "bool", Class_hs.prototype.ValueBufferType = Array, Class_hs.prototype.DefaultInterpolation = DefaultInterpolation, Class_hs.prototype.InterpolantFactoryMethodLinear = void 0, Class_hs.prototype.InterpolantFactoryMethodSmooth = void 0;

class Class_Hd extends Class_Mn {
  constructor(arg, arg2, arg3, arg4) {
    super(arg, arg2, arg3, arg4);
  }
}

Class_Hd.prototype.ValueTypeName = "color";

export class Class_Ks extends Class_Mn {
  constructor(arg, arg2, arg3, arg4) {
    super(arg, arg2, arg3, arg4);
  }
}

Class_Ks.prototype.ValueTypeName = "number";

class Class_wm extends Class_ds {
  constructor(arg, arg2, arg3, arg4) {
    super(arg, arg2, arg3, arg4);
  }
  interpolate_(arg, arg2, arg3, arg4) {
    const resultBuffer = this.resultBuffer,
      sampleValues = this.sampleValues,
      valueSize = this.valueSize,
      value = (arg3 - arg2) / (arg4 - arg2);
    let value2 = arg * valueSize;
    for (let value3 = value2 + valueSize; value2 !== value3; value2 += 4) Class_Kn.slerpFlat(resultBuffer, 0, sampleValues, value2 - valueSize, sampleValues, value2, value);
    return resultBuffer;
  }
}

export class Class_Zs extends Class_Mn {
  constructor(arg, arg2, arg3, arg4) {
    super(arg, arg2, arg3, arg4);
  }
  InterpolantFactoryMethodLinear(arg) {
    return new Class_wm(this.times, this.values, this.getValueSize(), arg);
  }
}

Class_Zs.prototype.ValueTypeName = "quaternion", Class_Zs.prototype.InterpolantFactoryMethodSmooth = void 0;

class Class_fs extends Class_Mn {
  constructor(arg, arg2, arg3) {
    super(arg, arg2, arg3);
  }
}

Class_fs.prototype.ValueTypeName = "string", Class_fs.prototype.ValueBufferType = Array, Class_fs.prototype.DefaultInterpolation = DefaultInterpolation, Class_fs.prototype.InterpolantFactoryMethodLinear = void 0, Class_fs.prototype.InterpolantFactoryMethodSmooth = void 0;

export class Class_ea extends Class_Mn {
  constructor(arg, arg2, arg3, arg4) {
    super(arg, arg2, arg3, arg4);
  }
}

Class_ea.prototype.ValueTypeName = "vector";

export class Class_Rm2 {
  constructor(name = "", duration = -1, tracks = [], blendMode = const_rp) {
    this.name = name, this.tracks = tracks, this.duration = duration, this.blendMode = blendMode, this.uuid = generateUUID(), this.userData = {}, this.duration < 0 && this.resetDuration();
  }
  static parse(arg) {
    const list = [],
      tracks = arg.tracks,
      value = 1 / (arg.fps || 1);
    for (let count = 0, length = tracks.length; count !== length; ++count) list.push(fn_Pm(tracks[count]).scale(value));
    const value2 = new this(arg.name, arg.duration, list, arg.blendMode);
    return value2.uuid = arg.uuid, value2.userData = JSON.parse(arg.userData || "{}"), value2;
  }
  static toJSON(arg) {
    const tracks = [],
      tracks2 = arg.tracks,
      value = {
        name: arg.name,
        duration: arg.duration,
        tracks,
        uuid: arg.uuid,
        blendMode: arg.blendMode,
        userData: JSON.stringify(arg.userData)
      };
    for (let count = 0, length = tracks2.length; count !== length; ++count) tracks.push(Class_Mn.toJSON(tracks2[count]));
    return value;
  }
  static CreateFromMorphTargetSequence(arg, arg2, arg3, arg4) {
    const length = arg2.length,
      list = [];
    for (let count = 0; count < length; count++) {
      let list2 = [],
        list3 = [];
      list2.push((count + length - 1) % length, count, (count + 1) % length), list3.push(0, 1, 0);
      const value = fn_vm(list2);
      list2 = fn_Qc(list2, 1, value), list3 = fn_Qc(list3, 1, value), !arg4 && list2[0] === 0 && (list2.push(length), list3.push(list3[0])), list.push(new Class_Ks(".morphTargetInfluences[" + arg2[count].name + "]", list2, list3).scale(1 / arg3));
    }
    return new this(arg, -1, list);
  }
  static findByName(arg, arg2) {
    let value = arg;
    if (!Array.isArray(arg)) {
      const value2 = arg;
      value = value2.geometry && value2.geometry.animations || value2.animations;
    }
    for (let count = 0; count < value.length; count++) if (value[count].name === arg2) return value[count];
    return null;
  }
  static CreateClipsFromMorphTargetSequences(arg, arg2, arg3) {
    const value = {},
      value2 = /^([\w-]*?)([\d]+)$/;
    for (let count = 0, length = arg.length; count < length; count++) {
      const value3 = arg[count],
        value4 = value3.name.match(value2);
      if (value4 && value4.length > 1) {
        const value5 = value4[1];
        let value6 = value[value5];
        value6 || (value[value5] = value6 = []), value6.push(value3);
      }
    }
    const list = [];
    for (const value3 in value) list.push(this.CreateFromMorphTargetSequence(value3, value[value3], arg2, arg3));
    return list;
  }
  resetDuration() {
    const tracks = this.tracks;
    let duration = 0;
    for (let count = 0, length = tracks.length; count !== length; ++count) {
      const value = this.tracks[count];
      duration = Math.max(duration, value.times[value.times.length - 1]);
    }
    return this.duration = duration, this;
  }
  trim() {
    for (let count = 0; count < this.tracks.length; count++) this.tracks[count].trim(0, this.duration);
    return this;
  }
  validate() {
    let value = !0;
    for (let count = 0; count < this.tracks.length; count++) value = value && this.tracks[count].validate();
    return value;
  }
  optimize() {
    for (let count = 0; count < this.tracks.length; count++) this.tracks[count].optimize();
    return this;
  }
  clone() {
    const list = [];
    for (let count = 0; count < this.tracks.length; count++) list.push(this.tracks[count].clone());
    const value = new this.constructor(this.name, this.duration, list, this.blendMode);
    return value.userData = JSON.parse(JSON.stringify(this.userData)), value;
  }
  toJSON() {
    return this.constructor.toJSON(this);
  }
}

function fn_Cm(arg) {
  switch (arg.toLowerCase()) {
    case "scalar":
    case "double":
    case "float":
    case "number":
    case "integer":
      return Class_Ks;
    case "vector":
    case "vector2":
    case "vector3":
    case "vector4":
      return Class_ea;
    case "color":
      return Class_Hd;
    case "quaternion":
      return Class_Zs;
    case "bool":
    case "boolean":
      return Class_hs;
    case "string":
      return Class_fs;
  }
  throw new Error("THREE.KeyframeTrack: Unsupported typeName: " + arg);
}

function fn_Pm(arg) {
  if (arg.type === void 0) throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");
  const value = fn_Cm(arg.type);
  if (arg.times === void 0) {
    const times = [],
      values = [];
    fn_Mm(arg.keys, times, values, "value"), arg.times = times, arg.values = values;
  }
  let value2;
  return value.parse !== void 0 ? value2 = value.parse(arg) : value2 = new value(arg.name, arg.times, arg.values, arg.interpolation), fn_Is(arg.settings) && (value2.settings = {
    inTangents: fn_oi(arg.settings.inTangents, Float32Array),
    outTangents: fn_oi(arg.settings.outTangents, Float32Array)
  }), value2;
}

const const_Xn = {
  enabled: !1,
  files: {},
  add: function (arg, arg2) {
    this.enabled !== !1 && (fn_tu(arg) || (this.files[arg] = arg2));
  },
  get: function (arg) {
    if (this.enabled !== !1 && !fn_tu(arg)) return this.files[arg];
  },
  remove: function (arg) {
    delete this.files[arg];
  },
  clear: function () {
    this.files = {};
  }
};

function fn_tu(arg) {
  try {
    const value = arg.slice(arg.indexOf(":") + 1);
    return new URL(value).protocol === "blob:";
  } catch {
    return !1;
  }
}

class Class_Lm2 {
  constructor(onLoad, onProgress, onError) {
    const value = this;
    let value2 = !1,
      count = 0,
      count2 = 0,
      value3;
    const list = [];
    this.onStart = void 0, this.onLoad = onLoad, this.onProgress = onProgress, this.onError = onError, this._abortController = null, this.itemStart = function (arg) {
      count2++, value2 === !1 && value.onStart !== void 0 && value.onStart(arg, count, count2), value2 = !0;
    }, this.itemEnd = function (arg) {
      count++, value.onProgress !== void 0 && value.onProgress(arg, count, count2), count === count2 && (value2 = !1, value.onLoad !== void 0 && value.onLoad());
    }, this.itemError = function (arg) {
      value.onError !== void 0 && value.onError(arg);
    }, this.resolveURL = function (arg) {
      return arg = arg.normalize("NFC"), value3 ? value3(arg) : arg;
    }, this.setURLModifier = function (arg) {
      return value3 = arg, this;
    }, this.addHandler = function (arg, arg2) {
      return list.push(arg, arg2), this;
    }, this.removeHandler = function (arg) {
      const value4 = list.indexOf(arg);
      return value4 !== -1 && list.splice(value4, 2), this;
    }, this.getHandler = function (arg) {
      for (let count3 = 0, length = list.length; count3 < length; count3 += 2) {
        const value4 = list[count3],
          value5 = list[count3 + 1];
        if (value4.global && (value4.lastIndex = 0), value4.test(arg)) return value5;
      }
      return null;
    }, this.abort = function () {
      return this.abortController.abort(), this._abortController = null, this;
    };
  }
  get abortController() {
    return this._abortController || (this._abortController = new AbortController()), this._abortController;
  }
}

const const_Im = new Class_Lm2();

export class Class_ps {
  constructor(arg) {
    this.manager = arg !== void 0 ? arg : const_Im, this.crossOrigin = "anonymous", this.withCredentials = !1, this.path = "", this.resourcePath = "", this.requestHeader = {}, this.priority = "auto", this.cache = "default", typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", {
      detail: this
    }));
  }
  load() {}
  loadAsync(arg, arg2) {
    const value = this;
    return new Promise(function (resolve, reject) {
      value.load(arg, resolve, arg2, reject);
    });
  }
  parse() {}
  setCrossOrigin(crossOrigin) {
    return this.crossOrigin = crossOrigin, this;
  }
  setWithCredentials(withCredentials) {
    return this.withCredentials = withCredentials, this;
  }
  setPath(path) {
    return this.path = path, this;
  }
  setResourcePath(resourcePath) {
    return this.resourcePath = resourcePath, this;
  }
  setRequestHeader(requestHeader) {
    return this.requestHeader = requestHeader, this;
  }
  setPriority(priority) {
    return this.priority = priority, this;
  }
  setCache(cache) {
    return this.cache = cache, this;
  }
  abort() {
    return this;
  }
}

Class_ps.DEFAULT_MATERIAL_NAME = "__DEFAULT";

const const_Vn = {};

class Class_Nm2 extends Error {
  constructor(arg, response) {
    super(arg), this.response = response;
  }
}

export class Class_Gd extends Class_ps {
  constructor(arg) {
    super(arg), this.mimeType = "", this.responseType = "", this._abortController = new AbortController();
  }
  load(arg, handleLoad, handleProgress, handleError) {
    arg === void 0 && (arg = ""), this.path !== void 0 && (arg = this.path + arg), arg = this.manager.resolveURL(arg);
    const value = const_Xn.get(`file:${arg}`);
    if (value !== void 0) {
      this.manager.itemStart(arg), setTimeout(() => {
        handleLoad && handleLoad(value), this.manager.itemEnd(arg);
      }, 0);
      return;
    }
    if (const_Vn[arg] !== void 0) {
      const_Vn[arg].push({
        onLoad: handleLoad,
        onProgress: handleProgress,
        onError: handleError
      });
      return;
    }
    const_Vn[arg] = [], const_Vn[arg].push({
      onLoad: handleLoad,
      onProgress: handleProgress,
      onError: handleError
    });
    const request = new Request(arg, {
        headers: new Headers(this.requestHeader),
        credentials: this.withCredentials ? "include" : "same-origin",
        priority: this.priority,
        cache: this.cache,
        signal: typeof AbortSignal.any == "function" ? AbortSignal.any([this._abortController.signal, this.manager.abortController.signal]) : this._abortController.signal
      }),
      mimeType = this.mimeType,
      responseType = this.responseType;
    fetch(request).then(result => {
      if (result.status === 200 || result.status === 0) {
        if (result.status === 0 && fn_Re("FileLoader: HTTP Status 0 received."), typeof ReadableStream > "u" || result.body === void 0 || result.body.getReader === void 0) return result;
        const value2 = const_Vn[arg],
          reader = result.body.getReader(),
          value3 = result.headers.get("X-File-Size") || result.headers.get("Content-Length"),
          total = value3 ? parseInt(value3) : 0,
          lengthComputable = total !== 0;
        let loaded = 0;
        const readableStream = new ReadableStream({
          start(arg2) {
            fn();
            function fn() {
              reader.read().then(({
                done,
                value: value4
              }) => {
                if (done) arg2.close();else {
                  loaded += value4.byteLength;
                  const progressEvent = new ProgressEvent("progress", {
                    lengthComputable,
                    loaded,
                    total
                  });
                  for (let count = 0, length = value2.length; count < length; count++) {
                    const value5 = value2[count];
                    value5.onProgress && value5.onProgress(progressEvent);
                  }
                  arg2.enqueue(value4), fn();
                }
              }, result2 => {
                arg2.error(result2);
              });
            }
          }
        });
        return new Response(readableStream);
      } else throw new Class_Nm2(`fetch for "${result.url}" responded with ${result.status}: ${result.statusText}`, result);
    }).then(result => {
      switch (responseType) {
        case "arraybuffer":
          return result.arrayBuffer();
        case "blob":
          return result.blob();
        case "document":
          return result.text().then(result2 => new DOMParser().parseFromString(result2, mimeType));
        case "json":
          return result.json();
        default:
          if (mimeType === "") return result.text();
          {
            const value2 = /charset="?([^;"\s]*)"?/i.exec(mimeType),
              value3 = value2 && value2[1] ? value2[1].toLowerCase() : void 0,
              textDecoder = new TextDecoder(value3);
            return result.arrayBuffer().then(result2 => textDecoder.decode(result2));
          }
      }
    }).then(result => {
      const_Xn.add(`file:${arg}`, result);
      const value2 = const_Vn[arg];
      delete const_Vn[arg];
      for (let count = 0, length = value2.length; count < length; count++) {
        const value3 = value2[count];
        value3.onLoad && value3.onLoad(result);
      }
    }).catch(error => {
      const value2 = const_Vn[arg];
      if (value2 === void 0) throw this.manager.itemError(arg), error;
      delete const_Vn[arg];
      for (let count = 0, length = value2.length; count < length; count++) {
        const value3 = value2[count];
        value3.onError && value3.onError(error);
      }
      this.manager.itemError(arg);
    }).finally(() => {
      this.manager.itemEnd(arg);
    }), this.manager.itemStart(arg);
  }
  setResponseType(responseType) {
    return this.responseType = responseType, this;
  }
  setMimeType(mimeType) {
    return this.mimeType = mimeType, this;
  }
  abort() {
    return this._abortController.abort(), this._abortController = new AbortController(), this;
  }
}

const weakMap = new WeakMap();

class Class_Dm2 extends Class_ps {
  constructor(arg) {
    super(arg);
  }
  load(src, handleLoad, arg, handleError) {
    this.path !== void 0 && (src = this.path + src), src = this.manager.resolveURL(src);
    const value = this,
      value2 = const_Xn.get(`image:${src}`);
    if (value2 !== void 0) {
      if (value2.complete === !0) value.manager.itemStart(src), setTimeout(function () {
        handleLoad && handleLoad(value2), value.manager.itemEnd(src);
      }, 0);else {
        let value4 = weakMap.get(value2);
        value4 === void 0 && (value4 = [], weakMap.set(value2, value4)), value4.push({
          onLoad: handleLoad,
          onError: handleError
        });
      }
      return value2;
    }
    const value3 = fn_Ys("img");
    function fn() {
      fn3(), handleLoad && handleLoad(this);
      const value4 = weakMap.get(this) || [];
      for (let count = 0; count < value4.length; count++) {
        const value5 = value4[count];
        value5.onLoad && value5.onLoad(this);
      }
      weakMap.delete(this), value.manager.itemEnd(src);
    }
    function fn2(arg2) {
      fn3(), handleError && handleError(arg2), const_Xn.remove(`image:${src}`);
      const value4 = weakMap.get(this) || [];
      for (let count = 0; count < value4.length; count++) {
        const value5 = value4[count];
        value5.onError && value5.onError(arg2);
      }
      weakMap.delete(this), value.manager.itemError(src), value.manager.itemEnd(src);
    }
    function fn3() {
      value3.removeEventListener("load", fn, !1), value3.removeEventListener("error", fn2, !1);
    }
    return value3.addEventListener("load", fn, !1), value3.addEventListener("error", fn2, !1), src.slice(0, 5) !== "data:" && this.crossOrigin !== void 0 && (value3.crossOrigin = this.crossOrigin), const_Xn.add(`image:${src}`, value3), value.manager.itemStart(src), value3.fetchPriority = this.priority, value3.src = src, value3;
  }
}

export class Class_Um2 extends Class_ps {
  constructor(arg) {
    super(arg);
  }
  load(arg, arg2, arg3, arg4) {
    const value = new Class_Mt(),
      value2 = new Class_Dm2(this.manager);
    return value2.setPriority(this.priority), value2.setCache(this.cache), value2.setCrossOrigin(this.crossOrigin), value2.setPath(this.path), value2.load(arg, function (image) {
      value.image = image, value.needsUpdate = !0, arg2 !== void 0 && arg2(value);
    }, arg3, arg4), value;
  }
}

class Class_er extends Class_ct {
  static registerNode(_lightNode) {
    this.prototype._lightNode = _lightNode;
  }
  constructor(arg, intensity = 1) {
    super(), this.isLight = !0, this.type = "Light", this.color = new Class_Ae(arg), this.intensity = intensity;
  }
  copy(arg, arg2) {
    return super.copy(arg, arg2), this.color.copy(arg.color), this.intensity = arg.intensity, this;
  }
  toJSON(arg) {
    const jSON = super.toJSON(arg);
    return jSON.object.color = this.color.getHex(), jSON.object.intensity = this.intensity, jSON;
  }
}

export class Class_Fm extends Class_er {
  constructor(arg, arg2, arg3) {
    super(arg, arg3), this.isHemisphereLight = !0, this.type = "HemisphereLight", this.position.copy(Class_ct.DEFAULT_UP), this.updateMatrix(), this.groundColor = new Class_Ae(arg2);
  }
  copy(arg, arg2) {
    return super.copy(arg, arg2), this.groundColor.copy(arg.groundColor), this;
  }
  toJSON(arg) {
    const jSON = super.toJSON(arg);
    return jSON.object.groundColor = this.groundColor.getHex(), jSON;
  }
}

const const_Wa2 = new Class_ia();

const const_nu = new Class_Ul();

const const_iu = new Class_Ul();

class Class_Rl {
  constructor(camera) {
    this.camera = camera, this.intensity = 1, this.bias = 0, this.biasNode = null, this.normalBias = 0, this.radius = 1, this.blurSamples = 8, this.mapSize = new Class_Dl(512, 512), this.mapType = const_jt, this.map = null, this.mapPass = null, this.matrix = new Class_ia(), this.autoUpdate = !0, this.needsUpdate = !1, this._frustum = new Class_Ss(), this._frameExtents = new Class_Dl(1, 1), this._viewportCount = 1, this._viewports = [new Class_Ol(0, 0, 1, 1)];
  }
  getViewportCount() {
    return this._viewportCount;
  }
  getCamera() {
    return this.camera;
  }
  getFrustum() {
    return this._frustum;
  }
  updateMatrices(arg) {
    const camera = this.camera;
    const_nu.setFromMatrixPosition(arg.matrixWorld), camera.position.copy(const_nu), const_iu.setFromMatrixPosition(arg.target.matrixWorld), camera.lookAt(const_iu), camera.updateMatrixWorld(), this._updateMatrix(camera, this.matrix, this._frustum);
  }
  _updateMatrix(arg, arg2, arg3, arg4) {
    const_Wa2.multiplyMatrices(arg.projectionMatrix, arg.matrixWorldInverse), arg3.setFromProjectionMatrix(const_Wa2, arg.coordinateSystem, arg.reversedDepth);
    const _frameExtents = this._frameExtents,
      value = arg4 ? arg4.z / _frameExtents.x : 1,
      value2 = arg4 ? arg4.w / _frameExtents.y : 1,
      value3 = arg4 ? arg4.x / _frameExtents.x : 0,
      value4 = arg4 ? arg4.y / _frameExtents.y : 0;
    arg.coordinateSystem === const_Xs || arg.reversedDepth ? arg2.set(.5 * value, 0, 0, .5 * value + value3, 0, .5 * value2, 0, .5 * value2 + value4, 0, 0, 1, 0, 0, 0, 0, 1) : arg2.set(.5 * value, 0, 0, .5 * value + value3, 0, .5 * value2, 0, .5 * value2 + value4, 0, 0, .5, .5, 0, 0, 0, 1), arg2.multiply(const_Wa2);
  }
  getViewport(arg) {
    return this._viewports[arg];
  }
  getFrameExtents() {
    return this._frameExtents;
  }
  dispose() {
    this.map && this.map.dispose(), this.mapPass && this.mapPass.dispose();
  }
  copy(arg) {
    return this.camera = arg.camera.clone(), this.intensity = arg.intensity, this.bias = arg.bias, this.radius = arg.radius, this.autoUpdate = arg.autoUpdate, this.needsUpdate = arg.needsUpdate, this.normalBias = arg.normalBias, this.blurSamples = arg.blurSamples, this.mapSize.copy(arg.mapSize), this.mapType = arg.mapType, this.biasNode = arg.biasNode, this;
  }
  clone() {
    return new this.constructor().copy(this);
  }
  toJSON() {
    const value = {};
    return value.intensity = this.intensity, value.bias = this.bias, value.normalBias = this.normalBias, value.radius = this.radius, value.blurSamples = this.blurSamples, value.mapSize = this.mapSize.toArray(), value.mapType = this.mapType, value.camera = this.camera.toJSON(!1).object, delete value.camera.matrix, value;
  }
}

const const_Pr2 = new Class_Ul();

const const_Lr2 = new Class_Kn();

const const_yn = new Class_Ul();

class Class_Vd extends Class_ct {
  constructor() {
    super(), this.isCamera = !0, this.type = "Camera", this.matrixWorldInverse = new Class_ia(), this.projectionMatrix = new Class_ia(), this.projectionMatrixInverse = new Class_ia(), this.coordinateSystem = coordinateSystem, this._reversedDepth = !1;
  }
  get reversedDepth() {
    return this._reversedDepth;
  }
  copy(arg, arg2) {
    return super.copy(arg, arg2), this.matrixWorldInverse.copy(arg.matrixWorldInverse), this.projectionMatrix.copy(arg.projectionMatrix), this.projectionMatrixInverse.copy(arg.projectionMatrixInverse), this.coordinateSystem = arg.coordinateSystem, this;
  }
  getWorldDirection(arg) {
    return super.getWorldDirection(arg).negate();
  }
  updateMatrixWorld(arg) {
    super.updateMatrixWorld(arg), this.matrixWorld.decompose(const_Pr2, const_Lr2, const_yn), const_yn.x === 1 && const_yn.y === 1 && const_yn.z === 1 ? this.matrixWorldInverse.copy(this.matrixWorld).invert() : this.matrixWorldInverse.compose(const_Pr2, const_Lr2, const_yn.set(1, 1, 1)).invert();
  }
  updateWorldMatrix(arg, arg2, arg3 = !1) {
    super.updateWorldMatrix(arg, arg2, arg3), this.matrixWorld.decompose(const_Pr2, const_Lr2, const_yn), const_yn.x === 1 && const_yn.y === 1 && const_yn.z === 1 ? this.matrixWorldInverse.copy(this.matrixWorld).invert() : this.matrixWorldInverse.compose(const_Pr2, const_Lr2, const_yn.set(1, 1, 1)).invert();
  }
  clone() {
    return new this.constructor().copy(this);
  }
}

const const_si2 = new Class_Ul();

const const_su = new Class_Dl();

const const_ru = new Class_Dl();

export class Class_Kt extends Class_Vd {
  constructor(fov = 50, aspect = 1, near = .1, far = 2e3) {
    super(), this.isPerspectiveCamera = !0, this.type = "PerspectiveCamera", this.fov = fov, this.zoom = 1, this.near = near, this.far = far, this.focus = 10, this.aspect = aspect, this.view = null, this.filmGauge = 35, this.filmOffset = 0, this.updateProjectionMatrix();
  }
  copy(arg, arg2) {
    return super.copy(arg, arg2), this.fov = arg.fov, this.zoom = arg.zoom, this.near = arg.near, this.far = arg.far, this.focus = arg.focus, this.aspect = arg.aspect, this.view = arg.view === null ? null : Object.assign({}, arg.view), this.filmGauge = arg.filmGauge, this.filmOffset = arg.filmOffset, this;
  }
  setFocalLength(arg) {
    const value = .5 * this.getFilmHeight() / arg;
    this.fov = RAD2DEG * 2 * Math.atan(value), this.updateProjectionMatrix();
  }
  getFocalLength() {
    const value = Math.tan(DEG2RAD * .5 * this.fov);
    return .5 * this.getFilmHeight() / value;
  }
  getEffectiveFOV() {
    return RAD2DEG * 2 * Math.atan(Math.tan(DEG2RAD * .5 * this.fov) / this.zoom);
  }
  getFilmWidth() {
    return this.filmGauge * Math.min(this.aspect, 1);
  }
  getFilmHeight() {
    return this.filmGauge / Math.max(this.aspect, 1);
  }
  getViewBounds(arg, arg2, arg3) {
    const_si2.set(-1, -1, .5).applyMatrix4(this.projectionMatrixInverse), arg2.set(const_si2.x, const_si2.y).multiplyScalar(-arg / const_si2.z), const_si2.set(1, 1, .5).applyMatrix4(this.projectionMatrixInverse), arg3.set(const_si2.x, const_si2.y).multiplyScalar(-arg / const_si2.z);
  }
  getViewSize(arg, arg2) {
    return this.getViewBounds(arg, const_su, const_ru), arg2.subVectors(const_ru, const_su);
  }
  setViewOffset(fullWidth, fullHeight, offsetX, offsetY, width, height) {
    this.aspect = fullWidth / fullHeight, this.view === null && (this.view = {
      enabled: !0,
      fullWidth: 1,
      fullHeight: 1,
      offsetX: 0,
      offsetY: 0,
      width: 1,
      height: 1
    }), this.view.enabled = !0, this.view.fullWidth = fullWidth, this.view.fullHeight = fullHeight, this.view.offsetX = offsetX, this.view.offsetY = offsetY, this.view.width = width, this.view.height = height, this.updateProjectionMatrix();
  }
  clearViewOffset() {
    this.view !== null && (this.view.enabled = !1), this.updateProjectionMatrix();
  }
  updateProjectionMatrix() {
    const near = this.near;
    let value = near * Math.tan(DEG2RAD * .5 * this.fov) / this.zoom,
      value2 = 2 * value,
      value3 = this.aspect * value2,
      value4 = -.5 * value3;
    const view = this.view;
    if (this.view !== null && this.view.enabled) {
      const fullWidth = view.fullWidth,
        fullHeight = view.fullHeight;
      value4 += view.offsetX * value3 / fullWidth, value -= view.offsetY * value2 / fullHeight, value3 *= view.width / fullWidth, value2 *= view.height / fullHeight;
    }
    const filmOffset = this.filmOffset;
    filmOffset !== 0 && (value4 += near * filmOffset / this.getFilmWidth()), this.projectionMatrix.makePerspective(value4, value4 + value3, value, value - value2, near, this.far, this.coordinateSystem, this.reversedDepth), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
  }
  toJSON(arg) {
    const jSON = super.toJSON(arg);
    return jSON.object.fov = this.fov, jSON.object.zoom = this.zoom, jSON.object.near = this.near, jSON.object.far = this.far, jSON.object.focus = this.focus, jSON.object.aspect = this.aspect, this.view !== null && (jSON.object.view = Object.assign({}, this.view)), jSON.object.filmGauge = this.filmGauge, jSON.object.filmOffset = this.filmOffset, jSON;
  }
}

class Class_Om extends Class_Rl {
  constructor() {
    super(new Class_Kt(50, 1, .5, 500)), this.isSpotLightShadow = !0, this.focus = 1, this.aspect = 1;
  }
  updateMatrices(arg) {
    const camera = this.camera,
      fov = RAD2DEG * 2 * arg.angle * this.focus,
      aspect = this.mapSize.width / this.mapSize.height * this.aspect,
      distance = arg.distance || camera.far;
    (fov !== camera.fov || aspect !== camera.aspect || distance !== camera.far) && (camera.fov = fov, camera.aspect = aspect, camera.far = distance, camera.updateProjectionMatrix()), super.updateMatrices(arg);
  }
  copy(arg) {
    return super.copy(arg), this.focus = arg.focus, this.aspect = arg.aspect, this;
  }
  toJSON() {
    const jSON = super.toJSON();
    return jSON.focus = this.focus, jSON.aspect = this.aspect, jSON;
  }
}

export class Class_Bm2 extends Class_er {
  constructor(arg, arg2, distance = 0, angle = Math.PI / 3, penumbra = 0, decay = 2) {
    super(arg, arg2), this.isSpotLight = !0, this.type = "SpotLight", this.position.copy(Class_ct.DEFAULT_UP), this.updateMatrix(), this.target = new Class_ct(), this.distance = distance, this.angle = angle, this.penumbra = penumbra, this.decay = decay, this.map = null, this.shadow = new Class_Om();
  }
  get power() {
    return this.intensity * Math.PI;
  }
  set power(arg) {
    this.intensity = arg / Math.PI;
  }
  dispose() {
    super.dispose(), this.shadow.dispose();
  }
  copy(arg, arg2) {
    return super.copy(arg, arg2), this.distance = arg.distance, this.angle = arg.angle, this.penumbra = arg.penumbra, this.decay = arg.decay, this.target = arg.target.clone(), this.map = arg.map, this.shadow = arg.shadow.clone(), this;
  }
  toJSON(arg) {
    const jSON = super.toJSON(arg);
    return jSON.object.distance = this.distance, jSON.object.angle = this.angle, jSON.object.decay = this.decay, jSON.object.penumbra = this.penumbra, jSON.object.target = this.target.uuid, this.map && this.map.isTexture && (jSON.object.map = this.map.toJSON(arg).uuid), jSON.object.shadow = this.shadow.toJSON(), jSON;
  }
}

class Class_km extends Class_Rl {
  constructor() {
    super(new Class_Kt(90, 1, .5, 500)), this.isPointLightShadow = !0;
  }
}

export class Class_zm extends Class_er {
  constructor(arg, arg2, distance = 0, decay = 2) {
    super(arg, arg2), this.isPointLight = !0, this.type = "PointLight", this.distance = distance, this.decay = decay, this.shadow = new Class_km();
  }
  get power() {
    return this.intensity * 4 * Math.PI;
  }
  set power(arg) {
    this.intensity = arg / (4 * Math.PI);
  }
  dispose() {
    super.dispose(), this.shadow.dispose();
  }
  copy(arg, arg2) {
    return super.copy(arg, arg2), this.distance = arg.distance, this.decay = arg.decay, this.shadow = arg.shadow.clone(), this;
  }
  toJSON(arg) {
    const jSON = super.toJSON(arg);
    return jSON.object.distance = this.distance, jSON.object.decay = this.decay, jSON.object.shadow = this.shadow.toJSON(), jSON;
  }
}

export class Class_Cl extends Class_Vd {
  constructor(left = -1, right = 1, top = 1, bottom = -1, near = .1, far = 2e3) {
    super(), this.isOrthographicCamera = !0, this.type = "OrthographicCamera", this.zoom = 1, this.view = null, this.left = left, this.right = right, this.top = top, this.bottom = bottom, this.near = near, this.far = far, this.updateProjectionMatrix();
  }
  copy(arg, arg2) {
    return super.copy(arg, arg2), this.left = arg.left, this.right = arg.right, this.top = arg.top, this.bottom = arg.bottom, this.near = arg.near, this.far = arg.far, this.zoom = arg.zoom, this.view = arg.view === null ? null : Object.assign({}, arg.view), this;
  }
  setViewOffset(fullWidth, fullHeight, offsetX, offsetY, width, height) {
    this.view === null && (this.view = {
      enabled: !0,
      fullWidth: 1,
      fullHeight: 1,
      offsetX: 0,
      offsetY: 0,
      width: 1,
      height: 1
    }), this.view.enabled = !0, this.view.fullWidth = fullWidth, this.view.fullHeight = fullHeight, this.view.offsetX = offsetX, this.view.offsetY = offsetY, this.view.width = width, this.view.height = height, this.updateProjectionMatrix();
  }
  clearViewOffset() {
    this.view !== null && (this.view.enabled = !1), this.updateProjectionMatrix();
  }
  updateProjectionMatrix() {
    const value = (this.right - this.left) / (2 * this.zoom),
      value2 = (this.top - this.bottom) / (2 * this.zoom),
      value3 = (this.right + this.left) / 2,
      value4 = (this.top + this.bottom) / 2;
    let value5 = value3 - value,
      value6 = value3 + value,
      value7 = value4 + value2,
      value8 = value4 - value2;
    if (this.view !== null && this.view.enabled) {
      const value9 = (this.right - this.left) / this.view.fullWidth / this.zoom,
        value10 = (this.top - this.bottom) / this.view.fullHeight / this.zoom;
      value5 += value9 * this.view.offsetX, value6 = value5 + value9 * this.view.width, value7 -= value10 * this.view.offsetY, value8 = value7 - value10 * this.view.height;
    }
    this.projectionMatrix.makeOrthographic(value5, value6, value7, value8, this.near, this.far, this.coordinateSystem, this.reversedDepth), this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
  }
  toJSON(arg) {
    const jSON = super.toJSON(arg);
    return jSON.object.zoom = this.zoom, jSON.object.left = this.left, jSON.object.right = this.right, jSON.object.top = this.top, jSON.object.bottom = this.bottom, jSON.object.near = this.near, jSON.object.far = this.far, this.view !== null && (jSON.object.view = Object.assign({}, this.view)), jSON;
  }
}

class Class_Hm extends Class_Rl {
  constructor() {
    super(new Class_Cl(-5, 5, 5, -5, .5, 500)), this.isDirectionalLightShadow = !0;
  }
}

export class Class_So extends Class_er {
  constructor(arg, arg2) {
    super(arg, arg2), this.isDirectionalLight = !0, this.type = "DirectionalLight", this.position.copy(Class_ct.DEFAULT_UP), this.updateMatrix(), this.target = new Class_ct(), this.shadow = new Class_Hm();
  }
  dispose() {
    super.dispose(), this.shadow.dispose();
  }
  copy(arg) {
    return super.copy(arg), this.target = arg.target.clone(), this.shadow = arg.shadow.clone(), this;
  }
  toJSON(arg) {
    const jSON = super.toJSON(arg);
    return jSON.object.shadow = this.shadow.toJSON(), jSON.object.target = this.target.uuid, jSON;
  }
}

export class Class_Gm2 extends Class_er {
  constructor(arg, arg2) {
    super(arg, arg2), this.isAmbientLight = !0, this.type = "AmbientLight";
  }
}

export class Class_Bs {
  static extractUrlBase(arg) {
    const value = arg.lastIndexOf("/");
    return value === -1 ? "./" : arg.slice(0, value + 1);
  }
  static resolveURL(arg, arg2) {
    return typeof arg != "string" || arg === "" ? "" : (/^https?:\/\//i.test(arg2) && /^\//.test(arg) && (arg2 = arg2.replace(/(^https?:\/\/[^\/]+).*/i, "$1")), /^(https?:)?\/\//i.test(arg) || /^data:.*,.*$/i.test(arg) || /^blob:.*$/i.test(arg) ? arg : arg2 + arg);
  }
}

const weakMap2 = new WeakMap();

export class Class_Vm extends Class_ps {
  constructor(arg) {
    super(arg), this.isImageBitmapLoader = !0, typeof createImageBitmap > "u" && fn_Re("ImageBitmapLoader: createImageBitmap() not supported."), typeof fetch > "u" && fn_Re("ImageBitmapLoader: fetch() not supported."), this.options = {
      premultiplyAlpha: "none"
    }, this._abortController = new AbortController();
  }
  setOptions(options) {
    return this.options = options, this;
  }
  load(arg, arg2, arg3, arg4) {
    arg === void 0 && (arg = ""), this.path !== void 0 && (arg = this.path + arg), arg = this.manager.resolveURL(arg);
    const value = this,
      value2 = const_Xn.get(`image-bitmap:${arg}`);
    if (value2 !== void 0) {
      if (value.manager.itemStart(arg), value2.then) {
        value2.then(result => {
          weakMap2.has(value2) === !0 ? (arg4 && arg4(weakMap2.get(value2)), value.manager.itemError(arg), value.manager.itemEnd(arg)) : (arg2 && arg2(result), value.manager.itemEnd(arg));
        });
        return;
      }
      setTimeout(function () {
        arg2 && arg2(value2), value.manager.itemEnd(arg);
      }, 0);
      return;
    }
    const value3 = {};
    value3.credentials = this.withCredentials || this.crossOrigin !== "anonymous" ? "include" : "same-origin", value3.headers = this.requestHeader, value3.priority = this.priority, value3.cache = this.cache, value3.signal = typeof AbortSignal.any == "function" ? AbortSignal.any([this._abortController.signal, this.manager.abortController.signal]) : this._abortController.signal;
    const value4 = fetch(arg, value3).then(function (result) {
      return result.blob();
    }).then(function (result) {
      return createImageBitmap(result, Object.assign({}, value.options, {
        colorSpaceConversion: "none"
      }));
    }).then(function (result) {
      return const_Xn.add(`image-bitmap:${arg}`, result), arg2 && arg2(result), value.manager.itemEnd(arg), result;
    }).catch(function (error) {
      arg4 && arg4(error), weakMap2.set(value4, error), const_Xn.remove(`image-bitmap:${arg}`), value.manager.itemError(arg), value.manager.itemEnd(arg);
    });
    const_Xn.add(`image-bitmap:${arg}`, value4), value.manager.itemStart(arg);
  }
  abort() {
    return this._abortController.abort(), this._abortController = new AbortController(), this;
  }
}

const const_Yi2 = -90;

const const_qi = 1;

class Class_Ko extends Class_ct {
  constructor(arg, arg2, renderTarget) {
    super(), this.type = "CubeCamera", this.renderTarget = renderTarget, this.coordinateSystem = null, this.activeMipmapLevel = 0;
    const value = new Class_Kt(const_Yi2, const_qi, arg, arg2);
    value.layers = this.layers, this.add(value);
    const value2 = new Class_Kt(const_Yi2, const_qi, arg, arg2);
    value2.layers = this.layers, this.add(value2);
    const value3 = new Class_Kt(const_Yi2, const_qi, arg, arg2);
    value3.layers = this.layers, this.add(value3);
    const value4 = new Class_Kt(const_Yi2, const_qi, arg, arg2);
    value4.layers = this.layers, this.add(value4);
    const value5 = new Class_Kt(const_Yi2, const_qi, arg, arg2);
    value5.layers = this.layers, this.add(value5);
    const value6 = new Class_Kt(const_Yi2, const_qi, arg, arg2);
    value6.layers = this.layers, this.add(value6);
  }
  updateCoordinateSystem() {
    const coordinateSystem2 = this.coordinateSystem,
      value = this.children.concat(),
      [value2, value3, value4, value5, value6, value7] = value;
    for (const item of value) this.remove(item);
    if (coordinateSystem2 === coordinateSystem) value2.up.set(0, 1, 0), value2.lookAt(1, 0, 0), value3.up.set(0, 1, 0), value3.lookAt(-1, 0, 0), value4.up.set(0, 0, -1), value4.lookAt(0, 1, 0), value5.up.set(0, 0, 1), value5.lookAt(0, -1, 0), value6.up.set(0, 1, 0), value6.lookAt(0, 0, 1), value7.up.set(0, 1, 0), value7.lookAt(0, 0, -1);else if (coordinateSystem2 === const_Xs) value2.up.set(0, -1, 0), value2.lookAt(-1, 0, 0), value3.up.set(0, -1, 0), value3.lookAt(1, 0, 0), value4.up.set(0, 0, 1), value4.lookAt(0, 1, 0), value5.up.set(0, 0, -1), value5.lookAt(0, -1, 0), value6.up.set(0, -1, 0), value6.lookAt(0, 0, 1), value7.up.set(0, -1, 0), value7.lookAt(0, 0, -1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: " + coordinateSystem2);
    for (const item of value) this.add(item), item.updateMatrixWorld();
  }
  update(arg, arg2) {
    this.parent === null && this.updateMatrixWorld();
    const {
      renderTarget,
      activeMipmapLevel
    } = this;
    this.coordinateSystem !== arg.coordinateSystem && (this.coordinateSystem = arg.coordinateSystem, this.updateCoordinateSystem());
    const [value, value2, value3, value4, value5, value6] = this.children,
      renderTarget2 = arg.getRenderTarget(),
      activeCubeFace = arg.getActiveCubeFace(),
      activeMipmapLevel2 = arg.getActiveMipmapLevel(),
      enabled = arg.xr.enabled;
    arg.xr.enabled = !1;
    const mipmapsAutoUpdate = renderTarget.texture.mipmapsAutoUpdate;
    renderTarget.texture.mipmapsAutoUpdate = !1;
    let reversedDepthBuffer = !1;
    arg.isWebGLRenderer === !0 ? reversedDepthBuffer = arg.state.buffers.depth.getReversed() : reversedDepthBuffer = arg.reversedDepthBuffer, arg.setRenderTarget(renderTarget, 0, activeMipmapLevel), reversedDepthBuffer && arg.autoClear === !1 && arg.clearDepth(), arg.render(arg2, value), arg.setRenderTarget(renderTarget, 1, activeMipmapLevel), reversedDepthBuffer && arg.autoClear === !1 && arg.clearDepth(), arg.render(arg2, value2), arg.setRenderTarget(renderTarget, 2, activeMipmapLevel), reversedDepthBuffer && arg.autoClear === !1 && arg.clearDepth(), arg.render(arg2, value3), arg.setRenderTarget(renderTarget, 3, activeMipmapLevel), reversedDepthBuffer && arg.autoClear === !1 && arg.clearDepth(), arg.render(arg2, value4), arg.setRenderTarget(renderTarget, 4, activeMipmapLevel), reversedDepthBuffer && arg.autoClear === !1 && arg.clearDepth(), arg.render(arg2, value5), renderTarget.texture.mipmapsAutoUpdate = mipmapsAutoUpdate, arg.setRenderTarget(renderTarget, 5, activeMipmapLevel), reversedDepthBuffer && arg.autoClear === !1 && arg.clearDepth(), arg.render(arg2, value6), arg.setRenderTarget(renderTarget2, activeCubeFace, activeMipmapLevel2), arg.xr.enabled = enabled, renderTarget.texture.needsPMREMUpdate = !0;
  }
}

class Class_Wm2 extends Class_Kt {
  constructor(cameras = []) {
    super(), this.isArrayCamera = !0, this.isMultiViewCamera = !1, this.cameras = cameras, this.perCameraFrustumCulled = !1;
  }
}

const const_Pl2 = "\\[\\]\\.:\\/";

const regExp = new RegExp("[" + const_Pl2 + "]", "g");

const const_Ll = "[^" + const_Pl2 + "]";

const const_Ym = "[^" + const_Pl2.replace("\\.", "") + "]";

const const_qm = /((?:WC+[\/:])*)/.source.replace("WC", const_Ll);

const const_Sm2 = /(WCOD+)?/.source.replace("WCOD", const_Ym);

const const_Km = /(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC", const_Ll);

const const_Zm = /\.(WC+)(?:\[(.+)\])?/.source.replace("WC", const_Ll);

const regExp2 = new RegExp("^" + const_qm + const_Sm2 + const_Km + const_Zm + "$");

const const_Qm2 = ["material", "materials", "bones", "map"];

class Class_jm {
  constructor(_targetGroup, arg, arg2) {
    const value = arg2 || Class_st2.parseTrackName(arg);
    this._targetGroup = _targetGroup, this._bindings = _targetGroup.subscribe_(arg, value);
  }
  getValue(arg, arg2) {
    this.bind();
    const nCachedObjects_ = this._targetGroup.nCachedObjects_,
      value = this._bindings[nCachedObjects_];
    value !== void 0 && value.getValue(arg, arg2);
  }
  setValue(arg, arg2) {
    const _bindings = this._bindings;
    for (let nCachedObjects_ = this._targetGroup.nCachedObjects_, length = _bindings.length; nCachedObjects_ !== length; ++nCachedObjects_) _bindings[nCachedObjects_].setValue(arg, arg2);
  }
  bind() {
    const _bindings = this._bindings;
    for (let nCachedObjects_ = this._targetGroup.nCachedObjects_, length = _bindings.length; nCachedObjects_ !== length; ++nCachedObjects_) _bindings[nCachedObjects_].bind();
  }
  unbind() {
    const _bindings = this._bindings;
    for (let nCachedObjects_ = this._targetGroup.nCachedObjects_, length = _bindings.length; nCachedObjects_ !== length; ++nCachedObjects_) _bindings[nCachedObjects_].unbind();
  }
}

export class Class_st2 {
  constructor(rootNode, path, arg) {
    this.path = path, this.parsedPath = arg || Class_st2.parseTrackName(path), this.node = Class_st2.findNode(rootNode, this.parsedPath.nodeName), this.rootNode = rootNode, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
  }
  static create(arg, arg2, arg3) {
    return arg && arg.isAnimationObjectGroup ? new Class_st2.Composite(arg, arg2, arg3) : new Class_st2(arg, arg2, arg3);
  }
  static sanitizeNodeName(arg) {
    return arg.replace(/\s/g, "_").replace(regExp, "");
  }
  static parseTrackName(arg) {
    const value = regExp2.exec(arg);
    if (value === null) throw new Error("THREE.PropertyBinding: Cannot parse trackName: " + arg);
    const value2 = {
        nodeName: value[2],
        objectName: value[3],
        objectIndex: value[4],
        propertyName: value[5],
        propertyIndex: value[6]
      },
      nodeName = value2.nodeName && value2.nodeName.lastIndexOf(".");
    if (nodeName !== void 0 && nodeName !== -1) {
      const objectName = value2.nodeName.substring(nodeName + 1);
      const_Qm2.indexOf(objectName) !== -1 && (value2.nodeName = value2.nodeName.substring(0, nodeName), value2.objectName = objectName);
    }
    if (value2.propertyName === null || value2.propertyName.length === 0) throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: " + arg);
    return value2;
  }
  static findNode(arg, arg2) {
    if (arg2 === void 0 || arg2 === "" || arg2 === "." || arg2 === -1 || arg2 === arg.name || arg2 === arg.uuid) return arg;
    if (arg.skeleton) {
      const boneByName = arg.skeleton.getBoneByName(arg2);
      if (boneByName !== void 0) return boneByName;
    }
    if (arg.children) {
      const fn = function (arg3) {
          for (let count = 0; count < arg3.length; count++) {
            const value2 = arg3[count];
            if (value2.name === arg2 || value2.uuid === arg2) return value2;
            const value3 = fn(value2.children);
            if (value3) return value3;
          }
          return null;
        },
        value = fn(arg.children);
      if (value) return value;
    }
    return null;
  }
  _getValue_unavailable() {}
  _setValue_unavailable() {}
  _getValue_direct(arg, arg2) {
    arg[arg2] = this.targetObject[this.propertyName];
  }
  _getValue_array(arg, arg2) {
    const resolvedProperty = this.resolvedProperty;
    for (let count = 0, length = resolvedProperty.length; count !== length; ++count) arg[arg2++] = resolvedProperty[count];
  }
  _getValue_arrayElement(arg, arg2) {
    arg[arg2] = this.resolvedProperty[this.propertyIndex];
  }
  _getValue_toArray(arg, arg2) {
    this.resolvedProperty.toArray(arg, arg2);
  }
  _setValue_direct(arg, arg2) {
    this.targetObject[this.propertyName] = arg[arg2];
  }
  _setValue_direct_setNeedsUpdate(arg, arg2) {
    this.targetObject[this.propertyName] = arg[arg2], this.targetObject.needsUpdate = !0;
  }
  _setValue_direct_setMatrixWorldNeedsUpdate(arg, arg2) {
    this.targetObject[this.propertyName] = arg[arg2], this.targetObject.matrixWorldNeedsUpdate = !0;
  }
  _setValue_array(arg, arg2) {
    const resolvedProperty = this.resolvedProperty;
    for (let count = 0, length = resolvedProperty.length; count !== length; ++count) resolvedProperty[count] = arg[arg2++];
  }
  _setValue_array_setNeedsUpdate(arg, arg2) {
    const resolvedProperty = this.resolvedProperty;
    for (let count = 0, length = resolvedProperty.length; count !== length; ++count) resolvedProperty[count] = arg[arg2++];
    this.targetObject.needsUpdate = !0;
  }
  _setValue_array_setMatrixWorldNeedsUpdate(arg, arg2) {
    const resolvedProperty = this.resolvedProperty;
    for (let count = 0, length = resolvedProperty.length; count !== length; ++count) resolvedProperty[count] = arg[arg2++];
    this.targetObject.matrixWorldNeedsUpdate = !0;
  }
  _setValue_arrayElement(arg, arg2) {
    this.resolvedProperty[this.propertyIndex] = arg[arg2];
  }
  _setValue_arrayElement_setNeedsUpdate(arg, arg2) {
    this.resolvedProperty[this.propertyIndex] = arg[arg2], this.targetObject.needsUpdate = !0;
  }
  _setValue_arrayElement_setMatrixWorldNeedsUpdate(arg, arg2) {
    this.resolvedProperty[this.propertyIndex] = arg[arg2], this.targetObject.matrixWorldNeedsUpdate = !0;
  }
  _setValue_fromArray(arg, arg2) {
    this.resolvedProperty.fromArray(arg, arg2);
  }
  _setValue_fromArray_setNeedsUpdate(arg, arg2) {
    this.resolvedProperty.fromArray(arg, arg2), this.targetObject.needsUpdate = !0;
  }
  _setValue_fromArray_setMatrixWorldNeedsUpdate(arg, arg2) {
    this.resolvedProperty.fromArray(arg, arg2), this.targetObject.matrixWorldNeedsUpdate = !0;
  }
  _getValue_unbound(arg, arg2) {
    this.bind(), this.getValue(arg, arg2);
  }
  _setValue_unbound(arg, arg2) {
    this.bind(), this.setValue(arg, arg2);
  }
  bind() {
    let node = this.node;
    const parsedPath = this.parsedPath,
      objectName = parsedPath.objectName,
      propertyName = parsedPath.propertyName;
    let propertyIndex = parsedPath.propertyIndex;
    if (node || (node = Class_st2.findNode(this.rootNode, parsedPath.nodeName), this.node = node), this.getValue = this._getValue_unavailable, this.setValue = this._setValue_unavailable, !node) {
      fn_Re("PropertyBinding: No target node found for track: " + this.path + ".");
      return;
    }
    if (objectName) {
      let objectIndex = parsedPath.objectIndex;
      switch (objectName) {
        case "materials":
          if (!node.material) {
            fn_Ne("PropertyBinding: Can not bind to material as node does not have a material.", this);
            return;
          }
          if (!node.material.materials) {
            fn_Ne("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.", this);
            return;
          }
          node = node.material.materials;
          break;
        case "bones":
          if (!node.skeleton) {
            fn_Ne("PropertyBinding: Can not bind to bones as node does not have a skeleton.", this);
            return;
          }
          node = node.skeleton.bones;
          for (let count = 0; count < node.length; count++) if (node[count].name === objectIndex) {
            objectIndex = count;
            break;
          }
          break;
        case "map":
          if ("map" in node) {
            node = node.map;
            break;
          }
          if (!node.material) {
            fn_Ne("PropertyBinding: Can not bind to material as node does not have a material.", this);
            return;
          }
          if (!node.material.map) {
            fn_Ne("PropertyBinding: Can not bind to material.map as node.material does not have a map.", this);
            return;
          }
          node = node.material.map;
          break;
        default:
          if (node[objectName] === void 0) {
            fn_Ne("PropertyBinding: Can not bind to objectName of node undefined.", this);
            return;
          }
          node = node[objectName];
      }
      if (objectIndex !== void 0) {
        if (node[objectIndex] === void 0) {
          fn_Ne("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.", this, node);
          return;
        }
        node = node[objectIndex];
      }
    }
    const resolvedProperty = node[propertyName];
    if (resolvedProperty === void 0) {
      const nodeName = parsedPath.nodeName;
      fn_Ne("PropertyBinding: Trying to update property for track: " + nodeName + "." + propertyName + " but it wasn't found.", node);
      return;
    }
    let None = this.Versioning.None;
    this.targetObject = node, node.isMaterial === !0 ? None = this.Versioning.NeedsUpdate : node.isObject3D === !0 && (None = this.Versioning.MatrixWorldNeedsUpdate);
    let Direct = this.BindingType.Direct;
    if (propertyIndex !== void 0) {
      if (propertyName === "morphTargetInfluences") {
        if (!node.geometry) {
          fn_Ne("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.", this);
          return;
        }
        if (!node.geometry.morphAttributes) {
          fn_Ne("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.", this);
          return;
        }
        node.morphTargetDictionary[propertyIndex] !== void 0 && (propertyIndex = node.morphTargetDictionary[propertyIndex]);
      }
      Direct = this.BindingType.ArrayElement, this.resolvedProperty = resolvedProperty, this.propertyIndex = propertyIndex;
    } else resolvedProperty.fromArray !== void 0 && resolvedProperty.toArray !== void 0 ? (Direct = this.BindingType.HasFromToArray, this.resolvedProperty = resolvedProperty) : Array.isArray(resolvedProperty) ? (Direct = this.BindingType.EntireArray, this.resolvedProperty = resolvedProperty) : this.propertyName = propertyName;
    this.getValue = this.GetterByBindingType[Direct], this.setValue = this.SetterByBindingTypeAndVersioning[Direct][None];
  }
  unbind() {
    this.node = null, this.getValue = this._getValue_unbound, this.setValue = this._setValue_unbound;
  }
}

Class_st2.Composite = Class_jm, Class_st2.prototype.BindingType = {
  Direct: 0,
  EntireArray: 1,
  ArrayElement: 2,
  HasFromToArray: 3
}, Class_st2.prototype.Versioning = {
  None: 0,
  NeedsUpdate: 1,
  MatrixWorldNeedsUpdate: 2
}, Class_st2.prototype.GetterByBindingType = [Class_st2.prototype._getValue_direct, Class_st2.prototype._getValue_array, Class_st2.prototype._getValue_arrayElement, Class_st2.prototype._getValue_toArray], Class_st2.prototype.SetterByBindingTypeAndVersioning = [[Class_st2.prototype._setValue_direct, Class_st2.prototype._setValue_direct_setNeedsUpdate, Class_st2.prototype._setValue_direct_setMatrixWorldNeedsUpdate], [Class_st2.prototype._setValue_array, Class_st2.prototype._setValue_array_setNeedsUpdate, Class_st2.prototype._setValue_array_setMatrixWorldNeedsUpdate], [Class_st2.prototype._setValue_arrayElement, Class_st2.prototype._setValue_arrayElement_setNeedsUpdate, Class_st2.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate], [Class_st2.prototype._setValue_fromArray, Class_st2.prototype._setValue_fromArray_setNeedsUpdate, Class_st2.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];

const const_au = new Class_ia();

export class Class_eg {
  constructor(arg, arg2, near = 0, far = 1 / 0) {
    this.ray = new Class_Qs2(arg, arg2), this.near = near, this.far = far, this.camera = null, this.layers = new Class_Sl(), this.params = {
      Mesh: {},
      Line: {
        threshold: 1
      },
      LOD: {},
      Points: {
        threshold: 1
      },
      Sprite: {}
    };
  }
  set(arg, arg2) {
    this.ray.set(arg, arg2);
  }
  setFromCamera(arg, camera) {
    camera.isPerspectiveCamera ? (this.ray.origin.setFromMatrixPosition(camera.matrixWorld), this.ray.direction.set(arg.x, arg.y, .5).unproject(camera).sub(this.ray.origin).normalize(), this.camera = camera) : camera.isOrthographicCamera ? (this.ray.origin.set(arg.x, arg.y, camera.projectionMatrix.elements[14]).unproject(camera), this.ray.direction.set(0, 0, -1).transformDirection(camera.matrixWorld), this.camera = camera) : fn_Ne("Raycaster: Unsupported camera type: " + camera.type);
  }
  setFromXRController(arg) {
    return const_au.identity().extractRotation(arg.matrixWorld), this.ray.origin.setFromMatrixPosition(arg.matrixWorld), this.ray.direction.set(0, 0, -1).applyMatrix4(const_au), this;
  }
  intersectObject(arg, arg2 = !0, arg3 = []) {
    return fn_Zo(arg, this, arg3, arg2), arg3.sort(fn_ou), arg3;
  }
  intersectObjects(arg, arg2 = !0, arg3 = []) {
    for (let count = 0, length = arg.length; count < length; count++) fn_Zo(arg[count], this, arg3, arg2);
    return arg3.sort(fn_ou), arg3;
  }
}

function fn_ou(arg, arg2) {
  return arg.distance - arg2.distance;
}

function fn_Zo(arg, arg2, arg3, arg4) {
  let value = !0;
  if (arg.layers.test(arg2.layers) && arg.raycast(arg2, arg3) === !1 && (value = !1), value === !0 && arg4 === !0) {
    const children = arg.children;
    for (let count = 0, length = children.length; count < length; count++) fn_Zo(children[count], arg2, arg3, !0);
  }
}

export class Class_tg extends Class_Dd {
  constructor(arg = 10, arg2 = 10, arg3 = 4473924, arg4 = 8947848) {
    arg3 = new Class_Ae(arg3), arg4 = new Class_Ae(arg4);
    const value = arg2 / 2,
      value2 = arg / arg2,
      value3 = arg / 2,
      list = [],
      list2 = [];
    for (let count = 0, count2 = 0, value6 = -value3; count <= arg2; count++, value6 += value2) {
      list.push(-value3, 0, value6, value3, 0, value6), list.push(value6, 0, -value3, value6, 0, value3);
      const value7 = count === value ? arg3 : arg4;
      value7.toArray(list2, count2), count2 += 3, value7.toArray(list2, count2), count2 += 3, value7.toArray(list2, count2), count2 += 3, value7.toArray(list2, count2), count2 += 3;
    }
    const value4 = new Class_Ht();
    value4.setAttribute("position", new Class_mt2(list, 3)), value4.setAttribute("color", new Class_mt2(list2, 3));
    const value5 = new Class_Tl({
      vertexColors: !0,
      toneMapped: !1
    });
    super(value4, value5), this.type = "GridHelper";
  }
  dispose() {
    super.dispose(), this.geometry.dispose(), this.material.dispose();
  }
}

function fn_lu(arg, arg2, arg3, arg4) {
  const value = fn_ng(arg4);
  switch (arg3) {
    case const__d:
      return arg * arg2;
    case const_fl:
      return arg * arg2 / value.components * value.byteLength;
    case const_pl:
      return arg * arg2 / value.components * value.byteLength;
    case format3:
      return arg * arg2 * 2 / value.components * value.byteLength;
    case const_ml:
      return arg * arg2 * 2 / value.components * value.byteLength;
    case const_xd:
      return arg * arg2 * 3 / value.components * value.byteLength;
    case format:
      return arg * arg2 * 4 / value.components * value.byteLength;
    case const_gl:
      return arg * arg2 * 4 / value.components * value.byteLength;
    case const_kr:
    case const_zr:
      return Math.floor((arg + 3) / 4) * Math.floor((arg2 + 3) / 4) * 8;
    case const_Hr:
    case const_Gr:
      return Math.floor((arg + 3) / 4) * Math.floor((arg2 + 3) / 4) * 16;
    case const_go:
    case const_xo:
      return Math.max(arg, 16) * Math.max(arg2, 8) / 4;
    case const_mo:
    case const__o:
      return Math.max(arg, 8) * Math.max(arg2, 8) / 2;
    case const_vo:
    case const_Mo2:
    case const_yo:
    case const_bo:
      return Math.floor((arg + 3) / 4) * Math.floor((arg2 + 3) / 4) * 8;
    case const_So:
    case const_qr:
    case const_Eo:
      return Math.floor((arg + 3) / 4) * Math.floor((arg2 + 3) / 4) * 16;
    case const_To:
      return Math.floor((arg + 3) / 4) * Math.floor((arg2 + 3) / 4) * 16;
    case const_Ao:
      return Math.floor((arg + 4) / 5) * Math.floor((arg2 + 3) / 4) * 16;
    case const_wo:
      return Math.floor((arg + 4) / 5) * Math.floor((arg2 + 4) / 5) * 16;
    case const_Ro:
      return Math.floor((arg + 5) / 6) * Math.floor((arg2 + 4) / 5) * 16;
    case const_Co2:
      return Math.floor((arg + 5) / 6) * Math.floor((arg2 + 5) / 6) * 16;
    case const_Po2:
      return Math.floor((arg + 7) / 8) * Math.floor((arg2 + 4) / 5) * 16;
    case const_Lo2:
      return Math.floor((arg + 7) / 8) * Math.floor((arg2 + 5) / 6) * 16;
    case const_Io:
      return Math.floor((arg + 7) / 8) * Math.floor((arg2 + 7) / 8) * 16;
    case const_No:
      return Math.floor((arg + 9) / 10) * Math.floor((arg2 + 4) / 5) * 16;
    case const_Do:
      return Math.floor((arg + 9) / 10) * Math.floor((arg2 + 5) / 6) * 16;
    case const_Uo2:
      return Math.floor((arg + 9) / 10) * Math.floor((arg2 + 7) / 8) * 16;
    case const_Fo2:
      return Math.floor((arg + 9) / 10) * Math.floor((arg2 + 9) / 10) * 16;
    case const_Oo2:
      return Math.floor((arg + 11) / 12) * Math.floor((arg2 + 9) / 10) * 16;
    case const_Bo2:
      return Math.floor((arg + 11) / 12) * Math.floor((arg2 + 11) / 12) * 16;
    case const_ko:
    case const_zo:
    case const_Ho2:
      return Math.ceil(arg / 4) * Math.ceil(arg2 / 4) * 16;
    case const_Go2:
    case const_Vo2:
      return Math.ceil(arg / 4) * Math.ceil(arg2 / 4) * 8;
    case const_Sr:
    case const_Wo2:
      return Math.ceil(arg / 4) * Math.ceil(arg2 / 4) * 16;
  }
  throw new Error(`Unable to determine texture byte length for ${arg3} format.`);
}

function fn_ng(arg) {
  switch (arg) {
    case const_jt:
    case const_fd:
      return {
        byteLength: 1,
        components: 1
      };
    case const_Gs:
    case const_pd:
    case type:
      return {
        byteLength: 2,
        components: 1
      };
    case const_dl:
    case const_hl:
      return {
        byteLength: 2,
        components: 4
      };
    case const_Nn:
    case const_ul:
    case const_cn:
      return {
        byteLength: 4,
        components: 1
      };
    case const_md:
    case const_gd:
      return {
        byteLength: 4,
        components: 3
      };
  }
  throw new Error(`THREE.TextureUtils: Unknown texture type ${arg}.`);
}

typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register", {
  detail: {
    revision
  }
})), typeof window < "u" && (window.__THREE__ ? fn_Re("WARNING: Multiple instances of Three.js being imported.") : window.__THREE__ = revision);

function fn_Wd() {
  let value = null,
    value2 = !1,
    value3 = null,
    value4 = null;
  function fn(arg, arg2) {
    value4 = value.requestAnimationFrame(fn), value3(arg, arg2);
  }
  return {
    start: function () {
      value2 !== !0 && value3 !== null && value !== null && (value4 = value.requestAnimationFrame(fn), value2 = !0);
    },
    stop: function () {
      value !== null && value.cancelAnimationFrame(value4), value2 = !1;
    },
    setAnimationLoop: function (arg) {
      value3 = arg;
    },
    setContext: function (arg) {
      value = arg;
    }
  };
}

function fn_ig(arg) {
  const weakMap4 = new WeakMap();
  function fn(arg2, arg3) {
    const array = arg2.array,
      usage2 = arg2.usage,
      byteLength = array.byteLength,
      buffer = arg.createBuffer();
    arg.bindBuffer(arg3, buffer), arg.bufferData(arg3, array, usage2), arg2.onUploadCallback();
    let UNSIGNED_BYTE;
    if (array instanceof Float32Array) UNSIGNED_BYTE = arg.FLOAT;else if (typeof Float16Array < "u" && array instanceof Float16Array) UNSIGNED_BYTE = arg.HALF_FLOAT;else if (array instanceof Uint16Array) arg2.isFloat16BufferAttribute ? UNSIGNED_BYTE = arg.HALF_FLOAT : UNSIGNED_BYTE = arg.UNSIGNED_SHORT;else if (array instanceof Int16Array) UNSIGNED_BYTE = arg.SHORT;else if (array instanceof Uint32Array) UNSIGNED_BYTE = arg.UNSIGNED_INT;else if (array instanceof Int32Array) UNSIGNED_BYTE = arg.INT;else if (array instanceof Int8Array) UNSIGNED_BYTE = arg.BYTE;else if (array instanceof Uint8Array) UNSIGNED_BYTE = arg.UNSIGNED_BYTE;else if (array instanceof Uint8ClampedArray) UNSIGNED_BYTE = arg.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: " + array);
    return {
      buffer,
      type: UNSIGNED_BYTE,
      bytesPerElement: array.BYTES_PER_ELEMENT,
      version: arg2.version,
      size: byteLength
    };
  }
  function fn2(arg2, arg3, arg4) {
    const array = arg3.array,
      updateRanges = arg3.updateRanges;
    if (arg.bindBuffer(arg4, arg2), updateRanges.length === 0) arg.bufferSubData(arg4, 0, array);else {
      updateRanges.sort((value, value2) => value.start - value2.start);
      let count = 0;
      for (let count2 = 1; count2 < updateRanges.length; count2++) {
        const value = updateRanges[count],
          value2 = updateRanges[count2];
        value2.start <= value.start + value.count + 1 ? value.count = Math.max(value.count, value2.start + value2.count - value.start) : (++count, updateRanges[count] = value2);
      }
      updateRanges.length = count + 1;
      for (let count2 = 0, length = updateRanges.length; count2 < length; count2++) {
        const value = updateRanges[count2];
        arg.bufferSubData(arg4, value.start * array.BYTES_PER_ELEMENT, array, value.start, value.count);
      }
      arg3.clearUpdateRanges();
    }
    arg3.onUploadCallback();
  }
  function get(data) {
    return data.isInterleavedBufferAttribute && (data = data.data), weakMap4.get(data);
  }
  function remove(data) {
    data.isInterleavedBufferAttribute && (data = data.data);
    const value = weakMap4.get(data);
    value && (arg.deleteBuffer(value.buffer), weakMap4.delete(data));
  }
  function update(data, arg2) {
    if (data.isInterleavedBufferAttribute && (data = data.data), data.isGLBufferAttribute) {
      const value2 = weakMap4.get(data);
      (!value2 || value2.version < data.version) && weakMap4.set(data, {
        buffer: data.buffer,
        type: data.type,
        bytesPerElement: data.elementSize,
        version: data.version
      });
      return;
    }
    const value = weakMap4.get(data);
    if (value === void 0) weakMap4.set(data, fn(data, arg2));else if (value.version < data.version) {
      if (value.size !== data.array.byteLength) throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");
      fn2(value.buffer, data, arg2), value.version = data.version;
    }
  }
  return {
    get,
    remove,
    update
  };
}

var alphahash_fragment = `#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`;

var alphahash_pars_fragment = `#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`;

var alphamap_fragment = `#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`;

var alphamap_pars_fragment = `#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`;

var alphatest_fragment = `#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`;

var alphatest_pars_fragment = `#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`;

var aomap_fragment = `#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`;

var aomap_pars_fragment = `#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`;

var batching_pars_vertex = `#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`;

var batching_vertex = `#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`;

var begin_vertex = `vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`;

var beginnormal_vertex = `vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`;

var bsdfs = `float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`;

var iridescence_fragment = `#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`;

var bumpmap_pars_fragment = `#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`;

var clipping_planes_fragment = `#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`;

var clipping_planes_pars_fragment = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`;

var clipping_planes_pars_vertex = `#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`;

var clipping_planes_vertex = `#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`;

var color_fragment = `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`;

var color_pars_fragment = `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`;

var color_pars_vertex = `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`;

var color_vertex = `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`;

var common = `#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`;

var defaultnormal_vertex = `vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`;

var displacementmap_pars_vertex = `#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`;

var displacementmap_vertex = `#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`;

var emissivemap_fragment = `#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`;

var emissivemap_pars_fragment = `#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`;

var colorspace_fragment = "gl_FragColor = linearToOutputTexel( gl_FragColor );";

var colorspace_pars_fragment = `vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`;

var envmap_fragment = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`;

var envmap_common_pars_fragment = `#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`;

var envmap_pars_fragment = `#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`;

var envmap_pars_vertex = `#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`;

var envmap_vertex = `#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`;

var fog_vertex = `#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`;

var fog_pars_vertex = `#ifdef USE_FOG
	varying float vFogDepth;
#endif`;

var fog_fragment = `#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`;

var fog_pars_fragment = `#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`;

var gradientmap_pars_fragment = `#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`;

var lightmap_pars_fragment = `#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`;

var lights_lambert_fragment = `LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`;

var lights_lambert_pars_fragment = `varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`;

var lights_pars_begin = `uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`;

var envmap_physical_pars_fragment = `#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`;

var lights_toon_fragment = `ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`;

var lights_toon_pars_fragment = `varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`;

var lights_phong_fragment = `BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`;

var lights_phong_pars_fragment = `varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`;

var lights_physical_fragment = `PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`;

var lights_physical_pars_fragment = `uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`;

var lights_fragment_begin = `
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`;

var lights_fragment_maps = `#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`;

var lights_fragment_end = `#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`;

var lightprobes_pars_fragment = `#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`;

var logdepthbuf_fragment = `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`;

var logdepthbuf_pars_fragment = `#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`;

var logdepthbuf_pars_vertex = `#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`;

var logdepthbuf_vertex = `#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`;

var map_fragment = `#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`;

var map_pars_fragment = `#ifdef USE_MAP
	uniform sampler2D map;
#endif`;

var map_particle_fragment = `#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`;

var map_particle_pars_fragment = `#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`;

var metalnessmap_fragment = `float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`;

var metalnessmap_pars_fragment = `#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`;

var morphinstance_vertex = `#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`;

var morphcolor_vertex = `#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`;

var morphnormal_vertex = `#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`;

var morphtarget_pars_vertex = `#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`;

var morphtarget_vertex = `#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`;

var normal_fragment_begin = `float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`;

var normal_fragment_maps = `#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`;

var normal_pars_fragment = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`;

var normal_pars_vertex = `#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`;

var normal_vertex = `#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`;

var normalmap_pars_fragment = `#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`;

var clearcoat_normal_fragment_begin = `#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`;

var clearcoat_normal_fragment_maps = `#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`;

var clearcoat_pars_fragment = `#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`;

var iridescence_pars_fragment = `#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`;

var opaque_fragment = `#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`;

var packing = `vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`;

var premultiplied_alpha_fragment = `#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`;

var project_vertex = `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`;

var dithering_fragment = `#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`;

var dithering_pars_fragment = `#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`;

var roughnessmap_fragment = `float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`;

var roughnessmap_pars_fragment = `#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`;

var shadowmap_pars_fragment = `#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`;

var shadowmap_pars_vertex = `#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`;

var shadowmap_vertex = `#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`;

var shadowmask_pars_fragment = `float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`;

var skinbase_vertex = `#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`;

var skinning_pars_vertex = `#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`;

var skinning_vertex = `#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`;

var skinnormal_vertex = `#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`;

var specularmap_fragment = `float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`;

var specularmap_pars_fragment = `#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`;

var tonemapping_fragment = `#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`;

var tonemapping_pars_fragment = `#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`;

var transmission_fragment = `#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`;

var transmission_pars_fragment = `#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`;

var uv_pars_fragment = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`;

var uv_pars_vertex = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`;

var uv_vertex = `#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`;

var worldpos_vertex = `#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;

const background_vert = `varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`;

const background_frag = `uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;

const backgroundCube_vert = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`;

const backgroundCube_frag = `uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;

const cube_vert = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`;

const cube_frag = `uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;

const depth_vert = `#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`;

const depth_frag = `#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`;

const distance_vert = `#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`;

const distance_frag = `#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`;

const equirect_vert = `varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`;

const equirect_frag = `uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`;

const linedashed_vert = `uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`;

const linedashed_frag = `uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`;

const meshbasic_vert = `#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`;

const meshbasic_frag = `uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`;

const meshlambert_vert = `#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`;

const meshlambert_frag = `#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`;

const meshmatcap_vert = `#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`;

const meshmatcap_frag = `#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`;

const meshnormal_vert = `#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`;

const meshnormal_frag = `#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`;

const meshphong_vert = `#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`;

const meshphong_frag = `#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`;

const meshphysical_vert = `#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`;

const meshphysical_frag = `#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`;

const meshtoon_vert = `#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`;

const meshtoon_frag = `#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`;

const points_vert = `uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`;

const points_frag = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`;

const shadow_vert = `#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`;

const shadow_frag = `uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`;

const sprite_vert = `uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`;

const sprite_frag = `uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`;

const const_We = {
  alphahash_fragment,
  alphahash_pars_fragment,
  alphamap_fragment,
  alphamap_pars_fragment,
  alphatest_fragment,
  alphatest_pars_fragment,
  aomap_fragment,
  aomap_pars_fragment,
  batching_pars_vertex,
  batching_vertex,
  begin_vertex,
  beginnormal_vertex,
  bsdfs,
  iridescence_fragment,
  bumpmap_pars_fragment,
  clipping_planes_fragment,
  clipping_planes_pars_fragment,
  clipping_planes_pars_vertex,
  clipping_planes_vertex,
  color_fragment,
  color_pars_fragment,
  color_pars_vertex,
  color_vertex,
  common,
  defaultnormal_vertex,
  displacementmap_pars_vertex,
  displacementmap_vertex,
  emissivemap_fragment,
  emissivemap_pars_fragment,
  colorspace_fragment,
  colorspace_pars_fragment,
  envmap_fragment,
  envmap_common_pars_fragment,
  envmap_pars_fragment,
  envmap_pars_vertex,
  envmap_physical_pars_fragment,
  envmap_vertex,
  fog_vertex,
  fog_pars_vertex,
  fog_fragment,
  fog_pars_fragment,
  gradientmap_pars_fragment,
  lightmap_pars_fragment,
  lights_lambert_fragment,
  lights_lambert_pars_fragment,
  lights_pars_begin,
  lights_toon_fragment,
  lights_toon_pars_fragment,
  lights_phong_fragment,
  lights_phong_pars_fragment,
  lights_physical_fragment,
  lights_physical_pars_fragment,
  lights_fragment_begin,
  lights_fragment_maps,
  lights_fragment_end,
  lightprobes_pars_fragment,
  logdepthbuf_fragment,
  logdepthbuf_pars_fragment,
  logdepthbuf_pars_vertex,
  logdepthbuf_vertex,
  map_fragment,
  map_pars_fragment,
  map_particle_fragment,
  map_particle_pars_fragment,
  metalnessmap_fragment,
  metalnessmap_pars_fragment,
  morphinstance_vertex,
  morphcolor_vertex,
  morphnormal_vertex,
  morphtarget_pars_vertex,
  morphtarget_vertex,
  normal_fragment_begin,
  normal_fragment_maps,
  normal_pars_fragment,
  normal_pars_vertex,
  normal_vertex,
  normalmap_pars_fragment,
  clearcoat_normal_fragment_begin,
  clearcoat_normal_fragment_maps,
  clearcoat_pars_fragment,
  iridescence_pars_fragment,
  opaque_fragment,
  packing,
  premultiplied_alpha_fragment,
  project_vertex,
  dithering_fragment,
  dithering_pars_fragment,
  roughnessmap_fragment,
  roughnessmap_pars_fragment,
  shadowmap_pars_fragment,
  shadowmap_pars_vertex,
  shadowmap_vertex,
  shadowmask_pars_fragment,
  skinbase_vertex,
  skinning_pars_vertex,
  skinning_vertex,
  skinnormal_vertex,
  specularmap_fragment,
  specularmap_pars_fragment,
  tonemapping_fragment,
  tonemapping_pars_fragment,
  transmission_fragment,
  transmission_pars_fragment,
  uv_pars_fragment,
  uv_pars_vertex,
  uv_vertex,
  worldpos_vertex,
  background_vert,
  background_frag,
  backgroundCube_vert,
  backgroundCube_frag,
  cube_vert,
  cube_frag,
  depth_vert,
  depth_frag,
  distance_vert,
  distance_frag,
  equirect_vert,
  equirect_frag,
  linedashed_vert,
  linedashed_frag,
  meshbasic_vert,
  meshbasic_frag,
  meshlambert_vert,
  meshlambert_frag,
  meshmatcap_vert,
  meshmatcap_frag,
  meshnormal_vert,
  meshnormal_frag,
  meshphong_vert,
  meshphong_frag,
  meshphysical_vert,
  meshphysical_frag,
  meshtoon_vert,
  meshtoon_frag,
  points_vert,
  points_frag,
  shadow_vert,
  shadow_frag,
  sprite_vert,
  sprite_frag
};

const const_xe = {
  common: {
    diffuse: {
      value: new Class_Ae(16777215)
    },
    opacity: {
      value: 1
    },
    map: {
      value: null
    },
    mapTransform: {
      value: new Class_Fl()
    },
    alphaMap: {
      value: null
    },
    alphaMapTransform: {
      value: new Class_Fl()
    },
    alphaTest: {
      value: 0
    }
  },
  specularmap: {
    specularMap: {
      value: null
    },
    specularMapTransform: {
      value: new Class_Fl()
    }
  },
  envmap: {
    envMap: {
      value: null
    },
    envMapRotation: {
      value: new Class_Fl()
    },
    reflectivity: {
      value: 1
    },
    ior: {
      value: 1.5
    },
    refractionRatio: {
      value: .98
    },
    dfgLUT: {
      value: null
    }
  },
  aomap: {
    aoMap: {
      value: null
    },
    aoMapIntensity: {
      value: 1
    },
    aoMapTransform: {
      value: new Class_Fl()
    }
  },
  lightmap: {
    lightMap: {
      value: null
    },
    lightMapIntensity: {
      value: 1
    },
    lightMapTransform: {
      value: new Class_Fl()
    }
  },
  bumpmap: {
    bumpMap: {
      value: null
    },
    bumpMapTransform: {
      value: new Class_Fl()
    },
    bumpScale: {
      value: 1
    }
  },
  normalmap: {
    normalMap: {
      value: null
    },
    normalMapTransform: {
      value: new Class_Fl()
    },
    normalScale: {
      value: new Class_Dl(1, 1)
    }
  },
  displacementmap: {
    displacementMap: {
      value: null
    },
    displacementMapTransform: {
      value: new Class_Fl()
    },
    displacementScale: {
      value: 1
    },
    displacementBias: {
      value: 0
    }
  },
  emissivemap: {
    emissiveMap: {
      value: null
    },
    emissiveMapTransform: {
      value: new Class_Fl()
    }
  },
  metalnessmap: {
    metalnessMap: {
      value: null
    },
    metalnessMapTransform: {
      value: new Class_Fl()
    }
  },
  roughnessmap: {
    roughnessMap: {
      value: null
    },
    roughnessMapTransform: {
      value: new Class_Fl()
    }
  },
  gradientmap: {
    gradientMap: {
      value: null
    }
  },
  fog: {
    fogDensity: {
      value: 25e-5
    },
    fogNear: {
      value: 1
    },
    fogFar: {
      value: 2e3
    },
    fogColor: {
      value: new Class_Ae(16777215)
    }
  },
  lights: {
    ambientLightColor: {
      value: []
    },
    lightProbe: {
      value: []
    },
    sunLights: {
      value: [],
      properties: {
        direction: {},
        color: {}
      }
    },
    sunLightShadows: {
      value: [],
      properties: {
        shadowIntensity: 1,
        shadowBias: {},
        shadowNormalBias: {},
        shadowRadius: {},
        shadowMapSize: {}
      }
    },
    sunShadowMatrix: {
      value: []
    },
    sunShadowCascade: {
      value: []
    },
    directionalLights: {
      value: [],
      properties: {
        direction: {},
        color: {}
      }
    },
    directionalLightShadows: {
      value: [],
      properties: {
        shadowIntensity: 1,
        shadowBias: {},
        shadowNormalBias: {},
        shadowRadius: {},
        shadowMapSize: {}
      }
    },
    directionalShadowMatrix: {
      value: []
    },
    spotLights: {
      value: [],
      properties: {
        color: {},
        position: {},
        direction: {},
        distance: {},
        coneCos: {},
        penumbraCos: {},
        decay: {}
      }
    },
    spotLightShadows: {
      value: [],
      properties: {
        shadowIntensity: 1,
        shadowBias: {},
        shadowNormalBias: {},
        shadowRadius: {},
        shadowMapSize: {}
      }
    },
    spotLightMap: {
      value: []
    },
    spotLightMatrix: {
      value: []
    },
    pointLights: {
      value: [],
      properties: {
        color: {},
        position: {},
        decay: {},
        distance: {}
      }
    },
    pointLightShadows: {
      value: [],
      properties: {
        shadowIntensity: 1,
        shadowBias: {},
        shadowNormalBias: {},
        shadowRadius: {},
        shadowMapSize: {},
        shadowCameraNear: {},
        shadowCameraFar: {}
      }
    },
    pointShadowMatrix: {
      value: []
    },
    hemisphereLights: {
      value: [],
      properties: {
        direction: {},
        skyColor: {},
        groundColor: {}
      }
    },
    rectAreaLights: {
      value: [],
      properties: {
        color: {},
        position: {},
        width: {},
        height: {}
      }
    },
    ltc_1: {
      value: null
    },
    ltc_2: {
      value: null
    },
    probesSH: {
      value: []
    },
    probesMin: {
      value: []
    },
    probesMax: {
      value: []
    },
    probesResolution: {
      value: []
    }
  },
  points: {
    diffuse: {
      value: new Class_Ae(16777215)
    },
    opacity: {
      value: 1
    },
    size: {
      value: 1
    },
    scale: {
      value: 1
    },
    map: {
      value: null
    },
    alphaMap: {
      value: null
    },
    alphaMapTransform: {
      value: new Class_Fl()
    },
    alphaTest: {
      value: 0
    },
    uvTransform: {
      value: new Class_Fl()
    }
  },
  sprite: {
    diffuse: {
      value: new Class_Ae(16777215)
    },
    opacity: {
      value: 1
    },
    center: {
      value: new Class_Dl(.5, .5)
    },
    rotation: {
      value: 0
    },
    map: {
      value: null
    },
    mapTransform: {
      value: new Class_Fl()
    },
    alphaMap: {
      value: null
    },
    alphaMapTransform: {
      value: new Class_Fl()
    },
    alphaTest: {
      value: 0
    }
  }
};

const const_Rn = {
  basic: {
    uniforms: merge([const_xe.common, const_xe.specularmap, const_xe.envmap, const_xe.aomap, const_xe.lightmap, const_xe.fog]),
    vertexShader: const_We.meshbasic_vert,
    fragmentShader: const_We.meshbasic_frag
  },
  lambert: {
    uniforms: merge([const_xe.common, const_xe.specularmap, const_xe.envmap, const_xe.aomap, const_xe.lightmap, const_xe.emissivemap, const_xe.bumpmap, const_xe.normalmap, const_xe.displacementmap, const_xe.fog, const_xe.lights, {
      emissive: {
        value: new Class_Ae(0)
      },
      envMapIntensity: {
        value: 1
      }
    }]),
    vertexShader: const_We.meshlambert_vert,
    fragmentShader: const_We.meshlambert_frag
  },
  phong: {
    uniforms: merge([const_xe.common, const_xe.specularmap, const_xe.envmap, const_xe.aomap, const_xe.lightmap, const_xe.emissivemap, const_xe.bumpmap, const_xe.normalmap, const_xe.displacementmap, const_xe.fog, const_xe.lights, {
      emissive: {
        value: new Class_Ae(0)
      },
      specular: {
        value: new Class_Ae(1118481)
      },
      shininess: {
        value: 30
      },
      envMapIntensity: {
        value: 1
      }
    }]),
    vertexShader: const_We.meshphong_vert,
    fragmentShader: const_We.meshphong_frag
  },
  standard: {
    uniforms: merge([const_xe.common, const_xe.envmap, const_xe.aomap, const_xe.lightmap, const_xe.emissivemap, const_xe.bumpmap, const_xe.normalmap, const_xe.displacementmap, const_xe.roughnessmap, const_xe.metalnessmap, const_xe.fog, const_xe.lights, {
      emissive: {
        value: new Class_Ae(0)
      },
      roughness: {
        value: 1
      },
      metalness: {
        value: 0
      },
      envMapIntensity: {
        value: 1
      }
    }]),
    vertexShader: const_We.meshphysical_vert,
    fragmentShader: const_We.meshphysical_frag
  },
  toon: {
    uniforms: merge([const_xe.common, const_xe.aomap, const_xe.lightmap, const_xe.emissivemap, const_xe.bumpmap, const_xe.normalmap, const_xe.displacementmap, const_xe.gradientmap, const_xe.fog, const_xe.lights, {
      emissive: {
        value: new Class_Ae(0)
      }
    }]),
    vertexShader: const_We.meshtoon_vert,
    fragmentShader: const_We.meshtoon_frag
  },
  matcap: {
    uniforms: merge([const_xe.common, const_xe.bumpmap, const_xe.normalmap, const_xe.displacementmap, const_xe.fog, {
      matcap: {
        value: null
      }
    }]),
    vertexShader: const_We.meshmatcap_vert,
    fragmentShader: const_We.meshmatcap_frag
  },
  points: {
    uniforms: merge([const_xe.points, const_xe.fog]),
    vertexShader: const_We.points_vert,
    fragmentShader: const_We.points_frag
  },
  dashed: {
    uniforms: merge([const_xe.common, const_xe.fog, {
      scale: {
        value: 1
      },
      dashSize: {
        value: 1
      },
      totalSize: {
        value: 2
      }
    }]),
    vertexShader: const_We.linedashed_vert,
    fragmentShader: const_We.linedashed_frag
  },
  depth: {
    uniforms: merge([const_xe.common, const_xe.displacementmap]),
    vertexShader: const_We.depth_vert,
    fragmentShader: const_We.depth_frag
  },
  normal: {
    uniforms: merge([const_xe.common, const_xe.bumpmap, const_xe.normalmap, const_xe.displacementmap, {
      opacity: {
        value: 1
      }
    }]),
    vertexShader: const_We.meshnormal_vert,
    fragmentShader: const_We.meshnormal_frag
  },
  sprite: {
    uniforms: merge([const_xe.sprite, const_xe.fog]),
    vertexShader: const_We.sprite_vert,
    fragmentShader: const_We.sprite_frag
  },
  background: {
    uniforms: {
      uvTransform: {
        value: new Class_Fl()
      },
      t2D: {
        value: null
      },
      backgroundIntensity: {
        value: 1
      }
    },
    vertexShader: const_We.background_vert,
    fragmentShader: const_We.background_frag
  },
  backgroundCube: {
    uniforms: {
      envMap: {
        value: null
      },
      backgroundBlurriness: {
        value: 0
      },
      backgroundIntensity: {
        value: 1
      },
      backgroundRotation: {
        value: new Class_Fl()
      }
    },
    vertexShader: const_We.backgroundCube_vert,
    fragmentShader: const_We.backgroundCube_frag
  },
  cube: {
    uniforms: {
      tCube: {
        value: null
      },
      tFlip: {
        value: -1
      },
      opacity: {
        value: 1
      }
    },
    vertexShader: const_We.cube_vert,
    fragmentShader: const_We.cube_frag
  },
  equirect: {
    uniforms: {
      tEquirect: {
        value: null
      }
    },
    vertexShader: const_We.equirect_vert,
    fragmentShader: const_We.equirect_frag
  },
  distance: {
    uniforms: merge([const_xe.common, const_xe.displacementmap, {
      referencePosition: {
        value: new Class_Ul()
      },
      nearDistance: {
        value: 1
      },
      farDistance: {
        value: 1e3
      }
    }]),
    vertexShader: const_We.distance_vert,
    fragmentShader: const_We.distance_frag
  },
  shadow: {
    uniforms: merge([const_xe.lights, const_xe.fog, {
      color: {
        value: new Class_Ae(0)
      },
      opacity: {
        value: 1
      }
    }]),
    vertexShader: const_We.shadow_vert,
    fragmentShader: const_We.shadow_frag
  }
};

const_Rn.physical = {
  uniforms: merge([const_Rn.standard.uniforms, {
    clearcoat: {
      value: 0
    },
    clearcoatMap: {
      value: null
    },
    clearcoatMapTransform: {
      value: new Class_Fl()
    },
    clearcoatNormalMap: {
      value: null
    },
    clearcoatNormalMapTransform: {
      value: new Class_Fl()
    },
    clearcoatNormalScale: {
      value: new Class_Dl(1, 1)
    },
    clearcoatRoughness: {
      value: 0
    },
    clearcoatRoughnessMap: {
      value: null
    },
    clearcoatRoughnessMapTransform: {
      value: new Class_Fl()
    },
    diffuseRoughness: {
      value: 0
    },
    diffuseRoughnessMap: {
      value: null
    },
    diffuseRoughnessMapTransform: {
      value: new Class_Fl()
    },
    dispersion: {
      value: 0
    },
    retroreflectivity: {
      value: 0
    },
    iridescence: {
      value: 0
    },
    iridescenceMap: {
      value: null
    },
    iridescenceMapTransform: {
      value: new Class_Fl()
    },
    iridescenceIOR: {
      value: 1.3
    },
    iridescenceThicknessMinimum: {
      value: 100
    },
    iridescenceThicknessMaximum: {
      value: 400
    },
    iridescenceThicknessMap: {
      value: null
    },
    iridescenceThicknessMapTransform: {
      value: new Class_Fl()
    },
    sheen: {
      value: 0
    },
    sheenColor: {
      value: new Class_Ae(0)
    },
    sheenColorMap: {
      value: null
    },
    sheenColorMapTransform: {
      value: new Class_Fl()
    },
    sheenRoughness: {
      value: 1
    },
    sheenRoughnessMap: {
      value: null
    },
    sheenRoughnessMapTransform: {
      value: new Class_Fl()
    },
    transmission: {
      value: 0
    },
    transmissionMap: {
      value: null
    },
    transmissionMapTransform: {
      value: new Class_Fl()
    },
    transmissionSamplerSize: {
      value: new Class_Dl()
    },
    transmissionSamplerMap: {
      value: null
    },
    thickness: {
      value: 0
    },
    thicknessMap: {
      value: null
    },
    thicknessMapTransform: {
      value: new Class_Fl()
    },
    attenuationDistance: {
      value: 0
    },
    attenuationColor: {
      value: new Class_Ae(0)
    },
    specularColor: {
      value: new Class_Ae(1, 1, 1)
    },
    specularColorMap: {
      value: null
    },
    specularColorMapTransform: {
      value: new Class_Fl()
    },
    specularIntensity: {
      value: 1
    },
    specularIntensityMap: {
      value: null
    },
    specularIntensityMapTransform: {
      value: new Class_Fl()
    },
    anisotropyVector: {
      value: new Class_Dl()
    },
    anisotropyMap: {
      value: null
    },
    anisotropyMapTransform: {
      value: new Class_Fl()
    }
  }]),
  vertexShader: const_We.meshphysical_vert,
  fragmentShader: const_We.meshphysical_frag
};

const const_Ir = {
  r: 0,
  b: 0,
  g: 0
};

const const_O0 = new Class_ia();

const const_Xd2 = new Class_Fl();

const_Xd2.set(-1, 0, 0, 0, 1, 0, 0, 0, 1);

function fn_B0(arg, arg2, arg3, arg4, arg5, arg6) {
  const value = new Class_Ae(0);
  let value2 = arg5 === !0 ? 0 : 1,
    value3,
    value4,
    value5 = null,
    version = 0,
    toneMapping2 = null;
  function fn(arg7) {
    let value6 = arg7.isScene === !0 ? arg7.background : null;
    if (value6 && value6.isTexture) {
      const value7 = arg7.backgroundBlurriness > 0;
      value6 = arg2.get(value6, value7);
    }
    return value6;
  }
  function render(arg7) {
    let value6 = !1;
    const value7 = fn(arg7);
    value7 === null ? fn2(value, value2) : value7 && value7.isColor && (fn2(value7, 1), value6 = !0);
    const environmentBlendMode = arg.xr.getEnvironmentBlendMode();
    environmentBlendMode === "additive" ? arg3.buffers.color.setClear(0, 0, 0, 1, arg6) : environmentBlendMode === "alpha-blend" && arg3.buffers.color.setClear(0, 0, 0, 0, arg6), (arg.autoClear || value6) && (arg3.buffers.depth.setTest(!0), arg3.buffers.depth.setMask(!0), arg3.buffers.color.setMask(!0), arg.clear(arg.autoClearColor, arg.autoClearDepth, arg.autoClearStencil));
  }
  function addToRenderList(arg7, arg8) {
    const value6 = fn(arg8);
    value6 && value6.isCubeTexture ? (value4 === void 0 && (value4 = new Class_Pt(new Class_us(1, 1, 1), new Class_Ri({
      name: "BackgroundCubeMaterial",
      uniforms: clone(const_Rn.backgroundCube.uniforms),
      vertexShader: const_Rn.backgroundCube.vertexShader,
      fragmentShader: const_Rn.backgroundCube.fragmentShader,
      side: side2,
      depthTest: !1,
      depthWrite: !1,
      fog: !1,
      allowOverride: !1
    })), value4.geometry.deleteAttribute("normal"), value4.geometry.deleteAttribute("uv"), value4.onBeforeRender = function (arg9, arg10, arg11) {
      this.matrixWorld.copyPosition(arg11.matrixWorld);
    }, Object.defineProperty(value4.material, "envMap", {
      get: function () {
        return this.uniforms.envMap.value;
      }
    }), arg4.update(value4)), value4.material.uniforms.envMap.value = value6, value4.material.uniforms.backgroundBlurriness.value = arg8.backgroundBlurriness, value4.material.uniforms.backgroundIntensity.value = arg8.backgroundIntensity, value4.material.uniforms.backgroundRotation.value.setFromMatrix4(const_O0.makeRotationFromEuler(arg8.backgroundRotation)).transpose(), value6.isRenderTargetTexture === !1 && value4.material.uniforms.backgroundRotation.value.premultiply(const_Xd2), value4.material.toneMapped = const_Se.getTransfer(value6.colorSpace) !== transfer2, (value5 !== value6 || version !== value6.version || toneMapping2 !== arg.toneMapping) && (value4.material.needsUpdate = !0, value5 = value6, version = value6.version, toneMapping2 = arg.toneMapping), value4.layers.enableAll(), arg7.unshift(value4, value4.geometry, value4.material, 0, 0, null)) : value6 && value6.isTexture && (value3 === void 0 && (value3 = new Class_Pt(new Class_js(2, 2), new Class_Ri({
      name: "BackgroundMaterial",
      uniforms: clone(const_Rn.background.uniforms),
      vertexShader: const_Rn.background.vertexShader,
      fragmentShader: const_Rn.background.fragmentShader,
      side,
      depthTest: !1,
      depthWrite: !1,
      fog: !1,
      allowOverride: !1
    })), value3.geometry.deleteAttribute("normal"), Object.defineProperty(value3.material, "map", {
      get: function () {
        return this.uniforms.t2D.value;
      }
    }), arg4.update(value3)), value3.material.uniforms.t2D.value = value6, value3.material.uniforms.backgroundIntensity.value = arg8.backgroundIntensity, value3.material.toneMapped = const_Se.getTransfer(value6.colorSpace) !== transfer2, value6.matrixAutoUpdate === !0 && value6.updateMatrix(), value3.material.uniforms.uvTransform.value.copy(value6.matrix), (value5 !== value6 || version !== value6.version || toneMapping2 !== arg.toneMapping) && (value3.material.needsUpdate = !0, value5 = value6, version = value6.version, toneMapping2 = arg.toneMapping), value3.layers.enableAll(), arg7.unshift(value3, value3.geometry, value3.material, 0, 0, null));
  }
  function fn2(arg7, arg8) {
    arg7.getRGB(const_Ir, fn_kd(arg)), arg3.buffers.color.setClear(const_Ir.r, const_Ir.g, const_Ir.b, arg8, arg6);
  }
  function dispose() {
    value4 !== void 0 && (value4.geometry.dispose(), value4.material.dispose(), value4 = void 0), value3 !== void 0 && (value3.geometry.dispose(), value3.material.dispose(), value3 = void 0);
  }
  return {
    getClearColor: function () {
      return value;
    },
    setClearColor: function (arg7, arg8 = 1) {
      value.set(arg7), value2 = arg8, fn2(value, value2);
    },
    getClearAlpha: function () {
      return value2;
    },
    setClearAlpha: function (arg7) {
      value2 = arg7, fn2(value, value2);
    },
    render,
    addToRenderList,
    dispose
  };
}

function fn_k0(arg, arg2) {
  const parameter = arg.getParameter(arg.MAX_VERTEX_ATTRIBS),
    value = {},
    value2 = fn5(null);
  let value3 = value2,
    value4 = !1;
  function setup(arg3, arg4, arg5, arg6, arg7) {
    let value5 = !1;
    const value6 = fn4(arg3, arg6, arg5, arg4);
    value3 !== value6 && (value3 = value6, fn2(value3.object)), value5 = fn6(arg3, arg6, arg5, arg7), value5 && fn7(arg3, arg6, arg5, arg7), arg7 !== null && arg2.update(arg7, arg.ELEMENT_ARRAY_BUFFER), (value5 || value4) && (value4 = !1, fn10(arg3, arg4, arg5, arg6), arg7 !== null && arg.bindBuffer(arg.ELEMENT_ARRAY_BUFFER, arg2.get(arg7).buffer));
  }
  function fn() {
    return arg.createVertexArray();
  }
  function fn2(arg3) {
    return arg.bindVertexArray(arg3);
  }
  function fn3(arg3) {
    return arg.deleteVertexArray(arg3);
  }
  function fn4(arg3, arg4, arg5, arg6) {
    const value5 = arg6.wireframe === !0;
    let value6 = value[arg4.id];
    value6 === void 0 && (value6 = {}, value[arg4.id] = value6);
    const value7 = arg3.isInstancedMesh === !0 ? arg3.id : 0;
    let value8 = value6[value7];
    value8 === void 0 && (value8 = {}, value6[value7] = value8);
    let value9 = value8[arg5.id];
    value9 === void 0 && (value9 = {}, value8[arg5.id] = value9);
    let value10 = value9[value5];
    return value10 === void 0 && (value10 = fn5(fn()), value9[value5] = value10), value10;
  }
  function fn5(object) {
    const newAttributes = [],
      enabledAttributes = [],
      attributeDivisors = [];
    for (let count = 0; count < parameter; count++) newAttributes[count] = 0, enabledAttributes[count] = 0, attributeDivisors[count] = 0;
    return {
      geometry: null,
      program: null,
      wireframe: !1,
      newAttributes,
      enabledAttributes,
      attributeDivisors,
      object,
      attributes: {},
      index: null
    };
  }
  function fn6(arg3, arg4, arg5, arg6) {
    const attributes = value3.attributes,
      attributes2 = arg4.attributes;
    let count = 0;
    const attributes3 = arg5.getAttributes();
    for (const value5 in attributes3) if (attributes3[value5].location >= 0) {
      const value6 = attributes[value5];
      let instanceMatrix = attributes2[value5];
      if (instanceMatrix === void 0 && (value5 === "instanceMatrix" && arg3.instanceMatrix && (instanceMatrix = arg3.instanceMatrix), value5 === "instanceColor" && arg3.instanceColor && (instanceMatrix = arg3.instanceColor)), value6 === void 0 || value6.attribute !== instanceMatrix || instanceMatrix && value6.data !== instanceMatrix.data) return !0;
      count++;
    }
    return value3.attributesNum !== count || value3.index !== arg6;
  }
  function fn7(arg3, arg4, arg5, index) {
    const attributes = {},
      attributes2 = arg4.attributes;
    let attributesNum = 0;
    const attributes3 = arg5.getAttributes();
    for (const value5 in attributes3) if (attributes3[value5].location >= 0) {
      let instanceMatrix = attributes2[value5];
      instanceMatrix === void 0 && (value5 === "instanceMatrix" && arg3.instanceMatrix && (instanceMatrix = arg3.instanceMatrix), value5 === "instanceColor" && arg3.instanceColor && (instanceMatrix = arg3.instanceColor));
      const value6 = {};
      value6.attribute = instanceMatrix, instanceMatrix && instanceMatrix.data && (value6.data = instanceMatrix.data), attributes[value5] = value6, attributesNum++;
    }
    value3.attributes = attributes, value3.attributesNum = attributesNum, value3.index = index;
  }
  function initAttributes() {
    const newAttributes = value3.newAttributes;
    for (let count = 0, length = newAttributes.length; count < length; count++) newAttributes[count] = 0;
  }
  function enableAttribute(arg3) {
    fn8(arg3, 0);
  }
  function fn8(arg3, arg4) {
    const newAttributes = value3.newAttributes,
      enabledAttributes = value3.enabledAttributes,
      attributeDivisors = value3.attributeDivisors;
    newAttributes[arg3] = 1, enabledAttributes[arg3] === 0 && (arg.enableVertexAttribArray(arg3), enabledAttributes[arg3] = 1), attributeDivisors[arg3] !== arg4 && (arg.vertexAttribDivisor(arg3, arg4), attributeDivisors[arg3] = arg4);
  }
  function disableUnusedAttributes() {
    const newAttributes = value3.newAttributes,
      enabledAttributes = value3.enabledAttributes;
    for (let count = 0, length = enabledAttributes.length; count < length; count++) enabledAttributes[count] !== newAttributes[count] && (arg.disableVertexAttribArray(count), enabledAttributes[count] = 0);
  }
  function fn9(arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
    arg9 === !0 ? arg.vertexAttribIPointer(arg3, arg4, arg5, arg7, arg8) : arg.vertexAttribPointer(arg3, arg4, arg5, arg6, arg7, arg8);
  }
  function fn10(arg3, arg4, arg5, arg6) {
    initAttributes();
    const attributes = arg6.attributes,
      attributes2 = arg5.getAttributes(),
      defaultAttributeValues = arg4.defaultAttributeValues;
    for (const value5 in attributes2) {
      const value6 = attributes2[value5];
      if (value6.location >= 0) {
        let instanceMatrix = attributes[value5];
        if (instanceMatrix === void 0 && (value5 === "instanceMatrix" && arg3.instanceMatrix && (instanceMatrix = arg3.instanceMatrix), value5 === "instanceColor" && arg3.instanceColor && (instanceMatrix = arg3.instanceColor)), instanceMatrix !== void 0) {
          const normalized = instanceMatrix.normalized,
            itemSize = instanceMatrix.itemSize,
            value7 = arg2.get(instanceMatrix);
          if (value7 === void 0) continue;
          const buffer = value7.buffer,
            type2 = value7.type,
            bytesPerElement = value7.bytesPerElement,
            value8 = type2 === arg.INT || type2 === arg.UNSIGNED_INT || instanceMatrix.gpuType === const_ul;
          if (instanceMatrix.isInterleavedBufferAttribute) {
            const data = instanceMatrix.data,
              value9 = data.isInterleavedBuffer === !0 ? data.stride : data.itemSize,
              offset = instanceMatrix.offset;
            if (data.isInstancedInterleavedBuffer || data.isInstancedBufferAttribute) {
              for (let count = 0; count < value6.locationSize; count++) fn8(value6.location + count, data.meshPerAttribute);
              arg3.isInstancedMesh !== !0 && arg6._maxInstanceCount === void 0 && (arg6._maxInstanceCount = data.meshPerAttribute * data.count);
            } else for (let count = 0; count < value6.locationSize; count++) enableAttribute(value6.location + count);
            arg.bindBuffer(arg.ARRAY_BUFFER, buffer);
            for (let count = 0; count < value6.locationSize; count++) fn9(value6.location + count, itemSize / value6.locationSize, type2, normalized, value9 * bytesPerElement, (offset + itemSize / value6.locationSize * count) * bytesPerElement, value8);
          } else {
            if (instanceMatrix.isInstancedBufferAttribute) {
              for (let count = 0; count < value6.locationSize; count++) fn8(value6.location + count, instanceMatrix.meshPerAttribute);
              arg3.isInstancedMesh !== !0 && arg6._maxInstanceCount === void 0 && (arg6._maxInstanceCount = instanceMatrix.meshPerAttribute * instanceMatrix.count);
            } else for (let count = 0; count < value6.locationSize; count++) enableAttribute(value6.location + count);
            arg.bindBuffer(arg.ARRAY_BUFFER, buffer);
            for (let count = 0; count < value6.locationSize; count++) fn9(value6.location + count, itemSize / value6.locationSize, type2, normalized, itemSize * bytesPerElement, itemSize / value6.locationSize * count * bytesPerElement, value8);
          }
        } else if (defaultAttributeValues !== void 0) {
          const value7 = defaultAttributeValues[value5];
          if (value7 !== void 0) switch (value7.length) {
            case 2:
              arg.vertexAttrib2fv(value6.location, value7);
              break;
            case 3:
              arg.vertexAttrib3fv(value6.location, value7);
              break;
            case 4:
              arg.vertexAttrib4fv(value6.location, value7);
              break;
            default:
              arg.vertexAttrib1fv(value6.location, value7);
          }
        }
      }
    }
    disableUnusedAttributes();
  }
  function dispose() {
    reset();
    for (const value5 in value) {
      const value6 = value[value5];
      for (const value7 in value6) {
        const value8 = value6[value7];
        for (const value9 in value8) {
          const value10 = value8[value9];
          for (const value11 in value10) fn3(value10[value11].object), delete value10[value11];
          delete value8[value9];
        }
      }
      delete value[value5];
    }
  }
  function releaseStatesOfGeometry(arg3) {
    if (value[arg3.id] === void 0) return;
    const value5 = value[arg3.id];
    for (const value6 in value5) {
      const value7 = value5[value6];
      for (const value8 in value7) {
        const value9 = value7[value8];
        for (const value10 in value9) fn3(value9[value10].object), delete value9[value10];
        delete value7[value8];
      }
    }
    delete value[arg3.id];
  }
  function releaseStatesOfProgram(arg3) {
    for (const value5 in value) {
      const value6 = value[value5];
      for (const value7 in value6) {
        const value8 = value6[value7];
        if (value8[arg3.id] === void 0) continue;
        const value9 = value8[arg3.id];
        for (const value10 in value9) fn3(value9[value10].object), delete value9[value10];
        delete value8[arg3.id];
      }
    }
  }
  function releaseStatesOfObject(arg3) {
    for (const value5 in value) {
      const value6 = value[value5],
        value7 = arg3.isInstancedMesh === !0 ? arg3.id : 0,
        value8 = value6[value7];
      if (value8 !== void 0) {
        for (const value9 in value8) {
          const value10 = value8[value9];
          for (const value11 in value10) fn3(value10[value11].object), delete value10[value11];
          delete value8[value9];
        }
        delete value6[value7], Object.keys(value6).length === 0 && delete value[value5];
      }
    }
  }
  function reset() {
    resetDefaultState(), value4 = !0, value3 !== value2 && (value3 = value2, fn2(value3.object));
  }
  function resetDefaultState() {
    value2.geometry = null, value2.program = null, value2.wireframe = !1;
  }
  return {
    setup,
    reset,
    resetDefaultState,
    dispose,
    releaseStatesOfGeometry,
    releaseStatesOfObject,
    releaseStatesOfProgram,
    initAttributes,
    enableAttribute,
    disableUnusedAttributes
  };
}

function fn_z0(arg, arg2, arg3) {
  let value;
  function setMode(arg4) {
    value = arg4;
  }
  function render(arg4, arg5) {
    arg.drawArrays(value, arg4, arg5), arg3.update(arg5, value, 1);
  }
  function renderInstances(arg4, arg5, arg6) {
    arg6 !== 0 && (arg.drawArraysInstanced(value, arg4, arg5, arg6), arg3.update(arg5, value, arg6));
  }
  function renderMultiDraw(arg4, arg5, arg6) {
    if (arg6 === 0) return;
    arg2.get("WEBGL_multi_draw").multiDrawArraysWEBGL(value, arg4, 0, arg5, 0, arg6);
    let count = 0;
    for (let count2 = 0; count2 < arg6; count2++) count += arg5[count2];
    arg3.update(count, value, 1);
  }
  this.setMode = setMode, this.render = render, this.renderInstances = renderInstances, this.renderMultiDraw = renderMultiDraw;
}

function fn_H0(arg, arg2, arg3, arg4) {
  let parameter;
  function getMaxAnisotropy() {
    if (parameter !== void 0) return parameter;
    if (arg2.has("EXT_texture_filter_anisotropic") === !0) {
      const value2 = arg2.get("EXT_texture_filter_anisotropic");
      parameter = arg.getParameter(value2.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
    } else parameter = 0;
    return parameter;
  }
  function textureFormatReadable(arg5) {
    return !(arg5 !== format && arg4.convert(arg5) !== arg.getParameter(arg.IMPLEMENTATION_COLOR_READ_FORMAT));
  }
  function textureTypeReadable(arg5) {
    const value2 = arg5 === type && (arg2.has("EXT_color_buffer_half_float") || arg2.has("EXT_color_buffer_float"));
    return !(arg5 !== const_jt && arg5 !== const_cn && !value2 && arg4.convert(arg5) !== arg.getParameter(arg.IMPLEMENTATION_COLOR_READ_TYPE));
  }
  function getMaxPrecision(arg5) {
    if (arg5 === "highp") {
      if (arg.getShaderPrecisionFormat(arg.VERTEX_SHADER, arg.HIGH_FLOAT).precision > 0 && arg.getShaderPrecisionFormat(arg.FRAGMENT_SHADER, arg.HIGH_FLOAT).precision > 0) return "highp";
      arg5 = "mediump";
    }
    return arg5 === "mediump" && arg.getShaderPrecisionFormat(arg.VERTEX_SHADER, arg.MEDIUM_FLOAT).precision > 0 && arg.getShaderPrecisionFormat(arg.FRAGMENT_SHADER, arg.MEDIUM_FLOAT).precision > 0 ? "mediump" : "lowp";
  }
  let precision = arg3.precision !== void 0 ? arg3.precision : "highp";
  const value = getMaxPrecision(precision);
  value !== precision && (fn_Re("WebGLRenderer:", precision, "not supported, using", value, "instead."), precision = value);
  const reversedDepthBuffer = arg3.reversedDepthBuffer === !0 && arg2.has("EXT_clip_control"),
    logarithmicDepthBuffer = arg3.logarithmicDepthBuffer === !0 && reversedDepthBuffer === !1;
  arg3.reversedDepthBuffer === !0 && reversedDepthBuffer === !1 && fn_Re("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."), arg3.logarithmicDepthBuffer === !0 && reversedDepthBuffer === !0 && fn_Re("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");
  const parameter2 = arg.getParameter(arg.MAX_TEXTURE_IMAGE_UNITS),
    parameter3 = arg.getParameter(arg.MAX_VERTEX_TEXTURE_IMAGE_UNITS),
    parameter4 = arg.getParameter(arg.MAX_TEXTURE_SIZE),
    parameter5 = arg.getParameter(arg.MAX_CUBE_MAP_TEXTURE_SIZE),
    parameter6 = arg.getParameter(arg.MAX_VERTEX_ATTRIBS),
    parameter7 = arg.getParameter(arg.MAX_VERTEX_UNIFORM_VECTORS),
    parameter8 = arg.getParameter(arg.MAX_VARYING_VECTORS),
    parameter9 = arg.getParameter(arg.MAX_FRAGMENT_UNIFORM_VECTORS),
    parameter10 = arg.getParameter(arg.MAX_SAMPLES),
    parameter11 = arg.getParameter(arg.SAMPLES);
  return {
    isWebGL2: !0,
    getMaxAnisotropy,
    getMaxPrecision,
    textureFormatReadable,
    textureTypeReadable,
    precision,
    logarithmicDepthBuffer,
    reversedDepthBuffer,
    maxTextures: parameter2,
    maxVertexTextures: parameter3,
    maxTextureSize: parameter4,
    maxCubemapSize: parameter5,
    maxAttributes: parameter6,
    maxVertexUniforms: parameter7,
    maxVaryings: parameter8,
    maxFragmentUniforms: parameter9,
    maxSamples: parameter10,
    samples: parameter11
  };
}

function fn_G0(arg) {
  const value = this;
  let value2 = null,
    numPlanes = 0,
    value3 = !1,
    value4 = !1;
  const value5 = new Class_ai(),
    value6 = new Class_Fl(),
    uniform = {
      value: null,
      needsUpdate: !1
    };
  this.uniform = uniform, this.numPlanes = 0, this.numIntersection = 0, this.init = function (arg2, arg3) {
    const value7 = arg2.length !== 0 || arg3 || numPlanes !== 0 || value3;
    return value3 = arg3, numPlanes = arg2.length, value7;
  }, this.beginShadows = function () {
    value4 = !0, fn2(null);
  }, this.endShadows = function () {
    value4 = !1;
  }, this.setGlobalState = function (arg2, arg3) {
    value2 = fn2(arg2, arg3, 0);
  }, this.setState = function (arg2, arg3, arg4) {
    const clippingPlanes = arg2.clippingPlanes,
      clipIntersection = arg2.clipIntersection,
      clipShadows = arg2.clipShadows,
      value7 = arg.get(arg2);
    if (!value3 || clippingPlanes === null || clippingPlanes.length === 0 || value4 && !clipShadows) value4 ? fn2(null) : fn();else {
      const numPlanes2 = value4 ? 0 : numPlanes,
        value8 = numPlanes2 * 4;
      let clippingState = value7.clippingState || null;
      uniform.value = clippingState, clippingState = fn2(clippingPlanes, arg3, value8, arg4);
      for (let count = 0; count !== value8; ++count) clippingState[count] = value2[count];
      value7.clippingState = clippingState, this.numIntersection = clipIntersection ? this.numPlanes : 0, this.numPlanes += numPlanes2;
    }
  };
  function fn() {
    uniform.value !== value2 && (uniform.value = value2, uniform.needsUpdate = numPlanes > 0), value.numPlanes = numPlanes, value.numIntersection = 0;
  }
  function fn2(arg2, arg3, arg4, arg5) {
    const numPlanes2 = arg2 !== null ? arg2.length : 0;
    let float32Array4 = null;
    if (numPlanes2 !== 0) {
      if (float32Array4 = uniform.value, arg5 !== !0 || float32Array4 === null) {
        const value7 = arg4 + numPlanes2 * 4,
          matrixWorldInverse = arg3.matrixWorldInverse;
        value6.getNormalMatrix(matrixWorldInverse), (float32Array4 === null || float32Array4.length < value7) && (float32Array4 = new Float32Array(value7));
        for (let count = 0, value8 = arg4; count !== numPlanes2; ++count, value8 += 4) value5.copy(arg2[count]).applyMatrix4(matrixWorldInverse, value6), value5.normal.toArray(float32Array4, value8), float32Array4[value8 + 3] = value5.constant;
      }
      uniform.value = float32Array4, uniform.needsUpdate = !0;
    }
    return value.numPlanes = numPlanes2, value.numIntersection = 0, float32Array4;
  }
}

class Class_Il extends Class_In {
  constructor(height = 1, arg = {}) {
    super(height, height, arg), this.isWebGLCubeRenderTarget = !0;
    const value = {
        width: height,
        height,
        depth: 1
      },
      list = [value, value, value, value, value, value];
    this.texture = new Class_Fd(list), this._setTextureOptions(arg), this.texture.isRenderTargetTexture = !0;
  }
  fromEquirectangularTexture(arg, value) {
    this.texture.type = value.type, this.texture.colorSpace = value.colorSpace, this.texture.generateMipmaps = value.generateMipmaps, this.texture.minFilter = value.minFilter, this.texture.magFilter = value.magFilter;
    const value2 = {
        uniforms: {
          tEquirect: {
            value: null
          }
        },
        vertexShader: `

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,
        fragmentShader: `

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`
      },
      value3 = new Class_us(5, 5, 5),
      value4 = new Class_Ri({
        name: "CubemapFromEquirect",
        uniforms: clone(value2.uniforms),
        vertexShader: value2.vertexShader,
        fragmentShader: value2.fragmentShader,
        side: side2,
        blending
      });
    value4.uniforms.tEquirect.value = value;
    const value5 = new Class_Pt(value3, value4),
      minFilter3 = value.minFilter;
    return value.minFilter === minFilter2 && (value.minFilter = minFilter), new Class_Ko(1, 10, this).update(arg, value5), value.minFilter = minFilter3, value5.geometry.dispose(), value5.material.dispose(), this;
  }
  clear(arg, arg2 = !0, arg3 = !0, arg4 = !0) {
    const renderTarget = arg.getRenderTarget();
    for (let count = 0; count < 6; count++) arg.setRenderTarget(this, count), arg.clear(arg2, arg3, arg4);
    arg.setRenderTarget(renderTarget);
  }
}

const const_cu = 256;

const const_V0 = 3;

const const_W0 = 20;

const const_Yd2 = 256;

const const_qd = 16;

const const_X0 = 3;

const const_Y0 = new Class_Ul();

const const_q0 = new Class_Ae();

class Class_ta2 {
  constructor(_renderer) {
    this._renderer = _renderer, this._cubeSize = 0, this._sourceTarget = null, this._cubeCamera = new Class_Ko(1, 10, null), this._boxMesh = new Class_Pt(new Class_us(5, 5, 5), null), this._cubemapMaterial = null, this._equirectMaterial = null, this._blurMaterial = null, this._ggxMaterial = null, this._integrationMaterial = null;
  }
  fromScene(arg, arg2 = 0, arg3 = .1, arg4 = 100, arg5 = {}) {
    const {
        size = 256,
        position = const_Y0
      } = arg5,
      _renderer = this._renderer;
    this._setSize(size);
    const value = this._allocateTarget(),
      value2 = this._getSourceTarget(!0);
    arg2 > 0 && (value2.texture.mipmapsAutoUpdate = !1);
    const autoClear = _renderer.autoClear,
      autoClearColor = _renderer.autoClearColor,
      autoClearDepth = _renderer.autoClearDepth,
      autoClearStencil = _renderer.autoClearStencil,
      background = arg.background;
    _renderer.autoClear = !0, _renderer.autoClearColor = !0, _renderer.autoClearDepth = !0, _renderer.autoClearStencil = !0, background === null && (arg.background = _renderer.getClearColor(const_q0));
    const value3 = new Class_Ko(arg3, arg4, value2);
    return value3.position.copy(position), value3.update(_renderer, arg), _renderer.autoClear = autoClear, _renderer.autoClearColor = autoClearColor, _renderer.autoClearDepth = autoClearDepth, _renderer.autoClearStencil = autoClearStencil, arg.background = background, arg2 > 0 && (value2.texture.mipmapsAutoUpdate = !0, this._blur(value, arg2)), this._applyPMREM(value), value;
  }
  fromEquirectangular(arg, arg2 = null) {
    return this._fromTexture(arg, arg2);
  }
  fromCubemap(arg, arg2 = null) {
    return this._fromTexture(arg, arg2);
  }
  compileCubemapShader() {
    this._cubemapMaterial === null && (this._cubemapMaterial = fn_hu(), this._compileMaterial(this._cubemapMaterial));
  }
  compileEquirectangularShader() {
    this._equirectMaterial === null && (this._equirectMaterial = fn_du(), this._compileMaterial(this._equirectMaterial));
  }
  dispose() {
    this._sourceTarget !== null && this._sourceTarget.dispose(), this._cubemapMaterial !== null && this._cubemapMaterial.dispose(), this._equirectMaterial !== null && this._equirectMaterial.dispose(), this._blurMaterial !== null && this._blurMaterial.dispose(), this._ggxMaterial !== null && this._ggxMaterial.dispose(), this._integrationMaterial !== null && this._integrationMaterial.dispose(), this._boxMesh.geometry.dispose();
  }
  static lodToRoughness(arg, arg2) {
    return arg2 > 0 ? 1 - Math.sqrt(1 - arg / arg2) : 0;
  }
  _setSize(arg) {
    this._cubeSize = Math.max(const_cu, floorPowerOfTwo(arg));
  }
  _fromTexture(arg, arg2) {
    arg.mapping === const_is || arg.mapping === const_Hs ? this._setSize(arg.image.length === 0 ? const_cu : arg.image[0].width || arg.image[0].image.width) : this._setSize(arg.image.width / 4);
    const value = arg2 || this._allocateTarget();
    return this._textureToCubemap(arg), this._applyPMREM(value), value;
  }
  _allocateTarget() {
    const _cubeSize = this._cubeSize,
      value = fn_uu(_cubeSize, !1, !1),
      value2 = Math.log2(_cubeSize) - const_V0;
    for (let count = 0; count <= value2; count++) value.texture.mipmaps.push({
      width: _cubeSize >> count,
      height: _cubeSize >> count
    });
    return value.texture.name = "PMREM", value.texture.isPMREMTexture = !0, value;
  }
  _getSourceTarget(arg = !1) {
    const _cubeSize = this._cubeSize,
      _sourceTarget = this._sourceTarget;
    return (_sourceTarget === null || _sourceTarget.width !== _cubeSize || arg && _sourceTarget.depthBuffer === !1) && (_sourceTarget !== null && _sourceTarget.dispose(), this._sourceTarget = fn_uu(_cubeSize, !0, arg)), this._sourceTarget;
  }
  _compileMaterial(material) {
    this._boxMesh.material = material, this._renderer.compile(this._boxMesh, this._cubeCamera.children[0]);
  }
  _renderCube(renderTarget, activeMipmapLevel, material) {
    const _boxMesh = this._boxMesh,
      _cubeCamera = this._cubeCamera;
    _boxMesh.material = material, _cubeCamera.renderTarget = renderTarget, _cubeCamera.activeMipmapLevel = activeMipmapLevel;
    const value = renderTarget.width >> activeMipmapLevel;
    renderTarget.viewport.set(0, 0, value, value), _cubeCamera.update(this._renderer, _boxMesh), renderTarget.viewport.set(0, 0, renderTarget.width, renderTarget.height);
  }
  _textureToCubemap(value) {
    let _equirectMaterial;
    value.mapping === const_is || value.mapping === const_Hs ? (this._cubemapMaterial === null && (this._cubemapMaterial = fn_hu()), _equirectMaterial = this._cubemapMaterial, _equirectMaterial.uniforms.flipEnvMap.value = value.isRenderTargetTexture === !1 ? -1 : 1) : (this._equirectMaterial === null && (this._equirectMaterial = fn_du()), _equirectMaterial = this._equirectMaterial), _equirectMaterial.uniforms.envMap.value = value, this._renderCube(this._getSourceTarget(), 0, _equirectMaterial);
  }
  _applyPMREM(arg) {
    this._ggxMaterial === null && (this._ggxMaterial = fn_S0(), this._integrationMaterial = fn_K02());
    const _cubeSize = this._cubeSize,
      value = arg.texture.mipmaps.length - 1,
      uniforms = this._ggxMaterial.uniforms;
    uniforms.envMap.value = this._sourceTarget.texture;
    const uniforms2 = this._integrationMaterial.uniforms;
    uniforms2.envMap.value = this._sourceTarget.texture, uniforms2.sourceLod.value = Math.log2(_cubeSize / const_qd);
    for (let count = 0; count <= value; count++) {
      const value2 = Class_ta2.lodToRoughness(count, value);
      if (count > value - const_X0) uniforms2.roughness.value = value2, this._renderCube(arg, count, this._integrationMaterial);else {
        const value3 = value2 > 0 ? Math.log2(_cubeSize) + .5 * Math.log2(6 / (const_Yd2 * Math.pow(value2, 4))) + .5 : 0;
        uniforms.roughness.value = value2, uniforms.lodBias.value = value3, this._renderCube(arg, count, this._ggxMaterial);
      }
    }
  }
  _blur(arg, arg2) {
    this._blurMaterial === null && (this._blurMaterial = fn_Z02());
    const _blurMaterial = this._blurMaterial,
      uniforms = _blurMaterial.uniforms,
      _sourceTarget = this._sourceTarget;
    uniforms.sigma.value = Math.min(arg2, Math.PI) / Math.SQRT2, uniforms.envMap.value = _sourceTarget.texture, this._renderCube(arg, 0, _blurMaterial), uniforms.envMap.value = arg.texture, this._renderCube(_sourceTarget, 0, _blurMaterial);
  }
}

function fn_uu(arg, generateMipmaps, depthBuffer) {
  return new Class_Il(arg, {
    minFilter: minFilter2,
    generateMipmaps,
    type,
    colorSpace: workingColorSpace,
    depthBuffer
  });
}

function fn_tr(name, uniforms, fragmentShader3) {
  return new Class_Ri({
    name,
    uniforms,
    vertexShader: const_We.cube_vert,
    fragmentShader: fragmentShader3,
    side: side2,
    blending,
    depthTest: !1,
    depthWrite: !1
  });
}

function fn_S0() {
  return fn_tr("PMREMGGXConvolution", {
    envMap: {
      value: null
    },
    roughness: {
      value: 0
    },
    lodBias: {
      value: 0
    }
  }, `

		#define GGX_SAMPLES ${const_Yd2}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`);
}

function fn_K02() {
  return fn_tr("PMREMGGXIntegration", {
    envMap: {
      value: null
    },
    roughness: {
      value: 0
    },
    sourceLod: {
      value: 0
    },
    sourceSize: {
      value: const_qd
    }
  }, `

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`);
}

function fn_Z02() {
  return fn_tr("PMREMSphericalGaussianBlur", {
    envMap: {
      value: null
    },
    sigma: {
      value: 0
    }
  }, `

		#define SAMPLES ${const_W0}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`);
}

function fn_du() {
  return fn_tr("PMREMEquirectangularToCubemap", {
    envMap: {
      value: null
    }
  }, `

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`);
}

function fn_hu() {
  return fn_tr("PMREMCubemapToCubemap", {
    envMap: {
      value: null
    },
    flipEnvMap: {
      value: -1
    }
  }, `

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`);
}

function fn_J0(arg) {
  let weakMap4 = new WeakMap(),
    weakMap5 = new WeakMap(),
    value = null;
  function get(arg2, arg3 = !1) {
    return arg2 == null ? null : arg3 ? fn2(arg2) : fn(arg2);
  }
  function fn(arg2) {
    if (arg2 && arg2.isTexture) {
      const mapping = arg2.mapping;
      if (mapping === const_Or || mapping === const__a) if (weakMap4.has(arg2)) {
        const texture = weakMap4.get(arg2).texture;
        return fn3(texture, arg2.mapping);
      } else {
        const image = arg2.image;
        if (image && image.height > 0) {
          const value2 = new Class_Il(image.height);
          return value2.fromEquirectangularTexture(arg, arg2), weakMap4.set(arg2, value2), arg2.addEventListener("dispose", fn5), fn3(value2.texture, arg2.mapping);
        } else return null;
      }
    }
    return arg2;
  }
  function fn2(arg2) {
    if (arg2 && arg2.isTexture && arg2.isPMREMTexture !== !0) {
      const mapping = arg2.mapping,
        value2 = mapping === const_Or || mapping === const__a,
        value3 = mapping === const_is || mapping === const_Hs;
      if (value2 || value3) {
        let value4 = weakMap5.get(arg2);
        const value5 = value4 !== void 0 ? value4.texture.pmremVersion : 0;
        if (arg2.isRenderTargetTexture && arg2.pmremVersion !== value5) return value === null && (value = new Class_ta2(arg)), value4 = value2 ? value.fromEquirectangular(arg2, value4) : value.fromCubemap(arg2, value4), value4.texture.pmremVersion = arg2.pmremVersion, weakMap5.set(arg2, value4), value4.texture;
        if (value4 !== void 0) return value4.texture;
        {
          const image = arg2.image;
          return value2 && image && image.height > 0 || value3 && image && fn4(image) ? (value === null && (value = new Class_ta2(arg)), value4 = value2 ? value.fromEquirectangular(arg2) : value.fromCubemap(arg2), value4.texture.pmremVersion = arg2.pmremVersion, weakMap5.set(arg2, value4), arg2.addEventListener("dispose", fn6), value4.texture) : null;
        }
      }
    }
    return arg2;
  }
  function fn3(arg2, arg3) {
    return arg3 === const_Or ? arg2.mapping = const_is : arg3 === const__a && (arg2.mapping = const_Hs), arg2;
  }
  function fn4(arg2) {
    let count = 0;
    const count2 = 6;
    for (let count3 = 0; count3 < count2; count3++) arg2[count3] !== void 0 && count++;
    return count === count2;
  }
  function fn5(arg2) {
    const target = arg2.target;
    target.removeEventListener("dispose", fn5);
    const value2 = weakMap4.get(target);
    value2 !== void 0 && (weakMap4.delete(target), value2.dispose());
  }
  function fn6(arg2) {
    const target = arg2.target;
    target.removeEventListener("dispose", fn6);
    const value2 = weakMap5.get(target);
    value2 !== void 0 && (weakMap5.delete(target), value2.dispose());
  }
  function dispose() {
    weakMap4 = new WeakMap(), weakMap5 = new WeakMap(), value !== null && (value.dispose(), value = null);
  }
  return {
    get,
    dispose
  };
}

function fn_Q0(arg) {
  const value = {};
  function fn(arg2) {
    if (value[arg2] !== void 0) return value[arg2];
    const extension = arg.getExtension(arg2);
    return value[arg2] = extension, extension;
  }
  return {
    has: function (arg2) {
      return fn(arg2) !== null;
    },
    init: function () {
      fn("EXT_color_buffer_float"), fn("WEBGL_clip_cull_distance"), fn("OES_texture_float_linear"), fn("EXT_color_buffer_half_float"), fn("WEBGL_multisampled_render_to_texture"), fn("WEBGL_render_shared_exponent");
    },
    get: function (arg2) {
      const value2 = fn(arg2);
      return value2 === null && fn_ji("WebGLRenderer: " + arg2 + " extension not supported."), value2;
    }
  };
}

function fn_j02(arg, arg2, arg3, arg4) {
  const value = {},
    weakMap4 = new WeakMap(),
    finalizationRegistry = new FinalizationRegistry(arg5 => delete value[arg5]);
  function fn(arg5) {
    fn2(arg5.target);
  }
  function fn2(arg5) {
    arg5.index !== null && arg2.remove(arg5.index);
    for (const value3 in arg5.attributes) arg2.remove(arg5.attributes[value3]);
    arg5.removeEventListener("dispose", fn), delete value[arg5.id], finalizationRegistry.unregister(arg5);
    const value2 = weakMap4.get(arg5);
    value2 && (arg2.remove(value2), weakMap4.delete(arg5)), arg4.releaseStatesOfGeometry(arg5), arg5.isInstancedBufferGeometry === !0 && delete arg5._maxInstanceCount, arg3.memory.geometries--;
  }
  function get(arg5, arg6) {
    return value[arg6.id] !== void 0 || (arg6.addEventListener("dispose", fn), value[arg6.id] = new WeakRef(arg6), finalizationRegistry.register(arg6, arg6.id, arg6), arg3.memory.geometries++), arg6;
  }
  function update(arg5) {
    const attributes = arg5.attributes;
    for (const value2 in attributes) arg2.update(attributes[value2], arg.ARRAY_BUFFER);
  }
  function fn3(arg5) {
    const index = arg5.index,
      position = arg5.attributes.position;
    let version = 0;
    if (position === void 0) return;
    const value2 = index !== null ? index.array.length : position.array.length / 3 - 1,
      value3 = position.count >= 65535 ? Class_Cd : Class_Rd,
      value4 = new value3(Math.ceil(value2 / 3) * 6, 1),
      array = value4.array;
    if (index !== null) {
      const array2 = index.array;
      version = index.version;
      for (let count = 0, count2 = 0; count < value2; count += 3) {
        const value6 = array2[count + 0],
          value7 = array2[count + 1],
          value8 = array2[count + 2];
        array[count2++] = value6, array[count2++] = value7, array[count2++] = value7, array[count2++] = value8, array[count2++] = value8, array[count2++] = value6;
      }
    } else {
      version = position.version;
      for (let count = 0, count2 = 0; count < value2; count += 3) {
        const value6 = count + 0,
          value7 = count + 1,
          value8 = count + 2;
        array[count2++] = value6, array[count2++] = value7, array[count2++] = value7, array[count2++] = value8, array[count2++] = value8, array[count2++] = value6;
      }
    }
    value4.version = version;
    const value5 = weakMap4.get(arg5);
    value5 && arg2.remove(value5), weakMap4.set(arg5, value4);
  }
  function getWireframeAttribute(arg5) {
    const value2 = weakMap4.get(arg5);
    if (value2) {
      const index = arg5.index;
      index !== null && value2.version < index.version && fn3(arg5);
    } else fn3(arg5);
    return weakMap4.get(arg5);
  }
  function dispose() {
    for (const value2 in value) {
      const value3 = value[value2].deref();
      value3 !== void 0 && fn2(value3);
    }
  }
  return {
    get,
    update,
    getWireframeAttribute,
    dispose
  };
}

function fn_ex(arg, arg2, arg3) {
  let value;
  function setMode(arg4) {
    value = arg4;
  }
  let type2, bytesPerElement;
  function setIndex(arg4) {
    type2 = arg4.type, bytesPerElement = arg4.bytesPerElement;
  }
  function render(arg4, arg5) {
    arg.drawElements(value, arg5, type2, arg4 * bytesPerElement), arg3.update(arg5, value, 1);
  }
  function renderInstances(arg4, arg5, arg6) {
    arg6 !== 0 && (arg.drawElementsInstanced(value, arg5, type2, arg4 * bytesPerElement, arg6), arg3.update(arg5, value, arg6));
  }
  function renderMultiDraw(arg4, arg5, arg6) {
    if (arg6 === 0) return;
    arg2.get("WEBGL_multi_draw").multiDrawElementsWEBGL(value, arg5, 0, type2, arg4, 0, arg6);
    let count = 0;
    for (let count2 = 0; count2 < arg6; count2++) count += arg5[count2];
    arg3.update(count, value, 1);
  }
  this.setMode = setMode, this.setIndex = setIndex, this.render = render, this.renderInstances = renderInstances, this.renderMultiDraw = renderMultiDraw;
}

function fn_tx(arg) {
  const memory = {
      geometries: 0,
      textures: 0
    },
    render = {
      frame: 0,
      calls: 0,
      triangles: 0,
      points: 0,
      lines: 0
    };
  function update(arg2, arg3, arg4) {
    switch (render.calls++, arg3) {
      case arg.TRIANGLES:
        render.triangles += arg4 * (arg2 / 3);
        break;
      case arg.LINES:
        render.lines += arg4 * (arg2 / 2);
        break;
      case arg.LINE_STRIP:
        render.lines += arg4 * (arg2 - 1);
        break;
      case arg.LINE_LOOP:
        render.lines += arg4 * arg2;
        break;
      case arg.POINTS:
        render.points += arg4 * arg2;
        break;
      default:
        fn_Ne("WebGLInfo: Unknown draw mode:", arg3);
        break;
    }
  }
  function reset() {
    render.calls = 0, render.triangles = 0, render.points = 0, render.lines = 0;
  }
  return {
    memory,
    render,
    programs: null,
    autoReset: !0,
    reset,
    update
  };
}

function fn_nx(arg, arg2, arg3) {
  const weakMap4 = new WeakMap(),
    value = new Class_Ol();
  function update(arg4, arg5, arg6) {
    const morphTargetInfluences = arg4.morphTargetInfluences,
      value2 = arg5.morphAttributes.position || arg5.morphAttributes.normal || arg5.morphAttributes.color,
      count = value2 !== void 0 ? value2.length : 0;
    let value3 = weakMap4.get(arg5);
    if (value3 === void 0 || value3.count !== count) {
      let fn = function () {
        texture.dispose(), weakMap4.delete(arg5), arg5.removeEventListener("dispose", fn);
      };
      value3 !== void 0 && value3.texture.dispose();
      const value4 = arg5.morphAttributes.position !== void 0,
        value5 = arg5.morphAttributes.normal !== void 0,
        value6 = arg5.morphAttributes.color !== void 0,
        position = arg5.morphAttributes.position || [],
        normal = arg5.morphAttributes.normal || [],
        color = arg5.morphAttributes.color || [];
      let count2 = 0;
      value4 === !0 && (count2 = 1), value5 === !0 && (count2 = 2), value6 === !0 && (count2 = 3);
      let maxTextureSize = arg5.attributes.position.count * count2,
        count3 = 1;
      maxTextureSize > arg2.maxTextureSize && (count3 = Math.ceil(maxTextureSize / arg2.maxTextureSize), maxTextureSize = arg2.maxTextureSize);
      const float32Array4 = new Float32Array(maxTextureSize * count3 * 4 * count),
        texture = new Class_Ad(float32Array4, maxTextureSize, count3, count);
      texture.type = const_cn, texture.needsUpdate = !0;
      const value7 = count2 * 4;
      for (let count4 = 0; count4 < count; count4++) {
        const value8 = position[count4],
          value9 = normal[count4],
          value10 = color[count4],
          value11 = maxTextureSize * count3 * 4 * count4;
        for (let count5 = 0; count5 < value8.count; count5++) {
          const value12 = count5 * value7;
          value4 === !0 && (value.fromBufferAttribute(value8, count5), float32Array4[value11 + value12 + 0] = value.x, float32Array4[value11 + value12 + 1] = value.y, float32Array4[value11 + value12 + 2] = value.z, float32Array4[value11 + value12 + 3] = 0), value5 === !0 && (value.fromBufferAttribute(value9, count5), float32Array4[value11 + value12 + 4] = value.x, float32Array4[value11 + value12 + 5] = value.y, float32Array4[value11 + value12 + 6] = value.z, float32Array4[value11 + value12 + 7] = 0), value6 === !0 && (value.fromBufferAttribute(value10, count5), float32Array4[value11 + value12 + 8] = value.x, float32Array4[value11 + value12 + 9] = value.y, float32Array4[value11 + value12 + 10] = value.z, float32Array4[value11 + value12 + 11] = value10.itemSize === 4 ? value.w : 1);
        }
      }
      value3 = {
        count,
        texture,
        size: new Class_Dl(maxTextureSize, count3)
      }, weakMap4.set(arg5, value3), arg5.addEventListener("dispose", fn);
    }
    if (arg4.isInstancedMesh === !0 && arg4.morphTexture !== null) arg6.getUniforms().setValue(arg, "morphTexture", arg4.morphTexture, arg3);else {
      let count2 = 0;
      for (let count3 = 0; count3 < morphTargetInfluences.length; count3++) count2 += morphTargetInfluences[count3];
      const value4 = arg5.morphTargetsRelative ? 1 : 1 - count2;
      arg6.getUniforms().setValue(arg, "morphTargetBaseInfluence", value4), arg6.getUniforms().setValue(arg, "morphTargetInfluences", morphTargetInfluences);
    }
    arg6.getUniforms().setValue(arg, "morphTargetsTexture", value3.texture, arg3), arg6.getUniforms().setValue(arg, "morphTargetsTextureSize", value3.size);
  }
  return {
    update
  };
}

function fn_ix(arg, arg2, arg3, arg4, arg5) {
  let weakMap4 = new WeakMap();
  function update(arg6) {
    const frame = arg5.render.frame,
      geometry = arg6.geometry,
      value = arg2.get(arg6, geometry);
    if (weakMap4.get(value) !== frame && (arg2.update(value), weakMap4.set(value, frame)), arg6.isInstancedMesh && (arg6.hasEventListener("dispose", fn) === !1 && arg6.addEventListener("dispose", fn), weakMap4.get(arg6) !== frame && (arg3.update(arg6.instanceMatrix, arg.ARRAY_BUFFER), arg6.instanceColor !== null && arg3.update(arg6.instanceColor, arg.ARRAY_BUFFER), weakMap4.set(arg6, frame))), arg6.isSkinnedMesh) {
      const skeleton = arg6.skeleton;
      weakMap4.get(skeleton) !== frame && (skeleton.update(), weakMap4.set(skeleton, frame));
    }
    return value;
  }
  function dispose() {
    weakMap4 = new WeakMap();
  }
  function fn(arg6) {
    const target = arg6.target;
    target.removeEventListener("dispose", fn), arg4.releaseStatesOfObject(target), arg3.remove(target.instanceMatrix), target.instanceColor !== null && arg3.remove(target.instanceColor);
  }
  return {
    update,
    dispose
  };
}

const const_sx = {
  [const_sd]: "LINEAR_TONE_MAPPING",
  [const_rd]: "REINHARD_TONE_MAPPING",
  [const_ad]: "CINEON_TONE_MAPPING",
  [const_od]: "ACES_FILMIC_TONE_MAPPING",
  [const_cd]: "AGX_TONE_MAPPING",
  [const_ud]: "NEUTRAL_TONE_MAPPING",
  [const_ld]: "CUSTOM_TONE_MAPPING"
};

function fn_rx(type2, arg, arg2, arg3, depthBuffer, stencilBuffer) {
  const value = new Class_In(arg, arg2, {
    type: type2,
    depthBuffer,
    stencilBuffer,
    samples: arg3 ? 4 : 0,
    storeMultisampledDepthBuffer: !1,
    storeMultisampledStencilBuffer: !1,
    resolveDepthBuffer: !1,
    resolveStencilBuffer: !1
  });
  let value2 = null,
    value3 = null,
    value4 = null;
  const value5 = new Class_Ht();
  value5.setAttribute("position", new Class_mt2([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)), value5.setAttribute("uv", new Class_mt2([0, 2, 0, 0, 2, 0], 2));
  const value6 = new Class_gm({
      uniforms: {
        tDiffuse: {
          value: null
        }
      },
      vertexShader: `
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,
      fragmentShader: `
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,
      depthTest: !1,
      depthWrite: !1
    }),
    value7 = new Class_Pt(value5, value6),
    value8 = new Class_Cl(-1, 1, 1, -1, 0, 1);
  let outputColorSpace = null,
    toneMapping2 = null,
    value9 = !1,
    toneMapping3,
    value10 = null,
    list = [],
    value11 = !1;
  this.setSize = function (arg4, arg5) {
    value.setSize(arg4, arg5), value2 !== null && value2.setSize(arg4, arg5), value3 !== null && value3.setSize(arg4, arg5);
    for (let count = 0; count < list.length; count++) {
      const value12 = list[count];
      value12.setSize && value12.setSize(arg4, arg5);
    }
  }, this.setEffects = function (arg4) {
    list = arg4, value11 = list.length > 0 && list[0].isRenderPass === !0;
    const width = value.width,
      height = value.height;
    list.length > 0 && value2 === null && (value2 = new Class_In(width, height, {
      type,
      depthBuffer: !1,
      stencilBuffer: !1
    }), value3 = new Class_In(width, height, {
      type,
      depthBuffer: !1,
      stencilBuffer: !1
    }));
    const storeMultisampledDepthBuffer = depthBuffer === !0 && list.some(item => item.needsDepthTexture === !0);
    storeMultisampledDepthBuffer !== (value.depthTexture !== null) && (storeMultisampledDepthBuffer === !0 && value4 === null && (value4 = new Class_os(width, height), stencilBuffer === !0 && (value4.format = const_ci, value4.type = const_rs)), value.dispose(), value.depthTexture = storeMultisampledDepthBuffer ? value4 : null, value.resolveDepthBuffer = storeMultisampledDepthBuffer, value.storeMultisampledDepthBuffer = storeMultisampledDepthBuffer);
    for (let count = 0; count < list.length; count++) {
      const value12 = list[count];
      value12.setSize && value12.setSize(width, height), storeMultisampledDepthBuffer && value12.needsDepthTexture === !0 && value12.setDepthTexture && value12.setDepthTexture(value4);
    }
  }, this.begin = function (arg4, arg5) {
    if (value9 || arg4.toneMapping === toneMapping && list.length === 0) return !1;
    if (value10 = arg5, arg5 !== null) {
      const width = arg5.width,
        height = arg5.height;
      (value.width !== width || value.height !== height) && this.setSize(width, height);
    }
    return value11 === !1 && arg4.setRenderTarget(value), toneMapping3 = arg4.toneMapping, arg4.toneMapping = toneMapping, !0;
  }, this.hasRenderPass = function () {
    return value11;
  }, this.end = function (arg4, arg5) {
    arg4.toneMapping = toneMapping3, value9 = !0;
    let value12 = value,
      value13 = value2;
    for (let count = 0; count < list.length; count++) {
      const value14 = list[count];
      value14.enabled !== !1 && (value14.render(arg4, value13, value12, arg5), value14.needsSwap !== !1 && (value12 = value13, value13 = value13 === value2 ? value3 : value2));
    }
    if (outputColorSpace !== arg4.outputColorSpace || toneMapping2 !== arg4.toneMapping) {
      outputColorSpace = arg4.outputColorSpace, toneMapping2 = arg4.toneMapping, value6.defines = {}, const_Se.getTransfer(outputColorSpace) === transfer2 && (value6.defines.SRGB_TRANSFER = "");
      const value14 = const_sx[toneMapping2];
      value14 && (value6.defines[value14] = ""), value6.needsUpdate = !0;
    }
    value6.uniforms.tDiffuse.value = value12.texture, arg4.setRenderTarget(value10), arg4.render(value7, value8), value10 = null, value9 = !1;
  }, this.isCompositing = function () {
    return value9;
  }, this.dispose = function () {
    value.dispose(), value2 !== null && value2.dispose(), value3 !== null && value3.dispose(), value5.dispose(), value6.dispose();
  };
}

const const_Sd3 = new Class_Mt();

const const_Kd = new Class_os(1, 1);

const const_Zd = new Class_Od(1);

const const_Jd = new Class_Ad();

const const_Qd2 = new Class_Hp();

const const_jd2 = new Class_Fd();

const const_fu = [];

const const_pu = [];

const float32Array = new Float32Array(16);

const float32Array2 = new Float32Array(9);

const float32Array3 = new Float32Array(4);

function fn_ms(arg, arg2, arg3) {
  const value = arg[0];
  if (value <= 0 || value > 0) return arg;
  const value2 = arg2 * arg3;
  let float32Array4 = const_fu[value2];
  if (float32Array4 === void 0 && (float32Array4 = new Float32Array(value2), const_fu[value2] = float32Array4), arg2 !== 0) {
    value.toArray(float32Array4, 0);
    for (let count = 1, count2 = 0; count !== arg2; ++count) count2 += arg3, arg[count].toArray(float32Array4, count2);
  }
  return float32Array4;
}

function fn_Et(arg, arg2) {
  if (arg.length !== arg2.length) return !1;
  for (let count = 0, length = arg.length; count < length; count++) if (arg[count] !== arg2[count]) return !1;
  return !0;
}

function fn_Tt(arg, arg2) {
  for (let count = 0, length = arg2.length; count < length; count++) arg[count] = arg2[count];
}

function fn_oa(arg, arg2) {
  let int32Array = const_pu[arg2];
  int32Array === void 0 && (int32Array = new Int32Array(arg2), const_pu[arg2] = int32Array);
  for (let count = 0; count !== arg2; ++count) int32Array[count] = arg.allocateTextureUnit();
  return int32Array;
}

function fn_ax(arg, arg2) {
  const cache = this.cache;
  cache[0] !== arg2 && (arg.uniform1f(this.addr, arg2), cache[0] = arg2);
}

function fn_ox(arg, arg2) {
  const cache = this.cache;
  if (arg2.x !== void 0) (cache[0] !== arg2.x || cache[1] !== arg2.y) && (arg.uniform2f(this.addr, arg2.x, arg2.y), cache[0] = arg2.x, cache[1] = arg2.y);else {
    if (fn_Et(cache, arg2)) return;
    arg.uniform2fv(this.addr, arg2), fn_Tt(cache, arg2);
  }
}

function fn_lx(arg, arg2) {
  const cache = this.cache;
  if (arg2.x !== void 0) (cache[0] !== arg2.x || cache[1] !== arg2.y || cache[2] !== arg2.z) && (arg.uniform3f(this.addr, arg2.x, arg2.y, arg2.z), cache[0] = arg2.x, cache[1] = arg2.y, cache[2] = arg2.z);else if (arg2.r !== void 0) (cache[0] !== arg2.r || cache[1] !== arg2.g || cache[2] !== arg2.b) && (arg.uniform3f(this.addr, arg2.r, arg2.g, arg2.b), cache[0] = arg2.r, cache[1] = arg2.g, cache[2] = arg2.b);else {
    if (fn_Et(cache, arg2)) return;
    arg.uniform3fv(this.addr, arg2), fn_Tt(cache, arg2);
  }
}

function fn_cx(arg, arg2) {
  const cache = this.cache;
  if (arg2.x !== void 0) (cache[0] !== arg2.x || cache[1] !== arg2.y || cache[2] !== arg2.z || cache[3] !== arg2.w) && (arg.uniform4f(this.addr, arg2.x, arg2.y, arg2.z, arg2.w), cache[0] = arg2.x, cache[1] = arg2.y, cache[2] = arg2.z, cache[3] = arg2.w);else {
    if (fn_Et(cache, arg2)) return;
    arg.uniform4fv(this.addr, arg2), fn_Tt(cache, arg2);
  }
}

function fn_ux(arg, arg2) {
  const cache = this.cache,
    elements = arg2.elements;
  if (elements === void 0) {
    if (fn_Et(cache, arg2)) return;
    arg.uniformMatrix2fv(this.addr, !1, arg2), fn_Tt(cache, arg2);
  } else {
    if (fn_Et(cache, elements)) return;
    float32Array3.set(elements), arg.uniformMatrix2fv(this.addr, !1, float32Array3), fn_Tt(cache, elements);
  }
}

function fn_dx(arg, arg2) {
  const cache = this.cache,
    elements = arg2.elements;
  if (elements === void 0) {
    if (fn_Et(cache, arg2)) return;
    arg.uniformMatrix3fv(this.addr, !1, arg2), fn_Tt(cache, arg2);
  } else {
    if (fn_Et(cache, elements)) return;
    float32Array2.set(elements), arg.uniformMatrix3fv(this.addr, !1, float32Array2), fn_Tt(cache, elements);
  }
}

function fn_hx(arg, arg2) {
  const cache = this.cache,
    elements = arg2.elements;
  if (elements === void 0) {
    if (fn_Et(cache, arg2)) return;
    arg.uniformMatrix4fv(this.addr, !1, arg2), fn_Tt(cache, arg2);
  } else {
    if (fn_Et(cache, elements)) return;
    float32Array.set(elements), arg.uniformMatrix4fv(this.addr, !1, float32Array), fn_Tt(cache, elements);
  }
}

function fn_fx(arg, arg2) {
  const cache = this.cache;
  cache[0] !== arg2 && (arg.uniform1i(this.addr, arg2), cache[0] = arg2);
}

function fn_px(arg, arg2) {
  const cache = this.cache;
  if (arg2.x !== void 0) (cache[0] !== arg2.x || cache[1] !== arg2.y) && (arg.uniform2i(this.addr, arg2.x, arg2.y), cache[0] = arg2.x, cache[1] = arg2.y);else {
    if (fn_Et(cache, arg2)) return;
    arg.uniform2iv(this.addr, arg2), fn_Tt(cache, arg2);
  }
}

function fn_mx(arg, arg2) {
  const cache = this.cache;
  if (arg2.x !== void 0) (cache[0] !== arg2.x || cache[1] !== arg2.y || cache[2] !== arg2.z) && (arg.uniform3i(this.addr, arg2.x, arg2.y, arg2.z), cache[0] = arg2.x, cache[1] = arg2.y, cache[2] = arg2.z);else {
    if (fn_Et(cache, arg2)) return;
    arg.uniform3iv(this.addr, arg2), fn_Tt(cache, arg2);
  }
}

function fn_gx(arg, arg2) {
  const cache = this.cache;
  if (arg2.x !== void 0) (cache[0] !== arg2.x || cache[1] !== arg2.y || cache[2] !== arg2.z || cache[3] !== arg2.w) && (arg.uniform4i(this.addr, arg2.x, arg2.y, arg2.z, arg2.w), cache[0] = arg2.x, cache[1] = arg2.y, cache[2] = arg2.z, cache[3] = arg2.w);else {
    if (fn_Et(cache, arg2)) return;
    arg.uniform4iv(this.addr, arg2), fn_Tt(cache, arg2);
  }
}

function fn__x(arg, arg2) {
  const cache = this.cache;
  cache[0] !== arg2 && (arg.uniform1ui(this.addr, arg2), cache[0] = arg2);
}

function fn_xx(arg, arg2) {
  const cache = this.cache;
  if (arg2.x !== void 0) (cache[0] !== arg2.x || cache[1] !== arg2.y) && (arg.uniform2ui(this.addr, arg2.x, arg2.y), cache[0] = arg2.x, cache[1] = arg2.y);else {
    if (fn_Et(cache, arg2)) return;
    arg.uniform2uiv(this.addr, arg2), fn_Tt(cache, arg2);
  }
}

function fn_vx(arg, arg2) {
  const cache = this.cache;
  if (arg2.x !== void 0) (cache[0] !== arg2.x || cache[1] !== arg2.y || cache[2] !== arg2.z) && (arg.uniform3ui(this.addr, arg2.x, arg2.y, arg2.z), cache[0] = arg2.x, cache[1] = arg2.y, cache[2] = arg2.z);else {
    if (fn_Et(cache, arg2)) return;
    arg.uniform3uiv(this.addr, arg2), fn_Tt(cache, arg2);
  }
}

function fn_Mx2(arg, arg2) {
  const cache = this.cache;
  if (arg2.x !== void 0) (cache[0] !== arg2.x || cache[1] !== arg2.y || cache[2] !== arg2.z || cache[3] !== arg2.w) && (arg.uniform4ui(this.addr, arg2.x, arg2.y, arg2.z, arg2.w), cache[0] = arg2.x, cache[1] = arg2.y, cache[2] = arg2.z, cache[3] = arg2.w);else {
    if (fn_Et(cache, arg2)) return;
    arg.uniform4uiv(this.addr, arg2), fn_Tt(cache, arg2);
  }
}

function fn_la(arg) {
  return arg.version === 0 && (arg.compareFunction = const_yd, arg.needsUpdate = !0), arg;
}

function fn_Sx(arg, arg2, arg3) {
  const cache = this.cache,
    value = arg3.allocateTextureUnit();
  cache[0] !== value && (arg.uniform1i(this.addr, value), cache[0] = value);
  let value2;
  this.type === arg.SAMPLER_2D_SHADOW ? value2 = fn_la(const_Kd) : value2 = const_Sd3, arg3.setTexture2D(arg2 || value2, value);
}

function fn_yx(arg, arg2, arg3) {
  const cache = this.cache,
    value = arg3.allocateTextureUnit();
  cache[0] !== value && (arg.uniform1i(this.addr, value), cache[0] = value), arg3.setTexture3D(arg2 || const_Qd2, value);
}

function fn_bx(arg, arg2, arg3) {
  const cache = this.cache,
    value = arg3.allocateTextureUnit();
  cache[0] !== value && (arg.uniform1i(this.addr, value), cache[0] = value);
  let value2;
  this.type === arg.SAMPLER_CUBE_SHADOW ? value2 = fn_la(const_Zd) : value2 = const_jd2, arg3.setTextureCube(arg2 || value2, value);
}

function fn_Ex2(arg, arg2, arg3) {
  const cache = this.cache,
    value = arg3.allocateTextureUnit();
  cache[0] !== value && (arg.uniform1i(this.addr, value), cache[0] = value), arg3.setTexture2DArray(arg2 || const_Jd, value);
}

function fn_Tx2(arg) {
  switch (arg) {
    case 5126:
      return fn_ax;
    case 35664:
      return fn_ox;
    case 35665:
      return fn_lx;
    case 35666:
      return fn_cx;
    case 35674:
      return fn_ux;
    case 35675:
      return fn_dx;
    case 35676:
      return fn_hx;
    case 5124:
    case 35670:
      return fn_fx;
    case 35667:
    case 35671:
      return fn_px;
    case 35668:
    case 35672:
      return fn_mx;
    case 35669:
    case 35673:
      return fn_gx;
    case 5125:
      return fn__x;
    case 36294:
      return fn_xx;
    case 36295:
      return fn_vx;
    case 36296:
      return fn_Mx2;
    case 35678:
    case 36198:
    case 36298:
    case 36306:
    case 35682:
      return fn_Sx;
    case 35679:
    case 36299:
    case 36307:
      return fn_yx;
    case 35680:
    case 36300:
    case 36308:
    case 36293:
      return fn_bx;
    case 36289:
    case 36303:
    case 36311:
    case 36292:
      return fn_Ex2;
  }
}

function fn_Ax2(arg, arg2) {
  arg.uniform1fv(this.addr, arg2);
}

function fn_wx(arg, arg2) {
  const value = fn_ms(arg2, this.size, 2);
  arg.uniform2fv(this.addr, value);
}

function fn_Rx2(arg, arg2) {
  const value = fn_ms(arg2, this.size, 3);
  arg.uniform3fv(this.addr, value);
}

function fn_Cx2(arg, arg2) {
  const value = fn_ms(arg2, this.size, 4);
  arg.uniform4fv(this.addr, value);
}

function fn_Px2(arg, arg2) {
  const value = fn_ms(arg2, this.size, 4);
  arg.uniformMatrix2fv(this.addr, !1, value);
}

function fn_Lx2(arg, arg2) {
  const value = fn_ms(arg2, this.size, 9);
  arg.uniformMatrix3fv(this.addr, !1, value);
}

function fn_Ix2(arg, arg2) {
  const value = fn_ms(arg2, this.size, 16);
  arg.uniformMatrix4fv(this.addr, !1, value);
}

function fn_Nx2(arg, arg2) {
  arg.uniform1iv(this.addr, arg2);
}

function fn_Dx2(arg, arg2) {
  arg.uniform2iv(this.addr, arg2);
}

function fn_Ux2(arg, arg2) {
  arg.uniform3iv(this.addr, arg2);
}

function fn_Fx2(arg, arg2) {
  arg.uniform4iv(this.addr, arg2);
}

function fn_Ox2(arg, arg2) {
  arg.uniform1uiv(this.addr, arg2);
}

function fn_Bx2(arg, arg2) {
  arg.uniform2uiv(this.addr, arg2);
}

function fn_kx(arg, arg2) {
  arg.uniform3uiv(this.addr, arg2);
}

function fn_zx(arg, arg2) {
  arg.uniform4uiv(this.addr, arg2);
}

function fn_Hx2(arg, arg2, arg3) {
  const cache = this.cache,
    length = arg2.length,
    value = fn_oa(arg3, length);
  fn_Et(cache, value) || (arg.uniform1iv(this.addr, value), fn_Tt(cache, value));
  let value2;
  this.type === arg.SAMPLER_2D_SHADOW ? value2 = fn_la(const_Kd) : value2 = const_Sd3;
  for (let count = 0; count !== length; ++count) arg3.setTexture2D(arg2[count] || value2, value[count]);
}

function fn_Gx2(arg, arg2, arg3) {
  const cache = this.cache,
    length = arg2.length,
    value = fn_oa(arg3, length);
  fn_Et(cache, value) || (arg.uniform1iv(this.addr, value), fn_Tt(cache, value));
  for (let count = 0; count !== length; ++count) arg3.setTexture3D(arg2[count] || const_Qd2, value[count]);
}

function fn_Vx2(arg, arg2, arg3) {
  const cache = this.cache,
    length = arg2.length,
    value = fn_oa(arg3, length);
  fn_Et(cache, value) || (arg.uniform1iv(this.addr, value), fn_Tt(cache, value));
  let value2;
  this.type === arg.SAMPLER_CUBE_SHADOW ? value2 = fn_la(const_Zd) : value2 = const_jd2;
  for (let count = 0; count !== length; ++count) arg3.setTextureCube(arg2[count] || value2, value[count]);
}

function fn_Wx2(arg, arg2, arg3) {
  const cache = this.cache,
    length = arg2.length,
    value = fn_oa(arg3, length);
  fn_Et(cache, value) || (arg.uniform1iv(this.addr, value), fn_Tt(cache, value));
  for (let count = 0; count !== length; ++count) arg3.setTexture2DArray(arg2[count] || const_Jd, value[count]);
}

function fn_Xx2(arg) {
  switch (arg) {
    case 5126:
      return fn_Ax2;
    case 35664:
      return fn_wx;
    case 35665:
      return fn_Rx2;
    case 35666:
      return fn_Cx2;
    case 35674:
      return fn_Px2;
    case 35675:
      return fn_Lx2;
    case 35676:
      return fn_Ix2;
    case 5124:
    case 35670:
      return fn_Nx2;
    case 35667:
    case 35671:
      return fn_Dx2;
    case 35668:
    case 35672:
      return fn_Ux2;
    case 35669:
    case 35673:
      return fn_Fx2;
    case 5125:
      return fn_Ox2;
    case 36294:
      return fn_Bx2;
    case 36295:
      return fn_kx;
    case 36296:
      return fn_zx;
    case 35678:
    case 36198:
    case 36298:
    case 36306:
    case 35682:
      return fn_Hx2;
    case 35679:
    case 36299:
    case 36307:
      return fn_Gx2;
    case 35680:
    case 36300:
    case 36308:
    case 36293:
      return fn_Vx2;
    case 36289:
    case 36303:
    case 36311:
    case 36292:
      return fn_Wx2;
  }
}

class Class_Yx {
  constructor(id, arg, addr) {
    this.id = id, this.addr = addr, this.cache = [], this.type = arg.type, this.setValue = fn_Tx2(arg.type);
  }
}

class Class_qx {
  constructor(id, arg, addr) {
    this.id = id, this.addr = addr, this.cache = [], this.type = arg.type, this.size = arg.size, this.setValue = fn_Xx2(arg.type);
  }
}

class Class_Sx {
  constructor(id) {
    this.id = id, this.seq = [], this.map = {};
  }
  setValue(arg, arg2, arg3) {
    const seq = this.seq;
    for (let count = 0, length = seq.length; count !== length; ++count) {
      const value = seq[count];
      value.setValue(arg, arg2[value.id], arg3);
    }
  }
}

const const_Ya = /(\w+)(\])?(\[|\.)?/g;

function fn_xu(arg, arg2) {
  arg.seq.push(arg2), arg.map[arg2.id] = arg2;
}

function fn_Kx2(arg, arg2, arg3) {
  const name = arg.name,
    length = name.length;
  for (const_Ya.lastIndex = 0;;) {
    const value = const_Ya.exec(name),
      lastIndex = const_Ya.lastIndex;
    let value2 = value[1];
    const value3 = value[2] === "]",
      value4 = value[3];
    if (value3 && (value2 = value2 | 0), value4 === void 0 || value4 === "[" && lastIndex + 2 === length) {
      fn_xu(arg3, value4 === void 0 ? new Class_Yx(value2, arg, arg2) : new Class_qx(value2, arg, arg2));
      break;
    } else {
      let value5 = arg3.map[value2];
      value5 === void 0 && (value5 = new Class_Sx(value2), fn_xu(arg3, value5)), arg3 = value5;
    }
  }
}

class Class_Vr {
  constructor(arg, arg2) {
    this.seq = [], this.map = {};
    const programParameter = arg.getProgramParameter(arg2, arg.ACTIVE_UNIFORMS);
    for (let count = 0; count < programParameter; ++count) {
      const activeUniform = arg.getActiveUniform(arg2, count),
        uniformLocation = arg.getUniformLocation(arg2, activeUniform.name);
      fn_Kx2(activeUniform, uniformLocation, this);
    }
    const list = [],
      list2 = [];
    for (const item of this.seq) item.type === arg.SAMPLER_2D_SHADOW || item.type === arg.SAMPLER_CUBE_SHADOW || item.type === arg.SAMPLER_2D_ARRAY_SHADOW ? list.push(item) : list2.push(item);
    list.length > 0 && (this.seq = list.concat(list2));
  }
  setValue(arg, arg2, arg3, arg4) {
    const value = this.map[arg2];
    value !== void 0 && value.setValue(arg, arg3, arg4);
  }
  setOptional(arg, arg2, arg3) {
    const value = arg2[arg3];
    value !== void 0 && this.setValue(arg, arg3, value);
  }
  static upload(arg, arg2, arg3, arg4) {
    for (let count = 0, length = arg2.length; count !== length; ++count) {
      const value = arg2[count],
        value2 = arg3[value.id];
      value2.needsUpdate !== !1 && value.setValue(arg, value2.value, arg4);
    }
  }
  static seqWithValue(arg, arg2) {
    const list = [];
    for (let count = 0, length = arg.length; count !== length; ++count) {
      const value = arg[count];
      value.id in arg2 && list.push(value);
    }
    return list;
  }
}

function fn_vu(arg, arg2, arg3) {
  const shader = arg.createShader(arg2);
  return arg.shaderSource(shader, arg3), arg.compileShader(shader), shader;
}

const const_Zx = 37297;

let const_Jx = 0;

function fn_Qx(arg, arg2) {
  const value = arg.split(`
`),
    list = [],
    value2 = Math.max(arg2 - 6, 0),
    value3 = Math.min(arg2 + 6, value.length);
  for (let value4 = value2; value4 < value3; value4++) {
    const value5 = value4 + 1;
    list.push(`${value5 === arg2 ? ">" : " "} ${value5}: ${value[value4]}`);
  }
  return list.join(`
`);
}

const const_Mu = new Class_Fl();

function fn_jx(arg) {
  const_Se._getMatrix(const_Mu, const_Se.workingColorSpace, arg);
  const value = `mat3( ${const_Mu.elements.map(element => element.toFixed(4))} )`;
  switch (const_Se.getTransfer(arg)) {
    case transfer:
      return [value, "LinearTransferOETF"];
    case transfer2:
      return [value, "sRGBTransferOETF"];
    default:
      return fn_Re("WebGLProgram: Unsupported color space: ", arg), [value, "LinearTransferOETF"];
  }
}

function fn_Su(arg, arg2, arg3) {
  const shaderParameter = arg.getShaderParameter(arg2, arg.COMPILE_STATUS),
    value = (arg.getShaderInfoLog(arg2) || "").trim();
  if (shaderParameter && value === "") return "";
  const value2 = /ERROR: 0:(\d+)/.exec(value);
  if (value2) {
    const value3 = parseInt(value2[1]);
    return arg3.toUpperCase() + `

` + value + `

` + fn_Qx(arg.getShaderSource(arg2), value3);
  } else return value;
}

function fn_ev(arg, arg2) {
  const value = fn_jx(arg2);
  return [`vec4 ${arg}( vec4 value ) {`, `	return ${value[1]}( vec4( ${value[0]} * value.rgb, value.a ) );`, "}"].join(`
`);
}

const const_tv = {
  [const_sd]: "Linear",
  [const_rd]: "Reinhard",
  [const_ad]: "Cineon",
  [const_od]: "ACESFilmic",
  [const_cd]: "AgX",
  [const_ud]: "Neutral",
  [const_ld]: "Custom"
};

function fn_nv(arg, arg2) {
  const value = const_tv[arg2];
  return value === void 0 ? (fn_Re("WebGLProgram: Unsupported toneMapping:", arg2), "vec3 " + arg + "( vec3 color ) { return LinearToneMapping( color ); }") : "vec3 " + arg + "( vec3 color ) { return " + value + "ToneMapping( color ); }";
}

const const_Nr = new Class_Ul();

function fn_iv() {
  const_Se.getLuminanceCoefficients(const_Nr);
  const fixed = const_Nr.x.toFixed(4),
    fixed2 = const_Nr.y.toFixed(4),
    fixed3 = const_Nr.z.toFixed(4);
  return ["float luminance( const in vec3 rgb ) {", `	const vec3 weights = vec3( ${fixed}, ${fixed2}, ${fixed3} );`, "	return dot( weights, rgb );", "}"].join(`
`);
}

function fn_sv(arg) {
  return [arg.extensionClipCullDistance ? "#extension GL_ANGLE_clip_cull_distance : require" : "", arg.extensionMultiDraw ? "#extension GL_ANGLE_multi_draw : require" : ""].filter(fn_Ns).join(`
`);
}

function fn_rv(arg) {
  const list = [];
  for (const value in arg) {
    const value2 = arg[value];
    value2 !== !1 && list.push("#define " + value + " " + value2);
  }
  return list.join(`
`);
}

function fn_av(arg, arg2) {
  const value = {},
    programParameter = arg.getProgramParameter(arg2, arg.ACTIVE_ATTRIBUTES);
  for (let count = 0; count < programParameter; count++) {
    const activeAttrib = arg.getActiveAttrib(arg2, count),
      name = activeAttrib.name;
    let locationSize = 1;
    activeAttrib.type === arg.FLOAT_MAT2 && (locationSize = 2), activeAttrib.type === arg.FLOAT_MAT3 && (locationSize = 3), activeAttrib.type === arg.FLOAT_MAT4 && (locationSize = 4), value[name] = {
      type: activeAttrib.type,
      location: arg.getAttribLocation(arg2, name),
      locationSize
    };
  }
  return value;
}

function fn_Ns(arg) {
  return arg !== "";
}

function fn_yu(arg, arg2) {
  const value = arg2.numSpotLightShadows + arg2.numSpotLightMaps - arg2.numSpotLightShadowsWithMaps;
  return arg.replace(/NUM_SUN_LIGHTS/g, arg2.numSunLights).replace(/NUM_DIR_LIGHTS/g, arg2.numDirLights).replace(/NUM_SPOT_LIGHTS/g, arg2.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g, arg2.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g, value).replace(/NUM_RECT_AREA_LIGHTS/g, arg2.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g, arg2.numPointLights).replace(/NUM_HEMI_LIGHTS/g, arg2.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g, arg2.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g, arg2.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g, arg2.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g, arg2.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g, arg2.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g, arg2.numLightProbeGrids);
}

function fn_bu(arg, arg2) {
  return arg.replace(/NUM_CLIPPING_PLANES/g, arg2.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g, arg2.numClippingPlanes - arg2.numClipIntersection);
}

const const_ov = /^[ \t]*#include +<([\w\d./]+)>/gm;

function fn_Jo(arg) {
  return arg.replace(const_ov, fn_lv);
}

function fn_lv(arg, arg2) {
  const value = const_We[arg2];
  if (value === void 0) throw new Error("THREE.WebGLProgram: Can not resolve #include <" + arg2 + ">");
  return fn_Jo(value);
}

const const_cv = /#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;

function fn_Eu2(arg) {
  return arg.replace(const_cv, fn_uv);
}

function fn_uv(arg, arg2, arg3, arg4) {
  let value = "";
  for (let value2 = parseInt(arg2); value2 < parseInt(arg3); value2++) value += arg4.replace(/\[\s*i\s*\]/g, "[ " + value2 + " ]").replace(/UNROLLED_LOOP_INDEX/g, value2);
  return value;
}

function fn_Tu2(arg) {
  let value = `precision ${arg.precision} float;
	precision ${arg.precision} int;
	precision ${arg.precision} sampler2D;
	precision ${arg.precision} samplerCube;
	precision ${arg.precision} sampler3D;
	precision ${arg.precision} sampler2DArray;
	precision ${arg.precision} sampler2DShadow;
	precision ${arg.precision} samplerCubeShadow;
	precision ${arg.precision} sampler2DArrayShadow;
	precision ${arg.precision} isampler2D;
	precision ${arg.precision} isampler3D;
	precision ${arg.precision} isamplerCube;
	precision ${arg.precision} isampler2DArray;
	precision ${arg.precision} usampler2D;
	precision ${arg.precision} usampler3D;
	precision ${arg.precision} usamplerCube;
	precision ${arg.precision} usampler2DArray;
	`;
  return arg.precision === "highp" ? value += `
#define HIGH_PRECISION` : arg.precision === "mediump" ? value += `
#define MEDIUM_PRECISION` : arg.precision === "lowp" && (value += `
#define LOW_PRECISION`), value;
}

const const_dv = {
  [const_Ds]: "SHADOWMAP_TYPE_PCF",
  [const_Ps]: "SHADOWMAP_TYPE_VSM"
};

function fn_hv(arg) {
  return const_dv[arg.shadowMapType] || "SHADOWMAP_TYPE_BASIC";
}

const const_fv = {
  [const_Hs]: "ENVMAP_MODE_REFRACTION"
};

function fn_pv(arg) {
  return arg.envMap === !1 ? "ENVMAP_MODE_REFLECTION" : const_fv[arg.envMapMode] || "ENVMAP_MODE_REFLECTION";
}

const const_mv = {
  [const_id]: "ENVMAP_BLENDING_MULTIPLY",
  [const_np]: "ENVMAP_BLENDING_MIX",
  [const_ip]: "ENVMAP_BLENDING_ADD"
};

function fn_gv(arg) {
  return arg.envMap === !1 ? "ENVMAP_BLENDING_NONE" : const_mv[arg.combine] || "ENVMAP_BLENDING_NONE";
}

function fn__v(arg, cacheKey, arg2, arg3) {
  const context = arg.getContext(),
    defines = arg2.defines;
  let vertexShader3 = arg2.vertexShader,
    fragmentShader3 = arg2.fragmentShader;
  const value = fn_hv(arg2),
    value2 = arg2.envMapPMREM === !0 ? "ENVMAP_TYPE_PMREM" : "ENVMAP_TYPE_CUBE",
    value3 = fn_pv(arg2),
    value4 = fn_gv(arg2),
    value5 = fn_sv(arg2),
    value6 = fn_rv(defines),
    program = context.createProgram();
  let prefix,
    prefix2,
    value7 = arg2.glslVersion ? "#version " + arg2.glslVersion + `
` : "";
  arg2.isRawShaderMaterial ? (prefix = ["#define SHADER_TYPE " + arg2.shaderType, "#define SHADER_NAME " + arg2.shaderName, value6].filter(fn_Ns).join(`
`), prefix.length > 0 && (prefix += `
`), prefix2 = ["#define SHADER_TYPE " + arg2.shaderType, "#define SHADER_NAME " + arg2.shaderName, value6].filter(fn_Ns).join(`
`), prefix2.length > 0 && (prefix2 += `
`)) : (prefix = [fn_Tu2(arg2), "#define SHADER_TYPE " + arg2.shaderType, "#define SHADER_NAME " + arg2.shaderName, value6, arg2.extensionClipCullDistance ? "#define USE_CLIP_DISTANCE" : "", arg2.batching ? "#define USE_BATCHING" : "", arg2.batchingColor ? "#define USE_BATCHING_COLOR" : "", arg2.instancing ? "#define USE_INSTANCING" : "", arg2.instancingColor ? "#define USE_INSTANCING_COLOR" : "", arg2.instancingMorph ? "#define USE_INSTANCING_MORPH" : "", arg2.useFog && arg2.fog ? "#define USE_FOG" : "", arg2.useFog && arg2.fogExp2 ? "#define FOG_EXP2" : "", arg2.map ? "#define USE_MAP" : "", arg2.envMap ? "#define USE_ENVMAP" : "", arg2.envMap ? "#define " + value3 : "", arg2.lightMap ? "#define USE_LIGHTMAP" : "", arg2.aoMap ? "#define USE_AOMAP" : "", arg2.bumpMap ? "#define USE_BUMPMAP" : "", arg2.normalMap ? "#define USE_NORMALMAP" : "", arg2.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "", arg2.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "", arg2.displacementMap ? "#define USE_DISPLACEMENTMAP" : "", arg2.emissiveMap ? "#define USE_EMISSIVEMAP" : "", arg2.anisotropy ? "#define USE_ANISOTROPY" : "", arg2.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "", arg2.clearcoatMap ? "#define USE_CLEARCOATMAP" : "", arg2.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "", arg2.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "", arg2.diffuseRoughnessMap ? "#define USE_DIFFUSE_ROUGHNESSMAP" : "", arg2.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "", arg2.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "", arg2.specularMap ? "#define USE_SPECULARMAP" : "", arg2.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "", arg2.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "", arg2.roughnessMap ? "#define USE_ROUGHNESSMAP" : "", arg2.metalnessMap ? "#define USE_METALNESSMAP" : "", arg2.alphaMap ? "#define USE_ALPHAMAP" : "", arg2.alphaHash ? "#define USE_ALPHAHASH" : "", arg2.transmission ? "#define USE_TRANSMISSION" : "", arg2.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "", arg2.thicknessMap ? "#define USE_THICKNESSMAP" : "", arg2.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "", arg2.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "", arg2.mapUv ? "#define MAP_UV " + arg2.mapUv : "", arg2.alphaMapUv ? "#define ALPHAMAP_UV " + arg2.alphaMapUv : "", arg2.lightMapUv ? "#define LIGHTMAP_UV " + arg2.lightMapUv : "", arg2.aoMapUv ? "#define AOMAP_UV " + arg2.aoMapUv : "", arg2.emissiveMapUv ? "#define EMISSIVEMAP_UV " + arg2.emissiveMapUv : "", arg2.bumpMapUv ? "#define BUMPMAP_UV " + arg2.bumpMapUv : "", arg2.normalMapUv ? "#define NORMALMAP_UV " + arg2.normalMapUv : "", arg2.displacementMapUv ? "#define DISPLACEMENTMAP_UV " + arg2.displacementMapUv : "", arg2.metalnessMapUv ? "#define METALNESSMAP_UV " + arg2.metalnessMapUv : "", arg2.roughnessMapUv ? "#define ROUGHNESSMAP_UV " + arg2.roughnessMapUv : "", arg2.anisotropyMapUv ? "#define ANISOTROPYMAP_UV " + arg2.anisotropyMapUv : "", arg2.clearcoatMapUv ? "#define CLEARCOATMAP_UV " + arg2.clearcoatMapUv : "", arg2.clearcoatNormalMapUv ? "#define CLEARCOAT_NORMALMAP_UV " + arg2.clearcoatNormalMapUv : "", arg2.clearcoatRoughnessMapUv ? "#define CLEARCOAT_ROUGHNESSMAP_UV " + arg2.clearcoatRoughnessMapUv : "", arg2.diffuseRoughnessMapUv ? "#define DIFFUSE_ROUGHNESSMAP_UV " + arg2.diffuseRoughnessMapUv : "", arg2.iridescenceMapUv ? "#define IRIDESCENCEMAP_UV " + arg2.iridescenceMapUv : "", arg2.iridescenceThicknessMapUv ? "#define IRIDESCENCE_THICKNESSMAP_UV " + arg2.iridescenceThicknessMapUv : "", arg2.sheenColorMapUv ? "#define SHEEN_COLORMAP_UV " + arg2.sheenColorMapUv : "", arg2.sheenRoughnessMapUv ? "#define SHEEN_ROUGHNESSMAP_UV " + arg2.sheenRoughnessMapUv : "", arg2.specularMapUv ? "#define SPECULARMAP_UV " + arg2.specularMapUv : "", arg2.specularColorMapUv ? "#define SPECULAR_COLORMAP_UV " + arg2.specularColorMapUv : "", arg2.specularIntensityMapUv ? "#define SPECULAR_INTENSITYMAP_UV " + arg2.specularIntensityMapUv : "", arg2.transmissionMapUv ? "#define TRANSMISSIONMAP_UV " + arg2.transmissionMapUv : "", arg2.thicknessMapUv ? "#define THICKNESSMAP_UV " + arg2.thicknessMapUv : "", arg2.vertexTangents && arg2.flatShading === !1 ? "#define USE_TANGENT" : "", arg2.vertexNormals ? "#define HAS_NORMAL" : "", arg2.vertexColors ? "#define USE_COLOR" : "", arg2.vertexAlphas ? "#define USE_COLOR_ALPHA" : "", arg2.vertexUv1s ? "#define USE_UV1" : "", arg2.vertexUv2s ? "#define USE_UV2" : "", arg2.vertexUv3s ? "#define USE_UV3" : "", arg2.pointsUvs ? "#define USE_POINTS_UV" : "", arg2.flatShading ? "#define FLAT_SHADED" : "", arg2.skinning ? "#define USE_SKINNING" : "", arg2.morphTargets ? "#define USE_MORPHTARGETS" : "", arg2.morphNormals && arg2.flatShading === !1 ? "#define USE_MORPHNORMALS" : "", arg2.morphColors ? "#define USE_MORPHCOLORS" : "", arg2.morphTargetsCount > 0 ? "#define MORPHTARGETS_TEXTURE_STRIDE " + arg2.morphTextureStride : "", arg2.morphTargetsCount > 0 ? "#define MORPHTARGETS_COUNT " + arg2.morphTargetsCount : "", arg2.doubleSided ? "#define DOUBLE_SIDED" : "", arg2.flipSided ? "#define FLIP_SIDED" : "", arg2.shadowMapEnabled ? "#define USE_SHADOWMAP" : "", arg2.shadowMapEnabled ? "#define " + value : "", arg2.sizeAttenuation ? "#define USE_SIZEATTENUATION" : "", arg2.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "", arg2.logarithmicDepthBuffer ? "#define USE_LOGARITHMIC_DEPTH_BUFFER" : "", arg2.reversedDepthBuffer ? "#define USE_REVERSED_DEPTH_BUFFER" : "", "uniform mat4 modelMatrix;", "uniform mat4 modelViewMatrix;", "uniform mat4 projectionMatrix;", "uniform mat4 viewMatrix;", "uniform mat3 normalMatrix;", "uniform vec3 cameraPosition;", "uniform bool isOrthographic;", "#ifdef USE_INSTANCING", "	attribute mat4 instanceMatrix;", "#endif", "#ifdef USE_INSTANCING_COLOR", "	attribute vec3 instanceColor;", "#endif", "#ifdef USE_INSTANCING_MORPH", "	uniform sampler2D morphTexture;", "#endif", "attribute vec3 position;", "attribute vec3 normal;", "attribute vec2 uv;", "#ifdef USE_UV1", "	attribute vec2 uv1;", "#endif", "#ifdef USE_UV2", "	attribute vec2 uv2;", "#endif", "#ifdef USE_UV3", "	attribute vec2 uv3;", "#endif", "#ifdef USE_TANGENT", "	attribute vec4 tangent;", "#endif", "#if defined( USE_COLOR_ALPHA )", "	attribute vec4 color;", "#elif defined( USE_COLOR )", "	attribute vec3 color;", "#endif", "#ifdef USE_SKINNING", "	attribute vec4 skinIndex;", "	attribute vec4 skinWeight;", "#endif", `
`].filter(fn_Ns).join(`
`), prefix2 = [fn_Tu2(arg2), "#define SHADER_TYPE " + arg2.shaderType, "#define SHADER_NAME " + arg2.shaderName, value6, arg2.useFog && arg2.fog ? "#define USE_FOG" : "", arg2.useFog && arg2.fogExp2 ? "#define FOG_EXP2" : "", arg2.alphaToCoverage ? "#define ALPHA_TO_COVERAGE" : "", arg2.map ? "#define USE_MAP" : "", arg2.matcap ? "#define USE_MATCAP" : "", arg2.envMap ? "#define USE_ENVMAP" : "", arg2.envMap ? "#define " + value2 : "", arg2.envMap ? "#define " + value3 : "", arg2.envMap ? "#define " + value4 : "", arg2.envMapPMREM ? "#define ENVMAP_MAX_LOD " + arg2.envMapMaxLod + ".0" : "", arg2.envMapPMREM ? "#define ENVMAP_SIZE " + arg2.envMapSize + ".0" : "", arg2.lightMap ? "#define USE_LIGHTMAP" : "", arg2.aoMap ? "#define USE_AOMAP" : "", arg2.bumpMap ? "#define USE_BUMPMAP" : "", arg2.normalMap ? "#define USE_NORMALMAP" : "", arg2.normalMapObjectSpace ? "#define USE_NORMALMAP_OBJECTSPACE" : "", arg2.normalMapTangentSpace ? "#define USE_NORMALMAP_TANGENTSPACE" : "", arg2.packedNormalMap ? "#define USE_PACKED_NORMALMAP" : "", arg2.emissiveMap ? "#define USE_EMISSIVEMAP" : "", arg2.anisotropy ? "#define USE_ANISOTROPY" : "", arg2.anisotropyMap ? "#define USE_ANISOTROPYMAP" : "", arg2.clearcoat ? "#define USE_CLEARCOAT" : "", arg2.clearcoatMap ? "#define USE_CLEARCOATMAP" : "", arg2.clearcoatRoughnessMap ? "#define USE_CLEARCOAT_ROUGHNESSMAP" : "", arg2.clearcoatNormalMap ? "#define USE_CLEARCOAT_NORMALMAP" : "", arg2.diffuseRoughness ? "#define USE_DIFFUSE_ROUGHNESS" : "", arg2.diffuseRoughnessMap ? "#define USE_DIFFUSE_ROUGHNESSMAP" : "", arg2.dispersion ? "#define USE_DISPERSION" : "", arg2.retroreflection ? "#define USE_RETROREFLECTION" : "", arg2.iridescence ? "#define USE_IRIDESCENCE" : "", arg2.iridescenceMap ? "#define USE_IRIDESCENCEMAP" : "", arg2.iridescenceThicknessMap ? "#define USE_IRIDESCENCE_THICKNESSMAP" : "", arg2.specularMap ? "#define USE_SPECULARMAP" : "", arg2.specularColorMap ? "#define USE_SPECULAR_COLORMAP" : "", arg2.specularIntensityMap ? "#define USE_SPECULAR_INTENSITYMAP" : "", arg2.roughnessMap ? "#define USE_ROUGHNESSMAP" : "", arg2.metalnessMap ? "#define USE_METALNESSMAP" : "", arg2.alphaMap ? "#define USE_ALPHAMAP" : "", arg2.alphaTest ? "#define USE_ALPHATEST" : "", arg2.alphaHash ? "#define USE_ALPHAHASH" : "", arg2.sheen ? "#define USE_SHEEN" : "", arg2.sheenColorMap ? "#define USE_SHEEN_COLORMAP" : "", arg2.sheenRoughnessMap ? "#define USE_SHEEN_ROUGHNESSMAP" : "", arg2.transmission ? "#define USE_TRANSMISSION" : "", arg2.transmissionMap ? "#define USE_TRANSMISSIONMAP" : "", arg2.thicknessMap ? "#define USE_THICKNESSMAP" : "", arg2.vertexTangents && arg2.flatShading === !1 ? "#define USE_TANGENT" : "", arg2.vertexColors || arg2.instancingColor ? "#define USE_COLOR" : "", arg2.vertexAlphas || arg2.batchingColor ? "#define USE_COLOR_ALPHA" : "", arg2.vertexUv1s ? "#define USE_UV1" : "", arg2.vertexUv2s ? "#define USE_UV2" : "", arg2.vertexUv3s ? "#define USE_UV3" : "", arg2.pointsUvs ? "#define USE_POINTS_UV" : "", arg2.gradientMap ? "#define USE_GRADIENTMAP" : "", arg2.flatShading ? "#define FLAT_SHADED" : "", arg2.doubleSided ? "#define DOUBLE_SIDED" : "", arg2.flipSided ? "#define FLIP_SIDED" : "", arg2.shadowMapEnabled ? "#define USE_SHADOWMAP" : "", arg2.shadowMapEnabled ? "#define " + value : "", arg2.premultipliedAlpha ? "#define PREMULTIPLIED_ALPHA" : "", arg2.numLightProbes > 0 ? "#define USE_LIGHT_PROBES" : "", arg2.decodeVideoTexture ? "#define DECODE_VIDEO_TEXTURE" : "", arg2.decodeVideoTextureEmissive ? "#define DECODE_VIDEO_TEXTURE_EMISSIVE" : "", arg2.logarithmicDepthBuffer ? "#define USE_LOGARITHMIC_DEPTH_BUFFER" : "", arg2.reversedDepthBuffer ? "#define USE_REVERSED_DEPTH_BUFFER" : "", "uniform mat4 viewMatrix;", "uniform vec3 cameraPosition;", "uniform bool isOrthographic;", arg2.toneMapping !== toneMapping ? "#define TONE_MAPPING" : "", arg2.toneMapping !== toneMapping ? const_We.tonemapping_pars_fragment : "", arg2.toneMapping !== toneMapping ? fn_nv("toneMapping", arg2.toneMapping) : "", arg2.dithering ? "#define DITHERING" : "", arg2.opaque ? "#define OPAQUE" : "", const_We.colorspace_pars_fragment, fn_ev("linearToOutputTexel", arg2.outputColorSpace), fn_iv(), arg2.useDepthPacking ? "#define DEPTH_PACKING " + arg2.depthPacking : "", `
`].filter(fn_Ns).join(`
`)), vertexShader3 = fn_Jo(vertexShader3), vertexShader3 = fn_yu(vertexShader3, arg2), vertexShader3 = fn_bu(vertexShader3, arg2), fragmentShader3 = fn_Jo(fragmentShader3), fragmentShader3 = fn_yu(fragmentShader3, arg2), fragmentShader3 = fn_bu(fragmentShader3, arg2), vertexShader3 = fn_Eu2(vertexShader3), fragmentShader3 = fn_Eu2(fragmentShader3), arg2.isRawShaderMaterial !== !0 && (value7 = `#version 300 es
`, prefix = [value5, "#define attribute in", "#define varying out", "#define texture2D texture"].join(`
`) + `
` + prefix, prefix2 = ["#define varying in", arg2.glslVersion === const__c ? "" : "layout(location = 0) out highp vec4 pc_fragColor;", arg2.glslVersion === const__c ? "" : "#define gl_FragColor pc_fragColor", "#define gl_FragDepthEXT gl_FragDepth", "#define texture2D texture", "#define textureCube texture", "#define texture2DProj textureProj", "#define texture2DLodEXT textureLod", "#define texture2DProjLodEXT textureProjLod", "#define textureCubeLodEXT textureLod", "#define texture2DGradEXT textureGrad", "#define texture2DProjGradEXT textureProjGrad", "#define textureCubeGradEXT textureGrad"].join(`
`) + `
` + prefix2);
  const value8 = value7 + prefix + vertexShader3,
    value9 = value7 + prefix2 + fragmentShader3,
    vertexShader4 = fn_vu(context, context.VERTEX_SHADER, value8),
    fragmentShader4 = fn_vu(context, context.FRAGMENT_SHADER, value9);
  context.attachShader(program, vertexShader4), context.attachShader(program, fragmentShader4), arg2.index0AttributeName !== void 0 ? context.bindAttribLocation(program, 0, arg2.index0AttributeName) : arg2.hasPositionAttribute === !0 && context.bindAttribLocation(program, 0, "position"), context.linkProgram(program);
  function fn(arg4) {
    if (arg.debug.checkShaderErrors) {
      const programInfoLog = context.getProgramInfoLog(program) || "",
        shaderInfoLog = context.getShaderInfoLog(vertexShader4) || "",
        shaderInfoLog2 = context.getShaderInfoLog(fragmentShader4) || "",
        programLog = programInfoLog.trim(),
        log = shaderInfoLog.trim(),
        log2 = shaderInfoLog2.trim();
      let runnable = !0,
        value12 = !0;
      if (context.getProgramParameter(program, context.LINK_STATUS) === !1) {
        if (runnable = !1, typeof arg.debug.onShaderError == "function") arg.debug.onShaderError(context, program, vertexShader4, fragmentShader4);else {
          const value13 = fn_Su(context, vertexShader4, "vertex"),
            value14 = fn_Su(context, fragmentShader4, "fragment");
          fn_Ne("WebGLProgram: Shader Error " + context.getError() + " - VALIDATE_STATUS " + context.getProgramParameter(program, context.VALIDATE_STATUS) + `

Material Name: ` + arg4.name + `
Material Type: ` + arg4.type + `

Program Info Log: ` + programLog + `
` + value13 + `
` + value14);
        }
      } else programLog !== "" ? fn_Re("WebGLProgram: Program Info Log:", programLog) : (log === "" || log2 === "") && (value12 = !1);
      value12 && (arg4.diagnostics = {
        runnable,
        programLog,
        vertexShader: {
          log,
          prefix
        },
        fragmentShader: {
          log: log2,
          prefix: prefix2
        }
      });
    }
    context.deleteShader(vertexShader4), context.deleteShader(fragmentShader4), value10 = new Class_Vr(context, program), value11 = fn_av(context, program);
  }
  let value10;
  this.getUniforms = function () {
    return value10 === void 0 && fn(this), value10;
  };
  let value11;
  this.getAttributes = function () {
    return value11 === void 0 && fn(this), value11;
  };
  let programParameter = arg2.rendererExtensionParallelShaderCompile === !1;
  return this.isReady = function () {
    return programParameter === !1 && (programParameter = context.getProgramParameter(program, const_Zx)), programParameter;
  }, this.destroy = function () {
    arg3.releaseStatesOfProgram(this), context.deleteProgram(program), this.program = void 0;
  }, this.type = arg2.shaderType, this.name = arg2.shaderName, this.id = const_Jx++, this.cacheKey = cacheKey, this.usedTimes = 1, this.program = program, this.vertexShader = vertexShader4, this.fragmentShader = fragmentShader4, this;
}

let const_xv = 0;

class Class_vv {
  constructor() {
    this.shaderCache = new Map(), this.materialCache = new Map();
  }
  update(arg, arg2, arg3) {
    const value = this._getShaderCacheForMaterial(arg);
    return value.has(arg2) === !1 && (value.add(arg2), arg2.usedTimes++), value.has(arg3) === !1 && (value.add(arg3), arg3.usedTimes++), this;
  }
  remove(arg) {
    const value = this.materialCache.get(arg);
    for (const item of value) item.usedTimes--, item.usedTimes === 0 && this.shaderCache.delete(item.code);
    return this.materialCache.delete(arg), this;
  }
  getVertexShaderStage(arg) {
    return this._getShaderStage(arg.vertexShader);
  }
  getFragmentShaderStage(arg) {
    return this._getShaderStage(arg.fragmentShader);
  }
  dispose() {
    this.shaderCache.clear(), this.materialCache.clear();
  }
  _getShaderCacheForMaterial(arg) {
    const materialCache = this.materialCache;
    let set = materialCache.get(arg);
    return set === void 0 && (set = new Set(), materialCache.set(arg, set)), set;
  }
  _getShaderStage(arg) {
    const shaderCache = this.shaderCache;
    let value = shaderCache.get(arg);
    return value === void 0 && (value = new Class_Mv(arg), shaderCache.set(arg, value)), value;
  }
}

class Class_Mv {
  constructor(code) {
    this.id = const_xv++, this.code = code, this.usedTimes = 0;
  }
}

function fn_Sv2(arg) {
  return arg === format3 || arg === const_qr || arg === const_Sr;
}

function fn_yv(arg, arg2, arg3, arg4, arg5, arg6) {
  const value = new Class_Sl(),
    value2 = new Class_vv(),
    set = new Set(),
    programs = [],
    map2 = new Map(),
    logarithmicDepthBuffer = arg4.logarithmicDepthBuffer,
    value3 = {
      MeshDepthMaterial: "depth",
      MeshDistanceMaterial: "distance",
      MeshNormalMaterial: "normal",
      MeshBasicMaterial: "basic",
      MeshLambertMaterial: "lambert",
      MeshPhongMaterial: "phong",
      MeshToonMaterial: "toon",
      MeshStandardMaterial: "physical",
      MeshPhysicalMaterial: "physical",
      MeshMatcapMaterial: "matcap",
      LineBasicMaterial: "basic",
      LineDashedMaterial: "dashed",
      PointsMaterial: "points",
      ShadowMaterial: "shadow",
      SpriteMaterial: "sprite"
    };
  function fn(arg7) {
    return set.add(arg7), arg7 === 0 ? "uv" : `uv${arg7}`;
  }
  function getParameters(arg7, arg8, arg9, arg10, arg11, arg12) {
    const fog = arg10.fog,
      geometry = arg11.geometry,
      value4 = arg7.isMeshStandardMaterial || arg7.isMeshLambertMaterial || arg7.isMeshPhongMaterial ? arg10.environment : null,
      value5 = arg7.isMeshStandardMaterial || arg7.isMeshLambertMaterial && !arg7.envMap || arg7.isMeshPhongMaterial && !arg7.envMap,
      value6 = arg2.get(arg7.envMap || value4, value5),
      shaderID = value3[arg7.type];
    let precision = arg4.precision;
    arg7.precision !== null && (precision = arg4.getMaxPrecision(arg7.precision), precision !== arg7.precision && fn_Re("WebGLProgram.getParameters:", arg7.precision, "not supported, using", precision, "instead."));
    const value7 = geometry.morphAttributes.position || geometry.morphAttributes.normal || geometry.morphAttributes.color,
      morphTargetsCount = value7 !== void 0 ? value7.length : 0;
    let morphTextureStride = 0;
    geometry.morphAttributes.position !== void 0 && (morphTextureStride = 1), geometry.morphAttributes.normal !== void 0 && (morphTextureStride = 2), geometry.morphAttributes.color !== void 0 && (morphTextureStride = 3);
    let vertexShader3, fragmentShader3, customVertexShaderID, customFragmentShaderID;
    if (shaderID) {
      const value11 = const_Rn[shaderID];
      vertexShader3 = value11.vertexShader, fragmentShader3 = value11.fragmentShader;
    } else {
      vertexShader3 = arg7.vertexShader, fragmentShader3 = arg7.fragmentShader;
      const vertexShaderStage = value2.getVertexShaderStage(arg7),
        fragmentShaderStage = value2.getFragmentShaderStage(arg7);
      value2.update(arg7, vertexShaderStage, fragmentShaderStage), customVertexShaderID = vertexShaderStage.id, customFragmentShaderID = fragmentShaderStage.id;
    }
    const renderTarget = arg.getRenderTarget(),
      reversed = arg.state.buffers.depth.getReversed(),
      instancing = arg11.isInstancedMesh === !0,
      batching = arg11.isBatchedMesh === !0,
      map3 = !!arg7.map,
      matcap = !!arg7.matcap,
      envMap = !!value6,
      envMapPMREM = envMap && value6.isPMREMTexture === !0,
      aoMap = !!arg7.aoMap,
      lightMap = !!arg7.lightMap,
      bumpMap = !!arg7.bumpMap && arg7.wireframe === !1,
      normalMap = !!arg7.normalMap,
      displacementMap = !!arg7.displacementMap,
      emissiveMap = !!arg7.emissiveMap,
      metalnessMap = !!arg7.metalnessMap,
      roughnessMap = !!arg7.roughnessMap,
      anisotropy = arg7.anisotropy > 0,
      clearcoat = arg7.clearcoat > 0,
      diffuseRoughness = arg7.diffuseRoughness > 0,
      dispersion = arg7.dispersion > 0,
      retroreflection = arg7.retroreflectivity > 0,
      iridescence = arg7.iridescence > 0,
      sheen = arg7.sheen > 0,
      transmission = arg7.transmission > 0,
      anisotropyMap = anisotropy && !!arg7.anisotropyMap,
      clearcoatMap = clearcoat && !!arg7.clearcoatMap,
      clearcoatNormalMap = clearcoat && !!arg7.clearcoatNormalMap,
      clearcoatRoughnessMap = clearcoat && !!arg7.clearcoatRoughnessMap,
      diffuseRoughnessMap = diffuseRoughness && !!arg7.diffuseRoughnessMap,
      iridescenceMap = iridescence && !!arg7.iridescenceMap,
      iridescenceThicknessMap = iridescence && !!arg7.iridescenceThicknessMap,
      sheenColorMap = sheen && !!arg7.sheenColorMap,
      sheenRoughnessMap = sheen && !!arg7.sheenRoughnessMap,
      specularMap = !!arg7.specularMap,
      specularColorMap = !!arg7.specularColorMap,
      specularIntensityMap = !!arg7.specularIntensityMap,
      transmissionMap = transmission && !!arg7.transmissionMap,
      thicknessMap = transmission && !!arg7.thicknessMap,
      gradientMap = !!arg7.gradientMap,
      alphaMap = !!arg7.alphaMap,
      alphaTest = arg7.alphaTest > 0,
      alphaHash = !!arg7.alphaHash,
      value8 = !!arg7.extensions;
    let toneMapping2 = toneMapping;
    arg7.toneMapped && (renderTarget === null || renderTarget.isXRRenderTarget === !0) && (toneMapping2 = arg.toneMapping);
    const value9 = envMapPMREM ? value6.isCompressedCubeTexture ? value6.image[0].mipmaps : value6.mipmaps : null,
      value10 = {
        shaderID,
        shaderType: arg7.type,
        shaderName: arg7.name,
        vertexShader: vertexShader3,
        fragmentShader: fragmentShader3,
        defines: arg7.defines,
        customVertexShaderID,
        customFragmentShaderID,
        isRawShaderMaterial: arg7.isRawShaderMaterial === !0,
        glslVersion: arg7.glslVersion,
        precision,
        batching,
        batchingColor: batching && arg11._colorsTexture !== null,
        instancing,
        instancingColor: instancing && arg11.instanceColor !== null,
        instancingMorph: instancing && arg11.morphTexture !== null,
        outputColorSpace: renderTarget === null ? arg.outputColorSpace : renderTarget.isXRRenderTarget === !0 ? renderTarget.texture.colorSpace : const_Se.workingColorSpace,
        alphaToCoverage: !!arg7.alphaToCoverage,
        map: map3,
        matcap,
        envMap,
        envMapMode: envMap && value6.mapping,
        envMapPMREM,
        envMapMaxLod: envMapPMREM ? value9.length - 1 : null,
        envMapSize: envMapPMREM ? value9[0].width : null,
        aoMap,
        lightMap,
        bumpMap,
        normalMap,
        displacementMap,
        emissiveMap,
        normalMapObjectSpace: normalMap && arg7.normalMapType === const_lp,
        normalMapTangentSpace: normalMap && arg7.normalMapType === const_Yo2,
        packedNormalMap: normalMap && arg7.normalMapType === const_Yo2 && fn_Sv2(arg7.normalMap.format),
        metalnessMap,
        roughnessMap,
        anisotropy,
        anisotropyMap,
        clearcoat,
        clearcoatMap,
        clearcoatNormalMap,
        clearcoatRoughnessMap,
        diffuseRoughness,
        diffuseRoughnessMap,
        dispersion,
        retroreflection,
        iridescence,
        iridescenceMap,
        iridescenceThicknessMap,
        sheen,
        sheenColorMap,
        sheenRoughnessMap,
        specularMap,
        specularColorMap,
        specularIntensityMap,
        transmission,
        transmissionMap,
        thicknessMap,
        gradientMap,
        opaque: arg7.transparent === !1 && arg7.blending === const_Us && arg7.alphaToCoverage === !1,
        alphaMap,
        alphaTest,
        alphaHash,
        combine: arg7.combine,
        mapUv: map3 && fn(arg7.map.channel),
        aoMapUv: aoMap && fn(arg7.aoMap.channel),
        lightMapUv: lightMap && fn(arg7.lightMap.channel),
        bumpMapUv: bumpMap && fn(arg7.bumpMap.channel),
        normalMapUv: normalMap && fn(arg7.normalMap.channel),
        displacementMapUv: displacementMap && fn(arg7.displacementMap.channel),
        emissiveMapUv: emissiveMap && fn(arg7.emissiveMap.channel),
        metalnessMapUv: metalnessMap && fn(arg7.metalnessMap.channel),
        roughnessMapUv: roughnessMap && fn(arg7.roughnessMap.channel),
        anisotropyMapUv: anisotropyMap && fn(arg7.anisotropyMap.channel),
        clearcoatMapUv: clearcoatMap && fn(arg7.clearcoatMap.channel),
        clearcoatNormalMapUv: clearcoatNormalMap && fn(arg7.clearcoatNormalMap.channel),
        clearcoatRoughnessMapUv: clearcoatRoughnessMap && fn(arg7.clearcoatRoughnessMap.channel),
        diffuseRoughnessMapUv: diffuseRoughnessMap && fn(arg7.diffuseRoughnessMap.channel),
        iridescenceMapUv: iridescenceMap && fn(arg7.iridescenceMap.channel),
        iridescenceThicknessMapUv: iridescenceThicknessMap && fn(arg7.iridescenceThicknessMap.channel),
        sheenColorMapUv: sheenColorMap && fn(arg7.sheenColorMap.channel),
        sheenRoughnessMapUv: sheenRoughnessMap && fn(arg7.sheenRoughnessMap.channel),
        specularMapUv: specularMap && fn(arg7.specularMap.channel),
        specularColorMapUv: specularColorMap && fn(arg7.specularColorMap.channel),
        specularIntensityMapUv: specularIntensityMap && fn(arg7.specularIntensityMap.channel),
        transmissionMapUv: transmissionMap && fn(arg7.transmissionMap.channel),
        thicknessMapUv: thicknessMap && fn(arg7.thicknessMap.channel),
        alphaMapUv: alphaMap && fn(arg7.alphaMap.channel),
        vertexTangents: !!geometry.attributes.tangent && (normalMap || anisotropy),
        vertexNormals: !!geometry.attributes.normal,
        vertexColors: arg7.vertexColors,
        vertexAlphas: arg7.vertexColors === !0 && !!geometry.attributes.color && geometry.attributes.color.itemSize === 4,
        pointsUvs: arg11.isPoints === !0 && !!geometry.attributes.uv && (map3 || alphaMap),
        fog: !!fog,
        useFog: arg7.fog === !0,
        fogExp2: !!fog && fog.isFogExp2,
        flatShading: arg7.wireframe === !1 && (arg7.flatShading === !0 || geometry.attributes.normal === void 0 && normalMap === !1 && (arg7.isMeshLambertMaterial || arg7.isMeshPhongMaterial || arg7.isMeshStandardMaterial || arg7.isMeshPhysicalMaterial)),
        sizeAttenuation: arg7.sizeAttenuation === !0,
        logarithmicDepthBuffer,
        reversedDepthBuffer: reversed,
        skinning: arg11.isSkinnedMesh === !0,
        hasPositionAttribute: geometry.attributes.position !== void 0,
        morphTargets: geometry.morphAttributes.position !== void 0,
        morphNormals: geometry.morphAttributes.normal !== void 0,
        morphColors: geometry.morphAttributes.color !== void 0,
        morphTargetsCount,
        morphTextureStride,
        numSunLights: arg8.sun.length,
        numDirLights: arg8.directional.length,
        numPointLights: arg8.point.length,
        numSpotLights: arg8.spot.length,
        numSpotLightMaps: arg8.spotLightMap.length,
        numRectAreaLights: arg8.rectArea.length,
        numHemiLights: arg8.hemi.length,
        numSunLightShadows: arg8.sunShadowMap.length,
        numDirLightShadows: arg8.directionalShadowMap.length,
        numPointLightShadows: arg8.pointShadowMap.length,
        numSpotLightShadows: arg8.spotShadowMap.length,
        numSpotLightShadowsWithMaps: arg8.numSpotLightShadowsWithMaps,
        numLightProbes: arg8.numLightProbes,
        numLightProbeGrids: arg12.filter(item => item.texture !== null).length,
        numClippingPlanes: arg6.numPlanes,
        numClipIntersection: arg6.numIntersection,
        dithering: arg7.dithering,
        shadowMapEnabled: arg.shadowMap.enabled && arg9.length > 0,
        shadowMapType: arg.shadowMap.type,
        toneMapping: toneMapping2,
        decodeVideoTexture: map3 && arg7.map.isVideoTexture === !0 && const_Se.getTransfer(arg7.map.colorSpace) === transfer2,
        decodeVideoTextureEmissive: emissiveMap && arg7.emissiveMap.isVideoTexture === !0 && const_Se.getTransfer(arg7.emissiveMap.colorSpace) === transfer2,
        premultipliedAlpha: arg7.premultipliedAlpha,
        doubleSided: arg7.side === side3,
        flipSided: arg7.side === side2,
        useDepthPacking: arg7.depthPacking >= 0,
        depthPacking: arg7.depthPacking || 0,
        index0AttributeName: arg7.index0AttributeName,
        extensionClipCullDistance: value8 && arg7.extensions.clipCullDistance === !0 && arg3.has("WEBGL_clip_cull_distance"),
        extensionMultiDraw: (value8 && arg7.extensions.multiDraw === !0 || batching) && arg3.has("WEBGL_multi_draw"),
        rendererExtensionParallelShaderCompile: arg3.has("KHR_parallel_shader_compile"),
        customProgramCacheKey: arg7.customProgramCacheKey()
      };
    return value10.vertexUv1s = set.has(1), value10.vertexUv2s = set.has(2), value10.vertexUv3s = set.has(3), set.clear(), value10;
  }
  function getProgramCacheKey(arg7) {
    const list = [];
    if (arg7.shaderID ? list.push(arg7.shaderID) : (list.push(arg7.customVertexShaderID), list.push(arg7.customFragmentShaderID)), arg7.defines !== void 0) for (const value4 in arg7.defines) list.push(value4), list.push(arg7.defines[value4]);
    return arg7.isRawShaderMaterial === !1 && (fn2(list, arg7), fn3(list, arg7), list.push(arg.outputColorSpace)), list.push(arg7.customProgramCacheKey), list.join();
  }
  function fn2(arg7, arg8) {
    arg7.push(arg8.precision), arg7.push(arg8.outputColorSpace), arg7.push(arg8.envMapMode), arg7.push(arg8.envMapPMREM), arg7.push(arg8.envMapMaxLod), arg7.push(arg8.envMapSize), arg7.push(arg8.mapUv), arg7.push(arg8.alphaMapUv), arg7.push(arg8.lightMapUv), arg7.push(arg8.aoMapUv), arg7.push(arg8.bumpMapUv), arg7.push(arg8.normalMapUv), arg7.push(arg8.displacementMapUv), arg7.push(arg8.emissiveMapUv), arg7.push(arg8.metalnessMapUv), arg7.push(arg8.roughnessMapUv), arg7.push(arg8.anisotropyMapUv), arg7.push(arg8.clearcoatMapUv), arg7.push(arg8.clearcoatNormalMapUv), arg7.push(arg8.clearcoatRoughnessMapUv), arg7.push(arg8.diffuseRoughnessMapUv), arg7.push(arg8.iridescenceMapUv), arg7.push(arg8.iridescenceThicknessMapUv), arg7.push(arg8.sheenColorMapUv), arg7.push(arg8.sheenRoughnessMapUv), arg7.push(arg8.specularMapUv), arg7.push(arg8.specularColorMapUv), arg7.push(arg8.specularIntensityMapUv), arg7.push(arg8.transmissionMapUv), arg7.push(arg8.thicknessMapUv), arg7.push(arg8.combine), arg7.push(arg8.fogExp2), arg7.push(arg8.sizeAttenuation), arg7.push(arg8.morphTargetsCount), arg7.push(arg8.numSunLights), arg7.push(arg8.numDirLights), arg7.push(arg8.numPointLights), arg7.push(arg8.numSpotLights), arg7.push(arg8.numSpotLightMaps), arg7.push(arg8.numHemiLights), arg7.push(arg8.numRectAreaLights), arg7.push(arg8.numSunLightShadows), arg7.push(arg8.numDirLightShadows), arg7.push(arg8.numPointLightShadows), arg7.push(arg8.numSpotLightShadows), arg7.push(arg8.numSpotLightShadowsWithMaps), arg7.push(arg8.numLightProbes), arg7.push(arg8.numLightProbeGrids), arg7.push(arg8.shadowMapType), arg7.push(arg8.toneMapping), arg7.push(arg8.numClippingPlanes), arg7.push(arg8.numClipIntersection), arg7.push(arg8.depthPacking);
  }
  function fn3(arg7, arg8) {
    value.disableAll(), arg8.instancing && value.enable(0), arg8.instancingColor && value.enable(1), arg8.instancingMorph && value.enable(2), arg8.matcap && value.enable(3), arg8.envMap && value.enable(4), arg8.normalMapObjectSpace && value.enable(5), arg8.normalMapTangentSpace && value.enable(6), arg8.clearcoat && value.enable(7), arg8.iridescence && value.enable(8), arg8.alphaTest && value.enable(9), arg8.vertexColors && value.enable(10), arg8.vertexAlphas && value.enable(11), arg8.vertexUv1s && value.enable(12), arg8.vertexUv2s && value.enable(13), arg8.vertexUv3s && value.enable(14), arg8.vertexTangents && value.enable(15), arg8.anisotropy && value.enable(16), arg8.alphaHash && value.enable(17), arg8.batching && value.enable(18), arg8.dispersion && value.enable(19), arg8.retroreflection && value.enable(24), arg8.diffuseRoughness && value.enable(25), arg8.batchingColor && value.enable(20), arg8.gradientMap && value.enable(21), arg8.packedNormalMap && value.enable(22), arg8.vertexNormals && value.enable(23), arg7.push(value.mask), value.disableAll(), arg8.fog && value.enable(0), arg8.useFog && value.enable(1), arg8.flatShading && value.enable(2), arg8.logarithmicDepthBuffer && value.enable(3), arg8.reversedDepthBuffer && value.enable(4), arg8.skinning && value.enable(5), arg8.morphTargets && value.enable(6), arg8.morphNormals && value.enable(7), arg8.morphColors && value.enable(8), arg8.premultipliedAlpha && value.enable(9), arg8.shadowMapEnabled && value.enable(10), arg8.doubleSided && value.enable(11), arg8.flipSided && value.enable(12), arg8.useDepthPacking && value.enable(13), arg8.dithering && value.enable(14), arg8.transmission && value.enable(15), arg8.sheen && value.enable(16), arg8.opaque && value.enable(17), arg8.pointsUvs && value.enable(18), arg8.decodeVideoTexture && value.enable(19), arg8.decodeVideoTextureEmissive && value.enable(20), arg8.alphaToCoverage && value.enable(21), arg8.numLightProbeGrids > 0 && value.enable(22), arg8.hasPositionAttribute && value.enable(23), arg7.push(value.mask);
  }
  function getUniforms(arg7) {
    const value4 = value3[arg7.type];
    let uniforms;
    if (value4) {
      const value5 = const_Rn[value4];
      uniforms = const_fm.clone(value5.uniforms);
    } else uniforms = arg7.uniforms;
    return uniforms;
  }
  function acquireProgram(arg7, arg8) {
    let value4 = map2.get(arg8);
    return value4 !== void 0 ? ++value4.usedTimes : (value4 = new fn__v(arg, arg8, arg7, arg5), programs.push(value4), map2.set(arg8, value4)), value4;
  }
  function releaseProgram(arg7) {
    if (--arg7.usedTimes === 0) {
      const value4 = programs.indexOf(arg7);
      programs[value4] = programs[programs.length - 1], programs.pop(), map2.delete(arg7.cacheKey), arg7.destroy();
    }
  }
  function releaseShaderCache(arg7) {
    value2.remove(arg7);
  }
  function dispose() {
    value2.dispose();
  }
  return {
    getParameters,
    getProgramCacheKey,
    getUniforms,
    acquireProgram,
    releaseProgram,
    releaseShaderCache,
    programs,
    dispose
  };
}

function fn_bv() {
  let weakMap4 = new WeakMap();
  function has(arg) {
    return weakMap4.has(arg);
  }
  function get(arg) {
    let value = weakMap4.get(arg);
    return value === void 0 && (value = {}, weakMap4.set(arg, value)), value;
  }
  function remove(arg) {
    weakMap4.delete(arg);
  }
  function update(arg, arg2, arg3) {
    weakMap4.get(arg)[arg2] = arg3;
  }
  function dispose() {
    weakMap4 = new WeakMap();
  }
  return {
    has,
    get,
    remove,
    update,
    dispose
  };
}

function fn_Ev2(arg, arg2) {
  return arg.groupOrder !== arg2.groupOrder ? arg.groupOrder - arg2.groupOrder : arg.renderOrder !== arg2.renderOrder ? arg.renderOrder - arg2.renderOrder : arg.material.id !== arg2.material.id ? arg.material.id - arg2.material.id : arg.materialVariant !== arg2.materialVariant ? arg.materialVariant - arg2.materialVariant : arg.z !== arg2.z ? arg.z - arg2.z : arg.id - arg2.id;
}

function fn_Au(arg, arg2) {
  return arg.groupOrder !== arg2.groupOrder ? arg.groupOrder - arg2.groupOrder : arg.renderOrder !== arg2.renderOrder ? arg.renderOrder - arg2.renderOrder : arg.z !== arg2.z ? arg2.z - arg.z : arg.id - arg2.id;
}

function fn_wu() {
  const list = [];
  let count = 0;
  const opaque = [],
    transmissive = [],
    transparent = [];
  function init() {
    count = 0, opaque.length = 0, transmissive.length = 0, transparent.length = 0;
  }
  function fn(arg) {
    let count2 = 0;
    return arg.isInstancedMesh && (count2 += 2), arg.isSkinnedMesh && (count2 += 1), count2;
  }
  function fn2(object, geometry, material, groupOrder, arg, group) {
    let value = list[count];
    return value === void 0 ? (value = {
      id: object.id,
      object,
      geometry,
      material,
      materialVariant: fn(object),
      groupOrder,
      renderOrder: object.renderOrder,
      z: arg,
      group
    }, list[count] = value) : (value.id = object.id, value.object = object, value.geometry = geometry, value.material = material, value.materialVariant = fn(object), value.groupOrder = groupOrder, value.renderOrder = object.renderOrder, value.z = arg, value.group = group), count++, value;
  }
  function push(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
    arg7.reversedDepth === !0 && (arg5 = -arg5);
    const value = fn2(arg, arg2, arg3, arg4, arg5, arg6);
    arg3.transmission > 0 ? transmissive.push(value) : arg3.transparent === !0 ? transparent.push(value) : opaque.push(value);
  }
  function unshift(arg, arg2, arg3, arg4, arg5, arg6) {
    const value = fn2(arg, arg2, arg3, arg4, arg5, arg6);
    arg3.transmission > 0 ? transmissive.unshift(value) : arg3.transparent === !0 ? transparent.unshift(value) : opaque.unshift(value);
  }
  function sort(arg, arg2) {
    opaque.length > 1 && opaque.sort(arg || fn_Ev2), transmissive.length > 1 && transmissive.sort(arg2 || fn_Au), transparent.length > 1 && transparent.sort(arg2 || fn_Au);
  }
  function finish() {
    for (let value = count, length = list.length; value < length; value++) {
      const value2 = list[value];
      if (value2.id === null) break;
      value2.id = null, value2.object = null, value2.geometry = null, value2.material = null, value2.group = null;
    }
  }
  return {
    opaque,
    transmissive,
    transparent,
    init,
    push,
    unshift,
    finish,
    sort
  };
}

function fn_Tv() {
  let weakMap4 = new WeakMap();
  function get(arg, arg2) {
    const value = weakMap4.get(arg);
    let value2;
    return value === void 0 ? (value2 = new fn_wu(), weakMap4.set(arg, [value2])) : arg2 >= value.length ? (value2 = new fn_wu(), value.push(value2)) : value2 = value[arg2], value2;
  }
  function dispose() {
    weakMap4 = new WeakMap();
  }
  return {
    get,
    dispose
  };
}

function fn_Av2() {
  const value = {};
  return {
    get: function (arg) {
      if (value[arg.id] !== void 0) return value[arg.id];
      let value2;
      switch (arg.type) {
        case "SunLight":
        case "DirectionalLight":
          value2 = {
            direction: new Class_Ul(),
            color: new Class_Ae()
          };
          break;
        case "SpotLight":
          value2 = {
            position: new Class_Ul(),
            direction: new Class_Ul(),
            color: new Class_Ae(),
            distance: 0,
            coneCos: 0,
            penumbraCos: 0,
            decay: 0
          };
          break;
        case "PointLight":
          value2 = {
            position: new Class_Ul(),
            color: new Class_Ae(),
            distance: 0,
            decay: 0
          };
          break;
        case "HemisphereLight":
          value2 = {
            direction: new Class_Ul(),
            skyColor: new Class_Ae(),
            groundColor: new Class_Ae()
          };
          break;
        case "RectAreaLight":
          value2 = {
            color: new Class_Ae(),
            position: new Class_Ul(),
            halfWidth: new Class_Ul(),
            halfHeight: new Class_Ul()
          };
          break;
      }
      return value[arg.id] = value2, value2;
    }
  };
}

function fn_wv() {
  const value = {};
  return {
    get: function (arg) {
      if (value[arg.id] !== void 0) return value[arg.id];
      let value2;
      switch (arg.type) {
        case "SunLight":
        case "DirectionalLight":
          value2 = {
            shadowIntensity: 1,
            shadowBias: 0,
            shadowNormalBias: 0,
            shadowRadius: 1,
            shadowMapSize: new Class_Dl()
          };
          break;
        case "SpotLight":
          value2 = {
            shadowIntensity: 1,
            shadowBias: 0,
            shadowNormalBias: 0,
            shadowRadius: 1,
            shadowMapSize: new Class_Dl()
          };
          break;
        case "PointLight":
          value2 = {
            shadowIntensity: 1,
            shadowBias: 0,
            shadowNormalBias: 0,
            shadowRadius: 1,
            shadowMapSize: new Class_Dl(),
            shadowCameraNear: 1,
            shadowCameraFar: 1e3
          };
          break;
      }
      return value[arg.id] = value2, value2;
    }
  };
}

let const_Rv = 0;

function fn_Cv(arg, arg2) {
  return (arg2.castShadow ? 2 : 0) - (arg.castShadow ? 2 : 0) + (arg2.map ? 1 : 0) - (arg.map ? 1 : 0);
}

function fn_Pv2(arg) {
  const value = new fn_Av2(),
    value2 = fn_wv(),
    state = {
      version: 0,
      hash: {
        sunLength: -1,
        directionalLength: -1,
        pointLength: -1,
        spotLength: -1,
        rectAreaLength: -1,
        hemiLength: -1,
        numSunShadows: -1,
        numDirectionalShadows: -1,
        numPointShadows: -1,
        numSpotShadows: -1,
        numSpotMaps: -1,
        numLightProbes: -1
      },
      ambient: [0, 0, 0],
      probe: [],
      sun: [],
      sunShadow: [],
      sunShadowMap: [],
      sunShadowMatrix: [],
      sunShadowCascade: [],
      directional: [],
      directionalShadow: [],
      directionalShadowMap: [],
      directionalShadowMatrix: [],
      spot: [],
      spotLightMap: [],
      spotShadow: [],
      spotShadowMap: [],
      spotLightMatrix: [],
      rectArea: [],
      rectAreaLTC1: null,
      rectAreaLTC2: null,
      point: [],
      pointShadow: [],
      pointShadowMap: [],
      pointShadowMatrix: [],
      hemi: [],
      numSpotLightShadowsWithMaps: 0,
      numLightProbes: 0
    };
  for (let count = 0; count < 9; count++) state.probe.push(new Class_Ul());
  const value3 = new Class_Ul(),
    value4 = new Class_ia(),
    value5 = new Class_ia();
  function setup(arg2) {
    let count = 0,
      count2 = 0,
      count3 = 0;
    for (let count4 = 0; count4 < 9; count4++) state.probe[count4].set(0, 0, 0);
    let sunLength = 0,
      numSunShadows = 0,
      length = 0,
      directionalLength = 0,
      pointLength = 0,
      spotLength = 0,
      rectAreaLength = 0,
      hemiLength = 0,
      numDirectionalShadows = 0,
      numPointShadows = 0,
      numSpotShadows = 0,
      numSpotMaps = 0,
      numSpotLightShadowsWithMaps = 0,
      numLightProbes = 0;
    arg2.sort(fn_Cv);
    for (let count4 = 0, length2 = arg2.length; count4 < length2; count4++) {
      const value6 = arg2[count4],
        color = value6.color,
        intensity = value6.intensity,
        distance = value6.distance;
      let depthTexture = null;
      if (value6.shadow && value6.shadow.map && (value6.shadow.map.texture.format === format3 ? depthTexture = value6.shadow.map.texture : depthTexture = value6.shadow.map.depthTexture || value6.shadow.map.texture), value6.isAmbientLight) count += color.r * intensity, count2 += color.g * intensity, count3 += color.b * intensity;else if (value6.isLightProbe) {
        for (let count5 = 0; count5 < 9; count5++) state.probe[count5].addScaledVector(value6.sh.coefficients[count5], intensity);
        numLightProbes++;
      } else if (value6.isSunLight) {
        const value7 = value.get(value6);
        if (value7.color.copy(value6.color).multiplyScalar(value6.intensity), value6.castShadow) {
          const shadow = value6.shadow,
            value8 = value2.get(value6);
          value8.shadowIntensity = shadow.intensity, value8.shadowBias = shadow.bias, value8.shadowNormalBias = shadow.normalBias, value8.shadowRadius = shadow.radius, value8.shadowMapSize.copy(shadow.mapSize).multiply(shadow.getFrameExtents()), state.sunShadow[numSunShadows] = value8, state.sunShadowMap[numSunShadows] = depthTexture;
          const viewportCount = shadow.getViewportCount();
          for (let count5 = 0; count5 < viewportCount; count5++) state.sunShadowMatrix[length + count5] = shadow.getMatrix(count5), state.sunShadowCascade[length + count5] = shadow._cascadeData[count5];
          length += viewportCount, numSunShadows++;
        }
        state.sun[sunLength] = value7, sunLength++;
      } else if (value6.isDirectionalLight) {
        const value7 = value.get(value6);
        if (value7.color.copy(value6.color).multiplyScalar(value6.intensity), value6.castShadow) {
          const shadow = value6.shadow,
            value8 = value2.get(value6);
          value8.shadowIntensity = shadow.intensity, value8.shadowBias = shadow.bias, value8.shadowNormalBias = shadow.normalBias, value8.shadowRadius = shadow.radius, value8.shadowMapSize = shadow.mapSize, state.directionalShadow[directionalLength] = value8, state.directionalShadowMap[directionalLength] = depthTexture, state.directionalShadowMatrix[directionalLength] = value6.shadow.matrix, numDirectionalShadows++;
        }
        state.directional[directionalLength] = value7, directionalLength++;
      } else if (value6.isSpotLight) {
        const value7 = value.get(value6);
        value7.position.setFromMatrixPosition(value6.matrixWorld), value7.color.copy(color).multiplyScalar(intensity), value7.distance = distance, value7.coneCos = Math.cos(value6.angle), value7.penumbraCos = Math.cos(value6.angle * (1 - value6.penumbra)), value7.decay = value6.decay, state.spot[spotLength] = value7;
        const shadow = value6.shadow;
        if (value6.map && (state.spotLightMap[numSpotMaps] = value6.map, numSpotMaps++, shadow.updateMatrices(value6), value6.castShadow && numSpotLightShadowsWithMaps++), state.spotLightMatrix[spotLength] = shadow.matrix, value6.castShadow) {
          const value8 = value2.get(value6);
          value8.shadowIntensity = shadow.intensity, value8.shadowBias = shadow.bias, value8.shadowNormalBias = shadow.normalBias, value8.shadowRadius = shadow.radius, value8.shadowMapSize = shadow.mapSize, state.spotShadow[spotLength] = value8, state.spotShadowMap[spotLength] = depthTexture, numSpotShadows++;
        }
        spotLength++;
      } else if (value6.isRectAreaLight) {
        const value7 = value.get(value6);
        value7.color.copy(color).multiplyScalar(intensity), value7.halfWidth.set(value6.width * .5, 0, 0), value7.halfHeight.set(0, value6.height * .5, 0), state.rectArea[rectAreaLength] = value7, rectAreaLength++;
      } else if (value6.isPointLight) {
        const value7 = value.get(value6);
        if (value7.color.copy(value6.color).multiplyScalar(value6.intensity), value7.distance = value6.distance, value7.decay = value6.decay, value6.castShadow) {
          const shadow = value6.shadow,
            value8 = value2.get(value6);
          value8.shadowIntensity = shadow.intensity, value8.shadowBias = shadow.bias, value8.shadowNormalBias = shadow.normalBias, value8.shadowRadius = shadow.radius, value8.shadowMapSize = shadow.mapSize, value8.shadowCameraNear = shadow.camera.near, value8.shadowCameraFar = shadow.camera.far, state.pointShadow[pointLength] = value8, state.pointShadowMap[pointLength] = depthTexture, state.pointShadowMatrix[pointLength] = value6.shadow.matrix, numPointShadows++;
        }
        state.point[pointLength] = value7, pointLength++;
      } else if (value6.isHemisphereLight) {
        const value7 = value.get(value6);
        value7.skyColor.copy(value6.color).multiplyScalar(intensity), value7.groundColor.copy(value6.groundColor).multiplyScalar(intensity), state.hemi[hemiLength] = value7, hemiLength++;
      }
    }
    rectAreaLength > 0 && (arg.has("OES_texture_float_linear") === !0 ? (state.rectAreaLTC1 = const_xe.LTC_FLOAT_1, state.rectAreaLTC2 = const_xe.LTC_FLOAT_2) : (state.rectAreaLTC1 = const_xe.LTC_HALF_1, state.rectAreaLTC2 = const_xe.LTC_HALF_2)), state.ambient[0] = count, state.ambient[1] = count2, state.ambient[2] = count3;
    const hash = state.hash;
    (hash.sunLength !== sunLength || hash.directionalLength !== directionalLength || hash.pointLength !== pointLength || hash.spotLength !== spotLength || hash.rectAreaLength !== rectAreaLength || hash.hemiLength !== hemiLength || hash.numSunShadows !== numSunShadows || hash.numDirectionalShadows !== numDirectionalShadows || hash.numPointShadows !== numPointShadows || hash.numSpotShadows !== numSpotShadows || hash.numSpotMaps !== numSpotMaps || hash.numLightProbes !== numLightProbes) && (state.sun.length = sunLength, state.directional.length = directionalLength, state.spot.length = spotLength, state.rectArea.length = rectAreaLength, state.point.length = pointLength, state.hemi.length = hemiLength, state.sunShadow.length = numSunShadows, state.sunShadowMap.length = numSunShadows, state.sunShadowMatrix.length = length, state.sunShadowCascade.length = length, state.directionalShadow.length = numDirectionalShadows, state.directionalShadowMap.length = numDirectionalShadows, state.directionalShadowMatrix.length = numDirectionalShadows, state.pointShadow.length = numPointShadows, state.pointShadowMap.length = numPointShadows, state.pointShadowMatrix.length = numPointShadows, state.spotShadow.length = numSpotShadows, state.spotShadowMap.length = numSpotShadows, state.spotLightMatrix.length = numSpotShadows + numSpotMaps - numSpotLightShadowsWithMaps, state.spotLightMap.length = numSpotMaps, state.numSpotLightShadowsWithMaps = numSpotLightShadowsWithMaps, state.numLightProbes = numLightProbes, hash.sunLength = sunLength, hash.directionalLength = directionalLength, hash.pointLength = pointLength, hash.spotLength = spotLength, hash.rectAreaLength = rectAreaLength, hash.hemiLength = hemiLength, hash.numSunShadows = numSunShadows, hash.numDirectionalShadows = numDirectionalShadows, hash.numPointShadows = numPointShadows, hash.numSpotShadows = numSpotShadows, hash.numSpotMaps = numSpotMaps, hash.numLightProbes = numLightProbes, state.version = const_Rv++);
  }
  function setupView(arg2, arg3) {
    let count = 0,
      count2 = 0,
      count3 = 0,
      count4 = 0,
      count5 = 0,
      count6 = 0;
    const matrixWorldInverse = arg3.matrixWorldInverse;
    for (let count7 = 0, length = arg2.length; count7 < length; count7++) {
      const value6 = arg2[count7];
      if (value6.isSunLight) {
        const value7 = state.sun[count];
        value7.direction.setFromMatrixPosition(value6.matrixWorld), value7.direction.transformDirection(matrixWorldInverse), count++;
      } else if (value6.isDirectionalLight) {
        const value7 = state.directional[count2];
        value7.direction.setFromMatrixPosition(value6.matrixWorld), value3.setFromMatrixPosition(value6.target.matrixWorld), value7.direction.sub(value3), value7.direction.transformDirection(matrixWorldInverse), count2++;
      } else if (value6.isSpotLight) {
        const value7 = state.spot[count4];
        value7.position.setFromMatrixPosition(value6.matrixWorld), value7.position.applyMatrix4(matrixWorldInverse), value7.direction.setFromMatrixPosition(value6.matrixWorld), value3.setFromMatrixPosition(value6.target.matrixWorld), value7.direction.sub(value3), value7.direction.transformDirection(matrixWorldInverse), count4++;
      } else if (value6.isRectAreaLight) {
        const value7 = state.rectArea[count5];
        value7.position.setFromMatrixPosition(value6.matrixWorld), value7.position.applyMatrix4(matrixWorldInverse), value5.identity(), value4.copy(value6.matrixWorld), value4.premultiply(matrixWorldInverse), value5.extractRotation(value4), value7.halfWidth.set(value6.width * .5, 0, 0), value7.halfHeight.set(0, value6.height * .5, 0), value7.halfWidth.applyMatrix4(value5), value7.halfHeight.applyMatrix4(value5), count5++;
      } else if (value6.isPointLight) {
        const value7 = state.point[count3];
        value7.position.setFromMatrixPosition(value6.matrixWorld), value7.position.applyMatrix4(matrixWorldInverse), count3++;
      } else if (value6.isHemisphereLight) {
        const value7 = state.hemi[count6];
        value7.direction.setFromMatrixPosition(value6.matrixWorld), value7.direction.transformDirection(matrixWorldInverse), count6++;
      }
    }
  }
  return {
    setup,
    setupView,
    state
  };
}

function fn_Ru(arg) {
  const lights = new fn_Pv2(arg),
    lightsArray = [],
    shadowsArray = [],
    lightProbeGridArray = [];
  function init(camera) {
    state.camera = camera, lightsArray.length = 0, shadowsArray.length = 0, lightProbeGridArray.length = 0;
  }
  function pushLight(arg2) {
    arg2.isLightProbeGrid ? lightProbeGridArray.push(arg2) : lightsArray.push(arg2);
  }
  function pushShadow(arg2) {
    shadowsArray.push(arg2);
  }
  function setupLights() {
    lights.setup(lightsArray), lightProbeGridArray.sort((value, value2) => value.priority - value2.priority || value.id - value2.id);
  }
  function setupLightsView(arg2) {
    lights.setupView(lightsArray, arg2);
  }
  const state = {
    lightsArray,
    shadowsArray,
    lightProbeGridArray,
    camera: null,
    lights,
    transmissionRenderTarget: {},
    textureUnits: 0
  };
  return {
    init,
    state,
    setupLights,
    setupLightsView,
    pushLight,
    pushShadow
  };
}

function fn_Lv2(arg) {
  let weakMap4 = new WeakMap();
  function get(arg2, arg3 = 0) {
    const value = weakMap4.get(arg2);
    let value2;
    return value === void 0 ? (value2 = new fn_Ru(arg), weakMap4.set(arg2, [value2])) : arg3 >= value.length ? (value2 = new fn_Ru(arg), value.push(value2)) : value2 = value[arg3], value2;
  }
  function dispose() {
    weakMap4 = new WeakMap();
  }
  return {
    get,
    dispose
  };
}

const vertexShader = `void main() {
	gl_Position = vec4( position, 1.0 );
}`;

const fragmentShader = `uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`;

const const_Dv2 = [new Class_Ul(1, 0, 0), new Class_Ul(-1, 0, 0), new Class_Ul(0, 1, 0), new Class_Ul(0, -1, 0), new Class_Ul(0, 0, 1), new Class_Ul(0, 0, -1)];

const const_Uv = [new Class_Ul(0, -1, 0), new Class_Ul(0, -1, 0), new Class_Ul(0, 0, 1), new Class_Ul(0, 0, -1), new Class_Ul(0, -1, 0), new Class_Ul(0, -1, 0)];

const const_Cu2 = new Class_ia();

const const_Rs2 = new Class_Ul();

const const_qa = new Class_Ul();

function fn_Fv(arg, arg2, arg3) {
  let frustum = new Class_Ss();
  const value = new Class_Dl(),
    value2 = new Class_Dl(),
    value3 = new Class_Ol(),
    value4 = new Class__m(),
    value5 = new Class_xm(),
    value6 = {},
    maxTextureSize = arg3.maxTextureSize,
    value7 = {
      [side]: side2,
      [side2]: side,
      [side3]: side3
    },
    value8 = new Class_Ri({
      defines: {
        VSM_SAMPLES: 8
      },
      uniforms: {
        shadow_pass: {
          value: null
        },
        resolution: {
          value: new Class_Dl()
        },
        radius: {
          value: 4
        }
      },
      vertexShader,
      fragmentShader
    }),
    value9 = value8.clone();
  value9.defines.HORIZONTAL_PASS = 1;
  const value10 = new Class_Ht();
  value10.setAttribute("position", new Class_un(new Float32Array([-1, -1, .5, 3, -1, .5, -1, 3, .5]), 3));
  const value11 = new Class_Pt(value10, value8),
    value12 = this;
  this.enabled = !1, this.autoUpdate = !0, this.needsUpdate = !1, this.type = const_Ds;
  let type2 = this.type;
  this.render = function (arg4, arg5, arg6) {
    if (value12.enabled === !1 || value12.autoUpdate === !1 && value12.needsUpdate === !1 || arg4.length === 0) return;
    this.type === const_Of2 && (fn_Re("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."), this.type = const_Ds);
    const renderTarget = arg.getRenderTarget(),
      activeCubeFace = arg.getActiveCubeFace(),
      activeMipmapLevel = arg.getActiveMipmapLevel(),
      state = arg.state;
    state.setBlending(blending), state.buffers.depth.getReversed() === !0 ? state.buffers.color.setClear(0, 0, 0, 0) : state.buffers.color.setClear(1, 1, 1, 1), state.buffers.depth.setTest(!0), state.setScissorTest(!1);
    const value13 = type2 !== this.type;
    value13 && arg5.traverse(function (arg7) {
      arg7.material && (Array.isArray(arg7.material) ? arg7.material.forEach(item => item.needsUpdate = !0) : arg7.material.needsUpdate = !0);
    });
    for (let count = 0, length = arg4.length; count < length; count++) {
      const value14 = arg4[count],
        shadow = value14.shadow;
      if (shadow === void 0) {
        fn_Re("WebGLShadowMap:", value14, "has no shadow.");
        continue;
      }
      if (shadow.autoUpdate === !1 && shadow.needsUpdate === !1) continue;
      value.copy(shadow.mapSize);
      const frameExtents = shadow.getFrameExtents();
      value.multiply(frameExtents), value2.copy(shadow.mapSize), (value.x > maxTextureSize || value.y > maxTextureSize) && (value.x > maxTextureSize && (value2.x = Math.floor(maxTextureSize / frameExtents.x), value.x = value2.x * frameExtents.x, shadow.mapSize.x = value2.x), value.y > maxTextureSize && (value2.y = Math.floor(maxTextureSize / frameExtents.y), value.y = value2.y * frameExtents.y, shadow.mapSize.y = value2.y));
      const reversed = arg.state.buffers.depth.getReversed();
      if (shadow.camera._reversedDepth = reversed, shadow.map === null || value13 === !0) {
        if (shadow.map !== null && (shadow.map.depthTexture !== null && (shadow.map.depthTexture.dispose(), shadow.map.depthTexture = null), shadow.map.dispose()), this.type === const_Ps) {
          if (value14.isPointLight) {
            fn_Re("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");
            continue;
          }
          shadow.map = new Class_In(value.x, value.y, {
            format: format3,
            type,
            minFilter,
            magFilter: minFilter,
            generateMipmaps: !1
          }), shadow.map.texture.name = value14.name + ".shadowMap", shadow.map.depthTexture = new Class_os(value.x, value.y, const_cn), shadow.map.depthTexture.name = value14.name + ".shadowMapDepth", shadow.map.depthTexture.format = format2, shadow.map.depthTexture.compareFunction = null, shadow.map.depthTexture.minFilter = magFilter, shadow.map.depthTexture.magFilter = magFilter;
        } else value14.isPointLight ? (shadow.map = new Class_Il(value.x), shadow.map.depthTexture = new Class_Od(value.x, const_Nn)) : (shadow.map = new Class_In(value.x, value.y), shadow.map.depthTexture = new Class_os(value.x, value.y, const_Nn)), shadow.map.depthTexture.name = value14.name + ".shadowMap", shadow.map.depthTexture.format = format2, this.type === const_Ds ? (shadow.map.depthTexture.compareFunction = reversed ? const_Sd2 : const_Md2, shadow.map.depthTexture.minFilter = minFilter, shadow.map.depthTexture.magFilter = minFilter) : (shadow.map.depthTexture.compareFunction = null, shadow.map.depthTexture.minFilter = magFilter, shadow.map.depthTexture.magFilter = magFilter);
        shadow.camera.updateProjectionMatrix();
      }
      shadow.map.isWebGLCubeRenderTarget !== !0 && (shadow.map.width !== value.x || shadow.map.height !== value.y) && shadow.map.setSize(value.x, value.y);
      const value15 = shadow.map.isWebGLCubeRenderTarget ? 6 : shadow.getViewportCount();
      value14.isPointLight !== !0 && shadow.updateMatrices(value14, arg6);
      const value16 = (shadow.camera.layers.mask & 4294967294) !== 0 ? shadow.camera.layers : arg6.layers;
      for (let count2 = 0; count2 < value15; count2++) {
        const camera = shadow.getCamera(count2);
        if (value14.isPointLight) {
          const camera2 = shadow.camera,
            matrix = shadow.matrix,
            distance = value14.distance || camera2.far;
          distance !== camera2.far && (camera2.far = distance, camera2.updateProjectionMatrix()), const_Rs2.setFromMatrixPosition(value14.matrixWorld), camera2.position.copy(const_Rs2), const_qa.copy(camera2.position), const_qa.add(const_Dv2[count2]), camera2.up.copy(const_Uv[count2]), camera2.lookAt(const_qa), camera2.updateMatrixWorld(), matrix.makeTranslation(-const_Rs2.x, -const_Rs2.y, -const_Rs2.z), const_Cu2.multiplyMatrices(camera2.projectionMatrix, camera2.matrixWorldInverse), shadow._frustum.setFromProjectionMatrix(const_Cu2, camera2.coordinateSystem, camera2.reversedDepth);
        }
        if (shadow.map.isWebGLCubeRenderTarget) arg.setRenderTarget(shadow.map, count2), arg.clear();else {
          count2 === 0 && (arg.setRenderTarget(shadow.map), arg.clear());
          const viewport = shadow.getViewport(count2);
          value3.set(value2.x * viewport.x, value2.y * viewport.y, value2.x * viewport.z, value2.y * viewport.w), state.viewport(value3);
        }
        frustum = shadow.getFrustum(count2), fn3(arg5, arg6, camera, value14, value16, this.type);
      }
      shadow.isPointLightShadow !== !0 && this.type === const_Ps && fn(shadow, arg6), shadow.needsUpdate = !1;
    }
    type2 = this.type, value12.needsUpdate = !1, arg.setRenderTarget(renderTarget, activeCubeFace, activeMipmapLevel);
  };
  function fn(arg4, arg5) {
    const value13 = arg2.update(value11);
    value8.defines.VSM_SAMPLES !== arg4.blurSamples && (value8.defines.VSM_SAMPLES = arg4.blurSamples, value9.defines.VSM_SAMPLES = arg4.blurSamples, value8.needsUpdate = !0, value9.needsUpdate = !0), arg4.mapPass === null ? arg4.mapPass = new Class_In(value.x, value.y, {
      format: format3,
      type
    }) : (arg4.mapPass.width !== arg4.map.width || arg4.mapPass.height !== arg4.map.height) && arg4.mapPass.setSize(arg4.map.width, arg4.map.height), value8.uniforms.shadow_pass.value = arg4.map.depthTexture, value8.uniforms.resolution.value.set(arg4.map.width, arg4.map.height), value8.uniforms.radius.value = arg4.radius, arg.setRenderTarget(arg4.mapPass), arg.clear(), arg.renderBufferDirect(arg5, null, value13, value8, value11, null), value9.uniforms.shadow_pass.value = arg4.mapPass.texture, value9.uniforms.resolution.value.set(arg4.map.width, arg4.map.height), value9.uniforms.radius.value = arg4.radius, arg.setRenderTarget(arg4.map), arg.clear(), arg.renderBufferDirect(arg5, null, value13, value9, value11, null);
  }
  function fn2(arg4, arg5, light, arg6) {
    let value13 = null;
    const value14 = light.isPointLight === !0 ? arg4.customDistanceMaterial : arg4.customDepthMaterial;
    if (value14 !== void 0) value13 = value14;else if (value13 = light.isPointLight === !0 ? value5 : value4, arg.localClippingEnabled && arg5.clipShadows === !0 && Array.isArray(arg5.clippingPlanes) && arg5.clippingPlanes.length !== 0 || arg5.displacementMap && arg5.displacementScale !== 0 || arg5.alphaMap && arg5.alphaTest > 0 || arg5.map && arg5.alphaTest > 0 || arg5.alphaToCoverage === !0) {
      const uuid = value13.uuid,
        uuid2 = arg5.uuid;
      let value15 = value6[uuid];
      value15 === void 0 && (value15 = {}, value6[uuid] = value15);
      let value16 = value15[uuid2];
      value16 === void 0 && (value16 = value13.clone(), value15[uuid2] = value16, arg5.addEventListener("dispose", fn4)), value13 = value16;
    }
    if (value13.visible = arg5.visible, value13.wireframe = arg5.wireframe, arg6 === const_Ps ? value13.side = arg5.shadowSide !== null ? arg5.shadowSide : arg5.side : value13.side = arg5.shadowSide !== null ? arg5.shadowSide : value7[arg5.side], value13.alphaMap = arg5.alphaMap, value13.alphaTest = arg5.alphaToCoverage === !0 ? .5 : arg5.alphaTest, value13.map = arg5.map, value13.clipShadows = arg5.clipShadows, value13.clippingPlanes = arg5.clippingPlanes, value13.clipIntersection = arg5.clipIntersection, value13.displacementMap = arg5.displacementMap, value13.displacementScale = arg5.displacementScale, value13.displacementBias = arg5.displacementBias, value13.wireframeLinewidth = arg5.wireframeLinewidth, value13.linewidth = arg5.linewidth, light.isPointLight === !0 && value13.isMeshDistanceMaterial === !0) {
      const value15 = arg.properties.get(value13);
      value15.light = light;
    }
    return value13;
  }
  function fn3(arg4, arg5, arg6, arg7, arg8, arg9) {
    if (arg4.visible === !1) return;
    if (arg4.layers.test(arg8) && (arg4.isMesh || arg4.isLine || arg4.isPoints) && (arg4.castShadow || arg4.receiveShadow && arg9 === const_Ps) && (!arg4.frustumCulled || arg4.intersectsFrustum(frustum))) {
      arg4.modelViewMatrix.multiplyMatrices(arg6.matrixWorldInverse, arg4.matrixWorld);
      const value13 = arg2.update(arg4),
        material = arg4.material;
      if (Array.isArray(material)) {
        const groups = value13.groups;
        for (let count = 0, length = groups.length; count < length; count++) {
          const value14 = groups[count],
            value15 = material[value14.materialIndex];
          if (value15 && value15.visible) {
            const value16 = fn2(arg4, value15, arg7, arg9);
            arg4.onBeforeShadow(arg, arg4, arg5, arg6, value13, value16, value14), arg.renderBufferDirect(arg6, null, value13, value16, arg4, value14), arg4.onAfterShadow(arg, arg4, arg5, arg6, value13, value16, value14);
          }
        }
      } else if (material.visible) {
        const value14 = fn2(arg4, material, arg7, arg9);
        arg4.onBeforeShadow(arg, arg4, arg5, arg6, value13, value14, null), arg.renderBufferDirect(arg6, null, value13, value14, arg4, null), arg4.onAfterShadow(arg, arg4, arg5, arg6, value13, value14, null);
      }
    }
    const children = arg4.children;
    for (let count = 0, length = children.length; count < length; count++) fn3(children[count], arg5, arg6, arg7, arg8, arg9);
  }
  function fn4(arg4) {
    arg4.target.removeEventListener("dispose", fn4);
    for (const value13 in value6) {
      const value14 = value6[value13],
        uuid = arg4.target.uuid;
      uuid in value14 && (value14[uuid].dispose(), delete value14[uuid]);
    }
  }
}

function fn_Ov(arg, arg2) {
  function fn() {
    let value29 = !1;
    const value30 = new Class_Ol();
    let value31 = null;
    const value32 = new Class_Ol(0, 0, 0, 0);
    return {
      setMask: function (arg3) {
        value31 !== arg3 && !value29 && (arg.colorMask(arg3, arg3, arg3, arg3), value31 = arg3);
      },
      setLocked: function (arg3) {
        value29 = arg3;
      },
      setClear: function (arg3, arg4, arg5, arg6, arg7) {
        arg7 === !0 && (arg3 *= arg6, arg4 *= arg6, arg5 *= arg6), value30.set(arg3, arg4, arg5, arg6), value32.equals(value30) === !1 && (arg.clearColor(arg3, arg4, arg5, arg6), value32.copy(value30));
      },
      reset: function () {
        value29 = !1, value31 = null, value32.set(-1, 0, 0, 0);
      }
    };
  }
  function fn2() {
    let value29 = !1,
      value30 = !1,
      value31 = null,
      value32 = null,
      value33 = null;
    return {
      setReversed: function (arg3) {
        if (value30 !== arg3) {
          const value34 = arg2.get("EXT_clip_control");
          arg3 ? value34.clipControlEXT(value34.LOWER_LEFT_EXT, value34.ZERO_TO_ONE_EXT) : value34.clipControlEXT(value34.LOWER_LEFT_EXT, value34.NEGATIVE_ONE_TO_ONE_EXT), value30 = arg3;
          const value35 = value33;
          value33 = null, this.setClear(value35);
        }
      },
      getReversed: function () {
        return value30;
      },
      setTest: function (arg3) {
        arg3 ? enable(arg.DEPTH_TEST) : disable(arg.DEPTH_TEST);
      },
      setMask: function (arg3) {
        value31 !== arg3 && !value29 && (arg.depthMask(arg3), value31 = arg3);
      },
      setFunc: function (arg3) {
        if (value30 && (arg3 = const_vp[arg3]), value32 !== arg3) {
          switch (arg3) {
            case const_oo:
              arg.depthFunc(arg.NEVER);
              break;
            case const_lo:
              arg.depthFunc(arg.ALWAYS);
              break;
            case const_co:
              arg.depthFunc(arg.LESS);
              break;
            case const_zs:
              arg.depthFunc(arg.LEQUAL);
              break;
            case const_uo:
              arg.depthFunc(arg.EQUAL);
              break;
            case const_ho:
              arg.depthFunc(arg.GEQUAL);
              break;
            case const_fo:
              arg.depthFunc(arg.GREATER);
              break;
            case const_po:
              arg.depthFunc(arg.NOTEQUAL);
              break;
            default:
              arg.depthFunc(arg.LEQUAL);
          }
          value32 = arg3;
        }
      },
      setLocked: function (arg3) {
        value29 = arg3;
      },
      setClear: function (arg3) {
        value33 !== arg3 && (value33 = arg3, value30 && (arg3 = 1 - arg3), arg.clearDepth(arg3));
      },
      reset: function () {
        value29 = !1, value31 = null, value32 = null, value33 = null, value30 = !1;
      }
    };
  }
  function fn3() {
    let value29 = !1,
      value30 = null,
      value31 = null,
      value32 = null,
      value33 = null,
      value34 = null,
      value35 = null,
      value36 = null,
      value37 = null;
    return {
      setTest: function (arg3) {
        value29 || (arg3 ? enable(arg.STENCIL_TEST) : disable(arg.STENCIL_TEST));
      },
      setMask: function (arg3) {
        value30 !== arg3 && !value29 && (arg.stencilMask(arg3), value30 = arg3);
      },
      setFunc: function (arg3, arg4, arg5) {
        (value31 !== arg3 || value32 !== arg4 || value33 !== arg5) && (arg.stencilFunc(arg3, arg4, arg5), value31 = arg3, value32 = arg4, value33 = arg5);
      },
      setOp: function (arg3, arg4, arg5) {
        (value34 !== arg3 || value35 !== arg4 || value36 !== arg5) && (arg.stencilOp(arg3, arg4, arg5), value34 = arg3, value35 = arg4, value36 = arg5);
      },
      setLocked: function (arg3) {
        value29 = arg3;
      },
      setClear: function (arg3) {
        value37 !== arg3 && (arg.clearStencil(arg3), value37 = arg3);
      },
      reset: function () {
        value29 = !1, value30 = null, value31 = null, value32 = null, value33 = null, value34 = null, value35 = null, value36 = null, value37 = null;
      }
    };
  }
  const color = new fn(),
    depth = new fn2(),
    stencil = new fn3();
  let value = {};
  const weakMap4 = new WeakMap();
  let value2 = {},
    value3 = {},
    value4 = {},
    weakMap5 = new WeakMap(),
    list = [],
    value5 = null,
    value6 = !1,
    value7 = null,
    value8 = null,
    value9 = null,
    value10 = null,
    value11 = null,
    value12 = null,
    value13 = null,
    value14 = new Class_Ae(0, 0, 0),
    count = 0,
    value15 = !1,
    value16 = null,
    value17 = null,
    value18 = null,
    value19 = null,
    value20 = null;
  const parameter = arg.getParameter(arg.MAX_COMBINED_TEXTURE_IMAGE_UNITS);
  let value21 = !1,
    count2 = 0;
  const parameter2 = arg.getParameter(arg.VERSION);
  parameter2.indexOf("WebGL") !== -1 ? (count2 = parseFloat(/^WebGL (\d)/.exec(parameter2)[1]), value21 = count2 >= 1) : parameter2.indexOf("OpenGL ES") !== -1 && (count2 = parseFloat(/^OpenGL ES (\d)/.exec(parameter2)[1]), value21 = count2 >= 2);
  let value22 = null,
    value23 = {};
  const parameter3 = arg.getParameter(arg.SCISSOR_BOX),
    parameter4 = arg.getParameter(arg.VIEWPORT),
    value24 = new Class_Ol().fromArray(parameter3),
    value25 = new Class_Ol().fromArray(parameter4);
  function fn4(arg3, arg4, arg5, arg6) {
    const uint8Array = new Uint8Array(4),
      texture = arg.createTexture();
    arg.bindTexture(arg3, texture), arg.texParameteri(arg3, arg.TEXTURE_MIN_FILTER, arg.NEAREST), arg.texParameteri(arg3, arg.TEXTURE_MAG_FILTER, arg.NEAREST);
    for (let count3 = 0; count3 < arg5; count3++) arg3 === arg.TEXTURE_3D || arg3 === arg.TEXTURE_2D_ARRAY ? arg.texImage3D(arg4, 0, arg.RGBA, 1, 1, arg6, 0, arg.RGBA, arg.UNSIGNED_BYTE, uint8Array) : arg.texImage2D(arg4 + count3, 0, arg.RGBA, 1, 1, 0, arg.RGBA, arg.UNSIGNED_BYTE, uint8Array);
    return texture;
  }
  const value26 = {};
  value26[arg.TEXTURE_2D] = fn4(arg.TEXTURE_2D, arg.TEXTURE_2D, 1), value26[arg.TEXTURE_CUBE_MAP] = fn4(arg.TEXTURE_CUBE_MAP, arg.TEXTURE_CUBE_MAP_POSITIVE_X, 6), value26[arg.TEXTURE_2D_ARRAY] = fn4(arg.TEXTURE_2D_ARRAY, arg.TEXTURE_2D_ARRAY, 1, 1), value26[arg.TEXTURE_3D] = fn4(arg.TEXTURE_3D, arg.TEXTURE_3D, 1, 1), color.setClear(0, 0, 0, 1), depth.setClear(1), stencil.setClear(0), enable(arg.DEPTH_TEST), depth.setFunc(const_zs), setFlipSided(!1), setCullFace(const_lc), enable(arg.CULL_FACE), setBlending(blending);
  function enable(arg3) {
    value2[arg3] !== !0 && (arg.enable(arg3), value2[arg3] = !0);
  }
  function disable(arg3) {
    value2[arg3] !== !1 && (arg.disable(arg3), value2[arg3] = !1);
  }
  function bindFramebuffer(arg3, arg4) {
    return value4[arg3] !== arg4 ? (arg.bindFramebuffer(arg3, arg4), value4[arg3] = arg4, arg3 === arg.DRAW_FRAMEBUFFER && (value4[arg.FRAMEBUFFER] = arg4), arg3 === arg.FRAMEBUFFER && (value4[arg.DRAW_FRAMEBUFFER] = arg4), !0) : !1;
  }
  function drawBuffers(arg3, arg4) {
    let value29 = list,
      value30 = !1;
    if (arg3) {
      value29 = weakMap5.get(arg4), value29 === void 0 && (value29 = [], weakMap5.set(arg4, value29));
      const textures = arg3.textures;
      if (value29.length !== textures.length || value29[0] !== arg.COLOR_ATTACHMENT0) {
        for (let count3 = 0, length = textures.length; count3 < length; count3++) value29[count3] = arg.COLOR_ATTACHMENT0 + count3;
        value29.length = textures.length, value30 = !0;
      }
    } else value29[0] !== arg.BACK && (value29[0] = arg.BACK, value30 = !0);
    value30 && arg.drawBuffers(value29);
  }
  function useProgram(arg3) {
    return value5 !== arg3 ? (arg.useProgram(arg3), value5 = arg3, !0) : !1;
  }
  const value27 = {
    [const_Ki]: arg.FUNC_ADD,
    [const_kf]: arg.FUNC_SUBTRACT,
    [const_zf]: arg.FUNC_REVERSE_SUBTRACT
  };
  value27[const_Hf2] = arg.MIN, value27[const_Gf2] = arg.MAX;
  const value28 = {
    [const_Vf2]: arg.ZERO,
    [const_Wf2]: arg.ONE,
    [const_Xf2]: arg.SRC_COLOR,
    [const_td]: arg.SRC_ALPHA,
    [const_Jf]: arg.SRC_ALPHA_SATURATE,
    [const_Kf2]: arg.DST_COLOR,
    [const_qf]: arg.DST_ALPHA,
    [const_Yf2]: arg.ONE_MINUS_SRC_COLOR,
    [const_nd]: arg.ONE_MINUS_SRC_ALPHA,
    [const_Zf2]: arg.ONE_MINUS_DST_COLOR,
    [const_Sf3]: arg.ONE_MINUS_DST_ALPHA,
    [const_Qf2]: arg.CONSTANT_COLOR,
    [const_jf2]: arg.ONE_MINUS_CONSTANT_COLOR,
    [const_ep]: arg.CONSTANT_ALPHA,
    [const_tp]: arg.ONE_MINUS_CONSTANT_ALPHA
  };
  function setBlending(arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11, arg12) {
    if (arg3 === blending) {
      value6 === !0 && (disable(arg.BLEND), value6 = !1);
      return;
    }
    if (value6 === !1 && (enable(arg.BLEND), value6 = !0), arg3 !== const_Bf2) {
      if (arg3 !== value7 || arg12 !== value15) {
        if ((value8 !== const_Ki || value11 !== const_Ki) && (arg.blendEquation(arg.FUNC_ADD), value8 = const_Ki, value11 = const_Ki), arg12) switch (arg3) {
          case const_Us:
            arg.blendFuncSeparate(arg.ONE, arg.ONE_MINUS_SRC_ALPHA, arg.ONE, arg.ONE_MINUS_SRC_ALPHA);
            break;
          case const_cc:
            arg.blendFunc(arg.ONE, arg.ONE);
            break;
          case const_uc:
            arg.blendFuncSeparate(arg.ZERO, arg.ONE_MINUS_SRC_COLOR, arg.ZERO, arg.ONE);
            break;
          case const_dc:
            arg.blendFuncSeparate(arg.DST_COLOR, arg.ONE_MINUS_SRC_ALPHA, arg.ZERO, arg.ONE);
            break;
          default:
            fn_Ne("WebGLState: Invalid blending: ", arg3);
            break;
        } else switch (arg3) {
          case const_Us:
            arg.blendFuncSeparate(arg.SRC_ALPHA, arg.ONE_MINUS_SRC_ALPHA, arg.ONE, arg.ONE_MINUS_SRC_ALPHA);
            break;
          case const_cc:
            arg.blendFuncSeparate(arg.SRC_ALPHA, arg.ONE, arg.ONE, arg.ONE);
            break;
          case const_uc:
            fn_Ne("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");
            break;
          case const_dc:
            fn_Ne("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");
            break;
          default:
            fn_Ne("WebGLState: Invalid blending: ", arg3);
            break;
        }
        value9 = null, value10 = null, value12 = null, value13 = null, value14.set(0, 0, 0), count = 0, value7 = arg3, value15 = arg12;
      }
      return;
    }
    arg7 = arg7 || arg4, arg8 = arg8 || arg5, arg9 = arg9 || arg6, (arg4 !== value8 || arg7 !== value11) && (arg.blendEquationSeparate(value27[arg4], value27[arg7]), value8 = arg4, value11 = arg7), (arg5 !== value9 || arg6 !== value10 || arg8 !== value12 || arg9 !== value13) && (arg.blendFuncSeparate(value28[arg5], value28[arg6], value28[arg8], value28[arg9]), value9 = arg5, value10 = arg6, value12 = arg8, value13 = arg9), (arg10.equals(value14) === !1 || arg11 !== count) && (arg.blendColor(arg10.r, arg10.g, arg10.b, arg11), value14.copy(arg10), count = arg11), value7 = arg3, value15 = !1;
  }
  function setMaterial(arg3, arg4) {
    arg3.side === side3 ? disable(arg.CULL_FACE) : enable(arg.CULL_FACE);
    let value29 = arg3.side === side2;
    arg4 && (value29 = !value29), setFlipSided(value29), arg3.blending === const_Us && arg3.transparent === !1 ? setBlending(blending) : setBlending(arg3.blending, arg3.blendEquation, arg3.blendSrc, arg3.blendDst, arg3.blendEquationAlpha, arg3.blendSrcAlpha, arg3.blendDstAlpha, arg3.blendColor, arg3.blendAlpha, arg3.premultipliedAlpha), depth.setFunc(arg3.depthFunc), depth.setTest(arg3.depthTest), depth.setMask(arg3.depthWrite), color.setMask(arg3.colorWrite);
    const stencilWrite = arg3.stencilWrite;
    stencil.setTest(stencilWrite), stencilWrite && (stencil.setMask(arg3.stencilWriteMask), stencil.setFunc(arg3.stencilFunc, arg3.stencilRef, arg3.stencilFuncMask), stencil.setOp(arg3.stencilFail, arg3.stencilZFail, arg3.stencilZPass)), setPolygonOffset(arg3.polygonOffset, arg3.polygonOffsetFactor, arg3.polygonOffsetUnits), arg3.alphaToCoverage === !0 ? enable(arg.SAMPLE_ALPHA_TO_COVERAGE) : disable(arg.SAMPLE_ALPHA_TO_COVERAGE);
  }
  function setFlipSided(arg3) {
    value16 !== arg3 && (arg3 ? arg.frontFace(arg.CW) : arg.frontFace(arg.CCW), value16 = arg3);
  }
  function setCullFace(arg3) {
    arg3 !== const_Uf2 ? (enable(arg.CULL_FACE), arg3 !== value17 && (arg3 === const_lc ? arg.cullFace(arg.BACK) : arg3 === const_Ff2 ? arg.cullFace(arg.FRONT) : arg.cullFace(arg.FRONT_AND_BACK))) : disable(arg.CULL_FACE), value17 = arg3;
  }
  function setLineWidth(arg3) {
    arg3 !== value18 && (value21 && arg.lineWidth(arg3), value18 = arg3);
  }
  function setPolygonOffset(arg3, arg4, arg5) {
    arg3 ? (enable(arg.POLYGON_OFFSET_FILL), (value19 !== arg4 || value20 !== arg5) && (value19 = arg4, value20 = arg5, depth.getReversed() && (arg4 = -arg4, arg5 = -arg5), arg.polygonOffset(arg4, arg5))) : disable(arg.POLYGON_OFFSET_FILL);
  }
  function setScissorTest(arg3) {
    arg3 ? enable(arg.SCISSOR_TEST) : disable(arg.SCISSOR_TEST);
  }
  function activeTexture(arg3) {
    arg3 === void 0 && (arg3 = arg.TEXTURE0 + parameter - 1), value22 !== arg3 && (arg.activeTexture(arg3), value22 = arg3);
  }
  function bindTexture(type2, texture, arg3) {
    arg3 === void 0 && (value22 === null ? arg3 = arg.TEXTURE0 + parameter - 1 : arg3 = value22);
    let value29 = value23[arg3];
    value29 === void 0 && (value29 = {
      type: void 0,
      texture: void 0
    }, value23[arg3] = value29), (value29.type !== type2 || value29.texture !== texture) && (value22 !== arg3 && (arg.activeTexture(arg3), value22 = arg3), arg.bindTexture(type2, texture || value26[type2]), value29.type = type2, value29.texture = texture);
  }
  function unbindTexture() {
    const value29 = value23[value22];
    value29 !== void 0 && value29.type !== void 0 && (arg.bindTexture(value29.type, null), value29.type = void 0, value29.texture = void 0);
  }
  function compressedTexImage2D() {
    try {
      arg.compressedTexImage2D(...arguments);
    } catch (error) {
      fn_Ne("WebGLState:", error);
    }
  }
  function compressedTexImage3D() {
    try {
      arg.compressedTexImage3D(...arguments);
    } catch (error) {
      fn_Ne("WebGLState:", error);
    }
  }
  function texSubImage2D() {
    try {
      arg.texSubImage2D(...arguments);
    } catch (error) {
      fn_Ne("WebGLState:", error);
    }
  }
  function texSubImage3D() {
    try {
      arg.texSubImage3D(...arguments);
    } catch (error) {
      fn_Ne("WebGLState:", error);
    }
  }
  function compressedTexSubImage2D() {
    try {
      arg.compressedTexSubImage2D(...arguments);
    } catch (error) {
      fn_Ne("WebGLState:", error);
    }
  }
  function compressedTexSubImage3D() {
    try {
      arg.compressedTexSubImage3D(...arguments);
    } catch (error) {
      fn_Ne("WebGLState:", error);
    }
  }
  function texStorage2D() {
    try {
      arg.texStorage2D(...arguments);
    } catch (error) {
      fn_Ne("WebGLState:", error);
    }
  }
  function texStorage3D() {
    try {
      arg.texStorage3D(...arguments);
    } catch (error) {
      fn_Ne("WebGLState:", error);
    }
  }
  function texImage2D() {
    try {
      arg.texImage2D(...arguments);
    } catch (error) {
      fn_Ne("WebGLState:", error);
    }
  }
  function texImage3D() {
    try {
      arg.texImage3D(...arguments);
    } catch (error) {
      fn_Ne("WebGLState:", error);
    }
  }
  function getParameter(arg3) {
    return value3[arg3] !== void 0 ? value3[arg3] : arg.getParameter(arg3);
  }
  function pixelStorei(arg3, arg4) {
    value3[arg3] !== arg4 && (arg.pixelStorei(arg3, arg4), value3[arg3] = arg4);
  }
  function scissor(arg3) {
    value24.equals(arg3) === !1 && (arg.scissor(arg3.x, arg3.y, arg3.z, arg3.w), value24.copy(arg3));
  }
  function viewport(arg3) {
    value25.equals(arg3) === !1 && (arg.viewport(arg3.x, arg3.y, arg3.z, arg3.w), value25.copy(arg3));
  }
  function updateUBOMapping(arg3, arg4) {
    let weakMap6 = weakMap4.get(arg4);
    weakMap6 === void 0 && (weakMap6 = new WeakMap(), weakMap4.set(arg4, weakMap6));
    let uniformBlockIndex = weakMap6.get(arg3);
    uniformBlockIndex === void 0 && (uniformBlockIndex = arg.getUniformBlockIndex(arg4, arg3.name), arg.uniformBlockBinding(arg4, uniformBlockIndex, uniformBlockIndex), weakMap6.set(arg3, uniformBlockIndex));
  }
  function uniformBlockBinding(arg3, arg4, arg5) {
    const value29 = weakMap4.get(arg4).get(arg3);
    value[value29] !== arg5 && (arg.bindBufferBase(arg.UNIFORM_BUFFER, value29, arg5), value[value29] = arg5);
  }
  function reset() {
    arg.disable(arg.BLEND), arg.disable(arg.CULL_FACE), arg.disable(arg.DEPTH_TEST), arg.disable(arg.POLYGON_OFFSET_FILL), arg.disable(arg.SCISSOR_TEST), arg.disable(arg.STENCIL_TEST), arg.disable(arg.SAMPLE_ALPHA_TO_COVERAGE), arg.blendEquation(arg.FUNC_ADD), arg.blendFunc(arg.ONE, arg.ZERO), arg.blendFuncSeparate(arg.ONE, arg.ZERO, arg.ONE, arg.ZERO), arg.blendColor(0, 0, 0, 0), arg.colorMask(!0, !0, !0, !0), arg.clearColor(0, 0, 0, 0), arg.depthMask(!0), arg.depthFunc(arg.LESS), depth.setReversed(!1), arg.clearDepth(1), arg.stencilMask(4294967295), arg.stencilFunc(arg.ALWAYS, 0, 4294967295), arg.stencilOp(arg.KEEP, arg.KEEP, arg.KEEP), arg.clearStencil(0), arg.cullFace(arg.BACK), arg.frontFace(arg.CCW), arg.polygonOffset(0, 0), arg.activeTexture(arg.TEXTURE0), arg.bindFramebuffer(arg.FRAMEBUFFER, null), arg.bindFramebuffer(arg.DRAW_FRAMEBUFFER, null), arg.bindFramebuffer(arg.READ_FRAMEBUFFER, null), arg.useProgram(null), arg.lineWidth(1), arg.scissor(0, 0, arg.canvas.width, arg.canvas.height), arg.viewport(0, 0, arg.canvas.width, arg.canvas.height), arg.pixelStorei(arg.PACK_ALIGNMENT, 4), arg.pixelStorei(arg.UNPACK_ALIGNMENT, 4), arg.pixelStorei(arg.UNPACK_FLIP_Y_WEBGL, !1), arg.pixelStorei(arg.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !1), arg.pixelStorei(arg.UNPACK_COLORSPACE_CONVERSION_WEBGL, arg.BROWSER_DEFAULT_WEBGL), arg.pixelStorei(arg.PACK_ROW_LENGTH, 0), arg.pixelStorei(arg.PACK_SKIP_PIXELS, 0), arg.pixelStorei(arg.PACK_SKIP_ROWS, 0), arg.pixelStorei(arg.UNPACK_ROW_LENGTH, 0), arg.pixelStorei(arg.UNPACK_IMAGE_HEIGHT, 0), arg.pixelStorei(arg.UNPACK_SKIP_PIXELS, 0), arg.pixelStorei(arg.UNPACK_SKIP_ROWS, 0), arg.pixelStorei(arg.UNPACK_SKIP_IMAGES, 0), value2 = {}, value3 = {}, value22 = null, value23 = {}, value4 = {}, value = {}, weakMap5 = new WeakMap(), list = [], value5 = null, value6 = !1, value7 = null, value8 = null, value9 = null, value10 = null, value11 = null, value12 = null, value13 = null, value14 = new Class_Ae(0, 0, 0), count = 0, value15 = !1, value16 = null, value17 = null, value18 = null, value19 = null, value20 = null, value24.set(0, 0, arg.canvas.width, arg.canvas.height), value25.set(0, 0, arg.canvas.width, arg.canvas.height), color.reset(), depth.reset(), stencil.reset();
  }
  return {
    buffers: {
      color,
      depth,
      stencil
    },
    enable,
    disable,
    bindFramebuffer,
    drawBuffers,
    useProgram,
    setBlending,
    setMaterial,
    setFlipSided,
    setCullFace,
    setLineWidth,
    setPolygonOffset,
    setScissorTest,
    activeTexture,
    bindTexture,
    unbindTexture,
    compressedTexImage2D,
    compressedTexImage3D,
    texImage2D,
    texImage3D,
    pixelStorei,
    getParameter,
    updateUBOMapping,
    uniformBlockBinding,
    texStorage2D,
    texStorage3D,
    texSubImage2D,
    texSubImage3D,
    compressedTexSubImage2D,
    compressedTexSubImage3D,
    scissor,
    viewport,
    reset
  };
}

function fn_Bv2(arg, arg2, arg3, arg4, arg5, arg6, arg7) {
  const value = arg2.has("WEBGL_multisampled_render_to_texture") ? arg2.get("WEBGL_multisampled_render_to_texture") : null,
    value2 = typeof navigator > "u" ? !1 : /OculusBrowser/g.test(navigator.userAgent),
    value3 = new Class_Dl(),
    weakMap4 = new WeakMap(),
    set = new Set();
  let value4;
  const weakMap5 = new WeakMap(),
    set2 = new Set(),
    finalizationRegistry = new FinalizationRegistry(arg8 => set2.delete(arg8));
  let value5 = !1;
  try {
    value5 = typeof OffscreenCanvas < "u" && new OffscreenCanvas(1, 1).getContext("2d") !== null;
  } catch {}
  function fn(arg8, arg9) {
    return value5 ? new OffscreenCanvas(arg8, arg9) : fn_Ys("canvas");
  }
  function fn2(arg8, arg9, arg10) {
    let count2 = 1;
    const value9 = fn30(arg8);
    if ((value9.width > arg10 || value9.height > arg10) && (count2 = arg10 / Math.max(value9.width, value9.height)), count2 < 1) if (typeof HTMLImageElement < "u" && arg8 instanceof HTMLImageElement || typeof HTMLCanvasElement < "u" && arg8 instanceof HTMLCanvasElement || typeof ImageBitmap < "u" && arg8 instanceof ImageBitmap || typeof VideoFrame < "u" && arg8 instanceof VideoFrame) {
      const width = Math.floor(count2 * value9.width),
        height = Math.floor(count2 * value9.height);
      value4 === void 0 && (value4 = fn(width, height));
      const value10 = arg9 ? fn(width, height) : value4;
      return value10.width = width, value10.height = height, value10.getContext("2d").drawImage(arg8, 0, 0, width, height), fn_Re("WebGLRenderer: Texture has been resized from (" + value9.width + "x" + value9.height + ") to (" + width + "x" + height + ")."), value10;
    } else return "data" in arg8 && fn_Re("WebGLRenderer: Image in DataTexture is too big (" + value9.width + "x" + value9.height + ")."), arg8;
    return arg8;
  }
  function fn3(arg8) {
    return arg8.generateMipmaps;
  }
  function fn4(arg8) {
    arg.generateMipmap(arg8);
  }
  function fn5(arg8) {
    return arg8.isWebGLCubeRenderTarget ? arg.TEXTURE_CUBE_MAP : arg8.isWebGL3DRenderTarget ? arg.TEXTURE_3D : arg8.isWebGLArrayRenderTarget || arg8.isCompressedArrayTexture ? arg.TEXTURE_2D_ARRAY : arg.TEXTURE_2D;
  }
  function fn6(arg8, arg9, arg10, arg11, arg12, arg13 = !1) {
    if (arg8 !== null) {
      if (arg[arg8] !== void 0) return arg[arg8];
      fn_Re("WebGLRenderer: Attempt to use non-existing WebGL internal format '" + arg8 + "'");
    }
    let value9;
    arg11 && (value9 = arg2.get("EXT_texture_norm16"), value9 || fn_Re("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));
    let RGBA16_SNORM_EXT = arg9;
    if (arg9 === arg.RED && (arg10 === arg.FLOAT && (RGBA16_SNORM_EXT = arg.R32F), arg10 === arg.HALF_FLOAT && (RGBA16_SNORM_EXT = arg.R16F), arg10 === arg.UNSIGNED_BYTE && (RGBA16_SNORM_EXT = arg.R8), arg10 === arg.UNSIGNED_SHORT && value9 && (RGBA16_SNORM_EXT = value9.R16_EXT), arg10 === arg.SHORT && value9 && (RGBA16_SNORM_EXT = value9.R16_SNORM_EXT)), arg9 === arg.RED_INTEGER && (arg10 === arg.UNSIGNED_BYTE && (RGBA16_SNORM_EXT = arg.R8UI), arg10 === arg.UNSIGNED_SHORT && (RGBA16_SNORM_EXT = arg.R16UI), arg10 === arg.UNSIGNED_INT && (RGBA16_SNORM_EXT = arg.R32UI), arg10 === arg.BYTE && (RGBA16_SNORM_EXT = arg.R8I), arg10 === arg.SHORT && (RGBA16_SNORM_EXT = arg.R16I), arg10 === arg.INT && (RGBA16_SNORM_EXT = arg.R32I)), arg9 === arg.RG && (arg10 === arg.FLOAT && (RGBA16_SNORM_EXT = arg.RG32F), arg10 === arg.HALF_FLOAT && (RGBA16_SNORM_EXT = arg.RG16F), arg10 === arg.UNSIGNED_BYTE && (RGBA16_SNORM_EXT = arg.RG8), arg10 === arg.UNSIGNED_SHORT && value9 && (RGBA16_SNORM_EXT = value9.RG16_EXT), arg10 === arg.SHORT && value9 && (RGBA16_SNORM_EXT = value9.RG16_SNORM_EXT)), arg9 === arg.RG_INTEGER && (arg10 === arg.UNSIGNED_BYTE && (RGBA16_SNORM_EXT = arg.RG8UI), arg10 === arg.UNSIGNED_SHORT && (RGBA16_SNORM_EXT = arg.RG16UI), arg10 === arg.UNSIGNED_INT && (RGBA16_SNORM_EXT = arg.RG32UI), arg10 === arg.BYTE && (RGBA16_SNORM_EXT = arg.RG8I), arg10 === arg.SHORT && (RGBA16_SNORM_EXT = arg.RG16I), arg10 === arg.INT && (RGBA16_SNORM_EXT = arg.RG32I)), arg9 === arg.RGB_INTEGER && (arg10 === arg.UNSIGNED_BYTE && (RGBA16_SNORM_EXT = arg.RGB8UI), arg10 === arg.UNSIGNED_SHORT && (RGBA16_SNORM_EXT = arg.RGB16UI), arg10 === arg.UNSIGNED_INT && (RGBA16_SNORM_EXT = arg.RGB32UI), arg10 === arg.BYTE && (RGBA16_SNORM_EXT = arg.RGB8I), arg10 === arg.SHORT && (RGBA16_SNORM_EXT = arg.RGB16I), arg10 === arg.INT && (RGBA16_SNORM_EXT = arg.RGB32I)), arg9 === arg.RGBA_INTEGER && (arg10 === arg.UNSIGNED_BYTE && (RGBA16_SNORM_EXT = arg.RGBA8UI), arg10 === arg.UNSIGNED_SHORT && (RGBA16_SNORM_EXT = arg.RGBA16UI), arg10 === arg.UNSIGNED_INT && (RGBA16_SNORM_EXT = arg.RGBA32UI), arg10 === arg.BYTE && (RGBA16_SNORM_EXT = arg.RGBA8I), arg10 === arg.SHORT && (RGBA16_SNORM_EXT = arg.RGBA16I), arg10 === arg.INT && (RGBA16_SNORM_EXT = arg.RGBA32I)), arg9 === arg.RGB && (arg10 === arg.UNSIGNED_SHORT && value9 && (RGBA16_SNORM_EXT = value9.RGB16_EXT), arg10 === arg.SHORT && value9 && (RGBA16_SNORM_EXT = value9.RGB16_SNORM_EXT), arg10 === arg.UNSIGNED_INT_5_9_9_9_REV && (RGBA16_SNORM_EXT = arg.RGB9_E5), arg10 === arg.UNSIGNED_INT_10F_11F_11F_REV && (RGBA16_SNORM_EXT = arg.R11F_G11F_B10F)), arg9 === arg.RGBA) {
      const value10 = arg13 ? transfer : const_Se.getTransfer(arg12);
      arg10 === arg.FLOAT && (RGBA16_SNORM_EXT = arg.RGBA32F), arg10 === arg.HALF_FLOAT && (RGBA16_SNORM_EXT = arg.RGBA16F), arg10 === arg.UNSIGNED_BYTE && (RGBA16_SNORM_EXT = value10 === transfer2 ? arg.SRGB8_ALPHA8 : arg.RGBA8), arg10 === arg.UNSIGNED_SHORT && value9 && (RGBA16_SNORM_EXT = value9.RGBA16_EXT), arg10 === arg.SHORT && value9 && (RGBA16_SNORM_EXT = value9.RGBA16_SNORM_EXT), arg10 === arg.UNSIGNED_SHORT_4_4_4_4 && (RGBA16_SNORM_EXT = arg.RGBA4), arg10 === arg.UNSIGNED_SHORT_5_5_5_1 && (RGBA16_SNORM_EXT = arg.RGB5_A1);
    }
    return (RGBA16_SNORM_EXT === arg.R16F || RGBA16_SNORM_EXT === arg.R32F || RGBA16_SNORM_EXT === arg.RG16F || RGBA16_SNORM_EXT === arg.RG32F || RGBA16_SNORM_EXT === arg.RGBA16F || RGBA16_SNORM_EXT === arg.RGBA32F) && arg2.get("EXT_color_buffer_float"), RGBA16_SNORM_EXT;
  }
  function fn7(arg8, arg9) {
    let DEPTH24_STENCIL8;
    return arg8 ? arg9 === null || arg9 === const_Nn || arg9 === const_rs ? DEPTH24_STENCIL8 = arg.DEPTH24_STENCIL8 : arg9 === const_cn ? DEPTH24_STENCIL8 = arg.DEPTH32F_STENCIL8 : arg9 === const_Gs && (DEPTH24_STENCIL8 = arg.DEPTH24_STENCIL8, fn_Re("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")) : arg9 === null || arg9 === const_Nn || arg9 === const_rs ? DEPTH24_STENCIL8 = arg.DEPTH_COMPONENT24 : arg9 === const_cn ? DEPTH24_STENCIL8 = arg.DEPTH_COMPONENT32F : arg9 === const_Gs && (DEPTH24_STENCIL8 = arg.DEPTH_COMPONENT16), DEPTH24_STENCIL8;
  }
  function fn8(arg8, arg9) {
    return fn3(arg8) === !0 || arg8.isFramebufferTexture && arg8.minFilter !== magFilter && arg8.minFilter !== minFilter ? Math.log2(Math.max(arg9.width, arg9.height)) + 1 : arg8.mipmaps.length > 0 ? arg8.mipmaps.length : arg8.isCompressedTexture && Array.isArray(arg8.image) ? arg9.mipmaps.length : 1;
  }
  function fn9(arg8) {
    const weakRef = new WeakRef(arg8);
    arg4.get(arg8).__ref = weakRef, set2.add(weakRef), finalizationRegistry.register(arg8, weakRef, weakRef);
  }
  function fn10(arg8) {
    const __ref = arg4.get(arg8).__ref;
    __ref !== void 0 && (set2.delete(__ref), finalizationRegistry.unregister(__ref));
  }
  function fn11(arg8) {
    fn13(arg8.target);
  }
  function fn12(arg8) {
    fn14(arg8.target);
  }
  function fn13(arg8) {
    arg8.removeEventListener("dispose", fn11), fn10(arg8), fn15(arg8), arg8.isVideoTexture && weakMap4.delete(arg8), arg8.isHTMLTexture && set.delete(arg8);
  }
  function fn14(arg8) {
    arg8.removeEventListener("dispose", fn12), fn10(arg8), fn17(arg8);
  }
  function dispose() {
    for (const item of set2) {
      const value9 = item.deref();
      value9 !== void 0 && (value9.isRenderTarget === !0 ? fn14(value9) : fn13(value9));
    }
    set2.clear(), set.clear();
  }
  function fn15(arg8) {
    const value9 = arg4.get(arg8);
    if (value9.__webglInit === void 0) return;
    const source = arg8.source,
      value10 = weakMap5.get(source);
    if (value10) {
      const value11 = value10[value9.__cacheKey];
      value11.usedTimes--, value11.usedTimes === 0 && fn16(arg8), Object.keys(value10).length === 0 && weakMap5.delete(source);
    }
    arg4.remove(arg8);
  }
  function fn16(arg8) {
    const value9 = arg4.get(arg8);
    arg.deleteTexture(value9.__webglTexture);
    const source = arg8.source,
      value10 = weakMap5.get(source);
    delete value10[value9.__cacheKey], arg7.memory.textures--;
  }
  function fn17(arg8) {
    const value9 = arg4.get(arg8);
    value9.__depthDisposeCallback && value9.__depthDisposeCallback();
    const depthTexture = arg8.depthTexture;
    if (depthTexture && depthTexture.renderTarget === arg8 && fn13(depthTexture), arg8.isWebGLCubeRenderTarget) for (let count2 = 0; count2 < 6; count2++) {
      if (Array.isArray(value9.__webglFramebuffer[count2])) for (let count3 = 0; count3 < value9.__webglFramebuffer[count2].length; count3++) arg.deleteFramebuffer(value9.__webglFramebuffer[count2][count3]);else arg.deleteFramebuffer(value9.__webglFramebuffer[count2]);
      value9.__webglDepthbuffer && arg.deleteRenderbuffer(value9.__webglDepthbuffer[count2]);
    } else {
      if (Array.isArray(value9.__webglFramebuffer)) for (let count2 = 0; count2 < value9.__webglFramebuffer.length; count2++) arg.deleteFramebuffer(value9.__webglFramebuffer[count2]);else arg.deleteFramebuffer(value9.__webglFramebuffer);
      if (value9.__webglDepthbuffer && arg.deleteRenderbuffer(value9.__webglDepthbuffer), value9.__webglMultisampledFramebuffer && arg.deleteFramebuffer(value9.__webglMultisampledFramebuffer), value9.__webglColorRenderbuffer) for (let count2 = 0; count2 < value9.__webglColorRenderbuffer.length; count2++) value9.__webglColorRenderbuffer[count2] && arg.deleteRenderbuffer(value9.__webglColorRenderbuffer[count2]);
      value9.__webglDepthRenderbuffer && arg.deleteRenderbuffer(value9.__webglDepthRenderbuffer);
    }
    const textures = arg8.textures;
    for (let count2 = 0, length = textures.length; count2 < length; count2++) {
      const value10 = arg4.get(textures[count2]);
      value10.__webglTexture && (arg.deleteTexture(value10.__webglTexture), arg7.memory.textures--), arg4.remove(textures[count2]);
    }
    arg4.remove(arg8);
  }
  let count = 0;
  function resetTextureUnits() {
    count = 0;
  }
  function getTextureUnits() {
    return count;
  }
  function setTextureUnits(arg8) {
    count = arg8;
  }
  function allocateTextureUnit() {
    const value9 = count;
    return value9 >= arg5.maxTextures && fn_Re("WebGLTextures: Trying to use " + (value9 + 1) + " texture units while this GPU supports only " + arg5.maxTextures), count += 1, value9;
  }
  function fn18(arg8) {
    const list2 = [];
    return list2.push(arg8.wrapS), list2.push(arg8.wrapT), list2.push(arg8.wrapR || 0), list2.push(arg8.magFilter), list2.push(arg8.minFilter), list2.push(arg8.anisotropy), list2.push(arg8.internalFormat), list2.push(arg8.format), list2.push(arg8.type), list2.push(arg8.generateMipmaps), list2.push(arg8.mipmapsAutoUpdate), list2.push(arg8.premultiplyAlpha), list2.push(arg8.flipY), list2.push(arg8.unpackAlignment), list2.push(arg8.colorSpace), list2.join();
  }
  function setTexture2D(arg8, arg9) {
    const value9 = arg4.get(arg8);
    if (arg8.isVideoTexture && fn28(arg8), arg8.isRenderTargetTexture === !1 && arg8.isExternalTexture !== !0 && arg8.version > 0 && value9.__version !== arg8.version) {
      const image = arg8.image;
      if (image === null) fn_Re("WebGLRenderer: Texture marked for update but no image data found.");else if (image.complete === !1) fn_Re("WebGLRenderer: Texture marked for update but image is incomplete");else {
        fn23(value9, arg8, arg9);
        return;
      }
    } else arg8.isExternalTexture && (value9.__webglTexture = arg8.sourceTexture ? arg8.sourceTexture : null);
    arg3.bindTexture(arg.TEXTURE_2D, value9.__webglTexture, arg.TEXTURE0 + arg9);
  }
  function setTexture2DArray(arg8, arg9) {
    const value9 = arg4.get(arg8);
    if (arg8.isRenderTargetTexture === !1 && arg8.version > 0 && value9.__version !== arg8.version) {
      fn23(value9, arg8, arg9);
      return;
    } else arg8.isExternalTexture && (value9.__webglTexture = arg8.sourceTexture ? arg8.sourceTexture : null);
    arg3.bindTexture(arg.TEXTURE_2D_ARRAY, value9.__webglTexture, arg.TEXTURE0 + arg9);
  }
  function setTexture3D(arg8, arg9) {
    const value9 = arg4.get(arg8);
    if (arg8.isRenderTargetTexture === !1 && arg8.version > 0 && value9.__version !== arg8.version) {
      fn23(value9, arg8, arg9);
      return;
    }
    arg3.bindTexture(arg.TEXTURE_3D, value9.__webglTexture, arg.TEXTURE0 + arg9);
  }
  function setTextureCube(arg8, arg9) {
    const value9 = arg4.get(arg8);
    if (arg8.version > 0 && value9.__version !== arg8.version) {
      fn24(value9, arg8, arg9);
      return;
    }
    arg3.bindTexture(arg.TEXTURE_CUBE_MAP, value9.__webglTexture, arg.TEXTURE0 + arg9);
  }
  const value6 = {
      [const_ss]: arg.REPEAT,
      [wrapR]: arg.CLAMP_TO_EDGE,
      [const_Yr]: arg.MIRRORED_REPEAT
    },
    value7 = {
      [magFilter]: arg.NEAREST,
      [const_hd]: arg.NEAREST_MIPMAP_NEAREST,
      [const_Ls]: arg.NEAREST_MIPMAP_LINEAR,
      [minFilter]: arg.LINEAR,
      [const_Br]: arg.LINEAR_MIPMAP_NEAREST,
      [minFilter2]: arg.LINEAR_MIPMAP_LINEAR
    },
    value8 = {
      [const_up]: arg.NEVER,
      [const_yd]: arg.ALWAYS,
      [const_dp]: arg.LESS,
      [const_Md2]: arg.LEQUAL,
      [const_hp]: arg.EQUAL,
      [const_Sd2]: arg.GEQUAL,
      [const_fp]: arg.GREATER,
      [const_pp]: arg.NOTEQUAL
    };
  function fn19(arg8, arg9) {
    if (arg9.type === const_cn && arg2.has("OES_texture_float_linear") === !1 && (arg9.magFilter === minFilter || arg9.magFilter === const_Br || arg9.magFilter === const_Ls || arg9.magFilter === minFilter2 || arg9.minFilter === minFilter || arg9.minFilter === const_Br || arg9.minFilter === const_Ls || arg9.minFilter === minFilter2) && fn_Re("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."), arg.texParameteri(arg8, arg.TEXTURE_WRAP_S, value6[arg9.wrapS]), arg.texParameteri(arg8, arg.TEXTURE_WRAP_T, value6[arg9.wrapT]), (arg8 === arg.TEXTURE_3D || arg8 === arg.TEXTURE_2D_ARRAY) && arg.texParameteri(arg8, arg.TEXTURE_WRAP_R, value6[arg9.wrapR]), arg.texParameteri(arg8, arg.TEXTURE_MAG_FILTER, value7[arg9.magFilter]), arg.texParameteri(arg8, arg.TEXTURE_MIN_FILTER, value7[arg9.minFilter]), arg9.compareFunction && (arg.texParameteri(arg8, arg.TEXTURE_COMPARE_MODE, arg.COMPARE_REF_TO_TEXTURE), arg.texParameteri(arg8, arg.TEXTURE_COMPARE_FUNC, value8[arg9.compareFunction])), arg2.has("EXT_texture_filter_anisotropic") === !0) {
      if (arg9.magFilter === magFilter || arg9.minFilter !== const_Ls && arg9.minFilter !== minFilter2 || arg9.type === const_cn && arg2.has("OES_texture_float_linear") === !1) return;
      if (arg9.anisotropy > 1 || arg4.get(arg9).__currentAnisotropy) {
        const value9 = arg2.get("EXT_texture_filter_anisotropic");
        arg.texParameterf(arg8, value9.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(arg9.anisotropy, arg5.getMaxAnisotropy())), arg4.get(arg9).__currentAnisotropy = arg9.anisotropy;
      }
    }
  }
  function fn20(arg8, arg9) {
    let value9 = !1;
    arg8.__webglInit === void 0 && (arg8.__webglInit = !0, arg9.addEventListener("dispose", fn11), fn9(arg9));
    const source = arg9.source;
    let value10 = weakMap5.get(source);
    value10 === void 0 && (value10 = {}, weakMap5.set(source, value10));
    const __cacheKey = fn18(arg9);
    if (__cacheKey !== arg8.__cacheKey) {
      value10[__cacheKey] === void 0 && (value10[__cacheKey] = {
        texture: arg.createTexture(),
        usedTimes: 0
      }, arg7.memory.textures++, value9 = !0), value10[__cacheKey].usedTimes++;
      const value11 = value10[arg8.__cacheKey];
      value11 !== void 0 && (value10[arg8.__cacheKey].usedTimes--, value11.usedTimes === 0 && fn16(arg9)), arg8.__cacheKey = __cacheKey, arg8.__webglTexture = value10[__cacheKey].texture;
    }
    return value9;
  }
  function fn21(arg8, arg9, arg10) {
    return Math.floor(Math.floor(arg8 / arg10) / arg9);
  }
  function fn22(arg8, arg9, arg10, arg11) {
    const updateRanges = arg8.updateRanges;
    if (updateRanges.length === 0) arg3.texSubImage2D(arg.TEXTURE_2D, 0, 0, 0, arg9.width, arg9.height, arg10, arg11, arg9.data);else {
      updateRanges.sort((value9, value10) => value9.start - value10.start);
      let count2 = 0;
      for (let count3 = 1; count3 < updateRanges.length; count3++) {
        const value9 = updateRanges[count2],
          value10 = updateRanges[count3],
          value11 = value9.start + value9.count,
          value12 = fn21(value10.start, arg9.width, 4),
          value13 = fn21(value9.start, arg9.width, 4);
        value10.start <= value11 + 1 && value12 === value13 && fn21(value10.start + value10.count - 1, arg9.width, 4) === value12 ? value9.count = Math.max(value9.count, value10.start + value10.count - value9.start) : (++count2, updateRanges[count2] = value10);
      }
      updateRanges.length = count2 + 1;
      const parameter = arg3.getParameter(arg.UNPACK_ROW_LENGTH),
        parameter2 = arg3.getParameter(arg.UNPACK_SKIP_PIXELS),
        parameter3 = arg3.getParameter(arg.UNPACK_SKIP_ROWS);
      arg3.pixelStorei(arg.UNPACK_ROW_LENGTH, arg9.width);
      for (let count3 = 0, length = updateRanges.length; count3 < length; count3++) {
        const value9 = updateRanges[count3],
          value10 = Math.floor(value9.start / 4),
          value11 = Math.ceil(value9.count / 4),
          value12 = value10 % arg9.width,
          value13 = Math.floor(value10 / arg9.width),
          value14 = value11;
        arg3.pixelStorei(arg.UNPACK_SKIP_PIXELS, value12), arg3.pixelStorei(arg.UNPACK_SKIP_ROWS, value13), arg3.texSubImage2D(arg.TEXTURE_2D, 0, value12, value13, value14, 1, arg10, arg11, arg9.data);
      }
      arg8.clearUpdateRanges(), arg3.pixelStorei(arg.UNPACK_ROW_LENGTH, parameter), arg3.pixelStorei(arg.UNPACK_SKIP_PIXELS, parameter2), arg3.pixelStorei(arg.UNPACK_SKIP_ROWS, parameter3);
    }
  }
  function fn23(arg8, arg9, arg10) {
    let TEXTURE_2D = arg.TEXTURE_2D;
    (arg9.isDataArrayTexture || arg9.isCompressedArrayTexture) && (TEXTURE_2D = arg.TEXTURE_2D_ARRAY), arg9.isData3DTexture && (TEXTURE_2D = arg.TEXTURE_3D);
    const value9 = fn20(arg8, arg9),
      source = arg9.source;
    arg3.bindTexture(TEXTURE_2D, arg8.__webglTexture, arg.TEXTURE0 + arg10);
    const value10 = arg4.get(source);
    if (source.version !== value10.__version || value9 === !0) {
      if (arg3.activeTexture(arg.TEXTURE0 + arg10), !(typeof ImageBitmap < "u" && arg9.image instanceof ImageBitmap)) {
        const primaries = const_Se.getPrimaries(const_Se.workingColorSpace),
          value19 = arg9.colorSpace === const_li ? null : const_Se.getPrimaries(arg9.colorSpace),
          value20 = arg9.colorSpace === const_li || primaries === value19 ? arg.NONE : arg.BROWSER_DEFAULT_WEBGL;
        arg3.pixelStorei(arg.UNPACK_FLIP_Y_WEBGL, arg9.flipY), arg3.pixelStorei(arg.UNPACK_PREMULTIPLY_ALPHA_WEBGL, arg9.premultiplyAlpha), arg3.pixelStorei(arg.UNPACK_COLORSPACE_CONVERSION_WEBGL, value20);
      }
      arg3.pixelStorei(arg.UNPACK_ALIGNMENT, arg9.unpackAlignment);
      let value11 = fn2(arg9.image, !1, arg5.maxTextureSize);
      value11 = fn29(arg9, value11);
      const value12 = arg6.convert(arg9.format, arg9.colorSpace),
        value13 = arg6.convert(arg9.type);
      let value14 = fn6(arg9.internalFormat, value12, value13, arg9.normalized, arg9.colorSpace, arg9.isVideoTexture);
      fn19(TEXTURE_2D, arg9);
      let value15;
      const mipmaps = arg9.mipmaps,
        value16 = arg9.isVideoTexture !== !0,
        value17 = value10.__version === void 0 || value9 === !0,
        dataReady = source.dataReady,
        value18 = fn8(arg9, value11);
      if (arg9.isDepthTexture) value14 = fn7(arg9.format === const_ci, arg9.type), value17 && (value16 ? arg3.texStorage2D(arg.TEXTURE_2D, 1, value14, value11.width, value11.height) : arg3.texImage2D(arg.TEXTURE_2D, 0, value14, value11.width, value11.height, 0, value12, value13, null));else if (arg9.isDataTexture) {
        if (mipmaps.length > 0) {
          value16 && value17 && arg3.texStorage2D(arg.TEXTURE_2D, value18, value14, mipmaps[0].width, mipmaps[0].height);
          for (let count2 = 0, length = mipmaps.length; count2 < length; count2++) value15 = mipmaps[count2], value16 ? dataReady && arg3.texSubImage2D(arg.TEXTURE_2D, count2, 0, 0, value15.width, value15.height, value12, value13, value15.data) : arg3.texImage2D(arg.TEXTURE_2D, count2, value14, value15.width, value15.height, 0, value12, value13, value15.data);
          arg9.generateMipmaps = !1;
        } else value16 ? (value17 && arg3.texStorage2D(arg.TEXTURE_2D, value18, value14, value11.width, value11.height), dataReady && fn22(arg9, value11, value12, value13)) : arg3.texImage2D(arg.TEXTURE_2D, 0, value14, value11.width, value11.height, 0, value12, value13, value11.data);
      } else if (arg9.isCompressedTexture) {
        if (arg9.isCompressedArrayTexture) {
          value16 && value17 && arg3.texStorage3D(arg.TEXTURE_2D_ARRAY, value18, value14, mipmaps[0].width, mipmaps[0].height, value11.depth);
          for (let count2 = 0, length = mipmaps.length; count2 < length; count2++) if (value15 = mipmaps[count2], arg9.format !== format) {
            if (value12 !== null) {
              if (value16) {
                if (dataReady) if (arg9.layerUpdates.size > 0) {
                  const value19 = fn_lu(value15.width, value15.height, arg9.format, arg9.type);
                  for (const layerUpdate of arg9.layerUpdates) {
                    const value20 = value15.data.subarray(layerUpdate * value19 / value15.data.BYTES_PER_ELEMENT, (layerUpdate + 1) * value19 / value15.data.BYTES_PER_ELEMENT);
                    arg3.compressedTexSubImage3D(arg.TEXTURE_2D_ARRAY, count2, 0, 0, layerUpdate, value15.width, value15.height, 1, value12, value20);
                  }
                } else arg3.compressedTexSubImage3D(arg.TEXTURE_2D_ARRAY, count2, 0, 0, 0, value15.width, value15.height, value11.depth, value12, value15.data);
              } else arg3.compressedTexImage3D(arg.TEXTURE_2D_ARRAY, count2, value14, value15.width, value15.height, value11.depth, 0, value15.data, 0, 0);
            } else fn_Re("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");
          } else value16 ? dataReady && arg3.texSubImage3D(arg.TEXTURE_2D_ARRAY, count2, 0, 0, 0, value15.width, value15.height, value11.depth, value12, value13, value15.data) : arg3.texImage3D(arg.TEXTURE_2D_ARRAY, count2, value14, value15.width, value15.height, value11.depth, 0, value12, value13, value15.data);
          arg9.layerUpdates.size > 0 && arg9.clearLayerUpdates();
        } else {
          value16 && value17 && arg3.texStorage2D(arg.TEXTURE_2D, value18, value14, mipmaps[0].width, mipmaps[0].height);
          for (let count2 = 0, length = mipmaps.length; count2 < length; count2++) value15 = mipmaps[count2], arg9.format !== format ? value12 !== null ? value16 ? dataReady && arg3.compressedTexSubImage2D(arg.TEXTURE_2D, count2, 0, 0, value15.width, value15.height, value12, value15.data) : arg3.compressedTexImage2D(arg.TEXTURE_2D, count2, value14, value15.width, value15.height, 0, value15.data) : fn_Re("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()") : value16 ? dataReady && arg3.texSubImage2D(arg.TEXTURE_2D, count2, 0, 0, value15.width, value15.height, value12, value13, value15.data) : arg3.texImage2D(arg.TEXTURE_2D, count2, value14, value15.width, value15.height, 0, value12, value13, value15.data);
        }
      } else if (arg9.isDataArrayTexture) {
        if (value16) {
          if (value17 && arg3.texStorage3D(arg.TEXTURE_2D_ARRAY, value18, value14, value11.width, value11.height, value11.depth), dataReady) if (arg9.layerUpdates.size > 0) {
            const value19 = fn_lu(value11.width, value11.height, arg9.format, arg9.type);
            for (const layerUpdate of arg9.layerUpdates) {
              const value20 = value11.data.subarray(layerUpdate * value19 / value11.data.BYTES_PER_ELEMENT, (layerUpdate + 1) * value19 / value11.data.BYTES_PER_ELEMENT);
              arg3.texSubImage3D(arg.TEXTURE_2D_ARRAY, 0, 0, 0, layerUpdate, value11.width, value11.height, 1, value12, value13, value20);
            }
            arg9.clearLayerUpdates();
          } else arg3.texSubImage3D(arg.TEXTURE_2D_ARRAY, 0, 0, 0, 0, value11.width, value11.height, value11.depth, value12, value13, value11.data);
        } else arg3.texImage3D(arg.TEXTURE_2D_ARRAY, 0, value14, value11.width, value11.height, value11.depth, 0, value12, value13, value11.data);
      } else if (arg9.isData3DTexture) value16 ? (value17 && arg3.texStorage3D(arg.TEXTURE_3D, value18, value14, value11.width, value11.height, value11.depth), dataReady && arg3.texSubImage3D(arg.TEXTURE_3D, 0, 0, 0, 0, value11.width, value11.height, value11.depth, value12, value13, value11.data)) : arg3.texImage3D(arg.TEXTURE_3D, 0, value14, value11.width, value11.height, value11.depth, 0, value12, value13, value11.data);else if (arg9.isFramebufferTexture) {
        if (value17) if (value16) arg3.texStorage2D(arg.TEXTURE_2D, value18, value14, value11.width, value11.height);else {
          let width = value11.width,
            height = value11.height;
          for (let count2 = 0; count2 < value18; count2++) arg3.texImage2D(arg.TEXTURE_2D, count2, value14, width, height, 0, value12, value13, null), width >>= 1, height >>= 1;
        }
      } else if (arg9.isHTMLTexture) {
        if ("texElementImage2D" in arg) {
          const canvas = arg.canvas;
          if (canvas.hasAttribute("layoutsubtree") || canvas.setAttribute("layoutsubtree", "true"), value11.parentNode !== canvas) {
            canvas.appendChild(value11), set.add(arg9), canvas.onpaint = arg11 => {
              const changedElements = arg11.changedElements;
              for (const item of set) changedElements.includes(item.image) && (item.needsUpdate = !0);
            }, canvas.requestPaint();
            return;
          }
          if (arg.texElementImage2D.length === 3) arg.texElementImage2D(arg.TEXTURE_2D, arg.RGBA8, value11);else {
            const RGBA = arg.RGBA,
              RGBA2 = arg.RGBA,
              UNSIGNED_BYTE = arg.UNSIGNED_BYTE;
            arg.texElementImage2D(arg.TEXTURE_2D, 0, RGBA, RGBA2, UNSIGNED_BYTE, value11);
          }
          arg.texParameteri(arg.TEXTURE_2D, arg.TEXTURE_MIN_FILTER, arg.LINEAR), arg.texParameteri(arg.TEXTURE_2D, arg.TEXTURE_WRAP_S, arg.CLAMP_TO_EDGE), arg.texParameteri(arg.TEXTURE_2D, arg.TEXTURE_WRAP_T, arg.CLAMP_TO_EDGE);
        }
      } else if (mipmaps.length > 0) {
        if (value16 && value17) {
          const value19 = fn30(mipmaps[0]);
          arg3.texStorage2D(arg.TEXTURE_2D, value18, value14, value19.width, value19.height);
        }
        for (let count2 = 0, length = mipmaps.length; count2 < length; count2++) value15 = mipmaps[count2], value16 ? dataReady && arg3.texSubImage2D(arg.TEXTURE_2D, count2, 0, 0, value12, value13, value15) : arg3.texImage2D(arg.TEXTURE_2D, count2, value14, value12, value13, value15);
        arg9.generateMipmaps = !1;
      } else if (value16) {
        if (value17) {
          const value19 = fn30(value11);
          arg3.texStorage2D(arg.TEXTURE_2D, value18, value14, value19.width, value19.height);
        }
        dataReady && arg3.texSubImage2D(arg.TEXTURE_2D, 0, 0, 0, value12, value13, value11);
      } else arg3.texImage2D(arg.TEXTURE_2D, 0, value14, value12, value13, value11);
      fn3(arg9) && arg9.mipmapsAutoUpdate === !0 && fn4(TEXTURE_2D), value10.__version = source.version, arg9.onUpdate && arg9.onUpdate(arg9);
    }
    arg8.__version = arg9.version;
  }
  function fn24(arg8, arg9, arg10) {
    if (arg9.image.length !== 6) return;
    const value9 = fn20(arg8, arg9),
      source = arg9.source;
    arg3.bindTexture(arg.TEXTURE_CUBE_MAP, arg8.__webglTexture, arg.TEXTURE0 + arg10);
    const value10 = arg4.get(source);
    if (source.version !== value10.__version || value9 === !0) {
      arg3.activeTexture(arg.TEXTURE0 + arg10);
      const primaries = const_Se.getPrimaries(const_Se.workingColorSpace),
        value11 = arg9.colorSpace === const_li ? null : const_Se.getPrimaries(arg9.colorSpace),
        value12 = arg9.colorSpace === const_li || primaries === value11 ? arg.NONE : arg.BROWSER_DEFAULT_WEBGL;
      arg3.pixelStorei(arg.UNPACK_FLIP_Y_WEBGL, arg9.flipY), arg3.pixelStorei(arg.UNPACK_PREMULTIPLY_ALPHA_WEBGL, arg9.premultiplyAlpha), arg3.pixelStorei(arg.UNPACK_ALIGNMENT, arg9.unpackAlignment), arg3.pixelStorei(arg.UNPACK_COLORSPACE_CONVERSION_WEBGL, value12);
      const isCompressedTexture = arg9.isCompressedTexture || arg9.image[0].isCompressedTexture,
        value13 = arg9.image[0] && arg9.image[0].isDataTexture,
        list2 = [];
      for (let count2 = 0; count2 < 6; count2++) !isCompressedTexture && !value13 ? list2[count2] = fn2(arg9.image[count2], !0, arg5.maxCubemapSize) : list2[count2] = value13 ? arg9.image[count2].image : arg9.image[count2], list2[count2] = fn29(arg9, list2[count2]);
      const value14 = list2[0],
        value15 = arg6.convert(arg9.format, arg9.colorSpace),
        value16 = arg6.convert(arg9.type);
      let value17 = fn6(arg9.internalFormat, value15, value16, arg9.normalized, arg9.colorSpace);
      const value18 = arg9.isVideoTexture !== !0,
        value19 = value10.__version === void 0 || value9 === !0,
        dataReady = source.dataReady;
      let value20 = fn8(arg9, value14);
      fn19(arg.TEXTURE_CUBE_MAP, arg9);
      let mipmaps;
      if (arg9.isDepthTexture) {
        if (value17 = fn7(arg9.format === const_ci, arg9.type), value19) if (value18) arg3.texStorage2D(arg.TEXTURE_CUBE_MAP, 1, value17, value14.width, value14.height);else for (let count2 = 0; count2 < 6; count2++) arg3.texImage2D(arg.TEXTURE_CUBE_MAP_POSITIVE_X + count2, 0, value17, value14.width, value14.height, 0, value15, value16, null);
      } else if (isCompressedTexture) {
        value18 && value19 && arg3.texStorage2D(arg.TEXTURE_CUBE_MAP, value20, value17, value14.width, value14.height);
        for (let count2 = 0; count2 < 6; count2++) {
          mipmaps = list2[count2].mipmaps;
          for (let count3 = 0; count3 < mipmaps.length; count3++) {
            const value21 = mipmaps[count3];
            arg9.format !== format ? value15 !== null ? value18 ? dataReady && arg3.compressedTexSubImage2D(arg.TEXTURE_CUBE_MAP_POSITIVE_X + count2, count3, 0, 0, value21.width, value21.height, value15, value21.data) : arg3.compressedTexImage2D(arg.TEXTURE_CUBE_MAP_POSITIVE_X + count2, count3, value17, value21.width, value21.height, 0, value21.data) : fn_Re("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()") : value18 ? dataReady && arg3.texSubImage2D(arg.TEXTURE_CUBE_MAP_POSITIVE_X + count2, count3, 0, 0, value21.width, value21.height, value15, value16, value21.data) : arg3.texImage2D(arg.TEXTURE_CUBE_MAP_POSITIVE_X + count2, count3, value17, value21.width, value21.height, 0, value15, value16, value21.data);
          }
        }
      } else {
        if (mipmaps = arg9.mipmaps, value18 && value19) {
          mipmaps.length > 0 && value20++;
          const value21 = fn30(list2[0]);
          arg3.texStorage2D(arg.TEXTURE_CUBE_MAP, value20, value17, value21.width, value21.height);
        }
        for (let count2 = 0; count2 < 6; count2++) if (value13) {
          value18 ? dataReady && arg3.texSubImage2D(arg.TEXTURE_CUBE_MAP_POSITIVE_X + count2, 0, 0, 0, list2[count2].width, list2[count2].height, value15, value16, list2[count2].data) : arg3.texImage2D(arg.TEXTURE_CUBE_MAP_POSITIVE_X + count2, 0, value17, list2[count2].width, list2[count2].height, 0, value15, value16, list2[count2].data);
          for (let count3 = 0; count3 < mipmaps.length; count3++) {
            const image = mipmaps[count3].image[count2].image;
            value18 ? dataReady && arg3.texSubImage2D(arg.TEXTURE_CUBE_MAP_POSITIVE_X + count2, count3 + 1, 0, 0, image.width, image.height, value15, value16, image.data) : arg3.texImage2D(arg.TEXTURE_CUBE_MAP_POSITIVE_X + count2, count3 + 1, value17, image.width, image.height, 0, value15, value16, image.data);
          }
        } else {
          value18 ? dataReady && arg3.texSubImage2D(arg.TEXTURE_CUBE_MAP_POSITIVE_X + count2, 0, 0, 0, value15, value16, list2[count2]) : arg3.texImage2D(arg.TEXTURE_CUBE_MAP_POSITIVE_X + count2, 0, value17, value15, value16, list2[count2]);
          for (let count3 = 0; count3 < mipmaps.length; count3++) {
            const value21 = mipmaps[count3];
            value18 ? dataReady && arg3.texSubImage2D(arg.TEXTURE_CUBE_MAP_POSITIVE_X + count2, count3 + 1, 0, 0, value15, value16, value21.image[count2]) : arg3.texImage2D(arg.TEXTURE_CUBE_MAP_POSITIVE_X + count2, count3 + 1, value17, value15, value16, value21.image[count2]);
          }
        }
      }
      fn3(arg9) && arg9.mipmapsAutoUpdate === !0 && fn4(arg.TEXTURE_CUBE_MAP), value10.__version = source.version, arg9.onUpdate && arg9.onUpdate(arg9);
    }
    arg8.__version = arg9.version;
  }
  function setupFrameBufferTexture(arg8, __renderTarget, arg9, arg10, arg11, arg12) {
    const value9 = arg6.convert(arg9.format, arg9.colorSpace),
      value10 = arg6.convert(arg9.type),
      value11 = fn6(arg9.internalFormat, value9, value10, arg9.normalized, arg9.colorSpace),
      value12 = arg4.get(__renderTarget),
      value13 = arg4.get(arg9);
    if (value13.__renderTarget = __renderTarget, !value12.__hasExternalTextures) {
      const value14 = Math.max(1, __renderTarget.width >> arg12),
        value15 = Math.max(1, __renderTarget.height >> arg12);
      arg11 === arg.TEXTURE_3D || arg11 === arg.TEXTURE_2D_ARRAY ? arg3.texImage3D(arg11, arg12, value11, value14, value15, __renderTarget.depth, 0, value9, value10, null) : arg3.texImage2D(arg11, arg12, value11, value14, value15, 0, value9, value10, null);
    }
    arg3.bindFramebuffer(arg.FRAMEBUFFER, arg8), useMultisampledRTT(__renderTarget) ? value.framebufferTexture2DMultisampleEXT(arg.FRAMEBUFFER, arg10, arg11, value13.__webglTexture, 0, fn27(__renderTarget)) : (arg11 === arg.TEXTURE_2D || arg11 >= arg.TEXTURE_CUBE_MAP_POSITIVE_X && arg11 <= arg.TEXTURE_CUBE_MAP_NEGATIVE_Z) && arg.framebufferTexture2D(arg.FRAMEBUFFER, arg10, arg11, value13.__webglTexture, arg12), arg3.bindFramebuffer(arg.FRAMEBUFFER, null);
  }
  function fn25(arg8, arg9, arg10) {
    if (arg.bindRenderbuffer(arg.RENDERBUFFER, arg8), arg9.depthBuffer) {
      const depthTexture = arg9.depthTexture,
        value9 = depthTexture && depthTexture.isDepthTexture ? depthTexture.type : null,
        value10 = fn7(arg9.stencilBuffer, value9),
        value11 = arg9.stencilBuffer ? arg.DEPTH_STENCIL_ATTACHMENT : arg.DEPTH_ATTACHMENT;
      useMultisampledRTT(arg9) ? value.renderbufferStorageMultisampleEXT(arg.RENDERBUFFER, fn27(arg9), value10, arg9.width, arg9.height) : arg10 ? arg.renderbufferStorageMultisample(arg.RENDERBUFFER, fn27(arg9), value10, arg9.width, arg9.height) : arg.renderbufferStorage(arg.RENDERBUFFER, value10, arg9.width, arg9.height), arg.framebufferRenderbuffer(arg.FRAMEBUFFER, value11, arg.RENDERBUFFER, arg8);
    } else {
      const textures = arg9.textures;
      for (let count2 = 0; count2 < textures.length; count2++) {
        const value9 = textures[count2],
          value10 = arg6.convert(value9.format, value9.colorSpace),
          value11 = arg6.convert(value9.type),
          value12 = fn6(value9.internalFormat, value10, value11, value9.normalized, value9.colorSpace);
        useMultisampledRTT(arg9) ? value.renderbufferStorageMultisampleEXT(arg.RENDERBUFFER, fn27(arg9), value12, arg9.width, arg9.height) : arg10 ? arg.renderbufferStorageMultisample(arg.RENDERBUFFER, fn27(arg9), value12, arg9.width, arg9.height) : arg.renderbufferStorage(arg.RENDERBUFFER, value12, arg9.width, arg9.height);
      }
    }
    arg.bindRenderbuffer(arg.RENDERBUFFER, null);
  }
  function fn26(arg8, __renderTarget, arg9) {
    const value9 = __renderTarget.isWebGLCubeRenderTarget === !0;
    if (arg3.bindFramebuffer(arg.FRAMEBUFFER, arg8), !(__renderTarget.depthTexture && __renderTarget.depthTexture.isDepthTexture)) throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");
    const value10 = arg4.get(__renderTarget.depthTexture);
    value10.__renderTarget = __renderTarget;
    const value11 = value9 ? __renderTarget.depthTexture.image[0] : __renderTarget.depthTexture.image;
    (!value10.__webglTexture || value11.width !== __renderTarget.width || value11.height !== __renderTarget.height) && (value11.width = __renderTarget.width, value11.height = __renderTarget.height, __renderTarget.depthTexture.needsUpdate = !0), value9 ? setTextureCube(__renderTarget.depthTexture, 0) : setTexture2D(__renderTarget.depthTexture, 0);
    const __webglTexture = value10.__webglTexture,
      value12 = fn27(__renderTarget),
      value13 = value9 ? arg.TEXTURE_CUBE_MAP_POSITIVE_X + arg9 : arg.TEXTURE_2D,
      value14 = __renderTarget.depthTexture.format === const_ci ? arg.DEPTH_STENCIL_ATTACHMENT : arg.DEPTH_ATTACHMENT;
    if (__renderTarget.depthTexture.format === format2) useMultisampledRTT(__renderTarget) ? value.framebufferTexture2DMultisampleEXT(arg.FRAMEBUFFER, value14, value13, __webglTexture, 0, value12) : arg.framebufferTexture2D(arg.FRAMEBUFFER, value14, value13, __webglTexture, 0);else if (__renderTarget.depthTexture.format === const_ci) useMultisampledRTT(__renderTarget) ? value.framebufferTexture2DMultisampleEXT(arg.FRAMEBUFFER, value14, value13, __webglTexture, 0, value12) : arg.framebufferTexture2D(arg.FRAMEBUFFER, value14, value13, __webglTexture, 0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.");
  }
  function setupDepthRenderbuffer(arg8) {
    const value9 = arg4.get(arg8),
      value10 = arg8.isWebGLCubeRenderTarget === !0;
    if (value9.__boundDepthTexture !== arg8.depthTexture) {
      const depthTexture = arg8.depthTexture;
      if (value9.__depthDisposeCallback && value9.__depthDisposeCallback(), depthTexture) {
        const __depthDisposeCallback = () => {
          delete value9.__boundDepthTexture, delete value9.__depthDisposeCallback, depthTexture.removeEventListener("dispose", __depthDisposeCallback);
        };
        depthTexture.addEventListener("dispose", __depthDisposeCallback), value9.__depthDisposeCallback = __depthDisposeCallback;
      }
      value9.__boundDepthTexture = depthTexture;
    }
    if (arg8.depthTexture && !value9.__autoAllocateDepthBuffer) {
      if (value10) for (let count2 = 0; count2 < 6; count2++) fn26(value9.__webglFramebuffer[count2], arg8, count2);else arg8.texture.mipmaps.length > 0 ? fn26(value9.__webglFramebuffer[0], arg8, 0) : fn26(value9.__webglFramebuffer, arg8, 0);
    } else if (value10) {
      value9.__webglDepthbuffer = [];
      for (let count2 = 0; count2 < 6; count2++) if (arg3.bindFramebuffer(arg.FRAMEBUFFER, value9.__webglFramebuffer[count2]), value9.__webglDepthbuffer[count2] === void 0) value9.__webglDepthbuffer[count2] = arg.createRenderbuffer(), fn25(value9.__webglDepthbuffer[count2], arg8, !1);else {
        const value11 = arg8.stencilBuffer ? arg.DEPTH_STENCIL_ATTACHMENT : arg.DEPTH_ATTACHMENT,
          value12 = value9.__webglDepthbuffer[count2];
        arg.bindRenderbuffer(arg.RENDERBUFFER, value12), arg.framebufferRenderbuffer(arg.FRAMEBUFFER, value11, arg.RENDERBUFFER, value12);
      }
    } else if (arg8.texture.mipmaps.length > 0 ? arg3.bindFramebuffer(arg.FRAMEBUFFER, value9.__webglFramebuffer[0]) : arg3.bindFramebuffer(arg.FRAMEBUFFER, value9.__webglFramebuffer), value9.__webglDepthbuffer === void 0) value9.__webglDepthbuffer = arg.createRenderbuffer(), fn25(value9.__webglDepthbuffer, arg8, !1);else {
      const value11 = arg8.stencilBuffer ? arg.DEPTH_STENCIL_ATTACHMENT : arg.DEPTH_ATTACHMENT,
        __webglDepthbuffer = value9.__webglDepthbuffer;
      arg.bindRenderbuffer(arg.RENDERBUFFER, __webglDepthbuffer), arg.framebufferRenderbuffer(arg.FRAMEBUFFER, value11, arg.RENDERBUFFER, __webglDepthbuffer);
    }
    arg3.bindFramebuffer(arg.FRAMEBUFFER, null);
  }
  function rebindTextures(arg8, arg9, arg10) {
    const value9 = arg4.get(arg8);
    arg9 !== void 0 && setupFrameBufferTexture(value9.__webglFramebuffer, arg8, arg8.texture, arg.COLOR_ATTACHMENT0, arg.TEXTURE_2D, 0), arg10 !== void 0 && setupDepthRenderbuffer(arg8);
  }
  function setupRenderTarget(arg8) {
    const texture = arg8.texture,
      value9 = arg4.get(arg8),
      value10 = arg4.get(texture);
    arg8.addEventListener("dispose", fn12), fn9(arg8);
    const textures = arg8.textures,
      value11 = arg8.isWebGLCubeRenderTarget === !0,
      value12 = textures.length > 1;
    if (value12 || (value10.__webglTexture === void 0 && (value10.__webglTexture = arg.createTexture()), value10.__version = texture.version, arg7.memory.textures++), value11) {
      value9.__webglFramebuffer = [];
      for (let count2 = 0; count2 < 6; count2++) if (texture.mipmaps.length > 0) {
        value9.__webglFramebuffer[count2] = [];
        for (let count3 = 0; count3 < texture.mipmaps.length; count3++) value9.__webglFramebuffer[count2][count3] = arg.createFramebuffer();
      } else value9.__webglFramebuffer[count2] = arg.createFramebuffer();
    } else {
      if (texture.mipmaps.length > 0) {
        value9.__webglFramebuffer = [];
        for (let count2 = 0; count2 < texture.mipmaps.length; count2++) value9.__webglFramebuffer[count2] = arg.createFramebuffer();
      } else value9.__webglFramebuffer = arg.createFramebuffer();
      if (value12) for (let count2 = 0, length = textures.length; count2 < length; count2++) {
        const value13 = arg4.get(textures[count2]);
        value13.__webglTexture === void 0 && (value13.__webglTexture = arg.createTexture(), arg7.memory.textures++);
      }
      if (arg8.samples > 0 && useMultisampledRTT(arg8) === !1) {
        value9.__webglMultisampledFramebuffer = arg.createFramebuffer(), value9.__webglColorRenderbuffer = [], arg3.bindFramebuffer(arg.FRAMEBUFFER, value9.__webglMultisampledFramebuffer);
        for (let count2 = 0; count2 < textures.length; count2++) {
          const value13 = textures[count2];
          value9.__webglColorRenderbuffer[count2] = arg.createRenderbuffer(), arg.bindRenderbuffer(arg.RENDERBUFFER, value9.__webglColorRenderbuffer[count2]);
          const value14 = arg6.convert(value13.format, value13.colorSpace),
            value15 = arg6.convert(value13.type),
            value16 = fn6(value13.internalFormat, value14, value15, value13.normalized, value13.colorSpace, arg8.isXRRenderTarget === !0),
            value17 = fn27(arg8);
          arg.renderbufferStorageMultisample(arg.RENDERBUFFER, value17, value16, arg8.width, arg8.height), arg.framebufferRenderbuffer(arg.FRAMEBUFFER, arg.COLOR_ATTACHMENT0 + count2, arg.RENDERBUFFER, value9.__webglColorRenderbuffer[count2]);
        }
        arg.bindRenderbuffer(arg.RENDERBUFFER, null), arg8.depthBuffer && (value9.__webglDepthRenderbuffer = arg.createRenderbuffer(), fn25(value9.__webglDepthRenderbuffer, arg8, !0)), arg3.bindFramebuffer(arg.FRAMEBUFFER, null);
      }
    }
    if (value11) {
      arg3.bindTexture(arg.TEXTURE_CUBE_MAP, value10.__webglTexture), fn19(arg.TEXTURE_CUBE_MAP, texture);
      for (let count2 = 0; count2 < 6; count2++) if (texture.mipmaps.length > 0) for (let count3 = 0; count3 < texture.mipmaps.length; count3++) setupFrameBufferTexture(value9.__webglFramebuffer[count2][count3], arg8, texture, arg.COLOR_ATTACHMENT0, arg.TEXTURE_CUBE_MAP_POSITIVE_X + count2, count3);else setupFrameBufferTexture(value9.__webglFramebuffer[count2], arg8, texture, arg.COLOR_ATTACHMENT0, arg.TEXTURE_CUBE_MAP_POSITIVE_X + count2, 0);
      fn3(texture) ? fn4(arg.TEXTURE_CUBE_MAP) : texture.mipmaps.length > 0 && arg.texParameteri(arg.TEXTURE_CUBE_MAP, arg.TEXTURE_MAX_LEVEL, texture.mipmaps.length - 1), arg3.unbindTexture();
    } else if (value12) {
      for (let count2 = 0, length = textures.length; count2 < length; count2++) {
        const value13 = textures[count2],
          value14 = arg4.get(value13);
        let TEXTURE_2D = arg.TEXTURE_2D;
        (arg8.isWebGL3DRenderTarget || arg8.isWebGLArrayRenderTarget) && (TEXTURE_2D = arg8.isWebGL3DRenderTarget ? arg.TEXTURE_3D : arg.TEXTURE_2D_ARRAY), arg3.bindTexture(TEXTURE_2D, value14.__webglTexture), fn19(TEXTURE_2D, value13), setupFrameBufferTexture(value9.__webglFramebuffer, arg8, value13, arg.COLOR_ATTACHMENT0 + count2, TEXTURE_2D, 0), fn3(value13) && fn4(TEXTURE_2D);
      }
      arg3.unbindTexture();
    } else {
      let TEXTURE_2D = arg.TEXTURE_2D;
      if ((arg8.isWebGL3DRenderTarget || arg8.isWebGLArrayRenderTarget) && (TEXTURE_2D = arg8.isWebGL3DRenderTarget ? arg.TEXTURE_3D : arg.TEXTURE_2D_ARRAY), arg3.bindTexture(TEXTURE_2D, value10.__webglTexture), fn19(TEXTURE_2D, texture), texture.mipmaps.length > 0) for (let count2 = 0; count2 < texture.mipmaps.length; count2++) setupFrameBufferTexture(value9.__webglFramebuffer[count2], arg8, texture, arg.COLOR_ATTACHMENT0, TEXTURE_2D, count2);else setupFrameBufferTexture(value9.__webglFramebuffer, arg8, texture, arg.COLOR_ATTACHMENT0, TEXTURE_2D, 0);
      fn3(texture) ? fn4(TEXTURE_2D) : texture.mipmaps.length > 0 && arg.texParameteri(TEXTURE_2D, arg.TEXTURE_MAX_LEVEL, texture.mipmaps.length - 1), arg3.unbindTexture();
    }
    arg8.depthBuffer && setupDepthRenderbuffer(arg8);
  }
  function updateRenderTargetMipmap(arg8) {
    const textures = arg8.textures;
    for (let count2 = 0, length = textures.length; count2 < length; count2++) {
      const value9 = textures[count2];
      if (fn3(value9) && value9.mipmapsAutoUpdate === !0) {
        const value10 = fn5(arg8),
          __webglTexture = arg4.get(value9).__webglTexture;
        arg3.bindTexture(value10, __webglTexture), fn4(value10), arg3.unbindTexture();
      }
    }
  }
  const list = [];
  function updateMultisampleRenderTarget(arg8) {
    if (arg8.samples > 0) {
      if (useMultisampledRTT(arg8) === !1) {
        const textures = arg8.textures,
          width = arg8.width,
          height = arg8.height;
        let COLOR_BUFFER_BIT = arg.COLOR_BUFFER_BIT;
        const value9 = arg8.stencilBuffer ? arg.DEPTH_STENCIL_ATTACHMENT : arg.DEPTH_ATTACHMENT,
          value10 = arg4.get(arg8),
          value11 = textures.length > 1;
        if (value11) for (let count2 = 0; count2 < textures.length; count2++) arg3.bindFramebuffer(arg.FRAMEBUFFER, value10.__webglMultisampledFramebuffer), arg.framebufferRenderbuffer(arg.FRAMEBUFFER, arg.COLOR_ATTACHMENT0 + count2, arg.RENDERBUFFER, null), arg3.bindFramebuffer(arg.FRAMEBUFFER, value10.__webglFramebuffer), arg.framebufferTexture2D(arg.DRAW_FRAMEBUFFER, arg.COLOR_ATTACHMENT0 + count2, arg.TEXTURE_2D, null, 0);
        arg3.bindFramebuffer(arg.READ_FRAMEBUFFER, value10.__webglMultisampledFramebuffer), arg8.texture.mipmaps.length > 0 ? arg3.bindFramebuffer(arg.DRAW_FRAMEBUFFER, value10.__webglFramebuffer[0]) : arg3.bindFramebuffer(arg.DRAW_FRAMEBUFFER, value10.__webglFramebuffer);
        for (let count2 = 0; count2 < textures.length; count2++) {
          if (arg8.resolveDepthBuffer && (arg8.depthBuffer && (COLOR_BUFFER_BIT |= arg.DEPTH_BUFFER_BIT), arg8.stencilBuffer && arg8.resolveStencilBuffer && (COLOR_BUFFER_BIT |= arg.STENCIL_BUFFER_BIT)), value11) {
            arg.framebufferRenderbuffer(arg.READ_FRAMEBUFFER, arg.COLOR_ATTACHMENT0, arg.RENDERBUFFER, value10.__webglColorRenderbuffer[count2]);
            const __webglTexture = arg4.get(textures[count2]).__webglTexture;
            arg.framebufferTexture2D(arg.DRAW_FRAMEBUFFER, arg.COLOR_ATTACHMENT0, arg.TEXTURE_2D, __webglTexture, 0);
          }
          arg.blitFramebuffer(0, 0, width, height, 0, 0, width, height, COLOR_BUFFER_BIT, arg.NEAREST), value2 === !0 && (list.length = 0, list.push(arg.COLOR_ATTACHMENT0 + count2), arg8.depthBuffer && arg8.storeMultisampledDepthBuffer === !1 && list.push(value9), arg.invalidateFramebuffer(arg.READ_FRAMEBUFFER, list));
        }
        if (arg3.bindFramebuffer(arg.READ_FRAMEBUFFER, null), arg3.bindFramebuffer(arg.DRAW_FRAMEBUFFER, null), value11) for (let count2 = 0; count2 < textures.length; count2++) {
          arg3.bindFramebuffer(arg.FRAMEBUFFER, value10.__webglMultisampledFramebuffer), arg.framebufferRenderbuffer(arg.FRAMEBUFFER, arg.COLOR_ATTACHMENT0 + count2, arg.RENDERBUFFER, value10.__webglColorRenderbuffer[count2]);
          const __webglTexture = arg4.get(textures[count2]).__webglTexture;
          arg3.bindFramebuffer(arg.FRAMEBUFFER, value10.__webglFramebuffer), arg.framebufferTexture2D(arg.DRAW_FRAMEBUFFER, arg.COLOR_ATTACHMENT0 + count2, arg.TEXTURE_2D, __webglTexture, 0);
        }
        arg3.bindFramebuffer(arg.DRAW_FRAMEBUFFER, value10.__webglMultisampledFramebuffer);
      } else if (arg8.depthBuffer && arg8.storeMultisampledDepthBuffer === !1 && value2) {
        const value9 = arg8.stencilBuffer ? arg.DEPTH_STENCIL_ATTACHMENT : arg.DEPTH_ATTACHMENT;
        arg.invalidateFramebuffer(arg.DRAW_FRAMEBUFFER, [value9]);
      }
    }
  }
  function fn27(arg8) {
    return Math.min(arg5.maxSamples, arg8.samples);
  }
  function useMultisampledRTT(arg8) {
    const value9 = arg4.get(arg8);
    return arg8.samples > 0 && arg2.has("WEBGL_multisampled_render_to_texture") === !0 && value9.__useRenderToTexture !== !1;
  }
  function fn28(arg8) {
    const frame = arg7.render.frame;
    weakMap4.get(arg8) !== frame && (weakMap4.set(arg8, frame), arg8.update());
  }
  function fn29(arg8, arg9) {
    const colorSpace = arg8.colorSpace,
      format4 = arg8.format,
      type2 = arg8.type;
    return arg8.isCompressedTexture === !0 || arg8.isVideoTexture === !0 || colorSpace !== workingColorSpace && colorSpace !== const_li && (const_Se.getTransfer(colorSpace) === transfer2 ? (format4 !== format || type2 !== const_jt) && fn_Re("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.") : fn_Ne("WebGLTextures: Unsupported texture color space:", colorSpace)), arg9;
  }
  function fn30(arg8) {
    return typeof HTMLImageElement < "u" && arg8 instanceof HTMLImageElement ? (value3.width = arg8.naturalWidth || arg8.width, value3.height = arg8.naturalHeight || arg8.height) : typeof VideoFrame < "u" && arg8 instanceof VideoFrame ? (value3.width = arg8.displayWidth, value3.height = arg8.displayHeight) : (value3.width = arg8.width, value3.height = arg8.height), value3;
  }
  this.allocateTextureUnit = allocateTextureUnit, this.resetTextureUnits = resetTextureUnits, this.getTextureUnits = getTextureUnits, this.setTextureUnits = setTextureUnits, this.setTexture2D = setTexture2D, this.setTexture2DArray = setTexture2DArray, this.setTexture3D = setTexture3D, this.setTextureCube = setTextureCube, this.rebindTextures = rebindTextures, this.setupRenderTarget = setupRenderTarget, this.updateRenderTargetMipmap = updateRenderTargetMipmap, this.updateMultisampleRenderTarget = updateMultisampleRenderTarget, this.setupDepthRenderbuffer = setupDepthRenderbuffer, this.setupFrameBufferTexture = setupFrameBufferTexture, this.useMultisampledRTT = useMultisampledRTT, this.dispose = dispose;
}

function fn_kv(arg, arg2) {
  function convert(arg3, arg4 = const_li) {
    let value;
    const transfer3 = const_Se.getTransfer(arg4);
    if (arg3 === const_jt) return arg.UNSIGNED_BYTE;
    if (arg3 === const_dl) return arg.UNSIGNED_SHORT_4_4_4_4;
    if (arg3 === const_hl) return arg.UNSIGNED_SHORT_5_5_5_1;
    if (arg3 === const_md) return arg.UNSIGNED_INT_5_9_9_9_REV;
    if (arg3 === const_gd) return arg.UNSIGNED_INT_10F_11F_11F_REV;
    if (arg3 === const_fd) return arg.BYTE;
    if (arg3 === const_pd) return arg.SHORT;
    if (arg3 === const_Gs) return arg.UNSIGNED_SHORT;
    if (arg3 === const_ul) return arg.INT;
    if (arg3 === const_Nn) return arg.UNSIGNED_INT;
    if (arg3 === const_cn) return arg.FLOAT;
    if (arg3 === type) return arg.HALF_FLOAT;
    if (arg3 === const__d) return arg.ALPHA;
    if (arg3 === const_xd) return arg.RGB;
    if (arg3 === format) return arg.RGBA;
    if (arg3 === format2) return arg.DEPTH_COMPONENT;
    if (arg3 === const_ci) return arg.DEPTH_STENCIL;
    if (arg3 === const_fl) return arg.RED;
    if (arg3 === const_pl) return arg.RED_INTEGER;
    if (arg3 === format3) return arg.RG;
    if (arg3 === const_ml) return arg.RG_INTEGER;
    if (arg3 === const_gl) return arg.RGBA_INTEGER;
    if (arg3 === const_kr || arg3 === const_zr || arg3 === const_Hr || arg3 === const_Gr) if (transfer3 === transfer2) {
      if (value = arg2.get("WEBGL_compressed_texture_s3tc_srgb"), value !== null) {
        if (arg3 === const_kr) return value.COMPRESSED_SRGB_S3TC_DXT1_EXT;
        if (arg3 === const_zr) return value.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;
        if (arg3 === const_Hr) return value.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;
        if (arg3 === const_Gr) return value.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT;
      } else return null;
    } else if (value = arg2.get("WEBGL_compressed_texture_s3tc"), value !== null) {
      if (arg3 === const_kr) return value.COMPRESSED_RGB_S3TC_DXT1_EXT;
      if (arg3 === const_zr) return value.COMPRESSED_RGBA_S3TC_DXT1_EXT;
      if (arg3 === const_Hr) return value.COMPRESSED_RGBA_S3TC_DXT3_EXT;
      if (arg3 === const_Gr) return value.COMPRESSED_RGBA_S3TC_DXT5_EXT;
    } else return null;
    if (arg3 === const_mo || arg3 === const_go || arg3 === const__o || arg3 === const_xo) if (value = arg2.get("WEBGL_compressed_texture_pvrtc"), value !== null) {
      if (arg3 === const_mo) return value.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;
      if (arg3 === const_go) return value.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;
      if (arg3 === const__o) return value.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;
      if (arg3 === const_xo) return value.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG;
    } else return null;
    if (arg3 === const_vo || arg3 === const_Mo2 || arg3 === const_So || arg3 === const_yo || arg3 === const_bo || arg3 === const_qr || arg3 === const_Eo) if (value = arg2.get("WEBGL_compressed_texture_etc"), value !== null) {
      if (arg3 === const_vo || arg3 === const_Mo2) return transfer3 === transfer2 ? value.COMPRESSED_SRGB8_ETC2 : value.COMPRESSED_RGB8_ETC2;
      if (arg3 === const_So) return transfer3 === transfer2 ? value.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC : value.COMPRESSED_RGBA8_ETC2_EAC;
      if (arg3 === const_yo) return value.COMPRESSED_R11_EAC;
      if (arg3 === const_bo) return value.COMPRESSED_SIGNED_R11_EAC;
      if (arg3 === const_qr) return value.COMPRESSED_RG11_EAC;
      if (arg3 === const_Eo) return value.COMPRESSED_SIGNED_RG11_EAC;
    } else return null;
    if (arg3 === const_To || arg3 === const_Ao || arg3 === const_wo || arg3 === const_Ro || arg3 === const_Co2 || arg3 === const_Po2 || arg3 === const_Lo2 || arg3 === const_Io || arg3 === const_No || arg3 === const_Do || arg3 === const_Uo2 || arg3 === const_Fo2 || arg3 === const_Oo2 || arg3 === const_Bo2) if (value = arg2.get("WEBGL_compressed_texture_astc"), value !== null) {
      if (arg3 === const_To) return transfer3 === transfer2 ? value.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR : value.COMPRESSED_RGBA_ASTC_4x4_KHR;
      if (arg3 === const_Ao) return transfer3 === transfer2 ? value.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR : value.COMPRESSED_RGBA_ASTC_5x4_KHR;
      if (arg3 === const_wo) return transfer3 === transfer2 ? value.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR : value.COMPRESSED_RGBA_ASTC_5x5_KHR;
      if (arg3 === const_Ro) return transfer3 === transfer2 ? value.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR : value.COMPRESSED_RGBA_ASTC_6x5_KHR;
      if (arg3 === const_Co2) return transfer3 === transfer2 ? value.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR : value.COMPRESSED_RGBA_ASTC_6x6_KHR;
      if (arg3 === const_Po2) return transfer3 === transfer2 ? value.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR : value.COMPRESSED_RGBA_ASTC_8x5_KHR;
      if (arg3 === const_Lo2) return transfer3 === transfer2 ? value.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR : value.COMPRESSED_RGBA_ASTC_8x6_KHR;
      if (arg3 === const_Io) return transfer3 === transfer2 ? value.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR : value.COMPRESSED_RGBA_ASTC_8x8_KHR;
      if (arg3 === const_No) return transfer3 === transfer2 ? value.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR : value.COMPRESSED_RGBA_ASTC_10x5_KHR;
      if (arg3 === const_Do) return transfer3 === transfer2 ? value.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR : value.COMPRESSED_RGBA_ASTC_10x6_KHR;
      if (arg3 === const_Uo2) return transfer3 === transfer2 ? value.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR : value.COMPRESSED_RGBA_ASTC_10x8_KHR;
      if (arg3 === const_Fo2) return transfer3 === transfer2 ? value.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR : value.COMPRESSED_RGBA_ASTC_10x10_KHR;
      if (arg3 === const_Oo2) return transfer3 === transfer2 ? value.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR : value.COMPRESSED_RGBA_ASTC_12x10_KHR;
      if (arg3 === const_Bo2) return transfer3 === transfer2 ? value.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR : value.COMPRESSED_RGBA_ASTC_12x12_KHR;
    } else return null;
    if (arg3 === const_ko || arg3 === const_zo || arg3 === const_Ho2) if (value = arg2.get("EXT_texture_compression_bptc"), value !== null) {
      if (arg3 === const_ko) return transfer3 === transfer2 ? value.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT : value.COMPRESSED_RGBA_BPTC_UNORM_EXT;
      if (arg3 === const_zo) return value.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;
      if (arg3 === const_Ho2) return value.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT;
    } else return null;
    if (arg3 === const_Go2 || arg3 === const_Vo2 || arg3 === const_Sr || arg3 === const_Wo2) if (value = arg2.get("EXT_texture_compression_rgtc"), value !== null) {
      if (arg3 === const_Go2) return value.COMPRESSED_RED_RGTC1_EXT;
      if (arg3 === const_Vo2) return value.COMPRESSED_SIGNED_RED_RGTC1_EXT;
      if (arg3 === const_Sr) return value.COMPRESSED_RED_GREEN_RGTC2_EXT;
      if (arg3 === const_Wo2) return value.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT;
    } else return null;
    return arg3 === const_rs ? arg.UNSIGNED_INT_24_8 : arg[arg3] !== void 0 ? arg[arg3] : null;
  }
  return {
    convert
  };
}

const vertexShader2 = `
void main() {

	gl_Position = vec4( position, 1.0 );

}`;

const fragmentShader2 = `
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;

class Class_Gv {
  constructor() {
    this.texture = null, this.mesh = null, this.depthNear = 0, this.depthFar = 0;
  }
  init(arg, arg2) {
    if (this.texture === null) {
      const texture = new Class_Bd(arg.texture);
      (arg.depthNear !== arg2.depthNear || arg.depthFar !== arg2.depthFar) && (this.depthNear = arg.depthNear, this.depthFar = arg.depthFar), this.texture = texture;
    }
  }
  getMesh(arg) {
    if (this.texture !== null && this.mesh === null) {
      const viewport = arg.cameras[0].viewport,
        value = new Class_Ri({
          vertexShader: vertexShader2,
          fragmentShader: fragmentShader2,
          uniforms: {
            depthColor: {
              value: this.texture
            },
            depthWidth: {
              value: viewport.z
            },
            depthHeight: {
              value: viewport.w
            }
          }
        });
      this.mesh = new Class_Pt(new Class_js(20, 20), value);
    }
    return this.mesh;
  }
  reset() {
    this.texture = null, this.mesh = null;
  }
  getDepthTexture() {
    return this.texture;
  }
}

class Class_Vv2 extends Class_Ci {
  constructor(arg, arg2) {
    super();
    const value = this;
    let value2 = null,
      framebufferScaleFactor = 1,
      value3 = null,
      value4 = "local-floor",
      count = 1,
      value5 = null,
      viewerPose = null,
      binding = null,
      projectionLayer = null,
      baseLayer = null,
      value6 = null;
    const value7 = typeof XRWebGLBinding < "u",
      value8 = new Class_Gv(),
      value9 = {},
      contextAttributes = arg2.getContextAttributes();
    let renderTarget = null,
      value10 = null;
    const list = [],
      list2 = [],
      value11 = new Class_Dl();
    let pixelRatio = null,
      value12 = null;
    const value13 = new Class_Kt();
    value13.viewport = new Class_Ol();
    const value14 = new Class_Kt();
    value14.viewport = new Class_Ol();
    const list3 = [value13, value14],
      value15 = new Class_Wm2();
    let near = null,
      far = null;
    this.cameraAutoUpdate = !0, this.enabled = !1, this.isPresenting = !1, this.getController = function (arg3) {
      let value18 = list[arg3];
      return value18 === void 0 && (value18 = new Class_Ta(), list[arg3] = value18), value18.getTargetRaySpace();
    }, this.getControllerGrip = function (arg3) {
      let value18 = list[arg3];
      return value18 === void 0 && (value18 = new Class_Ta(), list[arg3] = value18), value18.getGripSpace();
    }, this.getHand = function (arg3) {
      let value18 = list[arg3];
      return value18 === void 0 && (value18 = new Class_Ta(), list[arg3] = value18), value18.getHandSpace();
    };
    function fn(arg3) {
      const value18 = list2.indexOf(arg3.inputSource);
      if (value18 === -1) return;
      const value19 = list[value18];
      value19 !== void 0 && (value19.update(arg3.inputSource, arg3.frame, value5 || value3), value19.dispatchEvent({
        type: arg3.type,
        data: arg3.inputSource
      }));
    }
    function fn2() {
      value2.removeEventListener("select", fn), value2.removeEventListener("selectstart", fn), value2.removeEventListener("selectend", fn), value2.removeEventListener("squeeze", fn), value2.removeEventListener("squeezestart", fn), value2.removeEventListener("squeezeend", fn), value2.removeEventListener("end", fn2), value2.removeEventListener("inputsourceschange", fn3);
      for (let count2 = 0; count2 < list.length; count2++) {
        const value18 = list2[count2];
        value18 !== null && (list2[count2] = null, list[count2].disconnect(value18));
      }
      near = null, far = null, value8.reset();
      for (const value18 in value9) delete value9[value18];
      if (arg.setRenderTarget(renderTarget), baseLayer = null, projectionLayer = null, binding = null, value2 = null, value10 = null, value17.stop(), value.isPresenting = !1, arg.setPixelRatio(pixelRatio), arg.setSize(value11.width, value11.height, !1), value12 !== null) {
        const camera = value12.camera;
        camera.fov = value12.fov, camera.zoom = value12.zoom, camera.updateProjectionMatrix(), value12 = null;
      }
      value.dispatchEvent({
        type: "sessionend"
      });
    }
    this.setFramebufferScaleFactor = function (arg3) {
      framebufferScaleFactor = arg3, value.isPresenting === !0 && fn_Re("WebXRManager: Cannot change framebuffer scale while presenting.");
    }, this.setReferenceSpaceType = function (arg3) {
      value4 = arg3, value.isPresenting === !0 && fn_Re("WebXRManager: Cannot change reference space type while presenting.");
    }, this.getReferenceSpace = function () {
      return value5 || value3;
    }, this.setReferenceSpace = function (arg3) {
      value5 = arg3;
    }, this.getBaseLayer = function () {
      return projectionLayer !== null ? projectionLayer : baseLayer;
    }, this.getBinding = function () {
      return binding === null && value7 && (binding = new XRWebGLBinding(value2, arg2)), binding;
    }, this.getFrame = function () {
      return value6;
    }, this.getSession = function () {
      return value2;
    }, this.setSession = async function (arg3) {
      if (value2 = arg3, value2 !== null) {
        if (renderTarget = arg.getRenderTarget(), value2.addEventListener("select", fn), value2.addEventListener("selectstart", fn), value2.addEventListener("selectend", fn), value2.addEventListener("squeeze", fn), value2.addEventListener("squeezestart", fn), value2.addEventListener("squeezeend", fn), value2.addEventListener("end", fn2), value2.addEventListener("inputsourceschange", fn3), contextAttributes.xrCompatible !== !0 && (await arg2.makeXRCompatible()), pixelRatio = arg.getPixelRatio(), arg.getSize(value11), value7 && "createProjectionLayer" in XRWebGLBinding.prototype) {
          let value18 = null,
            value19 = null,
            depthFormat = null;
          contextAttributes.depth && (depthFormat = contextAttributes.stencil ? arg2.DEPTH24_STENCIL8 : arg2.DEPTH_COMPONENT24, value18 = contextAttributes.stencil ? const_ci : format2, value19 = contextAttributes.stencil ? const_rs : const_Nn);
          const value20 = {
            colorFormat: arg2.RGBA8,
            depthFormat,
            scaleFactor: framebufferScaleFactor
          };
          binding = this.getBinding(), projectionLayer = binding.createProjectionLayer(value20), value2.updateRenderState({
            layers: [projectionLayer]
          }), arg.setPixelRatio(1), arg.setSize(projectionLayer.textureWidth, projectionLayer.textureHeight, !1), value10 = new Class_In(projectionLayer.textureWidth, projectionLayer.textureHeight, {
            format,
            type: const_jt,
            depthTexture: new Class_os(projectionLayer.textureWidth, projectionLayer.textureHeight, value19, void 0, void 0, void 0, void 0, void 0, void 0, value18),
            stencilBuffer: contextAttributes.stencil,
            colorSpace: arg.outputColorSpace,
            samples: contextAttributes.antialias ? 4 : 0,
            resolveDepthBuffer: projectionLayer.ignoreDepthValues === !1,
            resolveStencilBuffer: projectionLayer.ignoreDepthValues === !1,
            storeMultisampledDepthBuffer: projectionLayer.ignoreDepthValues === !1,
            storeMultisampledStencilBuffer: projectionLayer.ignoreDepthValues === !1
          });
        } else {
          const value18 = {
            antialias: contextAttributes.antialias,
            alpha: !0,
            depth: contextAttributes.depth,
            stencil: contextAttributes.stencil,
            framebufferScaleFactor
          };
          baseLayer = new XRWebGLLayer(value2, arg2, value18), value2.updateRenderState({
            baseLayer
          }), arg.setPixelRatio(1), arg.setSize(baseLayer.framebufferWidth, baseLayer.framebufferHeight, !1), value10 = new Class_In(baseLayer.framebufferWidth, baseLayer.framebufferHeight, {
            format,
            type: const_jt,
            colorSpace: arg.outputColorSpace,
            stencilBuffer: contextAttributes.stencil,
            resolveDepthBuffer: baseLayer.ignoreDepthValues === !1,
            resolveStencilBuffer: baseLayer.ignoreDepthValues === !1,
            storeMultisampledDepthBuffer: baseLayer.ignoreDepthValues === !1,
            storeMultisampledStencilBuffer: baseLayer.ignoreDepthValues === !1
          });
        }
        value10.isXRRenderTarget = !0, this.setFoveation(count), value5 = null, value3 = await value2.requestReferenceSpace(value4), value17.setContext(value2), value17.start(), value.isPresenting = !0, value.dispatchEvent({
          type: "sessionstart"
        });
      }
    }, this.getEnvironmentBlendMode = function () {
      if (value2 !== null) return value2.environmentBlendMode;
    }, this.getDepthTexture = function () {
      return value8.getDepthTexture();
    };
    function fn3(arg3) {
      for (let count2 = 0; count2 < arg3.removed.length; count2++) {
        const value18 = arg3.removed[count2],
          value19 = list2.indexOf(value18);
        value19 >= 0 && (list2[value19] = null, list[value19].disconnect(value18));
      }
      for (let count2 = 0; count2 < arg3.added.length; count2++) {
        const value18 = arg3.added[count2];
        let value19 = list2.indexOf(value18);
        if (value19 === -1) {
          for (let count3 = 0; count3 < list.length; count3++) if (count3 >= list2.length) {
            list2.push(value18), value19 = count3;
            break;
          } else if (list2[count3] === null) {
            list2[count3] = value18, value19 = count3;
            break;
          }
          if (value19 === -1) break;
        }
        const value20 = list[value19];
        value20 && value20.connect(value18);
      }
    }
    function fn4(arg3, arg4) {
      arg4 === null ? arg3.matrixWorld.copy(arg3.matrix) : arg3.matrixWorld.multiplyMatrices(arg4.matrixWorld, arg3.matrix), arg3.matrixWorldInverse.copy(arg3.matrixWorld).invert();
    }
    this.updateCamera = function (camera) {
      if (value2 === null) return;
      let near2 = camera.near,
        far2 = camera.far;
      value8.texture !== null && (value8.depthNear > 0 && (near2 = value8.depthNear), value8.depthFar > 0 && (far2 = value8.depthFar)), value15.near = value14.near = value13.near = near2, value15.far = value14.far = value13.far = far2, (near !== value15.near || far !== value15.far) && (value2.updateRenderState({
        depthNear: value15.near,
        depthFar: value15.far
      }), near = value15.near, far = value15.far), value15.layers.mask = camera.layers.mask | 6, value13.layers.mask = value15.layers.mask & -5, value14.layers.mask = value15.layers.mask & -3;
      const parent = camera.parent,
        cameras = value15.cameras;
      fn4(value15, parent);
      for (let count2 = 0; count2 < cameras.length; count2++) fn4(cameras[count2], parent);
      value15.projectionMatrix.copy(value13.projectionMatrix), value15.projectionMatrixInverse.copy(value13.projectionMatrixInverse), value12 === null && camera.isPerspectiveCamera && (value12 = {
        camera,
        fov: camera.fov,
        zoom: camera.zoom
      }), fn5(camera, value15, parent);
    };
    function fn5(arg3, arg4, arg5) {
      arg5 === null ? arg3.matrix.copy(arg4.matrixWorld) : (arg3.matrix.copy(arg5.matrixWorld), arg3.matrix.invert(), arg3.matrix.multiply(arg4.matrixWorld)), arg3.matrix.decompose(arg3.position, arg3.quaternion, arg3.scale), arg3.updateMatrixWorld(!0), arg3.projectionMatrix.copy(arg4.projectionMatrix), arg3.projectionMatrixInverse.copy(arg4.projectionMatrixInverse), arg3.isPerspectiveCamera && (arg3.fov = RAD2DEG * 2 * Math.atan(1 / arg3.projectionMatrix.elements[5]), arg3.zoom = 1);
    }
    this.getCamera = function () {
      return value15;
    }, this.getFoveation = function () {
      if (!(projectionLayer === null && baseLayer === null)) return count;
    }, this.setFoveation = function (fixedFoveation) {
      count = fixedFoveation, projectionLayer !== null && (projectionLayer.fixedFoveation = fixedFoveation), baseLayer !== null && baseLayer.fixedFoveation !== void 0 && (baseLayer.fixedFoveation = fixedFoveation);
    }, this.hasDepthSensing = function () {
      return value8.texture !== null;
    }, this.getDepthSensingMesh = function () {
      return value8.getMesh(value15);
    }, this.getCameraTexture = function (arg3) {
      return value9[arg3];
    };
    let value16 = null;
    function fn6(arg3, data) {
      if (viewerPose = data.getViewerPose(value5 || value3), value6 = data, viewerPose !== null) {
        const views = viewerPose.views;
        baseLayer !== null && (arg.setRenderTargetFramebuffer(value10, baseLayer.framebuffer), arg.setRenderTarget(value10));
        let value18 = !1;
        views.length !== value15.cameras.length && (value15.cameras.length = 0, value18 = !0);
        for (let count2 = 0; count2 < views.length; count2++) {
          const value19 = views[count2];
          let viewport = null;
          if (baseLayer !== null) viewport = baseLayer.getViewport(value19);else {
            const viewSubImage = binding.getViewSubImage(projectionLayer, value19);
            viewport = viewSubImage.viewport, count2 === 0 && (arg.setRenderTargetTextures(value10, viewSubImage.colorTexture, viewSubImage.depthStencilTexture), arg.setRenderTarget(value10));
          }
          let value20 = list3[count2];
          value20 === void 0 && (value20 = new Class_Kt(), value20.layers.enable(count2), value20.viewport = new Class_Ol(), list3[count2] = value20), value20.matrix.fromArray(value19.transform.matrix), value20.matrix.decompose(value20.position, value20.quaternion, value20.scale), value20.projectionMatrix.fromArray(value19.projectionMatrix), value20.projectionMatrixInverse.copy(value20.projectionMatrix).invert(), value20.viewport.set(viewport.x, viewport.y, viewport.width, viewport.height), count2 === 0 && (value15.matrix.copy(value20.matrix), value15.matrix.decompose(value15.position, value15.quaternion, value15.scale)), value18 === !0 && value15.cameras.push(value20);
        }
        const enabledFeatures = value2.enabledFeatures;
        if (enabledFeatures && enabledFeatures.includes("depth-sensing") && value2.depthUsage == "gpu-optimized" && value7) {
          binding = value.getBinding();
          const depthInformation = binding.getDepthInformation(views[0]);
          depthInformation && depthInformation.isValid && depthInformation.texture && value8.init(depthInformation, value2.renderState);
        }
        if (enabledFeatures && enabledFeatures.includes("camera-access") && value7) {
          arg.state.unbindTexture(), binding = value.getBinding();
          for (let count2 = 0; count2 < views.length; count2++) {
            const camera = views[count2].camera;
            if (camera) {
              let value19 = value9[camera];
              value19 || (value19 = new Class_Bd(), value9[camera] = value19);
              const cameraImage = binding.getCameraImage(camera);
              value19.sourceTexture = cameraImage;
            }
          }
        }
      }
      for (let count2 = 0; count2 < list.length; count2++) {
        const value18 = list2[count2],
          value19 = list[count2];
        value18 !== null && value19 !== void 0 && value19.update(value18, data, value5 || value3);
      }
      value16 && value16(arg3, data), data.detectedPlanes && value.dispatchEvent({
        type: "planesdetected",
        data
      }), value6 = null;
    }
    const value17 = new fn_Wd();
    value17.setAnimationLoop(fn6), this.setAnimationLoop = function (arg3) {
      value16 = arg3;
    }, this.dispose = function () {};
  }
}

const const_Wv = new Class_ia();

const const_eh = new Class_Fl();

const_eh.set(-1, 0, 0, 0, 1, 0, 0, 0, 1);

function fn_Xv(arg, arg2) {
  function fn(arg3, arg4) {
    arg3.matrixAutoUpdate === !0 && arg3.updateMatrix(), arg4.value.copy(arg3.matrix);
  }
  function refreshFogUniforms(arg3, arg4) {
    arg4.color.getRGB(arg3.fogColor.value, fn_kd(arg)), arg4.isFog ? (arg3.fogNear.value = arg4.near, arg3.fogFar.value = arg4.far) : arg4.isFogExp2 && (arg3.fogDensity.value = arg4.density);
  }
  function refreshMaterialUniforms(arg3, arg4, arg5, arg6, arg7) {
    arg4.isNodeMaterial ? arg4.uniformsNeedUpdate = !1 : arg4.isMeshBasicMaterial ? fn2(arg3, arg4) : arg4.isMeshLambertMaterial ? (fn2(arg3, arg4), arg4.envMap && (arg3.envMapIntensity.value = arg4.envMapIntensity)) : arg4.isMeshToonMaterial ? (fn2(arg3, arg4), fn8(arg3, arg4)) : arg4.isMeshPhongMaterial ? (fn2(arg3, arg4), fn7(arg3, arg4), arg4.envMap && (arg3.envMapIntensity.value = arg4.envMapIntensity)) : arg4.isMeshStandardMaterial ? (fn2(arg3, arg4), fn9(arg3, arg4), arg4.isMeshPhysicalMaterial && fn10(arg3, arg4, arg7)) : arg4.isMeshMatcapMaterial ? (fn2(arg3, arg4), fn11(arg3, arg4)) : arg4.isMeshDepthMaterial ? fn2(arg3, arg4) : arg4.isMeshDistanceMaterial ? (fn2(arg3, arg4), fn12(arg3, arg4)) : arg4.isMeshNormalMaterial ? fn2(arg3, arg4) : arg4.isLineBasicMaterial ? (fn3(arg3, arg4), arg4.isLineDashedMaterial && fn4(arg3, arg4)) : arg4.isPointsMaterial ? fn5(arg3, arg4, arg5, arg6) : arg4.isSpriteMaterial ? fn6(arg3, arg4) : arg4.isShadowMaterial ? (arg3.color.value.copy(arg4.color), arg3.opacity.value = arg4.opacity) : arg4.isShaderMaterial && (arg4.uniformsNeedUpdate = !1);
  }
  function fn2(arg3, arg4) {
    arg3.opacity.value = arg4.opacity, arg4.color && arg3.diffuse.value.copy(arg4.color), arg4.emissive && arg3.emissive.value.copy(arg4.emissive).multiplyScalar(arg4.emissiveIntensity), arg4.map && (arg3.map.value = arg4.map, fn(arg4.map, arg3.mapTransform)), arg4.alphaMap && (arg3.alphaMap.value = arg4.alphaMap, fn(arg4.alphaMap, arg3.alphaMapTransform)), arg4.bumpMap && (arg3.bumpMap.value = arg4.bumpMap, fn(arg4.bumpMap, arg3.bumpMapTransform), arg3.bumpScale.value = arg4.bumpScale, arg4.side === side2 && (arg3.bumpScale.value *= -1)), arg4.normalMap && (arg3.normalMap.value = arg4.normalMap, fn(arg4.normalMap, arg3.normalMapTransform), arg3.normalScale.value.copy(arg4.normalScale), arg4.side === side2 && arg3.normalScale.value.negate()), arg4.displacementMap && (arg3.displacementMap.value = arg4.displacementMap, fn(arg4.displacementMap, arg3.displacementMapTransform), arg3.displacementScale.value = arg4.displacementScale, arg3.displacementBias.value = arg4.displacementBias), arg4.emissiveMap && (arg3.emissiveMap.value = arg4.emissiveMap, fn(arg4.emissiveMap, arg3.emissiveMapTransform)), arg4.specularMap && (arg3.specularMap.value = arg4.specularMap, fn(arg4.specularMap, arg3.specularMapTransform)), arg4.alphaTest > 0 && (arg3.alphaTest.value = arg4.alphaTest);
    const value = arg2.get(arg4),
      envMap = value.envMap,
      envMapRotation = value.envMapRotation;
    envMap && (arg3.envMap.value = envMap, arg3.envMapRotation.value.setFromMatrix4(const_Wv.makeRotationFromEuler(envMapRotation)).transpose(), envMap.isCubeTexture && envMap.isRenderTargetTexture === !1 && arg3.envMapRotation.value.premultiply(const_eh), arg3.reflectivity.value = arg4.reflectivity, arg3.ior.value = arg4.ior, arg3.refractionRatio.value = arg4.refractionRatio), arg4.lightMap && (arg3.lightMap.value = arg4.lightMap, arg3.lightMapIntensity.value = arg4.lightMapIntensity, fn(arg4.lightMap, arg3.lightMapTransform)), arg4.aoMap && (arg3.aoMap.value = arg4.aoMap, arg3.aoMapIntensity.value = arg4.aoMapIntensity, fn(arg4.aoMap, arg3.aoMapTransform));
  }
  function fn3(arg3, arg4) {
    arg3.diffuse.value.copy(arg4.color), arg3.opacity.value = arg4.opacity, arg4.map && (arg3.map.value = arg4.map, fn(arg4.map, arg3.mapTransform));
  }
  function fn4(arg3, arg4) {
    arg3.dashSize.value = arg4.dashSize, arg3.totalSize.value = arg4.dashSize + arg4.gapSize, arg3.scale.value = arg4.scale;
  }
  function fn5(arg3, arg4, arg5, arg6) {
    arg3.diffuse.value.copy(arg4.color), arg3.opacity.value = arg4.opacity, arg3.size.value = arg4.size * arg5, arg3.scale.value = arg6 * .5, arg4.map && (arg3.map.value = arg4.map, fn(arg4.map, arg3.uvTransform)), arg4.alphaMap && (arg3.alphaMap.value = arg4.alphaMap, fn(arg4.alphaMap, arg3.alphaMapTransform)), arg4.alphaTest > 0 && (arg3.alphaTest.value = arg4.alphaTest);
  }
  function fn6(arg3, arg4) {
    arg3.diffuse.value.copy(arg4.color), arg3.opacity.value = arg4.opacity, arg3.rotation.value = arg4.rotation, arg4.map && (arg3.map.value = arg4.map, fn(arg4.map, arg3.mapTransform)), arg4.alphaMap && (arg3.alphaMap.value = arg4.alphaMap, fn(arg4.alphaMap, arg3.alphaMapTransform)), arg4.alphaTest > 0 && (arg3.alphaTest.value = arg4.alphaTest);
  }
  function fn7(arg3, arg4) {
    arg3.specular.value.copy(arg4.specular), arg3.shininess.value = Math.max(arg4.shininess, 1e-4);
  }
  function fn8(arg3, arg4) {
    arg4.gradientMap && (arg3.gradientMap.value = arg4.gradientMap);
  }
  function fn9(arg3, arg4) {
    arg3.metalness.value = arg4.metalness, arg4.metalnessMap && (arg3.metalnessMap.value = arg4.metalnessMap, fn(arg4.metalnessMap, arg3.metalnessMapTransform)), arg3.roughness.value = arg4.roughness, arg4.roughnessMap && (arg3.roughnessMap.value = arg4.roughnessMap, fn(arg4.roughnessMap, arg3.roughnessMapTransform)), arg4.envMap && (arg3.envMapIntensity.value = arg4.envMapIntensity);
  }
  function fn10(arg3, arg4, arg5) {
    arg3.ior.value = arg4.ior, arg4.diffuseRoughness > 0 && (arg3.diffuseRoughness.value = arg4.diffuseRoughness, arg4.diffuseRoughnessMap && (arg3.diffuseRoughnessMap.value = arg4.diffuseRoughnessMap, fn(arg4.diffuseRoughnessMap, arg3.diffuseRoughnessMapTransform))), arg4.sheen > 0 && (arg3.sheenColor.value.copy(arg4.sheenColor).multiplyScalar(arg4.sheen), arg3.sheenRoughness.value = arg4.sheenRoughness, arg4.sheenColorMap && (arg3.sheenColorMap.value = arg4.sheenColorMap, fn(arg4.sheenColorMap, arg3.sheenColorMapTransform)), arg4.sheenRoughnessMap && (arg3.sheenRoughnessMap.value = arg4.sheenRoughnessMap, fn(arg4.sheenRoughnessMap, arg3.sheenRoughnessMapTransform))), arg4.clearcoat > 0 && (arg3.clearcoat.value = arg4.clearcoat, arg3.clearcoatRoughness.value = arg4.clearcoatRoughness, arg4.clearcoatMap && (arg3.clearcoatMap.value = arg4.clearcoatMap, fn(arg4.clearcoatMap, arg3.clearcoatMapTransform)), arg4.clearcoatRoughnessMap && (arg3.clearcoatRoughnessMap.value = arg4.clearcoatRoughnessMap, fn(arg4.clearcoatRoughnessMap, arg3.clearcoatRoughnessMapTransform)), arg4.clearcoatNormalMap && (arg3.clearcoatNormalMap.value = arg4.clearcoatNormalMap, fn(arg4.clearcoatNormalMap, arg3.clearcoatNormalMapTransform), arg3.clearcoatNormalScale.value.copy(arg4.clearcoatNormalScale), arg4.side === side2 && arg3.clearcoatNormalScale.value.negate())), arg4.dispersion > 0 && (arg3.dispersion.value = arg4.dispersion), arg4.retroreflectivity > 0 && (arg3.retroreflectivity.value = arg4.retroreflectivity), arg4.iridescence > 0 && (arg3.iridescence.value = arg4.iridescence, arg3.iridescenceIOR.value = arg4.iridescenceIOR, arg3.iridescenceThicknessMinimum.value = arg4.iridescenceThicknessMinimum, arg3.iridescenceThicknessMaximum.value = arg4.iridescenceThicknessMaximum, arg4.iridescenceMap && (arg3.iridescenceMap.value = arg4.iridescenceMap, fn(arg4.iridescenceMap, arg3.iridescenceMapTransform)), arg4.iridescenceThicknessMap && (arg3.iridescenceThicknessMap.value = arg4.iridescenceThicknessMap, fn(arg4.iridescenceThicknessMap, arg3.iridescenceThicknessMapTransform))), arg4.transmission > 0 && (arg3.transmission.value = arg4.transmission, arg3.transmissionSamplerMap.value = arg5.texture, arg3.transmissionSamplerSize.value.set(arg5.width, arg5.height), arg4.transmissionMap && (arg3.transmissionMap.value = arg4.transmissionMap, fn(arg4.transmissionMap, arg3.transmissionMapTransform)), arg3.thickness.value = arg4.thickness, arg4.thicknessMap && (arg3.thicknessMap.value = arg4.thicknessMap, fn(arg4.thicknessMap, arg3.thicknessMapTransform)), arg3.attenuationDistance.value = arg4.attenuationDistance, arg3.attenuationColor.value.copy(arg4.attenuationColor)), arg4.anisotropy > 0 && (arg3.anisotropyVector.value.set(arg4.anisotropy * Math.cos(arg4.anisotropyRotation), arg4.anisotropy * Math.sin(arg4.anisotropyRotation)), arg4.anisotropyMap && (arg3.anisotropyMap.value = arg4.anisotropyMap, fn(arg4.anisotropyMap, arg3.anisotropyMapTransform))), arg3.specularIntensity.value = arg4.specularIntensity, arg3.specularColor.value.copy(arg4.specularColor), arg4.specularColorMap && (arg3.specularColorMap.value = arg4.specularColorMap, fn(arg4.specularColorMap, arg3.specularColorMapTransform)), arg4.specularIntensityMap && (arg3.specularIntensityMap.value = arg4.specularIntensityMap, fn(arg4.specularIntensityMap, arg3.specularIntensityMapTransform));
  }
  function fn11(arg3, arg4) {
    arg4.matcap && (arg3.matcap.value = arg4.matcap);
  }
  function fn12(arg3, arg4) {
    const light = arg2.get(arg4).light;
    arg3.referencePosition.value.setFromMatrixPosition(light.matrixWorld), arg3.nearDistance.value = light.shadow.camera.near, arg3.farDistance.value = light.shadow.camera.far;
  }
  return {
    refreshFogUniforms,
    refreshMaterialUniforms
  };
}

function fn_Yv2(arg, arg2, arg3, arg4) {
  let value = {},
    value2 = {};
  function bind(arg5, arg6) {
    const program = arg6.program;
    arg4.uniformBlockBinding(arg5, program, value[arg5.id]);
  }
  function update(arg5, arg6) {
    let value3 = value[arg5.id];
    value3 === void 0 && (fn7(arg5), value3 = fn(arg5), value[arg5.id] = value3, arg5.addEventListener("dispose", fn9));
    const program = arg6.program;
    arg4.updateUBOMapping(arg5, program);
    const frame = arg2.render.frame;
    value2[arg5.id] !== frame && (fn2(arg5), value2[arg5.id] = frame);
  }
  function fn(arg5) {
    const buffer = arg.createBuffer(),
      __size = arg5.__size,
      usage2 = arg5.usage;
    return arg.bindBuffer(arg.UNIFORM_BUFFER, buffer), arg.bufferData(arg.UNIFORM_BUFFER, __size, usage2), arg.bindBuffer(arg.UNIFORM_BUFFER, null), buffer;
  }
  function fn2(arg5) {
    const value3 = value[arg5.id],
      uniforms = arg5.uniforms,
      __cache = arg5.__cache;
    arg.bindBuffer(arg.UNIFORM_BUFFER, value3);
    for (let count = 0, length = uniforms.length; count < length; count++) {
      const value4 = uniforms[count];
      if (Array.isArray(value4)) for (let count2 = 0, length2 = value4.length; count2 < length2; count2++) fn3(value4[count2], count, count2, __cache);else fn3(value4, count, 0, __cache);
    }
    arg.bindBuffer(arg.UNIFORM_BUFFER, null);
  }
  function fn3(arg5, arg6, arg7, arg8) {
    if (fn5(arg5, arg6, arg7, arg8) === !0) {
      const __offset = arg5.__offset,
        value3 = arg5.value;
      if (Array.isArray(value3)) {
        let count = 0;
        for (let count2 = 0; count2 < value3.length; count2++) {
          const value4 = value3[count2],
            value5 = fn8(value4, !0);
          fn4(value4, arg5.__data, count), count += value5.storage / Float32Array.BYTES_PER_ELEMENT;
        }
      } else fn4(value3, arg5.__data, 0);
      arg.bufferSubData(arg.UNIFORM_BUFFER, __offset, arg5.__data);
    }
  }
  function fn4(arg5, arg6, arg7) {
    typeof arg5 == "number" || typeof arg5 == "boolean" ? arg6[arg7] = arg5 : arg5.isMatrix3 ? (arg6[arg7] = arg5.elements[0], arg6[arg7 + 1] = arg5.elements[1], arg6[arg7 + 2] = arg5.elements[2], arg6[arg7 + 3] = 0, arg6[arg7 + 4] = arg5.elements[3], arg6[arg7 + 5] = arg5.elements[4], arg6[arg7 + 6] = arg5.elements[5], arg6[arg7 + 7] = 0, arg6[arg7 + 8] = arg5.elements[6], arg6[arg7 + 9] = arg5.elements[7], arg6[arg7 + 10] = arg5.elements[8], arg6[arg7 + 11] = 0) : ArrayBuffer.isView(arg5) ? arg6.set(arg5.subarray(0, arg6.length - arg7), arg7) : arg5.toArray(arg6, arg7);
  }
  function fn5(arg5, arg6, arg7, arg8) {
    const value3 = arg5.value,
      value4 = arg6 + "_" + arg7;
    if (Array.isArray(value3)) {
      arg8[value4] === void 0 && (arg8[value4] = []);
      const value5 = arg8[value4];
      let value6 = !1;
      for (let count = 0; count < value3.length; count++) fn6(value3[count], value5, count) === !0 && (value6 = !0);
      return value6;
    }
    return fn6(value3, arg8, value4);
  }
  function fn6(arg5, arg6, arg7) {
    if (arg6[arg7] === void 0) return typeof arg5 == "number" || typeof arg5 == "boolean" ? arg6[arg7] = arg5 : ArrayBuffer.isView(arg5) ? arg6[arg7] = arg5.slice() : arg6[arg7] = arg5.clone(), !0;
    {
      const value3 = arg6[arg7];
      if (typeof arg5 == "number" || typeof arg5 == "boolean") {
        if (value3 !== arg5) return arg6[arg7] = arg5, !0;
      } else {
        if (ArrayBuffer.isView(arg5)) return !0;
        if (value3.equals(arg5) === !1) return value3.copy(arg5), !0;
      }
    }
    return !1;
  }
  function fn7(arg5) {
    const uniforms = arg5.uniforms;
    let storage = 0;
    const count = 16;
    for (let count2 = 0, length = uniforms.length; count2 < length; count2++) {
      const value4 = Array.isArray(uniforms[count2]) ? uniforms[count2] : [uniforms[count2]];
      for (let count3 = 0, length2 = value4.length; count3 < length2; count3++) {
        const value5 = value4[count3],
          value6 = Array.isArray(value5.value) ? value5.value : [value5.value],
          value7 = Array.isArray(uniforms[count2]) || Array.isArray(value5.value);
        let __offset = storage;
        for (let count4 = 0, length3 = value6.length; count4 < length3; count4++) {
          const value9 = value6[count4],
            value10 = fn8(value9, value7),
            value11 = storage % count,
            value12 = value11 % value10.boundary,
            value13 = value11 + value12;
          storage += value12, value13 !== 0 && count - value13 < value10.storage && (storage += count - value13), count4 === 0 && (__offset = storage), storage += value10.storage;
        }
        const value8 = value5.type === "int" ? Int32Array : value5.type === "uint" ? Uint32Array : Float32Array;
        value5.__data = new value8((storage - __offset) / Float32Array.BYTES_PER_ELEMENT), value5.__offset = __offset;
      }
    }
    const value3 = storage % count;
    return value3 > 0 && (storage += count - value3), arg5.__size = storage, arg5.__cache = {}, this;
  }
  function fn8(arg5, arg6) {
    const value3 = {
      boundary: 0,
      storage: 0
    };
    return typeof arg5 == "number" || typeof arg5 == "boolean" ? (value3.boundary = 4, value3.storage = 4) : arg5.isVector2 ? (value3.boundary = 8, value3.storage = 8) : arg5.isVector3 || arg5.isColor ? (value3.boundary = 16, value3.storage = 12) : arg5.isVector4 ? (value3.boundary = 16, value3.storage = 16) : arg5.isMatrix3 ? (value3.boundary = 16, value3.storage = 48) : arg5.isMatrix4 ? (value3.boundary = 16, value3.storage = 64) : arg5.isTexture ? fn_Re("WebGLRenderer: Texture samplers can not be part of an uniforms group.") : ArrayBuffer.isView(arg5) ? (value3.boundary = 16, value3.storage = arg5.byteLength) : fn_Re("WebGLRenderer: Unsupported uniform value type.", arg5), arg6 === !0 && (value3.boundary = 16, value3.storage = Math.ceil(value3.storage / 16) * 16), value3;
  }
  function fn9(arg5) {
    const target = arg5.target;
    target.removeEventListener("dispose", fn9), arg.deleteBuffer(value[target.id]), delete value[target.id], delete value2[target.id];
  }
  function dispose() {
    for (const value3 in value) arg.deleteBuffer(value[value3]);
    value = {}, value2 = {};
  }
  return {
    bind,
    update,
    dispose
  };
}

const uint16Array = new Uint16Array([12469, 15057, 12620, 14925, 13266, 14620, 13807, 14376, 14323, 13990, 14545, 13625, 14713, 13328, 14840, 12882, 14931, 12528, 14996, 12233, 15039, 11829, 15066, 11525, 15080, 11295, 15085, 10976, 15082, 10705, 15073, 10495, 13880, 14564, 13898, 14542, 13977, 14430, 14158, 14124, 14393, 13732, 14556, 13410, 14702, 12996, 14814, 12596, 14891, 12291, 14937, 11834, 14957, 11489, 14958, 11194, 14943, 10803, 14921, 10506, 14893, 10278, 14858, 9960, 14484, 14039, 14487, 14025, 14499, 13941, 14524, 13740, 14574, 13468, 14654, 13106, 14743, 12678, 14818, 12344, 14867, 11893, 14889, 11509, 14893, 11180, 14881, 10751, 14852, 10428, 14812, 10128, 14765, 9754, 14712, 9466, 14764, 13480, 14764, 13475, 14766, 13440, 14766, 13347, 14769, 13070, 14786, 12713, 14816, 12387, 14844, 11957, 14860, 11549, 14868, 11215, 14855, 10751, 14825, 10403, 14782, 10044, 14729, 9651, 14666, 9352, 14599, 9029, 14967, 12835, 14966, 12831, 14963, 12804, 14954, 12723, 14936, 12564, 14917, 12347, 14900, 11958, 14886, 11569, 14878, 11247, 14859, 10765, 14828, 10401, 14784, 10011, 14727, 9600, 14660, 9289, 14586, 8893, 14508, 8533, 15111, 12234, 15110, 12234, 15104, 12216, 15092, 12156, 15067, 12010, 15028, 11776, 14981, 11500, 14942, 11205, 14902, 10752, 14861, 10393, 14812, 9991, 14752, 9570, 14682, 9252, 14603, 8808, 14519, 8445, 14431, 8145, 15209, 11449, 15208, 11451, 15202, 11451, 15190, 11438, 15163, 11384, 15117, 11274, 15055, 10979, 14994, 10648, 14932, 10343, 14871, 9936, 14803, 9532, 14729, 9218, 14645, 8742, 14556, 8381, 14461, 8020, 14365, 7603, 15273, 10603, 15272, 10607, 15267, 10619, 15256, 10631, 15231, 10614, 15182, 10535, 15118, 10389, 15042, 10167, 14963, 9787, 14883, 9447, 14800, 9115, 14710, 8665, 14615, 8318, 14514, 7911, 14411, 7507, 14279, 7198, 15314, 9675, 15313, 9683, 15309, 9712, 15298, 9759, 15277, 9797, 15229, 9773, 15166, 9668, 15084, 9487, 14995, 9274, 14898, 8910, 14800, 8539, 14697, 8234, 14590, 7790, 14479, 7409, 14367, 7067, 14178, 6621, 15337, 8619, 15337, 8631, 15333, 8677, 15325, 8769, 15305, 8871, 15264, 8940, 15202, 8909, 15119, 8775, 15022, 8565, 14916, 8328, 14804, 8009, 14688, 7614, 14569, 7287, 14448, 6888, 14321, 6483, 14088, 6171, 15350, 7402, 15350, 7419, 15347, 7480, 15340, 7613, 15322, 7804, 15287, 7973, 15229, 8057, 15148, 8012, 15046, 7846, 14933, 7611, 14810, 7357, 14682, 7069, 14552, 6656, 14421, 6316, 14251, 5948, 14007, 5528, 15356, 5942, 15356, 5977, 15353, 6119, 15348, 6294, 15332, 6551, 15302, 6824, 15249, 7044, 15171, 7122, 15070, 7050, 14949, 6861, 14818, 6611, 14679, 6349, 14538, 6067, 14398, 5651, 14189, 5311, 13935, 4958, 15359, 4123, 15359, 4153, 15356, 4296, 15353, 4646, 15338, 5160, 15311, 5508, 15263, 5829, 15188, 6042, 15088, 6094, 14966, 6001, 14826, 5796, 14678, 5543, 14527, 5287, 14377, 4985, 14133, 4586, 13869, 4257, 15360, 1563, 15360, 1642, 15358, 2076, 15354, 2636, 15341, 3350, 15317, 4019, 15273, 4429, 15203, 4732, 15105, 4911, 14981, 4932, 14836, 4818, 14679, 4621, 14517, 4386, 14359, 4156, 14083, 3795, 13808, 3437, 15360, 122, 15360, 137, 15358, 285, 15355, 636, 15344, 1274, 15322, 2177, 15281, 2765, 15215, 3223, 15120, 3451, 14995, 3569, 14846, 3567, 14681, 3466, 14511, 3305, 14344, 3121, 14037, 2800, 13753, 2467, 15360, 0, 15360, 1, 15359, 21, 15355, 89, 15346, 253, 15325, 479, 15287, 796, 15225, 1148, 15133, 1492, 15008, 1749, 14856, 1882, 14685, 1886, 14506, 1783, 14324, 1608, 13996, 1398, 13702, 1183]);

let const_bn2 = null;

function fn_Sv3() {
  return const_bn2 === null && (const_bn2 = new Class_yl(uint16Array, 16, 16, format3, type), const_bn2.name = "DFG_LUT", const_bn2.minFilter = minFilter, const_bn2.magFilter = minFilter, const_bn2.wrapS = wrapR, const_bn2.wrapT = wrapR, const_bn2.generateMipmaps = !1, const_bn2.needsUpdate = !0), const_bn2;
}

export class Class_Kv {
  constructor(arg = {}) {
    const {
      canvas = fn__p(),
      context = null,
      depth = !0,
      stencil = !1,
      alpha = !1,
      antialias = !1,
      premultipliedAlpha = !0,
      preserveDrawingBuffer = !1,
      powerPreference = "default",
      failIfMajorPerformanceCaveat = !1,
      reversedDepthBuffer = !1,
      outputBufferType = const_jt
    } = arg;
    this.isWebGLRenderer = !0;
    let alpha2;
    if (context !== null) {
      if (typeof WebGLRenderingContext < "u" && context instanceof WebGLRenderingContext) throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");
      alpha2 = context.getContextAttributes().alpha;
    } else alpha2 = alpha;
    const value = outputBufferType,
      set = new Set([const_gl, const_ml, const_pl]),
      set2 = new Set([const_jt, const_Nn, const_Gs, const_rs, const_dl, const_hl]),
      uint32Array = new Uint32Array(4),
      int32Array = new Int32Array(4),
      value2 = {
        textures: [],
        min: [],
        max: [],
        resolution: []
      };
    let value3 = null,
      value4 = null;
    const list = [],
      list2 = [];
    let value5 = null;
    this.domElement = canvas, this.debug = {
      checkShaderErrors: !0,
      diagnostics: {
        keywords: !1
      },
      onShaderError: null
    }, this.autoClear = !0, this.autoClearColor = !0, this.autoClearDepth = !0, this.autoClearStencil = !0, this.sortObjects = !0, this.clippingPlanes = [], this.localClippingEnabled = !1, this.toneMapping = toneMapping, this.toneMappingExposure = 1, this.transmissionResolutionScale = 1;
    const value6 = this;
    let value7 = !1,
      value8 = null,
      framebuffer = null,
      framebuffer2 = null,
      framebuffer3 = null;
    this._outputColorSpace = drawingBufferColorSpace;
    let count = 0,
      count2 = 0,
      value9 = null,
      id = -1,
      value10 = null;
    const value11 = new Class_Ol(),
      value12 = new Class_Ol();
    let scissorTest = null;
    const value13 = new Class_Ae(0);
    let clearAlpha = 0,
      width = canvas.width,
      height = canvas.height,
      count3 = 1,
      value14 = null,
      value15 = null;
    const value16 = new Class_Ol(0, 0, width, height),
      value17 = new Class_Ol(0, 0, width, height);
    let value18 = !1;
    const value19 = new Class_Ss(),
      value20 = new Class_El();
    let value21 = !1,
      localClippingEnabled = !1;
    const value22 = new Class_ia(),
      value23 = new Class_Ul(),
      value24 = new Class_Ol(),
      value25 = {
        background: null,
        fog: null,
        environment: null,
        overrideMaterial: null,
        isScene: !0
      };
    let value26 = !1;
    function fn() {
      return value9 === null ? count3 : 1;
    }
    let value27 = context;
    function fn2(arg2, arg3) {
      return canvas.getContext(arg2, arg3);
    }
    let extensions, capabilities, state, info, properties, value28, value29, value30, value31, value32, value33, value34, renderLists, value35, value36, shadowMap, value37, value38, value39, value40, value41, value42, value43;
    try {
      const value46 = {
        alpha: !0,
        depth,
        stencil,
        antialias,
        premultipliedAlpha,
        preserveDrawingBuffer,
        powerPreference,
        failIfMajorPerformanceCaveat
      };
      if ("setAttribute" in canvas && canvas.setAttribute("data-engine", `three.js r${revision}`), canvas.addEventListener("webglcontextlost", fn4, !1), canvas.addEventListener("webglcontextrestored", fn5, !1), canvas.addEventListener("webglcontextcreationerror", fn6, !1), value27 === null) {
        const value47 = "webgl2";
        if (value27 = fn2(value47, value46), value27 === null) throw fn2(value47) ? new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.") : new Error("THREE.WebGLRenderer: Error creating WebGL context.");
      }
      fn3();
    } catch (error) {
      throw canvas.removeEventListener("webglcontextlost", fn4, !1), canvas.removeEventListener("webglcontextrestored", fn5, !1), canvas.removeEventListener("webglcontextcreationerror", fn6, !1), fn_Ne("WebGLRenderer: " + error.message), error;
    }
    function fn3() {
      extensions = new fn_Q0(value27), extensions.init(), value41 = new fn_kv(value27, extensions), capabilities = new fn_H0(value27, extensions, arg, value41), state = new fn_Ov(value27, extensions), capabilities.reversedDepthBuffer && reversedDepthBuffer && state.buffers.depth.setReversed(!0), framebuffer = value27.createFramebuffer(), framebuffer2 = value27.createFramebuffer(), framebuffer3 = value27.createFramebuffer(), info = new fn_tx(value27), properties = new fn_bv(), value28 = new fn_Bv2(value27, extensions, state, properties, capabilities, value41, info), value29 = new fn_J0(value6), value30 = new fn_ig(value27), value42 = new fn_k0(value27, value30), value31 = new fn_j02(value27, value30, info, value42), value32 = new fn_ix(value27, value31, value30, value42, info), value38 = new fn_nx(value27, capabilities, value28), value36 = new fn_G0(properties), value33 = new fn_yv(value6, value29, extensions, capabilities, value42, value36), value34 = new fn_Xv(value6, properties), renderLists = new fn_Tv(), value35 = new fn_Lv2(extensions), value37 = new fn_B0(value6, value29, state, value32, alpha2, premultipliedAlpha), shadowMap = new fn_Fv(value6, value32, capabilities), value43 = new fn_Yv2(value27, info, capabilities, state), value39 = new fn_z0(value27, extensions, info), value40 = new fn_ex(value27, extensions, info), info.programs = value33.programs, value6.capabilities = capabilities, value6.extensions = extensions, value6.properties = properties, value6.renderLists = renderLists, value6.shadowMap = shadowMap, value6.state = state, value6.info = info;
    }
    value !== const_jt && (value5 = new fn_rx(value, canvas.width, canvas.height, antialias, depth, stencil));
    const xr = new Class_Vv2(value6, value27);
    this.xr = xr, this.getContext = function () {
      return value27;
    }, this.getContextAttributes = function () {
      return value27.getContextAttributes();
    }, this.forceContextLoss = function () {
      const value46 = extensions.get("WEBGL_lose_context");
      value46 && value46.loseContext();
    }, this.forceContextRestore = function () {
      const value46 = extensions.get("WEBGL_lose_context");
      value46 && value46.restoreContext();
    }, this.getPixelRatio = function () {
      return count3;
    }, this.setPixelRatio = function (arg2) {
      arg2 !== void 0 && (count3 = arg2, this.setSize(width, height, !1));
    }, this.getSize = function (arg2) {
      return arg2.set(width, height);
    }, this.setSize = function (arg2, arg3, arg4 = !0) {
      if (xr.isPresenting) {
        fn_Re("WebGLRenderer: Can't change size while VR device is presenting.");
        return;
      }
      width = arg2, height = arg3, canvas.width = Math.floor(arg2 * count3), canvas.height = Math.floor(arg3 * count3), arg4 === !0 && (canvas.style.width = arg2 + "px", canvas.style.height = arg3 + "px"), value5 !== null && value5.setSize(canvas.width, canvas.height), this.setViewport(0, 0, arg2, arg3);
    }, this.getDrawingBufferSize = function (arg2) {
      return arg2.set(width * count3, height * count3).floor();
    }, this.setDrawingBufferSize = function (arg2, arg3, arg4) {
      width = arg2, height = arg3, count3 = arg4, canvas.width = Math.floor(arg2 * arg4), canvas.height = Math.floor(arg3 * arg4), this.setViewport(0, 0, arg2, arg3);
    }, this.setEffects = function (arg2) {
      if (value === const_jt) {
        fn_Ne("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");
        return;
      }
      if (arg2) {
        for (let count4 = 0; count4 < arg2.length; count4++) if (arg2[count4].isOutputPass === !0) {
          fn_Re("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");
          break;
        }
      }
      value5.setEffects(arg2 || []);
    }, this.getCurrentViewport = function (arg2) {
      return arg2.copy(value11);
    }, this.getViewport = function (arg2) {
      return arg2.copy(value16);
    }, this.setViewport = function (arg2, arg3, arg4, arg5) {
      arg2.isVector4 ? value16.set(arg2.x, arg2.y, arg2.z, arg2.w) : value16.set(arg2, arg3, arg4, arg5), state.viewport(value11.copy(value16).multiplyScalar(fn()).round());
    }, this.getScissor = function (arg2) {
      return arg2.copy(value17);
    }, this.setScissor = function (arg2, arg3, arg4, arg5) {
      arg2.isVector4 ? value17.set(arg2.x, arg2.y, arg2.z, arg2.w) : value17.set(arg2, arg3, arg4, arg5), state.scissor(value12.copy(value17).multiplyScalar(fn()).round());
    }, this.getScissorTest = function () {
      return value18;
    }, this.setScissorTest = function (arg2) {
      state.setScissorTest(value18 = arg2);
    }, this.setOpaqueSort = function (arg2) {
      value14 = arg2;
    }, this.setTransparentSort = function (arg2) {
      value15 = arg2;
    }, this.getClearColor = function (arg2) {
      return arg2.copy(value37.getClearColor());
    }, this.setClearColor = function () {
      value37.setClearColor(...arguments);
    }, this.getClearAlpha = function () {
      return value37.getClearAlpha();
    }, this.setClearAlpha = function () {
      value37.setClearAlpha(...arguments);
    }, this.clear = function (arg2 = !0, arg3 = !0, arg4 = !0) {
      let STENCIL_BUFFER_BIT = 0;
      if (arg2) {
        let value46 = !1;
        if (value9 !== null) {
          const format4 = value9.texture.format;
          value46 = set.has(format4);
        }
        if (value46) {
          const type2 = value9.texture.type,
            value47 = set2.has(type2),
            clearColor = value37.getClearColor(),
            clearAlpha2 = value37.getClearAlpha(),
            value48 = clearColor.r,
            value49 = clearColor.g,
            value50 = clearColor.b;
          value47 ? (uint32Array[0] = value48, uint32Array[1] = value49, uint32Array[2] = value50, uint32Array[3] = clearAlpha2, value27.clearBufferuiv(value27.COLOR, 0, uint32Array)) : (int32Array[0] = value48, int32Array[1] = value49, int32Array[2] = value50, int32Array[3] = clearAlpha2, value27.clearBufferiv(value27.COLOR, 0, int32Array));
        } else STENCIL_BUFFER_BIT |= value27.COLOR_BUFFER_BIT;
      }
      arg3 && (STENCIL_BUFFER_BIT |= value27.DEPTH_BUFFER_BIT, this.state.buffers.depth.setMask(!0)), arg4 && (STENCIL_BUFFER_BIT |= value27.STENCIL_BUFFER_BIT, this.state.buffers.stencil.setMask(4294967295)), STENCIL_BUFFER_BIT !== 0 && value27.clear(STENCIL_BUFFER_BIT);
    }, this.clearColor = function () {
      this.clear(!0, !1, !1);
    }, this.clearDepth = function () {
      this.clear(!1, !0, !1);
    }, this.clearStencil = function () {
      this.clear(!1, !1, !0);
    }, this.setNodesHandler = function (arg2) {
      arg2.setRenderer(this), value8 = arg2;
    }, this.dispose = function () {
      canvas.removeEventListener("webglcontextlost", fn4, !1), canvas.removeEventListener("webglcontextrestored", fn5, !1), canvas.removeEventListener("webglcontextcreationerror", fn6, !1), value37.dispose(), renderLists.dispose(), value35.dispose(), value28.dispose(), properties.dispose(), value29.dispose(), value32.dispose(), value31.dispose(), value42.dispose(), value43.dispose(), value33.dispose(), xr.dispose(), xr.removeEventListener("sessionstart", fn12), xr.removeEventListener("sessionend", fn13), value45.stop();
    };
    function fn4(arg2) {
      arg2.preventDefault(), fn_Zr("WebGLRenderer: Context Lost."), value7 = !0;
    }
    function fn5() {
      fn_Zr("WebGLRenderer: Context Restored."), value7 = !1;
      const autoReset = info.autoReset,
        enabled = shadowMap.enabled,
        autoUpdate = shadowMap.autoUpdate,
        needsUpdate = shadowMap.needsUpdate,
        type2 = shadowMap.type;
      fn3(), info.autoReset = autoReset, shadowMap.enabled = enabled, shadowMap.autoUpdate = autoUpdate, shadowMap.needsUpdate = needsUpdate, shadowMap.type = type2;
    }
    function fn6(arg2) {
      fn_Ne("WebGLRenderer: A WebGL context could not be created. Reason: ", arg2.statusMessage);
    }
    function fn7(arg2) {
      const target = arg2.target;
      target.removeEventListener("dispose", fn7), fn8(target);
    }
    function fn8(arg2) {
      fn9(arg2), properties.remove(arg2);
    }
    function fn9(arg2) {
      const programs = properties.get(arg2).programs;
      programs !== void 0 && (programs.forEach(function (program) {
        value33.releaseProgram(program);
      }), arg2.isShaderMaterial && value33.releaseShaderCache(arg2));
    }
    this.renderBufferDirect = function (arg2, arg3, arg4, arg5, arg6, arg7) {
      arg3 === null && (arg3 = value25);
      const isMesh = arg6.isMesh && arg6.matrixWorld.determinantAffine() < 0,
        value46 = fn24(arg2, arg3, arg4, arg5, arg6);
      state.setMaterial(arg5, isMesh);
      let index = arg4.index,
        count4 = 1;
      if (arg5.wireframe === !0) {
        if (index = value31.getWireframeAttribute(arg4), index === void 0) return;
        count4 = 2;
      }
      const drawRange = arg4.drawRange,
        position = arg4.attributes.position;
      let value47 = drawRange.start * count4,
        value48 = (drawRange.start + drawRange.count) * count4;
      arg7 !== null && (value47 = Math.max(value47, arg7.start * count4), value48 = Math.min(value48, (arg7.start + arg7.count) * count4)), index !== null ? (value47 = Math.max(value47, 0), value48 = Math.min(value48, index.count)) : position != null && (value47 = Math.max(value47, 0), value48 = Math.min(value48, position.count));
      const value49 = value48 - value47;
      if (value49 < 0 || value49 === 1 / 0) return;
      value42.setup(arg6, arg5, value46, arg4, index);
      let value50,
        value51 = value39;
      if (index !== null && (value50 = value30.get(index), value51 = value40, value51.setIndex(value50)), arg6.isMesh) arg5.wireframe === !0 ? (state.setLineWidth(arg5.wireframeLinewidth * fn()), value51.setMode(value27.LINES)) : value51.setMode(value27.TRIANGLES);else if (arg6.isLine) {
        let linewidth = arg5.linewidth;
        linewidth === void 0 && (linewidth = 1), state.setLineWidth(linewidth * fn()), arg6.isLineSegments ? value51.setMode(value27.LINES) : arg6.isLineLoop ? value51.setMode(value27.LINE_LOOP) : value51.setMode(value27.LINE_STRIP);
      } else arg6.isPoints ? value51.setMode(value27.POINTS) : arg6.isSprite && value51.setMode(value27.TRIANGLES);
      if (arg6.isBatchedMesh) {
        if (extensions.get("WEBGL_multi_draw")) value51.renderMultiDraw(arg6._multiDrawStarts, arg6._multiDrawCounts, arg6._multiDrawCount);else {
          const _multiDrawStarts = arg6._multiDrawStarts,
            _multiDrawCounts = arg6._multiDrawCounts,
            _multiDrawCount = arg6._multiDrawCount,
            value52 = index ? value30.get(index).bytesPerElement : 1,
            uniforms = properties.get(arg5).currentProgram.getUniforms();
          for (let count5 = 0; count5 < _multiDrawCount; count5++) uniforms.setValue(value27, "_gl_DrawID", count5), value51.render(_multiDrawStarts[count5] / value52, _multiDrawCounts[count5]);
        }
      } else if (arg6.isInstancedMesh) value51.renderInstances(value47, value49, arg6.count);else if (arg4.isInstancedBufferGeometry) {
        const value52 = arg4._maxInstanceCount !== void 0 ? arg4._maxInstanceCount : 1 / 0,
          value53 = Math.min(arg4.instanceCount, value52);
        value51.renderInstances(value47, value49, value53);
      } else value51.render(value47, value49);
    };
    function fn10(arg2, arg3, arg4, arg5) {
      value8 !== null && arg2.isNodeMaterial && value8.setObject(arg5, arg2), value21 === !0 && value36.setState(arg2, arg4, !1), arg2.transparent === !0 && arg2.side === side3 && arg2.forceSinglePass === !1 ? (arg2.side = side2, arg2.needsUpdate = !0, fn20(arg2, arg3, arg5), arg2.side = side, arg2.needsUpdate = !0, fn20(arg2, arg3, arg5), arg2.side = side3) : fn20(arg2, arg3, arg5);
    }
    this.compile = function (arg2, arg3, arg4 = null) {
      arg4 === null && (arg4 = arg2), value8 !== null && value8.renderStart(arg2, arg3, arg4), value4 = value35.get(arg4), value4.init(arg3), list2.push(value4), arg4.traverseVisible(function (arg5) {
        arg5.isLight && arg5.layers.test(arg3.layers) && (value4.pushLight(arg5), arg5.castShadow && value4.pushShadow(arg5));
      }), arg2 !== arg4 && arg2.traverseVisible(function (arg5) {
        arg5.isLight && arg5.layers.test(arg3.layers) && (value4.pushLight(arg5), arg5.castShadow && value4.pushShadow(arg5));
      }), value4.setupLights(), value8 !== null && value8.updateLights(value4.state.lightsArray), localClippingEnabled = this.localClippingEnabled, value21 = value36.init(this.clippingPlanes, localClippingEnabled), value21 === !0 && value36.setGlobalState(this.clippingPlanes, arg3), value8 !== null && shadowMap.render(value4.state.shadowsArray, arg4, arg3);
      const set3 = new Set();
      return arg2.traverse(function (arg5) {
        if (!(arg5.isMesh || arg5.isPoints || arg5.isLine || arg5.isSprite)) return;
        const material = arg5.material;
        if (material) if (Array.isArray(material)) for (let count4 = 0; count4 < material.length; count4++) {
          const value46 = material[count4];
          fn10(value46, arg4, arg3, arg5), set3.add(value46);
        } else fn10(material, arg4, arg3, arg5), set3.add(material);
      }), value4 = list2.pop(), value8 !== null && value8.renderEnd(), set3;
    }, this.compileAsync = function (arg2, arg3, arg4 = null) {
      const value46 = this.compile(arg2, arg3, arg4);
      return new Promise(resolve => {
        function fn28() {
          if (value46.forEach(function (item) {
            const currentProgram = properties.get(item).currentProgram;
            (currentProgram === void 0 || currentProgram.isReady()) && value46.delete(item);
          }), value46.size === 0) {
            resolve(arg2);
            return;
          }
          setTimeout(fn28, 10);
        }
        extensions.get("KHR_parallel_shader_compile") !== null ? fn28() : setTimeout(fn28, 10);
      });
    };
    let value44 = null;
    function fn11(arg2) {
      value44 && value44(arg2);
    }
    function fn12() {
      value45.stop();
    }
    function fn13() {
      value45.start();
    }
    const value45 = new fn_Wd();
    value45.setAnimationLoop(fn11), typeof self < "u" && value45.setContext(self), this.setAnimationLoop = function (arg2) {
      value44 = arg2, xr.setAnimationLoop(arg2), arg2 === null ? value45.stop() : value45.start();
    }, xr.addEventListener("sessionstart", fn12), xr.addEventListener("sessionend", fn13), this.render = function (arg2, camera) {
      if (camera !== void 0 && camera.isCamera !== !0) {
        fn_Ne("WebGLRenderer.render: camera is not an instance of THREE.Camera.");
        return;
      }
      if (value7 === !0) return;
      value8 !== null && value8.renderStart(arg2, camera);
      const value46 = xr.enabled === !0 && xr.isPresenting === !0,
        value47 = value5 !== null && (value9 === null || value46) && value5.begin(value6, value9);
      if (arg2.matrixWorldAutoUpdate === !0 && arg2.updateMatrixWorld(), camera.parent === null && camera.matrixWorldAutoUpdate === !0 && camera.updateMatrixWorld(), xr.enabled === !0 && xr.isPresenting === !0 && (value5 === null || value5.isCompositing() === !1) && (xr.cameraAutoUpdate === !0 && xr.updateCamera(camera), camera = xr.getCamera()), arg2.isScene === !0 && arg2.onBeforeRender(value6, arg2, camera, value9), value4 = value35.get(arg2, list2.length), value4.init(camera), value4.state.textureUnits = value28.getTextureUnits(), list2.push(value4), value22.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), camera.isArrayCamera ? value20.setFromArrayCamera(camera) : value19.setFromProjectionMatrix(value22, coordinateSystem, camera.reversedDepth), localClippingEnabled = this.localClippingEnabled, value21 = value36.init(this.clippingPlanes, localClippingEnabled), value3 = renderLists.get(arg2, list.length), value3.init(), list.push(value3), this.info.render.frame++, xr.enabled === !0 && xr.isPresenting === !0) {
        const depthSensingMesh = value6.xr.getDepthSensingMesh();
        depthSensingMesh !== null && fn14(depthSensingMesh, camera, -1 / 0, value6.sortObjects);
      }
      fn14(arg2, camera, 0, value6.sortObjects), value3.finish(), value8 !== null && value8.updateLights(value4.state.lightsArray), value6.sortObjects === !0 && value3.sort(value14, value15), value26 = xr.enabled === !1 || xr.isPresenting === !1 || xr.hasDepthSensing() === !1, value26 && value37.addToRenderList(value3, arg2), this.info.autoReset === !0 && this.info.reset(), value21 === !0 && value36.beginShadows();
      const shadowsArray = value4.state.shadowsArray;
      if (shadowMap.render(shadowsArray, arg2, camera), value21 === !0 && value36.endShadows(), (value47 && value5.hasRenderPass()) === !1) {
        const opaque = value3.opaque,
          transmissive = value3.transmissive;
        if (value4.setupLights(), camera.isArrayCamera) {
          const cameras = camera.cameras;
          if (transmissive.length > 0) for (let count4 = 0, length = cameras.length; count4 < length; count4++) {
            const value48 = cameras[count4];
            fn16(opaque, transmissive, arg2, value48);
          }
          value26 && value37.render(arg2);
          for (let count4 = 0, length = cameras.length; count4 < length; count4++) {
            const value48 = cameras[count4];
            fn15(value3, arg2, value48, value48.viewport);
          }
        } else transmissive.length > 0 && fn16(opaque, transmissive, arg2, camera), value26 && value37.render(arg2), fn15(value3, arg2, camera);
      }
      value9 !== null && count2 === 0 && (value28.updateMultisampleRenderTarget(value9), value28.updateRenderTargetMipmap(value9)), value47 && value5.end(value6), arg2.isScene === !0 && arg2.onAfterRender(value6, arg2, camera), value42.resetDefaultState(), id = -1, value10 = null, list2.pop(), list2.length > 0 ? (value4 = list2[list2.length - 1], value28.setTextureUnits(value4.state.textureUnits), value21 === !0 && value36.setGlobalState(value6.clippingPlanes, value4.state.camera)) : value4 = null, list.pop(), list.length > 0 ? value3 = list[list.length - 1] : value3 = null, value8 !== null && value8.renderEnd();
    };
    function fn14(arg2, arg3, renderOrder, arg4) {
      if (arg2.visible === !1) return;
      if (arg2.layers.test(arg3.layers)) {
        if (arg2.isGroup) renderOrder = arg2.renderOrder;else if (arg2.isLOD) arg2.autoUpdate === !0 && arg2.update(arg3);else if (arg2.isLight) value4.pushLight(arg2), arg2.castShadow && value4.pushShadow(arg2);else if (arg2.isSprite) {
          const value46 = arg3.isArrayCamera ? value20 : value19;
          if (!arg2.frustumCulled || arg2.intersectsFrustum(value46)) {
            arg4 && value24.setFromMatrixPosition(arg2.matrixWorld).applyMatrix4(value22);
            const value47 = value32.update(arg2),
              material = arg2.material;
            material.visible && value3.push(arg2, value47, material, renderOrder, value24.z, null, arg3);
          }
        } else if (arg2.isMesh || arg2.isLine || arg2.isPoints) {
          const value46 = arg3.isArrayCamera ? value20 : value19;
          if (!arg2.frustumCulled || arg2.intersectsFrustum(value46)) {
            const value47 = value32.update(arg2),
              material = arg2.material;
            if (arg4 && (arg2.boundingSphere !== void 0 ? (arg2.boundingSphere === null && arg2.computeBoundingSphere(), value24.copy(arg2.boundingSphere.center)) : (value47.boundingSphere === null && value47.computeBoundingSphere(), value24.copy(value47.boundingSphere.center)), value24.applyMatrix4(arg2.matrixWorld).applyMatrix4(value22)), Array.isArray(material)) {
              const groups = value47.groups;
              for (let count4 = 0, length = groups.length; count4 < length; count4++) {
                const value48 = groups[count4],
                  value49 = material[value48.materialIndex];
                value49 && value49.visible && value3.push(arg2, value47, value49, renderOrder, value24.z, value48, arg3);
              }
            } else material.visible && value3.push(arg2, value47, material, renderOrder, value24.z, null, arg3);
          }
        }
      }
      const children = arg2.children;
      for (let count4 = 0, length = children.length; count4 < length; count4++) fn14(children[count4], arg3, renderOrder, arg4);
    }
    function fn15(arg2, arg3, arg4, arg5) {
      const {
        opaque,
        transmissive,
        transparent
      } = arg2;
      value4.setupLightsView(arg4), value21 === !0 && value36.setGlobalState(value6.clippingPlanes, arg4), arg5 && state.viewport(value11.copy(arg5)), opaque.length > 0 && fn17(opaque, arg3, arg4), transmissive.length > 0 && fn17(transmissive, arg3, arg4), transparent.length > 0 && fn17(transparent, arg3, arg4), state.buffers.depth.setTest(!0), state.buffers.depth.setMask(!0), state.buffers.color.setMask(!0), state.setPolygonOffset(!1);
    }
    function fn16(arg2, arg3, arg4, arg5) {
      if ((arg4.isScene === !0 ? arg4.overrideMaterial : null) !== null) return;
      if (value4.state.transmissionRenderTarget[arg5.id] === void 0) {
        const value47 = extensions.has("EXT_color_buffer_half_float") || extensions.has("EXT_color_buffer_float");
        value4.state.transmissionRenderTarget[arg5.id] = new Class_In(1, 1, {
          generateMipmaps: !0,
          type: value47 ? type : const_jt,
          minFilter: minFilter2,
          samples: Math.max(4, capabilities.samples),
          stencilBuffer: stencil,
          resolveDepthBuffer: !1,
          resolveStencilBuffer: !1,
          storeMultisampledDepthBuffer: !1,
          storeMultisampledStencilBuffer: !1,
          colorSpace: const_Se.workingColorSpace
        });
      }
      const value46 = value4.state.transmissionRenderTarget[arg5.id],
        viewport = arg5.viewport || value11;
      value46.setSize(viewport.z * value6.transmissionResolutionScale, viewport.w * value6.transmissionResolutionScale);
      const renderTarget = value6.getRenderTarget(),
        activeCubeFace = value6.getActiveCubeFace(),
        activeMipmapLevel = value6.getActiveMipmapLevel();
      value6.setRenderTarget(value46), value6.getClearColor(value13), clearAlpha = value6.getClearAlpha(), clearAlpha < 1 && value6.setClearColor(16777215, .5), value6.clear(), value26 && value37.render(arg4);
      const toneMapping2 = value6.toneMapping;
      value6.toneMapping = toneMapping;
      const viewport2 = arg5.viewport;
      if (arg5.viewport !== void 0 && (arg5.viewport = void 0), value4.setupLightsView(arg5), value21 === !0 && value36.setGlobalState(value6.clippingPlanes, arg5), fn17(arg2, arg4, arg5), value28.updateMultisampleRenderTarget(value46), value28.updateRenderTargetMipmap(value46), extensions.has("WEBGL_multisampled_render_to_texture") === !1) {
        let value47 = !1;
        for (let count4 = 0, length = arg3.length; count4 < length; count4++) {
          const value48 = arg3[count4],
            {
              object,
              geometry,
              material,
              group
            } = value48;
          if (material.side === side3 && object.layers.test(arg5.layers)) {
            const side4 = material.side;
            material.side = side2, material.needsUpdate = !0, fn18(object, arg4, arg5, geometry, material, group), material.side = side4, material.needsUpdate = !0, value47 = !0;
          }
        }
        value47 === !0 && (value28.updateMultisampleRenderTarget(value46), value28.updateRenderTargetMipmap(value46));
      }
      value6.setRenderTarget(renderTarget, activeCubeFace, activeMipmapLevel), value6.setClearColor(value13, clearAlpha), viewport2 !== void 0 && (arg5.viewport = viewport2), value6.toneMapping = toneMapping2;
    }
    function fn17(arg2, arg3, arg4) {
      const value46 = arg3.isScene === !0 ? arg3.overrideMaterial : null;
      for (let count4 = 0, length = arg2.length; count4 < length; count4++) {
        const value47 = arg2[count4],
          {
            object,
            geometry,
            group
          } = value47;
        let material = value47.material;
        material.allowOverride === !0 && value46 !== null && (material = value46), object.layers.test(arg4.layers) && fn18(object, arg3, arg4, geometry, material, group);
      }
    }
    function fn18(arg2, arg3, arg4, arg5, arg6, arg7) {
      value8 !== null && arg6.isNodeMaterial && value8.setObject(arg2, arg6), arg2.onBeforeRender(value6, arg3, arg4, arg5, arg6, arg7), arg2.modelViewMatrix.multiplyMatrices(arg4.matrixWorldInverse, arg2.matrixWorld), arg2.normalMatrix.getNormalMatrix(arg2.modelViewMatrix), arg6.onBeforeRender(value6, arg3, arg4, arg5, arg2, arg7), arg6.transparent === !0 && arg6.side === side3 && arg6.forceSinglePass === !1 ? (arg6.side = side2, arg6.needsUpdate = !0, value6.renderBufferDirect(arg4, arg3, arg5, arg6, arg2, arg7), arg6.side = side, arg6.needsUpdate = !0, value6.renderBufferDirect(arg4, arg3, arg5, arg6, arg2, arg7), arg6.side = side3) : value6.renderBufferDirect(arg4, arg3, arg5, arg6, arg2, arg7), arg2.onAfterRender(value6, arg3, arg4, arg5, arg6, arg7);
    }
    function fn19(arg2) {
      let count4 = 0;
      for (const item of arg2) item.texture !== null && count4++;
      return count4;
    }
    function fn20(arg2, arg3, arg4) {
      arg3.isScene !== !0 && (arg3 = value25);
      const value46 = properties.get(arg2),
        lights = value4.state.lights,
        shadowsArray = value4.state.shadowsArray,
        version = lights.state.version,
        parameters = value33.getParameters(arg2, lights.state, shadowsArray, arg3, arg4, value4.state.lightProbeGridArray),
        programCacheKey = value33.getProgramCacheKey(parameters);
      let programs = value46.programs;
      value46.environment = arg2.isMeshStandardMaterial || arg2.isMeshLambertMaterial || arg2.isMeshPhongMaterial ? arg3.environment : null, value46.fog = arg3.fog;
      const value47 = arg2.isMeshStandardMaterial || arg2.isMeshLambertMaterial && !arg2.envMap || arg2.isMeshPhongMaterial && !arg2.envMap;
      value46.envMap = value29.get(arg2.envMap || value46.environment, value47), value46.envMapRotation = value46.environment !== null && arg2.envMap === null ? arg3.environmentRotation : arg2.envMapRotation, programs === void 0 && (arg2.addEventListener("dispose", fn7), programs = new Map(), value46.programs = programs, value46.programVariants = new Map());
      let currentProgram = programs.get(programCacheKey);
      if (currentProgram !== void 0) {
        if (value46.currentProgram === currentProgram && value46.lightsStateVersion === version) return fn23(arg2, parameters), currentProgram;
      } else parameters.uniforms = value33.getUniforms(arg2), value8 !== null && arg2.isNodeMaterial && value8.build(arg2, arg4, parameters), arg2.onBeforeCompile(parameters, value6), currentProgram = value33.acquireProgram(parameters, programCacheKey), programs.set(programCacheKey, currentProgram), value46.uniforms = parameters.uniforms;
      const uniforms = value46.uniforms;
      return (!arg2.isShaderMaterial && !arg2.isRawShaderMaterial || arg2.clipping === !0) && (uniforms.clippingPlanes = value36.uniform), fn23(arg2, parameters), value46.needsLights = fn26(arg2), value46.lightsStateVersion = version, value46.needsLights && (uniforms.ambientLightColor.value = lights.state.ambient, uniforms.lightProbe.value = lights.state.probe, uniforms.sunLights.value = lights.state.sun, uniforms.sunLightShadows.value = lights.state.sunShadow, uniforms.directionalLights.value = lights.state.directional, uniforms.directionalLightShadows.value = lights.state.directionalShadow, uniforms.spotLights.value = lights.state.spot, uniforms.spotLightShadows.value = lights.state.spotShadow, uniforms.rectAreaLights.value = lights.state.rectArea, uniforms.ltc_1.value = lights.state.rectAreaLTC1, uniforms.ltc_2.value = lights.state.rectAreaLTC2, uniforms.pointLights.value = lights.state.point, uniforms.pointLightShadows.value = lights.state.pointShadow, uniforms.hemisphereLights.value = lights.state.hemi, uniforms.sunShadowMatrix.value = lights.state.sunShadowMatrix, uniforms.sunShadowCascade.value = lights.state.sunShadowCascade, uniforms.directionalShadowMatrix.value = lights.state.directionalShadowMatrix, uniforms.spotLightMatrix.value = lights.state.spotLightMatrix, uniforms.spotLightMap.value = lights.state.spotLightMap, uniforms.pointShadowMatrix.value = lights.state.pointShadowMatrix), value46.numLightProbeGrids = fn19(value4.state.lightProbeGridArray), value46.currentProgram = currentProgram, value46.uniformsList = null, currentProgram;
    }
    function fn21(arg2, arg3, arg4, outputColorSpace, toneMapping2) {
      const value46 = properties.get(arg2),
        value47 = value46.currentProgram.id + "," + outputColorSpace + "," + toneMapping2;
      let currentProgram = value46.programVariants.get(value47);
      return currentProgram === void 0 ? (currentProgram = fn20(arg2, arg3, arg4), value46.programVariants.set(value47, currentProgram)) : (value46.currentProgram = currentProgram, value46.uniformsList = null, value46.outputColorSpace = outputColorSpace, value46.toneMapping = toneMapping2), currentProgram;
    }
    function fn22(arg2) {
      if (arg2.uniformsList === null) {
        const uniforms = arg2.currentProgram.getUniforms();
        arg2.uniformsList = Class_Vr.seqWithValue(uniforms.seq, arg2.uniforms);
      }
      return arg2.uniformsList;
    }
    function fn23(arg2, arg3) {
      const value46 = properties.get(arg2);
      value46.outputColorSpace = arg3.outputColorSpace, value46.batching = arg3.batching, value46.batchingColor = arg3.batchingColor, value46.instancing = arg3.instancing, value46.instancingColor = arg3.instancingColor, value46.instancingMorph = arg3.instancingMorph, value46.skinning = arg3.skinning, value46.morphTargets = arg3.morphTargets, value46.morphNormals = arg3.morphNormals, value46.morphColors = arg3.morphColors, value46.morphTargetsCount = arg3.morphTargetsCount, value46.numClippingPlanes = arg3.numClippingPlanes, value46.numIntersection = arg3.numClipIntersection, value46.vertexAlphas = arg3.vertexAlphas, value46.vertexTangents = arg3.vertexTangents, value46.toneMapping = arg3.toneMapping;
    }
    function fn24(arg2, arg3, arg4, arg5, arg6) {
      arg3.isScene !== !0 && (arg3 = value25), value28.resetTextureUnits();
      const fog = arg3.fog,
        value46 = arg5.isMeshStandardMaterial || arg5.isMeshLambertMaterial || arg5.isMeshPhongMaterial ? arg3.environment : null,
        value47 = value9 === null ? value6.outputColorSpace : value9.isXRRenderTarget === !0 ? value9.texture.colorSpace : const_Se.workingColorSpace,
        value48 = arg5.isMeshStandardMaterial || arg5.isMeshLambertMaterial && !arg5.envMap || arg5.isMeshPhongMaterial && !arg5.envMap,
        value49 = value29.get(arg5.envMap || value46, value48),
        value50 = arg5.vertexColors === !0 && !!arg4.attributes.color && arg4.attributes.color.itemSize === 4,
        value51 = !!arg4.attributes.tangent && (!!arg5.normalMap || arg5.anisotropy > 0),
        value52 = !!arg4.morphAttributes.position,
        value53 = !!arg4.morphAttributes.normal,
        value54 = !!arg4.morphAttributes.color;
      let toneMapping2 = toneMapping;
      arg5.toneMapped && (value9 === null || value9.isXRRenderTarget === !0) && (toneMapping2 = value6.toneMapping);
      const value55 = arg4.morphAttributes.position || arg4.morphAttributes.normal || arg4.morphAttributes.color,
        value56 = value55 !== void 0 ? value55.length : 0,
        value57 = properties.get(arg5),
        lights = value4.state.lights;
      if (value21 === !0 && (localClippingEnabled === !0 || arg2 !== value10)) {
        const value63 = arg2 === value10 && arg5.id === id;
        value36.setState(arg5, arg2, value63);
      }
      let value58 = !1,
        value59 = !1;
      arg5.version === value57.__version ? value57.needsLights && value57.lightsStateVersion !== lights.state.version || arg6.isBatchedMesh && value57.batching === !1 || !arg6.isBatchedMesh && value57.batching === !0 || arg6.isBatchedMesh && value57.batchingColor === !0 && arg6._colorsTexture === null || arg6.isBatchedMesh && value57.batchingColor === !1 && arg6._colorsTexture !== null || arg6.isInstancedMesh && value57.instancing === !1 || !arg6.isInstancedMesh && value57.instancing === !0 || arg6.isSkinnedMesh && value57.skinning === !1 || !arg6.isSkinnedMesh && value57.skinning === !0 || arg6.isInstancedMesh && value57.instancingColor === !0 && arg6.instanceColor === null || arg6.isInstancedMesh && value57.instancingColor === !1 && arg6.instanceColor !== null || arg6.isInstancedMesh && value57.instancingMorph === !0 && arg6.morphTexture === null || arg6.isInstancedMesh && value57.instancingMorph === !1 && arg6.morphTexture !== null || value57.envMap !== value49 || arg5.fog === !0 && value57.fog !== fog || value57.numClippingPlanes !== void 0 && (value57.numClippingPlanes !== value36.numPlanes || value57.numIntersection !== value36.numIntersection) || value57.vertexAlphas !== value50 || value57.vertexTangents !== value51 || value57.morphTargets !== value52 || value57.morphNormals !== value53 || value57.morphColors !== value54 || value57.morphTargetsCount !== value56 || value57.numLightProbeGrids !== fn19(value4.state.lightProbeGridArray) ? value58 = !0 : (value57.outputColorSpace !== value47 || value57.toneMapping !== toneMapping2) && (value59 = !0) : (value58 = !0, value57.__version = arg5.version);
      let currentProgram = value57.currentProgram;
      (value58 === !0 || value59 === !0) && (currentProgram = value59 === !0 ? fn21(arg5, arg3, arg6, value47, toneMapping2) : fn20(arg5, arg3, arg6), value8 && arg5.isNodeMaterial && value8.onUpdateProgram(arg5, currentProgram, value57));
      let value60 = !1,
        value61 = !1,
        value62 = !1;
      const uniforms = currentProgram.getUniforms(),
        uniforms2 = value57.uniforms;
      if (state.useProgram(currentProgram.program) && (value60 = !0, value61 = !0, value62 = !0), arg5.id !== id && (id = arg5.id, value61 = !0), value60 || value10 !== arg2) {
        state.buffers.depth.getReversed() && arg2.reversedDepth !== !0 && (arg2._reversedDepth = !0, arg2.updateProjectionMatrix()), uniforms.setValue(value27, "projectionMatrix", arg2.projectionMatrix), uniforms.setValue(value27, "viewMatrix", arg2.matrixWorldInverse);
        const cameraPosition = uniforms.map.cameraPosition;
        cameraPosition !== void 0 && cameraPosition.setValue(value27, value23.setFromMatrixPosition(arg2.matrixWorld)), capabilities.logarithmicDepthBuffer && uniforms.setValue(value27, "logDepthBufFC", 2 / (Math.log(arg2.far + 1) / Math.LN2)), (arg5.isMeshPhongMaterial || arg5.isMeshToonMaterial || arg5.isMeshLambertMaterial || arg5.isMeshBasicMaterial || arg5.isMeshStandardMaterial || arg5.isShaderMaterial) && uniforms.setValue(value27, "isOrthographic", arg2.isOrthographicCamera === !0), value10 !== arg2 && (value10 = arg2, value61 = !0, value62 = !0);
      }
      if (value57.needsLights && (lights.state.sunShadowMap.length > 0 && uniforms.setValue(value27, "sunShadowMap", lights.state.sunShadowMap, value28), lights.state.directionalShadowMap.length > 0 && uniforms.setValue(value27, "directionalShadowMap", lights.state.directionalShadowMap, value28), lights.state.spotShadowMap.length > 0 && uniforms.setValue(value27, "spotShadowMap", lights.state.spotShadowMap, value28), lights.state.pointShadowMap.length > 0 && uniforms.setValue(value27, "pointShadowMap", lights.state.pointShadowMap, value28)), arg6.isSkinnedMesh) {
        uniforms.setOptional(value27, arg6, "bindMatrix"), uniforms.setOptional(value27, arg6, "bindMatrixInverse");
        const skeleton = arg6.skeleton;
        skeleton && (skeleton.boneTexture === null && skeleton.computeBoneTexture(), uniforms.setValue(value27, "boneTexture", skeleton.boneTexture, value28));
      }
      arg6.isBatchedMesh && (uniforms.setOptional(value27, arg6, "batchingTexture"), uniforms.setValue(value27, "batchingTexture", arg6._matricesTexture, value28), uniforms.setOptional(value27, arg6, "batchingIdTexture"), uniforms.setValue(value27, "batchingIdTexture", arg6._indirectTexture, value28), uniforms.setOptional(value27, arg6, "batchingColorTexture"), arg6._colorsTexture !== null && uniforms.setValue(value27, "batchingColorTexture", arg6._colorsTexture, value28));
      const morphAttributes = arg4.morphAttributes;
      if ((morphAttributes.position !== void 0 || morphAttributes.normal !== void 0 || morphAttributes.color !== void 0) && value38.update(arg6, arg4, currentProgram), (value61 || value57.receiveShadow !== arg6.receiveShadow) && (value57.receiveShadow = arg6.receiveShadow, uniforms.setValue(value27, "receiveShadow", arg6.receiveShadow)), (arg5.isMeshStandardMaterial || arg5.isMeshLambertMaterial || arg5.isMeshPhongMaterial) && arg5.envMap === null && arg3.environment !== null && (uniforms2.envMapIntensity.value = arg3.environmentIntensity), uniforms2.dfgLUT !== void 0 && (uniforms2.dfgLUT.value = fn_Sv3()), value61) {
        if (uniforms.setValue(value27, "toneMappingExposure", value6.toneMappingExposure), value57.needsLights && fn25(uniforms2, value62), fog && arg5.fog === !0 && value34.refreshFogUniforms(uniforms2, fog), value34.refreshMaterialUniforms(uniforms2, arg5, count3, height, value4.state.transmissionRenderTarget[arg2.id]), value57.needsLights && value57.numLightProbeGrids > 0) {
          const value63 = value2;
          let length = 0;
          for (const item of value4.state.lightProbeGridArray) item.texture !== null && (value63.textures[length] = item.texture, value63.min[length] = item.boundingBox.min, value63.max[length] = item.boundingBox.max, value63.resolution[length] = item.resolution, length++);
          for (const value64 in value63) value63[value64].length = length;
          uniforms2.probesSH.value = value63.textures, uniforms2.probesMin.value = value63.min, uniforms2.probesMax.value = value63.max, uniforms2.probesResolution.value = value63.resolution;
        }
        Class_Vr.upload(value27, fn22(value57), uniforms2, value28);
      }
      if (arg5.isShaderMaterial && arg5.uniformsNeedUpdate === !0 && (Class_Vr.upload(value27, fn22(value57), uniforms2, value28), arg5.uniformsNeedUpdate = !1), arg5.isSpriteMaterial && uniforms.setValue(value27, "center", arg6.center), uniforms.setValue(value27, "modelViewMatrix", arg6.modelViewMatrix), uniforms.setValue(value27, "normalMatrix", arg6.normalMatrix), uniforms.setValue(value27, "modelMatrix", arg6.matrixWorld), arg5.uniformsGroups !== void 0) {
        const uniformsGroups = arg5.uniformsGroups;
        for (let count4 = 0, length = uniformsGroups.length; count4 < length; count4++) {
          const value63 = uniformsGroups[count4];
          value43.update(value63, currentProgram), value43.bind(value63, currentProgram);
        }
      }
      return currentProgram;
    }
    function fn25(arg2, needsUpdate) {
      arg2.ambientLightColor.needsUpdate = needsUpdate, arg2.lightProbe.needsUpdate = needsUpdate, arg2.sunLights.needsUpdate = needsUpdate, arg2.sunLightShadows.needsUpdate = needsUpdate, arg2.directionalLights.needsUpdate = needsUpdate, arg2.directionalLightShadows.needsUpdate = needsUpdate, arg2.pointLights.needsUpdate = needsUpdate, arg2.pointLightShadows.needsUpdate = needsUpdate, arg2.spotLights.needsUpdate = needsUpdate, arg2.spotLightShadows.needsUpdate = needsUpdate, arg2.rectAreaLights.needsUpdate = needsUpdate, arg2.hemisphereLights.needsUpdate = needsUpdate;
    }
    function fn26(arg2) {
      return arg2.isMeshLambertMaterial || arg2.isMeshToonMaterial || arg2.isMeshPhongMaterial || arg2.isMeshStandardMaterial || arg2.isShadowMaterial || arg2.isShaderMaterial && arg2.lights === !0;
    }
    this.getActiveCubeFace = function () {
      return count;
    }, this.getActiveMipmapLevel = function () {
      return count2;
    }, this.getRenderTarget = function () {
      return value9;
    }, this.setRenderTargetTextures = function (arg2, __webglTexture, arg3) {
      const value46 = properties.get(arg2);
      value46.__autoAllocateDepthBuffer = arg2.resolveDepthBuffer === !1, value46.__autoAllocateDepthBuffer === !1 && (value46.__useRenderToTexture = !1), properties.get(arg2.texture).__webglTexture = __webglTexture, properties.get(arg2.depthTexture).__webglTexture = value46.__autoAllocateDepthBuffer ? void 0 : arg3, value46.__hasExternalTextures = !0;
    }, this.setRenderTargetFramebuffer = function (arg2, __webglFramebuffer) {
      const value46 = properties.get(arg2);
      value46.__webglFramebuffer = __webglFramebuffer, value46.__useDefaultFramebuffer = __webglFramebuffer === void 0;
    }, this.setRenderTarget = function (arg2, arg3 = 0, arg4 = 0) {
      value9 = arg2, count = arg3, count2 = arg4;
      let __webglMultisampledFramebuffer = null,
        value46 = !1,
        value47 = !1;
      if (arg2) {
        const value48 = properties.get(arg2);
        if (value48.__useDefaultFramebuffer !== void 0) {
          state.bindFramebuffer(value27.FRAMEBUFFER, value48.__webglFramebuffer), value11.copy(arg2.viewport), value12.copy(arg2.scissor), scissorTest = arg2.scissorTest, state.viewport(value11), state.scissor(value12), state.setScissorTest(scissorTest), id = -1;
          return;
        } else if (value48.__webglFramebuffer === void 0) value28.setupRenderTarget(arg2);else if (value48.__hasExternalTextures) value28.rebindTextures(arg2, properties.get(arg2.texture).__webglTexture, properties.get(arg2.depthTexture).__webglTexture);else if (arg2.depthBuffer) {
          const depthTexture = arg2.depthTexture;
          if (value48.__boundDepthTexture !== depthTexture) {
            if (depthTexture !== null && properties.has(depthTexture) && (arg2.width !== depthTexture.image.width || arg2.height !== depthTexture.image.height)) throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");
            value28.setupDepthRenderbuffer(arg2);
          }
        }
        const texture = arg2.texture;
        (texture.isData3DTexture || texture.isDataArrayTexture || texture.isCompressedArrayTexture) && (value47 = !0);
        const __webglFramebuffer = properties.get(arg2).__webglFramebuffer;
        arg2.isWebGLCubeRenderTarget ? (Array.isArray(__webglFramebuffer[arg3]) ? __webglMultisampledFramebuffer = __webglFramebuffer[arg3][arg4] : __webglMultisampledFramebuffer = __webglFramebuffer[arg3], value46 = !0) : arg2.samples > 0 && value28.useMultisampledRTT(arg2) === !1 ? __webglMultisampledFramebuffer = properties.get(arg2).__webglMultisampledFramebuffer : Array.isArray(__webglFramebuffer) ? __webglMultisampledFramebuffer = __webglFramebuffer[arg4] : __webglMultisampledFramebuffer = __webglFramebuffer, value11.copy(arg2.viewport), value12.copy(arg2.scissor), scissorTest = arg2.scissorTest;
      } else value11.copy(value16).multiplyScalar(count3).floor(), value12.copy(value17).multiplyScalar(count3).floor(), scissorTest = value18;
      if (arg4 !== 0 && (__webglMultisampledFramebuffer = framebuffer), state.bindFramebuffer(value27.FRAMEBUFFER, __webglMultisampledFramebuffer) && state.drawBuffers(arg2, __webglMultisampledFramebuffer), state.viewport(value11), state.scissor(value12), state.setScissorTest(scissorTest), value46) {
        const value48 = properties.get(arg2.texture);
        value27.framebufferTexture2D(value27.FRAMEBUFFER, value27.COLOR_ATTACHMENT0, value27.TEXTURE_CUBE_MAP_POSITIVE_X + arg3, value48.__webglTexture, arg4);
      } else if (value47) {
        const value48 = arg3;
        for (let count4 = 0; count4 < arg2.textures.length; count4++) {
          const value49 = properties.get(arg2.textures[count4]);
          value27.framebufferTextureLayer(value27.FRAMEBUFFER, value27.COLOR_ATTACHMENT0 + count4, value49.__webglTexture, arg4, value48);
        }
      } else if (arg2 !== null && arg4 !== 0) {
        const value48 = properties.get(arg2.texture);
        value27.framebufferTexture2D(value27.FRAMEBUFFER, value27.COLOR_ATTACHMENT0, value27.TEXTURE_2D, value48.__webglTexture, arg4);
      }
      id = -1;
    };
    function fn27(arg2) {
      const value46 = properties.get(arg2);
      return (value46.__readFormat !== arg2.format || value46.__readType !== arg2.type) && (value46.__readFormat = arg2.format, value46.__readType = arg2.type, value46.__formatReadable = capabilities.textureFormatReadable(arg2.format), value46.__typeReadable = capabilities.textureTypeReadable(arg2.type)), value46;
    }
    this.readRenderTargetPixels = function (arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9 = 0) {
      if (!(arg2 && arg2.isWebGLRenderTarget)) {
        fn_Ne("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
        return;
      }
      let __webglFramebuffer = properties.get(arg2).__webglFramebuffer;
      if (arg2.isWebGLCubeRenderTarget && arg8 !== void 0 && (__webglFramebuffer = __webglFramebuffer[arg8], Array.isArray(__webglFramebuffer) && (__webglFramebuffer = __webglFramebuffer[0])), __webglFramebuffer) {
        state.bindFramebuffer(value27.FRAMEBUFFER, __webglFramebuffer);
        try {
          const value46 = arg2.textures[arg9],
            format4 = value46.format,
            type2 = value46.type;
          arg2.textures.length > 1 && value27.readBuffer(value27.COLOR_ATTACHMENT0 + arg9);
          const value47 = fn27(value46);
          if (value47.__formatReadable === !1) {
            fn_Ne("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");
            return;
          }
          if (value47.__typeReadable === !1) {
            fn_Ne("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");
            return;
          }
          arg3 >= 0 && arg3 <= arg2.width - arg5 && arg4 >= 0 && arg4 <= arg2.height - arg6 && value27.readPixels(arg3, arg4, arg5, arg6, value41.convert(format4), value41.convert(type2), arg7);
        } finally {
          const value46 = value9 !== null ? properties.get(value9).__webglFramebuffer : null;
          state.bindFramebuffer(value27.FRAMEBUFFER, value46);
        }
      }
    }, this.readRenderTargetPixelsAsync = async function (arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9 = 0) {
      if (!(arg2 && arg2.isWebGLRenderTarget)) throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");
      let __webglFramebuffer = properties.get(arg2).__webglFramebuffer;
      if (arg2.isWebGLCubeRenderTarget && arg8 !== void 0 && (__webglFramebuffer = __webglFramebuffer[arg8], Array.isArray(__webglFramebuffer) && (__webglFramebuffer = __webglFramebuffer[0])), __webglFramebuffer) if (arg3 >= 0 && arg3 <= arg2.width - arg5 && arg4 >= 0 && arg4 <= arg2.height - arg6) {
        state.bindFramebuffer(value27.FRAMEBUFFER, __webglFramebuffer);
        const value46 = arg2.textures[arg9],
          format4 = value46.format,
          type2 = value46.type;
        arg2.textures.length > 1 && value27.readBuffer(value27.COLOR_ATTACHMENT0 + arg9);
        const value47 = fn27(value46);
        if (value47.__formatReadable === !1) throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");
        if (value47.__typeReadable === !1) throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");
        const buffer = value27.createBuffer();
        value27.bindBuffer(value27.PIXEL_PACK_BUFFER, buffer), value27.bufferData(value27.PIXEL_PACK_BUFFER, arg7.byteLength, value27.STREAM_READ), value27.readPixels(arg3, arg4, arg5, arg6, value41.convert(format4), value41.convert(type2), 0), value27.bindBuffer(value27.PIXEL_PACK_BUFFER, null);
        const value48 = value9 !== null ? properties.get(value9).__webglFramebuffer : null;
        state.bindFramebuffer(value27.FRAMEBUFFER, value48);
        const value49 = value27.fenceSync(value27.SYNC_GPU_COMMANDS_COMPLETE, 0);
        return value27.flush(), await fn_xp(value27, value49, 4), value27.bindBuffer(value27.PIXEL_PACK_BUFFER, buffer), value27.getBufferSubData(value27.PIXEL_PACK_BUFFER, 0, arg7), value27.bindBuffer(value27.PIXEL_PACK_BUFFER, null), value27.deleteBuffer(buffer), value27.deleteSync(value49), arg7;
      } else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.");
    }, this.copyFramebufferToTexture = function (arg2, arg3 = null, arg4 = 0) {
      const value46 = Math.pow(2, -arg4),
        value47 = Math.floor(arg2.image.width * value46),
        value48 = Math.floor(arg2.image.height * value46),
        value49 = arg3 !== null ? arg3.x : 0,
        value50 = arg3 !== null ? arg3.y : 0;
      value28.setTexture2D(arg2, 0), value27.copyTexSubImage2D(value27.TEXTURE_2D, arg4, 0, 0, value49, value50, value47, value48), state.unbindTexture();
    }, this.copyTextureToTexture = function (arg2, arg3, arg4 = null, arg5 = null, arg6 = 0, arg7 = 0) {
      let value46, value47, depth2, value48, value49, value50, value51, value52, value53;
      const value54 = arg2.isCompressedTexture ? arg2.mipmaps[arg7] : arg2.image;
      if (arg4 !== null) value46 = arg4.max.x - arg4.min.x, value47 = arg4.max.y - arg4.min.y, depth2 = arg4.isBox3 ? arg4.max.z - arg4.min.z : 1, value48 = arg4.min.x, value49 = arg4.min.y, value50 = arg4.isBox3 ? arg4.min.z : 0;else {
        const value57 = Math.pow(2, -arg6);
        value46 = Math.floor(value54.width * value57), value47 = Math.floor(value54.height * value57), arg2.isDataArrayTexture ? depth2 = value54.depth : arg2.isData3DTexture ? depth2 = Math.floor(value54.depth * value57) : depth2 = 1, value48 = 0, value49 = 0, value50 = 0;
      }
      arg5 !== null ? (value51 = arg5.x, value52 = arg5.y, value53 = arg5.z) : (value51 = 0, value52 = 0, value53 = 0);
      const value55 = value41.convert(arg3.format),
        value56 = value41.convert(arg3.type);
      let TEXTURE_2D_ARRAY;
      arg3.isData3DTexture ? (value28.setTexture3D(arg3, 0), TEXTURE_2D_ARRAY = value27.TEXTURE_3D) : arg3.isDataArrayTexture || arg3.isCompressedArrayTexture ? (value28.setTexture2DArray(arg3, 0), TEXTURE_2D_ARRAY = value27.TEXTURE_2D_ARRAY) : (value28.setTexture2D(arg3, 0), TEXTURE_2D_ARRAY = value27.TEXTURE_2D), state.activeTexture(value27.TEXTURE0), state.pixelStorei(value27.UNPACK_FLIP_Y_WEBGL, arg3.flipY), state.pixelStorei(value27.UNPACK_PREMULTIPLY_ALPHA_WEBGL, arg3.premultiplyAlpha), state.pixelStorei(value27.UNPACK_ALIGNMENT, arg3.unpackAlignment);
      const parameter = state.getParameter(value27.UNPACK_ROW_LENGTH),
        parameter2 = state.getParameter(value27.UNPACK_IMAGE_HEIGHT),
        parameter3 = state.getParameter(value27.UNPACK_SKIP_PIXELS),
        parameter4 = state.getParameter(value27.UNPACK_SKIP_ROWS),
        parameter5 = state.getParameter(value27.UNPACK_SKIP_IMAGES);
      state.pixelStorei(value27.UNPACK_ROW_LENGTH, value54.width), state.pixelStorei(value27.UNPACK_IMAGE_HEIGHT, value54.height), state.pixelStorei(value27.UNPACK_SKIP_PIXELS, value48), state.pixelStorei(value27.UNPACK_SKIP_ROWS, value49), state.pixelStorei(value27.UNPACK_SKIP_IMAGES, value50);
      const isDataArrayTexture = arg2.isDataArrayTexture || arg2.isData3DTexture,
        isDataArrayTexture2 = arg3.isDataArrayTexture || arg3.isData3DTexture;
      if (arg2.isDepthTexture) {
        const value57 = properties.get(arg2),
          value58 = properties.get(arg3),
          value59 = properties.get(value57.__renderTarget),
          value60 = properties.get(value58.__renderTarget);
        state.bindFramebuffer(value27.READ_FRAMEBUFFER, value59.__webglFramebuffer), state.bindFramebuffer(value27.DRAW_FRAMEBUFFER, value60.__webglFramebuffer);
        for (let count4 = 0; count4 < depth2; count4++) isDataArrayTexture && (value27.framebufferTextureLayer(value27.READ_FRAMEBUFFER, value27.COLOR_ATTACHMENT0, properties.get(arg2).__webglTexture, arg6, value50 + count4), value27.framebufferTextureLayer(value27.DRAW_FRAMEBUFFER, value27.COLOR_ATTACHMENT0, properties.get(arg3).__webglTexture, arg7, value53 + count4)), value27.blitFramebuffer(value48, value49, value48 + value46, value49 + value47, value51, value52, value51 + value46, value52 + value47, value27.DEPTH_BUFFER_BIT, value27.NEAREST);
        state.bindFramebuffer(value27.READ_FRAMEBUFFER, null), state.bindFramebuffer(value27.DRAW_FRAMEBUFFER, null);
      } else if (arg6 !== 0 || arg2.isRenderTargetTexture || properties.has(arg2)) {
        const value57 = properties.get(arg2),
          value58 = properties.get(arg3);
        state.bindFramebuffer(value27.READ_FRAMEBUFFER, framebuffer2), state.bindFramebuffer(value27.DRAW_FRAMEBUFFER, framebuffer3);
        for (let count4 = 0; count4 < depth2; count4++) isDataArrayTexture ? value27.framebufferTextureLayer(value27.READ_FRAMEBUFFER, value27.COLOR_ATTACHMENT0, value57.__webglTexture, arg6, value50 + count4) : value27.framebufferTexture2D(value27.READ_FRAMEBUFFER, value27.COLOR_ATTACHMENT0, value27.TEXTURE_2D, value57.__webglTexture, arg6), isDataArrayTexture2 ? value27.framebufferTextureLayer(value27.DRAW_FRAMEBUFFER, value27.COLOR_ATTACHMENT0, value58.__webglTexture, arg7, value53 + count4) : value27.framebufferTexture2D(value27.DRAW_FRAMEBUFFER, value27.COLOR_ATTACHMENT0, value27.TEXTURE_2D, value58.__webglTexture, arg7), arg6 !== 0 ? value27.blitFramebuffer(value48, value49, value48 + value46, value49 + value47, value51, value52, value51 + value46, value52 + value47, value27.COLOR_BUFFER_BIT, value27.NEAREST) : isDataArrayTexture2 ? value27.copyTexSubImage3D(TEXTURE_2D_ARRAY, arg7, value51, value52, value53 + count4, value48, value49, value46, value47) : value27.copyTexSubImage2D(TEXTURE_2D_ARRAY, arg7, value51, value52, value48, value49, value46, value47);
        state.bindFramebuffer(value27.READ_FRAMEBUFFER, null), state.bindFramebuffer(value27.DRAW_FRAMEBUFFER, null);
      } else isDataArrayTexture2 ? arg2.isDataTexture || arg2.isData3DTexture ? value27.texSubImage3D(TEXTURE_2D_ARRAY, arg7, value51, value52, value53, value46, value47, depth2, value55, value56, value54.data) : arg3.isCompressedArrayTexture ? value27.compressedTexSubImage3D(TEXTURE_2D_ARRAY, arg7, value51, value52, value53, value46, value47, depth2, value55, value54.data) : value27.texSubImage3D(TEXTURE_2D_ARRAY, arg7, value51, value52, value53, value46, value47, depth2, value55, value56, value54) : arg2.isDataTexture ? value27.texSubImage2D(value27.TEXTURE_2D, arg7, value51, value52, value46, value47, value55, value56, value54.data) : arg2.isCompressedTexture ? value27.compressedTexSubImage2D(value27.TEXTURE_2D, arg7, value51, value52, value54.width, value54.height, value55, value54.data) : value27.texSubImage2D(value27.TEXTURE_2D, arg7, value51, value52, value46, value47, value55, value56, value54);
      state.pixelStorei(value27.UNPACK_ROW_LENGTH, parameter), state.pixelStorei(value27.UNPACK_IMAGE_HEIGHT, parameter2), state.pixelStorei(value27.UNPACK_SKIP_PIXELS, parameter3), state.pixelStorei(value27.UNPACK_SKIP_ROWS, parameter4), state.pixelStorei(value27.UNPACK_SKIP_IMAGES, parameter5), arg7 === 0 && arg3.generateMipmaps === !0 && arg3.mipmapsAutoUpdate === !0 && value27.generateMipmap(TEXTURE_2D_ARRAY), state.unbindTexture();
    }, this.initRenderTarget = function (arg2) {
      properties.get(arg2).__webglFramebuffer === void 0 && value28.setupRenderTarget(arg2);
    }, this.initTexture = function (arg2) {
      arg2.isCubeTexture ? value28.setTextureCube(arg2, 0) : arg2.isData3DTexture ? value28.setTexture3D(arg2, 0) : arg2.isDataArrayTexture || arg2.isCompressedArrayTexture ? value28.setTexture2DArray(arg2, 0) : value28.setTexture2D(arg2, 0), state.unbindTexture();
    }, this.resetState = function () {
      count = 0, count2 = 0, value9 = null, state.reset(), value42.reset();
    }, typeof __THREE_DEVTOOLS__ < "u" && __THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe", {
      detail: this
    }));
  }
  get coordinateSystem() {
    return coordinateSystem;
  }
  get outputColorSpace() {
    return this._outputColorSpace;
  }
  set outputColorSpace(_outputColorSpace) {
    this._outputColorSpace = _outputColorSpace;
    const context = this.getContext();
    context.drawingBufferColorSpace = const_Se._getDrawingBufferColorSpace(_outputColorSpace), context.unpackColorSpace = const_Se._getUnpackColorSpace();
  }
}
