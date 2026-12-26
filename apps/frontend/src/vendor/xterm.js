import "./xterm.css";


var defineProperty = Object.defineProperty;

var getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;

var fn_uo = (arg, arg2) => {
  for (var value in arg2) defineProperty(arg, value, {
    get: arg2[value],
    enumerable: !0
  });
};

var fn_ie = (arg, arg2, arg3, arg4) => {
  for (var value = arg4 > 1 ? void 0 : arg4 ? getOwnPropertyDescriptor(arg2, arg3) : arg2, value2 = arg.length - 1, value3; value2 >= 0; value2--) (value3 = arg[value2]) && (value = (arg4 ? value3(arg2, arg3, value) : value3(value)) || value);
  return arg4 && value && defineProperty(arg2, arg3, value), value;
};

var fn_k = (arg, arg2) => (arg3, arg4) => arg2(arg3, arg4, arg);

var TerminalInputText = "Terminal input";

var const_Hi = {
  get: () => TerminalInputText,
  set: arg => TerminalInputText = arg
};

var const_Fs = "Too much output to announce, navigate to rows manually to read";

var const_zi = {
  get: () => const_Fs,
  set: arg => const_Fs = arg
};

function fn__o(arg) {
  return arg.replace(/\r?\n/g, "\r");
}

function fn_fo(arg, arg2) {
  return arg2 ? "\x1B[200~" + arg + "\x1B[201~" : arg;
}

function fn_po(arg, arg2) {
  arg.clipboardData && arg.clipboardData.setData("text/plain", arg2.selectionText), arg.preventDefault();
}

function fn_go(arg, arg2, arg3, arg4) {
  if (arg.stopPropagation(), arg.clipboardData) {
    let data = arg.clipboardData.getData("text/plain");
    fn_Kr(data, arg2, arg3, arg4);
  }
}

function fn_Kr(arg, arg2, arg3, arg4) {
  arg = fn__o(arg), arg = fn_fo(arg, arg3.decPrivateModes.bracketedPasteMode && arg4.rawOptions.ignoreBracketedPasteMode !== !0), arg3.triggerDataEvent(arg, !0), arg2.value = "";
}

function fn_Ur(arg, arg2, arg3) {
  let boundingClientRect = arg3.getBoundingClientRect(),
    value = arg.clientX - boundingClientRect.left - 10,
    value2 = arg.clientY - boundingClientRect.top - 10;
  arg2.style.width = "20px", arg2.style.height = "20px", arg2.style.left = `${value}px`, arg2.style.top = `${value2}px`, arg2.style.zIndex = "1000", arg2.focus();
}

function fn_Ss(arg, selectionText, arg2, arg3, arg4) {
  fn_Ur(arg, selectionText, arg2), arg4 && arg3.rightClickSelect(arg), selectionText.value = arg3.selectionText, selectionText.select();
}

function fn_at(arg) {
  return arg > 65535 ? (arg -= 65536, String.fromCharCode((arg >> 10) + 55296) + String.fromCharCode(arg % 1024 + 56320)) : String.fromCharCode(arg);
}

function fn_mi(arg, arg2 = 0, arg3 = arg.length) {
  let value = "";
  for (let value2 = arg2; value2 < arg3; ++value2) {
    let value3 = arg[value2];
    value3 > 65535 ? (value3 -= 65536, value += String.fromCharCode((value3 >> 10) + 55296) + String.fromCharCode(value3 % 1024 + 56320)) : value += String.fromCharCode(value3);
  }
  return value;
}

var Class_vo = class {
  constructor() {
    this._interim = 0;
  }
  clear() {
    this._interim = 0;
  }
  decode(arg, arg2) {
    let length = arg.length;
    if (!length) return 0;
    let count = 0,
      count2 = 0;
    if (this._interim) {
      let value = arg.charCodeAt(count2++);
      56320 <= value && value <= 57343 ? arg2[count++] = (this._interim - 55296) * 1024 + value - 56320 + 65536 : (arg2[count++] = this._interim, arg2[count++] = value), this._interim = 0;
    }
    for (let value = count2; value < length; ++value) {
      let _interim = arg.charCodeAt(value);
      if (55296 <= _interim && _interim <= 56319) {
        if (++value >= length) return this._interim = _interim, count;
        let value2 = arg.charCodeAt(value);
        56320 <= value2 && value2 <= 57343 ? arg2[count++] = (_interim - 55296) * 1024 + value2 - 56320 + 65536 : (arg2[count++] = _interim, arg2[count++] = value2);
        continue;
      }
      _interim !== 65279 && (arg2[count++] = _interim);
    }
    return count;
  }
};

var Class_mo = class {
  constructor() {
    this.interim = new Uint8Array(3);
  }
  clear() {
    this.interim.fill(0);
  }
  decode(arg, arg2) {
    let length = arg.length;
    if (!length) return 0;
    let count = 0,
      value,
      value2,
      value3,
      value4,
      count2 = 0,
      count3 = 0;
    if (this.interim[0]) {
      let value7 = !1,
        value8 = this.interim[0];
      value8 &= (value8 & 224) === 192 ? 31 : (value8 & 240) === 224 ? 15 : 7;
      let count4 = 0,
        value9;
      for (; (value9 = this.interim[++count4] & 63) && count4 < 4;) value8 <<= 6, value8 |= value9;
      let value10 = (this.interim[0] & 224) === 192 ? 2 : (this.interim[0] & 240) === 224 ? 3 : 4,
        value11 = value10 - count4;
      for (; count3 < value11;) {
        if (count3 >= length) return 0;
        if (value9 = arg[count3++], (value9 & 192) !== 128) {
          count3--, value7 = !0;
          break;
        } else this.interim[count4++] = value9, value8 <<= 6, value8 |= value9 & 63;
      }
      value7 || (value10 === 2 ? value8 < 128 ? count3-- : arg2[count++] = value8 : value10 === 3 ? value8 < 2048 || value8 >= 55296 && value8 <= 57343 || value8 === 65279 || (arg2[count++] = value8) : value8 < 65536 || value8 > 1114111 || (arg2[count++] = value8)), this.interim.fill(0);
    }
    let value5 = length - 4,
      value6 = count3;
    for (; value6 < length;) {
      for (; value6 < value5 && !((value = arg[value6]) & 128) && !((value2 = arg[value6 + 1]) & 128) && !((value3 = arg[value6 + 2]) & 128) && !((value4 = arg[value6 + 3]) & 128);) arg2[count++] = value, arg2[count++] = value2, arg2[count++] = value3, arg2[count++] = value4, value6 += 4;
      if (value = arg[value6++], value < 128) arg2[count++] = value;else if ((value & 224) === 192) {
        if (value6 >= length) return this.interim[0] = value, count;
        if (value2 = arg[value6++], (value2 & 192) !== 128) {
          value6--;
          continue;
        }
        if (count2 = (value & 31) << 6 | value2 & 63, count2 < 128) {
          value6--;
          continue;
        }
        arg2[count++] = count2;
      } else if ((value & 240) === 224) {
        if (value6 >= length) return this.interim[0] = value, count;
        if (value2 = arg[value6++], (value2 & 192) !== 128) {
          value6--;
          continue;
        }
        if (value6 >= length) return this.interim[0] = value, this.interim[1] = value2, count;
        if (value3 = arg[value6++], (value3 & 192) !== 128) {
          value6--;
          continue;
        }
        if (count2 = (value & 15) << 12 | (value2 & 63) << 6 | value3 & 63, count2 < 2048 || count2 >= 55296 && count2 <= 57343 || count2 === 65279) continue;
        arg2[count++] = count2;
      } else if ((value & 248) === 240) {
        if (value6 >= length) return this.interim[0] = value, count;
        if (value2 = arg[value6++], (value2 & 192) !== 128) {
          value6--;
          continue;
        }
        if (value6 >= length) return this.interim[0] = value, this.interim[1] = value2, count;
        if (value3 = arg[value6++], (value3 & 192) !== 128) {
          value6--;
          continue;
        }
        if (value6 >= length) return this.interim[0] = value, this.interim[1] = value2, this.interim[2] = value3, count;
        if (value4 = arg[value6++], (value4 & 192) !== 128) {
          value6--;
          continue;
        }
        if (count2 = (value & 7) << 18 | (value2 & 63) << 12 | (value3 & 63) << 6 | value4 & 63, count2 < 65536 || count2 > 1114111) continue;
        arg2[count++] = count2;
      }
    }
    return count;
  }
};

var const_qr = "";

var const_lt = " ";

var Class_Yt = class value {
  constructor() {
    this.fg = 0, this.bg = 0, this.extended = new Class_ui();
  }
  static toColorRGB(arg) {
    return [arg >>> 16 & 255, arg >>> 8 & 255, arg & 255];
  }
  static fromColorRGB(arg) {
    return (arg[0] & 255) << 16 | (arg[1] & 255) << 8 | arg[2] & 255;
  }
  clone() {
    let value2 = new value();
    return value2.fg = this.fg, value2.bg = this.bg, value2.extended = this.extended.clone(), value2;
  }
  isInverse() {
    return this.fg & 67108864;
  }
  isBold() {
    return this.fg & 134217728;
  }
  isUnderline() {
    return this.hasExtendedAttrs() && this.extended.underlineStyle !== 0 ? 1 : this.fg & 268435456;
  }
  isBlink() {
    return this.fg & 536870912;
  }
  isInvisible() {
    return this.fg & 1073741824;
  }
  isItalic() {
    return this.bg & 67108864;
  }
  isDim() {
    return this.bg & 134217728;
  }
  isStrikethrough() {
    return this.fg & 2147483648;
  }
  isProtected() {
    return this.bg & 536870912;
  }
  isOverline() {
    return this.bg & 1073741824;
  }
  getFgColorMode() {
    return this.fg & 50331648;
  }
  getBgColorMode() {
    return this.bg & 50331648;
  }
  isFgRGB() {
    return (this.fg & 50331648) === 50331648;
  }
  isBgRGB() {
    return (this.bg & 50331648) === 50331648;
  }
  isFgPalette() {
    return (this.fg & 50331648) === 16777216 || (this.fg & 50331648) === 33554432;
  }
  isBgPalette() {
    return (this.bg & 50331648) === 16777216 || (this.bg & 50331648) === 33554432;
  }
  isFgDefault() {
    return (this.fg & 50331648) === 0;
  }
  isBgDefault() {
    return (this.bg & 50331648) === 0;
  }
  isAttributeDefault() {
    return this.fg === 0 && this.bg === 0;
  }
  getFgColor() {
    switch (this.fg & 50331648) {
      case 16777216:
      case 33554432:
        return this.fg & 255;
      case 50331648:
        return this.fg & 16777215;
      default:
        return -1;
    }
  }
  getBgColor() {
    switch (this.bg & 50331648) {
      case 16777216:
      case 33554432:
        return this.bg & 255;
      case 50331648:
        return this.bg & 16777215;
      default:
        return -1;
    }
  }
  hasExtendedAttrs() {
    return this.bg & 268435456;
  }
  updateExtended() {
    this.extended.isEmpty() ? this.bg &= -268435457 : this.bg |= 268435456;
  }
  getUnderlineColor() {
    if (this.bg & 268435456 && ~this.extended.underlineColor) switch (this.extended.underlineColor & 50331648) {
      case 16777216:
      case 33554432:
        return this.extended.underlineColor & 255;
      case 50331648:
        return this.extended.underlineColor & 16777215;
      default:
        return this.getFgColor();
    }
    return this.getFgColor();
  }
  getUnderlineColorMode() {
    return this.bg & 268435456 && ~this.extended.underlineColor ? this.extended.underlineColor & 50331648 : this.getFgColorMode();
  }
  isUnderlineColorRGB() {
    return this.bg & 268435456 && ~this.extended.underlineColor ? (this.extended.underlineColor & 50331648) === 50331648 : this.isFgRGB();
  }
  isUnderlineColorPalette() {
    return this.bg & 268435456 && ~this.extended.underlineColor ? (this.extended.underlineColor & 50331648) === 16777216 || (this.extended.underlineColor & 50331648) === 33554432 : this.isFgPalette();
  }
  isUnderlineColorDefault() {
    return this.bg & 268435456 && ~this.extended.underlineColor ? (this.extended.underlineColor & 50331648) === 0 : this.isFgDefault();
  }
  getUnderlineStyle() {
    return this.fg & 268435456 ? this.bg & 268435456 ? this.extended.underlineStyle : 1 : 0;
  }
  getUnderlineVariantOffset() {
    return this.extended.underlineVariantOffset;
  }
};

var Class_ui = class value {
  constructor(_ext = 0, _urlId = 0) {
    this._ext = 0, this._urlId = 0, this._ext = _ext, this._urlId = _urlId;
  }
  get ext() {
    return this._urlId ? this._ext & -469762049 | this.underlineStyle << 26 : this._ext;
  }
  set ext(_ext) {
    this._ext = _ext;
  }
  get underlineStyle() {
    return this._urlId ? 5 : (this._ext & 469762048) >> 26;
  }
  set underlineStyle(arg) {
    this._ext &= -469762049, this._ext |= arg << 26 & 469762048;
  }
  get underlineColor() {
    return this._ext & 67108863;
  }
  set underlineColor(arg) {
    this._ext &= -67108864, this._ext |= arg & 67108863;
  }
  get urlId() {
    return this._urlId;
  }
  set urlId(_urlId) {
    this._urlId = _urlId;
  }
  get underlineVariantOffset() {
    let value2 = (this._ext & 3758096384) >> 29;
    return value2 < 0 ? value2 ^ 4294967288 : value2;
  }
  set underlineVariantOffset(arg) {
    this._ext &= 536870911, this._ext |= arg << 29 & 3758096384;
  }
  clone() {
    return new value(this._ext, this._urlId);
  }
  isEmpty() {
    return this.underlineStyle === 0 && this._urlId === 0;
  }
};

var Class_He = class value extends Class_Yt {
  constructor() {
    super(...arguments), this.content = 0, this.fg = 0, this.bg = 0, this.extended = new Class_ui(), this.combinedData = "";
  }
  static fromCharData(arg) {
    let value2 = new value();
    return value2.setFromCharData(arg), value2;
  }
  isCombined() {
    return this.content & 2097152;
  }
  getWidth() {
    return this.content >> 22;
  }
  getChars() {
    return this.content & 2097152 ? this.combinedData : this.content & 2097151 ? fn_at(this.content & 2097151) : "";
  }
  getCode() {
    return this.isCombined() ? this.combinedData.charCodeAt(this.combinedData.length - 1) : this.content & 2097151;
  }
  setFromCharData(arg) {
    this.fg = arg[0], this.bg = 0;
    let value2 = !1;
    if (arg[1].length > 2) value2 = !0;else if (arg[1].length === 2) {
      let value3 = arg[1].charCodeAt(0);
      if (55296 <= value3 && value3 <= 56319) {
        let value4 = arg[1].charCodeAt(1);
        56320 <= value4 && value4 <= 57343 ? this.content = (value3 - 55296) * 1024 + value4 - 56320 + 65536 | arg[2] << 22 : value2 = !0;
      } else value2 = !0;
    } else this.content = arg[1].charCodeAt(0) | arg[2] << 22;
    value2 && (this.combinedData = arg[1], this.content = 2097152 | arg[2] << 22);
  }
  getAsCharData() {
    return [this.fg, this.getChars(), this.getWidth(), this.getCode()];
  }
};

var diTargetText = "di$target";

var diDependenciesText = "di$dependencies";

var map = new Map();

function fn_So(arg) {
  return arg[diDependenciesText] || [];
}

function fn_pe(_id) {
  if (map.has(_id)) return map.get(_id);
  let fn = function (arg, arg2, arg3) {
    if (arguments.length !== 3) throw new Error("@IServiceName-decorator can only be used to decorate a parameter");
    fn_bo(fn, arg, arg3);
  };
  return fn._id = _id, map.set(_id, fn), fn;
}

function fn_bo(id, arg, index) {
  arg[diTargetText] === arg ? arg[diDependenciesText].push({
    id,
    index
  }) : (arg[diDependenciesText] = [{
    id,
    index
  }], arg[diTargetText] = arg);
}

var const_xe = fn_pe("BufferService");

var const_jr = fn_pe("CoreMouseService");

var const_St = fn_pe("CoreService");

var const_wo = fn_pe("CharsetService");

var const_ws = fn_pe("InstantiationService");

var const_Gr = fn_pe("LogService");

var const_Ee = fn_pe("OptionsService");

var const_Jr2 = fn_pe("OscLinkService");

var const_yo = fn_pe("UnicodeService");

var const_Xt = fn_pe("DecorationService");

var Class_Fi = class {
  constructor(_bufferService, _optionsService, _oscLinkService) {
    this._bufferService = _bufferService, this._optionsService = _optionsService, this._oscLinkService = _oscLinkService;
  }
  provideLinks(arg, arg2) {
    let value = this._bufferService.buffer.lines.get(arg - 1);
    if (!value) {
      arg2(void 0);
      return;
    }
    let list = [],
      linkHandler = this._optionsService.rawOptions.linkHandler,
      value2 = new Class_He(),
      trimmedLength = value.getTrimmedLength(),
      urlId = -1,
      value3 = -1,
      value4 = !1;
    for (let count = 0; count < trimmedLength; count++) if (!(value3 === -1 && !value.hasContent(count))) {
      if (value.loadCell(count, value2), value2.hasExtendedAttrs() && value2.extended.urlId) {
        if (value3 === -1) {
          value3 = count, urlId = value2.extended.urlId;
          continue;
        } else value4 = value2.extended.urlId !== urlId;
      } else value3 !== -1 && (value4 = !0);
      if (value4 || value3 !== -1 && count === trimmedLength - 1) {
        let uri = this._oscLinkService.getLinkData(urlId)?.uri;
        if (uri) {
          let range = {
              start: {
                x: value3 + 1,
                y: arg
              },
              end: {
                x: count + (!value4 && count === trimmedLength - 1 ? 1 : 0),
                y: arg
              }
            },
            value5 = !1;
          if (!linkHandler?.allowNonHttpProtocols) try {
            let uRL = new URL(uri);
            ["http:", "https:"].includes(uRL.protocol) || (value5 = !0);
          } catch {
            value5 = !0;
          }
          value5 || list.push({
            text: uri,
            range,
            activate: (arg3, arg4) => linkHandler ? linkHandler.activate(arg3, arg4, range) : fn_Co(arg3, arg4),
            hover: (arg3, arg4) => linkHandler?.hover?.(arg3, arg4, range),
            leave: (arg3, arg4) => linkHandler?.leave?.(arg3, arg4, range)
          });
        }
        value4 = !1, value2.hasExtendedAttrs() && value2.extended.urlId ? (value3 = count, urlId = value2.extended.urlId) : (value3 = -1, urlId = -1);
      }
    }
    arg2(list);
  }
};

Class_Fi = fn_ie([fn_k(0, const_xe), fn_k(1, const_Ee), fn_k(2, const_Jr2)], Class_Fi);

function fn_Co(arg, href) {
  if (confirm(`Do you want to navigate to ${href}?

WARNING: This link could potentially be dangerous`)) {
    let value = window.open();
    if (value) {
      try {
        value.opener = null;
      } catch {}
      value.location.href = href;
    } else console.warn("Opening link blocked as opener could not be cleared");
  }
}

var const_Si = fn_pe("CharSizeService");

var const_tt = fn_pe("CoreBrowserService");

var const_ys = fn_pe("MouseService");

var const_it = fn_pe("RenderService");

var const_ko = fn_pe("SelectionService");

var const_Zr = fn_pe("CharacterJoinerService");

var const_Et = fn_pe("ThemeService");

var const_Qr2 = fn_pe("LinkProviderService");

var Class_xo = class {
  constructor() {
    this.listeners = [], this.unexpectedErrorHandler = function (arg) {
      setTimeout(() => {
        throw arg.stack ? Class_Us.isErrorNoTelemetry(arg) ? new Class_Us(arg.message + `

` + arg.stack) : new Error(arg.message + `

` + arg.stack) : arg;
      }, 0);
    };
  }
  addListener(arg) {
    return this.listeners.push(arg), () => {
      this._removeListener(arg);
    };
  }
  emit(arg) {
    this.listeners.forEach(listener => {
      listener(arg);
    });
  }
  _removeListener(arg) {
    this.listeners.splice(this.listeners.indexOf(arg), 1);
  }
  setUnexpectedErrorHandler(unexpectedErrorHandler) {
    this.unexpectedErrorHandler = unexpectedErrorHandler;
  }
  getUnexpectedErrorHandler() {
    return this.unexpectedErrorHandler;
  }
  onUnexpectedError(arg) {
    this.unexpectedErrorHandler(arg), this.emit(arg);
  }
  onUnexpectedExternalError(arg) {
    this.unexpectedErrorHandler(arg);
  }
};

var const_Eo = new Class_xo();

function fn_oi(arg) {
  fn_Bo2(arg) || const_Eo.onUnexpectedError(arg);
}

var CanceledText = "Canceled";

function fn_Bo2(arg) {
  return arg instanceof Class_Do ? !0 : arg instanceof Error && arg.name === CanceledText && arg.message === CanceledText;
}

var Class_Do = class extends Error {
  constructor() {
    super(CanceledText), this.name = this.message;
  }
};

function fn_Ro(arg) {
  return new Error(`Illegal argument: ${arg}`);
}

var Class_Us = class value extends Error {
  constructor(arg) {
    super(arg), this.name = "CodeExpectedError";
  }
  static fromError(arg) {
    if (arg instanceof value) return arg;
    let value2 = new value();
    return value2.message = arg.message, value2.stack = arg.stack, value2;
  }
  static isErrorNoTelemetry(arg) {
    return arg.name === "CodeExpectedError";
  }
};

var Class_Ui2 = class value extends Error {
  constructor(arg) {
    super(arg || "An unexpected bug occurred."), Object.setPrototypeOf(this, value.prototype);
  }
};

function fn_Le(arg, arg2 = 0) {
  return arg[arg.length - (1 + arg2)];
}

var const_Mo;

(arg => {
  function isLessThan(arg2) {
    return arg2 < 0;
  }
  arg.isLessThan = isLessThan;
  function isLessThanOrEqual(arg2) {
    return arg2 <= 0;
  }
  arg.isLessThanOrEqual = isLessThanOrEqual;
  function isGreaterThan(arg2) {
    return arg2 > 0;
  }
  arg.isGreaterThan = isGreaterThan;
  function isNeitherLessOrGreaterThan(arg2) {
    return arg2 === 0;
  }
  arg.isNeitherLessOrGreaterThan = isNeitherLessOrGreaterThan, arg.greaterThan = 1, arg.lessThan = -1, arg.neitherLessOrGreaterThan = 0;
})(const_Mo ||= {});

function fn_Lo(arg, arg2) {
  let value = this,
    value2 = !1,
    value3;
  return function () {
    return value2 || (value2 = !0, arg2 || (value3 = arg.apply(value, arguments))), value3;
  };
}

var const_tn;

(arg => {
  function fn(arg2) {
    return arg2 && typeof arg2 == "object" && typeof arg2[Symbol.iterator] == "function";
  }
  arg.is = fn;
  let value = Object.freeze([]);
  function empty() {
    return value;
  }
  arg.empty = empty;
  function* single(arg2) {
    yield arg2;
  }
  arg.single = single;
  function wrap(arg2) {
    return fn(arg2) ? arg2 : single(arg2);
  }
  arg.wrap = wrap;
  function from(arg2) {
    return arg2 || value;
  }
  arg.from = from;
  function* reverse(arg2) {
    for (let value2 = arg2.length - 1; value2 >= 0; value2--) yield arg2[value2];
  }
  arg.reverse = reverse;
  function isEmpty(arg2) {
    return !arg2 || arg2[Symbol.iterator]().next().done === !0;
  }
  arg.isEmpty = isEmpty;
  function first(arg2) {
    return arg2[Symbol.iterator]().next().value;
  }
  arg.first = first;
  function some(arg2, arg3) {
    let count = 0;
    for (let item of arg2) if (arg3(item, count++)) return !0;
    return !1;
  }
  arg.some = some;
  function find(arg2, arg3) {
    for (let item of arg2) if (arg3(item)) return item;
  }
  arg.find = find;
  function* filter(arg2, arg3) {
    for (let item of arg2) arg3(item) && (yield item);
  }
  arg.filter = filter;
  function* map2(arg2, arg3) {
    let count = 0;
    for (let item of arg2) yield arg3(item, count++);
  }
  arg.map = map2;
  function* flatMap(arg2, arg3) {
    let count = 0;
    for (let item of arg2) yield* arg3(item, count++);
  }
  arg.flatMap = flatMap;
  function* concat(...arg2) {
    for (let item of arg2) yield* item;
  }
  arg.concat = concat;
  function reduce(arg2, arg3, arg4) {
    let value2 = arg4;
    for (let item of arg2) value2 = arg3(value2, item);
    return value2;
  }
  arg.reduce = reduce;
  function* slice(arg2, length, length2 = arg2.length) {
    for (length < 0 && (length += arg2.length), length2 < 0 ? length2 += arg2.length : length2 > arg2.length && (length2 = arg2.length); length < length2; length++) yield arg2[length];
  }
  arg.slice = slice;
  function consume(arg2, arg3 = Number.POSITIVE_INFINITY) {
    let list = [];
    if (arg3 === 0) return [list, arg2];
    let value2 = arg2[Symbol.iterator]();
    for (let count = 0; count < arg3; count++) {
      let value3 = value2.next();
      if (value3.done) return [list, arg.empty()];
      list.push(value3.value);
    }
    return [list, {
      [Symbol.iterator]() {
        return value2;
      }
    }];
  }
  arg.consume = consume;
  async function asyncToArray(arg2) {
    let list = [];
    for await (let item of arg2) list.push(item);
    return Promise.resolve(list);
  }
  arg.asyncToArray = asyncToArray;
})(const_tn ||= {});

function fn_vt(arg) {
  if (const_tn.is(arg)) {
    let list = [];
    for (let item of arg) if (item) try {
      item.dispose();
    } catch (error) {
      list.push(error);
    }
    if (list.length === 1) throw list[0];
    if (list.length > 1) throw new AggregateError(list, "Encountered errors while disposing of store");
    return Array.isArray(arg) ? [] : arg;
  } else if (arg) return arg.dispose(), arg;
}

function fn_To(...arg) {
  return fn_G(() => fn_vt(arg));
}

function fn_G(arg) {
  return {
    dispose: fn_Lo(() => {
      arg();
    })
  };
}

var Class_sn = class value {
  constructor() {
    this._toDispose = new Set(), this._isDisposed = !1;
  }
  dispose() {
    this._isDisposed || (this._isDisposed = !0, this.clear());
  }
  get isDisposed() {
    return this._isDisposed;
  }
  clear() {
    if (this._toDispose.size !== 0) try {
      fn_vt(this._toDispose);
    } finally {
      this._toDispose.clear();
    }
  }
  add(arg) {
    if (!arg) return arg;
    if (arg === this) throw new Error("Cannot register a disposable on itself!");
    return this._isDisposed ? value.DISABLE_DISPOSED_WARNING || console.warn(new Error("Trying to add a disposable to a DisposableStore that has already been disposed of. The added object will be leaked!").stack) : this._toDispose.add(arg), arg;
  }
  delete(arg) {
    if (arg) {
      if (arg === this) throw new Error("Cannot dispose a disposable on itself!");
      this._toDispose.delete(arg), arg.dispose();
    }
  }
  deleteAndLeak(arg) {
    arg && this._toDispose.has(arg) && this._toDispose.delete(arg);
  }
};

Class_sn.DISABLE_DISPOSED_WARNING = !1;

var Class_H = class {
  constructor() {
    this._store = new Class_sn(), this._store;
  }
  dispose() {
    this._store.dispose();
  }
  _register(arg) {
    if (arg === this) throw new Error("Cannot register a disposable on itself!");
    return this._store.add(arg);
  }
};

Class_H.None = Object.freeze({
  dispose() {}
});

var Class_xt = class {
  constructor() {
    this._isDisposed = !1;
  }
  get value() {
    return this._isDisposed ? void 0 : this._value;
  }
  set value(_value) {
    this._isDisposed || _value === this._value || (this._value?.dispose(), this._value = _value);
  }
  clear() {
    this.value = void 0;
  }
  dispose() {
    this._isDisposed = !0, this._value?.dispose(), this._value = void 0;
  }
  clearAndLeak() {
    let _value = this._value;
    return this._value = void 0, _value;
  }
};

var window2 = typeof window == "object" ? window : globalThis;

var Class_qi = class value {
  constructor(element) {
    this.element = element, this.next = value.Undefined, this.prev = value.Undefined;
  }
};

Class_qi.Undefined = new Class_qi(void 0);

var Class_qs = class {
  constructor() {
    this._first = Class_qi.Undefined, this._last = Class_qi.Undefined, this._size = 0;
  }
  get size() {
    return this._size;
  }
  isEmpty() {
    return this._first === Class_qi.Undefined;
  }
  clear() {
    let _first = this._first;
    for (; _first !== Class_qi.Undefined;) {
      let next = _first.next;
      _first.prev = Class_qi.Undefined, _first.next = Class_qi.Undefined, _first = next;
    }
    this._first = Class_qi.Undefined, this._last = Class_qi.Undefined, this._size = 0;
  }
  unshift(arg) {
    return this._insert(arg, !1);
  }
  push(arg) {
    return this._insert(arg, !0);
  }
  _insert(arg, arg2) {
    let _first = new Class_qi(arg);
    if (this._first === Class_qi.Undefined) this._first = _first, this._last = _first;else if (arg2) {
      let _last = this._last;
      this._last = _first, _first.prev = _last, _last.next = _first;
    } else {
      let _first2 = this._first;
      this._first = _first, _first.next = _first2, _first2.prev = _first;
    }
    this._size += 1;
    let value = !1;
    return () => {
      value || (value = !0, this._remove(_first));
    };
  }
  shift() {
    if (this._first !== Class_qi.Undefined) {
      let element = this._first.element;
      return this._remove(this._first), element;
    }
  }
  pop() {
    if (this._last !== Class_qi.Undefined) {
      let element = this._last.element;
      return this._remove(this._last), element;
    }
  }
  _remove(arg) {
    if (arg.prev !== Class_qi.Undefined && arg.next !== Class_qi.Undefined) {
      let prev = arg.prev;
      prev.next = arg.next, arg.next.prev = prev;
    } else arg.prev === Class_qi.Undefined && arg.next === Class_qi.Undefined ? (this._first = Class_qi.Undefined, this._last = Class_qi.Undefined) : arg.next === Class_qi.Undefined ? (this._last = this._last.prev, this._last.next = Class_qi.Undefined) : arg.prev === Class_qi.Undefined && (this._first = this._first.next, this._first.prev = Class_qi.Undefined);
    this._size -= 1;
  }
  *[Symbol.iterator]() {
    let _first = this._first;
    for (; _first !== Class_qi.Undefined;) yield _first.element, _first = _first.next;
  }
};

var performance2 = globalThis.performance && typeof globalThis.performance.now == "function";

var Class_Ao = class value {
  static create(arg) {
    return new value(arg);
  }
  constructor(arg) {
    this._now = performance2 && arg === !1 ? Date.now : globalThis.performance.now.bind(globalThis.performance), this._startTime = this._now(), this._stopTime = -1;
  }
  stop() {
    this._stopTime = this._now();
  }
  reset() {
    this._startTime = this._now(), this._stopTime = -1;
  }
  elapsed() {
    return this._stopTime !== -1 ? this._stopTime - this._startTime : this._now() - this._startTime;
  }
};

var const_Se;

(arg => {
  arg.None = () => Class_H.None;
  function defer(arg2, arg3) {
    return debounce(arg2, () => {}, 0, void 0, !0, void 0, arg3);
  }
  arg.defer = defer;
  function once(arg2) {
    return (arg3, arg4 = null, arg5) => {
      let value4 = !1,
        value5;
      return value5 = arg2(arg6 => {
        if (!value4) return value5 ? value5.dispose() : value4 = !0, arg3.call(arg4, arg6);
      }, null, arg5), value4 && value5.dispose(), value5;
    };
  }
  arg.once = once;
  function map2(arg2, arg3, arg4) {
    return fn((arg5, arg6 = null, arg7) => arg2(arg8 => arg5.call(arg6, arg3(arg8)), null, arg7), arg4);
  }
  arg.map = map2;
  function forEach(arg2, arg3, arg4) {
    return fn((arg5, arg6 = null, arg7) => arg2(arg8 => {
      arg3(arg8), arg5.call(arg6, arg8);
    }, null, arg7), arg4);
  }
  arg.forEach = forEach;
  function filter(arg2, arg3, arg4) {
    return fn((arg5, arg6 = null, arg7) => arg2(arg8 => arg3(arg8) && arg5.call(arg6, arg8), null, arg7), arg4);
  }
  arg.filter = filter;
  function signal(arg2) {
    return arg2;
  }
  arg.signal = signal;
  function any(...arg2) {
    return (arg3, arg4 = null, arg5) => {
      let value4 = fn_To(...arg2.map(item => item(arg6 => arg3.call(arg4, arg6))));
      return fn2(value4, arg5);
    };
  }
  arg.any = any;
  function reduce(arg2, arg3, arg4, arg5) {
    let value4 = arg4;
    return map2(arg2, arg6 => (value4 = arg3(value4, arg6), value4), arg5);
  }
  arg.reduce = reduce;
  function fn(arg2, arg3) {
    let value4,
      value5 = {
        onWillAddFirstListener() {
          value4 = arg2(value6.fire, value6);
        },
        onDidRemoveLastListener() {
          value4?.dispose();
        }
      },
      value6 = new Class_b(value5);
    return arg3?.add(value6), value6.event;
  }
  function fn2(arg2, arg3) {
    return arg3 instanceof Array ? arg3.push(arg2) : arg3 && arg3.add(arg2), arg2;
  }
  function debounce(arg2, arg3, arg4 = 100, arg5 = !1, arg6 = !1, leakWarningThreshold, arg7) {
    let value4,
      value5,
      value6,
      count = 0,
      value7,
      value8 = {
        leakWarningThreshold,
        onWillAddFirstListener() {
          value4 = arg2(arg8 => {
            count++, value5 = arg3(value5, arg8), arg5 && !value6 && (value9.fire(value5), value5 = void 0), value7 = () => {
              let value10 = value5;
              value5 = void 0, value6 = void 0, (!arg5 || count > 1) && value9.fire(value10), count = 0;
            }, typeof arg4 == "number" ? (clearTimeout(value6), value6 = setTimeout(value7, arg4)) : value6 === void 0 && (value6 = 0, queueMicrotask(value7));
          });
        },
        onWillRemoveListener() {
          arg6 && count > 0 && value7?.();
        },
        onDidRemoveLastListener() {
          value7 = void 0, value4.dispose();
        }
      },
      value9 = new Class_b(value8);
    return arg7?.add(value9), value9.event;
  }
  arg.debounce = debounce;
  function accumulate(arg2, arg3 = 0, arg4) {
    return arg.debounce(arg2, (arg5, arg6) => arg5 ? (arg5.push(arg6), arg5) : [arg6], arg3, void 0, !0, void 0, arg4);
  }
  arg.accumulate = accumulate;
  function latch(arg2, arg3 = (arg5, arg6) => arg5 === arg6, arg4) {
    let value4 = !0,
      value5;
    return filter(arg2, arg5 => {
      let value6 = value4 || !arg3(arg5, value5);
      return value4 = !1, value5 = arg5, value6;
    }, arg4);
  }
  arg.latch = latch;
  function split(arg2, arg3, arg4) {
    return [arg.filter(arg2, arg3, arg4), arg.filter(arg2, item => !arg3(item), arg4)];
  }
  arg.split = split;
  function buffer(arg2, arg3 = !1, arg4 = [], arg5) {
    let value4 = arg4.slice(),
      value5 = arg2(arg6 => {
        value4 ? value4.push(arg6) : value6.fire(arg6);
      });
    arg5 && arg5.add(value5);
    let fn3 = () => {
        value4?.forEach(arg6 => value6.fire(arg6)), value4 = null;
      },
      value6 = new Class_b({
        onWillAddFirstListener() {
          value5 || (value5 = arg2(arg6 => value6.fire(arg6)), arg5 && arg5.add(value5));
        },
        onDidAddFirstListener() {
          value4 && (arg3 ? setTimeout(fn3) : fn3());
        },
        onDidRemoveLastListener() {
          value5 && value5.dispose(), value5 = null;
        }
      });
    return arg5 && arg5.add(value6), value6.event;
  }
  arg.buffer = buffer;
  function chain(arg2, arg3) {
    return (arg4, arg5, arg6) => {
      let value4 = arg3(new value2());
      return arg2(function (arg7) {
        let value5 = value4.evaluate(arg7);
        value5 !== value && arg4.call(arg5, value5);
      }, void 0, arg6);
    };
  }
  arg.chain = chain;
  let value = Symbol("HaltChainable");
  class value2 {
    constructor() {
      this.steps = [];
    }
    map(arg2) {
      return this.steps.push(arg2), this;
    }
    forEach(arg2) {
      return this.steps.push(arg3 => (arg2(arg3), arg3)), this;
    }
    filter(arg2) {
      return this.steps.push(arg3 => arg2(arg3) ? arg3 : value), this;
    }
    reduce(arg2, arg3) {
      let value4 = arg3;
      return this.steps.push(arg4 => (value4 = arg2(value4, arg4), value4)), this;
    }
    latch(arg2 = (arg3, arg4) => arg3 === arg4) {
      let value4 = !0,
        value5;
      return this.steps.push(arg3 => {
        let value6 = value4 || !arg2(arg3, value5);
        return value4 = !1, value5 = arg3, value6 ? arg3 : value;
      }), this;
    }
    evaluate(arg2) {
      for (let step of this.steps) if (arg2 = step(arg2), arg2 === value) break;
      return arg2;
    }
  }
  function fromNodeEventEmitter(arg2, arg3, arg4 = arg5 => arg5) {
    let fn3 = (...arg5) => value4.fire(arg4(...arg5)),
      handleWillAddFirstListener = () => arg2.on(arg3, fn3),
      handleDidRemoveLastListener = () => arg2.removeListener(arg3, fn3),
      value4 = new Class_b({
        onWillAddFirstListener: handleWillAddFirstListener,
        onDidRemoveLastListener: handleDidRemoveLastListener
      });
    return value4.event;
  }
  arg.fromNodeEventEmitter = fromNodeEventEmitter;
  function fromDOMEventEmitter(arg2, arg3, arg4 = arg5 => arg5) {
    let fn3 = (...arg5) => value4.fire(arg4(...arg5)),
      handleWillAddFirstListener = () => arg2.addEventListener(arg3, fn3),
      handleDidRemoveLastListener = () => arg2.removeEventListener(arg3, fn3),
      value4 = new Class_b({
        onWillAddFirstListener: handleWillAddFirstListener,
        onDidRemoveLastListener: handleDidRemoveLastListener
      });
    return value4.event;
  }
  arg.fromDOMEventEmitter = fromDOMEventEmitter;
  function toPromise(arg2) {
    return new Promise(resolve => once(arg2)(resolve));
  }
  arg.toPromise = toPromise;
  function fromPromise(arg2) {
    let value4 = new Class_b();
    return arg2.then(result => {
      value4.fire(result);
    }, () => {
      value4.fire(void 0);
    }).finally(() => {
      value4.dispose();
    }), value4.event;
  }
  arg.fromPromise = fromPromise;
  function forward(arg2, arg3) {
    return arg2(arg4 => arg3.fire(arg4));
  }
  arg.forward = forward;
  function runAndSubscribe(arg2, arg3, arg4) {
    return arg3(arg4), arg2(arg5 => arg3(arg5));
  }
  arg.runAndSubscribe = runAndSubscribe;
  class value3 {
    constructor(_observable, arg2) {
      this._observable = _observable, this._counter = 0, this._hasChanged = !1;
      let value4 = {
        onWillAddFirstListener: () => {
          _observable.addObserver(this);
        },
        onDidRemoveLastListener: () => {
          _observable.removeObserver(this);
        }
      };
      this.emitter = new Class_b(value4), arg2 && arg2.add(this.emitter);
    }
    beginUpdate(arg2) {
      this._counter++;
    }
    handlePossibleChange(arg2) {}
    handleChange(arg2, arg3) {
      this._hasChanged = !0;
    }
    endUpdate(arg2) {
      this._counter--, this._counter === 0 && (this._observable.reportChanges(), this._hasChanged && (this._hasChanged = !1, this.emitter.fire(this._observable.get())));
    }
  }
  function fromObservable(arg2, arg3) {
    return new value3(arg2, arg3).emitter.event;
  }
  arg.fromObservable = fromObservable;
  function fromObservableLight(arg2) {
    return (arg3, arg4, arg5) => {
      let count = 0,
        value4 = !1,
        value5 = {
          beginUpdate() {
            count++;
          },
          endUpdate() {
            count--, count === 0 && (arg2.reportChanges(), value4 && (value4 = !1, arg3.call(arg4)));
          },
          handlePossibleChange() {},
          handleChange() {
            value4 = !0;
          }
        };
      arg2.addObserver(value5), arg2.reportChanges();
      let value6 = {
        dispose() {
          arg2.removeObserver(value5);
        }
      };
      return arg5 instanceof Class_sn ? arg5.add(value6) : Array.isArray(arg5) && arg5.push(value6), value6;
    };
  }
  arg.fromObservableLight = fromObservableLight;
})(const_Se ||= {});

var Class_Yi = class value {
  constructor(arg) {
    this.listenerCount = 0, this.invocationCount = 0, this.elapsedOverall = 0, this.durations = [], this.name = `${arg}_${value._idPool++}`, value.all.add(this);
  }
  start(listenerCount) {
    this._stopWatch = new Class_Ao(), this.listenerCount = listenerCount;
  }
  stop() {
    if (this._stopWatch) {
      let elapsedOverall = this._stopWatch.elapsed();
      this.durations.push(elapsedOverall), this.elapsedOverall += elapsedOverall, this.invocationCount += 1, this._stopWatch = void 0;
    }
  }
};

Class_Yi.all = new Set(), Class_Yi._idPool = 0;

var const_Oo = -1;

var Class_on = class value {
  constructor(_errorHandler, threshold, name = (value._idPool++).toString(16).padStart(3, "0")) {
    this._errorHandler = _errorHandler, this.threshold = threshold, this.name = name, this._warnCountdown = 0;
  }
  dispose() {
    this._stacks?.clear();
  }
  check(arg, arg2) {
    let threshold = this.threshold;
    if (threshold <= 0 || arg2 < threshold) return;
    this._stacks || (this._stacks = new Map());
    let value2 = this._stacks.get(arg.value) || 0;
    if (this._stacks.set(arg.value, value2 + 1), this._warnCountdown -= 1, this._warnCountdown <= 0) {
      this._warnCountdown = threshold * .5;
      let [value3, value4] = this.getMostFrequentStack(),
        value5 = `[${this.name}] potential listener LEAK detected, having ${arg2} listeners already. MOST frequent listener (${value4}):`;
      console.warn(value5), console.warn(value3);
      let value6 = new Class_zo(value5, value3);
      this._errorHandler(value6);
    }
    return () => {
      let value3 = this._stacks.get(arg.value) || 0;
      this._stacks.set(arg.value, value3 - 1);
    };
  }
  getMostFrequentStack() {
    if (!this._stacks) return;
    let value2,
      count = 0;
    for (let [_stack, _stack2] of this._stacks) (!value2 || count < _stack2) && (value2 = [_stack, _stack2], count = _stack2);
    return value2;
  }
};

Class_on._idPool = 1;

var Class_Ho = class value {
  constructor(value2) {
    this.value = value2;
  }
  static create() {
    let error = new Error();
    return new value(error.stack ?? "");
  }
  print() {
    console.warn(this.value.split(`
`).slice(2).join(`
`));
  }
};

var Class_zo = class extends Error {
  constructor(arg, stack) {
    super(arg), this.name = "ListenerLeakError", this.stack = stack;
  }
};

var Class_Wo = class extends Error {
  constructor(arg, stack) {
    super(arg), this.name = "ListenerRefusalError", this.stack = stack;
  }
};

var const_Fo = 0;

var Class_Ei = class {
  constructor(value) {
    this.value = value, this.id = const_Fo++;
  }
};

var const_So = 2;

var Class_b = class {
  constructor(_options) {
    this._size = 0, this._options = _options, this._leakageMon = this._options?.leakWarningThreshold ? new Class_on(_options?.onListenerError ?? fn_oi, this._options?.leakWarningThreshold ?? const_Oo) : void 0, this._perfMon = this._options?._profName ? new Class_Yi(this._options._profName) : void 0, this._deliveryQueue = this._options?.deliveryQueue;
  }
  dispose() {
    this._disposed || (this._disposed = !0, this._deliveryQueue?.current === this && this._deliveryQueue.reset(), this._listeners && (this._listeners = void 0, this._size = 0), this._options?.onDidRemoveLastListener?.(), this._leakageMon?.dispose());
  }
  get event() {
    return this._event ??= (arg, arg2, arg3) => {
      if (this._leakageMon && this._size > this._leakageMon.threshold ** 2) {
        let value2 = `[${this._leakageMon.name}] REFUSES to accept new listeners because it exceeded its threshold by far (${this._size} vs ${this._leakageMon.threshold})`;
        console.warn(value2);
        let mostFrequentStack = this._leakageMon.getMostFrequentStack() ?? ["UNKNOWN stack", -1],
          value3 = new Class_Wo(`${value2}. HINT: Stack shows most frequent listener (${mostFrequentStack[1]}-times)`, mostFrequentStack[0]);
        return (this._options?.onListenerError || fn_oi)(value3), Class_H.None;
      }
      if (this._disposed) return Class_H.None;
      arg2 && (arg = arg.bind(arg2));
      let _listeners = new Class_Ei(arg),
        checkResult;
      this._leakageMon && this._size >= Math.ceil(this._leakageMon.threshold * .2) && (_listeners.stack = Class_Ho.create(), checkResult = this._leakageMon.check(_listeners.stack, this._size + 1)), this._listeners ? this._listeners instanceof Class_Ei ? (this._deliveryQueue ??= new Class_Uo(), this._listeners = [this._listeners, _listeners]) : this._listeners.push(_listeners) : (this._options?.onWillAddFirstListener?.(this), this._listeners = _listeners, this._options?.onDidAddFirstListener?.(this)), this._size++;
      let value = fn_G(() => {
        checkResult?.(), this._removeListener(_listeners);
      });
      return arg3 instanceof Class_sn ? arg3.add(value) : Array.isArray(arg3) && arg3.push(value), value;
    }, this._event;
  }
  _removeListener(arg) {
    if (this._options?.onWillRemoveListener?.(this), !this._listeners) return;
    if (this._size === 1) {
      this._listeners = void 0, this._options?.onDidRemoveLastListener?.(this), this._size = 0;
      return;
    }
    let _listeners = this._listeners,
      value = _listeners.indexOf(arg);
    if (value === -1) throw console.log("disposed?", this._disposed), console.log("size?", this._size), console.log("arr?", JSON.stringify(this._listeners)), new Error("Attempted to dispose unknown listener");
    this._size--, _listeners[value] = void 0;
    let value2 = this._deliveryQueue.current === this;
    if (this._size * const_So <= _listeners.length) {
      let length = 0;
      for (let count = 0; count < _listeners.length; count++) _listeners[count] ? _listeners[length++] = _listeners[count] : value2 && (this._deliveryQueue.end--, length < this._deliveryQueue.i && this._deliveryQueue.i--);
      _listeners.length = length;
    }
  }
  _deliver(arg, arg2) {
    if (!arg) return;
    let onListenerError = this._options?.onListenerError || fn_oi;
    if (!onListenerError) {
      arg.value(arg2);
      return;
    }
    try {
      arg.value(arg2);
    } catch (error) {
      onListenerError(error);
    }
  }
  _deliverQueue(arg) {
    let _listeners = arg.current._listeners;
    for (; arg.i < arg.end;) this._deliver(_listeners[arg.i++], arg.value);
    arg.reset();
  }
  fire(arg) {
    if (this._deliveryQueue?.current && (this._deliverQueue(this._deliveryQueue), this._perfMon?.stop()), this._perfMon?.start(this._size), this._listeners) if (this._listeners instanceof Class_Ei) this._deliver(this._listeners, arg);else {
      let _deliveryQueue = this._deliveryQueue;
      _deliveryQueue.enqueue(this, arg, this._listeners.length), this._deliverQueue(_deliveryQueue);
    }
    this._perfMon?.stop();
  }
  hasListeners() {
    return this._size > 0;
  }
};

var Class_Uo = class {
  constructor() {
    this.i = -1, this.end = 0;
  }
  enqueue(current, value, end) {
    this.i = 0, this.end = end, this.current = current, this.value = value;
  }
  reset() {
    this.i = this.end, this.current = void 0, this.value = void 0;
  }
};

var Class_ji = class {
  constructor() {
    this.mapWindowIdToZoomLevel = new Map(), this._onDidChangeZoomLevel = new Class_b(), this.onDidChangeZoomLevel = this._onDidChangeZoomLevel.event, this.mapWindowIdToZoomFactor = new Map(), this._onDidChangeFullscreen = new Class_b(), this.onDidChangeFullscreen = this._onDidChangeFullscreen.event, this.mapWindowIdToFullScreen = new Map();
  }
  getZoomLevel(arg) {
    return this.mapWindowIdToZoomLevel.get(this.getWindowId(arg)) ?? 0;
  }
  setZoomLevel(arg, arg2) {
    if (this.getZoomLevel(arg2) === arg) return;
    let windowId = this.getWindowId(arg2);
    this.mapWindowIdToZoomLevel.set(windowId, arg), this._onDidChangeZoomLevel.fire(windowId);
  }
  getZoomFactor(arg) {
    return this.mapWindowIdToZoomFactor.get(this.getWindowId(arg)) ?? 1;
  }
  setZoomFactor(arg, arg2) {
    this.mapWindowIdToZoomFactor.set(this.getWindowId(arg2), arg);
  }
  setFullscreen(arg, arg2) {
    if (this.isFullscreen(arg2) === arg) return;
    let windowId = this.getWindowId(arg2);
    this.mapWindowIdToFullScreen.set(windowId, arg), this._onDidChangeFullscreen.fire(windowId);
  }
  isFullscreen(arg) {
    return !!this.mapWindowIdToFullScreen.get(this.getWindowId(arg));
  }
  getWindowId(arg) {
    return arg.vscodeWindowId;
  }
};

Class_ji.INSTANCE = new Class_ji();

function fn_qo(arg, arg2, arg3) {
  typeof arg2 == "string" && (arg2 = arg.matchMedia(arg2)), arg2.addEventListener("change", arg3);
}

Class_ji.INSTANCE.onDidChangeZoomLevel;

function fn_Vo(arg) {
  return Class_ji.INSTANCE.getZoomFactor(arg);
}

Class_ji.INSTANCE.onDidChangeFullscreen;

var const_Bt = typeof navigator == "object" ? navigator.userAgent : "";

var const_Gi = const_Bt.indexOf("Firefox") >= 0;

var const_Yo2 = const_Bt.indexOf("AppleWebKit") >= 0;

var const_ks = const_Bt.indexOf("Chrome") >= 0;

var const_Xo = !const_ks && const_Bt.indexOf("Safari") >= 0;

const_Bt.indexOf("Electron/") >= 0, const_Bt.indexOf("Android") >= 0;

var const_Bi = !1;

if (typeof window2.matchMedia == "function") {
  let value = window2.matchMedia("(display-mode: standalone) or (display-mode: window-controls-overlay)"),
    value2 = window2.matchMedia("(display-mode: fullscreen)");
  const_Bi = value.matches, fn_qo(window2, value, ({
    matches
  }) => {
    const_Bi && value2.matches || (const_Bi = matches);
  });
}

var const_kt = "en";

var const_Ji = !1;

var const_Zi2 = !1;

var const_ai = !1;

var const_hn = !1;

var const_Zt;

var const_li = const_kt;

var const_Vs = const_kt;

var const_jo;

var const_Ze;

var const_gt = globalThis;

var const_Pe;

typeof const_gt.vscode < "u" && typeof const_gt.vscode.process < "u" ? const_Pe = const_gt.vscode.process : typeof process < "u" && typeof process?.versions?.node == "string" && (const_Pe = process);

var const_Go = typeof const_Pe?.versions?.electron == "string";

var const_Jo2 = const_Go && const_Pe?.type === "renderer";

if (typeof const_Pe == "object") {
  const_Ji = const_Pe.platform === "win32", const_Zi2 = const_Pe.platform === "darwin", const_ai = const_Pe.platform === "linux", const_ai && const_Pe.env.SNAP && const_Pe.env.SNAP_REVISION, const_Pe.env.CI || const_Pe.env.BUILD_ARTIFACTSTAGINGDIRECTORY, const_Zt = const_kt, const_li = const_kt;
  let VSCODE_NLS_CONFIG = const_Pe.env.VSCODE_NLS_CONFIG;
  if (VSCODE_NLS_CONFIG) try {
    let value = JSON.parse(VSCODE_NLS_CONFIG);
    const_Zt = value.userLocale, const_Vs = value.osLocale, const_li = value.resolvedLanguage || const_kt, const_jo = value.languagePack?.translationsConfigFile;
  } catch {}
  const_hn = !0;
} else typeof navigator == "object" && !const_Jo2 ? (const_Ze = navigator.userAgent, const_Ji = const_Ze.indexOf("Windows") >= 0, const_Zi2 = const_Ze.indexOf("Macintosh") >= 0, (const_Ze.indexOf("Macintosh") >= 0 || const_Ze.indexOf("iPad") >= 0 || const_Ze.indexOf("iPhone") >= 0) && navigator.maxTouchPoints && navigator.maxTouchPoints > 0, const_ai = const_Ze.indexOf("Linux") >= 0, const_Ze?.indexOf("Mobi") >= 0, const_li = globalThis._VSCODE_NLS_LANGUAGE || const_kt, const_Zt = navigator.language.toLowerCase(), const_Vs = const_Zt) : console.error("Unable to resolve platform.");

var const_Qo;

(arg => {
  function value() {
    return const_li;
  }
  arg.value = value;
  function isDefaultVariant() {
    return const_li.length === 2 ? const_li === "en" : const_li.length >= 3 ? const_li[0] === "e" && const_li[1] === "n" && const_li[2] === "-" : !1;
  }
  arg.isDefaultVariant = isDefaultVariant;
  function isDefault() {
    return const_li === "en";
  }
  arg.isDefault = isDefault;
})(const_Qo ||= {});

var const_ea = typeof const_gt.postMessage == "function" && !const_gt.importScripts;

(() => {
  if (const_ea) {
    let list = [];
    const_gt.addEventListener("message", event => {
      if (event.data && event.data.vscodeScheduleAsyncWork) for (let count2 = 0, length = list.length; count2 < length; count2++) {
        let value = list[count2];
        if (value.id === event.data.vscodeScheduleAsyncWork) {
          list.splice(count2, 1), value.callback();
          return;
        }
      }
    });
    let count = 0;
    return callback => {
      let vscodeScheduleAsyncWork = ++count;
      list.push({
        id: vscodeScheduleAsyncWork,
        callback
      }), const_gt.postMessage({
        vscodeScheduleAsyncWork
      }, "*");
    };
  }
  return arg => setTimeout(arg);
})();

var const_ta = !!(const_Ze && const_Ze.indexOf("Chrome") >= 0);

const_Ze && const_Ze.indexOf("Firefox") >= 0, !const_ta && const_Ze && const_Ze.indexOf("Safari") >= 0, const_Ze && const_Ze.indexOf("Edg/") >= 0, const_Ze && const_Ze.indexOf("Android") >= 0;

var const_wt = typeof navigator == "object" ? navigator : {};

const_hn || document.queryCommandSupported && document.queryCommandSupported("copy") || const_wt && const_wt.clipboard && const_wt.clipboard.writeText, const_hn || const_wt && const_wt.clipboard && const_wt.clipboard.readText;

var Class_xs = class {
  constructor() {
    this._keyCodeToStr = [], this._strToKeyCode = Object.create(null);
  }
  define(arg, arg2) {
    this._keyCodeToStr[arg] = arg2, this._strToKeyCode[arg2.toLowerCase()] = arg;
  }
  keyCodeToStr(arg) {
    return this._keyCodeToStr[arg];
  }
  strToKeyCode(arg) {
    return this._strToKeyCode[arg.toLowerCase()] || 0;
  }
};

var const_Di = new Class_xs();

var const_Xs = new Class_xs();

var const_js = new Class_xs();

var array = new Array(230);

var const_dn;

(arg => {
  function toString(arg2) {
    return const_Di.keyCodeToStr(arg2);
  }
  arg.toString = toString;
  function fromString(arg2) {
    return const_Di.strToKeyCode(arg2);
  }
  arg.fromString = fromString;
  function toUserSettingsUS(arg2) {
    return const_Xs.keyCodeToStr(arg2);
  }
  arg.toUserSettingsUS = toUserSettingsUS;
  function toUserSettingsGeneral(arg2) {
    return const_js.keyCodeToStr(arg2);
  }
  arg.toUserSettingsGeneral = toUserSettingsGeneral;
  function fromUserSettings(arg2) {
    return const_Xs.strToKeyCode(arg2) || const_js.strToKeyCode(arg2);
  }
  arg.fromUserSettings = fromUserSettings;
  function toElectronAccelerator(arg2) {
    if (arg2 >= 98 && arg2 <= 113) return null;
    switch (arg2) {
      case 16:
        return "Up";
      case 18:
        return "Down";
      case 15:
        return "Left";
      case 17:
        return "Right";
    }
    return const_Di.keyCodeToStr(arg2);
  }
  arg.toElectronAccelerator = toElectronAccelerator;
})(const_dn ||= {});

var Class_sa = class value {
  constructor(ctrlKey, shiftKey, altKey, metaKey, keyCode) {
    this.ctrlKey = ctrlKey, this.shiftKey = shiftKey, this.altKey = altKey, this.metaKey = metaKey, this.keyCode = keyCode;
  }
  equals(arg) {
    return arg instanceof value && this.ctrlKey === arg.ctrlKey && this.shiftKey === arg.shiftKey && this.altKey === arg.altKey && this.metaKey === arg.metaKey && this.keyCode === arg.keyCode;
  }
  getHashCode() {
    let value2 = this.ctrlKey ? "1" : "0",
      value3 = this.shiftKey ? "1" : "0",
      value4 = this.altKey ? "1" : "0",
      value5 = this.metaKey ? "1" : "0";
    return `K${value2}${value3}${value4}${value5}${this.keyCode}`;
  }
  isModifierKey() {
    return this.keyCode === 0 || this.keyCode === 5 || this.keyCode === 57 || this.keyCode === 6 || this.keyCode === 4;
  }
  toKeybinding() {
    return new Class_ra([this]);
  }
  isDuplicateModifierCase() {
    return this.ctrlKey && this.keyCode === 5 || this.shiftKey && this.keyCode === 4 || this.altKey && this.keyCode === 6 || this.metaKey && this.keyCode === 57;
  }
};

var Class_ra = class {
  constructor(chords) {
    if (chords.length === 0) throw fn_Ro("chords");
    this.chords = chords;
  }
  getHashCode() {
    let hashCode = "";
    for (let count = 0, length = this.chords.length; count < length; count++) count !== 0 && (hashCode += ";"), hashCode += this.chords[count].getHashCode();
    return hashCode;
  }
  equals(arg) {
    if (arg === null || this.chords.length !== arg.chords.length) return !1;
    for (let count = 0; count < this.chords.length; count++) if (!this.chords[count].equals(arg.chords[count])) return !1;
    return !0;
  }
};

function fn_na(arg) {
  if (arg.charCode) {
    let upperCase = String.fromCharCode(arg.charCode).toUpperCase();
    return const_dn.fromString(upperCase);
  }
  let keyCode = arg.keyCode;
  if (keyCode === 3) return 7;
  if (const_Gi) switch (keyCode) {
    case 59:
      return 85;
    case 60:
      if (const_ai) return 97;
      break;
    case 61:
      return 86;
    case 107:
      return 109;
    case 109:
      return 111;
    case 173:
      return 88;
    case 224:
      if (const_Zi2) return 57;
      break;
  } else if (const_Yo2 && (const_Zi2 && keyCode === 93 || !const_Zi2 && keyCode === 92)) return 57;
  return array[keyCode] || 0;
}

var const_oa = const_Zi2 ? 256 : 2048;

var const_aa = 512;

var const_la = 1024;

var const_ha = const_Zi2 ? 2048 : 256;

var Class_Gs = class {
  constructor(arg) {
    this._standardKeyboardEventBrand = !0;
    let browserEvent = arg;
    this.browserEvent = browserEvent, this.target = browserEvent.target, this.ctrlKey = browserEvent.ctrlKey, this.shiftKey = browserEvent.shiftKey, this.altKey = browserEvent.altKey, this.metaKey = browserEvent.metaKey, this.altGraphKey = browserEvent.getModifierState?.("AltGraph"), this.keyCode = fn_na(browserEvent), this.code = browserEvent.code, this.ctrlKey = this.ctrlKey || this.keyCode === 5, this.altKey = this.altKey || this.keyCode === 6, this.shiftKey = this.shiftKey || this.keyCode === 4, this.metaKey = this.metaKey || this.keyCode === 57, this._asKeybinding = this._computeKeybinding(), this._asKeyCodeChord = this._computeKeyCodeChord();
  }
  preventDefault() {
    this.browserEvent && this.browserEvent.preventDefault && this.browserEvent.preventDefault();
  }
  stopPropagation() {
    this.browserEvent && this.browserEvent.stopPropagation && this.browserEvent.stopPropagation();
  }
  toKeyCodeChord() {
    return this._asKeyCodeChord;
  }
  equals(arg) {
    return this._asKeybinding === arg;
  }
  _computeKeybinding() {
    let keyCode = 0;
    this.keyCode !== 5 && this.keyCode !== 4 && this.keyCode !== 6 && this.keyCode !== 57 && (keyCode = this.keyCode);
    let count = 0;
    return this.ctrlKey && (count |= const_oa), this.altKey && (count |= const_aa), this.shiftKey && (count |= const_la), this.metaKey && (count |= const_ha), count |= keyCode, count;
  }
  _computeKeyCodeChord() {
    let keyCode = 0;
    return this.keyCode !== 5 && this.keyCode !== 4 && this.keyCode !== 6 && this.keyCode !== 57 && (keyCode = this.keyCode), new Class_sa(this.ctrlKey, this.shiftKey, this.altKey, this.metaKey, keyCode);
  }
};

var weakMap = new WeakMap();

function fn_ca(arg) {
  if (!arg.parent || arg.parent === arg) return null;
  try {
    let location = arg.location,
      location2 = arg.parent.location;
    if (location.origin !== "null" && location2.origin !== "null" && location.origin !== location2.origin) return null;
  } catch {
    return null;
  }
  return arg.parent;
}

var Class_da = class {
  static getSameOriginWindowChain(arg) {
    let value = weakMap.get(arg);
    if (!value) {
      value = [], weakMap.set(arg, value);
      let value2 = arg,
        value3;
      do value3 = fn_ca(value2), value3 ? value.push({
        window: new WeakRef(value2),
        iframeElement: value2.frameElement || null
      }) : value.push({
        window: new WeakRef(value2),
        iframeElement: null
      }), value2 = value3; while (value2);
    }
    return value.slice(0);
  }
  static getPositionOfChildWindowRelativeToAncestorWindow(arg, arg2) {
    if (!arg2 || arg === arg2) return {
      top: 0,
      left: 0
    };
    let top = 0,
      left = 0,
      sameOriginWindowChain = this.getSameOriginWindowChain(arg);
    for (let item of sameOriginWindowChain) {
      let value = item.window.deref();
      if (top += value?.scrollY ?? 0, left += value?.scrollX ?? 0, value === arg2 || !item.iframeElement) break;
      let boundingClientRect = item.iframeElement.getBoundingClientRect();
      top += boundingClientRect.top, left += boundingClientRect.left;
    }
    return {
      top,
      left
    };
  }
};

var Class_Qt = class {
  constructor(arg, browserEvent) {
    this.timestamp = Date.now(), this.browserEvent = browserEvent, this.leftButton = browserEvent.button === 0, this.middleButton = browserEvent.button === 1, this.rightButton = browserEvent.button === 2, this.buttons = browserEvent.buttons, this.target = browserEvent.target, this.detail = browserEvent.detail || 1, browserEvent.type === "dblclick" && (this.detail = 2), this.ctrlKey = browserEvent.ctrlKey, this.shiftKey = browserEvent.shiftKey, this.altKey = browserEvent.altKey, this.metaKey = browserEvent.metaKey, typeof browserEvent.pageX == "number" ? (this.posx = browserEvent.pageX, this.posy = browserEvent.pageY) : (this.posx = browserEvent.clientX + this.target.ownerDocument.body.scrollLeft + this.target.ownerDocument.documentElement.scrollLeft, this.posy = browserEvent.clientY + this.target.ownerDocument.body.scrollTop + this.target.ownerDocument.documentElement.scrollTop);
    let positionOfChildWindowRelativeToAncestorWindow = Class_da.getPositionOfChildWindowRelativeToAncestorWindow(arg, browserEvent.view);
    this.posx -= positionOfChildWindowRelativeToAncestorWindow.left, this.posy -= positionOfChildWindowRelativeToAncestorWindow.top;
  }
  preventDefault() {
    this.browserEvent.preventDefault();
  }
  stopPropagation() {
    this.browserEvent.stopPropagation();
  }
};

var Class_Zs = class {
  constructor(arg, deltaX = 0, deltaY = 0) {
    this.browserEvent = arg || null, this.target = arg ? arg.target || arg.targetNode || arg.srcElement : null, this.deltaY = deltaY, this.deltaX = deltaX;
    let value = !1;
    if (const_ks) {
      let value2 = navigator.userAgent.match(/Chrome\/(\d+)/);
      value = (value2 ? parseInt(value2[1]) : 123) <= 122;
    }
    if (arg) {
      let value2 = arg,
        value3 = arg,
        devicePixelRatio = arg.view?.devicePixelRatio || 1;
      if (typeof value2.wheelDeltaY < "u") value ? this.deltaY = value2.wheelDeltaY / (120 * devicePixelRatio) : this.deltaY = value2.wheelDeltaY / 120;else if (typeof value3.VERTICAL_AXIS < "u" && value3.axis === value3.VERTICAL_AXIS) this.deltaY = -value3.detail / 3;else if (arg.type === "wheel") {
        let value4 = arg;
        value4.deltaMode === value4.DOM_DELTA_LINE ? const_Gi && !const_Zi2 ? this.deltaY = -arg.deltaY / 3 : this.deltaY = -arg.deltaY : this.deltaY = -arg.deltaY / 40;
      }
      if (typeof value2.wheelDeltaX < "u") const_Xo && const_Ji ? this.deltaX = -(value2.wheelDeltaX / 120) : value ? this.deltaX = value2.wheelDeltaX / (120 * devicePixelRatio) : this.deltaX = value2.wheelDeltaX / 120;else if (typeof value3.HORIZONTAL_AXIS < "u" && value3.axis === value3.HORIZONTAL_AXIS) this.deltaX = -arg.detail / 3;else if (arg.type === "wheel") {
        let value4 = arg;
        value4.deltaMode === value4.DOM_DELTA_LINE ? const_Gi && !const_Zi2 ? this.deltaX = -arg.deltaX / 3 : this.deltaX = -arg.deltaX : this.deltaX = -arg.deltaX / 40;
      }
      this.deltaY === 0 && this.deltaX === 0 && arg.wheelDelta && (value ? this.deltaY = arg.wheelDelta / (120 * devicePixelRatio) : this.deltaY = arg.wheelDelta / 120);
    }
  }
  preventDefault() {
    this.browserEvent?.preventDefault();
  }
  stopPropagation() {
    this.browserEvent?.stopPropagation();
  }
};

var const__n = Object.freeze(function (arg, arg2) {
  let value = setTimeout(arg.bind(arg2), 0);
  return {
    dispose() {
      clearTimeout(value);
    }
  };
});

var const_ua;

(arg => {
  function isCancellationToken(arg2) {
    return arg2 === arg.None || arg2 === arg.Cancelled || arg2 instanceof Class__a ? !0 : !arg2 || typeof arg2 != "object" ? !1 : typeof arg2.isCancellationRequested == "boolean" && typeof arg2.onCancellationRequested == "function";
  }
  arg.isCancellationToken = isCancellationToken, arg.None = Object.freeze({
    isCancellationRequested: !1,
    onCancellationRequested: const_Se.None
  }), arg.Cancelled = Object.freeze({
    isCancellationRequested: !0,
    onCancellationRequested: const__n
  });
})(const_ua ||= {});

var Class__a = class {
  constructor() {
    this._isCancelled = !1, this._emitter = null;
  }
  cancel() {
    this._isCancelled || (this._isCancelled = !0, this._emitter && (this._emitter.fire(void 0), this.dispose()));
  }
  get isCancellationRequested() {
    return this._isCancelled;
  }
  get onCancellationRequested() {
    return this._isCancelled ? const__n : (this._emitter || (this._emitter = new Class_b()), this._emitter.event);
  }
  dispose() {
    this._emitter && (this._emitter.dispose(), this._emitter = null);
  }
};

var Class_Es = class {
  constructor(arg, arg2) {
    this._isDisposed = !1, this._token = -1, typeof arg == "function" && typeof arg2 == "number" && this.setIfNotSet(arg, arg2);
  }
  dispose() {
    this.cancel(), this._isDisposed = !0;
  }
  cancel() {
    this._token !== -1 && (clearTimeout(this._token), this._token = -1);
  }
  cancelAndSet(arg, arg2) {
    if (this._isDisposed) throw new Class_Ui2("Calling 'cancelAndSet' on a disposed TimeoutTimer");
    this.cancel(), this._token = setTimeout(() => {
      this._token = -1, arg();
    }, arg2);
  }
  setIfNotSet(arg, arg2) {
    if (this._isDisposed) throw new Class_Ui2("Calling 'setIfNotSet' on a disposed TimeoutTimer");
    this._token === -1 && (this._token = setTimeout(() => {
      this._token = -1, arg();
    }, arg2));
  }
};

var Class_fa = class {
  constructor() {
    this.disposable = void 0, this.isDisposed = !1;
  }
  cancel() {
    this.disposable?.dispose(), this.disposable = void 0;
  }
  cancelAndSet(arg, arg2, arg3 = globalThis) {
    if (this.isDisposed) throw new Class_Ui2("Calling 'cancelAndSet' on a disposed IntervalTimer");
    this.cancel();
    let value = arg3.setInterval(() => {
      arg();
    }, arg2);
    this.disposable = fn_G(() => {
      arg3.clearInterval(value), this.disposable = void 0;
    });
  }
  dispose() {
    this.cancel(), this.isDisposed = !0;
  }
};

var const_pa;

(arg => {
  async function settled(arg2) {
    let value,
      value2 = await Promise.all(arg2.map(item => item.then(result => result, result => {
        value || (value = result);
      })));
    if (typeof value < "u") throw value;
    return value2;
  }
  arg.settled = settled;
  function withAsyncBody(arg2) {
    return new Promise(async (resolve, reject) => {
      try {
        await arg2(resolve, reject);
      } catch (error) {
        reject(error);
      }
    });
  }
  arg.withAsyncBody = withAsyncBody;
})(const_pa ||= {});

var Class_Qs2 = class value {
  static fromArray(arg) {
    return new value(arg2 => {
      arg2.emitMany(arg);
    });
  }
  static fromPromise(arg) {
    return new value(async arg2 => {
      arg2.emitMany(await arg);
    });
  }
  static fromPromises(arg) {
    return new value(async arg2 => {
      await Promise.all(arg.map(async item => arg2.emitOne(await item)));
    });
  }
  static merge(arg) {
    return new value(async arg2 => {
      await Promise.all(arg.map(async item => {
        for await (let item2 of item) arg2.emitOne(item2);
      }));
    });
  }
  constructor(arg, _onReturn) {
    this._state = 0, this._results = [], this._error = null, this._onReturn = _onReturn, this._onStateChanged = new Class_b(), queueMicrotask(async () => {
      let value2 = {
        emitOne: arg2 => this.emitOne(arg2),
        emitMany: arg2 => this.emitMany(arg2),
        reject: arg2 => this.reject(arg2)
      };
      try {
        await Promise.resolve(arg(value2)), this.resolve();
      } catch (error) {
        this.reject(error);
      } finally {
        value2.emitOne = void 0, value2.emitMany = void 0, value2.reject = void 0;
      }
    });
  }
  [Symbol.asyncIterator]() {
    let count = 0;
    return {
      next: async () => {
        do {
          if (this._state === 2) throw this._error;
          if (count < this._results.length) return {
            done: !1,
            value: this._results[count++]
          };
          if (this._state === 1) return {
            done: !0,
            value: void 0
          };
          await const_Se.toPromise(this._onStateChanged.event);
        } while (!0);
      },
      return: async () => (this._onReturn?.(), {
        done: !0,
        value: void 0
      })
    };
  }
  static map(arg, arg2) {
    return new value(async arg3 => {
      for await (let item of arg) arg3.emitOne(arg2(item));
    });
  }
  map(arg) {
    return value.map(this, arg);
  }
  static filter(arg, arg2) {
    return new value(async arg3 => {
      for await (let item of arg) arg2(item) && arg3.emitOne(item);
    });
  }
  filter(arg) {
    return value.filter(this, arg);
  }
  static coalesce(arg) {
    return value.filter(arg, item => !!item);
  }
  coalesce() {
    return value.coalesce(this);
  }
  static async toPromise(arg) {
    let list = [];
    for await (let item of arg) list.push(item);
    return list;
  }
  toPromise() {
    return value.toPromise(this);
  }
  emitOne(arg) {
    this._state === 0 && (this._results.push(arg), this._onStateChanged.fire());
  }
  emitMany(arg) {
    this._state === 0 && (this._results = this._results.concat(arg), this._onStateChanged.fire());
  }
  resolve() {
    this._state === 0 && (this._state = 1, this._onStateChanged.fire());
  }
  reject(_error) {
    this._state === 0 && (this._state = 2, this._error = _error, this._onStateChanged.fire());
  }
};

Class_Qs2.EMPTY = Class_Qs2.fromArray([]);

var {
  getWindow,
  getWindowId,
  onDidRegisterWindow
} = function () {
  let map2 = new Map(),
    value = {
      window: window2,
      disposables: new Class_sn()
    };
  map2.set(window2.vscodeWindowId, value);
  let value2 = new Class_b(),
    value3 = new Class_b(),
    value4 = new Class_b();
  function getWindowById(arg, arg2) {
    return (typeof arg == "number" ? map2.get(arg) : void 0) ?? (arg2 ? value : void 0);
  }
  return {
    onDidRegisterWindow: value2.event,
    onWillUnregisterWindow: value4.event,
    onDidUnregisterWindow: value3.event,
    registerWindow(window3) {
      if (map2.has(window3.vscodeWindowId)) return Class_H.None;
      let value5 = new Class_sn(),
        value6 = {
          window: window3,
          disposables: value5.add(new Class_sn())
        };
      return map2.set(window3.vscodeWindowId, value6), value5.add(fn_G(() => {
        map2.delete(window3.vscodeWindowId), value3.fire(window3);
      })), value5.add(fn_P(window3, const_de.BEFORE_UNLOAD, () => {
        value4.fire(window3);
      })), value2.fire(value6), value5;
    },
    getWindows() {
      return map2.values();
    },
    getWindowsCount() {
      return map2.size;
    },
    getWindowId(arg) {
      return arg.vscodeWindowId;
    },
    hasWindow(arg) {
      return map2.has(arg);
    },
    getWindowById,
    getWindow(arg) {
      let value5 = arg;
      if (value5?.ownerDocument?.defaultView) return value5.ownerDocument.defaultView.window;
      let value6 = arg;
      return value6?.view ? value6.view.window : window2;
    },
    getDocument(arg) {
      return getWindow(arg).document;
    }
  };
}();

var Class_ma = class {
  constructor(_node, _type, _handler, arg) {
    this._node = _node, this._type = _type, this._handler = _handler, this._options = arg || !1, this._node.addEventListener(this._type, this._handler, this._options);
  }
  dispose() {
    this._handler && (this._node.removeEventListener(this._type, this._handler, this._options), this._node = null, this._handler = null);
  }
};

function fn_P(arg, arg2, arg3, arg4) {
  return new Class_ma(arg, arg2, arg3, arg4);
}

var fn_er = function (arg, arg2, arg3, arg4) {
  return fn_P(arg, arg2, arg3, arg4);
};

var const_Bs;

var Class_Sa2 = class extends Class_fa {
  constructor(arg) {
    super(), this.defaultTarget = arg && getWindow(arg);
  }
  cancelAndSet(arg, arg2, arg3) {
    return super.cancelAndSet(arg, arg2, arg3 ?? this.defaultTarget);
  }
};

var Class_tr = class {
  constructor(_runner, priority = 0) {
    this._runner = _runner, this.priority = priority, this._canceled = !1;
  }
  dispose() {
    this._canceled = !0;
  }
  execute() {
    if (!this._canceled) try {
      this._runner();
    } catch (error) {
      fn_oi(error);
    }
  }
  static sort(arg, arg2) {
    return arg2.priority - arg.priority;
  }
};

(function () {
  let map2 = new Map(),
    map3 = new Map(),
    map4 = new Map(),
    map5 = new Map(),
    fn = arg => {
      map4.set(arg, !1);
      let value = map2.get(arg) ?? [];
      for (map3.set(arg, value), map2.set(arg, []), map5.set(arg, !0); value.length > 0;) value.sort(Class_tr.sort), value.shift().execute();
      map5.set(arg, !1);
    };
  const_Bs = (arg, arg2, arg3 = 0) => {
    let windowId = getWindowId(arg),
      value = new Class_tr(arg2, arg3),
      value2 = map2.get(windowId);
    return value2 || (value2 = [], map2.set(windowId, value2)), value2.push(value), map4.get(windowId) || (map4.set(windowId, !0), arg.requestAnimationFrame(() => fn(windowId))), value;
  };
})();

function fn_ba(arg) {
  let boundingClientRect = arg.getBoundingClientRect(),
    window3 = getWindow(arg);
  return {
    left: boundingClientRect.left + window3.scrollX,
    top: boundingClientRect.top + window3.scrollY,
    width: boundingClientRect.width,
    height: boundingClientRect.height
  };
}

var const_de = {
  CLICK: "click",
  MOUSE_DOWN: "mousedown",
  MOUSE_OVER: "mouseover",
  MOUSE_LEAVE: "mouseleave",
  MOUSE_WHEEL: "wheel",
  POINTER_UP: "pointerup",
  POINTER_DOWN: "pointerdown",
  POINTER_MOVE: "pointermove",
  KEY_DOWN: "keydown",
  KEY_UP: "keyup",
  BEFORE_UNLOAD: "beforeunload",
  CHANGE: "change",
  FOCUS: "focus",
  BLUR: "blur",
  INPUT: "input"
};

var Class_wa = class {
  constructor(domNode) {
    this.domNode = domNode, this._maxWidth = "", this._width = "", this._height = "", this._top = "", this._left = "", this._bottom = "", this._right = "", this._paddingTop = "", this._paddingLeft = "", this._paddingBottom = "", this._paddingRight = "", this._fontFamily = "", this._fontWeight = "", this._fontSize = "", this._fontStyle = "", this._fontFeatureSettings = "", this._fontVariationSettings = "", this._textDecoration = "", this._lineHeight = "", this._letterSpacing = "", this._className = "", this._display = "", this._position = "", this._visibility = "", this._color = "", this._backgroundColor = "", this._layerHint = !1, this._contain = "none", this._boxShadow = "";
  }
  setMaxWidth(arg) {
    let _maxWidth = fn_De(arg);
    this._maxWidth !== _maxWidth && (this._maxWidth = _maxWidth, this.domNode.style.maxWidth = this._maxWidth);
  }
  setWidth(arg) {
    let _width = fn_De(arg);
    this._width !== _width && (this._width = _width, this.domNode.style.width = this._width);
  }
  setHeight(arg) {
    let _height = fn_De(arg);
    this._height !== _height && (this._height = _height, this.domNode.style.height = this._height);
  }
  setTop(arg) {
    let _top = fn_De(arg);
    this._top !== _top && (this._top = _top, this.domNode.style.top = this._top);
  }
  setLeft(arg) {
    let _left = fn_De(arg);
    this._left !== _left && (this._left = _left, this.domNode.style.left = this._left);
  }
  setBottom(arg) {
    let _bottom = fn_De(arg);
    this._bottom !== _bottom && (this._bottom = _bottom, this.domNode.style.bottom = this._bottom);
  }
  setRight(arg) {
    let _right = fn_De(arg);
    this._right !== _right && (this._right = _right, this.domNode.style.right = this._right);
  }
  setPaddingTop(arg) {
    let _paddingTop = fn_De(arg);
    this._paddingTop !== _paddingTop && (this._paddingTop = _paddingTop, this.domNode.style.paddingTop = this._paddingTop);
  }
  setPaddingLeft(arg) {
    let _paddingLeft = fn_De(arg);
    this._paddingLeft !== _paddingLeft && (this._paddingLeft = _paddingLeft, this.domNode.style.paddingLeft = this._paddingLeft);
  }
  setPaddingBottom(arg) {
    let _paddingBottom = fn_De(arg);
    this._paddingBottom !== _paddingBottom && (this._paddingBottom = _paddingBottom, this.domNode.style.paddingBottom = this._paddingBottom);
  }
  setPaddingRight(arg) {
    let _paddingRight = fn_De(arg);
    this._paddingRight !== _paddingRight && (this._paddingRight = _paddingRight, this.domNode.style.paddingRight = this._paddingRight);
  }
  setFontFamily(_fontFamily) {
    this._fontFamily !== _fontFamily && (this._fontFamily = _fontFamily, this.domNode.style.fontFamily = this._fontFamily);
  }
  setFontWeight(_fontWeight) {
    this._fontWeight !== _fontWeight && (this._fontWeight = _fontWeight, this.domNode.style.fontWeight = this._fontWeight);
  }
  setFontSize(arg) {
    let _fontSize = fn_De(arg);
    this._fontSize !== _fontSize && (this._fontSize = _fontSize, this.domNode.style.fontSize = this._fontSize);
  }
  setFontStyle(_fontStyle) {
    this._fontStyle !== _fontStyle && (this._fontStyle = _fontStyle, this.domNode.style.fontStyle = this._fontStyle);
  }
  setFontFeatureSettings(_fontFeatureSettings) {
    this._fontFeatureSettings !== _fontFeatureSettings && (this._fontFeatureSettings = _fontFeatureSettings, this.domNode.style.fontFeatureSettings = this._fontFeatureSettings);
  }
  setFontVariationSettings(_fontVariationSettings) {
    this._fontVariationSettings !== _fontVariationSettings && (this._fontVariationSettings = _fontVariationSettings, this.domNode.style.fontVariationSettings = this._fontVariationSettings);
  }
  setTextDecoration(_textDecoration) {
    this._textDecoration !== _textDecoration && (this._textDecoration = _textDecoration, this.domNode.style.textDecoration = this._textDecoration);
  }
  setLineHeight(arg) {
    let _lineHeight = fn_De(arg);
    this._lineHeight !== _lineHeight && (this._lineHeight = _lineHeight, this.domNode.style.lineHeight = this._lineHeight);
  }
  setLetterSpacing(arg) {
    let _letterSpacing = fn_De(arg);
    this._letterSpacing !== _letterSpacing && (this._letterSpacing = _letterSpacing, this.domNode.style.letterSpacing = this._letterSpacing);
  }
  setClassName(_className) {
    this._className !== _className && (this._className = _className, this.domNode.className = this._className);
  }
  toggleClassName(arg, arg2) {
    this.domNode.classList.toggle(arg, arg2), this._className = this.domNode.className;
  }
  setDisplay(_display) {
    this._display !== _display && (this._display = _display, this.domNode.style.display = this._display);
  }
  setPosition(_position) {
    this._position !== _position && (this._position = _position, this.domNode.style.position = this._position);
  }
  setVisibility(_visibility) {
    this._visibility !== _visibility && (this._visibility = _visibility, this.domNode.style.visibility = this._visibility);
  }
  setColor(_color) {
    this._color !== _color && (this._color = _color, this.domNode.style.color = this._color);
  }
  setBackgroundColor(_backgroundColor) {
    this._backgroundColor !== _backgroundColor && (this._backgroundColor = _backgroundColor, this.domNode.style.backgroundColor = this._backgroundColor);
  }
  setLayerHinting(_layerHint) {
    this._layerHint !== _layerHint && (this._layerHint = _layerHint, this.domNode.style.transform = this._layerHint ? "translate3d(0px, 0px, 0px)" : "");
  }
  setBoxShadow(_boxShadow) {
    this._boxShadow !== _boxShadow && (this._boxShadow = _boxShadow, this.domNode.style.boxShadow = _boxShadow);
  }
  setContain(_contain) {
    this._contain !== _contain && (this._contain = _contain, this.domNode.style.contain = this._contain);
  }
  setAttribute(arg, arg2) {
    this.domNode.setAttribute(arg, arg2);
  }
  removeAttribute(arg) {
    this.domNode.removeAttribute(arg);
  }
  appendChild(arg) {
    this.domNode.appendChild(arg.domNode);
  }
  removeChild(arg) {
    this.domNode.removeChild(arg.domNode);
  }
};

function fn_De(arg) {
  return typeof arg == "number" ? `${arg}px` : arg;
}

function fn_Kt(arg) {
  return new Class_wa(arg);
}

var Class_fn = class {
  constructor() {
    this._hooks = new Class_sn(), this._pointerMoveCallback = null, this._onStopCallback = null;
  }
  dispose() {
    this.stopMonitoring(!1), this._hooks.dispose();
  }
  stopMonitoring(arg, arg2) {
    if (!this.isMonitoring()) return;
    this._hooks.clear(), this._pointerMoveCallback = null;
    let _onStopCallback = this._onStopCallback;
    this._onStopCallback = null, arg && _onStopCallback && _onStopCallback(arg2);
  }
  isMonitoring() {
    return !!this._pointerMoveCallback;
  }
  startMonitoring(arg, arg2, arg3, _pointerMoveCallback, _onStopCallback) {
    this.isMonitoring() && this.stopMonitoring(!1), this._pointerMoveCallback = _pointerMoveCallback, this._onStopCallback = _onStopCallback;
    let window3 = arg;
    try {
      arg.setPointerCapture(arg2), this._hooks.add(fn_G(() => {
        try {
          arg.releasePointerCapture(arg2);
        } catch {}
      }));
    } catch {
      window3 = getWindow(arg);
    }
    this._hooks.add(fn_P(window3, const_de.POINTER_MOVE, arg4 => {
      if (arg4.buttons !== arg3) {
        this.stopMonitoring(!0);
        return;
      }
      arg4.preventDefault(), this._pointerMoveCallback(arg4);
    })), this._hooks.add(fn_P(window3, const_de.POINTER_UP, arg4 => this.stopMonitoring(!0)));
  }
};

function fn_ya(arg, arg2, arg3) {
  let value = null,
    get = null;
  if (typeof arg3.value == "function" ? (value = "value", get = arg3.value, get.length !== 0 && console.warn("Memoize should only be used in functions with zero parameters")) : typeof arg3.get == "function" && (value = "get", get = arg3.get), !get) throw new Error("not supported");
  let value2 = `$memoize$${arg2}`;
  arg3[value] = function (...arg4) {
    return this.hasOwnProperty(value2) || Object.defineProperty(this, value2, {
      configurable: !1,
      enumerable: !1,
      writable: !1,
      value: get.apply(this, arg4)
    }), this[value2];
  };
}

var const_qe;

(arg => (arg.Tap = "-xterm-gesturetap", arg.Change = "-xterm-gesturechange", arg.Start = "-xterm-gesturestart", arg.End = "-xterm-gesturesend", arg.Contextmenu = "-xterm-gesturecontextmenu"))(const_qe ||= {});

var Class_Ht = class value extends Class_H {
  constructor() {
    super(), this.dispatched = !1, this.targets = new Class_qs(), this.ignoreTargets = new Class_qs(), this.activeTouches = {}, this.handle = null, this._lastSetTapCountTime = 0, this._register(const_Se.runAndSubscribe(onDidRegisterWindow, ({
      window: window3,
      disposables
    }) => {
      disposables.add(fn_P(window3.document, "touchstart", arg => this.onTouchStart(arg), {
        passive: !1
      })), disposables.add(fn_P(window3.document, "touchend", arg => this.onTouchEnd(window3, arg))), disposables.add(fn_P(window3.document, "touchmove", arg => this.onTouchMove(arg), {
        passive: !1
      }));
    }, {
      window: window2,
      disposables: this._store
    }));
  }
  static addTarget(arg) {
    if (!value.isTouchDevice()) return Class_H.None;
    value.INSTANCE || (value.INSTANCE = new value());
    let value2 = value.INSTANCE.targets.push(arg);
    return fn_G(value2);
  }
  static ignoreTarget(arg) {
    if (!value.isTouchDevice()) return Class_H.None;
    value.INSTANCE || (value.INSTANCE = new value());
    let value2 = value.INSTANCE.ignoreTargets.push(arg);
    return fn_G(value2);
  }
  static isTouchDevice() {
    return "ontouchstart" in window2 || navigator.maxTouchPoints > 0;
  }
  dispose() {
    this.handle && (this.handle.dispose(), this.handle = null), super.dispose();
  }
  onTouchStart(arg) {
    let initialTimeStamp = Date.now();
    this.handle && (this.handle.dispose(), this.handle = null);
    for (let count = 0, length = arg.targetTouches.length; count < length; count++) {
      let value2 = arg.targetTouches.item(count);
      this.activeTouches[value2.identifier] = {
        id: value2.identifier,
        initialTarget: value2.target,
        initialTimeStamp,
        initialPageX: value2.pageX,
        initialPageY: value2.pageY,
        rollingTimestamps: [initialTimeStamp],
        rollingPageX: [value2.pageX],
        rollingPageY: [value2.pageY]
      };
      let value3 = this.newGestureEvent(const_qe.Start, value2.target);
      value3.pageX = value2.pageX, value3.pageY = value2.pageY, this.dispatchEvent(value3);
    }
    this.dispatched && (arg.preventDefault(), arg.stopPropagation(), this.dispatched = !1);
  }
  onTouchEnd(arg, arg2) {
    let value2 = Date.now(),
      length = Object.keys(this.activeTouches).length;
    for (let count = 0, length2 = arg2.changedTouches.length; count < length2; count++) {
      let value3 = arg2.changedTouches.item(count);
      if (!this.activeTouches.hasOwnProperty(String(value3.identifier))) {
        console.warn("move of an UNKNOWN touch", value3);
        continue;
      }
      let value4 = this.activeTouches[value3.identifier],
        value5 = Date.now() - value4.initialTimeStamp;
      if (value5 < value.HOLD_DELAY && Math.abs(value4.initialPageX - fn_Le(value4.rollingPageX)) < 30 && Math.abs(value4.initialPageY - fn_Le(value4.rollingPageY)) < 30) {
        let value6 = this.newGestureEvent(const_qe.Tap, value4.initialTarget);
        value6.pageX = fn_Le(value4.rollingPageX), value6.pageY = fn_Le(value4.rollingPageY), this.dispatchEvent(value6);
      } else if (value5 >= value.HOLD_DELAY && Math.abs(value4.initialPageX - fn_Le(value4.rollingPageX)) < 30 && Math.abs(value4.initialPageY - fn_Le(value4.rollingPageY)) < 30) {
        let value6 = this.newGestureEvent(const_qe.Contextmenu, value4.initialTarget);
        value6.pageX = fn_Le(value4.rollingPageX), value6.pageY = fn_Le(value4.rollingPageY), this.dispatchEvent(value6);
      } else if (length === 1) {
        let value6 = fn_Le(value4.rollingPageX),
          value7 = fn_Le(value4.rollingPageY),
          value8 = fn_Le(value4.rollingTimestamps) - value4.rollingTimestamps[0],
          value9 = value6 - value4.rollingPageX[0],
          value10 = value7 - value4.rollingPageY[0],
          value11 = [...this.targets].filter(item => value4.initialTarget instanceof Node && item.contains(value4.initialTarget));
        this.inertia(arg, value11, value2, Math.abs(value9) / value8, value9 > 0 ? 1 : -1, value6, Math.abs(value10) / value8, value10 > 0 ? 1 : -1, value7);
      }
      this.dispatchEvent(this.newGestureEvent(const_qe.End, value4.initialTarget)), delete this.activeTouches[value3.identifier];
    }
    this.dispatched && (arg2.preventDefault(), arg2.stopPropagation(), this.dispatched = !1);
  }
  newGestureEvent(arg, initialTarget) {
    let event = document.createEvent("CustomEvent");
    return event.initEvent(arg, !1, !0), event.initialTarget = initialTarget, event.tapCount = 0, event;
  }
  dispatchEvent(arg) {
    if (arg.type === const_qe.Tap) {
      let time = new Date().getTime(),
        tapCount = 0;
      time - this._lastSetTapCountTime > value.CLEAR_TAP_COUNT_TIME ? tapCount = 1 : tapCount = 2, this._lastSetTapCountTime = time, arg.tapCount = tapCount;
    } else (arg.type === const_qe.Change || arg.type === const_qe.Contextmenu) && (this._lastSetTapCountTime = 0);
    if (arg.initialTarget instanceof Node) {
      for (let ignoreTarget of this.ignoreTargets) if (ignoreTarget.contains(arg.initialTarget)) return;
      let list = [];
      for (let target of this.targets) if (target.contains(arg.initialTarget)) {
        let count = 0,
          initialTarget = arg.initialTarget;
        for (; initialTarget && initialTarget !== target;) count++, initialTarget = initialTarget.parentElement;
        list.push([count, target]);
      }
      list.sort((value2, value3) => value2[0] - value3[0]);
      for (let [item, item2] of list) item2.dispatchEvent(arg), this.dispatched = !0;
    }
  }
  inertia(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
    this.handle = const_Bs(arg, () => {
      let value2 = Date.now(),
        value3 = value2 - arg3,
        translationX = 0,
        translationY = 0,
        value4 = !0;
      arg4 += value.SCROLL_FRICTION * value3, arg7 += value.SCROLL_FRICTION * value3, arg4 > 0 && (value4 = !1, translationX = arg5 * arg4 * value3), arg7 > 0 && (value4 = !1, translationY = arg8 * arg7 * value3);
      let value5 = this.newGestureEvent(const_qe.Change);
      value5.translationX = translationX, value5.translationY = translationY, arg2.forEach(item => item.dispatchEvent(value5)), value4 || this.inertia(arg, arg2, value2, arg4, arg5, arg6 + translationX, arg7, arg8, arg9 + translationY);
    });
  }
  onTouchMove(arg) {
    let value2 = Date.now();
    for (let count = 0, length = arg.changedTouches.length; count < length; count++) {
      let value3 = arg.changedTouches.item(count);
      if (!this.activeTouches.hasOwnProperty(String(value3.identifier))) {
        console.warn("end of an UNKNOWN touch", value3);
        continue;
      }
      let value4 = this.activeTouches[value3.identifier],
        value5 = this.newGestureEvent(const_qe.Change, value4.initialTarget);
      value5.translationX = value3.pageX - fn_Le(value4.rollingPageX), value5.translationY = value3.pageY - fn_Le(value4.rollingPageY), value5.pageX = value3.pageX, value5.pageY = value3.pageY, this.dispatchEvent(value5), value4.rollingPageX.length > 3 && (value4.rollingPageX.shift(), value4.rollingPageY.shift(), value4.rollingTimestamps.shift()), value4.rollingPageX.push(value3.pageX), value4.rollingPageY.push(value3.pageY), value4.rollingTimestamps.push(value2);
    }
    this.dispatched && (arg.preventDefault(), arg.stopPropagation(), this.dispatched = !1);
  }
};

Class_Ht.SCROLL_FRICTION = -.005, Class_Ht.HOLD_DELAY = 700, Class_Ht.CLEAR_TAP_COUNT_TIME = 400, fn_ie([fn_ya], Class_Ht, "isTouchDevice", 1);

var Class_Ds = class extends Class_H {
  onclick(arg, arg2) {
    this._register(fn_P(arg, const_de.CLICK, arg3 => arg2(new Class_Qt(getWindow(arg), arg3))));
  }
  onmousedown(arg, arg2) {
    this._register(fn_P(arg, const_de.MOUSE_DOWN, arg3 => arg2(new Class_Qt(getWindow(arg), arg3))));
  }
  onmouseover(arg, arg2) {
    this._register(fn_P(arg, const_de.MOUSE_OVER, arg3 => arg2(new Class_Qt(getWindow(arg), arg3))));
  }
  onmouseleave(arg, arg2) {
    this._register(fn_P(arg, const_de.MOUSE_LEAVE, arg3 => arg2(new Class_Qt(getWindow(arg), arg3))));
  }
  onkeydown(arg, arg2) {
    this._register(fn_P(arg, const_de.KEY_DOWN, arg3 => arg2(new Class_Gs(arg3))));
  }
  onkeyup(arg, arg2) {
    this._register(fn_P(arg, const_de.KEY_UP, arg3 => arg2(new Class_Gs(arg3))));
  }
  oninput(arg, arg2) {
    this._register(fn_P(arg, const_de.INPUT, arg2));
  }
  onblur(arg, arg2) {
    this._register(fn_P(arg, const_de.BLUR, arg2));
  }
  onfocus(arg, arg2) {
    this._register(fn_P(arg, const_de.FOCUS, arg2));
  }
  onchange(arg, arg2) {
    this._register(fn_P(arg, const_de.CHANGE, arg2));
  }
  ignoreGesture(arg) {
    return Class_Ht.ignoreTarget(arg);
  }
};

var const_ir = 11;

var Class_ka = class extends Class_Ds {
  constructor(arg) {
    super(), this._onActivate = arg.onActivate, this.bgDomNode = document.createElement("div"), this.bgDomNode.className = "arrow-background", this.bgDomNode.style.position = "absolute", this.bgDomNode.style.width = arg.bgWidth + "px", this.bgDomNode.style.height = arg.bgHeight + "px", typeof arg.top < "u" && (this.bgDomNode.style.top = "0px"), typeof arg.left < "u" && (this.bgDomNode.style.left = "0px"), typeof arg.bottom < "u" && (this.bgDomNode.style.bottom = "0px"), typeof arg.right < "u" && (this.bgDomNode.style.right = "0px"), this.domNode = document.createElement("div"), this.domNode.className = arg.className, this.domNode.style.position = "absolute", this.domNode.style.width = const_ir + "px", this.domNode.style.height = const_ir + "px", typeof arg.top < "u" && (this.domNode.style.top = arg.top + "px"), typeof arg.left < "u" && (this.domNode.style.left = arg.left + "px"), typeof arg.bottom < "u" && (this.domNode.style.bottom = arg.bottom + "px"), typeof arg.right < "u" && (this.domNode.style.right = arg.right + "px"), this._pointerMoveMonitor = this._register(new Class_fn()), this._register(fn_er(this.bgDomNode, const_de.POINTER_DOWN, arg2 => this._arrowPointerDown(arg2))), this._register(fn_er(this.domNode, const_de.POINTER_DOWN, arg2 => this._arrowPointerDown(arg2))), this._pointerdownRepeatTimer = this._register(new Class_Sa2()), this._pointerdownScheduleRepeatTimer = this._register(new Class_Es());
  }
  _arrowPointerDown(arg) {
    if (!arg.target || !(arg.target instanceof Element)) return;
    let fn = () => {
      this._pointerdownRepeatTimer.cancelAndSet(() => this._onActivate(), 1e3 / 24, getWindow(arg));
    };
    this._onActivate(), this._pointerdownRepeatTimer.cancel(), this._pointerdownScheduleRepeatTimer.cancelAndSet(fn, 200), this._pointerMoveMonitor.startMonitoring(arg.target, arg.pointerId, arg.buttons, arg2 => {}, () => {
      this._pointerdownRepeatTimer.cancel(), this._pointerdownScheduleRepeatTimer.cancel();
    }), arg.preventDefault();
  }
};

var Class_xa = class value {
  constructor(_forceIntegerValues, width, scrollWidth, rawScrollLeft, height, scrollHeight, rawScrollTop) {
    this._forceIntegerValues = _forceIntegerValues, this._scrollStateBrand = void 0, this._forceIntegerValues && (width = width | 0, scrollWidth = scrollWidth | 0, rawScrollLeft = rawScrollLeft | 0, height = height | 0, scrollHeight = scrollHeight | 0, rawScrollTop = rawScrollTop | 0), this.rawScrollLeft = rawScrollLeft, this.rawScrollTop = rawScrollTop, width < 0 && (width = 0), rawScrollLeft + width > scrollWidth && (rawScrollLeft = scrollWidth - width), rawScrollLeft < 0 && (rawScrollLeft = 0), height < 0 && (height = 0), rawScrollTop + height > scrollHeight && (rawScrollTop = scrollHeight - height), rawScrollTop < 0 && (rawScrollTop = 0), this.width = width, this.scrollWidth = scrollWidth, this.scrollLeft = rawScrollLeft, this.height = height, this.scrollHeight = scrollHeight, this.scrollTop = rawScrollTop;
  }
  equals(arg) {
    return this.rawScrollLeft === arg.rawScrollLeft && this.rawScrollTop === arg.rawScrollTop && this.width === arg.width && this.scrollWidth === arg.scrollWidth && this.scrollLeft === arg.scrollLeft && this.height === arg.height && this.scrollHeight === arg.scrollHeight && this.scrollTop === arg.scrollTop;
  }
  withScrollDimensions(arg, arg2) {
    return new value(this._forceIntegerValues, typeof arg.width < "u" ? arg.width : this.width, typeof arg.scrollWidth < "u" ? arg.scrollWidth : this.scrollWidth, arg2 ? this.rawScrollLeft : this.scrollLeft, typeof arg.height < "u" ? arg.height : this.height, typeof arg.scrollHeight < "u" ? arg.scrollHeight : this.scrollHeight, arg2 ? this.rawScrollTop : this.scrollTop);
  }
  withScrollPosition(arg) {
    return new value(this._forceIntegerValues, this.width, this.scrollWidth, typeof arg.scrollLeft < "u" ? arg.scrollLeft : this.rawScrollLeft, this.height, this.scrollHeight, typeof arg.scrollTop < "u" ? arg.scrollTop : this.rawScrollTop);
  }
  createScrollEvent(arg, inSmoothScrolling) {
    let widthChanged = this.width !== arg.width,
      scrollWidthChanged = this.scrollWidth !== arg.scrollWidth,
      scrollLeftChanged = this.scrollLeft !== arg.scrollLeft,
      heightChanged = this.height !== arg.height,
      scrollHeightChanged = this.scrollHeight !== arg.scrollHeight,
      scrollTopChanged = this.scrollTop !== arg.scrollTop;
    return {
      inSmoothScrolling,
      oldWidth: arg.width,
      oldScrollWidth: arg.scrollWidth,
      oldScrollLeft: arg.scrollLeft,
      width: this.width,
      scrollWidth: this.scrollWidth,
      scrollLeft: this.scrollLeft,
      oldHeight: arg.height,
      oldScrollHeight: arg.scrollHeight,
      oldScrollTop: arg.scrollTop,
      height: this.height,
      scrollHeight: this.scrollHeight,
      scrollTop: this.scrollTop,
      widthChanged,
      scrollWidthChanged,
      scrollLeftChanged,
      heightChanged,
      scrollHeightChanged,
      scrollTopChanged
    };
  }
};

var Class_Ea = class extends Class_H {
  constructor(arg) {
    super(), this._scrollableBrand = void 0, this._onScroll = this._register(new Class_b()), this.onScroll = this._onScroll.event, this._smoothScrollDuration = arg.smoothScrollDuration, this._scheduleAtNextAnimationFrame = arg.scheduleAtNextAnimationFrame, this._state = new Class_xa(arg.forceIntegerValues, 0, 0, 0, 0, 0, 0), this._smoothScrolling = null;
  }
  dispose() {
    this._smoothScrolling && (this._smoothScrolling.dispose(), this._smoothScrolling = null), super.dispose();
  }
  setSmoothScrollDuration(_smoothScrollDuration) {
    this._smoothScrollDuration = _smoothScrollDuration;
  }
  validateScrollPosition(arg) {
    return this._state.withScrollPosition(arg);
  }
  getScrollDimensions() {
    return this._state;
  }
  setScrollDimensions(arg, arg2) {
    let value = this._state.withScrollDimensions(arg, arg2);
    this._setState(value, !!this._smoothScrolling), this._smoothScrolling?.acceptScrollDimensions(this._state);
  }
  getFutureScrollPosition() {
    return this._smoothScrolling ? this._smoothScrolling.to : this._state;
  }
  getCurrentScrollPosition() {
    return this._state;
  }
  setScrollPositionNow(arg) {
    let value = this._state.withScrollPosition(arg);
    this._smoothScrolling && (this._smoothScrolling.dispose(), this._smoothScrolling = null), this._setState(value, !1);
  }
  setScrollPositionSmooth(arg, arg2) {
    if (this._smoothScrollDuration === 0) return this.setScrollPositionNow(arg);
    if (this._smoothScrolling) {
      arg = {
        scrollLeft: typeof arg.scrollLeft > "u" ? this._smoothScrolling.to.scrollLeft : arg.scrollLeft,
        scrollTop: typeof arg.scrollTop > "u" ? this._smoothScrolling.to.scrollTop : arg.scrollTop
      };
      let value = this._state.withScrollPosition(arg);
      if (this._smoothScrolling.to.scrollLeft === value.scrollLeft && this._smoothScrolling.to.scrollTop === value.scrollTop) return;
      let _smoothScrolling;
      arg2 ? _smoothScrolling = new Class_rr(this._smoothScrolling.from, value, this._smoothScrolling.startTime, this._smoothScrolling.duration) : _smoothScrolling = this._smoothScrolling.combine(this._state, value, this._smoothScrollDuration), this._smoothScrolling.dispose(), this._smoothScrolling = _smoothScrolling;
    } else {
      let value = this._state.withScrollPosition(arg);
      this._smoothScrolling = Class_rr.start(this._state, value, this._smoothScrollDuration);
    }
    this._smoothScrolling.animationFrameDisposable = this._scheduleAtNextAnimationFrame(() => {
      this._smoothScrolling && (this._smoothScrolling.animationFrameDisposable = null, this._performSmoothScrolling());
    });
  }
  hasPendingScrollAnimation() {
    return !!this._smoothScrolling;
  }
  _performSmoothScrolling() {
    if (!this._smoothScrolling) return;
    let value = this._smoothScrolling.tick(),
      value2 = this._state.withScrollPosition(value);
    if (this._setState(value2, !0), !!this._smoothScrolling) {
      if (value.isDone) {
        this._smoothScrolling.dispose(), this._smoothScrolling = null;
        return;
      }
      this._smoothScrolling.animationFrameDisposable = this._scheduleAtNextAnimationFrame(() => {
        this._smoothScrolling && (this._smoothScrolling.animationFrameDisposable = null, this._performSmoothScrolling());
      });
    }
  }
  _setState(_state, arg) {
    let _state2 = this._state;
    _state2.equals(_state) || (this._state = _state, this._onScroll.fire(this._state.createScrollEvent(_state2, arg)));
  }
};

var Class_sr = class {
  constructor(scrollLeft, scrollTop, isDone) {
    this.scrollLeft = scrollLeft, this.scrollTop = scrollTop, this.isDone = isDone;
  }
};

function fn_Ri(arg, arg2) {
  let value = arg2 - arg;
  return function (arg3) {
    return arg + value * fn_Ra(arg3);
  };
}

function fn_Ba2(arg, arg2, arg3) {
  return function (arg4) {
    return arg4 < arg3 ? arg(arg4 / arg3) : arg2((arg4 - arg3) / (1 - arg3));
  };
}

var Class_rr = class value {
  constructor(from, to, startTime, duration) {
    this.from = from, this.to = to, this.duration = duration, this.startTime = startTime, this.animationFrameDisposable = null, this._initAnimations();
  }
  _initAnimations() {
    this.scrollLeft = this._initAnimation(this.from.scrollLeft, this.to.scrollLeft, this.to.width), this.scrollTop = this._initAnimation(this.from.scrollTop, this.to.scrollTop, this.to.height);
  }
  _initAnimation(arg, arg2, arg3) {
    if (Math.abs(arg - arg2) > 2.5 * arg3) {
      let value2, value3;
      return arg < arg2 ? (value2 = arg + .75 * arg3, value3 = arg2 - .75 * arg3) : (value2 = arg - .75 * arg3, value3 = arg2 + .75 * arg3), fn_Ba2(fn_Ri(arg, value2), fn_Ri(value3, arg2), .33);
    }
    return fn_Ri(arg, arg2);
  }
  dispose() {
    this.animationFrameDisposable !== null && (this.animationFrameDisposable.dispose(), this.animationFrameDisposable = null);
  }
  acceptScrollDimensions(arg) {
    this.to = arg.withScrollPosition(this.to), this._initAnimations();
  }
  tick() {
    return this._tick(Date.now());
  }
  _tick(arg) {
    let value2 = (arg - this.startTime) / this.duration;
    if (value2 < 1) {
      let value3 = this.scrollLeft(value2),
        value4 = this.scrollTop(value2);
      return new Class_sr(value3, value4, !1);
    }
    return new Class_sr(this.to.scrollLeft, this.to.scrollTop, !0);
  }
  combine(arg, arg2, arg3) {
    return value.start(arg, arg2, arg3);
  }
  static start(arg, arg2, arg3) {
    arg3 = arg3 + 10;
    let value2 = Date.now() - 10;
    return new value(arg, arg2, value2, arg3);
  }
};

function fn_Da(arg) {
  return Math.pow(arg, 3);
}

function fn_Ra(arg) {
  return 1 - fn_Da(1 - arg);
}

var Class_Ma2 = class extends Class_H {
  constructor(_visibility, _visibleClassName, _invisibleClassName) {
    super(), this._visibility = _visibility, this._visibleClassName = _visibleClassName, this._invisibleClassName = _invisibleClassName, this._domNode = null, this._isVisible = !1, this._isNeeded = !1, this._rawShouldBeVisible = !1, this._shouldBeVisible = !1, this._revealTimer = this._register(new Class_Es());
  }
  setVisibility(_visibility) {
    this._visibility !== _visibility && (this._visibility = _visibility, this._updateShouldBeVisible());
  }
  setShouldBeVisible(_rawShouldBeVisible) {
    this._rawShouldBeVisible = _rawShouldBeVisible, this._updateShouldBeVisible();
  }
  _applyVisibilitySetting() {
    return this._visibility === 2 ? !1 : this._visibility === 3 ? !0 : this._rawShouldBeVisible;
  }
  _updateShouldBeVisible() {
    let _shouldBeVisible = this._applyVisibilitySetting();
    this._shouldBeVisible !== _shouldBeVisible && (this._shouldBeVisible = _shouldBeVisible, this.ensureVisibility());
  }
  setIsNeeded(_isNeeded) {
    this._isNeeded !== _isNeeded && (this._isNeeded = _isNeeded, this.ensureVisibility());
  }
  setDomNode(_domNode) {
    this._domNode = _domNode, this._domNode.setClassName(this._invisibleClassName), this.setShouldBeVisible(!1);
  }
  ensureVisibility() {
    if (!this._isNeeded) {
      this._hide(!1);
      return;
    }
    this._shouldBeVisible ? this._reveal() : this._hide(!0);
  }
  _reveal() {
    this._isVisible || (this._isVisible = !0, this._revealTimer.setIfNotSet(() => {
      this._domNode?.setClassName(this._visibleClassName);
    }, 0));
  }
  _hide(arg) {
    this._revealTimer.cancel(), this._isVisible && (this._isVisible = !1, this._domNode?.setClassName(this._invisibleClassName + (arg ? " fade" : "")));
  }
};

var const_La2 = 140;

var Class_pn = class extends Class_Ds {
  constructor(arg) {
    super(), this._lazyRender = arg.lazyRender, this._host = arg.host, this._scrollable = arg.scrollable, this._scrollByPage = arg.scrollByPage, this._scrollbarState = arg.scrollbarState, this._visibilityController = this._register(new Class_Ma2(arg.visibility, "visible scrollbar " + arg.extraScrollbarClassName, "invisible scrollbar " + arg.extraScrollbarClassName)), this._visibilityController.setIsNeeded(this._scrollbarState.isNeeded()), this._pointerMoveMonitor = this._register(new Class_fn()), this._shouldRender = !0, this.domNode = fn_Kt(document.createElement("div")), this.domNode.setAttribute("role", "presentation"), this.domNode.setAttribute("aria-hidden", "true"), this._visibilityController.setDomNode(this.domNode), this.domNode.setPosition("absolute"), this._register(fn_P(this.domNode.domNode, const_de.POINTER_DOWN, arg2 => this._domNodePointerDown(arg2)));
  }
  _createArrow(arg) {
    let value = this._register(new Class_ka(arg));
    this.domNode.domNode.appendChild(value.bgDomNode), this.domNode.domNode.appendChild(value.domNode);
  }
  _createSlider(arg, arg2, arg3, arg4) {
    this.slider = fn_Kt(document.createElement("div")), this.slider.setClassName("slider"), this.slider.setPosition("absolute"), this.slider.setTop(arg), this.slider.setLeft(arg2), typeof arg3 == "number" && this.slider.setWidth(arg3), typeof arg4 == "number" && this.slider.setHeight(arg4), this.slider.setLayerHinting(!0), this.slider.setContain("strict"), this.domNode.domNode.appendChild(this.slider.domNode), this._register(fn_P(this.slider.domNode, const_de.POINTER_DOWN, arg5 => {
      arg5.button === 0 && (arg5.preventDefault(), this._sliderPointerDown(arg5));
    })), this.onclick(this.slider.domNode, arg5 => {
      arg5.leftButton && arg5.stopPropagation();
    });
  }
  _onElementSize(arg) {
    return this._scrollbarState.setVisibleSize(arg) && (this._visibilityController.setIsNeeded(this._scrollbarState.isNeeded()), this._shouldRender = !0, this._lazyRender || this.render()), this._shouldRender;
  }
  _onElementScrollSize(arg) {
    return this._scrollbarState.setScrollSize(arg) && (this._visibilityController.setIsNeeded(this._scrollbarState.isNeeded()), this._shouldRender = !0, this._lazyRender || this.render()), this._shouldRender;
  }
  _onElementScrollPosition(arg) {
    return this._scrollbarState.setScrollPosition(arg) && (this._visibilityController.setIsNeeded(this._scrollbarState.isNeeded()), this._shouldRender = !0, this._lazyRender || this.render()), this._shouldRender;
  }
  beginReveal() {
    this._visibilityController.setShouldBeVisible(!0);
  }
  beginHide() {
    this._visibilityController.setShouldBeVisible(!1);
  }
  render() {
    this._shouldRender && (this._shouldRender = !1, this._renderDomNode(this._scrollbarState.getRectangleLargeSize(), this._scrollbarState.getRectangleSmallSize()), this._updateSlider(this._scrollbarState.getSliderSize(), this._scrollbarState.getArrowSize() + this._scrollbarState.getSliderPosition()));
  }
  _domNodePointerDown(arg) {
    arg.target === this.domNode.domNode && this._onPointerDown(arg);
  }
  delegatePointerDown(arg) {
    let top = this.domNode.domNode.getClientRects()[0].top,
      value = top + this._scrollbarState.getSliderPosition(),
      value2 = top + this._scrollbarState.getSliderPosition() + this._scrollbarState.getSliderSize(),
      value3 = this._sliderPointerPosition(arg);
    value <= value3 && value3 <= value2 ? arg.button === 0 && (arg.preventDefault(), this._sliderPointerDown(arg)) : this._onPointerDown(arg);
  }
  _onPointerDown(arg) {
    let offsetX, offsetY;
    if (arg.target === this.domNode.domNode && typeof arg.offsetX == "number" && typeof arg.offsetY == "number") offsetX = arg.offsetX, offsetY = arg.offsetY;else {
      let value2 = fn_ba(this.domNode.domNode);
      offsetX = arg.pageX - value2.left, offsetY = arg.pageY - value2.top;
    }
    let value = this._pointerDownRelativePosition(offsetX, offsetY);
    this._setDesiredScrollPositionNow(this._scrollByPage ? this._scrollbarState.getDesiredScrollPositionFromOffsetPaged(value) : this._scrollbarState.getDesiredScrollPositionFromOffset(value)), arg.button === 0 && (arg.preventDefault(), this._sliderPointerDown(arg));
  }
  _sliderPointerDown(arg) {
    if (!arg.target || !(arg.target instanceof Element)) return;
    let value = this._sliderPointerPosition(arg),
      value2 = this._sliderOrthogonalPointerPosition(arg),
      value3 = this._scrollbarState.clone();
    this.slider.toggleClassName("active", !0), this._pointerMoveMonitor.startMonitoring(arg.target, arg.pointerId, arg.buttons, arg2 => {
      let value4 = this._sliderOrthogonalPointerPosition(arg2),
        value5 = Math.abs(value4 - value2);
      if (const_Ji && value5 > const_La2) {
        this._setDesiredScrollPositionNow(value3.getScrollPosition());
        return;
      }
      let value6 = this._sliderPointerPosition(arg2) - value;
      this._setDesiredScrollPositionNow(value3.getDesiredScrollPositionFromDelta(value6));
    }, () => {
      this.slider.toggleClassName("active", !1), this._host.onDragEnd();
    }), this._host.onDragStart();
  }
  _setDesiredScrollPositionNow(arg) {
    let value = {};
    this.writeScrollPosition(value, arg), this._scrollable.setScrollPositionNow(value);
  }
  updateScrollbarSize(arg) {
    this._updateScrollbarSize(arg), this._scrollbarState.setScrollbarSize(arg), this._shouldRender = !0, this._lazyRender || this.render();
  }
  isNeeded() {
    return this._scrollbarState.isNeeded();
  }
};

var Class_gn = class value {
  constructor(arg, arg2, arg3, _visibleSize, _scrollSize, _scrollPosition) {
    this._scrollbarSize = Math.round(arg2), this._oppositeScrollbarSize = Math.round(arg3), this._arrowSize = Math.round(arg), this._visibleSize = _visibleSize, this._scrollSize = _scrollSize, this._scrollPosition = _scrollPosition, this._computedAvailableSize = 0, this._computedIsNeeded = !1, this._computedSliderSize = 0, this._computedSliderRatio = 0, this._computedSliderPosition = 0, this._refreshComputedValues();
  }
  clone() {
    return new value(this._arrowSize, this._scrollbarSize, this._oppositeScrollbarSize, this._visibleSize, this._scrollSize, this._scrollPosition);
  }
  setVisibleSize(arg) {
    let _visibleSize = Math.round(arg);
    return this._visibleSize !== _visibleSize ? (this._visibleSize = _visibleSize, this._refreshComputedValues(), !0) : !1;
  }
  setScrollSize(arg) {
    let _scrollSize = Math.round(arg);
    return this._scrollSize !== _scrollSize ? (this._scrollSize = _scrollSize, this._refreshComputedValues(), !0) : !1;
  }
  setScrollPosition(arg) {
    let _scrollPosition = Math.round(arg);
    return this._scrollPosition !== _scrollPosition ? (this._scrollPosition = _scrollPosition, this._refreshComputedValues(), !0) : !1;
  }
  setScrollbarSize(arg) {
    this._scrollbarSize = Math.round(arg);
  }
  setOppositeScrollbarSize(arg) {
    this._oppositeScrollbarSize = Math.round(arg);
  }
  static _computeValues(arg, arg2, arg3, arg4, arg5) {
    let value2 = Math.max(0, arg3 - arg),
      value3 = Math.max(0, value2 - 2 * arg2),
      computedIsNeeded = arg4 > 0 && arg4 > arg3;
    if (!computedIsNeeded) return {
      computedAvailableSize: Math.round(value2),
      computedIsNeeded,
      computedSliderSize: Math.round(value3),
      computedSliderRatio: 0,
      computedSliderPosition: 0
    };
    let value4 = Math.round(Math.max(20, Math.floor(arg3 * value3 / arg4))),
      computedSliderRatio = (value3 - value4) / (arg4 - arg3),
      value5 = arg5 * computedSliderRatio;
    return {
      computedAvailableSize: Math.round(value2),
      computedIsNeeded,
      computedSliderSize: Math.round(value4),
      computedSliderRatio,
      computedSliderPosition: Math.round(value5)
    };
  }
  _refreshComputedValues() {
    let value2 = value._computeValues(this._oppositeScrollbarSize, this._arrowSize, this._visibleSize, this._scrollSize, this._scrollPosition);
    this._computedAvailableSize = value2.computedAvailableSize, this._computedIsNeeded = value2.computedIsNeeded, this._computedSliderSize = value2.computedSliderSize, this._computedSliderRatio = value2.computedSliderRatio, this._computedSliderPosition = value2.computedSliderPosition;
  }
  getArrowSize() {
    return this._arrowSize;
  }
  getScrollPosition() {
    return this._scrollPosition;
  }
  getRectangleLargeSize() {
    return this._computedAvailableSize;
  }
  getRectangleSmallSize() {
    return this._scrollbarSize;
  }
  isNeeded() {
    return this._computedIsNeeded;
  }
  getSliderSize() {
    return this._computedSliderSize;
  }
  getSliderPosition() {
    return this._computedSliderPosition;
  }
  getDesiredScrollPositionFromOffset(arg) {
    if (!this._computedIsNeeded) return 0;
    let value2 = arg - this._arrowSize - this._computedSliderSize / 2;
    return Math.round(value2 / this._computedSliderRatio);
  }
  getDesiredScrollPositionFromOffsetPaged(arg) {
    if (!this._computedIsNeeded) return 0;
    let value2 = arg - this._arrowSize,
      _scrollPosition = this._scrollPosition;
    return value2 < this._computedSliderPosition ? _scrollPosition -= this._visibleSize : _scrollPosition += this._visibleSize, _scrollPosition;
  }
  getDesiredScrollPositionFromDelta(arg) {
    if (!this._computedIsNeeded) return 0;
    let value2 = this._computedSliderPosition + arg;
    return Math.round(value2 / this._computedSliderRatio);
  }
};

var Class_Ta = class extends Class_pn {
  constructor(scrollable, arg, host) {
    let scrollDimensions = scrollable.getScrollDimensions(),
      currentScrollPosition = scrollable.getCurrentScrollPosition();
    if (super({
      lazyRender: arg.lazyRender,
      host,
      scrollbarState: new Class_gn(arg.horizontalHasArrows ? arg.arrowSize : 0, arg.horizontal === 2 ? 0 : arg.horizontalScrollbarSize, arg.vertical === 2 ? 0 : arg.verticalScrollbarSize, scrollDimensions.width, scrollDimensions.scrollWidth, currentScrollPosition.scrollLeft),
      visibility: arg.horizontal,
      extraScrollbarClassName: "horizontal",
      scrollable,
      scrollByPage: arg.scrollByPage
    }), arg.horizontalHasArrows) throw new Error("horizontalHasArrows is not supported in xterm.js");
    this._createSlider(Math.floor((arg.horizontalScrollbarSize - arg.horizontalSliderSize) / 2), 0, void 0, arg.horizontalSliderSize);
  }
  _updateSlider(arg, arg2) {
    this.slider.setWidth(arg), this.slider.setLeft(arg2);
  }
  _renderDomNode(arg, arg2) {
    this.domNode.setWidth(arg), this.domNode.setHeight(arg2), this.domNode.setLeft(0), this.domNode.setBottom(0);
  }
  onDidScroll(arg) {
    return this._shouldRender = this._onElementScrollSize(arg.scrollWidth) || this._shouldRender, this._shouldRender = this._onElementScrollPosition(arg.scrollLeft) || this._shouldRender, this._shouldRender = this._onElementSize(arg.width) || this._shouldRender, this._shouldRender;
  }
  _pointerDownRelativePosition(arg, arg2) {
    return arg;
  }
  _sliderPointerPosition(arg) {
    return arg.pageX;
  }
  _sliderOrthogonalPointerPosition(arg) {
    return arg.pageY;
  }
  _updateScrollbarSize(arg) {
    this.slider.setHeight(arg);
  }
  writeScrollPosition(arg, scrollLeft) {
    arg.scrollLeft = scrollLeft;
  }
  updateOptions(arg) {
    this.updateScrollbarSize(arg.horizontal === 2 ? 0 : arg.horizontalScrollbarSize), this._scrollbarState.setOppositeScrollbarSize(arg.vertical === 2 ? 0 : arg.verticalScrollbarSize), this._visibilityController.setVisibility(arg.horizontal), this._scrollByPage = arg.scrollByPage;
  }
};

var Class_Pa = class extends Class_pn {
  constructor(scrollable, arg, host) {
    let scrollDimensions = scrollable.getScrollDimensions(),
      currentScrollPosition = scrollable.getCurrentScrollPosition();
    if (super({
      lazyRender: arg.lazyRender,
      host,
      scrollbarState: new Class_gn(arg.verticalHasArrows ? arg.arrowSize : 0, arg.vertical === 2 ? 0 : arg.verticalScrollbarSize, 0, scrollDimensions.height, scrollDimensions.scrollHeight, currentScrollPosition.scrollTop),
      visibility: arg.vertical,
      extraScrollbarClassName: "vertical",
      scrollable,
      scrollByPage: arg.scrollByPage
    }), arg.verticalHasArrows) throw new Error("horizontalHasArrows is not supported in xterm.js");
    this._createSlider(0, Math.floor((arg.verticalScrollbarSize - arg.verticalSliderSize) / 2), arg.verticalSliderSize, void 0);
  }
  _updateSlider(arg, arg2) {
    this.slider.setHeight(arg), this.slider.setTop(arg2);
  }
  _renderDomNode(arg, arg2) {
    this.domNode.setWidth(arg2), this.domNode.setHeight(arg), this.domNode.setRight(0), this.domNode.setTop(0);
  }
  onDidScroll(arg) {
    return this._shouldRender = this._onElementScrollSize(arg.scrollHeight) || this._shouldRender, this._shouldRender = this._onElementScrollPosition(arg.scrollTop) || this._shouldRender, this._shouldRender = this._onElementSize(arg.height) || this._shouldRender, this._shouldRender;
  }
  _pointerDownRelativePosition(arg, arg2) {
    return arg2;
  }
  _sliderPointerPosition(arg) {
    return arg.pageY;
  }
  _sliderOrthogonalPointerPosition(arg) {
    return arg.pageX;
  }
  _updateScrollbarSize(arg) {
    this.slider.setWidth(arg);
  }
  writeScrollPosition(arg, scrollTop) {
    arg.scrollTop = scrollTop;
  }
  updateOptions(arg) {
    this.updateScrollbarSize(arg.vertical === 2 ? 0 : arg.verticalScrollbarSize), this._scrollbarState.setOppositeScrollbarSize(0), this._visibilityController.setVisibility(arg.vertical), this._scrollByPage = arg.scrollByPage;
  }
};

var const_Aa2 = 500;

var const_nr = 50;

var Class_Ia = class {
  constructor(timestamp, deltaX, deltaY) {
    this.timestamp = timestamp, this.deltaX = deltaX, this.deltaY = deltaY, this.score = 0;
  }
};

var Class_is = class {
  constructor() {
    this._capacity = 5, this._memory = [], this._front = -1, this._rear = -1;
  }
  isPhysicalMouseWheel() {
    if (this._front === -1 && this._rear === -1) return !1;
    let count = 1,
      count2 = 0,
      count3 = 1,
      _rear = this._rear;
    do {
      let value = _rear === this._front ? count : Math.pow(2, -count3);
      if (count -= value, count2 += this._memory[_rear].score * value, _rear === this._front) break;
      _rear = (this._capacity + _rear - 1) % this._capacity, count3++;
    } while (!0);
    return count2 <= .5;
  }
  acceptStandardWheelEvent(arg) {
    if (const_ks) {
      let window3 = getWindow(arg.browserEvent),
        value = fn_Vo(window3);
      this.accept(Date.now(), arg.deltaX * value, arg.deltaY * value);
    } else this.accept(Date.now(), arg.deltaX, arg.deltaY);
  }
  accept(arg, arg2, arg3) {
    let value = null,
      value2 = new Class_Ia(arg, arg2, arg3);
    this._front === -1 && this._rear === -1 ? (this._memory[0] = value2, this._front = 0, this._rear = 0) : (value = this._memory[this._rear], this._rear = (this._rear + 1) % this._capacity, this._rear === this._front && (this._front = (this._front + 1) % this._capacity), this._memory[this._rear] = value2), value2.score = this._computeScore(value2, value);
  }
  _computeScore(arg, arg2) {
    if (Math.abs(arg.deltaX) > 0 && Math.abs(arg.deltaY) > 0) return 1;
    let count = .5;
    if ((!this._isAlmostInt(arg.deltaX) || !this._isAlmostInt(arg.deltaY)) && (count += .25), arg2) {
      let value = Math.abs(arg.deltaX),
        value2 = Math.abs(arg.deltaY),
        value3 = Math.abs(arg2.deltaX),
        value4 = Math.abs(arg2.deltaY),
        value5 = Math.max(Math.min(value, value3), 1),
        value6 = Math.max(Math.min(value2, value4), 1),
        value7 = Math.max(value, value3),
        value8 = Math.max(value2, value4);
      value7 % value5 === 0 && value8 % value6 === 0 && (count -= .5);
    }
    return Math.min(Math.max(count, 0), 1);
  }
  _isAlmostInt(arg) {
    return Math.abs(Math.round(arg) - arg) < .01;
  }
};

Class_is.INSTANCE = new Class_is();

var Class_Na = class extends Class_Ds {
  constructor(arg, arg2, _scrollable) {
    super(), this._onScroll = this._register(new Class_b()), this.onScroll = this._onScroll.event, this._onWillScroll = this._register(new Class_b()), this.onWillScroll = this._onWillScroll.event, this._options = fn_za(arg2), this._scrollable = _scrollable, this._register(this._scrollable.onScroll(arg3 => {
      this._onWillScroll.fire(arg3), this._onDidScroll(arg3), this._onScroll.fire(arg3);
    }));
    let value = {
      onMouseWheel: arg3 => this._onMouseWheel(arg3),
      onDragStart: () => this._onDragStart(),
      onDragEnd: () => this._onDragEnd()
    };
    this._verticalScrollbar = this._register(new Class_Pa(this._scrollable, this._options, value)), this._horizontalScrollbar = this._register(new Class_Ta(this._scrollable, this._options, value)), this._domNode = document.createElement("div"), this._domNode.className = "xterm-scrollable-element " + this._options.className, this._domNode.setAttribute("role", "presentation"), this._domNode.style.position = "relative", this._domNode.appendChild(arg), this._domNode.appendChild(this._horizontalScrollbar.domNode.domNode), this._domNode.appendChild(this._verticalScrollbar.domNode.domNode), this._options.useShadows ? (this._leftShadowDomNode = fn_Kt(document.createElement("div")), this._leftShadowDomNode.setClassName("shadow"), this._domNode.appendChild(this._leftShadowDomNode.domNode), this._topShadowDomNode = fn_Kt(document.createElement("div")), this._topShadowDomNode.setClassName("shadow"), this._domNode.appendChild(this._topShadowDomNode.domNode), this._topLeftShadowDomNode = fn_Kt(document.createElement("div")), this._topLeftShadowDomNode.setClassName("shadow"), this._domNode.appendChild(this._topLeftShadowDomNode.domNode)) : (this._leftShadowDomNode = null, this._topShadowDomNode = null, this._topLeftShadowDomNode = null), this._listenOnDomNode = this._options.listenOnDomNode || this._domNode, this._mouseWheelToDispose = [], this._setListeningToMouseWheel(this._options.handleMouseWheel), this.onmouseover(this._listenOnDomNode, arg3 => this._onMouseOver(arg3)), this.onmouseleave(this._listenOnDomNode, arg3 => this._onMouseLeave(arg3)), this._hideTimeout = this._register(new Class_Es()), this._isDragging = !1, this._mouseIsOver = !1, this._shouldRender = !0, this._revealOnScroll = !0;
  }
  get options() {
    return this._options;
  }
  dispose() {
    this._mouseWheelToDispose = fn_vt(this._mouseWheelToDispose), super.dispose();
  }
  getDomNode() {
    return this._domNode;
  }
  getOverviewRulerLayoutInfo() {
    return {
      parent: this._domNode,
      insertBefore: this._verticalScrollbar.domNode.domNode
    };
  }
  delegateVerticalScrollbarPointerDown(arg) {
    this._verticalScrollbar.delegatePointerDown(arg);
  }
  getScrollDimensions() {
    return this._scrollable.getScrollDimensions();
  }
  setScrollDimensions(arg) {
    this._scrollable.setScrollDimensions(arg, !1);
  }
  updateClassName(className) {
    this._options.className = className, const_Zi2 && (this._options.className += " mac"), this._domNode.className = "xterm-scrollable-element " + this._options.className;
  }
  updateOptions(arg) {
    typeof arg.handleMouseWheel < "u" && (this._options.handleMouseWheel = arg.handleMouseWheel, this._setListeningToMouseWheel(this._options.handleMouseWheel)), typeof arg.mouseWheelScrollSensitivity < "u" && (this._options.mouseWheelScrollSensitivity = arg.mouseWheelScrollSensitivity), typeof arg.fastScrollSensitivity < "u" && (this._options.fastScrollSensitivity = arg.fastScrollSensitivity), typeof arg.scrollPredominantAxis < "u" && (this._options.scrollPredominantAxis = arg.scrollPredominantAxis), typeof arg.horizontal < "u" && (this._options.horizontal = arg.horizontal), typeof arg.vertical < "u" && (this._options.vertical = arg.vertical), typeof arg.horizontalScrollbarSize < "u" && (this._options.horizontalScrollbarSize = arg.horizontalScrollbarSize), typeof arg.verticalScrollbarSize < "u" && (this._options.verticalScrollbarSize = arg.verticalScrollbarSize), typeof arg.scrollByPage < "u" && (this._options.scrollByPage = arg.scrollByPage), this._horizontalScrollbar.updateOptions(this._options), this._verticalScrollbar.updateOptions(this._options), this._options.lazyRender || this._render();
  }
  setRevealOnScroll(_revealOnScroll) {
    this._revealOnScroll = _revealOnScroll;
  }
  delegateScrollFromMouseWheelEvent(arg) {
    this._onMouseWheel(new Class_Zs(arg));
  }
  _setListeningToMouseWheel(arg) {
    if (this._mouseWheelToDispose.length > 0 !== arg && (this._mouseWheelToDispose = fn_vt(this._mouseWheelToDispose), arg)) {
      let fn = arg2 => {
        this._onMouseWheel(new Class_Zs(arg2));
      };
      this._mouseWheelToDispose.push(fn_P(this._listenOnDomNode, const_de.MOUSE_WHEEL, fn, {
        passive: !1
      }));
    }
  }
  _onMouseWheel(arg) {
    if (arg.browserEvent?.defaultPrevented) return;
    let INSTANCE = Class_is.INSTANCE;
    INSTANCE.acceptStandardWheelEvent(arg);
    let value = !1;
    if (arg.deltaY || arg.deltaX) {
      let value3 = arg.deltaY * this._options.mouseWheelScrollSensitivity,
        value4 = arg.deltaX * this._options.mouseWheelScrollSensitivity;
      this._options.scrollPredominantAxis && (this._options.scrollYToX && value4 + value3 === 0 ? value4 = value3 = 0 : Math.abs(value3) >= Math.abs(value4) ? value4 = 0 : value3 = 0), this._options.flipAxes && ([value3, value4] = [value4, value3]);
      let value5 = !const_Zi2 && arg.browserEvent && arg.browserEvent.shiftKey;
      (this._options.scrollYToX || value5) && !value4 && (value4 = value3, value3 = 0), arg.browserEvent && arg.browserEvent.altKey && (value4 = value4 * this._options.fastScrollSensitivity, value3 = value3 * this._options.fastScrollSensitivity);
      let futureScrollPosition = this._scrollable.getFutureScrollPosition(),
        value6 = {};
      if (value3) {
        let value7 = const_nr * value3,
          value8 = futureScrollPosition.scrollTop - (value7 < 0 ? Math.floor(value7) : Math.ceil(value7));
        this._verticalScrollbar.writeScrollPosition(value6, value8);
      }
      if (value4) {
        let value7 = const_nr * value4,
          value8 = futureScrollPosition.scrollLeft - (value7 < 0 ? Math.floor(value7) : Math.ceil(value7));
        this._horizontalScrollbar.writeScrollPosition(value6, value8);
      }
      value6 = this._scrollable.validateScrollPosition(value6), (futureScrollPosition.scrollLeft !== value6.scrollLeft || futureScrollPosition.scrollTop !== value6.scrollTop) && (this._options.mouseWheelSmoothScroll && INSTANCE.isPhysicalMouseWheel() ? this._scrollable.setScrollPositionSmooth(value6) : this._scrollable.setScrollPositionNow(value6), value = !0);
    }
    let value2 = value;
    !value2 && this._options.alwaysConsumeMouseWheel && (value2 = !0), !value2 && this._options.consumeMouseWheelIfScrollbarIsNeeded && (this._verticalScrollbar.isNeeded() || this._horizontalScrollbar.isNeeded()) && (value2 = !0), value2 && (arg.preventDefault(), arg.stopPropagation());
  }
  _onDidScroll(arg) {
    this._shouldRender = this._horizontalScrollbar.onDidScroll(arg) || this._shouldRender, this._shouldRender = this._verticalScrollbar.onDidScroll(arg) || this._shouldRender, this._options.useShadows && (this._shouldRender = !0), this._revealOnScroll && this._reveal(), this._options.lazyRender || this._render();
  }
  renderNow() {
    if (!this._options.lazyRender) throw new Error("Please use `lazyRender` together with `renderNow`!");
    this._render();
  }
  _render() {
    if (this._shouldRender && (this._shouldRender = !1, this._horizontalScrollbar.render(), this._verticalScrollbar.render(), this._options.useShadows)) {
      let currentScrollPosition = this._scrollable.getCurrentScrollPosition(),
        value = currentScrollPosition.scrollTop > 0,
        value2 = currentScrollPosition.scrollLeft > 0,
        value3 = value2 ? " left" : "",
        value4 = value ? " top" : "",
        value5 = value2 || value ? " top-left-corner" : "";
      this._leftShadowDomNode.setClassName(`shadow${value3}`), this._topShadowDomNode.setClassName(`shadow${value4}`), this._topLeftShadowDomNode.setClassName(`shadow${value5}${value4}${value3}`);
    }
  }
  _onDragStart() {
    this._isDragging = !0, this._reveal();
  }
  _onDragEnd() {
    this._isDragging = !1, this._hide();
  }
  _onMouseLeave(arg) {
    this._mouseIsOver = !1, this._hide();
  }
  _onMouseOver(arg) {
    this._mouseIsOver = !0, this._reveal();
  }
  _reveal() {
    this._verticalScrollbar.beginReveal(), this._horizontalScrollbar.beginReveal(), this._scheduleHide();
  }
  _hide() {
    !this._mouseIsOver && !this._isDragging && (this._verticalScrollbar.beginHide(), this._horizontalScrollbar.beginHide());
  }
  _scheduleHide() {
    !this._mouseIsOver && !this._isDragging && this._hideTimeout.cancelAndSet(() => this._hide(), const_Aa2);
  }
};

var Class_Ha = class extends Class_Na {
  constructor(arg, arg2, arg3) {
    super(arg, arg2, arg3);
  }
  setScrollPosition(arg) {
    arg.reuseAnimation ? this._scrollable.setScrollPositionSmooth(arg, arg.reuseAnimation) : this._scrollable.setScrollPositionNow(arg);
  }
  getScrollPosition() {
    return this._scrollable.getCurrentScrollPosition();
  }
};

function fn_za(arg) {
  let value = {
    lazyRender: typeof arg.lazyRender < "u" ? arg.lazyRender : !1,
    className: typeof arg.className < "u" ? arg.className : "",
    useShadows: typeof arg.useShadows < "u" ? arg.useShadows : !0,
    handleMouseWheel: typeof arg.handleMouseWheel < "u" ? arg.handleMouseWheel : !0,
    flipAxes: typeof arg.flipAxes < "u" ? arg.flipAxes : !1,
    consumeMouseWheelIfScrollbarIsNeeded: typeof arg.consumeMouseWheelIfScrollbarIsNeeded < "u" ? arg.consumeMouseWheelIfScrollbarIsNeeded : !1,
    alwaysConsumeMouseWheel: typeof arg.alwaysConsumeMouseWheel < "u" ? arg.alwaysConsumeMouseWheel : !1,
    scrollYToX: typeof arg.scrollYToX < "u" ? arg.scrollYToX : !1,
    mouseWheelScrollSensitivity: typeof arg.mouseWheelScrollSensitivity < "u" ? arg.mouseWheelScrollSensitivity : 1,
    fastScrollSensitivity: typeof arg.fastScrollSensitivity < "u" ? arg.fastScrollSensitivity : 5,
    scrollPredominantAxis: typeof arg.scrollPredominantAxis < "u" ? arg.scrollPredominantAxis : !0,
    mouseWheelSmoothScroll: typeof arg.mouseWheelSmoothScroll < "u" ? arg.mouseWheelSmoothScroll : !0,
    arrowSize: typeof arg.arrowSize < "u" ? arg.arrowSize : 11,
    listenOnDomNode: typeof arg.listenOnDomNode < "u" ? arg.listenOnDomNode : null,
    horizontal: typeof arg.horizontal < "u" ? arg.horizontal : 1,
    horizontalScrollbarSize: typeof arg.horizontalScrollbarSize < "u" ? arg.horizontalScrollbarSize : 10,
    horizontalSliderSize: typeof arg.horizontalSliderSize < "u" ? arg.horizontalSliderSize : 0,
    horizontalHasArrows: typeof arg.horizontalHasArrows < "u" ? arg.horizontalHasArrows : !1,
    vertical: typeof arg.vertical < "u" ? arg.vertical : 1,
    verticalScrollbarSize: typeof arg.verticalScrollbarSize < "u" ? arg.verticalScrollbarSize : 10,
    verticalHasArrows: typeof arg.verticalHasArrows < "u" ? arg.verticalHasArrows : !1,
    verticalSliderSize: typeof arg.verticalSliderSize < "u" ? arg.verticalSliderSize : 0,
    scrollByPage: typeof arg.scrollByPage < "u" ? arg.scrollByPage : !1
  };
  return value.horizontalSliderSize = typeof arg.horizontalSliderSize < "u" ? arg.horizontalSliderSize : value.horizontalScrollbarSize, value.verticalSliderSize = typeof arg.verticalSliderSize < "u" ? arg.verticalSliderSize : value.verticalScrollbarSize, const_Zi2 && (value.className += " mac"), value;
}

var Class_ss = class extends Class_H {
  constructor(arg, arg2, _bufferService, arg3, arg4, arg5, _optionsService, _renderService) {
    super(), this._bufferService = _bufferService, this._optionsService = _optionsService, this._renderService = _renderService, this._onRequestScrollLines = this._register(new Class_b()), this.onRequestScrollLines = this._onRequestScrollLines.event, this._isSyncing = !1, this._isHandlingScroll = !1, this._suppressOnScrollHandler = !1;
    let value = this._register(new Class_Ea({
      forceIntegerValues: !1,
      smoothScrollDuration: this._optionsService.rawOptions.smoothScrollDuration,
      scheduleAtNextAnimationFrame: arg6 => const_Bs(arg3.window, arg6)
    }));
    this._register(this._optionsService.onSpecificOptionChange("smoothScrollDuration", () => {
      value.setSmoothScrollDuration(this._optionsService.rawOptions.smoothScrollDuration);
    })), this._scrollableElement = this._register(new Class_Ha(arg2, {
      vertical: 1,
      horizontal: 2,
      useShadows: !1,
      mouseWheelSmoothScroll: !0,
      ...this._getChangeOptions()
    }, value)), this._register(this._optionsService.onMultipleOptionChange(["scrollSensitivity", "fastScrollSensitivity", "overviewRuler"], () => this._scrollableElement.updateOptions(this._getChangeOptions()))), this._register(arg4.onProtocolChange(arg6 => {
      this._scrollableElement.updateOptions({
        handleMouseWheel: !(arg6 & 16)
      });
    })), this._scrollableElement.setScrollDimensions({
      height: 0,
      scrollHeight: 0
    }), this._register(const_Se.runAndSubscribe(arg5.onChangeColors, () => {
      this._scrollableElement.getDomNode().style.backgroundColor = arg5.colors.background.css;
    })), arg.appendChild(this._scrollableElement.getDomNode()), this._register(fn_G(() => this._scrollableElement.getDomNode().remove())), this._styleElement = arg3.mainDocument.createElement("style"), arg2.appendChild(this._styleElement), this._register(fn_G(() => this._styleElement.remove())), this._register(const_Se.runAndSubscribe(arg5.onChangeColors, () => {
      this._styleElement.textContent = [".xterm .xterm-scrollable-element > .scrollbar > .slider {", `  background: ${arg5.colors.scrollbarSliderBackground.css};`, "}", ".xterm .xterm-scrollable-element > .scrollbar > .slider:hover {", `  background: ${arg5.colors.scrollbarSliderHoverBackground.css};`, "}", ".xterm .xterm-scrollable-element > .scrollbar > .slider.active {", `  background: ${arg5.colors.scrollbarSliderActiveBackground.css};`, "}"].join(`
`);
    })), this._register(this._bufferService.onResize(() => this.queueSync())), this._register(this._bufferService.buffers.onBufferActivate(() => {
      this._latestYDisp = void 0, this.queueSync();
    })), this._register(this._bufferService.onScroll(() => this._sync())), this._register(this._scrollableElement.onScroll(arg6 => this._handleScroll(arg6)));
    // Changed here, not in the original: a terminal that already has text when it is first drawn could not be scrolled
    // before its next output.
    this.queueSync();
  }
  scrollLines(arg) {
    let scrollPosition = this._scrollableElement.getScrollPosition();
    this._scrollableElement.setScrollPosition({
      reuseAnimation: !0,
      scrollTop: scrollPosition.scrollTop + arg * this._renderService.dimensions.css.cell.height
    });
  }
  scrollToLine(_latestYDisp, arg) {
    arg && (this._latestYDisp = _latestYDisp), this._scrollableElement.setScrollPosition({
      reuseAnimation: !arg,
      scrollTop: _latestYDisp * this._renderService.dimensions.css.cell.height
    });
  }
  _getChangeOptions() {
    return {
      mouseWheelScrollSensitivity: this._optionsService.rawOptions.scrollSensitivity,
      fastScrollSensitivity: this._optionsService.rawOptions.fastScrollSensitivity,
      verticalScrollbarSize: this._optionsService.rawOptions.overviewRuler?.width || 14
    };
  }
  queueSync(_latestYDisp) {
    _latestYDisp !== void 0 && (this._latestYDisp = _latestYDisp), this._queuedAnimationFrame === void 0 && (this._queuedAnimationFrame = this._renderService.addRefreshCallback(() => {
      this._queuedAnimationFrame = void 0, this._sync(this._latestYDisp);
    }));
  }
  _sync(arg = this._bufferService.buffer.ydisp) {
    !this._renderService || this._isSyncing || (this._isSyncing = !0, this._suppressOnScrollHandler = !0, this._scrollableElement.setScrollDimensions({
      height: this._renderService.dimensions.css.canvas.height,
      scrollHeight: this._renderService.dimensions.css.cell.height * this._bufferService.buffer.lines.length
    }), this._suppressOnScrollHandler = !1, arg !== this._latestYDisp && this._scrollableElement.setScrollPosition({
      scrollTop: arg * this._renderService.dimensions.css.cell.height
    }), this._isSyncing = !1);
  }
  _handleScroll(arg) {
    if (!this._renderService || this._isHandlingScroll || this._suppressOnScrollHandler) return;
    this._isHandlingScroll = !0;
    let _latestYDisp = Math.round(arg.scrollTop / this._renderService.dimensions.css.cell.height),
      value = _latestYDisp - this._bufferService.buffer.ydisp;
    value !== 0 && (this._latestYDisp = _latestYDisp, this._onRequestScrollLines.fire(value)), this._isHandlingScroll = !1;
  }
};

Class_ss = fn_ie([fn_k(2, const_xe), fn_k(3, const_tt), fn_k(4, const_jr), fn_k(5, const_Et), fn_k(6, const_Ee), fn_k(7, const_it)], Class_ss);

var Class_rs = class extends Class_H {
  constructor(_screenElement, _bufferService, _coreBrowserService, _decorationService, _renderService) {
    super(), this._screenElement = _screenElement, this._bufferService = _bufferService, this._coreBrowserService = _coreBrowserService, this._decorationService = _decorationService, this._renderService = _renderService, this._decorationElements = new Map(), this._altBufferIsActive = !1, this._dimensionsChanged = !1, this._container = document.createElement("div"), this._container.classList.add("xterm-decoration-container"), this._screenElement.appendChild(this._container), this._register(this._renderService.onRenderedViewportChange(() => this._doRefreshDecorations())), this._register(this._renderService.onDimensionsChange(() => {
      this._dimensionsChanged = !0, this._queueRefresh();
    })), this._register(this._coreBrowserService.onDprChange(() => this._queueRefresh())), this._register(this._bufferService.buffers.onBufferActivate(() => {
      this._altBufferIsActive = this._bufferService.buffer === this._bufferService.buffers.alt;
    })), this._register(this._decorationService.onDecorationRegistered(() => this._queueRefresh())), this._register(this._decorationService.onDecorationRemoved(arg => this._removeDecoration(arg))), this._register(fn_G(() => {
      this._container.remove(), this._decorationElements.clear();
    }));
  }
  _queueRefresh() {
    this._animationFrame === void 0 && (this._animationFrame = this._renderService.addRefreshCallback(() => {
      this._doRefreshDecorations(), this._animationFrame = void 0;
    }));
  }
  _doRefreshDecorations() {
    for (let decoration of this._decorationService.decorations) this._renderDecoration(decoration);
    this._dimensionsChanged = !1;
  }
  _renderDecoration(arg) {
    this._refreshStyle(arg), this._dimensionsChanged && this._refreshXPosition(arg);
  }
  _createElement(arg) {
    let element = this._coreBrowserService.mainDocument.createElement("div");
    element.classList.add("xterm-decoration"), element.classList.toggle("xterm-decoration-top-layer", arg?.options?.layer === "top"), element.style.width = `${Math.round((arg.options.width || 1) * this._renderService.dimensions.css.cell.width)}px`, element.style.height = `${(arg.options.height || 1) * this._renderService.dimensions.css.cell.height}px`, element.style.top = `${(arg.marker.line - this._bufferService.buffers.active.ydisp) * this._renderService.dimensions.css.cell.height}px`, element.style.lineHeight = `${this._renderService.dimensions.css.cell.height}px`;
    let value = arg.options.x ?? 0;
    return value && value > this._bufferService.cols && (element.style.display = "none"), this._refreshXPosition(arg, element), element;
  }
  _refreshStyle(arg) {
    let value = arg.marker.line - this._bufferService.buffers.active.ydisp;
    if (value < 0 || value >= this._bufferService.rows) arg.element && (arg.element.style.display = "none", arg.onRenderEmitter.fire(arg.element));else {
      let element = this._decorationElements.get(arg);
      element || (element = this._createElement(arg), arg.element = element, this._decorationElements.set(arg, element), this._container.appendChild(element), arg.onDispose(() => {
        this._decorationElements.delete(arg), element.remove();
      })), element.style.display = this._altBufferIsActive ? "none" : "block", this._altBufferIsActive || (element.style.width = `${Math.round((arg.options.width || 1) * this._renderService.dimensions.css.cell.width)}px`, element.style.height = `${(arg.options.height || 1) * this._renderService.dimensions.css.cell.height}px`, element.style.top = `${value * this._renderService.dimensions.css.cell.height}px`, element.style.lineHeight = `${this._renderService.dimensions.css.cell.height}px`), arg.onRenderEmitter.fire(element);
    }
  }
  _refreshXPosition(arg, arg2 = arg.element) {
    if (!arg2) return;
    let value = arg.options.x ?? 0;
    (arg.options.anchor || "left") === "right" ? arg2.style.right = value ? `${value * this._renderService.dimensions.css.cell.width}px` : "" : arg2.style.left = value ? `${value * this._renderService.dimensions.css.cell.width}px` : "";
  }
  _removeDecoration(arg) {
    this._decorationElements.get(arg)?.remove(), this._decorationElements.delete(arg), arg.dispose();
  }
};

Class_rs = fn_ie([fn_k(1, const_xe), fn_k(2, const_tt), fn_k(3, const_Xt), fn_k(4, const_it)], Class_rs);

var Class_Wa2 = class {
  constructor() {
    this._zones = [], this._zonePool = [], this._zonePoolIndex = 0, this._linePadding = {
      full: 0,
      left: 0,
      center: 0,
      right: 0
    };
  }
  get zones() {
    return this._zonePool.length = Math.min(this._zonePool.length, this._zones.length), this._zones;
  }
  clear() {
    this._zones.length = 0, this._zonePoolIndex = 0;
  }
  addDecoration(arg) {
    if (arg.options.overviewRulerOptions) {
      for (let _zone of this._zones) if (_zone.color === arg.options.overviewRulerOptions.color && _zone.position === arg.options.overviewRulerOptions.position) {
        if (this._lineIntersectsZone(_zone, arg.marker.line)) return;
        if (this._lineAdjacentToZone(_zone, arg.marker.line, arg.options.overviewRulerOptions.position)) {
          this._addLineToZone(_zone, arg.marker.line);
          return;
        }
      }
      if (this._zonePoolIndex < this._zonePool.length) {
        this._zonePool[this._zonePoolIndex].color = arg.options.overviewRulerOptions.color, this._zonePool[this._zonePoolIndex].position = arg.options.overviewRulerOptions.position, this._zonePool[this._zonePoolIndex].startBufferLine = arg.marker.line, this._zonePool[this._zonePoolIndex].endBufferLine = arg.marker.line, this._zones.push(this._zonePool[this._zonePoolIndex++]);
        return;
      }
      this._zones.push({
        color: arg.options.overviewRulerOptions.color,
        position: arg.options.overviewRulerOptions.position,
        startBufferLine: arg.marker.line,
        endBufferLine: arg.marker.line
      }), this._zonePool.push(this._zones[this._zones.length - 1]), this._zonePoolIndex++;
    }
  }
  setPadding(_linePadding) {
    this._linePadding = _linePadding;
  }
  _lineIntersectsZone(arg, arg2) {
    return arg2 >= arg.startBufferLine && arg2 <= arg.endBufferLine;
  }
  _lineAdjacentToZone(arg, arg2, arg3) {
    return arg2 >= arg.startBufferLine - this._linePadding[arg3 || "full"] && arg2 <= arg.endBufferLine + this._linePadding[arg3 || "full"];
  }
  _addLineToZone(arg, arg2) {
    arg.startBufferLine = Math.min(arg.startBufferLine, arg2), arg.endBufferLine = Math.max(arg.endBufferLine, arg2);
  }
};

var const_Ke = {
  full: 0,
  left: 0,
  center: 0,
  right: 0
};

var const_nt = {
  full: 0,
  left: 0,
  center: 0,
  right: 0
};

var const_Lt2 = {
  full: 0,
  left: 0,
  center: 0,
  right: 0
};

var Class__i = class extends Class_H {
  constructor(_viewportElement, _screenElement, _bufferService, _decorationService, _renderService, _optionsService, _themeService, _coreBrowserService) {
    super(), this._viewportElement = _viewportElement, this._screenElement = _screenElement, this._bufferService = _bufferService, this._decorationService = _decorationService, this._renderService = _renderService, this._optionsService = _optionsService, this._themeService = _themeService, this._coreBrowserService = _coreBrowserService, this._colorZoneStore = new Class_Wa2(), this._shouldUpdateDimensions = !0, this._shouldUpdateAnchor = !0, this._lastKnownBufferLength = 0, this._canvas = this._coreBrowserService.mainDocument.createElement("canvas"), this._canvas.classList.add("xterm-decoration-overview-ruler"), this._refreshCanvasDimensions(), this._viewportElement.parentElement?.insertBefore(this._canvas, this._viewportElement), this._register(fn_G(() => this._canvas?.remove()));
    let context = this._canvas.getContext("2d");
    if (context) this._ctx = context;else throw new Error("Ctx cannot be null");
    this._register(this._decorationService.onDecorationRegistered(() => this._queueRefresh(void 0, !0))), this._register(this._decorationService.onDecorationRemoved(() => this._queueRefresh(void 0, !0))), this._register(this._renderService.onRenderedViewportChange(() => this._queueRefresh())), this._register(this._bufferService.buffers.onBufferActivate(() => {
      this._canvas.style.display = this._bufferService.buffer === this._bufferService.buffers.alt ? "none" : "block";
    })), this._register(this._bufferService.onScroll(() => {
      this._lastKnownBufferLength !== this._bufferService.buffers.normal.lines.length && (this._refreshDrawHeightConstants(), this._refreshColorZonePadding());
    })), this._register(this._renderService.onRender(() => {
      (!this._containerHeight || this._containerHeight !== this._screenElement.clientHeight) && (this._queueRefresh(!0), this._containerHeight = this._screenElement.clientHeight);
    })), this._register(this._coreBrowserService.onDprChange(() => this._queueRefresh(!0))), this._register(this._optionsService.onSpecificOptionChange("overviewRuler", () => this._queueRefresh(!0))), this._register(this._themeService.onChangeColors(() => this._queueRefresh())), this._queueRefresh(!0);
  }
  get _width() {
    return this._optionsService.options.overviewRuler?.width || 0;
  }
  _refreshDrawConstants() {
    let right = Math.floor((this._canvas.width - 1) / 3),
      center = Math.ceil((this._canvas.width - 1) / 3);
    const_nt.full = this._canvas.width, const_nt.left = right, const_nt.center = center, const_nt.right = right, this._refreshDrawHeightConstants(), const_Lt2.full = 1, const_Lt2.left = 1, const_Lt2.center = 1 + const_nt.left, const_Lt2.right = 1 + const_nt.left + const_nt.center;
  }
  _refreshDrawHeightConstants() {
    const_Ke.full = Math.round(2 * this._coreBrowserService.dpr);
    let value = this._canvas.height / this._bufferService.buffer.lines.length,
      center = Math.round(Math.max(Math.min(value, 12), 6) * this._coreBrowserService.dpr);
    const_Ke.left = center, const_Ke.center = center, const_Ke.right = center;
  }
  _refreshColorZonePadding() {
    this._colorZoneStore.setPadding({
      full: Math.floor(this._bufferService.buffers.active.lines.length / (this._canvas.height - 1) * const_Ke.full),
      left: Math.floor(this._bufferService.buffers.active.lines.length / (this._canvas.height - 1) * const_Ke.left),
      center: Math.floor(this._bufferService.buffers.active.lines.length / (this._canvas.height - 1) * const_Ke.center),
      right: Math.floor(this._bufferService.buffers.active.lines.length / (this._canvas.height - 1) * const_Ke.right)
    }), this._lastKnownBufferLength = this._bufferService.buffers.normal.lines.length;
  }
  _refreshCanvasDimensions() {
    this._canvas.style.width = `${this._width}px`, this._canvas.width = Math.round(this._width * this._coreBrowserService.dpr), this._canvas.style.height = `${this._screenElement.clientHeight}px`, this._canvas.height = Math.round(this._screenElement.clientHeight * this._coreBrowserService.dpr), this._refreshDrawConstants(), this._refreshColorZonePadding();
  }
  _refreshDecorations() {
    this._shouldUpdateDimensions && this._refreshCanvasDimensions(), this._ctx.clearRect(0, 0, this._canvas.width, this._canvas.height), this._colorZoneStore.clear();
    for (let decoration of this._decorationService.decorations) this._colorZoneStore.addDecoration(decoration);
    this._ctx.lineWidth = 1, this._renderRulerOutline();
    let zones = this._colorZoneStore.zones;
    for (let zone of zones) zone.position !== "full" && this._renderColorZone(zone);
    for (let zone of zones) zone.position === "full" && this._renderColorZone(zone);
    this._shouldUpdateDimensions = !1, this._shouldUpdateAnchor = !1;
  }
  _renderRulerOutline() {
    this._ctx.fillStyle = this._themeService.colors.overviewRulerBorder.css, this._ctx.fillRect(0, 0, 1, this._canvas.height), this._optionsService.rawOptions.overviewRuler.showTopBorder && this._ctx.fillRect(1, 0, this._canvas.width - 1, 1), this._optionsService.rawOptions.overviewRuler.showBottomBorder && this._ctx.fillRect(1, this._canvas.height - 1, this._canvas.width - 1, this._canvas.height);
  }
  _renderColorZone(arg) {
    this._ctx.fillStyle = arg.color, this._ctx.fillRect(const_Lt2[arg.position || "full"], Math.round((this._canvas.height - 1) * (arg.startBufferLine / this._bufferService.buffers.active.lines.length) - const_Ke[arg.position || "full"] / 2), const_nt[arg.position || "full"], Math.round((this._canvas.height - 1) * ((arg.endBufferLine - arg.startBufferLine) / this._bufferService.buffers.active.lines.length) + const_Ke[arg.position || "full"]));
  }
  _queueRefresh(arg, arg2) {
    this._shouldUpdateDimensions = arg || this._shouldUpdateDimensions, this._shouldUpdateAnchor = arg2 || this._shouldUpdateAnchor, this._animationFrame === void 0 && (this._animationFrame = this._coreBrowserService.window.requestAnimationFrame(() => {
      this._refreshDecorations(), this._animationFrame = void 0;
    }));
  }
};

Class__i = fn_ie([fn_k(2, const_xe), fn_k(3, const_Xt), fn_k(4, const_it), fn_k(5, const_Ee), fn_k(6, const_Et), fn_k(7, const_tt)], Class__i);

var const_v;

(arg => (arg.NUL = "\0", arg.SOH = "", arg.STX = "", arg.ETX = "", arg.EOT = "", arg.ENQ = "", arg.ACK = "", arg.BEL = "\x07", arg.BS = "\b", arg.HT = "	", arg.LF = `
`, arg.VT = "\v", arg.FF = "\f", arg.CR = "\r", arg.SO = "", arg.SI = "", arg.DLE = "", arg.DC1 = "", arg.DC2 = "", arg.DC3 = "", arg.DC4 = "", arg.NAK = "", arg.SYN = "", arg.ETB = "", arg.CAN = "", arg.EM = "", arg.SUB = "", arg.ESC = "\x1B", arg.FS = "", arg.GS = "", arg.RS = "", arg.US = "", arg.SP = " ", arg.DEL = "\x7F"))(const_v ||= {});

var const_hi2;

(arg => (arg.PAD = "\x80", arg.HOP = "\x81", arg.BPH = "\x82", arg.NBH = "\x83", arg.IND = "\x84", arg.NEL = "\x85", arg.SSA = "\x86", arg.ESA = "\x87", arg.HTS = "\x88", arg.HTJ = "\x89", arg.VTS = "\x8A", arg.PLD = "\x8B", arg.PLU = "\x8C", arg.RI = "\x8D", arg.SS2 = "\x8E", arg.SS3 = "\x8F", arg.DCS = "\x90", arg.PU1 = "\x91", arg.PU2 = "\x92", arg.STS = "\x93", arg.CCH = "\x94", arg.MW = "\x95", arg.SPA = "\x96", arg.EPA = "\x97", arg.SOS = "\x98", arg.SGCI = "\x99", arg.SCI = "\x9A", arg.CSI = "\x9B", arg.ST = "\x9C", arg.OSC = "\x9D", arg.PM = "\x9E", arg.APC = "\x9F"))(const_hi2 ||= {});

var const_vn;

(arg => arg.ST = `${const_v.ESC}\\`)(const_vn ||= {});

var Class_ns = class {
  constructor(_textarea, _compositionView, _bufferService, _optionsService, _coreService, _renderService) {
    this._textarea = _textarea, this._compositionView = _compositionView, this._bufferService = _bufferService, this._optionsService = _optionsService, this._coreService = _coreService, this._renderService = _renderService, this._isComposing = !1, this._isSendingComposition = !1, this._compositionPosition = {
      start: 0,
      end: 0
    }, this._dataAlreadySent = "";
  }
  get isComposing() {
    return this._isComposing;
  }
  compositionstart() {
    this._isComposing = !0, this._compositionPosition.start = this._textarea.value.length, this._compositionView.textContent = "", this._dataAlreadySent = "", this._compositionView.classList.add("active");
  }
  compositionupdate(arg) {
    this._compositionView.textContent = arg.data, this.updateCompositionElements(), setTimeout(() => {
      this._compositionPosition.end = this._textarea.value.length;
    }, 0);
  }
  compositionend() {
    this._finalizeComposition(!0);
  }
  keydown(arg) {
    if (this._isComposing || this._isSendingComposition) {
      if (arg.keyCode === 20 || arg.keyCode === 229 || arg.keyCode === 16 || arg.keyCode === 17 || arg.keyCode === 18) return !1;
      this._finalizeComposition(!1);
    }
    return arg.keyCode === 229 ? (this._handleAnyTextareaChanges(), !1) : !0;
  }
  _finalizeComposition(arg) {
    if (this._compositionView.classList.remove("active"), this._isComposing = !1, arg) {
      let value = {
        start: this._compositionPosition.start,
        end: this._compositionPosition.end
      };
      this._isSendingComposition = !0, setTimeout(() => {
        if (this._isSendingComposition) {
          this._isSendingComposition = !1;
          let value2;
          value.start += this._dataAlreadySent.length, this._isComposing ? value2 = this._textarea.value.substring(value.start, this._compositionPosition.start) : value2 = this._textarea.value.substring(value.start), value2.length > 0 && this._coreService.triggerDataEvent(value2, !0);
        }
      }, 0);
    } else {
      this._isSendingComposition = !1;
      let value = this._textarea.value.substring(this._compositionPosition.start, this._compositionPosition.end);
      this._coreService.triggerDataEvent(value, !0);
    }
  }
  _handleAnyTextareaChanges() {
    let _textarea = this._textarea.value;
    setTimeout(() => {
      if (!this._isComposing) {
        let _textarea2 = this._textarea.value,
          _dataAlreadySent = _textarea2.replace(_textarea, "");
        this._dataAlreadySent = _dataAlreadySent, _textarea2.length > _textarea.length ? this._coreService.triggerDataEvent(_dataAlreadySent, !0) : _textarea2.length < _textarea.length ? this._coreService.triggerDataEvent(`${const_v.DEL}`, !0) : _textarea2.length === _textarea.length && _textarea2 !== _textarea && this._coreService.triggerDataEvent(_textarea2, !0);
      }
    }, 0);
  }
  updateCompositionElements(arg) {
    if (this._isComposing) {
      if (this._bufferService.buffer.isCursorInViewport) {
        let value = Math.min(this._bufferService.buffer.x, this._bufferService.cols - 1),
          height = this._renderService.dimensions.css.cell.height,
          value2 = this._bufferService.buffer.y * this._renderService.dimensions.css.cell.height,
          value3 = value * this._renderService.dimensions.css.cell.width;
        this._compositionView.style.left = value3 + "px", this._compositionView.style.top = value2 + "px", this._compositionView.style.height = height + "px", this._compositionView.style.lineHeight = height + "px", this._compositionView.style.fontFamily = this._optionsService.rawOptions.fontFamily, this._compositionView.style.fontSize = this._optionsService.rawOptions.fontSize + "px";
        let boundingClientRect = this._compositionView.getBoundingClientRect();
        this._textarea.style.left = value3 + "px", this._textarea.style.top = value2 + "px", this._textarea.style.width = Math.max(boundingClientRect.width, 1) + "px", this._textarea.style.height = Math.max(boundingClientRect.height, 1) + "px", this._textarea.style.lineHeight = boundingClientRect.height + "px";
      }
      arg || setTimeout(() => this.updateCompositionElements(!0), 0);
    }
  }
};

Class_ns = fn_ie([fn_k(2, const_xe), fn_k(3, const_Ee), fn_k(4, const_St), fn_k(5, const_it)], Class_ns);

var const_ue = 0;

var const__e = 0;

var const_fe = 0;

var const_te = 0;

var const_or = {
  css: "#00000000",
  rgba: 0
};

var const_ne;

(arg => {
  function toCss(arg2, arg3, arg4, arg5) {
    return arg5 !== void 0 ? `#${fn_dt(arg2)}${fn_dt(arg3)}${fn_dt(arg4)}${fn_dt(arg5)}` : `#${fn_dt(arg2)}${fn_dt(arg3)}${fn_dt(arg4)}`;
  }
  arg.toCss = toCss;
  function toRgba(arg2, arg3, arg4, arg5 = 255) {
    return (arg2 << 24 | arg3 << 16 | arg4 << 8 | arg5) >>> 0;
  }
  arg.toRgba = toRgba;
  function toColor(arg2, arg3, arg4, arg5) {
    return {
      css: arg.toCss(arg2, arg3, arg4, arg5),
      rgba: arg.toRgba(arg2, arg3, arg4, arg5)
    };
  }
  arg.toColor = toColor;
})(const_ne ||= {});

var const_X;

(arg => {
  function blend(arg2, arg3) {
    if (const_te = (arg3.rgba & 255) / 255, const_te === 1) return {
      css: arg3.css,
      rgba: arg3.rgba
    };
    let value = arg3.rgba >> 24 & 255,
      value2 = arg3.rgba >> 16 & 255,
      value3 = arg3.rgba >> 8 & 255,
      value4 = arg2.rgba >> 24 & 255,
      value5 = arg2.rgba >> 16 & 255,
      value6 = arg2.rgba >> 8 & 255;
    const_ue = value4 + Math.round((value - value4) * const_te), const__e = value5 + Math.round((value2 - value5) * const_te), const_fe = value6 + Math.round((value3 - value6) * const_te);
    let css = const_ne.toCss(const_ue, const__e, const_fe),
      rgba = const_ne.toRgba(const_ue, const__e, const_fe);
    return {
      css,
      rgba
    };
  }
  arg.blend = blend;
  function isOpaque(arg2) {
    return (arg2.rgba & 255) === 255;
  }
  arg.isOpaque = isOpaque;
  function ensureContrastRatio(arg2, arg3, arg4) {
    let value = const_ci.ensureContrastRatio(arg2.rgba, arg3.rgba, arg4);
    if (value) return const_ne.toColor(value >> 24 & 255, value >> 16 & 255, value >> 8 & 255);
  }
  arg.ensureContrastRatio = ensureContrastRatio;
  function opaque(arg2) {
    let rgba = (arg2.rgba | 255) >>> 0;
    return [const_ue, const__e, const_fe] = const_ci.toChannels(rgba), {
      css: const_ne.toCss(const_ue, const__e, const_fe),
      rgba
    };
  }
  arg.opaque = opaque;
  function opacity(arg2, arg3) {
    return const_te = Math.round(arg3 * 255), [const_ue, const__e, const_fe] = const_ci.toChannels(arg2.rgba), {
      css: const_ne.toCss(const_ue, const__e, const_fe, const_te),
      rgba: const_ne.toRgba(const_ue, const__e, const_fe, const_te)
    };
  }
  arg.opacity = opacity;
  function multiplyOpacity(arg2, arg3) {
    return const_te = arg2.rgba & 255, opacity(arg2, const_te * arg3 / 255);
  }
  arg.multiplyOpacity = multiplyOpacity;
  function toColorRGB(arg2) {
    return [arg2.rgba >> 24 & 255, arg2.rgba >> 16 & 255, arg2.rgba >> 8 & 255];
  }
  arg.toColorRGB = toColorRGB;
})(const_X ||= {});

var const_Q;

(arg => {
  let value, linearGradient;
  try {
    let element = document.createElement("canvas");
    element.width = 1, element.height = 1;
    let context = element.getContext("2d", {
      willReadFrequently: !0
    });
    context && (value = context, value.globalCompositeOperation = "copy", linearGradient = value.createLinearGradient(0, 0, 1, 1));
  } catch {}
  function toColor(css) {
    if (css.match(/#[\da-f]{3,8}/i)) switch (css.length) {
      case 4:
        return const_ue = parseInt(css.slice(1, 2).repeat(2), 16), const__e = parseInt(css.slice(2, 3).repeat(2), 16), const_fe = parseInt(css.slice(3, 4).repeat(2), 16), const_ne.toColor(const_ue, const__e, const_fe);
      case 5:
        return const_ue = parseInt(css.slice(1, 2).repeat(2), 16), const__e = parseInt(css.slice(2, 3).repeat(2), 16), const_fe = parseInt(css.slice(3, 4).repeat(2), 16), const_te = parseInt(css.slice(4, 5).repeat(2), 16), const_ne.toColor(const_ue, const__e, const_fe, const_te);
      case 7:
        return {
          css,
          rgba: (parseInt(css.slice(1), 16) << 8 | 255) >>> 0
        };
      case 9:
        return {
          css,
          rgba: parseInt(css.slice(1), 16) >>> 0
        };
    }
    let value2 = css.match(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(,\s*(0|1|\d?\.(\d+))\s*)?\)/);
    if (value2) return const_ue = parseInt(value2[1]), const__e = parseInt(value2[2]), const_fe = parseInt(value2[3]), const_te = Math.round((value2[5] === void 0 ? 1 : parseFloat(value2[5])) * 255), const_ne.toColor(const_ue, const__e, const_fe, const_te);
    if (!value || !linearGradient) throw new Error("css.toColor: Unsupported css format");
    if (value.fillStyle = linearGradient, value.fillStyle = css, typeof value.fillStyle != "string") throw new Error("css.toColor: Unsupported css format");
    if (value.fillRect(0, 0, 1, 1), [const_ue, const__e, const_fe, const_te] = value.getImageData(0, 0, 1, 1).data, const_te !== 255) throw new Error("css.toColor: Unsupported css format");
    return {
      rgba: const_ne.toRgba(const_ue, const__e, const_fe, const_te),
      css
    };
  }
  arg.toColor = toColor;
})(const_Q ||= {});

var const_ke2;

(arg => {
  function relativeLuminance(arg2) {
    return relativeLuminance2(arg2 >> 16 & 255, arg2 >> 8 & 255, arg2 & 255);
  }
  arg.relativeLuminance = relativeLuminance;
  function relativeLuminance2(arg2, arg3, arg4) {
    let value = arg2 / 255,
      value2 = arg3 / 255,
      value3 = arg4 / 255,
      value4 = value <= .03928 ? value / 12.92 : Math.pow((value + .055) / 1.055, 2.4),
      value5 = value2 <= .03928 ? value2 / 12.92 : Math.pow((value2 + .055) / 1.055, 2.4),
      value6 = value3 <= .03928 ? value3 / 12.92 : Math.pow((value3 + .055) / 1.055, 2.4);
    return value4 * .2126 + value5 * .7152 + value6 * .0722;
  }
  arg.relativeLuminance2 = relativeLuminance2;
})(const_ke2 ||= {});

var const_ci;

(arg => {
  function blend(arg2, arg3) {
    if (const_te = (arg3 & 255) / 255, const_te === 1) return arg3;
    let value = arg3 >> 24 & 255,
      value2 = arg3 >> 16 & 255,
      value3 = arg3 >> 8 & 255,
      value4 = arg2 >> 24 & 255,
      value5 = arg2 >> 16 & 255,
      value6 = arg2 >> 8 & 255;
    return const_ue = value4 + Math.round((value - value4) * const_te), const__e = value5 + Math.round((value2 - value5) * const_te), const_fe = value6 + Math.round((value3 - value6) * const_te), const_ne.toRgba(const_ue, const__e, const_fe);
  }
  arg.blend = blend;
  function ensureContrastRatio(arg2, arg3, arg4) {
    let value = const_ke2.relativeLuminance(arg2 >> 8),
      value2 = const_ke2.relativeLuminance(arg3 >> 8);
    if (fn_Je(value, value2) < arg4) {
      if (value2 < value) {
        let value5 = reduceLuminance(arg2, arg3, arg4),
          value6 = fn_Je(value, const_ke2.relativeLuminance(value5 >> 8));
        if (value6 < arg4) {
          let value7 = increaseLuminance(arg2, arg3, arg4),
            value8 = fn_Je(value, const_ke2.relativeLuminance(value7 >> 8));
          return value6 > value8 ? value5 : value7;
        }
        return value5;
      }
      let value3 = increaseLuminance(arg2, arg3, arg4),
        value4 = fn_Je(value, const_ke2.relativeLuminance(value3 >> 8));
      if (value4 < arg4) {
        let value5 = reduceLuminance(arg2, arg3, arg4),
          value6 = fn_Je(value, const_ke2.relativeLuminance(value5 >> 8));
        return value4 > value6 ? value3 : value5;
      }
      return value3;
    }
  }
  arg.ensureContrastRatio = ensureContrastRatio;
  function reduceLuminance(arg2, arg3, arg4) {
    let value = arg2 >> 24 & 255,
      value2 = arg2 >> 16 & 255,
      value3 = arg2 >> 8 & 255,
      value4 = arg3 >> 24 & 255,
      value5 = arg3 >> 16 & 255,
      value6 = arg3 >> 8 & 255,
      value7 = fn_Je(const_ke2.relativeLuminance2(value4, value5, value6), const_ke2.relativeLuminance2(value, value2, value3));
    for (; value7 < arg4 && (value4 > 0 || value5 > 0 || value6 > 0);) value4 -= Math.max(0, Math.ceil(value4 * .1)), value5 -= Math.max(0, Math.ceil(value5 * .1)), value6 -= Math.max(0, Math.ceil(value6 * .1)), value7 = fn_Je(const_ke2.relativeLuminance2(value4, value5, value6), const_ke2.relativeLuminance2(value, value2, value3));
    return (value4 << 24 | value5 << 16 | value6 << 8 | 255) >>> 0;
  }
  arg.reduceLuminance = reduceLuminance;
  function increaseLuminance(arg2, arg3, arg4) {
    let value = arg2 >> 24 & 255,
      value2 = arg2 >> 16 & 255,
      value3 = arg2 >> 8 & 255,
      value4 = arg3 >> 24 & 255,
      value5 = arg3 >> 16 & 255,
      value6 = arg3 >> 8 & 255,
      value7 = fn_Je(const_ke2.relativeLuminance2(value4, value5, value6), const_ke2.relativeLuminance2(value, value2, value3));
    for (; value7 < arg4 && (value4 < 255 || value5 < 255 || value6 < 255);) value4 = Math.min(255, value4 + Math.ceil((255 - value4) * .1)), value5 = Math.min(255, value5 + Math.ceil((255 - value5) * .1)), value6 = Math.min(255, value6 + Math.ceil((255 - value6) * .1)), value7 = fn_Je(const_ke2.relativeLuminance2(value4, value5, value6), const_ke2.relativeLuminance2(value, value2, value3));
    return (value4 << 24 | value5 << 16 | value6 << 8 | 255) >>> 0;
  }
  arg.increaseLuminance = increaseLuminance;
  function toChannels(arg2) {
    return [arg2 >> 24 & 255, arg2 >> 16 & 255, arg2 >> 8 & 255, arg2 & 255];
  }
  arg.toChannels = toChannels;
})(const_ci ||= {});

function fn_dt(arg) {
  let string = arg.toString(16);
  return string.length < 2 ? "0" + string : string;
}

function fn_Je(arg, arg2) {
  return arg < arg2 ? (arg2 + .05) / (arg + .05) : (arg + .05) / (arg2 + .05);
}

var Class_Fa2 = class extends Class_Yt {
  constructor(arg, combinedData, _width) {
    super(), this.content = 0, this.combinedData = "", this.fg = arg.fg, this.bg = arg.bg, this.combinedData = combinedData, this._width = _width;
  }
  isCombined() {
    return 2097152;
  }
  getWidth() {
    return this._width;
  }
  getChars() {
    return this.combinedData;
  }
  getCode() {
    return 2097151;
  }
  setFromCharData(arg) {
    throw new Error("not implemented");
  }
  getAsCharData() {
    return [this.fg, this.getChars(), this.getWidth(), this.getCode()];
  }
};

var Class_fi2 = class {
  constructor(_bufferService) {
    this._bufferService = _bufferService, this._characterJoiners = [], this._nextCharacterJoinerId = 0, this._workCell = new Class_He();
  }
  register(handler) {
    let value = {
      id: this._nextCharacterJoinerId++,
      handler
    };
    return this._characterJoiners.push(value), value.id;
  }
  deregister(arg) {
    for (let count = 0; count < this._characterJoiners.length; count++) if (this._characterJoiners[count].id === arg) return this._characterJoiners.splice(count, 1), !0;
    return !1;
  }
  getJoinedCharacters(arg) {
    if (this._characterJoiners.length === 0) return [];
    let value = this._bufferService.buffer.lines.get(arg);
    if (!value || value.length === 0) return [];
    let list = [],
      value2 = value.translateToString(!0),
      count = 0,
      length = 0,
      count2 = 0,
      fg = value.getFg(0),
      bg = value.getBg(0);
    for (let count3 = 0; count3 < value.getTrimmedLength(); count3++) if (value.loadCell(count3, this._workCell), this._workCell.getWidth() !== 0) {
      if (this._workCell.fg !== fg || this._workCell.bg !== bg) {
        if (count3 - count > 1) {
          let value3 = this._getJoinedRanges(value2, count2, length, value, count);
          for (let count4 = 0; count4 < value3.length; count4++) list.push(value3[count4]);
        }
        count = count3, count2 = length, fg = this._workCell.fg, bg = this._workCell.bg;
      }
      length += this._workCell.getChars().length || const_lt.length;
    }
    if (this._bufferService.cols - count > 1) {
      let value3 = this._getJoinedRanges(value2, count2, length, value, count);
      for (let count3 = 0; count3 < value3.length; count3++) list.push(value3[count3]);
    }
    return list;
  }
  _getJoinedRanges(arg, arg2, arg3, arg4, arg5) {
    let value = arg.substring(arg2, arg3),
      list = [];
    try {
      list = this._characterJoiners[0].handler(value);
    } catch (error) {
      console.error(error);
    }
    for (let count = 1; count < this._characterJoiners.length; count++) try {
      let value2 = this._characterJoiners[count].handler(value);
      for (let count2 = 0; count2 < value2.length; count2++) Class_fi2._mergeRanges(list, value2[count2]);
    } catch (error) {
      console.error(error);
    }
    return this._stringRangesToCellRanges(list, arg4, arg5), list;
  }
  _stringRangesToCellRanges(arg, arg2, arg3) {
    let count = 0,
      value = !1,
      count2 = 0,
      value2 = arg[count];
    if (value2) {
      for (let value3 = arg3; value3 < this._bufferService.cols; value3++) {
        let width = arg2.getWidth(value3),
          length = arg2.getString(value3).length || const_lt.length;
        if (width !== 0) {
          if (!value && value2[0] <= count2 && (value2[0] = value3, value = !0), value2[1] <= count2) {
            if (value2[1] = value3, value2 = arg[++count], !value2) break;
            value2[0] <= count2 ? (value2[0] = value3, value = !0) : value = !1;
          }
          count2 += length;
        }
      }
      value2 && (value2[1] = this._bufferService.cols);
    }
  }
  static _mergeRanges(arg, arg2) {
    let value = !1;
    for (let count = 0; count < arg.length; count++) {
      let value2 = arg[count];
      if (value) {
        if (arg2[1] <= value2[0]) return arg[count - 1][1] = arg2[1], arg;
        if (arg2[1] <= value2[1]) return arg[count - 1][1] = Math.max(arg2[1], value2[1]), arg.splice(count, 1), arg;
        arg.splice(count, 1), count--;
      } else {
        if (arg2[1] <= value2[0]) return arg.splice(count, 0, arg2), arg;
        if (arg2[1] <= value2[1]) return value2[0] = Math.min(arg2[0], value2[0]), arg;
        arg2[0] < value2[1] && (value2[0] = Math.min(arg2[0], value2[0]), value = !0);
        continue;
      }
    }
    return value ? arg[arg.length - 1][1] = arg2[1] : arg.push(arg2), arg;
  }
};

Class_fi2 = fn_ie([fn_k(0, const_xe)], Class_fi2);

function fn_Sa(arg) {
  return 57508 <= arg && arg <= 57558;
}

function fn_Ka(arg) {
  return 9472 <= arg && arg <= 9631;
}

function fn_Ua(arg) {
  return fn_Sa(arg) || fn_Ka(arg);
}

function fn_qa() {
  return {
    css: {
      canvas: fn_ei(),
      cell: fn_ei()
    },
    device: {
      canvas: fn_ei(),
      cell: fn_ei(),
      char: {
        width: 0,
        height: 0,
        left: 0,
        top: 0
      }
    }
  };
}

function fn_ei() {
  return {
    width: 0,
    height: 0
  };
}

var Class_os = class {
  constructor(_document, _characterJoinerService, _optionsService, _coreBrowserService, _coreService, _decorationService, _themeService) {
    this._document = _document, this._characterJoinerService = _characterJoinerService, this._optionsService = _optionsService, this._coreBrowserService = _coreBrowserService, this._coreService = _coreService, this._decorationService = _decorationService, this._themeService = _themeService, this._workCell = new Class_He(), this._columnSelectMode = !1, this.defaultSpacing = 0;
  }
  handleSelectionChanged(_selectionStart, _selectionEnd, _columnSelectMode) {
    this._selectionStart = _selectionStart, this._selectionEnd = _selectionEnd, this._columnSelectMode = _columnSelectMode;
  }
  createRow(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9, arg10, arg11) {
    let list = [],
      joinedCharacters = this._characterJoinerService.getJoinedCharacters(arg2),
      colors = this._themeService.colors,
      noBgTrimmedLength = arg.getNoBgTrimmedLength();
    arg3 && noBgTrimmedLength < arg6 + 1 && (noBgTrimmedLength = arg6 + 1);
    let element,
      count = 0,
      textContent = "",
      count2 = 0,
      bg = 0,
      fg = 0,
      ext = 0,
      value = !1,
      count3 = 0,
      value2 = !1,
      count4 = 0,
      count5 = 0,
      list2 = [],
      value3 = arg10 !== -1 && arg11 !== -1;
    for (let count6 = 0; count6 < noBgTrimmedLength; count6++) {
      arg.loadCell(count6, this._workCell);
      let width = this._workCell.getWidth();
      if (width === 0) continue;
      let value4 = !1,
        value5 = count6 >= count5,
        value6 = count6,
        _workCell = this._workCell;
      if (joinedCharacters.length > 0 && count6 === joinedCharacters[0][0] && value5) {
        let value13 = joinedCharacters.shift(),
          value14 = this._isCellInSelection(value13[0], arg2);
        for (count2 = value13[0] + 1; count2 < value13[1]; count2++) value5 &&= value14 === this._isCellInSelection(count2, arg2);
        value5 &&= !arg3 || arg6 < value13[0] || arg6 >= value13[1], value5 ? (value4 = !0, _workCell = new Class_Fa2(this._workCell, arg.translateToString(!0, value13[0], value13[1]), value13[1] - value13[0]), value6 = value13[1] - 1, width = _workCell.getWidth()) : count5 = value13[1];
      }
      let value7 = this._isCellInSelection(count6, arg2),
        value8 = arg3 && count6 === arg6,
        value9 = value3 && count6 >= arg10 && count6 <= arg11,
        value10 = !1;
      this._decorationService.forEachDecorationAtCell(count6, arg2, void 0, arg12 => {
        value10 = !0;
      });
      let chars = _workCell.getChars() || const_lt;
      if (chars === " " && (_workCell.isUnderline() || _workCell.isOverline()) && (chars = "\xA0"), count4 = width * arg8 - arg9.get(chars, _workCell.isBold(), _workCell.isItalic()), !element) element = this._document.createElement("span");else if (count && (value7 && value2 || !value7 && !value2 && _workCell.bg === bg) && (value7 && value2 && colors.selectionForeground || _workCell.fg === fg) && _workCell.extended.ext === ext && value9 === value && count4 === count3 && !value8 && !value4 && !value10 && value5) {
        _workCell.isInvisible() ? textContent += const_lt : textContent += chars, count++;
        continue;
      } else count && (element.textContent = textContent), element = this._document.createElement("span"), count = 0, textContent = "";
      if (bg = _workCell.bg, fg = _workCell.fg, ext = _workCell.extended.ext, value = value9, count3 = count4, value2 = value7, value4 && arg6 >= count6 && arg6 <= value6 && (arg6 = count6), !this._coreService.isCursorHidden && value8 && this._coreService.isCursorInitialized) {
        if (list2.push("xterm-cursor"), this._coreBrowserService.isFocused) arg7 && list2.push("xterm-cursor-blink"), list2.push(arg4 === "bar" ? "xterm-cursor-bar" : arg4 === "underline" ? "xterm-cursor-underline" : "xterm-cursor-block");else if (arg5) switch (arg5) {
          case "outline":
            list2.push("xterm-cursor-outline");
            break;
          case "block":
            list2.push("xterm-cursor-block");
            break;
          case "bar":
            list2.push("xterm-cursor-bar");
            break;
          case "underline":
            list2.push("xterm-cursor-underline");
            break;
        }
      }
      if (_workCell.isBold() && list2.push("xterm-bold"), _workCell.isItalic() && list2.push("xterm-italic"), _workCell.isDim() && list2.push("xterm-dim"), _workCell.isInvisible() ? textContent = const_lt : textContent = _workCell.getChars() || const_lt, _workCell.isUnderline() && (list2.push(`xterm-underline-${_workCell.extended.underlineStyle}`), textContent === " " && (textContent = "\xA0"), !_workCell.isUnderlineColorDefault())) if (_workCell.isUnderlineColorRGB()) element.style.textDecorationColor = `rgb(${Class_Yt.toColorRGB(_workCell.getUnderlineColor()).join(",")})`;else {
        let underlineColor = _workCell.getUnderlineColor();
        this._optionsService.rawOptions.drawBoldTextInBrightColors && _workCell.isBold() && underlineColor < 8 && (underlineColor += 8), element.style.textDecorationColor = colors.ansi[underlineColor].css;
      }
      _workCell.isOverline() && (list2.push("xterm-overline"), textContent === " " && (textContent = "\xA0")), _workCell.isStrikethrough() && list2.push("xterm-strikethrough"), value9 && (element.style.textDecoration = "underline");
      let fgColor = _workCell.getFgColor(),
        fgColorMode = _workCell.getFgColorMode(),
        bgColor = _workCell.getBgColor(),
        bgColorMode = _workCell.getBgColorMode(),
        value11 = !!_workCell.isInverse();
      if (value11) {
        let value13 = fgColor;
        fgColor = bgColor, bgColor = value13;
        let value14 = fgColorMode;
        fgColorMode = bgColorMode, bgColorMode = value14;
      }
      let backgroundColorRGB,
        selectionForeground,
        value12 = !1;
      this._decorationService.forEachDecorationAtCell(count6, arg2, void 0, arg12 => {
        arg12.options.layer !== "top" && value12 || (arg12.backgroundColorRGB && (bgColorMode = 50331648, bgColor = arg12.backgroundColorRGB.rgba >> 8 & 16777215, backgroundColorRGB = arg12.backgroundColorRGB), arg12.foregroundColorRGB && (fgColorMode = 50331648, fgColor = arg12.foregroundColorRGB.rgba >> 8 & 16777215, selectionForeground = arg12.foregroundColorRGB), value12 = arg12.options.layer === "top");
      }), !value12 && value7 && (backgroundColorRGB = this._coreBrowserService.isFocused ? colors.selectionBackgroundOpaque : colors.selectionInactiveBackgroundOpaque, bgColor = backgroundColorRGB.rgba >> 8 & 16777215, bgColorMode = 50331648, value12 = !0, colors.selectionForeground && (fgColorMode = 50331648, fgColor = colors.selectionForeground.rgba >> 8 & 16777215, selectionForeground = colors.selectionForeground)), value12 && list2.push("xterm-decoration-top");
      let foreground;
      switch (bgColorMode) {
        case 16777216:
        case 33554432:
          foreground = colors.ansi[bgColor], list2.push(`xterm-bg-${bgColor}`);
          break;
        case 50331648:
          foreground = const_ne.toColor(bgColor >> 16, bgColor >> 8 & 255, bgColor & 255), this._addStyle(element, `background-color:#${fn_ar((bgColor >>> 0).toString(16), "0", 6)}`);
          break;
        default:
          value11 ? (foreground = colors.foreground, list2.push("xterm-bg-257")) : foreground = colors.background;
      }
      switch (backgroundColorRGB || _workCell.isDim() && (backgroundColorRGB = const_X.multiplyOpacity(foreground, .5)), fgColorMode) {
        case 16777216:
        case 33554432:
          _workCell.isBold() && fgColor < 8 && this._optionsService.rawOptions.drawBoldTextInBrightColors && (fgColor += 8), this._applyMinimumContrast(element, foreground, colors.ansi[fgColor], _workCell, backgroundColorRGB, void 0) || list2.push(`xterm-fg-${fgColor}`);
          break;
        case 50331648:
          let color4 = const_ne.toColor(fgColor >> 16 & 255, fgColor >> 8 & 255, fgColor & 255);
          this._applyMinimumContrast(element, foreground, color4, _workCell, backgroundColorRGB, selectionForeground) || this._addStyle(element, `color:#${fn_ar(fgColor.toString(16), "0", 6)}`);
          break;
        default:
          this._applyMinimumContrast(element, foreground, colors.foreground, _workCell, backgroundColorRGB, selectionForeground) || value11 && list2.push("xterm-fg-257");
      }
      list2.length && (element.className = list2.join(" "), list2.length = 0), !value8 && !value4 && !value10 && value5 ? count++ : element.textContent = textContent, count4 !== this.defaultSpacing && (element.style.letterSpacing = `${count4}px`), list.push(element), count6 = value6;
    }
    return element && count && (element.textContent = textContent), list;
  }
  _applyMinimumContrast(arg, arg2, arg3, arg4, arg5, arg6) {
    if (this._optionsService.rawOptions.minimumContrastRatio === 1 || fn_Ua(arg4.getCode())) return !1;
    let value = this._getContrastCache(arg4),
      color4;
    if (!arg5 && !arg6 && (color4 = value.getColor(arg2.rgba, arg3.rgba)), color4 === void 0) {
      let value2 = this._optionsService.rawOptions.minimumContrastRatio / (arg4.isDim() ? 2 : 1);
      color4 = const_X.ensureContrastRatio(arg5 || arg2, arg6 || arg3, value2), value.setColor((arg5 || arg2).rgba, (arg6 || arg3).rgba, color4 ?? null);
    }
    return color4 ? (this._addStyle(arg, `color:${color4.css}`), !0) : !1;
  }
  _getContrastCache(arg) {
    return arg.isDim() ? this._themeService.colors.halfContrastCache : this._themeService.colors.contrastCache;
  }
  _addStyle(arg, arg2) {
    arg.setAttribute("style", `${arg.getAttribute("style") || ""}${arg2};`);
  }
  _isCellInSelection(arg, arg2) {
    let _selectionStart = this._selectionStart,
      _selectionEnd = this._selectionEnd;
    return !_selectionStart || !_selectionEnd ? !1 : this._columnSelectMode ? _selectionStart[0] <= _selectionEnd[0] ? arg >= _selectionStart[0] && arg2 >= _selectionStart[1] && arg < _selectionEnd[0] && arg2 <= _selectionEnd[1] : arg < _selectionStart[0] && arg2 >= _selectionStart[1] && arg >= _selectionEnd[0] && arg2 <= _selectionEnd[1] : arg2 > _selectionStart[1] && arg2 < _selectionEnd[1] || _selectionStart[1] === _selectionEnd[1] && arg2 === _selectionStart[1] && arg >= _selectionStart[0] && arg < _selectionEnd[0] || _selectionStart[1] < _selectionEnd[1] && arg2 === _selectionEnd[1] && arg < _selectionEnd[0] || _selectionStart[1] < _selectionEnd[1] && arg2 === _selectionStart[1] && arg >= _selectionStart[0];
  }
};

Class_os = fn_ie([fn_k(1, const_Zr), fn_k(2, const_Ee), fn_k(3, const_tt), fn_k(4, const_St), fn_k(5, const_Xt), fn_k(6, const_Et)], Class_os);

function fn_ar(arg, arg2, arg3) {
  for (; arg.length < arg3;) arg = arg2 + arg;
  return arg;
}

var Class_Va = class {
  constructor(arg, arg2) {
    this._flat = new Float32Array(256), this._font = "", this._fontSize = 0, this._weight = "normal", this._weightBold = "bold", this._measureElements = [], this._container = arg.createElement("div"), this._container.classList.add("xterm-width-cache-measure-container"), this._container.setAttribute("aria-hidden", "true"), this._container.style.whiteSpace = "pre", this._container.style.fontKerning = "none";
    let element = arg.createElement("span");
    element.classList.add("xterm-char-measure-element");
    let element2 = arg.createElement("span");
    element2.classList.add("xterm-char-measure-element"), element2.style.fontWeight = "bold";
    let element3 = arg.createElement("span");
    element3.classList.add("xterm-char-measure-element"), element3.style.fontStyle = "italic";
    let element4 = arg.createElement("span");
    element4.classList.add("xterm-char-measure-element"), element4.style.fontWeight = "bold", element4.style.fontStyle = "italic", this._measureElements = [element, element2, element3, element4], this._container.appendChild(element), this._container.appendChild(element2), this._container.appendChild(element3), this._container.appendChild(element4), arg2.appendChild(this._container), this.clear();
  }
  dispose() {
    this._container.remove(), this._measureElements.length = 0, this._holey = void 0;
  }
  clear() {
    this._flat.fill(-9999), this._holey = new Map();
  }
  setFont(_font, _fontSize, _weight, _weightBold) {
    _font === this._font && _fontSize === this._fontSize && _weight === this._weight && _weightBold === this._weightBold || (this._font = _font, this._fontSize = _fontSize, this._weight = _weight, this._weightBold = _weightBold, this._container.style.fontFamily = this._font, this._container.style.fontSize = `${this._fontSize}px`, this._measureElements[0].style.fontWeight = `${_weight}`, this._measureElements[1].style.fontWeight = `${_weightBold}`, this._measureElements[2].style.fontWeight = `${_weight}`, this._measureElements[3].style.fontWeight = `${_weightBold}`, this.clear());
  }
  get(arg, arg2, arg3) {
    let count = 0;
    if (!arg2 && !arg3 && arg.length === 1 && (count = arg.charCodeAt(0)) < 256) {
      if (this._flat[count] !== -9999) return this._flat[count];
      let value3 = this._measure(arg, 0);
      return value3 > 0 && (this._flat[count] = value3), value3;
    }
    let value = arg;
    arg2 && (value += "B"), arg3 && (value += "I");
    let value2 = this._holey.get(value);
    if (value2 === void 0) {
      let count2 = 0;
      arg2 && (count2 |= 1), arg3 && (count2 |= 2), value2 = this._measure(arg, count2), value2 > 0 && this._holey.set(value, value2);
    }
    return value2;
  }
  _measure(arg, arg2) {
    let value = this._measureElements[arg2];
    return value.textContent = arg.repeat(32), value.offsetWidth / 32;
  }
};

var Class_Ya = class {
  constructor() {
    this.clear();
  }
  clear() {
    this.hasSelection = !1, this.columnSelectMode = !1, this.viewportStartRow = 0, this.viewportEndRow = 0, this.viewportCappedStartRow = 0, this.viewportCappedEndRow = 0, this.startCol = 0, this.endCol = 0, this.selectionStart = void 0, this.selectionEnd = void 0;
  }
  update(arg, selectionStart, selectionEnd, columnSelectMode = !1) {
    if (this.selectionStart = selectionStart, this.selectionEnd = selectionEnd, !selectionStart || !selectionEnd || selectionStart[0] === selectionEnd[0] && selectionStart[1] === selectionEnd[1]) {
      this.clear();
      return;
    }
    let ydisp = arg.buffers.active.ydisp,
      viewportStartRow = selectionStart[1] - ydisp,
      viewportEndRow = selectionEnd[1] - ydisp,
      viewportCappedStartRow = Math.max(viewportStartRow, 0),
      viewportCappedEndRow = Math.min(viewportEndRow, arg.rows - 1);
    if (viewportCappedStartRow >= arg.rows || viewportCappedEndRow < 0) {
      this.clear();
      return;
    }
    this.hasSelection = !0, this.columnSelectMode = columnSelectMode, this.viewportStartRow = viewportStartRow, this.viewportEndRow = viewportEndRow, this.viewportCappedStartRow = viewportCappedStartRow, this.viewportCappedEndRow = viewportCappedEndRow, this.startCol = selectionStart[0], this.endCol = selectionEnd[0];
  }
  isCellSelected(arg, arg2, viewportY) {
    return this.hasSelection ? (viewportY -= arg.buffer.active.viewportY, this.columnSelectMode ? this.startCol <= this.endCol ? arg2 >= this.startCol && viewportY >= this.viewportCappedStartRow && arg2 < this.endCol && viewportY <= this.viewportCappedEndRow : arg2 < this.startCol && viewportY >= this.viewportCappedStartRow && arg2 >= this.endCol && viewportY <= this.viewportCappedEndRow : viewportY > this.viewportStartRow && viewportY < this.viewportEndRow || this.viewportStartRow === this.viewportEndRow && viewportY === this.viewportStartRow && arg2 >= this.startCol && arg2 < this.endCol || this.viewportStartRow < this.viewportEndRow && viewportY === this.viewportEndRow && arg2 < this.endCol || this.viewportStartRow < this.viewportEndRow && viewportY === this.viewportStartRow && arg2 >= this.startCol) : !1;
  }
};

function fn_Xa() {
  return new Class_Ya();
}

var xtermDomRendererOwnerText = "xterm-dom-renderer-owner-";

var xtermRowsText = "xterm-rows";

var xtermFgText = "xterm-fg-";

var xtermBgText = "xterm-bg-";

var xtermFocusText = "xterm-focus";

var xtermSelectionText = "xterm-selection";

var const_ja = 1;

var Class_as = class extends Class_H {
  constructor(_terminal, _document, _element, _screenElement, _viewportElement, _helperContainer, _linkifier2, arg, _charSizeService, _optionsService, _bufferService, _coreService, _coreBrowserService, _themeService) {
    super(), this._terminal = _terminal, this._document = _document, this._element = _element, this._screenElement = _screenElement, this._viewportElement = _viewportElement, this._helperContainer = _helperContainer, this._linkifier2 = _linkifier2, this._charSizeService = _charSizeService, this._optionsService = _optionsService, this._bufferService = _bufferService, this._coreService = _coreService, this._coreBrowserService = _coreBrowserService, this._themeService = _themeService, this._terminalClass = const_ja++, this._rowElements = [], this._selectionRenderModel = fn_Xa(), this.onRequestRedraw = this._register(new Class_b()).event, this._rowContainer = this._document.createElement("div"), this._rowContainer.classList.add(xtermRowsText), this._rowContainer.style.lineHeight = "normal", this._rowContainer.setAttribute("aria-hidden", "true"), this._refreshRowElements(this._bufferService.cols, this._bufferService.rows), this._selectionContainer = this._document.createElement("div"), this._selectionContainer.classList.add(xtermSelectionText), this._selectionContainer.setAttribute("aria-hidden", "true"), this.dimensions = fn_qa(), this._updateDimensions(), this._register(this._optionsService.onOptionChange(() => this._handleOptionsChanged())), this._register(this._themeService.onChangeColors(arg2 => this._injectCss(arg2))), this._injectCss(this._themeService.colors), this._rowFactory = arg.createInstance(Class_os, document), this._element.classList.add(xtermDomRendererOwnerText + this._terminalClass), this._screenElement.appendChild(this._rowContainer), this._screenElement.appendChild(this._selectionContainer), this._register(this._linkifier2.onShowLinkUnderline(arg2 => this._handleLinkHover(arg2))), this._register(this._linkifier2.onHideLinkUnderline(arg2 => this._handleLinkLeave(arg2))), this._register(fn_G(() => {
      this._element.classList.remove(xtermDomRendererOwnerText + this._terminalClass), this._rowContainer.remove(), this._selectionContainer.remove(), this._widthCache.dispose(), this._themeStyleElement.remove(), this._dimensionsStyleElement.remove();
    })), this._widthCache = new Class_Va(this._document, this._helperContainer), this._widthCache.setFont(this._optionsService.rawOptions.fontFamily, this._optionsService.rawOptions.fontSize, this._optionsService.rawOptions.fontWeight, this._optionsService.rawOptions.fontWeightBold), this._setDefaultSpacing();
  }
  _updateDimensions() {
    let dpr = this._coreBrowserService.dpr;
    this.dimensions.device.char.width = this._charSizeService.width * dpr, this.dimensions.device.char.height = Math.ceil(this._charSizeService.height * dpr), this.dimensions.device.cell.width = this.dimensions.device.char.width + Math.round(this._optionsService.rawOptions.letterSpacing), this.dimensions.device.cell.height = Math.floor(this.dimensions.device.char.height * this._optionsService.rawOptions.lineHeight), this.dimensions.device.char.left = 0, this.dimensions.device.char.top = 0, this.dimensions.device.canvas.width = this.dimensions.device.cell.width * this._bufferService.cols, this.dimensions.device.canvas.height = this.dimensions.device.cell.height * this._bufferService.rows, this.dimensions.css.canvas.width = Math.round(this.dimensions.device.canvas.width / dpr), this.dimensions.css.canvas.height = Math.round(this.dimensions.device.canvas.height / dpr), this.dimensions.css.cell.width = this.dimensions.css.canvas.width / this._bufferService.cols, this.dimensions.css.cell.height = this.dimensions.css.canvas.height / this._bufferService.rows;
    for (let _rowElement of this._rowElements) _rowElement.style.width = `${this.dimensions.css.canvas.width}px`, _rowElement.style.height = `${this.dimensions.css.cell.height}px`, _rowElement.style.lineHeight = `${this.dimensions.css.cell.height}px`, _rowElement.style.overflow = "hidden";
    this._dimensionsStyleElement || (this._dimensionsStyleElement = this._document.createElement("style"), this._screenElement.appendChild(this._dimensionsStyleElement));
    let textContent = `${this._terminalSelector} .${xtermRowsText} span { display: inline-block; height: 100%; vertical-align: top;}`;
    this._dimensionsStyleElement.textContent = textContent, this._selectionContainer.style.height = this._viewportElement.style.height, this._screenElement.style.width = `${this.dimensions.css.canvas.width}px`, this._screenElement.style.height = `${this.dimensions.css.canvas.height}px`;
  }
  _injectCss(arg) {
    this._themeStyleElement || (this._themeStyleElement = this._document.createElement("style"), this._screenElement.appendChild(this._themeStyleElement));
    let textContent = `${this._terminalSelector} .${xtermRowsText} { pointer-events: none; color: ${arg.foreground.css}; font-family: ${this._optionsService.rawOptions.fontFamily}; font-size: ${this._optionsService.rawOptions.fontSize}px; font-kerning: none; white-space: pre}`;
    textContent += `${this._terminalSelector} .${xtermRowsText} .xterm-dim { color: ${const_X.multiplyOpacity(arg.foreground, .5).css};}`, textContent += `${this._terminalSelector} span:not(.xterm-bold) { font-weight: ${this._optionsService.rawOptions.fontWeight};}${this._terminalSelector} span.xterm-bold { font-weight: ${this._optionsService.rawOptions.fontWeightBold};}${this._terminalSelector} span.xterm-italic { font-style: italic;}`;
    let value = `blink_underline_${this._terminalClass}`,
      value2 = `blink_bar_${this._terminalClass}`,
      value3 = `blink_block_${this._terminalClass}`;
    textContent += `@keyframes ${value} { 50% {  border-bottom-style: hidden; }}`, textContent += `@keyframes ${value2} { 50% {  box-shadow: none; }}`, textContent += `@keyframes ${value3} { 0% {  background-color: ${arg.cursor.css};  color: ${arg.cursorAccent.css}; } 50% {  background-color: inherit;  color: ${arg.cursor.css}; }}`, textContent += `${this._terminalSelector} .${xtermRowsText}.${xtermFocusText} .xterm-cursor.xterm-cursor-blink.xterm-cursor-underline { animation: ${value} 1s step-end infinite;}${this._terminalSelector} .${xtermRowsText}.${xtermFocusText} .xterm-cursor.xterm-cursor-blink.xterm-cursor-bar { animation: ${value2} 1s step-end infinite;}${this._terminalSelector} .${xtermRowsText}.${xtermFocusText} .xterm-cursor.xterm-cursor-blink.xterm-cursor-block { animation: ${value3} 1s step-end infinite;}${this._terminalSelector} .${xtermRowsText} .xterm-cursor.xterm-cursor-block { background-color: ${arg.cursor.css}; color: ${arg.cursorAccent.css};}${this._terminalSelector} .${xtermRowsText} .xterm-cursor.xterm-cursor-block:not(.xterm-cursor-blink) { background-color: ${arg.cursor.css} !important; color: ${arg.cursorAccent.css} !important;}${this._terminalSelector} .${xtermRowsText} .xterm-cursor.xterm-cursor-outline { outline: 1px solid ${arg.cursor.css}; outline-offset: -1px;}${this._terminalSelector} .${xtermRowsText} .xterm-cursor.xterm-cursor-bar { box-shadow: ${this._optionsService.rawOptions.cursorWidth}px 0 0 ${arg.cursor.css} inset;}${this._terminalSelector} .${xtermRowsText} .xterm-cursor.xterm-cursor-underline { border-bottom: 1px ${arg.cursor.css}; border-bottom-style: solid; height: calc(100% - 1px);}`, textContent += `${this._terminalSelector} .${xtermSelectionText} { position: absolute; top: 0; left: 0; z-index: 1; pointer-events: none;}${this._terminalSelector}.focus .${xtermSelectionText} div { position: absolute; background-color: ${arg.selectionBackgroundOpaque.css};}${this._terminalSelector} .${xtermSelectionText} div { position: absolute; background-color: ${arg.selectionInactiveBackgroundOpaque.css};}`;
    for (let [item, item2] of arg.ansi.entries()) textContent += `${this._terminalSelector} .${xtermFgText}${item} { color: ${item2.css}; }${this._terminalSelector} .${xtermFgText}${item}.xterm-dim { color: ${const_X.multiplyOpacity(item2, .5).css}; }${this._terminalSelector} .${xtermBgText}${item} { background-color: ${item2.css}; }`;
    textContent += `${this._terminalSelector} .${xtermFgText}257 { color: ${const_X.opaque(arg.background).css}; }${this._terminalSelector} .${xtermFgText}257.xterm-dim { color: ${const_X.multiplyOpacity(const_X.opaque(arg.background), .5).css}; }${this._terminalSelector} .${xtermBgText}257 { background-color: ${arg.foreground.css}; }`, this._themeStyleElement.textContent = textContent;
  }
  _setDefaultSpacing() {
    let defaultSpacing = this.dimensions.css.cell.width - this._widthCache.get("W", !1, !1);
    this._rowContainer.style.letterSpacing = `${defaultSpacing}px`, this._rowFactory.defaultSpacing = defaultSpacing;
  }
  handleDevicePixelRatioChange() {
    this._updateDimensions(), this._widthCache.clear(), this._setDefaultSpacing();
  }
  _refreshRowElements(arg, arg2) {
    for (let length = this._rowElements.length; length <= arg2; length++) {
      let element = this._document.createElement("div");
      this._rowContainer.appendChild(element), this._rowElements.push(element);
    }
    for (; this._rowElements.length > arg2;) this._rowContainer.removeChild(this._rowElements.pop());
  }
  handleResize(arg, arg2) {
    this._refreshRowElements(arg, arg2), this._updateDimensions(), this.handleSelectionChanged(this._selectionRenderModel.selectionStart, this._selectionRenderModel.selectionEnd, this._selectionRenderModel.columnSelectMode);
  }
  handleCharSizeChanged() {
    this._updateDimensions(), this._widthCache.clear(), this._setDefaultSpacing();
  }
  handleBlur() {
    this._rowContainer.classList.remove(xtermFocusText), this.renderRows(0, this._bufferService.rows - 1);
  }
  handleFocus() {
    this._rowContainer.classList.add(xtermFocusText), this.renderRows(this._bufferService.buffer.y, this._bufferService.buffer.y);
  }
  handleSelectionChanged(arg, arg2, arg3) {
    if (this._selectionContainer.replaceChildren(), this._rowFactory.handleSelectionChanged(arg, arg2, arg3), this.renderRows(0, this._bufferService.rows - 1), !arg || !arg2 || (this._selectionRenderModel.update(this._terminal, arg, arg2, arg3), !this._selectionRenderModel.hasSelection)) return;
    let viewportStartRow = this._selectionRenderModel.viewportStartRow,
      viewportEndRow = this._selectionRenderModel.viewportEndRow,
      viewportCappedStartRow = this._selectionRenderModel.viewportCappedStartRow,
      viewportCappedEndRow = this._selectionRenderModel.viewportCappedEndRow,
      documentFragment = this._document.createDocumentFragment();
    if (arg3) {
      let value = arg[0] > arg2[0];
      documentFragment.appendChild(this._createSelectionElement(viewportCappedStartRow, value ? arg2[0] : arg[0], value ? arg[0] : arg2[0], viewportCappedEndRow - viewportCappedStartRow + 1));
    } else {
      let value = viewportStartRow === viewportCappedStartRow ? arg[0] : 0,
        value2 = viewportCappedStartRow === viewportEndRow ? arg2[0] : this._bufferService.cols;
      documentFragment.appendChild(this._createSelectionElement(viewportCappedStartRow, value, value2));
      let value3 = viewportCappedEndRow - viewportCappedStartRow - 1;
      if (documentFragment.appendChild(this._createSelectionElement(viewportCappedStartRow + 1, 0, this._bufferService.cols, value3)), viewportCappedStartRow !== viewportCappedEndRow) {
        let value4 = viewportEndRow === viewportCappedEndRow ? arg2[0] : this._bufferService.cols;
        documentFragment.appendChild(this._createSelectionElement(viewportCappedEndRow, 0, value4));
      }
    }
    this._selectionContainer.appendChild(documentFragment);
  }
  _createSelectionElement(arg, arg2, arg3, arg4 = 1) {
    let element = this._document.createElement("div"),
      value = arg2 * this.dimensions.css.cell.width,
      value2 = this.dimensions.css.cell.width * (arg3 - arg2);
    return value + value2 > this.dimensions.css.canvas.width && (value2 = this.dimensions.css.canvas.width - value), element.style.height = `${arg4 * this.dimensions.css.cell.height}px`, element.style.top = `${arg * this.dimensions.css.cell.height}px`, element.style.left = `${value}px`, element.style.width = `${value2}px`, element;
  }
  handleCursorMove() {}
  _handleOptionsChanged() {
    this._updateDimensions(), this._injectCss(this._themeService.colors), this._widthCache.setFont(this._optionsService.rawOptions.fontFamily, this._optionsService.rawOptions.fontSize, this._optionsService.rawOptions.fontWeight, this._optionsService.rawOptions.fontWeightBold), this._setDefaultSpacing();
  }
  clear() {
    for (let _rowElement of this._rowElements) _rowElement.replaceChildren();
  }
  renderRows(arg, arg2) {
    let buffer = this._bufferService.buffer,
      value = buffer.ybase + buffer.y,
      value2 = Math.min(buffer.x, this._bufferService.cols - 1),
      cursorBlink = this._coreService.decPrivateModes.cursorBlink ?? this._optionsService.rawOptions.cursorBlink,
      cursorStyle = this._coreService.decPrivateModes.cursorStyle ?? this._optionsService.rawOptions.cursorStyle,
      cursorInactiveStyle = this._optionsService.rawOptions.cursorInactiveStyle;
    for (let value3 = arg; value3 <= arg2; value3++) {
      let value4 = value3 + buffer.ydisp,
        value5 = this._rowElements[value3],
        value6 = buffer.lines.get(value4);
      if (!value5 || !value6) break;
      value5.replaceChildren(...this._rowFactory.createRow(value6, value4, value4 === value, cursorStyle, cursorInactiveStyle, value2, cursorBlink, this.dimensions.css.cell.width, this._widthCache, -1, -1));
    }
  }
  get _terminalSelector() {
    return `.${xtermDomRendererOwnerText}${this._terminalClass}`;
  }
  _handleLinkHover(arg) {
    this._setCellUnderline(arg.x1, arg.x2, arg.y1, arg.y2, arg.cols, !0);
  }
  _handleLinkLeave(arg) {
    this._setCellUnderline(arg.x1, arg.x2, arg.y1, arg.y2, arg.cols, !1);
  }
  _setCellUnderline(arg, arg2, arg3, arg4, arg5, arg6) {
    arg3 < 0 && (arg = 0), arg4 < 0 && (arg2 = 0);
    let value = this._bufferService.rows - 1;
    arg3 = Math.max(Math.min(arg3, value), 0), arg4 = Math.max(Math.min(arg4, value), 0), arg5 = Math.min(arg5, this._bufferService.cols);
    let buffer = this._bufferService.buffer,
      value2 = buffer.ybase + buffer.y,
      value3 = Math.min(buffer.x, arg5 - 1),
      cursorBlink = this._optionsService.rawOptions.cursorBlink,
      cursorStyle = this._optionsService.rawOptions.cursorStyle,
      cursorInactiveStyle = this._optionsService.rawOptions.cursorInactiveStyle;
    for (let value4 = arg3; value4 <= arg4; ++value4) {
      let value5 = value4 + buffer.ydisp,
        value6 = this._rowElements[value4],
        value7 = buffer.lines.get(value5);
      if (!value6 || !value7) break;
      value6.replaceChildren(...this._rowFactory.createRow(value7, value5, value5 === value2, cursorStyle, cursorInactiveStyle, value3, cursorBlink, this.dimensions.css.cell.width, this._widthCache, arg6 ? value4 === arg3 ? arg : 0 : -1, arg6 ? (value4 === arg4 ? arg2 : arg5) - 1 : -1));
    }
  }
};

Class_as = fn_ie([fn_k(7, const_ws), fn_k(8, const_Si), fn_k(9, const_Ee), fn_k(10, const_xe), fn_k(11, const_St), fn_k(12, const_tt), fn_k(13, const_Et)], Class_as);

var Class_ls = class extends Class_H {
  constructor(arg, arg2, _optionsService) {
    super(), this._optionsService = _optionsService, this.width = 0, this.height = 0, this._onCharSizeChange = this._register(new Class_b()), this.onCharSizeChange = this._onCharSizeChange.event;
    try {
      this._measureStrategy = this._register(new Class_Ja(this._optionsService));
    } catch {
      this._measureStrategy = this._register(new Class_Ga(arg, arg2, this._optionsService));
    }
    this._register(this._optionsService.onMultipleOptionChange(["fontFamily", "fontSize"], () => this.measure()));
  }
  get hasValidSize() {
    return this.width > 0 && this.height > 0;
  }
  measure() {
    let value = this._measureStrategy.measure();
    (value.width !== this.width || value.height !== this.height) && (this.width = value.width, this.height = value.height, this._onCharSizeChange.fire());
  }
};

Class_ls = fn_ie([fn_k(2, const_Ee)], Class_ls);

var Class_mn = class extends Class_H {
  constructor() {
    super(...arguments), this._result = {
      width: 0,
      height: 0
    };
  }
  _validateAndSet(width, height) {
    width !== void 0 && width > 0 && height !== void 0 && height > 0 && (this._result.width = width, this._result.height = height);
  }
};

var Class_Ga = class extends Class_mn {
  constructor(_document, _parentElement, _optionsService) {
    super(), this._document = _document, this._parentElement = _parentElement, this._optionsService = _optionsService, this._measureElement = this._document.createElement("span"), this._measureElement.classList.add("xterm-char-measure-element"), this._measureElement.textContent = "W".repeat(32), this._measureElement.setAttribute("aria-hidden", "true"), this._measureElement.style.whiteSpace = "pre", this._measureElement.style.fontKerning = "none", this._parentElement.appendChild(this._measureElement);
  }
  measure() {
    return this._measureElement.style.fontFamily = this._optionsService.rawOptions.fontFamily, this._measureElement.style.fontSize = `${this._optionsService.rawOptions.fontSize}px`, this._validateAndSet(Number(this._measureElement.offsetWidth) / 32, Number(this._measureElement.offsetHeight)), this._result;
  }
};

var Class_Ja = class extends Class_mn {
  constructor(_optionsService) {
    super(), this._optionsService = _optionsService, this._canvas = new OffscreenCanvas(100, 100), this._ctx = this._canvas.getContext("2d");
    let value = this._ctx.measureText("W");
    if (!("width" in value && "fontBoundingBoxAscent" in value && "fontBoundingBoxDescent" in value)) throw new Error("Required font metrics not supported");
  }
  measure() {
    this._ctx.font = `${this._optionsService.rawOptions.fontSize}px ${this._optionsService.rawOptions.fontFamily}`;
    let value = this._ctx.measureText("W");
    return this._validateAndSet(value.width, value.fontBoundingBoxAscent + value.fontBoundingBoxDescent), this._result;
  }
};

var Class_Za = class extends Class_H {
  constructor(_textarea, _window, mainDocument) {
    super(), this._textarea = _textarea, this._window = _window, this.mainDocument = mainDocument, this._isFocused = !1, this._cachedIsFocused = void 0, this._screenDprMonitor = this._register(new Class_Qa(this._window)), this._onDprChange = this._register(new Class_b()), this.onDprChange = this._onDprChange.event, this._onWindowChange = this._register(new Class_b()), this.onWindowChange = this._onWindowChange.event, this._register(this.onWindowChange(arg => this._screenDprMonitor.setWindow(arg))), this._register(const_Se.forward(this._screenDprMonitor.onDprChange, this._onDprChange)), this._register(fn_P(this._textarea, "focus", () => this._isFocused = !0)), this._register(fn_P(this._textarea, "blur", () => this._isFocused = !1));
  }
  get window() {
    return this._window;
  }
  set window(_window) {
    this._window !== _window && (this._window = _window, this._onWindowChange.fire(this._window));
  }
  get dpr() {
    return this.window.devicePixelRatio;
  }
  get isFocused() {
    return this._cachedIsFocused === void 0 && (this._cachedIsFocused = this._isFocused && this._textarea.ownerDocument.hasFocus(), queueMicrotask(() => this._cachedIsFocused = void 0)), this._cachedIsFocused;
  }
};

var Class_Qa = class extends Class_H {
  constructor(_parentWindow) {
    super(), this._parentWindow = _parentWindow, this._windowResizeListener = this._register(new Class_xt()), this._onDprChange = this._register(new Class_b()), this.onDprChange = this._onDprChange.event, this._outerListener = () => this._setDprAndFireIfDiffers(), this._currentDevicePixelRatio = this._parentWindow.devicePixelRatio, this._updateDpr(), this._setWindowResizeListener(), this._register(fn_G(() => this.clearListener()));
  }
  setWindow(_parentWindow) {
    this._parentWindow = _parentWindow, this._setWindowResizeListener(), this._setDprAndFireIfDiffers();
  }
  _setWindowResizeListener() {
    this._windowResizeListener.value = fn_P(this._parentWindow, "resize", () => this._setDprAndFireIfDiffers());
  }
  _setDprAndFireIfDiffers() {
    this._parentWindow.devicePixelRatio !== this._currentDevicePixelRatio && this._onDprChange.fire(this._parentWindow.devicePixelRatio), this._updateDpr();
  }
  _updateDpr() {
    this._outerListener && (this._resolutionMediaMatchList?.removeListener(this._outerListener), this._currentDevicePixelRatio = this._parentWindow.devicePixelRatio, this._resolutionMediaMatchList = this._parentWindow.matchMedia(`screen and (resolution: ${this._parentWindow.devicePixelRatio}dppx)`), this._resolutionMediaMatchList.addListener(this._outerListener));
  }
  clearListener() {
    !this._resolutionMediaMatchList || !this._outerListener || (this._resolutionMediaMatchList.removeListener(this._outerListener), this._resolutionMediaMatchList = void 0, this._outerListener = void 0);
  }
};

var Class_el = class extends Class_H {
  constructor() {
    super(), this.linkProviders = [], this._register(fn_G(() => this.linkProviders.length = 0));
  }
  registerLinkProvider(arg) {
    return this.linkProviders.push(arg), {
      dispose: () => {
        let value = this.linkProviders.indexOf(arg);
        value !== -1 && this.linkProviders.splice(value, 1);
      }
    };
  }
};

function fn_Rs(arg, arg2, arg3) {
  let boundingClientRect = arg3.getBoundingClientRect(),
    computedStyle = arg.getComputedStyle(arg3),
    value = parseInt(computedStyle.getPropertyValue("padding-left")),
    value2 = parseInt(computedStyle.getPropertyValue("padding-top"));
  return [arg2.clientX - boundingClientRect.left - value, arg2.clientY - boundingClientRect.top - value2];
}

function fn_tl(arg, arg2, arg3, arg4, arg5, arg6, arg7, arg8, arg9) {
  if (!arg6) return;
  let value = fn_Rs(arg, arg2, arg3);
  if (value) return value[0] = Math.ceil((value[0] + (arg9 ? arg7 / 2 : 0)) / arg7), value[1] = Math.ceil(value[1] / arg8), value[0] = Math.min(Math.max(value[0], 1), arg4 + (arg9 ? 1 : 0)), value[1] = Math.min(Math.max(value[1], 1), arg5), value;
}

var Class_hs = class {
  constructor(_renderService, _charSizeService) {
    this._renderService = _renderService, this._charSizeService = _charSizeService;
  }
  getCoords(arg, arg2, arg3, arg4, arg5) {
    return fn_tl(window, arg, arg2, arg3, arg4, this._charSizeService.hasValidSize, this._renderService.dimensions.css.cell.width, this._renderService.dimensions.css.cell.height, arg5);
  }
  getMouseReportCoords(arg, arg2) {
    let value = fn_Rs(window, arg, arg2);
    if (this._charSizeService.hasValidSize) return value[0] = Math.min(Math.max(value[0], 0), this._renderService.dimensions.css.canvas.width - 1), value[1] = Math.min(Math.max(value[1], 0), this._renderService.dimensions.css.canvas.height - 1), {
      col: Math.floor(value[0] / this._renderService.dimensions.css.cell.width),
      row: Math.floor(value[1] / this._renderService.dimensions.css.cell.height),
      x: Math.floor(value[0]),
      y: Math.floor(value[1])
    };
  }
};

Class_hs = fn_ie([fn_k(0, const_it), fn_k(1, const_Si)], Class_hs);

var Class_il = class {
  constructor(_renderCallback, _coreBrowserService) {
    this._renderCallback = _renderCallback, this._coreBrowserService = _coreBrowserService, this._refreshCallbacks = [];
  }
  dispose() {
    this._animationFrame && (this._coreBrowserService.window.cancelAnimationFrame(this._animationFrame), this._animationFrame = void 0);
  }
  addRefreshCallback(arg) {
    return this._refreshCallbacks.push(arg), this._animationFrame || (this._animationFrame = this._coreBrowserService.window.requestAnimationFrame(() => this._innerRefresh())), this._animationFrame;
  }
  refresh(arg, arg2, _rowCount) {
    this._rowCount = _rowCount, arg = arg !== void 0 ? arg : 0, arg2 = arg2 !== void 0 ? arg2 : this._rowCount - 1, this._rowStart = this._rowStart !== void 0 ? Math.min(this._rowStart, arg) : arg, this._rowEnd = this._rowEnd !== void 0 ? Math.max(this._rowEnd, arg2) : arg2, !this._animationFrame && (this._animationFrame = this._coreBrowserService.window.requestAnimationFrame(() => this._innerRefresh()));
  }
  _innerRefresh() {
    if (this._animationFrame = void 0, this._rowStart === void 0 || this._rowEnd === void 0 || this._rowCount === void 0) {
      this._runRefreshCallbacks();
      return;
    }
    let value = Math.max(this._rowStart, 0),
      value2 = Math.min(this._rowEnd, this._rowCount - 1);
    this._rowStart = void 0, this._rowEnd = void 0, this._renderCallback(value, value2), this._runRefreshCallbacks();
  }
  _runRefreshCallbacks() {
    for (let _refreshCallback of this._refreshCallbacks) _refreshCallback(0);
    this._refreshCallbacks = [];
  }
};

var const_Sn = {};

fn_uo(const_Sn, {
  getSafariVersion: () => fn_rl,
  isChromeOS: () => const_Cn,
  isFirefox: () => const_bn,
  isIpad: () => const_nl,
  isIphone: () => const_ol,
  isLegacyEdge: () => const_sl,
  isLinux: () => const_Ms,
  isMac: () => rightClickSelectsWord,
  isNode: () => const_bi2,
  isSafari: () => const_wn,
  isWindows: () => const_yn
});

var const_bi2 = typeof process < "u" && "title" in process;

var const_jt = const_bi2 ? "node" : navigator.userAgent;

var const_Gt2 = const_bi2 ? "node" : navigator.platform;

var const_bn = const_jt.includes("Firefox");

var const_sl = const_jt.includes("Edge");

var const_wn = /^((?!chrome|android).)*safari/i.test(const_jt);

function fn_rl() {
  if (!const_wn) return 0;
  let value = const_jt.match(/Version\/(\d+)/);
  return value === null || value.length < 2 ? 0 : parseInt(value[1]);
}

var rightClickSelectsWord = ["Macintosh", "MacIntel", "MacPPC", "Mac68K"].includes(const_Gt2);

var const_nl = const_Gt2 === "iPad";

var const_ol = const_Gt2 === "iPhone";

var const_yn = ["Windows", "Win16", "Win32", "WinCE"].includes(const_Gt2);

var const_Ms = const_Gt2.indexOf("Linux") >= 0;

var const_Cn = /\bCrOS\b/.test(const_jt);

var Class_kn = class {
  constructor() {
    this._tasks = [], this._i = 0;
  }
  enqueue(arg) {
    this._tasks.push(arg), this._start();
  }
  flush() {
    for (; this._i < this._tasks.length;) this._tasks[this._i]() || this._i++;
    this.clear();
  }
  clear() {
    this._idleCallback && (this._cancelCallback(this._idleCallback), this._idleCallback = void 0), this._i = 0, this._tasks.length = 0;
  }
  _start() {
    this._idleCallback || (this._idleCallback = this._requestCallback(this._process.bind(this)));
  }
  _process(arg) {
    this._idleCallback = void 0;
    let count = 0,
      count2 = 0,
      value = arg.timeRemaining(),
      count3 = 0;
    for (; this._i < this._tasks.length;) {
      if (count = performance.now(), this._tasks[this._i]() || this._i++, count = Math.max(1, performance.now() - count), count2 = Math.max(count, count2), count3 = arg.timeRemaining(), count2 * 1.5 > count3) {
        value - count < -20 && console.warn(`task queue exceeded allotted deadline by ${Math.abs(Math.round(value - count))}ms`), this._start();
        return;
      }
      value = count3;
    }
    this.clear();
  }
};

var Class_al = class extends Class_kn {
  _requestCallback(arg) {
    return setTimeout(() => arg(this._createDeadline(16)));
  }
  _cancelCallback(arg) {
    clearTimeout(arg);
  }
  _createDeadline(arg) {
    let value = performance.now() + arg;
    return {
      timeRemaining: () => Math.max(0, value - performance.now())
    };
  }
};

var Class_ll = class extends Class_kn {
  _requestCallback(arg) {
    return requestIdleCallback(arg);
  }
  _cancelCallback(arg) {
    cancelIdleCallback(arg);
  }
};

var const_gi2 = !const_bi2 && "requestIdleCallback" in window ? Class_ll : Class_al;

var Class_hl = class {
  constructor() {
    this._queue = new const_gi2();
  }
  set(arg) {
    this._queue.clear(), this._queue.enqueue(arg);
  }
  flush() {
    this._queue.flush();
  }
};

var Class_cs = class extends Class_H {
  constructor(_rowCount, arg, _optionsService, _charSizeService, _coreService, arg2, arg3, _coreBrowserService, arg4) {
    super(), this._rowCount = _rowCount, this._optionsService = _optionsService, this._charSizeService = _charSizeService, this._coreService = _coreService, this._coreBrowserService = _coreBrowserService, this._renderer = this._register(new Class_xt()), this._pausedResizeTask = new Class_hl(), this._observerDisposable = this._register(new Class_xt()), this._isPaused = !1, this._needsFullRefresh = !1, this._isNextRenderRedrawOnly = !0, this._needsSelectionRefresh = !1, this._canvasWidth = 0, this._canvasHeight = 0, this._selectionState = {
      start: void 0,
      end: void 0,
      columnSelectMode: !1
    }, this._onDimensionsChange = this._register(new Class_b()), this.onDimensionsChange = this._onDimensionsChange.event, this._onRenderedViewportChange = this._register(new Class_b()), this.onRenderedViewportChange = this._onRenderedViewportChange.event, this._onRender = this._register(new Class_b()), this.onRender = this._onRender.event, this._onRefreshRequest = this._register(new Class_b()), this.onRefreshRequest = this._onRefreshRequest.event, this._renderDebouncer = new Class_il((arg5, arg6) => this._renderRows(arg5, arg6), this._coreBrowserService), this._register(this._renderDebouncer), this._syncOutputHandler = new Class_cl(this._coreBrowserService, this._coreService, () => this._fullRefresh()), this._register(fn_G(() => this._syncOutputHandler.dispose())), this._register(this._coreBrowserService.onDprChange(() => this.handleDevicePixelRatioChange())), this._register(arg3.onResize(() => this._fullRefresh())), this._register(arg3.buffers.onBufferActivate(() => this._renderer.value?.clear())), this._register(this._optionsService.onOptionChange(() => this._handleOptionsChanged())), this._register(this._charSizeService.onCharSizeChange(() => this.handleCharSizeChanged())), this._register(arg2.onDecorationRegistered(() => this._fullRefresh())), this._register(arg2.onDecorationRemoved(() => this._fullRefresh())), this._register(this._optionsService.onMultipleOptionChange(["customGlyphs", "drawBoldTextInBrightColors", "letterSpacing", "lineHeight", "fontFamily", "fontSize", "fontWeight", "fontWeightBold", "minimumContrastRatio", "rescaleOverlappingGlyphs"], () => {
      this.clear(), this.handleResize(arg3.cols, arg3.rows), this._fullRefresh();
    })), this._register(this._optionsService.onMultipleOptionChange(["cursorBlink", "cursorStyle"], () => this.refreshRows(arg3.buffer.y, arg3.buffer.y, !0))), this._register(arg4.onChangeColors(() => this._fullRefresh())), this._registerIntersectionObserver(this._coreBrowserService.window, arg), this._register(this._coreBrowserService.onWindowChange(arg5 => this._registerIntersectionObserver(arg5, arg)));
  }
  get dimensions() {
    return this._renderer.value.dimensions;
  }
  _registerIntersectionObserver(arg, arg2) {
    if ("IntersectionObserver" in arg) {
      let value = new arg.IntersectionObserver(arg3 => this._handleIntersectionChange(arg3[arg3.length - 1]), {
        threshold: 0
      });
      value.observe(arg2), this._observerDisposable.value = fn_G(() => value.disconnect());
    }
  }
  _handleIntersectionChange(arg) {
    this._isPaused = arg.isIntersecting === void 0 ? arg.intersectionRatio === 0 : !arg.isIntersecting, !this._isPaused && !this._charSizeService.hasValidSize && this._charSizeService.measure(), !this._isPaused && this._needsFullRefresh && (this._pausedResizeTask.flush(), this.refreshRows(0, this._rowCount - 1), this._needsFullRefresh = !1);
  }
  refreshRows(arg, arg2, arg3 = !1) {
    if (this._isPaused) {
      this._needsFullRefresh = !0;
      return;
    }
    if (this._coreService.decPrivateModes.synchronizedOutput) {
      this._syncOutputHandler.bufferRows(arg, arg2);
      return;
    }
    let value = this._syncOutputHandler.flush();
    value && (arg = Math.min(arg, value.start), arg2 = Math.max(arg2, value.end)), arg3 || (this._isNextRenderRedrawOnly = !1), this._renderDebouncer.refresh(arg, arg2, this._rowCount);
  }
  _renderRows(start, end) {
    if (this._renderer.value) {
      if (this._coreService.decPrivateModes.synchronizedOutput) {
        this._syncOutputHandler.bufferRows(start, end);
        return;
      }
      start = Math.min(start, this._rowCount - 1), end = Math.min(end, this._rowCount - 1), this._renderer.value.renderRows(start, end), this._needsSelectionRefresh && (this._renderer.value.handleSelectionChanged(this._selectionState.start, this._selectionState.end, this._selectionState.columnSelectMode), this._needsSelectionRefresh = !1), this._isNextRenderRedrawOnly || this._onRenderedViewportChange.fire({
        start,
        end
      }), this._onRender.fire({
        start,
        end
      }), this._isNextRenderRedrawOnly = !0;
    }
  }
  resize(arg, _rowCount) {
    this._rowCount = _rowCount, this._fireOnCanvasResize();
  }
  _handleOptionsChanged() {
    this._renderer.value && (this.refreshRows(0, this._rowCount - 1), this._fireOnCanvasResize());
  }
  _fireOnCanvasResize() {
    this._renderer.value && (this._renderer.value.dimensions.css.canvas.width === this._canvasWidth && this._renderer.value.dimensions.css.canvas.height === this._canvasHeight || this._onDimensionsChange.fire(this._renderer.value.dimensions));
  }
  hasRenderer() {
    return !!this._renderer.value;
  }
  setRenderer(value) {
    this._renderer.value = value, this._renderer.value && (this._renderer.value.onRequestRedraw(arg => this.refreshRows(arg.start, arg.end, !0)), this._needsSelectionRefresh = !0, this._fullRefresh());
  }
  addRefreshCallback(arg) {
    return this._renderDebouncer.addRefreshCallback(arg);
  }
  _fullRefresh() {
    this._isPaused ? this._needsFullRefresh = !0 : this.refreshRows(0, this._rowCount - 1);
  }
  clearTextureAtlas() {
    this._renderer.value && (this._renderer.value.clearTextureAtlas?.(), this._fullRefresh());
  }
  handleDevicePixelRatioChange() {
    this._charSizeService.measure(), this._renderer.value && (this._renderer.value.handleDevicePixelRatioChange(), this.refreshRows(0, this._rowCount - 1));
  }
  handleResize(arg, arg2) {
    this._renderer.value && (this._isPaused ? this._pausedResizeTask.set(() => this._renderer.value?.handleResize(arg, arg2)) : this._renderer.value.handleResize(arg, arg2), this._fullRefresh());
  }
  handleCharSizeChanged() {
    this._renderer.value?.handleCharSizeChanged();
  }
  handleBlur() {
    this._renderer.value?.handleBlur();
  }
  handleFocus() {
    this._renderer.value?.handleFocus();
  }
  handleSelectionChanged(start, end, columnSelectMode) {
    this._selectionState.start = start, this._selectionState.end = end, this._selectionState.columnSelectMode = columnSelectMode;
    // Changed here, not in the original: out of sight every letter is 0 wide, is not remembered, and is measured again
    // each time it is drawn. Drawn once the terminal is seen.
    if (this._isPaused) {
      this._needsSelectionRefresh = !0, this._needsFullRefresh = !0;
      return;
    }
    this._renderer.value?.handleSelectionChanged(start, end, columnSelectMode);
  }
  handleCursorMove() {
    this._renderer.value?.handleCursorMove();
  }
  clear() {
    this._renderer.value?.clear();
  }
};

Class_cs = fn_ie([fn_k(2, const_Ee), fn_k(3, const_Si), fn_k(4, const_St), fn_k(5, const_Xt), fn_k(6, const_xe), fn_k(7, const_tt), fn_k(8, const_Et)], Class_cs);

var Class_cl = class {
  constructor(_coreBrowserService, _coreService, _onTimeout) {
    this._coreBrowserService = _coreBrowserService, this._coreService = _coreService, this._onTimeout = _onTimeout, this._start = 0, this._end = 0, this._isBuffering = !1;
  }
  bufferRows(_start, _end) {
    this._isBuffering ? (this._start = Math.min(this._start, _start), this._end = Math.max(this._end, _end)) : (this._start = _start, this._end = _end, this._isBuffering = !0), this._timeout === void 0 && (this._timeout = this._coreBrowserService.window.setTimeout(() => {
      this._timeout = void 0, this._coreService.decPrivateModes.synchronizedOutput = !1, this._onTimeout();
    }, 1e3));
  }
  flush() {
    if (this._timeout !== void 0 && (this._coreBrowserService.window.clearTimeout(this._timeout), this._timeout = void 0), !this._isBuffering) return;
    let value = {
      start: this._start,
      end: this._end
    };
    return this._isBuffering = !1, value;
  }
  dispose() {
    this._timeout !== void 0 && (this._coreBrowserService.window.clearTimeout(this._timeout), this._timeout = void 0);
  }
};

function fn_dl(arg, arg2, arg3, arg4) {
  let value = arg3.buffer.x,
    value2 = arg3.buffer.y;
  if (!arg3.buffer.hasScrollback) return fn_fl(value, value2, arg, arg2, arg3, arg4) + fn_wi(value2, arg2, arg3, arg4) + fn_pl(value, value2, arg, arg2, arg3, arg4);
  let value3;
  if (value2 === arg2) return value3 = value > arg ? "D" : "C", fn_qt(Math.abs(value - arg), fn_Ut(value3, arg4));
  value3 = value2 > arg2 ? "D" : "C";
  let value4 = Math.abs(value2 - arg2),
    value5 = fn__l(value2 > arg2 ? arg : value, arg3) + (value4 - 1) * arg3.cols + 1 + fn_ul(value2 > arg2 ? value : arg);
  return fn_qt(value5, fn_Ut(value3, arg4));
}

function fn_ul(arg, arg2) {
  return arg - 1;
}

function fn__l(arg, arg2) {
  return arg2.cols - arg;
}

function fn_fl(arg, arg2, arg3, arg4, arg5, arg6) {
  return fn_wi(arg2, arg4, arg5, arg6).length === 0 ? "" : fn_qt(fn_En(arg, arg2, arg, arg2 - fn_mt(arg2, arg5), !1, arg5).length, fn_Ut("D", arg6));
}

function fn_wi(arg, arg2, arg3, arg4) {
  let value = arg - fn_mt(arg, arg3),
    value2 = arg2 - fn_mt(arg2, arg3),
    value3 = Math.abs(value - value2) - fn_gl(arg, arg2, arg3);
  return fn_qt(value3, fn_Ut(fn_xn(arg, arg2), arg4));
}

function fn_pl(arg, arg2, arg3, arg4, arg5, arg6) {
  let value;
  fn_wi(arg2, arg4, arg5, arg6).length > 0 ? value = arg4 - fn_mt(arg4, arg5) : value = arg2;
  let value2 = arg4,
    value3 = fn_vl(arg, arg2, arg3, arg4, arg5, arg6);
  return fn_qt(fn_En(arg, value, arg3, value2, value3 === "C", arg5).length, fn_Ut(value3, arg6));
}

function fn_gl(arg, arg2, arg3) {
  let count = 0,
    value = arg - fn_mt(arg, arg3),
    value2 = arg2 - fn_mt(arg2, arg3);
  for (let count2 = 0; count2 < Math.abs(value - value2); count2++) {
    let value3 = fn_xn(arg, arg2) === "A" ? -1 : 1;
    arg3.buffer.lines.get(value + value3 * count2)?.isWrapped && count++;
  }
  return count;
}

function fn_mt(arg, arg2) {
  let count = 0,
    value = arg2.buffer.lines.get(arg),
    isWrapped = value?.isWrapped;
  for (; isWrapped && arg >= 0 && arg < arg2.rows;) count++, value = arg2.buffer.lines.get(--arg), isWrapped = value?.isWrapped;
  return count;
}

function fn_vl(arg, arg2, arg3, arg4, arg5, arg6) {
  let value;
  return fn_wi(arg3, arg4, arg5, arg6).length > 0 ? value = arg4 - fn_mt(arg4, arg5) : value = arg2, arg < arg3 && value <= arg4 || arg >= arg3 && value < arg4 ? "C" : "D";
}

function fn_xn(arg, arg2) {
  return arg > arg2 ? "A" : "B";
}

function fn_En(arg, arg2, arg3, arg4, arg5, arg6) {
  let value = arg,
    value2 = arg2,
    value3 = "";
  for (; (value !== arg3 || value2 !== arg4) && value2 >= 0 && value2 < arg6.buffer.lines.length;) value += arg5 ? 1 : -1, arg5 && value > arg6.cols - 1 ? (value3 += arg6.buffer.translateBufferLineToString(value2, !1, arg, value), value = 0, arg = 0, value2++) : !arg5 && value < 0 && (value3 += arg6.buffer.translateBufferLineToString(value2, !1, 0, arg + 1), value = arg6.cols - 1, arg = value, value2--);
  return value3 + arg6.buffer.translateBufferLineToString(value2, !1, arg, value);
}

function fn_Ut(arg, arg2) {
  let value = arg2 ? "O" : "[";
  return const_v.ESC + value + arg;
}

function fn_qt(arg, arg2) {
  arg = Math.floor(arg);
  let value = "";
  for (let count = 0; count < arg; count++) value += arg2;
  return value;
}

var Class_ml = class {
  constructor(_bufferService) {
    this._bufferService = _bufferService, this.isSelectAllActive = !1, this.selectionStartLength = 0;
  }
  clearSelection() {
    this.selectionStart = void 0, this.selectionEnd = void 0, this.isSelectAllActive = !1, this.selectionStartLength = 0;
  }
  get finalSelectionStart() {
    return this.isSelectAllActive ? [0, 0] : !this.selectionEnd || !this.selectionStart ? this.selectionStart : this.areSelectionValuesReversed() ? this.selectionEnd : this.selectionStart;
  }
  get finalSelectionEnd() {
    if (this.isSelectAllActive) return [this._bufferService.cols, this._bufferService.buffer.ybase + this._bufferService.rows - 1];
    if (this.selectionStart) {
      if (!this.selectionEnd || this.areSelectionValuesReversed()) {
        let value = this.selectionStart[0] + this.selectionStartLength;
        return value > this._bufferService.cols ? value % this._bufferService.cols === 0 ? [this._bufferService.cols, this.selectionStart[1] + Math.floor(value / this._bufferService.cols) - 1] : [value % this._bufferService.cols, this.selectionStart[1] + Math.floor(value / this._bufferService.cols)] : [value, this.selectionStart[1]];
      }
      if (this.selectionStartLength && this.selectionEnd[1] === this.selectionStart[1]) {
        let value = this.selectionStart[0] + this.selectionStartLength;
        return value > this._bufferService.cols ? [value % this._bufferService.cols, this.selectionStart[1] + Math.floor(value / this._bufferService.cols)] : [Math.max(value, this.selectionEnd[0]), this.selectionEnd[1]];
      }
      return this.selectionEnd;
    }
  }
  areSelectionValuesReversed() {
    let selectionStart = this.selectionStart,
      selectionEnd = this.selectionEnd;
    return !selectionStart || !selectionEnd ? !1 : selectionStart[1] > selectionEnd[1] || selectionStart[1] === selectionEnd[1] && selectionStart[0] > selectionEnd[0];
  }
  handleTrim(arg) {
    return this.selectionStart && (this.selectionStart[1] -= arg), this.selectionEnd && (this.selectionEnd[1] -= arg), this.selectionEnd && this.selectionEnd[1] < 0 ? (this.clearSelection(), !0) : (this.selectionStart && this.selectionStart[1] < 0 && (this.selectionStart[1] = 0), !1);
  }
};

function fn_hr(arg, arg2) {
  if (arg.start.y > arg.end.y) throw new Error(`Buffer range end (${arg.end.x}, ${arg.end.y}) cannot be before start (${arg.start.x}, ${arg.start.y})`);
  return arg2 * (arg.end.y - arg.start.y) + (arg.end.x - arg.start.x + 1);
}

var const_Li2 = 50;

var const_Sl2 = 15;

var const_bl = 50;

var const_wl = 500;

var const_yl = "\xA0";

var regExp = new RegExp(const_yl, "g");

var Class_ds2 = class extends Class_H {
  constructor(_element, _screenElement, _linkifier, _bufferService, _coreService, _mouseService, _optionsService, _renderService, _coreBrowserService) {
    super(), this._element = _element, this._screenElement = _screenElement, this._linkifier = _linkifier, this._bufferService = _bufferService, this._coreService = _coreService, this._mouseService = _mouseService, this._optionsService = _optionsService, this._renderService = _renderService, this._coreBrowserService = _coreBrowserService, this._dragScrollAmount = 0, this._enabled = !0, this._workCell = new Class_He(), this._mouseDownTimeStamp = 0, this._oldHasSelection = !1, this._oldSelectionStart = void 0, this._oldSelectionEnd = void 0, this._onLinuxMouseSelection = this._register(new Class_b()), this.onLinuxMouseSelection = this._onLinuxMouseSelection.event, this._onRedrawRequest = this._register(new Class_b()), this.onRequestRedraw = this._onRedrawRequest.event, this._onSelectionChange = this._register(new Class_b()), this.onSelectionChange = this._onSelectionChange.event, this._onRequestScrollLines = this._register(new Class_b()), this.onRequestScrollLines = this._onRequestScrollLines.event, this._mouseMoveListener = arg => this._handleMouseMove(arg), this._mouseUpListener = arg => this._handleMouseUp(arg), this._coreService.onUserInput(() => {
      this.hasSelection && this.clearSelection();
    }), this._trimListener = this._bufferService.buffer.lines.onTrim(arg => this._handleTrim(arg)), this._register(this._bufferService.buffers.onBufferActivate(arg => this._handleBufferActivate(arg))), this.enable(), this._model = new Class_ml(this._bufferService), this._activeSelectionMode = 0, this._register(fn_G(() => {
      this._removeMouseDownListeners();
    })), this._register(this._bufferService.onResize(arg => {
      arg.rowsChanged && this.clearSelection();
    }));
  }
  reset() {
    this.clearSelection();
  }
  disable() {
    this.clearSelection(), this._enabled = !1;
  }
  enable() {
    this._enabled = !0;
  }
  get selectionStart() {
    return this._model.finalSelectionStart;
  }
  get selectionEnd() {
    return this._model.finalSelectionEnd;
  }
  get hasSelection() {
    let finalSelectionStart = this._model.finalSelectionStart,
      finalSelectionEnd = this._model.finalSelectionEnd;
    return !finalSelectionStart || !finalSelectionEnd ? !1 : finalSelectionStart[0] !== finalSelectionEnd[0] || finalSelectionStart[1] !== finalSelectionEnd[1];
  }
  get selectionText() {
    let finalSelectionStart = this._model.finalSelectionStart,
      finalSelectionEnd = this._model.finalSelectionEnd;
    if (!finalSelectionStart || !finalSelectionEnd) return "";
    let buffer = this._bufferService.buffer,
      list = [];
    if (this._activeSelectionMode === 3) {
      if (finalSelectionStart[0] === finalSelectionEnd[0]) return "";
      let value = finalSelectionStart[0] < finalSelectionEnd[0] ? finalSelectionStart[0] : finalSelectionEnd[0],
        value2 = finalSelectionStart[0] < finalSelectionEnd[0] ? finalSelectionEnd[0] : finalSelectionStart[0];
      for (let value3 = finalSelectionStart[1]; value3 <= finalSelectionEnd[1]; value3++) {
        let value4 = buffer.translateBufferLineToString(value3, !0, value, value2);
        list.push(value4);
      }
    } else {
      let value = finalSelectionStart[1] === finalSelectionEnd[1] ? finalSelectionEnd[0] : void 0;
      list.push(buffer.translateBufferLineToString(finalSelectionStart[1], !0, finalSelectionStart[0], value));
      for (let value2 = finalSelectionStart[1] + 1; value2 <= finalSelectionEnd[1] - 1; value2++) {
        let value3 = buffer.lines.get(value2),
          value4 = buffer.translateBufferLineToString(value2, !0);
        value3?.isWrapped ? list[list.length - 1] += value4 : list.push(value4);
      }
      if (finalSelectionStart[1] !== finalSelectionEnd[1]) {
        let value2 = buffer.lines.get(finalSelectionEnd[1]),
          value3 = buffer.translateBufferLineToString(finalSelectionEnd[1], !0, 0, finalSelectionEnd[0]);
        value2 && value2.isWrapped ? list[list.length - 1] += value3 : list.push(value3);
      }
    }
    return list.map(item => item.replace(regExp, " ")).join(const_yn ? `\r
` : `
`);
  }
  clearSelection() {
    this._model.clearSelection(), this._removeMouseDownListeners(), this.refresh(), this._onSelectionChange.fire();
  }
  refresh(arg) {
    this._refreshAnimationFrame || (this._refreshAnimationFrame = this._coreBrowserService.window.requestAnimationFrame(() => this._refresh())), const_Ms && arg && this.selectionText.length && this._onLinuxMouseSelection.fire(this.selectionText);
  }
  _refresh() {
    this._refreshAnimationFrame = void 0, this._onRedrawRequest.fire({
      start: this._model.finalSelectionStart,
      end: this._model.finalSelectionEnd,
      columnSelectMode: this._activeSelectionMode === 3
    });
  }
  _isClickInSelection(arg) {
    let value = this._getMouseBufferCoords(arg),
      finalSelectionStart = this._model.finalSelectionStart,
      finalSelectionEnd = this._model.finalSelectionEnd;
    return !finalSelectionStart || !finalSelectionEnd || !value ? !1 : this._areCoordsInSelection(value, finalSelectionStart, finalSelectionEnd);
  }
  isCellInSelection(arg, arg2) {
    let finalSelectionStart = this._model.finalSelectionStart,
      finalSelectionEnd = this._model.finalSelectionEnd;
    return !finalSelectionStart || !finalSelectionEnd ? !1 : this._areCoordsInSelection([arg, arg2], finalSelectionStart, finalSelectionEnd);
  }
  _areCoordsInSelection(arg, arg2, arg3) {
    return arg[1] > arg2[1] && arg[1] < arg3[1] || arg2[1] === arg3[1] && arg[1] === arg2[1] && arg[0] >= arg2[0] && arg[0] < arg3[0] || arg2[1] < arg3[1] && arg[1] === arg3[1] && arg[0] < arg3[0] || arg2[1] < arg3[1] && arg[1] === arg2[1] && arg[0] >= arg2[0];
  }
  _selectWordAtCursor(arg, arg2) {
    let range = this._linkifier.currentLink?.link?.range;
    if (range) return this._model.selectionStart = [range.start.x - 1, range.start.y - 1], this._model.selectionStartLength = fn_hr(range, this._bufferService.cols), this._model.selectionEnd = void 0, !0;
    let value = this._getMouseBufferCoords(arg);
    return value ? (this._selectWordAt(value, arg2), this._model.selectionEnd = void 0, !0) : !1;
  }
  selectAll() {
    this._model.isSelectAllActive = !0, this.refresh(), this._onSelectionChange.fire();
  }
  selectLines(arg, arg2) {
    this._model.clearSelection(), arg = Math.max(arg, 0), arg2 = Math.min(arg2, this._bufferService.buffer.lines.length - 1), this._model.selectionStart = [0, arg], this._model.selectionEnd = [this._bufferService.cols, arg2], this.refresh(), this._onSelectionChange.fire();
  }
  _handleTrim(arg) {
    this._model.handleTrim(arg) && this.refresh();
  }
  _getMouseBufferCoords(arg) {
    let coords = this._mouseService.getCoords(arg, this._screenElement, this._bufferService.cols, this._bufferService.rows, !0);
    if (coords) return coords[0]--, coords[1]--, coords[1] += this._bufferService.buffer.ydisp, coords;
  }
  _getMouseEventScrollAmount(arg) {
    let value = fn_Rs(this._coreBrowserService.window, arg, this._screenElement)[1],
      height = this._renderService.dimensions.css.canvas.height;
    return value >= 0 && value <= height ? 0 : (value > height && (value -= height), value = Math.min(Math.max(value, -const_Li2), const_Li2), value /= const_Li2, value / Math.abs(value) + Math.round(value * (const_Sl2 - 1)));
  }
  shouldForceSelection(arg) {
    return rightClickSelectsWord ? arg.altKey && this._optionsService.rawOptions.macOptionClickForcesSelection : arg.shiftKey;
  }
  handleMouseDown(arg) {
    if (this._mouseDownTimeStamp = arg.timeStamp, !(arg.button === 2 && this.hasSelection) && arg.button === 0) {
      if (!this._enabled) {
        if (!this.shouldForceSelection(arg)) return;
        arg.stopPropagation();
      }
      arg.preventDefault(), this._dragScrollAmount = 0, this._enabled && arg.shiftKey ? this._handleIncrementalClick(arg) : arg.detail === 1 ? this._handleSingleClick(arg) : arg.detail === 2 ? this._handleDoubleClick(arg) : arg.detail === 3 && this._handleTripleClick(arg), this._addMouseDownListeners(), this.refresh(!0);
    }
  }
  _addMouseDownListeners() {
    this._screenElement.ownerDocument && (this._screenElement.ownerDocument.addEventListener("mousemove", this._mouseMoveListener), this._screenElement.ownerDocument.addEventListener("mouseup", this._mouseUpListener)), this._dragScrollIntervalTimer = this._coreBrowserService.window.setInterval(() => this._dragScroll(), const_bl);
  }
  _removeMouseDownListeners() {
    this._screenElement.ownerDocument && (this._screenElement.ownerDocument.removeEventListener("mousemove", this._mouseMoveListener), this._screenElement.ownerDocument.removeEventListener("mouseup", this._mouseUpListener)), this._coreBrowserService.window.clearInterval(this._dragScrollIntervalTimer), this._dragScrollIntervalTimer = void 0;
  }
  _handleIncrementalClick(arg) {
    this._model.selectionStart && (this._model.selectionEnd = this._getMouseBufferCoords(arg));
  }
  _handleSingleClick(arg) {
    if (this._model.selectionStartLength = 0, this._model.isSelectAllActive = !1, this._activeSelectionMode = this.shouldColumnSelect(arg) ? 3 : 0, this._model.selectionStart = this._getMouseBufferCoords(arg), !this._model.selectionStart) return;
    this._model.selectionEnd = void 0;
    let value = this._bufferService.buffer.lines.get(this._model.selectionStart[1]);
    value && value.length !== this._model.selectionStart[0] && value.hasWidth(this._model.selectionStart[0]) === 0 && this._model.selectionStart[0]++;
  }
  _handleDoubleClick(arg) {
    this._selectWordAtCursor(arg, !0) && (this._activeSelectionMode = 1);
  }
  _handleTripleClick(arg) {
    let value = this._getMouseBufferCoords(arg);
    value && (this._activeSelectionMode = 2, this._selectLineAt(value[1]));
  }
  shouldColumnSelect(arg) {
    return arg.altKey && !(rightClickSelectsWord && this._optionsService.rawOptions.macOptionClickForcesSelection);
  }
  _handleMouseMove(arg) {
    if (arg.stopImmediatePropagation(), !this._model.selectionStart) return;
    let value = this._model.selectionEnd ? [this._model.selectionEnd[0], this._model.selectionEnd[1]] : null;
    if (this._model.selectionEnd = this._getMouseBufferCoords(arg), !this._model.selectionEnd) {
      this.refresh(!0);
      return;
    }
    this._activeSelectionMode === 2 ? this._model.selectionEnd[1] < this._model.selectionStart[1] ? this._model.selectionEnd[0] = 0 : this._model.selectionEnd[0] = this._bufferService.cols : this._activeSelectionMode === 1 && this._selectToWordAt(this._model.selectionEnd), this._dragScrollAmount = this._getMouseEventScrollAmount(arg), this._activeSelectionMode !== 3 && (this._dragScrollAmount > 0 ? this._model.selectionEnd[0] = this._bufferService.cols : this._dragScrollAmount < 0 && (this._model.selectionEnd[0] = 0));
    let buffer = this._bufferService.buffer;
    if (this._model.selectionEnd[1] < buffer.lines.length) {
      let value2 = buffer.lines.get(this._model.selectionEnd[1]);
      value2 && value2.hasWidth(this._model.selectionEnd[0]) === 0 && this._model.selectionEnd[0] < this._bufferService.cols && this._model.selectionEnd[0]++;
    }
    (!value || value[0] !== this._model.selectionEnd[0] || value[1] !== this._model.selectionEnd[1]) && this.refresh(!0);
  }
  _dragScroll() {
    if (!(!this._model.selectionEnd || !this._model.selectionStart) && this._dragScrollAmount) {
      this._onRequestScrollLines.fire({
        amount: this._dragScrollAmount,
        suppressScrollEvent: !1
      });
      let buffer = this._bufferService.buffer;
      this._dragScrollAmount > 0 ? (this._activeSelectionMode !== 3 && (this._model.selectionEnd[0] = this._bufferService.cols), this._model.selectionEnd[1] = Math.min(buffer.ydisp + this._bufferService.rows, buffer.lines.length - 1)) : (this._activeSelectionMode !== 3 && (this._model.selectionEnd[0] = 0), this._model.selectionEnd[1] = buffer.ydisp), this.refresh();
    }
  }
  _handleMouseUp(arg) {
    let value = arg.timeStamp - this._mouseDownTimeStamp;
    if (this._removeMouseDownListeners(), this.selectionText.length <= 1 && value < const_wl && arg.altKey && this._optionsService.rawOptions.altClickMovesCursor) {
      if (this._bufferService.buffer.ybase === this._bufferService.buffer.ydisp) {
        let coords = this._mouseService.getCoords(arg, this._element, this._bufferService.cols, this._bufferService.rows, !1);
        if (coords && coords[0] !== void 0 && coords[1] !== void 0) {
          let value2 = fn_dl(coords[0] - 1, coords[1] - 1, this._bufferService, this._coreService.decPrivateModes.applicationCursorKeys);
          this._coreService.triggerDataEvent(value2, !0);
        }
      }
    } else this._fireEventIfSelectionChanged();
  }
  _fireEventIfSelectionChanged() {
    let finalSelectionStart = this._model.finalSelectionStart,
      finalSelectionEnd = this._model.finalSelectionEnd,
      value = !!finalSelectionStart && !!finalSelectionEnd && (finalSelectionStart[0] !== finalSelectionEnd[0] || finalSelectionStart[1] !== finalSelectionEnd[1]);
    if (!value) {
      this._oldHasSelection && this._fireOnSelectionChange(finalSelectionStart, finalSelectionEnd, value);
      return;
    }
    !finalSelectionStart || !finalSelectionEnd || (!this._oldSelectionStart || !this._oldSelectionEnd || finalSelectionStart[0] !== this._oldSelectionStart[0] || finalSelectionStart[1] !== this._oldSelectionStart[1] || finalSelectionEnd[0] !== this._oldSelectionEnd[0] || finalSelectionEnd[1] !== this._oldSelectionEnd[1]) && this._fireOnSelectionChange(finalSelectionStart, finalSelectionEnd, value);
  }
  _fireOnSelectionChange(_oldSelectionStart, _oldSelectionEnd, _oldHasSelection) {
    this._oldSelectionStart = _oldSelectionStart, this._oldSelectionEnd = _oldSelectionEnd, this._oldHasSelection = _oldHasSelection, this._onSelectionChange.fire();
  }
  _handleBufferActivate(arg) {
    this.clearSelection(), this._trimListener.dispose(), this._trimListener = arg.activeBuffer.lines.onTrim(arg2 => this._handleTrim(arg2));
  }
  _convertViewportColToCharacterIndex(arg, arg2) {
    let value = arg2;
    for (let count = 0; arg2 >= count; count++) {
      let length = arg.loadCell(count, this._workCell).getChars().length;
      this._workCell.getWidth() === 0 ? value-- : length > 1 && arg2 !== count && (value += length - 1);
    }
    return value;
  }
  setSelection(arg, arg2, selectionStartLength) {
    this._model.clearSelection(), this._removeMouseDownListeners(), this._model.selectionStart = [arg, arg2], this._model.selectionStartLength = selectionStartLength, this.refresh(), this._fireEventIfSelectionChanged();
  }
  rightClickSelect(arg) {
    this._isClickInSelection(arg) || (this._selectWordAtCursor(arg, !1) && this.refresh(!0), this._fireEventIfSelectionChanged());
  }
  _getWordAt(arg, arg2, arg3 = !0, arg4 = !0) {
    if (arg[0] >= this._bufferService.cols) return;
    let buffer = this._bufferService.buffer,
      value = buffer.lines.get(arg[1]);
    if (!value) return;
    let value2 = buffer.translateBufferLineToString(arg[1], !1),
      value3 = this._convertViewportColToCharacterIndex(value, arg[0]),
      value4 = value3,
      value5 = arg[0] - value3,
      count = 0,
      count2 = 0,
      count3 = 0,
      count4 = 0;
    if (value2.charAt(value3) === " ") {
      for (; value3 > 0 && value2.charAt(value3 - 1) === " ";) value3--;
      for (; value4 < value2.length && value2.charAt(value4 + 1) === " ";) value4++;
    } else {
      let value6 = arg[0],
        value7 = arg[0];
      value.getWidth(value6) === 0 && (count++, value6--), value.getWidth(value7) === 2 && (count2++, value7++);
      let length2 = value.getString(value7).length;
      for (length2 > 1 && (count4 += length2 - 1, value4 += length2 - 1); value6 > 0 && value3 > 0 && !this._isCharWordSeparator(value.loadCell(value6 - 1, this._workCell));) {
        value.loadCell(value6 - 1, this._workCell);
        let length3 = this._workCell.getChars().length;
        this._workCell.getWidth() === 0 ? (count++, value6--) : length3 > 1 && (count3 += length3 - 1, value3 -= length3 - 1), value3--, value6--;
      }
      for (; value7 < value.length && value4 + 1 < value2.length && !this._isCharWordSeparator(value.loadCell(value7 + 1, this._workCell));) {
        value.loadCell(value7 + 1, this._workCell);
        let length3 = this._workCell.getChars().length;
        this._workCell.getWidth() === 2 ? (count2++, value7++) : length3 > 1 && (count4 += length3 - 1, value4 += length3 - 1), value4++, value7++;
      }
    }
    value4++;
    let start = value3 + value5 - count + count3,
      length = Math.min(this._bufferService.cols, value4 - value3 + count + count2 - count3 - count4);
    if (!(!arg2 && value2.slice(value3, value4).trim() === "")) {
      if (arg3 && start === 0 && value.getCodePoint(0) !== 32) {
        let value6 = buffer.lines.get(arg[1] - 1);
        if (value6 && value.isWrapped && value6.getCodePoint(this._bufferService.cols - 1) !== 32) {
          let value7 = this._getWordAt([this._bufferService.cols - 1, arg[1] - 1], !1, !0, !1);
          if (value7) {
            let value8 = this._bufferService.cols - value7.start;
            start -= value8, length += value8;
          }
        }
      }
      if (arg4 && start + length === this._bufferService.cols && value.getCodePoint(this._bufferService.cols - 1) !== 32) {
        let value6 = buffer.lines.get(arg[1] + 1);
        if (value6?.isWrapped && value6.getCodePoint(0) !== 32) {
          let value7 = this._getWordAt([0, arg[1] + 1], !1, !1, !0);
          value7 && (length += value7.length);
        }
      }
      return {
        start,
        length
      };
    }
  }
  _selectWordAt(arg, arg2) {
    let value = this._getWordAt(arg, arg2);
    if (value) {
      for (; value.start < 0;) value.start += this._bufferService.cols, arg[1]--;
      this._model.selectionStart = [value.start, arg[1]], this._model.selectionStartLength = value.length;
    }
  }
  _selectToWordAt(arg) {
    let value = this._getWordAt(arg, !0);
    if (value) {
      let value2 = arg[1];
      for (; value.start < 0;) value.start += this._bufferService.cols, value2--;
      if (!this._model.areSelectionValuesReversed()) for (; value.start + value.length > this._bufferService.cols;) value.length -= this._bufferService.cols, value2++;
      this._model.selectionEnd = [this._model.areSelectionValuesReversed() ? value.start : value.start + value.length, value2];
    }
  }
  _isCharWordSeparator(arg) {
    return arg.getWidth() === 0 ? !1 : this._optionsService.rawOptions.wordSeparator.indexOf(arg.getChars()) >= 0;
  }
  _selectLineAt(arg) {
    let wrappedRangeForLine = this._bufferService.buffer.getWrappedRangeForLine(arg),
      value = {
        start: {
          x: 0,
          y: wrappedRangeForLine.first
        },
        end: {
          x: this._bufferService.cols - 1,
          y: wrappedRangeForLine.last
        }
      };
    this._model.selectionStart = [0, wrappedRangeForLine.first], this._model.selectionEnd = void 0, this._model.selectionStartLength = fn_hr(value, this._bufferService.cols);
  }
};

Class_ds2 = fn_ie([fn_k(3, const_xe), fn_k(4, const_St), fn_k(5, const_ys), fn_k(6, const_Ee), fn_k(7, const_it), fn_k(8, const_tt)], Class_ds2);

var Class_cr = class {
  constructor() {
    this._data = {};
  }
  set(arg, arg2, arg3) {
    this._data[arg] || (this._data[arg] = {}), this._data[arg][arg2] = arg3;
  }
  get(arg, arg2) {
    return this._data[arg] ? this._data[arg][arg2] : void 0;
  }
  clear() {
    this._data = {};
  }
};

var Class_dr = class {
  constructor() {
    this._color = new Class_cr(), this._css = new Class_cr();
  }
  setCss(arg, arg2, arg3) {
    this._css.set(arg, arg2, arg3);
  }
  getCss(arg, arg2) {
    return this._css.get(arg, arg2);
  }
  setColor(arg, arg2, arg3) {
    this._color.set(arg, arg2, arg3);
  }
  getColor(arg, arg2) {
    return this._color.get(arg, arg2);
  }
  clear() {
    this._color.clear(), this._css.clear();
  }
};

var const_ae = Object.freeze((() => {
  let list = [const_Q.toColor("#2e3436"), const_Q.toColor("#cc0000"), const_Q.toColor("#4e9a06"), const_Q.toColor("#c4a000"), const_Q.toColor("#3465a4"), const_Q.toColor("#75507b"), const_Q.toColor("#06989a"), const_Q.toColor("#d3d7cf"), const_Q.toColor("#555753"), const_Q.toColor("#ef2929"), const_Q.toColor("#8ae234"), const_Q.toColor("#fce94f"), const_Q.toColor("#729fcf"), const_Q.toColor("#ad7fa8"), const_Q.toColor("#34e2e2"), const_Q.toColor("#eeeeec")],
    list2 = [0, 95, 135, 175, 215, 255];
  for (let count = 0; count < 216; count++) {
    let value = list2[count / 36 % 6 | 0],
      value2 = list2[count / 6 % 6 | 0],
      value3 = list2[count % 6];
    list.push({
      css: const_ne.toCss(value, value2, value3),
      rgba: const_ne.toRgba(value, value2, value3)
    });
  }
  for (let count = 0; count < 24; count++) {
    let value = 8 + count * 10;
    list.push({
      css: const_ne.toCss(value, value, value),
      rgba: const_ne.toRgba(value, value, value)
    });
  }
  return list;
})());

var color = const_Q.toColor("#ffffff");

var color2 = const_Q.toColor("#000000");

var color3 = const_Q.toColor("#ffffff");

var selectionInactiveBackgroundTransparent = {
  css: "rgba(255, 255, 255, 0.3)",
  rgba: 4294967117
};

var Class_us2 = class extends Class_H {
  constructor(_optionsService) {
    super(), this._optionsService = _optionsService, this._contrastCache = new Class_dr(), this._halfContrastCache = new Class_dr(), this._onChangeColors = this._register(new Class_b()), this.onChangeColors = this._onChangeColors.event, this._colors = {
      foreground: color,
      background: color2,
      cursor: color3,
      cursorAccent: color2,
      selectionForeground: void 0,
      selectionBackgroundTransparent: selectionInactiveBackgroundTransparent,
      selectionBackgroundOpaque: const_X.blend(color2, selectionInactiveBackgroundTransparent),
      selectionInactiveBackgroundTransparent,
      selectionInactiveBackgroundOpaque: const_X.blend(color2, selectionInactiveBackgroundTransparent),
      scrollbarSliderBackground: const_X.opacity(color, .2),
      scrollbarSliderHoverBackground: const_X.opacity(color, .4),
      scrollbarSliderActiveBackground: const_X.opacity(color, .5),
      overviewRulerBorder: color,
      ansi: const_ae.slice(),
      contrastCache: this._contrastCache,
      halfContrastCache: this._halfContrastCache
    }, this._updateRestoreColors(), this._setTheme(this._optionsService.rawOptions.theme), this._register(this._optionsService.onSpecificOptionChange("minimumContrastRatio", () => this._contrastCache.clear())), this._register(this._optionsService.onSpecificOptionChange("theme", () => this._setTheme(this._optionsService.rawOptions.theme)));
  }
  get colors() {
    return this._colors;
  }
  _setTheme(arg = {}) {
    let _colors = this._colors;
    if (_colors.foreground = fn_q(arg.foreground, color), _colors.background = fn_q(arg.background, color2), _colors.cursor = const_X.blend(_colors.background, fn_q(arg.cursor, color3)), _colors.cursorAccent = const_X.blend(_colors.background, fn_q(arg.cursorAccent, color2)), _colors.selectionBackgroundTransparent = fn_q(arg.selectionBackground, selectionInactiveBackgroundTransparent), _colors.selectionBackgroundOpaque = const_X.blend(_colors.background, _colors.selectionBackgroundTransparent), _colors.selectionInactiveBackgroundTransparent = fn_q(arg.selectionInactiveBackground, _colors.selectionBackgroundTransparent), _colors.selectionInactiveBackgroundOpaque = const_X.blend(_colors.background, _colors.selectionInactiveBackgroundTransparent), _colors.selectionForeground = arg.selectionForeground ? fn_q(arg.selectionForeground, const_or) : void 0, _colors.selectionForeground === const_or && (_colors.selectionForeground = void 0), const_X.isOpaque(_colors.selectionBackgroundTransparent) && (_colors.selectionBackgroundTransparent = const_X.opacity(_colors.selectionBackgroundTransparent, .3)), const_X.isOpaque(_colors.selectionInactiveBackgroundTransparent) && (_colors.selectionInactiveBackgroundTransparent = const_X.opacity(_colors.selectionInactiveBackgroundTransparent, .3)), _colors.scrollbarSliderBackground = fn_q(arg.scrollbarSliderBackground, const_X.opacity(_colors.foreground, .2)), _colors.scrollbarSliderHoverBackground = fn_q(arg.scrollbarSliderHoverBackground, const_X.opacity(_colors.foreground, .4)), _colors.scrollbarSliderActiveBackground = fn_q(arg.scrollbarSliderActiveBackground, const_X.opacity(_colors.foreground, .5)), _colors.overviewRulerBorder = fn_q(arg.overviewRulerBorder, color), _colors.ansi = const_ae.slice(), _colors.ansi[0] = fn_q(arg.black, const_ae[0]), _colors.ansi[1] = fn_q(arg.red, const_ae[1]), _colors.ansi[2] = fn_q(arg.green, const_ae[2]), _colors.ansi[3] = fn_q(arg.yellow, const_ae[3]), _colors.ansi[4] = fn_q(arg.blue, const_ae[4]), _colors.ansi[5] = fn_q(arg.magenta, const_ae[5]), _colors.ansi[6] = fn_q(arg.cyan, const_ae[6]), _colors.ansi[7] = fn_q(arg.white, const_ae[7]), _colors.ansi[8] = fn_q(arg.brightBlack, const_ae[8]), _colors.ansi[9] = fn_q(arg.brightRed, const_ae[9]), _colors.ansi[10] = fn_q(arg.brightGreen, const_ae[10]), _colors.ansi[11] = fn_q(arg.brightYellow, const_ae[11]), _colors.ansi[12] = fn_q(arg.brightBlue, const_ae[12]), _colors.ansi[13] = fn_q(arg.brightMagenta, const_ae[13]), _colors.ansi[14] = fn_q(arg.brightCyan, const_ae[14]), _colors.ansi[15] = fn_q(arg.brightWhite, const_ae[15]), arg.extendedAnsi) {
      let value = Math.min(_colors.ansi.length - 16, arg.extendedAnsi.length);
      for (let count = 0; count < value; count++) _colors.ansi[count + 16] = fn_q(arg.extendedAnsi[count], const_ae[count + 16]);
    }
    this._contrastCache.clear(), this._halfContrastCache.clear(), this._updateRestoreColors(), this._onChangeColors.fire(this.colors);
  }
  restoreColor(arg) {
    this._restoreColor(arg), this._onChangeColors.fire(this.colors);
  }
  _restoreColor(arg) {
    if (arg === void 0) {
      for (let count = 0; count < this._restoreColors.ansi.length; ++count) this._colors.ansi[count] = this._restoreColors.ansi[count];
      return;
    }
    switch (arg) {
      case 256:
        this._colors.foreground = this._restoreColors.foreground;
        break;
      case 257:
        this._colors.background = this._restoreColors.background;
        break;
      case 258:
        this._colors.cursor = this._restoreColors.cursor;
        break;
      default:
        this._colors.ansi[arg] = this._restoreColors.ansi[arg];
    }
  }
  modifyColors(arg) {
    arg(this._colors), this._onChangeColors.fire(this.colors);
  }
  _updateRestoreColors() {
    this._restoreColors = {
      foreground: this._colors.foreground,
      background: this._colors.background,
      cursor: this._colors.cursor,
      ansi: this._colors.ansi.slice()
    };
  }
};

Class_us2 = fn_ie([fn_k(0, const_Ee)], Class_us2);

function fn_q(arg, arg2) {
  if (arg !== void 0) try {
    return const_Q.toColor(arg);
  } catch {}
  return arg2;
}

var Class_xl = class {
  constructor(...arg) {
    this._entries = new Map();
    for (let [item, item2] of arg) this.set(item, item2);
  }
  set(arg, arg2) {
    let value = this._entries.get(arg);
    return this._entries.set(arg, arg2), value;
  }
  forEach(arg) {
    for (let [item, item2] of this._entries.entries()) arg(item, item2);
  }
  has(arg) {
    return this._entries.has(arg);
  }
  get(arg) {
    return this._entries.get(arg);
  }
};

var Class_El2 = class {
  constructor() {
    this._services = new Class_xl(), this._services.set(const_ws, this);
  }
  setService(arg, arg2) {
    this._services.set(arg, arg2);
  }
  getService(arg) {
    return this._services.get(arg);
  }
  createInstance(arg, ...arg2) {
    let value = fn_So(arg).sort((value3, value4) => value3.index - value4.index),
      list = [];
    for (let item of value) {
      let value3 = this._services.get(item.id);
      if (!value3) throw new Error(`[createInstance] ${arg.name} depends on UNKNOWN service ${item.id._id}.`);
      list.push(value3);
    }
    let value2 = value.length > 0 ? value[0].index : arg2.length;
    if (arg2.length !== value2) throw new Error(`[createInstance] First service dependency of ${arg.name} at position ${value2 + 1} conflicts with ${arg2.length} static arguments`);
    return new arg(...arg2, ...list);
  }
};

var const_Bl2 = {
  trace: 0,
  debug: 1,
  info: 2,
  warn: 3,
  error: 4,
  off: 5
};

var xtermJsKey = "xterm.js: ";

var Class__s = class extends Class_H {
  constructor(_optionsService) {
    super(), this._optionsService = _optionsService, this._logLevel = 5, this._updateLogLevel(), this._register(this._optionsService.onSpecificOptionChange("logLevel", () => this._updateLogLevel()));
  }
  get logLevel() {
    return this._logLevel;
  }
  _updateLogLevel() {
    this._logLevel = const_Bl2[this._optionsService.rawOptions.logLevel];
  }
  _evalLazyOptionalParams(arg) {
    for (let count = 0; count < arg.length; count++) typeof arg[count] == "function" && (arg[count] = arg[count]());
  }
  _log(arg, arg2, arg3) {
    this._evalLazyOptionalParams(arg3), arg.call(console, (this._optionsService.options.logger ? "" : xtermJsKey) + arg2, ...arg3);
  }
  trace(arg, ...arg2) {
    this._logLevel <= 0 && this._log(this._optionsService.options.logger?.trace.bind(this._optionsService.options.logger) ?? console.log, arg, arg2);
  }
  debug(arg, ...arg2) {
    this._logLevel <= 1 && this._log(this._optionsService.options.logger?.debug.bind(this._optionsService.options.logger) ?? console.log, arg, arg2);
  }
  info(arg, ...arg2) {
    this._logLevel <= 2 && this._log(this._optionsService.options.logger?.info.bind(this._optionsService.options.logger) ?? console.info, arg, arg2);
  }
  warn(arg, ...arg2) {
    this._logLevel <= 3 && this._log(this._optionsService.options.logger?.warn.bind(this._optionsService.options.logger) ?? console.warn, arg, arg2);
  }
  error(arg, ...arg2) {
    this._logLevel <= 4 && this._log(this._optionsService.options.logger?.error.bind(this._optionsService.options.logger) ?? console.error, arg, arg2);
  }
};

Class__s = fn_ie([fn_k(0, const_Ee)], Class__s);

var Class_fr = class extends Class_H {
  constructor(_maxLength) {
    super(), this._maxLength = _maxLength, this.onDeleteEmitter = this._register(new Class_b()), this.onDelete = this.onDeleteEmitter.event, this.onInsertEmitter = this._register(new Class_b()), this.onInsert = this.onInsertEmitter.event, this.onTrimEmitter = this._register(new Class_b()), this.onTrim = this.onTrimEmitter.event, this._array = new Array(this._maxLength), this._startIndex = 0, this._length = 0;
  }
  get maxLength() {
    return this._maxLength;
  }
  set maxLength(_maxLength) {
    if (this._maxLength === _maxLength) return;
    let array2 = new Array(_maxLength);
    for (let count = 0; count < Math.min(_maxLength, this.length); count++) array2[count] = this._array[this._getCyclicIndex(count)];
    this._array = array2, this._maxLength = _maxLength, this._startIndex = 0;
  }
  get length() {
    return this._length;
  }
  set length(_length) {
    if (_length > this._length) for (let _length2 = this._length; _length2 < _length; _length2++) this._array[_length2] = void 0;
    this._length = _length;
  }
  get(arg) {
    return this._array[this._getCyclicIndex(arg)];
  }
  set(arg, arg2) {
    this._array[this._getCyclicIndex(arg)] = arg2;
  }
  push(arg) {
    this._array[this._getCyclicIndex(this._length)] = arg, this._length === this._maxLength ? (this._startIndex = ++this._startIndex % this._maxLength, this.onTrimEmitter.fire(1)) : this._length++;
  }
  recycle() {
    if (this._length !== this._maxLength) throw new Error("Can only recycle when the buffer is full");
    return this._startIndex = ++this._startIndex % this._maxLength, this.onTrimEmitter.fire(1), this._array[this._getCyclicIndex(this._length - 1)];
  }
  get isFull() {
    return this._length === this._maxLength;
  }
  pop() {
    return this._array[this._getCyclicIndex(this._length-- - 1)];
  }
  splice(index, amount, ...arg) {
    if (amount) {
      for (let value = index; value < this._length - amount; value++) this._array[this._getCyclicIndex(value)] = this._array[this._getCyclicIndex(value + amount)];
      this._length -= amount, this.onDeleteEmitter.fire({
        index,
        amount
      });
    }
    for (let value = this._length - 1; value >= index; value--) this._array[this._getCyclicIndex(value + arg.length)] = this._array[this._getCyclicIndex(value)];
    for (let count = 0; count < arg.length; count++) this._array[this._getCyclicIndex(index + count)] = arg[count];
    if (arg.length && this.onInsertEmitter.fire({
      index,
      amount: arg.length
    }), this._length + arg.length > this._maxLength) {
      let _startIndex = this._length + arg.length - this._maxLength;
      this._startIndex += _startIndex, this._length = this._maxLength, this.onTrimEmitter.fire(_startIndex);
    } else this._length += arg.length;
  }
  trimStart(_length) {
    _length > this._length && (_length = this._length), this._startIndex += _length, this._length -= _length, this.onTrimEmitter.fire(_length);
  }
  shiftElements(arg, arg2, arg3) {
    if (!(arg2 <= 0)) {
      if (arg < 0 || arg >= this._length) throw new Error("start argument out of range");
      if (arg + arg3 < 0) throw new Error("Cannot shift elements in list beyond index 0");
      if (arg3 > 0) {
        for (let value = arg2 - 1; value >= 0; value--) this.set(arg + value + arg3, this.get(arg + value));
        let _length = arg + arg2 + arg3 - this._length;
        if (_length > 0) for (this._length += _length; this._length > this._maxLength;) this._length--, this._startIndex++, this.onTrimEmitter.fire(1);
      } else for (let count = 0; count < arg2; count++) this.set(arg + count + arg3, this.get(arg + count));
    }
  }
  _getCyclicIndex(arg) {
    return (this._startIndex + arg) % this._maxLength;
  }
};

var const_N = 3;

var const_re = Object.freeze(new Class_Yt());

var const_si2 = 0;

var const_Ti = 2;

var Class_Wt = class value {
  constructor(length, arg, isWrapped = !1) {
    this.isWrapped = isWrapped, this._combined = {}, this._extendedAttrs = {}, this._data = new Uint32Array(length * const_N);
    let value2 = arg || Class_He.fromCharData([0, const_qr, 1, 0]);
    for (let count = 0; count < length; ++count) this.setCell(count, value2);
    this.length = length;
  }
  get(arg) {
    let value2 = this._data[arg * const_N + 0],
      value3 = value2 & 2097151;
    return [this._data[arg * const_N + 1], value2 & 2097152 ? this._combined[arg] : value3 ? fn_at(value3) : "", value2 >> 22, value2 & 2097152 ? this._combined[arg].charCodeAt(this._combined[arg].length - 1) : value3];
  }
  set(arg, arg2) {
    this._data[arg * const_N + 1] = arg2[0], arg2[1].length > 1 ? (this._combined[arg] = arg2[1], this._data[arg * const_N + 0] = arg | 2097152 | arg2[2] << 22) : this._data[arg * const_N + 0] = arg2[1].charCodeAt(0) | arg2[2] << 22;
  }
  getWidth(arg) {
    return this._data[arg * const_N + 0] >> 22;
  }
  hasWidth(arg) {
    return this._data[arg * const_N + 0] & 12582912;
  }
  getFg(arg) {
    return this._data[arg * const_N + 1];
  }
  getBg(arg) {
    return this._data[arg * const_N + 2];
  }
  hasContent(arg) {
    return this._data[arg * const_N + 0] & 4194303;
  }
  getCodePoint(arg) {
    let value2 = this._data[arg * const_N + 0];
    return value2 & 2097152 ? this._combined[arg].charCodeAt(this._combined[arg].length - 1) : value2 & 2097151;
  }
  isCombined(arg) {
    return this._data[arg * const_N + 0] & 2097152;
  }
  getString(arg) {
    let value2 = this._data[arg * const_N + 0];
    return value2 & 2097152 ? this._combined[arg] : value2 & 2097151 ? fn_at(value2 & 2097151) : "";
  }
  isProtected(arg) {
    return this._data[arg * const_N + 2] & 536870912;
  }
  loadCell(arg, arg2) {
    return const_si2 = arg * const_N, arg2.content = this._data[const_si2 + 0], arg2.fg = this._data[const_si2 + 1], arg2.bg = this._data[const_si2 + 2], arg2.content & 2097152 && (arg2.combinedData = this._combined[arg]), arg2.bg & 268435456 && (arg2.extended = this._extendedAttrs[arg]), arg2;
  }
  setCell(arg, arg2) {
    arg2.content & 2097152 && (this._combined[arg] = arg2.combinedData), arg2.bg & 268435456 && (this._extendedAttrs[arg] = arg2.extended), this._data[arg * const_N + 0] = arg2.content, this._data[arg * const_N + 1] = arg2.fg, this._data[arg * const_N + 2] = arg2.bg;
  }
  setCellFromCodepoint(arg, arg2, arg3, arg4) {
    arg4.bg & 268435456 && (this._extendedAttrs[arg] = arg4.extended), this._data[arg * const_N + 0] = arg2 | arg3 << 22, this._data[arg * const_N + 1] = arg4.fg, this._data[arg * const_N + 2] = arg4.bg;
  }
  addCodepointToCell(arg, arg2, arg3) {
    let value2 = this._data[arg * const_N + 0];
    value2 & 2097152 ? this._combined[arg] += fn_at(arg2) : value2 & 2097151 ? (this._combined[arg] = fn_at(value2 & 2097151) + fn_at(arg2), value2 &= -2097152, value2 |= 2097152) : value2 = arg2 | 1 << 22, arg3 && (value2 &= -12582913, value2 |= arg3 << 22), this._data[arg * const_N + 0] = value2;
  }
  insertCells(length, arg, arg2) {
    if (length %= this.length, length && this.getWidth(length - 1) === 2 && this.setCellFromCodepoint(length - 1, 0, 1, arg2), arg < this.length - length) {
      let value2 = new Class_He();
      for (let value3 = this.length - length - arg - 1; value3 >= 0; --value3) this.setCell(length + arg + value3, this.loadCell(length + value3, value2));
      for (let count = 0; count < arg; ++count) this.setCell(length + count, arg2);
    } else for (let value2 = length; value2 < this.length; ++value2) this.setCell(value2, arg2);
    this.getWidth(this.length - 1) === 2 && this.setCellFromCodepoint(this.length - 1, 0, 1, arg2);
  }
  deleteCells(length, arg, arg2) {
    if (length %= this.length, arg < this.length - length) {
      let value2 = new Class_He();
      for (let count = 0; count < this.length - length - arg; ++count) this.setCell(length + count, this.loadCell(length + arg + count, value2));
      for (let value3 = this.length - arg; value3 < this.length; ++value3) this.setCell(value3, arg2);
    } else for (let value2 = length; value2 < this.length; ++value2) this.setCell(value2, arg2);
    length && this.getWidth(length - 1) === 2 && this.setCellFromCodepoint(length - 1, 0, 1, arg2), this.getWidth(length) === 0 && !this.hasContent(length) && this.setCellFromCodepoint(length, 0, 1, arg2);
  }
  replaceCells(arg, arg2, arg3, arg4 = !1) {
    if (arg4) {
      for (arg && this.getWidth(arg - 1) === 2 && !this.isProtected(arg - 1) && this.setCellFromCodepoint(arg - 1, 0, 1, arg3), arg2 < this.length && this.getWidth(arg2 - 1) === 2 && !this.isProtected(arg2) && this.setCellFromCodepoint(arg2, 0, 1, arg3); arg < arg2 && arg < this.length;) this.isProtected(arg) || this.setCell(arg, arg3), arg++;
      return;
    }
    for (arg && this.getWidth(arg - 1) === 2 && this.setCellFromCodepoint(arg - 1, 0, 1, arg3), arg2 < this.length && this.getWidth(arg2 - 1) === 2 && this.setCellFromCodepoint(arg2, 0, 1, arg3); arg < arg2 && arg < this.length;) this.setCell(arg++, arg3);
  }
  resize(length, arg) {
    if (length === this.length) return this._data.length * 4 * const_Ti < this._data.buffer.byteLength;
    let value2 = length * const_N;
    if (length > this.length) {
      if (this._data.buffer.byteLength >= value2 * 4) this._data = new Uint32Array(this._data.buffer, 0, value2);else {
        let uint32Array = new Uint32Array(value2);
        uint32Array.set(this._data), this._data = uint32Array;
      }
      for (let length2 = this.length; length2 < length; ++length2) this.setCell(length2, arg);
    } else {
      this._data = this._data.subarray(0, value2);
      let value3 = Object.keys(this._combined);
      for (let count = 0; count < value3.length; count++) {
        let value5 = parseInt(value3[count], 10);
        value5 >= length && delete this._combined[value5];
      }
      let value4 = Object.keys(this._extendedAttrs);
      for (let count = 0; count < value4.length; count++) {
        let value5 = parseInt(value4[count], 10);
        value5 >= length && delete this._extendedAttrs[value5];
      }
    }
    return this.length = length, value2 * 4 * const_Ti < this._data.buffer.byteLength;
  }
  cleanupMemory() {
    if (this._data.length * 4 * const_Ti < this._data.buffer.byteLength) {
      let uint32Array = new Uint32Array(this._data.length);
      return uint32Array.set(this._data), this._data = uint32Array, 1;
    }
    return 0;
  }
  fill(arg, arg2 = !1) {
    if (arg2) {
      for (let count = 0; count < this.length; ++count) this.isProtected(count) || this.setCell(count, arg);
      return;
    }
    this._combined = {}, this._extendedAttrs = {};
    for (let count = 0; count < this.length; ++count) this.setCell(count, arg);
  }
  copyFrom(arg) {
    this.length !== arg.length ? this._data = new Uint32Array(arg._data) : this._data.set(arg._data), this.length = arg.length, this._combined = {};
    for (let value2 in arg._combined) this._combined[value2] = arg._combined[value2];
    this._extendedAttrs = {};
    for (let value2 in arg._extendedAttrs) this._extendedAttrs[value2] = arg._extendedAttrs[value2];
    this.isWrapped = arg.isWrapped;
  }
  clone() {
    let value2 = new value(0);
    value2._data = new Uint32Array(this._data), value2.length = this.length;
    for (let value3 in this._combined) value2._combined[value3] = this._combined[value3];
    for (let value3 in this._extendedAttrs) value2._extendedAttrs[value3] = this._extendedAttrs[value3];
    return value2.isWrapped = this.isWrapped, value2;
  }
  getTrimmedLength() {
    for (let value2 = this.length - 1; value2 >= 0; --value2) if (this._data[value2 * const_N + 0] & 4194303) return value2 + (this._data[value2 * const_N + 0] >> 22);
    return 0;
  }
  getNoBgTrimmedLength() {
    for (let value2 = this.length - 1; value2 >= 0; --value2) if (this._data[value2 * const_N + 0] & 4194303 || this._data[value2 * const_N + 2] & 50331648) return value2 + (this._data[value2 * const_N + 0] >> 22);
    return 0;
  }
  copyCellsFrom(arg, arg2, arg3, arg4, arg5) {
    let _data = arg._data;
    if (arg5) for (let value3 = arg4 - 1; value3 >= 0; value3--) {
      for (let count = 0; count < const_N; count++) this._data[(arg3 + value3) * const_N + count] = _data[(arg2 + value3) * const_N + count];
      _data[(arg2 + value3) * const_N + 2] & 268435456 && (this._extendedAttrs[arg3 + value3] = arg._extendedAttrs[arg2 + value3]);
    } else for (let count = 0; count < arg4; count++) {
      for (let count2 = 0; count2 < const_N; count2++) this._data[(arg3 + count) * const_N + count2] = _data[(arg2 + count) * const_N + count2];
      _data[(arg2 + count) * const_N + 2] & 268435456 && (this._extendedAttrs[arg3 + count] = arg._extendedAttrs[arg2 + count]);
    }
    let value2 = Object.keys(arg._combined);
    for (let count = 0; count < value2.length; count++) {
      let value3 = parseInt(value2[count], 10);
      value3 >= arg2 && (this._combined[value3 - arg2 + arg3] = arg._combined[value3]);
    }
  }
  translateToString(arg, arg2, arg3, arg4) {
    arg2 = arg2 ?? 0, arg3 = arg3 ?? this.length, arg && (arg3 = Math.min(arg3, this.getTrimmedLength())), arg4 && (arg4.length = 0);
    let value2 = "";
    for (; arg2 < arg3;) {
      let value3 = this._data[arg2 * const_N + 0],
        value4 = value3 & 2097151,
        value5 = value3 & 2097152 ? this._combined[arg2] : value4 ? fn_at(value4) : const_lt;
      if (value2 += value5, arg4) for (let count = 0; count < value5.length; ++count) arg4.push(arg2);
      arg2 += value3 >> 22 || 1;
    }
    return arg4 && arg4.push(arg2), value2;
  }
};

function fn_Rl2(arg, arg2, arg3, arg4, arg5, arg6) {
  let list = [];
  for (let count = 0; count < arg.length - 1; count++) {
    let value = count,
      value2 = arg.get(++value);
    if (!value2.isWrapped) continue;
    let list2 = [arg.get(count)];
    for (; value < arg.length && value2.isWrapped;) list2.push(value2), value2 = arg.get(++value);
    if (!arg6 && arg4 >= count && arg4 < value) {
      count += list2.length - 1;
      continue;
    }
    let count2 = 0,
      value3 = fn_Vt2(list2, count2, arg2),
      count3 = 1,
      count4 = 0;
    for (; count3 < list2.length;) {
      let value4 = fn_Vt2(list2, count3, arg2),
        value5 = value4 - count4,
        value6 = arg3 - value3,
        value7 = Math.min(value5, value6);
      list2[count2].copyCellsFrom(list2[count3], count4, value3, value7, !1), value3 += value7, value3 === arg3 && (count2++, value3 = 0), count4 += value7, count4 === value4 && (count3++, count4 = 0), value3 === 0 && count2 !== 0 && list2[count2 - 1].getWidth(arg3 - 1) === 2 && (list2[count2].copyCellsFrom(list2[count2 - 1], arg3 - 1, value3++, 1, !1), list2[count2 - 1].setCell(arg3 - 1, arg5));
    }
    list2[count2].replaceCells(value3, arg3, arg5);
    let count5 = 0;
    for (let value4 = list2.length - 1; value4 > 0 && (value4 > count2 || list2[value4].getTrimmedLength() === 0); value4--) count5++;
    count5 > 0 && (list.push(count + list2.length - count5), list.push(count5)), count += list2.length - 1;
  }
  return list;
}

function fn_Ml(arg, arg2) {
  let layout = [],
    count = 0,
    value = arg2[count],
    countRemoved = 0;
  for (let count2 = 0; count2 < arg.length; count2++) if (value === count2) {
    let amount = arg2[++count];
    arg.onDeleteEmitter.fire({
      index: count2 - countRemoved,
      amount
    }), count2 += amount - 1, countRemoved += amount, value = arg2[++count];
  } else layout.push(count2);
  return {
    layout,
    countRemoved
  };
}

function fn_Ll(arg, arg2) {
  let list = [];
  for (let count = 0; count < arg2.length; count++) list.push(arg.get(arg2[count]));
  for (let count = 0; count < list.length; count++) arg.set(count, list[count]);
  arg.length = arg2.length;
}

function fn_Tl2(arg, arg2, arg3) {
  let list = [],
    value = arg.map((item, index) => fn_Vt2(arg, index, arg2)).reduce((total, item) => total + item),
    count = 0,
    count2 = 0,
    count3 = 0;
  for (; count3 < value;) {
    if (value - count3 < arg3) {
      list.push(value - count3);
      break;
    }
    count += arg3;
    let value2 = fn_Vt2(arg, count2, arg2);
    count > value2 && (count -= value2, count2++);
    let value3 = arg[count2].getWidth(count - 1) === 2;
    value3 && count--;
    let value4 = value3 ? arg3 - 1 : arg3;
    list.push(value4), count3 += value4;
  }
  return list;
}

function fn_Vt2(arg, arg2, arg3) {
  if (arg2 === arg.length - 1) return arg[arg2].getTrimmedLength();
  let value = !arg[arg2].hasContent(arg3 - 1) && arg[arg2].getWidth(arg3 - 1) === 1,
    value2 = arg[arg2 + 1].getWidth(0) === 2;
  return value && value2 ? arg3 - 1 : arg3;
}

var Class_Dn = class value {
  constructor(line) {
    this.line = line, this.isDisposed = !1, this._disposables = [], this._id = value._nextId++, this._onDispose = this.register(new Class_b()), this.onDispose = this._onDispose.event;
  }
  get id() {
    return this._id;
  }
  dispose() {
    this.isDisposed || (this.isDisposed = !0, this.line = -1, this._onDispose.fire(), fn_vt(this._disposables), this._disposables.length = 0);
  }
  register(arg) {
    return this._disposables.push(arg), arg;
  }
};

Class_Dn._nextId = 1;

var const_he = {};

var const_ft = const_he.B;

const_he[0] = {
  "`": "\u25C6",
  a: "\u2592",
  b: "\u2409",
  c: "\u240C",
  d: "\u240D",
  e: "\u240A",
  f: "\xB0",
  g: "\xB1",
  h: "\u2424",
  i: "\u240B",
  j: "\u2518",
  k: "\u2510",
  l: "\u250C",
  m: "\u2514",
  n: "\u253C",
  o: "\u23BA",
  p: "\u23BB",
  q: "\u2500",
  r: "\u23BC",
  s: "\u23BD",
  t: "\u251C",
  u: "\u2524",
  v: "\u2534",
  w: "\u252C",
  x: "\u2502",
  y: "\u2264",
  z: "\u2265",
  "{": "\u03C0",
  "|": "\u2260",
  "}": "\xA3",
  "~": "\xB7"
}, const_he.A = {
  "#": "\xA3"
}, const_he.B = void 0, const_he[4] = {
  "#": "\xA3",
  "@": "\xBE",
  "[": "ij",
  "\\": "\xBD",
  "]": "|",
  "{": "\xA8",
  "|": "f",
  "}": "\xBC",
  "~": "\xB4"
}, const_he.C = const_he[5] = {
  "[": "\xC4",
  "\\": "\xD6",
  "]": "\xC5",
  "^": "\xDC",
  "`": "\xE9",
  "{": "\xE4",
  "|": "\xF6",
  "}": "\xE5",
  "~": "\xFC"
}, const_he.R = {
  "#": "\xA3",
  "@": "\xE0",
  "[": "\xB0",
  "\\": "\xE7",
  "]": "\xA7",
  "{": "\xE9",
  "|": "\xF9",
  "}": "\xE8",
  "~": "\xA8"
}, const_he.Q = {
  "@": "\xE0",
  "[": "\xE2",
  "\\": "\xE7",
  "]": "\xEA",
  "^": "\xEE",
  "`": "\xF4",
  "{": "\xE9",
  "|": "\xF9",
  "}": "\xE8",
  "~": "\xFB"
}, const_he.K = {
  "@": "\xA7",
  "[": "\xC4",
  "\\": "\xD6",
  "]": "\xDC",
  "{": "\xE4",
  "|": "\xF6",
  "}": "\xFC",
  "~": "\xDF"
}, const_he.Y = {
  "#": "\xA3",
  "@": "\xA7",
  "[": "\xB0",
  "\\": "\xE7",
  "]": "\xE9",
  "`": "\xF9",
  "{": "\xE0",
  "|": "\xF2",
  "}": "\xE8",
  "~": "\xEC"
}, const_he.E = const_he[6] = {
  "@": "\xC4",
  "[": "\xC6",
  "\\": "\xD8",
  "]": "\xC5",
  "^": "\xDC",
  "`": "\xE4",
  "{": "\xE6",
  "|": "\xF8",
  "}": "\xE5",
  "~": "\xFC"
}, const_he.Z = {
  "#": "\xA3",
  "@": "\xA7",
  "[": "\xA1",
  "\\": "\xD1",
  "]": "\xBF",
  "{": "\xB0",
  "|": "\xF1",
  "}": "\xE7"
}, const_he.H = const_he[7] = {
  "@": "\xC9",
  "[": "\xC4",
  "\\": "\xD6",
  "]": "\xC5",
  "^": "\xDC",
  "`": "\xE9",
  "{": "\xE4",
  "|": "\xF6",
  "}": "\xE5",
  "~": "\xFC"
}, const_he["="] = {
  "#": "\xF9",
  "@": "\xE0",
  "[": "\xE9",
  "\\": "\xE7",
  "]": "\xEA",
  "^": "\xEE",
  _: "\xE8",
  "`": "\xF4",
  "{": "\xE4",
  "|": "\xF6",
  "}": "\xFC",
  "~": "\xFB"
};

var const_pr = 4294967295;

var Class_gr = class {
  constructor(_hasScrollback, _optionsService, _bufferService) {
    this._hasScrollback = _hasScrollback, this._optionsService = _optionsService, this._bufferService = _bufferService, this.ydisp = 0, this.ybase = 0, this.y = 0, this.x = 0, this.tabs = {}, this.savedY = 0, this.savedX = 0, this.savedCurAttrData = const_re.clone(), this.savedCharset = const_ft, this.markers = [], this._nullCell = Class_He.fromCharData([0, const_qr, 1, 0]), this._whitespaceCell = Class_He.fromCharData([0, const_lt, 1, 32]), this._isClearing = !1, this._memoryCleanupQueue = new const_gi2(), this._memoryCleanupPosition = 0, this._cols = this._bufferService.cols, this._rows = this._bufferService.rows, this.lines = new Class_fr(this._getCorrectBufferLength(this._rows)), this.scrollTop = 0, this.scrollBottom = this._rows - 1, this.setupTabStops();
  }
  getNullCell(arg) {
    return arg ? (this._nullCell.fg = arg.fg, this._nullCell.bg = arg.bg, this._nullCell.extended = arg.extended) : (this._nullCell.fg = 0, this._nullCell.bg = 0, this._nullCell.extended = new Class_ui()), this._nullCell;
  }
  getWhitespaceCell(arg) {
    return arg ? (this._whitespaceCell.fg = arg.fg, this._whitespaceCell.bg = arg.bg, this._whitespaceCell.extended = arg.extended) : (this._whitespaceCell.fg = 0, this._whitespaceCell.bg = 0, this._whitespaceCell.extended = new Class_ui()), this._whitespaceCell;
  }
  getBlankLine(arg, arg2) {
    return new Class_Wt(this._bufferService.cols, this.getNullCell(arg), arg2);
  }
  get hasScrollback() {
    return this._hasScrollback && this.lines.maxLength > this._rows;
  }
  get isCursorInViewport() {
    let value = this.ybase + this.y - this.ydisp;
    return value >= 0 && value < this._rows;
  }
  _getCorrectBufferLength(arg) {
    if (!this._hasScrollback) return arg;
    let value = arg + this._optionsService.rawOptions.scrollback;
    return value > const_pr ? const_pr : value;
  }
  fillViewportRows(arg) {
    if (this.lines.length === 0) {
      arg === void 0 && (arg = const_re);
      let _rows = this._rows;
      for (; _rows--;) this.lines.push(this.getBlankLine(arg));
    }
  }
  clear() {
    this.ydisp = 0, this.ybase = 0, this.y = 0, this.x = 0, this.lines = new Class_fr(this._getCorrectBufferLength(this._rows)), this.scrollTop = 0, this.scrollBottom = this._rows - 1, this.setupTabStops();
  }
  resize(_cols, _rows) {
    let nullCell = this.getNullCell(const_re),
      count = 0,
      maxLength = this._getCorrectBufferLength(_rows);
    if (maxLength > this.lines.maxLength && (this.lines.maxLength = maxLength), this.lines.length > 0) {
      if (this._cols < _cols) for (let count3 = 0; count3 < this.lines.length; count3++) count += +this.lines.get(count3).resize(_cols, nullCell);
      let count2 = 0;
      if (this._rows < _rows) for (let _rows2 = this._rows; _rows2 < _rows; _rows2++) this.lines.length < _rows + this.ybase && (this._optionsService.rawOptions.windowsMode || this._optionsService.rawOptions.windowsPty.backend !== void 0 || this._optionsService.rawOptions.windowsPty.buildNumber !== void 0 ? this.lines.push(new Class_Wt(_cols, nullCell)) : this.ybase > 0 && this.lines.length <= this.ybase + this.y + count2 + 1 ? (this.ybase--, count2++, this.ydisp > 0 && this.ydisp--) : this.lines.push(new Class_Wt(_cols, nullCell)));else for (let _rows2 = this._rows; _rows2 > _rows; _rows2--) this.lines.length > _rows + this.ybase && (this.lines.length > this.ybase + this.y + 1 ? this.lines.pop() : (this.ybase++, this.ydisp++));
      if (maxLength < this.lines.maxLength) {
        let value = this.lines.length - maxLength;
        value > 0 && (this.lines.trimStart(value), this.ybase = Math.max(this.ybase - value, 0), this.ydisp = Math.max(this.ydisp - value, 0), this.savedY = Math.max(this.savedY - value, 0)), this.lines.maxLength = maxLength;
      }
      this.x = Math.min(this.x, _cols - 1), this.y = Math.min(this.y, _rows - 1), count2 && (this.y += count2), this.savedX = Math.min(this.savedX, _cols - 1), this.scrollTop = 0;
    }
    if (this.scrollBottom = _rows - 1, this._isReflowEnabled && (this._reflow(_cols, _rows), this._cols > _cols)) for (let count2 = 0; count2 < this.lines.length; count2++) count += +this.lines.get(count2).resize(_cols, nullCell);
    this._cols = _cols, this._rows = _rows, this._memoryCleanupQueue.clear(), count > .1 * this.lines.length && (this._memoryCleanupPosition = 0, this._memoryCleanupQueue.enqueue(() => this._batchedMemoryCleanup()));
  }
  _batchedMemoryCleanup() {
    let value = !0;
    this._memoryCleanupPosition >= this.lines.length && (this._memoryCleanupPosition = 0, value = !1);
    let count = 0;
    for (; this._memoryCleanupPosition < this.lines.length;) if (count += this.lines.get(this._memoryCleanupPosition++).cleanupMemory(), count > 100) return !0;
    return value;
  }
  get _isReflowEnabled() {
    let windowsPty = this._optionsService.rawOptions.windowsPty;
    return windowsPty && windowsPty.buildNumber ? this._hasScrollback && windowsPty.backend === "conpty" && windowsPty.buildNumber >= 21376 : this._hasScrollback && !this._optionsService.rawOptions.windowsMode;
  }
  _reflow(arg, arg2) {
    this._cols !== arg && (arg > this._cols ? this._reflowLarger(arg, arg2) : this._reflowSmaller(arg, arg2));
  }
  _reflowLarger(arg, arg2) {
    let reflowCursorLine = this._optionsService.rawOptions.reflowCursorLine,
      value = fn_Rl2(this.lines, this._cols, arg, this.ybase + this.y, this.getNullCell(const_re), reflowCursorLine);
    if (value.length > 0) {
      let value2 = fn_Ml(this.lines, value);
      fn_Ll(this.lines, value2.layout), this._reflowLargerAdjustViewport(arg, arg2, value2.countRemoved);
    }
  }
  _reflowLargerAdjustViewport(arg, arg2, arg3) {
    let nullCell = this.getNullCell(const_re),
      value = arg3;
    for (; value-- > 0;) this.ybase === 0 ? (this.y > 0 && this.y--, this.lines.length < arg2 && this.lines.push(new Class_Wt(arg, nullCell))) : (this.ydisp === this.ybase && this.ydisp--, this.ybase--);
    this.savedY = Math.max(this.savedY - arg3, 0);
  }
  _reflowSmaller(arg, arg2) {
    let reflowCursorLine = this._optionsService.rawOptions.reflowCursorLine,
      nullCell = this.getNullCell(const_re),
      list = [],
      length = 0;
    for (let value = this.lines.length - 1; value >= 0; value--) {
      let value2 = this.lines.get(value);
      if (!value2 || !value2.isWrapped && value2.getTrimmedLength() <= arg) continue;
      let list2 = [value2];
      for (; value2.isWrapped && value > 0;) value2 = this.lines.get(--value), list2.unshift(value2);
      if (!reflowCursorLine) {
        let value11 = this.ybase + this.y;
        if (value11 >= value && value11 < value + list2.length) continue;
      }
      let trimmedLength = list2[list2.length - 1].getTrimmedLength(),
        value3 = fn_Tl2(list2, this._cols, arg),
        value4 = value3.length - list2.length,
        value5;
      this.ybase === 0 && this.y !== this.lines.length - 1 ? value5 = Math.max(0, this.y - this.lines.maxLength + value4) : value5 = Math.max(0, this.lines.length - this.lines.maxLength + value4);
      let newLines = [];
      for (let count = 0; count < value4; count++) {
        let blankLine = this.getBlankLine(const_re, !0);
        newLines.push(blankLine);
      }
      newLines.length > 0 && (list.push({
        start: value + list2.length + length,
        newLines
      }), length += newLines.length), list2.push(...newLines);
      let value6 = value3.length - 1,
        value7 = value3[value6];
      value7 === 0 && (value6--, value7 = value3[value6]);
      let value8 = list2.length - value4 - 1,
        value9 = trimmedLength;
      for (; value8 >= 0;) {
        let value11 = Math.min(value9, value7);
        if (list2[value6] === void 0) break;
        if (list2[value6].copyCellsFrom(list2[value8], value9 - value11, value7 - value11, value11, !0), value7 -= value11, value7 === 0 && (value6--, value7 = value3[value6]), value9 -= value11, value9 === 0) {
          value8--;
          let value12 = Math.max(value8, 0);
          value9 = fn_Vt2(list2, value12, this._cols);
        }
      }
      for (let count = 0; count < list2.length; count++) value3[count] < arg && list2[count].setCell(value3[count], nullCell);
      let value10 = value4 - value5;
      for (; value10-- > 0;) this.ybase === 0 ? this.y < arg2 - 1 ? (this.y++, this.lines.pop()) : (this.ybase++, this.ydisp++) : this.ybase < Math.min(this.lines.maxLength, this.lines.length + length) - arg2 && (this.ybase === this.ydisp && this.ydisp++, this.ybase++);
      this.savedY = Math.min(this.savedY + value4, this.ybase + arg2 - 1);
    }
    if (list.length > 0) {
      let list2 = [],
        list3 = [];
      for (let count2 = 0; count2 < this.lines.length; count2++) list3.push(this.lines.get(count2));
      let length2 = this.lines.length,
        value = length2 - 1,
        count = 0,
        value2 = list[count];
      this.lines.length = Math.min(this.lines.maxLength, this.lines.length + length);
      let length3 = 0;
      for (let value4 = Math.min(this.lines.maxLength - 1, length2 + length - 1); value4 >= 0; value4--) if (value2 && value2.start > value + length3) {
        for (let value5 = value2.newLines.length - 1; value5 >= 0; value5--) this.lines.set(value4--, value2.newLines[value5]);
        value4++, list2.push({
          index: value + 1,
          amount: value2.newLines.length
        }), length3 += value2.newLines.length, value2 = list[++count];
      } else this.lines.set(value4, list3[value--]);
      let amount = 0;
      for (let value4 = list2.length - 1; value4 >= 0; value4--) list2[value4].index += amount, this.lines.onInsertEmitter.fire(list2[value4]), amount += list2[value4].amount;
      let value3 = Math.max(0, length2 + length - this.lines.maxLength);
      value3 > 0 && this.lines.onTrimEmitter.fire(value3);
    }
  }
  translateBufferLineToString(arg, arg2, arg3 = 0, arg4) {
    let value = this.lines.get(arg);
    return value ? value.translateToString(arg2, arg3, arg4) : "";
  }
  getWrappedRangeForLine(arg) {
    let first = arg,
      last = arg;
    for (; first > 0 && this.lines.get(first).isWrapped;) first--;
    for (; last + 1 < this.lines.length && this.lines.get(last + 1).isWrapped;) last++;
    return {
      first,
      last
    };
  }
  setupTabStops(tabStopWidth) {
    for (tabStopWidth != null ? this.tabs[tabStopWidth] || (tabStopWidth = this.prevStop(tabStopWidth)) : (this.tabs = {}, tabStopWidth = 0); tabStopWidth < this._cols; tabStopWidth += this._optionsService.rawOptions.tabStopWidth) this.tabs[tabStopWidth] = !0;
  }
  prevStop(arg) {
    for (arg == null && (arg = this.x); !this.tabs[--arg] && arg > 0;);
    return arg >= this._cols ? this._cols - 1 : arg < 0 ? 0 : arg;
  }
  nextStop(arg) {
    for (arg == null && (arg = this.x); !this.tabs[++arg] && arg < this._cols;);
    return arg >= this._cols ? this._cols - 1 : arg < 0 ? 0 : arg;
  }
  clearMarkers(arg) {
    this._isClearing = !0;
    for (let count = 0; count < this.markers.length; count++) this.markers[count].line === arg && (this.markers[count].dispose(), this.markers.splice(count--, 1));
    this._isClearing = !1;
  }
  clearAllMarkers() {
    this._isClearing = !0;
    for (let count = 0; count < this.markers.length; count++) this.markers[count].dispose();
    this.markers.length = 0, this._isClearing = !1;
  }
  addMarker(arg) {
    let value = new Class_Dn(arg);
    return this.markers.push(value), value.register(this.lines.onTrim(line => {
      value.line -= line, value.line < 0 && value.dispose();
    })), value.register(this.lines.onInsert(arg2 => {
      value.line >= arg2.index && (value.line += arg2.amount);
    })), value.register(this.lines.onDelete(arg2 => {
      value.line >= arg2.index && value.line < arg2.index + arg2.amount && value.dispose(), value.line > arg2.index && (value.line -= arg2.amount);
    })), value.register(value.onDispose(() => this._removeMarker(value))), value;
  }
  _removeMarker(arg) {
    this._isClearing || this.markers.splice(this.markers.indexOf(arg), 1);
  }
};

var Class_Al2 = class extends Class_H {
  constructor(_optionsService, _bufferService) {
    super(), this._optionsService = _optionsService, this._bufferService = _bufferService, this._onBufferActivate = this._register(new Class_b()), this.onBufferActivate = this._onBufferActivate.event, this.reset(), this._register(this._optionsService.onSpecificOptionChange("scrollback", () => this.resize(this._bufferService.cols, this._bufferService.rows))), this._register(this._optionsService.onSpecificOptionChange("tabStopWidth", () => this.setupTabStops()));
  }
  reset() {
    this._normal = new Class_gr(!0, this._optionsService, this._bufferService), this._normal.fillViewportRows(), this._alt = new Class_gr(!1, this._optionsService, this._bufferService), this._activeBuffer = this._normal, this._onBufferActivate.fire({
      activeBuffer: this._normal,
      inactiveBuffer: this._alt
    }), this.setupTabStops();
  }
  get alt() {
    return this._alt;
  }
  get active() {
    return this._activeBuffer;
  }
  get normal() {
    return this._normal;
  }
  activateNormalBuffer() {
    this._activeBuffer !== this._normal && (this._normal.x = this._alt.x, this._normal.y = this._alt.y, this._alt.clearAllMarkers(), this._alt.clear(), this._activeBuffer = this._normal, this._onBufferActivate.fire({
      activeBuffer: this._normal,
      inactiveBuffer: this._alt
    }));
  }
  activateAltBuffer(arg) {
    this._activeBuffer !== this._alt && (this._alt.fillViewportRows(arg), this._alt.x = this._normal.x, this._alt.y = this._normal.y, this._activeBuffer = this._alt, this._onBufferActivate.fire({
      activeBuffer: this._alt,
      inactiveBuffer: this._normal
    }));
  }
  resize(arg, arg2) {
    this._normal.resize(arg, arg2), this._alt.resize(arg, arg2), this.setupTabStops(arg);
  }
  setupTabStops(arg) {
    this._normal.setupTabStops(arg), this._alt.setupTabStops(arg);
  }
};

var const_Mn = 2;

var const_Ln = 1;

var Class_fs = class extends Class_H {
  constructor(arg) {
    super(), this.isUserScrolling = !1, this._onResize = this._register(new Class_b()), this.onResize = this._onResize.event, this._onScroll = this._register(new Class_b()), this.onScroll = this._onScroll.event, this.cols = Math.max(arg.rawOptions.cols || 0, const_Mn), this.rows = Math.max(arg.rawOptions.rows || 0, const_Ln), this.buffers = this._register(new Class_Al2(arg, this)), this._register(this.buffers.onBufferActivate(arg2 => {
      this._onScroll.fire(arg2.activeBuffer.ydisp);
    }));
  }
  get buffer() {
    return this.buffers.active;
  }
  resize(cols, rows) {
    let colsChanged = this.cols !== cols,
      rowsChanged = this.rows !== rows;
    this.cols = cols, this.rows = rows, this.buffers.resize(cols, rows), this._onResize.fire({
      cols,
      rows,
      colsChanged,
      rowsChanged
    });
  }
  reset() {
    this.buffers.reset(), this.isUserScrolling = !1;
  }
  scroll(arg, isWrapped = !1) {
    let buffer = this.buffer,
      _cachedBlankLine;
    _cachedBlankLine = this._cachedBlankLine, (!_cachedBlankLine || _cachedBlankLine.length !== this.cols || _cachedBlankLine.getFg(0) !== arg.fg || _cachedBlankLine.getBg(0) !== arg.bg) && (_cachedBlankLine = buffer.getBlankLine(arg, isWrapped), this._cachedBlankLine = _cachedBlankLine), _cachedBlankLine.isWrapped = isWrapped;
    let value = buffer.ybase + buffer.scrollTop,
      value2 = buffer.ybase + buffer.scrollBottom;
    if (buffer.scrollTop === 0) {
      let isFull = buffer.lines.isFull;
      value2 === buffer.lines.length - 1 ? isFull ? buffer.lines.recycle().copyFrom(_cachedBlankLine) : buffer.lines.push(_cachedBlankLine.clone()) : buffer.lines.splice(value2 + 1, 0, _cachedBlankLine.clone()), isFull ? this.isUserScrolling && (buffer.ydisp = Math.max(buffer.ydisp - 1, 0)) : (buffer.ybase++, this.isUserScrolling || buffer.ydisp++);
    } else {
      let value3 = value2 - value + 1;
      buffer.lines.shiftElements(value + 1, value3 - 1, -1), buffer.lines.set(value2, _cachedBlankLine.clone());
    }
    this.isUserScrolling || (buffer.ydisp = buffer.ybase), this._onScroll.fire(buffer.ydisp);
  }
  scrollLines(arg, arg2) {
    let buffer = this.buffer;
    if (arg < 0) {
      if (buffer.ydisp === 0) return;
      this.isUserScrolling = !0;
    } else arg + buffer.ydisp >= buffer.ybase && (this.isUserScrolling = !1);
    let ydisp = buffer.ydisp;
    buffer.ydisp = Math.max(Math.min(buffer.ydisp + arg, buffer.ybase), 0), ydisp !== buffer.ydisp && (arg2 || this._onScroll.fire(buffer.ydisp));
  }
};

Class_fs = fn_ie([fn_k(0, const_Ee)], Class_fs);

var const_yt = {
  cols: 80,
  rows: 24,
  cursorBlink: !1,
  cursorStyle: "block",
  cursorWidth: 1,
  cursorInactiveStyle: "outline",
  customGlyphs: !0,
  drawBoldTextInBrightColors: !0,
  documentOverride: null,
  fastScrollModifier: "alt",
  fastScrollSensitivity: 5,
  fontFamily: "monospace",
  fontSize: 15,
  fontWeight: "normal",
  fontWeightBold: "bold",
  ignoreBracketedPasteMode: !1,
  lineHeight: 1,
  letterSpacing: 0,
  linkHandler: null,
  logLevel: "info",
  logger: null,
  scrollback: 1e3,
  scrollOnEraseInDisplay: !1,
  scrollOnUserInput: !0,
  scrollSensitivity: 1,
  screenReaderMode: !1,
  smoothScrollDuration: 0,
  macOptionIsMeta: !1,
  macOptionClickForcesSelection: !1,
  minimumContrastRatio: 1,
  disableStdin: !1,
  allowProposedApi: !1,
  allowTransparency: !1,
  tabStopWidth: 8,
  theme: {},
  reflowCursorLine: !1,
  rescaleOverlappingGlyphs: !1,
  rightClickSelectsWord,
  windowOptions: {},
  windowsMode: !1,
  windowsPty: {},
  wordSeparator: " ()[]{}',\"`",
  altClickMovesCursor: !0,
  convertEol: !1,
  termName: "xterm",
  cancelEvents: !1,
  overviewRuler: {}
};

var const_Il = ["normal", "bold", "100", "200", "300", "400", "500", "600", "700", "800", "900"];

var Class_Ol = class extends Class_H {
  constructor(arg) {
    super(), this._onOptionChange = this._register(new Class_b()), this.onOptionChange = this._onOptionChange.event;
    let rawOptions = {
      ...const_yt
    };
    for (let value in arg) if (value in rawOptions) try {
      let value2 = arg[value];
      rawOptions[value] = this._sanitizeAndValidateOption(value, value2);
    } catch (error) {
      console.error(error);
    }
    this.rawOptions = rawOptions, this.options = {
      ...rawOptions
    }, this._setupOptions(), this._register(fn_G(() => {
      this.rawOptions.linkHandler = null, this.rawOptions.documentOverride = null;
    }));
  }
  onSpecificOptionChange(arg, arg2) {
    return this.onOptionChange(arg3 => {
      arg3 === arg && arg2(this.rawOptions[arg]);
    });
  }
  onMultipleOptionChange(arg, arg2) {
    return this.onOptionChange(arg3 => {
      arg.indexOf(arg3) !== -1 && arg2();
    });
  }
  _setupOptions() {
    let fn = arg => {
        if (!(arg in const_yt)) throw new Error(`No option with key "${arg}"`);
        return this.rawOptions[arg];
      },
      fn2 = (arg, arg2) => {
        if (!(arg in const_yt)) throw new Error(`No option with key "${arg}"`);
        arg2 = this._sanitizeAndValidateOption(arg, arg2), this.rawOptions[arg] !== arg2 && (this.rawOptions[arg] = arg2, this._onOptionChange.fire(arg));
      };
    for (let value in this.rawOptions) {
      let value2 = {
        get: fn.bind(this, value),
        set: fn2.bind(this, value)
      };
      Object.defineProperty(this.options, value, value2);
    }
  }
  _sanitizeAndValidateOption(arg, arg2) {
    switch (arg) {
      case "cursorStyle":
        if (arg2 || (arg2 = const_yt[arg]), !fn_Nl(arg2)) throw new Error(`"${arg2}" is not a valid value for ${arg}`);
        break;
      case "wordSeparator":
        arg2 || (arg2 = const_yt[arg]);
        break;
      case "fontWeight":
      case "fontWeightBold":
        if (typeof arg2 == "number" && 1 <= arg2 && arg2 <= 1e3) break;
        arg2 = const_Il.includes(arg2) ? arg2 : const_yt[arg];
        break;
      case "cursorWidth":
        arg2 = Math.floor(arg2);
      case "lineHeight":
      case "tabStopWidth":
        if (arg2 < 1) throw new Error(`${arg} cannot be less than 1, value: ${arg2}`);
        break;
      case "minimumContrastRatio":
        arg2 = Math.max(1, Math.min(21, Math.round(arg2 * 10) / 10));
        break;
      case "scrollback":
        if (arg2 = Math.min(arg2, 4294967295), arg2 < 0) throw new Error(`${arg} cannot be less than 0, value: ${arg2}`);
        break;
      case "fastScrollSensitivity":
      case "scrollSensitivity":
        if (arg2 <= 0) throw new Error(`${arg} cannot be less than or equal to 0, value: ${arg2}`);
        break;
      case "rows":
      case "cols":
        if (!arg2 && arg2 !== 0) throw new Error(`${arg} must be numeric, value: ${arg2}`);
        break;
      case "windowsPty":
        arg2 = arg2 ?? {};
        break;
    }
    return arg2;
  }
};

function fn_Nl(arg) {
  return arg === "block" || arg === "underline" || arg === "bar";
}

function fn_Ft(arg, arg2 = 5) {
  if (typeof arg != "object") return arg;
  let value = Array.isArray(arg) ? [] : {};
  for (let value2 in arg) value[value2] = arg2 <= 1 ? arg[value2] : arg[value2] && fn_Ft(arg[value2], arg2 - 1);
  return value;
}

var const_vr = Object.freeze({
  insertMode: !1
});

var const_mr = Object.freeze({
  applicationCursorKeys: !1,
  applicationKeypad: !1,
  bracketedPasteMode: !1,
  cursorBlink: void 0,
  cursorStyle: void 0,
  origin: !1,
  reverseWraparound: !1,
  sendFocus: !1,
  synchronizedOutput: !1,
  wraparound: !0
});

var Class_ps = class extends Class_H {
  constructor(_bufferService, _logService, _optionsService) {
    super(), this._bufferService = _bufferService, this._logService = _logService, this._optionsService = _optionsService, this.isCursorInitialized = !1, this.isCursorHidden = !1, this._onData = this._register(new Class_b()), this.onData = this._onData.event, this._onUserInput = this._register(new Class_b()), this.onUserInput = this._onUserInput.event, this._onBinary = this._register(new Class_b()), this.onBinary = this._onBinary.event, this._onRequestScrollToBottom = this._register(new Class_b()), this.onRequestScrollToBottom = this._onRequestScrollToBottom.event, this.modes = fn_Ft(const_vr), this.decPrivateModes = fn_Ft(const_mr);
  }
  reset() {
    this.modes = fn_Ft(const_vr), this.decPrivateModes = fn_Ft(const_mr);
  }
  triggerDataEvent(arg, arg2 = !1) {
    if (this._optionsService.rawOptions.disableStdin) return;
    let buffer = this._bufferService.buffer;
    arg2 && this._optionsService.rawOptions.scrollOnUserInput && buffer.ybase !== buffer.ydisp && this._onRequestScrollToBottom.fire(), arg2 && this._onUserInput.fire(), this._logService.debug(`sending data "${arg}"`), this._logService.trace("sending data (codes)", () => arg.split("").map(item => item.charCodeAt(0))), this._onData.fire(arg);
  }
  triggerBinaryEvent(arg) {
    this._optionsService.rawOptions.disableStdin || (this._logService.debug(`sending binary "${arg}"`), this._logService.trace("sending binary (codes)", () => arg.split("").map(item => item.charCodeAt(0))), this._onBinary.fire(arg));
  }
};

Class_ps = fn_ie([fn_k(0, const_xe), fn_k(1, const_Gr), fn_k(2, const_Ee)], Class_ps);

var const_Sr = {
  NONE: {
    events: 0,
    restrict: () => !1
  },
  X10: {
    events: 1,
    restrict: arg => arg.button === 4 || arg.action !== 1 ? !1 : (arg.ctrl = !1, arg.alt = !1, arg.shift = !1, !0)
  },
  VT200: {
    events: 19,
    restrict: arg => arg.action !== 32
  },
  DRAG: {
    events: 23,
    restrict: arg => !(arg.action === 32 && arg.button === 3)
  },
  ANY: {
    events: 31,
    restrict: arg => !0
  }
};

function fn_Pi(arg, arg2) {
  let action = (arg.ctrl ? 16 : 0) | (arg.shift ? 4 : 0) | (arg.alt ? 8 : 0);
  return arg.button === 4 ? (action |= 64, action |= arg.action) : (action |= arg.button & 3, arg.button & 4 && (action |= 64), arg.button & 8 && (action |= 128), arg.action === 32 ? action |= 32 : arg.action === 0 && !arg2 && (action |= 3)), action;
}

var fromCharCode = String.fromCharCode;

var const_br = {
  DEFAULT: arg => {
    let list = [fn_Pi(arg, !1) + 32, arg.col + 32, arg.row + 32];
    return list[0] > 255 || list[1] > 255 || list[2] > 255 ? "" : `\x1B[M${fromCharCode(list[0])}${fromCharCode(list[1])}${fromCharCode(list[2])}`;
  },
  SGR: arg => {
    let value = arg.action === 0 && arg.button !== 4 ? "m" : "M";
    return `\x1B[<${fn_Pi(arg, !0)};${arg.col};${arg.row}${value}`;
  },
  SGR_PIXELS: arg => {
    let value = arg.action === 0 && arg.button !== 4 ? "m" : "M";
    return `\x1B[<${fn_Pi(arg, !0)};${arg.x};${arg.y}${value}`;
  }
};

var Class_gs2 = class extends Class_H {
  constructor(_bufferService, _coreService, _optionsService) {
    super(), this._bufferService = _bufferService, this._coreService = _coreService, this._optionsService = _optionsService, this._protocols = {}, this._encodings = {}, this._activeProtocol = "", this._activeEncoding = "", this._lastEvent = null, this._wheelPartialScroll = 0, this._onProtocolChange = this._register(new Class_b()), this.onProtocolChange = this._onProtocolChange.event;
    for (let item of Object.keys(const_Sr)) this.addProtocol(item, const_Sr[item]);
    for (let item of Object.keys(const_br)) this.addEncoding(item, const_br[item]);
    this.reset();
  }
  addProtocol(arg, arg2) {
    this._protocols[arg] = arg2;
  }
  addEncoding(arg, arg2) {
    this._encodings[arg] = arg2;
  }
  get activeProtocol() {
    return this._activeProtocol;
  }
  get areMouseEventsActive() {
    return this._protocols[this._activeProtocol].events !== 0;
  }
  set activeProtocol(_activeProtocol) {
    if (!this._protocols[_activeProtocol]) throw new Error(`unknown protocol "${_activeProtocol}"`);
    this._activeProtocol = _activeProtocol, this._onProtocolChange.fire(this._protocols[_activeProtocol].events);
  }
  get activeEncoding() {
    return this._activeEncoding;
  }
  set activeEncoding(_activeEncoding) {
    if (!this._encodings[_activeEncoding]) throw new Error(`unknown encoding "${_activeEncoding}"`);
    this._activeEncoding = _activeEncoding;
  }
  reset() {
    this.activeProtocol = "NONE", this.activeEncoding = "DEFAULT", this._lastEvent = null, this._wheelPartialScroll = 0;
  }
  consumeWheelEvent(arg, arg2, arg3) {
    if (arg.deltaY === 0 || arg.shiftKey || arg2 === void 0 || arg3 === void 0) return 0;
    let value = arg2 / arg3,
      _wheelPartialScroll = this._applyScrollModifier(arg.deltaY, arg);
    return arg.deltaMode === WheelEvent.DOM_DELTA_PIXEL ? (_wheelPartialScroll /= value + 0, Math.abs(arg.deltaY) < 50 && (_wheelPartialScroll *= .3), this._wheelPartialScroll += _wheelPartialScroll, _wheelPartialScroll = Math.floor(Math.abs(this._wheelPartialScroll)) * (this._wheelPartialScroll > 0 ? 1 : -1), this._wheelPartialScroll %= 1) : arg.deltaMode === WheelEvent.DOM_DELTA_PAGE && (_wheelPartialScroll *= this._bufferService.rows), _wheelPartialScroll;
  }
  _applyScrollModifier(arg, arg2) {
    return arg2.altKey || arg2.ctrlKey || arg2.shiftKey ? arg * this._optionsService.rawOptions.fastScrollSensitivity * this._optionsService.rawOptions.scrollSensitivity : arg * this._optionsService.rawOptions.scrollSensitivity;
  }
  triggerMouseEvent(_lastEvent) {
    if (_lastEvent.col < 0 || _lastEvent.col >= this._bufferService.cols || _lastEvent.row < 0 || _lastEvent.row >= this._bufferService.rows || _lastEvent.button === 4 && _lastEvent.action === 32 || _lastEvent.button === 3 && _lastEvent.action !== 32 || _lastEvent.button !== 4 && (_lastEvent.action === 2 || _lastEvent.action === 3) || (_lastEvent.col++, _lastEvent.row++, _lastEvent.action === 32 && this._lastEvent && this._equalEvents(this._lastEvent, _lastEvent, this._activeEncoding === "SGR_PIXELS")) || !this._protocols[this._activeProtocol].restrict(_lastEvent)) return !1;
    let value = this._encodings[this._activeEncoding](_lastEvent);
    return value && (this._activeEncoding === "DEFAULT" ? this._coreService.triggerBinaryEvent(value) : this._coreService.triggerDataEvent(value, !0)), this._lastEvent = _lastEvent, !0;
  }
  explainEvents(arg) {
    return {
      down: !!(arg & 1),
      up: !!(arg & 2),
      drag: !!(arg & 4),
      move: !!(arg & 8),
      wheel: !!(arg & 16)
    };
  }
  _equalEvents(arg, arg2, arg3) {
    if (arg3) {
      if (arg.x !== arg2.x || arg.y !== arg2.y) return !1;
    } else if (arg.col !== arg2.col || arg.row !== arg2.row) return !1;
    return !(arg.button !== arg2.button || arg.action !== arg2.action || arg.ctrl !== arg2.ctrl || arg.alt !== arg2.alt || arg.shift !== arg2.shift);
  }
};

Class_gs2 = fn_ie([fn_k(0, const_xe), fn_k(1, const_St), fn_k(2, const_Ee)], Class_gs2);

var const_Ii = [[768, 879], [1155, 1158], [1160, 1161], [1425, 1469], [1471, 1471], [1473, 1474], [1476, 1477], [1479, 1479], [1536, 1539], [1552, 1557], [1611, 1630], [1648, 1648], [1750, 1764], [1767, 1768], [1770, 1773], [1807, 1807], [1809, 1809], [1840, 1866], [1958, 1968], [2027, 2035], [2305, 2306], [2364, 2364], [2369, 2376], [2381, 2381], [2385, 2388], [2402, 2403], [2433, 2433], [2492, 2492], [2497, 2500], [2509, 2509], [2530, 2531], [2561, 2562], [2620, 2620], [2625, 2626], [2631, 2632], [2635, 2637], [2672, 2673], [2689, 2690], [2748, 2748], [2753, 2757], [2759, 2760], [2765, 2765], [2786, 2787], [2817, 2817], [2876, 2876], [2879, 2879], [2881, 2883], [2893, 2893], [2902, 2902], [2946, 2946], [3008, 3008], [3021, 3021], [3134, 3136], [3142, 3144], [3146, 3149], [3157, 3158], [3260, 3260], [3263, 3263], [3270, 3270], [3276, 3277], [3298, 3299], [3393, 3395], [3405, 3405], [3530, 3530], [3538, 3540], [3542, 3542], [3633, 3633], [3636, 3642], [3655, 3662], [3761, 3761], [3764, 3769], [3771, 3772], [3784, 3789], [3864, 3865], [3893, 3893], [3895, 3895], [3897, 3897], [3953, 3966], [3968, 3972], [3974, 3975], [3984, 3991], [3993, 4028], [4038, 4038], [4141, 4144], [4146, 4146], [4150, 4151], [4153, 4153], [4184, 4185], [4448, 4607], [4959, 4959], [5906, 5908], [5938, 5940], [5970, 5971], [6002, 6003], [6068, 6069], [6071, 6077], [6086, 6086], [6089, 6099], [6109, 6109], [6155, 6157], [6313, 6313], [6432, 6434], [6439, 6440], [6450, 6450], [6457, 6459], [6679, 6680], [6912, 6915], [6964, 6964], [6966, 6970], [6972, 6972], [6978, 6978], [7019, 7027], [7616, 7626], [7678, 7679], [8203, 8207], [8234, 8238], [8288, 8291], [8298, 8303], [8400, 8431], [12330, 12335], [12441, 12442], [43014, 43014], [43019, 43019], [43045, 43046], [64286, 64286], [65024, 65039], [65056, 65059], [65279, 65279], [65529, 65531]];

var const_Hl = [[68097, 68099], [68101, 68102], [68108, 68111], [68152, 68154], [68159, 68159], [119143, 119145], [119155, 119170], [119173, 119179], [119210, 119213], [119362, 119364], [917505, 917505], [917536, 917631], [917760, 917999]];

var const_le;

function fn_zl(arg, arg2) {
  let count = 0,
    value = arg2.length - 1,
    value2;
  if (arg < arg2[0][0] || arg > arg2[value][1]) return !1;
  for (; value >= count;) if (value2 = count + value >> 1, arg > arg2[value2][1]) count = value2 + 1;else if (arg < arg2[value2][0]) value = value2 - 1;else return !0;
  return !1;
}

var Class_Wl = class {
  constructor() {
    if (this.version = "6", !const_le) {
      const_le = new Uint8Array(65536), const_le.fill(1), const_le[0] = 0, const_le.fill(0, 1, 32), const_le.fill(0, 127, 160), const_le.fill(2, 4352, 4448), const_le[9001] = 2, const_le[9002] = 2, const_le.fill(2, 11904, 42192), const_le[12351] = 1, const_le.fill(2, 44032, 55204), const_le.fill(2, 63744, 64256), const_le.fill(2, 65040, 65050), const_le.fill(2, 65072, 65136), const_le.fill(2, 65280, 65377), const_le.fill(2, 65504, 65511);
      for (let count = 0; count < const_Ii.length; ++count) const_le.fill(0, const_Ii[count][0], const_Ii[count][1] + 1);
    }
  }
  wcwidth(arg) {
    return arg < 32 ? 0 : arg < 127 ? 1 : arg < 65536 ? const_le[arg] : fn_zl(arg, const_Hl) ? 0 : arg >= 131072 && arg <= 196605 || arg >= 196608 && arg <= 262141 ? 2 : 1;
  }
  charProperties(arg, arg2) {
    let value = this.wcwidth(arg),
      value2 = value === 0 && arg2 !== 0;
    if (value2) {
      let value3 = Class_pt.extractWidth(arg2);
      value3 === 0 ? value2 = !1 : value3 > value && (value = value3);
    }
    return Class_pt.createPropertyValue(0, value, value2);
  }
};

var Class_pt = class value {
  constructor() {
    this._providers = Object.create(null), this._active = "", this._onChange = new Class_b(), this.onChange = this._onChange.event;
    let _activeProvider = new Class_Wl();
    this.register(_activeProvider), this._active = _activeProvider.version, this._activeProvider = _activeProvider;
  }
  static extractShouldJoin(arg) {
    return (arg & 1) !== 0;
  }
  static extractWidth(arg) {
    return arg >> 1 & 3;
  }
  static extractCharKind(arg) {
    return arg >> 3;
  }
  static createPropertyValue(arg, arg2, arg3 = !1) {
    return (arg & 16777215) << 3 | (arg2 & 3) << 1 | (arg3 ? 1 : 0);
  }
  dispose() {
    this._onChange.dispose();
  }
  get versions() {
    return Object.keys(this._providers);
  }
  get activeVersion() {
    return this._active;
  }
  set activeVersion(_active3) {
    if (!this._providers[_active3]) throw new Error(`unknown Unicode version "${_active3}"`);
    this._active = _active3, this._activeProvider = this._providers[_active3], this._onChange.fire(_active3);
  }
  register(arg) {
    this._providers[arg.version] = arg;
  }
  wcwidth(arg) {
    return this._activeProvider.wcwidth(arg);
  }
  getStringCellWidth(arg) {
    let count = 0,
      count2 = 0,
      length = arg.length;
    for (let count3 = 0; count3 < length; ++count3) {
      let value2 = arg.charCodeAt(count3);
      if (55296 <= value2 && value2 <= 56319) {
        if (++count3 >= length) return count + this.wcwidth(value2);
        let value5 = arg.charCodeAt(count3);
        56320 <= value5 && value5 <= 57343 ? value2 = (value2 - 55296) * 1024 + value5 - 56320 + 65536 : count += this.wcwidth(value5);
      }
      let value3 = this.charProperties(value2, count2),
        value4 = value.extractWidth(value3);
      value.extractShouldJoin(value3) && (value4 -= value.extractWidth(count2)), count += value4, count2 = value3;
    }
    return count;
  }
  charProperties(arg, arg2) {
    return this._activeProvider.charProperties(arg, arg2);
  }
};

var Class_Fl = class {
  constructor() {
    this.glevel = 0, this._charsets = [];
  }
  reset() {
    this.charset = void 0, this._charsets = [], this.glevel = 0;
  }
  setgLevel(glevel) {
    this.glevel = glevel, this.charset = this._charsets[glevel];
  }
  setgCharset(arg, charset) {
    this._charsets[arg] = charset, this.glevel === arg && (this.charset = charset);
  }
};

function fn_wr(arg) {
  let value = arg.buffer.lines.get(arg.buffer.ybase + arg.buffer.y - 1)?.get(arg.cols - 1),
    value2 = arg.buffer.lines.get(arg.buffer.ybase + arg.buffer.y);
  value2 && value && (value2.isWrapped = value[3] !== 0 && value[3] !== 32);
}

var const_At = 2147483647;

var const_Sl3 = 256;

var Class_Tn = class value {
  constructor(maxLength = 32, maxSubParamsLength = 32) {
    if (this.maxLength = maxLength, this.maxSubParamsLength = maxSubParamsLength, maxSubParamsLength > const_Sl3) throw new Error("maxSubParamsLength must not be greater than 256");
    this.params = new Int32Array(maxLength), this.length = 0, this._subParams = new Int32Array(maxSubParamsLength), this._subParamsLength = 0, this._subParamsIdx = new Uint16Array(maxLength), this._rejectDigits = !1, this._rejectSubDigits = !1, this._digitIsSub = !1;
  }
  static fromArray(arg) {
    let value2 = new value();
    if (!arg.length) return value2;
    for (let value3 = Array.isArray(arg[0]) ? 1 : 0; value3 < arg.length; ++value3) {
      let value4 = arg[value3];
      if (Array.isArray(value4)) for (let count = 0; count < value4.length; ++count) value2.addSubParam(value4[count]);else value2.addParam(value4);
    }
    return value2;
  }
  clone() {
    let value2 = new value(this.maxLength, this.maxSubParamsLength);
    return value2.params.set(this.params), value2.length = this.length, value2._subParams.set(this._subParams), value2._subParamsLength = this._subParamsLength, value2._subParamsIdx.set(this._subParamsIdx), value2._rejectDigits = this._rejectDigits, value2._rejectSubDigits = this._rejectSubDigits, value2._digitIsSub = this._digitIsSub, value2;
  }
  toArray() {
    let list = [];
    for (let count = 0; count < this.length; ++count) {
      list.push(this.params[count]);
      let value2 = this._subParamsIdx[count] >> 8,
        value3 = this._subParamsIdx[count] & 255;
      value3 - value2 > 0 && list.push(Array.prototype.slice.call(this._subParams, value2, value3));
    }
    return list;
  }
  reset() {
    this.length = 0, this._subParamsLength = 0, this._rejectDigits = !1, this._rejectSubDigits = !1, this._digitIsSub = !1;
  }
  addParam(arg) {
    if (this._digitIsSub = !1, this.length >= this.maxLength) {
      this._rejectDigits = !0;
      return;
    }
    if (arg < -1) throw new Error("values lesser than -1 are not allowed");
    this._subParamsIdx[this.length] = this._subParamsLength << 8 | this._subParamsLength, this.params[this.length++] = arg > const_At ? const_At : arg;
  }
  addSubParam(arg) {
    if (this._digitIsSub = !0, !!this.length) {
      if (this._rejectDigits || this._subParamsLength >= this.maxSubParamsLength) {
        this._rejectSubDigits = !0;
        return;
      }
      if (arg < -1) throw new Error("values lesser than -1 are not allowed");
      this._subParams[this._subParamsLength++] = arg > const_At ? const_At : arg, this._subParamsIdx[this.length - 1]++;
    }
  }
  hasSubParams(arg) {
    return (this._subParamsIdx[arg] & 255) - (this._subParamsIdx[arg] >> 8) > 0;
  }
  getSubParams(arg) {
    let value2 = this._subParamsIdx[arg] >> 8,
      value3 = this._subParamsIdx[arg] & 255;
    return value3 - value2 > 0 ? this._subParams.subarray(value2, value3) : null;
  }
  getSubParamsAll() {
    let value2 = {};
    for (let count = 0; count < this.length; ++count) {
      let value3 = this._subParamsIdx[count] >> 8,
        value4 = this._subParamsIdx[count] & 255;
      value4 - value3 > 0 && (value2[count] = this._subParams.slice(value3, value4));
    }
    return value2;
  }
  addDigit(arg) {
    let value2;
    if (this._rejectDigits || !(value2 = this._digitIsSub ? this._subParamsLength : this.length) || this._digitIsSub && this._rejectSubDigits) return;
    let value3 = this._digitIsSub ? this._subParams : this.params,
      value4 = value3[value2 - 1];
    value3[value2 - 1] = ~value4 ? Math.min(value4 * 10 + arg, const_At) : arg;
  }
};

var _active = [];

var Class_Kl = class {
  constructor() {
    this._state = 0, this._active = _active, this._id = -1, this._handlers = Object.create(null), this._handlerFb = () => {}, this._stack = {
      paused: !1,
      loopPosition: 0,
      fallThrough: !1
    };
  }
  registerHandler(arg, arg2) {
    this._handlers[arg] === void 0 && (this._handlers[arg] = []);
    let value = this._handlers[arg];
    return value.push(arg2), {
      dispose: () => {
        let value2 = value.indexOf(arg2);
        value2 !== -1 && value.splice(value2, 1);
      }
    };
  }
  clearHandler(arg) {
    this._handlers[arg] && delete this._handlers[arg];
  }
  setHandlerFallback(_handlerFb) {
    this._handlerFb = _handlerFb;
  }
  dispose() {
    this._handlers = Object.create(null), this._handlerFb = () => {}, this._active = _active;
  }
  reset() {
    if (this._state === 2) for (let value = this._stack.paused ? this._stack.loopPosition - 1 : this._active.length - 1; value >= 0; --value) this._active[value].end(!1);
    this._stack.paused = !1, this._active = _active, this._id = -1, this._state = 0;
  }
  _start() {
    if (this._active = this._handlers[this._id] || _active, !this._active.length) this._handlerFb(this._id, "START");else for (let value = this._active.length - 1; value >= 0; value--) this._active[value].start();
  }
  _put(arg, arg2, arg3) {
    if (!this._active.length) this._handlerFb(this._id, "PUT", fn_mi(arg, arg2, arg3));else for (let value = this._active.length - 1; value >= 0; value--) this._active[value].put(arg, arg2, arg3);
  }
  start() {
    this.reset(), this._state = 1;
  }
  put(arg, arg2, arg3) {
    if (this._state !== 3) {
      if (this._state === 1) for (; arg2 < arg3;) {
        let value = arg[arg2++];
        if (value === 59) {
          this._state = 2, this._start();
          break;
        }
        if (value < 48 || 57 < value) {
          this._state = 3;
          return;
        }
        this._id === -1 && (this._id = 0), this._id = this._id * 10 + value - 48;
      }
      this._state === 2 && arg3 - arg2 > 0 && this._put(arg, arg2, arg3);
    }
  }
  end(arg, arg2 = !0) {
    if (this._state !== 0) {
      if (this._state !== 3) if (this._state === 1 && this._start(), !this._active.length) this._handlerFb(this._id, "END", arg);else {
        let value = !1,
          loopPosition = this._active.length - 1,
          fallThrough = !1;
        if (this._stack.paused && (loopPosition = this._stack.loopPosition - 1, value = arg2, fallThrough = this._stack.fallThrough, this._stack.paused = !1), !fallThrough && value === !1) {
          for (; loopPosition >= 0 && (value = this._active[loopPosition].end(arg), value !== !0); loopPosition--) if (value instanceof Promise) return this._stack.paused = !0, this._stack.loopPosition = loopPosition, this._stack.fallThrough = !1, value;
          loopPosition--;
        }
        for (; loopPosition >= 0; loopPosition--) if (value = this._active[loopPosition].end(!1), value instanceof Promise) return this._stack.paused = !0, this._stack.loopPosition = loopPosition, this._stack.fallThrough = !0, value;
      }
      this._active = _active, this._id = -1, this._state = 0;
    }
  }
};

var Class_Te = class {
  constructor(_handler) {
    this._handler = _handler, this._data = "", this._hitLimit = !1;
  }
  start() {
    this._data = "", this._hitLimit = !1;
  }
  put(arg, arg2, arg3) {
    this._hitLimit || (this._data += fn_mi(arg, arg2, arg3), this._data.length > 1e7 && (this._data = "", this._hitLimit = !0));
  }
  end(arg) {
    let value = !1;
    if (this._hitLimit) value = !1;else if (arg && (value = this._handler(this._data), value instanceof Promise)) return value.then(result => (this._data = "", this._hitLimit = !1, result));
    return this._data = "", this._hitLimit = !1, value;
  }
};

var _active2 = [];

var Class_Ul = class {
  constructor() {
    this._handlers = Object.create(null), this._active = _active2, this._ident = 0, this._handlerFb = () => {}, this._stack = {
      paused: !1,
      loopPosition: 0,
      fallThrough: !1
    };
  }
  dispose() {
    this._handlers = Object.create(null), this._handlerFb = () => {}, this._active = _active2;
  }
  registerHandler(arg, arg2) {
    this._handlers[arg] === void 0 && (this._handlers[arg] = []);
    let value = this._handlers[arg];
    return value.push(arg2), {
      dispose: () => {
        let value2 = value.indexOf(arg2);
        value2 !== -1 && value.splice(value2, 1);
      }
    };
  }
  clearHandler(arg) {
    this._handlers[arg] && delete this._handlers[arg];
  }
  setHandlerFallback(_handlerFb) {
    this._handlerFb = _handlerFb;
  }
  reset() {
    if (this._active.length) for (let value = this._stack.paused ? this._stack.loopPosition - 1 : this._active.length - 1; value >= 0; --value) this._active[value].unhook(!1);
    this._stack.paused = !1, this._active = _active2, this._ident = 0;
  }
  hook(_ident, arg) {
    if (this.reset(), this._ident = _ident, this._active = this._handlers[_ident] || _active2, !this._active.length) this._handlerFb(this._ident, "HOOK", arg);else for (let value = this._active.length - 1; value >= 0; value--) this._active[value].hook(arg);
  }
  put(arg, arg2, arg3) {
    if (!this._active.length) this._handlerFb(this._ident, "PUT", fn_mi(arg, arg2, arg3));else for (let value = this._active.length - 1; value >= 0; value--) this._active[value].put(arg, arg2, arg3);
  }
  unhook(arg, arg2 = !0) {
    if (!this._active.length) this._handlerFb(this._ident, "UNHOOK", arg);else {
      let value = !1,
        loopPosition = this._active.length - 1,
        fallThrough = !1;
      if (this._stack.paused && (loopPosition = this._stack.loopPosition - 1, value = arg2, fallThrough = this._stack.fallThrough, this._stack.paused = !1), !fallThrough && value === !1) {
        for (; loopPosition >= 0 && (value = this._active[loopPosition].unhook(arg), value !== !0); loopPosition--) if (value instanceof Promise) return this._stack.paused = !0, this._stack.loopPosition = loopPosition, this._stack.fallThrough = !1, value;
        loopPosition--;
      }
      for (; loopPosition >= 0; loopPosition--) if (value = this._active[loopPosition].unhook(!1), value instanceof Promise) return this._stack.paused = !0, this._stack.loopPosition = loopPosition, this._stack.fallThrough = !0, value;
    }
    this._active = _active2, this._ident = 0;
  }
};

var _params = new Class_Tn();

_params.addParam(0);

var Class_yr = class {
  constructor(_handler) {
    this._handler = _handler, this._data = "", this._params = _params, this._hitLimit = !1;
  }
  hook(arg) {
    this._params = arg.length > 1 || arg.params[0] ? arg.clone() : _params, this._data = "", this._hitLimit = !1;
  }
  put(arg, arg2, arg3) {
    this._hitLimit || (this._data += fn_mi(arg, arg2, arg3), this._data.length > 1e7 && (this._data = "", this._hitLimit = !0));
  }
  unhook(arg) {
    let value = !1;
    if (this._hitLimit) value = !1;else if (arg && (value = this._handler(this._data, this._params), value instanceof Promise)) return value.then(result => (this._params = _params, this._data = "", this._hitLimit = !1, result));
    return this._params = _params, this._data = "", this._hitLimit = !1, value;
  }
};

var Class_ql = class {
  constructor(arg) {
    this.table = new Uint8Array(arg);
  }
  setDefault(arg, arg2) {
    this.table.fill(arg << 4 | arg2);
  }
  add(arg, arg2, arg3, arg4) {
    this.table[arg2 << 8 | arg] = arg3 << 4 | arg4;
  }
  addMany(arg, arg2, arg3, arg4) {
    for (let count = 0; count < arg.length; count++) this.table[arg2 << 8 | arg[count]] = arg3 << 4 | arg4;
  }
};

var const_Ne2 = 160;

var const_Vl = function () {
  let value = new Class_ql(4095),
    value2 = Array.apply(null, Array(256)).map((item, index) => index),
    fn = (arg, arg2) => value2.slice(arg, arg2),
    value3 = fn(32, 127),
    value4 = fn(0, 24);
  value4.push(25), value4.push.apply(value4, fn(28, 32));
  let value5 = fn(0, 14),
    value6;
  value.setDefault(1, 0), value.addMany(value3, 0, 2, 0);
  for (value6 in value5) value.addMany([24, 26, 153, 154], value6, 3, 0), value.addMany(fn(128, 144), value6, 3, 0), value.addMany(fn(144, 152), value6, 3, 0), value.add(156, value6, 0, 0), value.add(27, value6, 11, 1), value.add(157, value6, 4, 8), value.addMany([152, 158, 159], value6, 0, 7), value.add(155, value6, 11, 3), value.add(144, value6, 11, 9);
  return value.addMany(value4, 0, 3, 0), value.addMany(value4, 1, 3, 1), value.add(127, 1, 0, 1), value.addMany(value4, 8, 0, 8), value.addMany(value4, 3, 3, 3), value.add(127, 3, 0, 3), value.addMany(value4, 4, 3, 4), value.add(127, 4, 0, 4), value.addMany(value4, 6, 3, 6), value.addMany(value4, 5, 3, 5), value.add(127, 5, 0, 5), value.addMany(value4, 2, 3, 2), value.add(127, 2, 0, 2), value.add(93, 1, 4, 8), value.addMany(value3, 8, 5, 8), value.add(127, 8, 5, 8), value.addMany([156, 27, 24, 26, 7], 8, 6, 0), value.addMany(fn(28, 32), 8, 0, 8), value.addMany([88, 94, 95], 1, 0, 7), value.addMany(value3, 7, 0, 7), value.addMany(value4, 7, 0, 7), value.add(156, 7, 0, 0), value.add(127, 7, 0, 7), value.add(91, 1, 11, 3), value.addMany(fn(64, 127), 3, 7, 0), value.addMany(fn(48, 60), 3, 8, 4), value.addMany([60, 61, 62, 63], 3, 9, 4), value.addMany(fn(48, 60), 4, 8, 4), value.addMany(fn(64, 127), 4, 7, 0), value.addMany([60, 61, 62, 63], 4, 0, 6), value.addMany(fn(32, 64), 6, 0, 6), value.add(127, 6, 0, 6), value.addMany(fn(64, 127), 6, 0, 0), value.addMany(fn(32, 48), 3, 9, 5), value.addMany(fn(32, 48), 5, 9, 5), value.addMany(fn(48, 64), 5, 0, 6), value.addMany(fn(64, 127), 5, 7, 0), value.addMany(fn(32, 48), 4, 9, 5), value.addMany(fn(32, 48), 1, 9, 2), value.addMany(fn(32, 48), 2, 9, 2), value.addMany(fn(48, 127), 2, 10, 0), value.addMany(fn(48, 80), 1, 10, 0), value.addMany(fn(81, 88), 1, 10, 0), value.addMany([89, 90, 92], 1, 10, 0), value.addMany(fn(96, 127), 1, 10, 0), value.add(80, 1, 11, 9), value.addMany(value4, 9, 0, 9), value.add(127, 9, 0, 9), value.addMany(fn(28, 32), 9, 0, 9), value.addMany(fn(32, 48), 9, 9, 12), value.addMany(fn(48, 60), 9, 8, 10), value.addMany([60, 61, 62, 63], 9, 9, 10), value.addMany(value4, 11, 0, 11), value.addMany(fn(32, 128), 11, 0, 11), value.addMany(fn(28, 32), 11, 0, 11), value.addMany(value4, 10, 0, 10), value.add(127, 10, 0, 10), value.addMany(fn(28, 32), 10, 0, 10), value.addMany(fn(48, 60), 10, 8, 10), value.addMany([60, 61, 62, 63], 10, 0, 11), value.addMany(fn(32, 48), 10, 9, 12), value.addMany(value4, 12, 0, 12), value.add(127, 12, 0, 12), value.addMany(fn(28, 32), 12, 0, 12), value.addMany(fn(32, 48), 12, 9, 12), value.addMany(fn(48, 64), 12, 0, 11), value.addMany(fn(64, 127), 12, 12, 13), value.addMany(fn(64, 127), 10, 12, 13), value.addMany(fn(64, 127), 9, 12, 13), value.addMany(value4, 13, 13, 13), value.addMany(value3, 13, 13, 13), value.add(127, 13, 0, 13), value.addMany([27, 156, 24, 26], 13, 14, 0), value.add(const_Ne2, 0, 2, 0), value.add(const_Ne2, 8, 5, 8), value.add(const_Ne2, 6, 0, 6), value.add(const_Ne2, 11, 0, 11), value.add(const_Ne2, 13, 13, 13), value;
}();

var Class_Yl = class extends Class_H {
  constructor(_transitions = const_Vl) {
    super(), this._transitions = _transitions, this._parseStack = {
      state: 0,
      handlers: [],
      handlerPos: 0,
      transition: 0,
      chunkPos: 0
    }, this.initialState = 0, this.currentState = this.initialState, this._params = new Class_Tn(), this._params.addParam(0), this._collect = 0, this.precedingJoinState = 0, this._printHandlerFb = (arg, arg2, arg3) => {}, this._executeHandlerFb = arg => {}, this._csiHandlerFb = (arg, arg2) => {}, this._escHandlerFb = arg => {}, this._errorHandlerFb = arg => arg, this._printHandler = this._printHandlerFb, this._executeHandlers = Object.create(null), this._csiHandlers = Object.create(null), this._escHandlers = Object.create(null), this._register(fn_G(() => {
      this._csiHandlers = Object.create(null), this._executeHandlers = Object.create(null), this._escHandlers = Object.create(null);
    })), this._oscParser = this._register(new Class_Kl()), this._dcsParser = this._register(new Class_Ul()), this._errorHandler = this._errorHandlerFb, this.registerEscHandler({
      final: "\\"
    }, () => !0);
  }
  _identifier(arg, arg2 = [64, 126]) {
    let count = 0;
    if (arg.prefix) {
      if (arg.prefix.length > 1) throw new Error("only one byte as prefix supported");
      if (count = arg.prefix.charCodeAt(0), count && 60 > count || count > 63) throw new Error("prefix must be in range 0x3c .. 0x3f");
    }
    if (arg.intermediates) {
      if (arg.intermediates.length > 2) throw new Error("only two bytes as intermediates are supported");
      for (let count2 = 0; count2 < arg.intermediates.length; ++count2) {
        let value2 = arg.intermediates.charCodeAt(count2);
        if (32 > value2 || value2 > 47) throw new Error("intermediate must be in range 0x20 .. 0x2f");
        count <<= 8, count |= value2;
      }
    }
    if (arg.final.length !== 1) throw new Error("final must be a single byte");
    let value = arg.final.charCodeAt(0);
    if (arg2[0] > value || value > arg2[1]) throw new Error(`final must be in range ${arg2[0]} .. ${arg2[1]}`);
    return count <<= 8, count |= value, count;
  }
  identToString(arg) {
    let list = [];
    for (; arg;) list.push(String.fromCharCode(arg & 255)), arg >>= 8;
    return list.reverse().join("");
  }
  setPrintHandler(_printHandler) {
    this._printHandler = _printHandler;
  }
  clearPrintHandler() {
    this._printHandler = this._printHandlerFb;
  }
  registerEscHandler(arg, arg2) {
    let value = this._identifier(arg, [48, 126]);
    this._escHandlers[value] === void 0 && (this._escHandlers[value] = []);
    let value2 = this._escHandlers[value];
    return value2.push(arg2), {
      dispose: () => {
        let value3 = value2.indexOf(arg2);
        value3 !== -1 && value2.splice(value3, 1);
      }
    };
  }
  clearEscHandler(arg) {
    this._escHandlers[this._identifier(arg, [48, 126])] && delete this._escHandlers[this._identifier(arg, [48, 126])];
  }
  setEscHandlerFallback(_escHandlerFb) {
    this._escHandlerFb = _escHandlerFb;
  }
  setExecuteHandler(arg, arg2) {
    this._executeHandlers[arg.charCodeAt(0)] = arg2;
  }
  clearExecuteHandler(arg) {
    this._executeHandlers[arg.charCodeAt(0)] && delete this._executeHandlers[arg.charCodeAt(0)];
  }
  setExecuteHandlerFallback(_executeHandlerFb) {
    this._executeHandlerFb = _executeHandlerFb;
  }
  registerCsiHandler(arg, arg2) {
    let value = this._identifier(arg);
    this._csiHandlers[value] === void 0 && (this._csiHandlers[value] = []);
    let value2 = this._csiHandlers[value];
    return value2.push(arg2), {
      dispose: () => {
        let value3 = value2.indexOf(arg2);
        value3 !== -1 && value2.splice(value3, 1);
      }
    };
  }
  clearCsiHandler(arg) {
    this._csiHandlers[this._identifier(arg)] && delete this._csiHandlers[this._identifier(arg)];
  }
  setCsiHandlerFallback(_csiHandlerFb) {
    this._csiHandlerFb = _csiHandlerFb;
  }
  registerDcsHandler(arg, arg2) {
    return this._dcsParser.registerHandler(this._identifier(arg), arg2);
  }
  clearDcsHandler(arg) {
    this._dcsParser.clearHandler(this._identifier(arg));
  }
  setDcsHandlerFallback(arg) {
    this._dcsParser.setHandlerFallback(arg);
  }
  registerOscHandler(arg, arg2) {
    return this._oscParser.registerHandler(arg, arg2);
  }
  clearOscHandler(arg) {
    this._oscParser.clearHandler(arg);
  }
  setOscHandlerFallback(arg) {
    this._oscParser.setHandlerFallback(arg);
  }
  setErrorHandler(_errorHandler) {
    this._errorHandler = _errorHandler;
  }
  clearErrorHandler() {
    this._errorHandler = this._errorHandlerFb;
  }
  reset() {
    this.currentState = this.initialState, this._oscParser.reset(), this._dcsParser.reset(), this._params.reset(), this._params.addParam(0), this._collect = 0, this.precedingJoinState = 0, this._parseStack.state !== 0 && (this._parseStack.state = 2, this._parseStack.handlers = []);
  }
  _preserveStack(state, handlers, handlerPos, transition, chunkPos) {
    this._parseStack.state = state, this._parseStack.handlers = handlers, this._parseStack.handlerPos = handlerPos, this._parseStack.transition = transition, this._parseStack.chunkPos = chunkPos;
  }
  parse(arg, arg2, arg3) {
    let code = 0,
      count = 0,
      count2 = 0,
      value;
    if (this._parseStack.state) if (this._parseStack.state === 2) this._parseStack.state = 0, count2 = this._parseStack.chunkPos + 1;else {
      if (arg3 === void 0 || this._parseStack.state === 1) throw this._parseStack.state = 1, new Error("improper continuation due to previous async handler, giving up parsing");
      let handlers = this._parseStack.handlers,
        handlerPos = this._parseStack.handlerPos - 1;
      switch (this._parseStack.state) {
        case 3:
          if (arg3 === !1 && handlerPos > -1) {
            for (; handlerPos >= 0 && (value = handlers[handlerPos](this._params), value !== !0); handlerPos--) if (value instanceof Promise) return this._parseStack.handlerPos = handlerPos, value;
          }
          this._parseStack.handlers = [];
          break;
        case 4:
          if (arg3 === !1 && handlerPos > -1) {
            for (; handlerPos >= 0 && (value = handlers[handlerPos](), value !== !0); handlerPos--) if (value instanceof Promise) return this._parseStack.handlerPos = handlerPos, value;
          }
          this._parseStack.handlers = [];
          break;
        case 6:
          if (code = arg[this._parseStack.chunkPos], value = this._dcsParser.unhook(code !== 24 && code !== 26, arg3), value) return value;
          code === 27 && (this._parseStack.transition |= 1), this._params.reset(), this._params.addParam(0), this._collect = 0;
          break;
        case 5:
          if (code = arg[this._parseStack.chunkPos], value = this._oscParser.end(code !== 24 && code !== 26, arg3), value) return value;
          code === 27 && (this._parseStack.transition |= 1), this._params.reset(), this._params.addParam(0), this._collect = 0;
          break;
      }
      this._parseStack.state = 0, count2 = this._parseStack.chunkPos + 1, this.precedingJoinState = 0, this.currentState = this._parseStack.transition & 15;
    }
    for (let position = count2; position < arg2; ++position) {
      switch (code = arg[position], count = this._transitions.table[this.currentState << 8 | (code < 160 ? code : const_Ne2)], count >> 4) {
        case 2:
          for (let value6 = position + 1;; ++value6) {
            if (value6 >= arg2 || (code = arg[value6]) < 32 || code > 126 && code < const_Ne2) {
              this._printHandler(arg, position, value6), position = value6 - 1;
              break;
            }
            if (++value6 >= arg2 || (code = arg[value6]) < 32 || code > 126 && code < const_Ne2) {
              this._printHandler(arg, position, value6), position = value6 - 1;
              break;
            }
            if (++value6 >= arg2 || (code = arg[value6]) < 32 || code > 126 && code < const_Ne2) {
              this._printHandler(arg, position, value6), position = value6 - 1;
              break;
            }
            if (++value6 >= arg2 || (code = arg[value6]) < 32 || code > 126 && code < const_Ne2) {
              this._printHandler(arg, position, value6), position = value6 - 1;
              break;
            }
          }
          break;
        case 3:
          this._executeHandlers[code] ? this._executeHandlers[code]() : this._executeHandlerFb(code), this.precedingJoinState = 0;
          break;
        case 0:
          break;
        case 1:
          if (this._errorHandler({
            position,
            code,
            currentState: this.currentState,
            collect: this._collect,
            params: this._params,
            abort: !1
          }).abort) return;
          break;
        case 7:
          let value2 = this._csiHandlers[this._collect << 8 | code],
            value3 = value2 ? value2.length - 1 : -1;
          for (; value3 >= 0 && (value = value2[value3](this._params), value !== !0); value3--) if (value instanceof Promise) return this._preserveStack(3, value2, value3, count, position), value;
          value3 < 0 && this._csiHandlerFb(this._collect << 8 | code, this._params), this.precedingJoinState = 0;
          break;
        case 8:
          do switch (code) {
            case 59:
              this._params.addParam(0);
              break;
            case 58:
              this._params.addSubParam(-1);
              break;
            default:
              this._params.addDigit(code - 48);
          } while (++position < arg2 && (code = arg[position]) > 47 && code < 60);
          position--;
          break;
        case 9:
          this._collect <<= 8, this._collect |= code;
          break;
        case 10:
          let value4 = this._escHandlers[this._collect << 8 | code],
            value5 = value4 ? value4.length - 1 : -1;
          for (; value5 >= 0 && (value = value4[value5](), value !== !0); value5--) if (value instanceof Promise) return this._preserveStack(4, value4, value5, count, position), value;
          value5 < 0 && this._escHandlerFb(this._collect << 8 | code), this.precedingJoinState = 0;
          break;
        case 11:
          this._params.reset(), this._params.addParam(0), this._collect = 0;
          break;
        case 12:
          this._dcsParser.hook(this._collect << 8 | code, this._params);
          break;
        case 13:
          for (let value6 = position + 1;; ++value6) if (value6 >= arg2 || (code = arg[value6]) === 24 || code === 26 || code === 27 || code > 127 && code < const_Ne2) {
            this._dcsParser.put(arg, position, value6), position = value6 - 1;
            break;
          }
          break;
        case 14:
          if (value = this._dcsParser.unhook(code !== 24 && code !== 26), value) return this._preserveStack(6, [], 0, count, position), value;
          code === 27 && (count |= 1), this._params.reset(), this._params.addParam(0), this._collect = 0, this.precedingJoinState = 0;
          break;
        case 4:
          this._oscParser.start();
          break;
        case 5:
          for (let value6 = position + 1;; value6++) if (value6 >= arg2 || (code = arg[value6]) < 32 || code > 127 && code < const_Ne2) {
            this._oscParser.put(arg, position, value6), position = value6 - 1;
            break;
          }
          break;
        case 6:
          if (value = this._oscParser.end(code !== 24 && code !== 26), value) return this._preserveStack(5, [], 0, count, position), value;
          code === 27 && (count |= 1), this._params.reset(), this._params.addParam(0), this._collect = 0, this.precedingJoinState = 0;
          break;
      }
      this.currentState = count & 15;
    }
  }
};

var const_Xl = /^([\da-f])\/([\da-f])\/([\da-f])$|^([\da-f]{2})\/([\da-f]{2})\/([\da-f]{2})$|^([\da-f]{3})\/([\da-f]{3})\/([\da-f]{3})$|^([\da-f]{4})\/([\da-f]{4})\/([\da-f]{4})$/;

var const_jl = /^[\da-f]+$/;

function fn_Cr(arg) {
  if (!arg) return;
  let lowerCase = arg.toLowerCase();
  if (lowerCase.indexOf("rgb:") === 0) {
    lowerCase = lowerCase.slice(4);
    let value = const_Xl.exec(lowerCase);
    if (value) {
      let value2 = value[1] ? 15 : value[4] ? 255 : value[7] ? 4095 : 65535;
      return [Math.round(parseInt(value[1] || value[4] || value[7] || value[10], 16) / value2 * 255), Math.round(parseInt(value[2] || value[5] || value[8] || value[11], 16) / value2 * 255), Math.round(parseInt(value[3] || value[6] || value[9] || value[12], 16) / value2 * 255)];
    }
  } else if (lowerCase.indexOf("#") === 0 && (lowerCase = lowerCase.slice(1), const_jl.exec(lowerCase) && [3, 6, 9, 12].includes(lowerCase.length))) {
    let value = lowerCase.length / 3,
      list = [0, 0, 0];
    for (let count = 0; count < 3; ++count) {
      let value2 = parseInt(lowerCase.slice(value * count, value * count + value), 16);
      list[count] = value === 1 ? value2 << 4 : value === 2 ? value2 : value === 3 ? value2 >> 4 : value2 >> 8;
    }
    return list;
  }
}

function fn_Oi2(arg, arg2) {
  let string = arg.toString(16),
    value = string.length < 2 ? "0" + string : string;
  switch (arg2) {
    case 4:
      return string[0];
    case 8:
      return value;
    case 12:
      return (value + value).slice(0, 3);
    default:
      return value + value;
  }
}

function fn_Gl2(arg, arg2 = 16) {
  let [value, value2, value3] = arg;
  return `rgb:${fn_Oi2(value, arg2)}/${fn_Oi2(value2, arg2)}/${fn_Oi2(value3, arg2)}`;
}

var const_Jl2 = {
  "(": 0,
  ")": 1,
  "*": 2,
  "+": 3,
  "-": 1,
  ".": 2
};

var const_ot = 131072;

var const_kr = 10;

function fn_xr(arg, arg2) {
  if (arg > 24) return arg2.setWinLines || !1;
  switch (arg) {
    case 1:
      return !!arg2.restoreWin;
    case 2:
      return !!arg2.minimizeWin;
    case 3:
      return !!arg2.setWinPosition;
    case 4:
      return !!arg2.setWinSizePixels;
    case 5:
      return !!arg2.raiseWin;
    case 6:
      return !!arg2.lowerWin;
    case 7:
      return !!arg2.refreshWin;
    case 8:
      return !!arg2.setWinSizeChars;
    case 9:
      return !!arg2.maximizeWin;
    case 10:
      return !!arg2.fullscreenWin;
    case 11:
      return !!arg2.getWinState;
    case 13:
      return !!arg2.getWinPosition;
    case 14:
      return !!arg2.getWinSizePixels;
    case 15:
      return !!arg2.getScreenSizePixels;
    case 16:
      return !!arg2.getCellSizePixels;
    case 18:
      return !!arg2.getWinSizeChars;
    case 19:
      return !!arg2.getScreenSizeChars;
    case 20:
      return !!arg2.getIconTitle;
    case 21:
      return !!arg2.getWinTitle;
    case 22:
      return !!arg2.pushTitle;
    case 23:
      return !!arg2.popTitle;
    case 24:
      return !!arg2.setWinLines;
  }
  return !1;
}

var const_Er = 5e3;

var const_Br2 = 0;

var Class_Zl = class extends Class_H {
  constructor(_bufferService, _charsetService, _coreService, _logService, _optionsService, _oscLinkService, _coreMouseService, _unicodeService, _parser = new Class_Yl()) {
    super(), this._bufferService = _bufferService, this._charsetService = _charsetService, this._coreService = _coreService, this._logService = _logService, this._optionsService = _optionsService, this._oscLinkService = _oscLinkService, this._coreMouseService = _coreMouseService, this._unicodeService = _unicodeService, this._parser = _parser, this._parseBuffer = new Uint32Array(4096), this._stringDecoder = new Class_vo(), this._utf8Decoder = new Class_mo(), this._windowTitle = "", this._iconName = "", this._windowTitleStack = [], this._iconNameStack = [], this._curAttrData = const_re.clone(), this._eraseAttrDataInternal = const_re.clone(), this._onRequestBell = this._register(new Class_b()), this.onRequestBell = this._onRequestBell.event, this._onRequestRefreshRows = this._register(new Class_b()), this.onRequestRefreshRows = this._onRequestRefreshRows.event, this._onRequestReset = this._register(new Class_b()), this.onRequestReset = this._onRequestReset.event, this._onRequestSendFocus = this._register(new Class_b()), this.onRequestSendFocus = this._onRequestSendFocus.event, this._onRequestSyncScrollBar = this._register(new Class_b()), this.onRequestSyncScrollBar = this._onRequestSyncScrollBar.event, this._onRequestWindowsOptionsReport = this._register(new Class_b()), this.onRequestWindowsOptionsReport = this._onRequestWindowsOptionsReport.event, this._onA11yChar = this._register(new Class_b()), this.onA11yChar = this._onA11yChar.event, this._onA11yTab = this._register(new Class_b()), this.onA11yTab = this._onA11yTab.event, this._onCursorMove = this._register(new Class_b()), this.onCursorMove = this._onCursorMove.event, this._onLineFeed = this._register(new Class_b()), this.onLineFeed = this._onLineFeed.event, this._onScroll = this._register(new Class_b()), this.onScroll = this._onScroll.event, this._onTitleChange = this._register(new Class_b()), this.onTitleChange = this._onTitleChange.event, this._onColor = this._register(new Class_b()), this.onColor = this._onColor.event, this._parseStack = {
      paused: !1,
      cursorStartX: 0,
      cursorStartY: 0,
      decodedLength: 0,
      position: 0
    }, this._specialColors = [256, 257, 258], this._register(this._parser), this._dirtyRowTracker = new Class_ms(this._bufferService), this._activeBuffer = this._bufferService.buffer, this._register(this._bufferService.buffers.onBufferActivate(arg => this._activeBuffer = arg.activeBuffer)), this._parser.setCsiHandlerFallback((arg, arg2) => {
      this._logService.debug("Unknown CSI code: ", {
        identifier: this._parser.identToString(arg),
        params: arg2.toArray()
      });
    }), this._parser.setEscHandlerFallback(arg => {
      this._logService.debug("Unknown ESC code: ", {
        identifier: this._parser.identToString(arg)
      });
    }), this._parser.setExecuteHandlerFallback(code => {
      this._logService.debug("Unknown EXECUTE code: ", {
        code
      });
    }), this._parser.setOscHandlerFallback((identifier, action, data) => {
      this._logService.debug("Unknown OSC code: ", {
        identifier,
        action,
        data
      });
    }), this._parser.setDcsHandlerFallback((arg, action, payload) => {
      action === "HOOK" && (payload = payload.toArray()), this._logService.debug("Unknown DCS code: ", {
        identifier: this._parser.identToString(arg),
        action,
        payload
      });
    }), this._parser.setPrintHandler((arg, arg2, arg3) => this.print(arg, arg2, arg3)), this._parser.registerCsiHandler({
      final: "@"
    }, arg => this.insertChars(arg)), this._parser.registerCsiHandler({
      intermediates: " ",
      final: "@"
    }, arg => this.scrollLeft(arg)), this._parser.registerCsiHandler({
      final: "A"
    }, arg => this.cursorUp(arg)), this._parser.registerCsiHandler({
      intermediates: " ",
      final: "A"
    }, arg => this.scrollRight(arg)), this._parser.registerCsiHandler({
      final: "B"
    }, arg => this.cursorDown(arg)), this._parser.registerCsiHandler({
      final: "C"
    }, arg => this.cursorForward(arg)), this._parser.registerCsiHandler({
      final: "D"
    }, arg => this.cursorBackward(arg)), this._parser.registerCsiHandler({
      final: "E"
    }, arg => this.cursorNextLine(arg)), this._parser.registerCsiHandler({
      final: "F"
    }, arg => this.cursorPrecedingLine(arg)), this._parser.registerCsiHandler({
      final: "G"
    }, arg => this.cursorCharAbsolute(arg)), this._parser.registerCsiHandler({
      final: "H"
    }, arg => this.cursorPosition(arg)), this._parser.registerCsiHandler({
      final: "I"
    }, arg => this.cursorForwardTab(arg)), this._parser.registerCsiHandler({
      final: "J"
    }, arg => this.eraseInDisplay(arg, !1)), this._parser.registerCsiHandler({
      prefix: "?",
      final: "J"
    }, arg => this.eraseInDisplay(arg, !0)), this._parser.registerCsiHandler({
      final: "K"
    }, arg => this.eraseInLine(arg, !1)), this._parser.registerCsiHandler({
      prefix: "?",
      final: "K"
    }, arg => this.eraseInLine(arg, !0)), this._parser.registerCsiHandler({
      final: "L"
    }, arg => this.insertLines(arg)), this._parser.registerCsiHandler({
      final: "M"
    }, arg => this.deleteLines(arg)), this._parser.registerCsiHandler({
      final: "P"
    }, arg => this.deleteChars(arg)), this._parser.registerCsiHandler({
      final: "S"
    }, arg => this.scrollUp(arg)), this._parser.registerCsiHandler({
      final: "T"
    }, arg => this.scrollDown(arg)), this._parser.registerCsiHandler({
      final: "X"
    }, arg => this.eraseChars(arg)), this._parser.registerCsiHandler({
      final: "Z"
    }, arg => this.cursorBackwardTab(arg)), this._parser.registerCsiHandler({
      final: "`"
    }, arg => this.charPosAbsolute(arg)), this._parser.registerCsiHandler({
      final: "a"
    }, arg => this.hPositionRelative(arg)), this._parser.registerCsiHandler({
      final: "b"
    }, arg => this.repeatPrecedingCharacter(arg)), this._parser.registerCsiHandler({
      final: "c"
    }, arg => this.sendDeviceAttributesPrimary(arg)), this._parser.registerCsiHandler({
      prefix: ">",
      final: "c"
    }, arg => this.sendDeviceAttributesSecondary(arg)), this._parser.registerCsiHandler({
      final: "d"
    }, arg => this.linePosAbsolute(arg)), this._parser.registerCsiHandler({
      final: "e"
    }, arg => this.vPositionRelative(arg)), this._parser.registerCsiHandler({
      final: "f"
    }, arg => this.hVPosition(arg)), this._parser.registerCsiHandler({
      final: "g"
    }, arg => this.tabClear(arg)), this._parser.registerCsiHandler({
      final: "h"
    }, arg => this.setMode(arg)), this._parser.registerCsiHandler({
      prefix: "?",
      final: "h"
    }, arg => this.setModePrivate(arg)), this._parser.registerCsiHandler({
      final: "l"
    }, arg => this.resetMode(arg)), this._parser.registerCsiHandler({
      prefix: "?",
      final: "l"
    }, arg => this.resetModePrivate(arg)), this._parser.registerCsiHandler({
      final: "m"
    }, arg => this.charAttributes(arg)), this._parser.registerCsiHandler({
      final: "n"
    }, arg => this.deviceStatus(arg)), this._parser.registerCsiHandler({
      prefix: "?",
      final: "n"
    }, arg => this.deviceStatusPrivate(arg)), this._parser.registerCsiHandler({
      intermediates: "!",
      final: "p"
    }, arg => this.softReset(arg)), this._parser.registerCsiHandler({
      intermediates: " ",
      final: "q"
    }, arg => this.setCursorStyle(arg)), this._parser.registerCsiHandler({
      final: "r"
    }, arg => this.setScrollRegion(arg)), this._parser.registerCsiHandler({
      final: "s"
    }, arg => this.saveCursor(arg)), this._parser.registerCsiHandler({
      final: "t"
    }, arg => this.windowOptions(arg)), this._parser.registerCsiHandler({
      final: "u"
    }, arg => this.restoreCursor(arg)), this._parser.registerCsiHandler({
      intermediates: "'",
      final: "}"
    }, arg => this.insertColumns(arg)), this._parser.registerCsiHandler({
      intermediates: "'",
      final: "~"
    }, arg => this.deleteColumns(arg)), this._parser.registerCsiHandler({
      intermediates: '"',
      final: "q"
    }, arg => this.selectProtected(arg)), this._parser.registerCsiHandler({
      intermediates: "$",
      final: "p"
    }, arg => this.requestMode(arg, !0)), this._parser.registerCsiHandler({
      prefix: "?",
      intermediates: "$",
      final: "p"
    }, arg => this.requestMode(arg, !1)), this._parser.setExecuteHandler(const_v.BEL, () => this.bell()), this._parser.setExecuteHandler(const_v.LF, () => this.lineFeed()), this._parser.setExecuteHandler(const_v.VT, () => this.lineFeed()), this._parser.setExecuteHandler(const_v.FF, () => this.lineFeed()), this._parser.setExecuteHandler(const_v.CR, () => this.carriageReturn()), this._parser.setExecuteHandler(const_v.BS, () => this.backspace()), this._parser.setExecuteHandler(const_v.HT, () => this.tab()), this._parser.setExecuteHandler(const_v.SO, () => this.shiftOut()), this._parser.setExecuteHandler(const_v.SI, () => this.shiftIn()), this._parser.setExecuteHandler(const_hi2.IND, () => this.index()), this._parser.setExecuteHandler(const_hi2.NEL, () => this.nextLine()), this._parser.setExecuteHandler(const_hi2.HTS, () => this.tabSet()), this._parser.registerOscHandler(0, new Class_Te(arg => (this.setTitle(arg), this.setIconName(arg), !0))), this._parser.registerOscHandler(1, new Class_Te(arg => this.setIconName(arg))), this._parser.registerOscHandler(2, new Class_Te(arg => this.setTitle(arg))), this._parser.registerOscHandler(4, new Class_Te(arg => this.setOrReportIndexedColor(arg))), this._parser.registerOscHandler(8, new Class_Te(arg => this.setHyperlink(arg))), this._parser.registerOscHandler(10, new Class_Te(arg => this.setOrReportFgColor(arg))), this._parser.registerOscHandler(11, new Class_Te(arg => this.setOrReportBgColor(arg))), this._parser.registerOscHandler(12, new Class_Te(arg => this.setOrReportCursorColor(arg))), this._parser.registerOscHandler(104, new Class_Te(arg => this.restoreIndexedColor(arg))), this._parser.registerOscHandler(110, new Class_Te(arg => this.restoreFgColor(arg))), this._parser.registerOscHandler(111, new Class_Te(arg => this.restoreBgColor(arg))), this._parser.registerOscHandler(112, new Class_Te(arg => this.restoreCursorColor(arg))), this._parser.registerEscHandler({
      final: "7"
    }, () => this.saveCursor()), this._parser.registerEscHandler({
      final: "8"
    }, () => this.restoreCursor()), this._parser.registerEscHandler({
      final: "D"
    }, () => this.index()), this._parser.registerEscHandler({
      final: "E"
    }, () => this.nextLine()), this._parser.registerEscHandler({
      final: "H"
    }, () => this.tabSet()), this._parser.registerEscHandler({
      final: "M"
    }, () => this.reverseIndex()), this._parser.registerEscHandler({
      final: "="
    }, () => this.keypadApplicationMode()), this._parser.registerEscHandler({
      final: ">"
    }, () => this.keypadNumericMode()), this._parser.registerEscHandler({
      final: "c"
    }, () => this.fullReset()), this._parser.registerEscHandler({
      final: "n"
    }, () => this.setgLevel(2)), this._parser.registerEscHandler({
      final: "o"
    }, () => this.setgLevel(3)), this._parser.registerEscHandler({
      final: "|"
    }, () => this.setgLevel(3)), this._parser.registerEscHandler({
      final: "}"
    }, () => this.setgLevel(2)), this._parser.registerEscHandler({
      final: "~"
    }, () => this.setgLevel(1)), this._parser.registerEscHandler({
      intermediates: "%",
      final: "@"
    }, () => this.selectDefaultCharset()), this._parser.registerEscHandler({
      intermediates: "%",
      final: "G"
    }, () => this.selectDefaultCharset());
    for (let final in const_he) this._parser.registerEscHandler({
      intermediates: "(",
      final
    }, () => this.selectCharset("(" + final)), this._parser.registerEscHandler({
      intermediates: ")",
      final
    }, () => this.selectCharset(")" + final)), this._parser.registerEscHandler({
      intermediates: "*",
      final
    }, () => this.selectCharset("*" + final)), this._parser.registerEscHandler({
      intermediates: "+",
      final
    }, () => this.selectCharset("+" + final)), this._parser.registerEscHandler({
      intermediates: "-",
      final
    }, () => this.selectCharset("-" + final)), this._parser.registerEscHandler({
      intermediates: ".",
      final
    }, () => this.selectCharset("." + final)), this._parser.registerEscHandler({
      intermediates: "/",
      final
    }, () => this.selectCharset("/" + final));
    this._parser.registerEscHandler({
      intermediates: "#",
      final: "8"
    }, () => this.screenAlignmentPattern()), this._parser.setErrorHandler(arg => (this._logService.error("Parsing error: ", arg), arg)), this._parser.registerDcsHandler({
      intermediates: "$",
      final: "q"
    }, new Class_yr((arg, arg2) => this.requestStatusString(arg, arg2)));
  }
  getAttrData() {
    return this._curAttrData;
  }
  _preserveStack(cursorStartX, cursorStartY, decodedLength, position) {
    this._parseStack.paused = !0, this._parseStack.cursorStartX = cursorStartX, this._parseStack.cursorStartY = cursorStartY, this._parseStack.decodedLength = decodedLength, this._parseStack.position = position;
  }
  _logSlowResolvingAsync(arg) {
    this._logService.logLevel <= 3 && Promise.race([arg, new Promise((resolve, reject) => setTimeout(() => reject("#SLOW_TIMEOUT"), const_Er))]).catch(error => {
      if (error !== "#SLOW_TIMEOUT") throw error;
      console.warn(`async parser handler taking longer than ${const_Er} ms`);
    });
  }
  _getCurrentLinkId() {
    return this._curAttrData.extended.urlId;
  }
  parse(arg, arg2) {
    let value,
      cursorStartX = this._activeBuffer.x,
      cursorStartY = this._activeBuffer.y,
      count = 0,
      paused = this._parseStack.paused;
    if (paused) {
      if (value = this._parser.parse(this._parseBuffer, this._parseStack.decodedLength, arg2)) return this._logSlowResolvingAsync(value), value;
      cursorStartX = this._parseStack.cursorStartX, cursorStartY = this._parseStack.cursorStartY, this._parseStack.paused = !1, arg.length > const_ot && (count = this._parseStack.position + const_ot);
    }
    if (this._logService.logLevel <= 1 && this._logService.debug(`parsing data ${typeof arg == "string" ? ` "${arg}"` : ` "${Array.prototype.map.call(arg, arg3 => String.fromCharCode(arg3)).join("")}"`}`), this._logService.logLevel === 0 && this._logService.trace("parsing data (codes)", typeof arg == "string" ? arg.split("").map(item => item.charCodeAt(0)) : arg), this._parseBuffer.length < arg.length && this._parseBuffer.length < const_ot && (this._parseBuffer = new Uint32Array(Math.min(arg.length, const_ot))), paused || this._dirtyRowTracker.clearRange(), arg.length > const_ot) for (let value4 = count; value4 < arg.length; value4 += const_ot) {
      let value5 = value4 + const_ot < arg.length ? value4 + const_ot : arg.length,
        value6 = typeof arg == "string" ? this._stringDecoder.decode(arg.substring(value4, value5), this._parseBuffer) : this._utf8Decoder.decode(arg.subarray(value4, value5), this._parseBuffer);
      if (value = this._parser.parse(this._parseBuffer, value6)) return this._preserveStack(cursorStartX, cursorStartY, value6, value4), this._logSlowResolvingAsync(value), value;
    } else if (!paused) {
      let value4 = typeof arg == "string" ? this._stringDecoder.decode(arg, this._parseBuffer) : this._utf8Decoder.decode(arg, this._parseBuffer);
      if (value = this._parser.parse(this._parseBuffer, value4)) return this._preserveStack(cursorStartX, cursorStartY, value4, 0), this._logSlowResolvingAsync(value), value;
    }
    (this._activeBuffer.x !== cursorStartX || this._activeBuffer.y !== cursorStartY) && this._onCursorMove.fire();
    let value2 = this._dirtyRowTracker.end + (this._bufferService.buffer.ybase - this._bufferService.buffer.ydisp),
      value3 = this._dirtyRowTracker.start + (this._bufferService.buffer.ybase - this._bufferService.buffer.ydisp);
    value3 < this._bufferService.rows && this._onRequestRefreshRows.fire({
      start: Math.min(value3, this._bufferService.rows - 1),
      end: Math.min(value2, this._bufferService.rows - 1)
    });
  }
  print(arg, arg2, arg3) {
    let value,
      value2,
      charset = this._charsetService.charset,
      screenReaderMode = this._optionsService.rawOptions.screenReaderMode,
      cols = this._bufferService.cols,
      wraparound = this._coreService.decPrivateModes.wraparound,
      insertMode = this._coreService.modes.insertMode,
      _curAttrData = this._curAttrData,
      value3 = this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y);
    this._dirtyRowTracker.markDirty(this._activeBuffer.y), this._activeBuffer.x && arg3 - arg2 > 0 && value3.getWidth(this._activeBuffer.x - 1) === 2 && value3.setCellFromCodepoint(this._activeBuffer.x - 1, 0, 1, _curAttrData);
    let precedingJoinState = this._parser.precedingJoinState;
    for (let value4 = arg2; value4 < arg3; ++value4) {
      if (value = arg[value4], value < 127 && charset) {
        let value8 = charset[String.fromCharCode(value)];
        value8 && (value = value8.charCodeAt(0));
      }
      let value5 = this._unicodeService.charProperties(value, precedingJoinState);
      value2 = Class_pt.extractWidth(value5);
      let value6 = Class_pt.extractShouldJoin(value5),
        value7 = value6 ? Class_pt.extractWidth(precedingJoinState) : 0;
      if (precedingJoinState = value5, screenReaderMode && this._onA11yChar.fire(fn_at(value)), this._getCurrentLinkId() && this._oscLinkService.addLineToLink(this._getCurrentLinkId(), this._activeBuffer.ybase + this._activeBuffer.y), this._activeBuffer.x + value2 - value7 > cols) {
        if (wraparound) {
          let value8 = value3,
            value9 = this._activeBuffer.x - value7;
          for (this._activeBuffer.x = value7, this._activeBuffer.y++, this._activeBuffer.y === this._activeBuffer.scrollBottom + 1 ? (this._activeBuffer.y--, this._bufferService.scroll(this._eraseAttrData(), !0)) : (this._activeBuffer.y >= this._bufferService.rows && (this._activeBuffer.y = this._bufferService.rows - 1), this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y).isWrapped = !0), value3 = this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y), value7 > 0 && value3 instanceof Class_Wt && value3.copyCellsFrom(value8, value9, 0, value7, !1); value9 < cols;) value8.setCellFromCodepoint(value9++, 0, 1, _curAttrData);
        } else if (this._activeBuffer.x = cols - 1, value2 === 2) continue;
      }
      if (value6 && this._activeBuffer.x) {
        let value8 = value3.getWidth(this._activeBuffer.x - 1) ? 1 : 2;
        value3.addCodepointToCell(this._activeBuffer.x - value8, value, value2);
        for (let value9 = value2 - value7; --value9 >= 0;) value3.setCellFromCodepoint(this._activeBuffer.x++, 0, 0, _curAttrData);
        continue;
      }
      if (insertMode && (value3.insertCells(this._activeBuffer.x, value2 - value7, this._activeBuffer.getNullCell(_curAttrData)), value3.getWidth(cols - 1) === 2 && value3.setCellFromCodepoint(cols - 1, 0, 1, _curAttrData)), value3.setCellFromCodepoint(this._activeBuffer.x++, value, value2, _curAttrData), value2 > 0) for (; --value2;) value3.setCellFromCodepoint(this._activeBuffer.x++, 0, 0, _curAttrData);
    }
    this._parser.precedingJoinState = precedingJoinState, this._activeBuffer.x < cols && arg3 - arg2 > 0 && value3.getWidth(this._activeBuffer.x) === 0 && !value3.hasContent(this._activeBuffer.x) && value3.setCellFromCodepoint(this._activeBuffer.x, 0, 1, _curAttrData), this._dirtyRowTracker.markDirty(this._activeBuffer.y);
  }
  registerCsiHandler(arg, arg2) {
    return arg.final === "t" && !arg.prefix && !arg.intermediates ? this._parser.registerCsiHandler(arg, arg3 => fn_xr(arg3.params[0], this._optionsService.rawOptions.windowOptions) ? arg2(arg3) : !0) : this._parser.registerCsiHandler(arg, arg2);
  }
  registerDcsHandler(arg, arg2) {
    return this._parser.registerDcsHandler(arg, new Class_yr(arg2));
  }
  registerEscHandler(arg, arg2) {
    return this._parser.registerEscHandler(arg, arg2);
  }
  registerOscHandler(arg, arg2) {
    return this._parser.registerOscHandler(arg, new Class_Te(arg2));
  }
  bell() {
    return this._onRequestBell.fire(), !0;
  }
  lineFeed() {
    return this._dirtyRowTracker.markDirty(this._activeBuffer.y), this._optionsService.rawOptions.convertEol && (this._activeBuffer.x = 0), this._activeBuffer.y++, this._activeBuffer.y === this._activeBuffer.scrollBottom + 1 ? (this._activeBuffer.y--, this._bufferService.scroll(this._eraseAttrData())) : this._activeBuffer.y >= this._bufferService.rows ? this._activeBuffer.y = this._bufferService.rows - 1 : this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y).isWrapped = !1, this._activeBuffer.x >= this._bufferService.cols && this._activeBuffer.x--, this._dirtyRowTracker.markDirty(this._activeBuffer.y), this._onLineFeed.fire(), !0;
  }
  carriageReturn() {
    return this._activeBuffer.x = 0, !0;
  }
  backspace() {
    if (!this._coreService.decPrivateModes.reverseWraparound) return this._restrictCursor(), this._activeBuffer.x > 0 && this._activeBuffer.x--, !0;
    if (this._restrictCursor(this._bufferService.cols), this._activeBuffer.x > 0) this._activeBuffer.x--;else if (this._activeBuffer.x === 0 && this._activeBuffer.y > this._activeBuffer.scrollTop && this._activeBuffer.y <= this._activeBuffer.scrollBottom && this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y)?.isWrapped) {
      this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y).isWrapped = !1, this._activeBuffer.y--, this._activeBuffer.x = this._bufferService.cols - 1;
      let value = this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y);
      value.hasWidth(this._activeBuffer.x) && !value.hasContent(this._activeBuffer.x) && this._activeBuffer.x--;
    }
    return this._restrictCursor(), !0;
  }
  tab() {
    if (this._activeBuffer.x >= this._bufferService.cols) return !0;
    let value = this._activeBuffer.x;
    return this._activeBuffer.x = this._activeBuffer.nextStop(), this._optionsService.rawOptions.screenReaderMode && this._onA11yTab.fire(this._activeBuffer.x - value), !0;
  }
  shiftOut() {
    return this._charsetService.setgLevel(1), !0;
  }
  shiftIn() {
    return this._charsetService.setgLevel(0), !0;
  }
  _restrictCursor(arg = this._bufferService.cols - 1) {
    this._activeBuffer.x = Math.min(arg, Math.max(0, this._activeBuffer.x)), this._activeBuffer.y = this._coreService.decPrivateModes.origin ? Math.min(this._activeBuffer.scrollBottom, Math.max(this._activeBuffer.scrollTop, this._activeBuffer.y)) : Math.min(this._bufferService.rows - 1, Math.max(0, this._activeBuffer.y)), this._dirtyRowTracker.markDirty(this._activeBuffer.y);
  }
  _setCursor(arg, arg2) {
    this._dirtyRowTracker.markDirty(this._activeBuffer.y), this._coreService.decPrivateModes.origin ? (this._activeBuffer.x = arg, this._activeBuffer.y = this._activeBuffer.scrollTop + arg2) : (this._activeBuffer.x = arg, this._activeBuffer.y = arg2), this._restrictCursor(), this._dirtyRowTracker.markDirty(this._activeBuffer.y);
  }
  _moveCursor(arg, arg2) {
    this._restrictCursor(), this._setCursor(this._activeBuffer.x + arg, this._activeBuffer.y + arg2);
  }
  cursorUp(arg) {
    let value = this._activeBuffer.y - this._activeBuffer.scrollTop;
    return value >= 0 ? this._moveCursor(0, -Math.min(value, arg.params[0] || 1)) : this._moveCursor(0, -(arg.params[0] || 1)), !0;
  }
  cursorDown(arg) {
    let value = this._activeBuffer.scrollBottom - this._activeBuffer.y;
    return value >= 0 ? this._moveCursor(0, Math.min(value, arg.params[0] || 1)) : this._moveCursor(0, arg.params[0] || 1), !0;
  }
  cursorForward(arg) {
    return this._moveCursor(arg.params[0] || 1, 0), !0;
  }
  cursorBackward(arg) {
    return this._moveCursor(-(arg.params[0] || 1), 0), !0;
  }
  cursorNextLine(arg) {
    return this.cursorDown(arg), this._activeBuffer.x = 0, !0;
  }
  cursorPrecedingLine(arg) {
    return this.cursorUp(arg), this._activeBuffer.x = 0, !0;
  }
  cursorCharAbsolute(arg) {
    return this._setCursor((arg.params[0] || 1) - 1, this._activeBuffer.y), !0;
  }
  cursorPosition(arg) {
    return this._setCursor(arg.length >= 2 ? (arg.params[1] || 1) - 1 : 0, (arg.params[0] || 1) - 1), !0;
  }
  charPosAbsolute(arg) {
    return this._setCursor((arg.params[0] || 1) - 1, this._activeBuffer.y), !0;
  }
  hPositionRelative(arg) {
    return this._moveCursor(arg.params[0] || 1, 0), !0;
  }
  linePosAbsolute(arg) {
    return this._setCursor(this._activeBuffer.x, (arg.params[0] || 1) - 1), !0;
  }
  vPositionRelative(arg) {
    return this._moveCursor(0, arg.params[0] || 1), !0;
  }
  hVPosition(arg) {
    return this.cursorPosition(arg), !0;
  }
  tabClear(arg) {
    let value = arg.params[0];
    return value === 0 ? delete this._activeBuffer.tabs[this._activeBuffer.x] : value === 3 && (this._activeBuffer.tabs = {}), !0;
  }
  cursorForwardTab(arg) {
    if (this._activeBuffer.x >= this._bufferService.cols) return !0;
    let value = arg.params[0] || 1;
    for (; value--;) this._activeBuffer.x = this._activeBuffer.nextStop();
    return !0;
  }
  cursorBackwardTab(arg) {
    if (this._activeBuffer.x >= this._bufferService.cols) return !0;
    let value = arg.params[0] || 1;
    for (; value--;) this._activeBuffer.x = this._activeBuffer.prevStop();
    return !0;
  }
  selectProtected(arg) {
    let value = arg.params[0];
    return value === 1 && (this._curAttrData.bg |= 536870912), (value === 2 || value === 0) && (this._curAttrData.bg &= -536870913), !0;
  }
  _eraseInBufferLine(arg, arg2, arg3, arg4 = !1, arg5 = !1) {
    let value = this._activeBuffer.lines.get(this._activeBuffer.ybase + arg);
    value.replaceCells(arg2, arg3, this._activeBuffer.getNullCell(this._eraseAttrData()), arg5), arg4 && (value.isWrapped = !1);
  }
  _resetBufferLine(arg, arg2 = !1) {
    let value = this._activeBuffer.lines.get(this._activeBuffer.ybase + arg);
    value && (value.fill(this._activeBuffer.getNullCell(this._eraseAttrData()), arg2), this._bufferService.buffer.clearMarkers(this._activeBuffer.ybase + arg), value.isWrapped = !1);
  }
  eraseInDisplay(arg, arg2 = !1) {
    this._restrictCursor(this._bufferService.cols);
    let rows;
    switch (arg.params[0]) {
      case 0:
        for (rows = this._activeBuffer.y, this._dirtyRowTracker.markDirty(rows), this._eraseInBufferLine(rows++, this._activeBuffer.x, this._bufferService.cols, this._activeBuffer.x === 0, arg2); rows < this._bufferService.rows; rows++) this._resetBufferLine(rows, arg2);
        this._dirtyRowTracker.markDirty(rows);
        break;
      case 1:
        for (rows = this._activeBuffer.y, this._dirtyRowTracker.markDirty(rows), this._eraseInBufferLine(rows, 0, this._activeBuffer.x + 1, !0, arg2), this._activeBuffer.x + 1 >= this._bufferService.cols && (this._activeBuffer.lines.get(rows + 1).isWrapped = !1); rows--;) this._resetBufferLine(rows, arg2);
        this._dirtyRowTracker.markDirty(0);
        break;
      case 2:
        if (this._optionsService.rawOptions.scrollOnEraseInDisplay) {
          for (rows = this._bufferService.rows, this._dirtyRowTracker.markRangeDirty(0, rows - 1); rows-- && !this._activeBuffer.lines.get(this._activeBuffer.ybase + rows)?.getTrimmedLength(););
          for (; rows >= 0; rows--) this._bufferService.scroll(this._eraseAttrData());
        } else {
          for (rows = this._bufferService.rows, this._dirtyRowTracker.markDirty(rows - 1); rows--;) this._resetBufferLine(rows, arg2);
          this._dirtyRowTracker.markDirty(0);
        }
        break;
      case 3:
        let value = this._activeBuffer.lines.length - this._bufferService.rows;
        value > 0 && (this._activeBuffer.lines.trimStart(value), this._activeBuffer.ybase = Math.max(this._activeBuffer.ybase - value, 0), this._activeBuffer.ydisp = Math.max(this._activeBuffer.ydisp - value, 0), this._onScroll.fire(0));
        break;
    }
    return !0;
  }
  eraseInLine(arg, arg2 = !1) {
    switch (this._restrictCursor(this._bufferService.cols), arg.params[0]) {
      case 0:
        this._eraseInBufferLine(this._activeBuffer.y, this._activeBuffer.x, this._bufferService.cols, this._activeBuffer.x === 0, arg2);
        break;
      case 1:
        this._eraseInBufferLine(this._activeBuffer.y, 0, this._activeBuffer.x + 1, !1, arg2);
        break;
      case 2:
        this._eraseInBufferLine(this._activeBuffer.y, 0, this._bufferService.cols, !0, arg2);
        break;
    }
    return this._dirtyRowTracker.markDirty(this._activeBuffer.y), !0;
  }
  insertLines(arg) {
    this._restrictCursor();
    let value = arg.params[0] || 1;
    if (this._activeBuffer.y > this._activeBuffer.scrollBottom || this._activeBuffer.y < this._activeBuffer.scrollTop) return !0;
    let value2 = this._activeBuffer.ybase + this._activeBuffer.y,
      value3 = this._bufferService.rows - 1 - this._activeBuffer.scrollBottom,
      value4 = this._bufferService.rows - 1 + this._activeBuffer.ybase - value3 + 1;
    for (; value--;) this._activeBuffer.lines.splice(value4 - 1, 1), this._activeBuffer.lines.splice(value2, 0, this._activeBuffer.getBlankLine(this._eraseAttrData()));
    return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.y, this._activeBuffer.scrollBottom), this._activeBuffer.x = 0, !0;
  }
  deleteLines(arg) {
    this._restrictCursor();
    let value = arg.params[0] || 1;
    if (this._activeBuffer.y > this._activeBuffer.scrollBottom || this._activeBuffer.y < this._activeBuffer.scrollTop) return !0;
    let value2 = this._activeBuffer.ybase + this._activeBuffer.y,
      value3;
    for (value3 = this._bufferService.rows - 1 - this._activeBuffer.scrollBottom, value3 = this._bufferService.rows - 1 + this._activeBuffer.ybase - value3; value--;) this._activeBuffer.lines.splice(value2, 1), this._activeBuffer.lines.splice(value3, 0, this._activeBuffer.getBlankLine(this._eraseAttrData()));
    return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.y, this._activeBuffer.scrollBottom), this._activeBuffer.x = 0, !0;
  }
  insertChars(arg) {
    this._restrictCursor();
    let value = this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y);
    return value && (value.insertCells(this._activeBuffer.x, arg.params[0] || 1, this._activeBuffer.getNullCell(this._eraseAttrData())), this._dirtyRowTracker.markDirty(this._activeBuffer.y)), !0;
  }
  deleteChars(arg) {
    this._restrictCursor();
    let value = this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y);
    return value && (value.deleteCells(this._activeBuffer.x, arg.params[0] || 1, this._activeBuffer.getNullCell(this._eraseAttrData())), this._dirtyRowTracker.markDirty(this._activeBuffer.y)), !0;
  }
  scrollUp(arg) {
    let value = arg.params[0] || 1;
    for (; value--;) this._activeBuffer.lines.splice(this._activeBuffer.ybase + this._activeBuffer.scrollTop, 1), this._activeBuffer.lines.splice(this._activeBuffer.ybase + this._activeBuffer.scrollBottom, 0, this._activeBuffer.getBlankLine(this._eraseAttrData()));
    return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop, this._activeBuffer.scrollBottom), !0;
  }
  scrollDown(arg) {
    let value = arg.params[0] || 1;
    for (; value--;) this._activeBuffer.lines.splice(this._activeBuffer.ybase + this._activeBuffer.scrollBottom, 1), this._activeBuffer.lines.splice(this._activeBuffer.ybase + this._activeBuffer.scrollTop, 0, this._activeBuffer.getBlankLine(const_re));
    return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop, this._activeBuffer.scrollBottom), !0;
  }
  scrollLeft(arg) {
    if (this._activeBuffer.y > this._activeBuffer.scrollBottom || this._activeBuffer.y < this._activeBuffer.scrollTop) return !0;
    let value = arg.params[0] || 1;
    for (let scrollTop = this._activeBuffer.scrollTop; scrollTop <= this._activeBuffer.scrollBottom; ++scrollTop) {
      let value2 = this._activeBuffer.lines.get(this._activeBuffer.ybase + scrollTop);
      value2.deleteCells(0, value, this._activeBuffer.getNullCell(this._eraseAttrData())), value2.isWrapped = !1;
    }
    return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop, this._activeBuffer.scrollBottom), !0;
  }
  scrollRight(arg) {
    if (this._activeBuffer.y > this._activeBuffer.scrollBottom || this._activeBuffer.y < this._activeBuffer.scrollTop) return !0;
    let value = arg.params[0] || 1;
    for (let scrollTop = this._activeBuffer.scrollTop; scrollTop <= this._activeBuffer.scrollBottom; ++scrollTop) {
      let value2 = this._activeBuffer.lines.get(this._activeBuffer.ybase + scrollTop);
      value2.insertCells(0, value, this._activeBuffer.getNullCell(this._eraseAttrData())), value2.isWrapped = !1;
    }
    return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop, this._activeBuffer.scrollBottom), !0;
  }
  insertColumns(arg) {
    if (this._activeBuffer.y > this._activeBuffer.scrollBottom || this._activeBuffer.y < this._activeBuffer.scrollTop) return !0;
    let value = arg.params[0] || 1;
    for (let scrollTop = this._activeBuffer.scrollTop; scrollTop <= this._activeBuffer.scrollBottom; ++scrollTop) {
      let value2 = this._activeBuffer.lines.get(this._activeBuffer.ybase + scrollTop);
      value2.insertCells(this._activeBuffer.x, value, this._activeBuffer.getNullCell(this._eraseAttrData())), value2.isWrapped = !1;
    }
    return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop, this._activeBuffer.scrollBottom), !0;
  }
  deleteColumns(arg) {
    if (this._activeBuffer.y > this._activeBuffer.scrollBottom || this._activeBuffer.y < this._activeBuffer.scrollTop) return !0;
    let value = arg.params[0] || 1;
    for (let scrollTop = this._activeBuffer.scrollTop; scrollTop <= this._activeBuffer.scrollBottom; ++scrollTop) {
      let value2 = this._activeBuffer.lines.get(this._activeBuffer.ybase + scrollTop);
      value2.deleteCells(this._activeBuffer.x, value, this._activeBuffer.getNullCell(this._eraseAttrData())), value2.isWrapped = !1;
    }
    return this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop, this._activeBuffer.scrollBottom), !0;
  }
  eraseChars(arg) {
    this._restrictCursor();
    let value = this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y);
    return value && (value.replaceCells(this._activeBuffer.x, this._activeBuffer.x + (arg.params[0] || 1), this._activeBuffer.getNullCell(this._eraseAttrData())), this._dirtyRowTracker.markDirty(this._activeBuffer.y)), !0;
  }
  repeatPrecedingCharacter(arg) {
    let precedingJoinState = this._parser.precedingJoinState;
    if (!precedingJoinState) return !0;
    let value = arg.params[0] || 1,
      value2 = Class_pt.extractWidth(precedingJoinState),
      value3 = this._activeBuffer.x - value2,
      string = this._activeBuffer.lines.get(this._activeBuffer.ybase + this._activeBuffer.y).getString(value3),
      uint32Array = new Uint32Array(string.length * value),
      count = 0;
    for (let count2 = 0; count2 < string.length;) {
      let value5 = string.codePointAt(count2) || 0;
      uint32Array[count++] = value5, count2 += value5 > 65535 ? 2 : 1;
    }
    let value4 = count;
    for (let count2 = 1; count2 < value; ++count2) uint32Array.copyWithin(value4, 0, count), value4 += count;
    return this.print(uint32Array, 0, value4), !0;
  }
  sendDeviceAttributesPrimary(arg) {
    return arg.params[0] > 0 || (this._is("xterm") || this._is("rxvt-unicode") || this._is("screen") ? this._coreService.triggerDataEvent(const_v.ESC + "[?1;2c") : this._is("linux") && this._coreService.triggerDataEvent(const_v.ESC + "[?6c")), !0;
  }
  sendDeviceAttributesSecondary(arg) {
    return arg.params[0] > 0 || (this._is("xterm") ? this._coreService.triggerDataEvent(const_v.ESC + "[>0;276;0c") : this._is("rxvt-unicode") ? this._coreService.triggerDataEvent(const_v.ESC + "[>85;95;0c") : this._is("linux") ? this._coreService.triggerDataEvent(arg.params[0] + "c") : this._is("screen") && this._coreService.triggerDataEvent(const_v.ESC + "[>83;40003;0c")), !0;
  }
  _is(arg) {
    return (this._optionsService.rawOptions.termName + "").indexOf(arg) === 0;
  }
  setMode(arg) {
    for (let count = 0; count < arg.length; count++) switch (arg.params[count]) {
      case 4:
        this._coreService.modes.insertMode = !0;
        break;
      case 20:
        this._optionsService.options.convertEol = !0;
        break;
    }
    return !0;
  }
  setModePrivate(arg) {
    for (let count = 0; count < arg.length; count++) switch (arg.params[count]) {
      case 1:
        this._coreService.decPrivateModes.applicationCursorKeys = !0;
        break;
      case 2:
        this._charsetService.setgCharset(0, const_ft), this._charsetService.setgCharset(1, const_ft), this._charsetService.setgCharset(2, const_ft), this._charsetService.setgCharset(3, const_ft);
        break;
      case 3:
        this._optionsService.rawOptions.windowOptions.setWinLines && (this._bufferService.resize(132, this._bufferService.rows), this._onRequestReset.fire());
        break;
      case 6:
        this._coreService.decPrivateModes.origin = !0, this._setCursor(0, 0);
        break;
      case 7:
        this._coreService.decPrivateModes.wraparound = !0;
        break;
      case 12:
        this._optionsService.options.cursorBlink = !0;
        break;
      case 45:
        this._coreService.decPrivateModes.reverseWraparound = !0;
        break;
      case 66:
        this._logService.debug("Serial port requested application keypad."), this._coreService.decPrivateModes.applicationKeypad = !0, this._onRequestSyncScrollBar.fire();
        break;
      case 9:
        this._coreMouseService.activeProtocol = "X10";
        break;
      case 1e3:
        this._coreMouseService.activeProtocol = "VT200";
        break;
      case 1002:
        this._coreMouseService.activeProtocol = "DRAG";
        break;
      case 1003:
        this._coreMouseService.activeProtocol = "ANY";
        break;
      case 1004:
        this._coreService.decPrivateModes.sendFocus = !0, this._onRequestSendFocus.fire();
        break;
      case 1005:
        this._logService.debug("DECSET 1005 not supported (see #2507)");
        break;
      case 1006:
        this._coreMouseService.activeEncoding = "SGR";
        break;
      case 1015:
        this._logService.debug("DECSET 1015 not supported (see #2507)");
        break;
      case 1016:
        this._coreMouseService.activeEncoding = "SGR_PIXELS";
        break;
      case 25:
        this._coreService.isCursorHidden = !1;
        break;
      case 1048:
        this.saveCursor();
        break;
      case 1049:
        this.saveCursor();
      case 47:
      case 1047:
        this._bufferService.buffers.activateAltBuffer(this._eraseAttrData()), this._coreService.isCursorInitialized = !0, this._onRequestRefreshRows.fire(void 0), this._onRequestSyncScrollBar.fire();
        break;
      case 2004:
        this._coreService.decPrivateModes.bracketedPasteMode = !0;
        break;
      case 2026:
        this._coreService.decPrivateModes.synchronizedOutput = !0;
        break;
    }
    return !0;
  }
  resetMode(arg) {
    for (let count = 0; count < arg.length; count++) switch (arg.params[count]) {
      case 4:
        this._coreService.modes.insertMode = !1;
        break;
      case 20:
        this._optionsService.options.convertEol = !1;
        break;
    }
    return !0;
  }
  resetModePrivate(arg) {
    for (let count = 0; count < arg.length; count++) switch (arg.params[count]) {
      case 1:
        this._coreService.decPrivateModes.applicationCursorKeys = !1;
        break;
      case 3:
        this._optionsService.rawOptions.windowOptions.setWinLines && (this._bufferService.resize(80, this._bufferService.rows), this._onRequestReset.fire());
        break;
      case 6:
        this._coreService.decPrivateModes.origin = !1, this._setCursor(0, 0);
        break;
      case 7:
        this._coreService.decPrivateModes.wraparound = !1;
        break;
      case 12:
        this._optionsService.options.cursorBlink = !1;
        break;
      case 45:
        this._coreService.decPrivateModes.reverseWraparound = !1;
        break;
      case 66:
        this._logService.debug("Switching back to normal keypad."), this._coreService.decPrivateModes.applicationKeypad = !1, this._onRequestSyncScrollBar.fire();
        break;
      case 9:
      case 1e3:
      case 1002:
      case 1003:
        this._coreMouseService.activeProtocol = "NONE";
        break;
      case 1004:
        this._coreService.decPrivateModes.sendFocus = !1;
        break;
      case 1005:
        this._logService.debug("DECRST 1005 not supported (see #2507)");
        break;
      case 1006:
        this._coreMouseService.activeEncoding = "DEFAULT";
        break;
      case 1015:
        this._logService.debug("DECRST 1015 not supported (see #2507)");
        break;
      case 1016:
        this._coreMouseService.activeEncoding = "DEFAULT";
        break;
      case 25:
        this._coreService.isCursorHidden = !0;
        break;
      case 1048:
        this.restoreCursor();
        break;
      case 1049:
      case 47:
      case 1047:
        this._bufferService.buffers.activateNormalBuffer(), arg.params[count] === 1049 && this.restoreCursor(), this._coreService.isCursorInitialized = !0, this._onRequestRefreshRows.fire(void 0), this._onRequestSyncScrollBar.fire();
        break;
      case 2004:
        this._coreService.decPrivateModes.bracketedPasteMode = !1;
        break;
      case 2026:
        this._coreService.decPrivateModes.synchronizedOutput = !1, this._onRequestRefreshRows.fire(void 0);
        break;
    }
    return !0;
  }
  requestMode(arg, arg2) {
    let value;
    (arg3 => (arg3[arg3.NOT_RECOGNIZED = 0] = "NOT_RECOGNIZED", arg3[arg3.SET = 1] = "SET", arg3[arg3.RESET = 2] = "RESET", arg3[arg3.PERMANENTLY_SET = 3] = "PERMANENTLY_SET", arg3[arg3.PERMANENTLY_RESET = 4] = "PERMANENTLY_RESET"))(value ||= {});
    let decPrivateModes = this._coreService.decPrivateModes,
      {
        activeProtocol,
        activeEncoding
      } = this._coreMouseService,
      _coreService = this._coreService,
      {
        buffers,
        cols
      } = this._bufferService,
      {
        active,
        alt
      } = buffers,
      rawOptions = this._optionsService.rawOptions,
      fn = (arg3, arg4) => (_coreService.triggerDataEvent(`${const_v.ESC}[${arg2 ? "" : "?"}${arg3};${arg4}$y`), !0),
      fn2 = arg3 => arg3 ? 1 : 2,
      value2 = arg.params[0];
    return arg2 ? value2 === 2 ? fn(value2, 4) : value2 === 4 ? fn(value2, fn2(_coreService.modes.insertMode)) : value2 === 12 ? fn(value2, 3) : value2 === 20 ? fn(value2, fn2(rawOptions.convertEol)) : fn(value2, 0) : value2 === 1 ? fn(value2, fn2(decPrivateModes.applicationCursorKeys)) : value2 === 3 ? fn(value2, rawOptions.windowOptions.setWinLines ? cols === 80 ? 2 : cols === 132 ? 1 : 0 : 0) : value2 === 6 ? fn(value2, fn2(decPrivateModes.origin)) : value2 === 7 ? fn(value2, fn2(decPrivateModes.wraparound)) : value2 === 8 ? fn(value2, 3) : value2 === 9 ? fn(value2, fn2(activeProtocol === "X10")) : value2 === 12 ? fn(value2, fn2(rawOptions.cursorBlink)) : value2 === 25 ? fn(value2, fn2(!_coreService.isCursorHidden)) : value2 === 45 ? fn(value2, fn2(decPrivateModes.reverseWraparound)) : value2 === 66 ? fn(value2, fn2(decPrivateModes.applicationKeypad)) : value2 === 67 ? fn(value2, 4) : value2 === 1e3 ? fn(value2, fn2(activeProtocol === "VT200")) : value2 === 1002 ? fn(value2, fn2(activeProtocol === "DRAG")) : value2 === 1003 ? fn(value2, fn2(activeProtocol === "ANY")) : value2 === 1004 ? fn(value2, fn2(decPrivateModes.sendFocus)) : value2 === 1005 ? fn(value2, 4) : value2 === 1006 ? fn(value2, fn2(activeEncoding === "SGR")) : value2 === 1015 ? fn(value2, 4) : value2 === 1016 ? fn(value2, fn2(activeEncoding === "SGR_PIXELS")) : value2 === 1048 ? fn(value2, 1) : value2 === 47 || value2 === 1047 || value2 === 1049 ? fn(value2, fn2(active === alt)) : value2 === 2004 ? fn(value2, fn2(decPrivateModes.bracketedPasteMode)) : value2 === 2026 ? fn(value2, fn2(decPrivateModes.synchronizedOutput)) : fn(value2, 0);
  }
  _updateAttrColor(arg, arg2, arg3, arg4, arg5) {
    return arg2 === 2 ? (arg |= 50331648, arg &= -16777216, arg |= Class_Yt.fromColorRGB([arg3, arg4, arg5])) : arg2 === 5 && (arg &= -50331904, arg |= 33554432 | arg3 & 255), arg;
  }
  _extractColor(arg, arg2, arg3) {
    let list = [0, 0, -1, 0, 0, 0],
      count = 0,
      count2 = 0;
    do {
      if (list[count2 + count] = arg.params[arg2 + count2], arg.hasSubParams(arg2 + count2)) {
        let subParams = arg.getSubParams(arg2 + count2),
          count3 = 0;
        do list[1] === 5 && (count = 1), list[count2 + count3 + 1 + count] = subParams[count3]; while (++count3 < subParams.length && count3 + count2 + 1 + count < list.length);
        break;
      }
      if (list[1] === 5 && count2 + count >= 2 || list[1] === 2 && count2 + count >= 5) break;
      list[1] && (count = 1);
    } while (++count2 + arg2 < arg.length && count2 + count < list.length);
    for (let count3 = 2; count3 < list.length; ++count3) list[count3] === -1 && (list[count3] = 0);
    switch (list[0]) {
      case 38:
        arg3.fg = this._updateAttrColor(arg3.fg, list[1], list[3], list[4], list[5]);
        break;
      case 48:
        arg3.bg = this._updateAttrColor(arg3.bg, list[1], list[3], list[4], list[5]);
        break;
      case 58:
        arg3.extended = arg3.extended.clone(), arg3.extended.underlineColor = this._updateAttrColor(arg3.extended.underlineColor, list[1], list[3], list[4], list[5]);
    }
    return count2;
  }
  _processUnderline(underlineStyle, arg) {
    arg.extended = arg.extended.clone(), (!~underlineStyle || underlineStyle > 5) && (underlineStyle = 1), arg.extended.underlineStyle = underlineStyle, arg.fg |= 268435456, underlineStyle === 0 && (arg.fg &= -268435457), arg.updateExtended();
  }
  _processSGR0(arg) {
    arg.fg = const_re.fg, arg.bg = const_re.bg, arg.extended = arg.extended.clone(), arg.extended.underlineStyle = 0, arg.extended.underlineColor &= -67108864, arg.updateExtended();
  }
  charAttributes(arg) {
    if (arg.length === 1 && arg.params[0] === 0) return this._processSGR0(this._curAttrData), !0;
    let length = arg.length,
      value,
      _curAttrData = this._curAttrData;
    for (let count = 0; count < length; count++) value = arg.params[count], value >= 30 && value <= 37 ? (_curAttrData.fg &= -50331904, _curAttrData.fg |= 16777216 | value - 30) : value >= 40 && value <= 47 ? (_curAttrData.bg &= -50331904, _curAttrData.bg |= 16777216 | value - 40) : value >= 90 && value <= 97 ? (_curAttrData.fg &= -50331904, _curAttrData.fg |= 16777216 | value - 90 | 8) : value >= 100 && value <= 107 ? (_curAttrData.bg &= -50331904, _curAttrData.bg |= 16777216 | value - 100 | 8) : value === 0 ? this._processSGR0(_curAttrData) : value === 1 ? _curAttrData.fg |= 134217728 : value === 3 ? _curAttrData.bg |= 67108864 : value === 4 ? (_curAttrData.fg |= 268435456, this._processUnderline(arg.hasSubParams(count) ? arg.getSubParams(count)[0] : 1, _curAttrData)) : value === 5 ? _curAttrData.fg |= 536870912 : value === 7 ? _curAttrData.fg |= 67108864 : value === 8 ? _curAttrData.fg |= 1073741824 : value === 9 ? _curAttrData.fg |= 2147483648 : value === 2 ? _curAttrData.bg |= 134217728 : value === 21 ? this._processUnderline(2, _curAttrData) : value === 22 ? (_curAttrData.fg &= -134217729, _curAttrData.bg &= -134217729) : value === 23 ? _curAttrData.bg &= -67108865 : value === 24 ? (_curAttrData.fg &= -268435457, this._processUnderline(0, _curAttrData)) : value === 25 ? _curAttrData.fg &= -536870913 : value === 27 ? _curAttrData.fg &= -67108865 : value === 28 ? _curAttrData.fg &= -1073741825 : value === 29 ? _curAttrData.fg &= 2147483647 : value === 39 ? (_curAttrData.fg &= -67108864, _curAttrData.fg |= const_re.fg & 16777215) : value === 49 ? (_curAttrData.bg &= -67108864, _curAttrData.bg |= const_re.bg & 16777215) : value === 38 || value === 48 || value === 58 ? count += this._extractColor(arg, count, _curAttrData) : value === 53 ? _curAttrData.bg |= 1073741824 : value === 55 ? _curAttrData.bg &= -1073741825 : value === 59 ? (_curAttrData.extended = _curAttrData.extended.clone(), _curAttrData.extended.underlineColor = -1, _curAttrData.updateExtended()) : value === 100 ? (_curAttrData.fg &= -67108864, _curAttrData.fg |= const_re.fg & 16777215, _curAttrData.bg &= -67108864, _curAttrData.bg |= const_re.bg & 16777215) : this._logService.debug("Unknown SGR attribute: %d.", value);
    return !0;
  }
  deviceStatus(arg) {
    switch (arg.params[0]) {
      case 5:
        this._coreService.triggerDataEvent(`${const_v.ESC}[0n`);
        break;
      case 6:
        let value = this._activeBuffer.y + 1,
          value2 = this._activeBuffer.x + 1;
        this._coreService.triggerDataEvent(`${const_v.ESC}[${value};${value2}R`);
        break;
    }
    return !0;
  }
  deviceStatusPrivate(arg) {
    if (arg.params[0] === 6) {
      let value = this._activeBuffer.y + 1,
        value2 = this._activeBuffer.x + 1;
      this._coreService.triggerDataEvent(`${const_v.ESC}[?${value};${value2}R`);
    }
    return !0;
  }
  softReset(arg) {
    return this._coreService.isCursorHidden = !1, this._onRequestSyncScrollBar.fire(), this._activeBuffer.scrollTop = 0, this._activeBuffer.scrollBottom = this._bufferService.rows - 1, this._curAttrData = const_re.clone(), this._coreService.reset(), this._charsetService.reset(), this._activeBuffer.savedX = 0, this._activeBuffer.savedY = this._activeBuffer.ybase, this._activeBuffer.savedCurAttrData.fg = this._curAttrData.fg, this._activeBuffer.savedCurAttrData.bg = this._curAttrData.bg, this._activeBuffer.savedCharset = this._charsetService.charset, this._coreService.decPrivateModes.origin = !1, !0;
  }
  setCursorStyle(arg) {
    let value = arg.length === 0 ? 1 : arg.params[0];
    if (value === 0) this._coreService.decPrivateModes.cursorStyle = void 0, this._coreService.decPrivateModes.cursorBlink = void 0;else {
      switch (value) {
        case 1:
        case 2:
          this._coreService.decPrivateModes.cursorStyle = "block";
          break;
        case 3:
        case 4:
          this._coreService.decPrivateModes.cursorStyle = "underline";
          break;
        case 5:
        case 6:
          this._coreService.decPrivateModes.cursorStyle = "bar";
          break;
      }
      let cursorBlink = value % 2 === 1;
      this._coreService.decPrivateModes.cursorBlink = cursorBlink;
    }
    return !0;
  }
  setScrollRegion(arg) {
    let value = arg.params[0] || 1,
      rows;
    return (arg.length < 2 || (rows = arg.params[1]) > this._bufferService.rows || rows === 0) && (rows = this._bufferService.rows), rows > value && (this._activeBuffer.scrollTop = value - 1, this._activeBuffer.scrollBottom = rows - 1, this._setCursor(0, 0)), !0;
  }
  windowOptions(arg) {
    if (!fn_xr(arg.params[0], this._optionsService.rawOptions.windowOptions)) return !0;
    let value = arg.length > 1 ? arg.params[1] : 0;
    switch (arg.params[0]) {
      case 14:
        value !== 2 && this._onRequestWindowsOptionsReport.fire(0);
        break;
      case 16:
        this._onRequestWindowsOptionsReport.fire(1);
        break;
      case 18:
        this._bufferService && this._coreService.triggerDataEvent(`${const_v.ESC}[8;${this._bufferService.rows};${this._bufferService.cols}t`);
        break;
      case 22:
        (value === 0 || value === 2) && (this._windowTitleStack.push(this._windowTitle), this._windowTitleStack.length > const_kr && this._windowTitleStack.shift()), (value === 0 || value === 1) && (this._iconNameStack.push(this._iconName), this._iconNameStack.length > const_kr && this._iconNameStack.shift());
        break;
      case 23:
        (value === 0 || value === 2) && this._windowTitleStack.length && this.setTitle(this._windowTitleStack.pop()), (value === 0 || value === 1) && this._iconNameStack.length && this.setIconName(this._iconNameStack.pop());
        break;
    }
    return !0;
  }
  saveCursor(arg) {
    return this._activeBuffer.savedX = this._activeBuffer.x, this._activeBuffer.savedY = this._activeBuffer.ybase + this._activeBuffer.y, this._activeBuffer.savedCurAttrData.fg = this._curAttrData.fg, this._activeBuffer.savedCurAttrData.bg = this._curAttrData.bg, this._activeBuffer.savedCharset = this._charsetService.charset, !0;
  }
  restoreCursor(arg) {
    return this._activeBuffer.x = this._activeBuffer.savedX || 0, this._activeBuffer.y = Math.max(this._activeBuffer.savedY - this._activeBuffer.ybase, 0), this._curAttrData.fg = this._activeBuffer.savedCurAttrData.fg, this._curAttrData.bg = this._activeBuffer.savedCurAttrData.bg, this._charsetService.charset = this._savedCharset, this._activeBuffer.savedCharset && (this._charsetService.charset = this._activeBuffer.savedCharset), this._restrictCursor(), !0;
  }
  setTitle(_windowTitle) {
    return this._windowTitle = _windowTitle, this._onTitleChange.fire(_windowTitle), !0;
  }
  setIconName(_iconName) {
    return this._iconName = _iconName, !0;
  }
  setOrReportIndexedColor(arg) {
    let list = [],
      value = arg.split(";");
    for (; value.length > 1;) {
      let value2 = value.shift(),
        value3 = value.shift();
      if (/^\d+$/.exec(value2)) {
        let index = parseInt(value2);
        if (fn_Dr(index)) if (value3 === "?") list.push({
          type: 0,
          index
        });else {
          let color4 = fn_Cr(value3);
          color4 && list.push({
            type: 1,
            index,
            color: color4
          });
        }
      }
    }
    return list.length && this._onColor.fire(list), !0;
  }
  setHyperlink(arg) {
    let value = arg.indexOf(";");
    if (value === -1) return !0;
    let value2 = arg.slice(0, value).trim(),
      value3 = arg.slice(value + 1);
    return value3 ? this._createHyperlink(value2, value3) : value2.trim() ? !1 : this._finishHyperlink();
  }
  _createHyperlink(arg, uri) {
    this._getCurrentLinkId() && this._finishHyperlink();
    let value = arg.split(":"),
      id,
      index = value.findIndex(item => item.startsWith("id="));
    return index !== -1 && (id = value[index].slice(3) || void 0), this._curAttrData.extended = this._curAttrData.extended.clone(), this._curAttrData.extended.urlId = this._oscLinkService.registerLink({
      id,
      uri
    }), this._curAttrData.updateExtended(), !0;
  }
  _finishHyperlink() {
    return this._curAttrData.extended = this._curAttrData.extended.clone(), this._curAttrData.extended.urlId = 0, this._curAttrData.updateExtended(), !0;
  }
  _setOrReportSpecialColor(arg, arg2) {
    let value = arg.split(";");
    for (let count = 0; count < value.length && !(arg2 >= this._specialColors.length); ++count, ++arg2) if (value[count] === "?") this._onColor.fire([{
      type: 0,
      index: this._specialColors[arg2]
    }]);else {
      let color4 = fn_Cr(value[count]);
      color4 && this._onColor.fire([{
        type: 1,
        index: this._specialColors[arg2],
        color: color4
      }]);
    }
    return !0;
  }
  setOrReportFgColor(arg) {
    return this._setOrReportSpecialColor(arg, 0);
  }
  setOrReportBgColor(arg) {
    return this._setOrReportSpecialColor(arg, 1);
  }
  setOrReportCursorColor(arg) {
    return this._setOrReportSpecialColor(arg, 2);
  }
  restoreIndexedColor(arg) {
    if (!arg) return this._onColor.fire([{
      type: 2
    }]), !0;
    let list = [],
      value = arg.split(";");
    for (let count = 0; count < value.length; ++count) if (/^\d+$/.exec(value[count])) {
      let index = parseInt(value[count]);
      fn_Dr(index) && list.push({
        type: 2,
        index
      });
    }
    return list.length && this._onColor.fire(list), !0;
  }
  restoreFgColor(arg) {
    return this._onColor.fire([{
      type: 2,
      index: 256
    }]), !0;
  }
  restoreBgColor(arg) {
    return this._onColor.fire([{
      type: 2,
      index: 257
    }]), !0;
  }
  restoreCursorColor(arg) {
    return this._onColor.fire([{
      type: 2,
      index: 258
    }]), !0;
  }
  nextLine() {
    return this._activeBuffer.x = 0, this.index(), !0;
  }
  keypadApplicationMode() {
    return this._logService.debug("Serial port requested application keypad."), this._coreService.decPrivateModes.applicationKeypad = !0, this._onRequestSyncScrollBar.fire(), !0;
  }
  keypadNumericMode() {
    return this._logService.debug("Switching back to normal keypad."), this._coreService.decPrivateModes.applicationKeypad = !1, this._onRequestSyncScrollBar.fire(), !0;
  }
  selectDefaultCharset() {
    return this._charsetService.setgLevel(0), this._charsetService.setgCharset(0, const_ft), !0;
  }
  selectCharset(arg) {
    return arg.length !== 2 ? (this.selectDefaultCharset(), !0) : (arg[0] === "/" || this._charsetService.setgCharset(const_Jl2[arg[0]], const_he[arg[1]] || const_ft), !0);
  }
  index() {
    return this._restrictCursor(), this._activeBuffer.y++, this._activeBuffer.y === this._activeBuffer.scrollBottom + 1 ? (this._activeBuffer.y--, this._bufferService.scroll(this._eraseAttrData())) : this._activeBuffer.y >= this._bufferService.rows && (this._activeBuffer.y = this._bufferService.rows - 1), this._restrictCursor(), !0;
  }
  tabSet() {
    return this._activeBuffer.tabs[this._activeBuffer.x] = !0, !0;
  }
  reverseIndex() {
    if (this._restrictCursor(), this._activeBuffer.y === this._activeBuffer.scrollTop) {
      let value = this._activeBuffer.scrollBottom - this._activeBuffer.scrollTop;
      this._activeBuffer.lines.shiftElements(this._activeBuffer.ybase + this._activeBuffer.y, value, 1), this._activeBuffer.lines.set(this._activeBuffer.ybase + this._activeBuffer.y, this._activeBuffer.getBlankLine(this._eraseAttrData())), this._dirtyRowTracker.markRangeDirty(this._activeBuffer.scrollTop, this._activeBuffer.scrollBottom);
    } else this._activeBuffer.y--, this._restrictCursor();
    return !0;
  }
  fullReset() {
    return this._parser.reset(), this._onRequestReset.fire(), !0;
  }
  reset() {
    this._curAttrData = const_re.clone(), this._eraseAttrDataInternal = const_re.clone();
  }
  _eraseAttrData() {
    return this._eraseAttrDataInternal.bg &= -67108864, this._eraseAttrDataInternal.bg |= this._curAttrData.bg & 67108863, this._eraseAttrDataInternal;
  }
  setgLevel(arg) {
    return this._charsetService.setgLevel(arg), !0;
  }
  screenAlignmentPattern() {
    let value = new Class_He();
    value.content = 1 << 22 | 69, value.fg = this._curAttrData.fg, value.bg = this._curAttrData.bg, this._setCursor(0, 0);
    for (let count = 0; count < this._bufferService.rows; ++count) {
      let value2 = this._activeBuffer.ybase + this._activeBuffer.y + count,
        value3 = this._activeBuffer.lines.get(value2);
      value3 && (value3.fill(value), value3.isWrapped = !1);
    }
    return this._dirtyRowTracker.markAllDirty(), this._setCursor(0, 0), !0;
  }
  requestStatusString(arg, arg2) {
    let fn = arg3 => (this._coreService.triggerDataEvent(`${const_v.ESC}${arg3}${const_v.ESC}\\`), !0),
      buffer = this._bufferService.buffer,
      rawOptions = this._optionsService.rawOptions;
    return fn(arg === '"q' ? `P1$r${this._curAttrData.isProtected() ? 1 : 0}"q` : arg === '"p' ? 'P1$r61;1"p' : arg === "r" ? `P1$r${buffer.scrollTop + 1};${buffer.scrollBottom + 1}r` : arg === "m" ? "P1$r0m" : arg === " q" ? `P1$r${{
      block: 2,
      underline: 4,
      bar: 6
    }[rawOptions.cursorStyle] - (rawOptions.cursorBlink ? 1 : 0)} q` : "P0$r");
  }
  markRangeDirty(arg, arg2) {
    this._dirtyRowTracker.markRangeDirty(arg, arg2);
  }
};

var Class_ms = class {
  constructor(_bufferService) {
    this._bufferService = _bufferService, this.clearRange();
  }
  clearRange() {
    this.start = this._bufferService.buffer.y, this.end = this._bufferService.buffer.y;
  }
  markDirty(start) {
    start < this.start ? this.start = start : start > this.end && (this.end = start);
  }
  markRangeDirty(start, end) {
    start > end && (const_Br2 = start, start = end, end = const_Br2), start < this.start && (this.start = start), end > this.end && (this.end = end);
  }
  markAllDirty() {
    this.markRangeDirty(0, this._bufferService.rows - 1);
  }
};

Class_ms = fn_ie([fn_k(0, const_xe)], Class_ms);

function fn_Dr(arg) {
  return 0 <= arg && arg < 256;
}

var const_Ql = 5e7;

var const_Rr = 12;

var const_eh = 50;

var Class_th = class extends Class_H {
  constructor(_action) {
    super(), this._action = _action, this._writeBuffer = [], this._callbacks = [], this._pendingData = 0, this._bufferOffset = 0, this._isSyncWriting = !1, this._syncCalls = 0, this._didUserInput = !1, this._onWriteParsed = this._register(new Class_b()), this.onWriteParsed = this._onWriteParsed.event;
  }
  handleUserInput() {
    this._didUserInput = !0;
  }
  writeSync(arg, arg2) {
    if (arg2 !== void 0 && this._syncCalls > arg2) {
      this._syncCalls = 0;
      return;
    }
    if (this._pendingData += arg.length, this._writeBuffer.push(arg), this._callbacks.push(void 0), this._syncCalls++, this._isSyncWriting) return;
    this._isSyncWriting = !0;
    let value;
    for (; value = this._writeBuffer.shift();) {
      this._action(value);
      let value2 = this._callbacks.shift();
      value2 && value2();
    }
    this._pendingData = 0, this._bufferOffset = 2147483647, this._isSyncWriting = !1, this._syncCalls = 0;
  }
  write(arg, arg2) {
    if (this._pendingData > const_Ql) throw new Error("write data discarded, use flow control to avoid losing data");
    if (!this._writeBuffer.length) {
      if (this._bufferOffset = 0, this._didUserInput) {
        this._didUserInput = !1, this._pendingData += arg.length, this._writeBuffer.push(arg), this._callbacks.push(arg2), this._innerWrite();
        return;
      }
      setTimeout(() => this._innerWrite());
    }
    this._pendingData += arg.length, this._writeBuffer.push(arg), this._callbacks.push(arg2);
  }
  _innerWrite(arg = 0, arg2 = !0) {
    let value = arg || performance.now();
    for (; this._writeBuffer.length > this._bufferOffset;) {
      let value2 = this._writeBuffer[this._bufferOffset],
        value3 = this._action(value2, arg2);
      if (value3) {
        let fn = arg3 => performance.now() - value >= const_Rr ? setTimeout(() => this._innerWrite(0, arg3)) : this._innerWrite(value, arg3);
        value3.catch(error => (queueMicrotask(() => {
          throw error;
        }), Promise.resolve(!1))).then(fn);
        return;
      }
      let value4 = this._callbacks[this._bufferOffset];
      if (value4 && value4(), this._bufferOffset++, this._pendingData -= value2.length, performance.now() - value >= const_Rr) break;
    }
    this._writeBuffer.length > this._bufferOffset ? (this._bufferOffset > const_eh && (this._writeBuffer = this._writeBuffer.slice(this._bufferOffset), this._callbacks = this._callbacks.slice(this._bufferOffset), this._bufferOffset = 0), setTimeout(() => this._innerWrite())) : (this._writeBuffer.length = 0, this._callbacks.length = 0, this._pendingData = 0, this._bufferOffset = 0), this._onWriteParsed.fire();
  }
};

var Class_Ss2 = class {
  constructor(_bufferService) {
    this._bufferService = _bufferService, this._nextId = 1, this._entriesWithId = new Map(), this._dataByLinkId = new Map();
  }
  registerLink(data) {
    let buffer = this._bufferService.buffer;
    if (data.id === void 0) {
      let value5 = buffer.addMarker(buffer.ybase + buffer.y),
        value6 = {
          data,
          id: this._nextId++,
          lines: [value5]
        };
      return value5.onDispose(() => this._removeMarkerFromLink(value6, value5)), this._dataByLinkId.set(value6.id, value6), value6.id;
    }
    let data2 = data,
      value = this._getEntryIdKey(data2),
      value2 = this._entriesWithId.get(value);
    if (value2) return this.addLineToLink(value2.id, buffer.ybase + buffer.y), value2.id;
    let value3 = buffer.addMarker(buffer.ybase + buffer.y),
      value4 = {
        id: this._nextId++,
        key: this._getEntryIdKey(data2),
        data: data2,
        lines: [value3]
      };
    return value3.onDispose(() => this._removeMarkerFromLink(value4, value3)), this._entriesWithId.set(value4.key, value4), this._dataByLinkId.set(value4.id, value4), value4.id;
  }
  addLineToLink(arg, arg2) {
    let value = this._dataByLinkId.get(arg);
    if (value && value.lines.every(line => line.line !== arg2)) {
      let value2 = this._bufferService.buffer.addMarker(arg2);
      value.lines.push(value2), value2.onDispose(() => this._removeMarkerFromLink(value, value2));
    }
  }
  getLinkData(arg) {
    return this._dataByLinkId.get(arg)?.data;
  }
  _getEntryIdKey(arg) {
    return `${arg.id};;${arg.uri}`;
  }
  _removeMarkerFromLink(arg, arg2) {
    let value = arg.lines.indexOf(arg2);
    value !== -1 && (arg.lines.splice(value, 1), arg.lines.length === 0 && (arg.data.id !== void 0 && this._entriesWithId.delete(arg.key), this._dataByLinkId.delete(arg.id)));
  }
};

Class_Ss2 = fn_ie([fn_k(0, const_xe)], Class_Ss2);

var const_Mr2 = !1;

var Class_ih = class extends Class_H {
  constructor(arg) {
    super(), this._windowsWrappingHeuristics = this._register(new Class_xt()), this._onBinary = this._register(new Class_b()), this.onBinary = this._onBinary.event, this._onData = this._register(new Class_b()), this.onData = this._onData.event, this._onLineFeed = this._register(new Class_b()), this.onLineFeed = this._onLineFeed.event, this._onResize = this._register(new Class_b()), this.onResize = this._onResize.event, this._onWriteParsed = this._register(new Class_b()), this.onWriteParsed = this._onWriteParsed.event, this._onScroll = this._register(new Class_b()), this._instantiationService = new Class_El2(), this.optionsService = this._register(new Class_Ol(arg)), this._instantiationService.setService(const_Ee, this.optionsService), this._bufferService = this._register(this._instantiationService.createInstance(Class_fs)), this._instantiationService.setService(const_xe, this._bufferService), this._logService = this._register(this._instantiationService.createInstance(Class__s)), this._instantiationService.setService(const_Gr, this._logService), this.coreService = this._register(this._instantiationService.createInstance(Class_ps)), this._instantiationService.setService(const_St, this.coreService), this.coreMouseService = this._register(this._instantiationService.createInstance(Class_gs2)), this._instantiationService.setService(const_jr, this.coreMouseService), this.unicodeService = this._register(this._instantiationService.createInstance(Class_pt)), this._instantiationService.setService(const_yo, this.unicodeService), this._charsetService = this._instantiationService.createInstance(Class_Fl), this._instantiationService.setService(const_wo, this._charsetService), this._oscLinkService = this._instantiationService.createInstance(Class_Ss2), this._instantiationService.setService(const_Jr2, this._oscLinkService), this._inputHandler = this._register(new Class_Zl(this._bufferService, this._charsetService, this.coreService, this._logService, this.optionsService, this._oscLinkService, this.coreMouseService, this.unicodeService)), this._register(const_Se.forward(this._inputHandler.onLineFeed, this._onLineFeed)), this._register(this._inputHandler), this._register(const_Se.forward(this._bufferService.onResize, this._onResize)), this._register(const_Se.forward(this.coreService.onData, this._onData)), this._register(const_Se.forward(this.coreService.onBinary, this._onBinary)), this._register(this.coreService.onRequestScrollToBottom(() => this.scrollToBottom(!0))), this._register(this.coreService.onUserInput(() => this._writeBuffer.handleUserInput())), this._register(this.optionsService.onMultipleOptionChange(["windowsMode", "windowsPty"], () => this._handleWindowsPtyOptionChange())), this._register(this._bufferService.onScroll(() => {
      this._onScroll.fire({
        position: this._bufferService.buffer.ydisp
      }), this._inputHandler.markRangeDirty(this._bufferService.buffer.scrollTop, this._bufferService.buffer.scrollBottom);
    })), this._writeBuffer = this._register(new Class_th((arg2, arg3) => this._inputHandler.parse(arg2, arg3))), this._register(const_Se.forward(this._writeBuffer.onWriteParsed, this._onWriteParsed));
  }
  get onScroll() {
    return this._onScrollApi || (this._onScrollApi = this._register(new Class_b()), this._onScroll.event(arg => {
      this._onScrollApi?.fire(arg.position);
    })), this._onScrollApi.event;
  }
  get cols() {
    return this._bufferService.cols;
  }
  get rows() {
    return this._bufferService.rows;
  }
  get buffers() {
    return this._bufferService.buffers;
  }
  get options() {
    return this.optionsService.options;
  }
  set options(arg) {
    for (let value in arg) this.optionsService.options[value] = arg[value];
  }
  write(arg, arg2) {
    this._writeBuffer.write(arg, arg2);
  }
  writeSync(arg, arg2) {
    this._logService.logLevel <= 3 && !const_Mr2 && (this._logService.warn("writeSync is unreliable and will be removed soon."), const_Mr2 = !0), this._writeBuffer.writeSync(arg, arg2);
  }
  input(arg, arg2 = !0) {
    this.coreService.triggerDataEvent(arg, arg2);
  }
  resize(arg, arg2) {
    isNaN(arg) || isNaN(arg2) || (arg = Math.max(arg, const_Mn), arg2 = Math.max(arg2, const_Ln), this._bufferService.resize(arg, arg2));
  }
  scroll(arg, arg2 = !1) {
    this._bufferService.scroll(arg, arg2);
  }
  scrollLines(arg, arg2) {
    this._bufferService.scrollLines(arg, arg2);
  }
  scrollPages(arg) {
    this.scrollLines(arg * (this.rows - 1));
  }
  scrollToTop() {
    this.scrollLines(-this._bufferService.buffer.ydisp);
  }
  scrollToBottom(arg) {
    this.scrollLines(this._bufferService.buffer.ybase - this._bufferService.buffer.ydisp);
  }
  scrollToLine(arg) {
    let value = arg - this._bufferService.buffer.ydisp;
    value !== 0 && this.scrollLines(value);
  }
  registerEscHandler(arg, arg2) {
    return this._inputHandler.registerEscHandler(arg, arg2);
  }
  registerDcsHandler(arg, arg2) {
    return this._inputHandler.registerDcsHandler(arg, arg2);
  }
  registerCsiHandler(arg, arg2) {
    return this._inputHandler.registerCsiHandler(arg, arg2);
  }
  registerOscHandler(arg, arg2) {
    return this._inputHandler.registerOscHandler(arg, arg2);
  }
  _setup() {
    this._handleWindowsPtyOptionChange();
  }
  reset() {
    this._inputHandler.reset(), this._bufferService.reset(), this._charsetService.reset(), this.coreService.reset(), this.coreMouseService.reset();
  }
  _handleWindowsPtyOptionChange() {
    let value = !1,
      windowsPty = this.optionsService.rawOptions.windowsPty;
    windowsPty && windowsPty.buildNumber !== void 0 && windowsPty.buildNumber !== void 0 ? value = windowsPty.backend === "conpty" && windowsPty.buildNumber < 21376 : this.optionsService.rawOptions.windowsMode && (value = !0), value ? this._enableWindowsWrappingHeuristics() : this._windowsWrappingHeuristics.clear();
  }
  _enableWindowsWrappingHeuristics() {
    if (!this._windowsWrappingHeuristics.value) {
      let list = [];
      list.push(this.onLineFeed(fn_wr.bind(null, this._bufferService))), list.push(this.registerCsiHandler({
        final: "H"
      }, () => (fn_wr(this._bufferService), !1))), this._windowsWrappingHeuristics.value = fn_G(() => {
        for (let item of list) item.dispose();
      });
    }
  }
};

var const_sh = {
  48: ["0", ")"],
  49: ["1", "!"],
  50: ["2", "@"],
  51: ["3", "#"],
  52: ["4", "$"],
  53: ["5", "%"],
  54: ["6", "^"],
  55: ["7", "&"],
  56: ["8", "*"],
  57: ["9", "("],
  186: [";", ":"],
  187: ["=", "+"],
  188: [",", "<"],
  189: ["-", "_"],
  190: [".", ">"],
  191: ["/", "?"],
  192: ["`", "~"],
  219: ["[", "{"],
  220: ["\\", "|"],
  221: ["]", "}"],
  222: ["'", '"']
};

function fn_rh(arg, arg2, arg3, arg4) {
  let value = {
      type: 0,
      cancel: !1,
      key: void 0
    },
    value2 = (arg.shiftKey ? 1 : 0) | (arg.altKey ? 2 : 0) | (arg.ctrlKey ? 4 : 0) | (arg.metaKey ? 8 : 0);
  switch (arg.keyCode) {
    case 0:
      arg.key === "UIKeyInputUpArrow" ? arg2 ? value.key = const_v.ESC + "OA" : value.key = const_v.ESC + "[A" : arg.key === "UIKeyInputLeftArrow" ? arg2 ? value.key = const_v.ESC + "OD" : value.key = const_v.ESC + "[D" : arg.key === "UIKeyInputRightArrow" ? arg2 ? value.key = const_v.ESC + "OC" : value.key = const_v.ESC + "[C" : arg.key === "UIKeyInputDownArrow" && (arg2 ? value.key = const_v.ESC + "OB" : value.key = const_v.ESC + "[B");
      break;
    case 8:
      value.key = arg.ctrlKey ? "\b" : const_v.DEL, arg.altKey && (value.key = const_v.ESC + value.key);
      break;
    case 9:
      if (arg.shiftKey) {
        value.key = const_v.ESC + "[Z";
        break;
      }
      value.key = const_v.HT, value.cancel = !0;
      break;
    case 13:
      value.key = arg.altKey ? const_v.ESC + const_v.CR : const_v.CR, value.cancel = !0;
      break;
    case 27:
      value.key = const_v.ESC, arg.altKey && (value.key = const_v.ESC + const_v.ESC), value.cancel = !0;
      break;
    case 37:
      if (arg.metaKey) break;
      value2 ? value.key = const_v.ESC + "[1;" + (value2 + 1) + "D" : arg2 ? value.key = const_v.ESC + "OD" : value.key = const_v.ESC + "[D";
      break;
    case 39:
      if (arg.metaKey) break;
      value2 ? value.key = const_v.ESC + "[1;" + (value2 + 1) + "C" : arg2 ? value.key = const_v.ESC + "OC" : value.key = const_v.ESC + "[C";
      break;
    case 38:
      if (arg.metaKey) break;
      value2 ? value.key = const_v.ESC + "[1;" + (value2 + 1) + "A" : arg2 ? value.key = const_v.ESC + "OA" : value.key = const_v.ESC + "[A";
      break;
    case 40:
      if (arg.metaKey) break;
      value2 ? value.key = const_v.ESC + "[1;" + (value2 + 1) + "B" : arg2 ? value.key = const_v.ESC + "OB" : value.key = const_v.ESC + "[B";
      break;
    case 45:
      !arg.shiftKey && !arg.ctrlKey && (value.key = const_v.ESC + "[2~");
      break;
    case 46:
      value2 ? value.key = const_v.ESC + "[3;" + (value2 + 1) + "~" : value.key = const_v.ESC + "[3~";
      break;
    case 36:
      value2 ? value.key = const_v.ESC + "[1;" + (value2 + 1) + "H" : arg2 ? value.key = const_v.ESC + "OH" : value.key = const_v.ESC + "[H";
      break;
    case 35:
      value2 ? value.key = const_v.ESC + "[1;" + (value2 + 1) + "F" : arg2 ? value.key = const_v.ESC + "OF" : value.key = const_v.ESC + "[F";
      break;
    case 33:
      arg.shiftKey ? value.type = 2 : arg.ctrlKey ? value.key = const_v.ESC + "[5;" + (value2 + 1) + "~" : value.key = const_v.ESC + "[5~";
      break;
    case 34:
      arg.shiftKey ? value.type = 3 : arg.ctrlKey ? value.key = const_v.ESC + "[6;" + (value2 + 1) + "~" : value.key = const_v.ESC + "[6~";
      break;
    case 112:
      value2 ? value.key = const_v.ESC + "[1;" + (value2 + 1) + "P" : value.key = const_v.ESC + "OP";
      break;
    case 113:
      value2 ? value.key = const_v.ESC + "[1;" + (value2 + 1) + "Q" : value.key = const_v.ESC + "OQ";
      break;
    case 114:
      value2 ? value.key = const_v.ESC + "[1;" + (value2 + 1) + "R" : value.key = const_v.ESC + "OR";
      break;
    case 115:
      value2 ? value.key = const_v.ESC + "[1;" + (value2 + 1) + "S" : value.key = const_v.ESC + "OS";
      break;
    case 116:
      value2 ? value.key = const_v.ESC + "[15;" + (value2 + 1) + "~" : value.key = const_v.ESC + "[15~";
      break;
    case 117:
      value2 ? value.key = const_v.ESC + "[17;" + (value2 + 1) + "~" : value.key = const_v.ESC + "[17~";
      break;
    case 118:
      value2 ? value.key = const_v.ESC + "[18;" + (value2 + 1) + "~" : value.key = const_v.ESC + "[18~";
      break;
    case 119:
      value2 ? value.key = const_v.ESC + "[19;" + (value2 + 1) + "~" : value.key = const_v.ESC + "[19~";
      break;
    case 120:
      value2 ? value.key = const_v.ESC + "[20;" + (value2 + 1) + "~" : value.key = const_v.ESC + "[20~";
      break;
    case 121:
      value2 ? value.key = const_v.ESC + "[21;" + (value2 + 1) + "~" : value.key = const_v.ESC + "[21~";
      break;
    case 122:
      value2 ? value.key = const_v.ESC + "[23;" + (value2 + 1) + "~" : value.key = const_v.ESC + "[23~";
      break;
    case 123:
      value2 ? value.key = const_v.ESC + "[24;" + (value2 + 1) + "~" : value.key = const_v.ESC + "[24~";
      break;
    default:
      if (arg.ctrlKey && !arg.shiftKey && !arg.altKey && !arg.metaKey) arg.keyCode >= 65 && arg.keyCode <= 90 ? value.key = String.fromCharCode(arg.keyCode - 64) : arg.keyCode === 32 ? value.key = const_v.NUL : arg.keyCode >= 51 && arg.keyCode <= 55 ? value.key = String.fromCharCode(arg.keyCode - 51 + 27) : arg.keyCode === 56 ? value.key = const_v.DEL : arg.keyCode === 219 ? value.key = const_v.ESC : arg.keyCode === 220 ? value.key = const_v.FS : arg.keyCode === 221 && (value.key = const_v.GS);else if ((!arg3 || arg4) && arg.altKey && !arg.metaKey) {
        let value3 = const_sh[arg.keyCode]?.[arg.shiftKey ? 1 : 0];
        if (value3) value.key = const_v.ESC + value3;else if (arg.keyCode >= 65 && arg.keyCode <= 90) {
          let value4 = arg.ctrlKey ? arg.keyCode - 64 : arg.keyCode + 32,
            upperCase = String.fromCharCode(value4);
          arg.shiftKey && (upperCase = upperCase.toUpperCase()), value.key = const_v.ESC + upperCase;
        } else if (arg.keyCode === 32) value.key = const_v.ESC + (arg.ctrlKey ? const_v.NUL : " ");else if (arg.key === "Dead" && arg.code.startsWith("Key")) {
          let lowerCase = arg.code.slice(3, 4);
          arg.shiftKey || (lowerCase = lowerCase.toLowerCase()), value.key = const_v.ESC + lowerCase, value.cancel = !0;
        }
      } else arg3 && !arg.altKey && !arg.ctrlKey && !arg.shiftKey && arg.metaKey ? arg.keyCode === 65 && (value.type = 1) : arg.key && !arg.ctrlKey && !arg.altKey && !arg.metaKey && arg.keyCode >= 48 && arg.key.length === 1 ? value.key = arg.key : arg.key && arg.ctrlKey && (arg.key === "_" && (value.key = const_v.US), arg.key === "@" && (value.key = const_v.NUL));
      break;
  }
  return value;
}

var const_se2 = 0;

var Class_nh = class {
  constructor(_getKey) {
    this._getKey = _getKey, this._array = [], this._insertedValues = [], this._flushInsertedTask = new const_gi2(), this._isFlushingInserted = !1, this._deletedIndices = [], this._flushDeletedTask = new const_gi2(), this._isFlushingDeleted = !1;
  }
  clear() {
    this._array.length = 0, this._insertedValues.length = 0, this._flushInsertedTask.clear(), this._isFlushingInserted = !1, this._deletedIndices.length = 0, this._flushDeletedTask.clear(), this._isFlushingDeleted = !1;
  }
  insert(arg) {
    this._flushCleanupDeleted(), this._insertedValues.length === 0 && this._flushInsertedTask.enqueue(() => this._flushInserted()), this._insertedValues.push(arg);
  }
  _flushInserted() {
    let value = this._insertedValues.sort((value2, value3) => this._getKey(value2) - this._getKey(value3)),
      count = 0,
      count2 = 0,
      array2 = new Array(this._array.length + this._insertedValues.length);
    for (let count3 = 0; count3 < array2.length; count3++) count2 >= this._array.length || this._getKey(value[count]) <= this._getKey(this._array[count2]) ? (array2[count3] = value[count], count++) : array2[count3] = this._array[count2++];
    this._array = array2, this._insertedValues.length = 0;
  }
  _flushCleanupInserted() {
    !this._isFlushingInserted && this._insertedValues.length > 0 && this._flushInsertedTask.flush();
  }
  delete(arg) {
    if (this._flushCleanupInserted(), this._array.length === 0) return !1;
    let value = this._getKey(arg);
    if (value === void 0 || (const_se2 = this._search(value), const_se2 === -1) || this._getKey(this._array[const_se2]) !== value) return !1;
    do if (this._array[const_se2] === arg) return this._deletedIndices.length === 0 && this._flushDeletedTask.enqueue(() => this._flushDeleted()), this._deletedIndices.push(const_se2), !0; while (++const_se2 < this._array.length && this._getKey(this._array[const_se2]) === value);
    return !1;
  }
  _flushDeleted() {
    this._isFlushingDeleted = !0;
    let value = this._deletedIndices.sort((value2, value3) => value2 - value3),
      count = 0,
      array2 = new Array(this._array.length - value.length),
      count2 = 0;
    for (let count3 = 0; count3 < this._array.length; count3++) value[count] === count3 ? count++ : array2[count2++] = this._array[count3];
    this._array = array2, this._deletedIndices.length = 0, this._isFlushingDeleted = !1;
  }
  _flushCleanupDeleted() {
    !this._isFlushingDeleted && this._deletedIndices.length > 0 && this._flushDeletedTask.flush();
  }
  *getKeyIterator(arg) {
    if (this._flushCleanupInserted(), this._flushCleanupDeleted(), this._array.length !== 0 && (const_se2 = this._search(arg), !(const_se2 < 0 || const_se2 >= this._array.length) && this._getKey(this._array[const_se2]) === arg)) do yield this._array[const_se2]; while (++const_se2 < this._array.length && this._getKey(this._array[const_se2]) === arg);
  }
  forEachByKey(arg, arg2) {
    if (this._flushCleanupInserted(), this._flushCleanupDeleted(), this._array.length !== 0 && (const_se2 = this._search(arg), !(const_se2 < 0 || const_se2 >= this._array.length) && this._getKey(this._array[const_se2]) === arg)) do arg2(this._array[const_se2]); while (++const_se2 < this._array.length && this._getKey(this._array[const_se2]) === arg);
  }
  values() {
    return this._flushCleanupInserted(), this._flushCleanupDeleted(), [...this._array].values();
  }
  _search(arg) {
    let count = 0,
      value = this._array.length - 1;
    for (; value >= count;) {
      let value2 = count + value >> 1,
        value3 = this._getKey(this._array[value2]);
      if (value3 > arg) value = value2 - 1;else if (value3 < arg) count = value2 + 1;else {
        for (; value2 > 0 && this._getKey(this._array[value2 - 1]) === arg;) value2--;
        return value2;
      }
    }
    return count;
  }
};

var const_Ni = 0;

var const_Lr = 0;

var Class_oh = class extends Class_H {
  constructor() {
    super(), this._decorations = new Class_nh(arg => arg?.marker.line), this._onDecorationRegistered = this._register(new Class_b()), this.onDecorationRegistered = this._onDecorationRegistered.event, this._onDecorationRemoved = this._register(new Class_b()), this.onDecorationRemoved = this._onDecorationRemoved.event, this._register(fn_G(() => this.reset()));
  }
  get decorations() {
    return this._decorations.values();
  }
  registerDecoration(arg) {
    if (arg.marker.isDisposed) return;
    let value = new Class_ah(arg);
    if (value) {
      let value2 = value.marker.onDispose(() => value.dispose()),
        value3 = value.onDispose(() => {
          value3.dispose(), value && (this._decorations.delete(value) && this._onDecorationRemoved.fire(value), value2.dispose());
        });
      this._decorations.insert(value), this._onDecorationRegistered.fire(value);
    }
    return value;
  }
  reset() {
    for (let item of this._decorations.values()) item.dispose();
    this._decorations.clear();
  }
  *getDecorationsAtCell(arg, arg2, arg3) {
    let count = 0,
      count2 = 0;
    for (let item of this._decorations.getKeyIterator(arg2)) count = item.options.x ?? 0, count2 = count + (item.options.width ?? 1), arg >= count && arg < count2 && (!arg3 || (item.options.layer ?? "bottom") === arg3) && (yield item);
  }
  forEachDecorationAtCell(arg, arg2, arg3, arg4) {
    this._decorations.forEachByKey(arg2, arg5 => {
      const_Ni = arg5.options.x ?? 0, const_Lr = const_Ni + (arg5.options.width ?? 1), arg >= const_Ni && arg < const_Lr && (!arg3 || (arg5.options.layer ?? "bottom") === arg3) && arg4(arg5);
    });
  }
};

var Class_ah = class extends Class_sn {
  constructor(options) {
    super(), this.options = options, this.onRenderEmitter = this.add(new Class_b()), this.onRender = this.onRenderEmitter.event, this._onDispose = this.add(new Class_b()), this.onDispose = this._onDispose.event, this._cachedBg = null, this._cachedFg = null, this.marker = options.marker, this.options.overviewRulerOptions && !this.options.overviewRulerOptions.position && (this.options.overviewRulerOptions.position = "full");
  }
  get backgroundColorRGB() {
    return this._cachedBg === null && (this.options.backgroundColor ? this._cachedBg = const_Q.toColor(this.options.backgroundColor) : this._cachedBg = void 0), this._cachedBg;
  }
  get foregroundColorRGB() {
    return this._cachedFg === null && (this.options.foregroundColor ? this._cachedFg = const_Q.toColor(this.options.foregroundColor) : this._cachedFg = void 0), this._cachedFg;
  }
  dispose() {
    this._onDispose.fire(), super.dispose();
  }
};

var const_lh = 1e3;

var Class_hh = class {
  constructor(_renderCallback, _debounceThresholdMS = const_lh) {
    this._renderCallback = _renderCallback, this._debounceThresholdMS = _debounceThresholdMS, this._lastRefreshMs = 0, this._additionalRefreshRequested = !1;
  }
  dispose() {
    this._refreshTimeoutID && clearTimeout(this._refreshTimeoutID);
  }
  refresh(arg, arg2, _rowCount) {
    this._rowCount = _rowCount, arg = arg !== void 0 ? arg : 0, arg2 = arg2 !== void 0 ? arg2 : this._rowCount - 1, this._rowStart = this._rowStart !== void 0 ? Math.min(this._rowStart, arg) : arg, this._rowEnd = this._rowEnd !== void 0 ? Math.max(this._rowEnd, arg2) : arg2;
    let _lastRefreshMs = performance.now();
    if (_lastRefreshMs - this._lastRefreshMs >= this._debounceThresholdMS) this._lastRefreshMs = _lastRefreshMs, this._innerRefresh();else if (!this._additionalRefreshRequested) {
      let value = _lastRefreshMs - this._lastRefreshMs,
        value2 = this._debounceThresholdMS - value;
      this._additionalRefreshRequested = !0, this._refreshTimeoutID = window.setTimeout(() => {
        this._lastRefreshMs = performance.now(), this._innerRefresh(), this._additionalRefreshRequested = !1, this._refreshTimeoutID = void 0;
      }, value2);
    }
  }
  _innerRefresh() {
    if (this._rowStart === void 0 || this._rowEnd === void 0 || this._rowCount === void 0) return;
    let value = Math.max(this._rowStart, 0),
      value2 = Math.min(this._rowEnd, this._rowCount - 1);
    this._rowStart = void 0, this._rowEnd = void 0, this._renderCallback(value, value2);
  }
};

var const_Tr = 20;

var Class_vi = class extends Class_H {
  constructor(_terminal, arg, _coreBrowserService, _renderService) {
    super(), this._terminal = _terminal, this._coreBrowserService = _coreBrowserService, this._renderService = _renderService, this._rowColumns = new WeakMap(), this._liveRegionLineCount = 0, this._charsToConsume = [], this._charsToAnnounce = "";
    let mainDocument = this._coreBrowserService.mainDocument;
    this._accessibilityContainer = mainDocument.createElement("div"), this._accessibilityContainer.classList.add("xterm-accessibility"), this._rowContainer = mainDocument.createElement("div"), this._rowContainer.setAttribute("role", "list"), this._rowContainer.classList.add("xterm-accessibility-tree"), this._rowElements = [];
    for (let count = 0; count < this._terminal.rows; count++) this._rowElements[count] = this._createAccessibilityTreeNode(), this._rowContainer.appendChild(this._rowElements[count]);
    if (this._topBoundaryFocusListener = arg2 => this._handleBoundaryFocus(arg2, 0), this._bottomBoundaryFocusListener = arg2 => this._handleBoundaryFocus(arg2, 1), this._rowElements[0].addEventListener("focus", this._topBoundaryFocusListener), this._rowElements[this._rowElements.length - 1].addEventListener("focus", this._bottomBoundaryFocusListener), this._accessibilityContainer.appendChild(this._rowContainer), this._liveRegion = mainDocument.createElement("div"), this._liveRegion.classList.add("live-region"), this._liveRegion.setAttribute("aria-live", "assertive"), this._accessibilityContainer.appendChild(this._liveRegion), this._liveRegionDebouncer = this._register(new Class_hh(this._renderRows.bind(this))), !this._terminal.element) throw new Error("Cannot enable accessibility before Terminal.open");
    this._terminal.element.insertAdjacentElement("afterbegin", this._accessibilityContainer), this._register(this._terminal.onResize(arg2 => this._handleResize(arg2.rows))), this._register(this._terminal.onRender(arg2 => this._refreshRows(arg2.start, arg2.end))), this._register(this._terminal.onScroll(() => this._refreshRows())), this._register(this._terminal.onA11yChar(arg2 => this._handleChar(arg2))), this._register(this._terminal.onLineFeed(() => this._handleChar(`
`))), this._register(this._terminal.onA11yTab(arg2 => this._handleTab(arg2))), this._register(this._terminal.onKey(arg2 => this._handleKey(arg2.key))), this._register(this._terminal.onBlur(() => this._clearLiveRegion())), this._register(this._renderService.onDimensionsChange(() => this._refreshRowsDimensions())), this._register(fn_P(mainDocument, "selectionchange", () => this._handleSelectionChange())), this._register(this._coreBrowserService.onDprChange(() => this._refreshRowsDimensions())), this._refreshRowsDimensions(), this._refreshRows(), this._register(fn_G(() => {
      this._accessibilityContainer.remove(), this._rowElements.length = 0;
    }));
  }
  _handleTab(arg) {
    for (let count = 0; count < arg; count++) this._handleChar(" ");
  }
  _handleChar(_charsToAnnounce) {
    this._liveRegionLineCount < const_Tr + 1 && (this._charsToConsume.length > 0 ? this._charsToConsume.shift() !== _charsToAnnounce && (this._charsToAnnounce += _charsToAnnounce) : this._charsToAnnounce += _charsToAnnounce, _charsToAnnounce === `
` && (this._liveRegionLineCount++, this._liveRegionLineCount === const_Tr + 1 && (this._liveRegion.textContent += const_zi.get())));
  }
  _clearLiveRegion() {
    this._liveRegion.textContent = "", this._liveRegionLineCount = 0;
  }
  _handleKey(arg) {
    this._clearLiveRegion(), new RegExp("\\p{Control}", "u").test(arg) || this._charsToConsume.push(arg);
  }
  _refreshRows(arg, arg2) {
    this._liveRegionDebouncer.refresh(arg, arg2, this._terminal.rows);
  }
  _renderRows(arg, arg2) {
    let buffer = this._terminal.buffer,
      string = buffer.lines.length.toString();
    for (let value = arg; value <= arg2; value++) {
      let value2 = buffer.lines.get(buffer.ydisp + value),
        list = [],
        textContent = value2?.translateToString(!0, void 0, void 0, list) || "",
        string2 = (buffer.ydisp + value + 1).toString(),
        value3 = this._rowElements[value];
      value3 && (textContent.length === 0 ? (value3.textContent = "\xA0", this._rowColumns.set(value3, [0, 1])) : (value3.textContent = textContent, this._rowColumns.set(value3, list)), value3.setAttribute("aria-posinset", string2), value3.setAttribute("aria-setsize", string), this._alignRowWidth(value3));
    }
    this._announceCharacters();
  }
  _announceCharacters() {
    this._charsToAnnounce.length !== 0 && (this._liveRegion.textContent += this._charsToAnnounce, this._charsToAnnounce = "");
  }
  _handleBoundaryFocus(arg, arg2) {
    let target = arg.target,
      value = this._rowElements[arg2 === 0 ? 1 : this._rowElements.length - 2],
      attribute = target.getAttribute("aria-posinset"),
      value2 = arg2 === 0 ? "1" : `${this._terminal.buffer.lines.length}`;
    if (attribute === value2 || arg.relatedTarget !== value) return;
    let value3, value4;
    if (arg2 === 0 ? (value3 = target, value4 = this._rowElements.pop(), this._rowContainer.removeChild(value4)) : (value3 = this._rowElements.shift(), value4 = target, this._rowContainer.removeChild(value3)), value3.removeEventListener("focus", this._topBoundaryFocusListener), value4.removeEventListener("focus", this._bottomBoundaryFocusListener), arg2 === 0) {
      let value5 = this._createAccessibilityTreeNode();
      this._rowElements.unshift(value5), this._rowContainer.insertAdjacentElement("afterbegin", value5);
    } else {
      let value5 = this._createAccessibilityTreeNode();
      this._rowElements.push(value5), this._rowContainer.appendChild(value5);
    }
    this._rowElements[0].addEventListener("focus", this._topBoundaryFocusListener), this._rowElements[this._rowElements.length - 1].addEventListener("focus", this._bottomBoundaryFocusListener), this._terminal.scrollLines(arg2 === 0 ? -1 : 1), this._rowElements[arg2 === 0 ? 1 : this._rowElements.length - 2].focus(), arg.preventDefault(), arg.stopImmediatePropagation();
  }
  _handleSelectionChange() {
    if (this._rowElements.length === 0) return;
    let selection = this._coreBrowserService.mainDocument.getSelection();
    if (!selection) return;
    if (selection.isCollapsed) {
      this._rowContainer.contains(selection.anchorNode) && this._terminal.clearSelection();
      return;
    }
    if (!selection.anchorNode || !selection.focusNode) {
      console.error("anchorNode and/or focusNode are null");
      return;
    }
    let value = {
        node: selection.anchorNode,
        offset: selection.anchorOffset
      },
      value2 = {
        node: selection.focusNode,
        offset: selection.focusOffset
      };
    if ((value.node.compareDocumentPosition(value2.node) & Node.DOCUMENT_POSITION_PRECEDING || value.node === value2.node && value.offset > value2.offset) && ([value, value2] = [value2, value]), value.node.compareDocumentPosition(this._rowElements[0]) & (Node.DOCUMENT_POSITION_CONTAINED_BY | Node.DOCUMENT_POSITION_FOLLOWING) && (value = {
      node: this._rowElements[0].childNodes[0],
      offset: 0
    }), !this._rowContainer.contains(value.node)) return;
    let node = this._rowElements.slice(-1)[0];
    if (value2.node.compareDocumentPosition(node) & (Node.DOCUMENT_POSITION_CONTAINED_BY | Node.DOCUMENT_POSITION_PRECEDING) && (value2 = {
      node,
      offset: node.textContent?.length ?? 0
    }), !this._rowContainer.contains(value2.node)) return;
    let fn = ({
        node: node2,
        offset
      }) => {
        let value5 = node2 instanceof Text ? node2.parentNode : node2,
          row = parseInt(value5?.getAttribute("aria-posinset"), 10) - 1;
        if (isNaN(row)) return console.warn("row is invalid. Race condition?"), null;
        let value6 = this._rowColumns.get(value5);
        if (!value6) return console.warn("columns is null. Race condition?"), null;
        let column = offset < value6.length ? value6[offset] : value6.slice(-1)[0] + 1;
        return column >= this._terminal.cols && (++row, column = 0), {
          row,
          column
        };
      },
      value3 = fn(value),
      value4 = fn(value2);
    if (!(!value3 || !value4)) {
      if (value3.row > value4.row || value3.row === value4.row && value3.column >= value4.column) throw new Error("invalid range");
      this._terminal.select(value3.column, value3.row, (value4.row - value3.row) * this._terminal.cols - value3.column + value4.column);
    }
  }
  _handleResize(arg) {
    this._rowElements[this._rowElements.length - 1].removeEventListener("focus", this._bottomBoundaryFocusListener);
    for (let length = this._rowContainer.children.length; length < this._terminal.rows; length++) this._rowElements[length] = this._createAccessibilityTreeNode(), this._rowContainer.appendChild(this._rowElements[length]);
    for (; this._rowElements.length > arg;) this._rowContainer.removeChild(this._rowElements.pop());
    this._rowElements[this._rowElements.length - 1].addEventListener("focus", this._bottomBoundaryFocusListener), this._refreshRowsDimensions();
  }
  _createAccessibilityTreeNode() {
    let element = this._coreBrowserService.mainDocument.createElement("div");
    return element.setAttribute("role", "listitem"), element.tabIndex = -1, this._refreshRowDimensions(element), element;
  }
  _refreshRowsDimensions() {
    if (this._renderService.dimensions.css.cell.height) {
      Object.assign(this._accessibilityContainer.style, {
        width: `${this._renderService.dimensions.css.canvas.width}px`,
        fontSize: `${this._terminal.options.fontSize}px`
      }), this._rowElements.length !== this._terminal.rows && this._handleResize(this._terminal.rows);
      for (let count = 0; count < this._terminal.rows; count++) this._refreshRowDimensions(this._rowElements[count]), this._alignRowWidth(this._rowElements[count]);
    }
  }
  _refreshRowDimensions(arg) {
    arg.style.height = `${this._renderService.dimensions.css.cell.height}px`;
  }
  _alignRowWidth(arg) {
    arg.style.transform = "";
    let width = arg.getBoundingClientRect().width,
      value = this._rowColumns.get(arg)?.slice(-1)?.[0];
    if (!value) return;
    let value2 = value * this._renderService.dimensions.css.cell.width;
    arg.style.transform = `scaleX(${value2 / width})`;
  }
};

Class_vi = fn_ie([fn_k(1, const_ws), fn_k(2, const_tt), fn_k(3, const_it)], Class_vi);

var Class_bs = class extends Class_H {
  constructor(_element, _mouseService, _renderService, _bufferService, _linkProviderService) {
    super(), this._element = _element, this._mouseService = _mouseService, this._renderService = _renderService, this._bufferService = _bufferService, this._linkProviderService = _linkProviderService, this._linkCacheDisposables = [], this._isMouseOut = !0, this._wasResized = !1, this._activeLine = -1, this._onShowLinkUnderline = this._register(new Class_b()), this.onShowLinkUnderline = this._onShowLinkUnderline.event, this._onHideLinkUnderline = this._register(new Class_b()), this.onHideLinkUnderline = this._onHideLinkUnderline.event, this._register(fn_G(() => {
      fn_vt(this._linkCacheDisposables), this._linkCacheDisposables.length = 0, this._lastMouseEvent = void 0, this._activeProviderReplies?.clear();
    })), this._register(this._bufferService.onResize(() => {
      this._clearCurrentLink(), this._wasResized = !0;
    })), this._register(fn_P(this._element, "mouseleave", () => {
      this._isMouseOut = !0, this._clearCurrentLink();
    })), this._register(fn_P(this._element, "mousemove", this._handleMouseMove.bind(this))), this._register(fn_P(this._element, "mousedown", this._handleMouseDown.bind(this))), this._register(fn_P(this._element, "mouseup", this._handleMouseUp.bind(this)));
  }
  get currentLink() {
    return this._currentLink;
  }
  _handleMouseMove(_lastMouseEvent) {
    this._lastMouseEvent = _lastMouseEvent;
    let _lastBufferCell = this._positionFromMouseEvent(_lastMouseEvent, this._element, this._mouseService);
    if (!_lastBufferCell) return;
    this._isMouseOut = !1;
    let value = _lastMouseEvent.composedPath();
    for (let count = 0; count < value.length; count++) {
      let value2 = value[count];
      if (value2.classList.contains("xterm")) break;
      if (value2.classList.contains("xterm-hover")) return;
    }
    (!this._lastBufferCell || _lastBufferCell.x !== this._lastBufferCell.x || _lastBufferCell.y !== this._lastBufferCell.y) && (this._handleHover(_lastBufferCell), this._lastBufferCell = _lastBufferCell);
  }
  _handleHover(arg) {
    if (this._activeLine !== arg.y || this._wasResized) {
      this._clearCurrentLink(), this._askForLink(arg, !1), this._wasResized = !1;
      return;
    }
    this._currentLink && this._linkAtPosition(this._currentLink.link, arg) || (this._clearCurrentLink(), this._askForLink(arg, !0));
  }
  _askForLink(arg, arg2) {
    (!this._activeProviderReplies || !arg2) && (this._activeProviderReplies?.forEach(arg3 => {
      arg3?.forEach(arg4 => {
        arg4.link.dispose && arg4.link.dispose();
      });
    }), this._activeProviderReplies = new Map(), this._activeLine = arg.y);
    let value = !1;
    for (let [item, item2] of this._linkProviderService.linkProviders.entries()) arg2 ? this._activeProviderReplies?.get(item) && (value = this._checkLinkProviderResult(item, arg, value)) : item2.provideLinks(arg.y, arg3 => {
      if (this._isMouseOut) return;
      let value2 = arg3?.map(link => ({
        link
      }));
      this._activeProviderReplies?.set(item, value2), value = this._checkLinkProviderResult(item, arg, value), this._activeProviderReplies?.size === this._linkProviderService.linkProviders.length && this._removeIntersectingLinks(arg.y, this._activeProviderReplies);
    });
  }
  _removeIntersectingLinks(arg, arg2) {
    let set = new Set();
    for (let count = 0; count < arg2.size; count++) {
      let value = arg2.get(count);
      if (value) for (let count2 = 0; count2 < value.length; count2++) {
        let value2 = value[count2],
          value3 = value2.link.range.start.y < arg ? 0 : value2.link.range.start.x,
          value4 = value2.link.range.end.y > arg ? this._bufferService.cols : value2.link.range.end.x;
        for (let value5 = value3; value5 <= value4; value5++) {
          if (set.has(value5)) {
            value.splice(count2--, 1);
            break;
          }
          set.add(value5);
        }
      }
    }
  }
  _checkLinkProviderResult(arg, arg2, arg3) {
    if (!this._activeProviderReplies) return arg3;
    let value = this._activeProviderReplies.get(arg),
      value2 = !1;
    for (let count = 0; count < arg; count++) (!this._activeProviderReplies.has(count) || this._activeProviderReplies.get(count)) && (value2 = !0);
    if (!value2 && value) {
      let value3 = value.find(item => this._linkAtPosition(item.link, arg2));
      value3 && (arg3 = !0, this._handleNewLink(value3));
    }
    if (this._activeProviderReplies.size === this._linkProviderService.linkProviders.length && !arg3) for (let count = 0; count < this._activeProviderReplies.size; count++) {
      let value3 = this._activeProviderReplies.get(count)?.find(arg4 => this._linkAtPosition(arg4.link, arg2));
      if (value3) {
        arg3 = !0, this._handleNewLink(value3);
        break;
      }
    }
    return arg3;
  }
  _handleMouseDown() {
    this._mouseDownLink = this._currentLink;
  }
  _handleMouseUp(arg) {
    if (!this._currentLink) return;
    let value = this._positionFromMouseEvent(arg, this._element, this._mouseService);
    value && this._mouseDownLink && fn_ch(this._mouseDownLink.link, this._currentLink.link) && this._linkAtPosition(this._currentLink.link, value) && this._currentLink.link.activate(arg, this._currentLink.link.text);
  }
  _clearCurrentLink(arg, arg2) {
    !this._currentLink || !this._lastMouseEvent || (!arg || !arg2 || this._currentLink.link.range.start.y >= arg && this._currentLink.link.range.end.y <= arg2) && (this._linkLeave(this._element, this._currentLink.link, this._lastMouseEvent), this._currentLink = void 0, fn_vt(this._linkCacheDisposables), this._linkCacheDisposables.length = 0);
  }
  _handleNewLink(_currentLink) {
    if (!this._lastMouseEvent) return;
    let value = this._positionFromMouseEvent(this._lastMouseEvent, this._element, this._mouseService);
    value && this._linkAtPosition(_currentLink.link, value) && (this._currentLink = _currentLink, this._currentLink.state = {
      decorations: {
        underline: _currentLink.link.decorations === void 0 ? !0 : _currentLink.link.decorations.underline,
        pointerCursor: _currentLink.link.decorations === void 0 ? !0 : _currentLink.link.decorations.pointerCursor
      },
      isHovered: !0
    }, this._linkHover(this._element, _currentLink.link, this._lastMouseEvent), _currentLink.link.decorations = {}, Object.defineProperties(_currentLink.link.decorations, {
      pointerCursor: {
        get: () => this._currentLink?.state?.decorations.pointerCursor,
        set: pointerCursor => {
          this._currentLink?.state && this._currentLink.state.decorations.pointerCursor !== pointerCursor && (this._currentLink.state.decorations.pointerCursor = pointerCursor, this._currentLink.state.isHovered && this._element.classList.toggle("xterm-cursor-pointer", pointerCursor));
        }
      },
      underline: {
        get: () => this._currentLink?.state?.decorations.underline,
        set: underline => {
          this._currentLink?.state && this._currentLink?.state?.decorations.underline !== underline && (this._currentLink.state.decorations.underline = underline, this._currentLink.state.isHovered && this._fireUnderlineEvent(_currentLink.link, underline));
        }
      }
    }), this._linkCacheDisposables.push(this._renderService.onRenderedViewportChange(arg => {
      if (!this._currentLink) return;
      let value2 = arg.start === 0 ? 0 : arg.start + 1 + this._bufferService.buffer.ydisp,
        value3 = this._bufferService.buffer.ydisp + 1 + arg.end;
      if (this._currentLink.link.range.start.y >= value2 && this._currentLink.link.range.end.y <= value3 && (this._clearCurrentLink(value2, value3), this._lastMouseEvent)) {
        let value4 = this._positionFromMouseEvent(this._lastMouseEvent, this._element, this._mouseService);
        value4 && this._askForLink(value4, !1);
      }
    })));
  }
  _linkHover(arg, arg2, arg3) {
    this._currentLink?.state && (this._currentLink.state.isHovered = !0, this._currentLink.state.decorations.underline && this._fireUnderlineEvent(arg2, !0), this._currentLink.state.decorations.pointerCursor && arg.classList.add("xterm-cursor-pointer")), arg2.hover && arg2.hover(arg3, arg2.text);
  }
  _fireUnderlineEvent(arg, arg2) {
    let range = arg.range,
      ydisp = this._bufferService.buffer.ydisp,
      value = this._createLinkUnderlineEvent(range.start.x - 1, range.start.y - ydisp - 1, range.end.x, range.end.y - ydisp - 1, void 0);
    (arg2 ? this._onShowLinkUnderline : this._onHideLinkUnderline).fire(value);
  }
  _linkLeave(arg, arg2, arg3) {
    this._currentLink?.state && (this._currentLink.state.isHovered = !1, this._currentLink.state.decorations.underline && this._fireUnderlineEvent(arg2, !1), this._currentLink.state.decorations.pointerCursor && arg.classList.remove("xterm-cursor-pointer")), arg2.leave && arg2.leave(arg3, arg2.text);
  }
  _linkAtPosition(arg, arg2) {
    let value = arg.range.start.y * this._bufferService.cols + arg.range.start.x,
      value2 = arg.range.end.y * this._bufferService.cols + arg.range.end.x,
      value3 = arg2.y * this._bufferService.cols + arg2.x;
    return value <= value3 && value3 <= value2;
  }
  _positionFromMouseEvent(arg, arg2, arg3) {
    let coords = arg3.getCoords(arg, arg2, this._bufferService.cols, this._bufferService.rows);
    if (coords) return {
      x: coords[0],
      y: coords[1] + this._bufferService.buffer.ydisp
    };
  }
  _createLinkUnderlineEvent(x1, y1, x2, y2, fg) {
    return {
      x1,
      y1,
      x2,
      y2,
      cols: this._bufferService.cols,
      fg
    };
  }
};

Class_bs = fn_ie([fn_k(1, const_ys), fn_k(2, const_it), fn_k(3, const_xe), fn_k(4, const_Qr2)], Class_bs);

function fn_ch(arg, arg2) {
  return arg.text === arg2.text && arg.range.start.x === arg2.range.start.x && arg.range.start.y === arg2.range.start.y && arg.range.end.x === arg2.range.end.x && arg.range.end.y === arg2.range.end.y;
}

var Class_dh = class extends Class_ih {
  constructor(arg = {}) {
    super(arg), this._linkifier = this._register(new Class_xt()), this.browser = const_Sn, this._keyDownHandled = !1, this._keyDownSeen = !1, this._keyPressHandled = !1, this._unprocessedDeadKey = !1, this._accessibilityManager = this._register(new Class_xt()), this._onCursorMove = this._register(new Class_b()), this.onCursorMove = this._onCursorMove.event, this._onKey = this._register(new Class_b()), this.onKey = this._onKey.event, this._onRender = this._register(new Class_b()), this.onRender = this._onRender.event, this._onSelectionChange = this._register(new Class_b()), this.onSelectionChange = this._onSelectionChange.event, this._onTitleChange = this._register(new Class_b()), this.onTitleChange = this._onTitleChange.event, this._onBell = this._register(new Class_b()), this.onBell = this._onBell.event, this._onFocus = this._register(new Class_b()), this._onBlur = this._register(new Class_b()), this._onA11yCharEmitter = this._register(new Class_b()), this._onA11yTabEmitter = this._register(new Class_b()), this._onWillOpen = this._register(new Class_b()), this._setup(), this._decorationService = this._instantiationService.createInstance(Class_oh), this._instantiationService.setService(const_Xt, this._decorationService), this._linkProviderService = this._instantiationService.createInstance(Class_el), this._instantiationService.setService(const_Qr2, this._linkProviderService), this._linkProviderService.registerLinkProvider(this._instantiationService.createInstance(Class_Fi)), this._register(this._inputHandler.onRequestBell(() => this._onBell.fire())), this._register(this._inputHandler.onRequestRefreshRows(arg2 => this.refresh(arg2?.start ?? 0, arg2?.end ?? this.rows - 1))), this._register(this._inputHandler.onRequestSendFocus(() => this._reportFocus())), this._register(this._inputHandler.onRequestReset(() => this.reset())), this._register(this._inputHandler.onRequestWindowsOptionsReport(arg2 => this._reportWindowsOptions(arg2))), this._register(this._inputHandler.onColor(arg2 => this._handleColorEvent(arg2))), this._register(const_Se.forward(this._inputHandler.onCursorMove, this._onCursorMove)), this._register(const_Se.forward(this._inputHandler.onTitleChange, this._onTitleChange)), this._register(const_Se.forward(this._inputHandler.onA11yChar, this._onA11yCharEmitter)), this._register(const_Se.forward(this._inputHandler.onA11yTab, this._onA11yTabEmitter)), this._register(this._bufferService.onResize(arg2 => this._afterResize(arg2.cols, arg2.rows))), this._register(fn_G(() => {
      this._customKeyEventHandler = void 0, this.element?.parentNode?.removeChild(this.element);
    }));
  }
  get linkifier() {
    return this._linkifier.value;
  }
  get onFocus() {
    return this._onFocus.event;
  }
  get onBlur() {
    return this._onBlur.event;
  }
  get onA11yChar() {
    return this._onA11yCharEmitter.event;
  }
  get onA11yTab() {
    return this._onA11yTabEmitter.event;
  }
  get onWillOpen() {
    return this._onWillOpen.event;
  }
  _handleColorEvent(arg) {
    if (this._themeService) for (let item of arg) {
      let value,
        value2 = "";
      switch (item.index) {
        case 256:
          value = "foreground", value2 = "10";
          break;
        case 257:
          value = "background", value2 = "11";
          break;
        case 258:
          value = "cursor", value2 = "12";
          break;
        default:
          value = "ansi", value2 = "4;" + item.index;
      }
      switch (item.type) {
        case 0:
          let colorRGB = const_X.toColorRGB(value === "ansi" ? this._themeService.colors.ansi[item.index] : this._themeService.colors[value]);
          this.coreService.triggerDataEvent(`${const_v.ESC}]${value2};${fn_Gl2(colorRGB)}${const_vn.ST}`);
          break;
        case 1:
          if (value === "ansi") this._themeService.modifyColors(arg2 => arg2.ansi[item.index] = const_ne.toColor(...item.color));else {
            let value3 = value;
            this._themeService.modifyColors(arg2 => arg2[value3] = const_ne.toColor(...item.color));
          }
          break;
        case 2:
          this._themeService.restoreColor(item.index);
          break;
      }
    }
  }
  _setup() {
    super._setup(), this._customKeyEventHandler = void 0;
  }
  get buffer() {
    return this.buffers.active;
  }
  focus() {
    this.textarea && this.textarea.focus({
      preventScroll: !0
    });
  }
  _handleScreenReaderModeOptionChange(arg) {
    arg ? !this._accessibilityManager.value && this._renderService && (this._accessibilityManager.value = this._instantiationService.createInstance(Class_vi, this)) : this._accessibilityManager.clear();
  }
  _handleTextAreaFocus(arg) {
    this.coreService.decPrivateModes.sendFocus && this.coreService.triggerDataEvent(const_v.ESC + "[I"), this.element.classList.add("focus"), this._showCursor(), this._onFocus.fire();
  }
  blur() {
    return this.textarea?.blur();
  }
  _handleTextAreaBlur() {
    this.textarea.value = "", this.refresh(this.buffer.y, this.buffer.y), this.coreService.decPrivateModes.sendFocus && this.coreService.triggerDataEvent(const_v.ESC + "[O"), this.element.classList.remove("focus"), this._onBlur.fire();
  }
  _syncTextArea() {
    if (!this.textarea || !this.buffer.isCursorInViewport || this._compositionHelper.isComposing || !this._renderService) return;
    let value = this.buffer.ybase + this.buffer.y,
      value2 = this.buffer.lines.get(value);
    if (!value2) return;
    let value3 = Math.min(this.buffer.x, this.cols - 1),
      height = this._renderService.dimensions.css.cell.height,
      width = value2.getWidth(value3),
      value4 = this._renderService.dimensions.css.cell.width * width,
      value5 = this.buffer.y * this._renderService.dimensions.css.cell.height,
      value6 = value3 * this._renderService.dimensions.css.cell.width;
    this.textarea.style.left = value6 + "px", this.textarea.style.top = value5 + "px", this.textarea.style.width = value4 + "px", this.textarea.style.height = height + "px", this.textarea.style.lineHeight = height + "px", this.textarea.style.zIndex = "-5";
  }
  _initGlobal() {
    this._bindKeys(), this._register(fn_P(this.element, "copy", arg => {
      this.hasSelection() && fn_po(arg, this._selectionService);
    }));
    let fn = arg => fn_go(arg, this.textarea, this.coreService, this.optionsService);
    this._register(fn_P(this.textarea, "paste", fn)), this._register(fn_P(this.element, "paste", fn)), const_bn ? this._register(fn_P(this.element, "mousedown", arg => {
      arg.button === 2 && fn_Ss(arg, this.textarea, this.screenElement, this._selectionService, this.options.rightClickSelectsWord);
    })) : this._register(fn_P(this.element, "contextmenu", arg => {
      fn_Ss(arg, this.textarea, this.screenElement, this._selectionService, this.options.rightClickSelectsWord);
    })), const_Ms && this._register(fn_P(this.element, "auxclick", arg => {
      arg.button === 1 && fn_Ur(arg, this.textarea, this.screenElement);
    }));
  }
  _bindKeys() {
    this._register(fn_P(this.textarea, "keyup", arg => this._keyUp(arg), !0)), this._register(fn_P(this.textarea, "keydown", arg => this._keyDown(arg), !0)), this._register(fn_P(this.textarea, "keypress", arg => this._keyPress(arg), !0)), this._register(fn_P(this.textarea, "compositionstart", () => this._compositionHelper.compositionstart())), this._register(fn_P(this.textarea, "compositionupdate", arg => this._compositionHelper.compositionupdate(arg))), this._register(fn_P(this.textarea, "compositionend", () => this._compositionHelper.compositionend())), this._register(fn_P(this.textarea, "input", arg => this._inputEvent(arg), !0)), this._register(this.onRender(() => this._compositionHelper.updateCompositionElements()));
  }
  open(arg) {
    if (!arg) throw new Error("Terminal requires a parent element.");
    if (arg.isConnected || this._logService.debug("Terminal.open was called on an element that was not attached to the DOM"), this.element?.ownerDocument.defaultView && this._coreBrowserService) {
      this.element.ownerDocument.defaultView !== this._coreBrowserService.window && (this._coreBrowserService.window = this.element.ownerDocument.defaultView);
      return;
    }
    this._document = arg.ownerDocument, this.options.documentOverride && this.options.documentOverride instanceof Document && (this._document = this.optionsService.rawOptions.documentOverride), this.element = this._document.createElement("div"), this.element.dir = "ltr", this.element.classList.add("terminal"), this.element.classList.add("xterm"), arg.appendChild(this.element);
    let documentFragment = this._document.createDocumentFragment();
    this._viewportElement = this._document.createElement("div"), this._viewportElement.classList.add("xterm-viewport"), documentFragment.appendChild(this._viewportElement), this.screenElement = this._document.createElement("div"), this.screenElement.classList.add("xterm-screen"), this._register(fn_P(this.screenElement, "mousemove", arg2 => this.updateCursorStyle(arg2))), this._helperContainer = this._document.createElement("div"), this._helperContainer.classList.add("xterm-helpers"), this.screenElement.appendChild(this._helperContainer), documentFragment.appendChild(this.screenElement);
    let value = this.textarea = this._document.createElement("textarea");
    this.textarea.classList.add("xterm-helper-textarea"), this.textarea.setAttribute("aria-label", const_Hi.get()), const_Cn || this.textarea.setAttribute("aria-multiline", "false"), this.textarea.setAttribute("autocorrect", "off"), this.textarea.setAttribute("autocapitalize", "off"), this.textarea.setAttribute("spellcheck", "false"), this.textarea.tabIndex = 0, this._register(this.optionsService.onSpecificOptionChange("disableStdin", () => value.readOnly = this.optionsService.rawOptions.disableStdin)), this.textarea.readOnly = this.optionsService.rawOptions.disableStdin, this._coreBrowserService = this._register(this._instantiationService.createInstance(Class_Za, this.textarea, arg.ownerDocument.defaultView ?? window, this._document ?? typeof window < "u" ? window.document : null)), this._instantiationService.setService(const_tt, this._coreBrowserService), this._register(fn_P(this.textarea, "focus", arg2 => this._handleTextAreaFocus(arg2))), this._register(fn_P(this.textarea, "blur", () => this._handleTextAreaBlur())), this._helperContainer.appendChild(this.textarea), this._charSizeService = this._instantiationService.createInstance(Class_ls, this._document, this._helperContainer), this._instantiationService.setService(const_Si, this._charSizeService), this._themeService = this._instantiationService.createInstance(Class_us2), this._instantiationService.setService(const_Et, this._themeService), this._characterJoinerService = this._instantiationService.createInstance(Class_fi2), this._instantiationService.setService(const_Zr, this._characterJoinerService), this._renderService = this._register(this._instantiationService.createInstance(Class_cs, this.rows, this.screenElement)), this._instantiationService.setService(const_it, this._renderService), this._register(this._renderService.onRenderedViewportChange(arg2 => this._onRender.fire(arg2))), this.onResize(arg2 => this._renderService.resize(arg2.cols, arg2.rows)), this._compositionView = this._document.createElement("div"), this._compositionView.classList.add("composition-view"), this._compositionHelper = this._instantiationService.createInstance(Class_ns, this.textarea, this._compositionView), this._helperContainer.appendChild(this._compositionView), this._mouseService = this._instantiationService.createInstance(Class_hs), this._instantiationService.setService(const_ys, this._mouseService);
    let value2 = this._linkifier.value = this._register(this._instantiationService.createInstance(Class_bs, this.screenElement));
    this.element.appendChild(documentFragment);
    try {
      this._onWillOpen.fire(this.element);
    } catch {}
    this._renderService.hasRenderer() || this._renderService.setRenderer(this._createRenderer()), this._register(this.onCursorMove(() => {
      this._renderService.handleCursorMove(), this._syncTextArea();
    })), this._register(this.onResize(() => this._renderService.handleResize(this.cols, this.rows))), this._register(this.onBlur(() => this._renderService.handleBlur())), this._register(this.onFocus(() => this._renderService.handleFocus())), this._viewport = this._register(this._instantiationService.createInstance(Class_ss, this.element, this.screenElement)), this._register(this._viewport.onRequestScrollLines(arg2 => {
      super.scrollLines(arg2, !1), this.refresh(0, this.rows - 1);
    })), this._selectionService = this._register(this._instantiationService.createInstance(Class_ds2, this.element, this.screenElement, value2)), this._instantiationService.setService(const_ko, this._selectionService), this._register(this._selectionService.onRequestScrollLines(arg2 => this.scrollLines(arg2.amount, arg2.suppressScrollEvent))), this._register(this._selectionService.onSelectionChange(() => this._onSelectionChange.fire())), this._register(this._selectionService.onRequestRedraw(arg2 => this._renderService.handleSelectionChanged(arg2.start, arg2.end, arg2.columnSelectMode))), this._register(this._selectionService.onLinuxMouseSelection(value3 => {
      this.textarea.value = value3, this.textarea.focus(), this.textarea.select();
    })), this._register(const_Se.any(this._onScroll.event, this._inputHandler.onScroll)(() => {
      this._selectionService.refresh(), this._viewport?.queueSync();
    })), this._register(this._instantiationService.createInstance(Class_rs, this.screenElement)), this._register(fn_P(this.element, "mousedown", arg2 => this._selectionService.handleMouseDown(arg2))), this.coreMouseService.areMouseEventsActive ? (this._selectionService.disable(), this.element.classList.add("enable-mouse-events")) : this._selectionService.enable(), this.options.screenReaderMode && (this._accessibilityManager.value = this._instantiationService.createInstance(Class_vi, this)), this._register(this.optionsService.onSpecificOptionChange("screenReaderMode", arg2 => this._handleScreenReaderModeOptionChange(arg2))), this.options.overviewRuler.width && (this._overviewRulerRenderer = this._register(this._instantiationService.createInstance(Class__i, this._viewportElement, this.screenElement))), this.optionsService.onSpecificOptionChange("overviewRuler", arg2 => {
      !this._overviewRulerRenderer && arg2 && this._viewportElement && this.screenElement && (this._overviewRulerRenderer = this._register(this._instantiationService.createInstance(Class__i, this._viewportElement, this.screenElement)));
    }), this._charSizeService.measure(), this.refresh(0, this.rows - 1), this._initGlobal(), this.bindMouse();
  }
  _createRenderer() {
    return this._instantiationService.createInstance(Class_as, this, this._document, this.element, this.screenElement, this._viewportElement, this._helperContainer, this.linkifier);
  }
  bindMouse() {
    let value = this,
      element = this.element;
    function fn(arg) {
      let mouseReportCoords = value._mouseService.getMouseReportCoords(arg, value.screenElement);
      if (!mouseReportCoords) return !1;
      let button, action;
      switch (arg.overrideType || arg.type) {
        case "mousemove":
          action = 32, arg.buttons === void 0 ? (button = 3, arg.button !== void 0 && (button = arg.button < 3 ? arg.button : 3)) : button = arg.buttons & 1 ? 0 : arg.buttons & 4 ? 1 : arg.buttons & 2 ? 2 : 3;
          break;
        case "mouseup":
          action = 0, button = arg.button < 3 ? arg.button : 3;
          break;
        case "mousedown":
          action = 1, button = arg.button < 3 ? arg.button : 3;
          break;
        case "wheel":
          if (value._customWheelEventHandler && value._customWheelEventHandler(arg) === !1) return !1;
          let deltaY = arg.deltaY;
          if (deltaY === 0 || value.coreMouseService.consumeWheelEvent(arg, value._renderService?.dimensions?.device?.cell?.height, value._coreBrowserService?.dpr) === 0) return !1;
          action = deltaY < 0 ? 0 : 1, button = 4;
          break;
        default:
          return !1;
      }
      return action === void 0 || button === void 0 || button > 4 ? !1 : value.coreMouseService.triggerMouseEvent({
        col: mouseReportCoords.col,
        row: mouseReportCoords.row,
        x: mouseReportCoords.x,
        y: mouseReportCoords.y,
        button,
        action,
        ctrl: arg.ctrlKey,
        alt: arg.altKey,
        shift: arg.shiftKey
      });
    }
    let value2 = {
        mouseup: null,
        wheel: null,
        mousedrag: null,
        mousemove: null
      },
      value3 = {
        mouseup: arg => (fn(arg), arg.buttons || (this._document.removeEventListener("mouseup", value2.mouseup), value2.mousedrag && this._document.removeEventListener("mousemove", value2.mousedrag)), this.cancel(arg)),
        wheel: arg => (fn(arg), this.cancel(arg, !0)),
        mousedrag: arg => {
          arg.buttons && fn(arg);
        },
        mousemove: arg => {
          arg.buttons || fn(arg);
        }
      };
    this._register(this.coreMouseService.onProtocolChange(arg => {
      arg ? (this.optionsService.rawOptions.logLevel === "debug" && this._logService.debug("Binding to mouse events:", this.coreMouseService.explainEvents(arg)), this.element.classList.add("enable-mouse-events"), this._selectionService.disable()) : (this._logService.debug("Unbinding from mouse events."), this.element.classList.remove("enable-mouse-events"), this._selectionService.enable()), arg & 8 ? value2.mousemove || (element.addEventListener("mousemove", value3.mousemove), value2.mousemove = value3.mousemove) : (element.removeEventListener("mousemove", value2.mousemove), value2.mousemove = null), arg & 16 ? value2.wheel || (element.addEventListener("wheel", value3.wheel, {
        passive: !1
      }), value2.wheel = value3.wheel) : (element.removeEventListener("wheel", value2.wheel), value2.wheel = null), arg & 2 ? value2.mouseup || (value2.mouseup = value3.mouseup) : (this._document.removeEventListener("mouseup", value2.mouseup), value2.mouseup = null), arg & 4 ? value2.mousedrag || (value2.mousedrag = value3.mousedrag) : (this._document.removeEventListener("mousemove", value2.mousedrag), value2.mousedrag = null);
    })), this.coreMouseService.activeProtocol = this.coreMouseService.activeProtocol, this._register(fn_P(element, "mousedown", arg => {
      if (arg.preventDefault(), this.focus(), !(!this.coreMouseService.areMouseEventsActive || this._selectionService.shouldForceSelection(arg))) return fn(arg), value2.mouseup && this._document.addEventListener("mouseup", value2.mouseup), value2.mousedrag && this._document.addEventListener("mousemove", value2.mousedrag), this.cancel(arg);
    })), this._register(fn_P(element, "wheel", arg => {
      if (!value2.wheel) {
        if (this._customWheelEventHandler && this._customWheelEventHandler(arg) === !1) return !1;
        if (!this.buffer.hasScrollback) {
          if (arg.deltaY === 0) return !1;
          if (value.coreMouseService.consumeWheelEvent(arg, value._renderService?.dimensions?.device?.cell?.height, value._coreBrowserService?.dpr) === 0) return this.cancel(arg, !0);
          let value4 = const_v.ESC + (this.coreService.decPrivateModes.applicationCursorKeys ? "O" : "[") + (arg.deltaY < 0 ? "A" : "B");
          return this.coreService.triggerDataEvent(value4, !0), this.cancel(arg, !0);
        }
      }
    }, {
      passive: !1
    }));
  }
  refresh(arg, arg2) {
    this._renderService?.refreshRows(arg, arg2);
  }
  updateCursorStyle(arg) {
    this._selectionService?.shouldColumnSelect(arg) ? this.element.classList.add("column-select") : this.element.classList.remove("column-select");
  }
  _showCursor() {
    this.coreService.isCursorInitialized || (this.coreService.isCursorInitialized = !0, this.refresh(this.buffer.y, this.buffer.y));
  }
  scrollLines(arg, arg2) {
    this._viewport ? this._viewport.scrollLines(arg) : super.scrollLines(arg, arg2), this.refresh(0, this.rows - 1);
  }
  scrollPages(arg) {
    this.scrollLines(arg * (this.rows - 1));
  }
  scrollToTop() {
    this.scrollLines(-this._bufferService.buffer.ydisp);
  }
  scrollToBottom(arg) {
    arg && this._viewport ? this._viewport.scrollToLine(this.buffer.ybase, !0) : this.scrollLines(this._bufferService.buffer.ybase - this._bufferService.buffer.ydisp);
  }
  scrollToLine(arg) {
    let value = arg - this._bufferService.buffer.ydisp;
    value !== 0 && this.scrollLines(value);
  }
  paste(arg) {
    fn_Kr(arg, this.textarea, this.coreService, this.optionsService);
  }
  attachCustomKeyEventHandler(_customKeyEventHandler) {
    this._customKeyEventHandler = _customKeyEventHandler;
  }
  attachCustomWheelEventHandler(_customWheelEventHandler) {
    this._customWheelEventHandler = _customWheelEventHandler;
  }
  registerLinkProvider(arg) {
    return this._linkProviderService.registerLinkProvider(arg);
  }
  registerCharacterJoiner(arg) {
    if (!this._characterJoinerService) throw new Error("Terminal must be opened first");
    let value = this._characterJoinerService.register(arg);
    return this.refresh(0, this.rows - 1), value;
  }
  deregisterCharacterJoiner(arg) {
    if (!this._characterJoinerService) throw new Error("Terminal must be opened first");
    this._characterJoinerService.deregister(arg) && this.refresh(0, this.rows - 1);
  }
  get markers() {
    return this.buffer.markers;
  }
  registerMarker(arg) {
    return this.buffer.addMarker(this.buffer.ybase + this.buffer.y + arg);
  }
  registerDecoration(arg) {
    return this._decorationService.registerDecoration(arg);
  }
  hasSelection() {
    return this._selectionService ? this._selectionService.hasSelection : !1;
  }
  select(arg, arg2, arg3) {
    this._selectionService.setSelection(arg, arg2, arg3);
  }
  getSelection() {
    return this._selectionService ? this._selectionService.selectionText : "";
  }
  getSelectionPosition() {
    if (!(!this._selectionService || !this._selectionService.hasSelection)) return {
      start: {
        x: this._selectionService.selectionStart[0],
        y: this._selectionService.selectionStart[1]
      },
      end: {
        x: this._selectionService.selectionEnd[0],
        y: this._selectionService.selectionEnd[1]
      }
    };
  }
  clearSelection() {
    this._selectionService?.clearSelection();
  }
  selectAll() {
    this._selectionService?.selectAll();
  }
  selectLines(arg, arg2) {
    this._selectionService?.selectLines(arg, arg2);
  }
  _keyDown(domEvent) {
    if (this._keyDownHandled = !1, this._keyDownSeen = !0, this._customKeyEventHandler && this._customKeyEventHandler(domEvent) === !1) return !1;
    let value = this.browser.isMac && this.options.macOptionIsMeta && domEvent.altKey;
    if (!value && !this._compositionHelper.keydown(domEvent)) return this.options.scrollOnUserInput && this.buffer.ybase !== this.buffer.ydisp && this.scrollToBottom(!0), !1;
    !value && (domEvent.key === "Dead" || domEvent.key === "AltGraph") && (this._unprocessedDeadKey = !0);
    let value2 = fn_rh(domEvent, this.coreService.decPrivateModes.applicationCursorKeys, this.browser.isMac, this.options.macOptionIsMeta);
    if (this.updateCursorStyle(domEvent), value2.type === 3 || value2.type === 2) {
      let value3 = this.rows - 1;
      return this.scrollLines(value2.type === 2 ? -value3 : value3), this.cancel(domEvent, !0);
    }
    if (value2.type === 1 && this.selectAll(), this._isThirdLevelShift(this.browser, domEvent) || (value2.cancel && this.cancel(domEvent, !0), !value2.key) || domEvent.key && !domEvent.ctrlKey && !domEvent.altKey && !domEvent.metaKey && domEvent.key.length === 1 && domEvent.key.charCodeAt(0) >= 65 && domEvent.key.charCodeAt(0) <= 90) return !0;
    if (this._unprocessedDeadKey) return this._unprocessedDeadKey = !1, !0;
    if ((value2.key === const_v.ETX || value2.key === const_v.CR) && (this.textarea.value = ""), this._onKey.fire({
      key: value2.key,
      domEvent
    }), this._showCursor(), this.coreService.triggerDataEvent(value2.key, !0), !this.optionsService.rawOptions.screenReaderMode || domEvent.altKey || domEvent.ctrlKey) return this.cancel(domEvent, !0);
    this._keyDownHandled = !0;
  }
  _isThirdLevelShift(arg, arg2) {
    let value = arg.isMac && !this.options.macOptionIsMeta && arg2.altKey && !arg2.ctrlKey && !arg2.metaKey || arg.isWindows && arg2.altKey && arg2.ctrlKey && !arg2.metaKey || arg.isWindows && arg2.getModifierState("AltGraph");
    return arg2.type === "keypress" ? value : value && (!arg2.keyCode || arg2.keyCode > 47);
  }
  _keyUp(arg) {
    this._keyDownSeen = !1, !(this._customKeyEventHandler && this._customKeyEventHandler(arg) === !1) && (fn_uh(arg) || this.focus(), this.updateCursorStyle(arg), this._keyPressHandled = !1);
  }
  _keyPress(domEvent) {
    let charCode;
    if (this._keyPressHandled = !1, this._keyDownHandled || this._customKeyEventHandler && this._customKeyEventHandler(domEvent) === !1) return !1;
    if (this.cancel(domEvent), domEvent.charCode) charCode = domEvent.charCode;else if (domEvent.which === null || domEvent.which === void 0) charCode = domEvent.keyCode;else if (domEvent.which !== 0 && domEvent.charCode !== 0) charCode = domEvent.which;else return !1;
    return !charCode || (domEvent.altKey || domEvent.ctrlKey || domEvent.metaKey) && !this._isThirdLevelShift(this.browser, domEvent) ? !1 : (charCode = String.fromCharCode(charCode), this._onKey.fire({
      key: charCode,
      domEvent
    }), this._showCursor(), this.coreService.triggerDataEvent(charCode, !0), this._keyPressHandled = !0, this._unprocessedDeadKey = !1, !0);
  }
  _inputEvent(arg) {
    if (arg.data && arg.inputType === "insertText" && (!arg.composed || !this._keyDownSeen) && !this.optionsService.rawOptions.screenReaderMode) {
      if (this._keyPressHandled) return !1;
      this._unprocessedDeadKey = !1;
      let data = arg.data;
      return this.coreService.triggerDataEvent(data, !0), this.cancel(arg), !0;
    }
    return !1;
  }
  resize(arg, arg2) {
    if (arg === this.cols && arg2 === this.rows) {
      this._charSizeService && !this._charSizeService.hasValidSize && this._charSizeService.measure();
      return;
    }
    super.resize(arg, arg2);
  }
  _afterResize(arg, arg2) {
    this._charSizeService?.measure();
  }
  clear() {
    if (!(this.buffer.ybase === 0 && this.buffer.y === 0)) {
      this.buffer.clearAllMarkers(), this.buffer.lines.set(0, this.buffer.lines.get(this.buffer.ybase + this.buffer.y)), this.buffer.lines.length = 1, this.buffer.ydisp = 0, this.buffer.ybase = 0, this.buffer.y = 0;
      for (let count = 1; count < this.rows; count++) this.buffer.lines.push(this.buffer.getBlankLine(const_re));
      this._onScroll.fire({
        position: this.buffer.ydisp
      }), this.refresh(0, this.rows - 1);
    }
  }
  reset() {
    this.options.rows = this.rows, this.options.cols = this.cols;
    let _customKeyEventHandler = this._customKeyEventHandler;
    this._setup(), super.reset(), this._selectionService?.reset(), this._decorationService.reset(), this._customKeyEventHandler = _customKeyEventHandler, this.refresh(0, this.rows - 1);
  }
  clearTextureAtlas() {
    this._renderService?.clearTextureAtlas();
  }
  _reportFocus() {
    this.element?.classList.contains("focus") ? this.coreService.triggerDataEvent(const_v.ESC + "[I") : this.coreService.triggerDataEvent(const_v.ESC + "[O");
  }
  _reportWindowsOptions(arg) {
    if (this._renderService) switch (arg) {
      case 0:
        let fixed = this._renderService.dimensions.css.canvas.width.toFixed(0),
          fixed2 = this._renderService.dimensions.css.canvas.height.toFixed(0);
        this.coreService.triggerDataEvent(`${const_v.ESC}[4;${fixed2};${fixed}t`);
        break;
      case 1:
        let fixed3 = this._renderService.dimensions.css.cell.width.toFixed(0),
          fixed4 = this._renderService.dimensions.css.cell.height.toFixed(0);
        this.coreService.triggerDataEvent(`${const_v.ESC}[6;${fixed4};${fixed3}t`);
        break;
    }
  }
  cancel(arg, arg2) {
    if (!(!this.options.cancelEvents && !arg2)) return arg.preventDefault(), arg.stopPropagation(), !1;
  }
};

function fn_uh(arg) {
  return arg.keyCode === 16 || arg.keyCode === 17 || arg.keyCode === 18;
}

var Class__h = class {
  constructor() {
    this._addons = [];
  }
  dispose() {
    for (let value = this._addons.length - 1; value >= 0; value--) this._addons[value].instance.dispose();
  }
  loadAddon(arg, instance) {
    let value = {
      instance,
      dispose: instance.dispose,
      isDisposed: !1
    };
    this._addons.push(value), instance.dispose = () => this._wrappedAddonDispose(value), instance.activate(arg);
  }
  _wrappedAddonDispose(arg) {
    if (arg.isDisposed) return;
    let value = -1;
    for (let count = 0; count < this._addons.length; count++) if (this._addons[count] === arg) {
      value = count;
      break;
    }
    if (value === -1) throw new Error("Could not dispose an addon that has not been loaded");
    arg.isDisposed = !0, arg.dispose.apply(arg.instance), this._addons.splice(value, 1);
  }
};

var Class_fh = class {
  constructor(_line) {
    this._line = _line;
  }
  get isWrapped() {
    return this._line.isWrapped;
  }
  get length() {
    return this._line.length;
  }
  getCell(arg, arg2) {
    if (!(arg < 0 || arg >= this._line.length)) return arg2 ? (this._line.loadCell(arg, arg2), arg2) : this._line.loadCell(arg, new Class_He());
  }
  translateToString(arg, arg2, arg3) {
    return this._line.translateToString(arg, arg2, arg3);
  }
};

var Class_Pr = class {
  constructor(_buffer, type) {
    this._buffer = _buffer, this.type = type;
  }
  init(_buffer) {
    return this._buffer = _buffer, this;
  }
  get cursorY() {
    return this._buffer.y;
  }
  get cursorX() {
    return this._buffer.x;
  }
  get viewportY() {
    return this._buffer.ydisp;
  }
  get baseY() {
    return this._buffer.ybase;
  }
  get length() {
    return this._buffer.lines.length;
  }
  getLine(arg) {
    let value = this._buffer.lines.get(arg);
    if (value) return new Class_fh(value);
  }
  getNullCell() {
    return new Class_He();
  }
};

var Class_ph = class extends Class_H {
  constructor(_core) {
    super(), this._core = _core, this._onBufferChange = this._register(new Class_b()), this.onBufferChange = this._onBufferChange.event, this._normal = new Class_Pr(this._core.buffers.normal, "normal"), this._alternate = new Class_Pr(this._core.buffers.alt, "alternate"), this._core.buffers.onBufferActivate(() => this._onBufferChange.fire(this.active));
  }
  get active() {
    if (this._core.buffers.active === this._core.buffers.normal) return this.normal;
    if (this._core.buffers.active === this._core.buffers.alt) return this.alternate;
    throw new Error("Active buffer is neither normal nor alternate");
  }
  get normal() {
    return this._normal.init(this._core.buffers.normal);
  }
  get alternate() {
    return this._alternate.init(this._core.buffers.alt);
  }
};

var Class_gh = class {
  constructor(_core) {
    this._core = _core;
  }
  registerCsiHandler(arg, arg2) {
    return this._core.registerCsiHandler(arg, arg3 => arg2(arg3.toArray()));
  }
  addCsiHandler(arg, arg2) {
    return this.registerCsiHandler(arg, arg2);
  }
  registerDcsHandler(arg, arg2) {
    return this._core.registerDcsHandler(arg, (arg3, arg4) => arg2(arg3, arg4.toArray()));
  }
  addDcsHandler(arg, arg2) {
    return this.registerDcsHandler(arg, arg2);
  }
  registerEscHandler(arg, arg2) {
    return this._core.registerEscHandler(arg, arg2);
  }
  addEscHandler(arg, arg2) {
    return this.registerEscHandler(arg, arg2);
  }
  registerOscHandler(arg, arg2) {
    return this._core.registerOscHandler(arg, arg2);
  }
  addOscHandler(arg, arg2) {
    return this.registerOscHandler(arg, arg2);
  }
};

var Class_vh = class {
  constructor(_core) {
    this._core = _core;
  }
  register(arg) {
    this._core.unicodeService.register(arg);
  }
  get versions() {
    return this._core.unicodeService.versions;
  }
  get activeVersion() {
    return this._core.unicodeService.activeVersion;
  }
  set activeVersion(activeVersion) {
    this._core.unicodeService.activeVersion = activeVersion;
  }
};

var const_mh = ["cols", "rows"];

var const_Ue2 = 0;

export var Class_Sh = class extends Class_H {
  constructor(arg) {
    super(), this._core = this._register(new Class_dh(arg)), this._addonManager = this._register(new Class__h()), this._publicOptions = {
      ...this._core.options
    };
    let fn = arg2 => this._core.options[arg2],
      fn2 = (arg2, arg3) => {
        this._checkReadonlyOptions(arg2), this._core.options[arg2] = arg3;
      };
    for (let value in this._core.options) {
      let value2 = {
        get: fn.bind(this, value),
        set: fn2.bind(this, value)
      };
      Object.defineProperty(this._publicOptions, value, value2);
    }
  }
  _checkReadonlyOptions(arg) {
    if (const_mh.includes(arg)) throw new Error(`Option "${arg}" can only be set in the constructor`);
  }
  _checkProposedApi() {
    if (!this._core.optionsService.rawOptions.allowProposedApi) throw new Error("You must set the allowProposedApi option to true to use proposed API");
  }
  get onBell() {
    return this._core.onBell;
  }
  get onBinary() {
    return this._core.onBinary;
  }
  get onCursorMove() {
    return this._core.onCursorMove;
  }
  get onData() {
    return this._core.onData;
  }
  get onKey() {
    return this._core.onKey;
  }
  get onLineFeed() {
    return this._core.onLineFeed;
  }
  get onRender() {
    return this._core.onRender;
  }
  get onResize() {
    return this._core.onResize;
  }
  get onScroll() {
    return this._core.onScroll;
  }
  get onSelectionChange() {
    return this._core.onSelectionChange;
  }
  get onTitleChange() {
    return this._core.onTitleChange;
  }
  get onWriteParsed() {
    return this._core.onWriteParsed;
  }
  get element() {
    return this._core.element;
  }
  get parser() {
    return this._parser || (this._parser = new Class_gh(this._core)), this._parser;
  }
  get unicode() {
    return this._checkProposedApi(), new Class_vh(this._core);
  }
  get textarea() {
    return this._core.textarea;
  }
  get rows() {
    return this._core.rows;
  }
  get cols() {
    return this._core.cols;
  }
  get buffer() {
    return this._buffer || (this._buffer = this._register(new Class_ph(this._core))), this._buffer;
  }
  get markers() {
    return this._checkProposedApi(), this._core.markers;
  }
  get modes() {
    let decPrivateModes = this._core.coreService.decPrivateModes,
      mouseTrackingMode = "none";
    switch (this._core.coreMouseService.activeProtocol) {
      case "X10":
        mouseTrackingMode = "x10";
        break;
      case "VT200":
        mouseTrackingMode = "vt200";
        break;
      case "DRAG":
        mouseTrackingMode = "drag";
        break;
      case "ANY":
        mouseTrackingMode = "any";
        break;
    }
    return {
      applicationCursorKeysMode: decPrivateModes.applicationCursorKeys,
      applicationKeypadMode: decPrivateModes.applicationKeypad,
      bracketedPasteMode: decPrivateModes.bracketedPasteMode,
      insertMode: this._core.coreService.modes.insertMode,
      mouseTrackingMode,
      originMode: decPrivateModes.origin,
      reverseWraparoundMode: decPrivateModes.reverseWraparound,
      sendFocusMode: decPrivateModes.sendFocus,
      synchronizedOutputMode: decPrivateModes.synchronizedOutput,
      wraparoundMode: decPrivateModes.wraparound
    };
  }
  get options() {
    return this._publicOptions;
  }
  set options(arg) {
    for (let value in arg) this._publicOptions[value] = arg[value];
  }
  blur() {
    this._core.blur();
  }
  focus() {
    this._core.focus();
  }
  input(arg, arg2 = !0) {
    this._core.input(arg, arg2);
  }
  resize(arg, arg2) {
    this._verifyIntegers(arg, arg2), this._core.resize(arg, arg2);
  }
  open(arg) {
    this._core.open(arg);
  }
  attachCustomKeyEventHandler(arg) {
    this._core.attachCustomKeyEventHandler(arg);
  }
  attachCustomWheelEventHandler(arg) {
    this._core.attachCustomWheelEventHandler(arg);
  }
  registerLinkProvider(arg) {
    return this._core.registerLinkProvider(arg);
  }
  registerCharacterJoiner(arg) {
    return this._checkProposedApi(), this._core.registerCharacterJoiner(arg);
  }
  deregisterCharacterJoiner(arg) {
    this._checkProposedApi(), this._core.deregisterCharacterJoiner(arg);
  }
  registerMarker(arg = 0) {
    return this._verifyIntegers(arg), this._core.registerMarker(arg);
  }
  registerDecoration(arg) {
    return this._checkProposedApi(), this._verifyPositiveIntegers(arg.x ?? 0, arg.width ?? 0, arg.height ?? 0), this._core.registerDecoration(arg);
  }
  hasSelection() {
    return this._core.hasSelection();
  }
  select(arg, arg2, arg3) {
    this._verifyIntegers(arg, arg2, arg3), this._core.select(arg, arg2, arg3);
  }
  getSelection() {
    return this._core.getSelection();
  }
  getSelectionPosition() {
    return this._core.getSelectionPosition();
  }
  clearSelection() {
    this._core.clearSelection();
  }
  selectAll() {
    this._core.selectAll();
  }
  selectLines(arg, arg2) {
    this._verifyIntegers(arg, arg2), this._core.selectLines(arg, arg2);
  }
  dispose() {
    super.dispose();
  }
  scrollLines(arg) {
    this._verifyIntegers(arg), this._core.scrollLines(arg);
  }
  scrollPages(arg) {
    this._verifyIntegers(arg), this._core.scrollPages(arg);
  }
  scrollToTop() {
    this._core.scrollToTop();
  }
  scrollToBottom() {
    this._core.scrollToBottom();
  }
  scrollToLine(arg) {
    this._verifyIntegers(arg), this._core.scrollToLine(arg);
  }
  clear() {
    this._core.clear();
  }
  write(arg, arg2) {
    this._core.write(arg, arg2);
  }
  writeln(arg, arg2) {
    this._core.write(arg), this._core.write(`\r
`, arg2);
  }
  paste(arg) {
    this._core.paste(arg);
  }
  refresh(arg, arg2) {
    this._verifyIntegers(arg, arg2), this._core.refresh(arg, arg2);
  }
  reset() {
    this._core.reset();
  }
  clearTextureAtlas() {
    this._core.clearTextureAtlas();
  }
  loadAddon(arg) {
    this._addonManager.loadAddon(this, arg);
  }
  static get strings() {
    return {
      get promptLabel() {
        return const_Hi.get();
      },
      set promptLabel(arg) {
        const_Hi.set(arg);
      },
      get tooMuchOutput() {
        return const_zi.get();
      },
      set tooMuchOutput(arg) {
        const_zi.set(arg);
      }
    };
  }
  _verifyIntegers(...arg) {
    for (const_Ue2 of arg) if (const_Ue2 === 1 / 0 || isNaN(const_Ue2) || const_Ue2 % 1 !== 0) throw new Error("This API only accepts integers");
  }
  _verifyPositiveIntegers(...arg) {
    for (const_Ue2 of arg) if (const_Ue2 && (const_Ue2 === 1 / 0 || isNaN(const_Ue2) || const_Ue2 % 1 !== 0 || const_Ue2 < 0)) throw new Error("This API only accepts positive integers");
  }
};

var const_bh = 2;

var const_wh = 1;

export var Class_yh = class {
  activate(_terminal) {
    this._terminal = _terminal;
  }
  dispose() {}
  fit() {
    let value = this.proposeDimensions();
    if (!value || !this._terminal || isNaN(value.cols) || isNaN(value.rows)) return;
    let _core = this._terminal._core;
    (this._terminal.rows !== value.rows || this._terminal.cols !== value.cols) && (_core._renderService.clear(), this._terminal.resize(value.cols, value.rows));
  }
  proposeDimensions() {
    if (!this._terminal || !this._terminal.element || !this._terminal.element.parentElement) return;
    let dimensions = this._terminal._core._renderService.dimensions;
    if (dimensions.css.cell.width === 0 || dimensions.css.cell.height === 0) return;
    let value = this._terminal.options.scrollback === 0 ? 0 : this._terminal.options.overviewRuler?.width || 14,
      computedStyle = window.getComputedStyle(this._terminal.element.parentElement),
      value2 = parseInt(computedStyle.getPropertyValue("height")),
      value3 = Math.max(0, parseInt(computedStyle.getPropertyValue("width"))),
      computedStyle2 = window.getComputedStyle(this._terminal.element),
      value4 = {
        top: parseInt(computedStyle2.getPropertyValue("padding-top")),
        bottom: parseInt(computedStyle2.getPropertyValue("padding-bottom")),
        right: parseInt(computedStyle2.getPropertyValue("padding-right")),
        left: parseInt(computedStyle2.getPropertyValue("padding-left"))
      },
      value5 = value4.top + value4.bottom,
      value6 = value4.right + value4.left,
      value7 = value2 - value5,
      value8 = value3 - value6 - value;
    return {
      cols: Math.max(const_bh, Math.floor(value8 / dimensions.css.cell.width)),
      rows: Math.max(const_wh, Math.floor(value7 / dimensions.css.cell.height))
    };
  }
};
